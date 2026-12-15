# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-15 11:05, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0004-monitoring-benar-salah-autocomplete-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Monitoring tab Benar/Salah — Auto Complete field Pelatihan dan Pelajaran

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-15

## Status
✅ FINAL — Test Completed

## Group Menu
Monitoring → tab Benar/Salah

## Description
Memastikan field Pelatihan dan field Pelajaran pada tab Benar/Salah mendukung auto complete (ketik untuk mencari lalu pilih) untuk role Admin, Fasilitator, dan Instruktur. Hasil pencarian tetap sesuai hak akses role, pilihan Pelajaran menyesuaikan Pelatihan yang dipilih, dan data tab Benar/Salah tampil sesuai Pelatihan dan Pelajaran terpilih.

## Pre-Condition
1. Login sebagai Admin / Fasilitator / Instruktur (sesi tersimpan di `tests/fixtures/.auth/<role>.json`)
2. Masuk menu Monitoring → tab Benar/Salah
   - Admin & Fasilitator: `/fasilitator/monitoring/?tab=benar-salah`
   - Instruktur: `/instruktur/monitoring/?tab=benar-salah`

## User Role
Admin, Fasilitator, Instruktur

## User Login Data
username: lihat `tests/fixtures/credentials.ts` (role `admin`, `fasilitator`, `instruktur`)
password: lihat `tests/fixtures/credentials.ts` (file gitignored, tidak dicantumkan di report)

## Test Data
Data existing di environment (read-only, tidak ada data yang dibuat test). Hasil analisis halaman 2026-12-15:
- **Admin**: 29 pelatihan, 13 di antaranya punya pelajaran Benar/Salah. Contoh: `Kursus DASMEN SD 11 Des 2026` → pelajaran `2 › okeh`.
- **Fasilitator**: 7 pelatihan, 2 punya pelajaran: `Kursus PPKB 4 Des 2026 lagi` dan `Kursus PPKB 4 Des 2026 lagi (Duplikasi)` → `PDF › benar/salah`. Pelatihan tanpa pelajaran, mis. `Kursus Baru Fasil 3`.
- **Instruktur**: 9 pelatihan, semuanya punya pelajaran. Contoh: `Kursus DASMEN SD 11 Des 2026` → `2 › okeh`.
- Pelatihan khusus Admin (tidak ada di daftar Fasilitator/Instruktur): `Coba Ulasan Kursus Ini`.
- Payload input: `fasil 4`, `FASIL 4`, `zzzxxq`, `<script>alert(1)</script>`, `' OR '1'='1`, string 500 karakter, emoji.

**Lifecycle**: not needed (no POST data)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 40.7s (23 TC, 2 workers) |
| **Total Test Cases** | 23 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-15 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 23 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **23** |

**Result**: 23 dari 23 test case Pass (100%). Tidak ada Fail atau Block.

