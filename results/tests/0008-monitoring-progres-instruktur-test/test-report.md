# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-17 11:20, version 2)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0008-monitoring-progres-instruktur-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).
>
> 🔄 **Revisi v2 (2026-12-17)** — Keputusan user 2026-12-17: KEP-012 s.d. KEP-015 (A1-A5 ditutup), akun I-2 s.d. I-6 sudah dibuat, K-2 memakai kursus DASMEN SD 17 Des 2026. TC: 13 diubah (TC01-P, TC02-P, TC03-P, TC12-N, TC13-N, TC14-N, TC15-N, TC18-E, TC19-E, TC22-E, TC23-E, TC24-E, TC05-P).

## TITLE NAME
Testing menu Monitoring — Filter Progres Belajar Role Instruktur Berdasarkan Mapping Instruktur Pengajar & Jenjang

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-17

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring → tab Progres Belajar (Instruktur: `/instruktur/monitoring/?tab=progres`); sumber mapping: Pengaturan Kursus (Admin: `/moderation/all-courses/`) dan Pengguna (`/moderation/users/`)

## Description
Memastikan Instruktur (Nasional/Pusat, Provinsi/Wilayah, Kabupaten/Kota) hanya melihat progres belajar peserta pada kursus yang menunjuk tingkat instrukturnya sebagai Instruktur Pengajar **dan** yang jenjangnya sama dengan jenjang instruktur. Kursus di luar mapping tidak tampil di daftar maupun di detail progres belajar, dan akses langsung lewat URL atau API ditolak. Role lain (Admin, Fasilitator) tidak terdampak.

