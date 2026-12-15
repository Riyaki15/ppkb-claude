# Milestone Index

Generator `results/tests/MILESTONE-INDEX.md`: pengelompokan test di `results/tests/` per milestone Sentric. Project, host Sentric, dan nama project di judul index dibaca dari `qa-kit.config.json` → `sentric` (`node scripts/lib/kit-config.js --get sentric`; TKA Online: **KEMNAKER - TKA Online**, id `32bb81d4-f668-4148-8ddc-4e6333d2dff3`).

**Satu-satunya cara mengubah MILESTONE-INDEX.md adalah lewat script ini.** Jangan edit file index secara manual atau dengan tool Edit. Perubahan seperti itu akan tertimpa, atau membuat `gen.js` berhenti. Kalau butuh kolom atau catatan baru, ubah `gen.js`.

## Isi folder

| File | Isi |
|---|---|
| `gen.js` | Generator index |
| `import-sentric.js` | Refresh snapshot Sentric ke `data/` |
| `pc-xlsx.js` | Ubah ekspor Excel halaman Project Control Sentric (`project-control_YYYYMMDD_HHMMSS.xlsx`) menjadi JSON untuk `import-sentric.js --pc`. Ekspor memuat **semua** item (tanpa batas 100) beserta ID & AC |
| `pc-ac.js` | Tampilkan acceptance criteria item PC untuk satu test (`node scripts/milestone-index/pc-ac.js 0003 [--json]`) — sumber AC cadangan `/imp.plan` Langkah 2b saat AC tiket terpotong |
| `data/milestones.json` | Snapshot `list_milestones` |
| `data/project-control.json` | Snapshot `list_project_control`, diringkas ke id, nomor, milestone, role, modul, fitur, sub_fitur, plus `acceptance_criteria` (kutip & CRLF dinormalisasi), `acceptance_criteria_truncated`, dan `ac_updated` (tanggal AC terakhir berubah). Output tanpa kolom AC tidak menghapus AC yang sudah tersimpan |
| `data/tickets.json` | Status tiket Sentric (`list_tikets` + `list_tiket_arsip`) untuk kolom Status Sentric |
| `data/subtasks.json` | Parent/sub-task tiap tiket test (hasil pindai `get_tiket_detail`) untuk kolom Sub-task |
| `data/test-pc-map.json` | Peta kode test → **id** item Project Control (`"ms:<nama>"` untuk milestone tanpa item PC, contohnya Master Data). Satu test yang mencakup beberapa item PC memakai array `["<id>", "<id>"]` (contoh: 0139 → #56 Barcode Surat + #57 Halaman Hasil Scan Barcode); milestone mengikuti item pertama |
| `data/.last-output.sha256` | Hash output terakhir, dipakai untuk mendeteksi edit di luar script |

Peta memakai **id** item PC, bukan nomornya. Sentric bisa menomori ulang item (contoh: 2026-10-20, item #58–#77 bergeser menjadi #66–#93), sedangkan id-nya tetap.

## Update setelah ada test baru

1. Cek test yang belum terpetakan:
   ```
   node scripts/milestone-index/gen.js --check
   ```
2. Refresh data Sentric. Panggil MCP `list_milestones` dan `list_project_control` (`limit: 200`). Simpan hasilnya ke file JSON, karena output PC biasanya sudah otomatis tersimpan sebagai tool-result. Lalu jalankan:
   ```
   node scripts/milestone-index/import-sentric.js --pc <file-pc.json> --milestones <file-milestones.json>
   ```
   **Sumber PC yang disarankan: ekspor Excel** dari halaman web Project Control Sentric (tombol ekspor, file `project-control_YYYYMMDD_HHMMSS.xlsx`, simpan di `docs/dokumen/`). Ekspor tidak dipotong dan memuat kolom ID & Acceptance Criteria:
   ```
   node scripts/milestone-index/pc-xlsx.js docs/dokumen/project-control_<tanggal>.xlsx <out.json>
   node scripts/milestone-index/import-sentric.js --pc <out.json>
   ```
   Ekspor tidak memuat `milestone_id`; nilainya diambil dari snapshot lama (per id, lalu per nama milestone).

   Bila memakai MCP: `list_project_control` dibatasi server **100 item**. Bila output terpotong, tambahkan `--allow-truncated`. Kalau script berhenti karena ada item lama yang tidak terbaca (tidak bisa dibedakan antara dihapus dan terpotong), tambahkan juga `--merge`: item lama itu dipertahankan dengan nomor lamanya, item baru ditambahkan, dan nomor item yang terbaca diperbarui. Index akan mencatat berapa item yang dipertahankan.

   Untuk kolom **Status Sentric**, ambil juga status tiket: `list_tikets` (`project_id`, `limit: 100`, **per status**: backlog, todo, in_progress, in_review, done, karena satu panggilan maksimal 100 item) dan `list_tiket_arsip`. Pastikan jumlah semua bagian sama dengan `total` di output tanpa filter. `data/tickets.json` diganti seluruhnya, jadi sertakan semua file sekaligus:
   ```
   node scripts/milestone-index/import-sentric.js --tikets <backlog.json> --tikets <todo.json> ... --arsip <arsip.json>
   ```
   Tiket yang tidak ada di data akan tampil "⚠️ tidak ditemukan". Kalau hanya menambah status tiket test baru (mis. `list_tikets` dengan filter `milestone_id`), tambahkan `--merge` agar status lama tidak terhapus.

   **Batas 100 item:** `list_project_control` dipotong server di 100 item tanpa paginasi. Kalau output-nya `truncated: true`, jalankan `--pc <file> --allow-truncated`. Import tetap ditolak bila ada item lama yang tidak ikut. Jumlah item yang terlewat dicatat di `data/sentric-meta.json` dan tampil sebagai ⚠️ di Catatan index.

   Untuk kolom **Sub-task**, `list_tikets` tidak memuat relasi parent, jadi panggil `get_tiket_detail` untuk tiap tiket test (paling tidak untuk test baru). Simpan `{ "<kode>": { parent, sub_tiket } }` ke file JSON, lalu jalankan:
   ```
   node scripts/milestone-index/import-sentric.js --subtasks <file.json>
   ```
   Sub-task yang belum di-link di test-report parent-nya otomatis muncul di Catatan. Tiket test yang belum dipindai juga dicatat.
3. Tambahkan test baru ke `data/test-pc-map.json` (`"0109": "<id item PC>"`, atau array id bila test mencakup beberapa item PC). Cocokkan role dan sub fitur test-report dengan item di `data/project-control.json`. `gen.js --check` melaporkan id yang tidak ada di snapshot PC.
4. Generate:
   ```
   node scripts/milestone-index/gen.js
   ```

## Kecocokan Sentric ↔ test plan

`gen.js` menulis bagian **Kecocokan Sentric ↔ Test Plan** di index dan mencetak baris `mismatch=<n> KODE=n …` pada `--check`. Tambahkan `--mismatch-json <file>` untuk daftar lengkap dalam JSON (dipakai `/imp.sumber`). Kategori:

| Kode | Deteksi |
|---|---|
| `PC_DIHAPUS` | id di `test-pc-map.json` tidak ada di snapshot PC |
| `TIKET_ARSIP` | tiket utama test diarsipkan di Sentric, test plan belum ditandai arsip |
| `ARSIP_TIKET_AKTIF` | folder test berakhiran `-arsip` tetapi tiketnya tidak lagi arsip |
| `TEST_DIARSIP` (info) | folder `<kode>-<slug>-test-arsip` dan tiketnya memang arsip **atau** sudah dipindai tetapi tidak ditemukan (mis. test digantikan test lain) — konvensi di skill `sumber-data-acuan` §3.5 |
| `TIKET_HILANG` | tiket sudah dipindai tetapi tidak ditemukan, dan folder test belum berakhiran `-arsip` |
| `TIKET_BELUM_DIPINDAI` | tiket belum ada di `tickets.json`/`subtasks.json` |
| `AC_BERUBAH` | `ac_changed` item PC lebih baru dari tanggal terbaru di banner test-report |
| `TEST_TANPA_PEMETAAN` | test belum ada di `test-pc-map.json` |
| `NOMOR_PC_USANG` | test-report menyebut `SPC#n`/`PC #n` tanpa `@dd-mm` dan tak satu pun cocok dengan nomor item terpetakan kini |
| `SUBTASK_BELUM_DIRUJUK` / `SUBTASK_JUDUL_BERUBAH` | sama dengan bagian Parent Task & Sub-task |
| `SIAP_EKSEKUSI` (info) | tiket `done`/`in_review` tetapi test masih DRAFT |

`ac_changed` hanya terisi oleh `--pc` ketika isi AC yang sudah tersimpan berubah (berbeda dari `ac_updated`, yang juga terisi saat AC pertama tercatat). Prosedur lengkap pembaruan ada di skill `sumber-data-acuan` §3.5 (`/imp.sumber index`).

## Kalau gen.js berhenti ("BERHENTI: ... diubah di luar gen.js")

Artinya index diedit manual atau oleh sesi lain sejak generate terakhir. Bandingkan isinya, misalnya dengan `git diff results/tests/MILESTONE-INDEX.md`. Pindahkan perubahan yang perlu dipertahankan ke `data/` atau `gen.js`, lalu jalankan `gen.js --force`.

## Acceptance criteria item PC

Setiap `--pc` import ikut menyimpan AC item. Ringkasan import menampilkan `AC: terisi n · terpotong n · berubah sejak import lalu n`, dan setiap item yang AC-nya berubah ditandai `~`. DRAFT test yang memetakan item itu perlu dicek ulang.

`pc-ac.js <kode-test>` membaca `test-pc-map.json` (id, array id, atau `ms:<milestone>`) lalu menampilkan AC item terkait. Exit code: `0` ada AC · `3` item terpetakan tapi AC kosong atau belum tersimpan · `4` test tidak terpetakan ke item PC · `1` argumen salah.

AC item PC mencakup satu **baris pekerjaan**, sehingga bisa lebih luas dari satu tiket. `/imp.plan` menurunkannya ke tiket, tidak menyalinnya bulat. Item dengan `acceptance_criteria_truncated: true` tidak dipakai potongannya. Item di luar 100 item pertama (batas server) tidak mendapat AC sampai bisa terbaca.
