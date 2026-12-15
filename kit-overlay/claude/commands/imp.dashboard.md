---
description: Generate dashboard monitoring pengujian (results/dashboard/index.html) dari semua test-report.md + devlog QA; opsional publish sebagai Artifact claude.ai yang bisa dibagikan.
argument-hint: [publish]
allowed-tools: Read, Bash, Glob, Write, Artifact, Skill
---

# /imp.dashboard — Dashboard Monitoring Pengujian

Tugas: perbarui dashboard monitoring dari data terbaru. **Tidak** menjalankan test dan **tidak** mengubah report/devlog.

Bahasa komunikasi: **Indonesia**. Load skill **qa-dashboard** dulu.

## Argumen

`$ARGUMENTS`:
- kosong → generate versi lokal saja
- `publish` → generate + publish/perbarui Artifact claude.ai

## Langkah

1. **Generate**
   ```bash
   node scripts/dashboard/gen.js                                        # lokal
   node scripts/dashboard/gen.js --fragment .probe/dashboard-artifact.html   # kalau publish
   ```
   Baca ringkasan JSON di output (plans, final, tc, pass/fail/block, bugs, syncIssues).

2. **Sinkronisasi** — kalau ada baris `! ...` (selisih report ↔ devlog), tampilkan ke user dan tawarkan memperbarui devlog. Jangan ubah apa pun tanpa persetujuan.
   - Baris `! Susunan laporan: …` = config `qa-kit.config.json` → `dashboard.susunan` salah (lihat skill qa-dashboard § Susunan laporan) — perbaiki config, bukan report.
   - Test plan baru yang jatuh ke grup "Modul lain (di luar susunan)" padahal termasuk salah satu modul template → sebutkan ke user dan tawarkan menambah nomornya ke `test` modul/sub yang tepat.

3. **Publish** (hanya bila argumen `publish`):
   - Load skill `artifact-design` (kontrak halaman).
   - Kalau `scripts/dashboard/artifact-url.txt` ada → publish dengan `url` itu (baca dulu dengan `action: "read"` bila sesi ini belum pernah publish). Kalau belum ada → publish baru dengan `icon: "chart"`, lalu tulis URL-nya ke file itu.
   - `file_path`: `.probe/dashboard-artifact.html`; `description`: "Status pengujian E2E <app.nama>: progres per modul & milestone, hasil per modul, tren, bug & tiket Sentric." (nama dari `node scripts/lib/kit-config.js --get app.nama`)
   - Ditolak karena login (`ANTHROPIC_AUTH_TOKEN`)? Sampaikan langkah unset + `/login`, jangan coba hosting lain.

4. **Lapor**
   ```
   ✅ Dashboard diperbarui: results/dashboard/index.html
      Plan FINAL x/y · TC dijalankan N · Pass/Fail/Block a/b/c · Bug open k
      Sinkronisasi: OK | <n> selisih (daftar)
      Artifact: <url> | tidak dipublish
   ```

## Aturan
- Angka hanya dari output generator — jangan menghitung ulang manual.
- Jangan commit; sebutkan file yang berubah.
