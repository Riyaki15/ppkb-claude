import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import {
  addMateri,
  addSubMateri,
  asRole,
  BASE,
  confirmRowAction,
  createKategori,
  createKompetensi,
  ensureKategori,
  ensureKompetensi,
  ensureMain,
  fillKompetensiForm,
  fillMateriForm,
  findKompetensiId,
  LIST,
  MATERI_A,
  MATERI_B,
  materiRow,
  openGroup,
  openMateri,
  PREFIX,
  STAMP,
  SUB_A,
  submitAndWait,
  subRow,
  type KompetensiCtx,
} from "../helpers/kompetensi-data";
import { postForm } from "../helpers/course-content-api";
import { KompetensiListPage } from "../pages/moderation/kompetensi/KompetensiListPage";
import { KompetensiMateriPage } from "../pages/moderation/kompetensi/[kompetensiId]/materi/KompetensiMateriPage";
import { KategoriKompetensiListPage } from "../pages/moderation/kompetensi/kategori/KategoriKompetensiListPage";
import { KategoriKompetensiCreateFormPage } from "../pages/moderation/kompetensi/kategori/create/KategoriKompetensiCreateFormPage";
import { KategoriKompetensiEditFormPage } from "../pages/moderation/kompetensi/kategori/[kategoriId]/edit/KategoriKompetensiEditFormPage";

const SHOTS = "./results/tests/0021-master-kompetensi-test/screenshots";
type Args = { page: Page; ctx: KompetensiCtx };

export const shot = (page: Page, name: string) => page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });

const note = (description: string) => test.info().annotations.push({ type: "actual", description });

