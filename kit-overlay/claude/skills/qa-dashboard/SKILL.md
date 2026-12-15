---
name: qa-dashboard
description: Knowledge base dashboard monitoring pengujian (results/dashboard/index.html) — sumber data, aturan parsing report & devlog, cek sinkronisasi, cara publish sebagai Artifact, dan cara menambah panel. Pakai saat menjalankan /imp.dashboard atau saat mengubah scripts/dashboard/gen.js / scripts/lib/qa-data.js.
---

# Dashboard Monitoring Pengujian

Dashboard satu halaman HTML yang merangkum status QA seluruh project: progres per modul (urutan template laporan) dan per milestone Sentric, tren eksekusi, hasil Pass/Fail/Block per modul › spec, bug & tiket Sentric, selisih data, dan backlog DRAFT.

## File

| File | Peran |
|---|---|
| `scripts/lib/qa-data.js` | `collectQaData()` — parser bersama (dipakai juga oleh slide `/imp.slide`). **Hanya membaca.** |
| `scripts/dashboard/gen.js` | Render HTML. `--fragment <file>` = versi Artifact (tanpa `<html>/<head>/<body>`, link report ke GitLab) |
| `results/dashboard/index.html` | Output lokal (link report relatif `../tests/<dir>/test-report.md`) |
| `scripts/dashboard/artifact-url.txt` | URL Artifact claude.ai setelah publish pertama (supaya publish berikutnya memperbarui link yang sama) |

## Sumber data & prioritas

1. **`results/tests/*/test-report.md` = sumber kebenaran status TC.** Baris `| TCxx-[PNE] |` di tabel Test Cases; kolom dibaca dari kanan: `Type | Status | Priority | Ref`. Hanya baris dengan Type `Positive|Negative|Edge Case` yang dihitung, id TC pertama menang (report 0021 punya tabel kedua berisi id TC yang sama). Status selain `Pass|Fail|Block` = belum dijalankan.
2. **Devlog** — path dari `qa-kit.config.json` → `devlog` (`node scripts/lib/kit-config.js --get devlog`; satu file kumulatif untuk semua branch). Belum diset / file tidak ada → dashboard tetap jalan tanpa bug & riwayat run. Judul & label dashboard dari `app.nama_pendek`, `app.instansi`, `app.label_environment`:
   - `### Bug #n — <judul>` → Severity, Status (`closed/ditutup` → Ditutup; `tampaknya sudah diperbaiki` → Tampaknya diperbaiki; `diperbaiki` → Diperbaiki; lainnya Open), tiket = link Sentric di baris Status, atau `#KODE` polos yang dicocokkan ke Sentric Sync.
   - Spec per bug: nama spec di section bug → spec dari entri Sentric Sync tiketnya → sebutan "Bug #n" di tabel "Test yang Dibuat".
   - `### <tanggal> — Tiket bug → Sentric (...)` → tiket bug; yang tidak terkait bug bernomor tampil sebagai "tiket bug lain".
   - `## Riwayat Run` → tren: hasil = **`N pass / N fail / N block` terakhir** di kolom Hasil; baris tanpa pola itu (rerun 1 TC, run tidak valid) diabaikan. Tren per tanggal = jumlah hasil terakhir tiap spec sampai tanggal itu.
3. **`scripts/milestone-index/data/`** (`test-pc-map.json` → item Project Control → milestone) — sama dengan `MILESTONE-INDEX.md`.
4. **`qa-kit.config.json` → `dashboard`** — susunan laporan hasil test (urutan template tim). Lihat di bawah.

## Susunan laporan (urutan template)

Panel **Progres per modul**, tabel **Hasil per modul**, dan **Belum dieksekusi** mengikuti `dashboard.susunan` (urutan array = urutan laporan, diberi nomor 1, 2, …). Panel **Progres per milestone** tetap ada sebagai acuan milestone Sentric (urutan & jadwal Project Control). Deck `/imp.slide` memakai susunan yang sama (slide 2/3/5/6/7) — perubahan config berlaku untuk keduanya.

```json
"dashboard": {
  "lainnya": "Modul lain (di luar susunan)",
  "sub_lain": "Lainnya",
  "susunan": [
    { "nama": "Master Data", "milestone": ["Master Data"],
      "sub": [ { "nama": "Negara", "test": ["0021"] }, { "nama": "Master RPTKA", "test": ["0162", "0025"] } ] },
    { "nama": "Profil", "test": ["0159", "0161"], "milestone": ["Profil Pk dan Stakeholder"] },
    { "nama": "Pengesahan PPTKA", "test": ["0178"], "milestone": ["Pengesahan PPTKA-DKPTKA", "Stakeholder Pengesahan PPTKA"] }
  ]
}
```

Aturan penempatan test (di `collectQaData()` → `susunan`):
1. **`test` eksplisit menang** — `NNNN` atau rentang `NNNN-NNNN`, di level modul atau `sub`. Dipakai untuk test yang modulnya ≠ milestone-nya (mis. 0170/0171 Master Jenis Perubahan/Pencabutan ber-milestone Perubahan/Pencabutan PPTKA tetapi masuk Master Data) dan test yang belum terpetakan ke milestone (0178, 0179).
2. Sisanya lewat **`milestone`** = nama milestone persis seperti di `scripts/milestone-index/data/milestones.json` (acuan MILESTONE-INDEX).
3. Tidak cocok keduanya → grup akhir `lainnya` (tanpa nomor).
4. Modul ber-`sub`: test yang masuk lewat milestone tetapi tidak disebut di sub mana pun tampil sebagai sub `sub_lain` di akhir modul.

