---
description: Phase 2 — Implement test plan dari /imp.plan. Generate spec TypeScript dari TC list di test-report.md DRAFT, run, retry, update test-report.md jadi FINAL, update devlog & CLAUDE.md, final validation via /imp.run.
argument-hint: <test-name>
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Task
---

# /imp.implement — Phase 2: Execute Test Plan

Tugas: implement test plan yang sudah di-generate `/imp.plan` — generate spec TypeScript dari TC list di DRAFT, run, fill hasil ke test-report.md FINAL.

**Pre-requisite**: file `./results/tests/<test-name>/test-report.md` harus ada dengan status `📋 DRAFT — Awaiting Approval`. Generate plan via `/imp.plan` dulu.

Bahasa komunikasi: **Indonesia**.

## Argumen

`$ARGUMENTS` format:
```
<test-name>
```

- `<test-name>` (**wajib**) — nama test (folder di `./results/tests/`, sama dengan nama file `.spec.ts` tanpa extension). Contoh: `0001-login-test`, `0002-checkout-test`.

Contoh:
```
/imp.implement 0001-login-test
/imp.implement 0003-checkout-test
```

Kalau argumen kurang → tampilkan format + abort.

## Langkah eksekusi

### 0. Pre-check DRAFT exist

Cek file `./results/tests/<test-name>/test-report.md`:

- **File tidak ada** → abort: "File `./results/tests/<test-name>/test-report.md` tidak ada. Generate plan dulu via `/imp.plan <fitur> \"<alur>\"`."
- **Banner `📋 DRAFT — Awaiting Approval`** → ✅ valid, lanjut Langkah 1.
- **Banner `🔄 IN PROGRESS — Test Running`** → abort: "test-report.md status IN PROGRESS — `/imp.implement` lain masih jalan, atau ada race condition. Cek manual."
- **Banner `✅ FINAL — Test Completed`** → abort: "test-report.md sudah FINAL. Untuk re-run dengan plan sama, pakai `/imp.run <test-name>`. Untuk re-plan ulang, pakai `/imp.plan <fitur> \"<alur baru>\"` (akan backup file FINAL ke .bak)."

### 1. Auto-load context

- Baca `.ai-driven-development/qa.md` → ambil `tester_name`, `base_url`, `basic_auth`
- Kalau `tester_name` atau `base_url` kosong → arahkan user ke `/imp.setup`, abort
- Baca `tests/fixtures/credentials.ts` → identifikasi role yang tersedia (`super_admin`, dll)

### 2. Parse DRAFT — extract test plan info

Read `./results/tests/<test-name>/test-report.md`. Extract:

- **TITLE NAME** → fitur title untuk spec test.describe()
- **Pre-Condition** → setup login flow di test
- **User Role** → credential role untuk pakai (mis. `super_admin`)
- **Test Cases tabel** (3 group: Positive/Negative/Edge):
  - Test Case ID (mis. `TC01-P`, `TC02-N`, `TC03-E`)
  - Test Case (test title)
  - Testing Steps (action sequence)
  - Expected Result (assertion target)
  - Type
- **Technical Implementation Details → Locators Used** → planned locator dari `/imp.plan`

**Aturan**: skenario di tabel = ground truth. Kalau user edit DRAFT manual antara `/imp.plan` dan `/imp.implement` → respect edit user. Generate spec dari Test Cases yang ada di file, **bukan** dari arg `/imp.plan` lama.

### 3. Update Status: DRAFT → IN PROGRESS

Sebelum mulai generate spec, update test-report.md:

**Banner quote**:
```markdown
> 🔄 **IN PROGRESS — Test Running** ({timestamp})
> Test sedang dieksekusi via `/imp.implement`. Banner akan jadi `✅ FINAL` setelah selesai.
```

**Status field**:
```markdown
## Status
🔄 IN PROGRESS — Test Running
```

Tujuan: lock file — `/imp.run`, `/imp.report`, `/imp.userguide`, dll yang baca file ini akan abort (status bukan FINAL atau DRAFT). Mencegah race condition.

### 4. Generate spec file (multi-skenario)

File: `tests/e2e/<nama-file>.spec.ts` (extract `<nama-file>` dari Test File Location di footer DRAFT, atau pattern `<test-name>.spec.ts`).

**WAJIB** generate 3 kategori test case dalam **satu spec file**, masing-masing dalam `test.describe()` block terpisah, **sesuai TC list di DRAFT**:

#### 4a. Positive scenarios — happy path

Reproduce TC yang Type-nya `Positive` di tabel DRAFT. Boleh split jadi multiple `test()` per TC.

**Screenshot eksplisit** di tiap step penting, **HANYA di test case bertipe positive**:
```typescript
await page.screenshot({
  path: `./results/tests/<test-name>/screenshots/positive-<NN>-<label>.png`,
  fullPage: true
});
```
Format nama: `positive-NN-<label>.png` (NN = step number, label = step description di-slugify).

#### 4b. Negative scenarios — invalid / error path

Reproduce TC Type-nya `Negative` dari DRAFT. **JANGAN screenshot** — verify cukup via assertion. Playwright auto-screenshot saat fail (config `screenshot: "only-on-failure"`) tetap aktif untuk debug.

#### 4c. Edge case scenarios — boundary & unusual input

Reproduce TC Type-nya `Edge Case` dari DRAFT. **JANGAN screenshot** — sama seperti negative.

#### 4d. Aturan kode

Load skill **playwright-authoring** untuk detail:
- TypeScript dengan type safety
- `test.describe('Positive — <fitur>', () => { ... })`, `test.describe('Negative — <fitur>', () => { ... })`, `test.describe('Edge Case — <fitur>', () => { ... })`
- Pakai `test.step()` per langkah dalam test
- Web-first assertions, hindari `waitForTimeout`
- Kalau alur butuh login → pakai fixture `loggedInPage` dari `tests/support/fixtures.ts` (kalau belum ada, **buat**)
- Kalau interaksi halaman dipakai 2+ tempat ATAU class > 50 baris → extract Page Object. Setiap POM (terlepas dari use-count) **WAJIB** ikut struktur folder URL-mirror dari skill `playwright-pom-structure` — bukan flat `tests/support/pages/`. Setiap file POM **self-contained** (no cross-page imports).
- Test ID convention: pakai TC ID dari DRAFT persis sebagai test name prefix (mis. `TC01-P Login dengan credentials valid`).
- **Tag prioritas WAJIB** dari kolom Priority DRAFT (skill `risk-based-prioritization`): `test('TC04-P …', { tag: '@p1' }, async ({ page }) => { … })`. Judul tidak diberi tag. TC dengan Priority kosong/tidak valid → stop, minta user re-plan (jangan menebak).

