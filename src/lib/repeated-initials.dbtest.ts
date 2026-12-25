import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

import { PDFDict, PDFDocument, PDFName } from "pdf-lib";
import type pg from "pg";

import { openTestDatabase } from "./db/test-database.ts";
import { ELECTRONIC_RECORDS_DISCLOSURE_VERSION } from "./electronic-records-disclosure.ts";
import {
  createDraftEnvelope,
  replaceDraftEnvelopeFields,
  replaceDraftEnvelopeSigners,
  sendDraftEnvelope,
} from "./envelopes.ts";
import { planInitialsOnEveryPage } from "./initials-on-every-page.ts";
import { readSignature } from "./saved-signature.ts";
import { issueSigningLink } from "./services/signing-links.ts";
import {
  createStorageService,
  type StorageService,
} from "./services/storage.ts";
import {
  getSigningPayloadForToken,
  recordSignerConsent,
  submitSigningForToken,
} from "./signing.ts";

// Initials on every page of a long document, from the draft to the finished
// PDF, against a real Postgres. Run with `npm run test:db`.

process.env.APP_URL ??= "https://sign.example.test";

const PAGE_COUNT = 40;
const DAY = 24 * 60 * 60;
const DRAWN =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

let database: pg.Pool;
let workDir: string;
let storageService: StorageService;
const createdUsers: string[] = [];

before(async () => {
  database = await openTestDatabase();
  globalThis.__signudocPgPool = database;
  workDir = await mkdtemp(path.join(tmpdir(), "signudoc-initials-"));
  Object.assign(process.env, {
    EMAIL_CAPTURE_DIR: path.join(workDir, "outbox"),
    EMAIL_DRIVER: "capture",
    STORAGE_DRIVER: "local",
    STORAGE_LOCAL_DIR: workDir,
  });
  storageService = createStorageService();
});

after(async () => {
  await database.query(`delete from public."user" where id = any($1)`, [
    createdUsers,
  ]);
  await database.end();
  await rm(workDir, { force: true, recursive: true });
});

async function createUser(name: string) {
  const id = randomUUID();
  const email = `${id}@example.test`;

  createdUsers.push(id);
  await database.query(
    `insert into public."user" (id, name, email, role, "emailVerified") values ($1, $2, $3, 'user', true)`,
    [id, name, email],
  );

  return { email, id };
}

/** A sent document that two signers, one after the other, initial throughout. */
async function sendInitialedDocument() {
  const sender = await createUser("Sam Sender");
  const ana = await createUser("Ana Lima");
  const bia = await createUser("Bia Reis");
  const pdf = await PDFDocument.create();

  for (let page = 0; page < PAGE_COUNT; page += 1) {
    pdf.addPage([612, 792]);
  }

  const draft = await createDraftEnvelope(
    sender.id,
    {
      sourcePdf: { body: await pdf.save(), filename: "contrato.pdf" },
      title: "Contrato",
    },
    { database, storageService },
  );
  const envelopeId = draft.envelope.id;

  await replaceDraftEnvelopeSigners(
    sender.id,
    envelopeId,
    {
      signers: [
        { email: ana.email, name: "Ana Lima" },
        { email: bia.email, name: "Bia Reis" },
      ],
    },
    database,
  );

  const signers = await database.query<{ id: string }>(
    `select id from signers where envelope_id = $1 order by sign_order`,
    [envelopeId],
  );
  const signerIds = signers.rows.map((row) => row.id);
  const saved = await replaceDraftEnvelopeFields(
    sender.id,
    envelopeId,
    {
      fields: [
        ...signerIds.map((signerId, index) => ({
          height: 0.05,
          page: PAGE_COUNT,
          signerId,
          type: "signature",
          width: 0.2,
          x: 0.1,
          y: 0.3 + index * 0.1,
        })),
        ...planInitialsOnEveryPage({
          fields: [],
          pages: Array.from({ length: PAGE_COUNT }, (_, index) => ({
            heightPt: 792,
            pageNumber: index + 1,
            widthPt: 612,
          })),
          signerIds,
        }).map((field) => ({ ...field, type: "initials" })),
      ],
    },
    database,
  );

  assert.equal(saved.fields.length, 2 * PAGE_COUNT + 2);
  await sendDraftEnvelope(
    sender.id,
    envelopeId,
    { senderEmail: sender.email, senderName: "Sam Sender" },
    { database },
  );

  return { ana, bia, envelopeId, signerIds };
}

