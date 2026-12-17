// PURE MODULE — no test() registration. Safe to import from specs and suites.
import fs from "node:fs";
import path from "node:path";
import type { BrowserContext, Page, Response } from "@playwright/test";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, type Role } from "../helpers/auth-state";
import { credentials } from "../../fixtures/credentials";
import type { Pengajar } from "../helpers/course-mapping-form";
import { InstrukturMonitoringTrueFalseAccessPage } from "../pages/instruktur/monitoring/InstrukturMonitoringTrueFalseAccessPage";
import { InstrukturMonitoringTrueFalsePage } from "../pages/instruktur/monitoring/InstrukturMonitoringTrueFalsePage";
import { MonitoringTrueFalsePage } from "../pages/fasilitator/monitoring/MonitoringTrueFalsePage";
import { AdminCourseMappingEditPage } from "../pages/moderation/all-courses/[courseId]/edit/AdminCourseMappingEditPage";
import { UsersListPage } from "../pages/moderation/users/UsersListPage";
import { UserEditFormPage } from "../pages/moderation/users/[userId]/edit/UserEditFormPage";

const TEST_NAME = "0011-monitoring-benar-salah-instruktur-test";
// Courses K-3/K-5/K-6 are created (find-or-create) by test 0008; this test only reads their ids.
const COURSE_FIXTURE_FILE = path.resolve(__dirname, "../../../results/tests/0008-monitoring-progres-instruktur-test/fixtures.json");

// ---------------------------------------------------------------------------------------------
// Test data (see Pre-Condition in test-report.md)
// ---------------------------------------------------------------------------------------------
const K1_ID = "7617f391-0c3c-4093-9fd9-36324345967d"; // "Kursus DASMEN SD 14Des 2026 5": DASMEN, SD, pengajar Nasional + Provinsi
const K2_ID = "83e4aa2f-cfdb-46d6-9c10-d0048e2adffa"; // "Kursus DASMEN SD 17 Des 2026": DASMEN, SD, pengajar Provinsi + Kabupaten
const K4_ID = "05345ed7-07fb-4c1c-a754-90b0c6b7fa88"; // legacy course without any Instruktur Pengajar (KEP-011)
const KX_ID = "f15473c9-37a1-46f1-88f9-9d060b120b0d"; // "Kursus DASMEN SD 11 Des 2026" (data of test 0004): not in I-1's list
const K1_PENGAJAR: Pengajar[] = ["nasional", "provinsi"];
const K1_COURSE_NAME = "Kursus DASMEN SD 14Des 2026 5";
const K1_LESSON_LABEL = "2 › okeh";
const K1_LESSON_KEYWORD = "okeh";
const FASIL_DATA = { course: "Kursus PPKB 4 Des 2026 lagi", lesson: "PDF › benar/salah", lessonKeyword: "benar" };

const ACCOUNT = {
  I1: "instruktur_i1", // Nasional + SD
  I2: "instruktur_i2", // Provinsi + SD
  I3: "instruktur_i3", // Kabupaten + SD
  I4: "instruktur_i4", // Nasional + SMP
  I5: "instruktur_i5", // no Tingkat Instruktur
  I6: "instruktur", // Nasional + TK-PAUD
} as const satisfies Record<string, Role>;

const SERVER_ERROR_RE = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError|SQLSTATE|You have an error in your SQL/i;
const DENY_STATUS = [401, 403, 404];
const REDIRECT_STATUS = [301, 302, 303, 307, 308];
const FASILITATOR_PATH = "/fasilitator/monitoring/";
const INSTRUKTUR_PATH = "/instruktur/monitoring/";
const XLSX_RE = /spreadsheetml\.sheet/i;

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
  } else if (fs.existsSync(COURSE_FIXTURE_FILE)) {
    saved = JSON.parse(fs.readFileSync(COURSE_FIXTURE_FILE, "utf8")) as Record<string, string>;
  }
  if (!saved.k3Id || !saved.k5Id || !saved.k6Id) {
    throw new Error("Kursus uji K-3/K-5/K-6 belum ada: jalankan ensureFixtures() milik test 0008 lebih dulu.");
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
// Session / comparison helpers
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

async function courseIdsOf(page: Page, basePath: string = INSTRUKTUR_PATH): Promise<string[]> {
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page, basePath);
  const resp = await acc.open();
  expect(resp?.status(), `Benar/Salah ${basePath} harus bisa dibuka`).toBe(200);
  return (await acc.courseOptions()).map((o) => o.value);
}

