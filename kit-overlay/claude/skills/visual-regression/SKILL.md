---
name: visual-regression
description: Pola visual regression testing pakai Playwright toHaveScreenshot — config terpisah, baseline di satu environment kanonik (Linux/Docker), determinisme (jam beku, data tetap, mask elemen dinamis, animasi mati), threshold diff, alur review & update baseline. Pakai SETELAH suite functional stabil dan desain UI disetujui.
---

# Visual Regression

Test functional memastikan elemen **ada dan berfungsi**. Visual regression memastikan tampilannya **tidak berubah tanpa disengaja**: tata letak bergeser, komponen bertumpuk, gaya hilang setelah upgrade CSS, atau teks terpotong. Pembandingnya adalah **baseline milik aplikasi sendiri**, bukan prototipe. Selisih aplikasi vs prototipe UI/UX adalah analisa desain (lihat dokumen acuan peran `prototipe` di `qa-kit.config.json`), bukan tugas visual regression.

## Prasyarat — "suite stabil"

1. **Semua P1** Pass 2 run berturut-turut dengan `--retries=0`.
2. **Desain halaman sudah disetujui** dan tidak sedang dalam sprint redesign. Kalau masih berubah tiap minggu, baseline akan terus di-update dan test kehilangan arti.
3. Data uji untuk halaman yang di-snapshot bisa dibuat **sama persis setiap run** (persona tetap, `seedIdentitas`, seed status).

## Konfigurasi terpisah

Mengikuti pola audit kit (`playwright.<audit>.config.ts`), visual punya config sendiri. Video, trace, dan retry e2e tidak cocok untuk snapshot.

```typescript
// playwright.visual.config.ts
import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

export default defineConfig({
  ...base,
  testDir: './tests/visual',
  outputDir: './test-results-visual',
  retries: 0, // diff visual tidak boleh "lulus di percobaan ke-2"
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}{ext}',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css', maxDiffPixelRatio: 0.002 },
  },
  use: { ...base.use, video: 'off', trace: 'retain-on-failure', viewport: { width: 1280, height: 720 }, locale: 'id-ID', timezoneId: 'Asia/Jakarta' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
```

`snapshotPathTemplate` tanpa `{platform}` mengasumsikan **satu environment kanonik**. Render font di Windows dan Linux berbeda, sehingga baseline buatan Windows pasti gagal di CI Linux.

## Environment kanonik

- Baseline **hanya** dibuat dan di-update di Linux, idealnya di image yang versinya sama dengan `@playwright/test`. Project ini memakai 1.63.0, jadi image-nya `mcr.microsoft.com/playwright:v1.63.0-noble` atau versi yang sama di CI.
- Docker belum terpasang di mesin QA ini. Selama belum ada, buat dan update baseline lewat job CI (Linux), lalu unduh artefaknya. **Jangan commit baseline buatan Windows lokal.**
- Run lokal di Windows boleh dipakai untuk eksplorasi. Hasil diff-nya tidak dijadikan bukti Fail.

## Determinisme — sumber utama flaky

```typescript
// tests/visual/0003-verifikasi-akun.visual.spec.ts
import { test, expect } from '../support/fixtures';
import { authFile } from '../support/helpers/auth-state';

test.use({ storageState: authFile('verifikator_akun') });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-01T09:00:00+07:00')); // tanggal & "x menit lalu" tetap
});

test('VIS01 Daftar pendaftar — status Menunggu Verifikasi', { tag: '@p2' }, async ({ page }) => {
  await page.goto('/verifikator/pendaftar?status=Menunggu%20Verifikasi');
  await expect(page.getByRole('table')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot('daftar-pendaftar.png', {
    fullPage: true,
    mask: [page.getByTestId('nomor-permohonan'), page.locator('img[alt*="QR"]')], // nilai dinamis
  });
});

test('VIS02 Dialog Minta Perbaikan — error catatan < 10 karakter', async ({ page }) => {
  // snapshot komponen, bukan seluruh halaman → diff lebih fokus
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveScreenshot('dialog-perbaikan-error.png');
});
```

