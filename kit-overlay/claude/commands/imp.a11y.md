---
description: Accessibility audit WCAG 2.2 Level AA pakai axe-core + Playwright. Generate spec a11y, scan halaman, generate a11y-report.md dengan WCAG criterion mapping + remediation. Support kode test (`0001`) interactive picker.
argument-hint: <kode|kode-range|fitur> ["<halaman-list>"] [--wcag-level=AA|AAA] [--prefer=newest|oldest] [--fail-fast]
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Task
---

# /imp.a11y — Accessibility Audit (WCAG 2.2)

Tugas: end-to-end accessibility audit aplikasi web — generate Playwright + axe-core spec, scan tiap halaman, detect WCAG violations, generate `a11y-report.md` dengan severity scoring + remediation.

Bahasa komunikasi: **Indonesia**.

## Argumen

`$ARGUMENTS` format:
```
<kode-test|fitur> ["<halaman-list>"] [--wcag-level=AA|AAA]
```

Argumen pertama dapat berupa **kode test 4-digit** (interactive mode) **atau** **slug fitur** (legacy mode):

### Mode A — Kode test (interactive picker, recommended)

- `<kode-test>` — 4-digit test code yang sudah ada hasil run di `results/tests/<kode>-*-test/`. Mendukung **single, range, atau discrete**:
  - **Single**: `0001` — audit 1 fitur
  - **Range**: `0001-0004` — audit 4 fitur
  - **Discrete**: `0001,0003,0007` — audit fitur tertentu
  - **Mixed**: `0001-0003,0005` — campuran
  - **Max** 20 kode per batch.
- Agent akan: resolve folder per kode → parse spec + test-report.md untuk extract halaman → tampilkan picker halaman → user pilih halaman mana yang mau di-scan axe.
- `"<halaman-list>"` (**opsional**) — kalau kosong, halaman di-extract otomatis. Kalau diisi, override (single mode) atau apply ke semua (batch mode dengan opsi tertentu).
- `--prefer=newest|oldest` (**opsional**, default `newest`) — di batch mode, auto-resolve multi-match folder per kode.
- `--fail-fast` (**opsional**) — di batch mode, stop di error pertama. Default lanjut.

Contoh:
```
# Single
/imp.a11y 0001                                  # interactive: pilih halaman
/imp.a11y 0007 --wcag-level=AAA                 # strict mode
/imp.a11y 0001 "/login, /dashboard"             # override halaman

# Multi-kode (batch)
/imp.a11y 0001-0004                             # 4 fitur, interactive batch picker
/imp.a11y 0001,0003,0007 --wcag-level=AAA       # 3 fitur, AAA strict
```

### Mode B — Slug fitur (legacy, backward compat)

- `<fitur>` — nama fitur untuk title report. Contoh: `login-flow`, `dashboard`, `user-management`.
- `"<halaman-list>"` (**wajib** di mode ini) — quoted string list halaman, pisah dengan koma. Contoh: `"/login, /dashboard, /profile"`.

Contoh:
```
/imp.a11y login-flow "/login, /forgot-password, /reset-password"
/imp.a11y dashboard "/dashboard" --wcag-level=AAA
```

### Flag umum (kedua mode)

- `--wcag-level=AA` (**default**) — atau `AAA` kalau user butuh strict compliance.

### Detection logic

Argumen pertama di-cek (urut prioritas):

1. **Mode A single**: `^[0-9]{4}$` (mis. `0001`)
2. **Mode A batch**: `^[0-9]{4}(-[0-9]{4})?(,[0-9]{4}(-[0-9]{4})?)*$` (mis. `0001-0004`, `0001,0003`)
3. **Mode B**: selain itu → slug fitur (halaman-list wajib)

Validasi batch sama dengan `/imp.security`: range terbalik abort, max 20 kode, dedupe duplicate.

Kalau argumen kurang/salah → tampilkan format + abort.

