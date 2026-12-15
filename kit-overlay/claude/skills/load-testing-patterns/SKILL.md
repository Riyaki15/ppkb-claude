---
name: load-testing-patterns
description: Pola load testing sisi server pakai k6 — profil smoke/load/stress/spike/soak, model beban dari data PO/infra, threshold SLO dengan auto-abort, akun & data unik per virtual user, larangan menyentuh produksi dan sistem eksternal (SIAPKerja/OSS/SIMPONI). Pakai SETELAH suite functional stabil, dengan izin tertulis dan jadwal yang disepakati infra.
---

# Load Testing Patterns

Skill `perf-testing-patterns` (Lighthouse) mengukur **satu pengguna** di sisi browser. Load testing mengukur **server di bawah banyak pengguna bersamaan**: throughput, latensi persentil, tingkat error, dan titik jenuh. Dua jenis pengujian ini saling melengkapi, bukan saling menggantikan.

## ⚠️ Aturan wajib sebelum menjalankan

1. **Izin tertulis + jadwal** dari pemilik aplikasi **dan** tim infra (siapa, kapan, durasi, profil, kontak darurat). Load test pada staging bersama dapat melumpuhkan pekerjaan tester dan developer lain.
2. **Hanya staging/perf environment.** Produksi diblokir di skrip (lihat guard di bawah). Tidak ada flag override.
3. **Sistem eksternal tidak ikut dibebani.** SSO SIAPKerja, OSS, WLKP, BPJS, SIMPONI, dan Imigrasi wajib diganti simulator/mock staging (BRP-122). Membebani sistem instansi lain bisa dianggap serangan.
4. **Auto-abort.** Threshold error rate memakai `abortOnFail`. Operator juga memantau dashboard infra dan siap menghentikan run (`Ctrl+C`) kapan saja.
5. **Data sintetis, unik per VU, dan rencana pembersihan** disepakati dengan DBA. Load test membuat ribuan record.

## Prasyarat — "suite stabil"

- **Semua P1** Pass 2 run berturut-turut dengan `--retries=0`. Load test di atas alur yang masih rusak hanya mengukur error.
- Alur yang diuji sudah punya test functional FINAL. Langkah dan endpoint diambil dari sana.
- **SLO disepakati** (mis. p95 daftar pendaftar < X ms pada Y pengguna). Tanpa SLO, run hanya menghasilkan **baseline** tanpa verdict Pass/Fail. Jangan mengarang angka SLO.

## Tool: k6

k6 (Grafana) adalah binary terpisah, bukan paket npm. Instalasi: `winget install k6 --source winget`, atau image Docker `grafana/k6`. Skrip ditulis dalam JavaScript dan **bukan** dijalankan Node, jadi modul Node/Playwright (termasuk `identitas-id.ts`) tidak bisa di-import.

> Contoh skrip di bawah belum dijalankan di mesin ini (k6 belum terpasang). Jalankan dulu profil `smoke` sebelum profil lain.

```
tests/load/
├── 0003-verifikasi-akun.k6.js     # NNNN = test functional sumber alur
├── data/vu-accounts.json          # GITIGNORED — sesi/akun uji per VU
└── README.md                      # asumsi beban + izin (nomor/tanggal)
results/loads/<NNNN>-<alur>/       # summary.json + load-report
```

## Profil

| Profil | Tujuan | Bentuk beban (k6 executor) | Durasi tipikal |
|---|---|---|---|
| **smoke** | Skrip & data benar, tanpa error | `constant-vus`, 1–2 VU | 1 menit |
| **load** | Perilaku pada beban puncak yang diharapkan | `ramping-arrival-rate` naik ke target RPS, tahan, turun | 15–30 menit |
| **stress** | Cari titik jenuh & cara gagal | Naik bertahap melewati puncak sampai threshold dilanggar | Sampai abort |
| **spike** | Lonjakan mendadak (mis. pengumuman, tenggat) | Lompat dari rendah ke tinggi dalam detik | 5–10 menit |
| **soak** | Kebocoran memori / koneksi dalam waktu lama | Beban sedang konstan | 2–8 jam (di luar jam kerja) |

Urutan wajib: smoke → load → (stress | spike) → soak. Jangan melompat ke stress sebelum load lolos.

## Model beban — isi dari data, bukan tebakan

Tulis di `tests/load/README.md` dan di laporan:

| Parameter | Sumber | Nilai |
|---|---|---|
| Pengguna aktif bersamaan saat puncak, per role (PK, Verifikator, Validator, Direktur, Disnaker) | PO / analitik / sistem lama | {isi} |
| Rasio aksi per sesi (baca daftar : buka detail : submit) | Log akses / estimasi PO | {isi} |
| Waktu puncak (tenggat, awal bulan, pengumuman) | PO | {isi} |
| Ukuran berkas unggahan tipikal & maksimum | dokumen acuan peran `dokumen_upload` (`node scripts/lib/kit-config.js --doc dokumen_upload`) §2 | {isi} |
| SLO p95 / p99 / error rate per alur | PO + infra | {isi} |

Kalau baris masih `{isi}`, laporan wajib menulis "**baseline — belum ada SLO/model beban yang disepakati**".

## Alur kandidat TKA Online

Pilih dari TC **P1** dengan volume tinggi:

