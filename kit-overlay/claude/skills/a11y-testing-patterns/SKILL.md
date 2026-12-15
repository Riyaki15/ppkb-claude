---
name: a11y-testing-patterns
description: Pattern testing accessibility (WCAG 2.2 AA) untuk aplikasi web pakai @axe-core/playwright. Pakai saat menjalankan `/imp.a11y` untuk generate test spec a11y-focused. Berisi cara integrate axe scanner, mapping violation ke WCAG criterion, dan severity scoring.
---

# Accessibility Testing Patterns — WCAG 2.2 AA

Skill ini berisi pattern untuk testing accessibility aplikasi web pakai **axe-core** (de-facto standard). Default level: **WCAG 2.2 Level AA** (W3C Recommendation sejak Oktober 2023; konformitas WCAG 2.2 AA juga memenuhi WCAG 2.1 AA, yang menjadi acuan EN 301 549 dan relevan untuk UU No. 8/2016 tentang Penyandang Disabilitas).

## Dependency

`@axe-core/playwright` — axe-core wrapper untuk Playwright. Add ke `package.json` saat `/imp.a11y` pertama kali jalan kalau belum ada:

```bash
pnpm add -D @axe-core/playwright
```

## WCAG Level Hierarchy

| Level | Conformance | Wajib untuk |
|-------|-------------|-------------|
| **A** | Minimum (foundation) | Most regulations entry-level |
| **AA** | **Default kit** | Government, education, healthcare, e-commerce |
| **AAA** | Highest (often impractical) | Specialized (mis. medical literature) |

Default `/imp.a11y` pakai AA. Override via flag `--wcag-level=AAA` kalau user butuh.

## Pattern Test Spec

Generate test spec dengan struktur:

```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { credentials } from '../fixtures/credentials';

test.describe('Accessibility Audit — {fitur} (WCAG 2.2 AA)', () => {

  test('A11Y01 Halaman login WCAG 2.2 AA compliance', async ({ page }) => {
    await page.goto('/login');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    // Capture screenshot violation untuk evidence
    await page.screenshot({
      path: `./results/a11ys/<test-name>/screenshots/a11y-01-login-page.png`,
      fullPage: true
    });

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('A11Y02 Halaman dashboard WCAG 2.2 AA compliance', async ({ page }) => {
    // Login dulu kalau halaman butuh auth
    await page.goto('/login');
    await page.getByLabel('Email').fill(credentials.super_admin.email);
    await page.getByLabel('Password').fill(credentials.super_admin.password);
    await page.getByRole('button', { name: /masuk|login/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });

  // Per halaman dalam scope, generate 1 test
});
```

## Aturan Scanning

### Tags untuk WCAG Level

- `wcag2a` — WCAG 2.0 Level A
- `wcag2aa` — WCAG 2.0 Level AA
- `wcag21a` — WCAG 2.1 Level A
- `wcag21aa` — WCAG 2.1 Level AA
- `wcag22aa` — WCAG 2.2 Level AA (**default kit**, wajib disertakan). Di axe-core 4.13 tag ini hanya berisi rule `target-size` (2.5.8). Tidak ada tag `wcag22a` — jangan dipakai.
- `wcag2aaa` — WCAG 2.0 Level AAA (kalau user opt-in)
- `wcag21aaa` — WCAG 2.1 Level AAA (kalau user opt-in)
- `best-practice` — opinionated best practice (non-WCAG)

### Disable Specific Rules (kalau perlu)

Kalau ada false positive yang user accept, disable rule spesifik:

```typescript
const results = await new AxeBuilder({ page })
  .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
  .disableRules(['color-contrast'])  // disable color contrast check (mis. brand color tidak bisa diubah)
  .analyze();
```

**Aturan**: setiap disabled rule WAJIB di-document di `a11y-report.md` section "Disabled Rules" dengan justification.

### Include/Exclude Spesifik Element

```typescript
const results = await new AxeBuilder({ page })
  .include('main')          // hanya scan <main>, skip header/footer
  .exclude('.third-party-widget')  // skip widget eksternal
  .analyze();
```

## Severity Mapping (axe → kit)

axe-core punya 4 impact level. Mapping ke severity kit:

| Axe Impact | Kit Severity | Kriteria |
|------------|--------------|----------|
| `critical` | **Critical** | Block pengguna disabilitas total — content tidak accessible (mis. button tanpa text, image tanpa alt) |
| `serious` | **High** | Significant impact — workaround possible tapi sulit (mis. low color contrast, missing form label) |
| `moderate` | **Medium** | Mild impact — usability issue (mis. heading order tidak logical) |
| `minor` | **Low** | Best practice (mis. landmark missing, tabindex non-zero) |

## Manual Check yang Tidak Ter-cover Axe

Axe cuma cover ~57% WCAG criteria yang automated-testable. Sisanya butuh **manual review** — sebut di report sebagai recommendation:

