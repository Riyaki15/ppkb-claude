# [BUG] Dokumen Panduan Kursus - Unggah PDF menghasilkan Server Error (500) di form Tambah dan Edit Kursus

- Sudah dibuat di Sentric: [0016KM](https://sentric.impstudio.id/ticket/0016KM/) (2026-12-31)
- Tracker: bug
- Prioritas: high
- Environment: staging
- Tiket terkait: 0015SJ (fitur Dokumen Panduan), 0015U5 (perbaikan PDF Dokumen Panduan)

## Role User
Admin dan Fasilitator

## Current Condition
- Menyimpan form kursus yang berisi Dokumen Panduan bertipe PDF menghasilkan halaman **Server Error (500)**.
- Terjadi di Admin dan Fasilitator, pada Tambah Kursus maupun Edit Kursus.
- Pada Tambah Kursus, kursus tidak terbuat.
- File PDF yang valid dan berukuran di bawah 5 MB tetap gagal.
- Dokumen Panduan bertipe Video YouTube dan teks Informasi Dokumen Panduan tersimpan normal.
- Akibatnya Dokumen Panduan PDF tidak bisa dipakai sama sekali.

## Expected Result
- PDF valid berukuran maksimal 5 MB tersimpan bersama kursus, tanpa Server Error.
- PDF tampil kembali di form Edit serta dapat dilihat dan diunduh dari popup panduan di halaman kursus.
- Bila penyimpanan file gagal, pengguna mendapat pesan yang jelas di form, bukan halaman Server Error.

## Link Halaman
- https://ppkb-pai.internal.impstudio.id/moderation/all-courses/create/
- https://ppkb-pai.internal.impstudio.id/moderation/all-courses/<course_id>/edit/
- https://ppkb-pai.internal.impstudio.id/fasilitator/courses/create/
- https://ppkb-pai.internal.impstudio.id/fasilitator/courses/<course_id>/edit/

## Step to Reproduce
1. Login sebagai Admin.
2. Buka Semua Kursus, lalu Tambah Kursus.
3. Isi Judul, Moda (Daring), Kelompok Jenjang (Semua), dan Instruktur Pengajar (Nasional).
4. Di bagian Dokumen Panduan, klik "+ Tambah Dokumen Panduan", pilih tipe PDF, lalu pilih file PDF di bawah 5 MB.
5. Klik Simpan.
6. Halaman menampilkan "Server Error (500)".

## Evidence
1. Form sebelum disimpan: `screenshots/bug10-1-form-panduan.png`
2. Hasil setelah Simpan: `screenshots/bug10-2-server-error.png`

Terakhir direproduksi 31 Des 2026 pukul 16.36 WIB (bisa dipakai untuk mencari log server).

## Environment
Staging, Chromium 159
