// PURE MODULE — no test() registration. Safe to import from specs and suites.
// Ticket 00161Y: progres belajar vs status kelulusan vs label Quiz (Peserta + Monitoring Admin/Fasilitator/Instruktur).
import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import { authStatePath, type Role } from "../helpers/auth-state";
import { MonitoringStudentProgressPage, type StudentRow } from "../pages/fasilitator/monitoring/MonitoringStudentProgressPage";
import { InstrukturMonitoringStudentProgressPage } from "../pages/instruktur/monitoring/InstrukturMonitoringStudentProgressPage";
import { StudentProgressDetailPage } from "../pages/fasilitator/courses/[courseId]/students/[studentId]/StudentProgressDetailPage";
import { LearnCoursePage } from "../pages/learn/[courseSlug]/LearnCoursePage";
import type { SuiteContext } from "../suite-context";

const TEST_NAME = "0005-progres-kelulusan-quiz-test";
const SERVER_ERROR_RE = /OperationalError|ProgrammingError|Traceback|Server Error \(500\)|SQL syntax/i;
const XSS_PAYLOAD = "<script>alert(1)</script>";

// Data that exists on the test environment (account rakibpeserta2, checked 2026-12-15).
const P2 = "Rakib Peserta 2";
const COURSE = {
  done100: "Kursus DASMEN SD 14Des 2026", // progres 100%, Quiz 4 Tidak Lulus
  inProgress: "Kursus DASMEN SD 14Des 2026 3", // Quiz 4 sedang dikerjakan
  failed: "Kursus DASMEN SD 14Des 2026 4", // Quiz 4 + 5 Tidak Lulus, progres 83%
  passed: "Kursus DASMEN SD 14Des 2026 5", // Quiz Lulus, progres 85%
};
const SLUG = {
  inProgress: "kursus-dasmen-sd-14des-2026-3",
  failed: "kursus-dasmen-sd-14des-2026-4",
  passed: "kursus-dasmen-sd-14des-2026-5",
};
// Courses that contain a different peserta with progres 100% + Lulus (TC02-P).
const COURSES_WITH_PASSED_100 = ["Kursus DASMEN SD 14Des 2026", "Kursus DIKSUS 14 des 2026"];
// Fasilitator-owned course with students (KEP-004: Quiz not finished → "Belum Ditentukan").
const COURSE_NOT_DONE = "Kursus PPKB 4 Des 2026 lagi";
const COURSE_PAGINATED = "LMS PPKB Daring DASMEN";

export function createCtx(): SuiteContext {
  return {};
}

