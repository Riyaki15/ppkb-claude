// PURE MODULE — no test() registration. Safe to import from specs and suites.
// Test 0016: Kelulusan (tickets 0016BM list/search/filter/pagination, 0016BN Import data lulus, 0016BO Sinkronisasi ke SIAGA).
import type { Browser, Page } from "@playwright/test";
import ExcelJS from "exceljs";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, EMPTY_STATE } from "../helpers/auth-state";
import { RUN_ID } from "../helpers/run-id";
import {
  HEADER,
  JENJANG,
  SEED_TAG,
  SIAGA_ACCOUNTS,
  buildCsv,
  buildXlsx,
  oversizedCsv,
  validRows,
  type ImportRow,
  type UploadFile,
} from "../helpers/kelulusan-data";
import { KelulusanPage } from "../pages/moderation/kelulusan/KelulusanPage";
import { KelulusanImportModal } from "../pages/moderation/kelulusan/import/KelulusanImportModal";
import { LogSiagaKelulusanPage } from "../pages/moderation/log-siaga/kelulusan/LogSiagaKelulusanPage";

const TEST_NAME = "0016-kelulusan-admin-test";
const BASE = "https://ppkb-pai.internal.impstudio.id";
const SERVER_ERROR_RE = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError|SQLSTATE|You have an error in your SQL/i;
const DENY_STATUS = [301, 302, 303, 307, 308, 401, 403, 404];

// Courses used by the seed (names exist on staging). Each course takes at most one row per account (duplicate key: no. akun + kursus).
export const KURSUS_A = "Kursus DASMEN SD 21 Des 2026";
export const KURSUS_B = "Kursus DASMEN SD 21 Des 2026 2";
// Preview-only course: never saved to, so its duplicate capacity stays untouched.
const KURSUS_PREVIEW = "QA 0008 K-6 Semua";
const TIDAK_TERHUBUNG = "Kursus LMS: tidak terhubung (kegiatan di luar LMS)";

export interface SendResult {
  unsynced: number;
  total: number;
  berhasil: number;
  tidakCocok: number;
  gagal: number;
}

export function createCtx(): SuiteContext {
  return { seeded: false, lastSend: undefined };
}

// ───────────────────────────── helpers ─────────────────────────────

async function shot(page: Page, tc: string, label: string): Promise<void> {
  await page.screenshot({ path: `./results/tests/${TEST_NAME}/screenshots/positive-${tc}-${label}.png`, fullPage: true });
}

const uniqueProgram = (label: string) => `${SEED_TAG} ${label} ${RUN_ID}`;

function freshRows(n: number, label: string, offset = 0): ImportRow[] {
  const program = uniqueProgram(label);
  return Array.from({ length: n }, (_, k) => ({
    noAkun: SIAGA_ACCOUNTS[(k + offset) % SIAGA_ACCOUNTS.length],
    nama: `${SEED_TAG} ${label} ${RUN_ID} ${k + 1}`,
    jenjang: JENJANG[(k + offset) % JENJANG.length],
    program: `${program} P${k + 1}`,
    mode: k % 2 === 0 ? "Daring" : "Luring",
  }));
}

async function openImport(page: Page): Promise<{ k: KelulusanPage; m: KelulusanImportModal }> {
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const m = new KelulusanImportModal(page);
  await m.open();
  return { k, m };
}

async function kursusValue(page: Page, label: string): Promise<string> {
  const k = new KelulusanPage(page);
  const opts = await k.selectOptions(k.kursus);
  const hit = opts.find((o) => o.text === label);
  if (!hit) throw new Error(`Kursus "${label}" tidak ada di filter Pelatihan (opsi: ${opts.map((o) => o.text).join(" | ")})`);
  return hit.value;
}

/** Import rows without course (or with a named course) and save. Returns the toast text. */
async function importAndSave(page: Page, rows: ImportRow[], kursusLabel?: string): Promise<string> {
  const { m } = await openImport(page);
  await m.uploadToPreview(buildCsv(rows));
  if (kursusLabel) await m.chooseKursus({ label: kursusLabel });
  const c = await m.counts();
  expect(c.valid, `baris valid di pratinjau (${JSON.stringify(c)})`).toBe(rows.length);
  await m.save();
  const toast = page.getByText(/data kelulusan tersimpan/).first();
  await toast.waitFor();
  return ((await toast.textContent()) ?? "").replace(/\s+/g, " ").trim();
}

/** Make sure there is at least one unsynced row (imports 3 fresh rows when the badge is 0). */
export async function ensureUnsynced(page: Page): Promise<number> {
  const k = new KelulusanPage(page);
  await k.openAndWait();
  let n = await k.syncBadgeCount();
  if (n === 0) {
    await importAndSave(page, freshRows(3, "Belum Sinkron"));
    await k.openAndWait();
    n = await k.syncBadgeCount();
  }
  expect(n).toBeGreaterThan(0);
  return n;
}

async function seedCount(page: Page, kursus: string): Promise<number> {
  const k = new KelulusanPage(page);
  await k.openAndWait(`q=${encodeURIComponent(`${SEED_TAG} Seed`)}&kursus=${kursus}&per_page=10`);
  return (await k.readSummary())?.total ?? 0;
}

/**
 * Idempotent seed (KEP-023): >= 54 QA0016 rows through Import data lulus (24 without course, 15 on course A, 15 on course B).
 * Re-importing the same rows is rejected as duplicates, so this is safe to call on every run.
 */
export async function ensureSeed(browser: Browser, ctx: SuiteContext): Promise<void> {
  if (ctx.seeded) return;
  const context = await browser.newContext({ storageState: authStatePath("admin"), baseURL: BASE });
  const page = await context.newPage();
  try {
    const batches = [
      { kursus: "none", label: null as string | null, n: 24, prog: `${SEED_TAG} Seed Tanpa Kursus`, off: 10, want: 24 },
      { kursus: "A", label: KURSUS_A, n: 22, prog: `${SEED_TAG} Seed Kursus A`, off: 40, want: 15 },
      { kursus: "B", label: KURSUS_B, n: 18, prog: `${SEED_TAG} Seed Kursus B`, off: 70, want: 15 },
    ];
    for (const b of batches) {
      const kv = b.label ? await kursusValue(page, b.label) : "none";
      if ((await seedCount(page, kv)) >= b.want) continue;
      const { m } = await openImport(page);
      await m.uploadToPreview(buildCsv(validRows(b.n, b.prog, { namePrefix: `${SEED_TAG} Seed`, offset: b.off })));
      if (b.label) await m.chooseKursus({ label: b.label });
      const c = await m.counts();
      if (c.valid > 0) {
        await m.save();
        await page.getByText(/data kelulusan tersimpan/).first().waitFor();
      }
    }
    ctx.seeded = true;
  } finally {
    await context.close();
  }
}

