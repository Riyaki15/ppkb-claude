---
name: userguide-docx
description: Cara mengonversi user guide lengkap hasil /imp.merge-userguide (COMPLETE-USER-GUIDE.md) menjadi Word .docx — subset Markdown yang didukung, pemetaan ke gaya Word, kompresi screenshot lewat canvas Chromium + cache, sampul & daftar isi otomatis, penulis docx bersama scripts/lib/docx.js, dan verifikasi lewat Word. Pakai saat menjalankan /imp.userguide-docx atau saat mengubah scripts/userguide/to-docx.js / scripts/lib/docx.js.
---

# User Guide ke Word (.docx)

Alur: `/imp.userguide` (per fitur) → `/imp.merge-userguide` (`user-guide/COMPLETE-USER-GUIDE.md`) → **`/imp.userguide-docx`** (`COMPLETE-USER-GUIDE.docx`).

Markdown tetap sumber kebenaran. Docx hanya hasil render, jadi isinya tidak pernah diedit langsung.

## File

| File | Peran |
|---|---|
| `scripts/userguide/to-docx.js` | Parser Markdown → model blok → `buildDocx`. Opsi `--check`, `--asli`, `--lebar`, `--kualitas`, `--in`, `--out` |
| `scripts/lib/docx.js` | Penulis WordprocessingML bersama `/imp.laporan` (jszip milik pptxgenjs, tanpa dependency baru) |
| `.probe/userguide-docx-cache/` | Cache JPEG hasil kompresi (gitignored), kunci = path + ukuran + mtime + setelan |

## Pemetaan Markdown → Word

| Markdown | Word |
|---|---|
| H1 pertama (judul dokumen) | Dibuang, diganti **halaman sampul** (Panduan Pengguna, `app.nama`, jumlah panduan, tanggal WIB, instansi) |
| Heading berisi "Daftar Isi" + daftar tautannya | Judul "DAFTAR ISI" + **field TOC** (level 1–2). Daftar tautan anchor dibuang |
| `#` … `####` | Heading1–4. Heading1 = halaman baru (`pageBreakBefore`), jadi setiap "Panduan N" mulai di halaman baru |
| Paragraf (baris berurutan) | Paragraf rata kiri-kanan, baris digabung dengan spasi |
| `> …` (blok berurutan; `>` kosong = paragraf baru) | Gaya **Quote** (garis kiri + latar tipis); `> - x` → "• x" |
| `- ` / `1. ` (indentasi ≥ 2 → level 1, ≥ 6 → level 2) | Daftar Word. Setiap daftar bernomor = instans penomoran sendiri yang mulai dari **angka pertamanya**, sehingga langkah yang terpotong gambar ("1. … [gambar] 2. …") tetap 2, 3, … Butir berpoin di dalam daftar bernomor tetap berpoin (`bullet`) |
| Baris lanjutan berindentasi | Disambung ke butir sebelumnya |
| Tabel GFM | Tabel Word: header berulang di tiap halaman, perataan dari baris `:---:`, lebar kolom ∝ isi terpanjang (6–60), `<br>` → baris baru |
| `![alt](path)` sendirian di satu baris | Gambar di tengah (lebar teks maks, tinggi maks 80% halaman) + **keterangan** (alt) bergaya Caption |
| `---` | Garis tipis. Dilewati bila tepat sebelum H1 atau setelah garis lain |
| `` ``` `` | Blok kode Consolas berlatar |
| `**tebal**`, `*miring*`/`_miring_`, `` `kode` `` | Run tebal / miring / Consolas berlatar. `_x_` hanya dianggap miring bila tidak menempel huruf, jadi `per_page` aman |
| `[teks](https://…)` | Hyperlink eksternal. `[teks](#anchor)` → teks biasa |
| `<nama>` dan teks bersudut lain | Ditampilkan apa adanya (di-escape), bukan HTML |

Gambar di tengah paragraf (bukan sendirian di satu baris) **tidak** didukung dan akan tampil sebagai teks. `--check` menghitung gambar dari baris gambar saja, jadi kalau jumlahnya lebih kecil dari jumlah `![` di berkas, ada gambar inline.

## Gambar

- Screenshot E2E berukuran 1280 px, total ±187 MB untuk ±950 PNG. Screenshot UI padat detail, jadi JPEG tidak mengecil sebanyak foto. Hasil ukur 40 sampel (2026-12-13):

  | Setelan | Perkiraan total |
  |---|---|
  | PNG asli | 187 MB |
  | JPEG 1200 px q0,82 | 125 MB |
  | JPEG 1000 px q0,75 | 83 MB |
  | **JPEG 900 px q0,7 (default)** | **67 MB** |
  | JPEG 800 px q0,55 | 45 MB |
  | PNG diperkecil 800–1000 px | 182–267 MB (lebih besar, jangan dipakai) |

  900 px ≈ 150 dpi di lebar teks A4 (±6,1 inci); teks tabel kecil masih terbaca (dicek visual). Di bawah ±45 MB teks mulai rusak. Kalau perlu lebih kecil lagi, pecah dokumen (belum ada), jangan turunkan kualitas.
- Kompresi memakai **canvas di Chromium headless** (`@playwright/test`), bukan pustaka gambar tambahan. Datanya lokal (data URL); jangan memuat skrip dari CDN. Area transparan diisi putih karena JPEG tidak punya alpha.
- `--asli` menanam PNG asli. Pakai hanya bila kualitas cetak maksimum dibutuhkan; ukurannya ≈ total PNG.
- Cache otomatis invalid bila screenshot berubah (ukuran/mtime) atau setelan berubah. Hapus foldernya untuk mengosongkan cache.
- Ukuran gambar dibaca dari header PNG (IHDR) atau JPEG (SOF) tanpa dependency.

## Verifikasi

1. `--check`: jumlah panduan, heading, daftar, tabel, quote, gambar, dan **gambar yang hilang** (exit 1).
2. Semua part XML dalam .docx well-formed (parse tiap part, mis. DOMParser di Playwright).
3. Word (Windows, COM PowerShell): `Documents.Open(path, $false, $true)` read-only, `DisplayAlerts = 0`, `ComputeStatistics(2)` untuk jumlah halaman. Exception = berkas rusak. Dokumen besar butuh 1–3 menit; bungkus dengan `timeout`.
4. Bila menyentuh `scripts/lib/docx.js`: regenerasi laporan `/imp.laporan` dan bandingkan teks paragraf `word/document.xml` sebelum/sesudah. Teksnya harus identik.

## Jebakan

- Urutan elemen OOXML wajib sesuai skema (lihat komentar di `scripts/lib/docx.js`). Word menolak berkas walau XML well-formed.
- Root `w:document` harus mendeklarasikan namespace `wp`; `a`/`pic` dideklarasikan di elemen gambar.
- Media disimpan `STORE` (tanpa kompresi ulang) karena JPEG/PNG sudah terkompresi. DEFLATE hanya memperlambat proses.
- Berkas .docx di-gitignore (`user-guide/*.docx`), karena besar dan bisa diregenerasi.
