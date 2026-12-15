#!/usr/bin/env node
// Highest ID per prefix in a reference document, so new rules/ambiguities never collide with IDs added
// by other sessions. Also lists IDs defined more than once as a table row ("| ID | ..."), ignoring rows
// marked "(ringkas)" and "s.d." ranges.
//
// Usage (from repo root):
//   node scripts/sumber-data/ref-ids.js [<dokumen>] [--prefix P-HPK]
//   Default <dokumen> = dokumen acuan peran "probis" di qa-kit.config.json.
const fs = require('fs');

const argv = process.argv.slice(2);
const pi = argv.indexOf('--prefix');
const onlyPrefix = pi >= 0 ? argv[pi + 1] : null;
const file = argv.find((a, i) => !a.startsWith('--') && i !== pi + 1) || (require('../lib/kit-config').doc('probis') || {}).path;
if (!file) {
  console.error('Tidak ada <dokumen> dan qa-kit.config.json tidak punya dokumen acuan peran "probis".');
  process.exit(1);
}
if (!fs.existsSync(file)) {
  console.error(`Dokumen ${file} tidak ditemukan.`);
  process.exit(1);
}
const text = fs.readFileSync(file, 'utf8');

const max = {};
for (const m of text.matchAll(/\b((?:BRP|VRP|STP|AMB|INT|MAP|UDF-\d{4}|CB|RFE|MI-\d{4}|GAP-RW|REV)|P-[A-Z]{2,5}-[PNE])-?(\d+)\b/g)) {
  const prefix = m[1];
  const n = Number(m[2]);
  if (!max[prefix] || n > max[prefix]) max[prefix] = n;
}
const pad = (p, n) => (p.startsWith('P-') ? `${p}${String(n).padStart(2, '0')}` : `${p}-${String(n).padStart(3, '0')}`);

const rows = Object.keys(max)
  .filter((p) => !onlyPrefix || p.startsWith(onlyPrefix))
  .sort();
for (const p of rows) console.log(`${p.padEnd(12)} terakhir ${pad(p, max[p])} → berikutnya ${pad(p, max[p] + 1)}`);

const defs = {};
for (const line of text.split(/\r?\n/)) {
  const m = line.match(/^\| ((?:BRP|VRP|STP|AMB)-\d+) \|/);
  if (m) (defs[m[1]] ||= []).push(line);
}
const dup = Object.entries(defs).filter(([, l]) => l.length > 1);
if (dup.length) {
  console.log(`\nDidefinisikan >1 kali (cek apakah memang ringkasan §13–§15 + rincian): ${dup.length}`);
  dup.slice(0, 40).forEach(([id, l]) => console.log(`  ${id} ×${l.length}`));
}
