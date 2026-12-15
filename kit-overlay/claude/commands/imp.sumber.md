---
description: Analisa & sinkronkan sumber data acuan QA — Sentric Project Control (ekspor .xlsx / MCP live), Excel Project Controller, repo prototipe Sentric UI/UX, dan prototipe ter-deploy — ke dokumen probis (`--doc probis`), dokumen analisa prototipe, state sumber data, lalu WAJIB memperbarui MILESTONE-INDEX.md beserta analisa ketidaksesuaian Sentric ↔ test plan. Hanya baca terhadap sistem eksternal.
argument-hint: [pc|excel|uiux|prototipe|index|all] [file-ekspor.xlsx]
allowed-tools: Read, Write, Edit, Bash, Glob, Grep, Skill, ToolSearch, Agent, mcp__sentric__get_project_summary, mcp__sentric__list_milestones, mcp__sentric__list_project_control, mcp__sentric__list_tikets, mcp__sentric__list_tiket_arsip, mcp__sentric__get_tiket_detail, mcp__sentric__uiux_project_detail, mcp__sentric__uiux_repo_tree, mcp__sentric__uiux_read_file, mcp__sentric__list_project_uiux
---

# /imp.sumber — Analisa Sumber Data Acuan

Tugas: baca sumber data eksternal, deteksi perubahan sejak analisa terakhir, lalu tulis hasilnya ke dokumen referensi. **Tidak** menjalankan test, **tidak** menulis apa pun ke Sentric atau prototipe.

Bahasa komunikasi & dokumen: **Indonesia**. Load skill **`sumber-data-acuan`** dulu, lalu baca `docs/referensi-sumber-data.md` §1–§3 dan `scripts/sumber-data/state.json`.

## Argumen

`$ARGUMENTS`:
- `pc [file.xlsx]` — Sentric Project Control. Dengan file: pakai ekspor itu. Tanpa file: ekspor terbaru di `docs/dokumen/` yang belum dianalisis, atau MCP live bila tidak ada.
- `excel` — Excel Project Controller dari `node scripts/lib/kit-config.js --get sumber.project_controller` (diff sel). Kunci kosong → sub-perintah ini dilewati.
- `uiux` — repo prototipe Sentric UI/UX (devlog, business-rules, `STORE_VERSION`, openapi).
- `prototipe` — prototipe ter-deploy (cek HTTP; eksplorasi terarah hanya bila `uiux` menunjukkan perubahan layar).
- `index` — hanya MILESTONE-INDEX + kecocokan Sentric ↔ test plan (skill §3.5): milestone & tiket live, ekspor PC terbaru yang belum diimpor, test baru, `gen.js`. Pakai ini bila sumber lain tidak berubah tetapi test plan / tiket bertambah.
- `all` atau kosong — berurutan: `pc` → `excel` → `uiux` → `prototipe` → `index`.

**Setiap** mode selain `index` yang menemukan perubahan (PC baru/berubah, milestone, AC, aturan prototipe yang memengaruhi test) **wajib** ditutup dengan langkah `index` — jangan berhenti di "tawarkan impor".

## Langkah