#### 4d-bis. TC helper extraction (WAJIB — eager, ke flow file)

Setiap TC body **WAJIB di-extract** ke **helper function exportable di file flow terpisah**, **BUKAN inline di spec**. Detail konvensi di skill `playwright-authoring` section "TC helper exports".

**Output: 2 file** untuk tiap test:
- **Flow file**: `tests/support/flows/<entity>.flows.ts` — pure module, berisi `export async function runTC<NN><Type>(args: { page: Page; ctx?: SuiteContext })` + `createCtx()` factory. **Tidak boleh ada `test()`, `test.describe()`, `test.describe.configure()`, `test.afterAll`** di flow file.
- **Spec file**: `tests/e2e/<NNNN>-<name>-test.spec.ts` — thin wrapper. Import helper dari flow file, `test()` block cuma manggil helper.

**Kenapa wajib pisah**: spec file = test registration module (Playwright auto-register `test()` saat module di-eval). Kalau helper di-export dari spec, suite spec `import { runTCxxX } from '../e2e/foo.spec'` akan trigger eval → semua `test()` di spec ikut register → suite run di-flood test e2e ikut jalan paralel.

**Naming flow file**: 1 entity = 1 flow file. Contoh:
- Spec `0002-crud-project-test.spec.ts` → flow `tests/support/flows/project.flows.ts`
- Spec `0003-crud-milestone-test.spec.ts` → flow `tests/support/flows/milestone.flows.ts`
- Spec `0001-login-test.spec.ts` → flow `tests/support/flows/login.flows.ts`

**Aturan ketat (ringkas)**:

1. **Per TC, generate `export async function runTC<NN><Type>(args: { page: Page; ctx?: SuiteContext })` DI FLOW FILE** — body TC ada di sini.
2. **Spec file thin wrapper** — `test()` block cuma `await runTCxxX({ page, ctx: specCtx })`. Tidak ada logic actual.
3. **Login flow JANGAN di helper** — helper assume `page` sudah authenticated. Test block pakai fixture (`loggedInPage`), suite pakai `loginAs()`.
4. **Return value typed** kalau TC produce data yang berguna untuk TC lain (mis. ID baru, count snapshot). Pakai `interface TC<NN><Type>Result` eksplisit.
5. **`createCtx()` factory di flow file** — return initial `SuiteContext` shape untuk entity itu (mis. `{ createdProductSkus: [] }`). Spec + suite instansiasi sendiri. Spec: `const specCtx = createCtx()`. Suite: `const suiteCtx = createCtx()` (atau merge multi-entity).
6. **`test.describe.configure({ mode: 'serial' })` di DALAM describe block**, bukan top-level. Kalau di top-level + spec ini di-import lewat side-effect ke session lain, akan error `"serial" mode is already assigned`. Pattern flow file menghilangkan risiko itu, tapi tetap good practice.
7. **Type `SuiteContext`** — import dari `tests/support/suite-context.ts`. Kalau file belum ada, **buat lazy** dengan minimal shape:
   ```typescript
   // tests/support/suite-context.ts
   export type SuiteContext = Record<string, unknown>;
   ```
   File ini akan diperkaya saat `/imp.suite.plan` jalan dan butuh field tertentu.
8. **Unique data untuk POST action** — kalau TC POST data ke aplikasi (registrasi, buat transaksi, upload, dll), WAJIB pakai helper `uniqueEmail()` / `uniqueUsername()` / `uniqueId()` dari `tests/support/helpers/run-id.ts` (lazy-create kalau belum ada — template di skill `data-factory-patterns` section "Unique Data Convention"). JANGAN pakai literal hardcoded (`'user@example.com'`) untuk data yang POST — run berulang akan collide ("email sudah terdaftar"). READ action (login, view) boleh pakai credential existing dari `fixtures/credentials.ts`.
8a. **Identitas Indonesia/TKA WAJIB dari `tests/support/helpers/identitas-id.ts`** — field **NIK, NPWP, NIB, paspor (nomor/MRZ/tanggal), BPJS (KPJ & BPJS Kes), dan SIMPONI (kode billing/NTPN/NTB)** di flow/POM/fixture **DILARANG** berupa angka literal (`'3174010101700001'`, `'0012345678901000'`). Pakai generator:

    | Field | Generator | TC negatif |
    |---|---|---|
    | NIK | `makeNik({ kabKota, lahir, perempuan })` | `makeNikInvalid()` |
    | NPWP | `makeNpwp({ jenis })` → `.npwp15` / `.npwp16` / `.format15` | `makeNpwpInvalid()` |
    | NIB | `makeNib()` | — |
    | Paspor | `makePaspor({ terbit, berakhir, … })` → `.noPaspor`, `.mrz` | `makePasporInvalid()` |
    | BPJS | `makeKpj()`, `makeNoBpjsKes()` | — |
    | SIMPONI | `makeSimponi()` (fixture simulator & negatif saja) | — |
    | Satu entitas utuh | `makePersonaPk()` / `makePersonaTka()` | — |

    - **File belum ada** → lazy-create persis seperti `/imp.data init identitas` (template skill `data-factory-patterns` section "Generator Identitas Indonesia & TKA", plus `run-id.ts`), lalu jalankan smoke check-nya. Lapor di ringkasan akhir: "identitas-id.ts dibuat".
    - **Konsistensi (R2)**: nilai satu entitas diambil dari **satu persona** dan disimpan ke `ctx` kalau TC lain butuh nilai yang sama (mis. `ctx.pkNpwp`). JANGAN generate NIK/NPWP baru untuk field yang seharusnya identik.
    - **TC POST** (registrasi, tambah operator, ajukan) → panggil generator di dalam helper TC tiap run; JANGAN pakai fixture JSON `tests/fixtures/data/persona-*.json` (nilainya statis → collide).
    - **Lookup harus sukses** (NIK terdaftar di SIAPKerja, NIB aktif di OSS, KPJ aktif di BPJS) → generator TIDAK cukup; pakai akun/NIB uji sandbox atau persona mock dari `credentials.ts` / fixture integrasi. Kalau belum tersedia → `test.fixme()` + catatan BLOCKED di test-report, jangan isi angka karangan.
    - **Pengecualian yang boleh literal**: (a) nilai yang **diterbitkan sistem** dan dibaca dari UI/response (NTPN hasil bayar, nomor HPK) — itu oracle, bukan input; (b) `dataDummy` (`tests/support/helpers/dokumen-upload/data-dummy.ts`) ketika form harus cocok dengan isi dokumen unggahan — import nilainya, jangan salin angkanya; (c) nilai batas eksplisit dari test-report (mis. "NPWP 14 digit") — pakai varian `make*Invalid()` bila tersedia, literal hanya bila varian itu tidak ada, dengan comment rujukan VRP/TC.
    - **Data orang nyata DILARANG** (UU 27/2022) — termasuk NIK/paspor yang "ditemukan" di dokumen BA, screenshot, atau tiket Sentric.