### ⚠️ Note: semantic argumen kedua di 3 command audit

Argumen kedua **berbeda semantic** antar command audit:
- `/imp.security` → scope deskripsi (form/endpoint detail)
- `/imp.a11y` → **halaman list** (URL paths)
- `/imp.perf` → halaman list (URL paths)

Jangan campur. Contoh **salah**: pakai scope-style (`"form login + session"`) untuk `/imp.a11y` — yang dibutuhkan list URL halaman.

## Asumsi penting

- Aplikasi sudah ter-setup di `/imp.setup` (baseURL + S3 mandatory).
- Halaman target reachable dari baseURL (login dulu otomatis kalau perlu auth).

## Langkah eksekusi

### 1. Pre-check dependency

Cek `@axe-core/playwright` ada di `package.json` deps. Kalau belum:
```bash
pnpm add -D @axe-core/playwright
```

Cek `.env` ada (S3 mandatory). Sama logic dengan `/imp.implement` Langkah 7 — abort kalau tidak ada, arahkan `/imp.setup`.

#### 1b. Verify / lazy-create `playwright.a11y.config.ts`

Cek file di root project. Kalau **MISSING** → lazy-create dari template di skill `playwright-bootstrap` section 3c (`playwright.a11y.config.ts`):
1. Load skill `playwright-bootstrap` → ambil isi block.
2. Inject `baseURL` dari `.ai-driven-development/qa.md`.
3. Write file ke root + `git add playwright.a11y.config.ts`.
4. Lapor: "📝 `playwright.a11y.config.ts` di-create — output isolated ke `test-results-a11y/` & `playwright-report-a11y/`."

**Kenapa terpisah**: a11y butuh sequential (`fullyParallel: false` + `workers: 1`) supaya axe scan tidak race + output terisolasi dari e2e.

### 2. Parse input + resolve fitur

#### 2a. Detect mode + parse multi-kode

Sama logic dengan `/imp.security` Langkah 2a:
- `^[0-9]{4}$` → **Mode A single** → 1 kode
- `^[0-9]{4}(-[0-9]{4})?(,...)?$` → **Mode A batch** → expand ke list kode (max 20)
- Selain itu → **Mode B**

#### 2b. Resolve kode test → folder hasil (Mode A only)

Loop per kode dalam `KODE_LIST`:
```bash
KODE="0001"
MATCHES=$(ls -d results/tests/${KODE}-*-test 2>/dev/null)
```
- 0 match → **single**: abort. **Batch**: skip + warn, lanjut.
- 1 match → ambil folder + extract `FITUR_SLUG` dari nama folder.
- >1 match → **single**: tampilkan list, user pilih. **Batch**: auto-pilih sesuai `--prefer=` (default `newest`).

Hasil: list `[(KODE, RESULTS_FOLDER, FITUR_SLUG), ...]`.

#### 2c. Extract halaman + interactive picker (Mode A only)

##### Batch mode preamble (kalau >1 kode)

```
📋 Batch a11y audit ({N} fitur):
  1. 0001-login-test    — fitur: login,    pages: 4
  2. 0002-checkout-test — fitur: checkout, pages: 3
  3. 0003-profile-test  — fitur: profile,  pages: 2

Mode pilihan halaman:
  [a] Per-fitur — interactive picker untuk setiap fitur (granular)
  [b] All pages — audit semua halaman dari setiap fitur (cepat)
  [c] Same set — input list halaman sekali, apply ke semua fitur (jarang relevant)
  [d] Cancel

Pilih [a/b/c/d]:
```

- **`a`**: loop interactive per fitur (panjang tapi granular).
- **`b`**: skip picker, audit semua halaman dari semua fitur.
- **`c`**: input halaman manual sekali, apply ke semua. Useful kalau halaman shared (mis. `/dashboard` dipakai banyak fitur).

Single-kode → skip preamble.

##### Per-fitur extraction (loop)