async function noServerError(page: Page): Promise<void> {
  expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
}

// ───────────────────────────── 0016BM: daftar, pencarian, filter, pagination ─────────────────────────────

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await test.step("Buka Admin Panel lalu klik menu Kelulusan di sidebar", async () => {
    await page.goto("/moderation/", { waitUntil: "domcontentloaded" });
    await expect(k.sidebarLink).toBeVisible();
    await k.sidebarLink.click();
    await expect(page).toHaveURL(/\/moderation\/kelulusan\/$/);
  });
  await test.step("Halaman daftar kelulusan terbuka", async () => {
    await expect(k.heading).toBeVisible();
    await expect(k.search).toBeVisible();
    await expect(k.rows.first()).toBeVisible();
    await shot(page, "TC01", "menu-kelulusan");
  });
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  await test.step("Header tabel sesuai tiket", async () => {
    const headers = await k.columnHeaders();
    expect(headers.slice(0, 6).map((h) => h.toLowerCase())).toEqual(["no", "nama", "no. akun", "jenjang", "program", "mode"]);
  });
  await test.step("Tiap baris memuat Jenjang dan Mode yang sah", async () => {
    const rows = await k.readRows();
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(JENJANG as readonly string[], `jenjang baris ${r.no}`).toContain(r.jenjang);
      expect(["Daring", "Luring"], `mode baris ${r.no}`).toContain(r.mode);
    }
    await shot(page, "TC02", "kolom-tabel");
  });
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const kv = await kursusValue(page, KURSUS_A);
  await k.filter({ kursus: kv });
  const rows = await k.readRows();
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) {
    expect(r.program.length, `teks program baris ${r.no}`).toBeGreaterThan(0);
    expect(r.kursusLine).toBe(`Kursus LMS: ${KURSUS_A}`);
  }
  await shot(page, "TC03", "program-berkursus");
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("kursus=none");
  const rows = await k.readRows();
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) expect(r.kursusLine).toBe(TIDAK_TERHUBUNG);
  await shot(page, "TC04", "program-tanpa-kursus");
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const name = `${SEED_TAG} Terbaru ${RUN_ID}`;
  await importAndSave(page, [{ noAkun: SIAGA_ACCOUNTS[0], nama: name, jenjang: "SD", program: uniqueProgram("Terbaru"), mode: "Daring" }]);
  await k.openAndWait();
  const rows = await k.readRows();
  expect(rows[0].nama, "baris paling atas = data yang baru diimpor").toBe(name);
  await shot(page, "TC05", "data-terbaru-di-atas");
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const kw = "seed 02";
  await k.openAndWait();
  await k.filter({ q: kw });
  const lower = await k.readRows();
  expect(lower.length).toBeGreaterThan(0);
  for (const r of lower) expect((r.nama + r.noAkun).toLowerCase()).toContain(kw);
  await shot(page, "TC06", "cari-nama");
  await k.filter({ q: kw.toUpperCase() });
  const upper = await k.readRows();
  expect(upper.map((r) => r.id)).toEqual(lower.map((r) => r.id));
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const kw = SIAGA_ACCOUNTS[5].slice(3, 10);
  await k.openAndWait();
  await k.filter({ q: kw });
  const rows = await k.readRows();
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) expect(r.noAkun + r.nama).toContain(kw);
  await shot(page, "TC07", "cari-no-akun");
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=50");
  const all = (await k.readSummary())?.total ?? 0;
  for (const j of JENJANG) {
    await k.openAndWait("per_page=50");
    await k.filter({ jenjang: j });
    const rows = await k.readRows();
    expect(rows.length, `jumlah baris jenjang ${j}`).toBeGreaterThan(0);
    for (const r of rows) expect(r.jenjang).toBe(j);
    if (j === "SD") await shot(page, "TC08", "filter-jenjang-sd");
  }
  await k.openAndWait();
  await k.filter({ jenjang: "" });
  expect((await k.readSummary())?.total).toBe(all);
}

export async function runTC09P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const kv = await kursusValue(page, KURSUS_A);
  await k.filter({ kursus: kv });
  const rows = await k.readRows();
  const sum = await k.readSummary();
  expect(sum?.total).toBeGreaterThanOrEqual(15);
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) expect(r.kursusLine).toBe(`Kursus LMS: ${KURSUS_A}`);
  await shot(page, "TC09", "filter-kursus-a");
}

export async function runTC10P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  await k.filter({ kursus: "none" });
  const sum = await k.readSummary();
  expect(sum?.total).toBeGreaterThanOrEqual(24);
  for (const r of await k.readRows()) expect(r.kursusLine).toBe(TIDAK_TERHUBUNG);
  await shot(page, "TC10", "filter-tanpa-kursus");
}

export async function runTC11P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const kv = await kursusValue(page, KURSUS_A);
  await k.filter({ q: `${SEED_TAG} Seed`, jenjang: "SD", kursus: kv });
  const rows = await k.readRows();
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) {
    expect(r.nama + r.noAkun).toContain(`${SEED_TAG} Seed`);
    expect(r.jenjang).toBe("SD");
    expect(r.kursusLine).toBe(`Kursus LMS: ${KURSUS_A}`);
  }
  await shot(page, "TC11", "kombinasi-filter");
}

export async function runTC12P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=10&page=2");
  expect((await k.readSummary())?.from).toBe(11);
  await k.filter({ jenjang: "SD" });
  const sum = await k.readSummary();
  expect(sum?.from).toBe(1);
  expect(page.url()).not.toMatch(/[?&]page=([2-9]|\d{2,})/);
  expect((await k.readRows())[0].no).toBe("1");
  await shot(page, "TC12", "kembali-halaman-1");
}

export async function runTC13P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=10");
  const sum = await k.readSummary();
  expect(sum?.raw).toMatch(/^Menampilkan 1–10 dari \d+ peserta$/);
  expect(sum?.total).toBeGreaterThanOrEqual(60);
  await shot(page, "TC13", "keterangan-pagination");
}

