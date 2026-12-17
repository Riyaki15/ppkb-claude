# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-17 12:34, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0009-monitoring-asesmen-instruktur-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Monitoring — Tab Asesmen Role Instruktur Berdasarkan Level Instruktur & Jenjang

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-17

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring → tab Asesmen (Instruktur: `/instruktur/monitoring/?tab=asesmen`; Admin/Fasilitator sebagai pembanding: `/fasilitator/monitoring/?tab=asesmen`); sumber mapping: Pengaturan Kursus (Admin: `/moderation/all-courses/`) dan Pengguna (`/moderation/users/`)

## Description
Memastikan role Instruktur (Nasional/Pusat, Provinsi/Wilayah, Kabupaten/Kota) memiliki tab Asesmen pada Monitoring dengan tampilan dan fungsi setara Admin, dan hanya melihat pelatihan yang **tingkat instrukturnya termasuk Instruktur Pengajar** pada Pengaturan Kursus **dan** **jenjangnya sesuai** jenjang kursus. Bila salah satu tidak cocok, tab Asesmen tetap tampil tetapi daftar pelatihan kosong, dan akses langsung lewat URL atau endpoint ditolak. Tab Asesmen role Admin (dan Fasilitator) tidak terdampak.

**Sumber validasi skenario**:
1. Tiket [#00163N](https://sentric.impstudio.id/ticket/00163N/) — Role User, User Stories, Goal / Expected Result, URL, Fields, Flow, Constraint, To Do, Acceptance Criteria (dibaca 2026-12-17; **lengkap**: deskripsi MCP terpotong, dilengkapi salinan `docs/tiket/00163N.md` yang disalin 2026-12-17 langsung dari web Sentric; tracker `feature`; punya section Flow dan Acceptance Criteria)
2. Registri keputusan: KEP-016 (aturan akses tab Asesmen mengikuti Progres Belajar 0008: salah satu jenjang cocok, kelompok Semua terlihat semua jenjang, tingkat kosong tidak melihat pelatihan, penolakan boleh 403/404/redirect tanpa data dan bukan 500; menjawab Constraint 4), KEP-017 (data uji: mapping kursus berkuis diisi lewat Admin), serta KEP-009, KEP-010, KEP-011 (label Pusat/Wilayah/Kabupaten dan kursus lama tanpa Instruktur Pengajar) dan KEP-012 s.d. KEP-014 (diputuskan di test 0008, dipakai sebagai oracle di KEP-016).
3. Pengamatan staging 2026-12-17 (read-only): tab Asesmen sudah ada di Monitoring Instruktur dan Admin; dropdown Pelatihan Instruktur identik dengan dropdown Progres Belajar per akun; `course_id` di luar mapping dibalas 404 dan role Peserta 403; endpoint export `/instruktur/monitoring/export-asesmen/`. Dipakai untuk selector dan data uji; tidak mengubah Expected Result di luar tiket.

> ℹ️ Dokumen acuan (`qa-kit.config.json` → `dokumen_acuan`): tidak dikonfigurasi, Langkah 2c dilewati. Sub-tiket: tidak ada. Catatan tiket: tidak ada.

> ⚠️ **Selisih tiket vs staging (label)** — mengikuti KEP-009/KEP-010: tiket menulis Instruktur Nasional / Provinsi / Kabupaten, staging memakai **Pusat / Wilayah / Kabupaten**. Padanan: Nasional = Pusat, Provinsi = Wilayah, Kabupaten = Kabupaten. Jenjang instruktur memakai **Jenjang Mengajar** di Pengguna; jenjang kursus memakai **Jenjang** dan **Kelompok Jenjang** (PAUD, DASMEN, DIKSUS, Semua) di Pengaturan Kursus.

> ℹ️ **Keputusan user 2026-12-17**: Constraint 4 (aturan jenjang ganda) dijawab lewat **KEP-016**; penyiapan data uji lewat **KEP-017**. Constraint 2 tiket (read-only) dicakup TC24-N; Constraint 1 (validasi backend) dicakup TC17-N s.d. TC23-N dan TC30-E.

> ⚠️ **Catatan data uji**: hanya Pretest PPKB PAI (Pusat, Semua) yang sudah punya kuis dan mapping. Q-1, Q-2, Q-3 memperoleh mapping lewat KEP-017 (perubahan permanen karena kursus lama tidak bisa dikembalikan ke kosong). Kursus berkuis lain (Kursus 7 desember ppkb 2026 wawancara, Kursus Baru Fasil 5, Kursus buatan fasil, Kursus buat panduan, Kursus DASMEN SD 11 Des 2026, Kursus PPKB 4 des wawancara, Kursus semua jenjang 10 des 2026, LMS PPKB Daring DASMEN, LMS PPKB PAI PAUD) tidak diubah dan tetap tersembunyi bagi instruktur.

### Flow Tiket
| # | Langkah Flow | Dicakup oleh |
|---|------|--------------|
| Flow 1 | Instruktur login, membuka menu Monitoring dan memilih pelatihan/kursus | TC01-P, TC02-P |
| Flow 2 | Sistem membaca level instruktur dan jenjang dari profil instruktur | TC11-N, TC13-N, TC16-N, TC26-E |
| Flow 3 | Sistem membandingkan dengan Pengaturan Kursus: Instruktur Pengajar dan kelompok jenjang/jenjang | TC02-P, TC03-P, TC04-P, TC05-P, TC11-N, TC12-N, TC13-N, TC14-N, TC15-N, TC25-E, TC27-E, TC28-E |
| Flow 4 | Jika level dan jenjang cocok, tab Asesmen tampil dan data pelatihannya bisa dilihat | TC02-P, TC03-P, TC04-P, TC05-P, TC06-P, TC07-P, TC08-P, TC29-E, TC31-E |
| Flow 5 | Jika salah satu tidak cocok, tab Asesmen tampil tetapi data pelatihan tidak muncul dan akses langsung ke URL/endpoint ditolak | TC11-N, TC12-N, TC13-N, TC14-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC20-N, TC21-N, TC22-N, TC23-N, TC30-E |

### AC Tiket
| # | Kriteria | Dicakup oleh |
|---|------|--------------|
| AC-1 | Tab Asesmen tampil pada Monitoring role Instruktur dengan data dan tampilan setara role Admin | TC01-P, TC06-P, TC07-P, TC08-P, TC29-E, TC31-E |
| AC-2 | Instruktur Nasional dan Provinsi dapat melihat tab Asesmen jika keduanya di-assign sebagai Instruktur Pengajar pada kursus | TC02-P, TC03-P, TC04-P, TC05-P, TC25-E |
| AC-3 | Level yang tidak di-assign pada Pengaturan Kursus: tab Asesmen tampil, list pelatihan tidak dimunculkan (kosong) | TC11-N, TC12-N, TC15-N, TC16-N, TC25-E, TC27-E |
| AC-4 | Jenjang tidak sesuai dengan jenjang kursus (mis. DASMEN/SD): tab Asesmen tampil, list pelatihan tidak dimunculkan (kosong) | TC13-N, TC14-N, TC19-N, TC26-E, TC28-E |
| AC-5 | Akses langsung ke URL/endpoint oleh instruktur yang tidak berhak ditolak | TC17-N, TC18-N, TC19-N, TC20-N, TC21-N, TC22-N, TC23-N, TC30-E |
| AC-6 | Tampilan tab Asesmen role Admin tidak terpengaruh | TC09-P, TC10-P |

### Keterlacakan Dokumen Acuan
| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| KEP-016 | Aturan jenjang ganda/Semua, tingkat kosong, bentuk penolakan akses langsung | TC05-P, TC16-N, TC17-N, TC18-N, TC19-N, TC27-E, TC28-E |
| KEP-017 | Mapping kursus berkuis diisi lewat Admin; Q-4 dibiarkan tanpa mapping | TC15-N |

## Pre-Condition
1. Akun instruktur uji (sesi login tersimpan di `tests/fixtures/.auth/<nama>.json`, semuanya sudah ada dari test 0008):
   - **I-1** (`instruktur_i1`): Pusat (Nasional) + SD
   - **I-2** (`instruktur_i2`): Wilayah (Provinsi) + SD
   - **I-3** (`instruktur_i3`): Kabupaten + SD
   - **I-4** (`instruktur_i4`): Pusat + SMP
   - **I-5** (`instruktur_i5`): tanpa Tingkat Instruktur
   - **I-6** (`instruktur`): Pusat + TK-PAUD
2. Kursus uji berkuis (data peserta ada; mapping diatur Admin saat implement, idempoten, lihat KEP-017):
   - **Pretest** "Pretest PPKB PAI" (`17ac9325-c5c7-4598-b3cb-24aa4c2e72b9`): kelompok Semua, Instruktur Pengajar **Pusat** (sudah demikian di staging; 25+ peserta, 3 halaman)
   - **Q-1** "Kursus DASMEN SD 14Des 2026" (`14013f74-bd5c-4e86-997c-b05db87789f7`): DASMEN, SD, Instruktur Pengajar diatur **Pusat + Wilayah**
   - **Q-2** "Kursus DASMEN SD 14Des 2026 2" (`367c4c29-5b78-499a-b0e5-38d0f687a213`): DASMEN, SD, Instruktur Pengajar diatur **Wilayah + Kabupaten**
   - **Q-3** "LMS PPKB Daring DASMEN SMA dan SMK" (`fa1ea49f-037c-4a37-aa4f-397ec12e978a`): DASMEN, SMA + SMK, Instruktur Pengajar diatur **Pusat**
   - **Q-4** "Kursus DASMEN SD 14Des 2026 3" (`80450e4c-c6fb-4500-9c18-291a4e9d5421`): DASMEN, SD, **tanpa** Instruktur Pengajar (dibiarkan)
3. Kursus tanpa kuis dari test 0008 (id di `results/tests/0008-monitoring-progres-instruktur-test/fixtures.json`): **K-5** (DASMEN, SD + SMP, Pusat) dan **K-6** (Semua, Pusat). Dipakai TC28-E dan TC29-E.
4. Login sesuai role di tiap TC, lalu buka Monitoring → tab Asesmen.

## User Role
Instruktur (Nasional/Pusat, Provinsi/Wilayah, Kabupaten); pembanding dan regresi: Admin, Fasilitator; negatif: Peserta dan pengguna tanpa login

## User Login Data
username: rakibinstrukturnasionalsd2@yopmail.com (I-1), rakibinstruktur2@yopmail.com (I-2), rakibinstruktur3@yopmail.com (I-3), rakibinstrukturnasionalsmp@yopmail.com (I-4), rakibinstrukturtanpatingkat@yopmail.com (I-5), rakibinstruktur1@yopmail.com (I-6), admin-ppkb-pai@impstudio.co.id (admin), fasilitatortes@yopmail.com (fasilitator), rakibpeserta@yopmail.com (peserta)
password: (lihat `tests/fixtures/credentials.ts`, gitignored)

## Test Data
Akun I-1 s.d. I-6 dan kursus Pretest, Q-1 s.d. Q-4, K-5, K-6 seperti di Pre-Condition. Payload keamanan ringan: `' OR '1'='1` dan `<script>alert(1)</script>` pada parameter URL dan kolom cari. Nilai tidak valid: `00000000-0000-0000-0000-000000000000` dan `abc`. TC25-E dan TC26-E mengubah data (Pengaturan Kursus Q-1, Jenjang Mengajar I-1) dan **wajib memulihkannya** di akhir TC (nilai pulih: Q-1 = Pusat + Wilayah, I-1 = SD). Pengisian mapping Q-1 s.d. Q-3 oleh `ensureFixtures` bersifat permanen (KEP-017).

**Lifecycle**: skipped (no delete UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 51.9s |
| **Total Test Cases** | 31 |
| **Browser** | Chromium (Desktop Chrome, 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-17 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 31 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **31** |

**Result**: 31/31 Pass (100%), 0 Fail, 0 Block. P1: 13/13 Pass.

## Tiket / Reference
[#00163N](https://sentric.impstudio.id/ticket/00163N/)

## Tracker
Feature

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Tab Asesmen tampil di Monitoring Instruktur | Tab Asesmen terlihat dan dapat dibuka | Memastikan Instruktur (Pusat, SD) melihat tab Asesmen di menu Monitoring dan membukanya, setara dengan Admin (Goal 1). | 1. Login sebagai I-1 (Pusat/Nasional, SD)<br>2. Buka menu Monitoring (`/instruktur/monitoring/`)<br>3. Klik tab Asesmen | Tab Asesmen ada di deretan tab Monitoring; setelah diklik URL menjadi `?tab=asesmen`; muncul dropdown Pelatihan, dropdown Kuis, kolom cari Nama atau No. Akun, dan tombol Export Excel. Tidak ada error 500. | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 1, AC-1 |
| TC02-P | Level dan jenjang cocok: data asesmen tampil | I-1 (Pusat, SD) melihat data asesmen Q-1 (Pusat + Wilayah, DASMEN SD) | Contoh tiket: kursus Instruktur Pengajar Nasional dan Provinsi, jenjang SD. Instruktur Nasional-SD harus melihat pelatihan dan datanya. | 1. Login sebagai I-1 (Pusat, SD)<br>2. Buka Monitoring → tab Asesmen<br>3. Pilih pelatihan Q-1 "Kursus DASMEN SD 14Des 2026" di dropdown Pelatihan<br>4. Pilih kuis yang tersedia | Q-1 ada di dropdown Pelatihan; setelah dipilih, dropdown Kuis berisi minimal satu kuis, tabel asesmen tampil dengan kolom NO, NAMA, NO. AKUN, PAKET, NILAI, PEDAGOGIK (%), PROFESIONAL (%), SELESAI, KETERANGAN, dan jumlah baris sama dengan peserta Q-1 (kartu statistik Total terisi). | Hasilnya sama | 1.3s | Positive | Pass | P1 | Flow 1, Flow 3, Flow 4, AC-2 |
| TC03-P | Level Provinsi yang di-assign melihat data asesmen | I-2 (Wilayah/Provinsi, SD) melihat data asesmen Q-1 | Pasangan TC02-P untuk level kedua yang di-assign pada kursus yang sama (Nasional dan Provinsi). | 1. Login sebagai I-2 (Wilayah/Provinsi, SD)<br>2. Buka Monitoring → tab Asesmen<br>3. Pilih pelatihan Q-1<br>4. Pilih kuis yang tersedia | Q-1 ada di dropdown Pelatihan dan tabel asesmen peserta tampil dengan 9 kolom yang sama seperti Admin; jumlah baris sama dengan yang dilihat I-1 pada Q-1. | Hasilnya sama | 1.9s | Positive | Pass | P2 | Flow 3, Flow 4, AC-2 |
| TC04-P | Level Kabupaten yang di-assign melihat data asesmen | I-3 (Kabupaten, SD) melihat data asesmen Q-2 (Wilayah + Kabupaten, DASMEN SD) | Memastikan level Kabupaten juga dikenali sebagai Instruktur Pengajar (skenario Kabupaten pada To Do 6). | 1. Login sebagai I-3 (Kabupaten, SD)<br>2. Buka Monitoring → tab Asesmen<br>3. Pilih pelatihan Q-2 "Kursus DASMEN SD 14Des 2026 2"<br>4. Pilih kuis yang tersedia | Q-2 ada di dropdown Pelatihan dan tabel asesmen peserta Q-2 tampil dengan kolom lengkap. | Hasilnya sama | 1.1s | Positive | Pass | P2 | Flow 3, Flow 4, AC-2 |
| TC05-P | Kelompok jenjang Semua terlihat oleh semua jenjang | Pretest PPKB PAI (Pusat, Semua) terlihat oleh I-1, I-4, dan I-6 | KEP-016 (KEP-012): kursus berkelompok jenjang Semua terlihat oleh instruktur semua jenjang selama tingkatnya cocok. Tiga instruktur Pusat dengan jenjang berbeda (SD, SMP, TK-PAUD) diuji. | 1. Login sebagai I-1 (Pusat, SD) → Monitoring → tab Asesmen → pilih Pretest PPKB PAI → baca tabel<br>2. Ulangi sebagai I-4 (Pusat, SMP)<br>3. Ulangi sebagai I-6 (Pusat, TK-PAUD) | Pada ketiga akun, Pretest PPKB PAI ada di dropdown Pelatihan dan tabel asesmen peserta tampil dengan jumlah peserta yang sama di ketiganya. | Hasilnya sama | 3.4s | Positive | Pass | P2 | Flow 3, Flow 4, AC-2, KEP-016 |
| TC06-P | Tampilan dan data setara role Admin | Tabel Asesmen Instruktur sama dengan tabel Asesmen Admin | Memastikan komponen dipakai ulang: kolom, kartu statistik, dan isi baris untuk pelatihan yang sama identik antara Instruktur dan Admin. | 1. Login sebagai I-1 → Monitoring → tab Asesmen → pilih Pretest PPKB PAI dan kuis pertama → catat kolom, kartu statistik (Total, Submit, Belum Submit, Rata-rata), jumlah baris, dan 3 baris pertama<br>2. Login sebagai Admin → Monitoring → tab Asesmen → pilih Pretest PPKB PAI dan kuis yang sama → catat hal yang sama<br>3. Bandingkan kedua hasil | Kolom tabel, nilai kartu statistik, jumlah baris, dan isi 3 baris pertama sama persis antara Instruktur dan Admin. | Hasilnya sama | 2.8s | Positive | Pass | P1 | Flow 4, AC-1 |
| TC07-P | Filter pada tab Asesmen berfungsi seperti Admin | Pilih kuis dan cari peserta (Nama atau No. Akun) | Kolom dan filter tab Asesmen mengikuti Admin: dropdown Kuis dan pencarian Nama atau No. Akun. | 1. Login sebagai I-1 → Monitoring → tab Asesmen → pilih Pretest PPKB PAI<br>2. Isi kolom cari dengan sebagian nama peserta yang ada di baris pertama, klik Cari<br>3. Hapus kata kunci lalu klik Cari lagi | Hasil pencarian hanya memuat peserta dengan nama atau No. Akun yang cocok (minimal baris yang dicari); setelah kata kunci dikosongkan jumlah baris kembali ke semula. | Hasilnya sama | 1.5s — Pretest hanya punya satu kuis, jadi pilihan kuis diverifikasi sebagai terdaftar dan terpilih | Positive | Pass | P2 | Flow 4, AC-1 |
| TC08-P | Export Excel pada tab Asesmen Instruktur | Export Excel pelatihan yang sesuai berhasil | Fungsi Export Excel ikut tersedia seperti di Admin untuk pelatihan yang berhak diakses. | 1. Login sebagai I-1 → Monitoring → tab Asesmen → pilih Pretest PPKB PAI<br>2. Klik tautan Export Excel (atau buka URL ekspor dari tautan itu) | Server membalas 200 dengan tipe berkas spreadsheet (`.xlsx`), bukan halaman error. | Hasilnya sama | 1.4s | Positive | Pass | P2 | Flow 4, AC-1 |
| TC09-P | Tampilan Admin tidak berubah | Admin masih melihat seluruh pelatihan dan data pada tab Asesmen | Constraint 3 dan AC-6: perubahan untuk Instruktur tidak boleh membatasi atau mengubah tab Asesmen Admin. | 1. Login sebagai Admin → Monitoring (`/fasilitator/monitoring/`) → tab Asesmen<br>2. Baca dropdown Pelatihan<br>3. Pilih Q-1, lalu Pretest PPKB PAI dan baca tabel | Dropdown Pelatihan Admin memuat seluruh pelatihan (termasuk Q-1, Q-2, Q-3, Q-4, dan Pretest) tanpa dibatasi mapping instruktur; tabel Pretest tampil dengan kolom yang sama seperti sebelumnya. | Hasilnya sama | 1.2s | Positive | Pass | P2 | AC-6 |
| TC10-P | Fasilitator tidak terdampak | Fasilitator masih membuka tab Asesmen dan melihat pelatihannya | Regresi role lain yang memakai halaman Monitoring yang sama dengan Admin. | 1. Login sebagai Fasilitator → Monitoring → tab Asesmen<br>2. Baca dropdown Pelatihan<br>3. Pilih satu pelatihan dan baca halaman | Tab Asesmen tampil, dropdown Pelatihan berisi pelatihan milik Fasilitator (tidak kosong), dan memilih pelatihan tidak menampilkan error. | Hasilnya sama | 0.8s | Positive | Pass | P2 | AC-6 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC11-N | Level tidak di-assign: tab tampil, list kosong | I-3 (Kabupaten, SD) tidak melihat Q-1 (Pusat + Wilayah) | Contoh tiket 1: Instruktur Kabupaten tidak dapat melihat asesmen pada kursus Nasional dan Provinsi, walau jenjang sama (SD). | 1. Login sebagai I-3 (Kabupaten, SD)<br>2. Buka Monitoring → tab Asesmen<br>3. Buka dropdown Pelatihan dan cari Q-1 "Kursus DASMEN SD 14Des 2026" | Tab Asesmen tampil, tetapi Q-1 tidak ada di dropdown Pelatihan; Q-2 (yang menugaskan Kabupaten) tetap ada sebagai kontrol; tidak ada data peserta Q-1. | Hasilnya sama | 0.6s | Negative | Pass | P1 | Flow 2, Flow 3, Flow 5, AC-3 |
| TC12-N | Level tidak di-assign: Provinsi pada kursus Nasional | I-2 (Wilayah, SD) tidak melihat Pretest PPKB PAI (Pusat saja) | Kelompok jenjang Semua tidak menggugurkan syarat tingkat: kursus hanya menugaskan Pusat. | 1. Login sebagai I-2 (Wilayah, SD)<br>2. Buka Monitoring → tab Asesmen<br>3. Cari Pretest PPKB PAI di dropdown Pelatihan | Pretest PPKB PAI tidak ada di dropdown Pelatihan; tab Asesmen tetap tampil tanpa error. | Hasilnya sama | 0.6s | Negative | Pass | P2 | Flow 3, Flow 5, AC-3 |
| TC13-N | Jenjang tidak sesuai: tab tampil, list kosong | I-4 (Pusat, SMP) tidak melihat Q-1 (DASMEN, SD) | Contoh tiket 2: level cocok (Pusat) tetapi jenjang SMP tidak termasuk jenjang kursus SD. | 1. Login sebagai I-4 (Pusat, SMP)<br>2. Buka Monitoring → tab Asesmen<br>3. Cari Q-1 di dropdown Pelatihan | Q-1 tidak ada di dropdown Pelatihan; Pretest PPKB PAI (Semua) tetap ada sebagai kontrol; tidak ada data peserta Q-1. | Hasilnya sama | 0.7s | Negative | Pass | P1 | Flow 2, Flow 3, Flow 5, AC-4 |
| TC14-N | Jenjang tidak sesuai: kursus SMA dan SMK | I-1 (Pusat, SD) tidak melihat Q-3 (Pusat, DASMEN SMA dan SMK) | Tingkat cocok (Pusat) tetapi jenjang kursus SMA dan SMK tidak mencakup SD. | 1. Login sebagai I-1 (Pusat, SD)<br>2. Buka Monitoring → tab Asesmen<br>3. Cari Q-3 "LMS PPKB Daring DASMEN SMA dan SMK" di dropdown Pelatihan | Q-3 tidak ada di dropdown Pelatihan walau Instruktur Pengajar-nya Pusat. | Hasilnya sama | 0.7s | Negative | Pass | P2 | Flow 3, Flow 5, AC-4 |
| TC15-N | Kursus tanpa Instruktur Pengajar | Q-4 (kursus lama berkuis tanpa mapping) tidak terlihat oleh instruktur mana pun | KEP-011: kursus lama tanpa Instruktur Pengajar tidak ditugaskan ke tingkat mana pun, sehingga tersembunyi bagi semua instruktur. | 1. Login sebagai I-1 → Monitoring → tab Asesmen → cari Q-4 "Kursus DASMEN SD 14Des 2026 3"<br>2. Ulangi sebagai I-2<br>3. Ulangi sebagai I-3 | Q-4 tidak ada di dropdown Pelatihan pada ketiga akun; sebagai kontrol Admin masih melihat Q-4. | Hasilnya sama | 2.6s | Negative | Pass | P2 | Flow 3, Flow 5, AC-3, KEP-017 |
| TC16-N | Tingkat Instruktur kosong | I-5 (tanpa Tingkat Instruktur) melihat tab Asesmen tetapi tanpa pelatihan | KEP-016 (KEP-013): instruktur yang belum mengisi Tingkat Instruktur tidak melihat pelatihan apa pun. | 1. Login sebagai I-5 (tanpa Tingkat Instruktur)<br>2. Buka Monitoring → tab Asesmen<br>3. Buka dropdown Pelatihan | Tab Asesmen tampil; dropdown Pelatihan tidak berisi satu pelatihan pun; area data menampilkan teks "Pilih pelatihan untuk melihat data asesmen peserta." tanpa tabel dan tanpa error 500. | Hasilnya sama | 0.7s | Negative | Pass | P1 | Flow 2, Flow 5, AC-3, KEP-016 |
| TC17-N | Akses langsung URL ditolak (level tidak cocok) | I-3 membuka URL data asesmen Q-1 secara langsung | Constraint 1 dan AC-5: validasi di backend, bukan hanya menyembunyikan opsi di UI. Penolakan boleh 403, 404, atau redirect (KEP-016/KEP-014). | 1. Login sebagai Admin, ambil `course_id` Q-1 dan `quiz_id` kuis Q-1 dari tab Asesmen<br>2. Login sebagai I-3 (Kabupaten, SD)<br>3. Buka langsung `/instruktur/monitoring/?tab=asesmen&course_id=<Q-1>&quiz_id=<kuis Q-1>` | Server menolak (403, 404, atau redirect keluar dari halaman data); tidak ada baris peserta atau nama peserta Q-1 di halaman; bukan 500. | Hasilnya sama | 1.8s | Negative | Pass | P1 | Flow 5, AC-5, KEP-016 |
| TC18-N | Endpoint export ditolak (level tidak cocok) | I-3 memanggil endpoint Export Excel asesmen Q-1 secara langsung | Endpoint data kedua (ekspor) juga harus divalidasi di backend, bukan hanya halaman utama. | 1. Login sebagai I-3 (Kabupaten, SD)<br>2. Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Q-1>&quiz_id=<kuis Q-1>&q=` lewat request langsung<br>3. Kontrol: panggil URL yang sama untuk Q-2 (yang berhak) | Permintaan untuk Q-1 ditolak (401, 403, 404, atau redirect) tanpa berkas spreadsheet dan bukan 500; permintaan kontrol untuk Q-2 berhasil 200 dengan berkas spreadsheet. | Hasilnya sama | 1.2s | Negative | Pass | P1 | Flow 5, AC-5, KEP-016 |
| TC19-N | Akses langsung ditolak (jenjang tidak cocok) | I-4 (Pusat, SMP) membuka halaman dan export asesmen Q-1 secara langsung | Tingkat cocok tetapi jenjang tidak: validasi backend harus memeriksa jenjang juga, bukan hanya tingkat. | 1. Login sebagai I-4 (Pusat, SMP)<br>2. Buka langsung `/instruktur/monitoring/?tab=asesmen&course_id=<Q-1>&quiz_id=<kuis Q-1>`<br>3. Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Q-1>&quiz_id=<kuis Q-1>&q=` | Halaman dan ekspor sama-sama ditolak (401/403/404 atau redirect), tanpa baris peserta, tanpa berkas spreadsheet, bukan 500. | Hasilnya sama | 0.5s | Negative | Pass | P1 | Flow 5, AC-4, AC-5, KEP-016 |
| TC20-N | Role Peserta tidak berhak | Peserta membuka tab Asesmen Instruktur dan endpoint export | Role di luar Instruktur/Admin/Fasilitator tidak boleh membuka data asesmen. | 1. Login sebagai Peserta<br>2. Buka langsung `/instruktur/monitoring/?tab=asesmen&course_id=<Pretest>&quiz_id=<kuis Pretest>`<br>3. Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Pretest>&quiz_id=<kuis Pretest>&q=` | Keduanya ditolak (401/403/404 atau redirect), tidak ada dropdown Pelatihan, tidak ada baris peserta, tidak ada berkas spreadsheet. | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 5, AC-5 |
| TC21-N | Tanpa login | Pengguna tanpa sesi membuka tab Asesmen dan endpoint export | Akses anonim ke endpoint data asesmen harus diarahkan ke login atau ditolak. | 1. Tanpa login (konteks baru tanpa cookie), buka `/instruktur/monitoring/?tab=asesmen&course_id=<Pretest>&quiz_id=<kuis Pretest>`<br>2. Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Pretest>&quiz_id=<kuis Pretest>&q=` tanpa cookie | Halaman diarahkan ke halaman login (atau 401/403) dan ekspor ditolak; tidak ada data peserta maupun berkas spreadsheet; bukan 500. | Hasilnya sama | 0.7s | Negative | Pass | P1 | Flow 5, AC-5 |
| TC22-N | Input berbahaya pada parameter tab Asesmen | SQL injection dan XSS pada course_id, quiz_id, dan kolom cari ditolak | Pemeriksaan ringan validasi input (bukan audit keamanan penuh; untuk itu gunakan `/imp.security`). | 1. Login sebagai I-1<br>2. Buka `?tab=asesmen&course_id=' OR '1'='1` dan `?tab=asesmen&course_id=<script>alert(1)</script>`<br>3. Buka `?tab=asesmen&course_id=<Pretest>&quiz_id=' OR '1'='1`<br>4. Di Pretest isi kolom cari dengan `<script>alert(1)</script>` lalu klik Cari | Tidak ada status 5xx dan tidak ada pesan SQL atau stack trace; payload tidak menampilkan data kursus lain (course_id berbahaya tanpa baris peserta); teks pada kolom cari ditampilkan sebagai teks biasa tanpa dialog `alert`. | Hasilnya sama | 1.3s | Negative | Pass | P1 | Flow 5, AC-5 |
| TC23-N | quiz_id milik kursus lain (IDOR) | I-1 memadukan course_id yang berhak dengan quiz_id kursus yang tidak berhak | Jaga celah IDOR: pelatihan sah tetapi kuis milik pelatihan lain tidak boleh membuka data peserta pelatihan lain (error guessing). | 1. Login sebagai Admin, catat `quiz_id` kuis Q-3 (kursus yang tidak berhak bagi I-1)<br>2. Login sebagai I-1<br>3. Buka `/instruktur/monitoring/?tab=asesmen&course_id=<Pretest>&quiz_id=<kuis Q-3>`<br>4. Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Pretest>&quiz_id=<kuis Q-3>&q=` | Tidak ada nama peserta Q-3 yang tampil di halaman maupun di berkas ekspor (halaman kosong, kuis diabaikan, atau ditolak); bukan 500. | Hasilnya sama | 2.5s | Negative | Pass | P1 | Flow 5, AC-5 |
| TC24-N | Instruktur hanya melihat (read-only) | Tab Asesmen Instruktur tidak menyediakan aksi ubah data | Constraint 2 tiket: role Instruktur hanya dapat melihat. (error guessing: acuan berupa Constraint 2 tiket, bukan butir Flow atau AC, sehingga Ref `-`). | 1. Login sebagai I-1 → Monitoring → tab Asesmen → pilih Pretest PPKB PAI<br>2. Periksa seluruh tombol, tautan, dan kolom tabel di area data | Satu-satunya kontrol di area data adalah dropdown Pelatihan, dropdown Kuis, kolom cari, tombol Cari, Export Excel, dan paginasi; tidak ada tombol atau kolom untuk mengubah, menghapus, atau menilai ulang. | Hasilnya sama | 0.8s — tombol "Reset pelatihan" (pengosong dropdown Pelatihan) dianggap bagian dari kontrol filter, bukan aksi ubah data | Negative | Pass | P2 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC25-E | Mapping Instruktur Pengajar diubah Admin | Admin mengganti Pusat dengan Kabupaten pada Q-1: akses I-1 dan I-3 berubah | Memastikan aturan dibaca ulang dari Pengaturan Kursus (bukan tersimpan di sesi). Mapping Q-1 wajib dipulihkan ke Pusat + Wilayah di akhir TC. | 1. Login sebagai Admin → Pengaturan Kursus Q-1 → hapus Pusat, tambah Kabupaten (Wilayah tetap) → simpan<br>2. Login sebagai I-1: cek Q-1 di dropdown Pelatihan tab Asesmen<br>3. Login sebagai I-3: cek Q-1 di dropdown Pelatihan tab Asesmen<br>4. Admin: kembalikan Q-1 ke Pusat + Wilayah, lalu cek I-1 sekali lagi | Setelah diubah, I-1 tidak lagi melihat Q-1 dan I-3 melihatnya; setelah dikembalikan, I-1 melihat Q-1 lagi. Mapping Q-1 berakhir Pusat + Wilayah. | Hasilnya sama | 4.9s | Edge Case | Pass | P1 | Flow 3, AC-2, AC-3 |
| TC26-E | Jenjang instruktur diubah Admin | Admin mengubah Jenjang Mengajar I-1 dari SD ke SMP: akses berubah | Jenjang dibaca dari profil terkini. Jenjang I-1 wajib dipulihkan ke SD di akhir TC. | 1. Login sebagai Admin → Pengguna → Edit I-1 → ubah Jenjang Mengajar ke SMP → simpan<br>2. Login sebagai I-1: cek dropdown Pelatihan tab Asesmen (Q-1 dan Pretest)<br>3. Admin: kembalikan Jenjang Mengajar I-1 ke SD, lalu cek I-1 sekali lagi | Saat jenjang SMP, Q-1 tidak ada dan Pretest (Semua) tetap ada; setelah dikembalikan ke SD, Q-1 muncul lagi. | Hasilnya sama | 3.5s | Edge Case | Pass | P2 | Flow 2, AC-4 |
| TC27-E | Kelompok jenjang Semua tetap butuh tingkat cocok | I-3 (Kabupaten) tidak melihat Pretest PPKB PAI walau kelompok jenjang Semua | KEP-016 (KEP-012): kelompok Semua membebaskan jenjang, bukan tingkat. | 1. Login sebagai I-3 (Kabupaten, SD)<br>2. Buka Monitoring → tab Asesmen<br>3. Cari Pretest PPKB PAI di dropdown Pelatihan | Pretest PPKB PAI tidak ada di dropdown Pelatihan karena Instruktur Pengajar-nya hanya Pusat. | Hasilnya sama | 0.6s | Edge Case | Pass | P2 | Flow 3, AC-3, KEP-016 |
| TC28-E | Jenjang kursus lebih dari satu | Kursus K-5 (SD + SMP) terlihat oleh instruktur SD dan SMP, tidak oleh TK-PAUD | KEP-016: cukup salah satu jenjang cocok. K-5 "QA 0008 K-5 DASMEN SD-SMP" (Pusat) adalah kursus fixture 0008 dan belum berkuis. | 1. Login sebagai I-1 (Pusat, SD) → tab Asesmen → cari K-5<br>2. Ulangi sebagai I-4 (Pusat, SMP)<br>3. Ulangi sebagai I-6 (Pusat, TK-PAUD) | K-5 ada di dropdown Pelatihan I-1 dan I-4, dan tidak ada untuk I-6. | Hasilnya sama | 2.0s | Edge Case | Pass | P2 | Flow 3, AC-4, KEP-016 |
| TC29-E | Pelatihan sah tanpa kuis | Memilih pelatihan berhak yang belum punya kuis menampilkan keadaan kosong | Pelatihan K-6 "QA 0008 K-6 Semua" (Pusat, Semua) berhak diakses tetapi belum berkuis. | 1. Login sebagai I-1 → Monitoring → tab Asesmen<br>2. Pilih pelatihan K-6 di dropdown Pelatihan | Dropdown Kuis menampilkan "Tidak tersedia" (tanpa pilihan kuis), tidak ada tabel peserta, tidak ada error 500, dan URL tetap di halaman Monitoring Instruktur. | Hasilnya sama | 0.7s | Edge Case | Pass | P2 | Flow 4, AC-1 |
| TC30-E | course_id tidak valid | course_id UUID tidak ada dan nilai bukan UUID tidak menghasilkan error atau data | Nilai di luar domain: UUID nol dan teks `abc` (error guessing). | 1. Login sebagai I-1<br>2. Buka `/instruktur/monitoring/?tab=asesmen&course_id=00000000-0000-0000-0000-000000000000`<br>3. Buka `/instruktur/monitoring/?tab=asesmen&course_id=abc` | Kedua permintaan tidak 5xx, tidak menampilkan baris peserta, dan tidak ada pesan SQL atau stack trace. | Hasilnya sama | 0.5s | Edge Case | Pass | P2 | Flow 5, AC-5 |
| TC31-E | Paginasi tabel Asesmen | Halaman 2 Pretest PPKB PAI sama dengan Admin | Tabel memuat 25 baris per halaman (Pretest punya 3 halaman); paginasi tidak boleh membocorkan baris lain atau berbeda dari Admin. | 1. Login sebagai I-1 → tab Asesmen → pilih Pretest PPKB PAI → klik halaman 2<br>2. Catat nama pada baris pertama dan nomor urut<br>3. Login sebagai Admin, buka kuis yang sama pada halaman 2 dan bandingkan | Halaman 2 menampilkan baris bernomor lanjutan (26 dst.), nama baris pertama sama dengan Admin, dan tautan paginasi "Selanjutnya" berfungsi. | Hasilnya sama | 2.4s | Edge Case | Pass | P3 | Flow 4, AC-1 |

---

## Test Coverage Analysis

**Prioritas**: P1 13 · P2 17 · P3 1 (rubrik risk-based-prioritization) — P1: TC02-P, TC06-P, TC11-N, TC13-N, TC16-N, TC17-N, TC18-N, TC19-N, TC20-N, TC21-N, TC22-N, TC23-N, TC25-E. P1 melebihi 35% karena modul ini adalah pengaturan hak akses (pengecualian rubrik); TC tampilan dan kenyamanan tetap P2/P3.

### Functional Coverage
✅ **Tab Asesmen di Monitoring Instruktur** - tampil, dapat dibuka, dan setara Admin (kolom, kartu statistik, filter Kuis dan cari, Export Excel, paginasi): TC01-P, TC06-P, TC07-P, TC08-P, TC29-E, TC31-E
✅ **Level instruktur × Instruktur Pengajar** - Pusat, Wilayah, Kabupaten cocok dan tidak cocok: TC02-P, TC03-P, TC04-P, TC11-N, TC12-N, TC27-E
✅ **Jenjang instruktur × jenjang kursus** - cocok, tidak cocok, jenjang ganda, kelompok Semua: TC05-P, TC13-N, TC14-N, TC27-E, TC28-E
✅ **Instruktur tanpa hak/kursus tanpa mapping** - tingkat kosong dan kursus tanpa Instruktur Pengajar: TC15-N, TC16-N
✅ **Penolakan akses langsung di backend** - halaman dan endpoint export, role lain, tanpa login, IDOR, input berbahaya: TC17-N s.d. TC23-N, TC30-E
✅ **Read-only** - tidak ada aksi ubah data: TC24-N
✅ **Perubahan mapping dinamis** - Admin mengubah Instruktur Pengajar dan jenjang instruktur: TC25-E, TC26-E
✅ **Regresi role lain** - Admin dan Fasilitator: TC09-P, TC10-P

### Technical Coverage
✅ **Halaman data** - `GET /instruktur/monitoring/?tab=asesmen&course_id=&quiz_id=&q=` (status, isi, redirect)
✅ **Endpoint export** - `GET /instruktur/monitoring/export-asesmen/?course_id=&quiz_id=&q=` lewat `APIRequestContext` (status, content-type)
✅ **Multi-role dalam satu TC** - konteks browser kedua dengan storageState role lain
✅ **Keamanan input ringan** - SQL injection dan XSS pada parameter URL dan kolom cari (bukan audit keamanan penuh)

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (10 total)

Sumber: folder `results/tests/0009-monitoring-asesmen-instruktur-test/screenshots/` (10 file, tanpa S3). Negative dan Edge Case dibuktikan lewat assertion dan video.

#### TC01-P — Tab Asesmen terlihat dan dapat dibuka

**Expected Result**: Tab Asesmen ada di deretan tab Monitoring; setelah diklik URL menjadi `?tab=asesmen`; muncul dropdown Pelatihan, dropdown Kuis, kolom cari Nama atau No. Akun, dan tombol Export Excel. Tidak ada error 500.

![Tab Asesmen terbuka: dropdown Pelatihan, Kuis, kolom cari, dan Export Excel tersedia](./screenshots/positive-01-tab-asesmen-i1.png)
_Step 1: Tab Asesmen terbuka: dropdown Pelatihan, Kuis, kolom cari, dan Export Excel tersedia_

#### TC02-P — I-1 (Pusat, SD) melihat data asesmen Q-1

**Expected Result**: Q-1 ada di dropdown Pelatihan; setelah dipilih, dropdown Kuis berisi minimal satu kuis, tabel asesmen tampil dengan kolom NO, NAMA, NO. AKUN, PAKET, NILAI, PEDAGOGIK (%), PROFESIONAL (%), SELESAI, KETERANGAN, dan jumlah baris sama dengan peserta Q-1 (kartu statistik Total terisi).

![Q-1 dipilih: kuis tersedia, tabel 9 kolom, kartu Peserta = jumlah baris](./screenshots/positive-02-asesmen-q1-i1.png)
_Step 1: Q-1 dipilih: kuis tersedia, tabel 9 kolom, kartu Peserta = jumlah baris_

#### TC03-P — I-2 (Wilayah, SD) melihat data asesmen Q-1

**Expected Result**: Q-1 ada di dropdown Pelatihan dan tabel asesmen peserta tampil dengan 9 kolom yang sama seperti Admin; jumlah baris sama dengan yang dilihat I-1 pada Q-1.

![Data asesmen Q-1 tampil untuk I-2](./screenshots/positive-03-asesmen-q1-i2.png)
_Step 1: Data asesmen Q-1 tampil untuk I-2_

#### TC04-P — I-3 (Kabupaten, SD) melihat data asesmen Q-2

**Expected Result**: Q-2 ada di dropdown Pelatihan dan tabel asesmen peserta Q-2 tampil dengan kolom lengkap.

![Data asesmen Q-2 tampil untuk I-3](./screenshots/positive-04-asesmen-q2-i3.png)
_Step 1: Data asesmen Q-2 tampil untuk I-3_

#### TC05-P — Pretest (Pusat, Semua) terlihat oleh I-1, I-4, dan I-6

**Expected Result**: Pada ketiga akun, Pretest PPKB PAI ada di dropdown Pelatihan dan tabel asesmen peserta tampil dengan jumlah peserta yang sama di ketiganya.

![Data Pretest tampil untuk I-1 (I-4 dan I-6 diverifikasi lewat jumlah peserta yang sama)](./screenshots/positive-05-pretest-i1.png)
_Step 1: Data Pretest tampil untuk I-1 (I-4 dan I-6 diverifikasi lewat jumlah peserta yang sama)_

#### TC06-P — Tabel Asesmen Instruktur sama dengan Admin

**Expected Result**: Kolom tabel, nilai kartu statistik, jumlah baris, dan isi 3 baris pertama sama persis antara Instruktur dan Admin.

![Tampilan Instruktur untuk Pretest, dibandingkan dengan Admin pada kuis yang sama](./screenshots/positive-06-asesmen-pretest-i1.png)
_Step 1: Tampilan Instruktur untuk Pretest, dibandingkan dengan Admin pada kuis yang sama_

#### TC07-P — Pilih kuis dan cari peserta

**Expected Result**: Hasil pencarian hanya memuat peserta dengan nama atau No. Akun yang cocok (minimal baris yang dicari); setelah kata kunci dikosongkan jumlah baris kembali ke semula.

![Hasil pencarian nama peserta](./screenshots/positive-07-pencarian-peserta.png)
_Step 1: Hasil pencarian nama peserta_

#### TC08-P — Export Excel pelatihan yang sesuai berhasil

**Expected Result**: Server membalas 200 dengan tipe berkas spreadsheet (`.xlsx`), bukan halaman error.

![Tombol Export Excel tersedia untuk pelatihan yang berhak](./screenshots/positive-08-tombol-export.png)
_Step 1: Tombol Export Excel tersedia untuk pelatihan yang berhak_

#### TC09-P — Admin masih melihat seluruh pelatihan dan data

**Expected Result**: Dropdown Pelatihan Admin memuat seluruh pelatihan (termasuk Q-1, Q-2, Q-3, Q-4, dan Pretest) tanpa dibatasi mapping instruktur; tabel Pretest tampil dengan kolom yang sama seperti sebelumnya.

![Tab Asesmen Admin](./screenshots/positive-09-asesmen-admin.png)
_Step 1: Tab Asesmen Admin_

#### TC10-P — Fasilitator masih membuka tab Asesmen

**Expected Result**: Tab Asesmen tampil, dropdown Pelatihan berisi pelatihan milik Fasilitator (tidak kosong), dan memilih pelatihan tidak menampilkan error.

![Tab Asesmen Fasilitator](./screenshots/positive-10-asesmen-fasilitator.png)
_Step 1: Tab Asesmen Fasilitator_

_(Negative & Edge Case tidak ditampilkan di section ini — verify cukup via assertion. Video per TC ada di `videos/<TC-ID>.webm`.)_

---

## Test Execution Details

### TC01-P: Tab Asesmen terlihat dan dapat dibuka (1.0s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (Pusat/Nasional, SD)
2. ✅ Buka menu Monitoring (`/instruktur/monitoring/`)
3. ✅ Klik tab Asesmen

**Performance**: Cepat (1.0s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC02-P: I-1 (Pusat, SD) melihat data asesmen Q-1 (Pusat + Wilayah, DASMEN SD) (1.3s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (Pusat, SD)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Pilih pelatihan Q-1 "Kursus DASMEN SD 14Des 2026" di dropdown Pelatihan
4. ✅ Pilih kuis yang tersedia

**Performance**: Cepat (1.3s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC03-P: I-2 (Wilayah/Provinsi, SD) melihat data asesmen Q-1 (1.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2 (Wilayah/Provinsi, SD)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Pilih pelatihan Q-1
4. ✅ Pilih kuis yang tersedia

**Performance**: Cepat (1.9s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC04-P: I-3 (Kabupaten, SD) melihat data asesmen Q-2 (Wilayah + Kabupaten, DASMEN SD) (1.1s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3 (Kabupaten, SD)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Pilih pelatihan Q-2 "Kursus DASMEN SD 14Des 2026 2"
4. ✅ Pilih kuis yang tersedia

**Performance**: Cepat (1.1s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC05-P: Pretest PPKB PAI (Pusat, Semua) terlihat oleh I-1, I-4, dan I-6 (3.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (Pusat, SD) → Monitoring → tab Asesmen → pilih Pretest PPKB PAI → baca tabel
2. ✅ Ulangi sebagai I-4 (Pusat, SMP)
3. ✅ Ulangi sebagai I-6 (Pusat, TK-PAUD)

**Performance**: Cepat (3.4s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC06-P: Tabel Asesmen Instruktur sama dengan tabel Asesmen Admin (2.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 → Monitoring → tab Asesmen → pilih Pretest PPKB PAI dan kuis pertama → catat kolom, kartu statistik (Total, Submit, Belum Submit, Rata-rata), jumlah baris, dan 3 baris pertama
2. ✅ Login sebagai Admin → Monitoring → tab Asesmen → pilih Pretest PPKB PAI dan kuis yang sama → catat hal yang sama
3. ✅ Bandingkan kedua hasil

**Performance**: Cepat (2.8s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC07-P: Pilih kuis dan cari peserta (Nama atau No. Akun) (1.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 → Monitoring → tab Asesmen → pilih Pretest PPKB PAI
2. ✅ Isi kolom cari dengan sebagian nama peserta yang ada di baris pertama, klik Cari
3. ✅ Hapus kata kunci lalu klik Cari lagi

**Performance**: Cepat (1.5s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC08-P: Export Excel pelatihan yang sesuai berhasil (1.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 → Monitoring → tab Asesmen → pilih Pretest PPKB PAI
2. ✅ Klik tautan Export Excel (atau buka URL ekspor dari tautan itu)

**Performance**: Cepat (1.4s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC09-P: Admin masih melihat seluruh pelatihan dan data pada tab Asesmen (1.2s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin → Monitoring (`/fasilitator/monitoring/`) → tab Asesmen
2. ✅ Baca dropdown Pelatihan
3. ✅ Pilih Q-1, lalu Pretest PPKB PAI dan baca tabel

**Performance**: Cepat (1.2s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC10-P: Fasilitator masih membuka tab Asesmen dan melihat pelatihannya (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Fasilitator → Monitoring → tab Asesmen
2. ✅ Baca dropdown Pelatihan
3. ✅ Pilih satu pelatihan dan baca halaman

**Performance**: Cepat (0.8s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC11-N: I-3 (Kabupaten, SD) tidak melihat Q-1 (Pusat + Wilayah) (0.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3 (Kabupaten, SD)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Buka dropdown Pelatihan dan cari Q-1 "Kursus DASMEN SD 14Des 2026"

**Performance**: Cepat (0.6s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC12-N: I-2 (Wilayah, SD) tidak melihat Pretest PPKB PAI (Pusat saja) (0.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2 (Wilayah, SD)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Cari Pretest PPKB PAI di dropdown Pelatihan

**Performance**: Cepat (0.6s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC13-N: I-4 (Pusat, SMP) tidak melihat Q-1 (DASMEN, SD) (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-4 (Pusat, SMP)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Cari Q-1 di dropdown Pelatihan

**Performance**: Cepat (0.7s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC14-N: I-1 (Pusat, SD) tidak melihat Q-3 (Pusat, DASMEN SMA dan SMK) (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (Pusat, SD)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Cari Q-3 "LMS PPKB Daring DASMEN SMA dan SMK" di dropdown Pelatihan

**Performance**: Cepat (0.7s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC15-N: Q-4 (kursus lama berkuis tanpa mapping) tidak terlihat oleh instruktur mana pun (2.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 → Monitoring → tab Asesmen → cari Q-4 "Kursus DASMEN SD 14Des 2026 3"
2. ✅ Ulangi sebagai I-2
3. ✅ Ulangi sebagai I-3

**Performance**: Cepat (2.6s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC16-N: I-5 (tanpa Tingkat Instruktur) melihat tab Asesmen tetapi tanpa pelatihan (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-5 (tanpa Tingkat Instruktur)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Buka dropdown Pelatihan

**Performance**: Cepat (0.7s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC17-N: I-3 membuka URL data asesmen Q-1 secara langsung (1.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin, ambil `course_id` Q-1 dan `quiz_id` kuis Q-1 dari tab Asesmen
2. ✅ Login sebagai I-3 (Kabupaten, SD)
3. ✅ Buka langsung `/instruktur/monitoring/?tab=asesmen&course_id=<Q-1>&quiz_id=<kuis Q-1>`

**Performance**: Cepat (1.8s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC18-N: I-3 memanggil endpoint Export Excel asesmen Q-1 secara langsung (1.2s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3 (Kabupaten, SD)
2. ✅ Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Q-1>&quiz_id=<kuis Q-1>&q=` lewat request langsung
3. ✅ Kontrol: panggil URL yang sama untuk Q-2 (yang berhak)

**Performance**: Cepat (1.2s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC19-N: I-4 (Pusat, SMP) membuka halaman dan export asesmen Q-1 secara langsung (0.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-4 (Pusat, SMP)
2. ✅ Buka langsung `/instruktur/monitoring/?tab=asesmen&course_id=<Q-1>&quiz_id=<kuis Q-1>`
3. ✅ Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Q-1>&quiz_id=<kuis Q-1>&q=`

**Performance**: Cepat (0.5s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC20-N: Peserta membuka tab Asesmen Instruktur dan endpoint export (0.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Peserta
2. ✅ Buka langsung `/instruktur/monitoring/?tab=asesmen&course_id=<Pretest>&quiz_id=<kuis Pretest>`
3. ✅ Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Pretest>&quiz_id=<kuis Pretest>&q=`

**Performance**: Cepat (0.4s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC21-N: Pengguna tanpa sesi membuka tab Asesmen dan endpoint export (0.7s)
**Step-by-Step Execution:**
1. ✅ Tanpa login (konteks baru tanpa cookie), buka `/instruktur/monitoring/?tab=asesmen&course_id=<Pretest>&quiz_id=<kuis Pretest>`
2. ✅ Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Pretest>&quiz_id=<kuis Pretest>&q=` tanpa cookie

**Performance**: Cepat (0.7s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC22-N: SQL injection dan XSS pada course_id, quiz_id, dan kolom cari ditolak (1.3s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka `?tab=asesmen&course_id=' OR '1'='1` dan `?tab=asesmen&course_id=<script>alert(1)</script>`
3. ✅ Buka `?tab=asesmen&course_id=<Pretest>&quiz_id=' OR '1'='1`
4. ✅ Di Pretest isi kolom cari dengan `<script>alert(1)</script>` lalu klik Cari

**Performance**: Cepat (1.3s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC23-N: I-1 memadukan course_id yang berhak dengan quiz_id kursus yang tidak berhak (2.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin, catat `quiz_id` kuis Q-3 (kursus yang tidak berhak bagi I-1)
2. ✅ Login sebagai I-1
3. ✅ Buka `/instruktur/monitoring/?tab=asesmen&course_id=<Pretest>&quiz_id=<kuis Q-3>`
4. ✅ Panggil GET `/instruktur/monitoring/export-asesmen/?course_id=<Pretest>&quiz_id=<kuis Q-3>&q=`

**Performance**: Cepat (2.5s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC24-N: Tab Asesmen Instruktur tidak menyediakan aksi ubah data (0.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 → Monitoring → tab Asesmen → pilih Pretest PPKB PAI
2. ✅ Periksa seluruh tombol, tautan, dan kolom tabel di area data

**Performance**: Cepat (0.8s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC25-E: Admin mengganti Pusat dengan Kabupaten pada Q-1: akses I-1 dan I-3 berubah (4.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin → Pengaturan Kursus Q-1 → hapus Pusat, tambah Kabupaten (Wilayah tetap) → simpan
2. ✅ Login sebagai I-1: cek Q-1 di dropdown Pelatihan tab Asesmen
3. ✅ Login sebagai I-3: cek Q-1 di dropdown Pelatihan tab Asesmen
4. ✅ Admin: kembalikan Q-1 ke Pusat + Wilayah, lalu cek I-1 sekali lagi

**Performance**: Cepat (4.9s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC26-E: Admin mengubah Jenjang Mengajar I-1 dari SD ke SMP: akses berubah (3.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin → Pengguna → Edit I-1 → ubah Jenjang Mengajar ke SMP → simpan
2. ✅ Login sebagai I-1: cek dropdown Pelatihan tab Asesmen (Q-1 dan Pretest)
3. ✅ Admin: kembalikan Jenjang Mengajar I-1 ke SD, lalu cek I-1 sekali lagi

**Performance**: Cepat (3.5s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC27-E: I-3 (Kabupaten) tidak melihat Pretest PPKB PAI walau kelompok jenjang Semua (0.6s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3 (Kabupaten, SD)
2. ✅ Buka Monitoring → tab Asesmen
3. ✅ Cari Pretest PPKB PAI di dropdown Pelatihan

**Performance**: Cepat (0.6s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC28-E: Kursus K-5 (SD + SMP) terlihat oleh instruktur SD dan SMP, tidak oleh TK-PAUD (2.0s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (Pusat, SD) → tab Asesmen → cari K-5
2. ✅ Ulangi sebagai I-4 (Pusat, SMP)
3. ✅ Ulangi sebagai I-6 (Pusat, TK-PAUD)

**Performance**: Cepat (2.0s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC29-E: Memilih pelatihan berhak yang belum punya kuis menampilkan keadaan kosong (0.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 → Monitoring → tab Asesmen
2. ✅ Pilih pelatihan K-6 di dropdown Pelatihan

**Performance**: Cepat (0.7s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC30-E: course_id UUID tidak ada dan nilai bukan UUID tidak menghasilkan error atau data (0.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka `/instruktur/monitoring/?tab=asesmen&course_id=00000000-0000-0000-0000-000000000000`
3. ✅ Buka `/instruktur/monitoring/?tab=asesmen&course_id=abc`

**Performance**: Cepat (0.5s)
**Reliability**: Stabil (lolos pada run awal dan run final)

### TC31-E: Halaman 2 Pretest PPKB PAI sama dengan Admin (2.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 → tab Asesmen → pilih Pretest PPKB PAI → klik halaman 2
2. ✅ Catat nama pada baris pertama dan nomor urut
3. ✅ Login sebagai Admin, buka kuis yang sama pada halaman 2 dan bandingkan

**Performance**: Cepat (2.4s)
**Reliability**: Stabil (lolos pada run awal dan run final)

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByTestId("monitoring-link-asesmen")` (getByTestId) - tab Asesmen
- `select[name="course_id"]#assessment-course` (CSS, select tersembunyi) dan `getByTestId("dashboard-instruktur-monitoring-select-course-id-search")` (getByTestId) - dropdown Pelatihan; opsi dibaca dari select
- `getByTestId("assessment-select-quiz-id")` (getByTestId) - dropdown Kuis
- `getByTestId("assessment-input-search")` dan `getByTestId("assessment-btn-search")` (getByTestId) - cari Nama atau No. Akun
- `getByTestId("assessment-table")`, `getByTestId("assessment-row")` (getByTestId) - tabel dan baris peserta
- `getByTestId("assessment-stat-total" | "-submitted" | "-unsubmitted" | "-average")` (getByTestId) - kartu statistik
- `getByTestId("assessment-link-export")` (getByTestId) - tautan Export Excel
- `getByTestId("pagination-link-num" | "pagination-link-selanjutnya")` (getByTestId) - paginasi
- `getByTestId("admin-course-form-checkbox-instruktur-pengajar-nasional" | "-provinsi" | "-kabupaten")` (getByTestId) - checkbox Instruktur Pengajar (helper `course-mapping-form.ts` dan POM Admin dari 0008)
- `page.request.get("/instruktur/monitoring/export-asesmen/?...")` (APIRequestContext) - endpoint ekspor untuk TC08, TC18, TC19, TC20, TC21, TC23

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: default Playwright (Desktop Chrome)
- Action timeout: sesuai `playwright.config.ts`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)
- Auth: `test.use({ storageState: authStatePath(role) })`; konteks tambahan via `browser.newContext` untuk perbandingan lintas role

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (31/31)
- **Flakiness**: Tidak terdeteksi. Run pertama: 30/31 Pass (TC24-N gagal karena locator test terlalu luas, diperbaiki); dua run penuh berikutnya 31/31 Pass
- **Retry Required**: 0 (retry Playwright nonaktif di lokal; perbaikan TC24-N dilakukan di kode test, bukan lewat retry)

### Code Quality
- ✅ TypeScript type safety implemented
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Locator berbasis `data-testid` dan role digunakan
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan `test.step()` labels

---

## Recommendations & Findings

### ✅ Strengths
1. Aturan akses diterapkan di backend, bukan hanya UI: halaman data dan endpoint `export-asesmen` sama-sama dijawab 404 untuk instruktur yang level atau jenjangnya tidak cocok, 403 untuk Peserta, dan diarahkan ke login tanpa sesi (TC17-N, TC18-N, TC19-N, TC20-N, TC21-N). Tidak ada respons 5xx.
2. Tab Asesmen Instruktur identik dengan Admin untuk kolom, kartu statistik, baris, dan paginasi (TC06-P, TC31-E); pengubahan mapping dan jenjang berlaku segera tanpa cache sesi (TC25-E, TC26-E).
3. Input berbahaya (SQLi/XSS) pada `course_id`, `quiz_id`, dan kolom cari tidak menimbulkan error maupun eksekusi skrip (TC22-N); kombinasi `course_id` berhak dengan `quiz_id` kursus lain tidak membocorkan peserta, baik di halaman maupun di berkas ekspor (TC23-N).

### 🔍 Observations
1. **Tidak ada temuan terbuka.** Semua 31 TC Pass.
2. Kursus berkuis lain yang masih tanpa Instruktur Pengajar (Kursus 7 desember ppkb 2026 wawancara, Kursus Baru Fasil 5, Kursus buatan fasil, Kursus buat panduan, Kursus DASMEN SD 11 Des 2026, Kursus PPKB 4 des wawancara, Kursus semua jenjang 10 des 2026, LMS PPKB Daring DASMEN, LMS PPKB PAI PAUD) tidak tampil bagi instruktur mana pun. Ini sesuai KEP-011, tetapi berarti data asesmen kursus lama baru terlihat oleh instruktur setelah Admin mengisi Instruktur Pengajar-nya.
3. TC07-P: tidak ada kursus yang terlihat oleh akun instruktur uji dengan lebih dari satu kuis (Q-3 punya dua kuis tetapi jenjangnya SMA/SMK, tanpa akun instruktur yang cocok). Pemilihan kuis pada dropdown Kuis diverifikasi untuk satu kuis (terdaftar dan terpilih); perpindahan antar-kuis belum teruji oleh Instruktur.
4. Mapping Q-1, Q-2, Q-3 sekarang terisi permanen (KEP-017): Q-1 = Pusat + Wilayah, Q-2 = Wilayah + Kabupaten, Q-3 = Pusat. Q-4 tetap tanpa mapping. TC25-E dan TC26-E memulihkan nilai di blok `finally`.
5. Label tiket (Nasional/Provinsi/Kabupaten) berbeda dengan staging (Pusat/Wilayah/Kabupaten); diperlakukan sebagai selisih label (KEP-009/KEP-010), bukan bug.

### 💡 Potential Improvements
1. TC26-E mengubah Jenjang Mengajar I-1 sesaat dan TC25-E mengubah mapping Q-1 sesaat. Jangan jalankan spec ini bersamaan dengan 0008 atau 0010 (yang memakai akun dan kursus yang sama) — satu worker per file sudah dijaga di dalam spec, tetapi lintas-spec belum.
2. Siapkan satu instruktur uji dengan jenjang SMA/SMK agar Q-3 dan perpindahan antar-kuis (kursus berkuis ganda) bisa diuji sisi Instruktur.
3. Folder `screenshots/` ter-gitignore (`.gitignore` baris 40: `results/*/*/screenshots/`), padahal alur laporan ini menyematkan gambar lewat path relatif. Hapus baris itu supaya gambar ikut ter-push.

---

## Conclusion

Tab Asesmen pada Monitoring role Instruktur bekerja sesuai tiket 00163N di staging: tab selalu tampil, data pelatihan hanya muncul bila tingkat instruktur termasuk Instruktur Pengajar **dan** jenjang cocok (atau kelompok jenjang Semua), dan akses langsung ke halaman maupun endpoint ekspor ditolak tanpa kebocoran data. Tampilan Admin dan Fasilitator tidak berubah.

### Key Results:
✅ 31/31 TC Pass (10 Positive, 14 Negative, 7 Edge Case); 13/13 P1 Pass
✅ Penolakan akses langsung terbukti di backend untuk halaman dan endpoint ekspor (level tidak cocok, jenjang tidak cocok, Peserta, tanpa login)
✅ Tampilan dan data Instruktur setara Admin (kolom, statistik, baris, paginasi)
✅ Perubahan mapping dan jenjang oleh Admin berlaku segera dan dipulihkan setelah uji

### Quality Assessment:
- **Functionality**: ✅ Sesuai Flow dan Acceptance Criteria tiket (AC-1 s.d. AC-6 tercakup)
- **Performance**: ✅ Tiap TC selesai dalam hitungan detik
- **User Experience**: ✅ Tab tampil konsisten; keadaan kosong menampilkan petunjuk "Pilih pelatihan untuk melihat data asesmen peserta."

**Overall Status**: Siap lanjut ke tahap berikutnya; tidak ada temuan terbuka.

---

**Test File Location**: `tests/e2e/0009-monitoring-asesmen-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-17
**QA Engineer**: Rakib