Identifikasi halaman yang dikunjungi di TC asli dengan **2 sumber**:

1. **Parse `tests/<kode>-*.spec.ts`** → grep `page.goto(...)`, `await expect(page).toHaveURL(...)`:
   ```bash
   grep -E "page\.goto\(|toHaveURL\(" tests/${KODE}-*.spec.ts | grep -oE "['\"\`][^'\"]+['\"]" | sort -u
   ```
2. **Parse `${RESULTS_FOLDER}/test-report.md`** → grep row tabel Test Cases (`^\| TC[0-9]+-[PNE] \|`), ekstrak kolom **Testing Steps** (kolom 5), cari URL pattern (`/[a-zA-Z][\w/-]*` atau `https?://...`). Tabel ini selalu ada (tidak hanya section Positive Screenshots).

Aggregate + de-duplicate URL. Kalau hasil kosong, fallback prompt user input manual.

Tampilkan ke user:

```
📋 Halaman yang dikunjungi di test 0001-login-test:

  1. /login           (5 visit di test)
  2. /dashboard       (3 visit di test)
  3. /forgot-password (1 visit di test)
  4. /profile         (2 visit di test)

  5. [Custom] Tambah halaman manual yang tidak di-list

Pilih halaman untuk a11y audit (axe scan):
  - Single: `1`
  - Multi: `1,3` (koma)
  - Range: `1-3` atau `1,3-4` (campuran)
  - Semua: `all`
  - Batal: `cancel`
```

Validasi sama dengan `/imp.security` (parse koma + range, custom option, max 3x re-prompt).

**Confirm step** — wajib tampilkan **Source** (input) dan **Output** (file yang akan dibuat).

**Single-kode**:
```
✅ A11y audit plan:
  - /login (WCAG 2.2 AA)
  - /forgot-password (WCAG 2.2 AA)

  Estimated test count: 2 halaman × 1 test = 2 test cases

📂 Source (functional test):
   results/tests/0001-login-test/test-report.md
   → kode test = 0001 (input dari Anda)

📝 Output (a11y audit baru):
   tests/a11y/0002-login-a11y.spec.ts
   results/a11ys/0002-login-a11y/a11y-report.md
   → NNNN a11y = 0002 (auto-increment di tests/a11y/)

ℹ️  Catatan: penomoran a11y (0002) ≠ kode test source (0001).

Lanjut? [yes/edit/cancel]
```

**Multi-kode (batch)**:
```
✅ Batch a11y audit plan ({N} fitur):

  Source → Output:
  1. 0001-login-test    → 0002-login-a11y     (4 halaman, WCAG AA)
  2. 0002-checkout-test → 0003-checkout-a11y  (3 halaman, WCAG AA)
  3. 0003-profile-test  → 0004-profile-a11y   (2 halaman, WCAG AA)

  Total: 9 halaman audit
  Estimated runtime: ~3-5 menit

📝 Output:
   - 3 spec di tests/a11y/0002-0004
   - 3 report di results/a11ys/<NNNN>-<fitur>-a11y/
   - 1 batch summary: results/a11ys/_batch-{TIMESTAMP}/batch-summary.md

Lanjut? [yes/edit/cancel]
```

#### 2d. Resolve nama file (kedua mode)

- **Mode A**: `FITUR_SLUG` dari Langkah 2b.
- **Mode B**: `<fitur>` di-slugify untuk filename.

Auto-generate: `tests/a11y/<NNNN>-<FITUR_SLUG>-a11y.spec.ts` (NNNN = 4-digit zero-padded auto-increment dari max existing, kalau kosong → `0001`).
Folder hasil: `./results/a11ys/<nama-file-tanpa-.spec.ts>/`.
Buat folder `tests/a11y/` kalau belum ada.

**Cross-reference (Mode A)**: simpan path `results/tests/<kode>-*-test/test-report.md` untuk dipakai di Langkah 10 (a11y-report.md).