export async function runTC14P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=10");
  const p1 = await k.readRows();
  expect(p1.map((r) => r.no)).toEqual(Array.from({ length: 10 }, (_, i) => String(i + 1)));
  await k.paginationLink(2).click();
  await expect(k.summary).toContainText("11–20");
  const p2 = await k.readRows();
  expect(p2.map((r) => r.no)).toEqual(Array.from({ length: 10 }, (_, i) => String(i + 11)));
  expect(p2.some((r) => p1.some((x) => x.id === r.id))).toBe(false);
  await shot(page, "TC14", "halaman-2");
  await k.paginationLink(3).click();
  await expect(k.summary).toContainText("21–30");
  expect((await k.readRows()).map((r) => r.no)).toEqual(Array.from({ length: 10 }, (_, i) => String(i + 21)));
}

export async function runTC15P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  for (const n of ["25", "50"]) {
    await k.filter({ perPage: n });
    expect((await k.readRows()).length).toBe(Number(n));
    expect((await k.readSummary())?.raw).toContain(`Menampilkan 1–${n} dari`);
    await shot(page, "TC15", `per-halaman-${n}`);
  }
}

export async function runTC16P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await ensureUnsynced(page);
  const k = new KelulusanPage(page);
  await k.openAndWait();
  await k.filter({ status: "belum" });
  const rows = await k.readRows();
  expect(rows.length).toBeGreaterThan(0);
  await shot(page, "TC16", "penanda-belum-sinkron");
  for (const r of rows) expect(r.syncText, `penanda sinkron baris ${r.no} (KEP-028: label staging "Belum dikirim")`).toMatch(/Belum dikirim/);
}

export async function runTC17P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const jenjang = await k.selectOptions(k.jenjang);
  expect(jenjang.map((o) => o.text)).toEqual(["Semua jenjang", "SD", "SMP", "SMA", "SMK", "SLB"]);
  const kursus = (await k.selectOptions(k.kursus)).map((o) => o.text);
  expect(kursus[0]).toBe("Semua pelatihan");
  expect(kursus).toContain(KURSUS_A);
  expect(kursus).toContain(KURSUS_B);
  expect(kursus).toContain("Tanpa kursus (di luar LMS)");
  await shot(page, "TC17", "opsi-filter");
}

export async function runTC18P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  await k.filter({ q: `${SEED_TAG} Seed`, jenjang: "SD", kursus: "none", perPage: "25" });
  const viaForm = (await k.readRows()).map((r) => r.id);
  await k.openAndWait(`q=${encodeURIComponent(`${SEED_TAG} Seed`)}&jenjang=SD&kursus=none&per_page=25&page=1`);
  const viaUrl = (await k.readRows()).map((r) => r.id);
  expect(viaUrl.length).toBeGreaterThan(0);
  expect(viaUrl).toEqual(viaForm);
  await expect(k.search).toHaveValue(`${SEED_TAG} Seed`);
  await expect(k.jenjang).toHaveValue("SD");
  await expect(k.kursus).toHaveValue("none");
  await shot(page, "TC18", "parameter-url");
}

export async function runTC19N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  await k.filter({ q: "zzqxk-no-match" });
  expect(await k.rows.count()).toBe(0);
  await expect(k.empty).toBeVisible();
  await expect(k.empty).toContainText(/Tidak ada data yang cocok/);
  await noServerError(page);
}

export async function runTC20N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const kv = await kursusValue(page, KURSUS_A);
  // "Seed 011" belongs to the no-course batch, so with course A the intersection is empty.
  await k.filter({ q: `${SEED_TAG} Seed 011`, kursus: kv });
  expect(await k.rows.count()).toBe(0);
  await expect(k.empty).toBeVisible();
  expect((await k.readSummary())?.raw ?? "").not.toMatch(/Menampilkan 1–/);
}

export async function runTC21N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const dialogs: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });
  await k.openAndWait();
  const payload = "<script>alert(1)</script>";
  await k.filter({ q: payload });
  await page.waitForTimeout(500);
  expect(dialogs).toEqual([]);
  await noServerError(page);
  await expect(k.search).toHaveValue(payload);
  expect(await page.locator("main script", { hasText: "alert(1)" }).count()).toBe(0);
}

export async function runTC22N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=10");
  const total = (await k.readSummary())?.total ?? 0;
  await k.filter({ q: "' OR '1'='1" });
  await noServerError(page);
  const sum = await k.readSummary();
  expect(sum?.total ?? 0, "payload SQLi tidak boleh mengembalikan seluruh data").toBeLessThan(total);
}

export async function runTC23N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const resp = await page.goto("/moderation/kelulusan/", { waitUntil: "domcontentloaded" });
  const denied = [401, 403, 404].includes(resp?.status() ?? 0) || !/\/moderation\/kelulusan\/$/.test(page.url());
  expect(denied, `status ${resp?.status()} url ${page.url()}`).toBe(true);
  expect(await k.rows.count()).toBe(0);
  await expect(page.getByTestId("kelulusan-filter-form")).toHaveCount(0);
  await noServerError(page);
}

export async function runTC24N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const resp = await page.goto("/moderation/kelulusan/", { waitUntil: "domcontentloaded" });
  const redirected = /login|accounts/.test(page.url());
  expect(redirected || DENY_STATUS.includes(resp?.status() ?? 0), `status ${resp?.status()} url ${page.url()}`).toBe(true);
  await expect(page.getByTestId("kelulusan-filter-form")).toHaveCount(0);
}

export async function runTC25N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  for (const v of ["bukan-uuid", "00000000-0000-0000-0000-000000000000"]) {
    const resp = await k.open(`kursus=${v}`);
    expect(resp?.status(), `status kursus=${v}`).toBeLessThan(500);
    await noServerError(page);
  }
}

// Edge cases (0016BM)

export async function runTC26E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=10");
  const total = (await k.readSummary())?.total ?? 0;
  for (const ch of ["%", "_"]) {
    await k.filter({ q: ch });
    for (const r of await k.readRows()) expect(r.nama + r.noAkun, `karakter ${ch} dicari harfiah`).toContain(ch);
    const t = (await k.readSummary())?.total ?? 0;
    expect(t, `jumlah hasil untuk "${ch}" harus lebih kecil dari seluruh data`).toBeLessThan(total);
  }
}

export async function runTC27E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=25");
  const total = (await k.readSummary())?.total ?? 0;
  const last = Math.ceil(total / 25);
  await k.openAndWait(`per_page=25&page=${last}`);
  const sum = await k.readSummary();
  const from = (last - 1) * 25 + 1;
  expect(sum?.from).toBe(from);
  expect(sum?.to).toBe(total);
  expect(await k.rows.count()).toBe(total - from + 1);
  await expect(page.getByTestId("pagination-link-selanjutnya")).toHaveCount(0);
}

