# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-15, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0002-jumlah-peserta-siaga-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Monitoring — Progres Belajar Peserta — Kartu Jumlah Peserta PAI SIAGA (cakupan wilayah, kelompok jenjang, dan jenjang)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-14

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring (Admin / Fasilitator / Instruktur)

## Description
Memastikan seluruh fitur berjalan dengan baik. Fokus tiket 001626: kartu "Jumlah Peserta PAI SIAGA" di tab Progres Belajar dihitung berdasarkan cakupan wilayah, kelompok jenjang, dan jenjang yang di-setting pada kursus. Kelompok SEMUA tidak memakai filter jenjang, DASMEN memakai jenjang terpilih, kelompok PAUD dihitung sebagai TK-PAUD, dan kelompok DIKSUS dihitung sebagai SLB. Hasil harus sama untuk Admin, Fasilitator, dan Instruktur.

## Pre-Condition
1. Login sebagai Admin (Fasilitator / Instruktur untuk TC lintas role)
2. Masuk menu Monitoring → tab Progres Belajar Peserta (`/fasilitator/monitoring/?tab=progres`; Instruktur: `/instruktur/monitoring/?tab=progres`)
3. Pilih kursus lewat filter kursus (`course_id`). Untuk Instruktur, materi (`bundle_id`) juga harus dipilih (sengaja, dikonfirmasi tim)
4. Login form dilindungi Cloudflare Turnstile → sesi login dipakai ulang dari `storageState` (`tests/fixtures/.auth/<role>.json`, dibuat manual lewat `save-auth-state.ts`)

## User Role
Admin, Fasilitator, Instruktur (negative: Peserta, tanpa login)

## User Login Data
username: lihat `tests/fixtures/credentials.ts` (role: admin, fasilitator, instruktur, peserta)
password: lihat `tests/fixtures/credentials.ts` (tidak ditulis di report karena file ini di-track git)

## Test Data
Tiket tidak punya angka acuan eksternal, dan angka kartu berubah mengikuti sinkronisasi otomatis dengan SIAGA (contoh: kursus lama yang menampilkan 169.927 berubah menjadi 110.962 dengan label jenjang setelah sync ulang). Karena itu expected result memakai **perbandingan relasional antar kursus dan label cakupan**, bukan angka tetap. Angka di bawah hanya snapshot 2026-12-14.

| Kursus | Kelompok Jenjang | Cakupan di kartu | Jumlah (snapshot) |
|---|---|---|---|
| LMS PPKB Daring DASMEN SD (`6b0afdbe-b085-4a42-abe6-34ceaece7907`) | DASMEN (SD) | Nasional · Jenjang: SD | 110.962 |
| LMS PPKB Daring DASMEN SMP (`0bdb830f-4a78-4f3e-81af-271789be1b2f`) | DASMEN (SMP) | Nasional · Jenjang: SMP | 32.118 |
| LMS PPKB Daring DASMEN SMA dan SMK | DASMEN (SMA, SMK) | Nasional · Jenjang: SMA, SMK | 23.052 |
| LMS PPKB Daring DASMEN (`b88ba375-a357-4ac5-b4c9-72df41703a0d`) | DASMEN (SD, SMP, SMA, SMK) | Nasional · Jenjang: SD, SMP, SMA, SMK | 166.132 |
| Kursus semua jenjang 10 des 2026 (`c8f1fcf8-706d-44fa-a1e3-c12b6ba58d37`) | Semua (7 jenjang) | Nasional | 169.927 |
| LMS PPKB PAI PAUD (`e78ff83c-b9c7-48d4-91a3-213938a26fba`) | PAUD (TK-PAUD) | Provinsi: DKI Jakarta · Jenjang: TK-PAUD | 26 |
| Kursus DIKSUS 14 des 2026 (`8ee23218-4edc-4400-a528-e4e2bed31258`) | DIKSUS (SLB, DIKSUS) | Nasional · Jenjang: SLB, DIKSUS | belum ada data (sinkron gagal) |
| Kursus DASMEN SD 11 Des 2026 (`f15473c9-37a1-46f1-88f9-9d060b120b0d`, kursus milik Instruktur uji, materi "Konten Baru 1") | DASMEN (SD) | Nasional · Jenjang: SD | 110.962 |

