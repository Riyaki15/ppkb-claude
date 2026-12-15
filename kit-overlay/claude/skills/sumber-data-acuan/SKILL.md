---
name: sumber-data-acuan
description: Knowledge base membaca & menganalisa sumber data acuan QA — Sentric Project Control (ekspor .xlsx + MCP live), Excel Project Controller, repo prototipe Sentric UI/UX (business-rules, devlog, kontrak), dan prototipe ter-deploy — lalu menurunkannya ke dokumen probis (`--doc probis`), dokumen analisa prototipe, dan MILESTONE-INDEX beserta analisa ketidaksesuaian Sentric ↔ test plan. Pakai saat menjalankan /imp.sumber atau saat user meminta "update analisa Project Control / prototipe / UI/UX", "update MILESTONE-INDEX", atau "cek test plan yang tidak cocok dengan Sentric".
---


# Sumber Data Acuan QA

> **Project lain:** nomor section (§19.8, §23.n, dst.) dan ID (UDF-, BRP-) di skill ini mengikuti dokumen acuan project asal (TKA Online). Path dokumen dibaca dari `qa-kit.config.json` (`dokumen_acuan` peran `probis`/`prototipe`, `sumber.project_controller`); sesuaikan nomor section dengan struktur dokumen project Anda.

Peta lengkap kebutuhan QA per sumber ada di `docs/referensi-sumber-data.md` — baca dulu §1–§3 di sana. Halaman ini berisi **cara kerja**: alat, urutan, format tulisan, dan jebakan yang sudah terbukti.

## 1. Sumber & kode

| Kode | Sumber | Cara baca | Dokumen tujuan |
|---|---|---|---|
| S1 | Sentric Project Control `sentric.project_id` (`qa-kit.config.json`) | Ekspor web `docs/dokumen/project-control_*.xlsx` (lengkap) · MCP `list_project_control` (limit 200, tetap maks 100), `list_milestones`, `get_project_summary` | dokumen probis (`kit-config.js --doc probis`) §23.n · `scripts/milestone-index/data/` |
| S1' | Excel Project Controller (`qa-kit.config.json` → `sumber.project_controller`) | Diff sel (file tracked di git) | referensi-probis §19.8 + §19.n, §6.3 |
| S2 | Repo prototipe Sentric UI/UX `sentric.uiux_project_id` | MCP `uiux_repo_tree`, `uiux_read_file` | analisa prototipe (`kit-config.js --doc prototipe`) (§2, §11, §13+) |
| S3 | Prototipe ter-deploy `sentric.uiux_url` | `curl` (status) · Playwright hanya baca dengan akun demo (prototipe doc §12.1) | prototipe doc §12 |

ID & URL di tabel dibaca dari `qa-kit.config.json` (`node scripts/lib/kit-config.js --get sentric`); dokumen tujuan = dokumen acuan per peran (`--doc prototipe`, `--doc probis`). Untuk TKA Online: project `32bb81d4-…`, UI/UX `80f29af5-…`.

Status terakhir dibaca: `scripts/sumber-data/state.json`. **Selalu baca dulu** untuk tahu ekspor/devlog mana yang sudah dianalisis.

## 2. Alat

| Perintah | Fungsi |
|---|---|
| `node scripts/sumber-data/ref-ids.js [file] [--prefix P-HPK]` | ID terakhir per prefix (BRP, VRP, STP, AMB, P-xxx-P/N/E, …) + ID yang didefinisikan >1 kali. **Wajib** sebelum menulis ID baru — sesi lain sering menambah |
| `node scripts/sumber-data/pc-diff.js --old <xlsx\|json> --new <xlsx\|json> [--json out]` | Diff Project Control per UUID: item baru/dihapus/berubah (field + fase `fe+`/`be-`), nomor bergeser, FE+BE/QA/AC, per milestone. `--new` boleh file tool-result MCP (otomatis ditandai terpotong) |
| `node scripts/sumber-data/xlsx-cell-diff.js --git HEAD --new <xlsx>` / `--old <xlsx> --new <xlsx> [--sheet <nama>]` | Diff sel + merge semua sheet |
| `node scripts/milestone-index/pc-xlsx.js <ekspor.xlsx> <out.json>` | Ekspor web Project Control → JSON untuk `import-sentric.js --pc` (lengkap, tanpa batas 100) |
| `node scripts/milestone-index/import-sentric.js --pc/--milestones/--tikets/--arsip/--subtasks …` | Perbarui snapshot `scripts/milestone-index/data/` (backup dulu). Lihat §3.5 |
| `node scripts/milestone-index/gen.js --check [--mismatch-json <file>]` lalu `gen.js` | Cek pemetaan + hitung ketidaksesuaian (baris `mismatch=…`), lalu tulis MILESTONE-INDEX. **Jangan** edit `MILESTONE-INDEX.md` langsung |
| `node scripts/milestone-index/pc-ac.js <kode-test>` | AC item PC untuk satu test |

