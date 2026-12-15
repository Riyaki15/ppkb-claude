---
description: Regression test suite — run semua spec, compare hasil dengan baseline (default last commit di main), detect status flip + performance degradation. Output gate untuk CI/CD.
argument-hint: "[--baseline=<git-ref>] [--scope=all|e2e|security|a11y|perf]"
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Task
---

# /imp.regression — Regression Test Suite

Tugas: jalankan **semua** test existing dalam 1 batch, bandingkan dengan baseline run sebelumnya, generate `regression-report.md` dengan status flip detection (pass→fail = regression).

Bahasa komunikasi: **Indonesia**.

## Argumen

`$ARGUMENTS` format:
```
[--baseline=<git-ref>] [--scope=all|e2e|security|a11y|perf]
```

- `--baseline=<git-ref>` (**opsional**) — git reference untuk baseline. Default: `git merge-base HEAD main` (last common commit dengan main branch).
- `--scope=<type>` (**opsional**) — batasi scope test:
  - `all` (default) — semua test
  - `e2e` — `tests/e2e/*.spec.ts` (functional)
  - `security` — `tests/security/*.spec.ts`
  - `a11y` — `tests/a11y/*.spec.ts`
  - `perf` — `tests/perf/*.spec.ts`

Contoh:
```
/imp.regression
/imp.regression --baseline=main
/imp.regression --baseline=v1.2.0 --scope=e2e
```

## Asumsi penting

- Aplikasi sudah ter-setup di `/imp.setup`.
- Ada minimal 1 test existing dengan report (`results/tests/<test>/test-report.md`).
- Git history reachable (untuk extract baseline state).

## Langkah eksekusi

### 1. Pre-check

- Cek `tests/` folder ada dengan minimal 1 spec file.
- Cek `.env` ada (S3 mandatory).
- Cek git remote ada (untuk baseline ref).

### 2. Resolve baseline

```bash
# Default: last common commit dengan main
BASELINE_REF="${ARG_BASELINE:-$(git merge-base HEAD main 2>/dev/null || git merge-base HEAD master 2>/dev/null)}"

# Validate ref exists
git rev-parse --verify "$BASELINE_REF" >/dev/null 2>&1 || abort "Baseline ref invalid: $BASELINE_REF"

CURRENT_SHA=$(git rev-parse HEAD)
echo "Baseline: $BASELINE_REF"
echo "Current: $CURRENT_SHA"
```

Kalau baseline ref tidak valid → abort.

### 3. Snapshot baseline state

Untuk setiap test di scope, extract status dari **baseline commit**:

```bash
# Switch ke baseline commit di worktree terpisah (avoid disturb current state)
git worktree add /tmp/regression-baseline "$BASELINE_REF" 2>/dev/null

# Extract status per test dari baseline
for report in /tmp/regression-baseline/results/tests/*/test-report.md; do
  TEST_NAME=$(basename "$(dirname "$report")")
  STATUS=$(grep -oE '\| TC[0-9]+-[PNE] \|.*\| (Pass|Fail|Block)' "$report" | head -1)
  # Save to baseline-snapshot.json
done
```

Output: `/tmp/regression-baseline-snapshot.json` dengan struktur:
```json
{
  "baseline_ref": "abc1234",
  "tests": [
    {
      "spec_file": "tests/e2e/0001-login-test.spec.ts",
      "test_name": "0001-login-test",
      "tc_status": { "TC01-P": "Pass", "TC02-N": "Pass", ... },
      "duration": 18.7
    }
  ]
}
```

Cleanup worktree setelah extract:
```bash
git worktree remove /tmp/regression-baseline
```

**Aturan**: kalau test ada di current tapi tidak ada di baseline → mark sebagai `new` (tidak regression).

### 4. Run all tests in current

Pakai existing helper `/imp.run all` atau direct command:

```bash
# Run sesuai scope. Setiap audit type pakai config terpisah supaya
# artifact keluar ke test-results-<audit>/ (bukan campur di test-results/).
if [ "$SCOPE" = "all" ] || [ "$SCOPE" = "e2e" ]; then
  pnpm exec playwright test tests/e2e/ --project=chromium --reporter=json > /tmp/regression-e2e.json
fi
if [ "$SCOPE" = "all" ] || [ "$SCOPE" = "security" ]; then
  # Skip kalau config tidak ada (security audit belum pernah dijalankan)
  test -f playwright.security.config.ts && \
    pnpm exec playwright test tests/security/ --config=playwright.security.config.ts --project=chromium --reporter=json > /tmp/regression-security.json 2>/dev/null
fi
if [ "$SCOPE" = "all" ] || [ "$SCOPE" = "a11y" ]; then
  test -f playwright.a11y.config.ts && \
    pnpm exec playwright test tests/a11y/ --config=playwright.a11y.config.ts --project=chromium --reporter=json > /tmp/regression-a11y.json 2>/dev/null
fi
if [ "$SCOPE" = "all" ] || [ "$SCOPE" = "perf" ]; then
  test -f playwright.perf.config.ts && \
    pnpm exec playwright test tests/perf/ --config=playwright.perf.config.ts --project=chromium --reporter=json > /tmp/regression-perf.json 2>/dev/null
fi
```

**Note**: kalau folder `tests/<audit>/` ada tapi config-nya belum (`playwright.<audit>.config.ts`), regression akan **skip** scope itu. Itu safety — config dibuat lazy oleh command audit pertama kali (`/imp.security` / `/imp.a11y` / `/imp.perf`).

Capture exit code per scope. Jangan abort kalau ada fail — itu yang mau di-detect.

