# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-15 10:45, version 1)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0003-landing-hapus-daftar-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).

## TITLE NAME
Testing menu Landing Page LMS PPKB — Takeout tombol Daftar

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-15

## Status
✅ FINAL — Test Completed

## Group Menu
Landing Page (publik)

## Description
Memastikan tombol/menu Daftar tidak lagi tampil di landing page LMS PPKB (desktop & mobile), akses login via SSO SIAGA tetap berjalan, dan route registrasi langsung tidak menampilkan form pendaftaran.

## Pre-Condition
1. Akses landing page `https://ppkb-pai.internal.impstudio.id/` sebagai pengunjung (belum login)
2. Tidak perlu login — halaman publik

## User Role
Pengunjung (guest / belum login)

## User Login Data
username: -
password: -

## Test Data
Tidak ada data input. Route yang dipakai: `/` (landing), `/accounts/login/` (login), `/accounts/signup/` (route registrasi langsung), `/accounts/siaga/login/?process=login` (SSO SIAGA).

**Lifecycle**: not needed (no POST data)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | 7.1s (9 test, 2 worker) |
| **Total Test Cases** | 9 |
| **Browser** | Chromium (Desktop Chrome; viewport per TC: desktop 1280x720, tablet 768x1024, mobile 390x844) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-15 |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 9 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **9** |

**Result**: 9 dari 9 test case lulus (100%).

