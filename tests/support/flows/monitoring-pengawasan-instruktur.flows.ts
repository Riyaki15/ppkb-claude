// PURE MODULE — no test() registration. Safe to import from specs and suites.
import fs from "node:fs";
import path from "node:path";
import type { BrowserContext, Page, Response } from "@playwright/test";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, type Role } from "../helpers/auth-state";
import type { Pengajar } from "../helpers/course-mapping-form";
import { InstrukturMonitoringPengawasanPage } from "../pages/instruktur/monitoring/InstrukturMonitoringPengawasanPage";
import { MonitoringPengawasanPage } from "../pages/fasilitator/monitoring/MonitoringPengawasanPage";
import { UsersListPage } from "../pages/moderation/users/UsersListPage";
import { UserEditFormPage } from "../pages/moderation/users/[userId]/edit/UserEditFormPage";
import { AdminCourseMappingEditPage } from "../pages/moderation/all-courses/[courseId]/edit/AdminCourseMappingEditPage";

const TEST_NAME = "0010-monitoring-pengawasan-instruktur-test";
// Courses K-3/K-5/K-6 are created (find-or-create) by test 0008; this test only reads their ids.
const COURSE_FIXTURE_FILE = path.resolve(__dirname, "../../../results/tests/0008-monitoring-progres-instruktur-test/fixtures.json");

// ---------------------------------------------------------------------------------------------
// Test data (see Pre-Condition in test-report.md)
// ---------------------------------------------------------------------------------------------
const K1_ID = "7617f391-0c3c-4093-9fd9-36324345967d"; // DASMEN + SD, pengajar Nasional + Provinsi (set by 0008 ensureFixtures)
const K2_ID = "83e4aa2f-cfdb-46d6-9c10-d0048e2adffa"; // DASMEN + SD, pengajar Provinsi + Kabupaten
const K4_ID = "05345ed7-07fb-4c1c-a754-90b0c6b7fa88"; // legacy course without any Instruktur Pengajar (KEP-011)
const K1_PENGAJAR: Pengajar[] = ["nasional", "provinsi"];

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
// Ticket 0016C1: JENJANG sits right after NO. AKUN.
const EXPECTED_HEADERS = ["PESERTA", "NO. AKUN", "JENJANG", "MULAI", "STATUS", "KELUAR LAYAR", "PINDAH TAB", "DIBLOKIR", "AKSI"];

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

async function courseIdsAs(page: Page, role: Role): Promise<string[]> {
  const other = await openAs(page, role);
  try {
    const pengawasan = new InstrukturMonitoringPengawasanPage(other.page);
    const resp = await pengawasan.open();
    expect(resp?.status(), `Pengawasan ${role} harus bisa dibuka`).toBe(200);
    return (await pengawasan.courseOptions()).map((o) => o.value);
  } finally {
    await other.context.close();
  }
}

function expectCourses(ids: string[], include: string[], exclude: string[]) {
  for (const id of include) expect(ids, `pelatihan ${id} harus ada di dropdown`).toContain(id);
  for (const id of exclude) expect(ids, `pelatihan ${id} tidak boleh ada di dropdown`).not.toContain(id);
}

// KEP-014: a denial is 401/403/404 or a redirect away from the requested URL; never a 5xx, never participant data.
async function expectDenied(resp: Response | null, page: Page, pengawasan: InstrukturMonitoringPengawasanPage, marker: string) {
  const status = resp?.status() ?? 0;
  expect(status, "denied access must never be a 5xx").toBeLessThan(500);
  const denied = DENY_STATUS.includes(status);
  const redirectedAway = !page.url().includes(marker);
  expect(denied || redirectedAway, `expected 401/403/404 or redirect away, got ${status} at ${page.url()}`).toBe(true);
  expect(await pengawasan.rowCount(), "no participant rows may be rendered").toBe(0);
  expect(await pengawasan.bodyText()).not.toMatch(SERVER_ERROR_RE);
}

