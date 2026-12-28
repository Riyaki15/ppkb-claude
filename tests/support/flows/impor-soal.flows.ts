// PURE MODULE — no test() registration. Safe to import from specs and suites.
import type { Browser, Page } from "@playwright/test";
import ExcelJS from "exceljs";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, type Role } from "../helpers/auth-state";
import { uniqueId } from "../helpers/run-id";
import { AdminPaketSoalListPage } from "../pages/moderation/paket-soal/AdminPaketSoalListPage";
import { AdminPaketSoalDetailPage } from "../pages/moderation/paket-soal/[paketId]/AdminPaketSoalDetailPage";
import { InstrukturPaketSoalListPage } from "../pages/instruktur/paket-soal/InstrukturPaketSoalListPage";
import { InstrukturPaketSoalDetailPage } from "../pages/instruktur/paket-soal/[paketId]/InstrukturPaketSoalDetailPage";

const TEST_NAME = "0018-impor-soal-angka-nol-test";
const BASE = "https://ppkb-pai.internal.impstudio.id";
const HEADERS = ["No", "Pertanyaan", "A", "B", "C", "D", "E", "Kunci", "Kompetensi", "Bobot", "Pembahasan"];
export const INSTRUKTUR_ROLE: Role = "instruktur_i1";

type Cell = string | number | null;
interface Created {
  role: Role;
  code: string;
  name: string;
}
interface Args {
  page: Page;
  ctx?: SuiteContext;
}
interface Soal {
  text: string;
  choices?: Cell[]; // A..E
  key?: string;
  bobot?: Cell;
  explanation?: Cell;
}

export function createCtx(): SuiteContext {
  return { created: [] as Created[] };
}

let seq = 0;
function tag(): string {
  seq += 1;
  return `${uniqueId("QA18")}-${seq}${Math.random().toString(16).slice(2, 5)}`;
}

async function xlsx(rows: Soal[]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Soal");
  ws.addRow(HEADERS);
  rows.forEach((r, i) => {
    const c = r.choices ?? ["satu", "dua", "tiga", "empat"];
    ws.addRow([i + 1, r.text, c[0], c[1], c[2], c[3], c[4] ?? null, r.key ?? "A", "Pedagogik", r.bobot ?? null, r.explanation ?? null]);
  });
  return Buffer.from(await wb.xlsx.writeBuffer());
}

