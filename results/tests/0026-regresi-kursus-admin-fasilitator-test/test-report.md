# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-31)
> Dieksekusi via `/imp.implement`. Untuk re-run dengan plan yang sama pakai `/imp.run 0026-regresi-kursus-admin-fasilitator-test`.

## TITLE NAME
Testing menu Kursus — Regresi Daftar, Form, dan Pengelolaan Kursus (Admin & Fasilitator)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-31

## Status
✅ FINAL — Test Completed

## Group Menu
Kursus — Admin: Semua Kursus (`/moderation/all-courses/`); Fasilitator: Kursus Saya (`/fasilitator/courses/`)

## Description
Regresi menu Kursus untuk Admin dan Fasilitator: daftar, form tambah/edit, dan pengelolaan kursus (status, dokumen panduan, rangkaian program, duplikasi, jadwal). Kelola Konten dan pengaturan Quiz tidak termasuk (rencana 0027 dan 0028).

**Sumber validasi skenario**

0. Tiket [#00136F](https://sentric.impstudio.id/ticket/00136F/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/00136F.md (disalin 2026-12-31)
0. Tiket [#00131V](https://sentric.impstudio.id/ticket/00131V/) — dibaca 2026-12-31; lengkap
0. Tiket [#00131Z](https://sentric.impstudio.id/ticket/00131Z/) — dibaca 2026-12-31; lengkap
0. Tiket [#0013J1](https://sentric.impstudio.id/ticket/0013J1/) — dibaca 2026-12-31; lengkap
0. Tiket [#0013UT](https://sentric.impstudio.id/ticket/0013UT/) — dibaca 2026-12-31; lengkap
0. Tiket [#0013UN](https://sentric.impstudio.id/ticket/0013UN/) — dibaca 2026-12-31; lengkap
0. Tiket [#0015VS](https://sentric.impstudio.id/ticket/0015VS/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/0015VS.md (disalin 2026-12-31)
0. Tiket [#0013XK](https://sentric.impstudio.id/ticket/0013XK/) — dibaca 2026-12-31; lengkap
0. Tiket [#00158T](https://sentric.impstudio.id/ticket/00158T/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/00158T.md (disalin 2026-12-31)
0. Tiket [#00158Q](https://sentric.impstudio.id/ticket/00158Q/) — dibaca 2026-12-31; lengkap
0. Tiket [#0015SJ](https://sentric.impstudio.id/ticket/0015SJ/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/0015SJ.md (disalin 2026-12-31)
0. Tiket [#0015U5](https://sentric.impstudio.id/ticket/0015U5/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/0015U5.md (disalin 2026-12-31)
0. Tiket [#00159U](https://sentric.impstudio.id/ticket/00159U/) — dibaca 2026-12-31; lengkap
0. Tiket [#001380](https://sentric.impstudio.id/ticket/001380/) — dibaca 2026-12-31; lengkap
0. Tiket [#0013K7](https://sentric.impstudio.id/ticket/0013K7/) — dibaca 2026-12-31; lengkap
0. Tiket [#0013K4](https://sentric.impstudio.id/ticket/0013K4/) — dibaca 2026-12-31; lengkap
0. Tiket [#0013XO](https://sentric.impstudio.id/ticket/0013XO/) — dibaca 2026-12-31; lengkap
0. Tiket [#0013XL](https://sentric.impstudio.id/ticket/0013XL/) — dibaca 2026-12-31; lengkap
0. Tiket [#00143U](https://sentric.impstudio.id/ticket/00143U/) — dibaca 2026-12-31; lengkap
0. Tiket [#0015WU](https://sentric.impstudio.id/ticket/0015WU/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/0015WU.md (disalin 2026-12-31)
0. Tiket [#0015TP](https://sentric.impstudio.id/ticket/0015TP/) — dibaca 2026-12-31; lengkap
0. Tiket [#0014EI](https://sentric.impstudio.id/ticket/0014EI/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/0014EI.md (disalin 2026-12-31)
0. Tiket [#0014FE](https://sentric.impstudio.id/ticket/0014FE/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/0014FE.md (disalin 2026-12-31)
0. Tiket [#0014FI](https://sentric.impstudio.id/ticket/0014FI/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/0014FI.md (disalin 2026-12-31)
0. Tiket [#0014FJ](https://sentric.impstudio.id/ticket/0014FJ/) — dibaca 2026-12-31; terpotong di MCP, dilengkapi salinan docs/tiket/0014FJ.md (disalin 2026-12-31)
0. Tiket [#0014JV](https://sentric.impstudio.id/ticket/0014JV/) — dibaca 2026-12-31; lengkap

Dokumen acuan lain: tidak dikonfigurasi. Label dan locator diambil dari capture staging 2026-12-31. Nomor `Flow` dan `AC` dibuat berurutan lintas tiket. Keputusan yang diikuti: KEP-010, KEP-011 (Instruktur Pengajar), KEP-015 (Calon Instruktur berdiri sendiri), KEP-038 (Fasilitator boleh mengisi Cakupan Wilayah).

> ⚠️ **Selisih tiket vs staging** (belum jadi keputusan PO): (1) 0015VS tidak menyebut Jenjang DASMEN wajib, staging menandainya wajib (TC30-N); (2) 00158T menulis "Instruktur Provinsi/Nasional/Kabupaten", staging "Provinsi/Nasional/Kabupaten"; (3) 0013UN menulis dropdown sampai S3, staging checkbox dan ada opsi S4 (tiket 0015LD, di luar cakupan); (4) 0013XL tentang header kursus, halaman Detail masih menampilkan label "Fasilitator: admin", "Harga", dan "KKM Post Test" — Harga/KKM hanya diminta disembunyikan di form.

> ⚠️ **Tidak dicakup**: kelas beku (`is_frozen`) karena belum ada data uji; log audit perubahan Admin (0013XO) karena tidak ada tampilannya di UI.

### Flow Tiket

| # | Langkah Flow | Dicakup oleh |
|---|---|---|
| Flow 1 | 00131V: Level menjadi Kelompok Jenjang dari master (tambah, edit, detail) | TC03-P, TC04-P, TC08-P |
| Flow 2 | 00131Z: field Harga disembunyikan, data harga tidak berubah | TC03-P, TC04-P, TC08-P |
| Flow 3 | 00158Q: KKM Post Test tidak ada di form tambah/edit | TC03-P, TC04-P |
| Flow 4 | 00136F: judul "Tambah Kursus", field dan kolom Moda, Kelompok Jenjang Semua | TC01-P, TC03-P, TC05-P, TC28-N, TC41-N, TC43-E |
| Flow 5 | 001380: tambah kursus Admin dan Fasilitator tanpa error 500 | TC05-P, TC06-P, TC45-E |
| Flow 6 | 0013J1/0013UT: Sasaran multi-select, tersimpan dan tampil di daftar | TC01-P, TC05-P, TC06-P, TC09-P |
| Flow 7 | 0013UN/0013XK: Jenjang Pendidikan opsional dan Cakupan Wilayah, termasuk Fasilitator | TC04-P, TC05-P, TC06-P |
| Flow 8 | 0015VS: checkbox jenjang DASMEN, dibersihkan untuk kelompok lain | TC07-P, TC30-N |
| Flow 9 | 0015VS: checkbox mengikuti Master Jenjang | TC52-E |
| Flow 10 | 00158T: Calon Instruktur opsional di form dan aksi Atur Sasaran | TC05-P, TC06-P, TC08-P, TC09-P |
| Flow 11 | 00159U: form usang tidak menimpa perubahan | TC35-N |
| Flow 12 | 0013K4: kursus Fasilitator tanpa review/approval Admin | TC06-P |
| Flow 13 | 0013K7: toggle Aktif mengatur tampil di landing page | TC10-P |
| Flow 14 | 0015TP: kursus yang diaktifkan langsung terkirim ke SIAGA | TC11-P |
| Flow 15 | 0013XO: Admin mengelola kursus Fasilitator tanpa mengubah pembuat | TC24-P |
| Flow 16 | 0013XL: label DIBUAT OLEH | TC01-P |
| Flow 17 | 00143U: filter "Cari Kursus Apa Saja" dihapus untuk Admin | TC01-P |
| Flow 18 | 0015SJ: Dokumen Panduan PDF/video dan informasi di form | TC12-P, TC13-P, TC31-N, TC32-N, TC41-N, TC46-E |
| Flow 19 | 0015SJ: popup panduan di halaman kursus | TC14-P |
| Flow 20 | 0015U5: unduh same-origin, validasi per baris, pembersihan file | TC14-P, TC31-N, TC32-N, TC47-E, TC48-E, TC49-E |
| Flow 21 | 0015WU: duplikasi oleh Admin | TC21-P, TC23-P, TC37-N, TC38-N, TC39-N, TC42-N, TC44-E, TC49-E |
| Flow 22 | 0015WU: duplikasi oleh Fasilitator | TC02-P, TC22-P, TC23-P, TC36-N |
| Flow 23 | 0014EI/FI/FJ: field Kelanjutan Program Dari dan modal Riwayat | TC15-P, TC16-P, TC17-P |
| Flow 24 | 0014FI/FJ: aturan opsi induk (pemilik, diri sendiri, melingkar, akses) | TC16-P, TC19-P, TC20-P, TC33-N, TC34-N, TC36-N, TC38-N |
| Flow 25 | 0014JV: panel Rangkaian Program | TC18-P |
| Flow 26 | 0014FE: gerbang tanggal mulai | TC25-P, TC40-N, TC50-E, TC51-E |
| Flow 27 | 0014FE: alert segera ditutup | TC26-P, TC50-E |
| Flow 28 | 0014FE: nonaktif otomatis | TC27-P |
| Flow 29 | Regresi ringan 00163I, 0013J0, 0014XB | TC03-P, TC04-P, TC09-P, TC29-N |

### AC Tiket

| # | Kriteria | Dicakup oleh |
|---|---|---|
| AC-1 | 0015WU: tombol Duplikasi di Admin dan Fasilitator | TC21-P, TC22-P |
| AC-2 | 0015WU: dialog konfirmasi sebelum POST | TC21-P, TC42-N |
| AC-3 | 0015WU: pengaturan, relasi M2M, dan panduan tersalin | TC21-P |
| AC-4 | 0015WU: kurikulum 4 level, penugasan, umpan balik, benar/salah tersalin | TC23-P |
| AC-5 | 0015WU: kuis, paket aktif, soal tersalin tanpa attempt | TC23-P |
| AC-6 | 0015WU: wawancara, sesi, ruang tersalin | TC23-P |
| AC-7 | 0015WU: data peserta tidak tersalin | TC23-P |
| AC-8 | 0015WU: hasil Draft, Nonaktif, milik pelaku, judul aman 200 | TC21-P, TC22-P, TC44-E |
| AC-9 | 0015WU: PDF bersama tidak terhapus | TC49-E |
| AC-10 | 0015WU: Admin semua, Fasilitator milik sendiri, 404/403/405 | TC36-N, TC38-N, TC37-N, TC39-N |
| AC-11 | 0015WU: test developer, ruff, snapshot URL lolos | — **Tidak dicakup**: pemeriksaan kode milik developer |
| AC-12 | 0014EI: field tampil di form Admin dan Fasilitator | TC15-P, TC16-P |
| AC-13 | 0014EI: tersimpan dan terisi kembali | TC15-P, TC16-P |
| AC-14 | 0014EI: dapat dikosongkan | TC15-P |
| AC-15 | 0014EI: diri sendiri dan melingkar ditolak | TC33-N, TC34-N |
| AC-16 | 0014EI: tombol Riwayat bisa diklik | TC17-P |
| AC-17 | 0014EI: modal menampilkan urutan dan kursus ini | TC17-P |
| AC-18 | 0014EI: modal ditutup tanpa mengubah form | TC17-P |
| AC-19 | 0014EI: pesan kosong bila tanpa riwayat | TC17-P |
| AC-20 | 0014FE: sebelum mulai tidak ada tombol Mulai Belajar | TC25-P |
| AC-21 | 0014FE: alert belum dimulai berisi tanggal | TC25-P |
| AC-22 | 0014FE: URL langsung dialihkan | TC40-N |
| AC-23 | 0014FE: pada tanggal mulai tombol tampil | TC25-P |
| AC-24 | 0014FE: alert penutupan H-3 sampai akhir, tidak H-4 | TC26-P, TC50-E |
| AC-25 | 0014FE: belum terdaftar tanpa alert, tetap bisa daftar | TC26-P, TC51-E |
| AC-26 | 0014FE: task harian menonaktifkan yang sudah berakhir | TC27-P, TC50-E |
| AC-27 | 0014FE: yang terlewat tetap dinonaktifkan, run berulang aman | — **Tidak dicakup**: butuh kendali Celery beat |
| AC-28 | 0014FE: log SIAGA unpublish otomatis | TC27-P |
| AC-29 | 0014FE: tanpa tanggal tidak terdampak | TC50-E |
| AC-30 | 0014FE: pemilik dan admin tetap bisa membuka materi | TC25-P |
| AC-31 | 0014FE: migration dan beat di server | — **Tidak dicakup**: pemeriksaan server oleh developer |
| AC-32 | 0014FI: field tampil di form Fasilitator | TC16-P |
| AC-33 | 0014FI: tersimpan dan terisi kembali | TC16-P |
| AC-34 | 0014FI: dapat dikosongkan | TC15-P |
| AC-35 | 0014FI: opsi milik sendiri tanpa diri dan turunan | TC16-P |
| AC-36 | 0014FI: pesan tolak diri sendiri | TC33-N |
| AC-37 | 0014FI: pesan relasi melingkar | TC34-N |
| AC-38 | 0014FI: tombol Riwayat termasuk kelas beku | — **Tidak dicakup**: kelas beku tidak tersedia sebagai data uji; bagian non-beku di TC riwayat |
| AC-39 | 0014FI: modal urutan rantai lalu cabang | TC17-P |
| AC-40 | 0014FI: mode tambah "Kursus baru (belum disimpan)" | TC17-P |
| AC-41 | 0014FI: pesan kosong | TC17-P |
| AC-42 | 0014FI: tutup modal tanpa mengubah form | TC17-P |
| AC-43 | 0014FI: peserta 403, kursus orang lain 404 | TC38-N, TC36-N |
| AC-44 | 0014FJ: field di form Admin | TC15-P |
| AC-45 | 0014FJ: tambah: opsi kursus admin | TC15-P |
| AC-46 | 0014FJ: edit: opsi kursus pemilik | TC19-P |
| AC-47 | 0014FJ: tersimpan, terisi, dikosongkan | TC15-P |
| AC-48 | 0014FJ: diri sendiri dan melingkar ditolak | TC33-N, TC34-N |
| AC-49 | 0014FJ: Riwayat untuk kursus mana pun | TC19-P |
| AC-50 | 0014FJ: relasi tetap setelah hibah | TC20-P |
| AC-51 | 0014FJ: simpan tidak menghapus induk lama | TC20-P |
| AC-52 | 0014JV: detail Admin menampilkan pohon | TC18-P |
| AC-53 | 0014JV: Konten Admin dan Fasilitator sama | TC18-P |
| AC-54 | 0014JV: tanpa rangkaian tanpa panel | TC18-P |
| AC-55 | 00159U: perubahan tidak tertimpa diam-diam | TC35-N |
| AC-56 | 00159U: pesan konflik dan instruksi muat ulang | TC35-N |
| AC-57 | 00159U: simpan normal tetap bisa | TC35-N |
| AC-58 | 00159U: test regresi edit vs Atur Sasaran | TC35-N |
| AC-59 | 00159U: verifikasi konkurensi PostgreSQL | — **Tidak dicakup**: pengujian level database milik developer |

## Pre-Condition
1. Sesi login tersimpan untuk admin, fasilitator, peserta (`tests/fixtures/.auth/`); perbarui dengan `save-auth-state.ts` bila habis.
2. Data uji dibuat spec dengan judul berawalan QA26. Kursus sumber untuk duplikasi konten memakai kursus uji berisi kuis yang sudah ada.
3. Publikasi dan aktivasi kursus mengirim data ke **SIAGA staging**.
4. Jalankan dengan `--workers=1` (data dan status dibagi antar TC).
5. TC27-P butuh jeda melewati 00:10 WIB dan Celery beat aktif.

## User Role
Admin, Fasilitator (objek uji); Peserta dan pengunjung (verifikasi popup, jadwal, akses ditolak)

## User Login Data
username: lihat `tests/fixtures/credentials.ts` (admin, fasilitator, peserta)
password: lihat `tests/fixtures/credentials.ts`

## Test Data
Kursus QA26 (A, B, C, B2 untuk rangkaian), PDF uji (<5MB, tepat 5MB, 5MB+1, 6MB) dan .docx dibangkitkan spec, URL YouTube publik.

**Lifecycle**: afterAll (delete via UI)

Kursus Draft dihapus lewat tombol Hapus; kursus Dipublikasikan dibatalkan publikasinya lalu dihapus Admin. Kursus yang sudah punya peserta mungkin tidak bisa dihapus dan akan dicatat.

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 15,0 menit (run penuh, `--workers=1`), ditambah 1,0 menit ulang TC16-P |
| **Total Test Cases** | 53 |
| **Browser** | Chromium 159.0.8154.6 |
| **Playwright Version** | 1.65.2 |
| **Node Version** | 22.14.0 |
| **Execution Date** | 2026-12-31 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 43 |
| Fail | 9 |
| Block | 1 |
| **Total Test Case** | **53** |

**Result**: 43/53 Pass (81,1%). Fail 9: tujuh karena 3 bug (unggah PDF panduan, duplikasi, PDF lama 404), dua karena Expected plan diduga keliru (TC05-P, TC41-N). Block 1 (TC27-P). P1: 12 Pass, 4 Fail.

## Tiket / Reference
[#00136F](https://sentric.impstudio.id/ticket/00136F/), [#00131V](https://sentric.impstudio.id/ticket/00131V/), [#00131Z](https://sentric.impstudio.id/ticket/00131Z/), [#0013J1](https://sentric.impstudio.id/ticket/0013J1/), [#0013UT](https://sentric.impstudio.id/ticket/0013UT/), [#0013UN](https://sentric.impstudio.id/ticket/0013UN/), [#0015VS](https://sentric.impstudio.id/ticket/0015VS/), [#0013XK](https://sentric.impstudio.id/ticket/0013XK/), [#00158T](https://sentric.impstudio.id/ticket/00158T/), [#00158Q](https://sentric.impstudio.id/ticket/00158Q/), [#0015SJ](https://sentric.impstudio.id/ticket/0015SJ/), [#0015U5](https://sentric.impstudio.id/ticket/0015U5/), [#00159U](https://sentric.impstudio.id/ticket/00159U/), [#001380](https://sentric.impstudio.id/ticket/001380/), [#0013K7](https://sentric.impstudio.id/ticket/0013K7/), [#0013K4](https://sentric.impstudio.id/ticket/0013K4/), [#0013XO](https://sentric.impstudio.id/ticket/0013XO/), [#0013XL](https://sentric.impstudio.id/ticket/0013XL/), [#00143U](https://sentric.impstudio.id/ticket/00143U/), [#0015WU](https://sentric.impstudio.id/ticket/0015WU/), [#0015TP](https://sentric.impstudio.id/ticket/0015TP/), [#0014EI](https://sentric.impstudio.id/ticket/0014EI/), [#0014FE](https://sentric.impstudio.id/ticket/0014FE/), [#0014FI](https://sentric.impstudio.id/ticket/0014FI/), [#0014FJ](https://sentric.impstudio.id/ticket/0014FJ/), [#0014JV](https://sentric.impstudio.id/ticket/0014JV/)

## Tracker
Change Request

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC01-P | Daftar kursus Admin | Kolom, filter, dan pagination Semua Kursus | Hanya membaca | 1. Login Admin<br>2. Buka /moderation/all-courses/<br>3. Cari judul kursus yang ada, filter Status Draft lalu Dipublikasikan<br>4. Pindah ke halaman 2 | Kolom Kursus, Dibuat Oleh, Moda, Kategori (Moda di kiri Kategori), Sasaran, Jenjang Pendidikan, Status, Aktif, Selesai, SIAGA, Tanggal, Aksi tampil; kolom pembuat berlabel "Dibuat Oleh"; tidak ada field "Cari Kursus Apa Saja" di bagian atas; pencarian dan filter menyaring baris; pagination memuat 20 baris per halaman | Hasilnya sama | 3.2s | Positive | Pass | P2 | Flow 4, Flow 6, Flow 16, Flow 17 |
| TC02-P | Daftar kursus Fasilitator | Kursus Saya hanya berisi kursus milik sendiri | Akses data: pemilik saja | 1. Login Fasilitator<br>2. Buka /fasilitator/courses/<br>3. Bandingkan dengan kolom Dibuat Oleh di daftar Admin | Kolom Kursus, Sasaran, Status, Aktif, Peserta, Rating, Aksi tampil; semua baris milik akun fasilitator, tidak ada kursus Admin atau fasilitator lain; aksi Edit, Konten, Duplikasi tersedia | Hasilnya sama | 10.3s | Positive | Pass | P1 | Flow 22 |
| TC03-P | Form Tambah Kursus Admin | Field dan opsi form sesuai tiket | Hanya membaca | 1. Login Admin<br>2. Buka form Tambah Kursus<br>3. Periksa judul halaman, label, dan opsi tiap dropdown | Judul halaman "Tambah Kursus"; Moda berisi Daring, Luring, Semua; Kelompok Jenjang berisi PAUD, DASMEN, DIKSUS, Semua (tidak ada label Level); Sasaran, Calon Instruktur, Jenjang Pendidikan, Cakupan Wilayah, Instruktur Pengajar tampil; opsi Kategori berjenis menampilkan akhiran jenis; tidak ada field Harga maupun KKM Post Test | Hasilnya sama | 1.4s | Positive | Pass | P2 | Flow 1, Flow 2, Flow 3, Flow 4, Flow 29 |
| TC04-P | Form Buat Kursus Fasilitator | Field dan opsi form sesuai tiket | Hanya membaca | 1. Login Fasilitator<br>2. Buka /fasilitator/courses/create/<br>3. Periksa label dan opsi | Moda, Kelompok Jenjang, Sasaran, Calon Instruktur, Jenjang Pendidikan, Cakupan Wilayah, Instruktur Pengajar, checkbox Aktif, dan Dokumen Panduan tampil; tidak ada field Harga, KKM Post Test, maupun checkbox jenjang DASMEN (0015VS hanya Admin) | Hasilnya sama | 1.3s | Positive | Pass | P2 | Flow 1, Flow 2, Flow 3, Flow 7, Flow 29 |
| TC05-P | Tambah kursus Admin | Semua field terisi tersimpan dan terisi kembali | Jalur utama | 1. Login Admin<br>2. Isi judul unik QA26, Moda Luring, Kelompok Jenjang DIKSUS, 2 Sasaran, Calon Instruktur Provinsi, 2 Jenjang Pendidikan, Cakupan Wilayah Provinsi, Instruktur Pengajar Nasional<br>3. Simpan<br>4. Buka daftar lalu Edit | Tidak ada error 500; kursus muncul di daftar berstatus Draft dengan Moda Luring, Sasaran, dan Jenjang Pendidikan sesuai; semua nilai terisi kembali di form Edit; detail menampilkan Kelompok Jenjang DIKSUS | Semua nilai tersimpan dan terisi kembali tanpa error 500, tetapi kursus baru berstatus Dipublikasikan (Nonaktif), bukan Draft | 4.9s; Expected plan diduga keliru (tidak ada tiket yang meminta status Draft); menunggu keputusan | Positive | Fail | P1 | Flow 4, Flow 5, Flow 6, Flow 7, Flow 10 |
| TC06-P | Tambah kursus Fasilitator | Kursus langsung dapat dipakai tanpa review Admin | Jalur utama | 1. Login Fasilitator<br>2. Buat kursus QA26 dengan semua field utama terisi<br>3. Simpan, buka Edit<br>4. Login Admin, cari kursus itu | Tersimpan tanpa error 500; status Dipublikasikan tanpa tahap pengajuan atau persetujuan; nilai terisi kembali saat Edit; di daftar Admin tidak ada tombol setujui/tolak dan Dibuat Oleh = fasilitator | Hasilnya sama | 5.5s | Positive | Pass | P1 | Flow 5, Flow 6, Flow 7, Flow 10, Flow 12 |
| TC07-P | Jenjang di bawah DASMEN | Pilih jenjang DASMEN lalu pindah kelompok | Admin saja | 1. Login Admin<br>2. Buat/Edit kursus QA26, pilih DASMEN, centang SD dan SMP, simpan, buka ulang<br>3. Ganti Kelompok Jenjang ke PAUD, simpan<br>4. Kembalikan ke DASMEN | Saat DASMEN muncul checkbox SD, SMP, SMA, SMK dan SD+SMP tetap tercentang setelah dibuka ulang; saat PAUD checkbox tersembunyi; setelah kembali ke DASMEN tidak ada jenjang yang tercentang | Hasilnya sama | 6.0s | Positive | Pass | P2 | Flow 8 |
| TC08-P | Edit kursus Admin | Ubah dan kosongkan nilai opsional | Regresi edit | 1. Login Admin<br>2. Edit kursus QA26: ganti judul, Moda Semua, kosongkan Calon Instruktur dan Sasaran<br>3. Simpan, buka ulang<br>4. Buka Detail kursus | Perubahan tersimpan; Calon Instruktur dan Sasaran kosong; Harga di halaman Detail tidak berubah (Gratis) | Hasilnya sama | 5.9s | Positive | Pass | P2 | Flow 1, Flow 2, Flow 10 |
| TC09-P | Aksi Sasaran | Ubah dari halaman Atur Sasaran & Cakupan Wilayah | Admin | 1. Login Admin<br>2. Klik aksi Sasaran pada kursus QA26<br>3. Ubah Sasaran, Calon Instruktur, Jenjang Pendidikan, Cakupan Wilayah, Instruktur Pengajar lalu simpan<br>4. Buka form Edit | Pesan sukses; nilai baru tampil di halaman Sasaran, form Edit, dan kolom daftar; field lain (judul, Moda) tidak berubah | Hasilnya sama | 5.5s | Positive | Pass | P2 | Flow 6, Flow 10, Flow 29 |
| TC10-P | Toggle Aktif | Aktif/Nonaktif mengatur tampil di landing page | Landing page dicek tanpa login | 1. Login Fasilitator<br>2. Buat kursus QA26 Aktif, cek landing page dan URL detail sebagai pengunjung<br>3. Matikan toggle Aktif di Kursus Saya, cek lagi<br>4. Nyalakan kembali | Saat Aktif kursus tampil di landing page dan detail bisa dibuka; saat Nonaktif hilang dari daftar dan URL detail tidak dapat diakses; perubahan berlaku tanpa menyimpan ulang form | Hasilnya sama | 6.7s; Memakai kursus tetap QA26 F-E toggle, bukan kursus baru | Positive | Pass | P1 | Flow 13 |
| TC11-P | Kirim ke SIAGA saat diaktifkan | Status SIAGA berubah tanpa buka form Edit | Bug 0015TP; mengirim data ke SIAGA staging | 1. Login Fasilitator<br>2. Buat kursus QA26 tanpa Aktif, lalu nyalakan toggle di daftar<br>3. Login Admin, lihat kolom SIAGA dan /moderation/log-siaga/ | Tanpa menyimpan ulang lewat Edit, log SIAGA mencatat pengiriman kursus tersebut dan kolom SIAGA menampilkan status terkirim/tampil | Hasilnya sama | 4.7s; Memakai kursus tetap QA26 F-E toggle, bukan kursus baru | Positive | Pass | P1 | Flow 14 |
| TC12-P | Dokumen Panduan Admin | Tambah, ganti, dan hapus PDF serta video | Jalur utama | 1. Login Admin<br>2. Edit kursus QA26, klik + Tambah Dokumen Panduan: 1 PDF < 5MB dan 1 URL YouTube, isi Informasi Dokumen Panduan<br>3. Simpan, buka ulang<br>4. Ganti PDF, hapus video, simpan, buka ulang | Kedua dokumen dan informasi tampil kembali; setelah diubah hanya PDF baru yang tersisa dan informasi tetap | Simpan form dengan PDF + video menghasilkan Server Error (500); dokumen tidak tersimpan | 4.8s; Bug #10 | Positive | Fail | P1 | Flow 18 |
| TC13-P | Dokumen Panduan Fasilitator | Tambah saat membuat kursus | Form tambah | 1. Login Fasilitator<br>2. Buat kursus QA26 dengan 1 PDF, 1 video, dan informasi<br>3. Simpan, buka Edit | Dokumen dan informasi tersimpan dan tampil di form Edit | Buat kursus Fasilitator dengan PDF + video menghasilkan Server Error (500); kursus tidak dibuat | 3.9s; Bug #10 | Positive | Fail | P2 | Flow 18 |
| TC14-P | Popup panduan di halaman kursus | Popup, Lihat, dan Unduh PDF | Dicek sebagai peserta | 1. Login peserta<br>2. Buka /courses/<slug>/ kursus QA26 berpanduan<br>3. Klik Unduh PDF dan link video<br>4. Buka kursus tanpa panduan dan tanpa informasi | Popup langsung muncul berisi informasi, PDF, dan link YouTube; Unduh mengunduh file lewat /courses/<slug>/panduan/<id>/?download=1 dengan Content-Disposition attachment dan nosniff; kursus tanpa isi tidak memunculkan popup | Popup, informasi, dan link YouTube tampil, dan kursus tanpa panduan tidak memunculkan popup. Lihat dan Unduh PDF mengembalikan 404 | 8.1s; Bug #12; PDF dicek pada kursus lama "Kursus buat panduan" karena PDF baru tidak bisa diunggah | Positive | Fail | P1 | Flow 19, Flow 20 |
| TC15-P | Kelanjutan Program Dari (Admin) | Pilih, simpan, dan kosongkan induk | Opsi milik pemilik kursus | 1. Login Admin<br>2. Buat kursus QA26 B dengan induk QA26 A<br>3. Buka ulang Edit<br>4. Pilih "Tidak ada (kursus awal)", simpan | Nilai tersimpan dan terisi kembali; dapat dikosongkan dan tetap tersimpan | Hasilnya sama | 7.9s | Positive | Pass | P2 | Flow 23, AC-12, AC-13, AC-14, AC-34, AC-44, AC-45, AC-47 |
| TC16-P | Kelanjutan Program Dari (Fasilitator) | Opsi induk terbatas milik sendiri | Pencarian dropdown | 1. Login Fasilitator<br>2. Edit kursus QA26 B<br>3. Buka dropdown, cari judul induk<br>4. Pilih dan simpan | Opsi hanya kursus milik fasilitator, tanpa kursus itu sendiri dan turunannya, dengan badge Draft/Nonaktif; pencarian menyaring opsi; nilai tersimpan | Hasilnya sama | 8.6s; Diulang sekali setelah locator test diperbaiki | Positive | Pass | P2 | Flow 23, Flow 24, AC-12, AC-13, AC-32, AC-33, AC-35 |
| TC17-P | Modal Riwayat Program | Urutan rantai dan cabang | Rangkaian A → B → C dan cabang B2 | 1. Login Fasilitator<br>2. Di form Edit kursus B klik Riwayat<br>3. Tutup lewat tombol Tutup, ×, Escape, klik di luar<br>4. Di form Tambah pilih induk C lalu klik Riwayat | Modal menampilkan A, B, C lalu cabang B2 dengan "Kursus ini" ditandai; menutup modal tidak mengubah isian form; mode tambah menampilkan "Kursus baru (belum disimpan)" di bawah induk; kursus tanpa rangkaian menampilkan "Belum ada riwayat program." | Hasilnya sama | 9.2s | Positive | Pass | P2 | Flow 23, AC-16, AC-17, AC-18, AC-19, AC-39, AC-40, AC-41, AC-42 |
| TC18-P | Panel Rangkaian Program | Panel baca-saja di Detail dan Kelola Konten | Tampilan | 1. Login Admin<br>2. Buka Detail dan Konten kursus B<br>3. Login Fasilitator, buka Konten kursus B<br>4. Buka kursus tanpa rangkaian | Panel "Rangkaian Program" menampilkan pohon yang sama dengan "Kursus ini" ditandai; tidak tampil pada kursus tanpa induk maupun lanjutan | Hasilnya sama | 7.8s | Positive | Pass | P3 | Flow 25, AC-52, AC-53, AC-54 |
| TC19-P | Admin mengedit rangkaian kursus Fasilitator | Opsi induk mengikuti pemilik | Bukan milik admin | 1. Login Admin<br>2. Edit kursus milik fasilitator<br>3. Buka dropdown Kelanjutan Program Dari dan Riwayat | Opsi berisi kursus milik fasilitator tersebut, bukan milik admin; Riwayat dapat dibuka | Hasilnya sama | 5.6s | Positive | Pass | P2 | Flow 24, AC-46, AC-49 |
| TC20-P | Kursus dihibahkan lewat Atur Kelas | Relasi program tetap setelah pemilik diganti | Data uji khusus QA26 | 1. Login Admin<br>2. Atur Kelas kursus QA26 B, ganti fasilitator pemilik<br>3. Edit kursus sebagai pemilik baru/Admin, simpan tanpa mengubah induk | Induk lama tetap terpilih dan tidak hilang setelah disimpan; urutan Riwayat tidak berubah | Hasilnya sama | 8.4s; Memakai QA26 F-B, pemilik dipindah ke Ubay lalu dikembalikan | Positive | Pass | P3 | Flow 24, AC-50, AC-51 |
| TC21-P | Duplikasi oleh Admin | Konfirmasi dan atribut hasil duplikasi | Kursus milik siapa pun | 1. Login Admin<br>2. Klik Duplikasi pada kursus milik fasilitator yang Dipublikasikan<br>3. Konfirmasi dialog<br>4. Buka Edit hasil duplikasi | Tombol Duplikasi ada setelah Konten; dialog konfirmasi tampil; redirect dengan pesan sukses; judul berakhiran "(Duplikasi)", status Draft, Nonaktif, Dibuat Oleh admin, Kelanjutan Program Dari kosong; metadata, sasaran, wilayah, jenjang, instruktur pengajar, dan panduan sama dengan sumber | Hasilnya sama | 2.8s | Positive | Pass | P1 | Flow 21, AC-1, AC-2, AC-3, AC-8 |
| TC22-P | Duplikasi oleh Fasilitator | Duplikasi kursus sendiri | Jalur utama | 1. Login Fasilitator<br>2. Klik Duplikasi pada kursus sendiri dan konfirmasi | Muncul salinan berakhiran "(Duplikasi)" berstatus Draft Nonaktif milik fasilitator; kursus sumber tidak berubah; pesan sukses tampil | Hasilnya sama | 2.9s | Positive | Pass | P2 | Flow 22, AC-1, AC-8 |
| TC23-P | Kurikulum ikut tersalin | Konten lengkap tersalin tanpa data peserta | Sumber berisi kuis dan peserta | 1. Login Admin<br>2. Duplikasi kursus berisi bagian, materi, pelajaran, sub pelajaran, kuis, penugasan, dan peserta<br>3. Bandingkan halaman Konten sumber dan salinan<br>4. Cek jumlah peserta salinan | Struktur 4 level, pengaturan kuis, paket aktif, soal dan pilihan sama dengan sumber; salinan memiliki 0 peserta dan tanpa attempt/progres; sumber tidak berubah | Salinan berisi 23 pelajaran, sumber 14: sembilan pelajaran tambahan Instruktur yang sudah dihapus muncul lagi di salinan | 6.4s; Bug #11 | Positive | Fail | P1 | Flow 21, Flow 22, AC-4, AC-5, AC-6, AC-7 |
| TC24-P | Admin mengelola kursus Fasilitator | Ubah kursus dan konten tanpa mengganti pembuat | Akses lintas pemilik | 1. Login Admin<br>2. Edit kursus QA26 milik fasilitator, ubah deskripsi<br>3. Buka Konten, tambah 1 bagian lalu hapus<br>4. Login Fasilitator, buka kursus | Admin dapat menyimpan; Dibuat Oleh tetap fasilitator; fasilitator melihat perubahan dan tetap bisa mengelola kursusnya | Hasilnya sama | 5.3s | Positive | Pass | P1 | Flow 15 |
| TC25-P | Gerbang tanggal mulai | Tombol Mulai Belajar dan alert jadwal | Peserta terdaftar | 1. Login Admin<br>2. Set Tanggal Mulai kursus QA26 = besok<br>3. Login peserta, daftar kursus, buka detail<br>4. Ubah Tanggal Mulai = hari ini, muat ulang | Sebelum mulai tidak ada tombol Mulai Belajar dan tampil alert "Program ini dapat diakses sesuai tanggal mulai ..." berisi tanggal; pada tanggal mulai tombol tampil dan alert hilang | Hasilnya sama | 6.9s | Positive | Pass | P1 | Flow 26, AC-20, AC-21, AC-23, AC-30 |
| TC26-P | Alert segera ditutup | H-3 sampai tanggal berakhir | Detail dan player | 1. Login Admin<br>2. Set Tanggal Selesai = H+3 dari hari ini<br>3. Login peserta terdaftar, buka detail dan player | Alert "Program ini akan segera ditutup pada ..." tampil di detail dan player; pengunjung yang belum terdaftar tidak melihatnya | Hasilnya sama | 10.9s; Memakai salinan kursus berisi pelajaran (player tanpa pelajaran tidak punya alert) | Positive | Pass | P2 | Flow 27, AC-24, AC-25 |
| TC27-P | Nonaktif otomatis | Kursus lewat tanggal selesai dinonaktifkan task 00:10 WIB | Butuh jeda lewat tengah malam; dijalankan dua tahap | 1. Login Admin<br>2. Set Tanggal Selesai kursus QA26 aktif = kemarin<br>3. Setelah 00:10 WIB berikutnya, buka daftar dan log SIAGA | Kursus berstatus Nonaktif; log SIAGA mencatat unpublish dengan pemicu "Otomatis (tanggal selesai)" | Belum dapat diverifikasi hari ini (butuh task harian 00:10 WIB) | 0.7s; BLOCKED: kursus "QA26 AUTOOFF 2026-12-31" sudah disiapkan; verifikasi setelah 00:10 WIB | Positive | Block | P2 | Flow 28, AC-26, AC-28 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC28-N | Validasi field wajib | Judul, Moda, Kelompok Jenjang kosong | Satu field per percobaan | 1. Login Admin<br>2. Kosongkan satu field wajib, simpan; ulangi untuk tiap field<br>3. Ulangi judul kosong sebagai Fasilitator | Form tidak terkirim, pesan validasi menunjuk field terkait; tidak ada kursus baru | Hasilnya sama | 9.7s | Negative | Pass | P2 | Flow 4 |
| TC29-N | Instruktur Pengajar wajib | Simpan tanpa memilih satu pun | Regresi ringan 00163I (KEP-011) | 1. Login Admin<br>2. Isi form lengkap tanpa Instruktur Pengajar, simpan<br>3. Ulangi di form Fasilitator | Ditolak dengan pesan validasi Instruktur Pengajar; isian lain tidak hilang | Hasilnya sama | 5.9s | Negative | Pass | P2 | Flow 29 |
| TC30-N | DASMEN tanpa jenjang | Tidak mencentang jenjang | Staging menandai Jenjang wajib (*); tiket 0015VS tidak menyebut wajib ⚠️ | 1. Login Admin<br>2. Pilih DASMEN, jangan centang jenjang, simpan | Ditolak dengan pesan validasi pada Jenjang; tidak ada kursus baru | Hasilnya sama | 4.0s | Negative | Pass | P2 | Flow 8 |
| TC31-N | File panduan tidak valid | Bukan PDF dan PDF > 5MB | Satu kelas per percobaan | 1. Login Admin<br>2. Pilih file .docx, coba simpan<br>3. Pilih PDF 6MB, coba simpan | Muncul pesan validasi, tombol simpan tidak meloloskan; tidak ada file tersimpan | Hasilnya sama | 3.7s | Negative | Pass | P2 | Flow 18, Flow 20 |
| TC32-N | URL video bukan YouTube | URL situs lain dan teks bebas | Validasi URL | 1. Login Fasilitator<br>2. Tambah panduan Video: isi https://vimeo.com/1 lalu simpan<br>3. Ulangi dengan teks "abc" | Ditolak dengan pesan URL YouTube tidak valid; tidak tersimpan | Hasilnya sama | 3.9s | Negative | Pass | P2 | Flow 18, Flow 20 |
| TC33-N | Induk milik orang lain atau diri sendiri | Nilai continues_from dimanipulasi | Request langsung | 1. Login Fasilitator<br>2. Di DevTools ganti nilai opsi continues_from menjadi id kursus milik Admin, simpan<br>3. Ulangi dengan id kursus itu sendiri | Ditolak; diri sendiri menampilkan "Kursus tidak dapat menjadi kelanjutan dari dirinya sendiri."; nilai lama tidak berubah | Hasilnya sama | 9.2s | Negative | Pass | P2 | Flow 24, AC-15, AC-36, AC-48 |
| TC34-N | Relasi melingkar | A dijadikan lanjutan turunannya | Request langsung bila opsi disembunyikan | 1. Login Fasilitator<br>2. Rantai A → B → C<br>3. Edit A, paksa induk = C, simpan | Ditolak dengan pesan "Relasi melingkar: ..."; rangkaian tidak berubah | Hasilnya sama | 7.0s | Negative | Pass | P2 | Flow 24, AC-15, AC-37, AC-48 |
| TC35-N | Form edit usang | Simpan setelah diubah sesi lain | Bug 00159U | 1. Login Admin<br>2. Buka form Edit kursus QA26 (tab 1) dengan Calon Instruktur Nasional<br>3. Di tab 2 buka Sasaran, ubah menjadi Provinsi, simpan<br>4. Simpan tab 1<br>5. Muat ulang, ubah, simpan normal | Tab 1 ditolak dengan pesan konflik dan instruksi memuat ulang; Calon Instruktur tetap Provinsi; setelah muat ulang simpan normal berhasil | Hasilnya sama | 8.2s | Negative | Pass | P1 | Flow 11, AC-55, AC-56, AC-57, AC-58 |
| TC36-N | Fasilitator akses kursus orang lain | Edit, copy, dan riwayat milik Admin | IDOR | 1. Login Fasilitator<br>2. GET /fasilitator/courses/<id-admin>/edit/<br>3. POST .../copy/ untuk id tersebut<br>4. GET .../hx/riwayat-program/ untuk id tersebut | Ketiganya 404; tidak ada salinan maupun perubahan | Hasilnya sama | 2.5s | Negative | Pass | P1 | Flow 22, Flow 24, AC-10, AC-43 |
| TC37-N | Fasilitator akses rute Admin | Daftar, edit, sasaran, dan duplikasi moderation | RBAC | 1. Login Fasilitator<br>2. GET /moderation/all-courses/ dan .../<id>/edit/, .../<id>/sasaran/<br>3. POST /moderation/all-courses/<id>/copy/ | Ditolak (403 atau redirect); tidak ada data tampil atau berubah | Hasilnya sama | 1.9s | Negative | Pass | P1 | Flow 21, AC-10 |
| TC38-N | Peserta dan pengunjung ditolak | Form, copy, dan riwayat | RBAC | 1. Login peserta, akses form tambah Admin dan Fasilitator, copy, dan riwayat<br>2. Ulangi tanpa login | Peserta mendapat 403; pengunjung diarahkan ke login; tidak ada salinan | Hasilnya sama | 2.4s | Negative | Pass | P1 | Flow 21, Flow 24, AC-10, AC-43 |
| TC39-N | GET pada endpoint duplikasi | Hanya POST | Metode salah | 1. Login Admin<br>2. Buka URL .../<id>/copy/ langsung | 405 Method Not Allowed; tidak ada salinan | Hasilnya sama | 0.8s | Negative | Pass | P3 | Flow 21, AC-10 |
| TC40-N | Akses player sebelum mulai | URL langsung player, pelajaran, kuis | Gerbang server | 1. Login peserta terdaftar pada kursus yang belum mulai<br>2. Buka /learn/<slug>/ dan URL pelajaran/kuis langsung | Dialihkan ke halaman detail; konten dan soal tidak tampil | Hasilnya sama | 12.2s; Memakai salinan kursus berisi pelajaran dan kuis | Negative | Pass | P1 | Flow 26, AC-22 |
| TC41-N | Input berbahaya | XSS dan SQL di judul, informasi panduan, pencarian | Validasi input | 1. Login Admin<br>2. Simpan kursus berjudul QA26 <script>alert(1)</script> dan informasi <img src=x onerror=alert(1)><br>3. Cari daftar dengan ' OR '1'='1<br>4. Buka daftar, detail, dan popup | Teks tampil literal tanpa alert; pencarian hanya mencocokkan teks; tidak ada error 500 atau pesan SQL | Judul berisi <script> ditolak form (hanya huruf, angka, spasi, dan tanda baca umum). Informasi panduan tampil literal, pencarian aman, tidak ada alert maupun error 500 | 4.8s; Expected plan diduga keliru untuk bagian judul; menunggu keputusan | Negative | Fail | P2 | Flow 4, Flow 18 |
| TC42-N | Batal duplikasi | Menutup dialog konfirmasi | Tanpa efek | 1. Login Fasilitator<br>2. Klik Duplikasi lalu Batal | Tidak ada request POST dan tidak ada kursus baru | Hasilnya sama | 5.0s | Negative | Pass | P3 | Flow 21, AC-2 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC43-E | Batas panjang judul | 200 dan 201 karakter | Tiket 0015WU menyebut maksimal 200 | 1. Login Admin<br>2. Simpan judul 200 karakter<br>3. Coba 201 karakter | 200 tersimpan utuh; 201 dibatasi atau ditolak dengan pesan validasi, bukan error 500 | Hasilnya sama | 3.4s | Edge Case | Pass | P2 | Flow 4 |
| TC44-E | Duplikasi judul 200 karakter | Akhiran tidak melewati batas | Lanjutan judulPanjang | 1. Login Admin<br>2. Duplikasi kursus berjudul 200 karakter | Berhasil; judul salinan maksimal 200 karakter dan tetap berakhiran "(Duplikasi)" | Hasilnya sama | 2.8s | Edge Case | Pass | P2 | Flow 21, AC-8 |
| TC45-E | JP dan Kuota ekstrem | Negatif, desimal, sangat besar | Error guessing pada field angka | 1. Login Admin<br>2. Isi Beban JP dan Kuota dengan -1, 1.5, 99999999999 satu per satu, simpan<br>3. Ulangi di form Fasilitator | Ditolak dengan pesan validasi atau disimpan sesuai aturan field; tidak ada error 500 | Hasilnya sama | 13.9s | Edge Case | Pass | P2 | Flow 5 |
| TC46-E | Batas ukuran PDF | Tepat 5MB dan 5MB+1 byte | BVA | 1. Login Admin<br>2. Unggah PDF tepat 5MB<br>3. Unggah PDF 5MB+1 byte | Tepat 5MB diterima; lebih 1 byte ditolak | PDF 5MB+1 byte ditolak, tetapi PDF tepat 5MB menghasilkan Server Error (500) | 6.0s; Bug #10 | Edge Case | Fail | P3 | Flow 18 |
| TC47-E | Beberapa baris panduan | Status tombol simpan mengikuti seluruh baris | Bug 0015U5 | 1. Login Admin<br>2. Baris 1 PDF > 5MB, baris 2 PDF valid<br>3. Hapus baris 1 | Tombol simpan tetap terkunci selama baris 1 bermasalah walau baris 2 valid; aktif setelah baris 1 dihapus | Hasilnya sama | 2.7s | Edge Case | Pass | P2 | Flow 20 |
| TC48-E | Input tersembunyi tidak memblokir | Ganti tipe atau hapus baris berisi teks invalid | Bug 0015U5 | 1. Login Fasilitator<br>2. Baris Video isi "abc", ganti tipe ke PDF dan pilih file valid, simpan<br>3. Ulangi dengan menghapus baris tersebut | Form berhasil tersimpan; tidak ada kegagalan diam-diam | Menghapus baris berisi teks invalid berhasil disimpan; ganti tipe ke PDF lalu simpan menghasilkan Server Error (500) | 4.5s; Bug #10 | Edge Case | Fail | P2 | Flow 20 |
| TC49-E | PDF bersama setelah duplikasi | Hapus PDF di sumber | Perlindungan media_in_use | 1. Login Admin<br>2. Duplikasi kursus berpanduan PDF<br>3. Di sumber hapus PDF, simpan<br>4. Unduh PDF dari salinan | PDF di salinan tetap dapat diunduh | Prasyarat gagal: unggah PDF panduan menghasilkan Server Error (500) | 4.2s; Bug #10 | Edge Case | Fail | P2 | Flow 20, Flow 21, AC-9 |
| TC50-E | Kursus tanpa tanggal dan H-4 | Batas luar aturan jadwal | BVA jadwal | 1. Peserta terdaftar buka kursus tanpa tanggal<br>2. Set Tanggal Selesai = H+4, buka lagi<br>3. Set = hari ini | Tanpa tanggal dan H-4 tidak ada alert jadwal; hari ini alert penutupan tampil dan kursus masih Aktif | Hasilnya sama | 11.2s; Hari ini diuji pada kursus kedua: tanggal selesai tidak bisa dimajukan setelah kelas berjalan | Edge Case | Pass | P3 | Flow 26, Flow 27, AC-24, AC-26, AC-29 |
| TC51-E | Daftar sebelum tanggal mulai | Pengunjung belum terdaftar | Kursus gratis | 1. Login peserta belum terdaftar, buka kursus yang belum mulai<br>2. Klik tombol daftar (Mulai Belajar) | Tombol daftar tampil, pendaftaran berhasil, peserta kembali ke halaman detail dengan alert belum dimulai; tidak masuk player | Hasilnya sama | 3.8s | Edge Case | Pass | P2 | Flow 26, AC-25 |
| TC52-E | Jenjang DASMEN nonaktif di Master | Checkbox mengikuti Master Jenjang | Mengubah master bersama; wajib dipulihkan | 1. Login Admin<br>2. Nonaktifkan 1 jenjang DASMEN yang tidak dipakai di Data Master Jenjang<br>3. Buka form kursus, pilih DASMEN<br>4. Aktifkan kembali | Jenjang nonaktif tidak muncul; setelah diaktifkan muncul lagi | Hasilnya sama | 3.0s | Edge Case | Pass | P3 | Flow 9 |
| TC53-E | Tanggal Selesai sebelum Mulai | Urutan tanggal tidak logis | Tanpa acuan tertulis (error guessing) | 1. Login Admin<br>2. Set Mulai besok dan Selesai kemarin, simpan | Ditolak dengan pesan validasi; tidak tersimpan | Hasilnya sama | 2.6s | Edge Case | Pass | P3 | - |

---

## Test Coverage Analysis

**Prioritas**: P1 16 · P2 29 · P3 8 (rubrik risk-based-prioritization) — P1: TC02-P, TC05-P, TC06-P, TC10-P, TC11-P, TC12-P, TC14-P, TC21-P, TC23-P, TC24-P, TC25-P, TC35-N, TC36-N, TC37-N, TC38-N, TC40-N

### Functional Coverage
✅ **Daftar dan form** - kolom, field, validasi, simpan dan terisi kembali untuk dua role
✅ **Pengelolaan** - Aktif/SIAGA, panduan, rangkaian program, duplikasi, jadwal

### Technical Coverage
✅ **Hak akses** - IDOR, rute lintas role, metode HTTP
✅ **Ketahanan input** - batas panjang/ukuran, input berbahaya, konflik simpan

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (25 total)

TC12-P dan TC13-P tidak punya screenshot karena gagal sebelum titik pengambilan gambar. Screenshot, video (`videos/<TC-ID>.webm`), dan trace Fail (`traces/<TC-ID>.zip`) tersimpan lokal dan di-gitignore.

#### TC01-P — Kolom, filter, dan pagination Semua Kursus

**Expected Result**: Kolom Kursus, Dibuat Oleh, Moda, Kategori (Moda di kiri Kategori), Sasaran, Jenjang Pendidikan, Status, Aktif, Selesai, SIAGA, Tanggal, Aksi tampil; kolom pembuat berlabel "Dibuat Oleh"; tidak ada field "Cari Kursus Apa Saja" di bagian atas; pencarian dan filter menyaring baris; pagination memuat 20 baris per halaman

![daftar](./screenshots/positive-01-daftar.png)
_daftar_

#### TC02-P — Kursus Saya hanya berisi kursus milik sendiri

**Expected Result**: Kolom Kursus, Sasaran, Status, Aktif, Peserta, Rating, Aksi tampil; semua baris milik akun fasilitator, tidak ada kursus Admin atau fasilitator lain; aksi Edit, Konten, Duplikasi tersedia

![kursus-saya](./screenshots/positive-02-kursus-saya.png)
_kursus saya_

#### TC03-P — Field dan opsi form sesuai tiket

**Expected Result**: Judul halaman "Tambah Kursus"; Moda berisi Daring, Luring, Semua; Kelompok Jenjang berisi PAUD, DASMEN, DIKSUS, Semua (tidak ada label Level); Sasaran, Calon Instruktur, Jenjang Pendidikan, Cakupan Wilayah, Instruktur Pengajar tampil; opsi Kategori berjenis menampilkan akhiran jenis; tidak ada field Harga maupun KKM Post Test

![form-admin](./screenshots/positive-03-form-admin.png)
_form admin_

#### TC04-P — Field dan opsi form sesuai tiket

**Expected Result**: Moda, Kelompok Jenjang, Sasaran, Calon Instruktur, Jenjang Pendidikan, Cakupan Wilayah, Instruktur Pengajar, checkbox Aktif, dan Dokumen Panduan tampil; tidak ada field Harga, KKM Post Test, maupun checkbox jenjang DASMEN (0015VS hanya Admin)

![form-fasilitator](./screenshots/positive-04-form-fasilitator.png)
_form fasilitator_

#### TC05-P — Semua field terisi tersimpan dan terisi kembali

**Expected Result**: Tidak ada error 500; kursus muncul di daftar berstatus Draft dengan Moda Luring, Sasaran, dan Jenjang Pendidikan sesuai; semua nilai terisi kembali di form Edit; detail menampilkan Kelompok Jenjang DIKSUS

![baris-kursus](./screenshots/positive-05-baris-kursus.png)
_baris kursus_

#### TC06-P — Kursus langsung dapat dipakai tanpa review Admin

**Expected Result**: Tersimpan tanpa error 500; status Dipublikasikan tanpa tahap pengajuan atau persetujuan; nilai terisi kembali saat Edit; di daftar Admin tidak ada tombol setujui/tolak dan Dibuat Oleh = fasilitator

![kursus-fasilitator-di-admin](./screenshots/positive-06-kursus-fasilitator-di-admin.png)
_kursus fasilitator di admin_

#### TC07-P — Pilih jenjang DASMEN lalu pindah kelompok

**Expected Result**: Saat DASMEN muncul checkbox SD, SMP, SMA, SMK dan SD+SMP tetap tercentang setelah dibuka ulang; saat PAUD checkbox tersembunyi; setelah kembali ke DASMEN tidak ada jenjang yang tercentang

![jenjang-dasmen](./screenshots/positive-07-jenjang-dasmen.png)
_jenjang dasmen_

#### TC08-P — Ubah dan kosongkan nilai opsional

**Expected Result**: Perubahan tersimpan; Calon Instruktur dan Sasaran kosong; Harga di halaman Detail tidak berubah (Gratis)

![detail-setelah-edit](./screenshots/positive-08-detail-setelah-edit.png)
_detail setelah edit_

#### TC09-P — Ubah dari halaman Atur Sasaran & Cakupan Wilayah

**Expected Result**: Pesan sukses; nilai baru tampil di halaman Sasaran, form Edit, dan kolom daftar; field lain (judul, Moda) tidak berubah

![sasaran-tersimpan](./screenshots/positive-09-sasaran-tersimpan.png)
_sasaran tersimpan_

#### TC10-P — Aktif/Nonaktif mengatur tampil di landing page

**Expected Result**: Saat Aktif kursus tampil di landing page dan detail bisa dibuka; saat Nonaktif hilang dari daftar dan URL detail tidak dapat diakses; perubahan berlaku tanpa menyimpan ulang form

![katalog-aktif](./screenshots/positive-10-katalog-aktif.png)
_katalog aktif_

#### TC11-P — Status SIAGA berubah tanpa buka form Edit

**Expected Result**: Tanpa menyimpan ulang lewat Edit, log SIAGA mencatat pengiriman kursus tersebut dan kolom SIAGA menampilkan status terkirim/tampil

![log-siaga](./screenshots/positive-11-log-siaga.png)
_log siaga_

#### TC14-P — Popup, Lihat, dan Unduh PDF

**Expected Result**: Popup langsung muncul berisi informasi, PDF, dan link YouTube; Unduh mengunduh file lewat /courses/<slug>/panduan/<id>/?download=1 dengan Content-Disposition attachment dan nosniff; kursus tanpa isi tidak memunculkan popup

![popup-panduan](./screenshots/positive-14-popup-panduan.png)
_popup panduan_

#### TC15-P — Pilih, simpan, dan kosongkan induk

**Expected Result**: Nilai tersimpan dan terisi kembali; dapat dikosongkan dan tetap tersimpan

![kelanjutan-program](./screenshots/positive-15-kelanjutan-program.png)
_kelanjutan program_

#### TC16-P — Opsi induk terbatas milik sendiri

**Expected Result**: Opsi hanya kursus milik fasilitator, tanpa kursus itu sendiri dan turunannya, dengan badge Draft/Nonaktif; pencarian menyaring opsi; nilai tersimpan

![opsi-induk-fasilitator](./screenshots/positive-16-opsi-induk-fasilitator.png)
_opsi induk fasilitator_

#### TC17-P — Urutan rantai dan cabang

**Expected Result**: Modal menampilkan A, B, C lalu cabang B2 dengan "Kursus ini" ditandai; menutup modal tidak mengubah isian form; mode tambah menampilkan "Kursus baru (belum disimpan)" di bawah induk; kursus tanpa rangkaian menampilkan "Belum ada riwayat program."

![riwayat-program](./screenshots/positive-17-riwayat-program.png)
_riwayat program_

#### TC18-P — Panel baca-saja di Detail dan Kelola Konten

**Expected Result**: Panel "Rangkaian Program" menampilkan pohon yang sama dengan "Kursus ini" ditandai; tidak tampil pada kursus tanpa induk maupun lanjutan

![panel-rangkaian](./screenshots/positive-18-panel-rangkaian.png)
_panel rangkaian_

#### TC19-P — Opsi induk mengikuti pemilik

**Expected Result**: Opsi berisi kursus milik fasilitator tersebut, bukan milik admin; Riwayat dapat dibuka

![admin-rangkaian-fasilitator](./screenshots/positive-19-admin-rangkaian-fasilitator.png)
_admin rangkaian fasilitator_

#### TC20-P — Relasi program tetap setelah pemilik diganti

**Expected Result**: Induk lama tetap terpilih dan tidak hilang setelah disimpan; urutan Riwayat tidak berubah

![setelah-hibah](./screenshots/positive-20-setelah-hibah.png)
_setelah hibah_

#### TC21-P — Konfirmasi dan atribut hasil duplikasi

**Expected Result**: Tombol Duplikasi ada setelah Konten; dialog konfirmasi tampil; redirect dengan pesan sukses; judul berakhiran "(Duplikasi)", status Draft, Nonaktif, Dibuat Oleh admin, Kelanjutan Program Dari kosong; metadata, sasaran, wilayah, jenjang, instruktur pengajar, dan panduan sama dengan sumber

![hasil-duplikasi](./screenshots/positive-21-hasil-duplikasi.png)
_hasil duplikasi_

#### TC22-P — Duplikasi kursus sendiri

**Expected Result**: Muncul salinan berakhiran "(Duplikasi)" berstatus Draft Nonaktif milik fasilitator; kursus sumber tidak berubah; pesan sukses tampil

![duplikasi-fasilitator](./screenshots/positive-22-duplikasi-fasilitator.png)
_duplikasi fasilitator_

#### TC23-P — Konten lengkap tersalin tanpa data peserta

**Expected Result**: Struktur 4 level, pengaturan kuis, paket aktif, soal dan pilihan sama dengan sumber; salinan memiliki 0 peserta dan tanpa attempt/progres; sumber tidak berubah

![konten-salinan](./screenshots/positive-23-konten-salinan.png)
_konten salinan_

#### TC24-P — Ubah kursus dan konten tanpa mengganti pembuat

**Expected Result**: Admin dapat menyimpan; Dibuat Oleh tetap fasilitator; fasilitator melihat perubahan dan tetap bisa mengelola kursusnya

![admin-tambah-bagian](./screenshots/positive-24-admin-tambah-bagian.png)
_admin tambah bagian_

#### TC25-P — Tombol Mulai Belajar dan alert jadwal

**Expected Result**: Sebelum mulai tidak ada tombol Mulai Belajar dan tampil alert "Program ini dapat diakses sesuai tanggal mulai ..." berisi tanggal; pada tanggal mulai tombol tampil dan alert hilang

![hari-mulai](./screenshots/positive-25-hari-mulai.png)
_hari mulai_

![sebelum-mulai](./screenshots/positive-25-sebelum-mulai.png)
_sebelum mulai_

#### TC26-P — H-3 sampai tanggal berakhir

**Expected Result**: Alert "Program ini akan segera ditutup pada ..." tampil di detail dan player; pengunjung yang belum terdaftar tidak melihatnya

![alert-detail](./screenshots/positive-26-alert-detail.png)
_alert detail_


---

## Test Execution Details

Tanda ▶️ pada TC Fail berarti langkah dijalankan; ❌ menandai titik akhir tempat hasil dibandingkan.

### TC01-P: Kolom, filter, dan pagination Semua Kursus (3.2s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka /moderation/all-courses/
3. ✅ Cari judul kursus yang ada, filter Status Draft lalu Dipublikasikan
4. ✅ Pindah ke halaman 2

### TC02-P: Kursus Saya hanya berisi kursus milik sendiri (10.3s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Buka /fasilitator/courses/
3. ✅ Bandingkan dengan kolom Dibuat Oleh di daftar Admin

### TC03-P: Field dan opsi form sesuai tiket (1.4s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka form Tambah Kursus
3. ✅ Periksa judul halaman, label, dan opsi tiap dropdown

### TC04-P: Field dan opsi form sesuai tiket (1.3s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Buka /fasilitator/courses/create/
3. ✅ Periksa label dan opsi

### TC05-P: Semua field terisi tersimpan dan terisi kembali (4.9s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login Admin
2. ▶️ Isi judul unik QA26, Moda Luring, Kelompok Jenjang DIKSUS, 2 Sasaran, Calon Instruktur Provinsi, 2 Jenjang Pendidikan, Cakupan Wilayah Provinsi, Instruktur Pengajar Nasional
3. ▶️ Simpan
4. ❌ Buka daftar lalu Edit

**Hasil**: Semua nilai tersimpan dan terisi kembali tanpa error 500, tetapi kursus baru berstatus Dipublikasikan (Nonaktif), bukan Draft

### TC06-P: Kursus langsung dapat dipakai tanpa review Admin (5.5s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Buat kursus QA26 dengan semua field utama terisi
3. ✅ Simpan, buka Edit
4. ✅ Login Admin, cari kursus itu

### TC07-P: Pilih jenjang DASMEN lalu pindah kelompok (6.0s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buat/Edit kursus QA26, pilih DASMEN, centang SD dan SMP, simpan, buka ulang
3. ✅ Ganti Kelompok Jenjang ke PAUD, simpan
4. ✅ Kembalikan ke DASMEN

### TC08-P: Ubah dan kosongkan nilai opsional (5.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Edit kursus QA26: ganti judul, Moda Semua, kosongkan Calon Instruktur dan Sasaran
3. ✅ Simpan, buka ulang
4. ✅ Buka Detail kursus

### TC09-P: Ubah dari halaman Atur Sasaran & Cakupan Wilayah (5.5s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Klik aksi Sasaran pada kursus QA26
3. ✅ Ubah Sasaran, Calon Instruktur, Jenjang Pendidikan, Cakupan Wilayah, Instruktur Pengajar lalu simpan
4. ✅ Buka form Edit

### TC10-P: Aktif/Nonaktif mengatur tampil di landing page (6.7s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Buat kursus QA26 Aktif, cek landing page dan URL detail sebagai pengunjung
3. ✅ Matikan toggle Aktif di Kursus Saya, cek lagi
4. ✅ Nyalakan kembali

### TC11-P: Status SIAGA berubah tanpa buka form Edit (4.7s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Buat kursus QA26 tanpa Aktif, lalu nyalakan toggle di daftar
3. ✅ Login Admin, lihat kolom SIAGA dan /moderation/log-siaga/

### TC12-P: Tambah, ganti, dan hapus PDF serta video (4.8s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login Admin
2. ▶️ Edit kursus QA26, klik + Tambah Dokumen Panduan: 1 PDF < 5MB dan 1 URL YouTube, isi Informasi Dokumen Panduan
3. ▶️ Simpan, buka ulang
4. ❌ Ganti PDF, hapus video, simpan, buka ulang

**Hasil**: Simpan form dengan PDF + video menghasilkan Server Error (500); dokumen tidak tersimpan

### TC13-P: Tambah saat membuat kursus (3.9s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login Fasilitator
2. ▶️ Buat kursus QA26 dengan 1 PDF, 1 video, dan informasi
3. ❌ Simpan, buka Edit

**Hasil**: Buat kursus Fasilitator dengan PDF + video menghasilkan Server Error (500); kursus tidak dibuat

### TC14-P: Popup, Lihat, dan Unduh PDF (8.1s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login peserta
2. ▶️ Buka /courses/<slug>/ kursus QA26 berpanduan
3. ▶️ Klik Unduh PDF dan link video
4. ❌ Buka kursus tanpa panduan dan tanpa informasi

**Hasil**: Popup, informasi, dan link YouTube tampil, dan kursus tanpa panduan tidak memunculkan popup. Lihat dan Unduh PDF mengembalikan 404

### TC15-P: Pilih, simpan, dan kosongkan induk (7.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buat kursus QA26 B dengan induk QA26 A
3. ✅ Buka ulang Edit
4. ✅ Pilih "Tidak ada (kursus awal)", simpan

### TC16-P: Opsi induk terbatas milik sendiri (8.6s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Edit kursus QA26 B
3. ✅ Buka dropdown, cari judul induk
4. ✅ Pilih dan simpan

### TC17-P: Urutan rantai dan cabang (9.2s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Di form Edit kursus B klik Riwayat
3. ✅ Tutup lewat tombol Tutup, ×, Escape, klik di luar
4. ✅ Di form Tambah pilih induk C lalu klik Riwayat

### TC18-P: Panel baca-saja di Detail dan Kelola Konten (7.8s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Detail dan Konten kursus B
3. ✅ Login Fasilitator, buka Konten kursus B
4. ✅ Buka kursus tanpa rangkaian

### TC19-P: Opsi induk mengikuti pemilik (5.6s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Edit kursus milik fasilitator
3. ✅ Buka dropdown Kelanjutan Program Dari dan Riwayat

### TC20-P: Relasi program tetap setelah pemilik diganti (8.4s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Atur Kelas kursus QA26 B, ganti fasilitator pemilik
3. ✅ Edit kursus sebagai pemilik baru/Admin, simpan tanpa mengubah induk

### TC21-P: Konfirmasi dan atribut hasil duplikasi (2.8s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Klik Duplikasi pada kursus milik fasilitator yang Dipublikasikan
3. ✅ Konfirmasi dialog
4. ✅ Buka Edit hasil duplikasi

### TC22-P: Duplikasi kursus sendiri (2.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Klik Duplikasi pada kursus sendiri dan konfirmasi

### TC23-P: Konten lengkap tersalin tanpa data peserta (6.4s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login Admin
2. ▶️ Duplikasi kursus berisi bagian, materi, pelajaran, sub pelajaran, kuis, penugasan, dan peserta
3. ▶️ Bandingkan halaman Konten sumber dan salinan
4. ❌ Cek jumlah peserta salinan

**Hasil**: Salinan berisi 23 pelajaran, sumber 14: sembilan pelajaran tambahan Instruktur yang sudah dihapus muncul lagi di salinan

### TC24-P: Ubah kursus dan konten tanpa mengganti pembuat (5.3s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Edit kursus QA26 milik fasilitator, ubah deskripsi
3. ✅ Buka Konten, tambah 1 bagian lalu hapus
4. ✅ Login Fasilitator, buka kursus

### TC25-P: Tombol Mulai Belajar dan alert jadwal (6.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Set Tanggal Mulai kursus QA26 = besok
3. ✅ Login peserta, daftar kursus, buka detail
4. ✅ Ubah Tanggal Mulai = hari ini, muat ulang

### TC26-P: H-3 sampai tanggal berakhir (10.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Set Tanggal Selesai = H+3 dari hari ini
3. ✅ Login peserta terdaftar, buka detail dan player

### TC27-P: Kursus lewat tanggal selesai dinonaktifkan task 00:10 WIB (0.7s) — Block
**Step-by-Step Execution:**
1. ⏸️ Login Admin
2. ⏸️ Set Tanggal Selesai kursus QA26 aktif = kemarin
3. ⏸️ Setelah 00:10 WIB berikutnya, buka daftar dan log SIAGA

**Hasil**: Belum dapat diverifikasi hari ini (butuh task harian 00:10 WIB)

### TC28-N: Judul, Moda, Kelompok Jenjang kosong (9.7s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Kosongkan satu field wajib, simpan; ulangi untuk tiap field
3. ✅ Ulangi judul kosong sebagai Fasilitator

### TC29-N: Simpan tanpa memilih satu pun (5.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Isi form lengkap tanpa Instruktur Pengajar, simpan
3. ✅ Ulangi di form Fasilitator

### TC30-N: Tidak mencentang jenjang (4.0s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Pilih DASMEN, jangan centang jenjang, simpan

### TC31-N: Bukan PDF dan PDF > 5MB (3.7s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Pilih file .docx, coba simpan
3. ✅ Pilih PDF 6MB, coba simpan

### TC32-N: URL situs lain dan teks bebas (3.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Tambah panduan Video: isi https://vimeo.com/1 lalu simpan
3. ✅ Ulangi dengan teks "abc"

### TC33-N: Nilai continues_from dimanipulasi (9.2s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Di DevTools ganti nilai opsi continues_from menjadi id kursus milik Admin, simpan
3. ✅ Ulangi dengan id kursus itu sendiri

### TC34-N: A dijadikan lanjutan turunannya (7.0s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Rantai A → B → C
3. ✅ Edit A, paksa induk = C, simpan

### TC35-N: Simpan setelah diubah sesi lain (8.2s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka form Edit kursus QA26 (tab 1) dengan Calon Instruktur Nasional
3. ✅ Di tab 2 buka Sasaran, ubah menjadi Provinsi, simpan
4. ✅ Simpan tab 1
5. ✅ Muat ulang, ubah, simpan normal

### TC36-N: Edit, copy, dan riwayat milik Admin (2.5s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ GET /fasilitator/courses/<id-admin>/edit/
3. ✅ POST .../copy/ untuk id tersebut
4. ✅ GET .../hx/riwayat-program/ untuk id tersebut

### TC37-N: Daftar, edit, sasaran, dan duplikasi moderation (1.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ GET /moderation/all-courses/ dan .../<id>/edit/, .../<id>/sasaran/
3. ✅ POST /moderation/all-courses/<id>/copy/

### TC38-N: Form, copy, dan riwayat (2.4s) — Pass
**Step-by-Step Execution:**
1. ✅ Login peserta, akses form tambah Admin dan Fasilitator, copy, dan riwayat
2. ✅ Ulangi tanpa login

### TC39-N: Hanya POST (0.8s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka URL .../<id>/copy/ langsung

### TC40-N: URL langsung player, pelajaran, kuis (12.2s) — Pass
**Step-by-Step Execution:**
1. ✅ Login peserta terdaftar pada kursus yang belum mulai
2. ✅ Buka /learn/<slug>/ dan URL pelajaran/kuis langsung

### TC41-N: XSS dan SQL di judul, informasi panduan, pencarian (4.8s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login Admin
2. ▶️ Simpan kursus berjudul QA26 <script>alert(1)</script> dan informasi <img src=x onerror=alert(1)>
3. ▶️ Cari daftar dengan ' OR '1'='1
4. ❌ Buka daftar, detail, dan popup

**Hasil**: Judul berisi <script> ditolak form (hanya huruf, angka, spasi, dan tanda baca umum). Informasi panduan tampil literal, pencarian aman, tidak ada alert maupun error 500

### TC42-N: Menutup dialog konfirmasi (5.0s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Klik Duplikasi lalu Batal

### TC43-E: 200 dan 201 karakter (3.4s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Simpan judul 200 karakter
3. ✅ Coba 201 karakter

### TC44-E: Akhiran tidak melewati batas (2.8s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Duplikasi kursus berjudul 200 karakter

### TC45-E: Negatif, desimal, sangat besar (13.9s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Isi Beban JP dan Kuota dengan -1, 1.5, 99999999999 satu per satu, simpan
3. ✅ Ulangi di form Fasilitator

### TC46-E: Tepat 5MB dan 5MB+1 byte (6.0s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login Admin
2. ▶️ Unggah PDF tepat 5MB
3. ❌ Unggah PDF 5MB+1 byte

**Hasil**: PDF 5MB+1 byte ditolak, tetapi PDF tepat 5MB menghasilkan Server Error (500)

### TC47-E: Status tombol simpan mengikuti seluruh baris (2.7s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Baris 1 PDF > 5MB, baris 2 PDF valid
3. ✅ Hapus baris 1

### TC48-E: Ganti tipe atau hapus baris berisi teks invalid (4.5s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login Fasilitator
2. ▶️ Baris Video isi "abc", ganti tipe ke PDF dan pilih file valid, simpan
3. ❌ Ulangi dengan menghapus baris tersebut

**Hasil**: Menghapus baris berisi teks invalid berhasil disimpan; ganti tipe ke PDF lalu simpan menghasilkan Server Error (500)

### TC49-E: Hapus PDF di sumber (4.2s) — Fail
**Step-by-Step Execution:**
1. ▶️ Login Admin
2. ▶️ Duplikasi kursus berpanduan PDF
3. ▶️ Di sumber hapus PDF, simpan
4. ❌ Unduh PDF dari salinan

**Hasil**: Prasyarat gagal: unggah PDF panduan menghasilkan Server Error (500)

### TC50-E: Batas luar aturan jadwal (11.2s) — Pass
**Step-by-Step Execution:**
1. ✅ Peserta terdaftar buka kursus tanpa tanggal
2. ✅ Set Tanggal Selesai = H+4, buka lagi
3. ✅ Set = hari ini

### TC51-E: Pengunjung belum terdaftar (3.8s) — Pass
**Step-by-Step Execution:**
1. ✅ Login peserta belum terdaftar, buka kursus yang belum mulai
2. ✅ Klik tombol daftar (Mulai Belajar)

### TC52-E: Checkbox mengikuti Master Jenjang (3.0s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Nonaktifkan 1 jenjang DASMEN yang tidak dipakai di Data Master Jenjang
3. ✅ Buka form kursus, pilih DASMEN
4. ✅ Aktifkan kembali

### TC53-E: Urutan tanggal tidak logis (2.6s) — Pass
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Set Mulai besok dan Selesai kemarin, simpan

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium 159.0.8154.6
- **Reporter**: Playwright List + JSON
- **Node Version**: 22.14.0

### Locators Used
- `getByTestId('{admin|fasilitator}-course-form-*')` (getByTestId) - seluruh field form, panduan, Kelanjutan Program Dari, Riwayat
- `getByTestId('course-row-<id>')`, `course-row-btn-copy`, `course-row-link-course-targeting` - daftar Admin
- `getByTestId('courses-fasilitator-courses-btn-copy')`, `getByRole('switch')` - daftar Fasilitator dan toggle Aktif
- `getByTestId('course-modal-guide*')`, `enroll-btn-daftar-gratis` - halaman kursus peserta
- `getByTestId('course-staff-select-fasilitator')` - Atur Kelas
- Kode: `tests/support/flows/kursus-regresi.flows.ts`, `tests/support/helpers/course-regression.ts`

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: 1440x900
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)
- Action timeout: 15000ms

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 81,1% (43/53); 82,7% tanpa TC Block
- **Flakiness**: tidak ada; semua Fail konsisten pada run ulang
- **Retry Required**: perbaikan kode test pada TC16, TC17, TC23, TC26, TC40, TC41, TC50, TC52 (Expected tidak diubah)

### Code Quality
- ✅ TypeScript type safety implemented
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Locator berbasis testid dan role
- ✅ Screenshot documentation (positive only)
- ✅ TC dipisah ke flow file, spec tipis

---

## Recommendations & Findings

### ✅ Strengths
1. Hak akses kuat: akses kursus orang lain 404, rute lintas role dan peserta ditolak, GET pada duplikasi 405.
2. Form usang tidak menimpa perubahan (00159U).
3. Gerbang jadwal, rangkaian program, toggle Aktif, dan pengiriman SIAGA berjalan sesuai tiket.

### 🔍 Observations
1. **Bug #10 (tinggi)** — unggah PDF Dokumen Panduan (0015SJ) menghasilkan Server Error (500), Admin dan Fasilitator, saat tambah maupun edit. Video YouTube dan teks informasi tersimpan normal. TC12, TC13, TC46, TC48, TC49.
2. **Bug #11 (tinggi)** — Duplikasi Kursus (0015WU) ikut menyalin pelajaran yang sudah dihapus. Reproduksi: duplikasi "Kursus DASMEN SD 22 Des 2026 3" (14 pelajaran); salinan berisi 23, termasuk 9 pelajaran "QA0015 tmb" yang sudah dihapus. Bertentangan dengan AC "pelajaran tidak aktif tidak ikut tersalin".
3. **Bug #12 (sedang)** — PDF panduan pada "Kursus buat panduan" mengembalikan 404 untuk Lihat dan Unduh. Penyebab belum diketahui; bisa terkait penyimpanan file yang sama dengan Bug #10.
4. **TC05-P**: kursus buatan Admin langsung Dipublikasikan (Nonaktif). Expected "Draft" tidak punya acuan tiket.
5. **TC41-N**: judul kursus menolak karakter di luar huruf, angka, spasi, dan tanda baca umum, sehingga skenario "tampil literal" tidak bisa terjadi.
6. Tanggal Selesai tidak bisa dimajukan setelah kelas berjalan ("Tanggal selesai hanya boleh diperpanjang setelah kelas dimulai.").
7. Kursus yang sudah punya peserta tidak bisa dibatalkan publikasinya, dan kursus Fasilitator yang sudah Dipublikasikan tidak bisa dihapus lewat UI.
8. **Data tersisa di staging**: kursus QA26 (kursus tetap "QA26 F-*", "QA26 F-tambah *", kursus berpeserta, "QA26 AUTOOFF 2026-12-31" yang masih Aktif) 3 salinan "Kursus DASMEN SD 22 Des 2026 3 (Duplikasi)" dari run awal sudah dihapus (2026-12-31, disetujui Rakib). Kursus QA26 selain AUTOOFF sudah dinonaktifkan. Aktivasi dan penonaktifan mengirim data ke SIAGA staging.
9. **Kejadian saat run**: karena kesalahan kode test, jenjang SMK di Master Jenjang sempat Tidak Aktif sekitar 15 menit (antara run penuh pertama dan pemulihan); sudah diaktifkan kembali dan TC52-E kini Pass.

### 💡 Potential Improvements
1. Perbaiki Bug #10 lalu jalankan ulang TC12, TC13, TC14, TC46, TC48, TC49.
2. Putuskan Expected TC05-P dan TC41-N lewat `/imp.replan`.
3. Jalankan TC27-P setelah 00:10 WIB, lalu nonaktifkan "QA26 AUTOOFF".
4. Konfirmasi PO: Jenjang DASMEN wajib diisi (tidak disebut 0015VS); halaman Detail masih menampilkan Harga dan KKM Post Test.

---

## Conclusion

Dari 53 TC, 43 Pass, 9 Fail, dan 1 Block. Daftar, form, hak akses, rangkaian program, jadwal, dan SIAGA berjalan baik. Dokumen Panduan PDF tidak bisa dipakai sama sekali, dan Duplikasi Kursus memunculkan kembali pelajaran yang sudah dihapus.

### Key Results:
✅ 12 dari 16 TC P1 Pass
❌ P1 Fail: TC05-P (Expected plan), TC12-P, TC14-P, TC23-P

### Quality Assessment:
- **Functionality**: ❌ Ada 2 bug tinggi (unggah PDF, duplikasi)
- **Performance**: ✅ Tidak ada halaman yang lambat secara mencolok (tidak diukur khusus)
- **User Experience**: ⚠️ Unggah PDF berakhir di halaman Server Error dan isian form hilang

**Overall Status**: Belum siap rilis untuk Dokumen Panduan PDF dan Duplikasi Kursus.

---

**Test File Location**: `tests/e2e/0026-regresi-kursus-admin-fasilitator-test.spec.ts`
**Test Report Generated**: 2026-12-31
**QA Engineer**: Rakib
