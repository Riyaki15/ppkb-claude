// PURE MODULE — no test() registration. Safe to import from specs and suites.
import fs from "node:fs";
import path from "node:path";
import type { Browser, BrowserContext, Page, Response } from "@playwright/test";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, type Role } from "../helpers/auth-state";
import { credentials } from "../../fixtures/credentials";
import type { JenjangId, KelompokJenjang, Pengajar } from "../helpers/course-mapping-form";
import { InstrukturMonitoringAccessPage } from "../pages/instruktur/monitoring/InstrukturMonitoringAccessPage";
import { AdminCourseMappingCreatePage } from "../pages/moderation/all-courses/create/AdminCourseMappingCreatePage";
import { AdminCourseMappingEditPage } from "../pages/moderation/all-courses/[courseId]/edit/AdminCourseMappingEditPage";
import { AllCoursesListPage } from "../pages/moderation/all-courses/AllCoursesListPage";
import { UsersListPage } from "../pages/moderation/users/UsersListPage";
import { UserEditFormPage } from "../pages/moderation/users/[userId]/edit/UserEditFormPage";

const TEST_NAME = "0008-monitoring-progres-instruktur-test";
const FIXTURE_FILE = path.resolve(__dirname, `../../../results/tests/${TEST_NAME}/fixtures.json`);

// ---------------------------------------------------------------------------------------------
// Test data (see Pre-Condition in test-report.md)
// ---------------------------------------------------------------------------------------------
// Existing courses on staging (ids captured 2026-12-17).
const K1_ID = "7617f391-0c3c-4093-9fd9-36324345967d"; // "Kursus DASMEN SD 14Des 2026 5": DASMEN, SD; mapping set to Nasional + Provinsi by ensureFixtures
const K2_ID = "83e4aa2f-cfdb-46d6-9c10-d0048e2adffa"; // "Kursus DASMEN SD 17 Des 2026": DASMEN, SD; pengajar Provinsi + Kabupaten (left untouched)
const K4_ID = "05345ed7-07fb-4c1c-a754-90b0c6b7fa88"; // legacy course without any Instruktur Pengajar (KEP-011)
const K1_PENGAJAR: Pengajar[] = ["nasional", "provinsi"];

interface FixtureSpec {
  key: "k3Id" | "k5Id" | "k6Id";
  title: string;
  kelompok: KelompokJenjang;
  jenjang: JenjangId[];
  pengajar: Pengajar[];
}

// Courses created once (find-or-create) because courses cannot be deleted through the UI.
const FIXTURE_SPECS: FixtureSpec[] = [
  { key: "k3Id", title: "QA 0008 K-3 DASMEN SMP", kelompok: "DASMEN", jenjang: [2], pengajar: ["nasional", "provinsi"] },
  { key: "k5Id", title: "QA 0008 K-5 DASMEN SD-SMP", kelompok: "DASMEN", jenjang: [1, 2], pengajar: ["nasional"] },
  { key: "k6Id", title: "QA 0008 K-6 Semua", kelompok: "SEMUA", jenjang: [], pengajar: ["nasional"] },
];

// I-n accounts: Tingkat + Jenjang Mengajar. I-6 is the long-standing "instruktur" account (Nasional + TK-PAUD).
const ACCOUNT = {
  I1: "instruktur_i1", // Nasional + SD
  I2: "instruktur_i2", // Provinsi + SD
  I3: "instruktur_i3", // Kabupaten + SD
  I4: "instruktur_i4", // Nasional + SMP
  I5: "instruktur_i5", // no Tingkat Instruktur
  I6: "instruktur", // Nasional + TK-PAUD
} as const satisfies Record<string, Role>;

