---
name: a11y-report-template
description: Template laporan accessibility audit markdown standar (a11y-report.md) yang ditulis ke `./results/a11ys/<test-name>/`. Pakai saat menjalankan `/imp.a11y` untuk format report sesuai standar WCAG 2.2 (criterion mapping + severity + remediation).
---

# Accessibility Report Template — WCAG 2.2

Template ini **WAJIB diikuti persis** saat agent generate `./results/a11ys/<test-name>/a11y-report.md` lewat `/imp.a11y`. Audience: dev team, UX/UI designer, compliance officer.

## Aturan Strict (WAJIB DIBACA SEBELUM GENERATE)

1. **JANGAN skip section** dari template di bawah, walaupun datanya kosong. Untuk section tidak applicable (mis. tidak ada Critical violation), tampilkan dengan placeholder `_(tidak ada violation di severity ini)_`.
2. **JANGAN tambah section baru** yang tidak ada di template.
3. **JANGAN ubah format heading atau struktur tabel.**
4. **JANGAN ubah severity scoring** dari yang ditentukan di skill `a11y-testing-patterns`.
5. **Boleh ubah konten field** (fill placeholder dengan finding real).
6. **JANGAN copy struktur dari a11y-report tetangga** di `results/a11ys/<test-lain>/a11y-report.md`. Tiap audit boleh punya isi berbeda tapi struktur (header, urutan section, urutan kolom tabel) identik — struktur datang dari skill ini, bukan dari report tetangga.

## Konvensi penting

- **Folder hasil**: `./results/a11ys/<test-name>/` (sama dengan `/imp.implement`). Filename: `a11y-report.md`.
- **Test Case ID** format: `A11Y<NN>`.
- **Violation ID** format: `<axe-rule-id>` (mis. `color-contrast`, `image-alt`, `label`).
- **Severity**: `Critical` / `High` / `Medium` / `Low` (mapping dari axe impact).
- **WCAG criterion** wajib di-mention per violation (mis. `1.4.3 Contrast (Minimum)`).

## Severity Scoring (axe → kit)

| Severity | Axe Impact | WCAG Block? |
|----------|-----------|-------------|
| **Critical** | `critical` | Yes — block screen reader users |
| **High** | `serious` | Yes — significant barrier |
| **Medium** | `moderate` | Partial — usability issue |
| **Low** | `minor` | No — best practice |

## Template lengkap

````markdown
# Accessibility Audit Report

| Field              | Value                                       |
| ------------------ | ------------------------------------------- |
| Title              | A11y Audit — {Feature/Page Name}            |
| Tester             | {Tester Name dari .ai-driven-development/qa.md} |
| Audit Date         | {Testing Date}                              |
| Application        | {Application Name}                          |
| Base URL           | {base_url}                                  |
| WCAG Standard      | WCAG 2.2 Level {AA | AAA}                   |
| Tool               | axe-core (via @axe-core/playwright)         |
| Pages Scanned      | {N}                                         |
| Spec File          | `tests/a11y/{test-filename}.spec.ts`        |

---

## Executive Summary

{1-2 paragraf untuk management/non-technical audience. Sebutkan:
- Berapa total violation & severity breakdown
- Halaman yang paling banyak issue
- Dampak ke user disabilitas (high-level)
- Recommendation prioritas}

Contoh:
> Audit accessibility WCAG 2.2 Level AA pada 3 halaman EMIS GTK (login, dashboard, form pendaftaran) mendeteksi **12 violation** (2 Critical, 4 Serious, 6 Moderate). Issue terpenting: form input tidak punya label yang accessible, mempengaruhi pengguna screen reader. Recommendation patch sebelum deploy production.

---

## Violations Summary

| Severity | Count |
|----------|-------|
| Critical | {N} |
| High     | {N} |
| Medium   | {N} |
| Low      | {N} |
| **Total**| **{N}** |

**Status keseluruhan**: {Compliant / Mostly Compliant / Non-Compliant / Critical Issues}

