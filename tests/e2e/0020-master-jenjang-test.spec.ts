import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import * as flows from "../support/flows/master-jenjang.flows";

// Tickets 00131I and 00159H. Writes only touch "QA20..." rows; afterAll removes them through the UI.
// Run with --workers=1.
const specCtx = flows.createCtx();

test.use({ storageState: authStatePath("admin") });
test.describe.configure({ timeout: 90_000 });

test.afterAll(async ({ browser }) => {
  test.setTimeout(300_000);
  await flows.cleanupCreated(browser, specCtx);
});

test.describe("Positive — Master Jenjang", () => {
  test("TC01-P Menu dan tabel Jenjang tampil", { tag: "@p2" }, async ({ page }) => flows.runTC01P({ page, ctx: specCtx }));
  test("TC02-P Tambah jenjang DASMEN dengan status default", { tag: "@p1" }, async ({ page }) => flows.runTC02P({ page, ctx: specCtx }));
  test("TC03-P Tambah jenjang berstatus Tidak Aktif", { tag: "@p2" }, async ({ page }) => flows.runTC03P({ page, ctx: specCtx }));
  test("TC04-P Tambah jenjang kelompok PAUD dan DIKSUS", { tag: "@p2" }, async ({ page }) => flows.runTC04P({ page, ctx: specCtx }));
  test("TC05-P Ubah nama dan kelompok jenjang", { tag: "@p1" }, async ({ page }) => flows.runTC05P({ page, ctx: specCtx }));
  test("TC06-P Toggle status lewat tombol di tabel", { tag: "@p2" }, async ({ page }) => flows.runTC06P({ page, ctx: specCtx }));
  test("TC07-P Hapus jenjang yang belum dipakai", { tag: "@p2" }, async ({ page }) => flows.runTC07P({ page, ctx: specCtx }));
  test("TC08-P Cari berdasarkan kode dan nama", { tag: "@p2" }, async ({ page }) => flows.runTC08P({ page, ctx: specCtx }));
  test("TC09-P Jenjang aktif baru menjadi pilihan di modul lain", { tag: "@p1" }, async ({ page }) => flows.runTC09P({ page, ctx: specCtx }));
  test("TC10-P Master jenjang PAUD berkode TK", { tag: "@p1" }, async ({ page }) => flows.runTC10P({ page, ctx: specCtx }));
  test("TC11-P Relasi paket soal dan akun PAUD tetap utuh", { tag: "@p1" }, async ({ page }) => flows.runTC11P({ page, ctx: specCtx }));
  test("TC12-P Payload program kelompok PAUD membawa TK", { tag: "@p1" }, async ({ page }) => flows.runTC12P({ page, ctx: specCtx }));
  test("TC13-P Payload program SEMUA memuat TK, bukan TK-PAUD", { tag: "@p2" }, async ({ page }) => flows.runTC13P({ page, ctx: specCtx }));
  // KEP-034: no SIAGA TK teacher account yet.
  test.fixme("TC14-P Guru TK dari SIAGA dikenali dan mendapat paket soal", { tag: "@p1" }, async () => {});
});

test.describe("Negative — Master Jenjang", () => {
  test("TC15-N Kode Jenjang kosong", { tag: "@p2" }, async ({ page }) => flows.runTC15N({ page, ctx: specCtx }));
  test("TC16-N Nama Jenjang kosong", { tag: "@p2" }, async ({ page }) => flows.runTC16N({ page, ctx: specCtx }));
  test("TC17-N Kelompok Jenjang tidak dipilih", { tag: "@p2" }, async ({ page }) => flows.runTC17N({ page, ctx: specCtx }));
  test("TC18-N Field wajib hanya berisi spasi", { tag: "@p2" }, async ({ page }) => flows.runTC18N({ page, ctx: specCtx }));
  test("TC19-N Kode duplikat saat tambah", { tag: "@p1" }, async ({ page }) => flows.runTC19N({ page, ctx: specCtx }));
  test("TC20-N Kode duplikat beda huruf besar/kecil", { tag: "@p2" }, async ({ page }) => flows.runTC20N({ page, ctx: specCtx }));
  test("TC21-N Ubah kode menjadi kode milik jenjang lain", { tag: "@p1" }, async ({ page }) => flows.runTC21N({ page, ctx: specCtx }));
  test("TC22-N Nilai kelompok di luar PAUD/DASMEN/DIKSUS", { tag: "@p2" }, async ({ page }) => flows.runTC22N({ page, ctx: specCtx }));
  test("TC23-N Hapus jenjang yang sudah dipakai ditolak", { tag: "@p1" }, async ({ page }) => flows.runTC23N({ page, ctx: specCtx }));
  test("TC24-N Jenjang Tidak Aktif tidak muncul di modul lain", { tag: "@p2" }, async ({ page }) => flows.runTC24N({ page, ctx: specCtx }));
  test.describe("role Fasilitator", () => {
    test.use({ storageState: authStatePath("fasilitator") });
    test("TC25-N Fasilitator tidak bisa membuka menu Jenjang", { tag: "@p1" }, async ({ page }) => flows.runTC25N({ page, ctx: specCtx }));
  });
  test("TC26-N Instruktur dan Peserta ditolak", { tag: "@p1" }, async ({ page }) => flows.runTC26N({ page, ctx: specCtx }));
  test("TC27-N Tanpa login dialihkan ke halaman masuk", { tag: "@p1" }, async ({ page }) => flows.runTC27N({ page, ctx: specCtx }));
  test("TC28-N Request langsung tambah, toggle, hapus oleh non-admin", { tag: "@p1" }, async ({ page }) => flows.runTC28N({ page, ctx: specCtx }));
  test("TC29-N Payload XSS di nama jenjang tidak dieksekusi", { tag: "@p1" }, async ({ page }) => flows.runTC29N({ page, ctx: specCtx }));
  test("TC30-N SQL injection pada pencarian", { tag: "@p1" }, async ({ page }) => flows.runTC30N({ page, ctx: specCtx }));
});

test.describe("Edge Case — Master Jenjang", () => {
  test("TC31-E Kode 20 dan nama 100 karakter diterima", { tag: "@p2" }, async ({ page }) => flows.runTC31E({ page, ctx: specCtx }));
  test("TC32-E Kode 21 dan nama 101 karakter tidak diterima", { tag: "@p2" }, async ({ page }) => flows.runTC32E({ page, ctx: specCtx }));
  test("TC33-E Batal pada dialog konfirmasi hapus", { tag: "@p2" }, async ({ page }) => flows.runTC33E({ page, ctx: specCtx }));
  test("TC34-E Pencarian tanpa hasil", { tag: "@p3" }, async ({ page }) => flows.runTC34E({ page, ctx: specCtx }));
  test("TC35-E Kode sama dengan spasi di depan/belakang", { tag: "@p2" }, async ({ page }) => flows.runTC35E({ page, ctx: specCtx }));
  test("TC36-E Nonaktifkan jenjang yang sedang dipakai", { tag: "@p2" }, async ({ page }) => flows.runTC36E({ page, ctx: specCtx }));
  test("TC37-E Ubah kode jenjang yang sedang dipakai", { tag: "@p1" }, async ({ page }) => flows.runTC37E({ page, ctx: specCtx }));
  test("TC38-E Pagination saat data banyak", { tag: "@p3" }, async ({ page }) => flows.runTC38E({ page, ctx: specCtx }));
});