// =============================================================================================
// POSITIVE
// =============================================================================================
export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  await test.step("Login sebagai I-1 dan buka menu Monitoring", async () => {
    const resp = await pengawasan.openMonitoringHome();
    expect(resp?.status(), "Monitoring Instruktur harus bisa dibuka").toBe(200);
    await shot(page, "01", "monitoring-home");
  });
  await test.step("Tab Pengawasan tampil di deretan tab Monitoring", async () => {
    await expect(pengawasan.tabNav.getByRole("link", { name: "Pengawasan" })).toBeVisible();
  });
  await test.step("Klik tab Pengawasan", async () => {
    await pengawasan.clickPengawasanTab();
    expect(page.url()).toContain("tab=pengawasan");
  });
  await test.step("Dropdown Pelatihan, dropdown Kuis, dan pesan pilih pelatihan tampil", async () => {
    // The "Cari peserta" box only renders after a course is chosen (verified on staging 2026-12-17), so it is not asserted here.
    await expect(pengawasan.courseSelect).toBeAttached();
    await expect(pengawasan.quizSelect).toBeAttached();
    await expect(pengawasan.selectCoursePrompt).toBeVisible();
    await expect(pengawasan.searchInput).toHaveCount(0);
    expect(await pengawasan.bodyText()).not.toMatch(SERVER_ERROR_RE);
    await shot(page, "02", "tab-pengawasan");
  });
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  let ids: string[] = [];
  await test.step("Buka tab Pengawasan sebagai I-1 (Nasional, SD) dan baca dropdown Pelatihan", async () => {
    const resp = await pengawasan.open();
    expect(resp?.status()).toBe(200);
    ids = (await pengawasan.courseOptions()).map((o) => o.value);
    await shot(args.page, "01", "i1-tab-pengawasan");
  });
  await test.step("K-1, K-5, K-6 ada; K-2, K-3, K-4 tidak ada", async () => {
    expectCourses(ids, [id.k1, id.k5, id.k6], [id.k2, id.k3, id.k4]);
  });
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  let ids: string[] = [];
  await test.step("Buka tab Pengawasan sebagai I-2 (Provinsi, SD) dan baca dropdown Pelatihan", async () => {
    const resp = await pengawasan.open();
    expect(resp?.status()).toBe(200);
    ids = (await pengawasan.courseOptions()).map((o) => o.value);
    await shot(args.page, "01", "i2-tab-pengawasan");
  });
  await test.step("K-1 dan K-2 ada; K-3, K-4, K-5, K-6 tidak ada", async () => {
    expectCourses(ids, [id.k1, id.k2], [id.k3, id.k4, id.k5, id.k6]);
  });
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  let ids: string[] = [];
  await test.step("Buka tab Pengawasan sebagai I-3 (Kabupaten, SD) dan baca dropdown Pelatihan", async () => {
    const resp = await pengawasan.open();
    expect(resp?.status()).toBe(200);
    ids = (await pengawasan.courseOptions()).map((o) => o.value);
    await shot(args.page, "01", "i3-tab-pengawasan");
  });
  await test.step("K-2 ada; K-1, K-3, K-4, K-5, K-6 tidak ada", async () => {
    expectCourses(ids, [id.k2], [id.k1, id.k3, id.k4, id.k5, id.k6]);
  });
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  let ids: string[] = [];
  await test.step("Buka tab Pengawasan sebagai I-4 (Nasional, SMP) dan baca dropdown Pelatihan", async () => {
    const resp = await pengawasan.open();
    expect(resp?.status()).toBe(200);
    ids = (await pengawasan.courseOptions()).map((o) => o.value);
    await shot(args.page, "01", "i4-tab-pengawasan");
  });
  await test.step("K-3, K-5, K-6 ada; K-1, K-2, K-4 tidak ada (jenjang SD tersaring)", async () => {
    expectCourses(ids, [id.k3, id.k5, id.k6], [id.k1, id.k2, id.k4]);
  });
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  let options: { value: string; text: string }[] = [];
  await test.step("Buka tab Pengawasan sebagai I-6 (Nasional, TK-PAUD) dan baca dropdown Pelatihan", async () => {
    const resp = await pengawasan.open();
    expect(resp?.status()).toBe(200);
    options = await pengawasan.courseOptions();
    await shot(args.page, "01", "i6-tab-pengawasan");
  });
  await test.step("K-6 (Semua) dan kursus TK-PAUD ada; K-1, K-2, K-3, K-4, K-5 tidak ada", async () => {
    const ids = options.map((o) => o.value);
    expectCourses(ids, [id.k6], [id.k1, id.k2, id.k3, id.k4, id.k5]);
    expect(options.some((o) => /PAUD/i.test(o.text)), "minimal satu kursus TK-PAUD").toBe(true);
  });
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  await test.step("Buka tab Pengawasan sebagai I-1 dan pilih K-1 di dropdown Pelatihan", async () => {
    const resp = await pengawasan.open();
    expect(resp?.status()).toBe(200);
    await pengawasan.selectCourse(id.k1);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    await shot(page, "01", "i1-k1-tabel-pengawasan");
  });
  await test.step("Header tabel lengkap", async () => {
    expect(await pengawasan.headers()).toEqual(EXPECTED_HEADERS);
  });
  await test.step("Minimal satu baris peserta dengan tombol Lihat Aktivitas", async () => {
    expect(await pengawasan.rowCount()).toBeGreaterThan(0);
    await expect(pengawasan.attemptButtons.first()).toBeVisible();
    expect(await pengawasan.attemptButtons.count()).toBe(await pengawasan.rowCount());
  });
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  const admin = await openAs(page, "admin");
  try {
    const adminPage = new MonitoringPengawasanPage(admin.page);
    await test.step("Admin: buka Pengawasan K-1 dan catat header, peserta, status, opsi Kuis", async () => {
      const resp = await adminPage.openCourse(id.k1);
      expect(resp?.status()).toBe(200);
      await expect(adminPage.bodyRows.first()).toBeVisible();
    });
    await test.step("I-1: buka Pengawasan K-1", async () => {
      const resp = await pengawasan.openCourse(id.k1);
      expect(resp?.status()).toBe(200);
      await expect(pengawasan.bodyRows.first()).toBeVisible();
      await shot(page, "01", "i1-k1-sama-dengan-admin");
    });
    await test.step("Header, jumlah baris, peserta + status, dan opsi Kuis identik dengan Admin", async () => {
      expect(await pengawasan.headers()).toEqual(await adminPage.headers());
      const key = (r: { name: string; email: string; noAkun: string; jenjang: string; status: string }) => `${r.name}|${r.email}|${r.noAkun}|${r.jenjang}|${r.status}`;
      const instrukturRows = (await pengawasan.rows()).map(key).sort();
      const adminRows = (await adminPage.rows()).map(key).sort();
      expect(instrukturRows.length).toBe(adminRows.length);
      expect(instrukturRows).toEqual(adminRows);
      expect(await pengawasan.quizOptionTexts()).toEqual(await adminPage.quizOptionTexts());
    });
    await test.step("Label filter memuat Pelatihan, Kuis, dan Cari peserta pada kedua role", async () => {
      // Wording differs slightly (Admin: "Pilih Pelatihan"/"Pilih Kuis"; Instruktur: "Pelatihan"/"Kuis"): compare by keyword.
      for (const labels of [await pengawasan.labelTexts(), await adminPage.labelTexts()]) {
        for (const keyword of [/Pelatihan/i, /Kuis/i, /Cari peserta/i]) {
          expect(labels.some((l) => keyword.test(l)), `label ${keyword} harus ada di ${labels.join(" / ")}`).toBe(true);
        }
      }
    });
  } finally {
    await admin.context.close();
  }
}

