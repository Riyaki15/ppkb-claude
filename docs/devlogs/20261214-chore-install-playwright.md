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
| 2 | `tests/e2e/0002-jumlah-peserta-siaga-test.spec.ts` | Kartu Jumlah Peserta PAI SIAGA (Monitoring, tiket 001626) | pilih kursus di tab Progres Belajar Peserta → cek cakupan wilayah/jenjang dan jumlah kartu SIAGA, bandingkan antar kursus dan role | 8P / 6N / 4E | ✅ pass (18/18; TC06-P dianggap Pass, staging tanpa data SLB) |
| 3 | `tests/e2e/0003-landing-hapus-daftar-test.spec.ts` | Takeout tombol Daftar di landing page LMS (tiket [00162M](https://sentric.impstudio.id/ticket/00162M/)) | buka landing desktop/mobile/tablet → cek tidak ada Daftar → cek Login/SIAGA tetap ada → akses route registrasi langsung | 4P / 3N / 2E | ✅ pass (9/9; tidak ada bug) |
| 4 | `tests/e2e/0004-monitoring-benar-salah-autocomplete-test.spec.ts` | Auto complete field Pelatihan dan Pelajaran di Monitoring tab Benar/Salah (tiket [001628](https://sentric.impstudio.id/ticket/001628/)) | ketik di field Pelatihan → pilih → ketik di field Pelajaran → pilih → cek data Benar/Salah, untuk Admin, Fasilitator, Instruktur | 9P / 7N / 7E | ✅ pass (23/23; tidak ada bug) |
| 5 | `tests/e2e/0005-progres-kelulusan-quiz-test.spec.ts` | Pemisahan Progres Belajar dan Status Kelulusan + label Lulus/Tidak Lulus pada Quiz (tiket [00161Y](https://sentric.impstudio.id/ticket/00161Y/)) | peserta menyelesaikan aktivitas → cek progres 100% → cek label Quiz Lulus/Tidak Lulus → cek kolom terpisah dan konsisten di Monitoring (Admin, Fasilitator, Instruktur) dan detail peserta | 8P / 11N / 9E | ✅ pass (28/28; 27 otomatis + TC20-E manual) |
| 6 | `tests/e2e/0006-pengguna-field-instruktur-test.spec.ts` | Field Tingkat Instruktur pada Tambah Akun Instruktur dan Edit Pengguna (tiket [00162X](https://sentric.impstudio.id/ticket/00162X/)) | admin buka Pengguna → `+ Tambah Instruktur` → isi akun dan pilih Tingkat → cek nilai di Edit Profil → ubah/kosongkan → simpan → cek ulang; akses non-admin | 8P / 10N / 5E | ⚠️ 22/23 pass; 1 fail (TC20-E, Bug #2: Nama Lengkap 300 karakter → Server Error 500) |
| 7 | `tests/e2e/0007-kursus-instruktur-pengajar-test.spec.ts` | Field Instruktur Pengajar pada Tambah dan Edit Kursus (tiket [00163I](https://sentric.impstudio.id/ticket/00163I/)) | Admin `/moderation/all-courses/create/` atau Fasilitator `/fasilitator/courses/create/` → isi field wajib → centang Instruktur Pengajar → simpan → cek daftar → buka Edit → cek prefill → ubah/kosongkan → simpan → cek ulang; akses role lain | 8P / 11N / 5E | ✅ pass (24/24; tidak ada bug) |

---

## Coverage per Fitur

| Fitur | Positive | Negative | Edge Case | Status Coverage |
|-------|----------|----------|-----------|-----------------|
| Distribusi Peserta per Jenjang | DASMEN multi-jenjang, SEMUA, DASMEN satu jenjang, konsistensi angka, role Admin, Fasilitator, dan Instruktur | tanpa login, role Peserta, tanpa kursus, `course_id` tidak valid, SQL injection dan XSS, kursus PAUD | peserta tanpa jenjang, jenjang 0, kursus kosong, daftar jenjang vs tiket, ganti kursus | ⚠️ partial (belum ada hitung manual per peserta, belum ada kursus DASMEN tepat 2 jenjang, kursus PAUD belum berpeserta) |
| Kartu Jumlah Peserta PAI SIAGA | DASMEN satu jenjang (SD, SMP), DASMEN multi-jenjang (SD + SMP + SMA/SMK = 4 jenjang), SEMUA tanpa filter jenjang, PAUD → TK-PAUD, DIKSUS → SLB, hasil sama untuk Admin/Fasilitator/Instruktur | tanpa login, role Peserta, tanpa kursus, `course_id` tidak valid, SQL injection dan XSS, kursus tanpa data sinkron | cakupan vs jenjang kursus di 28 kursus, format angka dan waktu sinkron, per-jenjang < SEMUA, ganti kursus | ⚠️ partial (DIKSUS → SLB belum terverifikasi angka nyata karena staging tanpa data SLB; angka absolut SIAGA tidak bisa diverifikasi; perubahan jenjang kursus tidak diuji) |
| Takeout tombol Daftar di Landing Page | Landing desktop/mobile tanpa Daftar, Login dan SSO SIAGA tetap tampil | `/accounts/signup/` tidak menampilkan form (halaman "Pendaftaran Ditutup"), `/register/` dan `/daftar/` 404, halaman login tanpa link Daftar | viewport tablet, halaman publik lain (`/courses/`, `/tentang/`) tanpa link signup | ⚠️ partial (login SIAGA end-to-end tidak diuji; perilaku akhir route signup belum diputuskan di tiket) |
| Auto complete Pelatihan dan Pelajaran (Monitoring tab Benar/Salah) | ketik, saring, pilih Pelatihan dan Pelajaran (Admin, Fasilitator, Instruktur), opsi sesuai hak akses role, keyboard (ArrowDown + Enter), reset Pelatihan | tidak ada hasil (Pelatihan dan Pelajaran), Pelajaran nonaktif sebelum Pelatihan dipilih atau untuk pelatihan tanpa pelajaran, `course_id` di luar hak akses (404), XSS, SQL injection | huruf besar/kecil, spasi pembungkus, emoji dan 500 karakter, Escape/klik di luar, ganti Pelatihan setelah memilih Pelajaran, deep link, dua pelatihan bernama mirip | ⚠️ partial (bergantung pada data kursus yang ada; hanya satu pelatihan per role untuk alur lengkap; validasi server `course_id`/`lesson_id` belum diuji mendalam, a11y combobox belum diuji) |
| Progres Belajar vs Status Kelulusan vs Label Quiz (tiket 00161Y) | progres 100% (Selesai), progres 100% + Lulus, label Quiz Lulus, kolom terpisah dan konsisten dengan detail peserta (Admin, Fasilitator), kolom terpisah (Instruktur) | progres 100% + nilai di bawah KKM → Tidak Lulus, label Quiz Tidak Lulus, Quiz belum/sedang dikerjakan (`Belum Ditentukan`), blok status di halaman Quiz (Lulus dan Tidak Lulus), progres < 100% + nilai ≥ KKM → Lulus, Peserta ke Monitoring ditolak, XSS dan pencarian tanpa hasil, teks halaman hasil Quiz | nilai = KKM → Lulus, satu soal di bawah KKM → Tidak Lulus, tombol Coba Lagi saat sudah Lulus, teks label sama peserta vs Monitoring, Status Progres vs persentase, pencarian dan paginasi | ⚠️ partial (nilai desimal vs KKM tidak dapat diuji karena nilai dibulatkan ke atas, KEP-006, TC19-E dihapus dari plan; TC20-E ulang Quiz hingga ≥ KKM hanya manual; sisi peserta TC10-N belum ada akun dengan Quiz belum dibuka; Instruktur tanpa Lihat Detail) |
| Field Tingkat Instruktur (Tambah Akun Instruktur dan Edit Pengguna, tiket 00162X) | tampilan dropdown 3 pilihan (Pusat, Wilayah, Kabupaten), simpan tiap pilihan dan simpan kosong, nilai tampil kembali di Edit, ubah dan kosongkan lewat Edit | field wajib kosong, format email, nilai di luar pilihan (tambah dan edit), akses fasilitator/instruktur/peserta/tanpa login, XSS pada Nama Lengkap, email duplikat | pilihan dibatalkan sebelum simpan, Nama Lengkap 300 karakter, double submit, edit field lain, Edit akun Peserta tanpa dropdown | ⚠️ partial (cleanup akun uji tidak ada karena UI tanpa hapus; label tiket Nasional/Provinsi/Kab-Kota belum dikonfirmasi vs staging Pusat/Wilayah/Kabupaten, KEP-009; Edit akun Fasilitator/Admin tidak diuji; batas panjang field lain belum diuji) |
| Field Instruktur Pengajar (Tambah dan Edit Kursus, tiket 00163I) | tampilan 3 checkbox (Pusat, Wilayah, Kabupaten) tepat di bawah Cakupan Wilayah, simpan satu/banyak opsi, prefill di Edit, ubah pilihan, Admin dan Fasilitator | simpan tanpa pilihan (Tambah dan Edit, Admin dan Fasilitator), kursus lama tanpa nilai wajib diisi (KEP-011), request tanpa field dan nilai tidak dikenal ditolak server, XSS di Judul (ditolak aturan karakter Judul), akses Fasilitator/Instruktur/Peserta ke URL yang bukan miliknya (403) | centang lalu batal, pilihan bertahan saat validasi form gagal, Cakupan Wilayah = Provinsi, edit Judul tidak mengubah nilai, klik label dan keyboard | ⚠️ partial (tab Asesmen yang disebut teks bantuan tidak diuji, itu tiket 00163N; cleanup kursus uji tidak ada karena UI tanpa hapus; label tiket Nasional/Provinsi/Kab-Kota vs staging diputuskan KEP-010; Cakupan Wilayah Kabupaten/Kota tidak diuji; Moda/Kelompok Jenjang selain Daring/SEMUA tidak divariasikan) |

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

### Catatan #3 — Kartu SIAGA kursus DIKSUS tidak menampilkan jumlah (bukan bug, staging tanpa data SLB)

- **Severity:** Medium
- **Reproduce:** Admin → Monitoring → Progres Belajar Peserta → kursus "Kursus DIKSUS 14 des 2026" (`8ee23218-4edc-4400-a528-e4e2bed31258`). Otomatis: TC06-P (`tests/e2e/0002-jumlah-peserta-siaga-test.spec.ts`)
- **Environment:** staging, baseURL `https://ppkb-pai.internal.impstudio.id/`
- **Expected:** kartu menampilkan jumlah guru kelompok DIKSUS yang dihitung sebagai SLB (tiket 001626)
- **Actual:** cakupan "Nasional · Jenjang: SLB, DIKSUS", tanpa jumlah. Kartu menampilkan "Belum ada data dari SIAGA…" dan "Sinkronisasi terakhir dengan SIAGA gagal." Kursus kelompok lain sinkron normal
- **Status:** closed — dikonfirmasi tim: staging tidak punya data guru jenjang SLB di SIAGA, di env lain datanya ada. TC06-P dianggap Pass dan test menerima kondisi tanpa jumlah. Perhitungan DIKSUS → SLB dengan angka nyata perlu dicek di env yang punya data

### Bug #1 — Halaman hasil Quiz menulis "Belum Lulus", seharusnya "Tidak Lulus" (tiket 00161Y) — FIXED

- **Severity:** Low
- **Reproduce:** Peserta `rakibpeserta2` → kursus "Kursus DASMEN SD 14Des 2026 4" → buka Quiz 4 (nilai 0%, skor lulus 50). Otomatis: TC27-N (`tests/e2e/0005-progres-kelulusan-quiz-test.spec.ts`)
- **Environment:** staging, baseURL `https://ppkb-pai.internal.impstudio.id/`
- **Expected:** teks status `Tidak Lulus`, sama dengan label di daftar materi dan kolom Monitoring (KEP-005)
- **Actual:** halaman hasil Quiz menulis `Belum Lulus`; daftar materi dan Monitoring menulis `Tidak Lulus`
- **Status:** closed — dilaporkan ke dev, diperbaiki; diverifikasi 2026-12-15 13:20 (TC27-N Pass, halaman hasil Quiz kini `Tidak Lulus`)

### Catatan #4 — Status Progres di detail peserta `Aktif`, di tabel Monitoring `Berlangsung` (sudah dilaporkan ke developer)

- **Severity:** Low
- **Reproduce:** Admin → Monitoring → Progres Belajar Peserta → "Kursus DASMEN SD 14Des 2026 4" → peserta "Rakib Peserta 2" → Lihat Detail. Otomatis: TC05-P (annotation `observation`)
- **Expected:** AC-8 tiket 00161Y: dashboard monitoring dan detail peserta menampilkan informasi konsisten
- **Actual:** badge Status Progres di detail `Aktif`, kolom Status Progres di tabel `Berlangsung`; Status Quiz dan Status Kelulusan sama persis
- **Status:** open — sudah dijadikan isu ke developer (2026-12-15). TC05-P tidak meng-assert istilah ini; setelah developer menyeragamkan istilah, tambahkan assertion Status Progres di TC05-P/TC06-P

### Catatan #5 — Status Kelulusan `-` pada kursus tanpa KKM walau Progres 100% dan Nilai Quiz terisi (bukan bug, disengaja)

- **Severity:** Low
- **Reproduce:** Admin → Monitoring → kursus "LMS PPKB Daring DASMEN" atau "Pretest PPKB PAI": peserta Progres 100% Selesai, Nilai Quiz terisi, Status Quiz dan Status Kelulusan `-`
- **Status:** closed — dikonfirmasi tester (KEP-007): kelulusan hanya ditentukan oleh KKM, sehingga kursus tanpa KKM tidak punya status kelulusan (`-`)

### Bug #2 — Nama Lengkap 300 karakter di Tambah Akun Instruktur menghasilkan Server Error (500) (tiket 00162X)

- **Severity:** Medium
- **Reproduce:** Admin → Pengguna → `+ Tambah Instruktur` → isi Email unik, Nama Lengkap 300 karakter, Password valid → Buat Akun Instruktur. Otomatis: TC20-E (`tests/e2e/0006-pengguna-field-instruktur-test.spec.ts`, trace `results/tests/0006-pengguna-field-instruktur-test/traces/TC20-E.zip`)
- **Environment:** staging, baseURL `https://ppkb-pai.internal.impstudio.id/`
- **Expected:** pesan validasi panjang di form, atau nama tersimpan utuh; tidak ada error server
- **Actual:** halaman "Server Error (500)" tanpa pesan. Reproducible di setiap run. Dugaan: batas panjang kolom nama di database tanpa validasi form (belum diverifikasi)
- **Status:** open — belum dilaporkan ke developer. Tidak terkait langsung dengan field Tingkat Instruktur

---

## Riwayat Run

| Tanggal | Test | Hasil | Catatan |
|---------|------|-------|---------|
| 2026-12-14 | 0001-distribusi-peserta-jenjang-test | 16 pass / 1 fail | TC06-P fail karena test belum memilih Materi (kesalahan test, bukan bug aplikasi). Run awal dengan worker default timeout karena server lambat; worker diturunkan ke 2 |
| 2026-12-14 | 0001-distribusi-peserta-jenjang-test | 17 pass / 0 fail | Setelah TC06-P diperbaiki (pilih Materi untuk Instruktur). Temuan Bug #1 dan #2 tetap menunggu konfirmasi PO |
| 2026-12-15 | 0002-jumlah-peserta-siaga-test | 16 pass / 2 fail | Run awal: TC06-P (DIKSUS tanpa angka, ternyata staging tanpa data SLB) dan TC07-P (kursus DASMEN 4 jenjang 404 untuk Fasilitator, kesalahan test) |
| 2026-12-15 | 0002-jumlah-peserta-siaga-test | 17 pass / 1 fail | TC07-P diperbaiki (pakai kursus dari filter Fasilitator). TC06-P tetap fail sampai dikonfirmasi tim |
| 2026-12-15 | 0002-jumlah-peserta-siaga-test | 18 pass / 0 fail | TC06-P diubah menerima kondisi tanpa jumlah (staging tanpa data SLB, dikonfirmasi tim) |
| 2026-12-15 | 0003-landing-hapus-daftar-test | 9 pass / 0 fail | Run pertama langsung lulus. TC07-N semula diperkirakan fail karena capture HTML login usang (masih ada link Daftar); halaman login live sudah bersih |
| 2026-12-15 | 0004-monitoring-benar-salah-autocomplete-test | P1: 2 pass / 2 fail (TC14-N, TC16-N); run penuh: 22 pass / 1 fail (TC09-P) | Semua kesalahan test, bukan bug aplikasi: locator "Tidak ditemukan" ikut cocok dengan teks sr-only (TC16-N), `course_id` di luar hak akses dijawab 404 sehingga combobox memang tidak ada (TC14-N), label tombol reset di tab ini "Reset pelatihan" (TC09-P) |
| 2026-12-15 | 0004-monitoring-benar-salah-autocomplete-test | 23 pass / 0 fail | Setelah locator dan ekspektasi TC14-N diperbaiki. Dijalankan 4x berturut-turut setelah perbaikan, semuanya lulus |
| 2026-12-15 | 0005-progres-kelulusan-quiz-test | P1: 8 pass / 0 fail / 1 skip (TC20-E); run penuh: 22 pass / 3 fail / 2 skip | TC17-E dan TC21-E fail karena kesalahan test (banner lulus bertuliskan "Selamat, Anda Lulus!", bukan "Lulus" saja); TC27-N fail = temuan aplikasi (Bug #1) |
| 2026-12-15 | 0005-progres-kelulusan-quiz-test | 24 pass / 1 fail (TC27-N) / 2 skip (TC19-E, TC20-E) | Setelah penanda banner lulus diperbaiki. Dijalankan 3x setelah perbaikan (termasuk validasi akhir dengan `--output=test-results-0005`), hasil sama. TC19-E (tidak ada nilai desimal pada kursus ber-KKM) dan TC20-E (mengubah data uji permanen) ditandai `test.fixme` |

| 2026-12-15 | 0005-progres-kelulusan-quiz-test | 24 pass / 1 fail (TC27-N) / 2 skip + TC20-E manual Pass | Setelah TC20-E dijalankan manual oleh tester (Pass), run otomatis diulang: hasil tidak berubah, data uji (Tidak Lulus) tidak terpengaruh. TC19-E tidak dapat diuji: nilai pecahan dibulatkan ke atas (KEP-006) |

| 2026-12-15 | 0005-progres-kelulusan-quiz-test | 24 pass / 1 fail (TC27-N) / 1 skip (TC20-E manual Pass) | TC19-E dihapus dari plan dan spec (KEP-006, report versi 4). Total 26 TC: 25 pass (24 otomatis + 1 manual) / 1 fail |

| 2026-12-15 | 0005-progres-kelulusan-quiz-test | 25 pass / 0 fail / 1 skip (TC20-E manual Pass) | `/imp.run`: TC27-N kini Pass karena developer memperbaiki teks "Belum Lulus" → "Tidak Lulus" (Bug #1 closed). Total 26/26 Pass |

| 2026-12-15 | 0005-progres-kelulusan-quiz-test | 27 pass / 0 fail / 1 skip (TC20-E manual Pass) | Ditambah TC28-P (halaman Quiz status Lulus) dan TC29-N (halaman Quiz status Tidak Lulus) atas usulan tester; blok status di halaman Quiz sebelumnya belum dicakup (TC03-P/TC09-N hanya daftar materi). Total 28/28 Pass |

| 2026-12-15 | 0006-pengguna-field-instruktur-test | P1: 4 pass / 3 fail → 7 pass / 0 fail; run penuh: 21 pass / 2 fail → 22 pass / 1 fail (TC20-E) | Kesalahan test yang diperbaiki: sukses buat akun ternyata redirect 302 kembali ke form kosong plus pesan "berhasil dibuat" (bukan pindah halaman), dan password turunan RUN_ID ditolak "terlalu mirip dengan email" (TC19-E). TC20-E fail = temuan aplikasi (Bug #2). Run final dengan reporter json: 22 pass / 1 fail, 32 detik |

| 2026-12-15 | 0007-kursus-instruktur-pengajar-test | P1: 5 pass / 3 fail → 8 pass / 0 fail; run penuh: 24 pass / 0 fail (2x), 68 detik | Semua kegagalan awal kesalahan test: (1) toast sukses "berhasil dibuat" cepat hilang, sukses kini diverifikasi lewat redirect ke daftar; (2) Judul Kursus menolak karakter `#` ("Hanya boleh huruf, angka, spasi, dan tanda baca umum"), sehingga judul uji bernomor `#1` ditolak. Tidak ada temuan aplikasi |

---

## Catatan Environment

- baseURL: `https://ppkb-pai.internal.impstudio.id/`
- Basic auth: tidak
- Browser: chromium
- Login form dilindungi Cloudflare Turnstile sehingga tidak bisa otomatis. Sesi dibuat manual lewat `tests/support/helpers/save-auth-state.ts <role>` dan disimpan di `tests/fixtures/.auth/<role>.json` (di-gitignore). Sesi bisa kedaluwarsa dan perlu dibuat ulang.
- Server lambat di bawah beban paralel (navigasi sampai ~15 detik), jadi `workers` di `playwright.config.ts` diset 2.
- Angka peserta berubah selama sprint (kursus DASMEN SD: 19 → 20 pada hari yang sama), jadi beberapa TC memeriksa konsistensi, bukan angka tetap.
- Folder `test-results/` bisa dibersihkan oleh run lain di repo yang sama (Playwright menghapus `outputDir` saat mulai). Untuk menjaga video tetap utuh, run 0004 memakai `--output=test-results-0004` (sudah di-gitignore lewat `test-results-*/`). Flag `--reporter=list` di CLI juga menimpa reporter json dari config; tambahkan `json` bila butuh `results.json`.
- Tab Benar/Salah: Admin dan Fasilitator memakai `/fasilitator/monitoring/?tab=benar-salah`, Instruktur `/instruktur/monitoring/?tab=benar-salah`. Field Pelatihan/Pelajaran berupa combobox dengan `data-testid` `true-false-course-search` dan `true-false-lesson-search`.
- 0005 memakai akun peserta uji `rakibpeserta2@yopmail.com` (sesi `tests/fixtures/.auth/peserta2.json`, dibuat dengan `tests/support/helpers/save-auth-state-adhoc.ts` yang membaca kredensial dari env `ADHOC_EMAIL`/`ADHOC_PASSWORD`, tidak ada di `credentials.ts`). Data uji: kursus "Kursus DASMEN SD 14Des 2026" s.d. "… 5"; tes membaca data yang sudah ada (read-only) dan bergantung pada kondisi Quiz akun itu — jangan menyelesaikan/mengulang Quiz di akun tersebut.
- Tampilan Progres Belajar Peserta untuk Instruktur per Materi (`bundle_id`): kolom "Progres Materi", tanpa kotak pencarian dan tanpa Lihat Detail.
- 0006 membuat akun nyata di staging (`qa-<label>-<runId>@yopmail.com`) dan tiap pembuatan mengirim email kredensial ke yopmail. UI tidak punya fitur hapus (hanya Nonaktifkan), jadi akun menumpuk: 12 per run penuh, 55 akun uji tercatat per 2026-12-15 15:15 (termasuk run iterasi). Halaman Tambah Akun Instruktur: sukses = 302 kembali ke form kosong + pesan "Akun instruktur … berhasil dibuat"; duplikat = 200 + "Email sudah terdaftar."; password ditolak bila mirip email. Field Tingkat Instruktur hanya ada di Edit akun ber-role Instruktur (`data-testid` `user-profile-edit-input-tingkat_instruktur`).
- Instruktur punya URL Monitoring sendiri (`/instruktur/monitoring/`); URL fasilitator mengembalikan 403. Section Distribusi untuk Instruktur baru tampil setelah memilih Pelatihan **dan** Materi (`bundle_id`); Admin dan Fasilitator cukup memilih kursus.
- 0007 membuat kursus nyata di staging (judul `QA Test Kursus <label> <runId> n<seq>`, sekitar 10 per run penuh) dan tidak bisa dibersihkan lewat UI. Ada juga beberapa kursus `QA Probe` dari penelusuran awal. Form Tambah Kursus Admin `/moderation/all-courses/create/` dan Fasilitator `/fasilitator/courses/create/` memakai `data-testid` berprefiks `admin-course-form-` / `fasilitator-course-form-`; sukses simpan = 302 ke daftar (+ toast singkat), gagal = 200 dengan alert "Gagal membuat kursus. Periksa kembali isian form." dan pesan "Pilih minimal satu instruktur pengajar." Judul Kursus hanya menerima huruf, angka, spasi, dan tanda baca umum (tanpa `#`, `<`, `>`, `@`, `%`, `*`, `&`, `^`). Kursus lama untuk TC13-N/TC14-N: `05345ed7-07fb-4c1c-a754-90b0c6b7fa88` (jangan diisi Instruktur Pengajar-nya, kalau tidak kedua TC jadi Block).

---

## TODO / Follow-up

- [x] Syarat memilih Materi untuk Instruktur dikonfirmasi disengaja (Admin dan Fasilitator cukup memilih kursus)
- [ ] Cek perhitungan DIKSUS → SLB dengan angka nyata di env yang punya data SLB
- [ ] Konfirmasi ke developer perilaku akhir `/accounts/signup/` (saat ini 200 "Pendaftaran Ditutup", tiket 00162M menyebut opsi redirect)
- [ ] Siapkan kursus uji dengan data tetap, termasuk DASMEN tepat 2 jenjang
- [ ] Tambah TC kursus PAUD yang sudah berpeserta dan pemilihan kursus lewat klik dropdown
- [ ] Folder `screenshots/` hasil test masih di-gitignore (`.gitignore` baris `results/*/*/screenshots/`), padahal report memakai path relatif `./screenshots/...`. Hapus baris itu supaya gambar ikut ter-commit
- [ ] 0004: pertimbangkan tooltip untuk nama pelatihan yang terpotong, dan samakan label tombol reset antar tab Monitoring (observasi UX minor)
- [x] 0005: Bug #1 ("Belum Lulus") diperbaiki developer dan terverifikasi; Catatan #4 sudah menjadi isu ke developer (menunggu perbaikan); Catatan #5 ditutup (KEP-007)
- [ ] 0005: siapkan akun/kursus dengan Quiz belum dibuka untuk sisi peserta TC10-N
- [ ] Minta Turnstile dinonaktifkan atau pakai test sitekey di environment internal
- [ ] 0006: laporkan Bug #2 (Nama Lengkap 300 karakter → 500) ke developer; konfirmasi penamaan tiket 00162X (Nasional/Provinsi/Kab-Kota di "Tambah Pengguna") vs staging (Pusat/Wilayah/Kabupaten di "Tambah Akun Instruktur"), dan maksud teks "Password tidak dikirim lewat email" vs "Email kredensial telah dikirim"
- [ ] 0006: bersihkan atau nonaktifkan akun uji `qa-*@yopmail.com` di staging (55 akun per 2026-12-15), dan pertimbangkan afterAll Nonaktifkan atau minta fitur hapus
- [ ] 0007: tidak ada fitur hapus kursus di UI, jadi kursus uji `QA Test Kursus ...` dan `QA Probe ...` menumpuk di staging. Minta fitur hapus/arsip atau pembersihan oleh DBA
