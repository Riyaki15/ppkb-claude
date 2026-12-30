// Consumers of the Kompetensi master: import into a course, paket soal questions, and quiz questions.
// PURE MODULE: no test() registration.
import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import { getPath, ID_RE, postForm } from "../helpers/course-content-api";
import {
  clearQaSections,
  createQuiz,
  findSection,
  K_DASMEN,
  K_FASIL,
  K_SEMUA,
  K_STARTED,
  openSections,
  sectionItems,
  sectionsOf,
} from "../helpers/kompetensi-course";
import {
  addMateri,
  addSubMateri,
  asRole,
  BASE,
  confirmRowAction,
  ensureKategori,
  ensureKompetensi,
  ensureMain,
  ensureMateri,
  fillKompetensiForm,
  findKompetensiId,
  LIST,
  MATERI_A,
  MATERI_B,
  materiRow,
  openMateri,
  PREFIX,
  STAMP,
  SUB_A,
  submitAndWait,
  subRow,
  type Kompetensi,
  type KompetensiCtx,
} from "../helpers/kompetensi-data";
import { ImportKompetensiPage } from "../pages/moderation/all-courses/[courseId]/import-kompetensi/ImportKompetensiPage";
import { KompetensiListPage } from "../pages/moderation/kompetensi/KompetensiListPage";
import { AdminPaketSoalListPage } from "../pages/moderation/paket-soal/AdminPaketSoalListPage";
import { AdminPaketSoalDetailPage } from "../pages/moderation/paket-soal/[paketId]/AdminPaketSoalDetailPage";
import { shot } from "./master-kompetensi.flows";

type Args = { page: Page; ctx: KompetensiCtx };

const SUB_B = `${PREFIX} Sub B1 ${STAMP}`;
export const PAKET_CODE = `${PREFIX}-${STAMP}`;
const SOAL_TEXT = `${PREFIX} Soal berlabel ${STAMP}`;

const note = (description: string) => test.info().annotations.push({ type: "actual", description });

// ---------------------------------------------------------------- shared preconditions

// Opens the import page of a course that has no QA section yet, with the main kompetensi ready.
async function openImport({ page, ctx }: Args, course = K_DASMEN) {
  const main = await ensureMain(page, ctx);
  await clearQaSections(page, course);
  const imp = new ImportKompetensiPage(page);
  await imp.open(course);
  await expect(imp.heading).toBeVisible();
  return { main, imp };
}

