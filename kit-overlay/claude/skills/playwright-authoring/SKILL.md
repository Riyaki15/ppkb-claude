---
name: playwright-authoring
description: Konvensi menulis test Playwright TypeScript — locator strategy, custom fixtures, Page Object Models, helper utilities, storageState per role, interception `page.route`, API langsung (`APIRequestContext`) untuk RBAC/IDOR/4xx, prinsip DRY/clean code. Pakai saat generate atau refactor test spec, fixture, atau page object di `tests/`.
---

# Playwright Authoring Conventions

Aturan & contoh untuk menulis test yang maintainable dan reusable.

## Locator strategy

**Selalu** prefer (urut prioritas):

1. `getByRole(role, { name })` — paling robust, accessible-first
2. `getByLabel(text)` — untuk form input
3. `getByText(text)` — untuk konten visible
4. `getByTestId(id)` — last resort kalau nothing above bekerja

**Jangan pakai** CSS selector rapuh (`.btn-primary > span:nth-child(2)`) atau XPath.

## Web-first assertions

`expect(locator).toBeVisible()` / `toHaveText()` / `toHaveURL()` auto-retry. **JANGAN** pakai `page.waitForTimeout()` kecuali benar-benar tidak ada sinyal lain.

```typescript
// ✅ Bagus
await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

// ❌ Buruk
await page.waitForTimeout(3000);
expect(await page.locator('h1').textContent()).toBe('Dashboard');
```

## Struktur test spec

- Letakkan di `tests/e2e/<NNNN>-<feature>.spec.ts` (NNNN = 4-digit zero-padded sequence)
- Pakai `test.describe()` untuk grouping
- Pakai `test.step()` untuk memberi label step yang muncul di HTML report
- Follow AAA pattern (Arrange — Act — Assert)
- Function kecil (≤ 30 baris), single responsibility
- Self-documenting names — comment hanya untuk WHY non-obvious

## Custom fixtures (DRY untuk setup berulang)

File: [tests/support/fixtures.ts](../../../tests/support/fixtures.ts)

```typescript
import { test as base, expect } from '@playwright/test';
import { credentials } from '../fixtures/credentials';

type AppFixtures = {
  loggedInPage: import('@playwright/test').Page;
};

export const test = base.extend<AppFixtures>({
  loggedInPage: async ({ page }, use) => {
    const user = credentials.super_admin;
    await page.goto('/');
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Password').fill(user.password);
    await page.getByRole('button', { name: 'Submit' }).click();
    await page.waitForURL(/dashboard/);
    await use(page);
  },
});

export { expect };
```

Spec yang butuh login → import dari `tests/support/fixtures.ts` (bukan dari `@playwright/test`):

```typescript
import { test, expect } from '../support/fixtures';

test('should update profile', async ({ loggedInPage }) => {
  await loggedInPage.getByRole('link', { name: 'Profile' }).click();
});
```

## Page Object Model

**Struktur folder POM** — ikut skill `playwright-pom-structure`:
- URL-mirror layout: `tests/support/pages/<segment>/<segment>/<Name>{List|Detail|CreateForm|EditForm}Page.ts` (atau `<Name>Modal.ts` untuk modal, atau `<Name>Page.ts` flat untuk static non-CRUD page seperti login/about/dashboard)
- Dynamic segment pakai `[paramName]`
- Suffix wajib eksplisit: `<Name>ListPage.ts`, `<Name>DetailPage.ts`, `<Name>CreateFormPage.ts`, `<Name>EditFormPage.ts`, `<Name>Modal.ts` — tidak ada `<Name>FormPage.ts` ambigu (Create vs Edit harus dibedakan).
- **No cross-page imports** — setiap file POM self-contained

Skill di sini fokus pada **isi class** (locator + action methods).

Contoh isi class (untuk URL `/login`, file `tests/support/pages/login/LoginPage.ts`):

```typescript
import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
  }

  async visit() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.visit();
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
```

## Helper utilities

File: `tests/support/helpers/utils.ts` — extract logic yang dipakai 2+ tempat.

```typescript
import type { Page } from '@playwright/test';

export const generateRandomEmail = (): string =>
  `test_${Date.now()}@example.com`;

export const waitForToast = async (page: Page, message: string | RegExp) => {
  const toast = page.locator('.toast-notification, [role="status"], [role="alert"]')
    .filter({ hasText: message });
  await toast.waitFor({ state: 'visible' });
};
```

## Test data

File: `tests/fixtures/credentials.ts` — single source of truth untuk login data per role.

```typescript
export const credentials = {
  super_admin: {
    email: 'admin@example.com',
    password: 'CHANGE_ME',
  },
  peserta: {
    email: 'user@example.com',
    password: 'CHANGE_ME',
  },
};
```

## Capture screenshot eksplisit

Untuk dokumentasi step-by-step (bukan hanya on-failure):

```typescript
await page.screenshot({ path: `./results/tests/${testName}/screenshots/step-01-landing.png`, fullPage: true });
```

Folder convention: `./results/tests/<test-filename-without-extension>/screenshots/` untuk functional test. Untuk audit, ganti `tests` ke kategori yang sesuai (`securities` / `a11ys` / `perfs`).

## TC helper exports (WAJIB untuk reuse di test suite)

Setiap test case (TC) di spec **wajib di-extract** ke **helper function exportable**, supaya bisa di-pakai ulang dari `/imp.suite.implement` (compose multi-test scenario) tanpa menjalankan ulang seluruh spec.

