---
name: user-guide-template
description: Template user guide Bahasa Indonesia (per-fitur + master index + complete edition print-ready) hasil konversi dari `./results/tests/<test>/test-report.md`. Pakai saat menjalankan `/imp.userguide` atau `/imp.merge-userguide`.
---

# User Guide Template

Skill ini berisi template + aturan konversi untuk membuat dokumentasi end-user dari test report.

## Folder & file convention

```
./user-guide/
├── README.md                      # Master index — list semua user guides
├── 0001-e2e-login-guide.md        # Per-test guide
├── 0002-logout-test-guide.md
└── COMPLETE-USER-GUIDE.md         # Hasil merge (print-ready, dibuat oleh /imp.merge-userguide)
```

**Naming convention**: nama folder di `./results/tests/` → tambah suffix `-guide.md`. Prefix nomor urut **4 digit** (asumsi banyak fitur — `0001`, `0002`, …, `9999`).
- `./results/tests/0001-e2e-login/` → `./user-guide/0001-e2e-login-guide.md`

## Aturan konversi test step → instruksi user

| Test Step (teknis) | User Instruction (Bahasa Indonesia) |
|---|---|
| `await page.goto('/')` | Buka halaman utama aplikasi di browser |
| `await page.getByRole('button', { name: 'Login' }).click()` | Klik tombol **Login** yang ada di halaman |
| `await page.getByLabel('Email').fill(email)` | Masukkan alamat email Anda di kolom **Email** |
| `await page.getByLabel('Password').fill(password)` | Masukkan password Anda di kolom **Password** |
| `await page.getByRole('button', { name: 'Submit' }).click()` | Klik tombol **Submit** atau **Masuk** |
| `await expect(page).toHaveURL(/dashboard/)` | Anda akan diarahkan ke halaman **Dashboard** |
| `await expect(page.getByText('Berhasil')).toBeVisible()` | Akan muncul pesan sukses di layar |
| `await page.getByTestId('logout').click()` | Klik tombol **Logout** untuk keluar |

**Prinsip konversi**:
1. Hilangkan kode teknis (page.goto, locator, click, dll)
2. Gunakan bahasa sehari-hari Indonesia
3. Tekankan **aksi user** (klik, masukkan, pilih)
4. Jelaskan **hasil yang diharapkan** (akan muncul, akan diarahkan)
5. Pakai **bold** untuk highlight elemen UI (tombol, menu, field)

## Sumber konten

User guide adalah dokumentasi end-user — hanya cover **happy path** (positive test). Negative & edge case tidak relevan untuk audience awam.

Aturan:
- Baca `results/tests/<test>/test-report.md` → ambil **hanya** test cases bertipe `Positive` (TCxx-P).
- Skip semua TC bertipe Negative (TCxx-N) dan Edge Case (TCxx-E).
- Test info (tester, browser, dll) **tidak** ditampilkan ke end-user — fokus ke alur penggunaan saja.

## Screenshot priority

Setiap "Langkah" wajib punya screenshot. **Sumber path**: path lokal tracked `../results/tests/<test-folder>/screenshots/` (tanpa S3).

Format embed:
```markdown
![{description}](../results/tests/<test>/screenshots/positive-NN-<label>.png)
```

**Aturan**:
- Tanpa S3 — folder `results/tests/<test>/screenshots/` **tracked di git** dan menjadi source of truth; tidak ada `screenshots.json`.
- Hanya pakai screenshot dari **Positive test** (filename pattern `positive-NN-*.png`). Jangan pakai dari Negative atau Edge Case — itu menampilkan error state yang membingungkan end-user.
- Kalau tidak ada file `positive-*.png` → skip target dengan instruksi menjalankan `/imp.run`.

## Template per-test guide — `./user-guide/<test-name>-guide.md`

```markdown
# {Feature Name} - Panduan Pengguna

> 📚 Dokumentasi ini dibuat berdasarkan hasil pengujian otomatis untuk membantu pengguna memahami cara menggunakan fitur {Feature Name}.

## Daftar Isi
- [Tentang Fitur Ini](#tentang-fitur-ini)
- [Persiapan](#persiapan)
- [Langkah-Langkah Penggunaan](#langkah-langkah-penggunaan)
- [Tips & Best Practices](#tips--best-practices)
- [Troubleshooting](#troubleshooting)

---

## Tentang Fitur Ini

**Deskripsi**: {Jelaskan fungsi fitur dalam 1-2 kalimat user-friendly}

**Tujuan**: {Manfaat fitur untuk user}

**Role Pengguna**: {User role yang dapat akses fitur}

---

## Persiapan

Sebelum menggunakan fitur ini, pastikan Anda telah:

- ✅ Sudah login ke aplikasi
- ✅ Memiliki akses ke menu {Menu Name}
- ✅ {Requirement lainnya dari Pre-Condition di test-report}

---

## Langkah-Langkah Penggunaan

### Langkah 1: {User-friendly action title}

{Instruksi detail Bahasa Indonesia}

**Screenshot**:
![{Description}](../results/tests/<test>/screenshots/positive-01-{label}.png)

---

### Langkah 2: {User-friendly action title}

{Instruksi detail Bahasa Indonesia}

**Screenshot**:
![{Description}](../results/tests/<test>/screenshots/positive-02-{label}.png)

---

{Lanjutkan untuk semua langkah dari Testing Steps}

---

## Tips & Best Practices

- 💡 **Tip 1**: {Tips berdasarkan test observation}
- 💡 **Tip 2**: {Tips lainnya}
- 💡 **Tip 3**: {Tips lainnya}

---

## Troubleshooting

### Masalah Umum & Solusi

#### ❓ Masalah: {Deskripsi masalah yang mungkin terjadi}

**Solusi**:
1. {Langkah solusi 1}
2. {Langkah solusi 2}

#### ❓ Masalah: {Deskripsi masalah lainnya}

**Solusi**:
1. {Langkah solusi 1}
2. {Langkah solusi 2}

---

**Informasi Dokumen**:
- 📅 **Tanggal Pembuatan**: {current date}
- 🧪 **Berdasarkan Test**: {test file name}

---

[⬅️ Kembali ke Index](./README.md)
```