async function importMain(args: Args, course = K_DASMEN) {
  const { main, imp } = await openImport(args, course);
  await imp.moda("daring").check();
  await imp.checkbox(main.name).check();
  await imp.submit.click();
  await args.page.waitForURL(/\/sections\//);
  return main;
}

async function ensureImported(args: Args) {
  const main = await ensureMain(args.page, args.ctx);
  if (!(await findSection(args.page, K_DASMEN, main.name))) return importMain(args);
  return main;
}

// Pedagogik x SEMUA helper: the paket soal form only offers kompetensi named Pedagogik or Profesional.
async function ensurePaketKompetensi(page: Page): Promise<Kompetensi> {
  const found = await findKompetensiId(page, "Pedagogik", "SEMUA");
  if (found) {
    await openMateri(page, found);
    const texts = await page.getByTestId(/^materi-row-[0-9a-f-]{36}$/).allInnerTexts();
    if (texts.some((t) => !t.includes(PREFIX))) throw new Error("Pedagogik x SEMUA holds non-QA data, not touching it");
  }
  let id = found;
  if (!id) {
    await page.goto(LIST, { waitUntil: "domcontentloaded" });
    await page.getByTestId("kompetensi-btn-create").click();
    await fillKompetensiForm(page, { name: "Pedagogik", kelompok: "SEMUA" });
    await page.getByTestId("kompetensi-form-btn-submit").click();
    await page.waitForURL(/\/kompetensi\/\d+\/materi\//);
    id = (page.url().match(/kompetensi\/(\d+)\/materi/) ?? [])[1] ?? "";
  }
  await ensureMateri(page, id);
  return { id, name: "Pedagogik", kelompok: "SEMUA" };
}

async function ensurePaket(page: Page): Promise<string> {
  const list = new AdminPaketSoalListPage(page);
  const row = await list.findByCode(PAKET_CODE);
  return row ? row.id : list.createPaket({ name: `${PREFIX} Paket ${STAMP}`, code: PAKET_CODE });
}

// ---------------------------------------------------------------- question form (paket soal)

const select = (page: Page, field: "kategori" | "kompetensi" | "materi" | "sub-materi") =>
  page.getByTestId(`paket-question-form-select-${field}`);

const optionTexts = async (page: Page, field: "materi" | "sub-materi") =>
  (await select(page, field).locator("option").evaluateAll((els) =>
    els.filter((e) => (e as HTMLOptionElement).value && !(e as HTMLOptionElement).hidden).map((e) => (e.textContent ?? "").trim()),
  )) as string[];

async function openAddSoal(page: Page, paketId: string) {
  const detail = new AdminPaketSoalDetailPage(page);
  await detail.open(paketId);
  await page.getByTestId("paket-detail-tamsoal").click();
  await page.locator("#pq-kategori").waitFor();
  await page.locator(".ck-editor__editable").first().waitFor();
  return detail;
}

async function pickLabels(page: Page, kompetensiId: string, materi: string, sub?: string) {
  await select(page, "kategori").selectOption("1");
  await select(page, "kompetensi").selectOption(kompetensiId);
  await select(page, "materi").selectOption({ label: materi });
  if (sub) await select(page, "sub-materi").selectOption({ label: sub });
}

async function fillSoal(page: Page, text: string) {
  await page.locator(".ck-editor__editable").first().click();
  await page.keyboard.type(text);
  const choices = page.getByTestId("paket-question-form-input-choice");
  for (const [i, value] of ["Satu", "Dua", "Tiga", "Empat"].entries()) await choices.nth(i).fill(value);
  await page.getByTestId("paket-question-form-radio-key").nth(0).check();
  await page.getByTestId("paket-question-form-input-points").fill("100");
}

async function saveSoal(page: Page) {
  return submitAndWait(page, () => page.getByTestId("paket-question-form-btn-submit").click());
}

async function ensureSoal({ page }: Args) {
  const kompetensi = await ensurePaketKompetensi(page);
  const paketId = await ensurePaket(page);
  const detail = new AdminPaketSoalDetailPage(page);
  await detail.open(paketId);
  if (!(await detail.card(SOAL_TEXT).count())) {
    await openAddSoal(page, paketId);
    await pickLabels(page, kompetensi.id, MATERI_A, SUB_A);
    await fillSoal(page, SOAL_TEXT);
    await saveSoal(page);
    await detail.open(paketId);
  }
  return { kompetensi, paketId, detail };
}

// ---------------------------------------------------------------- import

export async function runTC13P(args: Args) {
  const { page } = args;
  const { main, imp } = await openImport(args);
  await test.step("Kelompok terkunci sesuai kursus", async () => {
    await expect(imp.kelompok("dasmen")).toBeChecked();
    await expect(imp.kelompok("paud")).toBeDisabled();
    await expect(imp.kelompok("diksus")).toBeDisabled();
  });
  await imp.moda("daring").check();
  const option = imp.option(main.name);
  await expect(option).toContainText("2 materi");
  await expect(option).toContainText(MATERI_A);
  await expect(option).toContainText(MATERI_B);
  await expect(option).toContainText("5 JP");
  await expect(imp.previewEmpty).toBeVisible();
  await imp.checkbox(main.name).check();
  await expect(imp.previewRows).toHaveCount(1);
  await expect(imp.totalJp).toHaveText("5");
  expect(await imp.previewMateriNames()).toEqual([MATERI_A, MATERI_B]);
  await shot(page, "positive-20-import-pratinjau");
  await imp.checkbox(main.name).uncheck();
  await expect(imp.previewRows).toHaveCount(0);
  await expect(imp.previewEmpty).toBeVisible();
}

export async function runTC14P(args: Args) {
  const { page } = args;
  const { main, imp } = await openImport(args);
  await imp.moda("daring").check();
  await imp.checkbox(main.name).check();
  await imp.moveMateriDown(0);
  await expect.poll(() => imp.previewMateriNames()).toEqual([MATERI_B, MATERI_A]);
  await shot(page, "positive-21-import-urutan-diubah");
  await imp.submit.click();
  await page.waitForURL(/\/sections\//);
  const section = await findSection(page, K_DASMEN, main.name);
  expect(section, "Bagian bernama kompetensi terbentuk").toBeTruthy();
  const items = await sectionItems(page, section!.id);
  note(`Struktur Bagian: ${items.map((i) => `${i.kind}:${i.title}${i.type ? `(${i.type})` : ""}`).join(" > ")}`);
  expect(items.filter((i) => i.kind === "materi").map((i) => i.title)).toEqual([MATERI_B, MATERI_A]);
  const lessons = items.filter((i) => i.kind === "lesson");
  expect(lessons.map((i) => i.title)).toEqual([SUB_A]);
  expect(lessons[0].type).toBe("PDF");
  await page.locator(`#section-${section!.id}`).scrollIntoViewIfNeeded();
  await shot(page, "positive-22-import-hasil");
}

export async function runTC15P(args: Args) {
  const { page } = args;
  const main = await ensureImported(args);
  const section = (await findSection(page, K_DASMEN, main.name))!;
  const root = page.locator(`#section-${section.id}`);
  const titles = {
    section: `${PREFIX} Bagian diubah ${STAMP}`,
    materi: `${PREFIX} Materi diubah ${STAMP}`,
    lesson: `${PREFIX} Pelajaran diubah ${STAMP}`,
  };
  const items = await sectionItems(page, section.id);
  const materiA = items.find((i) => i.kind === "materi" && i.title === MATERI_A)!;
  const lesson = items.find((i) => i.kind === "lesson")!;

  await test.step("Ubah judul Bagian", async () => {
    await root.getByTestId("fasilitator-section-item-btn-edit").first().click();
    await root.getByTestId("fasilitator-section-item-input-title").first().fill(titles.section);
    await submitAndWait(page, () => root.getByTestId("fasilitator-section-item-btn-submit").first().click());
  });
  await test.step("Ubah judul Materi", async () => {
    await openSections(page, K_DASMEN);
    const form = root.getByTestId("fasilitator-materi-form-edit").filter({ has: page.locator(`#materi-title-${materiA.id}`) });
    const index = (await sectionItems(page, section.id)).filter((i) => i.kind === "materi").findIndex((i) => i.id === materiA.id);
    await root.getByTestId("fasilitator-materi-btn-edit").nth(index).click();
    await form.getByTestId("fasilitator-materi-input-title").fill(titles.materi);
    await submitAndWait(page, () => form.getByTestId("fasilitator-materi-btn-save").click());
  });
  await test.step("Ubah judul Pelajaran", async () => {
    await page.goto(`${K_DASMEN}/lesson/${lesson.id}/edit/`, { waitUntil: "networkidle" });
    const form = page.locator("form").filter({ has: page.locator('input[name="title"]') }).first();
    await form.locator('input[name="title"]').fill(titles.lesson);
    await submitAndWait(page, () => form.locator('button[type="submit"]').first().click());
  });

  await openSections(page, K_DASMEN);
  const after = await sectionItems(page, section.id);
  expect((await sectionsOf(page, K_DASMEN)).find((s) => s.id === section.id)?.title).toBe(titles.section);
  expect(after.map((i) => i.title)).toEqual(expect.arrayContaining([titles.materi, titles.lesson]));
  await shot(page, "positive-23-hasil-import-diedit");

  await openMateri(page, main.id);
  await expect(materiRow(page, MATERI_A)).toBeVisible();
  await expect(subRow(page, SUB_A)).toHaveCount(1);
  await expect(page.getByText(titles.materi)).toHaveCount(0);
  await shot(page, "positive-24-master-tidak-berubah");
}

export async function runTC16P({ page, browser, ctx }: Args & { browser: Browser }) {
  const main = await ensureMain(page, ctx);
  await asRole(browser, "fasilitator", async (fas) => {
    const { imp } = await (async () => {
      await clearQaSections(fas, K_FASIL);
      const importPage = new ImportKompetensiPage(fas);
      await importPage.open(K_FASIL);
      await expect(importPage.heading).toBeVisible();
      return { imp: importPage };
    })();
    await imp.moda("daring").check();
    await imp.chooseKelompok("dasmen");
    await imp.checkbox(main.name).check();
    await shot(fas, "positive-25-fasilitator-pratinjau");
    await imp.submit.click();
    await fas.waitForURL(/\/sections\//);
    const section = await findSection(fas, K_FASIL, main.name);
    expect(section, "Bagian hasil import di kursus fasilitator").toBeTruthy();
    const items = await sectionItems(fas, section!.id);
    expect(items.filter((i) => i.kind === "materi").map((i) => i.title)).toEqual([MATERI_A, MATERI_B]);
    await shot(fas, "positive-26-fasilitator-hasil");
  });
}

export async function runTC35N(args: Args) {
  const { page } = args;
  const main = await ensureImported(args);
  const list = new KompetensiListPage(page);
  await list.open(`q=${encodeURIComponent(main.name)}`);
  await list.openDelete(list.row(main.name, "DASMEN"));
  const modal = (await list.modal.innerText()).replace(/\s+/g, " ").trim();
  const confirm = page.getByTestId("kompetensi-confirm-btn-submit");
  const usable = (await confirm.count()) > 0 && (await confirm.isEnabled());
  if (usable) await submitAndWait(page, () => confirm.click());
  const after = (await list.modal.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
  const direct = await postForm(page, `/moderation/hx/kompetensi/${main.id}/delete/`);
  const body = (await direct.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
  note(`Dialog: "${modal}" | tombol konfirmasi ${usable ? "aktif" : "tidak ada/disabled"} | setelah klik: "${after}" | POST langsung ${direct.status()}: "${body}"`);
  expect(await findKompetensiId(page, main.name, "DASMEN"), "kompetensi tetap ada").toBe(main.id);
  expect(`${modal} ${after} ${body}`, "pesan menyebut pemakaian di Program Kursus").toMatch(/Program Kursus/i);
}

export async function runTC38N({ page, browser, ctx }: Args & { browser: Browser }) {
  const main = await ensureMain(page, ctx);
  await openMateri(page, main.id);
  const materiId = ((await materiRow(page, MATERI_A).getAttribute("data-testid")) ?? "").replace("materi-row-", "");
  await clearQaSections(page, K_DASMEN);
  const before = (await sectionsOf(page, K_DASMEN)).map((s) => s.id);
  const payload = JSON.stringify({ moda: "daring", kelompok: "DASMEN", items: [{ kompetensi: main.id, materi: [materiId] }] });
  const courseId = new RegExp(ID_RE).exec(K_DASMEN)![0];
  const results: { label: string; status: number }[] = [];
  for (const role of ["instruktur", "peserta", "fasilitator"] as const) {
    await asRole(browser, role, async (other) => {
      await other.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
      for (const base of [`/moderation/all-courses/${courseId}`, `/fasilitator/courses/${courseId}`]) {
        results.push({ label: `${role} GET ${base.split("/")[1]}`, status: (await getPath(other, `${base}/import-kompetensi/`)).status() });
        const post = await postForm(other, `${base}/import-kompetensi/simpan/`, { payload });
        results.push({ label: `${role} POST ${base.split("/")[1]}`, status: post.status() });
      }
    });
  }
  note(results.map((r) => `${r.label} ${r.status}`).join("; "));
  expect((await sectionsOf(page, K_DASMEN)).map((s) => s.id), "konten kursus tidak berubah").toEqual(before);
  expect(results.filter((r) => ![403, 404].includes(r.status))).toEqual([]);
}

export async function runTC39N(args: Args) {
  const { page } = args;
  const { imp } = await openImport(args);
  const before = (await sectionsOf(page, K_DASMEN)).length;
  await imp.open(K_DASMEN);
  await imp.moda("daring").check();
  if (await imp.submit.isEnabled()) await imp.submit.click();
  await expect(imp.emptyError).toBeVisible();
  await expect(imp.emptyError).toHaveText("Pilih minimal satu kompetensi untuk diimpor.");
  await expect(page).toHaveURL(/import-kompetensi/);
  expect((await sectionsOf(page, K_DASMEN)).length).toBe(before);
}

export async function runTC40N(args: Args) {
  const { page } = args;
  const { main, imp } = await openImport(args);
  const setActive = async (active: boolean) => {
    const list = new KompetensiListPage(page);
    await list.open(`q=${encodeURIComponent(main.name)}`);
    await list.openEdit(list.row(main.name, "DASMEN"));
    await fillKompetensiForm(page, { active });
    await submitAndWait(page, () => page.getByTestId("kompetensi-form-btn-submit").click());
  };
  const toggleB = async () => {
    await openMateri(page, main.id);
    await confirmRowAction(page, materiRow(page, MATERI_B).getByTestId("materi-row-btn-toggle"));
  };
  await toggleB();
  try {
    await imp.open(K_DASMEN);
    await imp.moda("daring").check();
    await expect(imp.option(main.name)).toContainText("1 materi");
    await imp.checkbox(main.name).check();
    expect(await imp.previewMateriNames()).toEqual([MATERI_A]);
    await expect(page.getByText(MATERI_B)).toHaveCount(0);
    await setActive(false);
    try {
      await imp.open(K_DASMEN);
      await imp.moda("daring").check();
      await expect(imp.option(main.name)).toHaveCount(0);
    } finally {
      await setActive(true);
    }
  } finally {
    await toggleB();
  }
  await imp.open(K_DASMEN);
  await imp.moda("daring").check();
  await expect(imp.option(main.name)).toContainText("2 materi");
}

export async function runTC41N(args: Args) {
  const { page, ctx } = args;
  const main = await ensureMain(page, ctx);
  const name = await ensureKategori(page, ctx);
  const paud = await ensureKompetensi(page, ctx, "paud", name, "PAUD");
  await openMateri(page, paud.id);
  const materiName = `${PREFIX} Materi PAUD ${STAMP}`;
  if (!(await materiRow(page, materiName).count())) await addMateri(page, materiName, 2, 0);
  const materiId = ((await materiRow(page, materiName).getAttribute("data-testid")) ?? "").replace("materi-row-", "");
  await clearQaSections(page, K_DASMEN);
  const before = (await sectionsOf(page, K_DASMEN)).map((s) => s.id);
  const results: string[] = [];
  try {
    for (const kelompok of ["DASMEN", "PAUD"]) {
      const payload = JSON.stringify({ moda: "daring", kelompok, items: [{ kompetensi: paud.id, materi: [materiId] }] });
      const res = await postForm(page, `${K_DASMEN}/import-kompetensi/simpan/`, { payload });
      const sections = await sectionsOf(page, K_DASMEN);
      const added = sections.filter((s) => !before.includes(s.id)).map((s) => s.title);
      results.push(`kelompok=${kelompok}: HTTP ${res.status()}, Bagian baru [${added.join(", ")}]`);
      expect.soft(added, `payload PAUD (kelompok=${kelompok}) ditolak`).toEqual([]);
    }
  } finally {
    note(`${results.join("; ")} (kompetensi utama ${main.name} tidak diikutkan)`);
    await clearQaSections(page, K_DASMEN);
  }
}

export async function runTC42N(args: Args) {
  const { page } = args;
  const imp = new ImportKompetensiPage(page);
  await imp.open(K_STARTED);
  await expect(imp.lockedText).toHaveText("Import tidak bisa dilakukan setelah kelas dimulai.");
  await expect(imp.submit).toBeDisabled();
  note("Tombol disabled dan teks sesuai. ⛔ Request simpan tidak dikirim: tidak ada kursus uji QA yang kelasnya sudah dimulai (Pre-Condition 6).");
}

export async function runTC50E(args: Args) {
  const { page } = args;
  const { main, imp } = await openImport(args);
  await imp.moda("daring").check();
  await imp.checkbox(main.name).check();
  await imp.moveMateriDown(0);
  await expect.poll(() => imp.previewMateriNames()).toEqual([MATERI_B, MATERI_A]);
  await imp.resetOrderButton.click();
  await expect.poll(() => imp.previewMateriNames()).toEqual([MATERI_A, MATERI_B]);
  await imp.moveMateriDown(0);
  await openMateri(page, main.id);
  const names = await page.getByTestId(/^materi-row-[0-9a-f-]{36}$/).allInnerTexts();
  expect(names.findIndex((t) => t.includes(MATERI_A))).toBeLessThan(names.findIndex((t) => t.includes(MATERI_B)));
}

export async function runTC51E({ page }: Args) {
  const imp = new ImportKompetensiPage(page);
  await imp.open(K_SEMUA);
  await imp.chooseKelompok("paud");
  const seen: string[] = [];
  for (const moda of ["daring", "luring"] as const) {
    await imp.moda(moda).check();
    const count = await imp.options.count();
    if (count === 0) {
      await expect(imp.emptyState).toContainText(`Belum ada kompetensi aktif dengan JP ${moda}`, { ignoreCase: true });
      await expect(imp.emptyState).toContainText("PAUD");
      seen.push(`${moda}: empty state`);
    } else {
      const texts = await imp.options.allInnerTexts();
      expect(texts.every((t) => !/(^|\s)0 JP/.test(t))).toBe(true);
      seen.push(`${moda}: ${count} kompetensi, semua ber-JP > 0`);
    }
  }
  note(seen.join("; "));
}

// ---------------------------------------------------------------- paket soal

export async function runTC17P(args: Args) {
  const { page } = args;
  const kompetensi = await ensurePaketKompetensi(page);
  const paketId = await ensurePaket(page);
  const detail = await openAddSoal(page, paketId);
  await select(page, "kategori").selectOption("1");
  await expect(select(page, "materi")).toBeDisabled();
  await expect(select(page, "sub-materi")).toBeDisabled();
  await select(page, "kompetensi").selectOption(kompetensi.id);
  await expect(select(page, "materi")).toBeEnabled();
  await expect(select(page, "sub-materi")).toBeDisabled();
  const materi = await optionTexts(page, "materi");
  expect(materi.filter((t) => t === MATERI_A)).toHaveLength(1);
  expect(materi.every((t) => t.startsWith(PREFIX))).toBe(true);
  await select(page, "materi").selectOption({ label: MATERI_A });
  await expect(select(page, "sub-materi")).toBeEnabled();
  expect(await optionTexts(page, "sub-materi")).toEqual([SUB_A]);
  await select(page, "sub-materi").selectOption({ label: SUB_A });
  await fillSoal(page, SOAL_TEXT);
  await shot(page, "positive-27-tambah-soal-berlabel");
  await saveSoal(page);
  await detail.open(paketId);
  await expect(detail.card(SOAL_TEXT)).toHaveCount(1);
  await shot(page, "positive-28-soal-tersimpan");
}

export async function runTC18P(args: Args) {
  const { page } = args;
  const { kompetensi, paketId, detail } = await ensureSoal(args);
  await detail.openEdit(SOAL_TEXT);
  await expect(select(page, "kategori")).toHaveValue("1");
  await expect(select(page, "kompetensi")).toHaveValue(kompetensi.id);
  await expect(select(page, "materi").locator("option:checked")).toHaveText(MATERI_A);
  await expect(select(page, "sub-materi").locator("option:checked")).toHaveText(SUB_A);
  expect((await detail.readForm()).choices.slice(0, 4)).toEqual(["Satu", "Dua", "Tiga", "Empat"]);
  await shot(page, "positive-29-edit-soal-terisi");
  await select(page, "materi").selectOption("");
  await saveSoal(page);
  await detail.open(paketId);
  await detail.openEdit(SOAL_TEXT);
  await expect(select(page, "kompetensi")).toHaveValue(kompetensi.id);
  await expect(select(page, "materi")).toHaveValue("");
  await expect(select(page, "sub-materi")).toHaveValue("");
  await shot(page, "positive-30-soal-tanpa-materi");
}

export async function runTC43N({ page }: Args) {
  const kompetensi = await ensurePaketKompetensi(page);
  await openMateri(page, kompetensi.id);
  if (!(await subRow(page, SUB_B).count())) await addSubMateri(page, MATERI_B, SUB_B);
  const paketId = await ensurePaket(page);
  const detail = await openAddSoal(page, paketId);
  await pickLabels(page, kompetensi.id, MATERI_B);
  const subB = await select(page, "sub-materi").locator("option", { hasText: SUB_B }).getAttribute("value");
  expect(subB).toBeTruthy();
  await select(page, "materi").selectOption({ label: MATERI_A });
  const text = `${PREFIX} Soal sub materi silang ${STAMP}`;
  await fillSoal(page, text);
  // Force the sub materi of materi B into the request although materi A is selected.
  await select(page, "sub-materi").evaluate((el, value) => {
    const element = el as HTMLSelectElement;
    const option = Array.from(element.options).find((o) => o.value === value)!;
    option.hidden = false;
    option.disabled = false;
    option.selected = true;
  }, subB!);
  const request = page.waitForRequest((r) => r.method() === "POST" && /question\/create/.test(r.url()));
  const status = await saveSoal(page);
  expect(decodeURIComponent((await request).postData() ?? "")).toContain(subB!);
  const message = (await page.locator("#paket-modal-body").innerText().catch(() => "")).replace(/\s+/g, " ");
  await detail.open(paketId);
  const saved = await detail.card(text).count();
  let stored = "soal tidak tersimpan";
  if (saved) {
    await detail.openEdit(text);
    stored = `soal tersimpan, materi="${await select(page, "materi").locator("option:checked").innerText()}", sub="${await select(page, "sub-materi").locator("option:checked").innerText()}"`;
  }
  note(`HTTP ${status}; ${stored}; pesan: ${message.match(/[^.]*(sub materi|tidak valid)[^.]*\./i)?.[0] ?? "-"}`);
  expect(saved, "request dengan sub materi milik materi lain ditolak").toBe(0);
}

export async function runTC49E({ page }: Args) {
  const kompetensi = await ensurePaketKompetensi(page);
  const paketId = await ensurePaket(page);
  await openAddSoal(page, paketId);
  await pickLabels(page, kompetensi.id, MATERI_A, SUB_A);
  await select(page, "materi").selectOption({ label: MATERI_B });
  await expect(select(page, "sub-materi")).toHaveValue("");
  await select(page, "materi").selectOption({ label: MATERI_A });
  await select(page, "sub-materi").selectOption({ label: SUB_A });
  const other = await select(page, "kompetensi")
    .locator("option")
    .evaluateAll((els, own) => els.map((e) => (e as HTMLOptionElement).value).find((v) => v && v !== own), kompetensi.id);
  await select(page, "kompetensi").selectOption(other!);
  await expect(select(page, "materi")).toHaveValue("");
  await expect(select(page, "sub-materi")).toHaveValue("");
  await expect(select(page, "sub-materi")).toBeDisabled();
}

export async function runTC52E({ page }: Args) {
  const kompetensi = await ensurePaketKompetensi(page);
  const paketId = await ensurePaket(page);
  const setActive = async (active: boolean) => {
    const list = new KompetensiListPage(page);
    await list.open("kelompok=SEMUA&q=Pedagogik");
    await list.openEdit(list.row("Pedagogik"));
    await fillKompetensiForm(page, { active });
    await submitAndWait(page, () => page.getByTestId("kompetensi-form-btn-submit").click());
  };
  await setActive(false);
  try {
    await openAddSoal(page, paketId);
    await select(page, "kategori").selectOption("1");
    await expect(select(page, "kompetensi").locator(`option[value="${kompetensi.id}"]`)).toHaveCount(0);
    await expect(page.locator("#paket-modal-body option", { hasText: MATERI_A })).toHaveCount(0);
  } finally {
    await setActive(true);
  }
  await openAddSoal(page, paketId);
  await select(page, "kategori").selectOption("1");
  await expect(select(page, "kompetensi").locator(`option[value="${kompetensi.id}"]`)).toHaveCount(1);
}

// ---------------------------------------------------------------- quiz builder

const quiz = (page: Page, id: string) => page.getByTestId(`quiz-builder-${id}`);

async function addQuizQuestion(page: Page, text: string) {
  const form = quiz(page, "form-question-create");
  const editor = form.locator(".ck-editor__editable");
  await editor.first().click();
  await page.keyboard.type(text);
  const choices = quiz(page, "input-choice");
  for (const [i, value] of ["Satu", "Dua", "Tiga", "Empat"].entries()) await form.getByTestId("quiz-builder-input-choice").nth(i).fill(value);
  await expect(choices.first()).toHaveValue("Satu");
  await form.getByTestId("quiz-builder-radio-correct-choice").nth(0).check();
  await submitAndWait(page, () => quiz(page, "btn-submit-2").click());
}

const questionCard = (page: Page, text: string) =>
  // The list wrapper id also starts with "question-", so take the innermost match: the card itself.
  page.locator('div[id^="question-"]').filter({ has: page.getByTestId("question-item-text").filter({ hasText: text }) }).last();

const count = async (page: Page, id: "text-question-count" | "text-total-points") =>
  Number(((await quiz(page, id).innerText()).match(/\d+(?:[.,]\d+)?/) ?? ["0"])[0].replace(",", "."));

export async function runTC20P(args: Args) {
  const { page, ctx } = args;
  const main = await ensureMain(page, ctx);
  const editor = await createQuiz(page, K_DASMEN, "Dropdown");
  ctx.quizEditor = editor;
  const kompetensi = quiz(page, "select-kompetensi");
  const materi = quiz(page, "select-materi");
  const sub = quiz(page, "select-sub-materi");
  await expect(materi).toBeDisabled();
  await expect(sub).toBeDisabled();
  const offered = await kompetensi.locator("option").evaluateAll((els) => els.map((e) => (e as HTMLOptionElement).value).filter(Boolean));
  const allowed: string[] = [];
  for (const kelompok of ["DASMEN", "SEMUA"]) {
    const other = await page.context().newPage();
    await other.goto(`${BASE}${LIST}?kelompok=${kelompok}&status=aktif`, { waitUntil: "domcontentloaded" });
    allowed.push(
      ...(await other.getByTestId(/^kompetensi-row-\d+$/).evaluateAll((trs) =>
        trs.map((tr) => (tr.getAttribute("data-testid") ?? "").replace("kompetensi-row-", "")),
      )),
    );
    await other.close();
  }
  expect(offered).toContain(main.id);
  expect(offered.filter((id) => !allowed.includes(id)), "hanya kelompok kursus dan Semua").toEqual([]);
  await kompetensi.selectOption(main.id);
  await expect(materi).toBeEnabled();
  await expect(sub).toBeDisabled();
  await materi.selectOption({ label: MATERI_A });
  await expect(sub).toBeEnabled();
  await sub.selectOption({ label: SUB_A });
  await shot(page, "positive-31-kuis-dropdown-berjenjang");
  const text = `${PREFIX} Soal kuis ${STAMP}`;
  await addQuizQuestion(page, text);
  await page.goto(editor, { waitUntil: "networkidle" });
  const card = questionCard(page, text);
  await expect(page.getByTestId("question-item-text").filter({ hasText: text })).toHaveCount(1);
  await card.getByTestId("question-item-btn-edit").click();
  const saved = (name: string) => card.locator(`select[name="${name}"] option:checked`);
  await expect(saved("kompetensi")).toHaveText(main.name);
  await expect(card.locator('select[name="kompetensi"]')).toHaveValue(main.id);
  await expect(saved("materi")).toHaveText(MATERI_A);
  await expect(saved("sub_materi")).toHaveText(SUB_A);
  await shot(page, "positive-32-kuis-soal-tersimpan");
}

export async function runTC21P(args: Args) {
  const { page, ctx } = args;
  await ensureMain(page, ctx);
  const editor = await createQuiz(page, K_DASMEN, "Bobot");
  const kompetensiValues = await quiz(page, "select-kompetensi").locator("option").count();
  expect(kompetensiValues).toBeGreaterThan(1);
  await expect(page.locator('input[name="question_count"], input[name="total_points"]')).toHaveCount(0);
  const before = { soal: await count(page, "text-question-count"), bobot: await count(page, "text-total-points") };
  await shot(page, "positive-33-pengaturan-sebelum");
  const text = `${PREFIX} Soal bobot ${STAMP}`;
  await addQuizQuestion(page, text);
  await page.goto(editor, { waitUntil: "networkidle" });
  expect(await count(page, "text-question-count")).toBe(before.soal + 1);
  expect(await count(page, "text-total-points")).toBeGreaterThan(before.bobot);
  await shot(page, "positive-34-pengaturan-setelah-tambah");
  page.once("dialog", (dialog) => void dialog.accept());
  const deleteUrl = await questionCard(page, text).getByTestId("question-item-btn-question-delete").getAttribute("hx-post");
  const removal = page.waitForResponse((r) => r.request().method() !== "GET" && /delete/.test(r.url()));
  await questionCard(page, text).getByTestId("question-item-btn-question-delete").click();
  const removed = await removal;
  note(
    `Tambah soal: Jumlah Soal ${before.soal} -> ${before.soal + 1}, bobot naik. Tombol Hapus memanggil POST ${deleteUrl} -> HTTP ${removed.status()}`,
  );
  expect(removed.status(), "request hapus soal berhasil").toBeLessThan(400);
  await page.waitForLoadState("networkidle");
  await page.goto(editor, { waitUntil: "networkidle" });
  expect(await count(page, "text-question-count")).toBe(before.soal);
  expect(await count(page, "text-total-points")).toBe(before.bobot);
  await shot(page, "positive-35-pengaturan-setelah-hapus");
}

export async function runTC22P(args: Args) {
  const { page, ctx } = args;
  const main = await ensureMain(page, ctx);
  const name = await ensureKategori(page, ctx);
  const semua = await ensureKompetensi(page, ctx, "semua", name, "SEMUA");
  const editor = await createQuiz(page, K_SEMUA, "Semua");
  const offered = await quiz(page, "select-kompetensi")
    .locator("option")
    .evaluateAll((els) => els.map((e) => (e as HTMLOptionElement).value).filter(Boolean));
  const active: string[] = [];
  const other = await page.context().newPage();
  await other.goto(`${BASE}${LIST}?status=aktif`, { waitUntil: "domcontentloaded" });
  active.push(
    ...(await other.getByTestId(/^kompetensi-row-\d+$/).evaluateAll((trs) =>
      trs.map((tr) => (tr.getAttribute("data-testid") ?? "").replace("kompetensi-row-", "")),
    )),
  );
  await other.close();
  expect(offered).toEqual(expect.arrayContaining([main.id, semua.id]));
  expect(active.filter((id) => !offered.includes(id)), "semua kompetensi aktif tampil").toEqual([]);

  const picker = quiz(page, "paket-select");
  await picker.click();
  const options = quiz(page, "paket-panel").getByRole("option");
  await expect(options.first()).toBeVisible();
  const listed = await options.allInnerTexts();
  note(`Paket ditawarkan untuk kuis biasa: ${listed.map((t) => t.replace(/\s+/g, " ")).join(" | ") || "-"}`);
  expect(listed.length).toBeGreaterThan(0);
  await shot(page, "positive-36-kuis-semua-paket");
  await options.first().click();
  await expect(quiz(page, "paket-btn-submit")).toBeEnabled();
  await page.keyboard.press("Escape");

  await page.goto(editor, { waitUntil: "networkidle" });
  await quiz(page, "select-kind").selectOption("pre_test");
  // Pre test requires a duration before the settings can be saved.
  await quiz(page, "input-duration").fill("10");
  await submitAndWait(page, () => quiz(page, "btn-submit").click());
  await page.goto(editor, { waitUntil: "networkidle" });
  await expect(quiz(page, "select-kind")).toHaveValue("pre_test");
  await expect(quiz(page, "paket-kind-note")).toBeVisible();
  // Only pre test packages (or none) may be offered now; the "Kuis materi" ones must be gone.
  await picker.click();
  await expect.poll(async () => (await options.count()) > 0 || (await quiz(page, "paket-empty").isVisible())).toBe(true);
  const preTest = (await options.allInnerTexts()).map((t) => t.replace(/\s+/g, " "));
  note(`Paket ditawarkan untuk Pre test: ${preTest.join(" | ") || "tidak ada (Data tidak ditemukan)"}`);
  expect(preTest.filter((t) => /Kuis materi/i.test(t)), "paket berjenis lain tidak ditawarkan").toEqual([]);
  await expect(quiz(page, "paket-btn-submit")).toBeDisabled();
  await shot(page, "positive-37-kuis-pretest-tanpa-paket");
}
