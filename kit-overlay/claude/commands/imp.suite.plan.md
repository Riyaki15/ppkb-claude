---
description: Phase 1 — Generate test suite plan (suite-report.md DRAFT) dari narasi user. Compose multi-test scenario dengan capture point + suite-level assertions. Output ke results/suites/<slug>/suite-report.md (status DRAFT). User review & edit manual sebelum lanjut /imp.suite.implement.
argument-hint: "<suite-name> [narasi multi-line: Flow + Hasil]"
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Task
---

# /imp.suite.plan — Phase 1: Generate Test Suite Plan

Tugas: parse narasi user → generate `suite-report.md` DRAFT dengan flow terstruktur, capture point, expected result, dan resolved test references — **tanpa** generate spec atau run.

User review file DRAFT, edit manual kalau perlu, lalu lanjut `/imp.suite.implement <suite-slug>` untuk eksekusi.

Bahasa komunikasi: **Indonesia**.

## Argumen

`$ARGUMENTS` format (multi-line, bebas):

```
<suite-name>
Flow:
- <narasi step 1>
- <test-code> - <TC-ID>
- <narasi capture>
- ...
Hasil:
- <expected result 1>
- <expected result 2>
```

Contoh:

```
/imp.suite.plan Fitur Verval Ijasah
Flow:
- Login sebagai PTK
- 0002 - TC01-P
- 0003 - TC02-P
- Login sebagai Kab/Kota
- 0003 - TC01-P
- Ambil screenshot dan data jumlah ijasah
- 00010 - TC01-P
- 00010 - TC03-P
- Ambil screenshot dan data jumlah ijasah
Hasil:
- Data jumlah ijasah harus bertambah 1
- Data PTK tersebut harus masuk ke 00010 - TC03-P
```

Kalau argumen kurang (no `Flow:` atau no `Hasil:`) → tampilkan format + abort.

## Asumsi penting

User sudah punya **test functional existing** untuk TC yang di-reference. Suite cuma compose ulang — tidak generate test baru. Kalau test belum ada → user harus run `/imp.plan` + `/imp.implement` dulu.

Output: `suite-report.md` DRAFT — bukan kode test. User pakai DRAFT untuk verify scope sebelum execute.

## Langkah eksekusi

### 1. Parse narasi

Parse `$ARGUMENTS` menjadi 4 komponen:

1. **Suite name** — line pertama (sebelum "Flow:" atau line pertama yang non-empty).
2. **Flow steps** — list bullet di bawah `Flow:`. Tiap line:
   - Match `^[0-9]+ - TC[0-9]+-[PNE]$` → **test ref** (mis. `0002 - TC01-P`)
   - Match keyword `login`, `masuk sebagai`, `sebagai <role>` → **login step**
   - Match keyword `ambil`, `capture`, `screenshot`, `simpan`, `snapshot`, `data` → **capture step**
   - Selain itu → **custom step** (free-form action)
3. **Hasil** — list bullet di bawah `Hasil:`. Tiap line jadi suite-level assertion candidate.
4. **Numbering** — assign step number sequential (1, 2, 3, ...).

### 2. Validate test refs

Untuk setiap **test ref** (`<code> - <TC-ID>`):

```bash
# Cari spec file
KODE="0002"
TC_ID="TC01-P"
SPEC=$(ls tests/e2e/${KODE}-*.spec.ts 2>/dev/null | head -1)
```

- **Spec tidak ada** → abort: "Test code `${KODE}` tidak ada di `tests/e2e/`. Run `/imp.plan` + `/imp.implement` dulu untuk test ini."
- **Spec ada** → cek `results/tests/${KODE}-*-test/test-report.md` + parse Test Cases tabel → verifikasi TC ID exist.
- **TC ID tidak ada di tabel** → abort: "TC `${TC_ID}` tidak ada di `${KODE}` test-report. Cek list TC valid di `results/tests/${KODE}-*-test/test-report.md`."
- **Helper exportable cek** — grep `export async function runTC<NN><Type>` di **flow file** (`tests/support/flows/*.flows.ts`), BUKAN di spec. Format helper: `runTC01P` untuk `TC01-P`, `runTC02N` untuk `TC02-N`, `runTC03E` untuk `TC03-E` (suffix tanpa dash).
  - **Helper ada di flow file** → ✅ valid, simpan path import (`tests/support/flows/<entity>.flows.ts`).
  - **Helper masih di spec file** (legacy pattern — grep `tests/e2e/${KODE}-*.spec.ts` ketemu `export async function runTC*`) → flag user dengan opsi sama dengan "helper tidak ada" di bawah; ini wajib di-migrate.
  - **Helper tidak ada di flow file** → flag user:
    > ⚠️ Test `${KODE}` belum punya helper exportable di flow file untuk `${TC_ID}`. Suite WAJIB import dari `tests/support/flows/<entity>.flows.ts` (pure module) — bukan dari spec, karena import dari spec trigger Playwright auto-register `test()` block → suite run di-flood test e2e.
    >
    > Pilihan:
    > 1. Re-run `/imp.implement ${KODE}-...` — Langkah 4d-bis akan auto-extract TC ke `tests/support/flows/<entity>.flows.ts` saat regenerate spec.
    > 2. Edit manual: pindahkan `export async function runTC*` dari spec ke flow file (lihat skill `playwright-authoring` section "TC helper exports").
    >
    > Lanjut suite plan tanpa fix? [yes/no]
  - Kalau user `no` → abort. Kalau `yes` → tetap generate DRAFT, tapi mark di Source Tests Referenced section dengan ⚠️ dan note "helper belum ada di flow file — wajib refactor sebelum `/imp.suite.implement`".