9. **Track identifier data yang di-create** — helper TC yang POST data WAJIB push ID/SKU/email ke `ctx.<entity>List` (mis. `ctx.createdProductSkus`). Ini di-consume oleh `test.afterAll()` cleanup hook di **spec file** (lihat 4d-ter) — afterAll TIDAK boleh di flow file.
10. **Konsistensi ctx key antar flow file** — kalau flow A produce `projectId`, flow B yang consume pakai key `projectId` (sama persis). JANGAN bikin 3 key beda (`projectId`/`currentProjectId`/`projectWithMilestoneId`) untuk konsep sama.
11. **Helper navigation/selection WAJIB ctx-aware** (read-from-ctx-or-fallback) — kalau TC butuh navigate ke entity tertentu (`/project/<id>/`, `/order/<id>/edit/`, dll), pakai pattern: **prefer ctx kalau ada, fallback discover/pick-first kalau standalone**.

    ```typescript
    export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
      const { page, ctx } = args;

      // Resolve target: prefer ctx (suite mode = deterministic), fallback pick-first (standalone mode).
      let projectId: string;
      if (ctx?.projectId) {
        await page.goto(`/project/${ctx.projectId as string}/`, { waitUntil: 'domcontentloaded' });
        projectId = ctx.projectId as string;
      } else {
        const projectList = new ProjectListPage(page);
        await projectList.visit();
        projectId = await projectList.openFirstProject();
      }

      // ... rest of TC (sama untuk dua-mode)
    }
    ```

    **Kenapa**: standalone test deterministic dari "first project" cukup untuk verify functional flow. Suite butuh deterministic dari `ctx` supaya step bisa target entity yang **baru di-create step sebelumnya** (mis. project yang baru di-buat di Step 2 oleh `runTC02P` flow project). Tanpa pattern ini, downstream suite akan **terpaksa modify helper post-hoc** (anti-pattern: "perintah suite custom kode dari test").

    **Anti-pattern yang HARUS dihindari**:
    - ❌ Helper hardcoded ke "first project" / "first row" tanpa hook ctx.
    - ❌ Helper minta ID via parameter eksplisit kedua (`runTC03P(page, projectId?)`) — pakai `ctx`, jangan tambah arg ke signature.
    - ❌ Helper throw kalau `ctx` kosong — wajib fallback ke pick-first / discover-from-UI supaya standalone test tetap valid.
    - ❌ Helper return early kalau `ctx` ada tapi field-nya undefined — tetap fallback ke pick-first.

    **Konvensi mana TC yang wajib ctx-aware**:
    - **WAJIB ctx-aware**: TC yang navigate ke entity spesifik (detail page, edit form, child resource) atau filter/search berdasarkan identifier.
    - **TIDAK wajib**: TC yang murni read-only di halaman top-level (list semua, dashboard) — tidak ada konsep "target tertentu".
    - **TC yang Create**: tidak butuh read ctx (Create = produce ID baru). Tapi tetap **write** ke ctx setelah create (lihat aturan #9).

**Migrasi spec legacy**: kalau spec lama punya `export async function runTC*` inline:
- Move semua `export async function runTC<NN><Type>` + `createCtx`/factory ke `tests/support/flows/<entity>.flows.ts`.
- Move imports yang cuma di-pakai helper (POM, run-id, dll) ke flow file.
- Tinggalin di spec file: imports untuk fixture + flow + cleanup, `test.describe()` blocks dengan body call helper, `test.afterAll()` cleanup.
- Stage: `git add tests/support/flows/<entity>.flows.ts tests/e2e/<spec>.spec.ts`.

Tujuan refactor ini: setiap TC reusable sebagai building block untuk `/imp.suite.implement` (composed scenario lintas-test) **tanpa side-effect** import dari spec file.

#### 4d-ter. Auto-add `test.afterAll()` cleanup hook (kalau spec punya Create TC)

Baca field **"Test Data Lifecycle"** di DRAFT (section Test Data, sub-line `**Lifecycle**: ...`). Decision:

| Value Field | Action |
|---|---|
| `afterAll (delete via UI)` | **Generate** `test.afterAll()` cleanup hook + lazy-create `cleanup.ts` helper |
| `afterAll + explicit Delete TC` | **Generate** cleanup hook sebagai safety net (kalau Delete TC fail, afterAll tetap clean up sisa) |
| `skipped (--no-cleanup flag)` | **JANGAN generate** hook. Tambah comment di spec: `// CLEANUP SKIPPED: --no-cleanup flag dipakai di /imp.plan` |
| `skipped (no delete UI)` | **JANGAN generate**. Tambah comment: `// CLEANUP SKIPPED: aplikasi tidak punya fitur delete di UI. Data residual akan accumulate — DB-reset adalah tanggung jawab DBA.` |
| `not needed (no POST data)` | **JANGAN generate** (spec cuma READ, tidak ada Create) |

**Kalau generate hook**, langkah-langkah:

1. **Lazy-create `tests/support/helpers/auth.ts`** kalau belum ada (dependency `cleanup.ts` — wajib generate **DULU** sebelum cleanup.ts karena cleanup import `loginAs` dari sini). Template di skill `suite-authoring` section "`tests/support/helpers/auth.ts` — `loginAs()`".

2. **Lazy-create `tests/support/helpers/cleanup.ts`** kalau belum ada. Template lengkap di skill `playwright-bootstrap` section 6c. Helper provide `deleteByIdentifier(browser, options)` yang generic — pakai untuk semua entity dengan pattern delete via list page yang sama.

3. **Identify entity dari TC**: parse TC Create untuk extract:
   - **Entity name** dari title TC / scenario (mis. "Create Product" → entity `product`)
   - **List URL** dari Testing Steps (mis. `await page.goto('/products')` → listUrl `/products`)
   - **Identifier type** — biasanya field yang di-fill saat create dan unique (SKU, email, code). Default: cari yang pakai `uniqueId()`/`uniqueEmail()`/`uniqueUsername()` di body TC.

4. **Generate spec-level context + afterAll block di SPEC file** (`tests/e2e/<name>-test.spec.ts`), bukan di flow file. Flow file = pure module. afterAll = test registration (cuma di spec).

   ```typescript
   // tests/e2e/0005-product-crud-test.spec.ts
   import { test } from '../support/fixtures';
   import { deleteByIdentifier } from '../support/helpers/cleanup';
   import { runTC01P, runTC02P, createCtx } from '../support/flows/product.flows';

   // === SPEC-LEVEL CONTEXT untuk track data yang di-create ===
   const specCtx = createCtx();  // dari flow file — return { createdProductSkus: [] }

   test.describe('Positive — Product CRUD', () => {
     test.describe.configure({ mode: 'serial' });

     test('TC01-P Create product', async ({ page }) => {
       await runTC01P({ page, ctx: specCtx });
     });
     test('TC02-P Search product', async ({ page }) => {
       await runTC02P({ page, ctx: specCtx });
     });
   });

   // === AFTERALL CLEANUP ===
   test.afterAll(async ({ browser }) => {
     const skus = (specCtx.createdProductSkus as string[]) || [];
     if (skus.length === 0) return;

     await deleteByIdentifier(browser, {
       role: 'super_admin',                    // sesuaikan dengan role yang punya delete permission
       listUrl: '/products',                    // sesuaikan dengan URL list page entity
       identifiers: skus,
       // searchPlaceholder, deleteButtonName, confirmButtonName: pakai default
       // dari cleanup.ts (regex permisif). Override kalau aplikasi pakai label custom.
     });
   });
   ```

5. **Pass `specCtx` ke setiap `runTC<NN><Type>` invocation** di test block (sudah otomatis di template di atas).

6. **TC helper di FLOW FILE** push ke `ctx`:
   ```typescript
   // tests/support/flows/product.flows.ts (pure module)
   import { test, expect } from '../fixtures';
   import type { Page } from '@playwright/test';
   import { uniqueId } from '../helpers/run-id';
   import type { SuiteContext } from '../suite-context';

   export function createCtx(): SuiteContext {
     return { createdProductSkus: [] };
   }

   export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
     const sku = uniqueId('PROD');
     // ... create product ...
     if (args.ctx) {
       ((args.ctx.createdProductSkus as string[]) ||= []).push(sku);
     }
   }
   ```

**Konfirmasi locator delete UI saat agent generate**:

Sebelum tulis `afterAll` block, agent **WAJIB tampilkan ke user** option delete UI yang di-asumsikan (best-guess dari halaman list yang sudah di-capture), lalu minta konfirmasi/override:

```
🤔 Generate afterAll cleanup hook untuk fitur "{entity}":

  Default option (best-guess dari pages/{entity-list}.html):
    listUrl:           '/products'                  (string — sesuaikan)
    role:              'super_admin'                (key dari credentials.ts)
    searchPlaceholder: /cari|search/i               (regex/string — default cleanup.ts)
    searchTestId:      (optional)                   (alternative kalau placeholder ambigu)
    searchDebounceMs:  0                            (set 500 kalau HTMX/SPA debounce)
    deleteButtonName:  /hapus|delete/i              (regex/string — default cleanup.ts)
    confirmButtonName: /konfirmasi|confirm|ya/i     (regex/string — default cleanup.ts)

  Apakah option di atas tepat untuk aplikasi target?
  [yes / edit / skip cleanup]
```

Kalau user `edit` → tanya per field. Kalau `skip cleanup` → fallback ke comment `// CLEANUP SKIPPED: user manual decision`.

**Aturan customization (WAJIB sebelum agent generate wrapper khusus)**:

Kalau pattern row matcher default (`getByRole("row").filter({ hasText: id })`) **tidak match** struktur aplikasi (mis. card list bukan `<table>`, atau row pakai struktur custom), agent **boleh** bikin wrapper `cleanup-<entity>.ts` di `tests/support/helpers/` yang supply option `findRow` ke `deleteByIdentifier()`. Tapi WAJIB ikut aturan ketat dari skill `playwright-bootstrap` section 6c "Aturan ketat saat author/customize helper":

1. ❌ **JANGAN** pakai CSS attribute selector dengan user text (`[data-name="${id}"]`) — break dengan special char (SQL injection, XSS, unicode emoji yang muncul di TC negative/edge). Selector berbahaya yang harus di-tolak agent:
   - `[data-<anything>="${id}"]`
   - `[name="${id}"]`
   - `*:has([title="${id}"])`
   - Pattern apapun yang **interpolate identifier ke dalam CSS attribute value**.
2. ✅ **PAKAI** Playwright high-level locator yang escape-safe:
   - `page.getByText(id, { exact: true })`
   - `page.getByRole("row").filter({ hasText: id })`
   - `page.locator('[data-card="<struktur-statis>"]').filter({ has: page.getByText(id) })` (CSS untuk struktur, getByText untuk user text)
3. ❌ **JANGAN** pakai `} catch {}` silent — wajib `console.warn` dengan identifier + error message.
4. ✅ **WAJIB** test mental: kalau identifier = `QA "SQLi" '; DROP--`, apakah selector kamu masih jalan? Kalau tidak, refactor.

Setelah generate wrapper custom, agent **WAJIB explicit menyebutkan di chat output**: "Wrapper `cleanup-<entity>.ts` di-buat — pakai `findRow` callback dengan pattern escape-safe (lihat skill `playwright-bootstrap` section 6c). Sudah di-verify handle special char di TC negative/edge."

#### 4e. POM structure validation (anti-drift gate)

Setelah generate/update file POM, **WAJIB** sebut explicit di chat output:
- URL target setiap halaman/modal
- Path folder POM yang dipakai (mirror URL persis)

Contoh:
> Generate `LoginPage` untuk URL `/login` → `tests/support/pages/login/LoginPage.ts`.
> Generate `OrderEditFormPage` untuk URL `/order/{orderId}/edit/` → `tests/support/pages/order/[orderId]/edit/OrderEditFormPage.ts`.

Lalu jalankan validator:

```bash
node .claude/scripts/validate-pom-structure.js
```

Aturan:
- **Exit 0** → struktur OK, lanjut Langkah 5.
- **Exit non-zero** → ada pelanggaran (drift folder vs URL, cross-page import, `index.ts` di folder pages/, atau suffix nama POM ambigu seperti `*FormPage.ts` tanpa Create/Edit prefix). Output validator list dengan saran fix. Agent **WAJIB fix struktur** (move file ke folder URL-mirror yang benar — **TANPA bikin `index.ts` barrel**, karena dilarang. Kalau ada cross-page import, extract logic ke `tests/support/helpers/` atau duplikasi inline. Kalau suffix ambigu, rename ke `*CreateFormPage.ts` atau `*EditFormPage.ts` sesuai URL). Lalu re-run validator. Loop sampai exit 0.
- **Maksimal 3x retry**. Kalau masih gagal → lapor user dengan output validator + minta intervensi manual.

Validator skrip auto-installed di `.claude/scripts/validate-pom-structure.js`. Standalone: `node .claude/scripts/validate-pom-structure.js`.

#### 4f. Flow pattern validation (anti-drift gate)

Setelah extract helper ke flow file (Langkah 4d-bis), jalankan validator untuk pastikan:
- Tidak ada `export async function runTC*` di `tests/e2e/*.spec.ts` (helper harus pindah ke flow file).
- Flow file `tests/support/flows/*.flows.ts` pure module (no `test()`, `describe`, hooks).
- Suite spec `tests/suites/*.spec.ts` tidak import dari `tests/e2e/*.spec` (harus import dari flows).

```bash
node .claude/scripts/validate-flows-pattern.js
```

Aturan:
- **Exit 0** → pattern OK, lanjut Langkah 5.
- **Exit non-zero** → output list error per file:line. Agent WAJIB fix:
  - Helper di spec → pindahkan ke `tests/support/flows/<entity>.flows.ts`, import dari flow di spec.
  - `test.afterAll`/`test.describe` di flow file → pindah ke spec file (consume ctx dari flow).
  - Suite import dari `tests/e2e/*.spec` → ganti ke `../support/flows/<entity>.flows`.
- **Maksimal 3x retry**. Kalau masih gagal → lapor user + minta intervensi manual.

### 5. Eksekusi & iterasi (max 5x retry)

Loop:
1. Buat folder `./results/tests/<test-name>/screenshots/` dan `./results/tests/<test-name>/videos/`
2. Jalankan **P1 dulu**: `pnpm exec playwright test tests/e2e/<nama-file> --project=chromium --reporter=list --grep @p1`. Kalau ada P1 yang gagal karena perilaku aplikasi (bukan bug kode test) → catat, lanjutkan P2/P3 untuk spec ini, tapi tandai di laporan "⛔ P1 gagal — jangan lanjut eksekusi massal modul lain sebelum ditinjau". Setelah P1 stabil: jalankan seluruh spec `pnpm exec playwright test tests/e2e/<nama-file> --project=chromium --reporter=list`
3. Cek exit code:
   - **0 (sukses)** → break, lanjut step 6
   - **non-zero** → analisis output + trace (`pnpm exec playwright show-trace test-results/.../trace.zip` kalau perlu), perbaiki kode, retry
4. Setelah 5x gagal → laporkan error apa adanya ke user (kategorikan: positive fail = bug test, negative/edge fail = mungkin app behavior beda dari plan). **Jangan** ngotot fake success.

### 6. Pindahkan & rename artifact ke ./results/tests/

Playwright nulis raw artifact ke `test-results/<spec-basename>-<test-title-slug>-<browser>/`. Setiap folder = 1 TC, isinya `video.webm` + `trace.zip` (kalau retain).

**PENTING — parallel safety**: kalau ada sesi `/imp.implement` lain jalan paralel di repo yang sama, `test-results/` akan berisi folder dari **multiple spec sekaligus**. Wajib filter folder yang **prefix-nya match dengan spec Anda** (`<nama-file>` tanpa `.spec.ts`), supaya tidak salah pindahkan artifact milik sesi lain. Contoh: kalau Anda jalankan `tests/e2e/0001-login-test.spec.ts`, hanya pindahkan folder yang nama-nya **diawali** `0001-login-test-` — abaikan `0002-checkout-test-...`, `0003-ticket-...`, dll.

**Aturan rename — 1 video = 1 TC**:

Untuk setiap subfolder di `test-results/` yang **prefix-nya cocok dengan `<nama-file>` Anda**:
1. **Identifikasi TC ID** dari path folder. Playwright nama folder berbasis test title — match-kan dengan test name yang punya prefix `TCxx-P/N/E`.
2. **Move + rename video**: `test-results/<spec-prefix>-.../video.webm` → `./results/tests/<test-name>/videos/<TC-ID>.webm`
   - Contoh: `test-results/0001-login-test-Positive-Login-credentials-valid-chromium/video.webm` → `./results/tests/0001-login-test/videos/TC01-P.webm`
3. **Move + rename trace** (kalau ada): `test-results/<spec-prefix>-.../trace.zip` → `./results/tests/<test-name>/traces/<TC-ID>.zip`

**Jangan** copy multiple TC ke 1 file video. Kalau ada TC yang tidak ke-detect mapping-nya, lapor user dengan eksplisit.

**Screenshot eksplisit** (yang dibikin via `page.screenshot()` di positive test) sudah otomatis di `./results/tests/<test-name>/screenshots/<positive-NN-label>.png` — tidak perlu rename.

Verifikasi setelah move: jumlah file `.webm` di `./results/tests/<test-name>/videos/` = jumlah TC executed. Kalau ada selisih → flag error. Catatan: kalau verifikasi gagal, **jangan** asumsikan sesi paralel yang ambil — periksa dulu apakah test yang gagal memang tidak generate video (mis. fail di setup, atau Playwright config `video: 'on'` belum aktif).

**JANGAN hapus folder `test-results/`** (jangan `rm -rf test-results/`, jangan `rm -rf test-results/<subfolder>/`, jangan `rm -rf test-results/<spec-prefix>-*`). Folder itu bisa lagi dipakai agent/proses lain yang jalanin test paralel — menghapusnya bisa corrupt run yang sedang berjalan. Cukup move file artifact (`video.webm`, `trace.zip`) per-file dari folder yang prefix-nya match spec Anda; subfolder kosong yang tersisa dibiarkan saja, Playwright akan overwrite di run berikutnya. Cleanup `test-results/` adalah keputusan manual user, bukan tanggung jawab command ini.

### 7. Verifikasi screenshots lokal (TANPA UPLOAD S3)

**Kit ini TIDAK pakai S3.** Screenshot disimpan lokal di `results/tests/<test-name>/screenshots/` dan folder itu **tracked di git** — jadi screenshot ikut ter-commit dan report terbaca oleh siapa pun yang clone repo. Tidak ada upload, tidak ada `screenshots.json`, tidak ada `.env` check.

**Jangan** jalankan `tests/support/helpers/s3-upload.ts`. Helper itu masih ada di repo untuk kompatibilitas, tapi **tidak dipakai** di alur ini.

Yang dilakukan di langkah ini hanya verifikasi:

```bash
ls -1 results/tests/<test-name>/screenshots/*.png 2>/dev/null | wc -l
git check-ignore -q results/tests/<test-name>/screenshots/ && echo "MASALAH: screenshots/ ter-gitignore" || echo "OK: screenshots tracked"
```

Cek:
1. Jumlah `*.png` = jumlah positive TC yang punya `page.screenshot()` eksplisit. Kalau 0 padahal ada positive TC → flag ke user, jangan diam.
2. Folder `screenshots/` **tidak** ter-gitignore. Kalau ternyata ter-ignore → lapor user supaya baris `results/*/*/screenshots/` dihapus dari `.gitignore`, karena tanpa itu gambar tidak akan ter-push dan report jadi broken image buat tim.
3. Nama file deskriptif (`positive-01-landing.png`), bukan nama default Playwright.

**Aturan error handling:**
- Screenshot lengkap & tracked → lanjut Langkah 8.
- Jumlah screenshot 0 padahal ada positive TC → **jangan abort**. Lanjut Langkah 8, tapi tulis eksplisit di report bahwa section Test Artifacts kosong + sebut penyebabnya. Report tetap bisa di-finalize karena bukti utama (hasil pass/fail, video, trace) tetap ada.

### 8. Phase 2 — Update `test-report.md` jadi FINAL

File: `./results/tests/<test-name>/test-report.md` (sama dengan DRAFT, **bukan** tulis ulang).

**Tujuan**: file DRAFT dari `/imp.plan` sudah punya skenario lengkap + struktur. Sekarang tinggal **FILL field hasil testing** yang tadi kosong (placeholder `(pending)`, `(menunggu eksekusi)`, dll).

Load skill **test-report-template** (baca section "Phase 1 vs Phase 2 Field Mapping" untuk panduan field mana yang isi + section "Aturan Strict" untuk anti-drift).

**Urutan eksekusi sub-langkah** (penting):
1. **8d (auto-correct dulu)** — kalau DRAFT struktur drift, fix struktur **sebelum** fill hasil. Fill hasil ke struktur drift = mubazir.
2. **8a → 8b → 8c** — update banner, fill hasil, ikuti aturan ketat.
3. **8e (validate terakhir)** — gate sebelum lanjut ke devlog/CLAUDE.md.

Numbering di-pertahankan untuk readability dokumentasi, tapi eksekusi harus pakai urutan di atas.

#### 8a. Update Status banner & field

Replace banner quote di top file:

**Sebelum** (Phase 1 / IN PROGRESS):
```markdown
> 🔄 **IN PROGRESS — Test Running** (...)
```

**Sesudah** (Phase 2):
```markdown
> ✅ **FINAL — Test Completed** ({execution_date} {execution_time}, version {N})
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run <test-name>` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).
```

Update Status field:
```markdown
## Status
✅ FINAL — Test Completed
```

#### 8b. Fill field hasil testing

**Test Cases tabel** (per row, untuk semua TC):
- `Actual Result`: ganti `(pending)` → "Hasilnya sama" (kalau pass) atau actual error message (kalau fail)
- `Comment`: ganti `(pending)` → durasi TC (mis. `2.3s`)
- `Status`: ganti `Ready to Test` → `Pass` / `Fail` / `Block`

**Test Execution Summary**: ganti `(menunggu eksekusi)` → fill data:
- Test Duration (total)
- Total Test Cases
- Browser (Chromium Desktop Chrome 1280×720)
- Playwright Version (dari package.json)
- Node Version (`node --version`)
- Execution Date

**General Conclusion**: update count dari hasil real:
- Ready to Test: 0 (semua sudah di-execute)
- Pass: {jumlah pass}
- Fail: {jumlah fail}
- Block: {jumlah block}

**Test Artifacts (Screenshots)**: ganti `(menunggu eksekusi)` → embed gambar pakai path relatif lokal:

```markdown
#### TC01-P — {Test Case Name}

