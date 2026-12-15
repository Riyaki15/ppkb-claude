---
name: test-design-techniques
description: Teknik desain test case (ISTQB) — equivalence partitioning, boundary value analysis, decision table, state transition, pairwise, use case, error guessing — dengan contoh domain TKA Online dan aturan pengisian kolom Ref. Pakai saat /imp.plan menurunkan TC Positive/Negative/Edge dari alur, tiket, dan dokumen acuan.
---

# Test Design Techniques

Skill ini menjawab **"TC apa saja yang perlu ada"** secara sistematis, supaya jumlah TC tidak ditentukan selera dan tidak ada partisi/batas/kombinasi yang terlewat. Melengkapi `/imp.plan` Langkah 2c (acuan) dan 7c–7e (jumlah, sumber, malicious input).

## Pilih teknik dari bentuk aturan

| Bentuk aturan di acuan | Teknik | Menghasilkan |
|---|---|---|
| Field dengan rentang/kelas nilai (format NIK, jenis file) | **EP** — Equivalence Partitioning | 1 TC per kelas valid + 1 TC per kelas invalid |
| Angka/panjang/tanggal dengan batas (10–1000 karakter, jangka 6/12/24 bln, ukuran file) | **BVA** — Boundary Value Analysis | batas−1, batas, batas+1 di tiap ujung |
| Hasil bergantung kombinasi kondisi (jenis PK × jenis HPK, OSS/Non-OSS × jalur) | **Decision Table** | 1 TC per kolom aturan (kombinasi bermakna) |
| Entitas punya status (STP-R, STP-H, STP-P, STP-B) | **State Transition** | tiap transisi valid ≥1 TC + transisi tidak valid kunci |
| Banyak parameter independen, kombinasi penuh terlalu banyak | **Pairwise** | set minimal yang mencakup setiap pasangan nilai |
| Alur langkah demi langkah (Flow tiket, diagram Dxx) | **Use Case / Scenario** | jalur utama + tiap jalur alternatif + tiap jalur eksepsi |
| Area rawan dari pengalaman (integrasi, konkurensi, sesi) | **Error Guessing / Checklist** | TC dari daftar rawan di bawah |

Satu aturan bisa butuh dua teknik (mis. catatan perbaikan: EP kosong/terisi + BVA 9/10/1000/1001).

## EP & BVA

Untuk setiap field input di Fields tiket / VRP:

1. Tentukan kelas valid dan invalid (EP).
2. Untuk kelas berbatas, ambil **3 nilai per batas** (BVA): `min−1`, `min`, `max`, `max+1` (min+1/max−1 hanya kalau logikanya rawan off-by-one).
3. Gabungkan kelas valid ke sesedikit mungkin TC Positive; **kelas invalid satu per TC** (supaya penyebab penolakan jelas).

| Field (acuan) | Kelas / batas | TC |
|---|---|---|
| Catatan perbaikan (BRP-140) | kosong · 9 · 10 · 1000 · 1001 karakter | N: kosong, 9, 1001 · E: 10, 1000 |
| Jangka Pengesahan < 6 bln (VRP-008) | 0 · 1 · 6 · 7 | N: 0, 7 · E: 1, 6 |
| Jangka Pengesahan > 6 bln (VRP-009) | 6 · 7 · 12 · 24 · 25 | N: 6, 25 · P: 12 · E: 7, 24 |
| NIK (VRP-039) | 15 · 16 · 17 digit · huruf · bulan 13 | P: 16 valid · N: 15, 17, huruf, bulan 13 |
| NPWP (VRP-036) | 14 · 15 · 16 · 17 digit | P: 15, 16 · N: 14, 17 |
| Unggah dokumen (dokumen upload §2) | format diizinkan/tidak · ukuran batas−1/batas/batas+1 · 0 byte | P: PDF valid · N: .exe, > batas, 0 byte · E: tepat batas |
| Nama wajib bayar SIMPONI (VRP-035) | 50 · 51 karakter · `&` `.` `(` unicode | E: 50, karakter khusus · N: 51 |

Nilai identitas di kolom Steps ditulis sebagai **jenis nilai** ("NIK 15 digit"); nilai konkret dibuat `identitas-id.ts` (`makeNikInvalid().kurang15`) saat implement.

## Decision Table

Pakai bila acuan berbentuk matriks (probis §18.3 jenis HPK per PK, §21.4 lokasi kerja Perubahan, §8.1 jalur bayar perpanjangan).

1. Kondisi = baris, aturan = kolom; tiap kolom → 1 TC.
2. Gabungkan kolom yang hasilnya sama dan kondisinya "tidak peduli" (`–`) supaya tabel minimal.
3. Kolom yang **tidak mungkin** secara bisnis tidak dijadikan TC — tapi kalau UI/API masih bisa memicunya, jadikan 1 TC Negative (penolakan).

