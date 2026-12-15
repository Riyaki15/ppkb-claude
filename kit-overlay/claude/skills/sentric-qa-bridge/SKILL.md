---
name: sentric-qa-bridge
description: Knowledge base jembatan QA ↔ Sentric (MCP server `sentric`). Batas kewenangan QA di Project Control, format acceptance criteria canonical, aturan centang fase qa/staging/prod, dan jebakan struktural API-nya. Load saat menjalankan /imp.sentric (semua mode, termasuk sub-perintah link/ac/flag).
---

# Sentric QA Bridge

Knowledge base untuk command `/imp.sentric` (semua mode). Isinya **fakta struktural** tentang MCP server `sentric` — bukan tebakan dari dokumentasi.

Sumber verifikasi: kode server di `app/mcp_gateway/` (registrasi tool + tiga gerbang izin) dan `app/project/services/ai_tools*.py` / `ai_write*.py` (bentuk data & aturan tulis), disilangkan dengan data produksi. Kalau kit ini dan server berbeda pendapat, **server yang benar** — bukan halaman ini.

## 1. Batas kewenangan QA

Sentric punya rantai artefak `Charter → Milestone → Bispro → ERD / Project Control / SRS → Tiket`. QA **tidak** bermain di seluruh rantai itu. Kit ini hanya boleh menyentuh **empat kolom**:

| Artefak | Kolom | Kenapa QA yang pegang |
|---------|-------|----------------------|
| Project Control | `acceptance_criteria` | AC disusun QA — itu definisi resminya di Sentric |
| Project Control | `qa` | Centang "sudah diuji", hasil kerja QA |
| Project Control | `staging` | Fakta bahwa build sudah naik & terverifikasi di staging |
| Project Control | `prod` | Fakta bahwa build sudah naik & terverifikasi di production |
| Tiket | `acceptance_criteria` (section) | AC yang **diturunkan** untuk tiket itu — bukan salinan bulat-bulat baris PC-nya (lihat section 5) |

**Semua kolom lain haram** dari kit ini. Kalau user minta yang di luar daftar ini (ubah `item_pekerjaan`, `role`, `milestone_id`, `tiket`, bikin baris baru, edit SRS/ERD/bispro) — tolak dan arahkan ke `/imp.ba` atau ke web Sentric. Bukan karena tidak bisa secara teknis, tapi karena itu kewenangan peran lain dan tidak ada jejak revisi untuk memulihkannya.

Pengecualian yang diizinkan: **membuat tiket bug** dari TC yang gagal (lihat section 8).

## 2. Dua belas jebakan struktural (SUDAH DIVERIFIKASI)

Ini yang membedakan implementasi yang benar dari yang merusak data:

**J1 — Tautan tiket ↔ baris Project Control TIDAK BISA DIBACA.**
`list_project_control` tidak mengembalikan kolom `tiket` sama sekali; `get_tiket_detail` tidak menyebut baris Project Control-nya. Tautannya cuma ada satu arah saat menulis (`create/update_project_control_item(tiket=...)`), tidak pernah terbaca balik.
→ Konsekuensi: **dilarang** menebak baris PC dari kode tiket. Pemetaan test ↔ baris harus dipilih manusia dan disimpan lokal.

**J2 — Kolom teks Project Control dipotong di listing, dengan dua aturan yang berbeda.**
`item_pekerjaan` dipangkas **200 karakter, tanpa penanda apa pun** — tidak ada cara tahu isinya terpotong. `acceptance_criteria` dipangkas jauh lebih longgar (**2000 karakter**) dan pemotongannya **diberi tahu** lewat field `acceptance_criteria_truncated: true`. Tidak ada tool detail per-baris.
→ Konsekuensi: AC **tidak boleh** diturunkan dari `item_pekerjaan` — sumbernya `test-report.md` lokal. Dan sebelum membandingkan/menimpa AC, **periksa `acceptance_criteria_truncated` dulu** (lihat J3).

**J3 — Menulis AC = MENIMPA, dan tidak bisa dibatalkan.**
`acceptance_criteria` non-kosong mengganti seluruh isi lama. Nilai kosong **atau whitespace saja** berarti "jangan ubah" — server sengaja menyaringnya supaya `"   "` tidak menghapus AC — jadi field ini juga **tidak bisa dikosongkan** lewat MCP. Tidak ada riwayat versi untuk kolom ini.
→ Konsekuensi: wajib baca nilai existing dulu, tampilkan diff di plan, dan default ke **batal** kalau sudah ada isi.
→ **`acceptance_criteria_truncated: true` mematikan mode `append`**: yang kamu baca cuma 2000 karakter pertama, jadi `<AC lama>\n<AC baru>` akan menyimpan potongan dan membuang sisanya secara permanen. Kalau flag itu menyala, hanya `replace` (dengan peringatan) atau `batal` yang boleh ditawarkan.

