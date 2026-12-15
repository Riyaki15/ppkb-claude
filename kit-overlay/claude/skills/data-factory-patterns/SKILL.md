---
name: data-factory-patterns
description: Pattern test data generation pakai @faker-js/faker — factory pattern untuk user, product, transaction, dll., plus generator identitas Indonesia/TKA format valid (NIK, NPWP 15/16, NIB, MRZ paspor ICAO, BPJS, SIMPONI) beserta varian negatif. Pakai saat menjalankan `/imp.data generate <type> <count>` atau saat test butuh data realistic.
---

# Test Data Factory Patterns

Skill ini berisi pattern untuk generate test data realistic pakai **@faker-js/faker** (industry standard, mature, locale support termasuk `id_ID`).

## Dependency

```bash
pnpm add -D @faker-js/faker
```

## Locale Default

Default kit pakai **`id_ID`** (Indonesia) — names, addresses, phone numbers terlihat lokal. Override via flag `--locale=<locale>` di `/imp.data`.

Locales available: `id_ID`, `en_US`, `en_GB`, `de`, `fr`, `ja`, `zh_CN`, dll. Lihat [faker locales](https://fakerjs.dev/guide/localization.html).

## Helper File: `tests/support/helpers/data-factory.ts`

Generate sekali via `/imp.data generate`, atau import langsung di spec.

```typescript
// tests/support/helpers/data-factory.ts
import { faker, Faker, id_ID, en } from '@faker-js/faker';

const customFaker = new Faker({ locale: [id_ID, en] });

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: customFaker.string.uuid(),
    name: customFaker.person.fullName(),
    email: customFaker.internet.email(),
    phone: customFaker.phone.number(),
    address: {
      street: customFaker.location.streetAddress(),
      city: customFaker.location.city(),
      province: customFaker.location.state(),
      postalCode: customFaker.location.zipCode(),
    },
    role: customFaker.helpers.arrayElement(['admin', 'user', 'guest']),
    createdAt: customFaker.date.recent({ days: 30 }).toISOString(),
    ...overrides,
  };
}

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: customFaker.string.uuid(),
    name: customFaker.commerce.productName(),
    description: customFaker.commerce.productDescription(),
    price: parseFloat(customFaker.commerce.price({ min: 10000, max: 1000000 })),
    sku: customFaker.string.alphanumeric(10).toUpperCase(),
    stock: customFaker.number.int({ min: 0, max: 100 }),
    category: customFaker.commerce.department(),
    ...overrides,
  };
}

export function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: customFaker.string.uuid(),
    userId: customFaker.string.uuid(),
    items: Array.from({ length: customFaker.number.int({ min: 1, max: 5 }) }, () => ({
      productId: customFaker.string.uuid(),
      quantity: customFaker.number.int({ min: 1, max: 10 }),
      price: parseFloat(customFaker.commerce.price({ min: 10000, max: 500000 })),
    })),
    total: customFaker.number.int({ min: 100000, max: 5000000 }),
    status: customFaker.helpers.arrayElement(['pending', 'paid', 'shipped', 'delivered', 'cancelled']),
    paymentMethod: customFaker.helpers.arrayElement(['transfer', 'credit_card', 'e-wallet', 'cod']),
    createdAt: customFaker.date.recent({ days: 90 }).toISOString(),
    ...overrides,
  };
}

// Generic batch helper
export function makeBatch<T>(factory: () => T, count: number): T[] {
  return Array.from({ length: count }, () => factory());
}

// Type definitions
interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: { street: string; city: string; province: string; postalCode: string };
  role: 'admin' | 'user' | 'guest';
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  stock: number;
  category: string;
}

interface Transaction {
  id: string;
  userId: string;
  items: Array<{ productId: string; quantity: number; price: number }>;
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: 'transfer' | 'credit_card' | 'e-wallet' | 'cod';
  createdAt: string;
}
```

## Common Factories Library

Pre-built factory yang bisa user pakai langsung:

| Factory | Output |
|---------|--------|
| `makeUser()` | User dengan nama, email, alamat lokal Indonesia |
| `makeProduct()` | Product dengan harga IDR realistic |
| `makeTransaction()` | Transaction dengan items, status, payment method |
| `makeAddress()` | Indonesian address (jalan, kota, provinsi, kode pos) |
| `makeCompany()` | Company info |
| `makeReview()` | Product review dengan rating + comment |
| `makeArticle()` | Article/post dengan title + body Lorem Ipsum |
| `makeCreditCard()` | Fake credit card (untuk test form, JANGAN pakai real CC) |
| `makeCoordinate()` | Lat/lng (default Indonesia bounds) |
| `makeNik()`, `makeNpwp()`, `makePaspor()`, `makePersonaPk()`, … | Identitas Indonesia/TKA format valid + varian negatif (section "Generator Identitas Indonesia & TKA") |

## Aturan Generate

1. **Deterministic dengan seed** — pakai `customFaker.seed(42)` di awal kalau perlu reproducible test data
2. **Override pattern** — semua factory accept `overrides: Partial<T>` untuk customize spesifik field
3. **Batch helper** — pakai `makeBatch(makeUser, 100)` untuk generate 100 user
4. **Realistic constraint** — price minimum 10000 (Rp), bukan 0.01. Phone number format Indonesia (08xx-xxxx-xxxx).
5. **No real PII** — never generate real email/phone yang bisa kirim spam ke orang real. Faker sudah handle (pakai domain `@example.com`, dll).

## Output Format untuk `/imp.data generate`

Generate ke `tests/fixtures/data/<type>.json`:

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Budi Santoso",
    "email": "Budi.Santoso@example.com",
    ...
  }
]
```

Filename convention: `<type>.json` di `tests/fixtures/data/`. Contoh:
- `tests/fixtures/data/users.json`
- `tests/fixtures/data/products.json`
- `tests/fixtures/data/transactions.json`

## Aturan Penting

- **Gitignored**: `tests/fixtures/data/*.json` **boleh tracked** (bukan secret, generated data). User decide. Default: tracked.
- **Locale konsisten**: 1 project pakai 1 locale primary. Kalau multi-locale, generate ke folder terpisah (`data/id_ID/`, `data/en_US/`).
- **Seed control**: kalau test butuh data konsisten antar run, simpan seed di `tests/fixtures/data/.seed`.
- **Out-of-scope**: kit ini cuma generate **fixtures** (JSON file). Seed/reset database **tidak** di-handle — user load manual via UI atau tambah API endpoint khusus di aplikasi (mis. `POST /test/seed`).

## Unique Data Convention — WAJIB untuk data POST ke aplikasi

Test yang **POST data** ke aplikasi (registrasi user, buat transaksi, upload file) **WAJIB pakai unique prefix/suffix** supaya:

1. Run berulang tidak collide (mis. "email sudah terdaftar").
2. Data residual di staging tidak block test berikutnya.
3. Cleanup batch (lihat skill `playwright-authoring` section "Test data lifecycle" Opsi 4) bisa target test data berdasarkan prefix.

### Pattern unique identifier

Bikin helper `tests/support/helpers/run-id.ts` (lazy-create saat first POST-test di-generate):

```typescript
// tests/support/helpers/run-id.ts
//
// Generate unique RUN_ID per test invocation supaya data POST ke aplikasi
// tidak collide dengan run sebelumnya / sesi paralel lain.
//
// Format: <timestamp>-<random-suffix>
//   - timestamp = Date.now() (millisecond, unique per process start)
//   - random-suffix = 6-char hex (untuk safety kalau ada parallel worker
//     yang start di millisecond yang sama)

const RUN_ID = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

export const TEST_PREFIX = "qa";

export function uniqueEmail(label?: string): string {
  return `${TEST_PREFIX}-${label || "user"}-${RUN_ID}@test.local`;
}

export function uniqueUsername(label?: string): string {
  return `${TEST_PREFIX}_${label || "user"}_${RUN_ID}`;
}

export function uniqueName(label?: string): string {
  return `QA Test ${label || ""} ${RUN_ID}`.trim();
}

export function uniqueId(prefix: string): string {
  return `${prefix}-${RUN_ID}`;
}

export { RUN_ID };
```

### Aturan ketat

1. **Email/username yang POST ke aplikasi WAJIB pakai `uniqueEmail()` / `uniqueUsername()`** — bukan literal hardcoded.
2. **Prefix `qa-` (atau project-specific) WAJIB** — supaya cleanup script bisa filter "semua data dengan prefix qa-".
3. **Domain `@test.local` (atau `@example.com`)** untuk email — pastikan domain TIDAK valid supaya email service tidak coba kirim email ke alamat fiksi (avoid bouncing).
4. **JANGAN pakai faker.internet.email() langsung** untuk data POST — faker generate random email tanpa prefix qa-, susah di-track + bisa nyerempet domain real.
5. **Boleh pakai faker** untuk data lain (nama, alamat, phone) — yang tidak unique constraint.

Contoh integration di TC helper (file flow `tests/support/flows/<entity>.flows.ts`):

```typescript
// tests/support/flows/login.flows.ts
import { uniqueEmail, uniqueUsername } from '../helpers/run-id';
import { makeUser } from '../helpers/data-factory';

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const user = makeUser({
    email: uniqueEmail('login'),       // override faker dengan unique
    username: uniqueUsername('login'),
  });

  await args.page.getByLabel('Email').fill(user.email);
  // ...

  // Export ID supaya cleanup helper bisa target
  if (args.ctx) {
    args.ctx.createdEmails ??= [];
    (args.ctx.createdEmails as string[]).push(user.email);
  }
}
```

## Generator Identitas Indonesia & TKA

`faker` `id_ID` hanya menghasilkan nama, alamat, dan telepon. Faker tidak tahu NIK, NPWP, NIB, MRZ paspor, BPJS, atau SIMPONI. Helper di bawah menghasilkan nilai **sintetis tetapi berformat valid** (pola, panjang, checksum) sesuai syarat R1–R5 di dokumen acuan peran `data_uji` (`node scripts/lib/kit-config.js --doc data_uji`; TKA Online §2), dan varian negatifnya sesuai §9.2.

File: `tests/support/helpers/identitas-id.ts` (**lazy-create**). Helper ini membutuhkan `run-id.ts` (lihat "Unique Data Convention").

| Generator | Format | Varian negatif |
|---|---|---|
| `makeNik()` | 16 digit: Kab/Kota (4) + Kec (2) + DDMMYY (tanggal +40 untuk perempuan) + urut `9xxx` | `makeNikInvalid()`: 15/17 digit, bulan 13, tanggal 32, huruf, kosong |
| `makeNpwp()` | 15 digit lama (`99.999.999.9-999.999`, check digit Luhn) + 16 digit baru (badan = `0`+15; pribadi = NIK) | `makeNpwpInvalid()`: 14/16/17 digit, huruf, kosong |
| `makeNib()` | 13 digit | Status aktif/tidak aktif ditentukan mock OSS, bukan format |
| `makePaspor()` | Identitas TKA + MRZ TD3 2×44 dengan check digit ICAO 9303 | `makePasporInvalid()`: berakhir < terbit, kedaluwarsa, check digit salah |
| `makeKpj()` / `makeNoBpjsKes()` | KPJ 11 digit / BPJS Kesehatan 13 digit | — |
| `makeTelepon()` | `08xx…` lokal + E.164 `+62…` | — |
| `makeNamaPerusahaan()` | `PT Uji …`, maksimal 50 karakter (nama wajib bayar SIMPONI, VRP-035) | — |
| `makeSimponi()` | Kode billing 15, NTPN 16, NTB 12 | — |
| `makePersonaPk()` / `makePersonaTka()` | Satu set identitas yang saling konsisten (R2) | — |

```typescript
// tests/support/helpers/identitas-id.ts
//
// Generator identitas Indonesia & TKA — SINTETIS tapi format valid (pola, panjang, checksum).
// Spesifikasi: dokumen acuan peran data_uji di qa-kit.config.json (TKA Online: §2 R1–R5, §9.2).
// UU 27/2022: JANGAN isi dengan data orang nyata; JANGAN kirim ke endpoint produksi.

import { Faker, id_ID, en } from '@faker-js/faker';
import { uniqueEmail } from './run-id';

export const fkId = new Faker({ locale: [id_ID, en] });
export const fkEn = new Faker({ locale: [en] });

/** Reproducible: panggil sekali di awal generator / spec. */
export function seedIdentitas(seed: number): void {
  fkId.seed(seed);
  fkEn.seed(seed);
}

