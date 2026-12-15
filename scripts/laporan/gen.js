#!/usr/bin/env node
// Generate the formal test summary report ("Laporan Hasil Pengujian") as Word (.docx) + Markdown, for the client / Product Owner (app.instansi in qa-kit.config.json).
//
// Usage (from repo root):
//   node scripts/laporan/gen.js                  write <folder>/<YYYYMMDD>-laporan-hasil-pengujian.{docx,md}
//   node scripts/laporan/gen.js --out <base>     write <base>.docx and <base>.md (no extension in <base>)
//   node scripts/laporan/gen.js --check          validate only (warnings + JSON summary), write nothing
//   node scripts/laporan/gen.js --strict         exit 1 when there are warnings (use before handing the report over)
//
// Numbers come from scripts/lib/qa-data.js (same source as /imp.dashboard and /imp.slide), modules follow
// qa-kit.config.json → dashboard.susunan. Formal wording that cannot be computed lives in scripts/laporan/narasi.json.
// Fail-TC categories are shared with the slide deck (scripts/slide/narrative.json → failTc / kategoriFail).
const fs = require('fs');
const path = require('path');
const { collectQaData, ROOT } = require('../lib/qa-data');
const kitConfig = require('../lib/kit-config');
const { buildDocx } = require('../lib/docx');

const argv = process.argv.slice(2);
const argOf = (flag) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : null;
};
const CHECK_ONLY = argv.includes('--check');
const STRICT = argv.includes('--strict');
const nar = JSON.parse(fs.readFileSync(path.resolve(argOf('--narasi') || path.join(__dirname, 'narasi.json')), 'utf8'));
const slideNarPath = path.join(ROOT, 'scripts/slide/narrative.json');
const slideNar = fs.existsSync(slideNarPath) ? JSON.parse(fs.readFileSync(slideNarPath, 'utf8')) : {};

const d = collectQaData();
const { nf, tgl, reports, finals, bugs, trend, issues, susunan, lastRunDate } = d;
const app = { nama: kitConfig.get('app.nama', 'Aplikasi'), pendek: kitConfig.get('app.nama_pendek', 'Aplikasi'), instansi: kitConfig.get('app.instansi', ''), instansiLengkap: kitConfig.get('app.instansi_lengkap', ''), env: kitConfig.get('app.label_environment', 'staging') };

// ---------- helpers ----------
const todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
const pc = (n, dnm) => (dnm ? `${((n / dnm) * 100).toFixed(1).replace('.', ',')}%` : '—');
const exe = (c) => c.pass + c.fail + c.block;
const add = (a, b) => ['pass', 'fail', 'block', 'ready'].forEach((k) => (a[k] += b[k] || 0));
const zero = () => ({ pass: 0, fail: 0, block: 0, ready: 0 });
/** Strip Markdown/HTML so report text reads as plain prose in Word. */
const clean = (s) =>
  String(s ?? '')
    .replace(/<br\s*\/?>/gi, '; ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const cut = (s, n) => {
  const t = clean(s);
  if (t.length <= n) return t;
  const c = t.slice(0, n);
  return `${c.slice(0, Math.max(c.lastIndexOf(' '), n - 20))}…`;
};
const planLabel = (r, n = 70) => (r ? `${r.key} — ${cut(r.title || r.name, n)}` : '—');
const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

const SEV = { Critical: 'Kritis', High: 'Tinggi', Medium: 'Sedang', Low: 'Rendah' };
const BUG_STATUS = {
  Open: 'Terbuka',
  'Tampaknya diperbaiki': 'Diperbaiki, menunggu konfirmasi',
  Diperbaiki: 'Diperbaiki',
  Ditutup: 'Ditutup',
  Dicabut: 'Bukan cacat (keputusan PO/BA)',
};
const BUG_ORDER = ['Open', 'Tampaknya diperbaiki', 'Diperbaiki', 'Ditutup', 'Dicabut'];