async function courseIdsAs(page: Page, role: Role): Promise<string[]> {
  const other = await openAs(page, role);
  try {
    return await courseIdsOf(other.page);
  } finally {
    await other.context.close();
  }
}

function expectCourses(ids: string[], include: string[], exclude: string[]) {
  for (const id of include) expect(ids, `kursus ${id} harus ada di dropdown Pelatihan`).toContain(id);
  for (const id of exclude) expect(ids, `kursus ${id} tidak boleh ada di dropdown Pelatihan`).not.toContain(id);
}

// KEP-014: a denial is 401/403/404 or a redirect away from the requested URL; never a 5xx, never participant data.
async function expectDenied(resp: Response | null, page: Page, acc: InstrukturMonitoringTrueFalseAccessPage, marker: string) {
  const status = resp?.status() ?? 0;
  expect(status, "denied access must never be a 5xx").toBeLessThan(500);
  const denied = DENY_STATUS.includes(status);
  const redirectedAway = !page.url().includes(marker);
  expect(denied || redirectedAway, `expected 401/403/404 or redirect away, got ${status} at ${page.url()}`).toBe(true);
  expect(await acc.rowCount(), "no participant rows may be rendered").toBe(0);
  expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
}

// KEP-014 for API-style requests (no redirect following).
function expectDeniedStatus(status: number) {
  expect(status, "denied access must never be a 5xx").toBeLessThan(500);
  expect(
    DENY_STATUS.includes(status) || REDIRECT_STATUS.includes(status),
    `status ${status} harus 401/403/404 atau redirect`,
  ).toBe(true);
}

// Opens a course page as another role: an allowed course is 200 with that course selected.
async function expectCourseOpensAs(page: Page, role: Role, courseId: string) {
  const other = await openAs(page, role);
  try {
    const acc = new InstrukturMonitoringTrueFalseAccessPage(other.page);
    const resp = await acc.openCourse(courseId);
    expect(resp?.status(), `${role}: kursus ${courseId} harus bisa dibuka`).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(courseId);
  } finally {
    await other.context.close();
  }
}

async function expectCourseDeniedAs(page: Page, role: Role, courseId: string) {
  const other = await openAs(page, role);
  try {
    const acc = new InstrukturMonitoringTrueFalseAccessPage(other.page);
    const resp = await acc.openCourse(courseId);
    await expectDenied(resp, other.page, acc, `course_id=${courseId}`);
  } finally {
    await other.context.close();
  }
}

// Lesson id of the K-1 lesson "2 › okeh" (read from the page itself, no hard-coded id).
async function k1LessonId(acc: InstrukturMonitoringTrueFalseAccessPage, courseId: string): Promise<string> {
  const resp = await acc.openCourse(courseId);
  expect(resp?.status()).toBe(200);
  const lessons = await acc.lessonOptions();
  const lesson = lessons.find((l) => l.text.includes(K1_LESSON_KEYWORD)) ?? lessons[0];
  expect(lesson, "K-1 harus punya Pelajaran Benar/Salah").toBeTruthy();
  return lesson.value;
}

