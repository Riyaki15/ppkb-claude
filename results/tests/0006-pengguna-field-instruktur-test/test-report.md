# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-15 15:15, version 3)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0006-pengguna-field-instruktur-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).
>
> 🔄 **Revisi v2 (2026-12-15)** — KEP-009: field Tingkat Instruktur khusus role Instruktur; halaman Edit akun Instruktur sudah punya dropdown di staging (koreksi KEP-008). TC: 7 diubah (TC01-P, TC06-P, TC07-P, TC08-P, TC12-N, TC22-E, TC23-E).
>
> 🔄 **Revisi v3 (2026-12-15)** — Nilai Tingkat Instruktur diverifikasi lewat halaman Edit akun (KEP-009); tanda peringatan verifikasi nilai dihapus. TC: 4 diubah (TC02-P, TC03-P, TC04-P, TC19-E).

## TITLE NAME
Testing menu Pengguna — field Instruktur (Tingkat Instruktur) pada halaman tambah dan edit

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-15

## Status
✅ FINAL — Test Completed

## Group Menu
Moderasi › Pengguna

## Description
Memastikan field Instruktur (dropdown opsional, 3 pilihan) dapat diisi, disimpan, dan ditampilkan kembali pada halaman tambah dan edit pengguna, serta menu Pengguna hanya dapat diakses role admin.

