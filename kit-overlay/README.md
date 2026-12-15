# Kit Overlay QA

Kustomisasi kit `imp-qa-claude-kit` yang dibuat di project QA TKA Online, dikemas supaya **tidak hilang saat `/imp.update`** dan **bisa dipasang di project QA lain**.

Masalah yang diselesaikan: folder `.claude/` di-gitignore dan ditimpa seluruhnya oleh `/imp.update`. Tanpa overlay, setiap command/skill yang diubah atau ditambah hilang tanpa jejak.

## Isi

```
kit-overlay/
├── manifest.json          daftar file per grup + paket npm yang dibutuhkan
├── install.js             pasang · --check · --capture · --dry-run · --target · --groups
├── settings.patch.json    hook Node (pengganti hook python3) + daftar command di pesan SessionStart
├── claude/                salinan file .claude/ yang dikustom (commands, skills, scripts)
└── project/               script & template untuk root project
    ├── qa-kit.config.example.json        → disalin jadi qa-kit.config.json
    ├── scripts/slide/narrative.example.json → disalin jadi scripts/slide/narrative.json
    └── scripts/laporan/narasi.example.json → disalin jadi scripts/laporan/narasi.json
```

| Grup | Isi | Prasyarat |
|---|---|---|
| `core` | Hook Node, template test-report 12 kolom (Priority/Ref) + validator, prioritas risiko & teknik desain test, generator identitas Indonesia, pola auth/interception/API, OWASP Top 10:2025, WCAG 2.2, contract/load/visual (`/imp.contract`, `/imp.visual`), `/imp.plan` Langkah 2b/2b-bis/2c, screenshot lokal tanpa S3, `qa-kit.config.json` | — |
| `sentric` | `/imp.sentric` (AC, centang fase, tiket bug 7 section), MILESTONE-INDEX, AC item Project Control | MCP `sentric` |
| `reporting` | `/imp.dashboard` (HTML; susunan laporan per modul dari key `dashboard` di `qa-kit.config.json`, fallback per milestone), `/imp.slide` (PPT, urutan modul = susunan yang sama) dan `/imp.laporan` (Laporan Hasil Pengujian formal .docx + .md untuk klien/PO) dari test-report + devlog, `/imp.userguide-docx` (COMPLETE-USER-GUIDE.md → .docx); skill `sop-devlog-qa` + `scripts/devlog/susun.js` mengurutkan tabel modul devlog dengan susunan yang sama | `pptxgenjs` |
| `sumber` *(opsional)* | `/imp.sumber` — analisa Project Control, Excel Project Controller, prototipe UI/UX | `exceljs`, MCP `sentric`. Polanya dari TKA Online — sesuaikan isi skill |
| `uat` *(opsional)* | `/imp.uat` — skenario UAT level journey bisnis → workbook template Google Sheet (Test_Cases + Dashboard + Referensi_QA), ID stabil, tarik hasil eksekusi | `exceljs`, key `uat` di `qa-kit.config.json` (modul, prefix, persona, pemetaan test) |
| `sso` *(opsional, khusus TKA Online)* | `/imp.sso` — impor sesi TKA akun Pemberi Kerja dari login manual SIAPkerja (Cloudflare menolak login SSO dari Playwright) + `pnpm sso:status` | helper project `tests/support/helpers/auth.ts` (`ssoSessionFile`, `tkaSessionEmail`, `SIAPKERJA_SSO_ROLES`); script `sso:import`/`sso:status` di `package.json` |
| `strix` *(opsional)* | `/imp.strix` — pentest AI [Strix](https://github.com/usestrix/strix) ke staging: guard target (allowlist host, blok produksi & sistem eksternal), izin tertulis tiap run, instruksi cakupan, hasil run → `security-report.md` | Strix CLI + Docker + kunci LLM di mesin tester; key `strix` di `qa-kit.config.json`; `strix_runs/` di `.gitignore` |
| `memori` *(opsional)* | `/imp.memori` — rangkum session Claude ke auto-memory per project (keputusan, koreksi, status akun/data, jebakan teknis), daftar/cari, lint & rapikan catatan usang/ganda | — (folder memori Claude Code di `~/.claude/projects/<slug>/memory/`, di luar repo) |

Default: `core`, `sentric`, `reporting`. Tambah `sumber`/`uat`/`sso`/`strix`/`memori` dengan `--groups core,sentric,reporting,sumber,uat,sso,strix,memori` atau `--groups all`.

## Pemakaian

### Setelah `/imp.update` (project ini)

```bash
node kit-overlay/install.js --check --groups all   # lihat apa yang hilang/berubah
node kit-overlay/install.js --groups all           # pasang ulang
```

File `.claude/` yang tertimpa dibackup ke `.claude/.overlay-backup/<waktu>/`. Setelah itu buka `/hooks` atau restart Claude Code supaya hook baru aktif.

### Setelah mengedit command/skill/script

Edit tetap dilakukan di `.claude/` dan `scripts/` seperti biasa, lalu bawa perubahannya ke overlay:

```bash
node kit-overlay/install.js --capture --groups all --dry-run   # lihat yang berubah
node kit-overlay/install.js --capture --groups all             # salin ke kit-overlay/
git add kit-overlay && git commit                              # simpan versinya
```

Command/skill **baru** harus didaftarkan dulu di `manifest.json` (grup yang sesuai), baru `--capture`. Template di `project/` (config & narasi contoh) dirawat langsung di overlay: `--capture` tidak menimpanya dengan nilai project ini.

### Memasang di project QA lain

Syarat: kit dasar sudah terpasang di project tujuan (ada `.claude/`).

```bash
node <path>/kit-overlay/install.js --target <root-project-tujuan> --dry-run   # rencana
node <path>/kit-overlay/install.js --target <root-project-tujuan>             # pasang
```

Atau salin folder `kit-overlay/` ke repo tujuan dan jalankan dari sana, supaya overlay ikut ter-commit di repo itu.

Setelah dipasang:

1. **Isi `qa-kit.config.json`** (disalin dari contoh): nama aplikasi, devlog, Sentric (hapus objeknya bila tidak dipakai), dan `dokumen_acuan` (kosongkan bila belum ada dokumen analisa — `/imp.plan` Langkah 2c dilewati). Cek dengan `node scripts/lib/kit-config.js --check` sampai tidak ada placeholder `<…>`. Isi juga `app.instansi` + `app.instansi_lengkap` (pembaca & sampul `/imp.laporan`), `devlog_alias` (opsional, `scripts/devlog/susun.js`), dan `sumber.project_controller` (opsional, `/imp.sumber excel`). Command & skill tidak lagi memuat nilai khusus TKA Online; contoh bertanda "mis." atau catatan **Project lain** di skill `sumber-data-acuan` dan `uat-scenario-design`.
2. **Pasang paket npm** grup yang dipilih (dicetak installer), mis. `pnpm add -D pptxgenjs exceljs`.
3. **Putuskan kebijakan**:
   - **Screenshot**: overlay memakai mode **lokal tanpa S3** (`/imp.implement`, `/imp.run`). Command audit lain (`/imp.security`, `/imp.a11y`, `/imp.perf`, `/imp.userguide`, `/imp.regression`) masih versi kit dasar dengan S3 — pilih satu mode secara konsisten.
   - **Commit**: hook memblokir commit yang memuat `Co-Authored-By`. Ubah `.claude/scripts/hook-guard.js` bila project tujuan memakai baris atribusi.
4. **Report lama** (10 kolom) gagal validator 12 kolom: migrasi dengan `node scripts/test-report/add-priority-ref.js --dry-run`, sesuaikan kata kunci rubrik di script itu dengan domain project, lalu jalankan tanpa `--dry-run` (backup `.bak` otomatis).
5. Buka `/hooks` atau restart Claude Code.

## Aturan installer

- File `.claude/` overlay **menimpa** versi di tujuan (lama dibackup). File di root project (**config, script, narasi**) **hanya disalin bila belum ada** — tidak pernah ditimpa, karena bisa sudah disesuaikan.
- `settings.json`: hanya slot hook yang diatur (`PreToolUse Bash`, `PostToolUse Write|Edit`, `PostToolUse Bash`) dan daftar command di pesan SessionStart yang diubah. Perintah lama yang memakai `python3` / `$CLAUDE_TOOL_INPUT` di slot itu dibuang (di Windows, `python3` adalah alias Microsoft Store dan hook lama tidak memblokir apa pun). `permissions`, `env`, dan bagian lain tidak disentuh.
- Command hanya ditambahkan ke pesan SessionStart bila file-nya memang terpasang.
- Idempoten: menjalankan ulang tanpa perubahan menghasilkan 0 file ditimpa.
- `--check` keluar dengan exit 1 bila ada drift — bisa dipakai di CI.

## Tidak termasuk

- `network-security-guide` dan `server-security-guide`: tidak diubah oleh kustomisasi ini dan bisa jadi versi kit yang lebih baru — biarkan dikelola kit dasar.
- Data project: `scripts/milestone-index/data/`, `scripts/sumber-data/state.json`, isi `docs/`, devlog, `narrative.json` terisi.
- Script domain TKA: `scripts/jabatan/`, `scripts/kbli-2025/`, `scripts/openapi/`.
- Memory Claude Code per pengguna (pelajaran seperti "push AC Sentric menimpa", "cleanup staging hanya per id"). Ringkasan pelajaran ada di `docs/20261021-rangkuman-update-skill-claude-qa-kit.md` §6.

## Riwayat pengujian (2026-11-01)

- `--check` pada project asal: 42 file `.claude` + 17 file project sesuai overlay.
- Simulasi project lain (salinan `.claude/` QA_PPSN): 20 file baru, 20 ditimpa, 13 file project disalin, hook python3 diganti Node, pemasangan ulang idempoten, hook memblokir perintah berbahaya (exit 2) dan meloloskan perintah aman.
- Simulasi `/imp.update` di project asal (file kustom dikembalikan ke kit dasar, lalu overlay dipasang): ke-42 file `.claude` identik dengan sebelum update.
