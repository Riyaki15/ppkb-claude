#!/usr/bin/env node
// Generate the QA slide report (.pptx) from the same data as the monitoring dashboard.
//
// Usage (from repo root):
//   node scripts/slide/gen.js                       write docs/rangkuman/<YYYYMMDD>-laporan-qa.pptx
//   node scripts/slide/gen.js --out <file.pptx>     write to a specific file (e.g. overwrite an existing deck)
//   node scripts/slide/gen.js --check               validate narrative.json against the reports only, write nothing
//
// Numbers (TC status, bugs, tickets, run trend) come from scripts/lib/qa-data.js. Judgement that cannot be computed
// (fail category per TC, recurring patterns, block causes, decisions, follow-ups) lives in scripts/slide/narrative.json
// and is checked against the reports: every Fail TC must be categorised and every categorised TC must still be Fail.
const fs = require('fs');
const path = require('path');
const PptxGenJS = require('pptxgenjs');
const { collectQaData, ROOT } = require('../lib/qa-data');
const kitConfig = require('../lib/kit-config');

const argv = process.argv.slice(2);
const argOf = (flag) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : null;
};
const CHECK_ONLY = argv.includes('--check');
const NARRATIVE = path.resolve(argOf('--narrative') || path.join(__dirname, 'narrative.json'));

const d = collectQaData();
const { nf, pct, tgl, executed, reports, byKey, finals, exec, bugs, bugOpen, extraTickets, runs, trend, issues, susunan } = d;
// Config problems in qa-kit.config.json → dashboard.susunan are reported apart from report↔devlog sync issues,
// with the same "! Susunan laporan: …" wording as the dashboard generator.
const layoutIssues = issues.filter((i) => i.startsWith('Susunan laporan'));
const syncIssues = issues.filter((i) => !i.startsWith('Susunan laporan'));
const nar = JSON.parse(fs.readFileSync(NARRATIVE, 'utf8'));

// ---------- narrative validation ----------
const warnings = [];
const failTcs = []; // { key, tc, cat }
for (const r of finals) {
  for (const t of r.tcs.values()) {
    if (t.status !== 'fail') continue;
    const cat = nar.failTc?.[r.key]?.[t.id];
    if (!cat) warnings.push(`${r.key} ${t.id} Fail tetapi belum dikategorikan di narrative.json (failTc).`);
    else if (!nar.kategoriFail[cat]) warnings.push(`${r.key} ${t.id}: kategori "${cat}" tidak ada di kategoriFail.`);
    failTcs.push({ key: r.key, tc: t.id, cat: cat && nar.kategoriFail[cat] ? cat : '_none' });
  }
}
for (const [key, tcs] of Object.entries(nar.failTc || {})) {
  for (const tc of Object.keys(tcs)) {
    const t = byKey[key]?.tcs.get(tc);
    if (!t) warnings.push(`narrative.json failTc ${key} ${tc}: TC tidak ada di report.`);
    else if (t.status !== 'fail') warnings.push(`narrative.json failTc ${key} ${tc}: status sekarang ${t.status}, bukan Fail — hapus atau pindahkan.`);
  }
}
const lastRun = runs.map((r) => r.date).sort().pop();
if (nar.ditinjau && lastRun && lastRun > nar.ditinjau) {
  warnings.push(`Riwayat Run terakhir ${lastRun} lebih baru dari narrative.json "ditinjau" ${nar.ditinjau} — tinjau ulang pola, block, keputusan, dan tindak lanjut.`);
}
const report = () => {
  console.log(
    JSON.stringify({
      final: finals.length, tc: executed(exec), ...{ pass: exec.pass, fail: exec.fail, block: exec.block }, bugs: bugs.length, bugOpen,
      modul: susunan.filter((g) => !g.lain).length, lainnya: susunan.find((g) => g.lain)?.rs.length || 0,
      warnings: warnings.length, susunanIssues: layoutIssues.length, syncIssues: syncIssues.length,
    }),
  );
  warnings.forEach((w) => console.log(`! ${w}`));
  layoutIssues.forEach((i) => console.log(`! ${i}`));
  syncIssues.forEach((i) => console.log(`! sinkronisasi: ${i}`));
};
if (CHECK_ONLY) {
  report();
  process.exit(warnings.length ? 1 : 0);
}

