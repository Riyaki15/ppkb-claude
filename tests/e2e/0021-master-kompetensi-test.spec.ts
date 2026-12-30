import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import { asRole, cleanupKompetensi, createKompetensiCtx } from "../support/helpers/kompetensi-data";
import * as flows from "../support/flows/master-kompetensi.flows";
import * as use from "../support/flows/kompetensi-pemakai.flows";
import { cleanupConsumers } from "../support/helpers/kompetensi-cleanup";

// Data Master Kompetensi regression (tickets 00131J, 00133A, 0013FO, 0013CU, 0014A8, 00136V, 0013WK, 001466,
// 00134L, 0013RT, 00132C). Writes only touch QA21 data and the three QA courses; afterAll removes it.
// Run with --workers=1.
const specCtx = createKompetensiCtx();

test.use({ storageState: authStatePath("admin") });
test.describe.configure({ timeout: 90_000 });

test.afterAll(async ({ browser }) => {
  test.setTimeout(300_000);
  // Consumers first: a kompetensi still used by a course or paket cannot be deleted.
  await cleanupConsumers(browser);
  await asRole(browser, "admin", cleanupKompetensi);
});

test.describe("Positive — Master Kompetensi", () => {
  test("TC01-P Daftar tampil per kompetensi per kelompok", { tag: "@p2" }, async ({ page }) => flows.runTC01P({ page, ctx: specCtx }));
  test("TC02-P Tambah dan ubah Nama Kompetensi", { tag: "@p2" }, async ({ page }) => flows.runTC02P({ page, ctx: specCtx }));
  test("TC03-P Tambah kompetensi DASMEN", { tag: "@p1" }, async ({ page }) => flows.runTC03P({ page, ctx: specCtx }));
  test("TC04-P Ubah deskripsi dan status", { tag: "@p2" }, async ({ page }) => flows.runTC04P({ page, ctx: specCtx }));
  test("TC05-P Tambah dua materi dan hitung JP", { tag: "@p1" }, async ({ page }) => flows.runTC05P({ page, ctx: specCtx }));
  test("TC06-P Tambah sub materi", { tag: "@p2" }, async ({ page }) => flows.runTC06P({ page, ctx: specCtx }));
  test("TC07-P Ubah dan hapus materi dan sub materi", { tag: "@p2" }, async ({ page }) => flows.runTC07P({ page, ctx: specCtx }));
  test("TC08-P Cari lewat materi dan sub materi", { tag: "@p2" }, async ({ page }) => flows.runTC08P({ page, ctx: specCtx }));
  test("TC09-P Kembali mempertahankan filter", { tag: "@p3" }, async ({ page }) => flows.runTC09P({ page, ctx: specCtx }));
  test("TC10-P Tambah kompetensi kelompok Semua", { tag: "@p2" }, async ({ page }) => flows.runTC10P({ page, ctx: specCtx }));
  test("TC11-P Ubah kelompok kompetensi tanpa materi", { tag: "@p2" }, async ({ page }) => flows.runTC11P({ page, ctx: specCtx }));
  test("TC12-P Hapus kompetensi tanpa materi dan belum dipakai", { tag: "@p1" }, async ({ page }) => flows.runTC12P({ page, ctx: specCtx }));
  test("TC13-P Pilih kompetensi dan lihat preview", { tag: "@p2" }, async ({ page }) => use.runTC13P({ page, ctx: specCtx }));
  test("TC14-P Import dengan urutan diubah", { tag: "@p1" }, async ({ page }) => use.runTC14P({ page, ctx: specCtx }));
  test("TC15-P Hasil import bisa diedit", { tag: "@p2" }, async ({ page }) => use.runTC15P({ page, ctx: specCtx }));
  test("TC16-P Fasilitator import ke kursus sendiri", { tag: "@p2" }, async ({ page, browser }) => use.runTC16P({ page, browser, ctx: specCtx }));
  test("TC17-P Tambah soal dengan kompetensi, materi, sub materi", { tag: "@p1" }, async ({ page }) => use.runTC17P({ page, ctx: specCtx }));
  test("TC18-P Edit soal terisi otomatis", { tag: "@p2" }, async ({ page }) => use.runTC18P({ page, ctx: specCtx }));
  test("TC19-P Filter status dan tab digabung dengan pencarian", { tag: "@p2" }, async ({ page }) => flows.runTC19P({ page, ctx: specCtx }));
  test("TC20-P Tambah Pertanyaan memakai dropdown berjenjang", { tag: "@p2" }, async ({ page }) => use.runTC20P({ page, ctx: specCtx }));
  test("TC21-P Pengaturan Quiz menampilkan jumlah dan bobot", { tag: "@p2" }, async ({ page }) => use.runTC21P({ page, ctx: specCtx }));
  test("TC22-P Kompetensi dan paket tersedia di kursus Semua", { tag: "@p2" }, async ({ page }) => use.runTC22P({ page, ctx: specCtx }));
});

