import { writeFile } from "node:fs/promises";

import { expect, test, type Page } from "@playwright/test";
import { degrees, PDFDocument, StandardFonts } from "pdf-lib";

import { signInAsAdministrator } from "./support/admin-session";
import { extractLink, waitForEmail } from "./support/outbox";

// The setup project (admin.setup.ts) creates the administrator.

const ANA_EMAIL = "ana.rubrica@example.com";
const BIA_EMAIL = "bia.rubrica@example.com";
const PAGE_COUNT = 5;

/** Five pages: the third lies on its side, and the fourth is a turned scan. */
async function writeMixedPdf(filePath: string) {
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);

  for (let number = 1; number <= PAGE_COUNT; number += 1) {
    const page = document.addPage(number === 3 ? [842, 595] : [595, 842]);

    page.drawText(`Contrato, folha ${String(number)}`, {
      font,
      size: 18,
      x: 72,
      y: page.getHeight() - 100,
    });

    if (number === 4) {
      page.setRotation(degrees(90));
    }
  }

  await writeFile(filePath, await document.save());

  return filePath;
}

async function placeSignature(page: Page, signer: string, y: number) {
  await page
    .getByRole("button", { name: new RegExp(`${signer}.*campo`) })
    .click();
  await page.getByRole("button", { exact: true, name: "Assinatura" }).click();

  const target = page.getByLabel("Posicionar o campo Assinatura na página 1");
  const box = await target.boundingBox();

  await target.click({ position: { x: box!.width * 0.3, y: box!.height * y } });
}