// ---------- derived content ----------
const BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const runDates = runs.map((r) => r.date).sort();
const periode = (() => {
  const [a, b] = [runDates[0], runDates[runDates.length - 1]];
  if (!a) return '–';
  const [ya, ma, da] = [a.slice(0, 4), +a.slice(5, 7), +a.slice(8, 10)];
  const [yb, mb, db] = [b.slice(0, 4), +b.slice(5, 7), +b.slice(8, 10)];
  if (ya === yb && ma === mb) return `${da}–${db} ${BULAN_PANJANG[ma - 1]} ${ya}`;
  return `${da} ${BULAN_PANJANG[ma - 1]}${ya === yb ? '' : ` ${ya}`} – ${db} ${BULAN_PANJANG[mb - 1]} ${yb}`;
})();
const dataPer = tgl(lastRun);
const qaMd = (() => {
  try {
    return fs.readFileSync(path.join(ROOT, '.ai-driven-development/qa.md'), 'utf8');
  } catch {
    return '';
  }
})();
const tester = (qaMd.match(/tester_name:\s*"?([^"\n]+)"?/) || [])[1] || '–';
const baseUrl = ((qaMd.match(/base_url:\s*"?([^"\n]+)"?/) || [])[1] || '').replace(/^https?:\/\//, '');

const shortName = (key) => byKey[key].name;
// Template order (qa-kit.config.json → dashboard.susunan), shared with the dashboard: modules numbered 1, 2, … and a
// trailing unnumbered "lainnya" group. Every slide that lists modules or specs follows this order.
const groupLabel = (g) => (g.no ? `${g.no}. ${g.nama}` : g.nama);
const groupOf = Object.fromEntries(susunan.flatMap((g) => g.rs.map((r) => [r.key, g])));
const posOf = Object.fromEntries(susunan.flatMap((g) => g.rs).map((r, i) => [r.key, i]));
const byTemplate = (a, b) => (posOf[a] ?? 1e6) - (posOf[b] ?? 1e6) || a.localeCompare(b);
const modules = [...finals].sort((a, b) => byTemplate(a.key, b.key)); // FINAL specs in template order
const finalsOf = (rs) => rs.filter((r) => r.final);
const countsOf = (rs) => {
  const c = { pass: 0, fail: 0, block: 0 };
  finalsOf(rs).forEach((r) => ['pass', 'fail', 'block'].forEach((k) => (c[k] += r.counts[k])));
  return c;
};
const done = susunan.filter((g) => g.finals > 0); // template modules with at least one FINAL plan
const pending = susunan.filter((g) => !g.lain && g.finals === 0);
const catCount = (key, cat) => failTcs.filter((f) => f.key === key && f.cat === cat).length;
const CATS = [...Object.keys(nar.kategoriFail), ...(failTcs.some((f) => f.cat === '_none') ? ['_none'] : [])];
const catMeta = (cat) =>
  cat === '_none'
    ? { judul: 'Belum dikategorikan', keterangan: 'Tambahkan ke failTc di narrative.json', tindakLanjut: 'Kategorikan', warna: 'block' }
    : nar.kategoriFail[cat];
const catLabel = (cat) => catMeta(cat).judul.toLowerCase();
const bugFails = failTcs.filter((f) => f.cat === 'bug').length;
const bugClosed = bugs.filter((b) => b.status === 'Ditutup' || b.status === 'Dicabut').length; // ditutup/dicabut
const bugFixed = bugs.length - bugOpen - bugClosed;
const openNoTicket = bugs.filter((b) => b.status === 'Open' && !b.ticket);
const likelyFixed = bugs.filter((b) => b.status === 'Tampaknya diperbaiki');

// ---------- deck ----------
const C = {
  navy: '1F3A5F', ink: '1F2937', muted: '6B7280', line: 'D1D5DB', bg: 'F5F7FA', white: 'FFFFFF',
  pass: '2E7D32', fail: 'C62828', block: '9CA3AF', amber: 'B45309', totalFill: 'E5EAF1',
};
const FONT = 'Calibri';
// Table cell margins in INCHES [T, R, B, L]. pptxgenjs reads margins as points only when the first value is >= 1,
// so a leading 0 makes the rest inches (6 → 6 in) and crushes the widest column into one letter per line.
const CELL_MARGIN = [0.03, 0.08, 0.03, 0.08];
const CELL_MARGIN_TALL = [0.05, 0.1, 0.05, 0.1];
const W = 13.33;
const MX = 0.6;
const CW = W - 2 * MX;
const TABLE_Y = 1.45;
const TABLE_BOTTOM = 6.55;
// Rows (incl. header) that still fit at a readable height (≥ 0.24 in) between TABLE_Y and TABLE_BOTTOM.
const MAX_TABLE_ROWS = 21;

const pres = new PptxGenJS();
pres.layout = 'LAYOUT_WIDE';
pres.author = tester;
pres.title = `Laporan QA E2E ${nar.judul}`;

let n = 0;
const slideNo = {};
function header(s, title, sub) {
  s.background = { color: C.white };
  s.addShape(pres.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.12, fill: { color: C.navy }, line: { color: C.navy } });
  s.addText(title, { x: MX, y: 0.35, w: CW, h: 0.6, fontFace: FONT, fontSize: 26, bold: true, color: C.navy, margin: 0 });
  if (sub) s.addText(sub, { x: MX, y: 0.95, w: CW, h: 0.4, fontFace: FONT, fontSize: 13, color: C.muted, margin: 0 });
}
function footer(s) {
  s.addText(`QA E2E · ${kitConfig.get('app.nama_pendek', 'Aplikasi')} · data per ${dataPer}`, { x: MX, y: 7.05, w: 8, h: 0.3, fontFace: FONT, fontSize: 9, color: C.muted, margin: 0 });
  s.addText(String(n), { x: W - MX - 0.5, y: 7.05, w: 0.5, h: 0.3, fontFace: FONT, fontSize: 9, color: C.muted, align: 'right', margin: 0 });
}
function addSlide(id) {
  n++;
  if (id) slideNo[id] = n;
  return pres.addSlide();
}
function bullets(s, items, box) {
  s.addText(
    items.map((t) => ({ text: t, options: { bullet: { indent: 18 }, paraSpaceAfter: 8 } })),
    { fontFace: FONT, fontSize: box.fontSize || 15, color: C.ink, valign: 'top', margin: 0, ...box },
  );
}
const th = (t, extra = {}) => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.navy }, ...extra } });
// Shrink rows (and then font) so a table of any length stays above the footer.
const fitRows = (rowCount, maxH) => {
  const h = Math.min(maxH, (TABLE_BOTTOM - TABLE_Y) / rowCount);
  return { rowH: h, fontSize: h >= 0.3 ? 11 : h >= 0.26 ? 10 : 9 };
};
const subTitle = (title, x, y, w) =>
  ({ text: title, opts: { x, y, w, h: 0.45, fontFace: FONT, fontSize: 18, bold: true, color: C.navy, margin: 0 } });
