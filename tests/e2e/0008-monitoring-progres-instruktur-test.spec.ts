import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import {
  createCtx,
  ensureFixtures,
  runTC01P,
  runTC02P,
  runTC03P,
  runTC04P,
  runTC05P,
  runTC06P,
  runTC07P,
  runTC08N,
  runTC09N,
  runTC10N,
  runTC11N,
  runTC12N,
  runTC13N,
  runTC14N,
  runTC15N,
  runTC16N,
  runTC17N,
  runTC18E,
  runTC19E,
  runTC20E,
  runTC21E,
  runTC22E,
  runTC23E,
  runTC24E,
} from "../support/flows/monitoring-instruktur.flows";

// CLEANUP SKIPPED: aplikasi tidak punya fitur delete kursus di UI. Kursus uji K-3/K-5/K-6 dibuat sekali
// (find-or-create, id disimpan di results/tests/0008-.../fixtures.json), jadi data residual tidak bertambah per run.
// TC20-E dan TC21-E mengubah data bersama (mapping K-1, Jenjang Mengajar I-1) dan memulihkannya di blok finally.

const specCtx = createCtx();

test.describe("0008 Monitoring Progres Belajar — filter mapping Instruktur", () => {
  // Courses and instruktur accounts are shared and TC20/TC21 mutate them: keep file order on one worker
  // (the project is fullyParallel) but do not skip the rest after a failure (so not "serial").
  test.describe.configure({ mode: "default", timeout: 90_000 });

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(300_000);
    await ensureFixtures(browser, specCtx);
  });

  test.describe("Positive — visibilitas kursus sesuai mapping", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC01-P Instruktur Nasional jenjang SD melihat kursus yang menugaskannya", { tag: "@p1" }, async ({ page }) => {
        await runTC01P({ page, ctx: specCtx });
      });
      test("TC04-P Instruktur membuka detail progres belajar kursus sesuai mapping", { tag: "@p1" }, async ({ page }) => {
        await runTC04P({ page, ctx: specCtx });
      });
      test("TC05-P Daftar kursus Instruktur hanya berisi kursus yang sesuai mapping", { tag: "@p2" }, async ({ page }) => {
        await runTC05P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-2 (Provinsi, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i2") });
      test("TC02-P Instruktur Provinsi jenjang SD melihat kursus yang sama", { tag: "@p2" }, async ({ page }) => {
        await runTC02P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-3 (Kabupaten, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i3") });
      test("TC03-P Instruktur Kabupaten jenjang SD melihat kursus bertingkat Kabupaten", { tag: "@p2" }, async ({ page }) => {
        await runTC03P({ page, ctx: specCtx });
      });
    });

    test.describe("Regresi Admin", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC06-P Admin tetap melihat progres belajar semua kursus", { tag: "@p2" }, async ({ page }) => {
        await runTC06P({ page, ctx: specCtx });
      });
    });

    test.describe("Regresi Fasilitator", () => {
      test.use({ storageState: authStatePath("fasilitator") });
      test("TC07-P Fasilitator tetap melihat progres belajar kursusnya", { tag: "@p2" }, async ({ page }) => {
        await runTC07P({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Negative — akses di luar mapping", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC08-N Instruktur Pusat tidak melihat kursus yang hanya menunjuk tingkat lain", { tag: "@p1" }, async ({ page }) => {
        await runTC08N({ page, ctx: specCtx });
      });
      test("TC11-N Kursus tanpa Instruktur Pengajar tidak tampil", { tag: "@p1" }, async ({ page }) => {
        await runTC11N({ page, ctx: specCtx });
      });
      test("TC13-N Instruktur membuka progres kursus di luar mapping lewat URL", { tag: "@p1" }, async ({ page }) => {
        await runTC13N({ page, ctx: specCtx });
      });
      test("TC14-N Instruktur membuka detail Materi kursus di luar mapping lewat URL", { tag: "@p1" }, async ({ page }) => {
        await runTC14N({ page, ctx: specCtx });
      });
      test("TC15-N Request data progres belajar kursus di luar mapping ditolak", { tag: "@p1" }, async ({ page }) => {
        await runTC15N({ page, ctx: specCtx });
      });
      test("TC17-N Payload SQL injection dan XSS di parameter URL tidak membocorkan data", { tag: "@p1" }, async ({ page }) => {
        await runTC17N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-3 (Kabupaten, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i3") });
      test("TC09-N Instruktur Kabupaten tidak melihat kursus bertingkat Nasional dan Provinsi", { tag: "@p2" }, async ({ page }) => {
        await runTC09N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-4 (Nasional, SMP)", () => {
      test.use({ storageState: authStatePath("instruktur_i4") });
      test("TC10-N Instruktur berjenjang lain tidak melihat kursus DASMEN-SD", { tag: "@p1" }, async ({ page }) => {
        await runTC10N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-5 (tanpa Tingkat)", () => {
      test.use({ storageState: authStatePath("instruktur_i5") });
      test("TC12-N Instruktur tanpa Tingkat Instruktur tidak melihat kursus bermapping", { tag: "@p1" }, async ({ page }) => {
        await runTC12N({ page, ctx: specCtx });
      });
    });

    test.describe("Peserta", () => {
      test.use({ storageState: authStatePath("peserta") });
      test("TC16-N Peserta tidak bisa membuka Monitoring Instruktur", { tag: "@p2" }, async ({ page }) => {
        await runTC16N({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Edge Case — batas mapping dan perubahan data", () => {
    test.describe("Instruktur I-1 (Nasional, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC18-E Kursus berkelompok jenjang Semua terlihat oleh instruktur semua jenjang bertingkat sama", { tag: "@p2" }, async ({ page }) => {
        await runTC18E({ page, ctx: specCtx });
      });
      test("TC19-E Kursus multi-jenjang terlihat oleh kedua jenjang, tidak oleh jenjang lain", { tag: "@p2" }, async ({ page }) => {
        await runTC19E({ page, ctx: specCtx });
      });
      test("TC22-E course_id yang tidak ada atau berformat salah", { tag: "@p2" }, async ({ page }) => {
        await runTC22E({ page, ctx: specCtx });
      });
      test("TC23-E course_id diizinkan digabung bundle_id kursus lain", { tag: "@p1" }, async ({ page }) => {
        await runTC23E({ page, ctx: specCtx });
      });
    });

    test.describe("Admin mengubah data mapping", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC20-E Mapping berubah di Pengaturan Kursus, akses Instruktur ikut berubah", { tag: "@p1" }, async ({ page }) => {
        await runTC20E({ page, ctx: specCtx });
      });
      test("TC21-E Jenjang Mengajar berubah di Pengguna, akses Instruktur ikut berubah", { tag: "@p2" }, async ({ page }) => {
        await runTC21E({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-5 (tanpa Tingkat)", () => {
      test.use({ storageState: authStatePath("instruktur_i5") });
      test("TC24-E Instruktur tanpa kursus yang sesuai mapping melihat keadaan kosong", { tag: "@p3" }, async ({ page }) => {
        await runTC24E({ page, ctx: specCtx });
      });
    });
  });
});
