# QA Devlog — Distribusi Peserta Berdasarkan Jenjang (Tiket 00161V)

**Branch:** `chore/install-playwright`
**Tanggal Mulai:** 2026-12-14
**Tester:** Rakib
**Base URL:** https://ppkb-pai.internal.impstudio.id/
**Tiket / Reference:** [00161V](https://sentric.impstudio.id/ticket/00161V/)

---

## Ringkasan

QA tiket 00161V (PPKB PAI, Milestone 2): perbaikan perhitungan Distribusi Peserta Berdasarkan Jenjang di Monitoring → Progres Belajar Peserta untuk role Admin, Fasilitator, dan Instruktur. Tiket berstatus `in_review`. Pengujian mencakup kursus kelompok SEMUA, DASMEN satu jenjang, dan DASMEN multi-jenjang, plus akses per role dan input validation.

---

## Test yang Dibuat

Kolom `TC Count` format: `{Positive}P / {Negative}N / {Edge}E` — jumlah test case per kategori.

| # | Spec File | Fitur | Alur (ringkas) | TC Count | Status terakhir |
|---|-----------|-------|----------------|----------|-----------------|
| 1 | `tests/e2e/0001-distribusi-peserta-jenjang-test.spec.ts` | Distribusi Peserta per Jenjang (Monitoring) | pilih kursus di tab Progres Belajar Peserta → cek kartu distribusi per jenjang, per role | 6P / 6N / 5E | ✅ pass (tidak ada bug terbuka; 2 catatan sudah dijelaskan tim) |
| 2 | `tests/e2e/0002-jumlah-peserta-siaga-test.spec.ts` | Kartu Jumlah Peserta PAI SIAGA (Monitoring, tiket 001626) | pilih kursus di tab Progres Belajar Peserta → cek cakupan wilayah/jenjang dan jumlah kartu SIAGA, bandingkan antar kursus dan role | 8P / 6N / 4E | ❌ fail (17/18; lihat Bug #1) |
| 3 | `tests/e2e/0003-landing-hapus-daftar-test.spec.ts` | Takeout tombol Daftar di landing page LMS (tiket [00162M](https://sentric.impstudio.id/ticket/00162M/)) | buka landing desktop/mobile/tablet → cek tidak ada Daftar → cek Login/SIAGA tetap ada → akses route registrasi langsung | 4P / 3N / 2E | ✅ pass (9/9; tidak ada bug) |

---

## Coverage per Fitur

| Fitur | Positive | Negative | Edge Case | Status Coverage |
|-------|----------|----------|-----------|-----------------|
| Distribusi Peserta per Jenjang | DASMEN multi-jenjang, SEMUA, DASMEN satu jenjang, konsistensi angka, role Admin, Fasilitator, dan Instruktur | tanpa login, role Peserta, tanpa kursus, `course_id` tidak valid, SQL injection dan XSS, kursus PAUD | peserta tanpa jenjang, jenjang 0, kursus kosong, daftar jenjang vs tiket, ganti kursus | ⚠️ partial (belum ada hitung manual per peserta, belum ada kursus DASMEN tepat 2 jenjang, kursus PAUD belum berpeserta) |
| Kartu Jumlah Peserta PAI SIAGA | DASMEN satu jenjang (SD, SMP), DASMEN multi-jenjang (SD + SMP + SMA/SMK = 4 jenjang), SEMUA tanpa filter jenjang, PAUD → TK-PAUD, DIKSUS → SLB, hasil sama untuk Admin/Fasilitator/Instruktur | tanpa login, role Peserta, tanpa kursus, `course_id` tidak valid, SQL injection dan XSS, kursus tanpa data sinkron | cakupan vs jenjang kursus di 28 kursus, format angka dan waktu sinkron, per-jenjang < SEMUA, ganti kursus | ❌ blocked sebagian (DIKSUS tidak punya angka, Bug #1; angka absolut SIAGA tidak bisa diverifikasi; perubahan jenjang kursus tidak diuji) |
| Takeout tombol Daftar di Landing Page | Landing desktop/mobile tanpa Daftar, Login dan SSO SIAGA tetap tampil | `/accounts/signup/` tidak menampilkan form (halaman "Pendaftaran Ditutup"), `/register/` dan `/daftar/` 404, halaman login tanpa link Daftar | viewport tablet, halaman publik lain (`/courses/`, `/tentang/`) tanpa link signup | ⚠️ partial (login SIAGA end-to-end tidak diuji; perilaku akhir route signup belum diputuskan di tiket) |

---

## Bug Ditemukan

> Koreksi 2026-12-14: draf awal devlog ini mencatat "Instruktur tidak melihat section Distribusi" sebagai bug. Itu **false positive**: test belum memilih Materi, yang wajib bagi Instruktur. Setelah dicek manual dan test diperbaiki, TC06-P lulus. Entri itu dihapus dan penomoran di bawah disesuaikan.

### Catatan #1 — Total Peserta dan total distribusi berbeda pada kursus DASMEN SD (bukan bug, dijelaskan perubahan requirement)

- **Severity:** Medium
- **Reproduce:** Admin → Monitoring → Progres Belajar Peserta → kursus "LMS PPKB Daring DASMEN SD". Otomatis: TC03-P (dicatat sebagai annotation `finding`)
- **Environment:** staging, baseURL `https://ppkb-pai.internal.impstudio.id/`
- **Expected:** peserta kursus terhitung di distribusi, atau ada aturan yang jelas untuk yang tidak dihitung
- **Actual:** kartu Total Peserta = 22, distribusi menghitung 20 (SD 20, 100%). Dua peserta tidak masuk distribusi. Dugaan belum diverifikasi: peserta dengan jenjang kosong atau di luar jenjang kursus tidak dihitung di kursus DASMEN, sedangkan di kursus SEMUA peserta tanpa jenjang masuk baris "Belum diisi"
- **Status:** closed — dijelaskan tim: kursus sebelumnya difilter berdasarkan kelompok jenjang (DASMEN), sekarang berdasarkan jenjang. Kartu Total Peserta menghitung semua peserta kursus, distribusi hanya yang jenjangnya sesuai. Dugaan awal tentang peserta tanpa jenjang tidak dipakai.

### Catatan #2 — Baris DIKSUS tampil pada kursus SEMUA, di luar daftar jenjang tiket (bukan bug, disengaja)

- **Severity:** Low
- **Reproduce:** Admin → pilih kursus "Kursus semua jenjang 10 des 2026". Otomatis: TC16-E
- **Environment:** staging, baseURL `https://ppkb-pai.internal.impstudio.id/`
- **Expected:** tiket menyebut SD, SMP, SMA, SMK, TK-PAUD, SLB
- **Actual:** DIKSUS ikut tampil (kursus SEMUA menampilkan 7 jenjang); baris "Belum diisi" tampil bila ada peserta tanpa jenjang
- **Status:** closed — dikonfirmasi tim: kelompok Diksus punya dua jenjang, SLB dan DIKSUS, jadi kursus SEMUA menampilkan 7 jenjang. DASMEN juga dikonfirmasi berisi SD, SMP, SMA, SMK. TC16-E diperbarui memeriksa tujuh jenjang.

### Bug #1 — Kartu SIAGA kursus DIKSUS tidak menampilkan jumlah (sinkronisasi gagal)

- **Severity:** Medium
- **Reproduce:** Admin → Monitoring → Progres Belajar Peserta → kursus "Kursus DIKSUS 14 des 2026" (`8ee23218-4edc-4400-a528-e4e2bed31258`). Otomatis: TC06-P (`tests/e2e/0002-jumlah-peserta-siaga-test.spec.ts`)
- **Environment:** staging, baseURL `https://ppkb-pai.internal.impstudio.id/`
- **Expected:** kartu menampilkan jumlah guru kelompok DIKSUS yang dihitung sebagai SLB (tiket 001626)
- **Actual:** cakupan "Nasional · Jenjang: SLB, DIKSUS", tanpa jumlah. Kartu menampilkan "Belum ada data dari SIAGA…" dan "Sinkronisasi terakhir dengan SIAGA gagal." Kursus kelompok lain sinkron normal
- **Status:** open — perlu dicek developer (pemetaan DIKSUS → SLB atau data SLB di SIAGA); belum dilaporkan

---

## Riwayat Run

| Tanggal | Test | Hasil | Catatan |
|---------|------|-------|---------|
| 2026-12-14 | 0001-distribusi-peserta-jenjang-test | 16 pass / 1 fail | TC06-P fail karena test belum memilih Materi (kesalahan test, bukan bug aplikasi). Run awal dengan worker default timeout karena server lambat; worker diturunkan ke 2 |
| 2026-12-14 | 0001-distribusi-peserta-jenjang-test | 17 pass / 0 fail | Setelah TC06-P diperbaiki (pilih Materi untuk Instruktur). Temuan Bug #1 dan #2 tetap menunggu konfirmasi PO |
| 2026-12-15 | 0002-jumlah-peserta-siaga-test | 16 pass / 2 fail | Run awal: TC06-P (DIKSUS tanpa angka, temuan aplikasi) dan TC07-P (kursus DASMEN 4 jenjang 404 untuk Fasilitator, kesalahan test) |
| 2026-12-15 | 0002-jumlah-peserta-siaga-test | 17 pass / 1 fail | TC07-P diperbaiki (pakai kursus dari filter Fasilitator). TC06-P tetap fail, Bug #1 |
| 2026-12-15 | 0003-landing-hapus-daftar-test | 9 pass / 0 fail | Run pertama langsung lulus. TC07-N semula diperkirakan fail karena capture HTML login usang (masih ada link Daftar); halaman login live sudah bersih |

---

## Catatan Environment

- baseURL: `https://ppkb-pai.internal.impstudio.id/`
- Basic auth: tidak
- Browser: chromium
- Login form dilindungi Cloudflare Turnstile sehingga tidak bisa otomatis. Sesi dibuat manual lewat `tests/support/helpers/save-auth-state.ts <role>` dan disimpan di `tests/fixtures/.auth/<role>.json` (di-gitignore). Sesi bisa kedaluwarsa dan perlu dibuat ulang.
- Server lambat di bawah beban paralel (navigasi sampai ~15 detik), jadi `workers` di `playwright.config.ts` diset 2.
- Angka peserta berubah selama sprint (kursus DASMEN SD: 19 → 20 pada hari yang sama), jadi beberapa TC memeriksa konsistensi, bukan angka tetap.
- Instruktur punya URL Monitoring sendiri (`/instruktur/monitoring/`); URL fasilitator mengembalikan 403. Section Distribusi untuk Instruktur baru tampil setelah memilih Pelatihan **dan** Materi (`bundle_id`); Admin dan Fasilitator cukup memilih kursus.

---

## TODO / Follow-up

- [x] Syarat memilih Materi untuk Instruktur dikonfirmasi disengaja (Admin dan Fasilitator cukup memilih kursus)
- [ ] Cek Bug #1 (sinkron SIAGA kursus DIKSUS) ke developer, lalu re-run 0002-jumlah-peserta-siaga-test
- [ ] Konfirmasi ke developer perilaku akhir `/accounts/signup/` (saat ini 200 "Pendaftaran Ditutup", tiket 00162M menyebut opsi redirect)
- [ ] Siapkan kursus uji dengan data tetap, termasuk DASMEN tepat 2 jenjang
- [ ] Tambah TC kursus PAUD yang sudah berpeserta dan pemilihan kursus lewat klik dropdown
- [ ] Minta Turnstile dinonaktifkan atau pakai test sitekey di environment internal
