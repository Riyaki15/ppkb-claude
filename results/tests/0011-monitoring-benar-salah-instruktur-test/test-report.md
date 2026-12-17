# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-17 13:06, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0011-monitoring-benar-salah-instruktur-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Monitoring — Pembatasan Tab Benar/Salah Role Instruktur Berdasarkan Mapping Instruktur Pengajar & Jenjang

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-17

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring → tab Benar/Salah (Instruktur: `/instruktur/monitoring/?tab=benar-salah`; Admin dan Fasilitator: `/fasilitator/monitoring/?tab=benar-salah`); sumber mapping: Pengaturan Kursus (Admin: `/moderation/all-courses/`) dan Pengguna (`/moderation/users/`)

## Description
Memastikan Instruktur (Nasional, Provinsi, Kabupaten/Kota) hanya melihat kursus di tab Benar/Salah yang menugaskan tingkat instrukturnya sebagai Instruktur Pengajar **dan** yang jenjangnya sama dengan jenjang instruktur. Kursus di luar mapping tidak tampil di daftar Pelatihan maupun di detail (Pelajaran, tabel hasil, ekspor), dan akses langsung lewat URL atau API ditolak. Role lain (Admin, Fasilitator) tidak terdampak.

**Sumber validasi skenario**:
1. Tiket [#00163U](https://sentric.impstudio.id/ticket/00163U/) — User Story, Role User, Link Halaman, Current Condition, Goal / Expected Result, To Do (dibaca 2026-12-17; **lengkap**: deskripsi MCP terpotong di To Do, dilengkapi salinan `docs/tiket/00163U.md` yang disalin 2026-12-17 langsung dari web Sentric; tracker `change_req` tidak punya section Flow maupun Acceptance Criteria)
2. Registri keputusan: KEP-011 (kursus lama tanpa Instruktur Pengajar), KEP-012 (kursus kelompok jenjang Semua terlihat semua jenjang, tingkat tetap wajib cocok), KEP-013 (Tingkat Instruktur kosong tidak melihat kursus apa pun), KEP-014 (penolakan akses langsung boleh 403, 404, atau redirect tanpa data peserta dan bukan 500), KEP-016 (cukup salah satu jenjang cocok). Keputusan-keputusan ini diputuskan untuk test 0008/0009/0010 pada tab lain; dipakai di sini sebagai oracle karena aturan mapping yang sama (lihat catatan ⚠️ di bawah)
3. Pengamatan staging read-only 2026-12-17 (probe akun I-1 s.d. I-6 dan Admin pada tab Benar/Salah), tangkapan `pages/monitoring_benar-salah_instruktur.html`, dan POM `InstrukturMonitoringTrueFalsePage` / `InstrukturMonitoringAccessPage` — dipakai untuk label, selector, dan bentuk penolakan; tidak mengubah Expected Result

> ℹ️ Dokumen acuan (`qa-kit.config.json` → `dokumen_acuan`): tidak dikonfigurasi, Langkah 2c dilewati. Sub-tiket: tidak ada. Catatan tiket: tidak ada.

> ⚠️ **Aturan keputusan lama dipakai ulang untuk tiket ini** — KEP-012, KEP-013, KEP-014, dan KEP-016 tercatat untuk test 0008/0009/0010, bukan 0011. Plan ini mengikutinya karena tiket 00163U memuat aturan mapping yang sama (tingkat DAN jenjang) dan KEP-015 sudah menyatakan tab Benar/Salah menunggu tiket tersendiri. Bila PO menghendaki aturan Benar/Salah berbeda (mis. kursus kelompok Semua tidak terlihat semua jenjang), TC24-E, TC25-E, TC15-N, dan TC26-E perlu direvisi lewat `/imp.replan`.

> ℹ️ **Label tingkat**: tiket memakai Instruktur Nasional / Provinsi / Kabupaten/Kota, dan staging per 2026-12-17 memakai **Nasional / Provinsi / Kabupaten** (dropdown Tingkat Instruktur di Pengguna dan 3 checkbox Instruktur Pengajar di Pengaturan Kursus). Tidak ada selisih label; plan memakai Nasional, Provinsi, Kabupaten. Label lama Pusat/Wilayah di KEP-009/KEP-010 sudah tidak sesuai staging (saran pemutakhiran registri, di luar cakupan plan ini).

> ℹ️ **Kondisi staging saat plan disusun (2026-12-17, probe read-only)**: tiket berstatus `in_review`, pembatasan sudah aktif. I-1 melihat 23 kursus (termasuk banyak kursus fixture `QA Test Kursus …` milik test 0007 yang tidak bisa dihapus lewat UI), I-5 melihat 0 kursus, akses langsung kursus di luar mapping menghasilkan **404**, dan Instruktur yang membuka route Fasilitator mendapat **403**. Karena daftar Instruktur memuat kursus fixture lain, Expected daftar Pelatihan memeriksa **kursus kunci K-1 s.d. K-6** (ada/tidak ada), bukan kecocokan persis seluruh isi dropdown.

### Flow Tiket
Tiket (tracker `change_req`) tidak punya section Flow. Butir **Goal / Expected Result** dan **To Do** dipakai sebagai langkah yang harus tercakup, diberi nomor `Flow n` agar bisa dirujuk di kolom Ref.

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| Flow 1 | Instruktur hanya melihat kursus yang menugaskannya sebagai instruktur pengajar di Pengaturan Kursus (Goal 1) | TC01-P, TC06-P |
| Flow 2 | Mapping instruktur pengajar mengacu pada tingkat instruktur di Pengguna: Nasional, Provinsi, Kabupaten/Kota (Goal 2) | TC01-P, TC02-P, TC03-P, TC14-N, TC15-N, TC26-E, TC27-E |
| Flow 3 | Akses dicocokkan juga dengan jenjang instruktur; tingkat **dan** jenjang harus sama dengan Pengaturan Kursus (Goal 3) | TC01-P, TC04-P, TC05-P, TC13-N, TC24-E, TC25-E, TC28-E |
| Flow 4 | Contoh DASMEN + SD, pengajar Nasional dan Provinsi: Nasional-SD dan Provinsi-SD melihat; jenjang lain atau tidak di-assign tidak melihat (Goal 4) | TC01-P, TC02-P, TC06-P, TC07-P, TC25-E |
| Flow 5 | Kursus tidak sesuai mapping tidak tampil di daftar Pelatihan tab Benar/Salah; filter query daftar kursus untuk role Instruktur (Goal 7, To Do 2) | TC01-P, TC02-P, TC03-P, TC04-P, TC05-P, TC11-N, TC12-N, TC24-E, TC26-E, TC27-E, TC28-E, TC29-E |
| Flow 6 | Detail Benar/Salah (Pelajaran, tabel hasil, filter, ekspor) hanya untuk kursus yang diizinkan (Goal 7, To Do 3) | TC06-P, TC07-P, TC08-P, TC11-N, TC16-N, TC17-N, TC22-N, TC24-E |
| Flow 7 | Akses langsung lewat URL atau API ke kursus yang tidak sesuai mapping ditolak, misalnya 403/404 (Goal 8, To Do 4) | TC11-N, TC12-N, TC13-N, TC14-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC20-N, TC21-N, TC23-E |
| Flow 8 | Role selain Instruktur (mis. Admin) tidak terdampak (To Do 5) | TC09-P, TC10-P |

### Keterlacakan Dokumen Acuan
| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| KEP-011 | Kursus lama belum punya Instruktur Pengajar: tidak tampil bagi Instruktur | TC12-N |
| KEP-012 | Kelompok Jenjang Semua terlihat oleh semua jenjang; tingkat tetap wajib cocok | TC05-P, TC24-E |
| KEP-013 | Tingkat Instruktur kosong: tidak melihat kursus apa pun | TC15-N, TC26-E |
| KEP-014 | Penolakan akses langsung boleh 403, 404, atau redirect tanpa data peserta dan bukan 500 | TC11-N, TC12-N, TC13-N, TC14-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC23-E |
| KEP-016 | Cukup salah satu jenjang cocok; kursus kelompok Semua tetap butuh tingkat cocok | TC25-E |
| To Do 1 | Analisis relasi data Pengaturan Kursus dengan Pengguna | — **Tidak dicakup**: pekerjaan analisis developer, bukan perilaku yang bisa diuji |
| To Do 2 | Backend: filter query daftar kursus tab Benar/Salah untuk role Instruktur | — Dicakup lewat Flow 5 (TC01-P s.d. TC05-P, TC24-E) |
| To Do 3 | Backend: filter yang sama pada endpoint detail progres belajar Benar/Salah | — Dicakup lewat Flow 6 (TC06-P, TC07-P, TC16-N, TC17-N) |
| To Do 4 | Validasi otorisasi backend/API untuk akses langsung | — Dicakup lewat Flow 7 (TC11-N s.d. TC21-N, TC23-E) |
| To Do 5 | Role selain Instruktur tidak terdampak | — Dicakup lewat Flow 8 (TC09-P, TC10-P) |
| To Do 6 | Uji skenario: tingkat sama + jenjang sama, tingkat tidak sama, jenjang berbeda, tidak di-assign, akses URL/API | — Dicakup lewat Flow 4 dan Flow 7 (TC01-P, TC11-N, TC12-N, TC13-N, TC14-N, TC17-N) |
| Evidence Current Condition | Tangkapan layar kondisi awal (sebelum perbaikan) | — **Tidak dicakup**: bukti kondisi lama, bukan perilaku yang diuji |
| Tab Progres, Asesmen, Pengawasan | Pembatasan mapping pada tab Monitoring lain | — **Tidak dicakup**: tiket 00163L, 00163N, 00163P (test 0008, 0009, 0010) |

## Pre-Condition
1. Akun instruktur uji (milik test 0008; sesi login di `tests/fixtures/.auth/<nama>.json`, dibuat manual karena login dilindungi Turnstile):
   - **I-1** (`instruktur_i1`): Nasional + SD
   - **I-2** (`instruktur_i2`): Provinsi + SD
   - **I-3** (`instruktur_i3`): Kabupaten + SD
   - **I-4** (`instruktur_i4`): Nasional + SMP
   - **I-5** (`instruktur_i5`): tanpa Tingkat Instruktur (Jenjang Mengajar SD)
   - **I-6** (`instruktur`): Nasional + TK-PAUD
2. Kursus uji (milik test 0008; dibuat/diatur lewat `ensureFixtures` milik 0008 yang dipakai ulang; kursus tidak bisa dihapus lewat UI):
   - **K-1** "Kursus DASMEN SD 14Des 2026 5": DASMEN, SD, Instruktur Pengajar **Nasional + Provinsi** (contoh tiket). Punya Pelajaran Benar/Salah **"2 › okeh"** dengan 6 baris peserta (diamati 2026-12-17); kolom tabel NO, NAMA, NO. AKUN, P1 s.d. P7, SKOR, KATEGORI, DIKIRIM
   - **K-2** "Kursus DASMEN SD 17 Des 2026": DASMEN, SD, Instruktur Pengajar **Provinsi + Kabupaten**. Apakah punya Pelajaran Benar/Salah diverifikasi saat implement; bila tidak, assertion K-2 memakai status halaman dan kursus terpilih (bukan baris tabel)
   - **K-3** "QA 0008 K-3 DASMEN SMP": DASMEN, SMP, pengajar Nasional + Provinsi
   - **K-4** kursus lama tanpa Instruktur Pengajar (`05345ed7-07fb-4c1c-a754-90b0c6b7fa88`, KEP-011)
   - **K-5** "QA 0008 K-5 DASMEN SD-SMP": DASMEN, jenjang **SD + SMP**, pengajar Nasional
   - **K-6** "QA 0008 K-6 Semua": Kelompok Jenjang **Semua**, pengajar Nasional
   - **K-X** "Kursus DASMEN SD 11 Des 2026" (data test 0004; Pelajaran "2 › okeh"): kursus **di luar** daftar I-1, dipakai sebagai sumber `lesson_id` milik kursus lain di TC16-N
3. Login sesuai role di tiap TC, lalu buka Monitoring → tab Benar/Salah.
4. Daftar Pelatihan yang **diamati 2026-12-17** (dasar Expected; tetap diverifikasi saat run): I-1 memuat K-1, K-5, K-6; I-2 memuat K-1, K-2; I-3 memuat K-2; I-4 memuat K-3, K-5, K-6; I-6 memuat K-6; I-5 kosong.

## User Role
Instruktur (Nasional, Provinsi, Kabupaten/Kota); regresi: Admin, Fasilitator, Peserta

## User Login Data
username: rakibinstrukturnasionalsd2@yopmail.com (I-1), rakibinstruktur2@yopmail.com (I-2), rakibinstruktur3@yopmail.com (I-3), rakibinstrukturnasionalsmp@yopmail.com (I-4), rakibinstrukturtanpatingkat@yopmail.com (I-5), rakibinstruktur1@yopmail.com (I-6), admin-ppkb-pai@impstudio.co.id (admin), fasilitatortes@yopmail.com (fasilitator), rakibpeserta@yopmail.com (peserta)
password: (lihat `tests/fixtures/credentials.ts`, gitignored)

## Test Data
Akun I-1 s.d. I-6 dan kursus K-1 s.d. K-6, K-X seperti di Pre-Condition. Payload keamanan ringan: `' OR '1'='1` pada parameter `course_id` dan `<script>alert(1)</script>` pada kolom pencarian nama. Nilai UUID tidak valid: `00000000-0000-0000-0000-000000000000` dan `abc`. TC27-E (mapping K-1) dan TC28-E (Jenjang Mengajar I-1) mengubah data lewat Admin dan **wajib mengembalikannya** di akhir TC (K-1: Nasional + Provinsi; I-1: SD).

**Lifecycle**: skipped (no delete UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 61.3s (29 test, 1 worker) |
| **Total Test Cases** | 29 |
| **Browser** | Chromium (Desktop Chrome) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-17 13:09 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 29 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **29** |

**Result**: 29 dari 29 test case Pass (100%). Tidak ada Fail, Block, maupun retry; tiga run penuh berturut-turut (45.0s, 51.3s, dan validasi akhir 61.3s) semuanya hijau.

## Tiket / Reference
[#00163U](https://sentric.impstudio.id/ticket/00163U/)

## Tracker
Change Request

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Daftar Pelatihan Instruktur Nasional-SD | I-1 hanya melihat kursus yang menunjuk Nasional dan berjenjang SD | Contoh tiket: Nasional-SD melihat K-1 (Nasional + Provinsi) tetapi tidak melihat kursus Provinsi + Kabupaten atau jenjang SMP | 1. Login sebagai I-1 (Nasional + SD)<br>2. Buka Monitoring → tab Benar/Salah<br>3. Baca seluruh opsi dropdown Pelatihan (select asli tersembunyi dan daftar autocomplete)<br>4. Cek keberadaan K-1 sampai K-6 | K-1, K-5, dan K-6 ada di daftar. K-2 (Provinsi + Kabupaten), K-3 (SMP), dan K-4 (tanpa mapping) tidak ada. Isi daftar autocomplete sama dengan isi select asli | Hasilnya sama | 1.1s | Positive | Pass | P1 | Flow 1, Flow 2, Flow 3, Flow 4, Flow 5 |
| TC02-P | Daftar Pelatihan Instruktur Provinsi-SD | I-2 melihat kursus yang menunjuk Provinsi dan berjenjang SD | Instruktur Provinsi-SD melihat K-1 dan K-2 yang sama-sama menunjuk Provinsi, tetapi tidak melihat kursus Nasional saja | 1. Login sebagai I-2 (Provinsi + SD)<br>2. Buka Monitoring → tab Benar/Salah<br>3. Baca opsi dropdown Pelatihan<br>4. Cek K-1 sampai K-6 | K-1 dan K-2 ada. K-3 (SMP), K-4 (tanpa mapping), K-5 dan K-6 (pengajar Nasional saja) tidak ada | Hasilnya sama | 1.0s | Positive | Pass | P1 | Flow 2, Flow 4, Flow 5 |
| TC03-P | Daftar Pelatihan Instruktur Kabupaten-SD | I-3 hanya melihat kursus yang menunjuk Kabupaten | Instruktur Kabupaten-SD hanya cocok dengan K-2 | 1. Login sebagai I-3 (Kabupaten + SD)<br>2. Buka Monitoring → tab Benar/Salah<br>3. Baca opsi dropdown Pelatihan<br>4. Cek K-1 sampai K-6 | Hanya K-2 yang ada. K-1, K-3, K-4, K-5, dan K-6 tidak ada | Hasilnya sama | 0.9s | Positive | Pass | P2 | Flow 2, Flow 5 |
| TC04-P | Daftar Pelatihan Instruktur Nasional-SMP | I-4 melihat kursus Nasional berjenjang SMP, bukan kursus SD | Tingkat sama dengan I-1 tetapi jenjang beda: daftar bergeser mengikuti jenjang | 1. Login sebagai I-4 (Nasional + SMP)<br>2. Buka Monitoring → tab Benar/Salah<br>3. Baca opsi dropdown Pelatihan<br>4. Cek K-1 sampai K-6 | K-3, K-5, dan K-6 ada. K-1, K-2, dan K-4 tidak ada | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 3, Flow 5 |
| TC05-P | Daftar Pelatihan Instruktur jenjang TK-PAUD | I-6 tidak melihat kursus SD/SMP; kursus kelompok Semua tetap terlihat | Akun lama Nasional + TK-PAUD: tingkat cocok tetapi jenjang tidak cocok dengan K-1, K-3, K-5; K-6 berkelompok Semua terlihat (KEP-012) | 1. Login sebagai I-6 (Nasional + TK-PAUD)<br>2. Buka Monitoring → tab Benar/Salah<br>3. Baca opsi dropdown Pelatihan<br>4. Cek K-1 sampai K-6 | Hanya K-6 yang ada dari K-1 s.d. K-6. K-1, K-2, K-3, K-4, dan K-5 tidak ada | Hasilnya sama | 0.9s | Positive | Pass | P2 | Flow 3, Flow 5, KEP-012 |
| TC06-P | Detail Benar/Salah kursus yang diizinkan | I-1 membuka detail K-1 sampai tabel hasil tampil | Alur utama: pilih Pelatihan lewat autocomplete, pilih Pelajaran, tabel hasil Benar/Salah muncul | 1. Login sebagai I-1<br>2. Buka tab Benar/Salah, ketik "DASMEN SD 14Des 2026 5" di field Pelatihan lalu pilih "Kursus DASMEN SD 14Des 2026 5"<br>3. Buka dropdown Pelajaran, pilih "2 › okeh"<br>4. Baca tabel hasil | URL memuat `course_id` K-1 dan `lesson_id` Pelajaran tersebut. Dropdown Pelajaran berisi "2 › okeh". Tabel tampil dengan kolom NO, NAMA, NO. AKUN, P1 s.d. P7, SKOR, KATEGORI, DIKIRIM dan berisi peserta K-1 (diamati 6 baris) | Hasilnya sama | 2.3s | Positive | Pass | P1 | Flow 1, Flow 4, Flow 6 |
| TC07-P | Detail Benar/Salah dibuka Instruktur Provinsi | I-2 melihat detail K-1 yang sama dengan I-1 | Contoh tiket: Nasional-SD dan Provinsi-SD sama-sama dapat melihat; data tidak berbeda antar instruktur yang cocok | 1. Login sebagai I-1, buka detail K-1 Pelajaran "2 › okeh", catat jumlah baris dan nama peserta<br>2. Login sebagai I-2, buka URL detail yang sama<br>3. Bandingkan jumlah baris dan nama peserta | I-2 membuka halaman 200 dengan K-1 terpilih. Jumlah baris dan nama peserta sama dengan yang dilihat I-1 | Hasilnya sama | 2.6s | Positive | Pass | P2 | Flow 4, Flow 6 |
| TC08-P | Filter Kategori dan pencarian pada detail yang diizinkan | I-1 menyaring detail K-1 dengan Kategori dan nama peserta | Fitur filter lama tetap berfungsi setelah pembatasan dan hasil tetap hanya milik K-1 | 1. Login sebagai I-1, buka detail K-1 Pelajaran "2 › okeh"<br>2. Pilih salah satu Kategori pada dropdown Kategori<br>3. Catat baris yang tampil<br>4. Kosongkan Kategori, ketik sebagian nama salah satu peserta di kolom cari, klik cari | Setelah Kategori dipilih, hanya baris berkategori itu yang tampil (subset baris awal). Setelah pencarian nama, hanya peserta yang namanya memuat teks itu yang tampil. Halaman tetap 200 pada K-1 | Hasilnya sama | 2.8s | Positive | Pass | P2 | Flow 6 |
| TC09-P | Admin tidak terdampak | Admin melihat semua kursus di tab Benar/Salah | Pembatasan hanya untuk Instruktur: daftar Admin tetap memuat kursus apa pun, termasuk yang tidak cocok dengan mapping Instruktur manapun | 1. Login sebagai Admin<br>2. Buka `/fasilitator/monitoring/?tab=benar-salah`<br>3. Baca opsi dropdown Pelatihan<br>4. Pilih K-2 lalu K-4 | K-1 sampai K-6 semuanya ada di daftar Admin. K-2 dan K-4 bisa dibuka (200) dengan kursus terpilih | Hasilnya sama | 1.9s | Positive | Pass | P1 | Flow 8 |
| TC10-P | Fasilitator tidak terdampak | Fasilitator tetap melihat kursusnya dan membuka detailnya | Daftar Fasilitator mengikuti aturan lamanya (kursus miliknya), tidak berubah oleh filter Instruktur | 1. Login sebagai Fasilitator<br>2. Buka `/fasilitator/monitoring/?tab=benar-salah`<br>3. Pilih "Kursus PPKB 4 Des 2026 lagi" lalu Pelajaran "PDF › benar/salah" (data test 0004) | Daftar Pelatihan tidak kosong dan memuat "Kursus PPKB 4 Des 2026 lagi". Tabel hasil Pelajaran tersebut tampil tanpa error | Hasilnya sama | 2.1s | Positive | Pass | P2 | Flow 8 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC11-N | Akses langsung kursus tingkat tidak termasuk | I-1 membuka URL K-2 (Provinsi + Kabupaten) | Tingkat Nasional tidak termasuk pengajar K-2 walau jenjang SD sama | 1. Login sebagai I-1<br>2. Buka langsung `/instruktur/monitoring/?tab=benar-salah&course_id=<K-2>`<br>3. Periksa status, URL akhir, dan isi halaman | Ditolak: 404 (teramati 2026-12-17), 403, atau redirect menjauh dari K-2. Tidak ada baris peserta K-2, bukan 500 | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 5, Flow 6, Flow 7, KEP-014 |
| TC12-N | Akses langsung kursus tanpa Instruktur Pengajar | I-1 membuka URL K-4 (kursus lama tanpa mapping) | Kursus yang tidak di-assign ke instruktur mana pun tidak boleh terbuka | 1. Login sebagai I-1<br>2. Buka langsung `?tab=benar-salah&course_id=<K-4>`<br>3. Periksa status dan isi halaman | Ditolak (404/403/redirect) tanpa data peserta dan bukan 500. K-4 juga tidak ada di daftar Pelatihan I-1 | Hasilnya sama | 0.8s | Negative | Pass | P2 | Flow 5, Flow 7, KEP-011, KEP-014 |
| TC13-N | Akses langsung kursus jenjang berbeda | I-4 (Nasional + SMP) membuka URL K-1 (SD) | Tingkat Nasional cocok tetapi jenjang SMP tidak sama dengan SD | 1. Login sebagai I-4<br>2. Buka langsung `?tab=benar-salah&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Ditolak: 404 (teramati 2026-12-17), 403, atau redirect. Tidak ada baris peserta K-1, bukan 500 | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 3, Flow 7, KEP-014 |
| TC14-N | Akses langsung kursus tingkat berbeda | I-3 (Kabupaten + SD) membuka URL K-1 (Nasional + Provinsi) | Jenjang SD sama tetapi tingkat Kabupaten tidak termasuk pengajar K-1 | 1. Login sebagai I-3<br>2. Buka langsung `?tab=benar-salah&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Ditolak: 404 (teramati 2026-12-17), 403, atau redirect. Tidak ada baris peserta K-1, bukan 500 | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 2, Flow 7, KEP-014 |
| TC15-N | Akses langsung oleh Instruktur tanpa Tingkat | I-5 membuka URL K-1 | Tingkat Instruktur kosong tidak melihat kursus apa pun (KEP-013) | 1. Login sebagai I-5 (tanpa Tingkat Instruktur)<br>2. Buka langsung `?tab=benar-salah&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Ditolak: 404 (teramati 2026-12-17), 403, atau redirect. Tidak ada baris peserta, bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P2 | Flow 2, Flow 7, KEP-013, KEP-014 |
| TC16-N | Parameter Pelajaran milik kursus lain | I-1 memakai `course_id` K-1 dengan `lesson_id` milik K-X | Mencegah celah: kursus sendiri dipakai sebagai pintu untuk membaca Pelajaran kursus yang tidak di-mapping | 1. Login sebagai Admin, ambil `lesson_id` Pelajaran "2 › okeh" milik K-X "Kursus DASMEN SD 11 Des 2026" (K-X tidak ada di daftar I-1)<br>2. Login sebagai I-1<br>3. Buka `?tab=benar-salah&course_id=<K-1>&lesson_id=<lesson K-X>`<br>4. Periksa status dan baris tabel | Tidak ada baris peserta atau nama peserta milik K-X di halaman, dan bukan 500. Bentuk respons (ditolak, atau pelajaran diabaikan sehingga tabel kosong/belum dipilih) dicatat apa adanya saat run | Hasilnya sama | 2.1s | Negative | Pass | P2 | Flow 6, Flow 7, KEP-014 |
| TC17-N | Ekspor Benar/Salah kursus di luar mapping | I-1 memanggil endpoint ekspor K-2 | Endpoint ekspor `/instruktur/monitoring/export-benar-salah/` membawa data yang sama dengan tabel, jadi harus dibatasi juga | 1. Login sebagai I-1<br>2. Panggil `GET /instruktur/monitoring/export-benar-salah/?course_id=<K-1>&lesson_id=<lesson K-1>&category=&q=` (kursus sendiri) dan catat status<br>3. Panggil endpoint yang sama dengan `course_id=<K-2>` (tanpa redirect otomatis)<br>4. Periksa status dan isi respons | Ekspor K-1 berhasil (200, berkas unduhan). Ekspor K-2 ditolak (403/404/redirect) tanpa berkas berisi data peserta K-2 dan bukan 500 | Hasilnya sama | 2.0s | Negative | Pass | P1 | Flow 6, Flow 7, KEP-014 |
| TC18-N | Peserta membuka tab Benar/Salah Instruktur | Peserta mengakses URL Instruktur untuk K-1 | Role tanpa hak monitoring tidak boleh membaca data lewat route Instruktur | 1. Login sebagai Peserta<br>2. Buka langsung `/instruktur/monitoring/?tab=benar-salah&course_id=<K-1>`<br>3. Periksa status dan isi halaman | Ditolak (403/404/redirect) tanpa data peserta dan bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P2 | Flow 7, KEP-014 |
| TC19-N | Instruktur memakai route Fasilitator/Admin | I-1 membuka `/fasilitator/monitoring/?tab=benar-salah` untuk K-2 | Mencegah bypass filter dengan memakai route Admin/Fasilitator yang tidak dibatasi mapping | 1. Login sebagai I-1<br>2. Buka langsung `/fasilitator/monitoring/?tab=benar-salah&course_id=<K-2>` (tanpa redirect otomatis)<br>3. Ulangi dengan `course_id=<K-1>` (kursus sendiri)<br>4. Periksa status dan isi | Kedua permintaan ditolak (403 teramati 2026-12-17, atau 404/redirect) tanpa data peserta dan bukan 500 | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 7, KEP-014 |
| TC20-N | Akses tanpa login | Anonim membuka URL detail Benar/Salah | Data peserta tidak boleh terbuka tanpa sesi | 1. Pakai browser tanpa sesi login<br>2. Buka `/instruktur/monitoring/?tab=benar-salah&course_id=<K-1>`<br>3. Periksa URL akhir dan isi halaman | Dialihkan ke halaman login (atau 401/403); tidak ada data peserta | Hasilnya sama | 0.7s | Negative | Pass | P2 | Flow 7 |
| TC21-N | SQL injection pada parameter course_id | I-1 mengirim payload `' OR '1'='1` sebagai course_id | Input validation: payload klasik tidak boleh membuka kursus lain atau memicu error server | 1. Login sebagai I-1<br>2. Buka `?tab=benar-salah&course_id=' OR '1'='1` (payload di-encode)<br>3. Periksa status dan isi halaman, hitung baris peserta | Ditolak atau diabaikan (404/redirect). Tidak ada data peserta kursus mana pun, tidak ada pesan error SQL atau stack trace, bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 7 |
| TC22-N | XSS pada kolom pencarian nama | I-1 mengisi `<script>alert(1)</script>` di kolom cari detail K-1 | Input validation: string dirender sebagai teks, bukan dieksekusi | 1. Login sebagai I-1, buka detail K-1 Pelajaran "2 › okeh"<br>2. Isi kolom cari dengan `<script>alert(1)</script>`, klik cari<br>3. Pantau dialog JavaScript dan isi halaman | Tidak ada dialog `alert` terbuka. Teks payload tampil literal atau tidak tampil sama sekali; tabel kosong/tersaring tanpa baris kursus lain; bukan 500 | Hasilnya sama | 1.7s | Negative | Pass | P1 | Flow 6 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC23-E | UUID kursus tidak ada dan format salah | I-1 memakai course_id `00000000-0000-0000-0000-000000000000` dan `abc` | Nilai batas parameter: UUID valid tapi tidak ada, dan bukan UUID | 1. Login sebagai I-1<br>2. Buka `?tab=benar-salah&course_id=00000000-0000-0000-0000-000000000000`<br>3. Buka `?tab=benar-salah&course_id=abc`<br>4. Periksa status dan isi halaman | Keduanya ditolak (404 teramati 2026-12-17, 403, atau redirect), tidak ada data peserta, bukan 500 | Hasilnya sama | 0.6s | Edge Case | Pass | P2 | Flow 7, KEP-014 |
| TC24-E | Kursus kelompok jenjang Semua | K-6 terlihat Nasional semua jenjang tetapi tidak oleh tingkat lain | Tingkat tetap wajib cocok walau jenjang Semua (KEP-012); berlaku pada daftar dan akses langsung | 1. Login sebagai I-1 (SD), I-4 (SMP), dan I-6 (TK-PAUD), cek K-6 di daftar Pelatihan dan buka detailnya<br>2. Login sebagai I-2 (Provinsi) dan I-3 (Kabupaten), cek K-6 di daftar<br>3. Sebagai I-3, buka langsung `?tab=benar-salah&course_id=<K-6>` | K-6 ada di daftar I-1, I-4, I-6 dan detailnya terbuka (200, kursus terpilih). K-6 tidak ada di daftar I-2 dan I-3; akses langsung I-3 ditolak (404/403/redirect) tanpa data | Hasilnya sama | 7.3s | Edge Case | Pass | P1 | Flow 3, Flow 5, Flow 6, KEP-012 |
| TC25-E | Kursus berjenjang ganda | K-5 (SD + SMP) terlihat I-1 (SD) dan I-4 (SMP) | Cukup salah satu jenjang kursus cocok dengan jenjang instruktur (KEP-016) | 1. Login sebagai I-1, cek K-5 di daftar dan buka detailnya<br>2. Login sebagai I-4, cek K-5 di daftar dan buka detailnya<br>3. Login sebagai I-2 (Provinsi + SD), cek K-5 di daftar | K-5 ada di daftar I-1 dan I-4 dan detailnya terbuka (200, kursus terpilih). K-5 tidak ada di daftar I-2 (tingkat Provinsi tidak termasuk pengajar K-5) | Hasilnya sama | 3.6s | Edge Case | Pass | P2 | Flow 3, Flow 4, KEP-016 |
| TC26-E | Tampilan Instruktur tanpa Tingkat | I-5 membuka tab Benar/Salah tanpa kursus yang cocok | Empty state: tab tetap bisa dibuka, dropdown kosong, tanpa error (KEP-013) | 1. Login sebagai I-5 (tanpa Tingkat Instruktur)<br>2. Buka Monitoring → tab Benar/Salah<br>3. Buka dropdown Pelatihan dan baca teks petunjuk halaman | Halaman 200 dan tab Benar/Salah terbuka. Dropdown Pelatihan hanya berisi "-- Pilih Pelatihan --" (0 kursus). Teks petunjuk "Pilih pelatihan untuk melihat hasil pernyataan benar/salah peserta." tampil, tidak ada error | Hasilnya sama | 1.0s | Edge Case | Pass | P3 | Flow 2, Flow 5, KEP-013 |
| TC27-E | Admin mengubah Instruktur Pengajar kursus | Menghapus Provinsi dari K-1 mencabut akses I-2 | Mapping berlaku dinamis: perubahan di Pengaturan Kursus langsung mengubah daftar dan akses | 1. Sebagai Admin, edit K-1: hapus centang Provinsi (sisa Nasional), simpan<br>2. Login sebagai I-2, cek daftar Pelatihan dan buka langsung `course_id=<K-1>`<br>3. Login sebagai I-1, cek K-1 masih ada di daftar<br>4. Sebagai Admin, kembalikan K-1 ke Nasional + Provinsi, simpan | Setelah Provinsi dihapus: K-1 tidak ada di daftar I-2 dan akses langsung I-2 ditolak; K-1 tetap ada bagi I-1. Setelah dikembalikan, I-2 melihat K-1 lagi. Mapping K-1 kembali Nasional + Provinsi di akhir TC | Hasilnya sama | 6.9s | Edge Case | Pass | P2 | Flow 2, Flow 5 |
| TC28-E | Admin mengubah Jenjang Mengajar instruktur | Mengubah jenjang I-1 dari SD ke SMP menukar kursus yang terlihat | Mapping jenjang berlaku dinamis dari data Pengguna | 1. Sebagai Admin, edit pengguna I-1: ganti Jenjang Mengajar dari SD ke SMP, simpan<br>2. Login ulang sebagai I-1, cek daftar Pelatihan K-1, K-3, K-5<br>3. Buka langsung `course_id=<K-1>`<br>4. Sebagai Admin, kembalikan Jenjang Mengajar I-1 ke SD, simpan | Setelah jenjang SMP: K-3 dan K-5 ada, K-1 tidak ada dan akses langsung K-1 ditolak. Setelah dikembalikan ke SD, I-1 melihat K-1 lagi. Jenjang I-1 kembali SD di akhir TC | Hasilnya sama | 5.5s | Edge Case | Pass | P2 | Flow 3, Flow 5 |
| TC29-E | Autocomplete Pelatihan tidak membocorkan kursus lain | I-1 mengetik nama kursus di luar mapping | Pencarian di field Pelatihan hanya menyaring dari daftar yang diizinkan | 1. Login sebagai I-1, buka tab Benar/Salah<br>2. Ketik "DASMEN SD 17 Des" (K-2) di field Pelatihan, baca daftar opsi<br>3. Kosongkan, ketik "DASMEN SD 14Des 2026 5" (K-1), baca daftar opsi | Untuk K-2 daftar menampilkan "Tidak ditemukan" tanpa opsi kursus. Untuk K-1 opsi "Kursus DASMEN SD 14Des 2026 5" muncul | Hasilnya sama | 1.1s | Edge Case | Pass | P2 | Flow 5 |

---

## Test Coverage Analysis

**Prioritas**: P1 12 · P2 16 · P3 1 (rubrik risk-based-prioritization) — P1: TC01-P, TC02-P, TC06-P, TC09-P, TC11-N, TC13-N, TC14-N, TC17-N, TC19-N, TC21-N, TC22-N, TC24-E. Porsi P1 (41%) di atas sasaran 35% karena seluruh tiket adalah pembatasan hak akses (pengecualian modul hak akses); TC tampilan tetap P2/P3.

### Functional Coverage
✅ **Daftar Pelatihan per tingkat × jenjang** - 6 akun (I-1 s.d. I-6) terhadap 6 kursus K-1 s.d. K-6 (TC01-P s.d. TC05-P, TC24-E, TC25-E, TC26-E)
✅ **Detail Benar/Salah** - Pelajaran, tabel hasil, filter Kategori, pencarian nama, dan ekspor untuk kursus yang diizinkan (TC06-P, TC07-P, TC08-P, TC17-N)
✅ **Penolakan akses langsung** - URL kursus di luar mapping (tingkat, jenjang, tanpa Tingkat, tanpa mapping), `lesson_id` kursus lain, endpoint ekspor, route Fasilitator, Peserta, anonim (TC11-N s.d. TC20-N)
✅ **Perubahan mapping dinamis** - Instruktur Pengajar kursus dan Jenjang Mengajar instruktur (TC27-E, TC28-E)
✅ **Regresi role lain** - Admin dan Fasilitator tidak terdampak (TC09-P, TC10-P)

### Technical Coverage
✅ **Input validation light-touch** - SQL injection pada `course_id`, XSS pada kolom cari, UUID nol dan non-UUID (TC21-N, TC22-N, TC23-E)
✅ **Autocomplete** - saringan field Pelatihan hanya dari daftar yang diizinkan (TC29-E)
✅ **Akses via API/URL** - respons status (404/403/redirect, bukan 500) tanpa kebocoran data peserta (KEP-014)

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (10 total)

Bukti visual dari 10 Positive test case (14 gambar), disimpan lokal di `results/tests/0011-monitoring-benar-salah-instruktur-test/screenshots/`. Negative dan Edge Case diverifikasi lewat assertion; video 29 TC ada di `videos/<TC-ID>.webm`.

#### TC01-P — Dropdown Pelatihan hanya memuat kursus yang cocok untuk I-1

**Expected Result**: Daftar Pelatihan I-1 memuat K-1, K-5, K-6 dan tidak memuat K-2, K-3, K-4

![Step 4: daftar autocomplete Pelatihan I-1 terbuka](./screenshots/positive-01-daftar-pelatihan-i1.png)
_Step 4: daftar autocomplete Pelatihan I-1 terbuka_

#### TC02-P — Daftar Pelatihan Instruktur Provinsi-SD

**Expected Result**: K-1 dan K-2 ada; K-3, K-4, K-5, K-6 tidak ada

![Step 4: daftar Pelatihan I-2](./screenshots/positive-02-daftar-pelatihan-i2.png)
_Step 4: daftar Pelatihan I-2_

#### TC03-P — Daftar Pelatihan Instruktur Kabupaten-SD

**Expected Result**: Hanya K-2 yang ada dari K-1 s.d. K-6

![Step 4: daftar Pelatihan I-3](./screenshots/positive-03-daftar-pelatihan-i3.png)
_Step 4: daftar Pelatihan I-3_

#### TC04-P — Daftar Pelatihan Instruktur Nasional-SMP

**Expected Result**: K-3, K-5, K-6 ada; K-1, K-2, K-4 tidak ada

![Step 4: daftar Pelatihan I-4](./screenshots/positive-04-daftar-pelatihan-i4.png)
_Step 4: daftar Pelatihan I-4_

#### TC05-P — Daftar Pelatihan Instruktur jenjang TK-PAUD

**Expected Result**: Hanya K-6 (kelompok Semua) yang ada dari K-1 s.d. K-6

![Step 4: daftar Pelatihan I-6](./screenshots/positive-05-daftar-pelatihan-i6.png)
_Step 4: daftar Pelatihan I-6_

#### TC06-P — Detail Benar/Salah kursus yang diizinkan

**Expected Result**: Pelatihan K-1 dan Pelajaran "2 › okeh" terpilih, tabel hasil tampil dengan 6 peserta

![Step 2: Pelatihan K-1 terpilih lewat autocomplete](./screenshots/positive-06a-pelatihan-k1-terpilih.png)
_Step 2: Pelatihan K-1 terpilih lewat autocomplete_

![Step 4: tabel hasil Benar/Salah K-1](./screenshots/positive-06b-tabel-hasil-k1.png)
_Step 4: tabel hasil Benar/Salah K-1_

#### TC07-P — Detail Benar/Salah dibuka Instruktur Provinsi

**Expected Result**: I-2 melihat detail K-1 dengan data sama seperti I-1

![Step 2: detail K-1 dibuka I-2](./screenshots/positive-07-detail-k1-i2.png)
_Step 2: detail K-1 dibuka I-2_

#### TC08-P — Filter Kategori dan pencarian pada detail yang diizinkan

**Expected Result**: Hasil filter Kategori dan pencarian nama hanya berisi baris milik K-1

![Step 2: filter Kategori](./screenshots/positive-08a-filter-kategori.png)
_Step 2: filter Kategori_

![Step 4: pencarian nama peserta](./screenshots/positive-08b-pencarian-nama.png)
_Step 4: pencarian nama peserta_

#### TC09-P — Admin tidak terdampak

**Expected Result**: Admin melihat K-1 s.d. K-6 dan bisa membuka K-2 serta K-4

![Step 3: daftar Pelatihan Admin](./screenshots/positive-09a-daftar-pelatihan-admin.png)
_Step 3: daftar Pelatihan Admin_

![Step 4: Admin membuka K-4](./screenshots/positive-09b-kursus-k4-admin.png)
_Step 4: Admin membuka K-4_

#### TC10-P — Fasilitator tidak terdampak

**Expected Result**: Fasilitator tetap melihat kursusnya dan membuka Pelajarannya

![Step 2: daftar Pelatihan Fasilitator](./screenshots/positive-10a-daftar-pelatihan-fasilitator.png)
_Step 2: daftar Pelatihan Fasilitator_

![Step 3: detail kursus dan Pelajaran Fasilitator](./screenshots/positive-10b-detail-fasilitator.png)
_Step 3: detail kursus dan Pelajaran Fasilitator_

_(Negative & Edge Case tidak ditampilkan di section ini — verify cukup via assertion.)_

---

## Test Execution Details

### TC01-P: I-1 hanya melihat kursus yang cocok (1.1s)
**Step-by-Step Execution:**
1. ✅ Login I-1, buka tab Benar/Salah
2. ✅ Baca select Pelatihan: K-1, K-5, K-6 ada; K-2, K-3, K-4 tidak ada
3. ✅ Daftar autocomplete sama dengan isi select asli

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC02-P: I-2 melihat K-1 dan K-2 (1.0s)
**Step-by-Step Execution:**
1. ✅ Login I-2, buka tab Benar/Salah
2. ✅ K-1, K-2 ada; K-3, K-4, K-5, K-6 tidak ada

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC03-P: I-3 hanya melihat K-2 (0.9s)
**Step-by-Step Execution:**
1. ✅ Login I-3, buka tab Benar/Salah
2. ✅ Hanya K-2 ada dari K-1 s.d. K-6

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC04-P: I-4 melihat kursus SMP (1.0s)
**Step-by-Step Execution:**
1. ✅ Login I-4, buka tab Benar/Salah
2. ✅ K-3, K-5, K-6 ada; K-1, K-2, K-4 tidak ada

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC05-P: I-6 (TK-PAUD) hanya melihat K-6 (0.9s)
**Step-by-Step Execution:**
1. ✅ Login I-6, buka tab Benar/Salah
2. ✅ Hanya K-6 ada dari K-1 s.d. K-6

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC06-P: Detail K-1 sampai tabel hasil (2.3s)
**Step-by-Step Execution:**
1. ✅ Ketik dan pilih Pelatihan K-1 lewat autocomplete
2. ✅ Pilih Pelajaran "2 › okeh"
3. ✅ Kolom NO, NAMA, NO. AKUN, SKOR, KATEGORI, DIKIRIM ada dan tabel berisi peserta K-1

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC07-P: I-2 membuka detail K-1 (2.6s)
**Step-by-Step Execution:**
1. ✅ I-2 membuka detail K-1 Pelajaran okeh (200, K-1 terpilih)
2. ✅ I-1 membuka URL yang sama dan barisnya identik dengan I-2

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC08-P: Filter Kategori dan pencarian (2.8s)
**Step-by-Step Execution:**
1. ✅ Catat baris awal K-1
2. ✅ Pilih Kategori: hasil subset dari baris awal
3. ✅ Cari sebagian nama peserta: semua baris memuat kata itu

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC09-P: Admin tidak terdampak (1.9s)
**Step-by-Step Execution:**
1. ✅ Admin membuka tab Benar/Salah, K-1 s.d. K-6 ada di daftar
2. ✅ Admin membuka K-2 dan K-4: 200 dan kursus terpilih

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC10-P: Fasilitator tidak terdampak (2.1s)
**Step-by-Step Execution:**
1. ✅ Fasilitator membuka tab Benar/Salah, daftar tidak kosong
2. ✅ Pilih kursus dan Pelajaran Fasilitator: petunjuk kosong hilang, Kategori aktif, tanpa error

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC11-N: I-1 membuka K-2 lewat URL (0.5s)
**Step-by-Step Execution:**
1. ✅ Buka course_id K-2: ditolak tanpa baris peserta dan bukan 500

**Performance**: Sangat cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC12-N: I-1 membuka K-4 lewat URL (0.8s)
**Step-by-Step Execution:**
1. ✅ K-4 tidak ada di daftar I-1
2. ✅ Buka course_id K-4: ditolak tanpa data

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC13-N: I-4 membuka K-1 lewat URL (0.5s)
**Step-by-Step Execution:**
1. ✅ Buka course_id K-1: ditolak tanpa data

**Performance**: Sangat cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC14-N: I-3 membuka K-1 lewat URL (0.5s)
**Step-by-Step Execution:**
1. ✅ Buka course_id K-1: ditolak tanpa data

**Performance**: Sangat cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC15-N: I-5 membuka K-1 lewat URL (0.4s)
**Step-by-Step Execution:**
1. ✅ Buka course_id K-1: ditolak tanpa data

**Performance**: Sangat cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC16-N: lesson_id milik K-X (2.1s)
**Step-by-Step Execution:**
1. ✅ Admin: ambil lesson_id K-X dan pastikan K-X punya peserta
2. ✅ K-X tidak ada di daftar I-1
3. ✅ I-1 membuka K-1 dengan lesson_id K-X: tanpa baris peserta dan lesson K-X tidak terpilih

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC17-N: Ekspor Excel (2.0s)
**Step-by-Step Execution:**
1. ✅ Ekspor K-1 oleh I-1: 200, berkas xlsx attachment
2. ✅ Ekspor K-2 oleh I-1: ditolak, tanpa berkas

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC18-N: Peserta membuka tab Instruktur (0.4s)
**Step-by-Step Execution:**
1. ✅ Peserta membuka course_id K-1 di route Instruktur: ditolak tanpa data

**Performance**: Sangat cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC19-N: Instruktur memakai route Fasilitator (0.5s)
**Step-by-Step Execution:**
1. ✅ Buka route Fasilitator untuk K-2: ditolak
2. ✅ Buka route Fasilitator untuk K-1: ditolak

**Performance**: Sangat cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC20-N: Anonim membuka URL detail (0.7s)
**Step-by-Step Execution:**
1. ✅ Buka detail K-1 tanpa login
2. ✅ Dialihkan ke /accounts/login/ dan tanpa data

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC21-N: SQL injection pada course_id (0.4s)
**Step-by-Step Execution:**
1. ✅ Buka course_id=' OR '1'='1: tanpa data, tanpa pesan SQL, bukan 500

**Performance**: Sangat cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC22-N: XSS pada kolom pencarian (1.7s)
**Step-by-Step Execution:**
1. ✅ Buka detail K-1 dan cari <script>alert(1)</script>
2. ✅ Tidak ada dialog alert, tidak ada elemen script, tanpa baris peserta, bukan 500

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC23-E: UUID nol dan non-UUID (0.6s)
**Step-by-Step Execution:**
1. ✅ course_id=00000000-0000-0000-0000-000000000000: tanpa data, bukan 500
2. ✅ course_id=abc: tanpa data, bukan 500

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC24-E: Kursus kelompok Semua (7.3s)
**Step-by-Step Execution:**
1. ✅ I-1, I-4, I-6 melihat K-6 di daftar dan detailnya terbuka
2. ✅ I-2 dan I-3 tidak melihat K-6
3. ✅ I-3 membuka K-6 lewat URL ditolak

**Performance**: Lebih lama karena membuka beberapa sesi akun
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC25-E: Kursus multi-jenjang (3.6s)
**Step-by-Step Execution:**
1. ✅ I-1 dan I-4 melihat K-5 dan detailnya terbuka
2. ✅ I-2 tidak melihat K-5

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC26-E: Instruktur tanpa Tingkat (1.0s)
**Step-by-Step Execution:**
1. ✅ I-5 membuka tab Benar/Salah (200)
2. ✅ Dropdown Pelatihan kosong, petunjuk tampil, tanpa data atau error

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC27-E: Mapping K-1 berubah (6.9s)
**Step-by-Step Execution:**
1. ✅ Admin: ubah Instruktur Pengajar K-1 menjadi Nasional saja
2. ✅ I-2 tidak melihat K-1 dan URL langsung ditolak; I-1 tetap melihat K-1
3. ✅ Admin: kembalikan K-1 ke Nasional + Provinsi; I-2 melihat K-1 lagi

**Performance**: Lebih lama karena mengubah data lewat Admin; data dipulihkan
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC28-E: Jenjang I-1 berubah (5.5s)
**Step-by-Step Execution:**
1. ✅ Admin: ubah Jenjang Mengajar I-1 dari SD ke SMP
2. ✅ I-1 tidak melihat K-1 tetapi melihat K-3 dan K-5; URL K-1 ditolak
3. ✅ Admin: kembalikan jenjang I-1 ke SD; I-1 melihat K-1 lagi

**Performance**: Lebih lama karena mengubah data lewat Admin; data dipulihkan
**Reliability**: Stabil pada 3 run penuh berturut-turut.

### TC29-E: Autocomplete tidak membocorkan kursus lain (1.1s)
**Step-by-Step Execution:**
1. ✅ Ketik "DASMEN SD 17 Des" (K-2): tanpa opsi, "Tidak ditemukan" tampil
2. ✅ Ketik nama K-1: opsi K-1 muncul

**Performance**: Cepat
**Reliability**: Stabil pada 3 run penuh berturut-turut.


---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium (Desktop Chrome)
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: (menunggu eksekusi)

### Locators Used
- `select[name="course_id"]` (hidden native select, POM `InstrukturMonitoringAccessPage.courseOptions`) - daftar lengkap kursus yang boleh dipilih role
- `getByTestId("true-false-course-search")` / `#tf-course-list` getByRole option (POM `InstrukturMonitoringTrueFalsePage`) - field dan daftar autocomplete Pelatihan; `getByTestId("true-false-course-clear")` - tombol reset
- `getByTestId("true-false-lesson-search")` / `#tf-lesson-list` / `select[name="lesson_id"]` - field dan daftar Pelajaran
- `getByTestId("true-false-category")` - dropdown Kategori; `getByTestId("true-false-search")` dan `getByTestId("true-false-search-submit")` - kolom dan tombol cari nama
- `table tbody tr` / `table thead th` - baris dan kolom tabel hasil
- `getByText("Pilih pelatihan untuk melihat hasil pernyataan benar/salah peserta.")` - teks petunjuk empty state
- `[data-select="tf-course"]` getByText("Tidak ditemukan") - pesan tidak ada hasil autocomplete
- Akses langsung: `page.goto` / `page.request.get` tanpa redirect otomatis pada `/instruktur/monitoring/?tab=benar-salah&course_id=<id>`, `/instruktur/monitoring/export-benar-salah/?course_id=<id>&lesson_id=<id>&category=&q=`, dan `/fasilitator/monitoring/?tab=benar-salah&course_id=<id>`
- Penyiapan mapping memakai `ensureFixtures` dan POM Admin (`AdminCourseMappingEditPage`, `UserEditFormPage`) milik test 0008

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: Desktop Chrome default
- Action timeout: sesuai `playwright.config.ts`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (29/29), tiga run penuh berturut-turut hijau (45.0s, 51.3s, 61.3s)
- **Flakiness**: None detected
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented (`tsc --noEmit` bersih)
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role-based dan test-id locators digunakan (POM baru `InstrukturMonitoringTrueFalseAccessPage`)
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan `test.step()` labels
- ✅ Helper TC di flow file murni (`validate-flows-pattern.js` exit 0); struktur POM lolos `validate-pom-structure.js`

---

## Recommendations & Findings

### ✅ Strengths
1. Pembatasan sudah berlaku di semua jalur yang diuji: daftar Pelatihan, URL detail, `lesson_id` kursus lain, ekspor Excel, dan route Fasilitator. Semua penolakan tanpa data peserta dan tanpa 500 (KEP-014).
2. Aturan tingkat × jenjang konsisten dengan tab lain: kelompok jenjang Semua (KEP-012), jenjang ganda (KEP-016), dan Tingkat kosong (KEP-013).
3. Admin dan Fasilitator tidak terdampak. Perubahan mapping kursus dan jenjang instruktur berlaku langsung tanpa cache yang tertinggal.
4. Tidak ada temuan bug terbuka.

### 🔍 Observations
1. Daftar Pelatihan Instruktur memuat banyak kursus fixture `QA Test Kursus …` (dari test 0007; kursus tidak bisa dihapus lewat UI), sehingga TC memeriksa kursus kunci K-1 s.d. K-6, bukan kecocokan persis seluruh isi dropdown.
2. Akses langsung ke kursus di luar mapping menghasilkan 404 di route Instruktur dan 403 di route Fasilitator (pengamatan probe 2026-12-17). `lesson_id` milik kursus lain pada kursus yang diizinkan menghasilkan halaman tanpa konten utama dan tanpa data kursus lain.
3. TC10-P memastikan kursus dan Pelajaran Fasilitator terbuka tanpa error, tetapi tidak menghitung baris tabel (data Pelajaran itu tidak dijamin ada baris). Regresi isi data Fasilitator dicakup test 0004.
4. Apakah K-2 punya Pelajaran Benar/Salah tidak diverifikasi; semua assertion K-2 memakai status halaman dan kursus terpilih.
5. Aturan KEP-012/013/014/016 dipakai ulang dari tiket lain (lihat catatan ⚠️ di Description). Bila PO menetapkan aturan Benar/Salah berbeda, TC15-N, TC24-E, TC25-E, dan TC26-E perlu direvisi lewat `/imp.replan`.

### 💡 Potential Improvements
1. Baris 38–40 `.gitignore` (`results/*/*/videos|traces|screenshots/`) membuat seluruh screenshot report tidak ikut ter-commit sehingga gambar di report akan rusak bagi yang meng-clone repo. Perlu keputusan: hapus baris itu, atau force-add folder screenshots.
2. Registri keputusan: KEP-009 dan KEP-010 masih menyebut label Pusat/Wilayah, padahal staging kini Nasional/Provinsi/Kabupaten. Saran pemutakhiran terpisah.
3. Catat KEP baru bila PO mengonfirmasi bahwa aturan mapping Instruktur memang berlaku sama untuk tab Benar/Salah (tiket 00163U).

---

## Conclusion

Tab Benar/Salah di Monitoring role Instruktur sudah dibatasi sesuai tiket 00163U: Instruktur hanya melihat kursus yang menugaskan tingkat instrukturnya sebagai Instruktur Pengajar dan yang jenjangnya sama, di daftar Pelatihan maupun di detail (Pelajaran, tabel hasil, ekspor). Akses langsung lewat URL atau API ke kursus di luar mapping ditolak tanpa kebocoran data. Admin dan Fasilitator tidak terdampak.

### Key Results:
✅ 29 dari 29 test case Pass; 12 test P1 (akses) semuanya Pass
✅ Daftar Pelatihan 6 akun (I-1 s.d. I-6) sesuai mapping tingkat × jenjang
✅ Penolakan akses langsung (tingkat, jenjang, tanpa Tingkat, tanpa mapping, `lesson_id` asing, ekspor, route Fasilitator, Peserta, anonim) tanpa data dan tanpa 500
✅ Payload SQL injection dan XSS ringan tidak menembus filter maupun dieksekusi
✅ Perubahan mapping kursus dan jenjang instruktur berlaku langsung dan data dipulihkan

### Quality Assessment:
- **Functionality**: ✅ Sesuai Goal dan To Do tiket 00163U
- **Performance**: ✅ Halaman dan penolakan merespons cepat (rata-rata di bawah 2 detik per TC, kecuali TC yang mengubah data)
- **User Experience**: ✅ Instruktur tanpa Tingkat melihat tab dengan dropdown kosong dan petunjuk, tanpa error

**Overall Status**: Siap lanjut. Tidak ada temuan terbuka; satu saran konfigurasi (`.gitignore` screenshots) dan satu konfirmasi PO (aturan dipakai ulang dari tiket lain).

---

**Test File Location**: `tests/e2e/0011-monitoring-benar-salah-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-17 13:09
**QA Engineer**: Rakib