**Expected Result**: {expected behavior dari kolom Test Case}

![{step description}](./screenshots/positive-01-landing.png)
_Step 1: {step 1 description}_
```

**Path gambar = relatif terhadap `test-report.md`**, yaitu `./screenshots/<filename>.png`. Sumbernya langsung isi folder `results/tests/<test-name>/screenshots/` (hasil Langkah 7) — **bukan** `screenshots.json`, dan **bukan** URL S3. Path relatif dipilih supaya gambar tetap tampil di GitLab/GitHub, VS Code preview, maupun file lokal.

> Override: skill `test-report-template` masih menulis aturan versi S3 (`screenshots.json`, abort kalau tidak ada). Aturan di command ini yang menang — kit ini tanpa S3.

**Test Execution Details**: ganti `(belum dijalankan)` → fill step-by-step per TC dengan ✅ / ❌ + duration.

**Quality Metrics**: ganti `(menunggu eksekusi)` → fill success rate, flakiness, retry count.

**Recommendations & Findings**: ganti `(post-execution analysis)` → fill Strengths, Observations, Potential Improvements based on hasil run.

**Conclusion**: ganti `(menunggu eksekusi)` → fill kesimpulan + Key Results + Quality Assessment.

**Footer**: update `Test Report Generated` ke execution date (kalau beda dari planning date).

#### 8c. Aturan ketat Phase 2

1. **JANGAN ubah konten skenario** — Test Case ID, Test Scenario, Test Case, Test Case Description, Testing Steps, Expected Result, Type sudah final dari `/imp.plan`. JANGAN diubah saat fill hasil.
2. **JANGAN skip section** — kalau section tetap tidak applicable setelah eksekusi, biarkan placeholder yang sama dari DRAFT (mis. Tiket / Reference tetap `-`).
3. **Konsistensi banner & Status field** — keduanya HARUS show `✅ FINAL — Test Completed`. Kalau salah satu masih DRAFT/IN PROGRESS, agent error.
4. **Auto-correct struktur drift** — kalau struktur DRAFT salah (lihat 8d), fix dulu sebelum fill hasil. Aturan #1 di atas (jangan ubah konten skenario) **tetap berlaku**: kamu boleh re-format struktur, tapi konten Test Case (steps, expected, dll) jangan diubah.

#### 8d. Auto-correct struktur DRAFT yang drift

Kalau DRAFT dari `/imp.plan` drift dari template canonical (mis. user run plan dengan installer versi lama, atau LLM Phase 1 lupa aturan), Phase 2 **WAJIB fix struktur** sebelum fill hasil — bukan pasrah pakai struktur drift.

Yang harus di-fix (struktur saja, **bukan konten skenario**):

| Drift | Fix |
|---|---|
| Header sections pakai `\| Field \| Value \|` table | Convert ke `## SECTION` flat per field, urutan sesuai Template lengkap di SKILL |
| Section `## Tiket / Reference` tidak ada | Tambahkan dengan nilai `-` (atau dari `--ticket` arg di `/imp.plan` kalau bisa di-recover dari banner/footer) |
| Section `## Tracker` tidak ada | Tambahkan dengan nilai `Feature` (default) atau sesuai context |
| Sub-heading `### Positive Test Cases` / `### Positive Scenarios` / pakai emoji | Rename ke `### Positive (TCxx-P)` / `### Negative (TCxx-N)` / `### Edge Case (TCxx-E)` |
| Tabel Test Cases urutan kolom salah (mis. `Type` di posisi 7) | Reorder ke 12 kolom canonical (`Type` 9, `Status` 10, `Priority` 11, `Ref` 12) |
| Tabel Test Cases format lama 10 kolom | `node scripts/test-report/add-priority-ref.js <path>` lalu tinjau Priority hasil rubrik |

