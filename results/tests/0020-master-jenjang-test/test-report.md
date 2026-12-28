# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-28 17:58, version 2)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0020-master-jenjang-test`.
>
> 🔄 **Revisi v2 (2026-12-28)** — SuperAdmin = Admin (KEP-033); TC14-P dilewati dulu (KEP-034). TC: 1 diubah (TC14-P).

## TITLE NAME
Testing menu Data Master Jenjang

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-28

## Status
✅ FINAL — Test Completed

## Group Menu
Data Master

## Description
Memastikan CRUD master Jenjang (tiket 00131I) dan penyelarasan kode PAUD dengan SIAGA (tiket 00159H) berjalan dengan baik.

**Sumber validasi skenario**

0. Tiket [#00131I](https://sentric.impstudio.id/ticket/00131I/) — seluruh section (dibaca 2026-12-28; terpotong di MCP, dilengkapi salinan docs/tiket/00131I.md)
0. Tiket [#00159H](https://sentric.impstudio.id/ticket/00159H/) — seluruh section (dibaca 2026-12-28; terpotong di MCP, dilengkapi salinan docs/tiket/00159H.md)

Dokumen acuan lain: tidak dikonfigurasi. Label dan locator diambil dari capture staging 2026-12-28.

> Di LMS, SuperAdmin sama dengan role Admin (KEP-033).

### Flow Tiket

| # | Langkah Flow (00131I) | Dicakup oleh |
|---|---|---|
| Flow 1 | Buka menu Data Master → Jenjang | TC01-P |
| Flow 2 | Daftar Jenjang tampil | TC01-P |
| Flow 3 | Tambah: isi field, pilih kelompok, atur toggle, simpan | TC02-P, TC03-P, TC04-P |
| Flow 4 | Validasi, simpan, notifikasi sukses | TC02-P, TC03-P, TC04-P |
| Flow 5 | Ubah, ganti status, atau hapus | TC05-P, TC06-P, TC07-P, TC23-N, TC33-E, TC36-E |

### AC Tiket

| # | Kriteria (00131I) | Dicakup oleh |
|---|---|---|
| AC-1 | Menu Jenjang hanya untuk SuperAdmin | TC01-P, TC25-N, TC26-N, TC27-N, TC28-N |
| AC-2 | Tambah, lihat, ubah, hapus | TC01-P, TC02-P, TC04-P, TC05-P, TC07-P |
| AC-3 | Kode duplikat ditolak | TC19-N, TC20-N, TC21-N, TC35-E |
| AC-4 | Kelompok hanya PAUD, DASMEN, DIKSUS | TC04-P, TC22-N |
| AC-5 | Toggle status tersimpan | TC03-P, TC06-P |
| AC-6 | Field wajib kosong menampilkan validasi | TC15-N, TC16-N, TC17-N, TC18-N |

### Keterlacakan Dokumen Acuan

| Acuan | Aturan (ringkas) | Dicakup oleh |
|---|---|---|
| 00131I Constraint | Jenjang terpakai tidak boleh dihapus, cukup dinonaktifkan | TC23-N, TC36-E |
| 00131I Constraint | Status default Aktif | TC02-P |
| 00131I Goal | Jenjang Aktif menjadi referensi modul lain | TC09-P, TC24-N |
| 00159H Goal 1 | Kode PAUD menjadi TK, nama dan kelompok tetap | TC10-P |
| 00159H Goal 2 | Guru TK dari SIAGA dikenali dan mendapat paket soal | TC14-P |
| 00159H Goal 3 | Payload program PAUD/SEMUA membawa TK | TC12-P, TC13-P |
| 00159H Goal 4 | Berlaku lewat migrasi tanpa langkah manual | — **Tidak dicakup**: proses deployment, tidak teramati lewat UI (hanya hasilnya di TC10-P) |
| 00159H Goal 5 | User dan paket soal tidak kehilangan relasi | TC11-P, TC37-E |
| 00159H To Do | Migrasi idempoten dan reversible, test unit, dokumen | — **Tidak dicakup**: ranah test developer |

## Pre-Condition
1. Sesi tersimpan berlaku untuk admin, fasilitator, instruktur, peserta (`tests/support/helpers/save-auth-state.ts <role>`)
2. Masuk menu Data Master → Jenjang
3. Tujuh jenjang asli (SD, SMP, SMA, SMK, TK, SLB, DIKSUS) **hanya boleh dibaca**, tidak diubah, dinonaktifkan, atau dihapus
4. ⛔ TC14-P dilewati dulu: belum ada akun SIAGA guru berjenjang TK (KEP-034)

## User Role
SuperAdmin (akun admin); Fasilitator, Instruktur, Peserta untuk uji penolakan akses

## User Login Data
username: admin-ppkb-pai@impstudio.co.id
password: lihat tests/fixtures/credentials.ts

## Test Data
- Jenjang uji berawalan `QA20` + penanda waktu (maks 20 karakter), dibuat oleh spec
- Paket Soal uji berawalan `QA20` untuk TC23-N, TC36-E, TC37-E
- Data SIAGA: dibaca dari Log Pengiriman yang sudah ada; spec tidak menekan Kirim Ulang

**Lifecycle**: afterAll + explicit Delete TC

Urutan cleanup: hapus Paket Soal uji dulu, baru jenjang uji. Jalankan dengan `--workers=1`.

## Test Execution Summary

| Metric | Value |
|---|---|
| **Test Duration** | 127.9s |
| **Total Test Cases** | 38 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-28 |

## General Conclusion

| Status | Count |
|---|---|
| Ready to Test | 0 |
| Pass | 36 |
| Fail | 1 |
| Block | 1 |
| **Total Test Case** | **38** |

**Result**: 36 dari 37 TC yang dijalankan Pass (97.3%). 1 Fail (TC23-N, Bug), 1 Block (TC14-P).

## Tiket / Reference
[#00131I](https://sentric.impstudio.id/ticket/00131I/), [#00159H](https://sentric.impstudio.id/ticket/00159H/)

## Tracker
Feature

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC01-P | Daftar Jenjang | Menu dan tabel Jenjang tampil | SuperAdmin membuka menu Jenjang | 1. Login admin<br>2. Sidebar Data Master → Jenjang | Halaman /moderation/jenjang/ tampil dengan kolom Kode, Jenjang, Kelompok Jenjang, Status, Aksi; ada tombol Tambah Jenjang dan kotak Cari | Hasilnya sama | 1.3s | Positive | Pass | P2 | Flow 1, Flow 2, AC-1, AC-2 |
| TC02-P | Tambah Jenjang | Tambah jenjang DASMEN dengan status default | Jalur utama tambah data | 1. Klik Tambah Jenjang<br>2. Isi Kode unik berawalan QA20 dan nama jenjang<br>3. Pilih kelompok DASMEN, biarkan toggle<br>4. Simpan | Toggle Aktif tercentang secara default; muncul notifikasi sukses; baris baru tampil di daftar dengan status Aktif | Hasilnya sama | 1.4s | Positive | Pass | P1 | Flow 3, Flow 4, AC-2 |
| TC03-P | Tambah Jenjang | Tambah jenjang berstatus Tidak Aktif | Toggle dimatikan saat tambah | 1. Buka form Tambah<br>2. Isi data valid<br>3. Matikan toggle Aktif<br>4. Simpan | Data tersimpan dengan status Tidak Aktif | Hasilnya sama | 1.4s | Positive | Pass | P2 | Flow 3, Flow 4, AC-5 |
| TC04-P | Tambah Jenjang | Tambah jenjang kelompok PAUD dan DIKSUS | Kelas valid lain dari Kelompok Jenjang (EP) | 1. Tambah jenjang QA20 kelompok PAUD<br>2. Tambah jenjang QA20 kelompok DIKSUS | Keduanya tersimpan dengan kelompok sesuai pilihan | Hasilnya sama | 1.8s | Positive | Pass | P2 | Flow 3, Flow 4, AC-2, AC-4 |
| TC05-P | Ubah Jenjang | Ubah nama dan kelompok jenjang | Edit tanpa mengubah kode | 1. Klik Edit pada jenjang QA20<br>2. Ubah nama dan kelompok<br>3. Simpan Perubahan | Form terisi data lama; perubahan tersimpan dan tampil di daftar; kode sendiri tidak dianggap duplikat | Hasilnya sama | 2.1s | Positive | Pass | P1 | Flow 5, AC-2 |
| TC06-P | Status Jenjang | Toggle status lewat tombol di tabel | Aktif ke Tidak Aktif lalu kembali (Prioritas diturunkan: jalur edit utama sudah P1 di TC05-P) | 1. Klik tombol status pada baris jenjang QA20<br>2. Muat ulang<br>3. Klik lagi<br>4. Muat ulang | Status berubah Tidak Aktif lalu Aktif dan tetap sama setelah muat ulang | Hasilnya sama | 1.9s | Positive | Pass | P2 | Flow 5, AC-5 |
| TC07-P | Hapus Jenjang | Hapus jenjang yang belum dipakai | Konfirmasi lalu hapus (Prioritas diturunkan: hanya menyentuh data uji yang tidak direferensikan) | 1. Klik Hapus pada baris jenjang QA20<br>2. Setujui dialog konfirmasi<br>3. Muat ulang | Dialog menyebut nama jenjang; baris hilang dan tidak muncul lagi setelah muat ulang | Hasilnya sama | 1.5s | Positive | Pass | P2 | Flow 5, AC-2 |
| TC08-P | Pencarian | Cari berdasarkan kode dan nama | Kotak Cari; To Do tiket menyebut pencarian | 1. Cari dengan sebagian kode jenjang QA20<br>2. Cari dengan sebagian nama<br>3. Klik Reset | Hanya baris yang cocok tampil pada tiap pencarian; Reset menampilkan semua data | Hasilnya sama | 7.5s | Positive | Pass | P2 | 00131I |
| TC09-P | Referensi modul lain | Jenjang aktif baru menjadi pilihan di modul lain | Goal tiket: jenjang Aktif dipakai sebagai referensi | 1. Tambah jenjang QA20 DASMEN Aktif<br>2. Buka form Tambah Paket Soal<br>3. Buka form Tambah Kursus (tanpa menyimpan) | Jenjang QA20 muncul di dropdown Jenjang paket soal dan di pilihan jenjang DASMEN pada form kursus | Hasilnya sama | 2.6s | Positive | Pass | P1 | 00131I |
| TC10-P | Kode PAUD SIAGA | Master jenjang PAUD berkode TK | Hasil migrasi di staging; hanya membaca | 1. Buka daftar Jenjang<br>2. Cari baris kelompok PAUD | Ada satu baris berkode TK, nama TK-PAUD, kelompok PAUD, status Aktif; tidak ada baris berkode TK-PAUD | Hasilnya sama | 0.9s | Positive | Pass | P1 | 00159H |
| TC11-P | Kode PAUD SIAGA | Relasi paket soal dan akun PAUD tetap utuh | Hanya membaca data yang sudah ada | 1. Buka Paket Soal dengan filter jenjang PAUD<br>2. Buka form Edit Pengguna akun instruktur Nasional + TK-PAUD | Paket PAUD yang sudah ada tetap tampil dengan jenjang PAUD; akun instruktur tetap berjenjang TK-PAUD (tidak kosong) | Hasilnya sama. Kolom Jenjang paket PAUD menampilkan kode `TK` | 1.6s | Positive | Pass | P1 | 00159H |
| TC12-P | Payload SIAGA | Payload program kelompok PAUD membawa TK | Dibaca dari log yang sudah ada, tanpa Kirim Ulang | 1. Buka /moderation/log-siaga/<br>2. Buka Lihat payload pada program berkelompok PAUD yang dikirim setelah 2026-12-01 | kelompok_jenjang PAUD dan jenjang_mengajar bernilai ["TK"]; status pengiriman Terkirim | Hasilnya sama | 5.2s | Positive | Pass | P1 | 00159H |
| TC13-P | Payload SIAGA | Payload program SEMUA memuat TK, bukan TK-PAUD | Dibaca dari log yang sudah ada | 1. Buka Log Pengiriman SIAGA<br>2. Buka payload program berkelompok Semua yang dikirim setelah 2026-12-01 | jenjang_mengajar memuat TK dan tidak memuat TK-PAUD | Hasilnya sama | 5.4s | Positive | Pass | P2 | 00159H |
| TC14-P | SSO guru TK | Guru TK dari SIAGA dikenali dan mendapat paket soal | ⛔ Dilewati dulu (KEP-034): belum ada akun SIAGA guru berjenjang TK; diimplementasikan sebagai test.fixme | 1. Login lewat Masuk dengan SIAGA PAI memakai akun guru TK<br>2. Buka kursus PAUD yang berkuis paket<br>3. Buka kuis | Jenjang mengajar akun terisi TK-PAUD; kuis menampilkan soal, bukan "Paket soal belum tersedia" | Tidak dijalankan: belum ada akun SIAGA guru berjenjang TK (KEP-034) | test.fixme | Positive | Block | P1 | 00159H |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC15-N | Validasi form | Kode Jenjang kosong | Satu kelas invalid | 1. Form Tambah: isi nama dan kelompok, kosongkan Kode<br>2. Simpan | Muncul pesan validasi pada Kode; data tidak tersimpan | Hasilnya sama | 2.0s | Negative | Pass | P2 | AC-6 |
| TC16-N | Validasi form | Nama Jenjang kosong | Satu kelas invalid | 1. Isi Kode dan kelompok, kosongkan Jenjang<br>2. Simpan | Muncul pesan validasi pada Jenjang; data tidak tersimpan | Hasilnya sama | 1.3s | Negative | Pass | P2 | AC-6 |
| TC17-N | Validasi form | Kelompok Jenjang tidak dipilih | Satu kelas invalid | 1. Isi Kode dan nama, biarkan "Pilih Kelompok Jenjang"<br>2. Simpan | Muncul pesan validasi pada Kelompok Jenjang; data tidak tersimpan | Hasilnya sama | 1.1s | Negative | Pass | P2 | AC-6 |
| TC18-N | Validasi form | Field wajib hanya berisi spasi | Menembus atribut required di browser | 1. Isi Kode dan Jenjang dengan spasi saja<br>2. Pilih kelompok<br>3. Simpan | Server menolak dengan pesan validasi; tidak ada baris kosong | Hasilnya sama | 1.3s | Negative | Pass | P2 | AC-6 |
| TC19-N | Keunikan kode | Kode duplikat saat tambah | Memakai kode data uji, bukan kode asli | 1. Buat jenjang QA20-A<br>2. Tambah lagi dengan kode yang sama | Ditolak dengan pesan validasi kode sudah dipakai; hanya satu baris berkode tersebut | Hasilnya sama | 1.5s | Negative | Pass | P1 | AC-3 |
| TC20-N | Keunikan kode | Kode duplikat beda huruf besar/kecil | LMS mencocokkan kode tanpa membedakan huruf (00159H) (Prioritas diturunkan: varian TC19-N) | 1. Buat jenjang QA20-A<br>2. Tambah dengan kode qa20-a | Form tetap terbuka dengan pesan validasi pada Kode; daftar hanya memuat satu baris QA20-A | Hasilnya sama | 1.6s | Negative | Pass | P2 | AC-3 |
| TC21-N | Keunikan kode | Ubah kode menjadi kode milik jenjang lain | Duplikat lewat jalur edit | 1. Buat QA20-A dan QA20-B<br>2. Edit QA20-B, ubah kode menjadi QA20-A<br>3. Simpan | Ditolak dengan pesan validasi; kode QA20-B tidak berubah | Hasilnya sama | 2.4s | Negative | Pass | P1 | AC-3 |
| TC22-N | Kelompok Jenjang | Nilai kelompok di luar PAUD/DASMEN/DIKSUS | Dropdown dan request yang dimanipulasi | 1. Buka dropdown Kelompok Jenjang<br>2. Kirim form dengan nilai SEMUA lewat request langsung | Dropdown hanya berisi PAUD, DASMEN, DIKSUS (selain placeholder); request ditolak dan tidak ada data tersimpan | Hasilnya sama | 1.3s | Negative | Pass | P2 | AC-4 |
| TC23-N | Hapus Jenjang | Hapus jenjang yang sudah dipakai ditolak | Memakai jenjang dan paket data uji, bukan jenjang asli | 1. Buat jenjang QA20 DASMEN<br>2. Buat Paket Soal QA20 berjenjang itu<br>3. Klik Hapus pada jenjang dan setujui | Penghapusan ditolak dengan pesan bahwa jenjang dipakai; jenjang dan paket tetap ada | **Tidak sesuai (Bug).** Jenjang terhapus tanpa pesan penolakan (request hapus 200). Paket yang memakainya kehilangan jenjang: kolom Jenjang menjadi "—" dan form edit menunjukkan "Semua jenjang DASMEN" | 24.4s | Negative | Fail | P1 | Flow 5 |
| TC24-N | Referensi modul lain | Jenjang Tidak Aktif tidak muncul di modul lain | Teks di form: jenjang tidak aktif tidak muncul sebagai pilihan | 1. Nonaktifkan jenjang QA20 DASMEN<br>2. Buka form Tambah Paket Soal dan Tambah Kursus | Jenjang QA20 tidak ada di pilihan keduanya | Hasilnya sama | 3.6s | Negative | Pass | P2 | 00131I |
| TC25-N | Hak akses | Fasilitator tidak bisa membuka menu Jenjang | Penolakan UI | 1. Login fasilitator<br>2. Periksa navigasi<br>3. Buka /moderation/jenjang/ dan /moderation/jenjang/create/ | Menu Jenjang tidak tampil; kedua URL menjawab 403 | Hasilnya sama | 1.0s | Negative | Pass | P1 | AC-1 |
| TC26-N | Hak akses | Instruktur dan Peserta ditolak | Penolakan UI per role | 1. Login instruktur lalu buka /moderation/jenjang/<br>2. Ulangi sebagai peserta | Keduanya ditolak (403 atau dialihkan), data jenjang tidak tampil | Hasilnya sama | 1.2s | Negative | Pass | P1 | AC-1 |
| TC27-N | Hak akses | Tanpa login dialihkan ke halaman masuk | Akses anonim | 1. Tanpa sesi, buka /moderation/jenjang/ dan URL edit jenjang | Dialihkan ke /accounts/login/ dengan parameter next | Hasilnya sama | 1.0s | Negative | Pass | P1 | AC-1 |
| TC28-N | Hak akses | Request langsung tambah, toggle, hapus oleh non-admin | Sasaran hanya jenjang data uji | 1. Buat jenjang QA20<br>2. Dengan sesi fasilitator kirim POST ke URL create, toggle, dan delete beserta CSRF sesinya<br>3. Periksa daftar sebagai admin | Semua request ditolak (403); tidak ada data bertambah, berubah, atau terhapus | Hasilnya sama | 3.7s | Negative | Pass | P1 | AC-1 |
| TC29-N | Keamanan input | Payload XSS di nama jenjang tidak dieksekusi | Malicious input ringan | 1. Tambah jenjang QA20 bernama &lt;img src=x onerror=alert(1)><br>2. Lihat daftar, form edit, dialog hapus, dan form paket soal | Tampil sebagai teks literal atau ditolak; tidak ada skrip berjalan | Hasilnya sama | 5.5s | Negative | Pass | P1 | 00131I |
| TC30-N | Keamanan input | SQL injection pada pencarian | Malicious input ringan | 1. Cari dengan ' OR '1'='1 | Tidak ada data bocor atau error 500; tampil "Tidak ada jenjang ditemukan" | Hasilnya sama | 0.9s | Negative | Pass | P1 | 00131I |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC31-E | Batas panjang | Kode 20 dan nama 100 karakter diterima | BVA batas atas dari maxlength form | 1. Tambah jenjang dengan Kode tepat 20 dan nama tepat 100 karakter | Tersimpan utuh dan tampil di daftar | Hasilnya sama | 1.1s | Edge Case | Pass | P2 | 00131I |
| TC32-E | Batas panjang | Kode 21 dan nama 101 karakter tidak diterima | BVA batas+1, UI dan request langsung | 1. Ketik 21 dan 101 karakter di form<br>2. Kirim panjang yang sama lewat request langsung | Input UI berhenti di 20 dan 100; request langsung ditolak dengan validasi, bukan error 500 | Hasilnya sama | 1.6s | Edge Case | Pass | P2 | 00131I |
| TC33-E | Hapus Jenjang | Batal pada dialog konfirmasi hapus | Jalur alternatif hapus | 1. Klik Hapus pada jenjang QA20<br>2. Pilih Batal<br>3. Muat ulang | Baris jenjang QA20 tetap tampil di daftar dengan status yang sama setelah muat ulang | Hasilnya sama | 1.3s | Edge Case | Pass | P2 | Flow 5 |
| TC34-E | Pencarian | Pencarian tanpa hasil | Empty state | 1. Cari kata yang tidak ada | Tampil "Tidak ada jenjang ditemukan" beserta tautan Reset | Hasilnya sama | 1.0s | Edge Case | Pass | P3 | 00131I |
| TC35-E | Keunikan kode | Kode sama dengan spasi di depan/belakang | Normalisasi input (Prioritas diturunkan: varian TC19-N) | 1. Buat QA20-A<br>2. Tambah dengan kode " QA20-A " | Ditolak sebagai duplikat (spasi dipangkas) | Hasilnya sama | 1.5s | Edge Case | Pass | P2 | AC-3 |
| TC36-E | Status Jenjang | Nonaktifkan jenjang yang sedang dipakai | Constraint: cukup dinonaktifkan | 1. Jenjang QA20 dipakai Paket Soal QA20<br>2. Nonaktifkan jenjang<br>3. Buka daftar dan detail paket | Penonaktifan berhasil; paket tetap ada dan relasinya tidak hilang | Hasilnya sama | 2.9s | Edge Case | Pass | P2 | Flow 5 |
| TC37-E | Integritas relasi | Ubah kode jenjang yang sedang dipakai | Menirukan perubahan TK-PAUD menjadi TK pada data uji | 1. Jenjang QA20 dipakai Paket Soal QA20<br>2. Edit kode jenjang<br>3. Buka daftar dan form paket | Kode baru tersimpan; paket tetap tertaut ke jenjang yang sama | Hasilnya sama | 3.5s | Edge Case | Pass | P1 | 00159H |
| TC38-E | Daftar Jenjang | Pagination saat data banyak | ⚠️ ukuran halaman belum diketahui (saat ini 7 baris, kontrol halaman belum tampil) | 1. Tambah jenjang QA20 sampai kontrol halaman muncul (maks 25)<br>2. Pindah halaman<br>3. Hapus data uji | Kontrol halaman muncul; pindah halaman menampilkan baris lain tanpa duplikat | Hasilnya sama. 20 baris per halaman | 2.7s | Edge Case | Pass | P3 | 00131I |

---

## Test Coverage Analysis

**Prioritas**: P1 17 · P2 19 · P3 2 (rubrik risk-based-prioritization) — P1: TC02-P, TC05-P, TC09-P, TC10-P, TC11-P, TC12-P, TC14-P, TC19-N, TC21-N, TC23-N, TC25-N, TC26-N, TC27-N, TC28-N, TC29-N, TC30-N, TC37-E

### Functional Coverage
✅ **CRUD dan status** - tambah, ubah, hapus, toggle, pencarian, pagination
✅ **Validasi** - field wajib, keunikan kode, pilihan kelompok, batas panjang
✅ **Hak akses** - fasilitator, instruktur, peserta, anonim, request langsung
✅ **Integrasi** - kode TK di master, relasi data, payload SIAGA

### Technical Coverage
✅ **Referensi antar modul** - paket soal dan form kursus
✅ **Keamanan input ringan** - XSS dan SQL injection

---

## Test Artifacts

### Screenshots — Positive (13)

#### TC01-P — Menu dan tabel Jenjang tampil

**Expected Result**: Halaman /moderation/jenjang/ tampil dengan kolom Kode, Jenjang, Kelompok Jenjang, Status, Aksi; ada tombol Tambah Jenjang dan kotak Cari

![Menu dan tabel Jenjang tampil](./screenshots/positive-01-daftar-jenjang.png)

#### TC02-P — Tambah jenjang DASMEN dengan status default

**Expected Result**: Toggle Aktif tercentang secara default; muncul notifikasi sukses; baris baru tampil di daftar dengan status Aktif

![Tambah jenjang DASMEN dengan status default](./screenshots/positive-02-tambah-aktif.png)

#### TC03-P — Tambah jenjang berstatus Tidak Aktif

**Expected Result**: Data tersimpan dengan status Tidak Aktif

![Tambah jenjang berstatus Tidak Aktif](./screenshots/positive-03-tambah-tidak-aktif.png)

#### TC04-P — Tambah jenjang kelompok PAUD dan DIKSUS

**Expected Result**: Keduanya tersimpan dengan kelompok sesuai pilihan

![Tambah jenjang kelompok PAUD dan DIKSUS](./screenshots/positive-04-paud-diksus.png)

#### TC05-P — Ubah nama dan kelompok jenjang

**Expected Result**: Form terisi data lama; perubahan tersimpan dan tampil di daftar; kode sendiri tidak dianggap duplikat

![Ubah nama dan kelompok jenjang](./screenshots/positive-05-ubah.png)

#### TC06-P — Toggle status lewat tombol di tabel

**Expected Result**: Status berubah Tidak Aktif lalu Aktif dan tetap sama setelah muat ulang

![Toggle status lewat tombol di tabel](./screenshots/positive-06-toggle.png)

#### TC07-P — Hapus jenjang yang belum dipakai

**Expected Result**: Dialog menyebut nama jenjang; baris hilang dan tidak muncul lagi setelah muat ulang

![Hapus jenjang yang belum dipakai](./screenshots/positive-07-hapus.png)

#### TC08-P — Cari berdasarkan kode dan nama

**Expected Result**: Hanya baris yang cocok tampil pada tiap pencarian; Reset menampilkan semua data

![Cari berdasarkan kode dan nama](./screenshots/positive-08-cari-nama.png)

#### TC09-P — Jenjang aktif baru menjadi pilihan di modul lain

**Expected Result**: Jenjang QA20 muncul di dropdown Jenjang paket soal dan di pilihan jenjang DASMEN pada form kursus

![Jenjang aktif baru menjadi pilihan di modul lain](./screenshots/positive-09-referensi-kursus.png)

#### TC10-P — Master jenjang PAUD berkode TK

**Expected Result**: Ada satu baris berkode TK, nama TK-PAUD, kelompok PAUD, status Aktif; tidak ada baris berkode TK-PAUD

![Master jenjang PAUD berkode TK](./screenshots/positive-10-kode-tk.png)

#### TC11-P — Relasi paket soal dan akun PAUD tetap utuh

**Expected Result**: Paket PAUD yang sudah ada tetap tampil dengan jenjang PAUD; akun instruktur tetap berjenjang TK-PAUD (tidak kosong)

![Relasi paket soal dan akun PAUD tetap utuh](./screenshots/positive-11-paket-paud.png)

#### TC12-P — Payload program kelompok PAUD membawa TK

**Expected Result**: kelompok_jenjang PAUD dan jenjang_mengajar bernilai ["TK"]; status pengiriman Terkirim

![Payload program kelompok PAUD membawa TK](./screenshots/positive-12-log-siaga-paud.png)

#### TC13-P — Payload program SEMUA memuat TK, bukan TK-PAUD

**Expected Result**: jenjang_mengajar memuat TK dan tidak memuat TK-PAUD

![Payload program SEMUA memuat TK, bukan TK-PAUD](./screenshots/positive-13-log-siaga-semua.png)

### Bukti Bug TC23-N

![Sebelum: paket berjenjang data uji](./screenshots/bug-tc23-1-paket-sebelum.png)
_1. Paket soal memakai jenjang uji_

![Jenjang terhapus](./screenshots/bug-tc23-2-jenjang-terhapus.png)
_2. Jenjang yang sedang dipakai terhapus_

![Sesudah: jenjang paket kosong](./screenshots/bug-tc23-3-paket-sesudah.png)
_3. Kolom Jenjang paket menjadi "—"_

Video per TC: `videos/<TC-ID>.webm`; trace TC23-N: `traces/TC23-N.zip`.

---

## Test Execution Details

### TC01-P: Menu dan tabel Jenjang tampil (1.3s)
✅ Pass

### TC02-P: Tambah jenjang DASMEN dengan status default (1.4s)
✅ Pass

### TC03-P: Tambah jenjang berstatus Tidak Aktif (1.4s)
✅ Pass

### TC04-P: Tambah jenjang kelompok PAUD dan DIKSUS (1.8s)
✅ Pass

### TC05-P: Ubah nama dan kelompok jenjang (2.1s)
✅ Pass

### TC06-P: Toggle status lewat tombol di tabel (1.9s)
✅ Pass

### TC07-P: Hapus jenjang yang belum dipakai (1.5s)
✅ Pass

### TC08-P: Cari berdasarkan kode dan nama (7.5s)
✅ Pass

### TC09-P: Jenjang aktif baru menjadi pilihan di modul lain (2.6s)
✅ Pass

### TC10-P: Master jenjang PAUD berkode TK (0.9s)
✅ Pass

### TC11-P: Relasi paket soal dan akun PAUD tetap utuh (1.6s)
✅ Pass

### TC12-P: Payload program kelompok PAUD membawa TK (5.2s)
✅ Pass

### TC13-P: Payload program SEMUA memuat TK, bukan TK-PAUD (5.4s)
✅ Pass

### TC14-P: Guru TK dari SIAGA dikenali dan mendapat paket soal (test.fixme)
⛔ Block — Tidak dijalankan: belum ada akun SIAGA guru berjenjang TK (KEP-034)

### TC15-N: Kode Jenjang kosong (2.0s)
✅ Pass

### TC16-N: Nama Jenjang kosong (1.3s)
✅ Pass

### TC17-N: Kelompok Jenjang tidak dipilih (1.1s)
✅ Pass

### TC18-N: Field wajib hanya berisi spasi (1.3s)
✅ Pass

### TC19-N: Kode duplikat saat tambah (1.5s)
✅ Pass

### TC20-N: Kode duplikat beda huruf besar/kecil (1.6s)
✅ Pass

### TC21-N: Ubah kode menjadi kode milik jenjang lain (2.4s)
✅ Pass

### TC22-N: Nilai kelompok di luar PAUD/DASMEN/DIKSUS (1.3s)
✅ Pass

### TC23-N: Hapus jenjang yang sudah dipakai ditolak (24.4s)
❌ Fail — **Tidak sesuai (Bug).** Jenjang terhapus tanpa pesan penolakan (request hapus 200). Paket yang memakainya kehilangan jenjang: kolom Jenjang menjadi "—" dan form edit menunjukkan "Semua jenjang DASMEN"

### TC24-N: Jenjang Tidak Aktif tidak muncul di modul lain (3.6s)
✅ Pass

### TC25-N: Fasilitator tidak bisa membuka menu Jenjang (1.0s)
✅ Pass

### TC26-N: Instruktur dan Peserta ditolak (1.2s)
✅ Pass

### TC27-N: Tanpa login dialihkan ke halaman masuk (1.0s)
✅ Pass

### TC28-N: Request langsung tambah, toggle, hapus oleh non-admin (3.7s)
✅ Pass

### TC29-N: Payload XSS di nama jenjang tidak dieksekusi (5.5s)
✅ Pass

### TC30-N: SQL injection pada pencarian (0.9s)
✅ Pass

### TC31-E: Kode 20 dan nama 100 karakter diterima (1.1s)
✅ Pass

### TC32-E: Kode 21 dan nama 101 karakter tidak diterima (1.6s)
✅ Pass

### TC33-E: Batal pada dialog konfirmasi hapus (1.3s)
✅ Pass

### TC34-E: Pencarian tanpa hasil (1.0s)
✅ Pass

### TC35-E: Kode sama dengan spasi di depan/belakang (1.5s)
✅ Pass

### TC36-E: Nonaktifkan jenjang yang sedang dipakai (2.9s)
✅ Pass

### TC37-E: Ubah kode jenjang yang sedang dipakai (3.5s)
✅ Pass

### TC38-E: Pagination saat data banyak (2.7s)
✅ Pass

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium

### Locators Used
- `sidebar-admin-link-jenjang`, `jenjang-link-jenjang-create` (getByTestId) - navigasi
- `jenjang-input-q`, `jenjang-btn-submit` (getByTestId) - pencarian
- `jenjang-row-<id>`, `jenjang-row-btn-toggle`, `jenjang-row-link-jenjang-edit`, `jenjang-row-btn-jenjang-delete` (getByTestId) - baris tabel; hapus memakai dialog bawaan browser (hx-confirm)
- `jenjang-form-input-code`, `jenjang-form-input-name`, `jenjang-form-select-group`, `jenjang-form-input-is-active`, `jenjang-form-btn-submit` (getByTestId) - form
- `paket-form-select-jenjang`, `siaga-log-payload` (getByTestId) - modul lain

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Auth: storageState per role
- Trace: retain-on-failure
- Screenshots: only-on-failure

---

## Quality Metrics

- **Success Rate**: 97.3% (36/37 dijalankan)
- **Flakiness**: tidak ada pada dua run penuh terakhir
- **Retry Required**: 0 otomatis. Selama implementasi dua kesalahan kode test diperbaiki: asersi kolom jenjang (TC11-P) dan locator pagination (TC38-E)

---

## Recommendations & Findings

### ❌ Bug
**TC23-N — Jenjang yang sedang dipakai bisa dihapus (Severity: High).** Melanggar Constraint 00131I ("tidak boleh dihapus, cukup dinonaktifkan"). Paket soal yang memakainya kehilangan jenjang dan berubah menjadi "Semua jenjang DASMEN", tanpa peringatan. Dampak ke paket yang diterima peserta belum diuji. Saran: tolak hapus di server bila jenjang masih direferensikan.

### ✅ Strengths
1. Hak akses ditegakkan di UI dan di request langsung (403).
2. Keunikan kode ditolak termasuk beda huruf besar/kecil dan spasi.
3. Kode `TK` diterapkan di master dan payload SIAGA.

### 🔍 Observations
1. Hanya relasi paket soal yang diuji untuk hapus jenjang terpakai; relasi ke pengguna dan kursus belum.
2. Payload SIAGA diverifikasi dari log yang sudah ada (sejak 2026-12-01), tanpa pengiriman baru.

### 💡 Potential Improvements
1. Setelah perbaikan, jalankan ulang TC23-N dan tambahkan uji untuk relasi pengguna dan kursus.
2. Siapkan akun SIAGA guru TK untuk TC14-P.

---

## Conclusion

CRUD, validasi, dan hak akses master Jenjang serta penyelarasan kode TK berjalan sesuai tiket, kecuali satu hal: jenjang yang sedang dipakai masih bisa dihapus.

### Key Results:
✅ 36 Pass
❌ 1 Fail (TC23-N)
⛔ 1 Block (TC14-P)

### Quality Assessment:
- **Functionality**: ⚠️ Ada 1 bug integritas data
- **Performance**: ✅ Tidak ada kendala teramati
- **User Experience**: ✅ Pesan validasi jelas

**Overall Status**: Belum layak dinyatakan lulus sebelum TC23-N diperbaiki

---

**Test File Location**: `tests/e2e/0020-master-jenjang-test.spec.ts`
**Test Report Generated**: 2026-12-28
**QA Engineer**: Rakib