export async function runTC28E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const resp = await k.open("per_page=10&page=9999");
  expect(resp?.status()).toBeLessThan(500);
  await noServerError(page);
}

export async function runTC29E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  for (const v of ["1000", "0", "abc", "-5"]) {
    const resp = await k.open(`per_page=${v}`);
    expect(resp?.status(), `status per_page=${v}`).toBeLessThan(500);
    await noServerError(page);
    expect(await k.rows.count(), `jumlah baris per_page=${v}`).toBeLessThanOrEqual(50);
  }
}

export async function runTC30E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  const lead = "0012345678901";
  await m.uploadToPreview(buildCsv([{ noAkun: lead, nama: `${SEED_TAG} Nol ${RUN_ID}`, jenjang: "SD", program: uniqueProgram("Nol"), mode: "Daring" }]));
  const rows = await m.readRows();
  expect(rows[0].noAkun).toBe(lead);
  await m.close();
}

export async function runTC31E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  const longText = "Panjang ".repeat(20).trim();
  await m.uploadToPreview(buildCsv([{ noAkun: SIAGA_ACCOUNTS[0], nama: `${longText} ${RUN_ID}`, jenjang: "SD", program: `${longText} ${RUN_ID}`, mode: "Daring" }]));
  const rows = await m.readRows();
  expect(rows[0].nama).toContain(longText);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "tidak ada scroll horizontal halaman").toBeLessThanOrEqual(1);
  await m.close();
}

export async function runTC32E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=10");
  await k.filter({ jenjang: "SD" });
  const sum1 = await k.readSummary();
  expect(sum1?.total).toBeGreaterThan(10);
  await k.paginationLink(2).click();
  await expect(k.summary).toContainText("11–");
  await expect(k.jenjang).toHaveValue("SD");
  expect(page.url()).toContain("jenjang=SD");
  for (const r of await k.readRows()) expect(r.jenjang).toBe("SD");
  expect((await k.readSummary())?.total).toBe(sum1?.total);
}

// ───────────────────────────── 0016BN: Import data lulus ─────────────────────────────

const FIXED_VALID = (n: number, label: string): ImportRow[] => freshRows(n, label);

export async function runTC33P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  await expect(m.modal).toBeVisible();
  await expect(m.title).toHaveText("Import data lulus");
  await expect(m.modal).toContainText(".xlsx atau .csv");
  await expect(m.modal).toContainText("5 MB");
  await expect(m.linkTemplate).toBeVisible();
  await expect(m.inputFile).toBeVisible();
  await expect(m.btnUpload).toBeVisible();
  await expect(m.btnCancel).toBeVisible();
  await shot(page, "TC33", "modal-import");
}

export async function runTC34P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  const [download] = await Promise.all([page.waitForEvent("download"), m.linkTemplate.click()]);
  const path = await download.path();
  expect(download.suggestedFilename()).toMatch(/\.(xlsx|csv)$/);
  let header: string[] = [];
  if (/\.xlsx$/.test(download.suggestedFilename())) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path);
    const row = wb.worksheets[0].getRow(1);
    header = (row.values as unknown[]).slice(1).map((v) => String(v ?? "").trim()).filter(Boolean);
  } else {
    const fs = await import("node:fs");
    header = fs.readFileSync(path, "utf8").split(/\r?\n/)[0].split(",").map((s) => s.trim());
  }
  expect(header).toEqual([...HEADER]);
  expect(header.join("|")).not.toMatch(/kursus/i);
  await shot(page, "TC34", "unduh-template");
}

export async function runTC35P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  await m.uploadToPreview(buildCsv(FIXED_VALID(5, "Pratinjau Csv")));
  expect(await m.counts()).toEqual({ total: 5, valid: 5, invalid: 0 });
  const rows = await m.readRows();
  expect(rows).toHaveLength(5);
  for (const r of rows) expect(r.keterangan).toBe("Valid");
  await expect(m.selectKursus).toBeVisible();
  await expect(m.btnSave).toBeEnabled();
  await shot(page, "TC35", "pratinjau-csv");
}

export async function runTC36P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  await m.uploadToPreview(await buildXlsx(FIXED_VALID(5, "Pratinjau Xlsx")));
  expect(await m.counts()).toEqual({ total: 5, valid: 5, invalid: 0 });
  for (const r of await m.readRows()) expect(r.keterangan).toBe("Valid");
  await shot(page, "TC36", "pratinjau-xlsx");
}

export async function runTC37P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  await m.uploadToPreview(buildCsv(FIXED_VALID(2, "Dropdown Kursus")));
  const selected = await m.selectKursus.evaluate((s) => (s as HTMLSelectElement).selectedOptions[0].textContent?.trim());
  expect(selected).toBe("Tanpa kursus — kegiatan di luar LMS");
  const opts = await m.selectKursus.locator("option").allTextContents();
  expect(opts.length).toBeGreaterThan(1);
  expect(opts.map((o) => o.trim())).toContain(KURSUS_A);
  await expect(m.btnSave).toBeEnabled();
  await shot(page, "TC37", "dropdown-kursus");
}

export async function runTC38P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const rows = freshRows(3, "Simpan Tanpa Kursus");
  const { m } = await openImport(page);
  await m.uploadToPreview(buildCsv(rows));
  expect((await m.counts()).valid).toBe(3);
  await shot(page, "TC38", "pratinjau-sebelum-simpan");
  await m.save();
  const toast = page.getByText(/data kelulusan tersimpan/).first();
  await expect(toast).toContainText("3 data kelulusan tersimpan");
  await expect(m.modal).toBeHidden();
  await shot(page, "TC38", "notifikasi-tersimpan");
  await k.openAndWait();
  await k.filter({ q: `${SEED_TAG} Simpan Tanpa Kursus ${RUN_ID}` });
  const list = await k.readRows();
  expect(list).toHaveLength(3);
  for (const r of list) {
    expect(r.kursusLine).toBe(TIDAK_TERHUBUNG);
    expect(r.syncText).toMatch(/Belum/);
  }
  await shot(page, "TC38", "tabel-data-baru");
}

