# Laporan Regresi Data Master PPKB-PAI

| Keterangan | Isi |
|---|---|
| **Cakupan** | Data Master: Jenjang, Kompetensi, Wilayah, Kategori |
| **Tester** | Rakib |
| **Periode eksekusi** | 2026-12-28 s.d. 2026-12-30 |
| **Environment** | Staging, `https://ppkb-pai.internal.impstudio.id/` |
| **Browser** | Chromium (Desktop Chrome 1280×720), Playwright 1.65.2 |
| **Tanggal rangkuman** | 2026-12-30 |

## Kesimpulan

Dari 166 test case, **160 Pass (96,4%), 2 Fail, dan 4 Block**. Masih ada 2 bug terbuka (1 Medium di Wilayah, 1 Low di Kategori). Bug High di Jenjang sudah diperbaiki dan terverifikasi pada 2026-12-30. Master Dokumen belum diuji.

## Hasil per Modul

| Modul | Tanggal | Total | Pass | Fail | Block | Status |
|---|---|---|---|---|---|---|
| [Jenjang](../tests/0020-master-jenjang-test/test-report.md) | 2026-12-30 | 38 | 37 | 0 | 1 | Lolos, 1 TC Block |
| [Kompetensi](../tests/0021-master-kompetensi-test/test-report.md) | 2026-12-29 | 52 | 52 | 0 | 0 | Lolos |
| [Wilayah](../tests/0022-master-wilayah-test/test-report.md) | 2026-12-29 | 38 | 34 | 1 | 3 | Belum lolos |
| [Kategori](../tests/0023-master-kategori-test/test-report.md) | 2026-12-29 | 38 | 37 | 1 | 0 | Belum lolos (bug Low) |
| **Total** | | **166** | **160** | **2** | **4** | |
| [Dokumen](../tests/0024-master-dokumen-test/test-report.md) | belum dijalankan | 34 | - | - | - | DRAFT, tidak masuk total |

Untuk test case prioritas P1: 60 total, 58 Pass, 0 Fail, 2 Block.

## Bug Terbuka

| Bug | Severity | Modul | Temuan | Tiket |
|---|---|---|---|---|
| #7 (TC08-P) | Medium | Wilayah | Riwayat sinkronisasi tidak memiliki kolom "Diperbarui Oleh" | [0016IT](https://sentric.impstudio.id/ticket/0016IT/) (in review per 2026-12-30) |
| #9 (TC34-E) | Low (usulan) | Kategori | Nama lebih dari 100 karakter menghasilkan Server Error 500, di form Tambah maupun Edit | [0016JL](https://sentric.impstudio.id/ticket/0016JL/) |

## Bug yang Sudah Ditutup

| Bug | Modul | Keterangan |
|---|---|---|
| #5 (TC23-N) | Jenjang | Jenjang yang dipakai Paket Soal bisa dihapus (High). Penghapusan kini ditolak, diverifikasi 2026-12-30. Tiket [0016I8](https://sentric.impstudio.id/ticket/0016I8/) masih in review saat diverifikasi |
| #6 (TC21-P) | Kompetensi | Soal kuis tidak bisa diubah atau dihapus (404). Sudah diperbaiki dan diverifikasi 2026-12-29 dengan akun Admin |
| #8 (TC32-E) | Wilayah | Dicabut, bukan bug. Sinkronisasi berulang ditolak server dengan jeda waktu (KEP-039) |

## Test Case Block

| Test case | Prioritas | Modul | Yang dibutuhkan |
|---|---|---|---|
| TC14-P | P1 | Jenjang | Akun SIAGA guru TK |
| TC23-N | P1 | Wilayah | Bantuan developer untuk membuat SIAGA tidak bisa diakses |
| TC16-P | P2 | Wilayah | Akun level Kabupaten |
| TC38-E | P2 | Wilayah | Akun dengan satminkal kosong |

## Keterbatasan

- Rangkuman ini gabungan hasil run per modul, bukan satu kali run regresi penuh, dan tidak membandingkan hasil dengan baseline.
- Spec `0001` s.d. `0018` (pengujian per tiket) tidak termasuk cakupan.
- Jenjang: penghapusan jenjang terpakai baru diuji pada relasi Paket Soal, belum pada pengguna dan kursus.
- Kompetensi: perbaikan Bug #6 belum diperiksa untuk Fasilitator dan Instruktur. Import setelah kelas dimulai (TC42-N) belum diuji request simpannya.
- Wilayah: semua sinkronisasi menghasilkan 0 data baru, sehingga penambahan data belum teramati.
- Run menyisakan data uji di staging, antara lain kursus "QA0022 Cakupan Wilayah (diedit)" serta kursus QA23 KU-1 dan KU-2.

## Tindak Lanjut

1. Tutup tiket 0016I8 setelah review, dan uji relasi jenjang terpakai ke pengguna dan kursus.
2. Uji ulang Bug #7 (tiket 0016IT, status in review) dengan menjalankan TC08-P.
3. Perbaiki Bug #9 (tiket 0016JL), lalu jalankan ulang TC34-E.
4. Siapkan akun dan bantuan developer untuk 4 test case Block.
5. Konfirmasi ke PO: menghapus kategori induk membuat anaknya menjadi kategori utama tanpa peringatan.
6. Review dan eksekusi plan Master Dokumen (`0024`).
