---
name: replan-dampak-sumber
description: Knowledge base re-plan bertahap test plan saat sumber acuan berubah — baseline plan-sumber.json, analisa dampak replan-dampak.js (kategori TIKET_BUTIR_*), urutan kekuatan sumber, penyaringan oracle = build lewat registri keputusan, aturan revisi report FINAL, operasi tabel_tiket plan-apply, dan jebakan penyelarasan butir tiket. Pakai saat menjalankan /imp.replan atau saat user meminta "re-plan test karena tiket/dokumen acuan berubah".
---

# Re-plan berdasarkan perubahan sumber acuan

## 1. Alat

| Perintah | Fungsi |
|---|---|
| `node scripts/test-report/plan-sumber.js <NNNN\|--all> [--perbarui] [--bak] [--tampil]` | Baseline `results/tests/<test>/plan-sumber.json` (tracked): isi butir semua tiket yang dirujuk report + KEP terakhir. `--bak` = pakai `docs/tiket/<KODE>.md.bak` (versi sebelum `tiket-salin --perbarui`) sebagai baseline |
| `node scripts/test-report/replan-dampak.js <NNNN> [--json]` · `--all` | Dampak baseline ↔ salinan kini, dipetakan ke tabel "Dicakup oleh" & Ref TC. Exit 0 tidak ada · 10 ada · 2 salah |
| `node scripts/sentric/tiket-butir.js --banding <lama.md> <baru.md> [--section X]` | Debug penyelarasan butir |
| `node scripts/sentric/tiket-salin.js <KODE> [--perbarui]` | Salinan tiket utuh dari web Sentric (sesi tester) |
| `node scripts/test-report/plan-apply.js <NNNN> <spec.json> [--dry-run]` | Terapkan revisi; `tabel_tiket` untuk tabel Flow/AC Tiket |
| `node scripts/test-report/keputusan.js --test <NNNN>` · `--next` · `--check` | Registri keputusan |

Butir = item bernomor di section tiket (salinan web) atau tiap baris (salinan manual). Label tabel report: `Flow n`, `Constraint n`, `AC-n`; section lain `<Section> n` (tidak dipetakan per butir).

## 2. Kategori dampak → tindakan

| Kode | Tingkat | Tindakan |
|---|---|---|
| `TIKET_BUTIR_BERUBAH` | ⚠️ | Bandingkan teks lama ↔ baru dengan Expected tiap TC di "Dicakup oleh". Makna sama → Ref/teks baris saja. Makna berubah → ubah Expected/Steps (FINAL → Ready to Test) atau TC baru |
| `TIKET_BUTIR_HILANG` | ⚠️ | Cari butir baru yang memuat aturan sama (sering pindah nomor/section) → pindahkan Ref & baris. Aturan benar-benar dihapus → TC dihapus atau dipertahankan sebagai regresi dengan Ref ke sumber lain + alasan |
| `TIKET_BUTIR_BARU` | ⚠️ | Cek TC lama yang sudah mencakup (grep Expected); ada → Ref + baris `tambah` dengan `dicakup`; tidak ada → TC baru |
| `TIKET_BUTIR_REDAKSI` | ℹ️ | Ejaan/singkatan (kemiripan ≥ 0,95) → cukup penomoran ulang bila bergeser |
| `TIKET_BUTIR_BERGESER` | ℹ️ | `tabel_tiket` `{baris: lama, label: baru}`; token Ref TC dinomori ulang otomatis |
| `TIKET_SECTION_BERUBAH` | 🟡 | Goal/Fields/To Do/User Stories: aturan baru yang dapat diuji dan belum tercakup → TC baru (Ref `<KODE> <Section> n`); lainnya cukup dicatat |
| `TIKET_TERKAIT_BERUBAH` | 🟡 | Tiket sub/terkait: cek TC terkait yang dicetak; sering milik test lain (lihat tiket utama test itu) — jangan menduplikasi TC |
| `TIKET_BARU_DIRUJUK` | ℹ️ | Report merujuk tiket yang belum ada di baseline → `plan-sumber --perbarui` setelah revisi |
| `KEPUTUSAN_BARU` | ⚠️ | Terapkan kolom Dampak KEP; bug dicabut → E07 plan-lint |
| `disaring: KEP-xxx` | ℹ️ | Oracle test = build: jangan ubah Expected mengikuti tiket; catat ⚠️ PO |

