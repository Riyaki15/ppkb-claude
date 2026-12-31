// Test 0026 — course list, form and management regression for Admin and Fasilitator. Run with --workers=1.
import { test } from "../support/fixtures";
import { sweep } from "../support/helpers/course-regression";
import * as flows from "../support/flows/kursus-regresi.flows";

const ctx = flows.createCtx();

test.describe.configure({ timeout: 150_000 });

test.describe("Positive — Regresi Kursus Admin & Fasilitator", () => {
  test("TC01-P Kolom, filter, dan pagination Semua Kursus", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC01P({ page, browser, ctx });
  });
  test("TC02-P Kursus Saya hanya berisi kursus milik sendiri", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC02P({ page, browser, ctx });
  });
  test("TC03-P Field dan opsi form sesuai tiket", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC03P({ page, browser, ctx });
  });
  test("TC04-P Field dan opsi form sesuai tiket", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC04P({ page, browser, ctx });
  });
  test("TC05-P Semua field terisi tersimpan dan terisi kembali", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC05P({ page, browser, ctx });
  });
  test("TC06-P Kursus langsung dapat dipakai tanpa review Admin", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC06P({ page, browser, ctx });
  });
  test("TC07-P Pilih jenjang DASMEN lalu pindah kelompok", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC07P({ page, browser, ctx });
  });
  test("TC08-P Ubah dan kosongkan nilai opsional", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC08P({ page, browser, ctx });
  });
  test("TC09-P Ubah dari halaman Atur Sasaran & Cakupan Wilayah", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC09P({ page, browser, ctx });
  });
  test("TC10-P Aktif/Nonaktif mengatur tampil di landing page", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC10P({ page, browser, ctx });
  });
  test("TC11-P Status SIAGA berubah tanpa buka form Edit", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC11P({ page, browser, ctx });
  });
  test("TC12-P Tambah, ganti, dan hapus PDF serta video", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC12P({ page, browser, ctx });
  });
  test("TC13-P Tambah saat membuat kursus", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC13P({ page, browser, ctx });
  });
  test("TC14-P Popup, Lihat, dan Unduh PDF", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC14P({ page, browser, ctx });
  });
  test("TC15-P Pilih, simpan, dan kosongkan induk", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC15P({ page, browser, ctx });
  });
  test("TC16-P Opsi induk terbatas milik sendiri", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC16P({ page, browser, ctx });
  });
  test("TC17-P Urutan rantai dan cabang", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC17P({ page, browser, ctx });
  });
  test("TC18-P Panel baca-saja di Detail dan Kelola Konten", { tag: "@p3" }, async ({ page, browser }) => {
    await flows.runTC18P({ page, browser, ctx });
  });
  test("TC19-P Opsi induk mengikuti pemilik", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC19P({ page, browser, ctx });
  });
  test("TC20-P Relasi program tetap setelah pemilik diganti", { tag: "@p3" }, async ({ page, browser }) => {
    await flows.runTC20P({ page, browser, ctx });
  });
  test("TC21-P Konfirmasi dan atribut hasil duplikasi", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC21P({ page, browser, ctx });
  });
  test("TC22-P Duplikasi kursus sendiri", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC22P({ page, browser, ctx });
  });
  test("TC23-P Konten lengkap tersalin tanpa data peserta", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC23P({ page, browser, ctx });
  });
  test("TC24-P Ubah kursus dan konten tanpa mengganti pembuat", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC24P({ page, browser, ctx });
  });
  test("TC25-P Tombol Mulai Belajar dan alert jadwal", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC25P({ page, browser, ctx });
  });
  test("TC26-P H-3 sampai tanggal berakhir", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC26P({ page, browser, ctx });
  });
  test("TC27-P Kursus lewat tanggal selesai dinonaktifkan task 00:10 WIB", { tag: "@p2" }, async ({ page, browser }) => {
    const stage = await flows.runTC27P({ page, browser, ctx });
    test.skip(stage === "prepared", "BLOCKED: data prepared, verify in a run after 00:10 WIB");
  });
});

