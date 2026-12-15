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
  runTC07N,
  runTC08N,
  runTC09N,
  runTC10N,
  runTC11N,
  runTC12N,
  runTC13E,
  runTC14E,
  runTC15E,
  runTC16E,
  runTC17E,
} from "../support/flows/jenjang-distribution.flows";

// Read-only feature: no POST data, so no afterAll cleanup (Lifecycle: not needed).
const specCtx = createCtx();

test.describe("Positive — Distribusi Peserta per Jenjang", () => {
  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC01-P Admin melihat distribusi kursus DASMEN 4 jenjang", async ({ page }) => {
      await runTC01P({ page, ctx: specCtx });
    });
    test("TC02-P Admin melihat distribusi kursus kelompok SEMUA", async ({ page }) => {
      await runTC02P({ page, ctx: specCtx });
    });
    test("TC03-P Admin melihat distribusi kursus DASMEN satu jenjang", async ({ page }) => {
      await runTC03P({ page, ctx: specCtx });
    });
    test("TC04-P Jumlah semua baris sama dengan total dan jumlah peserta", async ({ page }) => {
      await runTC04P({ page, ctx: specCtx });
    });
  });

  test.describe("Fasilitator", () => {
    test.use({ storageState: authStatePath("fasilitator") });

    test("TC05-P Fasilitator melihat distribusi dengan angka yang sama", async ({ page }) => {
      await runTC05P({ page, ctx: specCtx });
    });
  });

  test.describe("Instruktur", () => {
    test.use({ storageState: authStatePath("instruktur") });

    test("TC06-P Instruktur melihat distribusi dengan angka yang sama", async ({ page }) => {
      await runTC06P({ page, ctx: specCtx });
    });
  });
});

test.describe("Negative — Distribusi Peserta per Jenjang", () => {
  test.describe("Tanpa login", () => {
    test.use({ storageState: EMPTY_STATE });

    test("TC07-N Halaman Monitoring tidak bisa dibuka tanpa login", async ({ page }) => {
      await runTC07N({ page, ctx: specCtx });
    });
  });

  test.describe("Peserta", () => {
    test.use({ storageState: authStatePath("peserta") });

    test("TC08-N Peserta tidak boleh mengakses Monitoring", async ({ page }) => {
      await runTC08N({ page, ctx: specCtx });
    });
  });

  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC09-N Section Distribusi tidak tampil sebelum kursus dipilih", async ({ page }) => {
      await runTC09N({ page, ctx: specCtx });
    });
    test("TC10-N UUID kursus tidak valid ditangani dengan aman", async ({ page }) => {
      await runTC10N({ page, ctx: specCtx });
    });
    test("TC11-N SQL injection dan XSS pada parameter dan pencarian ditolak", async ({ page }) => {
      await runTC11N({ page, ctx: specCtx });
    });
    test("TC12-N Kursus kelompok PAUD tidak dihitung di distribusi", async ({ page }) => {
      await runTC12N({ page, ctx: specCtx });
    });
  });
});

test.describe("Edge Case — Distribusi Peserta per Jenjang", () => {
  test.use({ storageState: authStatePath("admin") });

  test("TC13-E Peserta dengan jenjang kosong masuk Belum diisi", async ({ page }) => {
    await runTC13E({ page, ctx: specCtx });
  });
  test("TC14-E Jenjang tanpa peserta tetap tampil di bawah", async ({ page }) => {
    await runTC14E({ page, ctx: specCtx });
  });
  test("TC15-E Kursus tanpa peserta tidak membuat error", async ({ page }) => {
    await runTC15E({ page, ctx: specCtx });
  });
  test("TC16-E Kursus SEMUA menampilkan jenjang sesuai tiket", async ({ page }) => {
    await runTC16E({ page, ctx: specCtx });
  });
  test("TC17-E Data distribusi ter-update saat kursus diganti", async ({ page }) => {
    await runTC17E({ page, ctx: specCtx });
  });
});
