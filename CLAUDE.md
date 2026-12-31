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
| `tests/e2e/0006-pengguna-field-instruktur-test.spec.ts` | Field Tingkat Instruktur di Tambah Akun Instruktur & Edit Pengguna (tiket 00162X) | ✅ pass (23/23; TC20-E semula Fail karena Bug #2, diperbaiki developer dan terverifikasi 2026-12-17) |
| `tests/e2e/0007-kursus-instruktur-pengajar-test.spec.ts` | Field Instruktur Pengajar di Tambah & Edit Kursus untuk Admin dan Fasilitator (tiket 00163I) | ✅ pass (24/24; label staging Pusat/Wilayah/Kabupaten, KEP-010; data uji kursus tidak bisa dihapus lewat UI) |
| `tests/e2e/0008-monitoring-progres-instruktur-test.spec.ts` | Filter progres belajar role Instruktur berdasarkan mapping Instruktur Pengajar & jenjang (tiket 00163L) | ✅ pass (24/24; tidak ada temuan terbuka; staging kini berlabel Nasional/Provinsi/Kabupaten dan UI Instruktur tanpa dropdown Materi; helper lama `course-form.ts` perlu dicek untuk 0007) |
| `tests/e2e/0009-monitoring-asesmen-instruktur-test.spec.ts` | Tab Asesmen di Monitoring role Instruktur berdasarkan level instruktur dan jenjang (tiket 00163N) | ✅ pass (31/31; 13 P1 Pass; tidak ada temuan terbuka; mapping kursus berkuis Q-1/Q-2/Q-3 diisi permanen oleh spec, KEP-017) |
| `tests/e2e/0010-monitoring-pengawasan-instruktur-test.spec.ts` | Tab Pengawasan di Monitoring role Instruktur: dropdown Pelatihan per tingkat × jenjang, tampilan dan fungsi sama dengan Admin, akses langsung ditolak (tiket 00163P) | ✅ pass (36/36; tiket 0016C1 kolom Jenjang ditambahkan 2026-12-22 dengan TC28-TC37 tanpa TC35-E, KEP-031/032; sebelumnya 27/27; tidak ada temuan terbuka; memakai kursus, akun, dan `ensureFixtures` milik 0008; nomor 0009 disisihkan untuk tiket 00163N; KEP-018) |
| `tests/e2e/0011-monitoring-benar-salah-instruktur-test.spec.ts` | Tab Benar/Salah di Monitoring role Instruktur: dropdown Pelatihan per tingkat × jenjang, detail, ekspor, dan akses langsung ke kursus di luar mapping ditolak (tiket 00163U) | ✅ pass (29/29; 12 P1 Pass; tidak ada temuan terbuka; memakai kursus, akun, dan `ensureFixtures` milik 0008; aturan KEP-012/013/014/016 dipakai ulang dan menunggu konfirmasi PO) |
| `tests/e2e/0012-monitoring-umpan-balik-instruktur-test.spec.ts` | Tab Umpan Balik di Monitoring role Instruktur: dropdown Pelatihan per tingkat × jenjang, detail, pencarian, ekspor, dan akses langsung ke kursus di luar mapping ditolak (tiket 00164G) | ✅ pass (30/30; 12 P1 Pass; tidak ada temuan terbuka; memakai kursus, akun, dan `ensureFixtures` milik 0008; data umpan balik ada di K-1 dan K-2; aturan KEP-012/013/014/016 dipakai ulang dan menunggu konfirmasi PO) |
| `tests/e2e/0013-monitoring-forum-tanya-jawab-instruktur-test.spec.ts` | Tab Forum Tanya Jawab di Monitoring role Instruktur: dropdown Pelatihan per tingkat × jenjang (termasuk kelompok PAUD untuk TK-PAUD), halaman forum per kursus, dan akses langsung ke kursus di luar mapping ditolak (tiket 001667) | ✅ pass (28/28; 9 P1 Pass; tidak ada temuan terbuka; memakai kursus, akun, dan `ensureFixtures` milik 0008; hanya K-7 yang punya diskusi; tab Forum tersembunyi untuk Instruktur tanpa Tingkat; aturan KEP-011/012/013/014/016 dipakai ulang dan menunggu konfirmasi PO; jalankan dengan `--workers=1`) |
| `tests/e2e/0014-paket-soal-instruktur-test.spec.ts` | Menu Paket Soal role Instruktur: daftar difilter jenjang akun (SD/SMP/SMA/TK-PAUD), buat dan ubah paket milik sendiri, kolom Pembuat Admin/Instruktur (nama), paket Admin dan instruktur lain baca-saja, akses langsung ke BE ditolak (tiket 00166M) | ✅ pass (42/42; 12 P1 Pass; flow Kelola Soal TC33-TC42 ditambah 2026-12-18: tambah/edit/hapus/ubah urutan soal, Pengaturan Paket, Import Excel, Salin dari paket lain, endpoint BE; tidak ada temuan terbuka; akun baru `instruktur_i7` (Nasional + SMA); jenjang SMK belum ada akun; TC18-N mengikuti perilaku staging atas keputusan user; jalankan dengan `--workers=1`) |
| `tests/e2e/0015-kursus-instruktur-test.spec.ts` | Menu Kursus role Instruktur: daftar difilter tingkat × jenjang, detail dan Konten mode baca, ubah isi pelajaran Admin, pelajaran tambahan dan Sub Quiz milik sendiri, akses penuh Admin, penolakan UI dan request langsung (tiket 00167B) | ✅ pass (50/50; K-1 = "Kursus DASMEN SD 22 Des 2026 3"; 29 P1 Pass; Sub Quiz Instruktur hanya tipe Quiz sesuai keputusan (KEP-020); TC43-E dan TC50-E semula Block, kini Pass (peserta menyelesaikan pelajaran berurutan; Quiz Admin baca-saja adalah perilaku yang diharapkan); konten bawaan K-1 tidak ditemukan lagi, perlu dicek; jalankan dengan `--workers=1`) |
| `tests/e2e/0016-kelulusan-admin-test.spec.ts` | Menu Kelulusan Admin (`/moderation/kelulusan/`): daftar, pencarian, filter Jenjang dan Pelatihan, pagination (tiket 0016BM); Import data lulus (0016BN); Sinkronisasi ke SIAGA (0016BO); menu Kelulusan role Instruktur Nasional, lihat saja, `/instruktur/kelulusan/` (0016BS) | ✅ pass (93/93; filter diterapkan otomatis tanpa tombol Cari, tiket 0016FA, TC90-TC95; 28 TC dijalankan 2026-12-29, 65 lainnya hasil 2026-12-22; replan v4 2026-12-22 menambah tiket 0016BS (TC72-TC89, KEP-030), sebelumnya replan v3 atas keputusan BA (KEP-027/028/029); tidak ada temuan terbuka; seed QA0016 permanen dan TC63-P mengirim data ke SIAGA staging (KEP-023/025/026); jalankan dengan `--workers=1`) |
| `tests/e2e/0017-guard-sertifikat-kuis-gagal-test.spec.ts` | Guard sertifikat: peserta Tidak Lulus dan belum selesai tidak mendapat sertifikat (tiket 0016GU) | ✅ pass (8/8; 6 P1 Pass; tidak ada bug; jangan klik Generate Sertifikat, data uji di akun peserta2; TC08-E mengirim POST penerbitan; jalankan dengan `--workers=1`) |
| `tests/e2e/0018-impor-soal-angka-nol-test.spec.ts` | Impor soal Excel: angka 0 terbaca "0" di pilihan dan pembahasan, Admin dan Instruktur (tiket 0016FD) | ⚠️ 13/14 (6P, 4N, 4E; TC14-E Fail: Expected plan keliru soal bobot campuran, menunggu keputusan; jalankan dengan `--workers=1`) |
| `tests/e2e/0020-master-jenjang-test.spec.ts` | Data Master Jenjang: CRUD, hak akses, kode TK dan payload SIAGA (tiket 00131I, 00159H) | ✅ pass (37/38; TC14-P Block; Bug #5 / 0016I8 terverifikasi diperbaiki 2026-12-30; jalankan dengan `--workers=1`) |
| `tests/e2e/0021-master-kompetensi-test.spec.ts` | Data Master Kompetensi: regresi master (CRUD, Nama Kompetensi, Mapping Materi, hak akses) dan pemakaiannya di import kursus, soal paket, serta kuis (tiket 00131J, 00133A, 0013FO, 0013CU, 0014A8, 00136V, 0013WK, 001466) | ✅ pass (52/52; Bug #6 edit/hapus soal kuis 404 sudah diperbaiki dan terverifikasi; memakai 3 kursus uji "29 Des 2026"; jalankan dengan `--workers=1`) |
| `tests/e2e/0022-master-wilayah-test.spec.ts` | Data Master Wilayah: read-only, sinkronisasi SIAGA dan riwayat, Cakupan Wilayah kursus, Wilayah Satminkal (tiket 0013SJ, 0013SL, 0013J0, 0014C4) | ❌ 34/38 (TC06-P Fail karena kode test: riwayat mentok 10 baris; Bug #7 / 0016IT terverifikasi diperbaiki 2026-12-30; 3 Block; menjalankan sinkronisasi nyata; jalankan dengan `--workers=1`) |
| `tests/e2e/0023-master-kategori-test.spec.ts` | Data Master Kategori: CRUD, field Jenis, kategori bawaan, jenis_program ke SIAGA, hak akses (tiket 0014XB, 0012TD, 0014XC) | ❌ 37/38 (TC34-E Fail: nama > 100 karakter Server Error 500, Bug #9; memakai kursus uji permanen QA23 KU-1/KU-2; jalankan dengan `--workers=1`) |
| `tests/e2e/0026-regresi-kursus-admin-fasilitator-test.spec.ts` | Regresi Kursus Admin & Fasilitator: daftar, form tambah/edit, status, panduan, rangkaian program, duplikasi, jadwal, hak akses (26 tiket) | ❌ 43/53 (Bug #10 unggah PDF panduan 500, #11 duplikasi menyalin pelajaran terhapus, #12 PDF lama 404; TC05-P dan TC41-N menunggu keputusan; TC27-P Block; kursus QA26 tersisa di staging; jalankan dengan `--workers=1`) |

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
