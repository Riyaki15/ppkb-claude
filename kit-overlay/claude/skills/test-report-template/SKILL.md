---
name: test-report-template
description: Template laporan testing markdown standar (test-report.md) yang ditulis ke `./results/tests/<test-name>/`. Pakai saat menjalankan `/imp.plan`/`/imp.implement` atau `/imp.report` untuk memastikan format laporan konsisten.
---

# Test Report Template

Template ini **WAJIB diikuti persis** saat agent generate `./results/tests/<test-name>/test-report.md`. **Bukan inspirasi, bukan referensi** — copy struktur tepat seperti di section "Template lengkap".

## Aturan Strict (WAJIB DIBACA SEBELUM GENERATE)

1. **JANGAN skip section apapun** dari template "Template lengkap" di bawah, walaupun datanya tidak ada. Untuk field yang tidak punya data, isi `-` atau `N/A`. Untuk section yang tidak applicable (mis. tidak ada tiket / reference), tetap tampilkan section header dengan nilai `-` atau `N/A` — **JANGAN dihapus**.
2. **JANGAN tambah section baru** yang tidak ada di template — meskipun terlihat "lebih bagus". Konsistensi format antar report > improvisasi.
3. **JANGAN ubah format heading** — kalau template pakai `## TITLE NAME` dengan ALL CAPS, ikut persis. Jangan diganti ke title-case.
4. **JANGAN consolidate header sections jadi `| Field | Value |` table**. Tiap field (TITLE NAME, TESTING BY, PERIOD OF TESTING, Status, Group Menu, Description, Pre-Condition, User Role, User Login Data, Test Data, Tiket / Reference, Tracker) WAJIB jadi `## SECTION` **flat terpisah** persis seperti di section "Template lengkap" di bawah. Format `| **TITLE NAME** | ... |` di top file = **PELANGGARAN**.
5. **JANGAN ubah struktur tabel Test Cases** — kolom WAJIB persis 12, **dalam urutan ini**:
   ```
   | Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
   ```
   `Type` di posisi **9**, `Status` di posisi **10** (kolom 1–10 sama dengan format lama 10 kolom — command yang membaca berdasarkan posisi tetap aman). `Priority` (11) WAJIB `P1` / `P2` / `P3` sesuai skill `risk-based-prioritization`. `Ref` (12) = ID acuan (BRP/VRP/STP/AMB/AK/P-xxx/Dxx.n/DIO/Flow n/kode dokumen), dipisah koma, atau `-` bila memang tanpa acuan tertulis — aturan isi di skill `test-design-techniques` section "Kolom Ref". Pipe di dalam isi sel WAJIB di-escape `\|`. JANGAN geser `Type` ke posisi 7 setelah Expected Result. JANGAN dipersingkat. JANGAN tambah kolom "File Attachment" — bukti visual ditampilkan di section Test Artifacts saja.
6. **JANGAN ganti judul sub-heading** di section Test Cases. WAJIB literal:
   - `### Positive (TCxx-P)`
   - `### Negative (TCxx-N)`
   - `### Edge Case (TCxx-E)`
   JANGAN diganti ke "Positive Test Cases", "Positive Scenarios", "Positive flow", atau pakai emoji prefix (`### ✅ Positive Scenarios`).
7. **JANGAN ubah urutan section** — section harus muncul sesuai urutan di template.
8. **Boleh ubah konten field** (mis. fill placeholder dengan data real), TAPI jangan ubah struktur. **Sub-field di dalam section yang sudah ada** (format `**Key**: value` di line baru) BOLEH ditambah tanpa violate aturan #2 — sub-field beda dengan section baru. Contoh valid: `**Lifecycle**: afterAll (delete via UI)` di section `## Test Data`.
9. **Status field WAJIB pakai state machine resmi** — 3 nilai: `📋 DRAFT — Awaiting Approval` (Phase 1, sebelum eksekusi), `🔄 IN PROGRESS — Test Running` (transitional, saat test sedang run), `✅ FINAL — Test Completed` (Phase 2, setelah eksekusi). Banner quote di top file WAJIB ada (lihat template).
10. **JANGAN copy struktur dari report tetangga** di `results/tests/<test-lain>/test-report.md`. Tiap test punya isi berbeda tapi struktur identik — struktur datang dari skill ini, bukan dari report tetangga. Copy-from-previous adalah penyebab utama drift di project lama.
11. **H1 WAJIB tepat di baris 1** dan persis literal `# Test Type: Functionality` — sebelum banner quote, tanpa blank line di atasnya. **HANYA 1 H1** di seluruh file. JANGAN tambah H1 kedua seperti `# Test Report — Login` / `# Login Test Report` / `# {Feature Name}` — feature name muncul di section `## TITLE NAME`, bukan di H1. Section lain semua pakai `## ` (H2). Pelanggaran umum: agent menulis `# Test Report — <Nama>` setelah banner; ini drift dan akan di-reject validator.

