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
  runTC08N,
  runTC09N,
  runTC10N,
  runTC11N,
  runTC12N,
  runTC13N,
  runTC14N,
  runTC15N,
  runTC16N,
  runTC17E,
  runTC18E,
  runTC20E,
  runTC21E,
  runTC22E,
  runTC23E,
  runTC24E,
  runTC25E,
  runTC26E,
  runTC27N,
  runTC28P,
  runTC29N,
} from "../support/flows/progres-kelulusan.flows";

// Read-only checks on existing data (Lifecycle: skipped — no delete UI). TC20-E (retry Quiz) is not automated.
const specCtx = createCtx();

test.describe("Positive — Progres Belajar vs Status Kelulusan vs Label Quiz", () => {
  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC01-P Seluruh aktivitas selesai → progres 100%", { tag: "@p1" }, async ({ page }) => {
      await runTC01P({ page, ctx: specCtx });
    });
    test("TC02-P Progres 100% dan nilai memenuhi KKM → Lulus", { tag: "@p1" }, async ({ page }) => {
      await runTC02P({ page, ctx: specCtx });
    });
    test("TC04-P Progres, Status Quiz, Status Kelulusan tampil terpisah (Admin)", { tag: "@p2" }, async ({ page }) => {
      await runTC04P({ page, ctx: specCtx });
    });
    test("TC05-P Detail peserta konsisten dengan dashboard (Admin)", { tag: "@p2" }, async ({ page }) => {
      await runTC05P({ page, ctx: specCtx });
    });
  });

  test.describe("Peserta", () => {
    test.use({ storageState: authStatePath("peserta2") });

    test("TC03-P Label Quiz Lulus pada nilai memenuhi KKM", { tag: "@p1" }, async ({ page }) => {
      await runTC03P({ page, ctx: specCtx });
    });
    test("TC28-P Halaman Quiz menampilkan status Lulus saat nilai memenuhi KKM", { tag: "@p2" }, async ({ page }) => {
      await runTC28P({ page, ctx: specCtx });
    });
  });

  test.describe("Fasilitator", () => {
    test.use({ storageState: authStatePath("fasilitator") });

    test("TC06-P Tampilan terpisah dan konsisten (Fasilitator)", { tag: "@p2" }, async ({ page }) => {
      await runTC06P({ page, ctx: specCtx });
    });
  });

  test.describe("Instruktur", () => {
    test.use({ storageState: authStatePath("instruktur") });

    test("TC07-P Tampilan terpisah dan konsisten (Instruktur)", { tag: "@p2" }, async ({ page }) => {
      await runTC07P({ page, ctx: specCtx });
    });
  });
});

test.describe("Negative — Progres Belajar vs Status Kelulusan vs Label Quiz", () => {
  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC08-N Progres 100% tetapi nilai di bawah KKM → Tidak Lulus", { tag: "@p1" }, async ({ page }) => {
      await runTC08N({ page, ctx: specCtx });
    });
    test("TC10-N Quiz belum dikerjakan tidak menampilkan status", { tag: "@p2" }, async ({ page }) => {
      await runTC10N({ page, ctx: specCtx });
    });
    test("TC12-N Progres belum 100% tetapi nilai memenuhi KKM → Lulus", { tag: "@p1" }, async ({ page }) => {
      await runTC12N({ page, ctx: specCtx });
    });
    test("TC14-N XSS pada pencarian peserta", { tag: "@p1" }, async ({ page }) => {
      await runTC14N({ page, ctx: specCtx });
    });
    test("TC15-N Pencarian tanpa hasil", { tag: "@p3" }, async ({ page }) => {
      await runTC15N({ page, ctx: specCtx });
    });
    test("TC16-N Peserta belum mulai tidak berstatus kelulusan", { tag: "@p2" }, async ({ page }) => {
      await runTC16N({ page, ctx: specCtx });
    });
  });

  test.describe("Peserta", () => {
    test.use({ storageState: authStatePath("peserta2") });

    test("TC09-N Label Quiz Tidak Lulus pada nilai di bawah KKM", { tag: "@p1" }, async ({ page }) => {
      await runTC09N({ page, ctx: specCtx });
    });
    test("TC11-N Quiz sedang dikerjakan tidak menampilkan status apa pun", { tag: "@p2" }, async ({ page, browser }) => {
      await runTC11N({ page, ctx: specCtx, browser });
    });
    test("TC27-N Halaman hasil Quiz menampilkan Tidak Lulus (bukan Belum Lulus)", { tag: "@p2" }, async ({ page }) => {
      await runTC27N({ page, ctx: specCtx });
    });
    test("TC29-N Halaman Quiz menampilkan status Tidak Lulus saat nilai di bawah KKM", { tag: "@p2" }, async ({ page }) => {
      await runTC29N({ page, ctx: specCtx });
    });
  });

  test.describe("Peserta tanpa hak akses Monitoring", () => {
    test.use({ storageState: authStatePath("peserta") });

    test("TC13-N Peserta tidak dapat membuka halaman monitoring", { tag: "@p1" }, async ({ page }) => {
      await runTC13N({ page, ctx: specCtx });
    });
  });
});

test.describe("Edge Case — Progres Belajar vs Status Kelulusan vs Label Quiz", () => {
  test.describe("Admin", () => {
    test.use({ storageState: authStatePath("admin") });

    test("TC23-E Status Progres selaras dengan persentase progres", { tag: "@p2" }, async ({ page }) => {
      await runTC23E({ page, ctx: specCtx });
    });
    test("TC24-E Hasil pencarian tetap menampilkan status yang benar", { tag: "@p2" }, async ({ page }) => {
      await runTC24E({ page, ctx: specCtx });
    });
    test("TC25-E Kata kunci pencarian 500 karakter", { tag: "@p3" }, async ({ page }) => {
      await runTC25E({ page, ctx: specCtx });
    });
    test("TC26-E Kolom status konsisten di halaman berikutnya", { tag: "@p3" }, async ({ page }) => {
      await runTC26E({ page, ctx: specCtx });
    });
  });

  test.describe("Peserta", () => {
    test.use({ storageState: authStatePath("peserta2") });

    test("TC17-E Nilai tepat sama dengan KKM → Lulus", { tag: "@p2" }, async ({ page }) => {
      await runTC17E({ page, ctx: specCtx });
    });
    test("TC18-E Nilai tepat di bawah KKM → Tidak Lulus", { tag: "@p2" }, async ({ page }) => {
      await runTC18E({ page, ctx: specCtx });
    });
    test("TC20-E Peserta Tidak Lulus mengulang Quiz hingga ≥ KKM", { tag: "@p1" }, async ({ page }) => {
      await runTC20E({ page, ctx: specCtx });
    });
    test("TC21-E Nilai ≥ KKM, sisa percobaan masih ada → tetap bisa lanjut", { tag: "@p2" }, async ({ page }) => {
      await runTC21E({ page, ctx: specCtx });
    });
    test("TC22-E Teks label Lulus/Tidak Lulus sama di halaman peserta dan monitoring", { tag: "@p2" }, async ({ page, browser }) => {
      await runTC22E({ page, ctx: specCtx, browser });
    });
  });
});
