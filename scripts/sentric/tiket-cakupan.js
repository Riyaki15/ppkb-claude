#!/usr/bin/env node
// Cakupan salinan tiket Sentric (docs/tiket/<KODE>.md) terhadap tiket yang dirujuk test-report.
// get_tiket_detail (MCP) memotong deskripsi ±2.000 karakter — salinan utuh dibutuhkan /imp.plan Langkah 2b.
//
// Usage (dari root repo):
//   node scripts/sentric/tiket-cakupan.js                 ringkasan + daftar tiket utama yang belum punya salinan
//   node scripts/sentric/tiket-cakupan.js --semua         daftar SEMUA tiket yang dirujuk (bukan hanya tiket utama)
//   node scripts/sentric/tiket-cakupan.js --kode-saja     kode tiket yang perlu disalin, satu per baris (input tiket-salin.js)
//   node scripts/sentric/tiket-cakupan.js --md <file>     tulis daftar kerja markdown (URL + test terdampak)
//   node scripts/sentric/tiket-cakupan.js --json
//   --umur <hari>   salinan lebih tua dari ini ditandai "perlu dicek ulang" (default 30)
//
// "Tiket utama" = tautan tiket pertama di section "## Tiket / Reference" sebuah test-report.
// Status terpotong dinilai dari panjang teks salinan: ≥ 1.990 karakter → deskripsi MCP pasti terpotong.
const fs = require('fs');
const path = require('path');
const kitConfig = require('../lib/kit-config');

const ROOT = kitConfig.ROOT;
const TESTS = path.join(ROOT, 'results/tests');
const TIKET = path.join(ROOT, 'docs/tiket');
const HOST = kitConfig.get('sentric.host', 'https://sentric.impstudio.id').replace(/\/+$/, '');
const MCP_LIMIT = 1990;

const argv = process.argv.slice(2);
const opt = (f) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : null);
const SEMUA = argv.includes('--semua');
const MAX_UMUR = +(opt('--umur') || 30);
const today = new Date();