Kalau agent merasa template "kurang bagus" / "terlalu corporate" / "ada section tidak relevan" — itu **bukan keputusan agent**. Konsistensi format di-enforce supaya semua report di kit ini predictable & comparable. Kalau benar-benar perlu perubahan format, user harus update skill ini dulu.

**Validator otomatis**: kit punya `.claude/scripts/validate-report.js` yang dipanggil dari `/imp.implement` Langkah 8e. Kalau struktur drift, command akan abort. Test struktur kamu sebelum tulis file — atau pakai validator setelah tulis.

## Two-Phase Workflow

`test-report.md` di-generate dalam **2 phase**:

**Phase 1 — DRAFT (sebelum test execute)**:
- Agent tulis test-report.md dengan **skenario lengkap** (TC list + Steps + Expected Result)
- Field hasil **kosong** dengan placeholder (Actual Result, Status per-TC, Test Execution Summary, dll)
- Status banner: `📋 DRAFT — Awaiting Approval`
- User review file, lalu approve / revise / cancel

**Phase 2 — FINAL (setelah test execute)**:
- Agent **update file yang sama** (bukan tulis ulang)
- Fill field yang tadi kosong: Actual Result, Status per-TC, durations, screenshots inline, dll
- Status banner: `✅ FINAL — Test Completed`

Detail field mana yang isi kapan: lihat section "Phase 1 vs Phase 2 Field Mapping" di bawah.

## Konvensi penting

- **Nama folder** di `./results/tests/` HARUS sama dengan nama file test tanpa `.spec.ts`
  - `0001-login-test.spec.ts` → `./results/tests/0001-login-test/`
- **Tester name** auto-load dari `.ai-driven-development/qa.md` (key `tester_name`). Jika tidak ada, prompt user atau jalankan `/imp.setup` dulu.
- **Test Case ID** urut **dengan suffix kategori**: `TC01-P`, `TC02-P`, `TC03-N`, `TC04-N`, `TC05-E`, ...
  - `-P` = Positive, `-N` = Negative, `-E` = Edge Case
  - Urutkan di tabel: semua Positive dulu, lalu Negative, lalu Edge Case
- **Screenshot** ditampilkan **HANYA** di section "Test Artifacts" (inline image embed pakai path relatif lokal `./screenshots/<file>.png`) — **bukan** di tabel Test Cases. Tabel Test Cases TIDAK punya kolom File Attachment.
- **Type**: Positive / Negative / Edge Case
- **Status**: Pass / Fail / Block / Ready to Test

## Template lengkap

````markdown
# Test Type: Functionality

> 📋 **DRAFT — Awaiting Approval** (generated {timestamp}, version {N})
> Skenario di bawah belum di-execute. Review test cases, lalu approve untuk lanjut eksekusi.
>
> _(Banner ini diganti otomatis ke `✅ FINAL — Test Completed` setelah test selesai. Untuk re-run, jalankan `/imp.plan` ulang — file lama akan di-archive ke `test-report.{timestamp}.md.bak`.)_

## TITLE NAME
Testing menu {Feature Name}

## TESTING BY
{Tester Name dari .ai-driven-development/qa.md}

## PERIOD OF TESTING
{Testing Date}

## Status
📋 DRAFT — Awaiting Approval

## Group Menu
{Menu Group}

## Description
Memastikan seluruh fitur berjalan dengan baik

## Pre-Condition
1. Login sebagai {User Role}
2. Masuk menu {Menu Name}

## User Role
{Role}

## User Login Data
username: {email}
password: {password}

## Test Data
{Test Data Information}

**Lifecycle**: {`afterAll (delete via UI)` | `afterAll + explicit Delete TC` | `skipped (--no-cleanup flag)` | `skipped (no delete UI)` | `not needed (no POST data)`}

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | {duration} |
| **Total Test Cases** | {total_test_cases} |
| **Browser** | {browser_info} |
| **Playwright Version** | {playwright_version} |
| **Node Version** | {node_version} |
| **Execution Date** | {execution_date} |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | {ready_count} |
| Pass | {pass_count} |
| Fail | {fail_count} |
| Block | {block_count} |
| **Total Test Case** | **{total_count}** |

**Result**: {result_summary_with_percentage}

## Tiket / Reference
{Link/ID tiket terkait, atau `-` kalau tidak ada. Format: markdown link kalau URL — `[#123](https://...)`. Atau ID-only — `JIRA-1234`. Source: `--ticket` arg di `/imp.plan`.}

## Tracker
Feature

---

## Test Cases