**J4 — `wf`/`figma`/`fe`/`be` direkonsiliasi otomatis dari status tiket.**
Untuk baris yang punya tiket tertaut, keempat kolom itu di-set server dari status tiketnya (semua tiket DONE → tercentang). Nilai eksplisit yang kamu kirim memang menang di panggilan itu juga (server menyimpannya setelah rekonsiliasi), tapi akan tertimpa diam-diam pada mutasi berikutnya atas baris itu.
→ Konsekuensi: keempat kolom itu **tidak pernah masuk payload** dari kit ini. Bukan imbauan — hard rule. `qa`/`staging`/`prod` tidak ikut direkonsiliasi, jadi cuma ketiganya yang boleh dikirim.

**J5 — Listing dibatasi 100 baris, default 20.**
`list_project_control(limit=...)` default 20 dan **di-clamp server ke maksimum 100** — mengirim `limit=200` diam-diam jadi 100, bukan error. Tidak ada parameter offset/page. Response menyertakan `total` dan `truncated`.
→ Konsekuensi: selalu panggil dengan `limit: 100`. Kalau `truncated: true` masih muncul, **lapor apa adanya** dan minta user memberi `--item=<item_id>` manual dari web — jangan berpura-pura daftarnya lengkap, dan jangan menaikkan angkanya karena tidak ada efeknya.

**J6 — Baris kembar itu normal.**
Data nyata banyak berisi baris dengan `modul`/`fitur`/`sub_fitur` identik tapi `id` berbeda (mis. dua baris "Master Data / Provinsi / Create" di milestone yang sama).
→ Konsekuensi: picker wajib menampilkan `nomor`, `milestone`, dan cuplikan `item_pekerjaan` supaya manusia bisa membedakan. Skor kemiripan tertinggi **bukan** jawaban.

**J7 — `update_tiket(acceptance_criteria=...)` adalah operasi bedah, `deskripsi` adalah bom.**
Parameter `acceptance_criteria` hanya mengganti section "Acceptance Criteria" di tiket; section lain utuh, dan kalau section-nya belum ada server menambahkannya di akhir deskripsi. Sedangkan `deskripsi` mengganti SELURUH isi — dan nilai yang dikembalikan `get_tiket_detail` sudah dilucuti tag HTML-nya serta dipotong 2000 karakter.
→ Konsekuensi: **jangan pernah** memakai `deskripsi` untuk menambal AC, dan jangan pernah menyalin balik `deskripsi` dari hasil baca.

**J8 — Tiket arsip ditolak.**
`update_tiket` menolak tiket yang sudah diarsipkan. Tiket arsip = dikeluarkan dari pipeline (di-blok/di-hold/dibatalkan/duplikat), bukan tiket selesai. `get_tiket_detail` tetap mengembalikannya (dengan `archived: true`), jadi cek field itu **sebelum** menyusun plan push.
→ Konsekuensi: kalau push AC ditolak karena ini, sampaikan apa adanya; jangan cari jalan memutar.

**J9 — Kolom `role` di Project Control sering salah isi di data nyata.**
Isinya seharusnya role pengguna aplikasi yang sedang dibangun (Admin, Guru, Peserta, ALL), tapi di lapangan banyak terisi jabatan tim (QA, PM, Developer, Tech Lead) — yang menurut server memang salah kolom.
→ Konsekuensi: jangan pakai `role` sebagai sinyal matching, dan jangan "perbaiki" — bukan kewenangan QA.

**J10 — Tool tulis punya EMPAT gerbang, dan tiga di antaranya default MATI.**
Penolakan tulis hampir tidak pernah berarti "server rusak". Urutannya:

