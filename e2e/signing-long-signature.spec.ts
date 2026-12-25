import { expect, test } from "@playwright/test";

import { signInAsAdministrator } from "./support/admin-session";
import { extractLink, waitForEmail } from "./support/outbox";
import { writeSamplePdf } from "./support/sample-pdf";

// The setup project (admin.setup.ts) creates the administrator.

const SIGNER_EMAIL = "wren.wide@example.com";

test("a long typed signature keeps the signature dialog's buttons on a phone screen", async ({
  browser,
  page,
}, testInfo) => {
  await test.step("the sender sends a signature field", async () => {
    await signInAsAdministrator(page);

    const pdfPath = await writeSamplePdf(
      testInfo.outputPath("long-signature.pdf"),
    );

    await page.goto("/envelopes/new");
    await page.getByLabel("Título do documento").fill("Long typed signature");
    await page.getByLabel("Enviar PDF").setInputFiles(pdfPath);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/envelopes\/[^/]+\/signers$/);

    await page.getByLabel("Nome do signatário 1").fill("Wren Wide");
    await page.getByLabel("E-mail do signatário 1").fill(SIGNER_EMAIL);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/prepare$/);

    const placementTarget = page.getByLabel(
      "Posicionar o campo Assinatura na página 1",
    );

    await page.getByRole("button", { exact: true, name: "Assinatura" }).click();

    const box = await placementTarget.boundingBox();

    await placementTarget.click({
      position: { x: box!.width * 0.3, y: box!.height * 0.6 },
    });
    await expect(page.getByRole("status")).toHaveText("Salvo");
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/review$/);
    await page.getByRole("button", { name: "Enviar documento" }).click();

    const confirmation = page.getByRole("dialog", {
      name: "Enviar este documento?",
    });

    await confirmation.getByRole("checkbox").check();
    await confirmation.getByRole("button", { name: "Enviar agora" }).click();
    await expect(page).toHaveURL(/\/envelopes\/[^/]+$/);
  });

  await test.step("an 80-character typed signature stays inside the dialog", async () => {
    const invitation = await waitForEmail({
      template: "signing_invitation",
      to: SIGNER_EMAIL,
    });
    const signerContext = await browser.newContext({
      viewport: { height: 844, width: 390 },
    });
    const signerPage = await signerContext.newPage();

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

    const field = signerPage.getByRole("button", {
      exact: true,
      name: "Assinatura",
    });
    const dialog = signerPage.getByRole("dialog", {
      name: "Adicione sua assinatura",
    });

    await field.click();
    await expect(dialog).toBeVisible();

    const typed = dialog.getByLabel("Digite a assinatura");
    const longName = "W".repeat(80);

    await typed.fill(longName);
    await expect(typed).toHaveValue(longName);

    // Nothing in the dialog is wider than the dialog, so it never scrolls
    // sideways and every label stays on the 390 px screen.
    const widths = await dialog.evaluate((element) => ({
      client: element.clientWidth,
      scroll: element.scrollWidth,
    }));

    expect(widths.scroll).toBeLessThanOrEqual(widths.client);

    for (const control of [
      dialog.getByRole("tab", { name: "Digitar" }),
      dialog.getByRole("tab", { name: "Desenhar" }),
      dialog.getByRole("button", { name: "Aplicar assinatura" }),
      dialog.getByRole("button", { name: "Cancelar" }),
    ]) {
      const box = await control.boundingBox();

      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(390);
    }

    // The whole value is still applied.
    await dialog.getByRole("button", { name: "Aplicar assinatura" }).click();
    await expect(dialog).toBeHidden();

    await signerContext.close();
  });
});