Group by kategori — Positive dulu, lalu Negative, lalu Edge Case. Suffix di Test Case ID: `-P`, `-N`, `-E`.

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | {Happy path scenario} | {Test Case Name} | {Description} | 1. {Step 1}<br>2. {Step 2}<br>3. {Step 3} | {Expected behavior} | Hasilnya sama | {duration} | Positive | Pass | P1 | {BRP-xxx, Flow n} |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC02-N | {Invalid input / error scenario} | {Test Case Name} | {Description} | 1. {Step 1}<br>2. {Invalid action} | {Error message / blocked behavior} | Hasilnya sama | {duration} | Negative | Pass | P2 | {VRP-xxx} |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC03-E | {Boundary / unusual input} | {Test Case Name} | {Description} | 1. {Step 1}<br>2. {Edge input} | {Expected behavior} | Hasilnya sama | {duration} | Edge Case | Pass | P1 | {STP-x, DIO-X-xx} |

---

## Test Coverage Analysis

**Prioritas**: P1 {n} · P2 {n} · P3 {n} (rubrik risk-based-prioritization) — P1: {TC01-P, TC04-P, …}

### Functional Coverage
✅ **{Feature 1}** - {Description of coverage}
✅ **{Feature 2}** - {Description of coverage}

### Technical Coverage
✅ **{Technical Aspect 1}** - {Description}
✅ **{Technical Aspect 2}** - {Description}

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test ({positive_count} total)

Section ini menampilkan screenshot dari **Positive test cases** sebagai bukti visual `Expected Result`. Tampilkan **inline** (markdown image) — bukan cuma list nama file — supaya report bisa dibaca tanpa buka folder.

**Sumber path**: langsung dari isi folder `./results/tests/<test-name>/screenshots/`. **Tanpa S3, tanpa `screenshots.json`.**

Embed pakai path relatif terhadap `test-report.md`:

```markdown
![{step}](./screenshots/positive-01-landing.png)
```

**Aturan**:
- **Tidak pakai S3.** Source of truth screenshot = folder lokal `results/tests/<test-name>/screenshots/`, yang **tracked di git** supaya report terbaca siapa pun yang clone repo.
- Path embed selalu relatif (`./screenshots/<file>.png`) — render benar di GitLab/GitHub, VS Code preview, dan file lokal. Viewer **tidak** butuh internet.
- Screenshot ditimpa setiap run; nama file stabil, jadi report existing tidak perlu di-regenerate.
- Kalau folder `screenshots/` kosong / tidak ada → **JANGAN abort**. Generate report seperti biasa, tulis di section ini bahwa tidak ada screenshot beserta penyebabnya (mis. semua TC positive gagal sebelum `page.screenshot()`). Bukti utama report = hasil pass/fail, video, dan trace.

Format per TC Positive (group per Test Case ID):

#### TC01-P — {Test Case Name}

**Expected Result**: {expected behavior dari kolom Test Case}

![{step description}](./screenshots/positive-01-{label}.png)
_Step 1: {step 1 description}_

![{step description}](./screenshots/positive-02-{label}.png)
_Step 2: {step 2 description}_

#### TC02-P — {Test Case Name}

**Expected Result**: {expected behavior}

![{step description}](./screenshots/positive-NN-{label}.png)
_Step N: {step N description}_

_(Negative & Edge Case tidak ditampilkan di section ini — verify cukup via assertion. Kalau test fail, Playwright auto-screenshot tersimpan di `test-results/` lewat config `screenshot: "only-on-failure"`.)_

---

## Test Execution Details

### {Test Case ID}: {Test Case Name} ({duration})
**Step-by-Step Execution:**
1. ✅ {Step 1 detail}
2. ✅ {Step 2 detail}
3. ✅ {Step 3 detail}

**Performance**: {Performance assessment}
**Reliability**: {Reliability assessment}

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright {version}
- **Language**: TypeScript
- **Browser**: {browser_name}
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: {node_version}

### Locators Used
- `{locator-1}` (getByRole/getByLabel/getByTestId) - {description}

### Test Configuration
- Base URL: {base_url}
- Viewport: {viewport_size}
- Action timeout: {timeout}ms
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: {percentage}%
- **Flakiness**: {None detected / Details}
- **Retry Required**: {count}

### Code Quality
- ✅ TypeScript type safety implemented
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role-based locators digunakan
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan `test.step()` labels

---

## Recommendations & Findings

### ✅ Strengths
1. {Strength point 1}

### 🔍 Observations
1. {Observation 1}

### 💡 Potential Improvements
1. {Improvement suggestion 1}

---

## Conclusion

{Overall conclusion paragraph with key results}

### Key Results:
✅ {Key result 1}

