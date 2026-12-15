---
name: uat-scenario-design
description: Aturan menyusun skenario UAT (User Acceptance Test) level journey bisnis PO & user — bukan TC teknis test plan — untuk template Google Sheet tim (Test_Cases + Dashboard). Berisi definisi journey, granularitas, aturan Tipe/Persona/ID, urutan kekuatan sumber (probis, analisa prototipe, test plan), nomenklatur terbaru, larangan istilah teknis, skema JSON, dan toolchain scripts/uat/ (sumber, validate, build-xlsx, merge-hasil). Pakai saat menjalankan /imp.uat atau saat user meminta "susun / perbarui skenario UAT", "tambah modul UAT", "isi template UAT".
---


# Penyusunan Skenario UAT — Level Journey Bisnis

> **Project lain:** persona, tabel nomenklatur, dan contoh skenario di skill ini berasal dari project asal (TKA Online). Daftar modul, prefix ID, dan persona dibaca dari `qa-kit.config.json` → `uat`; ganti tabel nomenklatur dengan istilah domain project Anda.

Semua nilai khusus project (modul, prefix, persona, pemetaan test, path) ada di `qa-kit.config.json` → **`uat`**. Jangan menulis nilai itu langsung di brief atau skenario; baca lewat script.

## 1. Pembaca & tujuan

UAT dijalankan oleh **user bisnis**: PO, pegawai Dit. PPTKA, Disnaker, perwakilan pemberi kerja. Mereka bukan QA. Tujuannya **menerima atau menolak** aplikasi berdasarkan kebutuhan bisnis, bukan mencari bug teknis. Konsekuensinya:

| Test plan QA (`results/tests/`) | Skenario UAT (template ini) |
|---|---|
| Satu halaman/komponen, puluhan TC | Satu **tujuan bisnis utuh** lintas halaman/peran |
| Validasi per field, boundary per karakter | Satu skenario Negative "sistem memandu perbaikan isian" |
| Locator, endpoint, kode HTTP, mock | Bahasa layar & aturan bisnis yang dikenal user |
| Expected = output sistem persis | Kriteria = hasil yang **teramati user** (status, surat terbit, data tampil di daftar, tombol tidak tersedia) |

## 2. Satu skenario = satu journey

**Satu journey punya:** aktor dengan tujuan bisnis → serangkaian aksi → hasil yang bernilai bagi bisnis.

- ✅ "Pemberi Kerja mengajukan RPTKA lebih dari 6 bulan hingga terkirim ke Verifikator"
- ✅ "Super Admin menambah dokumen wajib untuk suatu layanan → dokumen itu muncul di form pengajuan Pemberi Kerja"
- ✅ "Pimpinan memantau jumlah TKA berlaku per provinsi lalu menelusuri rinciannya"
- ❌ "Field NIB maksimal 13 digit" — ini TC teknis. Gabungkan ke skenario Negative pemandu isian.
- ❌ "Tombol Simpan berwarna biru", "Kolom tabel bisa diurutkan" — ini detail UI, bukan penerimaan bisnis.
- ❌ Satu skenario per kartu/chart dashboard — kelompokkan per **pertanyaan bisnis** yang ingin dijawab user.

**Granularitas:**
- **Gabungkan** varian yang perjalanan bisnisnya sama, misalnya beberapa jenis permohonan dengan form dan alur identik.
- **Pisahkan** bila ada beda bisnis nyata: syarat atau dokumen berbeda, jalur bayar berbeda (SIMPONI vs SKRD Disnaker), kewenangan berbeda (lintas provinsi vs lintas kab/kota), atau ada/tidaknya tahap (dengan/tanpa ekspose, dengan/tanpa DKPTKA).
- **Master data:** journey = Super Admin mengelola data, lalu **dampaknya terlihat di layanan pemakai**. Contoh: negara nonaktif hilang dari pilihan, tarif baru dipakai tagihan baru tanpa mengubah tagihan lama.
- **Urutan** mengikuti alur bisnis: pengajuan → verifikasi → validasi → persetujuan/TTE → penerbitan → pasca-terbit (unduh, cek keaslian, efek ke data) → pemantauan → uji akses. Skenario Negative ditempatkan **dekat** skenario Positive terkait.
- **Jumlah** per modul kira-kira 10–25. Modul besar dengan banyak jenis layanan boleh sampai ±35. Jangan menggelembungkan jumlah dengan varian kosmetik.

