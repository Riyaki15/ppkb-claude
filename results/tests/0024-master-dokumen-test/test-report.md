# Test Type: Functionality

> 📋 **DRAFT — Awaiting Approval** (generated 2026-12-30 11:43, version 1)
> Skenario di bawah belum di-execute. Review test cases, edit manual kalau perlu, lalu jalankan `/imp.implement 0024-master-dokumen-test` untuk eksekusi.

## TITLE NAME
Testing menu Data Master - Master Dokumen (regresi)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-30

## Status
📋 DRAFT — Awaiting Approval

## Group Menu
Data Master

## Description
Regresi CRUD Master Dokumen oleh Admin (/moderation/documents/) serta unggah dokumen oleh Peserta, Fasilitator, dan Instruktur di Edit Profil langkah 2 (/account/profile/edit/?step=2).

Sumber validasi skenario:
- Tidak ada tiket acuan di Sentric (dicari 2026-12-30 lewat judul tiket dan item Project Control). Tidak ada dokumen acuan yang dikonfigurasi.
- Perilaku staging yang diamati 2026-12-30 (hanya membaca). Semua TC berisi Ref "-" (error guessing: tidak ada acuan tertulis, skenario diturunkan dari atribut form, kontrol halaman, dan teknik batas nilai).

> ⚠️ Expected Result bertanda ⚠️ belum diamati atau belum diputuskan; hasilnya perlu dikonfirmasi PO sebelum dinyatakan bug.

> ⚠️ Daftar menampilkan role "Student" sedangkan form dan filter memakai "Peserta". Filter memuat opsi Admin yang tidak ada di form.

> ⚠️ Halaman edit pengguna milik Admin pada akun uji tidak menampilkan unggahan dokumen; verifikasi dokumen oleh Admin tidak dicakup.

## Pre-Condition
1. Sesi tersimpan Admin, Fasilitator, Instruktur, dan Peserta masih berlaku
2. Masuk menu Data Master > Master Dokumen
3. Dokumen "dokumen A" (wajib, semua role) sudah ada di staging dan tidak boleh diubah atau dihapus oleh test

## User Role
Admin, Fasilitator, Instruktur, Peserta

## User Login Data
username: lihat tests/fixtures/credentials.ts (sesi di tests/fixtures/.auth/)
password: lihat tests/fixtures/credentials.ts

## Test Data
Dokumen master berawalan "QA24". Berkas uji PDF, JPG, HTML, dan EXE tiruan dengan ukuran di bawah, tepat, dan di atas batas. Dokumen wajib berlaku untuk semua akun se-role di staging, jadi data uji dibuat tidak wajib kecuali TC memerlukannya dan langsung dihapus. Jalankan dengan --workers=1.

**Lifecycle**: afterAll (delete via UI)

## Test Execution Summary
(menunggu eksekusi)

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 34 |
| Pass | 0 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **34** |

**Result**: Ready to Test: 34, Pass: 0, Fail: 0, Block: 0

## Tiket / Reference
-