test.describe("Negative — Regresi Kursus Admin & Fasilitator", () => {
  test("TC28-N Judul, Moda, Kelompok Jenjang kosong", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC28N({ page, browser, ctx });
  });
  test("TC29-N Simpan tanpa memilih satu pun", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC29N({ page, browser, ctx });
  });
  test("TC30-N Tidak mencentang jenjang", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC30N({ page, browser, ctx });
  });
  test("TC31-N Bukan PDF dan PDF > 5MB", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC31N({ page, browser, ctx });
  });
  test("TC32-N URL situs lain dan teks bebas", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC32N({ page, browser, ctx });
  });
  test("TC33-N Nilai continues_from dimanipulasi", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC33N({ page, browser, ctx });
  });
  test("TC34-N A dijadikan lanjutan turunannya", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC34N({ page, browser, ctx });
  });
  test("TC35-N Simpan setelah diubah sesi lain", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC35N({ page, browser, ctx });
  });
  test("TC36-N Edit, copy, dan riwayat milik Admin", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC36N({ page, browser, ctx });
  });
  test("TC37-N Daftar, edit, sasaran, dan duplikasi moderation", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC37N({ page, browser, ctx });
  });
  test("TC38-N Form, copy, dan riwayat", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC38N({ page, browser, ctx });
  });
  test("TC39-N Hanya POST", { tag: "@p3" }, async ({ page, browser }) => {
    await flows.runTC39N({ page, browser, ctx });
  });
  test("TC40-N URL langsung player, pelajaran, kuis", { tag: "@p1" }, async ({ page, browser }) => {
    await flows.runTC40N({ page, browser, ctx });
  });
  test("TC41-N XSS dan SQL di judul, informasi panduan, pencarian", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC41N({ page, browser, ctx });
  });
  test("TC42-N Menutup dialog konfirmasi", { tag: "@p3" }, async ({ page, browser }) => {
    await flows.runTC42N({ page, browser, ctx });
  });
});

test.describe("Edge Case — Regresi Kursus Admin & Fasilitator", () => {
  test("TC43-E 200 dan 201 karakter", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC43E({ page, browser, ctx });
  });
  test("TC44-E Akhiran tidak melewati batas", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC44E({ page, browser, ctx });
  });
  test("TC45-E Negatif, desimal, sangat besar", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC45E({ page, browser, ctx });
  });
  test("TC46-E Tepat 5MB dan 5MB+1 byte", { tag: "@p3" }, async ({ page, browser }) => {
    await flows.runTC46E({ page, browser, ctx });
  });
  test("TC47-E Status tombol simpan mengikuti seluruh baris", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC47E({ page, browser, ctx });
  });
  test("TC48-E Ganti tipe atau hapus baris berisi teks invalid", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC48E({ page, browser, ctx });
  });
  test("TC49-E Hapus PDF di sumber", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC49E({ page, browser, ctx });
  });
  test("TC50-E Batas luar aturan jadwal", { tag: "@p3" }, async ({ page, browser }) => {
    await flows.runTC50E({ page, browser, ctx });
  });
  test("TC51-E Pengunjung belum terdaftar", { tag: "@p2" }, async ({ page, browser }) => {
    await flows.runTC51E({ page, browser, ctx });
  });
  test("TC52-E Checkbox mengikuti Master Jenjang", { tag: "@p3" }, async ({ page, browser }) => {
    await flows.runTC52E({ page, browser, ctx });
  });
  test("TC53-E Urutan tanggal tidak logis", { tag: "@p3" }, async ({ page, browser }) => {
    await flows.runTC53E({ page, browser, ctx });
  });
});

// Removes disposable QA26 courses (user-approved). Fasilitator fixtures "QA26 F-*" and the auto-off probe stay.
test.afterAll(async ({ browser }) => {
  test.setTimeout(400_000);
  await sweep(browser);
});