### 3. Auto-load context

- Baca `.ai-driven-development/qa.md` → ambil `tester_name`, `base_url`, `basic_auth`
- Baca `tests/fixtures/credentials.ts` → identifikasi role yang tersedia (untuk login flow ke halaman protected)

### 4. Identifikasi halaman + login flow

**Mode A**: pakai list halaman dari Langkah 2c (yang dipilih user). Login flow dari `tests/<kode>-*.spec.ts` bisa di-reuse sebagai pre-condition (extract `beforeEach` atau pattern login di awal test).

**Mode B**: parse `<halaman-list>` → split per koma, normalize path.

Untuk setiap halaman, identifikasi apakah butuh login:
- Public pages (`/`, `/login`, `/about`) → no login
- Protected pages (`/dashboard`, `/admin/*`) → login pakai credentials.super_admin

### 5. Capture HTML pages (optional, untuk evidence)

Kalau halaman belum ada di `pages/<name>.html` → invoke agent **qa-page-capturer** untuk capture (sama dengan `/imp.plan` Langkah 4).

### 6. Generate spec a11y

File: `tests/a11y/<NNNN>-<fitur-slug>-a11y.spec.ts`

Load skill **a11y-testing-patterns** untuk pattern lengkap. Generate **1 test case per halaman**:

```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { credentials } from '../fixtures/credentials';

const TEST_NAME = '<test-name-without-spec.ts>';
const RESULTS_DIR = `./results/a11ys/${TEST_NAME}`;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];  // atau AAA kalau --wcag-level=AAA

test.describe('A11y Audit — {fitur} (WCAG 2.2 {AA|AAA})', () => {

  test.beforeAll(() => {
    if (!existsSync(RESULTS_DIR)) mkdirSync(RESULTS_DIR, { recursive: true });
  });

  test('A11Y01 Halaman /login WCAG 2.2 AA compliance', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    await page.screenshot({
      path: `${RESULTS_DIR}/screenshots/a11y-01-login.png`,
      fullPage: true
    });

    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();

    // Save violations untuk parsing detail di report
    writeFileSync(
      `${RESULTS_DIR}/a11y-violations-A11Y01.json`,
      JSON.stringify(results.violations, null, 2)
    );

    expect(results.violations).toEqual([]);
  });

  test('A11Y02 Halaman /dashboard WCAG 2.2 AA compliance', async ({ page }) => {
    // Login dulu kalau halaman butuh auth
    await page.goto('/login');
    await page.getByLabel(/email|username/i).fill(credentials.super_admin.email);
    await page.getByLabel(/password|kata sandi/i).fill(credentials.super_admin.password);
    await page.getByRole('button', { name: /masuk|login/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.screenshot({
      path: `${RESULTS_DIR}/screenshots/a11y-02-dashboard.png`,
      fullPage: true
    });

    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    writeFileSync(
      `${RESULTS_DIR}/a11y-violations-A11Y02.json`,
      JSON.stringify(results.violations, null, 2)
    );
    expect(results.violations).toEqual([]);
  });

  // Per halaman dalam <halaman-list>, generate 1 test
});
```

**Aturan code**:
- Pakai `withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])` untuk WCAG 2.2 AA (`wcag22aa` hanya berisi rule `target-size`; jangan pakai `wcag22a` — tidak ada). Tambah juga cek berbantuan script untuk 2.4.11, 3.2.6, 3.3.8 dari skill `a11y-testing-patterns` section "Kriteria baru WCAG 2.2". Kalau `--wcag-level=AAA`, tambah `'wcag2aaa', 'wcag21aaa'`.
- Screenshot per halaman → `a11y-NN-<page-slug>.png`
- Save violations JSON per test → untuk parsing report di Langkah 9

### 7. Eksekusi

