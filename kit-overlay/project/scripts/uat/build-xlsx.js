#!/usr/bin/env node
// Build the UAT workbook from results/uat/skenario/*.json by patching the template's XML
// (exceljs would drop the Dashboard chart, so the package is edited directly).
//
//   node scripts/uat/build-xlsx.js [--out <file.xlsx>] [--template <file.xlsx>] [--empty] [--force]
//
//   --empty   build with zero scenarios (used to (re)create a clean template)
//   --force   build even when validation reports errors
//
// Sheets: Dashboard (template, formulas re-ranged) · Test_Cases (rows + dropdowns) ·
//         Referensi_QA (sumber & catatan per skenario) · Daftar (hidden, dropdown source lists).
// Also writes the id lock (uat.file_id_lock) and the summary report (uat.laporan).
// Template assumption: cell styles 1–5 and 15 are the Google Sheets UAT template styles
// (1 header, 2/4 wrapped text, 3 bordered cell, 5 centred status, 15 empty status).
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const L = require('./lib');
const { validateAll } = require('./validate');

const argv = process.argv.slice(2);
const opt = (f) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : null);
const u = L.uatConfig();
const OUT = L.abs(opt('--out') || u.output);
const TEMPLATE = L.abs(opt('--template') || u.template);
const EMPTY = argv.includes('--empty');
const FORCE = argv.includes('--force');

// ---------- zip ----------
function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('template bukan file zip/xlsx yang valid');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = new Map();
  for (let k = 0; k < count; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('central directory rusak');
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nlen = buf.readUInt16LE(p + 28);
    const xlen = buf.readUInt16LE(p + 30);
    const clen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nlen);
    const dataStart = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(dataStart, dataStart + csize);
    if (!name.endsWith('/')) files.set(name, method === 8 ? zlib.inflateRawSync(raw) : Buffer.from(raw));
    p += 46 + nlen + xlen + clen;
  }
  return files;
}

function zip(files) {
  const names = [...files.keys()].sort((a, b) => (a === '[Content_Types].xml' ? -1 : b === '[Content_Types].xml' ? 1 : a.localeCompare(b)));
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const name of names) {
    const raw = files.get(name);
    const comp = zlib.deflateRawSync(raw);
    const crc = zlib.crc32(raw) >>> 0;
    const nb = Buffer.from(name, 'utf8');
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt16LE(8, 8);
    lh.writeUInt16LE(0x21, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18);
    lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(nb.length, 26);
    chunks.push(lh, nb, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(8, 10);
    ch.writeUInt16LE(0x21, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(raw.length, 24);
    ch.writeUInt16LE(nb.length, 28);
    ch.writeUInt32LE(offset, 42);
    central.push(ch, nb);
    offset += 30 + nb.length + comp.length;
  }
  const size = central.reduce((a, b) => a + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(names.length, 8);
  eocd.writeUInt16LE(names.length, 10);
  eocd.writeUInt32LE(size, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, ...central, eocd]);
}

// ---------- xml helpers ----------
const esc = (s) =>
  String(s)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const cell = (ref, style, text) =>
  text === '' || text == null
    ? `<c r="${ref}" s="${style}"/>`
    : `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(text)}</t></is></c>`;
// Test_Cases layout: [header, width, cell style]. Header & column widths are generated from this list
// (not copied from the template), so adding a column only needs a change here + the row values below.
const TC_COLUMNS = [
  ['UAT Scenario ID', 15.71, 2],
  ['Modul', 41.86, 3],
  ['Sub Modul', 30.71, 3],
  ['Tipe', 20.71, 3],
  ['User Persona', 35.71, 3],
  ['Nama Skenario Bisnis', 35.71, 4],
  ['Deskripsi Journey', 35.71, 2],
  ['Pre-condition', 30.71, 2],
  ['Langkah Eksekusi (User Flow)', 40.71, 4],
  ['Kriteria Penerimaan (Acceptance Criteria)', 71.57, 2],
  ['Actual Result (Temuan User)', 30.71, 2],
  ['Status UAT', 18.71, 5],
  ['Feedback / Keterangan', 25.71, 2],
  ['User Tester', 15.71, 3],
  ['Tanggal UAT', 15.71, 3],
];
const COLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, TC_COLUMNS.length).split('');
const colOf = (header) => COLS[TC_COLUMNS.findIndex(([h]) => h === header)];
const COL = { modul: colOf('Modul'), tipe: colOf('Tipe'), persona: colOf('User Persona'), status: colOf('Status UAT') };
const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

