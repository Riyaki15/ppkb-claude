---
description: Konversi test-report.md di ./results/tests/ menjadi user guide Bahasa Indonesia (user-friendly) di ./user-guide/.
argument-hint: <test-name> | (kosong = semua)
allowed-tools: Read, Write, Edit, Bash, Glob
---

# /imp.userguide — Generate User Guide

Tugas: baca `test-report.md` dari folder `./results/tests/<test-name>/`, konversi jadi user guide untuk end-user di `./user-guide/`.

Bahasa: **Indonesia**.

## Argumen

`$ARGUMENTS`:
- Kosong → generate user guide untuk SEMUA test di `./results/tests/`
- `<test-name>` → spesifik (nama folder di `./results/tests/`)

## Langkah eksekusi

### 1. Scan target
- Kosong → `ls ./results/tests/` → ambil semua folder yang punya `test-report.md`
- `<name>` → cek `./results/tests/<name>/test-report.md` ada. Kalau tidak → list yang tersedia, abort.

### 2. Pastikan folder output
```bash
mkdir -p ./user-guide
```

### 3. Cek image di ./pages/
```bash
ls ./pages/ 2>/dev/null
```
Simpan list image yang ada — nanti dipakai sebagai prioritas screenshot.

### 4. Untuk setiap target

#### 4a. Pre-check status test-report.md

Cek banner quote / Status field di `./results/tests/<test-name>/test-report.md`:

- Banner `📋 DRAFT — Awaiting Approval` → **SKIP target ini**, lapor: "{test-name} masih DRAFT — selesaikan flow `/imp.plan` + `/imp.implement` (approve plan + run test) dulu. User-guide butuh hasil testing yang sudah final."
- Banner `🔄 IN PROGRESS — Test Running` → **SKIP target ini**, lapor: "{test-name} masih running, tunggu sampai FINAL."
- Banner `✅ FINAL — Test Completed` → lanjut step 4b.
- File **tidak ada** → SKIP target ini, lapor: "{test-name} belum punya test-report.md — generate via `/imp.plan` + `/imp.implement` dulu."

Kalau **multi-target** (`all`): skip target yang status bukan FINAL, lanjut ke target berikutnya. Lapor partial di Langkah 6.

#### 4b. Read & extract content

1. **Read** `./results/tests/<test-name>/test-report.md`
2. **Screenshot lokal (TANPA S3)** — kit ini tidak memakai S3/`screenshots.json`. Verifikasi `ls ./results/tests/<test-name>/screenshots/positive-*.png`; kalau tidak ada satu pun → lapor dan skip target (jalankan `/imp.run` dulu). Jangan abort karena `screenshots.json` tidak ada.
3. **Extract** info kunci dari test-report:
   - TITLE NAME (dari section TITLE NAME)
   - Test Cases table — **hanya** TC bertipe Positive (TCxx-P). Skip Negative & Edge Case.
   - Pre-Condition
   - User Role
4. **Konversi test step → user instruction** pakai aturan di skill **user-guide-template** (load skill itu untuk dapat conversion table & template)
5. **Pilih screenshot** per langkah:
   - Filename pattern: `positive-NN-<label>.png`
   - Path embed: relatif terhadap file guide, `../results/tests/<test-name>/screenshots/positive-NN-<label>.png` (file harus ada; tracked di git)
   - Jangan pakai screenshot dari Negative atau Edge Case
6. **Write** `./user-guide/<test-name>-guide.md` pakai template per-test guide dari skill

### 5. Generate / update master index
File: `./user-guide/README.md`
- List SEMUA `*-guide.md` yang ada di `./user-guide/`
- Pakai template master index dari skill **user-guide-template**
- Kalau index sudah ada dari run sebelumnya → overwrite (selalu fresh dari folder state)

### 6. Lapor
```
✅ Membaca {N} test reports FINAL dari ./results/tests/
✅ Berhasil membuat {N} user guides:
   - 0001-e2e-login-guide.md
   - 0002-logout-test-guide.md
✅ Master index updated: ./user-guide/README.md
{kalau ada skip}
⏭️  Skip user-guide untuk:
   - 0003-checkout: status DRAFT, selesaikan /imp.plan + /imp.implement dulu
   - 0004-payment: belum ada test-report.md

Langkah selanjutnya:
- /imp.merge-userguide   → gabungkan jadi satu file print-ready
```

## Aturan
- **Bahasa Indonesia user-friendly** — hindari istilah teknis Playwright
- Pakai **bold** untuk highlight elemen UI (tombol, menu, field)
- Path screenshot **relatif lokal** `../results/tests/<test-name>/screenshots/positive-NN-<label>.png` (folder tracked di git; tanpa S3, tanpa `screenshots.json`).
- **JANGAN** include `README.md` lama dari list yang akan di-overwrite — pure regenerate
- Kalau tidak ada test report sama sekali → arahkan user ke `/imp.plan` + `/imp.implement` dulu, abort tanpa error
- **Phase awareness**: cuma generate user-guide dari test-report.md yang status `✅ FINAL — Test Completed`. DRAFT atau IN PROGRESS → skip target tsb (jangan generate guide dengan placeholder content).
