// PURE MODULE — no test() registration. Safe to import from specs and suites.
import fs from "node:fs";
import path from "node:path";
import type { BrowserContext, Page, Response } from "@playwright/test";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, type Role } from "../helpers/auth-state";
import { credentials } from "../../fixtures/credentials";
import type { Pengajar } from "../helpers/course-mapping-form";
import { InstrukturMonitoringForumAccessPage } from "../pages/instruktur/monitoring/InstrukturMonitoringForumAccessPage";
import { InstrukturMonitoringForumPage } from "../pages/instruktur/monitoring/InstrukturMonitoringForumPage";
import { AdminCourseMappingEditPage } from "../pages/moderation/all-courses/[courseId]/edit/AdminCourseMappingEditPage";
import { UsersListPage } from "../pages/moderation/users/UsersListPage";
import { UserEditFormPage } from "../pages/moderation/users/[userId]/edit/UserEditFormPage";

const TEST_NAME = "0013-monitoring-forum-tanya-jawab-instruktur-test";
// Courses K-3/K-5/K-6 are created (find-or-create) by test 0008; this test only reads their ids.
const COURSE_FIXTURE_FILE = path.resolve(__dirname, "../../../results/tests/0008-monitoring-progres-instruktur-test/fixtures.json");

// ---------------------------------------------------------------------------------------------
// Test data (see Pre-Condition in test-report.md)
// ---------------------------------------------------------------------------------------------
const K1_ID = "7617f391-0c3c-4093-9fd9-36324345967d"; // "Kursus DASMEN SD 14Des 2026 5": DASMEN, SD, pengajar Nasional + Provinsi; Total Diskusi 0
const K2_ID = "83e4aa2f-cfdb-46d6-9c10-d0048e2adffa"; // "Kursus DASMEN SD 17 Des 2026": DASMEN, SD, pengajar Provinsi + Kabupaten
const K4_ID = "05345ed7-07fb-4c1c-a754-90b0c6b7fa88"; // legacy course without any Instruktur Pengajar (KEP-011)
const K7_ID = "6b0afdbe-b085-4a42-abe6-34ceaece7907"; // "LMS PPKB Daring DASMEN SD": DASMEN, SD, pengajar Nasional; the only course with a discussion
const K8_ID = "80c8e2a7-6e02-4175-8f1e-76d79e19f877"; // "Kursus PAUD 15 Des 2026": kelompok PAUD, no jenjang set, pengajar Nasional + Provinsi + Kabupaten
const K9_ID = "b0144c70-3c74-4ca8-8da1-6965c0ad6ad0"; // "Kursus PAUD 17 Des 2026": kelompok PAUD, no jenjang set, pengajar Nasional
const K1_PENGAJAR: Pengajar[] = ["nasional", "provinsi"];
const K1_COURSE_NAME = "Kursus DASMEN SD 14Des 2026 5";
const K3_COURSE_NAME = "QA 0008 K-3 DASMEN SMP";
// Text that only exists in K-7's forum (never in other courses): used to detect data leakage.
const K7_ONLY_TEXTS = ["asesmen diagnostik", "konsep pertumbuhan dan perkembangan aud"];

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
const FASILITATOR_PATH = "/fasilitator/monitoring/";
const INSTRUKTUR_PATH = "/instruktur/monitoring/";