---

## Violations Detail

Group by severity (Critical → Low). Setiap violation punya:

### Critical Violations

#### {axe-rule-id}: {Rule Description}

| Field | Value |
| ----- | ----- |
| Rule ID | `{axe-rule-id}` |
| WCAG Criterion | {1.x.x Criterion Name} |
| Severity | Critical |
| Impact | critical (axe) |
| Affected Pages | {list URL/path} |
| Affected Elements | {N} elements |

**Description**:
{Penjelasan tentang violation — apa yang salah, kenapa berbahaya untuk user disabilitas.}

**Affected Elements** (sample, max 5):

```html
<element>...</element>
<element>...</element>
```

Selector: `{CSS selector}`

**User Impact**:
{Dampak konkret untuk user disabilitas: mis. "Screen reader user tidak bisa identifikasi tujuan button karena tidak ada accessible name."}

**Evidence**:
- Screenshot: {URL S3 dari screenshots.json — `a11y-NN-page.png`}
- axe report: `a11y-violations.json`

**Remediation**:
{Saran fix konkret. Contoh: "Tambah `aria-label="Tutup dialog"` di button close, atau ganti icon dengan text + icon: `<button>×<span class='sr-only'>Tutup</span></button>`."}

**References**:
- WCAG: {link ke WCAG criterion}
- axe rule: {link ke deque axe rule docs}
- MDN: {link ke MDN articles relevan}

---

### High Violations (axe `serious`)

{Format sama dengan Critical, group per rule.}

_(Kalau tidak ada High violation → tampilkan: "_(tidak ada violation di severity ini)_")_

---

### Medium Violations (axe `moderate`)

{Format sama.}

---

### Low Violations (axe `minor`)

{Format sama.}

---

## Pages Scanned

| Page URL | Test ID | Violations | Status |
|----------|---------|------------|--------|
| `/login` | A11Y01 | {N} | {Pass/Fail} |
| `/dashboard` | A11Y02 | {N} | {Pass/Fail} |
| ... | ... | ... | ... |

---

## WCAG Coverage

Section ini menyebut WCAG criteria yang **tested by axe**. Note: axe cover ~57% WCAG criteria — sisanya butuh manual review.

### Tested by axe (Automated)

| WCAG Criterion | Level | Tested? | Status |
|----------------|-------|---------|--------|
| 1.1.1 Non-text Content | A | ✅ | {Pass/Fail/N findings} |
| 1.3.1 Info and Relationships | A | ✅ | ... |
| 1.4.3 Contrast (Minimum) | AA | ✅ | ... |
| 2.1.1 Keyboard | A | ✅ | ... |
| 2.4.4 Link Purpose (In Context) | A | ✅ | ... |
| 3.3.2 Labels or Instructions | A | ✅ | ... |
| 4.1.2 Name, Role, Value | A | ✅ | ... |
| 2.5.8 Target Size (Minimum) — baru 2.2 | AA | ✅ (`target-size`) | ... |
| {tambahkan criterion lain yang relevan} |

### Manual Review Required (Out-of-Axe)

| WCAG Criterion | Level | Manual Check Needed |
|----------------|-------|---------------------|
| 1.3.2 Meaningful Sequence | A | Test screen reader reading order |
| 1.4.4 Resize Text | AA | Test zoom 200% tidak break layout |
| 2.4.3 Focus Order | A | Test Tab navigation logical |
| 2.4.7 Focus Visible | AA | Test focus indicator visible saat keyboard nav |
| 3.2.1 On Focus | A | Test focus tidak trigger action surprising |
| 3.3.3 Error Suggestion | AA | Test error message helpful (specific, suggestion concrete) |
| 2.4.11 Focus Not Obscured (Minimum) — baru 2.2 | AA | Elemen fokus tidak tertutup penuh sticky header/footer/banner (helper `findObscuredFocus`) |
| 2.5.7 Dragging Movements — baru 2.2 | AA | Setiap drag (upload drag-drop, urut ulang, slider) punya alternatif satu klik |
| 3.2.6 Consistent Help — baru 2.2 | A | Link Bantuan/Hotline/Kontak di urutan relatif sama di setiap halaman (helper `helpOrder`) |
| 3.3.7 Redundant Entry — baru 2.2 | A | Form multi-langkah tidak meminta ulang data yang sudah diisi (auto-isi atau bisa dipilih) |
| 3.3.8 Accessible Authentication (Minimum) — baru 2.2 | AA | Login tanpa tes kognitif tanpa alternatif; password boleh di-paste & diisi password manager (helper `passwordAllowsPaste`) |

