---
description: API contract testing — validasi status, content-type, JSON Schema respons & amplop error, matriks auth per role, dan breaking change untuk endpoint di balik test functional (`0003`). Gerbang suite stabil, sumber kontrak wajib jelas. Output contract-report.md.
argument-hint: <kode|kode-range> ["<endpoint-list>"] [--source=<openapi-path-or-url>|probis|recorded] [--snapshot] [--skip-gate] [--prefer=newest|oldest] [--fail-fast]
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Task
---

# /imp.contract — API Contract Testing

Tugas: untuk endpoint yang dipakai alur test functional, buat dan jalankan contract test (status, header, JSON Schema, amplop error, auth per role), lalu tulis `contract-report.md`.

Bahasa komunikasi: **Indonesia**. Load skill **api-contract-testing** (konten utama) dan **playwright-authoring** section "C. API langsung" (auth, `maxRedirects: 0`, CSRF).

## Argumen

```
<kode|kode-range> ["<endpoint-list>"] [--source=…] [--snapshot] [--skip-gate] [--prefer=newest|oldest] [--fail-fast]
```

- `<kode>` — kode test functional 4 digit (`0003`), range (`0001-0005`), atau discrete (`0001,0003`). Maks 20 kode. **Hanya Mode A**: contract test selalu diturunkan dari test functional yang sudah ada.
- `"<endpoint-list>"` (opsional) — mis. `"GET /api/verifikator/pendaftar, POST /api/verifikator/pendaftar/:id/setujui"`. Kosong → di-extract lalu dipilih lewat picker (Langkah 4).
- `--source=` (opsional) — sumber kontrak: path/URL OpenAPI, `probis` (kontrak integrasi di dokumen acuan peran `probis` — `node scripts/lib/kit-config.js --doc probis`; mis. bab integrasi pembayaran/registrasi), atau `recorded` (respons direkam, wajib dikonfirmasi dev). Kosong → ditanyakan.
- `--snapshot` — mode tanpa kontrak: merekam bentuk respons saat ini sebagai pembanding perubahan. **Tidak menghasilkan Fail "melanggar kontrak"**, hanya "berubah dari snapshot".
- `--skip-gate` — lewati gerbang suite stabil (eksplorasi). Report ditandai `⚠️ Gerbang suite stabil dilewati`.
- `--prefer=newest|oldest` (default `newest`) — resolve multi-match folder hasil di batch. `--fail-fast` — stop di error pertama (batch).

Contoh:
```
/imp.contract 0003 --source=docs/api/openapi.yaml
/imp.contract 0063 --source=probis                       # kontrak SIMPONI §20 → simulator
/imp.contract 0001-0005 --source=https://staging.example/api-docs.json --fail-fast
/imp.contract 0003 --snapshot --skip-gate                # belum ada kontrak, eksplorasi
```

## Langkah eksekusi

### 1. Pre-check

1. Baca `.ai-driven-development/qa.md` → `base_url`, `tester_name`. Kosong → arahkan ke `/imp.setup`, abort.
2. Dependency `ajv` + `ajv-formats` di `package.json`. Belum ada → tampilkan perintah `pnpm add -D ajv ajv-formats` dan **minta persetujuan** sebelum menjalankannya.
3. **Integrasi eksternal** (endpoint SIMPONI/OSS/SIAPKerja/BPJS/Imigrasi): wajib mengarah ke **simulator/mock staging** (BRP-122). Kalau tujuan integrasi tidak jelas → tanya user. Jangan pernah memanggil sistem instansi asli.
4. **Lazy-create `playwright.contract.config.ts`** kalau belum ada:

   ```typescript
   // playwright.contract.config.ts — contract test API (tanpa browser UI)
   import { existsSync } from 'fs';
   import { defineConfig } from '@playwright/test';
   import base from './playwright.config';

   const hasAuthSetup = existsSync('./tests/setup/auth.setup.ts');

   export default defineConfig({
     ...base,
     testDir: './tests/contracts',
     outputDir: './test-results-contract',
     retries: 0, // pelanggaran kontrak tidak boleh "lulus di percobaan ke-2"
     reporter: [['list'], ['json', { outputFile: 'playwright-report-contract/results.json' }]],
     use: { ...base.use, video: 'off', screenshot: 'off', trace: 'retain-on-failure' },
     projects: [
       ...(hasAuthSetup ? [{ name: 'setup', testDir: './tests/setup', testMatch: /.*\.setup\.ts/ }] : []),
       { name: 'contract', dependencies: hasAuthSetup ? ['setup'] : [] },
     ],
   });
   ```

   Setup project `auth.setup.ts` + `auth-state.ts` dibuat lazy dari skill `playwright-authoring` section A kalau ada CT auth per role.

