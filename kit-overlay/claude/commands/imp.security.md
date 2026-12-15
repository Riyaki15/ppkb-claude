---
description: Security testing audit fokus OWASP Top 10:2025 — generate security spec, run, detect vuln, generate security-report.md dengan CVSS severity. Support kode test (`0001`) interactive picker. Hard-block production. Wajib izin tertulis.
argument-hint: <kode|kode-range|fitur> ["<scope>"] [--owasp=A01,A05] [--prefer=newest|oldest] [--fail-fast] [--destructive] [--force-prod]
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Task
---

# /imp.security — Security Testing Audit (OWASP Top 10)

Tugas: end-to-end security audit aplikasi web — generate Playwright spec dengan payload OWASP Top 10, run, detect vulnerability, generate `security-report.md` dengan CVSS severity & remediation.

Bahasa komunikasi: **Indonesia**.

## ⚠️ DISCLAIMER LEGAL

Security testing **WAJIB ada izin tertulis** dari pemilik aplikasi sebelum dilakukan. Testing tanpa izin = computer fraud (US Computer Fraud and Abuse Act, EU NIS Directive, UU ITE di Indonesia). Kit ini punya safeguard:

1. **Authority confirmation** — prompt user konfirm "Apakah punya izin tertulis?"
2. **Production hard-block** — kalau `baseURL` contain `prod`/`production`, abort. Override hanya via `--force-prod` flag (extra confirm).
3. **Destructive opt-in** — payload yang bisa modify/delete data (DROP TABLE, UPDATE, dll) **default OFF**. Aktif via `--destructive` flag.
4. **Authority log** — di security-report.md tampilkan field "Authority: ✅ Confirmed" untuk audit trail.

## Argumen

`$ARGUMENTS` format:
```
<kode-test|fitur-atau-endpoint> ["<scope-deskripsi>"] [--owasp=A01,A05] [--destructive] [--force-prod]
```

Argumen pertama dapat berupa **kode test 4-digit** (interactive mode) **atau** **slug fitur** (legacy mode):

### Mode A — Kode test (interactive picker, recommended)

- `<kode-test>` — 4-digit test code yang **sudah ada hasil run** di `results/tests/<kode>-*-test/`. Mendukung **single, range, atau discrete list**:
  - **Single**: `0001` — audit 1 fitur
  - **Range**: `0001-0004` — audit 4 fitur (kode 0001, 0002, 0003, 0004)
  - **Discrete**: `0001,0003,0007` — audit fitur tertentu (koma-separated)
  - **Mixed**: `0001-0003,0005,0008-0010` — campuran range + discrete
  - **Max** 20 kode per batch. Lebih dari itu → abort, suggest split.
- Agent akan: resolve folder per kode → extract konteks fitur → tampilkan picker **kategori OWASP** (bukan TC) → user pilih kategori untuk masing-masing fitur (atau apply ke semua via batch mode).
- `"<scope-deskripsi>"` (**opsional**) — kalau kosong, konteks di-extract otomatis. Kalau diisi, jadi tambahan konteks (bukan replace).
- `--owasp=A01,A05` (**opsional**) — pre-select OWASP category. **Skip picker** kalau dipakai. Pada batch (multi-kode), apply ke semua fitur dalam batch.
- `--prefer=newest|oldest` (**opsional**, default `newest`) — kalau ada multi-match folder per kode (mis. `0001-login-test` + `0001-login-rerun-test`), pilih yang sesuai criteria. Hanya berlaku di batch mode untuk auto-resolve.
- `--fail-fast` (**opsional**, default off) — di batch mode, stop di error pertama. Default: lanjut ke kode berikutnya kalau gagal.

Contoh:
```
# Single (1 fitur)
/imp.security 0001                                    # interactive: extract konteks → pilih kategori OWASP
/imp.security 0007 --owasp=A05,A07                    # skip picker, langsung A05+A07

# Multi-kode (batch mode)
/imp.security 0001-0004                               # 4 fitur (range), interactive batch picker
/imp.security 0001,0003,0007                          # 3 fitur (discrete)
/imp.security 0001-0003,0005 --owasp=A01,A05,A07      # 4 fitur, semua pakai A01+A05+A07

# Override scope + flag
/imp.security 0001 "fokus SQL injection di field email" --destructive
```

### Mode B — Slug fitur (legacy, backward compat)

- `<fitur-atau-endpoint>` — nama fitur/endpoint yang di-audit. Contoh: `login`, `api-users`, `checkout`.
- `"<scope-deskripsi>"` (**wajib** di mode ini) — quoted string scope audit. Sebutkan: form/endpoint apa, parameter yang di-test, expected behavior.

Contoh:
```
/imp.security login "form login (email + password) + session cookie + redirect after login"
/imp.security api-users "GET /api/users + POST /api/users + PUT /api/users/:id" --destructive
```

### Flag umum (kedua mode)

- `--destructive` (**opsional**) — enable payload yang bisa modify data. Default off.
- `--force-prod` (**opsional**) — bypass production hard-block. **Tidak direkomendasikan** — tampilkan warning besar + extra confirm.

### Detection logic

Argumen pertama di-cek terhadap pattern berikut (urut prioritas):

1. **Mode A single**: `^[0-9]{4}$` — 1 kode (mis. `0001`)
2. **Mode A batch**: `^[0-9]{4}(-[0-9]{4})?(,[0-9]{4}(-[0-9]{4})?)*$` — multi-kode (range/discrete/mixed)
3. **Mode B**: selain itu → slug fitur (scope wajib)

Untuk Mode A batch, parse spec → list kode unik. Validasi:
- Range terbalik (`0004-0001`) → abort + suggest swap (`0001-0004`).
- Range terlalu besar (>20 kode) → abort + suggest split.
- Duplicate dalam discrete (`0001,0001`) → dedupe silently.
- Format invalid → abort + tampilkan format yang didukung.

Kalau argumen kurang/salah → tampilkan format + abort.

### ⚠️ Note: semantic argumen kedua di 3 command audit

