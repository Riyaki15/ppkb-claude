import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import {
  createCtx,
  runTC01P, runTC02P, runTC03P, runTC04P, runTC05P, runTC06P, runTC07P, runTC08P,
  runTC09N, runTC10N, runTC11N, runTC12N, runTC13N, runTC14N, runTC15N, runTC16N, runTC17N, runTC18N, runTC19N,
  runTC20E, runTC21E, runTC22E, runTC23E, runTC24E,
} from "../support/flows/kursus-instruktur-pengajar.flows";

// CLEANUP SKIPPED: the app has no delete feature for courses in the UI.
// Test courses ("QA Test Kursus ...") remain on staging; DB reset is the DBA's responsibility.
const specCtx = createCtx();

test.describe("Positive — Instruktur Pengajar (Admin)", () => {
  test.use({ storageState: authStatePath("admin") });
  test.describe.configure({ timeout: 90_000 });

  test("TC01-P Tambah kursus dengan satu Instruktur Pengajar", { tag: "@p1" }, async ({ page }) => { await runTC01P({ page, ctx: specCtx }); });
  test("TC02-P Field Instruktur Pengajar di halaman Tambah", { tag: "@p2" }, async ({ page }) => { await runTC02P({ page, ctx: specCtx }); });
  test("TC03-P Field Instruktur Pengajar di halaman Edit", { tag: "@p2" }, async ({ page }) => { await runTC03P({ page, ctx: specCtx }); });
  test("TC04-P Pilih lebih dari satu opsi sekaligus", { tag: "@p2" }, async ({ page }) => { await runTC04P({ page, ctx: specCtx }); });
  test("TC05-P Nilai tersimpan tampil terpilih saat Edit", { tag: "@p2" }, async ({ page }) => { await runTC05P({ page, ctx: specCtx }); });
  test("TC06-P Ubah pilihan Instruktur Pengajar", { tag: "@p2" }, async ({ page }) => { await runTC06P({ page, ctx: specCtx }); });
});

test.describe("Positive — Instruktur Pengajar (Fasilitator)", () => {
  test.use({ storageState: authStatePath("fasilitator") });
  test.describe.configure({ timeout: 90_000 });

  test("TC07-P Fasilitator menambah kursus dengan Instruktur Pengajar", { tag: "@p1" }, async ({ page }) => { await runTC07P({ page, ctx: specCtx }); });
  test("TC08-P Fasilitator melihat prefill dan mengubah nilai", { tag: "@p2" }, async ({ page }) => { await runTC08P({ page, ctx: specCtx }); });
});

test.describe("Negative — Instruktur Pengajar (Admin)", () => {
  test.use({ storageState: authStatePath("admin") });
  test.describe.configure({ timeout: 90_000 });

  test("TC09-N Tambah kursus tanpa Instruktur Pengajar", { tag: "@p1" }, async ({ page }) => { await runTC09N({ page, ctx: specCtx }); });
  test("TC11-N Edit: kosongkan semua pilihan", { tag: "@p2" }, async ({ page }) => { await runTC11N({ page, ctx: specCtx }); });
  test("TC13-N Edit kursus lama tanpa nilai dan tanpa memilih", { tag: "@p2" }, async ({ page }) => { await runTC13N({ page, ctx: specCtx }); });
  test("TC15-N Lewati validasi frontend: kirim tanpa field", { tag: "@p1" }, async ({ page }) => { await runTC15N({ page, ctx: specCtx }); });
  test("TC16-N Nilai checkbox dimanipulasi menjadi nilai tidak dikenal", { tag: "@p2" }, async ({ page }) => { await runTC16N({ page, ctx: specCtx }); });
  test("TC17-N XSS di Judul Kursus ditolak atau di-escape", { tag: "@p1" }, async ({ page }) => { await runTC17N({ page, ctx: specCtx }); });
});

test.describe("Negative — Instruktur Pengajar (Fasilitator)", () => {
  test.use({ storageState: authStatePath("fasilitator") });
  test.describe.configure({ timeout: 90_000 });

  test("TC10-N Fasilitator menambah kursus tanpa Instruktur Pengajar", { tag: "@p2" }, async ({ page }) => { await runTC10N({ page, ctx: specCtx }); });
  test("TC12-N Fasilitator mengosongkan semua pilihan saat Edit", { tag: "@p2" }, async ({ page }) => { await runTC12N({ page, ctx: specCtx }); });
  test("TC14-N Fasilitator mengedit kursus lama tanpa nilai", { tag: "@p2" }, async ({ page }) => { await runTC14N({ page, ctx: specCtx }); });
  test("TC18-N Fasilitator membuka halaman Tambah dan Edit milik Admin", { tag: "@p1" }, async ({ page }) => { await runTC18N({ page, ctx: specCtx }); });
});

test.describe("Negative — Instruktur Pengajar (akses role lain)", () => {
  test.use({ storageState: authStatePath("instruktur") });

  test("TC19-N Instruktur dan Peserta membuka halaman Tambah Kursus", { tag: "@p1" }, async ({ page }) => { await runTC19N({ page, ctx: specCtx }); });
});

test.describe("Edge Case — Instruktur Pengajar (Admin)", () => {
  test.use({ storageState: authStatePath("admin") });
  test.describe.configure({ timeout: 90_000 });

  test("TC20-E Centang lalu batalkan centang sebelum simpan", { tag: "@p2" }, async ({ page }) => { await runTC20E({ page, ctx: specCtx }); });
  test("TC21-E Pilihan tidak hilang saat validasi form gagal", { tag: "@p2" }, async ({ page }) => { await runTC21E({ page, ctx: specCtx }); });
  test("TC22-E Posisi field saat Cakupan Wilayah = Provinsi", { tag: "@p2" }, async ({ page }) => { await runTC22E({ page, ctx: specCtx }); });
  test("TC23-E Edit field lain tidak mengubah Instruktur Pengajar", { tag: "@p1" }, async ({ page }) => { await runTC23E({ page, ctx: specCtx }); });
  test("TC24-E Pilih opsi lewat label dan keyboard", { tag: "@p3" }, async ({ page }) => { await runTC24E({ page, ctx: specCtx }); });
});