## 3. Tipe

- **Negative**: user melakukan hal yang salah, kondisi tidak terpenuhi, atau akses tidak berhak, sehingga **sistem harus menolak atau memandu**. Contoh: data eksternal (OSS/WLKP) bermasalah, tautan kedaluwarsa, isian salah, data ganda, RPTKA milik PK lain, billing kedaluwarsa, akses peran lain.
- **Positive**: alur sah berjalan, **termasuk keputusan sah petugas** seperti "dikembalikan untuk perbaikan" atau "ditolak". Petugas menolak = proses bisnis sah = Positive.
- Target **65–75 % Positive** per modul. Validator memberi peringatan di luar 55–85 %.

## 4. Persona

- Nilai **persis** dari `uat.persona` (sama dengan dropdown sheet). Jangan membuat persona baru di skenario. Kalau perlu persona baru, usulkan ke user agar ditambahkan ke config.
- Skenario lintas peran: tulis persona bernomor `"1. Pemberi Kerja\n2. Verifikator"`, dan awali setiap langkah/kriteria dengan `(Pemberi Kerja)` / `(Verifikator)`.
- Pindai QR / cek keaslian surat tanpa login → persona `Publik (tanpa login)`. Undangan dan akses Operator → `Operator TKA`.
- **Satu skenario uji akses per modul** yang menggabungkan semua peran tidak berhak. Jangan memecahnya per peran, dan jangan menduplikasi skenario akses lintas modul.

## 5. Sumber & urutan kekuatan

Lokasi dan section per modul: `node scripts/uat/sumber.js <modul>`. Folder `*-test-arsip` **tidak boleh** dipakai.

| Urutan | Sumber | Dipakai untuk |
|---|---|---|
| 1 | Keputusan PO terbaru: probis §21–23 (+ catatan "Pembaruan"/"keputusan PO"), analisa prototipe §13–15 | Mengalahkan semua sumber lain bila bertentangan |
| 2 | Test plan **FINAL** (banner ✅) | Fitur yang **benar-benar ada** di aplikasi, label menu/status nyata, CR yang menghapus fitur |
| 3 | Analisa prototipe §3–§5, §12 | Alur layar, AK-xx, menu & status per role |
| 4 | Probis §5–§11 + §12 RBAC + §14 STP + §16.2 P-xxx | Alur bisnis, aturan BRP/VRP, label status, skenario inti per modul |
| 5 | Test plan **DRAFT**, flow drawio & rangkuman (sekunder) | Pelengkap; jangan mengalahkan 1–4 |

Aturan baca:
- dokumen probis (`kit-config.js --doc probis`) (±600 KB) dan analisa prototipe (±175 KB) **tidak dibaca utuh**. Grep judul section (`^#+ .*§` / nomor section) lalu baca rentang yang relevan saja.
- Test plan: ambil **ringkasan alur, tabel TC (judul/Expected), banner revisi, dan hasil** (FINAL). Abaikan "Technical Implementation Details".
- Kriteria penerimaan ditulis sesuai **perilaku yang benar** menurut sumber terkuat. Bug terbuka (Fail di FINAL) **tidak** dijadikan perilaku yang diterima; sebut bug-nya di `catatan`.
- Konflik antarsumber: pilih sumber terkuat dan tulis konfliknya di `catatan` (sertakan kode AMB/BRP/tiket di sana, bukan di kolom utama).
- Fitur yang dihapus CR atau disembunyikan prototipe **tidak** dibuatkan skenario aktif. Bila masih diragukan, buat skenario dan beri catatan "perlu konfirmasi PO apakah masuk cakupan UAT".

### Modul bersumber tipis (tanpa test plan, misalnya Monev, Pelaporan)
- Minimal 3 skenario (inti alur + satu Negative + satu uji akses), hanya dari fakta di probis/flow.
- **Dilarang mengarang** form, field, atau status. Setiap asumsi ditulis di `catatan` dengan awalan "ASUMSI:".
- Laporan akhir menandai modul ini sebagai "sumber tipis — perlu workshop dengan PO".

## 6. Nomenklatur (keputusan PO 02-11-2026, final)

