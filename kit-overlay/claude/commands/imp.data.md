---
description: Test data management — generate fake data realistic pakai @faker-js/faker (locale id_ID default) ke tests/fixtures/data/. List factory available, customize via overrides.
argument-hint: <action> [type|identitas] [count] [--locale=id_ID|en_US|...] [--seed=<number>] [--invalid]
allowed-tools: Read, Write, Edit, Bash, Glob, Task
---

# /imp.data — Test Data Management

Tugas: generate test data realistic pakai `@faker-js/faker`, save ke `tests/fixtures/data/<type>.json`. Helper `tests/support/helpers/data-factory.ts` untuk inline use di spec.

Bahasa komunikasi: **Indonesia**.

## Argumen

`$ARGUMENTS` format:
```
<action> [type] [count] [--locale=<locale>] [--seed=<number>]
```

### Actions

| Action | Args | Output |
|--------|------|--------|
| `init` | (none) | Generate skeleton helper `tests/support/helpers/data-factory.ts` (kalau belum ada) |
| `init identitas` | (none) | Generate `tests/support/helpers/identitas-id.ts` + `tests/support/helpers/run-id.ts` (generator NIK/NPWP/NIB/paspor/BPJS/SIMPONI) |
| `generate <type> <count>` | type (user/product/transaction/dll), count | `tests/fixtures/data/<type>s.json` dengan N entries |
| `generate <identitas-type> <count>` | `persona-pk` / `persona-tka` / `nik` / `npwp` / `paspor`, count | `tests/fixtures/data/<identitas-type>.json` (`{ _meta, data }`) — lihat Langkah 4b |
| `list` | (none) | List factory yang tersedia di helper |
| `clear <type>` | type | Hapus `tests/fixtures/data/<type>s.json` |

### Flags

- `--locale=<locale>` (**default `id_ID`**) — locale faker untuk realistic local data
- `--seed=<number>` (**opsional**) — deterministic seed untuk reproducible data
- `--invalid` (**opsional**, hanya `nik` / `npwp` / `paspor`) — tambah varian negatif (`makeNikInvalid()` dst.) ke output

Contoh:
```
/imp.data init
/imp.data init identitas
/imp.data generate persona-pk 10 --seed=42
/imp.data generate paspor 20 --invalid
/imp.data generate user 100
/imp.data generate product 50 --locale=en_US
/imp.data generate transaction 20 --seed=42
/imp.data list
/imp.data clear user
```

## Asumsi penting

- Aplikasi sudah ter-setup di `/imp.setup`.
- `tests/support/helpers/` folder ada (dibuat saat `/imp.install`).

## Langkah eksekusi

### 1. Pre-check dependency

Cek `@faker-js/faker` ada di `package.json`. Kalau belum:
```bash
pnpm add -D @faker-js/faker
```

### 2. Parse action

Resolve action dari `$ARGUMENTS` token pertama. Validate:
- `init` — tanpa arg → Langkah 3; `init identitas` → Langkah 3b
- `generate` — butuh `<type>` dan `<count>`
- `list` — tidak butuh arg lain
- `clear` — butuh `<type>`

Kalau action invalid → tampilkan format help + abort.

### 3. Action: `init`

Generate file `tests/support/helpers/data-factory.ts` dengan skeleton lengkap dari skill **data-factory-patterns** (load skill itu untuk konten persis — copy as-is, jangan modify).

Kalau file sudah ada → warn user, tanya overwrite atau abort.

Lapor:
```
✅ Helper di-create: tests/support/helpers/data-factory.ts
   Factory tersedia: makeUser, makeProduct, makeTransaction, makeAddress, makeCompany, ...
   
Langkah selanjutnya:
- /imp.data generate user 100   → generate 100 user ke tests/fixtures/data/users.json
- atau import langsung di spec: import { makeUser } from '../support/helpers/data-factory'
```

### 3b. Action: `init identitas`

Generate dua file dari skill **data-factory-patterns** (load skill itu, copy as-is, jangan modify):

| File | Sumber di skill |
|---|---|
| `tests/support/helpers/run-id.ts` | section "Unique Data Convention" → "Pattern unique identifier" |
| `tests/support/helpers/identitas-id.ts` | section "Generator Identitas Indonesia & TKA" (import `uniqueEmail` dari `./run-id`) |

