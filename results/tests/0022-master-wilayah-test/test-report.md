# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-29, version 3)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0022-master-wilayah-test` atau `/imp.plan` ulang.
>
> Revisi: KEP-039 (TC32-E diubah, Bug #8 dicabut) dan TC36-E tidak lagi terblokir. Keduanya sudah dijalankan ulang dan Pass.

## TITLE NAME
Testing menu Data Master Wilayah (regresi, termasuk fitur pemakai data wilayah)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-29

## Status
✅ FINAL — Test Completed

## Group Menu
Data Master (Wilayah), Semua Kursus, Pengguna

## Description
Sumber validasi skenario:

0. Tiket [#0013SJ](https://sentric.impstudio.id/ticket/0013SJ/), [#0013SL](https://sentric.impstudio.id/ticket/0013SL/), [#0013J0](https://sentric.impstudio.id/ticket/0013J0/), [#0014C4](https://sentric.impstudio.id/ticket/0014C4/) — seluruh section (dibaca 2026-12-29; salinan lengkap di `docs/tiket/`). Alur diambil dari Flow tiket.
0'. Capture staging 2026-12-29 (`pages/wilayah_*.html`) untuk locator dan data baseline; bukan acuan Expected.

Dokumen acuan tidak dikonfigurasi di project ini. Keputusan: KEP-037, KEP-038.

> ⚠️ **Selisih tiket 0013SL vs staging** (keputusan KEP-037, BA): kolom pelaksana berlabel "Diperbarui Oleh" wajib ada; capture staging belum memuatnya (TC08-P).
> ⚠️ **Selisih tiket 0013J0 vs staging** (keputusan KEP-038): Fasilitator boleh memakai Cakupan Wilayah; form Fasilitator di luar cakupan plan ini.
> ⚠️ Label staging pada dialog dan notifikasi memakai "kota" / "Kabupaten/Kota" bergantian; locator menerima keduanya.

Di luar cakupan: 0013IY, 001495, 0014DW (API/token sisi SIAGA), 0014C3 (penyimpanan saat login SSO SIAGA), 00158T (Calon Instruktur), 00149D (induk 0014C4; isian wilayah digantikan tampilan read-only), 0013JE (dibatalkan).

### Flow Tiket
| # | Langkah Flow | Dicakup oleh |
|---|---|---|
| Flow 1 | 0013SJ: buka menu Data Wilayah | TC01-P, TC19-N, TC20-N |
| Flow 2 | 0013SJ: pilih tab Provinsi atau Kabupaten/Kota | TC01-P, TC02-P |
| Flow 3 | 0013SJ: daftar tanpa Tambah/Edit/Hapus | TC01-P, TC02-P |
| Flow 4 | 0013SJ: cari, filter, lihat | TC03-P, TC04-P, TC05-P, TC28-N |
| Flow 5 | 0013SJ: data diperbarui hanya lewat sinkronisasi | — **Tidak dicakup langsung**: sama dengan AC sinkronisasi (TC06-P, TC07-P) |
| Flow 6 | 0013SL: buka menu Data Wilayah | — **Tidak dicakup terpisah**: sama dengan Flow 1 |
| Flow 7 | 0013SL: pilih tab | — **Tidak dicakup terpisah**: sama dengan Flow 2 |
| Flow 8 | 0013SL: tekan Sinkronisasi, muncul konfirmasi | TC06-P, TC07-P, TC18-N |
| Flow 9 | 0013SL: ambil dan upsert data SIAGA | TC06-P, TC07-P |
| Flow 10 | 0013SL: catat riwayat | TC06-P, TC07-P |
| Flow 11 | 0013SL: notifikasi dan tabel diperbarui | TC06-P, TC07-P, TC23-N |
| Flow 12 | 0013J0: buka Tambah/Edit kursus | TC10-P |
| Flow 13 | 0013J0: pilih Cakupan Wilayah | TC10-P |
| Flow 14 | 0013J0: Nasional tanpa input tambahan | TC10-P |
| Flow 15 | 0013J0: Provinsi multi-select | TC11-P |
| Flow 16 | 0013J0: Kabupaten/Kota | TC12-P |
| Flow 17 | 0013J0: select 1 provinsi induk | TC12-P |
| Flow 18 | 0013J0: list kabupaten/kota sesuai induk | TC12-P |
| Flow 19 | 0013J0: pilih 1 atau lebih kabupaten/kota | TC12-P |
| Flow 20 | 0013J0: simpan | TC11-P, TC12-P |
| Flow 21 | 0013J0: nilai tampil kembali saat edit | TC11-P, TC12-P |
| Flow 22 | 0014C4: buka Kelola Pengguna, Edit akun | TC15-P, TC29-N |
| Flow 23 | 0014C4: kartu Wilayah Satminkal sesuai level | TC15-P, TC16-P |
| Flow 24 | 0014C4: nilai kosong | TC38-E |
| Flow 25 | 0014C4: simpan profil, satminkal tidak berubah | TC17-P, TC31-N |

### AC Tiket
| # | Kriteria | Dicakup oleh |
|---|---|---|
| AC-1 | SJ-1 Tab Provinsi tanpa Tambah/Edit/Hapus | TC01-P, TC22-N |
| AC-2 | SJ-2 Tab Kabupaten/Kota tanpa Tambah/Edit/Hapus | TC02-P, TC22-N |
| AC-3 | SJ-3 Bisa melihat, mencari, memfilter | TC03-P, TC04-P, TC05-P, TC33-E |
| AC-4 | SJ-4 Sinkronisasi tetap bisa menambah dan memperbarui | TC06-P, TC07-P |
| AC-5 | SJ-5 Informasi data dari SIAGA | TC01-P, TC02-P |
| AC-6 | SL-1 Tombol sinkronisasi di kedua tab | TC09-P |
| AC-7 | SL-2 Konfirmasi, jalan, notifikasi | TC06-P, TC07-P |
| AC-8 | SL-3 Data terbarui sesuai SIAGA | TC06-P, TC07-P |
| AC-9 | SL-4 Riwayat mencatat waktu, user, status, jumlah | TC06-P, TC08-P |
| AC-10 | SL-5 Riwayat per jenis, terbaru dulu | TC09-P, TC36-E |
| AC-11 | SL-6 Gagal: data utuh, pesan error di riwayat | TC23-N |
| AC-12 | SL-7 Tombol tidak bisa ditekan ulang | TC32-E |
| AC-13 | J0-1 Field Cakupan Wilayah 3 opsi | TC10-P |
| AC-14 | J0-2 Provinsi multi-select | TC11-P |
| AC-15 | J0-3 Induk tunggal, kota multi | TC12-P |
| AC-16 | J0-4 Nasional tanpa input | TC10-P |
| AC-17 | J0-5 Validasi wilayah belum dipilih | TC24-N, TC25-N, TC26-N |
| AC-18 | J0-6 Tersimpan dan tampil saat edit | TC11-P, TC12-P, TC13-P |
| AC-19 | J0-7 Ganti cakupan/induk mereset | TC13-P, TC34-E, TC35-E |
| AC-20 | J0-8 Kursus lama tanpa error | TC14-P |
| AC-21 | C4-1 Kabupaten: Provinsi dan Kab/Kota | TC16-P |
| AC-22 | C4-2 Wilayah: Provinsi saja | TC15-P |
| AC-23 | C4-3 Level lain tanpa kartu | TC30-N |
| AC-24 | C4-4 Nilai kosong | TC38-E |
| AC-25 | C4-5 Tidak bisa diubah lewat form | TC17-P, TC31-N |
| AC-26 | C4-6 Tampil kembali | TC17-P |
| AC-27 | C4-7 Judul Alamat | TC15-P |

## Pre-Condition
1. Sesi tersimpan `tests/fixtures/.auth/` untuk Admin, Fasilitator, Instruktur masih aktif
2. Koneksi staging ke SIAGA aktif (sinkronisasi nyata dijalankan)
3. ⛔ TC16-P, TC23-N, TC38-E butuh data atau bantuan developer (lihat Test Case Description)

## User Role
Admin (utama); Fasilitator dan Instruktur untuk uji hak akses

## User Login Data
username: admin-ppkb-pai@impstudio.co.id
password: lihat `tests/fixtures/credentials.ts` (gitignored); login memakai storageState

## Test Data
- Kursus uji khusus "QA0022 Cakupan Wilayah" (dibuat sekali, dipakai ulang)
- Akun level Wilayah `671d26eb-7361-41c3-8528-ee8f5eb4dfa4`; akun level lain `e2e66f7f-0e7b-489d-8e05-c0a56d736a59`; akun lokal `b4db31cc-4c56-420f-bb49-f345666c4137`
- TC06-P dan TC07-P menambah baris riwayat permanen dan dapat memperbarui data wilayah staging

**Lifecycle**: skipped (no delete UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 323.9s (1 worker) |
| **Total Test Cases** | 38 |
| **Browser** | Chromium (Desktop Chrome, 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-30 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 34 |
| Fail | 1 |
| Block | 3 |
| **Total Test Case** | **38** |

**Result**: 34 dari 38 TC Pass (89%); 1 Fail karena cacat kode test (TC06-P), 3 belum bisa dijalankan.

## Tiket / Reference
[#0013SJ](https://sentric.impstudio.id/ticket/0013SJ/), [#0013SL](https://sentric.impstudio.id/ticket/0013SL/), [#0013J0](https://sentric.impstudio.id/ticket/0013J0/), [#0014C4](https://sentric.impstudio.id/ticket/0014C4/)

## Tracker
Feature

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC01-P | Data Wilayah read-only | Tab Provinsi tampil tanpa aksi ubah data | Admin melihat daftar provinsi (baseline capture: 34 data) | 1. Login Admin<br>2. Buka menu Data Master > Wilayah (`/moderation/wilayah/`), tab Provinsi | Kolom Kode dan Nama tampil berisi data; tidak ada tombol Tambah, Edit, Hapus; keterangan data bersumber dari sinkronisasi SIAGA tampil | Hasilnya sama | 1.5s | Positive | Pass | P2 | Flow 1, Flow 2, Flow 3, AC-1, AC-5 |
| TC02-P | Data Wilayah read-only | Tab Kabupaten/Kota tampil tanpa aksi ubah data | Admin melihat daftar kabupaten/kota (baseline: 514 data) | 1. Buka `/moderation/wilayah/`<br>2. Klik tab Kabupaten/Kota | Kolom Kode, Nama, Provinsi Induk terisi; tidak ada tombol Tambah, Edit, Hapus; keterangan sumber data SIAGA tampil | Hasilnya sama | 1.3s | Positive | Pass | P2 | Flow 2, Flow 3, AC-2, AC-5 |
| TC03-P | Pencarian | Cari provinsi berdasarkan nama dan kode | EP: kata kunci nama dan kata kunci kode | 1. Tab Provinsi<br>2. Isi pencarian dengan sebagian nama provinsi lalu Cari<br>3. Reset, isi pencarian dengan kode provinsi lalu Cari | Hasil hanya memuat provinsi yang cocok dengan nama atau kode; Reset mengembalikan seluruh data | Hasilnya sama | 2.1s | Positive | Pass | P2 | Flow 4, AC-3 |
| TC04-P | Filter | Filter kabupaten/kota per provinsi induk dan pencarian | Kombinasi filter induk dan kata kunci | 1. Tab Kabupaten/Kota<br>2. Pilih satu provinsi pada filter induk lalu Cari<br>3. Tambahkan sebagian nama kota lalu Cari | Semua baris berprovinsi induk terpilih; dengan kata kunci hanya baris yang cocok kedua kriteria | Hasilnya sama | 1.6s | Positive | Pass | P2 | Flow 4, AC-3 |
| TC05-P | Pagination | Pindah halaman daftar wilayah | 25 baris per halaman | 1. Tab Provinsi<br>2. Klik halaman 2<br>3. Ulangi di tab Kabupaten/Kota | Rentang data dan baris berubah sesuai halaman; tidak ada baris ganda antar halaman; tab tetap sama | Hasilnya sama | 1.9s | Positive | Pass | P3 | Flow 4, AC-3 |
| TC06-P | Sinkronisasi SIAGA | Sinkronisasi provinsi berhasil | Sinkronisasi nyata di staging (upsert) | 1. Tab Provinsi, catat total data dan jumlah baris riwayat<br>2. Klik Sinkronisasi dari SIAGA<br>3. Klik Ya, sinkronkan | Dialog konfirmasi muncul; notifikasi berhasil berisi jumlah ditambah, diperbarui, gagal; baris riwayat baru berstatus Berhasil di posisi teratas dengan waktu eksekusi; total data tidak berkurang | Sinkronisasi berhasil (riwayat 30 Des 2026 14:55), tetapi test gagal: ia menunggu jumlah baris riwayat bertambah, padahal halaman pertama sudah penuh (10 baris). Cacat kode test, bukan bug aplikasi | 129.1s | Positive | Fail | P1 | Flow 8, Flow 9, Flow 10, Flow 11, AC-4, AC-7, AC-8, AC-9 |
| TC07-P | Sinkronisasi SIAGA | Sinkronisasi kabupaten/kota berhasil | Prioritas diturunkan ke P2: jalur sama dengan TC06-P. Sinkronisasi nyata di staging | 1. Tab Kabupaten/Kota, catat provinsi induk beberapa baris<br>2. Klik Sinkronisasi dari SIAGA lalu Ya, sinkronkan | Notifikasi berhasil; riwayat bertambah di tab Kabupaten/Kota; relasi provinsi induk baris yang dicatat tidak berubah | Hasilnya sama (relasi provinsi induk dicek pada 5 baris pertama) | 41.6s | Positive | Pass | P2 | Flow 8, Flow 9, Flow 10, Flow 11, AC-4, AC-7, AC-8 |
| TC08-P | Riwayat Sinkronisasi | Kolom riwayat lengkap termasuk Diperbarui Oleh | KEP-037. Capture 2026-12-29: kolom Diperbarui Oleh belum ada | 1. Buka tab Provinsi, lihat tabel Riwayat Sinkronisasi<br>2. Ulangi di tab Kabupaten/Kota | Kolom No, Waktu (tanggal dan jam), Status, Ditambah, Diperbarui, Gagal, Keterangan, dan Diperbarui Oleh (berisi nama pelaksana) tampil di kedua tab | Hasilnya sama (kolom Diperbarui Oleh tampil di kedua tab, berisi "admin") | 2.5s | Positive | Pass | P2 | KEP-037, AC-9 |
| TC09-P | Riwayat Sinkronisasi | Riwayat terpisah per tab, terbaru di atas, dan read-only | Dijalankan setelah TC06-P dan TC07-P | 1. Bandingkan riwayat tab Provinsi dan tab Kabupaten/Kota | Riwayat tiap tab hanya memuat sinkronisasi jenisnya, urut waktu menurun, tanpa aksi edit atau hapus | Hasilnya sama | 2.5s | Positive | Pass | P2 | AC-10, AC-6 |
| TC10-P | Cakupan Wilayah kursus | Simpan kursus bercakupan Nasional | Prioritas diturunkan ke P2: cakupan default paling sederhana | 1. Buka `/moderation/all-courses/create/`<br>2. Isi field wajib, pilih Nasional<br>3. Simpan, buka lagi halaman edit | Tidak ada input wilayah tambahan; tersimpan; edit menampilkan Nasional terpilih | Hasilnya sama | 4.5s | Positive | Pass | P2 | Flow 12, Flow 13, Flow 14, AC-13, AC-16 |
| TC11-P | Cakupan Wilayah kursus | Simpan kursus bercakupan Provinsi (2 provinsi) | Prioritas diturunkan ke P2: pola simpan sama dengan TC12-P | 1. Edit kursus uji<br>2. Pilih Provinsi, centang 2 provinsi<br>3. Simpan, buka lagi halaman edit | Daftar provinsi dari master tampil dan bisa dipilih lebih dari 1; edit menampilkan Provinsi dengan 2 provinsi tercentang | Hasilnya sama | 4.3s | Positive | Pass | P2 | Flow 15, Flow 20, Flow 21, AC-14, AC-18 |
| TC12-P | Cakupan Wilayah kursus | Simpan kursus bercakupan Kabupaten/Kota | Belum ada kursus staging bercakupan ini | 1. Edit kursus uji<br>2. Pilih Kabupaten/Kota, pilih 1 provinsi induk<br>3. Centang 2 kabupaten/kota<br>4. Simpan, buka lagi halaman edit | Hanya 1 provinsi induk bisa dipilih; daftar kabupaten/kota milik provinsi itu; edit menampilkan induk dan 2 kabupaten/kota tercentang | Hasilnya sama | 4.7s | Positive | Pass | P1 | Flow 16, Flow 17, Flow 18, Flow 19, Flow 20, Flow 21, AC-15, AC-18 |
| TC13-P | Cakupan Wilayah kursus | Ganti cakupan tersimpan menghapus wilayah lama | State: Kab/Kota > Provinsi > Nasional | 1. Edit kursus uji dari TC12-P, ganti ke Provinsi (1 provinsi), simpan<br>2. Ganti ke Nasional, simpan<br>3. Kembali pilih Provinsi lalu Kabupaten/Kota tanpa menyimpan | Tiap simpan hanya menyisakan wilayah sesuai cakupan; setelah Nasional tidak ada provinsi atau kabupaten/kota lama yang tercentang | Hasilnya sama | 13.0s | Positive | Pass | P1 | AC-19, AC-18 |
| TC14-P | Cakupan Wilayah kursus | Kursus lama tetap bisa dibuka dan diedit | Data lama tanpa cakupan eksplisit (default) | 1. Buka halaman edit beberapa kursus lama<br>2. Pada kursus uji, ubah judul lalu simpan | Halaman terbuka tanpa error dengan cakupan terpilih (default Nasional); simpan berhasil | Hasilnya sama (3 kursus lama dibuka tanpa disimpan, simpan diuji pada kursus QA0022) | 7.7s | Positive | Pass | P2 | AC-20 |
| TC15-P | Wilayah Satminkal | Akun Wilayah menampilkan Provinsi saja | Akun 671d26eb (capture) | 1. Buka Kelola Pengguna<br>2. Edit akun level Wilayah (`/moderation/users/<uuid>/edit/`) | Kartu Wilayah Satminkal di antara Data Pribadi dan Data Profesional berisi Provinsi saja, tanpa input; ada keterangan mengikuti data SIAGA; bagian alamat domisili berjudul Alamat | Hasilnya sama | 1.2s | Positive | Pass | P2 | Flow 22, Flow 23, AC-22, AC-27 |
| TC16-P | Wilayah Satminkal | Akun Kabupaten menampilkan Provinsi dan Kabupaten/Kota | ⛔ butuh akun SSO level Kabupaten; tidak ditemukan di 344 akun staging | 1. Edit akun level Kabupaten | Kartu Wilayah Satminkal menampilkan Provinsi dan Kabupaten/Kota secara read-only | Belum dijalankan: tidak ada akun level Kabupaten | - | Positive | Block | P2 | Flow 23, AC-21 |
| TC17-P | Wilayah Satminkal | Simpan profil tidak mengubah wilayah satminkal | Menyimpan akun nyata dengan nilai form tidak diubah | 1. Edit akun level Wilayah, catat provinsi satminkal<br>2. Klik Simpan Perubahan<br>3. Buka ulang halaman | Tersimpan; provinsi satminkal tetap sama dan tampil kembali | Hasilnya sama | 1.8s | Positive | Pass | P1 | Flow 25, AC-26, AC-25 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC18-N | Sinkronisasi SIAGA | Batal pada dialog konfirmasi | Tidak ada proses bila dibatalkan | 1. Klik Sinkronisasi dari SIAGA<br>2. Klik Batal | Dialog tertutup, tidak ada request POST, riwayat tidak bertambah | Hasilnya sama | 1.6s | Negative | Pass | P2 | Flow 8 |
| TC19-N | Hak akses | Fasilitator dan Instruktur ditolak membuka Data Wilayah | Kedua tab | 1. Login Fasilitator, buka URL wilayah kedua tab<br>2. Ulangi dengan Instruktur | 403; tidak ada menu Wilayah di navigasi | Hasilnya sama | 2.3s | Negative | Pass | P1 | Flow 1 |
| TC20-N | Hak akses | Tanpa login ditolak | Konteks tanpa sesi | 1. Buka `/moderation/wilayah/` tanpa login | Diarahkan ke halaman login; data wilayah tidak tampil | Hasilnya sama | 1.5s | Negative | Pass | P1 | Flow 1 |
| TC21-N | Hak akses | Role non-Admin tidak bisa memicu sinkronisasi | Request langsung dengan token CSRF sah (error guessing: akses langsung ke endpoint) | 1. Login Instruktur/Fasilitator<br>2. Kirim POST `/moderation/wilayah/sinkronisasi/` jenis=provinsi<br>3. Cek riwayat sebagai Admin | 403; riwayat tidak bertambah | Hasilnya sama | 3.4s | Negative | Pass | P1 | - |
| TC22-N | Data Wilayah read-only | Tulis data wilayah lewat request langsung ditolak | Prioritas diturunkan ke P2: tidak ada endpoint ubah yang dikenal (error guessing) | 1. Login Admin<br>2. Kirim POST, PUT, DELETE ke `/moderation/wilayah/` | Ditolak (403/404/405), tanpa error 500; data tidak berubah | Hasilnya sama | 1.4s | Negative | Pass | P2 | AC-1, AC-2 |
| TC23-N | Sinkronisasi SIAGA | SIAGA gagal diakses | ⛔ butuh developer membuat SIAGA tidak dapat diakses di staging | 1. Matikan/putus koneksi SIAGA (developer)<br>2. Jalankan sinkronisasi | Notifikasi gagal; data lama utuh; riwayat mencatat status Gagal dengan pesan error | Belum dijalankan: butuh developer membuat SIAGA tidak bisa diakses | - | Negative | Block | P1 | AC-11, Flow 11 |
| TC24-N | Validasi cakupan | Cakupan Provinsi tanpa provinsi | EP: pilihan kosong | 1. Form kursus uji, pilih Provinsi<br>2. Simpan tanpa mencentang | Tidak tersimpan; pesan validasi wajib minimal 1 provinsi | Hasilnya sama | 4.0s | Negative | Pass | P2 | AC-17 |
| TC25-N | Validasi cakupan | Cakupan Kabupaten/Kota tanpa provinsi induk | EP: induk kosong | 1. Pilih Kabupaten/Kota<br>2. Simpan tanpa memilih induk | Tidak tersimpan; pesan validasi wajib pilih provinsi | Hasilnya sama | 3.8s | Negative | Pass | P2 | AC-17 |
| TC26-N | Validasi cakupan | Provinsi induk dipilih tanpa kabupaten/kota | EP: daftar kota kosong | 1. Pilih Kabupaten/Kota dan 1 induk<br>2. Simpan tanpa mencentang kota | Tidak tersimpan; pesan validasi wajib minimal 1 kabupaten/kota | Hasilnya sama | 4.2s | Negative | Pass | P2 | AC-17 |
| TC27-N | Validasi server | Kabupaten/kota di luar provinsi induk ditolak | Manipulasi nilai form, Constraint 5 tiket 0013J0 (error guessing: request dimanipulasi) | 1. Pilih induk provinsi A<br>2. Ubah nilai kota yang dikirim menjadi kode kota provinsi B<br>3. Simpan | Ditolak dengan pesan validasi, tanpa error 500; data tersimpan sebelumnya tidak berubah | Hasilnya sama | 4.1s | Negative | Pass | P1 | - |
| TC28-N | Keamanan input | Payload SQL dan XSS pada pencarian wilayah | Light-touch | 1. Cari dengan `' OR '1'='1`<br>2. Cari dengan `<script>alert(1)</script>` | Tidak ada dialog alert, error 500, atau pesan SQL; payload tampil literal pada input dan hasil kosong | Hasilnya sama | 1.6s | Negative | Pass | P1 | Flow 4 |
| TC29-N | Hak akses | Non-Admin ditolak membuka Edit Data Profil pengguna | Fasilitator dan Instruktur | 1. Login non-Admin<br>2. Buka `/moderation/users/<uuid>/edit/` akun level Wilayah | 403 atau dialihkan; wilayah satminkal tidak tampil | Hasilnya sama | 1.1s | Negative | Pass | P1 | Flow 22 |
| TC30-N | Wilayah Satminkal | Level lain tidak menampilkan kartu wilayah | Peserta SIAGA e2e66f7f dan akun lokal b4db31cc. Level guru/pengawas/pusat belum terkonfirmasi | 1. Edit akun SIAGA level lain<br>2. Edit akun lokal | Kartu Wilayah Satminkal tidak tampil | Hasilnya sama | 1.2s | Negative | Pass | P2 | AC-23 |
| TC31-N | Wilayah Satminkal | Nilai satminkal lewat POST diabaikan | Field tambahan disisipkan ke form | 1. Edit akun level Wilayah<br>2. Sisipkan field satminkal_provinsi berisi provinsi lain ke form<br>3. Simpan, buka ulang | Provinsi satminkal tidak berubah | Hasilnya sama | 1.8s | Negative | Pass | P1 | AC-25, Flow 25 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC32-E | Sinkronisasi SIAGA | Sinkronisasi ulang segera setelah dijalankan ditolak | Sinkronisasi nyata di staging; server memberi jeda antar sinkronisasi (KEP-039) | 1. Tab Provinsi: klik Sinkronisasi dari SIAGA lalu Ya, sinkronkan<br>2. Segera klik Sinkronisasi dari SIAGA lalu Ya, sinkronkan lagi | Sinkronisasi kedua ditolak dengan pesan sinkronisasi baru saja dijalankan beserta sisa detik tunggu; riwayat tidak bertambah untuk percobaan kedua | Hasilnya sama (sinkronisasi kedua ditolak: "Sinkronisasi baru saja dijalankan. Tunggu 29 detik lagi."; riwayat bertambah 1 baris) | 46.7s | Edge Case | Pass | P1 | AC-12, KEP-039 |
| TC33-E | Pencarian | Pencarian tanpa hasil | Empty state | 1. Cari kata yang tidak ada<br>2. Klik Reset | Pesan tidak ada data wilayah yang cocok; Reset mengembalikan data | Hasilnya sama | 1.7s | Edge Case | Pass | P3 | AC-3 |
| TC34-E | Cakupan Wilayah kursus | Ganti cakupan sebelum simpan mereset pilihan | Kedua arah | 1. Pilih Provinsi, centang 1<br>2. Pindah ke Kabupaten/Kota lalu kembali ke Provinsi | Pilihan cakupan sebelumnya kosong (0 dipilih) | Hasilnya sama | 2.3s | Edge Case | Pass | P2 | AC-19 |
| TC35-E | Cakupan Wilayah kursus | Ganti provinsi induk mereset kabupaten/kota | Daftar dimuat ulang | 1. Pilih induk A, centang 2 kota<br>2. Ganti ke induk B | Daftar berisi kota milik B; tidak ada yang tercentang | Hasilnya sama | 2.5s | Edge Case | Pass | P2 | AC-19 |
| TC36-E | Riwayat Sinkronisasi | Pagination riwayat | Riwayat sudah lebih dari 10 baris setelah beberapa sinkronisasi (10 baris per halaman) | 1. Buka riwayat dengan data lebih dari satu halaman<br>2. Pindah halaman | Kontrol pagination tampil; urutan terbaru dulu berlanjut antar halaman | Hasilnya sama (halaman 1 berisi 10 baris, urutan terbaru dulu berlanjut ke halaman 2) | 1.4s | Edge Case | Pass | P3 | AC-10 |
| TC37-E | Sinkronisasi SIAGA | Jenis sinkronisasi tidak dikenal ditolak | (error guessing: nilai hidden field dimanipulasi) | 1. Login Admin<br>2. Kirim POST sinkronisasi dengan jenis=kecamatan | Ditolak tanpa error 500; data dan riwayat tidak berubah | Hasilnya sama | 9.8s | Edge Case | Pass | P2 | - |
| TC38-E | Wilayah Satminkal | Nilai kosong menampilkan keterangan | ⛔ butuh akun level Wilayah/Kabupaten dengan satminkal kosong | 1. Edit akun tersebut | Kartu menampilkan Belum ada data dari SIAGA | Belum dijalankan: tidak ada akun dengan satminkal kosong | - | Edge Case | Block | P2 | Flow 24, AC-24 |

---

## Test Coverage Analysis

**Prioritas**: P1 13 · P2 22 · P3 3 (rubrik risk-based-prioritization) — P1: TC06-P, TC12-P, TC13-P, TC17-P, TC19-N, TC20-N, TC21-N, TC23-N, TC27-N, TC28-N, TC29-N, TC31-N, TC32-E

### Functional Coverage
✅ **Data Wilayah** - read-only, pencarian, filter, pagination
✅ **Sinkronisasi SIAGA** - konfirmasi, hasil, riwayat, klik ganda
✅ **Cakupan Wilayah kursus** - tiga cakupan, validasi, reset, prefill
✅ **Wilayah Satminkal** - tampilan per level dan read-only

### Technical Coverage
✅ **Hak akses** - UI dan request langsung
✅ **Validasi server** - manipulasi nilai form

---

## Test Artifacts

#### TC01-P — Tab Provinsi

![positive-01-tab-provinsi](./screenshots/positive-01-tab-provinsi.png)

#### TC02-P — Tab Kabupaten/Kota

![positive-02-tab-kota](./screenshots/positive-02-tab-kota.png)

#### TC03-P — Cari provinsi

![positive-03-cari-provinsi](./screenshots/positive-03-cari-provinsi.png)

#### TC04-P — Filter provinsi induk

![positive-04-filter-induk](./screenshots/positive-04-filter-induk.png)

#### TC05-P — Pagination

![positive-05-halaman-2](./screenshots/positive-05-halaman-2.png)

#### TC06-P — Sinkronisasi provinsi

![positive-06-konfirmasi-provinsi](./screenshots/positive-06-konfirmasi-provinsi.png)

![positive-06-hasil-provinsi](./screenshots/positive-06-hasil-provinsi.png)

#### TC07-P — Sinkronisasi kabupaten/kota

![positive-06-konfirmasi-kota](./screenshots/positive-06-konfirmasi-kota.png)

![positive-06-hasil-kota](./screenshots/positive-06-hasil-kota.png)

#### TC08-P — Kolom riwayat

![positive-08-riwayat-provinsi](./screenshots/positive-08-riwayat-provinsi.png)

![positive-08-riwayat-kota](./screenshots/positive-08-riwayat-kota.png)

#### TC09-P — Riwayat per tab

![positive-09-riwayat-provinsi](./screenshots/positive-09-riwayat-provinsi.png)

![positive-09-riwayat-kota](./screenshots/positive-09-riwayat-kota.png)

#### TC10-P — Cakupan Nasional

![positive-10-nasional](./screenshots/positive-10-nasional.png)

#### TC11-P — Cakupan Provinsi

![positive-11-provinsi-tersimpan](./screenshots/positive-11-provinsi-tersimpan.png)

#### TC12-P — Cakupan Kabupaten/Kota

![positive-12-kabupaten-tersimpan](./screenshots/positive-12-kabupaten-tersimpan.png)

#### TC13-P — Ganti cakupan

![positive-13-wilayah-lama-terhapus](./screenshots/positive-13-wilayah-lama-terhapus.png)

#### TC14-P — Kursus lama

![positive-14-kursus-lama](./screenshots/positive-14-kursus-lama.png)

#### TC15-P — Wilayah Satminkal akun Wilayah

![positive-15-satminkal-wilayah](./screenshots/positive-15-satminkal-wilayah.png)

#### TC17-P — Satminkal setelah simpan

![positive-17-satminkal-setelah-simpan](./screenshots/positive-17-satminkal-setelah-simpan.png)


---

## Test Execution Details

### TC01-P: Tab Provinsi tampil tanpa aksi ubah data (1.5s)
1. ✅ Login Admin
2. ✅ Buka menu Data Master > Wilayah (`/moderation/wilayah/`), tab Provinsi

### TC02-P: Tab Kabupaten/Kota tampil tanpa aksi ubah data (1.3s)
1. ✅ Buka `/moderation/wilayah/`
2. ✅ Klik tab Kabupaten/Kota

### TC03-P: Cari provinsi berdasarkan nama dan kode (2.1s)
1. ✅ Tab Provinsi
2. ✅ Isi pencarian dengan sebagian nama provinsi lalu Cari
3. ✅ Reset, isi pencarian dengan kode provinsi lalu Cari

### TC04-P: Filter kabupaten/kota per provinsi induk dan pencarian (1.6s)
1. ✅ Tab Kabupaten/Kota
2. ✅ Pilih satu provinsi pada filter induk lalu Cari
3. ✅ Tambahkan sebagian nama kota lalu Cari

### TC05-P: Pindah halaman daftar wilayah (1.9s)
1. ✅ Tab Provinsi
2. ✅ Klik halaman 2
3. ✅ Ulangi di tab Kabupaten/Kota

### TC06-P: Sinkronisasi provinsi berhasil (129.1s)
1. ✅ Tab Provinsi, catat total data dan jumlah baris riwayat
2. ✅ Klik Sinkronisasi dari SIAGA
3. ❌ Klik Ya, sinkronkan

Hasil: Sinkronisasi berhasil (riwayat 30 Des 2026 14:55), tetapi test gagal: ia menunggu jumlah baris riwayat bertambah, padahal halaman pertama sudah penuh (10 baris). Cacat kode test, bukan bug aplikasi

### TC07-P: Sinkronisasi kabupaten/kota berhasil (41.6s)
1. ✅ Tab Kabupaten/Kota, catat provinsi induk beberapa baris
2. ✅ Klik Sinkronisasi dari SIAGA lalu Ya, sinkronkan

### TC08-P: Kolom riwayat lengkap termasuk Diperbarui Oleh (2.5s)
1. ✅ Buka tab Provinsi, lihat tabel Riwayat Sinkronisasi
2. ✅ Ulangi di tab Kabupaten/Kota

### TC09-P: Riwayat terpisah per tab, terbaru di atas, dan read-only (2.5s)
1. ✅ Bandingkan riwayat tab Provinsi dan tab Kabupaten/Kota

### TC10-P: Simpan kursus bercakupan Nasional (4.5s)
1. ✅ Buka `/moderation/all-courses/create/`
2. ✅ Isi field wajib, pilih Nasional
3. ✅ Simpan, buka lagi halaman edit

### TC11-P: Simpan kursus bercakupan Provinsi (2 provinsi) (4.3s)
1. ✅ Edit kursus uji
2. ✅ Pilih Provinsi, centang 2 provinsi
3. ✅ Simpan, buka lagi halaman edit

### TC12-P: Simpan kursus bercakupan Kabupaten/Kota (4.7s)
1. ✅ Edit kursus uji
2. ✅ Pilih Kabupaten/Kota, pilih 1 provinsi induk
3. ✅ Centang 2 kabupaten/kota
4. ✅ Simpan, buka lagi halaman edit

### TC13-P: Ganti cakupan tersimpan menghapus wilayah lama (13.0s)
1. ✅ Edit kursus uji dari TC12-P, ganti ke Provinsi (1 provinsi), simpan
2. ✅ Ganti ke Nasional, simpan
3. ✅ Kembali pilih Provinsi lalu Kabupaten/Kota tanpa menyimpan

### TC14-P: Kursus lama tetap bisa dibuka dan diedit (7.7s)
1. ✅ Buka halaman edit beberapa kursus lama
2. ✅ Pada kursus uji, ubah judul lalu simpan

### TC15-P: Akun Wilayah menampilkan Provinsi saja (1.2s)
1. ✅ Buka Kelola Pengguna
2. ✅ Edit akun level Wilayah (`/moderation/users/<uuid>/edit/`)

### TC16-P: Akun Kabupaten menampilkan Provinsi dan Kabupaten/Kota (Block)
⛔ Belum dijalankan: tidak ada akun level Kabupaten

### TC17-P: Simpan profil tidak mengubah wilayah satminkal (1.8s)
1. ✅ Edit akun level Wilayah, catat provinsi satminkal
2. ✅ Klik Simpan Perubahan
3. ✅ Buka ulang halaman

### TC18-N: Batal pada dialog konfirmasi (1.6s)
1. ✅ Klik Sinkronisasi dari SIAGA
2. ✅ Klik Batal

### TC19-N: Fasilitator dan Instruktur ditolak membuka Data Wilayah (2.3s)
1. ✅ Login Fasilitator, buka URL wilayah kedua tab
2. ✅ Ulangi dengan Instruktur

### TC20-N: Tanpa login ditolak (1.5s)
1. ✅ Buka `/moderation/wilayah/` tanpa login

### TC21-N: Role non-Admin tidak bisa memicu sinkronisasi (3.4s)
1. ✅ Login Instruktur/Fasilitator
2. ✅ Kirim POST `/moderation/wilayah/sinkronisasi/` jenis=provinsi
3. ✅ Cek riwayat sebagai Admin

### TC22-N: Tulis data wilayah lewat request langsung ditolak (1.4s)
1. ✅ Login Admin
2. ✅ Kirim POST, PUT, DELETE ke `/moderation/wilayah/`

### TC23-N: SIAGA gagal diakses (Block)
⛔ Belum dijalankan: butuh developer membuat SIAGA tidak bisa diakses

### TC24-N: Cakupan Provinsi tanpa provinsi (4.0s)
1. ✅ Form kursus uji, pilih Provinsi
2. ✅ Simpan tanpa mencentang

### TC25-N: Cakupan Kabupaten/Kota tanpa provinsi induk (3.8s)
1. ✅ Pilih Kabupaten/Kota
2. ✅ Simpan tanpa memilih induk

### TC26-N: Provinsi induk dipilih tanpa kabupaten/kota (4.2s)
1. ✅ Pilih Kabupaten/Kota dan 1 induk
2. ✅ Simpan tanpa mencentang kota

### TC27-N: Kabupaten/kota di luar provinsi induk ditolak (4.1s)
1. ✅ Pilih induk provinsi A
2. ✅ Ubah nilai kota yang dikirim menjadi kode kota provinsi B
3. ✅ Simpan

### TC28-N: Payload SQL dan XSS pada pencarian wilayah (1.6s)
1. ✅ Cari dengan `' OR '1'='1`
2. ✅ Cari dengan `<script>alert(1)</script>`

### TC29-N: Non-Admin ditolak membuka Edit Data Profil pengguna (1.1s)
1. ✅ Login non-Admin
2. ✅ Buka `/moderation/users/<uuid>/edit/` akun level Wilayah

### TC30-N: Level lain tidak menampilkan kartu wilayah (1.2s)
1. ✅ Edit akun SIAGA level lain
2. ✅ Edit akun lokal

### TC31-N: Nilai satminkal lewat POST diabaikan (1.8s)
1. ✅ Edit akun level Wilayah
2. ✅ Sisipkan field satminkal_provinsi berisi provinsi lain ke form
3. ✅ Simpan, buka ulang

### TC32-E: Sinkronisasi ulang segera setelah dijalankan ditolak (46.7s)
1. ✅ Tab Provinsi: klik Sinkronisasi dari SIAGA lalu Ya, sinkronkan
2. ✅ Segera klik Sinkronisasi dari SIAGA lalu Ya, sinkronkan lagi

![jeda sinkronisasi](./screenshots/edge-32-jeda-sinkron.png)

### TC33-E: Pencarian tanpa hasil (1.7s)
1. ✅ Cari kata yang tidak ada
2. ✅ Klik Reset

### TC34-E: Ganti cakupan sebelum simpan mereset pilihan (2.3s)
1. ✅ Pilih Provinsi, centang 1
2. ✅ Pindah ke Kabupaten/Kota lalu kembali ke Provinsi

### TC35-E: Ganti provinsi induk mereset kabupaten/kota (2.5s)
1. ✅ Pilih induk A, centang 2 kota
2. ✅ Ganti ke induk B

### TC36-E: Pagination riwayat (1.4s)
1. ✅ Buka riwayat dengan data lebih dari satu halaman
2. ✅ Pindah halaman

![riwayat halaman 2](./screenshots/edge-36-riwayat-halaman-2.png)

### TC37-E: Jenis sinkronisasi tidak dikenal ditolak (9.8s)
1. ✅ Login Admin
2. ✅ Kirim POST sinkronisasi dengan jenis=kecamatan

### TC38-E: Nilai kosong menampilkan keterangan (Block)
⛔ Belum dijalankan: tidak ada akun dengan satminkal kosong


---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright
- **Language**: TypeScript
- **Browser**: chromium
- **Reporter**: Playwright HTML + List + JSON

### Locators Used
- `wilayah-tab-provinsi`, `wilayah-tab-kota`, `wilayah-input-q`, `wilayah-btn-submit`, `wilayah-text-range`, `wilayah-info-sumber-data` (getByTestId)
- `wilayah-btn-sync`, `wilayah-btn-sync-confirm`, `wilayah-btn-sync-cancel`, `wilayah-sync-success`, `wilayah-history` (getByTestId)
- `admin-course-form-radio-cakupan-{nasional,provinsi,kabupaten_kota}`, `-checkbox-provinsi`, `-select-provinsi-induk`, `-checkbox-kota` (getByTestId)
- `user-profile-edit-satminkal`, `-satminkal-provinsi`, `-satminkal-kota` (getByTestId; `-kota` belum terverifikasi)

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Jalankan dengan `--workers=1`

---

## Quality Metrics

- **Success Rate**: 34/35 TC yang dijalankan (97%)
- **Flakiness**: tidak ada. TC06-P gagal konsisten selama riwayat lebih dari 10 baris (cacat kode test)
- **Retry Required**: 0 (run penuh 30 Des 2026). Screenshot `positive-06-hasil-provinsi.png` tidak diperbarui pada run ini karena TC06-P berhenti sebelum mengambilnya

---

## Recommendations & Findings

### ✅ Strengths
1. Data Wilayah read-only: POST, PUT, DELETE ke halaman wilayah dibalas 405; Fasilitator dan Instruktur mendapat 403
2. Validasi cakupan wilayah kursus berjalan di server, termasuk menolak kabupaten/kota milik provinsi lain
3. Wilayah Satminkal tidak berubah walau nilainya disisipkan lewat POST

### 🔍 Observations
1. Bug #7 (kolom "Diperbarui Oleh") sudah diperbaiki dan terverifikasi 30 Des 2026 (TC08-P Pass). TC06-P perlu perbaikan kode test: cek baris teratas saja, bukan jumlah baris
2. Sinkronisasi ulang yang terlalu cepat ditolak server dengan pesan sisa waktu tunggu (KEP-039, TC32-E). Temuan sebelumnya soal tombol yang tetap aktif (Bug #8) dicabut
3. Sinkronisasi berjalan di latar belakang; semua run berakhir Berhasil dengan 0 ditambah, 0 diperbarui, 0 gagal, sehingga penambahan data baru (AC-4) belum teramati
4. Dialog konfirmasi tab Kabupaten/Kota menyebut "kota", sedangkan label lain "Kabupaten/Kota"
5. Run ini menambah riwayat sinkronisasi di staging dan meninggalkan kursus uji "QA0022 Cakupan Wilayah (diedit)"

### 💡 Potential Improvements
1. Siapkan akun SSO level Kabupaten dan akun tanpa satminkal (TC16-P, TC38-E)
2. Jadwalkan uji gagal SIAGA bersama developer (TC23-N)
3. Helper `tests/support/helpers/course-form.ts` masih memakai nilai pusat/wilayah; spec 0007 perlu dicek

---

## Conclusion

Data Master Wilayah dan fitur pemakainya lolos pada 34 dari 38 TC. Tidak ada temuan aplikasi yang terbuka; TC06-P perlu perbaikan kode test dan 3 TC belum bisa dijalankan.

### Key Results:
✅ Read-only dan hak akses sesuai harapan
✅ Cakupan Wilayah kursus tersimpan, tereset, dan tervalidasi dengan benar
✅ Kolom "Diperbarui Oleh" sudah tampil

### Quality Assessment:
- **Functionality**: ✅ Tidak ada temuan terbuka
- **Performance**: ✅ Tidak ada timeout pada final run
- **User Experience**: ✅ Sinkronisasi ulang diberi pesan waktu tunggu

**Overall Status**: Bug #7 selesai; perbaiki TC06-P dan lengkapi 3 TC yang terblokir

---

**Test File Location**: `tests/e2e/0022-master-wilayah-test.spec.ts`
**Test Report Generated**: 2026-12-30
**QA Engineer**: Rakib