### 5. Pindahkan & rename artifact + upload S3

Untuk setiap test yang run, pindah artifact ke folder hasil sesuai scope (sama dengan command native masing-masing) + upload screenshots ke S3 (Langkah 4).

**Sumber → tujuan per scope** (artifact terisolasi per config):
- E2e: `test-results/` → `results/tests/<test>/`
- Security: `test-results-security/` → `results/securities/<test>/`
- A11y: `test-results-a11y/` → `results/a11ys/<test>/`
- Perf: `test-results-perf/` → `results/perfs/<test>/`

Loop per scope yang di-run, filter folder yang prefix-nya match dengan spec yang Anda jalankan.

### 6. Compare current vs baseline

Logic per test case (TC ID):

```
baseline_status = baseline-snapshot.tests[<test>].tc_status[<tc-id>]
current_status  = current-run.tests[<test>].tc_status[<tc-id>]

if baseline_status == undefined && current_status == defined:
  → flip = "new"
elif baseline_status == defined && current_status == undefined:
  → flip = "removed"
elif baseline_status == "Pass" && current_status == "Fail":
  → flip = "regression" (CRITICAL kalau TC*-P, HIGH kalau lain)
elif baseline_status == "Fail" && current_status == "Pass":
  → flip = "improvement"
elif baseline_status == current_status:
  → flip = "stable"
else:
  → flip = "other-change"
```

Performance comparison:
```
duration_delta = (current.duration - baseline.duration) / baseline.duration

if duration_delta > 0.5:  # > 50% slower
  → perf flag = "MEDIUM"
elif duration_delta > 0.2:  # > 20% slower
  → perf flag = "LOW"
else:
  → perf flag = "stable"
```

### 7. Severity classification

Hitung total per severity (lihat skill `regression-report-template`):
- **Critical**: regression di TC*-P (functional positive — happy path)
- **High**: regression di TC*-N atau TC*-E (negative/edge), security finding fall back, a11y critical baru muncul
- **Medium**: perf >50% slower, new flaky test
- **Low**: perf 20-50% slower, info-level change

### 8. Generate `regression-report.md`

File: `./results/regressions/<YYYYMMDD-HHMM>/regression-report.md`

**WAJIB ikut struktur persis** dari skill **regression-report-template** (load skill itu — baca section "Aturan Strict" + "Template lengkap"). Aturan:

1. Copy struktur tepat — semua section.
2. Group regression by severity (Critical → Low).
3. Setiap regression wajib punya: test ID, spec file, test type, baseline vs current status, failure reason, suggested action.
4. Section "Improvements", "New Tests", "Removed Tests", "Performance Comparison" wajib ada (kalau kosong, tampilkan placeholder).

### 9. Update devlog QA

Tambah row di tabel "Regression Run" di `docs/devlogs/<YYYYMMDD>-<branch>.md`:

| Date | Baseline | Current | Critical | High | Medium | Low | Status |

Load skill **sop-devlog-qa** section "Aturan Parallel-Safe" — Read fresh, Edit tool only, retry max 3x kalau anchor stale. Anchor unik: kombinasi `Date + Baseline + Current` (3 field bersama hampir mustahil collide dengan sesi paralel).

### 10. Update CLAUDE.md (opsional)

Append row di section "Regression Run History" kalau ada perubahan status keseluruhan.

**Parallel-safe**: Read fresh `CLAUDE.md`, pakai Edit tool dengan anchor unik (tanggal + baseline-current ref Anda), retry max 3x. Jangan Write full file.

### 11. Lapor + exit code

```
🔁 REGRESSION TEST SELESAI

Baseline: {baseline-ref}
Current:  {current-sha}
Scope:    {scope}

Summary:
  🔴 Critical regression: {N}
  🟠 High regression:     {N}
  🟡 Medium regression:   {N}
  🟢 Low regression:      {N}
  ✨ Improvements:        {N}
  ⚠️  New tests:          {N}
  🗑️  Removed tests:      {N}

Status: {🔴 BLOCK RELEASE / 🟡 NEEDS REVIEW / 🟢 SAFE TO RELEASE}

Output:
✅ Report: ./results/regressions/<YYYYMMDD-HHMM>/regression-report.md
✅ Devlog: docs/devlogs/<YYYYMMDD>-<branch>.md (row "Regression Run")
✅ Screenshots: {N} uploaded ke S3

Langkah selanjutnya:
- Review regression report — prioritas Critical
- Kalau status BLOCK → fix Critical regression sebelum deploy
- Kalau status SAFE → lanjut release
```

**Exit code**:
- `0` — no regression (SAFE TO RELEASE)
- `1` — regression detected (untuk gate CI/CD)
- `2` — execution error (test setup gagal, dll)

CI/CD bisa pakai exit code untuk auto-block:
```yaml
# .gitlab-ci.yml example
regression:
  script:
    - pnpm install
    - pnpm exec playwright install --with-deps
    - claude code /imp.regression  # exit 1 kalau ada regression
  only:
    - merge_requests
  when: manual  # atau auto kalau confidence tinggi
```

## Aturan
- **Read-only baseline** — extract status dari baseline commit via worktree, jangan modify.
- **Idempotent** — re-run aman, output di folder timestamped.
- **No retry untuk make-pass** — regression detection tujuan utama, jangan camouflage fail dengan retry.
- **Performance regression threshold** — default >20% slower jadi Low, >50% Medium. Override via flag (future enhancement).
- **Scope filter** — kalau `--scope=e2e`, cuma compare functional regression, skip security/a11y/perf.