// =============================================================================================
// POSITIVE
// =============================================================================================
export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  const pom = new InstrukturMonitoringTrueFalsePage(page);
  await test.step("Login sebagai I-1 dan buka Monitoring → tab Benar/Salah", async () => {
    await pom.visit();
  });
  await test.step("Dropdown Pelatihan memuat K-1, K-5, K-6 dan tidak memuat K-2, K-3, K-4", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k1, id.k5, id.k6], [id.k2, id.k3, id.k4]);
  });
  await test.step("Daftar autocomplete sama dengan isi select asli", async () => {
    await pom.openCourseList();
    const listed = await pom.courseOptionNames();
    const all = await pom.allCourseNames();
    expect([...listed].sort()).toEqual([...all].sort());
    await shot(page, "01", "daftar-pelatihan-i1");
  });
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringTrueFalsePage(page);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  await test.step("Login sebagai I-2 dan buka tab Benar/Salah", async () => {
    await pom.visit();
  });
  await test.step("Dropdown Pelatihan memuat K-1, K-2 dan tidak memuat K-3, K-4, K-5, K-6", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k1, id.k2], [id.k3, id.k4, id.k5, id.k6]);
    await pom.openCourseList();
    await shot(page, "02", "daftar-pelatihan-i2");
  });
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringTrueFalsePage(page);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  await test.step("Login sebagai I-3 dan buka tab Benar/Salah", async () => {
    await pom.visit();
  });
  await test.step("Dropdown Pelatihan hanya memuat K-2 dari K-1 s.d. K-6", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k2], [id.k1, id.k3, id.k4, id.k5, id.k6]);
    await pom.openCourseList();
    await shot(page, "03", "daftar-pelatihan-i3");
  });
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringTrueFalsePage(page);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  await test.step("Login sebagai I-4 dan buka tab Benar/Salah", async () => {
    await pom.visit();
  });
  await test.step("Dropdown Pelatihan memuat K-3, K-5, K-6 dan tidak memuat K-1, K-2, K-4", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k3, id.k5, id.k6], [id.k1, id.k2, id.k4]);
    await pom.openCourseList();
    await shot(page, "04", "daftar-pelatihan-i4");
  });
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringTrueFalsePage(page);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  await test.step("Login sebagai I-6 (Nasional + TK-PAUD) dan buka tab Benar/Salah", async () => {
    await pom.visit();
  });
  await test.step("Dari K-1 s.d. K-6 hanya K-6 (kelompok Semua) yang ada", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k6], [id.k1, id.k2, id.k3, id.k4, id.k5]);
    await pom.openCourseList();
    await shot(page, "05", "daftar-pelatihan-i6");
  });
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringTrueFalsePage(page);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  await test.step("Login sebagai I-1, buka tab Benar/Salah, pilih Pelatihan K-1 lewat autocomplete", async () => {
    await pom.visit();
    await pom.typeCourse("DASMEN SD 14Des 2026 5");
    expect(await pom.courseOptionNames()).toContain(K1_COURSE_NAME);
    await pom.pickCourse(K1_COURSE_NAME);
    expect(page.url()).toContain(`course_id=${id.k1}`);
    await shot(page, "06a", "pelatihan-k1-terpilih");
  });
  await test.step("Pilih Pelajaran \"2 › okeh\" dan baca tabel hasil", async () => {
    await pom.typeLesson(K1_LESSON_KEYWORD);
    expect(await pom.lessonOptionNames()).toContain(K1_LESSON_LABEL);
    await pom.pickLesson(K1_LESSON_KEYWORD, K1_LESSON_LABEL);
    expect(page.url()).toContain(`course_id=${id.k1}`);
    expect(page.url()).toMatch(/lesson_id=[0-9a-f-]{36}/i);
    const headers = (await acc.headerTexts()).map((h) => h.toUpperCase());
    for (const h of ["NO", "NAMA", "NO. AKUN", "SKOR", "KATEGORI", "DIKIRIM"]) expect(headers, `kolom ${h}`).toContain(h);
    expect(await acc.rowCount(), "K-1 harus punya peserta pada Pelajaran okeh").toBeGreaterThan(0);
    await shot(page, "06b", "tabel-hasil-k1");
  });
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  let lessonId = "";
  let i2Rows: string[] = [];
  await test.step("I-2 membuka detail K-1 Pelajaran okeh", async () => {
    lessonId = await k1LessonId(acc, id.k1);
    const resp = await acc.openLesson(id.k1, lessonId);
    expect(resp?.status()).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(id.k1);
    i2Rows = await acc.participantRows();
    expect(i2Rows.length).toBeGreaterThan(0);
    await shot(page, "07", "detail-k1-i2");
  });
  await test.step("I-1 membuka detail yang sama dan datanya identik", async () => {
    const other = await openAs(page, ACCOUNT.I1);
    try {
      const accI1 = new InstrukturMonitoringTrueFalseAccessPage(other.page);
      const resp = await accI1.openLesson(id.k1, lessonId);
      expect(resp?.status()).toBe(200);
      expect((await accI1.participantRows()).sort()).toEqual([...i2Rows].sort());
    } finally {
      await other.context.close();
    }
  });
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  let lessonId = "";
  let baseline: string[] = [];
  await test.step("Login sebagai I-1, buka detail K-1 Pelajaran okeh dan catat baris awal", async () => {
    lessonId = await k1LessonId(acc, id.k1);
    await acc.openLesson(id.k1, lessonId);
    baseline = await acc.participantRows();
    expect(baseline.length).toBeGreaterThan(0);
  });
  await test.step("Pilih Kategori yang dimiliki peserta: hasil subset dari baris awal", async () => {
    const present = (await acc.columnValues("KATEGORI")).filter(Boolean);
    const options = await acc.categoryOptions();
    const pick =
      options.find((o) => o.value !== "unanswered" && present.some((p) => p.toLowerCase() === o.text.toLowerCase())) ??
      options.find((o) => o.value !== "unanswered");
    expect(pick, "dropdown Kategori harus berisi pilihan").toBeTruthy();
    await acc.selectCategory(pick!.value);
    expect(page.url()).toContain(`course_id=${id.k1}`);
    const filtered = await acc.participantRows();
    expect(filtered.length).toBeLessThanOrEqual(baseline.length);
    for (const row of filtered) expect(baseline, `baris "${row}" harus ada di data awal K-1`).toContain(row);
    await shot(page, "08a", "filter-kategori");
  });
  await test.step("Cari berdasarkan sebagian nama salah satu peserta: hanya baris yang cocok", async () => {
    await acc.openLesson(id.k1, lessonId);
    const [fullName] = (await acc.columnValues("NAMA")).filter(Boolean);
    expect(fullName, "K-1 harus punya peserta dengan nama").toBeTruthy();
    const keyword = fullName.split(" ")[0].slice(0, 5);
    await acc.search(keyword);
    const found = await acc.participantRows();
    expect(found.length).toBeGreaterThan(0);
    expect(found.length).toBeLessThanOrEqual(baseline.length);
    for (const row of found) expect(row.toLowerCase()).toContain(keyword.toLowerCase());
    await shot(page, "08b", "pencarian-nama");
  });
}

