---
description: Jalankan test Playwright yang sudah ada (spesifik atau semua) tanpa generate kode baru. Screenshot disimpan lokal (tanpa S3). Update field hasil di test-report.md FINAL existing.
argument-hint: <nama-file.spec.ts> | all
allowed-tools: Read, Bash, Glob
---

# /imp.run — Jalankan Test Existing

Tugas: jalankan test yang sudah ada di `tests/e2e/`. Tidak modifikasi kode test. Screenshot ditimpa lokal setiap run dan tracked di git — tidak ada upload ke S3.

Bahasa komunikasi: **Indonesia**.

## Argumen

`$ARGUMENTS`:
- `all` (atau kosong) → jalankan semua test
- `<nama-file.spec.ts>` → jalankan file spesifik
- Bisa juga regex test title via `-g "<title>"` (sebut di help kalau user perlu filter granular)

## Langkah eksekusi

### 1. Resolve target
- `all` / kosong → command: `pnpm exec playwright test --project=chromium --reporter=list`
- `<file>` → cek file ada di `tests/e2e/`. Kalau tidak ada → list spec yang tersedia, abort.
  Command: `pnpm exec playwright test tests/e2e/<file> --project=chromium --reporter=list`

### 2. Eksekusi
Jalankan command. Stream output ke user (jangan suppress).

### 3. Pindahkan & rename artifact ke ./results/tests/

Sama dengan `/imp.implement` Langkah 6 — Playwright nulis raw artifact ke `test-results/<spec-basename>-<title-slug>-<browser>/`.

**PENTING — parallel safety**: kalau sesi `/imp.run` atau `/imp.implement` lain jalan paralel di repo yang sama, `test-results/` akan berisi folder dari multiple spec. Wajib **filter folder yang prefix-nya match dengan spec yang Anda run** (`<nama-file>` tanpa `.spec.ts`). Untuk mode `all`, filter per spec yang Anda iterasi — bukan blind glob seluruh `test-results/`.

Untuk setiap subfolder di `test-results/` yang **prefix-nya cocok dengan spec yang dijalankan**:
1. Identifikasi TC ID dari folder name (match dengan test name yang punya prefix `TCxx-P/N/E`)
2. Move + rename: `test-results/<spec-prefix>-.../video.webm` → `./results/tests/<test-name>/videos/<TC-ID>.webm`
3. Move + rename trace (kalau ada): `test-results/<spec-prefix>-.../trace.zip` → `./results/tests/<test-name>/traces/<TC-ID>.zip`
4. Screenshot eksplisit (`page.screenshot()` di positive test) sudah otomatis di `./results/tests/<test-name>/screenshots/`

Verifikasi: jumlah file `.webm` di `./results/tests/<test-name>/videos/` = jumlah TC executed.

**JANGAN hapus folder `test-results/`** (jangan `rm -rf test-results/`, jangan `rm -rf test-results/<subfolder>/`, jangan `rm -rf test-results/<spec-prefix>-*`). Folder itu bisa lagi dipakai agent/proses lain yang jalanin test paralel — menghapusnya bisa corrupt run yang sedang berjalan. Cukup move file artifact per-file dari folder yang prefix-nya match spec Anda; subfolder kosong yang tersisa dibiarkan saja. Cleanup `test-results/` adalah keputusan manual user.

### 4. Verifikasi screenshots lokal (TANPA UPLOAD S3)

**Kit ini TIDAK pakai S3.** Tidak ada upload, tidak ada `screenshots.json`, tidak ada `.env` check. **Jangan** jalankan `tests/support/helpers/s3-upload.ts`.

Screenshot di `results/tests/<test>/screenshots/` **ditimpa setiap run** oleh Playwright. Folder itu tracked di git, jadi file baru otomatis jadi versi terkini dan `test-report.md` yang pakai path relatif `./screenshots/<file>.png` **tetap valid tanpa perlu diubah** — path-nya stabil, isinya saja yang ter-refresh.

Untuk **setiap** test yang di-run di langkah 2 (kalau user pakai `all`, loop setiap folder di `results/tests/*/`):

```bash
ls -1 results/tests/<test-name>/screenshots/*.png 2>/dev/null | wc -l
```

**Aturan error handling:**
- Jumlah screenshot berubah dari run sebelumnya (mis. TC dihapus / ditambah) → wajar, lanjut Langkah 5. Kalau ada TC baru yang screenshot-nya belum ke-embed di report, tambahkan embed-nya di Langkah 5.
- File PNG lama yang sudah tidak dipakai TC manapun **tidak dihapus otomatis** — sebutkan ke user supaya dibersihkan manual, karena file itu sekarang ikut ter-commit ke git.
- Jumlah screenshot 0 padahal ada positive TC → lapor user, **jangan abort**. Lanjut Langkah 5.

### 5. Update field hasil di test-report.md (kalau ada FINAL)

Cek `./results/tests/<test-name>/test-report.md` existing (kalau pakai `all`, loop per folder).