interface Ids {
  k1: string;
  k2: string;
  k3: string;
  k4: string;
  k5: string;
  k6: string;
  k7: string;
  k8: string;
  k9: string;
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
  return { k1: K1_ID, k2: K2_ID, k3: saved.k3Id, k4: K4_ID, k5: saved.k5Id, k6: saved.k6Id, k7: K7_ID, k8: K8_ID, k9: K9_ID };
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
  const acc = new InstrukturMonitoringForumAccessPage(page, basePath);
  const resp = await acc.open();
  expect(resp?.status(), `Forum Tanya Jawab ${basePath} harus bisa dibuka`).toBe(200);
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

// KEP-014: a denial is 401/403/404 or a redirect away from the requested URL; never a 5xx, never forum data.
async function expectDenied(resp: Response | null, page: Page, acc: InstrukturMonitoringForumAccessPage, marker: string) {
  const status = resp?.status() ?? 0;
  expect(status, "denied access must never be a 5xx").toBeLessThan(500);
  const denied = DENY_STATUS.includes(status);
  const redirectedAway = !page.url().includes(marker);
  expect(denied || redirectedAway, `expected 401/403/404 or redirect away, got ${status} at ${page.url()}`).toBe(true);
  expect(await acc.totalDiskusi(), "no forum content (Total Diskusi) may be rendered").toBeNull();
  const body = await acc.bodyText();
  expect(body).not.toMatch(SERVER_ERROR_RE);
  const lower = body.toLowerCase();
  for (const text of K7_ONLY_TEXTS) expect(lower, `isi diskusi "${text}" tidak boleh tampil`).not.toContain(text);
}

// Opens a course page as another role: an allowed course is 200 with that course selected.
async function expectCourseOpensAs(page: Page, role: Role, courseId: string) {
  const other = await openAs(page, role);
  try {
    const acc = new InstrukturMonitoringForumAccessPage(other.page);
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
    const acc = new InstrukturMonitoringForumAccessPage(other.page);
    const resp = await acc.openCourse(courseId);
    await expectDenied(resp, other.page, acc, `course_id=${courseId}`);
  } finally {
    await other.context.close();
  }
}

// Forum page of a course as seen by another role (Admin uses the Fasilitator/Admin route).
async function snapshotAs(page: Page, role: Role, courseId: string, basePath: string = INSTRUKTUR_PATH) {
  const other = await openAs(page, role);
  try {
    const acc = new InstrukturMonitoringForumAccessPage(other.page, basePath);
    const resp = await acc.openCourse(courseId);
    expect(resp?.status(), `${role}: forum kursus ${courseId} harus bisa dibuka`).toBe(200);
    return await acc.snapshot();
  } finally {
    await other.context.close();
  }
}

// =============================================================================================
// POSITIVE
// =============================================================================================
export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  const pom = new InstrukturMonitoringForumPage(page);
  await test.step("Login sebagai I-1 dan buka Monitoring → tab Forum Tanya Jawab", async () => {
    await pom.visit();
    await expect(pom.forumTab).toBeVisible();
  });
  await test.step("Dropdown Pelatihan memuat K-1, K-5, K-6, K-7 dan tidak memuat K-2, K-3, K-4", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k1, id.k5, id.k6, id.k7], [id.k2, id.k3, id.k4]);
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
  const pom = new InstrukturMonitoringForumPage(page);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("Login sebagai I-2 dan buka tab Forum Tanya Jawab", async () => {
    await pom.visit();
  });
  await test.step("Dropdown Pelatihan memuat K-1, K-2 dan tidak memuat K-3, K-4, K-5, K-6, K-7", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k1, id.k2], [id.k3, id.k4, id.k5, id.k6, id.k7]);
    await pom.openCourseList();
    await shot(page, "02", "daftar-pelatihan-i2");
  });
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringForumPage(page);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("Login sebagai I-3 dan buka tab Forum Tanya Jawab", async () => {
    await pom.visit();
  });
  await test.step("Dropdown Pelatihan hanya memuat K-2 dari K-1 s.d. K-7", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k2], [id.k1, id.k3, id.k4, id.k5, id.k6, id.k7]);
    await pom.openCourseList();
    await shot(page, "03", "daftar-pelatihan-i3");
  });
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringForumPage(page);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("Login sebagai I-4 dan buka tab Forum Tanya Jawab", async () => {
    await pom.visit();
  });
  await test.step("Dropdown Pelatihan memuat K-3, K-5, K-6 dan tidak memuat K-1, K-2, K-4, K-7", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k3, id.k5, id.k6], [id.k1, id.k2, id.k4, id.k7]);
    await pom.openCourseList();
    await shot(page, "04", "daftar-pelatihan-i4");
  });
}

