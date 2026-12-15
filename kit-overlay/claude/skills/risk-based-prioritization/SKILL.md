---
name: risk-based-prioritization
description: Rubrik prioritas TC berbasis risiko (P1/P2/P3) untuk kolom Priority di test-report.md, urutan eksekusi massal, smoke gate, dan tag Playwright @p1/@p2/@p3. Pakai saat /imp.plan menyusun TC, saat /imp.implement memberi tag test, atau saat memilih test yang dijalankan lebih dulu.
---

# Risk-Based Prioritization

Kolom **Priority** di tabel Test Cases (kolom 11, lihat skill `test-report-template`) menentukan **urutan eksekusi** dan **gerbang rilis**. Prioritas = risiko bila fitur itu gagal di produksi, bukan tingkat kesulitan TC atau tipe P/N/E.

## Nilai

| Priority | Arti | Eksekusi | Gerbang |
|---|---|---|---|
| **P1** | Gagal = layanan tidak bisa dipakai, uang/dokumen legal salah, data bocor, atau akses tidak sah | Dijalankan **pertama** (smoke) setiap build/deploy staging | **Semua P1 wajib Pass** sebelum eksekusi massal P2/P3 dan sebelum centang flag `qa` di Sentric |
| **P2** | Gagal = aturan bisnis/validasi salah, tapi ada jalan lain atau dampaknya terbatas | Regresi penuh | Fail P2 dilaporkan sebagai bug; tidak memblokir smoke |
| **P3** | Gagal = tampilan, kenyamanan, teks, urutan | Saat waktu tersedia / regresi mingguan | Tidak memblokir |

Sasaran sebaran per test-report: **P1 ≤ 35%**. Kalau lebih, prioritas tidak lagi membedakan apa-apa — turunkan P1 yang paling lemah alasannya ke P2. **Pengecualian**: modul yang fungsinya memang uang, dokumen legal, atau hak akses (TTE Direktur, penerbitan, billing/bukti bayar, pengaturan hak akses) boleh di atas 35%, asalkan TC kosmetik dan TC tampilan di modul itu tetap P2/P3.

## Rubrik (dipakai agent DAN `scripts/test-report/add-priority-ref.js` — jangan menyimpang)

Nilai TC dengan **urutan tahap** berikut; **tahap pertama yang cocok menang**. Kolom yang dibaca sengaja dibatasi: nama modul di Test Scenario / Testing Steps ("Login SSO", "menu Penerbitan") **tidak** ikut menaikkan prioritas.

| Tahap | Faktor | Dibaca dari |
|---|---|---|
| 1 | R1 akses, R4 integritas, R5 keamanan input → **P1** | Test Case + Test Case Description; kode `401`/`403`/`409` dari Expected Result |
| 2 | Kosmetik → **P3** | judul Test Case |
| 3 | R2 uang, R3 dokumen legal → **P1** (hanya bila TC memverifikasi nilai/aksinya: nominal, kedaluwarsa, bukti bayar, TTE, nomor dokumen, QR) | judul Test Case |
| 4 | R6 jalur utama (Positive) → **P1** | judul Test Case + Expected Result |
| 5 | Selain itu → **P2** | — |

Akibat urutan ini, TC "urutan kolom tabel billing" = P3 (kosmetik menang atas uang), sedangkan "role lain membuka daftar billing" = P1 (akses menang atas kosmetik).

### 1. P1 — salah satu faktor risiko kritis

| Kode | Faktor | Contoh TC di TKA Online |
|---|---|---|
| R1 | **Akses & otorisasi** — role lain, tanpa login, IDOR, 401/403, sesi/SSO | PK membuka halaman Verifikator; Disnaker wilayah A melihat data wilayah B (BRP-112); akses URL detail milik PK lain |
| R2 | **Uang** — SIMPONI, kode billing, NTPN, tarif DKPTKA, nominal, SKRD/retribusi | Nominal billing ≠ tarif × jumlah TKA × bulan; billing kedaluwarsa tetap dibayar |
| R3 | **Dokumen legal terbit** — penerbitan, TTE Direktur, nomor HPK/Pengesahan, QR keaslian, unduh dokumen resmi | Pengesahan terbit tanpa validasi; QR keaslian menampilkan dokumen lain |
| R4 | **Integritas status & data** — transisi status tidak valid, proses ulang, lompat tahap, 409, duplikat, aksi bersamaan, data tertimpa | Verifikasi akun yang sudah Aktif; dua Verifikator memproses permohonan yang sama (DIO-X-03) |
| R5 | **Keamanan input & data pribadi** — SQL injection, XSS, data pribadi tampil ke pihak lain | Payload `<script>` di catatan perbaikan; NIK operator tampil di halaman publik |
| R6 | **Jalur utama (Positive)** — alur inti modul berhasil sampai status berubah / data tersimpan | Registrasi OSS terkirim → Menunggu verifikasi; Verifikator Setujui → Aktif + email aktivasi |