const pad = (n: number, len: number): string => String(n).padStart(len, '0');
const digits = (len: number): string =>
  fkId.string.numeric({ length: len, allowLeadingZeros: true });
const yymmdd = (d: Date): string =>
  pad(d.getFullYear() % 100, 2) + pad(d.getMonth() + 1, 2) + pad(d.getDate(), 2);
const addYears = (d: Date, n: number): Date => {
  const r = new Date(d);
  r.setFullYear(r.getFullYear() + n);
  return r;
};
const addDays = (d: Date, n: number): Date => new Date(d.getTime() + n * 86_400_000);

// === WILAYAH ===

/** Kode Kab/Kota Kemendagri yang sudah dipakai persona dataDummy. Oracle utama: master wilayah staging. */
export const KAB_KOTA = {
  '3174': 'Kota Jakarta Selatan',
  '3275': 'Kota Bekasi',
  '3215': 'Kab. Karawang',
  '3273': 'Kota Bandung',
  '3578': 'Kota Surabaya',
  '2171': 'Kota Batam',
} as const;
export type KodeKabKota = keyof typeof KAB_KOTA;

// === NIK ===

export interface NikOptions {
  kabKota?: KodeKabKota;
  /** 2 digit kecamatan. Default acak 01–10 — cek master wilayah bila server memvalidasi kecamatan. */
  kecamatan?: string;
  lahir?: Date;
  perempuan?: boolean;
}