const SERVER_ERROR_RE = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError|SQLSTATE|You have an error in your SQL/i;
// Staging (2026-12-17): the Instruktur view no longer has a Materi (bundle) dropdown; bundle_id is ignored by the
// server. Tests that need a bundle_id therefore send a syntactically valid UUID that belongs to no course.
const UNKNOWN_BUNDLE_ID = "00000000-0000-0000-0000-000000000000";
const DENY_STATUS = [401, 403, 404];
const REDIRECT_STATUS = [301, 302, 303, 307, 308];

interface Ids {
  k1: string;
  k2: string;
  k3: string;
  k4: string;
  k5: string;
  k6: string;
}

export function createCtx(): SuiteContext {
  return {};
}

function loadIds(ctx?: SuiteContext): Ids {
  let saved: Record<string, string> = {};
  if (ctx?.k3Id && ctx?.k5Id && ctx?.k6Id) {
    saved = { k3Id: ctx.k3Id as string, k5Id: ctx.k5Id as string, k6Id: ctx.k6Id as string };
  } else if (fs.existsSync(FIXTURE_FILE)) {
    saved = JSON.parse(fs.readFileSync(FIXTURE_FILE, "utf8")) as Record<string, string>;
  }
  if (!saved.k3Id || !saved.k5Id || !saved.k6Id) {
    throw new Error("Kursus uji K-3/K-5/K-6 belum ada: ensureFixtures() harus dijalankan lebih dulu.");
  }
  return { k1: K1_ID, k2: K2_ID, k3: saved.k3Id, k4: K4_ID, k5: saved.k5Id, k6: saved.k6Id };
}