Pemisahan struktur vs konten:
- **Struktur** (heading, section order, urutan kolom tabel) → **WAJIB** ikut canonical, fix kalau drift.
- **Konten skenario di tabel** (Test Case ID, Steps, Expected Result, dll) → **JANGAN** ubah, terlepas dari struktur drift atau tidak.

Lapor ke user di akhir Langkah 12 kalau ada drift yang di-auto-correct (supaya tester aware DRAFT-nya tidak ideal — perlu re-run `/imp.update` atau cek `/imp.plan` versi).

#### 8e. Validate test-report.md struktur (anti-drift gate)

Setelah fill hasil + auto-correct, jalankan validator built-in:

```bash
node .claude/scripts/validate-report.js results/tests/<test-name>/test-report.md
```

Validator cek:
- Header sections flat (bukan `| Field | Value |` table)
- 12 kolom Test Cases urutan persis (`Type` 9, `Status` 10, `Priority` 11, `Ref` 12); Priority & Ref **tidak diubah** saat Phase 2 — hanya Actual Result, Comment, Status
- Sub-heading literal `### Positive (TCxx-P)` / `### Negative (TCxx-N)` / `### Edge Case (TCxx-E)`
- Section `## Tiket / Reference` ada
- Banner & Status field valid

Aturan:
- **Exit 0** → struktur OK, lanjut Langkah 9.
- **Exit non-zero** → struktur masih drift. Output validator list pelanggaran dengan line number. Agent **WAJIB fix file** sesuai output, lalu re-run validator. Loop sampai exit 0.
- **Maksimal 3x retry**. Kalau masih gagal → lapor user dengan output validator + minta intervensi manual. **JANGAN** lanjut ke devlog/CLAUDE.md (Langkah 9–10) kalau validator masih fail.

