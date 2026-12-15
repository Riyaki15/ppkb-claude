# Salinan Tiket Sentric

Folder ini menyimpan **salinan teks tiket Sentric** yang tidak bisa dibaca utuh lewat MCP.

## Kenapa perlu

`get_tiket_detail` mengembalikan deskripsi tiket yang sudah dilucuti tag HTML dan **dipotong sekitar 2.000 karakter**. Acceptance Criteria tidak punya field sendiri: AC adalah section terakhir di kerangka tiket feature (`… Flow → Constraint → To Do → Acceptance Criteria`). Akibatnya, setiap tiket feature yang deskripsinya panjang kehilangan **To Do** dan **AC**.

`/imp.plan` Langkah 2b mendeteksi pemotongan ini lalu meminta salinan. Salinan yang disimpan di sini dipakai ulang setiap re-plan.

## Cara membuat salinan

### Otomatis (disarankan)

`scripts/sentric/tiket-salin.js` membuka halaman tiket memakai **sesi login Sentric milik tester** (hanya membaca) dan menulis seluruh tiket ke `docs/tiket/<KODE>.md` (`cakupan: "seluruh tiket"`, `sumber: web`).

```bash
node scripts/sentric/tiket-salin.js --login          # sekali / saat sesi habis: jendela browser, login manual
node scripts/sentric/tiket-salin.js --cek            # sesi masih berlaku?
node scripts/sentric/tiket-salin.js 00139G 0013BA    # salin tiket tertentu (lewati yang sudah ada)
node scripts/sentric/tiket-salin.js 00139G --perbarui  # tiket berubah: timpa, salinan lama → .md.bak

# cek salinan mana yang tiketnya sudah berubah di web (tidak menulis; abaikan format & spasi)
ls docs/tiket/*.md | xargs -n1 basename | sed 's/\.md$//' | grep -v README | node scripts/sentric/tiket-salin.js --stdin --perbarui --dry-run

# cek salinan vs deskripsi MCP (dipakai /imp.plan 2b-bis)
node scripts/sentric/tiket-salin.js --banding 00139G --mcp deskripsi-mcp.txt

# isi semua tiket utama test-report yang belum punya salinan
node scripts/sentric/tiket-cakupan.js --kode-saja | node scripts/sentric/tiket-salin.js --stdin
```

- Password tidak disimpan. Sesi (cookie) disimpan di `playwright/.auth/sentric-profile/` — gitignored, **jangan dibagikan**.
- `scripts/sentric/tiket-cakupan.js` menampilkan cakupan salinan terhadap tiket yang dirujuk test-report (`--md <file>` untuk daftar kerja).
- Hasil otomatis tetap diverifikasi `/imp.plan` terhadap awalan deskripsi MCP. Kalau tidak cocok, salin manual.

### Manual

1. Buka tiket di web Sentric (URL ada di DRAFT atau di pesan `/imp.plan`).
2. Salin teks **mulai dari section yang terpotong** (disebut `/imp.plan`, misalnya `Constraint`) sampai akhir tiket, atau salin seluruh tiket.
3. Tempel saat `/imp.plan` bertanya, atau buat file `docs/tiket/<KODE>.md` sendiri dengan format:

```markdown
---
kode: 00139G
url: https://sentric.impstudio.id/ticket/00139G/
judul: "<judul tiket>"
tracker: feature
disalin: YYYY-MM-DD
disalin_oleh: <nama tester>
cakupan: "Constraint (utuh), To Do, Acceptance Criteria"
---

## Constraint
<teks persis dari web>

## To Do
<teks persis dari web>

## Acceptance Criteria
<teks persis dari web>
```

## Aturan

- **Salin persis**, tanpa diringkas atau diperbaiki. Salinan adalah bukti acuan, bukan tafsiran.
- **Mulai dari section yang terpotong.** `/imp.plan` mencocokkan awal section itu dengan versi live untuk memastikan salinan masih sesuai. Kalau tiket sudah berubah, salinan tidak dipakai dan kamu diminta menyalin ulang.
- **Jangan menyimpan** kredensial, token, atau data pribadi orang nyata.
- Salinan **tidak pernah** dikirim balik ke Sentric. Perubahan AC tiket dilakukan lewat web atau `/imp.sentric`, dengan persetujuan.
- AC berformat `[TCxx-P] Given … When … Then …` adalah hasil push QA dari DRAFT. AC seperti itu **tidak** dipakai sebagai acuan independen.