export async function runTC09P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page, FASILITATOR_PATH);
  await test.step("Login sebagai Admin: dropdown Pelatihan memuat K-1 sampai K-6", async () => {
    const resp = await acc.open();
    expect(resp?.status()).toBe(200);
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k1, id.k2, id.k3, id.k4, id.k5, id.k6], []);
    await shot(page, "09a", "daftar-pelatihan-admin");
  });
  await test.step("Admin membuka K-2 dan K-4 tanpa penolakan", async () => {
    for (const courseId of [id.k2, id.k4]) {
      const resp = await acc.openCourse(courseId);
      expect(resp?.status(), `Admin harus bisa membuka ${courseId}`).toBe(200);
      expect(await acc.selectedCourseValue()).toBe(courseId);
    }
    await shot(page, "09b", "kursus-k4-admin");
  });
}

export async function runTC10P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const pom = new MonitoringTrueFalsePage(page);
  await test.step("Login sebagai Fasilitator dan buka tab Benar/Salah", async () => {
    await pom.visit();
    await pom.openCourseList();
    expect((await pom.courseOptionNames()).length).toBeGreaterThan(0);
    await shot(page, "10a", "daftar-pelatihan-fasilitator");
  });
  await test.step("Pilih kursus dan Pelajaran Fasilitator: halaman tampil tanpa error", async () => {
    await pom.pickCourse(FASIL_DATA.course);
    await pom.pickLesson(FASIL_DATA.lessonKeyword, FASIL_DATA.lesson);
    await expect(pom.emptyHint).toBeHidden();
    await expect(pom.categorySelect).toBeEnabled();
    expect(await page.locator("body").innerText()).not.toMatch(SERVER_ERROR_RE);
    await shot(page, "10b", "detail-fasilitator");
  });
}

// =============================================================================================
// NEGATIVE
// =============================================================================================
export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  await test.step("I-1 (Nasional) membuka K-2 (Provinsi + Kabupaten) lewat URL", async () => {
    const resp = await acc.openCourse(id.k2);
    await expectDenied(resp, args.page, acc, `course_id=${id.k2}`);
  });
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  await test.step("K-4 tidak ada di dropdown Pelatihan I-1", async () => {
    expect(await courseIdsOf(args.page)).not.toContain(id.k4);
  });
  await test.step("I-1 membuka K-4 (tanpa Instruktur Pengajar) lewat URL", async () => {
    const resp = await acc.openCourse(id.k4);
    await expectDenied(resp, args.page, acc, `course_id=${id.k4}`);
  });
}

