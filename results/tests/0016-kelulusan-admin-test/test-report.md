# Test Type: Functionality

> ✅ **FINAL — Test Completed** (2026-12-29, version 5)
> Test selesai dengan hasil di bawah. Untuk re-run, jalankan `/imp.run 0016-kelulusan-admin-test` (update field hasil) atau `/imp.plan` ulang (file ini akan di-archive ke `test-report.{timestamp}.md.bak`).
>
> 🔄 **Revisi v2 (2026-12-21)** — /imp.replan — fitur Kelulusan digabung dari tiket 0016BM, 0016BN, 0016BO (KEP-025, KEP-026); KEP-024 dibatalkan; TC impor dan sinkronisasi ditambahkan. TC: 1 diubah (TC16-P); 39 ditambah (TC33-P, TC34-P, TC35-P, TC36-P, TC37-P, TC38-P, TC39-P, TC40-P, TC41-N, TC42-N, TC43-N, TC44-N, TC45-N, TC46-N, TC47-N, TC48-N, TC49-N, TC50-N, TC51-N, TC52-N, TC53-N, TC54-E, TC55-E, TC56-E, TC57-E, TC58-E, TC59-E, TC60-P, TC61-P, TC62-P, TC63-P, TC64-P, TC65-P, TC66-P, TC67-P, TC68-N, TC69-N, TC70-N, TC71-E); tabel tiket: 31 ditambah.
>
> 🔄 **Revisi v3 (2026-12-22)** — /imp.replan — keputusan BA 2026-12-22: no. akun tidak terdaftar boleh (KEP-027, TC43-N dihapus), label "Belum dikirim" diterima (KEP-028, TC16-P diubah), payload tidak wajib tampil (KEP-029, TC65-P dihapus). TC: 2 dihapus (TC43-N, TC65-P); 5 diubah (TC16-P, TC38-P, TC39-P, TC63-P, TC67-P); tabel tiket: 4 diubah. Perlu dijalankan ulang: TC16-P, TC38-P, TC39-P, TC63-P, TC67-P (`/imp.run`).
>
> 🔄 **Revisi v4 (2026-12-22)** — /imp.replan — tiket 0016BS (menu Kelulusan role Instruktur Nasional, lihat saja) digabung ke fitur Kelulusan (KEP-030); TC akses, daftar baca-saja, penolakan role lain, dan endpoint impor/sinkron 403 ditambahkan. TC: 18 ditambah (TC72-P, TC73-P, TC74-P, TC75-P, TC76-P, TC77-P, TC78-P, TC79-N, TC80-N, TC81-N, TC82-N, TC83-N, TC84-N, TC85-N, TC86-N, TC87-N, TC88-E, TC89-E); tabel tiket: 8 ditambah. Dijalankan 2026-12-22: TC72-P sampai TC89-E semuanya Pass (suite penuh 87/87).
>
> 🔄 **Revisi v5 (2026-12-29)** — /imp.replan — tiket 0016FA (disalin 2026-12-29): filter Kelulusan diterapkan otomatis, tombol Cari dihapus. TC: 16 diubah (TC06-P, TC07-P, TC08-P, TC09-P, TC10-P, TC11-P, TC12-P, TC15-P, TC19-N, TC20-N, TC21-N, TC22-N, TC26-E, TC67-P, TC74-P, TC75-P); 6 ditambah (TC90-P, TC91-P, TC92-P, TC93-P, TC94-N, TC95-E); tabel tiket: 3 ditambah. Perlu dijalankan ulang: TC06-P, TC07-P, TC08-P, TC09-P, TC10-P, TC11-P, TC12-P, TC15-P, TC19-N, TC20-N, TC21-N, TC22-N, TC26-E, TC67-P, TC74-P, TC75-P, TC90-P, TC91-P, TC92-P, TC93-P, TC94-N, TC95-E (`/imp.run`).

## TITLE NAME
Testing menu Kelulusan (Admin): daftar, pencarian, filter, pagination, Import data lulus, dan Sinkronisasi ke SIAGA

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-21

## Status
✅ FINAL — Test Completed

## Group Menu
Admin Panel → Sertifikat → Kelulusan; Instruktur → Kelulusan (tiket 0016BS)

## Description
Memastikan fitur Kelulusan di Admin Panel berjalan: daftar peserta lulus beserta program dan kursus LMS-nya, pencarian, filter Jenjang dan Pelatihan, pagination di sisi server (tiket 0016BM); Import data lulus dengan validasi dan pratinjau (tiket 0016BN); dan Sinkronisasi ke SIAGA (tiket 0016BO); serta menu Kelulusan role Instruktur Nasional yang bersifat lihat saja (tiket 0016BS).

