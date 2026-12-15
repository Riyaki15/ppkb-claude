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