Argumen kedua **berbeda semantic** antar command audit — meskipun pola syntax-nya sama:

| Command | Argumen kedua = | Contoh |
|---|---|---|
| `/imp.security` | **scope deskripsi** (form, endpoint, parameter) | `"form login (email + password) + session cookie"` |
| `/imp.a11y` | **halaman list** (URL paths, koma-separated) | `"/login, /dashboard"` |
| `/imp.perf` | **halaman list** (URL paths, koma-separated) | `"/login, /dashboard"` |

Di **Mode A**, argumen kedua selalu **opsional override**. Kalau dikosongkan, agent extract otomatis dari test-report.md / spec sesuai kebutuhan command.

## Asumsi penting

- **Target staging/dev/localhost** — bukan production.
- User punya izin tertulis (verified Langkah 1).
- Aplikasi sudah ter-setup di `/imp.setup` (baseURL + S3 mandatory).

## Langkah eksekusi

### 1. Pre-flight check (CRITICAL)

#### 1a. Authority confirmation

Tampilkan ke user dengan tegas. Untuk **batch mode**, mention explicit jumlah fitur yang akan di-audit supaya audit trail jelas:

```
🔐 SECURITY TESTING AUTHORIZATION CHECK
{Batch mode only: "(untuk {N} fitur dalam batch)"}

Anda akan menjalankan security testing yang dapat:
- Mengirim payload malicious (SQL injection, XSS, dll) ke target
- Mengakibatkan log alert di sistem target
- Berpotensi mengganggu operasional kalau target di-share dengan team lain
- Dianggap ILEGAL kalau tanpa izin (UU ITE Pasal 30, CFAA, dll)

{Batch mode only:
Daftar fitur yang akan di-audit:
  1. login (kode 0001)
  2. checkout (kode 0002)
  3. profile (kode 0003)
  4. admin (kode 0004)
}

Pertanyaan:
1. Apakah Anda punya izin tertulis dari pemilik aplikasi untuk pentesting target ini{ untuk semua fitur di atas | }? [yes/no]
2. Apakah target HANYA staging/dev/localhost (BUKAN production)? [yes/no]
3. Apakah Anda paham risiko & bertanggung jawab atas action ini? [yes/no]
```

Kalau salah satu jawaban **bukan `yes`** → **abort** dengan message:
> "Security testing dibatalkan. Pastikan ada izin tertulis dan target bukan production sebelum jalankan ulang."

**Authority confirm 1× untuk seluruh batch** — tidak prompt per-fitur supaya tidak spam user. Kalau user tidak mau audit semua fitur, abort dan jalan ulang dengan subset yang di-konfirm.

#### 1b. Production hard-block

Cek `base_url` dari `.ai-driven-development/qa.md`:

```bash
BASE_URL=$(grep '^base_url:' .ai-driven-development/qa.md | sed 's/.*"\(.*\)"/\1/')
```

Pattern production yang di-block:
- `prod`, `production` di subdomain (mis. `app.prod.example.com`, `production.example.com`)
- Domain top-level non-staging (mis. `app.example.com` tanpa staging/dev/localhost prefix)
- IP public (kalau ada — minimal warn)

Pattern yang aman:
- `staging.*`, `dev.*`, `test.*`
- `localhost`, `127.0.0.1`, `0.0.0.0`
- IP private (10.x, 172.16-31.x, 192.168.x)
- `*.local`, `*.internal`

Kalau detect production:
```
🚨 PRODUCTION TARGET DETECTED: {base_url}

Security testing di production sangat berbahaya:
- Bisa trigger WAF/IDS alert ke ops team
- Bisa corrupt data real users
- Bisa banget ban IP Anda
- Legal risk jauh lebih tinggi

Untuk melanjutkan, jalankan ulang dengan flag --force-prod:
  /imp.security <fitur> "<scope>" --force-prod

Recommended: pindah ke staging environment dulu (run /imp.setup ulang dengan baseURL staging).
```

**Abort** kecuali user pakai `--force-prod`. Kalau pakai flag, extra confirm:

```
⚠️ FORCE PROD MODE — extra confirmation

Anda mengaktifkan testing ke PRODUCTION. Ketik 'I UNDERSTAND THE RISK' untuk lanjut:
```

Kalau user tidak ketik persis `I UNDERSTAND THE RISK` → abort.

#### 1c. Destructive flag warning

Kalau user pakai `--destructive`:

```
⚠️ DESTRUCTIVE PAYLOAD ENABLED

Payload destructive akan dipakai (bisa DROP/DELETE/UPDATE data via SQL injection,
modify data via mass assignment, dll).

Pastikan:
- Database backup tersedia
- Data di staging bisa di-reset
- Tidak ada user lain yang sedang pakai target ini

Konfirm? [yes/no]
```

#### 1d. Verify S3 + .env setup

Sama dengan `/imp.implement` Langkah 7 pre-check — pastikan `.env` ada dengan `S3_TESTING_*` terisi. Kalau tidak → abort, arahkan `/imp.setup`.

#### 1e. Verify / lazy-create `playwright.security.config.ts`

Cek file `playwright.security.config.ts` di root project:

```bash
test -f playwright.security.config.ts && echo "EXISTS" || echo "MISSING"
```

- **EXISTS** → biarkan (user mungkin customize). Lanjut.
- **MISSING** → **lazy-create** dari template di skill `playwright-bootstrap` section 3c. Steps:
  1. Load skill `playwright-bootstrap` → ambil isi block `playwright.security.config.ts`.
  2. Inject `baseURL` dari `.ai-driven-development/qa.md` (sama logic dengan `/imp.setup` saat update `playwright.config.ts`).
  3. Write file ke root project.
  4. Stage ke git: `git add playwright.security.config.ts` (config = code, wajib tracked).
  5. Lapor: "📝 `playwright.security.config.ts` di-create — output isolated ke `test-results-security/` & `playwright-report-security/`."