// ---------- modules (report order = dashboard.susunan; "other" split per milestone) ----------
const modules = [];
let no = 0;
for (const s of susunan) {
  if (s.no) modules.push({ no: s.no, nama: s.nama, rs: s.rs });
  else {
    const byMs = new Map();
    s.rs.forEach((r) => {
      const k = r.milestone || 'Tanpa milestone';
      if (!byMs.has(k)) byMs.set(k, []);
      byMs.get(k).push(r);
    });
    no = Math.max(...susunan.filter((x) => x.no).map((x) => x.no), 0);
    for (const [ms, rs] of byMs) modules.push({ no: ++no, nama: ms, rs, lain: true });
  }
}
const modOf = new Map();
modules.forEach((m) => {
  m.fin = m.rs.filter((r) => r.final);
  m.c = zero();
  m.p1 = zero();
  m.fin.forEach((r) => {
    add(m.c, r.counts);
    add(m.p1, r.p1);
  });
  m.rs.forEach((r) => modOf.set(r.key, m));
  // Readiness rule (documented in the skill): not executed → Belum diuji; P1 Fail → Belum siap;
  // any Fail, Block > 10% of executed TC, or plans not yet executed → Siap dengan catatan; else Siap.
  const notes = [];
  if (!m.fin.length) m.siap = 'Belum diuji';
  else {
    if (m.c.fail) notes.push(`${nf.format(m.c.fail)} kasus uji tidak lulus${m.p1.fail ? ` (${m.p1.fail} prioritas P1)` : ''}`);
    if (exe(m.c) && m.c.block / exe(m.c) > 0.1) notes.push(`${pc(m.c.block, exe(m.c))} kasus uji terhambat`);
    else if (m.c.block) notes.push(`${nf.format(m.c.block)} kasus uji terhambat`);
    if (m.fin.length < m.rs.length) notes.push(`${m.rs.length - m.fin.length} rencana uji belum dieksekusi`);
    m.siap = m.p1.fail ? 'Belum siap' : m.c.fail || (exe(m.c) && m.c.block / exe(m.c) > 0.1) || m.fin.length < m.rs.length ? 'Siap dengan catatan' : 'Siap';
  }
  m.catatan = notes.join('; ') || '—';
});

// ---------- totals ----------
const T = zero();
const P = { P1: zero(), P2: zero(), P3: zero() };
const TY = { Positive: zero(), Negative: zero(), 'Edge Case': zero() };
finals.forEach((r) => {
  add(T, r.counts);
  for (const t of r.tcs.values()) {
    if (P[t.priority]) P[t.priority][t.status]++;
    if (TY[t.type]) TY[t.type][t.status]++;
  }
});
const execTc = exe(T);
const planTotal = reports.length;
const draftPlans = reports.filter((r) => !r.final);
const lastRun = Object.values(lastRunDate || {}).sort().pop() || todayIso;
const firstRun = trend.length ? trend[0].date : lastRun;

// ---------- Fail TC list with explanation ----------
const failRows = [];
for (const m of modules)
  for (const r of m.fin)
    for (const t of r.tcs.values()) {
      if (t.status !== 'fail') continue;
      const bug = bugs.find((b) => b.key === r.key && b.status !== 'Dicabut' && (b.tc === t.id || (b.tcs || []).includes(t.id)));
      const cat = slideNar.failTc?.[r.key]?.[t.id];
      const ket = bug
        ? `Cacat #${bug.no} — ${BUG_STATUS[bug.status] || bug.status}`
        : cat && slideNar.kategoriFail?.[cat]
          ? slideNar.kategoriFail[cat].judulFormal || slideNar.kategoriFail[cat].judul // judulFormal = wording for the client
          : 'Dalam analisa tim';
      failRows.push({ m, r, t, ket, analysed: !!(bug || cat) });
    }

// ---------- decisions registry ----------
const kepFile = path.join(ROOT, kitConfig.get('keputusan', 'docs/keputusan.md'));
const keps = fs.existsSync(kepFile)
  ? fs
      .readFileSync(kepFile, 'utf8')
      .split(/\r?\n/)
      .filter((l) => /^\| KEP-\d+ /.test(l))
      .map((l) => {
        const c = l.split('|').map((x) => x.trim());
        return { id: c[1], tanggal: c[2], oleh: c[3], status: c[4], test: c[5], isi: c[6] };
      })
  : [];
const kepCount = keps.reduce((a, k) => ((a[k.status] = (a[k.status] || 0) + 1), a), {});

// ---------- warnings (data quality gate) ----------
const warnings = [];
const syncIssues = issues.filter((i) => !i.startsWith('Susunan laporan'));
if (syncIssues.length) warnings.push(`${syncIssues.length} selisih report ↔ devlog (lihat panel Sinkronisasi data di /imp.dashboard). Selaraskan dulu sebelum laporan diserahkan.`);
issues.filter((i) => i.startsWith('Susunan laporan')).forEach((i) => warnings.push(i));
if (nar.ditinjau && lastRun > nar.ditinjau) warnings.push(`narasi.json "ditinjau" ${nar.ditinjau} lebih lama dari eksekusi terakhir ${lastRun} — tinjau ulang sorotan, penyebab terhambat, risiko, kesimpulan, dan rekomendasi.`);
const unanalysed = failRows.filter((f) => !f.analysed);
if (unanalysed.length) warnings.push(`${unanalysed.length} kasus uji Fail belum punya penjelasan (tidak terhubung ke Bug #n di devlog dan tidak ada di scripts/slide/narrative.json → failTc): ${unanalysed.map((f) => `${f.r.key} ${f.t.id}`).join(', ')}.`);
if (!nar.pengesahan?.every((p) => p.nama)) warnings.push('Lembar pengesahan: nama pemeriksa/penyetuju belum diisi di narasi.json → pengesahan.');
const stale = finals.filter((r) => r.gc && ['pass', 'fail', 'block'].some((k) => r.gc[k] !== null && r.gc[k] !== r.counts[k]));
// (General Conclusion mismatches are already part of syncIssues.)
void stale;

