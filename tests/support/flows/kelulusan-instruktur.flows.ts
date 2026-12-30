// PURE MODULE — no test() registration. Safe to import from specs and suites.
// Test 0016: Kelulusan, ticket 0016BS (menu Kelulusan for role Instruktur Nasional, read-only; URL /instruktur/kelulusan/, KEP-030).
import type { Browser, BrowserContext, Page } from "@playwright/test";
import { expect } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, EMPTY_STATE, type Role } from "../helpers/auth-state";
import { JENJANG, SEED_TAG, SIAGA_ACCOUNTS } from "../helpers/kelulusan-data";
import { KelulusanPage } from "../pages/moderation/kelulusan/KelulusanPage";
import { KelulusanInstrukturPage } from "../pages/instruktur/kelulusan/KelulusanInstrukturPage";
import { LogSiagaKelulusanPage } from "../pages/moderation/log-siaga/kelulusan/LogSiagaKelulusanPage";
import { ensureUnsynced, KURSUS_A } from "./kelulusan.flows";

const TEST_NAME = "0016-kelulusan-admin-test";
const BASE = "https://ppkb-pai.internal.impstudio.id";
const PATH = "/instruktur/kelulusan/";
const SERVER_ERROR_RE = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError|SQLSTATE|You have an error in your SQL/i;
const DENY_STATUS = [401, 403, 404];
const TIDAK_TERHUBUNG = "Kursus LMS: tidak terhubung (kegiatan di luar LMS)";
const SYNC_MARKER_RE = /Belum dikirim|Belum sinkron|Sinkronisasi ke SIAGA|Import data lulus|data belum sinkron|Semua data sudah tersinkron/i;

type Args = { page: Page; ctx?: SuiteContext };

// Instruktur Nasional accounts (KEP-030). The default page of the spec uses instruktur_i1 (Nasional + SD).
const NASIONAL_ROLES: [Role, string][] = [
  ["instruktur_i1", "SD"],
  ["instruktur_i4", "SMP"],
  ["instruktur_i7", "SMA"],
  ["instruktur", "TK-PAUD"],
];

// ───────────────────────────── helpers ─────────────────────────────

async function shot(page: Page, tc: string, label: string): Promise<void> {
  await page.screenshot({ path: `./results/tests/${TEST_NAME}/screenshots/positive-${tc}-${label}.png`, fullPage: true });
}

async function noServerError(page: Page): Promise<void> {
  expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
}

async function withContext<T>(page: Page, state: string | typeof EMPTY_STATE, fn: (context: BrowserContext) => Promise<T>): Promise<T> {
  const browser = page.context().browser() as Browser;
  const context = await browser.newContext({ storageState: state, baseURL: BASE });
  try {
    return await fn(context);
  } finally {
    await context.close();
  }
}

async function csrfHeaders(context: BrowserContext): Promise<Record<string, string>> {
  const token = (await context.storageState()).cookies.find((c) => c.name === "csrftoken")?.value ?? "";
  return { "X-CSRFToken": token, Referer: `${BASE}/` };
}

async function kursusValue(k: KelulusanInstrukturPage, label: string): Promise<string> {
  const hit = (await k.selectOptions(k.kursus)).find((o) => o.text === label);
  if (!hit) throw new Error(`Kursus "${label}" tidak ada di filter Pelatihan Instruktur`);
  return hit.value;
}

/** Text of <main> outside the data table (seed rows may legitimately contain words such as "Belum Sinkron" in their program name). */
async function textOutsideTable(page: Page): Promise<string> {
  return page.locator("main").evaluate((el) => {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("table").forEach((tb) => tb.remove());
    return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
  });
}

/** No per-row sync badge: nothing in the table body is exactly "Belum dikirim"/"Belum sinkron"/"Sudah ...". */
async function expectNoRowBadge(page: Page): Promise<void> {
  await expect(page.locator("tbody").getByText(/^\s*(Belum dikirim|Belum sinkron|Berhasil|Tidak cocok|Gagal)\s*$/i)).toHaveCount(0);
}

/** Open the Admin list and read the total number of participants. */
async function adminTotal(context: BrowserContext): Promise<number> {
  const p = await context.newPage();
  const k = new KelulusanPage(p);
  await k.openAndWait("per_page=10");
  return (await k.readSummary())?.total ?? 0;
}