/** NIK 16 digit. Nomor urut 9xxx = penanda uji (mengurangi, tidak menghilangkan, peluang bentrok NIK nyata). */
export function makeNik(o: NikOptions = {}): string {
  const kab = o.kabKota ?? fkId.helpers.objectKey(KAB_KOTA);
  const kec = o.kecamatan ?? pad(fkId.number.int({ min: 1, max: 10 }), 2);
  const lahir = o.lahir ?? fkId.date.birthdate({ mode: 'age', min: 21, max: 55 });
  const dd = lahir.getDate() + (o.perempuan ? 40 : 0);
  const tgl = pad(dd, 2) + pad(lahir.getMonth() + 1, 2) + pad(lahir.getFullYear() % 100, 2);
  return `${kab}${kec}${tgl}${fkId.number.int({ min: 9000, max: 9999 })}`;
}

export function makeNikInvalid(base = makeNik()) {
  return {
    kurang15: base.slice(0, 15),
    lebih17: `${base}9`,
    bulan13: `${base.slice(0, 8)}13${base.slice(10)}`,
    tanggal32: `${base.slice(0, 6)}32${base.slice(8)}`,
    huruf: `${base.slice(0, 15)}A`,
    kosong: '',
  };
}

// === NPWP ===

/** Check digit Luhn (mod 10) untuk payload digit. */
export function luhnCheckDigit(payload: string): string {
  let sum = 0;
  [...payload].reverse().forEach((c, i) => {
    let n = Number(c);
    if (i % 2 === 0) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  });
  return String((10 - (sum % 10)) % 10);
}