| # | Gerbang | Default | Pesan penolakannya kira-kira |
|---|---------|---------|------------------------------|
| 1 | Permission `project.use_ai_write` | **tidak di-seed ke grup mana pun** | "Akun Anda belum diizinkan membiarkan AI MENULIS data… minta admin Sentric menambahkannya lewat Manajemen Role" |
| 2 | Permission halaman per tool (`project.view_projectcontrolitem`, `project.view_tiket`) | ikut role | "Anda tidak punya izin '…' untuk menjalankan tool '…'" |
| 3 | Sakelar per-tool milik user sendiri | **MATI**, termasuk untuk superuser | "Tool '…' sedang dimatikan di setelan Izin Tool MCP Anda… nyalakan dulu di halaman \"Izin Tool MCP Saya\" (`/mcp/izin-tool/`)" |
| 4 | Permission tulis di service (`project.change_projectcontrolitem`, `project.add_tiket`) | ikut role | "…tidak valid" / penolakan izin dari service |

→ Konsekuensi: **relay pesannya apa adanya** dan berhenti. Gerbang 3 adalah keputusan sadar pemilik akun, bukan kegagalan sistem — jangan tawarkan jalan lain, jangan ulangi panggilan dengan parameter divariasikan, jangan simpulkan MCP-nya putus (tool baca tidak terpengaruh gerbang mana pun di atas).

**J11 — `nomor` baris Project Control berubah sendiri.**
Setiap mutasi apa pun di sebuah project memicu `renumber_project`, jadi "#47" hari ini bisa jadi "#48" besok. Kunci yang sah cuma `id` (UUID).
→ Konsekuensi: `item_id` adalah satu-satunya kunci yang disimpan di state. `nomor` boleh ditampilkan ke manusia sebagai pembeda saat memilih, tapi `item_label` di state **bisa basi** — verifikasi ulang lewat `id` sebelum mempercayainya, dan jangan pernah mencari baris berdasarkan `nomor`.

**J12 — Balasan tool tulis memuat baris LENGKAP, tidak terpotong.**
`update_project_control_item` (dan `create_project_control_item`) mengembalikan `acceptance_criteria` dan `item_pekerjaan` **utuh** — beda dari `list_project_control` yang memotong keduanya (J2).
→ Konsekuensi: verifikasi sesudah menulis pakai **balasan tool tulis itu sendiri**, bukan re-read `list_project_control`. AC lebih dari 2000 karakter akan terlihat "tidak cocok" kalau diverifikasi lewat listing, padahal tersimpan benar.

## 3. Peta tool

**Baca — bebas dipakai tanpa minta izin** (semua ada di `permissions.allow` `settings.json`):
`profil_saya`, `list_projects`, `get_project_summary`, `get_stats_overview`, `list_tim`, `list_milestones`, `list_project_control`, `get_charter_summary`, `get_srs_summary`, `get_srs_detail`, `list_bispro_tabs`, `get_bispro_detail`, `get_erd_summary`, `get_erd_detail`, `list_tikets`, `get_tiket_detail`, `list_tiket_notes`, `list_tiket_arsip`, `list_repo_project`.

**Tulis — terkunci di balik plan + persetujuan** (sengaja TIDAK di-allowlist, jadi prompt izin Claude Code jadi gerbang kedua di atas gerbang plan):
`update_project_control_item` (hanya `acceptance_criteria`, `qa`, `staging`, `prod`), `update_tiket` (hanya `acceptance_criteria`, atau `status`), `create_tiket` (hanya tracker `bug`), `create_tiket_note`.

**Ada di server tapi tidak dipakai kit ini sama sekali:**
`create_project_control_item`, `update_srs`, semua tool `erd_*`, semua tool `bispro_*`, semua tool notula, `create/update_jadwal_pengerjaan`, `set_tiket_parent`, `update_tiket_note`.

**Sengaja tidak punya tool di server** — kerjakan di web, jangan cari jalan memutar: Project Charter & **milestone** (padahal `create_tiket` menuntut `milestone_id` yang sudah ada), prototype/desain UI/UX, semua gerbang persetujuan manusia, dan test suite/UAT/BAST/deploy yang memang belum ada modulnya.

Kalau server MCP `sentric` tidak tersambung: **katakan itu dan berhenti**. Jangan berpura-pura punya datanya.

### Prasyarat: MCP dipasang lewat sentric-desktop

Server ini **tidak** dipasang dengan `claude mcp add` manual. Jalurnya satu-satunya:

> sentric-desktop → menu **Claude Code** → section **Akses Data Project** → kartu **Install MCP Sentric** → **Install**

Yang terjadi saat tombol itu ditekan:

