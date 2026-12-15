# CLAUDE.md

Guidance untuk Claude Code (claude.ai/code) saat bekerja di QA project ini.

## Project Overview

QA / E2E testing project pakai **Playwright TypeScript**. Setup di-bootstrap via `imp-qa-claude-kit` — config Claude Code (agents, commands, skills) ada di `.claude/` (di-gitignore).

**Target aplikasi yang di-test:** PPKB-PAI (`ppkb-pai.internal.impstudio.id`)
**Base URL:** `https://ppkb-pai.internal.impstudio.id/`

## Tech Stack

- **Test framework:** Playwright `1.65.2`
- **Bahasa:** TypeScript (`typescript ^5.3.3`)
- **Package manager:** pnpm (dari `pnpm-lock.yaml`)
- **Reporter:** html (`playwright-report`), list, json (`playwright-report/results.json`)

## Repository Structure

```
tests/
  e2e/                 spec files (*.spec.ts)
  fixtures/            credentials.ts (gitignored)
  support/
    helpers/           s3-upload.ts
    pages/             Page Object Models
```

Folder utama:
- `tests/e2e/` — spec files (`*.spec.ts`)
- `tests/fixtures/` — test data (mis. `credentials.ts`)
- `tests/support/fixtures.ts` — custom Playwright fixtures (`test.extend`)
- `tests/support/pages/<segment>/.../` — Page Object Models, struktur URL-mirror (lihat skill `playwright-pom-structure`)
- `tests/support/flows/<entity>.flows.ts` — helper TC (`runTC<NN><P|N|E>`), pure module tanpa `test()`; spec hanya memanggilnya
- `tests/support/helpers/` — helper functions (auth, S3 upload, `save-auth-state.ts`)
- `tests/fixtures/.auth/<role>.json` — sesi login tersimpan (storageState, di-gitignore). Login form dilindungi Cloudflare Turnstile sehingga tidak bisa otomatis; buat/perbarui manual dengan `pnpm exec tsx tests/support/helpers/save-auth-state.ts <role>` (browser terbuka, selesaikan Turnstile, klik Login). Spec memakainya lewat `test.use({ storageState: authStatePath(role) })`
- `pages/` — HTML capture untuk analisis locator (di-gitignore)
- `results/tests/<test-name>/` — artifact + `test-report.md` per functional test
- `user-guide/` — dokumentasi end-user Bahasa Indonesia
- `docs/devlogs/` — development log per branch

## Test yang Sudah Ada

Belum ada spec. Mulai dengan `/imp.plan` lalu `/imp.implement`.

| Spec | Fitur | Last status |
|------|-------|-------------|
| `tests/e2e/0001-distribusi-peserta-jenjang-test.spec.ts` | Distribusi Peserta per Jenjang (tiket 00161V) | ✅ pass (17/17; tidak ada temuan terbuka) |
| `tests/e2e/0002-jumlah-peserta-siaga-test.spec.ts` | Kartu Jumlah Peserta PAI SIAGA (tiket 001626) | ✅ pass (18/18; TC06-P dianggap Pass, staging tanpa data SLB) |
| `tests/e2e/0003-landing-hapus-daftar-test.spec.ts` | Takeout tombol Daftar di landing page LMS (tiket 00162M) | ✅ pass (9/9; tidak ada temuan terbuka) |
| `tests/e2e/0004-monitoring-benar-salah-autocomplete-test.spec.ts` | Auto complete Pelatihan & Pelajaran di Monitoring tab Benar/Salah (tiket 001628) | ✅ pass (23/23; tidak ada temuan terbuka) |
| `tests/e2e/0005-progres-kelulusan-quiz-test.spec.ts` | Pemisahan Progres Belajar & Status Kelulusan + label Lulus/Tidak Lulus pada Quiz (tiket 00161Y) | ✅ pass (28/28; 27 otomatis + TC20-E manual; TC19-E dihapus karena nilai dibulatkan ke atas; Catatan #4 menunggu developer) |
| `tests/e2e/0006-pengguna-field-instruktur-test.spec.ts` | Field Tingkat Instruktur di Tambah Akun Instruktur & Edit Pengguna (tiket 00162X) | ⚠️ 22/23 pass; TC20-E fail (Bug #2: Nama Lengkap 300 karakter → Server Error 500, belum dilaporkan) |
| `tests/e2e/0007-kursus-instruktur-pengajar-test.spec.ts` | Field Instruktur Pengajar di Tambah & Edit Kursus untuk Admin dan Fasilitator (tiket 00163I) | ✅ pass (24/24; label staging Pusat/Wilayah/Kabupaten, KEP-010; data uji kursus tidak bisa dihapus lewat UI) |

## Run Commands

```bash
pnpm install
npx playwright install --with-deps

npx playwright test
npx playwright test tests/e2e/0001-login.spec.ts
npx playwright test --ui
npx playwright test --headed
npx playwright show-report
```

## Tester & Environment

- **Tester aktif:** `Rakib`
- **Roles configured:** `admin`, `fasilitator`, `instruktur`, `peserta`
- Credential di-load dari `tests/fixtures/credentials.ts` (gitignored).
- S3/MinIO credentials di `.env` (gitignored). Format ada di `.env.example`.
- Folder `pages/`, `results/*/*/{videos,traces,screenshots}/` di-gitignore.

## S3 Storage (MinIO) — WAJIB

- **Endpoint**: `https://minio.internal.impstudio.id`
- **Bucket**: `project-monitoring`
- **Path format**: `qa-testing/Riyaki15/ppkb-claude/<test-name>/screenshots/<filename>.png`
- **Mapping file**: `results/<kategori>/<test-name>/screenshots.json` (tracked)
- **Helper**: `tests/support/helpers/s3-upload.ts`

## Aturan Repo

- **Branch protected:** `main`, `master`, `develop`.
- **Auto-format:** file yang di-edit Claude di-format via Prettier + ESLint (kalau tersedia).
- **Devlog:** setiap `/imp.implement` selesai → update `docs/devlogs/<YYYYMMDD>-<branch>.md`.

## Commands yang Tersedia

- `/imp.install`, `/imp.setup`, `/imp.plan`, `/imp.implement`, `/imp.run`, `/imp.report`
- `/imp.userguide`, `/imp.merge-userguide`, `/imp.update`, `/imp.help`

## Bahasa

Komunikasi & dokumentasi (devlog, user guide, report): **Bahasa Indonesia**.
Code (test, fixture, POM) + komentar di code: **English**.

---

_File ini di-generate / regenerate via `/imp.setup`. Jangan edit manual — perubahan akan ter-overwrite saat next setup. Kalau struktur project berubah signifikan, jalankan `/imp.setup` ulang untuk refresh._