## Tiket / Reference
[#00162M](https://sentric.impstudio.id/ticket/00162M/)

## Tracker
Change Request

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC01-P | Landing desktop | Tombol Daftar tidak tampil di navbar, hero, dan footer (desktop) | Verifikasi tidak ada elemen Daftar di seluruh area landing page pada viewport desktop | 1. Buka `/` pada viewport desktop (1280x720)<br>2. Cek navbar<br>3. Cek konten utama / hero<br>4. Scroll ke footer dan cek footer | Tidak ada tombol/link dengan teks "Daftar" di navbar, hero, maupun footer. Tidak ada link `href` yang mengarah ke `/accounts/signup/` | Hasilnya sama | 2.4s | Positive | Pass |
| TC02-P | Landing desktop | Tombol Login/Masuk via SIAGA tetap tampil | Verifikasi akses login tidak ikut hilang setelah Daftar dihapus | 1. Buka `/` pada viewport desktop<br>2. Cek link login di navbar | Link Login/Masuk (`navbar-link-account-login`) tampil dan mengarah ke halaman login | Hasilnya sama | 2.1s | Positive | Pass |
| TC03-P | Landing mobile | Tombol Daftar tidak tampil di navbar, hero, dan footer (mobile) | Verifikasi elemen Daftar tidak muncul di viewport mobile, termasuk menu hamburger | 1. Buka `/` pada viewport mobile (390x844)<br>2. Buka menu hamburger (`navbar-btn-menu`)<br>3. Cek isi menu mobile<br>4. Scroll ke footer | Tidak ada tombol/link "Daftar" di navbar mobile, menu hamburger, hero, maupun footer. Layout tetap rapi (tidak ada ruang kosong/bergeser) | Hasilnya sama | 1.3s | Positive | Pass |
| TC04-P | Alur login SSO | Login via SIAGA tetap dapat diakses dari landing | Verifikasi alur SSO SIAGA tidak terpengaruh perubahan | 1. Buka `/`<br>2. Klik Login/Masuk di navbar<br>3. Pada halaman login, klik tombol login SIAGA PAI (`account-login-link-siaga`) | Pengunjung diarahkan ke `/accounts/siaga/login/?process=login` (halaman SSO SIAGA), tidak error | Hasilnya sama | 1.4s | Positive | Pass |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC05-N | Route registrasi langsung | Akses `/accounts/signup/` via URL tidak menampilkan form pendaftaran | Verifikasi registrasi mandiri tetap tertutup bila diakses langsung lewat URL | 1. Buka `/accounts/signup/` langsung via URL | Form registrasi tidak tampil. Halaman menampilkan "Pendaftaran Ditutup" dengan arahan login SIAGA PAI, atau redirect ke landing/login. Tidak ada error 500 | Hasilnya sama | 0.6s | Negative | Pass |
| TC06-N | Route registrasi langsung | Route registrasi alternatif tidak tersedia | Verifikasi route tebakan lain tidak membuka form pendaftaran | 1. Buka `/register/`<br>2. Buka `/daftar/` | Kedua route mengembalikan 404 (bukan form pendaftaran) | Hasilnya sama | 0.3s | Negative | Pass |
| TC07-N | Link registrasi lain | Tidak ada link ke registrasi di halaman login | Ticket mensyaratkan tidak ada link/CTA lain yang mengarah ke registrasi. Temuan awal: halaman login masih memuat link "Daftar" (`account-login-link-account-signup` → `/accounts/signup/`) | 1. Buka `/accounts/login/`<br>2. Cek keberadaan link/teks "Daftar" dan `href` ke `/accounts/signup/` | Tidak ada link "Daftar" di halaman login. **Catatan: diperkirakan FAIL — perlu konfirmasi ke developer apakah halaman login termasuk scope tiket** | Hasilnya sama. Link Daftar sudah tidak ada di halaman login live (temuan awal berasal dari capture HTML lama 2026-12-14 yang sudah usang) | 0.8s | Negative | Pass |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|
| TC08-E | Viewport tablet | Tombol Daftar tidak tampil di viewport tablet | Verifikasi pada breakpoint tengah (antara desktop dan mobile) elemen Daftar tidak muncul | 1. Buka `/` pada viewport tablet (768x1024)<br>2. Cek navbar dan menu<br>3. Scroll ke footer | Tidak ada tombol/link "Daftar" di navbar, menu, maupun footer. Layout tidak rusak | Hasilnya sama | 0.9s | Edge Case | Pass |
| TC09-E | Konsistensi seluruh halaman publik | Tidak ada link ke registrasi di halaman publik lain | Verifikasi tidak ada link `/accounts/signup/` di halaman daftar kursus dan halaman statis | 1. Buka `/courses/`<br>2. Buka `/tentang/`<br>3. Cek semua `href` pada tiap halaman | Tidak ada link yang mengarah ke `/accounts/signup/` di kedua halaman | Hasilnya sama | 0.8s | Edge Case | Pass |

---

## Test Coverage Analysis

### Functional Coverage
✅ **Landing desktop** - Tombol Daftar tidak tampil di navbar/hero/footer (TC01-P)
✅ **Akses login** - Login/Masuk dan SSO SIAGA tetap tersedia (TC02-P, TC04-P)
✅ **Landing mobile** - Tombol Daftar tidak tampil di menu hamburger dan footer (TC03-P)
✅ **Route registrasi langsung** - `/accounts/signup/`, `/register/`, `/daftar/` (TC05-N, TC06-N)
✅ **Link registrasi lain** - Halaman login dan halaman publik lain (TC07-N, TC09-E)

### Technical Coverage
✅ **Responsive viewport** - Desktop 1280x720, tablet 768x1024, mobile 390x844 (TC01-P, TC03-P, TC08-E)
✅ **Link integrity** - Cek `href` ke `/accounts/signup/` (bukan hanya teks)
✅ **HTTP response** - Status route registrasi (200 halaman "Pendaftaran Ditutup" / 404)

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (4 total)

#### TC01-P — Tombol Daftar tidak tampil di navbar, hero, dan footer (desktop)

**Expected Result**: Tidak ada tombol/link "Daftar" dan tidak ada link ke `/accounts/signup/` di landing desktop.

![Landing desktop tanpa tombol Daftar](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0003-landing-hapus-daftar-test/screenshots/positive-01-landing-desktop-no-daftar.png)
_Step 1: Landing page desktop (full page) tanpa tombol Daftar_

#### TC02-P — Tombol Login/Masuk via SIAGA tetap tampil

**Expected Result**: Link Login/Masuk tampil di navbar dan mengarah ke halaman login.

![Navbar dengan link Login](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0003-landing-hapus-daftar-test/screenshots/positive-02-navbar-login-visible.png)
_Step 1: Navbar desktop menampilkan link Login_

#### TC03-P — Tombol Daftar tidak tampil di navbar, hero, dan footer (mobile)

**Expected Result**: Tidak ada tombol/link "Daftar" di landing mobile, termasuk menu hamburger.

![Landing mobile tanpa tombol Daftar](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0003-landing-hapus-daftar-test/screenshots/positive-03-landing-mobile-no-daftar.png)
_Step 1: Landing page mobile (full page, menu hamburger terbuka) tanpa tombol Daftar_

#### TC04-P — Login via SIAGA tetap dapat diakses dari landing

**Expected Result**: Tombol login SIAGA PAI tampil di halaman login dan SSO tidak error.

![Halaman login dengan tombol SIAGA](https://minio.internal.impstudio.id/project-monitoring/qa-testing/Riyaki15/ppkb-claude/0003-landing-hapus-daftar-test/screenshots/positive-04-login-siaga-link.png)
_Step 1: Halaman login menampilkan tombol login SIAGA PAI_

_(Negative & Edge Case tidak ditampilkan di section ini — verify cukup via assertion. Kalau test fail, Playwright auto-screenshot tersimpan di `test-results/` lewat config `screenshot: "only-on-failure"`.)_

---

## Test Execution Details

### TC01-P: Tombol Daftar tidak tampil (desktop) (2.4s)
**Step-by-Step Execution:**
1. ✅ Buka `/` viewport 1280x720, footer ter-render
2. ✅ Tidak ada link/button bernama "Daftar"
3. ✅ Tidak ada `a[href*="/accounts/signup"]`

**Performance**: Normal
**Reliability**: Stabil

### TC02-P: Login/Masuk tetap tampil (2.1s)
**Step-by-Step Execution:**
1. ✅ Buka `/` viewport desktop
2. ✅ `navbar-link-account-login` tampil dengan href `/accounts/login/`

**Performance**: Normal
**Reliability**: Stabil

### TC03-P: Tombol Daftar tidak tampil (mobile) (1.3s)
**Step-by-Step Execution:**
1. ✅ Buka `/` viewport 390x844
2. ✅ Buka menu hamburger bila tampil
3. ✅ Tidak ada elemen Daftar maupun link ke signup

**Performance**: Normal
**Reliability**: Stabil

### TC04-P: Login via SIAGA (1.4s)
**Step-by-Step Execution:**
1. ✅ Klik Login di navbar, URL menjadi `/accounts/login/`
2. ✅ Tombol SIAGA PAI tampil dengan href `/accounts/siaga/login/`
3. ✅ Request ke entri SSO mengembalikan status < 400 (tanpa mengikuti redirect)

**Performance**: Normal
**Reliability**: Stabil

### TC05-N: Akses `/accounts/signup/` (0.6s)
**Step-by-Step Execution:**
1. ✅ Status respons < 500
2. ✅ Tidak ada input password/email/username (tidak ada form registrasi)
3. ✅ Halaman "Pendaftaran Ditutup" tampil, tidak ada pesan error server

**Performance**: Normal
**Reliability**: Stabil

### TC06-N: Route alternatif (0.3s)
**Step-by-Step Execution:**
1. ✅ `/register/` mengembalikan 404
2. ✅ `/daftar/` mengembalikan 404

**Performance**: Normal
**Reliability**: Stabil

### TC07-N: Halaman login tanpa link registrasi (0.8s)
**Step-by-Step Execution:**
1. ✅ Form login tampil
2. ✅ Tidak ada link/button "Daftar" dan tidak ada link ke signup

**Performance**: Normal
**Reliability**: Stabil

### TC08-E: Viewport tablet (0.9s)
**Step-by-Step Execution:**
1. ✅ Buka `/` viewport 768x1024
2. ✅ Tidak ada elemen Daftar maupun link ke signup

**Performance**: Normal
**Reliability**: Stabil

### TC09-E: Halaman publik lain (0.8s)
**Step-by-Step Execution:**
1. ✅ `/courses/` tanpa link ke signup
2. ✅ `/tentang/` tanpa link ke signup

**Performance**: Normal
**Reliability**: Stabil

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `getByTestId('navbar-link-account-login')` (getByTestId) - link Login/Masuk di navbar
- `getByTestId('navbar-btn-menu')` (getByTestId) - tombol hamburger menu mobile
- `getByRole('link', { name: /^\s*daftar\s*$/i })` (getByRole) - memastikan tidak ada link Daftar (count = 0)
- `getByRole('button', { name: /^\s*daftar\s*$/i })` (getByRole) - memastikan tidak ada button Daftar (count = 0)
- `locator('a[href*="/accounts/signup"]')` (CSS) - memastikan tidak ada link ke registrasi (count = 0)
- `getByTestId('account-login-link-siaga')` (getByTestId) - tombol login SIAGA PAI di halaman login
- `getByTestId('account-login-form-account-login')` (getByTestId) - form login (TC07-N)
- `getByRole('heading', { name: /pendaftaran ditutup/i })` (getByRole) - halaman signup tertutup (TC05-N)

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: desktop 1280x720, tablet 768x1024, mobile 390x844
- Action timeout: 15000ms
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100%
- **Flakiness**: None detected
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety implemented
- ✅ Web-first assertions (auto-retrying) digunakan
- ✅ Role-based locators digunakan
- ✅ Screenshot documentation complete (positive only)
- ✅ Descriptive test names dan TC ID prefix

---

## Recommendations & Findings

### ✅ Strengths
1. Tombol Daftar sudah tidak ada di landing (desktop, tablet, mobile) dan di halaman login.
2. Login via SSO SIAGA tetap berfungsi.
3. Route registrasi langsung tertutup: `/accounts/signup/` menampilkan "Pendaftaran Ditutup" tanpa form, route tebakan lain 404.

### 🔍 Observations
1. `/accounts/signup/` tetap mengembalikan HTTP 200 dengan halaman "Pendaftaran Ditutup", bukan redirect. Tiket meminta keputusan penanganan route ini; perilaku saat ini aman, tapi perlu konfirmasi apakah ini keputusan akhir.
2. Capture HTML `pages/accounts_login.html` (2026-12-14) sudah usang dan masih memuat link Daftar. Perlu di-capture ulang bila dipakai untuk analisis locator.
3. TC04-P hanya memverifikasi entri SSO (redirect, tanpa mengikuti ke domain SIAGA); login SIAGA end-to-end tidak diuji.

### 💡 Potential Improvements
1. Tambahkan `data-testid` pada halaman "Pendaftaran Ditutup" agar locator tidak bergantung pada teks heading.
2. Pertimbangkan redirect `/accounts/signup/` ke halaman login sesuai opsi di tiket.

---

## Conclusion

Seluruh 9 test case lulus. Tombol/menu Daftar tidak lagi tampil di landing page LMS PPKB pada viewport desktop, tablet, dan mobile, serta tidak ada link ke registrasi di halaman login maupun halaman publik lain yang dicek.

### Key Results:
✅ Tidak ada elemen Daftar di navbar, hero, footer, maupun menu mobile
✅ Login/Masuk dan SSO SIAGA tetap tersedia
✅ Route registrasi langsung tidak menampilkan form pendaftaran

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket 00162M
- **Performance**: ✅ Setiap TC selesai < 3 detik
- **User Experience**: ✅ Layout landing tetap konsisten tanpa tombol Daftar

**Overall Status**: Siap untuk diterima (done) dari sisi QA, dengan satu catatan konfirmasi perilaku route `/accounts/signup/`.

---

**Test File Location**: `tests/e2e/0003-landing-hapus-daftar-test.spec.ts`
**Test Report Generated**: 2026-12-15
**QA Engineer**: Rakib