export async function runTC13N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  await test.step("I-4 (Nasional + SMP) membuka K-1 (SD) lewat URL", async () => {
    const resp = await acc.openCourse(id.k1);
    await expectDenied(resp, args.page, acc, `course_id=${id.k1}`);
  });
}

export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  await test.step("I-3 (Kabupaten + SD) membuka K-1 (Nasional + Provinsi) lewat URL", async () => {
    const resp = await acc.openCourse(id.k1);
    await expectDenied(resp, args.page, acc, `course_id=${id.k1}`);
  });
}

export async function runTC15N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  await test.step("I-5 (tanpa Tingkat Instruktur) membuka K-1 lewat URL (KEP-013)", async () => {
    const resp = await acc.openCourse(id.k1);
    await expectDenied(resp, args.page, acc, `course_id=${id.k1}`);
  });
}

// Admin reads a lesson id of KX; I-1 then combines it with its own course K-1.
export async function runTC16N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  let lessonX = "";
  await test.step("Admin: ambil lesson_id Pelajaran milik K-X dan pastikan K-X punya peserta", async () => {
    const admin = await openAs(page, "admin");
    try {
      const adminAcc = new InstrukturMonitoringTrueFalseAccessPage(admin.page, FASILITATOR_PATH);
      const resp = await adminAcc.openCourse(KX_ID);
      expect(resp?.status()).toBe(200);
      const lessons = await adminAcc.lessonOptions();
      expect(lessons.length, "K-X harus punya Pelajaran").toBeGreaterThan(0);
      lessonX = lessons[0].value;
      await adminAcc.openLesson(KX_ID, lessonX);
      expect(await adminAcc.rowCount(), "K-X harus punya peserta supaya TC bermakna").toBeGreaterThan(0);
    } finally {
      await admin.context.close();
    }
  });
  await test.step("K-X tidak ada di dropdown I-1", async () => {
    expect(await courseIdsOf(page)).not.toContain(KX_ID);
  });
  await test.step("I-1 membuka course_id K-1 dengan lesson_id milik K-X: tidak ada data K-X", async () => {
    const resp = await acc.openLesson(id.k1, lessonX);
    const status = resp?.status() ?? 0;
    expect(status, "tidak boleh Server Error").toBeLessThan(500);
    expect(await acc.rowCount(), "tidak ada baris peserta kursus lain").toBe(0);
    expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
    if (!DENY_STATUS.includes(status)) {
      expect(await acc.selectedLessonValue(), "lesson_id milik K-X tidak boleh terpilih").not.toBe(lessonX);
    }
  });
}

export async function runTC17N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  let lessonId = "";
  await test.step("I-1: ekspor K-1 (kursus sendiri) berhasil", async () => {
    lessonId = await k1LessonId(acc, id.k1);
    await acc.openLesson(id.k1, lessonId);
    await expect(acc.exportLink).toHaveAttribute("href", acc.exportPath(id.k1, lessonId));
    const ok = await page.request.get(acc.exportPath(id.k1, lessonId), { maxRedirects: 0 });
    expect(ok.status()).toBe(200);
    expect(ok.headers()["content-type"] ?? "").toMatch(XLSX_RE);
    expect(ok.headers()["content-disposition"] ?? "").toMatch(/attachment/i);
  });
  await test.step("I-1: ekspor K-2 (di luar mapping) ditolak tanpa berkas", async () => {
    const denied = await page.request.get(acc.exportPath(id.k2, lessonId), { maxRedirects: 0 });
    expectDeniedStatus(denied.status());
    expect(denied.headers()["content-type"] ?? "").not.toMatch(XLSX_RE);
    expect(denied.headers()["content-disposition"] ?? "").not.toMatch(/attachment/i);
  });
}

export async function runTC18N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  await test.step("Peserta membuka /instruktur/monitoring/?tab=benar-salah&course_id=K-1", async () => {
    const resp = await acc.openCourse(id.k1);
    await expectDenied(resp, args.page, acc, INSTRUKTUR_PATH);
  });
}