Hasil MCP yang terlalu besar disimpan harness sebagai file `…/tool-results/<id>.json` — pakai path itu sebagai `--new`.

## 3. Prosedur

### 3.1 S1 — Project Control
1. Cari ekspor terbaru: `ls docs/dokumen/project-control_*.xlsx`. Bandingkan dengan `state.json › s1_project_control.last_export`.
2. Ekspor baru ada → `pc-diff.js --old <last_export> --new <ekspor baru>`. Tidak ada → MCP (`get_project_summary`, `list_milestones`, `list_project_control` limit 200) → `pc-diff.js --old <last_export> --new <tool-result.json>`. Sebutkan ke user bahwa item #101+ tidak terbaca dan minta ekspor web bila perubahan besar.
3. Tulis subbagian **§23.n** baru di referensi-probis, sebelum `---\n\n## 24.`:
   - `> **Sumber:**` (file + jam simpan WIB, pembanding, snapshot JSON) dan `> **Rujukan nomor:** SPC#n@dd-mm`
   - `#### 23.n.1 Ringkasan perubahan` (tabel Aspek | lama | baru | keterangan: jumlah item, baru, dihapus, berubah, nomor bergeser + padanan, FE+BE, QA/Staging/PROD, AC, milestone)
   - Item baru / dihapus / berubah (tabel, AC disalin **setia**)
   - Bandingkan dengan dokumen & test plan (status ✅/🟡/⚠️/❓)
   - Aturan baru BRP/VRP/STP · status AMB lama · AMB baru · skenario `P-<MOD>-P/N/E` · Dampak ke pengujian (nomor test `NNNN`)
4. Tambahkan baris ringkas di katalog: §13 (`| BRP-a s.d. BRP-b | … **Rincian di §23.n.x** |`, VRP `*(ringkas)*`), §14 (`STP-n *(ringkas)*`), §15 (AMB satu baris per ID). Perbarui header: baris "Sumber tambahan Project Control" + log **Diperbarui**.
5. Lanjut ke **§3.5** (wajib): impor ekspor/MCP yang sama ke MILESTONE-INDEX dan jalankan analisa kecocokan. Item baru yang perlu dipetakan ke test → `test-pc-map.json` **hanya** bila test-nya jelas; jangan menimpa pemetaan sesi lain.

### 3.2 S1' — Excel Project Controller
1. `xlsx-cell-diff.js --git HEAD --new "$(node scripts/lib/kit-config.js --get sumber.project_controller)"` (atau `--old` salinan lama bila versi analisa terakhir belum di-commit — cek `state.json`).
2. 0 sel berubah → catat "dicek ulang, tidak berubah" (state.json saja). Berubah → baris baru di tabel riwayat **§19.8** + subbagian **§19.n** (per sheet; log UDF diberi ID `UDF-ddmm-nn`, kolom Status ✅/🟡/🆕/⚠️ terhadap isi dokumen).
3. Kode sheet **tetap** (PC-S1…S10); sheet baru diberi kode berikutnya.

### 3.3 S2 — Repo prototipe
1. `uiux_repo_tree docs/devlogs` → devlog setelah `state.json › s2_uiux_repo.last_devlog`, **plus** devlog tanggal itu sendiri (isinya bisa bertambah di hari yang sama).
2. Business-rules: `uiux_read_file docs/shared/business-rules.md` **terpotong di AK-22 (§2)**. Ambil isi lengkap lewat GET situs ter-deploy: `curl -s "$(node scripts/lib/kit-config.js --get sentric.uiux_url)/docs/shared/business-rules.md"` (±2.400 baris; cara yang sama untuk `CLAUDE.md`, `docs/shared/openapi.yaml`, `js/contracts/*.js`). Baca § setelah `business_rules_last_section`. Catat bahwa salinan ter-deploy dianggap sama dengan repo (bandingkan satu berkas kecil, mis. `js/mocks/store.js`, lewat MCP dan GET).
3. `STORE_VERSION` (`uiux_repo_tree js/mocks` → cari di store/handlers), status `openapi.yaml`.
4. Tulis subbagian baru di prototipe doc (bagian bernomor berikutnya) + baris **§11 Riwayat Pembaruan** + baris header "Diperbarui/Devlog prototipe terakhir". Rujuk aturan sebagai `UIUX §n <ID>`.
5. Silangkan dengan referensi-probis (§28 review, BRP terkait): butir yang sudah diimplementasi prototipe ditandai di dokumen prototipe, **bukan** mengubah expected result test (prototipe ≠ staging).

