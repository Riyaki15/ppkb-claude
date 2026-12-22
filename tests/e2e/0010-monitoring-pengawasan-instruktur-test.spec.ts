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
  runTC21N,
  runTC22E,
  runTC23E,
  runTC24E,
  runTC25E,
  runTC26E,
  runTC27E,
  runTC28P,
  runTC29P,
  runTC30P,
  runTC31P,
  runTC32P,
  runTC33P,
  runTC34P,
  runTC37E,
  runTC36E,
} from "../support/flows/monitoring-pengawasan-instruktur.flows";

// CLEANUP SKIPPED: test ini hanya membaca (tidak ada POST data). Kursus K-1..K-6 dan akun I-1..I-6 milik test 0008;
// TC25-E mengubah mapping K-1 dan memulihkannya di blok finally.

const specCtx = createCtx();

test.describe("0010 Monitoring Pengawasan — tab Pengawasan role Instruktur", () => {
  // Courses and accounts are shared and TC25-E mutates K-1: keep file order on one worker (the project is
  // fullyParallel) but do not skip the rest after a failure (so not "serial").
  test.describe.configure({ mode: "default", timeout: 90_000 });

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(300_000);
    // Re-uses the idempotent fixture setup of test 0008 (K-1 mapping Nasional + Provinsi, K-3/K-5/K-6 find-or-create).
    await ensureCourseFixtures(browser, specCtx);
  });

  test.describe("Positive — visibilitas tab dan pelatihan", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC01-P Instruktur melihat dan membuka tab Pengawasan", { tag: "@p1" }, async ({ page }) => {
        await runTC01P({ page, ctx: specCtx });
      });
      test("TC02-P Dropdown Pelatihan hanya memuat kursus yang cocok untuk I-1", { tag: "@p1" }, async ({ page }) => {
        await runTC02P({ page, ctx: specCtx });
      });
      test("TC07-P Memilih pelatihan menampilkan tabel pengawasan peserta", { tag: "@p1" }, async ({ page }) => {
        await runTC07P({ page, ctx: specCtx });
      });
      test("TC08-P Data dan filter K-1 sama dengan tab Pengawasan Admin", { tag: "@p2" }, async ({ page }) => {
        await runTC08P({ page, ctx: specCtx });
      });
      test("TC09-P Pencarian peserta menyaring baris", { tag: "@p2" }, async ({ page }) => {
        await runTC09P({ page, ctx: specCtx });
      });
      test("TC10-P Lihat Aktivitas membuka rincian aktivitas peserta", { tag: "@p2" }, async ({ page }) => {
        await runTC10P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-2 (Provinsi, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i2") });
      test("TC03-P Dropdown Pelatihan memuat kursus dengan Provinsi dan jenjang SD", { tag: "@p2" }, async ({ page }) => {
        await runTC03P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-3 (Kabupaten, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i3") });
      test("TC04-P Dropdown Pelatihan memuat kursus dengan Kabupaten dan jenjang SD", { tag: "@p2" }, async ({ page }) => {
        await runTC04P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-4 (Nasional, SMP)", () => {
      test.use({ storageState: authStatePath("instruktur_i4") });
      test("TC05-P Dropdown Pelatihan menyaring jenjang SMP", { tag: "@p1" }, async ({ page }) => {
        await runTC05P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-6 (Nasional, TK-PAUD)", () => {
      test.use({ storageState: authStatePath("instruktur") });
      test("TC06-P Dropdown Pelatihan menyaring jenjang TK-PAUD", { tag: "@p2" }, async ({ page }) => {
        await runTC06P({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Negative — akses ditolak dan input berbahaya", () => {
    test.describe("Instruktur I-5 (tanpa Tingkat)", () => {
      test.use({ storageState: authStatePath("instruktur_i5") });
      test("TC11-N Instruktur tanpa Tingkat melihat tab tetapi tanpa pelatihan", { tag: "@p1" }, async ({ page }) => {
        await runTC11N({ page, ctx: specCtx });
      });
      test("TC15-N Instruktur tanpa Tingkat membuka K-1 lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC15N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC12-N Tingkat tidak termasuk Instruktur Pengajar: K-2 lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC12N({ page, ctx: specCtx });
      });
      test("TC14-N Kursus tanpa Instruktur Pengajar (K-4) lewat URL ditolak", { tag: "@p2" }, async ({ page }) => {
        await runTC14N({ page, ctx: specCtx });
      });
      test("TC18-N Instruktur membuka tab Pengawasan versi Admin ditolak", { tag: "@p2" }, async ({ page }) => {
        await runTC18N({ page, ctx: specCtx });
      });
      test("TC19-N Endpoint Lihat Aktivitas ditolak untuk instruktur tidak berhak", { tag: "@p1" }, async ({ page }) => {
        await runTC19N({ page, ctx: specCtx });
      });
      test("TC20-N Payload SQL injection pada course_id tidak menembus filter akses", { tag: "@p1" }, async ({ page }) => {
        await runTC20N({ page, ctx: specCtx });
      });
      test("TC21-N Payload XSS pada kolom Cari peserta tidak dieksekusi", { tag: "@p1" }, async ({ page }) => {
        await runTC21N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-4 (Nasional, SMP)", () => {
      test.use({ storageState: authStatePath("instruktur_i4") });
      test("TC13-N Jenjang tidak sesuai: K-1 lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC13N({ page, ctx: specCtx });
      });
    });

    test.describe("Peserta", () => {
      test.use({ storageState: authStatePath("peserta") });
      test("TC16-N Peserta membuka Monitoring Instruktur ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC16N({ page, ctx: specCtx });
      });
    });

    test.describe("Tanpa login", () => {
      test.use({ storageState: EMPTY_STATE });
      test("TC17-N Pengguna anonim diarahkan ke halaman login", { tag: "@p1" }, async ({ page }) => {
        await runTC17N({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Edge Case — kelompok jenjang, nilai tidak valid, dan perubahan mapping", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC22-E Kursus jenjang Semua tampil untuk SD dan SMP, tidak untuk Kabupaten", { tag: "@p2" }, async ({ page }) => {
        await runTC22E({ page, ctx: specCtx });
      });
      test("TC23-E Kursus multi-jenjang tampil untuk SD dan SMP, tidak untuk TK-PAUD", { tag: "@p2" }, async ({ page }) => {
        await runTC23E({ page, ctx: specCtx });
      });
      test("TC24-E course_id tidak valid tidak menampilkan data dan bukan 500", { tag: "@p2" }, async ({ page }) => {
        await runTC24E({ page, ctx: specCtx });
      });
      test("TC27-E Pencarian tanpa hasil menampilkan pesan data kosong", { tag: "@p3" }, async ({ page }) => {
        await runTC27E({ page, ctx: specCtx });
      });
    });

    test.describe("Admin", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC25-E Mapping kursus berubah: I-1 kehilangan akses K-1 lalu pulih", { tag: "@p1" }, async ({ page }) => {
        await runTC25E({ page, ctx: specCtx });
      });
      test("TC26-E Admin tetap melihat semua pelatihan di tab Pengawasan", { tag: "@p2" }, async ({ page }) => {
        await runTC26E({ page, ctx: specCtx });
      });
    });

    test.describe("Kolom Jenjang (tiket 0016C1)", () => {
      test.describe("Instruktur I-1", () => {
        test.use({ storageState: authStatePath("instruktur_i1") });
        test("TC28-P Instruktur melihat kolom JENJANG tepat setelah NO. AKUN", { tag: "@p1" }, async ({ page }) => {
          await runTC28P({ page, ctx: specCtx });
        });
        test("TC31-P Jenjang tiap peserta sama dengan profil akunnya", { tag: "@p1" }, async ({ page }) => {
          await runTC31P({ page, ctx: specCtx });
        });
        test("TC32-P Cari peserta tetap menyaring dan kolom Jenjang tetap tampil", { tag: "@p2" }, async ({ page }) => {
          await runTC32P({ page, ctx: specCtx });
        });
        test("TC34-P Isi kolom lain dan Lihat Aktivitas tidak bergeser", { tag: "@p2" }, async ({ page }) => {
          await runTC34P({ page, ctx: specCtx });
        });
        test("TC37-E Tabel tidak rusak pada layar 375px", { tag: "@p3" }, async ({ page }) => {
          await runTC37E({ page, ctx: specCtx });
        });
      });
      test.describe("Admin", () => {
        test.use({ storageState: authStatePath("admin") });
        test("TC29-P Admin melihat kolom JENJANG tepat setelah NO. AKUN", { tag: "@p1" }, async ({ page }) => {
          await runTC29P({ page, ctx: specCtx });
        });
        test("TC33-P Halaman 2 tetap menampilkan kolom Jenjang", { tag: "@p2" }, async ({ page }) => {
          await runTC33P({ page, ctx: specCtx });
        });
        test("TC36-E Kursus campuran menampilkan jenjang berbeda per baris", { tag: "@p3" }, async ({ page }) => {
          await runTC36E({ page, ctx: specCtx });
        });
      });
      test.describe("Fasilitator", () => {
        test.use({ storageState: authStatePath("fasilitator") });
        test("TC30-P Fasilitator melihat kolom JENJANG tepat setelah NO. AKUN", { tag: "@p1" }, async ({ page }) => {
          await runTC30P({ page, ctx: specCtx });
        });
      });
    });
  });
});
