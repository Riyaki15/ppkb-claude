---
name: regression-report-template
description: Template laporan regression test markdown standar (regression-report.md). Pakai saat menjalankan `/imp.regression` untuk format report yang highlight test status flip (pass→fail = regression!), durasi degradation, dan changes vs baseline.
---

# Regression Report Template

Template ini **WAJIB diikuti persis** saat agent generate `./results/regressions/<YYYYMMDD>/regression-report.md` lewat `/imp.regression`. Audience: dev team, release manager.

## Aturan Strict (WAJIB DIBACA SEBELUM GENERATE)

1. **JANGAN skip section** — kalau data kosong, isi `_(tidak ada perubahan)_`.
2. **JANGAN tambah section baru.**
3. **JANGAN ubah format heading atau struktur tabel.**
4. **Boleh ubah konten** (fill placeholder dengan finding real).
5. **JANGAN copy struktur dari regression-report tetangga** di `results/regressions/<YYYYMMDD-lain>/regression-report.md`. Tiap run boleh punya isi berbeda tapi struktur (header, urutan section, urutan kolom tabel) identik — struktur datang dari skill ini, bukan dari report tetangga.

## Konvensi penting

- **Folder hasil**: `./results/regressions/<YYYYMMDD>/` (beda dari `/imp.implement` per-test folder).
- **Filename**: `regression-report.md`.
- **Baseline**: status test dari run sebelumnya — extracted dari `results/tests/<test>/test-report.md` field "Status" atau `results/securities/<test>/security-report.md` "Status keseluruhan".
- **Status keys**: `pass`, `fail`, `flaky`, `skip`, `new` (test baru, tidak ada di baseline), `removed` (test hilang dari current).
- **Status flip**: pass→fail = **regression** (priority highest). fail→pass = improvement (good). skip→pass = new coverage.

## Severity Levels

| Severity | Kriteria |
|----------|----------|
| **Critical** | Pass→Fail di test bertipe Positive (TC*-P) — happy path break, blocker |
| **High** | Pass→Fail di test bertipe Negative (TC*-N) atau Edge (TC*-E), Critical→High di security audit |
| **Medium** | Performance regression >50% slower, new flaky test |
| **Low** | Performance regression 20-50% slower, info-level change |

## Template lengkap

````markdown
# Regression Test Report

| Field              | Value                                       |
| ------------------ | ------------------------------------------- |
| Title              | Regression Test — {branch-name}             |
| Tester             | {tester_name}                               |
| Audit Date         | {YYYY-MM-DD HH:MM}                          |
| Application        | {Application Name}                          |
| Base URL           | {base_url}                                  |
| Baseline           | {git-ref atau previous-run timestamp}       |
| Current            | {current branch / commit SHA}               |
| Total Tests        | {N}                                         |

---

## Executive Summary

{1-2 paragraf:
- Total test, pass/fail breakdown
- Apakah ada regression (Critical priority)
- Recommendation untuk release decision}

Contoh:
> Regression test pada 18 spec (10 functional + 5 security + 3 a11y) mendeteksi **2 regression Critical** (login happy path + checkout payment) yang block release. **3 improvement** (security finding A03 dari high jadi safe). Disarankan **HOLD release** sampai 2 Critical regression di-fix.

---

## Status Flip Summary

| Flip Type | Count | Severity |
|-----------|-------|----------|
| 🔴 Pass → Fail (regression) | {N} | Critical |
| 🟢 Fail → Pass (improvement) | {N} | Info |
| 🟡 Stable (no change) | {N} | - |
| ⚠️ New test (not in baseline) | {N} | - |
| 🗑️ Removed test (gone from current) | {N} | - |
| 🔄 Flip flaky | {N} | Medium |

**Status keseluruhan**: {🔴 BLOCK RELEASE / 🟡 NEEDS REVIEW / 🟢 SAFE TO RELEASE}

---

## Regression Detail (Pass → Fail)

Group by severity (Critical → Low). Setiap regression punya:

### Critical Regression

#### {Test ID}: {Test Name}

| Field | Value |
| ----- | ----- |
| Test ID | {TC01-P / SEC03-A05 / A11Y02 / dll} |
| Spec File | `tests/{e2e\|security\|a11y}/<file>.spec.ts` |
| Test Type | {Functional Positive / Negative / Edge / Security / A11y} |
| Baseline Status | ✅ Pass ({date}) |
| Current Status | ❌ Fail |
| Failure Reason | {error message dari Playwright output} |

