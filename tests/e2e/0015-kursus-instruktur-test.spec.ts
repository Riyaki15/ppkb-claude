import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import {
  cleanupCreated,
  createCtx,
  ensureFixtures,
  runTC01P,
  runTC02P,
  runTC03P,
  runTC04P,
  runTC05P,
  runTC06P,
  runTC07P,
  runTC08P,
  runTC09P,
  runTC10P,
  runTC11P,
  runTC12P,
  runTC13P,
  runTC14P,
  runTC15P,
  runTC16P,
  runTC17P,
  runTC18P,
  runTC19P,
  runTC20N,
  runTC21N,
  runTC22N,
  runTC23N,
  runTC24N,
  runTC25N,
  runTC26N,
  runTC27N,
  runTC28N,
  runTC29N,
  runTC30N,
  runTC31N,
  runTC32N,
  runTC33N,
  runTC34N,
  runTC35N,
  runTC36N,
  runTC37N,
  runTC38N,
  runTC39N,
  runTC40N,
  runTC41N,
  runTC42N,
  runTC43E,
  runTC44E,
  runTC45E,
  runTC46E,
  runTC47E,
  runTC48E,
  runTC49E,
  runTC50E,
} from "../support/flows/kursus-instruktur.flows";

// Test data lifecycle: Admin fixture lessons (A1-A3) are created once in K-1 and kept; everything the TCs create is tracked
// in specCtx and removed in afterAll through the Admin delete endpoints (see cleanupCreated).
// Run with --workers=1: TCs share owned lessons through specCtx and the file is fullyParallel.
const specCtx = createCtx();

