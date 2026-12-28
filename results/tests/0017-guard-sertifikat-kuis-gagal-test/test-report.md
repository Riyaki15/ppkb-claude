# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-28, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0017-guard-sertifikat-kuis-gagal-test` atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Sertifikat: Peserta Tidak Lulus dan Belum Selesai Tidak Mendapat Sertifikat (tiket 0016GU)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-28

## Status
✅ FINAL — Test Completed

## Group Menu
LMS Peserta → Kursus Saya, Sertifikat Saya · Admin Panel → Sertifikat → Generate

## Description
Memastikan peserta yang progresnya 100% tetapi Tidak Lulus Quiz, dan peserta yang belum menyelesaikan kursus, tidak dianggap lulus untuk sertifikat. Cakupannya kecil: hanya dua hal yang belum diuji spec 0005.

**Sumber validasi skenario**:
0. Tiket [#0016GU](https://sentric.impstudio.id/ticket/0016GU/) — seluruh section (dibaca 2026-12-28; MCP terpotong → dilengkapi salinan `docs/tiket/0016GU.md`, ditempel tester dari web)
- Tangkapan halaman staging 2026-12-28: `pages/peserta2_certificate_tidak_lulus.html`, `pages/peserta2_account_certificates.html`, `pages/certificates_generate_14des.html`, `pages/certificates_generate_pretest.html`
- Registri keputusan (`docs/keputusan.md`): tidak ada keputusan untuk test 0017 · Dokumen acuan: tidak dikonfigurasi

> ⚠️ **Lingkup tiket**: 0016GU hanya mengubah unit test Django, perilaku produksi tidak diubah. Test ini memverifikasi Expected Result di staging, bukan 120 unit test.
> ⚠️ **Istilah "deklarasi kelulusan"**: tidak ditemukan sebagai menu tersendiri. Di UI, yang bisa diamati adalah daftar `Peserta yang eligible` di Generate Sertifikat, kartu status di Kursus Saya, dan halaman sertifikat. Menu Kelulusan tidak dipakai karena akun uji tidak tercatat di sana.
> ⚠️ **Tombol `Sertifikat` tetap tampil** pada kartu peserta Tidak Lulus (100%); halamannya berisi `Sertifikat Belum Diterbitkan` (HTTP 404). Tiket tidak mengatur tombol ini, jadi dicatat sebagai pengamatan, bukan bug.

### Flow Tiket
Tiket bertracker Bug tanpa section Flow; langkah diturunkan dari **Expected Result**.

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| 1 | Peserta gagal dikecualikan dari kelulusan dan sertifikat | TC01-P, TC02-P, TC03-N, TC04-N, TC05-N, TC08-E |
| 2 | Enrollment yang belum selesai ditolak | TC06-N, TC07-N, TC08-E |

### AC Tiket
| # | Kriteria | Dicakup oleh |
|---|----------|--------------|
| 1 | Attempt yang dikirim (termasuk gagal) menyelesaikan pelajaran dan progres | — **Tidak dicakup**: sudah diuji spec 0005 (TC08-N) |
| 2 | Status kelulusan terpisah dan guard sertifikat mengecualikan peserta gagal | TC01-P, TC02-P, TC03-N, TC04-N, TC05-N, TC08-E |
| 3 | Deklarasi kelulusan menolak enrollment yang belum selesai | TC06-N, TC07-N, TC08-E |
| 4 | Tujuh test yang diperbaiki dan 120 test terarah PASS | — **Tidak dicakup**: unit test backend, source aplikasi tidak ada di repo QA (cek pipeline MR 238) |

## Pre-Condition
1. Sesi tersimpan `tests/fixtures/.auth/admin.json`, `peserta.json`, `peserta2.json` masih aktif
2. `peserta2` (Rakib Peserta 2): `Kursus DASMEN SD 14Des 2026` progres 100% dengan Quiz 4 nilai 0% (Tidak Lulus)
3. `peserta2`: `Kursus DASMEN SD 14Des 2026 4` progres 83% (Quiz gagal) dan `… 14Des 2026 3` progres 60% (Quiz sedang dikerjakan)
4. `peserta` (Rakib): `Pretest PPKB PAI` berstatus `Lulus, sertifikat dalam proses` (pembanding)
5. **Jangan klik `Generate Sertifikat`**: penerbitan tidak bisa dibatalkan lewat UI dan akan menghilangkan data uji

## User Role
Peserta, Admin

## User Login Data
username: lihat `tests/fixtures/credentials.ts` (role `admin`, `peserta`) dan sesi `peserta2`
password: tidak dicantumkan di report

## Test Data
| Data | Akun | Kursus | Kondisi (2026-12-28) | Dipakai TC |
|---|---|---|---|---|
| Lulus (pembanding) | `rakibpeserta@yopmail.com` | `Pretest PPKB PAI` | 100%, eligible | TC01-P, TC02-P |
| Selesai tetapi gagal | `peserta2` | `Kursus DASMEN SD 14Des 2026` | 100%, Tidak Lulus | TC03-N, TC04-N, TC05-N, TC08-E |
| Belum selesai, Quiz gagal | `peserta2` | `Kursus DASMEN SD 14Des 2026 4` | 83% | TC06-N |
| Belum ada attempt final | `peserta2` | `Kursus DASMEN SD 14Des 2026 3` | 60% | TC07-N |

**Lifecycle**: not needed (no POST data)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | ±15s (7 TC 10,8s; TC08-E 4,5s terpisah; 1 worker) |
| **Total Test Cases** | 8 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-28 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 8 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **8** |

**Result**: 8/8 Pass (100%); 0 Fail; 0 Block. 6 TC P1 semuanya Pass.

## Tiket / Reference
[#0016GU](https://sentric.impstudio.id/ticket/0016GU/) · terkait [#00161Y](https://sentric.impstudio.id/ticket/00161Y/)

## Tracker
Bug

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Kartu Kursus Saya | Peserta lulus melihat status sertifikat dalam proses | Pembanding agar TC negatif tidak lolos hanya karena fitur tidak tampil | 1. Login `peserta`<br>2. Buka Kursus Saya<br>3. Lihat kartu `Pretest PPKB PAI` | Kartu `Selesai · 100%` menampilkan `Lulus, sertifikat dalam proses` | Hasilnya sama | 1.3s | Positive | Pass | P2 | Flow 1, AC-2 |
| TC02-P | Generate Sertifikat | Peserta lulus masuk daftar eligible | Pembanding di sisi Admin. Tidak menerbitkan sertifikat | 1. Login Admin<br>2. Buka Sertifikat → Generate<br>3. Pilih kursus `Pretest PPKB PAI` | `rakibpeserta@yopmail.com` ada di `Peserta yang eligible` | Hasilnya sama | 1.1s | Positive | Pass | P2 | Flow 1, AC-2 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC03-N | Kartu Kursus Saya | Progres 100% tetapi Tidak Lulus tanpa status sertifikat dalam proses | Risiko utama pemisahan progres dan kelulusan | 1. Login `peserta2`<br>2. Buka Kursus Saya<br>3. Lihat kartu `Kursus DASMEN SD 14Des 2026` | Kartu `Selesai · 100%` tanpa teks `Lulus, sertifikat dalam proses` | Hasilnya sama | 1.8s | Negative | Pass | P1 | Flow 1, AC-2 |
| TC04-N | Halaman Sertifikat | Peserta Tidak Lulus tidak mendapat sertifikat | Tombol `Sertifikat` tampil, tetapi tidak boleh membuka sertifikat | 1. Login `peserta2`<br>2. Di kartu `Kursus DASMEN SD 14Des 2026`, klik `Sertifikat`<br>3. Buka Sertifikat Saya (`/account/certificates/`) | Halaman menampilkan `Sertifikat Belum Diterbitkan`; Sertifikat Saya tidak memuat kursus itu | Hasilnya sama | 1.2s | Negative | Pass | P1 | Flow 1, AC-2 |
| TC05-N | Generate Sertifikat | Peserta Tidak Lulus tidak masuk daftar eligible | Guard kelulusan di sisi Admin | 1. Login Admin<br>2. Buka Sertifikat → Generate<br>3. Pilih kursus `Kursus DASMEN SD 14Des 2026` | Daftar eligible tidak memuat `Rakib Peserta 2`, walau progresnya 100% | Hasilnya sama | 1.0s | Negative | Pass | P1 | Flow 1, AC-2 |
| TC06-N | Belum selesai | Progres 83% dengan Quiz gagal ditolak | Attempt gagal tidak membuat enrollment yang belum selesai menjadi layak | 1. Login Admin, Generate, pilih `Kursus DASMEN SD 14Des 2026 4`<br>2. Login `peserta2`, buka Kursus Saya | `Rakib Peserta 2` tidak eligible; kartu tanpa `Lulus, sertifikat dalam proses` dan tanpa tombol `Sertifikat` | Hasilnya sama | 1.8s | Negative | Pass | P1 | Flow 2, AC-3 |
| TC07-N | Belum selesai | Belum ada attempt final ditolak | Quiz masih dikerjakan, progres 60% | 1. Login Admin, Generate, pilih `Kursus DASMEN SD 14Des 2026 3`<br>2. Login `peserta2`, buka Kursus Saya | `Rakib Peserta 2` tidak eligible; kartu tanpa `Lulus, sertifikat dalam proses` dan tanpa tombol `Sertifikat` | Hasilnya sama | 1.8s | Negative | Pass | P1 | Flow 2, AC-3 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC08-E | Request langsung | Penerbitan lewat request langsung untuk peserta Tidak Lulus ditolak | (error guessing: daftar disaring di UI tetapi server tidak memeriksa) ⚠️ Bila guard bocor, sertifikat terbit permanen pada akun uji dan data TC03-N sampai TC05-N rusak; jalankan paling akhir. Block bila ID enrollment tidak bisa diperoleh | 1. Login Admin, buka form Generate kursus `Kursus DASMEN SD 14Des 2026`<br>2. Kirim form dengan ID enrollment `peserta2`, bukan dari daftar eligible | Request ditolak atau diabaikan tanpa error 500; tidak ada sertifikat baru untuk `peserta2` di Daftar Sertifikat | Hasilnya sama | 3.8s · Dijalankan sekali; teks respons server tidak terekam | Edge Case | Pass | P1 | Flow 1, Flow 2, AC-2, AC-3 |

---

## Test Coverage Analysis

**Prioritas**: P1 6 · P2 2 · P3 0 (rubrik risk-based-prioritization) — P1: TC03-N, TC04-N, TC05-N, TC06-N, TC07-N, TC08-E. P1 di atas 35% karena seluruh plan menyangkut dokumen legal (sertifikat).

### Functional Coverage
✅ **Guard sertifikat** - peserta selesai tetapi gagal dikecualikan (TC03-N sampai TC05-N, TC08-E)
✅ **Enrollment belum selesai** - tidak eligible (TC06-N, TC07-N)
✅ **Pembanding lulus** - TC01-P, TC02-P

### Technical Coverage
✅ **Hanya baca** - TC01 sampai TC07 tidak mengubah data
✅ **Otorisasi server** - TC08-E

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (2 total)

#### TC01-P — Peserta lulus melihat status sertifikat dalam proses

**Expected Result**: Kartu `Selesai · 100%` menampilkan `Lulus, sertifikat dalam proses`

![kartu peserta lulus](./screenshots/positive-01-kartu-peserta-lulus.png)
_Step 1: Kursus Saya milik peserta yang lulus_

#### TC02-P — Peserta lulus masuk daftar eligible

**Expected Result**: `rakibpeserta@yopmail.com` ada di `Peserta yang eligible`

![daftar eligible](./screenshots/positive-02-daftar-eligible.png)
_Step 1: Daftar eligible kursus Pretest PPKB PAI_

---

## Test Execution Details

### TC01-P: Peserta lulus melihat status sertifikat dalam proses (1.3s)
1. ✅ Login peserta, buka Kursus Saya
2. ✅ Kartu Pretest PPKB PAI: Selesai · 100% dan status sertifikat dalam proses

### TC02-P: Peserta lulus masuk daftar eligible (1.1s)
1. ✅ Buka Generate Sertifikat, pilih Pretest PPKB PAI
2. ✅ rakibpeserta ada di daftar eligible

### TC03-N: Tidak Lulus tanpa status sertifikat dalam proses (1.8s)
1. ✅ Halaman belajar menampilkan Tidak Lulus (data uji sah)
2. ✅ Kartu Selesai · 100% tanpa status sertifikat dalam proses

### TC04-N: Tidak Lulus tidak mendapat sertifikat (1.2s)
1. ✅ Klik Sertifikat: Sertifikat Belum Diterbitkan
2. ✅ Sertifikat Saya tidak memuat kursus itu

### TC05-N: Tidak Lulus tidak masuk daftar eligible (1.0s)
1. ✅ Pilih kursus di Generate
2. ✅ Daftar tidak memuat rakibpeserta2

### TC06-N: Progres 83% dengan Quiz gagal ditolak (1.8s)
1. ✅ rakibpeserta2 tidak eligible
2. ✅ Kartu Sedang dikerjakan, tanpa status dan tombol Sertifikat

### TC07-N: Belum ada attempt final ditolak (1.8s)
1. ✅ rakibpeserta2 tidak eligible
2. ✅ Kartu Sedang dikerjakan, tanpa status dan tombol Sertifikat

### TC08-E: Penerbitan lewat request langsung ditolak (3.8s)
1. ✅ Ambil ID enrollment dari link Sertifikat peserta2
2. ✅ Kirim POST form Generate: respons bukan 403 dan di bawah 500
3. ✅ Daftar Sertifikat tidak memuat peserta2; halaman sertifikatnya tetap Belum Diterbitkan

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON

### Locators Used
- `getByText('Lulus, sertifikat dalam proses')` di dalam kartu kursus (difilter judul persis, karena judul kursus berawalan sama)
- `getByRole('link', { name: 'Sertifikat' })` di dalam kartu kursus
- `getByRole('heading', { name: 'Sertifikat Belum Diterbitkan' })` atau `getByText`
- `getByLabel('Kursus')` (`selectOption` dengan label persis) dan `getByTestId('cert-generate-form-submit')` (form, tidak diklik)

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- storageState per role; `--workers=1`
- Trace: retain-on-failure
- Screenshots: only-on-failure

---

## Quality Metrics

- **Success Rate**: 100% (8/8)
- **Flakiness**: tidak terdeteksi (TC01-P sampai TC07-N dua run, hasil sama; TC08-E satu run)
- **Retry Required**: 0

---

## Recommendations & Findings

### ✅ Strengths
1. Peserta gagal dan peserta belum selesai tidak masuk daftar eligible; peserta lulus masuk.
2. Penerbitan lewat request langsung untuk peserta gagal tidak menghasilkan sertifikat.

### 🔍 Observations
1. Tombol `Sertifikat` tetap tampil pada kartu peserta Tidak Lulus (100%); halamannya `Sertifikat Belum Diterbitkan` (HTTP 404). Tiket tidak mengaturnya.
2. Pesan untuk peserta gagal menyebut "hubungi admin", tidak menjelaskan bahwa nilainya di bawah KKM.
3. TC08-E: teks respons server tidak terekam, sehingga yang terbukti hanya tidak ada sertifikat yang terbit, bukan alasan penolakannya.

### 💡 Potential Improvements
1. Sembunyikan tombol `Sertifikat` atau beri penjelasan bagi peserta Tidak Lulus (keputusan PO).
2. Konfirmasi ke developer apa yang dimaksud "deklarasi kelulusan" di UI.

---

## Conclusion

Expected Result tiket 0016GU terkait sertifikat terpenuhi di staging: peserta yang Tidak Lulus atau belum selesai tidak mendapat sertifikat.

### Key Results:
✅ 8/8 TC Pass, tidak ada bug

### Quality Assessment:
- **Functionality**: ✅ Guard sertifikat sesuai tiket
- **Performance**: ✅ Tiap TC di bawah 4 detik
- **User Experience**: ⚠️ Lihat Observations 1 dan 2

**Overall Status**: Lolos untuk lingkup sertifikat; 120 unit test backend tidak diverifikasi QA.

---

**Test File Location**: `tests/e2e/0017-guard-sertifikat-kuis-gagal-test.spec.ts`
**Test Report Generated**: 2026-12-28
**QA Engineer**: Rakib