async function shot(page: Page, nn: string, label: string) {
  await page.screenshot({
    path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`,
    fullPage: true,
  });
}

function watchDialogs(page: Page): { opened: string[] } {
  const state = { opened: [] as string[] };
  page.on("dialog", (dialog) => {
    state.opened.push(dialog.message());
    void dialog.dismiss();
  });
  return state;
}

// Runs `fn` with a page authenticated as another role (saved session, no login).
async function asRole<T>(browser: Browser, role: Role, fn: (page: Page) => Promise<T>): Promise<T> {
  const context = await browser.newContext({ storageState: authStatePath(role), ignoreHTTPSErrors: true });
  try {
    return await fn(await context.newPage());
  } finally {
    await context.close();
  }
}

async function adminRow(page: Page, course: string, name = P2): Promise<StudentRow> {
  const monitoring = new MonitoringStudentProgressPage(page);
  await monitoring.openCourse(course);
  return monitoring.findRow(name);
}

const percent = (s: string) => Number.parseFloat(s.replace("%", "").replace(",", "."));

type Args = { page: Page; ctx?: SuiteContext; browser?: Browser };

// ───────────────────────────── Positive ─────────────────────────────

export async function runTC01P({ page }: Args) {
  const row = await test.step("Buka Monitoring → Progres Belajar Peserta, kursus dengan seluruh aktivitas selesai", async () =>
    adminRow(page, COURSE.done100));
  await test.step("Progres 100% dan Status Progres Selesai", async () => {
    expect(row.progres).toBe("100%");
    expect(row.statusProgres).toBe("Selesai");
  });
  await shot(page, "01", "progres-100-selesai");
}

export async function runTC02P({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  let found: StudentRow | undefined;
  await test.step("Cari peserta progres 100% dengan nilai memenuhi KKM", async () => {
    for (const course of COURSES_WITH_PASSED_100) {
      await monitoring.openCourse(course);
      found = (await monitoring.readRows()).find((r) => r.progres === "100%" && r.statusKelulusan === "Lulus");
      if (found) break;
    }
  });
  test.fixme(!found, "⛔ Tidak ada peserta progres 100% berstatus Lulus di kursus uji (butuh data)");
  await test.step("Status Kelulusan Lulus; Progres tetap 100%", async () => {
    expect(found!.statusKelulusan).toBe("Lulus");
    expect(found!.progres).toBe("100%");
  });
  await shot(page, "02", "progres-100-lulus");
}

export async function runTC03P({ page }: Args) {
  const learn = new LearnCoursePage(page);
  await test.step("Peserta buka kursus dengan Quiz nilai ≥ KKM", async () => learn.visit(SLUG.passed));
  await test.step("Label Quiz pada daftar materi menampilkan Lulus", async () => {
    const verdicts = await learn.sidebarVerdictTexts();
    expect(verdicts.length).toBeGreaterThan(0);
    for (const v of verdicts) expect(v).toBe("Lulus");
  });
  await shot(page, "03", "label-quiz-lulus");
}

async function expectSeparateColumns(headers: string[], expected: string[]) {
  const lower = headers.map((h) => h.toLowerCase());
  for (const h of expected) expect(lower, `Kolom "${h}" harus ada sebagai kolom terpisah`).toContain(h.toLowerCase());
}

export async function runTC04P({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  await test.step("Buka Monitoring → Progres Belajar Peserta kursus uji (Admin)", async () =>
    monitoring.openCourse(COURSE.failed));
  await test.step("Kolom Progres, Status Progres, Status Quiz, Status Kelulusan terpisah", async () => {
    await expectSeparateColumns(await monitoring.headers(), [
      "Progres",
      "Status Progres",
      "Status Quiz",
      "Status Kelulusan",
    ]);
    const row = await monitoring.findRow(P2);
    expect(row.progres).toMatch(/^\d+%$/);
    expect(row.statusQuiz).not.toBe("");
    expect(row.statusKelulusan).not.toBe("");
  });
  await shot(page, "04", "kolom-terpisah-admin");
}

// Compares a monitoring row with the student's detail page. Status Progres wording is recorded, not asserted
// (observation: table says "Berlangsung" while detail badge says "Aktif").
async function compareRowWithDetail(page: Page, monitoring: MonitoringStudentProgressPage, row: StudentRow) {
  await monitoring.openDetail(row.name);
  const detail = new StudentProgressDetailPage(page);
  await detail.waitForLoaded();
  expect(await detail.overallProgress()).toBe(row.progres);
  expect(await detail.statusQuiz()).toBe(row.statusQuiz);
  expect(await detail.statusKelulusan()).toBe(row.statusKelulusan);
  const detailStatus = await detail.statusProgres();
  if (detailStatus !== row.statusProgres) {
    test.info().annotations.push({
      type: "observation",
      description: `Status Progres tabel "${row.statusProgres}" vs detail "${detailStatus}"`,
    });
  }
}

export async function runTC05P({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  const row = await test.step("Buka Monitoring kursus uji dan catat baris peserta", async () => {
    await monitoring.openCourse(COURSE.failed);
    return monitoring.findRow(P2);
  });
  await test.step("Lihat Detail: progres, status Quiz, status kelulusan sama dengan dashboard", async () => {
    await compareRowWithDetail(page, monitoring, row);
  });
  await shot(page, "05", "detail-peserta-admin");
}

export async function runTC06P({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  const row = await test.step("Fasilitator buka Monitoring kursus miliknya yang punya peserta", async () => {
    await monitoring.visit();
    await monitoring.visitCourse(await monitoring.courseIdByName("Kursus Baru Fasil 5"));
    await expectSeparateColumns(await monitoring.headers(), ["Progres", "Status Quiz", "Status Kelulusan"]);
    return (await monitoring.readRows())[0];
  });
  await test.step("Detail peserta konsisten dengan baris dashboard", async () => {
    await compareRowWithDetail(page, monitoring, row);
  });
  await shot(page, "06", "detail-peserta-fasilitator");
}

export async function runTC07P({ page }: Args) {
  const monitoring = new InstrukturMonitoringStudentProgressPage(page);
  await test.step("Instruktur buka Monitoring → Progres Belajar Peserta, pilih Pelatihan dan Materi", async () => {
    await monitoring.visit();
    const courseId = await monitoring.courseIdByName(COURSE.failed);
    await monitoring.visitCourse(courseId);
    const bundles = await monitoring.bundleIds();
    expect(bundles.length).toBeGreaterThan(0);
    await monitoring.visitBundle(courseId, bundles[0]);
  });
  await test.step("Kolom terpisah dan nilai kolom berformat konsisten", async () => {
    await expectSeparateColumns(await monitoring.headers(), [
      "Progres Materi",
      "Status Progres",
      "Status Quiz",
      "Status Kelulusan",
    ]);
    const rows = await monitoring.readRows();
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.progresMateri).toMatch(/^\d+\/\d+ \(\d+%\)$/);
      expect(["Selesai", "Berlangsung"]).toContain(r.statusProgres);
      expect(["Lulus", "Tidak Lulus", "Belum Ditentukan", "-"]).toContain(r.statusKelulusan);
    }
    // Deviation from plan: Instruktur view has no "Lihat Detail" / search; consistency is checked on row format only.
    test.info().annotations.push({
      type: "deviation",
      description: "Tampilan Instruktur per Materi tanpa Lihat Detail; perbandingan dengan detail peserta tidak dilakukan",
    });
  });
  await shot(page, "07", "kolom-terpisah-instruktur");
}

// Quiz page (not the sidebar list): result block shows banner/status, percentage, last attempt, remedial notice.
export async function runTC28P({ page }: Args) {
  const learn = new LearnCoursePage(page);
  await test.step("Peserta buka kursus dan Quiz yang Lulus dari daftar materi", async () => {
    await learn.visit(SLUG.passed);
    const quiz = await learn.lessonByLabel(/^↳ quiz/);
    await learn.openLesson(SLUG.passed, quiz.id);
  });
  await test.step("Blok hasil di halaman Quiz menampilkan status Lulus", async () => {
    await expect(learn.passBanner).toBeVisible();
    await expect(learn.lastAttempt).toBeVisible();
    expect(await learn.obtainedPercent()).toBeGreaterThanOrEqual(await learn.passingScore());
    const verdicts = await learn.resultVerdictTexts();
    expect(verdicts).toContain("Lulus");
    expect(verdicts).not.toContain("Tidak Lulus");
    expect(verdicts).not.toContain("Belum Lulus");
    await expect(learn.remedialNotice).toHaveCount(0);
  });
  await shot(page, "08", "halaman-quiz-lulus");
}

// ───────────────────────────── Negative ─────────────────────────────

export async function runTC08N({ page }: Args) {
  const row = await adminRow(page, COURSE.done100);
  await test.step("Progres tetap 100% walau nilai di bawah KKM; Status Kelulusan Tidak Lulus", async () => {
    expect(row.progres).toBe("100%");
    expect(row.statusProgres).toBe("Selesai");
    expect(row.statusKelulusan).toBe("Tidak Lulus");
  });
}

export async function runTC09N({ page }: Args) {
  const learn = new LearnCoursePage(page);
  await learn.visit(SLUG.failed);
  await test.step("Label Quiz pada daftar materi Tidak Lulus (bukan Lulus)", async () => {
    const verdicts = await learn.sidebarVerdictTexts();
    expect(verdicts.length).toBeGreaterThan(0);
    for (const v of verdicts) expect(v).toBe("Tidak Lulus");
  });
}

export async function runTC10N({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  await test.step("Cari peserta yang Quiz-nya belum dikerjakan di Monitoring", async () =>
    monitoring.openCourse(COURSE_NOT_DONE));
  const rows = await monitoring.readRows();
  const untouched = rows.find((r) => r.nilaiQuiz === "-" && /^0\/\d+ Lulus$/.test(r.statusQuiz));
  test.fixme(!untouched, "⛔ Tidak ada peserta dengan Quiz belum dikerjakan di kursus uji");
  await test.step("Status Kelulusan Belum Ditentukan, bukan Lulus/Tidak Lulus (KEP-004)", async () => {
    expect(untouched!.statusKelulusan).toBe("Belum Ditentukan");
    expect(untouched!.nilaiQuiz).toBe("-");
  });
  test.info().annotations.push({
    type: "deviation",
    description: "Sisi peserta (label Quiz belum dibuka) belum diuji: semua Quiz rakibpeserta2 sudah dimulai (⛔ data)",
  });
}

export async function runTC11N({ page, browser }: Args) {
  const learn = new LearnCoursePage(page);
  await test.step("Peserta buka kursus dengan Quiz yang sedang dikerjakan", async () => learn.visit(SLUG.inProgress));
  await test.step("Daftar materi tanpa label Lulus/Tidak Lulus; halaman Quiz menawarkan Lanjutkan Quiz", async () => {
    expect(await learn.sidebarVerdictTexts()).toEqual([]);
    const quiz = await learn.lessonByNumber("4");
    expect(quiz.verdict).toBeNull();
    await learn.openLesson(SLUG.inProgress, quiz.id);
    await expect(page.getByRole("button", { name: "Lanjutkan Quiz" })).toBeVisible();
    expect(await learn.resultVerdictTexts()).toEqual([]);
  });
  await test.step("Monitoring: Status Kelulusan Belum Ditentukan dan Nilai Quiz kosong (KEP-004)", async () => {
    const row = await asRole(browser!, "admin", (adminPage) => adminRow(adminPage, COURSE.inProgress));
    expect(row.statusKelulusan).toBe("Belum Ditentukan");
    expect(row.nilaiQuiz).toBe("-");
  });
}

export async function runTC12N({ page }: Args) {
  const row = await adminRow(page, COURSE.passed);
  await test.step("Progres di bawah 100%, Status Progres Berlangsung, Status Kelulusan Lulus (KEP-002)", async () => {
    expect(percent(row.progres)).toBeLessThan(100);
    expect(row.statusProgres).toBe("Berlangsung");
    expect(row.statusKelulusan).toBe("Lulus");
  });
}

export async function runTC13N({ page }: Args) {
  const response = await test.step("Peserta membuka halaman Monitoring secara langsung", async () =>
    page.goto("/fasilitator/monitoring/?tab=progres", { waitUntil: "domcontentloaded" }));
  await test.step("Akses ditolak dan tidak ada data peserta lain yang tampil", async () => {
    const blocked = (response?.status() ?? 0) >= 400 || !new URL(page.url()).pathname.startsWith("/fasilitator/monitoring");
    expect(blocked, `Peserta tidak boleh melihat Monitoring (status ${response?.status()}, url ${page.url()})`).toBe(true);
    await expect(page.getByTestId("progress-input-search")).toHaveCount(0);
  });
}

export async function runTC14N({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  const dialogs = watchDialogs(page);
  await monitoring.openCourse(COURSE.done100);
  await test.step("Cari peserta dengan payload XSS", async () => monitoring.search(XSS_PAYLOAD));
  await test.step("Payload tidak dieksekusi, tidak ada error server, tabel kosong", async () => {
    expect(dialogs.opened).toEqual([]);
    expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
    expect(await monitoring.hasEmptyNotice()).toBe(true);
  });
}

export async function runTC15N({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  await monitoring.openCourse(COURSE.done100);
  await test.step("Cari kata kunci yang tidak cocok", async () => monitoring.search("zzzxxq"));
  await test.step("Empty state tampil tanpa baris peserta dan tanpa error", async () => {
    expect(await monitoring.hasEmptyNotice()).toBe(true);
    expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
    await expect(monitoring.bodyRows.filter({ hasText: "Lihat Detail" })).toHaveCount(0);
  });
}

export async function runTC16N({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  await monitoring.openCourse(COURSE_NOT_DONE);
  const rows = await monitoring.readRows();
  const notStarted = rows.find((r) => r.progres === "0%");
  test.fixme(!notStarted, "⛔ Tidak ada peserta progres 0% di kursus uji");
  await test.step("Peserta belum mulai: Status Kelulusan Belum Ditentukan, Status Progres Berlangsung (KEP-004)", async () => {
    expect(notStarted!.statusKelulusan).toBe("Belum Ditentukan");
    expect(notStarted!.statusKelulusan).not.toMatch(/^(Lulus|Tidak Lulus)$/);
    expect(notStarted!.statusProgres).toBe("Berlangsung");
  });
}

// KEP-005: result page must say "Tidak Lulus", not "Belum Lulus" (known defect → expected Fail until dev fixes).
export async function runTC27N({ page }: Args) {
  const learn = new LearnCoursePage(page);
  await learn.visit(SLUG.failed);
  const quiz = await learn.lessonByNumber("4");
  await learn.openLesson(SLUG.failed, quiz.id);
  await test.step("Teks status di halaman hasil Quiz adalah Tidak Lulus (KEP-005)", async () => {
    const texts = await learn.resultVerdictTexts();
    expect(texts, "Halaman hasil Quiz harus menulis 'Tidak Lulus' dan bukan 'Belum Lulus'").toContain("Tidak Lulus");
    expect(texts).not.toContain("Belum Lulus");
  });
}

export async function runTC29N({ page }: Args) {
  const learn = new LearnCoursePage(page);
  await test.step("Peserta buka kursus dan Quiz 5 yang Tidak Lulus dari daftar materi", async () => {
    await learn.visit(SLUG.failed);
    const quiz = await learn.lessonByNumber("5");
    await learn.openLesson(SLUG.failed, quiz.id);
  });
  await test.step("Blok hasil di halaman Quiz menampilkan Tidak Lulus lengkap dengan catatan dan tombol Coba Lagi", async () => {
    expect(await learn.resultVerdictTexts()).toContain("Tidak Lulus");
    await expect(learn.lastAttempt).toBeVisible();
    expect(await learn.obtainedPercent()).toBeLessThan(await learn.passingScore());
    await expect(learn.remedialNotice).toContainText("Nilai Anda di bawah KKM");
    await expect(page.getByRole("button", { name: "Coba Lagi" })).toBeVisible();
    await expect(learn.passBanner).toHaveCount(0);
  });
}

// ───────────────────────────── Edge ─────────────────────────────

export async function runTC17E({ page }: Args) {
  const learn = new LearnCoursePage(page);
  await learn.visit(SLUG.passed);
  const quiz = await learn.lessonByNumber("4");
  await learn.openLesson(SLUG.passed, quiz.id);
  await test.step("Nilai tepat sama dengan KKM → Lulus", async () => {
    const kkm = await learn.passingScore();
    const obtained = await learn.obtainedPercent();
    expect(obtained).toBe(kkm);
    expect(await learn.resultVerdictTexts()).toContain("Lulus");
    expect(quiz.verdict).toBe("Lulus");
  });
}

export async function runTC18E({ page }: Args) {
  const learn = new LearnCoursePage(page);
  await learn.visit(SLUG.failed);
  const quiz = await learn.lessonByNumber("5");
  await learn.openLesson(SLUG.failed, quiz.id);
  await test.step("Nilai satu soal di bawah KKM → Tidak Lulus, tidak dibulatkan ke atas", async () => {
    const kkm = await learn.passingScore();
    const obtained = await learn.obtainedPercent();
    expect(obtained).toBe(kkm - 10); // 10 soal → satu soal = 10 poin
    expect(quiz.verdict).toBe("Tidak Lulus");
  });
}

// TC20-E mutates data (new quiz attempts, cannot be deleted from the UI) and consumes the Tidak Lulus data used by
// TC09-N / TC18-E / TC27-N, and needs correct answers. Not automated — see report.
export async function runTC20E(_args: Args) {
  test.fixme(
    true,
    "TC20-E mengubah data uji permanen (percobaan Quiz bertambah, status berubah ke Lulus) dan merusak data TC09-N/TC18-E/TC27-N; butuh persetujuan + akun khusus",
  );
}

export async function runTC21E({ page }: Args) {
  const learn = new LearnCoursePage(page);
  await learn.visit(SLUG.passed);
  const quiz = await learn.lessonByNumber("4");
  await learn.openLesson(SLUG.passed, quiz.id);
  await test.step("Nilai ≥ KKM: label Lulus tetap tampil dan tombol percobaan berikutnya masih tersedia", async () => {
    expect(await learn.resultVerdictTexts()).toContain("Lulus");
    const retry = page.getByRole("button", { name: "Coba Lagi" });
    await expect(retry).toBeVisible();
    await expect(retry).toBeEnabled();
  });
}

export async function runTC22E({ page, browser }: Args) {
  const learn = new LearnCoursePage(page);
  await learn.visit(SLUG.failed);
  const sidebarTexts = await learn.sidebarVerdictTexts();
  const row = await asRole(browser!, "admin", (adminPage) => adminRow(adminPage, COURSE.failed));
  await test.step("Teks Tidak Lulus identik di daftar materi peserta dan kolom Monitoring", async () => {
    expect(new Set(sidebarTexts)).toEqual(new Set(["Tidak Lulus"]));
    expect(row.statusKelulusan).toBe("Tidak Lulus");
    expect(row.statusQuiz).toContain("Tidak Lulus");
  });
}

export async function runTC23E({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  for (const course of [COURSE_PAGINATED, COURSE.failed, COURSE.passed]) {
    await test.step(`Periksa pasangan Progres dan Status Progres: ${course}`, async () => {
      await monitoring.openCourse(course);
      const rows = await monitoring.readRows();
      expect(rows.length).toBeGreaterThan(0);
      for (const r of rows) {
        expect(r.statusProgres, `${r.name} (${r.progres})`).toBe(r.progres === "100%" ? "Selesai" : "Berlangsung");
      }
    });
  }
}

export async function runTC24E({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  await monitoring.openCourse(COURSE.failed);
  const before = await monitoring.findRow(P2);
  await test.step("Cari peserta; baris hasil menampilkan status yang sama", async () => {
    await monitoring.search(P2);
    const after = await monitoring.findRow(P2);
    expect(after).toEqual(before);
  });
}

export async function runTC25E({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  await monitoring.openCourse(COURSE.done100);
  await test.step("Cari dengan 500 karakter", async () => monitoring.search("A".repeat(500)));
  await test.step("Halaman tidak error", async () => {
    expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
    await expect(monitoring.searchInput).toBeVisible();
  });
}

export async function runTC26E({ page }: Args) {
  const monitoring = new MonitoringStudentProgressPage(page);
  await monitoring.openCourse(COURSE_PAGINATED);
  const headersPage1 = await monitoring.headers();
  await test.step("Pindah ke halaman 2", async () => {
    await monitoring.paginationLink(2).first().click();
    await page.waitForLoadState("domcontentloaded");
    await monitoring.waitForTable();
  });
  await test.step("Kolom dan format status sama seperti halaman 1", async () => {
    expect(await monitoring.headers()).toEqual(headersPage1);
    const rows = await monitoring.readRows();
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.progres).toMatch(/^\d+%$/);
      expect(["Selesai", "Berlangsung"]).toContain(r.statusProgres);
    }
  });
}