test.describe("0015 Kursus — menu Kursus role Instruktur", () => {
  test.describe.configure({ mode: "default", timeout: 120_000 });

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(180_000);
    await ensureFixtures(browser, specCtx);
  });

  test.afterAll(async ({ browser }) => {
    test.setTimeout(180_000);
    await cleanupCreated(browser, specCtx);
  });

  test.describe("Positive — instruktur_i1", () => {
    test.use({ storageState: authStatePath("instruktur_i1") });
    test("TC01-P Instruktur membuka menu Kursus", { tag: "@p1" }, async ({ page }) => {
      await runTC01P({ page, ctx: specCtx });
    });
    test("TC02-P Daftar hanya berisi kursus yang sesuai jenjang dan Instruktur Pengajar", { tag: "@p1" }, async ({ page }) => {
      await runTC02P({ page, ctx: specCtx });
    });
    test("TC03-P Instruktur membuka detail kursus dalam mode baca", { tag: "@p1" }, async ({ page }) => {
      await runTC03P({ page, ctx: specCtx });
    });
    test("TC04-P Instruktur membuka aksi Konten dan melihat seluruh Struktur Konten Admin", { tag: "@p1" }, async ({ page }) => {
      await runTC04P({ page, ctx: specCtx });
    });
    test("TC05-P Instruktur mengubah isi teks pelajaran Admin", { tag: "@p1" }, async ({ page }) => {
      await runTC05P({ page, ctx: specCtx });
    });
    test("TC06-P Instruktur mengubah isi pelajaran Admin bertipe link", { tag: "@p2" }, async ({ page }) => {
      await runTC06P({ page, ctx: specCtx });
    });
    test("TC07-P Instruktur mengganti berkas dokumen pada pelajaran Admin", { tag: "@p2" }, async ({ page }) => {
      await runTC07P({ page, ctx: specCtx });
    });
    test("TC08-P Instruktur menambah pelajaran tambahan pada bagian Admin", { tag: "@p1" }, async ({ page }) => {
      await runTC08P({ page, ctx: specCtx });
    });
    test("TC09-P Instruktur mengubah pelajaran tambahan miliknya sendiri", { tag: "@p1" }, async ({ page }) => {
      await runTC09P({ page, ctx: specCtx });
    });
    test("TC10-P Instruktur mengarsipkan pelajaran tambahan miliknya sendiri (soft delete)", { tag: "@p1" }, async ({ page }) => {
      await runTC10P({ page, ctx: specCtx });
    });
    test("TC11-P Instruktur menambah Sub Quiz milik sendiri", { tag: "@p1" }, async ({ page }) => {
      await runTC11P({ page, ctx: specCtx });
    });
    test("TC12-P Instruktur mengubah Sub Quiz miliknya sendiri", { tag: "@p2" }, async ({ page }) => {
      await runTC12P({ page, ctx: specCtx });
    });
    test("TC13-P Instruktur melihat Sub Quiz Admin dan Sub Quiz Instruktur lain", { tag: "@p2" }, async ({ page }) => {
      await runTC13P({ page, ctx: specCtx });
    });
    test("TC14-P Instruktur hanya dapat memilih tipe Quiz pada Sub Quiz", { tag: "@p2" }, async ({ page }) => {
      await runTC14P({ page, ctx: specCtx });
    });
    test("TC15-P Admin melihat dan mengubah pelajaran tambahan dan Sub Quiz buatan Instruktur", { tag: "@p1" }, async ({ page }) => {
      await runTC15P({ page, ctx: specCtx });
    });
    test("TC16-P Admin menghapus pelajaran tambahan dan Sub Quiz buatan Instruktur", { tag: "@p1" }, async ({ page }) => {
      await runTC16P({ page, ctx: specCtx });
    });
    test("TC17-P Admin menambah pelajaran tambahan dan Sub Quiz sendiri", { tag: "@p2" }, async ({ page }) => {
      await runTC17P({ page, ctx: specCtx });
    });
    test("TC18-P Info terakhir diperbarui tampil di detail konten", { tag: "@p2" }, async ({ page }) => {
      await runTC18P({ page, ctx: specCtx });
    });
    test("TC19-P Progres belajar peserta tetap setelah Instruktur mengubah konten pelajaran Admin", { tag: "@p1" }, async ({ page }) => {
      await runTC19P({ page, ctx: specCtx });
    });
  });

  test.describe("Negative — instruktur_i4", () => {
    test.use({ storageState: authStatePath("instruktur_i4") });
    test("TC20-N Instruktur jenjang tidak cocok tidak melihat kursus", { tag: "@p1" }, async ({ page }) => {
      await runTC20N({ page, ctx: specCtx });
    });
  });

  test.describe("Negative — instruktur_i3", () => {
    test.use({ storageState: authStatePath("instruktur_i3") });
    test("TC21-N Instruktur tingkat tidak cocok tidak melihat kursus", { tag: "@p1" }, async ({ page }) => {
      await runTC21N({ page, ctx: specCtx });
    });
  });

  test.describe("Negative — instruktur_i5", () => {
    test.use({ storageState: authStatePath("instruktur_i5") });
    test("TC22-N Instruktur tanpa Tingkat tidak melihat kursus apa pun", { tag: "@p1" }, async ({ page }) => {
      await runTC22N({ page, ctx: specCtx });
    });
  });

  test.describe("Negative — instruktur_i1", () => {
    test.use({ storageState: authStatePath("instruktur_i1") });
    test("TC23-N Kursus tanpa Instruktur Pengajar tidak tampil", { tag: "@p1" }, async ({ page }) => {
      await runTC23N({ page, ctx: specCtx });
    });
    test("TC24-N Akses langsung halaman kursus di luar akses ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC24N({ page, ctx: specCtx });
    });
    test("TC25-N Akses langsung API baca struktur kursus di luar akses ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC25N({ page, ctx: specCtx });
    });
    test("TC26-N Aksi Duplikasi, Edit kursus dan Atur Kelas tidak tersedia di UI Instruktur", { tag: "@p2" }, async ({ page }) => {
      await runTC26N({ page, ctx: specCtx });
    });
    test("TC27-N Akses langsung edit kursus, atur kelas dan duplikasi ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC27N({ page, ctx: specCtx });
    });
    test("TC28-N Aksi tambah, ubah, hapus dan urut bagian atau materi tidak tersedia", { tag: "@p2" }, async ({ page }) => {
      await runTC28N({ page, ctx: specCtx });
    });
    test("TC29-N Judul dan urutan pelajaran Admin tidak dapat diubah", { tag: "@p2" }, async ({ page }) => {
      await runTC29N({ page, ctx: specCtx });
    });
    test("TC30-N Request langsung ubah struktur bagian, materi dan urutan ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC30N({ page, ctx: specCtx });
    });
    test("TC31-N Tombol hapus pelajaran Admin tidak tersedia", { tag: "@p2" }, async ({ page }) => {
      await runTC31N({ page, ctx: specCtx });
    });
    test("TC32-N Request langsung hapus pelajaran Admin ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC32N({ page, ctx: specCtx });
    });
    test("TC33-N Sub Quiz Admin tidak dapat diubah atau dihapus di UI", { tag: "@p2" }, async ({ page }) => {
      await runTC33N({ page, ctx: specCtx });
    });
    test("TC34-N Request langsung ubah atau hapus Sub Quiz Admin ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC34N({ page, ctx: specCtx });
    });
    test("TC35-N Pelajaran tambahan Instruktur lain tidak dapat diubah atau diarsipkan di UI", { tag: "@p2" }, async ({ page }) => {
      await runTC35N({ page, ctx: specCtx });
    });
    test("TC36-N Request langsung ubah atau arsip pelajaran tambahan Instruktur lain ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC36N({ page, ctx: specCtx });
    });
    test("TC37-N Sub Quiz Instruktur lain tidak dapat diubah atau dihapus di UI", { tag: "@p2" }, async ({ page }) => {
      await runTC37N({ page, ctx: specCtx });
    });
    test("TC38-N Request langsung ubah atau hapus Sub Quiz Instruktur lain ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC38N({ page, ctx: specCtx });
    });
    test("TC39-N Tambah pelajaran tambahan atau Sub Quiz ke kursus di luar akses ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC39N({ page, ctx: specCtx });
    });
    test("TC40-N Pelajaran tambahan dengan judul kosong ditolak", { tag: "@p2" }, async ({ page }) => {
      await runTC40N({ page, ctx: specCtx });
    });
    test("TC41-N Sub Quiz dengan field wajib kosong ditolak", { tag: "@p2" }, async ({ page }) => {
      await runTC41N({ page, ctx: specCtx });
    });
    test("TC42-N Payload XSS pada pelajaran tambahan di-escape", { tag: "@p1" }, async ({ page }) => {
      await runTC42N({ page, ctx: specCtx });
    });
  });

  test.describe("Edge Case — instruktur_i1", () => {
    test.use({ storageState: authStatePath("instruktur_i1") });
    test("TC43-E Pelajaran tambahan terarsip tidak tampil tetapi progres peserta tetap", { tag: "@p1" }, async ({ page }) => {
      await runTC43E({ page, ctx: specCtx });
    });
    test("TC44-E Penambahan konten tidak menggeser urutan pelajaran Admin", { tag: "@p1" }, async ({ page }) => {
      await runTC44E({ page, ctx: specCtx });
    });
    test("TC46-E Judul pelajaran tambahan 500 karakter", { tag: "@p2" }, async ({ page }) => {
      await runTC46E({ page, ctx: specCtx });
    });
    test("TC47-E Admin menghapus pelajaran tambahan saat Instruktur sedang mengeditnya", { tag: "@p2" }, async ({ page }) => {
      await runTC47E({ page, ctx: specCtx });
    });
    test("TC48-E Instruktur dicabut dari Instruktur Pengajar setelah memiliki pelajaran tambahan", { tag: "@p2" }, async ({ page }) => {
      await runTC48E({ page, ctx: specCtx });
    });
    test("TC49-E Klik ganda Simpan pada tambah pelajaran tambahan tidak membuat duplikat", { tag: "@p2" }, async ({ page }) => {
      await runTC49E({ page, ctx: specCtx });
    });
    test("TC50-E Jawaban Quiz peserta tetap setelah Instruktur mengubah konten pelajaran Quiz Admin", { tag: "@p1" }, async ({ page }) => {
      await runTC50E({ page, ctx: specCtx });
    });
  });

  test.describe("Edge Case — instruktur_i4", () => {
    test.use({ storageState: authStatePath("instruktur_i4") });
    test("TC45-E Kursus kelompok jenjang Semua tampil sesuai tingkat instruktur", { tag: "@p2" }, async ({ page }) => {
      await runTC45E({ page, ctx: specCtx });
    });
  });
});
