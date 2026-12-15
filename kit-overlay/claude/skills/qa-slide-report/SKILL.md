---
name: qa-slide-report
description: Cara membuat & memperbarui laporan slide PPT QA (.pptx) dari report + devlog — struktur 10 slide berurutan sesuai susunan laporan (qa-kit.config.json → dashboard.susunan, sama dengan dashboard), narrative.json (kategori Fail per TC, pola, block, keputusan, tindak lanjut), validasi, dan jebakan pptxgenjs. Pakai saat menjalankan /imp.slide atau saat mengubah scripts/slide/gen.js.
---

# Laporan Slide PPT QA

Deck untuk tim proyek (PM/PO, BA, Dev): status pengujian, bug, dan keputusan yang dibutuhkan. Bahasa Indonesia, 16:9.

## File

| File | Peran |
|---|---|
| `scripts/slide/gen.js` | Generator (pptxgenjs, devDependency). `--out <file>`, `--check`, `--narrative <file>` |
| `scripts/slide/narrative.json` | Bagian yang **tidak bisa dihitung** — ditulis/ditinjau Claude, divalidasi generator |
| `scripts/lib/qa-data.js` | Data bersama dengan dashboard (lihat skill `qa-dashboard` untuk aturan parsing) |
| `docs/rangkuman/<YYYYMMDD>-laporan-qa.pptx` | Output default |

## Struktur deck (urutan tetap)

1. Cover — judul/subjudul dari narrative, periode = tanggal pertama–terakhir Riwayat Run, tester & base URL dari `.ai-driven-development/qa.md`
2. Ringkasan — 5 tile (TC, Pass, Fail, Block, Bug) + poin otomatis per modul template (tanpa Fail, Fail terbanyak, belum dieksekusi) + `sorotan`
3. Hasil per modul — bar bertumpuk Pass/Fail/Block **satu batang per modul susunan laporan** (label `n. Nama (plan FINAL/total plan)`), modul tanpa plan FINAL tetap tampil kosong
4. Tren hasil eksekusi — kolom bertumpuk per tanggal
5. Rincian hasil per modul — tabel **urutan susunan laporan**: satu baris per modul (kolom Plan FINAL/total, TC, Pass, Fail, Block, Pass rate, "Jenis Fail — spec (jumlah Fail)"), baris sub-modul `› Nama` hanya untuk sub yang punya Fail (dibuang bila tabel tak muat), modul tanpa plan FINAL = baris redup "Belum dieksekusi · n TC di plan DRAFT", grup "Modul lain" di akhir tanpa nomor, baris Total
6. TC Fail menurut penyebab — satu baris per kategori, daftar TC per spec berurutan sesuai susunan laporan
7. Bug ditemukan — bug bernomor dari devlog (kolom Modul diberi nomor modul susunan, mis. `7 · Detail Verifikator PPTKA`) + catatan kaki tiket bug lain
8. Pola temuan berulang — maks. 4 kartu dari `pola`
9. Mengapa TC Block — `penyebabBlock` + `kendala`
10. Keputusan & tindak lanjut — `keputusan`; tindak lanjut = otomatis (bug Open tanpa tiket, bug "tampaknya diperbaiki") + `tindakLanjut`

## Susunan laporan (urutan template — sama dengan dashboard)

Slide 2, 3, 5, 6, 7 memakai `susunan` dari `collectQaData()` — sumber yang sama dengan panel **Progres per modul** dan
tabel **Hasil per modul** di dashboard, dibaca dari `qa-kit.config.json` → `dashboard.susunan`. Format config, aturan
penempatan test (`test` eksplisit menang → `milestone` → grup `lainnya`; sub `sub_lain`), dan urutan di dalam modul
dijelaskan di skill **qa-dashboard** § Susunan laporan — jangan menduplikasi aturan itu di gen.js slide.

