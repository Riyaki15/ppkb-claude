---
description: Help & overview workflow QA Agent — daftar semua /imp.* command, workflow tipikal, dan rangkuman state QA project.
allowed-tools: Read, Bash
---

# /imp.help — QA Agent Help

Tugas: tampilkan ringkasan command yang tersedia + state project saat ini. Read-only.

Bahasa: **Indonesia**.

## Tampilkan ke user

Render dengan format markdown biasa — **JANGAN** bungkus output dalam fenced code block, supaya tampilan natural (heading, list, link clickable). Pakai inline code (backtick) hanya untuk nama command dan path file.

Format output:

---

# 🧪 QA Agent — Playwright Test Automation

## Command yang Tersedia

**📦 Setup awal** (sekali per project)
- `/imp.install` — Inisialisasi project Playwright (config + folder + deps)
- `/imp.setup` — Set tester, baseURL, & credentials + generate/regenerate CLAUDE.md

**🧪 Testing (2-phase workflow)**
- `/imp.plan <fitur> [file.spec.ts] "<alur>"` — **Phase 1**: generate `test-report.md` DRAFT (skenario plan: positive + negative + edge case). User review file dulu sebelum execute.
- `/imp.implement <test-name>` — **Phase 2**: execute test plan dari DRAFT (generate spec → run → S3 upload → fill test-report.md FINAL). Pre-requisite: file DRAFT harus ada.
- `/imp.run [file|all]` — Run test existing + sync field hasil di test-report.md FINAL.
- `/imp.report [name|all]` — Regenerate `test-report.md` dari artifact run terakhir (untuk file FINAL existing).

**📊 Laporan status (lintas test)**
- `/imp.dashboard [publish]` — Generate dashboard monitoring `results/dashboard/index.html` dari semua test-report + devlog (progres per modul sesuai susunan template `qa-kit.config.json` → `dashboard.susunan` dan per milestone, hasil per modul › spec, tren, bug & tiket, selisih data). `publish` = sekaligus perbarui Artifact claude.ai.
- `/imp.slide [file.pptx]` — Generate laporan slide PPT 10 slide untuk tim proyek; narasi (kategori Fail, pola, block, keputusan) ditinjau lewat `scripts/slide/narrative.json`.
- `/imp.laporan [--out <path>] [--strict]` — Susun **Laporan Hasil Pengujian** formal (Word .docx + Markdown) untuk klien/PO (deliverable KAK): rangkuman seluruh test plan yang sudah dieksekusi — ringkasan eksekutif, kesiapan per modul, hasil, cacat, Fail & Block, keputusan PO/BA, rekomendasi, lampiran. Narasi formal di `scripts/laporan/narasi.json`; `--strict` untuk versi yang diserahkan.

**🔑 Sesi akun SSO**
- `/imp.sso [status | <role>]` — Impor sesi TKA Online akun Pemberi Kerja dari **login manual** tester (SIAPkerja SSO ditolak Cloudflare untuk browser Playwright), atau cek status sesi semua akun SSO. Test lalu dijalankan dengan `QA_SSO_MANUAL=1`. Skrip: `pnpm sso:import` / `pnpm sso:status`.
- `/imp.memori [ringkas | list [tipe] | cari <kata> | rapikan]` — Memori session Claude (auto-memory per project, indeks `MEMORY.md` dimuat tiap session): **ringkas** session ini jadi catatan (keputusan, koreksi, status akun/data, jebakan teknis) setelah disetujui, **list/cari** catatan, **rapikan** catatan usang/ganda (lint; hapus/gabung dengan persetujuan). Skrip read-only: `scripts/memori/memori.js`.
- `/imp.replan <NNNN|--laporan>` — Re-plan **bertahap** test plan yang sudah ada saat sumber acuan berubah (tahap 1: salinan tiket `docs/tiket/`). Dampak dihitung script dari baseline `plan-sumber.json` (`replan-dampak.js`), model hanya merevisi TC terdampak lewat `plan-apply.js` (`tabel_tiket` untuk penomoran ulang Flow/Constraint/AC); kontradiksi → keputusan KEP; hasil FINAL yang tidak berubah isinya tidak di-reset.
- `/imp.sumber [pc|excel|uiux|prototipe|index|all] [file.xlsx]` — Analisa sumber data acuan (Sentric Project Control ekspor/live, Excel Project Controller, repo prototipe Sentric UI/UX, prototipe ter-deploy) → dokumen probis (`kit-config.js --doc probis`) §23/§19, dokumen analisa prototipe, `scripts/sumber-data/state.json`, lalu **selalu** memperbarui `MILESTONE-INDEX.md` + analisa ketidaksesuaian Sentric ↔ test plan (tiket arsip/hilang, AC berubah, item PC dihapus, nomor PC usang, sub-task belum dirujuk, test siap dieksekusi). `index` = hanya langkah MILESTONE-INDEX & kecocokan. **Hanya baca** terhadap Sentric & prototipe. Peta sumber: `docs/referensi-sumber-data.md`.