export async function runTC39P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const rows = freshRows(3, "Simpan Dengan Kursus");
  const { m } = await openImport(page);
  await m.uploadToPreview(buildCsv(rows));
  // Pick a course whose accounts are still free (duplicate key = no. akun + kursus); seed courses and the preview-only course are excluded.
  const options = await m.selectKursus.locator("option").evaluateAll((os) => os.map((o) => ({ v: (o as HTMLOptionElement).value, t: (o.textContent ?? "").trim() })));
  const reserved = new Set([KURSUS_A, KURSUS_B, KURSUS_PREVIEW]);
  let chosen = "";
  for (const o of options.filter((x) => x.v && !reserved.has(x.t)).slice(0, 30)) {
    await m.chooseKursus(o.v);
    if ((await m.counts()).valid === 3) {
      chosen = o.t;
      break;
    }
  }
  expect(chosen, "kursus dengan kapasitas akun bebas").not.toBe("");
  await m.save();
  await expect(page.getByText(/data kelulusan tersimpan/).first()).toContainText("3 data kelulusan tersimpan");
  await k.openAndWait();
  const kv = await kursusValue(page, chosen);
  await k.filter({ q: `${SEED_TAG} Simpan Dengan Kursus ${RUN_ID}`, kursus: kv });
  const list = await k.readRows();
  expect(list).toHaveLength(3);
  for (const r of list) {
    expect(r.kursusLine).toBe(`Kursus LMS: ${chosen}`);
    expect(r.syncText).toMatch(/Belum/);
  }
  await shot(page, "TC39", "tabel-data-berkursus");
}

export async function runTC40P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  // Rows identical to existing no-course seed rows: duplicates without a course, free on the preview-only course.
  const rows = validRows(3, `${SEED_TAG} Seed Tanpa Kursus`, { namePrefix: `${SEED_TAG} Seed`, offset: 10 });
  await m.uploadToPreview(buildCsv(rows));
  expect(await m.counts()).toEqual({ total: 3, valid: 0, invalid: 3 });
  await m.chooseKursus({ label: KURSUS_PREVIEW });
  expect(await m.counts()).toEqual({ total: 3, valid: 3, invalid: 0 });
  await m.chooseKursus("");
  expect(await m.counts()).toEqual({ total: 3, valid: 0, invalid: 3 });
  await shot(page, "TC40", "ganti-kursus-validasi-ulang");
}

async function previewInvalidClass(page: Page, bad: ImportRow, expectText: RegExp) {
  const { m } = await openImport(page);
  const good = freshRows(1, "Valid Pendamping")[0];
  await m.uploadToPreview(buildCsv([bad, good]));
  const c = await m.counts();
  const rows = await m.readRows();
  expect(c, JSON.stringify(rows)).toEqual({ total: 2, valid: 1, invalid: 1 });
  const badRow = rows.find((r) => r.keterangan !== "Valid");
  expect(badRow?.keterangan).toMatch(expectText);
  expect(rows.filter((r) => r.keterangan === "Valid")).toHaveLength(1);
}

export async function runTC41N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  await m.upload({ name: "bukan-berkas-kelulusan.txt", mimeType: "text/plain", buffer: Buffer.from("bukan csv") });
  await expect(m.previewForm).toHaveCount(0, { timeout: 15_000 });
  const body = (await page.locator("#kelulusan-import-body").innerText()).replace(/\s+/g, " ");
  expect(body).not.toContain("Pratinjau import");
  expect(body).toMatch(/format|didukung|\.xlsx|\.csv|tidak valid|ditolak/i);
  await noServerError(page);
}

export async function runTC42N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  await m.upload(oversizedCsv(5.1 * 1024 * 1024));
  await expect(m.previewForm).toHaveCount(0, { timeout: 30_000 });
  const body = (await page.locator("#kelulusan-import-body").innerText()).replace(/\s+/g, " ");
  expect(body).not.toContain("Pratinjau import");
  expect(body).toMatch(/5 ?MB|ukuran|terlalu besar|maksimal/i);
  await noServerError(page);
}

export async function runTC44N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const bad = { ...freshRows(1, "Nama Kosong")[0], nama: "" };
  await previewInvalidClass(page, bad, /nama/i);
}

export async function runTC45N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const bad = { ...freshRows(1, "Jenjang Salah")[0], jenjang: "SMX" };
  await previewInvalidClass(page, bad, /jenjang/i);
}

export async function runTC46N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const bad = { ...freshRows(1, "Program Kosong")[0], program: "" };
  await previewInvalidClass(page, bad, /program/i);
}

export async function runTC47N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const bad = { ...freshRows(1, "Mode Salah")[0], mode: "Hybrid" };
  await previewInvalidClass(page, bad, /mode/i);
}

export async function runTC48N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  // Accounts of the seed rows on course A are already recorded for course A.
  const rows = validRows(3, uniqueProgram("Duplikat Kursus A"), { namePrefix: `${SEED_TAG} Dup`, offset: 40 });
  await m.uploadToPreview(buildCsv(rows));
  expect((await m.counts()).valid).toBe(3);
  await m.chooseKursus({ label: KURSUS_A });
  expect(await m.counts()).toEqual({ total: 3, valid: 0, invalid: 3 });
  for (const r of await m.readRows()) expect(r.keterangan).toMatch(/duplikat|sudah/i);
  await expect(m.btnSave).toBeDisabled();
}

export async function runTC49N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  const existing = validRows(1, `${SEED_TAG} Seed Tanpa Kursus`, { namePrefix: `${SEED_TAG} Seed`, offset: 10 });
  const other = { ...existing[0], program: uniqueProgram("Program Lain") };
  await m.uploadToPreview(buildCsv([existing[0], other]));
  const rows = await m.readRows();
  expect(rows[0].keterangan).toMatch(/duplikat|sudah/i);
  expect(rows[1].keterangan).toBe("Valid");
  expect(await m.counts()).toEqual({ total: 2, valid: 1, invalid: 1 });
}

export async function runTC50N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  const one = freshRows(1, "Ganda Dalam Berkas")[0];
  await m.uploadToPreview(buildCsv([one, { ...one }]));
  const rows = await m.readRows();
  expect(await m.counts()).toEqual({ total: 2, valid: 1, invalid: 1 });
  expect(rows.filter((r) => r.keterangan === "Valid")).toHaveLength(1);
  expect(rows.find((r) => r.keterangan !== "Valid")?.keterangan).toMatch(/duplikat|ganda|berkas/i);
}

export async function runTC51N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  const rows = freshRows(2, "Semua Bermasalah").map((r) => ({ ...r, nama: "" }));
  await m.uploadToPreview(buildCsv(rows));
  expect(await m.counts()).toEqual({ total: 2, valid: 0, invalid: 2 });
  await expect(m.btnSave).toBeDisabled();
}