**Single-kode**: 1 spec, 1 run. Pakai **config a11y** (bukan default):
```bash
pnpm exec playwright test tests/a11y/<nama-file> --config=playwright.a11y.config.ts --project=chromium --reporter=list
```
Output Playwright raw artifact ke `test-results-a11y/`, HTML report ke `playwright-report-a11y/`.

**Multi-kode (batch)**: loop sequential per spec yang di-generate. Default lanjut kalau 1 spec error; pakai `--fail-fast` untuk stop di error pertama.

**Beda dari `/imp.implement`**: di a11y testing, **test fail = ada violation** (= tujuan testing). Jangan retry untuk make-pass.

Analyze hasil:
- Test pass → halaman compliant
- Test fail → ada violation → parse `a11y-violations-A11YNN.json` untuk detail
- Kalau timeout/error network → retry max 2x (transient issue)

### 8. Pindahkan & rename artifact + upload S3

Sama dengan `/imp.implement` Langkah 6 (move + rename artifact) + Langkah 7 (upload S3):
- **Sumber artifact**: `test-results-a11y/` (bukan `test-results/`). Filter folder yang prefix-nya match dengan spec a11y yang Anda jalankan.
- Move + rename video ke `<TC-ID>.webm` (mis. `A11Y01.webm`)
- Move + rename trace
- Upload screenshots ke S3 (mandatory). Invoke helper dengan kategori `a11ys`:
  ```bash
  pnpm exec tsx tests/support/helpers/s3-upload.ts <test-name> a11ys
  ```
- Tulis `screenshots.json`
- Sama aturan parallel-safety: jangan hapus folder `test-results-a11y/`.

### 9. Severity scoring + violation aggregation

Untuk setiap test fail, parse `a11y-violations-A11YNN.json`:
- Baca array `violations`, setiap violation punya:
  - `id` (axe rule ID, mis. `color-contrast`, `label`)
  - `impact` (`critical` / `serious` / `moderate` / `minor`)
  - `tags` (WCAG criterion mapping)
  - `nodes` (affected elements + selector)
  - `description`, `helpUrl`

Mapping ke severity kit (lihat skill `a11y-testing-patterns`):
- `critical` → Critical
- `serious` → High
- `moderate` → Medium
- `minor` → Low

Aggregate count per severity untuk Findings Summary.

### 10. Generate `a11y-report.md`

File: `./results/a11ys/<test-name>/a11y-report.md`

**WAJIB ikut struktur persis** dari skill **a11y-report-template** (load skill itu — baca section "Aturan Strict" + "Template lengkap"). Aturan:

1. Copy struktur tepat — semua section, semua heading.
2. Group violations by severity (Critical → Low).
3. Setiap violation wajib punya: rule ID, WCAG criterion, severity, affected pages, affected elements (sample max 5), description, user impact, evidence (URL S3 screenshot), remediation, references.
4. Section "Manual Review Required" wajib ada — sebut WCAG criteria yang **tidak** ter-cover axe (mis. 1.3.2 Meaningful Sequence, 2.1.1 Keyboard), **termasuk 5 kriteria baru WCAG 2.2 A/AA yang tidak dicek axe** (2.4.11, 2.5.7, 3.2.6, 3.3.7, 3.3.8) beserta hasil cek berbantuan script kalau dijalankan.
5. **Cross-reference (Mode A only)**: tambah section "Related Functional Test" di awal report:
   ```markdown
   ## Related Functional Test

   - **Source test**: `results/tests/0001-login-test/test-report.md`
   - **Spec asal**: `tests/0001-login.spec.ts`
   - **Halaman di-audit**: /login, /forgot-password
   ```
6. **Batch member (Mode A batch only)**: tambah field "Batch ID" + link ke batch-summary.md.

### 10b. Generate batch-summary.md (Mode A batch only)

File: `./results/a11ys/_batch-<YYYYMMDD>-<HHMM>/batch-summary.md`