Aturan:
- **`run-id.ts` sudah ada** → JANGAN overwrite (spec lain sudah bergantung padanya). Cukup cek ia meng-export `uniqueEmail`; kalau tidak, lapor dan abort.
- **`identitas-id.ts` sudah ada** → tampilkan diff ringkas vs template, tanya overwrite atau abort.
- Setelah tulis, **smoke check** (wajib, jangan klaim sukses tanpa ini):
  ```bash
  cat > .imp-data-smoke.tmp.ts <<'EOF'
  import * as g from './tests/support/helpers/identitas-id';
  const ok = g.mrzCheckDigit('L898902C3') === '6' && g.luhnCheckDigit('7992739871') === '3'
    && /^\d{16}$/.test(g.makeNik()) && g.makePaspor().mrz[1].length === 44;
  if (!ok) { console.error('SMOKE FAIL'); process.exit(1); }
  console.log('SMOKE OK');
  EOF
  pnpm exec tsx .imp-data-smoke.tmp.ts; STATUS=$?; rm -f .imp-data-smoke.tmp.ts; exit $STATUS
  ```
  Sukses = exit 0 **dan** output memuat `SMOKE OK`. Kalau gagal → lapor output apa adanya; jangan edit template diam-diam.

  **JANGAN pakai `pnpm exec tsx -e "<multi-line>"`** — di Windows shim `.cmd` pnpm memotong argumen di newline pertama: script tidak jalan tapi exit 0 (false success). Selalu lewat file `.tmp.ts` dengan heredoc ber-quote (`<<'EOF'`, juga mencegah ekspansi `$`).

Lapor:
```
✅ Helper identitas siap:
   tests/support/helpers/identitas-id.ts  (baru | di-overwrite)
   tests/support/helpers/run-id.ts        (baru | sudah ada, dipakai)
   Smoke check: OK (ICAO 9303 + Luhn + format NIK/MRZ)

   Generator: makeNik, makeNpwp, makeNib, makePaspor, makeKpj, makeNoBpjsKes,
              makeTelepon, makeNamaPerusahaan, makeSimponi, makePersonaPk, makePersonaTka
   Varian negatif: makeNikInvalid, makeNpwpInvalid, makePasporInvalid

Langkah selanjutnya:
- /imp.data generate persona-pk 10 --seed=42
- atau import di flow: import { makePersonaPk } from '../helpers/identitas-id'
⚠️ Konfirmasi ke dev: server cek checksum NPWP (Luhn) & MRZ? prefix kode billing SIMPONI?
```

### 4. Action: `generate <type> <count>`

Kalau `<type>` salah satu jenis identitas (`persona-pk`, `persona-tka`, `nik`, `npwp`, `paspor`) → **Langkah 4b**, bukan langkah ini.

Validate:
- `<type>` ada di factory list (user, product, transaction, address, company, review, article, creditCard, coordinate)
- Kalau bukan dari list → tampilkan list available + abort
- `<count>` integer ≥ 1, ≤ 10000 (avoid memory bomb)

Generate via inline tsx command:

```bash
LOCALE="${LOCALE:-id_ID}"
SEED="${SEED:-}"
TYPE="<type>"
COUNT=<count>
OUTPUT="tests/fixtures/data/${TYPE}s.json"

mkdir -p tests/fixtures/data

pnpm exec tsx -e "
import { faker, Faker, ${LOCALE}, en } from '@faker-js/faker';
import { writeFileSync } from 'fs';
import { make${Type} } from './tests/support/helpers/data-factory';

const customFaker = new Faker({ locale: [${LOCALE}, en] });
${SEED ? \`customFaker.seed(${SEED});\` : ''}

const data = Array.from({ length: ${COUNT} }, () => make${Type}());
writeFileSync('${OUTPUT}', JSON.stringify(data, null, 2) + '\\n');
console.log(\`Generated \${data.length} ${TYPE} → ${OUTPUT}\`);
"
```

⚠️ **Windows**: `pnpm exec tsx -e "<multi-line>"` di atas terpotong di newline pertama oleh shim `.cmd` pnpm — tidak ada yang jalan tapi exit 0. Jalankan isi script yang sama lewat file `.imp-data-gen.tmp.ts` + heredoc `<<'EOF'` (pola Langkah 4b), lalu hapus filenya. Verifikasi file output benar-benar ada sebelum lapor sukses.

