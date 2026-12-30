import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import * as flows from "../support/flows/master-wilayah.flows";

// Tickets 0013SJ, 0013SL, 0013J0, 0014C4. Run with --workers=1.
// TC06-P/TC07-P run a real SIAGA sync on staging.
// CLEANUP SKIPPED: the app has no delete UI for courses; one dedicated QA course is reused.
const specCtx = flows.createCtx();

test.use({ storageState: authStatePath("admin") });
test.describe.configure({ timeout: 150_000 });

test.describe("Positive — Master Wilayah", () => {
  test("TC01-P Tab Provinsi tampil tanpa aksi ubah data", { tag: "@p2" }, async ({ page }) => flows.runTC01P({ page, ctx: specCtx }));
  test("TC02-P Tab Kabupaten/Kota tampil tanpa aksi ubah data", { tag: "@p2" }, async ({ page }) => flows.runTC02P({ page, ctx: specCtx }));
  test("TC03-P Cari provinsi berdasarkan nama dan kode", { tag: "@p2" }, async ({ page }) => flows.runTC03P({ page, ctx: specCtx }));
  test("TC04-P Filter kabupaten/kota per provinsi induk dan pencarian", { tag: "@p2" }, async ({ page }) => flows.runTC04P({ page, ctx: specCtx }));
  test("TC05-P Pindah halaman daftar wilayah", { tag: "@p3" }, async ({ page }) => flows.runTC05P({ page, ctx: specCtx }));
  test("TC06-P Sinkronisasi provinsi berhasil", { tag: "@p1" }, async ({ page }) => flows.runTC06P({ page, ctx: specCtx }));
  test("TC07-P Sinkronisasi kabupaten/kota berhasil", { tag: "@p2" }, async ({ page }) => flows.runTC07P({ page, ctx: specCtx }));
  test("TC08-P Kolom riwayat lengkap termasuk Diperbarui Oleh", { tag: "@p2" }, async ({ page }) => flows.runTC08P({ page, ctx: specCtx }));
  test("TC09-P Riwayat terpisah per tab, terbaru di atas, dan read-only", { tag: "@p2" }, async ({ page }) => flows.runTC09P({ page, ctx: specCtx }));
  test("TC10-P Simpan kursus bercakupan Nasional", { tag: "@p2" }, async ({ page }) => flows.runTC10P({ page, ctx: specCtx }));
  test("TC11-P Simpan kursus bercakupan Provinsi (2 provinsi)", { tag: "@p2" }, async ({ page }) => flows.runTC11P({ page, ctx: specCtx }));
  test("TC12-P Simpan kursus bercakupan Kabupaten/Kota", { tag: "@p1" }, async ({ page }) => flows.runTC12P({ page, ctx: specCtx }));
  test("TC13-P Ganti cakupan tersimpan menghapus wilayah lama", { tag: "@p1" }, async ({ page }) => flows.runTC13P({ page, ctx: specCtx }));
  test("TC14-P Kursus lama tetap bisa dibuka dan diedit", { tag: "@p2" }, async ({ page }) => flows.runTC14P({ page, ctx: specCtx }));
  test("TC15-P Akun Wilayah menampilkan Provinsi saja", { tag: "@p2" }, async ({ page }) => flows.runTC15P({ page, ctx: specCtx }));
  // Blocked: butuh akun level Kabupaten.
  test.fixme("TC16-P Akun Kabupaten menampilkan Provinsi dan Kabupaten/Kota", { tag: "@p2" }, async () => {});
  test("TC17-P Simpan profil tidak mengubah wilayah satminkal", { tag: "@p1" }, async ({ page }) => flows.runTC17P({ page, ctx: specCtx }));
});

test.describe("Negative — Master Wilayah", () => {
  test("TC18-N Batal pada dialog konfirmasi", { tag: "@p2" }, async ({ page }) => flows.runTC18N({ page, ctx: specCtx }));
  test("TC19-N Fasilitator dan Instruktur ditolak membuka Data Wilayah", { tag: "@p1" }, async ({ page }) => flows.runTC19N({ page, ctx: specCtx }));
  test("TC20-N Tanpa login ditolak", { tag: "@p1" }, async ({ page }) => flows.runTC20N({ page, ctx: specCtx }));
  test("TC21-N Role non-Admin tidak bisa memicu sinkronisasi", { tag: "@p1" }, async ({ page }) => flows.runTC21N({ page, ctx: specCtx }));
  test("TC22-N Tulis data wilayah lewat request langsung ditolak", { tag: "@p2" }, async ({ page }) => flows.runTC22N({ page, ctx: specCtx }));
  // Blocked: butuh developer mematikan akses SIAGA.
  test.fixme("TC23-N SIAGA gagal diakses", { tag: "@p1" }, async () => {});
  test("TC24-N Cakupan Provinsi tanpa provinsi", { tag: "@p2" }, async ({ page }) => flows.runTC24N({ page, ctx: specCtx }));
  test("TC25-N Cakupan Kabupaten/Kota tanpa provinsi induk", { tag: "@p2" }, async ({ page }) => flows.runTC25N({ page, ctx: specCtx }));
  test("TC26-N Provinsi induk dipilih tanpa kabupaten/kota", { tag: "@p2" }, async ({ page }) => flows.runTC26N({ page, ctx: specCtx }));
  test("TC27-N Kabupaten/kota di luar provinsi induk ditolak", { tag: "@p1" }, async ({ page }) => flows.runTC27N({ page, ctx: specCtx }));
  test("TC28-N Payload SQL dan XSS pada pencarian wilayah", { tag: "@p1" }, async ({ page }) => flows.runTC28N({ page, ctx: specCtx }));
  test("TC29-N Non-Admin ditolak membuka Edit Data Profil pengguna", { tag: "@p1" }, async ({ page }) => flows.runTC29N({ page, ctx: specCtx }));
  test("TC30-N Level lain tidak menampilkan kartu wilayah", { tag: "@p2" }, async ({ page }) => flows.runTC30N({ page, ctx: specCtx }));
  test("TC31-N Nilai satminkal lewat POST diabaikan", { tag: "@p1" }, async ({ page }) => flows.runTC31N({ page, ctx: specCtx }));
});

test.describe("Edge Case — Master Wilayah", () => {
  test("TC32-E Sinkronisasi ulang segera setelah dijalankan ditolak", { tag: "@p1" }, async ({ page }) => flows.runTC32E({ page, ctx: specCtx }));
  test("TC33-E Pencarian tanpa hasil", { tag: "@p3" }, async ({ page }) => flows.runTC33E({ page, ctx: specCtx }));
  test("TC34-E Ganti cakupan sebelum simpan mereset pilihan", { tag: "@p2" }, async ({ page }) => flows.runTC34E({ page, ctx: specCtx }));
  test("TC35-E Ganti provinsi induk mereset kabupaten/kota", { tag: "@p2" }, async ({ page }) => flows.runTC35E({ page, ctx: specCtx }));
  test("TC36-E Pagination riwayat", { tag: "@p3" }, async ({ page }) => flows.runTC36E({ page, ctx: specCtx }));
  test("TC37-E Jenis sinkronisasi tidak dikenal ditolak", { tag: "@p2" }, async ({ page }) => flows.runTC37E({ page, ctx: specCtx }));
  // Blocked: butuh akun dengan satminkal kosong.
  test.fixme("TC38-E Nilai kosong menampilkan keterangan", { tag: "@p2" }, async () => {});
});
