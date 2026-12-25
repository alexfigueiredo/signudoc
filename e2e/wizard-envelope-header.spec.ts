import { expect, test } from "@playwright/test";

import { signInAsAdministrator } from "./support/admin-session";
import { extractLink, waitForEmail } from "./support/outbox";
import { writeSamplePdf } from "./support/sample-pdf";

// The setup project (admin.setup.ts) creates the administrator.

const TITLE = "SAMPLE - Policy Acknowledgement (training)";
const SIGNER_EMAIL = "harper.header@example.com";

test("on a wide screen a completed envelope's buttons wrap instead of covering its title", async ({
  browser,
  page,
}, testInfo) => {
  let envelopeId = "";

  await test.step("the sender sends a document and the signer finishes it", async () => {
    await signInAsAdministrator(page);

    const pdfPath = await writeSamplePdf(testInfo.outputPath("header.pdf"));

    await page.goto("/envelopes/new");
    await page.getByLabel("Título do documento").fill(TITLE);
    await page.getByLabel("Enviar PDF").setInputFiles(pdfPath);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/envelopes\/[^/]+\/signers$/);
    envelopeId = /\/envelopes\/([^/]+)\/signers$/.exec(page.url())?.[1] ?? "";

    await page.getByLabel("Nome do signatário 1").fill("Harper Header");
    await page.getByLabel("E-mail do signatário 1").fill(SIGNER_EMAIL);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/prepare$/);
    await page.getByRole("button", { exact: true, name: "Assinatura" }).click();

    const placementTarget = page.getByLabel(
      "Posicionar o campo Assinatura na página 1",
    );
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
    await expect(page).toHaveURL(new RegExp(`/envelopes/${envelopeId}$`));

    const invitation = await waitForEmail({
      template: "signing_invitation",
      to: SIGNER_EMAIL,
    });
    const signerContext = await browser.newContext();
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
    await signerContext.close();
  });

  for (const width of [1424, 1044]) {
    await test.step(`at ${String(width)} px nothing covers the title`, async () => {
      await page.setViewportSize({ height: 900, width });
      await page.goto(`/envelopes/${envelopeId}`);

      const heading = page.getByRole("heading", { level: 1, name: TITLE });

      await expect(heading).toBeVisible();
      await expect(page.getByText("Baixar certificado").first()).toBeVisible();

      const layout = await heading.evaluate((title) => {
        const header = title.closest("section")!;
        const titleBox = title.getBoundingClientRect();
        const overlaps = [
          ...header.querySelectorAll<HTMLElement>("a, button"),
        ].filter((control) => {
          if (control.textContent?.startsWith("←")) {
            return false;
          }

          const box = control.getBoundingClientRect();

          return (
            box.width > 0 &&
            box.left < titleBox.right &&
            box.right > titleBox.left &&
            box.top < titleBox.bottom &&
            box.bottom > titleBox.top
          );
        });

        return {
          overflows: title.scrollWidth > title.clientWidth,
          overlaps: overlaps.map((control) => control.textContent),
          width: titleBox.width,
        };
      });

      expect(layout.overlaps).toEqual([]);
      expect(layout.overflows).toBe(false);
      expect(layout.width).toBeGreaterThan(200);
    });
  }
});