1. Aplikasi generate **PAT scope=mcp** — terpisah dari PAT gateway Claude Code, bisa dicabut & diaudit independen.
2. Menulis `mcpServers.sentric` ke **`~/.claude.json`** (`type: "http"`, `url: <apiBase>/api/mcp`, header `Authorization: Bearer pat_…`), chmod 600, merge-aware.
3. Best-effort menyalakan `env.ENABLE_TOOL_SEARCH="true"` di `~/.claude/settings.json`.
4. Melapor ke server untuk monitoring.

Konsekuensi yang harus kamu pahami:

- **Global, bukan per-project.** Entri ada di `~/.claude.json` top-level, jadi tool-nya tersedia dari folder mana pun. Kit ini **tidak boleh** men-ship `.mcp.json` — selain redundan, installer kit me-replace file dan bisa merusak konfigurasi MCP lain milik user.
- **Jangan matikan `ENABLE_TOOL_SEARCH`.** MCP sentric mengekspos puluhan toolset dengan docstring panjang; tanpa tool search, skemanya membanjiri context window sekaligus saat connect.
- **Sesi `claude` yang sedang berjalan tidak ikut ter-update.** Setelah install, sesi harus dijalankan ulang.
- **Config lokal ada ≠ token hidup.** PAT bisa dicabut dari sisi server; gejalanya tool ada tapi ditolak. Kartu di sentric-desktop akan menampilkan **⚠ Perlu install ulang**. Jangan simpulkan "server tidak terpasang" dari error 401.
- **Terpasang ≠ boleh menulis.** Instalasi hanya membuka koneksi; keempat gerbang di J10 berdiri sendiri di atasnya.
- **Uninstall lewat kartu yang sama** (server cabut PAT dulu, baru config lokal dihapus). Jangan menyunting `~/.claude.json` manual — itu meninggalkan PAT aktif yang menganggur sampai 90 hari.

## 4. Format acceptance criteria canonical

`acceptance_criteria` adalah **TEKS BIASA** — bukan markdown, bukan HTML. Ini kebalikan dari `deskripsi` tiket yang HTML, dan itu jebakan klasik kalau kamu baru saja menyusun tiket di percakapan yang sama. Satu kriteria per baris; server yang merangkainya jadi daftar HTML saat masuk tiket.

Format wajib, satu kriteria per baris:

```
[TC01-P] Given user berada di halaman /login, When mengisi email & password terdaftar lalu klik Masuk, Then user diarahkan ke /dashboard dan nama user tampil di header
[TC02-N] Given user berada di halaman /login, When submit dengan field email kosong, Then muncul pesan "Email wajib diisi" dan user tetap di /login
[TC03-E] Given user berada di halaman /login, When mengisi email sepanjang 255 karakter, Then form menolak input dan menampilkan batas maksimal karakter
```

Sumber tiap bagian, diambil dari tabel Test Cases di `results/tests/<test>/test-report.md`:

| Bagian | Kolom sumber |
|--------|--------------|
| `[TCxx-Y]` | Test Case ID |
| `Given ...` | section `## Pre-Condition` + kolom Test Case Description |
| `When ...` | kolom Testing Steps, diringkas jadi satu kalimat |
| `Then ...` | kolom Expected Result, nyaris verbatim |

**Dilarang keras** (aturan server, dilanggar = tersimpan mentah / salah tempat):
- Heading (`#`), bold (`**`), tabel (`|`), atau tag HTML.
- Kolom **Actual Result**, **Status**, dan **Comment**. AC menyatakan *apa yang diuji*, bukan *hasil pengujian*. Status "sudah diuji" adalah kolom `qa` yang dicentang manusia.
- Kata hasil: `Pass`, `Fail`, `Blocked`, `berhasil diuji`, `hasil pengujian`, `✅`, `❌`.

**Dilarang oleh kit ini, bukan oleh server:** bullet `- ` atau penomoran di awal baris. Server justru mentoleransinya (penandanya dilucuti saat dirender), tapi di kit ini tiap baris sudah diawali `[TCxx-Y]` yang menjadi pembatas kriteria — bullet di depannya cuma derau. Jangan sampaikan larangan ini sebagai aturan Sentric.

Validator: `.claude/scripts/validate-ac.js` menolak semua pelanggaran di atas.

## 5. Kapan AC ditulis, dan bagaimana ia turun ke tiket

Alur resmi Sentric (SOP Development), urut dan **tidak boleh dilompati**:

```
item Project Control dibuat
  → prototype/desain UI/UX jadi        (DI WEB — tidak ada tool MCP-nya)
  → AC ditulis di baris Project Control
  → create_tiket(acceptance_criteria=...) — tiket LAHIR sudah membawa AC-nya
  → development
  → testing → centang kolom qa
```