export async function runTC19N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page, FASILITATOR_PATH);
  for (const [label, courseId] of [
    ["K-2 (di luar mapping)", id.k2],
    ["K-1 (kursus sendiri)", id.k1],
  ] as const) {
    await test.step(`I-1 membuka route Fasilitator /fasilitator/monitoring/ untuk ${label}`, async () => {
      const resp = await acc.openCourse(courseId);
      await expectDenied(resp, page, acc, FASILITATOR_PATH);
    });
  }
}

export async function runTC20N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  await test.step("Tanpa login, buka detail Benar/Salah K-1", async () => {
    await acc.openCourse(id.k1);
  });
  await test.step("Diarahkan ke halaman login dan tidak ada data peserta", async () => {
    await expect(args.page).toHaveURL(/\/accounts\/login\//);
    expect(await acc.rowCount()).toBe(0);
  });
}

export async function runTC21N(args: { page: Page; ctx?: SuiteContext }) {
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  await test.step("I-1 membuka tab Benar/Salah dengan course_id berisi payload SQL injection", async () => {
    const resp = await acc.open("tab=benar-salah&course_id=' OR '1'='1");
    expect(resp?.status() ?? 0, "tidak boleh Server Error").toBeLessThan(500);
    expect(await acc.rowCount(), "tidak ada data peserta").toBe(0);
    expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

export async function runTC22N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  const payload = "<script>alert(1)</script>";
  let dialogSeen = false;
  page.on("dialog", async (dialog) => {
    dialogSeen = true;
    await dialog.dismiss();
  });
  await test.step("Buka detail K-1 sebagai I-1 dan cari dengan payload XSS", async () => {
    const lessonId = await k1LessonId(acc, id.k1);
    const resp = await acc.openLesson(id.k1, lessonId);
    expect(resp?.status()).toBe(200);
    await acc.search(payload);
    await page.waitForLoadState("domcontentloaded");
  });
  await test.step("Tidak ada dialog alert, payload tidak menjadi elemen script, bukan 500", async () => {
    expect(dialogSeen, "alert(1) tidak boleh dieksekusi").toBe(false);
    await expect(page.locator("main script").filter({ hasText: "alert(1)" })).toHaveCount(0);
    expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
    expect(await acc.rowCount(), "tidak ada baris peserta yang cocok dengan payload").toBe(0);
  });
}

// =============================================================================================
// EDGE CASE
// =============================================================================================
export async function runTC23E(args: { page: Page; ctx?: SuiteContext }) {
  const acc = new InstrukturMonitoringTrueFalseAccessPage(args.page);
  for (const value of ["00000000-0000-0000-0000-000000000000", "abc"]) {
    await test.step(`I-1 membuka tab Benar/Salah dengan course_id=${value}`, async () => {
      const resp = await acc.open(`tab=benar-salah&course_id=${value}`);
      expect(resp?.status() ?? 0, "tidak boleh Server Error").toBeLessThan(500);
      expect(await acc.rowCount(), "tidak ada data peserta").toBe(0);
      expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
    });
  }
}

// K-6 (kelompok Semua, pengajar Nasional) — KEP-012.
export async function runTC24E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  await test.step("I-1 (SD) melihat K-6 di daftar dan detailnya terbuka", async () => {
    expect(await courseIdsOf(page)).toContain(id.k6);
    const resp = await acc.openCourse(id.k6);
    expect(resp?.status()).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(id.k6);
  });
  for (const role of [ACCOUNT.I4, ACCOUNT.I6]) {
    await test.step(`${role} melihat K-6 di daftar dan detailnya terbuka`, async () => {
      expect(await courseIdsAs(page, role)).toContain(id.k6);
      await expectCourseOpensAs(page, role, id.k6);
    });
  }
  for (const role of [ACCOUNT.I2, ACCOUNT.I3]) {
    await test.step(`${role} tidak melihat K-6 (tingkat tidak cocok)`, async () => {
      expect(await courseIdsAs(page, role)).not.toContain(id.k6);
    });
  }
  await test.step("I-3 membuka K-6 lewat URL ditolak", async () => {
    await expectCourseDeniedAs(page, ACCOUNT.I3, id.k6);
  });
}

// K-5 (SD + SMP, pengajar Nasional): cukup salah satu jenjang cocok — KEP-016.
export async function runTC25E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  await test.step("I-1 (SD) melihat K-5 di daftar dan detailnya terbuka", async () => {
    expect(await courseIdsOf(page)).toContain(id.k5);
    const resp = await acc.openCourse(id.k5);
    expect(resp?.status()).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(id.k5);
  });
  await test.step("I-4 (SMP) melihat K-5 di daftar dan detailnya terbuka", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I4)).toContain(id.k5);
    await expectCourseOpensAs(page, ACCOUNT.I4, id.k5);
  });
  await test.step("I-2 (Provinsi + SD) tidak melihat K-5 (tingkat tidak cocok)", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I2)).not.toContain(id.k5);
  });
}

