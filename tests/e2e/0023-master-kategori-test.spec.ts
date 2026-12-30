import { test } from "../support/fixtures";
import { authStatePath } from "../support/helpers/auth-state";
import * as flows from "../support/flows/master-kategori.flows";

// Tickets 0014XB, 0012TD, 0014XC. Writes only touch "QA23..." categories and the two QA23 test courses;
// KU-1 is sent to SIAGA staging. Run with --workers=1.
const specCtx = flows.createCtx();

test.use({ storageState: authStatePath("admin") });
test.describe.configure({ timeout: 120_000 });

test.afterEach(async ({ browser }) => {
  await flows.cleanupCategories(browser);
});

test.describe("Positive — Master Kategori", () => {
  test(
    "TC01-P Daftar dan kolom Jenis tampil",
    { tag: "@p2" },
    async ({ page }) => flows.runTC01P({ page, ctx: specCtx }),
  );
  test(
    "TC02-P Tiga kategori bawaan tersedia tanpa duplikat",
    { tag: "@p2" },
    async ({ page }) => flows.runTC02P({ page, ctx: specCtx }),
  );
  test(
    "TC03-P Tambah kategori biasa tanpa jenis",
    { tag: "@p1" },
    async ({ page }) => flows.runTC03P({ page, ctx: specCtx }),
  );
  test(
    "TC04-P Tambah kategori berjenis Asesmen dan AKG ToT",
    { tag: "@p1" },
    async ({ page }) => flows.runTC04P({ page, ctx: specCtx }),
  );
  test(
    "TC05-P Ganti jenis kategori tanpa kursus",
    { tag: "@p2" },
    async ({ page }) => flows.runTC05P({ page, ctx: specCtx }),
  );
  test("TC06-P Kosongkan jenis", { tag: "@p2" }, async ({ page }) =>
    flows.runTC06P({ page, ctx: specCtx }),
  );
  test("TC07-P Ubah nama, ikon, dan urutan", { tag: "@p2" }, async ({ page }) =>
    flows.runTC07P({ page, ctx: specCtx }),
  );
  test(
    "TC08-P Tambah sub-kategori dan kategori utama cepat",
    { tag: "@p2" },
    async ({ page }) => flows.runTC08P({ page, ctx: specCtx }),
  );
  test("TC09-P Cari nama dan filter level", { tag: "@p2" }, async ({ page }) =>
    flows.runTC09P({ page, ctx: specCtx }),
  );
  test(
    "TC10-P Hapus kategori yang tidak dipakai",
    { tag: "@p2" },
    async ({ page }) => flows.runTC10P({ page, ctx: specCtx }),
  );
  test(
    "TC11-P Opsi Kategori menampilkan akhiran jenis",
    { tag: "@p1" },
    async ({ page }) => flows.runTC11P({ page, ctx: specCtx }),
  );
  test(
    "TC12-P Payload kursus membawa jenis_program",
    { tag: "@p1" },
    async ({ page }) => flows.runTC12P({ page, ctx: specCtx }),
  );
  test(
    "TC13-P Ubah jenis kategori mengirim ulang kursusnya",
    { tag: "@p1" },
    async ({ page }) => flows.runTC13P({ page, ctx: specCtx }),
  );
  test(
    "TC14-P Kosongkan jenis mengirim null",
    { tag: "@p2" },
    async ({ page }) => flows.runTC14P({ page, ctx: specCtx }),
  );
  test(
    "TC15-P Kursus berkategori tanpa jenis mengirim null",
    { tag: "@p2" },
    async ({ page }) => flows.runTC15P({ page, ctx: specCtx }),
  );
});