// `focusTestId` / `focusSelector` scrolls a field inside the modal into view and captures the viewport only.
async function shot(page: Page, nn: string, label: string, focus?: string) {
  if (focus) await page.locator(focus).last().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`, fullPage: !focus });
}
const CHOICES_END = '[data-testid="paket-question-form-input-choice"]';
const EXPLANATION = "#pq-explanation";

function newPaket(ctx: SuiteContext | undefined, role: Role) {
  const t = tag();
  const paket = { role, name: `QA Test Paket Impor Nol ${t}`, code: `QA-${t}`.toUpperCase() };
  (ctx?.created as Created[] | undefined)?.push(paket);
  return paket;
}

// Fresh, empty package per TC so bobot and soal positions are deterministic.
async function adminPaket({ page, ctx }: Args): Promise<AdminPaketSoalDetailPage> {
  const paket = newPaket(ctx, "admin");
  const id = await new AdminPaketSoalListPage(page).createPaket(paket);
  const detail = new AdminPaketSoalDetailPage(page);
  await detail.open(id);
  expect(await detail.totalSoal()).toBe(0);
  return detail;
}

async function instrukturPaket({ page, ctx }: Args): Promise<InstrukturPaketSoalDetailPage> {
  const paket = newPaket(ctx, INSTRUKTUR_ROLE);
  const id = await new InstrukturPaketSoalListPage(page).createPaket({
    name: paket.name,
    code: paket.code,
    kind: "Kuis materi",
    targets: [{ index: 0, target: "1" }],
  });
  const detail = new InstrukturPaketSoalDetailPage(page);
  await detail.open(id);
  return detail;
}

// Upload + preview, then assert the accepted / rejected counts.
async function preview(detail: AdminPaketSoalDetailPage, rows: Soal[], ok: number, rejected: number): Promise<string> {
  const summary = await detail.previewImport(`impor-nol-${tag()}.xlsx`, await xlsx(rows));
  expect(summary).toMatch(new RegExp(`\\b${ok} baris siap di-import, ${rejected} baris ditolak`));
  return summary;
}

async function commit(detail: AdminPaketSoalDetailPage, expected: number) {
  await detail.confirmImport();
  await expect.poll(() => detail.totalSoal()).toBe(expected);
}

async function stored(detail: AdminPaketSoalDetailPage, text: string) {
  await detail.openEdit(text);
  const v = await detail.readForm();
  await detail.closeForm();
  return v;
}

const filled = (choices: string[]) => choices.filter((c) => c !== "");

export async function cleanupCreated(browser: Browser, ctx: SuiteContext): Promise<void> {
  const created = (ctx.created as Created[]) || [];
  for (const paket of created) {
    const context = await browser.newContext({ storageState: authStatePath(paket.role), baseURL: BASE, ignoreHTTPSErrors: true });
    try {
      const page = await context.newPage();
      if (paket.role === "admin") {
        if (!(await new AdminPaketSoalListPage(page).deleteByCode(paket.code))) console.warn(`[cleanup] ${paket.code} still listed`);
      } else {
        const list = new InstrukturPaketSoalListPage(page);
        await list.search(paket.code);
        if (await list.deleteByName(paket.name)) await page.waitForLoadState("networkidle");
        await list.search(paket.code);
        if (await list.rows.count()) console.warn(`[cleanup] ${paket.code} still listed`);
      }
    } catch (e) {
      console.warn(`[cleanup] ${paket.code}: ${(e as Error).message}`);
    } finally {
      await context.close();
    }
  }
}

// ---------------------------------------------------------------- Positive
export async function runTC01P({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const text = `Nol A ${tag()}`;
  await test.step("Unggah soal dengan Pilihan A = 0 (angka)", async () => {
    const summary = await preview(detail, [{ text, choices: [0, "dua", "tiga", "empat"], key: "B" }], 1, 0);
    expect(summary).not.toMatch(/Pilihan A kosong/i);
    await shot(page, "01", "pratinjau-pilihan-a-nol");
  });
  await test.step("Import dan periksa nilai tersimpan", async () => {
    await commit(detail, 1);
    await detail.openEdit(text);
    const v = await detail.readForm();
    expect(filled(v.choices)).toEqual(["0", "dua", "tiga", "empat"]);
    expect(v.keyIndex).toBe(1);
    await shot(page, "02", "pilihan-a-tersimpan", CHOICES_END);
  });
}

export async function runTC02P({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const t = tag();
  const cases = [
    { text: `Nol B ${t}`, choices: ["satu", 0, "tiga", "empat"], key: "B", idx: 1 },
    { text: `Nol C ${t}`, choices: ["satu", "dua", 0, "empat"], key: "C", idx: 2 },
    { text: `Nol D ${t}`, choices: ["satu", "dua", "tiga", 0], key: "D", idx: 3 },
  ];
  await preview(detail, cases, 3, 0);
  await shot(page, "03", "pratinjau-pilihan-bcd-nol");
  await commit(detail, 3);
  for (const c of cases) {
    const v = await stored(detail, c.text);
    expect(filled(v.choices), c.text).toEqual(c.choices.map(String));
    expect(v.keyIndex, c.text).toBe(c.idx);
  }
  await shot(page, "04", "soal-pilihan-bcd-nol");
}

export async function runTC03P({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const text = `Nol E ${tag()}`;
  await preview(detail, [{ text, choices: ["satu", "dua", "tiga", "empat", 0] }], 1, 0);
  await commit(detail, 1);
  await detail.openEdit(text);
  expect((await detail.readForm()).choices).toEqual(["satu", "dua", "tiga", "empat", "0"]);
  await shot(page, "05", "pilihan-e-tersimpan", CHOICES_END);
}

export async function runTC04P({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const text = `Nol pembahasan ${tag()}`;
  await preview(detail, [{ text, explanation: 0 }], 1, 0);
  await commit(detail, 1);
  await detail.openEdit(text);
  expect((await detail.readForm()).explanation).toBe("0");
  await shot(page, "06", "pembahasan-tersimpan", EXPLANATION);
}

export async function runTC05P({ page, ctx }: Args) {
  const detail = await instrukturPaket({ page, ctx });
  const t = tag();
  const rows: Soal[] = [
    { text: `Instruktur A ${t}`, choices: [0, "dua", "tiga", "empat"] },
    { text: `Instruktur E ${t}`, choices: ["satu", "dua", "tiga", "empat", 0], explanation: 0 },
  ];
  await detail.openImport();
  const summary = await detail.uploadImportFile(`impor-nol-${t}.xlsx`, await xlsx(rows));
  expect(summary).toMatch(/\b2 baris siap di-import, 0 baris ditolak/);
  await shot(page, "07", "pratinjau-instruktur");
  await detail.confirmImport("append");
  await expect.poll(() => detail.totalSoal()).toBe(2);
  await detail.openEditSoal(0);
  expect(filled((await detail.readForm()).choices)).toEqual(["0", "dua", "tiga", "empat"]);
  await detail.cancelSoalForm();
  await page.locator("#pq-kategori").waitFor({ state: "hidden" });
  await detail.openEditSoal(1);
  const second = await detail.readForm();
  expect(second.choices).toEqual(["satu", "dua", "tiga", "empat", "0"]);
  expect(second.explanation).toBe("0");
  await shot(page, "08", "instruktur-tersimpan", EXPLANATION);
}

export async function runTC06P({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const t = tag();
  const rows = [
    { text: `Bobot satu ${t}`, bobot: 0 },
    { text: `Bobot dua ${t}`, bobot: 0 },
  ];
  await preview(detail, rows, 2, 0);
  await commit(detail, 2);
  for (const r of rows) expect(await detail.bobot(r.text), r.text).toBe(50);
  await shot(page, "09", "bobot-dibagi-rata");
}

// ---------------------------------------------------------------- Negative
async function rejectedEmpty({ page, ctx }: Args, choices: Cell[], letter: string) {
  const detail = await adminPaket({ page, ctx });
  const summary = await preview(detail, [{ text: `Kosong ${letter} ${tag()}`, choices, key: "B" }], 0, 1);
  expect(summary).toMatch(new RegExp(`Pilihan ${letter} kosong`, "i"));
  await page.reload({ waitUntil: "networkidle" });
  expect(await detail.totalSoal()).toBe(0);
}

export async function runTC07N(args: Args) {
  await rejectedEmpty(args, [null, "dua", "tiga", "empat"], "A");
}

export async function runTC08N(args: Args) {
  await rejectedEmpty(args, ["satu", "dua", "tiga", null], "D");
}

export async function runTC09N({ page, ctx }: Args) {
  const detail = await instrukturPaket({ page, ctx });
  const t = tag();
  await detail.openImport();
  const summary = await detail.uploadImportFile(
    `impor-nol-${t}.xlsx`,
    await xlsx([
      { text: `Campur nol ${t}`, choices: [0, "dua", "tiga", "empat"] },
      { text: `Campur kosong ${t}`, choices: [null, "dua", "tiga", "empat"] },
    ]),
  );
  expect(summary).toMatch(/\b1 baris siap di-import, 1 baris ditolak/);
  expect(summary).toMatch(/Pilihan A kosong/i);
  await detail.confirmImport("append");
  await expect.poll(() => detail.totalSoal()).toBe(1);
  const texts = (await detail.soalRows()).map((r) => r.text).join("|");
  expect(texts).toContain(`Campur nol ${t}`);
  expect(texts).not.toContain(`Campur kosong ${t}`);
}

export async function runTC10N({ page, ctx }: Args) {
  const dialogs: string[] = [];
  const serverErrors: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });
  page.on("response", (r) => {
    if (r.status() >= 500) serverErrors.push(`${r.status()} ${r.url()}`);
  });
  const detail = await adminPaket({ page, ctx });
  const text = `XSS ${tag()}`;
  await preview(detail, [{ text, choices: ["<img src=x onerror=alert(1)>", "dua", "tiga", "empat"], explanation: "<script>alert(1)</script>" }], 1, 0);
  await commit(detail, 1);
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  await detail.openEdit(text);
  await detail.readForm();
  await detail.closeForm();
  await detail.previewLink.click();
  await page.waitForLoadState("networkidle");
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  expect(dialogs).toEqual([]);
  expect(serverErrors).toEqual([]);
}

// ---------------------------------------------------------------- Edge
export async function runTC11E({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const text = `Kunci E nol ${tag()}`;
  await preview(detail, [{ text, choices: ["satu", "dua", "tiga", "empat", 0], key: "E" }], 1, 0);
  await commit(detail, 1);
  const v = await stored(detail, text);
  expect(v.choices[4]).toBe("0");
  expect(v.keyIndex).toBe(4);
}

export async function runTC12E({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const text = `E kosong ${tag()}`;
  await preview(detail, [{ text }], 1, 0);
  await commit(detail, 1);
  const v = await stored(detail, text);
  expect(filled(v.choices)).toEqual(["satu", "dua", "tiga", "empat"]);
  expect(v.explanation).toBe("");
}

export async function runTC13E({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const text = `Mengandung nol ${tag()}`;
  await preview(detail, [{ text, choices: ["0", "00", 0.5, 10] }], 1, 0);
  await commit(detail, 1);
  expect(filled((await stored(detail, text)).choices)).toEqual(["0", "00", "0.5", "10"]);
}

export async function runTC14E({ page, ctx }: Args) {
  const detail = await adminPaket({ page, ctx });
  const t = tag();
  const rows = [
    { text: `Bobot terisi ${t}`, bobot: 40 },
    { text: `Bobot nol ${t}`, bobot: 0 },
  ];
  await preview(detail, rows, 2, 0);
  await commit(detail, 2);
  expect(await detail.bobot(rows[0].text)).toBe(40);
  expect(await detail.bobot(rows[1].text)).toBe(60);
}
