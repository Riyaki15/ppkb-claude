---
description: Konversi hasil /imp.merge-userguide (user-guide/COMPLETE-USER-GUIDE.md) menjadi dokumen Word .docx siap bagi/cetak — sampul, daftar isi otomatis, tiap panduan di halaman baru, tabel, daftar bernomor, catatan, dan screenshot yang diperkecil (JPEG) agar ukuran berkas wajar.
argument-hint: [--asli] [--lebar <px>] [--kualitas <0-1>] [--out <file.docx>]
allowed-tools: Read, Bash, Glob, Skill
---

# /imp.userguide-docx — User Guide Lengkap ke Word (.docx)

Tugas: mengubah `user-guide/COMPLETE-USER-GUIDE.md` (hasil `/imp.merge-userguide`) menjadi `user-guide/COMPLETE-USER-GUIDE.docx`. Command ini **tidak** mengubah isi panduan. Isi Markdown adalah sumber kebenaran; perbaikan isi dilakukan lewat `/imp.userguide` + `/imp.merge-userguide`, bukan di docx.

Bahasa komunikasi: **Indonesia**. Load skill **userguide-docx** dulu.

## Argumen

`$ARGUMENTS` diteruskan ke skrip:
- kosong → gambar diperkecil ke lebar maks 900 px (±150 dpi di lebar teks A4), JPEG kualitas 0,7 — ±67 MB untuk ±950 screenshot
- `--lebar 800 --kualitas 0.55` → ±45 MB, untuk dibagikan; teks kecil masih terbaca tetapi mulai buram
- `--asli` → tanam PNG asli (ukuran berkas ≈ total PNG, bisa ratusan MB — tidak disarankan untuk dibagikan)
- `--lebar <px>` / `--kualitas <0–1>` → atur ulang kompresi
- `--out <file.docx>` → lokasi lain (default di sebelah file .md)

## Langkah

1. **Pastikan sumber ada dan terbaru**
   - `user-guide/COMPLETE-USER-GUIDE.md` tidak ada → arahkan user ke `/imp.merge-userguide` dulu, lalu berhenti.
   - Ada `*-guide.md` yang lebih baru dari `COMPLETE-USER-GUIDE.md` → beri tahu user bahwa hasil merge sudah usang, lalu tawarkan menjalankan `/imp.merge-userguide` dulu. Jangan menjalankannya diam-diam.

2. **Cek** (tanpa menulis berkas):
   ```bash
   node scripts/userguide/to-docx.js --check
   ```
   `! gambar tidak ditemukan` → laporkan path-nya. Penyebab umumnya screenshot yang di-rename/dihapus setelah guide ditulis. Jangan lanjut sebelum user memutuskan.

3. **Konversi**
   ```bash
   node scripts/userguide/to-docx.js $ARGUMENTS
   ```
   Pertama kali, ±950 gambar diperkecil dalam beberapa menit; jalankan di latar belakang bila perlu. Run berikutnya memakai cache `.probe/userguide-docx-cache/`.
   `EBUSY` → berkas sedang dibuka di Word; minta user menutupnya.

4. **Verifikasi** (skill § Verifikasi): semua XML well-formed. Bila Word tersedia, buka read-only lewat COM dan baca jumlah halaman. Word yang menolak membuka berkas = cacat di `scripts/lib/docx.js`; perbaiki, jangan diabaikan.

5. **Lapor**
   ```
   Written for: pengguna aplikasi <app.nama> (panduan pengguna)
   ✅ user-guide/COMPLETE-USER-GUIDE.docx — N panduan, H halaman, G gambar (JPEG ≤ 900 px), M MB
      Sumber: COMPLETE-USER-GUIDE.md (<tanggal>) · Peringatan: <tidak ada | …>
   ```
   Minta user membuka berkasnya untuk cek visual: daftar isi, gambar, dan tabel lebar.

## Aturan
- Hanya baca sumber Markdown dan screenshot; tidak menulis ke `results/` atau `user-guide/*.md`.
- Berkas .docx bisa diregenerasi dan berukuran besar, jadi di-gitignore (`user-guide/*.docx`). Jangan di-commit kecuali user meminta.
- Jangan unggah atau kirim berkasnya ke layanan luar; penyerahan dilakukan user.
