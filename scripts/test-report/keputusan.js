#!/usr/bin/env node
// Registri keputusan QA (docs/keputusan.md) — dibaca /imp.plan & plan-lint.js.
//
// Usage (dari root repo):
//   node scripts/test-report/keputusan.js --test 0109 [--json]   keputusan berlaku + menunggu untuk satu test
//   node scripts/test-report/keputusan.js --check                validasi format tabel (exit 1 bila ada error)
//   node scripts/test-report/keputusan.js --next                 ID baru berikutnya
//   node scripts/test-report/keputusan.js --list [--json]        semua keputusan
//
// Lokasi registri: qa-kit.config.json → "keputusan" (default docs/keputusan.md). File tidak ada → registri kosong.
const fs = require('fs');
const path = require('path');
const kitConfig = require('../lib/kit-config');

const FILE = path.join(kitConfig.ROOT, kitConfig.get('keputusan', 'docs/keputusan.md'));
const COLS = ['ID', 'Tanggal', 'Oleh', 'Status', 'Test', 'Keputusan', 'Dampak', 'Dicabut'];
const STATUS = ['berlaku', 'menunggu', 'dibatalkan'];
const splitCells = (line) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());

/** Uraikan kolom Test ("0001, 0035-0072, *") menjadi pencocok nomor test. */
function testMatcher(raw) {
  const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
  const errors = [];
  const tests = parts.map((p) => {
    if (p === '*') return () => true;
    const m = p.match(/^(\d{4})(?:\s*-\s*(\d{4}))?$/);
    if (!m) {
      errors.push(`nilai Test "${p}" tidak dikenal (pakai NNNN, NNNN-NNNN, atau *)`);
      return () => false;
    }
    const a = +m[1];
    const b = m[2] ? +m[2] : a;
    return (n) => +n >= a && +n <= b;
  });
  return { match: (nnnn) => tests.some((t) => t(nnnn)), errors };
}

/** Parse registri → { entries, errors, file }. */
function load(file = FILE) {
  if (!fs.existsSync(file)) return { entries: [], errors: [], file, missing: true };
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const entries = [];
  const errors = [];
  lines.forEach((line, i) => {
    if (!/^\|\s*KEP-/.test(line)) return;
    const cells = splitCells(line);
    const at = `baris ${i + 1}`;
    if (cells.length !== COLS.length) {
      errors.push(`${at}: ${cells.length} kolom — wajib ${COLS.length} (${COLS.join(' | ')}); pastikan isi sel tanpa "|"`);
      return;
    }
    const e = Object.fromEntries(COLS.map((c, j) => [c.toLowerCase(), cells[j]]));
    e.line = i + 1;
    if (!/^KEP-\d{3}$/.test(e.id)) errors.push(`${at}: ID "${e.id}" — format KEP-NNN`);
    if (!/^\d{4}-\d{2}-\d{2}(\.\.\d{4}-\d{2}-\d{2})?$/.test(e.tanggal)) errors.push(`${at}: Tanggal "${e.tanggal}" — format YYYY-MM-DD atau YYYY-MM-DD..YYYY-MM-DD`);
    if (!STATUS.includes(e.status)) errors.push(`${at}: Status "${e.status}" — pilih ${STATUS.join(' / ')}`);
    const tm = testMatcher(e.test);
    tm.errors.forEach((m) => errors.push(`${at}: ${m}`));
    e.matchTest = tm.match;
    e.bugs = e.dicabut === '-' ? [] : (e.dicabut.match(/Bug #\d+/g) || []);
    if (e.dicabut !== '-' && !e.bugs.length) errors.push(`${at}: Dicabut "${e.dicabut}" — tulis "Bug #N" (pisah koma) atau "-"`);
    if (!e.keputusan) errors.push(`${at}: kolom Keputusan kosong`);
    entries.push(e);
  });
  const seen = new Set();
  for (const e of entries) {
    if (seen.has(e.id)) errors.push(`baris ${e.line}: ID ${e.id} ganda`);
    seen.add(e.id);
  }
  return { entries, errors, file };
}

/** Keputusan yang berlaku/menunggu untuk satu test (NNNN). */
function forTest(nnnn, reg = load()) {
  return reg.entries.filter((e) => e.status !== 'dibatalkan' && e.matchTest(nnnn));
}

/** Map "Bug #N" → keputusan berlaku yang mencabutnya, untuk satu test. */
function revokedBugs(nnnn, reg = load()) {
  const map = new Map();
  for (const e of forTest(nnnn, reg)) if (e.status === 'berlaku') for (const b of e.bugs) map.set(b, e.id);
  return map;
}

function nextId(reg = load()) {
  const max = Math.max(0, ...reg.entries.map((e) => +(e.id.match(/\d+/) || [0])[0]));
  return `KEP-${String(max + 1).padStart(3, '0')}`;
}

module.exports = { FILE, load, forTest, revokedBugs, nextId };

if (require.main === module) {
  const argv = process.argv.slice(2);
  const json = argv.includes('--json');
  const reg = load();
  const rel = path.relative(process.cwd(), reg.file);
  const strip = ({ matchTest, ...rest }) => rest;
  if (argv.includes('--check')) {
    if (reg.missing) {
      console.log(`${rel} tidak ada — registri kosong (buat dari kit-overlay/project/docs/keputusan.example.md)`);
      process.exit(0);
    }
    const n = (s) => reg.entries.filter((e) => e.status === s).length;
    console.log(`${rel}: ${reg.entries.length} keputusan · berlaku ${n('berlaku')} · menunggu ${n('menunggu')} · dibatalkan ${n('dibatalkan')}`);
    for (const e of reg.errors) console.log(`  ✗ ${e}`);
    if (!reg.errors.length) console.log('  ✓ valid');
    process.exit(reg.errors.length ? 1 : 0);
  } else if (argv.includes('--next')) {
    console.log(nextId(reg));
  } else if (argv.includes('--test')) {
    const t = argv[argv.indexOf('--test') + 1] || '';
    if (!/^\d{4}$/.test(t)) {
      console.error('Usage: keputusan.js --test NNNN');
      process.exit(1);
    }
    const list = forTest(t, reg);
    if (json) console.log(JSON.stringify(list.map(strip), null, 2));
    else if (!list.length) console.log(`Tidak ada keputusan untuk test ${t} di ${rel}.`);
    else {
      console.log(`Keputusan untuk test ${t} (${list.length}) — ${rel}:`);
      for (const e of list) {
        console.log(`- ${e.id} [${e.status}${e.status === 'menunggu' ? ' — BELUM final' : ''}] ${e.tanggal} (${e.oleh}): ${e.keputusan}`);
        console.log(`    Dampak: ${e.dampak}${e.bugs.length ? ` · Dicabut: ${e.bugs.join(', ')}` : ''}`);
      }
    }
  } else {
    if (json) console.log(JSON.stringify(reg.entries.map(strip), null, 2));
    else for (const e of reg.entries) console.log(`${e.id} [${e.status}] ${e.test} — ${e.keputusan}`);
  }
}
