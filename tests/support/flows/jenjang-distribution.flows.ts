// PURE MODULE — no test() registration. Safe to import from specs and suites.
import type { Page } from "@playwright/test";
import { test, expect } from "../fixtures";
import { authStatePath } from "../helpers/auth-state";
import type { SuiteContext } from "../suite-context";
import {
  MonitoringProgressPage,
  type JenjangDistribution,
  type JenjangRow,
} from "@pages/fasilitator/monitoring/MonitoringProgressPage";
import { InstrukturMonitoringProgressPage } from "@pages/instruktur/monitoring/InstrukturMonitoringProgressPage";

const TEST_NAME = "0001-distribusi-peserta-jenjang-test";
const MONITORING_URL_RE = /\/fasilitator\/monitoring\//;
const SERVER_ERROR_RE = /OperationalError|ProgrammingError|DataError|SQL syntax|psycopg|Traceback/i;

// Snapshot data from the environment (2026-12-14). Counts can drift if participants are added.
export const COURSES = {
  dasmenMulti: {
    id: "b88ba375-a357-4ac5-b4c9-72df41703a0d",
    name: "LMS PPKB Daring DASMEN",
    total: 100,
    counts: { SD: 72, SMP: 18, SMK: 6, SMA: 4 },
  },
  semuaKecil: {
    id: "285a3d01-05d8-4c2b-a6b5-ea24eaca8598",
    name: "Kursus PPKB PAI 3 desember 2026",
    total: 8,
    counts: { SD: 5, "TK-PAUD": 2, SMP: 1 },
    zeroLabels: ["SLB", "SMA", "SMK"],
  },
  dasmenSD: {
    id: "6b0afdbe-b085-4a42-abe6-34ceaece7907",
    name: "LMS PPKB Daring DASMEN SD",
    total: 19,
    counts: { SD: 19 },
  },
  pretest: {
    id: "17ac9325-c5c7-4598-b3cb-24aa4c2e72b9",
    name: "Pretest PPKB PAI",
    total: 163,
    belumDiisi: 47,
  },
  semuaPenuh: {
    id: "c8f1fcf8-706d-44fa-a1e3-c12b6ba58d37",
    name: "Kursus semua jenjang 10 des 2026",
  },
  wawancara7Des: { name: "Kursus 7 desember ppkb 2026 wawancara" },
  smaSmkKosong: { name: "LMS PPKB Daring DASMEN SMA dan SMK" },
  paud: { name: "LMS PPKB PAI PAUD" },
} as const;

export function createCtx(): SuiteContext {
  return {};
}

// --- helpers (private) ---

const countMap = (rows: JenjangRow[]) => Object.fromEntries(rows.map((r) => [r.label, r.count]));

function expectNonZeroBeforeZero(rows: JenjangRow[]) {
  const firstZero = rows.findIndex((r) => r.count === 0);
  if (firstZero === -1) return;
  expect(rows.slice(firstZero).every((r) => r.count === 0), "baris bernilai 0 harus di bawah baris berisi").toBe(true);
}

function expectDescending(rows: JenjangRow[]) {
  const counts = rows.map((r) => r.count);
  expect(counts, "baris terurut menurun menurut jumlah").toEqual([...counts].sort((a, b) => b - a));
}

