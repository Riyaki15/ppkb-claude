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
  runTC15N,
  runTC16N,
  runTC17N,
  runTC18N,
  runTC19E,
  runTC20E,
  runTC21E,
  runTC22E,
  runTC23E,
} from "../support/flows/pengguna-instruktur.flows";

// CLEANUP SKIPPED: the app has no delete feature in the UI (only "Nonaktifkan").
// Test accounts (qa-*@yopmail.com) remain on staging; DB reset is the DBA's responsibility.
const specCtx = createCtx();

test.describe("Positive — Field Tingkat Instruktur", () => {
  test.use({ storageState: authStatePath("admin") });
  test.describe.configure({ timeout: 60_000 });

  test("TC01-P Dropdown Tingkat Instruktur tampil dengan 3 pilihan", { tag: "@p2" }, async ({ page }) => {
    await runTC01P({ page, ctx: specCtx });
  });
  test("TC02-P Akun tersimpan dengan Tingkat Instruktur Pusat", { tag: "@p1" }, async ({ page }) => {
    await runTC02P({ page, ctx: specCtx });
  });
  test("TC03-P Akun tersimpan dengan Tingkat Instruktur Wilayah", { tag: "@p2" }, async ({ page }) => {
    await runTC03P({ page, ctx: specCtx });
  });
  test("TC04-P Akun tersimpan dengan Tingkat Instruktur Kabupaten", { tag: "@p3" }, async ({ page }) => {
    await runTC04P({ page, ctx: specCtx });
  });
  test("TC05-P Akun dapat disimpan tanpa memilih Tingkat", { tag: "@p1" }, async ({ page }) => {
    await runTC05P({ page, ctx: specCtx });
  });
  test("TC06-P Dropdown Instruktur di Edit menampilkan nilai yang sudah tersimpan", { tag: "@p1" }, async ({ page }) => {
    await runTC06P({ page, ctx: specCtx });
  });
  test("TC07-P Nilai Pusat diubah ke Kabupaten dan tersimpan", { tag: "@p1" }, async ({ page }) => {
    await runTC07P({ page, ctx: specCtx });
  });
  test("TC08-P Nilai dikosongkan dan tersimpan sebagai tanpa nilai", { tag: "@p2" }, async ({ page }) => {
    await runTC08P({ page, ctx: specCtx });
  });
});

test.describe("Negative — Field Tingkat Instruktur (admin)", () => {
  test.use({ storageState: authStatePath("admin") });
  test.describe.configure({ timeout: 60_000 });

  test("TC09-N Submit dengan Email, Nama, dan Password kosong ditolak", { tag: "@p2" }, async ({ page }) => {
    await runTC09N({ page, ctx: specCtx });
  });
  test("TC10-N Email berformat salah ditolak", { tag: "@p2" }, async ({ page }) => {
    await runTC10N({ page, ctx: specCtx });
  });
  test("TC11-N Server menolak nilai Tingkat yang tidak valid", { tag: "@p1" }, async ({ page }) => {
    await runTC11N({ page, ctx: specCtx });
  });
  test("TC12-N Edit menolak nilai Instruktur di luar 3 pilihan", { tag: "@p2" }, async ({ page }) => {
    await runTC12N({ page, ctx: specCtx });
  });
  test("TC17-N Payload XSS pada Nama Lengkap tidak dieksekusi", { tag: "@p2" }, async ({ page }) => {
    await runTC17N({ page, ctx: specCtx });
  });
  test("TC18-N Email duplikat ditolak", { tag: "@p2" }, async ({ page }) => {
    await runTC18N({ page, ctx: specCtx });
  });
});

test.describe("Negative — Akses menu Pengguna fasilitator", () => {
  test.use({ storageState: authStatePath("fasilitator") });
  test("TC13-N Fasilitator tidak dapat membuka menu Pengguna", { tag: "@p1" }, async ({ page }) => {
    await runTC13N({ page, ctx: specCtx });
  });
});

test.describe("Negative — Akses menu Pengguna instruktur", () => {
  test.use({ storageState: authStatePath("instruktur") });
  test("TC14-N Instruktur tidak dapat membuka menu Pengguna", { tag: "@p1" }, async ({ page }) => {
    await runTC14N({ page, ctx: specCtx });
  });
});

test.describe("Negative — Akses menu Pengguna peserta", () => {
  test.use({ storageState: authStatePath("peserta") });
  test("TC15-N Peserta tidak dapat membuka menu Pengguna", { tag: "@p2" }, async ({ page }) => {
    await runTC15N({ page, ctx: specCtx });
  });
});

test.describe("Negative — Akses menu Pengguna tanpa login", () => {
  test.use({ storageState: EMPTY_STATE });
  test("TC16-N Pengunjung tanpa sesi diarahkan ke login", { tag: "@p2" }, async ({ page }) => {
    await runTC16N({ page, ctx: specCtx });
  });
});

test.describe("Edge Case — Field Tingkat Instruktur", () => {
  test.use({ storageState: authStatePath("admin") });
  test.describe.configure({ timeout: 60_000 });

  test("TC19-E Memilih lalu membatalkan pilihan Tingkat menyimpan nilai kosong", { tag: "@p3" }, async ({ page }) => {
    await runTC19E({ page, ctx: specCtx });
  });
  test("TC20-E Nama Lengkap 300 karakter ditangani tanpa error server", { tag: "@p3" }, async ({ page }) => {
    await runTC20E({ page, ctx: specCtx });
  });
  test("TC21-E Klik submit dua kali beruntun hanya membuat satu akun", { tag: "@p3" }, async ({ page }) => {
    await runTC21E({ page, ctx: specCtx });
  });
  test("TC22-E Edit field lain tidak mengubah nilai Instruktur", { tag: "@p2" }, async ({ page }) => {
    await runTC22E({ page, ctx: specCtx });
  });
  test("TC23-E Edit akun ber-role Peserta tidak menampilkan Tingkat Instruktur", { tag: "@p2" }, async ({ page }) => {
    await runTC23E({ page, ctx: specCtx });
  });
});