**Pre-check status banner**:
- Banner `✅ FINAL — Test Completed` → lanjut update field hasil (lihat 5a di bawah)
- Banner `📋 DRAFT — Awaiting Approval` → **SKIP** update report (lapor: "{test-name} masih DRAFT — selesaikan flow `/imp.plan` + `/imp.implement`. Re-run dari `/imp.run` cuma valid setelah Phase 2 FINAL pertama kali.")
- Banner `🔄 IN PROGRESS` → **SKIP** update report (anomali — race condition dengan `/imp.implement` yang lagi run; lapor user)
- File NEW (belum ada test-report.md) → SKIP, lapor: "{test-name} belum punya test-report.md — generate via `/imp.plan` + `/imp.implement` atau `/imp.report`."

#### 5a. Update field hasil (FINAL only)

Tujuan: setelah re-run, hasil run terbaru harus **konsisten** dengan field di test-report.md. Kalau tidak update, report show hasil run lama padahal screenshot/video sudah update ke run terbaru → inkonsisten.

Update **hanya field hasil** (lihat skill `test-report-template` section "Phase 1 vs Phase 2 Field Mapping" — semua kolom yang Phase 2 isi):

- **Test Cases tabel**: per row TC, update kalau hasil run baru beda:
  - `Actual Result`: kalau pass → "Hasilnya sama". Kalau fail → actual error message.
  - `Comment`: durasi TC dari run terbaru (mis. `2.3s`)
  - `Status`: `Pass` / `Fail` / `Block` dari run terbaru
- **Test Execution Summary**: update Test Duration, Execution Date dengan run terbaru (browser, version tetap dari config).
- **General Conclusion**: update count Pass/Fail/Block dari hasil run terbaru.
- **Test Artifacts (Screenshots)**: file PNG sudah ditimpa di Langkah 4 dan path embed relatif (`./screenshots/<file>.png`) tetap valid — tidak perlu diubah. Yang perlu ditambah hanya embed untuk TC baru yang belum ada di section ini.
- **Test Execution Details**: update step-by-step + duration per TC.
- **Quality Metrics**: update success rate, retry count.
- **Footer**: update `Test Report Generated` ke timestamp run terbaru.

**JANGAN** touch:
- Banner quote (tetap `✅ FINAL — Test Completed`)
- Status field (tetap `✅ FINAL`)
- Skenario di Test Cases table (Test Case ID, Scenario, Description, Steps, Expected Result, Type) — itu dari Phase 1 approved, locked.
- Section setup-level (TITLE, TESTING BY, Group Menu, Description, Pre-Condition, dll)

Kalau update **gagal** (mis. file corrupt) → lapor user, biarkan file as-is (jangan tulis ulang dari scratch — itu domain `/imp.report`).

### 6. Lapor hasil

- **Sukses (exit 0)**:
  ```
  ✅ {N} test passed ({duration})
  {✅/⚠️} Screenshots: {N} file di results/tests/<test-name>/screenshots/ (lokal, tracked di git)
  {✅/⏭️} test-report.md: {updated field hasil di {N} file FINAL | SKIP: {test-name} masih DRAFT atau belum ada}
  📊 HTML report: pnpm report:show
  ```

- **Gagal**:
  ```
  ❌ {N}/{total} test failed
  🔍 Lihat trace: pnpm exec playwright show-trace test-results/.../trace.zip
  📊 HTML report: pnpm report:show

  Failures:
  - {test name}: {error summary}
  ```

  Jangan auto-fix kode test. Kalau user mau perbaiki, arahkan: "Jalankan `/imp.plan` ulang dengan alur baru, atau edit manual."

  Kalau ada test yang **pass** mixed dengan fail → screenshot dari yang pass tetap tersimpan (Langkah 4). Test yang fail tidak punya `page.screenshot()` eksplisit (cuma di positive), jadi tidak ada loss.

## Aturan
- **Jangan** modifikasi kode test
- **Jangan** generate report markdown dari scratch — ini cuma run + update field hasil. Untuk full regenerate, pakai `/imp.report`.
- Selalu pakai project chromium (sesuai config default)
- **Tanpa S3.** Screenshot lokal di `results/tests/<test>/screenshots/` adalah source of truth, tracked di git, ditimpa setiap run. Path embed relatif di report stabil — document existing tidak perlu di-regenerate.
- PNG lama yang sudah tidak dipakai TC manapun tidak terhapus otomatis — ingatkan user untuk bersihkan manual supaya tidak menumpuk di git.
- **Phase awareness**: cuma update test-report.md FINAL existing. DRAFT/IN PROGRESS → skip (jangan skip approval checkpoint dari `/imp.plan`). NEW (belum ada) → skip + lapor.
- **Update scope**: cuma field hasil (Test Cases status, Execution Summary, Quality Metrics, dll). JANGAN touch banner, Status field, atau skenario di Test Cases (yang dari Phase 1 approved).
