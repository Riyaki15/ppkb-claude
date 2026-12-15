---
name: qa-memori
description: Knowledge base memori session Claude Code (auto-memory per project) untuk QA — lokasi folder, format berkas & indeks MEMORY.md, apa yang dicatat dan yang tidak, cara merangkum session, merawat catatan usang/ganda, dan skrip scripts/memori/memori.js (dir/list/cari/lint). Pakai saat menjalankan /imp.memori atau saat user minta "ingat …", "catat ke memori", "lupakan …", "rapikan memori".
---

# Memori Session Claude untuk QA

Claude Code punya **auto-memory per project**: folder berkas Markdown yang indeksnya (`MEMORY.md`) dimuat otomatis di
awal setiap session. Memori ini **lokal di mesin tester** (di luar repo, tidak dibagikan ke tim). Yang perlu dibaca tim
tetap ditulis ke repo: devlog, `docs/keputusan.md`, CLAUDE.md, test-report.

## Lokasi

`~/.claude/projects/<slug>/memory/`, dengan `<slug>` = path project yang setiap karakter non-alfanumeriknya diganti
`-` (mis. `d:\QA_AI_CLAUDE\GITLAB\QA_X` → `d--QA-AI-CLAUDE-GITLAB-QA-X`; huruf drive bisa besar/kecil). Override:
env `QA_MEMORY_DIR`. Cek: `node scripts/memori/memori.js dir`.

## Format

Satu berkas = satu fakta, nama berkas = `<name>.md` (kebab-case):

```markdown
---
name: <kebab-case-slug>
description: <ringkasan satu baris — dipakai untuk menilai relevansi saat recall>
metadata:
  type: user | feedback | project | reference
---

<fakta. Untuk feedback/project lanjutkan dengan:>
**Why:** <alasan / asal keputusan, siapa & kapan>
**How to apply:** <apa yang harus dilakukan berbeda di session berikutnya>
Tautkan catatan terkait dengan [[name-lain]].
```

Lalu satu baris di `MEMORY.md`: `- [Judul](<name>.md) — hook singkat` (≤ ±200 karakter, tanpa isi memori, tanpa
frontmatter). Indeks dimuat setiap session — baris yang panjang/banyak memotong bagian akhir.

`[[name]]` yang belum ada berkasnya boleh: itu penanda catatan yang layak ditulis nanti.

| Tipe | Isi | Contoh QA |
|---|---|---|
| `user` | siapa user, peran, preferensi | tester QA, bahasa laporan Indonesia |
| `feedback` | koreksi & pendekatan yang dikonfirmasi user, beserta alasannya | "cleanup staging hanya per id, jangan pola" |
| `project` | kondisi/keputusan/batasan yang tidak terbaca dari repo; tanggal absolut | keputusan PO "upah tanpa batas atas", status akun PK berpindah, kuota harian WLKP |
| `reference` | penunjuk ke sumber luar (URL, dasbor, kode tiket) | URL Artifact dashboard, tiket Sentric acuan |

## Apa yang dicatat

Catat bila **tidak bisa diturunkan dari repo** dan akan mengubah cara kerja session berikutnya:
- Keputusan user/PO/BA yang membalik Expected atau mencabut bug → catatan `project` yang merujuk KEP-xxx (keputusan
  resminya tetap di `docs/keputusan.md`).
- Koreksi cara kerja ("jangan …", "selalu …") dan pendekatan yang dikonfirmasi ("ya, begitu") → `feedback`.
- Status akun/data staging yang berubah (akun pindah ke wizard, data permanen yang dibuat, kuota, limit) → `project`.
- Jebakan teknis berulang (tool/shell/staging) yang biayanya mahal bila dilupakan → `feedback`/`project`.

## Apa yang TIDAK dicatat

- Yang sudah ada di repo: struktur kode, hasil run (devlog/report), isi CLAUDE.md, riwayat git, isi keputusan lengkap.
- Hal yang hanya penting untuk session ini (langkah sementara, angka run yang segera basi).
- Hasil mentah dari MCP/connector (mis. isi tiket Sentric) — cukup penunjuk (kode tiket/URL); yang dicatat adalah
  keputusan user atasnya.
- Rahasia: password, token, kunci API, isi `credentials.ts`, sesi/cookie; data pribadi nyata. Lint menandai pola
  `password: …`/`token=…` sebagai error.

Diminta "ingat X" padahal X sudah tercatat di repo → tanyakan bagian mana yang tidak kentara, catat itu saja.

## Merangkum session (`/imp.memori ringkas`)

1. Baca `MEMORY.md`, lalu kumpulkan kandidat dari percakapan (termasuk ringkasan compaction).
2. Cek duplikat (`memori.js cari`) — **perbarui** berkas yang sudah membahas topik yang sama, jangan membuat kembaran.
3. Catatan yang dibantah session ini → perbarui/hapus (dengan persetujuan), jangan dibiarkan berdampingan.
4. Konversi tanggal relatif ke absolut; sebut siapa yang memutuskan.
5. Tampilkan usulan, simpan setelah user setuju, lint (error 0).

## Merawat (`/imp.memori rapikan`)

`memori.js lint` melaporkan:
- **error**: frontmatter/name/description/type hilang, name ganda, indeks menunjuk berkas hilang, indeks memuat isi,
  dugaan rahasia.
- **warn**: name ≠ nama berkas, berkas tak tercantum di indeks, baris indeks tanpa tautan, indeks > 200 baris.
- **info**: `project` > 30 hari tak diperbarui, path repo di dalam backtick yang sudah tidak ada, feedback/project
  tanpa **Why:**, baris indeks > 220 karakter.

Info bukan otomatis salah — cek dulu ke repo/staging. Menghapus atau menggabungkan catatan selalu dengan persetujuan.

## Memakai memori

Memori = keadaan saat ditulis. Sebelum bertindak atas catatan yang menyebut file, fungsi, flag, akun, atau data
staging, verifikasi masih ada/berlaku; kalau tidak, perbarui catatannya.
