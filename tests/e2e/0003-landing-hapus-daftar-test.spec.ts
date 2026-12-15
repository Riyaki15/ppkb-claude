import { test } from "../support/fixtures";
import {
  createCtx,
  runTC01P,
  runTC02P,
  runTC03P,
  runTC04P,
  runTC05N,
  runTC06N,
  runTC07N,
  runTC08E,
  runTC09E,
} from "../support/flows/landing-register.flows";

// Read-only public pages: no POST data, so no afterAll cleanup (Lifecycle: not needed).
const specCtx = createCtx();

test.describe("Positive — Landing page tanpa tombol Daftar", () => {
  test("TC01-P Tombol Daftar tidak tampil di navbar, hero, dan footer (desktop)", async ({ page }) => {
    await runTC01P({ page, ctx: specCtx });
  });
  test("TC02-P Tombol Login/Masuk tetap tampil", async ({ page }) => {
    await runTC02P({ page, ctx: specCtx });
  });
  test("TC03-P Tombol Daftar tidak tampil di navbar, hero, dan footer (mobile)", async ({ page }) => {
    await runTC03P({ page, ctx: specCtx });
  });
  test("TC04-P Login via SIAGA tetap dapat diakses dari landing", async ({ page }) => {
    await runTC04P({ page, ctx: specCtx });
  });
});

test.describe("Negative — Landing page tanpa tombol Daftar", () => {
  test("TC05-N Akses /accounts/signup/ via URL tidak menampilkan form pendaftaran", async ({ page }) => {
    await runTC05N({ page, ctx: specCtx });
  });
  test("TC06-N Route registrasi alternatif tidak tersedia", async ({ page }) => {
    await runTC06N({ page, ctx: specCtx });
  });
  test("TC07-N Tidak ada link ke registrasi di halaman login", async ({ page }) => {
    await runTC07N({ page, ctx: specCtx });
  });
});

test.describe("Edge Case — Landing page tanpa tombol Daftar", () => {
  test("TC08-E Tombol Daftar tidak tampil di viewport tablet", async ({ page }) => {
    await runTC08E({ page, ctx: specCtx });
  });
  test("TC09-E Tidak ada link ke registrasi di halaman publik lain", async ({ page }) => {
    await runTC09E({ page, ctx: specCtx });
  });
});
