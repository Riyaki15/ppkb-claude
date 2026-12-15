/**
 * Manual login helper: the login form is protected by Cloudflare Turnstile,
 * which cannot be solved automatically. This opens a headed browser, pre-fills
 * the credentials, lets a human solve the Turnstile and submit, then saves the
 * session (cookies) to tests/fixtures/.auth/<role>.json for reuse as storageState.
 *
 * Usage: pnpm exec tsx tests/support/helpers/save-auth-state.ts <role>
 * Roles: keys of `credentials` in tests/fixtures/credentials.ts
 */
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { credentials, basicAuth } from "../../fixtures/credentials";

const LOGIN_PATH = "/accounts/login/";
const TIMEOUT_MS = 5 * 60_000;

async function main() {
  const role = process.argv[2] as keyof typeof credentials | undefined;
  if (!role || !(role in credentials)) {
    console.error(`Usage: save-auth-state.ts <role>. Roles: ${Object.keys(credentials).join(", ")}`);
    process.exit(1);
  }

  const baseURL = "https://ppkb-pai.internal.impstudio.id";
  const outFile = path.resolve(__dirname, `../../fixtures/.auth/${role}.json`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    baseURL,
    ignoreHTTPSErrors: true,
    ...(basicAuth ? { httpCredentials: basicAuth } : {}),
  });
  const page = await context.newPage();
  await page.goto(LOGIN_PATH, { waitUntil: "domcontentloaded" });

  await page.getByTestId("account-login-input-login").fill(credentials[role].email);
  await page.getByTestId("account-login-input-password").fill(credentials[role].password);

  console.log(`[${role}] Selesaikan Turnstile di browser lalu klik Login. Menunggu hingga 5 menit...`);
  await page.waitForURL((url) => !url.pathname.startsWith(LOGIN_PATH), { timeout: TIMEOUT_MS });

  await context.storageState({ path: outFile });
  console.log(`[${role}] Sesi tersimpan: ${outFile} (landing: ${page.url()})`);
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
