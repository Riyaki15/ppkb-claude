import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import {
  cleanupCreated,
  createCtx,
  INSTRUKTUR_ROLE,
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
  runTC11E,
  runTC12E,
  runTC13E,
  runTC14E,
} from "../support/flows/impor-soal.flows";

// Ticket 0016FD. Every TC creates its own QA package; afterAll removes them through the UI "Hapus" button.
// Run with --workers=1.
const specCtx = createCtx();

test.use({ storageState: authStatePath("admin") });
test.describe.configure({ timeout: 120_000 });

test.afterAll(async ({ browser }) => {
  test.setTimeout(300_000);
  await cleanupCreated(browser, specCtx);
});

test.describe("Positive — impor soal angka 0", () => {
  test("TC01-P Admin impor Pilihan A berupa angka 0", { tag: "@p1" }, async ({ page }) => runTC01P({ page, ctx: specCtx }));
  test("TC02-P Admin impor angka 0 di Pilihan B, C, dan D", { tag: "@p2" }, async ({ page }) => runTC02P({ page, ctx: specCtx }));
  test("TC03-P Admin impor Pilihan E = 0 di posisi terakhir", { tag: "@p1" }, async ({ page }) => runTC03P({ page, ctx: specCtx }));
  test("TC04-P Admin impor Pembahasan = 0", { tag: "@p1" }, async ({ page }) => runTC04P({ page, ctx: specCtx }));
  test.describe("role Instruktur", () => {
    test.use({ storageState: authStatePath(INSTRUKTUR_ROLE) });
    test("TC05-P Instruktur impor angka 0 pada A, E, dan Pembahasan", { tag: "@p2" }, async ({ page }) => runTC05P({ page, ctx: specCtx }));
  });
  test("TC06-P Admin impor Bobot = 0 dianggap tidak diisi", { tag: "@p2" }, async ({ page }) => runTC06P({ page, ctx: specCtx }));
});

test.describe("Negative — impor soal angka 0", () => {
  test("TC07-N Pilihan A benar-benar kosong tetap ditolak", { tag: "@p2" }, async ({ page }) => runTC07N({ page, ctx: specCtx }));
  test("TC08-N Pilihan D benar-benar kosong tetap ditolak", { tag: "@p2" }, async ({ page }) => runTC08N({ page, ctx: specCtx }));
  test.describe("role Instruktur", () => {
    test.use({ storageState: authStatePath(INSTRUKTUR_ROLE) });
    test("TC09-N Baris kosong ditolak, baris berisi 0 diterima", { tag: "@p2" }, async ({ page }) => runTC09N({ page, ctx: specCtx }));
  });
  test("TC10-N Payload XSS dari Excel tidak dieksekusi", { tag: "@p1" }, async ({ page }) => runTC10N({ page, ctx: specCtx }));
});

test.describe("Edge Case — impor soal angka 0", () => {
  test("TC11-E Kunci E dengan Pilihan E = 0", { tag: "@p2" }, async ({ page }) => runTC11E({ page, ctx: specCtx }));
  test("TC12-E E kosong di posisi terakhir tetap diabaikan", { tag: "@p2" }, async ({ page }) => runTC12E({ page, ctx: specCtx }));
  test("TC13-E Teks 0 dan 00, angka 0.5 dan 10 tidak berubah", { tag: "@p2" }, async ({ page }) => runTC13E({ page, ctx: specCtx }));
  test("TC14-E Bobot 0 bersama bobot terisi", { tag: "@p2" }, async ({ page }) => runTC14E({ page, ctx: specCtx }));
});