// ---------- document model ----------
const B = [];
const h = (level, text) => B.push({ t: 'h', level, text });
const p = (text, extra = {}) => B.push({ t: 'p', text, ...extra });
const ul = (items) => items.length && B.push({ t: 'bullets', items });
const tbl = (head, rows, opts = {}) => B.push({ t: 'table', head, rows, ...opts });

const judul = 'LAPORAN HASIL PENGUJIAN';
const subjudul = `Aplikasi ${app.nama}`;
const periode = `${tgl(firstRun)} s.d. ${tgl(lastRun)}`;

// Cover + approval sheet + history + TOC (section 1: no footer on cover page)
B.push({ t: 'spacer', lines: 6 });
B.push({ t: 'title', text: judul });
B.push({ t: 'subtitle', text: subjudul });
B.push({ t: 'center', text: 'Pengujian Fungsional End-to-End (Rangkuman Seluruh Rencana Uji yang Telah Dieksekusi)' });
B.push({ t: 'spacer', lines: 4 });
B.push({ t: 'center', text: `Lingkungan pengujian: ${capitalize(app.env)}` });
B.push({ t: 'center', text: `Periode eksekusi: ${periode}` });
B.push({ t: 'center', text: `Versi dokumen ${nar.versi || '1.0'} · ${tgl(todayIso)}` });
if (nar.nomor_dokumen) B.push({ t: 'center', text: `Nomor dokumen: ${nar.nomor_dokumen}` });
B.push({ t: 'spacer', lines: 6 });
if (app.instansi) B.push({ t: 'center', text: `Disusun untuk ${app.instansiLengkap || app.instansi}` });
if (nar.klasifikasi) B.push({ t: 'center', text: `Klasifikasi: ${nar.klasifikasi}`, italic: true });
B.push({ t: 'pagebreak' });

B.push({ t: 'subtitle', text: 'LEMBAR PENGESAHAN' });
tbl(
  ['Peran', 'Nama', 'Jabatan', 'Tanda tangan', 'Tanggal'],
  (nar.pengesahan || []).map((x) => [x.peran, x.nama || '', x.jabatan || '', '\n\n', '']),
  { widths: [18, 24, 24, 20, 14] },
);
B.push({ t: 'subtitle', text: 'RIWAYAT DOKUMEN' });
tbl(['Versi', 'Tanggal', 'Keterangan'], (nar.riwayat || []).map((x) => [x.versi, tgl(x.tanggal), x.keterangan]), { widths: [12, 22, 66] });
B.push({ t: 'pagebreak' });
B.push({ t: 'subtitle', text: 'DAFTAR ISI' });
B.push({ t: 'toc' });
B.push({ t: 'section' });

// 1. Pendahuluan
h(1, '1. Pendahuluan');
h(2, '1.1 Latar Belakang');
p(nar.latarBelakang);
h(2, '1.2 Tujuan');
ul(nar.tujuan || []);
h(2, '1.3 Ruang Lingkup');
p(
  `Pengujian mencakup ${modules.length} kelompok modul dengan ${nf.format(planTotal)} rencana uji (test plan) dan ${nf.format(d.totalTc)} kasus uji (test case). Sampai ${tgl(lastRun)}, ${nf.format(finals.length)} rencana uji telah dieksekusi. Rincian cakupan per modul disajikan pada Bab 4 dan Lampiran A.`,
);
p('Hal-hal berikut berada di luar cakupan laporan ini:');
ul(nar.diluarCakupan || []);
h(2, '1.4 Dokumen Acuan');
ul(nar.dokumenAcuan || []);
h(2, '1.5 Istilah');
tbl(
  ['Istilah', 'Pengertian'],
  [
    ['Rencana uji (test plan)', 'Kumpulan kasus uji untuk satu fitur atau halaman, beserta prasyarat, data uji, dan hasil yang diharapkan.'],
    ['Kasus uji (test case)', 'Satu skenario uji dengan langkah dan hasil yang diharapkan. Jenisnya: Positif (alur normal), Negatif (input atau akses tidak sah), dan Kasus Batas (edge case).'],
    ['Lulus (Pass)', 'Hasil aktual sesuai dengan hasil yang diharapkan.'],
    ['Tidak lulus (Fail)', 'Hasil aktual berbeda dari hasil yang diharapkan.'],
    ['Terhambat (Block)', 'Kasus uji tidak dapat dieksekusi karena prasyarat (data, akun, integrasi, atau fitur) belum tersedia.'],
    ['Prioritas P1 / P2 / P3', 'Tingkat risiko kasus uji: P1 = fungsi inti yang wajib berjalan, P2 = fungsi penting, P3 = pelengkap.'],
    ['Cacat (defect)', 'Ketidaksesuaian perilaku aplikasi yang dicatat dan diteruskan ke tim pengembang untuk diperbaiki.'],
    ['Keputusan PO/BA', 'Keputusan Product Owner atau Business Analyst atas perilaku aplikasi yang berbeda dari dokumen acuan; perilaku yang telah diputuskan tidak lagi dihitung sebagai cacat.'],
  ],
  { widths: [28, 72] },
);