export async function runTC52N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const dialogs: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });
  const { m } = await openImport(page);
  const nama = "<script>alert(1)</script>";
  const program = "<img src=x onerror=alert(1)>";
  await m.uploadToPreview(buildCsv([{ ...freshRows(1, "Xss")[0], nama, program }]));
  await page.waitForTimeout(500);
  expect(dialogs).toEqual([]);
  const rows = await m.readRows();
  expect(rows[0].nama).toBe(nama);
  expect(rows[0].program).toBe(program);
  expect(await page.locator("#kelulusan-import-body img[onerror]").count()).toBe(0);
  await noServerError(page);
}

export async function runTC53N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const browser = page.context().browser() as Browser;
  const targets: [string, string][] = [
    ["GET", "/moderation/kelulusan/import/"],
    ["POST", "/moderation/kelulusan/import/"],
    ["GET", "/moderation/kelulusan/sinkron/"],
    ["POST", "/moderation/kelulusan/sinkron/"],
  ];
  for (const [label, state] of [
    ["peserta", authStatePath("peserta")],
    ["anonim", EMPTY_STATE],
  ] as const) {
    const context = await browser.newContext({ storageState: state, baseURL: BASE });
    try {
      for (const [method, url] of targets) {
        const resp = await context.request.fetch(url, { method, maxRedirects: 0, failOnStatusCode: false });
        const body = await resp.text();
        expect(DENY_STATUS, `${label} ${method} ${url} → ${resp.status()}`).toContain(resp.status());
        expect(body).not.toMatch(/Import data lulus|kelulusan-sync-count|data kelulusan tersimpan/);
      }
    } finally {
      await context.close();
    }
  }
}

export async function runTC54E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  const existing = validRows(1, `${SEED_TAG} Seed Tanpa Kursus`, { namePrefix: `${SEED_TAG} Seed`, offset: 10 })[0];
  await m.uploadToPreview(buildCsv([{ ...existing, program: existing.program.toUpperCase() }]));
  expect(await m.counts()).toEqual({ total: 1, valid: 0, invalid: 1 });
  expect((await m.readRows())[0].keterangan).toMatch(/duplikat|sudah/i);
}

export async function runTC55E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  const label = "Campur";
  const good = freshRows(3, label);
  const existing = validRows(1, `${SEED_TAG} Seed Tanpa Kursus`, { namePrefix: `${SEED_TAG} Seed`, offset: 10 })[0];
  const rows: ImportRow[] = [
    good[0],
    { ...freshRows(1, "Campur Nama Kosong")[0], nama: "" },
    good[1],
    { ...freshRows(1, "Campur Mode Salah")[0], mode: "Hybrid" },
    good[2],
    existing,
  ];
  const { m } = await openImport(page);
  await m.uploadToPreview(buildCsv(rows));
  expect(await m.counts()).toEqual({ total: 6, valid: 3, invalid: 3 });
  await m.save();
  await expect(page.getByText(/data kelulusan tersimpan/).first()).toContainText("3 data kelulusan tersimpan");
  await k.openAndWait();
  await k.filter({ q: `${SEED_TAG} ${label} ${RUN_ID}` });
  const list = await k.readRows();
  expect(list.map((r) => r.nama).sort()).toEqual(good.map((r) => r.nama).sort());
}

export async function runTC56E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  await m.upload(buildCsv([]));
  await expect(m.previewForm.or(page.locator("#kelulusan-import-body [role=alert]:not(:empty)"))).toBeVisible({ timeout: 15_000 });
  if (await m.previewForm.count()) {
    expect((await m.counts()).valid).toBe(0);
    await expect(m.btnSave).toBeDisabled();
  }
  await noServerError(page);
}

export async function runTC57E(args: { page: Page; ctx?: SuiteContext }) {
  // Same preview-level check as TC30-E but through .xlsx (text-formatted cell).
  const { page } = args;
  const { m } = await openImport(page);
  const lead = "0098765432101";
  await m.uploadToPreview(await buildXlsx([{ noAkun: lead, nama: `${SEED_TAG} Nol Xlsx ${RUN_ID}`, jenjang: "SD", program: uniqueProgram("Nol Xlsx"), mode: "Daring" }]));
  expect((await m.readRows())[0].noAkun).toBe(lead);
  await m.close();
}

export async function runTC58E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=10");
  const before = (await k.readSummary())?.total;
  const { m } = await openImport(page);
  await m.uploadToPreview(buildCsv(freshRows(3, "Batal")));
  await m.close();
  await expect(m.modal).toBeHidden();
  await k.openAndWait("per_page=10");
  expect((await k.readSummary())?.total).toBe(before);
}

export async function runTC59E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { m } = await openImport(page);
  const rows = Array.from({ length: 1001 }, (_, i) => ({
    noAkun: SIAGA_ACCOUNTS[i % SIAGA_ACCOUNTS.length],
    nama: `${SEED_TAG} Batas ${i}`,
    jenjang: "SD",
    program: `${SEED_TAG} Batas ${RUN_ID} ${i}`,
    mode: "Daring",
  }));
  await m.upload(buildCsv(rows));
  await expect(m.previewForm.or(page.locator("#kelulusan-import-body [role=alert]:not(:empty)"))).toBeVisible({ timeout: 60_000 });
  const body = (await page.locator("#kelulusan-import-body").innerText()).replace(/\s+/g, " ");
  expect(body).toMatch(/1000|1\.000|baris/i);
  expect(body).not.toMatch(/Total baris\s*1001\s*Siap diimpor\s*1001/);
  await noServerError(page);
}

// ───────────────────────────── 0016BO: Sinkronisasi ke SIAGA ─────────────────────────────

function mockProgress(n: number): string {
  return `<div data-testid="kelulusan-sync-progress" class="px-6 pt-6 pb-6 sm:px-8" hx-get="/moderation/kelulusan/sinkron/00000000-0000-0000-0000-000000000016/" hx-trigger="every 2s" hx-target="#kelulusan-sync-body" hx-swap="innerHTML"><h2 id="kelulusan-sync-title" class="pr-10 font-display text-2xl font-semibold text-gray-900">Mengirim ke SIAGA…</h2><p data-testid="kelulusan-sync-running" role="status" class="mt-4 text-sm text-gray-700">0 dari ${n} data diproses.</p></div>`;
}

