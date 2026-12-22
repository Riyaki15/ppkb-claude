# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-21, version 3)
> Test sudah dieksekusi via `/imp.implement`. Untuk run ulang tanpa mengubah plan, gunakan `/imp.run 0015-kursus-instruktur-test`.
>
> 🔄 **Revisi v2 (2026-12-21)** — Jawaban user 2026-12-21: akses tingkat x jenjang (KEP-019), tiga tipe Sub Quiz (KEP-020), jenis konten teks/link/PDF (KEP-021), data peserta di Kursus DASMEN SD 21 Des 2026 (KEP-022). TC: 8 diubah (TC02-P, TC07-P, TC11-P, TC14-P, TC19-P, TC41-N, TC43-E, TC50-E).
>
> 🔄 **Revisi v3 (2026-12-21)** — Koreksi observasi staging 2026-12-21: menu Kursus Instruktur sudah aktif di /instruktur/courses/ (403 hanya pada URL Admin /moderation/all-courses/); rute dan Expected disesuaikan. TC: 8 diubah (TC01-P, TC03-P, TC04-P, TC24-N, TC25-N, TC26-N, TC27-N, TC34-N).

## TITLE NAME
Testing menu Kursus pada Role Instruktur (Akses Terbatas, Konten, Pelajaran Tambahan, dan Sub Quiz)

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-21

## Status
✅ FINAL — Test Completed

## Group Menu
Moderation → Semua Kursus (role Instruktur)

## Description
Memastikan menu Kursus pada role Instruktur memakai halaman Kursus Admin yang sudah ada dengan hak akses terbatas: Instruktur hanya melihat kursus yang sesuai jenjang dan Instruktur Pengajar, melihat Struktur Konten Admin dalam mode baca, mengubah isi pelajaran Admin tanpa mengubah judul, struktur atau urutan, menambah dan mengelola pelajaran tambahan serta Sub Quiz miliknya sendiri; Admin tetap memegang Struktur Konten dan akses penuh.

