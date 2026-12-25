import { expect, test } from "@playwright/test";

import { signInAsAdministrator } from "./support/admin-session";
import { extractLink, waitForEmail } from "./support/outbox";
import { writeSamplePdf } from "./support/sample-pdf";

// admin.setup.ts sets up the install and its administrator first.

const SIGNER_EMAIL = "cora.checkbox@example.com";

test("a checkbox group asks the signer to tick exactly as many boxes as its rule says", async ({
  browser,
  page,
}, testInfo) => {
  await test.step("the sender groups three checkboxes and asks for exactly two", async () => {
    await signInAsAdministrator(page);

    const pdfPath = await writeSamplePdf(
      testInfo.outputPath("checkbox-group.pdf"),
    );

    await page.goto("/envelopes/new");
    await page.getByLabel("Título do documento").fill("A checkbox group");
    await page.getByLabel("Enviar PDF").setInputFiles(pdfPath);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/envelopes\/[^/]+\/signers$/);

    await page.getByLabel("Nome do signatário 1").fill("Cora Checkbox");
    await page.getByLabel("E-mail do signatário 1").fill(SIGNER_EMAIL);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/prepare$/);
    await expect(page.getByRole("img", { name: "Página 1" })).toBeVisible();

    const place = async (tool: string, x: number, y: number) => {
      await page.getByRole("button", { exact: true, name: tool }).click();

      const target = page.getByLabel(`Posicionar o campo ${tool} na página 1`);
      const box = await target.boundingBox();

      expect(box).not.toBeNull();
      await target.click({
        position: { x: box!.width * x, y: box!.height * y },
      });
    };

    await place("Assinatura", 0.3, 0.75);
    await place("Caixa de seleção", 0.15, 0.3);

    // The field editor is on the page twice, for narrow and wide screens.
    const visible = <T extends ReturnType<typeof page.getByRole>>(locator: T) =>
      locator.filter({ visible: true });

    await visible(
      page.getByRole("button", { name: "+ Adicionar caixa e criar grupo" }),
    ).click();
    await visible(
      page.getByRole("button", { name: "+ Adicionar caixa ao grupo" }),
    ).click();
    await expect(
      page
        .getByText("3 caixas neste grupo. Marque pelo menos 1 caixa.")
        .filter({ visible: true }),
    ).toBeVisible();
    // The group's rule decides whether an answer is needed.
    await expect(
      visible(page.getByRole("button", { exact: true, name: "Opcional" })),
    ).toHaveCount(0);

    await visible(
      page.getByRole("combobox", { name: "O signatário marca" }),
    ).selectOption("exactly");
    await visible(
      page.getByRole("combobox", { name: "Número de caixas" }),
    ).selectOption("2");
    await expect(
      page
        .getByText("3 caixas neste grupo. Marque exatamente 2 caixas.")
        .filter({ visible: true }),
    ).toBeVisible();
    await expect(page.getByText("4 campos posicionados").first()).toBeVisible();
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

  await test.step("the signer can finish only with exactly two boxes ticked", async () => {
    const invitation = await waitForEmail({
      template: "signing_invitation",
      to: SIGNER_EMAIL,
    });
    const context = await browser.newContext({
      viewport: { height: 900, width: 1440 },
    });
    const signer = await context.newPage();

    await signer.goto(extractLink(invitation.text, "/sign/"));

    const consent = signer.getByRole("dialog", { name: "Antes de assinar" });

    await consent
      .getByRole("checkbox", {
        name: "Concordo em usar registros e assinaturas eletrônicos",
      })
      .check();
    await consent.getByRole("button", { name: "Aceitar e continuar" }).click();
    await expect(consent).toBeHidden();

    // The signature and the group; the three boxes are one question.
    await expect(signer.getByText("2 obrigatórios pendentes")).toBeVisible();
    await signer
      .getByRole("button", { exact: true, name: "Assinatura" })
      .click();
    await signer
      .getByRole("dialog", { name: "Adicione sua assinatura" })
      .getByRole("button", { name: "Aplicar assinatura" })
      .click();

    const boxes = signer.getByRole("button", {
      exact: true,
      name: "Caixa de seleção. Marque exatamente 2 caixas",
    });
    const finish = signer.getByRole("button", { name: "Concluir" });

    await expect(boxes).toHaveCount(3);

    await boxes.nth(0).click();
    await expect(signer.getByText("1 obrigatório pendente")).toBeVisible();
    await expect(finish).toBeDisabled();

    await boxes.nth(1).click();
    await expect(
      signer.getByText("Marque exatamente 2 caixas · 2 marcadas"),
    ).toBeVisible();
    await expect(finish).toBeEnabled();

    // A third box is one too many.
    await boxes.nth(2).click();
    await expect(
      signer
        .getByRole("alert")
        .filter({ hasText: "Há caixas demais marcadas" }),
    ).toBeVisible();
    await expect(finish).toBeDisabled();

    await boxes.nth(0).click();
    await expect(finish).toBeEnabled();

    await finish.click();
    await signer
      .getByRole("dialog", { name: "Concluir a assinatura?" })
      .getByRole("button", { name: "Concluir assinatura" })
      .click();
    await expect(signer).toHaveURL(/\/sign\/[^/]+\/done/);
    await context.close();
  });
});