export const formatNpwp15 = (v: string): string =>
  v.replace(/^(\d{2})(\d{3})(\d{3})(\d)(\d{3})(\d{3})$/, '$1.$2.$3.$4-$5.$6');

export interface Npwp {
  npwp15: string;
  npwp16: string;
  format15: string;
}

/**
 * NPWP 15 digit: 2 kode jenis WP + 6 urut + 1 check digit + 3 KPP + 3 status (000 = pusat).
 * NPWP 16 digit (PMK 112/2022): badan = '0' + 15 digit; orang pribadi = NIK.
 */
export function makeNpwp(
  o: { jenis?: 'badan' | 'pribadi'; nik?: string; kpp?: string; cabang?: string } = {},
): Npwp {
  const pribadi = o.jenis === 'pribadi';
  const kodeJenis = fkId.helpers.arrayElement(pribadi ? ['07', '08', '09'] : ['01', '02', '03']);
  const awal = kodeJenis + digits(6);
  const npwp15 = awal + luhnCheckDigit(awal) + (o.kpp ?? digits(3)) + (o.cabang ?? '000');
  const npwp16 = pribadi ? (o.nik ?? makeNik()) : `0${npwp15}`;
  return { npwp15, npwp16, format15: formatNpwp15(npwp15) };
}

