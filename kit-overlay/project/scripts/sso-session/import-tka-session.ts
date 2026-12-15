// scripts/sso-session/import-tka-session.ts
//
// Import a Pemberi Kerja TKA Online session that a tester obtained by logging in BY HAND (SIAPkerja SSO in their own
// Chrome), so test cases can run without the automated browser touching the SSO (Cloudflare refuses it since
// 2026-11-24). Only cookies of the app under test (kemnaker-tka-online-fe) are kept — SSO and Cloudflare cookies are
// never copied. The session is checked with GET /api/v1/auth/me and must belong to the role's own email before it is
// written to playwright/.auth/0007-<role>.json, the file loginSiapkerja() / rptka-pk-session.ts reuse.
//
// A. From a Chrome the tester opened with remote debugging (the script only READS cookies, it drives no page):
//      "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir=D:\qa-chrome\pemberi_kerja_9
//      → log in at https://kemnaker-tka-online-fe.appstudio.id with "Masuk dengan SIAPkerja" until Beranda, then:
//      pnpm sso:import --role pemberi_kerja_9 [--cdp http://127.0.0.1:9222]
// B. Without remote debugging — copy the values from DevTools → Application → Cookies:
//      pnpm sso:import --role pemberi_kerja_9 --session <tka_online_session> --xsrf <XSRF-TOKEN>
//
// The TKA session lives about 120 minutes; import again when test cases report "[Sesi manual] BLOCKED".

import fs from "fs";
import path from "path";
import { chromium, type BrowserContext } from "@playwright/test";
import { credentials } from "../../tests/fixtures/credentials";
import { SIAPKERJA_SSO_ROLES, ssoSessionFile, tkaSessionEmail, type Role } from "../../tests/support/helpers/auth";
import { FE_ORIGIN } from "../../tests/support/helpers/api";

type Cookie = Parameters<BrowserContext["addCookies"]>[0][number];

const FE_HOST = new URL(FE_ORIGIN).hostname;

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}

function fail(msg: string): never {
  console.error(`GAGAL: ${msg}`);
  process.exit(1);
}

const onlyTka = (c: { domain?: string }) => c.domain?.replace(/^\./, "") === FE_HOST;

/** Cookies of the TKA host from a Chrome the tester opened themselves. Disconnects without closing it. */
async function fromCdp(endpoint: string): Promise<Cookie[]> {
  const browser = await chromium.connectOverCDP(endpoint).catch((e: Error) =>
    fail(`tidak bisa terhubung ke ${endpoint} — buka Chrome dengan --remote-debugging-port (${e.message.split("\n")[0]})`),
  );
  try {
    const all = await Promise.all(browser.contexts().map((c) => c.cookies(FE_ORIGIN)));
    return all.flat().filter(onlyTka);
  } finally {
    await browser.close(); // connected browser: disconnects only, the tester's Chrome stays open
  }
}

function fromValues(session: string, xsrf: string | undefined): Cookie[] {
  const expires = Math.floor(Date.now() / 1000) + 120 * 60;
  const base = { domain: FE_HOST, path: "/", secure: true, sameSite: "Lax" as const, expires };
  const cookies: Cookie[] = [{ ...base, name: "tka_online_session", value: session, httpOnly: true }];
  if (xsrf) cookies.push({ ...base, name: "XSRF-TOKEN", value: xsrf, httpOnly: false });
  return cookies;
}

const wib = (epochSec: number) =>
  epochSec > 0 ? new Date(epochSec * 1000).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }) + " WIB" : "akhir sesi browser";

/** Where the session lands in TKA Online: the employer dashboard or the registration wizard. */
async function landingOf(ctx: BrowserContext): Promise<"dashboard" | "registrasi" | "tidak diketahui"> {
  const page = await ctx.newPage();
  try {
    await page.goto(`${FE_ORIGIN}/`, { waitUntil: "domcontentloaded", timeout: 60_000 });
    const nav = page.getByRole("navigation", { name: "Menu utama" });
    const wizard = page.getByRole("heading", { name: /Pendaftaran Akun Pemberi Kerja/i });
    await nav.or(wizard).first().waitFor({ timeout: 30_000 }).catch(() => undefined);
    if (await nav.isVisible().catch(() => false)) return "dashboard";
    if (await wizard.isVisible().catch(() => false)) return "registrasi";
    return "tidak diketahui";
  } finally {
    await page.close();
  }
}

