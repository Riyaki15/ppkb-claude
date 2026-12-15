---
description: Visual regression pakai Playwright toHaveScreenshot untuk halaman/state di balik test functional (`0003`) — gerbang suite stabil + desain disetujui, baseline hanya di environment kanonik Linux, update baseline per test dengan rujukan tiket. Output visual-report.md.
argument-hint: <kode|kode-range> ["<halaman-atau-state>"] [--update-baseline] [--reason=<tiket>] [--grep=<VIS-id>] [--skip-gate] [--prefer=newest|oldest] [--fail-fast]
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Task
---

# /imp.visual — Visual Regression

Tugas: buat dan jalankan visual test (snapshot halaman/komponen) untuk state kunci test functional, triase diff bersama user, lalu tulis `visual-report.md`.

Bahasa komunikasi: **Indonesia**. Load skill **visual-regression** (konten utama: config, determinisme, threshold, alur baseline).

## Argumen

```
<kode|kode-range> ["<halaman-atau-state>"] [--update-baseline] [--reason=<tiket>] [--grep=<VIS-id>] [--skip-gate] [--prefer=newest|oldest] [--fail-fast]
```

- `<kode>` — kode test functional 4 digit, range, atau discrete. Maks 20 kode.
- `"<halaman-atau-state>"` (opsional) — mis. `"/verifikator/pendaftar, dialog Minta Perbaikan error"`. Kosong → picker (Langkah 4).
- `--update-baseline` — buat/perbarui baseline. **Hanya di environment kanonik** (Langkah 1b). Untuk baseline yang sudah ada **wajib** disertai `--grep=<VIS-id>` dan `--reason=<tiket/PR>`.
- `--skip-gate` — lewati gerbang suite stabil (eksplorasi). Report ditandai `⚠️ Gerbang dilewati`; hasilnya tidak boleh dipakai sebagai bukti regresi.

Contoh:
```
/imp.visual 0003                                          # bandingkan dengan baseline yang ada
/imp.visual 0003 --update-baseline                         # baseline pertama (CI Linux)
/imp.visual 0003 --update-baseline --grep=VIS02 --reason=00139G-revisi-dialog
/imp.visual 0001-0005 --fail-fast
```

## Langkah eksekusi

### 1. Pre-check

#### 1a. Config

Lazy-create `playwright.visual.config.ts` dari skill **visual-regression** section "Konfigurasi terpisah" kalau belum ada. Pastikan `.gitignore` memuat `test-results-*/` (sudah ada) dan **tidak** mengabaikan `tests/visual/__screenshots__/` (baseline wajib di-commit).

#### 1b. Environment kanonik

```bash
node -p "process.platform + ' CI=' + (process.env.CI || '')"
```

- `linux` (lokal Docker image Playwright versi sama, atau job CI) → **kanonik**: boleh membuat/memperbarui baseline, hasil diff sah sebagai bukti.
- Selain itu (mis. `win32` di laptop QA) → **non-kanonik**:
  - `--update-baseline` **ditolak**: "Baseline hanya dibuat di Linux/CI (font rendering berbeda). Jalankan job CI visual, lalu unduh artefak `tests/visual/__screenshots__/`."
  - Perbandingan tetap boleh jalan, tetapi report diberi label `⚠️ Run non-kanonik — eksplorasi, bukan bukti regresi`.

### 2. Gerbang

Untuk setiap kode (kecuali `--skip-gate`):

1. Test functional `✅ FINAL` + P1 lolos dua kali tanpa retry:
   ```bash
   pnpm exec playwright test tests/e2e/<spec> --project=chromium --grep @p1 --repeat-each=2 --retries=0 --reporter=line
   ```
2. **Desain disetujui**: tanyakan ke user apakah halaman modul ini sudah final (tidak dalam sprint redesign). Cek juga catatan perubahan UI terbuka di analisa prototipe (dokumen acuan peran `prototipe` — `node scripts/lib/kit-config.js --doc prototipe`; TKA Online §9) dan selisih label prototipe vs tiket di DRAFT. Belum final → sarankan tunda; lanjut hanya atas persetujuan eksplisit, dan catat di report.

Spec tanpa tag `@p1` → sarankan `/imp.implement <kode>` ulang; jangan menganggap gerbang lolos.

### 3. Auto-load context

- `.ai-driven-development/qa.md` → `base_url`.
- Role yang dibutuhkan halaman → `storageState` per role (skill `playwright-authoring` section A; lazy-create setup project bila belum ada).
- Data deterministik: persona tetap + `seedIdentitas(n)` (skill `data-factory-patterns`) dan seed status khusus visual. Target prototipe → reset `tka:mock-store` ke fixture tetap.

### 4. Pilih halaman & state + picker

Kandidat dari TC **P1/P2** test-report (state kunci: kosong, berisi, error validasi, dialog, status terbit) dan dari route di flows/POM.

```
📋 State kandidat untuk 0003-verifikasi-akun-pemberi-kerja-oss-test:
  1. Daftar pendaftar — filter Menunggu Verifikasi   (TC01-P, P1)   desktop + mobile
  2. Detail pendaftar — data OSS + dokumen            (TC03-P, P2)   desktop
  3. Dialog Minta Perbaikan — error < 10 karakter      (TC09-N, P2)   komponen
  4. Daftar kosong                                     (TC24-E, P3)   desktop

Elemen dinamis yang akan di-mask: nomor permohonan, tanggal relatif, QR, avatar
Pilih: `1,3` / `all` / `cancel`
```