// Slide numbers referenced from earlier slides are known only after layout; order is fixed below.
const ORDER = ['cover', 'ringkasan', 'chart', 'trend', 'tabel', 'fail', 'bug', 'pola', 'block', 'keputusan'];
ORDER.forEach((id, i) => (slideNo[id] = i + 1));

// 1. Cover
{
  const s = addSlide('cover');
  s.background = { color: C.navy };
  s.addText('Laporan QA E2E', { x: MX, y: 2.0, w: 12, h: 0.6, fontFace: FONT, fontSize: 20, color: 'C7D2E0', margin: 0 });
  s.addText(nar.judul, { x: MX, y: 2.6, w: 12, h: 1.0, fontFace: FONT, fontSize: 40, bold: true, color: C.white, margin: 0 });
  s.addText(nar.subjudul || '', { x: MX, y: 3.6, w: 12, h: 0.5, fontFace: FONT, fontSize: 18, color: 'C7D2E0', margin: 0 });
  s.addText(
    [
      { text: `Periode eksekusi: ${periode}`, options: { breakLine: true } },
      { text: `Tester: ${tester}`, options: { breakLine: true } },
      { text: `Environment: staging${baseUrl ? ` (${baseUrl})` : ''} · Playwright` },
    ],
    { x: MX, y: 5.2, w: 12, h: 1.2, fontFace: FONT, fontSize: 14, color: C.white, margin: 0 },
  );
}