**🤝 UAT (User Acceptance Test)**
- `/imp.uat [modul…|all] [--build] [--merge <unduhan.xlsx>]` — Susun/perbarui skenario UAT **level journey bisnis PO & user** (bukan TC teknis) per modul dari probis, analisa prototipe, dan test plan → `results/uat/skenario/*.json` → workbook template Google Sheet tim (`results/uat/Skenario-UAT-TKA-Online.xlsx`: Test_Cases + Dashboard + Referensi_QA). ID stabil (pensiun, bukan nomori ulang). `--build` = build ulang tanpa agen; `--merge` = tarik hasil eksekusi dari unduhan Google Sheet. Modul/prefix/persona di `qa-kit.config.json` → `uat`.

**📚 Dokumentasi end-user**
- `/imp.userguide [name]` — Konversi test-report → user guide Bahasa Indonesia
- `/imp.merge-userguide` — Gabungkan semua user guide jadi satu file print-ready
- `/imp.userguide-docx [--lebar 900] [--kualitas 0.7] [--asli]` — Konversi `COMPLETE-USER-GUIDE.md` ke Word .docx (sampul, daftar isi, screenshot JPEG diperkecil ±67 MB)

**🧩 Test Suite (composed scenario)**
- `/imp.suite.plan <suite-name>\nFlow: ...\nHasil: ...` — **Phase 1**: parse narasi user → generate `suite-report.md` DRAFT (composed flow lintas-test, suite-level assertions, capture point). User review file dulu. Pre-requisite: TC functional yang di-reference sudah punya helper exportable (lihat `/imp.implement` Langkah 4d-bis).
- `/imp.suite.implement <suite-slug>` — **Phase 2**: generate `tests/suites/<slug>.spec.ts` yang compose helper TC dari `tests/support/flows/*.flows.ts` (pure module, bukan import dari spec) + login multi-role + capture metric + suite-level assertion → run → fill suite-report.md FINAL.

**🔐 Security**
- `/imp.security <kode|kode-range|fitur> ["<scope>"] [--owasp=A01,A05] [--prefer=newest|oldest] [--fail-fast] [--destructive] [--force-prod]` — Security audit OWASP Top 10. **Mode A**: kode test 4-digit (`0001`) atau range (`0001-0004`) atau discrete (`0001,0003`) → extract konteks fitur → interactive picker pilih **kategori OWASP** (bukan TC e2e). Multi-kode = batch sequential, max 20. **Mode B**: slug fitur + scope manual. **Wajib izin tertulis**. Hard-block production. Generate `security-report.md` dengan CVSS severity (+ batch-summary kalau multi-kode).
- `/imp.strix [check | prepare <nama> <url…> [--mode quick|standard|deep] [--focus "…"] [--auth] | report <nama> <strix_runs/run>]` — Pentest AI **Strix** (usestrix/strix, Docker + LLM) ke **staging saja**: guard target dari `qa-kit.config.json` → `strix` (allowlist host, blok produksi/SSO/OSS/SIMPONI), **izin tertulis tiap run**, instruksi cakupan; Strix dijalankan tester, hasil run diubah jadi `results/securities/<nama>-strix/security-report.md`. Skrip: `scripts/strix/strix-scan.js`.

**♿ Accessibility**
- `/imp.a11y <kode|kode-range|fitur> ["<halaman-list>"] [--wcag-level=AA|AAA] [--prefer=newest|oldest] [--fail-fast]` — A11y audit WCAG 2.2 (default AA) pakai axe-core. **Mode A**: kode test atau range → interactive picker pilih halaman. Multi-kode = batch sequential, max 20. **Mode B**: slug + halaman-list manual.

