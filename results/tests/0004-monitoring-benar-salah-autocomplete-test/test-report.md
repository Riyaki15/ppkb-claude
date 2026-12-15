# Test Type: Functionality

> 📋 **DRAFT — Awaiting Approval** (generated 2026-12-15 10:25, version 1)
> Skenario di bawah belum di-execute. Review test cases, edit manual kalau perlu, lalu jalankan `/imp.implement 0004-monitoring-benar-salah-autocomplete-test` untuk eksekusi.

## TITLE NAME
Testing menu Monitoring tab Benar/Salah — Auto Complete field Pelatihan dan Pelajaran

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-15

## Status
📋 DRAFT — Awaiting Approval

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
| **Test Duration** | (menunggu eksekusi) |
| **Total Test Cases** | (menunggu eksekusi) |
| **Browser** | (menunggu eksekusi) |
| **Playwright Version** | (menunggu eksekusi) |
| **Node Version** | (menunggu eksekusi) |
| **Execution Date** | (menunggu eksekusi) |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 23 |
| Pass | 0 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **23** |

**Result**: (menunggu eksekusi)

## Tiket / Reference
[#001628](https://sentric.impstudio.id/ticket/001628/)

## Tracker
Change Request

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC01-P | Admin membuka daftar Pelatihan | Field Pelatihan berupa auto complete | Verify field Pelatihan adalah combobox yang bisa diketik dan menampilkan daftar pelatihan saat diklik | 1. Login sebagai Admin<br>2. Buka Monitoring → tab Benar/Salah<br>3. Klik field Pelatihan (placeholder "Cari pelatihan...") | Field Pelatihan berupa input combobox (bisa diketik). Daftar opsi terbuka dan menampilkan seluruh pelatihan milik Admin beserta opsi reset "Pilih Pelatihan" | (pending) | (pending) | Positive | Ready to Test |
| TC02-P | Admin mencari Pelatihan dengan mengetik | Filter daftar Pelatihan saat mengetik | Verify daftar pelatihan tersaring sesuai kata kunci yang diketik | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Klik field Pelatihan<br>3. Ketik `DASMEN SD 11` | Daftar opsi tersaring: hanya pelatihan yang mengandung kata kunci yang tampil (`Kursus DASMEN SD 11 Des 2026`) | (pending) | (pending) | Positive | Ready to Test |
| TC03-P | Admin memilih Pelatihan hasil pencarian | Pilih Pelatihan dari hasil auto complete | Verify memilih opsi mengisi field dan mengaktifkan field Pelajaran | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `DASMEN SD 11` di field Pelatihan<br>3. Klik opsi `Kursus DASMEN SD 11 Des 2026` | Field Pelatihan terisi nama pelatihan terpilih, URL memuat `course_id`, field Pelajaran menjadi aktif (tidak lagi "Tidak tersedia") | (pending) | (pending) | Positive | Ready to Test |
| TC04-P | Admin mencari dan memilih Pelajaran | Pilih Pelajaran dari hasil auto complete lalu data tampil | Verify field Pelajaran bisa diketik, disaring, dan data Benar/Salah tampil sesuai pilihan | 1. Login sebagai Admin, pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`<br>2. Klik field Pelajaran, ketik `okeh`<br>3. Klik opsi `2 › okeh` | Daftar Pelajaran tersaring sesuai ketikan. Setelah dipilih, field terisi `2 › okeh`, URL memuat `course_id` + `lesson_id`, filter Kategori & pencarian peserta menjadi aktif, data Benar/Salah tampil sesuai Pelatihan dan Pelajaran terpilih | (pending) | (pending) | Positive | Ready to Test |
| TC05-P | Fasilitator memakai auto complete end-to-end | Auto complete Pelatihan dan Pelajaran (Fasilitator) | Verify alur lengkap ketik → pilih Pelatihan → ketik → pilih Pelajaran untuk role Fasilitator | 1. Login sebagai Fasilitator, buka tab Benar/Salah<br>2. Ketik `PPKB 4 Des` di field Pelatihan, pilih `Kursus PPKB 4 Des 2026 lagi`<br>3. Ketik `benar` di field Pelajaran, pilih `PDF › benar/salah` | Kedua field terisi sesuai pilihan, URL memuat `course_id` dan `lesson_id`, data Benar/Salah tampil sesuai pilihan | (pending) | (pending) | Positive | Ready to Test |
| TC06-P | Instruktur memakai auto complete end-to-end | Auto complete Pelatihan dan Pelajaran (Instruktur) | Verify alur lengkap ketik → pilih Pelatihan → ketik → pilih Pelajaran untuk role Instruktur | 1. Login sebagai Instruktur, buka `/instruktur/monitoring/?tab=benar-salah`<br>2. Ketik `DASMEN SD 11` di field Pelatihan, pilih `Kursus DASMEN SD 11 Des 2026`<br>3. Ketik `okeh` di field Pelajaran, pilih `2 › okeh` | Kedua field terisi sesuai pilihan, URL memuat `course_id` dan `lesson_id`, data Benar/Salah tampil sesuai pilihan | (pending) | (pending) | Positive | Ready to Test |
| TC07-P | Hasil pencarian sesuai hak akses role | Daftar Pelatihan per role | Verify opsi Pelatihan yang bisa dicari hanya yang menjadi hak akses role | 1. Login sebagai Admin, klik field Pelatihan, ketik `Coba Ulasan`<br>2. Ulangi sebagai Fasilitator<br>3. Ulangi sebagai Instruktur | Admin melihat `Coba Ulasan Kursus Ini`. Fasilitator dan Instruktur tidak melihatnya. Jumlah opsi per role sesuai data (Admin 29, Fasilitator 7, Instruktur 9, belum termasuk opsi reset) | (pending) | (pending) | Positive | Ready to Test |
| TC08-P | Memilih dengan keyboard | Navigasi keyboard pada auto complete | Verify ArrowDown/ArrowUp dan Enter bisa dipakai memilih opsi | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `DASMEN SD 11` di field Pelatihan<br>3. Tekan ArrowDown lalu Enter | Opsi aktif tersorot saat ArrowDown, Enter memilih opsi tersebut, field terisi dan field Pelajaran aktif | (pending) | (pending) | Positive | Ready to Test |
| TC09-P | Mereset pilihan Pelatihan | Reset Pelatihan lewat opsi "Pilih Pelatihan" / tombol clear | Verify pilihan Pelatihan bisa dikosongkan dan field Pelajaran kembali nonaktif | 1. Login sebagai Admin, pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`<br>2. Klik tombol reset "Reset pilih pelatihan" (atau pilih opsi "Pilih Pelatihan")<br>3. Amati field Pelatihan dan Pelajaran | Field Pelatihan kosong, field Pelajaran kembali nonaktif ("Tidak tersedia"), halaman menampilkan "Pilih pelatihan untuk melihat hasil pernyataan benar/salah peserta." | (pending) | (pending) | Positive | Ready to Test |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC10-N | Kata kunci Pelatihan tidak ditemukan | Pencarian Pelatihan tanpa hasil | Verify kata kunci yang tidak cocok tidak menampilkan pelatihan apa pun | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `zzzxxq` di field Pelatihan | Tidak ada opsi pelatihan yang tampil, pesan "Tidak ditemukan" tampil. Halaman tidak error dan tidak ter-submit | (pending) | (pending) | Negative | Ready to Test |
| TC11-N | Kata kunci Pelajaran tidak ditemukan | Pencarian Pelajaran tanpa hasil | Verify kata kunci yang tidak cocok pada Pelajaran tidak menampilkan pelajaran apa pun | 1. Login sebagai Admin, pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`<br>2. Ketik `zzzxxq` di field Pelajaran | Tidak ada opsi pelajaran yang tampil, pesan "Tidak ditemukan" tampil. Data Benar/Salah tidak berubah | (pending) | (pending) | Negative | Ready to Test |
| TC12-N | Pelajaran sebelum Pelatihan dipilih | Field Pelajaran nonaktif tanpa Pelatihan | Verify field Pelajaran tidak bisa dipakai sebelum Pelatihan dipilih | 1. Login sebagai Admin, buka tab Benar/Salah (tanpa memilih Pelatihan)<br>2. Amati field Pelajaran, Kategori, dan pencarian peserta | Field Pelajaran nonaktif dengan placeholder "Tidak tersedia", field Kategori dan pencarian peserta juga nonaktif | (pending) | (pending) | Negative | Ready to Test |
| TC13-N | Pelatihan tanpa pelajaran Benar/Salah | Pelajaran tetap nonaktif untuk Pelatihan tanpa pelajaran | Verify Pelatihan yang tidak punya pelajaran Benar/Salah tidak membuka pilihan Pelajaran | 1. Login sebagai Fasilitator, buka tab Benar/Salah<br>2. Ketik `Fasil 3`, pilih `Kursus Baru Fasil 3`<br>3. Amati field Pelajaran | Field Pelajaran tetap nonaktif ("Tidak tersedia"), tidak ada opsi Pelajaran, tidak ada error | (pending) | (pending) | Negative | Ready to Test |
| TC14-N | Akses Pelatihan di luar hak akses via URL | Pelatihan milik role lain tidak bisa dibuka lewat `course_id` | Verify hasil pencarian tetap sesuai hak akses walau `course_id` diubah manual | 1. Login sebagai Fasilitator<br>2. Buka `/fasilitator/monitoring/?tab=benar-salah&course_id=f15473c9-37a1-46f1-88f9-9d060b120b0d` (Kursus DASMEN SD 11 Des 2026, tidak ada di daftar Fasilitator) | Data pelatihan tersebut tidak ditampilkan (field Pelatihan tidak terisi nama kursus itu atau akses ditolak). Tidak ada error 500 | (pending) | (pending) | Negative | Ready to Test |
| TC15-N | Input XSS pada field Pelatihan dan Pelajaran | XSS payload ditolak / di-escape | Verify payload XSS tidak dieksekusi dan tidak merusak halaman | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `<script>alert(1)</script>` di field Pelatihan<br>3. Pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`, ketik payload yang sama di field Pelajaran | Tidak ada dialog `alert`. String tampil literal di input, tidak ada opsi yang cocok. Halaman tetap normal | (pending) | (pending) | Negative | Ready to Test |
| TC16-N | Input SQL injection pada field Pelatihan dan Pelajaran | SQL injection payload ditolak | Verify payload SQL injection dasar tidak menampilkan semua data atau memicu error server | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `' OR '1'='1` di field Pelatihan<br>3. Pilih Pelatihan `Kursus DASMEN SD 11 Des 2026`, ketik payload yang sama di field Pelajaran | Tidak ada opsi yang cocok, tidak ada pelatihan/pelajaran tambahan yang bocor. Tidak ada error 500 atau pesan SQL | (pending) | (pending) | Negative | Ready to Test |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC17-E | Pencarian tidak sensitif huruf besar/kecil | Case-insensitive search | Verify huruf besar, kecil, atau campuran memberi hasil yang sama | 1. Login sebagai Fasilitator, buka tab Benar/Salah<br>2. Ketik `FASIL 4` di field Pelatihan<br>3. Ketik ulang `fasil 4` | Kedua kata kunci menampilkan hasil yang sama: `Kursus Baru Fasil 4` | (pending) | (pending) | Edge Case | Ready to Test |
| TC18-E | Kata kunci dengan spasi di awal/akhir | Spasi di sekitar kata kunci | Verify spasi di awal atau akhir tidak membuat hasil hilang | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `  DASMEN SD 11  ` (spasi di awal dan akhir) di field Pelatihan | Pelatihan `Kursus DASMEN SD 11 Des 2026` tetap muncul pada daftar (atau perilaku konsisten tanpa error) | (pending) | (pending) | Edge Case | Ready to Test |
| TC19-E | Karakter khusus, emoji, dan string panjang | Input tidak lazim pada field Pelatihan | Verify emoji dan string 500 karakter tidak menyebabkan error | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `🔥💀` di field Pelatihan<br>3. Ganti dengan string `A` sebanyak 500 karakter | Tidak ada opsi yang cocok untuk kedua input, halaman tidak error/freeze, input tidak merusak layout | (pending) | (pending) | Edge Case | Ready to Test |
| TC20-E | Mengetik tanpa memilih opsi | Tutup daftar tanpa memilih (Escape / klik di luar) | Verify mengetik lalu menutup daftar tidak mengubah pilihan dan tidak mengirim filter | 1. Login sebagai Admin, buka tab Benar/Salah<br>2. Ketik `DASMEN` di field Pelatihan<br>3. Tekan Escape, lalu ulangi dan klik di luar field | Daftar menutup, tidak ada Pelatihan terpilih, URL tidak memuat `course_id`, field Pelajaran tetap nonaktif | (pending) | (pending) | Edge Case | Ready to Test |
| TC21-E | Mengganti Pelatihan setelah memilih Pelajaran | Pelajaran menyesuaikan Pelatihan baru | Verify pilihan Pelajaran lama tidak terbawa saat Pelatihan diganti | 1. Login sebagai Fasilitator, pilih `Kursus PPKB 4 Des 2026 lagi` dan Pelajaran `PDF › benar/salah`<br>2. Ketik `Fasil 3` di field Pelatihan, pilih `Kursus Baru Fasil 3` | Pelajaran lama tidak terbawa: `lesson_id` hilang dari URL, field Pelajaran nonaktif karena pelatihan baru tidak punya pelajaran, data lama tidak tampil | (pending) | (pending) | Edge Case | Ready to Test |
| TC22-E | Membuka ulang halaman dengan filter di URL | Deep link mempertahankan pilihan | Verify refresh/deep link menampilkan nilai combobox sesuai `course_id` dan `lesson_id` | 1. Login sebagai Admin, pilih Pelatihan dan Pelajaran<br>2. Salin URL lalu buka ulang (reload) | Field Pelatihan dan Pelajaran terisi sesuai pilihan sebelumnya, data Benar/Salah tampil sama | (pending) | (pending) | Edge Case | Ready to Test |
| TC23-E | Dua Pelatihan bernama mirip | Memilih opsi yang tepat di antara nama serupa | Verify `Kursus PPKB 4 Des 2026 lagi` dan versi `(Duplikasi)` bisa dibedakan | 1. Login sebagai Fasilitator, buka tab Benar/Salah<br>2. Ketik `PPKB 4 Des 2026 lagi` (2 hasil muncul)<br>3. Pilih opsi `(Duplikasi)`<br>4. Ketik `Duplikasi` di pencarian baru | Pencarian `PPKB 4 Des 2026 lagi` memunculkan kedua opsi. Memilih `(Duplikasi)` mengisi field dengan nama lengkap tersebut dan `course_id` sesuai. Kata kunci `Duplikasi` hanya menampilkan opsi itu | (pending) | (pending) | Edge Case | Ready to Test |

---

## Test Coverage Analysis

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
- **Node Version**: (menunggu eksekusi)

### Locators Used
- `getByTestId("true-false-course-search")` (input combobox Pelatihan, placeholder "Cari pelatihan...") - field auto complete Pelatihan
- `getByTestId("true-false-lesson-search")` (input combobox Pelajaran, placeholder "Tidak tersedia" saat nonaktif) - field auto complete Pelajaran
- `#tf-course-list` / `#tf-lesson-list` + `getByRole("option")` - daftar opsi (listbox) Pelatihan dan Pelajaran
- `getByRole("button", { name: "Reset pilih pelatihan" })` - tombol clear Pelatihan
- `getByTestId("true-false-category")` dan `getByTestId("true-false-search")` - filter Kategori dan pencarian peserta (aktif setelah Pelajaran dipilih)
- `getByText("Tidak ditemukan")` - pesan tanpa hasil
- `getByTestId("monitoring-link-true-false")` - tab Benar/Salah
- Catatan: `<select>` asli (`true-false-course`, `true-false-lesson`) bersifat `aria-hidden` dan berisi nilai terpilih. Gunakan hanya untuk assert nilai, bukan untuk interaksi.

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: (default config)
- Action timeout: (default config)
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)
- Auth: `test.use({ storageState: authStatePath(role) })` per role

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

**Test File Location**: `tests/e2e/0004-monitoring-benar-salah-autocomplete-test.spec.ts`
**Test Report Generated**: 2026-12-15
**QA Engineer**: Rakib
