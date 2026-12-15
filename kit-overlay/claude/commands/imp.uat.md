---
description: Susun / perbarui skenario UAT level journey bisnis PO & user (bukan TC teknis) per modul dari probis, analisa prototipe, dan test plan → results/uat/skenario/*.json → workbook template Google Sheet (Test_Cases dengan kolom Sub Modul + Dashboard + Referensi_QA). Juga build ulang & tarik hasil eksekusi UAT dari unduhan Google Sheet.
argument-hint: [modul…|all] [--build] [--merge <unduhan.xlsx>]
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Skill, Agent, SendMessage, AskUserQuestion
---

# /imp.uat — Skenario UAT Level Journey Bisnis

Tugas: menghasilkan skenario UAT yang bisa langsung dipakai user bisnis di template Google Sheet tim. **Tidak** menjalankan test, **tidak** mengubah test plan, probis, atau prototipe, dan **tidak** melakukan commit.

Bahasa komunikasi & isi skenario: **Indonesia**. Load skill **`uat-scenario-design`** dulu dan ikuti aturannya.

## Argumen

`$ARGUMENTS`:
- kosong → tampilkan picker modul (Langkah 1), lalu susun modul pilihan user.
- `<modul…>` → nomor, nama, prefix (`MDT` / `UAT-MDT`), atau slug, bisa lebih dari satu (`MAS PAT`). `all` = semua modul di `qa-kit.config.json` → `uat.modul`.
- `--build` → **tanpa agen**: validasi + build workbook dari JSON yang ada (Langkah 4–5).
- `--merge <unduhan.xlsx>` → tarik hasil eksekusi dari xlsx yang diunduh dari Google Sheet (`node scripts/uat/merge-hasil.js <file>`), lalu build. Bisa digabung dengan modul (merge dulu, baru susun).

## Langkah

### 0. Pre-flight
```bash
node scripts/lib/kit-config.js --check
node scripts/uat/sumber.js            # tabel modul: skenario yang ada, test plan FINAL/DRAFT, sumber tipis
```
- Key `uat` tidak ada di config → berhenti. Jelaskan bahwa key itu perlu ditambahkan (lihat skill §9 dan `kit-overlay/project/qa-kit.config.example.json`).
- Template (`uat.template`) tidak ada → berhenti. Minta file template Google Sheet tim, lalu buat template bersih: `node scripts/uat/build-xlsx.js --template <file> --out <uat.template> --empty`.
- Ada `--merge` → jalankan `merge-hasil.js` sekarang dan laporkan ID yang berubah atau tidak dikenal.

### 1. Pilih modul
- Argumen kosong → tampilkan tabel dari `sumber.js` dan tanyakan modul mana (AskUserQuestion, multiSelect). Sarankan modul yang belum punya skenario atau yang test plan-nya baru FINAL.
- `all` → konfirmasi dulu karena biayanya besar (±8 agen × ±180 ribu token), kecuali user sudah menyebut "all" secara sadar di pesan yang sama.
- `uat.terkunci: true` dan user meminta "susun ulang dari nol" → tolak pemberian ID ulang. Jelaskan aturan pensiun (skill §8).

### 2. Siapkan brief per modul
Untuk setiap modul terpilih:
```bash
node scripts/uat/sumber.js <modul> --json
```
Kumpulkan: sumber (test plan aktif + status, section probis/prototipe, sekunder), isi JSON lama (bila ada), dan daftar judul modul lain yang bersinggungan (dari file JSON lain). Daftar ini dipakai untuk aturan anti-duplikasi.

### 3. Fan-out agen penyusun
- Satu agen `general-purpose` untuk 1 modul besar, atau gabungan 2–3 modul kecil yang bersumber sama (misalnya Monev + Pelaporan). Maksimal **8 agen** per gelombang; sisanya masuk gelombang berikutnya.
- Jalankan paralel (`run_in_background: true`). Brief mengikuti skill §10. Setiap agen menulis **hanya** `results/uat/skenario/<NN>-<slug>.json` miliknya, lalu menjalankan `node scripts/uat/validate.js <modul>` sampai 0 error.
- Jangan mengerjakan ulang modul yang sedang dikerjakan agen. Tunggu notifikasi. Jangan menebak hasil agen.
- Laporan agen gagal validasi atau melanggar aturan (ID lama hilang, persona di luar daftar, istilah teknis di kolom utama) → minta perbaikan lewat **SendMessage** ke agen yang sama, maksimal 2 putaran. Setelah itu baru perbaiki sendiri dengan Edit.

### 4. Validasi gabungan
```bash
node scripts/uat/validate.js all
```
Error lintas modul (ID ganda, rujukan silang ke ID yang tidak ada) diperbaiki di JSON terkait. Warning ditinjau. Warning istilah "HPK" boleh dibiarkan bila memang label aplikasi; warning porsi Positive/jumlah minimal dijelaskan di laporan.

### 5. Build & verifikasi
```bash
node scripts/uat/build-xlsx.js
```
Lalu read-back singkat dengan exceljs (**baca saja**): jumlah baris Test_Cases = total aktif, sheet Dashboard/Test_Cases/Referensi_QA/Daftar(hidden) ada, `unzip -l` masih memuat `xl/charts/`.

### 6. Laporan ke user
```
✅ Skenario UAT diperbarui: <uat.output>
   Modul disusun: <daftar>  ·  Total aktif N (P a / N b) · pensiun k
   ID baru: … · ID pensiun: …
   Validasi: 0 error, w warning
   Sumber tipis: <modul> (perlu workshop PO)
   Laporan: <uat.laporan>
```
Lanjutkan dengan maksimal ±8 catatan BA/PO terpenting, yaitu konflik sumber yang mengubah journey, fitur yang cakupannya belum pasti, dan bug terbuka yang memblokir UAT. Rinciannya ada di `uat-report.md` & sheet Referensi_QA.

Cara memakai file di Google Sheet: **File → Impor → Unggah → "Ganti spreadsheet"** (dropdown & Dashboard ikut). Copy-paste baris ke sheet lama **tidak** membawa dropdown baru. Setelah UAT berjalan: unduh sheet sebagai .xlsx → `/imp.uat --merge <file>` → set `uat.terkunci: true` di config.

## Aturan
- Angka (jumlah per modul, P/N, status) hanya diambil dari output script, bukan dihitung manual.
- Tulis JSON skenario dengan tool Write/Edit, bukan heredoc shell (backslash & `$` bisa rusak).
- Jangan menyimpan workbook lewat exceljs (chart hilang). Output hanya dari `build-xlsx.js`.
- Tidak commit. Sebutkan file yang berubah: `results/uat/skenario/*.json`, workbook, `uat-report.md`, `ids.lock.json`, `hasil.json`.
- Mengubah daftar modul atau persona = ubah `qa-kit.config.json` → `uat`, lalu `--build` (dropdown ikut berubah).
