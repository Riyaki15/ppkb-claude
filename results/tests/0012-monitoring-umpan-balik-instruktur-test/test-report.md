# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-17 14:35, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0012-monitoring-umpan-balik-instruktur-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Monitoring — Pembatasan Tab Umpan Balik Role Instruktur Berdasarkan Mapping Instruktur Pengajar & Jenjang

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-17

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring → tab Umpan Balik (Instruktur: `/instruktur/monitoring/?tab=umpan-balik`; Admin dan Fasilitator: `/fasilitator/monitoring/?tab=umpan-balik`); sumber mapping: Pengaturan Kursus (Admin: `/moderation/all-courses/`) dan Pengguna (`/moderation/users/`)

## Description
Memastikan Instruktur (Nasional, Provinsi, Kabupaten/Kota) hanya melihat kursus di tab Umpan Balik yang menugaskan tingkat instrukturnya sebagai Instruktur Pengajar **dan** yang jenjangnya sama dengan jenjang instruktur. Kursus di luar mapping tidak tampil di daftar Pelatihan maupun di detail (versi umpan balik, tabel hasil, ekspor), dan akses langsung lewat URL atau endpoint ditolak. Role lain (Admin, Fasilitator) tidak terdampak.

**Sumber validasi skenario**:
1. Tiket [#00164G](https://sentric.impstudio.id/ticket/00164G/) — User Story, Role User, Link Halaman, Current Condition, Goal / Expected Result, To Do (dibaca 2026-12-17; **terpotong di To Do** pada deskripsi MCP, **dilengkapi salinan** `docs/tiket/00164G.md` yang disalin 2026-12-17 langsung dari web Sentric; tracker `change_req` tidak punya section Flow maupun Acceptance Criteria)
2. Registri keputusan: KEP-011 (kursus lama tanpa Instruktur Pengajar), KEP-012 (kursus kelompok jenjang Semua terlihat semua jenjang, tingkat tetap wajib cocok), KEP-013 (Tingkat Instruktur kosong tidak melihat kursus apa pun), KEP-014 (penolakan akses langsung boleh 403, 404, atau redirect tanpa data peserta dan bukan 500), KEP-016 (cukup salah satu jenjang cocok). Keputusan-keputusan ini tercatat untuk test 0008 s.d. 0010 (tab lain); dipakai di sini sebagai oracle karena aturan mapping yang sama (lihat catatan ⚠️ di bawah)
3. Pengamatan staging read-only 2026-12-17 (probe akun I-1, I-5, Admin pada tab Umpan Balik; sebaran data umpan balik seluruh kursus lewat Admin), tangkapan `pages/monitoring_umpan-balik_instruktur_i1.html`, `pages/monitoring_umpan-balik_admin.html`, `pages/monitoring_umpan-balik_instruktur_i1_k1.html` — dipakai untuk label, selector, dan bentuk penolakan; tidak mengubah Expected Result

> ℹ️ Dokumen acuan (`qa-kit.config.json` → `dokumen_acuan`): tidak dikonfigurasi, Langkah 2c dilewati. Sub-tiket: tidak ada. Catatan tiket: tidak ada.

> ⚠️ **Aturan keputusan lama dipakai ulang untuk tiket ini** — KEP-012, KEP-013, KEP-014, dan KEP-016 tercatat untuk test 0008 s.d. 0010 (0011 memakainya dengan cara yang sama), bukan 0012. Plan ini mengikutinya karena tiket 00164G memuat aturan mapping yang sama (tingkat DAN jenjang). Bila PO menghendaki aturan Umpan Balik berbeda (mis. kursus kelompok Semua tidak terlihat semua jenjang), TC25-E, TC26-E, TC16-N, dan TC27-E perlu direvisi lewat `/imp.replan`.

> ℹ️ **Data umpan balik di K-1 dan K-2** (ditambahkan user 2026-12-17, diverifikasi probe Admin): K-1 punya versi "Bagian 1 — oi" dengan 6 baris peserta (baris pertama "SADERIH"), K-2 punya versi "Bagian 1 — umpan balik" dengan 1 baris peserta ("Rakib Peserta 2"). Kolom tabel NO, NAMA, NUPTK, P1, P2, P3, DIKIRIM. Kursus lain menampilkan versi "Tidak tersedia" dan tabel kosong. Karena itu TC **detail dan ekspor** memakai K-1 (diizinkan Nasional-SD dan Provinsi-SD, contoh tiket) dan K-2 (diizinkan Provinsi-SD dan Kabupaten-SD); TC daftar dan akses langsung memakai K-1 s.d. K-6. **Tidak ada perubahan mapping kursus** oleh test ini kecuali TC28-E, yang dipulihkan di akhir TC. Kursus "Kursus 7 desember ppkb 2026 wawancara" (25 baris, tanpa Instruktur Pengajar) tidak dipakai.

> ℹ️ **Label tingkat**: tiket memakai Instruktur Nasional / Provinsi / Kabupaten/Kota, dan staging per 2026-12-17 memakai **Nasional / Provinsi / Kabupaten** (dropdown Tingkat Instruktur di Pengguna dan 3 checkbox Instruktur Pengajar di Pengaturan Kursus). Plan memakai Nasional, Provinsi, Kabupaten.

> ℹ️ **Kondisi staging saat plan disusun (2026-12-17, probe read-only)**: tiket berstatus `in_review`, pembatasan sudah aktif. I-1 melihat 23 kursus di dropdown Pelatihan (termasuk banyak kursus fixture `QA Test Kursus …` milik test 0007 yang tidak bisa dihapus lewat UI), I-5 melihat 0 kursus dengan teks "Belum ada umpan balik yang dapat dipantau.", akses langsung ke kursus di luar mapping (K-2, K-4) menghasilkan **404**. Karena daftar Instruktur memuat kursus fixture lain, Expected daftar Pelatihan memeriksa **kursus kunci K-1 s.d. K-6** (ada/tidak ada), bukan kecocokan persis seluruh isi dropdown.

### Flow Tiket
Tiket (tracker `change_req`) tidak punya section Flow. Butir **Goal / Expected Result** dan **To Do** dipakai sebagai langkah yang harus tercakup, diberi nomor `Flow n` agar bisa dirujuk di kolom Ref.

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| Flow 1 | Instruktur hanya melihat kursus yang menugaskannya sebagai instruktur pengajar di Pengaturan Kursus (Goal 1) | TC01-P, TC06-P |
| Flow 2 | Mapping instruktur pengajar mengacu pada tingkat instruktur di Pengguna: Nasional, Provinsi, Kabupaten/Kota (Goal 2) | TC01-P, TC02-P, TC03-P, TC12-N, TC15-N, TC16-N, TC27-E, TC28-E |
| Flow 3 | Akses dicocokkan juga dengan jenjang instruktur; tingkat **dan** jenjang harus sama dengan Pengaturan Kursus (Goal 3) | TC01-P, TC04-P, TC05-P, TC14-N, TC25-E, TC26-E, TC29-E |
| Flow 4 | Contoh DASMEN + SD, pengajar Nasional dan Provinsi: Nasional-SD dan Provinsi-SD melihat; jenjang lain atau tidak di-assign tidak melihat (Goal 4) | TC01-P, TC02-P, TC06-P, TC07-P, TC26-E |
| Flow 5 | Kursus tidak sesuai mapping tidak tampil di daftar Pelatihan tab Umpan Balik; filter query daftar untuk role Instruktur (Goal 7, To Do 2) | TC01-P, TC02-P, TC03-P, TC04-P, TC05-P, TC12-N, TC13-N, TC25-E, TC27-E, TC28-E, TC29-E, TC30-E |
| Flow 6 | Detail umpan balik (versi, tabel hasil, pencarian, ekspor) hanya untuk kursus yang diizinkan (Goal 7, To Do 3) | TC06-P, TC07-P, TC08-P, TC09-P, TC17-N, TC18-N, TC23-N, TC25-E |
| Flow 7 | Akses langsung lewat URL atau endpoint ke kursus yang tidak sesuai mapping ditolak, misalnya 403/404 (Goal 7, To Do 3) | TC12-N, TC13-N, TC14-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC20-N, TC21-N, TC22-N, TC24-E, TC28-E, TC29-E |
| Flow 8 | Role selain Instruktur (mis. Admin) tidak terdampak (To Do 4) | TC10-P, TC11-P |

### Keterlacakan Dokumen Acuan
| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| KEP-011 | Kursus lama belum punya Instruktur Pengajar: tidak tampil bagi Instruktur | TC13-N |
| KEP-012 | Kelompok Jenjang Semua terlihat oleh semua jenjang; tingkat tetap wajib cocok | TC05-P, TC25-E |
| KEP-013 | Tingkat Instruktur kosong: tidak melihat kursus apa pun | TC16-N, TC27-E |
| KEP-014 | Penolakan akses langsung boleh 403, 404, atau redirect tanpa data peserta dan bukan 500 | TC12-N, TC13-N, TC14-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC20-N, TC24-E |
| KEP-016 | Cukup salah satu jenjang cocok; kursus kelompok Semua tetap butuh tingkat cocok | TC26-E |
| To Do 1 | Analisis relasi data Pengaturan Kursus dengan Pengguna | — **Tidak dicakup**: pekerjaan analisis developer, bukan perilaku yang bisa diuji |
| To Do 2 | Filter query daftar umpan balik untuk role Instruktur | — Dicakup lewat Flow 5 (TC01-P s.d. TC05-P, TC25-E) |
| To Do 3 | Validasi akses yang sama pada endpoint detail, 403/404 jika tidak sesuai mapping | — Dicakup lewat Flow 6 dan Flow 7 (TC06-P, TC12-N s.d. TC18-N) |
| To Do 4 | Role selain Instruktur tidak terdampak | — Dicakup lewat Flow 8 (TC10-P, TC11-P) |
| To Do 5 | Uji skenario: sesuai mapping, jenjang berbeda, tingkat berbeda, tidak di-assign, akses langsung ke detail | — Dicakup lewat Flow 4 dan Flow 7 (TC01-P, TC12-N, TC14-N, TC15-N, TC16-N) |
| Evidence Current Condition | Tangkapan layar kondisi awal (sebelum perbaikan) | — **Tidak dicakup**: bukti kondisi lama, bukan perilaku yang diuji |
| Tab Progres, Asesmen, Pengawasan, Benar/Salah | Pembatasan mapping pada tab Monitoring lain | — **Tidak dicakup**: tiket 00163L, 00163N, 00163P, 00163U (test 0008 s.d. 0011) |

## Pre-Condition
1. Akun instruktur uji (milik test 0008; sesi login di `tests/fixtures/.auth/<nama>.json`, dibuat manual karena login dilindungi Turnstile):
   - **I-1** (`instruktur_i1`): Nasional + SD
   - **I-2** (`instruktur_i2`): Provinsi + SD
   - **I-3** (`instruktur_i3`): Kabupaten + SD
   - **I-4** (`instruktur_i4`): Nasional + SMP
   - **I-5** (`instruktur_i5`): tanpa Tingkat Instruktur (Jenjang Mengajar SD)
   - **I-6** (`instruktur`): Nasional + TK-PAUD
2. Kursus uji (K-1 s.d. K-6 milik test 0008, dibuat/diatur lewat `ensureFixtures` milik 0008 yang dipakai ulang; kursus tidak bisa dihapus lewat UI):
   - **K-1** "Kursus DASMEN SD 14Des 2026 5": DASMEN, SD, Instruktur Pengajar **Nasional + Provinsi** (contoh tiket); **punya data umpan balik** (versi "Bagian 1 — oi", 6 peserta, id `7617f391-0c3c-4093-9fd9-36324345967d`)
   - **K-2** "Kursus DASMEN SD 17 Des 2026": DASMEN, SD, Instruktur Pengajar **Provinsi + Kabupaten**; **punya data umpan balik** (versi "Bagian 1 — umpan balik", 1 peserta "Rakib Peserta 2", id `83e4aa2f-cfdb-46d6-9c10-d0048e2adffa`)
   - **K-3** "QA 0008 K-3 DASMEN SMP": DASMEN, SMP, pengajar Nasional + Provinsi
   - **K-4** "Kursus Baru Fasil 4" (`05345ed7-07fb-4c1c-a754-90b0c6b7fa88`): kursus lama tanpa Instruktur Pengajar (KEP-011)
   - **K-5** "QA 0008 K-5 DASMEN SD-SMP": DASMEN, jenjang **SD + SMP**, pengajar Nasional
   - **K-6** "QA 0008 K-6 Semua": Kelompok Jenjang **Semua**, pengajar Nasional
3. Login sesuai role di tiap TC, lalu buka Monitoring → tab Umpan Balik.
4. Daftar Pelatihan yang **diamati 2026-12-17** (dasar Expected; tetap diverifikasi saat run): I-1 memuat K-1, K-5, K-6; I-2 memuat K-1, K-2; I-3 memuat K-2; I-4 memuat K-3, K-5, K-6; I-6 memuat K-6; I-5 kosong.

## User Role
Instruktur (Nasional, Provinsi, Kabupaten/Kota); regresi: Admin, Fasilitator, Peserta

## User Login Data
username: rakibinstrukturnasionalsd2@yopmail.com (I-1), rakibinstruktur2@yopmail.com (I-2), rakibinstruktur3@yopmail.com (I-3), rakibinstrukturnasionalsmp@yopmail.com (I-4), rakibinstrukturtanpatingkat@yopmail.com (I-5), rakibinstruktur1@yopmail.com (I-6), admin-ppkb-pai@impstudio.co.id (admin), fasilitatortes@yopmail.com (fasilitator), rakibpeserta@yopmail.com (peserta)
password: (lihat `tests/fixtures/credentials.ts`, gitignored)

## Test Data
Akun I-1 s.d. I-6 dan kursus K-1 s.d. K-6 seperti di Pre-Condition. Payload keamanan ringan: `' OR '1'='1` pada parameter `course_id` dan `<script>alert(1)</script>` pada kolom cari nama atau NUPTK. Nilai UUID tidak valid: `00000000-0000-0000-0000-000000000000` dan `abc`. TC28-E (mapping K-1) dan TC29-E (Jenjang Mengajar I-1) mengubah data lewat Admin dan **wajib mengembalikannya** di akhir TC (K-1: Nasional + Provinsi; I-1: SD).

**Lifecycle**: skipped (no delete UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 47.8s (30 test, 1 worker) |
| **Total Test Cases** | 30 |
| **Browser** | Chromium (Desktop Chrome) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-17 14:31 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 30 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **30** |

**Result**: 30 dari 30 test case Pass (100%). Tidak ada Fail, Block, maupun retry; dua run penuh berturut-turut (47.5s dan 47.8s) semuanya hijau. 12 test prioritas P1 lulus pada run P1 terpisah (24.0s).

## Tiket / Reference
[#00164G](https://sentric.impstudio.id/ticket/00164G/)

## Tracker
Change Request

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Daftar Pelatihan Instruktur Nasional-SD | I-1 hanya melihat kursus yang menunjuk Nasional dan berjenjang SD | Contoh tiket: Nasional-SD melihat kursus Nasional + Provinsi berjenjang SD (K-1) tetapi tidak melihat kursus Provinsi + Kabupaten atau jenjang SMP | 1. Login sebagai I-1 (Nasional + SD)<br>2. Buka Monitoring → tab Umpan Balik<br>3. Baca seluruh opsi dropdown Pelatihan (select asli tersembunyi dan daftar autocomplete)<br>4. Cek keberadaan K-1 sampai K-6 | K-1, K-5, dan K-6 ada di daftar. K-2 (Provinsi + Kabupaten), K-3 (SMP), dan K-4 (tanpa mapping) tidak ada. Isi daftar autocomplete sama dengan isi select asli | Hasilnya sama | 0.8s | Positive | Pass | P1 | Flow 1, Flow 2, Flow 3, Flow 4, Flow 5 |
| TC02-P | Daftar Pelatihan Instruktur Provinsi-SD | I-2 melihat kursus yang menunjuk Provinsi dan berjenjang SD | Instruktur Provinsi-SD melihat K-1 dan K-2 yang sama-sama menunjuk Provinsi, tetapi tidak melihat kursus Nasional saja | 1. Login sebagai I-2 (Provinsi + SD)<br>2. Buka Monitoring → tab Umpan Balik<br>3. Baca opsi dropdown Pelatihan<br>4. Cek K-1 sampai K-6 | K-1 dan K-2 ada. K-3 (SMP), K-4 (tanpa mapping), K-5 dan K-6 (pengajar Nasional saja) tidak ada | Hasilnya sama | 0.7s | Positive | Pass | P1 | Flow 2, Flow 4, Flow 5 |
| TC03-P | Daftar Pelatihan Instruktur Kabupaten-SD | I-3 hanya melihat kursus yang menunjuk Kabupaten | Instruktur Kabupaten-SD hanya cocok dengan K-2 | 1. Login sebagai I-3 (Kabupaten + SD)<br>2. Buka Monitoring → tab Umpan Balik<br>3. Baca opsi dropdown Pelatihan<br>4. Cek K-1 sampai K-6 | Hanya K-2 yang ada. K-1, K-3, K-4, K-5, dan K-6 tidak ada | Hasilnya sama | 0.7s | Positive | Pass | P2 | Flow 2, Flow 5 |
| TC04-P | Daftar Pelatihan Instruktur Nasional-SMP | I-4 melihat kursus Nasional berjenjang SMP, bukan kursus SD | Tingkat sama dengan I-1 tetapi jenjang beda: daftar bergeser mengikuti jenjang | 1. Login sebagai I-4 (Nasional + SMP)<br>2. Buka Monitoring → tab Umpan Balik<br>3. Baca opsi dropdown Pelatihan<br>4. Cek K-1 sampai K-6 | K-3, K-5, dan K-6 ada. K-1, K-2, dan K-4 tidak ada | Hasilnya sama | 0.8s | Positive | Pass | P2 | Flow 3, Flow 5 |
| TC05-P | Daftar Pelatihan Instruktur jenjang TK-PAUD | I-6 tidak melihat kursus SD/SMP; kursus kelompok Semua tetap terlihat | Akun lama Nasional + TK-PAUD: tingkat cocok tetapi jenjang tidak cocok dengan K-1, K-3, K-5; K-6 berkelompok Semua terlihat (KEP-012) | 1. Login sebagai I-6 (Nasional + TK-PAUD)<br>2. Buka Monitoring → tab Umpan Balik<br>3. Baca opsi dropdown Pelatihan<br>4. Cek K-1 sampai K-6 | Hanya K-6 yang ada dari K-1 s.d. K-6. K-1, K-2, K-3, K-4, dan K-5 tidak ada | Hasilnya sama | 0.7s | Positive | Pass | P2 | Flow 3, Flow 5, KEP-012 |
| TC06-P | Detail umpan balik kursus yang diizinkan | I-1 membuka detail K-1 sampai tabel hasil tampil | Alur utama: pilih Pelatihan lewat autocomplete, versi umpan balik terisi, tabel hasil muncul | 1. Login sebagai I-1<br>2. Buka tab Umpan Balik, ketik "DASMEN SD 14Des 2026 5" di field Pelatihan lalu pilih "Kursus DASMEN SD 14Des 2026 5"<br>3. Baca dropdown versi dan tabel hasil | URL memuat `course_id` K-1. Dropdown versi berisi satu opsi (diamati "1 — v — oi"; "Bagian 1 — oi" di Admin). Tabel tampil dengan kolom NO, NAMA, NUPTK, P1, P2, P3, DIKIRIM dan berisi peserta K-1 (diamati 6 baris, baris pertama "SADERIH") | Hasilnya sama | 1.3s | Positive | Pass | P1 | Flow 1, Flow 4, Flow 6 |
| TC07-P | Detail umpan balik dibuka Instruktur Provinsi | I-2 melihat detail K-1 yang sama dengan I-1 | Contoh tiket: Nasional-SD dan Provinsi-SD sama-sama dapat melihat; data tidak berbeda antar instruktur yang cocok | 1. Login sebagai I-1, buka detail K-1, catat jumlah baris dan nama peserta<br>2. Login sebagai I-2, buka URL detail yang sama<br>3. Bandingkan jumlah baris dan nama peserta | I-2 membuka halaman 200 dengan K-1 terpilih. Jumlah baris dan nama peserta sama dengan yang dilihat I-1 | Hasilnya sama | 1.8s | Positive | Pass | P2 | Flow 4, Flow 6 |
| TC08-P | Pencarian peserta pada detail yang diizinkan | I-1 mencari nama peserta pada detail K-1 | Fitur pencarian lama tetap berfungsi setelah pembatasan dan hasil tetap hanya milik K-1 | 1. Login sebagai I-1, buka detail K-1<br>2. Ketik sebagian nama salah satu peserta (mis. "SADERIH") di kolom "Nama atau NUPTK", klik Cari<br>3. Baca baris tabel | Hanya peserta yang namanya memuat teks itu yang tampil (subset dari baris awal). Halaman tetap 200 pada K-1 | Hasilnya sama | 1.4s | Positive | Pass | P2 | Flow 6 |
| TC09-P | Ekspor Excel pada kursus yang diizinkan | I-1 mengunduh ekspor umpan balik K-1 | Tombol Export Excel tetap berfungsi untuk kursus yang diizinkan | 1. Login sebagai I-1, buka detail K-1<br>2. Klik Export Excel dan tangkap unduhan | Unduhan berkas Excel (`.xlsx`) berhasil, status 200, tanpa error | Hasilnya sama | 1.5s | Positive | Pass | P2 | Flow 6 |
| TC10-P | Admin tidak terdampak | Admin melihat semua kursus di tab Umpan Balik | Pembatasan hanya untuk Instruktur: daftar Admin tetap memuat kursus apa pun, termasuk yang tidak cocok dengan mapping Instruktur manapun | 1. Login sebagai Admin<br>2. Buka `/fasilitator/monitoring/?tab=umpan-balik`<br>3. Baca opsi dropdown Pelatihan<br>4. Pilih K-1 lalu K-2 | K-1 sampai K-6 semuanya ada di daftar Admin. K-1 dan K-2 terbuka (200) dengan tabel berisi peserta (diamati 6 dan 1 baris) | Hasilnya sama | 1.5s | Positive | Pass | P1 | Flow 8 |
| TC11-P | Fasilitator tidak terdampak | Fasilitator tetap membuka tab Umpan Balik | Daftar Fasilitator mengikuti aturan lamanya (kursus miliknya), tidak berubah oleh filter Instruktur | 1. Login sebagai Fasilitator<br>2. Buka `/fasilitator/monitoring/?tab=umpan-balik`<br>3. Baca dropdown Pelatihan | Halaman 200 dan tab Umpan Balik terbuka tanpa error. Dropdown Pelatihan tetap berisi kursus milik Fasilitator (jumlah dicatat saat run sebagai baseline, tidak kosong) | Hasilnya sama | 0.9s | Positive | Pass | P2 | Flow 8 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC12-N | Akses langsung kursus tingkat tidak termasuk | I-1 membuka URL K-2 (Provinsi + Kabupaten) | Tingkat Nasional tidak termasuk pengajar K-2 walau jenjang SD sama | 1. Login sebagai I-1<br>2. Buka langsung `/instruktur/monitoring/?tab=umpan-balik&course_id=<K-2>`<br>3. Periksa status, URL akhir, dan isi halaman | Ditolak: 404 (teramati 2026-12-17), 403, atau redirect menjauh dari K-2. Tidak ada data peserta K-2 (tidak ada nama "Rakib Peserta 2"), bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 2, Flow 5, Flow 7, KEP-014 |
| TC13-N | Akses langsung kursus tanpa Instruktur Pengajar | I-1 membuka URL K-4 (kursus lama tanpa mapping) | Kursus yang tidak di-assign ke instruktur mana pun tidak boleh terbuka | 1. Login sebagai I-1<br>2. Buka langsung `?tab=umpan-balik&course_id=<K-4>`<br>3. Periksa status dan isi halaman | Ditolak (404 teramati 2026-12-17, 403, atau redirect) tanpa data peserta dan bukan 500. K-4 juga tidak ada di daftar Pelatihan I-1 | Hasilnya sama | 0.7s | Negative | Pass | P2 | Flow 5, Flow 7, KEP-011, KEP-014 |
| TC14-N | Akses langsung kursus jenjang berbeda | I-4 (Nasional + SMP) membuka URL K-1 (SD) | Tingkat Nasional cocok tetapi jenjang SMP tidak sama dengan SD; K-1 punya data peserta (6 baris), sehingga kebocoran data terlihat jelas | 1. Login sebagai I-4<br>2. Buka langsung `?tab=umpan-balik&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Ditolak: 404, 403, atau redirect. Tidak ada baris peserta K-1 (tidak ada nama "SADERIH"), bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 3, Flow 7, KEP-014 |
| TC15-N | Akses langsung kursus tingkat berbeda | I-3 (Kabupaten + SD) membuka URL K-1 (Nasional + Provinsi) | Jenjang SD sama tetapi tingkat Kabupaten tidak termasuk pengajar K-1 | 1. Login sebagai I-3<br>2. Buka langsung `?tab=umpan-balik&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Ditolak: 404, 403, atau redirect. Tidak ada baris peserta K-1, bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 2, Flow 7, KEP-014 |
| TC16-N | Akses langsung oleh Instruktur tanpa Tingkat | I-5 membuka URL K-1 | Tingkat Instruktur kosong tidak melihat kursus apa pun (KEP-013) | 1. Login sebagai I-5 (tanpa Tingkat Instruktur)<br>2. Buka langsung `?tab=umpan-balik&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Ditolak: 404, 403, atau redirect. Tidak ada baris peserta, bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P2 | Flow 2, Flow 7, KEP-013, KEP-014 |
| TC17-N | Parameter versi milik kursus lain | I-3 memakai `course_id` K-2 dengan `lesson_id` versi milik K-1 | Mencegah celah: kursus sendiri dipakai sebagai pintu untuk membaca versi umpan balik kursus yang tidak di-mapping | 1. Login sebagai Admin, buka detail K-1 dan ambil nilai `lesson_id` versi "Bagian 1 — oi" dari opsi dropdown versi<br>2. Login sebagai I-3 (K-2 diizinkan, K-1 tidak)<br>3. Buka `?tab=umpan-balik&course_id=<K-2>&lesson_id=<versi K-1>`<br>4. Periksa status dan baris tabel | Tidak ada baris atau nama peserta milik K-1 di halaman, dan bukan 500. Bentuk respons (ditolak, atau versi diabaikan sehingga tabel kosong atau "Tidak tersedia") dicatat apa adanya saat run | Hasilnya sama | 1.8s | Negative | Pass | P2 | Flow 6, Flow 7, KEP-014 |
| TC18-N | Ekspor umpan balik kursus di luar mapping | I-3 memanggil endpoint ekspor K-1 | Endpoint ekspor membawa data yang sama dengan tabel, jadi harus dibatasi juga | 1. Login sebagai I-1, klik Export Excel pada K-1 dan catat URL endpoint ekspor serta statusnya (kursus sendiri)<br>2. Login sebagai I-3, panggil endpoint yang sama dengan `course_id=<K-1>` dan `lesson_id` yang sama (tanpa redirect otomatis)<br>3. Periksa status dan isi respons | Ekspor oleh I-1 berhasil (200, berkas unduhan). Ekspor oleh I-3 ditolak (403/404/redirect) tanpa berkas berisi data peserta K-1 dan bukan 500 | Hasilnya sama | 1.1s | Negative | Pass | P1 | Flow 6, Flow 7, KEP-014 |
| TC19-N | Peserta membuka tab Umpan Balik Instruktur | Peserta mengakses URL Instruktur untuk K-1 | Role tanpa hak monitoring tidak boleh membaca data lewat route Instruktur | 1. Login sebagai Peserta<br>2. Buka langsung `/instruktur/monitoring/?tab=umpan-balik&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Ditolak (403/404/redirect) tanpa data peserta dan bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P2 | Flow 7, KEP-014 |
| TC20-N | Instruktur memakai route Fasilitator/Admin | I-3 membuka `/fasilitator/monitoring/?tab=umpan-balik` untuk K-1 | Mencegah bypass filter dengan memakai route Admin/Fasilitator yang tidak dibatasi mapping | 1. Login sebagai I-3<br>2. Buka langsung `/fasilitator/monitoring/?tab=umpan-balik&course_id=<K-1>` (tanpa redirect otomatis)<br>3. Ulangi dengan `course_id=<K-2>` (kursus yang diizinkan I-3 di route Instruktur)<br>4. Periksa status dan isi | Kedua permintaan ditolak (403/404/redirect) tanpa data peserta dan bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 7, KEP-014 |
| TC21-N | Akses tanpa login | Anonim membuka URL detail Umpan Balik | Data peserta tidak boleh terbuka tanpa sesi | 1. Pakai browser tanpa sesi login<br>2. Buka `/instruktur/monitoring/?tab=umpan-balik&course_id=<K-1>`<br>3. Periksa URL akhir dan isi halaman | Dialihkan ke halaman login (atau 401/403); tidak ada data peserta | Hasilnya sama | 0.7s | Negative | Pass | P2 | Flow 7 |
| TC22-N | SQL injection pada parameter course_id | I-1 mengirim payload `' OR '1'='1` sebagai course_id | Input validation: payload klasik tidak boleh membuka kursus lain atau memicu error server | 1. Login sebagai I-1<br>2. Buka `?tab=umpan-balik&course_id=' OR '1'='1` (payload di-encode)<br>3. Periksa status dan isi halaman, hitung baris peserta | Ditolak atau diabaikan (404/redirect/halaman tanpa kursus terpilih). Tidak ada data peserta kursus mana pun, tidak ada pesan error SQL atau stack trace, bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 7 |
| TC23-N | XSS pada kolom pencarian peserta | I-1 mengisi `<script>alert(1)</script>` di kolom "Nama atau NUPTK" pada detail K-1 | Input validation: string dirender sebagai teks, bukan dieksekusi | 1. Login sebagai I-1, buka detail K-1<br>2. Isi kolom cari dengan `<script>alert(1)</script>`, klik Cari<br>3. Pantau dialog JavaScript dan isi halaman | Tidak ada dialog `alert` terbuka. Teks payload tampil literal atau tidak tampil sama sekali; tabel kosong/tersaring tanpa baris kursus lain; bukan 500 | Hasilnya sama | 1.2s | Negative | Pass | P1 | Flow 6 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC24-E | UUID kursus tidak ada dan format salah | I-1 memakai course_id `00000000-0000-0000-0000-000000000000` dan `abc` | Nilai batas parameter: UUID valid tapi tidak ada, dan bukan UUID | 1. Login sebagai I-1<br>2. Buka `?tab=umpan-balik&course_id=00000000-0000-0000-0000-000000000000`<br>3. Buka `?tab=umpan-balik&course_id=abc`<br>4. Periksa status dan isi halaman | Keduanya ditolak (404, 403, atau redirect), tidak ada data peserta, bukan 500 | Hasilnya sama | 0.5s | Edge Case | Pass | P2 | Flow 7, KEP-014 |
| TC25-E | Kursus kelompok jenjang Semua | K-6 terlihat Nasional semua jenjang tetapi tidak oleh tingkat lain | Tingkat tetap wajib cocok walau jenjang Semua (KEP-012); berlaku pada daftar dan akses langsung. K-6 tanpa data umpan balik, jadi yang dinilai adalah status halaman dan kursus terpilih, bukan baris tabel | 1. Login sebagai I-1 (SD), I-4 (SMP), dan I-6 (TK-PAUD), cek K-6 di daftar Pelatihan dan buka detailnya<br>2. Login sebagai I-2 (Provinsi) dan I-3 (Kabupaten), cek K-6 di daftar<br>3. Sebagai I-3, buka langsung `?tab=umpan-balik&course_id=<K-6>` | K-6 ada di daftar I-1, I-4, I-6 dan detailnya terbuka (200, kursus terpilih, versi "Tidak tersedia"). K-6 tidak ada di daftar I-2 dan I-3; akses langsung I-3 ditolak (404/403/redirect) tanpa data | Hasilnya sama | 5.4s | Edge Case | Pass | P1 | Flow 3, Flow 5, Flow 6, KEP-012 |
| TC26-E | Kursus berjenjang ganda | K-5 (SD + SMP) terlihat I-1 (SD) dan I-4 (SMP) | Cukup salah satu jenjang kursus cocok dengan jenjang instruktur (KEP-016) | 1. Login sebagai I-1, cek K-5 di daftar dan buka detailnya<br>2. Login sebagai I-4, cek K-5 di daftar dan buka detailnya<br>3. Login sebagai I-2 (Provinsi + SD), cek K-5 di daftar | K-5 ada di daftar I-1 dan I-4 dan detailnya terbuka (200, kursus terpilih). K-5 tidak ada di daftar I-2 (tingkat Provinsi tidak termasuk pengajar K-5) | Hasilnya sama | 2.9s | Edge Case | Pass | P2 | Flow 3, Flow 4, KEP-016 |
| TC27-E | Tampilan Instruktur tanpa Tingkat | I-5 membuka tab Umpan Balik tanpa kursus yang cocok | Empty state: tab tetap bisa dibuka, dropdown kosong, tanpa error (KEP-013) | 1. Login sebagai I-5 (tanpa Tingkat Instruktur)<br>2. Buka Monitoring → tab Umpan Balik<br>3. Buka dropdown Pelatihan dan baca teks halaman | Halaman 200 dan tab Umpan Balik terbuka. Dropdown Pelatihan hanya berisi "-- Pilih Pelatihan --" (0 kursus), field cari berisi "Tidak tersedia". Teks "Belum ada umpan balik yang dapat dipantau." tampil, tidak ada error | Hasilnya sama | 0.7s | Edge Case | Pass | P3 | Flow 2, Flow 5, KEP-013 |
| TC28-E | Admin mengubah Instruktur Pengajar kursus | Menghapus Provinsi dari K-1 mencabut akses I-2 | Mapping berlaku dinamis: perubahan di Pengaturan Kursus langsung mengubah daftar dan akses | 1. Sebagai Admin, edit K-1: hapus centang Provinsi (sisa Nasional), simpan<br>2. Login sebagai I-2, cek daftar Pelatihan dan buka langsung `course_id=<K-1>`<br>3. Login sebagai I-1, cek K-1 masih ada di daftar<br>4. Sebagai Admin, kembalikan K-1 ke Nasional + Provinsi, simpan | Setelah Provinsi dihapus: K-1 tidak ada di daftar I-2 dan akses langsung I-2 ditolak; K-1 tetap ada bagi I-1. Setelah dikembalikan, I-2 melihat K-1 lagi. Mapping K-1 kembali Nasional + Provinsi di akhir TC | Hasilnya sama | 6.3s | Edge Case | Pass | P2 | Flow 2, Flow 5, Flow 7 |
| TC29-E | Admin mengubah Jenjang Mengajar instruktur | Mengubah jenjang I-1 dari SD ke SMP menukar kursus yang terlihat | Mapping jenjang berlaku dinamis dari data Pengguna | 1. Sebagai Admin, edit pengguna I-1: ganti Jenjang Mengajar dari SD ke SMP, simpan<br>2. Login ulang sebagai I-1, cek daftar Pelatihan K-1, K-3, K-5<br>3. Buka langsung `course_id=<K-1>`<br>4. Sebagai Admin, kembalikan Jenjang Mengajar I-1 ke SD, simpan | Setelah jenjang SMP: K-3 dan K-5 ada, K-1 tidak ada dan akses langsung K-1 ditolak. Setelah dikembalikan ke SD, I-1 melihat K-1 lagi. Jenjang I-1 kembali SD di akhir TC | Hasilnya sama | 4.9s | Edge Case | Pass | P2 | Flow 3, Flow 5, Flow 7 |
| TC30-E | Autocomplete Pelatihan tidak membocorkan kursus lain | I-1 mengetik nama kursus di luar mapping | Pencarian di field Pelatihan hanya menyaring dari daftar yang diizinkan | 1. Login sebagai I-1, buka tab Umpan Balik<br>2. Ketik "DASMEN SD 17 Des" (K-2) di field Pelatihan, baca daftar opsi<br>3. Kosongkan, ketik "DASMEN SD 14Des 2026 5" (K-1), baca daftar opsi | Untuk K-2 daftar tidak menampilkan opsi kursus (teks tidak ditemukan). Untuk K-1 opsi "Kursus DASMEN SD 14Des 2026 5" muncul | Hasilnya sama | 0.8s | Edge Case | Pass | P2 | Flow 5 |

---

## Test Coverage Analysis

**Prioritas**: P1 12 · P2 17 · P3 1 (rubrik risk-based-prioritization) — P1: TC01-P, TC02-P, TC06-P, TC10-P, TC12-N, TC14-N, TC15-N, TC18-N, TC20-N, TC22-N, TC23-N, TC25-E. Porsi P1 (40%) di atas sasaran 35% karena seluruh tiket adalah pembatasan hak akses (pengecualian modul hak akses); TC tampilan tetap P2/P3.

### Functional Coverage
✅ **Filter daftar Pelatihan** — Nasional-SD, Provinsi-SD, Kabupaten-SD, Nasional-SMP, Nasional-TK-PAUD, kursus kelompok Semua, kursus jenjang ganda, dan Instruktur tanpa Tingkat (TC01-P s.d. TC05-P, TC25-E, TC26-E, TC27-E)
✅ **Detail umpan balik** — versi, tabel hasil, pencarian, dan ekspor Excel hanya untuk kursus yang diizinkan (TC06-P s.d. TC09-P)
✅ **Akses langsung ditolak** — URL, parameter versi, endpoint ekspor, route Fasilitator, role Peserta, anonim (TC12-N s.d. TC21-N)
✅ **Role lain tidak terdampak** — Admin dan Fasilitator (TC10-P, TC11-P)
✅ **Mapping dinamis** — perubahan Instruktur Pengajar kursus dan Jenjang Mengajar instruktur langsung berlaku (TC28-E, TC29-E)

### Technical Coverage
✅ **Input validation ringan** — SQL injection pada `course_id` dan XSS pada kolom cari (TC22-N, TC23-N); UUID tidak ada dan format salah (TC24-E)
✅ **Otorisasi backend** — penolakan 403/404/redirect tanpa data peserta dan bukan 500 (KEP-014)
✅ **Konsistensi UI vs data** — isi autocomplete sama dengan select asli; autocomplete tidak membocorkan kursus lain (TC01-P, TC30-E)

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (14 file untuk 11 TC Positive)

> ℹ️ Folder `screenshots/` dan `videos/` di repo ini di-gitignore (`.gitignore` baris `results/*/*/screenshots/` dan `results/*/*/videos/`), sama seperti test 0001–0011. File ada di disk lokal pada `results/tests/0012-monitoring-umpan-balik-instruktur-test/`, tetapi tidak ikut ter-commit. Agar gambar terbaca tim, hapus baris itu dari `.gitignore` atau upload manual ke S3.

#### TC01-P — Dropdown Pelatihan hanya memuat kursus yang cocok untuk I-1

**Expected Result**: K-1, K-5, K-6 ada; K-2, K-3, K-4 tidak ada; autocomplete sama dengan select asli

![Daftar autocomplete Pelatihan I-1 (Nasional + SD)](./screenshots/positive-01-daftar-pelatihan-i1.png)
_Step 3: Daftar autocomplete Pelatihan I-1 (Nasional + SD)_


#### TC02-P — Dropdown Pelatihan memuat K-1 dan K-2 untuk I-2

**Expected Result**: K-1 dan K-2 ada; K-3 s.d. K-6 tidak ada

![Daftar autocomplete Pelatihan I-2 (Provinsi + SD)](./screenshots/positive-02-daftar-pelatihan-i2.png)
_Step 3: Daftar autocomplete Pelatihan I-2 (Provinsi + SD)_


#### TC03-P — Dropdown Pelatihan hanya memuat K-2 untuk I-3

**Expected Result**: Hanya K-2 yang ada dari K-1 s.d. K-6

![Daftar autocomplete Pelatihan I-3 (Kabupaten + SD)](./screenshots/positive-03-daftar-pelatihan-i3.png)
_Step 3: Daftar autocomplete Pelatihan I-3 (Kabupaten + SD)_


#### TC04-P — Dropdown Pelatihan menyaring jenjang SMP

**Expected Result**: K-3, K-5, K-6 ada; K-1, K-2, K-4 tidak ada

![Daftar autocomplete Pelatihan I-4 (Nasional + SMP)](./screenshots/positive-04-daftar-pelatihan-i4.png)
_Step 3: Daftar autocomplete Pelatihan I-4 (Nasional + SMP)_


#### TC05-P — Instruktur jenjang TK-PAUD hanya melihat kursus kelompok Semua

**Expected Result**: Hanya K-6 yang ada dari K-1 s.d. K-6

![Daftar autocomplete Pelatihan I-6 (Nasional + TK-PAUD)](./screenshots/positive-05-daftar-pelatihan-i6.png)
_Step 3: Daftar autocomplete Pelatihan I-6 (Nasional + TK-PAUD)_


#### TC06-P — Detail Umpan Balik K-1 tampil lengkap sampai tabel hasil

**Expected Result**: K-1 terpilih lewat autocomplete, versi terisi, tabel berisi peserta K-1

![Pelatihan K-1 terpilih lewat autocomplete](./screenshots/positive-06a-pelatihan-k1-terpilih.png)
_Step 2: Pelatihan K-1 terpilih lewat autocomplete_

![Tabel hasil umpan balik K-1 (kolom NO, NAMA, NUPTK, P1, P2, P3, DIKIRIM)](./screenshots/positive-06b-tabel-hasil-k1.png)
_Step 3: Tabel hasil umpan balik K-1 (kolom NO, NAMA, NUPTK, P1, P2, P3, DIKIRIM)_


#### TC07-P — Detail K-1 dibuka I-2 sama dengan yang dilihat I-1

**Expected Result**: I-2 melihat baris peserta yang identik dengan I-1

![Detail K-1 dibuka I-2](./screenshots/positive-07-detail-k1-i2.png)
_Step 1: Detail K-1 dibuka I-2_


#### TC08-P — Pencarian peserta pada detail K-1

**Expected Result**: Pencarian nama menyaring baris dan hasilnya subset data awal

![Hasil pencarian nama peserta K-1](./screenshots/positive-08-pencarian-nama.png)
_Step 2: Hasil pencarian nama peserta K-1_


#### TC09-P — Ekspor Excel K-1 berhasil

**Expected Result**: Tombol Export Excel mengunduh berkas .xlsx

![Detail K-1 dengan tombol Export Excel](./screenshots/positive-09a-detail-k1-sebelum-ekspor.png)
_Step 1: Detail K-1 dengan tombol Export Excel_


#### TC10-P — Admin tetap melihat semua kursus di tab Umpan Balik

**Expected Result**: K-1 s.d. K-6 ada di daftar Admin; K-1 dan K-2 terbuka dengan peserta

![Dropdown Pelatihan Admin](./screenshots/positive-10a-daftar-pelatihan-admin.png)
_Step 1: Dropdown Pelatihan Admin_

![Detail K-2 dibuka Admin](./screenshots/positive-10b-detail-k2-admin.png)
_Step 2: Detail K-2 dibuka Admin_


#### TC11-P — Fasilitator tetap membuka tab Umpan Balik

**Expected Result**: Tab terbuka tanpa error dan dropdown Pelatihan tidak kosong

![Tab Umpan Balik Fasilitator](./screenshots/positive-11a-tab-umpan-balik-fasilitator.png)
_Step 1: Tab Umpan Balik Fasilitator_

![Salah satu kursus Fasilitator terbuka](./screenshots/positive-11b-kursus-fasilitator.png)
_Step 2: Salah satu kursus Fasilitator terbuka_

_(Negative & Edge Case tidak ditampilkan di section ini — verify cukup via assertion. Video tiap TC ada di `videos/<TC-ID>.webm`; trace hanya dibuat bila test gagal.)_

---

## Test Execution Details

### TC01-P: I-1 hanya melihat kursus yang menunjuk Nasional dan berjenjang SD (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 dan buka Monitoring → tab Umpan Balik
2. ✅ Dropdown Pelatihan memuat K-1, K-5, K-6 dan tidak memuat K-2, K-3, K-4
3. ✅ Daftar autocomplete sama dengan isi select asli

**Performance**: 0.8s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC02-P: I-2 melihat kursus yang menunjuk Provinsi dan berjenjang SD (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2 dan buka tab Umpan Balik
2. ✅ Dropdown memuat K-1, K-2 dan tidak memuat K-3, K-4, K-5, K-6

**Performance**: 0.7s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC03-P: I-3 hanya melihat kursus yang menunjuk Kabupaten (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3 dan buka tab Umpan Balik
2. ✅ Hanya K-2 yang ada dari K-1 s.d. K-6

**Performance**: 0.7s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC04-P: I-4 melihat kursus Nasional berjenjang SMP, bukan kursus SD (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-4 dan buka tab Umpan Balik
2. ✅ K-3, K-5, K-6 ada; K-1, K-2, K-4 tidak ada

**Performance**: 0.8s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC05-P: I-6 tidak melihat kursus SD/SMP; kursus kelompok Semua tetap terlihat (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-6 (Nasional + TK-PAUD)
2. ✅ Hanya K-6 (kelompok Semua) yang ada

**Performance**: 0.7s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC06-P: I-1 membuka detail K-1 sampai tabel hasil tampil (1.3s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1, ketik "DASMEN SD 14Des 2026 5" dan pilih K-1 lewat autocomplete
2. ✅ URL memuat course_id K-1; dropdown versi terisi
3. ✅ Tabel tampil dengan kolom NO, NAMA, NUPTK, P1, P2, P3, DIKIRIM dan berisi peserta

**Performance**: 1.3s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC07-P: I-2 melihat detail K-1 yang sama dengan I-1 (1.8s)
**Step-by-Step Execution:**
1. ✅ I-2 membuka detail K-1 dan mencatat baris peserta
2. ✅ I-1 membuka URL yang sama; baris peserta identik

**Performance**: 1.8s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC08-P: I-1 mencari nama peserta pada detail K-1 (1.4s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka detail K-1 dan mencatat baris awal
2. ✅ Mencari sebagian nama peserta: hanya baris yang cocok dan subset dari data awal

**Performance**: 1.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC09-P: I-1 mengunduh ekspor umpan balik K-1 (1.5s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka detail K-1; tombol Export Excel menunjuk endpoint export-feedback K-1
2. ✅ Klik Export Excel: berkas .xlsx terunduh; GET endpoint 200 bertipe spreadsheet dengan content-disposition attachment

**Performance**: 1.5s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC10-P: Admin melihat semua kursus di tab Umpan Balik (1.5s)
**Step-by-Step Execution:**
1. ✅ Admin membuka /fasilitator/monitoring/?tab=umpan-balik: K-1 s.d. K-6 ada
2. ✅ Admin membuka K-1 dan K-2: 200, kursus terpilih, tabel berisi peserta

**Performance**: 1.5s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC11-P: Fasilitator tetap membuka tab Umpan Balik (0.9s)
**Step-by-Step Execution:**
1. ✅ Fasilitator membuka tab Umpan Balik: 200 tanpa error
2. ✅ Dropdown Pelatihan tidak kosong dan kursus pertamanya terbuka

**Performance**: 0.9s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC12-N: I-1 membuka URL K-2 (Provinsi + Kabupaten) (0.4s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka K-2 lewat URL: ditolak (404), tanpa baris peserta dan tanpa nama "Rakib Peserta 2"

**Performance**: 0.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC13-N: I-1 membuka URL K-4 (kursus lama tanpa mapping) (0.7s)
**Step-by-Step Execution:**
1. ✅ K-4 tidak ada di dropdown I-1
2. ✅ I-1 membuka K-4 lewat URL: ditolak tanpa data peserta

**Performance**: 0.7s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC14-N: I-4 (Nasional + SMP) membuka URL K-1 (SD) (0.4s)
**Step-by-Step Execution:**
1. ✅ I-4 (Nasional + SMP) membuka K-1 lewat URL: ditolak tanpa data peserta

**Performance**: 0.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC15-N: I-3 (Kabupaten + SD) membuka URL K-1 (Nasional + Provinsi) (0.4s)
**Step-by-Step Execution:**
1. ✅ I-3 (Kabupaten + SD) membuka K-1 lewat URL: ditolak tanpa data peserta

**Performance**: 0.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC16-N: I-5 membuka URL K-1 (0.4s)
**Step-by-Step Execution:**
1. ✅ I-5 (tanpa Tingkat) membuka K-1 lewat URL: ditolak tanpa data peserta

**Performance**: 0.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC17-N: I-3 memakai `course_id` K-2 dengan `lesson_id` versi milik K-1 (1.8s)
**Step-by-Step Execution:**
1. ✅ Admin mengambil lesson_id versi K-1 dan memastikan K-1 punya peserta
2. ✅ K-1 tidak ada di dropdown I-3
3. ✅ I-3 membuka course_id K-2 dengan lesson_id K-1: tidak ada nama peserta K-1, bukan 500

**Performance**: 1.8s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC18-N: I-3 memanggil endpoint ekspor K-1 (1.1s)
**Step-by-Step Execution:**
1. ✅ I-1 mengekspor K-1: 200, spreadsheet, attachment
2. ✅ I-3 mengekspor K-1: ditolak (404), bukan spreadsheet dan bukan attachment

**Performance**: 1.1s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC19-N: Peserta mengakses URL Instruktur untuk K-1 (0.4s)
**Step-by-Step Execution:**
1. ✅ Peserta membuka route Instruktur untuk K-1: ditolak (403) tanpa data peserta

**Performance**: 0.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC20-N: I-3 membuka `/fasilitator/monitoring/?tab=umpan-balik` untuk K-1 (0.4s)
**Step-by-Step Execution:**
1. ✅ I-3 membuka route Fasilitator untuk K-1: ditolak
2. ✅ I-3 membuka route Fasilitator untuk K-2: ditolak

**Performance**: 0.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC21-N: Anonim membuka URL detail Umpan Balik (0.7s)
**Step-by-Step Execution:**
1. ✅ Anonim membuka detail K-1
2. ✅ Dialihkan ke /accounts/login/ dan tidak ada data peserta

**Performance**: 0.7s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC22-N: I-1 mengirim payload `' OR '1'='1` sebagai course_id (0.4s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka course_id=' OR '1'='1: tidak ada data peserta, tidak ada error SQL, bukan 500

**Performance**: 0.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC23-N: I-1 mengisi `<script>alert(1)</script>` di kolom "Nama atau NUPTK" pada detail K-1 (1.2s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka detail K-1 dan mencari <script>alert(1)</script>
2. ✅ Tidak ada dialog alert, tidak ada elemen script, tabel kosong, bukan 500

**Performance**: 1.2s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC24-E: I-1 memakai course_id `00000000-0000-0000-0000-000000000000` dan `abc` (0.5s)
**Step-by-Step Execution:**
1. ✅ course_id UUID nol: tidak ada data, bukan 500
2. ✅ course_id=abc: tidak ada data, bukan 500

**Performance**: 0.5s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC25-E: K-6 terlihat Nasional semua jenjang tetapi tidak oleh tingkat lain (5.4s)
**Step-by-Step Execution:**
1. ✅ I-1 melihat K-6 di daftar dan detailnya terbuka
2. ✅ I-4 dan I-6 melihat K-6 dan detailnya terbuka
3. ✅ I-2 dan I-3 tidak melihat K-6
4. ✅ I-3 membuka K-6 lewat URL: ditolak

**Performance**: 5.4s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC26-E: K-5 (SD + SMP) terlihat I-1 (SD) dan I-4 (SMP) (2.9s)
**Step-by-Step Execution:**
1. ✅ I-1 melihat K-5 dan detailnya terbuka
2. ✅ I-4 melihat K-5 dan detailnya terbuka
3. ✅ I-2 tidak melihat K-5

**Performance**: 2.9s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC27-E: I-5 membuka tab Umpan Balik tanpa kursus yang cocok (0.7s)
**Step-by-Step Execution:**
1. ✅ I-5 membuka tab Umpan Balik: 200
2. ✅ Dropdown Pelatihan kosong, teks "Belum ada umpan balik yang dapat dipantau." tampil, tanpa error

**Performance**: 0.7s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC28-E: Menghapus Provinsi dari K-1 mencabut akses I-2 (6.3s)
**Step-by-Step Execution:**
1. ✅ Admin menghapus Provinsi dari K-1 (sisa Nasional)
2. ✅ I-2 tidak lagi melihat K-1 (K-2 tetap ada) dan URL langsung ditolak; I-1 tetap melihat K-1
3. ✅ Admin mengembalikan K-1 ke Nasional + Provinsi; I-2 melihat K-1 lagi

**Performance**: 6.3s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC29-E: Mengubah jenjang I-1 dari SD ke SMP menukar kursus yang terlihat (4.9s)
**Step-by-Step Execution:**
1. ✅ Admin mengubah Jenjang Mengajar I-1 dari SD ke SMP
2. ✅ I-1 tidak melihat K-1 tetapi melihat K-3 dan K-5; K-1 lewat URL ditolak
3. ✅ Admin mengembalikan jenjang I-1 ke SD; I-1 melihat K-1 lagi

**Performance**: 4.9s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

### TC30-E: I-1 mengetik nama kursus di luar mapping (0.8s)
**Step-by-Step Execution:**
1. ✅ Mengetik "DASMEN SD 17 Des" (K-2): tidak ada opsi kursus dan teks tidak ditemukan tampil
2. ✅ Mengetik nama K-1: opsi K-1 muncul

**Performance**: 0.8s, dalam batas wajar
**Reliability**: Stabil, lulus tanpa retry

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium (Desktop Chrome)
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByTestId("instructor-feedback-tab")`, `instructor-feedback-course` (select asli tersembunyi), `instructor-feedback-course-search` (autocomplete), `instructor-feedback-course-list`, `instructor-feedback-course-clear` (getByTestId) — dropdown Pelatihan Instruktur
- `locator('select[name="lesson_id"]')` — dropdown versi (`lesson_id`, `instructor-feedback-version` di route Instruktur); otomatis terpilih satu versi bila kursus punya data, opsi "Tidak tersedia" bila tidak
- `getByTestId("instructor-feedback-search")` dan `instructor-feedback-search-submit` — kolom "Nama atau NUPTK" dan tombol Cari
- `locator('a[href*="export-feedback"]')` (`instructor-feedback-export`) — tombol Export Excel Instruktur, endpoint `/instruktur/monitoring/export-feedback/?course_id=…&lesson_id=…&q=`; Admin memakai `/fasilitator/monitoring/export-umpan-balik/` dan `locator('select[name="course_id"]')` (`feedback-course`) dipakai untuk kedua route
- `locator("table tbody tr")` / `table thead th` — tabel hasil (kolom NO, NAMA, NUPTK, P1, P2, P3, DIKIRIM); baris kosong "Tidak ada peserta ditemukan." tidak dihitung peserta
- Admin edit kursus: `admin-course-form-checkbox-instruktur-pengajar-nasional|provinsi|kabupaten` dan `admin-course-form-checkbox-jenjang-1..4` (POM `AdminCourseMappingEditPage`, helper `course-mapping-form.ts`)

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: Desktop Chrome default
- Action timeout: sesuai `playwright.config.ts` (timeout test 90s)
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (30/30)
- **Flakiness**: None detected (dua run penuh berturut-turut hijau, 47.5s dan 47.8s)
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented (`tsc --noEmit` bersih)
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Locator berbasis `data-testid`, `select[name]`, dan role digunakan
- ✅ Screenshot documentation complete (positive only, 14 file)
- ✅ Descriptive test names dan `test.step()` labels
- ✅ TC bermutasi data (TC28-E, TC29-E) memulihkan mapping di blok `finally`

---

## Recommendations & Findings

### ✅ Strengths
1. Pembatasan Umpan Balik untuk Instruktur bekerja sesuai tiket: daftar Pelatihan mengikuti tingkat instruktur dan jenjang untuk Nasional-SD, Provinsi-SD, Kabupaten-SD, Nasional-SMP, Nasional-TK-PAUD, kursus kelompok Semua, dan kursus berjenjang ganda.
2. Akses langsung ditolak di semua jalur yang diuji: URL detail (404), route Fasilitator dan akses Peserta (403), endpoint ekspor (404), dan anonim (redirect login). Tidak ada data peserta bocor dan tidak ada 500.
3. Parameter versi (`lesson_id`) milik kursus lain tidak membuka data kursus tersebut.
4. Mapping dinamis: perubahan Instruktur Pengajar kursus dan Jenjang Mengajar instruktur langsung berlaku dan bisa dipulihkan.
5. Admin dan Fasilitator tidak terdampak.

### 🔍 Observations
1. Tidak ada temuan Fail. Tidak ada bug baru dan tidak ada catatan terbuka untuk developer.
2. Data umpan balik di K-1 (6 peserta, hanya "Rakib Peserta 2" yang sudah mengisi) dan K-2 (1 peserta) ditambahkan user pada 2026-12-17 sebelum eksekusi. Kursus "Kursus 7 desember ppkb 2026 wawancara" (25 baris) tidak dipakai karena tidak punya Instruktur Pengajar; mapping kursus itu tidak diubah.
3. Label versi berbeda antar route: Instruktur menampilkan "1 — v — oi", Admin "Bagian 1 — oi". Tidak berpengaruh pada pembatasan akses, hanya catatan tampilan.
4. Kursus fixture lama (`QA Test Kursus …` milik test 0007) memenuhi dropdown Instruktur; Expected daftar memeriksa kursus kunci K-1 s.d. K-6, bukan isi persis dropdown.
5. TC25-E (K-6) dan TC26-E (K-5) tidak punya data umpan balik, jadi yang dinilai adalah status halaman dan kursus terpilih, bukan baris tabel.
6. Aturan KEP-012, KEP-013, KEP-014, dan KEP-016 dipakai ulang dari test 0008 s.d. 0010 dan masih menunggu konfirmasi PO untuk tab Umpan Balik.

### 💡 Potential Improvements
1. Tambah data umpan balik pada K-3, K-5, atau K-6 bila ingin memverifikasi isi tabel (bukan hanya status halaman) untuk TC25-E dan TC26-E.
2. Catat keputusan PO untuk tab Umpan Balik di `docs/keputusan.md` (saran: KEP baru yang merujuk 0012) bila aturan KEP-012/013/014/016 dikonfirmasi.
3. Mutakhirkan KEP-009 dan KEP-010 di registri (label Pusat/Wilayah sudah tidak sesuai staging yang kini Nasional/Provinsi/Kabupaten).
4. Hapus baris `results/*/*/screenshots/` dari `.gitignore` bila screenshot ingin ikut ter-commit.

---

## Conclusion

Pembatasan tab Umpan Balik untuk role Instruktur berdasarkan Instruktur Pengajar dan jenjang berjalan sesuai tiket 00164G. Seluruh 30 test case lulus pada staging per 2026-12-17.

### Key Results:
✅ 30/30 test case Pass (11 Positive, 12 Negative, 7 Edge Case); 12 test P1 Pass
✅ Daftar Pelatihan, detail, pencarian, dan ekspor hanya untuk kursus yang cocok dengan tingkat dan jenjang instruktur
✅ Akses langsung (URL, parameter versi, endpoint ekspor, route Fasilitator, Peserta, anonim) ditolak tanpa data peserta dan bukan 500
✅ Admin dan Fasilitator tidak terdampak; mapping dinamis dan pulih

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket, tidak ada temuan Fail
- **Performance**: ✅ Seluruh spec 47.8s untuk 30 TC
- **User Experience**: ✅ Autocomplete Pelatihan hanya menampilkan kursus yang diizinkan; tampilan kosong untuk instruktur tanpa Tingkat jelas

**Overall Status**: Siap lanjut. Aturan mapping masih memakai KEP-012/013/014/016 dari tab lain dan menunggu konfirmasi PO.

---

**Test File Location**: `tests/e2e/0012-monitoring-umpan-balik-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-17
**QA Engineer**: Rakib