**Aturan inti**: TC helper **WAJIB hidup di file flow terpisah** (`tests/support/flows/<entity>.flows.ts`), **BUKAN inline di spec file**.

### Kenapa helper TIDAK boleh hidup di spec file

Spec file (`tests/e2e/*.spec.ts`) berisi `test()` block. Saat suite spec `import { runTCxxX } from '../e2e/foo.spec'`, Node eval seluruh module file → Playwright **auto-register semua `test()` block** di module itu. Akibat:

- Suite run di-flood test e2e ikut jalan paralel.
- `testDir: "./tests/suites"` config **TIDAK** save — itu cuma filter discovery, bukan filter test registration via import.
- Bonus issue: `test.describe.configure({ mode: "serial" })` di file-scope multiple spec → error `"serial" mode is already assigned`.

**Solusi**: pisahkan **pure function module** (flow file) dari **test registration module** (spec file).

```
LAYER:           Test           ← test() block di spec, cuma panggil flow
                   ↓
                 Flow           ← compose alur "create project" pakai POM
                   ↓
                 POM            ← atomic action di 1 halaman
                   ↓
                 Page UI        ← yang di-test
```

### Konvensi nama helper

- Helper untuk TC dengan ID `TC01-P` → `runTC01P`
- Helper untuk TC dengan ID `TC02-N` → `runTC02N`
- Helper untuk TC dengan ID `TC03-E` → `runTC03E`
- Format: `runTC<NN><Type>` di mana `<Type>` = `P` / `N` / `E` (suffix tanpa dash).

### Signature standar

```typescript
export async function runTC01P(args: {
  page: Page;
  ctx?: SuiteContext;
}): Promise<void | TC01PResult> {
  // body TC01P
}
```

- **`page`** wajib — Playwright Page instance.
- **`ctx`** opsional — `SuiteContext` (shared variable bag) saat di-panggil dari suite. Kalau dipanggil dari `test()` block standalone, undefined.
- **Return value**: `void` (default) atau **typed object** kalau TC produce data yang dibutuhkan TC lain (mis. `runSubmitIjasah` return `{ ptkId: string }`). Pakai interface eksplisit (`TC01PResult`) supaya suite TypeScript-aware.
- **Login flow JANGAN di-include** di helper — helper assume `page` sudah authenticated. Login adalah tanggung jawab caller (pakai fixture di `test()`, atau `loginAs()` helper di suite).

### Struktur dua file: flow + spec

**File 1 — Flow file** (`tests/support/flows/login.flows.ts`): pure module, **NO** `test()`, `describe`, atau `configure`.

```typescript
// tests/support/flows/login.flows.ts
//
// PURE MODULE — no test() registration. Aman di-import dari spec maupun suite.
import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import type { SuiteContext } from '../suite-context';

// === TC HELPERS ===

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await test.step('Visit /login', async () => {
    await page.goto('/login');
  });
  await test.step('Fill credentials', async () => {
    // Login = READ action — credential existing dari fixtures/credentials.ts.
    // Untuk POST action (register, create) WAJIB pakai uniqueEmail() dari
    // tests/support/helpers/run-id.ts — lihat section "Test data lifecycle".
    await page.getByLabel('Email').fill('user@example.com');
    await page.getByLabel('Password').fill('valid-password');
  });
  await test.step('Submit & verify dashboard', async () => {
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });
}

export async function runTC02N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin\' OR \'1\'=\'1');
  await page.getByLabel('Password').fill('anything');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page).toHaveURL(/\/login/);
}

// === CTX FACTORY (kalau spec/suite butuh state shared antar TC di file ini) ===

export function createCtx(): SuiteContext {
  return { createdEmails: [] };
}
```

**File 2 — Spec file** (`tests/e2e/0001-login-test.spec.ts`): thin wrapper, import dari flow.

```typescript
// tests/e2e/0001-login-test.spec.ts
import { test } from '../support/fixtures';
import { runTC01P, runTC02N, createCtx } from '../support/flows/login.flows';

const specCtx = createCtx();

test.describe('Positive — Login', () => {
  test.describe.configure({ mode: 'serial' });

  test('TC01-P Login dengan credentials valid', async ({ page }) => {
    await runTC01P({ page, ctx: specCtx });
  });
});

test.describe('Negative — Login', () => {
  test('TC02-N Login form rejects SQL injection', async ({ page }) => {
    await runTC02N({ page, ctx: specCtx });
  });
});
```

### Naming file flow

- 1 entity/halaman = 1 file flow: `<entity>.flows.ts`.
- Untuk spec yang cover 1 entity end-to-end (CRUD), 1 flow file: `project.flows.ts` (berisi semua `runTC<NN><Type>` untuk project CRUD).
- Kalau spec cover lebih dari 1 entity (jarang) — split jadi multiple flow file, atau pakai 1 flow file dengan nama compound (`order-checkout.flows.ts`).
- Suffix **`.flows.ts`** WAJIB — biar grep + validator gampang identify.

### Aturan ketat

