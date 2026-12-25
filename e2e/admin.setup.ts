import { expect, test } from "@playwright/test";

import { e2eSetupToken } from "../playwright.config";
import {
  E2E_PASSWORD,
  ORGANIZATION_NAME,
  supportEmail,
  watchForContentSecurityPolicyViolations,
} from "./support/admin-session";

test("the first visitor sets the site up", async ({
  context: adminContext,
  page: adminPage,
}) => {
  const runId = String(Date.now());
  const adminEmail = `admin+${runId}@example.com`;
  const outsiderEmail = `outsider+${runId}@elsewhere.example`;
  const cspViolations: string[] = [];
  watchForContentSecurityPolicyViolations(adminPage, cspViolations);

  await adminPage.goto("/setup");
  if (new URL(adminPage.url()).pathname === "/login") {
    throw new Error(
      "The site is already set up. Check that global setup wiped the E2E database before running this project.",
    );
  }

  // Until someone has set it up, every front door leads to the setup page
  // and nobody can create an ordinary account.
  for (const frontDoor of ["/", "/login", "/signup"]) {
    await adminPage.goto(frontDoor);
    await expect(adminPage).toHaveURL(/\/setup$/);
  }

  const earlySignup = await adminContext.request.post(
    "/api/auth/sign-up/email",
    {
      data: {
        email: outsiderEmail,
        name: "Olive Outsider",
        password: E2E_PASSWORD,
      },
      headers: { origin: new URL(adminPage.url()).origin },
    },
  );

  expect(earlySignup.status()).toBe(403);
  expect(await earlySignup.json()).toMatchObject({ code: "setup_required" });

  await adminPage.getByLabel("Nome da organização").fill(ORGANIZATION_NAME);
  await adminPage.getByLabel("Seu nome").fill("Ada Admin");
  await adminPage.getByLabel("Seu e-mail").fill(adminEmail);
  await adminPage.getByLabel("Senha").fill(E2E_PASSWORD);

  // Setup does not finish without an address people can write to for
  // help. Nothing stands in for it, the administrator's own included.
  await adminPage.getByLabel("Token de configuração").fill(e2eSetupToken);
  await adminPage.getByRole("button", { name: "Concluir" }).click();
  await expect(
    adminPage.getByText(
      "Informe um e-mail para onde as pessoas possam pedir ajuda",
    ),
  ).toBeVisible();
  await expect(adminPage).toHaveURL(/\/setup$/);
  await adminPage.getByLabel("E-mail de suporte").fill(supportEmail);

  // The deployment sets SETUP_TOKEN, so knowing the URL is not enough.
  await adminPage.getByLabel("Token de configuração").fill("not the token");
  await adminPage.getByRole("button", { name: "Concluir" }).click();
  await expect(
    adminPage.getByText("Este não é o token de configuração deste site"),
  ).toBeVisible();

  await adminPage.getByLabel("Token de configuração").fill(e2eSetupToken);
  await adminPage.getByRole("button", { name: "Concluir" }).click();

  // Setup ends signed in, on the administrator's settings.
  await expect(adminPage).toHaveURL(/\/settings#organization$/);
  await expect(
    adminPage.getByRole("link", { exact: true, name: ORGANIZATION_NAME }),
  ).toBeVisible();
  await expect(adminPage.getByLabel("Nome da organização")).toHaveValue(
    ORGANIZATION_NAME,
  );
  await expect(adminPage.getByLabel("E-mail de suporte")).toHaveValue(
    supportEmail,
  );
  // The starting sign-up rule is the administrator's own email domain.
  await expect(adminPage.getByLabel("Domínios de e-mail")).toHaveValue(
    "example.com",
  );
  await expect(
    adminPage.getByText("Os e-mails estão sendo capturados, não enviados"),
  ).toBeVisible();

  expect(cspViolations).toEqual([]);
});
