// PURE MODULE — no test() registration. Safe to import from specs and suites.
import type { Page } from "@playwright/test";
import { test, expect } from "../fixtures";
import { authStatePath } from "../helpers/auth-state";
import type { SuiteContext } from "../suite-context";
import { MonitoringProgressPage, type SiagaCard } from "@pages/fasilitator/monitoring/MonitoringProgressPage";
import { InstrukturMonitoringProgressPage } from "@pages/instruktur/monitoring/InstrukturMonitoringProgressPage";

const TEST_NAME = "0002-jumlah-peserta-siaga-test";
const SERVER_ERROR_RE = /OperationalError|ProgrammingError|DataError|SQL syntax|psycopg|Traceback/i;
const BAD_VALUE_RE = /\b(NaN|undefined|null)\b/;
const STALE_RE = /akan diperbarui otomatis/i;

// Snapshot data (2026-12-14). SIAGA numbers change with automatic sync, so assertions are relational
// (sums, ordering, scope labels), never fixed numbers.
export const COURSES = {
  sd: { id: "6b0afdbe-b085-4a42-abe6-34ceaece7907", name: "LMS PPKB Daring DASMEN SD" },
  smp: { id: "0bdb830f-4a78-4f3e-81af-271789be1b2f", name: "LMS PPKB Daring DASMEN SMP" },
  smaSmkName: "DASMEN SMA dan SMK",
  dasmen4: { id: "b88ba375-a357-4ac5-b4c9-72df41703a0d", name: "LMS PPKB Daring DASMEN" },
  semua: { id: "c8f1fcf8-706d-44fa-a1e3-c12b6ba58d37", name: "Kursus semua jenjang 10 des 2026" },
  paud: { id: "e78ff83c-b9c7-48d4-91a3-213938a26fba", name: "LMS PPKB PAI PAUD" },
  diksus: { id: "8ee23218-4edc-4400-a528-e4e2bed31258", name: "Kursus DIKSUS 14 des 2026" },
  sdInstruktur: { id: "f15473c9-37a1-46f1-88f9-9d060b120b0d", name: "Kursus DASMEN SD 11 Des 2026" },
};

export function createCtx(): SuiteContext {
  return {};
}

function info(description: string) {
  test.info().annotations.push({ type: "info", description });
}