function sheetXml(colsXml, rowsXml, extra = '') {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet ${NS}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultColWidth="14.43" defaultRowHeight="15.0"/><cols>${colsXml}</cols><sheetData>${rowsXml}</sheetData>${extra}<pageMargins bottom="0.75" footer="0.0" header="0.0" left="0.7" right="0.7" top="0.75"/></worksheet>`;
}

/** Ensure a worksheet part exists in workbook.xml + rels + content types; returns its part path. */
function ensureSheet(files, name, state) {
  const wbName = 'xl/workbook.xml';
  let wb = files.get(wbName).toString('utf8');
  let rels = files.get('xl/_rels/workbook.xml.rels').toString('utf8');
  let ct = files.get('[Content_Types].xml').toString('utf8');
  const existing = wb.match(new RegExp(`<sheet [^>]*name="${name}"[^>]*r:id="([^"]+)"`));
  if (existing) {
    const target = rels.match(new RegExp(`Id="${existing[1]}"[^>]*Target="([^"]+)"`)) || rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${existing[1]}"`));
    return `xl/${target[1].replace(/^\/?xl\//, '')}`;
  }
  const used = [...files.keys()].map((k) => k.match(/^xl\/worksheets\/sheet(\d+)\.xml$/)).filter(Boolean).map((x) => +x[1]);
  const n = Math.max(0, ...used) + 1;
  const sheetIds = [...wb.matchAll(/sheetId="(\d+)"/g)].map((x) => +x[1]);
  const rid = `rIdUat${n}`;
  wb = wb.replace('</sheets>', `<sheet${state ? ` state="${state}"` : ''} name="${name}" sheetId="${Math.max(0, ...sheetIds) + 1}" r:id="${rid}"/></sheets>`);
  rels = rels.replace('</Relationships>', `<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${n}.xml"/></Relationships>`);
  ct = ct.replace('</Types>', `<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  files.set(wbName, Buffer.from(wb));
  files.set('xl/_rels/workbook.xml.rels', Buffer.from(rels));
  files.set('[Content_Types].xml', Buffer.from(ct));
  return `xl/worksheets/sheet${n}.xml`;
}

function sheetPartByName(files, name) {
  const wb = files.get('xl/workbook.xml').toString('utf8');
  const m = wb.match(new RegExp(`<sheet [^>]*name="${name}"[^>]*r:id="([^"]+)"`));
  if (!m) throw new Error(`template tidak punya sheet "${name}"`);
  const rels = files.get('xl/_rels/workbook.xml.rels').toString('utf8');
  const t = rels.match(new RegExp(`<Relationship [^>]*Id="${m[1]}"[^>]*>`))[0].match(/Target="([^"]+)"/)[1];
  return `xl/${t.replace(/^\/?xl\//, '')}`;
}

// ---------- data ----------
function loadRows() {
  if (EMPTY) return { active: [], all: [] };
  const all = [];
  for (const m of L.modules()) {
    const rows = L.readScenarios(m);
    if (rows) for (const r of rows) all.push({ ...r, _m: m });
  }
  return { active: all.filter((r) => !r.pensiun), all };
}