// 2. Ringkasan
{
  const s = addSlide('ringkasan');
  const noFail = done.filter((g) => countsOf(g.rs).fail === 0);
  const withFail = done.filter((g) => countsOf(g.rs).fail > 0).sort((a, b) => countsOf(b.rs).fail - countsOf(a.rs).fail);
  const tplDone = done.filter((g) => !g.lain).length;
  header(s, 'Ringkasan', `${modules.length} test plan FINAL dieksekusi otomatis di staging · ${tplDone} dari ${susunan.filter((g) => !g.lain).length} modul template`);
  const total = executed(exec);
  const tiles = [
    ['Test case', nf.format(total), C.navy, `${modules.length} test plan FINAL · ${tplDone} modul`],
    ['Pass', nf.format(exec.pass), C.pass, `${pct(exec.pass, exec.pass + exec.fail)} dari TC yang dieksekusi`],
    ['Fail', nf.format(exec.fail), C.fail, `${bugFails} di antaranya bug — rincian di slide ${slideNo.fail}`],
    ['Block', nf.format(exec.block), C.block, `${pct(exec.block, total)} dari total — prasyarat belum siap`],
    ['Bug', String(bugs.length), C.amber, `${bugOpen} open · ${bugFixed} diperbaiki/tampaknya · ${bugClosed} ditutup/dicabut`],
  ];
  const tw = (CW - 4 * 0.25) / 5;
  tiles.forEach(([label, val, col, note], i) => {
    const x = MX + i * (tw + 0.25);
    s.addShape(pres.ShapeType.rect, { x, y: 1.6, w: tw, h: 1.9, fill: { color: C.bg }, line: { color: C.line } });
    s.addShape(pres.ShapeType.rect, { x, y: 1.6, w: 0.08, h: 1.9, fill: { color: col }, line: { color: col } });
    s.addText(label, { x: x + 0.25, y: 1.75, w: tw - 0.35, h: 0.35, fontFace: FONT, fontSize: 13, color: C.muted, margin: 0 });
    s.addText(val, { x: x + 0.25, y: 2.1, w: tw - 0.35, h: 0.8, fontFace: FONT, fontSize: 40, bold: true, color: col, margin: 0 });
    s.addText(note, { x: x + 0.25, y: 2.9, w: tw - 0.35, h: 0.5, fontFace: FONT, fontSize: 10.5, color: C.ink, margin: 0, valign: 'top' });
  });
  const items = [
    `Modul di slide ${slideNo.chart} & ${slideNo.tabel} berurutan sesuai susunan laporan tim (sama dengan dashboard); bug diberi nomor modulnya.`,
    noFail.length ? `Modul tanpa Fail: ${noFail.map(groupLabel).join(', ')}.` : 'Semua modul yang dieksekusi masih punya TC Fail.',
    withFail.length
      ? `Fail tersisa di ${withFail.length} modul; terbanyak ${withFail.slice(0, 2).map((g) => `${groupLabel(g)} (${countsOf(g.rs).fail})`).join(' dan ')}.`
      : 'Tidak ada TC Fail.',
    ...(pending.length ? [`Belum dieksekusi: ${pending.map((g) => `${groupLabel(g)} (${g.rs.length} plan DRAFT)`).join(', ')}.`] : []),
    ...(nar.sorotan || []),
  ];
  bullets(s, items, { x: MX, y: 3.8, w: CW, h: 3.1, fontSize: 14 });
  footer(s);
}

// 3. Hasil per modul (chart)
{
  const s = addSlide('chart');
  // One bar per template module (dashboard "Progres per modul"); modules without a FINAL plan keep an empty bar so
  // every template item stays visible.
  header(s, 'Hasil per modul', 'Jumlah test case Pass / Fail / Block per modul, urutan susunan laporan · (plan FINAL / total plan)');
  const labels = susunan.map((g) => `${groupLabel(g)} (${g.finals}/${g.rs.length})`);
  const cs = susunan.map((g) => countsOf(g.rs));
  s.addChart(
    pres.ChartType.bar,
    [
      { name: 'Pass', labels, values: cs.map((c) => c.pass) },
      { name: 'Fail', labels, values: cs.map((c) => c.fail) },
      { name: 'Block', labels, values: cs.map((c) => c.block) },
    ],
    {
      x: MX, y: 1.45, w: CW, h: 5.5, barDir: 'bar', barGrouping: 'stacked', barGapWidthPct: 40,
      chartColors: [C.pass, C.fail, C.block], catAxisOrientation: 'maxMin',
      catAxisLabelFontSize: susunan.length > 24 ? 8 : susunan.length > 16 ? 9 : 11, catAxisLabelFontFace: FONT, catAxisLabelColor: C.ink,
      valAxisLabelFontSize: 10, valAxisLabelColor: C.muted, valGridLine: { color: 'E5E7EB', size: 0.5 },
      showLegend: true, legendPos: 't', legendFontSize: 11, legendFontFace: FONT,
      showValue: true, dataLabelFontSize: 9, dataLabelColor: C.white, dataLabelFormatCode: '#;;;',
    },
  );
  footer(s);
}