AC disusun **dari prototype**, sesudah ada yang bisa dilihat — kriteria yang ditulis sebelum itu cenderung cuma mengulang `item_pekerjaan` dengan kalimat lain.

Di kit ini, AC paling pas diambil dari `test-report.md` berstatus **DRAFT** (hasil `/imp.plan`) — isinya murni skenario yang akan diuji, persis definisi AC. Report **FINAL** juga boleh dipakai, dengan syarat kolom hasil dibuang.

**AC tiket DITURUNKAN, bukan disalin.** Satu baris Project Control bisa menaungi beberapa tiket, jadi AC di baris PC boleh lebih luas daripada yang berlaku untuk satu tiket:

- Cakupan baris PC pas satu tiket → turunkan apa adanya.
- Baris PC menaungi beberapa tiket → ambil **hanya** kriteria yang benar-benar diuji pada tiket itu. Kalau kriterianya tetap tak terpisahkan, itu tanda tiketnya terlalu besar — sebutkan itu, jangan dipaksakan.
- Tiket tanpa baris PC → susun AC dari isi tiket itu sendiri, jangan dibiarkan kosong.
- Membaca AC dari baris PC untuk diturunkan? Periksa `acceptance_criteria_truncated` dulu (J2) — kalau `true`, susun dari sumber aslinya, jangan dari potongan yang berhenti di tengah kalimat.

Mendorong AC ke tiket **tidak otomatis**. Mengisi `acceptance_criteria` di baris Project Control tidak mengubah tiket yang sudah ada; itu panggilan `update_tiket` terpisah. Urutan idealnya justru sebaliknya — AC ada lebih dulu, lalu tiketnya lahir membawanya lewat `create_tiket`; `update_tiket` adalah jalur susulan untuk tiket yang terlanjur dibuat.

## 6. Aturan centang fase

Tri-state: jangan kirim field kalau tidak ingin mengubahnya, `true` untuk mencentang, `false` untuk melepas. Nilainya di-**SET** bukan di-toggle, jadi memanggil ulang aman dan idempotent.

Gerbang bukti — ini inti pertahanannya:

| Kolom | Syarat `true` | Kalau tidak terpenuhi |
|-------|--------------|----------------------|
| `qa` | `test-report.md` berstatus `✅ FINAL` **dan** semua TC berstatus `Pass` (nol Fail/Block) | Tolak. Tampilkan TC yang gagal, tawarkan buat tiket bug |
| `staging` | Test benar-benar dijalankan terhadap URL staging (`base_url` cocok dengan `env_map.staging`) | Tolak, kecuali user memberi `--evidence="<kalimat bukti>"` yang tercatat di plan & devlog |
| `prod` | **Tidak pernah otomatis.** Wajib `--prod` eksplisit **dan** `--evidence="..."` dari user | Tolak |

Alasan `staging`/`prod` diperlakukan berbeda dari `qa`: keduanya adalah **fakta deployment**, bukan fakta pengujian. Test yang lulus di lokal tidak membuktikan apa pun soal apakah build sudah naik. QA boleh mencentangnya hanya kalau pengujiannya memang menyentuh environment itu.

Angka progress project & milestone dihitung dari centang ini. Centang yang salah = laporan progress ke stakeholder ikut salah.

Dua kolom lain yang mungkin terlihat di web — `checked_by_lead` dan `checked_by_pm` — **tidak punya parameter di tool mana pun**. Itu tanda tangan persetujuan manusia, bukan fase pekerjaan; kalau user memintanya, arahkan ke web.

## 7. State file `.ai-driven-development/sentric.md`

Gitignored, sejalur dengan `qa.md`. Isinya pemetaan yang tidak bisa diturunkan dari Sentric (lihat J1):

```yaml
project_id: "9784c728-47c2-4725-bb72-8435d6caf832"
project_name: "Sentric"
linked_at: 2026-08-27T10:00:00Z
env_map:
  staging: "https://staging.example.id"
  production: "https://app.example.id"
mappings:
  - test: 0001-login-test
    item_id: "cdab8ce3-ab41-4665-a7ed-164420c242ac"
    item_label: "#6 · Sprint 2 - Auth & User · Autentikasi / Login / Create1"
    tiket: "0000E1"
    ac_pushed_at: 2026-08-27T10:12:00Z
    ac_hash: "sha1:a1b2c3..."
    qa_flagged_at: null
    staging_flagged_at: null
    prod_flagged_at: null
```