test("initials are asked for on every page from every signer, and given at once", async ({
  browser,
  page,
}, testInfo) => {
  const option = page
    .getByRole("checkbox", { name: "Rubrica em todas as páginas" })
    .filter({ visible: true });
  const visibleText = (text: string | RegExp) =>
    page.getByText(text).filter({ visible: true }).first();

  await test.step("one box adds them for the signer", async () => {
    await signInAsAdministrator(page);

    const pdfPath = await writeMixedPdf(testInfo.outputPath("rubricas.pdf"));

    await page.goto("/envelopes/new");
    await page.getByLabel("Título do documento").fill("Contrato rubricado");
    await page.getByLabel("Enviar PDF").setInputFiles(pdfPath);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/signers$/);
    await page.getByLabel("Nome do signatário 1").fill("Ana Rubrica");
    await page.getByLabel("E-mail do signatário 1").fill(ANA_EMAIL);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/prepare$/);
    await expect(page.getByRole("img", { name: "Página 1" })).toBeVisible();

    await placeSignature(page, "Ana Rubrica", 0.5);
    await expect(option).not.toBeChecked();
    await option.click();
    await expect(option).toBeChecked();
    await expect(
      visibleText(`${String(PAGE_COUNT + 1)} campos posicionados`),
    ).toBeVisible();

    for (let number = 1; number <= PAGE_COUNT; number += 1) {
      await expect(
        page.getByRole("button", { name: "Ana Rubrica · Rubrica" }),
      ).toHaveCount(1);

      if (number < PAGE_COUNT) {
        await page.getByRole("button", { name: "Próxima página" }).click();
        await expect(
          page.getByText(`Página ${String(number + 1)} de 5`),
        ).toBeVisible();
      }
    }

    await expect(page.getByRole("status")).toHaveText("Salvo");
  });

  await test.step("a signer added later is pointed out, and completed", async () => {
    await page.getByRole("link", { exact: true, name: "Voltar" }).click();
    await expect(page).toHaveURL(/\/signers$/);
    await page.getByRole("button", { name: "+ Adicionar signatário" }).click();
    await page.getByLabel("Nome do signatário 2").fill("Bia Rubrica");
    await page.getByLabel("E-mail do signatário 2").fill(BIA_EMAIL);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/prepare$/);
    await expect(option).not.toBeChecked();
    await expect(
      visibleText("Faltam 5 rubricas de Bia Rubrica."),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Completar" })
      .filter({ visible: true })
      .click();
    await expect(option).toBeChecked();
    await placeSignature(page, "Bia Rubrica", 0.65);

    const ana = await page
      .getByRole("button", { name: "Ana Rubrica · Rubrica" })
      .boundingBox();
    const bia = await page
      .getByRole("button", { name: "Bia Rubrica · Rubrica" })
      .boundingBox();

    expect(bia!.x + bia!.width).toBeLessThanOrEqual(ana!.x + 1);
    await page.screenshot({ path: testInfo.outputPath("editor.png") });
  });

  await test.step("unticking removes them, and it can be undone", async () => {
    await option.click();
    await expect(visibleText("2 campos posicionados")).toBeVisible();
    await page
      .getByRole("button", { name: "Desfazer" })
      .filter({ visible: true })
      .click();
    await expect(option).toBeChecked();
    await expect(visibleText("12 campos posicionados")).toBeVisible();
  });

  await test.step("one signer's place is repeated on the other pages", async () => {
    const ana = page.getByRole("button", { name: "Ana Rubrica · Rubrica" });
    const before = await ana.boundingBox();

    await page.mouse.move(before!.x + 10, before!.y + 10);
    await page.mouse.down();
    await page.mouse.move(before!.x + 10, before!.y - 140, { steps: 8 });
    await page.mouse.up();

    // Read on the page itself: choosing buttons can scroll the window.
    const placeOnPage = () =>
      ana.evaluate((element: HTMLElement) => ({
        left: Number.parseFloat(element.style.left),
        top: Number.parseFloat(element.style.top),
      }));
    const moved = await placeOnPage();

    expect(moved.top).toBeLessThan(90);
    await page
      .getByRole("button", { name: "Repetir em todas as páginas" })
      .filter({ visible: true })
      .click();
    await expect(
      visibleText("Rubrica repetida em todas as páginas."),
    ).toBeVisible();
    await page.getByRole("button", { name: "Próxima página" }).click();

    await expect(page.getByText("Página 2 de 5")).toBeVisible();

    const repeated = await placeOnPage();

    expect(Math.abs(repeated.top - moved.top)).toBeLessThan(0.1);
    expect(Math.abs(repeated.left - moved.left)).toBeLessThan(0.1);
    await expect(visibleText("12 campos posicionados")).toBeVisible();
    await expect(page.getByRole("status")).toHaveText("Salvo");
  });

  await test.step("the document is sent", async () => {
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

  for (const [index, email] of [ANA_EMAIL, BIA_EMAIL].entries()) {
    await test.step(`signer ${String(index + 1)} initials every page at once`, async () => {
      const invitation = await waitForEmail({
        template: "signing_invitation",
        to: email,
      });
      const context = await browser.newContext({
        viewport:
          index === 0
            ? { height: 900, width: 1440 }
            : { height: 844, width: 390 },
      });
      const signer = await context.newPage();

      await signer.goto(extractLink(invitation.text, "/sign/"));

      const consent = signer.getByRole("dialog", { name: "Antes de assinar" });

      await consent.getByRole("checkbox").check();
      await consent
        .getByRole("button", { name: "Aceitar e continuar" })
        .click();
      await expect(consent).toBeHidden();
      await expect(signer.getByText("6 obrigatórios pendentes")).toBeVisible();
      await expect(signer.getByText("0 de 5 · falta pág. 1")).toBeVisible();

      const repeat = signer.getByRole("button", {
        name: "Aplicar a mesma rubrica em todas",
      });

      await expect(repeat).toHaveCount(0);

      const initials = signer.getByRole("button", {
        exact: true,
        name: "Rubrica",
      });
      const dialog = signer.getByRole("dialog");

      await initials.click();

      if (index === 0) {
        // Drawn: one image for all five pages.
        await dialog.getByRole("tab", { name: "Desenhar" }).click();

        const canvas = await dialog.locator("canvas").boundingBox();

        await signer.mouse.move(canvas!.x + 40, canvas!.y + 40);
        await signer.mouse.down();
        await signer.mouse.move(canvas!.x + 160, canvas!.y + 90, { steps: 6 });
        await signer.mouse.up();
      }

      await dialog.getByRole("button", { name: "Aplicar rubrica" }).click();
      await expect(
        signer.getByText("Sua rubrica ainda falta em 4 páginas."),
      ).toBeInViewport();
      await signer.screenshot({
        path: testInfo.outputPath(`signer-${String(index + 1)}.png`),
      });
      await repeat.click();
      await expect(
        signer.getByText("Rubrica aplicada em 5 páginas."),
      ).toBeVisible();
      await expect(signer.getByText("1 obrigatório pendente")).toBeVisible();

      if (index === 1) {
        // Changed on one page: the others are offered the new one.
        await initials.click();
        await dialog.getByRole("textbox").fill("BXR");
        await dialog.getByRole("button", { name: "Aplicar rubrica" }).click();
        await expect(
          signer.getByText("Outra rubrica sua está em 4 páginas."),
        ).toBeVisible();
        await repeat.click();
        await signer.getByRole("button", { name: "Próxima página" }).click();
        await expect(initials).toHaveText("BXR");
        // What Ana drew once shows on this page too.
        await expect(
          signer.getByRole("img", { name: "Rubrica de Ana Rubrica" }),
        ).toBeVisible();
        await signer.getByRole("button", { name: "Página anterior" }).click();
      }

      await signer
        .getByRole("button", { exact: true, name: "Assinatura" })
        .click();
      await dialog.getByRole("button", { name: "Aplicar assinatura" }).click();
      await signer.getByRole("button", { name: "Concluir" }).click();
      await signer
        .getByRole("dialog", { name: "Concluir a assinatura?" })
        .getByRole("button", { name: "Concluir assinatura" })
        .click();
      await expect(signer).toHaveURL(/\/sign\/[^/]+\/done/);
      await context.close();
    });
  }
});
