---
name: sso-siapkerja-session
description: "Knowledge base sesi login akun Pemberi Kerja (SIAPkerja SSO) untuk test TKA Online — kenapa login SSO otomatis ditolak Cloudflare, cara impor sesi TKA dari login manual tester (pnpm sso:import), mode QA_SSO_MANUAL, pemulihan sesi di loginSiapkerja, status sesi, aturan keamanan token, dan pemecahan masalah. Pakai saat menjalankan /imp.sso, saat TC berakun PK Block dengan penanda [Cloudflare] / [Sesi manual], atau saat mengubah helpers/auth.ts / rptka-pk-session.ts."
---

# Sesi SIAPkerja SSO untuk test TKA Online

Akun Pemberi Kerja (`pemberi_kerja_3`…`_12`, daftar `SIAPKERJA_SSO_ROLES` di `tests/support/helpers/auth.ts`) hanya bisa
masuk lewat tombol **"Masuk dengan SIAPkerja"** → `https://account.kemnaker.go.id` (SSO produksi Kemnaker).

## Kenapa login otomatis gagal

Sejak 2026-11-24 Cloudflare di depan `account.kemnaker.go.id` menolak browser Playwright (headless **dan** headed):
halaman "Performing security verification / Verify you are human" (Turnstile) atau `POST /auth/login` → **403**.
Bukan password salah, bukan staging TKA. Pola yang memicu: browser otomatis + banyak akun login beruntun dari satu IP.

**Dilarang** (mengakali proteksi sistem produksi pihak lain): stealth plugin, menghapus `navigator.webdriver`,
flag `AutomationControlled`, memakai Chrome asli lewat Playwright agar tampak manusia, layanan pemecah captcha,
memindahkan `cf_clearance`/cookie SSO ke browser otomatis, retry login beruntun (risiko lockout akun).

Solusi resmi jangka panjang (di luar QA): login uji khusus staging dari Dev TKA, atau pengecualian WAF dari pengelola SSO.

## Cara kerjanya sekarang

Setelah login, test hanya butuh **cookie TKA Online** (`tka_online_session` + `XSRF-TOKEN`, domain
`kemnaker-tka-online-fe.appstudio.id`, ±120 menit). SSO tidak dihubungi lagi.

| Komponen | Peran |
|---|---|
| `loginSiapkerja(page, role, { fresh? })` | Pulihkan `playwright/.auth/0007-<role>.json` dulu (hanya cookie domain TKA, `GET /api/v1/auth/me` 200 **dan** email = role), baru login SSO bila tak ada; login sukses disimpan |
| `QA_SSO_MANUAL=1` | Tidak pernah POST ke SSO. Tanpa sesi valid → error `[Sesi manual] BLOCKED` |
| `fresh: true` | Lewati sesi tersimpan — hanya untuk TC yang menguji login SSO itu sendiri (0005 `loginCalon` penautan operator) |
| `isSiapkerjaBlocked(err)` | True untuk penanda `[Cloudflare]` dan `[Sesi manual]` → tandai TC **Block**, bukan Fail |
| `rptka-pk-session.ts` | Cache per akun; dipakai ulang selama `/auth/me` valid untuk email role (tanpa batas 20 menit lagi) |
| `scripts/sso-session/import-tka-session.ts` | `pnpm sso:import` / `pnpm sso:status` |

## Impor sesi dari login manual

Tester login sendiri di Chrome biasa sampai **Beranda TKA Online** (bukan portal `siapkerja.kemnaker.go.id/app/home` —
itu portal SIAPkerja, sesi TKA belum terbentuk). Turnstile, kalau muncul, diselesaikan tester.

**Mode A — CDP** (skrip hanya MEMBACA cookie, tidak mengendalikan halaman; Chrome tester tetap terbuka):
```
"C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir=D:\qa-chrome\<role>
pnpm sso:import --role <role> [--cdp http://127.0.0.1:9222]
```
Chrome 136+ menolak remote debugging pada profil default → `--user-data-dir` terpisah wajib (sekalian satu profil per akun).
Cek port: `curl -s -m 3 http://127.0.0.1:9222/json/version`.

**Mode B — salin dari DevTools** (F12 → Application → Cookies → `https://kemnaker-tka-online-fe.appstudio.id`):
```
pnpm sso:import --role <role> --session "<tka_online_session>" --xsrf "<XSRF-TOKEN>"
```

Skrip memverifikasi di browser kosong: `/auth/me` 200, email = `credentials[role].email`, lalu landing (`dashboard` /
`registrasi`). Gagal → tidak ada file yang ditulis. Hanya cookie domain TKA yang disimpan.

`pnpm sso:status` — tabel semua role SSO: `VALID` / `kedaluwarsa` / `akun lain` / `tidak ada` + jam berlaku (read-only;
`/auth/me` per role).

Lalu jalankan test: `QA_SSO_MANUAL=1 pnpm exec playwright test <spec> --workers=1`.

## Aturan keamanan & operasional

- Nilai `tka_online_session` = login aktif. Minta tester menjalankan `pnpm sso:import` **sendiri di terminal**; bila nilai
  terlanjur ditempel di chat, tetap boleh dipakai — ingatkan bahwa token ada di riwayat percakapan (berlaku ±2 jam,
  logout TKA membatalkannya).
- Jangan tulis nilai token ke file ter-track (report, devlog, memori). File sesi ada di `playwright/.auth/` (gitignored).
- Tester **jangan Logout TKA** selama test berjalan. Logout SIAPkerja untuk ganti akun juga mematikan sesi TKA akun
  sebelumnya → impor & jalankan satu akun dulu, atau pakai profil Chrome/incognito terpisah per akun.
- Email yang tampil di Chrome ("Work"/akun Google) bukan akun test — yang menentukan adalah akun SIAPkerja yang login.
- Sesi ±120 menit (kemungkinan sliding, belum dibuktikan). TC Block `[Sesi manual]` → impor ulang.

## Pemecahan masalah

| Gejala | Penyebab | Tindakan |
|---|---|---|
| `[Cloudflare] BLOCKED … sebelum form login` / `POST /auth/login → 403` | Bot management SSO | Pakai sesi manual (`QA_SSO_MANUAL=1` + impor) |
| `[Sesi manual] BLOCKED` | Sesi tidak ada / kedaluwarsa / akun lain | Login manual + `pnpm sso:import --role <role>` |
| Impor: `cookie tka_online_session … tidak ditemukan` | Login baru di portal SIAPkerja, belum ke TKA | Buka TKA → "Masuk dengan SIAPkerja" sampai Beranda |
| Impor: `sesi tidak valid` | Cookie salah salin / sudah logout / kedaluwarsa | Salin ulang Value (bukan Name), beri tanda kutip |
| Impor: `sesi milik X, bukan Y` | Login dengan akun lain | Login akun yang sesuai role |
| Impor: `tidak bisa terhubung ke …9222` | Chrome dibuka tanpa `--remote-debugging-port` | Mode B, atau buka ulang Chrome dengan flag + profil terpisah |
| Landing `registrasi` | Akun belum terdaftar sebagai PK | Bukan akun dashboard; pilih role lain |
| `… tanpa pesan error terbaca` (tanpa penanda) | Kegagalan SSO lain | Satu login diagnostik ber-screenshot, tanpa retry |

TC yang **menguji alur SSO itu sendiri** (registrasi 0001/0002, penautan operator 0005) tidak bisa memakai sesi impor —
tetap Block selama Cloudflare menolak.
