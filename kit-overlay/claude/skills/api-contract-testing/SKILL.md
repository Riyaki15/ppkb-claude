---
name: api-contract-testing
description: Pola contract testing API (status, header, JSON Schema respons & error, matriks auth per role, deteksi breaking change) pakai Playwright APIRequestContext + Ajv, dengan pemetaan OWASP API Security Top 10 2023. Pakai SETELAH suite functional stabil, saat ada kontrak API dari dev (OpenAPI) atau kontrak integrasi tertulis (SIMPONI, OSS, Imigrasi).
---

# API Contract Testing

Test functional (E2E) membuktikan **alur pengguna** jalan. Contract test membuktikan **bentuk komunikasi** FE ↔ BE ↔ sistem eksternal tidak berubah diam-diam: status code, header, field wajib, tipe, nilai enum status, dan format error. Bug kontrak biasanya baru terlihat di E2E sebagai "tombol tidak bereaksi". Contract test menangkapnya lebih dulu, dengan pesan yang tepat.

Pola dasar `APIRequestContext` (auth per role, `maxRedirects: 0`, CSRF) ada di skill `playwright-authoring` section "C. API langsung". Skill ini menambah **validasi skema dan aturan kontrak**.

## Prasyarat — "suite stabil"

Jangan mulai sebelum semua ini terpenuhi:

1. **Semua P1** (skill `risk-based-prioritization`) Pass di **2 run berturut-turut** dengan `--retries=0`.
2. **Sumber kontrak tersedia** (tabel di bawah). Tanpa kontrak, contract test hanya merekam perilaku saat ini. Itu baru dugaan, bukan kontrak.
3. Endpoint, metode, dan versi API sudah dikonfirmasi dev. Jangan menebak path dari DevTools lalu menyebutnya kontrak.

## Sumber kontrak (urut prioritas)

| Prioritas | Sumber | Status di report |
|---|---|---|
| 1 | **OpenAPI / Swagger** resmi dari dev (versi + tanggal) | `Kontrak resmi` |
| 2 | **Kontrak integrasi tertulis**: probis §20 SIMPONI (`billingcode_v4`, `inquirybilling_v2`, `activeinquiry_v2`), kode error mock prototipe (analisa prototipe §8) | `Kontrak dokumen` + rujukan § |
| 3 | Respons yang direkam dari staging lalu **dikonfirmasi dev** | `Kontrak inferensi — dikonfirmasi <nama>, <tanggal>` |
| ✗ | Respons yang direkam tanpa konfirmasi | **Bukan kontrak** — boleh dijadikan *snapshot* perubahan, tapi tidak boleh menghasilkan Fail "melanggar kontrak" |

## Struktur

```
tests/contracts/
├── schemas/                          # JSON Schema draft 2020-12, satu file per resource/respons
│   ├── error.schema.json             # amplop error bersama (WAJIB ada)
│   ├── pendaftar-list.schema.json
│   └── pendaftar-detail.schema.json
└── 0003-verifikasi-akun-contract.spec.ts   # NNNN = test functional yang endpoint-nya diuji
tests/support/helpers/contract.ts     # lazy-create
```

Dependency (tambahkan saat contract test pertama dibuat): `pnpm add -D ajv ajv-formats`.

## Helper

```typescript
// tests/support/helpers/contract.ts
//
// Validasi kontrak respons API: status, content-type, JSON Schema (Ajv, draft 2020-12).
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { expect, type APIResponse } from '@playwright/test';
import { readFileSync, readdirSync } from 'fs';
import path from 'path';

const SCHEMA_DIR = path.resolve('tests/contracts/schemas');
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
// Daftarkan semua schema supaya $ref antar-file (mis. error.schema.json) bisa di-resolve
for (const f of readdirSync(SCHEMA_DIR).filter((n) => n.endsWith('.schema.json'))) {
  ajv.addSchema(JSON.parse(readFileSync(path.join(SCHEMA_DIR, f), 'utf8')), f);
}

export async function expectContract(
  res: APIResponse,
  opts: { status: number; schema: string; contentType?: RegExp },
): Promise<unknown> {
  expect(res.status(), `${res.url()} → status`).toBe(opts.status);
  expect(res.headers()['content-type'] ?? '', `${res.url()} → content-type`).toMatch(opts.contentType ?? /application\/json/);
  const body = await res.json();
  const validate = ajv.getSchema(opts.schema);
  if (!validate) throw new Error(`Schema ${opts.schema} tidak ada di ${SCHEMA_DIR}`);
  expect(validate(body), `${opts.schema}:\n${ajv.errorsText(validate.errors, { separator: '\n' })}`).toBe(true);
  return body;
}
```