**Kenapa terpisah dari `playwright.config.ts`**: e2e dan security pakai `outputDir` + `reporter` berbeda supaya artifact tidak overlap. Security juga `fullyParallel: false` + `workers: 1` (hindari alert overlap di target). Detail di skill `playwright-bootstrap` section 3c.

### 2. Parse input + resolve fitur

#### 2a. Detect mode + parse multi-kode

- Argumen pertama match `^[0-9]{4}$` → **Mode A single** → 1 kode → lanjut Langkah 2b.
- Argumen pertama match `^[0-9]{4}(-[0-9]{4})?(,[0-9]{4}(-[0-9]{4})?)*$` → **Mode A batch** → expand ke list kode → lanjut Langkah 2b (loop).
- Selain itu → **Mode B** (slug fitur) → skip ke Langkah 2d.

**Parse multi-kode**:
```bash
# Input: "0001-0003,0005,0007-0008"
# Output: KODE_LIST=(0001 0002 0003 0005 0007 0008)
```

Logic:
1. Split koma → list segment
2. Per segment, kalau format `NNNN-NNNN` → expand range (start ≤ end, swap kalau terbalik **atau** abort tergantung policy → kit pilih **abort** untuk safety)
3. Per segment, kalau format `NNNN` → push langsung
4. Dedupe + sort ascending
5. Validasi: max 20 kode. Lebih dari itu → abort:
   > ❌ Batch terlalu besar ({N} kode). Maksimal 20 per command. Split jadi beberapa run, atau pakai `--owasp=` untuk skip picker dan loop manual.

#### 2b. Resolve kode test → folder hasil (Mode A only)

**Loop per kode** dalam `KODE_LIST`. Untuk setiap kode:

```bash
KODE="0001"  # dari iterasi
MATCHES=$(ls -d results/tests/${KODE}-*-test 2>/dev/null)
COUNT=$(echo "$MATCHES" | grep -c .)
```

Skenario:
- **`COUNT == 0`** → folder tidak ada.
  - **Mode A single**: abort dengan pesan:
    > ❌ Tidak ditemukan folder `results/tests/${KODE}-*-test/`. Jalankan `/imp.implement` dulu untuk test ini.
  - **Mode A batch**: skip kode ini + warn di summary, lanjut kode berikutnya. Kalau **semua** kode di batch tidak ada folder → abort.
- **`COUNT == 1`** → ambil folder, extract slug fitur:
  ```bash
  RESULTS_FOLDER=$(echo "$MATCHES" | head -1)
  FITUR_SLUG=$(basename "$RESULTS_FOLDER" | sed -E 's/^[0-9]+-//; s/-test$//')
  ```
- **`COUNT > 1`** → multi-match.
  - **Mode A single**: tampilkan list interactive, user pilih nomor:
    ```
    ⚠️ Ditemukan {N} folder dengan kode {KODE}:
      1. results/tests/0001-login-test (modified: 2026-05-01)
      2. results/tests/0001-login-rerun-test (modified: 2026-05-03)

    Pilih nomor [1/2] atau ketik 'cancel':
    ```
  - **Mode A batch**: auto-pilih sesuai flag `--prefer=` (default `newest` by mtime). Tampilkan info di summary kode mana yang dipilih.

Hasil: list `[(KODE, RESULTS_FOLDER, FITUR_SLUG), ...]` untuk lanjut ke Langkah 2c.

#### 2c. Extract konteks fitur + OWASP category picker (Mode A only)

> **Penting**: TC e2e di test-report.md **bukan** target audit security — TC e2e itu untuk verify happy path / validation functional. Yang di-pilih user di sini adalah **kategori OWASP** yang relevan untuk fitur. TC e2e dipakai sebagai **konteks** (extract endpoint, form fields, auth flow), bukan unit pemilihan.

##### Batch mode preamble (kalau multi-kode)

Kalau `KODE_LIST` punya >1 kode, tampilkan **batch summary** dulu sebelum picker per-fitur:

```
📋 Batch security audit ({N} fitur):
  1. 0001-login-test       — fitur: login,    TC count: 5
  2. 0002-checkout-test    — fitur: checkout, TC count: 7
  3. 0003-profile-test     — fitur: profile,  TC count: 4
  4. 0004-admin-test       — fitur: admin,    TC count: 8

Mode pilihan kategori OWASP:
  [a] Per-fitur — interactive picker untuk setiap fitur (granular, tapi {N}× confirm)
  [b] Apply same — pilih kategori sekali, apply ke semua {N} fitur (cepat)
  [c] Auto-suggest — agent decide kategori per fitur berdasarkan konteks (paling cepat)
  [d] Cancel

Pilih [a/b/c/d]:
```

- **`a`** (per-fitur): loop ke setiap kode → tampilkan Step 1 + Step 2 + Step 3 + Step 4 (confirm) per fitur. User effort tinggi tapi granular.
- **`b`** (apply same): tampilkan picker OWASP **sekali** (Step 3 tanpa konteks spesifik fitur, pakai general suggestion). Hasilnya di-apply ke semua kode dalam batch. Step 1 + Step 2 di-skip per-fitur (cuma extract konteks untuk parameterize payload). Final confirm 1× untuk seluruh batch.
- **`c`** (auto-suggest): skip picker. Per fitur, agent decide kategori berdasarkan konteks (Step 2 mapping highly relevant). Final confirm 1× untuk seluruh batch dengan summary kategori per fitur.

Kalau flag `--owasp=A05,A07` dipakai → **auto pilih `b`** dengan kategori dari flag (skip prompt).

Single-kode (`KODE_LIST` cuma 1 kode) → skip preamble, langsung Step 1.

##### Step 1: Extract konteks dari source test

Baca `${RESULTS_FOLDER}/test-report.md` + `tests/<kode>-*.spec.ts`. Kalau salah satu tidak ada → abort dengan pesan minta jalankan `/imp.report` atau `/imp.implement` ulang.

Extract konteks ini (untuk infer OWASP yang relevan + jadi referensi di Reproduction Steps):