export async function runTC09P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  let total = 0;
  let term = "";
  await test.step("Buka Pengawasan K-1 sebagai I-1 dan catat jumlah peserta", async () => {
    const resp = await pengawasan.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    const rows = await pengawasan.rows();
    total = rows.length;
    term = rows[0].email;
    expect(total, "K-1 perlu lebih dari satu peserta agar pencarian bisa diverifikasi").toBeGreaterThan(1);
  });
  await test.step("Cari peserta dengan email salah satu peserta", async () => {
    await pengawasan.search(term);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    await shot(page, "01", "i1-k1-hasil-cari");
  });
  await test.step("Hanya baris yang cocok tampil", async () => {
    const rows = await pengawasan.rows();
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.length).toBeLessThan(total);
    for (const r of rows) expect(r.text).toContain(term);
  });
}

export async function runTC10P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  let identity = { name: "", email: "" };
  let instrukturTimeline = "";
  await test.step("Buka Pengawasan K-1 sebagai I-1 dan klik Lihat Aktivitas pada baris pertama", async () => {
    const resp = await pengawasan.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    const first = (await pengawasan.rows())[0];
    identity = { name: first.name, email: first.email };
    await pengawasan.openFirstAttempt();
    instrukturTimeline = await pengawasan.timelineText();
    await shot(page, "01", "i1-lihat-aktivitas");
  });
  await test.step("Rincian aktivitas memuat nama peserta, penghitung, dan kejadian", async () => {
    expect(instrukturTimeline).toContain(`Aktivitas ${identity.name}`);
    expect(instrukturTimeline).toMatch(/Keluar layar penuh: \d+/);
    expect(instrukturTimeline).toMatch(/Pindah tab\/jendela: \d+/);
    expect(instrukturTimeline).toMatch(/Aksi diblokir: \d+/);
    expect(instrukturTimeline).toContain("Mulai mengerjakan");
  });
  await test.step("Isi rincian sama dengan yang dilihat Admin untuk peserta yang sama", async () => {
    const admin = await openAs(page, "admin");
    try {
      const adminPage = new MonitoringPengawasanPage(admin.page);
      const resp = await adminPage.openCourse(id.k1);
      expect(resp?.status()).toBe(200);
      await expect(adminPage.bodyRows.first()).toBeVisible();
      const index = (await adminPage.rows()).findIndex((r) => r.email === identity.email && r.name === identity.name);
      expect(index, "peserta yang sama harus ada di tabel Admin").toBeGreaterThanOrEqual(0);
      await adminPage.openAttemptAt(index);
      expect(await adminPage.timelineText()).toBe(instrukturTimeline);
    } finally {
      await admin.context.close();
    }
  });
}