## Tiket / Reference
[#001628](https://sentric.impstudio.id/ticket/001628/)

## Tracker
Change Request

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Admin membuka daftar Pelatihan | Field Pelatihan berupa auto complete | Verify field Pelatihan adalah combobox yang bisa diketik dan menampilkan daftar pelatihan saat diklik | 1. Login sebagai Admin<br>2. Buka Monitoring → tab Benar/Salah<br>3. Klik field Pelatihan (placeholder "Cari pelatihan...") | Field Pelatihan berupa input combobox (bisa diketik). Daftar opsi terbuka dan menampilkan seluruh pelatihan milik Admin beserta opsi reset "Pilih Pelatihan" | Hasilnya sama | 3.8s | Positive | Pass | P2 | - |
| TC02-P | Admin mencari Pelatihan dengan mengetik | Filter daftar Pelatihan saat mengetik | Verify daftar pelatihan tersaring sesuai kata kunci yang diketik | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Klik field Pelatihan<br>3. Ketik `DASMEN SD 11` | Daftar opsi tersaring: hanya pelatihan yang mengandung kata kunci yang tampil (`Kursus DASMEN SD 11 Des 2026`) | Hasilnya sama | 3.8s | Positive | Pass | P2 | - |
| TC03-P | Admin memilih Pelatihan hasil pencarian | Pilih Pelatihan dari hasil auto complete | Verify memilih opsi mengisi field dan mengaktifkan field Pelajaran | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `DASMEN SD 11` di field Pelatihan<br>3. Klik opsi `Kursus DASMEN SD 11 Des 2026` | Field Pelatihan terisi nama pelatihan terpilih, URL memuat `course_id`, field Pelajaran menjadi aktif (tidak lagi "Tidak tersedia") | Hasilnya sama | 2.7s | Positive | Pass | P2 | - |
| TC04-P | Admin mencari dan memilih Pelajaran | Pilih Pelajaran dari hasil auto complete lalu data tampil | Verify field Pelajaran bisa diketik, disaring, dan data Benar/Salah tampil sesuai pilihan | 1. Login sebagai Admin, pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`<br>2. Klik field Pelajaran, ketik `okeh`<br>3. Klik opsi `2 › okeh` | Daftar Pelajaran tersaring sesuai ketikan. Setelah dipilih, field terisi `2 › okeh`, URL memuat `course_id` + `lesson_id`, filter Kategori & pencarian peserta menjadi aktif, data Benar/Salah tampil sesuai Pelatihan dan Pelajaran terpilih | Hasilnya sama | 4.2s | Positive | Pass | P2 | - |
| TC05-P | Fasilitator memakai auto complete end-to-end | Auto complete Pelatihan dan Pelajaran (Fasilitator) | Verify alur lengkap ketik → pilih Pelatihan → ketik → pilih Pelajaran untuk role Fasilitator | 1. Login sebagai Fasilitator, buka tab Benar/Salah<br>2. Ketik `PPKB 4 Des` di field Pelatihan, pilih `Kursus PPKB 4 Des 2026 lagi`<br>3. Ketik `benar` di field Pelajaran, pilih `PDF › benar/salah` | Kedua field terisi sesuai pilihan, URL memuat `course_id` dan `lesson_id`, data Benar/Salah tampil sesuai pilihan | Hasilnya sama | 6.6s | Positive | Pass | P2 | - |
| TC06-P | Instruktur memakai auto complete end-to-end | Auto complete Pelatihan dan Pelajaran (Instruktur) | Verify alur lengkap ketik → pilih Pelatihan → ketik → pilih Pelajaran untuk role Instruktur | 1. Login sebagai Instruktur, buka `/instruktur/monitoring/?tab=benar-salah`<br>2. Ketik `DASMEN SD 11` di field Pelatihan, pilih `Kursus DASMEN SD 11 Des 2026`<br>3. Ketik `okeh` di field Pelajaran, pilih `2 › okeh` | Kedua field terisi sesuai pilihan, URL memuat `course_id` dan `lesson_id`, data Benar/Salah tampil sesuai pilihan | Hasilnya sama | 5.5s | Positive | Pass | P2 | - |
| TC07-P | Hasil pencarian sesuai hak akses role | Daftar Pelatihan per role | Verify opsi Pelatihan yang bisa dicari hanya yang menjadi hak akses role | 1. Login sebagai Admin, klik field Pelatihan, ketik `Coba Ulasan`<br>2. Ulangi sebagai Fasilitator<br>3. Ulangi sebagai Instruktur | Admin melihat `Coba Ulasan Kursus Ini`. Fasilitator dan Instruktur tidak melihatnya. Jumlah opsi per role sesuai data (Admin 29, Fasilitator 7, Instruktur 9, belum termasuk opsi reset) | Hasilnya sama | 10.6s | Positive | Pass | P2 | - |
| TC08-P | Memilih dengan keyboard | Navigasi keyboard pada auto complete | Verify ArrowDown/ArrowUp dan Enter bisa dipakai memilih opsi | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `DASMEN SD 11` di field Pelatihan<br>3. Tekan ArrowDown lalu Enter | Opsi aktif tersorot saat ArrowDown, Enter memilih opsi tersebut, field terisi dan field Pelajaran aktif | Hasilnya sama | 3.4s | Positive | Pass | P2 | - |
| TC09-P | Mereset pilihan Pelatihan | Reset Pelatihan lewat opsi "Pilih Pelatihan" / tombol clear | Verify pilihan Pelatihan bisa dikosongkan dan field Pelajaran kembali nonaktif | 1. Login sebagai Admin, pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`<br>2. Klik tombol reset "Reset pilih pelatihan" (atau pilih opsi "Pilih Pelatihan")<br>3. Amati field Pelatihan dan Pelajaran | Field Pelatihan kosong, field Pelajaran kembali nonaktif ("Tidak tersedia"), halaman menampilkan "Pilih pelatihan untuk melihat hasil pernyataan benar/salah peserta." | Hasilnya sama | 3.7s | Positive | Pass | P2 | - |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC10-N | Kata kunci Pelatihan tidak ditemukan | Pencarian Pelatihan tanpa hasil | Verify kata kunci yang tidak cocok tidak menampilkan pelatihan apa pun | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `zzzxxq` di field Pelatihan | Tidak ada opsi pelatihan yang tampil, pesan "Tidak ditemukan" tampil. Halaman tidak error dan tidak ter-submit | Hasilnya sama | 1.4s | Negative | Pass | P2 | - |
| TC11-N | Kata kunci Pelajaran tidak ditemukan | Pencarian Pelajaran tanpa hasil | Verify kata kunci yang tidak cocok pada Pelajaran tidak menampilkan pelajaran apa pun | 1. Login sebagai Admin, pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`<br>2. Ketik `zzzxxq` di field Pelajaran | Tidak ada opsi pelajaran yang tampil, pesan "Tidak ditemukan" tampil. Data Benar/Salah tidak berubah | Hasilnya sama | 1.8s | Negative | Pass | P2 | - |
| TC12-N | Pelajaran sebelum Pelatihan dipilih | Field Pelajaran nonaktif tanpa Pelatihan | Verify field Pelajaran tidak bisa dipakai sebelum Pelatihan dipilih | 1. Login sebagai Admin, buka tab Benar/Salah (tanpa memilih Pelatihan)<br>2. Amati field Pelajaran, Kategori, dan pencarian peserta | Field Pelajaran nonaktif dengan placeholder "Tidak tersedia", field Kategori dan pencarian peserta juga nonaktif | Hasilnya sama | 1.0s | Negative | Pass | P2 | - |
| TC13-N | Pelatihan tanpa pelajaran Benar/Salah | Pelajaran tetap nonaktif untuk Pelatihan tanpa pelajaran | Verify Pelatihan yang tidak punya pelajaran Benar/Salah tidak membuka pilihan Pelajaran | 1. Login sebagai Fasilitator, buka tab Benar/Salah<br>2. Ketik `Fasil 3`, pilih `Kursus Baru Fasil 3`<br>3. Amati field Pelajaran | Field Pelajaran tetap nonaktif ("Tidak tersedia"), tidak ada opsi Pelajaran, tidak ada error | Hasilnya sama | 1.4s | Negative | Pass | P2 | - |
| TC14-N | Akses Pelatihan di luar hak akses via URL | Pelatihan milik role lain tidak bisa dibuka lewat `course_id` | Verify hasil pencarian tetap sesuai hak akses walau `course_id` diubah manual | 1. Login sebagai Fasilitator<br>2. Buka `/fasilitator/monitoring/?tab=benar-salah&course_id=f15473c9-37a1-46f1-88f9-9d060b120b0d` (Kursus DASMEN SD 11 Des 2026, tidak ada di daftar Fasilitator) | Data pelatihan tersebut tidak ditampilkan (field Pelatihan tidak terisi nama kursus itu atau akses ditolak). Tidak ada error 500 | Hasilnya sama | 0.6s | Negative | Pass | P1 | - |
| TC15-N | Input XSS pada field Pelatihan dan Pelajaran | XSS payload ditolak / di-escape | Verify payload XSS tidak dieksekusi dan tidak merusak halaman | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `<script>alert(1)</script>` di field Pelatihan<br>3. Pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`, ketik payload yang sama di field Pelajaran | Tidak ada dialog `alert`. String tampil literal di input, tidak ada opsi yang cocok. Halaman tetap normal | Hasilnya sama | 2.2s | Negative | Pass | P1 | - |
| TC16-N | Input SQL injection pada field Pelatihan dan Pelajaran | SQL injection payload ditolak | Verify payload SQL injection dasar tidak menampilkan semua data atau memicu error server | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `' OR '1'='1` di field Pelatihan<br>3. Pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`, ketik payload yang sama di field Pelajaran | Tidak ada opsi yang cocok, tidak ada pelatihan/pelajaran tambahan yang bocor. Tidak ada error 500 atau pesan SQL | Hasilnya sama | 2.2s | Negative | Pass | P1 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC17-E | Pencarian tidak sensitif huruf besar/kecil | Case-insensitive search | Verify huruf besar, kecil, atau campuran memberi hasil yang sama | 1. Login sebagai Fasilitator, buka tab Benar/Salah<br>2. Ketik `FASIL 4` di field Pelatihan<br>3. Ketik ulang `fasil 4` | Kedua kata kunci menampilkan hasil yang sama: `Kursus Baru Fasil 4` | Hasilnya sama | 2.1s | Edge Case | Pass | P2 | - |
| TC18-E | Kata kunci dengan spasi di awal/akhir | Spasi di sekitar kata kunci | Verify spasi di awal atau akhir tidak membuat hasil hilang | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `  DASMEN SD 11  ` (spasi di awal dan akhir) di field Pelatihan | Pelatihan `Kursus DASMEN SD 11 Des 2026` tetap muncul pada daftar (atau perilaku konsisten tanpa error) | Hasilnya sama | 1.4s | Edge Case | Pass | P2 | - |
| TC19-E | Karakter khusus, emoji, dan string panjang | Input tidak lazim pada field Pelatihan | Verify emoji dan string 500 karakter tidak menyebabkan error | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `🔥💀` di field Pelatihan<br>3. Ganti dengan string `A` sebanyak 500 karakter | Tidak ada opsi yang cocok untuk kedua input, halaman tidak error/freeze, input tidak merusak layout | Hasilnya sama | 2.2s | Edge Case | Pass | P2 | - |
| TC20-E | Mengetik tanpa memilih opsi | Tutup daftar tanpa memilih (Escape / klik di luar) | Verify mengetik lalu menutup daftar tidak mengubah pilihan dan tidak mengirim filter | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `DASMEN` di field Pelatihan<br>3. Tekan Escape, lalu ulangi dan klik di luar field | Daftar menutup, tidak ada Pelatihan terpilih, URL tidak memuat `course_id`, field Pelajaran tetap nonaktif | Hasilnya sama | 2.0s | Edge Case | Pass | P2 | - |
| TC21-E | Mengganti Pelatihan setelah memilih Pelajaran | Pelajaran menyesuaikan Pelatihan baru | Verify pilihan Pelajaran lama tidak terbawa saat Pelatihan diganti | 1. Login sebagai Fasilitator, pilih `Kursus PPKB 4 Des 2026 lagi` dan Pelajaran `PDF › benar/salah`<br>2. Ketik `Fasil 3` di field Pelatihan, pilih `Kursus Baru Fasil 3` | Pelajaran lama tidak terbawa: `lesson_id` hilang dari URL, field Pelajaran nonaktif karena pelatihan baru tidak punya pelajaran, data lama tidak tampil | Hasilnya sama | 4.3s | Edge Case | Pass | P2 | - |
| TC22-E | Membuka ulang halaman dengan filter di URL | Deep link mempertahankan pilihan | Verify refresh/deep link menampilkan nilai combobox sesuai `course_id` dan `lesson_id` | 1. Login sebagai Admin, pilih Pelatihan dan Pelajaran<br>2. Salin URL lalu buka ulang (reload) | Field Pelatihan dan Pelajaran terisi sesuai pilihan sebelumnya, data Benar/Salah tampil sama | Hasilnya sama | 3.4s | Edge Case | Pass | P2 | - |
| TC23-E | Dua Pelatihan bernama mirip | Memilih opsi yang tepat di antara nama serupa | Verify `Kursus PPKB 4 Des 2026 lagi` dan versi `(Duplikasi)` bisa dibedakan | 1. Login sebagai Fasilitator, buka tab Benar/Salah<br>2. Ketik `PPKB 4 Des 2026 lagi` (2 hasil muncul)<br>3. Pilih opsi `(Duplikasi)`<br>4. Ketik `Duplikasi` di pencarian baru | Pencarian `PPKB 4 Des 2026 lagi` memunculkan kedua opsi. Memilih `(Duplikasi)` mengisi field dengan nama lengkap tersebut dan `course_id` sesuai. Kata kunci `Duplikasi` hanya menampilkan opsi itu | Hasilnya sama | 3.6s | Edge Case | Pass | P1 | - |

---

## Test Coverage Analysis

**Prioritas**: P1 4 · P2 19 · P3 0 (rubrik risk-based-prioritization, migrasi otomatis 2026-10-21 — tinjau P1) — P1: TC14-N, TC15-N, TC16-N, TC23-E

### Functional Coverage
✅ **Auto complete Pelatihan** - Ketik untuk mencari, filter daftar, pilih opsi, reset, keyboard (TC01–TC04, TC08, TC09)
✅ **Auto complete Pelajaran** - Ketik untuk mencari dan memilih, bergantung pada Pelatihan terpilih (TC04, TC11–TC13, TC21)
✅ **Per role** - Admin, Fasilitator, Instruktur (TC05–TC07)
✅ **Hak akses data** - Opsi per role dan akses `course_id` di luar hak akses (TC07, TC14)
✅ **Data tab Benar/Salah** - Tampil sesuai Pelatihan dan Pelajaran terpilih (TC04–TC06, TC22)

### Technical Coverage
✅ **Input validation** - XSS dan SQL injection dasar (TC15, TC16), emoji dan string panjang (TC19)
✅ **State & URL** - `course_id` / `lesson_id`, reset, deep link, ganti Pelatihan (TC09, TC20–TC22)
✅ **Edge input** - Case-insensitive, spasi, nama mirip (TC17, TC18, TC23)

_Di luar scope: security audit penuh (gunakan `/imp.security`), a11y mendalam (gunakan `/imp.a11y`), dan performa dengan data sangat banyak._

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (9 total)

#### TC01-P — Field Pelatihan berupa auto complete

**Expected Result**: Field Pelatihan berupa combobox; daftar opsi terbuka berisi seluruh pelatihan milik Admin beserta opsi reset.

![Daftar Pelatihan terbuka](./screenshots/positive-01-course-list-opened.png)
_Step 3: klik field Pelatihan, daftar opsi terbuka_

#### TC02-P — Filter daftar Pelatihan saat mengetik

**Expected Result**: Daftar tersaring sesuai kata kunci.

![Daftar Pelatihan tersaring](./screenshots/positive-02-course-filtered.png)
_Step 3: ketik DASMEN SD 11, hanya pelatihan yang cocok tampil_

#### TC03-P — Pilih Pelatihan dari hasil auto complete

**Expected Result**: Field terisi, URL memuat course_id, field Pelajaran aktif.

![Pelatihan terpilih](./screenshots/positive-03-course-selected-lesson-enabled.png)
_Step 3: opsi dipilih, field Pelajaran aktif_

#### TC04-P — Pilih Pelajaran dari hasil auto complete lalu data tampil

**Expected Result**: Pelajaran terisi, data Benar/Salah tampil sesuai pilihan.

![Data Benar/Salah tampil](./screenshots/positive-04-lesson-selected-data-shown.png)
_Step 3: Pelajaran dipilih, rekap dan tabel peserta tampil_

#### TC05-P — Auto complete Pelatihan dan Pelajaran (Fasilitator)

**Expected Result**: Kedua field terisi, data Benar/Salah tampil.

![Pelatihan tersaring (Fasilitator)](./screenshots/positive-05a-course-autocomplete-filtered.png)
_Step 2: ketik kata kunci Pelatihan_

![Pelajaran tersaring (Fasilitator)](./screenshots/positive-05b-lesson-autocomplete-filtered.png)
_Step 3: ketik kata kunci Pelajaran_

![Data setelah Pelajaran dipilih (Fasilitator)](./screenshots/positive-05c-data-after-lesson-selected.png)
_Step 3: Pelajaran dipilih, data tampil_

#### TC06-P — Auto complete Pelatihan dan Pelajaran (Instruktur)

**Expected Result**: Kedua field terisi, data Benar/Salah tampil.

![Pelatihan tersaring (Instruktur)](./screenshots/positive-06a-course-autocomplete-filtered.png)
_Step 2: ketik kata kunci Pelatihan_

![Pelajaran tersaring (Instruktur)](./screenshots/positive-06b-lesson-autocomplete-filtered.png)
_Step 3: ketik kata kunci Pelajaran_

![Data setelah Pelajaran dipilih (Instruktur)](./screenshots/positive-06c-data-after-lesson-selected.png)
_Step 3: Pelajaran dipilih, data tampil_

#### TC07-P — Daftar Pelatihan per role

**Expected Result**: Pelatihan khusus Admin tidak muncul untuk Fasilitator dan Instruktur.

![Halaman Admin setelah perbandingan role](./screenshots/positive-07-role-access-compared.png)
_Step 3: perbandingan 3 role selesai (tampilan akhir halaman Admin)_

#### TC08-P — Navigasi keyboard pada auto complete

**Expected Result**: ArrowDown menyorot opsi, Enter memilih.

![Opsi aktif lewat keyboard](./screenshots/positive-08a-keyboard-option-active.png)
_Step 3a: ArrowDown menyorot opsi pelatihan_

![Pelatihan terpilih lewat Enter](./screenshots/positive-08b-keyboard-selected.png)
_Step 3b: Enter memilih opsi, field Pelajaran aktif_

#### TC09-P — Reset pilihan Pelatihan

**Expected Result**: Field Pelatihan kosong, Pelajaran nonaktif, hint "Pilih pelatihan..." tampil.

![Pelatihan direset](./screenshots/positive-09-course-reset.png)
_Step 3: setelah tombol reset ditekan_

---

## Test Execution Details

### TC01-P: Field Pelatihan berupa auto complete (3.8s)
**Step-by-Step Execution:**
1. ✅ Buka tab Benar/Salah sebagai Admin
2. ✅ Field Pelatihan role combobox dan bisa diketik
3. ✅ Daftar opsi sama persis dengan isi select Pelatihan, opsi reset tampil

**Performance**: Baik (3.8s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC02-P: Filter daftar Pelatihan saat mengetik (3.8s)
**Step-by-Step Execution:**
1. ✅ Ketik DASMEN SD 11
2. ✅ Semua opsi mengandung kata kunci dan memuat Kursus DASMEN SD 11 Des 2026

**Performance**: Baik (3.8s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC03-P: Pilih Pelatihan dari hasil auto complete (2.7s)
**Step-by-Step Execution:**
1. ✅ Ketik dan klik opsi
2. ✅ URL memuat course_id, field terisi nama pelatihan
3. ✅ Field Pelajaran aktif

**Performance**: Baik (2.7s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC04-P: Pilih Pelajaran dari hasil auto complete lalu data tampil (4.2s)
**Step-by-Step Execution:**
1. ✅ Pilih Pelatihan
2. ✅ Ketik okeh, opsi tersaring
3. ✅ Pilih 2 › okeh, URL memuat lesson_id
4. ✅ Kategori dan pencarian peserta aktif, hint hilang

**Performance**: Baik (4.2s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC05-P: Auto complete Pelatihan dan Pelajaran (Fasilitator) (6.6s)
**Step-by-Step Execution:**
1. ✅ Ketik dan pilih Pelatihan
2. ✅ Ketik dan pilih Pelajaran
3. ✅ course_id dan lesson_id di URL, data tampil

**Performance**: Cukup (6.6s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC06-P: Auto complete Pelatihan dan Pelajaran (Instruktur) (5.5s)
**Step-by-Step Execution:**
1. ✅ Ketik dan pilih Pelatihan
2. ✅ Ketik dan pilih Pelajaran
3. ✅ course_id dan lesson_id di URL, data tampil

**Performance**: Cukup (5.5s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC07-P: Hasil pencarian sesuai hak akses role (10.6s)
**Step-by-Step Execution:**
1. ✅ Admin: Coba Ulasan Kursus Ini ditemukan
2. ✅ Fasilitator dan Instruktur: tidak ditemukan
3. ✅ Daftar auto complete sama dengan opsi select tiap role

**Performance**: Cukup (10.6s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC08-P: Navigasi keyboard pada auto complete (3.4s)
**Step-by-Step Execution:**
1. ✅ Ketik kata kunci
2. ✅ ArrowDown sampai opsi pelatihan aktif
3. ✅ Enter memilih opsi, Pelajaran aktif

**Performance**: Baik (3.4s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC09-P: Reset pilihan Pelatihan (3.7s)
**Step-by-Step Execution:**
1. ✅ Pilih Pelatihan
2. ✅ Klik tombol reset
3. ✅ Field kosong, Pelajaran nonaktif, hint tampil

**Performance**: Baik (3.7s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC10-N: Pencarian Pelatihan tanpa hasil (1.4s)
**Step-by-Step Execution:**
1. ✅ Ketik zzzxxq
2. ✅ Tidak ada opsi, pesan Tidak ditemukan tampil, tanpa error

**Performance**: Baik (1.4s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC11-N: Pencarian Pelajaran tanpa hasil (1.8s)
**Step-by-Step Execution:**
1. ✅ Pilih Pelatihan, ketik zzzxxq di Pelajaran
2. ✅ Tidak ada opsi, pesan Tidak ditemukan tampil, lesson_id tidak ada

**Performance**: Baik (1.8s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC12-N: Field Pelajaran nonaktif tanpa Pelatihan (1.0s)
**Step-by-Step Execution:**
1. ✅ Pelajaran nonaktif (Tidak tersedia)
2. ✅ Kategori dan pencarian peserta nonaktif, hint tampil

**Performance**: Baik (1.0s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC13-N: Pelajaran tetap nonaktif untuk Pelatihan tanpa pelajaran (1.4s)
**Step-by-Step Execution:**
1. ✅ Pilih Kursus Baru Fasil 3
2. ✅ Pelajaran nonaktif, select Pelajaran tanpa opsi

**Performance**: Baik (1.4s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC14-N: Pelatihan milik role lain via course_id (0.6s)
**Step-by-Step Execution:**
1. ✅ Buka URL dengan course_id di luar hak akses
2. ✅ Respons 404 Not Found (akses ditolak), bukan 5xx
3. ✅ Form monitoring dan nama kursus tidak tampil

**Performance**: Baik (0.6s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC15-N: Input XSS pada field Pelatihan dan Pelajaran (2.2s)
**Step-by-Step Execution:**
1. ✅ Ketik payload script di Pelatihan, tidak ada opsi, string literal
2. ✅ Ketik payload di Pelajaran, tidak ada opsi
3. ✅ Tidak ada dialog alert, tidak ada error server

**Performance**: Baik (2.2s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC16-N: Input SQL injection pada field Pelatihan dan Pelajaran (2.2s)
**Step-by-Step Execution:**
1. ✅ Ketik payload SQL di Pelatihan, tidak ada opsi
2. ✅ Ketik payload di Pelajaran, tidak ada opsi
3. ✅ Tidak ada error server atau pesan SQL

**Performance**: Baik (2.2s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC17-E: Pencarian tidak sensitif huruf besar/kecil (2.1s)
**Step-by-Step Execution:**
1. ✅ FASIL 4, fasil 4, FaSiL 4 memberi hasil sama
2. ✅ Hasil memuat Kursus Baru Fasil 4

**Performance**: Baik (2.1s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC18-E: Kata kunci dengan spasi di awal/akhir (1.4s)
**Step-by-Step Execution:**
1. ✅ Ketik kata kunci dengan spasi pembungkus
2. ✅ Kursus DASMEN SD 11 Des 2026 tetap muncul

**Performance**: Baik (1.4s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC19-E: Karakter khusus, emoji, dan string panjang (2.2s)
**Step-by-Step Execution:**
1. ✅ Ketik emoji, tidak ada opsi
2. ✅ Ketik 500 karakter A, tidak ada opsi
3. ✅ Input tetap dalam viewport, tanpa error

**Performance**: Baik (2.2s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC20-E: Tutup daftar tanpa memilih opsi (2.0s)
**Step-by-Step Execution:**
1. ✅ Escape menutup daftar
2. ✅ Klik di luar menutup daftar
3. ✅ URL tanpa course_id, Pelajaran tetap nonaktif

**Performance**: Baik (2.0s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC21-E: Mengganti Pelatihan setelah memilih Pelajaran (4.3s)
**Step-by-Step Execution:**
1. ✅ Pilih Pelatihan dan Pelajaran
2. ✅ Ganti ke Kursus Baru Fasil 3
3. ✅ lesson_id hilang, Pelajaran nonaktif dan tidak membawa nilai lama

**Performance**: Baik (4.3s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC22-E: Deep link mempertahankan pilihan (3.4s)
**Step-by-Step Execution:**
1. ✅ Pilih Pelatihan dan Pelajaran
2. ✅ Buka ulang URL
3. ✅ Kedua field dan select terisi sama, data tampil

**Performance**: Baik (3.4s)
**Reliability**: Stabil (lulus di semua run akhir)

### TC23-E: Dua Pelatihan bernama mirip (3.6s)
**Step-by-Step Execution:**
1. ✅ Ketik nama dasar, kedua opsi muncul
2. ✅ Pilih (Duplikasi), field dan select terisi opsi yang benar
3. ✅ Ketik Duplikasi, hanya opsi itu yang tampil

**Performance**: Baik (3.6s)
**Reliability**: Stabil (lulus di semua run akhir)


---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByTestId("true-false-course-search")` (input combobox Pelatihan, placeholder "Cari pelatihan...") - field auto complete Pelatihan
- `getByTestId("true-false-lesson-search")` (input combobox Pelajaran, placeholder "Tidak tersedia" saat nonaktif) - field auto complete Pelajaran
- `#tf-course-list` / `#tf-lesson-list` + `getByRole("option")` - daftar opsi (listbox) Pelatihan dan Pelajaran
- `getByTestId("true-false-course-clear")` (aria-label "Reset pelatihan") - tombol clear Pelatihan
- `getByTestId("true-false-category")` dan `getByTestId("true-false-search")` - filter Kategori dan pencarian peserta (aktif setelah Pelajaran dipilih)
- `getByText("Tidak ditemukan", { exact: true })` di dalam `[data-select="tf-course"]` / `[data-select="tf-lesson"]` - pesan tanpa hasil (exact agar tidak ikut teks sr-only "kursus tidak ditemukan")
- `getByTestId("monitoring-link-true-false")` - tab Benar/Salah
- Catatan: `<select>` asli (`true-false-course`, `true-false-lesson`) bersifat `aria-hidden` dan berisi nilai terpilih. Gunakan hanya untuk assert nilai, bukan untuk interaksi.

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: 1280×720
- Action timeout: 15000ms
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)
- Auth: `test.use({ storageState: authStatePath(role) })` per role

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (23/23)
- **Flakiness**: None detected (4 run penuh berturut-turut lulus setelah perbaikan locator)
- **Retry Required**: 0 (retries lokal = 0). Selama implementasi ada 3 perbaikan locator di sisi test (bukan bug aplikasi): locator "Tidak ditemukan" ambigu, label tombol reset, dan TC14-N yang mengharuskan combobox padahal aplikasi membalas 404.

