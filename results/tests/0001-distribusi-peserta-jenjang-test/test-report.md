# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-14, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0001-distribusi-peserta-jenjang-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Monitoring — Progres Belajar Peserta — Distribusi Peserta Berdasarkan Jenjang

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-14

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring (Admin / Fasilitator / Instruktur)

## Description
Memastikan seluruh fitur berjalan dengan baik. Fokus tiket 00161V: perhitungan "Distribusi Peserta Berdasarkan Jenjang" di tab Progres Belajar Peserta harus tepat — dihitung dari jumlah peserta per kursus, hanya kursus berkelompok jenjang SEMUA atau DASMEN, dan kursus DASMEN multi-jenjang menampilkan tiap jenjang terpilih.

## Pre-Condition
1. Login sebagai Admin (Fasilitator / Instruktur untuk TC lintas role)
2. Masuk menu Monitoring → tab Progres Belajar Peserta (`/fasilitator/monitoring/?tab=progres`; Instruktur: `/instruktur/monitoring/?tab=progres`)
3. Pilih kursus lewat filter kursus (`course_id`) — section Distribusi hanya muncul setelah kursus dipilih. Untuk Instruktur, materi (`bundle_id`) juga harus dipilih.
4. Login form dilindungi Cloudflare Turnstile → sesi login dipakai ulang dari `storageState` (`tests/fixtures/.auth/<role>.json`, dibuat manual lewat `save-auth-state.ts`). Sesi Fasilitator, Instruktur, dan Peserta perlu dibuat dulu sebelum TC role terkait bisa dijalankan.

## User Role
Admin, Fasilitator, Instruktur (negative: Peserta, tanpa login)

## User Login Data
username: lihat `tests/fixtures/credentials.ts` (role: admin, fasilitator, instruktur, peserta)
password: lihat `tests/fixtures/credentials.ts` (tidak ditulis di report karena file ini di-track git)

## Test Data
Kursus existing di environment (snapshot 2026-12-14, dibaca dari halaman Monitoring; angka bisa berubah kalau ada peserta baru):

| Kursus | Kelompok Jenjang | Total | Rincian |
|---|---|---|---|
| LMS PPKB Daring DASMEN (`b88ba375-a357-4ac5-b4c9-72df41703a0d`) | DASMEN: SD, SMP, SMA, SMK | 100 | SD 72, SMP 18, SMK 6, SMA 4 |
| Kursus PPKB PAI 3 desember 2026 (`285a3d01-05d8-4c2b-a6b5-ea24eaca8598`) | SEMUA | 8 | SD 5, TK-PAUD 2, SMP 1, DIKSUS 0, SLB 0, SMA 0, SMK 0 |
| LMS PPKB Daring DASMEN SD (`6b0afdbe-b085-4a42-abe6-34ceaece7907`) | DASMEN: SD | 19 | SD 19 |
| LMS PPKB Daring DASMEN SMP (`0bdb830f-4a78-4f3e-81af-271789be1b2f`) | DASMEN: SMP | 4 | SMP 4 |
| Pretest PPKB PAI (`17ac9325-c5c7-4598-b3cb-24aa4c2e72b9`) | SEMUA | 163 | SD 79, SMP 21, SMK 8, SMA 4, TK-PAUD 4, DIKSUS 0, SLB 0, Belum diisi 47 |
| Kursus 7 desember ppkb 2026 wawancara | DASMEN: SD, SMP, SMA, SMK | 29 | SD 22, SMP 5, SMK 2, SMA 0 |
| Kursus semua jenjang 10 des 2026 (`c8f1fcf8-706d-44fa-a1e3-c12b6ba58d37`) | SEMUA | 4 | SD 4, jenjang lain 0 |
| LMS PPKB Daring DASMEN SMA dan SMK | DASMEN: SMA, SMK | 0 peserta | kartu tidak tampil |
| LMS PPKB PAI PAUD | PAUD: TK-PAUD | 0 peserta | kartu tidak tampil |
| Kursus DASMEN SD 11 Des 2026 + materi "Konten Baru 1" (kursus milik Instruktur uji) | DASMEN: SD | 5 | SD 5 |

