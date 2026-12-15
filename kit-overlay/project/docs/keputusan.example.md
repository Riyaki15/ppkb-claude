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
