---
description: Search across test suite (specs, reports, devlogs, captured pages) untuk find test berdasarkan keyword/TC ID/fitur.
argument-hint: <keyword> [--type=spec|report|devlog|pages|all]
allowed-tools: Read, Bash, Glob, Grep
---

# /imp.search — Search Across Test Suite

Tugas: cari keyword di seluruh test suite — spec files, test reports, security reports, devlogs, captured HTML pages. Read-only.

Bahasa komunikasi: **Indonesia**.

## Argumen

`$ARGUMENTS` format:
```
<keyword> [--type=<scope>]
```

- `<keyword>` (**wajib**) — string yang dicari (case-insensitive). Bisa regex pattern (escape kalau perlu).
- `--type=<scope>` (**opsional**) — batasi search scope:
  - `spec` — cuma `tests/**/*.spec.ts`
  - `report` — `results/**/*.md` (test-report, security-report, a11y-report, perf-report, regression-report)
  - `devlog` — `docs/devlogs/*.md`
  - `pages` — `pages/*.html` (HTML capture)
  - `all` (default) — semua di atas

Contoh:
```
/imp.search login                          # search "login" di semua tempat
/imp.search "TC01-P" --type=report         # cari TC ID di reports
/imp.search "SQL injection" --type=spec    # cari security test SQL injection
/imp.search "Bug #1" --type=devlog         # cari bug di devlog
```

## Langkah eksekusi

### 1. Parse input

- Token pertama (sebelum `--`) = `<keyword>`
- Flag `--type=<scope>` opsional, default `all`
- Validasi keyword tidak kosong

### 2. Resolve scope ke path glob

- `spec` → `tests/**/*.spec.ts`
- `report` → `results/tests/*/test-report.md results/securities/*/security-report.md results/a11ys/*/a11y-report.md results/perfs/*/perf-report.md results/regressions/*/regression-report.md`
- `devlog` → `docs/devlogs/*.md`
- `pages` → `pages/*.html`
- `all` → semua di atas (gabung)

### 3. Search dengan grep

Pakai `grep -in` (case-insensitive, line number) per scope:

```bash
# Spec files — extract test names + scenarios
grep -in --include='*.spec.ts' -rE "<keyword>" tests/ 2>/dev/null

# Reports
grep -in -r "<keyword>" results/ --include='*.md' 2>/dev/null

# Devlogs
grep -in -r "<keyword>" docs/devlogs/ 2>/dev/null

# HTML pages
grep -in "<keyword>" pages/*.html 2>/dev/null
```

Maks 50 results per scope (avoid spam).

### 4. Format output

Group by scope, urutan: spec → report → devlog → pages.

Format per match:
```
{path}:{line}:  {1-line preview, max 100 char, highlight keyword di **bold**}
```

Contoh:
```
🔍 Search: "login" (scope: all)

📝 Spec files (3 match):
  tests/e2e/0001-login-test.spec.ts:5:   test.describe('Login flow — happy path', ...
  tests/e2e/0001-login-test.spec.ts:42:    await page.goto('/login');
  tests/security/0001-login-security.spec.ts:12: test('SEC01-A05 Login form rentan SQL injection', ...

📊 Reports (2 match):
  results/tests/0001-login-test/test-report.md:1:    # Testing menu Login
  results/tests/0001-login-test/test-report.md:23:   | TC01-P | Login dengan credentials valid ...

📓 Devlogs (1 match):
  docs/devlogs/20260429-setup-playwright.md:18: | Login | Visit /login → isi form ...

🌐 HTML pages (1 match):
  pages/login.html:12:   <h1>Login Form</h1>
```

Kalau **tidak ada match**: tampilkan `(tidak ada hasil untuk "<keyword>" di scope <scope>)`.

### 5. Lapor counter

Akhir output:
```
Total: {N} match di {M} file ({duration}ms)
```

## Aturan

- **Read-only** — JANGAN modifikasi file apapun.
- **Case-insensitive** by default — pakai `grep -i`.
- **No file size limit** — search semua, max 50 line per scope.
- **Skip binary** — auto-skip via `grep` (binary detection built-in).
- Kalau ada folder yang tidak ada (mis. `pages/` belum pernah di-create) → silent skip, tidak error.
- Kalau keyword punya regex special char (`*`, `?`, `[`, dll) — auto-escape kalau bukan intentional regex.