const modalText = async (page: Page) =>
  (await page.locator("#kompetensi-modal-body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 300);

const total = (page: Page) => new KompetensiMateriPage(page);

// A throwaway DIKSUS kompetensi for validation TCs, so the totals of the main one stay stable.
async function ensureScratch({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx);
  const scratch = await ensureKompetensi(page, ctx, "scratch", name, "DIKSUS");
  await openMateri(page, scratch.id);
  return scratch;
}

async function kompetensiCount(page: Page, name: string): Promise<number> {
  const list = new KompetensiListPage(page);
  await list.open(`q=${encodeURIComponent(name)}`);
  return list.row(name).count();
}

// ---------------------------------------------------------------- Positive

export async function runTC01P({ page }: Args) {
  const list = new KompetensiListPage(page);
  await list.open();
  await expect(list.heading).toBeVisible();
  await expect(page.getByRole("columnheader")).toHaveText(
    ["Kompetensi", /Kelompok \/ Berlaku untuk/i, "Materi", "Total JP", "Status", "Aksi"],
    { ignoreCase: true },
  );
  await shot(page, "positive-01-daftar");
  const rows = await list.rows.evaluateAll((trs) =>
    trs.map((tr) => ({
      name: (tr.querySelector("td p")?.textContent ?? "").trim(),
      group: (tr.querySelector("td:nth-child(2) span")?.textContent ?? "").trim(),
    })),
  );
  const pairs = rows.map((r) => `${r.name}|${r.group}`);
  expect(new Set(pairs).size, "tidak ada pasangan nama+kelompok ganda").toBe(pairs.length);
  const order = ["PAUD", "DASMEN", "DIKSUS", "SEMUA"];
  const sorted = [...rows].sort(
    (a, b) => order.indexOf(a.group.toUpperCase()) - order.indexOf(b.group.toUpperCase()) || a.name.localeCompare(b.name),
  );
  note(`Urutan tampil: ${pairs.join(", ")}`);
  expect(pairs).toEqual(sorted.map((r) => `${r.name}|${r.group}`));
  await expect(page.getByText(new RegExp(`Menampilkan 1.${rows.length} dari ${rows.length} kompetensi`))).toBeVisible();
  await expect(page.getByText("Total JP hanya menghitung materi berstatus Aktif")).toBeVisible();
  for (const tab of ["paud", "dasmen", "diksus"]) {
    await page.getByTestId(`kompetensi-tab-${tab}`).click();
    await expect(list.rows.first()).toContainText(tab, { ignoreCase: true });
  }
}

export async function runTC02P({ page }: Args) {
  const first = `${PREFIX} Nama ${STAMP}`;
  const renamed = `${PREFIX} Nama Ubah ${STAMP}`;
  const list = new KategoriKompetensiListPage(page);
  await createKategori(page, first);
  await expect(list.row(first)).toBeVisible();
  await shot(page, "positive-02-nama-ditambah");
  const id = await list.idOf(first);
  const edit = new KategoriKompetensiEditFormPage(page);
  await edit.open(id);
  await edit.submit(renamed);
  await expect(list.row(renamed)).toBeVisible();
  await expect(list.row(first)).toHaveCount(0);
  await shot(page, "positive-03-nama-diubah");
  const kompetensi = new KompetensiListPage(page);
  await kompetensi.open();
  await kompetensi.openCreate();
  await expect(page.getByTestId("kompetensi-form-select-kategori").locator("option", { hasText: renamed })).toHaveCount(1);
}

export async function runTC03P({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx);
  expect(await findKompetensiId(page, name, "DASMEN"), "kompetensi QA DASMEN belum ada").toBeNull();
  const list = new KompetensiListPage(page);
  await list.open();
  await list.openCreate();
  await fillKompetensiForm(page, { name, kelompok: "DASMEN", description: "Deskripsi QA21" });
  await shot(page, "positive-04-form-tambah");
  await page.getByTestId("kompetensi-form-btn-submit").click();
  await expect(page).toHaveURL(/\/kompetensi\/\d+\/materi\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await shot(page, "positive-05-mapping-materi-baru");
  ctx.cache.main = { id: (page.url().match(/kompetensi\/(\d+)\//) ?? [])[1], name, kelompok: "DASMEN" };
  await list.open();
  const row = list.row(name, "DASMEN");
  await expect(row).toContainText("SD, SMP, SMA, SMK");
  await expect(row).toContainText("Belum ada materi");
  await expect(row).toContainText("Aktif");
}

export async function runTC04P({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx);
  const main = await ensureKompetensi(page, ctx, "main", name, "DASMEN");
  const list = new KompetensiListPage(page);
  await list.open(`q=${PREFIX}`);
  await list.openEdit(list.row(main.name, "DASMEN"));
  await expect(page.getByTestId("kompetensi-form-select-kategori").locator("option:checked")).toHaveText(main.name);
  await expect(page.getByTestId("kompetensi-form-select-kelompok")).toHaveValue("DASMEN");
  await fillKompetensiForm(page, { description: "Deskripsi QA21 diubah", active: false });
  await submitAndWait(page, () => page.getByTestId("kompetensi-form-btn-submit").click());
  await openMateri(page, main.id);
  await expect(page.getByText(/Kompetensi ini nonaktif . materinya tidak muncul sebagai pilihan/i)).toBeVisible();
  await shot(page, "positive-06-banner-nonaktif");
  await list.open(`status=nonaktif&q=${PREFIX}`);
  await expect(list.row(main.name, "DASMEN")).toContainText("Nonaktif");
  await shot(page, "positive-07-filter-nonaktif");
  await list.openEdit(list.row(main.name, "DASMEN"));
  await expect(page.getByTestId("kompetensi-form-input-description")).toHaveValue("Deskripsi QA21 diubah");
  await expect(page.getByTestId("kompetensi-form-input-is-active")).not.toBeChecked();
  await fillKompetensiForm(page, { active: true });
  await submitAndWait(page, () => page.getByTestId("kompetensi-form-btn-submit").click());
  await list.open(`status=aktif&q=${PREFIX}`);
  await expect(list.row(main.name, "DASMEN")).toContainText("Aktif");
}

export async function runTC05P({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx);
  const main = await ensureKompetensi(page, ctx, "main", name, "DASMEN");
  const materi = new KompetensiMateriPage(page);
  await openMateri(page, main.id);
  if (!(await materiRow(page, MATERI_A).count())) await addMateri(page, MATERI_A, 2, 4);
  if (!(await materiRow(page, MATERI_B).count())) await addMateri(page, MATERI_B, 3, 0);
  await expect(materiRow(page, MATERI_A).locator("td").nth(4)).toHaveText("6");
  await expect(materiRow(page, MATERI_B).locator("td").nth(4)).toHaveText("3");
  await expect(materi.card("total")).toHaveText("9");
  await expect(materi.card("daring")).toHaveText("5");
  await expect(materi.card("luring")).toHaveText("4");
  await expect(materi.card("materi")).toHaveText("2");
  await shot(page, "positive-08-kartu-jp");
  const list = new KompetensiListPage(page);
  await list.open(`q=${PREFIX}`);
  const row = list.row(main.name, "DASMEN");
  await expect(row.getByTestId("kompetensi-row-text-jp")).toHaveText("9");
  await expect(row).toContainText(/Daring 5\s*·\s*Luring 4/);
  await shot(page, "positive-09-daftar-total-jp");
}

export async function runTC06P({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx);
  const main = await ensureKompetensi(page, ctx, "main", name, "DASMEN");
  await openMateri(page, main.id);
  if (!(await materiRow(page, MATERI_A).count())) await addMateri(page, MATERI_A, 2, 4);
  const materi = total(page);
  const before = await materi.card("total").innerText();
  const subs = await materi.subRows.count();
  const sub = (await subRow(page, SUB_A).count()) ? `${SUB_A} b` : SUB_A;
  await addSubMateri(page, MATERI_A, sub);
  await expect(materi.subRows).toHaveCount(subs + 1);
  await expect(materi.card("total")).toHaveText(before);
  const cells = await subRow(page, sub).locator("td").allInnerTexts();
  note(`Sel baris sub materi: ${cells.map((c) => c.trim().replace(/\s+/g, " ")).join(" | ")}`);
  expect(cells.slice(2, 5).join(""), "tanpa angka JP").not.toMatch(/\d/);
  await shot(page, "positive-10-sub-materi");
  if (sub !== SUB_A) await openGroup(page, MATERI_A);
  if (sub !== SUB_A) await confirmRowAction(page, subRow(page, sub).getByTestId("sub-materi-row-btn-delete"));
}

export async function runTC07P({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  const materi = total(page);
  const extra = `${PREFIX} Materi Sementara ${STAMP}`;
  const extraSub = `${PREFIX} Sub Sementara ${STAMP}`;
  await addMateri(page, extra, 1, 1);
  await addSubMateri(page, extra, extraSub);
  await materiRow(page, extra).getByTestId("materi-row-btn-edit").click();
  await page.getByTestId("materi-form-input-jp-daring").fill("7");
  await submitAndWait(page, () => page.getByTestId("materi-form-btn-submit").click());
  await openMateri(page, main.id);
  await expect(materiRow(page, extra).locator("td").nth(4)).toHaveText("8");
  await expect(materi.card("total")).toHaveText("17");
  await shot(page, "positive-11-materi-diubah");
  await openGroup(page, extra);
  await subRow(page, extraSub).getByTestId("sub-materi-row-btn-delete").click();
  await expect(page.getByTestId("kompetensi-confirm-text")).toBeVisible();
  await shot(page, "positive-12-konfirmasi-hapus-sub");
  await submitAndWait(page, () => page.getByTestId("kompetensi-confirm-btn-submit").click());
  await openMateri(page, main.id);
  await expect(subRow(page, extraSub)).toHaveCount(0);
  await confirmRowAction(page, materiRow(page, extra).getByTestId("materi-row-btn-delete"));
  await openMateri(page, main.id);
  await expect(materiRow(page, extra)).toHaveCount(0);
  await expect(materi.card("total")).toHaveText("9");
  const list = new KompetensiListPage(page);
  await list.open(`q=${PREFIX}`);
  await expect(list.row(main.name, "DASMEN").getByTestId("kompetensi-row-text-jp")).toHaveText("9");
}

export async function runTC08P({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  const list = new KompetensiListPage(page);
  await list.open();
  await list.search.fill(MATERI_A.toLowerCase());
  await list.search.press("Enter");
  await expect(list.row(main.name, "DASMEN")).toContainText(`Cocok di: ${MATERI_A}`, { ignoreCase: true });
  await shot(page, "positive-13-cari-materi");
  await list.search.fill(SUB_A);
  await page.getByTestId("kompetensi-btn-submit").click();
  await expect(list.row(main.name, "DASMEN")).toContainText("Cocok di:");
  await expect(list.row(main.name, "DASMEN")).toContainText(SUB_A);
  await shot(page, "positive-14-cari-sub-materi");
}

export async function runTC09P({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  const list = new KompetensiListPage(page);
  await list.open("kelompok=DASMEN");
  await list.search.fill(PREFIX);
  await list.status.selectOption("aktif");
  await page.getByTestId("kompetensi-btn-submit").click();
  await page.waitForURL(/q=QA21/);
  const before = new URL(page.url()).searchParams;
  await list.row(main.name, "DASMEN").getByTestId("kompetensi-row-link-mapping").click();
  await page.getByTestId("kompetensi-materi-link-back").click();
  await page.waitForURL(/\/moderation\/kompetensi\/(\?|$)/);
  note(`URL sesudah kembali: ${page.url().replace(BASE, "")}`);
  await shot(page, "positive-15-kembali");
  await expect(list.search).toHaveValue(before.get("q") ?? "");
  await expect(list.status).toHaveValue("aktif");
  expect(new URL(page.url()).searchParams.get("kelompok")).toBe("DASMEN");
}

export async function runTC10P({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx);
  const semua = await ensureKompetensi(page, ctx, "semua", name, "SEMUA");
  const list = new KompetensiListPage(page);
  await list.open(`q=${PREFIX}`);
  await expect(list.row(semua.name, "Semua")).toHaveCount(1);
  await list.open(`kelompok=SEMUA&q=${PREFIX}`);
  await expect(list.row(semua.name, "Semua")).toBeVisible();
  await shot(page, "positive-16-tab-semua");
  await openMateri(page, semua.id);
  await expect(page.locator("main")).toContainText(/Semua/i);
  await shot(page, "positive-17-header-semua");
  await page.getByTestId("kompetensi-materi-btn-edit-kompetensi").click();
  await expect(page.getByTestId("kompetensi-form-select-kelompok")).toHaveValue("SEMUA");
}

export async function runTC11P({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx, "Tanpa Materi");
  if (!(await findKompetensiId(page, name, "PAUD")) && !(await findKompetensiId(page, name, "SEMUA"))) {
    await createKompetensi(page, name, "PAUD", "Deskripsi awal");
  }
  const list = new KompetensiListPage(page);
  await list.open(`q=${encodeURIComponent(name)}`);
  await list.openEdit(list.row(name));
  const kelompok = page.getByTestId("kompetensi-form-select-kelompok");
  await expect(kelompok).toBeEnabled();
  await fillKompetensiForm(page, { kelompok: "SEMUA", description: "" });
  await submitAndWait(page, () => page.getByTestId("kompetensi-form-btn-submit").click());
  await list.open(`q=${encodeURIComponent(name)}`);
  await expect(list.row(name)).toContainText(/Semua/i);
  await expect(list.row(name)).not.toContainText("Deskripsi awal");
  await shot(page, "positive-18-kelompok-diubah");
}

export async function runTC12P({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx, "Hapus");
  if (!(await findKompetensiId(page, name, "DIKSUS"))) await createKompetensi(page, name, "DIKSUS");
  const list = new KompetensiListPage(page);
  await list.open(`q=${encodeURIComponent(name)}`);
  await list.openDelete(list.row(name));
  await expect(page.getByTestId("kompetensi-confirm-text")).toContainText(name);
  await shot(page, "positive-19-konfirmasi-hapus");
  await submitAndWait(page, () => page.getByTestId("kompetensi-confirm-btn-submit").click());
  const toast = page.getByText(/berhasil|dihapus/i).first();
  await expect(toast).toBeVisible();
  note(`Notifikasi: ${(await toast.innerText()).trim()}`);
  await shot(page, "positive-20-sesudah-hapus");
  expect(await kompetensiCount(page, name)).toBe(0);
}

export async function runTC19P({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  const list = new KompetensiListPage(page);
  await list.open();
  await page.getByTestId("kompetensi-tab-dasmen").click();
  await list.status.selectOption("aktif");
  await list.search.fill(PREFIX);
  await page.getByTestId("kompetensi-btn-submit").click();
  await page.waitForURL(/q=QA21/);
  await shot(page, "positive-28-filter-gabungan");
  await expect(list.row(main.name)).toBeVisible();
  const texts = await list.rows.allInnerTexts();
  note(`Baris tampil: ${texts.length}`);
  for (const t of texts) {
    expect(t).toContain("DASMEN");
    expect(t).not.toContain("Nonaktif");
    expect(t).toContain(PREFIX);
  }
  await expect(page.getByText(new RegExp(`dari ${texts.length} kompetensi`))).toBeVisible();
}

// ---------------------------------------------------------------- Negative

async function expectFormRejected(page: Page, submit: string) {
  await submitAndWait(page, () => page.getByTestId(submit).click());
  await expect(page.getByTestId(submit)).toBeVisible();
  note(`Modal: ${await modalText(page)}`);
}

async function missingField(page: Page, ctx: KompetensiCtx, field: "name" | "kelompok") {
  const name = await ensureKategori(page, ctx, "Wajib");
  const list = new KompetensiListPage(page);
  await list.open();
  const count = await list.rows.count();
  await list.openCreate();
  await fillKompetensiForm(page, field === "name" ? { kelompok: "DIKSUS" } : { name });
  await expectFormRejected(page, "kompetensi-form-btn-submit");
  await expect(page.locator("#kompetensi-modal-body")).toContainText(/wajib|harus|pilih .+ terlebih|required|tidak boleh/i);
  await list.open();
  await expect(list.rows).toHaveCount(count);
}

export const runTC23N = ({ page, ctx }: Args) => missingField(page, ctx, "name");
export const runTC24N = ({ page, ctx }: Args) => missingField(page, ctx, "kelompok");

export async function runTC25N({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  const list = new KompetensiListPage(page);
  await list.open();
  await list.openCreate();
  await fillKompetensiForm(page, { name: main.name, kelompok: "DASMEN" });
  await expectFormRejected(page, "kompetensi-form-btn-submit");
  await expect(page.locator("#kompetensi-modal-body")).toContainText(/sudah ada|sudah terdaftar|sudah digunakan|duplikat/i);
  expect(await kompetensiCount(page, main.name)).toBeGreaterThan(0);
  await expect(list.row(main.name, "DASMEN")).toHaveCount(1);
}

export async function runTC26N({ page }: Args) {
  const list = new KategoriKompetensiListPage(page);
  await list.open();
  const count = await list.rows.count();
  const form = new KategoriKompetensiCreateFormPage(page);
  for (const value of ["", "   "]) {
    await form.open();
    await form.submit(value);
    const message = await form.name.evaluate((el: HTMLInputElement) => el.validationMessage);
    const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    note(`Nilai ${JSON.stringify(value)}: ${message || text.slice(0, 200)}`);
    await expect(page).toHaveURL(/\/kategori\/create\/$/);
    await list.open();
    await expect(list.rows).toHaveCount(count);
  }
}

export async function runTC27N({ page }: Args) {
  const list = new KategoriKompetensiListPage(page);
  await list.open();
  const count = await list.rows.count();
  const form = new KategoriKompetensiCreateFormPage(page);
  await form.open();
  await form.submit("pedagogik");
  note(`Halaman: ${(await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 200)}`);
  await list.open();
  const after = await list.rows.count();
  if (after > count) {
    // Remove the accidental duplicate right away (never the original row).
    await list.remove("pedagogik", true);
  }
  expect(after, "duplikat huruf kecil tidak boleh ditambahkan").toBe(count);
}

export async function runTC28N({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  const list = new KategoriKompetensiListPage(page);
  await list.open();
  const status = await list.remove(main.name, true);
  await page.waitForLoadState("networkidle");
  note(`Status request hapus: ${status}; teks: ${(await page.locator("body").innerText()).match(/[^\n]*(tidak dapat|digunakan|dipakai)[^\n]*/i)?.[0] ?? "-"}`);
  await list.open();
  await expect(list.row(main.name)).toBeVisible();
  expect(await findKompetensiId(page, main.name, "DASMEN")).toBe(main.id);
  await list.open();
  await list.remove(main.name, true);
  await expect(page.getByText(/tidak dapat|tidak bisa|masih digunakan|sudah digunakan|dipakai/i).first()).toBeVisible();
}

async function rejectMateri(page: Page, id: string, name: string, daring: string, luring: string, bypass = false) {
  await openMateri(page, id);
  const rows = await total(page).materiRows.count();
  await page.getByTestId("kompetensi-materi-btn-add-materi").click();
  if (bypass) {
    await page.getByTestId("materi-form-input-jp-daring").evaluate((el: HTMLInputElement) => (el.type = "text"));
  }
  await fillMateriForm(page, name, daring, luring);
  await expectFormRejected(page, "materi-form-btn-submit");
  await openMateri(page, id);
  await expect(total(page).materiRows).toHaveCount(rows);
}

export async function runTC29N(args: Args) {
  const scratch = await ensureScratch(args);
  await rejectMateri(args.page, scratch.id, `${PREFIX} Materi Nol`, "0", "0");
}

export async function runTC30N(args: Args) {
  const scratch = await ensureScratch(args);
  await rejectMateri(args.page, scratch.id, `${PREFIX} Materi 101`, "101", "0");
  await rejectMateri(args.page, scratch.id, `${PREFIX} Materi Minus`, "-1", "2");
  await rejectMateri(args.page, scratch.id, `${PREFIX} Materi Huruf`, "abc", "2", true);
}

export async function runTC31N(args: Args) {
  const { page, ctx } = args;
  const dialogs: string[] = [];
  page.on("dialog", (d) => {
    if (d.type() === "alert") dialogs.push(d.message());
    void d.dismiss();
  });
  const payload = "<script>alert(1)</script>";
  const scratch = await ensureScratch(args);
  const materiName = `${PREFIX} ${payload}`;
  const katName = `${PREFIX} ${payload} ${STAMP}`;
  await addMateri(page, materiName, 1, 0);
  await page.getByTestId("kompetensi-materi-btn-edit-kompetensi").click();
  await fillKompetensiForm(page, { description: `<img src=x onerror=alert(1)> ${payload}` });
  await submitAndWait(page, () => page.getByTestId("kompetensi-form-btn-submit").click());
  await openMateri(page, scratch.id);
  await expect(materiRow(page, materiName)).toBeVisible();
  await expect(page.locator("main")).toContainText("<img src=x onerror=alert(1)>");
  ctx.kategori[katName] = await createKategori(page, katName);
  const list = new KompetensiListPage(page);
  await list.open(`q=${PREFIX}`);
  await expect(page.locator("main")).toContainText("<img src=x onerror=alert(1)>");
  await list.openCreate();
  await expect(page.getByTestId("kompetensi-form-select-kategori").locator("option", { hasText: katName })).toHaveCount(1);
  expect(await page.locator('main img[src="x"]').count()).toBe(0);
  expect(dialogs, "tidak ada alert").toEqual([]);
  await openMateri(page, scratch.id);
  await confirmRowAction(page, materiRow(page, materiName).getByTestId("materi-row-btn-delete"));
}

export async function runTC32N({ page }: Args) {
  const list = new KompetensiListPage(page);
  const res = await list.open(`q=${encodeURIComponent("' OR '1'='1")}`);
  expect(res?.status()).toBe(200);
  await expect(page.getByText("Tidak ada kompetensi yang cocok")).toBeVisible();
  await expect(list.rows).toHaveCount(0);
  const missing = await new KompetensiMateriPage(page).open("999999");
  expect(missing?.status()).toBe(404);
  note(`404: ${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 200)}`);
  await expect(page.getByRole("link", { name: /kembali/i }).first()).toBeVisible();
}

export async function runTC33N({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  await page.getByTestId("kompetensi-materi-btn-edit-kompetensi").click();
  await expect(page.getByTestId("kompetensi-form-select-kelompok")).toBeDisabled();
  await expect(page.locator("#kompetensi-modal-body")).toContainText(/Tidak bisa diubah karena sudah ada materi/i);
  const katId = await page.getByTestId("kompetensi-form-select-kategori").inputValue();
  const res = await postForm(page, `${LIST}${main.id}/edit/`, { kategori: katId, kelompok: "PAUD", is_active: "on" });
  const body = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  note(`POST kelompok=PAUD: HTTP ${res.status()} ${body.match(/[^.]*(tidak bisa|tidak dapat)[^.]*\./i)?.[0] ?? ""}`);
  expect(res.status()).toBeLessThan(500);
  expect(await findKompetensiId(page, main.name, "DASMEN"), "kelompok tetap DASMEN").toBe(main.id);
  expect(await findKompetensiId(page, main.name, "PAUD")).toBeNull();
}

export async function runTC34N({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx, "Bermateri");
  const victim = async () => {
    const k = await ensureKompetensi(page, ctx, "victim", name, "DASMEN");
    await openMateri(page, k.id);
    if (!(await total(page).materiRows.count())) await addMateri(page, `${PREFIX} Materi Korban ${STAMP}`, 1, 0);
    return k;
  };
  const results: string[] = [];
  let k = await victim();
  const list = new KompetensiListPage(page);
  await list.open(`q=${encodeURIComponent(name)}`);
  await list.openEdit(list.row(name));
  const modalDisabled = await page.getByTestId("kompetensi-form-btn-delete").isDisabled();
  results.push(`modal Edit: tombol Hapus ${modalDisabled ? "disabled" : "AKTIF"}`);

  await list.open(`q=${encodeURIComponent(name)}`);
  await list.openDelete(list.row(name));
  const confirmText = await modalText(page);
  await submitAndWait(page, () => page.getByTestId("kompetensi-confirm-btn-submit").click());
  const message = (await page.locator("body").innerText()).match(/[^\n]*(tidak dapat|tidak bisa|hapus semua|berhasil dihapus)[^\n]*/i)?.[0];
  const goneByList = (await findKompetensiId(page, name, "DASMEN")) !== k.id;
  results.push(`daftar (konfirmasi: ${confirmText.slice(0, 80)}): ${goneByList ? "TERHAPUS" : "ditolak"} ${message ?? ""}`);

  k = await victim();
  const res = await postForm(page, `/moderation/hx/kompetensi/${k.id}/delete/`);
  const goneByPost = (await findKompetensiId(page, name, "DASMEN")) !== k.id;
  results.push(`request langsung: HTTP ${res.status()} ${goneByPost ? "TERHAPUS" : "ditolak"}`);
  note(results.join("; "));
  expect.soft(modalDisabled, "tombol Hapus di modal Edit disabled").toBe(true);
  expect.soft(goneByList, "hapus dari daftar harus ditolak").toBe(false);
  expect.soft(goneByPost, "hapus lewat request harus ditolak").toBe(false);
}

export async function runTC36N({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  const list = new KompetensiListPage(page);
  await list.open(`q=${PREFIX}`);
  await list.openDelete(list.row(main.name, "DASMEN"));
  await page.getByTestId("kompetensi-confirm-btn-batal").click();
  await expect(page.getByTestId("kompetensi-confirm-btn-submit")).toBeHidden();
  expect(await findKompetensiId(page, main.name, "DASMEN")).toBe(main.id);
}

export async function runTC37N({ page, ctx, browser }: Args & { browser: Browser }) {
  const main = await ensureMain(page, ctx);
  const paths = [LIST, `${LIST}kategori/`, `${LIST}${main.id}/materi/`, `${LIST}create/`];
  const results: string[] = [];
  for (const role of ["fasilitator", "instruktur", "peserta", null] as const) {
    await asRole(browser, role, async (other) => {
      for (const path of paths) {
        const res = await other.goto(path, { waitUntil: "domcontentloaded" });
        results.push(`${role ?? "anonim"} ${path.replace(LIST, "…/")} ${res?.status()}`);
        if (role) expect.soft(res?.status(), `${role} ${path}`).toBe(403);
        else expect.soft(other.url(), `anonim ${path}`).toMatch(/\/(accounts\/)?login/);
      }
      if (role) {
        await other.goto("/", { waitUntil: "domcontentloaded" });
        await expect.soft(other.locator('a[href^="/moderation/kompetensi"]')).toHaveCount(0);
      }
    });
  }
  note(results.join("; "));
}

export async function runTC44N(args: Args) {
  const { page } = args;
  const scratch = await ensureScratch(args);
  await rejectMateri(page, scratch.id, "", "1", "0");
  const parent = `${PREFIX} Materi Induk ${STAMP}`;
  await openMateri(page, scratch.id);
  if (!(await materiRow(page, parent).count())) await addMateri(page, parent, 1, 0);
  const subs = await total(page).subRows.count();
  await (await openGroup(page, parent)).getByTestId("materi-row-btn-add-sub").click();
  await expectFormRejected(page, "sub-materi-form-btn-submit");
  await openMateri(page, scratch.id);
  await expect(total(page).subRows).toHaveCount(subs);
}

// ---------------------------------------------------------------- Edge

export async function runTC45E(args: Args) {
  const { page } = args;
  const scratch = await ensureScratch(args);
  const materi = total(page);
  const base = Number(await materi.card("total").innerText());
  const cases: [string, number, number][] = [
    [`${PREFIX} Batas 0-1 ${STAMP}`, 0, 1],
    [`${PREFIX} Batas 1-0 ${STAMP}`, 1, 0],
    [`${PREFIX} Batas 100-100 ${STAMP}`, 100, 100],
  ];
  for (const [n, d, l] of cases) await addMateri(page, n, d, l);
  await openMateri(page, scratch.id);
  await expect(materi.card("total")).toHaveText(String(base + 202));
  for (const [n] of cases) {
    await confirmRowAction(page, materiRow(page, n).getByTestId("materi-row-btn-delete"));
    await openMateri(page, scratch.id);
  }
  await expect(materi.card("total")).toHaveText(String(base));
}

export async function runTC46E(args: Args) {
  const { page, ctx } = args;
  const scratch = await ensureScratch(args);
  const pad = (head: string, len: number) => (head + "x".repeat(len)).slice(0, len);
  const materiName = pad(`${PREFIX} P200 ${STAMP} `, 200);
  const katName = pad(`${PREFIX} P150 ${STAMP} `, 150);
  const desc = pad("QA21 deskripsi ", 500);
  await addMateri(page, materiName, 1, 0);
  await page.getByTestId("kompetensi-materi-btn-edit-kompetensi").click();
  await fillKompetensiForm(page, { description: desc });
  await submitAndWait(page, () => page.getByTestId("kompetensi-form-btn-submit").click());
  await openMateri(page, scratch.id);
  await page.getByTestId("kompetensi-materi-btn-edit-kompetensi").click();
  await expect(page.getByTestId("kompetensi-form-input-description")).toHaveValue(desc);
  const katId = await page.getByTestId("kompetensi-form-select-kategori").inputValue();
  ctx.kategori[katName] = await createKategori(page, katName);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  note(`Kelebihan lebar halaman daftar Nama: ${overflow}px`);
  const over = [
    await postForm(page, `${LIST}kategori/create/`, { name: `${katName}Y` }),
    await postForm(page, `/moderation/hx/kompetensi/${scratch.id}/materi/create/`, {
      name: `${materiName}Y`, jp_daring: "1", jp_luring: "0", is_active: "on",
    }),
    await postForm(page, `${LIST}${scratch.id}/edit/`, {
      kategori: katId, kelompok: "DIKSUS", description: `${desc}Y`, is_active: "on",
    }),
  ];
  note(`Request +1 karakter: ${over.map((r) => r.status()).join(", ")}`);
  for (const r of over) expect(r.status()).toBeLessThan(500);
  await openMateri(page, scratch.id);
  await expect(page.getByText(`${materiName}Y`)).toHaveCount(0);
  await expect(page.getByText(`${desc}Y`)).toHaveCount(0);
  expect(await new KategoriKompetensiListPage(page).open().then(() => page.getByText(`${katName}Y`).count())).toBe(0);
  const listOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(listOverflow, "layout tidak melebar").toBeLessThanOrEqual(0);
  await openMateri(page, scratch.id);
  await confirmRowAction(page, materiRow(page, materiName).getByTestId("materi-row-btn-delete"));
}

export async function runTC47E({ page, ctx }: Args) {
  const main = await ensureMain(page, ctx);
  const materi = total(page);
  await confirmRowAction(page, materiRow(page, MATERI_B).getByTestId("materi-row-btn-toggle"));
  await openMateri(page, main.id);
  try {
    await expect(materi.card("total")).toHaveText("6");
    await expect(materi.card("daring")).toHaveText("2");
    await expect(materi.card("luring")).toHaveText("4");
    await expect(materi.card("materi")).toHaveText("1");
    const list = new KompetensiListPage(page);
    await list.open(`q=${PREFIX}`);
    await expect(list.row(main.name, "DASMEN").getByTestId("kompetensi-row-text-jp")).toHaveText("6");
  } finally {
    await openMateri(page, main.id);
    await confirmRowAction(page, materiRow(page, MATERI_B).getByTestId("materi-row-btn-toggle"));
  }
  await openMateri(page, main.id);
  await expect(materi.card("total")).toHaveText("9");
}

export async function runTC48E({ page, ctx }: Args) {
  const name = await ensureKategori(page, ctx, "Ganda");
  const list = new KompetensiListPage(page);
  await list.open();
  await list.openCreate();
  await fillKompetensiForm(page, { name, kelompok: "DIKSUS" });
  const posts: number[] = [];
  page.on("response", (r) => {
    if (r.request().method() === "POST") posts.push(r.status());
  });
  await page.getByTestId("kompetensi-form-btn-submit").dblclick();
  await page.waitForURL(/\/materi\//);
  await page.waitForLoadState("networkidle");
  note(`POST terkirim: ${posts.length} (${posts.join(", ")})`);
  expect(posts.filter((s) => s >= 500)).toEqual([]);
  expect(await kompetensiCount(page, name)).toBe(1);
}