1. **Helper TC HARUS di `tests/support/flows/*.flows.ts`** — JANGAN inline di spec file. Suite import dari flow file (pure module), bukan dari spec (trigger `test()` registration).
2. **Flow file = pure module** — tidak boleh ada `test()`, `test.describe()`, `test.describe.configure()`, `test.beforeAll`, `test.afterAll` di flow file. Cuma function, type, dan konstanta.
3. **Body `test()` di spec hanya manggil helper** — tidak ada logic actual di sana. Spec jadi thin wrapper.
4. **Helper export named** — wajib `export async function runTCxxX`. Bukan default export, bukan const arrow function (lebih stabil import-side).
5. **Helper boleh share state via `ctx`** — kalau TC produce data (mis. ID baru), tulis ke `ctx`:
   ```typescript
   export async function runSubmitIjasah(args: { page: Page; ctx?: SuiteContext }) {
     // ...
     const ptkId = await args.page.locator('[data-testid="ptk-id"]').textContent();
     if (args.ctx) args.ctx.ptkId = ptkId;
   }
   ```
   Dari standalone `test()` block, `ctx` undefined → write skip-ed (no-op). Dari suite, `ctx` di-pass dan berisi shared bag.
6. **Login flow di luar helper** — helper start dari **post-auth state** (page sudah login). Test block pakai fixture (`loggedInPage`), suite pakai `loginAs()` sebelum manggil helper.
7. **`test.describe.configure({ mode: 'serial' })` di dalam describe block** — bukan top-level file. Top-level configure di multiple spec yang di-import ke file yang sama akan error `"serial" mode is already assigned`. Sebenarnya dengan pattern flow file ini risiko itu hilang (spec tidak saling import), tapi tetap good practice supaya scope eksplisit.
8. **Naming ctx key konsisten** — kalau TC di flow A produce `projectId`, jangan rename jadi `currentProjectId` atau `projectWithMilestoneId` di flow B yang consume. Pakai **satu key** untuk satu konsep di seluruh flow file project. Suite tidak boleh harus jadi adapter broadcasting.
9. **Naming literal TC ID** — walau di TypeScript naming convention pakai camelCase, prefix `runTC` + 2 digit + suffix `P/N/E` di-pertahankan literal supaya mapping ke test-report.md jelas.

### Helper ctx-awareness pattern (PENTING untuk reuse di suite)

Helper TC punya 2 sisi interaksi dengan `ctx`:

