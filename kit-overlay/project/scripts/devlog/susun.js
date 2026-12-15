#!/usr/bin/env node
// Reorder the module-centric tables of the QA devlog ("Test yang Dibuat", "Coverage per Fitur")
// by the report layout (qa-kit.config.json → dashboard.susunan) — the same order as /imp.dashboard and /imp.slide.
//
//   node scripts/devlog/susun.js            # rewrite devlog in place
//   node scripts/devlog/susun.js --check    # exit 1 when the tables are not in layout order (no write)
//
// Each table gets group rows "| | **<no>. <Modul>** | … |" (no leading number → ignored by qa-data.js parsing).
// Rows inside a group follow the template position (sub order from config, then spec number); rows whose spec
// is unknown keep their relative order at the end of the table under "Belum dipetakan".
'use strict';
const fs = require('fs');
const { collectQaData } = require('../lib/qa-data.js');
const kitConfig = require('../lib/kit-config.js');

const CHECK = process.argv.includes('--check');
const file = kitConfig.devlogPath();
if (!file || !fs.existsSync(file)) {
  console.log('Devlog belum ada (qa-kit.config.json → devlog: ' + (kitConfig.get('devlog', '') || 'kosong') + ') — tidak ada yang diurutkan.');
  process.exit(0);
}
const d = collectQaData();
const susunan = d.susunan;

const groupLabel = (g) => (g.no ? `${g.no}. ${g.nama}` : g.nama);
const order = []; // spec key → { gi, pos, sub }
susunan.forEach((g, gi) => {
  const subOf = {};
  (g.subs || []).forEach((s) => s.rs.forEach((r) => (subOf[r.key] = s.nama)));
  g.rs.forEach((r, pos) => (order[r.key] = { gi, pos, sub: subOf[r.key] || null }));
});

const nl = /\r\n/.test(fs.readFileSync(file, 'utf8')) ? '\r\n' : '\n';
let text = fs.readFileSync(file, 'utf8');

const GROUP_ROW = /^\| *\| \*\*[^|]*\*\* \|/;
const specOf = (cell) => (cell.match(/\b(\d{4})(?:-[a-z0-9-]+-test)?\b/) || [])[1] || null;

function reorder(heading, keyOfRow, renumber) {
  const start = text.indexOf(`${nl}## ${heading}${nl}`);
  if (start < 0) throw new Error(`Bagian "## ${heading}" tidak ditemukan`);
  const end = text.indexOf(`${nl}## `, start + 4);
  const sec = text.slice(start, end < 0 ? undefined : end);
  const lines = sec.split(nl);
  const first = lines.findIndex((l, i) => i > 0 && /^\|/.test(l) && /^\|[-| ]+\|$/.test(lines[i + 1] || ''));
  if (first < 0) throw new Error(`Tabel di "## ${heading}" tidak ditemukan`);
  let last = first + 2;
  while (last < lines.length && /^\|/.test(lines[last])) last++;
  const cols = lines[first].split('|').length - 2;
  const body = lines.slice(first + 2, last).filter((l) => !GROUP_ROW.test(l));

  let prev = null;
  const rows = body.map((l, i) => {
    const k = keyOfRow(l, prev);
    if (k) prev = k;
    const o = (k && order[k]) || null;
    return { l, i, k, o };
  });
  const sorted = [...rows].sort((a, b) => {
    if (!a.o || !b.o) return (a.o ? 0 : 1) - (b.o ? 0 : 1) || a.i - b.i;
    return a.o.gi - b.o.gi || a.o.pos - b.o.pos || a.i - b.i;
  });

  const blank = (label) => `| | **${label}** |` + ' |'.repeat(Math.max(0, cols - 2));
  const out = [];
  let gi = -2;
  let n = 0;
  for (const r of sorted) {
    const g = r.o ? r.o.gi : -1;
    if (g !== gi) {
      out.push(blank(g >= 0 ? groupLabel(susunan[g]) : 'Belum dipetakan ke susunan laporan'));
      gi = g;
    }
    out.push(renumber ? r.l.replace(/^\| *\d+ *\|/, `| ${++n} |`) : r.l);
  }
  const changed = out.join(nl) !== lines.slice(first + 2, last).join(nl);
  const unmapped = rows.filter((r) => !r.o).map((r) => r.l.slice(0, 70));
  const newSec = [...lines.slice(0, first + 2), ...out, ...lines.slice(last)].join(nl);
  text = text.slice(0, start) + newSec + (end < 0 ? '' : text.slice(end));
  return { heading, rows: rows.length, changed, unmapped };
}

// "Test yang Dibuat": spec file in column 2.
const r1 = reorder('Test yang Dibuat', (l) => specOf(l.split('|')[2] || ''), true);

// "Coverage per Fitur": spec number in the Fitur cell, e.g. "(0159 v3)". Rows without a number inherit the
// previous row's spec (continuation rows such as "Master Hari Libur — hitung hari kerja") or match by name.
// Name → spec aliases come from qa-kit.config.json → devlog_alias: [{ "awalan": "Master Negara", "test": "0021" }].
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BY_NAME = (kitConfig.get('devlog_alias', []) || [])
  .filter((a) => a && a.awalan && a.test)
  .map((a) => [new RegExp('^\\| *' + escRe(a.awalan) + '(?![\\w])'), String(a.test)]);
const r2 = reorder(
  'Coverage per Fitur',
  (l, prev) => {
    const named = BY_NAME.find(([re]) => re.test(l));
    if (named) return named[1];
    const m = (l.split('|')[1] || '').match(/\((\d{4})\b/);
    return m ? m[1] : prev;
  },
  false,
);

const res = [r1, r2];
for (const r of res) {
  console.log(`${r.heading}: ${r.rows} baris${r.changed ? ' — urutan diubah' : ' — sudah urut'}`);
  for (const u of r.unmapped) console.log(`  ! belum dipetakan: ${u}`);
}
for (const i of d.layoutIssues || []) console.log(`! Susunan laporan: ${i}`);
if (CHECK) process.exit(res.some((r) => r.changed) ? 1 : 0);
fs.writeFileSync(file, text);