### Code Quality
- ✅ TypeScript type safety implemented
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role-based locators digunakan (testid untuk combobox karena tanpa label aksesibel)
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan `test.step()` labels

---

## Recommendations & Findings

### ✅ Strengths
1. Auto complete Pelatihan dan Pelajaran berfungsi untuk Admin, Fasilitator, dan Instruktur sesuai tiket 001628 (ketik, saring, pilih, data tab Benar/Salah mengikuti pilihan).
2. Hasil pencarian sesuai hak akses: pelatihan khusus Admin tidak muncul untuk Fasilitator dan Instruktur, dan `course_id` di luar hak akses dijawab 404 tanpa membocorkan data.
3. Input berbahaya (XSS, SQL injection), emoji, dan 500 karakter tidak memicu error maupun eksekusi script.
4. Pilihan Pelajaran menyesuaikan Pelatihan; mengganti Pelatihan tidak membawa Pelajaran lama.

### 🔍 Observations
1. Pelajaran hanya aktif untuk pelatihan yang punya pelajaran Benar/Salah (Fasilitator: 2 dari 7 pelatihan). Untuk pelatihan lain tampil "Tidak tersedia". Ini sesuai ketergantungan pada tiket.
2. Label tombol reset di tab Benar/Salah adalah "Reset pelatihan" (test id `true-false-course-clear`), berbeda dengan tab Progres ("Reset pilih pelatihan"). Teks step TC09-P di plan memakai label lama; perilakunya sama.
3. Nama pelatihan panjang terpotong dengan elipsis di field dan daftar (mis. "Kursus DASMEN SD 11 Des 2…"). Untuk nama yang hanya beda di ujung (mis. "(Duplikasi)") nama lengkap sulit dibaca di daftar.
4. Penyaringan tampaknya terjadi di sisi klien dari opsi yang sudah dirender (berdasarkan markup Alpine.js), jadi payload di field ini tidak menjangkau server. Validasi server untuk parameter `course_id` dan `lesson_id` tetap perlu diuji lewat `/imp.security`.
5. Test memakai data existing (mis. Kursus DASMEN SD 11 Des 2026). Jika kursus tersebut dihapus atau diubah, TC terkait perlu disesuaikan.