Contoh schema dengan enum status dari probis/prototipe, dan field sensitif yang dikunci:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "pendaftar-detail.schema.json",
  "type": "object",
  "required": ["id", "status", "pemberiKerja", "pemohon"],
  "properties": {
    "id": { "type": "string" },
    "status": { "enum": ["Menunggu Verifikasi", "Perlu Perbaikan", "Aktif"] },
    "catatanPerbaikan": { "type": ["string", "null"], "minLength": 10, "maxLength": 1000 },
    "pemberiKerja": { "type": "object", "required": ["nama", "npwp", "nib"] },
    "pemohon": {
      "type": "object",
      "required": ["nama", "email"],
      "properties": {
        "nama": { "type": "string" },
        "email": { "type": "string", "format": "email" }
      },
      "additionalProperties": false
    }
  }
}
```

> Dengan `additionalProperties: false`, **setiap** field yang boleh ada wajib tercantum di `properties`, termasuk yang sudah ada di `required`. Field yang hanya ada di `required` akan dianggap "tambahan" dan respons valid ikut ditolak.
>
> Nilai enum dan nama field di contoh ini **ilustrasi**. Ambil nilai sebenarnya dari OpenAPI/dev. Contoh: label status prototipe "Perbaikan data yang diminta oleh Verifikator" berbeda dengan "Perlu Perbaikan" di 0013LP, dan selisih itu sendiri adalah temuan kontrak.

## Yang diuji per endpoint

| Aspek | Aturan | TC |
|---|---|---|
| Status & content-type | Sesuai kontrak per skenario (200/201/204, 400/401/403/404/409/422) | P |
| Skema respons sukses | Field wajib ada, tipe benar, enum status valid, format (date-time, email) | P |
| **Amplop error** | Semua 4xx memakai `error.schema.json` yang sama (mis. `{ code, message, errors[] }`), tanpa stack trace/SQL | N |
| Validasi request | Payload tidak valid → 4xx terdokumentasi, **bukan 500** (500 = OWASP A10:2025) | N |
| Matriks auth | Tiap endpoint × role (storageState per role) → 2xx / 401 / 403 sesuai RBAC probis §12 | N |
| Paging & filter | Metadata paging konsisten; filter status hanya mengembalikan status itu | P/E |
| Idempoten | PUT/aksi ulang tidak menggandakan data; aksi dari status salah → 409 (BRP-140) | E |
| Kontrak integrasi | SIMPONI/OSS/Imigrasi **hanya ke simulator/mock staging** (BRP-122): field, urutan, kode respons sesuai probis §20 | P/N |

## Breaking change

Bandingkan schema/OpenAPI versi lama vs baru saat dev merilis perubahan:

| Perubahan | Breaking? |
|---|---|
| Hapus field, atau field opsional jadi wajib di **request** | ✅ Breaking |
| Hapus field / ganti tipe di **respons** | ✅ Breaking |
| Persempit enum respons (status dihapus/diganti nama) | ✅ Breaking — FE yang memfilter status lama rusak |
| Tambah field opsional di respons | ❌ Aman (FE wajib toleran) |
| Tambah nilai enum di respons | ⚠️ Berisiko — FE dengan `switch` tanpa default bisa gagal |

Respons **tidak** dikunci `additionalProperties: false` secara umum (supaya penambahan field tidak memecah test). Pengecualian: **objek yang memuat data pribadi** (pemohon, operator, TKA), karena field baru di sana bisa berarti kebocoran (NIK, password hash). Itu masuk OWASP API3.

## Pemetaan OWASP API Security Top 10 (2023)

| Kode | Risiko | Cek di contract test |
|---|---|---|
| API1 | Broken Object Level Authorization | Resource milik PK lain → 403/404, body tidak memuat data |
| API2 | Broken Authentication | Tanpa/expired token → 401 (pakai `maxRedirects: 0`) |
| API3 | Broken Object Property Level Authorization | Respons tidak memuat field di luar schema untuk objek data pribadi; field read-only di request (status, role) ditolak/diabaikan |
| API4 | Unrestricted Resource Consumption | `limit`/`pageSize` besar dibatasi; upload di atas batas ditolak (koordinasi dengan load test) |
| API5 | Broken Function Level Authorization | Endpoint aksi petugas (setujui, TTE) ditolak untuk role PK |
| API6 | Unrestricted Access to Sensitive Business Flows | Alur bayar/terbit tidak bisa dilompati lewat API langsung (DIO-X-02) |
| API8 | Security Misconfiguration | Header keamanan & CORS di respons API |
| API9 | Improper Inventory Management | Endpoint yang ada di staging tapi tidak di OpenAPI → temuan |

API7 (SSRF) dan API10 (Unsafe Consumption of APIs) biasanya butuh akses sisi server. Catat sebagai rekomendasi untuk `/imp.security`.

## Konvensi

- Test ID: `CT<NN>-<P|N|E>`, misalnya `CT03-N Amplop error 422 saat catatan < 10 karakter`. Tag prioritas `@p1`/`@p2` tetap dipakai.
- Data uji dari `identitas-id.ts` (aturan 8a `/imp.implement`). Data orang nyata dilarang.
- Contract test **tidak** menggantikan E2E. TC Positive pengguna tetap lewat UI.
- Laporan: `results/contracts/<kode>-<fitur>-contract/contract-report.md` dengan struktur dari command `/imp.contract` Langkah 8 (bukan test-report functional — validatornya mewajibkan H1 Functionality). Section `## Sumber Kontrak` wajib menyebut prioritas sumber + versi/§/konfirmasi.

## Anti-pattern

| ❌ Jangan | ✅ Lakukan |
|---|---|
| Merekam respons staging lalu menyebutnya kontrak | Konfirmasi ke dev; tanpa konfirmasi = snapshot, bukan kontrak |
| `additionalProperties: false` di semua schema | Hanya untuk objek data pribadi |
| Hanya menguji jalur 200 | Amplop error 4xx dan "tidak pernah 500 untuk input salah" sama pentingnya |
| Memanggil SIMPONI/OSS asli dari test | Simulator/mock staging saja |
| Assert pesan error lengkap kata per kata | Assert `code` + schema; pesan boleh berubah redaksi |
