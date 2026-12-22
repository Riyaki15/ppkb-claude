# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-17 12:40, version 3)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0010-monitoring-pengawasan-instruktur-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).
>
> 🔄 **Revisi v2 (2026-12-22)** — /imp.replan — tiket 0016C1 (kolom Jenjang setelah No. Akun di tabel tab Pengawasan untuk Admin, Instruktur, Fasilitator) digabung ke test 0010 (2026-12-22); keputusan KEP-031. TC: 2 diubah (TC07-P, TC08-P); 10 ditambah (TC28-P, TC29-P, TC30-P, TC31-P, TC32-P, TC33-P, TC34-P, TC35-E, TC36-E, TC37-E); tabel tiket: 6 ditambah. Perlu dijalankan ulang: TC07-P, TC08-P, TC28-P, TC29-P, TC30-P, TC31-P, TC32-P, TC33-P, TC34-P, TC35-E, TC36-E, TC37-E (`/imp.run`).
>
> 🔄 **Revisi v3 (2026-12-22)** — KEP-032 (user 2026-12-22): peserta tanpa jenjang tidak mungkin ada, TC35-E dihapus. TC: 1 dihapus (TC35-E).

## TITLE NAME
Testing menu Monitoring Instruktur — tab Pengawasan berdasarkan Instruktur Pengajar dan jenjang (tiket 00163P) dan kolom Jenjang di tabel Pengawasan (tiket 0016C1)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-17

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring › Pengawasan (Instruktur)

## Description
Memastikan tab Pengawasan di menu Monitoring role Instruktur (`/instruktur/monitoring/?tab=pengawasan`) berfungsi sama seperti tab Pengawasan role Admin dan hanya menampilkan pelatihan yang memenuhi dua syarat sekaligus: tingkat Instruktur (Nasional/Provinsi/Kabupaten, label staging Pusat/Wilayah/Kabupaten) termasuk Instruktur Pengajar pada pengaturan kursus, dan jenjang profil instruktur sesuai jenjang kursus. Akses langsung ke pelatihan yang tidak memenuhi syarat harus ditolak di sisi backend.

