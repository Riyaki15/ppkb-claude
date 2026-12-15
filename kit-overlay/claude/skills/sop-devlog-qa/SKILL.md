---
name: sop-devlog-qa
description: Format development log untuk QA Engineer di `docs/devlogs/`. Dokumen kumulatif per branch yang mencatat test yang dibuat, hasil run, bug ditemukan, coverage, dan catatan environment. Pakai setiap kali `/imp.implement` atau prompt ad-hoc menghasilkan test/coverage baru atau mengungkap bug.
---

# SOP Development Log — QA

**Department:** Quality Assurance | **Version:** 01

---

## Overview

**Development Log QA** adalah dokumen kumulatif yang mencatat hasil pekerjaan QA pada sebuah branch. Dibuat saat test pertama dibuat di branch tersebut dan **di-update setiap kali ada test baru, run baru yang mengungkap bug, atau perubahan coverage**. File ini ikut ter-commit bersama test sehingga jadi bagian git history.

Tujuan: QA lain (atau diri sendiri di sprint berikutnya) bisa memahami konteks pekerjaan tanpa harus baca semua test code dan buka ulang report satu per satu.

**Kapan harus update devlog QA:**
- **Setiap selesai `/imp.implement`** — test baru ditulis, otomatis update tabel "Test yang Dibuat"
- **Setelah `/imp.run`** kalau hasilnya beda dari run sebelumnya (test yang sebelumnya pass jadi fail, atau sebaliknya) — update section "Riwayat Run"
- **Kapan saja menemukan bug** saat eksplorasi/manual testing — update section "Bug Ditemukan"
- **Saat coverage berubah** — fitur baru ter-cover, atau scope test diperluas
- **TIDAK perlu** untuk: typo di test name, rename file test, formatting saja
- **Beda dengan `test-report.md`**: `test-report.md` = laporan per-test (untuk PM/BA, satu file per test). `devlog.md` = log per-branch (untuk QA sendiri / QA lain, kumulatif).

---

## Format Nama File

```
docs/devlogs/<YYYYMMDD>-<nama_branch>.md
```

- `YYYYMMDD` — tanggal pekerjaan dimulai di branch ini (tahun 4 digit, bulan 2 digit, tanggal 2 digit)
- `nama_branch` — nama branch dengan `/` diganti `-`

Contoh:
```
docs/devlogs/20260428-qa-feat-123-login.md
docs/devlogs/20260430-qa-regression-checkout.md
docs/devlogs/20260501-qa-smoke-staging.md
```

Kalau branch sudah punya devlog (file dengan tanggal lebih awal di nama branch yang sama) — **append/update** ke file existing, **JANGAN buat file baru**.

---

## Template

```markdown
# QA Devlog — <Judul Pekerjaan>

**Branch:** `<nama_branch>`
**Tanggal Mulai:** <YYYY-MM-DD>
**Tester:** <nama dari .ai-driven-development/qa.md>
**Base URL:** <baseURL dari playwright.config.ts>
**Basic Auth:** <true|false dari .ai-driven-development/qa.md, omit kalau false>
**Tiket / Reference:** <link atau ID, jika ada>

---

## Ringkasan

<2-4 kalimat tentang scope QA ini: fitur apa yang di-test, kenapa, prioritas>

---

## Test yang Dibuat

Kolom `TC Count` format: `{Positive}P / {Negative}N / {Edge}E` — jumlah test case per kategori.

| # | Spec File | Fitur | Alur (ringkas) | TC Count | Status terakhir |
|---|-----------|-------|----------------|----------|-----------------|
| | **1. Akun** | | | | |
| 1 | `tests/e2e/0001-login-test.spec.ts` | Login | landing → login form → dashboard | 2P / 4N / 2E | ✅ pass |
| 2 | `tests/e2e/0002-logout-test.spec.ts` | Logout | dashboard → logout → landing | 1P / 1N / 0E | ✅ pass |
| | **2. Transaksi** | | | | |
| 3 | `tests/e2e/0003-checkout-test.spec.ts` | Checkout | cart → address → pay → confirm | 2P / 5N / 3E | ❌ fail (lihat Bug #1) |

Status: `✅ pass` / `❌ fail` / `⚠️ flaky` / `⏭️ skip` (status keseluruhan dari semua kategori).

---

## Coverage per Fitur

| Fitur | Positive | Negative | Edge Case | Status Coverage |
|-------|----------|----------|-----------|-----------------|
| | **1. Akun** | | | |
| Login (0001) | email/password valid | email format salah, password kosong, role non-existent, akun lock | empty input, very long input | ✅ full |
| Logout (0002) | manual logout | logout tanpa session | — | ⚠️ partial (session expire belum) |
| | **2. Transaksi** | | | |
| Checkout (0003) | happy path | payment fail, alamat invalid, qty 0, stok habis, double-submit | qty negative, qty very large, special char nama | ❌ blocked (Bug #1) |

Status: `✅ full` / `⚠️ partial` / `❌ blocked` / `⏭️ skipped`. Coverage dianggap `full` kalau ketiga kategori sudah ter-cover dengan reasonable scope.

---

## Bug Ditemukan

### Bug #1 — Checkout button tidak responsif setelah submit alamat

- **Severity:** High
- **Reproduce:** lihat `tests/e2e/0003-checkout.spec.ts` line 42, atau manual: cart → address → submit → tombol "Pay" disabled selama >10s
- **Environment:** staging, baseURL `https://staging.example.com`
- **Expected:** tombol langsung enabled setelah validasi alamat sukses
- **Actual:** tombol stuck disabled sampai full page reload
- **Status:** open, sudah lapor ke developer (link MR/issue: …)