// Contoh 2 tiket: kelompok PAUD tanpa set jenjang is visible to TK-PAUD instructors (I-6) only.
export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringForumPage(page);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("Login sebagai I-6 (Nasional + TK-PAUD) dan buka tab Forum Tanya Jawab", async () => {
    await pom.visit();
  });
  await test.step("I-6 melihat K-8, K-9, K-6 dan tidak melihat K-1, K-3, K-5, K-7", async () => {
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k8, id.k9, id.k6], [id.k1, id.k3, id.k5, id.k7]);
    await pom.openCourseList();
    await shot(page, "05a", "daftar-pelatihan-i6");
  });
  await test.step("I-1 (SD) tidak melihat kursus kelompok PAUD (K-8, K-9)", async () => {
    expectCourses(await courseIdsAs(page, ACCOUNT.I1), [], [id.k8, id.k9]);
  });
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringForumPage(page);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("Login sebagai I-1, buka tab Forum Tanya Jawab, pilih Pelatihan K-1 lewat autocomplete", async () => {
    await pom.visit();
    await pom.typeCourse("DASMEN SD 14Des 2026 5");
    expect(await pom.courseOptionNames()).toContain(K1_COURSE_NAME);
    await pom.pickCourse(K1_COURSE_NAME);
    expect(page.url()).toContain("tab=diskusi");
    expect(page.url()).toContain(`course_id=${id.k1}`);
    await shot(page, "06a", "pelatihan-k1-terpilih");
  });
  await test.step("Jenjang, Total Diskusi 0, bagian dan materi tampil tanpa diskusi", async () => {
    await expect(acc.jenjangLabel).toContainText("DASMEN");
    await expect(acc.jenjangLabel).toContainText("SD");
    expect(await acc.totalDiskusi()).toBe(0);
    await expect(page.getByText("1. Bagian 1")).toBeVisible();
    const counts = await acc.materiCounts();
    expect(counts.length, "K-1 harus punya materi").toBeGreaterThan(0);
    expect(counts.every((c) => c === 0)).toBe(true);
    await expect(acc.noDiscussionText).toHaveCount(counts.length);
    await shot(page, "06b", "forum-k1");
  });
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  let adminView: Awaited<ReturnType<typeof acc.snapshot>>;
  await test.step("Admin: buka forum K-7 dan catat Total Diskusi serta isi diskusi", async () => {
    adminView = await snapshotAs(page, "admin", id.k7, FASILITATOR_PATH);
    expect(adminView.total, "K-7 harus punya diskusi supaya TC bermakna").toBeGreaterThan(0);
  });
  await test.step("Login sebagai I-1, buka forum K-7: jenjang SD, Total Diskusi dan isi diskusi tampil", async () => {
    const resp = await acc.openCourse(id.k7);
    expect(resp?.status()).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(id.k7);
    await expect(acc.jenjangLabel).toContainText("SD");
    const view = await acc.snapshot();
    expect(view.total).toBeGreaterThan(0);
    expect(view.materiCounts.reduce((a, b) => a + b, 0), "jumlah per materi = Total Diskusi").toBe(view.total);
    expect(view.items.length, "jumlah diskusi tampil = Total Diskusi").toBe(view.total);
    await shot(page, "07", "forum-k7-i1");
    // Same data as the Admin view.
    expect(view.total).toBe(adminView.total);
    expect(view.materiCounts).toEqual(adminView.materiCounts);
    expect(view.items).toEqual(adminView.items);
    expect(view.jenjang).toBe(adminView.jenjang);
  });
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  const pom = new InstrukturMonitoringForumPage(page);
  let i2View: Awaited<ReturnType<typeof acc.snapshot>>;
  await test.step("Login sebagai I-2, buka tab Forum Tanya Jawab, pilih K-1", async () => {
    await pom.visit();
    await pom.pickCourse(K1_COURSE_NAME);
    expect(page.url()).toContain(`course_id=${id.k1}`);
    await expect(acc.jenjangLabel).toContainText("SD");
    i2View = await acc.snapshot();
    expect(i2View.total).toBe(0);
    await shot(page, "08", "forum-k1-i2");
  });
  await test.step("Tampilan sama dengan yang dilihat I-1", async () => {
    expect(await snapshotAs(page, ACCOUNT.I1, id.k1)).toEqual(i2View);
  });
}

