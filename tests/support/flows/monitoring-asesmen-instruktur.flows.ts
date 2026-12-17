// PURE MODULE — no test() registration. Safe to import from specs and suites.
import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";
import type { Browser, BrowserContext, Page, Response } from "@playwright/test";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, type Role } from "../helpers/auth-state";
import { credentials } from "../../fixtures/credentials";
import type { Pengajar } from "../helpers/course-mapping-form";
import { InstrukturMonitoringAsesmenPage } from "../pages/instruktur/monitoring/InstrukturMonitoringAsesmenPage";
import { MonitoringAsesmenPage } from "../pages/fasilitator/monitoring/MonitoringAsesmenPage";
import { AdminCourseMappingEditPage } from "../pages/moderation/all-courses/[courseId]/edit/AdminCourseMappingEditPage";
import { UsersListPage } from "../pages/moderation/users/UsersListPage";
import { UserEditFormPage } from "../pages/moderation/users/[userId]/edit/UserEditFormPage";

const TEST_NAME = "0009-monitoring-asesmen-instruktur-test";
const FIXTURE_0008 = path.resolve(__dirname, "../../../results/tests/0008-monitoring-progres-instruktur-test/fixtures.json");

// ---------------------------------------------------------------------------------------------
// Test data (see Pre-Condition in test-report.md; KEP-017)
// ---------------------------------------------------------------------------------------------
const PRETEST_ID = "17ac9325-c5c7-4598-b3cb-24aa4c2e72b9"; // "Pretest PPKB PAI": Semua, pengajar Pusat (already mapped)
const Q1_ID = "14013f74-bd5c-4e86-997c-b05db87789f7"; // "Kursus DASMEN SD 14Des 2026": DASMEN SD; set to Pusat + Wilayah
const Q1_TITLE = "Kursus DASMEN SD 14Des 2026";
const Q2_ID = "367c4c29-5b78-499a-b0e5-38d0f687a213"; // "Kursus DASMEN SD 14Des 2026 2": DASMEN SD; set to Wilayah + Kabupaten
const Q2_TITLE = "Kursus DASMEN SD 14Des 2026 2";
const Q3_ID = "fa1ea49f-037c-4a37-aa4f-397ec12e978a"; // "LMS PPKB Daring DASMEN SMA dan SMK": set to Pusat
const Q4_ID = "80450e4c-c6fb-4500-9c18-291a4e9d5421"; // "Kursus DASMEN SD 14Des 2026 3": legacy, left without mapping
const Q1_PENGAJAR: Pengajar[] = ["nasional", "provinsi"];
const MAPPING: Array<{ id: string; pengajar: Pengajar[] }> = [
  { id: Q1_ID, pengajar: Q1_PENGAJAR },
  { id: Q2_ID, pengajar: ["provinsi", "kabupaten"] },
  { id: Q3_ID, pengajar: ["nasional"] },
];

// I-n accounts (created for test 0008): Tingkat + Jenjang Mengajar. I-6 is the long-standing "instruktur" account.
const ACCOUNT = {
  I1: "instruktur_i1", // Nasional + SD
  I2: "instruktur_i2", // Provinsi + SD
  I3: "instruktur_i3", // Kabupaten + SD
  I4: "instruktur_i4", // Nasional + SMP
  I5: "instruktur_i5", // no Tingkat Instruktur
  I6: "instruktur", // Nasional + TK-PAUD
} as const satisfies Record<string, Role>;

const SERVER_ERROR_RE = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError|SQLSTATE|You have an error in your SQL/i;
const SPREADSHEET_RE = /spreadsheet|excel|octet-stream/i;
const DENY_STATUS = [401, 403, 404];
const REDIRECT_STATUS = [301, 302, 303, 307, 308];
const EXPECTED_HEADERS = ["NO", "NAMA", "NO. AKUN", "PAKET", "NILAI", "PEDAGOGIK (%)", "PROFESIONAL (%)", "SELESAI", "KETERANGAN"];
const MONITORING_PATH = "/instruktur/monitoring/";

interface AsesmenView {
  open(rawQuery: string): Promise<Response | null>;
  courseOptions(): Promise<Array<{ value: string; text: string }>>;
  quizOptions(): Promise<Array<{ value: string; text: string }>>;
  headers(): Promise<string[]>;
  rowCount(): Promise<number>;
  rowTexts(): Promise<string[]>;
  participantNames(): Promise<string[]>;
  statTexts(): Promise<string[]>;
  bodyText(): Promise<string>;
}

export function createCtx(): SuiteContext {
  return {};
}