### Sumber validasi skenario
0. Tiket [#0016BM](https://sentric.impstudio.id/ticket/0016BM/) — seluruh tiket: Role User, Goal, Fields, Flow, Constraint, To Do, Acceptance Criteria (dibaca 2026-12-21; terpotong di Acceptance Criteria — AC dari salinan `docs/tiket/0016BM.md`, diverifikasi nyambung dengan versi live, disalin 2026-12-21)
0'. Tiket [#0016BN](https://sentric.impstudio.id/ticket/0016BN/) — seluruh tiket (Import data lulus: template, .xlsx/.csv maks. 5 MB, kursus LMS opsional, validasi per baris, duplikat, pratinjau, simpan); dibaca 2026-12-21 dari salinan `docs/tiket/0016BN.md` (tempel manual, lengkap sampai AC 13). Label tabel Ref: `BN-Flow n`, `BN-AC n`
0''. Tiket [#0016BO](https://sentric.impstudio.id/ticket/0016BO/) — seluruh tiket (Sinkronisasi ke SIAGA: badge, bilah status, modal konfirmasi/progres/hasil, payload, log); dibaca 2026-12-21 dari salinan `docs/tiket/0016BO.md` (tempel manual, lengkap sampai AC 11). Label tabel Ref: `BO-Flow n`, `BO-AC n`
0'''. Tiket [#0016BS](https://sentric.impstudio.id/ticket/0016BS/) — seluruh tiket (menu Kelulusan role Instruktur Nasional, lihat saja: tabel, pencarian, filter, pagination; tanpa impor, sinkronisasi, bilah status, dan penanda belum sinkron; endpoint impor/sinkron 403; Provinsi dan Kab/Kota tidak melihat menu); dibaca 2026-12-22 dari salinan `docs/tiket/0016BS.md` (tempel manual, lengkap sampai AC 7). Label tabel Ref: `BS-Flow n`, `BS-AC n`. URL staging `/instruktur/kelulusan/` (KEP-030)
0''''. Tiket [#0016FA](https://sentric.impstudio.id/ticket/0016FA/) — seluruh tiket (CR: dropdown filter diterapkan otomatis, tombol Cari dihapus, Reset tetap, pencarian lewat Enter; halaman Admin dan Instruktur); disalin 2026-12-29 dari web ke `docs/tiket/0016FA.md`. Label tabel Ref: `FA-Goal n`. Menggantikan pengamatan tombol Cari di bawah
- Registri keputusan: KEP-023 (data uji lewat Import data lulus), KEP-025 (tiga tiket satu test, menggantikan KEP-024), KEP-026 (kirim SIAGA: satu sungguhan, sisanya mock)
- Dokumen acuan lain (`dokumen_acuan` di `qa-kit.config.json`): tidak dikonfigurasi
- Pengamatan staging 2026-12-21 (halaman `/moderation/kelulusan/` kosong): form GET dengan parameter `q`, `jenjang`, `kursus` (`none` untuk tanpa kursus), `per_page`, `page`; dropdown Jenjang: Semua jenjang, SD, SMP, SMA, SMK, SLB; dropdown Pelatihan baru berisi Semua pelatihan dan Tanpa kursus (di luar LMS) karena belum ada data berkursus; dropdown Baris per halaman 10/25/50; tombol Cari dan Reset

> ⚠️ **Selisih tiket vs staging** (KEP-025): URL tiket `/admin/kelulusan` (usulan) → staging `/moderation/kelulusan/` (`/admin/kelulusan` memberi 404); staging punya filter Status sinkron (Belum dikirim/Berhasil/Tidak cocok/Gagal) yang tidak disebut di tiket (TC67-P); modal impor staging menyebut batas 1000 baris yang tidak ada di tiket 0016BN (TC59-E). Penanda "Belum sinkron" di tiket diganti "Belum dikirim" di staging; BA menerima label staging (KEP-028). No. akun tidak terdaftar boleh tersimpan (KEP-027) dan payload tidak wajib tampil di UI (KEP-029).
> ⚠️ Pesan keadaan kosong tiket tidak menyebut teks pasti; staging menampilkan "Belum ada data kelulusan" untuk tabel tanpa data — pesan untuk hasil pencarian/filter tanpa kecocokan belum teramati (TC19-N, TC20-N).

### Flow Tiket
| # | Langkah Flow | Dicakup oleh |
|---|--------------|--------------|
| 1 | Admin membuka menu Kelulusan → tabel tampil, urut data terbaru di atas | TC01-P, TC02-P, TC05-P |
| 2 | Admin mengetik kata kunci dan/atau memilih filter → tabel tersaring, halaman kembali ke 1 | TC06-P, TC07-P, TC08-P, TC09-P, TC10-P, TC11-P, TC12-P, TC19-N, TC21-N, TC22-N |
| 3 | Admin berpindah halaman lewat pagination | TC13-P, TC14-P, TC15-P, TC32-E |
| BN-Flow1 | Admin klik Import data lulus → modal berisi petunjuk, tombol Unduh template, dan area unggah | TC33-P, TC34-P, TC53-N |
| BN-Flow2 | Admin unggah berkas → pratinjau: ringkasan (total baris, siap diimpor, bermasalah), dropdown Kursus LMS, tabel baris dengan keterangan Valid/alasan error | TC35-P, TC36-P, TC37-P, TC52-N, TC59-E |
| BN-Flow3 | Mengganti pilihan kursus menjalankan ulang validasi duplikat | TC40-P |
| BN-Flow4 | Admin klik Simpan → hanya baris valid disimpan dengan kursus_id terpilih (atau null), belum sinkron → modal tertutup, notifikasi jumlah data tersimpan | TC38-P, TC39-P, TC51-N, TC55-E, TC58-E |
| BO-Flow1 | Admin klik Sinkronisasi ke SIAGA → modal konfirmasi berisi jumlah data yang akan dikirim; bila tidak ada data baru, modal menyatakan semua sudah tersinkron | TC53-N, TC62-P, TC64-P, TC68-N |
| BO-Flow2 | Admin klik Kirim ke SIAGA → progres pengiriman → hasil: jumlah berhasil, gagal, dan tidak cocok | TC63-P, TC70-N |
| BO-Flow3 | Data berhasil → status tersinkron + sinkron_at; data gagal tetap belum sinkron dan bisa dikirim ulang | TC63-P, TC69-N |
| BS-Flow1 | 0016BS: Instruktur Nasional login → membuka menu Kelulusan → melihat, mencari, dan menyaring data kelulusan | TC72-P |

### AC Tiket
| # | Kriteria | Dicakup oleh |
|---|----------|--------------|
| 1 | Menu Kelulusan tampil di sidebar admin LMS dan membuka halaman daftar kelulusan | TC01-P, TC23-N, TC24-N |
| 2 | Tabel menampilkan kolom No, Nama, No. Akun, Jenjang, Program, Mode | TC02-P, TC30-E |
| 3 | Kolom Program menampilkan teks program Kemenag dan baris "Kursus LMS: [nama kursus]" bila terhubung ke kursus | TC03-P |
| 4 | Data tanpa kursus menampilkan "Kursus LMS: tidak terhubung (kegiatan di luar LMS)" | TC04-P |
| 5 | Pencarian menemukan data berdasarkan sebagian nama atau sebagian no. akun | TC06-P, TC07-P, TC26-E |
| 6 | Filter Jenjang hanya menampilkan data dengan jenjang terpilih | TC08-P, TC17-P |
| 7 | Filter Pelatihan menampilkan data kursus terpilih; opsi "Tanpa kursus" hanya menampilkan data tanpa kursus | TC09-P, TC10-P, TC17-P, TC25-N |
| 8 | Pencarian dan kedua filter dapat dipakai bersamaan | TC11-P, TC20-N |
| 9 | Mengubah pencarian/filter mengembalikan tabel ke halaman 1 | TC12-P |
| 10 | Pagination menampilkan keterangan "Menampilkan x–y dari z peserta" dan pilihan 10/25/50 baris | TC13-P, TC15-P, TC27-E, TC28-E, TC29-E |
| 11 | Data yang belum dikirim ke SIAGA bertanda "Belum sinkron" (staging memakai "Belum dikirim", KEP-028) | TC16-P |
| 12 | Bila tidak ada data yang cocok, tampil pesan keadaan kosong | TC19-N, TC20-N |
| BN-AC1 | 0016BN: Tombol Import data lulus membuka modal impor | TC33-P |
| BN-AC2 | 0016BN: Unduh template menghasilkan berkas dengan kolom No. Akun, Nama, Jenjang, Program, Mode tanpa kolom kursus | TC34-P |
| BN-AC3 | 0016BN: Berkas .xlsx dan .csv bisa diunggah; berkas lain atau lebih dari 5 MB ditolak dengan pesan | TC35-P, TC36-P, TC41-N, TC42-N |
| BN-AC4 | 0016BN: Pratinjau menampilkan total baris, jumlah siap diimpor, jumlah bermasalah, dan keterangan per baris | TC35-P, TC36-P, TC57-E |
| BN-AC5 | 0016BN: Dropdown Kursus LMS opsional dengan bawaan "Tanpa kursus — kegiatan di luar LMS" | TC37-P |
| BN-AC6 | 0016BN: Baris dengan nama kosong, jenjang tidak dikenal, program kosong, atau mode selain Daring/Luring ditandai bermasalah (no. akun tidak terdaftar boleh tersimpan, KEP-027) | TC44-N, TC45-N, TC46-N, TC47-N |
| BN-AC7 | 0016BN: Dengan kursus dipilih, peserta yang sudah tercatat lulus di kursus yang sama ditandai duplikat | TC48-N |
| BN-AC8 | 0016BN: Tanpa kursus, peserta dengan teks program sama yang sudah tercatat (tanpa kursus) ditandai duplikat | TC49-N, TC54-E |
| BN-AC9 | 0016BN: Baris ganda di dalam berkas yang sama ditandai duplikat | TC50-N |
| BN-AC10 | 0016BN: Mengganti pilihan kursus memperbarui hasil validasi | TC40-P |
| BN-AC11 | 0016BN: Simpan hanya menyimpan baris valid, dengan kursus terpilih atau tanpa kursus, berstatus belum sinkron | TC38-P, TC39-P, TC55-E |
| BN-AC12 | 0016BN: Tombol Simpan nonaktif bila tidak ada baris valid | TC51-N, TC56-E |
| BN-AC13 | 0016BN: Setelah simpan, tabel Kelulusan langsung menampilkan data baru | TC38-P, TC39-P |
| BO-AC1 | 0016BO: Tombol Sinkronisasi ke SIAGA menampilkan jumlah data belum sinkron; badge hilang bila nol | TC60-P |
| BO-AC2 | 0016BO: Bilah status menampilkan jumlah data belum sinkron dan waktu sinkron terakhir | TC61-P |
| BO-AC3 | 0016BO: Bila tidak ada data belum sinkron, modal menyatakan semua data sudah tersinkron tanpa pengiriman | TC68-N |
| BO-AC4 | 0016BO: Modal konfirmasi menampilkan jumlah data yang akan dikirim | TC62-P |
| BO-AC5 | 0016BO: Hanya data berstatus belum sinkron yang dikirim | TC64-P |
| BO-AC6 | 0016BO: Payload memuat program (teks Kemenag) serta lms_program_id dan lms_program_nama, keduanya null untuk data tanpa kursus | — Tidak dicakup: payload tidak ditampilkan di UI LMS dan tidak wajib (KEP-029) |
| BO-AC7 | 0016BO: Data yang diterima SIAGA berubah menjadi tersinkron dan penanda "Belum dikirim" (tiket: "Belum sinkron", KEP-028) hilang di tabel | TC16-P, TC63-P, TC67-P |
| BO-AC8 | 0016BO: Data gagal tetap belum sinkron dan dapat dikirim ulang | TC69-N |
| BO-AC9 | 0016BO: Mengirim ulang data yang sama tidak membuat data ganda di SIAGA | TC71-E |
| BO-AC10 | 0016BO: Hasil sinkronisasi menampilkan jumlah berhasil, gagal, dan tidak cocok | TC63-P, TC69-N, TC70-N |
| BO-AC11 | 0016BO: Setiap pengiriman tercatat di log integrasi LMS | TC66-P |
| BS-AC1 | 0016BS: Menu Kelulusan tampil pada navigasi role Instruktur Nasional | TC72-P |
| BS-AC2 | 0016BS: Menu Kelulusan tidak tampil untuk Instruktur Provinsi dan Instruktur Kab/Kota | TC79-N, TC80-N, TC81-N |
| BS-AC3 | 0016BS: Halaman menampilkan tabel, pencarian, filter Jenjang, filter Pelatihan, dan pagination yang sama dengan menu Kelulusan admin | TC73-P, TC74-P, TC75-P, TC76-P, TC77-P, TC87-N, TC89-E |
| BS-AC4 | 0016BS: Tombol Import data lulus dan Sinkronisasi ke SIAGA tidak tampil untuk Instruktur Nasional | TC78-P |
| BS-AC5 | 0016BS: Bilah status sinkron dan penanda "Belum sinkron" tidak tampil untuk Instruktur Nasional (staging: label "Belum dikirim", KEP-028) | TC78-P, TC88-E |
| BS-AC6 | 0016BS: Permintaan impor atau sinkronisasi dari akun Instruktur Nasional ditolak dengan 403 | TC84-N, TC85-N, TC86-N |
| BS-AC7 | 0016BS: Akses langsung ke URL menu Kelulusan oleh role tanpa izin ditolak | TC79-N, TC80-N, TC81-N, TC82-N, TC83-N, TC86-N |
| FA-Goal1 | 0016FA: Memilih nilai di dropdown filter langsung menampilkan hasilnya | TC08-P, TC09-P, TC10-P, TC11-P, TC12-P, TC15-P, TC20-N, TC67-P, TC75-P, TC90-P, TC91-P, TC95-E |
| FA-Goal2 | 0016FA: Tombol Cari tidak ada lagi, tombol Reset tetap ada | TC92-P, TC93-P |
| FA-Goal3 | 0016FA: Pencarian nama atau no. akun dijalankan dengan menekan Enter | TC06-P, TC07-P, TC11-P, TC19-N, TC21-N, TC22-N, TC26-E, TC74-P, TC75-P, TC94-N |

## Pre-Condition
1. Login sebagai Admin (sesi tersimpan `tests/fixtures/.auth/admin.json`; login form dilindungi Turnstile, buat manual dengan `save-auth-state.ts`)
2. Masuk menu Kelulusan (Admin Panel → Sertifikat → Kelulusan, `/moderation/kelulusan/`)
3. Data uji Kelulusan (SEED-KLS) disiapkan lewat Import data lulus (KEP-023): ≥ 60 baris campuran jenjang SD/SMP/SMA/SMK/SLB dan mode Daring/Luring; sebagian baris dengan kursus LMS A, sebagian dengan kursus LMS B, sebagian tanpa kursus; No. Akun memakai akun peserta yang sudah terdaftar (satu akun boleh dipakai lebih dari satu baris dengan program/kursus berbeda); minimal satu No. Akun berawalan angka nol; nama berhuruf campuran besar/kecil
4. Penyiapan data idempoten: impor ulang menolak duplikat, tidak menambah baris
5. Urutan eksekusi serial (`--workers=1`): TC68-N (tanpa data belum sinkron) dijalankan sebelum seed; seed lewat TC38-P, TC39-P, TC55-E; TC63-P (kirim sungguhan) setelah seed dan sebelum TC64-P, TC66-P, TC71-E
6. TC72-TC89 (menu Instruktur Nasional, tiket 0016BS) dijalankan setelah seed dan sebelum TC63-P: TC78-P butuh data belum dikirim (menambah 3 baris bila belum ada) dan TC85-N membandingkan badge dan log sebelum/sesudah permintaan sinkron ditolak
7. Aksi PERMANEN di staging (tidak ada fitur hapus di UI): TC38-P, TC39-P, TC55-E menambah data kelulusan; TC63-P mengirim ke SIAGA staging dan menjadikan data tersinkron (KEP-026)

## User Role
Admin (Admin Pusat LMS PPKB); Instruktur Nasional (tiket 0016BS, baca saja)

## User Login Data
username: admin (dari `tests/fixtures/credentials.ts`, role `admin`)
password: (dari `tests/fixtures/credentials.ts`)

## Test Data
- SEED-KLS: lihat Pre-Condition 3; kata kunci pencarian diambil dari data seed (sebagian nama, sebagian no. akun, huruf besar dan kecil)
- Berkas impor dibuat spec (.csv, .xlsx) dengan variasi: valid, no. akun tidak terdaftar, nama/program kosong, jenjang "SMX", mode "Hybrid", duplikat, >5 MB, 1001 baris, header saja
- Payload input: `<script>alert(1)</script>`, `' OR '1'='1`, `%` dan `_` (wildcard LIKE), string 500 karakter
- Parameter URL: `?q=`, `?jenjang=`, `?kursus=<id|none>`, `?page=`, `?per_page=`
- Akun role Peserta (`rakibpeserta@yopmail.com`) untuk uji akses ditolak
- Akun Instruktur (sesi tersimpan, KEP-030): Nasional instruktur_i1 (SD), instruktur_i4 (SMP), instruktur_i7 (SMA), instruktur (TK-PAUD); Provinsi instruktur_i2; Kabupaten instruktur_i3; tanpa Tingkat instruktur_i5; plus Fasilitator dan Admin untuk uji akses ditolak

**Lifecycle**: skipped (no delete UI) — TC Simpan impor dan TC kirim SIAGA menghasilkan data permanen; data unik per run (program dan nama bertanda tanggal) agar tidak terhitung duplikat

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | ±1,0 menit (1 worker, 28 TC terdampak 0016FA); suite penuh terakhir ±2,8 menit (2026-12-22) |
| **Total Test Cases** | 93 |
| **Browser** | Chromium (Desktop Chrome 1280×720) |
| **Playwright Version** | 1.65.2 |
| **Node Version** | v22.14.0 |
| **Execution Date** | 2026-12-29 (28 TC); 2026-12-22 (65 TC lainnya) |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 0 |
| Pass | 93 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **93** |

**Result**: 93/93 Pass; 0 Fail; 0 Block. 28 TC dijalankan 2026-12-29 setelah tiket 0016FA (22 TC yang diubah atau baru, 6 TC regresi). 65 TC lainnya memakai hasil run 2026-12-22, sebelum perubahan 0016FA, dan tidak dijalankan ulang.

## Tiket / Reference
[#0016BM](https://sentric.impstudio.id/ticket/0016BM/) · [#0016BN](https://sentric.impstudio.id/ticket/0016BN/) · [#0016BO](https://sentric.impstudio.id/ticket/0016BO/) · [#0016BS](https://sentric.impstudio.id/ticket/0016BS/) · [#0016FA](https://sentric.impstudio.id/ticket/0016FA/)

## Tracker
Feature

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC01-P | Akses menu | Menu Kelulusan tampil di sidebar dan membuka halaman daftar | Menu Kelulusan dapat dibuka dari sidebar Admin Panel | 1. Login sebagai Admin<br>2. Buka Admin Panel<br>3. Klik menu Kelulusan di sidebar | Menu Kelulusan ada di sidebar; halaman daftar kelulusan terbuka (heading Kelulusan, form pencarian, tabel). ⚠️ URL staging `/moderation/kelulusan/` (tiket: `/admin/kelulusan` usulan) | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 1, AC-1 |
| TC02-P | Tampilan tabel | Kolom tabel daftar kelulusan | Header tabel sesuai tiket | 1. Buka menu Kelulusan dengan data seed<br>2. Baca header tabel | Header tabel berurutan: No, Nama, No. Akun, Jenjang, Program, Mode; tiap baris memuat nilai Jenjang dan Mode (Daring/Luring) | Hasilnya sama | 0.8s | Positive | Pass | P2 | Flow 1, AC-2 |
| TC03-P | Tampilan tabel | Kolom Program baris berkursus | Baris terhubung kursus menampilkan teks program dan baris kecil Kursus LMS | 1. Buka menu Kelulusan<br>2. Cari baris seed yang terhubung ke kursus LMS A | Kolom Program memuat teks program Kemenag, dan di bawahnya baris kecil "Kursus LMS: [nama kursus A]" | Hasilnya sama | 1.2s | Positive | Pass | P2 | AC-3 |
| TC04-P | Tampilan tabel | Kolom Program baris tanpa kursus | Baris tanpa kursus menampilkan keterangan tidak terhubung | 1. Buka menu Kelulusan<br>2. Cari baris seed tanpa kursus | Kolom Program memuat teks program dan baris kecil "Kursus LMS: tidak terhubung (kegiatan di luar LMS)" | Hasilnya sama | 0.9s | Positive | Pass | P2 | AC-4 |
| TC05-P | Urutan data | Data terbaru di atas | Urutan default daftar adalah data terbaru di atas (Prioritas diturunkan ke P3: urutan tampilan) | 1. Buka menu Kelulusan tanpa filter<br>2. Bandingkan baris paling atas dengan data seed yang terakhir diimpor | Baris paling atas adalah data yang paling baru dibuat; urutan menurun berdasarkan waktu dibuat | Hasilnya sama | 1.7s | Positive | Pass | P3 | Flow 1 |
| TC06-P | Pencarian | Cari berdasarkan sebagian nama, tanpa membedakan huruf | Pencarian contains pada nama, tidak sensitif huruf | 1. Ketik sebagian nama seed (huruf kecil) di kolom Cari<br>2. Tekan Enter<br>3. Ulangi dengan HURUF BESAR | Tabel hanya memuat baris yang namanya mengandung kata kunci; hasil sama untuk huruf kecil dan besar; z pada keterangan sesuai jumlah hasil | Hasilnya sama | 1.3s | Positive | Pass | P2 | Flow 2, AC-5, FA-Goal3 |
| TC07-P | Pencarian | Cari berdasarkan sebagian no. akun | Pencarian contains pada no. akun | 1. Ketik sebagian no. akun seed di kolom Cari<br>2. Tekan Enter | Tabel hanya memuat baris yang no. akunnya mengandung kata kunci | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 2, AC-5, FA-Goal3 |
| TC08-P | Filter Jenjang | Filter Jenjang menyaring per jenjang | Tiap pilihan jenjang hanya menampilkan data jenjang itu | 1. Pilih Jenjang SD dan tunggu tabel dimuat ulang<br>2. Ulangi untuk SMP, SMA, SMK, SLB<br>3. Pilih Semua jenjang | Untuk tiap jenjang, semua baris berkolom Jenjang sama dengan pilihan; Semua jenjang menampilkan semua data | Hasilnya sama | 3.5s | Positive | Pass | P2 | Flow 2, AC-6, FA-Goal1 |
| TC09-P | Filter Pelatihan | Filter Pelatihan memilih kursus LMS | Memilih satu kursus hanya menampilkan data kursus itu | 1. Buka dropdown Pelatihan, pilih kursus LMS A<br>2. Tunggu tabel dimuat ulang | Semua baris menampilkan "Kursus LMS: [nama kursus A]"; tidak ada baris kursus lain atau tanpa kursus; jumlah sesuai data seed kursus A | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 2, AC-7, FA-Goal1 |
| TC10-P | Filter Pelatihan | Opsi Tanpa kursus (di luar LMS) | Opsi Tanpa kursus hanya menampilkan data tanpa kursus | 1. Pilih Pelatihan "Tanpa kursus (di luar LMS)"<br>2. Tunggu tabel dimuat ulang | Semua baris menampilkan "Kursus LMS: tidak terhubung (kegiatan di luar LMS)"; tidak ada baris berkursus | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 2, AC-7, FA-Goal1 |
| TC11-P | Kombinasi | Pencarian + filter Jenjang + filter Pelatihan bersamaan | Ketiga kriteria diterapkan sekaligus (AND) | 1. Ketik kata kunci seed di kolom Cari lalu tekan Enter<br>2. Pilih Jenjang tertentu dan tunggu tabel dimuat ulang<br>3. Pilih kursus LMS A dan tunggu tabel dimuat ulang | Setiap baris memenuhi ketiganya: nama/no. akun memuat kata kunci, Jenjang sesuai, Kursus LMS sesuai; jumlah ≤ hasil tiap kriteria sendiri | Hasilnya sama | 1.5s | Positive | Pass | P2 | Flow 2, AC-8, FA-Goal1, FA-Goal3 |
| TC12-P | Pagination | Ubah pencarian/filter dari halaman 2 kembali ke halaman 1 | Halaman kembali ke 1 setelah kriteria berubah | 1. Dengan Baris per halaman 10, buka halaman 2<br>2. Pilih Jenjang SD | Tabel tampil dari halaman 1 hasil tersaring (No mulai dari 1; keterangan "Menampilkan 1–…") | Hasilnya sama | 1.0s | Positive | Pass | P2 | Flow 2, AC-9, FA-Goal1 |
| TC13-P | Pagination | Keterangan "Menampilkan x–y dari z peserta" | Teks ringkasan jumlah muncul dan benar | 1. Buka menu Kelulusan, Baris per halaman 10<br>2. Baca keterangan pagination | Muncul "Menampilkan 1–10 dari z peserta" dengan z = total data (≥ 60) | Hasilnya sama | 0.8s | Positive | Pass | P3 | Flow 3, AC-10 |
| TC14-P | Pagination | Pindah halaman dan nomor urut melanjutkan | Kolom No tidak mulai ulang di tiap halaman | 1. Baris per halaman 10<br>2. Catat No halaman 1 (1–10)<br>3. Klik halaman 2 lalu 3 | Halaman 2 bernomor 11–20, halaman 3 bernomor 21–30; keterangan "Menampilkan 11–20 dari z peserta" dst.; baris tidak berulang antar halaman | Hasilnya sama | 1.3s | Positive | Pass | P2 | Flow 3, Constraint 2 |
| TC15-P | Pagination | Pilihan baris per halaman 10/25/50 | Jumlah baris mengikuti pilihan | 1. Pilih Baris per halaman 25 dan tunggu tabel dimuat ulang<br>2. Hitung baris<br>3. Pilih 50 dan tunggu tabel dimuat ulang<br>4. Hitung baris | 25 → 25 baris dan "Menampilkan 1–25 dari z peserta"; 50 → 50 baris dan "Menampilkan 1–50 dari z peserta" | Hasilnya sama | 2.0s | Positive | Pass | P3 | Flow 3, AC-10, FA-Goal1 |
| TC16-P | Penanda sinkron | Data belum dikirim ke SIAGA bertanda "Belum dikirim" | Data hasil impor baru berstatus belum dikirim; label staging "Belum dikirim" dipakai menggantikan "Belum sinkron" di tiket (KEP-028) | 1. Buka menu Kelulusan<br>2. Lihat baris seed yang belum pernah disinkronkan | Baris yang belum dikirim bertanda "Belum dikirim" (disertai tautan Kirim ulang) pada tabel dan pada filter Status sinkron "Belum dikirim" | Hasilnya sama | 1.1s | Positive | Pass | P2 | AC-11, BO-AC7 |
| TC17-P | Opsi filter | Isi dropdown Jenjang dan Pelatihan | Pilihan sesuai tiket | 1. Buka dropdown Jenjang<br>2. Buka dropdown Pelatihan | Jenjang: Semua jenjang, SD, SMP, SMA, SMK, SLB. Pelatihan: Semua pelatihan, kursus LMS yang terhubung ke data seed (A dan B), Tanpa kursus (di luar LMS) | Hasilnya sama | 0.8s | Positive | Pass | P3 | AC-6, AC-7 |
| TC18-P | Server-side | Penyaringan dikerjakan server lewat parameter URL | Membuka URL dengan parameter q, jenjang, kursus, page, per_page langsung menghasilkan daftar tersaring | 1. Buka `/moderation/kelulusan/?q=<kata>&jenjang=SD&kursus=none&per_page=25&page=1` langsung<br>2. Bandingkan dengan hasil lewat form | Tabel sama dengan hasil lewat form; isian form terisi sesuai parameter; data diambil dari server (bukan sekadar sembunyi baris di browser) | Hasilnya sama | 1.8s | Positive | Pass | P2 | Constraint 1 |
| TC33-P | Impor: modal | Tombol Import data lulus membuka modal impor | Modal impor 2 langkah muncul dengan petunjuk, Unduh template, dan area unggah | 1. Buka menu Kelulusan sebagai Admin<br>2. Klik tombol Import data lulus | Modal "Import data lulus" terbuka: petunjuk format (.xlsx/.csv, maks. 5 MB), tombol Unduh template, input berkas, tombol Unggah dan periksa dan Batal | Hasilnya sama | 1.2s | Positive | Pass | P2 | BN-Flow1, BN-AC1 |
| TC34-P | Impor: template | Unduh template berisi kolom yang benar | Template unduhan tanpa kolom kursus | 1. Buka modal Import data lulus<br>2. Klik Unduh template<br>3. Baca header berkas hasil unduhan | Berkas terunduh; header berurutan: No. Akun, Nama, Jenjang, Program, Mode; tidak ada kolom kursus | Hasilnya sama | 1.8s | Positive | Pass | P2 | BN-Flow1, BN-AC2 |
| TC35-P | Impor: pratinjau | Unggah .csv valid menampilkan pratinjau | Pratinjau memuat ringkasan dan keterangan per baris | 1. Siapkan .csv berisi 5 baris valid (no. akun peserta terdaftar, 5 jenjang, Daring/Luring)<br>2. Buka modal impor, pilih berkas<br>3. Klik Unggah dan periksa | Pratinjau tampil: total baris 5, siap diimpor 5, bermasalah 0; tabel baris dengan keterangan Valid; dropdown Kursus LMS tampil; tombol Simpan aktif | Hasilnya sama | 1.5s | Positive | Pass | P2 | BN-Flow2, BN-AC3, BN-AC4 |
| TC36-P | Impor: pratinjau | Unggah .xlsx valid menampilkan pratinjau | Format .xlsx diterima sama seperti .csv | 1. Siapkan .xlsx berisi 5 baris valid<br>2. Buka modal impor, pilih berkas, klik Unggah dan periksa | Pratinjau tampil dengan total 5, siap diimpor 5, bermasalah 0, dan keterangan Valid per baris | Hasilnya sama | 1.6s | Positive | Pass | P2 | BN-Flow2, BN-AC3, BN-AC4 |
| TC37-P | Impor: kursus | Dropdown Kursus LMS opsional dengan bawaan tanpa kursus | Nilai bawaan dropdown sesuai tiket | 1. Unggah berkas valid sampai pratinjau<br>2. Baca isi dan nilai terpilih dropdown Kursus LMS | Bawaan terpilih "Tanpa kursus — kegiatan di luar LMS"; daftar memuat kursus LMS; Simpan tidak mewajibkan memilih kursus | Hasilnya sama | 1.4s | Positive | Pass | P3 | BN-Flow2, BN-AC5 |
| TC38-P | Impor: simpan | Simpan tanpa kursus menyimpan baris valid (PERMANEN) | Data tersimpan tanpa kursus, berstatus belum sinkron; modal tertutup; tabel langsung menampilkan data baru. Aksi permanen di staging, dijalankan sekali dengan data unik | 1. Siapkan .csv berisi N baris valid dengan program unik<br>2. Unggah dan periksa, biarkan Tanpa kursus<br>3. Klik Simpan<br>4. Amati modal, notifikasi, dan tabel Kelulusan | Modal tertutup; notifikasi memuat jumlah data tersimpan = N; tabel menampilkan N baris baru di atas; kolom Program "Kursus LMS: tidak terhubung (kegiatan di luar LMS)"; penanda "Belum dikirim" | Hasilnya sama | 2.3s | Positive | Pass | P1 | BN-Flow4, BN-AC11, BN-AC13 |
| TC39-P | Impor: simpan | Simpan dengan kursus LMS terpilih (PERMANEN) | Semua baris dalam berkas terhubung ke kursus yang dipilih. Aksi permanen di staging | 1. Siapkan .csv berisi M baris valid dengan program unik<br>2. Unggah dan periksa<br>3. Pilih kursus LMS A pada dropdown<br>4. Klik Simpan<br>5. Buka tabel Kelulusan dan filter Pelatihan kursus A | Notifikasi jumlah tersimpan = M; tiap baris menampilkan "Kursus LMS: [nama kursus A]"; status "Belum dikirim"; filter kursus A memuat baris itu | Hasilnya sama | 2.5s | Positive | Pass | P1 | BN-Flow4, BN-AC11, BN-AC13 |
| TC40-P | Impor: kursus | Ganti pilihan kursus menjalankan ulang validasi duplikat | Hasil validasi di pratinjau berubah mengikuti kursus | 1. Siapkan berkas berisi peserta yang sudah tercatat tanpa kursus dan belum tercatat di kursus A<br>2. Unggah, lihat pratinjau (tanpa kursus)<br>3. Ganti dropdown ke kursus A<br>4. Ganti kembali ke Tanpa kursus | Dengan Tanpa kursus baris ditandai duplikat; setelah memilih kursus A baris menjadi Valid (kunci akun + kursus); kembali ke Tanpa kursus ditandai duplikat lagi; ringkasan total/siap/bermasalah ikut berubah | Hasilnya sama | 2.1s | Positive | Pass | P2 | BN-Flow3, BN-AC10 |
| TC60-P | Sinkronisasi: indikator | Badge jumlah data belum sinkron di tombol | Badge mengikuti jumlah data belum sinkron dan hilang bila nol | 1. Buka menu Kelulusan saat ada N data belum sinkron<br>2. Baca tombol Sinkronisasi ke SIAGA | Tombol memuat badge N (= jumlah data belum sinkron di tabel); badge tidak tampil bila N = 0 | Hasilnya sama | 0.9s | Positive | Pass | P2 | BO-AC1 |
| TC61-P | Sinkronisasi: indikator | Bilah status jumlah belum sinkron dan waktu sinkron terakhir | Bilah di atas tabel | 1. Buka menu Kelulusan<br>2. Baca bilah status di atas tabel | Bilah menampilkan jumlah data belum sinkron (atau "Semua data sudah tersinkron") dan "Sinkron terakhir: <tanggal waktu>" | Hasilnya sama | 0.9s | Positive | Pass | P2 | BO-AC2 |
| TC62-P | Sinkronisasi: modal | Modal konfirmasi menampilkan jumlah data yang dikirim | Modal sebelum kirim | 1. Pastikan ada N data belum sinkron<br>2. Klik Sinkronisasi ke SIAGA | Modal konfirmasi menampilkan jumlah data yang akan dikirim = N dan tombol Kirim ke SIAGA; belum ada pengiriman sampai tombol diklik | Hasilnya sama | 1.2s | Positive | Pass | P2 | BO-Flow1, BO-AC4 |
| TC63-P | Sinkronisasi: kirim | Kirim ke SIAGA sungguhan (PERMANEN) | Pengiriman nyata ke SIAGA staging; data berhasil berubah tersinkron. Aksi permanen dan menyentuh sistem eksternal (KEP-026), dijalankan sekali | 1. Pastikan ada N data belum sinkron (seed TC Simpan)<br>2. Klik Sinkronisasi ke SIAGA lalu Kirim ke SIAGA<br>3. Tunggu progres dan hasil<br>4. Muat ulang halaman Kelulusan | Progres tampil lalu hasil memuat jumlah berhasil, gagal, dan tidak cocok (berhasil + gagal + tidak cocok = N); data berhasil bertanda tersinkron dan penanda "Belum dikirim" hilang; waktu Sinkron terakhir diperbarui; badge tinggal data gagal/tidak cocok | Hasilnya sama | 4.2s | Positive | Pass | P1 | BO-Flow2, BO-Flow3, BO-AC7, BO-AC10 |
| TC64-P | Sinkronisasi: kirim | Hanya data belum sinkron yang dikirim | Data yang sudah tersinkron tidak ikut dikirim | 1. Catat jumlah data total T dan belum sinkron N (N < T)<br>2. Buka modal konfirmasi, lalu kirim (digabung dengan TC pengiriman sungguhan) | Jumlah di modal dan total hasil = N, bukan T; data tersinkron sebelumnya tidak berubah (sinkron_at lama tetap) | Hasilnya sama | 0.7s | Positive | Pass | P1 | BO-Flow1, BO-AC5 |
| TC66-P | Sinkronisasi: log | Setiap pengiriman tercatat di log integrasi | Entri baru muncul di Log Pengiriman SIAGA | 1. Catat jumlah entri log sebelum kirim<br>2. Lakukan pengiriman sungguhan<br>3. Buka Log Pengiriman SIAGA | Ada entri baru untuk pengiriman kelulusan dengan waktu dan hasil yang sesuai | Hasilnya sama | 0.8s | Positive | Pass | P2 | BO-AC11 |
| TC67-P | Sinkronisasi: filter | Filter Status sinkron di tabel Kelulusan | Fitur staging: Belum dikirim, Berhasil, Tidak cocok, Gagal (KEP-025) | 1. Buka menu Kelulusan<br>2. Pilih Status sinkron "Belum dikirim" dan tunggu tabel dimuat ulang<br>3. Pilih "Berhasil" dan tunggu tabel dimuat ulang | Tiap pilihan hanya menampilkan baris berstatus itu; Belum dikirim = baris bertanda "Belum dikirim"; Berhasil = baris tersinkron. | Hasilnya sama | 1.9s | Positive | Pass | P2 | BO-AC7, FA-Goal1 |
| TC72-P | Instruktur Nasional: menu | Menu Kelulusan tampil di sidebar Instruktur Nasional dan membuka halaman daftar | Akun Instruktur Nasional melihat menu Kelulusan di sidebar dan halamannya terbuka | 1. Login sebagai Instruktur Nasional (instruktur_i1: Nasional + SD)<br>2. Perhatikan sidebar Instruktur<br>3. Klik menu Kelulusan | Menu Kelulusan ada di sidebar Instruktur; klik membuka /instruktur/kelulusan/ berjudul "Kelulusan" dengan form filter, tabel, dan keterangan jumlah peserta; tidak ada halaman error | Hasilnya sama | 1.5s | Positive | Pass | P1 | BS-Flow1, BS-AC1 |
| TC73-P | Instruktur Nasional: tabel | Kolom tabel dan baris Kursus LMS sama dengan menu admin | Tabel Instruktur Nasional memuat kolom yang sama dengan Admin, baris Program berkursus dan tanpa kursus | 1. Login sebagai Instruktur Nasional dan buka menu Kelulusan<br>2. Baca header tabel<br>3. Cari baris yang terhubung ke kursus dan baris tanpa kursus | Header: No, Nama, No. Akun, Jenjang, Program, Mode (tanpa kolom lain); kolom Program memuat teks program dan baris "Kursus LMS: [nama kursus]" bila terhubung atau "Kursus LMS: tidak terhubung (kegiatan di luar LMS)" bila tidak | Hasilnya sama | 1.6s | Positive | Pass | P2 | BS-AC3 |
| TC74-P | Instruktur Nasional: pencarian | Cari berdasarkan sebagian nama dan sebagian no. akun | Pencarian di halaman Instruktur Nasional bekerja seperti di Admin | 1. Buka menu Kelulusan sebagai Instruktur Nasional<br>2. Ketik sebagian nama data seed (huruf besar kecil berbeda), tekan Enter<br>3. Ketik sebagian no. akun, tekan Enter | Setiap pencarian hanya menampilkan baris yang memuat kata kunci pada nama atau no. akun, tanpa membedakan huruf; keterangan jumlah ikut berubah | Hasilnya sama | 1.5s | Positive | Pass | P2 | BS-AC3, FA-Goal3 |
| TC75-P | Instruktur Nasional: filter | Filter Jenjang, filter Pelatihan, dan kombinasinya | Kedua filter bekerja sendiri dan bersamaan, serta mengembalikan tabel ke halaman 1 | 1. Buka menu Kelulusan sebagai Instruktur Nasional<br>2. Pilih Jenjang SD dan tunggu tabel dimuat ulang<br>3. Pilih Pelatihan satu kursus LMS, lalu "Tanpa kursus (di luar LMS)"<br>4. Gabungkan pencarian (Enter), Jenjang, dan Pelatihan<br>5. Dari halaman 2 ubah filter | Semua baris sesuai jenjang terpilih; filter kursus hanya menampilkan data kursus itu, opsi Tanpa kursus hanya data tanpa kursus; kombinasi mempersempit hasil; mengubah filter kembali ke halaman 1; dropdown Jenjang berisi Semua jenjang, SD, SMP, SMA, SMK, SLB | Hasilnya sama | 5.2s | Positive | Pass | P2 | BS-AC3, FA-Goal1, FA-Goal3 |
| TC76-P | Instruktur Nasional: pagination | Pagination, keterangan jumlah, dan pilihan baris per halaman | Pagination server-side sama dengan Admin: 10/25/50 baris, nomor urut melanjutkan antarhalaman | 1. Buka menu Kelulusan sebagai Instruktur Nasional<br>2. Baca keterangan "Menampilkan x–y dari z peserta"<br>3. Pindah ke halaman 2<br>4. Ganti Baris per halaman ke 25 dan 50 | Keterangan sesuai jumlah baris; halaman 2 memakai nomor urut yang melanjutkan halaman 1; jumlah baris maksimal sama dengan pilihan 10/25/50 | Hasilnya sama | 1.9s | Positive | Pass | P2 | BS-AC3 |
| TC77-P | Instruktur Nasional: isi daftar | Isi daftar sama dengan menu admin dan tidak dibatasi jenjang akun | Total peserta di halaman Instruktur Nasional sama dengan Admin, untuk akun Nasional berjenjang SD, SMP, SMA, dan TK-PAUD | 1. Buka menu Kelulusan sebagai Admin, catat jumlah peserta<br>2. Buka menu Kelulusan sebagai Instruktur Nasional SD, SMP, SMA, dan TK-PAUD, catat jumlahnya | Jumlah peserta di keempat akun Nasional sama dengan jumlah di Admin (halaman memakai data yang sama, tidak disaring menurut jenjang akun instruktur) | Hasilnya sama | 4.6s | Positive | Pass | P2 | BS-AC3 |
| TC78-P | Instruktur Nasional: baca saja | Tombol impor, tombol sinkronisasi, bilah status sinkron, dan penanda belum dikirim tidak tampil | Saat Admin punya data belum dikirim ke SIAGA, halaman Instruktur Nasional tetap tanpa kontrol impor dan sinkron | 1. Pastikan ada data belum dikirim ke SIAGA (sebagai Admin: badge Belum dikirim > 0)<br>2. Buka menu Kelulusan sebagai Instruktur Nasional<br>3. Periksa area atas tabel dan kolom Program | Tidak ada tombol Import data lulus, tombol Sinkronisasi ke SIAGA, bilah status sinkron, atau penanda "Belum dikirim"/"Belum sinkron" pada baris; tidak ada filter Status sinkron; halaman hanya berisi tabel, pencarian, filter, dan pagination | Hasilnya sama | 3.4s | Positive | Pass | P1 | BS-AC4, BS-AC5 |
| TC90-P | Filter otomatis: Admin | Tiap dropdown filter langsung menerapkan hasil di halaman Admin | Memastikan Jenjang, Pelatihan, Status sinkron, dan Baris per halaman diterapkan begitu dipilih | 1. Login sebagai Admin dan buka /moderation/kelulusan/<br>2. Pilih Jenjang SD, jangan tekan apa pun<br>3. Pilih satu kursus di Pelatihan<br>4. Pilih satu nilai di Status sinkron<br>5. Ganti Baris per halaman ke 25 | Setiap pilihan langsung memuat ulang daftar tanpa klik tombol atau Enter; parameter URL (jenjang, kursus, status, per_page) sesuai pilihan; pilihan sebelumnya tetap terpilih; tabel dan keterangan jumlah sesuai filter | Hasilnya sama | 2.6s | Positive | Pass | P1 | FA-Goal1 |
| TC91-P | Filter otomatis: Instruktur Nasional | Tiap dropdown filter langsung menerapkan hasil di halaman Instruktur | Memastikan filter halaman Instruktur diterapkan begitu dipilih | 1. Login sebagai Instruktur Nasional dan buka /instruktur/kelulusan/<br>2. Pilih Jenjang SD, jangan tekan apa pun<br>3. Pilih satu kursus di Pelatihan<br>4. Ganti Baris per halaman ke 25 | Setiap pilihan langsung memuat ulang daftar tanpa klik tombol atau Enter; parameter URL (jenjang, kursus, per_page) sesuai pilihan; pilihan sebelumnya tetap terpilih; tabel dan keterangan jumlah sesuai filter | Hasilnya sama | 2.2s | Positive | Pass | P1 | FA-Goal1 |
| TC92-P | Tombol filter: Admin | Tombol Cari tidak ada dan Reset mengosongkan filter di halaman Admin | Memastikan tombol Cari dihapus dan Reset tetap berfungsi | 1. Buka /moderation/kelulusan/ sebagai Admin<br>2. Periksa area filter<br>3. Isi pencarian (Enter) dan pilih beberapa filter<br>4. Klik Reset | Tidak ada tombol Cari; tombol Reset tampil; setelah Reset kolom pencarian kosong, semua dropdown kembali ke pilihan awal, dan daftar tampil tanpa filter dari halaman 1 | Hasilnya sama | 2.9s | Positive | Pass | P2 | FA-Goal2 |
| TC93-P | Tombol filter: Instruktur Nasional | Tombol Cari tidak ada dan Reset mengosongkan filter di halaman Instruktur | Memastikan tombol Cari dihapus dan Reset tetap berfungsi | 1. Buka /instruktur/kelulusan/ sebagai Instruktur Nasional<br>2. Periksa area filter<br>3. Isi pencarian (Enter) dan pilih beberapa filter<br>4. Klik Reset | Tidak ada tombol Cari; tombol Reset tampil; setelah Reset kolom pencarian kosong, semua dropdown kembali ke pilihan awal, dan daftar tampil tanpa filter dari halaman 1 | Hasilnya sama | 2.2s | Positive | Pass | P2 | FA-Goal2 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC19-N | Keadaan kosong | Pencarian tanpa kecocokan | Kata kunci yang tidak ada di data menampilkan keadaan kosong | 1. Ketik kata kunci acak yang tidak ada (mis. `zzqxk-no-match`)<br>2. Tekan Enter | Tabel tidak berisi baris; tampil pesan keadaan kosong (bukan tabel kosong tanpa pesan, bukan error). ⚠️ Teks pesan belum diketahui (halaman tanpa data sama sekali memakai "Belum ada data kelulusan") | Hasilnya sama | 1.0s | Negative | Pass | P3 | Flow 2, AC-12, FA-Goal3 |
| TC20-N | Keadaan kosong | Kombinasi kriteria tanpa irisan | Filter yang valid tetapi tidak punya data bersama menampilkan keadaan kosong | 1. Pilih kombinasi Jenjang dan Pelatihan yang tidak punya data bersama pada seed (mis. jenjang SLB + kursus B), satu dropdown demi satu<br>2. Tunggu tabel dimuat ulang | Pesan keadaan kosong tampil; keterangan jumlah tidak menyesatkan (tidak "Menampilkan 1–10") | Hasilnya sama | 1.2s | Negative | Pass | P3 | AC-8, AC-12, FA-Goal1 |
| TC21-N | Keamanan input | Payload XSS di kolom Cari | Input skrip di-escape, tidak dieksekusi | 1. Ketik `<script>alert(1)</script>` di kolom Cari<br>2. Tekan Enter<br>3. Perhatikan dialog dan isi kolom Cari/halaman | Tidak ada dialog `alert`; teks tampil literal (ter-escape) atau kosong; halaman tidak error 500 | Hasilnya sama | 1.6s | Negative | Pass | P1 | Flow 2, FA-Goal3 |
| TC22-N | Keamanan input | Payload SQL injection di kolom Cari | Payload dasar tidak membocorkan data atau memicu error | 1. Ketik `' OR '1'='1` di kolom Cari<br>2. Tekan Enter | Hanya baris yang namanya/no. akunnya benar-benar memuat teks itu (umumnya tidak ada); bukan seluruh data; tidak ada error 500 atau pesan SQL | Hasilnya sama | 1.1s | Negative | Pass | P1 | Flow 2, FA-Goal3 |
| TC23-N | Akses | Peserta membuka halaman Kelulusan langsung | Role non-Admin tidak boleh melihat data kelulusan | 1. Login sebagai Peserta<br>2. Buka `/moderation/kelulusan/` langsung | Akses ditolak (403, 404, atau redirect, KEP-014) tanpa data kelulusan dan bukan 500. ⚠️ Aturan role selain Admin tidak ditulis di tiket; dinilai dari role Admin Pusat sebagai satu-satunya pengguna | Hasilnya sama | 0.4s | Negative | Pass | P1 | AC-1 |
| TC24-N | Akses | Buka halaman Kelulusan tanpa login | Pengunjung anonim diarahkan ke login | 1. Pada konteks tanpa sesi, buka `/moderation/kelulusan/` | Redirect ke halaman login atau akses ditolak; tidak ada data kelulusan tampil | Hasilnya sama | 0.6s | Negative | Pass | P1 | AC-1 |
| TC25-N | Parameter | Parameter kursus tidak valid | ID kursus yang tidak ada atau berformat salah tidak menyebabkan error | 1. Buka `?kursus=bukan-uuid`<br>2. Buka `?kursus=00000000-0000-0000-0000-000000000000` | Tidak ada error 500; hasil kosong dengan keadaan kosong atau filter diabaikan (tidak membocorkan data kursus lain secara salah) | Hasilnya sama | 0.8s | Negative | Pass | P2 | AC-7 |
| TC41-N | Impor: berkas | Berkas bukan .xlsx/.csv ditolak | Format tidak didukung ditolak dengan pesan | 1. Buka modal impor<br>2. Pilih berkas .txt (atau .pdf)<br>3. Klik Unggah dan periksa | Berkas ditolak dengan pesan kesalahan format; tidak masuk ke pratinjau; tidak ada data tersimpan | Hasilnya sama | 1.4s | Negative | Pass | P2 | BN-AC3 |
| TC42-N | Impor: berkas | Berkas lebih dari 5 MB ditolak | Batas ukuran 5 MB | 1. Siapkan .csv berukuran > 5 MB (mis. 5,1 MB)<br>2. Pilih berkas, klik Unggah dan periksa | Berkas ditolak dengan pesan batas ukuran; tidak masuk ke pratinjau | Hasilnya sama | 2.1s | Negative | Pass | P2 | BN-AC3 |
| TC44-N | Impor: validasi baris | Nama kosong ditandai bermasalah | Satu kelas invalid: nama | 1. Siapkan berkas: 1 baris dengan Nama kosong, 1 baris valid<br>2. Unggah dan periksa | Baris Nama kosong bertanda bermasalah dengan alasan; baris valid tetap Valid | Hasilnya sama | 1.1s | Negative | Pass | P2 | BN-AC6 |
| TC45-N | Impor: validasi baris | Jenjang tidak dikenal ditandai bermasalah | Satu kelas invalid: jenjang di luar SD/SMP/SMA/SMK/SLB | 1. Siapkan berkas: 1 baris Jenjang "SMX", 1 baris valid<br>2. Unggah dan periksa | Baris Jenjang tidak dikenal bertanda bermasalah dengan alasan; baris valid tetap Valid | Hasilnya sama | 1.2s | Negative | Pass | P2 | BN-AC6 |
| TC46-N | Impor: validasi baris | Program kosong ditandai bermasalah | Satu kelas invalid: program wajib diisi | 1. Siapkan berkas: 1 baris Program kosong, 1 baris valid<br>2. Unggah dan periksa | Baris Program kosong bertanda bermasalah dengan alasan; baris valid tetap Valid | Hasilnya sama | 1.2s | Negative | Pass | P2 | BN-AC6 |
| TC47-N | Impor: validasi baris | Mode selain Daring/Luring ditandai bermasalah | Satu kelas invalid: mode | 1. Siapkan berkas: 1 baris Mode "Hybrid", 1 baris valid<br>2. Unggah dan periksa | Baris Mode tidak sah bertanda bermasalah dengan alasan; baris valid tetap Valid | Hasilnya sama | 1.1s | Negative | Pass | P2 | BN-AC6 |
| TC48-N | Impor: duplikat | Duplikat dengan kursus terhadap data yang sudah tercatat | Kunci no. akun + kursus | 1. Pastikan peserta X sudah tercatat lulus di kursus A (data TC Simpan dengan kursus)<br>2. Siapkan berkas berisi peserta X<br>3. Unggah dan periksa, pilih kursus A | Baris peserta X ditandai duplikat (bermasalah); tidak dihitung sebagai siap diimpor | Hasilnya sama | 1.3s | Negative | Pass | P1 | BN-AC7 |
| TC49-N | Impor: duplikat | Duplikat tanpa kursus: no. akun + program sama terhadap data tercatat | Kunci no. akun + teks program saat tanpa kursus | 1. Pastikan peserta Y sudah tercatat tanpa kursus dengan program P<br>2. Siapkan berkas peserta Y dengan program P yang sama<br>3. Unggah dan periksa, biarkan Tanpa kursus | Baris ditandai duplikat; peserta Y dengan program berbeda tetap Valid | Hasilnya sama | 1.2s | Negative | Pass | P1 | BN-AC8 |
| TC50-N | Impor: duplikat | Baris ganda di dalam berkas yang sama | Duplikat intra-berkas | 1. Siapkan berkas berisi baris peserta Z dengan program yang sama dua kali<br>2. Unggah dan periksa | Kemunculan berulang ditandai duplikat; hanya satu yang dihitung siap diimpor | Hasilnya sama | 1.2s | Negative | Pass | P1 | BN-AC9 |
| TC51-N | Impor: simpan | Tombol Simpan nonaktif bila tidak ada baris valid | Semua baris bermasalah | 1. Siapkan berkas berisi hanya baris tidak valid<br>2. Unggah dan periksa<br>3. Perhatikan tombol Simpan | Ringkasan siap diimpor 0; tombol Simpan nonaktif; klik tidak menyimpan apa pun | Hasilnya sama | 1.2s | Negative | Pass | P2 | BN-Flow4, BN-AC12 |
| TC52-N | Impor: keamanan input | Payload XSS di Nama/Program berkas tidak dieksekusi | Pratinjau meng-escape teks | 1. Siapkan .csv dengan Nama `<script>alert(1)</script>` dan Program `<img src=x onerror=alert(1)>`<br>2. Unggah dan periksa; jangan klik Simpan | Tidak ada dialog alert; teks tampil literal/ter-escape di pratinjau; tidak error 500 | Hasilnya sama | 1.7s | Negative | Pass | P1 | BN-Flow2 |
| TC53-N | Akses | Peserta memanggil halaman Kelulusan dan endpoint impor/sinkronisasi langsung | Role non-Admin tidak boleh mengimpor atau mengirim data | 1. Login sebagai Peserta<br>2. Kirim POST langsung ke endpoint impor dan sinkronisasi (alamat ditangkap dari trafik Admin saat implement)<br>3. Ulangi tanpa sesi | Permintaan ditolak (403, 404, atau redirect login, KEP-014); tidak ada data tersimpan atau terkirim; bukan 500. ⚠️ Aturan role tidak ditulis di tiket | Hasilnya sama | 1.5s | Negative | Pass | P1 | BN-Flow1, BO-Flow1 |
| TC68-N | Sinkronisasi: modal | Tanpa data belum sinkron modal menyatakan semua tersinkron | Tidak ada pengiriman bila nol | 1. Pastikan tidak ada data belum sinkron (jalankan sebelum seed atau setelah semua terkirim)<br>2. Klik Sinkronisasi ke SIAGA | Modal menyatakan semua data sudah tersinkron; tombol kirim tidak tersedia atau nonaktif; tidak ada permintaan pengiriman; badge tidak tampil. ⚠️ Bergantung urutan eksekusi (kondisi nol data belum sinkron) | Hasilnya sama | 2.2s | Negative | Pass | P2 | BO-Flow1, BO-AC3 |
| TC69-N | Sinkronisasi: hasil | Hasil gagal ditampilkan dan data dapat dikirim ulang | Respons sinkronisasi dicegat (mock) agar melaporkan gagal (KEP-026) | 1. Pastikan ada data belum sinkron<br>2. Cegat respons endpoint sinkronisasi LMS: berhasil 0, gagal N, tidak cocok 0<br>3. Klik Sinkronisasi ke SIAGA lalu Kirim ke SIAGA<br>4. Muat ulang halaman | Hasil menampilkan jumlah gagal = N dan berhasil 0; setelah muat ulang data tetap bertanda Belum sinkron dan tombol kirim tetap tersedia. ⚠️ Mock hanya membuktikan tampilan; status data gagal di server tidak dapat dipastikan | Hasilnya sama | 4.0s | Negative | Pass | P2 | BO-Flow3, BO-AC8, BO-AC10 |
| TC70-N | Sinkronisasi: hasil | Hasil tidak cocok (no. akun tanpa akun SIAGA) ditampilkan | Respons dicegat agar melaporkan tidak cocok (KEP-026) | 1. Pastikan ada data belum sinkron<br>2. Cegat respons endpoint: berhasil 0, gagal 0, tidak cocok N<br>3. Klik Sinkronisasi ke SIAGA lalu Kirim ke SIAGA | Hasil menampilkan jumlah tidak cocok = N bersama berhasil dan gagal; ringkasan konsisten. ⚠️ Tampilan saja (mock) | Hasilnya sama | 3.5s | Negative | Pass | P2 | BO-Flow2, BO-AC10 |
| TC79-N | Instruktur Provinsi/Kabupaten: akses ditolak | Instruktur Provinsi tidak melihat menu dan akses langsung ditolak | Akun Instruktur Provinsi tidak punya menu Kelulusan dan URL-nya ditolak | 1. Login sebagai Instruktur Provinsi (instruktur_i2: Provinsi + SD)<br>2. Periksa sidebar<br>3. Buka langsung /instruktur/kelulusan/ | Sidebar tidak berisi menu Kelulusan; akses langsung ditolak (403) tanpa menampilkan tabel atau form filter | Hasilnya sama | 1.7s | Negative | Pass | P1 | BS-AC2, BS-AC7 |
| TC80-N | Instruktur Provinsi/Kabupaten: akses ditolak | Instruktur Kabupaten tidak melihat menu dan akses langsung ditolak | Akun Instruktur Kab/Kota tidak punya menu Kelulusan dan URL-nya ditolak | 1. Login sebagai Instruktur Kabupaten (instruktur_i3: Kabupaten + SD)<br>2. Periksa sidebar<br>3. Buka langsung /instruktur/kelulusan/ | Sidebar tidak berisi menu Kelulusan; akses langsung ditolak (403) tanpa menampilkan tabel atau form filter | Hasilnya sama | 1.1s | Negative | Pass | P1 | BS-AC2, BS-AC7 |
| TC81-N | Instruktur Provinsi/Kabupaten: akses ditolak | Instruktur tanpa Tingkat tidak melihat menu dan akses langsung ditolak | Akun Instruktur tanpa Tingkat Instruktur tidak dianggap Instruktur Nasional | 1. Login sebagai Instruktur tanpa Tingkat (instruktur_i5)<br>2. Periksa sidebar<br>3. Buka langsung /instruktur/kelulusan/ | Sidebar tidak berisi menu Kelulusan; akses langsung ditolak (403) | Hasilnya sama | 0.9s | Negative | Pass | P2 | BS-AC2, BS-AC7 |
| TC82-N | Role lain: akses ditolak | Peserta, Fasilitator, dan Admin membuka URL menu Instruktur langsung | Role di luar Instruktur Nasional tidak bisa membuka /instruktur/kelulusan/ | 1. Login sebagai Peserta, buka /instruktur/kelulusan/<br>2. Ulangi sebagai Fasilitator<br>3. Ulangi sebagai Admin | Ketiganya ditolak (403 atau dialihkan), tanpa tabel atau form filter | Hasilnya sama | 1.9s | Negative | Pass | P1 | BS-AC7 |
| TC83-N | Tanpa login: akses ditolak | Buka URL menu Kelulusan Instruktur tanpa login | Pengguna anonim diarahkan ke halaman login | 1. Tanpa sesi login, buka /instruktur/kelulusan/ | Dialihkan ke halaman login (atau ditolak); tidak ada data kelulusan yang tampil | Hasilnya sama | 2.1s | Negative | Pass | P1 | BS-AC7 |
| TC84-N | Instruktur Nasional: endpoint impor | Permintaan impor dari Instruktur Nasional ditolak 403 | Endpoint modal impor, template, dan simpan impor menolak akun Instruktur Nasional, sedangkan Admin dilayani | 1. Sebagai Instruktur Nasional kirim GET /moderation/kelulusan/import/ dan /moderation/kelulusan/import/template/<br>2. Kirim POST /moderation/kelulusan/import/ dengan token CSRF yang sah<br>3. Bandingkan POST yang sama dengan sesi Admin | Ketiganya 403 dan tidak ada data tersimpan; POST yang sama dari Admin dijawab di tingkat aplikasi (400 "Pilih berkas…"), sehingga 403 berasal dari izin, bukan dari CSRF | Hasilnya sama | 1.8s | Negative | Pass | P1 | BS-AC6 |
| TC85-N | Instruktur Nasional: endpoint sinkronisasi | Permintaan sinkronisasi dari Instruktur Nasional ditolak 403 | Endpoint modal dan kirim sinkronisasi menolak akun Instruktur Nasional | 1. Sebagai Instruktur Nasional kirim GET /moderation/kelulusan/sinkron/<br>2. Kirim POST /moderation/kelulusan/sinkron/ dengan token CSRF yang sah<br>3. Buka Log Pengiriman SIAGA sebagai Admin | GET dan POST dijawab 403; tidak ada entri log pengiriman baru dan jumlah data belum dikirim tidak berubah | Hasilnya sama | 3.3s | Negative | Pass | P1 | BS-AC6 |
| TC86-N | Instruktur Nasional: halaman admin | Instruktur Nasional membuka halaman Kelulusan admin dan log SIAGA langsung | Halaman admin /moderation/kelulusan/ dan /moderation/log-siaga/kelulusan/ tidak terbuka untuk Instruktur Nasional | 1. Sebagai Instruktur Nasional buka /moderation/kelulusan/<br>2. Buka /moderation/log-siaga/kelulusan/ | Keduanya ditolak (403) tanpa tabel, tombol impor, atau tombol sinkron | Hasilnya sama | 0.6s | Negative | Pass | P2 | BS-AC6, BS-AC7 |
| TC87-N | Instruktur Nasional: input berbahaya | Payload XSS dan SQL injection di kolom Cari halaman Instruktur | Kolom Cari halaman Instruktur menangani payload sebagai teks | 1. Buka menu Kelulusan sebagai Instruktur Nasional<br>2. Cari `<script>alert(1)</script>` lalu `' OR '1'='1` | Tidak ada dialog alert, payload tidak dieksekusi dan tampil sebagai teks; tidak ada baris yang bocor; tidak ada error 500 | Hasilnya sama | 1.6s | Negative | Pass | P2 | BS-AC3 |
| TC94-N | Pencarian: tanpa Enter | Mengetik di kolom Cari tanpa Enter tidak menjalankan pencarian | Memastikan pencarian hanya dijalankan lewat Enter (atau ikut terkirim saat dropdown dipilih) | 1. Buka /moderation/kelulusan/ sebagai Admin<br>2. Ketik sebagian nama seed di kolom Cari, jangan tekan Enter, tunggu 3 detik<br>3. Ulangi di /instruktur/kelulusan/ sebagai Instruktur Nasional | Halaman tidak dimuat ulang; URL, tabel, dan keterangan jumlah tidak berubah | Hasilnya sama | 8.3s | Negative | Pass | P2 | FA-Goal3 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|--------------|---------------|-----------|----------------------|---------------|----------------|---------------|---------|------|--------|----------|-----|
| TC26-E | Pencarian | Karakter wildcard `%` dan `_` dicari secara harfiah | `%` dan `_` tidak dianggap pola LIKE | 1. Ketik `%` di kolom Cari, tekan Enter<br>2. Ketik `_`, tekan Enter | Hasil hanya baris yang memuat karakter itu (umumnya kosong); bukan seluruh data | Hasilnya sama | 1.5s | Edge Case | Pass | P2 | AC-5, FA-Goal3 |
| TC27-E | Batas pagination | Halaman terakhir berisi sisa baris | Baris di halaman terakhir kurang dari per_page | 1. Baris per halaman 25<br>2. Buka halaman terakhir (z = 60 → halaman 3) | "Menampilkan 51–60 dari z peserta"; 10 baris bernomor 51–60; tombol berikutnya nonaktif atau tidak ada | Hasilnya sama | 0.9s | Edge Case | Pass | P3 | AC-10 |
| TC28-E | Batas pagination | Nomor halaman di luar jangkauan | page melebihi jumlah halaman tidak error | 1. Buka `?page=9999` | Tidak ada error 500; halaman kosong dengan pesan atau diarahkan ke halaman valid | Hasilnya sama | 0.4s | Edge Case | Pass | P3 | AC-10 |
| TC29-E | Batas pagination | per_page di luar pilihan 10/25/50 | Nilai tidak sah tidak memuat seluruh data | 1. Buka `?per_page=1000`<br>2. Buka `?per_page=0` dan `?per_page=abc` | Tidak ada error 500; jumlah baris dibatasi ke pilihan sah (mis. fallback 10) atau diabaikan, tidak memuat ratusan baris sekaligus. ⚠️ Perilaku tidak dirinci tiket | Hasilnya sama | 1.1s | Edge Case | Pass | P2 | AC-10, Constraint 1 |
| TC30-E | Data | No. Akun berawalan angka nol tampil utuh | Nol di depan tidak hilang | 1. Cari baris seed dengan no. akun berawalan 0<br>2. Baca kolom No. Akun | No. Akun tampil persis seperti data (nol di depan tetap ada) dan dapat dicari dengan awalan nol | Hasilnya sama | 1.3s | Edge Case | Pass | P2 | AC-2 |
| TC31-E | Data | Nama atau program panjang | Teks panjang tidak merusak tampilan | 1. Cari baris seed dengan nama/program ≥ 100 karakter<br>2. Perhatikan tabel | Teks tampil lengkap atau terpotong rapi (wrap/ellipsis); kolom lain tetap terbaca; tidak ada scroll horizontal halaman | Hasilnya sama | 1.4s | Edge Case | Pass | P3 | AC-2 |
| TC32-E | Pagination | Pindah halaman mempertahankan pencarian dan filter | Tautan pagination membawa kriteria aktif | 1. Pilih Jenjang SD dengan Baris per halaman 10 (hasil > 10 baris)<br>2. Klik halaman 2 | Halaman 2 tetap hanya berisi jenjang SD; kolom Cari/filter tetap terisi; keterangan sesuai total hasil tersaring | Hasilnya sama | 1.1s | Edge Case | Pass | P2 | Flow 2, Flow 3 |
| TC54-E | Impor: duplikat | Duplikat tanpa kursus tidak membedakan huruf besar/kecil | Variasi huruf dari duplikat akun + program (Prioritas diturunkan: variasi dari duplikat tanpa kursus) | 1. Pastikan peserta tercatat tanpa kursus dengan program "Pelatihan Guru PAI"<br>2. Siapkan berkas peserta sama dengan program "PELATIHAN GURU pai"<br>3. Unggah dan periksa | Baris ditandai duplikat walau huruf berbeda | Hasilnya sama | 1.1s | Edge Case | Pass | P2 | BN-AC8 |
| TC55-E | Impor: simpan | Berkas campuran valid dan bermasalah hanya menyimpan baris valid (PERMANEN) | Baris bermasalah tidak disimpan. Aksi permanen di staging | 1. Siapkan berkas 6 baris: 3 valid (program unik), 1 akun tidak terdaftar, 1 mode salah, 1 duplikat<br>2. Unggah dan periksa: total 6, siap 3, bermasalah 3<br>3. Klik Simpan | Notifikasi jumlah tersimpan = 3; tabel Kelulusan hanya menambah 3 baris valid; baris bermasalah tidak muncul | Hasilnya sama | 1.8s | Edge Case | Pass | P1 | BN-Flow4, BN-AC11 |
| TC56-E | Impor: berkas | Berkas hanya berisi header | Tidak ada baris data | 1. Siapkan .csv hanya dengan baris header<br>2. Unggah dan periksa | Pratinjau total 0 dan siap diimpor 0, atau pesan berkas kosong; tombol Simpan nonaktif; tidak error 500 | Hasilnya sama | 1.1s | Edge Case | Pass | P3 | BN-AC12 |
| TC57-E | Impor: data | No. Akun berawalan angka nol dipertahankan | Nol di depan tidak hilang | 1. Siapkan .csv dengan No. Akun berawalan 0 (teks)<br>2. Unggah dan periksa; simpan bersama TC Simpan | Pratinjau dan tabel Kelulusan menampilkan No. Akun persis dengan nol di depan | Hasilnya sama | 1.3s | Edge Case | Pass | P2 | BN-AC4 |
| TC58-E | Impor: modal | Batal pada pratinjau tidak menyimpan data | Pembatalan tidak berefek | 1. Unggah berkas valid sampai pratinjau<br>2. Catat jumlah data di tabel<br>3. Klik Batal / Tutup<br>4. Muat ulang halaman Kelulusan | Modal tertutup; jumlah data di tabel tidak berubah | Hasilnya sama | 1.7s | Edge Case | Pass | P2 | BN-Flow4 |
| TC59-E | Impor: berkas | Berkas melebihi batas 1000 baris | Batas baris tertulis di modal staging (di luar teks tiket) | 1. Siapkan .csv 1001 baris<br>2. Unggah dan periksa | Berkas ditolak atau diberi pesan batas 1000 baris; tidak error 500. ⚠️ Batas 1000 baris dari modal staging, tidak ada di tiket 0016BN | Hasilnya sama | 1.3s | Edge Case | Pass | P3 | BN-Flow2 |
| TC71-E | Sinkronisasi: idempoten | Kirim ulang setelah semua tersinkron tidak mengirim data lagi | Sisi LMS tidak mengirim ulang data tersinkron; keberadaan duplikat di SIAGA tidak terlihat dari UI | 1. Setelah TC pengiriman sungguhan dan semua data berhasil, klik Sinkronisasi ke SIAGA lagi<br>2. Amati modal dan Log Pengiriman SIAGA | Modal menyatakan semua data sudah tersinkron dan tidak ada entri pengiriman baru; data ganda di SIAGA tidak dapat diamati dari UI LMS (KEP-026) | Hasilnya sama | 1.2s | Edge Case | Pass | P2 | BO-AC9 |
| TC88-E | Instruktur Nasional: parameter URL | Parameter status sinkron di URL diabaikan | Instruktur Nasional tidak bisa menyaring atau mengintip status sinkron lewat parameter status | 1. Buka /instruktur/kelulusan/?status=belum<br>2. Buka /instruktur/kelulusan/?status=berhasil | Daftar sama dengan tanpa parameter (jumlah peserta tidak berubah); tidak ada penanda status sinkron pada baris atau di halaman | Hasilnya sama | 2.1s | Edge Case | Pass | P2 | BS-AC5 |
| TC89-E | Instruktur Nasional: parameter URL | Parameter page, per_page, dan kursus tidak valid | Nilai di luar jangkauan tidak menimbulkan error server | 1. Buka /instruktur/kelulusan/?page=9999<br>2. Buka ?per_page=7 dan ?per_page=abc<br>3. Buka ?kursus=bukan-uuid | Halaman tetap terbuka (status < 500), tanpa pesan error teknis | Hasilnya sama | 1.3s | Edge Case | Pass | P3 | BS-AC3 |
| TC95-E | Filter otomatis: kata kunci | Kata kunci yang belum di-Enter ikut terkirim saat dropdown dipilih | Memastikan pengiriman otomatis tidak membuang isi kolom Cari | 1. Buka /moderation/kelulusan/ sebagai Admin<br>2. Ketik sebagian nama seed tanpa menekan Enter<br>3. Pilih Jenjang SD<br>4. Ulangi di /instruktur/kelulusan/ | Daftar dimuat ulang dengan kata kunci dan jenjang diterapkan bersamaan; kata kunci tetap ada di kolom Cari. ⚠️ Tidak ditulis di tiket; disimpulkan dari To Do 1 (form dikirim otomatis) | Hasilnya sama | 2.0s | Edge Case | Pass | P3 | FA-Goal1 |

---

## Test Coverage Analysis

**Prioritas**: P1 24 · P2 55 · P3 14 (rubrik risk-based-prioritization) — P1: TC38-P, TC39-P, TC63-P, TC64-P, TC72-P, TC78-P, TC90-P, TC91-P, TC21-N, TC22-N, TC23-N, TC24-N, TC48-N, TC49-N, TC50-N, TC52-N, TC53-N, TC79-N, TC80-N, TC82-N, TC83-N, TC84-N, TC85-N, TC55-E

### Functional Coverage
✅ **Menu & halaman** - sidebar, kolom tabel, kolom Program berkursus/tanpa kursus, urutan terbaru di atas
✅ **Pencarian** - sebagian nama/no. akun, case-insensitive, wildcard, payload XSS/SQLi
✅ **Filter Jenjang & Pelatihan** - semua pilihan, kombinasi, keadaan kosong
✅ **Pagination** - keterangan x–y dari z, 10/25/50, nomor urut berlanjut, reset ke halaman 1, filter terbawa antar halaman
✅ **Penanda sinkron** - "Belum dikirim" (label staging, KEP-028) untuk data hasil impor
✅ **Akses** - Peserta dan anonim ditolak
✅ **Instruktur Nasional (0016BS)** - menu di sidebar, tabel/pencarian/filter/pagination sama dengan Admin (total peserta sama untuk akun Nasional SD, SMP, SMA, TK-PAUD), tanpa tombol impor, tombol sinkronisasi, bilah status, dan penanda belum dikirim
✅ **Penolakan akses (0016BS)** - Instruktur Provinsi, Kabupaten, tanpa Tingkat, Peserta, Fasilitator, Admin, dan anonim ditolak; Nasional ditolak 403 di endpoint impor, sinkronisasi, halaman admin, dan log SIAGA

### Technical Coverage
✅ **Server-side** - parameter URL q, jenjang, kursus, page, per_page
✅ **Ketahanan input** - parameter tidak valid, page/per_page di luar batas
✅ **Impor (0016BN)** - modal, template, format dan ukuran berkas, validasi per baris, duplikat (akun + kursus, akun + program), pratinjau, simpan, batal
✅ **Sinkronisasi (0016BO)** - badge, bilah status, modal, kirim sungguhan, hasil gagal/tidak cocok (mock), log pengiriman
⚠️ **Tidak dapat dibuktikan dari UI LMS** (KEP-026): data ganda di SIAGA setelah kirim ulang (BO-AC9), status server data gagal yang dimock (BO-AC8), dan payload (BO-AC6, diabaikan atas keputusan BA, KEP-029); migrasi database di luar jangkauan UI

---

## Test Artifacts

### Screenshots — Expected Result dari Positive Test (43 TC)

Bukti visual dari Positive test case; path relatif ke folder `screenshots/` (tracked di git). TC64-P hanya diverifikasi lewat assertion di Log Pengiriman SIAGA.

#### TC01-P — Menu Kelulusan tampil di sidebar dan membuka halaman daftar

**Expected Result**: Menu Kelulusan ada di sidebar; halaman daftar kelulusan terbuka (heading Kelulusan, form pencarian, tabel). ⚠️ URL staging `/moderation/kelulusan/` (tiket: `/admin/kelulusan` usulan)

![menu kelulusan](./screenshots/positive-TC01-menu-kelulusan.png)
_Langkah 1: menu kelulusan_

#### TC02-P — Kolom tabel daftar kelulusan

**Expected Result**: Header tabel berurutan: No, Nama, No. Akun, Jenjang, Program, Mode; tiap baris memuat nilai Jenjang dan Mode (Daring/Luring)

![kolom tabel](./screenshots/positive-TC02-kolom-tabel.png)
_Langkah 1: kolom tabel_

#### TC03-P — Kolom Program baris berkursus

**Expected Result**: Kolom Program memuat teks program Kemenag, dan di bawahnya baris kecil "Kursus LMS: [nama kursus A]"

![program berkursus](./screenshots/positive-TC03-program-berkursus.png)
_Langkah 1: program berkursus_

#### TC04-P — Kolom Program baris tanpa kursus

**Expected Result**: Kolom Program memuat teks program dan baris kecil "Kursus LMS: tidak terhubung (kegiatan di luar LMS)"

![program tanpa kursus](./screenshots/positive-TC04-program-tanpa-kursus.png)
_Langkah 1: program tanpa kursus_

#### TC05-P — Data terbaru di atas

**Expected Result**: Baris paling atas adalah data yang paling baru dibuat; urutan menurun berdasarkan waktu dibuat

![data terbaru di atas](./screenshots/positive-TC05-data-terbaru-di-atas.png)
_Langkah 1: data terbaru di atas_

#### TC06-P — Cari berdasarkan sebagian nama, tanpa membedakan huruf

**Expected Result**: Tabel hanya memuat baris yang namanya mengandung kata kunci; hasil sama untuk huruf kecil dan besar; z pada keterangan sesuai jumlah hasil

![cari nama](./screenshots/positive-TC06-cari-nama.png)
_Langkah 1: cari nama_

#### TC07-P — Cari berdasarkan sebagian no. akun

**Expected Result**: Tabel hanya memuat baris yang no. akunnya mengandung kata kunci

![cari no akun](./screenshots/positive-TC07-cari-no-akun.png)
_Langkah 1: cari no akun_

#### TC08-P — Filter Jenjang menyaring per jenjang

**Expected Result**: Untuk tiap jenjang, semua baris berkolom Jenjang sama dengan pilihan; Semua jenjang menampilkan semua data

![filter jenjang sd](./screenshots/positive-TC08-filter-jenjang-sd.png)
_Langkah 1: filter jenjang sd_

#### TC09-P — Filter Pelatihan memilih kursus LMS

**Expected Result**: Semua baris menampilkan "Kursus LMS: [nama kursus A]"; tidak ada baris kursus lain atau tanpa kursus; jumlah sesuai data seed kursus A

![filter kursus a](./screenshots/positive-TC09-filter-kursus-a.png)
_Langkah 1: filter kursus a_

#### TC10-P — Opsi Tanpa kursus (di luar LMS)

**Expected Result**: Semua baris menampilkan "Kursus LMS: tidak terhubung (kegiatan di luar LMS)"; tidak ada baris berkursus

![filter tanpa kursus](./screenshots/positive-TC10-filter-tanpa-kursus.png)
_Langkah 1: filter tanpa kursus_

#### TC11-P — Pencarian + filter Jenjang + filter Pelatihan bersamaan

**Expected Result**: Setiap baris memenuhi ketiganya: nama/no. akun memuat kata kunci, Jenjang sesuai, Kursus LMS sesuai; jumlah ≤ hasil tiap kriteria sendiri

![kombinasi filter](./screenshots/positive-TC11-kombinasi-filter.png)
_Langkah 1: kombinasi filter_

#### TC12-P — Ubah pencarian/filter dari halaman 2 kembali ke halaman 1

**Expected Result**: Tabel tampil dari halaman 1 hasil tersaring (No mulai dari 1; keterangan "Menampilkan 1–…")

![kembali halaman 1](./screenshots/positive-TC12-kembali-halaman-1.png)
_Langkah 1: kembali halaman 1_

#### TC13-P — Keterangan "Menampilkan x–y dari z peserta"

**Expected Result**: Muncul "Menampilkan 1–10 dari z peserta" dengan z = total data (≥ 60)

![keterangan pagination](./screenshots/positive-TC13-keterangan-pagination.png)
_Langkah 1: keterangan pagination_

#### TC14-P — Pindah halaman dan nomor urut melanjutkan

**Expected Result**: Halaman 2 bernomor 11–20, halaman 3 bernomor 21–30; keterangan "Menampilkan 11–20 dari z peserta" dst.; baris tidak berulang antar halaman

![halaman 2](./screenshots/positive-TC14-halaman-2.png)
_Langkah 1: halaman 2_

#### TC15-P — Pilihan baris per halaman 10/25/50

**Expected Result**: 25 → 25 baris dan "Menampilkan 1–25 dari z peserta"; 50 → 50 baris dan "Menampilkan 1–50 dari z peserta"

![per halaman 25](./screenshots/positive-TC15-per-halaman-25.png)
_Langkah 1: per halaman 25_

![per halaman 50](./screenshots/positive-TC15-per-halaman-50.png)
_Langkah 2: per halaman 50_

#### TC16-P — Data belum dikirim ke SIAGA bertanda "Belum dikirim"

**Expected Result**: Baris yang belum dikirim bertanda "Belum dikirim" (disertai tautan Kirim ulang) pada tabel dan pada filter Status sinkron "Belum dikirim"

![penanda belum sinkron](./screenshots/positive-TC16-penanda-belum-sinkron.png)
_Langkah 1: penanda belum sinkron_

#### TC17-P — Isi dropdown Jenjang dan Pelatihan

**Expected Result**: Jenjang: Semua jenjang, SD, SMP, SMA, SMK, SLB. Pelatihan: Semua pelatihan, kursus LMS yang terhubung ke data seed (A dan B), Tanpa kursus (di luar LMS)

![opsi filter](./screenshots/positive-TC17-opsi-filter.png)
_Langkah 1: opsi filter_

#### TC18-P — Penyaringan dikerjakan server lewat parameter URL

**Expected Result**: Tabel sama dengan hasil lewat form; isian form terisi sesuai parameter; data diambil dari server (bukan sekadar sembunyi baris di browser)

![parameter url](./screenshots/positive-TC18-parameter-url.png)
_Langkah 1: parameter url_

#### TC33-P — Tombol Import data lulus membuka modal impor

**Expected Result**: Modal "Import data lulus" terbuka: petunjuk format (.xlsx/.csv, maks. 5 MB), tombol Unduh template, input berkas, tombol Unggah dan periksa dan Batal

![modal import](./screenshots/positive-TC33-modal-import.png)
_Langkah 1: modal import_

#### TC34-P — Unduh template berisi kolom yang benar

**Expected Result**: Berkas terunduh; header berurutan: No. Akun, Nama, Jenjang, Program, Mode; tidak ada kolom kursus

![unduh template](./screenshots/positive-TC34-unduh-template.png)
_Langkah 1: unduh template_

#### TC35-P — Unggah .csv valid menampilkan pratinjau

**Expected Result**: Pratinjau tampil: total baris 5, siap diimpor 5, bermasalah 0; tabel baris dengan keterangan Valid; dropdown Kursus LMS tampil; tombol Simpan aktif

![pratinjau csv](./screenshots/positive-TC35-pratinjau-csv.png)
_Langkah 1: pratinjau csv_

#### TC36-P — Unggah .xlsx valid menampilkan pratinjau

**Expected Result**: Pratinjau tampil dengan total 5, siap diimpor 5, bermasalah 0, dan keterangan Valid per baris

![pratinjau xlsx](./screenshots/positive-TC36-pratinjau-xlsx.png)
_Langkah 1: pratinjau xlsx_

#### TC37-P — Dropdown Kursus LMS opsional dengan bawaan tanpa kursus

**Expected Result**: Bawaan terpilih "Tanpa kursus — kegiatan di luar LMS"; daftar memuat kursus LMS; Simpan tidak mewajibkan memilih kursus

![dropdown kursus](./screenshots/positive-TC37-dropdown-kursus.png)
_Langkah 1: dropdown kursus_

#### TC38-P — Simpan tanpa kursus menyimpan baris valid (PERMANEN)

**Expected Result**: Modal tertutup; notifikasi memuat jumlah data tersimpan = N; tabel menampilkan N baris baru di atas; kolom Program "Kursus LMS: tidak terhubung (kegiatan di luar LMS)"; penanda "Belum dikirim"

![notifikasi tersimpan](./screenshots/positive-TC38-notifikasi-tersimpan.png)
_Langkah 1: notifikasi tersimpan_

![pratinjau sebelum simpan](./screenshots/positive-TC38-pratinjau-sebelum-simpan.png)
_Langkah 2: pratinjau sebelum simpan_

![tabel data baru](./screenshots/positive-TC38-tabel-data-baru.png)
_Langkah 3: tabel data baru_

#### TC39-P — Simpan dengan kursus LMS terpilih (PERMANEN)

**Expected Result**: Notifikasi jumlah tersimpan = M; tiap baris menampilkan "Kursus LMS: [nama kursus A]"; status "Belum dikirim"; filter kursus A memuat baris itu

![tabel data berkursus](./screenshots/positive-TC39-tabel-data-berkursus.png)
_Langkah 1: tabel data berkursus_

#### TC40-P — Ganti pilihan kursus menjalankan ulang validasi duplikat

**Expected Result**: Dengan Tanpa kursus baris ditandai duplikat; setelah memilih kursus A baris menjadi Valid (kunci akun + kursus); kembali ke Tanpa kursus ditandai duplikat lagi; ringkasan total/siap/bermasalah ikut berubah

![ganti kursus validasi ulang](./screenshots/positive-TC40-ganti-kursus-validasi-ulang.png)
_Langkah 1: ganti kursus validasi ulang_

#### TC60-P — Badge jumlah data belum sinkron di tombol

**Expected Result**: Tombol memuat badge N (= jumlah data belum sinkron di tabel); badge tidak tampil bila N = 0

![badge belum sinkron](./screenshots/positive-TC60-badge-belum-sinkron.png)
_Langkah 1: badge belum sinkron_

#### TC61-P — Bilah status jumlah belum sinkron dan waktu sinkron terakhir

**Expected Result**: Bilah menampilkan jumlah data belum sinkron (atau "Semua data sudah tersinkron") dan "Sinkron terakhir: <tanggal waktu>"

![bilah status](./screenshots/positive-TC61-bilah-status.png)
_Langkah 1: bilah status_

#### TC62-P — Modal konfirmasi menampilkan jumlah data yang dikirim

**Expected Result**: Modal konfirmasi menampilkan jumlah data yang akan dikirim = N dan tombol Kirim ke SIAGA; belum ada pengiriman sampai tombol diklik

![modal konfirmasi](./screenshots/positive-TC62-modal-konfirmasi.png)
_Langkah 1: modal konfirmasi_

#### TC63-P — Kirim ke SIAGA sungguhan (PERMANEN)

**Expected Result**: Progres tampil lalu hasil memuat jumlah berhasil, gagal, dan tidak cocok (berhasil + gagal + tidak cocok = N); data berhasil bertanda tersinkron dan penanda "Belum dikirim" hilang; waktu Sinkron terakhir diperbarui; badge tinggal data gagal/tidak cocok

![hasil sinkronisasi](./screenshots/positive-TC63-hasil-sinkronisasi.png)
_Langkah 1: hasil sinkronisasi_

![status berhasil di tabel](./screenshots/positive-TC63-status-berhasil-di-tabel.png)
_Langkah 2: status berhasil di tabel_

#### TC66-P — Setiap pengiriman tercatat di log integrasi

**Expected Result**: Ada entri baru untuk pengiriman kelulusan dengan waktu dan hasil yang sesuai

![log pengiriman](./screenshots/positive-TC66-log-pengiriman.png)
_Langkah 1: log pengiriman_

#### TC67-P — Filter Status sinkron di tabel Kelulusan

**Expected Result**: Tiap pilihan hanya menampilkan baris berstatus itu; Belum dikirim = baris bertanda "Belum dikirim"; Berhasil = baris tersinkron.

![filter status sinkron](./screenshots/positive-TC67-filter-status-sinkron.png)
_Langkah 1: filter status sinkron_

#### TC72-P — Menu Kelulusan tampil di sidebar Instruktur Nasional dan membuka halaman daftar

**Expected Result**: Menu Kelulusan ada di sidebar Instruktur; halaman /instruktur/kelulusan/ terbuka dengan form filter, tabel, dan keterangan jumlah.

![menu kelulusan instruktur nasional](./screenshots/positive-TC72-menu-kelulusan-instruktur-nasional.png)
_Langkah 1: menu kelulusan instruktur nasional_

#### TC73-P — Kolom tabel dan baris Kursus LMS sama dengan menu admin

**Expected Result**: Header No, Nama, No. Akun, Jenjang, Program, Mode; baris Program memuat "Kursus LMS: [nama]" atau "tidak terhubung".

![tabel program kursus](./screenshots/positive-TC73-tabel-program-kursus.png)
_Langkah 1: tabel program kursus_

#### TC74-P — Cari berdasarkan sebagian nama dan sebagian no. akun

**Expected Result**: Baris hanya yang memuat kata kunci pada nama atau no. akun, tanpa membedakan huruf.

![cari nama](./screenshots/positive-TC74-cari-nama.png)
_Langkah 1: cari nama_

#### TC75-P — Filter Jenjang, filter Pelatihan, dan kombinasinya

**Expected Result**: Filter menyaring sesuai pilihan; kombinasi mempersempit hasil.

![kombinasi filter](./screenshots/positive-TC75-kombinasi-filter.png)
_Langkah 1: kombinasi filter_

#### TC76-P — Pagination, keterangan jumlah, dan pilihan baris per halaman

**Expected Result**: Halaman 2 melanjutkan nomor urut; 10/25/50 baris per halaman.

![halaman 2](./screenshots/positive-TC76-halaman-2.png)
_Langkah 1: halaman 2_

#### TC77-P — Isi daftar sama dengan menu admin dan tidak dibatasi jenjang akun

**Expected Result**: Total peserta akun Nasional SD, SMP, SMA, dan TK-PAUD sama dengan Admin.

![total sama dengan admin](./screenshots/positive-TC77-total-sama-dengan-admin.png)
_Langkah 1: total sama dengan admin_

#### TC78-P — Tombol impor, tombol sinkronisasi, bilah status sinkron, dan penanda belum dikirim tidak tampil

**Expected Result**: Halaman hanya berisi tabel, pencarian, filter, dan pagination; tanpa kontrol impor/sinkron dan penanda status.

![tanpa kontrol impor dan sinkron](./screenshots/positive-TC78-tanpa-kontrol-impor-dan-sinkron.png)
_Langkah 1: tanpa kontrol impor dan sinkron_

#### TC90-P — Tiap dropdown filter langsung menerapkan hasil di halaman Admin

![filter otomatis admin](./screenshots/positive-TC90-filter-otomatis-admin.png)
_Langkah 1: filter otomatis admin_

#### TC91-P — Tiap dropdown filter langsung menerapkan hasil di halaman Instruktur

![filter otomatis instruktur](./screenshots/positive-TC91-filter-otomatis-instruktur.png)
_Langkah 1: filter otomatis instruktur_

#### TC92-P — Tombol Cari tidak ada dan Reset mengosongkan filter di halaman Admin

![sebelum reset admin](./screenshots/positive-TC92-sebelum-reset-admin.png)
_Langkah 1: sebelum reset admin_

![sesudah reset admin](./screenshots/positive-TC92-sesudah-reset-admin.png)
_Langkah 2: sesudah reset admin_

#### TC93-P — Tombol Cari tidak ada dan Reset mengosongkan filter di halaman Instruktur

![sebelum reset instruktur](./screenshots/positive-TC93-sebelum-reset-instruktur.png)
_Langkah 1: sebelum reset instruktur_

![sesudah reset instruktur](./screenshots/positive-TC93-sesudah-reset-instruktur.png)
_Langkah 2: sesudah reset instruktur_

_(Negative & Edge Case tidak ditampilkan di section ini — verify cukup via assertion. Kalau test fail, Playwright auto-screenshot tersimpan di `test-results/`.)_

---

## Test Execution Details

### TC01-P: Menu Kelulusan tampil di sidebar dan membuka halaman daftar (1.0s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Admin
2. ✅ Buka Admin Panel
3. ✅ Klik menu Kelulusan di sidebar

**Hasil**: Pass

### TC02-P: Kolom tabel daftar kelulusan (0.8s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan dengan data seed
2. ✅ Baca header tabel

**Hasil**: Pass

### TC03-P: Kolom Program baris berkursus (1.1s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan
2. ✅ Cari baris seed yang terhubung ke kursus LMS A

**Hasil**: Pass

### TC04-P: Kolom Program baris tanpa kursus (0.9s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan
2. ✅ Cari baris seed tanpa kursus

**Hasil**: Pass

### TC05-P: Data terbaru di atas (1.7s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan tanpa filter
2. ✅ Bandingkan baris paling atas dengan data seed yang terakhir diimpor

**Hasil**: Pass

### TC06-P: Cari berdasarkan sebagian nama, tanpa membedakan huruf (1.2s)
**Step-by-Step Execution:**
1. ✅ Ketik sebagian nama seed (huruf kecil) di kolom Cari
2. ✅ Klik Cari
3. ✅ Ulangi dengan HURUF BESAR

**Hasil**: Pass

### TC07-P: Cari berdasarkan sebagian no. akun (1.0s)
**Step-by-Step Execution:**
1. ✅ Ketik sebagian no. akun seed di kolom Cari
2. ✅ Klik Cari

**Hasil**: Pass

### TC08-P: Filter Jenjang menyaring per jenjang (3.8s)
**Step-by-Step Execution:**
1. ✅ Pilih Jenjang SD, klik Cari
2. ✅ Ulangi untuk SMP, SMA, SMK, SLB
3. ✅ Pilih Semua jenjang

**Hasil**: Pass

### TC09-P: Filter Pelatihan memilih kursus LMS (1.1s)
**Step-by-Step Execution:**
1. ✅ Buka dropdown Pelatihan, pilih kursus LMS A
2. ✅ Klik Cari

**Hasil**: Pass

### TC10-P: Opsi Tanpa kursus (di luar LMS) (1.1s)
**Step-by-Step Execution:**
1. ✅ Pilih Pelatihan "Tanpa kursus (di luar LMS)"
2. ✅ Klik Cari

**Hasil**: Pass

### TC11-P: Pencarian + filter Jenjang + filter Pelatihan bersamaan (1.1s)
**Step-by-Step Execution:**
1. ✅ Ketik kata kunci seed
2. ✅ Pilih Jenjang tertentu
3. ✅ Pilih kursus LMS A
4. ✅ Klik Cari

**Hasil**: Pass

### TC12-P: Ubah pencarian/filter dari halaman 2 kembali ke halaman 1 (1.0s)
**Step-by-Step Execution:**
1. ✅ Dengan Baris per halaman 10, buka halaman 2
2. ✅ Pilih Jenjang SD lalu klik Cari

**Hasil**: Pass

### TC13-P: Keterangan "Menampilkan x–y dari z peserta" (0.8s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan, Baris per halaman 10
2. ✅ Baca keterangan pagination

**Hasil**: Pass

### TC14-P: Pindah halaman dan nomor urut melanjutkan (1.3s)
**Step-by-Step Execution:**
1. ✅ Baris per halaman 10
2. ✅ Catat No halaman 1 (1–10)
3. ✅ Klik halaman 2 lalu 3

**Hasil**: Pass

### TC15-P: Pilihan baris per halaman 10/25/50 (1.8s)
**Step-by-Step Execution:**
1. ✅ Pilih 25, klik Cari
2. ✅ Hitung baris
3. ✅ Pilih 50, klik Cari
4. ✅ Hitung baris

**Hasil**: Pass

### TC16-P: Data belum dikirim ke SIAGA bertanda "Belum dikirim" (1.2s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan
2. ✅ Lihat baris seed yang belum pernah disinkronkan

**Hasil**: Pass

### TC17-P: Isi dropdown Jenjang dan Pelatihan (0.8s)
**Step-by-Step Execution:**
1. ✅ Buka dropdown Jenjang
2. ✅ Buka dropdown Pelatihan

**Hasil**: Pass

### TC18-P: Penyaringan dikerjakan server lewat parameter URL (1.3s)
**Step-by-Step Execution:**
1. ✅ Buka `/moderation/kelulusan/?q=<kata>&jenjang=SD&kursus=none&per_page=25&page=1` langsung
2. ✅ Bandingkan dengan hasil lewat form

**Hasil**: Pass

### TC19-N: Pencarian tanpa kecocokan (0.9s)
**Step-by-Step Execution:**
1. ✅ Ketik kata kunci acak yang tidak ada (mis. `zzqxk-no-match`)
2. ✅ Klik Cari

**Hasil**: Pass

### TC20-N: Kombinasi kriteria tanpa irisan (0.9s)
**Step-by-Step Execution:**
1. ✅ Pilih kombinasi Jenjang dan Pelatihan yang tidak punya data bersama pada seed (mis. jenjang SLB + kursus B)
2. ✅ Klik Cari

**Hasil**: Pass

### TC21-N: Payload XSS di kolom Cari (1.4s)
**Step-by-Step Execution:**
1. ✅ Ketik `<script>alert(1)</script>` di kolom Cari
2. ✅ Klik Cari
3. ✅ Perhatikan dialog dan isi kolom Cari/halaman

**Hasil**: Pass

### TC22-N: Payload SQL injection di kolom Cari (0.8s)
**Step-by-Step Execution:**
1. ✅ Ketik `' OR '1'='1` di kolom Cari
2. ✅ Klik Cari

**Hasil**: Pass

### TC23-N: Peserta membuka halaman Kelulusan langsung (0.4s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Peserta
2. ✅ Buka `/moderation/kelulusan/` langsung

**Hasil**: Pass

### TC24-N: Buka halaman Kelulusan tanpa login (0.6s)
**Step-by-Step Execution:**
1. ✅ Pada konteks tanpa sesi, buka `/moderation/kelulusan/`

**Hasil**: Pass

### TC25-N: Parameter kursus tidak valid (0.8s)
**Step-by-Step Execution:**
1. ✅ Buka `?kursus=bukan-uuid`
2. ✅ Buka `?kursus=00000000-0000-0000-0000-000000000000`

**Hasil**: Pass

### TC26-E: Karakter wildcard `%` dan `_` dicari secara harfiah (1.1s)
**Step-by-Step Execution:**
1. ✅ Ketik `%` di kolom Cari, klik Cari
2. ✅ Ketik `_`, klik Cari

**Hasil**: Pass

### TC27-E: Halaman terakhir berisi sisa baris (0.9s)
**Step-by-Step Execution:**
1. ✅ Baris per halaman 25
2. ✅ Buka halaman terakhir (z = 60 → halaman 3)

**Hasil**: Pass

### TC28-E: Nomor halaman di luar jangkauan (0.4s)
**Step-by-Step Execution:**
1. ✅ Buka `?page=9999`

**Hasil**: Pass

### TC29-E: per_page di luar pilihan 10/25/50 (1.1s)
**Step-by-Step Execution:**
1. ✅ Buka `?per_page=1000`
2. ✅ Buka `?per_page=0` dan `?per_page=abc`

**Hasil**: Pass

### TC30-E: No. Akun berawalan angka nol tampil utuh (1.3s)
**Step-by-Step Execution:**
1. ✅ Cari baris seed dengan no. akun berawalan 0
2. ✅ Baca kolom No. Akun

**Hasil**: Pass

### TC31-E: Nama atau program panjang (1.4s)
**Step-by-Step Execution:**
1. ✅ Cari baris seed dengan nama/program ≥ 100 karakter
2. ✅ Perhatikan tabel

**Hasil**: Pass

### TC32-E: Pindah halaman mempertahankan pencarian dan filter (1.1s)
**Step-by-Step Execution:**
1. ✅ Pilih Jenjang SD dengan Baris per halaman 10 (hasil > 10 baris)
2. ✅ Klik halaman 2

**Hasil**: Pass

### TC33-P: Tombol Import data lulus membuka modal impor (1.2s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan sebagai Admin
2. ✅ Klik tombol Import data lulus

**Hasil**: Pass

### TC34-P: Unduh template berisi kolom yang benar (1.8s)
**Step-by-Step Execution:**
1. ✅ Buka modal Import data lulus
2. ✅ Klik Unduh template
3. ✅ Baca header berkas hasil unduhan

**Hasil**: Pass

### TC35-P: Unggah .csv valid menampilkan pratinjau (1.5s)
**Step-by-Step Execution:**
1. ✅ Siapkan .csv berisi 5 baris valid (no. akun peserta terdaftar, 5 jenjang, Daring/Luring)
2. ✅ Buka modal impor, pilih berkas
3. ✅ Klik Unggah dan periksa

**Hasil**: Pass

### TC36-P: Unggah .xlsx valid menampilkan pratinjau (1.6s)
**Step-by-Step Execution:**
1. ✅ Siapkan .xlsx berisi 5 baris valid
2. ✅ Buka modal impor, pilih berkas, klik Unggah dan periksa

**Hasil**: Pass

### TC37-P: Dropdown Kursus LMS opsional dengan bawaan tanpa kursus (1.4s)
**Step-by-Step Execution:**
1. ✅ Unggah berkas valid sampai pratinjau
2. ✅ Baca isi dan nilai terpilih dropdown Kursus LMS

**Hasil**: Pass

### TC38-P: Simpan tanpa kursus menyimpan baris valid (PERMANEN) (2.3s)
**Step-by-Step Execution:**
1. ✅ Siapkan .csv berisi N baris valid dengan program unik
2. ✅ Unggah dan periksa, biarkan Tanpa kursus
3. ✅ Klik Simpan
4. ✅ Amati modal, notifikasi, dan tabel Kelulusan

**Hasil**: Pass

### TC39-P: Simpan dengan kursus LMS terpilih (PERMANEN) (2.5s)
**Step-by-Step Execution:**
1. ✅ Siapkan .csv berisi M baris valid dengan program unik
2. ✅ Unggah dan periksa
3. ✅ Pilih kursus LMS A pada dropdown
4. ✅ Klik Simpan
5. ✅ Buka tabel Kelulusan dan filter Pelatihan kursus A

**Hasil**: Pass

### TC40-P: Ganti pilihan kursus menjalankan ulang validasi duplikat (2.1s)
**Step-by-Step Execution:**
1. ✅ Siapkan berkas berisi peserta yang sudah tercatat tanpa kursus dan belum tercatat di kursus A
2. ✅ Unggah, lihat pratinjau (tanpa kursus)
3. ✅ Ganti dropdown ke kursus A
4. ✅ Ganti kembali ke Tanpa kursus

**Hasil**: Pass

### TC41-N: Berkas bukan .xlsx/.csv ditolak (1.4s)
**Step-by-Step Execution:**
1. ✅ Buka modal impor
2. ✅ Pilih berkas .txt (atau .pdf)
3. ✅ Klik Unggah dan periksa

**Hasil**: Pass

### TC42-N: Berkas lebih dari 5 MB ditolak (2.1s)
**Step-by-Step Execution:**
1. ✅ Siapkan .csv berukuran > 5 MB (mis. 5,1 MB)
2. ✅ Pilih berkas, klik Unggah dan periksa

**Hasil**: Pass

### TC44-N: Nama kosong ditandai bermasalah (1.1s)
**Step-by-Step Execution:**
1. ✅ Siapkan berkas: 1 baris dengan Nama kosong, 1 baris valid
2. ✅ Unggah dan periksa

**Hasil**: Pass

### TC45-N: Jenjang tidak dikenal ditandai bermasalah (1.2s)
**Step-by-Step Execution:**
1. ✅ Siapkan berkas: 1 baris Jenjang "SMX", 1 baris valid
2. ✅ Unggah dan periksa

**Hasil**: Pass

### TC46-N: Program kosong ditandai bermasalah (1.2s)
**Step-by-Step Execution:**
1. ✅ Siapkan berkas: 1 baris Program kosong, 1 baris valid
2. ✅ Unggah dan periksa

**Hasil**: Pass

### TC47-N: Mode selain Daring/Luring ditandai bermasalah (1.1s)
**Step-by-Step Execution:**
1. ✅ Siapkan berkas: 1 baris Mode "Hybrid", 1 baris valid
2. ✅ Unggah dan periksa

**Hasil**: Pass

### TC48-N: Duplikat dengan kursus terhadap data yang sudah tercatat (1.3s)
**Step-by-Step Execution:**
1. ✅ Pastikan peserta X sudah tercatat lulus di kursus A (data TC Simpan dengan kursus)
2. ✅ Siapkan berkas berisi peserta X
3. ✅ Unggah dan periksa, pilih kursus A

**Hasil**: Pass

### TC49-N: Duplikat tanpa kursus: no. akun + program sama terhadap data tercatat (1.2s)
**Step-by-Step Execution:**
1. ✅ Pastikan peserta Y sudah tercatat tanpa kursus dengan program P
2. ✅ Siapkan berkas peserta Y dengan program P yang sama
3. ✅ Unggah dan periksa, biarkan Tanpa kursus

**Hasil**: Pass

### TC50-N: Baris ganda di dalam berkas yang sama (1.2s)
**Step-by-Step Execution:**
1. ✅ Siapkan berkas berisi baris peserta Z dengan program yang sama dua kali
2. ✅ Unggah dan periksa

**Hasil**: Pass

### TC51-N: Tombol Simpan nonaktif bila tidak ada baris valid (1.2s)
**Step-by-Step Execution:**
1. ✅ Siapkan berkas berisi hanya baris tidak valid
2. ✅ Unggah dan periksa
3. ✅ Perhatikan tombol Simpan

**Hasil**: Pass

### TC52-N: Payload XSS di Nama/Program berkas tidak dieksekusi (1.7s)
**Step-by-Step Execution:**
1. ✅ Siapkan .csv dengan Nama `<script>alert(1)</script>` dan Program `<img src=x onerror=alert(1)>`
2. ✅ Unggah dan periksa; jangan klik Simpan

**Hasil**: Pass

### TC53-N: Peserta memanggil halaman Kelulusan dan endpoint impor/sinkronisasi langsung (1.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Peserta
2. ✅ Kirim POST langsung ke endpoint impor dan sinkronisasi (alamat ditangkap dari trafik Admin saat implement)
3. ✅ Ulangi tanpa sesi

**Hasil**: Pass

### TC54-E: Duplikat tanpa kursus tidak membedakan huruf besar/kecil (1.1s)
**Step-by-Step Execution:**
1. ✅ Pastikan peserta tercatat tanpa kursus dengan program "Pelatihan Guru PAI"
2. ✅ Siapkan berkas peserta sama dengan program "PELATIHAN GURU pai"
3. ✅ Unggah dan periksa

**Hasil**: Pass

### TC55-E: Berkas campuran valid dan bermasalah hanya menyimpan baris valid (PERMANEN) (1.8s)
**Step-by-Step Execution:**
1. ✅ Siapkan berkas 6 baris: 3 valid (program unik), 1 akun tidak terdaftar, 1 mode salah, 1 duplikat
2. ✅ Unggah dan periksa: total 6, siap 3, bermasalah 3
3. ✅ Klik Simpan

**Hasil**: Pass

### TC56-E: Berkas hanya berisi header (1.1s)
**Step-by-Step Execution:**
1. ✅ Siapkan .csv hanya dengan baris header
2. ✅ Unggah dan periksa

**Hasil**: Pass

### TC57-E: No. Akun berawalan angka nol dipertahankan (1.3s)
**Step-by-Step Execution:**
1. ✅ Siapkan .csv dengan No. Akun berawalan 0 (teks)
2. ✅ Unggah dan periksa; simpan bersama TC Simpan

**Hasil**: Pass

### TC58-E: Batal pada pratinjau tidak menyimpan data (1.7s)
**Step-by-Step Execution:**
1. ✅ Unggah berkas valid sampai pratinjau
2. ✅ Catat jumlah data di tabel
3. ✅ Klik Batal / Tutup
4. ✅ Muat ulang halaman Kelulusan

**Hasil**: Pass

### TC59-E: Berkas melebihi batas 1000 baris (1.3s)
**Step-by-Step Execution:**
1. ✅ Siapkan .csv 1001 baris
2. ✅ Unggah dan periksa

**Hasil**: Pass

### TC60-P: Badge jumlah data belum sinkron di tombol (0.9s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan saat ada N data belum sinkron
2. ✅ Baca tombol Sinkronisasi ke SIAGA

**Hasil**: Pass

### TC61-P: Bilah status jumlah belum sinkron dan waktu sinkron terakhir (0.9s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan
2. ✅ Baca bilah status di atas tabel

**Hasil**: Pass

### TC62-P: Modal konfirmasi menampilkan jumlah data yang dikirim (1.2s)
**Step-by-Step Execution:**
1. ✅ Pastikan ada N data belum sinkron
2. ✅ Klik Sinkronisasi ke SIAGA

**Hasil**: Pass

### TC63-P: Kirim ke SIAGA sungguhan (PERMANEN) (4.2s)
**Step-by-Step Execution:**
1. ✅ Pastikan ada N data belum sinkron (seed TC Simpan)
2. ✅ Klik Sinkronisasi ke SIAGA lalu Kirim ke SIAGA
3. ✅ Tunggu progres dan hasil
4. ✅ Muat ulang halaman Kelulusan

**Hasil**: Pass

### TC64-P: Hanya data belum sinkron yang dikirim (0.7s)
**Step-by-Step Execution:**
1. ✅ Catat jumlah data total T dan belum sinkron N (N < T)
2. ✅ Buka modal konfirmasi, lalu kirim (digabung dengan TC pengiriman sungguhan)

**Hasil**: Pass

### TC66-P: Setiap pengiriman tercatat di log integrasi (0.8s)
**Step-by-Step Execution:**
1. ✅ Catat jumlah entri log sebelum kirim
2. ✅ Lakukan pengiriman sungguhan
3. ✅ Buka Log Pengiriman SIAGA

**Hasil**: Pass

### TC67-P: Filter Status sinkron di tabel Kelulusan (1.8s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan
2. ✅ Pilih Status sinkron "Belum dikirim", klik Cari
3. ✅ Pilih "Berhasil", klik Cari

**Hasil**: Pass

### TC68-N: Tanpa data belum sinkron modal menyatakan semua tersinkron (2.2s)
**Step-by-Step Execution:**
1. ✅ Pastikan tidak ada data belum sinkron (jalankan sebelum seed atau setelah semua terkirim)
2. ✅ Klik Sinkronisasi ke SIAGA

**Hasil**: Pass

### TC69-N: Hasil gagal ditampilkan dan data dapat dikirim ulang (4.0s)
**Step-by-Step Execution:**
1. ✅ Pastikan ada data belum sinkron
2. ✅ Cegat respons endpoint sinkronisasi LMS: berhasil 0, gagal N, tidak cocok 0
3. ✅ Klik Sinkronisasi ke SIAGA lalu Kirim ke SIAGA
4. ✅ Muat ulang halaman

**Hasil**: Pass

### TC70-N: Hasil tidak cocok (no. akun tanpa akun SIAGA) ditampilkan (3.5s)
**Step-by-Step Execution:**
1. ✅ Pastikan ada data belum sinkron
2. ✅ Cegat respons endpoint: berhasil 0, gagal 0, tidak cocok N
3. ✅ Klik Sinkronisasi ke SIAGA lalu Kirim ke SIAGA

**Hasil**: Pass

### TC71-E: Kirim ulang setelah semua tersinkron tidak mengirim data lagi (1.2s)
**Step-by-Step Execution:**
1. ✅ Setelah TC pengiriman sungguhan dan semua data berhasil, klik Sinkronisasi ke SIAGA lagi
2. ✅ Amati modal dan Log Pengiriman SIAGA

**Hasil**: Pass

### TC72-P: Menu Kelulusan tampil di sidebar Instruktur Nasional dan membuka halaman daftar (1.5s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Instruktur Nasional (instruktur_i1)
2. ✅ Buka dashboard Instruktur dan klik menu Kelulusan di sidebar
3. ✅ Periksa judul, form filter, tabel, dan keterangan jumlah

**Hasil**: Pass

### TC73-P: Kolom tabel dan baris Kursus LMS sama dengan menu admin (1.9s)
**Step-by-Step Execution:**
1. ✅ Buka menu Kelulusan sebagai Instruktur Nasional
2. ✅ Baca header tabel dan jumlah kolom tiap baris
3. ✅ Filter kursus A dan "Tanpa kursus", baca baris Program

**Hasil**: Pass

### TC74-P: Cari berdasarkan sebagian nama dan sebagian no. akun (1.9s)
**Step-by-Step Execution:**
1. ✅ Cari sebagian nama (huruf kecil lalu besar)
2. ✅ Cari sebagian no. akun

**Hasil**: Pass

### TC75-P: Filter Jenjang, filter Pelatihan, dan kombinasinya (4.7s)
**Step-by-Step Execution:**
1. ✅ Filter tiap jenjang SD, SMP, SMA, SMK, SLB
2. ✅ Gabungkan pencarian, Jenjang SD, dan kursus A
3. ✅ Dari halaman 2 ubah filter, kembali ke halaman 1

**Hasil**: Pass

### TC76-P: Pagination, keterangan jumlah, dan pilihan baris per halaman (2.0s)
**Step-by-Step Execution:**
1. ✅ Baca keterangan jumlah dan pindah ke halaman 2
2. ✅ Ganti baris per halaman ke 25 dan 50

**Hasil**: Pass

### TC77-P: Isi daftar sama dengan menu admin dan tidak dibatasi jenjang akun (4.6s)
**Step-by-Step Execution:**
1. ✅ Baca total peserta di menu Admin
2. ✅ Baca total peserta di menu Instruktur Nasional SD, SMP, SMA, dan TK-PAUD

**Hasil**: Pass

### TC78-P: Tombol impor, tombol sinkronisasi, bilah status sinkron, dan penanda belum dikirim tidak tampil (3.4s)
**Step-by-Step Execution:**
1. ✅ Pastikan ada data belum dikirim di Admin
2. ✅ Buka menu Kelulusan Instruktur Nasional
3. ✅ Periksa tombol, bilah status, filter Status, dan penanda per baris

**Hasil**: Pass

### TC79-N: Instruktur Provinsi tidak melihat menu dan akses langsung ditolak (1.7s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Instruktur Provinsi (instruktur_i2) dan periksa sidebar
2. ✅ Buka langsung /instruktur/kelulusan/

**Hasil**: Pass

### TC80-N: Instruktur Kabupaten tidak melihat menu dan akses langsung ditolak (1.1s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Instruktur Kabupaten (instruktur_i3) dan periksa sidebar
2. ✅ Buka langsung /instruktur/kelulusan/

**Hasil**: Pass

### TC81-N: Instruktur tanpa Tingkat tidak melihat menu dan akses langsung ditolak (0.9s)
**Step-by-Step Execution:**
1. ✅ Login sebagai Instruktur tanpa Tingkat (instruktur_i5) dan periksa sidebar
2. ✅ Buka langsung /instruktur/kelulusan/

**Hasil**: Pass

### TC82-N: Peserta, Fasilitator, dan Admin membuka URL menu Instruktur langsung (1.9s)
**Step-by-Step Execution:**
1. ✅ Buka /instruktur/kelulusan/ sebagai Peserta, Fasilitator, dan Admin

**Hasil**: Pass

### TC83-N: Buka URL menu Kelulusan Instruktur tanpa login (2.1s)
**Step-by-Step Execution:**
1. ✅ Buka /instruktur/kelulusan/ tanpa login

**Hasil**: Pass

### TC84-N: Permintaan impor dari Instruktur Nasional ditolak 403 (1.8s)
**Step-by-Step Execution:**
1. ✅ Sebagai Instruktur Nasional: GET modal impor, GET template, POST impor dengan CSRF sah
2. ✅ Bandingkan POST yang sama dari Admin

**Hasil**: Pass

### TC85-N: Permintaan sinkronisasi dari Instruktur Nasional ditolak 403 (3.3s)
**Step-by-Step Execution:**
1. ✅ Catat badge dan jumlah log SIAGA di Admin
2. ✅ Sebagai Instruktur Nasional: GET dan POST sinkron dengan CSRF sah
3. ✅ Bandingkan badge dan log setelahnya

**Hasil**: Pass

### TC86-N: Instruktur Nasional membuka halaman Kelulusan admin dan log SIAGA langsung (0.6s)
**Step-by-Step Execution:**
1. ✅ Sebagai Instruktur Nasional buka /moderation/kelulusan/ dan /moderation/log-siaga/kelulusan/

**Hasil**: Pass

### TC87-N: Payload XSS dan SQL injection di kolom Cari halaman Instruktur (1.9s)
**Step-by-Step Execution:**
1. ✅ Cari payload XSS lalu SQL injection di halaman Instruktur

**Hasil**: Pass

### TC88-E: Parameter status sinkron di URL diabaikan (2.1s)
**Step-by-Step Execution:**
1. ✅ Buka ?status=belum, berhasil, gagal, tidak_cocok
2. ✅ Bandingkan daftar dengan tanpa parameter

**Hasil**: Pass

### TC89-E: Parameter page, per_page, dan kursus tidak valid (1.3s)
**Step-by-Step Execution:**
1. ✅ Buka ?page=9999, per_page=7, per_page=abc, kursus tidak valid, page=-1

**Hasil**: Pass
### TC90-P: Tiap dropdown filter langsung menerapkan hasil di halaman Admin (2.6s)
**Step-by-Step Execution:**
1. ✅ Langkah sesuai tabel Test Cases

**Hasil**: Pass

### TC91-P: Tiap dropdown filter langsung menerapkan hasil di halaman Instruktur (2.2s)
**Step-by-Step Execution:**
1. ✅ Langkah sesuai tabel Test Cases

**Hasil**: Pass

### TC92-P: Tombol Cari tidak ada dan Reset mengosongkan filter di halaman Admin (2.9s)
**Step-by-Step Execution:**
1. ✅ Langkah sesuai tabel Test Cases

**Hasil**: Pass

### TC93-P: Tombol Cari tidak ada dan Reset mengosongkan filter di halaman Instruktur (2.2s)
**Step-by-Step Execution:**
1. ✅ Langkah sesuai tabel Test Cases

**Hasil**: Pass

### TC94-N: Mengetik di kolom Cari tanpa Enter tidak menjalankan pencarian (8.3s)
**Step-by-Step Execution:**
1. ✅ Langkah sesuai tabel Test Cases

**Hasil**: Pass

### TC95-E: Kata kunci yang belum di-Enter ikut terkirim saat dropdown dipilih (2.0s)
**Step-by-Step Execution:**
1. ✅ Langkah sesuai tabel Test Cases

**Hasil**: Pass

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: Chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: v22.14.0

### Locators Used
- `#id_kelulusan_q` (getByLabel Cari / placeholder "Nama atau no. akun") - kolom pencarian
- `#id_kelulusan_jenjang` (getByLabel Jenjang) - filter Jenjang (`jenjang`)
- `#id_kelulusan_kursus` (getByLabel Pelatihan) - filter Pelatihan (`kursus`, `none` = tanpa kursus)
- `#id_kelulusan_per_page` (getByLabel Baris per halaman) - 10/25/50
- Dropdown filter mengirim form sendiri (`@change`), pencarian lewat Enter; `kelulusan-filter-reset` untuk Reset; tombol Cari tidak ada (0016FA)
- `getByRole('link', { name: 'Kelulusan' })` di sidebar - navigasi menu
- `getByRole('table')` / `getByRole('columnheader')` / `getByRole('row')` - tabel hasil
- `getByText(/Menampilkan \d+–\d+ dari \d+ peserta/)` - keterangan pagination

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: default Desktop Chrome
- Action timeout: sesuai `playwright.config.ts`
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

### Test Reliability
- **Success Rate**: 100% (93/93; 28 TC dari run 2026-12-29, 65 dari run 2026-12-22)
- **Flakiness**: tidak terdeteksi — run penuh sebelum replan (3×, hasil identik) dan run setelah replan stabil
- **Retry Required**: 0

### Code Quality
- ✅ TypeScript type safety, flow file murni (tanpa test()), POM mengikuti struktur URL-mirror
- ✅ Web-first assertions dan locator data-testid / role
- ✅ Screenshot positive lengkap (36 gambar), video 1 per TC (69), trace untuk TC gagal
- ✅ Tag prioritas @p1/@p2/@p3 per TC; data uji unik per run (RUN_ID)

---

## Recommendations & Findings

### ✅ Strengths
1. Daftar, pencarian (nama dan no. akun, tidak membedakan huruf), filter Jenjang dan Pelatihan, kombinasi, pagination 10/25/50, nomor urut berlanjut, dan reset ke halaman 1 bekerja sesuai tiket 0016BM.
2. Impor: template, .xlsx/.csv, batas 5 MB dan 1000 baris, validasi nama/jenjang/program/mode, tiga jenis duplikat, ganti kursus memvalidasi ulang, Simpan nonaktif tanpa baris valid, XSS di berkas ter-escape.
3. Sinkronisasi: badge, bilah status, modal konfirmasi, kirim ke SIAGA, hasil berhasil/tidak cocok/gagal, dan log pengiriman konsisten; hanya data belum sinkron yang dikirim.
4. Akses: Peserta dan pengunjung tanpa login ditolak untuk halaman Kelulusan, impor, dan sinkronisasi.

### 🔍 Observations
1. **Keputusan BA 2026-12-22** — no. akun tidak terdaftar atau fiktif boleh tersimpan dan terkirim ke SIAGA (KEP-027); label "Belum dikirim" diterima sebagai penanda data belum terkirim (KEP-028); payload tidak wajib tampil di UI (KEP-029). Tiga hal ini semula Temuan #1, Temuan #2, dan TC65-P Block; kini bukan temuan.
2. Idempotensi di sisi SIAGA (AC 0016BO-9) dan status server data gagal (AC 8) tidak dapat dibuktikan dari UI LMS; TC69-N/TC70-N memakai respons yang dicegat (KEP-026) sehingga hanya membuktikan tampilan.
3. Pratinjau impor hanya menampilkan satu alasan per baris bermasalah dan menulis mode huruf kecil ("daring"), sedangkan tabel Kelulusan memakai "Daring". Kosmetik.
4. TC30-E, TC31-E, dan TC57-E diuji pada tingkat pratinjau (tidak disimpan) agar tidak menambah data fiktif; TC38-P, TC39-P, TC55-E, dan TC05-P menyimpan data unik per run, dan TC63-P mengirim semua data belum sinkron ke SIAGA staging (permanen).
5. BO-AC6 (payload) tidak dicakup test UI karena payload tidak tampil di Log Pengiriman SIAGA (KEP-029).

### 💡 Potential Improvements
1. Tampilkan semua alasan bermasalah per baris di pratinjau impor, dan seragamkan huruf mode.
2. Perbarui tiket 0016BM/0016BN agar sesuai keputusan BA (label "Belum dikirim"; no. akun tidak terdaftar boleh).
3. Sediakan akun/sandbox SIAGA untuk skenario gagal dan tidak cocok sungguhan agar tidak bergantung pada respons yang dicegat.

---

## Conclusion

Fitur Kelulusan (tiket 0016BM daftar, 0016BN impor, 0016BO sinkronisasi ke SIAGA) berfungsi sesuai tiket dan keputusan BA pada 93 dari 93 test case (28 dijalankan 2026-12-29 setelah CR 0016FA, 65 dari run 2026-12-22). Filter otomatis, tombol Reset, dan pencarian lewat Enter (tiket 0016FA) sesuai di halaman Admin dan Instruktur. Tidak ada temuan terbuka.

### Key Results:
✅ Daftar, pencarian, filter, dan pagination server-side sesuai tiket
✅ Impor dengan validasi nama, jenjang, program, mode, duplikat, pratinjau, dan penyimpanan berstatus "Belum dikirim"
✅ Sinkronisasi ke SIAGA nyata (data berhasil tersinkron, log tercatat) dan hanya data belum sinkron yang dikirim
✅ Akses Peserta dan pengunjung tanpa login ditolak

### Quality Assessment:
- **Functionality**: ✅ Sesuai tiket dan keputusan BA (KEP-027, KEP-028, KEP-029, KEP-030)
- **Performance**: ✅ Seluruh suite ±2,8 menit
- **User Experience**: ✅ Pesan keadaan kosong, notifikasi simpan, dan hasil sinkronisasi jelas

**Overall Status**: Layak. Data QA0016 di staging bersifat permanen.

---

**Test File Location**: `tests/e2e/0016-kelulusan-admin-test.spec.ts`
**Test Report Generated**: 2026-12-29
**QA Engineer**: Rakib