1. **Persiapan**
   - `node scripts/sumber-data/ref-ids.js` → catat ID berikutnya (BRP, VRP, STP, AMB, skenario per modul).
   - Baca `state.json`: ekspor/devlog/§ terakhir yang sudah dianalisis.
   - Backup dokumen yang akan diubah ke `d:\tmp\sumber-<YYYYMMDD>\` sebelum menulis.

2. **Per sumber** — ikuti skill `sumber-data-acuan` §3.1–§3.4:
   - `pc`: `pc-diff.js` (ekspor ↔ ekspor, atau ekspor ↔ tool-result MCP). Tulis §23.n + baris ringkas §13–§15 + header referensi-probis.
   - `excel`: `xlsx-cell-diff.js`. 0 sel berubah → cukup state. Berubah → §19.8 + §19.n.
   - `uiux`: MCP `uiux_repo_tree`/`uiux_read_file`. Delta besar (banyak devlog/§ baru) boleh didelegasikan ke subagen `general-purpose` dengan instruksi hanya baca dan output ke `d:\tmp\…\delta.md`, lalu disisipkan setelah ditinjau.
   - `prototipe`: `curl` status; eksplorasi Playwright hanya baca bila perlu.

3. **Sinkron lintas dokumen**
   - Aturan lama yang tergantikan → catatan 🔄/⚠️ (jangan dihapus).
   - Dampak ke test plan disebut per nomor `NNNN`; **jangan** mengubah `results/tests/*/test-report.md` di command ini.
   - Tiket utama test berubah (AC/Flow/Constraint) → perbarui salinan `node scripts/sentric/tiket-salin.js <KODE…> --perbarui` (sesi web tester), lalu `node scripts/test-report/replan-dampak.js --all` dan tawarkan **`/imp.replan <NNNN>`** per test terdampak (revisi bertahap). `/imp.plan` ulang hanya untuk perubahan besar dokumen acuan (probis/prototipe) — `/imp.replan` tahap 1 baru mendukung sumber tiket.

4. **MILESTONE-INDEX & kecocokan Sentric ↔ test plan (wajib)** — ikuti skill `sumber-data-acuan` §3.5:
   1. Backup `scripts/milestone-index/data/` ke `d:\tmp\sumber-<YYYYMMDD>\milestone-index-data\`.
   2. Milestone: MCP `list_milestones` → file JSON → `import-sentric.js --milestones`. Milestone berganti nama ikut otomatis (pemetaan memakai id PC).
   3. Project Control: ekspor `.xlsx` terbaru yang belum diimpor (`state.json › s1_project_control.milestone_index_imported_export`) → `pc-xlsx.js` → `import-sentric.js --pc`. Tanpa ekspor baru: MCP + `--allow-truncated --merge`.
   4. Tiket test: kumpulkan kode tiket utama semua test → pindai `get_tiket_detail` (≥ 30 tiket → subagen `general-purpose`, hanya baca, **satu** file output JSON) → `--tikets … --arsip … --merge` dan `--subtasks` (berisi **semua** tiket test — `--subtasks` menimpa).
   5. Test baru: `gen.js --check` → petakan di `test-pc-map.json` **hanya bila jelas** (test-report menyebut `SPC#n`/item PC yang sama role + sub fitur, atau `ms:<milestone>` untuk milestone tanpa item PC). Ragu → biarkan, laporkan sebagai `TEST_TANPA_PEMETAAN`.
   6. `gen.js --check --mismatch-json d:\tmp\sumber-<YYYYMMDD>\mismatch.json` → `gen.js`. Berhenti "diubah di luar gen.js" → bandingkan dengan backup/`git diff`, baru `--force` bila tidak ada perubahan manual yang perlu dipertahankan.
   7. Analisa ketidaksesuaian dari `mismatch.json` (kategori di skill §3.5 tabel K): ringkas per kategori, sebut nomor test, dan kaitkan dengan temuan sumber pada langkah 2 (mis. AC berubah di §23.n → `AC_BERUBAH` test 0xxx).

5. **Tutup**
   - Perbarui `scripts/sumber-data/state.json` (termasuk `s1_project_control.milestone_index_imported_export` dan `milestone_index_checked`).
   - Validasi: anchor bagian baru ada (`grep -n "^### 23\.n"`), ID baru unik (`ref-ids.js`), akhir baris file tidak berubah (CRLF tetap CRLF).

6. **Lapor**
   ```
   ✅ Sumber data diperbarui (<tanggal>)
      S1 Project Control: <ekspor/MCP> · item a → b · FE+BE x → y · progress p % · §23.n
      S1' Excel: <n sel berubah | tidak berubah>
      S2 UI/UX: devlog terakhir <file> · business-rules s.d. §n · STORE_VERSION v · <bagian>
      S3 Prototipe: HTTP <kode> · <dieksplorasi | tidak>
      ID baru: BRP-… · VRP-… · STP-… · AMB-… · skenario …
      MILESTONE-INDEX: <n> test · <tc> TC · PC tercover a/b · milestone baru/ganti nama … · test baru dipetakan …
      Kecocokan Sentric ↔ test plan: <n> perlu tindakan
         ⚠️ TIKET_ARSIP n · ARSIP_TIKET_AKTIF n · TIKET_HILANG n · AC_BERUBAH n · PC_DIHAPUS n · TEST_TANPA_PEMETAAN n
         🟡 NOMOR_PC_USANG n · SUBTASK_BELUM_DIRUJUK n · SUBTASK_JUDUL_BERUBAH n · TIKET_BELUM_DIPINDAI n
         ℹ️ SIAP_EKSEKUSI n · TEST_DIARSIP n
         → 3–5 temuan terpenting + nomor test
      Dokumen: <daftar file berubah>
      Tindak lanjut: <ekspor ulang / re-plan test 0xxx / pemetaan manual / /imp.implement 0xxx …>
   ```

## Aturan
- Hanya baca terhadap Sentric dan prototipe. Tool tulis Sentric dilarang di command ini (pakai `/imp.sentric` untuk AC/flag QA).
- `MILESTONE-INDEX.md` hanya diubah lewat `scripts/milestone-index/gen.js`; data hanya lewat `import-sentric.js` / `pc-xlsx.js` (jangan edit `data/` manual kecuali `test-pc-map.json`).
- Ketidaksesuaian hanya **dilaporkan**: test-report, banner, dan tiket tidak diubah di command ini.
- Subagen pemindai tiket: hanya `get_tiket_detail`, tanpa folder/skrip bantu, tulis satu file JSON.
- Angka hanya dari output skrip/MCP.
- Jangan commit; sebutkan file yang berubah.
- Kalau sumber tidak bisa diakses (MCP gagal, host internal tidak terjangkau), laporkan apa adanya dan lanjutkan sumber lain.