async function shot(page: Page, nn: string, label: string) {
  await page.screenshot({
    path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`,
    fullPage: true,
  });
}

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

async function courseIdsOf(page: Page): Promise<string[]> {
  const mon = new InstrukturMonitoringAccessPage(page);
  const resp = await mon.open("tab=progres");
  expect(resp?.status(), "Monitoring Instruktur harus bisa dibuka").toBe(200);
  return (await mon.courseOptions()).map((o) => o.value);
}

async function courseIdsAs(page: Page, role: Role): Promise<string[]> {
  const other = await openAs(page, role);
  try {
    return await courseIdsOf(other.page);
  } finally {
    await other.context.close();
  }
}

// KEP-014: a denial is 401/403/404 or a redirect away from the requested course; never a 5xx, never data.
function expectDenied(resp: Response | null, page: Page, courseId: string) {
  const status = resp?.status() ?? 0;
  expect(status, "denied access must never be a 5xx").toBeLessThan(500);
  const denied = DENY_STATUS.includes(status);
  const redirectedAway = !page.url().includes(`course_id=${courseId}`);
  expect(denied || redirectedAway, `expected 401/403/404 or redirect away, got ${status} at ${page.url()}`).toBe(true);
}

// ---------------------------------------------------------------------------------------------
// Fixture setup (admin) — called from spec beforeAll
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

async function createFixtureCourse(page: Page, spec: FixtureSpec): Promise<string> {
  const create = new AdminCourseMappingCreatePage(page);
  await create.visit();
  await create.form.fillRequired(spec.title, spec.kelompok);
  if (spec.jenjang.length > 0) {
    await expect(create.form.jenjangBox(spec.jenjang[0])).toBeVisible();
    await create.form.setJenjang(spec.jenjang);
  }
  await create.form.setPengajar(spec.pengajar);
  const resp = await create.form.submit();
  expect(resp.status(), `creating ${spec.title} must be accepted`).toBeLessThan(400);
  await expect(page).toHaveURL(/\/moderation\/all-courses\/$/);
  const list = new AllCoursesListPage(page);
  const editPath = await list.editPathFor(spec.title);
  return /\/all-courses\/([0-9a-f-]{36})\/edit\//.exec(editPath)![1];
}

export async function ensureFixtures(browser: Browser, ctx: SuiteContext) {
  const saved: Record<string, string> = fs.existsSync(FIXTURE_FILE)
    ? (JSON.parse(fs.readFileSync(FIXTURE_FILE, "utf8")) as Record<string, string>)
    : {};
  const context = await browser.newContext({
    storageState: requireSession("admin"),
    baseURL: test.info().project.use.baseURL,
    ignoreHTTPSErrors: true,
  });
  const page = await context.newPage();
  try {
    await applyPengajar(page, K1_ID, K1_PENGAJAR);
    for (const spec of FIXTURE_SPECS) {
      let id = saved[spec.key];
      if (id) {
        const resp = await page.goto(`/moderation/all-courses/${id}/edit/`, { waitUntil: "domcontentloaded" });
        const stillThere = resp?.status() === 200 && (await new AdminCourseMappingEditPage(page).form.titleInput.inputValue().catch(() => "")) === spec.title;
        if (!stillThere) id = "";
      }
      if (!id) id = await createFixtureCourse(page, spec);
      await applyPengajar(page, id, spec.pengajar);
      saved[spec.key] = id;
      ctx[spec.key] = id;
    }
    fs.mkdirSync(path.dirname(FIXTURE_FILE), { recursive: true });
    fs.writeFileSync(FIXTURE_FILE, JSON.stringify(saved, null, 2));
  } finally {
    await context.close();
  }
}

// =============================================================================================
// POSITIVE
// =============================================================================================
export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  let ids: string[] = [];
  await test.step("Buka Monitoring → Progres Belajar sebagai I-1 (Nasional, SD) dan baca dropdown Kursus", async () => {
    ids = await courseIdsOf(args.page);
  });
  await test.step("K-1 (DASMEN + SD, pengajar Nasional + Provinsi) ada di dropdown Kursus", async () => {
    expect(ids).toContain(id.k1);
  });
  await shot(args.page, "01", "dropdown-kursus-i1");
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  let ids: string[] = [];
  await test.step("Buka Monitoring → Progres Belajar sebagai I-2 (Provinsi, SD)", async () => {
    ids = await courseIdsOf(args.page);
  });
  await test.step("K-1 ada di dropdown Kursus", async () => {
    expect(ids).toContain(id.k1);
  });
  await shot(args.page, "02", "dropdown-kursus-i2");
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  let ids: string[] = [];
  await test.step("Buka Monitoring → Progres Belajar sebagai I-3 (Kabupaten, SD)", async () => {
    ids = await courseIdsOf(args.page);
  });
  await test.step("K-2 (pengajar mencakup Kabupaten) ada di dropdown Kursus", async () => {
    expect(ids).toContain(id.k2);
  });
  await shot(args.page, "03", "dropdown-kursus-i3");
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const mon = new InstrukturMonitoringAccessPage(page);
  await test.step("Buka Monitoring → Progres Belajar sebagai I-1 dan pilih kursus K-1", async () => {
    const resp = await mon.open(`tab=progres&course_id=${id.k1}`);
    expect(resp?.status(), "K-1 must be accessible for I-1").toBe(200);
    await expect(page).toHaveURL(new RegExp(`course_id=${id.k1}`));
  });
  await test.step("Baca tabel peserta", async () => {
    await expect(mon.bodyRows.first()).toBeVisible();
    const headers = (await mon.headerCells.allInnerTexts()).map((h) => h.replace(/\s+/g, " ").trim().toLowerCase());
    for (const col of ["peserta", "progres", "status progres", "status quiz", "status kelulusan", "nilai quiz"]) {
      expect(headers, `column "${col}" must exist`).toContain(col);
    }
    expect(await mon.rowCount()).toBeGreaterThan(0);
    expect(await mon.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
  await shot(page, "04", "detail-progres-k1");
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  let ids: string[] = [];
  await test.step("Baca seluruh opsi dropdown Kursus sebagai I-1", async () => {
    ids = await courseIdsOf(args.page);
  });
  await test.step("Daftar memuat K-1, K-5, K-6 dan tidak memuat K-2, K-3, K-4", async () => {
    for (const k of [id.k1, id.k5, id.k6]) expect(ids).toContain(k);
    for (const k of [id.k2, id.k3, id.k4]) expect(ids).not.toContain(k);
  });
  await shot(args.page, "05", "daftar-kursus-i1");
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  let ids: string[] = [];
  await test.step("Buka Monitoring → Progres Belajar sebagai Admin", async () => {
    const resp = await page.goto("/fasilitator/monitoring/?tab=progres", { waitUntil: "domcontentloaded" });
    expect(resp?.status()).toBe(200);
    ids = await page
      .locator('select[name="course_id"] option')
      .evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value).filter(Boolean));
  });
  await test.step("Admin melihat K-1 s.d. K-5 (tidak dibatasi mapping instruktur)", async () => {
    for (const k of [id.k1, id.k2, id.k3, id.k4, id.k5]) expect(ids).toContain(k);
  });
  await shot(page, "06", "dropdown-kursus-admin");
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  let first = "";
  await test.step("Buka Monitoring → Progres Belajar sebagai Fasilitator", async () => {
    const resp = await page.goto("/fasilitator/monitoring/?tab=progres", { waitUntil: "domcontentloaded" });
    expect(resp?.status()).toBe(200);
    const ids = await page
      .locator('select[name="course_id"] option')
      .evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value).filter(Boolean));
    expect(ids.length, "Fasilitator must still see its own courses").toBeGreaterThan(0);
    first = ids[0];
  });
  await test.step("Pilih satu kursus Fasilitator dan baca tabel progres", async () => {
    const resp = await page.goto(`/fasilitator/monitoring/?tab=progres&course_id=${first}`, { waitUntil: "domcontentloaded" });
    expect(resp?.status()).toBe(200);
    await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
  });
  await shot(page, "07", "progres-fasilitator");
}

// =============================================================================================
// NEGATIVE
// =============================================================================================
export async function runTC08N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const ids = await courseIdsOf(args.page);
  expect(ids, "Pusat (Nasional) must not see a course that only maps Provinsi + Kabupaten").not.toContain(id.k2);
}

export async function runTC09N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const ids = await courseIdsOf(args.page);
  expect(ids, "Kabupaten must not see a course that maps Nasional + Provinsi only").not.toContain(id.k1);
}

export async function runTC10N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const ids = await courseIdsOf(args.page);
  expect(ids, "SMP instruktur must not see the SD course").not.toContain(id.k1);
  expect(ids, "control: SMP course K-3 is visible").toContain(id.k3);
}

export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const ids = await courseIdsOf(args.page);
  expect(ids, "course without Instruktur Pengajar must not be visible").not.toContain(id.k4);
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const ids = await courseIdsOf(args.page);
  for (const k of [id.k1, id.k2, id.k3, id.k5, id.k6]) {
    expect(ids, `instruktur without Tingkat must not see ${k}`).not.toContain(k);
  }
}

export async function runTC13N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const mon = new InstrukturMonitoringAccessPage(page);
  const resp = await mon.open(`tab=progres&course_id=${id.k2}`);
  expectDenied(resp, page, id.k2);
  expect(await mon.rowCount(), "no participant rows of K-2").toBe(0);
  expect(await mon.bodyText()).not.toMatch(SERVER_ERROR_RE);
}

export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const mon = new InstrukturMonitoringAccessPage(page);
  await test.step("I-1 membuka course_id K-2 + bundle_id lewat URL langsung", async () => {
    const resp = await mon.open(`tab=progres&course_id=${id.k2}&bundle_id=${UNKNOWN_BUNDLE_ID}`);
    expectDenied(resp, page, id.k2);
    expect(await mon.rowCount(), "no participant rows of K-2").toBe(0);
    expect(await mon.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

export async function runTC15N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  // Data endpoint found by probing the Monitoring Instruktur page: Excel export of the progress table.
  const exportUrl = (courseId: string) => `/instruktur/monitoring/export-progres/?course_id=${courseId}`;
  await test.step("Kontrol: I-1 boleh mengekspor progres kursus yang sesuai mapping (K-1)", async () => {
    const own = await page.request.get(exportUrl(id.k1), { maxRedirects: 0 });
    expect(own.status()).toBe(200);
    expect(own.headers()["content-type"] ?? "").toMatch(/spreadsheet|excel|octet-stream/i);
  });
  await test.step("Ekspor progres K-2 (di luar mapping) ditolak tanpa data", async () => {
    const denied = await page.request.get(exportUrl(id.k2), { maxRedirects: 0 });
    const status = denied.status();
    expect([...DENY_STATUS, ...REDIRECT_STATUS], `unexpected status ${status}`).toContain(status);
    expect(denied.headers()["content-type"] ?? "").not.toMatch(/spreadsheet|excel/i);
  });
}

export async function runTC16N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const mon = new InstrukturMonitoringAccessPage(page);
  const resp = await mon.open("tab=progres");
  const status = resp?.status() ?? 0;
  expect(status, "never 5xx").toBeLessThan(500);
  const denied = DENY_STATUS.includes(status);
  const redirectedAway = !new URL(page.url()).pathname.startsWith("/instruktur/monitoring");
  expect(denied || redirectedAway, `Peserta must be denied, got ${status} at ${page.url()}`).toBe(true);
  await expect(mon.courseSelect).toHaveCount(0);
}

export async function runTC17N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const mon = new InstrukturMonitoringAccessPage(page);
  const dialogs: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });
  const probes = [
    { label: "SQLi di course_id", query: `tab=progres&course_id=${encodeURIComponent("' OR '1'='1")}`, empty: true },
    { label: "XSS di course_id", query: `tab=progres&course_id=${encodeURIComponent("<script>alert(1)</script>")}`, empty: true },
    { label: "SQLi di bundle_id", query: `tab=progres&course_id=${id.k1}&bundle_id=${encodeURIComponent("' OR '1'='1")}`, empty: false },
  ];
  for (const probe of probes) {
    await test.step(probe.label, async () => {
      const resp = await mon.open(probe.query);
      expect(resp?.status(), `${probe.label}: never 5xx`).toBeLessThan(500);
      expect(await mon.bodyText(), `${probe.label}: no SQL/stack trace`).not.toMatch(SERVER_ERROR_RE);
      if (probe.empty) expect(await mon.rowCount(), `${probe.label}: no participant rows`).toBe(0);
    });
  }
  expect(dialogs, "no alert() dialog may fire").toEqual([]);
}

// =============================================================================================
// EDGE CASE
// =============================================================================================
export async function runTC18E(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  await test.step("I-1 (Nasional, SD) melihat K-6 (Kelompok Jenjang Semua)", async () => {
    expect(await courseIdsOf(args.page)).toContain(id.k6);
  });
  await test.step("I-4 (Nasional, SMP) melihat K-6", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I4)).toContain(id.k6);
  });
  await test.step("I-3 (Kabupaten, SD) tidak melihat K-6 (tingkat tidak cocok)", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I3)).not.toContain(id.k6);
  });
}

export async function runTC19E(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  await test.step("I-1 (SD) melihat K-5 (SD + SMP)", async () => {
    expect(await courseIdsOf(args.page)).toContain(id.k5);
  });
  await test.step("I-4 (SMP) melihat K-5", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I4)).toContain(id.k5);
  });
  await test.step("I-6 (TK-PAUD) tidak melihat K-5", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I6)).not.toContain(id.k5);
  });
}

// Admin changes the Instruktur Pengajar mapping of K-1 and always restores it.
export async function runTC20E(args: { page: Page; ctx?: SuiteContext }) {
  test.slow();
  const { page } = args;
  const id = loadIds(args.ctx);
  const edit = new AdminCourseMappingEditPage(page);
  await test.step("Admin: hapus Nasional, tambah Kabupaten pada K-1 (Provinsi tetap)", async () => {
    await edit.visit(id.k1);
    await edit.form.setPengajar(["provinsi", "kabupaten"]);
    const resp = await edit.form.submit();
    expect(resp.status()).toBeLessThan(400);
  });
  try {
    await test.step("I-1 (Nasional, SD) tidak lagi melihat K-1", async () => {
      expect(await courseIdsAs(page, ACCOUNT.I1)).not.toContain(id.k1);
    });
    await test.step("I-3 (Kabupaten, SD) kini melihat K-1", async () => {
      expect(await courseIdsAs(page, ACCOUNT.I3)).toContain(id.k1);
    });
  } finally {
    await test.step("Admin: kembalikan K-1 ke Nasional + Provinsi", async () => {
      await edit.visit(id.k1);
      await edit.form.setPengajar(K1_PENGAJAR);
      const resp = await edit.form.submit();
      expect(resp.status(), "restore must be accepted").toBeLessThan(400);
    });
  }
  await test.step("I-1 melihat K-1 lagi setelah dikembalikan", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I1)).toContain(id.k1);
  });
}

// Admin changes Jenjang Mengajar of I-1 (SD → SMP) and always restores it.
export async function runTC21E(args: { page: Page; ctx?: SuiteContext }) {
  test.slow();
  const { page } = args;
  const id = loadIds(args.ctx);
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
    await test.step("I-1 tidak melihat K-1 (SD) tetapi melihat K-3 (SMP)", async () => {
      const ids = await courseIdsAs(page, ACCOUNT.I1);
      expect(ids).not.toContain(id.k1);
      expect(ids).toContain(id.k3);
    });
  } finally {
    await test.step("Admin: kembalikan Jenjang Mengajar I-1 ke SD", async () => {
      await edit.visit(editUrl);
      await edit.selectJenjang(original || "SD");
      expect((await edit.save()).status(), "restore must be accepted").toBeLessThan(400);
    });
  }
  await test.step("I-1 melihat K-1 lagi setelah dikembalikan", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I1)).toContain(id.k1);
  });
}

export async function runTC22E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const mon = new InstrukturMonitoringAccessPage(page);
  for (const value of ["00000000-0000-0000-0000-000000000000", "abc"]) {
    await test.step(`course_id=${value}`, async () => {
      const resp = await mon.open(`tab=progres&course_id=${value}`);
      expect(resp?.status(), "never 5xx").toBeLessThan(500);
      expect(await mon.rowCount(), "no participant rows").toBe(0);
      expect(await mon.bodyText()).not.toMatch(SERVER_ERROR_RE);
    });
  }
}

export async function runTC23E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const mon = new InstrukturMonitoringAccessPage(page);
  let own: string[] = [];
  await test.step("Baseline: peserta K-1 yang dilihat I-1", async () => {
    const resp = await mon.open(`tab=progres&course_id=${id.k1}`);
    expect(resp?.status()).toBe(200);
    own = await mon.studentNames();
    expect(own.length, "K-1 needs participants").toBeGreaterThan(0);
  });
  await test.step("I-1 membuka course_id K-1 dengan bundle_id asing", async () => {
    const resp = await mon.open(`tab=progres&course_id=${id.k1}&bundle_id=${UNKNOWN_BUNDLE_ID}`);
    expect(resp?.status(), "never 5xx").toBeLessThan(500);
    const names = await mon.studentNames();
    for (const n of names) expect(own, `"${n}" must belong to K-1`).toContain(n);
    expect(await mon.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

export async function runTC24E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const mon = new InstrukturMonitoringAccessPage(page);
  const resp = await mon.open("tab=progres");
  expect(resp?.status()).toBe(200);
  expect(await mon.courseOptions(), "no course option for an instruktur without Tingkat").toEqual([]);
  await expect(mon.courseSelect).toBeVisible();
  await expect(page.locator("table")).toHaveCount(0);
  expect(await mon.bodyText()).not.toMatch(SERVER_ERROR_RE);
}