Checklist determinisme:

| Sumber perubahan | Penanganan |
|---|---|
| Tanggal, jam, "x menit lalu" | `page.clock.setFixedTime()` |
| Nomor permohonan, ID, QR, avatar | `mask: [locator]` |
| Data uji berubah antar run | Persona tetap + `seedIdentitas(n)`; data seed khusus visual, tidak dipakai test lain |
| Animasi, transisi, kursor | `animations: 'disabled'`, `caret: 'hide'` (sudah di config) |
| Font belum termuat | `await page.evaluate(() => document.fonts.ready)` |
| Widget pihak ketiga, banner pengumuman | `stylePath` dengan CSS `visibility: hidden`, atau mask |
| Toast yang muncul/hilang | Tunggu toast hilang (`toBeHidden`) sebelum snapshot |
| Prototipe (`tka:mock-store`) | Reset store ke fixture tetap sebelum snapshot |

## Cakupan — pilih, jangan semua

- Halaman dengan TC **P1** pada state kunci (kosong, berisi, error, status terbit).
- Komponen bersama yang sering ikut rusak: tabel dengan filter, dialog konfirmasi, form dengan error validasi, sidebar per role.
- Dua viewport (desktop 1280 & mobile). Tambah viewport hanya bila ada pengguna nyata di ukuran itu.
- Jangan men-snapshot halaman yang isinya ditentukan data produksi atau integrasi live.

## Threshold

- Default `maxDiffPixelRatio: 0.002` (0,2% piksel). Longgarkan **per test** dengan alasan tertulis di komentar, jangan secara global.
- Untuk komponen kecil, pakai `maxDiffPixels` (jumlah absolut). Rasio di area kecil terlalu sensitif.
- Kalau diff hanya di anti-aliasing teks, berarti environment-nya tidak kanonik. Perbaiki environment, jangan naikkan threshold.

## Alur kerja

1. **Baseline pertama**: `pnpm exec playwright test -c playwright.visual.config.ts --update-snapshots` (di environment kanonik). **Tinjau setiap gambar** sebelum commit, karena baseline yang salah akan menyembunyikan bug selamanya.
2. **Run rutin**: tanpa `--update-snapshots`. Diff (expected/actual/diff) muncul di HTML report.
3. **Ada diff** → putuskan: **bug** (laporkan, baseline tetap) atau **perubahan disengaja** (rujuk tiket/PR yang mengubah UI) → update baseline **hanya untuk test itu**: `--update-snapshots --grep "VIS01"`. Reviewer melihat gambar lama dan baru di PR.
4. **Jangan** menjalankan `--update-snapshots` untuk seluruh suite demi "menghijaukan" pipeline.

`tests/visual/__screenshots__/` **di-commit**: baseline adalah kode. Folder `test-results-visual/` di-gitignore (pola `test-results-*/` sudah ada).

## Konvensi

- Test ID `VIS<NN>`, satu test = satu state halaman/komponen, tag prioritas `@p1`/`@p2`/`@p3` dari TC functional sumber.
- Ringkasan hasil ditulis di `results/visuals/<NNNN>-<alur>/visual-report.md`: daftar VIS, status, diff yang diputuskan bug vs disengaja (dengan rujukan tiket). Gambar diff tidak di-upload ke S3, karena kategori `visuals` belum ada di `s3-upload.ts`. Tambahkan dulu kategorinya kalau bukti perlu dibagikan.

## Anti-pattern

| ❌ Jangan | ✅ Lakukan |
|---|---|
| Baseline dibuat di laptop Windows | Environment kanonik Linux/CI |
| `fullPage` untuk semuanya | Snapshot komponen untuk area yang sering berubah |
| Menaikkan threshold global karena flaky | Cari sumber nondeterminisme (tabel checklist) |
| `--update-snapshots` seluruh suite | Update per test dengan rujukan perubahan |
| Visual test sebelum desain final | Tunggu desain disetujui; sebelum itu cukup test functional |
| Membandingkan aplikasi dengan gambar prototipe | Bandingkan dengan baseline aplikasi sendiri |