| Istilah lama (probis & sebagian test plan) | Pakai di UAT |
|---|---|
| HPK / Hasil Penilaian Kelayakan | **Pengajuan RPTKA** (dokumennya: RPTKA) |
| Pengesahan RPTKA | **Pengesahan PPTKA** |
| Non HPK / Non-HPK | **Non RPTKA** |
| Perpanjangan/Pencabutan/Perubahan (Pengesahan) RPTKA | … **PPTKA** |

Probis tetap memakai istilah lama dengan pemetaan di §23.14.2. Kamu yang menerjemahkan istilahnya. Kalau label yang **tampil di aplikasi** (test plan FINAL) memang masih memakai istilah lama, misalnya nomor `HPK-YYMM-…`, boleh dikutip apa adanya. Validator memberi warning untuk "HPK" dan error untuk istilah lain di `uat.istilah_usang`.

## 7. Kolom & gaya

Skema JSON per skenario (file `results/uat/skenario/<NN>-<slug>.json`, berisi array):

```json
{
  "id": "UAT-RPTKA-001",
  "modul": "Pengajuan RPTKA",
  "submodul": "Form Pengajuan RPTKA",
  "tipe": "Positive",
  "persona": "Pemberi Kerja",
  "nama": "Pengajuan RPTKA Lebih dari 6 Bulan hingga Terkirim ke Verifikator",
  "deskripsi": "1–2 kalimat: siapa melakukan apa, untuk tujuan bisnis apa.",
  "precondition": "Kondisi awal: akun & status data yang harus disiapkan.",
  "langkah": "1. ...\n2. ...\n3. ...",
  "kriteria": "Hasil yang teramati user.",
  "sumber": "Path & rujukan: results/tests/0008-…, probis §6.2 BRP-0xx, prototipe §4.5 AK-12",
  "catatan": "Konflik sumber / asumsi / bug terbuka / perlu konfirmasi PO. String kosong bila tidak ada."
}
```

Opsional: `"pensiun": true` untuk skenario yang tidak berlaku lagi. Skenario pensiun tidak tampil di Test_Cases dan tetap tercatat di Referensi_QA. Alasannya **wajib** ditulis di `catatan`.

**`submodul`** (kolom "Sub Modul", setelah Modul di sheet) — nama sub-fitur/tahap bisnis di dalam modul, satu baris, ≤ 60 karakter, wajib diisi. Konsisten di dalam satu modul (pakai nama yang sama persis untuk kelompok yang sama) dan ikuti nama yang sudah dipakai di file JSON modul itu:
- Master Data → nama sub-master (`Negara`, `KBLI 2025`, `Persyaratan Dokumen`, `Konfigurasi Jadwal Ekspose`, …).
- Modul layanan → tahap alur (`Form Pengajuan RPTKA`, `Daftar & Status Pengajuan`, `Verifikasi`, `Ekspose & BAP`, `Validasi`, `Penerbitan Surat RPTKA`, `Cek Keaslian Surat`).
- Modul akun/registrasi → fitur (`Tambah Akun Petugas`, `Operator & Akses`, `Profil Perusahaan`, `Ubah Password`, …).
- Skenario uji akses modul → selalu `Hak Akses`.

Gaya penulisan:
- Bahasa Indonesia baku tapi ringan. Istilah sesuai layar & regulasi (RPTKA, PPTKA, DKPTKA, SIAPkerja, OSS, WLKP, SIMPONI, SKRD, TTE, ITAS).
- `nama`: frasa aksi + hasil, ≤ 120 karakter, Title Case.
- `langkah`: 3–8 baris bernomor `1. ` … tanpa spasi di awal baris. Kalimat aksi user ("Buka menu …", "Klik …", "Unggah …"), bukan instruksi teknis.
- `kriteria`: dapat dicek mata. Sebutkan label status persis (sesuai sumber terkuat), dokumen yang terbit (nomor, QR/barcode), data yang tampil/hilang, dan pesan yang dipahami user.
- **Kolom utama (`nama`–`kriteria`) dilarang memuat:** kode HTTP, endpoint/API, locator, ID tiket Sentric, kode AMB/BRP/VRP/STP/GAP/AK/P-xxx, nomor TC, nomor/path test plan, atau rujukan bug. Semua itu ditaruh di `sumber`/`catatan`. Validator memeriksa ini.

## 8. ID — stabil, jangan dinomori ulang