// =============================================================================================
// NEGATIVE
// =============================================================================================
export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  await test.step("Login sebagai I-5 (tanpa Tingkat) dan buka menu Monitoring", async () => {
    const resp = await pengawasan.openMonitoringHome();
    expect(resp?.status()).toBe(200);
  });
  await test.step("Tab Pengawasan tetap tampil (KEP-018)", async () => {
    await expect(pengawasan.tabNav.getByRole("link", { name: "Pengawasan" })).toBeVisible();
    await pengawasan.clickPengawasanTab();
  });
  await test.step("Dropdown Pelatihan tidak berisi pelatihan dan tidak ada data peserta", async () => {
    expect(await pengawasan.courseOptions()).toEqual([]);
    await expect(pengawasan.selectCoursePrompt).toBeVisible();
    expect(await pengawasan.rowCount()).toBe(0);
    expect(await pengawasan.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  await test.step("I-1 (Nasional) membuka K-2 (Provinsi + Kabupaten) lewat URL", async () => {
    const resp = await pengawasan.openCourse(id.k2);
    await expectDenied(resp, args.page, pengawasan, `course_id=${id.k2}`);
  });
}

export async function runTC13N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  await test.step("I-4 (SMP) membuka K-1 (SD) lewat URL", async () => {
    const resp = await pengawasan.openCourse(id.k1);
    await expectDenied(resp, args.page, pengawasan, `course_id=${id.k1}`);
  });
}

export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  await test.step("I-1 membuka K-4 (tanpa Instruktur Pengajar) lewat URL", async () => {
    const resp = await pengawasan.openCourse(id.k4);
    await expectDenied(resp, args.page, pengawasan, `course_id=${id.k4}`);
  });
}

export async function runTC15N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  await test.step("I-5 (tanpa Tingkat) membuka K-1 lewat URL", async () => {
    const resp = await pengawasan.openCourse(id.k1);
    await expectDenied(resp, args.page, pengawasan, `course_id=${id.k1}`);
  });
}

export async function runTC16N(args: { page: Page; ctx?: SuiteContext }) {
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  await test.step("Peserta membuka /instruktur/monitoring/?tab=pengawasan", async () => {
    const resp = await pengawasan.open();
    await expectDenied(resp, args.page, pengawasan, "/instruktur/monitoring/");
    await expect(pengawasan.pengawasanTab).toHaveCount(0);
  });
}