### 2. Gerbang suite stabil

Untuk setiap kode (kecuali `--skip-gate`):

1. `results/tests/<kode>-*-test/test-report.md` berstatus `✅ FINAL — Test Completed`.
2. Jalankan P1 dua kali tanpa retry:
   ```bash
   pnpm exec playwright test tests/e2e/<spec> --project=chromium --grep @p1 --repeat-each=2 --retries=0 --reporter=line
   ```
3. Semua Pass → lanjut. Ada yang gagal → **stop untuk kode itu**, tampilkan TC yang gagal, sarankan `/imp.run <kode>` dulu. Batch: lanjut ke kode berikutnya kecuali `--fail-fast`.

Spec belum punya tag `@p1` (dibuat sebelum aturan tag) → lapor dan sarankan `/imp.implement <kode>` ulang; **jangan** menganggap gerbang lolos.

### 3. Sumber kontrak

Tentukan per kode, urut prioritas skill (OpenAPI resmi → kontrak dokumen → rekaman terkonfirmasi):

- `--source` = OpenAPI → baca file/URL, catat **versi + tanggal** dokumen. Gagal dibaca → abort kode itu.
- `--source=probis` → Read section kontrak terkait (mis. §20.3–20.5 SIMPONI). Catat nomor section.
- `--source=recorded` → rekam respons staging dulu (Langkah 5), **tunjukkan ke user**, lalu minta nama + tanggal konfirmasi dev. Tanpa konfirmasi → otomatis turun ke `--snapshot`.
- Tidak ada sumber + tanpa `--snapshot` → tanya user. Jangan membuat schema dari tebakan.

### 4. Inventaris endpoint + picker

Extract kandidat endpoint dari:
- `tests/support/flows/<entity>.flows.ts` dan spec (pemanggilan `page.request.*`, `waitForApi(...)`, `page.route(...)`),
- kolom Steps/Ref test-report (mis. "kirim request langsung (API) …"),
- OpenAPI (path yang dipakai halaman modul).

```
📋 Endpoint kandidat untuk 0003-verifikasi-akun-pemberi-kerja-oss-test:
  1. GET  /api/verifikator/pendaftar               (flows: runTC01P, OpenAPI ✓)
  2. GET  /api/verifikator/pendaftar/:id           (flows: runTC03P, OpenAPI ✓)
  3. POST /api/verifikator/pendaftar/:id/setujui   (TC04-P, TC12-N; OpenAPI ✓)
  4. POST /api/verifikator/pendaftar/:id/perbaikan (TC06-P; ⚠️ tidak ada di OpenAPI → API9)

Pilih: `1,3` / `all` / `cancel`
```

Endpoint yang dipakai aplikasi tetapi tidak ada di kontrak → catat sebagai temuan **API9 Improper Inventory Management**, jangan diam-diam ditambahkan ke schema. Path di atas ilustrasi — ambil path nyata dari kode/kontrak.

### 5. Schema

- Lokasi: `tests/contracts/schemas/<resource>.schema.json` (draft 2020-12). **Reuse** schema yang sudah ada. `error.schema.json` wajib ada.
- Dari OpenAPI: turunkan dari `components.schemas` / response schema; jangan menambah field.
- Dari probis: tulis field, tipe, panjang, dan kode respons persis sesuai tabel section; cantumkan `"$comment": "probis §20.3"`.
- `additionalProperties: false` **hanya** untuk objek data pribadi (pemohon, operator, TKA). Setiap field yang boleh ada wajib di `properties`.
- Label/enum yang berbeda antar sumber (mis. "Perlu Perbaikan" vs "Perbaikan data yang diminta oleh Verifikator") → **jangan pilih sendiri**; tanya user dan catat sebagai temuan kontrak.

### 6. Generate spec

File: `tests/contracts/<kode>-<fitur>-contract.spec.ts`. Helper `tests/support/helpers/contract.ts` di-lazy-create dari skill.

- Per endpoint terpilih minimal: CT Positive (status + schema sukses), CT Negative amplop error (input invalid → 4xx + `error.schema.json`, **bukan 500**), CT Negative auth (tanpa sesi → 401; role salah → 403, pakai `storageState` per role), plus CT Edge yang relevan (idempoten/409, paging, filter).
- ID `CT<NN>-<P|N|E>`, tag `@p1`/`@p2`/`@p3` mengikuti rubrik `risk-based-prioritization` (auth & 5xx untuk input salah = P1).
- Payload identitas dari `identitas-id.ts` (aturan 8a `/imp.implement`). Data orang nyata dilarang.
- Mode `--snapshot`: simpan bentuk respons ke `tests/contracts/snapshots/<endpoint>.json` dan bandingkan **nama field + tipe saja** (nilai boleh berubah).