> 4.1.1 Parsing **dihapus** di WCAG 2.2 — jangan dicantumkan sebagai kriteria. ID duplikat yang memengaruhi ARIA dilaporkan sebagai 4.1.2.

---

## Disabled Rules

Section ini list axe rules yang **di-disable** untuk audit ini, dengan justification. Kalau tidak ada disabled rule → "_(tidak ada rule yang di-disable)_".

| Rule | Justification |
|------|---------------|
| {rule-id} | {alasan, mis. "Brand color tidak bisa diubah karena requirement marketing"} |

---

## Recommendations Prioritas

1. **Immediate fix** (Critical & High):
   - {Violation #1} — patch sebelum deploy
   - {Violation #2} — ...

2. **Short-term** (Medium):
   - {Violation #3} — fix dalam 1-2 sprint

3. **Long-term** (Low):
   - {Violation #4} — best practice improvement

4. **Manual Review** (out of scope automated):
   - Keyboard navigation test dengan tester user
   - Screen reader test (NVDA / VoiceOver)
   - Real user testing dengan pengguna disabilitas

---

## Test Execution Summary

| Metric | Value |
| ------ | ----- |
| Total Pages Scanned | {N} |
| Total Violations | {N} |
| Critical / High / Medium / Low | {NC} / {NH} / {NM} / {NL} |
| Duration | {duration} |
| Browser | Chromium (Desktop Chrome) |
| WCAG Level | {AA | AAA} |
| Audit Date | {execution_date} |

---

## Compliance Statement

{Statement compliance — bisa di-paste ke VPAT (Voluntary Product Accessibility Template) atau audit dokumen.}

Contoh:
> Aplikasi {App Name} **belum fully compliant** dengan WCAG 2.2 Level AA per audit tanggal {date}. Ditemukan {N} violation yang perlu di-fix. Estimated effort fix: {effort}. Re-audit direkomendasikan setelah remediation untuk verify compliance.

ATAU

> Aplikasi {App Name} **fully compliant** dengan WCAG 2.2 Level AA per axe-core automated audit tanggal {date}. Tidak ada violation Critical/Serious. Recommendation: lakukan manual review (keyboard nav, screen reader) untuk full compliance verification.

---

**Test File Location**: `tests/a11y/{test-filename}.spec.ts`
**Report Generated**: {report_date}
**Auditor**: {tester_name}
**Tool**: axe-core {axe-version} via @axe-core/playwright
**Methodology**: WCAG 2.2 — automated scanning
````

## Auto-load tester name

Sama dengan skill `test-report-template`:

1. Baca `.ai-driven-development/qa.md` (path relatif ke project root)
2. Cari key `tester_name`
3. Jika ada → pakai langsung
4. Jika tidak ada → arahkan user ke `/imp.setup`

## Aturan Penting

- **Confidentiality**: a11y report **tidak sensitive** seperti security report — bisa di-share. Tapi tetap recommend tracked di repo private kalau kontain detail aplikasi internal.
- **Compliance**: laporan ini bisa di-pakai sebagai **bukti due diligence** untuk audit eksternal (mis. ISO, EN 301 549). Pertahankan timestamp + versi axe untuk audit trail.
- **Patch first, re-audit**: setelah fix, jalankan `/imp.a11y` ulang untuk verify violation hilang.