// 2. Ringkasan eksekutif
h(1, '2. Ringkasan Eksekutif');
p(
  `Sampai ${tgl(lastRun)}, sebanyak **${nf.format(finals.length)} dari ${nf.format(planTotal)} rencana uji** telah dieksekusi, mencakup **${nf.format(execTc)} kasus uji**. Hasilnya: **${nf.format(T.pass)} lulus (${pc(T.pass, execTc)})**, ${nf.format(T.fail)} tidak lulus (${pc(T.fail, execTc)}), dan ${nf.format(T.block)} terhambat (${pc(T.block, execTc)}). Untuk kasus uji prioritas tinggi (P1), ${nf.format(P.P1.pass)} dari ${nf.format(exe(P.P1))} lulus (${pc(P.P1.pass, exe(P.P1))}) dan ${nf.format(P.P1.fail)} tidak lulus.`,
);
const bugBy = (st) => bugs.filter((b) => b.status === st).length;
p(
  `Selama pengujian tercatat ${nf.format(bugs.length)} temuan cacat: ${bugBy('Diperbaiki') + bugBy('Ditutup')} telah diperbaiki atau ditutup, ${bugBy('Tampaknya diperbaiki')} telah diperbaiki dan menunggu konfirmasi, ${bugBy('Dicabut')} dinyatakan bukan cacat setelah keputusan PO/BA, dan **${bugBy('Open')} masih terbuka**.`,
);
tbl(
  ['Indikator', 'Nilai'],
  [
    ['Rencana uji dieksekusi', `${nf.format(finals.length)} dari ${nf.format(planTotal)} (${pc(finals.length, planTotal)})`],
    ['Kasus uji dieksekusi', nf.format(execTc)],
    ['Lulus', `${nf.format(T.pass)} (${pc(T.pass, execTc)})`],
    ['Tidak lulus', `${nf.format(T.fail)} (${pc(T.fail, execTc)})`],
    ['Terhambat', `${nf.format(T.block)} (${pc(T.block, execTc)})`],
    ['Kasus uji P1 lulus', `${nf.format(P.P1.pass)} dari ${nf.format(exe(P.P1))} (${pc(P.P1.pass, exe(P.P1))})`],
    ['Cacat ditemukan / masih terbuka', `${nf.format(bugs.length)} / ${nf.format(bugBy('Open'))}`],
    ['Periode eksekusi', periode],
  ],
  { widths: [45, 55], align: ['l', 'r'] },
);
h(2, '2.1 Kesiapan per Modul');
tbl(
  ['No', 'Modul', 'Rencana uji dieksekusi', 'Kasus uji', 'Lulus', 'Status kesiapan', 'Catatan'],
  modules.map((m) => [String(m.no), m.nama, `${m.fin.length} / ${m.rs.length}`, nf.format(exe(m.c)), pc(m.c.pass, exe(m.c)), m.siap, m.catatan]),
  { widths: [5, 22, 12, 9, 8, 14, 30], align: ['c', 'l', 'c', 'r', 'r', 'l', 'l'], small: true },
);
p('Status kesiapan ditentukan dengan aturan pada Subbab 3.4.', { italic: true });
h(2, '2.2 Sorotan');
ul(nar.sorotan || []);

