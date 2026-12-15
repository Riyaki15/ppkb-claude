---
description: "Impor sesi login akun Pemberi Kerja SIAPkerja (login manual tester) ke TKA Online untuk test, atau cek status sesi semua akun SSO. Tanpa login SSO otomatis — solusi untuk Cloudflare yang menolak browser Playwright."
argument-hint: "[status | import <role> | <role>]"
allowed-tools: Read, Bash, Skill
---

# /imp.sso — Sesi SIAPkerja SSO untuk TKA Online

Tugas: menyiapkan sesi TKA Online akun Pemberi Kerja dari **login manual tester**, supaya test berakun PK bisa jalan
tanpa browser otomatis membuka halaman SSO. **Tidak** pernah mengotomasi login SSO dan **tidak** menjalankan test.

Bahasa komunikasi: **Indonesia**. Load skill **sso-siapkerja-session** dulu.

## Argumen

`$ARGUMENTS`:
- kosong atau `status` → tampilkan status sesi semua akun SSO
- `import <role>` atau `<role>` (mis. `pemberi_kerja_9`) → impor sesi role itu

## Mode status

```bash
pnpm -s sso:status
```
Sajikan tabelnya apa adanya (sensor email bila ikut tercetak) + saran: role `VALID` siap dipakai dengan
`QA_SSO_MANUAL=1`; role lain perlu `/imp.sso <role>`.

## Mode import

1. **Validasi role** — harus ada di `SIAPKERJA_SSO_ROLES` (`tests/support/helpers/auth.ts`). Role native
   (`super_admin`, `verifikator`, …) tidak butuh impor → beri tahu dan berhenti.
2. **Cek jalur** — `curl -s -m 3 http://127.0.0.1:9222/json/version`.
   - **Port terbuka (mode A):** minta tester memastikan Chrome itu sudah login akun role tersebut sampai **Beranda TKA
     Online** (`https://kemnaker-tka-online-fe.appstudio.id`, via "Masuk dengan SIAPkerja"), lalu jalankan
     `pnpm -s sso:import --role <role>`.
   - **Port tertutup (mode B):** beri langkah ringkas — buka TKA Online → "Masuk dengan SIAPkerja" sampai Beranda →
     F12 → Application → Cookies → salin Value `tka_online_session` & `XSRF-TOKEN` → minta tester menjalankan sendiri
     di terminal: `pnpm sso:import --role <role> --session "<nilai>" --xsrf "<nilai>"`. Sebutkan juga opsi mode A
     (Chrome dengan `--remote-debugging-port=9222 --user-data-dir=D:\qa-chrome\<role>`).
   - Bila tester menempelkan nilai cookie di chat: jalankan impor dengan nilai itu, lalu ingatkan satu kalimat bahwa token
     kini ada di riwayat percakapan (berlaku ±2 jam; logout TKA membatalkannya).
3. **Baca hasil** — `OK: … disimpan` + jam berlaku + landing. `registrasi` → akun masih wizard, bukan dashboard PK.
   `GAGAL: …` → cocokkan dengan tabel pemecahan masalah di skill, beri tindakan; jangan coba login SSO otomatis.
4. **Penutup** — sebutkan perintah test: `QA_SSO_MANUAL=1 pnpm exec playwright test <spec> --workers=1`, dan
   pengingat: jangan Logout TKA selama test; untuk akun lain pakai profil Chrome/incognito terpisah.

## Larangan

- Jangan mengotomasi halaman `account.kemnaker.go.id` atau mencoba melewati Cloudflare (lihat skill).
- Jangan menulis nilai token ke file ter-track (report, devlog, memori) atau mencetaknya ulang di jawaban.
- Jangan menghapus/menimpa `playwright/.auth/0007-<role>.json` di luar `pnpm sso:import`.
