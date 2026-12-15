import { test } from "../support/fixtures";
import { authStatePath, EMPTY_STATE } from "../support/helpers/auth-state";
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
  runTC09N,
  runTC10N,
  runTC11N,
  runTC12N,
  runTC13N,
  runTC14N,
  runTC15E,
  runTC16E,
  runTC17E,
  runTC18E,
} from "../support/flows/siaga-count.flows";

// Read-only feature: no POST data, so no afterAll cleanup (Lifecycle: not needed).
const specCtx = createCtx();

test.describe("Positive — Kartu Jumlah Peserta PAI SIAGA", () => {
  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC01-P Kartu SIAGA kursus DASMEN (SD) dihitung per jenjang SD", async ({ page }) => {
      await runTC01P({ page, ctx: specCtx });
    });
    test("TC02-P Kartu SIAGA kursus DASMEN (SMP) dihitung per jenjang SMP", async ({ page }) => {
      await runTC02P({ page, ctx: specCtx });
    });
    test("TC03-P Jumlah kursus DASMEN 4 jenjang = jumlah per-jenjang", async ({ page }) => {
      await runTC03P({ page, ctx: specCtx });
    });
    test("TC04-P Kursus SEMUA dihitung tanpa filter jenjang", async ({ page }) => {
      await runTC04P({ page, ctx: specCtx });
    });
    test("TC05-P Kelompok PAUD dihitung sebagai TK-PAUD", async ({ page }) => {
      await runTC05P({ page, ctx: specCtx });
    });
    test("TC06-P Kelompok DIKSUS dihitung sebagai SLB", async ({ page }) => {
      await runTC06P({ page, ctx: specCtx });
    });
  });

  test.describe("Fasilitator", () => {
    test.use({ storageState: authStatePath("fasilitator") });

    test("TC07-P Fasilitator melihat angka kartu SIAGA yang sama dengan Admin", async ({ page }) => {
      await runTC07P({ page, ctx: specCtx });
    });
  });

  test.describe("Instruktur", () => {
    test.use({ storageState: authStatePath("instruktur") });

    test("TC08-P Instruktur melihat angka kartu SIAGA yang sama dengan Admin", async ({ page }) => {
      await runTC08P({ page, ctx: specCtx });
    });
  });
});

test.describe("Negative — Kartu Jumlah Peserta PAI SIAGA", () => {
  test.describe("Tanpa login", () => {
    test.use({ storageState: EMPTY_STATE });

    test("TC09-N Halaman Monitoring tidak bisa dibuka tanpa login", async ({ page }) => {
      await runTC09N({ page, ctx: specCtx });
    });
  });

  test.describe("Peserta", () => {
    test.use({ storageState: authStatePath("peserta") });

    test("TC10-N Peserta tidak boleh mengakses Monitoring", async ({ page }) => {
      await runTC10N({ page, ctx: specCtx });
    });
  });

  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC11-N Kartu SIAGA tidak menampilkan angka salah tanpa kursus terpilih", async ({ page }) => {
      await runTC11N({ page, ctx: specCtx });
    });
    test("TC12-N UUID kursus tidak valid ditangani dengan aman", async ({ page }) => {
      await runTC12N({ page, ctx: specCtx });
    });
    test("TC13-N SQL injection dan XSS pada course_id ditolak", async ({ page }) => {
      await runTC13N({ page, ctx: specCtx });
    });
    test("TC14-N Kursus belum punya data sinkron menampilkan pesan status", async ({ page }) => {
      await runTC14N({ page, ctx: specCtx });
    });
  });
});

test.describe("Edge Case — Kartu Jumlah Peserta PAI SIAGA", () => {
  test.use({ storageState: authStatePath("admin") });

  test("TC15-E Cakupan jenjang di kartu sama dengan jenjang kursus untuk seluruh kursus", async ({ page }) => {
    await runTC15E({ page, ctx: specCtx });
  });
  test("TC16-E Angka dan waktu sinkron tampil dengan format benar", async ({ page }) => {
    await runTC16E({ page, ctx: specCtx });
  });
  test("TC17-E Jumlah per-jenjang lebih kecil dari SEMUA", async ({ page }) => {
    await runTC17E({ page, ctx: specCtx });
  });
  test("TC18-E Kartu ter-update saat kursus diganti", async ({ page }) => {
    await runTC18E({ page, ctx: specCtx });
  });
});