export async function runTC17N(args: { page: Page; ctx?: SuiteContext }) {
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  await test.step("Tanpa login, buka /instruktur/monitoring/?tab=pengawasan", async () => {
    await pengawasan.open();
  });
  await test.step("Diarahkan ke halaman login dan tidak ada data pengawasan", async () => {
    await expect(args.page).toHaveURL(/\/accounts\/login\//);
    expect(await pengawasan.rowCount()).toBe(0);
  });
}

export async function runTC18N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const admin = new MonitoringPengawasanPage(page);
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  await test.step("I-1 membuka tab Pengawasan versi Admin (/fasilitator/monitoring/) untuk K-2", async () => {
    const resp = await admin.openCourse(id.k2);
    await expectDenied(resp, page, pengawasan, "/fasilitator/monitoring/");
  });
}

export async function runTC19N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  let eventsPath = "";
  await test.step("I-1: buka Pengawasan K-1 dan catat URL data Lihat Aktivitas", async () => {
    const resp = await pengawasan.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    eventsPath = await pengawasan.firstAttemptEventsPath();
    expect(eventsPath).toContain(`/${id.k1}/attempt/`);
    const ok = await page.request.get(eventsPath);
    expect(ok.status(), "I-1 yang berhak harus bisa membaca data aktivitas").toBe(200);
  });
  for (const role of [ACCOUNT.I4, ACCOUNT.I5]) {
    await test.step(`${role}: panggil URL data yang sama dengan sesinya sendiri`, async () => {
      const other = await openAs(page, role);
      try {
        const resp = await other.context.request.get(eventsPath, { maxRedirects: 0 });
        const status = resp.status();
        expect(status, "penolakan tidak boleh 5xx").toBeLessThan(500);
        expect(DENY_STATUS.includes(status) || (status >= 300 && status < 400), `status ${status} harus 401/403/404 atau redirect`).toBe(true);
        const body = await resp.text();
        expect(body).not.toContain("supervision-timeline");
        expect(body).not.toContain("Mulai mengerjakan");
      } finally {
        await other.context.close();
      }
    });
  }
}

export async function runTC20N(args: { page: Page; ctx?: SuiteContext }) {
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  await test.step("I-1 membuka Pengawasan dengan course_id berisi payload SQL injection", async () => {
    const resp = await pengawasan.open("tab=pengawasan&course_id=' OR '1'='1");
    const status = resp?.status() ?? 0;
    expect(status, "tidak boleh Server Error").toBeLessThan(500);
    expect(await pengawasan.rowCount(), "tidak ada data peserta").toBe(0);
    expect(await pengawasan.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

export async function runTC21N(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  const payload = "<script>alert(1)</script>";
  let dialogSeen = false;
  page.on("dialog", async (dialog) => {
    dialogSeen = true;
    await dialog.dismiss();
  });
  await test.step("Buka Pengawasan K-1 sebagai I-1 dan cari dengan payload XSS", async () => {
    const resp = await pengawasan.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
    await pengawasan.search(payload);
    await page.waitForLoadState("domcontentloaded");
  });
  await test.step("Tidak ada dialog alert, payload tidak menjadi elemen script, bukan 500", async () => {
    expect(dialogSeen, "alert(1) tidak boleh dieksekusi").toBe(false);
    await expect(page.locator("main script").filter({ hasText: "alert(1)" })).toHaveCount(0);
    expect(await pengawasan.bodyText()).not.toMatch(SERVER_ERROR_RE);
    expect(await pengawasan.rowCount()).toBe(0);
  });
}

// =============================================================================================
// EDGE CASE
// =============================================================================================
// K-6 (jenjang Semua, pengajar Nasional) — pola KEP-012.
export async function runTC22E(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  await test.step("I-1 (SD) melihat K-6", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I1)).toContain(id.k6);
  });
  await test.step("I-4 (SMP) melihat K-6", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I4)).toContain(id.k6);
  });
  await test.step("I-3 (Kabupaten) tidak melihat K-6 karena tingkat tidak cocok", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I3)).not.toContain(id.k6);
  });
}

// K-5 (SD + SMP, pengajar Nasional): cukup salah satu jenjang cocok.
export async function runTC23E(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  await test.step("I-1 (SD) melihat K-5", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I1)).toContain(id.k5);
  });
  await test.step("I-4 (SMP) melihat K-5", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I4)).toContain(id.k5);
  });
  await test.step("I-6 (TK-PAUD) tidak melihat K-5", async () => {
    expect(await courseIdsAs(args.page, ACCOUNT.I6)).not.toContain(id.k5);
  });
}