export function makeNpwpInvalid(base = makeNpwp().npwp15) {
  return {
    kurang14: base.slice(0, 14),
    lebih16Lama: `${base}9`, // 16 digit tapi bukan '0' + 15 digit / NIK
    lebih17: `${base}99`,
    huruf: `${base.slice(0, 14)}X`,
    kosong: '',
  };
}

// === NIB, BPJS, TELEPON, PERUSAHAAN ===

/** 13 digit. Tidak ada checksum publik — aktif/tidak aktif ditentukan mock OSS. */
export const makeNib = (): string => `${fkId.number.int({ min: 1, max: 9 })}${digits(12)}`;
export const makeKpj = (): string => digits(11);
export const makeNoBpjsKes = (): string => `000${digits(10)}`;

export function makeTelepon(): { lokal: string; e164: string } {
  const operator = fkId.helpers.arrayElement(['11', '12', '13', '21', '52', '57', '77', '81', '95']);
  const lokal = `08${operator}${digits(8)}`;
  return { lokal, e164: `+62${lokal.slice(1)}` };
}

/** Penanda uji "PT Uji …" (R5). ≤ 50 karakter — juga dipakai sebagai nama wajib bayar SIMPONI (VRP-035). */
export function makeNamaPerusahaan(bentuk = 'PT'): string {
  const akhiran = fkId.helpers.arrayElement(['Nusantara', 'Sejahtera', 'Mandiri', 'Abadi', 'Teknik']);
  return `${bentuk} Uji ${fkId.person.lastName()} ${akhiran}`.slice(0, 50);
}

// === PASPOR + MRZ TD3 (ICAO 9303) ===

export const NEGARA_TKA = ['AUS', 'CHN', 'JPN', 'KOR', 'IND', 'USA', 'GBR', 'DEU', 'MYS', 'PHL'] as const;

const mrzValue = (c: string): number =>
  c === '<' ? 0 : /\d/.test(c) ? Number(c) : c.charCodeAt(0) - 55;

/** Check digit ICAO 9303: bobot 7-3-1, A=10…Z=35, '<'=0. */
export function mrzCheckDigit(s: string): string {
  const w = [7, 3, 1];
  return String([...s].reduce((sum, c, i) => sum + mrzValue(c) * w[i % 3], 0) % 10);
}