// 3. Pendekatan
h(1, '3. Pendekatan Pengujian');
h(2, '3.1 Metode');
p(
  'Pengujian dilakukan secara end-to-end melalui antarmuka pengguna dan API aplikasi menggunakan otomasi Playwright. Setiap rencana uji disusun dari dokumen acuan (Subbab 1.4) dengan teknik partisi ekuivalensi, analisa nilai batas, tabel keputusan, dan transisi status, lalu dibagi menjadi kasus uji Positif, Negatif, dan Kasus Batas. Bukti eksekusi berupa tangkapan layar dan rekaman disimpan pada laporan per rencana uji.',
);
p(
  'Bila perilaku aplikasi berbeda dari dokumen acuan, perbedaan tersebut diajukan kepada Product Owner / Business Analyst. Perilaku yang telah diputuskan dijadikan acuan hasil yang diharapkan, dan temuan terkait tidak lagi dihitung sebagai cacat.',
);
h(2, '3.2 Lingkungan Pengujian');
tbl(
  ['Komponen', 'Keterangan'],
  [
    ['Aplikasi', app.nama],
    ['Lingkungan', `${capitalize(app.env)} (bukan produksi)`],
    ['Alat uji', 'Playwright (TypeScript), browser Chromium versi desktop'],
    ['Periode eksekusi', periode],
    ['Pelaksana', (nar.pengesahan || []).find((x) => /susun/i.test(x.peran))?.nama || 'Tim Quality Assurance'],
  ],
  { widths: [30, 70] },
);
h(2, '3.3 Peran Pengguna yang Diuji');
ul(nar.peranDiuji || []);
h(2, '3.4 Kriteria Kesiapan Modul');
tbl(
  ['Status', 'Kriteria'],
  [
    ['Siap', 'Seluruh rencana uji modul telah dieksekusi, tidak ada kasus uji tidak lulus, dan kasus uji terhambat tidak lebih dari 10%.'],
    ['Siap dengan catatan', 'Tidak ada kasus uji P1 yang tidak lulus, tetapi masih ada kasus uji tidak lulus, kasus uji terhambat lebih dari 10%, atau rencana uji yang belum dieksekusi.'],
    ['Belum siap', 'Ada kasus uji prioritas P1 yang tidak lulus.'],
    ['Belum diuji', 'Belum ada rencana uji modul yang dieksekusi.'],
  ],
  { widths: [22, 78] },
);

// 4. Hasil
h(1, '4. Hasil Pengujian');
h(2, '4.1 Rekapitulasi Keseluruhan');
tbl(
  ['Hasil', 'Jumlah kasus uji', 'Persentase'],
  [
    ['Lulus', nf.format(T.pass), pc(T.pass, execTc)],
    ['Tidak lulus', nf.format(T.fail), pc(T.fail, execTc)],
    ['Terhambat', nf.format(T.block), pc(T.block, execTc)],
    ['**Total dieksekusi**', `**${nf.format(execTc)}**`, '100%'],
  ],
  { widths: [40, 30, 30], align: ['l', 'r', 'r'] },
);
h(3, 'Menurut prioritas');
tbl(
  ['Prioritas', 'Dieksekusi', 'Lulus', 'Tidak lulus', 'Terhambat', '% Lulus'],
  Object.entries(P).map(([k, c]) => [k, nf.format(exe(c)), nf.format(c.pass), nf.format(c.fail), nf.format(c.block), pc(c.pass, exe(c))]),
  { widths: [16, 17, 17, 17, 17, 16], align: ['l', 'r', 'r', 'r', 'r', 'r'] },
);
h(3, 'Menurut jenis kasus uji');
const TYL = { Positive: 'Positif', Negative: 'Negatif', 'Edge Case': 'Kasus batas' };
tbl(
  ['Jenis', 'Dieksekusi', 'Lulus', 'Tidak lulus', 'Terhambat', '% Lulus'],
  Object.entries(TY).map(([k, c]) => [TYL[k], nf.format(exe(c)), nf.format(c.pass), nf.format(c.fail), nf.format(c.block), pc(c.pass, exe(c))]),
  { widths: [16, 17, 17, 17, 17, 16], align: ['l', 'r', 'r', 'r', 'r', 'r'] },
);
h(2, '4.2 Hasil per Modul');
tbl(
  ['No', 'Modul', 'Rencana uji', 'Kasus uji', 'Lulus', 'Tidak lulus', 'Terhambat', '% Lulus', 'P1 tidak lulus'],
  [
    ...modules.map((m) => [String(m.no), m.nama, `${m.fin.length} / ${m.rs.length}`, nf.format(exe(m.c)), nf.format(m.c.pass), nf.format(m.c.fail), nf.format(m.c.block), pc(m.c.pass, exe(m.c)), nf.format(m.p1.fail)]),
    ['', '**Total**', `**${finals.length} / ${planTotal}**`, `**${nf.format(execTc)}**`, `**${nf.format(T.pass)}**`, `**${nf.format(T.fail)}**`, `**${nf.format(T.block)}**`, `**${pc(T.pass, execTc)}**`, `**${nf.format(P.P1.fail)}**`],
  ],
  { widths: [5, 25, 11, 10, 10, 10, 10, 9, 10], align: ['c', 'l', 'c', 'r', 'r', 'r', 'r', 'r', 'r'], small: true },
);
p('Rincian per rencana uji disajikan pada Lampiran A.', { italic: true });
h(2, '4.3 Perkembangan Eksekusi');
p('Jumlah kasus uji menurut hasil terakhir setiap rencana uji sampai akhir pekan (atau tanggal eksekusi terakhir).');
const weekly = [];
trend.forEach((pt, i) => {
  const dt = new Date(`${pt.date}T00:00:00Z`);
  const wk = new Date(dt);
  wk.setUTCDate(dt.getUTCDate() - ((dt.getUTCDay() + 6) % 7)); // Monday of the week
  const key = wk.toISOString().slice(0, 10);
  if (weekly.length && weekly[weekly.length - 1].wk === key) weekly[weekly.length - 1].pt = pt;
  else weekly.push({ wk: key, pt });
  void i;
});
tbl(
  ['Sampai tanggal', 'Rencana uji', 'Kasus uji', 'Lulus', 'Tidak lulus', 'Terhambat', '% Lulus'],
  weekly.map(({ pt }) => [tgl(pt.date), nf.format(pt.specs), nf.format(exe(pt)), nf.format(pt.pass), nf.format(pt.fail), nf.format(pt.block), pc(pt.pass, exe(pt))]),
  { widths: [22, 13, 13, 13, 13, 13, 13], align: ['l', 'r', 'r', 'r', 'r', 'r', 'r'] },
);
h(2, '4.4 Rencana Uji Belum Dieksekusi');
p(
  draftPlans.length
    ? `Sebanyak ${draftPlans.length} rencana uji (${nf.format(draftPlans.reduce((a, r) => a + r.total, 0))} kasus uji) telah disusun tetapi belum dieksekusi; daftarnya pada Lampiran D. Sebagian menunggu fitur tersedia di lingkungan staging.`
    : 'Seluruh rencana uji yang disusun telah dieksekusi.',
);

