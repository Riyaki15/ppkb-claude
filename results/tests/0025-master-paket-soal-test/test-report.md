# Test Type: Functionality

> 📋 **DRAFT — Awaiting Approval** (generated 2026-12-30, version 1)
> Skenario di bawah belum di-execute. Review test cases, edit manual kalau perlu, lalu jalankan `/imp.implement 0025-master-paket-soal-test` untuk eksekusi.

## TITLE NAME
Testing menu Data Master Paket Soal

## TESTING BY
Rakib

## PERIOD OF TESTING
2026-12-30

## Status
📋 DRAFT — Awaiting Approval

## Group Menu
Data Master

## Description
Regresi menu Admin Data Master › Paket Soal: daftar, tambah dan pengaturan, hapus, Kelola Soal, editor, bobot, kelayakan, publikasi, preview, import Excel, serta smoke bahwa hanya paket siap dan aktif muncul di builder kuis. Di luar cakupan: yang sudah diuji di 0014 (Instruktur), 0018 (angka 0 di import), 0021 (Kompetensi, Materi, Sub Materi), dan sisi peserta.

**Sumber validasi skenario**

0. Tiket [#0013G3](https://sentric.impstudio.id/ticket/0013G3/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0013G3.md)
0. Tiket [#0013G4](https://sentric.impstudio.id/ticket/0013G4/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0013G4.md)
0. Tiket [#0013G5](https://sentric.impstudio.id/ticket/0013G5/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0013G5.md)
0. Tiket [#0013G6](https://sentric.impstudio.id/ticket/0013G6/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0013G6.md)
0. Tiket [#0013G7](https://sentric.impstudio.id/ticket/0013G7/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0013G7.md)
0. Tiket [#00149K](https://sentric.impstudio.id/ticket/00149K/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/00149K.md)
0. Tiket [#0014DN](https://sentric.impstudio.id/ticket/0014DN/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0014DN.md)
0. Tiket [#0014EA](https://sentric.impstudio.id/ticket/0014EA/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0014EA.md)
0. Tiket [#0014EB](https://sentric.impstudio.id/ticket/0014EB/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0014EB.md)
0. Tiket [#00151S](https://sentric.impstudio.id/ticket/00151S/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/00151S.md)
0. Tiket [#001581](https://sentric.impstudio.id/ticket/001581/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/001581.md)
0. Tiket [#0015B4](https://sentric.impstudio.id/ticket/0015B4/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015B4.md)
0. Tiket [#0015BY](https://sentric.impstudio.id/ticket/0015BY/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015BY.md)
0. Tiket [#0015CM](https://sentric.impstudio.id/ticket/0015CM/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015CM.md)
0. Tiket [#0015CP](https://sentric.impstudio.id/ticket/0015CP/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015CP.md)
0. Tiket [#0015F0](https://sentric.impstudio.id/ticket/0015F0/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015F0.md)
0. Tiket [#0015GR](https://sentric.impstudio.id/ticket/0015GR/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015GR.md)
0. Tiket [#0015H3](https://sentric.impstudio.id/ticket/0015H3/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015H3.md)
0. Tiket [#0015H6](https://sentric.impstudio.id/ticket/0015H6/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015H6.md)
0. Tiket [#0015IK](https://sentric.impstudio.id/ticket/0015IK/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015IK.md)
0. Tiket [#0015KI](https://sentric.impstudio.id/ticket/0015KI/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015KI.md)
0. Tiket [#0015KW](https://sentric.impstudio.id/ticket/0015KW/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015KW.md)
0. Tiket [#0015N1](https://sentric.impstudio.id/ticket/0015N1/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0015N1.md)
0. Tiket [#0016H8](https://sentric.impstudio.id/ticket/0016H8/) — seluruh tiket (dibaca 2026-12-30; salinan docs/tiket/0016H8.md)

Dokumen acuan lain: tidak dikonfigurasi. Label dan locator dari capture staging `pages/paket25_*.html` (2026-12-30). Nomor `Flow` dan `AC` dibuat berurutan lintas tiket.

> ⚠️ **Aturan yang diganti** (KEP-040): paket Dipakai boleh diedit (0015GR, bukan terkunci seperti 0013G4/G5/G7); pilihan A–D wajib sampai Z (0014EB, bukan A–E); import maks. 10 MB dan tanpa batas 2000 karakter (0015H6, 0015H3).
>
> ⚠️ **Selisih 0016H8 vs 0015IK** (KEP-041): bagi rata hanya bila kolom Bobot kosong. Teks bantuan modal import staging masih menyebut "sisa bobot paket dibagi rata ke baris baru", bukan ke semua soal.
>
> ⚠️ **Tanpa acuan tiket aktif**: salin dari paket lain (0013G8) serta duplikat dan penguncian paket (0013G9) diarsipkan. 0015BN dibatalkan, tetapi gambar lewat import dipenuhi 0015KW.
>
> ⚠️ **Temuan capture yang perlu dibuktikan**: tombol Hapus di daftar tetap aktif untuk paket Dipakai (TC55-N); toolbar editor tidak memuat Underline dan perataan (0015B4).

### Flow Tiket

| # | Langkah Flow | Dicakup oleh |
|---|---|---|
| Flow 1 | 0013G3: Buka Data Master › Paket Soal | TC01-P |
| Flow 2 | 0013G3: Saring dengan tab, kata kunci, status, jenjang, publikasi | TC03-P |
| Flow 3 | 0013G3: Nyalakan/matikan saklar Publikasi | TC04-P |
| Flow 4 | 0013G3: Kelola/Lihat Soal, Edit, Tambah Paket | TC05-P |
| Flow 5 | 0013G4: Tambah: isi, Simpan, ke Kelola Soal | TC05-P |
| Flow 6 | 0013G4: Edit: ubah, Simpan | TC08-P |
| Flow 7 | 0013G4: Hapus: konfirmasi, paket dan soal terhapus | TC09-P |
| Flow 8 | 00149K: Aksi Hapus, konfirmasi, validasi server, sukses atau ditolak | TC09-P |
| Flow 9 | 0013G6: Hitung ulang komposisi dan status tiap perubahan | TC08-P |
| Flow 10 | 0013G6: Aktif kembali Draf: publikasi dimatikan | TC56-E |
| Flow 11 | 0013G6: Terpasang: perubahan ke Draf dibatalkan | TC53-N |
| Flow 12 | 0013G6: "tampilkan" menyaring Belum lengkap | TC59-E |
| Flow 13 | 0013G5: Tambah Soal, Simpan / Simpan & tambah lagi | TC10-P |
| Flow 14 | 0013G5: Urutkan, Edit, Hapus | TC12-P, TC13-P |
| Flow 15 | 0013G5: Tab kompetensi dan pencarian | TC14-P |
| Flow 16 | 0013G7: Unduh template, isi, unggah, ringkasan, Import | TC26-P |
| Flow 17 | 0014EB: Buka modal soal; 4 pilihan; tambah; tandai kunci; simpan; atau import | TC10-P |

### AC Tiket

| # | Kriteria | Dicakup oleh |
|---|---|---|
| AC-1 | 0013G3: Kolom tabel: nama, kode, grup, jenis, jenjang, jumlah soal, status, publikasi | TC01-P |
| AC-2 | 0013G3: Kolom Soal "jumlah / target"; non-AKG tanpa target hanya jumlah | TC01-P |
| AC-3 | 0013G3: Rincian per kompetensi; "tanpa target" | TC01-P |
| AC-4 | 0013G3: Saklar Aktif / Tidak aktif untuk Siap dipakai / Dipakai | TC04-P |
| AC-5 | 0013G3: Draf: "Belum bisa diaktifkan" tanpa saklar | TC40-N |
| AC-6 | 0013G3: Saklar mengubah publikasi + notifikasi | TC04-P |
| AC-7 | 0013G3: Paket baru dan duplikat Tidak aktif | TC04-P, TC25-P |
| AC-8 | 0013G3: Kembali Draf otomatis Tidak aktif | TC56-E |
| AC-9 | 0013G3: Filter publikasi bisa dikombinasikan | TC03-P |
| AC-10 | 0013G3: Kartu Siap dipakai menampilkan jumlah aktif | TC02-P |
| AC-11 | 0013G3: "Semua jenjang" untuk tiga kelompok | TC01-P |
| AC-12 | 0013G3: Kartu ringkasan sesuai data | TC02-P |
| AC-13 | 0013G3: Tab jenis kuis menyaring dan menghitung | TC03-P |
| AC-14 | 0013G3: Pencarian nama/kode/grup tanpa beda huruf | TC03-P |
| AC-15 | 0013G3: Dipakai: jumlah peserta + "Lihat Soal" | TC34-P |
| AC-16 | 0013G3: Peringatan beda komposisi antar varian | TC57-E |
| AC-17 | 0013G3: Pesan "Tidak ada paket yang cocok" | TC41-N |
| AC-18 | 0013G4: Nama, kode, jenjang wajib; error di field | TC36-N, TC61-E |
| AC-19 | 0013G4: Kode ganda ditolak "Kode sudah dipakai" | TC37-N |
| AC-20 | 0013G4: Centang "Semua jenjang" dan setengah tercentang | TC06-P |
| AC-21 | 0013G4: Daftar kompetensi dari Kategori Kompetensi | TC06-P |
| AC-22 | 0013G4: AKG hanya Pedagogik dan Profesional | TC06-P |
| AC-23 | 0013G4: Semua jenjang hanya Pedagogik dan Profesional | TC06-P |
| AC-24 | 0013G4: Lepas satu jenjang menampilkan kembali kategori | TC06-P |
| AC-25 | 0013G4: AKG: minimal satu kompetensi target >= 1 | TC38-N |
| AC-26 | 0013G4: Non-AKG boleh tanpa kompetensi | TC05-P |
| AC-27 | 0013G4: Keterangan berubah sesuai jenis dan jenjang | TC06-P |
| AC-28 | 0013G4: Target aktif hanya bila dicentang; total otomatis | TC06-P |
| AC-29 | 0013G4: Grup varian menawarkan nama yang ada | TC07-P |
| AC-30 | 0013G4: Simpan diarahkan ke Kelola Soal; Tidak aktif | TC05-P |
| AC-31 | 0013G4: Terpasang: pengaturan yang membuat Draf ditolak; Hapus nonaktif | TC53-N, TC54-N |
| AC-32 | 0013G4: Dikerjakan: kode, jenis, jenjang, target terkunci; Hapus nonaktif | TC55-N |
| AC-33 | 0013G4: Hapus paket minta konfirmasi dan menghapus soal | TC09-P |
| AC-34 | 00149K: Opsi Hapus di menu Aksi | TC09-P |
| AC-35 | 00149K: Paket bebas terhapus setelah konfirmasi | TC09-P |
| AC-36 | 00149K: Paket dipakai Program Kursus gagal dihapus | TC54-N |
| AC-37 | 00149K: Paket dikerjakan peserta gagal dihapus | TC55-N |
| AC-38 | 00149K: Batal tidak menghapus | TC09-P |
| AC-39 | 00149K: Validasi berlaku pada request langsung | TC35-N, TC54-N |
| AC-40 | 0013G6: Bar jumlah / target | TC21-P |
| AC-41 | 0013G6: Bar merah bila melebihi target | TC58-E |
| AC-42 | 0013G6: Label masalah pada kartu soal tidak lengkap | TC59-E |
| AC-43 | 0013G6: Tab "Belum lengkap" hanya bila ada soal bermasalah | TC59-E |
| AC-44 | 0013G6: Checklist AKG | TC22-P, TC58-E |
| AC-45 | 0013G6: Checklist non-AKG | TC21-P |
| AC-46 | 0013G6: Target non-AKG disebut panduan | TC21-P |
| AC-47 | 0013G6: Dikerjakan berstatus Dipakai | TC34-P |
| AC-48 | 0013G6: Saklar di kepala halaman kecuali Draf | TC04-P |
| AC-49 | 0013G6: Keterangan Aktif vs belum aktif | TC04-P |
| AC-50 | 0013G6: Pemilih paket Quiz hanya non-Draf dan Aktif | TC32-P |
| AC-51 | 0013G6: Nonaktifkan tidak mengubah Quiz yang memakai | TC33-P |
| AC-52 | 0013G6: Kembali Draf: otomatis Tidak aktif + notifikasi | TC56-E |
| AC-53 | 0013G6: Terpasang: peringatan jumlah dan nama Quiz | TC33-P |
| AC-54 | 0013G6: Terpasang: perbaikan teks tersimpan dan berlaku | TC33-P |
| AC-55 | 0013G6: Terpasang: perubahan menjadi Draf ditolak | TC53-N |
| AC-56 | 0013G6: Penolakan juga lewat salin, duplikat, import, API | TC53-N |
| AC-57 | 0013G6: Hapus nonaktif pada paket terpasang | TC54-N |
| AC-58 | 0013G6: Status sama di detail dan daftar | TC04-P |
| AC-59 | 0013G6: Notifikasi "Jumlah soal sudah sesuai target" | TC22-P |
| AC-60 | 0013G5: Kartu soal: nomor, chip, teks, pilihan, kunci, pembahasan | TC10-P |
| AC-61 | 0013G5: Tolak kompetensi/teks/pilihan kosong, duplikat, tanpa kunci | TC42-N, TC62-E |
| AC-62 | 0013G5: Dropdown kompetensi sesuai paket; tanpa BTQ/Umum | TC60-E |
| AC-63 | 0013G5: Tidak ada field Materi | TC10-P |
| AC-64 | 0013G5: "Simpan & tambah lagi" mempertahankan kompetensi | TC11-P |
| AC-65 | 0013G5: Edit tidak mengubah nomor | TC12-P |
| AC-66 | 0013G5: Hapus konfirmasi nomor dan kompetensi | TC13-P |
| AC-67 | 0013G5: Urutan naik/turun; ujung nonaktif | TC13-P |
| AC-68 | 0013G5: Tab kompetensi dengan jumlah | TC14-P |
| AC-69 | 0013G5: Pencarian teks pertanyaan dan pilihan | TC14-P |
| AC-70 | 0013G5: Paket kosong: pesan + tombol Tambah Soal | TC05-P |
| AC-71 | 0014EA: Tidak ada teks "None" | TC44-N |
| AC-72 | 0014EA: Edit menampilkan pilihan tersimpan | TC12-P |
| AC-73 | 0014EA: Test regresi developer | — **Tidak dicakup**: test developer, bukan perilaku aplikasi |
| AC-74 | 0014EB: 4 pilihan A–D tanpa Hapus | TC10-P |
| AC-75 | 0014EB: Tambah Jawaban menambah E, F | TC15-P |
| AC-76 | 0014EB: Hapus pilihan kunci ditolak | TC43-N |
| AC-77 | 0014EB: Simpan ditolak: &lt; 4, kosong, duplikat, tanpa kunci | TC42-N |
| AC-78 | 0014EB: 6 pilihan tersimpan | TC15-P |
| AC-79 | 0014EB: Soal lama 5 pilihan; E bisa dihapus | TC15-P |
| AC-80 | 0014EB: Import menerima E kosong dan kolom F | TC30-P |
| AC-81 | 0014EB: Kuis mengikuti jumlah pilihan | TC33-P |
| AC-82 | 0014EB: Migrasi data lama | — **Tidak dicakup**: migrasi data, tidak bisa diuji dari UI |
| AC-83 | 0015B4: Sisipkan gambar | TC17-P |
| AC-84 | 0015B4: Atur ukuran gambar | TC17-P |
| AC-85 | 0015B4: Format Rich Text | TC16-P, TC39-N |
| AC-86 | 0015B4: Enter membuat paragraf | TC16-P |
| AC-87 | 0015B4: Gambar dan format tersimpan | TC17-P |
| AC-88 | 0015B4: Gambar proporsional di halaman peserta | — **Tidak dicakup**: sisi peserta, di luar cakupan |
| AC-89 | 0015B4: Format tidak berubah saat dibuka kembali | TC16-P |
| AC-90 | 0013G7: Template .xlsx dan kolomnya | TC26-P |
| AC-91 | 0013G7: Kolom Kompetensi hanya yang dinilai | TC48-N |
| AC-92 | 0013G7: Ringkasan berkas dan rincian per kompetensi | TC26-P |
| AC-93 | 0013G7: Baris ditolak dengan nomor dan alasan | TC48-N |
| AC-94 | 0013G7: Baris valid tetap bisa diimpor | TC48-N |
| AC-95 | 0013G7: Mode Tambahkan dan Ganti semua | TC29-P |
| AC-96 | 0013G7: Import nonaktif sebelum berkas terbaca | TC50-N |
| AC-97 | 0013G7: Terpasang: import yang membuat Draf ditolak | TC53-N |
| AC-98 | 0013G7: Halaman, komposisi, status diperbarui | TC26-P |
| AC-99 | 0013G7: Import tidak tersedia pada paket Dipakai | — **Tidak dicakup**: diganti 0015GR (KEP-040) |
| AC-100 | 0015IK: Bobot integer 0–100 | TC23-P, TC47-N |
| AC-101 | 0015IK: Siap dipakai hanya bila total 100% | TC22-P |
| AC-102 | 0015IK: Ubah satu bobot tidak mengubah lain | TC23-P |
| AC-103 | 0015IK: Lebih dari 100% ditolak dengan sisa dan total | TC46-N |
| AC-104 | 0015IK: Kurang dari 100% tersimpan, Draf | TC23-P |
| AC-105 | 0015IK: Soal baru/salinan memakai sisa; peringatan | TC25-P, TC66-E |
| AC-106 | 0015IK: Editor massal; tolak di luar 0–100 (400) | TC24-P, TC47-N |
| AC-107 | 0015IK: Tombol Bagi rata | TC23-P |
| AC-108 | 0015IK: Bobot Excel dan teks pratinjau | TC28-P |
| AC-109 | 0015IK: Baris campur ditolak | TC49-N |
| AC-110 | 0015IK: Bobot Excel utuh setelah commit | TC28-P |
| AC-111 | 0015IK: Migrasi core 0029/0030 | — **Tidak dicakup**: migrasi server |
| AC-112 | 0015IK: url-snapshot.txt | — **Tidak dicakup**: berkas repo aplikasi |
| AC-113 | 0015IK: seed_demo_paket | — **Tidak dicakup**: perintah server |
| AC-114 | 0015IK: Test regresi developer | — **Tidak dicakup**: test developer |
| AC-115 | 0016H8: Import tambahan tanpa terhalang bobot | TC27-P |
| AC-116 | 0016H8: Bobot dibagi rata ke semua soal | TC27-P |
| AC-117 | 0016H8: Total tetap sesuai walau tidak bulat | TC65-E |
| AC-118 | 0016H8: Soal lama tidak berubah selain bobot | TC27-P |
| AC-119 | 0016H8: Import pertama tetap normal | TC26-P |

### Keterlacakan Dokumen Acuan

| Acuan | Aturan (ringkas) | Dicakup oleh |
|---|---|---|
| 00151S | Dropdown Jenjang SD/SMP/SMA/SMK hanya bila kelompok DASMEN saja | TC07-P |
| 0015KI | Dropdown Jenjang muncul tanpa error console (perbaikan deploy production) | TC07-P |
| 0014DN | Pilihan dinamis minimal 4, "None" hilang (induk 0014EA/0014EB) | TC15-P |
| 0015CM | Gambar editor tetap tampil setelah unggah, simpan, preview | TC17-P |
| 0015F0 | Gambar berdimensi sangat besar ditolak 400, bukan 500 | TC45-N |
| 001581 | Teks Arab + harakat + angka utuh dan tampil RTL | TC18-P |
| 0015GR | Admin boleh mengubah soal paket yang sudah dikerjakan; data peserta utuh; ada peringatan | TC34-P |
| 0015BY | Preview read-only seperti tampilan peserta, termasuk paket belum publish | TC19-P, TC35-N, TC67-E |
| 0015CP | Kunci di preview berupa teks pilihan | TC20-P |
| 0015H3 | Import menerima pertanyaan > 2000 karakter | TC63-E |
| 0015H6 | Batas berkas import 10 MB | TC51-N, TC64-E |
| 0015KW | Gambar di Excel ikut terunggah ke soalnya | TC31-P |
| 0015N1 | Gambar shape terbaca, posisi mengikuti layout, relasi rusak menolak berkas | TC31-P, TC52-N |
| KEP-040 | Tiket terbaru diikuti bila bertentangan | TC34-P, TC63-E |
| KEP-041 | Bagi rata hanya bila kolom Bobot kosong | TC27-P, TC28-P |
| KEP-042 | Data permanen untuk paket Dipakai | TC32-P, TC34-P |

## Pre-Condition
1. Sesi Admin `tests/fixtures/.auth/admin.json` berlaku
2. Data uji berawalan `QA25` dibuat oleh spec; paket asli tidak diubah
3. Kursus uji milik admin dengan pelajaran tipe kuis untuk smoke pemilih paket dan paket terpasang (belum ada kuis di kursus QA saat capture; dibuat oleh spec)
4. Akun `peserta2` mengerjakan kuis QA25 satu kali untuk paket Dipakai (permanen, KEP-042)
5. Berkas .xlsx uji (gambar xdr:pic dan shape, relasi rusak, 9 MB, 11 MB) dan PNG ber-header dimensi besar dibangkitkan spec
6. Jalankan dengan `--workers=1`

## User Role
Admin (pelaku); Fasilitator, Instruktur, Peserta (uji penolakan akses)

## User Login Data
username: lihat tests/fixtures/credentials.ts (role admin, fasilitator, instruktur, peserta2)
password: lihat tests/fixtures/credentials.ts

## Test Data
- Paket `QA25 <skenario> <timestamp>` (AKG dan Kuis materi)
- Teks Arab berharakat dengan angka; payload skrip ringan
- Paket permanen `QA25 DIPAKAI` beserta kuisnya

**Lifecycle**: afterAll (delete via UI) — kecuali paket Dipakai yang permanen (KEP-042)

## Test Execution Summary

| Metric | Value |
|--------|-------|
| **Test Duration** | (menunggu eksekusi) |
| **Total Test Cases** | (menunggu eksekusi) |
| **Browser** | (menunggu eksekusi) |
| **Playwright Version** | (menunggu eksekusi) |
| **Node Version** | (menunggu eksekusi) |
| **Execution Date** | (menunggu eksekusi) |

## General Conclusion

| Status | Count |
|--------|-------|
| Ready to Test | 67 |
| Pass | 0 |
| Fail | 0 |
| Block | 0 |
| **Total Test Case** | **67** |

**Result**: (menunggu eksekusi)

## Tiket / Reference
[#0013G3](https://sentric.impstudio.id/ticket/0013G3/), [#0013G4](https://sentric.impstudio.id/ticket/0013G4/), [#0013G5](https://sentric.impstudio.id/ticket/0013G5/), [#0013G6](https://sentric.impstudio.id/ticket/0013G6/), [#0013G7](https://sentric.impstudio.id/ticket/0013G7/), [#00149K](https://sentric.impstudio.id/ticket/00149K/), [#0014DN](https://sentric.impstudio.id/ticket/0014DN/), [#0014EA](https://sentric.impstudio.id/ticket/0014EA/), [#0014EB](https://sentric.impstudio.id/ticket/0014EB/), [#00151S](https://sentric.impstudio.id/ticket/00151S/), [#001581](https://sentric.impstudio.id/ticket/001581/), [#0015B4](https://sentric.impstudio.id/ticket/0015B4/), [#0015BY](https://sentric.impstudio.id/ticket/0015BY/), [#0015CM](https://sentric.impstudio.id/ticket/0015CM/), [#0015CP](https://sentric.impstudio.id/ticket/0015CP/), [#0015F0](https://sentric.impstudio.id/ticket/0015F0/), [#0015GR](https://sentric.impstudio.id/ticket/0015GR/), [#0015H3](https://sentric.impstudio.id/ticket/0015H3/), [#0015H6](https://sentric.impstudio.id/ticket/0015H6/), [#0015IK](https://sentric.impstudio.id/ticket/0015IK/), [#0015KI](https://sentric.impstudio.id/ticket/0015KI/), [#0015KW](https://sentric.impstudio.id/ticket/0015KW/), [#0015N1](https://sentric.impstudio.id/ticket/0015N1/), [#0016H8](https://sentric.impstudio.id/ticket/0016H8/)

## Tracker
Feature

---

## Test Cases

### Positive (TCxx-P)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC01-P | Daftar | Tabel daftar paket lengkap | Smoke halaman daftar | 1. Login Admin<br>2. Buka Data Master › Paket Soal | Kolom Paket (nama, kode, grup), jenis, Jenjang, Soal, Status, Publikasi, Aksi terisi; non-AKG tanpa target hanya jumlah soal; rincian per kompetensi atau "tanpa target"; tiga kelompok ditulis "Semua jenjang" | (pending) | (pending) | Positive | Ready to Test | P2 | Flow 1, AC-1, AC-2, AC-3, AC-11 |
| TC02-P | Daftar | Kartu ringkasan sesuai data | Angka kartu dicocokkan dengan hasil filter | 1. Catat kartu Paket, Siap dipakai, Draf, Dipakai<br>2. Bandingkan dengan jumlah baris tiap filter status dan publikasi | Jumlah paket, butir, Siap dipakai (termasuk yang aktif), Draf, Dipakai sama dengan data | (pending) | (pending) | Positive | Ready to Test | P2 | AC-10, AC-12 |
| TC03-P | Daftar | Tab, pencarian, dan filter | Kombinasi filter | 1. Pilih tab Kuis materi<br>2. Cari sebagian nama, kode, lalu grup dengan huruf kecil<br>3. Kombinasikan status, jenjang, publikasi | Tab menampilkan jumlah per jenis dan menyaring; pencarian cocok tanpa membedakan huruf; semua filter berlaku bersamaan | (pending) | (pending) | Positive | Ready to Test | P2 | Flow 2, AC-9, AC-13, AC-14 |
| TC04-P | Publikasi | Saklar publikasi paket Siap dipakai | Aktif dan Tidak aktif | 1. Buat paket QA25 Siap dipakai<br>2. Periksa Publikasi<br>3. Nyalakan lalu matikan saklar | Awalnya Tidak aktif; menyala jadi Aktif dengan notifikasi muncul di Konten; dimatikan jadi Tidak aktif dengan notifikasi disembunyikan; kepala halaman detail sama | (pending) | (pending) | Positive | Ready to Test | P1 | Flow 3, AC-4, AC-6, AC-7, AC-48, AC-49, AC-58 |
| TC05-P | Tambah Paket | Tambah paket non-AKG tanpa kompetensi | Jalur utama | 1. Klik Tambah Paket<br>2. Isi nama, kode huruf kecil, Peruntukan Kuis materi, DASMEN<br>3. Kosongkan kompetensi, Simpan | Tersimpan, kode huruf besar, diarahkan ke Kelola Soal, status Draf dan Tidak aktif, pesan kosong dengan tombol Tambah Soal | (pending) | (pending) | Positive | Ready to Test | P1 | Flow 5, Flow 4, AC-26, AC-30, AC-70 |
| TC06-P | Tambah Paket | Default dan aturan paket AKG | Kategori yang boleh dipakai | 1. Buka Tambah Paket<br>2. Pilih AKG, periksa jenjang dan kompetensi<br>3. Ganti ke non-AKG, lepas satu jenjang | AKG: semua jenjang, Pedagogik dan Profesional 25, total 50, tanda wajib; Umum tersembunyi; keterangan berubah sesuai jenis dan jenjang | (pending) | (pending) | Positive | Ready to Test | P2 | AC-20, AC-21, AC-22, AC-23, AC-24, AC-27, AC-28 |
| TC07-P | Tambah Paket | Jenjang DASMEN dan grup varian | Dropdown jenjang tampil bersyarat | 1. Sisakan DASMEN saja<br>2. Periksa dropdown Jenjang dan console<br>3. Pilih SD, centang PAUD, kembali ke DASMEN saja<br>4. Periksa saran Grup varian | Dropdown berisi SD, SMP, SMA, SMK hanya saat DASMEN saja; pilihan direset saat disembunyikan; tidak ada error console; grup yang ada ditawarkan. Production (0015KI) tidak diuji | (pending) | (pending) | Positive | Ready to Test | P2 | 00151S, 0015KI, AC-29 |
| TC08-P | Pengaturan | Ubah pengaturan paket | Edit paket belum dipakai | 1. Buka Edit pada paket QA25<br>2. Ubah nama, grup, target<br>3. Simpan | Perubahan tersimpan dan tampil di daftar; panel komposisi dihitung ulang | (pending) | (pending) | Positive | Ready to Test | P2 | Flow 6, Flow 9 |
| TC09-P | Hapus | Hapus paket yang bebas | Belum dipakai kursus dan belum dikerjakan | 1. Klik Hapus pada paket QA25<br>2. Klik Batal<br>3. Klik Hapus lagi lalu setujui | Batal tidak menghapus; konfirmasi menyebut nama dan kode; setelah disetujui paket beserta soalnya hilang dengan pesan sukses | (pending) | (pending) | Positive | Ready to Test | P1 | Flow 7, Flow 8, AC-34, AC-35, AC-38, AC-33 |
| TC10-P | Kelola Soal | Tambah soal lengkap | Jalur utama; tanpa field Materi wajib | 1. Klik + Tambah Soal<br>2. Isi kompetensi, pertanyaan, A–D, kunci, pembahasan<br>3. Simpan | Kartu menampilkan nomor, chip kompetensi, teks, pilihan dengan kunci disorot, pembahasan; komposisi dan status diperbarui | (pending) | (pending) | Positive | Ready to Test | P1 | Flow 13, AC-60, AC-63, AC-74, Flow 17 |
| TC11-P | Kelola Soal | Simpan dan tambah lagi | Kompetensi dipertahankan | 1. Isi soal<br>2. Klik Simpan & tambah lagi | Soal tersimpan; form kosong terbuka dengan kompetensi yang sama | (pending) | (pending) | Positive | Ready to Test | P2 | AC-64 |
| TC12-P | Kelola Soal | Edit soal | Data tersimpan tampil di form | 1. Buka Edit soal<br>2. Periksa nilai<br>3. Ubah teks dan kunci, Simpan | Nilai lama terisi; perubahan tersimpan tanpa mengubah nomor | (pending) | (pending) | Positive | Ready to Test | P2 | Flow 14, AC-65, AC-72 |
| TC13-P | Kelola Soal | Urutkan dan hapus soal | Dua soal atau lebih | 1. Tekan tombol turun lalu naik<br>2. Hapus satu soal, Batal, lalu setujui | Urutan tertukar; naik nonaktif di soal pertama dan turun di soal terakhir; konfirmasi menyebut nomor dan kompetensi | (pending) | (pending) | Positive | Ready to Test | P2 | Flow 14, AC-66, AC-67 |
| TC14-P | Kelola Soal | Tab kompetensi dan pencarian | Paket dengan dua kompetensi | 1. Pilih tab tiap kompetensi<br>2. Cari teks pertanyaan lalu teks pilihan | Tab menampilkan jumlah dan menyaring; pencarian cocok pada pertanyaan dan pilihan | (pending) | (pending) | Positive | Ready to Test | P3 | Flow 15, AC-68, AC-69 |
| TC15-P | Pilihan dinamis | Enam pilihan jawaban | Tambah E dan F | 1. Klik + Tambah Jawaban dua kali<br>2. Isi, tandai F sebagai kunci, Simpan<br>3. Buka Edit, hapus E | E dan F punya tombol Hapus; enam pilihan tersimpan; E bisa dihapus dan kunci tetap pada teks yang sama | (pending) | (pending) | Positive | Ready to Test | P2 | AC-75, AC-78, AC-79, 0014DN |
| TC16-P | Editor | Format teks tersimpan | CKEditor | 1. Ketik dua paragraf dengan Enter<br>2. Beri Bold, Italic, dan daftar<br>3. Simpan, buka kembali, buka Preview | Paragraf dan format sama di kartu, form edit, dan preview. Underline dan perataan diminta tiket tetapi tidak ada di toolbar saat capture ⚠️ | (pending) | (pending) | Positive | Ready to Test | P2 | AC-85, AC-86, AC-89 |
| TC17-P | Editor | Sisip dan ubah ukuran gambar | PNG/JPG kecil | 1. Sisipkan gambar ke Pertanyaan<br>2. Ubah ukurannya<br>3. Simpan, buka kembali, buka Preview | Gambar tetap tampil (URL /editor/gambar-soal/), proporsional, ukuran tersimpan. Tombol ukur ulang tidak terlihat di capture ⚠️ | (pending) | (pending) | Positive | Ready to Test | P1 | AC-83, AC-84, AC-87, 0015CM |
| TC18-P | Huruf Arab | Teks Arab, harakat, angka | Pertanyaan dan pilihan | 1. Isi pertanyaan dan pilihan dengan Arab berharakat, angka, campur Latin<br>2. Simpan, buka Edit, kartu, Preview | Karakter identik dengan input; tampil RTL lewat dir="auto"; teks Latin tetap LTR | (pending) | (pending) | Positive | Ready to Test | P2 | 001581 |
| TC19-P | Preview | Preview paket belum publish | Read-only | 1. Klik Preview paket QA25 Tidak aktif<br>2. Pindah antar soal, pilih jawaban<br>3. Kembali ke daftar, muat ulang preview | Soal dan pilihan seperti tampilan peserta; status "Mode pratinjau — jawaban tidak disimpan."; tidak ada jawaban, sesi, atau nilai tersimpan | (pending) | (pending) | Positive | Ready to Test | P2 | 0015BY |
| TC20-P | Preview | Kunci tampil sebagai teks | Bug 0015CP | 1. Di preview klik Tampilkan kunci & pembahasan | Info kunci menyebut teks pilihan yang benar, bukan huruf | (pending) | (pending) | Positive | Ready to Test | P2 | 0015CP |
| TC21-P | Kelayakan | Checklist paket non-AKG | Minimal 1 soal lengkap | 1. Buat paket QA25 Kuis materi bertarget 3<br>2. Tambah 1 soal lengkap berbobot 100 | Checklist "minimal 1 soal" dan "semua lengkap" terpenuhi; target disebut panduan; status Siap dipakai walau belum mencapai target | (pending) | (pending) | Positive | Ready to Test | P1 | AC-40, AC-45, AC-46 |
| TC22-P | Kelayakan | Checklist paket AKG | Sama persis dengan target | 1. Buat paket AKG target 1 dan 1<br>2. Tambah satu soal tiap kompetensi, total bobot 100<br>3. Perhatikan notifikasi dan status | Draf sampai ketiga syarat terpenuhi lalu Siap dipakai; notifikasi "Jumlah soal sudah sesuai target"; bar menampilkan jumlah / target | (pending) | (pending) | Positive | Ready to Test | P1 | AC-44, AC-59, AC-101 |
| TC23-P | Bobot | Ubah satu bobot dan bagi rata | Bobot eksplisit | 1. Paket 3 soal bobot 50/30/20<br>2. Ubah soal pertama jadi 40<br>3. Klik Bagi rata bobot | Bobot lain tidak berubah saat satu diubah; total 90 tersimpan dan Draf; bagi rata menghasilkan total tepat 100 | (pending) | (pending) | Positive | Ready to Test | P1 | AC-100, AC-102, AC-104, AC-107 |
| TC24-P | Bobot | Editor bobot massal | Halaman Atur bobot | 1. Klik Atur bobot<br>2. Isi beberapa bobot total 100, Simpan | Semua bobot tersimpan sekaligus; status dan panel diperbarui | (pending) | (pending) | Positive | Ready to Test | P2 | AC-106 |
| TC25-P | Salin | Duplikat soal, duplikat paket, salin soal | Fitur salin tanpa tiket aktif (0013G8/G9 arsip) ⚠️ | 1. Duplikat satu soal<br>2. Salin soal dari paket QA25 lain<br>3. Duplikat paket dari daftar | Salinan memakai sisa bobot dengan peringatan saat sudah 100%; paket sumber tidak berubah; paket hasil duplikat Tidak aktif | (pending) | (pending) | Positive | Ready to Test | P2 | AC-7, AC-105 |
| TC26-P | Import | Import pertama dari template | Jalur utama | 1. Unduh template<br>2. Isi 3 baris valid tanpa bobot<br>3. Unggah, Baca Berkas, mode Tambahkan, Import | Kolom template No, Pertanyaan, A–E, Kunci, Kompetensi, Bobot, Pembahasan; ringkasan nama berkas, baris terbaca, rincian per kompetensi; 3 soal masuk, total bobot 100; halaman diperbarui | (pending) | (pending) | Positive | Ready to Test | P1 | Flow 16, AC-90, AC-92, AC-98, AC-119 |
| TC27-P | Import | Import kedua membagi rata bobot | Bug 0016H8, KEP-041 cabang kolom Bobot kosong | 1. Paket berisi hasil import pertama<br>2. Import 2 baris tanpa bobot, mode Tambahkan | Tidak diminta atur bobot; kelima soal dibagi rata total 100; soal lama tidak berubah selain bobot | (pending) | (pending) | Positive | Ready to Test | P1 | AC-115, AC-116, AC-118, KEP-041 |
| TC28-P | Import | Import tambahan dengan kolom Bobot | KEP-041 cabang kolom Bobot terisi | 1. Paket 2 soal total bobot 60<br>2. Import 2 baris berbobot 25 dan 15 | Pratinjau "Bobot soal impor: 40% (dari kolom Bobot)"; bobot dipakai apa adanya; bobot soal lama tidak berubah | (pending) | (pending) | Positive | Ready to Test | P1 | AC-108, AC-110, KEP-041 |
| TC29-P | Import | Mode Ganti semua | Soal lama diganti | 1. Import pada paket berisi soal dengan mode Ganti semua | Soal lama terhapus; hanya hasil import tersisa; total bobot 100 | (pending) | (pending) | Positive | Ready to Test | P2 | AC-95 |
| TC30-P | Import | Pilihan A–D, E kosong, kolom F | Pilihan dinamis lewat import | 1. Berkas berisi baris E kosong dan baris berkolom F<br>2. Import | Keduanya diterima; soal pertama 4 pilihan, kedua 6 pilihan; kunci sesuai | (pending) | (pending) | Positive | Ready to Test | P2 | AC-80 |
| TC31-P | Import | Gambar di Excel ikut masuk | Picture dan shape picture fill | 1. Siapkan .xlsx bergambar (xdr:pic dan xdr:sp blipFill) dengan gambar di slot baris kosong<br>2. Import dan buka soal | Semua gambar tampil pada soal barisnya; gambar berada di antara dua blok teks | (pending) | (pending) | Positive | Ready to Test | P2 | 0015KW, 0015N1 |
| TC32-P | Smoke builder kuis | Paket siap dan aktif muncul di pemilih | Satu-satunya cakupan sisi kursus | 1. Pre-Condition: paket QA25 Siap dipakai + Aktif, Siap dipakai + Tidak aktif, dan Draf berjenis sama<br>2. Buka form kuis di kursus uji<br>3. Cari ketiga paket | Hanya paket Siap dipakai dan Aktif yang muncul | (pending) | (pending) | Positive | Ready to Test | P1 | AC-50, KEP-042 |
| TC33-P | Paket terpasang | Perbaikan teks dan peringatan terpasang | Paket dipasang di kuis, belum dikerjakan | 1. Pasang paket QA25 di kuis uji<br>2. Buka Kelola Soal dan daftar<br>3. Perbaiki teks soal<br>4. Matikan publikasi<br>5. Buka kuis di builder | Peringatan jumlah dan nama Quiz tampil; perbaikan tersimpan dan berlaku di kuis; kuis tetap memakai paket setelah dinonaktifkan; notifikasi menyebut jumlah Quiz | (pending) | (pending) | Positive | Ready to Test | P1 | AC-51, AC-53, AC-54, AC-81 |
| TC34-P | Paket dipakai | Admin mengubah soal yang sudah dikerjakan | 0015GR; data QA permanen (KEP-042) | 1. Buka Kelola Soal paket QA25 yang dikerjakan peserta2<br>2. Edit teks soal, setujui peringatan<br>3. Periksa status, daftar, dan rekap percobaan | Peringatan tampil; perubahan tersimpan; status Dipakai, jumlah peserta, "Lihat Soal"; jawaban dan nilai yang tercatat tidak berubah ⚠️ (perlakuan nilai tidak diatur tiket, mengikuti teks banner) | (pending) | (pending) | Positive | Ready to Test | P1 | 0015GR, AC-47, AC-15, KEP-040, KEP-042 |

### Negative (TCxx-N)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC35-N | Akses | Role lain dan tanpa login ditolak | RBAC halaman, preview, dan aksi | 1. Sebagai Fasilitator, Instruktur, Peserta, dan tanpa login buka daftar, detail, preview<br>2. Kirim POST hapus dan publikasi ke paket QA25 | Tidak ada data atau perubahan; diarahkan atau 403 | (pending) | (pending) | Negative | Ready to Test | P1 | 0015BY, AC-39 |
| TC36-N | Validasi paket | Field wajib kosong | Nama, kode, jenjang | 1. Kosongkan nama, kode, semua jenjang<br>2. Simpan | Ditolak dengan error di tiap field; tidak ada paket baru | (pending) | (pending) | Negative | Ready to Test | P2 | AC-18 |
| TC37-N | Validasi paket | Kode ganda | Termasuk beda huruf | 1. Tambah paket memakai kode paket QA25 yang ada dalam huruf kecil | Ditolak "Kode sudah dipakai" | (pending) | (pending) | Negative | Ready to Test | P1 | AC-19 |
| TC38-N | Validasi paket | AKG tanpa kompetensi atau target 0 | Satu kelas invalid per percobaan | 1. AKG tanpa centang, Simpan<br>2. Centang dengan target 0, Simpan | Ditolak dengan pesan target | (pending) | (pending) | Negative | Ready to Test | P2 | AC-25 |
| TC39-N | Keamanan input | Skrip dan SQL pada nama dan soal | Light-touch | 1. Nama paket &lt;script>alert(1)&lt;/script><br>2. Pertanyaan dan pilihan &lt;img src=x onerror=alert(1)><br>3. Pencarian ' OR '1'='1 | Tampil literal atau dibersihkan di daftar, kartu, preview; tidak ada dialog; pencarian tidak error | (pending) | (pending) | Negative | Ready to Test | P1 | AC-85 |
| TC40-N | Daftar | Draf tidak bisa diaktifkan | Termasuk request langsung | 1. Lihat baris paket Draf<br>2. POST publikasi langsung | Teks "Belum bisa diaktifkan" tanpa saklar; request ditolak | (pending) | (pending) | Negative | Ready to Test | P1 | AC-5 |
| TC41-N | Daftar | Pencarian tanpa hasil | Empty state | 1. Cari string acak | Pesan "Tidak ada paket yang cocok" | (pending) | (pending) | Negative | Ready to Test | P3 | AC-17 |
| TC42-N | Validasi soal | Isian soal tidak lengkap | Satu kelas per percobaan | 1. Simpan tanpa kompetensi<br>2. Tanpa pertanyaan<br>3. Pilihan D kosong<br>4. Pilihan tambahan E kosong<br>5. Dua pilihan sama<br>6. Tanpa kunci | Setiap percobaan ditolak dengan pesan pada bagiannya | (pending) | (pending) | Negative | Ready to Test | P2 | AC-61, AC-77 |
| TC43-N | Pilihan dinamis | Hapus pilihan kunci | Peringatan | 1. Tandai E sebagai kunci<br>2. Klik Hapus E | "Pilihan E adalah kunci jawaban. Pindahkan kunci ke pilihan lain sebelum menghapus."; E tidak terhapus | (pending) | (pending) | Negative | Ready to Test | P2 | AC-76 |
| TC44-N | Pilihan dinamis | Modal tanpa teks None | Bug 0014EA | 1. Buka + Tambah Soal | Semua kotak pilihan kosong; tidak ada teks "None" | (pending) | (pending) | Negative | Ready to Test | P2 | AC-71 |
| TC45-N | Editor | Berkas gambar tidak sah | Format dan dimensi | 1. POST /editor/gambar-soal/ dengan PNG ber-header 20000×20000<br>2. Unggah berkas .txt berekstensi .png | Status 400 "Dimensi gambar terlalu besar." untuk yang pertama; keduanya ditolak tanpa error 500 | (pending) | (pending) | Negative | Ready to Test | P1 | 0015F0 |
| TC46-N | Bobot | Total melebihi 100% | Form soal | 1. Paket berbobot 80<br>2. Tambah soal berbobot 30 | Ditolak dengan pesan menyebut sisa 20% dan total akhir 110% | (pending) | (pending) | Negative | Ready to Test | P2 | AC-103 |
| TC47-N | Bobot | Bobot massal di luar rentang | Editor massal dan request | 1. Isi -1, 101, huruf di Atur bobot<br>2. POST langsung nilai 101 | Ditolak; request langsung 400; bobot lama utuh | (pending) | (pending) | Negative | Ready to Test | P2 | AC-100, AC-106 |
| TC48-N | Import | Baris tidak valid | Kunci kosong, pilihan kosong, kompetensi Umum, ditambah satu baris valid | 1. Unggah berkas, Baca Berkas<br>2. Import | Baris ditolak disebut nomor dan alasannya; hanya baris valid masuk | (pending) | (pending) | Negative | Ready to Test | P2 | AC-91, AC-93, AC-94 |
| TC49-N | Import | Bobot campuran | Sebagian baris mengisi Bobot | 1. Unggah 2 baris: satu berbobot, satu kosong | Ditolak dengan pesan yang menyebut kolom Bobot; tidak ada soal masuk | (pending) | (pending) | Negative | Ready to Test | P2 | AC-109 |
| TC50-N | Import | Berkas salah dan tombol Import | Tipe dan keadaan awal | 1. Buka modal Import, periksa tombol<br>2. Unggah .csv | Import tidak tersedia sebelum berkas terbaca; .csv ditolak dengan pesan | (pending) | (pending) | Negative | Ready to Test | P2 | AC-96 |
| TC51-N | Import | Berkas di atas 10 MB | Batas atas | 1. Unggah .xlsx 11 MB<br>2. Ulangi lewat request langsung | Ditolak "Ukuran berkas maksimal 10 MB" | (pending) | (pending) | Negative | Ready to Test | P2 | 0015H6 |
| TC52-N | Import | Gambar shape relasi rusak | 0015N1 | 1. Unggah .xlsx bershape picture fill dengan relasi media tidak ada | Seluruh berkas ditolak dengan pesan jelas; tidak ada soal masuk tanpa gambar | (pending) | (pending) | Negative | Ready to Test | P2 | 0015N1 |
| TC53-N | Paket terpasang | Perubahan menjadi Draf ditolak | Semua jalur ubah | 1. Paket AKG terpasang di kuis<br>2. Hapus soal<br>3. Tambah soal melebihi target<br>4. Import, salin, duplikat soal yang merusak target<br>5. Ubah target di Pengaturan<br>6. Ulangi hapus soal lewat request langsung | Semua ditolak dengan alasan; data tetap; status tetap | (pending) | (pending) | Negative | Ready to Test | P1 | Flow 11, AC-55, AC-56, AC-31, AC-97 |
| TC54-N | Hapus | Paket dipakai Program Kursus tidak bisa dihapus | UI dan server | 1. Paket QA25 terpasang di kuis<br>2. Periksa Hapus di daftar dan Pengaturan<br>3. Setujui hapus; kirim POST hapus langsung | Ditolak dengan pesan penyebab; paket dan kuis utuh. Tiket meminta tombol nonaktif; di daftar tombol masih aktif saat capture ⚠️ | (pending) | (pending) | Negative | Ready to Test | P1 | AC-36, AC-39, AC-57, AC-31 |
| TC55-N | Hapus | Paket yang dikerjakan tidak bisa dihapus | Data peserta terlindungi | 1. Paket QA25 yang dikerjakan<br>2. Klik Hapus di daftar; kirim POST hapus langsung<br>3. Buka Pengaturan | Ditolak dengan pesan penyebab; kode, jenis, jenjang, target terkunci; Hapus di Pengaturan nonaktif | (pending) | (pending) | Negative | Ready to Test | P1 | AC-37, AC-32 |

### Edge Case (TCxx-E)

| Test Case ID | Test Scenario | Test Case | Test Case Description | Testing Steps | Expected Result | Actual Result | Comment | Type | Status | Priority | Ref |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TC56-E | Publikasi | Paket aktif kembali Draf | Belum terpasang | 1. Paket Aktif tidak terpasang<br>2. Kosongkan bobot atau hapus satu-satunya soal | Status Draf, publikasi otomatis Tidak aktif, ada notifikasi | (pending) | (pending) | Edge Case | Ready to Test | P1 | Flow 10, AC-8, AC-52 |
| TC57-E | Grup varian | Peringatan beda komposisi | Dua varian | 1. Dua paket satu grup dengan komposisi kompetensi berbeda<br>2. Buka daftar | Peringatan tampil pada paket terkait | (pending) | (pending) | Edge Case | Ready to Test | P3 | AC-16 |
| TC58-E | Kelayakan | Soal melebihi target | AKG belum terpasang | 1. Tambah soal melewati target | Tidak diblokir; bar merah; status Draf | (pending) | (pending) | Edge Case | Ready to Test | P2 | AC-41, AC-44 |
| TC59-E | Kelayakan | Soal tidak lengkap | Data dari duplikat atau lama | 1. Cari paket QA25 dengan soal berkompetensi tidak diizinkan (ubah pengaturan ke AKG)<br>2. Klik tampilkan | Kartu berlabel masalah; tab Belum lengkap hanya muncul saat ada dan menyaring. ⚠️ Cara membentuk data dipastikan saat implement | (pending) | (pending) | Edge Case | Ready to Test | P3 | Flow 12, AC-42, AC-43 |
| TC60-E | Kelola Soal | Dropdown kompetensi paket tanpa kompetensi | Kuis materi satu kelompok | 1. Buka Tambah Soal | Hanya Pedagogik dan Profesional; BTQ dan Umum tidak ada. ⚠️ 0013G4 membolehkan semua kategori untuk 1–2 jenjang | (pending) | (pending) | Edge Case | Ready to Test | P2 | AC-62 |
| TC61-E | Batas input | Panjang maksimum paket | Nama 150/151, kode 40/41 | 1. Isi tepat di batas<br>2. Kirim satu lebih panjang lewat request | 150 dan 40 diterima; lebih panjang ditolak tanpa error 500 | (pending) | (pending) | Edge Case | Ready to Test | P2 | AC-18 |
| TC62-E | Batas input | Panjang soal manual | Pertanyaan 2000/2001, pilihan 500/501, pembahasan 1000/1001 | 1. Simpan di batas<br>2. Simpan satu lebih panjang | Di batas diterima; lebih ditolak. ⚠️ 0015H3 hanya menghapus batas 2000 di import; perilaku form manual dicatat | (pending) | (pending) | Edge Case | Ready to Test | P2 | AC-61 |
| TC63-E | Import | Pertanyaan lebih dari 2000 karakter | Bug 0015H3 | 1. Import pertanyaan 5000 karakter<br>2. Buka Edit, simpan tanpa ubah | Diterima utuh; simpan ulang tidak gagal karena panjang | (pending) | (pending) | Edge Case | Ready to Test | P2 | 0015H3, KEP-040 |
| TC64-E | Import | Berkas mendekati 10 MB | Di atas batas lama 2 MB | 1. Unggah .xlsx 9 MB berisi baris valid | Ringkasan menampilkan jumlah baris siap di-import tanpa pesan batas ukuran; setelah Import jumlah soal paket bertambah sebanyak baris itu | (pending) | (pending) | Edge Case | Ready to Test | P2 | 0015H6 |
| TC65-E | Bobot | Pembagian tidak bulat | 3, 7 soal | 1. Import kedua sehingga jumlah soal 3 lalu 7 | Bobot integer, selisih antar soal paling banyak 1, total tepat 100 | (pending) | (pending) | Edge Case | Ready to Test | P2 | AC-117 |
| TC66-E | Salin | Salin soal ke paket penuh | Sisa 0% | 1. Paket total 100<br>2. Tambah soal baru tanpa isi bobot | Bobot 0% dengan peringatan "Total bobot paket sudah 100%" | (pending) | (pending) | Edge Case | Ready to Test | P2 | AC-105 |
| TC67-E | Preview | Preview paket tanpa soal | Empty state | 1. Buka Preview paket kosong | Pesan kosong tanpa error; tombol kembali berfungsi | (pending) | (pending) | Edge Case | Ready to Test | P3 | 0015BY |

---

## Test Coverage Analysis

**Prioritas**: P1 23 · P2 39 · P3 5 (rubrik risk-based-prioritization) — P1: TC04-P, TC05-P, TC09-P, TC10-P, TC17-P, TC21-P, TC22-P, TC23-P, TC26-P, TC27-P, TC28-P, TC32-P, TC33-P, TC34-P, TC35-N, TC37-N, TC39-N, TC40-N, TC45-N, TC53-N, TC54-N, TC55-N, TC56-E

### Functional Coverage
✅ **Daftar dan publikasi** - tabel, kartu, filter, saklar
✅ **Kelola paket dan soal** - CRUD, pilihan dinamis, editor, huruf Arab, bobot
✅ **Import dan preview** - mode, validasi, gambar, batas berkas
✅ **Perlindungan data** - paket terpasang dan dipakai

### Technical Coverage
✅ **RBAC dan request langsung** - hapus, publikasi, ubah soal, unggah gambar
✅ **Keamanan input** - XSS dan SQL ringan

---

## Test Artifacts

(menunggu eksekusi)

---

## Test Execution Details

(belum dijalankan)

---

## Technical Implementation Details

### Test Framework
- **Framework**: Playwright 1.65.2
- **Language**: TypeScript
- **Browser**: chromium
- **Reporter**: Playwright HTML + List + JSON
- **Node Version**: sesuai environment

### Locators Used
- `paket-btn-create`, `paket-tab-*`, `paket-input-q`, `paket-select-{status,jenjang,publikasi}`, `paket-btn-submit` (getByTestId) - daftar
- `paket-row` dan `paket-row-{link-soal,link-preview,btn-duplicate,btn-edit,btn-delete,switch-publikasi}` (getByTestId) - baris
- `paket-form-*`, `paket-question-form-*`, `paket-copy-*`, `paket-import-*`, `kompetensi-confirm-btn-{batal,submit}` (getByTestId) - modal
- `getByRole('textbox', { name: 'Editor editing area: main' })` - editor pertanyaan
- `paket-detail-*`, `paket-panel-*`, `paket-weights-*`, `paket-preview-*` (getByTestId) - detail, bobot, preview
- Pemilih paket di builder kuis: diambil dari capture saat implement
- POM yang dipakai ulang: `AdminPaketSoalListPage`, `AdminPaketSoalDetailPage`

### Test Configuration
- Base URL: https://ppkb-pai.internal.impstudio.id/
- Viewport: default project
- Action timeout: default project
- Trace: retain-on-failure
- Screenshots: only-on-failure (auto, untuk debug)

---

## Quality Metrics

(menunggu eksekusi)

---

## Recommendations & Findings

(post-execution analysis)

---

## Conclusion

(menunggu eksekusi)

---

**Test File Location**: `tests/e2e/0025-master-paket-soal-test.spec.ts`
**Test Report Generated**: 2026-12-30
**QA Engineer**: Rakib