// ---------- tiket yang dirujuk ----------
const ref = new Map(); // kode → { tests:Set, utama:Set }
const LINK = /\/ticket\/([0-9A-Z]{5,7})\/?/g;
for (const d of fs.readdirSync(TESTS).sort()) {
  const f = path.join(TESTS, d, 'test-report.md');
  if (!fs.existsSync(f) || /arsip/.test(d)) continue;
  const t = fs.readFileSync(f, 'utf8');
  const key = d.slice(0, 4);
  const refSec = (t.split(/^## Tiket \/ Reference\s*$/m)[1] || '').split(/^## /m)[0];
  const utama = (refSec.match(/\/ticket\/([0-9A-Z]{5,7})\/?/) || [])[1];
  for (const m of t.matchAll(LINK)) {
    const e = ref.get(m[1]) || ref.set(m[1], { tests: new Set(), utama: new Set() }).get(m[1]);
    e.tests.add(key);
  }
  if (utama) (ref.get(utama) || ref.set(utama, { tests: new Set([key]), utama: new Set() }).get(utama)).utama.add(key);
}

// ---------- salinan ----------
function readCopy(kode) {
  const f = path.join(TIKET, `${kode}.md`);
  if (!fs.existsSync(f)) return null;
  const t = fs.readFileSync(f, 'utf8');
  const fm = (t.match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
  const get = (k) => ((fm.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm')) || [])[1] || '').trim();
  const body = t.slice(t.indexOf('---', 3) + 3);
  // Panjang teks seperti versi MCP: judul section + isi, spasi dirapatkan
  const plain = body.replace(/^#+\s*/gm, '').replace(/\s+/g, ' ').trim();
  const disalin = get('disalin');
  const umur = /^\d{4}-\d{2}-\d{2}$/.test(disalin) ? Math.floor((today - new Date(disalin)) / 86400000) : null;
  return { disalin, umur, cakupan: get('cakupan'), sumber: get('sumber') || 'manual', panjang: plain.length, utuh: /seluruh tiket/i.test(get('cakupan')) };
}

const rows = [...ref.entries()].map(([kode, e]) => {
  const c = readCopy(kode);
  let status;
  if (!c) status = 'belum';
  else if (!c.utuh) status = 'sebagian';
  else if (c.umur !== null && c.umur > MAX_UMUR) status = 'lama';
  else status = 'ada';
  return {
    kode,
    url: `${HOST}/ticket/${kode}/`,
    utama: [...e.utama].sort(),
    tests: [...e.tests].sort(),
    status,
    salinan: c,
    terpotong_mcp: c ? c.panjang >= MCP_LIMIT : null,
  };
});
const orderStatus = { belum: 0, sebagian: 1, lama: 2, ada: 3 };
rows.sort((a, b) => b.utama.length - a.utama.length || orderStatus[a.status] - orderStatus[b.status] || b.tests.length - a.tests.length || a.kode.localeCompare(b.kode));

const scope = SEMUA ? rows : rows.filter((r) => r.utama.length);
const perlu = scope.filter((r) => r.status !== 'ada');

if (argv.includes('--json')) {
  console.log(JSON.stringify(scope, null, 2));
  process.exit(0);
}
if (argv.includes('--kode-saja')) {
  for (const r of perlu) console.log(r.kode);
  process.exit(0);
}

const count = (arr, s) => arr.filter((r) => r.status === s).length;
const utamaRows = rows.filter((r) => r.utama.length);
const lines = [];
lines.push(`Tiket dirujuk test-report: ${rows.length} (tiket utama ${utamaRows.length})`);
lines.push(`  tiket utama — salinan utuh ${count(utamaRows, 'ada')} · sebagian ${count(utamaRows, 'sebagian')} · lama (> ${MAX_UMUR} hari) ${count(utamaRows, 'lama')} · belum ${count(utamaRows, 'belum')}`);
lines.push(`  semua tiket — salinan utuh ${count(rows, 'ada')} · sebagian ${count(rows, 'sebagian')} · lama ${count(rows, 'lama')} · belum ${count(rows, 'belum')}`);
const withCopy = rows.filter((r) => r.salinan);
lines.push(`  dari ${withCopy.length} salinan, ${withCopy.filter((r) => r.terpotong_mcp).length} cukup panjang sehingga deskripsi MCP-nya pasti terpotong (≥ ${MCP_LIMIT} karakter)`);
console.log(lines.join('\n'));
console.log(`\nPerlu disalin / dicek ulang (${SEMUA ? 'semua tiket' : 'tiket utama'}): ${perlu.length}`);
for (const r of perlu.slice(0, 40)) {
  const ket = r.status === 'belum' ? 'belum ada' : r.status === 'sebagian' ? `sebagian (${r.salinan.cakupan})` : `disalin ${r.salinan.disalin} (${r.salinan.umur} hari)`;
  console.log(`  ${r.kode}  ${ket.padEnd(28).slice(0, 60)}  utama: ${r.utama.join(',') || '-'}  dirujuk: ${r.tests.length} test`);
}
if (perlu.length > 40) console.log(`  … +${perlu.length - 40} lagi (--json / --md untuk daftar lengkap)`);
console.log('\nSalin otomatis (butuh sesi web Sentric): node scripts/sentric/tiket-cakupan.js --kode-saja | node scripts/sentric/tiket-salin.js --stdin');

const mdOut = opt('--md');
if (mdOut) {
  const md = [
    '# Daftar Kerja Salinan Tiket Sentric',
    '',
    `Dibuat ${today.toISOString().slice(0, 10)} oleh \`scripts/sentric/tiket-cakupan.js\`${SEMUA ? ' (semua tiket)' : ' (tiket utama)'}. Salinan disimpan di \`docs/tiket/<KODE>.md\` (format di \`docs/tiket/README.md\`).`,
    '',
    '| Kode | Status | Tiket utama untuk | Dirujuk test | URL |',
    '|---|---|---|---|---|',
    ...perlu.map((r) => `| ${r.kode} | ${r.status}${r.salinan?.disalin ? ` (${r.salinan.disalin})` : ''} | ${r.utama.join(', ') || '-'} | ${r.tests.length} | ${r.url} |`),
    '',
  ].join('\n');
  fs.writeFileSync(path.resolve(mdOut), md);
  console.log(`Daftar kerja ditulis: ${mdOut}`);
}