// 4. Tren eksekusi
{
  const s = addSlide('trend');
  header(s, 'Tren hasil eksekusi', 'Jumlah TC per tanggal — hasil terakhir tiap spec sampai tanggal itu (Riwayat Run di devlog)');
  const labels = trend.map((t) => tgl(t.date).replace(/ \d{4}$/, ''));
  s.addChart(
    pres.ChartType.bar,
    [
      { name: 'Pass', labels, values: trend.map((t) => t.pass) },
      { name: 'Fail', labels, values: trend.map((t) => t.fail) },
      { name: 'Block', labels, values: trend.map((t) => t.block) },
    ],
    {
      x: MX, y: 1.45, w: CW, h: 5.2, barDir: 'col', barGrouping: 'stacked', barGapWidthPct: 80,
      chartColors: [C.pass, C.fail, C.block],
      catAxisLabelFontSize: 11, catAxisLabelFontFace: FONT, catAxisLabelColor: C.ink,
      valAxisLabelFontSize: 10, valAxisLabelColor: C.muted, valGridLine: { color: 'E5E7EB', size: 0.5 },
      showLegend: true, legendPos: 't', legendFontSize: 11, legendFontFace: FONT,
      showValue: true, dataLabelFontSize: 9, dataLabelColor: C.white, dataLabelFormatCode: '#;;;',
    },
  );
  s.addText(trend.map((t) => `${tgl(t.date).replace(/ \d{4}$/, '')}: ${t.specs} spec`).join(' · '), {
    x: MX, y: 6.7, w: CW, h: 0.3, fontFace: FONT, fontSize: 10, color: C.muted, margin: 0,
  });
  footer(s);
}

// 5. Rincian hasil per modul
{
  const s = addSlide('tabel');
  // Template order (dashboard "Hasil per modul"): one row per module, plus sub-module rows only where a sub has Fail
  // (Master Data alone has 20+ subs). Modules without a FINAL plan stay as a dimmed "belum dieksekusi" row.
  header(s, 'Rincian hasil per modul', `Urutan susunan laporan · sub-modul ditampilkan bila ada Fail · status terakhir ${periode}`);
  const c = { align: 'center' };
  const jenisFont = 9; // the widest, wordiest column: smaller type keeps a busy module to two lines
  const catSummary = (keys) =>
    CATS.map((cat) => [failTcs.filter((f) => f.cat === cat && keys.includes(f.key)).length, catLabel(cat)])
      .filter(([v]) => v)
      .map(([v, l]) => `${v} ${l}`)
      .join(' · ');
  const failSpecs = (rs) =>
    finalsOf(rs)
      .filter((r) => r.counts.fail)
      .map((r) => `${r.key} (${r.counts.fail})`)
      .join(', ');
  const numCells = (k, fill, strong) => {
    const noFail = k.fail === 0;
    return [
      { text: nf.format(executed(k)), options: { fill, ...c, bold: strong } },
      { text: nf.format(k.pass), options: { fill, ...c, color: C.pass, bold: strong } },
      { text: noFail ? '–' : nf.format(k.fail), options: { fill, ...c, color: noFail ? C.muted : C.fail, bold: !noFail } },
      { text: k.block ? nf.format(k.block) : '–', options: { fill, ...c, color: C.muted } },
      { text: pct(k.pass, k.pass + k.fail), options: { fill, ...c, color: noFail ? C.pass : C.ink } },
    ];
  };
  const groupRows = [];
  const subRows = []; // [index in groupRows after which the sub row goes, row]
  susunan.forEach((g, i) => {
    const fill = { color: i % 2 ? C.white : C.bg };
    const plan = `${g.finals}/${g.rs.length}`;
    if (!g.finals) {
      groupRows.push([
        { text: groupLabel(g), options: { fill, color: C.muted } },
        { text: plan, options: { fill, ...c, color: C.muted } },
        ...['', '', '', '', ''].map(() => ({ text: '–', options: { fill, ...c, color: C.muted } })),
        { text: g.rs.length ? `Belum dieksekusi · ${nf.format(g.total)} TC di plan DRAFT` : 'Belum ada test plan', options: { fill, color: C.muted, italic: true } },
      ]);
      return;
    }
    const k = countsOf(g.rs);
    const keys = finalsOf(g.rs).map((r) => r.key);
    const notes = [];
    if (k.fail) notes.push(`${catSummary(keys)} — ${failSpecs(g.rs)}`);
    else notes.push('Tanpa Fail');
    const emptySubs = g.subs.filter((x) => !x.rs.length).length;
    if (emptySubs) notes.push(`${emptySubs} sub-modul belum ada test plan`);
    groupRows.push([
      { text: groupLabel(g), options: { fill, bold: true } },
      { text: plan, options: { fill, ...c } },
      ...numCells(k, fill, true),
      { text: notes.join(' · '), options: { fill, color: k.fail ? C.ink : C.muted, italic: !k.fail, fontSize: jenisFont } },
    ]);
    for (const x of g.subs) {
      const xk = countsOf(x.rs);
      if (!xk.fail) continue;
      const xkeys = finalsOf(x.rs).map((r) => r.key);
      subRows.push([
        groupRows.length - 1,
        [
          { text: `   › ${x.nama}`, options: { fill } },
          { text: `${x.finals}/${x.rs.length}`, options: { fill, ...c, color: C.muted } },
          ...numCells(xk, fill, false),
          { text: `${catSummary(xkeys)} — ${failSpecs(x.rs)}`, options: { fill, fontSize: jenisFont } },
        ],
      ]);
    }
  });
  // Sub rows only while the table still fits (header + groups + total + subs ≤ MAX_TABLE_ROWS).
  const withSubs = 1 + groupRows.length + 1 + subRows.length <= MAX_TABLE_ROWS;
  const rows = [[th('Modul (susunan laporan)'), th('Plan', c), th('TC', c), th('Pass', c), th('Fail', c), th('Block', c), th('Pass rate*', c), th('Jenis Fail — spec (jumlah Fail)')]];
  groupRows.forEach((row, gi) => {
    rows.push(row);
    if (withSubs) subRows.filter(([at]) => at === gi).forEach(([, sub]) => rows.push(sub));
  });
  const tot = { bold: true, fill: { color: C.totalFill } };
  rows.push([
    { text: `Total · ${done.filter((g) => !g.lain).length} modul dieksekusi`, options: tot },
    { text: `${finals.length}/${reports.length}`, options: { ...tot, ...c } },
    { text: nf.format(executed(exec)), options: { ...tot, ...c } },
    { text: nf.format(exec.pass), options: { ...tot, ...c, color: C.pass } },
    { text: nf.format(exec.fail), options: { ...tot, ...c, color: C.fail } },
    { text: nf.format(exec.block), options: { ...tot, ...c } },
    { text: pct(exec.pass, exec.pass + exec.fail), options: { ...tot, ...c } },
    { text: CATS.map((cat) => [failTcs.filter((f) => f.cat === cat).length, catLabel(cat)]).filter(([v]) => v).map(([v, l]) => `${v} ${l}`).join(' · '), options: tot },
  ]);
  const fit = fitRows(rows.length, 0.34);
  s.addTable(rows, {
    x: MX, y: TABLE_Y, w: CW, colW: [3.0, 0.75, 0.8, 0.8, 0.75, 0.75, 0.95, 4.33], fontFace: FONT, fontSize: fit.fontSize,
    color: C.ink, border: { type: 'solid', pt: 0.5, color: C.line }, rowH: fit.rowH, valign: 'middle', margin: CELL_MARGIN,
  });
  s.addText(
    `* Pass rate = Pass ÷ (Pass + Fail); TC Block tidak dihitung. Plan = plan FINAL / total plan. Susunan dari qa-kit.config.json → dashboard.susunan. Rincian TC per jenis Fail di slide ${slideNo.fail}.`,
    { x: MX, y: 6.65, w: CW, h: 0.3, fontFace: FONT, fontSize: 10, color: C.muted, margin: 0 },
  );
  footer(s);
}