export async function runTC09P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(page, FASILITATOR_PATH);
  await test.step("Login sebagai Admin: dropdown Pelatihan memuat K-1 sampai K-9", async () => {
    const resp = await acc.open();
    expect(resp?.status()).toBe(200);
    expectCourses((await acc.courseOptions()).map((o) => o.value), [id.k1, id.k2, id.k3, id.k4, id.k5, id.k6, id.k7, id.k8, id.k9], []);
    await shot(page, "09a", "tab-forum-admin");
  });
  await test.step("Admin membuka K-2: jenjang DASMEN (SD) dan Total Diskusi 0", async () => {
    const resp = await acc.openCourse(id.k2);
    expect(resp?.status()).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(id.k2);
    await expect(acc.jenjangLabel).toContainText("DASMEN");
    await expect(acc.jenjangLabel).toContainText("SD");
    expect(await acc.totalDiskusi()).toBe(0);
    await shot(page, "09b", "forum-k2-admin");
  });
}

export async function runTC10P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(page, FASILITATOR_PATH);
  await test.step("Login sebagai Fasilitator: tab Forum Tanya Jawab tampil dan dropdown memuat kursus miliknya", async () => {
    const resp = await acc.open();
    expect(resp?.status()).toBe(200);
    await expect(acc.forumTab).toBeVisible();
    const options = await acc.courseOptions();
    expect(options.length, "Fasilitator harus tetap punya kursus di dropdown").toBeGreaterThan(0);
    expect(options.map((o) => o.value)).toContain(id.k4);
    expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
    await shot(page, "10a", "tab-forum-fasilitator");
  });
  await test.step("Fasilitator membuka K-4: 200 dan Total Diskusi 0", async () => {
    const resp = await acc.openCourse(id.k4);
    expect(resp?.status()).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(id.k4);
    expect(await acc.totalDiskusi()).toBe(0);
    await shot(page, "10b", "forum-k4-fasilitator");
  });
}

// =============================================================================================
// NEGATIVE
// =============================================================================================
export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("K-7 tidak ada di dropdown Pelatihan I-2", async () => {
    expect(await courseIdsOf(page)).not.toContain(id.k7);
  });
  await test.step("I-2 (Provinsi + SD) membuka K-7 (hanya Nasional) lewat URL", async () => {
    const resp = await acc.openCourse(id.k7);
    await expectDenied(resp, page, acc, `course_id=${id.k7}`);
  });
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(args.page);
  await test.step("I-1 (Nasional + SD) membuka K-3 (SMP) lewat URL", async () => {
    const resp = await acc.openCourse(id.k3);
    await expectDenied(resp, args.page, acc, `course_id=${id.k3}`);
  });
}

export async function runTC13N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(args.page);
  await test.step("K-4 tidak ada di dropdown Pelatihan I-1", async () => {
    expect(await courseIdsOf(args.page)).not.toContain(id.k4);
  });
  await test.step("I-1 membuka K-4 (tanpa Instruktur Pengajar) lewat URL", async () => {
    const resp = await acc.openCourse(id.k4);
    await expectDenied(resp, args.page, acc, `course_id=${id.k4}`);
  });
}