async function shot(page: Page, nn: string, label: string) {
  // Only the distribution card is captured (not the table below) so participant names never leave the app.
  await page
    .getByTestId("dashboard-monitoring-jenjang-distribution")
    .screenshot({ path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png` });
}

async function courseIdFor(ctx: SuiteContext | undefined, fallback: string): Promise<string> {
  // Suite mode: prefer ctx.courseId; standalone: fixed test course.
  return typeof ctx?.courseId === "string" ? ctx.courseId : fallback;
}

async function readAsAdmin(page: Page, courseId: string): Promise<JenjangDistribution> {
  const browser = page.context().browser();
  if (!browser) throw new Error("Browser tidak tersedia untuk membuat konteks admin");
  const origin = new URL(page.url()).origin;
  const adminCtx = await browser.newContext({
    baseURL: origin,
    storageState: authStatePath("admin"),
    ignoreHTTPSErrors: true,
  });
  try {
    const adminPage = new MonitoringProgressPage(await adminCtx.newPage());
    await adminPage.visitCourse(courseId);
    return await adminPage.readDistribution();
  } finally {
    await adminCtx.close();
  }
}

// Fasilitator and Instruktur each have their own Monitoring URL; both POMs expose this shape.
interface MonitoringView {
  visit(): Promise<unknown>;
  visitCourse(courseId: string): Promise<unknown>;
  courseOptions(): Promise<{ value: string; text: string }[]>;
  readDistribution(): Promise<JenjangDistribution>;
}

async function compareRoleWithAdmin(page: Page, shotNo: string, monitoring: MonitoringView) {
  await test.step("Buka Monitoring → Progres Belajar Peserta", async () => {
    const response = (await monitoring.visit()) as { status(): number } | null;
    expect(response?.status() ?? 0, "role harus boleh mengakses Monitoring").toBeLessThan(400);
  });

  const courseId = await test.step("Pilih kursus yang tersedia untuk role ini", async () => {
    const options = await monitoring.courseOptions();
    expect(options.length, "role harus punya minimal 1 kursus di filter").toBeGreaterThan(0);
    const preferred = options.find((o) => o.value === COURSES.dasmenMulti.id) ?? options[0];
    await monitoring.visitCourse(preferred.value);
    return preferred.value;
  });

  const own = await test.step("Baca distribusi sebagai role ini", () => monitoring.readDistribution());
  await test.step("Section tampil dengan baris jenjang", async () => {
    expect(own.rows.length).toBeGreaterThan(0);
    await shot(page, shotNo, "role-distribusi");
  });
  const admin = await test.step("Baca distribusi kursus yang sama sebagai Admin", () => readAsAdmin(page, courseId));
  await test.step("Angka sama dengan Admin", () => {
    expect(own.total).toBe(admin.total);
    expect(own.rows).toEqual(admin.rows);
  });
}

// --- TC helpers ---

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const course = COURSES.dasmenMulti;
  const monitoring = new MonitoringProgressPage(page);
  const courseId = await courseIdFor(ctx, course.id);

  await test.step("Buka tab Progres Belajar Peserta dengan kursus DASMEN multi-jenjang", async () => {
    await monitoring.visitCourse(courseId);
    await expect(monitoring.courseJenjang).toContainText("DASMEN");
    await expect(monitoring.courseJenjang).toContainText("(SD, SMP, SMA, SMK)");
    await shot(page, "01", "dasmen-multi-jenjang");
  });
  await test.step("Total dan 4 baris jenjang sesuai", async () => {
    const dist = await monitoring.readDistribution();
    expect(dist.scope).toBe(course.name);
    expect(dist.total).toBe(course.total);
    expect(dist.rows).toHaveLength(4);
    expect(countMap(dist.rows)).toEqual(course.counts);
    expectDescending(dist.rows);
  });
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const course = COURSES.semuaKecil;
  const monitoring = new MonitoringProgressPage(page);

  await test.step("Buka kursus kelompok SEMUA", async () => {
    await monitoring.visitCourse(await courseIdFor(ctx, course.id));
    await shot(page, "02", "kursus-semua");
  });
  await test.step("Jenjang berisi sesuai, jenjang 0 tampil di bawah", async () => {
    const dist = await monitoring.readDistribution();
    expect(dist.total).toBe(course.total);
    const map = countMap(dist.rows);
    expect(map).toMatchObject(course.counts);
    for (const label of course.zeroLabels) expect(map[label], `baris ${label} tampil dengan 0`).toBe(0);
    expectNonZeroBeforeZero(dist.rows);
  });
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const course = COURSES.dasmenSD;
  const monitoring = new MonitoringProgressPage(page);

  await test.step("Buka kursus DASMEN satu jenjang", async () => {
    await monitoring.visitCourse(await courseIdFor(ctx, course.id));
    await shot(page, "03", "dasmen-satu-jenjang");
  });
  await test.step("Hanya baris SD 100%, jumlah = total kartu", async () => {
    // Invariants instead of a hardcoded count: participants are added during the sprint (19 → 20 seen on 2026-12-14).
    const dist = await monitoring.readDistribution();
    expect(dist.rows).toHaveLength(1);
    expect(dist.rows[0].label).toBe("SD");
    expect(dist.rows[0].count).toBe(dist.total);
    expect(dist.rows[0].percent).toBe(100);

    const stat = await monitoring.readTotalPesertaStat();
    if (stat !== dist.total) {
      test.info().annotations.push({
        type: "info",
        description: `Kartu Total Peserta = ${stat}, distribusi jenjang menghitung ${dist.total} (selisih ${stat - dist.total}) pada kursus ${course.name}. Sesuai perubahan requirement: kursus difilter berdasarkan jenjang, bukan kelompok jenjang.`,
      });
    }
  });
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const monitoring = new MonitoringProgressPage(page);

  await monitoring.visitCourse(await courseIdFor(ctx, COURSES.dasmenMulti.id));
  const dist = await test.step("Baca distribusi", () => monitoring.readDistribution());
  await test.step("Jumlah baris = total kartu", () => {
    const sum = dist.rows.reduce((acc, r) => acc + r.count, 0);
    expect(sum).toBe(dist.total);
  });
  await test.step("Total kartu = stat Total Peserta (pembanding independen)", async () => {
    expect(await monitoring.readTotalPesertaStat()).toBe(dist.total);
    await shot(page, "04", "konsistensi-total");
  });
  await test.step("Persentase tiap baris = jumlah ÷ total", () => {
    for (const row of dist.rows) {
      const expected = (row.count / dist.total) * 100;
      expect(Math.abs(row.percent - expected), `persentase ${row.label}`).toBeLessThanOrEqual(1);
    }
  });
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  await compareRoleWithAdmin(args.page, "05", new MonitoringProgressPage(args.page));
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  await compareRoleWithAdmin(args.page, "06", new InstrukturMonitoringProgressPage(args.page));
}

export async function runTC07N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  await test.step("Buka Monitoring tanpa login", () => monitoring.visit());
  await test.step("Diarahkan ke halaman login", async () => {
    await expect(page).toHaveURL(/\/accounts\/login/);
    await expect(monitoring.distribution).toBeHidden();
  });
}

export async function runTC08N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const response = await test.step("Buka Monitoring sebagai Peserta", () => monitoring.visitCourse(COURSES.dasmenMulti.id));
  await test.step("Akses ditolak dan data tidak tampil", async () => {
    const denied = (response?.status() ?? 0) >= 400 || !MONITORING_URL_RE.test(page.url());
    expect(denied, `akses Peserta ke Monitoring harus ditolak (status ${response?.status()}, url ${page.url()})`).toBe(true);
    await expect(monitoring.distribution).toBeHidden();
  });
}

export async function runTC09N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const response = await test.step("Buka tab Progres tanpa memilih kursus", () => monitoring.visit());
  await test.step("Tidak ada error server dan section Distribusi tidak tampil", async () => {
    expect(response?.status() ?? 0).toBeLessThan(500);
    await expect(monitoring.distribution).toBeHidden();
  });
}

export async function runTC10N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  for (const badId of ["00000000-0000-0000-0000-000000000000", "abc"]) {
    await test.step(`course_id tidak valid: ${badId}`, async () => {
      const response = await monitoring.visitCourse(badId);
      expect(response?.status() ?? 0).toBeLessThan(500);
      await expect(monitoring.distribution).toBeHidden();
    });
  }
}

export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  let dialogSeen = false;
  page.on("dialog", (dialog) => {
    dialogSeen = true;
    void dialog.dismiss();
  });

  await test.step("SQL injection pada parameter course_id", async () => {
    const response = await monitoring.visitCourse("' OR '1'='1");
    expect(response?.status() ?? 0).toBeLessThan(500);
    expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
    await expect(monitoring.distribution).toBeHidden();
  });

  await monitoring.visitCourse(COURSES.dasmenSD.id);
  for (const payload of ["<script>alert(1)</script>", "' OR '1'='1"]) {
    await test.step(`Kolom cari menolak payload: ${payload}`, async () => {
      await monitoring.search(payload);
      expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
      expect(dialogSeen, "tidak boleh ada popup alert (XSS)").toBe(false);
      await expect(page.locator("body")).not.toContainText("Server Error");
    });
  }
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  await monitoring.visit();
  const paudId = await monitoring.courseIdByName(COURSES.paud.name);
  await test.step("Buka kursus kelompok PAUD", () => monitoring.visitCourse(paudId));
  await test.step("Kursus PAUD tidak dihitung di distribusi", async () => {
    if (await monitoring.distribution.isVisible()) {
      const dist = await monitoring.readDistribution();
      expect(dist.rows.every((r) => r.count === 0), "tidak ada peserta PAUD yang dihitung").toBe(true);
    }
  });
}

export async function runTC13E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const course = COURSES.pretest;
  const monitoring = new MonitoringProgressPage(page);
  await monitoring.visitCourse(await courseIdFor(ctx, course.id));
  const dist = await monitoring.readDistribution();
  await test.step('Baris "Belum diisi" menampung peserta tanpa jenjang', () => {
    expect(dist.total).toBe(course.total);
    const row = dist.rows.find((r) => r.label === "Belum diisi");
    expect(row, 'baris "Belum diisi" tampil').toBeDefined();
    expect(row?.count).toBe(course.belumDiisi);
  });
  await test.step("Total = jumlah semua baris termasuk Belum diisi", () => {
    expect(dist.rows.reduce((acc, r) => acc + r.count, 0)).toBe(course.total);
  });
}

export async function runTC14E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  await monitoring.visit();
  await monitoring.visitCourse(await monitoring.courseIdByName(COURSES.wawancara7Des.name));
  const dist = await monitoring.readDistribution();
  await test.step("Baris SMA tampil 0 peserta dan berada di bawah baris berisi", () => {
    const sma = dist.rows.find((r) => r.label === "SMA");
    expect(sma, "baris SMA tampil").toBeDefined();
    expect(sma?.count).toBe(0);
    expectNonZeroBeforeZero(dist.rows);
  });
}

export async function runTC15E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  await monitoring.visit();
  const response = await monitoring.visitCourse(await monitoring.courseIdByName(COURSES.smaSmkKosong.name));
  await test.step("Tidak ada error dan tidak ada NaN", async () => {
    expect(response?.status() ?? 0).toBeLessThan(500);
    await expect(page.locator("body")).not.toContainText("NaN");
    if (await monitoring.distribution.isVisible()) {
      expect((await monitoring.readDistribution()).total).toBe(0);
    }
  });
}

export async function runTC16E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const monitoring = new MonitoringProgressPage(page);
  await monitoring.visitCourse(await courseIdFor(ctx, COURSES.semuaPenuh.id));
  const dist = await monitoring.readDistribution();
  const labels = dist.rows.map((r) => r.label);
  // The ticket lists six jenjang; DIKSUS is intentional (confirmed by the team: the Diksus group has SLB and DIKSUS).
  const required = ["SD", "SMP", "SMA", "SMK", "TK-PAUD", "SLB", "DIKSUS"];
  await test.step("Tujuh jenjang kelompok SEMUA tampil", () => {
    for (const label of required) expect(labels, `jenjang ${label} tampil`).toContain(label);
  });
  await test.step("Jenjang lain di luar daftar dicatat sebagai temuan", () => {
    // "Belum diisi" only appears when participants have no jenjang; any other label is unexpected.
    const extra = labels.filter((l) => !required.includes(l) && l !== "Belum diisi");
    if (extra.length > 0) {
      test.info().annotations.push({
        type: "finding",
        description: `Jenjang tak dikenal tampil pada kursus SEMUA: ${extra.join(", ")}`,
      });
    }
  });
}

export async function runTC17E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const first = await test.step(`Kursus awal: ${COURSES.dasmenMulti.name}`, async () => {
    await monitoring.visitCourse(COURSES.dasmenMulti.id);
    const dist = await monitoring.readDistribution();
    expect(dist.scope).toBe(COURSES.dasmenMulti.name);
    return dist;
  });
  await test.step(`Pindah ke ${COURSES.dasmenSD.name}`, async () => {
    await monitoring.visitCourse(COURSES.dasmenSD.id);
    const dist = await monitoring.readDistribution();
    expect(dist.scope).toBe(COURSES.dasmenSD.name);
    expect(dist.rows.map((r) => r.label)).toEqual(["SD"]);
  });
  await test.step("Kembali ke kursus awal: data sama, tidak ada data lama dari kursus lain", async () => {
    await monitoring.visitCourse(COURSES.dasmenMulti.id);
    const dist = await monitoring.readDistribution();
    expect(dist.scope).toBe(first.scope);
    expect(dist.total).toBe(first.total);
    expect(dist.rows).toEqual(first.rows);
  });
}