- `item_id` (UUID) adalah **satu-satunya kunci**. Jangan pernah mencari baris lewat `nomor` (J11).
- `item_label` ada supaya manusia bisa memverifikasi mapping tanpa membuka Sentric. Isinya `#<nomor> · <milestone> · <modul> / <fitur> / <sub_fitur>` — dan `#<nomor>`-nya **bisa basi** karena server menomori ulang tiap ada mutasi. Kalau label tidak cocok lagi dengan hasil baca, yang benar hasil baca; segarkan labelnya, jangan ganti `item_id`.
- `tiket` adalah hint dari field "Tiket / Reference" di test-report — **bukan** bukti tautan (J1).
- `ac_hash` = hash teks AC terakhir yang dikirim, untuk mendeteksi report berubah tapi AC belum di-push ulang.
- Jangan simpan kredensial apa pun di file ini.

## 8. Tiket temuan (bug) dari TC gagal

Dipakai dari `/imp.sentric flag` (saat `qa` ditolak karena ada TC gagal) **dan** dari mode ad-hoc (`/imp.sentric buat tiket bug untuk 0032 TC05-N`). Aturannya sama; tulis hanya lewat plan yang disetujui (section 3).

### 8.1 Gerbang — apakah ini memang bug?

Tiket bug hanya untuk **perilaku aplikasi yang salah**. Periksa dulu, berhenti dan jelaskan ke user kalau salah satu berlaku:

| Kondisi TC | Tiket bug? | Tindakan |
|---|---|---|
| `Fail` — aplikasi berperilaku beda dari Expected yang punya acuan (BRP/VRP/AC/Flow tiket) | ✅ Ya | Lanjut 8.2 |
| `Fail` — penyebabnya kode test (locator salah, timing, data uji bentrok) | ❌ | Perbaiki test lewat `/imp.implement` / `/imp.run` |
| `Fail` — Expected ber-⚠️ / AMB terbuka (acuan belum diputuskan PO) | ❌ | Tanyakan ke PO/BA dulu; bukan bug sampai acuannya jelas |
| `Block` — kredensial/data/env belum tersedia | ❌ | Laporkan sebagai prasyarat, bukan bug |
| Gagal hanya sekali dari beberapa run (flaky) | ⚠️ | Jalankan ulang dulu; kalau tetap intermiten, tulis frekuensinya di Current Condition |

**Cek duplikat**: `list_tikets(project_id, tracker="bug", search=<kata kunci modul/gejala>)`. Ada bug terbuka dengan gejala sama → tawarkan `create_tiket_note` di tiket itu (tambah bukti/TC), bukan tiket baru. Beberapa TC dengan **akar masalah sama** → **satu** tiket yang mencantumkan semua TC-nya.

### 8.2 Field `create_tiket`

| Field | Isi | Sumber | Catatan |
|---|---|---|---|
| `project_id` | id project | state `link` / `list_projects` | — |
| `tracker` | `"bug"` | — | Wajib |
| `judul` | `[BUG] <Role> - <Modul/Fitur> - <gejala singkat>` | TC gagal | ≤ 100 karakter; sebut **gejala**, bukan dugaan penyebab. Contoh: `[BUG] Super Admin - Master Hari Libur - Hari libur nonaktif tetap dihitung di perhitungan hari kerja` |
| `deskripsi` | HTML kerangka bug (8.3) | test-report + run | **Tidak boleh kosong** |
| `environment` | `staging` / `production` | **tanya user** | Jangan menebak dari `base_url` |
| `milestone_id` | milestone tiket fitur terkait | `get_tiket_detail` tiket di `## Tiket / Reference` → `list_milestones` | Harus sudah ada; jangan karang UUID |
| `assignee_email` | usulan: assignee tiket fitur terkait | `get_tiket_detail` + `list_tim` | Harus anggota tim; **user konfirmasi** |
| `story_point` | usulan Fibonacci (1/2/3/5/8/13) | — | Usulan saja; user konfirmasi |
| `prioritas` | **kosong** (= normal) kecuali user menyebutkan | — | Jangan menaikkan atas inisiatif sendiri. Boleh menampilkan saran: TC `P1` → `high` |
| `parent_kode` | opsional: kode tiket fitur terkait | `## Tiket / Reference` | Hanya kalau user mau bug jadi sub-tiket fitur |
| `acceptance_criteria` | **jangan diisi** | — | Kerangka bug tidak punya section AC; server menolak |
| `status` | kosong (= backlog) | — | — |