test.describe("Negative — Master Kompetensi", () => {
  test("TC23-N Nama kompetensi tidak dipilih", { tag: "@p2" }, async ({ page }) => flows.runTC23N({ page, ctx: specCtx }));
  test("TC24-N Kelompok jenjang tidak dipilih", { tag: "@p2" }, async ({ page }) => flows.runTC24N({ page, ctx: specCtx }));
  test("TC25-N Kompetensi ganda pada kelompok sama", { tag: "@p1" }, async ({ page }) => flows.runTC25N({ page, ctx: specCtx }));
  test("TC26-N Nama kosong atau hanya spasi", { tag: "@p2" }, async ({ page }) => flows.runTC26N({ page, ctx: specCtx }));
  test("TC27-N Nama Kompetensi duplikat", { tag: "@p2" }, async ({ page }) => flows.runTC27N({ page, ctx: specCtx }));
  test("TC28-N Hapus Nama yang dipakai kompetensi", { tag: "@p1" }, async ({ page }) => flows.runTC28N({ page, ctx: specCtx }));
  test("TC29-N JP Daring dan Luring sama-sama 0", { tag: "@p2" }, async ({ page }) => flows.runTC29N({ page, ctx: specCtx }));
  test("TC30-N JP di luar rentang atau bukan angka", { tag: "@p2" }, async ({ page }) => flows.runTC30N({ page, ctx: specCtx }));
  test("TC31-N Payload XSS", { tag: "@p1" }, async ({ page }) => flows.runTC31N({ page, ctx: specCtx }));
  test("TC32-N SQL injection pencarian dan id tidak valid", { tag: "@p1" }, async ({ page }) => flows.runTC32N({ page, ctx: specCtx }));
  test("TC33-N Ubah kelompok kompetensi bermateri", { tag: "@p1" }, async ({ page }) => flows.runTC33N({ page, ctx: specCtx }));
  test("TC34-N Hapus kompetensi bermateri", { tag: "@p1" }, async ({ page }) => flows.runTC34N({ page, ctx: specCtx }));
  test("TC35-N Hapus kompetensi yang dipakai kursus", { tag: "@p1" }, async ({ page }) => use.runTC35N({ page, ctx: specCtx }));
  test("TC36-N Batal pada dialog konfirmasi", { tag: "@p2" }, async ({ page }) => flows.runTC36N({ page, ctx: specCtx }));
  test("TC37-N Role lain membuka halaman master", { tag: "@p1" }, async ({ page, browser }) => flows.runTC37N({ page, browser, ctx: specCtx }));
  test("TC38-N Role atau pemilik tidak berhak", { tag: "@p1" }, async ({ page, browser }) => use.runTC38N({ page, browser, ctx: specCtx }));
  test("TC39-N Import tanpa kompetensi terpilih", { tag: "@p2" }, async ({ page }) => use.runTC39N({ page, ctx: specCtx }));
  test("TC40-N Kompetensi dan materi nonaktif tidak tampil", { tag: "@p2" }, async ({ page }) => use.runTC40N({ page, ctx: specCtx }));
  test("TC41-N Payload import dimanipulasi", { tag: "@p1" }, async ({ page }) => use.runTC41N({ page, ctx: specCtx }));
  test("TC42-N Import setelah kelas dimulai", { tag: "@p1" }, async ({ page }) => use.runTC42N({ page, ctx: specCtx }));
  test("TC43-N Sub materi milik materi lain", { tag: "@p2" }, async ({ page }) => use.runTC43N({ page, ctx: specCtx }));
  test("TC44-N Nama materi dan sub materi kosong", { tag: "@p2" }, async ({ page }) => flows.runTC44N({ page, ctx: specCtx }));
});

test.describe("Edge Case — Master Kompetensi", () => {
  test("TC45-E Nilai batas JP diterima", { tag: "@p2" }, async ({ page }) => flows.runTC45E({ page, ctx: specCtx }));
  test("TC46-E Batas panjang isian", { tag: "@p3" }, async ({ page }) => flows.runTC46E({ page, ctx: specCtx }));
  test("TC47-E Materi nonaktif tidak dihitung", { tag: "@p2" }, async ({ page }) => flows.runTC47E({ page, ctx: specCtx }));
  test("TC48-E Klik ganda Simpan kompetensi", { tag: "@p1" }, async ({ page }) => flows.runTC48E({ page, ctx: specCtx }));
  test("TC49-E Ganti kompetensi dan materi", { tag: "@p2" }, async ({ page }) => use.runTC49E({ page, ctx: specCtx }));
  test("TC50-E Ubah urutan preview tidak mengubah master", { tag: "@p2" }, async ({ page }) => use.runTC50E({ page, ctx: specCtx }));
  test("TC51-E Kelompok tanpa JP pada moda terpilih", { tag: "@p3" }, async ({ page }) => use.runTC51E({ page, ctx: specCtx }));
  test("TC52-E Kompetensi nonaktif tidak ditawarkan", { tag: "@p2" }, async ({ page }) => use.runTC52E({ page, ctx: specCtx }));
});
