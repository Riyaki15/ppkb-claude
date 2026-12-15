---
description: "Pentest AI dengan Strix (usestrix/strix) ke staging — guard target (allowlist host, blok produksi/sistem eksternal), izin tertulis tiap run, instruksi cakupan, lalu ubah hasil run jadi security-report.md. Strix dijalankan tester (Docker + kunci LLM), bukan diotomasi diam-diam."
argument-hint: "[check | prepare <nama> <url...> [--mode quick|standard|deep] [--focus \"…\"] [--auth] | report <nama> <strix_runs/run>]"
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Skill, AskUserQuestion
---

# /imp.strix — Pentest AI Strix (staging saja)

Tugas: menyiapkan, menjaga cakupan, dan melaporkan pemindaian **Strix** (agen AI pentest open-source, sandbox Docker,
memakai LLM) terhadap aplikasi **staging**. Bahasa komunikasi: **Indonesia**. Load skill **strix-pentest** dulu; untuk
format laporan load **security-report-template**, untuk severity/OWASP **security-testing-patterns**.

Semua guard ada di `scripts/strix/strix-scan.js` + `qa-kit.config.json` → `strix`. Jangan mem-bypass skrip itu dengan
merakit perintah `strix` sendiri.

## Argumen

`$ARGUMENTS`:
- kosong atau `check` → cek kesiapan (strix CLI, Docker, `STRIX_LLM`, kunci LLM, config) — nilai env tidak dicetak.
- `prepare <nama> <url> [<url> …] [--mode …] [--focus "…"] [--budget N] [--auth]` → izin + guard + instruksi + perintah.
  `<nama>` = slug, sebaiknya kode test (`0010-verifikasi-rptka`) atau area (`be-api`, `fe-umum`).
- `report <nama> <strix_runs/<run>>` → inventaris run + tulis `results/securities/<nama>-strix/security-report.md`.

## Mode check

```bash
node scripts/strix/strix-scan.js check
```
Sajikan baris ✓/✗ apa adanya. Instalasi & kunci LLM adalah urusan tester (lihat skill § Instalasi) — **jangan** memasang
Strix, menarik image Docker, atau meminta kunci API ditempel ke chat.

## Mode prepare

1. **Izin tertulis (wajib, setiap run — jangan dilewati walau sudah pernah dijawab di sesi ini).** Tanya dengan
   AskUserQuestion, satu pertanyaan per butir, opsi Ya/Tidak:
   1. Ada izin tertulis pemilik aplikasi yang mencakup host target & periode ini? (minta **rujukan**: nomor surat,
      tautan email, atau kode tiket — teks bebas lewat "Other")
   2. Target hanya staging (bukan produksi, bukan SSO/sistem eksternal di `strix.block_hosts` `qa-kit.config.json`)?
   3. Tester paham isi halaman & respons staging **dikirim ke penyedia LLM** yang dipakai Strix (`STRIX_LLM`)?
   4. Tim/infra staging sudah diberi tahu jadwalnya (alert WAF, log, data uji bersama)?
   Salah satu bukan Ya, atau rujukan izin kosong → **batal**: "Pemindaian Strix dibatalkan — lengkapi izin tertulis
   dan pastikan target staging."
2. **Guard + berkas**:
   ```bash
   node scripts/strix/strix-scan.js prepare --name <nama> --target <url> [--target <url>] \
     --izin "<rujukan izin>" [--mode <mode>] [--focus "<teks>"] [--budget <usd>] [--auth]
   ```
   Exit ≠ 0 → tampilkan alasan penolakan apa adanya dan berhenti. **Jangan** menambah host ke `strix.allow_hosts`
   untuk meloloskan target; itu hanya boleh atas permintaan eksplisit user dengan izin tertulis yang mencakupnya.
3. **`--auth`** (uji terautentikasi): skrip menulis `.probe/strix/<nama>-instruction.md` (gitignored) dengan baris
   placeholder kredensial. Minta **tester sendiri** mengisinya — jangan membaca `tests/fixtures/credentials.ts` untuk
   Strix dan jangan menulis kredensial ke berkas tracked. Akun yang boleh: akun uji staging jalur **native**; bukan
   akun SSO PK, bukan akun yang dipakai spec lain bersamaan (mis. `verifikator` gerbang RBAC). Ingatkan: kredensial
   ikut terkirim ke penyedia LLM.
4. **Serahkan perintah ke tester.** Cetak perintah bash & PowerShell dari output skrip, plus estimasi durasi mode
   (quick: menit · standard: 30–60 menit · deep: 1–4 jam) dan plafon biaya `--max-budget`. Tester menjalankannya di
   terminalnya sendiri (env LLM ada di sana). Jalankan dari agen **hanya** bila user memintanya eksplisit **dan**
   `check` siap — pakai `run_in_background`, jangan foreground.
5. Sarankan jangan bersamaan dengan run Playwright berakun sama dan jangan saat slot ekspose QA (data bersama).

## Mode report

1. ```bash
   node scripts/strix/strix-scan.js collect --name <nama> --run <strix_runs/<run>>
   ```
2. Baca berkas kandidat yang tercetak (laporan/temuan Markdown/JSON). Format output Strix tidak dibakukan di
   dokumentasinya — selalu ikuti apa yang ada di folder run, jangan mengandaikan nama berkas.
3. Tulis `results/securities/<nama>-strix/security-report.md` persis template **security-report-template**, dengan:
   - `Spec File` → `Strix run <strix_runs/…> (mode <mode>)`; `Authority` → `✅ Izin tertulis: <rujukan dari scan.json>`;
     `Destructive Mode` → `OFF (instruksi Strix melarang payload destruktif)`.
   - Satu TC `SEC<NN>-A0x` per temuan Strix yang tervalidasi; petakan ke OWASP Top 10:2025.
   - Severity: pakai rubrik skill, bukan label Strix mentah — catat label asli Strix di kolom keterangan bila beda.
   - Temuan Strix berstatus belum tervalidasi/tanpa PoC → `Suspicious`, bukan `Vulnerable`.
   - Samarkan token, cookie, password, NIK/NPWP/paspor di bukti. Jangan menyalin respons mentah utuh.
   - Temuan yang menyentuh host di luar `allow_hosts` → **jangan dilaporkan sebagai temuan**; laporkan sebagai insiden
     cakupan ke user.
4. Verifikasi ulang tiap temuan High/Critical secara manual (read-only, mis. satu permintaan `page.request`) sebelum
   ditulis `Vulnerable`; yang tidak dapat direproduksi → `Suspicious`.
5. Devlog: tambahkan entri `### <tanggal> — /imp.strix <nama>` (mode, target, durasi, jumlah temuan per severity,
   rujukan izin) di devlog dari `node scripts/lib/kit-config.js --get devlog`. Jangan buat tiket Sentric otomatis —
   tawarkan lewat `/imp.sentric`.

## Lapor

```
🛡️ Strix <nama> — <prepare: siap dijalankan | report: n temuan>
   Target: <host…> · Mode: <mode> · Budget: $<n> · Izin: <rujukan>
   Critical/High/Medium/Low/Info: a/b/c/d/e   (report)
   Berkas: results/securities/<nama>-strix/{scan.json, instruction.md, security-report.md}
```

## Aturan
- Staging saja. Produksi & sistem eksternal tidak dapat di-override dari command ini (tidak ada `--force-prod`).
- Jangan commit; `strix_runs/` & `.probe/` di-gitignore, `results/securities/` di-commit (CONFIDENTIAL — sebutkan ke user).
- Jangan menempel kunci API/kredensial ke chat, berkas tracked, atau argumen perintah yang tercatat di riwayat.
