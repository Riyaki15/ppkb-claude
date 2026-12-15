/**
 * Ad-hoc variant of save-auth-state.ts: the account comes from env vars
 * (ADHOC_EMAIL / ADHOC_PASSWORD) so the password is never written to disk.
 * Opens a headed browser, pre-fills the form, waits for a human to solve the
 * Cloudflare Turnstile + click Login, then saves the session to
 * tests/fixtures/.auth/<name>.json (gitignored).
 *
 * Usage: ADHOC_EMAIL=... ADHOC_PASSWORD=... pnpm exec tsx tests/support/helpers/save-auth-state-adhoc.ts <name>
 */
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const LOGIN_PATH = "/accounts/login/";
const TIMEOUT_MS = 5 * 60_000;

async function main() {
  const name = process.argv[2];
  const email = process.env.ADHOC_EMAIL;
  const password = process.env.ADHOC_PASSWORD;
  if (!name || !email || !password) {
    console.error("Usage: ADHOC_EMAIL=... ADHOC_PASSWORD=... save-auth-state-adhoc.ts <name>");
    process.exit(1);
  }

  const outFile = path.resolve(__dirname, `../../fixtures/.auth/${name}.json`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    baseURL: "https://ppkb-pai.internal.impstudio.id",
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  await page.goto(LOGIN_PATH, { waitUntil: "domcontentloaded" });
  await page.getByTestId("account-login-input-login").fill(email);
  await page.getByTestId("account-login-input-password").fill(password);

  console.log(`[${name}] Selesaikan Turnstile di browser lalu klik Login. Menunggu hingga 5 menit...`);
  await page.waitForURL((url) => !url.pathname.startsWith(LOGIN_PATH), { timeout: TIMEOUT_MS });

  await context.storageState({ path: outFile });
  console.log(`[${name}] Sesi tersimpan: ${outFile} (landing: ${page.url()})`);
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