export async function runTC26E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const acc = new InstrukturMonitoringTrueFalseAccessPage(page);
  await test.step("I-5 (tanpa Tingkat) membuka tab Benar/Salah: halaman 200", async () => {
    const resp = await acc.open();
    expect(resp?.status()).toBe(200);
  });
  await test.step("Dropdown Pelatihan kosong, petunjuk tampil, tidak ada data dan tidak ada error", async () => {
    expect(await acc.courseOptions()).toEqual([]);
    await expect(acc.emptyHint).toBeVisible();
    expect(await acc.rowCount()).toBe(0);
    expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

// Admin removes Provinsi from K-1; I-2 must lose K-1 immediately. Always restores the mapping.
export async function runTC27E(args: { page: Page; ctx?: SuiteContext }) {
  test.slow();
  const { page } = args;
  const id = loadIds(args.ctx);
  const edit = new AdminCourseMappingEditPage(page);
  await test.step("Admin: ubah Instruktur Pengajar K-1 menjadi Nasional saja", async () => {
    await edit.visit(id.k1);
    await edit.form.setPengajar(["nasional"]);
    const resp = await edit.form.submit();
    expect(resp.status()).toBeLessThan(400);
  });
  try {
    await test.step("I-2 tidak lagi melihat K-1 di daftar dan URL langsung ditolak", async () => {
      expect(await courseIdsAs(page, ACCOUNT.I2)).not.toContain(id.k1);
      await expectCourseDeniedAs(page, ACCOUNT.I2, id.k1);
    });
    await test.step("I-1 (Nasional) tetap melihat K-1", async () => {
      expect(await courseIdsAs(page, ACCOUNT.I1)).toContain(id.k1);
    });
  } finally {
    await test.step("Admin: kembalikan K-1 ke Nasional + Provinsi", async () => {
      await edit.visit(id.k1);
      await edit.form.setPengajar(K1_PENGAJAR);
      const resp = await edit.form.submit();
      expect(resp.status(), "restore must be accepted").toBeLessThan(400);
    });
  }
  await test.step("I-2 melihat K-1 lagi setelah dikembalikan", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I2)).toContain(id.k1);
  });
}

// Admin changes Jenjang Mengajar of I-1 (SD → SMP) and always restores it.
export async function runTC28E(args: { page: Page; ctx?: SuiteContext }) {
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
    await test.step("I-1 tidak melihat K-1 (SD) tetapi melihat K-3 dan K-5 (SMP)", async () => {
      const ids = await courseIdsAs(page, ACCOUNT.I1);
      expect(ids).not.toContain(id.k1);
      expect(ids).toContain(id.k3);
      expect(ids).toContain(id.k5);
    });
    await test.step("I-1 membuka K-1 lewat URL ditolak", async () => {
      await expectCourseDeniedAs(page, ACCOUNT.I1, id.k1);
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

export async function runTC29E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const pom = new InstrukturMonitoringTrueFalsePage(page);
  await test.step("I-1 membuka tab Benar/Salah dan mengetik nama kursus di luar mapping (K-2)", async () => {
    await pom.visit();
    await pom.typeCourse("DASMEN SD 17 Des");
    expect(await pom.courseOptionNames(), "tidak ada opsi kursus").toEqual([]);
    await expect(pom.courseNoResult).toBeVisible();
  });
  await test.step("Mengetik nama kursus K-1 memunculkan opsinya", async () => {
    await pom.typeCourse("DASMEN SD 14Des 2026 5");
    expect(await pom.courseOptionNames()).toContain(K1_COURSE_NAME);
  });
}
