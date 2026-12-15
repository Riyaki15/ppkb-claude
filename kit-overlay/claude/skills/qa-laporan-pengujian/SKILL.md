---
name: qa-laporan-pengujian
description: Cara menyusun Laporan Hasil Pengujian formal (Word .docx + Markdown) yang merangkum seluruh test plan yang sudah dieksekusi, untuk klien/PO sebagai deliverable kontrak — struktur bab (adaptasi ISO/IEC/IEEE 29119-3 Test Completion Report), aturan kesiapan modul, gerbang kualitas data, gaya bahasa formal tanpa istilah internal, narasi.json, penulis docx tanpa dependency baru, dan cara verifikasi lewat Word. Pakai saat menjalankan /imp.laporan atau saat mengubah scripts/laporan/.
---

# Laporan Hasil Pengujian (rangkuman seluruh test plan)

Dokumen formal untuk **klien / Product Owner** (`app.instansi` / `app.instansi_lengkap` di `qa-kit.config.json`; deliverable kontrak, mis. KAK "laporan hasil pengujian"). Isinya merangkum hasil semua test plan **FINAL**; test plan DRAFT hanya didaftar sebagai "belum dieksekusi".

## Posisi di antara keluaran QA lain

| Keluaran | Pembaca | Fungsi |
|---|---|---|
| `test-report.md` per spec | QA, Dev | Bukti rinci per TC (sumber kebenaran status) |
| Devlog | QA | Catatan kerja kumulatif: bug, riwayat run |
| `/imp.dashboard` (HTML) | Tim proyek | Monitoring harian |
| `/imp.slide` (PPTX) | Tim proyek | Presentasi status, pola temuan, keputusan yang dibutuhkan |
| **`/imp.laporan` (DOCX + MD)** | **Klien / PO** | **Laporan resmi per periode, ditandatangani, diarsip** |

Ketiga generator membaca `scripts/lib/qa-data.js` dan susunan modul `qa-kit.config.json` → `dashboard.susunan`, jadi angkanya selalu sama. Kalau angka laporan berbeda dari dashboard, itu bug generator.

## File

| File | Peran |
|---|---|
| `scripts/laporan/gen.js` | Generator: data → model blok → Markdown + DOCX. `--check`, `--strict`, `--out`, `--narasi` |
| `scripts/lib/docx.js` | Penulis WordprocessingML mentah + jszip (ikut pptxgenjs/exceljs; **tanpa dependency baru**) — dipakai bersama `/imp.userguide-docx`; ubah = regresi kedua keluaran |
| `scripts/laporan/narasi.json` | Teks formal yang tidak bisa dihitung: latar belakang, tujuan, di luar cakupan, acuan, peran, sorotan, penyebab terhambat, risiko, kesimpulan, rekomendasi, pengesahan, riwayat |
| `scripts/slide/narrative.json` → `failTc`, `kategoriFail` | Kategori TC Fail, **dipakai bersama** dengan `/imp.slide` |
| `docs/keputusan.md` | Registri keputusan PO/BA → Bab 7 (jumlah per status + daftar yang `menunggu`) |
| `qa-kit.config.json` → `laporan_pengujian.folder` | Folder keluaran (default `results/laporan`) |

## Struktur dokumen

Diadaptasi dari ISO/IEC/IEEE 29119-3 (Test Completion Report). Urutan modul di setiap tabel = `dashboard.susunan`. Modul di luar susunan dipecah per milestone Sentric.

- **Sampul**: judul, aplikasi, lingkungan, periode eksekusi (tanggal Riwayat Run pertama s.d. terakhir), versi, klasifikasi. Footer tidak tampil di halaman sampul.
- **Lembar pengesahan** (Disusun / Diperiksa / Disetujui), **riwayat dokumen**, dan **daftar isi** (field TOC, diperbarui Word saat dibuka).
- **Bab 1 Pendahuluan**: latar belakang, tujuan, ruang lingkup (+ di luar cakupan), dokumen acuan, istilah (Lulus/Tidak lulus/Terhambat, P1–P3, cacat, keputusan PO/BA).
- **Bab 2 Ringkasan eksekutif**: paragraf angka utama, tabel indikator, **2.1 kesiapan per modul**, 2.2 sorotan.
- **Bab 3 Pendekatan**: metode, lingkungan, peran yang diuji, **3.4 kriteria kesiapan**.
- **Bab 4 Hasil**: rekap keseluruhan, per prioritas, per jenis TC, per modul, perkembangan per pekan (titik terakhir tiap pekan dari `trend`), rencana uji belum dieksekusi.
- **Bab 5 Cacat**: matriks status × tingkat, daftar cacat terbuka.
- **Bab 6 Tidak lulus & terhambat**: daftar TC P1 tidak lulus, penyebab terhambat (narasi), sebaran per modul.
- **Bab 7 Keputusan PO/BA**: jumlah berlaku / dibatalkan / menunggu, tabel yang menunggu.
- **Bab 8 Risiko & keterbatasan**; **Bab 9 Kesimpulan & rekomendasi**.
- **Lampiran** (section landscape): A rincian per test plan, B semua TC tidak lulus + keterangan, C semua cacat, D test plan belum dieksekusi.

## Aturan kesiapan modul (Subbab 2.1/3.4)

Dihitung otomatis dari test plan FINAL modul tersebut. Aturan ini juga tertulis di dokumen, jadi kalau diubah, ubah keduanya bersamaan.