**⚡ Performance**
- `/imp.perf <kode|kode-range|fitur> ["<halaman-list>"] [--mode=mobile|desktop|both] [--threshold=<json-path>] [--prefer=newest|oldest] [--fail-fast]` — Performance audit Lighthouse — score Performance/A11y/BP/SEO + Core Web Vitals (LCP, CLS, INP). Median dari 3 run. **Mode A**: kode atau range → interactive picker. Multi-kode = batch sequential, max 20 (perhatikan runtime!). **Mode B**: slug + halaman-list manual.
- `/imp.contract <kode|kode-range> ["<endpoint-list>"] [--source=<openapi>|probis|recorded] [--snapshot] [--skip-gate]` — API contract test (status, JSON Schema, amplop error, auth per role, OWASP API Top 10 2023) untuk endpoint di balik test functional. Setelah suite stabil (P1 2× Pass tanpa retry). Output `results/contracts/<kode>-<fitur>-contract/contract-report.md`.
- `/imp.visual <kode|kode-range> ["<halaman-atau-state>"] [--update-baseline --grep=<VIS> --reason=<tiket>] [--skip-gate]` — Visual regression `toHaveScreenshot`. Baseline hanya di Linux/CI dan ditinjau manusia; update per test dengan rujukan. Output `results/visuals/<kode>-<fitur>-visual/visual-report.md`.

**🔁 Regression**
- `/imp.regression [--baseline=<git-ref>] [--scope=all|e2e|security|a11y|perf]` — Run semua spec, compare dengan baseline (default merge-base main). Detect status flip + perf degradation. Exit code untuk gate CI/CD.

**🗄️ Test Data**
- `/imp.data <action> [type] [count]` — Generate fake data realistic via @faker-js/faker (locale id_ID default). Actions: `init`, `generate <type> <count>`, `list`, `clear <type>`.

**🔍 Search**
- `/imp.search <keyword> [--type=spec|report|devlog|pages|all]` — Search across test suite (specs, reports, devlogs, captured pages).

**🔗 Sentric (Project Control)**
- `/imp.sentric link [--project="<nama>"] [--test=<name>] [--relink]` — Ikat repo ke project Sentric + petakan test ↔ baris Project Control. **Nol tulis** ke Sentric, hasilnya ke `.ai-driven-development/sentric.md`. Prasyarat dua mode di bawah.
- `/imp.sentric ac <test|all> [--push-ticket] [--item=<id>] [--group] [--dry-run]` — Susun acceptance criteria dari `test-report.md` → plan → **persetujuan** → tulis ke kolom `acceptance_criteria` baris Project Control (opsional dorong ke tiket).
- `/imp.sentric flag <test|all> [--qa] [--staging] [--prod] [--evidence="..."]` — Centang fase berdasarkan **bukti**: `qa` butuh report FINAL + semua TC Pass, `staging` butuh test yang benar-benar jalan di URL staging, `prod` selalu butuh flag eksplisit + kalimat bukti.
- `/imp.sentric <permintaan bebas>` — Mode ad-hoc: baca charter/bispro/ERD/tiket dengan lensa QA. Tulis tetap terkunci di balik plan + persetujuan.

**🔄 Maintenance**
- `/imp.update` — Update kit ke versi terbaru + regenerate CLAUDE.md

**ℹ️ Help**
- `/imp.help` — Tampilkan halaman ini

## Workflow Tipikal

1. `/imp.install`
2. `/imp.setup`
3. `/imp.plan <fitur> "<alur>"` — generate test plan (DRAFT)
4. _Review `results/tests/<test>/test-report.md`, edit manual kalau perlu_
5. `/imp.implement <test-name>` — execute plan (DRAFT → FINAL)
6. `/imp.userguide [test-name]`
7. `/imp.merge-userguide`

## Output Side-Effect

**`/imp.plan`** (Phase 1):
- `results/tests/<test-name>/test-report.md` — DRAFT (skenario, hasil placeholder)

**`/imp.implement`** (Phase 2):
- `tests/e2e/<file>.spec.ts` — test code (thin wrapper — import helper TC dari `tests/support/flows/<entity>.flows.ts`)
- `tests/support/flows/<entity>.flows.ts` — TC helper exportable (`runTC01P`, `runTC02N`, dst.) — pure module, di-reuse oleh `/imp.suite.implement`
- `results/tests/<test-name>/test-report.md` — FINAL (skenario + hasil)
- `results/tests/<test-name>/screenshots.json` — mapping S3
- `results/tests/<test-name>/{videos,traces}/` — Playwright artifacts
- `docs/devlogs/<YYYYMMDD>-<branch>.md` — devlog kumulatif per branch
- `CLAUDE.md` — auto-update daftar test