### Bug #2 — …

(Format sama. Kalau tidak ada bug → tulis "Tidak ada bug ditemukan di run ini.")

---

## Riwayat Run

| Tanggal | Test | Hasil | Catatan |
|---------|------|-------|---------|
| 2026-04-28 | all | 2 pass / 1 fail | Bug #1 ditemukan |
| 2026-04-29 | 0003-checkout | fail | Bug #1 belum di-fix |
| 2026-04-30 | all | 3 pass | Bug #1 di-fix di MR !123 |

Update tabel ini setiap habis `/imp.run` kalau hasilnya beda dari run sebelumnya. Kalau hasilnya sama — skip.

---

## Audit Run (Security / A11y / Perf)

Hanya muncul kalau ada audit run di branch ini. Lazy-create section ini saat audit pertama selesai.

| Tanggal | Tipe | Spec/Slug | Critical | High | Medium | Low | Status |
|---------|------|-----------|----------|------|--------|-----|--------|
| 2026-05-02 | security | 0003-login-security | 1 | 2 | 0 | 1 | ⚠️ Vulnerable |
| 2026-05-03 | a11y | 0002-login-a11y | 0 | 1 | 3 | 2 | ⚠️ Non-compliant |
| 2026-05-04 | perf | 0001-login-perf | 0 | 0 | 1 | 2 | ✅ Pass |

Tipe: `security` / `a11y` / `perf`. Status: `✅ Safe`/`✅ Compliant`/`✅ Pass` / `⚠️ Vulnerable`/`⚠️ Non-compliant`/`⚠️ Warning` / `❌ Critical`.

---

## Suite Run (Composed Scenario)

Hanya muncul kalau ada suite run di branch ini. Lazy-create section ini saat suite pertama selesai.

| Tanggal | Suite | Slug | Steps | SA Pass/Fail | Status |
|---------|-------|------|-------|--------------|--------|
| 2026-05-08 | Fitur Verval Ijasah | 0001-fitur-verval-ijasah | 9 | 1/1 | ⚠️ Mixed |
| 2026-05-09 | Checkout E2E | 0002-checkout-e2e | 7 | 2/0 | ✅ Pass |

Status: `✅ Pass` (semua step + SA pass) / `⚠️ Mixed` (ada SA fail tapi step pass) / `❌ Fail` (step fail).

---

## Regression Run

Hanya muncul kalau ada regression run di branch ini. Lazy-create section ini saat regression pertama selesai.

| Tanggal | Baseline | Current | Critical | High | Medium | Low | Status |
|---------|----------|---------|----------|------|--------|-----|--------|
| 2026-05-10 | abc1234 | def5678 | 0 | 1 | 2 | 1 | 🟡 NEEDS REVIEW |