export async function runTC24E(args: { page: Page; ctx?: SuiteContext }) {
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  for (const value of ["00000000-0000-0000-0000-000000000000", "abc"]) {
    await test.step(`I-1 membuka Pengawasan dengan course_id=${value}`, async () => {
      const resp = await pengawasan.open(`tab=pengawasan&course_id=${value}`);
      expect(resp?.status() ?? 0, "tidak boleh Server Error").toBeLessThan(500);
      expect(await pengawasan.rowCount(), "tidak ada data peserta").toBe(0);
      expect(await pengawasan.bodyText()).not.toMatch(SERVER_ERROR_RE);
    });
  }
}

// Admin removes Nasional from K-1; I-1 must lose K-1 immediately. Always restores the mapping.
export async function runTC25E(args: { page: Page; ctx?: SuiteContext }) {
  test.slow();
  const id = loadIds(args.ctx);
  const { page } = args;
  const edit = new AdminCourseMappingEditPage(page);
  await test.step("Admin: ubah Instruktur Pengajar K-1 menjadi Provinsi saja", async () => {
    await edit.visit(id.k1);
    await edit.form.setPengajar(["provinsi"]);
    const resp = await edit.form.submit();
    expect(resp.status()).toBeLessThan(400);
  });
  try {
    await test.step("I-1 tidak lagi melihat K-1 di dropdown dan URL langsung ditolak", async () => {
      expect(await courseIdsAs(page, ACCOUNT.I1)).not.toContain(id.k1);
      const other = await openAs(page, ACCOUNT.I1);
      try {
        const pengawasan = new InstrukturMonitoringPengawasanPage(other.page);
        const resp = await pengawasan.openCourse(id.k1);
        await expectDenied(resp, other.page, pengawasan, `course_id=${id.k1}`);
      } finally {
        await other.context.close();
      }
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

export async function runTC26E(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const admin = new MonitoringPengawasanPage(args.page);
  await test.step("Admin membuka tab Pengawasan: dropdown memuat K-1 sampai K-6", async () => {
    const resp = await admin.open();
    expect(resp?.status()).toBe(200);
    const ids = (await admin.courseOptions()).map((o) => o.value);
    expectCourses(ids, [id.k1, id.k2, id.k3, id.k4, id.k5, id.k6], []);
  });
  await test.step("Admin membuka K-1 dan K-2 bergantian tanpa penolakan", async () => {
    for (const courseId of [id.k1, id.k2]) {
      const resp = await admin.openCourse(courseId);
      expect(resp?.status()).toBe(200);
      await expect(admin.courseSelect).toHaveValue(courseId);
    }
  });
  await test.step("Tabel K-1 tampil dengan peserta", async () => {
    await admin.openCourse(id.k1);
    await expect(admin.bodyRows.first()).toBeVisible();
  });
}

export async function runTC27E(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const pengawasan = new InstrukturMonitoringPengawasanPage(args.page);
  await test.step("Buka Pengawasan K-1 sebagai I-1 dan cari teks acak", async () => {
    const resp = await pengawasan.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
    await pengawasan.search("zzqqxx-tidak-ada");
  });
  await test.step("Tidak ada baris dan pesan data kosong tampil", async () => {
    expect(await pengawasan.rowCount()).toBe(0);
    await expect(pengawasan.emptySearchMessage).toBeVisible();
    expect(await pengawasan.bodyText()).not.toMatch(SERVER_ERROR_RE);
  });
}

// =============================================================================================
// Ticket 0016C1 — kolom Jenjang setelah No. Akun di tabel tab Pengawasan (Admin, Instruktur, Fasilitator)
// =============================================================================================
const FASIL_COURSE_RE = /^Kursus Baru Fasil 5$/; // Fasilitator-owned course with participants (24 rows)
const MIXED_COURSE_RE = /^Pretest PPKB PAI$/; // Admin: participants SD, SMP, and TK-PAUD, several pages
const MULTI_PAGE_COURSE_RE = /^Pretest PPKB PAI$/;

function expectJenjangAfterNoAkun(headers: string[]) {
  expect(headers).toEqual(EXPECTED_HEADERS);
  expect(headers.indexOf("JENJANG"), "JENJANG tepat setelah NO. AKUN").toBe(headers.indexOf("NO. AKUN") + 1);
}

async function courseIdByText(options: { value: string; text: string }[], re: RegExp): Promise<string> {
  const hit = options.find((o) => re.test(o.text));
  if (!hit) throw new Error(`Pelatihan ${re} tidak ada di dropdown: ${options.map((o) => o.text).join(", ")}`);
  return hit.value;
}

export async function runTC28P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  await test.step("Buka Pengawasan K-1 sebagai I-1", async () => {
    const resp = await pengawasan.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    await shot(page, "28", "i1-kolom-jenjang");
  });
  await test.step("JENJANG tepat setelah NO. AKUN dan sebelum MULAI (9 header)", async () => {
    expectJenjangAfterNoAkun(await pengawasan.headers());
  });
}

export async function runTC29P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const admin = new MonitoringPengawasanPage(page);
  await test.step("Buka Pengawasan K-1 sebagai Admin", async () => {
    const resp = await admin.openCourse(id.k1);
    expect(resp?.status()).toBe(200);
    await expect(admin.bodyRows.first()).toBeVisible();
    await shot(page, "29", "admin-kolom-jenjang");
  });
  await test.step("JENJANG tepat setelah NO. AKUN dan sebelum MULAI (9 header)", async () => {
    expectJenjangAfterNoAkun(await admin.headers());
  });
}

export async function runTC30P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const fasil = new MonitoringPengawasanPage(page);
  await test.step("Buka Pengawasan sebagai Fasilitator dan pilih Kursus Baru Fasil 5", async () => {
    const resp = await fasil.open();
    expect(resp?.status()).toBe(200);
    const courseId = await courseIdByText(await fasil.courseOptions(), FASIL_COURSE_RE);
    expect((await fasil.openCourse(courseId))?.status()).toBe(200);
    await expect(fasil.bodyRows.first()).toBeVisible();
    await shot(page, "30", "fasilitator-kolom-jenjang");
  });
  await test.step("JENJANG tepat setelah NO. AKUN dan sebelum MULAI (9 header)", async () => {
    expectJenjangAfterNoAkun(await fasil.headers());
    for (const r of await fasil.rows()) expect(r.jenjang, "sel Jenjang tidak boleh kosong").not.toBe("");
  });
}

export async function runTC31P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  const byEmail = new Map<string, string>();
  await test.step("I-1: catat peserta K-1 beserta nilai kolom JENJANG", async () => {
    expect((await pengawasan.openCourse(id.k1))?.status()).toBe(200);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    for (const r of await pengawasan.rows()) byEmail.set(r.email, r.jenjang);
    expect(byEmail.size).toBeGreaterThan(0);
  });
  const admin = await openAs(page, "admin");
  try {
    await test.step("Admin: bandingkan dengan jenjang di profil tiap peserta", async () => {
      for (const [email, jenjang] of byEmail) {
        const list = new UsersListPage(admin.page);
        await list.visit();
        await list.search(email);
        await list.openEditFor(email);
        const edit = new UserEditFormPage(admin.page);
        const profile = (await edit.currentJenjangLabel()).trim();
        // An unset profile value (placeholder option) must show as "-" in the table (0016C1 Goal 4).
        const expected = !profile || /^-+$|pilih/i.test(profile) ? "-" : profile;
        expect(jenjang, `Jenjang ${email}`).toBe(expected);
      }
    });
  } finally {
    await admin.context.close();
  }
}