// I-5 has no Tingkat Instruktur: on staging the Forum tab is hidden and ?tab=diskusi redirects to Umpan Balik (KEP-013).
export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("I-5 membuka Monitoring: tab Forum Tanya Jawab tidak tampil di navigasi", async () => {
    const resp = await acc.open("");
    expect(resp?.status()).toBe(200);
    await expect(acc.forumTab).toHaveCount(0);
  });
  await test.step("Membuka ?tab=diskusi dialihkan ke tab Umpan Balik dan tidak ada data forum", async () => {
    const resp = await acc.open("tab=diskusi");
    expect(resp?.status() ?? 0, "tidak boleh Server Error").toBeLessThan(500);
    if ((await acc.forumTab.count()) === 0) {
      expect(page.url()).not.toContain("tab=diskusi");
      expect(page.url()).toContain("tab=umpan-balik");
    } else {
      // ⚠️ If the tab is shown after all, the Pelatihan dropdown must be empty (KEP-013).
      expect(await acc.courseOptions()).toEqual([]);
    }
    expect(await acc.totalDiskusi()).toBeNull();
    expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

export async function runTC15N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(args.page);
  await test.step("I-5 (tanpa Tingkat Instruktur) membuka forum K-1 lewat URL (KEP-013)", async () => {
    const resp = await acc.openCourse(id.k1);
    await expectDenied(resp, args.page, acc, "tab=diskusi");
  });
}

export async function runTC16N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(page, FASILITATOR_PATH);
  await test.step("I-1 membuka route Fasilitator/Admin /fasilitator/monitoring/ untuk forum K-2", async () => {
    const resp = await acc.openCourse(id.k2);
    await expectDenied(resp, page, acc, FASILITATOR_PATH);
    expect(await acc.courseOptions(), "dropdown semua kursus tidak boleh tampil").toEqual([]);
  });
}

export async function runTC17N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(args.page);
  await test.step("Peserta membuka /instruktur/monitoring/?tab=diskusi&course_id=K-1", async () => {
    const resp = await acc.openCourse(id.k1);
    await expectDenied(resp, args.page, acc, INSTRUKTUR_PATH);
  });
}

export async function runTC18N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(args.page);
  await test.step("Tanpa login, buka forum K-1", async () => {
    await acc.openCourse(id.k1);
  });
  await test.step("Diarahkan ke halaman login dan tidak ada data forum", async () => {
    await expect(args.page).toHaveURL(/\/accounts\/login\//);
    expect(await acc.totalDiskusi()).toBeNull();
  });
}

export async function runTC19N(args: { page: Page; ctx?: SuiteContext }) {
  const acc = new InstrukturMonitoringForumAccessPage(args.page);
  await test.step("I-1 membuka tab Forum Tanya Jawab dengan course_id berisi payload SQL injection", async () => {
    const resp = await acc.open("tab=diskusi&course_id=' OR '1'='1");
    expect(resp?.status() ?? 0, "tidak boleh Server Error").toBeLessThan(500);
    expect(await acc.totalDiskusi(), "tidak ada data forum").toBeNull();
    const body = await acc.bodyText();
    expect(body).not.toMatch(SERVER_ERROR_RE);
    for (const text of K7_ONLY_TEXTS) expect(body.toLowerCase()).not.toContain(text);
  });
}