/** Opens a signer's turn with a link this test knows. */
async function openTurn(signerId: string) {
  const now = Math.floor(Date.now() / 1000);
  const link = await issueSigningLink({ expiresInSeconds: DAY, issuedAt: now });
  const updated = await database.query(
    `
      update signers
      set signing_token_hash = $1, signing_token_expires_at = $2
      where id = $3 and status = 'notified'
    `,
    [link.tokenHash, link.exp, signerId],
  );

  assert.equal(updated.rowCount, 1);
  await recordSignerConsent(
    link.token,
    { disclosureVersion: ELECTRONIC_RECORDS_DISCLOSURE_VERSION },
    { database },
  );

  return link.token;
}

test("one drawing repeated on every page is sent, stored and embedded once", async () => {
  const { ana, envelopeId, signerIds } = await sendInitialedDocument();
  const anaToken = await openTurn(signerIds[0]!);
  const anaFields = (await getSigningPayloadForToken(anaToken, { database }))
    .currentSignerFields;
  const carrier = anaFields[0]!;
  const signature = anaFields.find((field) => field.type === "signature")!;

  assert.equal(anaFields.length, PAGE_COUNT + 1);
  assert.equal(carrier.type, "initials");

  // Naming a field that carries no image is refused, and nothing is saved.
  await assert.rejects(
    submitSigningForToken(
      anaToken,
      {
        clientTimezoneOffsetMinutes: 0,
        fields: anaFields.map((field) => ({
          fieldId: field.id,
          inputMethod: "drawn",
          sameImageAsFieldId: carrier.id,
          type: field.type,
        })),
      },
      { database, storageService },
    ),
    /não foi enviada/,
  );

  await submitSigningForToken(
    anaToken,
    {
      clientTimezoneOffsetMinutes: 0,
      fields: anaFields.map((field) =>
        field.id === carrier.id
          ? {
              fieldId: field.id,
              imageDataUrl: DRAWN,
              inputMethod: "drawn",
              type: field.type,
            }
          : {
              fieldId: field.id,
              inputMethod: "drawn",
              sameImageAsFieldId: carrier.id,
              type: field.type,
            },
      ),
      // Kept even though another field carried the image.
      rememberSignatureFieldId: signature.id,
    },
    {
      database,
      signedInAccount: {
        email: ana.email,
        emailVerified: true,
        id: ana.id,
      },
      storageService,
    },
  );

  assert.equal(await readSignature(ana.id, database), DRAWN);

  const stored = await database.query<{ count: number; keys: number }>(
    `
      select count(*)::int as count, count(distinct image_key)::int as keys
      from fields
      where envelope_id = $1 and signer_id = $2 and submitted_at is not null
    `,
    [envelopeId, signerIds[0]],
  );

  assert.deepEqual(stored.rows[0], { count: PAGE_COUNT + 1, keys: 1 });

  const biaToken = await openTurn(signerIds[1]!);
  const payload = await getSigningPayloadForToken(biaToken, { database });
  const carriers = payload.visibleFields.filter((field) => field.imageDataUrl);

  assert.equal(payload.visibleFields.length, PAGE_COUNT + 1);
  assert.equal(carriers.length, 1);
  assert.ok(
    payload.visibleFields.every(
      (field) =>
        field.id === carriers[0]!.id ||
        field.sameImageAsFieldId === carriers[0]!.id,
    ),
  );

  // Typed initials, and the last signature, which makes the final PDF.
  await submitSigningForToken(
    biaToken,
    {
      clientTimezoneOffsetMinutes: 0,
      fields: payload.currentSignerFields.map((field) => ({
        fieldId: field.id,
        inputMethod: "typed",
        type: field.type,
        value: field.type === "initials" ? "BR" : "Bia Reis",
      })),
    },
    { database, storageService },
  );

  const envelope = await database.query<{
    signed_pdf_key: string;
    status: string;
  }>(`select status, signed_pdf_key from envelopes where id = $1`, [
    envelopeId,
  ]);

  assert.equal(envelope.rows[0]?.status, "completed");

  const signed = await PDFDocument.load(
    (await storageService.getObject(envelope.rows[0]!.signed_pdf_key)).body,
  );

  assert.ok(signed.getPageCount() >= PAGE_COUNT);

  const imageRefs = new Set<string>();

  for (const page of signed.getPages().slice(0, PAGE_COUNT)) {
    const resources = page.node.Resources();
    const images = resources
      ?.lookup(PDFName.of("XObject"), PDFDict)
      .entries()
      .map(([, ref]) => ref.toString());

    assert.ok(images && images.length > 0, "a page has no initials drawn");
    images.forEach((ref) => imageRefs.add(ref));
  }

  assert.equal(imageRefs.size, 1);
});