| Field | Cara extract |
|---|---|
| **Fitur slug** | dari nama folder (`results/tests/0001-login-test` → `login`) |
| **URL paths** | grep `page.goto(...)`, `toHaveURL(...)`, `request.<method>('/...')` di spec file |
| **HTTP methods + endpoint** | grep `request.post`, `request.put`, `request.delete`, `request.patch` di spec file |
| **Form fields** | grep `getByLabel`, `getByPlaceholder`, `fill()`, `<input name=...>` di spec + section "Testing Steps" di tabel test-report.md |
| **Auth required?** | `true` jika spec ada `await page.goto('/login')` + login flow di awal; `false` kalau langsung akses URL public |
| **TC IDs (referensi)** | grep row tabel `^\| TC[0-9]+-[PNE] \|` di test-report.md → simpan list TC ID untuk Reproduction Steps di security-report.md |
| **Special hint** | dari TC Negative & Edge — kalau ada TC seperti "rate limit", "brute force", "boundary value" → flag sebagai relevant signal |

Tampilkan extracted context ke user **sebelum** picker, supaya user bisa verify konteksnya benar:

```
📋 Konteks dari results/tests/0001-login-test/:

   Fitur:           login
   URL paths:       /login, /dashboard
   Endpoints:       POST /api/login (inferred dari request.post)
   Form fields:     email, password, remember_me
   Auth required:   no (login adalah entrypoint)
   TC referenced:   TC01-P, TC02-N, TC03-N, TC04-N, TC05-E (5 TC dari source)
   Signal:          TC03-N "rate limit?" → A07 highly relevant
```

##### Step 2: Auto-suggest kategori OWASP berdasarkan konteks

Mapping berdasarkan **fitur keyword + URL path + form fields + signal**:

| Konteks signal | OWASP highly relevant |
|---|---|
| Login form, auth flow | A01, A05, A06 (rate limit), A07 |
| Search/filter form | A05 (XSS, SQLi di query) |
| Upload form / file input | A05, A06, A08 (deserialization) |
| API endpoint dengan `:id` di path | A01 (IDOR) |
| Admin/role-based path (`/admin`, `/settings`) | A01 (Broken Access) |
| Payment/checkout flow | A01 (termasuk SSRF di payment gateway), A06, A08, A10 (callback/timeout pembayaran) |
| Profile/user account | A01 (IDOR), A07 |
| Form apapun | A05 (selalu relevant), A02 (security headers) |
| TC Negative/Edge mention "rate limit", "brute force", "lock" | A06, A07 boost |
| TC Negative mention "validation error", "invalid format" | A05, A06 boost |

Kalau flag `--owasp=A05,A07` dipakai, **skip picker**, langsung pakai kategori dari flag.

##### Step 3: Tampilkan picker — kategori OWASP, BUKAN TC

```
📋 Pilih kategori OWASP Top 10:2025 untuk audit fitur "login":

   ⭐ = highly relevant berdasarkan konteks; (n tests) = perkiraan jumlah test case yang akan di-generate

  1. ⭐ A01 — Broken Access Control (3-6 tests)
       IDOR, privilege escalation, missing auth check; SSRF kalau endpoint accept URL input (dulu A10:2021)
  2.    A02 — Security Misconfiguration (3 tests)
       Security headers (CSP, HSTS, X-Frame-Options), error verbosity, default creds
  3.    A03 — Software Supply Chain Failures (1 test)
       Script/CSS pihak ketiga tanpa Subresource Integrity, header versi server. SCA/SBOM/pipeline di luar black-box → imp-claude-kit /imp.security
  4.    A04 — Cryptographic Failures (2-3 tests)
       Password storage, session cookie attributes (Secure/HttpOnly/SameSite)
  5. ⭐ A05 — Injection (5-8 tests)
       SQL injection di email/password, XSS di error message, command injection
  6. ⭐ A06 — Insecure Design (2-4 tests)
       Missing rate limit, no CAPTCHA, weak password policy
  7. ⭐ A07 — Authentication Failures (5-7 tests)
       Brute force, session fixation, credential stuffing, weak token
  8.    A08 — Software or Data Integrity Failures (2 tests)
       Insecure deserialization, missing integrity check, CSRF
  9.    A09 — Security Logging & Alerting Failures (2 tests)
       Failed login tidak ter-log, sensitive data di log
  10.   A10 — Mishandling of Exceptional Conditions (2-4 tests)
       Fail-open saat SSO/OSS/TTE/SIMPONI timeout, kegagalan sebagian aksi massal, 500 dengan stack trace

  Nomor pilihan = nomor kategori (1 = A01 … 10 = A10).

  11. [All highly relevant] — pilih semua yang ⭐ (= 1, 5, 6, 7)
  12. [All categories] — audit semua A01–A10 (long runtime, ~30+ tests)
  13. [Custom] — input area spesifik yang tidak di-cover di list

Pilih kategori:
  - Single: `1` atau `3`
  - Multi: `1,3,7` (koma)
  - Range: `1-4` atau `1,3-5` (campuran)
  - Shortcut: `11` (highly relevant), `12` (semua), `13` (custom)
  - Batal: `cancel`
```

Validasi input:
- Parse koma + range → list nomor unik. Cek nomor valid (1-13).
- Kalau `11` → expand ke kategori bertanda ⭐ (auto-suggest dari Step 2).
- Kalau `12` → semua A01–A10 (A03 hanya cek SRI & header versi; SCA/SBOM out-of-scope kit ini).
- Kode `--owasp` / pilihan memakai **OWASP Top 10:2025**. Kalau user mengetik kode 2021 (mis. dari laporan lama "A03 Injection", "A10 SSRF") → tampilkan peta di skill `security-testing-patterns` section "Peta OWASP Top 10 2021 → 2025" dan konfirmasi kategori yang dimaksud sebelum lanjut.
- Kalau `13` (Custom) → prompt input area:
  ```
  📝 Custom area — deskripsikan area yang mau di-audit:
  Format: "kategori OWASP + endpoint/form + payload spesifik"
  Contoh: "A05 — coba SQL injection time-based di field 'remember_me'"
  >
  ```
  Input ini akan jadi 1 test case tambahan di spec dengan label `SECxx-CUSTOM`.