Status: `🟢 SAFE TO RELEASE` / `🟡 NEEDS REVIEW` / `🔴 BLOCK RELEASE`.

---

## Catatan Environment

- baseURL: `<url>`
- Basic auth: `<aktif | tidak — sumber: basic_auth field di .ai-driven-development/qa.md>`
- Browser: chromium / firefox / webkit (sebut yang dipakai)
- Issue environment yang ditemui: <misal: "staging down jam 10–11", "fixture credentials.ts perlu di-update karena password expired", "VPN required untuk akses staging">
- Workaround: <kalau ada>

---

## TODO / Follow-up

- [ ] Re-run setelah Bug #1 di-fix
- [ ] Tambah test untuk edge case "alamat invalid"
- [ ] Update user guide setelah semua test pass
```

---

## Aturan Update

1. **Cek dulu** — kalau file devlog untuk branch ini sudah ada, **update**. Kalau belum, buat baru pakai template di atas.
2. **Append, jangan replace** — tambahkan row di tabel yang sesuai. Kalau ada section yang baru relevan, tambahkan section-nya. **Jangan hapus row lama** kecuali user eksplisit minta clean up.
3. **Tester, Base URL, dan Basic Auth flag** auto-load dari `.ai-driven-development/qa.md` (key `tester_name`, `base_url`, `basic_auth`) dan `playwright.config.ts`. Kalau tidak ada, kosongkan dengan placeholder `<belum di-set — jalankan /imp.setup>`.
4. **Bug numbering** kontinyu dalam satu file devlog (jangan reset).
5. **JANGAN log password atau credential** ke devlog. Cukup mention "credential staging" / "credential super_admin".
6. **Trivial change** (typo, rename) → skip update devlog. Hanya update kalau ada perubahan meaningful (test baru, run dengan hasil beda, bug baru).
7. **Urutan modul** di tabel "Test yang Dibuat" & "Coverage per Fitur" mengikuti susunan laporan — lihat § di bawah.

---

## Susunan laporan (urutan modul — sama dengan `/imp.dashboard` & `/imp.slide`)

Tabel **"Test yang Dibuat"** dan **"Coverage per Fitur"** diurutkan menurut `qa-kit.config.json` → `dashboard.susunan`,
sumber yang sama dengan panel *Progres per modul* dashboard dan slide 2/3/5/6/7 (aturan penempatan: skill **qa-dashboard**
§ Susunan laporan — `test` eksplisit menang → `milestone` → grup "Modul lain (di luar susunan)"; jangan diduplikasi).

- Tiap modul diawali **baris grup** `| | **<no>. <Nama modul>** | | … |` (kolom pertama kosong; grup "Modul lain" tanpa
  nomor). Baris grup tidak diawali angka, jadi diabaikan parser `scripts/lib/qa-data.js` (sinkronisasi dashboard aman).
- Di dalam modul: urutan sub sesuai config, lalu nomor spec. Kolom `#` di "Test yang Dibuat" dinomori ulang 1..N.
- "Coverage per Fitur": sebut nomor spec di sel Fitur, mis. `Master KEK (0156 v2)` — itulah kunci pengurutan
  (baris tanpa nomor ikut spec di baris sebelumnya). Fitur tanpa spec → baris di akhir "Belum dipetakan ke susunan laporan".
- **Jangan menyusun urutan dengan tangan.** Setelah menambah/mengubah baris, jalankan:
  ```bash
  node scripts/devlog/susun.js           # urutkan ulang kedua tabel + sisipkan baris grup
  node scripts/devlog/susun.js --check   # exit 1 bila belum urut (tanpa menulis)
  ```
  Script hanya memindah baris (isi tidak berubah) dan mencetak `! belum dipetakan` / `! Susunan laporan: …`.
  `! Susunan laporan` = config salah → perbaiki config, bukan devlog. Spec baru yang jatuh ke "Modul lain" padahal
  termasuk modul template → tawarkan ke user menambah nomornya ke `test` modul/sub di config (dashboard & slide ikut).
- Bagian kronologis **tidak** diurutkan per modul: "Bug Ditemukan" (nomor bug kontinyu), "Riwayat Run", "Sentric Sync",
  "TODO" tetap urutan waktu — sebutkan modul dengan label susunan bila membantu, mis. `7. Pengesahan PPTKA › 0075`.