### 7. Eksekusi

```bash
pnpm exec playwright test tests/contracts/<kode>-<fitur>-contract.spec.ts -c playwright.contract.config.ts --reporter=list
```

**Fail = temuan, bukan untuk di-make-pass.** Jangan melonggarkan schema supaya hijau. Klasifikasikan setiap fail:

| Kategori | Ciri | Tindak lanjut |
|---|---|---|
| **Pelanggaran kontrak** | Respons ≠ kontrak resmi/dokumen | Bug BE (atau FE kalau request yang salah) |
| **Kontrak usang/salah** | Dev menyatakan perilaku baru benar | Minta dev memperbarui OpenAPI; schema diubah **setelah** kontrak diperbarui |
| **Environment** | 502/timeout, mock mati, sesi kedaluwarsa | Ulangi setelah env pulih; bukan temuan |

Kalau ragu kategori → tanya user, jangan menebak.

### 8. Laporan `contract-report.md`

File: `./results/contracts/<kode>-<fitur>-contract/contract-report.md`. Struktur:

```markdown
# Test Type: API Contract

> {✅ FINAL | ⚠️ SNAPSHOT — bukan kontrak} — {YYYY-MM-DD HH:MM}{ · ⚠️ Gerbang suite stabil dilewati}

## Ringkasan
{n endpoint · n CT · Pass/Fail per kategori · status gerbang}

## Sumber Kontrak
{Kontrak resmi OpenAPI v… (tanggal) | Kontrak dokumen probis §… | Kontrak inferensi — dikonfirmasi <nama>, <tanggal> | Snapshot}

## Related Functional Test
{kode + link test-report functional}

## Endpoint & Hasil
| CT | Endpoint | Role | Expected | Actual | Priority | Status | Kategori fail |

## Temuan
{per temuan: endpoint, kontrak vs aktual (potongan JSON, data pribadi disamarkan), OWASP API (API1–API10), dampak, rekomendasi}

## Breaking Change
{hanya kalau ada versi kontrak sebelumnya: | Perubahan | Breaking? | Dampak |}

## Cakupan OWASP API Security Top 10 (2023)
| Kode | Diuji? | Temuan |

## Rekomendasi & Langkah Lanjut
```

Batch → juga `./results/contracts/_batch-<YYYYMMDD>-<HHMM>/batch-summary.md` (daftar kode, status, jumlah temuan, pola lintas fitur — mis. amplop error berbeda di beberapa modul).

### 9. Devlog & state

- Devlog QA: tambah row di section "Contract Test" (buat section kalau belum ada) — skill **sop-devlog-qa** aturan parallel-safe (Read fresh, Edit, retry 3x).
- `.ai-driven-development/qa.md`: `contract_testing: { last_run: <ISO>, specs: [<kode>…], source: <…> }` (merge, jangan timpa key lain).

### 10. Lapor + exit code

```
📜 CONTRACT TEST SELESAI: 0003-verifikasi-akun-pemberi-kerja-oss-test
Sumber kontrak: OpenAPI v1.4 (2026-10-15)
Gerbang suite stabil: ✅ P1 2/2 run Pass
Endpoint: 3 · CT: 14 — Pass 11 · Fail 3 (pelanggaran kontrak 2, environment 1)
Temuan: API3 field `nik` ikut di respons pemohon · enum status "Perlu Perbaikan" ≠ kontrak · POST …/perbaikan tidak ada di OpenAPI (API9)
Report: results/contracts/0003-verifikasi-akun-contract/contract-report.md
```

Exit code: `0` semua sesuai kontrak · `1` ada pelanggaran kontrak · `2` execution/environment error atau gerbang gagal.

## Aturan

- **Tanpa sumber kontrak = bukan contract test.** Pakai `--snapshot`, dan report menyatakannya.
- **Jangan melonggarkan schema** untuk membuat test hijau. Schema hanya berubah setelah kontrak diperbarui pemiliknya.
- **Sistem eksternal hanya via simulator/mock** — SIMPONI/OSS/SIAPKerja/BPJS/Imigrasi asli tidak pernah dipanggil.
- **Read-only ke dokumen** — `/imp.contract` tidak mengedit `docs/` maupun OpenAPI; selisih dicatat sebagai temuan.
- **Data pribadi tidak masuk report** — potongan JSON di temuan disamarkan (NIK, NPWP, email → `***`).
- Contract test **tidak menggantikan** E2E maupun `/imp.security`.