// 6. Fail menurut penyebab
{
  const s = addSlide('fail');
  header(s, `${exec.fail} TC Fail menurut penyebab`, 'Tidak semua Fail adalah bug — sebagian perilaku yang perlu dikonfirmasi atau menunggu keputusan PO · spec berurutan sesuai susunan laporan');
  const colorOf = { fail: C.fail, amber: C.amber, block: C.block };
  const rows = [[th('Jenis Fail'), th('Jml', { align: 'center' }), th('TC (per spec)'), th('Tindak lanjut')]];
  CATS.filter((cat) => failTcs.some((f) => f.cat === cat)).forEach((cat, i) => {
    const m = catMeta(cat);
    const items = failTcs.filter((f) => f.cat === cat);
    const keys = [...new Set(items.map((f) => f.key))].sort(byTemplate);
    const tcText = keys.map((k) => `${k} ${items.filter((f) => f.key === k).map((f) => f.tc).join(', ')}`).join(' · ');
    const fill = { color: i % 2 ? C.white : C.bg };
    rows.push([
      { text: [{ text: m.judul, options: { bold: true, color: C.ink, breakLine: true } }, { text: m.keterangan, options: { fontSize: 10, color: C.muted } }], options: { fill } },
      { text: String(items.length), options: { fill, align: 'center', bold: true, fontSize: 16, color: colorOf[m.warna] || C.fail } },
      { text: tcText, options: { fill } },
      { text: m.tindakLanjut, options: { fill } },
    ]);
  });
  if (rows.length === 1) rows.push([{ text: 'Tidak ada TC Fail.' }, { text: '0' }, { text: '–' }, { text: '–' }]);
  const rowH = Math.min(1.2, (TABLE_BOTTOM - TABLE_Y - 0.4) / (rows.length - 1));
  s.addTable(rows, {
    x: MX, y: TABLE_Y, w: CW, colW: [3.6, 0.7, 4.83, 3.0], fontFace: FONT, fontSize: 11.5, color: C.ink,
    border: { type: 'solid', pt: 0.5, color: C.line }, rowH: [0.4, ...rows.slice(1).map(() => rowH)], valign: 'middle', margin: CELL_MARGIN_TALL,
  });
  footer(s);
}