- Tanpa `dashboard.susunan` di config, `collectQaData()` memakai fallback per milestone — script tetap jalan.

---

## Aturan Parallel-Safe (penting saat 3+ sesi `/imp.implement` jalan bersamaan)

Devlog file dipakai bersama oleh semua test di branch yang sama, jadi rentan race condition saat sesi paralel sama-sama append.

**Wajib dilakukan agent:**

1. **Re-read sebelum write** — selalu Read file devlog **fresh** tepat sebelum modifikasi. Jangan pakai snapshot dari awal sesi (sesi lain mungkin sudah append duluan).
2. **Pakai Edit tool dengan anchor unik per sesi**, bukan rewrite full file. Anchor yang aman:
   - Untuk tabel "Test yang Dibuat": insert row baru **persis sebelum** baris akhir (`|---|` separator footer kalau ada, atau line setelah row terakhir). Cara aman: `old_string` = nama spec file row yang sudah pasti tidak akan ada (mis. test-name yang sedang Anda implement), lalu pastikan Edit gagal kalau row sudah duplikat (= sesi lain sudah duluan).
   - Untuk "Riwayat Run": tambah row dengan tanggal **+ test-name unik** Anda di kolom Test, supaya tidak collide dengan row sesi lain.
   - Untuk "Coverage per Fitur": kalau fitur Anda belum ada di tabel → append. Kalau sudah ada (ditulis sesi lain) → Edit row existing untuk merge scope, jangan duplikat row.
   - Row baru boleh di-append di akhir tabel; posisi akhirnya diatur `node scripts/devlog/susun.js` (§ Susunan laporan). Script menulis ulang seluruh file — jalankan **sekali di akhir**, setelah semua Edit sesi Anda selesai, dan jangan saat sesi lain sedang menulis devlog (kalau ragu, jalankan `--check` saja dan laporkan ke user).
3. **Kalau Edit gagal karena `old_string` tidak match** (artinya file berubah antara Read dan Edit — sesi lain duluan write) → **re-Read file fresh, hitung ulang anchor, retry Edit**. Maksimal 3x retry. Setelah itu lapor ke user dengan eksplisit (jangan force-overwrite).
4. **Jangan pakai Write tool untuk update** — Write overwrite seluruh file dan akan menghilangkan append dari sesi lain. **Hanya Edit** yang aman untuk modifikasi devlog yang sudah ada. Write hanya boleh untuk file devlog yang **belum ada** (initial create) — dan kalau create gagal karena file sudah ada (sesi lain duluan create), fallback ke Edit.
5. **Bug numbering di sesi paralel**: lihat row bug terakhir di file fresh, pakai nomor berikutnya. Kalau dua sesi sama-sama nemu bug bersamaan, salah satu Edit-nya akan gagal dan retry (step 3) akan dapat nomor terbaru — tidak ada double-numbering.

---

## Integrasi dengan Command

- `/imp.implement` → setelah test berhasil + report di-generate → **WAJIB** update devlog (tambah row di tabel "Test yang Dibuat" + "Coverage per Fitur"), lalu `node scripts/devlog/susun.js`.
- `/imp.run` → setelah selesai run, **bandingkan** dengan run sebelumnya di "Riwayat Run". Update kalau hasilnya beda.
- `/imp.security` → tambah row di section "Audit Run" dengan tipe `security`. Anchor unik: tanggal + spec/slug.
- `/imp.a11y` → tambah row di "Audit Run" dengan tipe `a11y`.
- `/imp.perf` → tambah row di "Audit Run" dengan tipe `perf`.
- `/imp.suite.implement` → tambah row di section "Suite Run". Anchor unik: tanggal + slug.
- `/imp.regression` → tambah row di section "Regression Run". Anchor unik: tanggal + baseline + current.
- Prompt ad-hoc (tanpa command) — kalau menghasilkan test baru atau temuan bug, tetap update devlog manual.
- `/imp.report` & `/imp.userguide` & `/imp.merge-userguide` — **tidak** update devlog (mereka cuma generate dokumentasi user-facing).