- Kalau invalid → re-prompt max 3x, kemudian abort.

##### Step 4: Confirm step

Wajib tampilkan **Source** (input) dan **Output** (file yang akan dibuat) supaya user paham penomoran berbeda dan tidak collision.

**Single-kode (Mode A single)**:
```
✅ Audit plan untuk fitur "login":
   Kategori OWASP terpilih: A01, A05, A07 (3 kategori)
   Estimated test count: 13-20 security test cases
   Estimated runtime: ~3-5 menit

📂 Source (functional test, untuk konteks):
   results/tests/0001-login-test/test-report.md
   tests/0001-login-test.spec.ts
   TC referenced: TC01-P, TC02-N, TC03-N, TC04-N, TC05-E
   → kode test source = 0001 (input dari Anda)

📝 Output (security audit baru):
   tests/security/0003-login-security.spec.ts
   results/securities/0003-login-security/security-report.md
   → NNNN security = 0003 (auto-increment di tests/security/)

ℹ️  Catatan:
   - TC functional di source (TC01-P dst.) BUKAN target audit. Mereka cuma jadi
     konteks (endpoint, form fields, flow) + referenced di Reproduction Steps.
   - Test case security yang di-generate akan punya ID baru: SEC01-A01, SEC02-A05,
     dst. — independen dari TC source.
   - Penomoran security (0003) ≠ kode test source (0001) — increment terpisah.

Lanjut? [yes/edit/cancel]
  yes  → generate spec
  edit → kembali ke menu pilih kategori
  cancel → abort
```

**Multi-kode (Mode A batch)**:
```
✅ Batch audit plan ({N} fitur):

  Source → Output (kategori OWASP):
  1. 0001-login-test     → 0003-login-security      (A01, A05, A07)
  2. 0002-checkout-test  → 0004-checkout-security   (A01, A06, A08, A10)
  3. 0003-profile-test   → 0005-profile-security    (A01, A07)
  4. 0004-admin-test     → 0006-admin-security      (A01, A05, A07)

  Total estimated test count: ~50-70 security test cases
  Total estimated runtime: ~12-18 menit
  Mode: per-fitur (a) / apply same (b) / auto-suggest (c)

📝 Output:
   - 4 spec di tests/security/0003 sampai 0006
   - 4 report di results/securities/0003-login-security/, results/securities/0004-checkout-security/, dst.
   - 1 batch summary: results/securities/_batch-{TIMESTAMP}/batch-summary.md

ℹ️  Failure handling:
   - Default: kalau 1 spec fail di-execute, lanjut ke spec berikutnya.
   - Pakai --fail-fast untuk stop di error pertama.

Lanjut? [yes/edit/cancel]
  yes  → generate spec semua + run sequential
  edit → kembali ke batch mode preamble
  cancel → abort
```

#### 2d. Resolve nama file (kedua mode)

- **Mode A single**: `FITUR_SLUG` sudah di-resolve di Langkah 2b (mis. `login`).
- **Mode A batch**: `FITUR_SLUG` per kode dari Langkah 2b. Auto-generate nama file **per kode** dengan NNNN security yang increment **sequential** dalam batch.
- **Mode B**: `<fitur-atau-endpoint>` di-slugify untuk filename (mis. `login`, `api-users`).

Auto-generate nama file:
```
tests/security/<NNNN>-<FITUR_SLUG>-security.spec.ts
```
- NNNN = 4-digit zero-padded auto-increment dari max existing di `tests/security/` (kalau kosong → `0001`).
- **Batch mode**: kalau max existing = 2, dan batch generate 4 spec, NNNN-nya `0003, 0004, 0005, 0006` (sequential, tidak skip).
- Folder hasil: `./results/securities/<nama-file-tanpa-.spec.ts>/`.

**Batch summary folder** (Mode A batch only):
- `./results/securities/_batch-<YYYYMMDD>-<HHMM>/batch-summary.md` — aggregate report cross-feature
- Format: tabel daftar audit, status, severity count, link ke report masing-masing

Validasi: kalau folder `tests/security/` belum ada → buat.

**Cross-reference (Mode A)**: simpan list `[(KODE, RESULTS_FOLDER, FITUR_SLUG, TC_REFERENCED, OWASP_CATEGORIES, OUTPUT_NNNN), ...]` untuk dipakai di Langkah 9 (security-report.md per fitur) + Langkah 9b (batch-summary.md).

### 3. Reconnaissance — capture target context

#### 3a. Identify endpoints/forms

**Mode A (kode test)**: konteks sudah di-extract di Langkah 2c Step 1 (URL paths, endpoints, form fields, auth flow). Re-use hasil itu — tidak perlu parse ulang. Kalau user kasih custom scope (option [13]) atau scope override di argumen kedua, **tambahkan** ke konteks (jangan replace).

**Mode B (slug fitur)**: parse scope deskripsi `$ARGUMENTS` untuk extract:
- Form fields (input names)
- URL endpoints (path + query params)
- HTTP methods (GET, POST, PUT, DELETE)
- Authentication required? (dari basic auth state + login flow)

#### 3b. Capture HTML page

Kalau halaman target belum ada di `pages/<name>.html` → invoke agent **qa-page-capturer** untuk capture.

#### 3c. Capture HTTP headers (untuk A04 + A02 check)

```bash
curl -sI {baseURL} | head -30
```

Identify:
- Server header (info disclosure)
- Security headers (CSP, HSTS, X-Frame-Options, dll)
- Cookie attributes (Secure, HttpOnly, SameSite)

### 4. Generate spec security-focused

File: `tests/security/<NNNN>-<FITUR_SLUG>-security.spec.ts`