Validator skrip auto-installed di `.claude/scripts/validate-report.js`. Standalone: `node .claude/scripts/validate-report.js <path-to-report.md>`.

### 9. Update devlog QA

Load skill **sop-devlog-qa** untuk format lengkap (termasuk section "Aturan Parallel-Safe" yang **wajib** dipatuhi). Aturan ringkas:

- File: `docs/devlogs/<YYYYMMDD>-<branch>.md` — `YYYYMMDD` = tanggal devlog **pertama kali dibuat untuk branch ini** (jangan ganti tanggal kalau file sudah ada).
- Kalau file **belum ada** untuk branch aktif → buat baru pakai template dari skill, isi header (Branch, Tanggal Mulai, Tester, Base URL, Basic Auth). Kalau Write gagal karena file sudah ada (sesi paralel duluan create), fallback ke Edit dengan re-Read fresh.
- Kalau file **sudah ada** → **Read fresh tepat sebelum modifikasi** (sesi paralel mungkin sudah append). Lalu pakai **Edit tool** (bukan Write) untuk:
  - Tabel "Test yang Dibuat": tambah row baru untuk `<nama-file>` dengan fitur, alur ringkas, jumlah TC per kategori (mis. "3P / 4N / 2E"), status keseluruhan
  - Tabel "Coverage per Fitur": tambah / update entry untuk `<fitur>` dengan scope yang baru di-cover
  - Section "Riwayat Run": tambah row tanggal hari ini + `<test-name>` di kolom Test (jangan pakai "all" — biar tidak collide dengan sesi paralel) + hasil
  - **JANGAN** hapus row lama
  - **JANGAN** Write/overwrite full file — Write akan menghilangkan append dari sesi paralel