Peringatan `label_tidak_selaras` = teks baris tabel report tidak mirip butir tiket lama → penomoran tabel tidak mengikuti tiket; petakan manual berdasarkan isi, bukan nomor.

## 3. Urutan kekuatan sumber

KEP berlaku > tiket utama terbaru (Flow/Constraint/AC) > sub-tiket FE/BE > BRP/VRP probis > AK/UIUX prototipe > layar prototipe.

- **Kontradiksi di dalam satu tiket** (contoh 00139S 2026-11-22: Constraint 3 "default hanya Menunggu Verifikasi" vs To Do 2 "semua status" vs Goal 1 "tiga status") → tanya user; tunda ke PO = KEP `menunggu` + Expected sementara mengikuti Constraint/AC dengan ⚠️, selisih build = ⚠️ PO bukan Fail.
- Prototipe ≠ staging (skill `sumber-data-acuan` §3.3 langkah 5).

## 4. Report FINAL

- Ubah **hanya Ref** bila Expected tetap benar → status Pass/Fail/Block dipertahankan (plan-apply tidak me-reset).
- Steps/Expected/Desc/Scenario berubah atau TC baru → `(pending)` / Ready to Test, daftar "perlu /imp.run" dicetak plan-apply. Spec Playwright juga harus disesuaikan → `/imp.implement`.
- Hindari mengubah Description TC hanya untuk menyebut acuan baru — itu me-reset hasil. Pakai Ref.
- Test Execution Summary / General Conclusion FINAL tidak dihitung ulang oleh plan-apply → diperbarui saat `/imp.run`.

## 5. Contoh: 0010 (00139S, 2026-11-22)

Dampak: Constraint 3 lama hilang, Constraint 3/4/5/10/11 baru, 4–7 bergeser → 6–9, AC-9/10 diganti. Hasil: Constraint 3 lama (Terverifikasi tidak ditampilkan) = isi Constraint 5 baru → `{baris:"Constraint 3", label:"Constraint 5", teks:…}`; TC25-E/TC41-E sudah mencakup Constraint 10 & 4 → Ref saja; FIFO (Goal 6) sudah di TC26-E → Ref; TC baru TC43-P (default, KEP-025 menunggu) & TC44-E (satu verifikator satu pengajuan, KEP-026). 8 TC hanya Ref (Pass tetap), 2 TC baru Ready to Test.

## 6. Jebakan

| Jebakan | Penangkal |
|---|---|
| Nomor butir bergeser saat butir disisipkan | Penyelarasan berbasis kemiripan teks (`tiket-butir.align`), bukan nomor |
| Salinan manual tanpa nomor (sub-judul ikut jadi butir) | Hitung label dari isi; cek `label_tidak_selaras` |
| Catatan QA di salinan manual ("(kosong)", "Catatan QA") terbaca sebagai perubahan | Abaikan; bukan isi tiket |
| `{baris}` di tabel_tiket memakai label baru | Selalu label **asli** (sebelum revisi); `setelah` boleh label asli atau label baris `tambah` sebelumnya |
| Dua tiket kontradiktif ditebak sendiri | AskUserQuestion → KEP |
| Baseline baru dibuat setelah perubahan | Perubahan sebelumnya tak terdeteksi — gunakan `--bak` atau `/imp.plan` ulang |
| Lupa memperbarui baseline setelah revisi | `plan-sumber --perbarui` lalu `replan-dampak` harus exit 0 |