export async function runTC32P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  let term = "";
  await test.step("Buka Pengawasan K-1 sebagai I-1 dan ambil email satu peserta", async () => {
    expect((await pengawasan.openCourse(id.k1))?.status()).toBe(200);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    term = (await pengawasan.rows())[0].email;
  });
  await test.step("Cari peserta dengan email itu", async () => {
    await pengawasan.search(term);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    await shot(page, "32", "cari-dengan-jenjang");
  });
  await test.step("Hanya baris cocok tampil, header dan sel Jenjang tetap ada", async () => {
    expectJenjangAfterNoAkun(await pengawasan.headers());
    const rows = await pengawasan.rows();
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.text).toContain(term);
      expect(r.jenjang).not.toBe("");
    }
  });
}

export async function runTC33P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const admin = new MonitoringPengawasanPage(page);
  let firstPage: string[] = [];
  await test.step("Admin: buka Pengawasan kursus berhalaman banyak, catat halaman 1", async () => {
    expect((await admin.open())?.status()).toBe(200);
    const courseId = await courseIdByText(await admin.courseOptions(), MULTI_PAGE_COURSE_RE);
    expect((await admin.openCourse(courseId))?.status()).toBe(200);
    await expect(admin.bodyRows.first()).toBeVisible();
    expectJenjangAfterNoAkun(await admin.headers());
    firstPage = (await admin.rows()).map((r) => r.text);
    await shot(page, "33", "paginasi-halaman-1");
  });
  await test.step("Klik halaman 2", async () => {
    await admin.clickPage(2);
    await expect(admin.bodyRows.first()).toBeVisible();
    await shot(page, "33", "paginasi-halaman-2");
  });
  await test.step("Baris berbeda, header tetap 9 kolom, sel Jenjang terisi", async () => {
    expectJenjangAfterNoAkun(await admin.headers());
    const rows = await admin.rows();
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.map((r) => r.text)).not.toEqual(firstPage);
    for (const r of rows) expect(r.jenjang).not.toBe("");
  });
}