| Direction | Kapan dipakai | Pattern |
|---|---|---|
| **WRITE** ke ctx (sudah dijelaskan di Aturan #5) | TC yang produce data (Create, Capture metric, Snapshot ID) | Setelah action sukses, push hasil ke `ctx.<key>` |
| **READ** dari ctx (BARU — wajib untuk TC navigation) | TC yang navigate ke entity tertentu (detail page, edit form, child resource) | Prefer `ctx.<key>`, fallback discover-from-UI |

Pattern **READ from ctx** wajib untuk helper yang reuse-able di suite, karena suite butuh deterministic dari ctx — bukan "first project" yang non-deterministic.

#### Read-from-ctx-or-fallback pattern

```typescript
// tests/support/flows/milestone.flows.ts
export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;

  // === Resolve target: prefer ctx, fallback pick-first ===
  let projectId: string;
  if (ctx?.projectId) {
    // Suite mode: ctx punya projectId dari step sebelumnya (mis. runTC02P project)
    await page.goto(`/project/${ctx.projectId as string}/`, { waitUntil: 'domcontentloaded' });
    projectId = ctx.projectId as string;
  } else {
    // Standalone mode: tidak ada ctx → discover dari UI
    const projectList = new ProjectListPage(page);
    await projectList.visit();
    projectId = await projectList.openFirstProject();
  }

  // === Rest of TC (sama untuk dua-mode) ===
  const detail = new ProjectDetailPage(page);
  await detail.openMilestonesTab();
  // ... create milestone, push to ctx, dll
}
```

**Mengapa pattern ini wajib**:
- **Standalone test**: deterministic dari "first project" cukup untuk verify functional flow (TC03-P sebagai unit test functional).
- **Suite**: butuh deterministic dari `ctx.projectId` supaya milestone masuk ke project yang **baru di-create** di step sebelumnya — bukan project random.

Tanpa pattern ini, downstream agent yang implement suite **terpaksa modify helper post-hoc** (tambah parameter, override navigation, dll) — anti-pattern yang merubah kontrak TC functional demi suite.

#### Anti-pattern

```typescript
// ❌ Hardcoded pick-first tanpa ctx hook
export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const projectList = new ProjectListPage(page);
  await projectList.visit();
  const projectId = await projectList.openFirstProject();  // ← non-deterministic untuk suite
  // ...
}

// ❌ Parameter eksplisit kedua (signature pollution)
export async function runTC03P(args: { page: Page; ctx?: SuiteContext; projectId?: string }) {
  // helper signature jadi rame — pakai ctx, jangan tambah arg
}

// ❌ Throw kalau ctx kosong (kill standalone mode)
export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  if (!args.ctx?.projectId) throw new Error('ctx.projectId required');  // ← break TC functional
  // ...
}
```

#### TC mana yang wajib ctx-aware

| TC type | Wajib? | Alasan |
|---|---|---|
| Navigate ke entity spesifik (detail/edit/child) | ✅ WAJIB | Suite butuh target tepat |
| Filter/search berdasarkan identifier | ✅ WAJIB | Suite butuh result tepat |
| Create entity baru | ❌ Tidak (tapi tetap WRITE ke ctx) | Create produce ID baru, bukan read |
| Read-only di halaman top-level (list semua, dashboard) | ❌ Tidak | Tidak ada konsep "target tertentu" |
| Standalone TC tanpa precondition entity (login, register) | ❌ Tidak | Self-contained dari awal |

### Decision matrix: di mana taruh function

| Kalau function dipanggil di... | Letakkan di... |
|---|---|
| Test block (`test(...)`) saja di 1 spec **DAN** tidak akan di-reuse | Inline di spec file (private function, no export) — boleh, tapi rare |
| Test block + suite (atau berpotensi di-reuse) | **WAJIB** di `tests/support/flows/<entity>.flows.ts` |
| Atomic UI action di 1 halaman | `tests/support/pages/` (POM) |
| Utility umum (login, cleanup, upload, run-id) | `tests/support/helpers/` |

**Default kit (auto-generate `/imp.implement`)**: semua TC helper masuk ke `flows/`. Tidak ada pengecualian untuk "TC sederhana" — konsistensi > optimisasi prematur.

### Migrasi test legacy (sebelum konvensi ini)

Kalau spec lama punya body inline di `test()` atau punya `export async function runTC*` di spec file:

1. **`/imp.implement`** akan refactor saat command jalan ulang (Langkah 4d-bis — eager extraction ke `flows/`).
2. Saat `/imp.suite.plan` deteksi spec yang punya helper inline atau belum ada di flow file → flag user untuk re-run `/imp.implement <test>`.
3. Manual migration: pindahkan semua `export async function runTC*` + ctx factory ke `tests/support/flows/<entity>.flows.ts`, hapus dari spec, import dari flow di spec.

Aturan praktis:

- **2 pemakaian** → biarkan inline, masih OK
- **3+ pemakaian** atau **logic > 5 baris** → extract ke fixture / POM / helper
- **Login flow** → SELALU pakai fixture, jangan duplikasi per spec
- **Common assertions** (toast verification, table row check) → helper

## Test data lifecycle

Test yang POST data ke aplikasi (create user, create product, register, dll) tinggalkan **state residual** di staging. Kit handle ini dengan **2 pattern wajib** + 1 alternative.

### Pattern WAJIB: unique data + afterAll cleanup

Setiap spec yang punya TC bertipe **Create / Register / Upload** WAJIB pakai dua hal ini bersamaan:

1. **Unique data** saat create — pakai helper `uniqueEmail()`, `uniqueUsername()`, `uniqueId()`, `uniqueName()` dari `tests/support/helpers/run-id.ts` (lazy-create, lihat skill `data-factory-patterns` section "Unique Data Convention").
2. **`test.afterAll()` cleanup hook** di akhir spec — hapus data yang di-create via UI delete fitur aplikasi.

Pattern lengkap — **2 file**: flow file (pure) + spec file (thin wrapper).

```typescript
// === FILE 1: tests/support/flows/product.flows.ts (pure module) ===
import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { uniqueId, uniqueName } from '../helpers/run-id';
import type { SuiteContext } from '../suite-context';

export function createCtx(): SuiteContext {
  return { createdProductSkus: [] };
}

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const sku = uniqueId('PROD');
  const name = uniqueName('Widget');

  await args.page.goto('/products/create');
  await args.page.getByLabel('SKU').fill(sku);
  await args.page.getByLabel('Nama Produk').fill(name);
  await args.page.getByRole('button', { name: 'Simpan' }).click();
  await expect(args.page).toHaveURL(/\/products$/);

  // WAJIB track ID/identifier ke ctx — afterAll consume untuk cleanup
  if (args.ctx) {
    ((args.ctx.createdProductSkus as string[]) ||= []).push(sku);
  }
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  // Consume SKU dari TC01 (chain pattern)
  const sku = (args.ctx?.createdProductSkus as string[])?.at(-1);
  if (!sku) throw new Error('TC02 butuh SKU dari TC01_Create');

  await args.page.goto('/products');
  await args.page.getByPlaceholder('Cari').fill(sku);
  await expect(args.page.getByRole('row').filter({ hasText: sku })).toBeVisible();
}
```

```typescript
// === FILE 2: tests/e2e/0005-product-crud-test.spec.ts (thin wrapper) ===
import { test } from '../support/fixtures';
import { deleteByIdentifier } from '../support/helpers/cleanup';
import { runTC01P, runTC02P, createCtx } from '../support/flows/product.flows';

const specCtx = createCtx();

test.describe('Positive — Product CRUD', () => {
  test.describe.configure({ mode: 'serial' });

  test('TC01-P Create product', async ({ page }) => {
    await runTC01P({ page, ctx: specCtx });
  });

  test('TC02-P Search product', async ({ page }) => {
    await runTC02P({ page, ctx: specCtx });
  });
});

// === AFTERALL CLEANUP (di spec, bukan di flow — pakai ctx dari spec) ===
test.afterAll(async ({ browser }) => {
  const skus = (specCtx.createdProductSkus as string[]) || [];
  if (skus.length === 0) return;

  // Best-effort cleanup — jangan fail spec kalau cleanup gagal
  await deleteByIdentifier(browser, {
    role: 'super_admin',
    listUrl: '/products',
    identifiers: skus,
    searchPlaceholder: 'Cari',
    deleteButtonName: /hapus/i,
    confirmButtonName: /konfirmasi/i,
  });
});
```

**Catatan**: `test.afterAll()` tetap di **spec file**, bukan di flow file. Flow file = pure module, tidak boleh ada `test.afterAll`. Suite spec yang re-use flow ini juga punya `test.afterAll`-nya sendiri yang consume ctx-nya sendiri — lihat skill `suite-authoring` Aturan #9.

**Helper `deleteByIdentifier()`** — generic delete pattern di `tests/support/helpers/cleanup.ts` (lazy-create). Cek skill `playwright-bootstrap` section 6c untuk template kontennya.

### Kapan SKIP afterAll cleanup?

Skip cleanup hook **kalau salah satu** berikut:

1. **Aplikasi tidak punya fitur delete di UI** untuk entity yang di-test → cleanup tidak mungkin via UI. User explicitly bilang ke `/imp.plan`: `--no-cleanup` atau "aplikasi tidak ada fitur delete". Agent generate spec dengan comment:
   ```typescript
   // CLEANUP SKIPPED: aplikasi tidak punya fitur delete di UI untuk fitur ini.
   // Data residual akan accumulate di staging — DB-reset adalah tanggung jawab DBA.
   ```
2. **Spec cuma READ** (login, view list, search) — tidak ada Create → tidak butuh cleanup.
3. **Spec sudah include TC Delete sebagai bagian flow** (mis. TC05 hapus product yang dibuat TC01) → afterAll redundant. Tapi tetap recommended sebagai **safety net** (kalau TC05 fail di tengah).

### Alternative pattern (opsional, hanya kalau pattern default tidak cocok)

Pattern default di atas cover 90% kasus. Untuk edge case:

#### Alt A — Batch cleanup script terpisah

Kalau staging **shared multi-tester** dan delete via UI per-spec terlalu lambat, bikin spec maintenance terpisah di `tests/maintenance/cleanup-qa-data.spec.ts` yang scan semua data dengan prefix `qa-` lalu hapus batch. Run scheduled (cron) atau manual.

```typescript
// tests/maintenance/cleanup-qa-data.spec.ts
import { test } from '@playwright/test';
import { loginAs } from '../support/helpers/auth';

test('Batch cleanup semua QA test data', async ({ browser }) => {
  const adminPage = await loginAs(browser, 'super_admin');
  try {
    await adminPage.goto('/admin/users');
    await adminPage.getByPlaceholder('Cari').fill('qa-');
    // Loop hapus semua row yang match prefix
    while (await adminPage.getByRole('row').filter({ hasText: /^qa-/ }).first().isVisible()) {
      await adminPage.getByRole('button', { name: /hapus/i }).first().click();
      await adminPage.getByRole('button', { name: /konfirmasi/i }).click();
      await adminPage.waitForLoadState('networkidle');
    }
  } finally {
    await adminPage.context().close();
  }
});
```

Run kapan saja: `pnpm exec playwright test tests/maintenance/`.

**Cocok**: staging shared, ratusan TC, cleanup per-spec slow down CI signifikan.

#### Alt B — Self-cleanup via user-facing UI

Kalau yang di-test adalah **akun user sendiri** (registrasi → login → delete akun), pakai test yang reverse-action lewat menu setting user:

```typescript
test.afterAll(async ({ browser }) => {
  const emails = (specCtx.createdEmails as string[]) || [];
  for (const email of emails) {
    const userPage = await loginAsByEmail(browser, email);  // login pakai akun yang baru dibuat
    try {
      await userPage.goto('/settings/account');
      await userPage.getByRole('button', { name: /hapus akun/i }).click();
      await userPage.getByRole('button', { name: /konfirmasi/i }).click();
    } finally {
      await userPage.context().close();
    }
  }
});
```

**Cocok**: aplikasi dengan user self-service (delete akun, cancel order).

### Decision tree

| Aplikasi punya... | Pakai pattern |
|---|---|
| Fitur delete di UI (list/detail page) | **Pattern default** (afterAll + `deleteByIdentifier`) |
| Cuma user self-service (delete akun lewat setting) | Alt B (self-cleanup) |
| Staging shared multi-tester, ratusan TC | Pattern default + Alt A (scheduled batch) |
| Tidak ada fitur delete UI sama sekali | SKIP cleanup, dokumentasi ke DBA untuk DB reset |

**Default kit (auto-generate oleh agent)**: pattern default. Agent akan tanya user di `/imp.plan` kalau ambigu ("aplikasi punya fitur delete di UI untuk fitur ini?").

## Auth per role, interception & API langsung

Tiga pola untuk TC yang tidak cukup diuji lewat klik UI: login multi-role, manipulasi request, dan uji RBAC/kontrak langsung ke endpoint. Helper-nya **lazy-create** oleh `/imp.implement` saat ada TC yang membutuhkan.

| Kebutuhan TC (kolom Langkah/Expected di test-report) | Pola |
|---|---|
| Precondition "login sebagai <role>", banyak spec memakai role yang sama | **A. `storageState` per role** |
| Satu TC melibatkan 2+ role (PK submit → Verifikator proses) | **A.** fixture `asRole` |
| "Intercept request submit, ganti `<field>`…", bypass validasi client | **B. `page.route`** |
| Simulasi server error / timeout / jaringan putus | **B.** `route.fulfill` / `route.abort` (tipe E) |
| "Kirim request langsung (API)…", expected 401/403/404/409/422/429, IDOR | **C. `APIRequestContext`** |

### A. `storageState` per role

Login lewat UI cukup **sekali per role per run** di setup project, lalu sesi (cookie dan localStorage) di-snapshot ke file. Spec cukup memuat file tersebut, sehingga tidak perlu login ulang di setiap test.

**Nama role** di `tests/fixtures/credentials.ts` dipakai sebagai key tunggal (snake_case). Untuk TKA Online: `pemberi_kerja_oss`, `pemberi_kerja_non_oss`, `verifikator_akun`, `validator`, `petugas_ekspos`, `direktur`, `disnaker`, `super_admin`. Akun harus akun sintetis staging, bukan akun milik orang sungguhan.

```typescript
// tests/support/helpers/auth-state.ts
import path from 'path';
import { credentials } from '../../fixtures/credentials';

export type Role = keyof typeof credentials;

export const AUTH_DIR = 'playwright/.auth';
export const authFile = (role: Role): string => path.join(AUTH_DIR, `${role}.json`);

/** Role yang di-login-kan setup project. Tambah di sini, bukan di spec. */
export const AUTH_ROLES = Object.keys(credentials) as Role[];

/** Untuk TC anonim (registrasi, login, lupa password). */
export const ANONYMOUS = { cookies: [], origins: [] };
```

```typescript
// tests/setup/auth.setup.ts
import { test as setup, expect } from '@playwright/test';
import { credentials } from '../fixtures/credentials';
import { AUTH_ROLES, authFile } from '../support/helpers/auth-state';

for (const role of AUTH_ROLES) {
  setup(`login ${role}`, async ({ page }) => {
    const cred = credentials[role];
    await page.goto('/login');
    await page.getByLabel(/email|username/i).fill(cred.email);
    await page.getByLabel(/password|kata sandi/i).fill(cred.password);
    await page.getByRole('button', { name: /masuk|login/i }).click();
    await expect(page).not.toHaveURL(/\/login/);
    await page.context().storageState({ path: authFile(role) });
  });
}
```

```typescript
// playwright.config.ts — tambahan di `projects`
projects: [
  { name: 'setup', testDir: './tests/setup', testMatch: /.*\.setup\.ts/ },
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
    dependencies: ['setup'],
    // SENGAJA tanpa storageState default — tiap spec pilih role eksplisit
  },
],
```

`.gitignore` **wajib** memuat `playwright/.auth/`, karena file tersebut berisi session token yang masih aktif.

**Pemakaian satu role per describe:**

```typescript
// tests/e2e/0003-verifikasi-akun-pemberi-kerja-oss-test.spec.ts
import { test } from '../support/fixtures';
import { authFile, ANONYMOUS } from '../support/helpers/auth-state';

test.describe('Positive — Verifikasi akun', () => {
  test.use({ storageState: authFile('verifikator_akun') });
  test('TC01-P Verifikator menyetujui akun', async ({ page }) => { /* runTC01P */ });
});

test.describe('Negative — Akses tanpa login', () => {
  test.use({ storageState: ANONYMOUS });
  test('TC10-N Halaman verifikasi redirect ke login', async ({ page }) => { /* runTC10N */ });
});
```

**Multi-role dalam satu TC**: tambahkan fixture `asRole` di `tests/support/fixtures.ts`. Setiap role mendapat BrowserContext terpisah, dan semua context ditutup otomatis setelah test selesai.

```typescript
// tests/support/fixtures.ts (tambahan)
import type { BrowserContext, Page } from '@playwright/test';
import { authFile, type Role } from './helpers/auth-state';

type AppFixtures = {
  asRole: (role: Role) => Promise<Page>;
};

export const test = base.extend<AppFixtures>({
  asRole: async ({ browser }, use) => {
    const opened: BrowserContext[] = [];
    await use(async (role) => {
      const ctx = await browser.newContext({ storageState: authFile(role) });
      opened.push(ctx);
      return ctx.newPage();
    });
    await Promise.all(opened.map((ctx) => ctx.close()));
  },
});

// Spec:
test('TC05-P Perbaikan data → PK melihat catatan', async ({ asRole }) => {
  const verifikator = await asRole('verifikator_akun');
  const pk = await asRole('pemberi_kerja_oss');
  // runTC05P({ page: verifikator, ... }) lalu assert di `pk`
});
```

Helper `loginAs()` (skill `suite-authoring`) boleh di-refactor menjadi `browser.newContext({ storageState: authFile(role) })`. Signature-nya tetap sama, jadi suite yang sudah ada tidak perlu diubah.

**Aturan:**

1. **TC yang mengubah sesi tidak boleh memakai state bersama.** Ini berlaku untuk TC logout, ganti password, nonaktifkan akun, dan "login sekali di device lain". TC seperti ini harus login segar (UI) dengan akun khusus, karena kalau server meng-invalidate sesi, semua spec lain yang memakai file role yang sama ikut gagal.
2. **TC login/registrasi** memakai `ANONYMOUS` dan tetap melewati UI login. Yang diuji justru form-nya.
3. **Akun yang statusnya diubah test** (misalnya PK yang di-approve atau dikembalikan untuk perbaikan) tidak boleh berupa akun di `AUTH_ROLES`. Buat akun baru lewat `uniqueEmail()`; lihat "Test data lifecycle".
4. **SSO SIAPkerja / OTP / captcha**: setup project tidak boleh mem-bypass. Kalau login membutuhkan OTP atau captcha, tandai TC terkait `BLOCKED` dengan alasan, lalu minta toggle staging ke tim dev. Jangan mengotomasi pembacaan OTP dari inbox orang sungguhan.
5. **Target prototipe** (mock di localStorage `tka:mock-store`, lihat dokumen acuan peran `prototipe` §8 — `node scripts/lib/kit-config.js --doc prototipe`): `storageState` ikut men-snapshot localStorage, termasuk data mock. Pastikan dulu key sesi dan key data terpisah sebelum me-reset data (`page.addInitScript`), supaya reset data tidak ikut menghapus sesi.

### B. Interception — `page.route`

Gunakan untuk **membuktikan validasi server**: request yang dikirim dari UI diubah setelah validasi client lolos, lalu server harus menolak. Jangan gunakan interception untuk me-mock jawaban sukses pada TC Positive, karena dengan begitu TC tidak menguji apa pun.

```typescript
// tests/support/helpers/network.ts
import type { Page, Response } from '@playwright/test';

type Json = Record<string, unknown>;

/** Ubah body JSON request berikutnya yang match `url` (sekali saja). */
export async function tamperJsonBody(
  page: Page,
  url: string | RegExp,
  patch: (body: Json) => Json,
  method = 'POST',
): Promise<void> {
  await page.route(
    url,
    async (route) => {
      const req = route.request();
      if (req.method() !== method) return route.fallback();
      const body = (req.postDataJSON() ?? {}) as Json;
      await route.continue({ postData: JSON.stringify(patch(body)) });
    },
    { times: 1 },
  );
}

/** Daftarkan SEBELUM aksi yang memicu request. */
export const waitForApi = (page: Page, url: string | RegExp, method = 'POST'): Promise<Response> =>
  page.waitForResponse(
    (res) =>
      res.request().method() === method &&
      (typeof url === 'string' ? res.url().includes(url) : url.test(res.url())),
  );
```

```typescript
// tests/support/flows/registrasi-pk.flows.ts
export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  // ... isi form valid (UI) ...
  await test.step('Intercept submit, ganti status menjadi "aktif"', async () => {
    await tamperJsonBody(page, '/api/registrasi', (body) => ({ ...body, status: 'aktif' }));
  });
  await test.step('Submit & server menolak', async () => {
    const response = waitForApi(page, '/api/registrasi');
    await page.getByRole('button', { name: 'Kirim' }).click();
    const res = await response;
    expect(res.status()).toBe(422);
    await expect(page.getByRole('alert')).toBeVisible();
  });
}
```

**Simulasi kegagalan (TC tipe E):**

```typescript
await page.route('**/api/wilayah/**', (route) =>
  route.fulfill({ status: 503, json: { message: 'Service Unavailable' } }));
await page.route('**/api/upload/**', (route) => route.abort('timedout'));
```

**Aturan:**

1. **Endpoint diambil dari DevTools/Network atau kontrak API**, jangan ditebak. Kalau belum diketahui, tulis `// TODO endpoint: konfirmasi ke dev` dan tandai TC `BLOCKED`. Pattern yang salah tidak pernah match: TC akan "lulus" karena validasi client, padahal yang diuji tidak pernah sampai ke server.
2. **Pastikan route benar-benar terpakai.** Assert response-nya (`waitForApi`). Kalau request tidak lewat, test harus gagal karena timeout, bukan lulus diam-diam.
3. **Status persis jika kontrak sudah ada** (`toBe(422)`). Kalau belum ada, gunakan range 4xx disertai catatan di test-report; jangan menerima 5xx sebagai "ditolak", karena 500 adalah bug.
4. **Cek efek samping**: setelah ditolak, pastikan record tidak tercipta (cari via UI list, atau pakai pola C).
5. **`multipart/form-data`** (form dengan upload): `postDataJSON()` tidak berlaku. Uji field lewat pola C dengan `multipart:`, jangan mem-parsing boundary secara manual.
6. Route ber-scope per `page`/context dan hilang saat test selesai. Untuk mencabut lebih awal, gunakan `{ times: 1 }` atau `page.unroute(url)`.

### C. API langsung — `APIRequestContext`

Gunakan untuk TC RBAC, IDOR, duplikasi (409), validasi (422), dan rate limit (429) yang tidak bisa dipicu dari UI, karena tombolnya disembunyikan untuk role tersebut. Menyembunyikan tombol bukan otorisasi; server tetap harus menolak.

```typescript
// tests/support/helpers/api.ts
import { request, type APIRequestContext } from '@playwright/test';
import { authFile, ANONYMOUS, type Role } from './auth-state';

/** Context API sebagai role tertentu (null = anonim). WAJIB dispose() di caller. */
export async function apiAs(baseURL: string, role: Role | null): Promise<APIRequestContext> {
  return request.newContext({
    baseURL,
    storageState: role ? authFile(role) : ANONYMOUS,
    ignoreHTTPSErrors: true,
  });
}

// Default APIRequestContext MENGIKUTI redirect: request anonim yang di-302 ke /login
// akan terbaca 200 (halaman login). Untuk TC akses, kirim per-request:
//   await api.get('/api/...', { maxRedirects: 0 })  → status 302 + header location
```

```typescript
// tests/support/flows/verifikasi-akun.flows.ts
export async function runTC21N(args: { page: Page; ctx?: SuiteContext }) {
  // `page` = login sebagai pemberi_kerja_oss → page.request ikut membawa cookie sesinya
  const akunId = args.ctx?.akunId as string;
  const res = await args.page.request.post(`/api/verifikasi-akun/${akunId}/setujui`, {
    data: { catatan: 'qa-rbac' },
  });
  expect(res.status()).toBe(403);
  // Pastikan 403 berasal dari RBAC, bukan CSRF/sesi kedaluwarsa (false pass)
  expect(await res.text()).not.toMatch(/csrf/i);
}
```

| Skenario | Request | Expected |
|---|---|---|
| Tanpa login | `apiAs(baseURL, null)` + `maxRedirects: 0` | 401, atau 302 ke `/login`; bukan 200 |
| Role salah (RBAC) | `page.request` role A ke endpoint role B | 403 |
| IDOR | PK A meminta resource milik PK B (`ctx`) | 403 / 404, data B tidak bocor di body |
| Duplikat | kirim payload yang sama 2× | 409 / 422 dengan pesan, record tetap 1 |
| Rate limit | N request beruntun (serial) | 429 setelah ambang, ada `Retry-After` |

**Aturan:**

1. **`page.request`** dipakai saat sesi sudah ada di page (cookie sama). **`apiAs()`** dipakai saat TC butuh role lain atau anonim. Context dari `apiAs()` **wajib** `await api.dispose()` di `finally`.
2. **CSRF**: kalau backend memakai CSRF token (umum di Django/Laravel), ambil token dari cookie atau meta tag lalu kirim di header. Tanpa langkah ini semua request 403, sehingga TC RBAC lulus tanpa menguji apa pun. Selalu sertakan satu TC kontrol: role yang **berhak** memanggil endpoint yang sama harus mendapat 2xx.
3. **Assert body, bukan hanya status.** Body tidak boleh membocorkan stack trace, query SQL, atau data role lain.
4. **Rate limit / brute force** hanya dijalankan di staging, `mode: 'serial'`, dengan akun khusus TC itu. TC ini dapat mengunci akun bersama dan mengganggu tester lain. Jangan pernah menjalankannya ke production.
5. **Payload** memakai data sintetis (`run-id`/`data-factory-patterns`). NIK/NPWP/paspor asli dilarang (UU 27/2022).
6. API langsung **melengkapi** TC UI, bukan menggantikannya. TC Positive tetap lewat UI, karena yang diuji adalah alur pengguna.

## Anti-pattern yang harus dihindari

| ❌ Jangan | ✅ Lakukan |
|---|---|
| Duplikasi flow login di tiap spec | Fixture `loggedInPage` |
| `page.locator('.css-x7k')` | `page.getByRole('button', { name: 'Save' })` |
| `await page.waitForTimeout(3000)` | `await expect(locator).toBeVisible()` |
| Assertion sync `expect(await text).toBe(...)` | `await expect(locator).toHaveText(...)` |
| Nama test `'test1'`, `'works'` | `'should login dengan kredensial valid'` |
| Comment menjelaskan WHAT | Comment hanya untuk WHY non-obvious |
| Body test inline tanpa helper export | Extract body ke `runTCxxX` di `tests/support/flows/<entity>.flows.ts` (lihat section "TC helper exports") |
| `export async function runTC*` di dalam spec file (`tests/e2e/*.spec.ts`) | Pindahkan ke `tests/support/flows/<entity>.flows.ts` — spec cuma thin wrapper. Helper di spec file = trigger `test()` registration saat di-import dari suite |
| Suite spec `import` dari `tests/e2e/*.spec` | Suite import dari `tests/support/flows/*.flows.ts` — spec = test registration, flow = pure module |
| `test.describe.configure({ mode: 'serial' })` di top-level file | Di dalam `test.describe(...)` block — supaya scope eksplisit + tidak conflict saat multiple module di-eval di session yang sama |
| Login di-hard-code di helper | Helper assume page sudah authenticated; login dari fixture/`loginAs()` di caller |
| Email POST register pakai literal `'user@example.com'` hardcoded | Pakai `uniqueEmail()` dari `tests/support/helpers/run-id.ts` — supaya run berulang tidak collide |
| Hapus data test pakai DB direct access atau API custom | Pilih Strategi 2/3/4 (UI-based) — kit tidak handle infra |
| Cleanup helper pakai CSS attribute selector dengan user text `[data-name="${id}"]` | Pakai `getByRole("row").filter({ hasText: id })` — escape-safe untuk SQL injection / XSS / unicode payload |
| Cleanup helper silent catch (`} catch {}`) | Pakai `} catch (err) { console.warn(...) }` — user butuh feedback kalau cleanup gagal |
| Login UI di `beforeEach` setiap spec untuk role yang sama | `test.use({ storageState: authFile(role) })` dari setup project (section "Auth per role") |
| TC logout/ganti password memakai `authFile(role)` bersama | Login segar dengan akun khusus — invalidasi sesi merusak spec lain |
| `storageState` default di project `chromium` | Pilih per describe; TC registrasi/login pakai `ANONYMOUS` |
| `page.route` dengan endpoint tebakan, tanpa assert response | Endpoint dari DevTools/kontrak + `waitForApi()` — route yang tidak match harus bikin test gagal |
| `route.fulfill` jawaban sukses di TC Positive | Mock hanya untuk TC E (server error/timeout); Positive lewat backend sungguhan |
| TC RBAC lulus karena 403 dari CSRF / redirect login terbaca 200 | Token CSRF di header, `maxRedirects: 0`, plus TC kontrol role berhak = 2xx |
| Commit `playwright/.auth/*.json` | Gitignore `playwright/.auth/` — isinya session token aktif |
