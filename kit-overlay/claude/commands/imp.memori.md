---
description: "Catat & rawat memori session Claude (auto-memory per project): ringkas session ini ke berkas memori (keputusan, koreksi, status akun/data, jebakan teknis), daftar/cari catatan, dan rapikan catatan usang/ganda — hapus & gabung hanya dengan persetujuan."
argument-hint: "[ringkas | list [user|feedback|project|reference] | cari <kata> | rapikan]"
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Skill, AskUserQuestion
---

# /imp.memori — Memori Session Claude

Tugas: menjaga memori lintas session (folder auto-memory Claude Code untuk project ini, indeks `MEMORY.md`) tetap
lengkap, benar, dan ringkas. Bahasa komunikasi: **Indonesia**. Load skill **qa-memori** dulu.

Skrip `scripts/memori/memori.js` **hanya membaca** (lokasi folder, daftar, cari, lint). Penulisan memori dilakukan
dengan Write/Edit mengikuti format di skill — satu berkas = satu fakta, lalu satu baris di `MEMORY.md`.

## Argumen

`$ARGUMENTS`:
- kosong atau `ringkas` → rangkum session ini ke memori
- `list [tipe]` → daftar catatan (opsional disaring tipe)
- `cari <kata…>` → cari catatan
- `rapikan` → lint + usulan perbaikan

## Mode ringkas

1. `node scripts/memori/memori.js dir` → folder memori. Baca `MEMORY.md`.
2. Tinjau percakapan session ini (termasuk ringkasan compaction) dan kumpulkan **kandidat** yang lolos saringan skill
   § Apa yang dicatat: keputusan user/PO/BA, koreksi cara kerja, konfirmasi pendekatan, status akun/data staging yang
   berubah, jebakan teknis yang tidak tercatat di repo, rujukan eksternal (URL/tiket).
3. Untuk tiap kandidat, `node scripts/memori/memori.js cari <kata kunci>` → putuskan **baru** / **perbarui berkas X** /
   **lewati** (sudah tercatat di memori, CLAUDE.md, devlog, `docs/keputusan.md`, atau kode).
4. Tampilkan usulan sebagai tabel ringkas (aksi · name · tipe · isi satu baris), lalu AskUserQuestion:
   "Simpan semua (Recommended)" / "Pilih sebagian" / "Batal". Pilih sebagian → tanya butir mana (multiSelect, maks 4
   per pertanyaan; sisanya lewat "Other").
5. Tulis berkas & baris indeks sesuai skill. Catatan yang terbukti salah/usang oleh session ini → usulkan hapus/ubah di
   langkah 4, jangan diam-diam.
6. `node scripts/memori/memori.js lint` — error harus 0.

## Mode list / cari

```bash
node scripts/memori/memori.js list [--type <tipe>]
node scripts/memori/memori.js cari <kata…>
```
Sajikan hasil apa adanya (ringkas bila panjang). Isi catatan = konteks masa lalu — kalau dipakai untuk menjawab,
verifikasi dulu file/flag/akun yang disebut masih ada.

## Mode rapikan

1. `node scripts/memori/memori.js lint`.
2. Perbaiki langsung yang mekanis & tidak mengubah makna: frontmatter kurang, `name` ≠ nama berkas, berkas belum ada
   di indeks, baris indeks > 200 karakter (pendekkan hook-nya).
3. Usulkan (tidak langsung dikerjakan) yang mengubah isi: catatan `project` > 30 hari — cek ulang terhadap repo/
   staging lalu perbarui atau hapus; path yang hilang dari repo; dua catatan yang tumpang tindih → gabung; catatan
   yang kini sudah tercatat di CLAUDE.md/devlog/keputusan → hapus. Minta persetujuan per kelompok dengan AskUserQuestion.
4. Lint ulang; laporkan sebelum/sesudah.

## Lapor

```
🧠 Memori: <folder>
   Ringkas: +n baru · ~m diperbarui · -k dihapus · l dilewati (sudah tercatat)
   Lint: error a · warn b · info c
```

## Aturan
- Jangan pernah menyimpan password, token, kunci API, isi `credentials.ts`, atau data pribadi nyata (NIK/NPWP/paspor).
- Email akun uji staging boleh disebut seperlunya (sudah ada di CLAUDE.md); email/nama pribadi di luar itu jangan.
- Tanggal relatif ("kemarin", "Kamis") → tanggal absolut.
- Memori bukan pengganti devlog/registri keputusan: keputusan resmi tetap ke `docs/keputusan.md`, hasil run ke devlog.
- Folder memori di luar repo — tidak ada yang di-commit.