Urutan di dalam: sub mengikuti urutan `test` di config; modul tanpa sub mengikuti nomor test. Tabel Hasil per modul menampilkan baris FINAL; modul/sub-modul tanpa plan FINAL tetap muncul sebagai baris redup "belum dieksekusi · n plan DRAFT" supaya setiap butir template terlihat.

Config salah (nomor bukan NNNN, test tidak ada di `results/tests`, nama milestone tidak dikenal, test disebut dua kali) → baris `! Susunan laporan: …` di output generator & panel Sinkronisasi data. Tanpa `dashboard.susunan` → fallback satu grup per milestone (perilaku lama).

**Saat test plan baru dibuat**: kalau milestone-nya sudah tercakup susunan, tidak perlu apa-apa. Kalau masuk "Modul lain" padahal seharusnya di salah satu modul template (atau Master Data baru) → tambahkan nomornya ke `test` yang tepat. Master Data baru wajib dijadikan `sub` agar urutan template terjaga.

## Grafik "Tren hasil eksekusi" (aturan label)

`trendChart()` di `gen.js` menggambar SVG batang bertumpuk Pass/Fail/Block per tanggal. Riwayat run terus bertambah (38 tanggal per 2026-12-10), dan sebelumnya teks grafik menumpuk sehingga tidak terbaca. Supaya itu tidak terulang, aturan berikut wajib dijaga saat mengubah grafik:

- **Lebar kolom ada batas bawah, bukan ikut menyusut.** Lebar `W = max(1100, margin + n × 22 px)`. SVG diberi `min-width: Wpx` (inline) dan `width: 100%`, sehingga teks tetap ±12 px. Kalau panel lebih sempit, `.trend-wrap` menggulir, dan skrip halaman membuka gulirannya di tanggal terbaru (tepi kanan).
- **Sumbu y memakai ±5 tick "bagus".** `niceStep(max/5)` membulatkan langkah ke 1 / 2 / 2,5 / 5 × 10^k. Jangan pakai langkah tetap 100/200: itu menghasilkan puluhan tick yang saling menimpa.
- **Label tanggal dan angka total hanya pada setiap kolom ke-k.** Kolom dihitung mundur dari tanggal terbaru, jadi tanggal terbaru selalu berlabel. `k = ceil(48 px / lebar kolom)`, cukup supaya label tidak bertabrakan dengan tetangganya. Angka lengkap (tanggal, jumlah spec, Total, Pass/Fail/Block) tetap ada di tooltip `data-tip` setiap kolom.
- Setelah mengubah grafik, cek dengan screenshot desktop 1280 dan ponsel 390. Pastikan label tidak bertumpuk dan, di ponsel, `.trend-wrap.scrollLeft` > 0.

## Cek sinkronisasi (panel "Sinkronisasi data")

Dilaporkan, bukan diperbaiki otomatis:
- General Conclusion report ≠ hitungan status per TC.
- Devlog "Test yang Dibuat" ≠ report.
- Entri terakhir "Riwayat Run" ≠ report.
- Report FINAL tanpa entri Riwayat Run; bug yang spec-nya tidak bisa ditentukan.

Kalau ada selisih: **report yang benar** (kecuali report-nya basi). Tawarkan ke user untuk memperbarui devlog — jangan ubah report atau devlog diam-diam.

## Publish sebagai Artifact

- Fragment ditulis ke `.probe/dashboard-artifact.html` (folder `.probe/` di-gitignore).
- Load skill `artifact-design` sebelum publish pertama. Halaman sudah memenuhi kontrak (title "Monitor Uji <app.nama_pendek>", token warna light/dark, gutter `max(16px, env(...))`, font Google Fonts, tanpa library).
- Publish pertama: `icon: "chart"`, simpan URL ke `scripts/dashboard/artifact-url.txt`. Publish berikutnya: pakai `url` dari file itu (baca dulu Artifact-nya dengan `action: "read"` kalau sesi ini belum pernah publish).
- Tool Artifact butuh login claude.ai. Kalau ditolak karena `ANTHROPIC_AUTH_TOKEN`, sampaikan ke user: unset variabel itu, `/login`, pilih "Claude account with subscription". Jangan cari jalan lain untuk hosting.

## Menambah panel / metrik

- Tambah perhitungan di `collectQaData()` dan ekspor di objek return — slide ikut bisa memakainya.
- Render di `gen.js`. Warna lewat token CSS (`--pass`, `--fail`, `--block`, `--ready`, `--warn`); teks tidak pernah berwarna status, status ditandai chip/dot + label.
- Bandingkan output sebelum/sesudah (`diff` setelah membuang baris "Diperbarui …") untuk memastikan refactor tidak mengubah angka.
- Cek visual sekali: screenshot Playwright desktop 1280 + ponsel 400 dark (`scrollWidth` harus 400). Script contoh: `.probe/dashboard-shot.mjs` (import dari `@playwright/test`).

## Batasan

- Bagian bug & riwayat di devlog ditulis manual; format bebas di luar pola di atas tidak terbaca. Kalau bug/tiket baru tidak muncul, cek format heading-nya dulu sebelum mengubah parser.
- Nomor TC lama yang hilang karena plan di-renumber ditampilkan "(nomor plan lama)".