### 8.3 Template `deskripsi`

Ketujuh section **wajib ada, urut**, judul `<h2>` persis. Tag yang lolos sanitasi: `a, blockquote, br, code, div, em, h1–h6, hr, img, li, ol, p, pre, s, span, strong, table…`; escape `&` → `&amp;`, `<` di teks → `&lt;`.

```html
<h2>Role User</h2>
<p>Super Admin</p>

<h2>Current Condition</h2>
<p>Hari libur yang sudah dinonaktifkan tetap dihitung sebagai hari libur pada perhitungan hari kerja.</p>
<ul>
  <li>Pesan / respons: <code>HTTP 200</code>, jumlah hari kerja 4 (seharusnya 5)</li>
  <li>Frekuensi: 3 dari 3 percobaan (selalu)</li>
  <li>Ditemukan oleh: <code>TC11-P</code> — <code>results/tests/0032-master-hari-libur-test/test-report.md</code></li>
  <li>Tiket terkait: <a href="https://sentric.impstudio.id/ticket/0013SB/">#0013SB</a></li>
</ul>

<h2>Expected Result</h2>
<p>Hari libur nonaktif tidak dihitung; perhitungan hari kerja hanya memakai hari libur berstatus aktif.</p>
<ul><li>Acuan: AC #3 tiket #0013SB; BRP-xxx</li></ul>

<h2>Link Halaman</h2>
<ul>
  <li><a href="&lt;base_url&gt;/master/hari-libur">&lt;base_url&gt;/master/hari-libur</a></li>
  <li>API: <code>GET /api/…</code> (kalau gejalanya terlihat di respons API)</li>
</ul>

<h2>Step to Reproduce</h2>
<p><strong>Prasyarat:</strong> login sebagai Super Admin; hari libur uji 2099-03-04 berstatus nonaktif.</p>
<ol>
  <li>Buka menu Data Master → Hari Libur.</li>
  <li>…</li>
  <li>Amati jumlah hari kerja.</li>
</ol>

<h2>Evidence</h2>
<ul>
  <li>Screenshot: <a href="&lt;hasil: node scripts/lib/kit-config.js --blob &lt;sha&gt; results/tests/0032-master-hari-libur-test/screenshots/fail-TC11-P.png&gt;">fail-TC11-P.png</a></li>
  <li>Respons API (dipotong, data pribadi disamarkan):</li>
</ul>
<pre>{ "hari_kerja": 4, … }</pre>

<h2>Environment</h2>
<ul>
  <li>Environment: Staging</li>
  <li>FE: &lt;base_url&gt; · BE: &lt;api_base_url&gt;</li>
  <li>Browser: Chromium &lt;versi&gt; (Playwright 1.63.0) · OS: Windows 10</li>
  <li>Waktu uji: 2026-10-25 14:30 WIB · Commit test: &lt;sha pendek&gt;</li>
</ul>
```

Contoh di atas ilustrasi — isi tiap nilai dari data run nyata. `<base_url>` / `<api_base_url>` diambil dari `.ai-driven-development/qa.md` (diisi `/imp.setup`); URL evidence dari `node scripts/lib/kit-config.js --blob <sha> <path>`.

### 8.4 Cara mengisi tiap section

| Section | Isi dari | Aturan |
|---|---|---|
| **Role User** | `## User Role` test-report / role login TC | Nama role aplikasi (bukan "QA") |
| **Current Condition** | Actual Result TC + output run (pesan error, status HTTP, nilai yang salah) | Fakta yang teramati, tanpa dugaan penyebab dan tanpa menyalahkan. Sertakan frekuensi, TC ID, path test-report, dan tiket terkait |
| **Expected Result** | Expected Result TC + kolom **Ref** (BRP/VRP/AC/Flow) | Wajib menyebut acuan. Tanpa acuan tertulis → bukan bug (8.1) |
| **Link Halaman** | `base_url` + path halaman tempat gejala terjadi | URL lengkap dan bisa diklik; tambah method + endpoint untuk gejala API |
| **Step to Reproduce** | Pre-Condition + Testing Steps TC | `<ol>` bernomor, langkah konkret dan nilai data uji yang dipakai (sintetis). **Tanpa password/token** — cukup "login sebagai <role>" |
| **Evidence** | Lihat 8.5 | Minimal satu bukti teks (pesan/status/respons); file bila ada |
| **Environment** | `.ai-driven-development/qa.md`, `npx playwright --version`, hasil run | Nilai yang sama dengan parameter `environment` |