function mockResult(r: { cocok: number; tidak: number; gagal: number }): string {
  return `<div data-testid="kelulusan-sync-progress" class="px-6 pt-6 pb-6 sm:px-8"><h2 id="kelulusan-sync-title" class="pr-10 font-display text-2xl font-semibold text-gray-900">Sinkronisasi selesai</h2><dl data-testid="kelulusan-sync-result" class="mt-4 grid grid-cols-3 gap-3 text-center"><div><dt>Berhasil</dt><dd data-testid="kelulusan-sync-result-cocok">${r.cocok}</dd></div><div><dt>Tidak cocok</dt><dd data-testid="kelulusan-sync-result-tidak-cocok">${r.tidak}</dd></div><div><dt>Gagal</dt><dd data-testid="kelulusan-sync-result-gagal">${r.gagal}</dd></div></dl><p class="mt-3 text-xs text-gray-500">Tidak cocok = no. akun belum punya akun di SIAGA; datanya tetap tersimpan di SIAGA.</p><div class="mt-6 flex justify-end gap-2"><a data-testid="kelulusan-sync-link-reload" href="/moderation/kelulusan/">Tutup dan muat ulang</a></div></div>`;
}

/** Mock the sync endpoints so nothing is sent to SIAGA (KEP-026). Returns the list of intercepted POSTs. */
async function mockSync(page: Page, n: number, result: { cocok: number; tidak: number; gagal: number }): Promise<string[]> {
  const posts: string[] = [];
  await page.route(/\/moderation\/kelulusan\/sinkron\/$/, async (route) => {
    if (route.request().method() === "POST") {
      posts.push(route.request().url());
      await route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: mockProgress(n) });
    } else {
      await route.continue();
    }
  });
  await page.route(/\/moderation\/kelulusan\/sinkron\/00000000-0000-0000-0000-000000000016\/$/, (route) =>
    route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: mockResult(result) }),
  );
  return posts;
}

async function openSyncModal(page: Page): Promise<KelulusanPage> {
  const k = new KelulusanPage(page);
  await k.btnSync.click();
  return k;
}

export async function runTC60P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const n = await ensureUnsynced(page);
  const k = new KelulusanPage(page);
  await expect(k.btnSync).toContainText(String(n));
  expect(await k.statusBarUnsynced()).toBe(n);
  await shot(page, "TC60", "badge-belum-sinkron");
}

export async function runTC61P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const n = await ensureUnsynced(page);
  const k = new KelulusanPage(page);
  const text = ((await k.syncStatus.textContent()) ?? "").replace(/\s+/g, " ").trim();
  expect(text).toMatch(new RegExp(`^${n} data belum sinkron · Sinkron terakhir: \\d{1,2} \\p{L}+ \\d{4} \\d{2}:\\d{2}$`, "u"));
  await shot(page, "TC61", "bilah-status");
}

export async function runTC62P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const n = await ensureUnsynced(page);
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && /kelulusan\/sinkron\//.test(r.url())) posts.push(r.url());
  });
  await openSyncModal(page);
  const count = page.getByTestId("kelulusan-sync-count");
  await expect(count).toBeVisible();
  await expect(count.locator("strong")).toHaveText(String(n));
  await expect(page.getByTestId("kelulusan-sync-btn-send")).toBeVisible();
  await shot(page, "TC62", "modal-konfirmasi");
  expect(posts).toEqual([]);
}

/** Real send to SIAGA staging (KEP-026): permanent. Returns the counts shown in the result view. */
async function sendAll(page: Page): Promise<SendResult> {
  const k = new KelulusanPage(page);
  const unsynced = await ensureUnsynced(page);
  const total = (await k.readSummary())?.total ?? 0;
  await openSyncModal(page);
  await expect(page.getByTestId("kelulusan-sync-count").locator("strong")).toHaveText(String(unsynced));
  await page.getByTestId("kelulusan-sync-btn-send").click();
  await expect(page.getByTestId("kelulusan-sync-result")).toBeVisible({ timeout: 180_000 });
  const n = async (id: string) => Number(((await page.getByTestId(id).textContent()) ?? "0").trim());
  return {
    unsynced,
    total,
    berhasil: await n("kelulusan-sync-result-cocok"),
    tidakCocok: await n("kelulusan-sync-result-tidak-cocok"),
    gagal: await n("kelulusan-sync-result-gagal"),
  };
}

export async function runTC63P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const k = new KelulusanPage(page);
  const res = await sendAll(page);
  await shot(page, "TC63", "hasil-sinkronisasi");
  expect(res.berhasil + res.tidakCocok + res.gagal, "berhasil + tidak cocok + gagal = jumlah dikirim").toBe(res.unsynced);
  await k.openAndWait();
  expect(await k.syncBadgeCount(), "yang tersisa belum sinkron hanya data gagal").toBe(res.gagal);
  await expect(k.syncStatus).toContainText(/Sinkron terakhir/);
  if (res.gagal === 0) await expect(k.syncStatus).toContainText("Semua data sudah tersinkron");
  await k.filter({ status: "berhasil" });
  expect(await k.rows.count()).toBeGreaterThan(0);
  await shot(page, "TC63", "status-berhasil-di-tabel");
  if (ctx) ctx.lastSend = res;
}

async function lastSend(args: { page: Page; ctx?: SuiteContext }): Promise<SendResult> {
  if (args.ctx?.lastSend) return args.ctx.lastSend as SendResult;
  await runTC63P(args);
  return args.ctx?.lastSend as SendResult;
}

export async function runTC64P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const res = await lastSend(args);
  const log = new LogSiagaKelulusanPage(page);
  await log.open();
  const top = (await log.readRows())[0];
  expect(res.total, "ada data tersinkron sebelumnya yang tidak ikut dikirim").toBeGreaterThan(res.unsynced);
  expect(top.data, "jumlah data pada log = hanya data belum sinkron").toBe(res.unsynced);
}

export async function runTC66P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const res = await lastSend(args);
  const log = new LogSiagaKelulusanPage(page);
  await log.open();
  const top = (await log.readRows())[0];
  expect(top.pelaku).toMatch(/admin/i);
  expect(top.data).toBe(res.unsynced);
  expect(top.berhasil).toBe(res.berhasil);
  expect(top.tidakCocok).toBe(res.tidakCocok);
  expect(top.gagal).toBe(res.gagal);
  expect(top.status).toBe("Selesai");
  await shot(page, "TC66", "log-pengiriman");
}