Jangan memilih halaman yang isinya ditentukan data produksi atau integrasi live.

### 5. Generate spec

File: `tests/visual/<kode>-<fitur>.visual.spec.ts`, mengikuti contoh skill:

- `page.clock.setFixedTime(...)` di `beforeEach`; `document.fonts.ready` sebelum snapshot.
- `mask` untuk setiap elemen dinamis yang disebut di picker; toast ditunggu hilang.
- Komponen kecil → `expect(locator).toHaveScreenshot()`; halaman → `fullPage` hanya bila perlu.
- ID `VIS<NN>`, satu test = satu state; tag `@p1`/`@p2`/`@p3` dari TC sumber; nama file snapshot deskriptif (`daftar-pendaftar.png`).
- Threshold mengikuti config; pelonggaran per test **wajib** komentar alasan.

### 6. Eksekusi

```bash
# perbandingan
pnpm exec playwright test tests/visual/<kode>-<fitur>.visual.spec.ts -c playwright.visual.config.ts --reporter=list
# baseline (kanonik saja)
pnpm exec playwright test tests/visual/<kode>-<fitur>.visual.spec.ts -c playwright.visual.config.ts --update-snapshots [--grep VIS02]
```

- **Baseline belum ada** (run pertama) → test gagal "snapshot doesn't exist". Itu bukan temuan: lapor dan arahkan ke `--update-baseline` di environment kanonik.
- **Setelah membuat baseline** → tampilkan daftar file PNG baru dan minta user **meninjau setiap gambar** sebelum commit. Baseline yang salah akan menyembunyikan bug.
- **Jangan pernah** `--update-snapshots` untuk seluruh suite demi menghijaukan run.

### 7. Triase diff

Untuk setiap VIS yang gagal, tampilkan path expected/actual/diff (`test-results-visual/…-expected.png`, `-actual.png`, `-diff.png`) dan rasio piksel beda, lalu minta user mengklasifikasikan:

| Klasifikasi | Tindak lanjut |
|---|---|
| **Bug tampilan** | Laporkan; baseline **tetap** |
| **Perubahan disengaja** | Wajib rujukan tiket/PR → jalankan ulang dengan `--update-baseline --grep=VISnn --reason=<tiket>` di environment kanonik |
| **Nondeterminisme** (font, animasi, data, jam) | Perbaiki spec (mask/clock/data) — **jangan** naikkan threshold global |
| **Belum diputuskan** | Status `Perlu review` di report |

Agent tidak boleh memutuskan "disengaja" sendiri.

### 8. Laporan `visual-report.md`

File: `./results/visuals/<kode>-<fitur>-visual/visual-report.md`:

```markdown
# Test Type: Visual Regression

> {✅ FINAL | ⚠️ Run non-kanonik — eksplorasi} — {YYYY-MM-DD HH:MM}{ · ⚠️ Gerbang dilewati}

## Ringkasan
{n VIS · Pass/Fail/Baseline baru/Perlu review · environment (OS, versi Playwright) · status gerbang & persetujuan desain}

## Related Functional Test
{kode + link test-report}

## Hasil
| VIS | Halaman/State | Viewport | Priority | Status | Rasio beda | Klasifikasi | Rujukan |

## Diff yang Diputuskan
{per VIS: klasifikasi, alasan, tiket/PR, path artefak diff}

## Baseline Diperbarui
{VIS, alasan (--reason), siapa meninjau gambar}

## Catatan Determinisme
{mask yang dipakai, clock, seed, pelonggaran threshold beserta alasannya}
```

Gambar diff **tidak** di-upload ke S3 (kategori `visuals` belum ada di `s3-upload.ts`); cantumkan path artefak. Batch → `./results/visuals/_batch-<YYYYMMDD>-<HHMM>/batch-summary.md`.

### 9. Devlog & state

- Devlog QA: row di section "Visual Regression" (buat kalau belum ada) — skill **sop-devlog-qa** aturan parallel-safe.
- `.ai-driven-development/qa.md`: `visual_regression: { last_run: <ISO>, canonical: <true|false>, specs: [<kode>…] }` (merge).

### 10. Lapor + exit code

```
🖼️ VISUAL REGRESSION SELESAI: 0003-verifikasi-akun-pemberi-kerja-oss-test
Environment: linux (CI) · Playwright 1.63.0 · kanonik ✅
Gerbang: ✅ P1 2/2 · desain disetujui (konfirmasi user 2026-10-21)
VIS: 4 — Pass 3 · Fail 1 (VIS03 dialog: bug tampilan, baseline tetap)
Report: results/visuals/0003-verifikasi-akun-visual/visual-report.md
```

Exit code: `0` semua sesuai baseline · `1` ada diff (bug atau perlu review) · `2` error eksekusi, baseline belum ada, atau gerbang gagal.

## Aturan

- **Baseline hanya dari environment kanonik** dan **selalu ditinjau manusia** sebelum commit.
- **Update baseline per test, dengan rujukan** — tidak ada update massal.
- **Jangan menaikkan threshold global** untuk menutupi flaky; cari sumber nondeterminisme.
- **Bandingkan dengan baseline aplikasi sendiri**, bukan dengan gambar prototipe.
- Visual test **tidak menggantikan** test functional maupun `/imp.a11y`.
