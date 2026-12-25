import type { FrameLocator, Page } from "@playwright/test";

export async function finishOrdinarySigning(page: Page | FrameLocator) {
  const finish = page.getByRole("dialog", { name: "Concluir a assinatura?" });
  await finish
    .getByRole("checkbox", {
      name: "Concordo em usar registros e assinaturas eletrônicos",
    })
    .check();
  await finish.getByRole("button", { name: "Concluir assinatura" }).click();
}