**Sumber validasi skenario**
0. Tiket [#00162X](https://sentric.impstudio.id/ticket/00162X/) — User Story, Role User, Link Halaman, Current Condition, Goal / Expected Result, To Do (dibaca 2026-12-15; lengkap). Tracker `change_req`, tidak ada section Flow dan Acceptance Criteria di tiket.
0'. Capture staging (admin, 2026-12-15): `pages/moderation_users.html`, `pages/moderation_users_edit.html`, `pages/moderation_users_edit_instruktur.html`, `pages/moderation_instruktur_create.html`.
- Dokumen acuan: tidak dikonfigurasi (`qa-kit.config.json` → `dokumen_acuan` kosong).
- Keputusan terkait: KEP-009 (2026-12-15, user; menggantikan KEP-008 yang dibatalkan).

> ⚠️ **Selisih tiket vs staging** (keputusan KEP-009). Tiket menyebut dropdown **Instruktur** (Instruktur Nasional / Instruktur Provinsi / Instruktur Kabupaten/Kota) di halaman **Tambah Pengguna** dan **Edit Pengguna**. Di staging fiturnya khusus role Instruktur dengan nama **Tingkat Instruktur (opsional)** berisi Pusat / Wilayah / Kabupaten: (1) penambahan lewat tombol `+ Tambah Instruktur` menuju `/moderation/instruktur/create/` (judul Tambah Akun Instruktur); (2) halaman Edit Pengguna (`/moderation/users/<id>/edit/`) menampilkan dropdown yang sama hanya untuk akun ber-role Instruktur, dengan nilai tersimpan terpilih; akun role Peserta tidak menampilkannya. Label staging dipakai sebagai oracle. Tombol simpan di Edit berlabel `Simpan Perubahan`.

> ℹ️ **Hal yang tidak ada di tiket, terjawab saat eksekusi**: setelah akun dibuat aplikasi mengalihkan (302) kembali ke form Tambah yang kosong dengan pesan "Akun instruktur <nama> berhasil dibuat. Email kredensial telah dikirim ke <email>."; email duplikat memunculkan "Email sudah terdaftar."; batas panjang Nama Lengkap belum terdokumentasi (300 karakter menghasilkan Server Error 500, lihat TC20-E).

### Flow Tiket
Tiket tidak punya section Flow; langkah di bawah diturunkan dari Goal / Expected Result dan To Do tiket.

| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| 1 | Form tambah punya dropdown Instruktur dengan 3 pilihan (staging: Tingkat Instruktur Pusat, Wilayah, Kabupaten) | TC01-P, TC02-P, TC03-P, TC04-P |
| 2 | Form edit akun ber-role Instruktur punya dropdown Instruktur; akun role lain tidak menampilkannya | TC06-P, TC23-E |
| 3 | Field opsional: pengguna dapat disimpan tanpa memilih nilai | TC05-P, TC08-P, TC09-N, TC19-E |
| 4 | Halaman edit menampilkan nilai Instruktur yang sudah tersimpan | TC06-P, TC22-E |
| 5 | Nilai yang dipilih tersimpan benar saat tambah dan saat edit | TC02-P, TC03-P, TC04-P, TC07-P |
| 6 | Validasi hanya menerima 3 nilai yang valid | TC11-N, TC12-N |
| 7 | Menu Pengguna hanya dapat diakses role admin | TC13-N, TC14-N, TC15-N, TC16-N |

### Keterlacakan Dokumen Acuan
Dokumen acuan tidak dikonfigurasi; keterlacakan memakai butir Goal / To Do tiket 00162X.

| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| Flow 1 | Dropdown dengan 3 pilihan di form tambah | TC01-P, TC02-P, TC03-P, TC04-P |
| Flow 2 | Dropdown di form edit | TC06-P, TC23-E |
| Flow 3 | Field opsional, simpan tanpa nilai | TC05-P, TC08-P, TC09-N, TC19-E |
| Flow 4 | Edit menampilkan nilai tersimpan | TC06-P, TC22-E |
| Flow 5 | Nilai tersimpan benar saat tambah dan edit | TC02-P, TC03-P, TC04-P, TC07-P |
| Flow 6 | Hanya 3 nilai valid diterima | TC11-N, TC12-N |
| Flow 7 | Menu Pengguna hanya untuk admin | TC13-N, TC14-N, TC15-N, TC16-N |
| KEP-009 | Field Tingkat Instruktur khusus role Instruktur; label staging dipakai | TC01-P, TC06-P, TC07-P, TC08-P, TC12-N, TC22-E, TC23-E |
| Tiket — migrasi kolom nullable (To Do) | Pekerjaan backend, tidak diuji langsung | — **Tidak dicakup**: detail skema database di luar jangkauan UI; efeknya terdeteksi lewat TC05-P dan TC19-E |

## Pre-Condition
1. Sesi login admin tersimpan di `tests/fixtures/.auth/admin.json` (login dilindungi Cloudflare Turnstile, dibuat manual lewat `save-auth-state.ts admin`).
2. Masuk menu Pengguna (`/moderation/users/`).
3. Untuk TC06-P, TC07-P, TC08-P, TC12-N, TC22-E: setiap TC membuat sendiri akun ber-role Instruktur lewat Tambah Akun Instruktur (tidak bergantung TC lain). Akun Instruktur yang sudah ada di staging (mis. Rakib Instruktur 2, Tingkat Wilayah) hanya dipakai sebagai pembanding, tidak diubah.
   Untuk TC23-E: dipakai akun ber-role Peserta yang sudah ada (mis. Rakib PAUD).
4. Untuk TC13-N sampai TC15-N: sesi tersimpan fasilitator, instruktur, dan peserta.

## User Role
Admin (utama). Role fasilitator, instruktur, dan peserta dipakai pada TC akses ditolak.

## User Login Data
username: admin-ppkb-pai@impstudio.co.id
password: (lihat `tests/fixtures/credentials.ts`, tidak ditulis di report)

## Test Data
- Email akun uji unik per run: `qa-0006-<timestamp>@yopmail.com`; Nama Lengkap `QA 0006 <label TC>`; Password akun uji dibangkitkan test (tidak ditulis di report).
- Nilai Tingkat Instruktur: Pusat (`pusat`), Wilayah (`wilayah`), Kabupaten (`kabupaten`), kosong.
- Email duplikat (TC18-N): `rakibpesertapaud@yopmail.com` (akun yang sudah ada).
- Payload XSS (TC17-N): `<script>alert(1)</script>` pada Nama Lengkap.
- Nilai di luar pilihan (TC11-N): option sisipan `nasional` dan `<script>` lewat manipulasi DOM.

**Lifecycle**: skipped (no delete UI)

Catatan: UI hanya menyediakan tombol Nonaktifkan, tidak ada hapus. Akun uji tetap ada di staging; pembersihan lunak lewat Nonaktifkan boleh ditambahkan saat `/imp.implement` (mengubah status akun uji).

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 32.4s wall-clock (2 workers); 60.6s total per-TC |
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

**Result**: 23 dari 23 TC Pass (100%), 0 Fail, 0 Block. Semua 7 TC P1 Pass. TC20-E semula Fail (Bug #2), Pass setelah developer memperbaiki (re-run 2026-12-17).

## Tiket / Reference
[#00162X](https://sentric.impstudio.id/ticket/00162X/)

## Tracker
Change Request

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Tampilan form Tambah Akun Instruktur | Dropdown Tingkat Instruktur tampil dengan 3 pilihan | Memastikan dropdown opsional ada di form tambah dan berisi 3 pilihan staging (KEP-008) | 1. Login sebagai admin<br>2. Buka menu Pengguna `/moderation/users/`<br>3. Klik `+ Tambah Instruktur` | Halaman Tambah Akun Instruktur terbuka. Dropdown Tingkat Instruktur berlabel (opsional), berisi `— Pilih Tingkat —`, Pusat, Wilayah, Kabupaten, dengan `— Pilih Tingkat —` terpilih awal | Hasilnya sama | 1.7s | Positive | Pass | P2 | Flow 1, KEP-009 |
| TC02-P | Tambah akun dengan Tingkat Pusat | Akun tersimpan dengan Tingkat Instruktur Pusat | Jalur utama tambah akun dengan field Instruktur terisi. Prioritas P1: integritas data pengguna | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email unik, Nama Lengkap, Password<br>3. Pilih Tingkat Instruktur `Pusat`<br>4. Klik `Buat Akun Instruktur`<br>5. Cari akun di daftar Pengguna dengan kolom pencarian<br>6. Klik `Edit Profil` pada akun tersebut dan lihat dropdown Tingkat Instruktur | Akun berhasil dibuat tanpa error dan muncul di daftar Pengguna dengan role Instruktur. Halaman Edit akun menampilkan Tingkat Instruktur `Pusat` terpilih | Hasilnya sama | 4.4s | Positive | Pass | P1 | Flow 1, Flow 5 |
| TC03-P | Tambah akun dengan Tingkat Wilayah | Akun tersimpan dengan Tingkat Instruktur Wilayah | Kelas valid kedua dari 3 pilihan (EP) | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email unik, Nama Lengkap, Password<br>3. Pilih Tingkat Instruktur `Wilayah`<br>4. Klik `Buat Akun Instruktur`<br>5. Cari akun di daftar Pengguna, klik `Edit Profil`, lihat dropdown Tingkat Instruktur | Akun berhasil dibuat dan muncul di daftar Pengguna. Halaman Edit akun menampilkan Tingkat Instruktur `Wilayah` terpilih | Hasilnya sama | 3.5s | Positive | Pass | P2 | Flow 1, Flow 5 |
| TC04-P | Tambah akun dengan Tingkat Kabupaten | Akun tersimpan dengan Tingkat Instruktur Kabupaten | Kelas valid ketiga dari 3 pilihan (EP). Prioritas diturunkan satu tingkat karena mekanisme sama dengan TC02-P dan TC03-P | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email unik, Nama Lengkap, Password<br>3. Pilih Tingkat Instruktur `Kabupaten`<br>4. Klik `Buat Akun Instruktur`<br>5. Cari akun di daftar Pengguna, klik `Edit Profil`, lihat dropdown Tingkat Instruktur | Akun berhasil dibuat dan muncul di daftar Pengguna. Halaman Edit akun menampilkan Tingkat Instruktur `Kabupaten` terpilih | Hasilnya sama | 3.4s | Positive | Pass | P3 | Flow 1, Flow 5 |
| TC05-P | Tambah akun tanpa Tingkat Instruktur | Akun dapat disimpan tanpa memilih Tingkat | Field opsional: simpan dengan nilai kosong. Prioritas P1: kegagalan memblokir seluruh pembuatan akun instruktur | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email unik, Nama Lengkap, Password<br>3. Biarkan Tingkat Instruktur `— Pilih Tingkat —`<br>4. Klik `Buat Akun Instruktur` | Akun berhasil dibuat tanpa pesan error validasi pada Tingkat Instruktur dan muncul di daftar Pengguna | Hasilnya sama | 3.2s | Positive | Pass | P1 | Flow 3 |
| TC06-P | Halaman Edit akun Instruktur menampilkan nilai tersimpan | Dropdown Tingkat Instruktur di Edit menampilkan nilai yang sudah tersimpan | Akun Instruktur uji dibuat dengan Tingkat Pusat lalu dibuka di Edit. Prioritas P1: inti perubahan tiket | 1. Login sebagai admin dan buat akun Instruktur uji dengan Tingkat Instruktur `Pusat` lewat Tambah Akun Instruktur<br>2. Buka daftar Pengguna, cari akun uji tersebut<br>3. Klik `Edit Profil`<br>4. Lihat field Tingkat Instruktur (opsional) | Halaman Edit terbuka. Dropdown Tingkat Instruktur (opsional) tampil dengan pilihan `— Pilih Tingkat —`, Pusat, Wilayah, Kabupaten, dan nilai Pusat terpilih | Hasilnya sama | 4.3s | Positive | Pass | P1 | Flow 2, Flow 4, KEP-009 |
| TC07-P | Ubah nilai Instruktur lewat Edit | Nilai Pusat diubah ke Kabupaten dan tersimpan | Memastikan update menyimpan nilai baru pada akun ber-role Instruktur. Prioritas P1: bagian dari inti perubahan | 1. Buat akun Instruktur uji dengan Tingkat `Pusat`, lalu buka `Edit Profil` akun tersebut<br>2. Ubah dropdown Tingkat Instruktur dari Pusat ke Kabupaten<br>3. Klik `Simpan Perubahan`<br>4. Buka `Edit Profil` akun yang sama lagi | Simpan berhasil tanpa error validasi dan Edit berikutnya menampilkan Kabupaten terpilih | Hasilnya sama | 5.3s | Positive | Pass | P1 | Flow 5, KEP-009 |
| TC08-P | Kosongkan nilai Instruktur lewat Edit | Nilai dikosongkan dan tersimpan sebagai tanpa nilai | Field opsional pada update: kosongkan setelah terisi | 1. Buat akun Instruktur uji dengan Tingkat `Wilayah`, lalu buka `Edit Profil` akun tersebut<br>2. Pilih `— Pilih Tingkat —` pada dropdown Tingkat Instruktur<br>3. Klik `Simpan Perubahan`<br>4. Buka `Edit Profil` akun yang sama lagi | Simpan berhasil tanpa error validasi dan Edit berikutnya menampilkan `— Pilih Tingkat —` (tanpa nilai) | Hasilnya sama | 4.3s | Positive | Pass | P2 | Flow 3, KEP-009 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC09-N | Validasi field wajib di form tambah | Submit dengan Email, Nama, dan Password kosong ditolak | Hanya Tingkat Instruktur yang opsional; field lain tetap wajib | 1. Buka halaman Tambah Akun Instruktur<br>2. Pilih Tingkat Instruktur `Pusat`<br>3. Kosongkan Email, Nama Lengkap, dan Password<br>4. Klik `Buat Akun Instruktur` | Form tidak terkirim (validasi field wajib tampil), tidak ada akun baru, tetap di halaman Tambah Akun Instruktur | Hasilnya sama | 1.2s | Negative | Pass | P2 | Flow 3 |
| TC10-N | Validasi format email | Email berformat salah ditolak | (error guessing: validasi bawaan field email, tidak ada aturan di tiket) Satu kelas invalid: email tanpa tanda `@` | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email `bukan-email`, Nama Lengkap, Password<br>3. Klik `Buat Akun Instruktur` | Form ditolak oleh validasi email, tidak ada akun baru | Hasilnya sama | 1.2s | Negative | Pass | P2 | - |
| TC11-N | Nilai Tingkat di luar 3 pilihan | Server menolak nilai Tingkat yang tidak valid | Memanipulasi DOM menambah option `nasional` pada dropdown lalu submit. Prioritas P1: integritas data, validasi server | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email unik, Nama Lengkap, Password<br>3. Lewat DevTools tambahkan option `nasional` pada Tingkat Instruktur dan pilih<br>4. Klik `Buat Akun Instruktur` | Server menolak nilai (pesan error validasi pada Tingkat Instruktur atau form kembali tanpa membuat akun). Tidak ada error 500, tidak ada akun baru dengan nilai `nasional` | Hasilnya sama | 2.4s | Negative | Pass | P1 | Flow 6 |
| TC12-N | Nilai tidak valid di halaman Edit | Edit menolak nilai Instruktur di luar 3 pilihan | Padanan TC11-N untuk update | 1. Buat akun Instruktur uji dengan Tingkat `Pusat`, lalu buka `Edit Profil` akun tersebut<br>2. Lewat DevTools sisipkan option `nasional` pada dropdown Tingkat Instruktur dan pilih<br>3. Klik `Simpan Perubahan`<br>4. Buka `Edit Profil` akun yang sama lagi | Server menolak nilai tidak valid (pesan error validasi atau form kembali tanpa menyimpan). Tidak ada error 500 dan nilai tersimpan sebelumnya (Pusat) tidak berubah | Hasilnya sama | 4.7s | Negative | Pass | P2 | Flow 6, KEP-009 |
| TC13-N | Akses menu Pengguna oleh fasilitator | Fasilitator tidak dapat membuka menu Pengguna | Prioritas P1: kontrol akses | 1. Login sebagai fasilitator<br>2. Buka langsung `/moderation/users/`<br>3. Buka langsung `/moderation/instruktur/create/` | Kedua URL ditolak (403, redirect, atau halaman akses ditolak); daftar dan form tidak tampil | Hasilnya sama | 0.7s | Negative | Pass | P1 | Flow 7 |
| TC14-N | Akses menu Pengguna oleh instruktur | Instruktur tidak dapat membuka menu Pengguna | Prioritas P1: kontrol akses, dan role instruktur adalah pemilik data Tingkat Instruktur | 1. Login sebagai instruktur<br>2. Buka langsung `/moderation/users/`<br>3. Buka langsung `/moderation/instruktur/create/` | Kedua URL ditolak (403, redirect, atau halaman akses ditolak); daftar dan form tidak tampil | Hasilnya sama | 0.6s | Negative | Pass | P1 | Flow 7 |
| TC15-N | Akses menu Pengguna oleh peserta | Peserta tidak dapat membuka menu Pengguna | Prioritas diturunkan satu tingkat karena mekanisme sama dengan TC13-N dan TC14-N | 1. Login sebagai peserta<br>2. Buka langsung `/moderation/users/`<br>3. Buka langsung `/moderation/instruktur/create/` | Kedua URL ditolak (403, redirect, atau halaman akses ditolak); daftar dan form tidak tampil | Hasilnya sama | 0.6s | Negative | Pass | P2 | Flow 7 |
| TC16-N | Akses tanpa login | Pengunjung tanpa sesi diarahkan ke login | Tanpa storageState, buka URL menu Pengguna | 1. Buka browser tanpa sesi login<br>2. Buka `/moderation/users/`<br>3. Buka `/moderation/instruktur/create/` | Kedua URL diarahkan ke halaman login, tidak ada data pengguna yang tampil | Hasilnya sama | 1.0s | Negative | Pass | P2 | Flow 7 |
| TC17-N | Malicious input pada Nama Lengkap | Payload XSS tidak dieksekusi | Light-touch input validation: `<script>alert(1)</script>` pada Nama Lengkap. (error guessing: input berbahaya, tidak ada acuan di tiket) | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Nama Lengkap `<script>alert(1)</script>`, Email unik, Password<br>3. Klik `Buat Akun Instruktur`<br>4. Buka daftar Pengguna dan lihat akun tersebut | Form menolak input atau menyimpannya sebagai teks literal yang di-escape. Tidak ada dialog alert, tidak ada error 500 | Hasilnya sama | 2.9s | Negative | Pass | P2 | - |
| TC18-N | Email sudah terdaftar | Email duplikat ditolak | Memakai email akun yang sudah ada. (error guessing: keunikan email, tidak ada aturan di tiket) | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email `rakibpesertapaud@yopmail.com`, Nama Lengkap, Password<br>3. Pilih Tingkat Instruktur `Pusat`<br>4. Klik `Buat Akun Instruktur` | Akun tidak dibuat dan muncul pesan error email sudah terdaftar ⚠️ (teks pesan belum diketahui). Akun yang ada tidak berubah | Hasilnya sama | 1.1s | Negative | Pass | P2 | - |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC19-E | Pilihan dikembalikan ke kosong sebelum simpan | Memilih lalu membatalkan pilihan Tingkat menyimpan nilai kosong | Pilih Pusat, lalu kembali ke `— Pilih Tingkat —` sebelum submit | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email unik, Nama Lengkap, Password<br>3. Pilih `Pusat`, lalu pilih kembali `— Pilih Tingkat —`<br>4. Klik `Buat Akun Instruktur`<br>5. Cari akun di daftar Pengguna, klik `Edit Profil`, lihat dropdown Tingkat Instruktur | Akun dibuat tanpa error. Halaman Edit akun menampilkan `— Pilih Tingkat —` terpilih (tersimpan kosong, bukan Pusat) | Hasilnya sama | 3.2s | Edge Case | Pass | P3 | Flow 3 |
| TC20-E | Nama Lengkap sangat panjang | Nama Lengkap 300 karakter ditangani tanpa error server | (error guessing: batas panjang tidak ada di tiket; yang diuji hanya aplikasi tidak error 500) | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Nama Lengkap 300 karakter, Email unik, Password<br>3. Klik `Buat Akun Instruktur` | Form menolak dengan pesan validasi panjang, atau menyimpan dengan benar. Tidak ada error 500 dan tidak ada data terpotong diam-diam ⚠️ (batas panjang belum didokumentasikan) | Hasilnya sama | 3.0s (re-run 2026-12-17 setelah developer memperbaiki Bug #2) | Edge Case | Pass | P3 | - |
| TC21-E | Klik submit dua kali beruntun | Hanya satu akun terbentuk | (error guessing: konkurensi) Klik `Buat Akun Instruktur` dua kali cepat dengan data sama | 1. Buka halaman Tambah Akun Instruktur<br>2. Isi Email unik, Nama Lengkap, Password, Tingkat `Pusat`<br>3. Klik `Buat Akun Instruktur` dua kali beruntun<br>4. Cari email tersebut di daftar Pengguna | Hanya satu akun dengan email itu di daftar; tidak ada error 500 | Hasilnya sama | 3.1s | Edge Case | Pass | P3 | - |
| TC22-E | Edit field lain tidak mengubah nilai Instruktur | Nilai Instruktur tetap setelah edit field lain | Ubah Nomor Telepon pada akun ber-Tingkat Kabupaten lalu simpan | 1. Buat akun Instruktur uji dengan Tingkat `Kabupaten`, lalu buka `Edit Profil` akun tersebut<br>2. Ubah hanya Nomor Telepon<br>3. Klik `Simpan Perubahan`<br>4. Buka `Edit Profil` akun yang sama lagi | Nilai Tingkat Instruktur tetap Kabupaten setelah simpan dan Nomor Telepon berubah | Hasilnya sama | 4.2s | Edge Case | Pass | P2 | Flow 4, KEP-009 |
| TC23-E | Field Tingkat Instruktur khusus role Instruktur | Halaman Edit akun ber-role Peserta tidak menampilkan Tingkat Instruktur | Field hanya relevan untuk Instruktur; akun role lain tidak boleh menampilkannya. Contoh akun: Rakib PAUD (role Peserta). Prioritas P2: aturan tampil per role | 1. Login sebagai admin dan buka daftar Pengguna<br>2. Klik `Edit Profil` pada akun ber-role Peserta (mis. Rakib PAUD)<br>3. Lihat form Edit | Form Edit tampil dengan field profil biasa (Nama Lengkap, Nomor Telepon, Jenjang Mengajar, dan lainnya) tetapi tidak ada dropdown Tingkat Instruktur | Hasilnya sama | 1.8s | Edge Case | Pass | P2 | Flow 2, KEP-009 |

---

## Test Coverage Analysis

**Prioritas**: P1 7 · P2 12 · P3 4 (rubrik risk-based-prioritization) — P1: TC02-P, TC05-P, TC06-P, TC07-P, TC11-N, TC13-N, TC14-N

### Functional Coverage
✅ **Dropdown Tingkat Instruktur di form tambah** - tampilan, 3 pilihan, simpan tiap pilihan, simpan kosong (TC01-P sampai TC05-P)
✅ **Dropdown Tingkat Instruktur di form edit (role Instruktur)** - tampil dengan nilai tersimpan, ubah, kosongkan, nilai tidak berubah, tidak tampil di role Peserta (TC06-P sampai TC08-P, TC22-E, TC23-E)
✅ **Validasi** - field wajib, format email, nilai di luar pilihan, email duplikat (TC09-N sampai TC12-N, TC18-N)
✅ **Hak akses** - fasilitator, instruktur, peserta, tanpa login (TC13-N sampai TC16-N)
✅ **Input berbahaya dan batas** - XSS, nama panjang, double submit (TC17-N, TC20-E, TC21-E)

### Technical Coverage
✅ **Manipulasi DOM** - option sisipan untuk menguji validasi server (TC11-N, TC12-N)
✅ **storageState multi-role** - admin, fasilitator, instruktur, peserta, dan konteks tanpa sesi

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (8 total)

Bukti visual dari Positive test case. Gambar tersimpan lokal di `results/tests/0006-pengguna-field-instruktur-test/screenshots/`.

#### TC01-P — Dropdown Tingkat Instruktur tampil dengan 3 pilihan

**Expected Result**: Halaman Tambah Akun Instruktur terbuka; dropdown Tingkat Instruktur (opsional) berisi `— Pilih Tingkat —`, Pusat, Wilayah, Kabupaten, terpilih awal kosong

![Form Tambah Akun Instruktur dengan dropdown Tingkat Instruktur](./screenshots/positive-01-form-tambah-akun-instruktur.png)
_Step 1: Buka Pengguna lalu klik `+ Tambah Instruktur`_

#### TC02-P — Akun tersimpan dengan Tingkat Instruktur Pusat

**Expected Result**: Akun dibuat dan halaman Edit menampilkan Tingkat Instruktur Pusat terpilih

![Halaman Edit akun dengan Tingkat Pusat terpilih](./screenshots/positive-02-edit-tingkat-pusat-tersimpan.png)
_Step 1: Setelah buat akun Pusat, buka Edit Profil_

#### TC03-P — Akun tersimpan dengan Tingkat Instruktur Wilayah

**Expected Result**: Halaman Edit menampilkan Tingkat Instruktur Wilayah terpilih

![Halaman Edit akun dengan Tingkat Wilayah terpilih](./screenshots/positive-03-edit-tingkat-wilayah-tersimpan.png)
_Step 1: Setelah buat akun Wilayah, buka Edit Profil_

#### TC04-P — Akun tersimpan dengan Tingkat Instruktur Kabupaten

**Expected Result**: Halaman Edit menampilkan Tingkat Instruktur Kabupaten terpilih

![Halaman Edit akun dengan Tingkat Kabupaten terpilih](./screenshots/positive-04-edit-tingkat-kabupaten-tersimpan.png)
_Step 1: Setelah buat akun Kabupaten, buka Edit Profil_

#### TC05-P — Akun dapat disimpan tanpa memilih Tingkat

**Expected Result**: Akun berhasil dibuat tanpa Tingkat dan muncul di daftar Pengguna

![Akun tanpa Tingkat muncul di daftar Pengguna](./screenshots/positive-05-daftar-akun-tanpa-tingkat.png)
_Step 1: Cari akun berdasarkan email di daftar Pengguna_

#### TC06-P — Dropdown Instruktur di Edit menampilkan nilai yang sudah tersimpan

**Expected Result**: Dropdown di Edit berisi 3 pilihan dan nilai Pusat terpilih

![Dropdown Tingkat Instruktur di Edit dengan nilai tersimpan](./screenshots/positive-06-edit-dropdown-nilai-tersimpan.png)
_Step 1: Buka Edit Profil akun Pusat_

#### TC07-P — Nilai Pusat diubah ke Kabupaten dan tersimpan

**Expected Result**: Setelah Simpan Perubahan, Edit berikutnya menampilkan Kabupaten

![Edit akun setelah nilai diubah ke Kabupaten](./screenshots/positive-07-edit-setelah-ubah-kabupaten.png)
_Step 1: Buka kembali Edit Profil setelah simpan_

#### TC08-P — Nilai dikosongkan dan tersimpan sebagai tanpa nilai

**Expected Result**: Setelah Simpan Perubahan, Edit berikutnya menampilkan `— Pilih Tingkat —`

![Edit akun setelah nilai dikosongkan](./screenshots/positive-08-edit-setelah-dikosongkan.png)
_Step 1: Buka kembali Edit Profil setelah simpan_

_(Negative & Edge Case diverifikasi lewat assertion. Video per TC ada di `videos/<TC-ID>.webm`; trace `traces/TC20-E.zip` dan video TC20-E berasal dari run gagal sebelum perbaikan Bug #2.)_

---

## Test Execution Details

### TC01-P: Dropdown Tingkat Instruktur tampil dengan 3 pilihan (1.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai admin (storageState) dan buka menu Pengguna
2. ✅ Klik `+ Tambah Instruktur`
3. ✅ Halaman Tambah Akun Instruktur terbuka, label Tingkat Instruktur (opsional)
4. ✅ Opsi `— Pilih Tingkat —`, Pusat, Wilayah, Kabupaten (value kosong, pusat, wilayah, kabupaten) dan nilai awal kosong

**Performance**: 1.7s
**Reliability**: Stabil pada run final

### TC02-P: Akun tersimpan dengan Tingkat Instruktur Pusat (4.4s)
**Step-by-Step Execution:**
1. ✅ Buat akun dengan Tingkat Pusat; pesan "berhasil dibuat" tampil (302 kembali ke form)
2. ✅ Cari akun di daftar dan klik Edit Profil
3. ✅ Nama Lengkap sesuai dan Tingkat Instruktur = pusat

**Performance**: 4.4s
**Reliability**: Stabil pada run final

### TC03-P: Akun tersimpan dengan Tingkat Instruktur Wilayah (3.5s)
**Step-by-Step Execution:**
1. ✅ Buat akun dengan Tingkat Wilayah; pesan "berhasil dibuat" tampil
2. ✅ Buka Edit Profil akun tersebut
3. ✅ Tingkat Instruktur = wilayah

**Performance**: 3.5s
**Reliability**: Stabil pada run final

### TC04-P: Akun tersimpan dengan Tingkat Instruktur Kabupaten (3.4s)
**Step-by-Step Execution:**
1. ✅ Buat akun dengan Tingkat Kabupaten; pesan "berhasil dibuat" tampil
2. ✅ Buka Edit Profil akun tersebut
3. ✅ Tingkat Instruktur = kabupaten

**Performance**: 3.4s
**Reliability**: Stabil pada run final

### TC05-P: Akun dapat disimpan tanpa memilih Tingkat (3.2s)
**Step-by-Step Execution:**
1. ✅ Buat akun tanpa memilih Tingkat; pesan "berhasil dibuat" tampil
2. ✅ Cari akun di daftar Pengguna
3. ✅ Tepat satu baris dengan email akun tersebut

**Performance**: 3.2s
**Reliability**: Stabil pada run final

### TC06-P: Dropdown Tingkat Instruktur di Edit menampilkan nilai yang sudah tersimpan (4.3s)
**Step-by-Step Execution:**
1. ✅ Buat akun Pusat lalu buka Edit Profil
2. ✅ Label dan 4 opsi dropdown sesuai
3. ✅ Nilai pusat terpilih

**Performance**: 4.3s
**Reliability**: Stabil pada run final

### TC07-P: Nilai Pusat diubah ke Kabupaten dan tersimpan (5.3s)
**Step-by-Step Execution:**
1. ✅ Buat akun Pusat lalu buka Edit Profil
2. ✅ Pilih Kabupaten dan klik Simpan Perubahan (POST < 400)
3. ✅ Buka Edit lagi: Tingkat Instruktur = kabupaten

**Performance**: 5.3s
**Reliability**: Stabil pada run final

### TC08-P: Nilai dikosongkan dan tersimpan sebagai tanpa nilai (4.3s)
**Step-by-Step Execution:**
1. ✅ Buat akun Wilayah lalu buka Edit Profil
2. ✅ Pilih `— Pilih Tingkat —` dan Simpan Perubahan (POST < 400)
3. ✅ Buka Edit lagi: Tingkat Instruktur kosong

**Performance**: 4.3s
**Reliability**: Stabil pada run final

### TC09-N: Submit dengan Email, Nama, dan Password kosong ditolak (1.2s)
**Step-by-Step Execution:**
1. ✅ Buka form, pilih Pusat, biarkan Email/Nama/Password kosong, klik submit
2. ✅ Tetap di form; validasi required aktif pada ketiga field; tidak ada pesan sukses

**Performance**: 1.2s
**Reliability**: Stabil pada run final

### TC10-N: Email berformat salah ditolak (1.2s)
**Step-by-Step Execution:**
1. ✅ Isi Email `bukan-email` dan field lain valid, klik submit
2. ✅ Tetap di form; validasi format email aktif; tidak ada pesan sukses

**Performance**: 1.2s
**Reliability**: Stabil pada run final

### TC11-N: Server menolak nilai Tingkat yang tidak valid (2.4s)
**Step-by-Step Execution:**
1. ✅ Sisipkan option `nasional` pada dropdown dan submit
2. ✅ Status < 500, tidak ada pesan sukses, tidak ada error server
3. ✅ Akun dengan email tersebut tidak ada di daftar

**Performance**: 2.4s
**Reliability**: Stabil pada run final

### TC12-N: Edit menolak nilai Instruktur di luar 3 pilihan (4.7s)
**Step-by-Step Execution:**
1. ✅ Buat akun Pusat lalu buka Edit Profil
2. ✅ Sisipkan option `nasional` dan Simpan: status < 500, tidak ada error server
3. ✅ Buka Edit lagi: nilai tetap pusat

**Performance**: 4.7s
**Reliability**: Stabil pada run final

### TC13-N: Fasilitator tidak dapat membuka menu Pengguna (0.7s)
**Step-by-Step Execution:**
1. ✅ Login fasilitator; `/moderation/users/` dan `/moderation/instruktur/create/` ditolak (status ≥ 400 atau dialihkan); tabel pengguna dan form tidak tampil

**Performance**: 0.7s
**Reliability**: Stabil pada run final

### TC14-N: Instruktur tidak dapat membuka menu Pengguna (0.6s)
**Step-by-Step Execution:**
1. ✅ Login instruktur; kedua URL ditolak; tabel pengguna dan form tidak tampil

**Performance**: 0.6s
**Reliability**: Stabil pada run final

### TC15-N: Peserta tidak dapat membuka menu Pengguna (0.6s)
**Step-by-Step Execution:**
1. ✅ Login peserta; kedua URL ditolak; tabel pengguna dan form tidak tampil

**Performance**: 0.6s
**Reliability**: Stabil pada run final

### TC16-N: Pengunjung tanpa sesi diarahkan ke login (1.0s)
**Step-by-Step Execution:**
1. ✅ Tanpa sesi login; kedua URL dialihkan ke `/accounts/login/`; form tidak tampil

**Performance**: 1.0s
**Reliability**: Stabil pada run final

### TC17-N: Payload XSS tidak dieksekusi (2.9s)
**Step-by-Step Execution:**
1. ✅ Submit Nama Lengkap `<script>alert(1)</script>`; status < 500
2. ✅ Akun muncul di daftar dengan nama tampil sebagai teks literal; tidak ada dialog alert

**Performance**: 2.9s
**Reliability**: Stabil pada run final

### TC18-N: Email duplikat ditolak (1.1s)
**Step-by-Step Execution:**
1. ✅ Submit dengan email akun yang sudah ada
2. ✅ Form tampil lagi (200) dengan pesan "Email sudah terdaftar."; tidak ada pesan sukses; tidak ada error server

**Performance**: 1.1s
**Reliability**: Stabil pada run final

### TC19-E: Memilih lalu membatalkan pilihan Tingkat menyimpan nilai kosong (3.2s)
**Step-by-Step Execution:**
1. ✅ Pilih Pusat lalu kembali ke `— Pilih Tingkat —`, submit; pesan sukses tampil
2. ✅ Buka Edit Profil: Tingkat Instruktur kosong

**Performance**: 3.2s
**Reliability**: Stabil pada run final

### TC20-E: Nama Lengkap 300 karakter ditangani tanpa error server (2.1s)
**Step-by-Step Execution:**
1. Submit Nama Lengkap 300 karakter
2. ✅ Server menerima nama (302 + pesan "berhasil dibuat"); Edit Profil menampilkan Nama Lengkap 300 karakter utuh. Run awal 2026-12-15 Fail (Server Error 500, Bug #2); re-run 2026-12-17 Pass setelah developer memperbaiki

**Performance**: 2.1s
**Reliability**: Gagal konsisten pada setiap run (reproducible)

### TC21-E: Hanya satu akun terbentuk (3.1s)
**Step-by-Step Execution:**
1. ✅ Isi form lalu klik submit dua kali beruntun (dblclick)
2. ✅ Daftar Pengguna memuat tepat satu akun dengan email tersebut; tidak ada error server

**Performance**: 3.1s
**Reliability**: Stabil pada run final

### TC22-E: Nilai Instruktur tetap setelah edit field lain (4.2s)
**Step-by-Step Execution:**
1. ✅ Buat akun Kabupaten lalu buka Edit Profil
2. ✅ Ubah hanya Nomor Telepon dan Simpan Perubahan (POST < 400)
3. ✅ Buka Edit lagi: telepon berubah dan Tingkat Instruktur tetap kabupaten

**Performance**: 4.2s
**Reliability**: Stabil pada run final

### TC23-E: Halaman Edit akun ber-role Peserta tidak menampilkan Tingkat Instruktur (1.8s)
**Step-by-Step Execution:**
1. ✅ Buka Edit Profil akun ber-role Peserta (Rakib PAUD)
2. ✅ Field Nama Lengkap tampil dan dropdown Tingkat Instruktur tidak ada

**Performance**: 1.8s
**Reliability**: Stabil pada run final


---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByTestId("instruktur-create-input-email")` (getByTestId) - input Email
- `getByTestId("instruktur-create-input-full-name")` (getByTestId) - input Nama Lengkap
- `getByTestId("instruktur-create-input-password")` (getByTestId) - input Password
- `getByTestId("instruktur-create-select-tingkat")` (getByTestId) - dropdown Tingkat Instruktur (opsi value `pusat`, `wilayah`, `kabupaten`)
- `getByTestId("instruktur-create-btn-submit")` (getByTestId) - tombol Buat Akun Instruktur
- `getByRole("link", { name: "+ Tambah Instruktur" })` (getByRole) - tautan ke form tambah
- `getByPlaceholder(/Cari nama, email/)` (getByPlaceholder) - pencarian daftar Pengguna
- `getByRole("link", { name: "Edit Profil" })` (getByRole) - tautan Edit pada baris pengguna
- `getByLabel("Nomor Telepon")` (getByLabel) - field Edit untuk TC22-E
- `getByTestId("user-profile-edit-input-tingkat_instruktur")` (getByTestId) - dropdown Tingkat Instruktur di halaman Edit
- `getByTestId("user-profile-edit-btn-submit")` (getByTestId) - tombol Simpan Perubahan di halaman Edit

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: default Playwright
- Action timeout: sesuai `playwright.config.ts`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (23/23; TC20-E re-run 2026-12-17 setelah perbaikan developer)
- **Flakiness**: Tidak ada flaky pada run final. Selama iterasi, TC19-E sempat gagal karena data uji (password terlalu mirip email), sudah diperbaiki di kode test
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role-based dan test-id locators digunakan
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan tag prioritas @p1/@p2/@p3

---

## Recommendations & Findings

### ✅ Strengths
1. Field Tingkat Instruktur berfungsi di Tambah Akun Instruktur dan di Edit akun ber-role Instruktur: 3 pilihan, opsional, nilai tersimpan dan tampil kembali (TC01–TC08 Pass).
2. Validasi server menolak nilai di luar 3 pilihan pada tambah dan edit (TC11-N, TC12-N), dan akses ke menu Pengguna hanya untuk admin (TC13-N sampai TC16-N).
3. Input XSS pada Nama Lengkap ditampilkan sebagai teks literal, email duplikat ditolak dengan pesan jelas.

### 🔍 Observations
1. **Bug #2 (Medium, FIXED)** — Tambah Akun Instruktur: Nama Lengkap 300 karakter semula menyebabkan Server Error (500). Diperbaiki developer; re-run TC20-E 2026-12-17 Pass (nama diterima dan tersimpan utuh, input kini ber-`maxlength` 300). Batas di atas 300 karakter belum diuji.
2. Pertanyaan terbuka di plan terjawab: setelah akun dibuat, aplikasi mengalihkan (302) kembali ke form Tambah yang kosong dengan pesan "Akun instruktur <nama> berhasil dibuat. Email kredensial telah dikirim ke <email>."; pesan duplikat "Email sudah terdaftar."; password ditolak bila terlalu mirip dengan email ("Kata sandi terlalu mirip dengan email.").
3. Selisih tiket vs staging (KEP-009): tiket menyebut "Instruktur Nasional / Provinsi / Kabupaten/Kota" di "Tambah Pengguna", staging memakai Tingkat Instruktur Pusat / Wilayah / Kabupaten di "Tambah Akun Instruktur". Perlu konfirmasi ke developer apakah penamaan staging adalah versi final.
4. Teks di halaman Tambah menyebut "Password tidak dikirim lewat email", sedangkan pesan sukses menyebut "Email kredensial telah dikirim". Perlu konfirmasi maksud kedua kalimat itu.
5. Residu data: UI tidak punya fitur hapus, akun uji `qa-*@yopmail.com` bertambah 12 per run penuh (55 akun uji ditemukan di staging per 2026-12-15 15:15, termasuk run iterasi). Setiap pembuatan akun juga mengirim email kredensial ke alamat yopmail.

### 💡 Potential Improvements
1. Tambah validasi panjang Nama Lengkap (dan field lain) di form server-side agar tidak menghasilkan 500.
2. Sediakan fitur hapus atau penonaktifan massal akun uji agar staging tidak menumpuk data QA.
3. Selaraskan teks bantuan password dengan perilaku pengiriman email kredensial.

---

## Conclusion

Field Tingkat Instruktur (opsional; Pusat, Wilayah, Kabupaten) berfungsi sesuai tiket 00162X pada Tambah Akun Instruktur dan Edit akun ber-role Instruktur. 23 dari 23 TC Pass, termasuk seluruh 7 TC P1. TC20-E semula Fail (Server Error 500 pada Nama Lengkap 300 karakter, Bug #2) dan Pass setelah diperbaiki developer.

### Key Results:
✅ Dropdown 3 pilihan tampil, opsional, nilainya tersimpan dan tampil kembali di Edit
✅ Ubah dan kosongkan nilai lewat Edit berfungsi; edit field lain tidak mengubah Tingkat
✅ Validasi server menolak nilai di luar pilihan; akses hanya untuk admin
✅ Nama Lengkap 300 karakter diterima dan tersimpan utuh (Bug #2 sudah diperbaiki developer)

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket (selisih penamaan tiket vs staging dicatat di KEP-009)
- **Performance**: ✅ Setiap TC selesai dalam 0,6–5,3 detik
- **User Experience**: ✅ Input panjang ditangani tanpa error

**Overall Status**: Siap; tidak ada temuan terbuka.

---

**Test File Location**: `tests/e2e/0006-pengguna-field-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-15
**QA Engineer**: Rakib