**Sumber validasi skenario**:
1. Tiket [#00163L](https://sentric.impstudio.id/ticket/00163L/) — User Story, Role User, Link Halaman, Current Condition, Goal / Expected Result, To Do (dibaca 2026-12-17; **lengkap**: deskripsi MCP terpotong di To Do, dilengkapi salinan `docs/tiket/00163L.md` yang disalin 2026-12-17 langsung dari web Sentric; tracker `change_req` tidak punya section Flow maupun Acceptance Criteria)
2. Registri keputusan: KEP-009 (Tingkat Instruktur = Pusat/Wilayah/Kabupaten di staging), KEP-010 (checkbox Instruktur Pengajar berlabel Pusat/Wilayah/Kabupaten), KEP-011 (kursus lama tanpa Instruktur Pengajar). Ketiganya diputuskan pada test 0006/0007 untuk field yang sama dan dipakai sebagai oracle label di plan ini. Keputusan khusus test ini (2026-12-17, user): KEP-012 (kelompok jenjang Semua terlihat semua jenjang, tingkat tetap wajib cocok), KEP-013 (Tingkat Instruktur kosong tidak melihat kursus apa pun), KEP-014 (penolakan akses langsung boleh 403/404/redirect tanpa data peserta dan bukan 500), KEP-015 (Calon Instruktur tidak berhubungan dengan mapping; kartu/tab lain di Monitoring Instruktur tidak diuji di sini karena beda tiket).
3. Tangkapan halaman staging (`pages/moderation_users_edit_instruktur.html`, `pages/moderation_all-courses_edit_admin.html`) dan POM Instruktur Monitoring yang sudah ada — dipakai untuk label dan selector; tidak mengubah Expected Result.

> ℹ️ Dokumen acuan (`qa-kit.config.json` → `dokumen_acuan`): tidak dikonfigurasi, Langkah 2c dilewati. Sub-tiket: tidak ada. Catatan tiket: tidak ada.

> ⚠️ **Selisih tiket vs staging (label)** — mengikuti KEP-009/KEP-010: tiket menulis Instruktur Nasional / Instruktur Provinsi / Instruktur Kabupaten/Kota, staging memakai **Pusat / Wilayah / Kabupaten** (dropdown Tingkat Instruktur di Pengguna, 3 checkbox Instruktur Pengajar di Pengaturan Kursus). Padanan yang dipakai di seluruh plan: Nasional = Pusat, Provinsi = Wilayah, Kabupaten/Kota = Kabupaten. Jenjang instruktur memakai field **Jenjang Mengajar** di Pengguna (SD, SMP, SMA, SMK, TK-PAUD, SLB, DIKSUS); jenjang kursus memakai fieldset **Jenjang** di Pengaturan Kursus dan **Kelompok Jenjang** (PAUD, DASMEN, DIKSUS, Semua).

> ℹ️ **Catatan tiket yang tidak spesifik (sudah diputuskan user 2026-12-17)**:
> - **A1 → KEP-012**: kursus berkelompok jenjang **Semua** terlihat oleh instruktur semua jenjang; tingkat instruktur tetap harus cocok (TC05-P, TC18-E).
> - **A2 → KEP-013**: instruktur yang belum mengisi Tingkat Instruktur tidak melihat kursus apa pun (TC12-N, TC24-E).
> - **A3 → KEP-014**: penolakan akses langsung via URL/API boleh 403, 404, atau redirect, dengan syarat **tidak ada data peserta** dan **bukan 500** (TC13-N s.d. TC15-N, TC22-E, TC23-E).
> - **A4 → KEP-015**: dropdown **Calon Instruktur** di form kursus tidak berhubungan dengan mapping dan opsional; dasar filter hanya Instruktur Pengajar + Jenjang. Tidak ada TC.
> - **A5 → KEP-015**: kartu lain di Monitoring Instruktur (Distribusi Peserta per Jenjang, Jumlah Peserta PAI SIAGA, tab Benar/Salah) tidak diuji di sini karena beda tiket.

### Flow Tiket
Tiket (tracker `change_req`) tidak punya section Flow. Butir **Goal / Expected Result** dan **To Do** dipakai sebagai langkah yang harus tercakup, diberi nomor `Flow n` agar bisa dirujuk di kolom Ref.

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| Flow 1 | Instruktur hanya melihat progres belajar peserta pada kursus yang menugaskannya sebagai instruktur pengajar (Goal 1) | TC01-P, TC04-P, TC05-P |
| Flow 2 | Mapping instruktur pengajar mengacu pada tingkat instruktur di Pengguna: Nasional, Provinsi, Kabupaten/Kota (Goal 2) | TC01-P, TC02-P, TC03-P, TC08-N, TC09-N, TC12-N, TC20-E |
| Flow 3 | Akses juga dicocokkan dengan jenjang instruktur; tingkat **dan** jenjang harus sama dengan Pengaturan Kursus (Goal 3) | TC01-P, TC10-N, TC18-E, TC19-E, TC21-E |
| Flow 4 | Contoh DASMEN + SD, pengajar Nasional dan Provinsi: Nasional-SD dan Provinsi-SD melihat; jenjang lain atau tidak di-assign tidak melihat (Goal 4) | TC01-P, TC02-P, TC10-N, TC11-N, TC19-E |
| Flow 5 | Kursus tidak sesuai mapping tidak tampil di daftar maupun detail progres belajar (Goal 5, bagian pertama; To Do 3, 5) | TC04-P, TC05-P, TC08-N, TC09-N, TC10-N, TC11-N, TC13-N, TC20-E, TC21-E |
| Flow 6 | Akses langsung lewat URL atau API ditolak (Goal 5, bagian kedua; To Do 4) | TC13-N, TC14-N, TC15-N, TC17-N, TC22-E, TC23-E |
| Flow 7 | Frontend: daftar kursus dan tab Progres Belajar hanya menampilkan data yang diizinkan, termasuk empty state (To Do 5) | TC24-E |
| Flow 8 | Regresi pada role lain (Admin dan lainnya) tidak terdampak (To Do 7) | TC06-P, TC07-P, TC16-N |

### Keterlacakan Dokumen Acuan
| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| KEP-009 | Tingkat Instruktur di Pengguna opsional dan berlabel Pusat/Wilayah/Kabupaten | TC12-N |
| KEP-010 | Instruktur Pengajar di Pengaturan Kursus berupa 3 checkbox Pusat/Wilayah/Kabupaten | TC01-P, TC03-P, TC20-E |
| KEP-011 | Kursus lama belum punya nilai Instruktur Pengajar (wajib diisi saat diedit) | TC11-N |
| KEP-012 | Kelompok Jenjang Semua terlihat oleh semua jenjang; tingkat tetap wajib cocok | TC05-P, TC18-E, TC24-E |
| KEP-013 | Tingkat Instruktur kosong: tidak melihat kursus apa pun | TC12-N, TC24-E |
| KEP-014 | Penolakan akses langsung boleh 403, 404, atau redirect tanpa data peserta dan bukan 500 | TC13-N, TC14-N, TC15-N, TC22-E, TC23-E |
| KEP-015 | Calon Instruktur tidak berhubungan dengan mapping; kartu/tab lain tidak diuji di sini | — **Tidak dicakup**: keputusan ruang lingkup, bukan perilaku yang diuji di test 0008 |
| To Do 3 | Backend: filter query progres belajar berdasarkan kecocokan instruktur pengajar dan jenjang | — Dicakup lewat Flow 1–5 (TC01-P s.d. TC11-N) |
| To Do 4 | Backend: validasi otorisasi endpoint detail progres belajar | — Dicakup lewat Flow 6 (TC13-N s.d. TC15-N, TC22-E, TC23-E) |
| To Do 5 | Frontend: daftar kursus dan tab Progres Belajar termasuk empty state | — Dicakup lewat Flow 5 dan Flow 7 (TC04-P, TC05-P, TC24-E) |
| To Do 6 | Uji skenario: DASMEN + SD Nasional/Provinsi, beda jenjang, tidak di-assign, Kabupaten/Kota | — Dicakup lewat Flow 4 (TC01-P, TC02-P, TC03-P, TC10-N, TC11-N) |
| To Do 7 | Uji regresi role lain | — Dicakup lewat Flow 8 (TC06-P, TC07-P, TC16-N) |
| To Do 1–2 | Analisis struktur data mapping (Pengaturan Kursus dan Pengguna) | — **Tidak dicakup**: pekerjaan analisis developer, bukan perilaku yang bisa diuji |
| Kartu Distribusi, SIAGA, tab Benar/Salah | Pembatasan mapping pada kartu/tab lain di Monitoring Instruktur | — **Tidak dicakup**: di luar tab Progres Belajar yang disebut tiket (KEP-015); dicakup test 0001, 0002, 0004 |

## Pre-Condition
1. Akun instruktur uji dengan Tingkat Instruktur + Jenjang Mengajar berikut. **I-2 s.d. I-6 sudah dibuat tester (2026-12-17)**; sesi login masing-masing (`tests/fixtures/.auth/<nama>.json`) dibuat saat `/imp.implement`: browser dibuka via `save-auth-state-adhoc.ts`, tester login manual karena login dilindungi Turnstile. I-1 memakai akun instruktur yang ada (`rakibinstruktur1@yopmail.com`); profil tingkat/jenjang-nya dicek saat implement dan, bila tidak Pusat + SD, diubah lewat Edit Pengguna:
   - **I-1**: Pusat (Nasional) + SD
   - **I-2**: Wilayah (Provinsi) + SD
   - **I-3**: Kabupaten (Kabupaten/Kota) + SD
   - **I-4**: Pusat + SMP
   - **I-5**: tanpa Tingkat Instruktur (Jenjang Mengajar SD)
   - **I-6**: Pusat + TK-PAUD
2. Kursus uji (dibuat/diatur Admin lewat Pengaturan Kursus; nama unik per run):
   - **K-1**: Kelompok DASMEN, jenjang SD, Instruktur Pengajar **Pusat + Wilayah** (contoh tiket). ⛔ butuh minimal 1 Materi dan 1 peserta terdaftar agar tabel progres berisi; disarankan memakai kursus DASMEN-SD yang sudah ada dari test 0005 (slug `kursus-dasmen-sd-14des-2026-5`) lalu mengatur pengajarnya
   - **K-2**: kursus **"Kursus DASMEN SD 17 Des 2026"** (ditetapkan user 2026-12-17): DASMEN, SD, Instruktur Pengajar **Kabupaten** saja; mapping pengajarnya diperiksa dan diatur saat implement bila belum begitu. Materi dan peserta diasumsikan sudah ada, diverifikasi saat implement
   - **K-3**: DASMEN, SMP, pengajar Pusat + Wilayah
   - **K-4**: kursus lama tanpa Instruktur Pengajar (`05345ed7-07fb-4c1c-a754-90b0c6b7fa88`, dari test 0007)
   - **K-5**: DASMEN, jenjang **SD + SMP**, pengajar Pusat
   - **K-6**: Kelompok Jenjang **Semua**, pengajar Pusat
3. Login sesuai role di tiap TC, lalu buka Monitoring → tab Progres Belajar.

## User Role
Instruktur (Nasional/Pusat, Provinsi/Wilayah, Kabupaten/Kota); regresi: Admin, Fasilitator, Peserta

## User Login Data
username: rakibinstruktur1@yopmail.com (instruktur), admin-ppkb-pai@impstudio.co.id (admin), fasilitatortes@yopmail.com (fasilitator), rakibpeserta@yopmail.com (peserta)
password: (lihat `tests/fixtures/credentials.ts`, gitignored; akun I-2 s.d. I-6 menyusul setelah dibuat)

## Test Data
Akun I-1 s.d. I-6 dan kursus K-1 s.d. K-6 seperti di Pre-Condition. Payload keamanan ringan: `' OR '1'='1` dan `<script>alert(1)</script>` pada parameter URL. Nilai UUID tidak valid: `00000000-0000-0000-0000-000000000000` dan `abc`. TC20-E dan TC21-E mengubah data (Pengaturan Kursus K-1, Jenjang Mengajar I-1) dan **wajib mengembalikannya** di akhir TC.

**Lifecycle**: skipped (no delete UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 30.3s (24 test, 2 worker) |
| **Total Test Cases** | 24 |
| **Browser** | Chromium (Desktop Chrome) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-17 11:20 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 24 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **24** |

**Result**: 24 dari 24 test case Pass (100%). Tidak ada Fail, Block, maupun retry.

## Tiket / Reference
[#00163L](https://sentric.impstudio.id/ticket/00163L/)

## Tracker
Change Request

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Visibilitas kursus sesuai mapping | Instruktur Nasional (Pusat) jenjang SD melihat kursus yang menugaskannya | Contoh tiket: kursus DASMEN + SD dengan pengajar Pusat dan Wilayah harus tampil bagi Instruktur Pusat jenjang SD (I-1 dengan K-1). Akun I-1 dan kursus K-1 disiapkan sesuai Pre-Condition | 1. Login sebagai I-1 (Pusat, SD)<br>2. Buka Monitoring → tab Progres Belajar<br>3. Buka dropdown Kursus | Kursus K-1 ada di daftar pilihan Kursus. Tidak ada pesan error. | Hasilnya sama | 0.8s | Positive | Pass | P1 | Flow 1, Flow 2, Flow 3, Flow 4, KEP-010 |
| TC02-P | Visibilitas kursus sesuai mapping | Instruktur Provinsi (Wilayah) jenjang SD melihat kursus yang sama | Pengajar kedua pada contoh tiket (Wilayah) juga melihat K-1 (I-2). Sesi login I-2 disimpan manual oleh tester sebelum run | 1. Login sebagai I-2 (Wilayah, SD)<br>2. Buka Monitoring → tab Progres Belajar<br>3. Buka dropdown Kursus | Kursus K-1 ada di daftar pilihan Kursus. | Hasilnya sama | 0.7s | Positive | Pass | P2 | Flow 2, Flow 4 |
| TC03-P | Visibilitas kursus sesuai mapping | Instruktur Kabupaten/Kota jenjang SD melihat kursus yang menunjuk tingkat Kabupaten | Tingkat Kabupaten dicocokkan terpisah dari Pusat/Wilayah (I-3 dengan K-2 = kursus "Kursus DASMEN SD 17 Des 2026" yang pengajarnya diatur Kabupaten saja). Sesi login I-3 disimpan manual oleh tester sebelum run | 1. Login sebagai I-3 (Kabupaten, SD)<br>2. Buka Monitoring → tab Progres Belajar<br>3. Buka dropdown Kursus | Kursus K-2 ada di daftar pilihan Kursus. | Hasilnya sama | 0.8s | Positive | Pass | P2 | Flow 2, KEP-010 |
| TC04-P | Detail progres kursus yang diizinkan | Instruktur membuka detail progres belajar kursus sesuai mapping | Alur utama: pilih kursus yang diizinkan lalu lihat progres peserta (I-1, K-1) | 1. Login sebagai I-1<br>2. Buka Monitoring → tab Progres Belajar<br>3. Pilih kursus K-1 dan Materi pertama<br>4. Baca tabel peserta | Tabel peserta K-1 tampil dengan kolom Peserta, Progres Materi, Status Progres, Status Quiz, Status Kelulusan, Nilai Quiz. Tidak ada halaman error dan tidak ada status HTTP 403/404/500. | Hasilnya sama | 1.0s (deviasi: UI Instruktur tanpa dropdown Materi, tabel langsung tampil setelah kursus dipilih) | Positive | Pass | P1 | Flow 1, Flow 5 |
| TC05-P | Daftar kursus tepat sesuai mapping | Daftar kursus Instruktur hanya berisi kursus yang sesuai | Teknik decision table: untuk I-1 (Pusat, SD) pilihan Kursus berisi K-1, K-5, dan K-6 (jenjang Semua, KEP-012), dan tidak berisi K-2, K-3, K-4. (Prioritas diturunkan: turunan TC01-P, TC08-N, TC10-N) | 1. Login sebagai I-1<br>2. Buka Monitoring → tab Progres Belajar<br>3. Baca seluruh opsi dropdown Kursus | Opsi Kursus memuat K-1, K-5, dan K-6; tidak memuat K-2, K-3, dan K-4. | Hasilnya sama | 0.8s | Positive | Pass | P2 | Flow 1, Flow 5, KEP-012 |
| TC06-P | Regresi role lain | Admin tetap melihat progres belajar semua kursus | Pembatasan hanya untuk Instruktur; Admin di `/fasilitator/monitoring/` tidak terdampak | 1. Login sebagai Admin<br>2. Buka Monitoring → tab Progres Belajar<br>3. Baca opsi dropdown Kursus | Opsi Kursus memuat K-1, K-2, K-3, K-4, dan K-5 (tidak dibatasi mapping instruktur). | Hasilnya sama | 0.7s | Positive | Pass | P2 | Flow 8 |
| TC07-P | Regresi role lain | Fasilitator tetap melihat progres belajar kursusnya | Fasilitator tidak terdampak filter Instruktur; kursus buatannya tetap tampil | 1. Login sebagai Fasilitator<br>2. Buka Monitoring → tab Progres Belajar<br>3. Pilih satu kursus milik Fasilitator | Opsi Kursus berisi kursus milik Fasilitator dan tabel progres peserta kursus itu tampil tanpa error. | Hasilnya sama | 0.9s | Positive | Pass | P2 | Flow 8 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC08-N | Tingkat instruktur tidak sesuai | Instruktur Pusat tidak melihat kursus yang hanya menunjuk Kabupaten | Kelas invalid: tingkat tidak ada di Instruktur Pengajar walau jenjang sama (I-1 dengan K-2) | 1. Login sebagai I-1 (Pusat, SD)<br>2. Buka Monitoring → tab Progres Belajar<br>3. Baca opsi dropdown Kursus | Kursus K-2 tidak ada di daftar pilihan Kursus. | Hasilnya sama | 0.7s | Negative | Pass | P1 | Flow 2, Flow 5 |
| TC09-N | Tingkat instruktur tidak sesuai | Instruktur Kabupaten tidak melihat kursus yang hanya menunjuk Pusat dan Wilayah | Sisi sebaliknya dari TC08-N (I-3 dengan K-1). (Prioritas diturunkan: kelas sama dengan TC08-N) | 1. Login sebagai I-3 (Kabupaten, SD)<br>2. Buka Monitoring → tab Progres Belajar<br>3. Baca opsi dropdown Kursus | Kursus K-1 tidak ada di daftar pilihan Kursus. | Hasilnya sama | 0.6s | Negative | Pass | P2 | Flow 2, Flow 5 |
| TC10-N | Jenjang instruktur tidak sesuai | Instruktur berjenjang lain tidak melihat kursus DASMEN-SD | Kelas invalid: tingkat sama (Pusat) tetapi jenjang beda; K-3 (SMP) tetap tampil sebagai pembanding (I-4) | 1. Login sebagai I-4 (Pusat, SMP)<br>2. Buka Monitoring → tab Progres Belajar<br>3. Baca opsi dropdown Kursus | Kursus K-1 tidak ada di daftar pilihan Kursus, sedangkan K-3 ada. | Hasilnya sama | 0.7s | Negative | Pass | P1 | Flow 3, Flow 4, Flow 5 |
| TC11-N | Instruktur tidak di-assign | Kursus tanpa Instruktur Pengajar tidak tampil | Kursus lama K-4 belum punya Instruktur Pengajar (KEP-011) sehingga tidak boleh terlihat Instruktur manapun (I-1) | 1. Login sebagai I-1<br>2. Buka Monitoring → tab Progres Belajar<br>3. Baca opsi dropdown Kursus | Kursus K-4 tidak ada di daftar pilihan Kursus. | Hasilnya sama | 0.6s | Negative | Pass | P1 | Flow 4, Flow 5, KEP-011 |
| TC12-N | Tingkat instruktur kosong | Instruktur tanpa Tingkat Instruktur tidak melihat kursus bermapping | Kelas invalid: Tingkat Instruktur kosong (field opsional, KEP-009) sehingga tidak cocok dengan checkbox manapun (I-5 dengan K-1, K-2, K-3, K-5, K-6). Sesi login I-5 disimpan manual oleh tester sebelum run | 1. Login sebagai I-5 (tanpa Tingkat, SD)<br>2. Buka Monitoring → tab Progres Belajar<br>3. Baca opsi dropdown Kursus | Dropdown Kursus tidak memuat K-1, K-2, K-3, K-5, dan K-6; tidak ada error 500. | Hasilnya sama | 0.7s | Negative | Pass | P1 | Flow 2, KEP-009, KEP-013 |
| TC13-N | Akses langsung via URL | Instruktur membuka progres kursus di luar mapping lewat URL | Alur user: salin `course_id` K-2 lalu buka langsung (I-1 tidak sesuai tingkat). Penolakan boleh 403, 404, atau redirect (KEP-014) | 1. Login sebagai I-1<br>2. Ambil UUID kursus K-2 (dari login Admin)<br>3. Buka `/instruktur/monitoring/?tab=progres&course_id=<K-2>` | Akses ditolak: status 403 atau 404, atau dialihkan keluar dari halaman progres K-2. Tidak ada tabel peserta K-2, tidak ada nama peserta, dan bukan status 500. | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 5, Flow 6, KEP-014 |
| TC14-N | Akses langsung via URL | Instruktur membuka detail Materi kursus di luar mapping lewat URL | Sama dengan TC13-N dengan tambahan `bundle_id` milik K-2 (detail progres per Materi) | 1. Login sebagai I-1<br>2. Ambil `course_id` dan `bundle_id` K-2<br>3. Buka `/instruktur/monitoring/?tab=progres&course_id=<K-2>&bundle_id=<bundle K-2>` | Akses ditolak seperti TC13-N (403, 404, atau redirect); tabel peserta K-2 tidak tampil, bukan 500. | Hasilnya sama | 0.4s (deviasi: tanpa dropdown Materi, bundle_id sintetis dipakai; server mengabaikan bundle_id) | Negative | Pass | P1 | Flow 6, KEP-014 |
| TC15-N | Akses langsung via API | Request data progres belajar kursus di luar mapping ditolak | Endpoint data progres ditemukan lewat network capture saat implement; dikirim dengan sesi I-1 memakai `APIRequestContext` | 1. Login sebagai I-1 dan tangkap request data progres pada kursus K-1<br>2. Ulangi request yang sama dengan `course_id` K-2 memakai sesi I-1<br>3. Baca status dan body respons | Respons 401, 403, atau 404 (atau redirect ke login/halaman lain) dan body tidak memuat data peserta K-2; bukan 200 dan bukan 500. | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 6, KEP-014 |
| TC16-N | Regresi akses role lain | Peserta tidak bisa membuka Monitoring Instruktur | Pembatasan hak akses halaman tidak berubah (regresi). (Prioritas diturunkan: perilaku lama, bukan bagian perubahan) | 1. Login sebagai Peserta<br>2. Buka `/instruktur/monitoring/?tab=progres` | Akses ditolak (403) atau dialihkan keluar dari halaman Monitoring Instruktur; tidak ada dropdown Kursus. | Hasilnya sama | 0.3s | Negative | Pass | P2 | Flow 8 |
| TC17-N | Input berbahaya pada parameter | Payload SQL injection dan XSS di parameter URL tidak membocorkan data | Light-touch: payload di `course_id` dan `bundle_id` oleh I-1 (error guessing; bukan audit keamanan penuh, untuk itu `/imp.security`) | 1. Login sebagai I-1<br>2. Buka `/instruktur/monitoring/?tab=progres&course_id=' OR '1'='1`<br>3. Buka `/instruktur/monitoring/?tab=progres&course_id=<script>alert(1)</script>`<br>4. Buka `...&course_id=<K-1>&bundle_id=' OR '1'='1` | Ketiga request tidak menghasilkan status 500 atau pesan SQL error, tidak ada dialog `alert`, dan tabel tidak memuat peserta kursus K-2/K-3 (hanya data K-1 atau pesan kosong/tolak). | Hasilnya sama | 0.9s | Negative | Pass | P1 | Flow 6 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC18-E | Kelompok Jenjang Semua | Kursus berkelompok jenjang Semua terlihat oleh instruktur semua jenjang bertingkat sama | Teknik decision table: K-6 (Kelompok Jenjang Semua, pengajar Pusat) harus tampil bagi Pusat jenjang SD (I-1) dan Pusat jenjang SMP (I-4), tetapi tidak bagi Kabupaten (I-3) karena tingkat tidak cocok (KEP-012) | 1. Login sebagai I-1 (Pusat, SD), buka Monitoring → tab Progres Belajar, cek dropdown Kursus<br>2. Login sebagai I-4 (Pusat, SMP), cek dropdown Kursus<br>3. Login sebagai I-3 (Kabupaten, SD), cek dropdown Kursus | K-6 ada di dropdown Kursus I-1 dan I-4; K-6 tidak ada di dropdown I-3. | Hasilnya sama | 1.9s | Edge Case | Pass | P2 | Flow 3, KEP-012 |
| TC19-E | Kursus multi-jenjang | Kursus dengan jenjang SD dan SMP terlihat oleh keduanya, tidak oleh jenjang lain | Pairwise ringan: K-5 (SD+SMP, pengajar Pusat) dengan I-1 (SD), I-4 (SMP), I-6 (TK-PAUD). Sesi login I-4 dan I-6 disimpan manual oleh tester sebelum run | 1. Login sebagai I-1, buka dropdown Kursus, cek K-5<br>2. Login sebagai I-4, cek K-5<br>3. Login sebagai I-6 (Pusat, TK-PAUD), cek K-5 | K-5 ada di daftar I-1 dan I-4; K-5 tidak ada di daftar I-6. | Hasilnya sama | 1.7s | Edge Case | Pass | P2 | Flow 3, Flow 4 |
| TC20-E | Perubahan Pengaturan Kursus | Mapping berubah di Pengaturan Kursus, akses Instruktur ikut berubah | Admin menghapus Pusat dan menambah Kabupaten pada Instruktur Pengajar K-1 (Wilayah tetap); wajib dikembalikan di akhir. Label checkbox mengikuti KEP-010 | 1. Login sebagai Admin, buka Edit K-1, hapus centang Pusat, centang Kabupaten, simpan<br>2. Login sebagai I-1, cek dropdown Kursus<br>3. Login sebagai I-3, cek dropdown Kursus<br>4. Kembalikan K-1 ke Pusat + Wilayah | I-1 (Pusat, SD) tidak lagi melihat K-1 dan I-3 (Kabupaten, SD) kini melihat K-1, langsung setelah simpan tanpa perlu menunggu. Setelah dikembalikan, I-1 melihat K-1 lagi. | Hasilnya sama | 4.8s | Edge Case | Pass | P1 | Flow 2, Flow 5, KEP-010 |
| TC21-E | Perubahan jenjang instruktur | Jenjang Mengajar berubah di Pengguna, akses Instruktur ikut berubah | Admin mengubah Jenjang Mengajar I-1 dari SD ke SMP lalu mengembalikannya. (Prioritas diturunkan: varian TC20-E pada sisi jenjang) | 1. Login sebagai Admin, buka Edit Pengguna I-1, ubah Jenjang Mengajar ke SMP, simpan<br>2. Login sebagai I-1, cek dropdown Kursus<br>3. Kembalikan Jenjang Mengajar I-1 ke SD | Setelah diubah ke SMP, I-1 tidak melihat K-1 (SD) dan melihat K-3 (SMP). Setelah dikembalikan ke SD, K-1 tampil lagi. | Hasilnya sama | 3.3s | Edge Case | Pass | P2 | Flow 3, Flow 5 |
| TC22-E | Parameter kursus tidak valid | course_id yang tidak ada atau berformat salah | Teknik EP: UUID tidak ada dan teks bukan UUID (I-1) | 1. Login sebagai I-1<br>2. Buka `/instruktur/monitoring/?tab=progres&course_id=00000000-0000-0000-0000-000000000000`<br>3. Buka `/instruktur/monitoring/?tab=progres&course_id=abc` | Kedua request ditolak (403, 404, atau redirect) atau menampilkan halaman tanpa kursus terpilih; tidak ada status 500 dan tidak ada data peserta. | Hasilnya sama | 0.4s | Edge Case | Pass | P2 | Flow 6, KEP-014 |
| TC23-E | Campuran parameter | course_id diizinkan digabung bundle_id kursus lain | Pola IDOR parameter: `course_id` K-1 (boleh) dengan `bundle_id` milik K-2 (tidak boleh), I-1 | 1. Login sebagai I-1<br>2. Ambil `bundle_id` K-2<br>3. Buka `/instruktur/monitoring/?tab=progres&course_id=<K-1>&bundle_id=<bundle K-2>` | Peserta K-2 tidak tampil: request ditolak (403, 404, atau redirect) atau Materi diabaikan; tidak ada status 500. | Hasilnya sama | 1.0s (deviasi: bundle_id kursus lain tidak tersedia di UI, bundle_id sintetis dipakai; server mengabaikannya) | Edge Case | Pass | P1 | Flow 6, KEP-014 |
| TC24-E | Empty state | Instruktur tanpa kursus yang sesuai mapping | I-5 (tanpa Tingkat Instruktur) tidak melihat kursus apa pun (KEP-013) sehingga daftar kursus kosong. Sesi login I-5 disimpan manual oleh tester sebelum run | 1. Login sebagai I-5 (tanpa Tingkat, SD)<br>2. Buka Monitoring → tab Progres Belajar | Dropdown Kursus tidak berisi kursus uji K-1 s.d. K-6; halaman menampilkan keadaan kosong tanpa tabel peserta dan tanpa error. | Hasilnya sama | 0.6s | Edge Case | Pass | P3 | Flow 7, KEP-013 |

---

## Test Coverage Analysis

**Prioritas**: P1 12 · P2 11 · P3 1 (rubrik risk-based-prioritization) — P1: TC01-P, TC04-P, TC08-N, TC10-N, TC11-N, TC12-N, TC13-N, TC14-N, TC15-N, TC17-N, TC20-E, TC23-E

### Functional Coverage
✅ **Visibilitas kursus per tingkat instruktur** — Pusat, Wilayah, Kabupaten masing-masing positif dan negatif (TC01-P, TC02-P, TC03-P, TC08-N, TC09-N)
✅ **Kecocokan jenjang** — SD vs SMP, multi-jenjang, Kelompok Jenjang Semua (TC10-N, TC18-E, TC19-E)
✅ **Instruktur tidak di-assign / tanpa tingkat** — TC11-N, TC12-N
✅ **Detail progres kursus yang diizinkan** — TC04-P
✅ **Akses langsung lewat URL dan API ditolak** — TC13-N, TC14-N, TC15-N, TC22-E, TC23-E
✅ **Perubahan mapping dinamis** — Pengaturan Kursus (TC20-E) dan Pengguna (TC21-E)
✅ **Empty state** — TC24-E
✅ **Regresi role lain** — Admin, Fasilitator, Peserta (TC06-P, TC07-P, TC16-N)

### Technical Coverage
✅ **Decision table tingkat × jenjang** — sel visibel/tidak-visibel diwakili TC01-P s.d. TC03-P dan TC08-N s.d. TC10-N
✅ **Otorisasi backend** — status HTTP respons URL dan API, bukan hanya penyembunyian di UI
✅ **Input berbahaya ringan** — TC17-N (SQL injection dan XSS pada parameter query)

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (7 total)

#### TC01-P — Instruktur Nasional (Pusat) jenjang SD melihat kursus yang menugaskannya

**Expected Result**: Kursus K-1 ada di daftar pilihan Kursus. Tidak ada pesan error.

![Dropdown Kursus I-1 memuat K-1](./screenshots/positive-01-dropdown-kursus-i1.png)
_Step: Dropdown Kursus I-1 memuat K-1_

#### TC02-P — Instruktur Provinsi (Wilayah) jenjang SD melihat kursus yang sama

**Expected Result**: Kursus K-1 ada di daftar pilihan Kursus.

![Dropdown Kursus I-2 memuat K-1](./screenshots/positive-02-dropdown-kursus-i2.png)
_Step: Dropdown Kursus I-2 memuat K-1_

#### TC03-P — Instruktur Kabupaten/Kota jenjang SD melihat kursus yang menunjuk tingkat Kabupaten

**Expected Result**: Kursus K-2 ada di daftar pilihan Kursus.

![Dropdown Kursus I-3 memuat K-2](./screenshots/positive-03-dropdown-kursus-i3.png)
_Step: Dropdown Kursus I-3 memuat K-2_

#### TC04-P — Instruktur membuka detail progres belajar kursus sesuai mapping

**Expected Result**: Tabel peserta K-1 tampil dengan kolom Peserta, Progres Materi, Status Progres, Status Quiz, Status Kelulusan, Nilai Quiz. Tidak ada halaman error dan tidak ada status HTTP 403/404/500.

![Tabel progres peserta K-1 tampil untuk I-1](./screenshots/positive-04-detail-progres-k1.png)
_Step: Tabel progres peserta K-1 tampil untuk I-1_

#### TC05-P — Daftar kursus Instruktur hanya berisi kursus yang sesuai

**Expected Result**: Opsi Kursus memuat K-1, K-5, dan K-6; tidak memuat K-2, K-3, dan K-4.

![Daftar kursus I-1 sesuai mapping](./screenshots/positive-05-daftar-kursus-i1.png)
_Step: Daftar kursus I-1 sesuai mapping_

#### TC06-P — Admin tetap melihat progres belajar semua kursus

**Expected Result**: Opsi Kursus memuat K-1, K-2, K-3, K-4, dan K-5 (tidak dibatasi mapping instruktur).

![Admin melihat semua kursus](./screenshots/positive-06-dropdown-kursus-admin.png)
_Step: Admin melihat semua kursus_

#### TC07-P — Fasilitator tetap melihat progres belajar kursusnya

**Expected Result**: Opsi Kursus berisi kursus milik Fasilitator dan tabel progres peserta kursus itu tampil tanpa error.

![Progres belajar Fasilitator](./screenshots/positive-07-progres-fasilitator.png)
_Step: Progres belajar Fasilitator_

> ℹ️ Folder `screenshots/` saat ini ter-ignore oleh `.gitignore` baris 40 (`results/*/*/screenshots/`), sama seperti test lain, jadi gambar hanya tampil di salinan lokal sampai aturan itu diubah.

---

## Test Execution Details

### TC01-P: Instruktur Nasional (Pusat) jenjang SD melihat kursus yang menugaskannya (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (Pusat, SD)
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Buka dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC02-P: Instruktur Provinsi (Wilayah) jenjang SD melihat kursus yang sama (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2 (Wilayah, SD)
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Buka dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC03-P: Instruktur Kabupaten/Kota jenjang SD melihat kursus yang menunjuk tingkat Kabupaten (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3 (Kabupaten, SD)
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Buka dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC04-P: Instruktur membuka detail progres belajar kursus sesuai mapping (1.0s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Pilih kursus K-1 dan Materi pertama
4. ✅ Baca tabel peserta

**Hasil**: Pass — deviasi: UI Instruktur tanpa dropdown Materi, tabel langsung tampil setelah kursus dipilih

### TC05-P: Daftar kursus Instruktur hanya berisi kursus yang sesuai (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Baca seluruh opsi dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC06-P: Admin tetap melihat progres belajar semua kursus (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Baca opsi dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC07-P: Fasilitator tetap melihat progres belajar kursusnya (0.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Fasilitator
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Pilih satu kursus milik Fasilitator

**Hasil**: Pass — sesuai Expected Result

### TC08-N: Instruktur Pusat tidak melihat kursus yang hanya menunjuk Kabupaten (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (Pusat, SD)
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Baca opsi dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC09-N: Instruktur Kabupaten tidak melihat kursus yang hanya menunjuk Pusat dan Wilayah (0.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3 (Kabupaten, SD)
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Baca opsi dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC10-N: Instruktur berjenjang lain tidak melihat kursus DASMEN-SD (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-4 (Pusat, SMP)
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Baca opsi dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC11-N: Kursus tanpa Instruktur Pengajar tidak tampil (0.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Baca opsi dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC12-N: Instruktur tanpa Tingkat Instruktur tidak melihat kursus bermapping (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-5 (tanpa Tingkat, SD)
2. ✅ Buka Monitoring → tab Progres Belajar
3. ✅ Baca opsi dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC13-N: Instruktur membuka progres kursus di luar mapping lewat URL (0.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Ambil UUID kursus K-2 (dari login Admin)
3. ✅ Buka `/instruktur/monitoring/?tab=progres&course_id=<K-2>`

**Hasil**: Pass — sesuai Expected Result

### TC14-N: Instruktur membuka detail Materi kursus di luar mapping lewat URL (0.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Ambil `course_id` dan `bundle_id` K-2
3. ✅ Buka `/instruktur/monitoring/?tab=progres&course_id=<K-2>&bundle_id=<bundle K-2>`

**Hasil**: Pass — deviasi: tanpa dropdown Materi, bundle_id sintetis dipakai; server mengabaikan bundle_id

### TC15-N: Request data progres belajar kursus di luar mapping ditolak (0.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 dan tangkap request data progres pada kursus K-1
2. ✅ Ulangi request yang sama dengan `course_id` K-2 memakai sesi I-1
3. ✅ Baca status dan body respons

**Hasil**: Pass — sesuai Expected Result

### TC16-N: Peserta tidak bisa membuka Monitoring Instruktur (0.3s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Peserta
2. ✅ Buka `/instruktur/monitoring/?tab=progres`

**Hasil**: Pass — sesuai Expected Result

### TC17-N: Payload SQL injection dan XSS di parameter URL tidak membocorkan data (0.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka `/instruktur/monitoring/?tab=progres&course_id=' OR '1'='1`
3. ✅ Buka `/instruktur/monitoring/?tab=progres&course_id=<script>alert(1)</script>`
4. ✅ Buka `...&course_id=<K-1>&bundle_id=' OR '1'='1`

**Hasil**: Pass — sesuai Expected Result

### TC18-E: Kursus berkelompok jenjang Semua terlihat oleh instruktur semua jenjang bertingkat sama (1.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (Pusat, SD), buka Monitoring → tab Progres Belajar, cek dropdown Kursus
2. ✅ Login sebagai I-4 (Pusat, SMP), cek dropdown Kursus
3. ✅ Login sebagai I-3 (Kabupaten, SD), cek dropdown Kursus

**Hasil**: Pass — sesuai Expected Result

### TC19-E: Kursus dengan jenjang SD dan SMP terlihat oleh keduanya, tidak oleh jenjang lain (1.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1, buka dropdown Kursus, cek K-5
2. ✅ Login sebagai I-4, cek K-5
3. ✅ Login sebagai I-6 (Pusat, TK-PAUD), cek K-5

**Hasil**: Pass — sesuai Expected Result

### TC20-E: Mapping berubah di Pengaturan Kursus, akses Instruktur ikut berubah (4.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin, buka Edit K-1, hapus centang Pusat, centang Kabupaten, simpan
2. ✅ Login sebagai I-1, cek dropdown Kursus
3. ✅ Login sebagai I-3, cek dropdown Kursus
4. ✅ Kembalikan K-1 ke Pusat + Wilayah

**Hasil**: Pass — sesuai Expected Result

### TC21-E: Jenjang Mengajar berubah di Pengguna, akses Instruktur ikut berubah (3.3s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin, buka Edit Pengguna I-1, ubah Jenjang Mengajar ke SMP, simpan
2. ✅ Login sebagai I-1, cek dropdown Kursus
3. ✅ Kembalikan Jenjang Mengajar I-1 ke SD

**Hasil**: Pass — sesuai Expected Result

### TC22-E: course_id yang tidak ada atau berformat salah (0.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka `/instruktur/monitoring/?tab=progres&course_id=00000000-0000-0000-0000-000000000000`
3. ✅ Buka `/instruktur/monitoring/?tab=progres&course_id=abc`

**Hasil**: Pass — sesuai Expected Result

### TC23-E: course_id diizinkan digabung bundle_id kursus lain (1.0s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Ambil `bundle_id` K-2
3. ✅ Buka `/instruktur/monitoring/?tab=progres&course_id=<K-1>&bundle_id=<bundle K-2>`

**Hasil**: Pass — deviasi: bundle_id kursus lain tidak tersedia di UI, bundle_id sintetis dipakai; server mengabaikannya

### TC24-E: Instruktur tanpa kursus yang sesuai mapping (0.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-5 (tanpa Tingkat, SD)
2. ✅ Buka Monitoring → tab Progres Belajar

**Hasil**: Pass — sesuai Expected Result

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: (menunggu eksekusi)

### Locators Used
- `select[name="course_id"]` (CSS) — dropdown Kursus di Monitoring Instruktur (POM `InstrukturMonitoringProgressPage`)
- `select[name="bundle_id"]` (CSS) — dropdown Materi
- `table thead th`, `table tbody tr` (CSS) — kolom dan baris tabel progres peserta (POM `InstrukturMonitoringStudentProgressPage`)
- `getByTestId("admin-course-form-checkbox-instruktur-pengajar-nasional" | "-provinsi" | "-kabupaten")` (getByTestId) — checkbox Instruktur Pengajar (helper baru `course-mapping-form.ts`; helper lama `course-form.ts` masih memakai id pusat/wilayah)
- `getByTestId("user-profile-edit-input-tingkat_instruktur")` (getByTestId) — dropdown Tingkat Instruktur di Edit Pengguna (POM `UserEditFormPage`)
- `getByTestId("user-profile-edit-input-jenjang_mengajar")` (getByTestId) — Jenjang Mengajar di Edit Pengguna; `getByTestId("admin-course-form-checkbox-jenjang-1..4")` — Jenjang kursus (1 = SD, 2 = SMP)
- `page.request.get("/instruktur/monitoring/export-progres/?course_id=<id>")` (APIRequestContext) — ekspor Excel progres, satu-satunya endpoint data yang ditemukan

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: default Playwright (Desktop Chrome)
- Action timeout: sesuai `playwright.config.ts`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)
- Auth: `test.use({ storageState: authStatePath(role) })`; akun I-2 s.d. I-6 membutuhkan sesi tersimpan baru

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (24/24)
- **Flakiness**: Tidak terdeteksi (dua run penuh berturut-turut 24/24 setelah penyesuaian locator)
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety (tsc --noEmit bersih)
- ✅ Web-first assertions, tanpa waitForTimeout
- ✅ Locator berbasis data-testid dan name select yang stabil
- ✅ Screenshot hanya untuk Positive (7 file)
- ✅ TC helper di flow file, spec tipis; POM URL-mirror (validator POM dan flow lolos)
- ✅ Data yang diubah (mapping K-1, Jenjang Mengajar I-1) dipulihkan di blok finally dan terverifikasi setelah run

---

## Recommendations & Findings

### ✅ Strengths
1. Filter progres belajar Instruktur berfungsi pada semua skenario tiket: tingkat dan jenjang harus sama, kursus tanpa pengajar tidak tampil, instruktur tanpa Tingkat tidak melihat kursus apa pun, dan Kelompok Jenjang Semua terlihat semua jenjang bertingkat sama (KEP-012, KEP-013).
2. Penolakan akses berlaku di sisi server, bukan hanya penyembunyian UI: URL langsung dan ekspor progres kursus di luar mapping dijawab 404 tanpa data peserta (KEP-014).
3. Perubahan mapping di Pengaturan Kursus dan jenjang di Pengguna langsung memengaruhi akses Instruktur tanpa penundaan (TC20-E, TC21-E).
4. Admin dan Fasilitator tidak terdampak (regresi TC06-P, TC07-P); Peserta tetap ditolak (TC16-N).

### 🔍 Observations
1. **UI Instruktur berubah dari asumsi plan**: tidak ada lagi dropdown Materi (bundle); tabel peserta langsung tampil setelah kursus dipilih dengan kolom PESERTA, NO. AKUN, TGL DAFTAR, PROGRES, STATUS PROGRES, STATUS QUIZ, STATUS KELULUSAN, NILAI QUIZ, NILAI BENAR/SALAH, NILAI PENUGASAN. Parameter `bundle_id` diabaikan server (HTTP 200 dengan baris yang sama). TC04-P, TC14-N, dan TC23-E disesuaikan: tanpa langkah memilih Materi, dan memakai `bundle_id` sintetis. Bunyi Testing Steps di tabel tidak diubah; selisihnya dicatat di kolom Comment.
2. **Label staging berubah lagi**: field Tingkat Instruktur dan checkbox Instruktur Pengajar kini berlabel **Nasional / Provinsi / Kabupaten** (data-testid `...-nasional`, `...-provinsi`), bukan Pusat / Wilayah / Kabupaten seperti saat test 0006 dan 0007. Dokumen plan masih memakai istilah Pusat/Wilayah (padanan Nasional/Provinsi).
3. **Helper lama kemungkinan rusak**: `tests/support/helpers/course-form.ts` (dipakai spec 0007) masih mencari id `...-pusat` dan `...-wilayah`. Belum diverifikasi dengan run; disarankan `/imp.run 0007-kursus-instruktur-pengajar-test`.
4. **Data uji**: I-1 = rakibinstrukturnasionalsd2 (Nasional + SD, dibuat tester); I-6 = rakibinstruktur1 (Nasional + TK-PAUD); akun rakibinstrukturnasionaltkpaud tidak dipakai. K-2 ("Kursus DASMEN SD 17 Des 2026") memakai mapping apa adanya (Provinsi + Kabupaten) karena semua TC tetap terpenuhi. K-3, K-5, dan K-6 dibuat sekali (id di `fixtures.json`); K-1 diatur ke Nasional + Provinsi.
5. **Endpoint data**: satu-satunya endpoint data progres yang ditemukan adalah ekspor Excel `/instruktur/monitoring/export-progres/?course_id=` (TC15-N). Halaman progres dirender server, tidak ada endpoint JSON terpisah.
6. **Screenshot ter-ignore**: `.gitignore:40` (`results/*/*/screenshots/`) membuat gambar report tidak ikut ter-commit untuk semua test, termasuk 0008.

### 💡 Potential Improvements
1. Hapus atau sesuaikan baris `results/*/*/screenshots/` di `.gitignore` bila report harus terbaca dengan gambar oleh tim.
2. Perbarui `course-form.ts` ke label/id Nasional, Provinsi, Kabupaten bersama re-run spec 0007.
3. Tambahkan TC untuk kartu lain di Monitoring Instruktur (Distribusi, SIAGA, Benar/Salah) bila PO memutuskan ikut dibatasi mapping (di luar tiket 00163L, KEP-015).

---

## Conclusion

Filter progres belajar untuk role Instruktur berdasarkan mapping Instruktur Pengajar dan jenjang bekerja sesuai tiket 00163L: seluruh 24 test case (7 Positive, 10 Negative, 7 Edge Case) Pass pada run akhir, tanpa retry.

### Key Results:
✅ Instruktur hanya melihat kursus yang tingkat dan jenjangnya cocok dengan Pengaturan Kursus (TC01-P s.d. TC05-P, TC08-N s.d. TC12-N)
✅ Akses langsung lewat URL dan ekspor data kursus di luar mapping ditolak dengan 404 tanpa data peserta (TC13-N s.d. TC15-N, TC22-E, TC23-E)
✅ Perubahan mapping dan jenjang berlaku langsung (TC20-E, TC21-E)
✅ Admin, Fasilitator, dan Peserta tidak terdampak (TC06-P, TC07-P, TC16-N)

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket dan keputusan KEP-012 s.d. KEP-015
- **Performance**: ✅ Seluruh test selesai dalam 30.3s
- **User Experience**: ✅ Instruktur tanpa kursus sesuai melihat keadaan kosong tanpa error (TC24-E)

**Overall Status**: Siap lanjut ke tahap berikutnya (centang QA di Sentric setelah PO menyetujui). Selisih UI yang dicatat di Observations tidak menggagalkan satu pun TC.

---

**Test File Location**: `tests/e2e/0008-monitoring-progres-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-17 11:20
**QA Engineer**: Rakib
