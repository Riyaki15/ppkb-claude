# Test Type: Functionality

> 📋 **DRAFT — Awaiting Approval** (generated 2026-12-28 11:40, version 1)
> Skenario di bawah belum di-execute. Review test cases, edit manual kalau perlu, lalu jalankan `/imp.implement 0019-catatan-penanda-waktu-nol-test` untuk eksekusi.
> ⛔ Semua TC terhambat: panel Catatan disembunyikan di player peserta (tiket 0015LV).

## TITLE NAME
Testing menu Catatan Pelajaran (penanda waktu 0:00)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-28

## Status
📋 DRAFT — Awaiting Approval

## Group Menu
Pembelajaran Peserta

## Description
Memastikan penanda waktu `0:00` pada Catatan Pelajaran tidak hilang setelah catatan diedit.

**Sumber validasi skenario**

0. Tiket [#0016FC](https://sentric.impstudio.id/ticket/0016FC/) — Current Condition, Expected Result, Step to Reproduce, Evidence (dibaca 2026-12-28; lengkap)
0'. Tiket terkait [#0015LV](https://sentric.impstudio.id/ticket/0015LV/) — fitur Tanya Jawab dan Catatan disembunyikan dari halaman pembelajaran peserta (status done)

Dokumen acuan: tidak dikonfigurasi. Registri keputusan: tidak ada keputusan untuk test 0019.

> ⚠️ **Selisih tiket 0016FC vs staging/0015LV** (keputusan: belum ada): langkah 0016FC memakai panel Catatan di player belajar, sedangkan markup player memuat komentar `Tanya Jawab & Catatan disembunyikan, 0015LV`. Pemeriksaan 2026-12-28 dengan akun `peserta` dan `peserta2`: tidak ada panel Catatan pada pelajaran mana pun yang bisa dibuka. Perlu jawaban developer/PO: apakah panel akan ditampilkan lagi, atau tiket diverifikasi lewat cara lain (unit test backend atau endpoint catatan).

Perbaikan menurut tiket: branch `fix/catatan-timestamp-nol`, commit `fe1a7721`, 24 test modul catatan lulus. Belum dipastikan sudah di-deploy ke staging.

TC tanpa Ref: TC04-N (error guessing: XSS pada teks catatan, tidak diatur tiket) dan TC06-E (error guessing: nilai kosong terbaca sebagai 0, tidak diatur tiket).

### Flow Tiket

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| Flow 1 | Login sebagai Peserta dan buka pelajaran pada kursus yang diikuti | TC01-P, TC02-P |
| Flow 2 | Buat catatan dengan detik 0 | TC01-P, TC02-P, TC03-N |
| Flow 3 | Klik Edit pada catatan tersebut | TC01-P, TC03-N, TC05-E, TC07-E |
| Flow 4 | Ubah teksnya saja, lalu Simpan; lencana 0:00 tetap ada | TC02-P |

## Pre-Condition
1. ⛔ Butuh panel Catatan tampil di player belajar (saat ini disembunyikan, 0015LV)
2. Login sebagai Peserta
3. Buka pelajaran pada kursus yang diikuti, mis. `/learn/kursus-dasmen-sd-14des-2026-5/`
4. Perbaikan commit `fe1a7721` sudah di-deploy ke staging

## User Role
Peserta

## User Login Data
username: rakibpeserta@yopmail.com
password: lihat `tests/fixtures/credentials.ts` (sesi tersimpan `tests/fixtures/.auth/peserta.json`)

## Test Data
Catatan baru dengan teks berprefiks `QA0019` per TC. Nilai detik: `0`, `65`, dan kosong. Akun `peserta2` tidak dipakai (menyimpan data uji 0017).

**Lifecycle**: afterAll (delete via UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | (menunggu eksekusi) |
| **Total Test Cases** | (menunggu eksekusi) |
| **Browser** | (menunggu eksekusi) |
| **Playwright Version** | (menunggu eksekusi) |
| **Node Version** | (menunggu eksekusi) |
| **Execution Date** | (menunggu eksekusi) |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 7 |
| Pass | 0 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **7** |

**Result**: (menunggu eksekusi)

## Tiket / Reference
[#0016FC](https://sentric.impstudio.id/ticket/0016FC/), terkait [#0015LV](https://sentric.impstudio.id/ticket/0015LV/)

## Tracker
Bug

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Edit catatan detik 0 | Kolom detik terisi 0 | Form edit menampilkan nilai 0, bukan kosong | 1. Buka pelajaran<br>2. Buat catatan dengan detik 0<br>3. Klik Edit pada catatan itu | Lencana `0:00` tampil; kolom detik di form edit berisi `0` | (pending) | (pending) | Positive | Ready to Test | P2 | Flow 1, Flow 2, Flow 3 |
| TC02-P | Simpan perubahan teks saja | Penanda 0:00 tetap ada | Mengubah teks tidak menghapus penanda waktu | 1. Buat catatan dengan detik 0<br>2. Klik Edit<br>3. Ubah teks saja, klik Simpan<br>4. Reload halaman | Teks berubah; lencana `0:00` tetap ada setelah disimpan dan setelah reload | (pending) | (pending) | Positive | Ready to Test | P1 | Flow 1, Flow 2, Flow 4 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC03-N | Kosongkan kolom detik | Penanda waktu terhapus | Mengosongkan kolom detik tetap menghapus penanda | 1. Buat catatan dengan detik 0<br>2. Klik Edit<br>3. Kosongkan kolom detik<br>4. Klik Simpan<br>5. Reload halaman | Catatan tersimpan tanpa lencana waktu, juga setelah reload | (pending) | (pending) | Negative | Ready to Test | P2 | Flow 2, Flow 3 |
| TC04-N | Keamanan input catatan | Script di teks catatan tidak dieksekusi | Teks catatan di-escape saat ditampilkan dan diedit (error guessing: XSS) | 1. Buat catatan berisi `QA0019 <img src=x onerror=alert(1)>` dengan detik 0<br>2. Klik Edit<br>3. Klik Simpan | Teks tampil apa adanya, tidak ada dialog alert, tidak ada error server | (pending) | (pending) | Negative | Ready to Test | P1 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC05-E | Detik selain 0 | Catatan detik 65 tidak berubah | Regresi untuk penanda waktu bukan nol | 1. Buat catatan dengan detik 65<br>2. Klik Edit<br>3. Ubah teks saja, klik Simpan | Kolom detik berisi `65` saat diedit; lencana `1:05` tetap ada | (pending) | (pending) | Edge Case | Ready to Test | P2 | Flow 3 |
| TC06-E | Tanpa penanda waktu | Kosong tidak berubah menjadi 0 | Nilai kosong tidak boleh terbaca sebagai 0 (error guessing: regresi nilai kosong) | 1. Buat catatan tanpa mengisi detik<br>2. Klik Edit<br>3. Ubah teks saja, klik Simpan | Kolom detik kosong saat diedit; tidak muncul lencana `0:00` | (pending) | (pending) | Edge Case | Ready to Test | P2 | - |
| TC07-E | Ubah penanda ke 0 | Detik 65 diubah menjadi 0 | Nilai 0 dari proses edit ikut tersimpan | 1. Buat catatan dengan detik 65<br>2. Klik Edit<br>3. Ganti detik menjadi 0, klik Simpan<br>4. Klik Edit lagi | Lencana menjadi `0:00`; kolom detik berisi `0` | (pending) | (pending) | Edge Case | Ready to Test | P3 | Flow 3 |

---

## Test Coverage Analysis

**Prioritas**: P1 2 · P2 4 · P3 1 (rubrik risk-based-prioritization) — P1: TC02-P, TC04-N

### Functional Coverage
✅ **Penanda waktu nol** - tampil di form edit dan bertahan setelah disimpan
✅ **Regresi** - kosongkan detik, detik bukan nol, tanpa penanda

### Technical Coverage
✅ **Persistensi** - diverifikasi ulang setelah reload
✅ **Keamanan input** - escaping teks catatan

---

## Test Artifacts

(menunggu eksekusi)

---

## Test Execution Details

(belum dijalankan)

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON

### Locators Used
- Panel Catatan (form, kolom teks, kolom detik, tombol Edit/Simpan/Hapus, lencana waktu) - **belum bisa ditentukan**, markup tidak ada di halaman staging
- `[data-testid^="player-link-lesson-content-"]` - daftar pelajaran (POM `LearnCoursePage`)

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Sesi: storageState `peserta`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

(menunggu eksekusi)

---

## Recommendations & Findings

(post-execution analysis)

---

## Conclusion

(menunggu eksekusi)

---

**Test File Location**: `tests/e2e/0019-catatan-penanda-waktu-nol-test.spec.ts`
**Test Report Generated**: 2026-12-28
**QA Engineer**: Rakib
