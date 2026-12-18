# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-18 15:20, version 2)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0014-paket-soal-instruktur-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).
>
> 🔄 **Revisi v2 (2026-12-18)** — Permintaan tester 2026-12-18: flow Kelola Soal belum teruji (TC11-P hanya memeriksa form Tambah Soal terbuka). Tambah TC tambah, edit, hapus, ubah urutan soal, Pengaturan Paket, Import Excel, Salin dari paket lain, validasi, dan akses langsung BE untuk endpoint Kelola Soal. TC: 10 ditambah (TC33-P, TC34-P, TC35-P, TC36-P, TC37-P, TC38-P, TC39-P, TC40-N, TC41-N, TC42-N). Seluruh TC baru sudah dijalankan dan lulus.

## TITLE NAME
Testing menu Paket Soal pada role Instruktur (Nasional, Provinsi, Kabupaten/Kota)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-18

## Status
✅ FINAL — Test Completed

## Group Menu
Instruktur → Paket Soal (`/instruktur/paket-soal/`); pembanding: Admin → Data Master → Paket Soal (`/moderation/paket-soal/`)

## Description
Memastikan menu Paket Soal untuk role Instruktur memakai ulang fitur Paket Soal Admin: daftar difilter menurut jenjang akun, instruktur dapat membuat paket dan mengubah paket miliknya sendiri, kolom Pembuat menampilkan "Admin" atau "Instruktur (nama)", paket milik Admin atau instruktur lain hanya bisa dilihat dan dipakai, serta pembatasan hak akses berlaku di FE dan BE. Paket master Admin tidak berubah akibat aktivitas instruktur.

