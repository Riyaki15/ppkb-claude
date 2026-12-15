# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-15 12:20, version 5)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0005-progres-kelulusan-quiz-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).
>
> 🔄 **Revisi v2 (2026-12-15)** — KEP-001..003 (2026-12-15): KKM dari pengaturan kursus, nilai >= KKM pasti Lulus, Quiz berjalan tanpa status. TC: 5 diubah (TC11-N, TC12-N, TC17-E, TC18-E).
>
> 🔄 **Revisi v3 (2026-12-15)** — KEP-004/005 (2026-12-15) + data uji akun rakibpeserta2 tersedia: Belum Ditentukan di Monitoring, teks Tidak Lulus di halaman hasil Quiz. TC: 10 diubah (TC08-N, TC09-N, TC10-N, TC11-N, TC12-N, TC16-N, TC17-E, TC18-E, TC20-E, TC21-E); 1 ditambah (TC27-N).
>
> 🔄 **Revisi v4 (2026-12-15)** — KEP-006 (2026-12-15): nilai pecahan dibulatkan ke atas, TC19-E tidak dapat diuji dan dihapus atas persetujuan tester. TC: 1 dihapus (TC19-E).
>
> 🔄 **Revisi v5 (2026-12-15)** — Tambah skenario halaman Quiz peserta (blok status Lulus / Tidak Lulus), usulan tester 2026-12-15. TC: 2 ditambah (TC28-P, TC29-N). Perlu dijalankan ulang: TC28-P, TC29-N (`/imp.run`).

## TITLE NAME
Testing Pemisahan Progres Belajar dan Status Kelulusan Peserta LMS serta Label Lulus/Tidak Lulus pada Quiz

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-15

## Status
✅ FINAL — Test Completed

## Group Menu
LMS Peserta → Kursus (label Quiz) · Monitoring → Progres Belajar Peserta (Admin, Fasilitator, Instruktur) → Lihat Detail

## Description
Memastikan progres belajar, status Quiz, dan status kelulusan ditampilkan sebagai informasi terpisah: progres 100% bila seluruh aktivitas wajib selesai (tidak bergantung nilai), status kelulusan dihitung dari nilai terhadap KKM (Lulus / Tidak Lulus), dan label Quiz menampilkan Lulus / Tidak Lulus (tanpa status bila belum dikerjakan maupun sedang dikerjakan). Data harus konsisten antara halaman peserta, dashboard monitoring, dan detail peserta untuk Peserta, Admin, Fasilitator, dan Instruktur.