**Mode A**: generate test case **hanya** untuk **kategori OWASP yang user pilih** di Langkah 2c Step 3. Konteks (URL paths, form fields, auth flow) dipakai untuk parameterize payload. Misal:
- User pilih A05 + A07 untuk fitur login → generate `test.describe('A05 — Injection')` + `test.describe('A07 — Auth Failures')` dengan multiple SEC test per kategori, pakai endpoint + form fields dari konteks.
- TC functional di source (TC01-P, TC02-N, dst.) **bukan** target audit — tapi **referenced** di Reproduction Steps di security-report.md (mis. "Ikuti flow login dari TC01-P, ganti payload email dengan `admin'--`").

**Mode B**: generate test case per kategori OWASP yang relevan dengan scope deskripsi (semua kategori default kalau user tidak filter via `--owasp=`).

**WAJIB** load skill **security-testing-patterns** untuk dapat payload library + detection pattern. Setiap kategori OWASP punya **3-8 SEC test** dari payload library — bukan 1 SEC per TC functional.

Struktur spec:

```typescript
import { test, expect } from '@playwright/test';
import { credentials } from '../fixtures/credentials';

test.describe('Security Audit — {fitur} (OWASP Top 10)', () => {

  test.describe('A01 — Broken Access Control', () => {
    test('SEC01-A01 IDOR di endpoint /api/users/:id', async ({ page, request }) => {
      // Login sebagai user A
      // Coba akses resource user B
      // Expect: 403 atau 404, BUKAN 200 dengan data B
    });
    // ... more SEC0X-A01 tests
  });

  test.describe('A05 — Injection (SQL + XSS)', () => {
    test('SEC0X-A05 Login form rentan SQL injection (admin\'--)', async ({ page }) => {
      await page.goto('/login');
      await page.getByLabel('Email').fill("admin'--");
      await page.getByLabel('Password').fill('anything');
      await page.getByRole('button', { name: 'Masuk' }).click();
      // Expect: tetap di /login, BUKAN sukses ke /dashboard
      await expect(page).toHaveURL(/\/login/);
    });

    test('SEC0X-A05 Search input rentan reflected XSS', async ({ page }) => {
      let dialogTriggered = false;
      page.on('dialog', async (dialog) => {
        dialogTriggered = true;
        await dialog.dismiss();
      });
      await page.goto('/search?q=<script>alert(1)</script>');
      await page.waitForLoadState('networkidle');
      expect(dialogTriggered).toBe(false);
    });
    // ... more SEC0X-A05 tests
  });

  test.describe('A02 — Security Misconfiguration', () => {
    test('SEC0X-A02 Security headers (CSP, HSTS, X-Frame-Options) ada', async ({ page }) => {
      const response = await page.goto('/');
      const headers = response.headers();
      expect(headers['content-security-policy']).toBeTruthy();
      expect(headers['strict-transport-security']).toBeTruthy();
      expect(headers['x-frame-options']).toBeTruthy();
    });
  });

  test.describe('A07 — Auth Failures', () => {
    test('SEC0X-A07 Brute force login ada rate limit', async ({ page }) => {
      // Submit 10x login dengan password salah
      // Expect: di percobaan ke-N, dapat 429 / CAPTCHA / account lock
    });
    // ...
  });

  // ... lanjut per kategori OWASP yang relevan dengan scope
});
```

**Aturan code**:
- Pakai role-based locator (lihat skill `playwright-authoring`)
- Pakai `test.step()` per langkah
- Screenshot untuk SETIAP finding (mis. response yang menunjukkan vuln) — beda dengan `/imp.implement` yang positive only
  - Format nama: `vuln-<TC-ID>-<label>.png`
- Kalau payload destructive → add comment `// DESTRUCTIVE: requires --destructive flag`

### 5. Eksekusi

**Single-kode**: 1 spec, 1 run. Loop max 3x retry untuk transient network error:
1. Buat folder `./results/securities/<test-name>/screenshots/` dan `videos/`
2. Jalankan **dengan config security** (bukan default):
   ```bash
   pnpm exec playwright test tests/security/<nama-file> --config=playwright.security.config.ts --project=chromium --reporter=list
   ```
   Output Playwright raw artifact akan masuk ke `test-results-security/` (bukan `test-results/`), HTML report ke `playwright-report-security/`.
3. Cek exit code:
   - **0** → semua test pass (= aplikasi safe untuk kategori yang di-test)
   - **non-zero** → ada test fail (= ada vulnerability ditemukan, atau ada bug di test code)
4. **Beda dari `/imp.implement`**: di security testing, **test fail = finding** (= tujuan testing). Jangan retry untuk make-pass — fail itu signal ada vuln.

**Multi-kode (batch)**: loop sequential per spec yang di-generate.
1. Untuk setiap kode dalam batch, run Langkah 5 single-kode di atas.
2. **Failure handling**:
   - Default: kalau spec ke-N **execution error** (bukan test fail — execution error mis. timeout, syntax error), log error + lanjut ke spec ke-N+1.
   - Kalau `--fail-fast`: stop di execution error pertama, tidak run sisa batch.
   - **Test fail (vuln finding) bukan execution error** — itu hasil normal security testing, batch tetap lanjut.
3. Track per-spec status untuk batch-summary.md (Langkah 9b).
4. **Sequential, bukan parallel** — security testing parallel risiko bikin alert sistem target overlap.

Analyze hasil per spec:
- Test pass → kategori safe → status `Safe` di report
- Test fail → kategori vulnerable → status `Vulnerable`, capture detail untuk Reproduction Steps
- Test pass tapi response ambiguous (mis. dapat 200 tapi tidak yakin exploit sukses) → status `Suspicious`, suggest manual verify

### 6. Pindahkan & rename artifact

Sama dengan `/imp.implement` Langkah 6 — move + rename per TC ID. Format: `<SEC-ID>.webm`, `<SEC-ID>.zip`. Screenshot keep nama eksplisit (`vuln-<TC-ID>-<label>.png`).

**Sumber artifact**: `test-results-security/` (bukan `test-results/`). Filter folder yang prefix-nya match dengan spec security yang Anda jalankan (mis. `0003-login-security-...`). Sama aturan parallel-safety: jangan hapus folder `test-results-security/` — biarkan subfolder kosong yang tersisa.

### 7. Upload screenshots ke S3