Format mirip batch-summary di `/imp.security` Langkah 9b — daftar audit, status, severity count, link ke a11y-report per fitur, plus aggregate violation count cross-feature. Pattern violation yang muncul di multiple fitur (mis. `color-contrast` di 3 dari 4 fitur) → flag di section "Cross-Feature Patterns" dengan suggest design system review.

### 11. Update devlog QA

Load skill **sop-devlog-qa** (terutama section "Aturan Parallel-Safe"). Tambah row di tabel "A11y Audit" dengan tanggal, fitur, count per severity, status compliant/non-compliant.

**Parallel-safe**: Read fresh sebelum Edit, pakai Edit tool (bukan Write), retry max 3x kalau anchor stale.

### 12. Update CLAUDE.md (kalau ada perubahan struktural)

Append row di section "A11y Audit History" (kalau belum ada section ini, buat baru).

**Parallel-safe**: Read fresh `CLAUDE.md` sebelum Edit, pakai Edit tool dengan anchor unik (tanggal + fitur Anda). Retry max 3x kalau anchor stale. Jangan Write full file.

### 13. Lapor ke user

```
♿ A11Y AUDIT SELESAI: tests/a11y/<nama-file>

Findings Summary:
  🔴 Critical: {N}
  🟠 High:     {N}
  🟡 Medium:   {N}
  🟢 Low:      {N}

Compliance: {Compliant / Mostly Compliant / Non-Compliant}

Output:
✅ Spec: tests/a11y/<nama-file>.spec.ts
✅ Report: ./results/a11ys/<test-name>/a11y-report.md
✅ Violations JSON: ./results/a11ys/<test-name>/a11y-violations-*.json (raw axe output)
✅ Screenshots: {N} uploaded ke S3
✅ Devlog: docs/devlogs/<YYYYMMDD>-<branch>.md
✅ CLAUDE.md: section "A11y Audit History" updated

Manual review yang masih perlu dilakukan:
- Keyboard navigation (Tab, Shift+Tab, Enter, Escape)
- Screen reader test (NVDA / VoiceOver)
- Cognitive load review

Langkah selanjutnya:
- Review report — prioritas Critical & High
- Setelah fix, jalankan ulang /imp.a11y untuk verify (regression)
```

**Mode A batch** tampilkan summary cross-feature, mirip pattern di `/imp.security`:
```
♿ BATCH A11Y AUDIT SELESAI ({N} fitur)

Aggregate Findings: 🔴 {sum} 🟠 {sum} 🟡 {sum} 🟢 {sum}

Per-fitur: ...

Output:
✅ {N} spec di tests/a11y/0002-...
✅ {N} report di results/a11ys/<NNNN>-<fitur>-a11y/
✅ Batch summary: results/a11ys/_batch-{TIMESTAMP}/batch-summary.md
```

## Aturan
- **Multi-kode batch** — max 20 kode per command, sequential execution. Default lanjut kalau 1 spec error; pakai `--fail-fast` untuk stop di error pertama.
- **Mode A (kode test) recommended kalau test functional sudah ada** — auto-extract halaman dari spec/report. Mode B (slug fitur) untuk audit halaman ad-hoc.
- **Mode A: pemilihan halaman wajib confirmed** — user explicitly pilih (atau ketik `all`).
- **WCAG 2.2 AA default** — kit ikut standard yang paling umum required (gov, edu, e-commerce). Override AAA cuma kalau user explicitly butuh.
- **Test fail = finding (bukan bug)** — sama dengan `/imp.security`. Jangan retry untuk make-pass.
- **Severity konsisten** — pakai mapping di skill `a11y-testing-patterns`. Jangan freestyle.
- **Manual review out-of-scope** — kit cuma run automated axe scan (cover ~57% WCAG criteria). Sebut limitation di report.
- **Disabled rules WAJIB di-document** — kalau user opt to disable rule (mis. `color-contrast` karena brand restriction), justify di report section "Disabled Rules".
