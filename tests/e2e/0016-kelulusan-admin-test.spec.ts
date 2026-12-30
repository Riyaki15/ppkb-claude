import { test } from "../support/fixtures";
import { authStatePath, EMPTY_STATE } from "../support/helpers/auth-state";
import {
  runTC72P,
  runTC73P,
  runTC74P,
  runTC75P,
  runTC76P,
  runTC77P,
  runTC78P,
  runTC79N,
  runTC80N,
  runTC81N,
  runTC82N,
  runTC83N,
  runTC84N,
  runTC85N,
  runTC86N,
  runTC87N,
  runTC88E,
  runTC89E,
  runTC91P,
  runTC93P,
  runTC94N,
  runTC95E,
} from "../support/flows/kelulusan-instruktur.flows";
import {
  createCtx,
  ensureSeed,
  runTC01P,
  runTC02P,
  runTC03P,
  runTC04P,
  runTC05P,
  runTC06P,
  runTC07P,
  runTC08P,
  runTC09P,
  runTC10P,
  runTC11P,
  runTC12P,
  runTC13P,
  runTC14P,
  runTC15P,
  runTC16P,
  runTC17P,
  runTC18P,
  runTC19N,
  runTC20N,
  runTC21N,
  runTC22N,
  runTC23N,
  runTC24N,
  runTC25N,
  runTC26E,
  runTC27E,
  runTC28E,
  runTC29E,
  runTC30E,
  runTC31E,
  runTC32E,
  runTC33P,
  runTC34P,
  runTC35P,
  runTC36P,
  runTC37P,
  runTC38P,
  runTC39P,
  runTC40P,
  runTC41N,
  runTC42N,
  runTC44N,
  runTC45N,
  runTC46N,
  runTC47N,
  runTC48N,
  runTC49N,
  runTC50N,
  runTC51N,
  runTC52N,
  runTC53N,
  runTC54E,
  runTC55E,
  runTC56E,
  runTC57E,
  runTC58E,
  runTC59E,
  runTC60P,
  runTC61P,
  runTC62P,
  runTC63P,
  runTC64P,
  runTC66P,
  runTC67P,
  runTC68N,
  runTC69N,
  runTC70N,
  runTC71E,
  runTC90P,
  runTC92P,
} from "../support/flows/kelulusan.flows";

// CLEANUP SKIPPED: aplikasi tidak punya fitur hapus data kelulusan di UI. Data seed (QA0016 Seed ..., 54 baris) dibuat sekali lewat
// Import data lulus dan idempoten (impor ulang ditolak sebagai duplikat). TC Simpan (TC38-P, TC39-P, TC55-E, TC05-P) menambah
// beberapa baris per run dengan nama/program unik; TC63-P mengirim data ke SIAGA staging dan menjadikannya tersinkron (KEP-026).
// Jalankan dengan --workers=1: urutan describe di bawah penting (TC68-N butuh kondisi tanpa data belum sinkron, TC63-P setelah semua simpan).

const specCtx = createCtx();