**Diff vs Baseline**:
- Baseline: {1-line baseline behavior}
- Current: {1-line current behavior}
- Likely cause: {hypothesis based on recent commits — sebut commit SHA kalau bisa identify}

**Reproduction**:
```bash
pnpm exec playwright test tests/{path}/{file}.spec.ts -g "{test name}"
```

**Affected Functionality**: {dampak ke user — fitur apa yang broken}

**Suggested Action**:
{Action item — investigate, revert commit, fix forward, dll}

---

### High Regression

{Format sama, group per regression.}

_(Kalau tidak ada → "_(tidak ada regression di severity ini)_")_

---

### Medium Regression

{Format sama.}

---

## Improvements (Fail → Pass)

| Test ID | Description | Baseline | Current |
|---------|-------------|----------|---------|
| {TC ID} | {test name} | ❌ Fail | ✅ Pass |

_(Kalau tidak ada → "_(tidak ada improvement di run ini)_")_

---

## New Tests (di Current, tidak di Baseline)

| Test ID | Spec File | Description | Status |
|---------|-----------|-------------|--------|
| {TC ID} | tests/.../*.spec.ts | {test name} | {Pass/Fail} |

---

## Removed Tests (di Baseline, tidak di Current)

| Test ID | Last Spec File | Last Status | Reason |
|---------|----------------|-------------|--------|
| {TC ID} | tests/.../*.spec.ts | {Pass/Fail} | {kalau bisa detect: deleted/renamed} |

---

## Performance Comparison

Sebut test dengan durasi degradation > 20% vs baseline.

| Test ID | Baseline Duration | Current Duration | Change | Severity |
|---------|-------------------|------------------|--------|----------|
| {TC ID} | 2.3s | 5.1s | +121% | Medium |

_(Kalau tidak ada → "_(tidak ada perubahan signifikan)_")_

---

## Test Coverage Comparison

| Test Type | Baseline Count | Current Count | Δ |
|-----------|---------------|---------------|---|
| Functional Positive (TC*-P) | {N} | {N} | +/-{N} |
| Functional Negative (TC*-N) | {N} | {N} | +/-{N} |
| Functional Edge (TC*-E) | {N} | {N} | +/-{N} |
| Security (SEC*) | {N} | {N} | +/-{N} |
| A11y (A11Y*) | {N} | {N} | +/-{N} |
| **Total** | **{N}** | **{N}** | +/-{N} |

---

## Recommendations

1. **Block release** kalau ada Critical regression (Pass→Fail di TC*-P).
2. **Investigate** Medium/Low regression — cek commit SHA terakhir yang touch related code.
3. **Verify improvement** — kalau Fail→Pass tanpa fix yang jelas, mungkin test flaky atau infrastructure berubah.
4. **Update baseline** setelah confirm semua change intentional.

---

## Test Execution Summary

| Metric | Value |
| ------ | ----- |
| Total Tests | {N} |
| Pass | {N} |
| Fail | {N} |
| Flaky | {N} |
| Skip | {N} |
| Duration | {duration} |
| Browser | Chromium |
| Run Date | {execution_date} |

---

**Baseline Source**: `{path}` (commit SHA `{sha}` atau timestamp `{ts}`)
**Current Source**: `{path}` (commit SHA `{sha}`)
**Report Generated**: {report_date}
**Tester**: {tester_name}
````

## Auto-load tester name & baseline

Saat menjalankan `/imp.regression`:

1. **Tester name**: baca `.ai-driven-development/qa.md` (key `tester_name`).
2. **Baseline**: default `git merge-base HEAD main` (last common commit dengan main). Override via `--baseline=<git-ref>` flag.
3. **Current**: `git rev-parse HEAD` (current commit SHA).

## Aturan Penting

- **Idempotent**: re-run `/imp.regression` aman — generate report baru di folder timestamped (`results/regressions/<YYYYMMDD-HHMM>/`).
- **Baseline harus existing run** — kalau baseline commit tidak punya `results/tests/<test>/test-report.md`, status di-mark "no-baseline" (treated as "new test").
- **Confidentiality**: regression report tidak sensitive seperti security, tapi tetap track di repo (jangan share ke audience luar tanpa context).