/** As a role without permission: the sidebar has no Kelulusan menu and the URL is rejected. */
async function expectNoMenuAndDenied(page: Page, role: Role): Promise<void> {
  await withContext(page, authStatePath(role), async (context) => {
    const p = await context.newPage();
    await p.goto("/instruktur/", { waitUntil: "domcontentloaded" });
    await expect(p.getByTestId("sidebar-instruktur-link-courses")).toBeVisible();
    await expect(p.getByTestId("sidebar-instruktur-link-kelulusan")).toHaveCount(0);
    await expect(p.getByRole("link", { name: "Kelulusan", exact: true })).toHaveCount(0);
    const resp = await p.goto(PATH, { waitUntil: "domcontentloaded" });
    expect(DENY_STATUS, `${role} GET ${PATH} → ${resp?.status()}`).toContain(resp?.status() ?? 0);
    await expect(p.getByTestId("kelulusan-filter-form")).toHaveCount(0);
    await expect(p.locator("tr[data-testid^='kelulusan-row-']")).toHaveCount(0);
  });
}

// ───────────────────────────── Positive ─────────────────────────────

export async function runTC72P(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  await page.goto("/instruktur/", { waitUntil: "domcontentloaded" });
  await expect(k.sidebarLink).toBeVisible();
  await k.sidebarLink.click();
  await expect(page).toHaveURL(/\/instruktur\/kelulusan\/$/);
  await expect(k.heading).toBeVisible();
  await expect(k.filterForm).toBeVisible();
  await expect(k.rows.first()).toBeVisible();
  await expect(k.summary).toContainText("Menampilkan");
  await noServerError(page);
  await shot(page, "TC72", "menu-kelulusan-instruktur-nasional");
}

export async function runTC73P(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  await k.openAndWait("per_page=50");
  expect(await k.columnHeaders()).toEqual(["No", "Nama", "No. Akun", "Jenjang", "Program", "Mode"]);
  const rows = await k.readRows();
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) {
    expect(r.cellCount, `jumlah kolom baris ${r.no}`).toBe(6);
    expect(r.program).not.toBe("");
    expect(["Daring", "Luring"]).toContain(r.mode);
  }
  await k.filter({ kursus: await kursusValue(k, KURSUS_A) });
  const withCourse = await k.readRows();
  expect(withCourse.length).toBeGreaterThan(0);
  for (const r of withCourse) expect(r.kursusLine).toBe(`Kursus LMS: ${KURSUS_A}`);
  await k.filter({ kursus: "none" });
  const noCourse = await k.readRows();
  expect(noCourse.length).toBeGreaterThan(0);
  for (const r of noCourse) expect(r.kursusLine).toBe(TIDAK_TERHUBUNG);
  await shot(page, "TC73", "tabel-program-kursus");
}

export async function runTC74P(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  const kw = "seed 02";
  await k.openAndWait();
  await k.filter({ q: kw });
  const lower = await k.readRows();
  expect(lower.length).toBeGreaterThan(0);
  for (const r of lower) expect((r.nama + r.noAkun).toLowerCase()).toContain(kw);
  await shot(page, "TC74", "cari-nama");
  await k.filter({ q: kw.toUpperCase() });
  expect((await k.readRows()).map((r) => r.id)).toEqual(lower.map((r) => r.id));
  const akun = SIAGA_ACCOUNTS[5].slice(3, 10);
  await k.filter({ q: akun });
  const byAkun = await k.readRows();
  expect(byAkun.length).toBeGreaterThan(0);
  for (const r of byAkun) expect(r.noAkun + r.nama).toContain(akun);
}

export async function runTC75P(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  await k.openAndWait("per_page=50");
  expect((await k.selectOptions(k.jenjang)).map((o) => o.text)).toEqual(["Semua jenjang", "SD", "SMP", "SMA", "SMK", "SLB"]);
  const all = (await k.readSummary())?.total ?? 0;
  for (const j of JENJANG) {
    await k.openAndWait("per_page=50");
    await k.filter({ jenjang: j });
    const rows = await k.readRows();
    expect(rows.length, `jumlah baris jenjang ${j}`).toBeGreaterThan(0);
    for (const r of rows) expect(r.jenjang).toBe(j);
  }
  await k.openAndWait();
  const kv = await kursusValue(k, KURSUS_A);
  await k.filter({ q: `${SEED_TAG} Seed`, jenjang: "SD", kursus: kv });
  const combo = await k.readRows();
  expect(combo.length).toBeGreaterThan(0);
  for (const r of combo) {
    expect(r.nama + r.noAkun).toContain(`${SEED_TAG} Seed`);
    expect(r.jenjang).toBe("SD");
    expect(r.kursusLine).toBe(`Kursus LMS: ${KURSUS_A}`);
  }
  await shot(page, "TC75", "kombinasi-filter");
  await k.openAndWait("per_page=10&page=2");
  expect((await k.readSummary())?.from).toBe(11);
  await k.filter({ jenjang: "SD" });
  expect((await k.readSummary())?.from).toBe(1);
  await k.filter({ jenjang: "" });
  await k.openAndWait("per_page=50");
  expect((await k.readSummary())?.total).toBe(all);
}