// 5. Cacat
h(1, '5. Temuan Cacat');
h(2, '5.1 Rekapitulasi Cacat');
const sevs = ['Critical', 'High', 'Medium', 'Low'].filter((s) => bugs.some((b) => b.severity === s));
tbl(
  ['Status', ...sevs.map((s) => SEV[s]), 'Jumlah'],
  [
    ...BUG_ORDER.filter((st) => bugBy(st)).map((st) => [BUG_STATUS[st], ...sevs.map((s) => nf.format(bugs.filter((b) => b.status === st && b.severity === s).length)), nf.format(bugBy(st))]),
    ['**Total**', ...sevs.map((s) => `**${bugs.filter((b) => b.severity === s).length}**`), `**${bugs.length}**`],
  ],
  { align: ['l', ...sevs.map(() => 'r'), 'r'] },
);
h(2, '5.2 Cacat yang Masih Terbuka');
const openBugs = bugs.filter((b) => b.status === 'Open');
if (openBugs.length)
  tbl(
    ['No', 'Uraian cacat', 'Tingkat', 'Modul', 'Rencana uji'],
    openBugs.map((b) => [`#${b.no}`, clean(b.summary), SEV[b.severity] || b.severity || '—', modOf.get(b.key)?.nama || '—', planLabel(d.byKey[b.key], 60)]),
    { widths: [7, 45, 10, 18, 20], small: true },
  );
else p('Tidak ada cacat yang masih terbuka.');
p('Daftar seluruh cacat beserta statusnya disajikan pada Lampiran C.', { italic: true });