Kalau `make<Type>` factory belum ada di helper → tampilkan: "Factory `make<Type>` tidak ditemukan. Jalankan `/imp.data init` dulu, atau tambah factory custom di `tests/support/helpers/data-factory.ts`."

Lapor:
```
✅ Generated 100 user → tests/fixtures/data/users.json (id_ID locale)
   Total size: 45 KB
   
Sample (first entry):
{
  "id": "550e8400-...",
  "name": "Budi Santoso",
  "email": "Budi.Santoso@example.com",
  ...
}

Pakai di spec:
  import users from '../fixtures/data/users.json';
```

### 4b. Action: `generate <identitas-type> <count>`

Pre-check: `tests/support/helpers/identitas-id.ts` ada. Kalau belum → "Jalankan `/imp.data init identitas` dulu." + abort.

Validate `<count>` integer 1–1000 (persona besar jarang perlu; batasi supaya fixture tetap terbaca di review).

| `<identitas-type>` | Factory per entry | `--invalid` menambah | Output |
|---|---|---|---|
| `persona-pk` | `makePersonaPk({ label: 'fixture' })` | — (abaikan flag, beri warning) | `tests/fixtures/data/persona-pk.json` |
| `persona-tka` | `makePersonaTka({ label: 'fixture' })` | — (abaikan flag, beri warning) | `tests/fixtures/data/persona-tka.json` |
| `nik` | `makeNik()` | `invalid: makeNikInvalid()` | `tests/fixtures/data/nik.json` |
| `npwp` | `makeNpwp()` | `invalid: makeNpwpInvalid()` | `tests/fixtures/data/npwp.json` |
| `paspor` | `makePaspor()` | `invalid: makePasporInvalid()` | `tests/fixtures/data/paspor.json` |

Seed **wajib lewat `seedIdentitas()`** (bukan `new Faker().seed()` — instance itu tidak dipakai generator):

```bash
cat > .imp-data-gen.tmp.ts <<'EOF'
import { writeFileSync, mkdirSync } from 'fs';
import * as g from './tests/support/helpers/identitas-id';

const TYPE = '<identitas-type>';
const COUNT = <count>;
const SEED = <seed atau undefined>;
const INVALID = <true|false>;
if (SEED !== undefined) g.seedIdentitas(SEED);

const factory = {
  'persona-pk': () => g.makePersonaPk({ label: 'fixture' }),
  'persona-tka': () => g.makePersonaTka({ label: 'fixture' }),
  nik: () => g.makeNik(),
  npwp: () => g.makeNpwp(),
  paspor: () => g.makePaspor(),
}[TYPE]!;
const invalid = { nik: g.makeNikInvalid, npwp: g.makeNpwpInvalid, paspor: g.makePasporInvalid }[TYPE as 'nik'];

const out = {
  _meta: {
    generator: 'tests/support/helpers/identitas-id.ts',
    type: TYPE, count: COUNT, seed: SEED ?? null, generatedAt: new Date().toISOString(),
    catatan: 'SINTETIS (UU 27/2022) — format valid, bukan data orang nyata. Hanya untuk staging.',
  },
  data: Array.from({ length: COUNT }, factory),
  ...(INVALID && invalid ? { invalid: invalid() } : {}),
};
mkdirSync('tests/fixtures/data', { recursive: true });
writeFileSync('tests/fixtures/data/' + TYPE + '.json', JSON.stringify(out, null, 2) + '\n');
console.log('Generated ' + COUNT + ' ' + TYPE);
EOF
pnpm exec tsx .imp-data-gen.tmp.ts; STATUS=$?; rm -f .imp-data-gen.tmp.ts; exit $STATUS
```

Sukses = exit 0 **dan** output `Generated <count> <type>` **dan** file JSON ada. Ganti placeholder `<…>` di file sementara sebelum run.

Aturan khusus jenis identitas:
- **Format output `{ _meta, data, invalid? }`**, bukan array polos — `_meta` mencatat seed & penanda sintetis. Spec membaca `.data`.
- **Email di fixture JSON TIDAK unik per run** — `uniqueEmail()` dievaluasi sekali saat generate. Fixture persona **hanya** untuk TC READ / validasi format / negatif. TC yang POST (registrasi, buat akun) WAJIB memanggil `makePersonaPk()` langsung di flow supaya email/NIB/NPWP baru tiap run. Tulis peringatan ini di laporan.
- Tanggal (`lahir`, `terbit`, `berakhir`) ter-serialisasi jadi string ISO — konsumen wajib `new Date(...)` sebelum hitung.
- Fixture tracked by default (sintetis), tapi **tanya user dulu** kalau `count` > 100 — diff besar di review.

