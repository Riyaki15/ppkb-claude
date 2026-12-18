import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import {
  cleanupCreated,
  createCtx,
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
  runTC14N,
  runTC15N,
  runTC16N,
  runTC17N,
  runTC18N,
  runTC19N,
  runTC20N,
  runTC21N,
  runTC22N,
  runTC23N,
  runTC24N,
  runTC25N,
  runTC26N,
  runTC27E,
  runTC28E,
  runTC29E,
  runTC30E,
  runTC31E,
  runTC32E,
  runTC33P,
  runTC34P,
  runTC35P,
  runTC36P,
  runTC37P,
  runTC38P,
  runTC39P,
  runTC40N,
  runTC41N,
  runTC42N,
} from "../support/flows/paket-soal-instruktur.flows";

// Test data lifecycle: packages created by the tests are tracked in specCtx and removed in afterAll through the same
// delete endpoint the "Hapus" button posts to (see cleanupCreated). Admin master packages are never modified.
// Run with --workers=1: the package created by I-1 (specCtx.own) is shared by several TCs and the file is fullyParallel.
const specCtx = createCtx();

test.describe("0014 Paket Soal — menu Paket Soal role Instruktur", () => {
  test.describe.configure({ mode: "default", timeout: 120_000 });

  test.afterAll(async ({ browser }) => {
    test.setTimeout(180_000);
    await cleanupCreated(browser, specCtx);
  });

  test.describe("Instruktur I-1 (Nasional, SD) — Positive", () => {
    test.use({ storageState: authStatePath("instruktur_i1") });
    test("TC01-P Menu Paket Soal tersedia di semua tingkat Instruktur", { tag: "@p1" }, async ({ page }) => {
      await runTC01P({ page, ctx: specCtx });
    });
    test("TC02-P Daftar paket I-1 hanya jenjang SD dan DASMEN", { tag: "@p1" }, async ({ page }) => {
      await runTC02P({ page, ctx: specCtx });
    });
    test("TC05-P Provinsi dan Kabupaten dengan jenjang SD melihat himpunan sama dengan Nasional", { tag: "@p2" }, async ({ page }) => {
      await runTC05P({ page, ctx: specCtx });
    });
    test("TC06-P Tampilan dan fungsi dasar sama dengan Paket Soal Admin", { tag: "@p2" }, async ({ page }) => {
      await runTC06P({ page, ctx: specCtx });
    });
    test("TC07-P Instruktur I-1 membuat paket soal baru", { tag: "@p1" }, async ({ page }) => {
      await runTC07P({ page, ctx: specCtx });
    });
    test("TC08-P Paket buatan I-1 tampil di instruktur lain jenjang SD", { tag: "@p2" }, async ({ page }) => {
      await runTC08P({ page, ctx: specCtx });
    });
    test("TC09-P Instruktur I-1 mengubah paket miliknya", { tag: "@p1" }, async ({ page }) => {
      await runTC09P({ page, ctx: specCtx });
    });
    test("TC10-P Paket Admin hanya dapat dilihat dan dipakai", { tag: "@p1" }, async ({ page }) => {
      await runTC10P({ page, ctx: specCtx });
    });
    test("TC11-P Instruktur mengelola soal pada paket miliknya", { tag: "@p2" }, async ({ page }) => {
      await runTC11P({ page, ctx: specCtx });
    });
    test("TC12-P Duplikat paket Admin menjadi milik instruktur, master tidak berubah", { tag: "@p2" }, async ({ page }) => {
      await runTC12P({ page, ctx: specCtx });
    });
  });

  test.describe("Instruktur I-6 (TK-PAUD) dan I-4 (SMP) — daftar per jenjang", () => {
    test.describe("I-6 TK-PAUD", () => {
      test.use({ storageState: authStatePath("instruktur") });
      test("TC03-P Daftar paket I-6 (TK-PAUD) hanya jenjang PAUD", { tag: "@p2" }, async ({ page }) => {
        await runTC03P({ page, ctx: specCtx });
      });
    });
    test.describe("I-4 SMP", () => {
      test.use({ storageState: authStatePath("instruktur_i4") });
      test("TC04-P Daftar paket I-4 hanya jenjang SMP dan DASMEN", { tag: "@p2" }, async ({ page }) => {
        await runTC04P({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Admin — sisi pembanding", () => {
    test.use({ storageState: authStatePath("admin") });
    test("TC13-P Admin melihat paket instruktur dengan pembuat yang benar", { tag: "@p2" }, async ({ page }) => {
      await runTC13P({ page, ctx: specCtx });
    });
  });

  test.describe("Instruktur I-1 (Nasional, SD) — Negative", () => {
    test.use({ storageState: authStatePath("instruktur_i1") });
    test("TC14-N Ubah paket Admin lewat request langsung ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC14N({ page, ctx: specCtx });
    });
    test("TC15-N Publish dan hapus paket Admin lewat request langsung ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC15N({ page, ctx: specCtx });
    });
    test("TC17-N Detail paket jenjang lain lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC17N({ page, ctx: specCtx });
    });
    test("TC19-N Fasilitator, Peserta, dan Instruktur tidak masuk ke halaman yang bukan haknya", { tag: "@p2" }, async ({ page }) => {
      await runTC19N({ page, ctx: specCtx });
    });
    test("TC20-N Jenjang dan pembuat tidak bisa dipalsukan lewat request langsung", { tag: "@p1" }, async ({ page }) => {
      await runTC20N({ page, ctx: specCtx });
    });
    test("TC21-N Nama paket kosong ditolak", { tag: "@p2" }, async ({ page }) => {
      await runTC21N({ page, ctx: specCtx });
    });
    test("TC22-N Kode paket kosong ditolak", { tag: "@p2" }, async ({ page }) => {
      await runTC22N({ page, ctx: specCtx });
    });
    test("TC23-N Paket AKG tanpa kompetensi ditolak", { tag: "@p2" }, async ({ page }) => {
      await runTC23N({ page, ctx: specCtx });
    });
    test("TC24-N Kode paket yang sudah dipakai ditolak", { tag: "@p2" }, async ({ page }) => {
      await runTC24N({ page, ctx: specCtx });
    });
    test("TC25-N Nama paket berisi skrip ditampilkan sebagai teks", { tag: "@p2" }, async ({ page }) => {
      await runTC25N({ page, ctx: specCtx });
    });
    test("TC26-N Pencarian tidak membocorkan paket jenjang lain", { tag: "@p2" }, async ({ page }) => {
      await runTC26N({ page, ctx: specCtx });
    });
  });

  test.describe("Instruktur I-2 (Provinsi, SD) — Negative", () => {
    test.use({ storageState: authStatePath("instruktur_i2") });
    test("TC16-N Instruktur lain tidak bisa mengubah atau menghapus paket milik I-1", { tag: "@p1" }, async ({ page }) => {
      await runTC16N({ page, ctx: specCtx });
    });
  });

  test.describe("Instruktur I-5 (tanpa jenjang) — Negative", () => {
    test.use({ storageState: authStatePath("instruktur_i5") });
    test("TC18-N I-5 tidak bisa melihat dan membuat paket", { tag: "@p2" }, async ({ page }) => {
      await runTC18N({ page, ctx: specCtx });
    });
  });

  test.describe("Edge Case", () => {
    test.describe("I-4 SMP", () => {
      test.use({ storageState: authStatePath("instruktur_i4") });
      test("TC27-E Paket buatan SD tidak terlihat jenjang lain", { tag: "@p2" }, async ({ page }) => {
        await runTC27E({ page, ctx: specCtx });
      });
    });
    test.describe("I-1 SD", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC28-E Parameter jenjang di URL tidak melebarkan hasil", { tag: "@p2" }, async ({ page }) => {
        await runTC28E({ page, ctx: specCtx });
      });
      test("TC30-E Nama paket 300 karakter", { tag: "@p3" }, async ({ page }) => {
        await runTC30E({ page, ctx: specCtx });
      });
      test("TC31-E Klik Simpan dua kali cepat membuat satu paket", { tag: "@p3" }, async ({ page }) => {
        await runTC31E({ page, ctx: specCtx });
      });
    });
    test.describe("I-7 SMA", () => {
      test.use({ storageState: authStatePath("instruktur_i7") });
      test("TC29-E Instruktur SMA melihat paket SMA dan DASMEN", { tag: "@p2" }, async ({ page }) => {
        await runTC29E({ page, ctx: specCtx });
      });
    });
    test.describe("I-2 Provinsi SD", () => {
      test.use({ storageState: authStatePath("instruktur_i2") });
      test("TC32-E Duplikat paket milik instruktur lain menjadi milik sendiri", { tag: "@p3" }, async ({ page }) => {
        await runTC32E({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Instruktur I-1 (Nasional, SD) — Kelola Soal", () => {
    test.use({ storageState: authStatePath("instruktur_i1") });
    test("TC33-P Tambah soal ke paket sendiri", { tag: "@p1" }, async ({ page }) => {
      await runTC33P({ page, ctx: specCtx });
    });
    test("TC34-P Edit soal", { tag: "@p2" }, async ({ page }) => {
      await runTC34P({ page, ctx: specCtx });
    });
    test("TC35-P Hapus soal (Batal dan konfirmasi)", { tag: "@p2" }, async ({ page }) => {
      await runTC35P({ page, ctx: specCtx });
    });
    test("TC36-P Ubah urutan soal dengan tombol naik dan turun", { tag: "@p2" }, async ({ page }) => {
      await runTC36P({ page, ctx: specCtx });
    });
    test("TC37-P Pengaturan Paket mengubah nama dan target kompetensi", { tag: "@p2" }, async ({ page }) => {
      await runTC37P({ page, ctx: specCtx });
    });
    test("TC38-P Import soal dari Excel", { tag: "@p2" }, async ({ page }) => {
      await runTC38P({ page, ctx: specCtx });
    });
    test("TC39-P Salin soal dari paket lain", { tag: "@p2" }, async ({ page }) => {
      await runTC39P({ page, ctx: specCtx });
    });
    test("TC40-N Import menolak baris tidak valid", { tag: "@p2" }, async ({ page }) => {
      await runTC40N({ page, ctx: specCtx });
    });
    test("TC41-N Endpoint Kelola Soal pada paket milik orang lain ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC41N({ page, ctx: specCtx });
    });
    test("TC42-N Validasi form soal", { tag: "@p2" }, async ({ page }) => {
      await runTC42N({ page, ctx: specCtx });
    });
  });
});