export async function runTC20N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const pom = new InstrukturMonitoringForumPage(page);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  const payload = "<script>alert(1)</script>";
  let dialogSeen = false;
  page.on("dialog", async (dialog) => {
    dialogSeen = true;
    await dialog.dismiss();
  });
  await test.step("I-1 membuka tab Forum Tanya Jawab dan mengetik payload XSS di kolom cari Pelatihan", async () => {
    await pom.visit();
    await pom.typeCourse(payload);
  });
  await test.step("Tidak ada dialog alert, daftar kosong, payload tidak menjadi elemen script, bukan 500", async () => {
    expect(await pom.courseOptionNames(), "tidak ada kursus yang cocok").toEqual([]);
    await expect(pom.courseNoResult).toBeVisible();
    expect(dialogSeen, "alert(1) tidak boleh dieksekusi").toBe(false);
    await expect(page.locator("main script").filter({ hasText: "alert(1)" })).toHaveCount(0);
    expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

// =============================================================================================
// EDGE CASE
// =============================================================================================
export async function runTC21E(args: { page: Page; ctx?: SuiteContext }) {
  const acc = new InstrukturMonitoringForumAccessPage(args.page);
  for (const value of ["abc", "00000000-0000-0000-0000-000000000000"]) {
    await test.step(`I-1 membuka tab Forum Tanya Jawab dengan course_id=${value}`, async () => {
      const resp = await acc.open(`tab=diskusi&course_id=${value}`);
      await expectDenied(resp, args.page, acc, `course_id=${value}`);
    });
  }
}

// K-6 (kelompok Semua, pengajar Nasional) — KEP-012.
export async function runTC22E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("I-1 (SD) melihat K-6 di daftar dan forumnya terbuka", async () => {
    expect(await courseIdsOf(page)).toContain(id.k6);
    const resp = await acc.openCourse(id.k6);
    expect(resp?.status()).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(id.k6);
  });
  for (const role of [ACCOUNT.I4, ACCOUNT.I6]) {
    await test.step(`${role} melihat K-6 di daftar dan forumnya terbuka`, async () => {
      expect(await courseIdsAs(page, role)).toContain(id.k6);
      await expectCourseOpensAs(page, role, id.k6);
    });
  }
  for (const role of [ACCOUNT.I2, ACCOUNT.I3]) {
    await test.step(`${role} tidak melihat K-6 (tingkat tidak cocok)`, async () => {
      expect(await courseIdsAs(page, role)).not.toContain(id.k6);
    });
  }
  await test.step("I-2 membuka K-6 lewat URL ditolak", async () => {
    await expectCourseDeniedAs(page, ACCOUNT.I2, id.k6);
  });
}

// K-5 (SD + SMP, pengajar Nasional): cukup salah satu jenjang cocok — KEP-016.
export async function runTC23E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  await test.step("I-1 (SD) melihat K-5 di daftar", async () => {
    expect(await courseIdsOf(page)).toContain(id.k5);
  });
  await test.step("I-4 (SMP) melihat K-5 di daftar dan forumnya terbuka", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I4)).toContain(id.k5);
    await expectCourseOpensAs(page, ACCOUNT.I4, id.k5);
  });
  await test.step("I-2 (Provinsi + SD) tidak melihat K-5 (tingkat tidak cocok)", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I2)).not.toContain(id.k5);
  });
  await test.step("I-6 (Nasional + TK-PAUD) tidak melihat K-5 (jenjang tidak cocok)", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I6)).not.toContain(id.k5);
  });
}

export async function runTC24E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const pom = new InstrukturMonitoringForumPage(page);
  await test.step("I-1 membuka tab Forum Tanya Jawab dan mengetik nama kursus di luar mapping (K-2)", async () => {
    await pom.visit();
    await pom.typeCourse("17 Des 2026");
    expect(await pom.courseOptionNames(), "tidak ada opsi kursus").toEqual([]);
    await expect(pom.courseNoResult).toBeVisible();
  });
  await test.step("Mengetik \"SMP\": K-3 (di luar mapping) tidak muncul", async () => {
    await pom.typeCourse("SMP");
    expect(await pom.courseOptionNames()).not.toContain(K3_COURSE_NAME);
  });
  await test.step("Mengetik nama kursus K-1 memunculkan opsinya (kontrol)", async () => {
    await pom.typeCourse("14Des 2026 5");
    expect(await pom.courseOptionNames()).toContain(K1_COURSE_NAME);
  });
}

