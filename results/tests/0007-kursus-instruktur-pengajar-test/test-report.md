# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-15 16:55, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0007-kursus-instruktur-pengajar-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Kursus — Field Instruktur Pengajar di Tambah & Edit Kursus

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-15

## Status
✅ FINAL — Test Completed

## Group Menu
Kursus — Admin: Semua Kursus (`/moderation/all-courses/`); Fasilitator: Kursus Saya (`/fasilitator/courses/`)

## Description
Memastikan field **Instruktur Pengajar** (wajib, pilih minimal satu, boleh lebih dari satu) tampil tepat di bawah Cakupan Wilayah pada halaman Tambah dan Edit Kursus untuk role Admin dan Fasilitator, nilainya tersimpan, tampil terpilih saat Edit, dan kursus lama tanpa nilai wajib diisi saat diedit.

**Sumber validasi skenario**:
1. Tiket [#00163I](https://sentric.impstudio.id/ticket/00163I/) — User Story, Role User, Goal / Expected Result, To Do (dibaca 2026-12-15; terpotong di To Do pada MCP → dilengkapi salinan `docs/tiket/00163I.md`, disalin 2026-12-15 dari web; tracker change_req tidak punya Flow/Fields/Constraint/AC)
2. Tangkapan halaman staging 2026-12-15 (`pages/moderation_all-courses_create_admin.html`, `..._edit_admin.html`, `pages/fasilitator_courses_create_fasilitator.html`, `..._edit_fasilitator.html`) — dipakai untuk label, widget, dan URL
3. Registri keputusan: KEP-010 (label dan widget mengikuti staging), KEP-011 (kursus lama wajib diisi saat edit)

> ⚠️ **Selisih tiket vs staging** (keputusan: KEP-010, ikut staging): tiket menulis *multiple select* dengan opsi Instruktur Nasional / Instruktur Provinsi / Instruktur Kabupaten/Kota. Staging memakai **3 checkbox** berlabel **Pusat / Wilayah / Kabupaten** (value `pusat`, `wilayah`, `kabupaten`). Expected Result memakai label staging. Locator sebaiknya menerima kedua istilah bila label berubah.

> ℹ️ **Pesan validasi (terkonfirmasi saat eksekusi 2026-12-15)**: field menampilkan "Pilih minimal satu instruktur pengajar." dan halaman menampilkan alert "Gagal membuat kursus. Periksa kembali isian form." Checkbox tidak punya atribut `required` di HTML, jadi validasi dilakukan server.

> ℹ️ Teks bantuan di staging: "Tingkat instruktur yang dapat melihat tab Asesmen pada monitoring pelatihan ini" — perilaku tab Asesmen berada di luar cakupan tiket ini (tiket 00163N) dan tidak diuji di sini.

> ℹ️ Dokumen acuan (`qa-kit.config.json` → `dokumen_acuan`): tidak dikonfigurasi, Langkah 2c dilewati.

### Flow Tiket
Tiket tidak punya section Flow. Butir **Goal / Expected Result** dan **To Do** dipakai sebagai langkah yang harus tercakup, diberi nomor `Flow n` agar bisa dirujuk di kolom Ref.

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| Flow 1 | Field Instruktur Pengajar tampil tepat di bawah Cakupan Wilayah pada halaman Tambah dan Edit Kursus | TC02-P, TC03-P, TC22-E |
| Flow 2 | Field bisa memilih lebih dari satu opsi | TC04-P, TC24-E |
| Flow 3 | Opsi tersedia: Pusat, Wilayah, Kabupaten (label staging, KEP-010) | TC01-P, TC02-P, TC16-N |
| Flow 4 | Field wajib diisi; kosong → pesan validasi dan data tidak tersimpan (frontend dan backend) | TC09-N, TC10-N, TC11-N, TC12-N, TC15-N, TC20-E, TC21-E |
| Flow 5 | Pada Edit, nilai tersimpan tampil terpilih sebagai default | TC05-P, TC08-P |
| Flow 6 | Nilai yang dipilih tersimpan dan tampil benar setelah kursus disimpan | TC01-P, TC04-P, TC06-P, TC07-P, TC22-E, TC23-E |
| Flow 7 | Berlaku untuk role Admin dan Fasilitator (role lain tidak mendapat akses) | TC07-P, TC08-P, TC10-N, TC12-N, TC14-N, TC18-N, TC19-N |
| Flow 8 | Perlakuan kursus lama tanpa nilai: wajib diisi saat diedit (KEP-011) | TC13-N, TC14-N |

### Keterlacakan Dokumen Acuan
| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| KEP-010 | Label dan widget field mengikuti staging (checkbox Pusat/Wilayah/Kabupaten) | TC01-P, TC02-P, TC16-N |
| KEP-011 | Kursus lama tanpa nilai wajib diisi saat diedit | TC13-N, TC14-N |
| To Do 1, 5 | Penyimpanan nilai multiple dan proses simpan/update menerima banyak nilai | TC04-P, TC06-P, TC23-E |
| To Do 4 | Validasi required (minimal 1 pilihan) di frontend dan backend | TC09-N, TC15-N |
| To Do 6 | Field bisa diakses Admin dan Fasilitator | TC07-P, TC08-P |
| To Do 7 | Pengujian: tambah, edit, validasi kosong, pilih lebih dari satu, prefill | TC01-P, TC04-P, TC05-P, TC06-P, TC09-N |
| Teks bantuan staging (tab Asesmen) | Perilaku tab Asesmen | — **Tidak dicakup**: dicakup tiket 00163N, bukan 00163I |

## Pre-Condition
1. Sesi login tersimpan untuk role admin, fasilitator, instruktur, peserta (`tests/fixtures/.auth/<role>.json`; dibuat lewat `save-auth-state.ts` karena login dilindungi Cloudflare Turnstile)
2. Admin: menu Semua Kursus → `/moderation/all-courses/create/` dan `/moderation/all-courses/<id>/edit/`
3. Fasilitator: menu Kursus Saya → `/fasilitator/courses/create/` dan `/fasilitator/courses/<id>/edit/`
4. Kursus lama tanpa nilai Instruktur Pengajar tersedia: `05345ed7-07fb-4c1c-a754-90b0c6b7fa88` ("Kursus Baru Fasil 4", ketiga checkbox kosong saat capture 2026-12-15). Bila kursus ini sudah terisi/hilang, TC13-N dan TC14-N ditandai Block dan dicarikan kursus lama lain

## User Role
Admin, Fasilitator (utama). Instruktur dan Peserta hanya untuk TC akses negatif (TC19-N).

## User Login Data
Kredensial: `tests/fixtures/credentials.ts` (gitignored). Spec memakai sesi tersimpan `test.use({ storageState: authStatePath(role) })`.

## Test Data
- Judul kursus uji dibuat unik per run lewat `uniqueName("Kursus IP")` (`tests/support/helpers/run-id.ts`), prefiks `QA Test`
- Field wajib lain pada form: Moda = Daring, Kelompok Jenjang = SEMUA (menghindari checkbox Jenjang), Cakupan Wilayah = Nasional (default)
- Opsi Instruktur Pengajar: Pusat (`pusat`), Wilayah (`wilayah`), Kabupaten (`kabupaten`)
- Kursus lama tanpa nilai: `05345ed7-07fb-4c1c-a754-90b0c6b7fa88` (hanya dibuka dan disimpan-dengan-gagal, tidak diubah)
- Payload XSS (TC17-N): `<script>alert(1)</script>` / `<img src=x onerror=alert(1)>` di Judul Kursus

**Lifecycle**: skipped (no delete UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 1m 8s (68s, 1 worker per spec, chromium) |
| **Total Test Cases** | 24 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-15 16:55 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 24 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **24** |

**Result**: 24/24 Pass (100%). Positive 8/8, Negative 11/11, Edge Case 5/5. Tidak ada temuan terbuka.

## Tiket / Reference
[#00163I](https://sentric.impstudio.id/ticket/00163I/)

## Tracker
Change Request

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Tambah Kursus (Admin) | Tambah kursus dengan satu Instruktur Pengajar | Admin menambah kursus dan memilih satu opsi (Pusat); nilai tersimpan | 1. Buka `/moderation/all-courses/create/` sebagai Admin<br>2. Isi Judul unik, Moda Daring, Kelompok Jenjang SEMUA<br>3. Centang Instruktur Pengajar: Pusat<br>4. Klik Simpan<br>5. Buka Edit kursus yang baru dibuat | Kursus tersimpan tanpa error dan muncul di daftar Semua Kursus. Di halaman Edit, Pusat tercentang sedangkan Wilayah dan Kabupaten tidak | Hasilnya sama | 8.4s | Positive | Pass | P1 | Flow 3, Flow 6, KEP-010 |
| TC02-P | Tampilan field (Admin) | Field Instruktur Pengajar di halaman Tambah | Field berupa 3 checkbox tepat di bawah Cakupan Wilayah, default tidak tercentang | 1. Buka `/moderation/all-courses/create/` sebagai Admin<br>2. Periksa urutan: blok Cakupan Wilayah lalu Instruktur Pengajar<br>3. Periksa legend dan opsi | Legend "Instruktur Pengajar" bertanda wajib (`*`) tampil tepat setelah blok Cakupan Wilayah. Opsi tepat tiga: Pusat, Wilayah, Kabupaten, semuanya tidak tercentang. Teks bantuan "Wajib diisi; pilih minimal satu" tampil | Hasilnya sama | 4.6s | Positive | Pass | P2 | Flow 1, Flow 3, KEP-010 |
| TC03-P | Tampilan field (Admin) | Field Instruktur Pengajar di halaman Edit | Posisi dan opsi field di Edit sama dengan di Tambah | 1. Buka `/moderation/all-courses/<id>/edit/` sebagai Admin<br>2. Periksa urutan dan opsi | Field Instruktur Pengajar tampil tepat di bawah Cakupan Wilayah dengan tiga opsi Pusat, Wilayah, Kabupaten | Hasilnya sama | 3.7s | Positive | Pass | P2 | Flow 1, KEP-010 |
| TC04-P | Tambah Kursus (Admin) | Pilih lebih dari satu opsi sekaligus | Ketiga opsi dicentang bersamaan lalu disimpan (Prioritas diturunkan: variasi dari TC01-P) | 1. Buka form Tambah sebagai Admin, isi field wajib<br>2. Centang Pusat, Wilayah, dan Kabupaten<br>3. Simpan<br>4. Buka Edit kursus itu | Ketiga opsi dapat dicentang bersamaan. Setelah simpan, halaman Edit menampilkan ketiganya tercentang | Hasilnya sama | 7.7s | Positive | Pass | P2 | Flow 2, Flow 6 |
| TC05-P | Edit Kursus (Admin) | Nilai tersimpan tampil terpilih saat Edit | Kursus uji yang sudah bernilai Wilayah dibuka ulang di Edit | 1. Buat kursus uji dengan Instruktur Pengajar: Wilayah (via form Tambah)<br>2. Buka halaman Edit kursus itu sebagai Admin | Hanya Wilayah yang tercentang sebagai default; Pusat dan Kabupaten tidak | Hasilnya sama | 7.1s | Positive | Pass | P2 | Flow 5 |
| TC06-P | Edit Kursus (Admin) | Ubah pilihan Instruktur Pengajar | Admin mengganti Wilayah menjadi Pusat dan Kabupaten | 1. Buka Edit kursus uji (bernilai Wilayah) sebagai Admin<br>2. Hapus centang Wilayah, centang Pusat dan Kabupaten<br>3. Simpan<br>4. Buka Edit lagi | Perubahan tersimpan; Edit menampilkan Pusat dan Kabupaten tercentang, Wilayah tidak | Hasilnya sama | 8.3s | Positive | Pass | P2 | Flow 6 |
| TC07-P | Tambah Kursus (Fasilitator) | Fasilitator menambah kursus dengan Instruktur Pengajar | Fasilitator memakai form `/fasilitator/courses/create/` dan memilih Wilayah | 1. Buka `/fasilitator/courses/create/` sebagai Fasilitator<br>2. Isi Judul unik, Moda, Kelompok Jenjang SEMUA<br>3. Centang Wilayah<br>4. Simpan<br>5. Buka Edit kursus itu | Field tampil di bawah Cakupan Wilayah; kursus tersimpan dan muncul di Kursus Saya. Edit menampilkan Wilayah tercentang | Hasilnya sama | 6.3s | Positive | Pass | P1 | Flow 6, Flow 7, KEP-010 |
| TC08-P | Edit Kursus (Fasilitator) | Fasilitator melihat prefill dan mengubah nilai | Fasilitator membuka Edit kursus uji miliknya, nilai tersimpan terpilih, lalu menambah opsi | 1. Buka Edit kursus uji dari TC07-P sebagai Fasilitator<br>2. Periksa centang<br>3. Tambahkan Kabupaten<br>4. Simpan dan buka Edit lagi | Wilayah tercentang sebagai default. Setelah simpan, Wilayah dan Kabupaten tercentang | Hasilnya sama | 6.5s | Positive | Pass | P2 | Flow 5, Flow 7 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC09-N | Validasi wajib (Admin) | Tambah kursus tanpa Instruktur Pengajar | Semua field wajib lain terisi, Instruktur Pengajar dikosongkan | 1. Buka form Tambah sebagai Admin<br>2. Isi Judul unik, Moda, Kelompok Jenjang SEMUA<br>3. Biarkan Instruktur Pengajar kosong<br>4. Klik Simpan | Simpan ditolak dengan pesan validasi pada field Instruktur Pengajar. Kursus tidak muncul di daftar Semua Kursus | Hasilnya sama | 3.4s | Negative | Pass | P1 | Flow 4 |
| TC10-N | Validasi wajib (Fasilitator) | Fasilitator menambah kursus tanpa Instruktur Pengajar | Sama dengan TC09-N untuk form fasilitator | 1. Buka `/fasilitator/courses/create/` sebagai Fasilitator<br>2. Isi field wajib lain<br>3. Biarkan Instruktur Pengajar kosong<br>4. Simpan | Simpan ditolak dengan pesan validasi pada Instruktur Pengajar; kursus tidak muncul di Kursus Saya | Hasilnya sama | 3.9s | Negative | Pass | P2 | Flow 4, Flow 7 |
| TC11-N | Validasi wajib (Admin) | Edit: kosongkan semua pilihan | Kursus uji bernilai Pusat; semua centang dihapus lalu disimpan | 1. Buka Edit kursus uji (bernilai Pusat) sebagai Admin<br>2. Hapus centang Pusat sehingga tidak ada yang tercentang<br>3. Simpan<br>4. Buka Edit lagi | Simpan ditolak dengan pesan validasi. Nilai lama (Pusat) tetap tersimpan dan tampil tercentang di Edit | Hasilnya sama | 6.3s | Negative | Pass | P2 | Flow 4 |
| TC12-N | Validasi wajib (Fasilitator) | Fasilitator mengosongkan semua pilihan saat Edit | Sama dengan TC11-N di form fasilitator | 1. Buka Edit kursus uji milik Fasilitator<br>2. Hapus semua centang<br>3. Simpan<br>4. Buka Edit lagi | Simpan ditolak dengan pesan validasi; nilai lama tetap tersimpan | Hasilnya sama | 7.7s | Negative | Pass | P2 | Flow 4, Flow 7 |
| TC13-N | Kursus lama (Admin) | Edit kursus lama tanpa nilai dan tanpa memilih | Kursus lama (ketiga checkbox kosong) disimpan tanpa menyentuh Instruktur Pengajar | 1. Buka `/moderation/all-courses/05345ed7-07fb-4c1c-a754-90b0c6b7fa88/edit/` sebagai Admin<br>2. Pastikan tidak ada opsi tercentang<br>3. Klik Simpan tanpa mengubah apa pun | Simpan ditolak dengan pesan validasi pada Instruktur Pengajar (KEP-011). Data kursus tidak berubah | Hasilnya sama | 3.3s | Negative | Pass | P2 | Flow 8, KEP-011 |
| TC14-N | Kursus lama (Fasilitator) | Fasilitator mengedit kursus lama tanpa nilai | Sama dengan TC13-N lewat `/fasilitator/courses/05345ed7-07fb-4c1c-a754-90b0c6b7fa88/edit/` | 1. Buka halaman Edit kursus lama sebagai Fasilitator<br>2. Pastikan tidak ada opsi tercentang<br>3. Klik Simpan tanpa mengubah apa pun | Simpan ditolak dengan pesan validasi pada Instruktur Pengajar (KEP-011) | Hasilnya sama | 3.8s | Negative | Pass | P2 | Flow 7, Flow 8, KEP-011 |
| TC15-N | Validasi backend (Admin) | Lewati validasi frontend: kirim tanpa field Instruktur Pengajar | Elemen checkbox dihapus dari DOM sebelum Simpan, sehingga request tidak membawa `instruktur_pengajar` | 1. Buka form Tambah sebagai Admin, isi field wajib<br>2. Hapus fieldset Instruktur Pengajar dari DOM lewat `page.evaluate`<br>3. Klik Simpan | Server menolak (pesan validasi atau halaman form kembali). Kursus tidak tersimpan dan tidak ada error 500 | Hasilnya sama | 4.7s | Negative | Pass | P1 | Flow 4 |
| TC16-N | Validasi nilai (Admin) | Nilai checkbox dimanipulasi menjadi nilai tidak dikenal | Value checkbox diubah menjadi `semua` lewat DOM lalu disimpan | 1. Buka form Tambah sebagai Admin, isi field wajib<br>2. Ubah value Pusat menjadi `semua` dan centang<br>3. Klik Simpan | Server menolak nilai di luar `pusat`, `wilayah`, `kabupaten` (pesan validasi), tanpa error 500. Kursus tidak tersimpan dengan nilai tidak sah | Hasilnya sama | 3.6s | Negative | Pass | P2 | Flow 3, KEP-010 |
| TC17-N | Keamanan input (Admin) | XSS di Judul Kursus ditolak atau di-escape | Payload `<script>alert(1)</script>` pada Judul dengan Instruktur Pengajar terisi (error guessing: malicious input check, tidak ada acuan tertulis) | 1. Buka form Tambah sebagai Admin<br>2. Judul = `<script>alert(1)</script>`; field wajib lain valid; centang Pusat<br>3. Simpan<br>4. Buka daftar Semua Kursus dan halaman Edit kursus itu | Judul ditolak, atau tersimpan dan tampil sebagai teks literal (di-escape). Tidak ada dialog `alert` dan tidak ada error 500 | Hasilnya sama | 3.6s | Negative | Pass | P1 | - |
| TC18-N | Hak akses | Fasilitator membuka halaman Tambah dan Edit milik Admin | Fasilitator mengakses URL `/moderation/...` | 1. Login sebagai Fasilitator<br>2. Buka `/moderation/all-courses/create/`<br>3. Buka `/moderation/all-courses/<id>/edit/` | Keduanya 403 Forbidden; form dan field Instruktur Pengajar versi admin tidak tampil (perilaku staging 2026-12-15) | Hasilnya sama | 1.8s | Negative | Pass | P1 | Flow 7 |
| TC19-N | Hak akses | Instruktur dan Peserta membuka halaman Tambah Kursus | Role selain Admin dan Fasilitator tidak boleh memakai form | 1. Login sebagai Instruktur lalu buka `/moderation/all-courses/create/` dan `/fasilitator/courses/create/`<br>2. Ulangi sebagai Peserta | Akses ditolak (403 atau redirect) pada semua URL; form Tambah Kursus dan field Instruktur Pengajar tidak tampil | Hasilnya sama | 2.2s | Negative | Pass | P1 | Flow 7 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC20-E | Validasi wajib (Admin) | Centang lalu batalkan centang sebelum simpan | Opsi dicentang lalu dicentang ulang hingga kosong; dianggap kosong | 1. Buka form Tambah sebagai Admin, isi field wajib<br>2. Centang Wilayah lalu hapus centangnya<br>3. Klik Simpan | Diperlakukan kosong: simpan ditolak dengan pesan validasi, kursus tidak tersimpan | Hasilnya sama | 5.8s | Edge Case | Pass | P2 | Flow 4 |
| TC21-E | Validasi wajib (Admin) | Pilihan tidak hilang saat validasi form gagal | Judul dikosongkan, Instruktur Pengajar terisi; setelah ditolak pilihan masih ada | 1. Buka form Tambah sebagai Admin<br>2. Kosongkan Judul, pilih Moda dan Kelompok Jenjang, centang Wilayah dan Kabupaten<br>3. Klik Simpan | Simpan ditolak karena Judul kosong. Wilayah dan Kabupaten tetap tercentang (bila halaman dimuat ulang oleh server) atau form tidak dikirim (validasi browser); tidak ada error 500 | Hasilnya sama | 12.4s | Edge Case | Pass | P2 | Flow 4 |
| TC22-E | Posisi field (Admin) | Posisi field saat Cakupan Wilayah = Provinsi | Daftar provinsi muncul di bawah radio Cakupan Wilayah; field tetap di bawah blok itu | 1. Buka form Tambah sebagai Admin<br>2. Pilih radio Cakupan Wilayah: Provinsi<br>3. Periksa urutan; centang Wilayah dan simpan dengan satu provinsi dipilih<br>4. Buka Edit | Field Instruktur Pengajar tetap tampil setelah seluruh blok Cakupan Wilayah (termasuk daftar provinsi), tidak menimpa atau terselip. Nilai Wilayah tersimpan dan tampil di Edit | Hasilnya sama | 6.5s | Edge Case | Pass | P2 | Flow 1, Flow 6 |
| TC23-E | Integritas data (Admin) | Edit field lain tidak mengubah Instruktur Pengajar | Judul diubah tanpa menyentuh Instruktur Pengajar | 1. Buka Edit kursus uji (bernilai Pusat dan Wilayah) sebagai Admin<br>2. Ubah Judul saja<br>3. Simpan<br>4. Buka Edit lagi | Judul baru tersimpan; Pusat dan Wilayah tetap tercentang, tidak hilang atau berubah | Hasilnya sama | 5.8s | Edge Case | Pass | P1 | Flow 6 |
| TC24-E | Aksesibilitas input | Pilih opsi lewat label dan keyboard | Opsi dicentang dengan klik pada teks label dan dengan Tab + Spasi | 1. Buka form Tambah sebagai Admin<br>2. Klik teks label "Wilayah"<br>3. Fokus ke "Kabupaten" dengan Tab, tekan Spasi | Klik label mencentang Wilayah; Spasi pada Kabupaten mencentangnya. Keduanya tercentang bersamaan | Hasilnya sama | 2.8s | Edge Case | Pass | P3 | Flow 2 |

---

## Test Coverage Analysis

**Prioritas**: P1 8 · P2 15 · P3 1 (rubrik risk-based-prioritization) — P1: TC01-P, TC07-P, TC09-N, TC15-N, TC17-N, TC18-N, TC19-N, TC23-E

### Functional Coverage
✅ **Tampilan dan posisi field** - Tepat di bawah Cakupan Wilayah di Tambah dan Edit, tiga opsi checkbox (TC02-P, TC03-P, TC22-E)
✅ **Simpan dan prefill** - Satu opsi, banyak opsi, ubah nilai, nilai tidak berubah saat edit field lain (TC01-P, TC04-P, TC05-P, TC06-P, TC23-E)
✅ **Validasi wajib** - Kosong di Tambah/Edit, batal centang, backend tanpa field, nilai tidak sah (TC09-N s.d. TC12-N, TC15-N, TC16-N, TC20-E, TC21-E)
✅ **Kursus lama** - Wajib diisi saat edit untuk Admin dan Fasilitator (TC13-N, TC14-N)
✅ **Role** - Admin dan Fasilitator berhasil; Fasilitator di URL admin 403; Instruktur dan Peserta ditolak (TC07-P, TC08-P, TC18-N, TC19-N)

### Technical Coverage
✅ **Validasi server** - Request tanpa field dan dengan value tidak dikenal (TC15-N, TC16-N)
✅ **Input validation** - Payload XSS di Judul Kursus (TC17-N)
✅ **Aksesibilitas dasar** - Klik label dan keyboard (TC24-E)
⚠️ **Tidak dicakup**: tab Asesmen pada monitoring (tiket 00163N); data uji tidak bisa dibersihkan karena tidak ada fitur hapus kursus di UI

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (8 total)

Screenshot dari **Positive test cases** sebagai bukti visual `Expected Result`. Sumber: `results/tests/0007-kursus-instruktur-pengajar-test/screenshots/` (16 file, lokal tanpa S3).

#### TC01-P — Tambah kursus dengan satu Instruktur Pengajar

**Expected Result**: Kursus tersimpan tanpa error dan muncul di daftar Semua Kursus. Di halaman Edit, Pusat tercentang sedangkan Wilayah dan Kabupaten tidak

![Form Tambah Kursus (Admin) terbuka](./screenshots/positive-01-form-tambah-kursus.png)
_Step 1: Buka form Tambah Kursus sebagai Admin_

![Field wajib terisi, Pusat dicentang](./screenshots/positive-02-pusat-dicentang.png)
_Step 2: Isi field wajib dan centang Pusat_

![Kursus muncul di daftar Semua Kursus](./screenshots/positive-03-kursus-tersimpan-di-daftar.png)
_Step 3: Simpan; kursus tampil di daftar_

![Halaman Edit: hanya Pusat tercentang](./screenshots/positive-04-edit-pusat-tercentang.png)
_Step 4: Buka Edit kursus yang baru dibuat_

#### TC02-P — Field Instruktur Pengajar di halaman Tambah

**Expected Result**: Legend "Instruktur Pengajar" bertanda wajib (`*`) tampil tepat setelah blok Cakupan Wilayah. Opsi tepat tiga: Pusat, Wilayah, Kabupaten, semuanya tidak tercentang. Teks bantuan "Wajib diisi; pilih minimal satu" tampil

![Field Instruktur Pengajar tepat di bawah Cakupan Wilayah](./screenshots/positive-01-field-instruktur-pengajar.png)
_Step 1: Periksa posisi, legend, opsi, dan teks bantuan_

#### TC03-P — Field Instruktur Pengajar di halaman Edit

**Expected Result**: Field Instruktur Pengajar tampil tepat di bawah Cakupan Wilayah dengan tiga opsi Pusat, Wilayah, Kabupaten

![Halaman Edit menampilkan field Instruktur Pengajar](./screenshots/positive-01-edit-field-instruktur-pengajar.png)
_Step 1: Buka Edit kursus lama (hanya dibuka, tidak disimpan)_

#### TC04-P — Pilih lebih dari satu opsi sekaligus

**Expected Result**: Ketiga opsi dapat dicentang bersamaan. Setelah simpan, halaman Edit menampilkan ketiganya tercentang

![Pusat, Wilayah, Kabupaten dicentang bersamaan](./screenshots/positive-01-tiga-opsi-dicentang.png)
_Step 1: Centang ketiga opsi_

![Edit menampilkan ketiganya tercentang](./screenshots/positive-02-edit-tiga-opsi-tercentang.png)
_Step 2: Buka Edit setelah simpan_

#### TC05-P — Nilai tersimpan tampil terpilih saat Edit

**Expected Result**: Hanya Wilayah yang tercentang sebagai default; Pusat dan Kabupaten tidak

![Edit: hanya Wilayah tercentang sebagai default](./screenshots/positive-01-edit-prefill-wilayah.png)
_Step 1: Buka Edit kursus bernilai Wilayah_

#### TC06-P — Ubah pilihan Instruktur Pengajar

**Expected Result**: Perubahan tersimpan; Edit menampilkan Pusat dan Kabupaten tercentang, Wilayah tidak

![Pilihan diubah menjadi Pusat dan Kabupaten](./screenshots/positive-01-edit-ubah-pilihan.png)
_Step 1: Ganti Wilayah menjadi Pusat dan Kabupaten_

![Edit setelah simpan: Pusat dan Kabupaten tercentang](./screenshots/positive-02-edit-setelah-ubah.png)
_Step 2: Buka Edit lagi setelah simpan_

#### TC07-P — Fasilitator menambah kursus dengan Instruktur Pengajar

**Expected Result**: Field tampil di bawah Cakupan Wilayah; kursus tersimpan dan muncul di Kursus Saya. Edit menampilkan Wilayah tercentang

![Form Buat Kursus Baru (Fasilitator)](./screenshots/positive-01-form-fasilitator.png)
_Step 1: Buka form Fasilitator_

![Kursus muncul di Kursus Saya](./screenshots/positive-02-kursus-di-kursus-saya.png)
_Step 2: Simpan; kursus tampil di Kursus Saya_

![Edit: Wilayah tercentang](./screenshots/positive-03-edit-wilayah-tercentang.png)
_Step 3: Buka Edit kursus_

#### TC08-P — Fasilitator melihat prefill dan mengubah nilai

**Expected Result**: Wilayah tercentang sebagai default. Setelah simpan, Wilayah dan Kabupaten tercentang

![Edit Fasilitator: Wilayah tercentang sebagai default](./screenshots/positive-01-fasilitator-edit-prefill.png)
_Step 1: Buka Edit kursus uji_

![Setelah simpan: Wilayah dan Kabupaten tercentang](./screenshots/positive-02-fasilitator-edit-setelah-ubah.png)
_Step 2: Tambahkan Kabupaten, simpan, buka Edit lagi_

_(Negative & Edge Case tidak ditampilkan di section ini — verifikasi lewat assertion. Video 1 per TC ada di `videos/<TC-ID>.webm`.)_

---

## Test Execution Details

### TC01-P: Tambah kursus dengan satu Instruktur Pengajar (8.4s)
**Step-by-Step Execution:**
1. ✅ Buka `/moderation/all-courses/create/` sebagai Admin
2. ✅ Isi Judul unik, Moda Daring, Kelompok Jenjang SEMUA
3. ✅ Centang Instruktur Pengajar: Pusat
4. ✅ Klik Simpan
5. ✅ Buka Edit kursus yang baru dibuat

**Performance**: Normal (8.4s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC02-P: Field Instruktur Pengajar di halaman Tambah (4.6s)
**Step-by-Step Execution:**
1. ✅ Buka `/moderation/all-courses/create/` sebagai Admin
2. ✅ Periksa urutan: blok Cakupan Wilayah lalu Instruktur Pengajar
3. ✅ Periksa legend dan opsi

**Performance**: Cepat (4.6s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC03-P: Field Instruktur Pengajar di halaman Edit (3.7s)
**Step-by-Step Execution:**
1. ✅ Buka `/moderation/all-courses/<id>/edit/` sebagai Admin
2. ✅ Periksa urutan dan opsi

**Performance**: Cepat (3.7s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC04-P: Pilih lebih dari satu opsi sekaligus (7.7s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin, isi field wajib
2. ✅ Centang Pusat, Wilayah, dan Kabupaten
3. ✅ Simpan
4. ✅ Buka Edit kursus itu

**Performance**: Normal (7.7s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC05-P: Nilai tersimpan tampil terpilih saat Edit (7.1s)
**Step-by-Step Execution:**
1. ✅ Buat kursus uji dengan Instruktur Pengajar: Wilayah (via form Tambah)
2. ✅ Buka halaman Edit kursus itu sebagai Admin

**Performance**: Normal (7.1s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC06-P: Ubah pilihan Instruktur Pengajar (8.3s)
**Step-by-Step Execution:**
1. ✅ Buka Edit kursus uji (bernilai Wilayah) sebagai Admin
2. ✅ Hapus centang Wilayah, centang Pusat dan Kabupaten
3. ✅ Simpan
4. ✅ Buka Edit lagi

**Performance**: Normal (8.3s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC07-P: Fasilitator menambah kursus dengan Instruktur Pengajar (6.3s)
**Step-by-Step Execution:**
1. ✅ Buka `/fasilitator/courses/create/` sebagai Fasilitator
2. ✅ Isi Judul unik, Moda, Kelompok Jenjang SEMUA
3. ✅ Centang Wilayah
4. ✅ Simpan
5. ✅ Buka Edit kursus itu

**Performance**: Normal (6.3s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC08-P: Fasilitator melihat prefill dan mengubah nilai (6.5s)
**Step-by-Step Execution:**
1. ✅ Buka Edit kursus uji dari TC07-P sebagai Fasilitator
2. ✅ Periksa centang
3. ✅ Tambahkan Kabupaten
4. ✅ Simpan dan buka Edit lagi

**Performance**: Normal (6.5s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC09-N: Tambah kursus tanpa Instruktur Pengajar (3.4s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin
2. ✅ Isi Judul unik, Moda, Kelompok Jenjang SEMUA
3. ✅ Biarkan Instruktur Pengajar kosong
4. ✅ Klik Simpan

**Performance**: Cepat (3.4s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC10-N: Fasilitator menambah kursus tanpa Instruktur Pengajar (3.9s)
**Step-by-Step Execution:**
1. ✅ Buka `/fasilitator/courses/create/` sebagai Fasilitator
2. ✅ Isi field wajib lain
3. ✅ Biarkan Instruktur Pengajar kosong
4. ✅ Simpan

**Performance**: Cepat (3.9s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC11-N: Edit: kosongkan semua pilihan (6.3s)
**Step-by-Step Execution:**
1. ✅ Buka Edit kursus uji (bernilai Pusat) sebagai Admin
2. ✅ Hapus centang Pusat sehingga tidak ada yang tercentang
3. ✅ Simpan
4. ✅ Buka Edit lagi

**Performance**: Normal (6.3s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC12-N: Fasilitator mengosongkan semua pilihan saat Edit (7.7s)
**Step-by-Step Execution:**
1. ✅ Buka Edit kursus uji milik Fasilitator
2. ✅ Hapus semua centang
3. ✅ Simpan
4. ✅ Buka Edit lagi

**Performance**: Normal (7.7s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC13-N: Edit kursus lama tanpa nilai dan tanpa memilih (3.3s)
**Step-by-Step Execution:**
1. ✅ Buka `/moderation/all-courses/05345ed7-07fb-4c1c-a754-90b0c6b7fa88/edit/` sebagai Admin
2. ✅ Pastikan tidak ada opsi tercentang
3. ✅ Klik Simpan tanpa mengubah apa pun

**Performance**: Cepat (3.3s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC14-N: Fasilitator mengedit kursus lama tanpa nilai (3.8s)
**Step-by-Step Execution:**
1. ✅ Buka halaman Edit kursus lama sebagai Fasilitator
2. ✅ Pastikan tidak ada opsi tercentang
3. ✅ Klik Simpan tanpa mengubah apa pun

**Performance**: Cepat (3.8s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC15-N: Lewati validasi frontend: kirim tanpa field Instruktur Pengajar (4.7s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin, isi field wajib
2. ✅ Hapus fieldset Instruktur Pengajar dari DOM lewat `page.evaluate`
3. ✅ Klik Simpan

**Performance**: Cepat (4.7s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC16-N: Nilai checkbox dimanipulasi menjadi nilai tidak dikenal (3.6s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin, isi field wajib
2. ✅ Ubah value Pusat menjadi `semua` dan centang
3. ✅ Klik Simpan

**Performance**: Cepat (3.6s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC17-N: XSS di Judul Kursus ditolak atau di-escape (3.6s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin
2. ✅ Judul = `<script>alert(1)</script>`; field wajib lain valid; centang Pusat
3. ✅ Simpan
4. ✅ Buka daftar Semua Kursus dan halaman Edit kursus itu

**Performance**: Cepat (3.6s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC18-N: Fasilitator membuka halaman Tambah dan Edit milik Admin (1.8s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Fasilitator
2. ✅ Buka `/moderation/all-courses/create/`
3. ✅ Buka `/moderation/all-courses/<id>/edit/`

**Performance**: Cepat (1.8s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC19-N: Instruktur dan Peserta membuka halaman Tambah Kursus (2.2s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Instruktur lalu buka `/moderation/all-courses/create/` dan `/fasilitator/courses/create/`
2. ✅ Ulangi sebagai Peserta

**Performance**: Cepat (2.2s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC20-E: Centang lalu batalkan centang sebelum simpan (5.8s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin, isi field wajib
2. ✅ Centang Wilayah lalu hapus centangnya
3. ✅ Klik Simpan

**Performance**: Normal (5.8s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC21-E: Pilihan tidak hilang saat validasi form gagal (12.4s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin
2. ✅ Kosongkan Judul, pilih Moda dan Kelompok Jenjang, centang Wilayah dan Kabupaten
3. ✅ Klik Simpan

**Performance**: Normal (12.4s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC22-E: Posisi field saat Cakupan Wilayah = Provinsi (6.5s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin
2. ✅ Pilih radio Cakupan Wilayah: Provinsi
3. ✅ Periksa urutan; centang Wilayah dan simpan dengan satu provinsi dipilih
4. ✅ Buka Edit

**Performance**: Normal (6.5s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC23-E: Edit field lain tidak mengubah Instruktur Pengajar (5.8s)
**Step-by-Step Execution:**
1. ✅ Buka Edit kursus uji (bernilai Pusat dan Wilayah) sebagai Admin
2. ✅ Ubah Judul saja
3. ✅ Simpan
4. ✅ Buka Edit lagi

**Performance**: Normal (5.8s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry

### TC24-E: Pilih opsi lewat label dan keyboard (2.8s)
**Step-by-Step Execution:**
1. ✅ Buka form Tambah sebagai Admin
2. ✅ Klik teks label "Wilayah"
3. ✅ Fokus ke "Kabupaten" dengan Tab, tekan Spasi

**Performance**: Cepat (2.8s)
**Reliability**: Stabil — lulus pada run pertama tanpa retry


---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByTestId('admin-course-form-fieldset-instruktur-pengajar')` dan `admin-course-form-checkbox-instruktur-pengajar-{pusat|wilayah|kabupaten}` — fieldset dan checkbox (TC18-N/TC19-N memakai `getByRole('group', { name: /Instruktur Pengajar/ })` untuk memastikan field tidak tampil)
- Fasilitator: `fasilitator-course-form-fieldset-instruktur-pengajar`, `fasilitator-course-form-checkbox-instruktur-pengajar-{pusat|wilayah|kabupaten}` (getByTestId)
- `admin-course-form-input-title` / `fasilitator-course-form-input-title` (getByTestId) — Judul Kursus
- `admin-course-form-btn-submit` / `fasilitator-course-form-btn-submit` (getByTestId) — Simpan
- `admin-course-form-fieldset-cakupan-wilayah`, `admin-course-form-radio-cakupan-provinsi` (getByTestId) — blok dan radio Cakupan Wilayah
- `getByLabel('Moda')`, `getByLabel('Kelompok Jenjang')` — select wajib
- POM baru (URL-mirror): `tests/support/pages/moderation/all-courses/create/`, `moderation/all-courses/[courseId]/edit/`, `fasilitator/courses/create/`, `fasilitator/courses/[courseId]/edit/`; flows di `tests/support/flows/kursus-instruktur-pengajar.flows.ts`

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: default Playwright (Desktop Chrome)
- Expect timeout: 10000ms; test timeout 90000ms untuk TC yang membuat kursus (default 30000ms)
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (24/24)
- **Flakiness**: None detected — 3 run berturut-turut lulus (P1 8/8, penuh 24/24, penuh 24/24 dengan JSON reporter)
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented (`tsc --noEmit` bersih)
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role-based locators dan `data-testid` digunakan
- ✅ Screenshot documentation complete (positive only, 16 file)
- ✅ Descriptive test names dan `test.step()` labels
- ✅ POM URL-mirror (6 file) + flow file murni tanpa `test()`

---

## Recommendations & Findings

### ✅ Strengths
1. Validasi wajib bekerja di sisi server untuk Tambah dan Edit, untuk Admin dan Fasilitator: simpan tanpa pilihan ditolak dengan pesan "Pilih minimal satu instruktur pengajar." dan nilai lama tidak berubah.
2. Server menolak request tanpa field dan nilai di luar `pusat`/`wilayah`/`kabupaten` tanpa error 500 (TC15-N, TC16-N).
3. Hak akses konsisten: Fasilitator, Instruktur, Peserta mendapat 403 di URL yang bukan miliknya (TC18-N, TC19-N).
4. Kursus lama tanpa nilai ditolak saat disimpan tanpa memilih, sesuai KEP-011 (TC13-N, TC14-N).

### 🔍 Observations
1. **Selisih tiket vs staging (KEP-010, bukan bug)**: tiket menulis multiple select dengan Instruktur Nasional/Provinsi/Kabupaten-Kota; staging memakai 3 checkbox Pusat/Wilayah/Kabupaten.
2. Field Judul Kursus menolak karakter di luar huruf, angka, spasi, dan tanda baca umum (mis. `#`, `<`, `>`). Payload XSS di TC17-N ditolak oleh aturan ini, bukan tersimpan lalu di-escape.
3. Pesan sukses simpan berupa toast singkat, jadi sukses diverifikasi lewat redirect ke daftar dan baris kursus.
4. Teks bantuan field menyebut "tab Asesmen pada monitoring" — perilaku itu di luar cakupan tiket 00163I (tiket 00163N).
5. Data uji tertinggal: aplikasi tidak punya fitur hapus kursus, sehingga kursus berawalan "QA Test Kursus" (setiap run penuh membuat sekitar sepuluh) dan beberapa kursus "QA Probe" dari penelusuran awal tetap ada di staging. Pembersihan menjadi tanggung jawab DBA.

### 💡 Potential Improvements
1. Tambahkan fitur hapus/arsip kursus (atau endpoint pembersihan data uji) agar test yang membuat kursus dapat membersihkan diri.
2. Pertimbangkan atribut `aria-required` pada fieldset Instruktur Pengajar agar kewajiban terbaca pembaca layar (saat ini hanya tanda `*` dan teks bantuan).
3. Selaraskan label tiket dengan staging (Pusat/Wilayah/Kabupaten) agar tidak membingungkan penguji berikutnya.

---

## Conclusion

Field Instruktur Pengajar pada halaman Tambah dan Edit Kursus berfungsi sesuai keputusan KEP-010 dan KEP-011 untuk role Admin dan Fasilitator: tampil tepat di bawah Cakupan Wilayah, mendukung pilihan ganda, tersimpan dan ter-prefill saat Edit, wajib diisi di sisi server, serta tidak mengubah nilai saat field lain diedit. Seluruh 24 test case lulus tanpa retry.

### Key Results:
✅ 24/24 test case Pass (Positive 8, Negative 11, Edge Case 5)
✅ Seluruh 8 test case P1 Pass
✅ Tidak ada bug baru; selisih tiket vs staging sudah diputuskan (KEP-010)

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket 00163I dengan label staging (KEP-010)
- **Performance**: ✅ Setiap TC selesai di bawah 13 detik
- **User Experience**: ✅ Pesan validasi jelas; klik label dan keyboard berfungsi

**Overall Status**: Siap rilis untuk cakupan tiket 00163I. Catatan: data uji kursus tidak dapat dibersihkan lewat UI.

---

**Test File Location**: `tests/e2e/0007-kursus-instruktur-pengajar-test.spec.ts`
**Test Report Generated**: 2026-12-15 16:55
**QA Engineer**: Rakib