**Sumber validasi skenario**
0. Tiket [#00166M](https://sentric.impstudio.id/ticket/00166M/) — Role User, User Stories, Goal, Fields, Flow, Constraint, To Do, Acceptance Criteria (dibaca 2026-12-18; terpotong di deskripsi MCP pada bagian "Untuk paket soal …", dilengkapi salinan `docs/tiket/00166M.md` yang ditempel user dari web pada 2026-12-18; salinan diverifikasi manual dan tidak dibandingkan lewat `tiket-salin.js --banding` karena format tempelan berbeda dari deskripsi MCP)
1. Eksplorasi staging (read-only, 2026-12-18): HTML tersimpan di `pages/moderation_paket-soal_admin.html`, `pages/instruktur_paket-soal_i1.html`, `pages/instruktur_paket-soal_i2.html`, `pages/instruktur_paket-soal_i5.html`, `pages/instruktur_paket-soal_tkpaud.html`, `pages/moderation_paket-soal_fasilitator.html`
2. Dokumen acuan `docs/` (prototipe, probis, dokumen upload, data uji): tidak dikonfigurasi di `qa-kit.config.json`, dilewati. Registri keputusan: tidak ada keputusan untuk test 0014.

> ⚠️ **Selisih tiket vs staging** (dicatat, bukan bug; fitur sudah ter-deploy di staging, URL `/instruktur/paket-soal/`, bukan `/lms/moderation/paket-soal/` seperti di tiket):
> 1. Staging sudah punya tombol **Duplikat** pada setiap paket (tiket: salin bersifat opsional). Aksi ini dicakup TC12-P dan TC32-E.
> 2. Pada paket milik Admin, instruktur hanya melihat tautan **Lihat Soal**, **Preview**, dan **Duplikat** (tanpa Edit, Hapus, atau saklar Publikasi; kolom Publikasi berupa teks).
> 3. Form Tambah Paket instruktur tidak memiliki pilihan jenjang; jenjang tampil tetap, mis. "SD (DASMEN)", dengan catatan "Jenjang paket soal otomatis mengikuti jenjang pada profil akun instruktur Anda".
> 4. Hak akses ditentukan jenjang akun saja; Tingkat Instruktur (Nasional/Provinsi/Kabupaten) tidak mengubah daftar (sesuai tiket, yang hanya menyebut jenjang).
> 5. Instruktur tanpa jenjang pada profil (akun I-5) melihat pesan "Jenjang mengajar belum diatur pada profil Anda…", daftar kosong, dan tombol Tambah Paket tidak ada. Tiket tidak mengatur kasus ini; user memutuskan 2026-12-18 untuk mengikuti perilaku staging, sehingga TC18-N memakai perilaku ini sebagai oracle.
> 6. Jumlah paket per jenjang berubah-ubah (data staging), sehingga TC memeriksa **himpunan jenjang** semua baris di semua halaman, bukan angka tetap.
> 7. Belum ada paket buatan instruktur di staging saat plan disusun; semua TC yang butuh paket instruktur membuatnya sendiri (Pre-Condition) dan membersihkannya di akhir.
> 8. Aksi pada paket **milik sendiri** (Edit, Hapus, Kelola Soal, saklar Publikasi) belum bisa diamati sebelum ada paket instruktur; Expected TC09-P dan TC11-P ⚠️ diverifikasi saat `/imp.implement` dan diselaraskan bila selisih.

### Flow Tiket
| # | Langkah Flow | Dicakup oleh |
|---|---|---|
| Flow 1 | Instruktur login dan membuka menu Paket Soal | TC01-P |
| Flow 2 | Sistem menampilkan paket sesuai jenjang akun (buatan Admin, instruktur lain, dan sendiri pada jenjang yang sama) | TC02-P, TC03-P, TC04-P, TC05-P, TC08-P, TC17-N, TC18-N, TC26-N, TC27-E, TC28-E, TC29-E |
| Flow 3 | Setiap baris daftar menampilkan sumber/pembuat paket soal | TC02-P, TC07-P, TC08-P, TC13-P |
| Flow 4 | Instruktur membuat paket soal baru; sistem menyimpan jenjang, identitas pembuat, dan role pembuat | TC07-P, TC20-N, TC21-N, TC22-N, TC23-N, TC24-N, TC25-N, TC30-E, TC31-E |
| Flow 5 | Instruktur mengubah paket miliknya sendiri; aksi ubah hanya aktif untuk paket milik sendiri | TC09-P, TC11-P, TC16-N, TC33-P, TC34-P, TC35-P, TC36-P, TC37-P, TC38-P, TC39-P, TC40-N, TC42-N |
| Flow 6 | Paket Admin atau instruktur lain hanya bisa dilihat dan digunakan; ubah tidak tersedia di FE dan ditolak di BE | TC10-P, TC14-N, TC15-N, TC16-N, TC41-N |
| Flow 7 | Salinan paket milik orang lain menjadi milik sendiri (opsional) | TC12-P, TC32-E, TC39-P |

### AC Tiket
| # | Kriteria | Dicakup oleh |
|---|---|---|
| AC-1 | Menu Paket Soal tersedia di seluruh role Instruktur sesuai kewenangannya | TC01-P |
| AC-2 | Tampilan dan fungsi dasar sama dengan fitur Paket Soal Admin | TC06-P, TC11-P, TC33-P, TC34-P, TC35-P, TC36-P, TC37-P, TC38-P, TC39-P, TC40-N, TC42-N |
| AC-3 | Instruktur hanya melihat paket sesuai jenjangnya (Admin, instruktur lain, diri sendiri); jenjang lain tidak tampil | TC02-P, TC03-P, TC04-P, TC05-P, TC08-P, TC17-N, TC26-N, TC27-E, TC28-E, TC29-E |
| AC-4 | Instruktur dapat membuat paket soal baru | TC07-P |
| AC-5 | Instruktur dapat mengubah paket soal miliknya sendiri | TC09-P, TC33-P, TC34-P, TC35-P, TC36-P, TC37-P, TC38-P |
| AC-6 | Instruktur tidak dapat mengubah paket Admin atau instruktur lain, lewat FE maupun request langsung ke BE | TC10-P, TC14-N, TC15-N, TC16-N, TC41-N |
| AC-7 | Sistem mencatat identitas dan role pembuat paket soal | TC07-P, TC13-P, TC20-N |
| AC-8 | Daftar menampilkan sumber/pembuat: "Admin" atau "Instruktur (nama pembuat)" | TC02-P, TC07-P, TC08-P |
| AC-9 | Pembatasan hak akses diterapkan di FE dan BE | TC14-N, TC15-N, TC16-N, TC17-N, TC18-N, TC19-N, TC20-N, TC41-N |
| AC-10 | Paket Admin tetap menjadi master dan tidak berubah akibat aktivitas instruktur | TC12-P, TC14-N, TC15-N, TC39-P, TC41-N |

### Keterlacakan Dokumen Acuan
| Acuan | Aturan / langkah (ringkas) | Dicakup oleh |
|-------|-----------------------------|--------------|
| Constraint tiket 1 | Reuse fitur Paket Soal Admin, bukan fitur terpisah | TC06-P, TC11-P |
| Constraint tiket 2 | Filter jenjang mengikuti profil akun; jenjang lain tidak tampil | TC02-P, TC03-P, TC04-P, TC17-N, TC26-N, TC27-E, TC28-E |
| Constraint tiket 3 | Paket buatan instruktur hanya berlaku pada jenjangnya | TC08-P, TC27-E |
| Constraint tiket 4 | Instruktur tidak boleh mengubah paket Admin atau instruktur lain | TC10-P, TC14-N, TC15-N, TC16-N |
| Constraint tiket 5 | Pembatasan akses di FE dan BE, bukan hanya menyembunyikan tombol | TC14-N, TC15-N, TC16-N, TC19-N, TC20-N |
| Constraint tiket 6 | Paket Admin tetap master | TC12-P, TC14-N, TC15-N |
| Constraint tiket 7 | Salin paket opsional | TC12-P, TC32-E |
| To Do tiket 11 | Uji tiap role instruktur dan tiap jenjang, termasuk akses langsung API ke paket orang lain | TC01-P, TC05-P, TC14-N, TC15-N, TC16-N, TC29-E — **Tidak dicakup penuh**: jenjang SMK belum punya akun instruktur (G-01) |

## Pre-Condition
1. Staging dapat diakses; sesi login tersimpan di `tests/fixtures/.auth/<role>.json` (Turnstile, dibuat manual lewat `save-auth-state.ts`).
2. Akun instruktur per tingkat dan jenjang tersedia (lihat User Role). Instruktur I-5 tanpa jenjang pada profil.
3. Paket Admin dengan jenjang berbeda tersedia di staging (PAUD, DASMEN, SD, SMP, DIKSUS) sebagai data master; paket Admin tidak boleh diubah oleh test.
4. Paket buatan instruktur **belum ada** di staging; TC yang membutuhkannya membuat paket sendiri lewat UI instruktur I-1 (nama `QA Test Paket <RUN_ID>`) dan menghapusnya di akhir.
5. Akun Instruktur SMA (I-7, `rakibinstrukturnasionalsma@yopmail.com`) sudah dibuat user pada 2026-12-18; sesi login belum tersimpan — jalankan `pnpm exec tsx tests/support/helpers/save-auth-state.ts instruktur_i7` (Turnstile, manual) sebelum `/imp.implement`. Jenjang SMK belum punya akun (G-01): TC29-E hanya mencakup SMA, SMK dicatat belum teruji.

## User Role
Instruktur Nasional, Instruktur Provinsi, Instruktur Kabupaten/Kota (dengan jenjang berbeda); pembanding Admin; akses ditolak untuk Fasilitator, Peserta, dan Instruktur tanpa jenjang.

| Kode | Role (credentials.ts) | Tingkat | Jenjang |
|---|---|---|---|
| I-1 | instruktur_i1 | Nasional | SD |
| I-2 | instruktur_i2 | Provinsi | SD |
| I-3 | instruktur_i3 | Kabupaten | SD |
| I-4 | instruktur_i4 | Nasional | SMP |
| I-5 | instruktur_i5 | tanpa Tingkat, jenjang belum diatur | - |
| I-6 | instruktur | Nasional | TK-PAUD |
| I-7 | instruktur_i7 | Nasional (⚠️ dari nama akun; diverifikasi saat implement) | SMA |
| A | admin | - | - |

## User Login Data
Login memakai `storageState` per role (Turnstile membuat login form tidak bisa otomatis).
username/password: lihat `tests/fixtures/credentials.ts` (gitignored) — role `admin`, `instruktur`, `instruktur_i1` … `instruktur_i5`, `instruktur_i7`, `fasilitator`, `peserta`.

## Test Data
- Paket buatan test: nama `QA Test Paket <RUN_ID>`, kode `QA-<RUN_ID>` (helper `uniqueName`, `uniqueId`), peruntukan Kuis materi, kompetensi Pedagogik target 1.
- Paket master Admin dibaca sebagai pembanding (id diambil dari daftar saat run, tidak ditulis keras).
- Kelola Soal: tiap paket QA dibuat I-1 dengan kompetensi Pedagogik target 1 (paket bersama TC33-36/39/41/42, paket terpisah untuk TC37 yang mencentang Profesional, serta paket kosong terpisah untuk TC38 dan TC40 karena total Bobot paket wajib 100%). Berkas Excel dibuat di memori lewat exceljs (sheet "Soal", kolom No, Pertanyaan, A-E, Kunci, Kompetensi, Bobot, Pembahasan), tidak disimpan di repo. Sumber Salin dari paket lain = paket tersedia dengan jumlah soal paling sedikit.
- Payload XSS: `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`; string panjang 300 karakter.

**Lifecycle**: afterAll (delete via UI) — paket QA dan salinan Duplikat dilacak di `specCtx` lalu dihapus di `afterAll` lewat endpoint hapus yang sama dengan tombol Hapus (`/instruktur/hx/paket/paket-soal/<id>/delete/`), ditambah sapuan paket sisa berawalan `QA Test Paket` milik I-1, I-2, dan I-3. Paket master Admin tidak pernah diubah atau dihapus

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 2m 37s (156.8s, 42 TC, 1 worker) |
| **Total Test Cases** | 42 (20 Positive, 16 Negative, 6 Edge Case) |
| **Browser** | Chromium Desktop Chrome 1280×720 |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-18 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 42 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **42** |

**Result**: 42 dari 42 TC lulus (100%), termasuk seluruh 12 TC P1; tidak ada Fail maupun Block

## Tiket / Reference
[#00166M](https://sentric.impstudio.id/ticket/00166M/)

## Tracker
Feature

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Navigasi | Menu Paket Soal tersedia di semua tingkat Instruktur | Menu muncul dan halaman terbuka untuk Instruktur Nasional, Provinsi, dan Kabupaten. Prioritas P1: aturan akses | 1. Login sebagai I-1 (Nasional), buka beranda Instruktur<br>2. Cari menu Paket Soal di navigasi lalu klik<br>3. Ulangi untuk I-2 (Provinsi) dan I-3 (Kabupaten) | Navigasi menampilkan menu Paket Soal untuk ketiga akun; halaman `/instruktur/paket-soal/` terbuka (200) dengan judul "Paket Soal" dan label "Instruktur · Jenjang SD" | Hasilnya sama | 5.7s | Positive | Pass | P1 | Flow 1, AC-1 |
| TC02-P | Daftar sesuai jenjang | Daftar paket I-1 hanya jenjang SD dan DASMEN | Semua baris di semua halaman bertuliskan jenjang SD atau DASMEN; kolom Pembuat terisi | 1. Login sebagai I-1<br>2. Buka Paket Soal<br>3. Telusuri semua halaman daftar (paginasi 10 baris), kumpulkan kolom Jenjang dan Pembuat<br>4. Bandingkan jumlah kartu Paket dengan jumlah baris | Himpunan Jenjang ⊆ {SD, DASMEN}; tidak ada PAUD, SMP, SMA, SMK, atau DIKSUS; tiap baris punya Pembuat ("Admin" atau "Instruktur (nama)"); jumlah baris sama dengan kartu Paket | Hasilnya sama | 3.0s | Positive | Pass | P1 | Flow 2, Flow 3, AC-3, AC-8 |
| TC03-P | Daftar sesuai jenjang | Daftar paket I-6 (TK-PAUD) hanya jenjang PAUD | Instruktur TK-PAUD hanya melihat paket PAUD | 1. Login sebagai I-6<br>2. Buka Paket Soal<br>3. Telusuri semua halaman | Header "Instruktur · Jenjang TK-PAUD"; semua baris berjenjang PAUD; tidak ada baris SD, DASMEN, SMP, atau DIKSUS | Hasilnya sama | 3.0s | Positive | Pass | P2 | Flow 2, AC-3 |
| TC04-P | Daftar sesuai jenjang | Daftar paket I-4 (SMP) hanya jenjang SMP dan DASMEN | Instruktur SMP tidak melihat paket khusus SD | 1. Login sebagai I-4<br>2. Buka Paket Soal<br>3. Telusuri semua halaman | Header "Instruktur · Jenjang SMP"; Jenjang ⊆ {SMP, DASMEN}; tidak ada paket berjenjang SD (mis. "Kisi kisi Soal Dasmen SD A" tidak tampil) | Hasilnya sama | 1.8s | Positive | Pass | P2 | Flow 2, AC-3 |
| TC05-P | Daftar sesuai jenjang | Provinsi dan Kabupaten dengan jenjang SD melihat himpunan sama dengan Nasional | Tingkat tidak mengubah daftar, hanya jenjang | 1. Login sebagai I-1, catat daftar nama paket semua halaman<br>2. Login sebagai I-2, catat daftar<br>3. Login sebagai I-3, catat daftar<br>4. Bandingkan | Ketiga daftar berisi himpunan paket yang sama (paket buatan instruktur yang ada di jenjang SD ikut muncul di ketiganya) | Hasilnya sama | 6.3s | Positive | Pass | P2 | Flow 2, AC-3 |
| TC06-P | Reuse fitur Admin | Tampilan dan fungsi dasar sama dengan Paket Soal Admin | Kartu ringkasan, tab peruntukan, filter, dan kolom tabel sama dengan Admin (tanpa filter Jenjang) | 1. Login sebagai I-1, buka Paket Soal<br>2. Periksa kartu Paket, Siap dipakai, Draf, Dipakai<br>3. Periksa tab Semua, AKG, Pre-test, Post-test, Kuis materi<br>4. Cari kata kunci nama paket, filter Status dan Publikasi, klik tab Kuis materi<br>5. Periksa kolom tabel dan bandingkan dengan halaman Admin | Kartu dan tab ada dengan angka konsisten; pencarian dan filter mempersempit baris dan semua baris tetap jenjang SD/DASMEN; kolom: Paket, Peruntukan, Jenjang, Pembuat, Soal, Status, Publikasi, Aksi; filter Jenjang yang ada di Admin tidak ada pada Instruktur | Hasilnya sama | 5.7s | Positive | Pass | P2 | AC-2 |
| TC07-P | Buat paket baru | Instruktur I-1 membuat paket soal baru | Jenjang otomatis, pembuat dan role pembuat tercatat otomatis | 1. Login sebagai I-1, buka Paket Soal<br>2. Klik Tambah Paket<br>3. Periksa bagian "Berlaku untuk jenjang"<br>4. Isi Nama paket unik, Kode unik, Peruntukan Kuis materi, centang Pedagogik dengan target 1<br>5. Klik Simpan<br>6. Kembali ke daftar, cari nama paket | Modal menampilkan jenjang "SD (DASMEN)" tanpa pilihan lain dan catatan jenjang mengikuti profil; setelah Simpan paket tersimpan (status Draf, publikasi Tidak aktif) dan arahan ke Kelola Soal; baris baru berkolom Jenjang SD dan Pembuat "Instruktur (<nama I-1>)" | Hasilnya sama | 3.6s | Positive | Pass | P1 | Flow 3, Flow 4, AC-4, AC-7, AC-8 |
| TC08-P | Paket instruktur lain | Paket buatan I-1 tampil di instruktur lain jenjang SD | Paket buatan instruktur terlihat oleh instruktur lain di jenjang yang sama dengan label pembuat | 1. Pre-Condition: paket QA buatan I-1 dari TC07-P<br>2. Login sebagai I-2, buka Paket Soal, cari nama paket<br>3. Login sebagai I-3, ulangi | Baris paket tampil di I-2 dan I-3 dengan Pembuat "Instruktur (<nama I-1>)"; pada baris itu hanya Lihat Soal, Preview, dan Duplikat (tanpa Edit atau Hapus) | Hasilnya sama | 2.6s | Positive | Pass | P2 | Flow 2, Flow 3, AC-3, AC-8 |
| TC09-P | Ubah paket sendiri | Instruktur I-1 mengubah paket miliknya | Aksi ubah aktif untuk paket milik sendiri dan perubahan tersimpan | 1. Pre-Condition: paket QA milik I-1<br>2. Login sebagai I-1, cari paket QA di daftar<br>3. Klik Edit pada baris paket<br>4. Ubah Nama paket menjadi nama baru unik<br>5. Klik Simpan<br>6. Muat ulang daftar | ⚠️ Tombol Edit ada hanya pada paket milik I-1; setelah Simpan nama baru tampil di daftar dan detail; Pembuat tetap "Instruktur (<nama I-1>)" dan jenjang tidak berubah. Bentuk aksi (Edit di daftar atau Pengaturan Paket di detail) diverifikasi saat implement | Hasilnya sama | 2.5s | Positive | Pass | P1 | Flow 5, AC-5 |
| TC10-P | Paket Admin baca-saja | Paket Admin hanya dapat dilihat dan dipakai | Aksi pada baris dan detail paket Admin dibatasi | 1. Login sebagai I-1, buka Paket Soal<br>2. Periksa Aksi pada baris berPembuat "Admin"<br>3. Buka detail paket Admin (klik nama paket)<br>4. Bandingkan dengan baris yang sama di Admin | Baris paket Admin hanya Lihat Soal, Preview, Duplikat; tidak ada Edit, Hapus, atau saklar Publikasi (publikasi berupa teks); detail berlabel "Lihat Soal (baca-saja)" tanpa Pengaturan Paket, Import Excel, Salin dari paket lain, atau Tambah Soal | Hasilnya sama | 8.5s | Positive | Pass | P1 | Flow 6, AC-6 |
| TC11-P | Kelola paket sendiri | Instruktur mengelola soal pada paket miliknya | Fitur kelola soal di paket milik sendiri sama dengan Admin | 1. Pre-Condition: paket QA milik I-1<br>2. Login sebagai I-1, buka detail paket QA<br>3. Periksa aksi di detail<br>4. Klik Tambah Soal dan periksa form | ⚠️ Detail paket milik sendiri berlabel "Kelola Soal" dengan Tambah Soal (dan Pengaturan Paket); form soal sama dengan Admin. Belum teramati di staging — diselaraskan saat implement | Hasilnya sama | 3.2s | Positive | Pass | P2 | Flow 5, AC-2 |
| TC12-P | Salin paket Admin | Duplikat paket Admin menjadi milik instruktur, master tidak berubah | Mekanisme salin opsional sudah ada di staging | 1. Login sebagai I-1, pilih paket Admin P (catat nama, kode, jumlah soal, Pembuat)<br>2. Klik Duplikat pada baris P<br>3. Cari salinan di daftar<br>4. Login sebagai Admin, buka paket P di Paket Soal | Salinan muncul dengan Pembuat "Instruktur (<nama I-1>)" dan jenjang I-1; paket P di Admin tidak berubah (nama, kode, jumlah soal, Pembuat "Admin", status, publikasi sama dengan sebelum Duplikat) | Hasilnya sama | 7.5s | Positive | Pass | P2 | Flow 7, AC-10 |
| TC13-P | Sisi Admin | Admin melihat paket instruktur dengan pembuat yang benar | Pencatatan identitas pembuat konsisten di sisi Admin | 1. Pre-Condition: paket QA milik I-1<br>2. Login sebagai Admin, buka Data Master → Paket Soal<br>3. Cari nama paket QA | Baris tampil dengan Pembuat "Instruktur (<nama I-1>)" dan jenjang sesuai I-1; paket Admin lain tetap berPembuat "Admin" | Hasilnya sama | 5.7s | Positive | Pass | P2 | Flow 3, AC-7 |
| TC33-P | Kelola Soal | Tambah soal pilihan ganda pada paket milik sendiri | Instruktur menambah soal ke paket miliknya lewat form Tambah Soal (CKEditor, pilihan A-D, kunci, bobot). Prioritas P1: jalur utama kelola paket | 1. Login sebagai I-1, buka detail paket QA milik I-1 (Kelola Soal)<br>2. Klik + Tambah Soal<br>3. Pilih Kompetensi Pedagogik, isi pertanyaan, isi pilihan A sampai D, tandai kunci B, isi Bobot<br>4. Klik Simpan | Soal tersimpan dan tampil sebagai nomor 1 di daftar soal paket dengan kompetensi Pedagogik, pilihan A sampai D, dan Bobot nilai yang diisi; tab Semua bertambah 1; Pembuat paket tidak berubah | Hasilnya sama | 5.6s | Positive | Pass | P1 | Flow 5, AC-2, AC-5 |
| TC34-P | Kelola Soal | Edit soal pada paket milik sendiri | Instruktur mengubah teks pertanyaan dan kunci jawaban soal yang sudah ada | 1. Pre-Condition: paket QA milik I-1 berisi minimal satu soal<br>2. Buka detail paket, klik Edit pada soal nomor 1<br>3. Ubah teks pertanyaan dan pindahkan kunci ke pilihan lain<br>4. Klik Simpan | Form Edit Soal terbuka berisi data soal; setelah Simpan teks pertanyaan baru tampil di daftar, nomor urut dan jumlah soal tidak berubah, dan kunci jawaban baru tersimpan (terlihat saat Edit dibuka lagi) | Hasilnya sama | 4.5s | Positive | Pass | P2 | Flow 5, AC-2, AC-5 |
| TC35-P | Kelola Soal | Hapus soal pada paket milik sendiri | Hapus soal dengan modal konfirmasi; Batal tidak menghapus | 1. Pre-Condition: paket QA milik I-1 berisi minimal dua soal<br>2. Klik Hapus pada soal nomor 1 lalu klik Batal pada modal Hapus soal?<br>3. Klik Hapus lagi lalu konfirmasi Hapus | Modal berisi "Hapus soal?" dan nomor soal; Batal membiarkan jumlah soal tetap; Hapus menghilangkan soal tersebut, tab Semua berkurang 1, dan soal yang tersisa dinomori ulang mulai dari 1 | Hasilnya sama | 5.2s | Positive | Pass | P2 | Flow 5, AC-2, AC-5 |
| TC36-P | Kelola Soal | Ubah urutan soal dengan tombol panah | Tombol ↓ dan ↑ menukar posisi soal | 1. Pre-Condition: paket QA milik I-1 berisi minimal dua soal (soal X nomor 1, soal Y nomor 2)<br>2. Klik ↓ pada soal nomor 1<br>3. Muat ulang halaman<br>4. Klik ↑ pada soal nomor 2 | Setelah ↓ soal Y menjadi nomor 1 dan soal X nomor 2, urutan bertahan setelah muat ulang; setelah ↑ urutan kembali X lalu Y | Hasilnya sama | 4.8s | Positive | Pass | P2 | Flow 5, AC-2, AC-5 |
| TC37-P | Kelola Soal | Pengaturan Paket: ubah nama dan target kompetensi | Modal Pengaturan Paket di halaman detail mengubah isian paket dan target jumlah soal per kompetensi | 1. Pre-Condition: paket QA milik I-1<br>2. Buka detail paket, klik Pengaturan Paket<br>3. Ubah Nama paket dan centang kompetensi Profesional dengan target 1<br>4. Klik Simpan lalu buka Pengaturan Paket lagi | Perubahan tersimpan: nama baru tampil di detail dan daftar, Pengaturan Paket menampilkan Profesional tercentang dengan target 1; Pembuat dan jenjang paket tidak berubah | Hasilnya sama | 4.6s | Positive | Pass | P2 | Flow 5, AC-2, AC-5 |
| TC38-P | Kelola Soal | Import soal dari Excel | Unduh template, unggah berkas .xlsx berisi baris valid, tinjau ringkasan, lalu impor dengan mode Tambahkan ke soal yang ada | 1. Pre-Condition: paket QA milik I-1<br>2. Buka detail paket, klik Import Excel, klik Unduh template .xlsx<br>3. Unggah berkas .xlsx berisi 2 baris soal valid (kompetensi Pedagogik) lalu klik Baca Berkas<br>4. Pilih Tambahkan ke soal yang ada lalu klik Import | Template terunduh sebagai .xlsx berkolom No, Pertanyaan, A, B, C, D, E, Kunci, Kompetensi, Bobot, Pembahasan; ringkasan menyebut 2 baris siap di-import dan 0 ditolak; setelah Import muncul pesan 2 soal di-import dan kedua soal tampil di daftar | Hasilnya sama | 5.3s | Positive | Pass | P2 | Flow 5, AC-2, AC-5 |
| TC39-P | Kelola Soal | Salin soal dari paket lain | Pilih paket sumber lalu salin seluruh butir soalnya ke paket sendiri; paket sumber tidak berubah | 1. Pre-Condition: paket QA milik I-1 dan satu paket sumber yang tampil di daftar I-1<br>2. Klik Salin dari paket lain, pilih paket sumber, klik Salin soalnya<br>3. Bandingkan daftar soal paket QA dan paket sumber | Pesan menyebut jumlah butir soal yang disalin dari paket sumber; jumlah soal paket QA bertambah sebanyak butir sumber; paket sumber (soal, status, publikasi, pembuat) tidak berubah | Hasilnya sama | 6s | Positive | Pass | P2 | Flow 5, Flow 7, AC-2, AC-10 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC14-N | Akses langsung BE | Ubah paket Admin lewat request langsung ditolak | Pembatasan di BE, bukan sekadar tombol disembunyikan | 1. Login sebagai I-1, ambil id paket Admin jenjang SD/DASMEN dari daftar<br>2. GET `/instruktur/paket-soal/<id>/edit/` memakai sesi I-1<br>3. POST ubah nama ke `/instruktur/paket-soal/<id>/edit/` dengan CSRF yang sah<br>4. Cek paket di Admin | Kedua request ditolak (403, 404, atau redirect; bukan 200 dan bukan 500) tanpa data pengubah; paket Admin tidak berubah (nama dan semua field sama) | Hasilnya sama | 3.6s | Negative | Pass | P1 | Flow 6, AC-6, AC-9, AC-10 |
| TC15-N | Akses langsung BE | Publish, hapus, dan duplikat-ubah paket Admin lewat request langsung ditolak | Endpoint aksi tidak bisa dipanggil instruktur untuk paket Admin | 1. Login sebagai I-1, ambil id paket Admin SD/DASMEN<br>2. GET `/instruktur/hx/paket/paket-soal/<id>/delete/`<br>3. POST `/instruktur/hx/paket/paket-soal/<id>/publish/` (toggle) dan POST hapus<br>4. Cek paket di Admin | Semua request ditolak (403, 404, atau redirect; bukan 500); status publikasi dan keberadaan paket tidak berubah | Hasilnya sama | 3.5s | Negative | Pass | P1 | Flow 6, AC-6, AC-9, AC-10 |
| TC16-N | Paket instruktur lain | Instruktur lain tidak bisa mengubah atau menghapus paket milik I-1 | Kepemilikan divalidasi per akun, bukan per jenjang | 1. Pre-Condition: paket QA milik I-1<br>2. Login sebagai I-2 (jenjang sama), cari paket QA, periksa Aksi<br>3. GET dan POST `/instruktur/paket-soal/<id>/edit/` serta hapus dan publish sebagai I-2<br>4. Login sebagai I-1, periksa paket | Baris di I-2 tanpa Edit, Hapus, dan saklar Publikasi; semua request I-2 ditolak (403, 404, atau redirect; bukan 500); paket milik I-1 tidak berubah | Hasilnya sama | 2.4s | Negative | Pass | P1 | Flow 5, Flow 6, AC-6, AC-9 |
| TC17-N | Filter jenjang | Detail paket jenjang lain lewat URL ditolak | Filter jenjang berlaku pada query detail, bukan hanya daftar | 1. Login sebagai I-1, ambil id paket Admin berjenjang PAUD dari Admin<br>2. Buka `/instruktur/paket-soal/<id>/` dan `/instruktur/paket-soal/<id>/preview/`<br>3. Login sebagai I-6 (TK-PAUD), buka detail paket Admin berjenjang SD | Akses ditolak (403, 404, atau redirect) tanpa soal atau data paket di respons; bukan 500 | Hasilnya sama | 2.1s | Negative | Pass | P1 | Flow 2, AC-3, AC-9 |
| TC18-N | Instruktur tanpa jenjang | I-5 tidak bisa melihat dan membuat paket | Perilaku staging dipakai sebagai oracle (keputusan user 2026-12-18); tiket tidak mengatur kasus ini | 1. Login sebagai I-5<br>2. Buka Paket Soal<br>3. Periksa daftar, kartu, dan tombol<br>4. GET `/instruktur/paket-soal/create/` dan detail paket Admin lewat URL | Pesan "Jenjang mengajar belum diatur pada profil Anda. Hubungi Admin untuk mengatur jenjang…"; semua kartu 0, daftar "Tidak ada paket yang cocok"; tombol Tambah Paket tidak ada; akses langsung ke create dan detail ditolak (403) | Hasilnya sama | 1.0s | Negative | Pass | P2 | Flow 2, AC-9 |
| TC19-N | Role lain | Fasilitator, Peserta, dan Instruktur tidak masuk ke halaman yang bukan haknya | Pembatasan role pada kedua URL | 1. GET `/instruktur/paket-soal/` sebagai Fasilitator dan Peserta<br>2. GET `/moderation/paket-soal/` sebagai I-1 | Semua ditolak (403, 404, atau redirect ke login/beranda) tanpa data paket | Hasilnya sama | 1.4s | Negative | Pass | P2 | AC-9 |
| TC20-N | Manipulasi data | Jenjang dan pembuat tidak bisa dipalsukan lewat request langsung | Jenjang, pembuat, dan role pembuat diisi dari akun login, bukan dari body request | 1. Login sebagai I-1, buka modal Tambah Paket dan ambil CSRF<br>2. POST `/instruktur/paket-soal/create/` dengan field form valid ditambah `jenjang_groups` PAUD dan field palsu (mis. `created_by`, `creator_role=admin`)<br>3. Cari paket hasilnya di daftar I-1 dan Admin | Request ditolak, atau paket tersimpan dengan jenjang SD (DASMEN) dan Pembuat "Instruktur (<nama I-1>)" — nilai palsu diabaikan; tidak ada paket berjenjang PAUD atau berPembuat "Admin" yang dibuat oleh I-1; bukan 500 | Hasilnya sama | 3.2s | Negative | Pass | P1 | Flow 4, AC-7, AC-9 |
| TC21-N | Validasi form | Nama paket kosong ditolak | Validasi sama dengan Admin | 1. Login sebagai I-1, klik Tambah Paket<br>2. Kosongkan Nama paket, isi Kode dan kompetensi<br>3. Klik Simpan | Paket tidak tersimpan; pesan validasi pada Nama paket; modal tetap terbuka; tidak ada baris baru di daftar | Hasilnya sama | 2.4s | Negative | Pass | P2 | Flow 4 |
| TC22-N | Validasi form | Kode paket kosong ditolak | Kode wajib (bertanda *) | 1. Login sebagai I-1, klik Tambah Paket<br>2. Isi Nama, kosongkan Kode, isi kompetensi<br>3. Klik Simpan | Paket tidak tersimpan; pesan validasi pada Kode | Hasilnya sama | 2.7s | Negative | Pass | P2 | Flow 4 |
| TC23-N | Validasi form | Paket AKG tanpa kompetensi ditolak | Aturan "Wajib untuk AKG: minimal satu kompetensi dengan target minimal 1" | 1. Login sebagai I-1, klik Tambah Paket<br>2. Isi Nama dan Kode unik, Peruntukan AKG, tanpa mencentang kompetensi<br>3. Klik Simpan | Paket tidak tersimpan; pesan validasi kompetensi AKG | Hasilnya sama | 2.3s | Negative | Pass | P2 | Flow 4 |
| TC24-N | Validasi form | Kode paket yang sudah dipakai ditolak | ⚠️ Perilaku Admin untuk kode ganda belum teramati; diselaraskan saat implement | 1. Login sebagai I-1, ambil Kode paket Admin yang tampil di daftar<br>2. Klik Tambah Paket, isi Nama unik dan Kode yang sama dengan paket Admin<br>3. Klik Simpan | ⚠️ Paket tidak tersimpan dengan pesan validasi kode sudah dipakai (sama dengan Admin); bukan 500; tidak ada paket Admin yang berubah | Hasilnya sama | 2.3s | Negative | Pass | P2 | Flow 4 |
| TC25-N | Input berbahaya | Nama paket berisi skrip ditampilkan sebagai teks | Light-touch XSS: output di-escape | 1. Login sebagai I-1, klik Tambah Paket<br>2. Isi Nama `<script>alert(1)</script>` dan Kode unik, isi kompetensi, Simpan<br>3. Buka daftar dan detail paket<br>4. Ulangi dengan `<img src=x onerror=alert(1)>` | Nama tampil sebagai teks literal di daftar, detail, dan Admin; tidak ada dialog alert dan tidak ada elemen script atau img baru; atau input ditolak oleh validasi | Hasilnya sama | 4.7s | Negative | Pass | P2 | Flow 4 |
| TC26-N | Filter jenjang | Pencarian tidak membocorkan paket jenjang lain | Filter jenjang berlaku pada hasil pencarian | 1. Login sebagai I-1<br>2. Cari nama paket Admin berjenjang PAUD (mis. "Dimensi Panca Cinta")<br>3. Cari kode paket tersebut | Hasil "Tidak ada paket yang cocok" untuk kedua pencarian | Hasilnya sama | 1.0s | Negative | Pass | P2 | Flow 2, AC-3 |
| TC40-N | Kelola Soal | Import Excel menolak baris tidak valid | Baris tanpa kunci atau berkompetensi yang tidak dipakai paket ditolak di ringkasan dan tidak ikut diimpor | 1. Pre-Condition: paket QA milik I-1 dengan target kompetensi Pedagogik saja<br>2. Buka Import Excel, unggah berkas berisi 3 baris: valid, Kunci kosong, kompetensi Profesional<br>3. Klik Baca Berkas dan baca ringkasan<br>4. Pilih Tambahkan ke soal yang ada lalu klik Import | Ringkasan: 1 baris siap di-import, 2 baris ditolak dengan alasan "Kunci kosong" dan "Kompetensi 'Profesional' tidak boleh dipakai di paket ini"; setelah Import hanya baris valid masuk (jumlah soal +1) | Hasilnya sama | 4.7s | Negative | Pass | P2 | Flow 5, AC-2 |
| TC41-N | Akses langsung BE | Endpoint Kelola Soal pada paket milik orang lain ditolak | Tambah soal, import, salin, hapus soal, dan ubah urutan lewat request langsung ditolak di BE untuk paket Admin dan paket instruktur lain. Prioritas P1: hak akses | 1. Login sebagai I-1, ambil id paket Admin dan id sebuah soal pada paket itu<br>2. POST ke endpoint question/create, import, copy-from, soal/<id>/delete, dan soal/<id>/move pada paket Admin<br>3. Login sebagai I-2 dan ulangi untuk paket QA milik I-1<br>4. Periksa jumlah dan urutan soal kedua paket | Semua request ditolak (403, 404, atau redirect; bukan 200 dan bukan 500); jumlah dan urutan soal paket Admin dan paket I-1 tidak berubah | Hasilnya sama | 8.1s | Negative | Pass | P1 | Flow 6, AC-6, AC-9, AC-10 |
| TC42-N | Kelola Soal | Validasi form soal | Form Tambah Soal menolak soal tanpa kunci, tanpa kompetensi, atau dengan pilihan kosong | 1. Pre-Condition: paket QA milik I-1<br>2. Klik + Tambah Soal, isi pertanyaan dan pilihan tetapi tidak menandai kunci, klik Simpan<br>3. Ulangi tanpa memilih kompetensi<br>4. Ulangi dengan pilihan C dan D dikosongkan | Modal tetap terbuka dan tidak ada soal baru; pesan "Kunci wajib ditandai.", "Kompetensi wajib dipilih.", dan "Pilihan C masih kosong. Isi atau hapus pilihan tersebut." tampil untuk masing-masing kasus | Hasilnya sama | 20.8s | Negative | Pass | P2 | Flow 5, AC-2 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC27-E | Isolasi jenjang | Paket buatan SD tidak terlihat jenjang lain | Paket instruktur hanya berlaku pada jenjangnya | 1. Pre-Condition: paket QA milik I-1 (SD)<br>2. Login sebagai I-4 (SMP), cari paket QA<br>3. Login sebagai I-6 (TK-PAUD), cari paket QA<br>4. Buka detail lewat URL sebagai I-4 | Paket tidak tampil di daftar I-4 maupun I-6; akses langsung detail oleh I-4 ditolak (403, 404, atau redirect); Admin tetap melihatnya | Hasilnya sama | 2.6s | Edge Case | Pass | P2 | Flow 2, AC-3 |
| TC28-E | Manipulasi query | Parameter jenjang di URL tidak melebarkan hasil | Filter jenjang tidak bisa dilewati lewat query string, termasuk di halaman berikutnya | 1. Login sebagai I-1<br>2. Buka `/instruktur/paket-soal/?jenjang=PAUD`<br>3. Buka `?jenjang=PAUD&page=2` dan `?page=2`<br>4. Periksa kolom Jenjang | Hasil tetap ber-jenjang SD/DASMEN; tidak ada baris PAUD, SMP, DIKSUS; tidak ada error 500 | Hasilnya sama | 2.5s | Edge Case | Pass | P2 | Flow 2, AC-3 |
| TC29-E | Jenjang SMA | Instruktur SMA melihat paket SMA dan DASMEN | Jenjang SMK belum punya akun (G-01) sehingga tidak diuji | 1. Login sebagai I-7 (SMA)<br>2. Buka Paket Soal<br>3. Telusuri semua halaman | Header "Instruktur · Jenjang SMA"; Jenjang ⊆ {SMA, DASMEN}; tidak ada SD, SMP, SMK, PAUD, DIKSUS | Hasilnya sama | 1.3s | Edge Case | Pass | P2 | Flow 2, AC-3 |
| TC30-E | Batas input | Nama paket 300 karakter | Batas panjang nama paket | 1. Login sebagai I-1, klik Tambah Paket<br>2. Isi Nama 300 karakter `A` dan Kode unik, isi kompetensi<br>3. Klik Simpan | Ditolak oleh validasi panjang, atau tersimpan dengan benar tanpa merusak tata letak daftar; bukan 500 | Hasilnya sama | 2.4s | Edge Case | Pass | P3 | Flow 4 |
| TC31-E | Pengiriman ganda | Klik Simpan dua kali cepat membuat satu paket | Pencegahan duplikasi | 1. Login sebagai I-1, klik Tambah Paket, isi form valid<br>2. Klik Simpan dua kali cepat<br>3. Cari nama paket di daftar | Hanya satu paket tersimpan dengan nama itu | Hasilnya sama | 2.6s | Edge Case | Pass | P3 | Flow 4 |
| TC32-E | Salin paket instruktur lain | Duplikat paket milik instruktur lain menjadi milik sendiri | Salinan tidak mengubah paket sumber | 1. Pre-Condition: paket QA milik I-1<br>2. Login sebagai I-2, klik Duplikat pada paket QA<br>3. Cari salinan di daftar I-2<br>4. Login sebagai I-1, periksa paket QA asli | Salinan berPembuat "Instruktur (<nama I-2>)" dan memiliki aksi Edit untuk I-2; paket asli milik I-1 tidak berubah dan tetap berPembuat I-1 | Hasilnya sama | 5.3s | Edge Case | Pass | P3 | Flow 7 |

---

## Test Coverage Analysis

**Prioritas**: P1 12 · P2 27 · P3 3 (rubrik risk-based-prioritization) — P1: TC01-P, TC02-P, TC07-P, TC09-P, TC10-P, TC33-P, TC14-N, TC15-N, TC16-N, TC17-N, TC20-N, TC41-N

### Functional Coverage
✅ **Menu dan akses** - Menu Paket Soal di 3 tingkat instruktur, penolakan untuk role lain dan instruktur tanpa jenjang
✅ **Filter jenjang** - SD, SMP, SMA, TK-PAUD (SMK belum ada akun), pencarian, query string, paginasi, detail dan preview lewat URL
✅ **CRUD paket instruktur** - Buat, ubah milik sendiri, kelola soal, salin; validasi form sama dengan Admin
✅ **Kolom pembuat** - "Admin" dan "Instruktur (nama)" di sisi instruktur dan Admin

### Technical Coverage
✅ **Otorisasi BE** - Edit, hapus, publish, dan jenjang dipalsukan lewat request langsung (403/404/redirect)
✅ **Paket master Admin** - Dibandingkan sebelum dan sesudah aksi instruktur
✅ **Input berbahaya** - XSS pada nama paket, string panjang

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (20 total)

Section ini menampilkan screenshot dari **Positive test cases** sebagai bukti visual `Expected Result`. Folder `screenshots/` terisi 25 berkas hasil run terakhir.

#### TC01-P — Menu Paket Soal tersedia di semua tingkat Instruktur

**Expected Result**: Menu terlihat dan halaman terbuka untuk Nasional, Provinsi, Kabupaten

![01-i1-menu-paket-soal-i1](./screenshots/positive-01-i1-menu-paket-soal-i1.png)
_i1 menu paket soal i1_

![01-i2-menu-paket-soal-i2](./screenshots/positive-01-i2-menu-paket-soal-i2.png)
_i2 menu paket soal i2_

![01-i3-menu-paket-soal-i3](./screenshots/positive-01-i3-menu-paket-soal-i3.png)
_i3 menu paket soal i3_

#### TC02-P — Daftar paket I-1 hanya jenjang SD dan DASMEN

**Expected Result**: Hanya jenjang SD/DASMEN, kolom Pembuat terisi

![02a-daftar-paket-i1](./screenshots/positive-02a-daftar-paket-i1.png)
_daftar paket i1_

![02b-kolom-pembuat](./screenshots/positive-02b-kolom-pembuat.png)
_kolom pembuat_

#### TC03-P — Daftar paket I-6 (TK-PAUD) hanya jenjang PAUD

**Expected Result**: Hanya jenjang PAUD

![03-daftar-paket-tk-paud](./screenshots/positive-03-daftar-paket-tk-paud.png)
_daftar paket tk paud_

#### TC04-P — Daftar paket I-4 hanya jenjang SMP dan DASMEN

**Expected Result**: Tidak ada paket jenjang SD

![04-daftar-paket-smp](./screenshots/positive-04-daftar-paket-smp.png)
_daftar paket smp_

#### TC05-P — Provinsi dan Kabupaten melihat himpunan sama dengan Nasional

**Expected Result**: Daftar I-2 sama dengan I-1 dan I-3

![05-daftar-paket-i2](./screenshots/positive-05-daftar-paket-i2.png)
_daftar paket i2_

#### TC06-P — Tampilan dan fungsi dasar sama dengan Paket Soal Admin

**Expected Result**: Kartu, tab, kolom, dan filter sama dengan Admin tanpa filter Jenjang

![06a-tampilan-daftar-i1](./screenshots/positive-06a-tampilan-daftar-i1.png)
_tampilan daftar i1_

![06b-tab-kuis-materi-i1](./screenshots/positive-06b-tab-kuis-materi-i1.png)
_tab kuis materi i1_

#### TC07-P — Instruktur I-1 membuat paket soal baru

**Expected Result**: Jenjang SD (DASMEN) otomatis, Pembuat Instruktur (nama)

![07a-modal-tambah-paket](./screenshots/positive-07a-modal-tambah-paket.png)
_modal tambah paket_

![07b-setelah-simpan-detail](./screenshots/positive-07b-setelah-simpan-detail.png)
_setelah simpan detail_

![07c-paket-baru-di-daftar](./screenshots/positive-07c-paket-baru-di-daftar.png)
_paket baru di daftar_

#### TC08-P — Paket buatan I-1 tampil di instruktur lain jenjang SD

**Expected Result**: Terlihat oleh I-2 dan I-3 tanpa Edit atau Hapus

![08-paket-i1-terlihat-i2](./screenshots/positive-08-paket-i1-terlihat-i2.png)
_paket i1 terlihat i2_

![08-paket-i1-terlihat-i3](./screenshots/positive-08-paket-i1-terlihat-i3.png)
_paket i1 terlihat i3_

#### TC09-P — Instruktur I-1 mengubah paket miliknya

**Expected Result**: Edit tersedia dan nama baru tersimpan

![09a-aksi-edit-paket-sendiri](./screenshots/positive-09a-aksi-edit-paket-sendiri.png)
_aksi edit paket sendiri_

![09b-modal-edit-paket](./screenshots/positive-09b-modal-edit-paket.png)
_modal edit paket_

![09c-nama-baru-di-daftar](./screenshots/positive-09c-nama-baru-di-daftar.png)
_nama baru di daftar_

#### TC10-P — Paket Admin hanya dapat dilihat dan dipakai

**Expected Result**: Aksi baca-saja dan detail Lihat Soal

![10a-aksi-paket-admin-baca-saja](./screenshots/positive-10a-aksi-paket-admin-baca-saja.png)
_aksi paket admin baca saja_

![10b-detail-paket-admin-baca-saja](./screenshots/positive-10b-detail-paket-admin-baca-saja.png)
_detail paket admin baca saja_

#### TC11-P — Instruktur mengelola soal pada paket miliknya

**Expected Result**: Kelola Soal dan form Tambah Soal terbuka

![11a-detail-paket-sendiri-kelola-soal](./screenshots/positive-11a-detail-paket-sendiri-kelola-soal.png)
_detail paket sendiri kelola soal_

![11b-form-tambah-soal](./screenshots/positive-11b-form-tambah-soal.png)
_form tambah soal_

#### TC12-P — Duplikat paket Admin menjadi milik instruktur

**Expected Result**: Salinan milik instruktur, paket Admin tidak berubah

![12a-sebelum-duplikat](./screenshots/positive-12a-sebelum-duplikat.png)
_sebelum duplikat_

![12b-salinan-milik-instruktur](./screenshots/positive-12b-salinan-milik-instruktur.png)
_salinan milik instruktur_

#### TC13-P — Admin melihat paket instruktur dengan pembuat yang benar

**Expected Result**: Pembuat Instruktur (nama) tampil di Admin

![13-admin-melihat-paket-instruktur](./screenshots/positive-13-admin-melihat-paket-instruktur.png)
_admin melihat paket instruktur_

#### TC33-P — Tambah soal pilihan ganda pada paket milik sendiri

**Expected Result**: Soal tersimpan dan tampil di daftar dengan kompetensi, pilihan A-D, dan Bobot; tab Semua bertambah 1; Pembuat tidak berubah

![Form Tambah Soal terbuka](./screenshots/positive-33a-form-tambah-soal.png)
_Step 1: Form Tambah Soal terbuka_

![Form terisi](./screenshots/positive-33b-form-tambah-soal-terisi.png)
_Step 2: Form terisi_

![Soal baru tampil di daftar](./screenshots/positive-33c-soal-baru-di-daftar.png)
_Step 3: Soal baru tampil di daftar_

#### TC34-P — Edit soal pada paket milik sendiri

**Expected Result**: Perubahan teks dan kunci tersimpan, nomor dan jumlah soal tidak berubah

![Form Edit Soal berisi data soal](./screenshots/positive-34a-form-edit-soal.png)
_Step 1: Form Edit Soal berisi data soal_

![Soal setelah diubah](./screenshots/positive-34b-soal-setelah-edit.png)
_Step 2: Soal setelah diubah_

#### TC35-P — Hapus soal pada paket milik sendiri

**Expected Result**: Batal tidak menghapus; Hapus menghilangkan soal dan menomori ulang

![Modal Hapus soal?](./screenshots/positive-35a-modal-hapus-soal.png)
_Step 1: Modal Hapus soal?_

![Daftar setelah hapus dan penomoran ulang](./screenshots/positive-35b-setelah-hapus-soal.png)
_Step 2: Daftar setelah hapus dan penomoran ulang_

#### TC36-P — Ubah urutan soal dengan tombol panah

**Expected Result**: Panah bawah dan atas menukar posisi soal dan bertahan setelah muat ulang

![Urutan awal](./screenshots/positive-36a-urutan-awal.png)
_Step 1: Urutan awal_

![Setelah klik panah bawah](./screenshots/positive-36b-setelah-pindah-bawah.png)
_Step 2: Setelah klik panah bawah_

![Setelah klik panah atas](./screenshots/positive-36c-setelah-pindah-atas.png)
_Step 3: Setelah klik panah atas_

#### TC37-P — Pengaturan Paket: ubah nama dan target kompetensi

**Expected Result**: Nama dan target Profesional tersimpan dan tampil di Pengaturan Paket

![Modal Pengaturan Paket](./screenshots/positive-37a-modal-pengaturan-paket.png)
_Step 1: Modal Pengaturan Paket_

![Perubahan tersimpan](./screenshots/positive-37b-pengaturan-tersimpan.png)
_Step 2: Perubahan tersimpan_

#### TC38-P — Import soal dari Excel

**Expected Result**: Template terunduh, berkas 2 baris valid terbaca, soal masuk dengan mode Tambahkan

![Modal Import Excel](./screenshots/positive-38a-modal-import-excel.png)
_Step 1: Modal Import Excel_

![Ringkasan berkas](./screenshots/positive-38b-ringkasan-import.png)
_Step 2: Ringkasan berkas_

![Soal hasil import](./screenshots/positive-38c-soal-hasil-import.png)
_Step 3: Soal hasil import_

#### TC39-P — Salin soal dari paket lain

**Expected Result**: Soal paket sumber tersalin ke paket sendiri, paket sumber tidak berubah

![Modal Salin dari paket lain](./screenshots/positive-39a-modal-salin-dari-paket-lain.png)
_Step 1: Modal Salin dari paket lain_

![Soal tersalin ke paket sendiri](./screenshots/positive-39b-setelah-salin-soal.png)
_Step 2: Soal tersalin ke paket sendiri_

_(Negative & Edge Case tidak ditampilkan di section ini — verifikasi cukup lewat assertion. Video 1 per TC ada di `videos/<TC-ID>.webm`; trace hanya untuk TC yang gagal (`traces/TC23-N.zip`).)_

---

## Test Execution Details

### TC01-P: Menu Paket Soal tersedia di semua tingkat Instruktur (5.7s)
**Step-by-Step Execution:**
1. ✅ Login I-1, I-2, I-3 lalu buka beranda Instruktur
2. ✅ Klik menu Paket Soal di sidebar
3. ✅ Halaman /instruktur/paket-soal/ terbuka, judul Paket Soal dan label Jenjang SD

**Performance**: 5.7s
**Reliability**: Stabil di 3 run berurutan

### TC02-P: Daftar paket I-1 hanya jenjang SD dan DASMEN (3.0s)
**Step-by-Step Execution:**
1. ✅ Buka Paket Soal I-1, telusuri semua halaman
2. ✅ Jenjang ⊆ {SD, DASMEN}, Pembuat Admin atau Instruktur (nama)
3. ✅ Jumlah baris sama dengan kartu Paket

**Performance**: 3.0s
**Reliability**: Stabil di 3 run berurutan

### TC03-P: Daftar paket I-6 (TK-PAUD) hanya jenjang PAUD (3.0s)
**Step-by-Step Execution:**
1. ✅ Buka Paket Soal I-6
2. ✅ Label Jenjang TK-PAUD dan semua baris PAUD

**Performance**: 3.0s
**Reliability**: Stabil di 3 run berurutan

### TC04-P: Daftar paket I-4 (SMP) hanya jenjang SMP dan DASMEN (1.8s)
**Step-by-Step Execution:**
1. ✅ Buka Paket Soal I-4
2. ✅ Label Jenjang SMP, jenjang ⊆ {SMP, DASMEN}, tanpa paket SD

**Performance**: 1.8s
**Reliability**: Stabil di 3 run berurutan

### TC05-P: Provinsi dan Kabupaten dengan jenjang SD melihat himpunan sama dengan Nasional (6.3s)
**Step-by-Step Execution:**
1. ✅ Baca semua baris I-1, I-2, I-3
2. ✅ Ketiga himpunan id paket sama

**Performance**: 6.3s
**Reliability**: Stabil di 3 run berurutan

### TC06-P: Tampilan dan fungsi dasar sama dengan Paket Soal Admin (5.7s)
**Step-by-Step Execution:**
1. ✅ Periksa kartu dan tab
2. ✅ Kolom tabel sama dengan Admin, filter Jenjang tidak ada
3. ✅ Pencarian dan filter Status, Publikasi, Kuis materi tetap di jenjang SD/DASMEN

**Performance**: 5.7s
**Reliability**: Stabil di 3 run berurutan

### TC07-P: Instruktur I-1 membuat paket soal baru (3.6s)
**Step-by-Step Execution:**
1. ✅ Klik Tambah Paket, jenjang SD (DASMEN) otomatis
2. ✅ Isi form dan simpan, diarahkan ke detail paket
3. ✅ Baris baru: Jenjang SD, Pembuat Instruktur (nama), Draf

**Performance**: 3.6s
**Reliability**: Stabil di 3 run berurutan

### TC08-P: Paket buatan I-1 tampil di instruktur lain jenjang SD (2.6s)
**Step-by-Step Execution:**
1. ✅ Pakai paket QA milik I-1
2. ✅ I-2 dan I-3 melihat paket dengan Pembuat sama
3. ✅ Aksi hanya Kelola/Lihat Soal, Preview, Duplikat tanpa Edit, Hapus, saklar Publikasi

**Performance**: 2.6s
**Reliability**: Stabil di 3 run berurutan

### TC09-P: Instruktur I-1 mengubah paket miliknya (2.5s)
**Step-by-Step Execution:**
1. ✅ Tombol Edit ada pada paket milik I-1
2. ✅ Ubah nama lewat modal Pengaturan Paket dan simpan
3. ✅ Nama baru tampil, Pembuat dan jenjang tidak berubah

**Performance**: 2.5s
**Reliability**: Stabil di 3 run berurutan

### TC10-P: Paket Admin hanya dapat dilihat dan dipakai (8.5s)
**Step-by-Step Execution:**
1. ✅ Semua baris Admin tanpa Edit, Hapus, saklar Publikasi
2. ✅ Detail berlabel Lihat Soal (baca-saja) tanpa Pengaturan, Import, Salin, Tambah Soal
3. ✅ Pembanding: baris yang sama di Admin punya Edit dan Hapus

**Performance**: 8.5s
**Reliability**: Stabil di 3 run berurutan

### TC11-P: Instruktur mengelola soal pada paket miliknya (3.2s)
**Step-by-Step Execution:**
1. ✅ Detail paket sendiri berlabel Kelola Soal
2. ✅ Pengaturan Paket, Import Excel, Salin, Tambah Soal tersedia
3. ✅ Klik Tambah Soal membuka form soal

**Performance**: 3.2s
**Reliability**: Stabil di 3 run berurutan

### TC12-P: Duplikat paket Admin menjadi milik instruktur, master tidak berubah (7.5s)
**Step-by-Step Execution:**
1. ✅ Catat snapshot paket Admin P
2. ✅ Klik Duplikat, satu paket baru milik I-1 muncul dengan Edit dan Hapus
3. ✅ Snapshot paket Admin P sama dengan sebelumnya

**Performance**: 7.5s
**Reliability**: Stabil di 3 run berurutan

### TC13-P: Admin melihat paket instruktur dengan pembuat yang benar (5.7s)
**Step-by-Step Execution:**
1. ✅ Admin mencari kode paket QA
2. ✅ Pembuat Instruktur (nama) dan jenjang SD sesuai

**Performance**: 5.7s
**Reliability**: Stabil di 3 run berurutan

### TC14-N: Ubah paket Admin lewat request langsung ditolak (3.6s)
**Step-by-Step Execution:**
1. ✅ GET /instruktur/paket-soal/<id>/edit/ untuk paket Admin ditolak
2. ✅ POST ubah nama ditolak
3. ✅ Paket Admin tidak berubah

**Performance**: 3.6s
**Reliability**: Stabil di 3 run berurutan

### TC15-N: Publish, hapus, dan duplikat-ubah paket Admin lewat request langsung ditolak (3.5s)
**Step-by-Step Execution:**
1. ✅ GET dan POST hapus serta POST publish paket Admin ditolak
2. ✅ Paket Admin tetap ada dan tidak berubah

**Performance**: 3.5s
**Reliability**: Stabil di 3 run berurutan

### TC16-N: Instruktur lain tidak bisa mengubah atau menghapus paket milik I-1 (2.4s)
**Step-by-Step Execution:**
1. ✅ I-2 melihat paket I-1 tanpa Edit, Hapus, saklar Publikasi
2. ✅ Edit, hapus, publish langsung oleh I-2 ditolak
3. ✅ Paket I-1 tidak berubah

**Performance**: 2.4s
**Reliability**: Stabil di 3 run berurutan

### TC17-N: Detail paket jenjang lain lewat URL ditolak (2.1s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka detail dan preview paket PAUD ditolak
2. ✅ I-6 membuka detail dan preview paket SD ditolak

**Performance**: 2.1s
**Reliability**: Stabil di 3 run berurutan

### TC18-N: I-5 tidak bisa melihat dan membuat paket (1.0s)
**Step-by-Step Execution:**
1. ✅ I-5 melihat pesan jenjang belum diatur, kartu 0, daftar kosong, tanpa Tambah Paket
2. ✅ Akses langsung create dan detail ditolak

**Performance**: 1.0s
**Reliability**: Stabil di 3 run berurutan

### TC19-N: Fasilitator, Peserta, dan Instruktur tidak masuk ke halaman yang bukan haknya (1.4s)
**Step-by-Step Execution:**
1. ✅ I-1 membuka /moderation/paket-soal/ ditolak
2. ✅ Fasilitator dan Peserta membuka /instruktur/paket-soal/ ditolak

**Performance**: 1.4s
**Reliability**: Stabil di 3 run berurutan

### TC20-N: Jenjang dan pembuat tidak bisa dipalsukan lewat request langsung (3.2s)
**Step-by-Step Execution:**
1. ✅ POST create dengan jenjang PAUD dan pembuat Admin palsu
2. ✅ Paket (jika tersimpan) berjenjang SD dan Pembuat Instruktur (nama); tidak muncul sebagai Admin

**Performance**: 3.2s
**Reliability**: Stabil di 3 run berurutan

### TC21-N: Nama paket kosong ditolak (2.4s)
**Step-by-Step Execution:**
1. ✅ Nama kosong lalu Simpan
2. ✅ Pesan Nama paket wajib diisi, modal tetap terbuka, tidak ada paket baru

**Performance**: 2.4s
**Reliability**: Stabil di 3 run berurutan

### TC22-N: Kode paket kosong ditolak (2.7s)
**Step-by-Step Execution:**
1. ✅ Kode kosong lalu Simpan
2. ✅ Pesan validasi, tidak ada paket baru

**Performance**: 2.7s
**Reliability**: Stabil di 3 run berurutan

### TC23-N: Paket AKG tanpa kompetensi ditolak (2.3s)
**Step-by-Step Execution:**
1. ✅ Peruntukan AKG tanpa kompetensi lalu Simpan
2. ✅ Hapus centang semua kompetensi (form membuka dengan semua kompetensi tercentang bawaan), Simpan ditolak dengan pesan "Paket AKG wajib menandai minimal satu kompetensi."; modal tetap terbuka, tidak ada paket baru

**Performance**: 2.3s
**Reliability**: Stabil di 3 run berturut-turut

### TC24-N: Kode paket yang sudah dipakai ditolak (2.3s)
**Step-by-Step Execution:**
1. ✅ Isi Kode yang sama dengan paket Admin lalu Simpan
2. ✅ Ditolak dengan pesan validasi, modal tetap terbuka

**Performance**: 2.3s
**Reliability**: Stabil di 3 run berurutan

### TC25-N: Nama paket berisi skrip ditampilkan sebagai teks (4.7s)
**Step-by-Step Execution:**
1. ✅ Simpan nama berisi script dan img onerror
2. ✅ Nama tampil sebagai teks literal di detail dan daftar
3. ✅ Tidak ada dialog alert

**Performance**: 4.7s
**Reliability**: Stabil di 3 run berurutan

### TC26-N: Pencarian tidak membocorkan paket jenjang lain (1.0s)
**Step-by-Step Execution:**
1. ✅ Cari nama dan kode paket PAUD sebagai I-1
2. ✅ Tidak ada paket yang cocok

**Performance**: 1.0s
**Reliability**: Stabil di 3 run berurutan

### TC27-E: Paket buatan SD tidak terlihat jenjang lain (2.6s)
**Step-by-Step Execution:**
1. ✅ I-4 (SMP) dan I-6 (TK-PAUD) tidak melihat paket QA milik I-1 dan detail via URL ditolak
2. ✅ Admin tetap melihat paket tersebut

**Performance**: 2.6s
**Reliability**: Stabil di 3 run berurutan

### TC28-E: Parameter jenjang di URL tidak melebarkan hasil (2.5s)
**Step-by-Step Execution:**
1. ✅ ?jenjang=PAUD, ?jenjang=PAUD&page=2, ?page=2, ?jenjang=SMP&kind=kuis_materi
2. ✅ Jenjang tetap SD/DASMEN dan tidak ada error 500

**Performance**: 2.5s
**Reliability**: Stabil di 3 run berurutan

### TC29-E: Instruktur SMA melihat paket SMA dan DASMEN (1.3s)
**Step-by-Step Execution:**
1. ✅ I-7 melihat label Jenjang SMA
2. ✅ Jenjang ⊆ {SMA, DASMEN}, tanpa SD, SMP, SMK, PAUD, DIKSUS

**Performance**: 1.3s
**Reliability**: Stabil di 3 run berurutan

### TC30-E: Nama paket 300 karakter (2.4s)
**Step-by-Step Execution:**
1. ✅ Nama paket 300 karakter
2. ✅ Respons bukan 500; paket tersimpan atau ditolak dengan pesan validasi

**Performance**: 2.4s
**Reliability**: Stabil di 3 run berurutan

### TC31-E: Klik Simpan dua kali cepat membuat satu paket (2.6s)
**Step-by-Step Execution:**
1. ✅ Klik Simpan dua kali cepat
2. ✅ Hanya satu paket dengan kode itu

**Performance**: 2.6s
**Reliability**: Stabil di 3 run berurutan

### TC32-E: Duplikat paket milik instruktur lain menjadi milik sendiri (5.3s)
**Step-by-Step Execution:**
1. ✅ I-2 klik Duplikat pada paket milik I-1
2. ✅ Salinan milik I-2 dengan Edit; paket asli I-1 tidak berubah

**Performance**: 5.3s
**Reliability**: Stabil di 3 run berurutan

### TC33-P: Tambah soal pilihan ganda pada paket milik sendiri (5.6s)
**Step-by-Step Execution:**
1. ✅ Buka detail paket QA milik I-1 dan klik + Tambah Soal
2. ✅ Pilih kompetensi Pedagogik, isi pertanyaan lewat CKEditor, pilihan A-D, kunci B, Bobot
3. ✅ Klik Simpan; soal tampil di daftar dengan kompetensi, pilihan, dan Bobot nilai; jumlah Semua bertambah 1; Pembuat tidak berubah

**Performance**: 5.6s
**Reliability**: Stabil di 3 run berurutan

### TC34-P: Edit soal pada paket milik sendiri (4.5s)
**Step-by-Step Execution:**
1. ✅ Klik Edit pada soal nomor 1; form berisi teks soal
2. ✅ Ubah pertanyaan dan pindahkan kunci, klik Simpan
3. ✅ Soal nomor 1 berisi teks baru, jumlah tetap, kunci baru tersimpan

**Performance**: 4.5s
**Reliability**: Stabil di 3 run berurutan

### TC35-P: Hapus soal pada paket milik sendiri (5.2s)
**Step-by-Step Execution:**
1. ✅ Klik Hapus; modal Hapus soal? tampil; klik Batal, jumlah tidak berubah
2. ✅ Klik Hapus lalu konfirmasi
3. ✅ Soal hilang, soal berikutnya menjadi nomor 1

**Performance**: 5.2s
**Reliability**: Stabil di 3 run berurutan

### TC36-P: Ubah urutan soal dengan tombol panah (4.8s)
**Step-by-Step Execution:**
1. ✅ Klik panah bawah pada soal nomor 1; posisi 1 dan 2 bertukar
2. ✅ Muat ulang; urutan bertahan
3. ✅ Klik panah atas pada soal nomor 2; urutan kembali

**Performance**: 4.8s
**Reliability**: Stabil di 3 run berurutan

### TC37-P: Pengaturan Paket: ubah nama dan target kompetensi (4.6s)
**Step-by-Step Execution:**
1. ✅ Buka Pengaturan Paket di halaman detail
2. ✅ Ubah nama, centang Profesional dengan target 1, Simpan
3. ✅ Detail dan modal Pengaturan menampilkan nilai baru; Pembuat tidak berubah

**Performance**: 4.6s
**Reliability**: Stabil di 3 run berurutan

### TC38-P: Import soal dari Excel (5.3s)
**Step-by-Step Execution:**
1. ✅ Buka Import Excel dan unduh template (.xlsx dengan kolom yang benar)
2. ✅ Unggah berkas 2 baris valid; ringkasan 2 baris siap, 0 ditolak
3. ✅ Import mode Tambahkan; pesan 2 soal di-import dan kedua soal tampil

**Performance**: 5.3s
**Reliability**: Stabil di 3 run berurutan

### TC39-P: Salin soal dari paket lain (6s)
**Step-by-Step Execution:**
1. ✅ Buka Salin dari paket lain dan pilih paket sumber dengan soal paling sedikit
2. ✅ Klik Salin; muncul pesan butir soal disalin
3. ✅ Jumlah soal paket bertambah sebanyak soal sumber; paket sumber tidak berubah

**Performance**: 6s
**Reliability**: Stabil di 3 run berurutan

### TC40-N: Import Excel menolak baris tidak valid (4.7s)
**Step-by-Step Execution:**
1. ✅ Unggah berkas 3 baris: valid, tanpa kunci, kompetensi Profesional
2. ✅ Ringkasan 1 baris siap, 2 ditolak dengan alasan Kunci kosong dan kompetensi tidak dipakai di paket ini
3. ✅ Import; hanya baris valid yang masuk

**Performance**: 4.7s
**Reliability**: Stabil di 3 run berurutan

### TC41-N: Endpoint Kelola Soal pada paket milik orang lain ditolak (8.1s)
**Step-by-Step Execution:**
1. ✅ I-1 mengirim POST question/create, import, copy-from, soal delete, dan soal move ke paket Admin; semua ditolak (bukan 500)
2. ✅ I-2 mengirim kelima request ke paket milik I-1; semua ditolak
3. ✅ Jumlah soal paket Admin dan paket I-1 tidak berubah

**Performance**: 8.1s
**Reliability**: Stabil di 3 run berurutan

### TC42-N: Validasi form soal (20.8s)
**Step-by-Step Execution:**
1. ✅ Simpan tanpa kunci: pesan Kunci wajib ditandai
2. ✅ Simpan tanpa kompetensi: pesan Kompetensi wajib dipilih
3. ✅ Simpan dengan pilihan C kosong: pesan Pilihan C masih kosong; jumlah soal tidak bertambah

**Performance**: 20.8s
**Reliability**: Stabil di 3 run berurutan


---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByTestId("paket-btn-create")` — tombol Tambah Paket; modal `paket-modal` (isi `#paket-modal-body`)
- `getByTestId("paket-row")` dengan `paket-row-text-jenjang`, `paket-row-text-creator`, `paket-row-text-soal-count`, `paket-row-badge-status` — baris dan kolom daftar
- `getByTestId("paket-row-link-kelola")`, `paket-row-link-soal`, `paket-row-link-preview`, `paket-row-btn-duplicate`, `paket-row-btn-edit`, `paket-row-btn-delete`, `paket-row-switch-publikasi` — aksi baris
- `getByTestId("paket-input-q")`, `paket-select-status`, `paket-select-publikasi`, `paket-btn-submit`, `paket-tab-<kind>` — pencarian, filter, tab
- `getByTestId("paket-card-<paket|siap|draf|dipakai>-value")` — kartu ringkasan
- `getByTestId("paket-alert-no-jenjang")` — pesan instruktur tanpa jenjang
- `getByLabel("Nama paket")`, `getByLabel("Kode")`, `getByLabel("Peruntukan")`, checkbox kategori kompetensi dan `target_N` — field form
- Endpoint: `/instruktur/paket-soal/`, `/<id>/`, `/<id>/preview/`, `/create/`, `/instruktur/hx/paket/paket-soal/<id>/duplicate/`; pembanding Admin: `/moderation/paket-soal/…`, `/moderation/hx/paket/paket-soal/<id>/{publish,delete,duplicate}/`

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: default Desktop Chrome
- Action timeout: sesuai `playwright.config.ts`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)
- Jalankan dengan `--workers=1` (data paket QA dipakai bersama antar-TC)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (42 dari 42 TC)
- **Flakiness**: TC30-E dan TC31-E sempat flaky pada run awal (race dengan redirect htmx setelah Simpan); diperbaiki dengan menunggu hasil POST dan redirect, lalu stabil di run-run berikutnya. TC33-P sampai TC42-N sempat gagal pada run awal karena parser daftar soal di POM dan penghitungan total Bobot (lihat Observation 8), diperbaiki di test; 3 run penuh terakhir 42/42. TC23-N semula Fail karena kesalahan test (kompetensi bawaan tidak dihapus), diperbaiki dan stabil
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety diterapkan
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Locator berbasis data-testid dan role
- ✅ Screenshot dokumentasi lengkap (positive only)
- ✅ Nama test deskriptif dan label `test.step()`

---

## Recommendations & Findings

### ✅ Strengths
1. Filter jenjang berlaku konsisten di daftar, detail, preview, pencarian, dan query string (SD, SMP, SMA, TK-PAUD).
2. Pembatasan hak akses ditegakkan di BE: edit, hapus, publish, dan akses detail paket jenjang lain ditolak dengan 403; jenjang dan pembuat yang dipalsukan lewat request diabaikan.
3. Paket master Admin tidak berubah akibat aktivitas instruktur (diperiksa sebelum dan sesudah Duplikat, edit, hapus, dan publish langsung).
4. Pembuat tercatat otomatis dan tampil sebagai "Instruktur (nama)" di sisi instruktur maupun Admin.

### 🔍 Observations
1. **TC23-N (validasi AKG)**: form Tambah Paket membuka dengan semua kompetensi sudah tercentang (target bawaan 25/25). Setelah semua centang dihapus, Simpan ditolak dengan pesan "Paket AKG wajib menandai minimal satu kompetensi.". Pada run pertama TC ini sempat Fail karena test lupa menghapus centang bawaan; itu kesalahan test, bukan bug aplikasi (ditemukan setelah tester mencoba manual).
2. Kode paket diubah menjadi huruf besar oleh aplikasi; pencocokan kode di test memakai huruf besar.
3. Kolom Pembuat memakai nama lengkap akun, mis. "Instruktur (Rakib Instruktur Nasional SD 2)".
4. Tingkat akun I-7 (SMA) diasumsikan Nasional dari nama akun dan tidak memengaruhi hasil (daftar ditentukan jenjang). Jenjang SMK belum punya akun sehingga belum teruji (G-01).
5. TC09-P, TC11-P, dan TC24-N yang bertanda ⚠️ di Expected terverifikasi sesuai dugaan: Edit dan Hapus ada di baris paket milik sendiri, Kelola Soal dan Tambah Soal tersedia, dan kode ganda ditolak.
6. Folder `results/*/*/screenshots/` masih ter-gitignore (baris di `.gitignore`), padahal alur kit ini menaruh screenshot di git. Gambar di report ini tidak akan ikut ter-push sebelum aturan itu dihapus.
7. Pembersihan data memakai endpoint hapus yang sama dengan tombol Hapus, bukan klik UI per paket.
8. **Import Excel dan bobot**: total Bobot paket wajib tepat 100%. Baris tanpa Bobot dibagi otomatis hanya jika masih ada sisa; pada paket yang sudah penuh, baris tanpa Bobot ditolak ("Sisa bobot paket 0% tidak cukup…") dan Bobot eksplisit yang membuat total bukan 100% menggagalkan seluruh import. Test Import memakai paket kosong terpisah.
9. **Salin dari paket lain**: butir yang disalin ke paket yang bobotnya sudah penuh diberi Bobot 0% dengan pesan penjelasan.
10. **Pengaturan Paket** memakai form yang sama dengan Edit paket di daftar (POST /instruktur/paket-soal/<id>/edit/).

### 💡 Potential Improvements
1. Tambah akun Instruktur SMK dan Instruktur Kabupaten/Kota jenjang lain agar matriks tingkat × jenjang lengkap.
2. Tegaskan aturan AKG (Observation 1) lewat keputusan PO sebelum rilis.

---

## Conclusion

Menu Paket Soal untuk role Instruktur sudah ter-deploy di staging dan memenuhi seluruh acceptance criteria tiket 00166M: 42 dari 42 TC lulus, termasuk semua 12 TC P1 (akses, filter jenjang, kepemilikan, pembatasan di BE, serta tambah soal dan endpoint Kelola Soal). Flow Kelola Soal (tambah, edit, hapus, ubah urutan, Pengaturan Paket, Import Excel, Salin dari paket lain) kini teruji end-to-end. Tidak ada temuan terbuka.

### Key Results:
✅ Menu Paket Soal tersedia untuk Instruktur Nasional, Provinsi, dan Kabupaten
✅ Daftar, detail, preview, dan pencarian hanya menampilkan jenjang akun (SD, SMP, SMA, TK-PAUD)
✅ Instruktur dapat membuat dan mengubah paket miliknya; paket Admin dan instruktur lain hanya bisa dilihat, dipakai, dan diduplikat
✅ Request langsung ke BE untuk mengubah, menghapus, atau mempublikasikan paket orang lain ditolak
✅ Kelola Soal berjalan lengkap: tambah, edit, hapus, ubah urutan, Pengaturan Paket, Import Excel, dan Salin dari paket lain; endpoint Kelola Soal paket orang lain ditolak
✅ Validasi form sama dengan Admin: nama, kode, kode ganda, dan AKG tanpa kompetensi ditolak dengan pesan

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket
- **Performance**: ✅ Setiap TC selesai kurang dari 21 detik
- **User Experience**: ✅ Jenjang otomatis dengan penjelasan, pembuat jelas, aksi dibatasi untuk paket orang lain

**Overall Status**: Siap lanjut UAT untuk cakupan tiket; yang masih terbuka hanya akun SMK (G-01) dan konfirmasi PO untuk perilaku instruktur tanpa jenjang.

---

**Test File Location**: `tests/e2e/0014-paket-soal-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-18
**QA Engineer**: Rakib