Di `scripts/slide/gen.js`:
- `groupLabel(g)` = `"<no>. <nama>"` (grup `lainnya` tanpa nomor), sama dengan dashboard.
- `modules` = spec FINAL urut posisi template (`byTemplate`), bukan urut nomor spec.
- `countsOf(rs)` menjumlah Pass/Fail/Block hanya dari plan FINAL; total semua modul harus = tile Ringkasan (cek saat
  mengubah generator: bandingkan baris JSON output sebelum/sesudah).
- Config salah → baris `! Susunan laporan: …` (field `susunanIssues` di JSON output), terpisah dari `! sinkronisasi:`.
  Perbaiki config, bukan report.
- Test plan baru jatuh ke "Modul lain (di luar susunan)" padahal termasuk modul template → tawarkan ke user menambah
  nomornya ke `test` modul/sub yang tepat (berlaku sekaligus untuk dashboard dan slide).

## narrative.json

```json
{
  "ditinjau": "YYYY-MM-DD",
  "judul": "...", "subjudul": "...",
  "sorotan": ["perubahan penting sejak deck sebelumnya"],
  "kategoriFail": { "<id>": { "judul", "keterangan", "tindakLanjut", "warna": "fail|amber|block" } },
  "failTc": { "<spec 4 digit>": { "TCxx-Y": "<id kategori>" } },
  "pola": [{ "judul", "isi", "bukti" }],
  "penyebabBlock": [], "kendala": [], "keputusan": [], "tindakLanjut": []
}
```

**Aturan kategori Fail** (keputusan ini mengubah angka "N di antaranya bug", jadi berhati-hati):
- `bug` — TC yang Fail karena bug bernomor di devlog **atau** sudah punya tiket bug Sentric (cek Sentric Sync), misal 0023 TC59-E → #001468.
- `temuan` — perilaku aplikasi yang salah menurut report/plan tetapi belum dinomori bug/bertiket.
- `data` — data awal tidak sesuai dokumen acuan (Probis/tiket); butuh keputusan PO.
- Kategori lain boleh ditambah (mis. `cr` CR belum ter-deploy, `plan` Expected plan usang) — kategori tanpa TC otomatis tidak tampil.
- Dasar kategori diambil dari Recommendations/Observations di `test-report.md` dan bagian "Catatan temuan" devlog — jangan menebak.

## Validasi (`node scripts/slide/gen.js --check`, exit 1 bila ada peringatan)

- Setiap TC Fail di report FINAL harus ada di `failTc`.
- Setiap entri `failTc` harus masih Fail (yang sudah Pass → hapus).
- Riwayat Run lebih baru dari `ditinjau` → tinjau ulang semua teks naratif, lalu perbarui `ditinjau`.
- Selisih report ↔ devlog dicetak sebagai `! sinkronisasi:` — laporkan ke user.
- Masalah config susunan dicetak sebagai `! Susunan laporan: …` — laporkan & tawarkan perbaikan config.

## Jebakan pptxgenjs (sudah ditangani di gen.js — jangan diubah balik)

- **Margin sel tabel**: pptxgenjs membaca margin sebagai **poin hanya bila nilai pertama ≥ 1**; `[0, 6, 0, 6]` dibaca inci → kolom terlebar terjepit, teks pecah per huruf (terlihat di WPS). Selalu pakai konstanta inci `CELL_MARGIN` / `CELL_MARGIN_TALL`.
- Tinggi tabel dihitung `fitRows()` supaya tidak menabrak footer saat jumlah modul/bug bertambah.
- File `.pptx` yang sedang dibuka WPS/PowerPoint terkunci (`EBUSY`) — minta user menutupnya, jangan menulis ke nama lain diam-diam.
- Render visual tidak tersedia dari CLI (COM PowerPoint diblokir). Verifikasi struktur dengan unzip: jumlah `ppt/slides/slide*.xml` = 10, semua `marL` di `<a:tcPr>` < 914400 (1 inci); lalu minta user membuka deck.