### 8.5 Evidence (tanpa S3)

Project ini **tidak memakai S3**; screenshot ada di `results/<kategori>/<test>/screenshots/` (tracked).

1. **Bukti teks — selalu**: pesan error, status HTTP, potongan respons (`<pre>`, maks ±20 baris, data pribadi disamarkan `***`), nilai aktual vs expected.
2. **Screenshot kegagalan**: Playwright menyimpannya di `test-results/…/test-failed-*.png` (gitignored, ditimpa run berikutnya). Salin ke `results/tests/<test>/screenshots/fail-<TCID>.png` supaya ikut ter-commit. Screenshot Positive yang sudah ada di folder itu boleh dipakai langsung.
3. **Link**: pakai URL blob repo yang **dikunci ke SHA commit** — `node scripts/lib/kit-config.js --blob <sha> <path>` (diturunkan dari `repo.web_url` di `qa-kit.config.json` atau `git remote origin`; format GitLab `…/-/blob/<sha>/<path>`, GitHub `…/blob/<sha>/<path>`; exit `3` = URL repo tidak bisa ditentukan → perlakukan sebagai "belum di-push", poin 4) — dan **hanya** bila commit itu sudah ada di remote (`git branch -r --contains <sha>` tidak kosong). Pakai `<a>`, bukan `<img>`: repo privat tidak bisa di-render oleh pembaca Sentric tanpa akses GitLab.
4. **Belum di-push** → jangan menaruh link yang belum ada. Tulis nama file + "dilampirkan manual di web", dan minta user mengunggahnya di halaman tiket (atau push dulu atas persetujuan user).
5. **Video & trace** (`videos/`, `traces/`) gitignored → jangan ditautkan; tulis "tersedia lokal, dapat dikirim bila diminta".

### 8.6 Setelah tiket dibuat

1. Verifikasi dengan `get_tiket_detail(<kode baru>)`: tracker `bug`, `environment` benar, ketujuh judul section ada di `deskripsi`.
2. Sebutkan **`url`** dari balasan tool ke user (jangan merangkai sendiri).
3. Catat di test-report `## Recommendations & Findings`: `TCxx-Y → bug [#<KODE>](<url>) (<tanggal>)`, dan di devlog (skill `sop-devlog-qa`).
4. Kalau `parent_kode` tidak diisi tapi user ingin tautan → `set_tiket_parent` (plan terpisah).

### 8.7 Larangan

- Tanpa password, token, cookie, atau data pribadi orang nyata (UU 27/2022) di mana pun di tiket.
- Tanpa markdown (`##`, `**`) — tersimpan mentah.
- Tanpa tebakan `environment`, `milestone_id`, `assignee_email`.
- Tanpa menaikkan `prioritas` atas inisiatif sendiri.
- Tidak membuat tiket untuk TC `Block`, kegagalan kode test, atau Expected yang masih ambigu.

## 9. Kesalahan yang paling sering terjadi

1. Menebak baris Project Control dari kode tiket (mustahil — J1) atau dari skor kemiripan tertinggi (rawan — J6).
2. Menimpa AC tulisan BA tanpa menampilkan diff (J3).
3. Meng-`append` ke AC yang ternyata terpotong 2000 karakter, sehingga ekornya hilang permanen (J2/J3).
4. Mengirim `fe`/`be` "sekalian" karena test-nya lulus (J4) — nilai itu milik status tiket.
5. Mencentang `staging`/`prod` dari test yang jalan di localhost.
6. Memasukkan Actual Result atau status Pass/Fail ke dalam AC.
7. Mengirim AC ber-markdown (`##`, `**`, tabel) — tersimpan mentah.
8. Menyalin AC baris PC bulat-bulat ke tiket, padahal baris itu menaungi beberapa tiket (section 5).
9. Memakai `deskripsi` untuk menambal AC di tiket (J7).
10. Membaca 20 baris pertama lalu menyimpulkan baris yang dicari tidak ada (J5) — atau menaikkan `limit` ke 200 dan mengira dapat 200.
11. Memverifikasi hasil tulis lewat `list_project_control` lalu melaporkan "tidak cocok" untuk AC panjang (J12).
12. Menafsirkan penolakan gerbang izin (J10) sebagai MCP putus, lalu mencoba jalan lain.
13. Melaporkan "sudah tersimpan" untuk operasi yang belum dieksekusi atau gagal.
