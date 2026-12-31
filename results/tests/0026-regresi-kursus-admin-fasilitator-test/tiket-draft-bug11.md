# [BUG] Duplikasi Kursus - Pelajaran tambahan Instruktur yang sudah dihapus muncul lagi di hasil salinan

- Sudah dibuat di Sentric: [0016KN](https://sentric.impstudio.id/ticket/0016KN/) (2026-12-31)
- Tracker: bug
- Prioritas: high
- Environment: staging
- Tiket terkait: 0015WU (Duplikasi Kursus), 00167B (pelajaran tambahan Instruktur)

## Role User
Admin

## Current Condition
- Hasil duplikasi kursus berisi pelajaran yang sudah dihapus di kursus sumber.
- Contoh: "Kursus DASMEN SD 22 Des 2026 3" berisi 14 pelajaran, hasil duplikasinya berisi 23 pelajaran.
- Kelebihan 9 pelajaran adalah pelajaran tambahan buatan Instruktur (judul "QA0015 tmb ...") yang sudah dihapus. Pelajaran itu tidak tampil di kursus sumber, tetapi tampil lagi di salinan.
- Urutan pelajaran di salinan juga berbeda: pelajaran "4" (Quiz) berada sebelum "tes" di sumber, tetapi sesudah "tes" dan sub pelajaran "quiz" di salinan.

## Expected Result
- Pelajaran yang sudah dihapus atau tidak aktif tidak ikut tersalin (Acceptance Criteria tiket 0015WU).
- Jumlah dan urutan pelajaran di salinan sama dengan kursus sumber.

## Link Halaman
- https://ppkb-pai.internal.impstudio.id/moderation/all-courses/
- Kursus sumber: https://ppkb-pai.internal.impstudio.id/moderation/courses/e1d2d033-b551-43fd-9f08-fe8a338cf78f/
- Contoh salinan: https://ppkb-pai.internal.impstudio.id/moderation/courses/1a28e62c-cadc-4609-a608-f3b03daa8a53/

## Step to Reproduce
1. Login sebagai Admin.
2. Buka Semua Kursus, cari "Kursus DASMEN SD 22 Des 2026 3".
3. Buka Detail, catat Total Pelajaran (14) dan urutannya.
4. Kembali ke daftar, klik Duplikasi pada kursus tersebut, lalu konfirmasi.
5. Buka Detail kursus hasil duplikasi.
6. Total Pelajaran menjadi 23 dan pelajaran "QA0015 tmb ..." muncul lagi.

## Evidence
1. Kursus sumber, 14 pelajaran: `screenshots/bug11-1-sumber.png`
2. Hasil duplikasi, 23 pelajaran: `screenshots/bug11-2-salinan.png`

Contoh salinan di atas ("QA26 tutup-h3 eb304d-4") adalah hasil duplikasi yang sudah diganti judul dan pengaturannya untuk pengujian; isi kontennya tidak diubah.

## Environment
Staging, Chromium 159