export async function runTC34P(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  await test.step("Buka Pengawasan K-1 sebagai I-1", async () => {
    expect((await pengawasan.openCourse(id.k1))?.status()).toBe(200);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
  });
  await test.step("Isi kolom lain tetap di kolom yang benar", async () => {
    const cells = await pengawasan.bodyRows.evaluateAll((trs) =>
      trs.map((tr) => Array.from(tr.querySelectorAll("td")).map((td) => (td.textContent ?? "").replace(/\s+/g, " ").trim())),
    );
    expect(cells.length).toBeGreaterThan(0);
    for (const c of cells) {
      expect(c[3], "MULAI berformat tanggal-jam").toMatch(/\d{1,2} \p{L}{3,}.*\d{1,2}:\d{2}/u);
      expect(c[4], "STATUS berisi teks").toMatch(/\p{L}/u);
      for (const i of [5, 6, 7]) expect(c[i], `kolom ${i} berisi angka`).toMatch(/^\d+$/);
    }
  });
  await test.step("Lihat Aktivitas membuka rincian peserta yang dipilih", async () => {
    await pengawasan.openFirstAttempt();
    const first = (await pengawasan.rows())[0];
    expect(await pengawasan.timelineText()).not.toBe("");
    await shot(page, "34", "lihat-aktivitas-setelah-jenjang");
    expect(first.name).not.toBe("");
  });
}

export async function runTC36E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const admin = new MonitoringPengawasanPage(page);
  await test.step("Admin: buka Pengawasan Pretest PPKB PAI", async () => {
    expect((await admin.open())?.status()).toBe(200);
    const courseId = await courseIdByText(await admin.courseOptions(), MIXED_COURSE_RE);
    expect((await admin.openCourse(courseId))?.status()).toBe(200);
    await expect(admin.bodyRows.first()).toBeVisible();
    await shot(page, "36", "kursus-campuran-jenjang");
  });
  await test.step("Nilai JENJANG bervariasi (SD, SMP, TK-PAUD)", async () => {
    const values = new Set((await admin.rows()).map((r) => r.jenjang));
    for (const j of ["SD", "SMP", "TK-PAUD"]) expect(values, `jenjang ${j} harus muncul`).toContain(j);
  });
}

export async function runTC37E(args: { page: Page; ctx?: SuiteContext }) {
  const id = loadIds(args.ctx);
  const { page } = args;
  const pengawasan = new InstrukturMonitoringPengawasanPage(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await test.step("Buka Pengawasan K-1 di viewport 375x812", async () => {
    expect((await pengawasan.openCourse(id.k1))?.status()).toBe(200);
    await expect(pengawasan.bodyRows.first()).toBeVisible();
    await shot(page, "37", "viewport-375");
  });
  await test.step("Header JENJANG terlihat dan halaman tidak overflow horizontal", async () => {
    await expect(pengawasan.headerCells.filter({ hasText: /^\s*Jenjang\s*$/i })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "halaman tidak boleh bergulir horizontal").toBeLessThanOrEqual(1);
  });
}