### 3. Resolve login steps

Untuk setiap login step, parse role dari narasi:

- "Login sebagai PTK" → role `ptk`
- "Login sebagai Kab/Kota" → role `kabkota`
- "Masuk sebagai admin" → role `admin` / `super_admin`
- Generic "Login" tanpa role → tanya user atau default ke `super_admin`

Cek `tests/fixtures/credentials.ts` — kalau role tidak ada di credentials, flag:
> ⚠️ Role `${role}` tidak ada di `tests/fixtures/credentials.ts`. Tambah credential dulu (`/imp.setup` atau edit manual) sebelum `/imp.suite.implement`.

Lanjut DRAFT generate — tapi mark step dengan ⚠️.

### 4. Resolve capture steps

Untuk setiap capture step, identifikasi:

1. **Apa yang di-capture** — parse keyword di narasi:
   - "data jumlah ijasah" / "jumlah X" → numeric metric
   - "screenshot" → screenshot only (no metric)
   - "data X" / "info X" → text/object
2. **Halaman target** — context dari step sebelum-nya (halaman saat ini).
3. **Locator candidate** — invoke agent **qa-page-capturer** untuk halaman target (kalau belum ada di `pages/`). Lalu **tampilkan locator candidates ke user**:
   ```
   📋 Capture step: "Ambil data jumlah ijasah" di halaman /verval-list

   Locator candidates dari pages/verval-list.html:
     1. getByTestId('ijazah-count')        — <span data-testid="ijazah-count">42</span>
     2. getByText(/Total: \d+/)             — <p>Total: 42 ijasah</p>
     3. .ijazah-counter                     — fallback CSS

   Pilih [1/2/3] atau ketik custom selector:
   ```
4. **Variable name** — auto-generate dari konteks: `jumlahIjasahBefore`, `jumlahIjasahAfter` (deteksi "before/after" dari context flow). Atau user override.
5. **Mode**: `number` / `string` (default `number` kalau metric).

Output per capture step: `{ stepNumber, locator, variableName, mode, screenshot: true|false }`.

### 5. Resolve suite-level assertions

Parse `Hasil:` list. Tiap line di-translate jadi expression:

- "Jumlah X harus bertambah 1" → `${X}After == ${X}Before + 1`
- "Data X harus masuk ke Y" → step Y consume `${X}` variable (mark di flow)
- "X tidak boleh muncul" → `expect(...).not.toBeVisible()`

Kalau translate ambigu → tanya user:
```
📋 Hasil: "Data PTK tersebut harus masuk ke 00010 - TC03-P"

Interpretasi: di step yang invoke 00010/TC03-P, helper-nya akan consume
variable `ptkIdFromStep<X>` (dari step yang submit pengajuan).

Konfirm interpretasi ini? [yes/no/edit]
```

Output: list `[{ id: 'SA01', description, expression, dependsOn: [vars] }, ...]`.

### 6. Auto-load context

- Baca `.ai-driven-development/qa.md` → ambil `tester_name`. Kalau kosong → arahkan `/imp.setup`, abort.
- Baca `tests/fixtures/credentials.ts` → list role yang tersedia.

### 7. Resolve suite slug + nomor urut

Slug format: `<NNNN>-<suite-name-slugified>`
- `<NNNN>` = 4-digit zero-padded auto-increment dari max existing di `results/suites/`. Kalau folder kosong → `0001`.
- `<suite-name-slugified>` = suite name lowercase, ganti spasi & special char ke `-`, gabung multiple `-`.

Contoh: "Fitur Verval Ijasah" + 3 suite existing → `0004-fitur-verval-ijasah`.

Path:
- Folder: `results/suites/<slug>/`
- DRAFT file: `results/suites/<slug>/suite-report.md`
- (Suite spec file akan di-generate `/imp.suite.implement` di `tests/suites/<slug>.spec.ts`)

### 8. Cek file existing

```bash
test -f results/suites/<slug>/suite-report.md && echo "EXISTS" || echo "NEW"
```

- **EXISTS** + status `✅ FINAL` → backup `mv suite-report.md suite-report.<TIMESTAMP>.md.bak`. Set version = next.
- **EXISTS** + status `📋 DRAFT` → overwrite tanpa backup (revise).
- **EXISTS** + status `🔄 IN PROGRESS` → abort (race condition).
- **NEW** → fresh write.