- Kalau Edit gagal karena `old_string` tidak match (= sesi lain sudah modifikasi file di antara Read dan Edit Anda) → **re-Read fresh, hitung ulang anchor, retry**. Max 3x retry. Setelah itu lapor user.
- **Negative/edge fail** → catat sebagai bug di section "Bug Ditemukan" dengan severity sesuai dampak. Bug numbering: lihat bug terakhir di file fresh, pakai nomor berikutnya.

### 10. Update CLAUDE.md (kalau ada perubahan struktural)

Cek perubahan yang berdampak ke `CLAUDE.md`:
- **Selalu update**: section "Test yang Sudah Ada" — tambah row untuk spec baru dengan status `✅ pass` (atau actual status).
- **Update kalau berubah**: section "Repository Structure" (kalau folder baru ditambahkan).
- **Jangan update**: section "Tech Stack", "Run Commands", "Aturan Repo".

Edit minimal — **append row di tabel test, jangan rewrite section lain**. **Wajib pakai Edit tool, bukan Write** — `CLAUDE.md` di root juga shared antar sesi paralel, sama seperti devlog.

Aturan parallel-safe (sama pola dengan Langkah 9):
1. **Read fresh** `CLAUDE.md` tepat sebelum Edit (sesi paralel mungkin sudah tambah row test mereka).
2. **Edit dengan anchor unik** — `old_string` harus mengandung row terakhir tabel "Test yang Sudah Ada" yang Anda lihat di Read fresh, `new_string` tambah row baru dengan `<nama-file>` Anda. Karena `<nama-file>` unik per sesi, tidak akan duplikasi.
3. **Kalau Edit gagal** (anchor tidak match karena sesi lain duluan append) → re-Read fresh, recompute anchor, retry. Max 3x. Setelah itu lapor user.
4. **JANGAN Write full file** — akan menghilangkan row test dari sesi paralel.