// Admin removes Provinsi from K-1; I-2 must lose K-1 immediately (but keep K-2). Always restores the mapping.
export async function runTC25E(args: { page: Page; ctx?: SuiteContext }) {
  test.slow();
  const { page } = args;
  const id = loadIds(args.ctx);
  const edit = new AdminCourseMappingEditPage(page);
  await test.step("I-2: K-1 ada di dropdown Forum sebelum perubahan", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I2)).toContain(id.k1);
  });
  await test.step("Admin: ubah Instruktur Pengajar K-1 menjadi Nasional saja", async () => {
    await edit.visit(id.k1);
    await edit.form.setPengajar(["nasional"]);
    const resp = await edit.form.submit();
    expect(resp.status()).toBeLessThan(400);
  });
  try {
    await test.step("I-2 tidak lagi melihat K-1 di daftar (K-2 tetap ada) dan URL langsung ditolak", async () => {
      const ids = await courseIdsAs(page, ACCOUNT.I2);
      expect(ids).not.toContain(id.k1);
      expect(ids).toContain(id.k2);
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
  await test.step("I-2 melihat K-1 lagi dan forumnya terbuka setelah dikembalikan", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I2)).toContain(id.k1);
    await expectCourseOpensAs(page, ACCOUNT.I2, id.k1);
  });
}

// Admin changes Jenjang Mengajar of I-1 (SD → SMP) and always restores it.
export async function runTC26E(args: { page: Page; ctx?: SuiteContext }) {
  test.slow();
  const { page } = args;
  const id = loadIds(args.ctx);
  const email = credentials.instruktur_i1.email;
  const users = new UsersListPage(page);
  const edit = new UserEditFormPage(page);
  let editUrl = "";
  let original = "";
  await test.step("I-1: K-1 ada di dropdown Forum sebelum perubahan", async () => {
    expect(await courseIdsAs(page, ACCOUNT.I1)).toContain(id.k1);
  });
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
    await test.step("I-1 membuka forum K-1 lewat URL ditolak", async () => {
      await expectCourseDeniedAs(page, ACCOUNT.I1, id.k1);
    });
  } finally {
    await test.step("Admin: kembalikan Jenjang Mengajar I-1 ke SD", async () => {
      await edit.visit(editUrl);
      await edit.selectJenjang(original || "SD");
      expect((await edit.save()).status(), "restore must be accepted").toBeLessThan(400);
    });
  }
  await test.step("I-1 melihat K-1 lagi dan K-3 hilang setelah dikembalikan", async () => {
    const ids = await courseIdsAs(page, ACCOUNT.I1);
    expect(ids).toContain(id.k1);
    expect(ids).not.toContain(id.k3);
  });
}

export async function runTC27E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const id = loadIds(args.ctx);
  const pom = new InstrukturMonitoringForumPage(page);
  const acc = new InstrukturMonitoringForumAccessPage(page);
  await test.step("I-1 membuka forum K-1 (course_id terpilih)", async () => {
    const resp = await acc.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
    expect(await acc.selectedCourseValue()).toBe(id.k1);
    await expect(pom.clearCourseButton).toBeVisible();
  });
  await test.step("Klik Reset pilih pelatihan: pesan petunjuk tampil dan data forum hilang", async () => {
    await pom.clearCourseButton.click();
    await expect(pom.emptyHint).toBeVisible();
    expect(await acc.selectedCourseValue()).toBe("");
    expect(await acc.totalDiskusi()).toBeNull();
  });
}

export async function runTC28E(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const acc = new InstrukturMonitoringForumAccessPage(args.page);
  await test.step("I-1 membuka forum K-1 (kursus tanpa diskusi)", async () => {
    const resp = await acc.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
  });
  await test.step("Total Diskusi 0, tiap materi kosong, tidak ada error", async () => {
    expect(await acc.totalDiskusi()).toBe(0);
    const counts = await acc.materiCounts();
    expect(counts.length).toBeGreaterThan(0);
    expect(counts.every((c) => c === 0)).toBe(true);
    await expect(acc.noDiscussionText).toHaveCount(counts.length);
    expect(await acc.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}