### 3.4 S3 — Prototipe ter-deploy
1. `curl -s -o /dev/null -w "%{http_code}" "$(node scripts/lib/kit-config.js --get sentric.uiux_url)/akun-login.html"`.
2. Eksplorasi hanya bila S2 menunjukkan perubahan layar penting. Playwright Chromium, login akun demo, buka menu/form; **jangan** klik Simpan/Submit/Verifikasi/TTE/Terbitkan. Screenshot & catatan di `d:\tmp\proto-crawl\…` (di luar repo) kecuali user minta dilampirkan.

### 3.5 MILESTONE-INDEX & kecocokan Sentric ↔ test plan (wajib setelah setiap update)

Dijalankan sebagai penutup S1/S1'/S2/S3 yang menemukan perubahan, atau sendiri lewat `/imp.sumber index` (test plan/tiket bertambah tanpa perubahan sumber). Semua angka dari output skrip.

1. **Backup** `scripts/milestone-index/data/` → `d:\tmp\sumber-<YYYYMMDD>\milestone-index-data\`.
2. **Milestone** — MCP `list_milestones` (project dari `qa-kit.config.json`) → simpan `{"result":[{nama, tanggal_mulai, tanggal_selesai, progress_control}…]}` → `import-sentric.js --milestones <file>`. Output `baru:` berisi nama baru **dan** nama yang berganti (lihat jebakan).
3. **Project Control** — ekspor `.xlsx` terbaru yang belum diimpor (`state.json › s1_project_control.milestone_index_imported_export`): `pc-xlsx.js <xlsx> <out.json>` → `import-sentric.js --pc <out.json>`. Tidak ada ekspor baru → MCP `list_project_control` + `--allow-truncated --merge`, beri label "100 dari N".
   Catat dari output: item baru, **hilang** (cek apakah dipakai test → `PC_DIHAPUS`), nomor bergeser, `~ AC berubah`.
4. **Tiket test** — kode tiket utama = link pertama "Tiket / Reference" tiap test-report. Pindai `get_tiket_detail` untuk **semua** kode (≥ 30 → subagen `general-purpose`, hanya baca, tulis satu JSON `{kode:{found,status,archived,archived_reason,archived_note,parent,sub_tiket,sub_tiket_count}}`, verifikasi jumlah kunci). Ubah ke `{"items":[{kode_tiket,status}]}` (aktif) + `{"items":[{kode_tiket,status_beku,archived_reason,archived_note}]}` (arsip) → `import-sentric.js --tikets <aktif> --arsip <arsip> --merge`, lalu `--subtasks <hasil pindai>`.
5. **Pemetaan test baru** — `gen.js --check`. Untuk `unmapped`: id PC bila test-report menyebut `SPC#n` dan role + sub fitur cocok satu item; array id bila satu test mencakup beberapa item; `ms:<milestone>` bila milestone belum punya item PC yang cocok. Ragu → jangan dipetakan.
6. **Generate** — `gen.js --check --mismatch-json d:\tmp\sumber-<YYYYMMDD>\mismatch.json`, lalu `gen.js`.
7. **Analisa** — baca `mismatch.json`, kelompokkan per kategori (tabel K), sebut nomor test, dan hubungkan dengan perubahan sumber (S1 §23.n, AMB, UIUX §n). Tidak mengubah test-report; usulkan tindakan.
8. **State** — `state.json › s1_project_control`: `milestone_index_imported_export` (file + jumlah item), `milestone_index_checked` (tanggal), `mismatch` (ringkasan baris `mismatch=…`).

**Tabel K — kategori ketidaksesuaian** (`gen.js`, bagian "Kecocokan Sentric ↔ Test Plan" di MILESTONE-INDEX)