// 6. Fail & Block
h(1, '6. Kasus Uji Tidak Lulus dan Terhambat');
h(2, '6.1 Kasus Uji Tidak Lulus');
p(
  failRows.length
    ? `Terdapat ${failRows.length} kasus uji tidak lulus, ${failRows.filter((f) => f.t.priority === 'P1').length} di antaranya berprioritas P1. Sebaran per modul di bawah; rincian setiap kasus uji pada Lampiran B.`
    : 'Tidak ada kasus uji yang tidak lulus.',
);
const p1Fail = failRows.filter((f) => f.t.priority === 'P1');
if (p1Fail.length) {
  h(3, 'Kasus uji P1 tidak lulus');
  tbl(
    ['Modul', 'Rencana uji', 'Kasus uji', 'Keterangan'],
    p1Fail.map((f) => [f.m.nama, planLabel(f.r, 60), `${f.t.id}: ${cut(f.t.scenario, 110)}`, f.ket]),
    { widths: [18, 24, 34, 24], small: true },
  );
}
h(2, '6.2 Kasus Uji Terhambat');
p(`Terdapat ${nf.format(T.block)} kasus uji terhambat (${pc(T.block, execTc)} dari kasus uji yang dieksekusi). Penyebab umumnya:`);
ul(nar.penyebabBlock || []);
tbl(
  ['Modul', 'Tidak lulus', 'Terhambat', '% Terhambat'],
  modules.filter((m) => m.fin.length).map((m) => [m.nama, nf.format(m.c.fail), nf.format(m.c.block), pc(m.c.block, exe(m.c))]),
  { widths: [46, 18, 18, 18], align: ['l', 'r', 'r', 'r'] },
);

// 7. Keputusan
h(1, '7. Keputusan Product Owner / Business Analyst');
p(
  `Selama pengujian tercatat ${nf.format(keps.length)} keputusan atas perbedaan antara dokumen acuan dan aplikasi: ${nf.format(kepCount.berlaku || 0)} berlaku, ${nf.format(kepCount.dibatalkan || 0)} dibatalkan atau digantikan keputusan lain, dan **${nf.format(kepCount.menunggu || 0)} masih menunggu keputusan**. Keputusan yang berlaku telah dijadikan acuan hasil yang diharapkan pada rencana uji terkait.`,
);
const waiting = keps.filter((k) => k.status === 'menunggu');
if (waiting.length) {
  h(2, '7.1 Perbedaan yang Menunggu Keputusan');
  tbl(
    ['No', 'Tanggal', 'Rencana uji', 'Perbedaan'],
    waiting.map((k) => [k.id, k.tanggal, k.test, cut(k.isi, 260)]),
    { widths: [10, 13, 15, 62], small: true },
  );
}

// 8. Risiko
h(1, '8. Risiko dan Keterbatasan');
ul(nar.risiko || []);

// 9. Kesimpulan
h(1, '9. Kesimpulan dan Rekomendasi');
h(2, '9.1 Kesimpulan');
p(nar.kesimpulan);
const siapCount = modules.reduce((a, m) => ((a[m.siap] = (a[m.siap] || 0) + 1), a), {});
p(
  `Dari ${modules.length} kelompok modul: ${['Siap', 'Siap dengan catatan', 'Belum siap', 'Belum diuji']
    .filter((s) => siapCount[s])
    .map((s) => `${siapCount[s]} ${s.toLowerCase()}`)
    .join(', ')} (Subbab 2.1).`,
);
h(2, '9.2 Rekomendasi');
ul(nar.rekomendasi || []);

// Appendices — landscape section for the wide tables
B.push({ t: 'section', landscape: true });
h(1, 'Lampiran A. Rincian Hasil per Rencana Uji');
const rowsA = [];
let i = 0;
for (const m of modules) {
  if (!m.fin.length) continue;
  rowsA.push({ group: `${m.no}. ${m.nama}` });
  for (const r of m.fin)
    rowsA.push([String(++i), r.key, cut(r.title, 150), nf.format(r.total), nf.format(r.counts.pass), nf.format(r.counts.fail), nf.format(r.counts.block), pc(r.counts.pass, exe(r.counts)), r.execDate ? tgl(r.execDate) : '—']);
}
tbl(['No', 'ID', 'Rencana uji', 'Kasus uji', 'Lulus', 'Tidak lulus', 'Terhambat', '% Lulus', 'Eksekusi terakhir'], rowsA, {
  widths: [4, 5, 47, 7, 6, 7, 7, 6, 11],
  align: ['c', 'c', 'l', 'r', 'r', 'r', 'r', 'r', 'l'],
  small: true,
});
h(1, 'Lampiran B. Kasus Uji Tidak Lulus');
if (failRows.length) {
  const rowsB = [];
  let last = null;
  for (const f of failRows) {
    if (f.m !== last) rowsB.push({ group: `${f.m.no}. ${f.m.nama}` });
    last = f.m;
    rowsB.push([planLabel(f.r, 60), f.t.id, f.t.priority || '—', cut(f.t.scenario, 160), f.ket]);
  }
  tbl(['Rencana uji', 'Kasus uji', 'Prioritas', 'Skenario', 'Keterangan'], rowsB, { widths: [20, 8, 7, 40, 25], small: true });
} else p('Tidak ada kasus uji yang tidak lulus.');
h(1, 'Lampiran C. Daftar Cacat');
tbl(
  ['No', 'Uraian cacat', 'Tingkat', 'Status', 'Rencana uji', 'Tiket'],
  [...bugs]
    .sort((a, b) => BUG_ORDER.indexOf(a.status) - BUG_ORDER.indexOf(b.status) || a.no - b.no)
    .map((b) => [`#${b.no}`, clean(b.summary), SEV[b.severity] || b.severity || '—', BUG_STATUS[b.status] || b.status, planLabel(d.byKey[b.key], 60), b.ticket?.code || '—']),
  { widths: [5, 47, 8, 15, 17, 8], small: true },
);
h(1, 'Lampiran D. Rencana Uji Belum Dieksekusi');
if (draftPlans.length) {
  const rowsD = [];
  for (const m of modules) {
    const ds = m.rs.filter((r) => !r.final);
    if (!ds.length) continue;
    rowsD.push({ group: `${m.no}. ${m.nama}` });
    ds.forEach((r) => rowsD.push([r.key, cut(r.title, 170), nf.format(r.total)]));
  }
  tbl(['ID', 'Rencana uji', 'Kasus uji'], rowsD, { widths: [8, 80, 12], align: ['c', 'l', 'r'], small: true });
} else p('Tidak ada.');