test.describe("0016 Kelulusan — daftar, impor, dan sinkronisasi ke SIAGA", () => {
  test.describe.configure({ mode: "default", timeout: 90_000 });

  test.describe("Awal — sebelum ada data belum sinkron", () => {
    test.use({ storageState: authStatePath("admin") });
    test("TC68-N Tanpa data belum sinkron modal menyatakan semua tersinkron", { tag: "@p2" }, async ({ page }) => {
      await runTC68N({ page, ctx: specCtx });
    });
  });

  test.describe("Daftar, pencarian, filter, pagination (0016BM)", () => {
    test.use({ storageState: authStatePath("admin") });
    test.beforeAll(async ({ browser }) => {
      test.setTimeout(300_000);
      await ensureSeed(browser, specCtx);
    });
    test("TC01-P Menu Kelulusan tampil di sidebar dan membuka halaman daftar", { tag: "@p2" }, async ({ page }) => {
      await runTC01P({ page, ctx: specCtx });
    });
    test("TC02-P Kolom tabel daftar kelulusan", { tag: "@p2" }, async ({ page }) => {
      await runTC02P({ page, ctx: specCtx });
    });
    test("TC03-P Kolom Program baris berkursus", { tag: "@p2" }, async ({ page }) => {
      await runTC03P({ page, ctx: specCtx });
    });
    test("TC04-P Kolom Program baris tanpa kursus", { tag: "@p2" }, async ({ page }) => {
      await runTC04P({ page, ctx: specCtx });
    });
    test("TC06-P Cari berdasarkan sebagian nama, tanpa membedakan huruf", { tag: "@p2" }, async ({ page }) => {
      await runTC06P({ page, ctx: specCtx });
    });
    test("TC07-P Cari berdasarkan sebagian no. akun", { tag: "@p2" }, async ({ page }) => {
      await runTC07P({ page, ctx: specCtx });
    });
    test("TC08-P Filter Jenjang menyaring per jenjang", { tag: "@p2" }, async ({ page }) => {
      await runTC08P({ page, ctx: specCtx });
    });
    test("TC09-P Filter Pelatihan memilih kursus LMS", { tag: "@p2" }, async ({ page }) => {
      await runTC09P({ page, ctx: specCtx });
    });
    test("TC10-P Opsi Tanpa kursus (di luar LMS)", { tag: "@p2" }, async ({ page }) => {
      await runTC10P({ page, ctx: specCtx });
    });
    test("TC11-P Pencarian + filter Jenjang + filter Pelatihan bersamaan", { tag: "@p2" }, async ({ page }) => {
      await runTC11P({ page, ctx: specCtx });
    });
    test("TC12-P Ubah pencarian/filter dari halaman 2 kembali ke halaman 1", { tag: "@p2" }, async ({ page }) => {
      await runTC12P({ page, ctx: specCtx });
    });
    test("TC13-P Keterangan \"Menampilkan x–y dari z peserta\"", { tag: "@p3" }, async ({ page }) => {
      await runTC13P({ page, ctx: specCtx });
    });
    test("TC14-P Pindah halaman dan nomor urut melanjutkan", { tag: "@p2" }, async ({ page }) => {
      await runTC14P({ page, ctx: specCtx });
    });
    test("TC15-P Pilihan baris per halaman 10/25/50", { tag: "@p3" }, async ({ page }) => {
      await runTC15P({ page, ctx: specCtx });
    });
    test("TC17-P Isi dropdown Jenjang dan Pelatihan", { tag: "@p3" }, async ({ page }) => {
      await runTC17P({ page, ctx: specCtx });
    });
    test("TC18-P Penyaringan dikerjakan server lewat parameter URL", { tag: "@p2" }, async ({ page }) => {
      await runTC18P({ page, ctx: specCtx });
    });
    test("TC19-N Pencarian tanpa kecocokan", { tag: "@p3" }, async ({ page }) => {
      await runTC19N({ page, ctx: specCtx });
    });
    test("TC20-N Kombinasi kriteria tanpa irisan", { tag: "@p3" }, async ({ page }) => {
      await runTC20N({ page, ctx: specCtx });
    });
    test("TC21-N Payload XSS di kolom Cari", { tag: "@p1" }, async ({ page }) => {
      await runTC21N({ page, ctx: specCtx });
    });
    test("TC22-N Payload SQL injection di kolom Cari", { tag: "@p1" }, async ({ page }) => {
      await runTC22N({ page, ctx: specCtx });
    });
    test("TC25-N Parameter kursus tidak valid", { tag: "@p2" }, async ({ page }) => {
      await runTC25N({ page, ctx: specCtx });
    });
    test("TC26-E Karakter wildcard `%` dan `_` dicari secara harfiah", { tag: "@p2" }, async ({ page }) => {
      await runTC26E({ page, ctx: specCtx });
    });
    test("TC27-E Halaman terakhir berisi sisa baris", { tag: "@p3" }, async ({ page }) => {
      await runTC27E({ page, ctx: specCtx });
    });
    test("TC28-E Nomor halaman di luar jangkauan", { tag: "@p3" }, async ({ page }) => {
      await runTC28E({ page, ctx: specCtx });
    });
    test("TC29-E per_page di luar pilihan 10/25/50", { tag: "@p2" }, async ({ page }) => {
      await runTC29E({ page, ctx: specCtx });
    });
    test("TC32-E Pindah halaman mempertahankan pencarian dan filter", { tag: "@p2" }, async ({ page }) => {
      await runTC32E({ page, ctx: specCtx });
    });
  });

  // Ticket 0016FA: dropdown filters submit themselves and the Cari button is gone.
  test.describe("Filter otomatis — Admin (0016FA)", () => {
    test.use({ storageState: authStatePath("admin") });
    test("TC90-P Tiap dropdown filter langsung menerapkan hasil di halaman Admin", { tag: "@p1" }, async ({ page }) => {
      await runTC90P({ page, ctx: specCtx });
    });
    test("TC92-P Tombol Cari tidak ada dan Reset mengosongkan filter di halaman Admin", { tag: "@p2" }, async ({ page }) => {
      await runTC92P({ page, ctx: specCtx });
    });
    test("TC94-N Mengetik di kolom Cari tanpa Enter tidak menjalankan pencarian", { tag: "@p2" }, async ({ page }) => {
      await runTC94N({ page, ctx: specCtx });
    });
    test("TC95-E Kata kunci yang belum di-Enter ikut terkirim saat dropdown dipilih", { tag: "@p3" }, async ({ page }) => {
      await runTC95E({ page, ctx: specCtx });
    });
  });

  test.describe("Akses — Peserta", () => {
    test.use({ storageState: authStatePath("peserta") });
    test("TC23-N Peserta membuka halaman Kelulusan langsung", { tag: "@p1" }, async ({ page }) => {
      await runTC23N({ page, ctx: specCtx });
    });
  });

  test.describe("Akses — tanpa login", () => {
    test.use({ storageState: EMPTY_STATE });
    test("TC24-N Buka halaman Kelulusan tanpa login", { tag: "@p1" }, async ({ page }) => {
      await runTC24N({ page, ctx: specCtx });
    });
  });

  test.describe("Import — pratinjau dan validasi (0016BN, tanpa menyimpan)", () => {
    test.use({ storageState: authStatePath("admin") });
    test("TC33-P Tombol Import data lulus membuka modal impor", { tag: "@p2" }, async ({ page }) => {
      await runTC33P({ page, ctx: specCtx });
    });
    test("TC34-P Unduh template berisi kolom yang benar", { tag: "@p2" }, async ({ page }) => {
      await runTC34P({ page, ctx: specCtx });
    });
    test("TC35-P Unggah .csv valid menampilkan pratinjau", { tag: "@p2" }, async ({ page }) => {
      await runTC35P({ page, ctx: specCtx });
    });
    test("TC36-P Unggah .xlsx valid menampilkan pratinjau", { tag: "@p2" }, async ({ page }) => {
      await runTC36P({ page, ctx: specCtx });
    });
    test("TC37-P Dropdown Kursus LMS opsional dengan bawaan tanpa kursus", { tag: "@p3" }, async ({ page }) => {
      await runTC37P({ page, ctx: specCtx });
    });
    test("TC40-P Ganti pilihan kursus menjalankan ulang validasi duplikat", { tag: "@p2" }, async ({ page }) => {
      await runTC40P({ page, ctx: specCtx });
    });
    test("TC41-N Berkas bukan .xlsx/.csv ditolak", { tag: "@p2" }, async ({ page }) => {
      await runTC41N({ page, ctx: specCtx });
    });
    test("TC42-N Berkas lebih dari 5 MB ditolak", { tag: "@p2" }, async ({ page }) => {
      test.setTimeout(240_000);
      await runTC42N({ page, ctx: specCtx });
    });
    test("TC44-N Nama kosong ditandai bermasalah", { tag: "@p2" }, async ({ page }) => {
      await runTC44N({ page, ctx: specCtx });
    });
    test("TC45-N Jenjang tidak dikenal ditandai bermasalah", { tag: "@p2" }, async ({ page }) => {
      await runTC45N({ page, ctx: specCtx });
    });
    test("TC46-N Program kosong ditandai bermasalah", { tag: "@p2" }, async ({ page }) => {
      await runTC46N({ page, ctx: specCtx });
    });
    test("TC47-N Mode selain Daring/Luring ditandai bermasalah", { tag: "@p2" }, async ({ page }) => {
      await runTC47N({ page, ctx: specCtx });
    });
    test("TC48-N Duplikat dengan kursus terhadap data yang sudah tercatat", { tag: "@p1" }, async ({ page }) => {
      await runTC48N({ page, ctx: specCtx });
    });
    test("TC49-N Duplikat tanpa kursus: no. akun + program sama terhadap data tercatat", { tag: "@p1" }, async ({ page }) => {
      await runTC49N({ page, ctx: specCtx });
    });
    test("TC50-N Baris ganda di dalam berkas yang sama", { tag: "@p1" }, async ({ page }) => {
      await runTC50N({ page, ctx: specCtx });
    });
    test("TC51-N Tombol Simpan nonaktif bila tidak ada baris valid", { tag: "@p2" }, async ({ page }) => {
      await runTC51N({ page, ctx: specCtx });
    });
    test("TC52-N Payload XSS di Nama/Program berkas tidak dieksekusi", { tag: "@p1" }, async ({ page }) => {
      await runTC52N({ page, ctx: specCtx });
    });
    test("TC53-N Peserta memanggil halaman Kelulusan dan endpoint impor/sinkronisasi langsung", { tag: "@p1" }, async ({ page }) => {
      await runTC53N({ page, ctx: specCtx });
    });
    test("TC54-E Duplikat tanpa kursus tidak membedakan huruf besar/kecil", { tag: "@p2" }, async ({ page }) => {
      await runTC54E({ page, ctx: specCtx });
    });
    test("TC56-E Berkas hanya berisi header", { tag: "@p3" }, async ({ page }) => {
      await runTC56E({ page, ctx: specCtx });
    });
    test("TC57-E No. Akun berawalan angka nol dipertahankan", { tag: "@p2" }, async ({ page }) => {
      await runTC57E({ page, ctx: specCtx });
    });
    test("TC58-E Batal pada pratinjau tidak menyimpan data", { tag: "@p2" }, async ({ page }) => {
      await runTC58E({ page, ctx: specCtx });
    });
    test("TC59-E Berkas melebihi batas 1000 baris", { tag: "@p3" }, async ({ page }) => {
      test.setTimeout(240_000);
      await runTC59E({ page, ctx: specCtx });
    });
    test("TC30-E No. Akun berawalan angka nol tampil utuh", { tag: "@p2" }, async ({ page }) => {
      await runTC30E({ page, ctx: specCtx });
    });
    test("TC31-E Nama atau program panjang", { tag: "@p3" }, async ({ page }) => {
      await runTC31E({ page, ctx: specCtx });
    });
  });

  test.describe("Import — simpan (PERMANEN)", () => {
    test.use({ storageState: authStatePath("admin") });
    test("TC38-P Simpan tanpa kursus menyimpan baris valid (PERMANEN)", { tag: "@p1" }, async ({ page }) => {
      await runTC38P({ page, ctx: specCtx });
    });
    test("TC39-P Simpan dengan kursus LMS terpilih (PERMANEN)", { tag: "@p1" }, async ({ page }) => {
      await runTC39P({ page, ctx: specCtx });
    });
    test("TC55-E Berkas campuran valid dan bermasalah hanya menyimpan baris valid (PERMANEN)", { tag: "@p1" }, async ({ page }) => {
      await runTC55E({ page, ctx: specCtx });
    });
    test("TC05-P Data terbaru di atas", { tag: "@p3" }, async ({ page }) => {
      await runTC05P({ page, ctx: specCtx });
    });
  });

  test.describe("Sinkronisasi — sebelum kirim (0016BO)", () => {
    test.use({ storageState: authStatePath("admin") });
    test("TC60-P Badge jumlah data belum sinkron di tombol", { tag: "@p2" }, async ({ page }) => {
      await runTC60P({ page, ctx: specCtx });
    });
    test("TC61-P Bilah status jumlah belum sinkron dan waktu sinkron terakhir", { tag: "@p2" }, async ({ page }) => {
      await runTC61P({ page, ctx: specCtx });
    });
    test("TC62-P Modal konfirmasi menampilkan jumlah data yang dikirim", { tag: "@p2" }, async ({ page }) => {
      await runTC62P({ page, ctx: specCtx });
    });
    test("TC16-P Data belum dikirim ke SIAGA bertanda \"Belum dikirim\"", { tag: "@p2" }, async ({ page }) => {
      await runTC16P({ page, ctx: specCtx });
    });
    test("TC67-P Filter Status sinkron di tabel Kelulusan", { tag: "@p2" }, async ({ page }) => {
      await runTC67P({ page, ctx: specCtx });
    });
    test("TC69-N Hasil gagal ditampilkan dan data dapat dikirim ulang", { tag: "@p2" }, async ({ page }) => {
      await runTC69N({ page, ctx: specCtx });
    });
    test("TC70-N Hasil tidak cocok (no. akun tanpa akun SIAGA) ditampilkan", { tag: "@p2" }, async ({ page }) => {
      await runTC70N({ page, ctx: specCtx });
    });
  });

  // Tiket 0016BS: menu Kelulusan role Instruktur Nasional (baca saja). Sesi default = Nasional + SD (instruktur_i1); TC lain memakai konteks sendiri.
  // Ditaruh sebelum kirim sungguhan: TC78-P butuh data belum dikirim, TC85-N membandingkan badge dan log sebelum/sesudah.
  test.describe("Instruktur Nasional — menu Kelulusan baca saja (0016BS)", () => {
    test.use({ storageState: authStatePath("instruktur_i1") });
    test("TC72-P Menu Kelulusan tampil di sidebar Instruktur Nasional dan membuka halaman daftar", { tag: "@p1" }, async ({ page }) => {
      await runTC72P({ page, ctx: specCtx });
    });
    test("TC73-P Kolom tabel dan baris Kursus LMS sama dengan menu admin", { tag: "@p2" }, async ({ page }) => {
      await runTC73P({ page, ctx: specCtx });
    });
    test("TC74-P Cari berdasarkan sebagian nama dan sebagian no. akun", { tag: "@p2" }, async ({ page }) => {
      await runTC74P({ page, ctx: specCtx });
    });
    test("TC75-P Filter Jenjang, filter Pelatihan, dan kombinasinya", { tag: "@p2" }, async ({ page }) => {
      await runTC75P({ page, ctx: specCtx });
    });
    test("TC76-P Pagination, keterangan jumlah, dan pilihan baris per halaman", { tag: "@p2" }, async ({ page }) => {
      await runTC76P({ page, ctx: specCtx });
    });
    test("TC77-P Isi daftar sama dengan menu admin dan tidak dibatasi jenjang akun", { tag: "@p2" }, async ({ page }) => {
      await runTC77P({ page, ctx: specCtx });
    });
    test("TC78-P Tombol impor, tombol sinkronisasi, bilah status sinkron, dan penanda belum dikirim tidak tampil", { tag: "@p1" }, async ({ page }) => {
      await runTC78P({ page, ctx: specCtx });
    });
    test("TC79-N Instruktur Provinsi tidak melihat menu dan akses langsung ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC79N({ page, ctx: specCtx });
    });
    test("TC80-N Instruktur Kabupaten tidak melihat menu dan akses langsung ditolak", { tag: "@p1" }, async ({ page }) => {
      await runTC80N({ page, ctx: specCtx });
    });
    test("TC81-N Instruktur tanpa Tingkat tidak melihat menu dan akses langsung ditolak", { tag: "@p2" }, async ({ page }) => {
      await runTC81N({ page, ctx: specCtx });
    });
    test("TC82-N Peserta, Fasilitator, dan Admin membuka URL menu Instruktur langsung", { tag: "@p1" }, async ({ page }) => {
      await runTC82N({ page, ctx: specCtx });
    });
    test("TC83-N Buka URL menu Kelulusan Instruktur tanpa login", { tag: "@p1" }, async ({ page }) => {
      await runTC83N({ page, ctx: specCtx });
    });
    test("TC84-N Permintaan impor dari Instruktur Nasional ditolak 403", { tag: "@p1" }, async ({ page }) => {
      await runTC84N({ page, ctx: specCtx });
    });
    test("TC85-N Permintaan sinkronisasi dari Instruktur Nasional ditolak 403", { tag: "@p1" }, async ({ page }) => {
      await runTC85N({ page, ctx: specCtx });
    });
    test("TC86-N Instruktur Nasional membuka halaman Kelulusan admin dan log SIAGA langsung", { tag: "@p2" }, async ({ page }) => {
      await runTC86N({ page, ctx: specCtx });
    });
    test("TC87-N Payload XSS dan SQL injection di kolom Cari halaman Instruktur", { tag: "@p2" }, async ({ page }) => {
      await runTC87N({ page, ctx: specCtx });
    });
    test("TC88-E Parameter status sinkron di URL diabaikan", { tag: "@p2" }, async ({ page }) => {
      await runTC88E({ page, ctx: specCtx });
    });
    test("TC89-E Parameter page, per_page, dan kursus tidak valid", { tag: "@p3" }, async ({ page }) => {
      await runTC89E({ page, ctx: specCtx });
    });
    test("TC91-P Tiap dropdown filter langsung menerapkan hasil di halaman Instruktur", { tag: "@p1" }, async ({ page }) => {
      await runTC91P({ page, ctx: specCtx });
    });
    test("TC93-P Tombol Cari tidak ada dan Reset mengosongkan filter di halaman Instruktur", { tag: "@p2" }, async ({ page }) => {
      await runTC93P({ page, ctx: specCtx });
    });
  });

  test.describe("Sinkronisasi — kirim sungguhan ke SIAGA (PERMANEN)", () => {
    test.use({ storageState: authStatePath("admin") });
    test("TC63-P Kirim ke SIAGA sungguhan (PERMANEN)", { tag: "@p1" }, async ({ page }) => {
      test.setTimeout(240_000);
      await runTC63P({ page, ctx: specCtx });
    });
    test("TC64-P Hanya data belum sinkron yang dikirim", { tag: "@p1" }, async ({ page }) => {
      test.setTimeout(240_000);
      await runTC64P({ page, ctx: specCtx });
    });
    test("TC66-P Setiap pengiriman tercatat di log integrasi", { tag: "@p2" }, async ({ page }) => {
      test.setTimeout(240_000);
      await runTC66P({ page, ctx: specCtx });
    });
    test("TC71-E Kirim ulang setelah semua tersinkron tidak mengirim data lagi", { tag: "@p2" }, async ({ page }) => {
      test.setTimeout(240_000);
      await runTC71E({ page, ctx: specCtx });
    });
  });
});
