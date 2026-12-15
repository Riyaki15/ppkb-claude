---
description: Generate / regenerate laporan testing markdown ke ./results/tests/<test-name>/test-report.md dari hasil run Playwright terakhir.
argument-hint: <test-name> | all
allowed-tools: Read, Write, Edit, Bash, Glob
---

# /imp.report — Generate Laporan Markdown

Tugas: bikin (atau update) `./results/tests/<test-name>/test-report.md` dari artifact run Playwright terakhir. Beda dengan `/imp.implement`: command ini **tidak generate kode** atau **tidak run test** — hanya bikin report.

Bahasa komunikasi: **Indonesia**.

## Argumen

`$ARGUMENTS`:
- `all` (atau kosong) → generate report untuk SEMUA test yang punya artifact di `test-results/`
- `<test-name>` → spesifik (nama folder di `./results/tests/` atau nama file `.spec.ts` tanpa extension)

## Langkah eksekusi

### 1. Resolve target list
- `all` → list folder di `test-results/` (per test) atau `tests/e2e/*.spec.ts`
- `<name>` → satu target

### 2. Auto-load context
Baca `.ai-driven-development/qa.md`:
- `tester_name` → kalau kosong, arahkan user ke `/imp.setup`, abort
- `base_url` → untuk section "Test Configuration"

### 3. Untuk setiap target

#### 3a. Pre-check status existing test-report.md

Cek file `./results/tests/<test-name>/test-report.md` existing dengan parse banner quote / field Status:

- Banner `📋 DRAFT — Awaiting Approval` → **ABORT untuk target ini**, lapor: "{test-name} masih DRAFT — selesaikan flow `/imp.plan` + `/imp.implement` dulu (approve plan + run test) sebelum `/imp.report`. `/imp.report` tidak boleh skip approval checkpoint."
- Banner `🔄 IN PROGRESS — Test Running` → **ABORT untuk target ini**, lapor: "{test-name} masih running via `/imp.implement`. Tunggu sampai selesai (banner jadi FINAL) lalu retry `/imp.report`."
- Banner `✅ FINAL — Test Completed` → lanjut step 3b (regenerate full report dengan latest artifact, treat as Phase 2 update).
- File NEW (belum ada) → lanjut step 3b (full Phase 2-style generate, langsung FINAL — karena artifact sudah ada dari run sebelumnya, no approval needed).

Kalau **multi-target** (`all` atau multiple): skip target yang abort, lanjut ke target berikutnya. Lapor partial di Langkah 4.

#### 3b. Generate / regenerate report

1. **Pastikan folder hasil ada**: `./results/tests/<test-name>/` (buat kalau belum)
2. **Cari artifact** dari `test-results/` Playwright:
   - JSON results di `playwright-report/results.json` (kalau ada)
   - Video, trace, screenshot per test
3. **Pindahkan artifact yang relevan** ke `./results/tests/<test-name>/videos/`, `./results/tests/<test-name>/traces/` (kalau belum ada di sana). **JANGAN hapus folder `test-results/`** atau subfoldernya (jangan `rm -rf test-results/`) — folder itu bisa lagi dipakai agent/proses lain yang jalanin test paralel. Cukup move file artifact per-file; subfolder kosong dibiarkan saja. Cleanup adalah keputusan manual user.
4. **Generate `test-report.md`** dengan struktur **persis** seperti skill **test-report-template** (load skill itu — baca section "Aturan Strict")
   - **WAJIB ikut struktur 100%**: semua section, semua heading, semua tabel — copy dari template di skill. Jangan skip section walaupun datanya tidak ada (isi `-` atau `N/A`). Jangan tambah section baru. Jangan ubah format heading atau struktur tabel.
   - **Hanya konten field** yang boleh diubah (fill placeholder dengan data real).
   - Isi semua field: TITLE, TESTING BY, PERIOD, Status, Group Menu, Description, Pre-Condition, User Role, Test Data, Test Execution Summary, General Conclusion, Tiket / Reference, Tracker, Test Cases (12 kolom — Priority & Ref di akhir, dipertahankan dari DRAFT; TANPA File Attachment), Test Coverage Analysis, Test Artifacts (screenshots inline only — TANPA HTML Report / Trace Files section), Test Execution Details, Technical Implementation Details, Quality Metrics, Recommendations & Findings, Conclusion, Footer.
   - Kalau JSON results ada → extract duration, pass/fail count dari sana
   - Kalau JSON results tidak ada → field metric isi `-` atau `N/A`, sebutkan di Comment "Run terakhir tidak meninggalkan results.json — beberapa metric tidak tersedia". **JANGAN** skip section.

#### 3c. Validate test-report.md (anti-drift gate)

Setelah generate, jalankan validator built-in **per file**:

```bash
node .claude/scripts/validate-report.js results/tests/<test-name>/test-report.md
```

- **Exit 0** → lanjut ke target berikutnya / Langkah 4.
- **Exit non-zero** → struktur drift. Output validator list pelanggaran dengan line number. Agent **WAJIB fix file** sesuai output, lalu re-run validator. Loop sampai exit 0.
- **Maksimal 3x retry** per file. Kalau masih gagal → catat di laporan Langkah 4 sebagai partial fail dengan output validator + minta intervensi manual user.

Validator cek: H1 wajib `# Test Type: Functionality` di line 1 (tidak ada H1 lain), 15 header flat dengan urutan canonical, 12 kolom Test Cases + Priority/Ref per baris, sub-heading literal, banner & Status valid.

### 4. Lapor
```
✅ Report di-generate: {N} test
   - ./results/tests/0001-login-test/test-report.md (status: ✅ FINAL)
   - ./results/tests/0002-user-crud/test-report.md (status: ✅ FINAL)
{kalau partial}
⚠️  Skip / abort untuk:
   - 0003-checkout: status DRAFT — selesaikan /imp.plan + /imp.implement dulu
   - 0004-payment: tidak ada artifact di test-results/, run dulu dengan /imp.run
```

## Aturan
- **Jangan** modifikasi `.spec.ts` atau jalankan test
- **Jangan** fake angka — kalau metric tidak ada, sebut eksplisit
- Format laporan WAJIB ikut skill **test-report-template** (jangan freestyle)
- **Phase awareness**: target dengan status DRAFT atau IN PROGRESS **JANGAN** di-touch — `/imp.report` cuma boleh regenerate FINAL atau generate fresh dari artifact (NEW file). Jangan skip approval checkpoint dari `/imp.plan`.