function main() {
  if (!EMPTY) {
    const report = validateAll(L.modules());
    const errs = report.reduce((a, r) => a + r.errors.length, 0);
    if (errs && !FORCE) {
      console.error(`✗ Validasi gagal (${errs} error). Jalankan: node scripts/uat/validate.js — atau --force untuk tetap build.`);
      process.exit(1);
    }
  }
  if (!fs.existsSync(TEMPLATE)) throw new Error(`template tidak ditemukan: ${path.relative(L.ROOT, TEMPLATE)}`);
  const files = unzip(fs.readFileSync(TEMPLATE));
  const { active, all } = loadRows();
  const hasil = L.readJson(u.file_hasil, {});
  const moduleNames = L.modules().map((m) => m.nama);

  // Daftar (hidden): dropdown source lists — avoids Excel's 255-char limit on inline lists.
  const lists = [
    ['Modul', moduleNames],
    ['Tipe', L.TIPE],
    ['User Persona', u.persona],
    ['Status UAT', u.status],
  ];
  const refPart = ensureSheet(files, 'Referensi_QA'); // created first so it sits before the hidden list sheet
  const daftarPart = ensureSheet(files, 'Daftar', 'hidden');
  const maxLen = Math.max(...lists.map(([, v]) => v.length));
  let dRows = `<row r="1">${lists.map(([h], c) => cell(`${'ABCD'[c]}1`, 1, h)).join('')}</row>`;
  for (let i = 0; i < maxLen; i++) dRows += `<row r="${i + 2}">${lists.map(([, v], c) => (v[i] ? cell(`${'ABCD'[c]}${i + 2}`, 3, v[i]) : '')).join('')}</row>`;
  files.set(daftarPart, Buffer.from(sheetXml('<col customWidth="1" min="1" max="4" width="34.71"/>', dRows)));
  const listRef = (c, v) => `Daftar!$${c}$2:$${c}$${v.length + 1}`;

  // Test_Cases.
  const tcPart = sheetPartByName(files, 'Test_Cases');
  let tc = files.get(tcPart).toString('utf8');
  const header = `<row r="1">${TC_COLUMNS.map(([h], c) => cell(`${COLS[c]}1`, 1, h)).join('')}</row>`;
  const colsXml =
    TC_COLUMNS.map(([, w], k) => `<col customWidth="1" min="${k + 1}" max="${k + 1}" width="${w}"/>`).join('') +
    `<col customWidth="1" min="${TC_COLUMNS.length + 1}" max="28" width="9.0"/>`;
  tc = /<cols>.*?<\/cols>/s.test(tc) ? tc.replace(/<cols>.*?<\/cols>/s, `<cols>${colsXml}</cols>`) : tc.replace('<sheetData', `<cols>${colsXml}</cols><sheetData`);
  const dataEnd = active.length + 1;
  const lastRow = Math.max(1000, dataEnd + 300);
  const statusIdx = COLS.indexOf(COL.status);
  let body = header;
  const unusedHasil = new Set(Object.keys(hasil));
  active.forEach((r, i) => {
    const n = i + 2;
    const h = hasil[r.id] || {};
    unusedHasil.delete(r.id);
    // Order must match TC_COLUMNS.
    const vals = [r.id, r.modul, r.submodul, r.tipe, L.tidy(r.persona), r.nama, L.tidy(r.deskripsi), L.tidy(r.precondition), L.tidy(r.langkah), L.tidy(r.kriteria), h.actual || '', h.status || 'NOT EXECUTED', h.feedback || '', h.tester || '', h.tanggal || ''];
    body += `<row r="${n}">${vals.map((v, c) => cell(`${COLS[c]}${n}`, TC_COLUMNS[c][2], v)).join('')}</row>`;
  });
  for (let n = dataEnd + 1; n <= lastRow; n++) body += `<row r="${n}" ht="15.75" customHeight="1">${COLS.map((c, k) => `<c r="${c}${n}" s="${k === statusIdx ? 15 : 3}"/>`).join('')}</row>`;
  tc = tc.replace(/<sheetData>.*<\/sheetData>|<sheetData\/>/s, `<sheetData>${body}</sheetData>`);

  // Persona dropdown only on single-persona rows (multi-persona cells are numbered lists) + empty rows.
  const dRanges = [];
  let start = null;
  for (let n = 2; n <= lastRow + 1; n++) {
    const ok = n <= lastRow && (n > dataEnd || L.personaList(active[n - 2].persona).length === 1);
    if (ok && start === null) start = n;
    if (!ok && start !== null) {
      const p = COL.persona;
      dRanges.push(start === n - 1 ? `${p}${start}` : `${p}${start}:${p}${n - 1}`);
      start = null;
    }
  }
  const dv = (sqref, ref, prompt) =>
    `<dataValidation type="list" allowBlank="1" showErrorMessage="1"${prompt ? ` showInputMessage="1" prompt="${prompt}"` : ''} sqref="${sqref}"><formula1>${ref}</formula1></dataValidation>`;
  const dvs = [
    dv(`${COL.modul}2:${COL.modul}${lastRow}`, listRef('A', moduleNames)),
    dv(`${COL.tipe}2:${COL.tipe}${lastRow}`, listRef('B', L.TIPE)),
    dv(dRanges.join(' '), listRef('C', u.persona)),
    dv(`${COL.status}2:${COL.status}${lastRow}`, listRef('D', u.status), 'Pilih status dari daftar'),
  ];
  const dvBlock = `<dataValidations count="${dvs.length}">${dvs.join('')}</dataValidations>`;
  if (/<dataValidations[\s>].*?<\/dataValidations>/s.test(tc)) tc = tc.replace(/<dataValidations[\s>].*?<\/dataValidations>/s, dvBlock);
  else tc = tc.replace(/(<printOptions|<pageMargins)/, `${dvBlock}$1`);
  files.set(tcPart, Buffer.from(tc));

  // Dashboard: formulas cover the whole data area; drop cached values so the sheet recalculates.
  // The template only counts IDs (column A) and statuses — any other column is re-pointed to the
  // current status column, so inserting columns in TC_COLUMNS keeps the counts correct.
  const dashPart = sheetPartByName(files, 'Dashboard');
  const dash = files
    .get(dashPart)
    .toString('utf8')
    .replace(/Test_Cases!([A-Z])2:\1\d+/g, (_, c) => {
      const col = c === 'A' ? 'A' : COL.status;
      return `Test_Cases!${col}2:${col}${lastRow}`;
    })
    .replace(/(<f>[^<]*<\/f>)<v>[^<]*<\/v>/g, '$1');
  files.set(dashPart, Buffer.from(dash));

  // Referensi_QA: every scenario incl. retired ones.
  const refHead = ['UAT Scenario ID', 'Modul', 'Sub Modul', 'Nama Skenario Bisnis', 'Status Skenario', 'Sumber Acuan', 'Catatan untuk BA / Asumsi'];
  const refL = 'ABCDEFG';
  let refRows = `<row r="1">${refHead.map((h, c) => cell(`${refL[c]}1`, 1, h)).join('')}</row>`;
  all.forEach((r, i) => {
    const n = i + 2;
    const v = [r.id, r.modul, r.submodul, r.nama, r.pensiun ? 'Pensiun' : 'Aktif', L.tidy(r.sumber), L.tidy(r.catatan)];
    refRows += `<row r="${n}">${v.map((x, c) => cell(`${refL[c]}${n}`, c === 0 ? 2 : 3, x)).join('')}</row>`;
  });
  const refCols = [16.71, 30.71, 30.71, 45.71, 14.71, 70.71, 80.71].map((w, k) => `<col customWidth="1" min="${k + 1}" max="${k + 1}" width="${w}"/>`).join('');
  files.set(refPart, Buffer.from(sheetXml(refCols, refRows, `<autoFilter ref="A1:G${Math.max(2, all.length + 1)}"/>`)));

  // Force recalculation on open (Excel & Google Sheets).
  const wb = files.get('xl/workbook.xml').toString('utf8');
  files.set('xl/workbook.xml', Buffer.from(/<calcPr[^>]*\/>/.test(wb) ? wb.replace(/<calcPr[^>]*\/>/, '<calcPr fullCalcOnLoad="1"/>') : wb.replace('</workbook>', '<calcPr fullCalcOnLoad="1"/></workbook>')));

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, zip(files));

  if (EMPTY) return console.log(`OK template kosong → ${path.relative(L.ROOT, OUT)}`);

  // Id lock: every id ever built (active + retired) with its module.
  const lockFile = L.abs(u.file_id_lock);
  const lock = L.readJson(u.file_id_lock, { ids: {} });
  for (const r of all) lock.ids[r.id] = { modul: r.modul, pensiun: !!r.pensiun };
  lock.diperbarui = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(lockFile, `${JSON.stringify(lock, null, 2)}\n`);

  writeReport(all, active, [...unusedHasil]);

  const per = {};
  for (const r of active) {
    const p = (per[r.modul] ||= { P: 0, N: 0 });
    p[r.tipe === 'Positive' ? 'P' : 'N']++;
  }
  console.log(`OK ${active.length} skenario aktif (${all.length - active.length} pensiun) → ${path.relative(L.ROOT, OUT)}`);
  for (const m of L.modules()) if (per[m.nama]) console.log(`  ${m.prefix.padEnd(10)} ${m.nama}: ${per[m.nama].P + per[m.nama].N} (P ${per[m.nama].P} / N ${per[m.nama].N})`);
  const missing = L.modules().filter((m) => !per[m.nama]).map((m) => m.prefix);
  if (missing.length) console.log(`  belum ada skenario: ${missing.join(', ')}`);
  if (unusedHasil.size) console.log(`  ! hasil UAT untuk ID yang tidak aktif: ${[...unusedHasil].join(', ')}`);
}