- **Keyboard-only navigation** — coba Tab, Shift+Tab, Enter, Escape
- **Screen reader** — test dengan NVDA (Windows), JAWS, VoiceOver (macOS), TalkBack (Android)
- **Cognitive load** — apakah text mudah dipahami? Form error message helpful?
- **Time-based content** — auto-refresh, session timeout, animation (kalau ada `prefers-reduced-motion`)
- **Focus management** — modal dialog focus trap, return focus setelah close

Kit menjalankan **automated check** (axe-core) + **cek berbantuan script** untuk sebagian kriteria WCAG 2.2 (section di bawah). Sisanya manual — sebut sebagai out-of-scope di report dengan rekomendasi tools.

## Kriteria baru WCAG 2.2

WCAG 2.2 menambah 9 success criterion dan **menghapus 4.1.1 Parsing**. Untuk target AA, 6 kriteria baru wajib — dan **axe hanya mengecek satu** (2.5.8). Report yang hanya "lolos axe" **tidak boleh** ditulis "lolos WCAG 2.2 AA".

| SC | Level | Cek otomatis axe? | Cara uji di kit | Titik rawan TKA Online |
|---|---|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | ❌ | Script `findObscuredFocus()` — Tab berurutan, cek elemen fokus tidak tertutup **penuh** | Sticky header/sidebar portal, toast, banner pengumuman |
| 2.4.12 Focus Not Obscured (Enhanced) | AAA | ❌ | Hanya bila `--wcag-level=AAA` (tidak tertutup sebagian pun) | — |
| 2.4.13 Focus Appearance | AAA | ❌ | Hanya bila AAA | — |
| 2.5.7 Dragging Movements | AA | ❌ | Manual: setiap drag punya alternatif satu klik | Unggah dokumen drag-drop (wajib ada tombol "Pilih file"), urut ulang lampiran |
| 2.5.8 Target Size (Minimum) | AA | ✅ `target-size` | Tag `wcag22aa` | Ikon aksi di tabel (lihat/ubah/hapus), pagination, tombol tutup modal |
| 3.2.6 Consistent Help | A | ❌ | Script `helpOrder()` — bandingkan urutan link bantuan antar halaman | Link Hotline/Bantuan/Panduan di header/footer portal PK vs back-office |
| 3.3.7 Redundant Entry | A | ❌ | Per alur (scripted/manual): data langkah sebelumnya terisi otomatis atau bisa dipilih | Form RPTKA 4 tab, wizard Surat Keterangan (0111–0117), Perpanjangan, Perbaikan setelah dikembalikan |
| 3.3.8 Accessible Authentication (Minimum) | AA | ❌ | Script `passwordAllowsPaste()` + manual: tidak ada tes kognitif tanpa alternatif | Login SSO SIAPKerja (milik sistem lain — temuan dilaporkan ke pemiliknya), captcha |
| 3.3.9 Accessible Authentication (Enhanced) | AAA | ❌ | Hanya bila AAA | — |

Helper (lazy-create `tests/support/helpers/a11y-wcag22.ts` saat `/imp.a11y` pertama kali butuh):

```typescript
// tests/support/helpers/a11y-wcag22.ts
//
// Cek berbantuan script untuk kriteria WCAG 2.2 yang tidak dicakup axe-core.
// Hasilnya bukti pendukung, bukan pengganti review manual.
import type { Locator, Page } from '@playwright/test';

/** 2.4.11 — label elemen yang saat fokus tertutup PENUH oleh elemen lain. */
export async function findObscuredFocus(page: Page, maxTabs = 60): Promise<string[]> {
  const obscured = new Set<string>();
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    const result = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const points = [
        [r.left + 1, r.top + 1], [r.right - 1, r.top + 1],
        [r.left + 1, r.bottom - 1], [r.right - 1, r.bottom - 1],
        [r.left + r.width / 2, r.top + r.height / 2],
      ];
      // Lolos kalau minimal satu titik elemen fokus benar-benar terlihat (bukan elemen lain di atasnya)
      const visible = points.some(([x, y]) => {
        const hit = document.elementFromPoint(x, y);
        return !!hit && (hit === el || el.contains(hit));
      });
      const fieldLabel = (el as HTMLInputElement).labels?.[0]?.textContent?.trim();
      const label = el.getAttribute('aria-label') || fieldLabel || el.textContent?.trim().slice(0, 40) || el.tagName;
      return { visible, label };
    });
    if (!result) break;
    if (!result.visible) obscured.add(result.label);
  }
  return [...obscured];
}

/** 3.2.6 — urutan teks mekanisme bantuan di halaman ini (bandingkan antar halaman). */
export async function helpOrder(page: Page, pattern = /bantuan|hotline|kontak|faq|panduan|help/i): Promise<string[]> {
  return page.getByRole('link').or(page.getByRole('button')).filter({ hasText: pattern }).allInnerTexts();
}

/** 3.3.8 — field password tidak memblokir paste dan tidak mematikan password manager. */
export async function passwordAllowsPaste(field: Locator) {
  await field.focus();
  const pasteBlocked = await field.evaluate((el) => {
    const ev = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: new DataTransfer() });
    el.dispatchEvent(ev);
    return ev.defaultPrevented;
  });
  return { pasteBlocked, autocompleteOff: (await field.getAttribute('autocomplete')) === 'off' };
}
```

