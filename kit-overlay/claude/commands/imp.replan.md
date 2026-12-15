---
description: Re-plan bertahap test plan (test-report.md) saat sumber acuan berubah — salinan tiket docs/tiket/ (tahap 1), referensi-probis, analisa prototipe, prototipe (tahap berikut). Dampak dihitung script dari baseline plan-sumber.json, model hanya merevisi TC terdampak lewat plan-apply. Tidak menyusun ulang plan dari nol.
argument-hint: <NNNN|--laporan> [--sumber tiket]
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Skill, AskUserQuestion, ToolSearch, mcp__sentric__get_tiket_detail
---

# /imp.replan — Re-plan berdasarkan perubahan sumber acuan

Tugas: perbarui test plan yang **sudah ada** sesuai perubahan sumber acuan sejak plan terakhir — hanya TC yang terdampak, dengan alasan per perubahan. **Bukan** `/imp.plan` ulang (yang menyusun seluruh plan) dan **tidak** menjalankan test.

Bahasa: **Indonesia**. Load skill **`replan-dampak-sumber`** dulu (kategori dampak, urutan kekuatan sumber, aturan FINAL, jebakan).

## Argumen

`$ARGUMENTS`:
- `NNNN` — re-plan satu test.
- `--laporan` — hanya daftar dampak lintas test (`replan-dampak.js --all`), tanpa revisi. Dipakai juga sebagai penutup `/imp.sumber` dan setelah `tiket-salin.js --perbarui`.
- `--sumber tiket` — (default, satu-satunya di tahap 1). Sumber `probis` / `prototipe` belum diimplementasi: laporkan "belum didukung — gunakan `/imp.plan` ulang untuk perubahan dokumen acuan" bila diminta.

## Langkah

0. **Sumber segar** (bila relevan): tiket utama test berubah di Sentric tetapi salinan lama → `node scripts/sentric/tiket-salin.js <KODE> --perbarui` (sesi web; exit 3 → minta user `--login`, jangan jalankan login sendiri). Salinan lama tersimpan `.md.bak`.

1. **Baseline** — `results/tests/<test>/plan-sumber.json` harus ada. Belum ada → `node scripts/test-report/plan-sumber.js <NNNN>` lalu laporkan "baseline baru dibuat — perubahan sebelum hari ini tidak terdeteksi" dan berhenti (kecuali salinan tiket punya `.bak`: `plan-sumber.js <NNNN> --bak` memakai versi lama sebagai baseline).

2. **Dampak** — `node scripts/test-report/replan-dampak.js <NNNN>` (exit 0 = tidak ada dampak → selesai; 10 = ada). Baca keluaran **utuh**: teks lama → baru per butir, baris tabel "Dicakup oleh", TC + status hasilnya. **Jangan** membaca ulang seluruh tiket kecuali perlu konteks satu butir.

3. **Keputusan & oracle** — `node scripts/test-report/keputusan.js --test <NNNN>`.
   - Ada KEP oracle = build (mis. KEP-009) → dampak tiket bertanda `disaring`: Expected **tidak** diubah otomatis mengikuti tiket; catat selisih tiket ↔ build sebagai ⚠️ PO di Description/Ambiguitas, kecuali user memutuskan lain.
   - KEP berlaku mengalahkan teks tiket baru yang bertentangan — sebut KEP-nya.

4. **Nilai tiap dampak** (skill §2–§3): untuk setiap butir berubah/hilang/baru tentukan:
   - Expected/Steps TC lama masih benar? → cukup Ref/pemetaan (tidak me-reset hasil FINAL).
   - Perilaku baru belum diuji? → TC baru (tipe P/N/E sesuai teknik desain).
   - Butir hilang → TC tetap valid lewat butir lain (pindah Ref) atau dihapus (alasan).
   - **Kontradiksi di dalam tiket** (mis. Constraint vs To Do vs Goal) atau antara tiket dan KEP → **AskUserQuestion** (maks 4 pertanyaan sekaligus, opsi rekomendasi pertama). Jawaban dicatat sebagai KEP baru (`keputusan.js --next`, lalu `--check`); "tunda ke PO" = KEP berstatus `menunggu` + Expected sementara bertanda ⚠️.
   - `REDAKSI` / `BERGESER` → hanya penomoran ulang label (`tabel_tiket`), tanpa ubah TC.
   - `SECTION_BERUBAH` (Goal/Fields/To Do) → cari TC yang sudah mencakup (grep Expected); tidak ada dan aturan baru dapat diuji → TC baru; Ref ke `<KODE> <Section> n`.