export async function runTC76P(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  await k.openAndWait("per_page=10");
  const sum = await k.readSummary();
  expect(sum?.raw).toMatch(/^Menampilkan 1–10 dari \d+ peserta$/);
  const p1 = await k.readRows();
  expect(p1.map((r) => r.no)).toEqual(Array.from({ length: 10 }, (_, i) => String(i + 1)));
  await k.paginationLink(2).click();
  await expect(k.summary).toContainText("11–20");
  const p2 = await k.readRows();
  expect(p2.map((r) => r.no)).toEqual(Array.from({ length: 10 }, (_, i) => String(i + 11)));
  expect(p2.some((r) => p1.some((x) => x.id === r.id))).toBe(false);
  await shot(page, "TC76", "halaman-2");
  await k.openAndWait();
  for (const n of ["25", "50"]) {
    await k.filter({ perPage: n });
    expect((await k.readRows()).length).toBe(Number(n));
    expect((await k.readSummary())?.raw).toContain(`Menampilkan 1–${n} dari`);
  }
}

export async function runTC77P(args: Args) {
  const { page } = args;
  const admin = await withContext(page, authStatePath("admin"), adminTotal);
  expect(admin).toBeGreaterThan(0);
  for (const [role, label] of NASIONAL_ROLES) {
    const total = await withContext(page, authStatePath(role), async (context) => {
      const p = await context.newPage();
      const k = new KelulusanInstrukturPage(p);
      await k.openAndWait("per_page=10");
      return (await k.readSummary())?.total ?? 0;
    });
    expect(total, `total peserta Instruktur Nasional ${label} (${role}) vs Admin`).toBe(admin);
  }
  await new KelulusanInstrukturPage(page).openAndWait("per_page=10");
  await shot(page, "TC77", "total-sama-dengan-admin");
}

export async function runTC78P(args: Args) {
  const { page } = args;
  // Make sure Admin has data that is not yet sent to SIAGA, so a hidden marker is meaningful.
  const unsynced = await withContext(page, authStatePath("admin"), async (context) => ensureUnsynced(await context.newPage()));
  expect(unsynced).toBeGreaterThan(0);
  const k = new KelulusanInstrukturPage(page);
  await k.openAndWait("per_page=50");
  await expect(k.btnImport).toHaveCount(0);
  await expect(k.btnSync).toHaveCount(0);
  await expect(k.syncStatus).toHaveCount(0);
  await expect(k.statusFilter).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Import data lulus|Sinkronisasi ke SIAGA/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Import data lulus|Sinkronisasi ke SIAGA/i })).toHaveCount(0);
  const rows = await k.readRows();
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) expect(r.cellCount, `kolom baris ${r.no} (tanpa kolom status)`).toBe(6);
  expect(await textOutsideTable(page)).not.toMatch(SYNC_MARKER_RE);
  await expectNoRowBadge(page);
  expect(await page.locator("[data-testid^='kelulusan-sync']").count()).toBe(0);
  await shot(page, "TC78", "tanpa-kontrol-impor-dan-sinkron");
}

// ───────────────────────────── Negative ─────────────────────────────

export async function runTC79N(args: Args) {
  await expectNoMenuAndDenied(args.page, "instruktur_i2");
}

export async function runTC80N(args: Args) {
  await expectNoMenuAndDenied(args.page, "instruktur_i3");
}

export async function runTC81N(args: Args) {
  await expectNoMenuAndDenied(args.page, "instruktur_i5");
}

export async function runTC82N(args: Args) {
  const { page } = args;
  for (const role of ["peserta", "fasilitator", "admin"] as Role[]) {
    await withContext(page, authStatePath(role), async (context) => {
      const resp = await context.request.get(PATH, { maxRedirects: 0, failOnStatusCode: false });
      expect(DENY_STATUS.concat([302]), `${role} GET ${PATH} → ${resp.status()}`).toContain(resp.status());
      const body = await resp.text();
      expect(body).not.toContain("kelulusan-filter-form");
      expect(body).not.toMatch(/kelulusan-row-/);
    });
  }
}

