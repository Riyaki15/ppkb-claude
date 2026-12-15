#!/usr/bin/env node
// Pull UAT execution results (Actual Result, Status, Feedback, Tester, Tanggal) from a workbook
// downloaded from the team's Google Sheet into uat.file_hasil, keyed by scenario ID.
// The next build-xlsx run writes them back, so regenerating scenarios never loses tester input.
//
//   node scripts/uat/merge-hasil.js <unduhan.xlsx> [--dry-run]
//
// Columns are located by header text, so column order in the sheet may differ from the template.
const path = require('path');
const fs = require('fs');
const ExcelJS = require('exceljs');
const L = require('./lib');

const HEADERS = {
  id: /scenario id/i,
  actual: /actual result/i,
  status: /status uat/i,
  feedback: /feedback|keterangan/i,
  tester: /user tester|tester/i,
  tanggal: /tanggal/i,
};

function text(v) {
  if (v == null) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((t) => t.text).join('');
    if (v.text) return String(v.text);
    if ('result' in v) return text(v.result);
  }
  return String(v).trim();
}

async function main() {
  const argv = process.argv.slice(2);
  const file = argv.find((a) => !a.startsWith('--'));
  const dry = argv.includes('--dry-run');
  if (!file) throw new Error('pakai: node scripts/uat/merge-hasil.js <unduhan.xlsx> [--dry-run]');
  const u = L.uatConfig();

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.resolve(file));
  const ws = wb.getWorksheet('Test_Cases');
  if (!ws) throw new Error('sheet "Test_Cases" tidak ditemukan di file unduhan');

  const col = {};
  ws.getRow(1).eachCell((c, n) => {
    const h = text(c.value);
    for (const [k, re] of Object.entries(HEADERS)) if (!col[k] && re.test(h)) col[k] = n;
  });
  for (const k of ['id', 'status']) if (!col[k]) throw new Error(`kolom "${k}" tidak ditemukan di baris header`);

  const known = new Set();
  for (const m of L.modules()) for (const r of L.readScenarios(m) || []) known.add(r.id);
  const validStatus = new Set(u.status);

  const hasil = L.readJson(u.file_hasil, {});
  const changed = [];
  const unknown = [];
  const invalid = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const id = text(row.getCell(col.id).value);
    if (!/^UAT-[A-Z]+-\d{3}$/.test(id)) return;
    const rec = {};
    for (const k of ['actual', 'status', 'feedback', 'tester', 'tanggal']) if (col[k]) rec[k] = text(row.getCell(col[k]).value);
    // A date cell without date format arrives as an Excel serial number (days since 1899-12-30).
    if (/^\d{5}(\.\d+)?$/.test(rec.tanggal || '')) rec.tanggal = new Date(Date.UTC(1899, 11, 30) + Number(rec.tanggal) * 86400000).toISOString().slice(0, 10);
    if (rec.status && !validStatus.has(rec.status)) invalid.push(`${id}: status "${rec.status}"`);
    const empty = (!rec.status || rec.status === 'NOT EXECUTED') && !rec.actual && !rec.feedback && !rec.tester && !rec.tanggal;
    if (empty && !hasil[id]) return;
    if (!known.has(id)) unknown.push(id);
    const before = JSON.stringify(hasil[id] || {});
    const merged = Object.fromEntries(Object.entries({ ...(hasil[id] || {}), ...rec }).filter(([, v]) => v !== ''));
    if (JSON.stringify(merged) !== before) {
      changed.push(id);
      hasil[id] = merged;
    }
  });

  if (!dry) fs.writeFileSync(L.abs(u.file_hasil), `${JSON.stringify(hasil, null, 2)}\n`);
  console.log(`${dry ? '[dry-run] ' : ''}hasil diperbarui: ${changed.length} ID → ${u.file_hasil}`);
  if (changed.length) console.log(`  ${changed.join(', ')}`);
  if (unknown.length) console.log(`  ! ID tidak ada di skenario: ${unknown.join(', ')} (disimpan; muncul di laporan sebagai hasil tanpa skenario)`);
  if (invalid.length) console.log(`  ! status di luar daftar: ${invalid.join('; ')}`);
  console.log('Lanjut: node scripts/uat/build-xlsx.js');
}

main().catch((e) => {
  console.error(`✗ ${e.message}`);
  process.exit(2);
});
