import { expect, test } from "@playwright/test";

import { signInAsAdministrator } from "./support/admin-session";
import { extractLink, waitForEmail } from "./support/outbox";
import { writeSamplePdf } from "./support/sample-pdf";

// The setup project (admin.setup.ts) creates the administrator.

const SIGNER_EMAIL = "yani.yesno@example.com";

test("a Yes/No question places two radio buttons, and the signer picks exactly one", async ({
  browser,
  page,
}, testInfo) => {
  await test.step("one click places a required Yes and No pair", async () => {
    await signInAsAdministrator(page);

    const pdfPath = await writeSamplePdf(testInfo.outputPath("yes-no.pdf"));

    await page.goto("/envelopes/new");
    await page.getByLabel("Título do documento").fill("A Yes/No question");
    await page.getByLabel("Enviar PDF").setInputFiles(pdfPath);
    await page.getByRole("button", { name: "Avançar →" }).click();
    await expect(page).toHaveURL(/\/envelopes\/[^/]+\/signers$/);

    await page.getByLabel("Nome do signatário 1").fill("Yani Yesno");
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
    await place("Sim/Não", 0.15, 0.3);

    const yes = page.getByRole("button", {
      exact: true,
      name: "Yani Yesno · Opção única: Sim",
    });
    const no = page.getByRole("button", {
      exact: true,
      name: "Yani Yesno · Opção única: Não",
    });

    await expect(yes).toBeVisible();
    await expect(no).toBeVisible();

    // "No" sits on the same line, to the right of "Yes".
    const yesBox = await yes.boundingBox();
    const noBox = await no.boundingBox();

    expect(Math.abs(yesBox!.y - noBox!.y)).toBeLessThan(2);
    expect(noBox!.x).toBeGreaterThan(yesBox!.x + yesBox!.width);

    // "Yes" is selected, and the group is ready to send as it is.
    await expect(
      page.getByRole("textbox", { name: "O que esta opção significa" }),
    ).toHaveValue("Sim");
    await expect(
      page
        .getByText("2 opções neste grupo. O signatário escolhe uma.")
        .filter({ visible: true }),
    ).toBeVisible();
    await expect(page.getByText("3 campos posicionados").first()).toBeVisible();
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

  await test.step("the signer must answer, and one answer is enough", async () => {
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

    // The signature and the question; the two buttons are one question.
    await expect(signer.getByText("2 obrigatórios pendentes")).toBeVisible();
    await signer
      .getByRole("button", { exact: true, name: "Assinatura" })
      .click();
    await signer
      .getByRole("dialog", { name: "Adicione sua assinatura" })
      .getByRole("button", { name: "Aplicar assinatura" })
      .click();
    await expect(
      signer.getByRole("button", { name: "Concluir" }),
    ).toBeDisabled();

    await signer.getByRole("radio", { name: "Não" }).click();
    await signer.getByRole("radio", { name: "Sim" }).click();
    await expect(signer.getByRole("radio", { name: "Não" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await expect(signer.getByRole("radio", { name: "Sim" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await signer.getByRole("button", { name: "Concluir" }).click();
    await signer
      .getByRole("dialog", { name: "Concluir a assinatura?" })
      .getByRole("button", { name: "Concluir assinatura" })
      .click();
    await expect(signer).toHaveURL(/\/sign\/[^/]+\/done/);
    await context.close();
  });
});