## Template master index — `./user-guide/README.md`

```markdown
# 📚 Panduan Pengguna Aplikasi

Selamat datang di dokumentasi panduan pengguna! Dokumentasi ini dibuat berdasarkan hasil pengujian otomatis untuk membantu Anda memahami dan menggunakan aplikasi dengan mudah.

## 📖 Daftar Panduan Tersedia

### 1. [{Feature Name}](./{test-name}-guide.md)
**Deskripsi**: {Brief description}
**Status**: ✅ Available

### 2. [{Feature Name}](./{test-name}-guide.md)
**Deskripsi**: {Brief description}
**Status**: ✅ Available

---

## 🚀 Quick Start

Jika Anda baru menggunakan aplikasi ini, kami rekomendasikan untuk membaca panduan dalam urutan berikut:

1. [Login & Authentication](./{login-test-name}-guide.md)
2. [Dashboard Overview](./{dashboard-test-name}-guide.md)

---

## 📊 Informasi Dokumentasi

- **Total Panduan**: {jumlah}
- **Terakhir Update**: {current date}
- **Sumber**: Automated testing results dari folder `./results/`

---

## ❓ Butuh Bantuan?

Cek section **Troubleshooting** di setiap panduan untuk solusi masalah yang sering ditemui.
```

## Template merged document — `./user-guide/COMPLETE-USER-GUIDE.md`

Dibuat oleh `/imp.merge-userguide`. **JANGAN** include `README.md` saat merge — hanya file yang berakhiran `-guide.md`.

```markdown
# 📚 PANDUAN PENGGUNA APLIKASI - COMPLETE EDITION

> **Dokumentasi Lengkap**: Panduan pengguna komprehensif untuk semua fitur aplikasi
>
> **Versi Cetak**: Dokumen ini menggabungkan semua panduan pengguna individual menjadi satu file lengkap untuk kemudahan cetak dan distribusi.

---

## 📋 Daftar Isi

1. [Panduan 1: {Feature Name 1}](#panduan-1-feature-name-1)
2. [Panduan 2: {Feature Name 2}](#panduan-2-feature-name-2)
{...}

---

## 📊 Informasi Dokumen

- **Total Panduan**: {jumlah}
- **Tanggal**: {current date}
- **Format**: Dokumentasi lengkap siap cetak

---
---

<!-- ============================================ -->
<!-- PANDUAN 1 -->
<!-- ============================================ -->

# Panduan 1: {Feature Name 1}

> 📚 Panduan ini menjelaskan cara menggunakan fitur {Feature Name 1}

## Tentang Fitur Ini
{...}

## Persiapan
{...}

## Langkah-Langkah Penggunaan
{KEEP markdown image agar bisa preview}

## Tips & Best Practices
{...}

## Troubleshooting
{...}

## Informasi Tambahan

Dokumentasi ini dibuat berdasarkan hasil pengujian yang telah terverifikasi.

---
---

{LANJUTKAN untuk semua user guides...}

---
---

<!-- ============================================ -->
<!-- APPENDIX -->
<!-- ============================================ -->

# 📎 Appendix

## Glossary

- **Test Case**: Skenario pengujian yang telah diverifikasi
- **Screenshot**: Gambar hasil pengujian
- **User Role**: Peran pengguna (Admin, User, dll)

---

## Kontak & Dukungan

- **Tim QA**: Quality Assurance Team
- **Administrator Aplikasi**: IT Support Team
- **Help Desk**: Layanan bantuan pengguna

---

## Document Information

- **Document Type**: Complete User Guide (Print Version)
- **Tanggal**: {current date}
- **Total Panduan**: {jumlah} individual user guides
- **Maintained By**: QA Team

---

**📚 End of Complete User Guide**
```

## Aturan content processing untuk merge

**KEEP**:
- ✅ Semua heading & subheading
- ✅ Semua text content & instruksi
- ✅ Semua list, tabel, formatted content
- ✅ Markdown image dengan path relatif (`![](../results/...)`)
- ✅ Emoji untuk visual cue

**REMOVE / MODIFY**:
- ❌ Navigation link `[⬅️ Kembali ke Index]`
- ❌ Path link ke guide lain `(./other-guide.md)`
- ❌ Semua referensi `./results/`, `./user-guide/`, technical paths

**ADD**:
- ✅ Table of Contents di awal
- ✅ Page break separator (`---`) antar guide
- ✅ Sequential numbering ("Panduan 1", "Panduan 2", ...)
- ✅ Document header dengan metadata
- ✅ Appendix di akhir