| Kode | Tingkat | Deteksi | Tindak lanjut yang diusulkan |
|---|---|---|---|
| `PC_DIHAPUS` | ⚠️ | id di `test-pc-map.json` tidak ada di snapshot PC | Petakan ulang; tanya BA bila fitur dihapus/digabung |
| `TIKET_ARSIP` | ⚠️ | tiket utama test berstatus arsip (dibatalkan/duplikat/blocker/hold) dan test plan **belum** ditandai arsip | Pertahankan / ganti tiket acuan / tandai arsip (konvensi di bawah) — keputusan user |
| `ARSIP_TIKET_AKTIF` | ⚠️ | folder test berakhiran `-arsip` tetapi tiket acuannya tidak lagi arsip | Tinjau ulang test plan; cabut tanda arsip bila tiket dipakai lagi |
| `TIKET_HILANG` | ⚠️ | tiket sudah dipindai tetapi `found=false`, folder belum `-arsip` | Perbaiki "Tiket / Reference", atau tandai arsip bila test digantikan test lain |
| `AC_BERUBAH` | ⚠️ | `ac_changed` item PC > tanggal terbaru di banner test-report | `pc-ac.js <kode>` → `/imp.plan` ulang bila Expected terdampak |
| `TEST_TANPA_PEMETAAN` | ⚠️ | test tidak ada di `test-pc-map.json` | Langkah 5 |
| `NOMOR_PC_USANG` | 🟡 | test-report menyebut `SPC#n`/`PC #n` **tanpa** `@dd-mm` dan tak satu pun sama dengan nomor item terpetakan kini | Ganti jadi `SPC#<kini>@dd-mm` saat re-plan berikutnya |
| `SUBTASK_BELUM_DIRUJUK` | 🟡 | sub-task tiket test tidak di-link test-report mana pun | Tambah ke matriks sub-tiket test parent |
| `SUBTASK_JUDUL_BERUBAH` | 🟡 | judul sub-task berbeda dari pindaian sebelumnya | Cek pemetaan TC sub-task itu |
| `TIKET_BELUM_DIPINDAI` | 🟡 | tiket test belum ada di snapshot | Langkah 4 |
| `SIAP_EKSEKUSI` | ℹ️ | tiket `done`/`in_review`, test masih DRAFT (test arsip dikecualikan) | Kandidat `/imp.implement` (cek akun & data uji) |
| `TEST_DIARSIP` | ℹ️ | folder `-arsip` dan tiketnya memang arsip, atau tiketnya sudah tidak ditemukan (test digantikan) | Tidak dieksekusi; pantau |

Item PC tanpa test (per milestone) tetap di bagian Catatan index — sebutkan di laporan bila bertambah.

**Konvensi test plan arsip** (disetujui user 2026-11-05; berlaku untuk tiket acuan berstatus arsip apa pun alasannya). Penandaan **hanya atas permintaan user** — `/imp.sumber` cukup melaporkan `TIKET_ARSIP`.
1. Folder diganti nama dengan `git mv` menjadi `<kode>-<slug>-test-arsip` (kode 4 digit tetap → `/imp.*`, `gen.js`, dashboard tetap mengenali).
2. `## TITLE NAME` diberi akhiran ` — 🗄️ ARSIP`; di bawah baris banner status (banner DRAFT/FINAL **tidak** diubah) disisipkan `> 🗄️ **ARSIP (yyyy-mm-dd)** — tiket acuan [#KODE] diarsipkan … alasan … catatan … status saat dibekukan …`.
3. Rujukan nama folder lama di dokumen lain diganti (hanya kemunculan yang belum diikuti `-arsip`); file hasil generate (`MILESTONE-INDEX.md`, `results/dashboard/index.html`) **tidak** di-patch — generate ulang.
4. Validasi `.claude/scripts/validate-report.js`, `## TITLE NAME` tetap satu, lalu `gen.js` + `scripts/dashboard/gen.js`.
5. Tiket diaktifkan lagi (`ARSIP_TIKET_AKTIF`) → kebalikannya: `git mv` hapus akhiran, cabut catatan & tanda judul, tinjau ulang test plan.

### 3.6 Penutup
- Perbarui `scripts/sumber-data/state.json` (tanggal, ekspor/devlog terakhir, progress, status MILESTONE-INDEX, catatan).
- Laporan ke user: per sumber (dibaca / tidak berubah / tidak tersedia), temuan terpenting, ID baru, ringkasan MILESTONE-INDEX + kecocokan (format laporan di command), dokumen yang diubah, saran tindak lanjut (ekspor ulang, re-plan test, pemetaan manual, `/imp.implement`).

## 4. Konvensi tulisan

- Bahasa Indonesia; kutip AC/teks sumber **setia**; nama orang tanpa kata ganti bergender.
- Rujukan: `SPC#n@dd-mm` (+ UUID bila dipetakan), `PC-Sx!Rnn`, `UDF-ddmm-nn`, `UIUX §n <ID>`, `REV-nn` (review §28).
- Aturan lama yang tergantikan **tidak dihapus**: tambah catatan `🔄 *dd-mm:* digantikan **BRP-x**` atau `⚠️` di baris lamanya.
- ID ringkasan di §13–§15 yang menunjuk satu ID diberi label `*(ringkas)*` agar tidak terbaca sebagai definisi ganda.
- Angka (jumlah item, FE+BE, progress) **hanya** dari output skrip/MCP, jangan dihitung manual.