export async function runTC83N(args: Args) {
  const { page } = args;
  await withContext(page, EMPTY_STATE, async (context) => {
    const resp = await context.request.get(PATH, { maxRedirects: 0, failOnStatusCode: false });
    const location = resp.headers()["location"] ?? "";
    expect(resp.status(), `anonim GET ${PATH}`).toBe(302);
    expect(location).toMatch(/\/accounts\/login\//);
    const body = await resp.text();
    expect(body).not.toContain("kelulusan-filter-form");
  });
}

export async function runTC84N(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  await k.openAndWait();
  const before = (await k.readSummary())?.total ?? 0;
  await withContext(page, authStatePath("instruktur_i1"), async (context) => {
    const headers = await csrfHeaders(context);
    for (const url of ["/moderation/kelulusan/import/", "/moderation/kelulusan/import/template/"]) {
      const r = await context.request.get(url, { maxRedirects: 0, failOnStatusCode: false });
      expect(r.status(), `Nasional GET ${url}`).toBe(403);
    }
    const post = await context.request.post("/moderation/kelulusan/import/", { headers, form: {}, maxRedirects: 0, failOnStatusCode: false });
    expect(post.status(), "Nasional POST impor").toBe(403);
  });
  // Control: the same POST from Admin reaches the view (400 "Pilih berkas ..."), so the 403 above comes from the permission, not CSRF.
  await withContext(page, authStatePath("admin"), async (context) => {
    const headers = await csrfHeaders(context);
    const post = await context.request.post("/moderation/kelulusan/import/", { headers, form: {}, maxRedirects: 0, failOnStatusCode: false });
    expect(post.status(), "Admin POST impor tanpa berkas").toBe(400);
    expect(await post.text()).toContain("Pilih berkas");
  });
  await k.openAndWait();
  expect((await k.readSummary())?.total).toBe(before);
}

export async function runTC85N(args: Args) {
  const { page } = args;
  const readAdmin = async (context: BrowserContext) => {
    const p = await context.newPage();
    const k = new KelulusanPage(p);
    await k.openAndWait();
    const badge = await k.syncBadgeCount();
    const log = new LogSiagaKelulusanPage(p);
    await log.open();
    return { badge, logRows: (await log.readRows()).length };
  };
  const before = await withContext(page, authStatePath("admin"), readAdmin);
  await withContext(page, authStatePath("instruktur_i1"), async (context) => {
    const headers = await csrfHeaders(context);
    const get = await context.request.get("/moderation/kelulusan/sinkron/", { maxRedirects: 0, failOnStatusCode: false });
    expect(get.status(), "Nasional GET sinkron").toBe(403);
    const post = await context.request.post("/moderation/kelulusan/sinkron/", { headers, form: {}, maxRedirects: 0, failOnStatusCode: false });
    expect(post.status(), "Nasional POST sinkron").toBe(403);
  });
  const after = await withContext(page, authStatePath("admin"), readAdmin);
  expect(after).toEqual(before);
}

export async function runTC86N(args: Args) {
  const { page } = args;
  await withContext(page, authStatePath("instruktur_i1"), async (context) => {
    for (const url of ["/moderation/kelulusan/", "/moderation/log-siaga/kelulusan/"]) {
      const r = await context.request.get(url, { maxRedirects: 0, failOnStatusCode: false });
      expect(r.status(), `Nasional GET ${url}`).toBe(403);
      const body = await r.text();
      expect(body).not.toMatch(/kelulusan-btn-import|kelulusan-btn-sync|kelulusan-log-row-/);
    }
  });
}

export async function runTC87N(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  const dialogs: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });
  await k.openAndWait("per_page=10");
  const total = (await k.readSummary())?.total ?? 0;
  const xss = "<script>alert(1)</script>";
  await k.filter({ q: xss });
  await page.waitForTimeout(500);
  expect(dialogs).toEqual([]);
  await noServerError(page);
  await expect(k.search).toHaveValue(xss);
  expect(await page.locator("main script", { hasText: "alert(1)" }).count()).toBe(0);
  await k.filter({ q: "' OR '1'='1" });
  await noServerError(page);
  expect((await k.readSummary())?.total ?? 0, "payload SQLi tidak boleh mengembalikan seluruh data").toBeLessThan(total);
}

// ───────────────────────────── Edge ─────────────────────────────

export async function runTC88E(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  await k.openAndWait("per_page=10");
  const base = await k.readRows();
  const baseTotal = (await k.readSummary())?.total ?? 0;
  for (const status of ["belum", "berhasil", "gagal", "tidak_cocok"]) {
    await k.openAndWait(`per_page=10&status=${status}`);
    expect((await k.readSummary())?.total, `status=${status}`).toBe(baseTotal);
    expect((await k.readRows()).map((r) => r.id)).toEqual(base.map((r) => r.id));
    expect(await textOutsideTable(page)).not.toMatch(SYNC_MARKER_RE);
    await expectNoRowBadge(page);
  }
}