## Tracker
Feature

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC01-P | Master Dokumen | Halaman daftar tampil | Admin membuka menu dari sidebar | 1. Login Admin<br>2. Sidebar Data Master > Master Dokumen | URL /moderation/documents/, judul Kelola Master Dokumen, tombol Tambah Dokumen, pencarian, filter role, kolom Nama, Tipe File, Max Ukuran, Wajib, Role, Aksi | (pending) | (pending) | Positive | Ready to Test | P2 | - |
| TC02-P | Master Dokumen | Tambah dokumen lengkap | Semua field diisi | 1. Klik Tambah Dokumen<br>2. Isi Nama QA24, Tipe File pdf,jpg, Max 1, centang Wajib, role Peserta, Keterangan, Urutan 5<br>3. Klik Tambah Dokumen | Kembali ke daftar; baris baru menampilkan nama, tipe file, 1 MB, Wajib Ya, role sesuai pilihan | (pending) | (pending) | Positive | Ready to Test | P1 | - |
| TC03-P | Master Dokumen | Nilai bawaan form | Hanya field wajib diisi | 1. Buka form tambah<br>2. Periksa nilai awal<br>3. Isi Nama, Tipe File, 1 role, lalu simpan | Nilai awal Max Ukuran 2, Urutan 0, Wajib tidak dicentang; tersimpan dengan nilai tersebut | (pending) | (pending) | Positive | Ready to Test | P2 | - |
| TC04-P | Master Dokumen | Ubah dokumen | Semua field dapat diubah | 1. Klik Edit pada dokumen QA24<br>2. Ubah semua field<br>3. Simpan Perubahan<br>4. Buka Edit lagi | Daftar memuat nilai baru dan form Edit terisi nilai yang disimpan | (pending) | (pending) | Positive | Ready to Test | P1 | - |
| TC05-P | Master Dokumen | Hapus dokumen | Hapus lewat konfirmasi (Prioritas diturunkan: CRUD sederhana, dampak ke unggahan diuji TC31-E) | 1. Klik Hapus<br>2. Terima konfirmasi<br>3. Muat ulang halaman | Konfirmasi "Hapus dokumen '&lt;nama>'?" muncul; baris hilang dan tetap hilang setelah muat ulang | (pending) | (pending) | Positive | Ready to Test | P2 | - |
| TC06-P | Master Dokumen | Cari dan filter role | Pencarian nama dan filter | 1. Siapkan dokumen QA24 per role<br>2. Cari sebagian nama<br>3. Filter Peserta, Fasilitator, Instruktur bergantian | Daftar hanya memuat dokumen yang cocok dengan nama dan role terpilih | (pending) | (pending) | Positive | Ready to Test | P2 | - |
| TC07-P | Unggah Dokumen | Dokumen tampil sesuai role | Master mengatur daftar di profil | 1. Admin buat satu dokumen per role<br>2. Login Peserta, Fasilitator, Instruktur<br>3. Buka Edit Profil langkah 2 | Bagian Dokumen Pendukung hanya memuat dokumen untuk role akun tersebut | (pending) | (pending) | Positive | Ready to Test | P1 | - |
| TC08-P | Unggah Dokumen | Informasi pada kartu dokumen | Atribut master tampil benar | 1. Siapkan dokumen wajib dan tidak wajib<br>2. Buka Edit Profil langkah 2 | Kartu memuat nama, badge WAJIB hanya untuk dokumen wajib, Format sesuai tipe file, Maks sesuai ukuran; ⚠️ Belum diamati di staging: tampilan Keterangan | (pending) | (pending) | Positive | Ready to Test | P2 | - |
| TC09-P | Unggah Dokumen | Urutan tampil dokumen | Field Urutan | 1. Buat dua dokumen Urutan 2 lalu 1<br>2. Buka Edit Profil langkah 2 | Dokumen dengan angka Urutan lebih kecil tampil lebih dulu | (pending) | (pending) | Positive | Ready to Test | P3 | - |
| TC10-P | Unggah Dokumen | Peserta unggah dokumen | Unggah berkas valid | 1. Login Peserta<br>2. Pilih PDF di bawah batas<br>3. Klik Upload<br>4. Muat ulang | Kartu berubah dari keadaan belum unggah dan berkas tetap tercatat setelah muat ulang, tanpa error | (pending) | (pending) | Positive | Ready to Test | P1 | - |
| TC11-P | Unggah Dokumen | Fasilitator unggah dokumen | Unggah berkas valid | 1. Login Fasilitator<br>2. Unggah PDF pada dokumen role Fasilitator<br>3. Muat ulang | Berkas tercatat pada akun Fasilitator | (pending) | (pending) | Positive | Ready to Test | P2 | - |
| TC12-P | Unggah Dokumen | Instruktur unggah dokumen | Unggah berkas valid | 1. Login Instruktur<br>2. Unggah PDF pada dokumen role Instruktur<br>3. Muat ulang | Berkas tercatat pada akun Instruktur | (pending) | (pending) | Positive | Ready to Test | P2 | - |
| TC13-P | Unggah Dokumen | Ganti berkas terunggah | Unggah ulang | 1. Sesudah TC10-P<br>2. Unggah berkas lain pada kartu yang sama | Berkas terbaru menggantikan yang lama. ⚠️ Belum diamati di staging: kontrol ganti/hapus setelah unggah | (pending) | (pending) | Positive | Ready to Test | P2 | - |
| TC14-P | Unggah Dokumen | Perubahan master diterapkan | Edit role dan tipe file | 1. Admin ubah role dan tipe file dokumen QA24<br>2. Buka profil role lama dan baru | Dokumen hilang dari role lama, tampil di role baru dengan format baru | (pending) | (pending) | Positive | Ready to Test | P2 | - |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC15-N | Master Dokumen | Field wajib kosong | Nama atau Tipe File kosong | 1. Buka form tambah<br>2. Kosongkan Nama, simpan<br>3. Isi Nama, kosongkan Tipe File, simpan | Form tidak terkirim (validasi required); tidak ada baris baru | (pending) | (pending) | Negative | Ready to Test | P2 | - |
| TC16-N | Master Dokumen | Tanpa role | Role bertanda wajib tidak dipilih | 1. Isi Nama dan Tipe File<br>2. Simpan tanpa centang role | Ditolak dengan pesan validasi; tidak tersimpan. ⚠️ Belum diamati di staging: pesan persisnya | (pending) | (pending) | Negative | Ready to Test | P2 | - |
| TC17-N | Master Dokumen | Angka di luar batas | Max Ukuran dan Urutan | 1. Coba Max 0 dan -1<br>2. Coba Urutan -1 | Ditolak (min Max 1, Urutan 0), juga bila atribut min dilewati; tidak ada error 500 | (pending) | (pending) | Negative | Ready to Test | P2 | - |
| TC18-N | Master Dokumen | Batal hapus | Konfirmasi ditolak | 1. Klik Hapus<br>2. Pilih batal | Tidak ada request hapus, dan baris dokumen tetap tampil setelah halaman dimuat ulang | (pending) | (pending) | Negative | Ready to Test | P2 | - |
| TC19-N | Master Dokumen | Batal form | Tombol Batal | 1. Isi form tambah<br>2. Klik Batal | Kembali ke daftar tanpa data baru | (pending) | (pending) | Negative | Ready to Test | P3 | - |
| TC20-N | Master Dokumen | Akses halaman ditolak | Role lain dan tanpa login | 1. Fasilitator, Instruktur, Peserta buka daftar, tambah, edit<br>2. Ulangi tanpa login | 403 untuk role lain; tanpa login diarahkan ke /accounts/login/?next=... | (pending) | (pending) | Negative | Ready to Test | P1 | - |
| TC21-N | Master Dokumen | Request langsung ditolak | Tambah, ubah, hapus tanpa hak | 1. Kirim POST tambah, edit, hapus memakai sesi non-admin dengan CSRF valid<br>2. Cek daftar sebagai Admin | Semua ditolak (403); data tidak berubah | (pending) | (pending) | Negative | Ready to Test | P1 | - |
| TC22-N | Unggah Dokumen | Ekstensi tidak diizinkan | Validasi tipe di server | 1. Dokumen hanya pdf<br>2. Unggah .exe dan .html, juga dengan melewati atribut accept | Ditolak dengan pesan; berkas tidak tersimpan | (pending) | (pending) | Negative | Ready to Test | P1 | - |
| TC23-N | Unggah Dokumen | Ukuran melebihi batas | Validasi ukuran | 1. Dokumen Max 1 MB<br>2. Unggah PDF 3 MB | Ditolak dengan pesan ukuran; berkas tidak tersimpan, tanpa error 500 | (pending) | (pending) | Negative | Ready to Test | P2 | - |
| TC24-N | Unggah Dokumen | Unggah di luar role | Request langsung ke dokumen role lain | 1. Peserta kirim POST unggah ke id dokumen khusus Instruktur | Ditolak (403/404); tidak ada berkas tersimpan | (pending) | (pending) | Negative | Ready to Test | P1 | - |
| TC25-N | Master Dokumen | Payload XSS | Input berbahaya pada Nama dan Keterangan | 1. Simpan Nama berisi tag script dan Keterangan berisi img onerror<br>2. Buka daftar, konfirmasi hapus, dan profil | Teks tampil literal atau ditolak; tidak ada skrip yang berjalan | (pending) | (pending) | Negative | Ready to Test | P1 | - |
| TC26-N | Unggah Dokumen | Berkas unggahan terlindungi | Dokumen pribadi tidak boleh terbuka | 1. Salin URL berkas yang diunggah Peserta<br>2. Buka tanpa login dan dengan akun lain | Akses ditolak. ⚠️ Mekanisme URL berkas belum diamati | (pending) | (pending) | Negative | Ready to Test | P1 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC27-E | Unggah Dokumen | Batas ukuran tepat | Nilai batas | 1. Dokumen Max 1 MB<br>2. Unggah berkas tepat 1 MB<br>3. Unggah berkas 1 MB lebih 1 byte | Tepat 1 MB diterima; lebih 1 byte ditolak | (pending) | (pending) | Edge Case | Ready to Test | P2 | - |
| TC28-E | Master Dokumen | Penulisan tipe file | Spasi, titik, huruf besar | 1. Isi Tipe File ".PDF, Jpg "<br>2. Unggah .pdf dan .JPG | Keduanya diterima. ⚠️ Belum diamati di staging: normalisasi penulisan | (pending) | (pending) | Edge Case | Ready to Test | P2 | - |
| TC29-E | Master Dokumen | Nama sangat panjang | 500 karakter | 1. Isi Nama 500 karakter<br>2. Simpan | Ditolak dengan pesan atau dibatasi; tidak ada error 500 | (pending) | (pending) | Edge Case | Ready to Test | P2 | - |
| TC30-E | Master Dokumen | Nama duplikat | Dua dokumen bernama sama | 1. Buat dokumen dengan nama yang sudah ada | Tidak ada error 500. ⚠️ Boleh atau tidaknya duplikat perlu keputusan PO | (pending) | (pending) | Edge Case | Ready to Test | P2 | - |
| TC31-E | Unggah Dokumen | Hapus master yang sudah ada unggahan | Integritas data | 1. Peserta unggah ke dokumen QA24<br>2. Admin hapus dokumen<br>3. Peserta buka profil | Penghapusan berhasil atau ditolak dengan pesan; profil tidak error, tanpa error 500 | (pending) | (pending) | Edge Case | Ready to Test | P1 | - |
| TC32-E | Unggah Dokumen | Isi berkas tidak sesuai ekstensi | HTML diberi nama .pdf (Prioritas diturunkan: aturan pemeriksaan isi belum diputuskan) | 1. Unggah berkas HTML bernama .pdf<br>2. Buka berkasnya | Ditolak, atau disajikan tanpa dijalankan sebagai HTML. ⚠️ Perlu keputusan PO | (pending) | (pending) | Edge Case | Ready to Test | P2 | - |
| TC33-E | Unggah Dokumen | Dokumen wajib belum diunggah | Simpan profil tanpa berkas wajib | 1. Ada dokumen wajib belum diunggah<br>2. Klik Simpan Profil | ⚠️ Perilaku belum diputuskan (diblokir atau boleh simpan); dicatat apa adanya, tanpa error 500 | (pending) | (pending) | Edge Case | Ready to Test | P2 | - |
| TC34-E | Master Dokumen | Filter Admin dan hasil kosong | Opsi Admin ada di filter, tidak di form | 1. Filter role Admin<br>2. Cari nama yang tidak ada | Tampil "Tidak ada dokumen ditemukan" tanpa error. ⚠️ Kegunaan opsi Admin perlu konfirmasi | (pending) | (pending) | Edge Case | Ready to Test | P3 | - |