Relasi yang dipakai sebagai oracle: SD + SMP + (SMA, SMK) = DASMEN 4 jenjang (110.962 + 32.118 + 23.052 = 166.132), dan SEMUA ≥ DASMEN (169.927 ≥ 166.132; selisih 3.795 = guru di luar DASMEN).

Catatan data: kartu hanya read-only. Kasus "kursus diubah jenjangnya lalu angka berubah" tidak diuji karena butuh mengubah data kursus.

**Lifecycle**: not needed (no POST data)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 36.2s (18 test, 2 worker) |
| **Total Test Cases** | 18 (8 Positive / 6 Negative / 4 Edge Case) |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-15 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 18 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **18** |

**Result**: 18 dari 18 test case Pass (100%). TC06-P dinyatakan Pass atas konfirmasi tim: staging tidak punya data guru jenjang SLB di SIAGA (di env lain ada), sehingga kartu kursus DIKSUS tanpa jumlah adalah kondisi yang diterima.

## Tiket / Reference
[001626](https://sentric.impstudio.id/ticket/001626/)

## Tracker
Change Request

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Kursus DASMEN satu jenjang | Kartu SIAGA kursus DASMEN (SD) dihitung per jenjang SD | Verifikasi cakupan dan jumlah kartu mengikuti jenjang kursus | 1. Login sebagai Admin<br>2. Buka Monitoring → tab Progres Belajar Peserta<br>3. Pilih kursus "LMS PPKB Daring DASMEN SD"<br>4. Lihat kartu Jumlah Peserta PAI SIAGA | Label kursus "DASMEN (SD)". Cakupan kartu memuat "Jenjang: SD". Jumlah tampil sebagai angka bulat positif dengan pemisah ribuan. Teks "Sinkron terakhir" tampil. | Hasilnya sama | 1.7s | Positive | Pass | P2 | - |
| TC02-P | Kursus DASMEN jenjang SMP | Kartu SIAGA kursus DASMEN (SMP) dihitung per jenjang SMP | Verifikasi jenjang lain menghasilkan cakupan dan jumlah yang berbeda | 1. Login sebagai Admin<br>2. Pilih kursus "LMS PPKB Daring DASMEN SMP"<br>3. Lihat kartu SIAGA<br>4. Bandingkan dengan kartu kursus DASMEN SD | Cakupan memuat "Jenjang: SMP". Jumlah tampil dan berbeda dari kursus DASMEN SD (jenjang berbeda menghasilkan jumlah berbeda). | Hasilnya sama | 1.7s | Positive | Pass | P2 | - |
| TC03-P | Kursus DASMEN multi-jenjang | Jumlah kursus DASMEN 4 jenjang = jumlah per-jenjang | Bandingkan angka kursus multi-jenjang dengan penjumlahan kursus per jenjang | 1. Login sebagai Admin<br>2. Catat jumlah kartu kursus "LMS PPKB Daring DASMEN SD", "...SMP", dan "...SMA dan SMK"<br>3. Pilih kursus "LMS PPKB Daring DASMEN" (SD, SMP, SMA, SMK)<br>4. Bandingkan | Cakupan memuat "Jenjang: SD, SMP, SMA, SMK". Jumlah = SD + SMP + (SMA, SMK) (snapshot: 110.962 + 32.118 + 23.052 = 166.132). | Hasilnya sama | 2.9s | Positive | Pass | P2 | - |
| TC04-P | Kursus kelompok SEMUA | Kursus SEMUA dihitung tanpa filter jenjang | Sesuai tiket, kelompok SEMUA tidak menerapkan filter jenjang | 1. Login sebagai Admin<br>2. Pilih kursus "Kursus semua jenjang 10 des 2026"<br>3. Lihat kartu SIAGA<br>4. Bandingkan dengan kursus DASMEN 4 jenjang | Cakupan tidak memuat filter "Jenjang:". Jumlah ≥ jumlah kursus DASMEN 4 jenjang pada wilayah yang sama (snapshot: 169.927 ≥ 166.132). | Hasilnya sama | 1.8s | Positive | Pass | P2 | - |
| TC05-P | Kursus kelompok PAUD | Kelompok PAUD dihitung sebagai TK-PAUD | Sesuai tiket, guru kelompok PAUD dihitung sebagai peserta TK-PAUD | 1. Login sebagai Admin<br>2. Pilih kursus "LMS PPKB PAI PAUD"<br>3. Lihat kartu SIAGA | Label kursus "PAUD (TK-PAUD)". Cakupan memuat wilayah kursus ("Provinsi: DKI Jakarta") dan "Jenjang: TK-PAUD". Jumlah tampil sebagai angka bulat positif. | Hasilnya sama | 1.2s | Positive | Pass | P2 | - |
| TC06-P | Kursus kelompok DIKSUS | Kelompok DIKSUS dihitung sebagai SLB | Sesuai tiket, guru kelompok DIKSUS dihitung sebagai peserta SLB | 1. Login sebagai Admin<br>2. Pilih kursus "Kursus DIKSUS 14 des 2026"<br>3. Lihat kartu SIAGA | Cakupan memuat "Jenjang: SLB, DIKSUS". Jumlah tampil sebagai angka bulat positif. Jika staging tidak punya data SLB di SIAGA (dikonfirmasi tim), kartu menampilkan pesan status "Belum ada data dari SIAGA…" tanpa jumlah dan tanpa angka menyesatkan. | Kartu menampilkan "Belum ada data dari SIAGA. Angka akan tampil setelah sinkronisasi pertama berhasil." dan "Sinkronisasi terakhir dengan SIAGA gagal." tanpa jumlah. Diterima: staging tidak punya data guru jenjang SLB di SIAGA (dikonfirmasi tim; di env lain ada). | 1.0s — dianggap Pass atas konfirmasi tim | Positive | Pass | P2 | - |
| TC07-P | Akses role Fasilitator | Fasilitator melihat angka kartu SIAGA yang sama dengan Admin | Tiket: hasil perhitungan sama untuk tiga role | 1. Login sebagai Fasilitator (storageState)<br>2. Buka Monitoring → tab Progres Belajar Peserta<br>3. Pilih kursus yang tersedia<br>4. Bandingkan cakupan dan jumlah kartu dengan tampilan Admin untuk kursus yang sama | Kartu tampil. Cakupan dan jumlah sama dengan Admin. | Hasilnya sama | 2.3s — kursus Fasilitator: "Kursus Baru Fasil 3" (kursus DASMEN 4 jenjang tidak ada di akses Fasilitator, URL-nya 404) | Positive | Pass | P2 | - |
| TC08-P | Akses role Instruktur | Instruktur melihat angka kartu SIAGA yang sama dengan Admin | Tiket: hasil perhitungan sama untuk tiga role | 1. Login sebagai Instruktur (storageState)<br>2. Buka Monitoring → tab Progres Belajar Peserta<br>3. Pilih kursus lalu pilih materi<br>4. Bandingkan cakupan dan jumlah kartu dengan tampilan Admin untuk kursus yang sama | Kartu tampil. Cakupan dan jumlah sama dengan Admin. | Hasilnya sama | 2.4s | Positive | Pass | P2 | - |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC09-N | Akses tanpa login | Halaman Monitoring tidak bisa dibuka tanpa login | Verifikasi akses tanpa sesi ditolak | 1. Buka `/fasilitator/monitoring/?tab=progres` tanpa login | Diarahkan ke halaman login. Kartu SIAGA tidak tampil. | Hasilnya sama | 1.0s | Negative | Pass | P1 | - |
| TC10-N | Akses role Peserta | Peserta tidak boleh mengakses Monitoring | Verifikasi role Peserta ditolak | 1. Login sebagai Peserta (storageState)<br>2. Buka `/fasilitator/monitoring/?tab=progres` | Akses ditolak (403 / redirect). Kartu SIAGA tidak tampil. | Hasilnya sama | 0.5s | Negative | Pass | P1 | - |
| TC11-N | Belum memilih kursus | Kartu SIAGA tidak menampilkan angka salah tanpa kursus terpilih | Verifikasi halaman aman saat `course_id` kosong | 1. Login sebagai Admin<br>2. Buka `/fasilitator/monitoring/?tab=progres` tanpa memilih kursus | Tidak ada error 500. Jika kartu tampil, tidak ada teks "NaN", "undefined", atau "null". | Hasilnya sama | 0.7s | Negative | Pass | P2 | - |
| TC12-N | `course_id` tidak valid | UUID kursus ngawur ditangani dengan aman | Verifikasi kursus yang tidak ada tidak menghasilkan angka atau error server | 1. Login sebagai Admin<br>2. Buka `?tab=progres&course_id=00000000-0000-0000-0000-000000000000`<br>3. Buka `?tab=progres&course_id=abc` | Tidak ada error 500. Kartu SIAGA tidak menampilkan angka. | Hasilnya sama | 0.5s | Negative | Pass | P2 | - |
| TC13-N | Malicious input rejected | SQL injection dan XSS pada parameter filter ditolak | Verifikasi input validation pada `course_id` | 1. Login sebagai Admin<br>2. Buka `?tab=progres&course_id=' OR '1'='1`<br>3. Buka `?tab=progres&course_id=<script>alert(1)</script>` | Tidak ada error 500 atau pesan SQL error. Tidak ada popup `alert`. Payload tidak dieksekusi. Kartu SIAGA tidak menampilkan angka. | Hasilnya sama | 0.5s | Negative | Pass | P1 | - |
| TC14-N | Kursus belum punya data sinkron | Kondisi belum ada data ditangani dengan pesan jelas | Verifikasi kartu tanpa angka menampilkan pesan status, bukan angka menyesatkan | 1. Login sebagai Admin<br>2. Pilih kursus yang kartu SIAGA-nya belum punya angka (saat ini "Kursus DIKSUS 14 des 2026")<br>3. Lihat kartu | Kartu menampilkan pesan status ("Belum ada data dari SIAGA…" dan/atau "Sinkronisasi terakhir dengan SIAGA gagal"). Tidak ada angka 0, "NaN", atau "undefined" yang tampil sebagai jumlah. | Kartu menampilkan pesan status "Belum ada data dari SIAGA…" dan "Sinkronisasi terakhir dengan SIAGA gagal." tanpa angka 0/NaN/undefined. | 0.8s | Negative | Pass | P3 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC15-E | Label cakupan konsisten di semua kursus | Cakupan jenjang di kartu sama dengan jenjang kursus untuk seluruh kursus | Sapuan seluruh kursus di filter untuk menemukan kartu yang belum mengikuti jenjang kursus | 1. Login sebagai Admin<br>2. Untuk tiap kursus di filter, baca label "Jenjang: ..." kursus dan cakupan kartu SIAGA<br>3. Bandingkan | Untuk kursus DASMEN dan DIKSUS/PAUD yang sudah sinkron, daftar jenjang di cakupan kartu sama dengan daftar jenjang kursus. Kursus SEMUA tanpa filter jenjang. Kursus yang belum sinkron ulang menampilkan catatan "akan diperbarui otomatis", bukan angka SEMUA tanpa catatan. | Hasilnya sama | 13.1s — 28 dari 29 kursus diperiksa; 1 dilewati (Kursus DIKSUS, belum ada angka) | Edge Case | Pass | P2 | - |
| TC16-E | Format angka dan waktu sinkron | Angka dan waktu sinkron tampil dengan format benar | Verifikasi format tampilan | 1. Login sebagai Admin<br>2. Pilih kursus "LMS PPKB Daring DASMEN SD"<br>3. Baca jumlah dan teks "Sinkron terakhir" | Jumlah berupa angka bulat positif dengan pemisah ribuan titik. Teks berformat "Sinkron terakhir: D Mmm YYYY, HH:mm WIB". | Hasilnya sama | 1.2s | Edge Case | Pass | P2 | - |
| TC17-E | Jenjang berbeda menghasilkan jumlah berbeda | Jumlah per-jenjang berbeda dan lebih kecil dari SEMUA | Verifikasi tidak ada kursus berjenjang yang menampilkan angka SEMUA | 1. Login sebagai Admin<br>2. Baca jumlah kursus SD, SMP, dan SMA+SMK<br>3. Bandingkan dengan kursus SEMUA | Tiap jumlah per-jenjang lebih kecil dari jumlah kursus SEMUA. Tidak ada kursus DASMEN yang menampilkan jumlah sama dengan SEMUA. | Hasilnya sama | 2.6s | Edge Case | Pass | P2 | - |
| TC18-E | Ganti kursus berurutan | Kartu ter-update saat kursus diganti | Verifikasi tidak ada angka lama (stale) saat pindah kursus | 1. Login sebagai Admin<br>2. Pilih "LMS PPKB Daring DASMEN SD" lalu catat cakupan dan jumlah<br>3. Ganti ke "LMS PPKB Daring DASMEN SMP"<br>4. Kembali ke kursus pertama | Cakupan dan jumlah berubah mengikuti kursus terpilih. Saat kembali ke kursus pertama, nilai sama dengan semula. | Hasilnya sama | 2.1s | Edge Case | Pass | P2 | - |

---

## Test Coverage Analysis

**Prioritas**: P1 3 · P2 14 · P3 1 (rubrik risk-based-prioritization, migrasi otomatis 2026-10-21 — tinjau P1) — P1: TC09-N, TC10-N, TC13-N

### Functional Coverage
✅ **Perhitungan per kelompok jenjang** - DASMEN satu jenjang, DASMEN multi-jenjang, SEMUA, PAUD, DIKSUS (TC01-P sampai TC06-P)
✅ **Relasi antar kursus** - per-jenjang = multi-jenjang, SEMUA ≥ DASMEN (TC03-P, TC04-P, TC17-E)
✅ **Akses per role** - Admin, Fasilitator, Instruktur sama; Peserta dan tanpa login ditolak (TC07-P sampai TC10-N)
✅ **Konsistensi label** - Cakupan kartu vs jenjang kursus di seluruh kursus (TC15-E)
✅ **Kondisi belum ada data** - Pesan status tanpa angka menyesatkan (TC14-N)

### Technical Coverage
✅ **Input validation** - SQL injection dan XSS pada `course_id` (TC12-N, TC13-N)
✅ **Error handling** - `course_id` kosong dan tidak valid (TC11-N, TC12-N)
✅ **Format tampilan** - Angka dan waktu sinkron (TC16-E)

Tidak tercakup: angka absolut dari SIAGA (tiket tidak punya acuan), perubahan setting jenjang kursus lalu angka ikut berubah (butuh mengubah data), dan kegagalan sinkronisasi yang disengaja.

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (7 total)

#### TC01-P — Kartu SIAGA kursus DASMEN (SD) dihitung per jenjang SD

**Expected Result**: Label kursus "DASMEN (SD)". Cakupan memuat "Jenjang: SD". Jumlah tampil sebagai angka bulat positif dengan pemisah ribuan. Teks "Sinkron terakhir" tampil.

![Kartu SIAGA kursus DASMEN SD](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0002-jumlah-peserta-siaga-test/screenshots/positive-01-dasmen-sd.png)
_Step 1: Kartu SIAGA kursus DASMEN SD_

#### TC02-P — Kartu SIAGA kursus DASMEN (SMP) dihitung per jenjang SMP

**Expected Result**: Cakupan memuat "Jenjang: SMP". Jumlah tampil dan berbeda dari kursus DASMEN SD.

![Kartu SIAGA kursus DASMEN SMP](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0002-jumlah-peserta-siaga-test/screenshots/positive-02-dasmen-smp.png)
_Step 1: Kartu SIAGA kursus DASMEN SMP_

#### TC03-P — Jumlah kursus DASMEN 4 jenjang = jumlah per-jenjang

**Expected Result**: Cakupan memuat "Jenjang: SD, SMP, SMA, SMK". Jumlah = SD + SMP + (SMA, SMK).

![Kartu SIAGA kursus DASMEN 4 jenjang](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0002-jumlah-peserta-siaga-test/screenshots/positive-03-dasmen-4-jenjang.png)
_Step 1: Kartu SIAGA kursus DASMEN 4 jenjang_

#### TC04-P — Kursus SEMUA dihitung tanpa filter jenjang

**Expected Result**: Cakupan tidak memuat filter "Jenjang:". Jumlah ≥ kursus DASMEN 4 jenjang.

![Kartu SIAGA kursus kelompok SEMUA](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0002-jumlah-peserta-siaga-test/screenshots/positive-04-semua-jenjang.png)
_Step 1: Kartu SIAGA kursus kelompok SEMUA_

#### TC05-P — Kelompok PAUD dihitung sebagai TK-PAUD

**Expected Result**: Cakupan memuat wilayah kursus dan "Jenjang: TK-PAUD". Jumlah tampil.

![Kartu SIAGA kursus PAUD](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0002-jumlah-peserta-siaga-test/screenshots/positive-05-paud-tk-paud.png)
_Step 1: Kartu SIAGA kursus PAUD_

#### TC07-P — Fasilitator melihat angka kartu SIAGA yang sama dengan Admin

**Expected Result**: Kartu tampil. Cakupan dan jumlah sama dengan Admin.

![Kartu SIAGA sebagai Fasilitator](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0002-jumlah-peserta-siaga-test/screenshots/positive-07-fasilitator-kartu-siaga.png)
_Step 1: Kartu SIAGA sebagai Fasilitator_

#### TC08-P — Instruktur melihat angka kartu SIAGA yang sama dengan Admin

**Expected Result**: Kartu tampil. Cakupan dan jumlah sama dengan Admin.

![Kartu SIAGA sebagai Instruktur (kursus + materi dipilih)](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0002-jumlah-peserta-siaga-test/screenshots/positive-08-instruktur-dasmen-sd.png)
_Step 1: Kartu SIAGA sebagai Instruktur (kursus + materi dipilih)_

TC06-P tidak punya screenshot: kartu kursus DIKSUS tidak menampilkan jumlah di staging (tidak ada data SLB). Bukti ada di video `videos/TC06-P.webm`.


---

## Test Execution Details

- ✅ **TC01-P** (1.7s)
- ✅ **TC02-P** (1.7s)
- ✅ **TC03-P** (2.9s)
- ✅ **TC04-P** (1.8s)
- ✅ **TC05-P** (1.2s)
- ✅ **TC06-P** (1.0s)
- ✅ **TC07-P** (2.3s)
- ✅ **TC08-P** (2.4s)
- ✅ **TC09-N** (1.0s)
- ✅ **TC10-N** (0.5s)
- ✅ **TC11-N** (0.7s)
- ✅ **TC12-N** (0.5s)
- ✅ **TC13-N** (0.5s)
- ✅ **TC14-N** (0.8s)
- ✅ **TC15-E** (13.1s)
- ✅ **TC16-E** (1.2s)
- ✅ **TC17-E** (2.6s)
- ✅ **TC18-E** (2.1s)

Video per TC: `results/tests/0002-jumlah-peserta-siaga-test/videos/<TC-ID>.webm`. Tidak ada trace (tidak ada TC gagal).

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium (Desktop Chrome)
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `dashboard-monitoring-siaga-verval` (getByTestId) - container kartu Jumlah Peserta PAI SIAGA
- `dashboard-monitoring-siaga-verval-scope` (getByTestId) - cakupan (mis. "Nasional · Jenjang: SD")
- `dashboard-monitoring-siaga-verval-count` (getByTestId) - jumlah peserta
- `dashboard-monitoring-siaga-verval-synced-at` (getByTestId) - waktu sinkron terakhir
- `dashboard-monitoring-siaga-verval-pending` / `dashboard-monitoring-siaga-verval-failed` (getByTestId) - pesan belum ada data / sinkron gagal
- `monitoring-course-jenjang` (getByTestId) - label kelompok jenjang dan jenjang kursus
- `select[name="course_id"]` / `select[name="bundle_id"]` (CSS) - filter kursus dan materi; pemilihan lewat URL `?tab=progres&course_id=<uuid>[&bundle_id=<uuid>]`
- URL per role: Admin dan Fasilitator `/fasilitator/monitoring/`, Instruktur `/instruktur/monitoring/`
- Reuse: POM `MonitoringProgressPage` dan `InstrukturMonitoringProgressPage` dari tiket 00161V (ditambah locator kartu SIAGA)

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: 1280x720
- Action timeout: 15000ms
- Workers: 2 (server lambat di bawah beban paralel)
- Auth: `storageState` per role di `tests/fixtures/.auth/<role>.json`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

| Metric | Value |
|---|---|
| Success rate | 18/18 (100%) |
| Positive | 8/8 Pass |
| Negative | 6/6 Pass |
| Edge Case | 4/4 Pass |
| Flakiness | 0 (tidak ada retry; run kedua setelah perbaikan TC07 konsisten) |
| Retry count | 0 |

---

## Recommendations & Findings

### Temuan

Tidak ada temuan terbuka.

**Catatan TC06-P (DIKSUS → SLB)**: kursus "Kursus DIKSUS 14 des 2026" tidak menampilkan jumlah ("Belum ada data dari SIAGA…", "Sinkronisasi terakhir dengan SIAGA gagal."). Setelah dicek tim, penyebabnya staging tidak punya data guru jenjang SLB di SIAGA, sedangkan di env lain datanya ada. Dinyatakan Pass. Perhitungan DIKSUS → SLB dengan angka nyata belum terverifikasi di staging; perlu dicek ulang di env yang punya data SLB. Test kini menerima kondisi tanpa jumlah (dengan pesan status) dan tetap meng-assert jumlah > 0 bila datanya ada.

### Strengths
- Relasi antar kursus konsisten: SD + SMP + (SMA, SMK) = DASMEN 4 jenjang, dan SEMUA ≥ DASMEN.
- Hasil Admin, Fasilitator, dan Instruktur sama.
- Cakupan jenjang di kartu cocok dengan jenjang kursus di 28 kursus yang sudah sinkron (TC15-E).
- Parameter `course_id` yang tidak valid atau berisi payload SQL/XSS tidak menghasilkan error server maupun angka.

### Observations
- Fasilitator hanya bisa mengakses kursus yang ditugaskan kepadanya. URL kursus DASMEN 4 jenjang mengembalikan 404 untuk Fasilitator, jadi TC07-P memakai kursus dari filter Fasilitator sendiri.
- Angka kartu berubah mengikuti sinkronisasi otomatis, jadi test memakai perbandingan relasional, bukan angka tetap.
- Angka absolut dari SIAGA tidak bisa diverifikasi (tiket tidak punya acuan).

### Potential Improvements
- Tambah test perubahan jenjang kursus → angka ikut berubah (butuh data uji khusus yang boleh diubah).

---

## Conclusion

Fitur kartu Jumlah Peserta PAI SIAGA berfungsi sesuai tiket 001626 untuk kelompok DASMEN (per jenjang dan multi-jenjang), SEMUA, dan PAUD, serta konsisten untuk Admin, Fasilitator, dan Instruktur. Kursus kelompok DIKSUS tidak menampilkan jumlah karena staging tidak punya data SLB di SIAGA (dikonfirmasi tim), sehingga TC06-P dinyatakan Pass; perhitungan DIKSUS → SLB dengan angka nyata perlu dicek di env yang punya data.

**Key Results**
- 18 dari 18 test case Pass.
- Tidak ada temuan terbuka.

**Quality Assessment**: ✅ Baik (dengan catatan DIKSUS → SLB belum terverifikasi angka nyata di staging)

---

**Test File Location**: `tests/e2e/0002-jumlah-peserta-siaga-test.spec.ts`
**Test Report Generated**: 2026-12-15
**QA Engineer**: Rakib