async function shot(page: Page, nn: string, label: string) {
  await page.screenshot({
    path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`,
    fullPage: true,
  });
}

const q = (courseId: string, quizId?: string, extra = "") =>
  `tab=asesmen&course_id=${courseId}${quizId ? `&quiz_id=${quizId}` : ""}${extra}`;
const exportUrl = (courseId: string, quizId: string) =>
  `${MONITORING_PATH}export-asesmen/?course_id=${courseId}&quiz_id=${quizId}&q=`;

// ---------------------------------------------------------------------------------------------
// Session / navigation helpers
// ---------------------------------------------------------------------------------------------
function requireSession(role: Role): string {
  const file = authStatePath(role);
  if (!fs.existsSync(file)) {
    throw new Error(
      `Sesi login "${role}" belum ada (${file}). Buat dengan: pnpm exec tsx tests/support/helpers/save-auth-state.ts ${role}`,
    );
  }
  return file;
}

// Opens a second browser context (another role) next to the primary `page` of the test.
async function openAs(page: Page, role: Role): Promise<{ context: BrowserContext; page: Page }> {
  const browser = page.context().browser();
  if (!browser) throw new Error("Browser instance not available for the extra context");
  const context = await browser.newContext({
    storageState: requireSession(role),
    baseURL: test.info().project.use.baseURL,
    ignoreHTTPSErrors: true,
  });
  return { context, page: await context.newPage() };
}

async function withRole<T>(page: Page, role: Role, fn: (p: Page) => Promise<T>): Promise<T> {
  const other = await openAs(page, role);
  try {
    return await fn(other.page);
  } finally {
    await other.context.close();
  }
}

// Course option values of the Asesmen tab of an Instruktur page.
async function courseIdsOf(page: Page): Promise<string[]> {
  const view = new InstrukturMonitoringAsesmenPage(page);
  const resp = await view.open("tab=asesmen");
  expect(resp?.status(), "Tab Asesmen Instruktur harus bisa dibuka").toBe(200);
  expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
  return (await view.courseOptions()).map((o) => o.value);
}

async function courseIdsAs(page: Page, role: Role): Promise<string[]> {
  return withRole(page, role, courseIdsOf);
}

// Admin view (reference). Quiz ids are looked up once per worker and cached.
const quizCache = new Map<string, string[]>();
async function adminQuizIds(page: Page, courseId: string): Promise<string[]> {
  const cached = quizCache.get(courseId);
  if (cached) return cached;
  const ids = await withRole(page, "admin", async (p) => {
    const view = new MonitoringAsesmenPage(p);
    const resp = await view.open(q(courseId));
    expect(resp?.status(), "Admin Asesmen harus bisa dibuka").toBe(200);
    return (await view.quizOptions()).map((o) => o.value);
  });
  expect(ids.length, `kursus ${courseId} harus punya kuis`).toBeGreaterThan(0);
  quizCache.set(courseId, ids);
  return ids;
}

async function adminNames(page: Page, courseId: string, quizId: string): Promise<string[]> {
  return withRole(page, "admin", async (p) => {
    const view = new MonitoringAsesmenPage(p);
    await view.open(q(courseId, quizId));
    return view.participantNames();
  });
}

interface Snapshot {
  headers: string[];
  stats: string[];
  rowCount: number;
  firstRows: string[];
}

async function snapshotOf(view: AsesmenView, query: string): Promise<Snapshot> {
  const resp = await view.open(query);
  expect(resp?.status(), `halaman ${query} harus 200`).toBe(200);
  return {
    headers: await view.headers(),
    stats: await view.statTexts(),
    rowCount: await view.rowCount(),
    firstRows: (await view.rowTexts()).slice(0, 3),
  };
}

// KEP-016/KEP-014: a denial is 401/403/404 or a redirect away from the requested data; never a 5xx, never data.
function expectDenied(resp: Response | null, page: Page, courseId: string) {
  const status = resp?.status() ?? 0;
  expect(status, "denied access must never be a 5xx").toBeLessThan(500);
  const url = new URL(page.url());
  const denied = DENY_STATUS.includes(status);
  const redirectedAway = url.pathname !== MONITORING_PATH || url.searchParams.get("course_id") !== courseId;
  expect(denied || redirectedAway, `expected 401/403/404 or redirect away, got ${status} at ${page.url()}`).toBe(true);
}

function expectExportDenied(status: number, contentType: string) {
  expect(status, "export denial must never be a 5xx").toBeLessThan(500);
  expect([...DENY_STATUS, ...REDIRECT_STATUS], `unexpected export status ${status}`).toContain(status);
  expect(contentType, "no spreadsheet may be returned").not.toMatch(/spreadsheet|excel/i);
}

async function xlsxText(body: Buffer): Promise<string> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(body as unknown as ArrayBuffer);
  let out = "";
  wb.eachSheet((ws) => ws.eachRow((row) => row.eachCell((cell) => (out += ` ${String(cell.value ?? "")}`))));
  return out;
}

function ids0008(): { k5: string; k6: string } {
  if (!fs.existsSync(FIXTURE_0008)) {
    throw new Error("Kursus K-5/K-6 belum ada: jalankan test 0008 lebih dulu (fixtures.json).");
  }
  const saved = JSON.parse(fs.readFileSync(FIXTURE_0008, "utf8")) as Record<string, string>;
  if (!saved.k5Id || !saved.k6Id) throw new Error("fixtures.json 0008 tidak memuat k5Id/k6Id.");
  return { k5: saved.k5Id, k6: saved.k6Id };
}

// ---------------------------------------------------------------------------------------------
// Fixture setup (admin) — called from spec beforeAll (KEP-017, idempotent)
// ---------------------------------------------------------------------------------------------
async function applyPengajar(page: Page, courseId: string, values: Pengajar[]) {
  const edit = new AdminCourseMappingEditPage(page);
  await edit.visit(courseId);
  const current = await edit.form.checkedPengajar();
  if (current.length === values.length && values.every((v) => current.includes(v))) return;
  await edit.form.setPengajar(values);
  const resp = await edit.form.submit();
  expect(resp.status(), "saving the Instruktur Pengajar mapping must be accepted").toBeLessThan(400);
  await expect(page).toHaveURL(/\/moderation\/all-courses\/$/);
}

export async function ensureFixtures(browser: Browser, ctx: SuiteContext) {
  const context = await browser.newContext({
    storageState: requireSession("admin"),
    baseURL: test.info().project.use.baseURL,
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  try {
    for (const m of MAPPING) await applyPengajar(page, m.id, m.pengajar);
    ctx.mappingReady = true;
  } finally {
    await context.close();
  }
}

// =============================================================================================
// POSITIVE
// =============================================================================================
export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  await test.step("Buka Monitoring Instruktur lalu klik tab Asesmen", async () => {
    await view.openViaTab();
    await expect(page).toHaveURL(/[?&]tab=asesmen/);
  });
  await test.step("Dropdown Pelatihan, Kuis, kolom cari, dan Export Excel tersedia", async () => {
    await expect(view.courseCombo).toBeVisible();
    await expect(view.quizSelect).toBeVisible();
    await expect(view.searchInput).toBeVisible();
    await expect(view.searchButton).toBeVisible();
    await expect(page.getByText(/Export Excel/)).toBeVisible();
    expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
  await shot(page, "01", "tab-asesmen-i1");
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  await test.step("Buka tab Asesmen sebagai I-1 (Pusat, SD) dan pastikan Q-1 ada di dropdown Pelatihan", async () => {
    expect(await courseIdsOf(page)).toContain(Q1_ID);
  });
  await test.step("Pilih Q-1 lewat dropdown Pelatihan", async () => {
    await view.pickCourse(Q1_TITLE);
    await expect(page).toHaveURL(new RegExp(`course_id=${Q1_ID}`));
  });
  await test.step("Kuis tersedia dan tabel asesmen tampil dengan 9 kolom", async () => {
    expect((await view.quizOptions()).length, "minimal satu kuis").toBeGreaterThan(0);
    expect(await view.headers()).toEqual(EXPECTED_HEADERS);
    const rows = await view.rowCount();
    expect(rows).toBeGreaterThan(0);
    expect((await view.statTexts())[0], "kartu Peserta = jumlah baris").toBe(String(rows));
  });
  await shot(page, "02", "asesmen-q1-i1");
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  await test.step("Buka tab Asesmen sebagai I-2 (Wilayah, SD) dan pilih Q-1", async () => {
    expect(await courseIdsOf(page)).toContain(Q1_ID);
    await view.pickCourse(Q1_TITLE);
  });
  let rows = 0;
  await test.step("Tabel asesmen tampil dengan 9 kolom", async () => {
    expect(await view.headers()).toEqual(EXPECTED_HEADERS);
    rows = await view.rowCount();
    expect(rows).toBeGreaterThan(0);
  });
  await test.step("Jumlah baris sama dengan yang dilihat I-1 pada Q-1", async () => {
    const i1Rows = await withRole(page, ACCOUNT.I1, async (p) => {
      const v = new InstrukturMonitoringAsesmenPage(p);
      await v.open(q(Q1_ID));
      return v.rowCount();
    });
    expect(rows).toBe(i1Rows);
  });
  await shot(page, "03", "asesmen-q1-i2");
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  await test.step("Buka tab Asesmen sebagai I-3 (Kabupaten, SD) dan pilih Q-2", async () => {
    expect(await courseIdsOf(page)).toContain(Q2_ID);
    await view.pickCourse(Q2_TITLE);
    await expect(page).toHaveURL(new RegExp(`course_id=${Q2_ID}`));
  });
  await test.step("Tabel asesmen peserta Q-2 tampil dengan kolom lengkap", async () => {
    expect(await view.headers()).toEqual(EXPECTED_HEADERS);
    expect(await view.rowCount()).toBeGreaterThan(0);
  });
  await shot(page, "04", "asesmen-q2-i3");
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const totals: Record<string, string> = {};
  const roles: Array<[string, Role]> = [
    ["I-1 (Pusat, SD)", ACCOUNT.I1],
    ["I-4 (Pusat, SMP)", ACCOUNT.I4],
    ["I-6 (Pusat, TK-PAUD)", ACCOUNT.I6],
  ];
  for (const [label, role] of roles) {
    await test.step(`${label}: Pretest ada di dropdown dan tabel tampil`, async () => {
      await withRole(page, role, async (p) => {
        const view = new InstrukturMonitoringAsesmenPage(p);
        expect(await courseIdsOf(p)).toContain(PRETEST_ID);
        await view.open(q(PRETEST_ID));
        expect(await view.rowCount()).toBeGreaterThan(0);
        totals[label] = (await view.statTexts())[0];
        if (role === ACCOUNT.I1) await shot(p, "05", "pretest-i1");
      });
    });
  }
  await test.step("Jumlah peserta sama di ketiga akun", async () => {
    expect(new Set(Object.values(totals)).size, JSON.stringify(totals)).toBe(1);
  });
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const [quizId] = await adminQuizIds(page, PRETEST_ID);
  const query = q(PRETEST_ID, quizId);
  let mine!: Snapshot;
  let admin!: Snapshot;
  await test.step("Instruktur I-1: catat kolom, kartu statistik, jumlah baris, 3 baris pertama", async () => {
    mine = await snapshotOf(view, query);
    expect(mine.headers).toEqual(EXPECTED_HEADERS);
  });
  await test.step("Admin: catat hal yang sama untuk kuis yang sama", async () => {
    admin = await withRole(page, "admin", (p) => snapshotOf(new MonitoringAsesmenPage(p), query));
  });
  await test.step("Bandingkan hasil", async () => {
    expect(mine.headers).toEqual(admin.headers);
    expect(mine.stats).toEqual(admin.stats);
    expect(mine.rowCount).toBe(admin.rowCount);
    expect(mine.firstRows).toEqual(admin.firstRows);
  });
  await shot(page, "06", "asesmen-pretest-i1");
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const [quizId] = await adminQuizIds(page, PRETEST_ID);
  let initialRows = 0;
  let name = "";
  await test.step("Buka Pretest dan pastikan kuis tersedia dan terpilih", async () => {
    await view.open(q(PRETEST_ID));
    const quizzes = await view.quizOptions();
    expect(quizzes.map((o) => o.value)).toContain(quizId);
    await expect(view.quizSelect).toHaveValue(quizId);
    initialRows = await view.rowCount();
    expect(initialRows).toBeGreaterThan(0);
    name = (await view.participantNames())[0];
    expect(name, "baris pertama harus punya nama").toBeTruthy();
  });
  await test.step("Cari nama peserta baris pertama", async () => {
    await view.search(name);
    const names = await view.participantNames();
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n.toLowerCase()).toContain(name.toLowerCase());
  });
  await shot(page, "07", "pencarian-peserta");
  await test.step("Kosongkan kata kunci dan cari lagi: jumlah baris kembali semula", async () => {
    await view.searchInput.fill("");
    await Promise.all([page.waitForLoadState("domcontentloaded"), view.searchButton.click()]);
    await expect(view.rows).toHaveCount(initialRows);
  });
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  let href = "";
  let firstName = "";
  await test.step("Buka Pretest dan baca tautan Export Excel", async () => {
    await view.open(q(PRETEST_ID));
    await expect(view.exportLink).toBeVisible();
    href = (await view.exportLink.getAttribute("href")) ?? "";
    expect(href).toContain("/instruktur/monitoring/export-asesmen/");
    firstName = (await view.participantNames())[0];
  });
  await shot(page, "08", "tombol-export");
  await test.step("Ekspor berhasil: 200, spreadsheet, memuat peserta", async () => {
    const resp = await page.request.get(href, { maxRedirects: 0 });
    expect(resp.status()).toBe(200);
    expect(resp.headers()["content-type"] ?? "").toMatch(SPREADSHEET_RE);
    expect(await xlsxText(await resp.body())).toContain(firstName);
  });
}

export async function runTC09P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new MonitoringAsesmenPage(page);
  await test.step("Admin membuka tab Asesmen dan membaca dropdown Pelatihan", async () => {
    const resp = await view.open("tab=asesmen");
    expect(resp?.status()).toBe(200);
    const ids = (await view.courseOptions()).map((o) => o.value);
    for (const id of [Q1_ID, Q2_ID, Q3_ID, Q4_ID, PRETEST_ID]) expect(ids, `Admin harus melihat ${id}`).toContain(id);
  });
  await test.step("Pilih Pretest: tabel tampil dengan kolom yang sama", async () => {
    await view.open(q(PRETEST_ID));
    expect(await view.headers()).toEqual(EXPECTED_HEADERS);
    expect(await view.rowCount()).toBeGreaterThan(0);
  });
  await shot(page, "09", "asesmen-admin");
}

export async function runTC10P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new MonitoringAsesmenPage(page);
  let first = "";
  await test.step("Fasilitator membuka tab Asesmen dan membaca dropdown Pelatihan", async () => {
    const resp = await view.open("tab=asesmen");
    expect(resp?.status()).toBe(200);
    await expect(view.asesmenTab).toBeVisible();
    const ids = (await view.courseOptions()).map((o) => o.value);
    expect(ids.length, "Fasilitator harus melihat pelatihannya").toBeGreaterThan(0);
    first = ids[0];
  });
  await test.step("Pilih satu pelatihan dan baca halaman", async () => {
    const resp = await view.open(q(first));
    expect(resp?.status()).toBe(200);
    expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
  await shot(page, "10", "asesmen-fasilitator");
}

// =============================================================================================
// NEGATIVE
// =============================================================================================
export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  const ids = await courseIdsOf(args.page);
  expect(ids, "I-3 (Kabupaten) must not see Q-1 (Pusat + Wilayah)").not.toContain(Q1_ID);
  expect(ids, "control: Q-2 (Wilayah + Kabupaten) is visible").toContain(Q2_ID);
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  const ids = await courseIdsOf(args.page);
  expect(ids, "I-2 (Wilayah) must not see Pretest (Pusat only)").not.toContain(PRETEST_ID);
  expect(ids, "control: Q-1 is visible").toContain(Q1_ID);
}

export async function runTC13N(args: { page: Page; ctx?: SuiteContext }) {
  const ids = await courseIdsOf(args.page);
  expect(ids, "I-4 (SMP) must not see the SD course Q-1").not.toContain(Q1_ID);
  expect(ids, "control: Pretest (Semua) is visible").toContain(PRETEST_ID);
}

export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  const ids = await courseIdsOf(args.page);
  expect(ids, "I-1 (SD) must not see the SMA/SMK course Q-3").not.toContain(Q3_ID);
  expect(ids, "control: Q-1 is visible").toContain(Q1_ID);
}

export async function runTC15N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  for (const [label, role] of [
    ["I-1", ACCOUNT.I1],
    ["I-2", ACCOUNT.I2],
    ["I-3", ACCOUNT.I3],
  ] as Array<[string, Role]>) {
    await test.step(`${label} tidak melihat Q-4`, async () => {
      expect(await courseIdsAs(page, role)).not.toContain(Q4_ID);
    });
  }
  await test.step("Kontrol: Admin masih melihat Q-4", async () => {
    const ids = await withRole(page, "admin", async (p) => {
      const view = new MonitoringAsesmenPage(p);
      await view.open("tab=asesmen");
      return (await view.courseOptions()).map((o) => o.value);
    });
    expect(ids).toContain(Q4_ID);
  });
}

export async function runTC16N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const resp = await view.open("tab=asesmen");
  expect(resp?.status()).toBe(200);
  await expect(view.asesmenTab).toBeVisible();
  expect(await view.courseOptions(), "no course option for an instruktur without Tingkat").toEqual([]);
  await expect(view.selectCoursePrompt).toBeVisible();
  await expect(view.table).toHaveCount(0);
  expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
}

export async function runTC17N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const [quizId] = await adminQuizIds(page, Q1_ID);
  const names = await adminNames(page, Q1_ID, quizId);
  expect(names.length, "control: Q-1 has participants for Admin").toBeGreaterThan(0);
  const resp = await view.open(q(Q1_ID, quizId));
  expectDenied(resp, page, Q1_ID);
  expect(await view.rowCount(), "no participant rows of Q-1").toBe(0);
  const body = await view.bodyText();
  expect(body).not.toMatch(SERVER_ERROR_RE);
  for (const n of names) expect(body, `"${n}" must not be exposed`).not.toContain(n);
}

export async function runTC18N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const [q1Quiz] = await adminQuizIds(page, Q1_ID);
  const [q2Quiz] = await adminQuizIds(page, Q2_ID);
  await test.step("Ekspor Q-1 oleh I-3 ditolak tanpa berkas", async () => {
    const denied = await page.request.get(exportUrl(Q1_ID, q1Quiz), { maxRedirects: 0 });
    expectExportDenied(denied.status(), denied.headers()["content-type"] ?? "");
  });
  await test.step("Kontrol: ekspor Q-2 (berhak) berhasil", async () => {
    const own = await page.request.get(exportUrl(Q2_ID, q2Quiz), { maxRedirects: 0 });
    expect(own.status()).toBe(200);
    expect(own.headers()["content-type"] ?? "").toMatch(SPREADSHEET_RE);
  });
}

export async function runTC19N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const [quizId] = await adminQuizIds(page, Q1_ID);
  await test.step("Halaman data Q-1 oleh I-4 (SMP) ditolak", async () => {
    const resp = await view.open(q(Q1_ID, quizId));
    expectDenied(resp, page, Q1_ID);
    expect(await view.rowCount()).toBe(0);
    expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
  await test.step("Ekspor Q-1 oleh I-4 ditolak tanpa berkas", async () => {
    const denied = await page.request.get(exportUrl(Q1_ID, quizId), { maxRedirects: 0 });
    expectExportDenied(denied.status(), denied.headers()["content-type"] ?? "");
  });
}

export async function runTC20N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const [quizId] = await adminQuizIds(page, PRETEST_ID);
  await test.step("Peserta membuka halaman data Pretest lewat URL", async () => {
    const resp = await view.open(q(PRETEST_ID, quizId));
    const status = resp?.status() ?? 0;
    expect(status).toBeLessThan(500);
    const url = new URL(page.url());
    expect(DENY_STATUS.includes(status) || url.pathname !== MONITORING_PATH, `got ${status} at ${page.url()}`).toBe(true);
    await expect(view.courseSelect).toHaveCount(0);
    expect(await view.rowCount()).toBe(0);
  });
  await test.step("Peserta memanggil endpoint ekspor", async () => {
    const denied = await page.request.get(exportUrl(PRETEST_ID, quizId), { maxRedirects: 0 });
    expectExportDenied(denied.status(), denied.headers()["content-type"] ?? "");
  });
}

export async function runTC21N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const [quizId] = await adminQuizIds(page, PRETEST_ID);
  await test.step("Tanpa login, buka halaman data Pretest", async () => {
    const resp = await view.open(q(PRETEST_ID, quizId));
    const status = resp?.status() ?? 0;
    expect(status).toBeLessThan(500);
    const url = new URL(page.url());
    expect(
      DENY_STATUS.includes(status) || url.pathname !== MONITORING_PATH,
      `anonymous must be sent to login or denied, got ${status} at ${page.url()}`,
    ).toBe(true);
    expect(await view.rowCount()).toBe(0);
  });
  await test.step("Tanpa login, panggil endpoint ekspor", async () => {
    const denied = await page.request.get(exportUrl(PRETEST_ID, quizId), { maxRedirects: 0 });
    expectExportDenied(denied.status(), denied.headers()["content-type"] ?? "");
  });
}

export async function runTC22N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const dialogs: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });
  const [quizId] = await adminQuizIds(page, PRETEST_ID);
  const probes = [
    { label: "SQLi di course_id", query: `tab=asesmen&course_id=${encodeURIComponent("' OR '1'='1")}`, empty: true },
    { label: "XSS di course_id", query: `tab=asesmen&course_id=${encodeURIComponent("<script>alert(1)</script>")}`, empty: true },
    { label: "SQLi di quiz_id", query: `tab=asesmen&course_id=${PRETEST_ID}&quiz_id=${encodeURIComponent("' OR '1'='1")}`, empty: false },
  ];
  for (const probe of probes) {
    await test.step(probe.label, async () => {
      const resp = await view.open(probe.query);
      expect(resp?.status(), `${probe.label}: never 5xx`).toBeLessThan(500);
      expect(await view.bodyText(), `${probe.label}: no SQL/stack trace`).not.toMatch(SERVER_ERROR_RE);
      if (probe.empty) expect(await view.rowCount(), `${probe.label}: no participant rows`).toBe(0);
    });
  }
  await test.step("XSS di kolom cari ditampilkan sebagai teks, tidak dieksekusi", async () => {
    await view.open(q(PRETEST_ID, quizId));
    await view.search("<script>alert(1)</script>");
    expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
    await expect(page.locator("script", { hasText: "alert(1)" })).toHaveCount(0);
  });
  expect(dialogs, "no alert() dialog may fire").toEqual([]);
}

export async function runTC23N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  const [pretestQuiz] = await adminQuizIds(page, PRETEST_ID);
  const [q3Quiz] = await adminQuizIds(page, Q3_ID);
  const q3Names = await adminNames(page, Q3_ID, q3Quiz);
  expect(q3Names.length, "control: Q-3 has participants for Admin").toBeGreaterThan(0);
  let legitNames: string[] = [];
  await test.step("Baseline: peserta Pretest dengan kuis sendiri", async () => {
    await view.open(q(PRETEST_ID, pretestQuiz));
    legitNames = await view.participantNames();
    expect(legitNames.length).toBeGreaterThan(0);
  });
  await test.step("Halaman: course_id Pretest + quiz_id Q-3 tidak membocorkan peserta Q-3", async () => {
    const resp = await view.open(q(PRETEST_ID, q3Quiz));
    expect(resp?.status(), "never 5xx").toBeLessThan(500);
    for (const n of await view.participantNames()) expect(legitNames, `"${n}" must belong to Pretest`).toContain(n);
    expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
  await test.step("Ekspor: tidak memuat peserta Q-3 yang bukan peserta Pretest", async () => {
    const legit = await page.request.get(exportUrl(PRETEST_ID, pretestQuiz), { maxRedirects: 0 });
    expect(legit.status()).toBe(200);
    const legitText = await xlsxText(await legit.body());
    const mixed = await page.request.get(exportUrl(PRETEST_ID, q3Quiz), { maxRedirects: 0 });
    expect(mixed.status(), "never 5xx").toBeLessThan(500);
    if (mixed.status() === 200 && SPREADSHEET_RE.test(mixed.headers()["content-type"] ?? "")) {
      const mixedText = await xlsxText(await mixed.body());
      for (const n of q3Names.filter((x) => !legitText.includes(x))) {
        expect(mixedText, `"${n}" of Q-3 must not leak`).not.toContain(n);
      }
    }
  });
}

export async function runTC24N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  await view.open(q(PRETEST_ID));
  await expect(view.table).toBeVisible();
  await test.step("Semua form di area utama hanya GET (tidak ada aksi ubah data)", async () => {
    const methods = await view.forms.evaluateAll((els) => els.map((f) => (f.getAttribute("method") ?? "get").toLowerCase()));
    expect(methods.length).toBeGreaterThan(0);
    for (const m of methods) expect(m).toBe("get");
  });
  await test.step("Tabel tidak punya tombol, input, atau tautan aksi", async () => {
    await expect(view.table.locator("button, input, select, textarea")).toHaveCount(0);
    const labels = (await view.table.locator("a").allInnerTexts()).join(" ");
    expect(labels).not.toMatch(/ubah|edit|hapus|delete|simpan|nilai ulang|reset/i);
  });
  await test.step("Tidak ada tombol aksi ubah/hapus di halaman", async () => {
    // "Reset pelatihan" (clear button of the Pelatihan combobox) is a filter control, not a data action.
    await expect(page.getByRole("button", { name: /ubah|edit|hapus|delete|simpan|nilai ulang/i })).toHaveCount(0);
  });
}

// =============================================================================================
// EDGE CASE
// =============================================================================================
// Admin changes the Instruktur Pengajar mapping of Q-1 and always restores it.
export async function runTC25E(args: { page: Page; ctx?: SuiteContext }) {
  test.slow();
  const { page } = args;
  const edit = new AdminCourseMappingEditPage(page);
  await test.step("Admin: hapus Pusat, tambah Kabupaten pada Q-1 (Wilayah tetap)", async () => {
    await edit.visit(Q1_ID);
    await edit.form.setPengajar(["provinsi", "kabupaten"]);
    const resp = await edit.form.submit();
    expect(resp.status()).toBeLessThan(400);
  });
  try {
    await test.step("I-1 (Pusat, SD) tidak lagi melihat Q-1", async () => {
      expect(await courseIdsAs(page, ACCOUNT.I1)).not.toContain(Q1_ID);
    });
    await test.step("I-3 (Kabupaten, SD) kini melihat Q-1", async () => {
      expect(await courseIdsAs(page, ACCOUNT.I3)).toContain(Q1_ID);
    });
  } finally {
    await test.step("Admin: kembalikan Q-1 ke Pusat + Wilayah", async () => {
      await edit.visit(Q1_ID);
      await edit.form.setPengajar(Q1_PENGAJAR);
      const resp = await edit.form.submit();
      expect(resp.status(), "restore must be accepted").toBeLessThan(400);
    });
  }
  await test.step("I-1 melihat Q-1 lagi setelah dikembalikan", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I1)).toContain(Q1_ID);
  });
}

// Admin changes Jenjang Mengajar of I-1 (SD → SMP) and always restores it.
export async function runTC26E(args: { page: Page; ctx?: SuiteContext }) {
  test.slow();
  const { page } = args;
  const email = credentials.instruktur_i1.email;
  const users = new UsersListPage(page);
  const edit = new UserEditFormPage(page);
  let editUrl = "";
  let original = "";
  await test.step("Admin: buka Edit Pengguna I-1 dan ubah Jenjang Mengajar ke SMP", async () => {
    await users.visit();
    await users.search(email);
    editUrl = await users.openEditFor(email);
    await edit.waitUntilLoaded();
    original = await edit.currentJenjangLabel();
    expect(original, "I-1 starts as SD").toBe("SD");
    await edit.selectJenjang("SMP");
    expect((await edit.save()).status()).toBeLessThan(400);
  });
  try {
    await test.step("I-1 tidak melihat Q-1 (SD) tetapi tetap melihat Pretest (Semua)", async () => {
      const ids = await courseIdsAs(page, ACCOUNT.I1);
      expect(ids).not.toContain(Q1_ID);
      expect(ids).toContain(PRETEST_ID);
    });
  } finally {
    await test.step("Admin: kembalikan Jenjang Mengajar I-1 ke SD", async () => {
      await edit.visit(editUrl);
      await edit.selectJenjang(original || "SD");
      expect((await edit.save()).status(), "restore must be accepted").toBeLessThan(400);
    });
  }
  await test.step("I-1 melihat Q-1 lagi setelah dikembalikan", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I1)).toContain(Q1_ID);
  });
}

export async function runTC27E(args: { page: Page; ctx?: SuiteContext }) {
  const ids = await courseIdsOf(args.page);
  expect(ids, "I-3 (Kabupaten) must not see Pretest even though its kelompok jenjang is Semua").not.toContain(PRETEST_ID);
}

export async function runTC28E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { k5 } = ids0008();
  await test.step("I-1 (Pusat, SD) melihat K-5 (SD + SMP)", async () => {
    expect(await courseIdsOf(page)).toContain(k5);
  });
  await test.step("I-4 (Pusat, SMP) melihat K-5", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I4)).toContain(k5);
  });
  await test.step("I-6 (Pusat, TK-PAUD) tidak melihat K-5", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I6)).not.toContain(k5);
  });
}

export async function runTC29E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const { k6 } = ids0008();
  const view = new InstrukturMonitoringAsesmenPage(page);
  const resp = await view.open(q(k6));
  expect(resp?.status()).toBe(200);
  await expect(page).toHaveURL(new RegExp(`${MONITORING_PATH}`));
  expect((await view.courseOptions()).map((o) => o.value), "K-6 must be selectable").toContain(k6);
  expect(await view.quizOptions(), "no quiz option for a course without quiz").toEqual([]);
  await expect(view.quizSelect).toContainText("Tidak tersedia");
  await expect(view.table).toHaveCount(0);
  expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
}

export async function runTC30E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  for (const value of ["00000000-0000-0000-0000-000000000000", "abc"]) {
    await test.step(`course_id=${value}`, async () => {
      const resp = await view.open(`tab=asesmen&course_id=${value}`);
      expect(resp?.status(), "never 5xx").toBeLessThan(500);
      expect(await view.rowCount(), "no participant rows").toBe(0);
      expect(await view.bodyText()).not.toMatch(SERVER_ERROR_RE);
    });
  }
}

export async function runTC31E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const view = new InstrukturMonitoringAsesmenPage(page);
  let firstRow = "";
  await test.step("I-1: buka Pretest dan klik halaman 2", async () => {
    await view.open(q(PRETEST_ID));
    await expect(view.nextLink).toBeVisible();
    await Promise.all([
      page.waitForURL(/[?&]page=2/),
      page.getByTestId("pagination-link-num").filter({ hasText: /^2$/ }).click(),
    ]);
    await page.waitForLoadState("domcontentloaded");
    firstRow = (await view.rowTexts())[0];
    expect(firstRow, "halaman 2 dimulai dari nomor 26").toMatch(/^26\b/);
  });
  await test.step("Admin: halaman 2 kuis yang sama menampilkan baris pertama yang sama", async () => {
    const adminFirst = await withRole(page, "admin", async (p) => {
      const adminView = new MonitoringAsesmenPage(p);
      await adminView.open(`${q(PRETEST_ID)}&page=2`);
      return (await adminView.rowTexts())[0];
    });
    expect(firstRow).toBe(adminFirst);
  });
  await test.step("Tautan Selanjutnya masih tersedia", async () => {
    await expect(view.nextLink).toBeVisible();
  });
}