1. Belum ada test plan FINAL → **Belum diuji**.
2. Ada TC **P1** Fail → **Belum siap**.
3. Ada TC Fail, TC Block > 10% dari yang dieksekusi, atau ada test plan modul yang belum dieksekusi → **Siap dengan catatan**.
4. Selain itu → **Siap**.

Kolom Catatan menyebut alasannya (jumlah Fail, persentase Block, test plan tersisa). Aturan ini mekanis: P1 Fail yang disebabkan fitur belum ter-deploy tetap membuat status "Belum siap". Konteksnya dijelaskan di narasi atau keterangan Lampiran B, bukan dengan mengubah status.

## Keterangan TC tidak lulus (Lampiran B)

Prioritas sumber:
1. **Cacat #n** yang spec + TC-nya cocok (`Bug #n` di devlog, status bukan Dicabut) → "Cacat #n — <status>".
2. Kategori di `scripts/slide/narrative.json` → `failTc` → judul `kategoriFail`.
3. Selain itu → "Dalam analisa tim", dan generator memberi peringatan.

## Gerbang kualitas data

`--check` / `--strict` memberi peringatan untuk:
- selisih report ↔ devlog (`issues` dari qa-data, sama dengan panel Sinkronisasi dashboard) dan masalah config susunan;
- `narasi.json` → `ditinjau` lebih lama dari tanggal eksekusi terakhir;
- TC Fail tanpa penjelasan (lihat di atas);
- nama pemeriksa/penyetuju kosong.

Versi yang akan **diserahkan** harus lolos `--strict`. Draf internal boleh punya peringatan, tetapi sebutkan peringatannya ke user.

## Gaya bahasa (pembaca klien)

- Pakai istilah dokumen: **rencana uji** (test plan), **kasus uji** (test case), **Lulus / Tidak lulus / Terhambat**, **cacat**, **Kasus batas**. Istilah Inggris hanya di tabel Istilah.
- Jangan pakai istilah internal di narasi: spec, flow, POM, ledger, slot akun, nama akun uji (mis. `pemberi_kerja_9`), nama file, `--workers`, nomor KEP sebagai jargon, "oracle". ID test plan (`0021`) dan ID kasus uji (`TC09-P`) boleh dipakai di tabel sebagai rujukan ke laporan rinci.
- Judul test plan dan uraian cacat diambil dari report/devlog lalu dibersihkan dari Markdown (`clean()`). Kalau judulnya terlalu teknis (path API), perbaiki judul di report, bukan di generator.
- Narasi tanpa angka. Angka di kalimat narasi akan basi pada run berikutnya.
- Jangan menyalahkan pihak. Tulis faktual: "belum tersedia di lingkungan staging", "menunggu keputusan Product Owner".

## Penulis DOCX (`docx.js`): jebakan

- **Urutan elemen OOXML wajib sesuai skema.** Word menolak berkas ("unreadable content") walau XML well-formed. Contoh yang pernah salah: di `w:rPr` urutannya `b, i, color, sz, szCs`; di `w:settings` urutannya `defaultTabStop` → `updateFields` → `compat`; di `w:tcPr` urutannya `tcW, gridSpan, shd, vAlign`.
- **jszip** tidak di-hoist pnpm → dimuat lewat `require.resolve('jszip', { paths: [require.resolve('pptxgenjs')] })`. Jangan menambah dependency.
- Daftar isi berupa field `TOC \o "1-2"` + `w:updateFields`. Word menawarkan pembaruan saat dibuka; teks placeholder hanya tampil di aplikasi yang tidak memperbarui field.
- Section: `{ t: 'section', landscape }` menutup section sebelumnya. Section pertama (sampul) memakai `titlePg` agar footer tidak tampil di halaman sampul.
- Heading 1 memakai `pageBreakBefore` (setiap bab di halaman baru).
- Tabel: `w:tblHeader` (header berulang di tiap halaman), baris grup `{ group }` membentang seluruh kolom, lebar kolom dalam proporsi yang diskalakan ke lebar konten.

## Verifikasi

1. XML well-formed: ekstrak berkas zip dan parse tiap part (mis. DOMParser di Playwright). Parser XML tidak tersedia di Node bawaan.
2. **Word (Windows)**: buka lewat COM PowerShell dengan `Documents.Open(path, $false, $true)` read-only dan `DisplayAlerts = 0`, lalu `TablesOfContents.Update()`, `ComputeStatistics(2)` (jumlah halaman), dan `ExportAsFixedFormat(pdf, 17)`. Exception saat membuka = berkas rusak. Bungkus dengan `timeout`.
3. `pdftotext -layout` pada PDF hasil ekspor: daftar isi bernomor halaman, judul bab, tabel lengkap. Teks tabel multi-baris memang tampak acak di `pdftotext`; itu bukan cacat dokumen.
4. Render gambar halaman PDF butuh `pdftoppm` (poppler) yang belum tentu terpasang. Kalau tidak ada, minta user membuka berkasnya untuk cek visual.

## Menambah bagian

- Tambah perhitungan di `gen.js` (atau `collectQaData()` bila dipakai dashboard/slide juga), lalu push blok ke `B`. Kedua renderer otomatis ikut.
- Tipe blok baru harus ditangani di `toMarkdown()` **dan** `docx.js` `body()`. Keduanya melempar error untuk tipe yang tidak dikenal.
- Field TC tambahan dari report (`feature`, `scenario`) diparse `qa-data.js` dari kolom 2–3 tabel Test Cases.