async function shot(page: Page, nn: string, label: string) {
  // Only the SIAGA card is captured (counts only, no participant data).
  await page
    .getByTestId("dashboard-monitoring-siaga-verval")
    .screenshot({ path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png` });
}

async function readCourse(monitoring: MonitoringProgressPage, courseId: string): Promise<SiagaCard> {
  await monitoring.visitCourse(courseId);
  return monitoring.readSiaga();
}

async function smaSmkId(monitoring: MonitoringProgressPage): Promise<string> {
  await monitoring.visit();
  return monitoring.courseIdByName(COURSES.smaSmkName);
}

function requireCount(card: SiagaCard, label: string): number {
  expect(card.count, `${label}: kartu harus menampilkan jumlah (teks kartu: "${card.text}")`).not.toBeNull();
  return card.count as number;
}

function jenjangOf(scope: string): string[] | null {
  const m = /Jenjang:\s*(.+)$/.exec(scope);
  return m ? m[1].split(",").map((s) => s.trim()) : null;
}

async function readSiagaAsAdmin(page: Page, courseId: string): Promise<SiagaCard> {
  const browser = page.context().browser();
  if (!browser) throw new Error("Browser tidak tersedia untuk membuat konteks admin");
  const adminCtx = await browser.newContext({
    baseURL: new URL(page.url()).origin,
    storageState: authStatePath("admin"),
    ignoreHTTPSErrors: true,
  });
  try {
    return await readCourse(new MonitoringProgressPage(await adminCtx.newPage()), courseId);
  } finally {
    await adminCtx.close();
  }
}

// ---------------------------------------------------------------- Positive

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  await test.step("Buka kursus DASMEN SD", async () => {
    await monitoring.visitCourse(COURSES.sd.id);
    await expect(monitoring.courseJenjang).toContainText("DASMEN");
    await expect(monitoring.courseJenjang).toContainText("(SD)");
  });
  await test.step("Kartu SIAGA: cakupan Jenjang SD, ada jumlah dan waktu sinkron", async () => {
    const card = await monitoring.readSiaga();
    expect(card.scope).toMatch(/Jenjang:\s*SD$/);
    expect(requireCount(card, "DASMEN SD")).toBeGreaterThan(0);
    expect(card.countText).toMatch(/^\d{1,3}(\.\d{3})*$/);
    expect(card.syncedAt ?? "").toContain("Sinkron terakhir");
    await shot(page, "01", "dasmen-sd");
  });
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  let sd = 0;
  await test.step("Baca jumlah kursus DASMEN SD", async () => {
    sd = requireCount(await readCourse(monitoring, COURSES.sd.id), "DASMEN SD");
  });
  await test.step("Kursus DASMEN SMP: cakupan Jenjang SMP dan jumlah berbeda", async () => {
    await monitoring.visitCourse(COURSES.smp.id);
    await expect(monitoring.courseJenjang).toContainText("(SMP)");
    const card = await monitoring.readSiaga();
    expect(card.scope).toMatch(/Jenjang:\s*SMP$/);
    const smp = requireCount(card, "DASMEN SMP");
    expect(smp).toBeGreaterThan(0);
    expect(smp, "jenjang berbeda harus menghasilkan jumlah berbeda").not.toBe(sd);
    await shot(page, "02", "dasmen-smp");
  });
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const cards: Record<string, SiagaCard> = {};
  await test.step("Baca kartu SD, SMP, SMA+SMK", async () => {
    cards.sd = await readCourse(monitoring, COURSES.sd.id);
    cards.smp = await readCourse(monitoring, COURSES.smp.id);
    cards.smaSmk = await readCourse(monitoring, await smaSmkId(monitoring));
  });
  await test.step("Kursus DASMEN 4 jenjang = SD + SMP + (SMA, SMK)", async () => {
    await monitoring.visitCourse(COURSES.dasmen4.id);
    await expect(monitoring.courseJenjang).toContainText("(SD, SMP, SMA, SMK)");
    const multi = await monitoring.readSiaga();
    expect(multi.scope).toMatch(/Jenjang:\s*SD, SMP, SMA, SMK$/);
    const all = [cards.sd, cards.smp, cards.smaSmk, multi];
    if (all.some((c) => STALE_RE.test(c.text))) {
      info("Ada kartu yang masih menunggu sinkron ulang (stale) — relasi jumlah tidak di-assert.");
    } else {
      const sum = requireCount(cards.sd, "SD") + requireCount(cards.smp, "SMP") + requireCount(cards.smaSmk, "SMA+SMK");
      expect(requireCount(multi, "DASMEN 4 jenjang")).toBe(sum);
    }
    await shot(page, "03", "dasmen-4-jenjang");
  });
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  let dasmen = 0;
  await test.step("Baca kartu DASMEN 4 jenjang", async () => {
    dasmen = requireCount(await readCourse(monitoring, COURSES.dasmen4.id), "DASMEN 4 jenjang");
  });
  await test.step("Kursus SEMUA tanpa filter jenjang dan jumlah ≥ DASMEN", async () => {
    await monitoring.visitCourse(COURSES.semua.id);
    const card = await monitoring.readSiaga();
    expect(card.scope, "SEMUA tidak boleh memakai filter jenjang").not.toMatch(/Jenjang:/);
    expect(requireCount(card, "SEMUA")).toBeGreaterThanOrEqual(dasmen);
    await shot(page, "04", "semua-jenjang");
  });
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  await test.step("Buka kursus PAUD", async () => {
    await monitoring.visitCourse(COURSES.paud.id);
    await expect(monitoring.courseJenjang).toContainText("PAUD");
    await expect(monitoring.courseJenjang).toContainText("(TK-PAUD)");
  });
  await test.step("Kartu SIAGA: wilayah + Jenjang TK-PAUD dengan jumlah", async () => {
    const card = await monitoring.readSiaga();
    expect(card.scope).toMatch(/Provinsi:\s*.+·\s*Jenjang:\s*TK-PAUD$/);
    expect(requireCount(card, "PAUD")).toBeGreaterThan(0);
    await shot(page, "05", "paud-tk-paud");
  });
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  await test.step("Buka kursus DIKSUS", async () => {
    await monitoring.visitCourse(COURSES.diksus.id);
    await expect(monitoring.courseJenjang).toContainText("DIKSUS");
  });
  await test.step("Kartu SIAGA: cakupan SLB, DIKSUS dan menampilkan jumlah", async () => {
    const card = await monitoring.readSiaga();
    expect(card.scope).toMatch(/Jenjang:\s*SLB, DIKSUS$/);
    if (card.count === null) {
      // Confirmed by the team: staging has no SLB teacher data in SIAGA (other env does), so no count is expected here.
      expect(card.pending || card.failed, "tanpa jumlah harus ada pesan status").toBe(true);
      info("Staging tidak punya data guru jenjang SLB di SIAGA (dikonfirmasi tim; di env lain ada). Kartu menampilkan pesan status, diterima sebagai Pass.");
      return;
    }
    expect(card.count).toBeGreaterThan(0);
    await shot(page, "06", "diksus-slb");
  });
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  let fasilitator!: SiagaCard;
  let courseId = "";
  await test.step("Fasilitator membuka kursus yang tersedia untuknya", async () => {
    // Fasilitator only sees courses assigned to them (the DASMEN 4-jenjang URL returns 404), so pick from their own filter.
    const response = await monitoring.visit();
    expect(response?.status() ?? 0).toBeLessThan(400);
    const options = await monitoring.courseOptions();
    expect(options.length, "Fasilitator harus punya minimal 1 kursus").toBeGreaterThan(0);
    courseId = options[0].value;
    info(`Kursus Fasilitator: "${options[0].text}"`);
    await monitoring.visitCourse(courseId);
    fasilitator = await monitoring.readSiaga();
    await shot(page, "07", "fasilitator-kartu-siaga");
  });
  await test.step("Cakupan dan jumlah sama dengan Admin", async () => {
    const admin = await readSiagaAsAdmin(page, courseId);
    expect(fasilitator.scope).toBe(admin.scope);
    expect(fasilitator.count).toBe(admin.count);
  });
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new InstrukturMonitoringProgressPage(page);
  let instruktur!: SiagaCard;
  await test.step("Instruktur membuka kursus + materi", async () => {
    const response = await monitoring.visit();
    expect((response as { status(): number } | null)?.status() ?? 0).toBeLessThan(400);
    await monitoring.visitCourse(COURSES.sdInstruktur.id);
    instruktur = await monitoring.readSiaga();
    await shot(page, "08", "instruktur-dasmen-sd");
  });
  await test.step("Cakupan dan jumlah sama dengan Admin", async () => {
    const admin = await readSiagaAsAdmin(page, COURSES.sdInstruktur.id);
    expect(instruktur.scope).toBe(admin.scope);
    expect(instruktur.count).toBe(admin.count);
  });
}

// ---------------------------------------------------------------- Negative

export async function runTC09N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  await monitoring.visit();
  await expect(page).toHaveURL(/\/accounts\/login\//);
  await expect(monitoring.siaga).toHaveCount(0);
}

export async function runTC10N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const response = await monitoring.visitCourse(COURSES.dasmen4.id);
  const denied = (response?.status() ?? 0) >= 400 || !/\/fasilitator\/monitoring\//.test(page.url());
  expect(denied, "Peserta harus ditolak (403 atau redirect)").toBe(true);
  await expect(monitoring.siaga).toHaveCount(0);
}

export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const response = await monitoring.visit();
  expect(response?.status() ?? 0, "tidak boleh error server").toBeLessThan(500);
  if ((await monitoring.siaga.count()) > 0) {
    const text = (await monitoring.siaga.textContent()) ?? "";
    expect(text).not.toMatch(BAD_VALUE_RE);
  }
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  for (const bad of ["00000000-0000-0000-0000-000000000000", "abc"]) {
    await test.step(`course_id="${bad}"`, async () => {
      const response = await monitoring.visitCourse(bad);
      expect(response?.status() ?? 0, "tidak boleh error server").toBeLessThan(500);
      expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
      await expect(monitoring.siagaCount).toHaveCount(0);
    });
  }
}

export async function runTC13N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const dialogs: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });
  for (const payload of ["' OR '1'='1", "<script>alert(1)</script>"]) {
    await test.step(`course_id=${payload}`, async () => {
      const response = await monitoring.visitCourse(payload);
      expect(response?.status() ?? 0, "tidak boleh error server").toBeLessThan(500);
      expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
      await expect(monitoring.siagaCount).toHaveCount(0);
    });
  }
  expect(dialogs, "tidak boleh ada popup alert (XSS)").toEqual([]);
}

export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const card = await readCourse(monitoring, COURSES.diksus.id);
  if (card.count !== null) {
    info("Kursus DIKSUS sekarang sudah punya angka — kondisi 'belum ada data' tidak bisa direproduksi.");
    expect(card.countText).toMatch(/^\d{1,3}(\.\d{3})*$/);
    return;
  }
  expect(card.pending || card.failed, "harus ada pesan status saat jumlah tidak tersedia").toBe(true);
  expect(card.text).not.toMatch(BAD_VALUE_RE);
  expect(card.text).not.toMatch(/\b0\b(?!\d)/);
}

// ---------------------------------------------------------------- Edge

export async function runTC15E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  test.setTimeout(300_000);
  const monitoring = new MonitoringProgressPage(page);
  await monitoring.visit();
  const options = await monitoring.courseOptions();
  const mismatches: string[] = [];
  let checked = 0;
  for (const opt of options) {
    await monitoring.visitCourse(opt.value);
    if ((await monitoring.siaga.count()) === 0) {
      info(`"${opt.text}": kartu SIAGA tidak tampil`);
      continue;
    }
    const card = await monitoring.readSiaga();
    if (card.count === null || STALE_RE.test(card.text)) {
      info(`"${opt.text}": dilewati (${card.count === null ? "belum ada angka" : "menunggu sinkron ulang"})`);
      continue;
    }
    if ((await monitoring.courseJenjang.count()) === 0) continue;
    const label = ((await monitoring.courseJenjang.textContent()) ?? "").replace(/\s+/g, " ").trim();
    const m = /^(.*?)\s*\(([^)]*)\)/.exec(label);
    const scopeJenjang = jenjangOf(card.scope);
    checked++;
    if (/semua/i.test(m?.[1] ?? label)) {
      if (scopeJenjang) mismatches.push(`${opt.text}: kelompok SEMUA tetapi cakupan "${card.scope}"`);
    } else if (m) {
      const want = m[2].split(",").map((s) => s.trim()).sort().join(",");
      const got = (scopeJenjang ?? []).slice().sort().join(",");
      if (want !== got) mismatches.push(`${opt.text}: label "${label}" vs cakupan "${card.scope}"`);
    }
  }
  info(`Kursus diperiksa: ${checked} dari ${options.length}`);
  expect(mismatches, mismatches.join("\n")).toEqual([]);
}

export async function runTC16E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const card = await readCourse(monitoring, COURSES.sd.id);
  expect(requireCount(card, "DASMEN SD")).toBeGreaterThan(0);
  expect(card.countText).toMatch(/^\d{1,3}(\.\d{3})*$/);
  expect(card.syncedAt ?? "").toMatch(/Sinkron terakhir:\s*\d{1,2}\s+\S+\s+\d{4},?\s+\d{2}[:.]\d{2}\s*WIB/);
}

export async function runTC17E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const semua = requireCount(await readCourse(monitoring, COURSES.semua.id), "SEMUA");
  const parts: Record<string, number> = {
    SD: requireCount(await readCourse(monitoring, COURSES.sd.id), "SD"),
    SMP: requireCount(await readCourse(monitoring, COURSES.smp.id), "SMP"),
    "SMA+SMK": requireCount(await readCourse(monitoring, await smaSmkId(monitoring)), "SMA+SMK"),
  };
  for (const [label, n] of Object.entries(parts)) {
    expect(n, `${label} harus lebih kecil dari SEMUA`).toBeLessThan(semua);
  }
}

export async function runTC18E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const monitoring = new MonitoringProgressPage(page);
  const first = await readCourse(monitoring, COURSES.sd.id);
  const other = await readCourse(monitoring, COURSES.smp.id);
  expect(other.scope).not.toBe(first.scope);
  const back = await readCourse(monitoring, COURSES.sd.id);
  expect(back.scope).toBe(first.scope);
  expect(back.count).toBe(first.count);
}
