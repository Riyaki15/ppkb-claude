# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-28, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0018-impor-soal-angka-nol-test` atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Paket Soal: angka 0 pada impor soal Excel

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-28

## Status
✅ FINAL — Test Completed

## Group Menu
Paket Soal

## Description
Memastikan angka 0 di berkas impor soal terbaca sebagai teks "0" pada pilihan jawaban dan pembahasan, sementara sel kosong dan Bobot 0 berperilaku seperti sebelumnya.

**Sumber validasi skenario**
0. Tiket [#0016FD](https://sentric.impstudio.id/ticket/0016FD/) — Role User, Current Condition, Expected Result, Link Halaman, Step to Reproduce, Evidence (dibaca 2026-12-28; lengkap)

Halaman dan template impor Admin diperiksa 2026-12-28 (hanya baca): kolom No, Pertanyaan, A-E, Kunci, Kompetensi, Bobot, Pembahasan; batas 10 MB dan 500 baris.

> ⚠️ Tiket menyebut perbaikan di branch `fix/impor-soal-angka-nol` (commit bf925328) tanpa keterangan sudah di-deploy ke staging. Bila TC01-P gagal dengan "Pilihan A kosong", cek status deploy sebelum melaporkan bug. Hasil "143 test lulus" milik developer, bukan bukti QA.

Dokumen acuan: tidak dikonfigurasi. Registri keputusan: tidak ada keputusan untuk test 0018.

### Flow Tiket
| # | Langkah Flow | Dicakup oleh |
|---|---|---|
| Flow 1 | Login sebagai Admin dan buka Kelola Soal salah satu paket | TC01-P |
| Flow 2 | Unduh template impor, isi satu soal dengan Pilihan A berupa angka 0 | TC01-P, TC03-P |
| Flow 3 | Unggah berkas tersebut | TC01-P, TC02-P, TC03-P, TC04-P, TC05-P, TC06-P, TC09-N, TC11-E, TC13-E, TC14-E |
| Flow 4 | Periksa pratinjau: baris diterima atau ditolak | TC01-P, TC07-N, TC08-N, TC09-N, TC12-E |

## Pre-Condition
1. Sesi login tersimpan untuk Admin dan Instruktur (`instruktur_i1`, Nasional + SD) masih berlaku
2. Paket soal khusus QA dibuat saat run: milik Admin, dan milik Instruktur untuk TC05-P dan TC09-N
3. Masuk menu Paket Soal, buka Kelola Soal

## User Role
Admin, Instruktur

## User Login Data
Login memakai `storageState` per role (Turnstile membuat login form tidak bisa otomatis).
username/password: lihat `tests/fixtures/credentials.ts`

## Test Data
- Paket buatan test: nama `QA Test Paket <RUN_ID>`, kode `QA-<RUN_ID>`, peruntukan Kuis materi, kompetensi Pedagogik.
- Berkas .xlsx dibuat saat run; sel 0 ditulis sebagai **angka** kecuali disebut teks. Teks soal diberi penanda unik.
- Paket milik pengguna lain tidak disentuh.

**Lifecycle**: afterAll (delete via UI)

Tiap TC membuat paket kosong sendiri. Paket dihapus lewat tombol Hapus oleh pemiliknya (Admin atau Instruktur); setelah run tidak ada paket QA18 yang tersisa.

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 126 detik (1 worker) |
| **Total Test Cases** | 14 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-28 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 13 |
| Fail | 1 |
| Block | 0 |
| **Total Test Case** | **14** |

**Result**: 13/14 Pass (92,9%). Semua P1 Pass. 1 Fail (TC14-E) akibat Expected plan, lihat Findings.

## Tiket / Reference
[#0016FD](https://sentric.impstudio.id/ticket/0016FD/)

## Tracker
Bug

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC01-P | Angka 0 pada pilihan wajib | Admin impor Pilihan A berupa angka 0 | Reproduksi langsung tiket. Sel bertipe angka, bukan teks. | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx satu soal: A = 0 (angka), B-D terisi, Kunci B<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Buka Edit Soal pada soal hasil impor | Ringkasan "1 baris siap di-import, 0 baris ditolak", tidak ada pesan "Pilihan A kosong". Soal tersimpan dengan Pilihan A berisi teks "0". | Hasilnya sama | 5.9s | Positive | Pass | P1 | Flow 1, Flow 2, Flow 3, Flow 4 |
| TC02-P | Angka 0 pada pilihan wajib | Admin impor angka 0 di Pilihan B, C, dan D | Tiga baris, masing-masing satu posisi bernilai 0 dan menjadi kunci jawaban. (Prioritas diturunkan: parser sama dengan TC01-P) | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx 3 baris: B = 0 (Kunci B), C = 0 (Kunci C), D = 0 (Kunci D)<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Periksa tiap soal | 3 baris siap, 0 ditolak. Tiap pilihan bernilai 0 tersimpan "0" dan kunci tetap pada pilihan itu. | Hasilnya sama | 6.8s | Positive | Pass | P2 | Flow 3 |
| TC03-P | Angka 0 pada pilihan opsional | Admin impor Pilihan E = 0 di posisi terakhir | Kasus hilang tanpa pesan. | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx satu soal: A-D terisi, E = 0 (angka), Kunci A<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Buka Edit Soal | Soal punya 5 pilihan dan Pilihan E berisi "0". | Hasilnya sama | 5.4s | Positive | Pass | P1 | Flow 2, Flow 3 |
| TC04-P | Angka 0 pada pembahasan | Admin impor Pembahasan = 0 | Kasus hilang tanpa pesan. | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx satu soal valid dengan Pembahasan = 0 (angka)<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Buka Edit Soal | Pembahasan tersimpan dan tampil "0", tidak kosong. | Hasilnya sama | 5.0s | Positive | Pass | P1 | Flow 3 |
| TC05-P | Impor role Instruktur | Instruktur impor angka 0 pada A, E, dan Pembahasan | Tiket menyebut impor yang sama dipakai Instruktur. (Prioritas diturunkan: parser sama dengan TC01-P, TC03-P, TC04-P) | 1. Login sebagai Instruktur, buka Kelola Soal paket QA milik sendiri<br>2. Siapkan .xlsx: baris 1 A = 0; baris 2 E = 0 dan Pembahasan = 0<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Periksa kedua soal | 2 baris siap, 0 ditolak. Semua nilai 0 tersimpan "0". | Hasilnya sama | 5.6s | Positive | Pass | P2 | Flow 3 |
| TC06-P | Bobot 0 (perilaku lama) | Admin impor Bobot = 0 dianggap tidak diisi | Regresi: bobot tidak ikut berubah. Paket kosong supaya sisa bobot 100%. | 1. Login sebagai Admin, buka Kelola Soal paket QA tanpa soal<br>2. Siapkan .xlsx 2 baris valid dengan Bobot = 0 (angka)<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Periksa bobot tiap soal | 2 baris siap, 0 ditolak. Bobot dibagi rata, masing-masing 50%, bukan 0%. | Hasilnya sama | 5.0s | Positive | Pass | P2 | Flow 3 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC07-N | Validasi pilihan wajib | Pilihan A benar-benar kosong tetap ditolak | Regresi: perbaikan tidak boleh meloloskan sel kosong. | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx satu soal dengan sel A kosong<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas | 0 baris siap, 1 ditolak dengan pesan "Pilihan A kosong". Tidak ada soal baru. | Hasilnya sama | 5.0s | Negative | Pass | P2 | Flow 4 |
| TC08-N | Validasi pilihan wajib | Pilihan D benar-benar kosong tetap ditolak | Posisi wajib terakhir, rawan tertukar dengan pilihan opsional. | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx satu soal dengan sel D kosong<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas | Baris ditolak dengan pesan "Pilihan D kosong". Tidak ada soal baru. | Hasilnya sama | 5.1s | Negative | Pass | P2 | Flow 4 |
| TC09-N | Impor campuran role Instruktur | Baris kosong ditolak, baris berisi 0 diterima | Memastikan 0 dan kosong dibedakan dalam satu berkas. | 1. Login sebagai Instruktur, buka Kelola Soal paket QA milik sendiri<br>2. Siapkan .xlsx: baris 1 A = 0; baris 2 A kosong<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import | 1 baris siap, 1 ditolak ("Pilihan A kosong" pada baris 2). Hanya baris 1 yang tersimpan. | Hasilnya sama | 4.8s | Negative | Pass | P2 | Flow 3, Flow 4 |
| TC10-N | Keamanan input impor | Payload XSS dari Excel tidak dieksekusi | Input berkas; uji ringan. (error guessing) | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx dengan Pilihan A = <img src=x onerror=alert(1)> dan Pembahasan = <script>alert(1)</script><br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Buka daftar soal, Preview, dan Edit Soal | Tidak ada dialog alert dan tidak ada error 500. Isi ditampilkan sebagai teks literal atau dibersihkan. | Hasilnya sama | 6.3s | Negative | Pass | P1 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC11-E | Kunci pada pilihan bernilai 0 | Kunci E dengan Pilihan E = 0 | Dulu pilihan terakhir ini hilang, sehingga kuncinya tidak punya sasaran. | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx satu soal: E = 0, Kunci E<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Buka Edit Soal | Baris diterima, Pilihan E "0" terpilih sebagai kunci. | Hasilnya sama | 5.6s | Edge Case | Pass | P2 | Flow 3 |
| TC12-E | Pilihan opsional kosong | E kosong di posisi terakhir tetap diabaikan | Regresi: sel kosong tidak boleh menjadi pilihan "0" atau pilihan kosong. | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx satu soal dengan E kosong dan Pembahasan kosong<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Buka Edit Soal | Soal punya tepat 4 pilihan; Pembahasan kosong. | Hasilnya sama | 5.5s | Edge Case | Pass | P2 | Flow 4 |
| TC13-E | Nilai yang mengandung nol | Teks "0", teks "00", angka 0.5 dan 10 tidak berubah | Kelas nilai di sekitar 0. | 1. Login sebagai Admin, buka Kelola Soal paket QA<br>2. Siapkan .xlsx satu soal: A = "0" (teks), B = "00" (teks), C = 0.5, D = 10<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Buka Edit Soal | Pilihan tersimpan persis "0", "00", "0.5", "10". | Hasilnya sama | 5.0s | Edge Case | Pass | P2 | Flow 3 |
| TC14-E | Bobot campuran | Bobot 0 bersama bobot terisi | Bobot 0 harus setara dengan sel Bobot kosong. | 1. Login sebagai Admin, buka Kelola Soal paket QA tanpa soal<br>2. Siapkan .xlsx 2 baris: Bobot 40 dan Bobot 0<br>3. Klik Import Excel, unggah berkas, klik Baca Berkas<br>4. Pilih mode Tambahkan ke soal yang ada, klik Import<br>5. Periksa bobot tiap soal | Soal pertama 40%, soal kedua menerima sisa 60%. | Import ditolak seluruhnya (0 soal tersimpan) dengan pesan "Bobot soal impor harus seragam: sebagian baris mengisi kolom Bobot dan sebagian tidak". Sel Bobot benar-benar kosong menghasilkan pesan yang sama (uji pembanding), jadi Bobot 0 = kosong sesuai tiket | 15.5s. Kemungkinan Expected plan yang keliru, bukan bug; menunggu keputusan revisi | Edge Case | Fail | P2 | Flow 3 |

---

## Test Coverage Analysis

**Prioritas**: P1 4 · P2 10 · P3 0 (rubrik risk-based-prioritization) — P1: TC01-P, TC03-P, TC04-P, TC10-N

### Functional Coverage
✅ **Pilihan wajib dan opsional** - angka 0 di A-E, termasuk sebagai kunci
✅ **Pembahasan** - nilai 0 tersimpan
✅ **Regresi** - sel kosong dan Bobot 0 tetap seperti sebelumnya
✅ **Dua role** - Admin dan Instruktur

### Technical Coverage
✅ **Tipe sel** - angka dibanding teks
✅ **Verifikasi tersimpan** - nilai diperiksa di form Edit Soal, bukan hanya pratinjau

Tidak dicakup: kolom pilihan di luar E (F dan seterusnya) karena template hanya menyediakan A-E; sel berisi formula bernilai 0.

---

## Test Artifacts

#### TC01-P

**Expected Result**: Angka 0 di Pilihan A diterima dan tersimpan "0"

![01-pratinjau-pilihan-a-nol](./screenshots/positive-01-pratinjau-pilihan-a-nol.png)

![02-pilihan-a-tersimpan](./screenshots/positive-02-pilihan-a-tersimpan.png)

#### TC02-P

**Expected Result**: Angka 0 di B, C, D tersimpan

![03-pratinjau-pilihan-bcd-nol](./screenshots/positive-03-pratinjau-pilihan-bcd-nol.png)

![04-soal-pilihan-bcd-nol](./screenshots/positive-04-soal-pilihan-bcd-nol.png)

#### TC03-P

**Expected Result**: Pilihan E "0" tersimpan

![05-pilihan-e-tersimpan](./screenshots/positive-05-pilihan-e-tersimpan.png)

#### TC04-P

**Expected Result**: Pembahasan "0" tersimpan

![06-pembahasan-tersimpan](./screenshots/positive-06-pembahasan-tersimpan.png)

#### TC05-P

**Expected Result**: Instruktur: angka 0 tersimpan

![07-pratinjau-instruktur](./screenshots/positive-07-pratinjau-instruktur.png)

![08-instruktur-tersimpan](./screenshots/positive-08-instruktur-tersimpan.png)

#### TC06-P

**Expected Result**: Bobot 0 dibagi rata 50%/50%

![09-bobot-dibagi-rata](./screenshots/positive-09-bobot-dibagi-rata.png)

---

## Test Execution Details

- ✅ **TC01-P** (5.9s)
- ✅ **TC02-P** (6.8s)
- ✅ **TC03-P** (5.4s)
- ✅ **TC04-P** (5.0s)
- ✅ **TC05-P** (5.6s)
- ✅ **TC06-P** (5.0s)
- ✅ **TC07-N** (5.0s)
- ✅ **TC08-N** (5.1s)
- ✅ **TC09-N** (4.8s)
- ✅ **TC10-N** (6.3s)
- ✅ **TC11-E** (5.6s)
- ✅ **TC12-E** (5.5s)
- ✅ **TC13-E** (5.0s)
- ❌ **TC14-E** (15.5s)

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Berkas impor**: exceljs

### Locators Used
- `getByTestId("paket-detail-btn-import")` - buka modal Import
- `getByTestId("paket-import-input-file")`, `paket-import-btn-baca`, `paket-import-btn-import`, `paket-import-mode-append` - alur impor
- `getByTestId("paket-detail-btn-edit")` - buka form soal
- `getByTestId("paket-question-form-input-choice")`, `paket-question-form-radio-key` - verifikasi pilihan dan kunci
- `getByTestId("paket-btn-create")`, `paket-row-btn-delete` - buat dan hapus paket QA (Admin)

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Jalankan dengan `--workers=1`
- Perlu page object Admin untuk halaman `/moderation/paket-soal/<id>/`
- Trace: retain-on-failure

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 92,9% (13/14)
- **Flakiness**: tidak terdeteksi (hasil sama pada run ulang)
- **Retry Required**: 0

Saat pengembangan spec, TC02-P sempat gagal karena locator kartu soal ikut memilih container daftar; sudah diperbaiki.

---

## Recommendations & Findings

### ✅ Strengths
1. Perbaikan tiket 0016FD sudah ada di staging: angka 0 terbaca "0" di Pilihan A-E dan Pembahasan, untuk Admin dan Instruktur.
2. Sel pilihan wajib yang kosong tetap ditolak.
3. Payload XSS dari Excel tidak dieksekusi.

### 🔍 Observations
1. **TC14-E**: Bobot 0 bercampur dengan bobot terisi ditolak dengan aturan "bobot harus seragam", sama dengan sel kosong. Aturan itu tidak disebut di tiket maupun petunjuk di modal impor; Expected plan ("sisa 60%") berasal dari asumsi QA. Usulan: ubah Expected menjadi "Import ditolak dengan pesan bobot harus seragam".
2. Pratinjau menyatakan "2 baris siap di-import, 0 baris ditolak" untuk berkas berbobot campuran, tetapi Import kemudian menolak seluruh berkas.

### 💡 Potential Improvements
1. Tampilkan penolakan bobot campuran sejak pratinjau, dan sebutkan aturannya di petunjuk modal impor.

---

## Conclusion

Bug tiket 0016FD tidak lagi muncul di staging. Seluruh TC yang menguji perbaikan dan regresinya lolos. Satu TC (TC14-E) Fail karena Expected yang ditulis di plan tidak sesuai aturan aplikasi; perlu keputusan sebelum direvisi.

**Overall Status**: layak dinyatakan lolos untuk cakupan tiket 0016FD, dengan TC14-E menunggu revisi Expected.

---

**Test File Location**: `tests/e2e/0018-impor-soal-angka-nol-test.spec.ts`
**Test Report Generated**: 2026-12-28
**QA Engineer**: Rakib