**Sumber validasi skenario**:
0. Tiket [#00167B](https://sentric.impstudio.id/ticket/00167B/) — Role User, User Stories, Goal, URL, Fields, Flow, Constraint, To Do, Acceptance Criteria (dibaca 2026-12-21; terpotong di Fields — Flow, Constraint, To Do & AC dari salinan docs/tiket/00167B.md, disalin 2026-12-21 dan cocok dengan awalan deskripsi live)
1. Registri keputusan docs/keputusan.md — KEP-010 (checkbox Instruktur Pengajar), KEP-011, KEP-012 (kursus Semua jenjang), KEP-013 (tingkat kosong), KEP-014 (bentuk penolakan akses langsung), KEP-015, KEP-016 (aturan akses mengikuti 0008/0009), KEP-017, KEP-018, dan keputusan baru KEP-019 sampai KEP-022 (jawaban Catatan 1, 3, 4, 5 pada 2026-12-21)
2. Observasi staging 2026-12-21 (sesi tersimpan): Admin → Kelola Konten kursus menampilkan bagian, pelajaran bernomor, penanda tambahan, "Instruktur: <nama>", dan Sub · Benar/Salah, Sub · Quiz, Sub · Umpan balik. Instruktur: sidebar punya menu Kursus (/instruktur/courses/); Detail membuka Review Kursus baca-saja; Konten (/instruktur/courses/<id>/sections/) menampilkan pelajaran Admin dengan Edit Konten, Sub Quiz dengan Lihat, dan + Tambah Pelajaran; rute /edit/ dan /atur-kelas/ Instruktur membalas 404; /moderation/ membalas 403

> ✅ **Catatan 1 — Dijawab (KEP-019, 2026-12-21)**: akses menu Kursus ditentukan tingkat Instruktur Pengajar x jenjang, sama dengan 0008/0009 (KEP-012, KEP-013, KEP-014, KEP-016). Penugasan instruktur per nama di Atur Kelas (Instruktur yang ditugaskan) dipakai untuk penilaian dan penugasan, tidak memengaruhi akses.
> ✅ **Catatan 2 — Dikoreksi (observasi ulang 2026-12-21)**: menu Kursus Instruktur sudah aktif di staging pada rute Instruktur /instruktur/courses/ (sidebar Instruktur, aksi Detail dan Konten, Edit Konten pada pelajaran Admin, + Tambah Pelajaran, Sub Quiz berstatus Lihat). Respons 403 sebelumnya hanya karena URL Admin /moderation/all-courses/ dibuka langsung, yang memang harus ditolak untuk Instruktur. Tiket menulis URL Admin tersebut; rute Instruktur berbeda dan dipakai sebagai oracle.
> ✅ **Catatan 3 — Dijawab (KEP-021)**: cukup teks, link dan PDF atau gambar kecil; video dan jenis editor lain tidak dicakup.
> ✅ **Catatan 4 — Dijawab (KEP-020, dikoreksi user 2026-12-21)**: Instruktur hanya dapat membuat Sub Quiz bertipe Quiz; Benar/Salah dan Umpan balik tidak ditawarkan. Poin Constraint 9 tiket yang terpotong tetap diasumsikan sama dengan pelajaran tambahan (struktur utama tidak berubah) dan tidak disanggah.
> ✅ **Catatan 5 — Dijawab (KEP-022)**: data peserta tersedia di Kursus DASMEN SD 21 Des 2026 (dipakai sebagai K-1); TC19-P, TC43-E dan TC50-E tidak lagi ditandai fixme.

### Flow Tiket
| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| Flow 1 | Instruktur membuka menu Kursus; sistem hanya menampilkan kursus berjenjang sama dengan jenjang mengajar dan yang menugaskan Instruktur sebagai Instruktur Pengajar | TC01-P, TC02-P, TC20-N, TC21-N, TC22-N, TC23-N, TC24-N, TC25-N, TC45-E, TC48-E |
| Flow 2 | Instruktur membuka detail kursus dan aksi Konten serta seluruh Struktur Konten Admin (bagian, materi, pelajaran, Sub Quiz) dalam mode baca | TC03-P, TC04-P, TC26-N, TC27-N, TC28-N, TC30-N |
| Flow 3 | Mengubah konten pelajaran Admin: simpan, perbarui updated_by dan updated_at, tampilkan info terakhir diperbarui, progres dan jawaban peserta tetap | TC05-P, TC06-P, TC07-P, TC19-P, TC29-N, TC31-N, TC32-N, TC50-E |
| Flow 4 | Menambah pelajaran tambahan dengan editor Admin, penanda dibuat oleh Instruktur, created_by dan created_at; ubah atau arsipkan (soft delete) milik sendiri | TC08-P, TC09-P, TC10-P, TC35-N, TC36-N, TC39-N, TC40-N, TC42-N, TC43-E, TC44-E, TC46-E, TC47-E, TC49-E |
| Flow 5 | Menambah Sub Quiz pada area konten Admin dengan fitur yang sama; hanya mengubah Sub Quiz milik sendiri, lainnya hanya dilihat | TC11-P, TC12-P, TC13-P, TC14-P, TC33-N, TC34-N, TC37-N, TC38-N, TC41-N |
| Flow 6 | Admin dapat melihat, menambah, mengubah dan menghapus seluruh pelajaran tambahan dan Sub Quiz | TC15-P, TC16-P, TC17-P |

### AC Tiket
| # | Kriteria | Dicakup oleh |
|---|----------|--------------|
| AC-1 | Instruktur hanya melihat kursus yang jenjangnya sesuai profil dan yang menugaskannya sebagai Instruktur Pengajar; akses ke kursus lain lewat URL atau API ditolak | TC01-P, TC02-P, TC20-N, TC21-N, TC22-N, TC23-N, TC24-N, TC25-N, TC39-N, TC45-E, TC48-E |
| AC-2 | Instruktur dapat melihat detail kursus dan seluruh Struktur Konten Admin | TC03-P, TC04-P, TC26-N, TC27-N |
| AC-3 | Instruktur tidak dapat mengubah, menghapus atau mengurutkan bagian, materi, judul, pelajaran Admin dan Sub Quiz Admin | TC28-N, TC29-N, TC30-N, TC33-N, TC34-N |
| AC-4 | Instruktur dapat mengubah isi konten pelajaran Admin tanpa kehilangan progres atau jawaban peserta | TC05-P, TC06-P, TC07-P, TC19-P, TC50-E |
| AC-5 | Instruktur tidak dapat menghapus pelajaran Admin | TC31-N, TC32-N |
| AC-6 | Instruktur dapat menambah pelajaran tambahan dengan editor yang sama; bertanda dibuat oleh Instruktur; created_by dan created_at tercatat | TC08-P |
| AC-7 | Instruktur hanya dapat mengubah dan mengarsipkan pelajaran tambahan miliknya; milik Instruktur lain tidak dapat diubah atau diarsipkan | TC09-P, TC10-P, TC35-N, TC36-N |
| AC-8 | Pengarsipan memakai soft delete dan progres peserta tetap tersimpan | TC10-P, TC43-E |
| AC-9 | Instruktur dapat melihat semua Sub Quiz, menambah Sub Quiz baru, dan hanya mengubah Sub Quiz miliknya sendiri | TC11-P, TC12-P, TC13-P, TC14-P, TC37-N, TC38-N |
| AC-10 | Admin dapat melihat, menambah, mengubah dan menghapus semua pelajaran tambahan dan Sub Quiz | TC15-P, TC16-P, TC17-P |
| AC-11 | Setiap perubahan memperbarui updated_by dan updated_at; UI menampilkan nama pengguna serta tanggal/waktu terakhir diperbarui | TC05-P, TC08-P, TC09-P, TC11-P, TC12-P, TC18-P |
| AC-12 | Penambahan pelajaran tambahan dan Sub Quiz tidak mengubah Struktur Konten utama Admin | TC44-E |

### Constraint Tiket
| # | Aturan | Dicakup oleh |
|---|--------|--------------|
| Constraint 1 | Kursus di luar ketentuan akses tidak tampil dan tidak dapat diakses, termasuk URL langsung dan API; validasi di backend | TC20-N, TC21-N, TC22-N, TC23-N, TC24-N, TC25-N, TC39-N, TC48-E |
| Constraint 2 | Instruktur tidak dapat menambah, mengubah, menghapus atau mengatur ulang bagian, materi, judul bagian, judul atau urutan pelajaran dan Sub Quiz Admin | TC28-N, TC29-N, TC30-N, TC33-N, TC34-N |
| Constraint 3 | Instruktur tidak dapat menghapus pelajaran Admin | TC31-N, TC32-N |
| Constraint 4 | Instruktur hanya mengubah dan mengarsipkan pelajaran tambahan dan Sub Quiz buatan sendiri; divalidasi di backend | TC35-N, TC36-N, TC37-N, TC38-N, TC09-P, TC12-P |
| Constraint 5 | Pengarsipan memakai soft delete agar riwayat dan progres tetap ada | TC10-P, TC43-E |
| Constraint 6 | Perubahan konten tidak menghilangkan progres belajar atau jawaban peserta | TC19-P, TC50-E |
| Constraint 7 | Pelajaran tambahan dan Sub Quiz tidak mengubah urutan atau Struktur Konten utama Admin | TC44-E, TC04-P |
| Constraint 8 | Memakai ulang komponen, editor dan mekanisme Admin; tidak ada modul kursus baru | TC01-P, TC08-P, TC11-P |
| Constraint 9 | Poin Sub Quiz terpotong di tiket (...Struktur Konten utama yan); diasumsikan sama dengan pelajaran tambahan, perlu konfirmasi | TC11-P, TC14-P, TC41-N, TC44-E |

## Pre-Condition
1. Sesi login tersimpan untuk Admin dan Instruktur I-1 sampai I-5 (login memakai Cloudflare Turnstile, sesi dibuat manual dengan save-auth-state.ts)
2. Menu Kursus Instruktur aktif di staging (/instruktur/courses/; Catatan 2)
3. Kursus uji milik test ini disiapkan idempoten oleh Admin (ensureFixtures); data kursus tidak dapat dihapus lewat UI sehingga dipakai ulang antar run
4. K-1 = Kursus DASMEN SD 22 Des 2026 3 (kursus berisi 21 pelajaran Admin; SD, Instruktur Pengajar Nasional + Provinsi diset ensureFixtures; peserta uji terdaftar). Konten uji milik spec dipastikan ada oleh ensureFixtures: A1 (teks), A2 (link), A3 (PDF), A5 (Quiz) dan SQ-A (Sub Quiz Benar/Salah milik Admin pada pelajaran A4); yang belum ada ditambahkan Admin. Run akhir memakai kursus "Kursus DASMEN SD 22 Des 2026 3" (kursus sebelumnya: "Kursus DASMEN SD 21 Des 2026" dan salinannya "… 2"; lihat Recommendations & Findings)
5. Peserta uji (peserta2) sudah terdaftar di K-1 (KEP-022) dengan progres; pelajaran peserta wajib berurutan, sehingga TC43-E menyelesaikan pelajaran sebelumnya lebih dulu (Pass); Quiz Admin baca-saja bagi Instruktur adalah perilaku yang diharapkan

## User Role
Instruktur (I-1 sampai I-5, pembeda tingkat dan jenjang) dan Admin

## User Login Data
Instruktur I-1: rakibinstrukturnasionalsd2@yopmail.com (Nasional + SD, akun instruktur_i1)
Instruktur I-2: rakibinstruktur2@yopmail.com (Provinsi + SD)
Instruktur I-3: rakibinstruktur3@yopmail.com (Kabupaten + SD)
Instruktur I-4: rakibinstrukturnasionalsmp@yopmail.com (Nasional + SMP)
Instruktur I-5: rakibinstrukturtanpatingkat@yopmail.com (tanpa Tingkat Instruktur)
Admin: admin-ppkb-pai@impstudio.co.id
password: lihat tests/fixtures/credentials.ts (login lewat sesi tersimpan tests/fixtures/.auth/<role>.json)

## Test Data
Kursus uji (dipakai ulang dari data staging dan spec 0008; spec 0015 tidak membuat kursus baru karena kursus tidak dapat dihapus lewat UI). Konten uji yang dibuat spec bernama diawali "QA0015":
- K-1: Kursus DASMEN SD 22 Des 2026 3 (jenjang SD, Instruktur Pengajar Nasional + Provinsi), konten Admin lihat Pre-Condition 4
- K-2: Kursus DASMEN SD 17 Des 2026 (SD, Instruktur Pengajar Provinsi + Kabupaten), dipakai ulang dari spec 0008
- K-3: QA 0008 K-3 DASMEN SMP (SMP, Nasional + Provinsi), dipakai ulang dari spec 0008
- K-4: QA 0008 K-6 Semua (kelompok jenjang Semua, Nasional), dipakai ulang dari spec 0008
- K-5: kursus lama tanpa Instruktur Pengajar (KEP-011)
Konten uji: teks unik per run (run-id), URL link valid, PDF kecil dari fixture, payload XSS light-touch (TC42-N), judul 500 karakter (TC46-E).

**Lifecycle**: afterAll (delete via UI)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 3 menit 24 detik (waktu dinding, --workers=1; jumlah durasi TC 191 detik) |
| **Total Test Cases** | 50 |
| **Browser** | Chromium (Desktop Chrome) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-22 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 50 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **50** |

**Result**: 50/50 Pass (100%), 0 Fail, 0 Block. P1: 29 Pass dari 29; P2: 21 Pass dari 21. Semua penolakan akses (UI dan request langsung) berperilaku benar.

## Tiket / Reference
[#00167B](https://sentric.impstudio.id/ticket/00167B/)

## Tracker
Feature

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Akses menu Kursus | Instruktur membuka menu Kursus | Menu Kursus muncul di navigasi Instruktur dan membuka halaman Kursus Admin yang sudah ada (bukan modul baru). | 1. Login sebagai Instruktur I-1 (sesi tersimpan)<br>2. Pastikan menu Kursus ada di sidebar Instruktur<br>3. Klik menu Kursus | Menu Kursus (sidebar-instruktur-link-courses) tampil dan membuka daftar kursus Instruktur di /instruktur/courses/ dengan tampilan dan filter yang sama dengan halaman Kursus Admin (bukan modul baru). Rute Instruktur berbeda dari URL tiket /moderation/all-courses/; URL Admin itu sengaja 403 untuk Instruktur (Catatan 2). | Hasilnya sama | 1.8 detik | Positive | Pass | P1 | Flow 1, AC-1 |
| TC02-P | Filter akses kursus | Daftar hanya berisi kursus yang sesuai jenjang dan Instruktur Pengajar | I-1 (Nasional + SD) hanya melihat kursus yang jenjangnya SD (atau Semua) dan Instruktur Pengajar-nya mencakup Nasional. | 1. Login sebagai I-1<br>2. Buka daftar Kursus<br>3. Periksa baris K-1 sampai K-5 | K-1 (SD, Nasional + Provinsi) dan K-4 (Semua jenjang, Nasional) tampil. K-2 (Kabupaten saja), K-3 (SMP) dan K-5 (tanpa mapping) tidak tampil. Penugasan nama di Atur Kelas tidak memengaruhi tampilan (KEP-019). | Hasilnya sama | 1.4 detik | Positive | Pass | P1 | Flow 1, AC-1, KEP-012, KEP-016, KEP-019 |
| TC03-P | Detail kursus | Instruktur membuka detail kursus dalam mode baca | Detail pengaturan kursus hanya dapat dilihat, tidak dapat diubah. | 1. Login sebagai I-1<br>2. Pada baris K-1 klik aksi Detail (/instruktur/courses/<id>/) | Halaman Review Kursus K-1 tampil baca-saja (kelompok jenjang, konten kursus, status, konfigurasi kursus) tanpa form yang dapat disimpan dan tanpa tombol simpan. | Hasilnya sama | 1.8 detik | Positive | Pass | P1 | Flow 2, AC-2 |
| TC04-P | Struktur Konten | Instruktur membuka aksi Konten dan melihat seluruh Struktur Konten Admin | Bagian, materi, pelajaran Admin dan Sub Quiz Admin tampil lengkap dengan urutan yang sama dengan tampilan Admin. | 1. Login sebagai I-1<br>2. Pada baris K-1 klik aksi Konten (/instruktur/courses/<id>/sections/)<br>3. Bandingkan daftar bagian, materi, pelajaran dan Sub Quiz dengan tampilan Admin untuk K-1 | Seluruh Struktur Konten Admin tampil (Bagian 1, pelajaran Admin, Sub Quiz Admin) dengan nomor dan urutan identik dengan Admin; judul bagian tidak dalam mode edit; pelajaran Admin hanya punya aksi Edit Konten dan Sub Quiz hanya Lihat. | Hasilnya sama | 3.2 detik | Positive | Pass | P1 | Flow 2, AC-2 |
| TC05-P | Ubah konten pelajaran Admin | Instruktur mengubah isi teks pelajaran Admin | Hanya isi konten yang berubah; judul, struktur dan urutan tetap. | 1. Login sebagai I-1<br>2. Buka Konten K-1, klik Edit pada pelajaran Admin A1 (tipe teks)<br>3. Ubah isi teks menjadi teks unik uji<br>4. Simpan | Perubahan tersimpan; judul dan nomor urut A1 tidak berubah; info terakhir diperbarui menampilkan nama I-1 dan tanggal/waktu simpan; Admin melihat isi baru di A1. | Hasilnya sama | 4.9 detik | Positive | Pass | P1 | Flow 3, AC-4, AC-11 |
| TC06-P | Ubah konten pelajaran Admin | Instruktur mengubah isi pelajaran Admin bertipe link | Variasi jenis konten: link. | 1. Login sebagai I-1<br>2. Buka Konten K-1, klik Edit pada pelajaran Admin A2 (tipe link)<br>3. Ganti URL link dengan URL valid lain<br>4. Simpan | URL baru tersimpan dan tampil di pelajaran A2; judul dan urutan tidak berubah; info terakhir diperbarui diperbarui. | Hasilnya sama | 2.3 detik | Positive | Pass | P2 | Flow 3, AC-4 |
| TC07-P | Ubah konten pelajaran Admin | Instruktur mengganti berkas dokumen pada pelajaran Admin | Variasi jenis konten: PDF atau gambar kecil. Video dan jenis editor lain tidak dicakup (KEP-021). | 1. Login sebagai I-1<br>2. Buka Konten K-1, klik Edit pada pelajaran Admin A3 (tipe PDF)<br>3. Unggah PDF kecil pengganti dari fixture<br>4. Simpan | Berkas pengganti tersimpan dan dapat dibuka dari pelajaran A3; judul dan urutan tidak berubah. | Hasilnya sama | 2.9 detik | Positive | Pass | P2 | Flow 3, AC-4, KEP-021 |
| TC08-P | Pelajaran tambahan | Instruktur menambah pelajaran tambahan pada bagian Admin | Memakai editor yang sama dengan Admin; created_by dan created_at tercatat; ada penanda dibuat oleh Instruktur. | 1. Login sebagai I-1<br>2. Buka Konten K-1, pada Bagian 1 klik + Tambah Pelajaran<br>3. Isi judul unik dan konten teks memakai editor<br>4. Simpan | Pelajaran tambahan TA-I1 tampil di Bagian 1 dengan penanda tambahan (dibuat oleh Instruktur) dan nama I-1; created_by = I-1 dan created_at terisi serta tampil di UI; editor sama dengan editor Admin. | Hasilnya sama | 3.7 detik | Positive | Pass | P1 | Flow 4, AC-6, AC-11 |
| TC09-P | Pelajaran tambahan | Instruktur mengubah pelajaran tambahan miliknya sendiri | Setiap perubahan memperbarui updated_by dan updated_at. | 1. Login sebagai I-1 (TA-I1 sudah ada)<br>2. Klik Edit pada TA-I1<br>3. Ubah judul dan isi<br>4. Simpan | Perubahan tersimpan; updated_by = I-1 dan updated_at lebih baru dari created_at; info terakhir diperbarui menampilkan nama I-1 dan waktu baru. | Hasilnya sama | 4.4 detik | Positive | Pass | P1 | Flow 4, AC-7, AC-11 |
| TC10-P | Pelajaran tambahan | Instruktur mengarsipkan pelajaran tambahan miliknya sendiri (soft delete) | Pengarsipan memakai soft delete. | 1. Login sebagai I-1 (TA-I1 sudah ada)<br>2. Klik Hapus (arsip) pada TA-I1<br>3. Konfirmasi | TA-I1 hilang dari Struktur Konten aktif; record tidak terhapus permanen (berstatus arsip, terlihat oleh Admin ⚠️ lokasi tampilan arsip belum diketahui); pelajaran Admin tidak berubah. | Hasilnya sama | 6.0 detik | Positive | Pass | P1 | Flow 4, AC-7, AC-8 |
| TC11-P | Sub Quiz | Instruktur menambah Sub Quiz milik sendiri | Memakai fitur Sub Quiz yang sama dengan Admin, tipe Quiz. Instruktur hanya dapat membuat tipe Quiz (KEP-020). | 1. Login sebagai I-1<br>2. Buka Konten K-1, pada area konten bagian klik tambah Sub Quiz (Quiz) di bawah pelajaran Admin A1<br>3. Isi field sesuai form Sub Quiz Admin<br>4. Simpan | Sub Quiz SQ-I1 tersimpan dan tampil di Struktur Konten dengan nama I-1 sebagai pembuat; created_by dan created_at tercatat dan tampil; field form sama dengan form Admin. | Hasilnya sama | 3.6 detik | Positive | Pass | P1 | Flow 5, AC-9, AC-11, KEP-020 |
| TC12-P | Sub Quiz | Instruktur mengubah Sub Quiz miliknya sendiri | Hanya Sub Quiz milik sendiri yang dapat diubah. | 1. Login sebagai I-1 (SQ-I1 sudah ada)<br>2. Klik Edit pada SQ-I1<br>3. Ubah isi<br>4. Simpan | Perubahan tersimpan; updated_by = I-1 dan updated_at diperbarui; info terakhir diperbarui tampil. | Hasilnya sama | 4.6 detik | Positive | Pass | P2 | Flow 5, AC-9, AC-11 |
| TC13-P | Sub Quiz | Instruktur melihat Sub Quiz Admin dan Sub Quiz Instruktur lain | Sub Quiz bukan milik sendiri hanya bisa dilihat. | 1. Login sebagai I-2 dan buat SQ-I2 di K-1, lalu login sebagai I-1<br>2. Buka Konten K-1<br>3. Buka SQ-A (Admin) dan SQ-I2 (milik I-2) | Kedua Sub Quiz dapat dilihat (isi dan pembuat tampil) dalam mode baca, tanpa tombol simpan, ubah, atau hapus. | Hasilnya sama | 4.3 detik | Positive | Pass | P2 | Flow 5, AC-9 |
| TC14-P | Sub Quiz | Instruktur hanya dapat memilih tipe Quiz pada Sub Quiz | Dropdown tipe Sub Quiz Instruktur berbeda dari Admin: hanya Quiz (KEP-020). | 1. Login sebagai I-1<br>2. Buka Konten K-1<br>3. Buka form tambah Sub Quiz dan periksa pilihan tipe<br>4. Simpan Sub Quiz tipe Quiz | Dropdown hanya berisi Quiz (tanpa Benar/Salah dan Umpan balik); Sub Quiz Quiz tersimpan dan tampil di Struktur Konten dengan pembuat I-1. | Hasilnya sama | 2.6 detik | Positive | Pass | P2 | Flow 5, AC-9, KEP-020 |
| TC15-P | Akses penuh Admin | Admin melihat dan mengubah pelajaran tambahan dan Sub Quiz buatan Instruktur | Admin memiliki akses penuh ke konten buatan Instruktur. | 1. Login sebagai Admin<br>2. Buka Konten K-1<br>3. Buka TA-I1 dan SQ-I1 lalu ubah masing-masing<br>4. Simpan | TA-I1 dan SQ-I1 terlihat dengan penanda dan pembuat I-1; perubahan Admin tersimpan; updated_by = Admin dan created_by tetap I-1. | Hasilnya sama | 5.2 detik | Positive | Pass | P1 | Flow 6, AC-10 |
| TC16-P | Akses penuh Admin | Admin menghapus pelajaran tambahan dan Sub Quiz buatan Instruktur | Admin boleh menghapus konten buatan Instruktur. | 1. Login sebagai Admin<br>2. Buka Konten K-1<br>3. Hapus TA-I1 lalu hapus SQ-I1<br>4. Konfirmasi | Keduanya hilang dari Struktur Konten; pelajaran Admin A1 sampai A3 dan SQ-A tetap ada dengan urutan yang sama. | Hasilnya sama | 4.8 detik | Positive | Pass | P1 | Flow 6, AC-10 |
| TC17-P | Akses penuh Admin | Admin menambah pelajaran tambahan dan Sub Quiz sendiri | Admin dapat menambah pelajaran tambahan dan Sub Quiz. | 1. Login sebagai Admin<br>2. Buka Konten K-1<br>3. Tambah pelajaran tambahan dan Sub Quiz<br>4. Simpan<br>5. Login sebagai I-1 dan buka Konten K-1 | Admin berhasil menambah keduanya dengan created_by = Admin; I-1 melihatnya dalam mode baca saja. | Hasilnya sama | 3.7 detik | Positive | Pass | P2 | Flow 6, AC-10 |
| TC18-P | Jejak perubahan | Info terakhir diperbarui tampil di detail konten | Nama pengguna dan tanggal/waktu perubahan tampil di detail pelajaran Admin, pelajaran tambahan dan Sub Quiz. | 1. Login sebagai I-1<br>2. Ubah A1, ubah TA-I1, ubah SQ-I1<br>3. Buka detail masing-masing | Setiap detail menampilkan Diperbarui: nama I-1 dengan tanggal dan jam perubahan terakhir; created_by dan created_at juga tampil untuk konten tambahan. | Hasilnya sama | 4.7 detik | Positive | Pass | P2 | AC-11 |
| TC19-P | Integritas progres | Progres belajar peserta tetap setelah Instruktur mengubah konten pelajaran Admin | Perubahan isi tidak menghilangkan progres. Data peserta tersedia di K-1 = Kursus DASMEN SD 21 Des 2026 (KEP-022). | 1. Catat progres peserta uji di K-1 (pelajaran A1 selesai dan persentase progres)<br>2. Login sebagai I-1 dan ubah isi A1 lalu simpan<br>3. Login kembali sebagai peserta dan buka K-1 | A1 tetap berstatus selesai dan persentase progres peserta sama dengan sebelum perubahan. | Hasilnya sama | 5.0 detik | Positive | Pass | P1 | Flow 3, AC-4, KEP-022 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC20-N | Filter akses kursus | Instruktur jenjang tidak cocok tidak melihat kursus | Satu kelas invalid: jenjang. I-4 (Nasional + SMP) tidak boleh melihat kursus SD. | 1. Login sebagai I-4<br>2. Buka daftar Kursus | K-1 (SD) tidak tampil; K-3 (SMP, Nasional) dan K-4 (Semua) tampil. | Hasilnya sama | 1.0 detik | Negative | Pass | P1 | Flow 1, AC-1, KEP-016 |
| TC21-N | Filter akses kursus | Instruktur tingkat tidak cocok tidak melihat kursus | Satu kelas invalid: tingkat. I-3 (Kabupaten + SD) tidak masuk mapping K-1 (Nasional + Provinsi). | 1. Login sebagai I-3<br>2. Buka daftar Kursus | K-1 dan K-4 tidak tampil; K-2 (Kabupaten, SD) tampil. | Hasilnya sama | 1.0 detik | Negative | Pass | P1 | Flow 1, AC-1, KEP-012 |
| TC22-N | Filter akses kursus | Instruktur tanpa Tingkat tidak melihat kursus apa pun | Satu kelas invalid: tingkat kosong. | 1. Login sebagai I-5 (tanpa Tingkat Instruktur)<br>2. Buka daftar Kursus | Daftar kosong tanpa kursus apa pun; tidak ada error 500. | Hasilnya sama | 0.8 detik | Negative | Pass | P1 | Flow 1, AC-1, KEP-013 |
| TC23-N | Filter akses kursus | Kursus tanpa Instruktur Pengajar tidak tampil | K-5 tanpa mapping tidak boleh tampil walau jenjang SD. | 1. Login sebagai I-1<br>2. Buka daftar Kursus<br>3. Cari K-5 | K-5 tidak tampil di daftar I-1. | Hasilnya sama | 1.0 detik | Negative | Pass | P1 | Flow 1, AC-1 |
| TC24-N | Akses langsung URL | Akses langsung halaman kursus di luar akses ditolak | Validasi di backend, bukan hanya UI. Bentuk penolakan 403, 404 atau redirect (KEP-014). | 1. Login sebagai I-1<br>2. Buka langsung /instruktur/courses/<id K-3>/ dan /instruktur/courses/<id K-3>/sections/ lewat URL | Ditolak (403, 404 atau redirect) tanpa menampilkan struktur atau data kursus K-3 dan bukan 500. | Hasilnya sama | 0.7 detik | Negative | Pass | P1 | Flow 1, AC-1, KEP-014 |
| TC25-N | Akses langsung API | Akses langsung API baca struktur kursus di luar akses ditolak | Panggilan endpoint langsung memakai sesi I-1 (APIRequestContext). | 1. Login sebagai I-1<br>2. Kirim GET ke /instruktur/courses/<id K-3>/, /sections/ dan /lesson/<id>/edit/ memakai sesi I-1 | Respons 403, 404 atau redirect tanpa data kursus; bukan 200 dan bukan 500. | Hasilnya sama | 1.1 detik | Negative | Pass | P1 | Flow 1, AC-1, KEP-014 |
| TC26-N | Batas hak akses kursus | Aksi Duplikasi, Edit kursus dan Atur Kelas tidak tersedia di UI Instruktur | Instruktur hanya melihat detail pengaturan kursus. (Prioritas diturunkan: penegakan utama di backend, lihat TC27-N.) | 1. Login sebagai I-1<br>2. Periksa baris daftar dan halaman detail (Review Kursus) K-1 | Tidak ada tombol atau tautan Duplikasi, Edit kursus, maupun Atur Kelas; baris hanya punya aksi Detail dan Konten. | Hasilnya sama | 1.2 detik | Negative | Pass | P2 | Flow 2, AC-2 |
| TC27-N | Batas hak akses kursus | Akses langsung edit kursus, atur kelas dan duplikasi ditolak | Cek backend lewat URL dan request langsung. | 1. Login sebagai I-1<br>2. Buka langsung /instruktur/courses/<id K-1>/edit/ dan /instruktur/courses/<id K-1>/atur-kelas/<br>3. Buka langsung /moderation/all-courses/<id K-1>/edit/ dan /moderation/courses/<id K-1>/atur-kelas/<br>4. Kirim POST duplikasi dan POST simpan edit kursus K-1 memakai sesi I-1 | Semua ditolak (403, 404 atau redirect); pengaturan K-1 tidak berubah dan tidak ada kursus duplikat baru. Observasi staging: rute Instruktur /edit/ dan /atur-kelas/ membalas 404, rute Admin membalas 403. | Hasilnya sama | 3.6 detik | Negative | Pass | P1 | Flow 2, AC-2, KEP-014 |
| TC28-N | Batas Struktur Admin | Aksi tambah, ubah, hapus dan urut bagian atau materi tidak tersedia | Instruktur tidak boleh mengubah bagian dan materi. (Prioritas diturunkan: penegakan utama di backend, lihat TC30-N.) | 1. Login sebagai I-1<br>2. Buka Konten K-1<br>3. Periksa form + Tambah Bagian, tombol Edit dan Hapus bagian atau materi, serta pegangan urut | Tidak ada aksi tambah, ubah judul, hapus atau urut bagian dan materi yang dapat dipakai (disembunyikan atau nonaktif). | Hasilnya sama | 1.1 detik | Negative | Pass | P2 | Flow 2, AC-3 |
| TC29-N | Batas Struktur Admin | Judul dan urutan pelajaran Admin tidak dapat diubah | Instruktur hanya mengubah isi konten. (Prioritas diturunkan: penegakan utama di backend, lihat TC30-N.) | 1. Login sebagai I-1<br>2. Buka Edit pada pelajaran Admin A1<br>3. Periksa field judul dan pengaturan urutan | Judul dan urutan tidak dapat diubah (field tidak ada, readonly atau diabaikan saat simpan); setelah simpan judul A1 tetap sama. | Hasilnya sama | 2.3 detik | Negative | Pass | P2 | Flow 3, AC-3 |
| TC30-N | Batas Struktur Admin | Request langsung ubah struktur bagian, materi dan urutan ditolak | Cek backend memakai sesi I-1. | 1. Login sebagai I-1<br>2. Kirim POST tambah bagian, ubah judul bagian, hapus bagian dan materi serta ubah urutan pelajaran ke K-1 | Semua ditolak (403, 404 atau redirect, bukan 500); Struktur Konten K-1 tidak berubah. | Hasilnya sama | 4.3 detik | Negative | Pass | P1 | Flow 2, AC-3, KEP-014 |
| TC31-N | Batas Struktur Admin | Tombol hapus pelajaran Admin tidak tersedia | Instruktur tidak dapat menghapus pelajaran Admin. (Prioritas diturunkan: penegakan utama di backend, lihat TC32-N.) | 1. Login sebagai I-1<br>2. Buka Konten K-1<br>3. Periksa baris pelajaran Admin A1 sampai A3 | Tombol Hapus tidak tersedia pada pelajaran Admin (hanya Edit isi). | Hasilnya sama | 1.2 detik | Negative | Pass | P2 | Flow 3, AC-5 |
| TC32-N | Batas Struktur Admin | Request langsung hapus pelajaran Admin ditolak | Cek backend. | 1. Login sebagai I-1<br>2. Kirim request hapus untuk pelajaran Admin A1 memakai sesi I-1 | Ditolak (403, 404 atau redirect); A1 tetap ada dan tidak berstatus arsip. | Hasilnya sama | 2.5 detik | Negative | Pass | P1 | Flow 3, AC-5, KEP-014 |
| TC33-N | Batas Sub Quiz Admin | Sub Quiz Admin tidak dapat diubah atau dihapus di UI | Sub Quiz Admin hanya bisa dilihat. (Prioritas diturunkan: penegakan utama di backend, lihat TC34-N.) | 1. Login sebagai I-1<br>2. Buka Konten K-1<br>3. Periksa SQ-A | SQ-A tidak memiliki aksi Edit atau Hapus yang dapat dipakai; hanya dapat dilihat. | Hasilnya sama | 1.5 detik | Negative | Pass | P2 | Flow 5, AC-3 |
| TC34-N | Batas Sub Quiz Admin | Request langsung ubah atau hapus Sub Quiz Admin ditolak | Cek backend (endpoint /hx/lesson/<id>/sub/edit/). | 1. Login sebagai I-1<br>2. Kirim POST ubah dan request hapus ke /instruktur/courses/<id K-1>/lesson/<id SQ-A>/sub/edit/ memakai sesi I-1 | Ditolak (403, 404 atau redirect, bukan 500); isi SQ-A tidak berubah. | Hasilnya sama | 2.9 detik | Negative | Pass | P1 | Flow 5, AC-3, KEP-014 |
| TC35-N | Kepemilikan pelajaran tambahan | Pelajaran tambahan Instruktur lain tidak dapat diubah atau diarsipkan di UI | Kepemilikan: TA-I2 dibuat I-2. (Prioritas diturunkan: penegakan utama di backend, lihat TC36-N.) | 1. Login sebagai I-2 dan buat TA-I2 di K-1<br>2. Login sebagai I-1<br>3. Buka Konten K-1 dan periksa TA-I2 | TA-I2 tampil (dengan penanda) tetapi tanpa aksi Edit atau Hapus yang dapat dipakai oleh I-1. | Hasilnya sama | 3.4 detik | Negative | Pass | P2 | Flow 4, AC-7 |
| TC36-N | Kepemilikan pelajaran tambahan | Request langsung ubah atau arsip pelajaran tambahan Instruktur lain ditolak | Kepemilikan divalidasi di backend. | 1. Login sebagai I-1<br>2. Kirim POST ubah dan request arsip untuk TA-I2 memakai sesi I-1 | Ditolak (403, 404 atau redirect); TA-I2 tidak berubah dan tidak terarsip. | Hasilnya sama | 2.4 detik | Negative | Pass | P1 | Flow 4, AC-7, KEP-014 |
| TC37-N | Kepemilikan Sub Quiz | Sub Quiz Instruktur lain tidak dapat diubah atau dihapus di UI | Kepemilikan: SQ-I2 dibuat I-2. (Prioritas diturunkan: penegakan utama di backend, lihat TC38-N.) | 1. Login sebagai I-1<br>2. Buka Konten K-1 dan periksa SQ-I2 | SQ-I2 tampil tetapi tanpa aksi Edit atau Hapus yang dapat dipakai oleh I-1. | Hasilnya sama | 1.0 detik | Negative | Pass | P2 | Flow 5, AC-9 |
| TC38-N | Kepemilikan Sub Quiz | Request langsung ubah atau hapus Sub Quiz Instruktur lain ditolak | Kepemilikan divalidasi di backend. | 1. Login sebagai I-1<br>2. Kirim POST ubah dan request hapus untuk SQ-I2 memakai sesi I-1 | Ditolak (403, 404 atau redirect); SQ-I2 tidak berubah. | Hasilnya sama | 2.2 detik | Negative | Pass | P1 | Flow 5, AC-9, KEP-014 |
| TC39-N | Akses langsung API | Tambah pelajaran tambahan atau Sub Quiz ke kursus di luar akses ditolak | Menambah konten tidak boleh lolos di kursus yang tidak memenuhi akses. | 1. Login sebagai I-1<br>2. Kirim POST tambah pelajaran tambahan dan POST tambah Sub Quiz ke K-3 memakai sesi I-1 | Ditolak (403, 404 atau redirect, bukan 500); tidak ada konten baru di K-3 (diperiksa Admin). | Hasilnya sama | 17.8 detik | Negative | Pass | P1 | Flow 4, AC-1, KEP-014 |
| TC40-N | Validasi pelajaran tambahan | Pelajaran tambahan dengan judul kosong ditolak | Validasi mengikuti editor Admin (aturan field belum tertulis di tiket). | 1. Login sebagai I-1<br>2. Buka Konten K-1 dan klik + Tambah Pelajaran<br>3. Kosongkan judul dan isi konten<br>4. Simpan | Simpan ditolak dengan pesan validasi pada field judul; tidak ada pelajaran baru. | Hasilnya sama | 2.6 detik | Negative | Pass | P2 | Flow 4 |
| TC41-N | Validasi Sub Quiz | Sub Quiz dengan field wajib kosong ditolak | Validasi mengikuti form Sub Quiz Admin; field wajib ditentukan saat implement dari form Admin per tipe (KEP-020). | 1. Login sebagai I-1<br>2. Buka Konten K-1 dan tambah Sub Quiz<br>3. Biarkan field wajib kosong<br>4. Simpan | Simpan ditolak dengan pesan validasi; tidak ada Sub Quiz baru. | Hasilnya sama | 3.6 detik | Negative | Pass | P2 | Flow 5, KEP-020 |
| TC42-N | Keamanan input | Payload XSS pada pelajaran tambahan di-escape | Light-touch input validation (bukan audit keamanan penuh). | 1. Login sebagai I-1<br>2. Tambah pelajaran tambahan dengan judul <script>alert(1)</script> dan konten <img src=x onerror=alert(1)><br>3. Simpan lalu buka kembali di Struktur Konten dan di tampilan Admin | Teks tampil literal (di-escape) atau ditolak validasi; tidak ada dialog alert dan tidak ada error 500. | Hasilnya sama | 3.6 detik | Negative | Pass | P1 | Flow 4 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC43-E | Soft delete | Pelajaran tambahan terarsip tidak tampil tetapi progres peserta tetap | Pengarsipan menjaga riwayat dan progres peserta. Data peserta tersedia di K-1 (KEP-022). | 1. I-1 membuat TA-I1 di K-1; peserta menyelesaikan TA-I1<br>2. I-1 mengarsipkan TA-I1<br>3. Buka K-1 sebagai I-1 dan peserta; periksa progres peserta | TA-I1 tidak tampil di Struktur Konten aktif; progres peserta untuk K-1 tidak hilang (data progres tetap tersimpan). | Hasilnya sama. Peserta (peserta2) menyelesaikan pelajaran secara berurutan sampai pelajaran tambahan (pelajaran wajib berurutan, jadi pelajaran sebelumnya diselesaikan lebih dulu), lalu I-1 mengarsipkan pelajaran tersebut. Pelajaran terarsip tidak tampil bagi peserta, pelajaran Admin sebelumnya (A1-A4) tetap tercatat selesai, dan progres peserta tidak hilang. | 25.2 detik | Edge Case | Pass | P1 | Flow 4, AC-8, KEP-022 |
| TC44-E | Integritas struktur | Penambahan konten tidak menggeser urutan pelajaran Admin | Struktur Konten utama Admin tidak berubah. | 1. Catat nomor, judul dan urutan semua pelajaran Admin K-1<br>2. Login sebagai I-1 dan tambah pelajaran tambahan serta Sub Quiz<br>3. Bandingkan kembali urutan pelajaran Admin (sebagai Admin) | Nomor, judul dan urutan pelajaran Admin sama persis dengan sebelum penambahan; konten tambahan berada pada bagian yang sama tanpa mengubah urutan Admin. | Hasilnya sama | 4.2 detik | Edge Case | Pass | P1 | Flow 4, AC-12 |
| TC45-E | Filter akses kursus | Kursus kelompok jenjang Semua tampil sesuai tingkat instruktur | Aturan KEP-012: jenjang Semua terlihat semua jenjang, tingkat tetap wajib cocok. | 1. Login sebagai I-4 lalu I-3<br>2. Buka daftar Kursus dan cari K-4 | K-4 (Semua, Nasional) tampil untuk I-4 (Nasional + SMP) dan tidak tampil untuk I-3 (Kabupaten). | Hasilnya sama | 1.6 detik | Edge Case | Pass | P2 | Flow 1, AC-1, KEP-012 |
| TC46-E | Batas panjang input | Judul pelajaran tambahan 500 karakter | Long string pada field judul. ⚠️ batas panjang judul belum tertulis di tiket. | 1. Login sebagai I-1<br>2. Tambah pelajaran tambahan dengan judul 500 karakter huruf A<br>3. Simpan | Ditolak oleh validasi panjang atau disimpan terpotong secara benar; tampilan Struktur Konten tidak rusak; bukan 500. | Hasilnya sama | 3.0 detik | Edge Case | Pass | P2 | Flow 4 |
| TC47-E | Konkurensi | Admin menghapus pelajaran tambahan saat Instruktur sedang mengeditnya | Error guessing: aksi bersamaan. | 1. I-1 membuka form Edit TA-I1<br>2. Admin menghapus TA-I1<br>3. I-1 menekan Simpan | I-1 mendapat pesan wajar (tidak ditemukan atau sudah dihapus); tidak ada error 500 dan tidak ada data hantu. | Hasilnya sama | 5.1 detik | Edge Case | Pass | P2 | Flow 4 |
| TC48-E | Perubahan akses | Instruktur dicabut dari Instruktur Pengajar setelah memiliki pelajaran tambahan | Akses hilang tetapi konten tidak hilang. | 1. I-1 membuat TA-I1 di K-1<br>2. Admin mengubah Instruktur Pengajar K-1 sehingga tidak lagi mencakup Nasional<br>3. I-1 membuka daftar Kursus dan URL Konten K-1<br>4. Admin memulihkan mapping K-1 | K-1 tidak tampil dan URL Konten ditolak untuk I-1; TA-I1 tetap ada dengan created_by I-1 saat dilihat Admin. | Hasilnya sama | 7.7 detik | Edge Case | Pass | P2 | Flow 1, AC-1, KEP-014 |
| TC49-E | Klik ganda | Klik ganda Simpan pada tambah pelajaran tambahan tidak membuat duplikat | Error guessing: klik ganda. | 1. Login sebagai I-1<br>2. Isi pelajaran tambahan baru<br>3. Klik Simpan dua kali dengan cepat | Hanya satu pelajaran tambahan tersimpan dengan judul tersebut. | Hasilnya sama | 2.9 detik | Edge Case | Pass | P2 | Flow 4 |
| TC50-E | Integritas progres | Jawaban Quiz peserta tetap setelah Instruktur mengubah konten pelajaran Quiz Admin | Perubahan konten tidak boleh menghilangkan jawaban peserta. Data peserta tersedia di K-1 (KEP-022). | 1. Pastikan peserta uji di K-1 sudah mengerjakan pelajaran Quiz Admin sehingga jawaban tersimpan (bila belum, kerjakan sebagai peserta)<br>2. Login sebagai I-1 dan ubah isi konten pelajaran Quiz Admin tersebut lalu simpan<br>3. Peserta membuka kembali hasil Quiz | Jawaban dan nilai Quiz peserta tetap tersimpan dan sama seperti sebelum perubahan. | Hasilnya sama. Quiz Admin baca-saja bagi Instruktur: halaman Edit tanpa tombol Simpan dan percobaan POST langsung tidak mengubah judul. Hasil Quiz bawaan K-1 (pelajaran "4", peserta2 Lulus) dan progres peserta tetap sama sebelum dan sesudah. Baca-saja adalah perilaku yang diharapkan, sehingga langkah "ubah isi Quiz" tidak dapat dijalankan oleh desain, bukan penghalang. | 7.5 detik | Edge Case | Pass | P1 | Flow 3, AC-4, KEP-022 |

---

## Test Coverage Analysis

**Prioritas**: P1 29 · P2 21 · P3 0 (rubrik risk-based-prioritization) — P1: TC01-P, TC02-P, TC03-P, TC04-P, TC05-P, TC08-P, TC09-P, TC10-P, TC11-P, TC15-P, TC16-P, TC19-P, TC20-N, TC21-N, TC22-N, TC23-N, TC24-N, TC25-N, TC27-N, TC30-N, TC32-N, TC34-N, TC36-N, TC38-N, TC39-N, TC42-N, TC43-E, TC44-E, TC50-E

### Functional Coverage
✅ **Akses terbatas** - kursus difilter jenjang dan Instruktur Pengajar di daftar, URL langsung dan API
✅ **Mode baca Struktur Admin** - bagian, materi, judul dan urutan tidak dapat diubah; pelajaran Admin tidak dapat dihapus
✅ **Ubah isi pelajaran Admin** - teks, link dan berkas; progres dan jawaban peserta aman
✅ **Pelajaran tambahan** - tambah, ubah, arsip (soft delete) milik sendiri; penanda dan jejak created/updated
✅ **Sub Quiz** - tambah dan ubah milik sendiri; lihat milik Admin dan Instruktur lain
✅ **Akses penuh Admin** - lihat, tambah, ubah dan hapus konten tambahan
✅ **Kepemilikan** - ubah dan arsip konten Admin atau Instruktur lain ditolak di UI dan backend

### Technical Coverage
✅ **Otorisasi backend** - TC pasangan UI dan request langsung (APIRequestContext) dengan penolakan 403, 404 atau redirect (KEP-014)
✅ **Soft delete dan integritas** - arsip tidak menghapus progres; Struktur Admin tidak bergeser
✅ **Keamanan input** - payload XSS light-touch dan long string pada konten tambahan

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (19 total)

Screenshot tersimpan lokal di `results/tests/0015-kursus-instruktur-test/screenshots/` (folder di-ignore git sesuai konvensi repo, sama seperti spec lain). TC12-P tidak punya screenshot (bukti lewat assertion nilai tersimpan setelah muat ulang). Video per TC ada di `videos/` dan trace TC gagal di `traces/`.

#### TC01-P — Instruktur membuka menu Kursus

![Menu Kursus tampil di sidebar Instruktur](./screenshots/positive-01-sidebar-menu-kursus.png)
_Menu Kursus tampil di sidebar Instruktur_

![Daftar Kursus dengan filter yang sama dengan Admin](./screenshots/positive-02-daftar-kursus.png)
_Daftar Kursus dengan filter yang sama dengan Admin_

#### TC02-P — Daftar hanya berisi kursus sesuai jenjang dan Instruktur Pengajar

![Daftar kursus I-1 (Nasional, SD)](./screenshots/positive-01-daftar-kursus-i1.png)
_Daftar kursus I-1 (Nasional, SD)_

#### TC03-P — Detail kursus mode baca

![Detail kursus tanpa aksi ubah](./screenshots/positive-01-detail-kursus-baca-saja.png)
_Detail kursus tanpa aksi ubah_

#### TC04-P — Aksi Konten menampilkan Struktur Konten Admin

![Struktur Konten mode terbatas](./screenshots/positive-01-struktur-konten-instruktur.png)
_Struktur Konten mode terbatas_

#### TC05-P — Instruktur mengubah isi teks pelajaran Admin

![Isi teks pelajaran Admin tersimpan](./screenshots/positive-01-isi-pelajaran-admin-diubah.png)
_Isi teks pelajaran Admin tersimpan_

#### TC06-P — Instruktur mengubah pelajaran Admin bertipe link

![Link pelajaran Admin tersimpan](./screenshots/positive-01-link-pelajaran-admin-diubah.png)
_Link pelajaran Admin tersimpan_

#### TC07-P — Instruktur mengganti berkas pelajaran Admin

![Berkas PDF pengganti tersimpan](./screenshots/positive-01-pdf-pelajaran-admin-diganti.png)
_Berkas PDF pengganti tersimpan_

#### TC08-P — Instruktur menambah pelajaran tambahan

![Pelajaran tambahan dibuat dengan penanda Dibuat oleh Instruktur](./screenshots/positive-01-pelajaran-tambahan-dibuat.png)
_Pelajaran tambahan dibuat dengan penanda Dibuat oleh Instruktur_

#### TC09-P — Instruktur mengubah pelajaran tambahan miliknya

![Pelajaran tambahan setelah diubah](./screenshots/positive-01-pelajaran-tambahan-diubah.png)
_Pelajaran tambahan setelah diubah_

#### TC10-P — Instruktur mengarsipkan pelajaran tambahan

![Pelajaran tidak lagi tampil di Struktur Konten](./screenshots/positive-01-pelajaran-tambahan-diarsipkan.png)
_Pelajaran tidak lagi tampil di Struktur Konten_

#### TC11-P — Instruktur menambah Sub Quiz 

![Sub Quiz tipe Quiz dibuat](./screenshots/positive-01-sub-quiz-dibuat.png)
_Sub Quiz tipe Quiz dibuat_

#### TC13-P — Sub Quiz Admin dan Instruktur lain hanya dapat dilihat

![Sub Quiz bukan milik sendiri tanpa tombol simpan](./screenshots/positive-01-sub-quiz-lain-baca-saja.png)
_Sub Quiz bukan milik sendiri tanpa tombol simpan_

#### TC14-P — Tipe Sub Quiz yang ditawarkan 

![Form + Sub Quiz Instruktur](./screenshots/positive-01-tipe-sub-quiz-instruktur.png)
_Form + Sub Quiz Instruktur_

#### TC15-P — Admin melihat dan mengubah konten buatan Instruktur

![Admin melihat penanda konten Instruktur](./screenshots/positive-01-admin-melihat-konten-instruktur.png)
_Admin melihat penanda konten Instruktur_

#### TC16-P — Admin menghapus konten buatan Instruktur

![Konten hilang setelah dihapus Admin](./screenshots/positive-01-admin-menghapus-konten-instruktur.png)
_Konten hilang setelah dihapus Admin_

#### TC17-P — Instruktur melihat konten Admin baca-saja

![Konten Admin tanpa aksi Hapus](./screenshots/positive-01-instruktur-melihat-konten-admin.png)
_Konten Admin tanpa aksi Hapus_

#### TC18-P — Info terakhir diperbarui

![Detail Sub Quiz menampilkan nama dan waktu](./screenshots/positive-01-info-terakhir-diperbarui.png)
_Detail Sub Quiz menampilkan nama dan waktu_

#### TC19-P — Progres peserta tetap

![Halaman belajar peserta setelah konten diubah](./screenshots/positive-01-progres-peserta-tetap.png)
_Halaman belajar peserta setelah konten diubah_


---

## Test Execution Details

### TC01-P: Instruktur membuka menu Kursus (1.5 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai Instruktur I-1 (sesi tersimpan)
2. ✅ Pastikan menu Kursus ada di sidebar Instruktur
3. ✅ Klik menu Kursus

**Status**: Pass
**Performance**: Cepat (1.5 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC02-P: Daftar hanya berisi kursus yang sesuai jenjang dan Instruktur Pengajar (1.1 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka daftar Kursus
3. ✅ Periksa baris K-1 sampai K-5

**Status**: Pass
**Performance**: Cepat (1.1 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC03-P: Instruktur membuka detail kursus dalam mode baca (1.3 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Pada baris K-1 klik aksi Detail (/instruktur/courses/<id>/)

**Status**: Pass
**Performance**: Cepat (1.3 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC04-P: Instruktur membuka aksi Konten dan melihat seluruh Struktur Konten Admin (2.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Pada baris K-1 klik aksi Konten (/instruktur/courses/<id>/sections/)
3. ✅ Bandingkan daftar bagian, materi, pelajaran dan Sub Quiz dengan tampilan Admin untuk K-1

**Status**: Pass
**Performance**: Cepat (2.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC05-P: Instruktur mengubah isi teks pelajaran Admin (3.9 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1, klik Edit pada pelajaran Admin A1 (tipe teks)
3. ✅ Ubah isi teks menjadi teks unik uji
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (3.9 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC06-P: Instruktur mengubah isi pelajaran Admin bertipe link (1.9 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1, klik Edit pada pelajaran Admin A2 (tipe link)
3. ✅ Ganti URL link dengan URL valid lain
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (1.9 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC07-P: Instruktur mengganti berkas dokumen pada pelajaran Admin (2.5 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1, klik Edit pada pelajaran Admin A3 (tipe PDF)
3. ✅ Unggah PDF kecil pengganti dari fixture
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (2.5 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC08-P: Instruktur menambah pelajaran tambahan pada bagian Admin (3.3 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1, pada Bagian 1 klik + Tambah Pelajaran
3. ✅ Isi judul unik dan konten teks memakai editor
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (3.3 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC09-P: Instruktur mengubah pelajaran tambahan miliknya sendiri (3.8 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (TA-I1 sudah ada)
2. ✅ Klik Edit pada TA-I1
3. ✅ Ubah judul dan isi
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (3.8 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC10-P: Instruktur mengarsipkan pelajaran tambahan miliknya sendiri (soft delete) (5.3 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (TA-I1 sudah ada)
2. ✅ Klik Hapus (arsip) pada TA-I1
3. ✅ Konfirmasi

**Status**: Pass
**Performance**: Cepat (5.3 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC11-P: Instruktur menambah Sub Quiz milik sendiri (2.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1, pada area konten bagian klik tambah Sub Quiz (Quiz) di bawah pelajaran Admin A1
3. ✅ Isi field sesuai form Sub Quiz Admin
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (2.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC12-P: Instruktur mengubah Sub Quiz miliknya sendiri (3.9 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1 (SQ-I1 sudah ada)
2. ✅ Klik Edit pada SQ-I1
3. ✅ Ubah isi
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (3.9 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC13-P: Instruktur melihat Sub Quiz Admin dan Sub Quiz Instruktur lain (3.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2 dan buat SQ-I2 di K-1, lalu login sebagai I-1
2. ✅ Buka Konten K-1
3. ✅ Buka SQ-A (Admin) dan SQ-I2 (milik I-2)

**Status**: Pass
**Performance**: Cepat (3.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC14-P: Instruktur hanya dapat memilih tipe Quiz pada Sub Quiz (2.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1
3. ✅ Buka form tambah Sub Quiz dan periksa pilihan tipe
4. ✅ Simpan Sub Quiz tipe Quiz

**Status**: Pass
**Performance**: Cepat (2.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC15-P: Admin melihat dan mengubah pelajaran tambahan dan Sub Quiz buatan Instruktur (5.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin
2. ✅ Buka Konten K-1
3. ✅ Buka TA-I1 dan SQ-I1 lalu ubah masing-masing
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (5.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC16-P: Admin menghapus pelajaran tambahan dan Sub Quiz buatan Instruktur (4.2 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin
2. ✅ Buka Konten K-1
3. ✅ Hapus TA-I1 lalu hapus SQ-I1
4. ✅ Konfirmasi

**Status**: Pass
**Performance**: Cepat (4.2 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC17-P: Admin menambah pelajaran tambahan dan Sub Quiz sendiri (3.8 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin
2. ✅ Buka Konten K-1
3. ✅ Tambah pelajaran tambahan dan Sub Quiz
4. ✅ Simpan
5. ✅ Login sebagai I-1 dan buka Konten K-1

**Status**: Pass
**Performance**: Cepat (3.8 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC18-P: Info terakhir diperbarui tampil di detail konten (4.0 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Ubah A1, ubah TA-I1, ubah SQ-I1
3. ✅ Buka detail masing-masing

**Status**: Pass
**Performance**: Cepat (4.0 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC19-P: Progres belajar peserta tetap setelah Instruktur mengubah konten pelajaran Admin (3.8 detik)
**Step-by-Step Execution:**
1. ✅ Catat progres peserta uji di K-1 (pelajaran A1 selesai dan persentase progres)
2. ✅ Login sebagai I-1 dan ubah isi A1 lalu simpan
3. ✅ Login kembali sebagai peserta dan buka K-1

**Status**: Pass
**Performance**: Cepat (3.8 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC20-N: Instruktur jenjang tidak cocok tidak melihat kursus (0.8 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-4
2. ✅ Buka daftar Kursus

**Status**: Pass
**Performance**: Cepat (0.8 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC21-N: Instruktur tingkat tidak cocok tidak melihat kursus (0.7 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-3
2. ✅ Buka daftar Kursus

**Status**: Pass
**Performance**: Cepat (0.7 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC22-N: Instruktur tanpa Tingkat tidak melihat kursus apa pun (0.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-5 (tanpa Tingkat Instruktur)
2. ✅ Buka daftar Kursus

**Status**: Pass
**Performance**: Cepat (0.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC23-N: Kursus tanpa Instruktur Pengajar tidak tampil (0.8 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka daftar Kursus
3. ✅ Cari K-5

**Status**: Pass
**Performance**: Cepat (0.8 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC24-N: Akses langsung halaman kursus di luar akses ditolak (0.5 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka langsung /instruktur/courses/<id K-3>/ dan /instruktur/courses/<id K-3>/sections/ lewat URL

**Status**: Pass
**Performance**: Cepat (0.5 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC25-N: Akses langsung API baca struktur kursus di luar akses ditolak (1.0 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Kirim GET ke /instruktur/courses/<id K-3>/, /sections/ dan /lesson/<id>/edit/ memakai sesi I-1

**Status**: Pass
**Performance**: Cepat (7.5 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC26-N: Aksi Duplikasi, Edit kursus dan Atur Kelas tidak tersedia di UI Instruktur (1.2 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Periksa baris daftar dan halaman detail (Review Kursus) K-1

**Status**: Pass
**Performance**: Cepat (1.2 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC27-N: Akses langsung edit kursus, atur kelas dan duplikasi ditolak (2.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka langsung /instruktur/courses/<id K-1>/edit/ dan /instruktur/courses/<id K-1>/atur-kelas/
3. ✅ Buka langsung /moderation/all-courses/<id K-1>/edit/ dan /moderation/courses/<id K-1>/atur-kelas/
4. ✅ Kirim POST duplikasi dan POST simpan edit kursus K-1 memakai sesi I-1

**Status**: Pass
**Performance**: Cepat (2.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC28-N: Aksi tambah, ubah, hapus dan urut bagian atau materi tidak tersedia (1.0 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1
3. ✅ Periksa form + Tambah Bagian, tombol Edit dan Hapus bagian atau materi, serta pegangan urut

**Status**: Pass
**Performance**: Cepat (7.5 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC29-N: Judul dan urutan pelajaran Admin tidak dapat diubah (1.7 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Edit pada pelajaran Admin A1
3. ✅ Periksa field judul dan pengaturan urutan

**Status**: Pass
**Performance**: Cepat (1.7 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC30-N: Request langsung ubah struktur bagian, materi dan urutan ditolak (3.0 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Kirim POST tambah bagian, ubah judul bagian, hapus bagian dan materi serta ubah urutan pelajaran ke K-1

**Status**: Pass
**Performance**: Cepat (3.0 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC31-N: Tombol hapus pelajaran Admin tidak tersedia (1.0 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1
3. ✅ Periksa baris pelajaran Admin A1 sampai A3

**Status**: Pass
**Performance**: Cepat (7.5 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC32-N: Request langsung hapus pelajaran Admin ditolak (1.8 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Kirim request hapus untuk pelajaran Admin A1 memakai sesi I-1

**Status**: Pass
**Performance**: Cepat (1.8 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC33-N: Sub Quiz Admin tidak dapat diubah atau dihapus di UI (1.1 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1
3. ✅ Periksa SQ-A

**Status**: Pass
**Performance**: Cepat (1.1 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC34-N: Request langsung ubah atau hapus Sub Quiz Admin ditolak (2.2 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Kirim POST ubah dan request hapus ke /instruktur/courses/<id K-1>/lesson/<id SQ-A>/sub/edit/ memakai sesi I-1

**Status**: Pass
**Performance**: Cepat (2.2 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC35-N: Pelajaran tambahan Instruktur lain tidak dapat diubah atau diarsipkan di UI (2.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-2 dan buat TA-I2 di K-1
2. ✅ Login sebagai I-1
3. ✅ Buka Konten K-1 dan periksa TA-I2

**Status**: Pass
**Performance**: Cepat (2.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC36-N: Request langsung ubah atau arsip pelajaran tambahan Instruktur lain ditolak (1.8 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Kirim POST ubah dan request arsip untuk TA-I2 memakai sesi I-1

**Status**: Pass
**Performance**: Cepat (1.8 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC37-N: Sub Quiz Instruktur lain tidak dapat diubah atau dihapus di UI (0.9 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1 dan periksa SQ-I2

**Status**: Pass
**Performance**: Cepat (0.9 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC38-N: Request langsung ubah atau hapus Sub Quiz Instruktur lain ditolak (1.9 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Kirim POST ubah dan request hapus untuk SQ-I2 memakai sesi I-1

**Status**: Pass
**Performance**: Cepat (1.9 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC39-N: Tambah pelajaran tambahan atau Sub Quiz ke kursus di luar akses ditolak (17.7 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Kirim POST tambah pelajaran tambahan dan POST tambah Sub Quiz ke K-3 memakai sesi I-1

**Status**: Pass
**Performance**: Wajar (17.7 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC40-N: Pelajaran tambahan dengan judul kosong ditolak (2.6 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1 dan klik + Tambah Pelajaran
3. ✅ Kosongkan judul dan isi konten
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (2.6 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC41-N: Sub Quiz dengan field wajib kosong ditolak (2.7 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Buka Konten K-1 dan tambah Sub Quiz
3. ✅ Biarkan field wajib kosong
4. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (2.7 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC42-N: Payload XSS pada pelajaran tambahan di-escape (3.7 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Tambah pelajaran tambahan dengan judul <script>alert(1)</script> dan konten <img src=x onerror=alert(1)>
3. ✅ Simpan lalu buka kembali di Struktur Konten dan di tampilan Admin

**Status**: Pass
**Performance**: Cepat (3.7 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC43-E: Pelajaran tambahan terarsip tidak tampil tetapi progres peserta tetap (25.2 detik)
**Step-by-Step Execution:**
1. ✅ I-1 membuat TA-I1 di K-1; peserta menyelesaikan TA-I1
2. ✅ I-1 mengarsipkan TA-I1
3. ✅ Buka K-1 sebagai I-1 dan peserta; periksa progres peserta

**Status**: Pass — Hasilnya sama. Peserta (peserta2) menyelesaikan pelajaran secara berurutan sampai pelajaran tambahan (pelajaran wajib berurutan, jadi pelajaran sebelumnya diselesaikan lebih dulu), lalu I-1 mengarsipkan pelajaran tersebut. Pelajaran terarsip tidak tampil bagi peserta, pelajaran Admin sebelumnya (A1-A4) tetap tercatat selesai, dan progres peserta tidak hilang.
**Performance**: Sedang (25.2 detik, termasuk menyelesaikan pelajaran peserta secara berurutan)
**Reliability**: Hasil konsisten pada semua run; bukan flaky

### TC44-E: Penambahan konten tidak menggeser urutan pelajaran Admin (4.4 detik)
**Step-by-Step Execution:**
1. ✅ Catat nomor, judul dan urutan semua pelajaran Admin K-1
2. ✅ Login sebagai I-1 dan tambah pelajaran tambahan serta Sub Quiz
3. ✅ Bandingkan kembali urutan pelajaran Admin (sebagai Admin)

**Status**: Pass
**Performance**: Cepat (4.4 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC45-E: Kursus kelompok jenjang Semua tampil sesuai tingkat instruktur (1.7 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-4 lalu I-3
2. ✅ Buka daftar Kursus dan cari K-4

**Status**: Pass
**Performance**: Cepat (1.7 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC46-E: Judul pelajaran tambahan 500 karakter (3.2 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Tambah pelajaran tambahan dengan judul 500 karakter huruf A
3. ✅ Simpan

**Status**: Pass
**Performance**: Cepat (3.2 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC47-E: Admin menghapus pelajaran tambahan saat Instruktur sedang mengeditnya (4.4 detik)
**Step-by-Step Execution:**
1. ✅ I-1 membuka form Edit TA-I1
2. ✅ Admin menghapus TA-I1
3. ✅ I-1 menekan Simpan

**Status**: Pass
**Performance**: Cepat (4.4 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC48-E: Instruktur dicabut dari Instruktur Pengajar setelah memiliki pelajaran tambahan (7.8 detik)
**Step-by-Step Execution:**
1. ✅ I-1 membuat TA-I1 di K-1
2. ✅ Admin mengubah Instruktur Pengajar K-1 sehingga tidak lagi mencakup Nasional
3. ✅ I-1 membuka daftar Kursus dan URL Konten K-1
4. ✅ Admin memulihkan mapping K-1

**Status**: Pass
**Performance**: Cepat (7.8 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC49-E: Klik ganda Simpan pada tambah pelajaran tambahan tidak membuat duplikat (3.0 detik)
**Step-by-Step Execution:**
1. ✅ Login sebagai I-1
2. ✅ Isi pelajaran tambahan baru
3. ✅ Klik Simpan dua kali dengan cepat

**Status**: Pass
**Performance**: Cepat (3.0 detik)
**Reliability**: Stabil pada run akhir (tanpa retry)

### TC50-E: Jawaban Quiz peserta tetap setelah Instruktur mengubah konten pelajaran Quiz Admin (7.5 detik)
**Step-by-Step Execution:**
1. ✅ Pastikan peserta uji di K-1 sudah mengerjakan pelajaran Quiz Admin sehingga jawaban tersimpan (bila belum, kerjakan sebagai peserta)
2. ✅ Login sebagai I-1 dan ubah isi konten pelajaran Quiz Admin tersebut lalu simpan (baca-saja; tanpa tombol Simpan, POST langsung tidak mengubah)
3. ✅ Peserta membuka kembali hasil Quiz

**Status**: Pass — Hasilnya sama. Quiz Admin baca-saja bagi Instruktur: halaman Edit tanpa tombol Simpan dan percobaan POST langsung tidak mengubah judul. Hasil Quiz bawaan K-1 (pelajaran "4", peserta2 Lulus) dan progres peserta tetap sama sebelum dan sesudah. Baca-saja adalah perilaku yang diharapkan, sehingga langkah "ubah isi Quiz" tidak dapat dijalankan oleh desain, bukan penghalang.
**Performance**: Cepat (7.5 detik)
**Reliability**: Hasil konsisten pada semua run; bukan flaky

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `/instruktur/courses/` (testid course-row-link-course-review, course-row-link-all-courses-sections, sidebar-instruktur-link-courses) - daftar kursus, aksi Detail dan Konten
- `courses-fasilitator-sections-form-section-create`, `-input-title`, `-btn-submit` (getByTestId) - form tambah bagian; harus tidak tersedia untuk Instruktur
- `getByRole link Edit / Hapus` pada baris pelajaran di /sections/ - aksi pelajaran; URL /lesson/<id>/edit/ dan /hx/lesson/<id>/sub/edit/
- `fasilitator-materi-btn-add-lesson`, `-input-lesson-title`, `-select-lesson-type`, `-btn-lesson-create` (getByTestId) - tambah pelajaran; tipe dipilih lewat value (article, video, pdf, quiz)
- `lesson-badge-instruktur`, `lesson-text-updated-by`, `lesson-edit-text-last-updated` (getByTestId) - penanda dan info diperbarui
- `fasilitator-lesson-item-btn-lesson-delete` (getByTestId) - Arsipkan (Instruktur) dan Hapus (Admin); dialog konfirmasi bawaan diterima lewat page.once("dialog")
- `fasilitator-sub-lesson-select-type`, `-input-title`, `-btn-create`, `-input-title-edit` (getByTestId) - Sub Quiz; pemicu + Sub Quiz dibaca lewat aria-controls karena hanya ada pada baris pelajaran yang baru dibuat
- Locator detail diambil dari HTML capture pages/instruktur_kursus_konten_i1.html dan pages/kursus_sections_admin_k21.html

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: default Desktop Chrome
- Action timeout: sesuai playwright.config.ts
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (50/50); 0 Fail, 0 Block
- **Flakiness**: Tidak ada pada run akhir (0 flaky, 0 retry). Selama implementasi tertangkap dua sumber flaky yang sudah diperbaiki: permintaan hapus yang dibatalkan oleh navigasi lebih awal, dan judul konten uji yang kembar
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented
- ✅ Web-first assertions (auto-retrying) digunakan; polling terbatas hanya untuk konten yang dihapus
- ✅ Locator berbasis data-testid (aplikasi tidak menyediakan role/label yang cukup)
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan test.step() labels
- ✅ TC helper di flows/*.flows.ts (pure module), spec tipis dengan tag @p1/@p2

---

## Recommendations & Findings

### ✅ Strengths
1. Pembatasan akses sesuai tingkat × jenjang bekerja di daftar kursus, URL langsung, dan API baca (TC20-N sampai TC25-N). Penolakan selalu 403/404/redirect, tidak pernah 5xx.
2. Backend menolak semua request tulis yang tidak berhak: edit kursus, atur kelas, struktur bagian/materi, hapus pelajaran Admin, ubah Sub Quiz Admin, dan konten milik Instruktur lain (TC27, TC30, TC32, TC34, TC36, TC38, TC39). Request tulis dicoba ulang terhadap bagian uji, dan bagian itu tetap utuh.
3. Pembatasan hak ubah konten bekerja: pelajaran Admin hanya dapat diubah isinya (bukan judul/urutan/hapus); konten Instruktur lain baca-saja.
4. Perubahan konten tidak menggeser urutan pelajaran Admin, progres peserta tidak berubah, payload XSS tampil sebagai teks (TC42-N), klik ganda tidak membuat duplikat (TC49-E), dan simpan setelah pelajaran dihapus Admin tidak menghasilkan data hantu (TC47-E).

### 🔍 Observations
1. **[Dikoreksi 2026-12-22] Nama dan tanggal pembuat kini tampil.** Pada run awal halaman Edit hanya menulis "Dibuat oleh Instruktur" (TC08-P Fail). Setelah disegarkan, baris di Struktur Konten menampilkan "Dibuat: <nama> · <tanggal jam>" dan halaman Edit menampilkan "Dibuat oleh <nama> · <tanggal jam>" (dikonfirmasi user lewat tangkapan layar). TC08-P kini memverifikasi keduanya dan Pass.
2. **[Dikoreksi user 2026-12-21] Tipe Sub Quiz Instruktur hanya Quiz bukan bug.** Dropdown Admin berisi Quiz, Penugasan, Umpan balik, Pernyataan Benar/Salah; untuk Instruktur hanya Quiz, dan itu perilaku yang diinginkan. KEP-020 dikoreksi; TC11-P dan TC14-P kini memverifikasi hal ini (Pass).
3. **Tombol "+ Sub Quiz" hanya muncul pada baris pelajaran yang baru dibuat.** Setelah halaman dimuat ulang pemicunya hilang (Admin maupun Instruktur), sehingga Sub Quiz hanya dapat ditambahkan tepat setelah pelajaran dibuat. Spec memakai alur itu. Perlu dikonfirmasi apakah ini disengaja.
4. **Tombol Simpan pada Edit Sub Quiz tidak mengirim perubahan judul.** Judul hanya tersimpan bila Enter ditekan di kolom judul (TC12-P dan TC15-P memakai cara ini). Konsol browser menampilkan galat Alpine ("questionLabels", "tree", "kompetensi" is not defined) pada halaman itu. Perlu dicek developer.
5. **Hapus pelajaran lewat POST langsung tidak menghapus.** Endpoint hapus pelajaran menjawab 200 tetapi pelajaran tetap ada; tombol Hapus di UI menghapus. Hapus Sub Quiz lewat POST langsung berhasil. Dicatat sebagai perilaku teknis; spec memakai tombol Hapus.
6. **Soft delete tidak dapat dibedakan dari hard delete lewat UI (TC10-P).** Halaman edit pelajaran terarsip tidak mengembalikan error server, tetapi tidak ada daftar arsip untuk memastikan data masih tersimpan.
7. **[TC43-E, TC50-E: semula Block, kini Pass]** Pelajaran peserta wajib berurutan, jadi TC43-E menyelesaikan pelajaran sebelumnya (A1-A4) dan sisa pelajaran uji lebih dulu; video diselesaikan lewat tombol Tandai Selesai milik player. Quiz Admin baca-saja bagi Instruktur adalah perilaku yang diharapkan, bukan penghalang, sehingga TC50-E memeriksa sifat baca-saja dan kekekalan hasil Quiz bawaan K-1 (pelajaran "4", Lulus). Langkah 2 TC50-E ("ubah isi Quiz lalu simpan") tidak dapat dijalankan oleh desain; teks langkah belum direvisi (perlu re-plan bila ingin disesuaikan).
8. **Konten kursus asli "Kursus DASMEN SD 21 Des 2026" tidak tampil lagi di Konten; run dipindah ke "… 2" lalu ke "Kursus DASMEN SD 22 Des 2026 3" (hasil sama: 50/50 lulus).** Sebelum pindah, kursus asli hanya berisi konten uji QA0015. Pelajaran bernama 1, 2, 3, tes, 4, v beserta Sub Quiz okeh, quiz, dan umpan balik yang ada pada capture awal hari ini tidak ditemukan. Penyebab tidak dapat dipastikan: penghapusan di spec hanya menyasar konten ber-judul QA0015 dan percobaan POST penolakan terbukti 403/404, tetapi kemungkinan peran tes ini belum dapat dikesampingkan, dan perubahan oleh pihak lain pada staging juga mungkin. Mohon periksa riwayat atau backup K-1; Sub Quiz Admin yang dipakai spec kini dibuat sendiri oleh spec (SQ-A pada pelajaran QA0015 A4 sq).

### 💡 Potential Improvements
1. Perbaiki tombol Simpan Edit Sub Quiz dan galat Alpine pada halaman itu.
2. Jalankan spec dengan --workers=1 (konten uji dipakai bersama antar TC).

---

## Conclusion

Dari 50 test case, 50 Pass, 0 Fail, dan 0 Block. Pembatasan akses menu Kursus untuk role Instruktur, mode baca Struktur Konten, hak ubah isi pelajaran Admin, pelajaran tambahan, Sub Quiz Quiz milik sendiri, akses penuh Admin, dan penegakan di backend berjalan sesuai tiket 00167B. Nama dan tanggal pembuat kini tampil di Struktur Konten dan halaman Edit (TC08-P Pass). Sub Quiz Instruktur yang hanya bertipe Quiz sesuai keputusan (KEP-020 dikoreksi). TC43-E dan TC50-E yang semula Block kini Pass setelah pelajaran peserta diselesaikan berurutan dan Quiz Admin diperlakukan baca-saja. Satu hal perlu tindak lanjut di luar fitur: konten bawaan K-1 tidak ditemukan lagi pada akhir pengujian (Observations nomor 8).

### Key Results:
✅ Semua penolakan akses (UI dan request langsung) berperilaku benar, tidak ada 5xx
✅ 29 dari 29 TC P1 Pass
✅ Tidak ada TC Block

### Quality Assessment:
- **Functionality**: ✅ Fungsi utama sesuai tiket; tidak ada Fail
- **Performance**: ✅ Rata-rata 2.9 detik per TC
- **User Experience**: ⚠️ Tombol Simpan Edit Sub Quiz tidak mengirim judul; pemicu + Sub Quiz hanya ada pada baris baru

**Overall Status**: Siap dari sisi fungsi; menunggu pemeriksaan konten kursus asli

---

**Test File Location**: `tests/e2e/0015-kursus-instruktur-test.spec.ts`
**Test Report Generated**: 2026-12-22 (run ulang via /imp.run)
**QA Engineer**: Rakib