// ---------- Markdown renderer ----------
function toMarkdown(blocks) {
  const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n+/g, '<br>').trim() || ' ';
  const out = [];
  const heads = blocks.filter((b) => b.t === 'h' && b.level <= 2);
  for (const b of blocks) {
    switch (b.t) {
      case 'title':
        out.push(`# ${b.text}`, '');
        break;
      case 'subtitle':
        out.push(`**${b.text}**`, '');
        break;
      case 'center':
        out.push(b.italic ? `_${b.text}_` : b.text, '');
        break;
      case 'h':
        out.push(`${'#'.repeat(b.level + 1)} ${b.text}`, '');
        break;
      case 'p':
        out.push(b.italic ? `_${b.text}_` : b.text, '');
        break;
      case 'bullets':
        out.push(...b.items.map((x) => `- ${x}`), '');
        break;
      case 'table':
        out.push(`| ${b.head.map(cell).join(' | ')} |`, `|${b.head.map((_, i) => ({ r: '---:', c: ':---:' })[(b.align || [])[i]] || '---').join('|')}|`);
        b.rows.forEach((r) => out.push(Array.isArray(r) ? `| ${r.map(cell).join(' | ')} |` : `| **${cell(r.group)}** |${' |'.repeat(b.head.length - 1)}`));
        out.push('');
        break;
      case 'toc':
        out.push(...heads.map((x) => `${x.level === 2 ? '  ' : ''}- ${x.text}`), '');
        break;
      case 'pagebreak':
      case 'section':
      case 'spacer':
        break;
      default:
        throw new Error(`Unknown block type: ${b.t}`);
    }
  }
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

// ---------- output ----------
const summary = {
  tanggal: todayIso,
  periode: [firstRun, lastRun],
  rencanaUji: { total: planTotal, dieksekusi: finals.length },
  kasusUji: { dieksekusi: execTc, ...T, ready: undefined },
  p1: P.P1,
  cacat: { total: bugs.length, terbuka: bugBy('Open') },
  modul: modules.map((m) => `${m.no}. ${m.nama}: ${m.siap}`),
  keputusan: kepCount,
  warnings: warnings.length,
};
warnings.forEach((w) => console.log(`! ${w}`));
(async () => {
  if (!CHECK_ONLY) {
    const folder = path.join(ROOT, kitConfig.get('laporan_pengujian.folder', 'results/laporan'));
    const base = argOf('--out') ? path.resolve(argOf('--out')) : path.join(folder, `${todayIso.replace(/-/g, '')}-laporan-hasil-pengujian`);
    fs.mkdirSync(path.dirname(base), { recursive: true });
    fs.writeFileSync(`${base}.md`, toMarkdown(B));
    const buf = await buildDocx(B, { title: `${judul} — ${subjudul}`, subject: 'Rangkuman hasil pengujian fungsional E2E', author: (nar.pengesahan || [])[0]?.nama || 'QA', footer: `Laporan Hasil Pengujian ${app.pendek} · v${nar.versi || '1.0'}` });
    fs.writeFileSync(`${base}.docx`, buf);
    summary.berkas = [`${path.relative(ROOT, base)}.docx`, `${path.relative(ROOT, base)}.md`].map((x) => x.replace(/\\/g, '/'));
  }
  console.log(JSON.stringify(summary));
  if (STRICT && warnings.length) process.exit(1);
})();