Pemakaian di spec a11y (ID tetap `A11Y<NN>`, satu test per kriteria per halaman/alur):

```typescript
test('A11Y07 2.4.11 Focus tidak tertutup sticky header — /dashboard', async ({ page }) => {
  await page.goto('/dashboard');
  expect(await findObscuredFocus(page)).toEqual([]);
});

test('A11Y08 3.2.6 Urutan bantuan konsisten — dashboard vs daftar HPK', async ({ page }) => {
  await page.goto('/dashboard');
  const a = await helpOrder(page);
  await page.goto('/hpk');
  expect(await helpOrder(page)).toEqual(a);
});
```

Aturan:
- **4.1.1 Parsing tidak dilaporkan lagi.** Rule `duplicate-id` / `duplicate-id-active` sudah deprecated di axe. ID duplikat yang memengaruhi ARIA tetap tertangkap `duplicate-id-aria` → laporkan sebagai **4.1.2**.
- Kriteria yang dicek dengan script tetap diberi label "berbantuan script — perlu konfirmasi manual" di report. False positive yang umum: elemen di luar viewport saat Tab, dan overlay animasi yang belum selesai.
- 3.3.7 dan 2.5.7 tidak punya helper generik. Tulis TC per alur dan rujuk TC functional terkait (mis. `0111` TC Perbaikan) di section "Related Functional Test".

## Test ID Convention

Format: `A11Y<NN>` di test name. Contoh:
- `A11Y01 Halaman login WCAG 2.2 AA compliance`
- `A11Y02 Halaman dashboard WCAG 2.2 AA compliance`
- `A11Y03 Form pendaftaran WCAG 2.2 AA compliance`

## Aturan Generate Test

1. **Per halaman = 1 test case** — bukan per violation. Axe scan halaman = 1 test, violation jadi assertion fail kalau ada.
2. **Screenshot eksplisit** untuk setiap halaman yang di-scan — sebagai evidence visual context.
3. **Login flow kalau perlu** — kalau halaman butuh auth, login dulu pakai fixture `credentials`.
4. **JSON dump violations** untuk report — capture full result `accessibilityScanResults.violations` ke file `results/a11ys/<test>/a11y-violations.json` untuk parsing detail.

```typescript
import { writeFileSync } from 'fs';
// ...
const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
writeFileSync(
  './results/a11ys/<test-name>/a11y-violations.json',
  JSON.stringify(results.violations, null, 2)
);
```

## Common WCAG Violations & Fix

Quick reference untuk remediation hint di report:

| Rule (axe) | WCAG Criterion | Quick Fix |
|------------|----------------|-----------|
| `color-contrast` | 1.4.3 Contrast (Minimum) | Naikkan kontras text vs background ke ratio 4.5:1 (normal text) atau 3:1 (large text) |
| `image-alt` | 1.1.1 Non-text Content | Tambah `alt=""` di `<img>` (descriptive untuk informational, kosong untuk decorative) |
| `label` | 3.3.2 Labels or Instructions | Tambah `<label for="id">` atau `aria-label` di form input |
| `button-name` | 4.1.2 Name, Role, Value | Button harus punya text content atau `aria-label` |
| `link-name` | 2.4.4 Link Purpose (In Context) | `<a>` harus punya text descriptive (bukan "click here") |
| `heading-order` | 1.3.1 Info and Relationships | Heading hierarchy logical (H1 → H2 → H3, jangan skip) |
| `landmark-one-main` | 1.3.1 | Halaman harus punya 1 `<main>` landmark |
| `aria-valid-attr` | 4.1.2 | ARIA attribute valid (mis. `aria-invalid="true"` bukan `aria-invalid="yes"`) |
| `tabindex` | 2.4.3 Focus Order | Hindari `tabindex` positif (>0), pakai `tabindex="0"` atau `-1` saja |
| `duplicate-id-aria` | 4.1.2 Name, Role, Value | ID yang dirujuk ARIA (`aria-labelledby`, `aria-describedby`, `for`) wajib unik. (`duplicate-id` / 4.1.1 Parsing sudah dihapus di WCAG 2.2 — rule axe-nya deprecated, jangan dilaporkan sebagai 4.1.1) |
| `target-size` | 2.5.8 Target Size (Minimum) | Target klik ≥ 24×24 CSS px, atau beri jarak cukup antar target kecil (ikon aksi di tabel, tombol pagination) |

## Aturan Threshold (untuk gate CI/CD)

- **Critical**: 0 (block deploy)
- **Serious**: 0 (block deploy)
- **Moderate**: ≤ 5 (warning)
- **Minor**: tidak di-gate (info)

User bisa override via `--threshold-critical=N` flag di `/imp.a11y`.