Catatan data: belum ada kursus DASMEN dengan tepat 2 jenjang (mis. SD+SMP seperti contoh di tiket). Skenario multi-jenjang dipakai dengan kursus DASMEN 4 jenjang. Kalau perlu kasus SD+SMP persis, kursus uji harus dibuat dulu di environment ini.

Catatan eksekusi: saat run, total kursus "LMS PPKB Daring DASMEN SD" sudah 20 (snapshot: 19) karena ada peserta baru. TC03-P dan TC17-E karena itu memeriksa konsistensi (jumlah baris = total kartu, data ikut kursus), bukan angka tetap.

**Lifecycle**: not needed (no POST data)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 26.0 detik (17 TC, 2 worker) |
| **Total Test Cases** | 17 |
| **Browser** | Chromium (Desktop Chrome) 1280×720 |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-14 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 17 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **17** |

**Result**: 17 dari 17 TC lulus (100%). Tidak ada temuan terbuka. Dua catatan sudah dijelaskan tim: kartu Total Peserta 22 vs distribusi 20 pada kursus DASMEN SD (akibat perubahan requirement), dan baris DIKSUS pada kursus SEMUA (sengaja ada) — lihat Recommendations & Findings.

## Tiket / Reference
[00161V](https://sentric.impstudio.id/ticket/00161V/)

## Tracker
Change Request

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC01-P | Distribusi kursus DASMEN multi-jenjang | Admin melihat distribusi kursus DASMEN 4 jenjang | Verifikasi jumlah peserta per jenjang untuk kursus DASMEN yang memilih beberapa jenjang | 1. Login sebagai Admin<br>2. Buka Monitoring → tab Progres Belajar Peserta<br>3. Pilih kursus "LMS PPKB Daring DASMEN"<br>4. Lihat section Distribusi Peserta Berdasarkan Jenjang | Label kursus menampilkan "DASMEN (SD, SMP, SMA, SMK)". Section tampil dengan total 100 dan tepat 4 baris: SD 72, SMP 18, SMK 6, SMA 4. Baris terurut menurun menurut jumlah. | Hasilnya sama | 4.7s | Positive | Pass |
| TC02-P | Distribusi kursus SEMUA | Admin melihat distribusi kursus kelompok SEMUA | Verifikasi kursus SEMUA menampilkan seluruh jenjang beserta jumlah per jenjang | 1. Login sebagai Admin<br>2. Buka tab Progres Belajar Peserta<br>3. Pilih kursus "Kursus PPKB PAI 3 desember 2026"<br>4. Lihat section Distribusi | Total 8. Baris: SD 5, TK-PAUD 2, SMP 1, dan jenjang lain bernilai 0 ikut tampil di bawah. | Hasilnya sama | 5.2s | Positive | Pass |
| TC03-P | Distribusi kursus DASMEN satu jenjang | Admin melihat distribusi kursus DASMEN satu jenjang | Verifikasi kursus DASMEN dengan satu jenjang hanya menghitung jenjang itu | 1. Login sebagai Admin<br>2. Buka tab Progres Belajar Peserta<br>3. Pilih kursus "LMS PPKB Daring DASMEN SD"<br>4. Lihat section Distribusi | Total 19, hanya baris SD 19 peserta (100%). Tidak ada baris jenjang lain. | Hanya baris SD 100% dan jumlah baris = total kartu. Total saat run 20 (bukan 19: peserta bertambah). Catatan: kartu Total Peserta menunjukkan 22, distribusi menghitung 20 — sesuai perubahan requirement (kursus difilter berdasarkan jenjang, bukan kelompok jenjang). | 2.6s — lihat Observations #1 | Positive | Pass |
| TC04-P | Konsistensi angka vs data manual | Jumlah semua baris sama dengan total dan jumlah peserta di tabel | Bandingkan hasil kartu dengan data manual (jumlah peserta di tabel progres dan penjumlahan baris) | 1. Login sebagai Admin<br>2. Pilih kursus "LMS PPKB Daring DASMEN"<br>3. Jumlahkan seluruh baris distribusi<br>4. Bandingkan dengan nilai total kartu dan jumlah peserta di tabel progres<br>5. Cek persentase tiap baris = jumlah ÷ total | Jumlah semua baris = total kartu = jumlah peserta di tabel progres. Persentase tiap baris sesuai (SD 72%, SMP 18%, SMK 6%, SMA 4%). | Hasilnya sama (pembanding: kartu Total Peserta, bukan hitung manual per baris tabel) | 2.8s | Positive | Pass |
| TC05-P | Akses role Fasilitator | Fasilitator melihat distribusi dengan angka yang sama | Verifikasi fitur dapat diakses Fasilitator dan angkanya sama dengan Admin | 1. Login sebagai Fasilitator (storageState)<br>2. Buka Monitoring → tab Progres Belajar Peserta<br>3. Pilih kursus yang tersedia untuk Fasilitator<br>4. Bandingkan angka distribusi dengan yang dilihat Admin untuk kursus yang sama | Section Distribusi tampil dan angka per jenjang sama dengan tampilan Admin. | Hasilnya sama | 5.9s | Positive | Pass |
| TC06-P | Akses role Instruktur | Instruktur melihat distribusi dengan angka yang sama | Verifikasi fitur dapat diakses Instruktur dan angkanya sama dengan Admin | 1. Login sebagai Instruktur (storageState)<br>2. Buka Monitoring → tab Progres Belajar Peserta<br>3. Pilih kursus yang tersedia untuk Instruktur<br>4. Pilih materi pada filter "Pilih Materi" (wajib untuk Instruktur)<br>5. Bandingkan angka distribusi dengan yang dilihat Admin untuk kursus yang sama | Section Distribusi tampil dan angka per jenjang sama dengan tampilan Admin. | Hasilnya sama (kursus "Kursus DASMEN SD 11 Des 2026" + materi "Konten Baru 1": total 5, SD 5 peserta 100%, identik dengan Admin) | 5.6s — langkah 4 ditambahkan saat eksekusi, lihat Observations #3 | Positive | Pass |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC07-N | Akses tanpa login | Halaman Monitoring tidak bisa dibuka tanpa login | Verifikasi akses tanpa sesi ditolak | 1. Buka `/fasilitator/monitoring/?tab=progres` tanpa login | Diarahkan ke halaman login. Data distribusi tidak tampil. | Hasilnya sama | 1.0s | Negative | Pass |
| TC08-N | Akses role Peserta | Peserta tidak boleh mengakses Monitoring | Verifikasi role Peserta ditolak | 1. Login sebagai Peserta (storageState)<br>2. Buka `/fasilitator/monitoring/?tab=progres` | Akses ditolak (403 / redirect). Data distribusi tidak tampil. | Hasilnya sama | 0.6s | Negative | Pass |
| TC09-N | Belum memilih kursus | Section Distribusi tidak tampil sebelum kursus dipilih | Verifikasi tidak ada data/error saat `course_id` kosong | 1. Login sebagai Admin<br>2. Buka `/fasilitator/monitoring/?tab=progres` tanpa memilih kursus | Section Distribusi tidak tampil. Tidak ada error 500. | Hasilnya sama | 0.9s | Negative | Pass |
| TC10-N | `course_id` tidak valid | UUID kursus ngawur ditangani dengan aman | Verifikasi `course_id` yang tidak ada tidak menyebabkan error server | 1. Login sebagai Admin<br>2. Buka `?tab=progres&course_id=00000000-0000-0000-0000-000000000000`<br>3. Buka `?tab=progres&course_id=abc` | Halaman tidak error 500. Section Distribusi tidak tampil atau pesan data tidak ditemukan. | Hasilnya sama | 0.7s | Negative | Pass |
| TC11-N | Malicious input rejected | SQL injection dan XSS pada parameter dan pencarian ditolak | Verifikasi input validation pada `course_id` dan kolom cari progres | 1. Login sebagai Admin<br>2. Buka `?tab=progres&course_id=' OR '1'='1`<br>3. Pilih satu kursus, isi kolom cari progres dengan `<script>alert(1)</script>` lalu cari<br>4. Isi kolom cari dengan `' OR '1'='1` lalu cari | Tidak ada error 500 atau pesan SQL error. Tidak ada popup `alert`. Payload tampil sebagai teks literal (di-escape). Data kursus lain tidak bocor. | Hasilnya sama | 2.8s | Negative | Pass |
| TC12-N | Kelompok jenjang selain SEMUA/DASMEN | Kursus kelompok PAUD tidak dihitung di distribusi | Sesuai tiket, hanya kursus SEMUA atau DASMEN yang dihitung | 1. Login sebagai Admin<br>2. Pilih kursus "LMS PPKB PAI PAUD" (kelompok PAUD)<br>3. Lihat section Distribusi | Kursus PAUD tidak dihitung: section Distribusi tidak tampil atau tidak berisi hitungan jenjang. | Hasilnya sama (kursus PAUD belum punya peserta, jadi kasus ini belum teruji dengan peserta nyata) | 1.6s | Negative | Pass |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC13-E | Peserta tanpa jenjang | Peserta dengan jenjang kosong masuk "Belum diisi" | Verifikasi peserta tanpa jenjang tidak dihitung ke jenjang tertentu | 1. Login sebagai Admin<br>2. Pilih kursus "Pretest PPKB PAI"<br>3. Lihat baris "Belum diisi"<br>4. Jumlahkan seluruh baris | Baris "Belum diisi" menampilkan 47 peserta (29%). Total 163 = jumlah semua baris termasuk "Belum diisi". | Hasilnya sama | 2.3s | Edge Case | Pass |
| TC14-E | Jenjang bernilai 0 | Jenjang tanpa peserta tetap tampil di bawah | Verifikasi jenjang terpilih yang pesertanya 0 tidak hilang | 1. Login sebagai Admin<br>2. Pilih kursus "Kursus 7 desember ppkb 2026 wawancara"<br>3. Lihat baris SMA | Baris SMA tampil dengan 0 peserta (0%) dan diletakkan di bawah baris yang berisi. | Hasilnya sama | 2.8s | Edge Case | Pass |
| TC15-E | Kursus tanpa peserta | Kursus tanpa peserta tidak membuat error | Verifikasi kursus kosong ditangani dengan benar | 1. Login sebagai Admin<br>2. Pilih kursus "LMS PPKB Daring DASMEN SMA dan SMK" (belum ada peserta) | Halaman tidak error. Kartu tidak tampil atau menampilkan total 0 tanpa NaN/pembagian nol di persentase. | Hasilnya sama | 2.1s | Edge Case | Pass |
| TC16-E | Daftar jenjang sesuai spesifikasi | Kursus SEMUA hanya menampilkan 6 jenjang di tiket | Tiket menyebut SD, SMP, SMA, SMK, TK-PAUD, SLB. Aplikasi saat ini juga menampilkan DIKSUS dan "Belum diisi" | 1. Login sebagai Admin<br>2. Pilih kursus "Kursus semua jenjang 10 des 2026"<br>3. Catat semua label jenjang yang tampil | Jenjang yang tampil sesuai tiket: SD, SMP, SMA, SMK, TK-PAUD, SLB. Kalau DIKSUS dan "Belum diisi" tetap tampil, catat sebagai temuan dan konfirmasi ke PO apakah itu disengaja. | Tujuh jenjang tampil: enam jenjang pada tiket plus DIKSUS. DIKSUS sengaja ada (dikonfirmasi tim: kelompok Diksus punya jenjang SLB dan DIKSUS). Baris "Belum diisi" tidak muncul pada kursus ini karena tidak ada peserta tanpa jenjang. | 1.6s — lihat Observations #2 | Edge Case | Pass |
| TC17-E | Ganti kursus berurutan | Data distribusi ter-update saat kursus diganti | Verifikasi tidak ada data lama (stale) saat pindah kursus lewat filter | 1. Login sebagai Admin<br>2. Pilih "LMS PPKB Daring DASMEN" lalu catat total<br>3. Ganti ke "LMS PPKB Daring DASMEN SD" lewat filter<br>4. Ganti kembali ke kursus pertama | Setiap pergantian menampilkan scope dan total sesuai kursus terpilih (100 → 19 → 100). Label scope berubah ikut kursus. | Scope berubah ikut kursus (DASMEN → DASMEN SD hanya baris SD → kembali ke DASMEN dengan data identik). Pergantian dilakukan lewat URL `course_id`, bukan klik dropdown. Total SD kini 20 (bukan 19). | 2.8s | Edge Case | Pass |

---

## Test Coverage Analysis

### Functional Coverage
✅ **Distribusi per jenjang** - Kursus DASMEN multi-jenjang, DASMEN satu jenjang, dan SEMUA (TC01-P, TC02-P, TC03-P)
✅ **Konsistensi angka** - Penjumlahan baris, total kartu, dan kartu Total Peserta (TC04-P)
✅ **Akses per role** - Admin, Fasilitator, dan Instruktur melihat angka yang sama; Peserta dan tanpa login ditolak (TC05-P, TC06-P, TC07-N, TC08-N)
✅ **Aturan kelompok jenjang** - Kursus PAUD tidak dihitung (TC12-N), tetapi belum teruji dengan peserta nyata
✅ **Edge data** - "Belum diisi", jenjang 0, kursus tanpa peserta, pergantian kursus (TC13-E sampai TC17-E)

### Technical Coverage
✅ **Input validation** - SQL injection dan XSS pada `course_id` dan kolom cari (TC10-N, TC11-N)
✅ **Error handling** - `course_id` kosong, tidak valid, dan kursus kosong (TC09-N, TC10-N, TC15-E)
✅ **Kesesuaian spesifikasi** - Daftar jenjang vs tiket (TC16-E)

Belum tercakup: perbandingan dengan hitung manual dari data mentah per peserta (hanya dibandingkan dengan kartu Total Peserta), kursus DASMEN dengan tepat 2 jenjang, pemilihan kursus lewat klik dropdown, dan Instruktur dengan lebih dari satu materi.

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (6 total)

Screenshot hanya memuat kartu Distribusi (bukan tabel peserta) supaya nama peserta tidak ikut ter-upload.

#### TC01-P — Admin melihat distribusi kursus DASMEN 4 jenjang

**Expected Result**: Total 100 dengan 4 baris: SD 72, SMP 18, SMK 6, SMA 4, terurut menurun.

![Kursus DASMEN multi-jenjang](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0001-distribusi-peserta-jenjang-test/screenshots/positive-01-dasmen-multi-jenjang.png)
_Step 1: Distribusi kursus LMS PPKB Daring DASMEN_

#### TC02-P — Admin melihat distribusi kursus kelompok SEMUA

**Expected Result**: Total 8; SD 5, TK-PAUD 2, SMP 1; jenjang lain 0 di bawah.

![Kursus SEMUA](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0001-distribusi-peserta-jenjang-test/screenshots/positive-02-kursus-semua.png)
_Step 1: Distribusi kursus kelompok SEMUA_

#### TC03-P — Admin melihat distribusi kursus DASMEN satu jenjang

**Expected Result**: Hanya baris SD 100%.

![Kursus DASMEN satu jenjang](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0001-distribusi-peserta-jenjang-test/screenshots/positive-03-dasmen-satu-jenjang.png)
_Step 1: Distribusi kursus LMS PPKB Daring DASMEN SD_

#### TC04-P — Jumlah semua baris sama dengan total dan jumlah peserta

**Expected Result**: Jumlah baris = total kartu = Total Peserta; persentase sesuai.

![Konsistensi total](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0001-distribusi-peserta-jenjang-test/screenshots/positive-04-konsistensi-total.png)
_Step 1: Kartu distribusi dengan total yang dicocokkan ke kartu Total Peserta_

#### TC05-P — Fasilitator melihat distribusi dengan angka yang sama

**Expected Result**: Section tampil dan angka sama dengan Admin.

![Distribusi sebagai Fasilitator](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0001-distribusi-peserta-jenjang-test/screenshots/positive-05-role-distribusi.png)
_Step 1: Distribusi yang dilihat Fasilitator_

#### TC06-P — Instruktur melihat distribusi dengan angka yang sama

**Expected Result**: Section tampil dan angka sama dengan Admin.

![Distribusi sebagai Instruktur](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0001-distribusi-peserta-jenjang-test/screenshots/positive-06-role-distribusi.png)
_Step 1: Distribusi yang dilihat Instruktur setelah memilih kursus dan materi_

_(Negative & Edge Case tidak ditampilkan di section ini — verify cukup via assertion.)_

---

## Test Execution Details

### TC01-P: Admin melihat distribusi kursus DASMEN 4 jenjang (4.7s)
**Step-by-Step Execution:**
1. ✅ Buka tab Progres dengan kursus DASMEN; label "DASMEN (SD, SMP, SMA, SMK)" tampil
2. ✅ Total 100 dan 4 baris sesuai (SD 72, SMP 18, SMK 6, SMA 4), terurut menurun

### TC02-P: Admin melihat distribusi kursus kelompok SEMUA (5.2s)
1. ✅ Buka kursus SEMUA
2. ✅ Total 8; SD 5, TK-PAUD 2, SMP 1; SLB, SMA, SMK tampil 0 di bawah

### TC03-P: Admin melihat distribusi kursus DASMEN satu jenjang (2.6s)
1. ✅ Buka kursus DASMEN SD
2. ✅ Satu baris SD 100%, jumlah = total kartu (20)
3. ℹ️ Kartu Total Peserta 22 ≠ total distribusi 20 (sesuai perubahan requirement, lihat Observations #1)

### TC04-P: Jumlah semua baris sama dengan total dan jumlah peserta (2.8s)
1. ✅ Jumlah baris = total kartu
2. ✅ Total kartu = kartu Total Peserta
3. ✅ Persentase tiap baris sesuai (toleransi ±1)

### TC05-P: Fasilitator melihat distribusi dengan angka yang sama (5.9s)
1. ✅ Buka Monitoring sebagai Fasilitator, pilih kursus
2. ✅ Section tampil; angka identik dengan Admin

### TC06-P: Instruktur melihat distribusi dengan angka yang sama (5.6s)
1. ✅ Buka `/instruktur/monitoring/?tab=progres` (HTTP 200)
2. ✅ Pilih kursus dari filter, lalu pilih materi
3. ✅ Section tampil; scope, total, dan baris jenjang identik dengan Admin

### TC07-N sampai TC12-N: Negative (0.6s – 2.8s)
1. ✅ TC07-N (1.0s) tanpa login diarahkan ke halaman login
2. ✅ TC08-N (0.6s) Peserta ditolak
3. ✅ TC09-N (0.9s) tanpa kursus: tidak ada section, tidak ada error 500
4. ✅ TC10-N (0.7s) `course_id` tidak valid ditangani tanpa error 500
5. ✅ TC11-N (2.8s) SQL injection dan XSS tidak menimbulkan error, popup, atau kebocoran data
6. ✅ TC12-N (1.6s) kursus PAUD tidak dihitung

### TC13-E sampai TC17-E: Edge Case (1.5s – 2.8s)
1. ✅ TC13-E (2.3s) "Belum diisi" 47, total 163 = jumlah semua baris
2. ✅ TC14-E (2.8s) SMA 0 tampil di bawah
3. ✅ TC15-E (2.1s) kursus tanpa peserta tanpa error/NaN
4. ✅ TC16-E (1.6s) tujuh jenjang kelompok SEMUA tampil (enam di tiket plus DIKSUS yang sengaja ada)
5. ✅ TC17-E (2.8s) data ikut kursus, tidak ada data lama

**Performance**: server lambat di bawah beban paralel (navigasi sampai ~15 detik). Satu halaman biasanya dimuat 0,6–5,9 detik per TC saat 2 worker.
**Reliability**: tidak ada tes flaky pada run akhir. Run awal dengan worker default menghasilkan timeout karena beban server. Satu kegagalan pada TC06-P di run pertama berasal dari test yang belum memilih materi, bukan dari aplikasi; sudah diperbaiki.

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium (Desktop Chrome)
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `dashboard-monitoring-jenjang-distribution` (getByTestId) - container section Distribusi
- `dashboard-monitoring-jenjang-scope` / `dashboard-monitoring-jenjang-total` (getByTestId) - nama kursus dan total peserta
- `dashboard-monitoring-jenjang-row-N` (getByTestId, regex) - baris per jenjang; label dan nilai dibaca dari dua `span` dalam baris karena urutan baris menurut jumlah
- `monitoring-course-jenjang` (getByTestId) - label kelompok jenjang kursus terpilih
- `select[name="course_id"]` / `select[name="bundle_id"]` (CSS) - filter kursus dan materi; pemilihan lewat URL `?tab=progres&course_id=<uuid>[&bundle_id=<uuid>]`
- `progress-input-search` / `progress-btn-search` (getByTestId) - pencarian di tabel progres
- Kartu "Total Peserta" (CSS `div:has(> p:text-is("Total Peserta")) > p`) - tidak punya testid, dipakai sebagai pembanding independen
- URL per role: Admin dan Fasilitator `/fasilitator/monitoring/`, Instruktur `/instruktur/monitoring/` (URL fasilitator mengembalikan 403 untuk Instruktur)

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: 1280x720
- Action timeout: 15000ms
- Workers: 2 (server lambat di bawah beban paralel)
- Auth: `storageState` per role di `tests/fixtures/.auth/<role>.json` (login manual karena Cloudflare Turnstile; sesi bisa kedaluwarsa)
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug) + 6 screenshot eksplisit kartu distribusi untuk TC positive

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (17 dari 17 TC)
- **Flakiness**: Tidak ada pada run akhir. Run awal dengan worker default menghasilkan timeout karena beban server (bukan karena logika tes).
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented (`tsc --noEmit` bersih)
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Locator berbasis `data-testid` yang sudah ada di aplikasi
- ✅ Screenshot documentation complete (positive only, kartu distribusi saja)
- ✅ Descriptive test names dan `test.step()` labels

---

## Recommendations & Findings

### ✅ Strengths
1. Perhitungan distribusi konsisten pada kursus DASMEN multi-jenjang, SEMUA, dan DASMEN satu jenjang (jumlah baris = total kartu, persentase benar).
2. Admin, Fasilitator, dan Instruktur melihat angka yang sama untuk kursus yang sama.
3. Peserta tanpa jenjang di kursus SEMUA ditampung di baris "Belum diisi", dan jenjang bernilai 0 tetap tampil di bawah.
4. Kontrol akses benar: tanpa login dan Peserta ditolak. Input SQL injection dan XSS tidak menimbulkan error atau eksekusi script.

### 🔍 Observations
1. **[Informasi — TC03-P] Total Peserta 22 vs distribusi 20** pada kursus LMS PPKB Daring DASMEN SD. Dijelaskan oleh perubahan requirement (info dari tim): kursus sebelumnya difilter berdasarkan kelompok jenjang (DASMEN), sekarang berdasarkan jenjang. Kartu Total Peserta menghitung semua peserta kursus, sedangkan distribusi hanya peserta yang jenjangnya termasuk jenjang kursus. Konsekuensi untuk test: pembanding kartu Total Peserta di TC04-P hanya valid bila seluruh peserta berjenjang sesuai kursus (berlaku untuk LMS PPKB Daring DASMEN, 100 = 100); tidak berlaku umum.
2. **[Informasi — TC16-E] DIKSUS tampil pada kursus SEMUA.** Tiket hanya menyebut SD, SMP, SMA, SMK, TK-PAUD, SLB, tetapi DIKSUS sengaja ada: kelompok Diksus punya dua jenjang, yaitu SLB dan DIKSUS (info dari tim). DASMEN juga dikonfirmasi berisi SD, SMP, SMA, SMK. Baris "Belum diisi" hanya muncul bila ada peserta tanpa jenjang. Test TC16-E memeriksa tujuh jenjang kelompok SEMUA.
3. **Instruktur harus memilih materi.** Berbeda dari Admin dan Fasilitator (cukup pilih kursus), section Distribusi untuk Instruktur baru tampil setelah memilih Pelatihan dan Materi. Test plan awal tidak menyebut langkah ini sehingga TC06-P sempat gagal di run pertama; itu kesalahan test yang ditemukan lewat pengecekan manual, bukan bug aplikasi. Dikonfirmasi tim: Instruktur memang sengaja diminta memilih materi lebih dulu.
4. **Data berubah selama sprint.** Total kursus DASMEN SD naik dari 19 ke 20 pada hari yang sama, sehingga angka tetap di test plan cepat basi. Test memakai pemeriksaan konsistensi untuk TC03-P dan TC17-E.
5. Tiket 00161V berstatus `in_review` saat dites.

### 💡 Potential Improvements
1. Tambah `data-testid` untuk label dan jumlah di dalam baris distribusi, serta kartu Total Peserta, supaya locator tidak bergantung pada urutan `span`.
2. Sediakan kursus uji khusus dengan data tetap (termasuk DASMEN tepat 2 jenjang) agar hasil bisa dibandingkan dengan hitung manual yang stabil.
3. Minta Cloudflare Turnstile dinonaktifkan atau memakai test sitekey di environment internal agar login otomatis bisa jalan tanpa login manual berkala.
4. Tambah TC untuk kursus PAUD yang sudah punya peserta, pemilihan kursus lewat klik dropdown, dan Instruktur dengan beberapa materi.

---

## Conclusion

Perhitungan Distribusi Peserta Berdasarkan Jenjang bekerja benar untuk Admin, Fasilitator, dan Instruktur pada kursus DASMEN multi-jenjang, DASMEN satu jenjang, dan SEMUA. Tidak ada temuan terbuka. Selisih Total Peserta dan distribusi pada kursus DASMEN SD dijelaskan oleh perubahan requirement, dan baris DIKSUS pada kursus SEMUA memang disengaja.

### Key Results:
✅ 17 dari 17 TC lulus
ℹ️ Total Peserta 22 vs distribusi 20 pada kursus DASMEN SD — sesuai perubahan requirement
ℹ️ DIKSUS tampil pada kursus SEMUA — disengaja (kelompok Diksus: SLB dan DIKSUS)

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket untuk tiga role, tanpa temuan terbuka
- **Performance**: ✅ 0,6–5,9 detik per TC dengan 2 worker; server lambat di bawah beban paralel
- **User Experience**: ✅ Tidak ada error atau NaN pada kasus kosong dan tidak valid

**Overall Status**: Fungsi utama lulus pada semua role. Tiket layak dinyatakan lulus QA.

---

**Test File Location**: `tests/e2e/0001-distribusi-peserta-jenjang-test.spec.ts`
**Test Report Generated**: 2026-12-14
**QA Engineer**: Rakib