test.describe("Negative — Master Kategori", () => {
  test("TC16-N Nama kategori kosong", { tag: "@p2" }, async ({ page }) =>
    flows.runTC16N({ page, ctx: specCtx }),
  );
  test("TC17-N Nama hanya spasi", { tag: "@p2" }, async ({ page }) =>
    flows.runTC17N({ page, ctx: specCtx }),
  );
  test("TC18-N Nama duplikat saat tambah", { tag: "@p1" }, async ({ page }) =>
    flows.runTC18N({ page, ctx: specCtx }),
  );
  test(
    "TC19-N Nama sama dengan kategori bawaan",
    { tag: "@p2" },
    async ({ page }) => flows.runTC19N({ page, ctx: specCtx }),
  );
  test(
    "TC20-N Ubah nama menjadi nama kategori lain",
    { tag: "@p2" },
    async ({ page }) => flows.runTC20N({ page, ctx: specCtx }),
  );
  test(
    "TC21-N Jenis di luar pilihan saat tambah",
    { tag: "@p2" },
    async ({ page }) => flows.runTC21N({ page, ctx: specCtx }),
  );
  test(
    "TC22-N Jenis di luar pilihan saat edit",
    { tag: "@p2" },
    async ({ page }) => flows.runTC22N({ page, ctx: specCtx }),
  );
  test.describe("role Fasilitator", () => {
    test.use({ storageState: authStatePath("fasilitator") });
    test(
      "TC23-N Fasilitator ditolak membuka menu Kategori",
      { tag: "@p1" },
      async ({ page }) => flows.runTC23N({ page, ctx: specCtx }),
    );
  });
  test(
    "TC24-N Instruktur dan Peserta ditolak",
    { tag: "@p1" },
    async ({ browser }) => flows.runTC24N({ browser }),
  );
  test("TC25-N Tanpa login dialihkan", { tag: "@p1" }, async ({ browser }) =>
    flows.runTC25N({ browser }),
  );
  test(
    "TC26-N Request langsung tambah, edit, hapus oleh non-admin",
    { tag: "@p1" },
    async ({ page, browser }) => flows.runTC26N({ page, browser }),
  );
  test(
    "TC27-N Payload XSS di nama dan ikon",
    { tag: "@p1" },
    async ({ page }) => flows.runTC27N({ page, ctx: specCtx }),
  );
  test(
    "TC28-N SQL injection pada pencarian",
    { tag: "@p1" },
    async ({ page }) => flows.runTC28N({ page, ctx: specCtx }),
  );
});

test.describe("Edge Case — Master Kategori", () => {
  test("TC29-E Simpan tanpa mengubah jenis", { tag: "@p2" }, async ({ page }) =>
    flows.runTC29E({ page, ctx: specCtx }),
  );
  test("TC30-E Hanya ganti nama kategori", { tag: "@p2" }, async ({ page }) =>
    flows.runTC30E({ page, ctx: specCtx }),
  );
  test(
    "TC31-E Kursus draf belum terkirim tidak diantre",
    { tag: "@p2" },
    async ({ page }) => flows.runTC31E({ page, ctx: specCtx }),
  );
  test(
    "TC32-E Anak tidak mewarisi jenis induk",
    { tag: "@p2" },
    async ({ page }) => flows.runTC32E({ page, ctx: specCtx }),
  );
  test(
    "TC33-E Ubah jenis induk tidak mengirim kursus anak",
    { tag: "@p2" },
    async ({ page }) => flows.runTC33E({ page, ctx: specCtx }),
  );
  test("TC34-E Nama kategori 500 karakter", { tag: "@p2" }, async ({ page }) =>
    flows.runTC34E({ page, ctx: specCtx }),
  );
  test("TC35-E Batal pada dialog hapus", { tag: "@p2" }, async ({ page }) =>
    flows.runTC35E({ page, ctx: specCtx }),
  );
  test(
    "TC36-E Hapus kategori yang dipakai kursus",
    { tag: "@p1" },
    async ({ page }) => flows.runTC36E({ page, ctx: specCtx }),
  );
  test(
    "TC37-E Hapus induk yang punya sub-kategori",
    { tag: "@p2" },
    async ({ page }) => flows.runTC37E({ page, ctx: specCtx }),
  );
  test(
    "TC38-E Opsi Kategori tanpa akhiran jenis",
    { tag: "@p3" },
    async ({ page, browser }) => flows.runTC38E({ page, browser }),
  );
});