R6 hanya untuk Positive yang **menyelesaikan aksi inti** (ajukan, kirim, simpan, verifikasi, setujui, validasi, terbitkan, bayar, daftar). Positive yang hanya "halaman tampil" bukan R6.

### 2. P3 — murni tampilan/kenyamanan (dan tidak cocok R1/R4/R5)

Urutan/sort, pagination, tooltip, placeholder, label/judul/teks, ikon/warna, responsif, breadcrumb, empty state ("belum ada data"), format tampilan tanggal/angka, string panjang di field non-kritis.

### 3. P2 — selain itu

Validasi field (VRP), aturan bisnis (BRP) di luar faktor P1, unggah dokumen (format/ukuran/wajib), filter & pencarian, struktur halaman, notifikasi/toast, email non-aktivasi.

### Penyesuaian manual (hanya oleh agent dengan alasan, bukan script)

- **Naik satu tingkat** bila: modul baru / sering berubah (tiket berstatus in_progress, revisi PC terbaru), riwayat bug di devlog, atau integrasi eksternal yang belum stabil (OSS, SIAPKerja, SIMPONI, Imigrasi).
- **Turun satu tingkat** bila: fitur di belakang AMB terbuka yang belum diputuskan PO (hasil apa pun belum bisa dinilai) — tetap ditulis, ⚠️ di Expected Result.
- Tulis alasan penyesuaian singkat di kolom **Test Case Description**: `(Prioritas dinaikkan: integrasi OSS baru)`.

Matriks bantu untuk kasus ragu — **Dampak × Kemungkinan**:

| Dampak ↓ / Kemungkinan → | Tinggi (logika baru, integrasi, banyak cabang) | Sedang | Rendah (CRUD sederhana, komponen stabil) |
|---|---|---|---|
| **Tinggi** (uang, legal, akses, data) | P1 | P1 | P2 |
| **Sedang** (aturan bisnis, alur alternatif) | P1 | P2 | P2 |
| **Rendah** (tampilan) | P2 | P3 | P3 |

## Pemakaian

### `/imp.plan` (Phase 1)

Isi kolom Priority setiap TC dengan rubrik di atas. Tambahkan sub-field di `## Test Coverage Analysis`:

```markdown
**Prioritas**: P1 9 · P2 15 · P3 4 (rubrik risk-based-prioritization) — P1: TC01-P, TC04-P, TC12-N, …
```

### `/imp.implement` (Phase 2) — tag Playwright

Setiap `test()` diberi tag sesuai kolom Priority (Playwright ≥ 1.42, project ini ^1.48):

```typescript
test('TC04-P Verifikator menyetujui akun', { tag: '@p1' }, async ({ page }) => {
  await runTC04P({ page, ctx: specCtx });
});
```

Judul test **tidak** diubah (tetap diawali TC ID) supaya mapping ke test-report tetap jalan.

### Urutan eksekusi massal

```bash
pnpm exec playwright test --grep @p1                 # 1. smoke — WAJIB semua Pass
pnpm exec playwright test --grep @p2                 # 2. regresi
pnpm exec playwright test --grep @p3                 # 3. kosmetik (opsional)
pnpm exec playwright test --grep "@p1|@p2" tests/e2e/0003-*  # per modul
```

Kalau ada P1 Fail di langkah 1 → **berhenti**, laporkan bug, jangan lanjut eksekusi massal (hasil P2/P3 di atas fondasi yang rusak hanya menambah noise).

## Anti-pattern

| ❌ Jangan | ✅ Lakukan |
|---|---|
| Semua Positive = P1, semua Edge = P3 | Nilai per risiko; Edge "dua Verifikator bersamaan" = P1 (R4) |
| P1 > 35% "karena semua penting" | Turunkan yang alasannya paling lemah; prioritas harus membedakan |
| Prioritas berdasarkan "TC ini sulit" | Prioritas berdasarkan dampak gagal di produksi |
| Mengubah Priority saat Phase 2 karena TC Fail | Priority tetap; Fail dicatat di Status. Ubah Priority hanya lewat re-plan |
| Tag di judul (`'TC04-P … @p1'`) | Opsi `{ tag: '@p1' }` — judul tetap bersih |