5. **Spesifikasi revisi** — tulis `results/tests/<test>/plan-change.json` (format di header `scripts/test-report/plan-apply.js`):
   - `tabel_tiket`: penomoran ulang (`baris` = label **asli**, `label` = label baru — serentak), teks butir diganti, baris `tambah` (butir baru; tanpa `dicakup` terisi otomatis oleh TC ber-Ref label itu), `hapus` (butir hilang, dengan alasan).
   - `ubah`: Ref saja bila Expected tetap (hasil FINAL tidak di-reset); Steps/Expected/Desc/Scenario hanya bila memang berubah (FINAL → Ready to Test).
   - `tambah` / `hapus`: TC baru / TC tidak berlaku.
   - `ringkasan`: "/imp.replan — tiket <KODE> diperbarui <tgl>: … ; keputusan KEP-…".

6. **Terapkan** — `node scripts/test-report/plan-apply.js <NNNN> <plan-change.json> --dry-run` → tampilkan ringkasan (TC diubah/ditambah/dihapus, tabel tiket, TC yang perlu `/imp.run`) → terapkan tanpa `--dry-run`. Lint error baru → perbaiki spesifikasi (jangan `--force` tanpa alasan tertulis).
   - Revisi menghapus TC berstatus Pass/Fail di report FINAL, atau mengubah Expected > 5 TC FINAL → minta persetujuan user dulu (tampilkan dry-run).
   - Perbarui kalimat salinan tiket di Description ("diperbarui <tgl> dari web …") dengan Edit (satu baris prosa — bukan tabel).

7. **Tutup**
   - `node scripts/test-report/plan-lint.js <NNNN>` → 0 error.
   - `node scripts/test-report/plan-sumber.js <NNNN> --perbarui` (baseline baru) → `replan-dampak.js <NNNN>` harus exit 0.
   - Spec perlu diubah? TC FINAL yang Expected/Steps-nya berubah atau TC baru → sarankan `/imp.implement <test>` (spec + assertion) lalu `/imp.run <test> -g "TCxx|TCyy"`; sebut aksi PERMANEN di staging bila TC baru memakainya.
   - Jangan commit; sebutkan file berubah.

## Laporan

```
🔄 /imp.replan <test> — <DRAFT|FINAL> v<lama> → v<baru>
   Sumber: tiket <KODE> (baseline <tgl> → salinan <tgl>) · KEP: <oracle build / keputusan baru>
   Dampak: BERUBAH n · HILANG n · BARU n · REDAKSI n · BERGESER n · SECTION n · TERKAIT n
   Revisi: tabel tiket (dinomori ulang a, diubah b, ditambah c, dihapus d) · TC diubah x (Ref saja y) · ditambah TCnn… · dihapus …
   Keputusan dicatat: KEP-… (berlaku/menunggu)
   Perlu dijalankan: TCnn… (/imp.implement → /imp.run) · aksi permanen: …
   Lint: 0 error · baseline diperbarui · dampak tersisa: 0
```

`--laporan`: keluaran `replan-dampak.js --all` + urutan saran (FINAL dengan ⚠️ terbanyak dulu; test ber-oracle build dikelompokkan terpisah).

## Aturan
- Dampak & angka **hanya** dari keluaran script; model tidak menghitung manual dan tidak menebak butir tiket.
- Baris tabel test-report hanya diubah lewat `plan-apply.js` (tabel TC & tabel "Dicakup oleh"); prosa Description boleh di-Edit.
- Prototipe ≠ staging: perubahan yang hanya berasal dari prototipe/dokumen prototipe tidak mengubah Expected test yang dieksekusi di staging tanpa keputusan (KEP).
- Hasil eksekusi TC yang tidak berubah isinya **tidak** di-reset.
- Tidak menulis ke Sentric.
- Folder `.claude/` gitignored — command & skill ini masuk kit-overlay (`node kit-overlay/install.js --capture`).
