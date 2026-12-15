#!/usr/bin/env node
// Cell-by-cell diff of two workbook versions (all sheets, merge masters only, plus merge ranges).
// Meant for the Excel Project Controller (qa-kit.config.json → sumber.project_controller), but works for any .xlsx.
//
// Usage (from repo root):
//   node scripts/sumber-data/xlsx-cell-diff.js --old <old.xlsx> --new <new.xlsx> [--sheet <name>]
//   node scripts/sumber-data/xlsx-cell-diff.js --git <rev> --new <tracked.xlsx>      old = <rev>:<path> from git
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { dumpWorkbook, norm } = require('./lib');

const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
};

const addrKey = (a) => {
  const m = a.match(/^([A-Z]+)(\d+)$/);
  const col = m[1].split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
  return Number(m[2]) * 1000 + col;
};

(async () => {
  const newFile = opt('--new');
  let oldFile = opt('--old');
  const rev = opt('--git');
  if (!newFile || (!oldFile && !rev)) {
    console.error('Usage: xlsx-cell-diff.js --old <old.xlsx> --new <new.xlsx> | --git <rev> --new <tracked.xlsx>');
    process.exit(2);
  }
  if (rev) {
    const rel = path.relative(process.cwd(), path.resolve(newFile)).split(path.sep).join('/');
    oldFile = path.join(os.tmpdir(), `xlsx-cell-diff-${Date.now()}.xlsx`);
    fs.writeFileSync(oldFile, execFileSync('git', ['show', `${rev}:${rel}`], { maxBuffer: 64 * 1024 * 1024 }));
  }
  const only = opt('--sheet');
  const A = new Map((await dumpWorkbook(oldFile)).map((s) => [s.name, s]));
  const Bs = await dumpWorkbook(newFile);
  const B = new Map(Bs.map((s) => [s.name, s]));

  let total = 0;
  for (const s of Bs) {
    if (only && s.name !== only) continue;
    const o = A.get(s.name);
    if (!o) {
      console.log(`\n### SHEET BARU: ${s.name} (${Object.keys(s.cells).length} sel, ${s.merges.length} merge)`);
      continue;
    }
    const keys = [...new Set([...Object.keys(o.cells), ...Object.keys(s.cells)])].filter((k) => norm(o.cells[k]) !== norm(s.cells[k]));
    const mergeAdd = s.merges.filter((m) => !o.merges.includes(m));
    const mergeDel = o.merges.filter((m) => !s.merges.includes(m));
    total += keys.length;
    console.log(`\n### ${s.name}: ${keys.length} sel berubah · merge +${mergeAdd.length} −${mergeDel.length}`);
    for (const k of keys.sort((x, y) => addrKey(x) - addrKey(y))) {
      console.log(`${k}: ${JSON.stringify(norm(o.cells[k]).slice(0, 300))} → ${JSON.stringify(norm(s.cells[k]).slice(0, 500))}`);
    }
    if (mergeAdd.length) console.log(`merge +: ${mergeAdd.join(' ')}`);
    if (mergeDel.length) console.log(`merge −: ${mergeDel.join(' ')}`);
  }
  for (const name of A.keys()) if (!B.has(name) && (!only || only === name)) console.log(`\n### SHEET DIHAPUS: ${name}`);
  console.log(`\nTotal sel berubah: ${total}`);
})();