```
Kondisi                 | A | B | C | D
Lokasi lintas provinsi? | Y | Y | N | N
Lintas kab/kota?        | – | – | Y | N
Hasil: jalur bayar      | SIMPONI pusat | … | Disnaker (SKRD) | …
```

## State Transition

Untuk modul ber-status (probis §14, §20.6):

1. Gambar/baca state machine (STP-xx) modul.
2. **Setiap transisi valid** → ≥1 TC (Positive bila jalur utama, selain itu Negative/Edge sesuai sifatnya).
3. **Transisi tidak valid yang berisiko** → Edge (P1 R4): proses ulang status final ("Aktif" diverifikasi lagi), lompat tahap (bayar sebelum validasi), aksi role salah pada status benar, aksi dari status lama setelah status berubah di tab lain (409).
4. Cakupan minimum: **semua state dikunjungi + semua transisi valid**; transisi tidak valid cukup yang ada di BRP/GAP-DIO/DIO-X.

## Pairwise

Bila ≥3 parameter independen (mis. 22 jenis PK × 2 jalur × 3 status dokumen × 2 role) dan kombinasi penuh > ~30:

- Buat set pairwise (tiap pasangan nilai muncul ≥1 kali); TC per baris set.
- Kombinasi yang disebut eksplisit di acuan (decision table, AMB, bug lama) **ditambahkan** di luar set pairwise.
- Cantumkan di Test Case Description: `(pairwise baris 4/9)`.

## Use Case / Scenario (dari Flow & diagram)

- **Jalur utama**: Flow tiket + Dxx.n berurutan → TC Positive end-to-end.
- **Jalur alternatif**: setiap percabangan "Ya/Tidak" di diagram (mis. D02 "Sesuai?") → TC terpisah.
- **Jalur eksepsi**: integrasi gagal/timeout (OSS, SIAPKerja, SIMPONI), sesi habis di tengah alur, kembali (back) setelah submit.

## Error Guessing — checklist TKA Online

- Dua petugas role sama memproses item yang sama (DIO-X-03).
- Klik ganda tombol kirim / bayar (duplikasi).
- Refresh / back setelah submit; buka URL aksi langsung tanpa melewati langkah sebelumnya (DIO-X-02).
- Data dari integrasi berubah setelah registrasi (P-REG-E01); nama dengan karakter khusus (P-REG-E03).
- Zona waktu: expired billing di batas ±1 detik, server UTC vs WIB (STP-12).
- File: nama panjang/unicode, ekstensi palsu (`.pdf` berisi exe), PDF terenkripsi.
- Pencarian/filter dengan payload SQL/XSS (light-touch, lihat `/imp.plan` 7e).

## Kolom Ref (kolom 12)

Ref = **jejak TC ke acuan**, bukan teknik. Isi dengan ID dari dokumen acuan / tiket, dipisah koma, urut dari yang paling spesifik:

| Sumber | Format Ref |
|---|---|
| Aturan probis | `BRP-140`, `VRP-039`, `STP-R` |
| Ambiguitas yang memengaruhi Expected | `AMB-65` |
| Prototipe | `AK-15` |
| Skenario inti probis | `P-REG-N05` |
| Diagram / celah | `D02.6`, `GAP-DIO-11`, `DIO-X-03` |
| Langkah Flow tiket | `Flow 4` (tiket dari `## Tiket / Reference`) |
| Kode dokumen unggahan | `REG-01` |
| Data uji | `SEED-02`, `DU-PK-04` |

- Maksimal ±6 ID; kalau lebih, ambil yang paling langsung menentukan Expected Result.
- TC yang memang tidak punya acuan tertulis (murni error guessing) → `-` **dan** sebutkan alasannya di Description (`(error guessing: klik ganda)`). Jangan isi ID karangan.
- Ref harus konsisten dengan `### Keterlacakan Dokumen Acuan` / `### Flow Tiket`: ID yang menyebut TC di tabel itu wajib muncul di Ref TC tersebut, dan sebaliknya.

## Anti-pattern

| ❌ Jangan | ✅ Lakukan |
|---|---|
| Satu TC Negative menguji tiga field invalid sekaligus | Satu kelas invalid per TC |
| BVA hanya nilai tengah ("isi 500 karakter") | min−1, min, max, max+1 |
| Semua 22 jenis PK × semua jalur sebagai TC | Decision table / pairwise + kombinasi eksplisit dari acuan |
| Hanya transisi status sukses yang diuji | Tambah transisi tidak valid berisiko (proses ulang, lompat tahap, 409) |
| Ref diisi nama teknik (`BVA`) | Ref = ID acuan; teknik boleh disebut di Description |
