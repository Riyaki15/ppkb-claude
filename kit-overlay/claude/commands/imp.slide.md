---
description: Generate / perbarui laporan slide PPT QA (.pptx) dari test-report.md + devlog — modul berurutan sesuai susunan laporan (sama dengan /imp.dashboard), angka otomatis, narasi (kategori Fail, pola, block, keputusan) ditinjau lewat scripts/slide/narrative.json.
argument-hint: [<file.pptx>]
allowed-tools: Read, Edit, Write, Bash, Glob, Skill
---

# /imp.slide — Laporan Slide PPT QA

Tugas: buat deck 10 slide untuk tim proyek dari data terbaru. **Tidak** menjalankan test dan **tidak** mengubah report/devlog.

Bahasa komunikasi & isi deck: **Indonesia**. Load skill **qa-slide-report** dulu.

## Argumen

`$ARGUMENTS`:
- kosong → `docs/rangkuman/<YYYYMMDD>-laporan-qa.pptx` (tanggal WIB hari ini)
- `<file.pptx>` → tulis ke file itu (mis. menimpa deck yang sudah dibagikan)

## Langkah

1. **Validasi narasi & susunan**
   ```bash
   node scripts/slide/gen.js --check
   ```
   - Modul di slide 2/3/5/6/7 berurutan sesuai **susunan laporan** yang sama dengan `/imp.dashboard`
     (`qa-kit.config.json` → `dashboard.susunan`; skill qa-dashboard § Susunan laporan).
   - Baris `! Susunan laporan: …` = config salah — perbaiki config, bukan report.
   - Field `lainnya` di JSON output > 0 dan ada test plan yang seharusnya masuk modul template → sebutkan ke user dan
     tawarkan menambah nomornya ke `test` modul/sub yang tepat (dashboard ikut berubah).

2. **Perbarui `scripts/slide/narrative.json`** bila ada peringatan atau Riwayat Run lebih baru dari `ditinjau`:
   - TC Fail baru → kategorikan (`bug` / `temuan` / `data` / kategori lain) berdasarkan Recommendations di `test-report.md` spec itu dan "Catatan temuan"/"Sentric Sync" di devlog. TC yang sudah Pass → hapus dari `failTc`.
   - Tinjau `sorotan`, `pola`, `penyebabBlock`, `kendala`, `keputusan`, `tindakLanjut` terhadap devlog (TODO, Catatan temuan, Catatan Environment, Riwayat Run terbaru). Hapus yang sudah selesai, tambah yang baru.
   - Set `ditinjau` ke tanggal hari ini. Ulangi `--check` sampai exit 0.

3. **Generate**
   ```bash
   node scripts/slide/gen.js --out <file.pptx>
   ```
   `EBUSY` → file sedang dibuka; minta user menutupnya lalu ulangi (jangan menulis ke nama lain diam-diam).

4. **Verifikasi struktur** (render visual tidak tersedia dari CLI): unzip ke folder sementara, pastikan 10 `ppt/slides/slide*.xml` dan semua `marL` di `<a:tcPr>` < 914400.

5. **Lapor**
   ```
   Written for: tim proyek <app.nama_pendek> (PM/PO, BA, Dev)
   ✅ Deck: docs/rangkuman/<file>.pptx (10 slide, data per <tanggal>)
      TC N · Pass/Fail/Block a/b/c · Fail: x bug · y temuan · z data awal · Bug open k
      Narasi diubah: <ringkas — kategori TC baru/dihapus, poin yang ditambah/dihapus>
      Susunan: n modul template (m dieksekusi) · Modul lain: k plan | ! <masalah config>
      Sinkronisasi: OK | <selisih>
   Minta user membuka deck untuk cek visual (terutama tabel slide 5 & 7).
   ```

## Aturan
- Angka hanya dari generator; jangan mengetik angka di narrative.json kecuali bagian dari kalimat temuan yang bersumber dari devlog/report.
- Perubahan kategori Fail adalah penilaian — sebutkan di laporan supaya user bisa mengoreksi.
- Jangan commit.
