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
  runTC11P,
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
  runTC22N,
  runTC23N,
  runTC24E,
  runTC25E,
  runTC26E,
  runTC27E,
  runTC28E,
  runTC29E,
  runTC30E,
} from "../support/flows/monitoring-umpan-balik-instruktur.flows";

// CLEANUP SKIPPED: aplikasi tidak punya fitur delete kursus di UI dan test ini tidak membuat data baru. Kursus K-1..K-6 dan
// akun I-1..I-6 milik test 0008; TC28-E (mapping K-1) dan TC29-E (Jenjang Mengajar I-1) memulihkan datanya di blok finally.

const specCtx = createCtx();

test.describe("0012 Monitoring Umpan Balik — tab Umpan Balik role Instruktur", () => {
  // Courses and accounts are shared and TC28-E / TC29-E mutate them: keep file order on one worker (the project is
  // fullyParallel) but do not skip the rest after a failure (so not "serial").
  test.describe.configure({ mode: "default", timeout: 90_000 });

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(300_000);
    // Re-uses the idempotent fixture setup of test 0008 (K-1 mapping Nasional + Provinsi, K-3/K-5/K-6 find-or-create).
    await ensureCourseFixtures(browser, specCtx);
  });

  test.describe("Positive — daftar Pelatihan, detail, dan role lain", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC01-P Dropdown Pelatihan hanya memuat kursus yang cocok untuk I-1", { tag: "@p1" }, async ({ page }) => {
        await runTC01P({ page, ctx: specCtx });
      });
      test("TC06-P Detail Umpan Balik K-1 tampil lengkap sampai tabel hasil", { tag: "@p1" }, async ({ page }) => {
        await runTC06P({ page, ctx: specCtx });
      });
      test("TC08-P Pencarian peserta pada detail K-1", { tag: "@p2" }, async ({ page }) => {
        await runTC08P({ page, ctx: specCtx });
      });
      test("TC09-P Ekspor Excel K-1 berhasil", { tag: "@p2" }, async ({ page }) => {
        await runTC09P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-2 (Provinsi, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i2") });
      test("TC02-P Dropdown Pelatihan memuat K-1 dan K-2 untuk I-2", { tag: "@p1" }, async ({ page }) => {
        await runTC02P({ page, ctx: specCtx });
      });
      test("TC07-P Detail K-1 dibuka I-2 sama dengan yang dilihat I-1", { tag: "@p2" }, async ({ page }) => {
        await runTC07P({ page, ctx: specCtx });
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
      test("TC05-P Instruktur jenjang TK-PAUD hanya melihat kursus kelompok Semua", { tag: "@p2" }, async ({ page }) => {
        await runTC05P({ page, ctx: specCtx });
      });
    });

    test.describe("Admin", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC10-P Admin tetap melihat semua kursus di tab Umpan Balik", { tag: "@p1" }, async ({ page }) => {
        await runTC10P({ page, ctx: specCtx });
      });
    });

    test.describe("Fasilitator", () => {
      test.use({ storageState: authStatePath("fasilitator") });
      test("TC11-P Fasilitator tetap membuka tab Umpan Balik", { tag: "@p2" }, async ({ page }) => {
        await runTC11P({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Negative — akses ditolak dan input berbahaya", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC12-N Tingkat tidak termasuk Instruktur Pengajar: K-2 lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC12N({ page, ctx: specCtx });
      });
      test("TC13-N Kursus tanpa Instruktur Pengajar (K-4) lewat URL ditolak", { tag: "@p2" }, async ({ page }) => {
        await runTC13N({ page, ctx: specCtx });
      });
      test("TC22-N Payload SQL injection pada course_id tidak menembus filter akses", { tag: "@p1" }, async ({ page }) => {
        await runTC22N({ page, ctx: specCtx });
      });
      test("TC23-N Payload XSS pada kolom pencarian tidak dieksekusi", { tag: "@p1" }, async ({ page }) => {
        await runTC23N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-4 (Nasional, SMP)", () => {
      test.use({ storageState: authStatePath("instruktur_i4") });
      test("TC14-N Jenjang tidak sesuai: K-1 lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC14N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-3 (Kabupaten, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i3") });
      test("TC15-N Tingkat tidak sesuai: K-1 lewat URL ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC15N({ page, ctx: specCtx });
      });
      test("TC17-N lesson_id milik kursus lain tidak menampilkan data kursus tersebut", { tag: "@p2" }, async ({ page }) => {
        await runTC17N({ page, ctx: specCtx });
      });
      test("TC18-N Ekspor K-1 oleh I-1 berhasil dan oleh I-3 ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC18N({ page, ctx: specCtx });
      });
      test("TC20-N Instruktur memakai route Fasilitator/Admin ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC20N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-5 (tanpa Tingkat)", () => {
      test.use({ storageState: authStatePath("instruktur_i5") });
      test("TC16-N Instruktur tanpa Tingkat membuka K-1 lewat URL ditolak", { tag: "@p2" }, async ({ page }) => {
        await runTC16N({ page, ctx: specCtx });
      });
    });

    test.describe("Peserta", () => {
      test.use({ storageState: authStatePath("peserta") });
      test("TC19-N Peserta membuka tab Umpan Balik Instruktur ditolak", { tag: "@p2" }, async ({ page }) => {
        await runTC19N({ page, ctx: specCtx });
      });
    });

    test.describe("Tanpa login", () => {
      test.use({ storageState: EMPTY_STATE });
      test("TC21-N Pengguna anonim diarahkan ke halaman login", { tag: "@p2" }, async ({ page }) => {
        await runTC21N({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Edge Case — nilai tidak valid, kelompok jenjang, dan perubahan mapping", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC24-E course_id tidak valid tidak menampilkan data dan bukan 500", { tag: "@p2" }, async ({ page }) => {
        await runTC24E({ page, ctx: specCtx });
      });
      test("TC25-E Kursus kelompok Semua tampil untuk Nasional semua jenjang, tidak untuk tingkat lain", { tag: "@p1" }, async ({ page }) => {
        await runTC25E({ page, ctx: specCtx });
      });
      test("TC26-E Kursus multi-jenjang tampil untuk SD dan SMP, tidak untuk Provinsi", { tag: "@p2" }, async ({ page }) => {
        await runTC26E({ page, ctx: specCtx });
      });
      test("TC30-E Autocomplete Pelatihan tidak membocorkan kursus di luar mapping", { tag: "@p2" }, async ({ page }) => {
        await runTC30E({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-5 (tanpa Tingkat)", () => {
      test.use({ storageState: authStatePath("instruktur_i5") });
      test("TC27-E Instruktur tanpa Tingkat melihat tab tetapi tanpa pelatihan", { tag: "@p3" }, async ({ page }) => {
        await runTC27E({ page, ctx: specCtx });
      });
    });

    // Mutating tests last: they change shared data (and always restore it).
    test.describe("Admin", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC28-E Mapping kursus berubah: I-2 kehilangan akses K-1 lalu pulih", { tag: "@p2" }, async ({ page }) => {
        await runTC28E({ page, ctx: specCtx });
      });
      test("TC29-E Jenjang instruktur berubah: I-1 kehilangan K-1 lalu pulih", { tag: "@p2" }, async ({ page }) => {
        await runTC29E({ page, ctx: specCtx });
      });
    });
  });
});