// 7. Bug ditemukan
{
  const s = addSlide('bug');
  header(s, 'Bug ditemukan', `${bugs.length} bug · ${bugOpen} open · ${bugFixed} diperbaiki/tampaknya diperbaiki · ${bugClosed} ditutup/dicabut · ${openNoTicket.length} belum dibuat tiket`);
  const stColor = (st) => (st === 'Open' ? C.fail : st === 'Diperbaiki' ? C.pass : st === 'Ditutup' || st === 'Dicabut' ? C.muted : C.amber);
  const rows = [[th('No'), th('Modul'), th('Ringkasan'), th('Severity'), th('Status'), th('Tiket')]];
  // Many bugs → show Open ones only, newest first; older Open bugs fold into one row.
  const compact = bugs.length > MAX_TABLE_ROWS - 3;
  const pool = compact ? bugs.filter((b) => b.status === 'Open').sort((a, b) => b.no - a.no) : bugs;
  const maxBugRows = MAX_TABLE_ROWS - 4;
  const shown = pool.length > maxBugRows ? pool.slice(0, maxBugRows - 1) : pool;
  const hidden = pool.filter((b) => !shown.includes(b));
  shown.forEach((b, i) => {
    const fill = { color: i % 2 ? C.white : C.bg };
    const ticket = b.ticket ? b.ticket.code : b.status === 'Open' ? 'Belum' : '—';
    rows.push([
      { text: `#${b.no}`, options: { fill } },
      {
        text: b.key && byKey[b.key]
          ? [
              ...(groupOf[b.key]?.no ? [{ text: `${groupOf[b.key].no} · `, options: { color: C.muted } }] : []),
              { text: shortName(b.key) },
            ]
          : '–',
        options: { fill },
      },
      { text: b.summary.replace(/`/g, ''), options: { fill } },
      { text: b.severity, options: { fill, bold: b.severity !== 'Low' } },
      { text: b.status, options: { fill, color: stColor(b.status), bold: true } },
      { text: ticket, options: { fill, color: b.ticket ? C.ink : C.muted, italic: !b.ticket } },
    ]);
  });
  if (hidden.length) {
    rows.push([
      { text: '…', options: { color: C.muted } },
      { text: `${hidden.length} bug open lain`, options: { italic: true } },
      { text: hidden.map((b) => `#${b.no}`).join(', '), options: { color: C.muted } },
      { text: '', options: {} },
      { text: 'Open', options: { color: C.fail, bold: true } },
      { text: '', options: {} },
    ]);
  }
  const fit = fitRows(rows.length, 0.31);
  s.addTable(rows, {
    x: MX, y: TABLE_Y, w: CW, colW: [0.6, 2.1, 5.33, 1.1, 1.9, 1.1], fontFace: FONT, fontSize: Math.min(10.5, fit.fontSize),
    color: C.ink, border: { type: 'solid', pt: 0.5, color: C.line }, rowH: fit.rowH, valign: 'middle', margin: CELL_MARGIN,
  });
  const notes = compact
    ? [`Hanya bug Open yang ditampilkan (terbaru di atas); ${bugFixed} diperbaiki/tampaknya diperbaiki dan ${bugClosed} ditutup ada di devlog & dashboard.`]
    : ['"Tampaknya diperbaiki" = TC terkait lulus pada run ulang; menunggu konfirmasi status tiket dari Dev.'];
  notes[0] += ` Angka di depan nama modul = nomor modul pada susunan laporan (slide ${slideNo.tabel}).`;
  if (extraTickets.length) {
    notes.push(
      `Tiket bug di luar penomoran: ${extraTickets
        .map((x) => {
          const t = x.key && x.tc ? byKey[x.key]?.tcs.get(x.tc) : null;
          return `${x.code} ${x.key ? shortName(x.key) : ''} (TC ${t ? (t.status === 'pass' ? 'lulus' : t.status === 'fail' ? 'gagal' : t.status) : '–'})`;
        })
        .join(' · ')}.`,
    );
  }
  s.addText(notes.map((t, i) => ({ text: t, options: { breakLine: i < notes.length - 1 } })), {
    x: MX, y: Math.max(6.45, TABLE_Y + fit.rowH * rows.length + 0.05), w: CW, h: 0.5, fontFace: FONT, fontSize: 10, color: C.muted, margin: 0, valign: 'top',
  });
  footer(s);
}

// 8. Pola temuan
{
  const s = addSlide('pola');
  header(s, 'Pola temuan yang berulang', 'Masalah yang sama muncul di beberapa modul — lebih efisien diperbaiki di komponen bersama');
  const cards = (nar.pola || []).slice(0, 4);
  const cw = (CW - 0.3) / 2;
  cards.forEach((p, i) => {
    const x = MX + (i % 2) * (cw + 0.3);
    const y = 1.55 + Math.floor(i / 2) * 2.7;
    s.addShape(pres.ShapeType.rect, { x, y, w: cw, h: 2.45, fill: { color: C.bg }, line: { color: C.line } });
    s.addText(p.judul, { x: x + 0.3, y: y + 0.2, w: cw - 0.6, h: 0.5, fontFace: FONT, fontSize: 18, bold: true, color: C.navy, margin: 0 });
    s.addText(p.isi, { x: x + 0.3, y: y + 0.75, w: cw - 0.6, h: 0.8, fontFace: FONT, fontSize: 14, color: C.ink, margin: 0, valign: 'top' });
    s.addText(p.bukti, { x: x + 0.3, y: y + 1.6, w: cw - 0.6, h: 0.7, fontFace: FONT, fontSize: 12, color: C.muted, margin: 0, valign: 'top' });
  });
  footer(s);
}

// 9. Block & kendala
{
  const s = addSlide('block');
  header(s, `Mengapa ${nf.format(exec.block)} test case Block`, 'Block = prasyarat belum tersedia, bukan kegagalan aplikasi');
  const half = (CW - 0.5) / 2;
  const x2 = MX + half + 0.5;
  for (const [title, items, x] of [['Penyebab Block', nar.penyebabBlock || [], MX], ['Kendala lingkungan staging', nar.kendala || [], x2]]) {
    const t = subTitle(title, x, 1.5, half);
    s.addText(t.text, t.opts);
    bullets(s, items, { x, y: 2.05, w: half, h: 4.8, fontSize: 14 });
  }
  footer(s);
}

// 10. Keputusan & tindak lanjut
{
  const s = addSlide('keputusan');
  header(s, 'Keputusan yang dibutuhkan & tindak lanjut');
  const half = (CW - 0.5) / 2;
  const x2 = MX + half + 0.5;
  const follow = [
    ...(openNoTicket.length ? [`Laporkan ${openNoTicket.length} bug yang belum bertiket ke Sentric (${openNoTicket.map((b) => `#${b.no}`).join(', ')}).`] : []),
    ...(likelyFixed.length ? [`Konfirmasi ke Dev status tiket bug yang tampaknya diperbaiki (${likelyFixed.map((b) => `#${b.no}`).join(', ')}).`] : []),
    ...(nar.tindakLanjut || []),
  ];
  for (const [title, items, x] of [['Perlu keputusan PO / BA / Dev', nar.keputusan || [], MX], ['Tindak lanjut QA', follow, x2]]) {
    const t = subTitle(title, x, 1.2, half);
    s.addText(t.text, t.opts);
    bullets(s, items, { x, y: 1.75, w: half, h: 5.1, fontSize: 14 });
  }
  footer(s);
}

if (n !== ORDER.length) throw new Error(`slide order mismatch: ${n} slides vs ${ORDER.length}`);

const wib = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 10).replace(/-/g, '');
const OUT = path.resolve(argOf('--out') || path.join(ROOT, `docs/rangkuman/${wib}-laporan-qa.pptx`));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
pres
  .writeFile({ fileName: OUT })
  .then(() => {
    console.log(`written ${path.relative(ROOT, OUT)} (${n} slide)`);
    report();
  })
  .catch((e) => {
    console.error(e.code === 'EBUSY' ? `${OUT} sedang dibuka (WPS/PowerPoint) — tutup dulu lalu ulangi.` : e);
    process.exit(1);
  });