const mrzName = (s: string): string =>
  s.toUpperCase().replace(/'/g, '').replace(/[^A-Z]+/g, ' ').trim().replace(/\s+/g, '<');
const mrzPad = (s: string, len: number): string => s.padEnd(len, '<').slice(0, len);

export interface Paspor {
  negara: string;
  namaBelakang: string;
  namaDepan: string;
  noPaspor: string;
  lahir: Date;
  sex: 'M' | 'F';
  terbit: Date;
  berakhir: Date;
  mrz: [string, string];
}

export function buildMrzTd3(p: Omit<Paspor, 'mrz'>): [string, string] {
  const line1 = mrzPad(`P<${p.negara}${mrzName(p.namaBelakang)}<<${mrzName(p.namaDepan)}`, 44);
  const no = mrzPad(p.noPaspor, 9);
  const dob = yymmdd(p.lahir);
  const exp = yymmdd(p.berakhir);
  const opsional = mrzPad('', 14);
  const bagian1 = no + mrzCheckDigit(no);
  const bagian2 = dob + mrzCheckDigit(dob);
  const bagian3 = exp + mrzCheckDigit(exp) + opsional + mrzCheckDigit(opsional);
  const komposit = mrzCheckDigit(bagian1 + bagian2 + bagian3);
  return [line1, `${bagian1}${p.negara}${bagian2}${p.sex}${bagian3}${komposit}`];
}

/** Paspor TKA. Default berlaku 10 tahun sejak terbit; nomor diawali "QA" sebagai penanda uji. */
export function makePaspor(o: Partial<Omit<Paspor, 'mrz'>> = {}): Paspor {
  const sex = o.sex ?? fkEn.helpers.arrayElement(['M', 'F'] as const);
  const terbit = o.terbit ?? fkEn.date.past({ years: 3 });
  const data: Omit<Paspor, 'mrz'> = {
    negara: o.negara ?? fkEn.helpers.arrayElement(NEGARA_TKA),
    namaBelakang: o.namaBelakang ?? fkEn.person.lastName().toUpperCase(),
    namaDepan: o.namaDepan ?? fkEn.person.firstName(sex === 'M' ? 'male' : 'female').toUpperCase(),
    noPaspor: o.noPaspor ?? `QA${digits(7)}`,
    lahir: o.lahir ?? fkEn.date.birthdate({ mode: 'age', min: 25, max: 60 }),
    sex,
    terbit,
    berakhir: o.berakhir ?? addDays(addYears(terbit, 10), -1),
  };
  return { ...data, mrz: buildMrzTd3(data) };
}

export function makePasporInvalid(base = makePaspor()) {
  const naikkan = (line: string, i: number): string =>
    line.slice(0, i) + String((Number(line[i]) + 1) % 10) + line.slice(i + 1);
  const { mrz: _mrz, ...data } = base;
  const kemarin = addDays(new Date(), -1);
  return {
    berakhirSebelumTerbit: makePaspor({ ...data, berakhir: addDays(data.terbit, -1) }),
    kedaluwarsa: makePaspor({ ...data, terbit: addYears(kemarin, -10), berakhir: kemarin }),
    // check digit nomor paspor (posisi 9 baris 2) diubah → MRZ tidak lulus validasi
    checkDigitSalah: { ...base, mrz: [base.mrz[0], naikkan(base.mrz[1], 9)] as [string, string] },
  };
}

// === SIMPONI ===

/**
 * Untuk fixture simulator SIMPONI & input negatif. Di alur nyata nilai ini DITERBITKAN sistem (S6):
 * jangan diisi manual di TC Positive. Digit pertama kode billing = jenis penerimaan — konfirmasi ke kontrak simulator.
 */
export function makeSimponi(o: { prefixBilling?: string } = {}) {
  return {
    kodeBilling: (o.prefixBilling ?? '8') + digits(14),
    ntpn: fkId.string.alphanumeric({ length: 16, casing: 'upper' }),
    ntb: digits(12),
  };
}

// === PERSONA (konsistensi lintas field, R2) ===

export function makePersonaPk(o: { kabKota?: KodeKabKota; label?: string } = {}) {
  const kabKota = o.kabKota ?? fkId.helpers.objectKey(KAB_KOTA);
  const label = o.label ?? 'pk';
  return {
    nama: makeNamaPerusahaan(),
    nib: makeNib(),
    npwp: makeNpwp({ jenis: 'badan' }),
    kabKota,
    alamat: `${fkId.location.streetAddress()}, ${KAB_KOTA[kabKota]}`,
    email: uniqueEmail(label),
    telepon: makeTelepon(),
    admin: {
      nama: fkId.person.fullName(),
      nik: makeNik({ kabKota }),
      email: uniqueEmail(`${label}-admin`),
      telepon: makeTelepon(),
    },
  };
}

export function makePersonaTka(o: { label?: string; paspor?: Partial<Omit<Paspor, 'mrz'>> } = {}) {
  const paspor = makePaspor(o.paspor);
  return {
    nama: `${paspor.namaDepan} ${paspor.namaBelakang}`,
    paspor,
    email: uniqueEmail(o.label ?? 'tka'),
    telepon: makeTelepon(),
    kpj: makeKpj(),
    noBpjsKes: makeNoBpjsKes(),
  };
}
```

### Pemakaian di flow

```typescript
// tests/support/flows/registrasi-pk-oss.flows.ts
import { makePersonaPk, makeNpwpInvalid } from '../helpers/identitas-id';

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const pk = makePersonaPk({ kabKota: '3215', label: 'reg-oss' });
  await args.page.getByLabel('Email').fill(pk.admin.email);
  await args.page.getByLabel('NIK').fill(pk.admin.nik);
  if (args.ctx) ((args.ctx.createdEmails as string[]) ||= []).push(pk.admin.email);
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  for (const [label, npwp] of Object.entries(makeNpwpInvalid())) {
    await test.step(`NPWP ${label} ditolak`, async () => {
      await args.page.getByLabel('NPWP').fill(npwp);
      await args.page.getByRole('button', { name: 'Simpan' }).click();
      await expect(args.page.getByText(/npwp/i).and(args.page.getByRole('alert'))).toBeVisible();
    });
  }
}
```

### Aturan

1. **Format valid tidak berarti aman.** NIK atau NPWP berformat valid bisa kebetulan sama dengan milik orang nyata. Penanda uji (urut NIK `9xxx`, paspor `QA…`, `PT Uji…`, email `@test.local`) hanya mengurangi peluang itu. Data generator hanya boleh dipakai di staging, dan tidak boleh dikirim ke endpoint produksi Dukcapil, BPJS, Imigrasi, atau SIMPONI (BRP-122, §12.3).
2. **Format valid tidak berarti lolos integrasi.** NIK/NIB/KPJ acak tidak akan "ditemukan" di SIAPKerja, OSS, WLKP, atau BPJS. TC Positive yang membutuhkan lookup sukses memakai **akun atau NIB uji dari sandbox atau persona mock**. Generator dipakai untuk validasi format, TC negatif, dan fixture mock.
3. **Checksum yang diuji harus dikonfirmasi ke dev.** Contohnya Luhn untuk NPWP dan ICAO untuk MRZ. Kalau server tidak mengecek checksum, TC "checksum salah" menjadi temuan atau AMB baru, bukan expected reject yang diasumsikan.
4. **Konsistensi lintas field (R2).** Ambil semua nilai satu entitas dari **satu persona** (`makePersonaPk`/`makePersonaTka`). Jangan memanggil `makeNik()` baru untuk field yang seharusnya bernilai sama.
5. **Konsistensi waktu (R3).** Override tanggal lewat opsi (`terbit`, `berakhir`, `lahir`). Jangan mengedit string MRZ secara manual, karena check digit akan rusak tanpa disadari. Pengecualian: `checkDigitSalah`, yang memang sengaja rusak.
6. **Field unik di POST** (email, NIB, NPWP perusahaan baru) harus baru di setiap run. Email selalu lewat `uniqueEmail()`. Untuk run yang harus bisa direproduksi, panggil `seedIdentitas(n)` dan catat seed-nya di annotation test.
7. **`dataDummy` tetap menjadi sumber data dokumen unggahan** (`pnpm data:dokumen`). Jangan meng-random-kan isinya. Generator dipakai untuk data dinamis form. Kalau form dan dokumen harus cocok, override persona dengan nilai dari `dataDummy`.

## Use Case Common

### Spec yang butuh data dinamis

```typescript
import { test, expect } from '@playwright/test';
import { makeUser } from '../support/helpers/data-factory';

test('Register dengan data unik', async ({ page }) => {
  const user = makeUser();  // generate fresh data tiap run
  
  await page.goto('/register');
  await page.getByLabel('Nama').fill(user.name);
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Telepon').fill(user.phone);
  // ...
});
```

### Spec dengan dataset besar (load dari fixtures)

```typescript
import { test, expect } from '@playwright/test';
import users from '../fixtures/data/users.json';

test('Pagination dengan 100 user', async ({ page }) => {
  // users.json sudah generated via /imp.data generate user 100
  // ... use users[0], users[1], dll
});
```
