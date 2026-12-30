# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-29 14:49)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0021-master-kompetensi-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Data Master Kompetensi

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-29

## Status
✅ FINAL — Test Completed

## Group Menu
Data Master

## Description
Regresi Data Master Kompetensi (`/moderation/kompetensi/`): daftar, Nama Kompetensi, form kompetensi, Mapping Materi, hapus, hak akses, serta pemakaiannya di Import Master Kompetensi dan soal. P1: tiket 00131J, 00133A, 0013FO, 0013CU, 0014A8, 00136V, 0013WK, 001466. Smoke (P2): 00134L, 0013RT, 00132C.

**Sumber validasi skenario**

0. Tiket [#00131J](https://sentric.impstudio.id/ticket/00131J/) — seluruh section (dibaca 2026-12-29; terpotong di MCP, dilengkapi salinan docs/tiket/00131J.md)
0. Tiket [#00133A](https://sentric.impstudio.id/ticket/00133A/) — seluruh section (dilengkapi salinan docs/tiket/00133A.md)
0. Tiket [#0013FO](https://sentric.impstudio.id/ticket/0013FO/) — seluruh section (dilengkapi salinan docs/tiket/0013FO.md)
0. Tiket [#0013CU](https://sentric.impstudio.id/ticket/0013CU/) — seluruh section (dilengkapi salinan docs/tiket/0013CU.md)
0. Tiket [#0014A8](https://sentric.impstudio.id/ticket/0014A8/) — seluruh section (dilengkapi salinan docs/tiket/0014A8.md)
0. Tiket [#00136V](https://sentric.impstudio.id/ticket/00136V/) — seluruh section (dilengkapi salinan docs/tiket/00136V.md)
0. Tiket [#0013WK](https://sentric.impstudio.id/ticket/0013WK/) — seluruh section (dilengkapi salinan docs/tiket/0013WK.md)
0. Tiket [#001466](https://sentric.impstudio.id/ticket/001466/) — seluruh section (dilengkapi salinan docs/tiket/001466.md)
0. Tiket [#00134L](https://sentric.impstudio.id/ticket/00134L/) — seluruh section (dilengkapi salinan docs/tiket/00134L.md)
0. Tiket [#0013RT](https://sentric.impstudio.id/ticket/0013RT/) — seluruh section (dilengkapi salinan docs/tiket/0013RT.md)
0. Tiket [#00132C](https://sentric.impstudio.id/ticket/00132C/) — seluruh section (dibaca 2026-12-29; lengkap)

Dokumen acuan lain: tidak dikonfigurasi. Label dan locator diambil dari capture staging 2026-12-29.

> ⚠️ **Selisih 00131J vs tiket yang lebih baru**: Kompetensi kini dropdown Nama Kompetensi (0013FO); Materi, Alokasi JP, dan Sub Materi tidak lagi ada di form kompetensi, melainkan di Mapping Materi dengan JP Daring dan JP Luring (00133A). Expected mengikuti tiket yang lebih baru. Istilah SuperAdmin dipenuhi akun admin (KEP-033).
>
> ⚠️ **Selisih 0014A8 vs build**: kompetensi bermateri harus ditolak dihapus walaupun belum dipakai kursus (KEP-035).
>
> ⚠️ **Selisih 00136V vs build**: Kelompok Jenjang pada import terkunci sesuai kursus, dan import ditolak setelah kelas dimulai (KEP-036).
>
> ⚠️ **Selisih label/URL (bukan bug)**: 00133A menyebut `/master/kompetensi`, staging memakai `/moderation/kompetensi/`; 0013FO menyebut "Kategori Kompetensi" berawalan "Kompetensi ...", staging menampilkan "Daftar Nama Kompetensi" berisi Pedagogik, Profesional, Umum.

### Flow Tiket

| # | Langkah / goal (tiket) | Dicakup oleh |
|---|---|---|
| Flow 1 | Buka daftar, cari dan filter (00133A) | TC01-P, TC08-P |
| Flow 2 | Tambah Kompetensi lalu diarahkan ke Mapping Materi (00133A) | TC03-P |
| Flow 3 | Buka Mapping Materi dari daftar (00133A) | TC05-P |
| Flow 4 | Edit Kompetensi dan Tambah Materi di Mapping Materi (00133A) | TC04-P, TC05-P, TC06-P, TC07-P |
| Flow 5 | Kembali mempertahankan filter (00133A) | TC09-P |
| Flow 6 | Kelola Nama Kompetensi: tambah, ubah, hapus (0013FO) | TC02-P, TC26-N, TC27-N, TC28-N |
| Flow 7 | Nama Kompetensi dipilih dari dropdown, wajib, terisi saat edit (0013FO) | TC03-P, TC04-P, TC23-N |
| Flow 8 | Kelompok "Semua" dapat dipilih dan tampil konsisten (0013CU) | TC10-P |
| Flow 9 | Kelompok dapat diubah bila belum bermateri (0013CU) | TC11-P |
| Flow 10 | Kelompok terkunci bila bermateri, divalidasi server (0013CU) | TC33-N |
| Flow 11 | Hapus dengan dialog konfirmasi dan batal (0014A8) | TC12-P, TC36-N |
| Flow 12 | Kompetensi belum dipakai terhapus dan ada notifikasi (0014A8) | TC12-P |
| Flow 13 | Kompetensi dipakai kursus ditolak, divalidasi backend (0014A8) | TC35-N |
| Flow 14 | Tombol Import di Kelola Konten membuka halaman import (00136V) | TC13-P, TC16-P |
| Flow 15 | Pilih Moda, tampil kompetensi aktif yang sesuai (00136V, KEP-036) | TC13-P, TC40-N, TC51-E |
| Flow 16 | Centang kompetensi, preview tampil (00136V) | TC13-P, TC39-N |
| Flow 17 | Ubah urutan kompetensi dan materi (00136V) | TC14-P, TC50-E |
| Flow 18 | Konfirmasi import, tersimpan sesuai urutan preview (00136V) | TC14-P |
| Flow 19 | Pelajaran ikut terimpor bertipe PDF (0013WK) | TC14-P |
| Flow 20 | Bagian, materi, pelajaran hasil import bisa diedit (0013WK) | TC15-P |
| Flow 21 | Tambah soal paket dengan dropdown berjenjang dan reset (001466) | TC17-P, TC49-E |
| Flow 22 | Edit soal terisi otomatis, relasi divalidasi (001466) | TC18-P, TC43-N |
| Flow 23 | Tambah Pertanyaan kuis: kompetensi sesuai kelompok kursus (00134L) | TC20-P |
| Flow 24 | Kursus "Semua": kompetensi dan paket tampil (0013RT) | TC22-P |
| Flow 25 | Pengaturan Quiz: Jumlah Soal, Total Bobot, kompetensi dari master (00132C) | TC21-P |
| Flow 26 | Deskripsi opsional dan status Aktif/Tidak Aktif (00131J) | TC03-P, TC04-P |

### AC Tiket

| # | Kriteria | Dicakup oleh |
|---|---|---|
| AC-1 | 00133A: satu baris per kompetensi per kelompok | TC01-P, TC25-N |
| AC-2 | 00133A: Total JP dan rincian Daring/Luring sesuai rumus | TC05-P, TC47-E |
| AC-3 | 00133A: cari lewat nama kompetensi, materi, sub materi dengan "Cocok di" | TC08-P |
| AC-4 | 00133A: pill "Belum ada materi" | TC03-P |
| AC-5 | 00133A: Mapping Materi dan Kembali mempertahankan filter | TC09-P |
| AC-6 | 00133A: kartu ringkasan hanya dari materi aktif | TC05-P, TC47-E |
| AC-7 | 00133A: sub materi tanpa JP dan konten | TC06-P |
| AC-8 | 00133A: banner nonaktif dan 404 untuk id tidak valid | TC04-P, TC32-N |
| AC-9 | 00133A: Daring + Luring ≥ 1, rentang 0–100 | TC29-N, TC30-N, TC45-E |
| AC-10 | 00136V: tombol Import hanya untuk Fasilitator dan Admin | TC13-P, TC16-P, TC38-N |
| AC-11 | 00136V: field Moda dan Kelompok Jenjang | TC13-P |
| AC-12 | 00136V: list sesuai filter, hanya aktif | TC40-N, TC51-E |
| AC-13 | 00136V: nama, total materi, detail, total JP | TC13-P |
| AC-14 | 00136V: checkbox | TC13-P |
| AC-15 | 00136V: preview mengikuti pilihan | TC13-P |
| AC-16 | 00136V: urutan dapat diubah dan diikuti hasil import | TC14-P, TC50-E |
| AC-17 | 00136V: tanpa pilihan ditolak | TC39-N |
| AC-18 | 00136V: role lain tidak dapat mengakses halaman atau proses | TC38-N |
| AC-19 | 00131J AC 2: simpan ditolak bila field wajib kosong | TC23-N, TC24-N |
| AC-20 | 00131J AC 5: Deskripsi boleh kosong | TC11-P |
| AC-21 | 00131J AC 7–8: status tersimpan dan data tampil benar saat diedit | TC04-P |
| AC-22 | 00131J AC 9: role lain tidak dapat mengakses | TC37-N |

### Keterlacakan Dokumen Acuan

| Acuan | Aturan (ringkas) | Dicakup oleh |
|---|---|---|
| 00131J AC 1, 3, 6 | Materi, Alokasi JP, Sub Materi di form kompetensi | — **Tidak dicakup**: digantikan 00133A (dikelola di Mapping Materi) |
| 00131J AC 4 | Kelompok Jenjang dari master | TC03-P |
| 00133A Constraint 6–7 | Urutan bawaan dan 20 baris per halaman | — **Tidak dicakup** untuk pagination: butuh lebih dari 20 kompetensi, sedangkan kombinasi nama × kelompok terbatas; urutan di TC01-P |
| 001466 Goal 7 | Materi tidak duplikat walau punya JP daring dan luring | TC17-P |
| 001466 Goal 10 | Materi dan Sub Materi opsional | TC18-P |
| 0013RT jenis kuis | Jenis kuis dan jenis paket dicocokkan | TC22-P |
| 0013RT spasi elemen | Perbaikan jarak tampilan | — **Tidak dicakup**: kosmetik di luar modul |
| 0012TE, 0012V7, 0012VA | Skor per kompetensi | — **Tidak dicakup**: di luar regresi master data |

## Pre-Condition
1. Sesi tersimpan berlaku untuk admin, fasilitator, instruktur, peserta (`tests/support/helpers/save-auth-state.ts <role>`)
2. Masuk menu Data Master → Kompetensi
3. Enam kompetensi asli dan tiga Nama Kompetensi asli (Pedagogik, Profesional, Umum) **hanya boleh dibaca**: tidak diubah, dinonaktifkan, atau dihapus
4. Data uji memakai Nama Kompetensi baru berawalan `QA` yang dibuat spec
5. Kursus uji milik admin, disiapkan tester (2026-12-29):
   - **K-DASMEN** "Kursus DASMEN SD 29 Des 2026 1" (`55c7ea40-bc5a-41df-a3e7-9ed95a09b8d4`): TC13-P sampai TC15-P, TC20-P, TC21-P, TC35-N, TC38-N, TC39-N, TC40-N, TC41-N, TC50-E
   - **K-SEMUA** "Kursus SEMUA SD 29 Des 2026 2" (`69d7bcbf-329e-4a16-9670-4e6e6965540b`): TC22-P, TC51-E
   - Keduanya sudah berisi Bagian 1 bawaan (termasuk kuis); konten bawaan **tidak diubah atau dihapus**, cleanup hanya menghapus yang dibuat spec
   - **K-FASIL** "Kursus Fasilitator 29 Desember 2026" (`f9e788e0-9814-41cc-8210-10d25b6a5317`, milik fasilitator, kelompok SEMUA): TC16-P; sudah berisi Bagian1 bawaan (termasuk kuis) yang **tidak diubah atau dihapus**
   - K-DASMEN dan K-SEMUA tidak tampil di akun fasilitator, sehingga dipakai sebagai "kursus orang lain" di TC38-N
6. TC42-N: pengiriman request simpan hanya ke kursus uji yang kelasnya sudah dimulai; bila tidak ada, cukup verifikasi tombol disabled dan bagian request ditandai ⛔

## User Role
Admin (utama); Fasilitator (import); Instruktur dan Peserta (uji penolakan akses)

## User Login Data
username: lihat `tests/fixtures/credentials.ts` (gitignored), role admin / fasilitator / instruktur / peserta
password: lihat `tests/fixtures/credentials.ts`; login lewat sesi tersimpan (Turnstile)

## Test Data
- Nama Kompetensi: `QA Kompetensi <RUN_ID>`
- Kompetensi: nama di atas pada kelompok DASMEN (utama), PAUD, dan Semua
- Materi: `QA Materi <RUN_ID>` A (Daring 2, Luring 4), B (Daring 3, Luring 0); sub materi `QA Sub <RUN_ID>`
- Soal paket: paket QA baru atau paket draf milik QA; paket asli tidak diubah
- Payload keamanan: `<script>alert(1)</script>`, `' OR '1'='1`

**Lifecycle**: `afterAll (delete via UI)` — urutan: soal QA, Bagian hasil import, sub materi, materi, kompetensi, Nama Kompetensi. Kursus QA tidak bisa dihapus lewat UI dan dipakai ulang.

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 5,6 menit (1 worker, run ulang setelah perbaikan) |
| **Total Test Cases** | 52 |
| **Browser** | Chromium Desktop Chrome 1280×720 |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-29 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 52 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **52** |

**Result**: 52/52 Pass (100%), termasuk 17 TC P1 (TC42-N diverifikasi sebagian, bagian request ⛔). TC21-P semula Fail, Pass setelah diperbaiki developer.

## Tiket / Reference
[#00131J](https://sentric.impstudio.id/ticket/00131J/), [#00133A](https://sentric.impstudio.id/ticket/00133A/), [#0013FO](https://sentric.impstudio.id/ticket/0013FO/), [#0013CU](https://sentric.impstudio.id/ticket/0013CU/), [#0014A8](https://sentric.impstudio.id/ticket/0014A8/), [#00136V](https://sentric.impstudio.id/ticket/00136V/), [#0013WK](https://sentric.impstudio.id/ticket/0013WK/), [#001466](https://sentric.impstudio.id/ticket/001466/), [#00134L](https://sentric.impstudio.id/ticket/00134L/), [#0013RT](https://sentric.impstudio.id/ticket/0013RT/), [#00132C](https://sentric.impstudio.id/ticket/00132C/)

## Tracker
Feature

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Daftar kompetensi | Daftar tampil per kompetensi per kelompok | Hanya baca data asli | 1. Login admin<br>2. Buka Data Master → Kompetensi<br>3. Pindah tab Semua, PAUD, DASMEN, DIKSUS | Judul "Kompetensi"; kolom Kompetensi, Kelompok / Berlaku Untuk, Materi, Total JP, Status, Aksi; tidak ada pasangan nama+kelompok ganda; urut kelompok lalu nama; footer jumlah dan catatan "Total JP hanya menghitung materi berstatus Aktif" | Hasilnya sama | 2.9s | Positive | Pass | P2 | AC-1, Flow 1 |
| TC02-P | Nama Kompetensi | Tambah dan ubah Nama Kompetensi | Halaman Daftar Nama Kompetensi | 1. Buka `/moderation/kompetensi/kategori/`<br>2. Tambah `QA Kompetensi <RUN_ID>`<br>3. Ubah namanya lalu Simpan<br>4. Buka form Tambah Kompetensi | Nama tampil di daftar dengan nilai terbaru dan muncul di dropdown "Nama kompetensi" | Hasilnya sama | 2.6s | Positive | Pass | P2 | Flow 6 |
| TC03-P | Tambah kompetensi | Tambah kompetensi DASMEN | Jalur utama | 1. Klik Tambah Kompetensi<br>2. Pilih Nama QA dan kelompok DASMEN, isi Deskripsi<br>3. Simpan<br>4. Kembali ke daftar | Diarahkan ke Mapping Materi kompetensi baru; di daftar tampil chip DASMEN beserta jenjangnya, pill "Belum ada materi", status Aktif | Hasilnya sama | 3.6s | Positive | Pass | P1 | Flow 2, Flow 7, Flow 26, AC-4 |
| TC04-P | Edit kompetensi | Ubah deskripsi dan status | Dropdown terisi otomatis, status nonaktif | 1. Edit kompetensi QA<br>2. Periksa nilai awal, ubah Deskripsi, matikan Aktif, Simpan<br>3. Buka Mapping Materi dan filter status Nonaktif<br>4. Aktifkan kembali | Form terisi nilai tersimpan; banner "Kompetensi ini nonaktif — materinya tidak muncul sebagai pilihan saat menyusun pembelajaran."; baris pudar dan muncul di filter Nonaktif; nilai tetap benar saat dibuka lagi | Hasilnya sama | 4.6s | Positive | Pass | P2 | AC-8, AC-21, Flow 4, Flow 7, Flow 26 |
| TC05-P | Mapping Materi | Tambah dua materi dan hitung JP | Rumus JP | 1. Buka Mapping Materi kompetensi QA<br>2. Tambah materi A (Daring 2, Luring 4) dan B (Daring 3, Luring 0) | Total materi A 6 dan B 3; kartu Total JP 9, Daring 5, Luring 4, Materi Aktif 2; daftar utama menampilkan 9 JP, Daring 5, Luring 4 | Hasilnya sama | 3.4s | Positive | Pass | P1 | AC-2, AC-6, Flow 3, Flow 4 |
| TC06-P | Mapping Materi | Tambah sub materi | Baris anak tanpa JP | 1. Klik tambah sub materi pada materi A<br>2. Isi nama, Simpan | Sub materi tampil sebagai baris anak tanpa kolom JP dan konten; jumlah sub materi bertambah; Total JP tidak berubah | Hasilnya sama | 2.5s | Positive | Pass | P2 | AC-7, Flow 4 |
| TC07-P | Mapping Materi | Ubah dan hapus materi dan sub materi | Kartu ikut diperbarui | 1. Ubah JP materi B<br>2. Hapus sub materi<br>3. Hapus materi tambahan sementara | Nilai baru tersimpan; dialog konfirmasi tampil sebelum hapus; kartu dan daftar utama menyesuaikan | Hasilnya sama | 7.8s | Positive | Pass | P2 | Flow 4 |
| TC08-P | Pencarian | Cari lewat materi dan sub materi | Case-insensitive | 1. Cari nama materi QA dengan huruf kecil, Enter<br>2. Cari nama sub materi QA, klik Cari | Baris kompetensi QA muncul dengan baris "Cocok di: …" dan highlight | Hasilnya sama | 2.7s | Positive | Pass | P2 | AC-3, Flow 1 |
| TC09-P | Navigasi | Kembali mempertahankan filter | Query string daftar | 1. Atur kata kunci, status, tab DASMEN<br>2. Buka Mapping Materi<br>3. Klik "Kembali ke daftar kompetensi" | Kata kunci, status, dan tab tetap sama | Hasilnya sama | 2.6s | Positive | Pass | P3 | AC-5, Flow 5 |
| TC10-P | Kelompok Semua | Tambah kompetensi kelompok Semua | Opsi baru 0013CU | 1. Tambah kompetensi QA dengan kelompok Semua<br>2. Lihat daftar, tab Semua, dan header Mapping Materi<br>3. Buka Edit | Tersimpan; label "Semua" konsisten di daftar, header, dan form Edit | Hasilnya sama | 3.2s | Positive | Pass | P2 | Flow 8 |
| TC11-P | Kelompok belum bermateri | Ubah kelompok kompetensi tanpa materi | Deskripsi dikosongkan sekaligus | 1. Edit kompetensi QA tanpa materi<br>2. Ganti kelompok PAUD menjadi Semua, kosongkan Deskripsi<br>3. Simpan | Dropdown kelompok aktif; perubahan tersimpan tanpa error | Hasilnya sama | 4.8s | Positive | Pass | P2 | Flow 9, AC-20 |
| TC12-P | Hapus kompetensi | Hapus kompetensi tanpa materi dan belum dipakai | Jalur utama hapus | 1. Klik Hapus pada kompetensi QA kosong<br>2. Konfirmasi | Dialog "Hapus kompetensi?" tampil; setelah konfirmasi ada notifikasi sukses dan baris hilang | Hasilnya sama | 4.7s | Positive | Pass | P1 | Flow 11, Flow 12 |
| TC13-P | Import (admin) | Pilih kompetensi dan lihat preview | Kelompok terkunci DASMEN (KEP-036) | 1. Admin buka Konten kursus QA<br>2. Klik Import Master Kompetensi<br>3. Pilih moda Daring, centang kompetensi QA | Kelompok terkunci sesuai kursus; kompetensi QA menampilkan nama, jumlah materi, detail, total JP Daring; preview muncul dan mengikuti centang | Hasilnya sama | 4.9s | Positive | Pass | P2 | Flow 14, Flow 15, Flow 16, AC-10, AC-11, AC-13, AC-14, AC-15 |
| TC14-P | Import (admin) | Import dengan urutan diubah | Hasil di Kelola Konten | 1. Di preview, tukar urutan materi<br>2. Klik Import ke Kelola Konten<br>3. Buka Konten kursus | Terbentuk Bagian = kompetensi, Materi sesuai urutan preview, Pelajaran = sub materi bertipe PDF | Hasilnya sama | 6.1s | Positive | Pass | P1 | Flow 17, Flow 18, Flow 19, AC-16 |
| TC15-P | Import (admin) | Hasil import bisa diedit | Bagian, materi, pelajaran | 1. Ubah judul Bagian, Materi, dan Pelajaran hasil import<br>2. Muat ulang halaman<br>3. Buka Data Master | Perubahan tersimpan di kursus; master Kompetensi tidak berubah | Hasilnya sama | 12.6s | Positive | Pass | P2 | Flow 20 |
| TC16-P | Import (fasilitator) | Fasilitator import ke kursus sendiri | Jalur sama dengan TC14-P | 1. Login fasilitator<br>2. Buka Konten kursus miliknya<br>3. Import kompetensi QA | Halaman import terbuka; konten terimpor di kursus tersebut | Hasilnya sama | 8.0s | Positive | Pass | P2 | Flow 14, AC-10 |
| TC17-P | Soal paket (admin) | Tambah soal dengan kompetensi, materi, sub materi | Cascading dan tanpa duplikat | 1. Buka detail paket QA DASMEN, Tambah Soal<br>2. Pilih kompetensi QA, materi A, sub materi<br>3. Isi soal lengkap, Simpan | Materi dan Sub Materi aktif berurutan dan hanya berisi milik pilihan induk; materi A muncul satu kali; soal tersimpan | Hasilnya sama | 20.3s | Positive | Pass | P1 | Flow 21 |
| TC18-P | Soal paket (admin) | Edit soal terisi otomatis | Materi opsional | 1. Edit soal TC17-P<br>2. Periksa nilai, kosongkan Materi, Simpan<br>3. Buka lagi | Nilai tersimpan terisi otomatis; soal tersimpan tanpa Materi dan Sub Materi | Hasilnya sama | 5.6s | Positive | Pass | P2 | Flow 22 |
| TC19-P | Daftar kompetensi | Filter status dan tab digabung dengan pencarian | Filter kombinasi (tanpa acuan tertulis: kombinasi filter) | 1. Pilih tab DASMEN, status Aktif, isi kata kunci QA<br>2. Klik Cari | Hanya kompetensi yang memenuhi ketiga syarat tampil; jumlah pada footer sesuai | Hasilnya sama | 2.1s | Positive | Pass | P2 | - |
| TC20-P | Kuis kursus (smoke) | Tambah Pertanyaan memakai dropdown berjenjang | Filter kelompok kursus | 1. Buka kuis di kursus QA DASMEN, Tambah Pertanyaan<br>2. Buka dropdown Kompetensi<br>3. Pilih kompetensi QA, materi, sub materi, Simpan | Hanya kompetensi kelompok kursus (dan Semua); Materi dan Sub Materi nonaktif sebelum induk dipilih; nilai tersimpan | Hasilnya sama | 11.8s | Positive | Pass | P2 | Flow 23 |
| TC21-P | Kuis kursus (smoke) | Pengaturan Quiz menampilkan jumlah dan bobot | Field readonly | 1. Buka Pengaturan Quiz kuis TC20-P<br>2. Tambah lalu hapus satu soal | Jumlah Soal dan Total Bobot Nilai readonly dan berubah sesuai soal; opsi Kompetensi berasal dari master | Hasilnya sama | 11.8s; semula Fail (hapus soal 404), diperbaiki developer | Positive | Pass | P2 | Flow 25 |
| TC22-P | Kuis kursus Semua (smoke) | Kompetensi dan paket tersedia di kursus Semua | Bug 0013RT | 1. Buka kuis pada kursus berjenjang Semua<br>2. Lihat dropdown Kompetensi dan Paket Soal<br>3. Ganti jenis kuis ke Pre test | Kompetensi aktif semua kelompok tampil; paket yang mencakup semua kelompok dapat dipilih; paket berjenis lain tidak bisa dipasang | Hasilnya sama | 11.8s; cakupan kelompok paket yang dipilih tidak diperiksa terpisah | Positive | Pass | P2 | Flow 24 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC23-N | Validasi kompetensi | Nama kompetensi tidak dipilih | Field wajib | 1. Tambah Kompetensi<br>2. Pilih kelompok saja, Simpan | Ditolak dengan pesan pada field Nama kompetensi; tidak ada data baru | Hasilnya sama | 3.7s | Negative | Pass | P2 | Flow 7, AC-19 |
| TC24-N | Validasi kompetensi | Kelompok jenjang tidak dipilih | Field wajib | 1. Tambah Kompetensi<br>2. Pilih Nama saja, Simpan | Ditolak dengan pesan pada field Kelompok jenjang | Hasilnya sama | 2.0s | Negative | Pass | P2 | AC-19 |
| TC25-N | Validasi kompetensi | Kompetensi ganda pada kelompok sama | Integritas data | 1. Tambah kompetensi dengan Nama QA + DASMEN yang sudah ada | Ditolak dengan pesan duplikat; daftar tetap satu baris | Hasilnya sama | 2.5s | Negative | Pass | P1 | AC-1 |
| TC26-N | Validasi Nama Kompetensi | Nama kosong atau hanya spasi | Field wajib | 1. Tambah Nama Kompetensi kosong, Simpan<br>2. Isi spasi saja, Simpan | Tiap percobaan menampilkan pesan validasi pada field Nama kompetensi dan tidak menambah baris di daftar | Hasilnya sama | 9.6s | Negative | Pass | P2 | Flow 6 |
| TC27-N | Validasi Nama Kompetensi | Nama duplikat | ⚠️ aturan tidak tertulis di tiket (error guessing: duplikat) | 1. Tambah Nama `pedagogik` (huruf kecil) | Ditolak; tidak ada baris ganda | Hasilnya sama | 1.5s | Negative | Pass | P2 | Flow 6 |
| TC28-N | Integritas Nama Kompetensi | Hapus Nama yang dipakai kompetensi | ⚠️ aturan tidak tertulis di tiket; integritas referensi | 1. Klik Hapus pada Nama QA yang masih dipakai<br>2. Terima konfirmasi | Ditolak dengan pesan; kompetensi terkait tetap utuh | Hasilnya sama | 2.9s | Negative | Pass | P1 | Flow 6 |
| TC29-N | Validasi materi | JP Daring dan Luring sama-sama 0 | Syarat jumlah ≥ 1 | 1. Tambah materi Daring 0, Luring 0<br>2. Simpan | Ditolak; materi tidak dibuat | Hasilnya sama | 3.1s | Negative | Pass | P2 | AC-9 |
| TC30-N | Validasi materi | JP di luar rentang atau bukan angka | 101, -1, huruf | 1. Tambah materi Daring 101<br>2. Ulangi -1<br>3. Ketik huruf | Ketiganya ditolak, termasuk bila atribut HTML dilewati | Hasilnya sama | 5.7s | Negative | Pass | P2 | AC-9 |
| TC31-N | Keamanan input | Payload XSS pada deskripsi, materi, dan Nama | Output harus di-escape (error guessing: XSS) | 1. Isi payload script pada ketiga field<br>2. Buka daftar, Mapping Materi, dan import | Tampil sebagai teks literal atau ditolak; tidak ada dialog alert | Hasilnya sama | 5.9s | Negative | Pass | P1 | - |
| TC32-N | Keamanan input | SQL injection pencarian dan id tidak valid | Termasuk 404 | 1. Cari `' OR '1'='1`<br>2. Buka `/moderation/kompetensi/999999/materi/` | Pencarian kosong "Tidak ada kompetensi yang cocok" tanpa error 500; id tidak valid 404 dengan tautan kembali | Hasilnya sama | 0.9s | Negative | Pass | P1 | AC-8 |
| TC33-N | Kelompok terkunci | Ubah kelompok kompetensi bermateri | UI dan server | 1. Edit kompetensi QA bermateri<br>2. Kirim POST edit dengan `kelompok` lain | Dropdown disabled dengan keterangan; request ditolak; kelompok tidak berubah | Hasilnya sama | 2.0s | Negative | Pass | P1 | Flow 10 |
| TC34-N | Hapus kompetensi | Hapus kompetensi bermateri | KEP-035, tiga jalur (acuan KEP-035) | 1. Klik Hapus di daftar lalu konfirmasi<br>2. Cek tombol Hapus di modal Edit<br>3. Kirim POST delete langsung | Semua jalur ditolak dengan pesan; kompetensi dan materi tetap ada (KEP-035) | Hasilnya sama | 6.7s | Negative | Pass | P1 | KEP-035 |
| TC35-N | Hapus kompetensi | Hapus kompetensi yang dipakai kursus | Validasi backend | 1. Setelah TC14-P, klik Hapus pada kompetensi QA<br>2. Kirim POST delete langsung | Ditolak dengan pesan sudah dipakai di Program Kursus; data tetap ada | Hasilnya sama | 9.7s | Negative | Pass | P1 | Flow 13 |
| TC36-N | Hapus kompetensi | Batal pada dialog konfirmasi | Tidak ada perubahan | 1. Klik Hapus<br>2. Klik Batal | Dialog tertutup; data tetap ada | Hasilnya sama | 2.3s | Negative | Pass | P2 | Flow 11 |
| TC37-N | Hak akses | Role lain membuka halaman master | Fasilitator, Instruktur, Peserta, tanpa login | 1. Buka daftar, Nama Kompetensi, Mapping Materi, create<br>2. Ulangi tiap role dan tanpa sesi | Role lain 403; tanpa sesi diarahkan ke login; menu tidak tampil | Hasilnya sama | 6.9s | Negative | Pass | P1 | AC-22 |
| TC38-N | Hak akses import | Role atau pemilik tidak berhak | Halaman dan proses simpan | 1. Instruktur dan peserta GET halaman import<br>2. Fasilitator membuka import kursus orang lain<br>3. POST ke `import-kompetensi/simpan/` | Semua ditolak 403/404; konten kursus tidak berubah | Hasilnya sama | 11.0s | Negative | Pass | P1 | AC-10, AC-18 |
| TC39-N | Validasi import | Import tanpa kompetensi terpilih | Pesan error | 1. Buka halaman import, jangan centang<br>2. Coba Import | Tidak terimpor; tampil "Pilih minimal satu kompetensi untuk diimpor." | Hasilnya sama | 7.3s | Negative | Pass | P2 | AC-17, Flow 16 |
| TC40-N | Filter import | Kompetensi dan materi nonaktif tidak tampil | Hanya aktif | 1. Nonaktifkan materi B lalu kompetensi QA<br>2. Buka halaman import<br>3. Aktifkan kembali | Item nonaktif tidak tampil di list maupun preview | Hasilnya sama | 11.5s | Negative | Pass | P2 | AC-12, Flow 15 |
| TC41-N | Integritas import | Payload import dimanipulasi | Kompetensi kelompok lain atau nonaktif (error guessing: manipulasi payload) | 1. Ubah hidden `payload` memuat kompetensi PAUD<br>2. Submit ke kursus DASMEN | Server menolak; tidak ada konten masuk | Hasilnya sama | 10.3s | Negative | Pass | P1 | - |
| TC42-N | Aturan import | Import setelah kelas dimulai | KEP-036 (acuan KEP-036) | 1. Buka import kursus yang kelasnya sudah dimulai (hanya baca)<br>2. POST simpan memakai kursus QA yang kelasnya sudah dimulai | Tombol disabled dengan teks "Import tidak bisa dilakukan setelah kelas dimulai."; request ditolak (KEP-036) | Hasilnya sama untuk tombol disabled dan teks. ⛔ Request simpan tidak dikirim (tidak ada kursus uji QA yang kelasnya sudah dimulai, Pre-Condition 6) | 1.4s; diverifikasi sebagian | Negative | Pass | P1 | KEP-036 |
| TC43-N | Integritas soal | Sub materi milik materi lain | Validasi server | 1. Simpan soal dengan id sub materi milik materi B pada materi A lewat request | Ditolak; soal tidak tersimpan dengan relasi salah | Hasilnya sama | 7.0s | Negative | Pass | P2 | Flow 22 |
| TC44-N | Validasi materi | Nama materi dan sub materi kosong | Field wajib (error guessing: field wajib materi, tidak tertulis di tiket) | 1. Simpan materi tanpa nama<br>2. Simpan sub materi tanpa nama | Tiap percobaan menampilkan pesan validasi pada field nama; jumlah materi dan sub materi tidak bertambah | Hasilnya sama | 6.4s | Negative | Pass | P2 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC45-E | Batas JP | Nilai batas diterima | BVA | 1. Simpan materi (0,1), (1,0), (100,100)<br>2. Hapus kembali | Ketiganya tersimpan dan total benar | Hasilnya sama | 9.3s | Edge Case | Pass | P2 | AC-9 |
| TC46-E | Batas panjang | Nama 200 dan 150 karakter, deskripsi 500 | Sesuai maxlength (error guessing: maxlength dari form) | 1. Isi materi 200, Nama Kompetensi 150, deskripsi 500 karakter<br>2. Kirim satu karakter lebih lewat request | Nilai batas tersimpan dan layout tidak rusak; kelebihan ditolak tanpa error 500 | Hasilnya sama | 6.9s | Edge Case | Pass | P3 | - |
| TC47-E | Perhitungan JP | Materi nonaktif tidak dihitung | Total hanya materi aktif | 1. Nonaktifkan materi B<br>2. Lihat kartu dan daftar<br>3. Aktifkan kembali | Total JP, Daring, Luring, dan Materi Aktif hanya menghitung materi aktif | Hasilnya sama | 4.7s | Edge Case | Pass | P2 | AC-2, AC-6 |
| TC48-E | Aksi ganda | Klik ganda Simpan kompetensi | (error guessing: klik ganda) | 1. Isi form Tambah Kompetensi<br>2. Klik Simpan dua kali cepat | Hanya satu data dibuat; tidak ada error | Hasilnya sama | 3.1s | Edge Case | Pass | P1 | - |
| TC49-E | Reset berjenjang | Ganti kompetensi dan materi | Soal paket | 1. Pilih kompetensi, materi, sub materi<br>2. Ganti materi<br>3. Ganti kompetensi | Sub Materi direset saat materi diganti; Materi dan Sub Materi direset saat kompetensi diganti | Hasilnya sama | 3.9s | Edge Case | Pass | P2 | Flow 21 |
| TC50-E | Urutan import | Ubah urutan preview tidak mengubah master | Constraint 00136V | 1. Ubah urutan materi di preview lalu kembalikan urutan atau batalkan<br>2. Buka Mapping Materi | Urutan master tetap; tombol reset urutan mengembalikan urutan awal | Hasilnya sama | 4.1s | Edge Case | Pass | P2 | Flow 17, AC-16 |
| TC51-E | Moda kosong | Kelompok tanpa JP pada moda terpilih | Empty state | 1. Buka import K-SEMUA, pilih kelompok PAUD<br>2. Pilih moda tanpa JP pada data master | Empty state menyebut belum ada kompetensi aktif untuk moda dan kelompok tersebut; bila data QA membuatnya berisi, hanya materi ber-JP > 0 yang tampil | Hasilnya sama | 1.9s | Edge Case | Pass | P3 | AC-12, Flow 15 |
| TC52-E | Dropdown soal | Kompetensi nonaktif tidak ditawarkan | Dampak status (error guessing: dampak status nonaktif) | 1. Nonaktifkan kompetensi QA<br>2. Buka Tambah Soal paket<br>3. Aktifkan kembali | Kompetensi QA dan materinya tidak muncul sebagai pilihan | Hasilnya sama | 7.8s | Edge Case | Pass | P2 | - |

---

## Test Coverage Analysis

**Prioritas**: P1 17 · P2 32 · P3 3 (rubrik risk-based-prioritization) — P1: TC03-P, TC05-P, TC12-P, TC14-P, TC17-P, TC25-N, TC28-N, TC31-N, TC32-N, TC33-N, TC34-N, TC35-N, TC37-N, TC38-N, TC41-N, TC42-N, TC48-E

### Functional Coverage
✅ **Master data** - daftar, pencarian, Nama Kompetensi, tambah/ubah/hapus, Mapping Materi, perhitungan JP
✅ **Pemakai data** - Import Master Kompetensi, soal paket, kuis kursus (smoke)

### Technical Coverage
✅ **Hak akses** - UI dan request langsung untuk tiap role
✅ **Integritas** - duplikat, kelompok terkunci, hapus data terpakai, payload dimanipulasi

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (39 total)

Video per TC ada di `videos/<TC-ID>.webm`. Bukti sebelum perbaikan: `videos/TC21-P-sebelum-fix.webm`, `traces/TC21-P-sebelum-fix.zip`, dan `screenshots/positive-35-bug-edit-soal-kuis-404.png`.

#### TC01-P — Daftar tampil per kompetensi per kelompok

**Expected Result**: Judul "Kompetensi"; kolom Kompetensi, Kelompok / Berlaku Untuk, Materi, Total JP, Status, Aksi; tidak ada pasangan nama+kelompok ganda; urut kelompok lalu nama; footer jumlah dan catatan "Total JP hanya menghitung materi berstatus Aktif"

![daftar](./screenshots/positive-01-daftar.png)
_Step 1: daftar_

#### TC02-P — Tambah dan ubah Nama Kompetensi

**Expected Result**: Nama tampil di daftar dengan nilai terbaru dan muncul di dropdown "Nama kompetensi"

![nama ditambah](./screenshots/positive-02-nama-ditambah.png)
_Step 2: nama ditambah_

![nama diubah](./screenshots/positive-03-nama-diubah.png)
_Step 3: nama diubah_

#### TC03-P — Tambah kompetensi DASMEN

**Expected Result**: Diarahkan ke Mapping Materi kompetensi baru; di daftar tampil chip DASMEN beserta jenjangnya, pill "Belum ada materi", status Aktif

![form tambah](./screenshots/positive-04-form-tambah.png)
_Step 4: form tambah_

![mapping materi baru](./screenshots/positive-05-mapping-materi-baru.png)
_Step 5: mapping materi baru_

#### TC04-P — Ubah deskripsi dan status

**Expected Result**: Form terisi nilai tersimpan; banner "Kompetensi ini nonaktif — materinya tidak muncul sebagai pilihan saat menyusun pembelajaran."; baris pudar dan muncul di filter Nonaktif; nilai tetap benar saat dibuka lagi

![banner nonaktif](./screenshots/positive-06-banner-nonaktif.png)
_Step 6: banner nonaktif_

![filter nonaktif](./screenshots/positive-07-filter-nonaktif.png)
_Step 7: filter nonaktif_

#### TC05-P — Tambah dua materi dan hitung JP

**Expected Result**: Total materi A 6 dan B 3; kartu Total JP 9, Daring 5, Luring 4, Materi Aktif 2; daftar utama menampilkan 9 JP, Daring 5, Luring 4

![kartu jp](./screenshots/positive-08-kartu-jp.png)
_Step 8: kartu jp_

![daftar total jp](./screenshots/positive-09-daftar-total-jp.png)
_Step 9: daftar total jp_

#### TC06-P — Tambah sub materi

**Expected Result**: Sub materi tampil sebagai baris anak tanpa kolom JP dan konten; jumlah sub materi bertambah; Total JP tidak berubah

![sub materi](./screenshots/positive-10-sub-materi.png)
_Step 10: sub materi_

#### TC07-P — Ubah dan hapus materi dan sub materi

**Expected Result**: Nilai baru tersimpan; dialog konfirmasi tampil sebelum hapus; kartu dan daftar utama menyesuaikan

![materi diubah](./screenshots/positive-11-materi-diubah.png)
_Step 11: materi diubah_

![konfirmasi hapus sub](./screenshots/positive-12-konfirmasi-hapus-sub.png)
_Step 12: konfirmasi hapus sub_

#### TC08-P — Cari lewat materi dan sub materi

**Expected Result**: Baris kompetensi QA muncul dengan baris "Cocok di: …" dan highlight

![cari materi](./screenshots/positive-13-cari-materi.png)
_Step 13: cari materi_

![cari sub materi](./screenshots/positive-14-cari-sub-materi.png)
_Step 14: cari sub materi_

#### TC09-P — Kembali mempertahankan filter

**Expected Result**: Kata kunci, status, dan tab tetap sama

![kembali](./screenshots/positive-15-kembali.png)
_Step 15: kembali_

#### TC10-P — Tambah kompetensi kelompok Semua

**Expected Result**: Tersimpan; label "Semua" konsisten di daftar, header, dan form Edit

![tab semua](./screenshots/positive-16-tab-semua.png)
_Step 16: tab semua_

![header semua](./screenshots/positive-17-header-semua.png)
_Step 17: header semua_

#### TC11-P — Ubah kelompok kompetensi tanpa materi

**Expected Result**: Dropdown kelompok aktif; perubahan tersimpan tanpa error

![kelompok diubah](./screenshots/positive-18-kelompok-diubah.png)
_Step 18: kelompok diubah_

#### TC12-P — Hapus kompetensi tanpa materi dan belum dipakai

**Expected Result**: Dialog "Hapus kompetensi?" tampil; setelah konfirmasi ada notifikasi sukses dan baris hilang

![konfirmasi hapus](./screenshots/positive-19-konfirmasi-hapus.png)
_Step 19: konfirmasi hapus_

![sesudah hapus](./screenshots/positive-20-sesudah-hapus.png)
_Step 20: sesudah hapus_

#### TC13-P — Pilih kompetensi dan lihat preview

**Expected Result**: Kelompok terkunci sesuai kursus; kompetensi QA menampilkan nama, jumlah materi, detail, total JP Daring; preview muncul dan mengikuti centang

![import pratinjau](./screenshots/positive-20-import-pratinjau.png)
_Step 21: import pratinjau_

#### TC14-P — Import dengan urutan diubah

**Expected Result**: Terbentuk Bagian = kompetensi, Materi sesuai urutan preview, Pelajaran = sub materi bertipe PDF

![import urutan diubah](./screenshots/positive-21-import-urutan-diubah.png)
_Step 22: import urutan diubah_

![import hasil](./screenshots/positive-22-import-hasil.png)
_Step 23: import hasil_

#### TC15-P — Hasil import bisa diedit

**Expected Result**: Perubahan tersimpan di kursus; master Kompetensi tidak berubah

![hasil import diedit](./screenshots/positive-23-hasil-import-diedit.png)
_Step 24: hasil import diedit_

![master tidak berubah](./screenshots/positive-24-master-tidak-berubah.png)
_Step 25: master tidak berubah_

#### TC16-P — Fasilitator import ke kursus sendiri

**Expected Result**: Halaman import terbuka; konten terimpor di kursus tersebut

![fasilitator pratinjau](./screenshots/positive-25-fasilitator-pratinjau.png)
_Step 26: fasilitator pratinjau_

![fasilitator hasil](./screenshots/positive-26-fasilitator-hasil.png)
_Step 27: fasilitator hasil_

#### TC17-P — Tambah soal dengan kompetensi, materi, sub materi

**Expected Result**: Materi dan Sub Materi aktif berurutan dan hanya berisi milik pilihan induk; materi A muncul satu kali; soal tersimpan

![tambah soal berlabel](./screenshots/positive-27-tambah-soal-berlabel.png)
_Step 28: tambah soal berlabel_

![soal tersimpan](./screenshots/positive-28-soal-tersimpan.png)
_Step 29: soal tersimpan_

#### TC18-P — Edit soal terisi otomatis

**Expected Result**: Nilai tersimpan terisi otomatis; soal tersimpan tanpa Materi dan Sub Materi

![edit soal terisi](./screenshots/positive-29-edit-soal-terisi.png)
_Step 30: edit soal terisi_

![soal tanpa materi](./screenshots/positive-30-soal-tanpa-materi.png)
_Step 31: soal tanpa materi_

#### TC19-P — Filter status dan tab digabung dengan pencarian

**Expected Result**: Hanya kompetensi yang memenuhi ketiga syarat tampil; jumlah pada footer sesuai

![filter gabungan](./screenshots/positive-28-filter-gabungan.png)
_Step 32: filter gabungan_

#### TC20-P — Tambah Pertanyaan memakai dropdown berjenjang

**Expected Result**: Hanya kompetensi kelompok kursus (dan Semua); Materi dan Sub Materi nonaktif sebelum induk dipilih; nilai tersimpan

![kuis dropdown berjenjang](./screenshots/positive-31-kuis-dropdown-berjenjang.png)
_Step 33: kuis dropdown berjenjang_

![kuis soal tersimpan](./screenshots/positive-32-kuis-soal-tersimpan.png)
_Step 34: kuis soal tersimpan_

#### TC21-P — Pengaturan Quiz menampilkan jumlah dan bobot

**Expected Result**: Jumlah Soal dan Total Bobot Nilai readonly dan berubah sesuai soal; opsi Kompetensi berasal dari master

![pengaturan sebelum](./screenshots/positive-33-pengaturan-sebelum.png)
_Step 35: pengaturan sebelum_

![pengaturan setelah tambah](./screenshots/positive-34-pengaturan-setelah-tambah.png)
_Step 36: pengaturan setelah tambah_

![pengaturan setelah hapus](./screenshots/positive-35-pengaturan-setelah-hapus.png)
_Step 37: pengaturan setelah hapus_

#### TC22-P — Kompetensi dan paket tersedia di kursus Semua

**Expected Result**: Kompetensi aktif semua kelompok tampil; paket yang mencakup semua kelompok dapat dipilih; paket berjenis lain tidak bisa dipasang

![kuis semua paket](./screenshots/positive-36-kuis-semua-paket.png)
_Step 38: kuis semua paket_

![kuis pretest tanpa paket](./screenshots/positive-37-kuis-pretest-tanpa-paket.png)
_Step 39: kuis pretest tanpa paket_

---

## Test Execution Details

### TC01-P: Daftar tampil per kompetensi per kelompok (2.9s)
**Step-by-Step Execution:**
1. ✅ Login admin
2. ✅ Buka Data Master → Kompetensi
3. ✅ Pindah tab Semua, PAUD, DASMEN, DIKSUS

**Performance**: selesai dalam 2.9s
**Reliability**: Pass pada run final

### TC02-P: Tambah dan ubah Nama Kompetensi (2.6s)
**Step-by-Step Execution:**
1. ✅ Buka `/moderation/kompetensi/kategori/`
2. ✅ Tambah `QA Kompetensi <RUN_ID>`
3. ✅ Ubah namanya lalu Simpan
4. ✅ Buka form Tambah Kompetensi

**Performance**: selesai dalam 2.6s
**Reliability**: Pass pada run final

### TC03-P: Tambah kompetensi DASMEN (3.6s)
**Step-by-Step Execution:**
1. ✅ Klik Tambah Kompetensi
2. ✅ Pilih Nama QA dan kelompok DASMEN, isi Deskripsi
3. ✅ Simpan
4. ✅ Kembali ke daftar

**Performance**: selesai dalam 3.6s
**Reliability**: Pass pada run final

### TC04-P: Ubah deskripsi dan status (4.6s)
**Step-by-Step Execution:**
1. ✅ Edit kompetensi QA
2. ✅ Periksa nilai awal, ubah Deskripsi, matikan Aktif, Simpan
3. ✅ Buka Mapping Materi dan filter status Nonaktif
4. ✅ Aktifkan kembali

**Performance**: selesai dalam 4.6s
**Reliability**: Pass pada run final

### TC05-P: Tambah dua materi dan hitung JP (3.4s)
**Step-by-Step Execution:**
1. ✅ Buka Mapping Materi kompetensi QA
2. ✅ Tambah materi A (Daring 2, Luring 4) dan B (Daring 3, Luring 0)

**Performance**: selesai dalam 3.4s
**Reliability**: Pass pada run final

### TC06-P: Tambah sub materi (2.5s)
**Step-by-Step Execution:**
1. ✅ Klik tambah sub materi pada materi A
2. ✅ Isi nama, Simpan

**Performance**: selesai dalam 2.5s
**Reliability**: Pass pada run final

### TC07-P: Ubah dan hapus materi dan sub materi (7.8s)
**Step-by-Step Execution:**
1. ✅ Ubah JP materi B
2. ✅ Hapus sub materi
3. ✅ Hapus materi tambahan sementara

**Performance**: selesai dalam 7.8s
**Reliability**: Pass pada run final

### TC08-P: Cari lewat materi dan sub materi (2.7s)
**Step-by-Step Execution:**
1. ✅ Cari nama materi QA dengan huruf kecil, Enter
2. ✅ Cari nama sub materi QA, klik Cari

**Performance**: selesai dalam 2.7s
**Reliability**: Pass pada run final

### TC09-P: Kembali mempertahankan filter (2.6s)
**Step-by-Step Execution:**
1. ✅ Atur kata kunci, status, tab DASMEN
2. ✅ Buka Mapping Materi
3. ✅ Klik "Kembali ke daftar kompetensi"

**Performance**: selesai dalam 2.6s
**Reliability**: Pass pada run final

### TC10-P: Tambah kompetensi kelompok Semua (3.2s)
**Step-by-Step Execution:**
1. ✅ Tambah kompetensi QA dengan kelompok Semua
2. ✅ Lihat daftar, tab Semua, dan header Mapping Materi
3. ✅ Buka Edit

**Performance**: selesai dalam 3.2s
**Reliability**: Pass pada run final

### TC11-P: Ubah kelompok kompetensi tanpa materi (4.8s)
**Step-by-Step Execution:**
1. ✅ Edit kompetensi QA tanpa materi
2. ✅ Ganti kelompok PAUD menjadi Semua, kosongkan Deskripsi
3. ✅ Simpan

**Performance**: selesai dalam 4.8s
**Reliability**: Pass pada run final

### TC12-P: Hapus kompetensi tanpa materi dan belum dipakai (4.7s)
**Step-by-Step Execution:**
1. ✅ Klik Hapus pada kompetensi QA kosong
2. ✅ Konfirmasi

**Performance**: selesai dalam 4.7s
**Reliability**: Pass pada run final

### TC13-P: Pilih kompetensi dan lihat preview (4.9s)
**Step-by-Step Execution:**
1. ✅ Admin buka Konten kursus QA
2. ✅ Klik Import Master Kompetensi
3. ✅ Pilih moda Daring, centang kompetensi QA

**Performance**: selesai dalam 4.9s
**Reliability**: Pass pada run final

### TC14-P: Import dengan urutan diubah (6.1s)
**Step-by-Step Execution:**
1. ✅ Di preview, tukar urutan materi
2. ✅ Klik Import ke Kelola Konten
3. ✅ Buka Konten kursus

**Performance**: selesai dalam 6.1s
**Reliability**: Pass pada run final

### TC15-P: Hasil import bisa diedit (12.6s)
**Step-by-Step Execution:**
1. ✅ Ubah judul Bagian, Materi, dan Pelajaran hasil import
2. ✅ Muat ulang halaman
3. ✅ Buka Data Master

**Performance**: selesai dalam 12.6s
**Reliability**: Pass pada run final

### TC16-P: Fasilitator import ke kursus sendiri (8.0s)
**Step-by-Step Execution:**
1. ✅ Login fasilitator
2. ✅ Buka Konten kursus miliknya
3. ✅ Import kompetensi QA

**Performance**: selesai dalam 8.0s
**Reliability**: Pass pada run final

### TC17-P: Tambah soal dengan kompetensi, materi, sub materi (20.3s)
**Step-by-Step Execution:**
1. ✅ Buka detail paket QA DASMEN, Tambah Soal
2. ✅ Pilih kompetensi QA, materi A, sub materi
3. ✅ Isi soal lengkap, Simpan

**Performance**: selesai dalam 20.3s
**Reliability**: Pass pada run final

### TC18-P: Edit soal terisi otomatis (5.6s)
**Step-by-Step Execution:**
1. ✅ Edit soal TC17-P
2. ✅ Periksa nilai, kosongkan Materi, Simpan
3. ✅ Buka lagi

**Performance**: selesai dalam 5.6s
**Reliability**: Pass pada run final

### TC19-P: Filter status dan tab digabung dengan pencarian (2.1s)
**Step-by-Step Execution:**
1. ✅ Pilih tab DASMEN, status Aktif, isi kata kunci QA
2. ✅ Klik Cari

**Performance**: selesai dalam 2.1s
**Reliability**: Pass pada run final

### TC20-P: Tambah Pertanyaan memakai dropdown berjenjang (11.8s)
**Step-by-Step Execution:**
1. ✅ Buka kuis di kursus QA DASMEN, Tambah Pertanyaan
2. ✅ Buka dropdown Kompetensi
3. ✅ Pilih kompetensi QA, materi, sub materi, Simpan

**Performance**: selesai dalam 11.8s
**Reliability**: Pass pada run final

### TC21-P: Pengaturan Quiz menampilkan jumlah dan bobot (11.8s)
**Step-by-Step Execution:**
1. ✅ Buka Pengaturan Quiz kuis TC20-P
2. ✅ Tambah lalu hapus satu soal

**Performance**: selesai dalam 11.8s
**Reliability**: Pass setelah perbaikan developer (semula Fail)

### TC22-P: Kompetensi dan paket tersedia di kursus Semua (11.8s)
**Step-by-Step Execution:**
1. ✅ Buka kuis pada kursus berjenjang Semua
2. ✅ Lihat dropdown Kompetensi dan Paket Soal
3. ✅ Ganti jenis kuis ke Pre test

**Performance**: selesai dalam 11.8s
**Reliability**: Pass pada run final

### TC23-N: Nama kompetensi tidak dipilih (3.7s)
**Step-by-Step Execution:**
1. ✅ Tambah Kompetensi
2. ✅ Pilih kelompok saja, Simpan

**Performance**: selesai dalam 3.7s
**Reliability**: Pass pada run final

### TC24-N: Kelompok jenjang tidak dipilih (2.0s)
**Step-by-Step Execution:**
1. ✅ Tambah Kompetensi
2. ✅ Pilih Nama saja, Simpan

**Performance**: selesai dalam 2.0s
**Reliability**: Pass pada run final

### TC25-N: Kompetensi ganda pada kelompok sama (2.5s)
**Step-by-Step Execution:**
1. ✅ Tambah kompetensi dengan Nama QA + DASMEN yang sudah ada

**Performance**: selesai dalam 2.5s
**Reliability**: Pass pada run final

### TC26-N: Nama kosong atau hanya spasi (9.6s)
**Step-by-Step Execution:**
1. ✅ Tambah Nama Kompetensi kosong, Simpan
2. ✅ Isi spasi saja, Simpan

**Performance**: selesai dalam 9.6s
**Reliability**: Pass pada run final

### TC27-N: Nama duplikat (1.5s)
**Step-by-Step Execution:**
1. ✅ Tambah Nama `pedagogik` (huruf kecil)

**Performance**: selesai dalam 1.5s
**Reliability**: Pass pada run final

### TC28-N: Hapus Nama yang dipakai kompetensi (2.9s)
**Step-by-Step Execution:**
1. ✅ Klik Hapus pada Nama QA yang masih dipakai
2. ✅ Terima konfirmasi

**Performance**: selesai dalam 2.9s
**Reliability**: Pass pada run final

### TC29-N: JP Daring dan Luring sama-sama 0 (3.1s)
**Step-by-Step Execution:**
1. ✅ Tambah materi Daring 0, Luring 0
2. ✅ Simpan

**Performance**: selesai dalam 3.1s
**Reliability**: Pass pada run final

### TC30-N: JP di luar rentang atau bukan angka (5.7s)
**Step-by-Step Execution:**
1. ✅ Tambah materi Daring 101
2. ✅ Ulangi -1
3. ✅ Ketik huruf

**Performance**: selesai dalam 5.7s
**Reliability**: Pass pada run final

### TC31-N: Payload XSS pada deskripsi, materi, dan Nama (5.9s)
**Step-by-Step Execution:**
1. ✅ Isi payload script pada ketiga field
2. ✅ Buka daftar, Mapping Materi, dan import

**Performance**: selesai dalam 5.9s
**Reliability**: Pass pada run final

### TC32-N: SQL injection pencarian dan id tidak valid (0.9s)
**Step-by-Step Execution:**
1. ✅ Cari `' OR '1'='1`
2. ✅ Buka `/moderation/kompetensi/999999/materi/`

**Performance**: selesai dalam 0.9s
**Reliability**: Pass pada run final

### TC33-N: Ubah kelompok kompetensi bermateri (2.0s)
**Step-by-Step Execution:**
1. ✅ Edit kompetensi QA bermateri
2. ✅ Kirim POST edit dengan `kelompok` lain

**Performance**: selesai dalam 2.0s
**Reliability**: Pass pada run final

### TC34-N: Hapus kompetensi bermateri (6.7s)
**Step-by-Step Execution:**
1. ✅ Klik Hapus di daftar lalu konfirmasi
2. ✅ Cek tombol Hapus di modal Edit
3. ✅ Kirim POST delete langsung

**Performance**: selesai dalam 6.7s
**Reliability**: Pass pada run final

### TC35-N: Hapus kompetensi yang dipakai kursus (9.7s)
**Step-by-Step Execution:**
1. ✅ Setelah TC14-P, klik Hapus pada kompetensi QA
2. ✅ Kirim POST delete langsung

**Performance**: selesai dalam 9.7s
**Reliability**: Pass pada run final

### TC36-N: Batal pada dialog konfirmasi (2.3s)
**Step-by-Step Execution:**
1. ✅ Klik Hapus
2. ✅ Klik Batal

**Performance**: selesai dalam 2.3s
**Reliability**: Pass pada run final

### TC37-N: Role lain membuka halaman master (6.9s)
**Step-by-Step Execution:**
1. ✅ Buka daftar, Nama Kompetensi, Mapping Materi, create
2. ✅ Ulangi tiap role dan tanpa sesi

**Performance**: selesai dalam 6.9s
**Reliability**: Pass pada run final

### TC38-N: Role atau pemilik tidak berhak (11.0s)
**Step-by-Step Execution:**
1. ✅ Instruktur dan peserta GET halaman import
2. ✅ Fasilitator membuka import kursus orang lain
3. ✅ POST ke `import-kompetensi/simpan/`

**Performance**: selesai dalam 11.0s
**Reliability**: Pass pada run final

### TC39-N: Import tanpa kompetensi terpilih (7.3s)
**Step-by-Step Execution:**
1. ✅ Buka halaman import, jangan centang
2. ✅ Coba Import

**Performance**: selesai dalam 7.3s
**Reliability**: Pass pada run final

### TC40-N: Kompetensi dan materi nonaktif tidak tampil (11.5s)
**Step-by-Step Execution:**
1. ✅ Nonaktifkan materi B lalu kompetensi QA
2. ✅ Buka halaman import
3. ✅ Aktifkan kembali

**Performance**: selesai dalam 11.5s
**Reliability**: Pass pada run final

### TC41-N: Payload import dimanipulasi (10.3s)
**Step-by-Step Execution:**
1. ✅ Ubah hidden `payload` memuat kompetensi PAUD
2. ✅ Submit ke kursus DASMEN

**Performance**: selesai dalam 10.3s
**Reliability**: Pass pada run final

### TC42-N: Import setelah kelas dimulai (1.4s)
**Step-by-Step Execution:**
1. ✅ Buka import kursus yang kelasnya sudah dimulai (hanya baca)
2. ⛔ POST simpan memakai kursus QA yang kelasnya sudah dimulai — tidak dijalankan

**Performance**: selesai dalam 1.4s
**Reliability**: Pass pada run final

### TC43-N: Sub materi milik materi lain (7.0s)
**Step-by-Step Execution:**
1. ✅ Simpan soal dengan id sub materi milik materi B pada materi A lewat request

**Performance**: selesai dalam 7.0s
**Reliability**: Pass pada run final

### TC44-N: Nama materi dan sub materi kosong (6.4s)
**Step-by-Step Execution:**
1. ✅ Simpan materi tanpa nama
2. ✅ Simpan sub materi tanpa nama

**Performance**: selesai dalam 6.4s
**Reliability**: Pass pada run final

### TC45-E: Nilai batas diterima (9.3s)
**Step-by-Step Execution:**
1. ✅ Simpan materi (0,1), (1,0), (100,100)
2. ✅ Hapus kembali

**Performance**: selesai dalam 9.3s
**Reliability**: Pass pada run final

### TC46-E: Nama 200 dan 150 karakter, deskripsi 500 (6.9s)
**Step-by-Step Execution:**
1. ✅ Isi materi 200, Nama Kompetensi 150, deskripsi 500 karakter
2. ✅ Kirim satu karakter lebih lewat request

**Performance**: selesai dalam 6.9s
**Reliability**: Pass pada run final

### TC47-E: Materi nonaktif tidak dihitung (4.7s)
**Step-by-Step Execution:**
1. ✅ Nonaktifkan materi B
2. ✅ Lihat kartu dan daftar
3. ✅ Aktifkan kembali

**Performance**: selesai dalam 4.7s
**Reliability**: Pass pada run final

### TC48-E: Klik ganda Simpan kompetensi (3.1s)
**Step-by-Step Execution:**
1. ✅ Isi form Tambah Kompetensi
2. ✅ Klik Simpan dua kali cepat

**Performance**: selesai dalam 3.1s
**Reliability**: Pass pada run final

### TC49-E: Ganti kompetensi dan materi (3.9s)
**Step-by-Step Execution:**
1. ✅ Pilih kompetensi, materi, sub materi
2. ✅ Ganti materi
3. ✅ Ganti kompetensi

**Performance**: selesai dalam 3.9s
**Reliability**: Pass pada run final

### TC50-E: Ubah urutan preview tidak mengubah master (4.1s)
**Step-by-Step Execution:**
1. ✅ Ubah urutan materi di preview lalu kembalikan urutan atau batalkan
2. ✅ Buka Mapping Materi

**Performance**: selesai dalam 4.1s
**Reliability**: Pass pada run final

### TC51-E: Kelompok tanpa JP pada moda terpilih (1.9s)
**Step-by-Step Execution:**
1. ✅ Buka import K-SEMUA, pilih kelompok PAUD
2. ✅ Pilih moda tanpa JP pada data master

**Performance**: selesai dalam 1.9s
**Reliability**: Pass pada run final

### TC52-E: Kompetensi nonaktif tidak ditawarkan (7.8s)
**Step-by-Step Execution:**
1. ✅ Nonaktifkan kompetensi QA
2. ✅ Buka Tambah Soal paket
3. ✅ Aktifkan kembali

**Performance**: selesai dalam 7.8s
**Reliability**: Pass pada run final

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByTestId("kompetensi-btn-create")`, `("kompetensi-input-q")`, `("kompetensi-select-status")`, `("kompetensi-btn-submit")` - daftar
- `getByTestId("kompetensi-form-select-kategori")`, `("kompetensi-form-select-kelompok")`, `("kompetensi-form-input-description")`, `("kompetensi-form-btn-submit")` - form kompetensi
- `getByTestId("kompetensi-row-link-mapping")`, `("kompetensi-row-btn-edit")`, `("kompetensi-row-btn-delete")`, `("kompetensi-confirm-btn-submit")` - aksi baris
- `getByTestId("kompetensi-materi-btn-add-materi")`, `("materi-form-input-name")`, `("materi-form-btn-submit")` - Mapping Materi
- `getByTestId("kategori-kompetensi-btn-create")`, `("kategori-kompetensi-input-name")` - Nama Kompetensi
- `getByTestId("courses-import-kompetensi-checkbox-kompetensi")`, `("courses-import-kompetensi-btn-submit")` - import
- `getByTestId("paket-question-form-select-kompetensi")`, `("paket-question-form-select-materi")`, `("paket-question-form-select-sub-materi")` - soal paket

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: 1280×720
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)
- Eksekusi: `--workers=1` (data dipakai berantai)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100%
- **Flakiness**: tidak ada pada run penuh
- **Retry Required**: 0 pada run penuh; selama penyusunan beberapa TC diulang karena perbaikan kode tes (locator), bukan karena aplikasi

### Code Quality
- ✅ TypeScript type safety
- ✅ Web-first assertions
- ✅ Screenshot hanya di TC positive
- ✅ Nama test sama dengan TC ID di laporan

---

## Recommendations & Findings

### ✅ Strengths
1. Hak akses ditolak di UI dan request langsung untuk tiap role (TC37-N, TC38-N).
2. Kompetensi bermateri atau terpakai kursus tidak bisa dihapus, dari daftar, modal, maupun request langsung (TC34-N, TC35-N; KEP-035).
3. Payload import yang dimanipulasi ditolak HTTP 400 (TC41-N).

### 🔍 Observations

1. **Sudah diperbaiki — soal di Pengaturan Quiz tidak bisa diubah maupun dihapus.** URL edit dan hapus semula berisi id kuis kosong dan dibalas 404. Pada run ulang 2026-12-29, hapus soal dibalas 200 (TC21-P) dan simpan edit dibalas 200 dengan bobot tersimpan (pemeriksaan terpisah di K-DASMEN dan K-SEMUA, akun admin). Role fasilitator dan instruktur belum diperiksa.
2. TC42-N: request simpan import setelah kelas dimulai belum diuji; perlu kursus uji QA yang kelasnya sudah dimulai.
3. Penyimpangan dari Test Data: TC17-P, TC18-P, TC43-N, TC49-E, TC52-E memakai kompetensi sementara **Pedagogik × Semua** (materi berawalan QA21), karena form soal paket hanya menawarkan Nama Kompetensi Pedagogik dan Profesional. Data itu dihapus lagi sesudah run.
4. Folder `screenshots/` ter-gitignore, sehingga gambar di laporan ini hanya tampil di mesin tester.

### 💡 Potential Improvements

1. Tambahkan TC edit soal kuis pada re-plan berikutnya; saat ini tidak ada TC yang mencakupnya.

---

## Conclusion

Regresi Data Master Kompetensi beserta pemakaiannya di import, soal paket, dan kuis menghasilkan 52 Pass dari 52 TC setelah developer memperbaiki edit dan hapus soal kuis.

### Key Results:
✅ 52/52 TC Pass
✅ Bug edit dan hapus soal kuis sudah diperbaiki

### Quality Assessment:
- **Functionality**: ✅ sesuai tiket
- **Performance**: ✅ tidak ada langkah yang lambat
- **User Experience**: ✅ tidak ada temuan terbuka

**Overall Status**: layak; sisa yang belum diuji hanya request import setelah kelas dimulai (TC42-N).

---

**Test File Location**: `tests/e2e/0021-master-kompetensi-test.spec.ts`
**Test Report Generated**: 2026-12-29
**QA Engineer**: Rakib