export async function runTC67P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await ensureUnsynced(page);
  const k = new KelulusanPage(page);
  await k.openAndWait("per_page=50");
  await k.filter({ status: "belum" });
  const belum = await k.readRows();
  expect(belum.length).toBeGreaterThan(0);
  for (const r of belum) expect(r.syncText).toMatch(/Belum/);
  await k.filter({ status: "berhasil" });
  const berhasil = await k.readRows();
  expect(berhasil.length).toBeGreaterThan(0);
  for (const r of berhasil) expect(r.syncText).toMatch(/Berhasil/);
  await shot(page, "TC67", "filter-status-sinkron");
}

export async function runTC68N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const n = await k.syncBadgeCount();
  test.skip(n > 0, `BLOCK: masih ada ${n} data belum sinkron; TC ini butuh kondisi tanpa data belum sinkron (jalankan sebelum seed atau setelah TC63-P)`);
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && /kelulusan\/sinkron\//.test(r.url())) posts.push(r.url());
  });
  await expect(k.syncStatus).toContainText("Semua data sudah tersinkron");
  await openSyncModal(page);
  await expect(page.getByTestId("kelulusan-sync-all-done")).toContainText("Semua data sudah tersinkron");
  await expect(page.getByTestId("kelulusan-sync-btn-send")).toHaveCount(0);
  expect(posts).toEqual([]);
}

export async function runTC69N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const n = await ensureUnsynced(page);
  const posts = await mockSync(page, n, { cocok: 0, tidak: 0, gagal: n });
  await openSyncModal(page);
  await page.getByTestId("kelulusan-sync-btn-send").click();
  await expect(page.getByTestId("kelulusan-sync-result-gagal")).toHaveText(String(n), { timeout: 30_000 });
  await expect(page.getByTestId("kelulusan-sync-result-cocok")).toHaveText("0");
  expect(posts).toHaveLength(1);
  await page.unroute(/\/moderation\/kelulusan\/sinkron\//);
  const k = new KelulusanPage(page);
  await k.openAndWait();
  expect(await k.syncBadgeCount(), "data tetap belum sinkron dan bisa dikirim ulang").toBe(n);
  await openSyncModal(page);
  await expect(page.getByTestId("kelulusan-sync-btn-send")).toBeVisible();
}

export async function runTC70N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const n = await ensureUnsynced(page);
  await mockSync(page, n, { cocok: 0, tidak: n, gagal: 0 });
  await openSyncModal(page);
  await page.getByTestId("kelulusan-sync-btn-send").click();
  await expect(page.getByTestId("kelulusan-sync-result-tidak-cocok")).toHaveText(String(n), { timeout: 30_000 });
  await expect(page.getByTestId("kelulusan-sync-result-cocok")).toHaveText("0");
  await expect(page.getByTestId("kelulusan-sync-result-gagal")).toHaveText("0");
  await expect(page.getByTestId("kelulusan-sync-modal")).toContainText("Tidak cocok");
}

export async function runTC71E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await lastSend(args);
  const k = new KelulusanPage(page);
  await k.openAndWait();
  test.skip((await k.syncBadgeCount()) > 0, "BLOCK: masih ada data belum sinkron (gagal) setelah TC63-P, kirim ulang tidak bisa diuji pada kondisi nol");
  const log = new LogSiagaKelulusanPage(page);
  await log.open();
  const before = (await log.readRows()).length;
  await k.openAndWait();
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && /kelulusan\/sinkron\//.test(r.url())) posts.push(r.url());
  });
  await openSyncModal(page);
  await expect(page.getByTestId("kelulusan-sync-all-done")).toBeVisible();
  await expect(page.getByTestId("kelulusan-sync-btn-send")).toHaveCount(0);
  await log.open();
  expect((await log.readRows()).length).toBe(before);
  expect(posts).toEqual([]);
}

// ───────────────────────────── 0016FA: filter applied on selection, no Cari button (admin) ─────────────────────────────

export async function runTC90P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const kv = await kursusValue(page, KURSUS_A);
  const param = (name: string) => new URL(page.url()).searchParams.get(name);

  await test.step("Jenjang diterapkan saat dipilih", async () => {
    await k.choose(k.jenjang, "SD");
    expect(param("jenjang")).toBe("SD");
    const rows = await k.readRows();
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(r.jenjang).toBe("SD");
  });
  await test.step("Pelatihan diterapkan saat dipilih", async () => {
    await k.choose(k.kursus, kv);
    expect(param("kursus")).toBe(kv);
    await expect(k.jenjang).toHaveValue("SD");
    const rows = await k.readRows();
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect([r.jenjang, r.kursusLine]).toEqual(["SD", `Kursus LMS: ${KURSUS_A}`]);
  });
  await test.step("Status sinkron diterapkan saat dipilih", async () => {
    await k.choose(k.status, "berhasil");
    expect(param("status")).toBe("berhasil");
    await expect(k.jenjang).toHaveValue("SD");
    await expect(k.kursus).toHaveValue(kv);
    const rows = await k.readRows();
    if (!rows.length) await expect(k.empty).toBeVisible();
    for (const r of rows) expect(r.syncText).toMatch(/Berhasil/);
  });
  await test.step("Baris per halaman diterapkan saat dipilih", async () => {
    await k.openAndWait();
    await k.choose(k.perPage, "25");
    expect(param("per_page")).toBe("25");
    await expect(k.perPage).toHaveValue("25");
    expect(await k.rows.count()).toBe(25);
    expect((await k.readSummary())?.raw).toContain("Menampilkan 1–25 dari");
    await shot(page, "TC90", "filter-otomatis-admin");
  });
}

export async function runTC92P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const k = new KelulusanPage(page);
  await k.openAndWait();
  const initial = { perPage: await k.perPage.inputValue(), total: (await k.readSummary())?.total ?? 0 };

  await expect(k.submit).toHaveCount(0);
  await expect(page.getByTestId("kelulusan-filter-form").getByRole("button", { name: "Cari" })).toHaveCount(0);
  await expect(k.reset).toBeVisible();
  await k.filter({ q: `${SEED_TAG} Seed`, jenjang: "SD", kursus: "none", status: "berhasil", perPage: "50" });
  await shot(page, "TC92", "sebelum-reset-admin");

  await k.submitVia(() => k.reset.click());
  await expect(page).toHaveURL(/\/moderation\/kelulusan\/$/);
  await expect(k.search).toHaveValue("");
  await expect(k.jenjang).toHaveValue("");
  await expect(k.kursus).toHaveValue("");
  await expect(k.status).toHaveValue("");
  await expect(k.perPage).toHaveValue(initial.perPage);
  const sum = await k.readSummary();
  expect([sum?.from, sum?.total]).toEqual([1, initial.total]);
  await shot(page, "TC92", "sesudah-reset-admin");
}