### Quality Assessment:
- **Functionality**: ✅ {Assessment}
- **Performance**: ✅ {Assessment}
- **User Experience**: ✅ {Assessment}

**Overall Status**: {Production readiness assessment}

---

**Test File Location**: `tests/e2e/{test-filename}.spec.ts`
**Test Report Generated**: {report_date}
**QA Engineer**: {tester_name}
````

## Phase 1 vs Phase 2 Field Mapping

Tabel mana yang field isi/kosong di setiap phase:

### Header Fields

| Field | Phase 1 (DRAFT) | Phase 2 (FINAL) |
|---|---|---|
| TITLE NAME | ✅ filled | (sama) |
| TESTING BY | ✅ filled | (sama) |
| PERIOD OF TESTING | ✅ filled (planned date) | (sama, atau update kalau execute beda hari) |
| **Status** | `📋 DRAFT — Awaiting Approval` | `✅ FINAL — Test Completed` |
| Group Menu | ✅ filled | (sama) |
| Description | ✅ filled | (sama) |
| Pre-Condition | ✅ filled | (sama) |
| User Role | ✅ filled | (sama) |
| User Login Data | ✅ filled | (sama) |
| Test Data | ✅ filled | (sama) |
| Test Data Lifecycle (sub-field di section Test Data) | ✅ filled (decision dari `/imp.plan` Langkah 3b) | (sama) |

### Test Cases Table (12 kolom)

| Kolom | Phase 1 | Phase 2 |
|---|---|---|
| Test Case ID | ✅ TC01-P, TC02-N, ... | (sama) |
| Test Scenario | ✅ filled | (sama) |
| Test Case | ✅ filled | (sama) |
| Test Case Description | ✅ filled | (sama) |
| Testing Steps | ✅ filled | (sama) |
| Expected Result | ✅ filled | (sama) |
| **Actual Result** | `(pending)` | ✅ "Hasilnya sama" / actual error |
| **Comment** | `(pending)` | ✅ duration |
| Type | ✅ filled | (sama) |
| **Status** | `Ready to Test` | ✅ `Pass` / `Fail` / `Block` |
| Priority | ✅ `P1` / `P2` / `P3` (skill `risk-based-prioritization`) | (sama — berubah hanya lewat re-plan) |
| Ref | ✅ ID acuan atau `-` (skill `test-design-techniques`) | (sama) |

### Sections Bawah

| Section | Phase 1 | Phase 2 |
|---|---|---|
| Test Execution Summary | `(menunggu eksekusi)` di semua field | ✅ filled (duration, browser, version) |
| General Conclusion | `Ready to Test: {N}, Pass: 0, Fail: 0, Block: 0` | ✅ filled (actual count) |
| Tiket / Reference | ✅ filled (kalau ada `--ticket` arg di `/imp.plan`) atau `-` | (sama) |
| Tracker | ✅ filled | (sama) |
| Test Coverage Analysis | ✅ filled (planned coverage) | (sama, atau update kalau scope berubah) |
| **Test Artifacts (Screenshots)** | `(menunggu eksekusi)` | ✅ inline image embed path relatif (`./screenshots/<file>.png`) |
| **Test Execution Details** | `(belum dijalankan)` | ✅ filled (step-by-step + duration per TC) |
| Technical Implementation Details | ✅ filled (Framework, Locators, Configuration) | (sama) |
| **Quality Metrics** | `(menunggu eksekusi)` | ✅ filled (success rate, flakiness, retry) |
| **Recommendations & Findings** | `(post-execution analysis)` | ✅ filled |
| **Conclusion** | `(menunggu eksekusi)` | ✅ filled |
| Footer (Test File Location, dll) | ✅ filled | (sama, update Test Report Generated dengan execute date) |

### Re-Run Logic

Kalau user run `/imp.plan` di project yang sudah punya `test-report.md` dengan status `✅ FINAL`:

1. Backup file lama: `mv test-report.md test-report.{YYYYMMDD-HHMM}.md.bak`
2. Generate Phase 1 baru dengan `version 2` di banner quote
3. Banner mention: `Previous version archived to: test-report.{YYYYMMDD-HHMM}.md.bak`

Tujuan backup: audit trail — user bisa compare planning lama vs baru, atau lihat hasil run sebelumnya.

## Auto-load tester name

Saat menjalankan `/imp.plan`/`/imp.implement` atau `/imp.report`:

1. Baca `.ai-driven-development/qa.md` (path relatif ke project root)
2. Cari key `tester_name`
3. Jika ada → pakai langsung tanpa prompt
4. Jika tidak ada → arahkan user ke `/imp.setup` (yang akan minta nama tester + setup environment lain)

Format penyimpanan:

```yaml
tester_name: "Nama Lengkap Tester"
```
