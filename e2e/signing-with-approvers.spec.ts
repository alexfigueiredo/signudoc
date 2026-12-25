import { expect, test } from "@playwright/test";

import { signInAsAdministrator } from "./support/admin-session";
import { extractLink, waitForEmail } from "./support/outbox";
import { writeSamplePdf } from "./support/sample-pdf";

// The setup project (admin.setup.ts) creates the administrator.
// A signer signs, then an approver approves and that
// finishes the envelope.

const SIGNER = { email: "sam.signer@example.com", name: "Sam Signer" };
const APPROVER = { email: "alex.approver@example.com", name: "Alex Approver" };

test("an approver approves after the signer, and that finishes the envelope", async ({
  browser,
  page,
}, testInfo) => {
  await test.step("the sender adds a signer and an approver", async () => {
    await signInAsAdministrator(page);

    const pdfPath = await writeSamplePdf(testInfo.outputPath("approval.pdf"));

    await page.goto("/envelopes/new");
    await page.getByLabel("Título do documento").fill("Needs an approval");
    await page.getByLabel("Enviar PDF").setInputFiles(pdfPath);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/envelopes\/[^/]+\/signers$/);

    await page.getByLabel("Nome do signatário 1").fill(SIGNER.name);
    await page.getByLabel("E-mail do signatário 1").fill(SIGNER.email);
    await page.getByRole("button", { name: "+ Adicionar signatário" }).click();
    await page.getByLabel("Nome do signatário 2").fill(APPROVER.name);
    await page.getByLabel("E-mail do signatário 2").fill(APPROVER.email);
    await page.getByLabel("Papel do signatário 2").selectOption("approver");
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/prepare$/);

    // Only the signer gets fields; the approver is not offered.
    await expect(
      page.getByRole("button", {
        name: /Alex Approver \d+ campos? posicionados?/,
      }),
    ).toHaveCount(0);
    await page
      .getByRole("button", { name: /Sam Signer \d+ campos? posicionados?/ })
      .click();
    await page.getByRole("button", { exact: true, name: "Assinatura" }).click();

    const placementTarget = page.getByLabel(
      "Posicionar o campo Assinatura na página 1",
    );
    const box = await placementTarget.boundingBox();

    await placementTarget.click({
      position: { x: box!.width * 0.3, y: box!.height * 0.3 },
    });
    await expect(page.getByRole("status")).toHaveText("Salvo");
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/review$/);
    await page.getByRole("button", { name: "Enviar documento" }).click();

    const confirmation = page.getByRole("dialog", {
      name: "Enviar este documento?",
    });

    await expect(confirmation).toContainText(
      "será enviado para 1 signatário e 1 aprovador.",
    );
    await expect(confirmation).toContainText(
      "A primeira pessoa (Sam Signer) recebe o aviso imediatamente.",
    );
    await confirmation.getByRole("checkbox").check();
    await confirmation.getByRole("button", { name: "Enviar agora" }).click();
    await expect(page).toHaveURL(/\/envelopes\/[^/]+$/);
  });

  await test.step("the signer signs", async () => {
    const invitation = await waitForEmail({
      template: "signing_invitation",
      to: SIGNER.email,
    });
    const context = await browser.newContext({
      viewport: { height: 900, width: 1440 },
    });
    const signerPage = await context.newPage();

    await signerPage.goto(extractLink(invitation.text, "/sign/"));

    const consent = signerPage.getByRole("dialog", {
      name: "Antes de assinar",
    });

    await consent
      .getByRole("checkbox", {
        name: "Concordo em usar registros e assinaturas eletrônicos",
      })
      .check();
    await consent.getByRole("button", { name: "Aceitar e continuar" }).click();
    await expect(consent).toBeHidden();
    await signerPage
      .getByRole("button", { exact: true, name: "Assinatura" })
      .click();
    await signerPage
      .getByRole("dialog", { name: "Adicione sua assinatura" })
      .getByRole("button", { name: "Aplicar assinatura" })
      .click();
    await signerPage.getByRole("button", { name: "Concluir" }).click();
    await signerPage
      .getByRole("dialog", { name: "Concluir a assinatura?" })
      .getByRole("button", { name: "Concluir assinatura" })
      .click();
    await expect(signerPage).toHaveURL(/\/sign\/[^/]+\/done/);
    await context.close();
  });

  await test.step("the approver approves, which completes it", async () => {
    const invitation = await waitForEmail({
      template: "signing_invitation",
      to: APPROVER.email,
    });
    const context = await browser.newContext({
      viewport: { height: 900, width: 1440 },
    });
    const approverPage = await context.newPage();

    await approverPage.goto(extractLink(invitation.text, "/sign/"));

    const consent = approverPage.getByRole("dialog", {
      name: "Antes de aprovar",
    });

    await consent
      .getByRole("checkbox", {
        name: "Concordo em usar registros e assinaturas eletrônicos",
      })
      .check();
    await consent.getByRole("button", { name: "Aceitar e continuar" }).click();
    await expect(consent).toBeHidden();
    await approverPage
      .getByRole("button", { exact: true, name: "Aprovar" })
      .click();
    await approverPage
      .getByRole("dialog", { name: "Aprovar este documento?" })
      .getByRole("button", { exact: true, name: "Aprovar" })
      .click();
    await expect(approverPage).toHaveURL(/\/sign\/[^/]+\/done/);
    await expect(
      approverPage.getByText("Sua aprovação foi registrada"),
    ).toBeVisible();
    await context.close();

    await waitForEmail({
      template: "completion_notification",
      to: APPROVER.email,
    });
  });
});