| Alur | Sifat | Catatan |
|---|---|---|
| Login → dashboard | Baca, sangat sering | SSO SIAPKerja **di-mock**; pakai sesi yang sudah jadi |
| Daftar + filter + cari (Verifikator, Validator) | Baca berat, query DB | Kandidat bottleneck query & paginasi |
| Buka detail + preview dokumen | Baca + unduh berkas | Bandwidth, storage |
| Submit pengajuan / perbaikan | Tulis | Data unik per VU; cek duplikasi (R4) |
| Unggah dokumen | Tulis + berkas besar | Batasi ke ukuran batas §2 |
| Generate kode billing | Tulis + integrasi | **Simulator SIMPONI** saja |
| TTE massal Direktur | Tulis + layanan TTE | Mock layanan TTE; perhatikan kegagalan sebagian (A10:2025) |

## Skrip contoh

```javascript
// tests/load/0003-verifikasi-akun.k6.js
// Jalankan: k6 run -e BASE_URL=https://staging.example -e PROFILE=smoke \
//   --summary-export=results/loads/0003-verifikasi-akun/summary.json tests/load/0003-verifikasi-akun.k6.js
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';

const BASE = __ENV.BASE_URL || '';
// Guard produksi: hanya host yang jelas non-produksi. Tidak ada override.
if (!/^https?:\/\/([\w-]+\.)*(staging|stg|dev|perf|localhost)([.:/]|$)/i.test(BASE)) {
  throw new Error(`BASE_URL "${BASE}" bukan staging/dev/perf — load test dibatalkan`);
}

// Satu akun/sesi per VU (dari storageState akun uji, lihat bagian "Auth")
const accounts = new SharedArray('accounts', () => JSON.parse(open('./data/vu-accounts.json')));

const PROFILES = {
  smoke: { executor: 'constant-vus', vus: 1, duration: '1m' },
  load: {
    executor: 'ramping-arrival-rate', startRate: 1, timeUnit: '1s', preAllocatedVUs: 50, maxVUs: 200,
    stages: [{ target: Number(__ENV.TARGET_RPS || 5), duration: '5m' }, { target: Number(__ENV.TARGET_RPS || 5), duration: '15m' }, { target: 0, duration: '2m' }],
  },
};
const SLO = __ENV.SLO_P95_MS; // tanpa SLO → mode baseline (tidak ada threshold latensi)

export const options = {
  scenarios: { main: PROFILES[__ENV.PROFILE || 'smoke'] },
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.01', abortOnFail: true, delayAbortEval: '30s' }],
    checks: ['rate>0.99'],
    ...(SLO ? { 'http_req_duration{group:::Daftar pendaftar}': [`p(95)<${SLO}`] } : {}),
  },
};

export default function () {
  const acc = accounts[(exec.vu.idInTest - 1) % accounts.length];
  const params = { headers: { Cookie: acc.cookie }, redirects: 0 };

  group('Daftar pendaftar', () => {
    const res = http.get(`${BASE}/verifikator/pendaftar?status=Menunggu%20Verifikasi`, params);
    check(res, { 'status 200': (r) => r.status === 200 });
  });
  sleep(1 + Math.random() * 2); // think time realistis — tanpa ini beban tidak menyerupai pengguna
}
```

> Path endpoint di contoh adalah **ilustrasi** (route sub-tiket 0013LP). Ambil path sebenarnya dari kontrak API / dev.

## Auth & data

- **Jangan login lewat SSO di setiap iterasi.** Itu membebani SIAPKerja dan mengukur hal yang salah. Siapkan sesi sebelum run dari akun uji: konversi cookie di `playwright/.auth/<role>.json` (skill `playwright-authoring` section A) ke `tests/load/data/vu-accounts.json`. File ini **di-gitignore** karena berisi token aktif.
- **Satu akun per VU** untuk role yang bisa terkena konflik sesi. Kalau akun uji kurang, minta dev menyediakan akun load-test atau mekanisme token staging. Jangan berbagi satu sesi ke ratusan VU, karena hasilnya tidak realistis dan bisa memicu proteksi.
- Data tulis unik per iterasi: `qa-load-${__ENV.RUN_ID}-${exec.vu.idInTest}-${exec.vu.iterationInScenario}@test.local`. Prefix `qa-load-` memudahkan pembersihan.
- Nilai identitas (NIK/NPWP) untuk payload: generate dulu dengan `/imp.data generate nik 1000`, lalu muat sebagai `SharedArray`. Jangan memakai data orang nyata.

## Laporan

`results/loads/<NNNN>-<alur>/load-report.md` memuat:
- Izin (nomor/tanggal), environment, waktu run, profil, dan model beban (tabel di atas, termasuk status "baseline" bila belum disepakati).
- Per alur: RPS tercapai, p50/p95/p99, error rate per status code, dan threshold Pass/Fail/Baseline.
- Titik jenuh (stress): beban saat threshold pertama dilanggar, dan **cara gagalnya** (lambat bertahap, 5xx, timeout, antrean).
- Metrik server dari infra (CPU, memori, koneksi DB, antrean) pada rentang waktu yang sama. Tanpa data ini, bottleneck hanya bisa diduga.
- Data yang dibuat dan status pembersihannya.

## Anti-pattern

| ❌ Jangan | ✅ Lakukan |
|---|---|
| Load test tanpa izin/jadwal "sebentar saja" | Izin tertulis + jadwal + kontak darurat |
| Mengarang SLO supaya ada Pass/Fail | Mode baseline sampai SLO disepakati |
| Login SSO SIAPKerja di setiap iterasi | Sesi yang sudah jadi, SSO di-mock |
| Tanpa `sleep` (think time) | Think time acak sesuai perilaku pengguna |
| Satu sesi untuk semua VU | Satu akun per VU |
| Menyimpulkan bottleneck hanya dari sisi klien | Korelasikan dengan metrik server dari infra |
| Menjalankan stress sebelum load lolos | smoke → load → stress/spike → soak |