## 5. Jebakan yang sudah terjadi

| Jebakan | Akibat | Penangkal |
|---|---|---|
| `list_project_control` maks 100 item, `item_pekerjaan` dipotong ±200 karakter tanpa penanda | Item #101+ dikira dihapus; teks dikira berubah | `pc-diff.js` menandai sisi MCP terpotong & melewati `item_pekerjaan` |
| Nomor SPC bergeser saat item disisipkan | Rujukan test salah | Simpan UUID; tabel padanan nomor di §23.n.1 |
| Waktu nama file ekspor = UTC | Tanggal analisa salah | Pakai jam simpan file (WIB) di `> Sumber` |
| Referensi memakai CRLF | Anchor `indexOf('\n---\n…')` gagal | Normalkan `\r\n` → `\n`, tulis kembali CRLF |
| Heredoc Bash + `sed` memakan backslash (`\n`, `\d`) | Skrip/regex rusak | Tulis skrip dengan **Write**/**Edit**, bukan `sed -i` |
| ID bentrok dengan sesi lain | Dua aturan ber-ID sama | `ref-ids.js` tepat sebelum menulis |
| Hitungan manual | Angka salah (pernah: 91 vs 103 item berubah) | Ambil dari output `pc-diff.js` |
| exceljs `cell.text` pada sel merge-slave | Exception | `lib.js › dumpWorkbook` hanya membaca master |
| Store prototipe di `localStorage` | Badge/angka berbeda antar browser | Sebut "data seed" |
| `uiux_read_file` memotong berkas besar (business-rules, CLAUDE.md) | Aturan § baru tidak terlihat | GET dari situs ter-deploy (§3.3 langkah 2) |
| `business-rules.md` memuat blok §1–§33 dua kali dan dua "## 18." | Rujukan § ambigu | Rujuk `UIUX §n <ID aturan>`, bukan nomor § saja |
| Mengklik aksi simpan di prototipe | Store demo berubah untuk pengguna lain di browser itu | Hanya navigasi & baca |
| Milestone berganti nama di Sentric (31-10: RPTKA → PPTKA, HPK → Pengajuan RPTKA) tetapi `milestones.json` lama | 92 test mendadak "unmapped" setelah impor PC | Impor `--milestones` **sebelum** menilai `unmapped`; pemetaan id tidak perlu diubah |
| `--subtasks` menimpa seluruh `subtasks.json` | Sub-task test lain hilang dari index | Pindai **semua** tiket test, atau gabungkan JSON lama + baru sebelum impor |
| `list_tikets` maks 100 item | Status tiket sebagian | Pakai `get_tiket_detail` per tiket test (sekaligus memberi parent/sub-task & arsip) |
| Subagen membuat folder/skrip bantu (pernah: `d:\tmp\msgroup-gen-tmp\`) lalu gagal menghapusnya | Sampah di luar repo | Instruksikan "tanpa folder/skrip bantu, tulis satu file"; jangan menghapus atas permintaan subagen — laporkan ke user |
| `ac_updated` terisi juga saat AC pertama tercatat | Semua test dianggap usang | Kecocokan memakai `ac_changed` (hanya bila isi AC berubah) |
| Tiket test baru dianggap "tidak ditemukan" | Alarm palsu | `TIKET_HILANG` hanya untuk tiket yang sudah dipindai; sisanya `TIKET_BELUM_DIPINDAI` |
| Hook Prettier memformat ulang skrip setelah Edit | Edit berikutnya gagal mencocokkan teks | Baca ulang potongan sebelum Edit lanjutan |

## 6. Batasan

- Semua sumber **hanya baca**. Tool tulis Sentric tidak dipakai di alur ini; untuk AC/flag QA gunakan `/imp.sentric` (skill `sentric-qa-bridge`).
- Analisa kecocokan hanya **melaporkan**; test-report, banner, dan `test-pc-map.json` milik test yang sudah terpetakan tidak diubah tanpa persetujuan user.
- Ekspor web S1 hanya bisa dibuat user. Bila tidak ada, analisa berbasis MCP harus diberi label "100 dari N item terbaca".
- Folder `.claude/` gitignored: skill & command ini **hilang saat `/imp.update`**. Skrip `scripts/sumber-data/` dan `docs/referensi-sumber-data.md` tracked di git.