Lapor:
```
✅ Generated 10 persona-pk → tests/fixtures/data/persona-pk.json (seed 42)
   Sample: { nama: "PT Uji …", nib: "…", npwp: { npwp15: "…", … }, admin: { nik: "…" } }
⚠️ Email/NIB di fixture tetap sama antar run — untuk TC POST panggil makePersonaPk() di flow.

Pakai di spec:
  import fixture from '../fixtures/data/persona-pk.json';
  const pk = fixture.data[0];
```

### 5. Action: `list`

Read `tests/support/helpers/data-factory.ts` dan extract semua function yang export (pattern `export function make...`).

Lapor:
```
📋 Factory yang tersedia di tests/support/helpers/data-factory.ts:

  makeUser()           — User Indonesia (nama, email, phone, alamat)
  makeProduct()        — Product dengan harga IDR
  makeTransaction()    — Transaction dengan items + status
  makeAddress()        — Indonesian address (jalan, kota, provinsi)
  makeCompany()        — Company info
  makeReview()         — Product review dengan rating + comment
  makeArticle()        — Article/post dengan Lorem Ipsum
  makeCreditCard()     — Fake credit card (form testing)
  makeCoordinate()     — Lat/lng (Indonesia bounds)

📋 Generator identitas di tests/support/helpers/identitas-id.ts (kalau ada — export function make...):

  makeNik() / makeNikInvalid()        — NIK 16 digit + varian negatif
  makeNpwp() / makeNpwpInvalid()      — NPWP 15 (Luhn) & 16 digit + varian negatif
  makeNib()                           — NIB 13 digit
  makePaspor() / makePasporInvalid()  — Paspor TKA + MRZ TD3 (ICAO 9303)
  makeKpj() / makeNoBpjsKes()         — BPJS TK 11 / BPJS Kes 13 digit
  makeTelepon() / makeNamaPerusahaan() / makeSimponi()
  makePersonaPk() / makePersonaTka()  — persona konsisten lintas field
  (belum ada → /imp.data init identitas)

Generated fixtures:
  tests/fixtures/data/users.json (100 entries, 45 KB)
  tests/fixtures/data/products.json (50 entries, 22 KB)

Generate baru:
  /imp.data generate <type> <count>
```

### 6. Action: `clear <type>`

Hapus `tests/fixtures/data/<type>s.json` (kalau ada).

Konfirmasi user dulu sebelum delete:
```
⚠️ Hapus tests/fixtures/data/users.json (100 entries)? [y/N]
```

Lapor:
```
✅ tests/fixtures/data/users.json dihapus
   atau (kalau file tidak ada): ⚠️ tests/fixtures/data/users.json tidak ditemukan, skip
```

### 7. Update state file (kalau init/generate)

Tambah info ke `.ai-driven-development/qa.md`:
```yaml
data_factory:
  initialized: true
  initialized_at: {ISO date}
  fixtures_generated: [users, products, persona-pk, ...]
  identitas_initialized: true   # setelah init identitas sukses + smoke OK
  default_locale: id_ID
```

Aturan: merge (pertahankan key lain), append `fixtures_generated` (deduplicate).

## Aturan
- **Locale default `id_ID`** — generate data realistic untuk Indonesia.
- **No real PII** — faker pakai domain `@example.com`, fake phone, dll. JANGAN pernah replace dengan real data.
- **Fixtures TRACKED** by default — `tests/fixtures/data/*.json` boleh ke-commit (bukan secret). Kalau user mau gitignore, tambah manual.
- **Out-of-scope**: kit cuma generate JSON fixtures. **Seed/reset database** tidak di-handle — user setup endpoint khusus di aplikasi (mis. `POST /test/seed`) dan integrate manual.
- **Memory safe**: max 10000 per generate, supaya tidak OOM di CI dengan resource terbatas.
- **Idempotent**: re-run `/imp.data generate user 100` overwrite `users.json` (bukan append). Kalau user mau preserve, run `clear` dulu lalu rename.