function writeReport(all, active, orphanHasil) {
  const hasil = L.readJson(u.file_hasil, {});
  const lines = [];
  const today = new Date().toISOString().slice(0, 10);
  lines.push(`# ${u.judul}`, '', `> Di-generate oleh \`node scripts/uat/build-xlsx.js\` (${today}). Jangan edit manual — ubah \`${u.dir_skenario}/*.json\` lalu build ulang.`, '');
  lines.push(`- Workbook: \`${u.output}\``, `- Skenario aktif: **${active.length}** · pensiun: ${all.length - active.length}`, `- ID terkunci: ${u.terkunci ? 'ya (UAT sudah berjalan — ID lama tidak boleh hilang)' : 'belum'}`, '');
  lines.push('## Ringkasan per modul', '', '| # | Modul | Prefix | Skenario | Positive | Negative | Status UAT (P/F/B/NE) | Sumber |', '|---|---|---|---|---|---|---|---|');
  for (const m of L.modules()) {
    const rs = active.filter((r) => r.modul === m.nama);
    const pos = rs.filter((r) => r.tipe === 'Positive').length;
    const st = { PASS: 0, FAIL: 0, BLOCK: 0, 'NOT EXECUTED': 0 };
    for (const r of rs) st[(hasil[r.id] && hasil[r.id].status) || 'NOT EXECUTED']++;
    const plans = L.testPlans(m).filter((p) => p.status === 'FINAL' || p.status === 'DRAFT');
    const src = plans.length ? `${plans.length} test plan (${plans.filter((p) => p.status === 'FINAL').length} FINAL)` : '⚠️ tipis (tanpa test plan)';
    lines.push(`| ${m.no} | ${m.nama} | ${m.prefix} | ${rs.length || '—'} | ${rs.length ? pos : '—'} | ${rs.length ? rs.length - pos : '—'} | ${rs.length ? `${st.PASS}/${st.FAIL}/${st.BLOCK}/${st['NOT EXECUTED']}` : '—'} | ${src} |`);
  }
  lines.push('', '## Catatan untuk BA / PO', '', '_Diambil apa adanya dari field `catatan` tiap skenario (juga ada di sheet Referensi_QA)._', '');
  for (const m of L.modules()) {
    const rs = all.filter((r) => r.modul === m.nama && L.tidy(r.catatan));
    if (!rs.length) continue;
    lines.push(`### ${m.nama}`, '');
    for (const r of rs) lines.push(`- **${r.id}**${r.pensiun ? ' _(pensiun)_' : ''} — ${r.nama}: ${L.tidy(r.catatan).replace(/\n+/g, ' ')}`);
    lines.push('');
  }
  if (orphanHasil.length) lines.push('## Hasil UAT tanpa skenario aktif', '', ...orphanHasil.map((id) => `- ${id}: ${JSON.stringify(hasil[id])}`), '');
  fs.writeFileSync(L.abs(u.laporan), `${lines.join('\n')}\n`);
}

try {
  main();
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(2);
}