**`/imp.suite.plan`** (Phase 1):
- `results/suites/<slug>/suite-report.md` — DRAFT (composed flow + suite-level assertions, hasil placeholder)

**`/imp.suite.implement`** (Phase 2):
- `tests/suites/<slug>.spec.ts` — suite spec (compose helper TC dari `tests/support/flows/*.flows.ts`)
- `tests/support/suite-context.ts` — type SuiteContext (lazy-create)
- `tests/support/helpers/auth.ts` — `loginAs()` helper (lazy-create)
- `tests/support/helpers/suite-capture.ts` — `captureMetric` + `captureSuiteScreenshot` (lazy-create)
- `results/suites/<slug>/suite-report.md` — FINAL
- `results/suites/<slug>/screenshots.json` — mapping S3 (kategori `suites`)
- `docs/devlogs/<YYYYMMDD>-<branch>.md` — section "Suite Run"

---

**`/imp.sentric link`**:
- `.ai-driven-development/sentric.md` — project_id + env_map + mapping test ↔ item_id (gitignored, nol tulis ke Sentric)

**`/imp.sentric ac` / `/imp.sentric flag`** (setelah disetujui user):
- Sentric — kolom `acceptance_criteria` / centang `qa`,`staging`,`prod` di baris Project Control
- Sentric — section Acceptance Criteria di tiket (kalau `--push-ticket`)
- `docs/devlogs/<YYYYMMDD>-<branch>.md` — section "Sentric Sync" (satu-satunya jejak audit; Sentric tidak simpan riwayat kolom ini)

---

## State project

Cek `.ai-driven-development/qa.md` + file lain. Setelah help di atas, tampilkan rangkuman state pakai format list (bukan code block):

**📋 State project saat ini:**
- Tester: `{tester_name}` _atau_ `(belum di-set — jalankan /imp.setup)`
- Base URL: `{base_url}` _atau_ `(belum di-set — jalankan /imp.setup)`
- Installed: `{installed_at}` _atau_ `(belum — jalankan /imp.install)`
- CLAUDE.md: `ada` _atau_ `(belum — jalankan /imp.setup)`
- Test count: `{jumlah file di tests/e2e/*.spec.ts}`
- Devlog branch aktif: `{path docs/devlogs/<YYYYMMDD>-<branch>.md}` _atau_ `(belum ada)`
- Sentric: `{project_name} — {n} test ter-mapping` _atau_ `(belum di-link — jalankan /imp.sentric link)`
- Konfigurasi kit (`qa-kit.config.json`): ringkasan baris pertama `node scripts/lib/kit-config.js --check` + jumlah ✗/⚠️ _atau_ `(belum ada — command memakai default generik; salin & sesuaikan dari project lain)`

### Konfigurasi kit per project — `qa-kit.config.json` (tracked)

Semua nilai khusus project yang dipakai command, skill, dan `scripts/` kustom ada di satu file di root repo. Isi: `app` (nama, nama_pendek, instansi, label_environment), `repo.web_url` (kosong = dari `git remote`), `devlog`, `sentric` (host, project_id, project_nama, uiux_project_id, uiux_repo, uiux_url — hapus bila tidak memakai Sentric), dan `dokumen_acuan` (daftar dokumen untuk `/imp.plan` Langkah 2c: no, peran, path, cari, dipakai_untuk, besar).

```bash
node scripts/lib/kit-config.js --check                # validasi (exit 1 bila ada ✗)
node scripts/lib/kit-config.js --get app.nama_pendek  # satu nilai
node scripts/lib/kit-config.js --docs                 # tabel dokumen acuan
node scripts/lib/kit-config.js --doc probis           # path dokumen per peran
node scripts/lib/kit-config.js --blob <sha> <path>    # URL file di repo, terkunci commit
```

URL aplikasi & tester **tidak** di file ini — tetap di `.ai-driven-development/qa.md` (per engineer, diisi `/imp.setup`).

Kalau file state tidak ada sama sekali:

**📋 State project:** belum ada — mulai dengan `/imp.install`

## Aturan

- Command ini **read-only**. Untuk action, user harus jalankan `/imp.<verb>` yang sesuai.
- **JANGAN** wrap seluruh output dalam fenced code block — itu bikin tampilan kelihatan kayak copas terminal. Pakai markdown native (heading, list, inline code) supaya render natural di Claude Code.
