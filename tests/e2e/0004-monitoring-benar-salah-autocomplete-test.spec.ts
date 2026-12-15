import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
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
  runTC10N,
  runTC11N,
  runTC12N,
  runTC13N,
  runTC14N,
  runTC15N,
  runTC16N,
  runTC17E,
  runTC18E,
  runTC19E,
  runTC20E,
  runTC21E,
  runTC22E,
  runTC23E,
} from "../support/flows/monitoring-true-false.flows";

// Read-only monitoring page: no POST data, so no afterAll cleanup (Lifecycle: not needed).
const specCtx = createCtx();

test.describe("Positive — Auto complete Pelatihan & Pelajaran (Benar/Salah)", () => {
  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC01-P Field Pelatihan berupa auto complete", { tag: "@p2" }, async ({ page }) => {
      await runTC01P({ page, ctx: specCtx });
    });
    test("TC02-P Filter daftar Pelatihan saat mengetik", { tag: "@p2" }, async ({ page }) => {
      await runTC02P({ page, ctx: specCtx });
    });
    test("TC03-P Pilih Pelatihan dari hasil auto complete", { tag: "@p2" }, async ({ page }) => {
      await runTC03P({ page, ctx: specCtx });
    });
    test("TC04-P Pilih Pelajaran dari hasil auto complete lalu data tampil", { tag: "@p2" }, async ({ page }) => {
      await runTC04P({ page, ctx: specCtx });
    });
    test("TC07-P Hasil pencarian Pelatihan sesuai hak akses role", { tag: "@p2" }, async ({ page }) => {
      await runTC07P({ page, ctx: specCtx });
    });
    test("TC08-P Navigasi keyboard pada auto complete", { tag: "@p2" }, async ({ page }) => {
      await runTC08P({ page, ctx: specCtx });
    });
    test("TC09-P Reset pilihan Pelatihan", { tag: "@p2" }, async ({ page }) => {
      await runTC09P({ page, ctx: specCtx });
    });
  });

  test.describe("Fasilitator", () => {
    test.use({ storageState: authStatePath("fasilitator") });

    test("TC05-P Auto complete Pelatihan dan Pelajaran (Fasilitator)", { tag: "@p2" }, async ({ page }) => {
      await runTC05P({ page, ctx: specCtx });
    });
  });

  test.describe("Instruktur", () => {
    test.use({ storageState: authStatePath("instruktur") });

    test("TC06-P Auto complete Pelatihan dan Pelajaran (Instruktur)", { tag: "@p2" }, async ({ page }) => {
      await runTC06P({ page, ctx: specCtx });
    });
  });
});

test.describe("Negative — Auto complete Pelatihan & Pelajaran (Benar/Salah)", () => {
  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC10-N Kata kunci Pelatihan tidak ditemukan", { tag: "@p2" }, async ({ page }) => {
      await runTC10N({ page, ctx: specCtx });
    });
    test("TC11-N Kata kunci Pelajaran tidak ditemukan", { tag: "@p2" }, async ({ page }) => {
      await runTC11N({ page, ctx: specCtx });
    });
    test("TC12-N Field Pelajaran nonaktif sebelum Pelatihan dipilih", { tag: "@p2" }, async ({ page }) => {
      await runTC12N({ page, ctx: specCtx });
    });
    test("TC15-N Input XSS pada field Pelatihan dan Pelajaran", { tag: "@p1" }, async ({ page }) => {
      await runTC15N({ page, ctx: specCtx });
    });
    test("TC16-N Input SQL injection pada field Pelatihan dan Pelajaran", { tag: "@p1" }, async ({ page }) => {
      await runTC16N({ page, ctx: specCtx });
    });
  });

  test.describe("Fasilitator", () => {
    test.use({ storageState: authStatePath("fasilitator") });

    test("TC13-N Pelatihan tanpa pelajaran Benar/Salah", { tag: "@p2" }, async ({ page }) => {
      await runTC13N({ page, ctx: specCtx });
    });
    test("TC14-N Pelatihan di luar hak akses via course_id di URL", { tag: "@p1" }, async ({ page }) => {
      await runTC14N({ page, ctx: specCtx });
    });
  });
});

test.describe("Edge Case — Auto complete Pelatihan & Pelajaran (Benar/Salah)", () => {
  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC18-E Kata kunci dengan spasi di awal/akhir", { tag: "@p2" }, async ({ page }) => {
      await runTC18E({ page, ctx: specCtx });
    });
    test("TC19-E Karakter khusus, emoji, dan string panjang", { tag: "@p2" }, async ({ page }) => {
      await runTC19E({ page, ctx: specCtx });
    });
    test("TC20-E Tutup daftar tanpa memilih opsi", { tag: "@p2" }, async ({ page }) => {
      await runTC20E({ page, ctx: specCtx });
    });
    test("TC22-E Deep link mempertahankan pilihan Pelatihan dan Pelajaran", { tag: "@p2" }, async ({ page }) => {
      await runTC22E({ page, ctx: specCtx });
    });
  });

  test.describe("Fasilitator", () => {
    test.use({ storageState: authStatePath("fasilitator") });

    test("TC17-E Pencarian tidak sensitif huruf besar/kecil", { tag: "@p2" }, async ({ page }) => {
      await runTC17E({ page, ctx: specCtx });
    });
    test("TC21-E Mengganti Pelatihan setelah memilih Pelajaran", { tag: "@p2" }, async ({ page }) => {
      await runTC21E({ page, ctx: specCtx });
    });
    test("TC23-E Dua Pelatihan bernama mirip", { tag: "@p1" }, async ({ page }) => {
      await runTC23E({ page, ctx: specCtx });
    });
  });
});