### 9. Generate suite-report.md DRAFT

**WAJIB BACA**: load skill **suite-report-template** — section "Aturan Strict" + "Template lengkap" + "Phase 1 vs Phase 2 Field Mapping".

Tulis file: `results/suites/<slug>/suite-report.md`

Banner quote (Phase 1):
```markdown
> 📋 **DRAFT — Awaiting Approval** (generated {YYYY-MM-DD HH:MM}, version {N})
> Suite di bawah belum di-execute. Review flow + suite-level assertions, edit manual kalau perlu, lalu jalankan `/imp.suite.implement <slug>`.
```

Status field: `📋 DRAFT — Awaiting Approval`

Fill section sesuai template:
- **Description** — extract dari narasi (atau prompt user kalau ambigu).
- **Suite Slug** — `<slug>` dari Langkah 7.
- **Tester** — dari `qa.md`.
- **Period** — `(menunggu eksekusi)`.
- **Pre-Condition** — extract dari narasi atau placeholder.
- **Roles Involved** — list role + path credentials + login method (`loginAs(browser, '<role>')`).
- **Source Tests Referenced** — tabel test code → spec file → flow file → TCs (mark ⚠️ kalau helper belum ada di flow file).
- **Suite Flow** — tabel lengkap dengan Step | Type | Action | Test Ref | Capture/Export | Notes.
- **Shared Context Variables** — dari capture steps + export dari TC helper (kalau helper return value).
- **Suite-Level Assertions** — dari Hasil parse, status `(menunggu)`.
- **Per-Step Result** — placeholder `(menunggu eksekusi)`.
- **Captured Values** — placeholder `(menunggu)`.
- **Test Artifacts** — `(menunggu eksekusi)`.
- **Suite Execution Summary** — `(menunggu eksekusi)`.
- **General Conclusion** — `(menunggu eksekusi)`.
- **Test Suite File Location** — `tests/suites/<slug>.spec.ts (akan di-generate oleh /imp.suite.implement)`.
- **Footer** — Suite Plan Generated = today, Suite Executed = `(menunggu)`, QA Engineer = tester_name.

### 10. Validate suite-report.md DRAFT (anti-drift gate)

```bash
node .claude/scripts/validate-suite-report.js results/suites/<slug>/suite-report.md
```

- **Exit 0** → struktur OK, lanjut Langkah 11.
- **Exit non-zero** → fix file sesuai output validator. Loop max 3x retry. Kalau masih gagal → lapor user dengan output validator + minta intervensi manual.

### 11. Lapor ke user

```
📋 SUITE PLAN GENERATED — REVIEW BEFORE EXECUTE

File: results/suites/<slug>/suite-report.md (status: 📋 DRAFT)
Slug: <slug>
Version: {N}

Suite Flow:
  Total steps: {N}
  Login steps: {NL} (roles: {list})
  Run-TC steps: {NT} (test refs: {list})
  Capture steps: {NC}
  Custom steps: {NX}

Suite-Level Assertions: {NSA}
  - SA01: {description}
  - SA02: {description}

Source tests referenced:
  - 0002 (helper ✅): TC01-P
  - 0003 (helper ✅): TC02-P, TC01-P
  - 00010 (helper ⚠️ belum ada): TC01-P, TC03-P

{kalau ada warning ⚠️}
⚠️  Issue ditemukan:
   - Test 00010 belum punya helper exportable di `tests/support/flows/`. Re-run `/imp.implement 00010-...` (Langkah 4d-bis akan extract TC ke flow file) sebelum `/imp.suite.implement`.

{kalau ada backup}
📦 Previous FINAL version archived: suite-report.<TIMESTAMP>.md.bak

Langkah selanjutnya:
1. Review file suite-report.md di atas — buka di editor, pastikan flow + assertions sesuai
2. (Opsional) Edit manual kalau ada step / assertion yang perlu diubah
3. (Opsional) Re-run /imp.suite.plan dengan narasi revisi (akan overwrite DRAFT)
4. Kalau sudah OK → run /imp.suite.implement <slug> untuk generate spec + run
```

## Aturan
- **Tidak generate suite spec TypeScript** — itu tugas `/imp.suite.implement`.
- **Tidak run** — itu tugas `/imp.suite.implement`.
- **Tidak update devlog atau CLAUDE.md** — Phase 1 belum eksekusi.
- **Tidak upload screenshot ke S3** — belum ada artifact.
- **Backup `.bak` untuk file FINAL** — audit trail kalau user re-plan.
- **Idempotent** untuk DRAFT — re-run `/imp.suite.plan` overwrite DRAFT tanpa backup.
- **Validate test refs** — abort kalau spec atau TC ID tidak ada. Flag warning kalau helper belum di-export.
- **Anti-drift WAJIB** — pakai `validate-suite-report.js` sebelum lapor ke user.
- **Interactive untuk locator** — capture step pakai locator yang user explicitly pilih (atau confirm auto-suggest).
