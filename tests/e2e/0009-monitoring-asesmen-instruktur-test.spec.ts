import { test } from "../support/fixtures";
import { authStatePath, EMPTY_STATE } from "../support/helpers/auth-state";
import * as F from "../support/flows/monitoring-asesmen-instruktur.flows";

// CLEANUP SKIPPED: aplikasi tidak punya fitur delete kursus di UI. Test ini tidak membuat data baru; ensureFixtures
// hanya mengisi Instruktur Pengajar pada kursus berkuis yang sudah ada (KEP-017, idempoten). TC25-E dan TC26-E
// mengubah data bersama (mapping Q-1, Jenjang Mengajar I-1) dan memulihkannya di blok finally.

const specCtx = F.createCtx();

test.describe("0009 Monitoring Asesmen — akses Instruktur berdasarkan level & jenjang", () => {
  // Courses and instruktur accounts are shared and TC25/TC26 mutate them: keep file order on one worker
  // (the project is fullyParallel) but do not skip the rest after a failure (so not "serial").
  test.describe.configure({ mode: "default", timeout: 90_000 });

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(300_000);
    await F.ensureFixtures(browser, specCtx);
  });

  test.describe("Positive — tab Asesmen dan data sesuai mapping", () => {
    test.describe("Instruktur I-1 (Pusat, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC01-P Tab Asesmen terlihat dan dapat dibuka", { tag: "@p2" }, async ({ page }) => {
        await F.runTC01P({ page, ctx: specCtx });
      });
      test("TC02-P I-1 melihat data asesmen Q-1 (Pusat + Wilayah, DASMEN SD)", { tag: "@p1" }, async ({ page }) => {
        await F.runTC02P({ page, ctx: specCtx });
      });
      test("TC05-P Pretest (Pusat, Semua) terlihat oleh I-1, I-4, dan I-6", { tag: "@p2" }, async ({ page }) => {
        await F.runTC05P({ page, ctx: specCtx });
      });
      test("TC06-P Tabel Asesmen Instruktur sama dengan tabel Asesmen Admin", { tag: "@p1" }, async ({ page }) => {
        await F.runTC06P({ page, ctx: specCtx });
      });
      test("TC07-P Pilih kuis dan cari peserta", { tag: "@p2" }, async ({ page }) => {
        await F.runTC07P({ page, ctx: specCtx });
      });
      test("TC08-P Export Excel pelatihan yang sesuai berhasil", { tag: "@p2" }, async ({ page }) => {
        await F.runTC08P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-2 (Wilayah, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i2") });
      test("TC03-P I-2 melihat data asesmen Q-1", { tag: "@p2" }, async ({ page }) => {
        await F.runTC03P({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-3 (Kabupaten, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i3") });
      test("TC04-P I-3 melihat data asesmen Q-2 (Wilayah + Kabupaten)", { tag: "@p2" }, async ({ page }) => {
        await F.runTC04P({ page, ctx: specCtx });
      });
    });

    test.describe("Regresi Admin", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC09-P Admin masih melihat seluruh pelatihan dan data pada tab Asesmen", { tag: "@p2" }, async ({ page }) => {
        await F.runTC09P({ page, ctx: specCtx });
      });
    });

    test.describe("Regresi Fasilitator", () => {
      test.use({ storageState: authStatePath("fasilitator") });
      test("TC10-P Fasilitator masih membuka tab Asesmen dan melihat pelatihannya", { tag: "@p2" }, async ({ page }) => {
        await F.runTC10P({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Negative — akses di luar mapping", () => {
    test.describe("Instruktur I-1 (Pusat, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC14-N I-1 tidak melihat Q-3 (Pusat, DASMEN SMA dan SMK)", { tag: "@p2" }, async ({ page }) => {
        await F.runTC14N({ page, ctx: specCtx });
      });
      test("TC15-N Q-4 tanpa mapping tidak terlihat oleh instruktur mana pun", { tag: "@p2" }, async ({ page }) => {
        await F.runTC15N({ page, ctx: specCtx });
      });
      test("TC22-N SQL injection dan XSS pada course_id, quiz_id, dan kolom cari ditolak", { tag: "@p1" }, async ({ page }) => {
        await F.runTC22N({ page, ctx: specCtx });
      });
      test("TC23-N course_id berhak digabung quiz_id kursus lain tidak membocorkan data", { tag: "@p1" }, async ({ page }) => {
        await F.runTC23N({ page, ctx: specCtx });
      });
      test("TC24-N Tab Asesmen Instruktur tidak menyediakan aksi ubah data", { tag: "@p2" }, async ({ page }) => {
        await F.runTC24N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-2 (Wilayah, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i2") });
      test("TC12-N I-2 tidak melihat Pretest (Pusat saja)", { tag: "@p2" }, async ({ page }) => {
        await F.runTC12N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-3 (Kabupaten, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i3") });
      test("TC11-N I-3 tidak melihat Q-1 (Pusat + Wilayah)", { tag: "@p1" }, async ({ page }) => {
        await F.runTC11N({ page, ctx: specCtx });
      });
      test("TC17-N I-3 membuka URL data asesmen Q-1 secara langsung", { tag: "@p1" }, async ({ page }) => {
        await F.runTC17N({ page, ctx: specCtx });
      });
      test("TC18-N I-3 memanggil endpoint Export Excel asesmen Q-1 secara langsung", { tag: "@p1" }, async ({ page }) => {
        await F.runTC18N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-4 (Pusat, SMP)", () => {
      test.use({ storageState: authStatePath("instruktur_i4") });
      test("TC13-N I-4 tidak melihat Q-1 (DASMEN, SD)", { tag: "@p1" }, async ({ page }) => {
        await F.runTC13N({ page, ctx: specCtx });
      });
      test("TC19-N I-4 membuka halaman dan export asesmen Q-1 secara langsung", { tag: "@p1" }, async ({ page }) => {
        await F.runTC19N({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-5 (tanpa Tingkat)", () => {
      test.use({ storageState: authStatePath("instruktur_i5") });
      test("TC16-N I-5 melihat tab Asesmen tetapi tanpa pelatihan", { tag: "@p1" }, async ({ page }) => {
        await F.runTC16N({ page, ctx: specCtx });
      });
    });

    test.describe("Peserta", () => {
      test.use({ storageState: authStatePath("peserta") });
      test("TC20-N Peserta membuka tab Asesmen Instruktur dan endpoint export", { tag: "@p1" }, async ({ page }) => {
        await F.runTC20N({ page, ctx: specCtx });
      });
    });

    test.describe("Tanpa login", () => {
      test.use({ storageState: EMPTY_STATE });
      test("TC21-N Pengguna tanpa sesi membuka tab Asesmen dan endpoint export", { tag: "@p1" }, async ({ page }) => {
        await F.runTC21N({ page, ctx: specCtx });
      });
    });
  });

  test.describe("Edge Case — batas mapping dan perubahan data", () => {
    test.describe("Admin mengubah data mapping", () => {
      test.use({ storageState: authStatePath("admin") });
      test("TC25-E Mapping Q-1 diubah Admin, akses I-1 dan I-3 ikut berubah", { tag: "@p1" }, async ({ page }) => {
        await F.runTC25E({ page, ctx: specCtx });
      });
      test("TC26-E Jenjang Mengajar I-1 diubah Admin, akses ikut berubah", { tag: "@p2" }, async ({ page }) => {
        await F.runTC26E({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-3 (Kabupaten, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i3") });
      test("TC27-E I-3 tidak melihat Pretest walau kelompok jenjang Semua", { tag: "@p2" }, async ({ page }) => {
        await F.runTC27E({ page, ctx: specCtx });
      });
    });

    test.describe("Instruktur I-1 (Pusat, SD)", () => {
      test.use({ storageState: authStatePath("instruktur_i1") });
      test("TC28-E K-5 (SD + SMP) terlihat oleh instruktur SD dan SMP, tidak oleh TK-PAUD", { tag: "@p2" }, async ({ page }) => {
        await F.runTC28E({ page, ctx: specCtx });
      });
      test("TC29-E Pelatihan berhak tanpa kuis menampilkan keadaan kosong", { tag: "@p2" }, async ({ page }) => {
        await F.runTC29E({ page, ctx: specCtx });
      });
      test("TC30-E course_id tidak valid tidak menghasilkan error atau data", { tag: "@p2" }, async ({ page }) => {
        await F.runTC30E({ page, ctx: specCtx });
      });
      test("TC31-E Halaman 2 Pretest sama dengan Admin", { tag: "@p3" }, async ({ page }) => {
        await F.runTC31E({ page, ctx: specCtx });
      });
    });
  });
});
