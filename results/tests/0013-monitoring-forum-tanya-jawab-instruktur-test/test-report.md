# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-17 16:33, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0013-monitoring-forum-tanya-jawab-instruktur-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Monitoring — Pembatasan Tab Forum Tanya Jawab Role Instruktur Berdasarkan Mapping Instruktur Pengajar, Tingkat, dan Jenjang

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-17

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring → tab Forum Tanya Jawab (Instruktur: `/instruktur/monitoring/?tab=diskusi`; Admin dan Fasilitator: `/fasilitator/monitoring/?tab=diskusi`); sumber mapping: Pengaturan Kursus (Admin: `/moderation/all-courses/`) dan Pengguna (`/moderation/users/`)

## Description
Memastikan Instruktur (Nasional, Provinsi, Kabupaten/Kota) hanya melihat kursus di tab Forum Tanya Jawab yang menugaskan tingkat instrukturnya sebagai Instruktur Pengajar **dan** yang jenjangnya sama dengan jenjang instruktur. Kursus di luar mapping tidak tampil di daftar Pelatihan maupun di detail forum (halaman forum kursus, termasuk akses langsung lewat URL `course_id`), dan akses langsung ditolak. Role lain (Admin, Fasilitator) tidak terdampak.

**Sumber validasi skenario**:
1. Tiket [#001667](https://sentric.impstudio.id/ticket/001667/) — User Story, Role User, Link Halaman, Current Condition, Goal / Expected Result, To Do (dibaca 2026-12-17; deskripsi MCP **terpotong**, **dilengkapi salinan** `docs/tiket/001667.md` yang disalin 2026-12-17 langsung dari web Sentric — seluruh tiket terbaca; tracker `change_req` tidak punya section Flow maupun Acceptance Criteria; gambar Evidence Current Condition tidak dibaca)
2. Registri keputusan: KEP-011 (kursus lama tanpa Instruktur Pengajar), KEP-012 (kursus kelompok jenjang Semua terlihat semua jenjang, tingkat tetap wajib cocok), KEP-013 (Tingkat Instruktur kosong tidak melihat kursus apa pun), KEP-014 (penolakan akses langsung boleh 403, 404, atau redirect tanpa data dan bukan 500), KEP-016 (cukup salah satu jenjang cocok). Keputusan ini tercatat untuk test 0007 s.d. 0009 dan dipakai ulang oleh 0010 s.d. 0012; dipakai di sini sebagai oracle karena aturan mapping yang sama (lihat catatan ⚠️ di bawah)
3. Pengamatan staging read-only 2026-12-17 (probe akun I-1 s.d. I-6, Admin, Fasilitator, Peserta, dan anonim pada tab `?tab=diskusi`; sebaran jumlah diskusi seluruh 64 kursus lewat Admin), tangkapan `pages/monitoring_diskusi_instruktur_i1.html`, `pages/monitoring_diskusi_instruktur_i1_k1.html`, `pages/monitoring_diskusi_instruktur_i1_lms.html`, `pages/monitoring_diskusi_instruktur_i5.html`, `pages/monitoring_diskusi_admin.html`, `pages/monitoring_diskusi_admin_k1.html`, `pages/monitoring_diskusi_fasilitator.html` — dipakai untuk label, selector, dan bentuk penolakan; tidak mengubah Expected Result

> ℹ️ Dokumen acuan (`qa-kit.config.json` → `dokumen_acuan`): tidak dikonfigurasi, Langkah 2c dilewati. Sub-tiket: tidak ada. Catatan tiket: tidak ada.

> ⚠️ **Aturan keputusan lama dipakai ulang untuk tiket ini** — KEP-011, KEP-012, KEP-013, KEP-014, dan KEP-016 tercatat untuk test 0007 s.d. 0009 (0010 s.d. 0012 memakainya dengan cara yang sama), bukan 0013. Plan ini mengikutinya karena tiket 001667 memuat aturan mapping yang sama (tingkat DAN jenjang, Contoh 1 dan Contoh 2). Bila PO menghendaki aturan Forum Tanya Jawab berbeda (mis. kursus kelompok Semua tidak terlihat semua jenjang), TC22-E, TC14-N, TC15-N, dan TC23-E perlu direvisi lewat `/imp.replan`.

> ⚠️ **Selisih tiket vs staging pada bentuk penolakan** — Goal 8 menyebut akses langsung ditolak "403/redirect dengan pesan yang sesuai". Staging per 2026-12-17 menjawab **404 polos** ("Not Found — The requested resource was not found on this server.") untuk kursus di luar mapping, `course_id` tidak valid, dan payload SQL injection; route Fasilitator/Admin dan role Peserta dijawab **403**. KEP-014 mengizinkan 403, 404, atau redirect asalkan tanpa data dan bukan 500, sehingga plan memakai KEP-014 sebagai oracle. Tidak ada pesan penjelas pada 404; hal ini dicatat sebagai pengamatan untuk PO (bukan bug).

> ℹ️ **Detail Forum Tanya Jawab = halaman forum per kursus.** Tidak ada URL detail terpisah: memilih Pelatihan membuka `?tab=diskusi&course_id=<uuid>` yang memuat jenjang kursus, **Total Diskusi**, dan daftar bagian/materi dengan jumlah diskusinya (judul diskusi, isi, penulis, tanggal, jumlah balasan). Tiket menyebut "daftar" dan "detail" termasuk akses lewat URL; keduanya dicakup lewat dropdown Pelatihan dan akses langsung `course_id`.

> ℹ️ **Visibilitas tab untuk Instruktur tanpa Tingkat (I-5)**: pada staging tab **Forum Tanya Jawab** dan **Progres Belajar Peserta** tidak tampil di navigasi untuk I-5, dan `?tab=diskusi` dialihkan ke tab Umpan Balik (dengan `course_id` → 404). Ini berbeda dari tab Pengawasan (KEP-018: selalu tampil). Tiket tidak mengatur visibilitas tab; plan mencatatnya sebagai perilaku yang diamati. Intinya sesuai KEP-013: I-5 tidak melihat kursus apa pun di Forum. Bila PO menghendaki tab tetap tampil dengan dropdown kosong, TC14-N perlu direvisi.

> ℹ️ **Data forum**: dari 64 kursus di staging hanya **K-7 "LMS PPKB Daring DASMEN SD"** yang punya diskusi (Total Diskusi 1; materi "Konsep Pertumbuhan dan Perkembangan AUD", diskusi berjudul "asesmen", isi "apa yang dimaksud asesmen diagnostik?", penulis "septi", 27 Nov 2026, 0 balasan). K-1 s.d. K-6 berisi 0 diskusi (tampilan kosong "Belum ada diskusi di materi ini."). Karena itu TC isi diskusi memakai K-7 (hanya diizinkan Nasional-SD, yaitu I-1), TC daftar dan akses langsung memakai K-1 s.d. K-7 dan kursus PAUD. Test ini **tidak membuat diskusi baru** dan tidak mengubah mapping kursus kecuali TC25-E dan TC26-E, yang dipulihkan di akhir TC.

> ℹ️ **Label tingkat**: tiket memakai Instruktur Nasional / Provinsi / Kabupaten/Kota, dan staging per 2026-12-17 memakai **Nasional / Provinsi / Kabupaten** (dropdown Tingkat Instruktur di Pengguna dan 3 checkbox Instruktur Pengajar di Pengaturan Kursus). Plan memakai Nasional, Provinsi, Kabupaten.

> ℹ️ **Kondisi staging saat plan disusun (2026-12-17, probe read-only)**: tiket berstatus `in_review`, pembatasan sudah aktif. Daftar Pelatihan Instruktur memuat banyak kursus fixture `QA Test Kursus …` milik test 0007 yang tidak bisa dihapus lewat UI (I-1: 17, I-2: 15, I-3: 6, I-4: 17, I-6: 17) selain kursus kunci. Karena itu Expected daftar Pelatihan memeriksa **kursus kunci** (ada/tidak ada), bukan kecocokan persis seluruh isi dropdown. Admin melihat 64 kursus; Fasilitator melihat 13 kursus miliknya.

### Flow Tiket
Tiket (tracker `change_req`) tidak punya section Flow. Butir **Goal / Expected Result** dan **To Do** dipakai sebagai langkah yang harus tercakup, diberi nomor `Flow n` agar bisa dirujuk di kolom Ref.

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| Flow 1 | Instruktur hanya melihat kursus yang menugaskannya sebagai instruktur pengajar di Pengaturan Kursus (Goal 1) | TC01-P, TC06-P, TC25-E |
| Flow 2 | Mapping instruktur pengajar mengacu pada tingkat instruktur di Pengguna: Nasional, Provinsi, Kabupaten/Kota (Goal 2) | TC01-P, TC02-P, TC03-P, TC11-N, TC25-E |
| Flow 3 | Akses dicocokkan juga dengan jenjang instruktur; tingkat **dan** jenjang harus sama dengan Pengaturan Kursus (Goal 3) | TC01-P, TC04-P, TC05-P, TC12-N, TC22-E, TC23-E, TC26-E |
| Flow 4 | Contoh 1: kelompok DASMEN, jenjang SD, pengajar Nasional dan Provinsi — Nasional-SD dan Provinsi-SD melihat kursus (Goal 4) | TC01-P, TC02-P, TC06-P, TC08-P |
| Flow 5 | Contoh 2: kelompok PAUD tanpa set jenjang tetap terlihat oleh instruktur jenjang TK-PAUD (Goal 5, To Do 3) | TC05-P |
| Flow 6 | Instruktur dengan kelompok jenjang/jenjang lain, atau yang tidak di-assign, tidak melihat kursus (Goal 6) | TC03-P, TC04-P, TC05-P, TC13-N, TC14-N, TC15-N |
| Flow 7 | Kursus tidak sesuai mapping tidak tampil di daftar maupun detail forum; filter di sisi backend (Goal 7, To Do 4) | TC01-P, TC02-P, TC03-P, TC04-P, TC06-P, TC07-P, TC08-P, TC11-N, TC24-E, TC25-E, TC26-E |
| Flow 8 | Akses langsung ke detail lewat URL ditolak; validasi otorisasi endpoint dan halaman detail (Goal 8, To Do 5) | TC11-N, TC12-N, TC13-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC21-E |
| Flow 9 | Role selain Instruktur (mis. Admin) tidak terpengaruh (To Do 6) | TC09-P, TC10-P |

### Keterlacakan Dokumen Acuan
| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| KEP-011 | Kursus lama belum punya Instruktur Pengajar: tidak tampil bagi Instruktur | TC13-N |
| KEP-012 | Kelompok Jenjang Semua terlihat oleh semua jenjang; tingkat tetap wajib cocok | TC22-E |
| KEP-013 | Tingkat Instruktur kosong: tidak melihat kursus apa pun | TC14-N, TC15-N |
| KEP-014 | Penolakan akses langsung boleh 403, 404, atau redirect tanpa data dan bukan 500 | TC11-N, TC12-N, TC13-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC21-E |
| KEP-016 | Cukup salah satu jenjang cocok; kursus kelompok Semua tetap butuh tingkat cocok | TC23-E |
| To Do 1 | Petakan data instruktur pengajar di Pengaturan Kursus ke tingkat dan jenjang instruktur di Pengguna | — **Tidak dicakup**: pekerjaan analisis developer, bukan perilaku yang bisa diuji; hasil pemetaan diuji lewat Flow 1 s.d. Flow 3 |
| To Do 2 | Aturan pencocokan: ter-assign, tingkat sama, jenjang sesuai kelompok jenjang/jenjang kursus | — Dicakup lewat Flow 1 s.d. Flow 3 (TC01-P, TC02-P, TC11-N, TC12-N, TC22-E, TC23-E) |
| To Do 3 | Kelompok jenjang tanpa set jenjang (mis. PAUD) dipetakan ke jenjang master TK-PAUD | — Dicakup lewat Flow 5 (TC05-P) |
| To Do 4 | Filter pada query daftar Forum Tanya Jawab untuk role Instruktur di backend | — Dicakup lewat Flow 7 (TC01-P s.d. TC04-P, TC24-E) |
| To Do 5 | Validasi otorisasi pada endpoint dan halaman detail forum, akses langsung ditolak bila tidak sesuai mapping | — Dicakup lewat Flow 8 (TC11-N, TC12-N, TC13-N, TC15-N) |
| To Do 6 | Role selain Instruktur (mis. Admin) tidak terpengaruh | — Dicakup lewat Flow 9 (TC09-P, TC10-P) |
| To Do 7 | Uji skenario: sesuai mapping, tingkat berbeda, jenjang berbeda, tidak di-assign, kelompok jenjang tanpa set jenjang, akses URL langsung | — Dicakup lewat Flow 3 s.d. Flow 8 (TC01-P, TC05-P, TC11-N, TC12-N, TC13-N) |
| Evidence Current Condition | Tangkapan layar kondisi awal (sebelum perbaikan) | — **Tidak dicakup**: bukti kondisi lama, bukan perilaku yang diuji |
| Tab Progres, Umpan Balik, Pengawasan, Asesmen, Benar/Salah | Pembatasan mapping pada tab Monitoring lain | — **Tidak dicakup**: tiket lain (test 0008 s.d. 0012) |
| Reply/balasan diskusi dan pembuatan diskusi oleh peserta | Fitur forum di sisi peserta | — **Tidak dicakup**: di luar tiket (tiket hanya membatasi akses monitoring Instruktur) |

## Pre-Condition
1. Akun instruktur uji (milik test 0008; sesi login di `tests/fixtures/.auth/<nama>.json`, dibuat manual karena login dilindungi Turnstile):
   - **I-1** (`instruktur_i1`): Nasional + SD
   - **I-2** (`instruktur_i2`): Provinsi + SD
   - **I-3** (`instruktur_i3`): Kabupaten + SD
   - **I-4** (`instruktur_i4`): Nasional + SMP
   - **I-5** (`instruktur_i5`): tanpa Tingkat Instruktur (Jenjang Mengajar SD)
   - **I-6** (`instruktur`): Nasional + TK-PAUD
2. Kursus uji (K-1 s.d. K-6 milik test 0008, dibuat/diatur lewat `ensureFixtures` milik 0008 yang dipakai ulang; kursus tidak bisa dihapus lewat UI):
   - **K-1** "Kursus DASMEN SD 14Des 2026 5" (`7617f391-0c3c-4093-9fd9-36324345967d`): DASMEN, SD, Instruktur Pengajar **Nasional + Provinsi** (Contoh 1 tiket); Total Diskusi 0
   - **K-2** "Kursus DASMEN SD 17 Des 2026" (`83e4aa2f-cfdb-46d6-9c10-d0048e2adffa`): DASMEN, SD, Instruktur Pengajar **Provinsi + Kabupaten**
   - **K-3** "QA 0008 K-3 DASMEN SMP" (`4cabb855-e87e-40ab-a8ab-2a55e28ee32a`): DASMEN, SMP, pengajar Nasional + Provinsi
   - **K-4** "Kursus Baru Fasil 4" (`05345ed7-07fb-4c1c-a754-90b0c6b7fa88`): kursus lama tanpa Instruktur Pengajar (KEP-011)
   - **K-5** "QA 0008 K-5 DASMEN SD-SMP" (`da86239c-90fa-4dca-99ed-a07b934d7003`): DASMEN, jenjang **SD + SMP**, pengajar Nasional
   - **K-6** "QA 0008 K-6 Semua" (`dcf1f980-82c8-428b-9577-02e353ae025d`): Kelompok Jenjang **Semua**, pengajar Nasional
3. Kursus tambahan (data staging yang sudah ada; **tidak diubah** test ini):
   - **K-7** "LMS PPKB Daring DASMEN SD" (`6b0afdbe-b085-4a42-abe6-34ceaece7907`): DASMEN, SD; **satu-satunya kursus dengan diskusi** (Total Diskusi 1). Pada probe 2026-12-17 hanya terlihat oleh I-1 (Nasional-SD) sehingga diperlakukan sebagai pengajar Nasional saja — mapping **terverifikasi** di Admin → Pengaturan Kursus pada 2026-12-17 (DASMEN, jenjang SD, Instruktur Pengajar Nasional)
   - **K-8** "Kursus PAUD 15 Des 2026" (`80c8e2a7-6e02-4175-8f1e-76d79e19f877`) dan **K-9** "Kursus PAUD 17 Des 2026" (`b0144c70-3c74-4ca8-8da1-6965c0ad6ad0`): kelompok jenjang PAUD tanpa set jenjang, terlihat oleh I-6 (Contoh 2 tiket). Mapping **terverifikasi** di Admin 2026-12-17: K-8 pengajar Nasional + Provinsi + Kabupaten, K-9 pengajar Nasional
4. Login sesuai role di tiap TC, lalu buka Monitoring → tab Forum Tanya Jawab.
5. Daftar Pelatihan yang **diamati 2026-12-17** (dasar Expected; tetap diverifikasi saat run, kursus kunci saja): I-1 memuat K-1, K-5, K-6, K-7; I-2 memuat K-1, K-2; I-3 memuat K-2; I-4 memuat K-3, K-5, K-6; I-6 memuat K-6, K-8, K-9; I-5 tidak punya tab Forum.

## User Role
Instruktur (Nasional, Provinsi, Kabupaten/Kota); regresi: Admin, Fasilitator, Peserta

## User Login Data
username: rakibinstrukturnasionalsd2@yopmail.com (I-1), rakibinstruktur2@yopmail.com (I-2), rakibinstruktur3@yopmail.com (I-3), rakibinstrukturnasionalsmp@yopmail.com (I-4), rakibinstrukturtanpatingkat@yopmail.com (I-5), rakibinstruktur1@yopmail.com (I-6), admin-ppkb-pai@impstudio.co.id (admin), fasilitatortes@yopmail.com (fasilitator), rakibpeserta@yopmail.com (peserta)
password: (lihat `tests/fixtures/credentials.ts`, gitignored)

## Test Data
Akun I-1 s.d. I-6 dan kursus K-1 s.d. K-9 seperti di Pre-Condition. Payload keamanan ringan: `' OR '1'='1` pada parameter `course_id` dan `<script>alert(1)</script>` pada kolom "Cari pelatihan...". Nilai `course_id` tidak valid: `00000000-0000-0000-0000-000000000000` dan `abc`. Data diskusi pembanding (K-7): Total Diskusi 1, diskusi "asesmen" oleh "septi", 27 Nov 2026 — dibandingkan dengan tampilan Admin, bukan nilai mati. TC25-E (mapping K-1) dan TC26-E (Jenjang Mengajar I-1) mengubah data lewat Admin dan **wajib mengembalikannya** di akhir TC (K-1: Nasional + Provinsi; I-1: SD).

**Lifecycle**: skipped (no delete UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 62.4s (28 test, 1 worker) |
| **Total Test Cases** | 28 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-17 16:36 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 28 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **28** |

**Result**: 28 dari 28 test case Pass (100%). Tidak ada Fail, Block, flaky, maupun retry. 9 test prioritas P1 lulus pada run P1 terpisah (24.6s). Tiga kegagalan awal selama pengembangan (TC06-P, TC09-P, TC07-P) disebabkan locator di kode test (`#monitoring-course-jenjang` ternyata `data-testid`; item diskusi Admin tanpa `id="disc-list-…"`), bukan perilaku aplikasi, dan sudah diperbaiki sebelum run akhir.

## Tiket / Reference
[#001667](https://sentric.impstudio.id/ticket/001667/)

## Tracker
Change Request

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Daftar Pelatihan Forum Instruktur Nasional-SD | Dropdown Pelatihan hanya memuat kursus yang cocok untuk I-1 | Memastikan I-1 (Nasional, SD) hanya melihat kursus yang menugaskan Nasional dan berjenjang SD (Contoh 1 tiket), dan tidak melihat kursus tingkat atau jenjang lain | 1. Login sebagai I-1<br>2. Buka Monitoring → tab Forum Tanya Jawab<br>3. Buka dropdown "Pilih Pelatihan"<br>4. Periksa kehadiran K-1, K-5, K-6, K-7 dan K-2, K-3, K-4 | Tab Forum Tanya Jawab tampil. Dropdown memuat K-1, K-5, K-6, dan K-7. Dropdown **tidak** memuat K-2 (pengajar Provinsi + Kabupaten), K-3 (SMP), dan K-4 (tanpa Instruktur Pengajar). Kursus lain yang cocok mapping boleh ada; yang diperiksa adalah kursus kunci | Hasilnya sama | 1.3s | Positive | Pass | P1 | Flow 1, Flow 2, Flow 3, Flow 4, Flow 7 |
| TC02-P | Daftar Pelatihan Forum Instruktur Provinsi-SD | Dropdown Pelatihan memuat K-1 dan K-2 untuk I-2 | Memastikan I-2 (Provinsi, SD) melihat K-1 (Contoh 1 tiket) dan K-2, tetapi tidak melihat kursus yang hanya menugaskan Nasional (K-5, K-6, K-7) maupun jenjang SMP (K-3). (Prioritas diturunkan: variasi tingkat; kelas yang sama dicakup TC01-P dan TC11-N) | 1. Login sebagai I-2<br>2. Buka tab Forum Tanya Jawab<br>3. Buka dropdown "Pilih Pelatihan"<br>4. Periksa K-1, K-2 dan K-3, K-4, K-5, K-6, K-7 | Dropdown memuat K-1 dan K-2. Dropdown **tidak** memuat K-3, K-4, K-5, K-6, dan K-7 | Hasilnya sama | 1.1s | Positive | Pass | P2 | Flow 2, Flow 4, Flow 7 |
| TC03-P | Daftar Pelatihan Forum Instruktur Kabupaten-SD | Dropdown Pelatihan hanya memuat K-2 untuk I-3 | Memastikan I-3 (Kabupaten, SD) hanya melihat kursus yang menugaskan Kabupaten; K-1 (pengajar Nasional + Provinsi) tidak tampil | 1. Login sebagai I-3<br>2. Buka tab Forum Tanya Jawab<br>3. Buka dropdown "Pilih Pelatihan"<br>4. Periksa K-1 s.d. K-7 | Dropdown memuat K-2. Dropdown **tidak** memuat K-1, K-3, K-4, K-5, K-6, dan K-7 | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 2, Flow 6, Flow 7 |
| TC04-P | Daftar Pelatihan Forum penyaringan jenjang SMP | Dropdown Pelatihan menyaring jenjang SMP untuk I-4 | Memastikan I-4 (Nasional, SMP) melihat kursus SMP dan kursus yang mencakup SMP, tetapi tidak melihat kursus SD saja walau tingkatnya cocok | 1. Login sebagai I-4<br>2. Buka tab Forum Tanya Jawab<br>3. Buka dropdown "Pilih Pelatihan"<br>4. Periksa K-3, K-5, K-6 dan K-1, K-7 | Dropdown memuat K-3, K-5 (SD + SMP), dan K-6 (kelompok Semua). Dropdown **tidak** memuat K-1 dan K-7 (SD saja), dan tidak memuat K-2 maupun K-4 | Hasilnya sama | 0.9s | Positive | Pass | P2 | Flow 3, Flow 6, Flow 7 |
| TC05-P | Daftar Pelatihan Forum kelompok PAUD tanpa set jenjang | Instruktur jenjang TK-PAUD melihat kursus kelompok PAUD (Contoh 2) | Memastikan kursus kelompok jenjang PAUD tanpa set jenjang tetap terlihat oleh instruktur berjenjang TK-PAUD (I-6) dan tidak terlihat oleh instruktur jenjang lain (I-1 sebagai pembanding) | 1. Login sebagai I-6<br>2. Buka tab Forum Tanya Jawab<br>3. Periksa dropdown untuk K-8, K-9, K-6 dan K-1, K-3, K-5, K-7<br>4. Logout, login sebagai I-1<br>5. Periksa dropdown Forum untuk K-8 dan K-9 | I-6: dropdown memuat K-8, K-9 (kelompok PAUD, dipetakan ke TK-PAUD), dan K-6 (Semua); **tidak** memuat K-1, K-3, K-5, K-7. I-1: dropdown **tidak** memuat K-8 maupun K-9 | Hasilnya sama | 2.1s | Positive | Pass | P2 | Flow 3, Flow 5, Flow 6 |
| TC06-P | Detail Forum kursus yang sesuai mapping | I-1 memilih K-1 dari dropdown dan halaman forum tampil lengkap | Memastikan memilih Pelatihan yang diizinkan membuka halaman forum kursus: jenjang kursus, Total Diskusi, dan daftar bagian/materi. Alur inti Instruktur memantau forum | 1. Login sebagai I-1<br>2. Buka tab Forum Tanya Jawab<br>3. Pilih "Kursus DASMEN SD 14Des 2026 5" dari dropdown<br>4. Periksa URL, jenjang, Total Diskusi, daftar bagian | URL memuat `tab=diskusi` dan `course_id` K-1. Tampil "Jenjang: DASMEN (SD)", Total Diskusi 0, bagian "1. Bagian 1" dengan daftar materi masing-masing "(0 diskusi)" dan "Belum ada diskusi di materi ini." Tidak ada error | Hasilnya sama | 1.8s | Positive | Pass | P1 | Flow 1, Flow 4, Flow 7 |
| TC07-P | Detail Forum berisi diskusi | I-1 membuka K-7 dan melihat diskusi yang sama dengan Admin | Memastikan isi diskusi (judul, isi, penulis, tanggal, balasan) pada kursus yang diizinkan tampil utuh dan sama dengan yang dilihat Admin | 1. Login sebagai Admin, buka `/fasilitator/monitoring/?tab=diskusi&course_id=<K-7>`, catat Total Diskusi dan diskusi<br>2. Login sebagai I-1, buka `/instruktur/monitoring/?tab=diskusi&course_id=<K-7>`<br>3. Bandingkan Total Diskusi, materi, dan isi diskusi | I-1 melihat "Jenjang: DASMEN (SD)" dan Total Diskusi 1; materi "Konsep Pertumbuhan dan Perkembangan AUD (1 diskusi)" memuat diskusi "asesmen" — "apa yang dimaksud asesmen diagnostik?", penulis "septi", 27 Nov 2026, "0 balasan". Seluruhnya sama dengan tampilan Admin (nilai diamati 2026-12-17, acuan akhir = tampilan Admin) | Hasilnya sama | 2.7s | Positive | Pass | P2 | Flow 7 |
| TC08-P | Detail Forum dibuka Instruktur Provinsi | I-2 membuka K-1 dan melihat halaman yang sama dengan I-1 | Memastikan Instruktur Provinsi-SD juga dapat membuka kursus Contoh 1 tiket (pengajar Nasional + Provinsi) | 1. Login sebagai I-2<br>2. Buka tab Forum Tanya Jawab, pilih K-1<br>3. Bandingkan jenjang dan Total Diskusi dengan tampilan I-1 | Halaman forum K-1 terbuka: "Jenjang: DASMEN (SD)", Total Diskusi 0, bagian "1. Bagian 1" sama dengan yang dilihat I-1 | Hasilnya sama | 2.5s | Positive | Pass | P2 | Flow 4, Flow 7 |
| TC09-P | Admin tidak terdampak | Admin tetap melihat semua kursus di tab Forum Tanya Jawab | Memastikan pembatasan hanya berlaku untuk role Instruktur; Admin tetap melihat seluruh kursus dan dapat membuka kursus mana pun | 1. Login sebagai Admin<br>2. Buka `/fasilitator/monitoring/?tab=diskusi`<br>3. Periksa dropdown untuk K-1 s.d. K-9<br>4. Pilih K-2 | Dropdown memuat K-1 s.d. K-9 (seluruh kursus, termasuk K-4 tanpa Instruktur Pengajar). K-2 terbuka dengan "Jenjang: DASMEN (SD)" dan Total Diskusi 0. Tidak ada kursus yang hilang | Hasilnya sama | 1.6s | Positive | Pass | P1 | Flow 9 |
| TC10-P | Fasilitator tidak terdampak | Fasilitator tetap membuka tab Forum Tanya Jawab untuk kursus miliknya | Memastikan Fasilitator tidak terdampak pembatasan Instruktur | 1. Login sebagai Fasilitator<br>2. Buka `/fasilitator/monitoring/?tab=diskusi`<br>3. Periksa dropdown<br>4. Buka K-4 lewat dropdown | Tab Forum Tanya Jawab tampil. Dropdown memuat kursus milik Fasilitator (mis. "Kursus Baru Fasil 3", "Kursus Baru Fasil 4", "Kursus Baru Fasil 5"). K-4 terbuka (200) dengan Total Diskusi 0 | Hasilnya sama | 1.1s | Positive | Pass | P2 | Flow 9 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC11-N | Akses langsung — tingkat tidak sesuai | I-2 membuka K-7 (hanya Nasional) lewat URL ditolak dan isi diskusi tidak bocor | Memastikan kursus yang tidak menugaskan tingkat Provinsi tidak dapat dibuka walau jenjang cocok (SD), termasuk kursus yang punya data diskusi | 1. Login sebagai I-2<br>2. Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-7>`<br>3. Periksa status, isi halaman, dan kemunculan judul "asesmen" atau isi diskusinya | Akses ditolak: 403, 404, atau redirect (staging: 404 "Not Found"). Tidak tampil Total Diskusi, daftar materi, judul "asesmen", maupun isi diskusi K-7. Bukan 500 | Hasilnya sama | 0.8s | Negative | Pass | P1 | Flow 2, Flow 7, Flow 8, KEP-014 |
| TC12-N | Akses langsung — jenjang tidak sesuai | I-1 membuka K-3 (jenjang SMP) lewat URL ditolak | Memastikan kursus yang tingkatnya cocok (Nasional) tetapi jenjangnya berbeda tidak dapat dibuka oleh instruktur berjenjang SD | 1. Login sebagai I-1<br>2. Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-3>`<br>3. Periksa status dan isi halaman | Akses ditolak: 403, 404, atau redirect (staging: 404). Tidak tampil data forum K-3. Bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 3, Flow 8, KEP-014 |
| TC13-N | Akses langsung — kursus tidak di-assign | I-1 membuka K-4 (tanpa Instruktur Pengajar) lewat URL ditolak | Memastikan kursus lama yang belum punya Instruktur Pengajar tidak dapat dibuka Instruktur mana pun. (Prioritas diturunkan: kelas akses sama dengan TC11-N dan TC12-N; ini variasi tidak di-assign) | 1. Login sebagai I-1<br>2. Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-4>`<br>3. Periksa status dan isi halaman | Akses ditolak: 403, 404, atau redirect (staging: 404). Tidak tampil data forum K-4. Bukan 500 | Hasilnya sama | 0.9s | Negative | Pass | P2 | Flow 6, Flow 8, KEP-011, KEP-014 |
| TC14-N | Instruktur tanpa Tingkat — tab Forum | I-5 (tanpa Tingkat Instruktur) tidak mendapat tab Forum Tanya Jawab | Memastikan Instruktur tanpa Tingkat tidak melihat kursus apa pun di Forum (KEP-013). Staging menyembunyikan tabnya. (Prioritas diturunkan: perilaku tab mengikuti pengamatan staging, bukan aturan tertulis di tiket) | 1. Login sebagai I-5<br>2. Buka Monitoring<br>3. Periksa navigasi tab<br>4. Buka `/instruktur/monitoring/?tab=diskusi` langsung | Navigasi tab **tidak** memuat "Forum Tanya Jawab" (dan "Progres Belajar Peserta"). Membuka `?tab=diskusi` dialihkan ke tab Umpan Balik. ⚠️ Bila tab ternyata tampil, dropdown Pelatihan wajib kosong. Tidak ada kursus di Forum | Hasilnya sama | 0.9s | Negative | Pass | P2 | Flow 6, KEP-013 |
| TC15-N | Akses langsung — Instruktur tanpa Tingkat | I-5 membuka K-1 lewat URL forum tidak menampilkan data | Memastikan Instruktur tanpa Tingkat tidak dapat membuka forum kursus lewat URL langsung | 1. Login sebagai I-5<br>2. Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-1>`<br>3. Periksa status, URL akhir, dan isi halaman | Akses ditolak: 403, 404, atau redirect (staging: dialihkan ke tab Umpan Balik lalu 404). Tidak tampil Total Diskusi atau materi K-1. Bukan 500 | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 6, Flow 8, KEP-013, KEP-014 |
| TC16-N | Akses lewat route role lain | Instruktur membuka route Fasilitator/Admin untuk forum ditolak | Memastikan Instruktur tidak dapat melewati pembatasan dengan memakai route monitoring milik Fasilitator/Admin yang menampilkan semua kursus | 1. Login sebagai I-1<br>2. Buka langsung `/fasilitator/monitoring/?tab=diskusi&course_id=<K-2>`<br>3. Periksa status dan isi halaman | Akses ditolak: 403 (staging: 403), atau 404/redirect. Tidak tampil data forum K-2 maupun dropdown semua kursus. Bukan 500 | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 8, KEP-014 |
| TC17-N | Akses Peserta | Peserta membuka tab Forum Monitoring Instruktur ditolak | Memastikan role Peserta tidak dapat membuka halaman monitoring Instruktur. (Prioritas diturunkan: penjagaan role umum yang sama untuk semua tab monitoring) | 1. Login sebagai Peserta<br>2. Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Akses ditolak: 403 (staging: 403), atau 404/redirect. Tidak tampil data forum. Bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P2 | Flow 8, KEP-014 |
| TC18-N | Akses tanpa login | Pengguna anonim membuka URL forum diarahkan ke halaman login | Memastikan data forum tidak dapat dibuka tanpa login. (Prioritas diturunkan: penjagaan sesi umum) | 1. Tanpa login (konteks bersih)<br>2. Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-1>`<br>3. Periksa URL akhir dan isi halaman | Dialihkan ke `/accounts/login/` (atau ditolak 401/403). Tidak tampil data forum | Hasilnya sama | 0.8s | Negative | Pass | P2 | Flow 8, KEP-014 |
| TC19-N | Input berbahaya pada course_id | Payload SQL injection pada course_id tidak menembus filter akses | Verifikasi ringan: parameter `course_id` yang disisipi SQL injection dasar tidak melewati filter mapping dan tidak memicu error server | 1. Login sebagai I-1<br>2. Buka `/instruktur/monitoring/?tab=diskusi&course_id=%27%20OR%20%271%27%3D%271`<br>3. Periksa status dan isi halaman | Ditolak: 403, 404, atau redirect (staging: 404). Tidak tampil forum kursus apa pun. **Tidak** ada 500 atau pesan SQL error (Traceback, OperationalError, SQLSTATE) | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 8, KEP-014 |
| TC20-N | Input berbahaya pada kolom cari | Payload XSS pada kolom "Cari pelatihan..." tidak dieksekusi | Verifikasi ringan: teks `<script>alert(1)</script>` yang diketik di kolom cari Pelatihan ditampilkan/diabaikan sebagai teks, tidak dieksekusi. (error guessing: kolom cari adalah satu-satunya input teks di tab ini; tanpa acuan tertulis) | 1. Login sebagai I-1<br>2. Buka tab Forum Tanya Jawab, buka dropdown<br>3. Ketik `<script>alert(1)</script>` di "Cari pelatihan..."<br>4. Pantau dialog browser dan isi daftar | Tidak ada dialog `alert`. Daftar tidak menampilkan kursus yang cocok (kosong). Teks tidak dirender sebagai elemen aktif. Tidak ada 500 | Hasilnya sama | 1.0s | Negative | Pass | P1 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC21-E | course_id tidak valid | course_id bukan UUID atau UUID tidak dikenal tidak menampilkan data dan bukan 500 | Boundary pada parameter `course_id`: teks `abc` dan UUID nol `00000000-0000-0000-0000-000000000000` | 1. Login sebagai I-1<br>2. Buka `/instruktur/monitoring/?tab=diskusi&course_id=abc`<br>3. Buka `/instruktur/monitoring/?tab=diskusi&course_id=00000000-0000-0000-0000-000000000000`<br>4. Periksa status dan isi halaman | Kedua URL ditolak: 403, 404, atau redirect (staging: 404). Tidak tampil data forum. Bukan 500 | Hasilnya sama | 0.6s | Edge Case | Pass | P2 | Flow 8, KEP-014 |
| TC22-E | Kursus kelompok jenjang Semua | K-6 tampil untuk Nasional semua jenjang, tidak untuk Provinsi dan Kabupaten | Aturan KEP-012: kelompok Semua terlihat semua jenjang, tetapi tingkat instruktur tetap wajib cocok (K-6 pengajar Nasional) | 1. Login sebagai I-1, I-4, dan I-6 bergantian, periksa K-6 di dropdown Forum<br>2. Login sebagai I-2 dan I-3 bergantian, periksa K-6<br>3. Sebagai I-2, buka `course_id=<K-6>` langsung | I-1, I-4, I-6 (Nasional, jenjang SD, SMP, TK-PAUD): dropdown memuat K-6. I-2 (Provinsi) dan I-3 (Kabupaten): dropdown **tidak** memuat K-6 dan akses langsung ditolak (staging: 404) | Hasilnya sama | 6.7s | Edge Case | Pass | P2 | Flow 3, KEP-012 |
| TC23-E | Kursus multi-jenjang | K-5 (SD + SMP) tampil untuk SD dan SMP, tidak untuk Provinsi maupun TK-PAUD | Aturan KEP-016: cukup salah satu jenjang kursus cocok; tingkat tetap wajib cocok | 1. Login sebagai I-1 (SD) dan I-4 (SMP) bergantian, periksa K-5 di dropdown Forum<br>2. Login sebagai I-2 (Provinsi) dan I-6 (TK-PAUD) bergantian, periksa K-5 | I-1 dan I-4: dropdown memuat K-5. I-2 (tingkat tidak cocok) dan I-6 (jenjang tidak cocok): dropdown **tidak** memuat K-5 | Hasilnya sama | 4.2s | Edge Case | Pass | P2 | Flow 3, KEP-016 |
| TC24-E | Autocomplete Pelatihan | Pencarian pelatihan tidak membocorkan kursus di luar mapping | Kolom "Cari pelatihan..." hanya menyaring dari daftar yang diizinkan; mengetik nama kursus di luar mapping tidak memunculkannya | 1. Login sebagai I-1<br>2. Buka dropdown Forum, ketik "17 Des 2026" (nama K-2)<br>3. Ketik "SMP" (nama K-3)<br>4. Ketik "14Des 2026 5" (K-1, kontrol) | Mengetik "17 Des 2026": K-2 tidak muncul. Mengetik "SMP": K-3 tidak muncul. Mengetik "14Des 2026 5": K-1 muncul. Tidak ada kursus di luar mapping yang pernah tampil | Hasilnya sama | 1.2s | Edge Case | Pass | P2 | Flow 7 |
| TC25-E | Mapping kursus berubah | I-2 kehilangan akses K-1 saat Instruktur Pengajar K-1 diubah, lalu pulih | Admin mengubah Instruktur Pengajar K-1 dari Nasional + Provinsi menjadi Nasional saja; pembatasan Forum harus mengikuti perubahan tanpa cache. **Data diubah lalu dipulihkan di blok finally** | 1. Login sebagai I-2, pastikan K-1 ada di dropdown Forum<br>2. Admin: ubah Instruktur Pengajar K-1 menjadi Nasional saja<br>3. I-2: muat ulang tab Forum dan buka `course_id=<K-1>` langsung<br>4. Admin: kembalikan ke Nasional + Provinsi<br>5. I-2: periksa lagi | Setelah diubah: K-1 hilang dari dropdown I-2 dan akses langsung ditolak (staging: 404). Setelah dipulihkan: K-1 muncul lagi dan halaman forum K-1 terbuka. Mapping K-1 akhir = Nasional + Provinsi | Hasilnya sama | 9.4s | Edge Case | Pass | P2 | Flow 1, Flow 2, Flow 7 |
| TC26-E | Jenjang instruktur berubah | I-1 kehilangan akses K-1 saat Jenjang Mengajar diubah ke SMP, lalu pulih | Admin mengubah Jenjang Mengajar I-1 dari SD ke SMP di menu Pengguna; hanya kursus berjenjang SMP (atau Semua) yang tersisa. **Data diubah lalu dipulihkan di blok finally** | 1. Login sebagai I-1, pastikan K-1 ada di dropdown Forum<br>2. Admin: ubah Jenjang Mengajar I-1 menjadi SMP<br>3. I-1: muat ulang tab Forum, periksa K-1 dan K-3, buka `course_id=<K-1>` langsung<br>4. Admin: kembalikan ke SD<br>5. I-1: periksa lagi | Setelah diubah: K-1 hilang dari dropdown dan akses langsung ditolak (staging: 404); K-3 (SMP) muncul. Setelah dipulihkan: K-1 muncul kembali dan K-3 hilang. Jenjang I-1 akhir = SD | Hasilnya sama | 5.8s | Edge Case | Pass | P2 | Flow 3, Flow 7 |
| TC27-E | Reset pilihan Pelatihan | Tombol reset mengembalikan halaman ke keadaan awal | Setelah memilih kursus, tombol "Reset pilih pelatihan" mengosongkan pilihan dan menyembunyikan data forum. (error guessing: kenyamanan UI, tanpa acuan tertulis) | 1. Login sebagai I-1<br>2. Pilih K-1 dari dropdown Forum<br>3. Klik tombol "Reset pilih pelatihan" | Pilihan kosong ("-- Pilih Pelatihan --"). Tampil pesan "Pilih pelatihan untuk melihat forum tanya jawab." Total Diskusi dan daftar materi tidak tampil | Hasilnya sama | 1.2s | Edge Case | Pass | P3 | - |
| TC28-E | Forum tanpa diskusi | Kursus tanpa diskusi menampilkan keadaan kosong, bukan error | Kursus yang diizinkan tetapi belum punya diskusi (K-1) harus tampil normal dengan Total Diskusi 0. (error guessing: data kosong, tanpa acuan tertulis) | 1. Login sebagai I-1<br>2. Buka `/instruktur/monitoring/?tab=diskusi&course_id=<K-1>`<br>3. Periksa Total Diskusi dan tiap materi | Status 200. Total Diskusi 0. Setiap materi menampilkan "(0 diskusi)" dan "Belum ada diskusi di materi ini." Tidak ada pesan error | Hasilnya sama | 0.8s | Edge Case | Pass | P3 | - |

---

## Test Coverage Analysis

**Prioritas**: P1 9 · P2 17 · P3 2 (rubrik risk-based-prioritization) — P1: TC01-P, TC06-P, TC09-P, TC11-N, TC12-N, TC15-N, TC16-N, TC19-N, TC20-N

### Functional Coverage
✅ **Daftar Pelatihan per tingkat dan jenjang** - I-1 (Nasional-SD), I-2 (Provinsi-SD), I-3 (Kabupaten-SD), I-4 (Nasional-SMP), I-6 (Nasional-TK-PAUD) dengan kursus kunci K-1 s.d. K-9 (TC01-P s.d. TC05-P)
✅ **Contoh 1 dan Contoh 2 tiket** - DASMEN-SD Nasional + Provinsi (TC01-P, TC02-P, TC08-P); kelompok PAUD tanpa set jenjang untuk TK-PAUD (TC05-P)
✅ **Detail forum kursus yang diizinkan** - jenjang, Total Diskusi, bagian/materi, isi diskusi dibandingkan dengan tampilan Admin (TC06-P, TC07-P, TC08-P)
✅ **Akses langsung ditolak** - tingkat berbeda, jenjang berbeda, tidak di-assign, Instruktur tanpa Tingkat, route role lain, Peserta, anonim (TC11-N s.d. TC18-N)
✅ **Kasus khusus mapping** - kelompok Semua, multi-jenjang, kursus lama tanpa pengajar (TC13-N, TC22-E, TC23-E)
✅ **Perubahan data mengikuti pembatasan** - mapping kursus dan jenjang instruktur diubah lalu dipulihkan (TC25-E, TC26-E)
✅ **Role lain tidak terdampak** - Admin dan Fasilitator (TC09-P, TC10-P)

### Technical Coverage
✅ **Otorisasi sisi server** - akses langsung via URL `course_id` untuk kursus di luar mapping (404 pada staging), route Fasilitator/Admin (403), Peserta (403), anonim (redirect login)
✅ **Input validation ringan** - SQL injection pada `course_id` dan XSS pada kolom cari (TC19-N, TC20-N); `course_id` tidak valid (TC21-E)
✅ **Filter pencarian pelatihan** - autocomplete hanya dari daftar yang diizinkan (TC24-E)
✅ **Keadaan UI** - empty state tanpa diskusi dan reset pilihan (TC27-E, TC28-E)

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (10 total)

Sumber: folder lokal `results/tests/0013-monitoring-forum-tanya-jawab-instruktur-test/screenshots/` (13 berkas dari 10 TC Positive). Video 1 per TC ada di `videos/<TC-ID>.webm` (28 berkas). Trace kosong karena konfigurasi `retain-on-failure` dan tidak ada TC yang gagal. Negative dan Edge Case diverifikasi lewat assertion tanpa screenshot.

#### TC01-P — Dropdown Pelatihan hanya memuat kursus yang cocok untuk I-1

**Expected Result**: Tab Forum Tanya Jawab tampil. Dropdown memuat K-1, K-5, K-6, dan K-7. Dropdown **tidak** memuat K-2 (pengajar Provinsi + Kabupaten), K-3 (SMP), dan K-4 (tanpa Instruktur Pengajar). Kursus lain yang cocok mapping boleh ada; yang diperiksa adalah kursus kunci

![Dropdown Pelatihan I-1 terbuka](./screenshots/positive-01-daftar-pelatihan-i1.png)
_Step 1: Dropdown Pelatihan I-1 terbuka_

#### TC02-P — Dropdown Pelatihan memuat K-1 dan K-2 untuk I-2

**Expected Result**: Dropdown memuat K-1 dan K-2. Dropdown **tidak** memuat K-3, K-4, K-5, K-6, dan K-7

![Dropdown Pelatihan I-2 terbuka](./screenshots/positive-02-daftar-pelatihan-i2.png)
_Step 1: Dropdown Pelatihan I-2 terbuka_

#### TC03-P — Dropdown Pelatihan hanya memuat K-2 untuk I-3

**Expected Result**: Dropdown memuat K-2. Dropdown **tidak** memuat K-1, K-3, K-4, K-5, K-6, dan K-7

![Dropdown Pelatihan I-3 terbuka](./screenshots/positive-03-daftar-pelatihan-i3.png)
_Step 1: Dropdown Pelatihan I-3 terbuka_

#### TC04-P — Dropdown Pelatihan menyaring jenjang SMP untuk I-4

**Expected Result**: Dropdown memuat K-3, K-5 (SD + SMP), dan K-6 (kelompok Semua). Dropdown **tidak** memuat K-1 dan K-7 (SD saja), dan tidak memuat K-2 maupun K-4

![Dropdown Pelatihan I-4 terbuka](./screenshots/positive-04-daftar-pelatihan-i4.png)
_Step 1: Dropdown Pelatihan I-4 terbuka_

#### TC05-P — Instruktur jenjang TK-PAUD melihat kursus kelompok PAUD (Contoh 2)

**Expected Result**: I-6: dropdown memuat K-8, K-9 (kelompok PAUD, dipetakan ke TK-PAUD), dan K-6 (Semua); **tidak** memuat K-1, K-3, K-5, K-7. I-1: dropdown **tidak** memuat K-8 maupun K-9

![Dropdown Pelatihan I-6 (TK-PAUD) memuat kursus PAUD](./screenshots/positive-05a-daftar-pelatihan-i6.png)
_Step 1: Dropdown Pelatihan I-6 (TK-PAUD) memuat kursus PAUD_

#### TC06-P — I-1 memilih K-1 dari dropdown dan halaman forum tampil lengkap

**Expected Result**: URL memuat `tab=diskusi` dan `course_id` K-1. Tampil "Jenjang: DASMEN (SD)", Total Diskusi 0, bagian "1. Bagian 1" dengan daftar materi masing-masing "(0 diskusi)" dan "Belum ada diskusi di materi ini." Tidak ada error

![Pelatihan K-1 terpilih lewat autocomplete](./screenshots/positive-06a-pelatihan-k1-terpilih.png)
_Step 1: Pelatihan K-1 terpilih lewat autocomplete_

![Halaman forum K-1: jenjang, Total Diskusi 0, bagian dan materi](./screenshots/positive-06b-forum-k1.png)
_Step 2: Halaman forum K-1: jenjang, Total Diskusi 0, bagian dan materi_

#### TC07-P — I-1 membuka K-7 dan melihat diskusi yang sama dengan Admin

**Expected Result**: I-1 melihat "Jenjang: DASMEN (SD)" dan Total Diskusi 1; materi "Konsep Pertumbuhan dan Perkembangan AUD (1 diskusi)" memuat diskusi "asesmen" — "apa yang dimaksud asesmen diagnostik?", penulis "septi", 27 Nov 2026, "0 balasan". Seluruhnya sama dengan tampilan Admin (nilai diamati 2026-12-17, acuan akhir = tampilan Admin)

![Forum K-7 dibuka I-1: Total Diskusi 1 dan diskusi "asesmen"](./screenshots/positive-07-forum-k7-i1.png)
_Step 1: Forum K-7 dibuka I-1: Total Diskusi 1 dan diskusi "asesmen"_

#### TC08-P — I-2 membuka K-1 dan melihat halaman yang sama dengan I-1

**Expected Result**: Halaman forum K-1 terbuka: "Jenjang: DASMEN (SD)", Total Diskusi 0, bagian "1. Bagian 1" sama dengan yang dilihat I-1

![Forum K-1 dibuka I-2](./screenshots/positive-08-forum-k1-i2.png)
_Step 1: Forum K-1 dibuka I-2_

#### TC09-P — Admin tetap melihat semua kursus di tab Forum Tanya Jawab

**Expected Result**: Dropdown memuat K-1 s.d. K-9 (seluruh kursus, termasuk K-4 tanpa Instruktur Pengajar). K-2 terbuka dengan "Jenjang: DASMEN (SD)" dan Total Diskusi 0. Tidak ada kursus yang hilang

![Tab Forum Tanya Jawab Admin](./screenshots/positive-09a-tab-forum-admin.png)
_Step 1: Tab Forum Tanya Jawab Admin_

![Forum K-2 dibuka Admin](./screenshots/positive-09b-forum-k2-admin.png)
_Step 2: Forum K-2 dibuka Admin_

#### TC10-P — Fasilitator tetap membuka tab Forum Tanya Jawab untuk kursus miliknya

**Expected Result**: Tab Forum Tanya Jawab tampil. Dropdown memuat kursus milik Fasilitator (mis. "Kursus Baru Fasil 3", "Kursus Baru Fasil 4", "Kursus Baru Fasil 5"). K-4 terbuka (200) dengan Total Diskusi 0

![Tab Forum Tanya Jawab Fasilitator](./screenshots/positive-10a-tab-forum-fasilitator.png)
_Step 1: Tab Forum Tanya Jawab Fasilitator_

![Forum K-4 dibuka Fasilitator](./screenshots/positive-10b-forum-k4-fasilitator.png)
_Step 2: Forum K-4 dibuka Fasilitator_


---

## Test Execution Details

### TC01-P: Dropdown Pelatihan hanya memuat kursus yang cocok untuk I-1 (1.3s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Monitoring → tab Forum Tanya Jawab
3. ✅ Buka dropdown "Pilih Pelatihan"
4. ✅ Periksa kehadiran K-1, K-5, K-6, K-7 dan K-2, K-3, K-4

**Result**: Pass — Tab Forum Tanya Jawab tampil. Dropdown memuat K-1, K-5, K-6, dan K-7. Dropdown **tidak** memuat K-2 (pengajar Provinsi + Kabupaten), K-3 (SMP), dan K-4 (tanp…

### TC02-P: Dropdown Pelatihan memuat K-1 dan K-2 untuk I-2 (1.1s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2
2. ✅ Buka tab Forum Tanya Jawab
3. ✅ Buka dropdown "Pilih Pelatihan"
4. ✅ Periksa K-1, K-2 dan K-3, K-4, K-5, K-6, K-7

**Result**: Pass — Dropdown memuat K-1 dan K-2. Dropdown **tidak** memuat K-3, K-4, K-5, K-6, dan K-7

### TC03-P: Dropdown Pelatihan hanya memuat K-2 untuk I-3 (1.0s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3
2. ✅ Buka tab Forum Tanya Jawab
3. ✅ Buka dropdown "Pilih Pelatihan"
4. ✅ Periksa K-1 s.d. K-7

**Result**: Pass — Dropdown memuat K-2. Dropdown **tidak** memuat K-1, K-3, K-4, K-5, K-6, dan K-7

### TC04-P: Dropdown Pelatihan menyaring jenjang SMP untuk I-4 (0.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-4
2. ✅ Buka tab Forum Tanya Jawab
3. ✅ Buka dropdown "Pilih Pelatihan"
4. ✅ Periksa K-3, K-5, K-6 dan K-1, K-7

**Result**: Pass — Dropdown memuat K-3, K-5 (SD + SMP), dan K-6 (kelompok Semua). Dropdown **tidak** memuat K-1 dan K-7 (SD saja), dan tidak memuat K-2 maupun K-4

### TC05-P: Instruktur jenjang TK-PAUD melihat kursus kelompok PAUD (Contoh 2) (2.1s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-6
2. ✅ Buka tab Forum Tanya Jawab
3. ✅ Periksa dropdown untuk K-8, K-9, K-6 dan K-1, K-3, K-5, K-7
4. ✅ Logout, login sebagai I-1
5. ✅ Periksa dropdown Forum untuk K-8 dan K-9

**Result**: Pass — I-6: dropdown memuat K-8, K-9 (kelompok PAUD, dipetakan ke TK-PAUD), dan K-6 (Semua); **tidak** memuat K-1, K-3, K-5, K-7. I-1: dropdown **tidak** memuat K-8…

### TC06-P: I-1 memilih K-1 dari dropdown dan halaman forum tampil lengkap (1.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka tab Forum Tanya Jawab
3. ✅ Pilih "Kursus DASMEN SD 14Des 2026 5" dari dropdown
4. ✅ Periksa URL, jenjang, Total Diskusi, daftar bagian

**Result**: Pass — URL memuat `tab=diskusi` dan `course_id` K-1. Tampil "Jenjang: DASMEN (SD)", Total Diskusi 0, bagian "1. Bagian 1" dengan daftar materi masing-masing "(0 dis…

### TC07-P: I-1 membuka K-7 dan melihat diskusi yang sama dengan Admin (2.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin, buka `/fasilitator/monitoring/?tab=diskusi&course_id=<K-7>`, catat Total Diskusi dan diskusi
2. ✅ Login sebagai I-1, buka `/instruktur/monitoring/?tab=diskusi&course_id=<K-7>`
3. ✅ Bandingkan Total Diskusi, materi, dan isi diskusi

**Result**: Pass — I-1 melihat "Jenjang: DASMEN (SD)" dan Total Diskusi 1; materi "Konsep Pertumbuhan dan Perkembangan AUD (1 diskusi)" memuat diskusi "asesmen" — "apa yang dim…

### TC08-P: I-2 membuka K-1 dan melihat halaman yang sama dengan I-1 (2.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2
2. ✅ Buka tab Forum Tanya Jawab, pilih K-1
3. ✅ Bandingkan jenjang dan Total Diskusi dengan tampilan I-1

**Result**: Pass — Halaman forum K-1 terbuka: "Jenjang: DASMEN (SD)", Total Diskusi 0, bagian "1. Bagian 1" sama dengan yang dilihat I-1

### TC09-P: Admin tetap melihat semua kursus di tab Forum Tanya Jawab (1.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin
2. ✅ Buka `/fasilitator/monitoring/?tab=diskusi`
3. ✅ Periksa dropdown untuk K-1 s.d. K-9
4. ✅ Pilih K-2

**Result**: Pass — Dropdown memuat K-1 s.d. K-9 (seluruh kursus, termasuk K-4 tanpa Instruktur Pengajar). K-2 terbuka dengan "Jenjang: DASMEN (SD)" dan Total Diskusi 0. Tidak a…

### TC10-P: Fasilitator tetap membuka tab Forum Tanya Jawab untuk kursus miliknya (1.1s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Fasilitator
2. ✅ Buka `/fasilitator/monitoring/?tab=diskusi`
3. ✅ Periksa dropdown
4. ✅ Buka K-4 lewat dropdown

**Result**: Pass — Tab Forum Tanya Jawab tampil. Dropdown memuat kursus milik Fasilitator (mis. "Kursus Baru Fasil 3", "Kursus Baru Fasil 4", "Kursus Baru Fasil 5"). K-4 terbuk…

### TC11-N: I-2 membuka K-7 (hanya Nasional) lewat URL ditolak dan isi diskusi tidak bocor (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2
2. ✅ Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-7>`
3. ✅ Periksa status, isi halaman, dan kemunculan judul "asesmen" atau isi diskusinya

**Result**: Pass — Akses ditolak: 403, 404, atau redirect (staging: 404 "Not Found"). Tidak tampil Total Diskusi, daftar materi, judul "asesmen", maupun isi diskusi K-7. Bukan 500

### TC12-N: I-1 membuka K-3 (jenjang SMP) lewat URL ditolak (0.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-3>`
3. ✅ Periksa status dan isi halaman

**Result**: Pass — Akses ditolak: 403, 404, atau redirect (staging: 404). Tidak tampil data forum K-3. Bukan 500

### TC13-N: I-1 membuka K-4 (tanpa Instruktur Pengajar) lewat URL ditolak (0.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-4>`
3. ✅ Periksa status dan isi halaman

**Result**: Pass — Akses ditolak: 403, 404, atau redirect (staging: 404). Tidak tampil data forum K-4. Bukan 500

### TC14-N: I-5 (tanpa Tingkat Instruktur) tidak mendapat tab Forum Tanya Jawab (0.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-5
2. ✅ Buka Monitoring
3. ✅ Periksa navigasi tab
4. ✅ Buka `/instruktur/monitoring/?tab=diskusi` langsung

**Result**: Pass — Navigasi tab **tidak** memuat "Forum Tanya Jawab" (dan "Progres Belajar Peserta"). Membuka `?tab=diskusi` dialihkan ke tab Umpan Balik. ⚠️ Bila tab ternyata …

### TC15-N: I-5 membuka K-1 lewat URL forum tidak menampilkan data (0.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-5
2. ✅ Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-1>`
3. ✅ Periksa status, URL akhir, dan isi halaman

**Result**: Pass — Akses ditolak: 403, 404, atau redirect (staging: dialihkan ke tab Umpan Balik lalu 404). Tidak tampil Total Diskusi atau materi K-1. Bukan 500

### TC16-N: Instruktur membuka route Fasilitator/Admin untuk forum ditolak (0.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka langsung `/fasilitator/monitoring/?tab=diskusi&course_id=<K-2>`
3. ✅ Periksa status dan isi halaman

**Result**: Pass — Akses ditolak: 403 (staging: 403), atau 404/redirect. Tidak tampil data forum K-2 maupun dropdown semua kursus. Bukan 500

### TC17-N: Peserta membuka tab Forum Monitoring Instruktur ditolak (0.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Peserta
2. ✅ Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-1>`
3. ✅ Periksa status dan isi halaman

**Result**: Pass — Akses ditolak: 403 (staging: 403), atau 404/redirect. Tidak tampil data forum. Bukan 500

### TC18-N: Pengguna anonim membuka URL forum diarahkan ke halaman login (0.8s)
**Step-by-Step Execution:**
1. ✅ Tanpa login (konteks bersih)
2. ✅ Buka langsung `/instruktur/monitoring/?tab=diskusi&course_id=<K-1>`
3. ✅ Periksa URL akhir dan isi halaman

**Result**: Pass — Dialihkan ke `/accounts/login/` (atau ditolak 401/403). Tidak tampil data forum

### TC19-N: Payload SQL injection pada course_id tidak menembus filter akses (0.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka `/instruktur/monitoring/?tab=diskusi&course_id=%27%20OR%20%271%27%3D%271`
3. ✅ Periksa status dan isi halaman

**Result**: Pass — Ditolak: 403, 404, atau redirect (staging: 404). Tidak tampil forum kursus apa pun. **Tidak** ada 500 atau pesan SQL error (Traceback, OperationalError, SQLS…

### TC20-N: Payload XSS pada kolom "Cari pelatihan..." tidak dieksekusi (1.0s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka tab Forum Tanya Jawab, buka dropdown
3. ✅ Ketik `<script>alert(1)</script>` di "Cari pelatihan..."
4. ✅ Pantau dialog browser dan isi daftar

**Result**: Pass — Tidak ada dialog `alert`. Daftar tidak menampilkan kursus yang cocok (kosong). Teks tidak dirender sebagai elemen aktif. Tidak ada 500

### TC21-E: course_id bukan UUID atau UUID tidak dikenal tidak menampilkan data dan bukan 500 (0.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka `/instruktur/monitoring/?tab=diskusi&course_id=abc`
3. ✅ Buka `/instruktur/monitoring/?tab=diskusi&course_id=00000000-0000-0000-0000-000000000000`
4. ✅ Periksa status dan isi halaman

**Result**: Pass — Kedua URL ditolak: 403, 404, atau redirect (staging: 404). Tidak tampil data forum. Bukan 500

### TC22-E: K-6 tampil untuk Nasional semua jenjang, tidak untuk Provinsi dan Kabupaten (6.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1, I-4, dan I-6 bergantian, periksa K-6 di dropdown Forum
2. ✅ Login sebagai I-2 dan I-3 bergantian, periksa K-6
3. ✅ Sebagai I-2, buka `course_id=<K-6>` langsung

**Result**: Pass — I-1, I-4, I-6 (Nasional, jenjang SD, SMP, TK-PAUD): dropdown memuat K-6. I-2 (Provinsi) dan I-3 (Kabupaten): dropdown **tidak** memuat K-6 dan akses langsung…

### TC23-E: K-5 (SD + SMP) tampil untuk SD dan SMP, tidak untuk Provinsi maupun TK-PAUD (4.2s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (SD) dan I-4 (SMP) bergantian, periksa K-5 di dropdown Forum
2. ✅ Login sebagai I-2 (Provinsi) dan I-6 (TK-PAUD) bergantian, periksa K-5

**Result**: Pass — I-1 dan I-4: dropdown memuat K-5. I-2 (tingkat tidak cocok) dan I-6 (jenjang tidak cocok): dropdown **tidak** memuat K-5

### TC24-E: Pencarian pelatihan tidak membocorkan kursus di luar mapping (1.2s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka dropdown Forum, ketik "17 Des 2026" (nama K-2)
3. ✅ Ketik "SMP" (nama K-3)
4. ✅ Ketik "14Des 2026 5" (K-1, kontrol)

**Result**: Pass — Mengetik "17 Des 2026": K-2 tidak muncul. Mengetik "SMP": K-3 tidak muncul. Mengetik "14Des 2026 5": K-1 muncul. Tidak ada kursus di luar mapping yang pernah…

### TC25-E: I-2 kehilangan akses K-1 saat Instruktur Pengajar K-1 diubah, lalu pulih (9.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2, pastikan K-1 ada di dropdown Forum
2. ✅ Admin: ubah Instruktur Pengajar K-1 menjadi Nasional saja
3. ✅ I-2: muat ulang tab Forum dan buka `course_id=<K-1>` langsung
4. ✅ Admin: kembalikan ke Nasional + Provinsi
5. ✅ I-2: periksa lagi

**Result**: Pass — Setelah diubah: K-1 hilang dari dropdown I-2 dan akses langsung ditolak (staging: 404). Setelah dipulihkan: K-1 muncul lagi dan halaman forum K-1 terbuka. Ma…

### TC26-E: I-1 kehilangan akses K-1 saat Jenjang Mengajar diubah ke SMP, lalu pulih (5.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1, pastikan K-1 ada di dropdown Forum
2. ✅ Admin: ubah Jenjang Mengajar I-1 menjadi SMP
3. ✅ I-1: muat ulang tab Forum, periksa K-1 dan K-3, buka `course_id=<K-1>` langsung
4. ✅ Admin: kembalikan ke SD
5. ✅ I-1: periksa lagi

**Result**: Pass — Setelah diubah: K-1 hilang dari dropdown dan akses langsung ditolak (staging: 404); K-3 (SMP) muncul. Setelah dipulihkan: K-1 muncul kembali dan K-3 hilang. …

### TC27-E: Tombol reset mengembalikan halaman ke keadaan awal (1.2s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Pilih K-1 dari dropdown Forum
3. ✅ Klik tombol "Reset pilih pelatihan"

**Result**: Pass — Pilihan kosong ("-- Pilih Pelatihan --"). Tampil pesan "Pilih pelatihan untuk melihat forum tanya jawab." Total Diskusi dan daftar materi tidak tampil

### TC28-E: Kursus tanpa diskusi menampilkan keadaan kosong, bukan error (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka `/instruktur/monitoring/?tab=diskusi&course_id=<K-1>`
3. ✅ Periksa Total Diskusi dan tiap materi

**Result**: Pass — Status 200. Total Diskusi 0. Setiap materi menampilkan "(0 diskusi)" dan "Belum ada diskusi di materi ini." Tidak ada pesan error

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium (Desktop Chrome)
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByRole('link', { name: 'Forum Tanya Jawab' })` (`#dashboard-instruktur-monitoring-link-forum-tanya-jawab`; Admin dan Fasilitator memakai awalan `dashboard-fasilitator-monitoring-…`) - tab Forum
- `getByRole('combobox', { name: 'Pilih Pelatihan' })` (`#dashboard-instruktur-monitoring-select-course-id`) - dropdown Pelatihan
- `getByPlaceholder('Cari pelatihan...')` (`#dashboard-instruktur-monitoring-select-course-id-search`) - kolom cari Pelatihan
- `#monitoring-course-list` dan `#monitoring-course-option-<courseId>` - daftar opsi per kursus (nama kursus lewat `getByRole('option')` bila tersedia)
- `#monitoring-course` (`select[name=course_id]`) - nilai pilihan Pelatihan dan sumber daftar kursus kunci
- `getByRole('button', { name: 'Reset pilih pelatihan' })` (`#dashboard-instruktur-monitoring-select-course-id-clear`) - reset pilihan
- `getByTestId('monitoring-course-jenjang')` - teks "Jenjang: DASMEN (SD)" (data-testid, bukan id)
- `getByText('Total Diskusi')` - kartu jumlah diskusi
- `getByText('Belum ada diskusi di materi ini.')` - empty state materi
- `main div.space-y-3 > div.rounded-3xl` - item diskusi per materi (Instruktur memakai `div#disc-list-<id>.space-y-3`, Admin/Fasilitator `div.space-y-3` tanpa id); teks judul, isi, penulis, tanggal, "balasan" diambil dari `innerText`
- `page.request` / `page.goto` dengan `course_id` untuk akses langsung dan verifikasi status 403/404/redirect

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: Desktop Chrome (default)
- Action timeout: 15000ms (navigation 15000ms, expect 10000ms)
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)
- Sesi login: `test.use({ storageState: authStatePath(role) })` per role (I-1 s.d. I-6, admin, fasilitator, peserta); anonim memakai `EMPTY_STATE`
- Fixture data: `ensureFixtures` milik test 0008 dipakai ulang

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (28/28)
- **Flakiness**: None detected — tiga run penuh berturut-turut hijau (1.3m, 1.2m, dan 1.0m), P1 terpisah hijau (9/9)
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented (`tsc --noEmit` bersih)
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role-based dan `data-testid` locators digunakan
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan `test.step()` labels
- ✅ Validator POM (exit 0) dan pola flows (exit 0) lolos

---

## Recommendations & Findings

### ✅ Strengths
1. Pembatasan Forum Tanya Jawab untuk Instruktur bekerja sesuai tiket 001667: daftar Pelatihan hanya memuat kursus yang cocok tingkat **dan** jenjang untuk I-1, I-2, I-3, I-4, dan I-6, termasuk Contoh 1 (DASMEN-SD Nasional + Provinsi) dan Contoh 2 (kelompok PAUD tanpa set jenjang terlihat oleh TK-PAUD).
2. Akses langsung ke kursus di luar mapping (tingkat berbeda, jenjang berbeda, tanpa Instruktur Pengajar, Instruktur tanpa Tingkat, `course_id` tidak valid, payload SQL injection) selalu ditolak tanpa data dan tanpa error 500; isi diskusi K-7 tidak bocor ke I-2.
3. Perubahan mapping kursus dan jenjang instruktur langsung diikuti pembatasan (TC25-E, TC26-E) dan data berhasil dipulihkan.
4. Admin dan Fasilitator tidak terdampak.

### 🔍 Observations
1. **Bentuk penolakan = 404 polos** ("Not Found") untuk kursus di luar mapping, `course_id` tidak valid, dan payload SQL injection; route Fasilitator/Admin dan Peserta dijawab 403; anonim diarahkan ke login. Sesuai KEP-014, tetapi Goal 8 tiket menyebut "403/redirect dengan pesan yang sesuai" dan tidak ada pesan penjelas di halaman 404. Catatan untuk PO, bukan bug.
2. **Tab Forum Tanya Jawab tidak tampil untuk Instruktur tanpa Tingkat (I-5)** dan `?tab=diskusi` dialihkan ke tab Umpan Balik; berbeda dari tab Pengawasan (KEP-018). Tiket tidak mengatur ini; TC14-N mengikuti perilaku staging.
3. Hanya satu kursus (K-7 "LMS PPKB Daring DASMEN SD") yang punya diskusi (Total Diskusi 1). Cakupan isi diskusi (balasan, banyak diskusi, banyak materi berisi) terbatas pada data ini; test tidak membuat diskusi baru.
4. Mapping K-7, K-8, K-9 terverifikasi di Admin: K-7 DASMEN-SD Nasional; K-8 PAUD Nasional + Provinsi + Kabupaten; K-9 PAUD Nasional.
5. Aturan KEP-011/012/013/014/016 dipakai ulang dari test lain; menunggu konfirmasi PO bahwa berlaku sama untuk Forum Tanya Jawab.
6. Folder `screenshots/`, `videos/`, `traces/` di `results/*/*/` ter-gitignore di repo ini sehingga bukti visual tidak ikut ter-push (kondisi yang sama dengan test 0001–0012).
7. File spec harus dijalankan dengan `--workers=1` karena TC25-E dan TC26-E mengubah data bersama (mapping K-1 dan jenjang I-1) lalu memulihkannya.

### 💡 Potential Improvements
1. Tambahkan pesan penjelas pada penolakan akses (mis. "Anda tidak ditugaskan pada pelatihan ini") agar sesuai Goal 8 tiket.
2. Sediakan beberapa diskusi (dengan balasan) pada kursus uji K-1/K-2 agar isi forum bisa diuji lebih dalam.
3. Untuk keamanan lebih dalam, jalankan `/imp.security` pada parameter `course_id` (hanya verifikasi ringan di test ini).

---

## Conclusion

Seluruh 28 test case Pass. Tab Forum Tanya Jawab pada Monitoring role Instruktur kini dibatasi menurut penugasan Instruktur Pengajar, tingkat, dan jenjang di Pengaturan Kursus, baik pada daftar Pelatihan maupun pada halaman forum (akses langsung lewat URL). Tidak ada temuan terbuka; dua catatan untuk PO (bentuk penolakan 404 tanpa pesan dan tab tersembunyi untuk Instruktur tanpa Tingkat) dicatat sebagai pengamatan.

### Key Results:
✅ Daftar Pelatihan akurat untuk 5 kombinasi tingkat dan jenjang (I-1, I-2, I-3, I-4, I-6)
✅ Contoh 1 dan Contoh 2 tiket terpenuhi
✅ Akses langsung di luar mapping ditolak (404/403/login), tanpa data dan tanpa 500
✅ Isi diskusi K-7 sama dengan tampilan Admin dan tidak bocor ke instruktur di luar mapping
✅ Perubahan mapping kursus dan jenjang instruktur langsung berlaku, data dipulihkan
✅ Admin dan Fasilitator tidak terdampak

### Quality Assessment:
- **Functionality**: ✅ Sesuai Goal 1–7 dan To Do tiket; Goal 8 terpenuhi (ditolak) dengan catatan bentuk penolakan
- **Performance**: ✅ Seluruh suite 62.4s, tiap TC di bawah 12s
- **User Experience**: ✅ Empty state dan reset pilihan berfungsi; penolakan tanpa pesan penjelas dicatat

**Overall Status**: Siap rilis untuk cakupan tiket 001667 (28/28 Pass; 9 P1 Pass), menunggu konfirmasi PO atas aturan KEP yang dipakai ulang.

---

**Test File Location**: `tests/e2e/0013-monitoring-forum-tanya-jawab-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-17 16:36
**QA Engineer**: Rakib