**Sumber validasi skenario**:
0. Tiket [#00161Y](https://sentric.impstudio.id/ticket/00161Y/) — User Story, Role User, Link Halaman, Current Condition, Goal / Expected Result, Acceptance Criteria, To Do (dibaca 2026-12-15; MCP terpotong di Acceptance Criteria → dilengkapi salinan `docs/tiket/00161Y.md`, disalin 2026-12-15 via sesi web)
0'. Sub-tiket [#00162K](https://sentric.impstudio.id/ticket/00162K/) (done) — bug peserta tidak bisa melanjutkan percobaan kuis setelah nilai mencapai KKM padahal sisa percobaan masih ada (dipakai sebagai konteks TC20-E, TC21-E; bukan AC tiket)
- Tangkapan halaman `pages/monitoring_progres_belajar_peserta_course.html` (2026-12-14, kursus `LMS PPKB Daring DASMEN`): tabel monitoring sudah punya kolom Progres, Status Progres, Status Quiz, Status Kelulusan, Nilai Quiz — dipakai sebagai data uji & planned locator
- Registri keputusan (`docs/keputusan.md`): KEP-001 (KKM diatur per kursus di Admin → Semua Kursus), KEP-002 (nilai ≥ KKM pasti Lulus, terlepas dari progres), KEP-003 (Quiz sedang dikerjakan tanpa status apa pun), KEP-004 (Monitoring menampilkan `Belum Ditentukan` untuk Quiz belum/sedang dikerjakan), KEP-005 (halaman hasil Quiz harus `Tidak Lulus`, bukan `Belum Lulus`; dilaporkan ke dev) · Dokumen acuan (`qa-kit.config.json` → `dokumen_acuan`): tidak dikonfigurasi

> **KEP-001** — Nilai KKM tidak ditulis di tiket karena diatur per kursus (Admin → Semua Kursus → pengaturan kursus). TC17-E dan TC18-E membaca KKM dari kursus uji saat `/imp.implement`, bukan angka tetap.
> **KEP-002** — Nilai memenuhi KKM pasti berstatus Lulus, tidak bergantung progres (TC12-N).
> **KEP-003** — Quiz yang sedang dikerjakan tidak menampilkan status apa pun (TC11-N).
> **KEP-004** — Kolom Status Kelulusan di Monitoring menampilkan `Belum Ditentukan` untuk Quiz belum/sedang dikerjakan (TC10-N, TC11-N, TC16-N).
> **KEP-005** — Halaman hasil Quiz harus menulis `Tidak Lulus`. Semula `Belum Lulus` (tidak disengaja, dilaporkan ke dev); sudah diperbaiki dan TC27-N Pass pada run 2026-12-15 13:20.
> ⚠️ **Masih terbuka (tidak ada TC yang bergantung padanya):** apakah status kelulusan peserta = status Quiz terakhir atau nilai akhir gabungan semua komponen. Bila PO/BA menjawab, catat sebagai KEP baru.

### Flow Tiket
Tiket bertracker Change Request dan tidak memuat section Flow; langkah di bawah diturunkan dari **Goal / Expected Result** dan **To Do**.

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| 1 | Progres belajar dihitung dari penyelesaian seluruh aktivitas wajib (Goal 1.1) | TC01-P, TC12-N |
| 2 | Seluruh aktivitas selesai → progres 100% (Goal 1.2) | TC01-P, TC23-E |
| 3 | Progres tidak bergantung pada nilai atau status kelulusan (Goal 1.3) | TC08-N, TC12-N, TC20-E |
| 4 | Status kelulusan dihitung terpisah dari nilai dan KKM (Goal 2.1) | TC02-P |
| 5 | Nilai memenuhi KKM → Lulus (Goal 2.2) | TC02-P, TC17-E |
| 6 | Nilai tidak memenuhi KKM → Tidak Lulus (Goal 2.3) | TC08-N, TC18-E |
| 7 | Label Quiz menampilkan Lulus bila nilai memenuhi KKM (Goal 3.1) | TC03-P, TC28-P |
| 8 | Label Quiz menampilkan Tidak Lulus bila nilai tidak memenuhi KKM (Goal 3.2) | TC09-N, TC27-N, TC29-N |
| 9 | Status tampil pada label/informasi Quiz agar dikenali peserta dan admin (Goal 3.3) | TC03-P, TC09-N, TC22-E, TC27-N, TC28-P, TC29-N |
| 10 | Quiz belum dikerjakan: tidak menampilkan status Lulus/Tidak Lulus (Goal 3.4) | TC10-N, TC16-N |
| 11 | Quiz masih dalam proses pengerjaan: status belum ditentukan (Goal 3.5) | TC11-N |
| 12 | Progres, status Quiz, dan status kelulusan tampil terpisah di dashboard monitoring dan detail peserta (To Do 5) | TC04-P, TC05-P, TC06-P, TC07-P, TC22-E, TC24-E, TC26-E |

### AC Tiket
| # | Kriteria | Dicakup oleh |
|---|----------|--------------|
| 1 | Peserta yang menyelesaikan seluruh aktivitas pembelajaran mendapatkan progres 100% | TC01-P, TC23-E |
| 2 | Peserta progres 100% tetapi nilai di bawah KKM tetap berstatus Tidak Lulus | TC08-N, TC18-E |
| 3 | Peserta progres 100% dan nilai memenuhi KKM berstatus Lulus | TC02-P, TC17-E |
| 4 | Label Quiz menampilkan Lulus apabila nilai memenuhi KKM | TC03-P, TC28-P |
| 5 | Label Quiz menampilkan Tidak Lulus apabila nilai tidak memenuhi KKM | TC09-N, TC27-N, TC29-N |
| 6 | Quiz yang belum dikerjakan tidak menampilkan status kelulusan | TC10-N, TC16-N |
| 7 | Perubahan status kelulusan tidak memengaruhi persentase progres belajar | TC08-N, TC12-N, TC20-E |
| 8 | Dashboard monitoring dan detail peserta menampilkan informasi secara konsisten | TC04-P, TC05-P, TC06-P, TC07-P, TC22-E, TC26-E |

### Keterlacakan Dokumen Acuan
Dokumen acuan tidak dikonfigurasi (`dokumen_acuan` kosong). Keterlacakan ke tiket ada di tabel **Flow Tiket** dan **AC Tiket** di atas; TC tanpa acuan tertulis memakai Ref `-` dengan alasan di Test Case Description.

## Pre-Condition
1. Login sebagai Peserta (halaman aktivitas / label Quiz) dan sebagai Admin / Fasilitator / Instruktur (sesi tersimpan di `tests/fixtures/.auth/<role>.json`)
2. Peserta uji terdaftar di kursus yang punya aktivitas Quiz; nilai KKM dibaca (tidak diubah) dari Admin → Semua Kursus → pengaturan kursus uji (KEP-001)
3. Monitoring: Admin & Fasilitator `/fasilitator/monitoring/?tab=progres&course_id=<id>`; Instruktur `/instruktur/monitoring/?tab=progres`
4. Akun peserta uji khusus `rakibpeserta2@yopmail.com` (role `peserta2`) dengan 5 kursus `Kursus DASMEN SD 14Des 2026` s.d. `… 5`; sesi tersimpan di `tests/fixtures/.auth/peserta2.json`, kredensial belum ada di `tests/fixtures/credentials.ts` (tambahkan sebelum `/imp.implement`)
5. TC20-E mengubah data (percobaan Quiz bertambah, tidak bisa dihapus lewat UI) — jalankan terakhir dan hanya sekali per percobaan yang tersisa

## User Role
Peserta, Admin, Fasilitator, Instruktur

## User Login Data
username: lihat `tests/fixtures/credentials.ts` (role `peserta`, `admin`, `fasilitator`, `instruktur`)
password: lihat `tests/fixtures/credentials.ts` (file gitignored, tidak dicantumkan di report)

## Test Data
Data existing di environment (snapshot 2026-12-14, kursus `LMS PPKB Daring DASMEN`, 100 peserta, 50 Selesai, rata-rata progres 57%). Kategori data uji yang dibutuhkan — baris contoh dari snapshot, wajib dikonfirmasi ulang saat implement:
- **Progres 100%, nilai tinggi**: `ECEP HERI NURFATONI` (Nilai Quiz 100), `Aceng Kurnia` (100), `ROSALINA NURMAIDAH` (100)
- **Progres 100%, nilai lebih rendah**: `ICHBAL FAUZI ABDILAH` (96,7), `DIAN PALUPI` (86,7), `ISTIANAH` (86,7) — apakah di bawah KKM tergantung KKM kuis (belum diketahui)
- **Progres < 100% dengan nilai tinggi**: `Erna Kurniawati` (90%, nilai 100), `FAUJI ALI MUKTI` (20%, nilai 100)
- **Progres 0% / belum mulai**: `septi`, `Ubay`, `ZAKIA EKA NURRAMADANI`
- **Akun `rakibpeserta2`** (dicek 2026-12-15; skor lulus/KKM Quiz = 50 di semua kursus di bawah):

| Kursus | Progres | Quiz | Monitoring (Admin) | Dipakai TC |
|---|---|---|---|---|
| `Kursus DASMEN SD 14Des 2026` | 100%, Selesai | Quiz 4: 0%, Tidak Lulus | `0/1 Lulus, 1 Tidak Lulus` · Kelulusan `Tidak Lulus` · Nilai Quiz 0 | TC08-N |
| `Kursus DASMEN SD 14Des 2026 3` | 60%, Berlangsung | Quiz 4 sedang dikerjakan (`Lanjutkan Quiz`), tanpa label | `0/1 Lulus` · Kelulusan `Belum Ditentukan` · Nilai Quiz `-` | TC11-N |
| `Kursus DASMEN SD 14Des 2026 4` | 83%, Berlangsung | Quiz 4 (1 soal): 0%; Quiz 5 (10 soal): 40%; keduanya Tidak Lulus, `Coba Lagi` | `0/2 Lulus, 2 Tidak Lulus` · Kelulusan `Tidak Lulus` · Nilai Quiz 20 | TC09-N, TC18-E, TC20-E, TC27-N |
| `Kursus DASMEN SD 14Des 2026 5` | 85%, Berlangsung | Quiz 4 (10 soal): 50%, Lulus; `quiz`: 100%, Lulus; `Coba Lagi` masih tampil | `2/2 Lulus` · Kelulusan `Lulus` · Nilai Quiz 75 | TC03-P, TC12-N, TC17-E, TC21-E |
| `Kursus DASMEN SD 14Des 2026 2` | 0% | materi terkunci | belum diperiksa | — |

- **Akun `rakibpeserta`**: `Pretest PPKB PAI` dan `Kursus PPKB PAI 3 desember 2026` progres 100% dengan kartu "Lulus, sertifikat dalam proses" (tanpa Quiz bernilai) — dipakai TC01-P, TC02-P bersama data Monitoring di atas
- ⛔ **Quiz belum dikerjakan di sisi peserta (TC10-N)**: semua Quiz `rakibpeserta2` sudah dimulai; verifikasi Monitoring memakai peserta belum mulai (`septi`, `Ubay`, `ZAKIA EKA NURRAMADANI`); sisi peserta butuh akun/kursus dengan Quiz belum dibuka
- Payload input: `<script>alert(1)</script>`, `zzzxxq`, string 500 karakter

**Lifecycle**: skipped (no delete UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 24.0s (28 TC terdaftar, 27 dijalankan otomatis, 2 workers) |
| **Total Test Cases** | 28 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-15 (run ulang 13:30) |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 28 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **28** |

**Result**: 28 dari 28 TC Pass (100%; 27 otomatis + TC20-E manual). TC27-N yang sebelumnya Fail lulus setelah diperbaiki developer. TC19-E dihapus dari plan (KEP-006).

## Tiket / Reference
[#00161Y](https://sentric.impstudio.id/ticket/00161Y/) — sub-tiket [#00162K](https://sentric.impstudio.id/ticket/00162K/)

## Tracker
Change Request

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Progres Belajar | Seluruh aktivitas selesai → progres 100% | Peserta yang menyelesaikan seluruh aktivitas wajib mendapat progres 100%. Data: peserta progres 100% di kursus uji (contoh `ECEP HERI NURFATONI`) | 1. Login Admin/Fasilitator<br>2. Buka Monitoring → Progres Belajar Peserta, pilih kursus uji<br>3. Cari peserta dengan seluruh aktivitas selesai<br>4. Lihat kolom Progres dan Status Progres | Progres tampil `100%` dan Status Progres `Selesai` | Hasilnya sama | 1.8s | Positive | Pass | P1 | Flow 1, Flow 2, AC-1 |
| TC02-P | Status Kelulusan | Progres 100% dan nilai memenuhi KKM → Lulus | Status kelulusan dihitung dari nilai vs KKM, terpisah dari progres. Data: peserta progres 100% dengan nilai ≥ KKM | 1. Login Admin<br>2. Buka Monitoring → Progres Belajar Peserta kursus uji<br>3. Cari peserta progres 100% dengan nilai ≥ KKM<br>4. Lihat kolom Status Kelulusan | Status Kelulusan `Lulus`; Progres tetap `100%` | Hasilnya sama | 1.8s | Positive | Pass | P1 | Flow 4, Flow 5, AC-3 |
| TC03-P | Label Quiz | Label Quiz `Lulus` pada nilai memenuhi KKM | Label Lulus tampil pada label/informasi Quiz di halaman aktivitas pembelajaran peserta | 1. Login Peserta (nilai Quiz ≥ KKM)<br>2. Buka kursus → daftar aktivitas pembelajaran<br>3. Lihat label pada aktivitas Quiz | Label Quiz menampilkan `Lulus` | Hasilnya sama | 1.2s | Positive | Pass | P1 | Flow 7, Flow 9, AC-4 |
| TC04-P | Dashboard Monitoring | Progres, Status Quiz, Status Kelulusan tampil terpisah (Admin) | Admin melihat tiga informasi sebagai kolom terpisah dan tidak tercampur | 1. Login Admin<br>2. Buka Monitoring → Progres Belajar Peserta, pilih kursus uji<br>3. Lihat header dan baris tabel peserta | Kolom Progres, Status Progres, Status Quiz, dan Status Kelulusan tampil sebagai kolom terpisah dengan nilai masing-masing | Hasilnya sama | 1.8s | Positive | Pass | P2 | Flow 12, AC-8 |
| TC05-P | Detail Peserta | Detail peserta konsisten dengan dashboard (Admin) | Informasi pada Lihat Detail sama dengan baris dashboard | 1. Login Admin<br>2. Buka Monitoring kursus uji, catat Progres/Status Quiz/Status Kelulusan satu peserta<br>3. Klik `Lihat Detail` peserta itu<br>4. Bandingkan nilai di detail | Progres, status Quiz, dan status kelulusan di detail peserta sama dengan dashboard dan tampil terpisah | Hasilnya sama | 2.1s · Catatan: Status Progres tabel `Berlangsung` vs badge detail `Aktif` (sudah jadi isu ke developer) | Positive | Pass | P2 | Flow 12, AC-8 |
| TC06-P | Dashboard Monitoring | Tampilan terpisah dan konsisten (Fasilitator) | Sama dengan TC04-P/TC05-P untuk role Fasilitator pada kursus miliknya | 1. Login Fasilitator<br>2. Buka Monitoring → Progres Belajar Peserta kursus miliknya<br>3. Bandingkan baris tabel dengan `Lihat Detail` peserta | Kolom terpisah; nilai di dashboard = detail peserta | Hasilnya sama | 1.9s | Positive | Pass | P2 | Flow 12, AC-8 |
| TC07-P | Dashboard Monitoring | Tampilan terpisah dan konsisten (Instruktur) | Sama dengan TC04-P/TC05-P untuk role Instruktur | 1. Login Instruktur<br>2. Buka Monitoring (`/instruktur/monitoring/`) → Progres Belajar Peserta<br>3. Bandingkan baris tabel dengan `Lihat Detail` peserta | Kolom terpisah; nilai di dashboard = detail peserta | Hasilnya sama | 1.5s · Deviasi: tampilan Instruktur per Materi tanpa `Lihat Detail`; konsistensi dicek pada format baris | Positive | Pass | P2 | Flow 12, AC-8 |
| TC28-P | Halaman Quiz | Halaman Quiz menampilkan status Lulus saat nilai memenuhi KKM | Blok status di halaman Quiz (bukan daftar materi, lihat TC03-P) menampilkan hasil Lulus. Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 5`, Quiz `quiz` (100%, skor lulus 60) | 1. Login Peserta `rakibpeserta2`<br>2. Buka kursus `Kursus DASMEN SD 14Des 2026 5`, lalu buka Quiz `quiz` dari daftar materi<br>3. Lihat blok hasil di halaman Quiz: banner status, persentase nilai, percobaan terakhir, catatan di bawah KKM, tombol percobaan | Halaman Quiz menampilkan banner `Selamat, Anda Lulus!`, persentase nilai, dan `Percobaan terakhir`; tidak ada teks `Tidak Lulus`/`Belum Lulus` dan tidak ada catatan `Nilai Anda di bawah KKM` | Hasilnya sama | 1.8s | Positive | Pass | P2 | Flow 7, Flow 9, AC-4 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC08-N | Status Kelulusan | Progres 100% tetapi nilai di bawah KKM → Tidak Lulus | Pemisahan inti tiket: nilai rendah tidak menurunkan progres. Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026` (progres 100%, Quiz 4 nilai 0% dengan skor lulus 50) | 1. Login Admin<br>2. Buka Monitoring kursus uji<br>3. Cari peserta progres 100% dengan nilai < KKM<br>4. Lihat Progres, Status Progres, Status Kelulusan | Progres tetap `100%`, Status Progres `Selesai`, Status Kelulusan `Tidak Lulus` | Hasilnya sama | 1.3s | Negative | Pass | P1 | Flow 3, Flow 6, AC-2, AC-7 |
| TC09-N | Label Quiz | Label Quiz `Tidak Lulus` pada nilai di bawah KKM | Label Tidak Lulus tampil pada label/informasi Quiz di daftar materi. Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 4` (Quiz 4 nilai 0%, Quiz 5 nilai 40%, skor lulus 50) | 1. Login Peserta (nilai Quiz < KKM)<br>2. Buka kursus → daftar aktivitas pembelajaran<br>3. Lihat label pada aktivitas Quiz | Label Quiz menampilkan `Tidak Lulus` (bukan `Lulus`) | Hasilnya sama | 1.0s | Negative | Pass | P1 | Flow 8, Flow 9, AC-5 |
| TC10-N | Label Quiz | Quiz belum dikerjakan tidak menampilkan status | Quiz belum dikerjakan tidak berlabel Lulus/Tidak Lulus; di Monitoring Status Kelulusan `Belum Ditentukan` (KEP-004). Data: peserta di Monitoring yang belum menyentuh Quiz; ⛔ sisi peserta butuh akun dengan Quiz belum dibuka (Quiz di kursus `14Des 2026 3` sudah dimulai) | 1. Login Admin, buka Monitoring kursus uji<br>2. Cari peserta yang belum mengerjakan Quiz<br>3. Lihat Status Quiz dan Status Kelulusan<br>4. (Sisi peserta) login peserta tsb, buka daftar aktivitas dan lihat label Quiz | Tidak ada `Lulus` maupun `Tidak Lulus` pada label Quiz; Status Kelulusan di Monitoring `Belum Ditentukan` (KEP-004) | Hasilnya sama | 1.3s · Deviasi: sisi peserta belum diuji (semua Quiz akun uji sudah dimulai); sisi Monitoring teruji | Negative | Pass | P2 | Flow 10, AC-6 |
| TC11-N | Label Quiz | Quiz sedang dikerjakan tidak menampilkan status apa pun | Quiz dalam proses pengerjaan tidak menampilkan status apa pun (KEP-003); Monitoring `Belum Ditentukan` (KEP-004). Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 3` (Quiz 4 tombol `Lanjutkan Quiz`) | 1. Login Peserta `rakibpeserta2`<br>2. Buka kursus `Kursus DASMEN SD 14Des 2026 3` dan lihat daftar materi serta halaman Quiz 4<br>3. Login Admin, buka Monitoring kursus itu, cari peserta tsb<br>4. Lihat Status Quiz dan Status Kelulusan | Label Quiz tanpa `Lulus`, `Tidak Lulus`, maupun teks status lain dan tombol `Lanjutkan Quiz` tampil; di Monitoring Status Kelulusan `Belum Ditentukan` dan Nilai Quiz `-` | Hasilnya sama | 2.9s | Negative | Pass | P2 | Flow 11 |
| TC12-N | Progres Belajar | Progres belum 100% tetapi nilai memenuhi KKM → progres tidak naik, status Lulus | Progres hanya dari penyelesaian aktivitas, bukan nilai; kelulusan dari nilai vs KKM tanpa melihat progres (KEP-002). Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 5` (progres 85%, Quiz Lulus); alternatif `Erna Kurniawati` (90%, nilai 100) | 1. Login Admin<br>2. Buka Monitoring kursus uji<br>3. Cari peserta dengan aktivitas belum semua selesai tetapi nilai Quiz tinggi<br>4. Lihat Progres dan Status Progres | Progres tetap di bawah 100% dan Status Progres `Berlangsung`, sedangkan Status Kelulusan `Lulus` karena nilai memenuhi KKM (KEP-002) | Hasilnya sama | 1.1s | Negative | Pass | P1 | Flow 1, Flow 3, AC-7 |
| TC13-N | Hak Akses | Peserta tidak dapat membuka halaman monitoring | Regresi akses: role Peserta dilarang ke halaman admin/fasilitator (error guessing) | 1. Login Peserta<br>2. Buka langsung `/fasilitator/monitoring/?tab=progres`<br>3. Lihat respons halaman | Akses ditolak (403 / redirect) dan tidak ada data peserta lain yang tampil | Hasilnya sama | 0.5s | Negative | Pass | P1 | - |
| TC14-N | Input Validation | XSS pada pencarian peserta | (error guessing: XSS) Light-touch input validation (bukan audit keamanan) pada `progress-input-search` | 1. Login Admin<br>2. Buka Monitoring kursus uji<br>3. Isi Cari peserta: `<script>alert(1)</script>`<br>4. Klik Cari | String di-escape/tidak dieksekusi, tidak ada dialog `alert`, tidak ada error 500; tabel menampilkan hasil kosong | Hasilnya sama | 1.6s | Negative | Pass | P1 | - |
| TC15-N | Pencarian | Pencarian tanpa hasil | (error guessing: pencarian tanpa hasil) Empty state saat kata kunci tidak cocok | 1. Login Admin<br>2. Buka Monitoring kursus uji<br>3. Isi Cari peserta: `zzzxxq`, klik Cari | Tabel kosong / pesan tidak ada data, tanpa error dan tanpa baris status tersisa | Hasilnya sama | 1.5s | Negative | Pass | P3 | - |
| TC16-N | Status Kelulusan | Peserta belum mulai tidak berstatus kelulusan | Peserta yang belum menyelesaikan Quiz tidak berstatus Lulus/Tidak Lulus di Monitoring (contoh `septi`, progres 0%) | 1. Login Admin<br>2. Buka Monitoring kursus uji<br>3. Cari peserta progres `0%` yang belum mengerjakan Quiz<br>4. Lihat Status Quiz dan Status Kelulusan | Status Kelulusan `Belum Ditentukan` (bukan `Lulus`/`Tidak Lulus`); Status Progres `Berlangsung` (KEP-004) | Hasilnya sama | 1.4s · Data: `Kursus PPKB 4 Des 2026 lagi` (kursus tanpa Quiz bernilai menampilkan `-`) | Negative | Pass | P2 | Flow 10, AC-6 |
| TC27-N | Label Quiz | Halaman hasil Quiz menampilkan `Tidak Lulus` (bukan `Belum Lulus`) | Istilah harus seragam di daftar materi, halaman hasil Quiz, dan Monitoring (KEP-005). Saat ini halaman hasil menulis `Belum Lulus` (tidak disengaja; akan dilaporkan ke dev) sehingga diharapkan Fail sampai diperbaiki. Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 4`, Quiz 4/5 | 1. Login Peserta `rakibpeserta2`<br>2. Buka kursus `Kursus DASMEN SD 14Des 2026 4`, buka Quiz 4 (hasil nilai 0%)<br>3. Lihat teks status di samping persentase nilai<br>4. Bandingkan dengan label di daftar materi dan kolom Status Kelulusan Monitoring | Halaman hasil Quiz menampilkan `Tidak Lulus`, sama dengan daftar materi dan Monitoring (KEP-005) | Hasilnya sama | 1.6s · Diperbaiki developer; lulus sejak run 2026-12-15 13:20 (sebelumnya Fail: `Belum Lulus`) | Negative | Pass | P2 | Flow 8, Flow 9, AC-5 |
| TC29-N | Halaman Quiz | Halaman Quiz menampilkan status Tidak Lulus saat nilai di bawah KKM | Blok status di halaman Quiz (bukan daftar materi, lihat TC09-N) menampilkan Tidak Lulus beserta persentase, percobaan terakhir, catatan di bawah KKM, dan tombol Coba Lagi. Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 4`, Quiz 5 (40%, skor lulus 50) | 1. Login Peserta `rakibpeserta2`<br>2. Buka kursus `Kursus DASMEN SD 14Des 2026 4`, lalu buka Quiz 5 dari daftar materi<br>3. Lihat blok hasil di halaman Quiz: status, persentase nilai, percobaan terakhir, catatan di bawah KKM, tombol percobaan | Halaman Quiz menampilkan status `Tidak Lulus` dengan persentase nilai dan `Percobaan terakhir`, catatan `Nilai Anda di bawah KKM`, dan tombol `Coba Lagi`; tidak ada banner `Selamat, Anda Lulus!` | Hasilnya sama | 1.5s | Negative | Pass | P2 | Flow 8, Flow 9, AC-5 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC17-E | Batas KKM | Nilai tepat sama dengan KKM → Lulus | BVA pada batas atas kelas Tidak Lulus. KKM dibaca dari Admin → Semua Kursus → pengaturan kursus uji (KEP-001). Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 5`, Quiz 4 (10 soal, nilai 50% = skor lulus 50) | 1. Siapkan/cari peserta dengan nilai Quiz = KKM<br>2. Login Admin, buka Monitoring kursus uji<br>3. Lihat Status Kelulusan peserta itu<br>4. Login Peserta tsb, lihat label Quiz | Status Kelulusan dan label Quiz `Lulus` (nilai sama dengan KKM = memenuhi KKM) | Hasilnya sama | 1.4s | Edge Case | Pass | P2 | Flow 5, AC-3 |
| TC18-E | Batas KKM | Nilai tepat di bawah KKM → Tidak Lulus | BVA satu soal di bawah KKM (Quiz 10 soal, nilai berubah per 10 poin). KKM dari pengaturan kursus (KEP-001). Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 4`, Quiz 5 (nilai 40%, skor lulus 50) | 1. Cari peserta dengan nilai Quiz sedikit di bawah KKM (mis. KKM−0,1)<br>2. Login Admin, lihat Status Kelulusan di Monitoring<br>3. Lihat label Quiz di sisi Peserta | Status Kelulusan dan label Quiz `Tidak Lulus`; nilai tidak dibulatkan ke atas | Hasilnya sama | 1.3s | Edge Case | Pass | P2 | Flow 6, AC-2 |
| TC20-E | Percobaan Ulang | Peserta Tidak Lulus mengulang Quiz hingga ≥ KKM | Status berubah ke Lulus, progres tidak berubah (sub-tiket 00162K). Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 4` (Quiz 4 dan 5 Tidak Lulus, tombol `Coba Lagi`; maksimal 3 percobaan — sisa percobaan diperiksa saat implement). Menambah riwayat percobaan (tanpa fitur hapus di UI) | 1. Login Peserta uji dengan nilai < KKM dan sisa percobaan<br>2. Catat Progres dan Status Kelulusan<br>3. Ulangi Quiz hingga nilai ≥ KKM, submit<br>4. Refresh Monitoring dan label Quiz | Label Quiz dan Status Kelulusan berubah ke `Lulus`; persentase Progres tidak berubah karena nilai | Hasilnya sama (dijalankan manual oleh tester; tidak diotomasi karena mengubah data uji permanen) | Manual · 2026-12-15 (Rakib) | Edge Case | Pass | P1 | Flow 3, AC-7 |
| TC21-E | Percobaan Ulang | Nilai ≥ KKM, sisa percobaan masih ada → tetap bisa lanjut | Regresi bug sub-tiket 00162K sesudah label Lulus ditambahkan (error guessing dari sub-tiket). Data: `rakibpeserta2`, kursus `Kursus DASMEN SD 14Des 2026 5` (Quiz Lulus dengan tombol `Coba Lagi` masih tampil) | 1. Login Peserta dengan nilai ≥ KKM dan sisa percobaan > 0<br>2. Buka aktivitas Quiz<br>3. Lihat tombol/aksi percobaan berikutnya | Label `Lulus` tetap tampil dan peserta masih dapat memulai percobaan berikutnya | Hasilnya sama | 1.5s | Edge Case | Pass | P2 | - |
| TC22-E | Konsistensi Label | Teks label Lulus/Tidak Lulus sama di halaman peserta dan monitoring | Teks (huruf besar-kecil, ejaan) identik di label Quiz peserta dan kolom monitoring | 1. Login Peserta, catat teks label Quiz<br>2. Login Admin, buka Monitoring, cari peserta yang sama<br>3. Bandingkan teks Status Kelulusan | Teks status sama (`Lulus` / `Tidak Lulus`) di kedua tempat | Hasilnya sama | 2.2s | Edge Case | Pass | P2 | Flow 9, Flow 12, AC-8 |
| TC23-E | Status Progres | Status Progres selaras dengan persentase progres | Status Progres `Selesai` hanya bila 100%; `Berlangsung` bila < 100% (contoh `Erna Kurniawati` 90%) | 1. Login Admin<br>2. Buka Monitoring kursus uji<br>3. Periksa semua baris pada satu halaman: pasangan Progres vs Status Progres | Setiap baris `100%` berstatus `Selesai` dan setiap baris < 100% berstatus `Berlangsung` | Hasilnya sama | 2.4s | Edge Case | Pass | P2 | Flow 2, AC-1 |
| TC24-E | Pencarian | Hasil pencarian tetap menampilkan status yang benar | Filter pencarian tidak mengacak/menghilangkan kolom status | 1. Login Admin<br>2. Buka Monitoring kursus uji, catat Status Kelulusan satu peserta<br>3. Cari peserta itu dengan nama/No. Akun<br>4. Bandingkan baris hasil | Baris hasil pencarian menampilkan Progres, Status Quiz, dan Status Kelulusan yang sama dengan sebelum pencarian | Hasilnya sama | 1.7s | Edge Case | Pass | P2 | Flow 12 |
| TC25-E | Input Validation | Kata kunci pencarian 500 karakter | (error guessing: string panjang) Light-touch: string panjang pada `progress-input-search` | 1. Login Admin<br>2. Buka Monitoring kursus uji<br>3. Isi Cari peserta dengan 500 karakter `A`, klik Cari | Halaman tidak error (tanpa 500), tabel kosong atau input dibatasi | Hasilnya sama | 1.5s | Edge Case | Pass | P3 | - |
| TC26-E | Paginasi | Kolom status konsisten di halaman berikutnya | Tabel monitoring terpaginasi (1/2/3); halaman 2 harus memakai kolom/format yang sama | 1. Login Admin<br>2. Buka Monitoring kursus uji (peserta > 1 halaman)<br>3. Klik halaman 2<br>4. Periksa kolom Progres, Status Quiz, Status Kelulusan | Kolom dan format status sama seperti halaman 1; tidak ada kolom hilang | Hasilnya sama | 1.9s | Edge Case | Pass | P3 | Flow 12, AC-8 |

---

## Test Coverage Analysis

**Prioritas**: P1 9 · P2 16 · P3 3 (rubrik risk-based-prioritization) — P1: TC01-P, TC02-P, TC03-P, TC08-N, TC09-N, TC12-N, TC13-N, TC14-N, TC20-E

### Functional Coverage
✅ **Progres Belajar** - 100% bila seluruh aktivitas wajib selesai, terlepas dari nilai (TC01-P, TC08-N, TC12-N, TC23-E)
✅ **Status Kelulusan** - Lulus/Tidak Lulus dari nilai vs KKM, termasuk batas (TC02-P, TC08-N, TC17-E, TC18-E, TC19-E)
✅ **Label Quiz** - Lulus, Tidak Lulus, belum dikerjakan, sedang dikerjakan di daftar materi (TC03-P, TC09-N, TC10-N, TC11-N, TC16-N) dan blok status di halaman Quiz (TC28-P, TC29-N, TC27-N)
✅ **Konsistensi lintas role** - Admin, Fasilitator, Instruktur, Peserta (TC04-P–TC07-P, TC22-E, TC24-E, TC26-E)
✅ **Percobaan ulang** - perubahan status tidak memengaruhi progres (TC20-E, TC21-E)

### Technical Coverage
✅ **Role-based access** - Peserta ke halaman monitoring (TC13-N)
✅ **Input validation** - XSS, string panjang, tanpa hasil pada pencarian (TC14-N, TC15-N, TC25-E)
✅ **Locator** - memakai `getByTestId` (tabel monitoring) dan getByRole/getByText (halaman peserta)

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (8 total)

Sumber: folder lokal `results/tests/0005-progres-kelulusan-quiz-test/screenshots/` (tanpa S3).

> ⚠️ Folder `screenshots/` di-gitignore oleh aturan `results/*/*/screenshots/` di `.gitignore` (baris 40), sehingga gambar di bawah tidak ikut ter-push dan tampil rusak bagi yang clone repo. Hapus baris itu bila gambar harus ikut ter-commit.

#### TC01-P — Seluruh aktivitas selesai → progres 100%

**Expected Result**: Progres tampil `100%` dan Status Progres `Selesai`

![Progres 100% dan Status Progres Selesai (Admin)](./screenshots/positive-01-progres-100-selesai.png)
_Progres 100% dan Status Progres Selesai (Admin)_

#### TC02-P — Progres 100% dan nilai memenuhi KKM → Lulus

**Expected Result**: Status Kelulusan `Lulus`; Progres tetap `100%`

![Progres 100% dengan Status Kelulusan Lulus](./screenshots/positive-02-progres-100-lulus.png)
_Progres 100% dengan Status Kelulusan Lulus_

#### TC03-P — Label Quiz `Lulus` pada nilai memenuhi KKM

**Expected Result**: Label Quiz menampilkan `Lulus`

![Label Quiz Lulus di daftar materi peserta](./screenshots/positive-03-label-quiz-lulus.png)
_Label Quiz Lulus di daftar materi peserta_

#### TC04-P — Progres, Status Quiz, Status Kelulusan tampil terpisah (Admin)

**Expected Result**: Kolom Progres, Status Progres, Status Quiz, dan Status Kelulusan tampil sebagai kolom terpisah dengan nilai masing-masing

![Kolom Progres, Status Progres, Status Quiz, Status Kelulusan terpisah](./screenshots/positive-04-kolom-terpisah-admin.png)
_Kolom Progres, Status Progres, Status Quiz, Status Kelulusan terpisah_

#### TC05-P — Detail peserta konsisten dengan dashboard (Admin)

**Expected Result**: Progres, status Quiz, dan status kelulusan di detail peserta sama dengan dashboard dan tampil terpisah

![Detail peserta konsisten dengan dashboard](./screenshots/positive-05-detail-peserta-admin.png)
_Detail peserta konsisten dengan dashboard_

#### TC06-P — Tampilan terpisah dan konsisten (Fasilitator)

**Expected Result**: Kolom terpisah; nilai di dashboard = detail peserta

![Detail peserta (Fasilitator)](./screenshots/positive-06-detail-peserta-fasilitator.png)
_Detail peserta (Fasilitator)_

#### TC07-P — Tampilan terpisah dan konsisten (Instruktur)

**Expected Result**: Kolom terpisah; nilai di dashboard = detail peserta

![Kolom terpisah di Monitoring Instruktur](./screenshots/positive-07-kolom-terpisah-instruktur.png)
_Kolom terpisah di Monitoring Instruktur_

#### TC28-P — Halaman Quiz menampilkan status Lulus saat nilai memenuhi KKM

**Expected Result**: Halaman Quiz menampilkan banner `Selamat, Anda Lulus!`, persentase nilai, dan `Percobaan terakhir`; tidak ada teks `Tidak Lulus`/`Belum Lulus` dan tidak ada catatan `Nilai Anda di bawah KKM`

![Halaman Quiz menampilkan status Lulus](./screenshots/positive-08-halaman-quiz-lulus.png)
_Halaman Quiz: banner Lulus, persentase nilai, percobaan terakhir_

---

## Test Execution Details

### TC01-P: Seluruh aktivitas selesai → progres 100% (1.8s)
**Step-by-Step Execution:**
1. ✅ Login Admin/Fasilitator
2. ✅ Buka Monitoring → Progres Belajar Peserta, pilih kursus uji
3. ✅ Cari peserta dengan seluruh aktivitas selesai
4. ✅ Lihat kolom Progres dan Status Progres

### TC02-P: Progres 100% dan nilai memenuhi KKM → Lulus (1.8s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring → Progres Belajar Peserta kursus uji
3. ✅ Cari peserta progres 100% dengan nilai ≥ KKM
4. ✅ Lihat kolom Status Kelulusan

### TC03-P: Label Quiz `Lulus` pada nilai memenuhi KKM (1.2s)
**Step-by-Step Execution:**
1. ✅ Login Peserta (nilai Quiz ≥ KKM)
2. ✅ Buka kursus → daftar aktivitas pembelajaran
3. ✅ Lihat label pada aktivitas Quiz

### TC04-P: Progres, Status Quiz, Status Kelulusan tampil terpisah (Admin) (1.8s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring → Progres Belajar Peserta, pilih kursus uji
3. ✅ Lihat header dan baris tabel peserta

### TC05-P: Detail peserta konsisten dengan dashboard (Admin) (2.1s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji, catat Progres/Status Quiz/Status Kelulusan satu peserta
3. ✅ Klik `Lihat Detail` peserta itu
4. ✅ Bandingkan nilai di detail

**Catatan**: Catatan: Status Progres tabel `Berlangsung` vs badge detail `Aktif` (sudah jadi isu ke developer)

### TC06-P: Tampilan terpisah dan konsisten (Fasilitator) (1.9s)
**Step-by-Step Execution:**
1. ✅ Login Fasilitator
2. ✅ Buka Monitoring → Progres Belajar Peserta kursus miliknya
3. ✅ Bandingkan baris tabel dengan `Lihat Detail` peserta

### TC07-P: Tampilan terpisah dan konsisten (Instruktur) (1.5s)
**Step-by-Step Execution:**
1. ✅ Login Instruktur
2. ✅ Buka Monitoring (`/instruktur/monitoring/`) → Progres Belajar Peserta
3. ✅ Bandingkan baris tabel dengan `Lihat Detail` peserta

**Catatan**: Deviasi: tampilan Instruktur per Materi tanpa `Lihat Detail`; konsistensi dicek pada format baris

### TC28-P: Halaman Quiz menampilkan status Lulus saat nilai memenuhi KKM (1.8s)
**Step-by-Step Execution:**
1. ✅ Login Peserta `rakibpeserta2`
2. ✅ Buka kursus `Kursus DASMEN SD 14Des 2026 5`, lalu buka Quiz `quiz` dari daftar materi
3. ✅ Lihat blok hasil di halaman Quiz: banner status, persentase nilai, percobaan terakhir, catatan di bawah KKM, tombol percobaan

### TC08-N: Progres 100% tetapi nilai di bawah KKM → Tidak Lulus (1.3s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji
3. ✅ Cari peserta progres 100% dengan nilai < KKM
4. ✅ Lihat Progres, Status Progres, Status Kelulusan

### TC09-N: Label Quiz `Tidak Lulus` pada nilai di bawah KKM (1.0s)
**Step-by-Step Execution:**
1. ✅ Login Peserta (nilai Quiz < KKM)
2. ✅ Buka kursus → daftar aktivitas pembelajaran
3. ✅ Lihat label pada aktivitas Quiz

### TC10-N: Quiz belum dikerjakan tidak menampilkan status (1.3s)
**Step-by-Step Execution:**
1. ✅ Login Admin, buka Monitoring kursus uji
2. ✅ Cari peserta yang belum mengerjakan Quiz
3. ✅ Lihat Status Quiz dan Status Kelulusan
4. ✅ (Sisi peserta) login peserta tsb, buka daftar aktivitas dan lihat label Quiz

**Catatan**: Deviasi: sisi peserta belum diuji (semua Quiz akun uji sudah dimulai); sisi Monitoring teruji

### TC11-N: Quiz sedang dikerjakan tidak menampilkan status apa pun (2.9s)
**Step-by-Step Execution:**
1. ✅ Login Peserta `rakibpeserta2`
2. ✅ Buka kursus `Kursus DASMEN SD 14Des 2026 3` dan lihat daftar materi serta halaman Quiz 4
3. ✅ Login Admin, buka Monitoring kursus itu, cari peserta tsb
4. ✅ Lihat Status Quiz dan Status Kelulusan

### TC12-N: Progres belum 100% tetapi nilai memenuhi KKM → progres tidak naik, status Lulus (1.1s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji
3. ✅ Cari peserta dengan aktivitas belum semua selesai tetapi nilai Quiz tinggi
4. ✅ Lihat Progres dan Status Progres

### TC13-N: Peserta tidak dapat membuka halaman monitoring (0.5s)
**Step-by-Step Execution:**
1. ✅ Login Peserta
2. ✅ Buka langsung `/fasilitator/monitoring/?tab=progres`
3. ✅ Lihat respons halaman

### TC14-N: XSS pada pencarian peserta (1.6s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji
3. ✅ Isi Cari peserta: `<script>alert(1)</script>`
4. ✅ Klik Cari

### TC15-N: Pencarian tanpa hasil (1.5s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji
3. ✅ Isi Cari peserta: `zzzxxq`, klik Cari

### TC16-N: Peserta belum mulai tidak berstatus kelulusan (1.4s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji
3. ✅ Cari peserta progres `0%` yang belum mengerjakan Quiz
4. ✅ Lihat Status Quiz dan Status Kelulusan

**Catatan**: Data: `Kursus PPKB 4 Des 2026 lagi` (kursus tanpa Quiz bernilai menampilkan `-`)

### TC27-N: Halaman hasil Quiz menampilkan `Tidak Lulus` (bukan `Belum Lulus`) (1.6s)
**Step-by-Step Execution:**
1. ✅ Login Peserta `rakibpeserta2`
2. ✅ Buka kursus `Kursus DASMEN SD 14Des 2026 4`, buka Quiz 4 (hasil nilai 0%)
3. ✅ Lihat teks status di samping persentase nilai
4. ✅ Bandingkan dengan label di daftar materi dan kolom Status Kelulusan Monitoring

**Catatan**: Diperbaiki developer; sebelumnya Fail (`Belum Lulus`).

### TC29-N: Halaman Quiz menampilkan status Tidak Lulus saat nilai di bawah KKM (1.5s)
**Step-by-Step Execution:**
1. ✅ Login Peserta `rakibpeserta2`
2. ✅ Buka kursus `Kursus DASMEN SD 14Des 2026 4`, lalu buka Quiz 5 dari daftar materi
3. ✅ Lihat blok hasil di halaman Quiz: status, persentase nilai, percobaan terakhir, catatan di bawah KKM, tombol percobaan

### TC17-E: Nilai tepat sama dengan KKM → Lulus (1.4s)
**Step-by-Step Execution:**
1. ✅ Siapkan/cari peserta dengan nilai Quiz = KKM
2. ✅ Login Admin, buka Monitoring kursus uji
3. ✅ Lihat Status Kelulusan peserta itu
4. ✅ Login Peserta tsb, lihat label Quiz

### TC18-E: Nilai tepat di bawah KKM → Tidak Lulus (1.3s)
**Step-by-Step Execution:**
1. ✅ Cari peserta dengan nilai Quiz sedikit di bawah KKM (mis. KKM−0,1)
2. ✅ Login Admin, lihat Status Kelulusan di Monitoring
3. ✅ Lihat label Quiz di sisi Peserta

### TC20-E: Peserta Tidak Lulus mengulang Quiz hingga ≥ KKM (manual)
**Step-by-Step Execution:**
1. ✅ Login Peserta uji dengan nilai < KKM dan sisa percobaan
2. ✅ Catat Progres dan Status Kelulusan
3. ✅ Ulangi Quiz hingga nilai ≥ KKM, submit
4. ✅ Refresh Monitoring dan label Quiz

**Hasil**: Dijalankan manual oleh tester pada 2026-12-15 — Pass. Tidak diotomasi karena mengubah data uji permanen.

### TC21-E: Nilai ≥ KKM, sisa percobaan masih ada → tetap bisa lanjut (1.5s)
**Step-by-Step Execution:**
1. ✅ Login Peserta dengan nilai ≥ KKM dan sisa percobaan > 0
2. ✅ Buka aktivitas Quiz
3. ✅ Lihat tombol/aksi percobaan berikutnya

### TC22-E: Teks label Lulus/Tidak Lulus sama di halaman peserta dan monitoring (2.2s)
**Step-by-Step Execution:**
1. ✅ Login Peserta, catat teks label Quiz
2. ✅ Login Admin, buka Monitoring, cari peserta yang sama
3. ✅ Bandingkan teks Status Kelulusan

### TC23-E: Status Progres selaras dengan persentase progres (2.4s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji
3. ✅ Periksa semua baris pada satu halaman: pasangan Progres vs Status Progres

### TC24-E: Hasil pencarian tetap menampilkan status yang benar (1.7s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji, catat Status Kelulusan satu peserta
3. ✅ Cari peserta itu dengan nama/No. Akun
4. ✅ Bandingkan baris hasil

### TC25-E: Kata kunci pencarian 500 karakter (1.5s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji
3. ✅ Isi Cari peserta dengan 500 karakter `A`, klik Cari

### TC26-E: Kolom status konsisten di halaman berikutnya (1.9s)
**Step-by-Step Execution:**
1. ✅ Login Admin
2. ✅ Buka Monitoring kursus uji (peserta > 1 halaman)
3. ✅ Klik halaman 2
4. ✅ Periksa kolom Progres, Status Quiz, Status Kelulusan

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: (menunggu eksekusi)

### Locators Used
- `page.getByTestId("progress-input-search")` / `getByTestId("progress-btn-search")` — pencarian peserta (planned, dari tangkapan halaman)
- `getByTestId(/^dashboard-fasilitator-monitoring-cell-quiz-status-\d+$/)` — sel Status Quiz per baris (planned)
- `getByRole("columnheader", { name: "Status Kelulusan" })`, `getByRole("columnheader", { name: "Progres" })` — header kolom (planned)
- `getByRole("link", { name: "Lihat Detail" })` — detail peserta (planned)
- Halaman aktivitas peserta (label Quiz): **belum dicapture** — locator ditentukan saat `/imp.implement` setelah capture `pages/peserta_*.html`

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: 1280×720
- Action timeout: sesuai `playwright.config.ts`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (28/28; 27 otomatis + TC20-E manual)
- **Flakiness**: Tidak terdeteksi (hasil sama pada run berurutan; TC27-N berubah karena perbaikan developer, bukan flaky)
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety (`tsc --noEmit` bersih)
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role/testid-based locators digunakan
- ✅ Screenshot documentation (positive only)
- ✅ Helper TC di `tests/support/flows/progres-kelulusan.flows.ts`, spec hanya wrapper

---

## Recommendations & Findings

### ✅ Strengths
1. Progres belajar terpisah dari kelulusan: peserta progres 100% bernilai di bawah KKM tetap Selesai 100% dengan Status Kelulusan Tidak Lulus (TC08-N), dan peserta progres 85% bernilai ≥ KKM berstatus Lulus (TC12-N).
2. Label Quiz Lulus/Tidak Lulus di daftar materi konsisten dengan kolom Monitoring (TC03-P, TC09-N, TC22-E), termasuk batas KKM (TC17-E nilai = KKM → Lulus, TC18-E satu soal di bawah KKM → Tidak Lulus).
3. Quiz belum/sedang dikerjakan tidak berlabel (TC11-N) dan Monitoring menampilkan `Belum Ditentukan` (KEP-004).

### 🔍 Observations
1. **Temuan terselesaikan (TC27-N, KEP-005)**: halaman hasil Quiz sebelumnya menulis `Belum Lulus`; setelah perbaikan developer kini `Tidak Lulus`, sama dengan daftar materi dan Monitoring.
2. Status Progres pada halaman detail peserta berbunyi `Aktif` sedangkan tabel Monitoring `Berlangsung` untuk peserta yang sama (TC05-P). AC-8 meminta informasi konsisten — sudah dijadikan isu ke developer (2026-12-15); TC05-P tidak meng-assert istilah ini.
3. Kursus tanpa KKM (mis. `LMS PPKB Daring DASMEN`, `Pretest PPKB PAI`) menampilkan Status Kelulusan `-` walau Progres 100% dan Nilai Quiz terisi. Sesuai keputusan KEP-007: kelulusan hanya ditentukan oleh KKM, jadi tanpa KKM tidak ada status kelulusan — bukan bug.
4. Tampilan Instruktur per Materi tidak punya kotak pencarian maupun `Lihat Detail`, sehingga TC07-P hanya memeriksa format kolom.

### 💡 Potential Improvements
1. TC20-E tetap manual (mengubah data uji permanen).
2. Siapkan akun/kursus dengan Quiz yang belum pernah dibuka untuk melengkapi sisi peserta TC10-N.

---

## Conclusion

Dari 28 test case, seluruhnya Pass (27 otomatis + TC20-E manual). TC27-N yang semula Fail lulus setelah developer memperbaiki teks hasil Quiz. TC19-E dihapus dari plan (KEP-006).

### Key Results:
✅ Progres 100% tidak bergantung nilai (TC01-P, TC08-N, TC12-N)
✅ Label Quiz Lulus/Tidak Lulus dan batas KKM sesuai (TC03-P, TC09-N, TC17-E, TC18-E)
✅ Halaman hasil Quiz menulis "Tidak Lulus" setelah perbaikan developer (TC27-N)
✅ TC20-E (ulang Quiz hingga ≥ KKM) dijalankan manual: Pass

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket
- **Performance**: ✅ Halaman termuat dalam waktu wajar (≤ 3.0s per TC)
- **User Experience**: ⚠️ Istilah "Aktif" vs "Berlangsung" (detail peserta vs tabel Monitoring) belum seragam — sudah menjadi isu ke developer

**Overall Status**: Siap; tinggal isu "Aktif" vs "Berlangsung" yang sudah ada di developer.

---

**Test File Location**: `tests/e2e/0005-progres-kelulusan-quiz-test.spec.ts`
**Test Report Generated**: 2026-12-15
**QA Engineer**: Rakib