### 11. Final validation via `/imp.run`

Setelah test pass + report + devlog + CLAUDE.md di-update, **panggil `/imp.run <test-name>`** sebagai sanity check terakhir.

Tujuan: verify test pass **bukan karena** state in-memory dari iterasi sebelumnya. Run dari clean state.

Aturan:
- Eksekusi `/imp.run <test-name>`
- Kalau **pass** → ✅ final validation OK
- Kalau **fail di final run** → flag flaky test. Lapor user dengan eksplisit. **JANGAN** retry.

### 12. Lapor ke user

```
✅ TEST IMPLEMENTED & PASSED: tests/e2e/<nama-file>
   - Positive: {NP} TC, all pass
   - Negative: {NN} TC, all pass
   - Edge Case: {NE} TC, all pass
   - Duration: {duration} (initial run + final validation)

Output:
✅ Spec: tests/e2e/<nama-file>.spec.ts
✅ Screenshots (positive only): {N} files di results/tests/<test-name>/screenshots/ (tracked di git)
✅ Videos (1 per TC): {total_TC_count} files
✅ Report: ./results/tests/<test-name>/test-report.md (status: ✅ FINAL)
✅ Devlog: docs/devlogs/<YYYYMMDD>-<branch>.md ({created|updated})
{✅ CLAUDE.md ter-update kalau ada perubahan struktural | (skip kalau tidak ada)}
{✅/⚠️ Final validation via /imp.run: {OK | FLAKY — lihat output di atas}}

Langkah selanjutnya:
- /imp.userguide <test-name>   → konversi laporan ke user guide Bahasa Indonesia
- /imp.run <test-name>         → run ulang manual + sync hasil ke test-report.md
- /imp.plan <fitur> "<alur>"   → re-plan dengan alur baru (akan backup file FINAL)
- /imp.sentric flag <test-name> → centang kolom `qa` di Project Control Sentric
                                  (hanya muncul kalau `.ai-driven-development/sentric.md` ada
                                   DAN semua TC Pass — jangan tawarkan kalau ada yang Fail/Block)
```

**Jangan auto-centang.** Deploy dan hasil test adalah dua fakta berbeda; `/imp.sentric flag` punya gerbang buktinya sendiri dan wajib lewat plan + persetujuan user.

## Aturan
- **Pre-requisite**: file DRAFT WAJIB ada (status `📋 DRAFT`). Untuk generate plan, pakai `/imp.plan`.
- **Skenario dari DRAFT** — generate spec berdasarkan TC list di tabel DRAFT (yang user mungkin sudah edit manual). JANGAN regenerate skenario.
- **Status state machine** — DRAFT → IN PROGRESS (Langkah 3) → FINAL (Langkah 8a). Tidak ada shortcut.
- **Jangan** fake hasil test sukses kalau Playwright exit non-zero
- **Jangan** pakai `waitForTimeout` kecuali tidak ada sinyal lain
- Pakai role-based locator — hindari CSS selector rapuh
- Folder hasil di `./results/tests/` HARUS sama dengan nama file test tanpa `.spec.ts`
- **Screenshot eksplisit (page.screenshot)** HANYA untuk positive test case. Negative & edge case tidak.
- **Video selalu direkam** untuk semua test (config `video: "on"`). **1 video = 1 TC** — setiap TC dapat file `<TC-ID>.webm` sendiri.
- **Screenshot TIDAK di-upload ke S3.** Disimpan lokal di `results/tests/<test-name>/screenshots/` (tracked di git), di-embed di report pakai path relatif `./screenshots/<file>.png`.
- **Test ID** wajib pakai suffix `-P`, `-N`, atau `-E` di test name untuk identifikasi kategori.
- **Test data lifecycle** — pattern wajib **2 lapis** untuk semua spec yang punya Create TC:
  - **Lapis 1 — Unique data**: WAJIB pakai `uniqueEmail()` / `uniqueUsername()` / `uniqueId()` / `uniqueName()` dari `tests/support/helpers/run-id.ts` untuk data yang POST. Hindari literal hardcoded supaya run berulang tidak collide. Field NIK/NPWP/NIB/paspor/BPJS/SIMPONI WAJIB dari `identitas-id.ts` (aturan 8a).
  - **Lapis 2 — afterAll cleanup**: auto-generate `test.afterAll()` cleanup hook di akhir spec yang hapus data via UI (pakai `deleteByIdentifier()` helper). Detail decision di Langkah 4d-ter. Skip kalau aplikasi tidak punya fitur delete UI (flag `--no-cleanup` di `/imp.plan`).
  - **Detail lengkap**: skill `playwright-authoring` section "Test data lifecycle".
  - **Out of scope**: DB-reset infra (truncate, snapshot, restore) — tanggung jawab DBA. Kit cuma UI-based.
