# Registri Keputusan QA

Keputusan PO, BA, atau tester yang **mengikat test plan**: perilaku yang sudah diputuskan bukan bug, Expected yang sudah direvisi, dan bug yang dicabut. `/imp.plan` membaca registri ini (Langkah 2) supaya keputusan yang sama tidak diangkat ulang sebagai konflik atau bug, dan `plan-lint.js` menolak TC yang masih merujuk bug yang sudah dicabut.

**Cara pakai**

- Baca keputusan untuk satu test: `node scripts/test-report/keputusan.js --test 0001`
- Cek format setelah mengedit tabel: `node scripts/test-report/keputusan.js --check`
- ID baru: `node scripts/test-report/keputusan.js --next` (ID tidak pernah dipakai ulang; keputusan yang berubah ditandai `dibatalkan` dan ditulis baris baru).

**Kolom**

| Kolom | Isi |
|---|---|
| ID | `KEP-NNN`, urut, tidak dipakai ulang |
| Tanggal | Tanggal keputusan (`YYYY-MM-DD`, boleh rentang `YYYY-MM-DD..YYYY-MM-DD`) |
| Oleh | `PO`, `BA`, `PO/BA`, `tester`, atau `user` |
| Status | `berlaku`, `menunggu` (belum diputuskan — **jangan** dianggap final), atau `dibatalkan` |
| Test | Nomor test yang terdampak, dipisah koma; rentang `0035-0072`; `*` = semua |
| Keputusan | Ringkasan yang bisa dijadikan oracle |
| Dampak | TC yang direvisi/dihapus dan aturan menulis TC berikutnya |
| Dicabut | Bug/temuan yang dicabut karena keputusan ini (`Bug #18`), atau `-` |

Isi sel tidak boleh memuat karakter `|`. Contoh terisi: `docs/keputusan.md` di repo QA TKA Online.

## Keputusan