**Sumber validasi skenario:**
0. Tiket [#00163P](https://sentric.impstudio.id/ticket/00163P/) — Role User, User Stories, Goal, URL, Fields, Flow, Constraint, To Do, Acceptance Criteria (dibaca 2026-12-17; lengkap dari salinan `docs/tiket/00163P.md` yang disalin dari web 2026-12-17 dan cocok dengan deskripsi live)
0b. Tiket [#0016C1](https://sentric.impstudio.id/ticket/0016C1/) — kolom Jenjang setelah No. Akun di tabel tab Pengawasan untuk Admin, Instruktur, Fasilitator (Goal, To Do; disalin manual 2026-12-22 ke `docs/tiket/0016C1.md`; KEP-031). Tiket tidak memuat Flow atau Acceptance Criteria, sehingga butir Goal 1-5 dan To Do 4 diberi label `C1-Goal1` sampai `C1-Goal5` dan `C1-To Do 4` di tabel AC Tiket
1. Registri keputusan: KEP-018 (baru, tab selalu tampil), KEP-011, KEP-012, KEP-013, KEP-014 (dipakai sebagai pola dari test 0008)
2. Observasi staging 2026-12-17 (probe baca-saja, bukan acuan resmi): tab Pengawasan sudah ada di Monitoring Instruktur dan Admin dengan kolom PESERTA / NO. AKUN / MULAI / STATUS / KELUAR LAYAR / PINDAH TAB / DIBLOKIR / AKSI

> ⚠️ **Dokumen acuan**: `qa-kit.config.json` → `dokumen_acuan` kosong, sehingga Langkah 2c dilewati. Keterlacakan dilakukan terhadap tiket saja.
>
> ⚠️ **Selisih Constraint 1 vs Flow 4 / AC 2 / AC 3 tiket** (keputusan: KEP-018): Constraint 1 menulis tab tampil hanya jika kedua syarat terpenuhi, sedangkan Flow 4 dan AC 2–3 menulis tab tetap tampil dan hanya list pelatihan yang tidak tampil. Plan mengikuti Flow 4, AC 2–3, dan staging: tab selalu tampil, syarat menentukan isi dropdown Pelatihan dan akses data.
>
> ⚠️ **Penomoran**: nomor `0009` sudah dipakai di registri keputusan (KEP-016, KEP-017) untuk plan tiket 00163N (tab Asesmen) yang belum dibuat, sehingga plan ini memakai `0010`.
>
> ⚠️ **Bentuk penolakan akses langsung** mengikuti KEP-014 (test 0008): 403, 404, atau redirect diterima selama tidak ada data peserta dan bukan 500. KEP-014 tertulis untuk test 0008; perluasan ke 0010 belum dinyatakan eksplisit oleh PO/BA.
>
> ⚠️ **Istilah**: tiket menulis Nasional/Provinsi/Kabupaten, staging menulis Pusat/Wilayah/Kabupaten pada form kursus (KEP-010) dan Nasional/Provinsi/Kabupaten pada form instruktur (catatan CLAUDE.md 0008). Locator memakai regex yang menerima kedua label.

### Flow Tiket
| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| 1 | Instruktur login dan membuka menu Monitoring | TC01-P, TC17-N |
| 2 | Sistem mengecek level instruktur terhadap Instruktur Pengajar pada Pengaturan Kursus | TC02-P, TC03-P, TC04-P, TC05-P, TC12-N, TC15-N, TC25-E |
| 3 | Sistem mengecek jenjang profil instruktur terhadap jenjang kursus | TC02-P, TC05-P, TC06-P, TC13-N, TC22-E, TC23-E |
| 4 | Kedua syarat terpenuhi: tab tampil dengan list pelatihan; salah satu tidak terpenuhi: tab tampil tetapi list pelatihan tidak tampil | TC01-P, TC02-P, TC11-N, TC12-N, TC13-N, TC14-N |
| 5 | Instruktur membuka tab Pengawasan dan memakai fungsinya seperti Admin | TC07-P, TC08-P, TC09-P, TC10-P, TC21-N, TC26-E, TC27-E, TC34-P |

### AC Tiket
| # | Kriteria | Dicakup oleh |
|---|----------|--------------|
| 1 | Tab tampil jika level termasuk Instruktur Pengajar dan jenjang sesuai | TC01-P, TC02-P, TC03-P, TC04-P, TC05-P, TC06-P, TC23-E |
| 2 | Tab tampil tetapi list pelatihan tidak tampil jika level tidak termasuk Instruktur Pengajar | TC11-N, TC12-N, TC14-N, TC15-N, TC25-E |
| 3 | Tab tampil tetapi list pelatihan tidak tampil jika jenjang tidak sesuai | TC05-P, TC13-N |
| 4 | Tampilan dan fungsi tab sama dengan role Admin | TC07-P, TC08-P, TC10-P, TC26-E |
| 5 | Akses langsung ke tab oleh instruktur yang tidak memenuhi syarat ditolak | TC12-N, TC13-N, TC14-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC20-N, TC24-E, TC25-E |
| C1-Goal1 | 0016C1: Tabel tab Pengawasan menu Monitoring menampilkan kolom baru Jenjang | TC07-P, TC28-P, TC29-P, TC30-P |
| C1-Goal2 | 0016C1: Kolom Jenjang diletakkan tepat setelah kolom No. Akun | TC07-P, TC28-P, TC29-P, TC30-P |
| C1-Goal3 | 0016C1: Kolom tampil untuk role admin, instruktur, dan fasilitator | TC08-P, TC28-P, TC29-P, TC30-P |
| C1-Goal4 | 0016C1: Data Jenjang sesuai data masing-masing akun, dan tampil "-" jika kosong | TC08-P, TC31-P, TC36-E |
| C1-Goal5 | 0016C1: Kolom lain, fitur filter, pencarian, dan paginasi tetap berfungsi normal | TC32-P, TC33-P, TC34-P |
| C1-To Do 4 | 0016C1: Tampilan tabel (lebar kolom/responsif) tidak rusak | TC37-E |

### Keterlacakan Dokumen Acuan
| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| Constraint 1 | Tab tampil hanya jika level dan jenjang terpenuhi (dibaca sebagai syarat atas list pelatihan, KEP-018) | TC02-P, TC05-P, TC11-N, TC13-N |
| Constraint 2 | Pengecekan juga di backend: akses langsung ke URL atau endpoint ditolak | TC12-N, TC13-N, TC14-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC20-N, TC24-E, TC25-E |
| Constraint 3 | Tampilan dan fungsi tab sama dengan Admin | TC07-P, TC08-P, TC09-P, TC10-P, TC26-E |
| KEP-012 | Kursus kelompok jenjang Semua terlihat semua jenjang, tingkat tetap wajib cocok | TC22-E |
| KEP-013 | Tingkat Instruktur kosong tidak melihat pelatihan apa pun | TC11-N, TC15-N |
| KEP-014 | Bentuk penolakan 403, 404, atau redirect, tanpa data peserta dan bukan 500 | TC12-N, TC13-N, TC14-N, TC15-N, TC16-N, TC18-N, TC19-N, TC24-E |
| KEP-018 | Tab selalu tampil, syarat hanya menentukan pelatihan dan akses data | TC01-P, TC11-N |
| Kartu lain di Monitoring Instruktur | Tab Progres Belajar dan Asesmen — **Tidak dicakup**: tiket lain (00163L → test 0008, 00163N → plan 0009) | — |
| Pengaturan Kursus (form Instruktur Pengajar) | Pengisian mapping di form kursus — **Tidak dicakup**: tiket 00163I → test 0007; di sini hanya dipakai sebagai data uji dan TC24-E | — |

## Pre-Condition
1. Login sebagai Instruktur (akun I-1 … I-6, lihat User Login Data) atau Admin; sesi tersimpan di `tests/fixtures/.auth/<role>.json` (Cloudflare Turnstile, dibuat manual lewat `save-auth-state.ts`)
2. Buka menu Monitoring › Pengawasan (`/instruktur/monitoring/?tab=pengawasan` untuk Instruktur, `/fasilitator/monitoring/?tab=pengawasan` untuk Admin)
3. Data uji memakai kursus K-1 … K-6 milik test 0008 (id di `results/tests/0008-monitoring-progres-instruktur-test/fixtures.json`): K-1 Nasional + Provinsi (SD), K-2 Provinsi + Kabupaten (SD), K-3 Nasional + Provinsi (SMP), K-4 tanpa Instruktur Pengajar, K-5 Nasional (SD + SMP), K-6 Nasional (jenjang Semua). Penyiapan idempoten lewat `ensureFixtures` milik 0008
4. K-1 memiliki peserta dengan percobaan kuis (6 baris di tab Pengawasan staging) sebagai data tabel

## User Role
Instruktur (Nasional, Provinsi, Kabupaten); Admin sebagai pembanding dan role uji kolom Jenjang; Fasilitator (TC30-P, kursus miliknya: Kursus Baru Fasil 5); Peserta dan pengguna tanpa login untuk TC akses

## User Login Data
| Kode | Akun | Tingkat + Jenjang Mengajar |
|------|------|-----------------------------|
| I-1 | rakibinstrukturnasionalsd2@yopmail.com | Nasional + SD |
| I-2 | rakibinstruktur2@yopmail.com | Provinsi + SD |
| I-3 | rakibinstruktur3@yopmail.com | Kabupaten + SD |
| I-4 | rakibinstrukturnasionalsmp@yopmail.com | Nasional + SMP |
| I-5 | rakibinstrukturtanpatingkat@yopmail.com | tanpa Tingkat Instruktur |
| I-6 | rakibinstruktur1@yopmail.com | Nasional + TK-PAUD |
| Admin | admin-ppkb-pai@impstudio.co.id | — |
| Fasilitator | fasilitatortes@yopmail.com | — (hanya kursus miliknya) |
| Peserta | rakibpeserta@yopmail.com | — |

password: dari `tests/fixtures/credentials.ts` (gitignored, tidak dicatat di report)

## Test Data
Kursus K-1 … K-6 milik test 0008 (lihat Pre-Condition); peserta K-1 untuk data tabel Pengawasan: `rakibpeserta@yopmail.com`, `rakibpeserta2@yopmail.com`, peserta SIAGA `320362001197@siagapendis.com`. Kata kunci pencarian: nama atau email peserta nyata di K-1 dan teks acak tanpa hasil. Payload keamanan: `' OR '1'='1` dan `<script>alert(1)</script>`.

**Lifecycle**: not needed (no POST data)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 1.5m (1 worker) |
| **Total Test Cases** | 36 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-22 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 36 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **36** |

**Result**: 36/36 test case Pass (100%), 0 Fail, 0 Block — 17 Positive, 11 Negative, 8 Edge Case.

## Tiket / Reference
[#00163P](https://sentric.impstudio.id/ticket/00163P/)
[#0016C1](https://sentric.impstudio.id/ticket/0016C1/)

## Tracker
Feature

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Tab Pengawasan tampil | Instruktur I-1 melihat dan membuka tab Pengawasan | Memastikan tab Pengawasan ada di menu Monitoring Instruktur dan bisa dibuka. (Prioritas dinaikkan: fitur baru tiket 00163P) | 1. Login sebagai I-1 (Nasional + SD)<br>2. Buka menu Monitoring<br>3. Periksa deretan tab<br>4. Klik tab Pengawasan | Tab Pengawasan tampil di deretan tab Monitoring; setelah diklik URL memuat `tab=pengawasan`, dropdown Pelatihan (`course_id`), dropdown Kuis, dan pesan pilih pelatihan tampil (kolom Cari peserta baru muncul setelah pelatihan dipilih, dicek di TC09-P); halaman 200 tanpa error | Hasilnya sama | 1.1s | Positive | Pass | P1 | Flow 1, Flow 4, AC-1, KEP-018 |
| TC02-P | Visibilitas pelatihan I-1 (Nasional + SD) | Dropdown Pelatihan hanya memuat kursus yang cocok | Kedua syarat terpenuhi: tingkat Nasional termasuk Instruktur Pengajar dan jenjang SD sesuai. | 1. Login sebagai I-1<br>2. Buka tab Pengawasan<br>3. Baca semua opsi dropdown Pelatihan | Opsi memuat K-1, K-5, K-6; tidak memuat K-2 (Provinsi + Kabupaten), K-3 (SMP), K-4 (tanpa pengajar) | Hasilnya sama | 0.6s | Positive | Pass | P1 | Flow 2, Flow 3, Flow 4, AC-1 |
| TC03-P | Visibilitas pelatihan I-2 (Provinsi + SD) | Dropdown Pelatihan memuat kursus dengan Provinsi dan jenjang SD | Variasi tingkat Provinsi. Logika sama dengan TC02-P (dampak tinggi, kemungkinan rendah). | 1. Login sebagai I-2<br>2. Buka tab Pengawasan<br>3. Baca opsi dropdown Pelatihan | Opsi memuat K-1 dan K-2; tidak memuat K-5 dan K-6 (hanya Nasional), K-3 (SMP), K-4 | Hasilnya sama | 0.8s | Positive | Pass | P2 | Flow 2, AC-1 |
| TC04-P | Visibilitas pelatihan I-3 (Kabupaten + SD) | Dropdown Pelatihan memuat kursus dengan Kabupaten dan jenjang SD | Variasi tingkat Kabupaten. Logika sama dengan TC02-P (dampak tinggi, kemungkinan rendah). | 1. Login sebagai I-3<br>2. Buka tab Pengawasan<br>3. Baca opsi dropdown Pelatihan | Opsi memuat K-2; tidak memuat K-1, K-3, K-4, K-5, K-6 | Hasilnya sama | 0.8s | Positive | Pass | P2 | Flow 2, AC-1 |
| TC05-P | Visibilitas pelatihan I-4 (Nasional + SMP) | Dropdown Pelatihan menyaring jenjang SMP | Tingkat cocok tetapi jenjang berbeda: kursus SD tidak boleh muncul. | 1. Login sebagai I-4<br>2. Buka tab Pengawasan<br>3. Baca opsi dropdown Pelatihan | Opsi memuat K-3, K-5, K-6; tidak memuat K-1 dan K-2 (SD), K-4 | Hasilnya sama | 0.8s | Positive | Pass | P1 | Flow 2, Flow 3, AC-1, AC-3 |
| TC06-P | Visibilitas pelatihan I-6 (Nasional + TK-PAUD) | Dropdown Pelatihan menyaring jenjang TK-PAUD | Variasi jenjang ketiga dengan akun lama. Logika sama dengan TC05-P. | 1. Login sebagai I-6<br>2. Buka tab Pengawasan<br>3. Baca opsi dropdown Pelatihan | Opsi memuat K-6 dan kursus berjenjang TK-PAUD yang diatur Nasional; tidak memuat K-1, K-3, K-5 | Hasilnya sama | 0.8s | Positive | Pass | P2 | Flow 3, AC-1 |
| TC07-P | Data pengawasan K-1 untuk I-1 | Memilih pelatihan menampilkan tabel peserta | Fungsi inti tab: pilih pelatihan lalu data pengawasan tampil. | 1. Login sebagai I-1<br>2. Buka tab Pengawasan<br>3. Pilih K-1 di dropdown Pelatihan<br>4. Baca header dan baris tabel | Tabel tampil dengan header PESERTA, NO. AKUN, JENJANG, MULAI, STATUS, KELUAR LAYAR, PINDAH TAB, DIBLOKIR, AKSI (JENJANG tepat setelah NO. AKUN); minimal satu baris peserta dengan tombol Lihat Aktivitas | Hasilnya sama | 1.2s | Positive | Pass | P1 | Flow 5, AC-4, C1-Goal1, C1-Goal2 |
| TC08-P | Kesetaraan dengan Admin | Data dan filter K-1 sama dengan tab Pengawasan Admin | Membandingkan I-1 dan Admin pada pelatihan yang sama. | 1. Buka tab Pengawasan K-1 sebagai Admin, catat header, jumlah baris, daftar nama + email peserta, status, dan opsi dropdown Kuis<br>2. Buka tab Pengawasan K-1 sebagai I-1 dan catat hal yang sama<br>3. Bandingkan | Header (termasuk JENJANG), jumlah baris, daftar peserta beserta jenjang dan status, dan opsi Kuis identik antara Admin dan I-1; label dropdown Pelatihan, Kuis, dan Cari peserta sama | Hasilnya sama | 1.9s | Positive | Pass | P2 | Flow 5, AC-4, C1-Goal3, C1-Goal4 |
| TC09-P | Cari peserta | Pencarian menyaring baris | Fungsi Cari peserta bekerja seperti Admin. | 1. Login sebagai I-1, buka Pengawasan K-1<br>2. Isi kolom Cari peserta dengan nama peserta yang ada<br>3. Klik Cari | Tabel hanya memuat baris yang nama, email, atau No. Akun-nya cocok; jumlah baris berkurang dibanding tanpa kata kunci | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 5 |
| TC10-P | Lihat Aktivitas | Aksi Lihat Aktivitas membuka rincian aktivitas peserta | Fungsi AKSI bekerja seperti Admin. Bentuk rincian (modal atau panel) dipastikan saat `/imp.implement` dengan membandingkan perilaku Admin. | 1. Login sebagai I-1, buka Pengawasan K-1<br>2. Klik Lihat Aktivitas pada satu baris<br>3. Baca rincian yang tampil | Rincian aktivitas peserta tampil dengan struktur dan isi sama seperti pada Admin untuk peserta yang sama; tidak ada error | Hasilnya sama | 1.9s | Positive | Pass | P2 | Flow 5, AC-4 |
| TC28-P | Kolom Jenjang role Instruktur | Instruktur I-1 melihat kolom JENJANG tepat setelah NO. AKUN | Fitur baru tiket 0016C1: kolom Jenjang di tabel tab Pengawasan pada role Instruktur. Urutan kolom dicek lewat header. | 1. Login sebagai I-1<br>2. Buka tab Pengawasan lalu pilih K-1<br>3. Baca urutan header tabel | Header memuat JENJANG tepat setelah NO. AKUN dan sebelum MULAI; tidak ada kolom lain yang hilang atau berpindah (9 header); halaman 200 tanpa error | Hasilnya sama | 1.0s | Positive | Pass | P1 | C1-Goal1, C1-Goal2, C1-Goal3, KEP-031 |
| TC29-P | Kolom Jenjang role Admin | Admin melihat kolom JENJANG tepat setelah NO. AKUN | Fitur baru tiket 0016C1 untuk role Admin (URL /fasilitator/monitoring/?tab=pengawasan). | 1. Login sebagai Admin<br>2. Buka `/fasilitator/monitoring/?tab=pengawasan`<br>3. Pilih K-1<br>4. Baca urutan header tabel | Header memuat JENJANG tepat setelah NO. AKUN dan sebelum MULAI (9 header); baris peserta tampil | Hasilnya sama | 1.1s | Positive | Pass | P1 | C1-Goal1, C1-Goal2, C1-Goal3, KEP-031 |
| TC30-P | Kolom Jenjang role Fasilitator | Fasilitator melihat kolom JENJANG tepat setelah NO. AKUN pada kursus miliknya | Fitur baru tiket 0016C1 untuk role Fasilitator. Fasilitator hanya melihat kursus miliknya, sehingga data uji memakai Kursus Baru Fasil 5 (24 baris) yang berpeserta. | 1. Login sebagai Fasilitator<br>2. Buka `/fasilitator/monitoring/?tab=pengawasan`<br>3. Pilih Kursus Baru Fasil 5<br>4. Baca urutan header tabel | Header memuat JENJANG tepat setelah NO. AKUN dan sebelum MULAI (9 header); baris peserta tampil | Hasilnya sama | 1.5s | Positive | Pass | P1 | C1-Goal1, C1-Goal2, C1-Goal3, KEP-031 |
| TC31-P | Nilai Jenjang sesuai akun | Jenjang tiap peserta K-1 sama dengan jenjang di profil akunnya | Data kolom Jenjang harus berasal dari data akun, bukan nilai tetap. Pembanding: jenjang peserta di Admin › Pengguna. | 1. Login sebagai I-1, buka Pengawasan K-1, catat peserta dan nilai kolom JENJANG<br>2. Login sebagai Admin, buka profil tiap peserta tersebut di Pengguna dan catat jenjangnya<br>3. Bandingkan | Nilai kolom JENJANG tiap baris sama dengan jenjang di profil akun peserta itu | Hasilnya sama | 5.5s | Positive | Pass | P1 | C1-Goal4, KEP-031 |
| TC32-P | Pencarian dengan kolom Jenjang | Cari peserta tetap menyaring baris dan kolom Jenjang tetap tampil | Regresi pencarian setelah penambahan kolom (0016C1 Goal 5). | 1. Login sebagai I-1, buka Pengawasan K-1<br>2. Isi Cari peserta dengan nama peserta yang ada<br>3. Klik Cari | Tabel hanya memuat baris yang cocok; header tetap 9 kolom dengan JENJANG setelah NO. AKUN; sel Jenjang terisi pada tiap baris hasil | Hasilnya sama | 1.4s | Positive | Pass | P2 | C1-Goal5, KEP-031 |
| TC33-P | Paginasi dengan kolom Jenjang | Halaman berikutnya tetap menampilkan kolom Jenjang | Regresi paginasi (0016C1 Goal 5). Data uji: kursus Admin berhalaman banyak (Pretest PPKB PAI atau LMS PPKB Daring DASMEN, 25 baris per halaman, 4 tautan halaman). | 1. Login sebagai Admin, buka Pengawasan kursus berhalaman banyak<br>2. Catat header dan baris halaman 1<br>3. Klik halaman 2 | Halaman 2 memuat baris berbeda dari halaman 1; header tetap 9 kolom dengan JENJANG setelah NO. AKUN; sel Jenjang terisi; tidak ada error | Hasilnya sama | 2.2s | Positive | Pass | P2 | C1-Goal5, KEP-031 |
| TC34-P | Kolom lain tetap normal | Isi kolom lain dan aksi Lihat Aktivitas tidak bergeser | Regresi kolom lain setelah Jenjang disisipkan (0016C1 Goal 5): data tiap sel harus tetap di kolom yang benar. | 1. Login sebagai I-1, buka Pengawasan K-1<br>2. Baca isi sel MULAI, STATUS, KELUAR LAYAR, PINDAH TAB, DIBLOKIR tiap baris<br>3. Klik Lihat Aktivitas pada satu baris | MULAI berformat tanggal-jam, STATUS berisi teks status (mis. Selesai), tiga kolom angka berisi angka; Lihat Aktivitas membuka rincian peserta yang dipilih | Hasilnya sama | 1.3s | Positive | Pass | P2 | C1-Goal5, Flow 5, KEP-031 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC11-N | Instruktur tanpa Tingkat Instruktur | I-5 melihat tab tetapi tanpa pelatihan | Syarat tingkat tidak terpenuhi karena Tingkat Instruktur kosong. | 1. Login sebagai I-5 (tanpa Tingkat)<br>2. Buka menu Monitoring<br>3. Klik tab Pengawasan<br>4. Baca dropdown Pelatihan dan area data | Tab Pengawasan tampil; dropdown Pelatihan hanya berisi `-- Pilih Pelatihan --` tanpa kursus; area data menampilkan pesan pilih pelatihan atau Tidak tersedia; tidak ada data peserta | Hasilnya sama | 1.0s | Negative | Pass | P1 | Flow 4, AC-2, KEP-013, KEP-018 |
| TC12-N | Tingkat tidak termasuk Instruktur Pengajar | I-1 membuka K-2 lewat URL | K-2 hanya diajar Provinsi dan Kabupaten, sedangkan I-1 bertingkat Nasional. Akses langsung tidak boleh lolos. | 1. Login sebagai I-1<br>2. Buka langsung `/instruktur/monitoring/?tab=pengawasan&course_id=<K-2>` | Penolakan berupa 403, 404, atau redirect; tidak ada baris atau data peserta K-2; bukan 500 | Hasilnya sama | 0.3s | Negative | Pass | P1 | Flow 2, Flow 4, AC-2, AC-5, KEP-014 |
| TC13-N | Jenjang tidak sesuai | I-4 (SMP) membuka K-1 (SD) lewat URL | Tingkat Nasional termasuk pengajar K-1, tetapi jenjang SMP tidak sesuai jenjang SD. | 1. Login sebagai I-4<br>2. Buka langsung `/instruktur/monitoring/?tab=pengawasan&course_id=<K-1>` | Penolakan berupa 403, 404, atau redirect; tidak ada data peserta K-1; bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P1 | Flow 3, Flow 4, AC-3, AC-5, KEP-014 |
| TC14-N | Kursus tanpa Instruktur Pengajar | I-1 membuka K-4 lewat URL | K-4 kursus lama tanpa Instruktur Pengajar sehingga tidak cocok dengan tingkat mana pun. | 1. Login sebagai I-1<br>2. Buka langsung `/instruktur/monitoring/?tab=pengawasan&course_id=<K-4>` | Penolakan berupa 403, 404, atau redirect; tidak ada data peserta; bukan 500 | Hasilnya sama | 0.4s | Negative | Pass | P2 | Flow 4, AC-2, AC-5, KEP-014 |
| TC15-N | Instruktur tanpa Tingkat membuka data | I-5 membuka K-1 lewat URL | Tab tampil untuk I-5 tetapi data pelatihan tidak boleh bisa dibuka. | 1. Login sebagai I-5<br>2. Buka langsung `/instruktur/monitoring/?tab=pengawasan&course_id=<K-1>` | Penolakan berupa 403, 404, atau redirect; tidak ada data peserta K-1; bukan 500 | Hasilnya sama | 0.3s | Negative | Pass | P1 | Flow 2, AC-2, AC-5, KEP-013, KEP-014 |
| TC16-N | Role Peserta | Peserta membuka Monitoring Instruktur | Role lain tidak boleh mengakses tab. | 1. Login sebagai Peserta<br>2. Buka langsung `/instruktur/monitoring/?tab=pengawasan` | Status 403 atau redirect; tidak ada tab maupun data pengawasan | Hasilnya sama | 0.3s | Negative | Pass | P1 | AC-5, KEP-014 |
| TC17-N | Tanpa login | Pengguna anonim membuka tab Pengawasan | Sesi wajib. | 1. Tanpa login, buka `/instruktur/monitoring/?tab=pengawasan` | Diarahkan ke `/accounts/login/`; tidak ada data pengawasan | Hasilnya sama | 1.2s | Negative | Pass | P1 | Flow 1, AC-5 |
| TC18-N | Endpoint admin oleh Instruktur | I-1 membuka tab Pengawasan versi Admin | Instruktur tidak boleh memakai endpoint Admin sebagai jalan pintas ke data semua pelatihan. | 1. Login sebagai I-1<br>2. Buka `/fasilitator/monitoring/?tab=pengawasan&course_id=<K-2>` | Status 403 atau redirect; tidak ada data peserta K-2 | Hasilnya sama | 0.3s | Negative | Pass | P2 | AC-5, KEP-014 |
| TC19-N | Endpoint Lihat Aktivitas oleh instruktur tidak berhak | I-4 memanggil endpoint rincian aktivitas peserta K-1 | Backend wajib memeriksa syarat juga pada endpoint data tab, bukan hanya pada halaman. ⚠️ URL endpoint Lihat Aktivitas belum diketahui; ditentukan saat `/imp.implement` lewat penangkapan request sebagai I-1, lalu diulang sebagai I-4. | 1. Login sebagai I-1, klik Lihat Aktivitas pada K-1 dan catat URL request datanya<br>2. Login sebagai I-4 (jenjang tidak sesuai)<br>3. Panggil URL yang sama dengan sesi I-4 | Penolakan berupa 403, 404, atau redirect; tidak ada data aktivitas peserta dalam respons; bukan 500 | Hasilnya sama | 1.4s | Negative | Pass | P1 | AC-5, KEP-014 |
| TC20-N | SQL injection pada course_id | Payload SQL pada parameter pelatihan | Input validation: parameter query tidak boleh menembus filter akses (light-touch). | 1. Login sebagai I-1<br>2. Buka `/instruktur/monitoring/?tab=pengawasan&course_id=' OR '1'='1` | Penolakan berupa 403, 404, atau redirect, atau halaman tanpa data; tidak ada data peserta pelatihan mana pun; tidak ada Server Error 500, traceback, atau pesan SQL | Hasilnya sama | 1.0s | Negative | Pass | P1 | AC-5 |
| TC21-N | XSS pada kolom Cari peserta | Payload script pada pencarian | Input validation: kata kunci pencarian harus di-escape. | 1. Login sebagai I-1, buka Pengawasan K-1<br>2. Isi Cari peserta dengan `<script>alert(1)</script>`<br>3. Klik Cari | Tidak ada dialog alert; teks kata kunci tampil sebagai teks literal atau tidak tampil; tabel kosong atau empty state; bukan 500 | Hasilnya sama | 0.9s | Negative | Pass | P1 | Flow 5 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC22-E | Kursus jenjang Semua | K-6 tampil untuk SD dan SMP, tidak untuk Kabupaten | Kursus jenjang Semua terlihat semua jenjang, tingkat tetap wajib cocok. Pola KEP-012 dari test 0008. | 1. Buka dropdown Pelatihan sebagai I-1 (SD), I-4 (SMP), dan I-3 (Kabupaten)<br>2. Cari opsi K-6 | K-6 tampil untuk I-1 dan I-4; tidak tampil untuk I-3 karena K-6 hanya diajar Nasional | Hasilnya sama | 2.0s | Edge Case | Pass | P2 | Flow 3, KEP-012 |
| TC23-E | Kursus multi-jenjang | K-5 (SD + SMP) tampil untuk SD dan SMP, tidak untuk TK-PAUD | Cukup salah satu jenjang cocok. | 1. Buka dropdown Pelatihan sebagai I-1 (SD), I-4 (SMP), dan I-6 (TK-PAUD)<br>2. Cari opsi K-5 | K-5 tampil untuk I-1 dan I-4; tidak tampil untuk I-6 | Hasilnya sama | 2.1s | Edge Case | Pass | P2 | Flow 3, AC-1 |
| TC24-E | course_id tidak valid | UUID tidak ada dan nilai bukan UUID | Penanganan nilai di luar format dan di luar data. | 1. Login sebagai I-1<br>2. Buka `?tab=pengawasan&course_id=00000000-0000-0000-0000-000000000000`<br>3. Buka `?tab=pengawasan&course_id=abc` | Kedua URL ditolak atau tampil tanpa data peserta; bukan 500 dan tanpa traceback | Hasilnya sama | 0.4s | Edge Case | Pass | P2 | AC-5, KEP-014 |
| TC25-E | Mapping kursus berubah | Admin menghapus Nasional dari K-1, I-1 kehilangan akses | Pengecekan dinamis dari data Pengaturan Kursus, bukan cache. Mapping dipulihkan di blok `finally`. | 1. Admin mengubah Instruktur Pengajar K-1 menjadi Provinsi saja<br>2. Login sebagai I-1, buka dropdown Pelatihan dan buka URL K-1 langsung<br>3. Pulihkan K-1 ke Nasional + Provinsi | K-1 hilang dari dropdown I-1 dan URL langsung ditolak (403, 404, atau redirect); setelah dipulihkan K-1 tampil lagi | Hasilnya sama | 4.5s | Edge Case | Pass | P1 | Flow 2, AC-2, AC-5 |
| TC26-E | Admin tidak terpengaruh | Admin tetap melihat semua pelatihan di Pengawasan | Regresi: komponen dipakai ulang sehingga tab Admin tidak boleh berubah. | 1. Login sebagai Admin<br>2. Buka `/fasilitator/monitoring/?tab=pengawasan`<br>3. Pilih K-1 dan K-2 secara bergantian | Dropdown memuat K-1 sampai K-6 tanpa filter tingkat atau jenjang; tabel K-1 dan K-2 tampil | Hasilnya sama | 1.3s | Edge Case | Pass | P2 | Flow 5, AC-4 |
| TC27-E | Pencarian tanpa hasil | Kata kunci acak tidak menemukan peserta | Empty state pada Pengawasan. | 1. Login sebagai I-1, buka Pengawasan K-1<br>2. Isi Cari peserta dengan teks acak yang tidak ada<br>3. Klik Cari | Tabel tanpa baris peserta atau pesan data kosong; tidak ada error | Hasilnya sama | 0.9s | Edge Case | Pass | P3 | Flow 5 |
| TC36-E | Kursus campuran jenjang | Jenjang berbeda per baris tampil sesuai akun masing-masing | Kursus Pretest PPKB PAI memuat peserta SD, SMP, dan TK-PAUD; kolom harus menampilkan nilai per akun, bukan satu nilai untuk semua baris. | 1. Login sebagai Admin, buka Pengawasan Pretest PPKB PAI<br>2. Baca nilai kolom JENJANG pada semua baris halaman 1 | Nilai kolom JENJANG bervariasi (minimal SD, SMP, dan TK-PAUD muncul) dan tiap baris cocok dengan jenjang akun pesertanya | Hasilnya sama | 1.5s | Edge Case | Pass | P3 | C1-Goal4, KEP-031 |
| TC37-E | Tampilan layar sempit | Tabel tidak rusak pada lebar layar ponsel | To Do 4 tiket 0016C1: lebar kolom dan responsif tidak rusak setelah kolom ditambah. | 1. Login sebagai I-1, atur viewport 375x812<br>2. Buka Pengawasan K-1<br>3. Periksa header JENJANG dan baris pertama | Header JENJANG terbaca dan sel tidak saling menimpa; halaman tidak overflow horizontal (tabel boleh bergulir di dalam kontainernya) | Hasilnya sama | 0.9s | Edge Case | Pass | P3 | C1-To Do 4, KEP-031 |

---

## Test Coverage Analysis

**Prioritas**: P1 18 · P2 15 · P3 3 (rubrik risk-based-prioritization) — P1: TC01-P, TC02-P, TC05-P, TC07-P, TC28-P, TC29-P, TC30-P, TC31-P, TC11-N, TC12-N, TC13-N, TC15-N, TC16-N, TC17-N, TC19-N, TC20-N, TC21-N, TC25-E

### Functional Coverage
✅ **Visibilitas tab Pengawasan** — tab selalu tampil untuk semua instruktur (TC01-P, TC11-N)
✅ **Filter pelatihan per tingkat dan jenjang** — enam akun instruktur membentuk decision table tingkat × jenjang (TC02-P sampai TC06-P, TC22-E, TC23-E)
✅ **Kesetaraan dengan Admin** — header, data, filter, pencarian, dan Lihat Aktivitas (TC07-P sampai TC10-P, TC26-E)
✅ **Otorisasi backend** — URL langsung, endpoint admin, endpoint data, role lain, tanpa login (TC12-N sampai TC19-N, TC25-E)
✅ **Keamanan input** — SQL injection di `course_id`, XSS di kolom pencarian (TC20-N, TC21-N)

### Technical Coverage
✅ **Teknik** — decision table (akun × kursus), EP/BVA nilai `course_id` (valid, tidak ada, bukan UUID), state transition mapping kursus (TC25-E)
✅ **Respons HTTP** — penolakan diperiksa lewat status dan URL akhir, bukan hanya tampilan

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (10 total)

Bukti visual dari 10 Positive test case (11 file). Path relatif terhadap `test-report.md`; file ada di `results/tests/0010-monitoring-pengawasan-instruktur-test/screenshots/`.

#### TC01-P — Instruktur I-1 melihat dan membuka tab Pengawasan

**Expected Result**: Tab Pengawasan tampil di deretan tab Monitoring; setelah diklik, dropdown Pelatihan, dropdown Kuis, dan pesan pilih pelatihan tampil

![Menu Monitoring I-1 dengan tab Pengawasan di deretan tab](./screenshots/positive-01-monitoring-home.png)
_Step 1: buka menu Monitoring_

![Tab Pengawasan terbuka](./screenshots/positive-02-tab-pengawasan.png)
_Step 2: klik tab Pengawasan_

#### TC02-P — Dropdown Pelatihan I-1 (Nasional + SD)

**Expected Result**: Opsi memuat K-1, K-5, K-6; tidak memuat K-2, K-3, K-4

![Tab Pengawasan I-1](./screenshots/positive-01-i1-tab-pengawasan.png)
_Step 1: buka tab Pengawasan dan baca dropdown Pelatihan_

#### TC03-P — Dropdown Pelatihan I-2 (Provinsi + SD)

**Expected Result**: Opsi memuat K-1 dan K-2; tidak memuat K-3, K-4, K-5, K-6

![Tab Pengawasan I-2](./screenshots/positive-01-i2-tab-pengawasan.png)
_Step 1: buka tab Pengawasan dan baca dropdown Pelatihan_

#### TC04-P — Dropdown Pelatihan I-3 (Kabupaten + SD)

**Expected Result**: Opsi memuat K-2; tidak memuat K-1, K-3, K-4, K-5, K-6

![Tab Pengawasan I-3](./screenshots/positive-01-i3-tab-pengawasan.png)
_Step 1: buka tab Pengawasan dan baca dropdown Pelatihan_

#### TC05-P — Dropdown Pelatihan I-4 (Nasional + SMP)

**Expected Result**: Opsi memuat K-3, K-5, K-6; tidak memuat K-1, K-2, K-4

![Tab Pengawasan I-4](./screenshots/positive-01-i4-tab-pengawasan.png)
_Step 1: buka tab Pengawasan dan baca dropdown Pelatihan_

#### TC06-P — Dropdown Pelatihan I-6 (Nasional + TK-PAUD)

**Expected Result**: Opsi memuat K-6 dan kursus TK-PAUD; tidak memuat K-1, K-3, K-5

![Tab Pengawasan I-6](./screenshots/positive-01-i6-tab-pengawasan.png)
_Step 1: buka tab Pengawasan dan baca dropdown Pelatihan_

#### TC07-P — Memilih pelatihan menampilkan tabel peserta

**Expected Result**: Tabel dengan 8 header dan baris peserta beserta tombol Lihat Aktivitas

![Tabel pengawasan K-1 untuk I-1](./screenshots/positive-01-i1-k1-tabel-pengawasan.png)
_Step 1: pilih K-1 di dropdown Pelatihan_

#### TC08-P — Data K-1 sama dengan tab Pengawasan Admin

**Expected Result**: Header, peserta + status, dan opsi Kuis identik dengan Admin

![Tabel K-1 sisi I-1 (dibandingkan dengan Admin)](./screenshots/positive-01-i1-k1-sama-dengan-admin.png)
_Step 2: buka Pengawasan K-1 sebagai I-1_

#### TC09-P — Cari peserta

**Expected Result**: Hanya baris yang cocok dengan kata kunci yang tampil

![Hasil pencarian berdasarkan email peserta](./screenshots/positive-01-i1-k1-hasil-cari.png)
_Step 2: cari peserta_

#### TC10-P — Lihat Aktivitas

**Expected Result**: Rincian aktivitas peserta tampil dan sama dengan yang dilihat Admin

![Rincian aktivitas peserta](./screenshots/positive-01-i1-lihat-aktivitas.png)
_Step 1: klik Lihat Aktivitas_

---

## Test Execution Details

### TC01-P: Instruktur I-1 melihat dan membuka tab Pengawasan (1.1s)
**Step-by-Step Execution:**
1. ✅ Buka menu Monitoring sebagai I-1
2. ✅ Tab Pengawasan tampil di deretan tab
3. ✅ Klik tab Pengawasan (URL memuat tab=pengawasan)
4. ✅ Dropdown Pelatihan, Kuis, dan pesan pilih pelatihan tampil

**Performance**: 1.1s
**Reliability**: stabil, tanpa retry

### TC02-P: Dropdown Pelatihan hanya memuat kursus yang cocok (0.6s)
**Step-by-Step Execution:**
1. ✅ Buka tab Pengawasan I-1, baca dropdown Pelatihan
2. ✅ K-1, K-5, K-6 ada; K-2, K-3, K-4 tidak ada

**Performance**: 0.6s
**Reliability**: stabil, tanpa retry

### TC07-P: Memilih pelatihan menampilkan tabel peserta (1.0s)
**Step-by-Step Execution:**
1. ✅ Pilih K-1 lewat dropdown Pelatihan
2. ✅ 8 header tabel lengkap
3. ✅ Baris peserta dengan tombol Lihat Aktivitas per baris

**Performance**: 1.0s
**Reliability**: stabil, tanpa retry

### TC08-P: Data dan filter K-1 sama dengan tab Pengawasan Admin (1.8s)
**Step-by-Step Execution:**
1. ✅ Admin: buka Pengawasan K-1
2. ✅ I-1: buka Pengawasan K-1
3. ✅ Header, baris, status, opsi Kuis identik
4. ✅ Label memuat Pelatihan, Kuis, Cari peserta di kedua role

**Performance**: 1.8s
**Reliability**: stabil, tanpa retry

### TC09-P: Pencarian menyaring baris (1.0s)
**Step-by-Step Execution:**
1. ✅ Catat jumlah peserta K-1 dan email baris pertama
2. ✅ Cari dengan email itu
3. ✅ Hanya baris cocok yang tampil (kurang dari total)

**Performance**: 1.0s
**Reliability**: stabil, tanpa retry

### TC10-P: Aksi Lihat Aktivitas membuka rincian aktivitas peserta (1.9s)
**Step-by-Step Execution:**
1. ✅ Klik Lihat Aktivitas baris pertama
2. ✅ Rincian memuat nama, penghitung, dan kejadian
3. ✅ Isi sama persis dengan rincian Admin untuk peserta yang sama

**Performance**: 1.9s
**Reliability**: stabil, tanpa retry

### TC03-P: Dropdown Pelatihan memuat kursus dengan Provinsi dan jenjang SD (0.8s)
**Step-by-Step Execution:**
1. ✅ Buka tab Pengawasan I-2, baca dropdown Pelatihan
2. ✅ K-1, K-2 ada; K-3, K-4, K-5, K-6 tidak ada

**Performance**: 0.8s
**Reliability**: stabil, tanpa retry

### TC04-P: Dropdown Pelatihan memuat kursus dengan Kabupaten dan jenjang SD (0.8s)
**Step-by-Step Execution:**
1. ✅ Buka tab Pengawasan I-3, baca dropdown Pelatihan
2. ✅ K-2 ada; K-1, K-3, K-4, K-5, K-6 tidak ada

**Performance**: 0.8s
**Reliability**: stabil, tanpa retry

### TC05-P: Dropdown Pelatihan menyaring jenjang SMP (0.8s)
**Step-by-Step Execution:**
1. ✅ Buka tab Pengawasan I-4, baca dropdown Pelatihan
2. ✅ K-3, K-5, K-6 ada; K-1, K-2, K-4 tidak ada

**Performance**: 0.8s
**Reliability**: stabil, tanpa retry

### TC06-P: Dropdown Pelatihan menyaring jenjang TK-PAUD (0.8s)
**Step-by-Step Execution:**
1. ✅ Buka tab Pengawasan I-6, baca dropdown Pelatihan
2. ✅ K-6 dan kursus TK-PAUD ada; K-1, K-2, K-3, K-4, K-5 tidak ada

**Performance**: 0.8s
**Reliability**: stabil, tanpa retry

### TC11-N: I-5 melihat tab tetapi tanpa pelatihan (1.0s)
**Step-by-Step Execution:**
1. ✅ I-5 membuka Monitoring
2. ✅ Tab Pengawasan tetap tampil
3. ✅ Dropdown Pelatihan kosong, tanpa data peserta

**Performance**: 1.0s
**Reliability**: stabil, tanpa retry

### TC15-N: I-5 membuka K-1 lewat URL (0.3s)
**Step-by-Step Execution:**
1. ✅ I-5 membuka K-1 lewat URL
2. ✅ Ditolak, tanpa data peserta, bukan 500

**Performance**: 0.3s
**Reliability**: stabil, tanpa retry

### TC12-N: I-1 membuka K-2 lewat URL (0.3s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka K-2 lewat URL
2. ✅ Ditolak, tanpa data peserta, bukan 500

**Performance**: 0.3s
**Reliability**: stabil, tanpa retry

### TC14-N: I-1 membuka K-4 lewat URL (0.4s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka K-4 lewat URL
2. ✅ Ditolak, tanpa data peserta, bukan 500

**Performance**: 0.4s
**Reliability**: stabil, tanpa retry

### TC18-N: I-1 membuka tab Pengawasan versi Admin (0.3s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka /fasilitator/monitoring/ untuk K-2
2. ✅ Ditolak (403), tanpa data peserta

**Performance**: 0.3s
**Reliability**: stabil, tanpa retry

### TC19-N: I-4 memanggil endpoint rincian aktivitas peserta K-1 (1.4s)
**Step-by-Step Execution:**
1. ✅ I-1 mencatat URL data Lihat Aktivitas dan memverifikasi 200
2. ✅ I-4 memanggil URL yang sama: ditolak
3. ✅ I-5 memanggil URL yang sama: ditolak

**Performance**: 1.4s
**Reliability**: stabil, tanpa retry

### TC20-N: Payload SQL pada parameter pelatihan (1.0s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka course_id berisi payload SQL
2. ✅ Tanpa data peserta, bukan 500, tanpa pesan SQL

**Performance**: 1.0s
**Reliability**: stabil, tanpa retry

### TC21-N: Payload script pada pencarian (0.9s)
**Step-by-Step Execution:**
1. ✅ Cari peserta dengan payload script
2. ✅ Tidak ada dialog alert, tidak ada elemen script, bukan 500

**Performance**: 0.9s
**Reliability**: stabil, tanpa retry

### TC13-N: I-4 (SMP) membuka K-1 (SD) lewat URL (0.4s)
**Step-by-Step Execution:**
1. ✅ I-4 membuka K-1 lewat URL
2. ✅ Ditolak, tanpa data peserta, bukan 500

**Performance**: 0.4s
**Reliability**: stabil, tanpa retry

### TC16-N: Peserta membuka Monitoring Instruktur (0.3s)
**Step-by-Step Execution:**
1. ✅ Peserta membuka /instruktur/monitoring/?tab=pengawasan
2. ✅ Ditolak (403), tab tidak ada

**Performance**: 0.3s
**Reliability**: stabil, tanpa retry

### TC17-N: Pengguna anonim membuka tab Pengawasan (1.2s)
**Step-by-Step Execution:**
1. ✅ Anonim membuka tab Pengawasan
2. ✅ Diarahkan ke /accounts/login/

**Performance**: 1.2s
**Reliability**: stabil, tanpa retry

### TC22-E: K-6 tampil untuk SD dan SMP, tidak untuk Kabupaten (2.0s)
**Step-by-Step Execution:**
1. ✅ I-1 dan I-4 melihat K-6
2. ✅ I-3 tidak melihat K-6

**Performance**: 2.0s
**Reliability**: stabil, tanpa retry

### TC23-E: K-5 (SD + SMP) tampil untuk SD dan SMP, tidak untuk TK-PAUD (2.1s)
**Step-by-Step Execution:**
1. ✅ I-1 dan I-4 melihat K-5
2. ✅ I-6 tidak melihat K-5

**Performance**: 2.1s
**Reliability**: stabil, tanpa retry

### TC24-E: UUID tidak ada dan nilai bukan UUID (0.4s)
**Step-by-Step Execution:**
1. ✅ course_id UUID nol: tanpa data, bukan 500
2. ✅ course_id=abc: tanpa data, bukan 500

**Performance**: 0.4s
**Reliability**: stabil, tanpa retry

### TC27-E: Kata kunci acak tidak menemukan peserta (0.9s)
**Step-by-Step Execution:**
1. ✅ Cari teks acak di K-1
2. ✅ Tanpa baris, pesan data kosong tampil

**Performance**: 0.9s
**Reliability**: stabil, tanpa retry

### TC25-E: Admin menghapus Nasional dari K-1, I-1 kehilangan akses (4.5s)
**Step-by-Step Execution:**
1. ✅ Admin: K-1 menjadi Provinsi saja
2. ✅ I-1 kehilangan K-1 dan URL langsung ditolak
3. ✅ Admin: K-1 dikembalikan ke Nasional + Provinsi
4. ✅ I-1 melihat K-1 lagi

**Performance**: 4.5s
**Reliability**: stabil, tanpa retry

### TC26-E: Admin tetap melihat semua pelatihan di Pengawasan (1.3s)
**Step-by-Step Execution:**
1. ✅ Admin melihat K-1 sampai K-6 di dropdown
2. ✅ K-1 dan K-2 terbuka tanpa penolakan
3. ✅ Tabel K-1 tampil

**Performance**: 1.3s
**Reliability**: stabil, tanpa retry

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByRole('navigation', { name: 'Tab monitoring' }).getByRole('link', { name: 'Pengawasan' })` / `getByTestId('dashboard-instruktur-monitoring-link-pengawasan')` (getByRole + getByTestId) - tab Pengawasan di navigasi Monitoring
- `select[name="course_id"]` (CSS name; id `supervision-course` di Instruktur, `monitoring-course` di Admin) - dropdown Pelatihan
- `select[name="quiz_id"]` (CSS name; id `supervision-quiz`) - dropdown Kuis
- `input[name="q"]` (CSS name, placeholder `Cari nama, email, atau No. Akun`) - pencarian peserta, hanya ada setelah pelatihan dipilih
- `getByRole('button', { name: 'Cari' })` (getByRole) - tombol cari
- `getByTestId('dashboard-fasilitator-monitoring-btn-attempt-timeline')` dan `getByTestId('supervision-timeline')` (getByTestId) - tombol Lihat Aktivitas dan rincian aktivitas (HTMX `GET .../attempt/<id>/events/`)
- `table thead th` / `table tbody tr` (CSS) - header dan baris tabel
- POM: `tests/support/pages/instruktur/monitoring/InstrukturMonitoringPengawasanPage.ts` dan `tests/support/pages/fasilitator/monitoring/MonitoringPengawasanPage.ts`; flow `tests/support/flows/monitoring-pengawasan-instruktur.flows.ts`; fixture kursus dan mapping memakai ulang `ensureFixtures` milik test 0008

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: 1280×720 (Desktop Chrome)
- Timeout: test 90 000 ms (describe), expect 10 000 ms; 1 worker, urutan file (TC25-E mengubah mapping K-1)
- Trace: retain-on-failure
- Screenshots: eksplisit untuk Positive; only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (27/27)
- **Flakiness**: None detected (satu run penuh akhir, dua run penuh sebelumnya hanya menemukan kesalahan kode test yang sudah diperbaiki)
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role-based dan testid locators digunakan
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan `test.step()` labels

---

## Recommendations & Findings

### ✅ Strengths
1. Aturan visibilitas tingkat + jenjang konsisten di dropdown Pelatihan untuk lima akun instruktur dan di backend: URL langsung ke pelatihan yang tidak berhak dijawab 404, tanpa data peserta.
2. Endpoint data Lihat Aktivitas (`/instruktur/monitoring/<course>/attempt/<id>/events/`) ikut ditolak (404) untuk instruktur yang tidak berhak, bukan hanya halaman utamanya (Constraint 2).
3. Endpoint Admin (`/fasilitator/monitoring/`) dijawab 403 untuk instruktur; peserta 403; anonim diarahkan ke login.
4. Tabel dan rincian aktivitas identik dengan Admin untuk K-1 (header, peserta, status, opsi Kuis, isi rincian).
5. Payload SQL di `course_id` dan XSS di kolom Cari peserta tidak menembus filter dan tidak menghasilkan 500.

### 🔍 Observations
1. **Perbaikan plan TC01-P**: Expected awal menyebut kolom Cari peserta tampil saat tab dibuka. Di staging kolom itu baru muncul setelah pelatihan dipilih (sama seperti Admin), sehingga Expected TC01-P dikoreksi dan pencarian diuji di TC09-P. Bukan bug aplikasi.
2. **Wording label berbeda dari Admin** (TC08-P tetap Pass karena dibandingkan per kata kunci): Admin menulis "Pilih Pelatihan" dan "Pilih Kuis", Instruktur menulis "Pelatihan" dan "Kuis".
3. **Dropdown Kuis sebelum pelatihan dipilih**: halaman Instruktur menampilkan dropdown Kuis nonaktif berisi "Tidak tersedia", halaman Admin belum menampilkan dropdown Kuis sama sekali.
4. Urutan tab berbeda: Admin (Forum, Progres, Pengawasan, Umpan Balik, Asesmen, Benar/Salah), Instruktur (Forum, Progres, Umpan Balik, Pengawasan, Asesmen, Benar/Salah). Tidak diuji karena tiket tidak mengatur urutan.
5. Bentuk penolakan akses langsung memakai pola KEP-014 (404 untuk pelatihan tidak berhak). KEP-014 tertulis untuk test 0008; perluasan ke 0010 belum dikonfirmasi PO/BA.
6. Test bergantung pada data test 0008 (kursus K-1…K-6, akun I-1…I-6) dan menjalankan `ensureFixtures` miliknya di `beforeAll`; TC25-E mengubah mapping K-1 sementara lalu memulihkannya.
7. Folder `screenshots/` dan `videos/` di `results/tests/` ter-gitignore (`.gitignore` baris 38 dan 40), sehingga gambar di report tidak ikut ter-push.

### 💡 Potential Improvements
1. Konfirmasi ke PO/BA apakah KEP-014 berlaku juga untuk tab Pengawasan; bila ya, ubah keterangan KEP-014 menjadi `0008, 0010`.
2. Pertimbangkan menyamakan label Admin dan Instruktur, atau catat perbedaan itu sebagai keputusan.
3. Hapus `results/*/*/screenshots/` dari `.gitignore` supaya bukti visual ter-commit.

---

## Tambahan 2026-12-22 — tiket 0016C1 (kolom Jenjang)

Kolom JENJANG sudah ada di staging untuk Admin, Instruktur, dan Fasilitator, tepat setelah NO. AKUN (TC28-P, TC29-P, TC30-P); nilai tiap baris sama dengan jenjang di profil akun (TC31-P) dan bervariasi pada kursus campuran (TC36-E); pencarian, paginasi, kolom lain, dan Lihat Aktivitas tetap normal (TC32-P, TC33-P, TC34-P); tabel tetap rapi di layar 375px (TC37-E). TC35-E (jenjang kosong tampil "-") dihapus atas keputusan user (KEP-032: peserta tanpa jenjang tidak mungkin ada). Diperbarui POM `rows()` karena kolom Status bergeser ke indeks 4.

## Conclusion

Seluruh 27 test case Pass pada run akhir (34.8 detik, 1 worker). Tab Pengawasan di Monitoring Instruktur sudah ter-deploy di staging, selalu tampil untuk instruktur (KEP-018), dan dropdown Pelatihan serta akses data mengikuti dua syarat tingkat Instruktur Pengajar dan jenjang. Akses langsung ke pelatihan atau endpoint data oleh instruktur tidak berhak, role lain, dan pengguna anonim ditolak tanpa kebocoran data peserta.

### Key Results:
✅ Dropdown Pelatihan I-1, I-2, I-3, I-4, I-6 sesuai decision table tingkat × jenjang (TC02-P sampai TC06-P, TC22-E, TC23-E)
✅ Tampilan dan fungsi sama dengan Admin untuk K-1 (TC07-P sampai TC10-P, TC26-E)
✅ Penolakan backend untuk halaman dan endpoint data (TC12-N sampai TC19-N, TC24-E, TC25-E)
✅ Input berbahaya tidak menembus filter (TC20-N, TC21-N)

### Quality Assessment:
- **Functionality**: ✅ 27/27 sesuai Expected (satu Expected TC01-P dikoreksi karena asumsi plan, lihat Observations)
- **Performance**: ✅ setiap TC selesai di bawah 5 detik
- **User Experience**: ✅ tab dan filter konsisten; selisih wording label dengan Admin dicatat sebagai observasi

**Overall Status**: Siap — tidak ada temuan terbuka

---

**Test File Location**: `tests/e2e/0010-monitoring-pengawasan-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-17
**QA Engineer**: Rakib