S3 mandatory (sama dengan `/imp.implement` Langkah 7). Run helper:
```bash
pnpm exec tsx tests/support/helpers/s3-upload.ts <test-name> securities
```

Tulis `screenshots.json` dengan mapping URL S3.

### 8. Severity scoring per finding

Untuk setiap test fail (Vulnerable finding):
- Match kategori OWASP → assign baseline severity (lihat rubric di skill `security-report-template`)
- Adjust based on context:
  - SQL injection di login form (auth bypass) → Critical
  - SQL injection di search yang cuma read public data → High
  - XSS di field admin-only → Medium (limited scope)
  - XSS di public form (anyone bisa post) → High (stored XSS)
- Assign CVSS score range (mis. Critical = 9.0-10.0, pilih based on impact)

### 9. Generate security-report.md

File: `./results/securities/<test-name>/security-report.md`

**WAJIB ikut struktur persis** dari skill **security-report-template** (load skill itu — baca section "Aturan Strict" + "Template lengkap"). Aturan:

1. **Copy seluruh struktur** — tidak boleh skip section.
2. **Group findings by severity** (Critical → Low).
3. **Setiap Vulnerable finding** wajib punya: ID, OWASP cat, CVSS score, Reproduction Steps, Payload, Impact, Evidence (URL S3 screenshot dari `screenshots.json`), Remediation, References.
4. **Mask sensitive data** di Appendix HTTP logs (real email → `user@example.com`, password → `<REDACTED>`).
5. **Cross-reference (Mode A only)**: tambah section "Related Functional Test" di awal report dengan format:
   ```markdown
   ## Related Functional Test

   - **Source test**: `results/tests/0001-login-test/test-report.md`
   - **Spec asal**: `tests/0001-login-test.spec.ts`
   - **TC referenced** (sebagai konteks, bukan target audit): TC01-P, TC02-N, TC03-N, TC04-N, TC05-E
   - **OWASP kategori di-audit**: A01, A05, A07
   - **Konteks extracted**: endpoint `POST /api/login`, form fields `email`/`password`/`remember_me`
   ```
   Catatan: TC functional di-list sebagai **konteks** (audit men-derive endpoint/form/flow dari mereka), **bukan** target audit. Setiap finding security punya ID independen (`SEC01-A05`, dst.).
6. **Batch member (Mode A batch only)**: kalau audit ini bagian dari batch, tambah field "Batch ID":
   ```markdown
   - **Batch ID**: `batch-security-20260504-1430` (audit 2 dari 4 dalam batch)
   - **Batch summary**: `results/securities/_batch-20260504-1430/batch-summary.md`
   ```

### 9b. Generate batch-summary.md (Mode A batch only)

File: `./results/securities/_batch-<YYYYMMDD>-<HHMM>/batch-summary.md`

Struktur:

```markdown
# Batch Security Audit Summary

**Batch ID**: batch-security-20260504-1430
**Tanggal**: 2026-05-04 14:30 WIB
**Tester**: {tester_name}
**Authority**: ✅ Confirmed (untuk 4 fitur dalam batch)
**Mode pilihan**: per-fitur / apply same / auto-suggest

## Daftar Audit

| # | Source | Output | Kategori OWASP | Status | Critical | High | Medium | Low |
|---|--------|--------|----------------|--------|----------|------|--------|-----|
| 1 | 0001-login-test | 0003-login-security | A01, A05, A07 | ✅ Done | 1 | 2 | 0 | 1 |
| 2 | 0002-checkout-test | 0004-checkout-security | A01, A06, A08, A10 | ✅ Done | 0 | 1 | 3 | 2 |
| 3 | 0003-profile-test | 0005-profile-security | A01, A07 | ⚠️ Partial | 0 | 0 | 2 | 1 |
| 4 | 0004-admin-test | 0006-admin-security | A01, A05, A07 | ❌ Execution Error | - | - | - | - |

**Aggregate Findings (cross-feature)**:
- 🔴 Critical: 1
- 🟠 High: 3
- 🟡 Medium: 5
- 🟢 Low: 4

## Per-Audit Reports

1. [login-security](../0003-login-security/security-report.md)
2. [checkout-security](../0004-checkout-security/security-report.md)
3. [profile-security](../0005-profile-security/security-report.md)
4. [admin-security](../0006-admin-security/security-report.md) — execution error: {error message}

## Cross-Feature Patterns (kalau ada)

{Auto-generate kalau ada pattern di-detect: misal A05 SQL injection di multiple fitur → suggest backend ORM audit.}

## Catatan

- Penomoran security (0003-0006) increment **sequential** dalam batch.
- Audit yang execution error (`#4`) bisa di-rerun standalone: `/imp.security 0004 --owasp=A01,A05,A07`.
```

Aturan:
- 1 file per batch run (timestamp unik).
- Aggregate severity count dari semua audit.
- Cross-feature pattern detection: kalau OWASP category sama muncul vuln di >2 fitur → flag di section "Cross-Feature Patterns" dengan rekomendasi.

### 10. Update devlog QA

Load skill **sop-devlog-qa** (terutama section "Aturan Parallel-Safe" — wajib dipatuhi kalau ada sesi audit/implement lain jalan paralel). Tambah section khusus security:

- Tabel "Security Audit": tanggal, fitur, finding count per severity, status overall
- Section "Security Findings" dengan link ke `security-report.md`

**Parallel-safe**: Read fresh sebelum Edit, pakai Edit tool (bukan Write), retry max 3x kalau anchor stale. Jangan overwrite full file.

### 11. Update CLAUDE.md (kalau ada perubahan struktural)

- **Selalu update**: section "Security Audit History" — tambah row untuk audit baru.
- Format: `| Date | Feature | Critical | High | Medium | Low | Status |`

**Parallel-safe**: pakai Edit tool dengan anchor unik (date + feature row Anda). Read fresh `CLAUDE.md` sebelum Edit. Kalau Edit gagal karena anchor stale, re-Read & retry max 3x. Jangan Write full file.

### 12. Lapor ke user

```
🔐 SECURITY AUDIT SELESAI: tests/security/<nama-file>