---

## Test Coverage Analysis

**Prioritas**: P1 11 · P2 20 · P3 3 (rubrik risk-based-prioritization) — P1: TC02-P, TC04-P, TC07-P, TC10-P, TC20-N, TC21-N, TC22-N, TC24-N, TC25-N, TC26-N, TC31-E

### Functional Coverage
✅ **Master Dokumen** - daftar, tambah, ubah, hapus, pencarian, filter, validasi
✅ **Unggah Dokumen** - tampil sesuai role, unggah, batas tipe dan ukuran

### Technical Coverage
✅ **Hak akses** - halaman, request langsung, berkas unggahan
✅ **Keamanan input** - XSS, tipe berkas, data panjang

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
- **Browser**: chromium

### Locators Used
- `sidebar-admin-link-documents`, `documents-link-document-create`, `documents-input-q`, `documents-select-role`, `documents-btn-submit` (getByTestId)
- `document-row-<id>`, `document-row-link-document-edit`, `document-row-btn-document-delete` (getByTestId)
- `document-form-input-name`, `-file-types`, `-max-size-mb`, `-sort-order`, `document-form-checkbox-is-required`, `document-form-checkbox-roles-{student|fasilitator|instruktur}`, `document-form-textarea-description`, `document-form-btn-submit` (getByTestId)
- `document-card-form-upload-document`, `getByLabel('File <nama dokumen>')`, tombol Upload

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Trace: retain-on-failure
- Screenshots: only-on-failure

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

**Test File Location**: `tests/e2e/0024-master-dokumen-test.spec.ts`
**Test Report Generated**: 2026-12-30
**QA Engineer**: Rakib
