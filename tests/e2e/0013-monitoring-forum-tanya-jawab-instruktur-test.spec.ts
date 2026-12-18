import { test } from "../support/fixtures";
import { authStatePath, EMPTY_STATE } from "../support/helpers/auth-state";
import { ensureFixtures as ensureCourseFixtures } from "../support/flows/monitoring-instruktur.flows";
import {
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
  runTC11N,
  runTC12N,
  runTC13N,
  runTC14N,
  runTC15N,
  runTC16N,
  runTC17N,
  runTC18N,
  runTC19N,
  runTC20N,
  runTC21E,
  runTC22E,
  runTC23E,
  runTC24E,
  runTC25E,
  runTC26E,
  runTC27E,
  runTC28E,
} from "../support/flows/monitoring-forum-instruktur.flows";

// CLEANUP SKIPPED: aplikasi tidak punya fitur delete kursus di UI dan test ini tidak membuat data baru. Kursus K-1..K-6 dan
// akun I-1..I-6 milik test 0008; K-7..K-9 adalah data staging yang sudah ada (tidak diubah). TC25-E (mapping K-1) dan
// TC26-E (Jenjang Mengajar I-1) memulihkan datanya di blok finally.

const specCtx = createCtx();

test.describe("0013 Monitoring Forum Tanya Jawab — tab Forum Tanya Jawab role Instruktur", () => {
  // Courses and accounts are shared and TC25-E / TC26-E mutate them: run this file with --workers=1 (the project is
  // fullyParallel) so the mutating tests never overlap the read tests, but do not skip the rest after a failure
  // (so not "serial").
  test.describe.configure({ mode: "default", timeout: 90_000 });

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(300_000);
    // Re-uses the idempotent fixture setup of test 0008 (K-1 mapping Nasional + Provinsi, K-3/K-5/K-6 find-or-create).
    await ensureCourseFixtures(browser, specCtx);
  });

  test.describe("Positive — daftar Pelatihan, detail forum, dan role lain", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC01-P Dropdown Pelatihan hanya memuat kursus yang cocok untuk I-1", { tag: "@p1" }, async ({ page }) => {
        await runTC01P({ page, ctx: specCtx });
      });
      test("TC06-P Detail Forum K-1 tampil lengkap lewat dropdown", { tag: "@p1" }, async ({ page }) => {
        await runTC06P({ page, ctx: specCtx });
      });
      test("TC07-P Detail Forum K-7 berisi diskusi yang sama dengan Admin", { tag: "@p2" }, async ({ page }) => {
        await runTC07P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-2 (Provinsi, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i2") });
      test("TC02-P Dropdown Pelatihan memuat K-1 dan K-2 untuk I-2", { tag: "@p2" }, async ({ page }) => {
        await runTC02P({ page, ctx: specCtx });
      });
      test("TC08-P Detail Forum K-1 dibuka I-2 sama dengan yang dilihat I-1", { tag: "@p2" }, async ({ page }) => {
        await runTC08P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-3 (Kabupaten, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i3") });
      test("TC03-P Dropdown Pelatihan hanya memuat K-2 untuk I-3", { tag: "@p2" }, async ({ page }) => {
        await runTC03P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-4 (Nasional, SMP)", () => {
      test.use({ storageState: authStatePath("instruktur_i4") });
      test("TC04-P Dropdown Pelatihan menyaring jenjang SMP", { tag: "@p2" }, async ({ page }) => {
        await runTC04P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-6 (Nasional, TK-PAUD)", () => {
      test.use({ storageState: authStatePath("instruktur") });
      test("TC05-P Instruktur jenjang TK-PAUD melihat kursus kelompok PAUD (Contoh 2)", { tag: "@p2" }, async ({ page }) => {
        await runTC05P({ page, ctx: specCtx });
      });
    });

    test.describe("Admin", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC09-P Admin tetap melihat semua kursus di tab Forum Tanya Jawab", { tag: "@p1" }, async ({ page }) => {
        await runTC09P({ page, ctx: specCtx });
      });
    });

    test.describe("Fasilitator", () => {
      test.use({ storageState: authStatePath("fasilitator") });
      test("TC10-P Fasilitator tetap membuka tab Forum Tanya Jawab", { tag: "@p2" }, async ({ page }) => {
        await runTC10P({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Negative — akses ditolak dan input berbahaya", () => {
    test.describe("Instruktur I-2 (Provinsi, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i2") });
      test("TC11-N Tingkat tidak sesuai: K-7 lewat URL ditolak dan isi diskusi tidak bocor", { tag: "@p1" }, async ({ page }) => {
        await runTC11N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC12-N Jenjang tidak sesuai: K-3 lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC12N({ page, ctx: specCtx });
      });
      test("TC13-N Kursus tanpa Instruktur Pengajar (K-4) lewat URL ditolak", { tag: "@p2" }, async ({ page }) => {
        await runTC13N({ page, ctx: specCtx });
      });
      test("TC16-N Instruktur memakai route Fasilitator/Admin ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC16N({ page, ctx: specCtx });
      });
      test("TC19-N Payload SQL injection pada course_id tidak menembus filter akses", { tag: "@p1" }, async ({ page }) => {
        await runTC19N({ page, ctx: specCtx });
      });
      test("TC20-N Payload XSS pada kolom cari Pelatihan tidak dieksekusi", { tag: "@p1" }, async ({ page }) => {
        await runTC20N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-5 (tanpa Tingkat)", () => {
      test.use({ storageState: authStatePath("instruktur_i5") });
      test("TC14-N Instruktur tanpa Tingkat tidak mendapat tab Forum Tanya Jawab", { tag: "@p2" }, async ({ page }) => {
        await runTC14N({ page, ctx: specCtx });
      });
      test("TC15-N Instruktur tanpa Tingkat membuka forum K-1 lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC15N({ page, ctx: specCtx });
      });
    });

    test.describe("Peserta", () => {
      test.use({ storageState: authStatePath("peserta") });
      test("TC17-N Peserta membuka tab Forum Monitoring Instruktur ditolak", { tag: "@p2" }, async ({ page }) => {
        await runTC17N({ page, ctx: specCtx });
      });
    });

    test.describe("Tanpa login", () => {
      test.use({ storageState: EMPTY_STATE });
      test("TC18-N Pengguna anonim diarahkan ke halaman login", { tag: "@p2" }, async ({ page }) => {
        await runTC18N({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Edge Case — nilai tidak valid, kelompok jenjang, dan perubahan mapping", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC21-E course_id tidak valid tidak menampilkan data dan bukan 500", { tag: "@p2" }, async ({ page }) => {
        await runTC21E({ page, ctx: specCtx });
      });
      test("TC22-E Kursus kelompok Semua tampil untuk Nasional semua jenjang, tidak untuk tingkat lain", { tag: "@p2" }, async ({ page }) => {
        await runTC22E({ page, ctx: specCtx });
      });
      test("TC23-E Kursus multi-jenjang tampil untuk SD dan SMP, tidak untuk Provinsi maupun TK-PAUD", { tag: "@p2" }, async ({ page }) => {
        await runTC23E({ page, ctx: specCtx });
      });
      test("TC24-E Autocomplete Pelatihan tidak membocorkan kursus di luar mapping", { tag: "@p2" }, async ({ page }) => {
        await runTC24E({ page, ctx: specCtx });
      });
      test("TC27-E Reset pilihan Pelatihan mengembalikan halaman ke keadaan awal", { tag: "@p3" }, async ({ page }) => {
        await runTC27E({ page, ctx: specCtx });
      });
      test("TC28-E Kursus tanpa diskusi menampilkan keadaan kosong, bukan error", { tag: "@p3" }, async ({ page }) => {
        await runTC28E({ page, ctx: specCtx });
      });
    });

    // Mutating tests last: they change shared data (and always restore it).
    test.describe("Admin", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC25-E Mapping kursus berubah: I-2 kehilangan akses K-1 lalu pulih", { tag: "@p2" }, async ({ page }) => {
        await runTC25E({ page, ctx: specCtx });
      });
      test("TC26-E Jenjang instruktur berubah: I-1 kehilangan K-1 lalu pulih", { tag: "@p2" }, async ({ page }) => {
        await runTC26E({ page, ctx: specCtx });
      });
    });
  });
});