| ID | Tanggal | Oleh | Status | Test | Keputusan | Dampak | Dicabut |
|---|---|---|---|---|---|---|---|
| KEP-001 | 2026-12-15 | user | berlaku | 0005 | Nilai KKM tidak ditulis di tiket karena diatur per kursus lewat Admin → Semua Kursus → pengaturan kursus | TC17-E, TC18-E, TC19-E membaca KKM dari pengaturan kursus uji (bukan angka tetap); Pre-Condition diberi sumber KKM | - |
| KEP-002 | 2026-12-15 | user | berlaku | 0005 | Nilai memenuhi KKM pasti berstatus Lulus, tidak bergantung persentase progres | TC12-N: peserta progres < 100% dengan nilai ≥ KKM berstatus Lulus tetapi progres tetap < 100% dan Status Progres Berlangsung | - |
| KEP-003 | 2026-12-15 | user | berlaku | 0005 | Quiz yang sedang dikerjakan tidak menampilkan status apa pun (tidak ada teks status khusus) | TC11-N: label Quiz tanpa Lulus, Tidak Lulus, maupun teks status lain | - |
| KEP-004 | 2026-12-15 | user | berlaku | 0005 | Kolom Status Kelulusan di Monitoring menampilkan `Belum Ditentukan` untuk peserta yang Quiz-nya belum dikerjakan atau sedang dikerjakan; label Quiz di sisi peserta tetap tanpa status | TC10-N, TC11-N, TC16-N: Expected Monitoring = `Belum Ditentukan` (bukan Lulus/Tidak Lulus, bukan kosong) | - |
| KEP-005 | 2026-12-15 | user | berlaku | 0005 | Teks hasil Quiz di halaman hasil harus `Tidak Lulus` (sama dengan daftar materi dan Monitoring); tulisan `Belum Lulus` saat ini tidak disengaja dan akan dilaporkan ke dev sebagai isu | TC27-N: Expected `Tidak Lulus`; selama dev belum memperbaiki, TC ini diharapkan Fail dan dilaporkan sebagai temuan | - |
| KEP-006 | 2026-12-15 | user | berlaku | 0005 | Nilai Quiz yang bernilai pecahan dibulatkan ke atas oleh aplikasi sehingga angka desimal tidak muncul di tampilan; perbandingan nilai desimal terhadap KKM tidak dapat diuji | TC19-E tidak dapat diuji (Block, bukan Fail); jangan membuat TC baru yang mengandalkan nilai desimal | - |
| KEP-007 | 2026-12-15 | user | berlaku | 0005 | Status Kelulusan `-` pada kursus tanpa KKM adalah perilaku yang benar: kelulusan hanya ditentukan oleh KKM, jadi tanpa KKM tidak ada status kelulusan (walau Progres 100% dan Nilai Quiz terisi) | Catatan #5 ditutup bukan bug; TC dengan data kursus tanpa KKM mengharapkan Status Kelulusan `-` | - |
| KEP-008 | 2026-12-15 | user | dibatalkan | 0006 | Plan 00162X mengikuti perilaku staging: penambahan lewat Tambah Akun Instruktur (/moderation/instruktur/create/) dengan dropdown Tingkat Instruktur (opsional) berisi Pusat, Wilayah, Kabupaten; label ini dipakai sebagai oracle, bukan Instruktur Nasional, Provinsi, Kabupaten/Kota di tiket. Edit Pengguna di staging belum punya field ini | TC Tambah memakai label dan selector staging. TC Edit (nilai tersimpan, ubah, kosongkan) ditulis sesuai tiket dan diberi tanda peringatan; diharapkan Fail atau Block sampai field ter-deploy, dan dilaporkan sebagai selisih tiket vs staging | - |
| KEP-009 | 2026-12-15 | user | berlaku | 0006 | Dropdown Tingkat Instruktur (opsional; Pusat, Wilayah, Kabupaten) khusus role Instruktur: ada di Tambah Akun Instruktur dan di Edit Pengguna untuk akun ber-role Instruktur (nilai tersimpan terpilih), dan tidak tampil di Edit akun role lain. Label staging dipakai, bukan Instruktur Nasional, Provinsi, Kabupaten/Kota di tiket. Menggantikan KEP-008 yang keliru mengira Edit belum punya field | Plan 0006 spesifik role Instruktur. TC Edit (TC06-P, TC07-P, TC08-P, TC12-N, TC22-E) memakai akun ber-role Instruktur dan diharapkan Pass; TC23-E memastikan field tidak tampil pada akun Peserta | - |
| KEP-010 | 2026-12-15 | user | berlaku | 0007 | Field Instruktur Pengajar mengikuti perilaku staging: 3 checkbox (bukan multiple select) berlabel Pusat, Wilayah, Kabupaten (nilai pusat, wilayah, kabupaten), bukan Instruktur Nasional, Provinsi, Kabupaten/Kota di tiket 00163I. Admin memakai /moderation/all-courses/, Fasilitator memakai /fasilitator/courses/ | Plan 0007: label dan selector staging jadi oracle; selisih tiket vs staging ditulis sebagai catatan di DRAFT, bukan bug | - |
| KEP-011 | 2026-12-15 | user | berlaku | 0007 | Kursus lama yang belum punya nilai Instruktur Pengajar wajib diisi saat diedit berikutnya: simpan edit tanpa memilih satu pun ditolak dengan pesan validasi | Plan 0007: TC edit kursus lama tanpa nilai mengharapkan penolakan; jangan menulis TC yang mengharapkan simpan berhasil tanpa Instruktur Pengajar | - |
| KEP-012 | 2026-12-17 | user | berlaku | 0008 | Kursus berkelompok jenjang Semua terlihat oleh instruktur semua jenjang; kecocokan tingkat instruktur (Pusat/Wilayah/Kabupaten) tetap wajib | TC18-E: Expected K-6 tampil untuk instruktur jenjang SD dan SMP bertingkat Pusat, dan tidak tampil untuk instruktur tingkat Kabupaten; catatan A1 ditutup | - |
| KEP-013 | 2026-12-17 | user | berlaku | 0008 | Instruktur yang Tingkat Instrukturnya kosong tidak melihat kursus apa pun di Progres Belajar | TC12-N: Expected tanpa tanda peringatan, prioritas kembali P1 (aturan akses); catatan A2 ditutup | - |
| KEP-014 | 2026-12-17 | user | berlaku | 0008 | Bentuk penolakan akses langsung via URL atau API boleh 403, 404, atau redirect, dengan syarat tidak ada data peserta dan bukan 500 | TC13-N, TC14-N, TC15-N, TC22-E, TC23-E: Expected menerima ketiga bentuk penolakan; catatan A3 ditutup | - |
| KEP-015 | 2026-12-17 | user | berlaku | 0008 | Dropdown Calon Instruktur di form kursus tidak berhubungan dengan mapping Instruktur Pengajar dan bersifat opsional; kartu lain di Monitoring Instruktur (Distribusi, SIAGA, Benar/Salah) tidak diuji di test 0008 karena beda tiket | Tidak ada TC Calon Instruktur; catatan A4 dan A5 ditutup | - |
| KEP-016 | 2026-12-17 | user | berlaku | 0009 | Tab Asesmen Monitoring Instruktur memakai aturan akses yang sama dengan Progres Belajar (0008): cukup salah satu jenjang cocok; kursus kelompok jenjang Semua terlihat semua jenjang tetapi tingkat instruktur tetap wajib cocok (KEP-012); Tingkat Instruktur kosong tidak melihat pelatihan apa pun (KEP-013); penolakan akses langsung via URL atau endpoint boleh 403, 404, atau redirect asalkan tanpa data peserta dan bukan 500 (KEP-014). Menjawab Constraint 4 tiket 00163N | Plan 0009: TC jenjang ganda, kelompok Semua, tingkat kosong, dan akses langsung mengikuti keputusan ini; tidak ada TC yang menunggu konfirmasi aturan jenjang | - |
| KEP-017 | 2026-12-17 | user | berlaku | 0009 | Data uji Asesmen disiapkan dengan mengisi Instruktur Pengajar pada kursus berkuis yang ada: Kursus DASMEN SD 14Des 2026 (Nasional + Provinsi), Kursus DASMEN SD 14Des 2026 2 (Provinsi + Kabupaten), LMS PPKB Daring DASMEN SMA dan SMK (Nasional); Kursus DASMEN SD 14Des 2026 3 dibiarkan tanpa mapping. Perubahan permanen karena kursus lama tidak bisa dikembalikan ke kosong (KEP-011) | Pre-Condition 0009 memuat mapping ini; implement membuat penyiapan mapping idempoten lewat Admin (ensureFixtures); TC yang mengubah mapping memulihkannya ke nilai di atas | - |
| KEP-018 | 2026-12-17 | user | berlaku | 0010 | Tab Pengawasan di Monitoring Instruktur selalu tampil di navigasi untuk semua instruktur; syarat visibilitas (tingkat Instruktur Pengajar dan jenjang) hanya menentukan pelatihan yang muncul di dropdown Pelatihan dan data yang bisa dibuka. Constraint 1 tiket 00163P (tab tampil hanya jika kedua syarat terpenuhi) dibaca sebagai syarat atas list pelatihan, mengikuti Flow 4, AC 2, AC 3, dan perilaku staging. Aturan jenjang dan tingkat mengikuti KEP-012, KEP-013, KEP-014 | Plan 0010: TC instruktur tanpa syarat (tanpa Tingkat, tingkat tidak termasuk, jenjang tidak cocok) mengharapkan tab tampil dengan dropdown tanpa pelatihan tersebut dan akses langsung ditolak; tidak ada TC yang mengharapkan tab disembunyikan | - |
