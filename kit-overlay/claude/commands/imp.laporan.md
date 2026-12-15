---
description: Susun Laporan Hasil Pengujian formal (Word .docx + Markdown) — rangkuman seluruh test plan yang sudah dieksekusi untuk klien/PO (deliverable kontrak): ringkasan eksekutif, kesiapan per modul, hasil, cacat, Fail & Block, keputusan PO/BA, risiko, rekomendasi, lampiran. Angka otomatis dari report + devlog; narasi formal lewat scripts/laporan/narasi.json.
argument-hint: [--out <path-tanpa-ekstensi>] [--strict]
allowed-tools: Read, Edit, Write, Bash, Glob, Grep, Skill
---

# /imp.laporan — Laporan Hasil Pengujian (rangkuman seluruh test plan)

Tugas: menyusun dokumen formal yang merangkum hasil **semua test plan yang sudah dieksekusi (FINAL)**. **Tidak** menjalankan test dan **tidak** mengubah report atau devlog.

Pembaca: **klien / Product Owner** — instansi dari `node scripts/lib/kit-config.js --get app.instansi` (kosong → "Product Owner"). Laporan ini deliverable kontrak (mis. KAK: "laporan hasil pengujian"). Bahasa Indonesia formal.

Load skill **qa-laporan-pengujian** dulu. Skill itu memuat struktur bab, aturan kesiapan modul, gaya bahasa, dan gerbang kualitas data.

## Argumen

`$ARGUMENTS`:
- kosong → `<laporan_pengujian.folder>/<YYYYMMDD>-laporan-hasil-pengujian.{docx,md}` (default `results/laporan/`, tanggal WIB)
- `--out <path>` → tulis `<path>.docx` dan `<path>.md` (mis. menimpa versi yang sudah dikirim — tanya user dulu)
- `--strict` → berhenti (exit 1) bila masih ada peringatan. Wajib dipakai untuk versi yang akan diserahkan.

## Langkah

1. **Cek data**
   ```bash
   node scripts/laporan/gen.js --check
   ```
   Baris `! …` = peringatan gerbang kualitas data (skill § Gerbang). Tangani berurutan:
   - **Selisih report ↔ devlog** → tawarkan menyelaraskan devlog (pola `/imp.dashboard` panel Sinkronisasi). Angka laporan dihitung dari report, tetapi devlog yang tidak sinkron menandakan cacat/status yang belum diperbarui.
   - **Kasus uji Fail tanpa penjelasan** → baca bagian Recommendations / Fail di `test-report.md` spec itu dan devlog. Kalau ada cacat bernomor, pastikan baris `Bug #n` menyebut spec + TC. Kalau tidak, kategorikan di `scripts/slide/narrative.json` → `failTc` (sumber yang sama dengan `/imp.slide`). Sebutkan kategori yang Anda pilih ke user karena itu penilaian.
   - **`narasi.json` ditinjau lebih lama dari eksekusi terakhir** → langkah 2.
   - **Lembar pengesahan kosong** → tanya user nama pemeriksa/penyetuju. Jangan mengarang nama.

2. **Tinjau `scripts/laporan/narasi.json`** (teks formal, **tanpa angka**):
   - `sorotan`, `penyebabBlock`, `risiko`, `kesimpulan`, `rekomendasi`: cocokkan dengan devlog (TODO, Catatan temuan, Catatan Environment) dan `docs/keputusan.md`. Buang yang sudah selesai dan tambahkan yang baru.
   - `diluarCakupan`: modul yang belum ada di staging atau audit yang dilaporkan terpisah.
   - `riwayat`: tambahkan baris versi baru bila laporan sebelumnya sudah dikirim. `versi` dan `ditinjau` diperbarui.
   - Gaya bahasa mengikuti skill § Gaya bahasa: tanpa istilah internal (spec, flow, ledger, slot akun, nama akun uji, KEP sebagai jargon).

3. **Generate**
   ```bash
   node scripts/laporan/gen.js [--out <path>] [--strict]
   ```
   `EBUSY` → berkas sedang dibuka di Word; minta user menutupnya. Jangan diam-diam menulis ke nama lain.

4. **Verifikasi**
   - Struktur: semua XML di dalam .docx well-formed (skill § Verifikasi).
   - Bila Microsoft Word tersedia (Windows): buka read-only lewat COM, perbarui daftar isi, ekspor PDF. Jumlah halaman wajar, dan `pdftotext -layout` menampilkan daftar isi berisi nomor halaman. Word yang menolak membuka berkas = XML tidak valid; perbaiki `docx.js`, jangan diabaikan.
   - Angka di ringkasan eksekutif sama dengan JSON output generator dan dashboard (`node scripts/dashboard/gen.js`).

5. **Lapor**
   ```
   Written for: <app.instansi> / Product Owner (deliverable kontrak)
   ✅ Laporan: results/laporan/<file>.docx (+ .md), N halaman, data per <tanggal>
      Rencana uji a/b dieksekusi · Kasus uji N · Lulus/Tidak lulus/Terhambat x/y/z · P1 lulus p%
      Cacat k (terbuka m) · Modul: s siap · c dengan catatan · b belum siap · u belum diuji
      Narasi diubah: <ringkas>
      Peringatan tersisa: <daftar | tidak ada>
   ```
   Minta user membuka .docx untuk cek visual, mengisi tanda tangan, dan (opsional) nomor dokumen di `narasi.json`.

## Aturan
- Angka hanya dari generator. Jangan mengetik angka di `narasi.json`.
- Laporan yang akan diserahkan harus lolos `--strict`. Kalau user tetap ingin menyerahkan dengan peringatan, catat alasannya di `riwayat`.
- Jangan commit, jangan kirim ke pihak luar. Penyerahan dilakukan user.