- Format `<prefix>-NNN` (3 digit) dengan prefix dari `uat.modul[].prefix`. Nomor berurutan mengikuti urutan alur.
- **Saat memperbarui modul yang sudah punya file JSON:** pertahankan ID skenario yang tetap ada (boleh diperbaiki isinya). Skenario baru diberi nomor **setelah nomor terbesar**. Skenario yang dibuang diberi `"pensiun": true` + alasan, **bukan dihapus**.
- Pemberian ID ulang penuh hanya boleh saat `uat.terkunci` = `false` **dan** user memintanya. Setelah UAT mulai dieksekusi, set `terkunci: true`; validator akan menolak ID terkunci yang hilang (`results/uat/ids.lock.json`).
- Rujukan silang (`UAT-XXX-NNN` di teks) hanya boleh ke ID yang ada. Jangan pernah memakai ID sementara.

## 9. Toolchain (`scripts/uat/`)

| Script | Fungsi |
|---|---|
| `sumber.js [modul…]` | Tanpa argumen: tabel modul (jumlah skenario, test plan FINAL/DRAFT). Dengan modul: daftar sumber (test plan aktif + status, section probis/prototipe, sekunder). `--json` untuk brief agen. |
| `validate.js [modul…|all]` | Cek skema, enum Modul/Tipe/Persona, prefix & format ID, ID ganda lintas modul, langkah 3–8 bernomor, istilah teknis & istilah usang di kolom utama, rujukan silang, ID terkunci, porsi Positive. Exit 1 bila ada error. |
| `build-xlsx.js` | Template → workbook: Test_Cases (kolom ditentukan `TC_COLUMNS` di script — header & lebar dibangkitkan, bukan disalin dari template; Sub Modul di kolom C sehingga Status di L) (+ dropdown Modul/Tipe/Persona/Status dari sheet tersembunyi `Daftar`), Dashboard (rentang formula diperluas, chart utuh), Referensi_QA (sumber & catatan, termasuk pensiun). Juga menulis `ids.lock.json` dan `uat-report.md`. Menolak build bila validasi error (kecuali `--force`). `--empty` membuat template bersih. |
| `merge-hasil.js <unduhan.xlsx>` | Menarik Actual/Status/Feedback/Tester/Tanggal dari xlsx unduhan Google Sheet ke `results/uat/hasil.json` per ID, sehingga build berikutnya tidak menghapus isian tester. |

Jebakan yang sudah terbukti:
- **exceljs membuang chart** saat menulis. Jangan pernah menyimpan workbook output lewat exceljs; builder mem-patch XML secara langsung. exceljs hanya untuk **membaca**.
- Daftar dropdown inline dibatasi 255 karakter oleh Excel. Karena itu dropdown merujuk ke sheet `Daftar`.
- Style sel memakai indeks 1–5 dan 15 dari template Google Sheet tim. Ganti template hanya dengan turunan file Google Sheet yang sama, lalu jalankan `build-xlsx.js --template <baru> --out <uat.template> --empty`.
- Regex istilah teknis bisa positif palsu, misalnya "Rp1.500.000" dianggap kode 500. Itu sebabnya angka mirip HTTP hanya warning.
- Persona lintas peran (sel bernomor) sengaja tidak diberi dropdown.

## 10. Brief untuk agen penyusun (template)

Saat `/imp.uat` membagi pekerjaan ke agen, brief **wajib** memuat:
1. Path skill ini. Agen harus membaca §1–§8.
2. Modul, prefix, nama file output, dan isi `node scripts/uat/sumber.js <modul>`; untuk modul yang sudah punya file, daftar `submodul` yang sudah dipakai (supaya penamaannya konsisten).
3. Isi JSON lama modul itu (bila ada) beserta instruksi §8 (pertahankan ID).
4. Daftar ID & judul modul **lain** yang bersinggungan, supaya tidak terjadi duplikasi. Contoh: penonaktifan jenis PK di Master Data vs pilihan pendaftaran di Registrasi.
5. Batasan: READ-ONLY terhadap repo kecuali file output, tanpa akses staging/internet, tulis JSON dengan tool Write (bukan heredoc shell), lalu jalankan `node scripts/uat/validate.js <modul>` sampai 0 error.
6. Format laporan balik: jumlah P/N, daftar judul, catatan penting (konflik/asumsi/bug), dan perubahan ID (baru/pensiun).