/** --status: validity of every stored SIAPkerja session (read-only: GET /auth/me per role, nothing is written). */
async function status(): Promise<void> {
  const browser = await chromium.launch();
  try {
    console.log("Role                Sesi tersimpan     Cookie berlaku sampai        Keterangan");
    for (const role of SIAPKERJA_SSO_ROLES) {
      const email = credentials[role]?.email;
      const file = ssoSessionFile(role);
      let cookies: Cookie[] = [];
      if (fs.existsSync(file)) {
        try {
          cookies = (JSON.parse(fs.readFileSync(file, "utf8")).cookies ?? []).filter(onlyTka);
        } catch {
          cookies = [];
        }
      }
      const exp = cookies.find((c) => c.name === "tka_online_session")?.expires ?? 0;
      let state = "tidak ada";
      let note = "";
      if (cookies.length) {
        const ctx = await browser.newContext();
        await ctx.addCookies(cookies);
        const who = await tkaSessionEmail(ctx);
        await ctx.close();
        state = !who ? "kedaluwarsa" : who.toLowerCase() === email?.toLowerCase() ? "VALID" : "akun lain";
        if (state === "akun lain") note = "file berisi sesi akun lain — impor ulang";
      }
      if (state !== "VALID") note ||= `impor: pnpm sso:import --role ${role}`;
      console.log(`${role.padEnd(20)}${state.padEnd(19)}${(cookies.length ? wib(exp) : "-").padEnd(29)}${note}`);
    }
  } finally {
    await browser.close();
  }
}

async function main(): Promise<void> {
  if (process.argv.includes("--status")) return status();
  const role = arg("role") as Role | undefined;
  if (!role || !(role in credentials)) fail(`--role wajib diisi dengan slot di credentials.ts (mis. pemberi_kerja_9)`);
  const email = credentials[role].email;
  if (!email) fail(`email role "${role}" kosong di credentials.ts`);
  if (!SIAPKERJA_SSO_ROLES.includes(role)) console.warn(`PERINGATAN: "${role}" bukan akun SSO SIAPkerja.`);

  const session = arg("session");
  const cookies = session ? fromValues(session, arg("xsrf")) : await fromCdp(arg("cdp") ?? "http://127.0.0.1:9222");
  if (!cookies.some((c) => c.name === "tka_online_session")) {
    fail(`cookie tka_online_session untuk ${FE_HOST} tidak ditemukan — pastikan sudah login sampai Beranda`);
  }

  // Verify in a separate, empty browser: the session must be valid and belong to the role's email.
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext();
    await ctx.addCookies(cookies);
    const who = await tkaSessionEmail(ctx);
    if (!who) fail("sesi tidak valid (GET /api/v1/auth/me bukan 200) — login ulang lalu impor lagi");
    if (who.toLowerCase() !== email.toLowerCase()) {
      fail(`sesi milik ${who}, bukan ${email} (role "${role}") — tidak disimpan`);
    }
    // Keep the cookies as refreshed by that request (Laravel renews the session cookie on each response).
    const landing = await landingOf(ctx);
    const state = await ctx.storageState();
    const file = ssoSessionFile(role);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ cookies: state.cookies.filter(onlyTka), origins: [] }, null, 2));
    const exp = state.cookies.find((c) => c.name === "tka_online_session")?.expires ?? -1;
    console.log(`OK: sesi ${role} (${who}) disimpan ke ${file} — cookie berlaku sampai ${wib(exp)}.`);
    console.log(`    Landing TKA Online: ${landing}.`);
    if (landing === "registrasi") console.log(`    PERINGATAN: akun ini masih di wizard registrasi, bukan dashboard Pemberi Kerja.`);
    console.log(`    Jalankan test dengan QA_SSO_MANUAL=1 agar tidak ada login SSO otomatis.`);
  } finally {
    await browser.close();
  }
}

main().catch((e: Error) => fail(e.message));