export async function runTC89E(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  for (const q of ["page=9999", "per_page=7", "per_page=abc", "kursus=bukan-uuid", "kursus=00000000-0000-0000-0000-000000000000", "page=-1"]) {
    const resp = await k.open(q);
    expect(resp?.status(), `status ?${q}`).toBeLessThan(500);
    await noServerError(page);
  }
}

// ───────────────────────────── 0016FA: filter applied on selection, no Cari button ─────────────────────────────

export async function runTC91P(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  await k.openAndWait();
  const kv = await kursusValue(k, KURSUS_A);
  const param = (name: string) => new URL(page.url()).searchParams.get(name);

  await k.choose(k.jenjang, "SD");
  expect(param("jenjang")).toBe("SD");
  for (const r of await k.readRows()) expect(r.jenjang).toBe("SD");
  await k.choose(k.kursus, kv);
  expect(param("kursus")).toBe(kv);
  await expect(k.jenjang).toHaveValue("SD");
  const rows = await k.readRows();
  expect(rows.length).toBeGreaterThan(0);
  for (const r of rows) expect([r.jenjang, r.kursusLine]).toEqual(["SD", `Kursus LMS: ${KURSUS_A}`]);
  await k.openAndWait();
  await k.choose(k.perPage, "25");
  expect(param("per_page")).toBe("25");
  await expect(k.perPage).toHaveValue("25");
  expect(await k.rows.count()).toBe(25);
  expect((await k.readSummary())?.raw).toContain("Menampilkan 1–25 dari");
  await shot(page, "TC91", "filter-otomatis-instruktur");
}

export async function runTC93P(args: Args) {
  const { page } = args;
  const k = new KelulusanInstrukturPage(page);
  await k.openAndWait();
  const initial = { perPage: await k.perPage.inputValue(), total: (await k.readSummary())?.total ?? 0 };

  await expect(k.submit).toHaveCount(0);
  await expect(k.filterForm.getByRole("button", { name: "Cari" })).toHaveCount(0);
  await expect(k.reset).toBeVisible();
  await k.filter({ q: `${SEED_TAG} Seed`, jenjang: "SD", kursus: "none", perPage: "50" });
  await shot(page, "TC93", "sebelum-reset-instruktur");

  await k.submitVia(() => k.reset.click());
  await expect(page).toHaveURL(/\/instruktur\/kelulusan\/$/);
  await expect(k.search).toHaveValue("");
  await expect(k.jenjang).toHaveValue("");
  await expect(k.kursus).toHaveValue("");
  await expect(k.perPage).toHaveValue(initial.perPage);
  const sum = await k.readSummary();
  expect([sum?.from, sum?.total]).toEqual([1, initial.total]);
  await shot(page, "TC93", "sesudah-reset-instruktur");
}

/** Run the same check on the admin page (the given page) and on the Instruktur Nasional page. */
async function onBothPages(page: Page, check: (k: KelulusanPage | KelulusanInstrukturPage, p: Page) => Promise<void>): Promise<void> {
  await check(new KelulusanPage(page), page);
  await withContext(page, authStatePath("instruktur_i1"), async (context) => {
    const p = await context.newPage();
    await check(new KelulusanInstrukturPage(p), p);
  });
}

export async function runTC94N(args: Args) {
  await onBothPages(args.page, async (k, p) => {
    await k.openAndWait();
    await p.waitForLoadState("load");
    const before = { url: p.url(), ids: (await k.readRows()).map((r) => r.id), summary: (await k.readSummary())?.raw };
    let loads = 0;
    p.on("load", () => loads++);
    await k.search.pressSequentially("seed 02");
    await p.waitForTimeout(3000); // asserting that nothing happens: there is no signal to wait for
    expect(loads, "halaman tidak boleh dimuat ulang").toBe(0);
    expect(p.url()).toBe(before.url);
    expect((await k.readRows()).map((r) => r.id)).toEqual(before.ids);
    expect((await k.readSummary())?.raw).toBe(before.summary);
  });
}

export async function runTC95E(args: Args) {
  await onBothPages(args.page, async (k, p) => {
    await k.openAndWait();
    await p.waitForLoadState("load");
    const kw = "Seed 0";
    await k.search.fill(kw);
    await k.choose(k.jenjang, "SD");
    const params = new URL(p.url()).searchParams;
    expect([params.get("q"), params.get("jenjang")]).toEqual([kw, "SD"]);
    await expect(k.search).toHaveValue(kw);
    const rows = await k.readRows();
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.nama + r.noAkun).toContain(kw);
      expect(r.jenjang).toBe("SD");
    }
  });
}
