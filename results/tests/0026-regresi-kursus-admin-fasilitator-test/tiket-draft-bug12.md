# [BUG] Dokumen Panduan Kursus - PDF panduan menampilkan Not Found (404) saat dilihat atau diunduh

- Sudah dibuat di Sentric: [0016KO](https://sentric.impstudio.id/ticket/0016KO/) (2026-12-31)
- Tracker: bug
- Prioritas: normal
- Environment: staging
- Tiket terkait: 0016KM (unggah PDF panduan Server Error 500), 0015U5 (perbaikan unduh PDF panduan)

## Role User
Peserta dan Admin

## Current Condition
- Popup Dokumen Panduan menampilkan file PDF dengan tombol Lihat dan Unduh.
- Klik Lihat maupun Unduh menghasilkan halaman **Not Found (404)**.
- Terjadi pada akun Peserta maupun Admin.
- Link video YouTube dan teks informasi di popup yang sama tampil normal.
- Ditemukan pada "Kursus buat panduan". Dari 40 kursus di katalog peserta, hanya kursus ini yang memiliki PDF panduan.

## Expected Result
- Lihat menampilkan isi PDF.
- Unduh mengunduh file PDF.
- Bila file sudah tidak tersedia, pengguna mendapat pesan yang jelas, bukan halaman Not Found.

## Link Halaman
- https://ppkb-pai.internal.impstudio.id/courses/kursus-buat-panduan/
- https://ppkb-pai.internal.impstudio.id/courses/kursus-buat-panduan/panduan/cc8ad3df-337c-4e66-be9d-d2458ebd4c3f/
- https://ppkb-pai.internal.impstudio.id/courses/kursus-buat-panduan/panduan/cc8ad3df-337c-4e66-be9d-d2458ebd4c3f/?download=1

## Step to Reproduce
1. Login sebagai Peserta.
2. Buka halaman "Kursus buat panduan". Popup Dokumen Panduan muncul.
3. Klik Lihat pada file PDF.
4. Halaman menampilkan "Not Found".
5. Kembali, lalu klik Unduh. Hasilnya sama.

## Evidence
1. Popup Dokumen Panduan: `screenshots/bug12-1-popup.png`
2. Hasil setelah klik Lihat: `screenshots/bug12-2-404.png`

Terakhir direproduksi 31 Des 2026 pukul 16.47 WIB.

## Environment
Staging, Chromium 159