### 💡 Potential Improvements
1. Tampilkan nama lengkap pelatihan lewat tooltip atau `title` pada opsi yang terpotong.
2. Samakan label tombol reset antar tab Monitoring.
3. Pertimbangkan audit aksesibilitas combobox (`/imp.a11y`) dan audit keamanan parameter URL (`/imp.security`).

---

## Conclusion

Fitur auto complete pada field Pelatihan dan Pelajaran di Monitoring tab Benar/Salah (tiket 001628) lulus seluruh 23 test case untuk role Admin, Fasilitator, dan Instruktur. Tidak ditemukan bug; ada beberapa observasi UX minor di bagian Recommendations.

### Key Results:
✅ 9 Positive, 7 Negative, 7 Edge Case — semuanya Pass
✅ Hak akses per role dan akses `course_id` di luar hak akses terjaga (404)
✅ Input XSS, SQL injection, emoji, dan string panjang ditangani tanpa error

### Quality Assessment:
- **Functionality**: ✅ Sesuai expected result tiket
- **Performance**: ✅ Tiap TC ≤ 10.6s (TC07-P membuka 3 sesi role)
- **User Experience**: ✅ Baik; catatan minor pada nama panjang yang terpotong

**Overall Status**: Siap untuk review (tidak ada temuan terbuka).

---

**Test File Location**: `tests/e2e/0004-monitoring-benar-salah-autocomplete-test.spec.ts`
**Test Report Generated**: 2026-12-15
**QA Engineer**: Rakib