Findings Summary:
  🔴 Critical: {N}
  🟠 High:     {N}
  🟡 Medium:   {N}
  🟢 Low:      {N}
  ℹ️  Info:    {N}

Status keseluruhan: {Vulnerable / Mostly Safe / Safe / Needs Review}

Output:
✅ Spec: tests/security/<nama-file>.spec.ts
✅ Report: ./results/securities/<test-name>/security-report.md (CONFIDENTIAL — handle dengan hati-hati)
✅ Screenshots: {N} uploaded ke S3
✅ Videos (1 per TC): ./results/securities/<test-name>/videos/
✅ Devlog: docs/devlogs/<YYYYMMDD>-<branch>.md
✅ CLAUDE.md: section "Security Audit History" updated

⚠️  CONFIDENTIALITY: Report ini berisi vulnerability detail. JANGAN share via channel public.
   Patch dulu sebelum disclose detail ke audience luas (responsible disclosure).

Langkah selanjutnya:
- Review report dengan dev team — prioritas Critical & High
- Setelah fix, jalankan ulang /imp.security <kode|fitur> untuk verify (regression)
- Untuk dependency vuln scan: pakai `imp-claude-kit` /imp.security (kit dev)
- Lapisan di luar black-box app ini manual via skill guide: `codebase-security-guide` (SAST/SCA source code), `dev-phase-security-guide` (threat model + pre-commit + security unit test), `security-pentest-guide` (recon bertool: nmap/sqlmap/nikto/ZAP), `network-security-guide` (port scan + OSINT infra L3–L7), `server-security-guide` (hardening host CIS/STIG)
```

**Mode A single** tampilkan tambahan info di section Output:
```
✅ Cross-reference (konteks): results/tests/0001-login-test/test-report.md
   OWASP categories audited: A01, A05, A07
   TC referenced (sebagai konteks): TC01-P, TC02-N, TC03-N, TC04-N, TC05-E
```

**Mode A batch** tampilkan summary cross-feature, bukan single:
```
🔐 BATCH SECURITY AUDIT SELESAI ({N} fitur)

Aggregate Findings (cross-feature):
  🔴 Critical: {sum}
  🟠 High:     {sum}
  🟡 Medium:   {sum}
  🟢 Low:      {sum}

Per-fitur summary:
  1. ✅ login    — 1C, 2H, 0M, 1L
  2. ✅ checkout — 0C, 1H, 3M, 2L
  3. ⚠️ profile — 0C, 0H, 2M, 1L (1 SEC test skipped)
  4. ❌ admin    — execution error (run ulang: /imp.security 0004 --owasp=...)

Output:
✅ {N} spec di tests/security/0003 sampai 0006
✅ {N} report di results/securities/<NNNN>-<fitur>-security/
✅ Batch summary: results/securities/_batch-{TIMESTAMP}/batch-summary.md
✅ Devlog updated
✅ CLAUDE.md updated ({N} row baru di Security Audit History)

⚠️  CONFIDENTIALITY: Semua report berisi vulnerability detail. Handle hati-hati.

Langkah selanjutnya:
- Review batch summary dulu untuk cross-feature patterns
- Re-run audit yang execution error (kalau ada)
- Patch Critical & High prioritas sebelum next regression run
```

## Aturan
- **TC functional ≠ target audit security** — TC e2e dipakai sebagai **konteks** (extract endpoint, form, flow), bukan unit pemilihan. User pilih **kategori OWASP**, bukan TC. Setiap kategori → multiple SEC test dari payload library.
- **Multi-kode batch** — max 20 kode per command. Sequential execution (bukan parallel) untuk hindari alert overlap. Default lanjut kalau 1 spec error; pakai `--fail-fast` untuk stop di error pertama.
- **Authority confirm 1× untuk batch** — di Langkah 1a, sebut explicit "untuk N fitur dalam batch" supaya audit trail jelas.
- **Mode A (kode test) recommended kalau test functional sudah ada** — auto-extract konteks fitur dari source test. Mode B (slug fitur) untuk audit ad-hoc tanpa test functional asal.
- **Mode A: pemilihan kategori OWASP wajib confirmed** — user explicitly pilih (atau pakai shortcut `[All highly relevant]`/`[All categories]`).
- **Authority WAJIB** — kalau user tidak punya izin tertulis, abort di Langkah 1a. Tidak ada bypass.
- **Production hard-block** — kecuali `--force-prod` dengan extra confirm "I UNDERSTAND THE RISK".
- **Destructive opt-in** — payload destructive HANYA aktif dengan `--destructive` flag.
- **Report = CONFIDENTIAL** — handle dengan hati-hati, mask sensitive data, recommend encrypted channel untuk distribusi.
- **No bypass detection** — kalau target punya WAF/IDS yang block test, lapor sebagai positive finding (security control bekerja). Jangan coba evasion.
- **Test fail = finding (bukan bug)** — beda dengan `/imp.implement`. Jangan retry untuk make-pass.
- **Severity konsisten** — pakai rubric dari skill `security-report-template`. Jangan freestyle.
- **OWASP Top 10:2025** — standar yang dipakai. Update kalau OWASP rilis versi baru.
- **Scope = black-box app (Layer 7) saja** — lapisan lain punya skill guide manual, bukan dicakup command ini: `codebase-security-guide` (SAST/SCA), `dev-phase-security-guide` (shift-left/threat model/hook), `security-pentest-guide` (recon bertool + 6-fase), `network-security-guide` (infra L3–L7), `server-security-guide` (hardening host). Load skill terkait saat audit lapisan itu.
- **Test data lifecycle** — security audit umumnya **tidak Create real data** (payload malicious expected di-reject aplikasi). Tapi kalau `--destructive` flag aktif **dan** aplikasi vulnerable (payload sukses Create/Update/Delete), data residual mungkin nyangkut. Cleanup manual via UI admin recommended setelah audit selesai — out-of-scope auto-generate.
