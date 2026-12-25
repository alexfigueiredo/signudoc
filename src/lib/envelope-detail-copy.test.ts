import assert from "node:assert/strict";
import { test } from "node:test";

import {
  canEditAutomaticReminders,
  describeAutomaticReminders,
  describeCopyRecipientDelivery,
  describeDeadlineDialogNote,
  describeEnvelopeDeadline,
} from "./envelope-detail-copy.ts";

test("copy recipient status copy distinguishes terminal outcomes from pending delivery (issue #238)", () => {
  assert.equal(
    describeCopyRecipientDelivery("draft"),
    "Recebe o documento finalizado depois que todos assinarem.",
  );
  assert.equal(
    describeCopyRecipientDelivery("sent"),
    "Recebe o documento finalizado depois que todos assinarem.",
  );
  assert.equal(
    describeCopyRecipientDelivery("completed"),
    "Recebeu o documento finalizado e o certificado.",
  );
  assert.equal(
    describeCopyRecipientDelivery("voided"),
    "Nenhuma cópia foi enviada porque este documento foi cancelado.",
  );
  assert.equal(
    describeCopyRecipientDelivery("declined"),
    "Nenhuma cópia foi enviada porque este documento foi recusado.",
  );
});

test("automatic reminder copy and editability reflect embedded vs email delivery (issue #246)", () => {
  assert.equal(
    describeAutomaticReminders({
      delivery: "embedded",
      reminderIntervalDays: null,
    }),
    "O SignuDoc não envia lembretes automáticos para documentos assinados dentro de outro aplicativo.",
  );
  // Even if a pre-existing DB row had a saved interval, embedded delivery
  // never shows an active schedule.
  assert.equal(
    describeAutomaticReminders({
      delivery: "embedded",
      reminderIntervalDays: 5,
    }),
    "O SignuDoc não envia lembretes automáticos para documentos assinados dentro de outro aplicativo.",
  );
  assert.equal(
    describeAutomaticReminders({
      delivery: "email",
      reminderIntervalDays: null,
    }),
    "Os lembretes automáticos estão desativados.",
  );
  assert.equal(
    describeAutomaticReminders({
      delivery: "email",
      reminderIntervalDays: 1,
    }),
    "Lembretes automáticos: todos os dias.",
  );
  assert.equal(
    describeAutomaticReminders({
      delivery: "email",
      reminderIntervalDays: 5,
    }),
    "Lembretes automáticos: a cada 5 dias.",
  );
  assert.equal(
    describeAutomaticReminders({
      reminderIntervalDays: 7,
    }),
    "Lembretes automáticos: toda semana.",
  );

  assert.equal(
    canEditAutomaticReminders({ delivery: "embedded", isOwnEnvelope: true }),
    false,
  );
  assert.equal(
    canEditAutomaticReminders({ delivery: "email", isOwnEnvelope: true }),
    true,
  );
  assert.equal(
    canEditAutomaticReminders({ delivery: "email", isOwnEnvelope: false }),
    false,
  );
  assert.equal(canEditAutomaticReminders({ isOwnEnvelope: true }), true);
});

test("deadline banner and dialog copy match embedded vs email link recovery (issue #247)", () => {
  const label = "24 de novembro de 2026 às 6:34 UTC";

  const embeddedExpiredBanner = describeEnvelopeDeadline({
    delivery: "embedded",
    expired: true,
    expiresAt: label,
  }).join("");

  assert.equal(
    embeddedExpiredBanner,
    `Expirou em ${label}. Ninguém pode assinar até que você defina um novo prazo e seu aplicativo solicite um novo link de assinatura.`,
  );
  assert.equal(
    describeEnvelopeDeadline({
      delivery: "email",
      expired: true,
      expiresAt: label,
    }).join(""),
    `Expirou em ${label}. Ninguém pode assinar até que você defina um novo prazo.`,
  );
  assert.equal(
    describeEnvelopeDeadline({
      delivery: "embedded",
      expired: false,
      expiresAt: label,
    }).join(""),
    `Expira em ${label}.`,
  );
  assert.equal(
    describeEnvelopeDeadline({
      delivery: "email",
      expired: false,
      expiresAt: null,
    }).join(""),
    "Sem prazo. Cada link de assinatura vale por sete dias.",
  );

  const embeddedExpiredNote = describeDeadlineDialogNote({
    delivery: "embedded",
    expired: true,
  });

  assert.doesNotMatch(embeddedExpiredNote, /voltará a funcionar/i);
  assert.match(embeddedExpiredNote, /continuam expirados/i);
  assert.match(embeddedExpiredNote, /solicitar um novo link/i);

  const embeddedActiveNote = describeDeadlineDialogNote({
    delivery: "embedded",
    expired: false,
  });

  assert.doesNotMatch(
    embeddedActiveNote,
    /já foi enviado continua funcionando/i,
  );
  assert.match(embeddedActiveNote, /mantêm a própria validade/i);
  assert.match(embeddedActiveNote, /solicitar um novo link/i);

  assert.equal(
    describeDeadlineDialogNote({ delivery: "email", expired: true }),
    "O novo prazo conta a partir de agora. O link de assinatura que já foi enviado voltará a funcionar.",
  );
  assert.equal(
    describeDeadlineDialogNote({ delivery: "email", expired: false }),
    "O novo prazo conta a partir de agora. O link de assinatura que já foi enviado continua funcionando até lá.",
  );
  assert.equal(
    describeDeadlineDialogNote({ expired: true }),
    "O novo prazo conta a partir de agora. O link de assinatura que já foi enviado voltará a funcionar.",
  );
});
