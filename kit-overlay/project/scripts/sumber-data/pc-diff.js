#!/usr/bin/env node
// Compare two Sentric Project Control snapshots per item UUID (all columns + 7 phase flags).
//
// Usage (from repo root):
//   node scripts/sumber-data/pc-diff.js --old <export.xlsx|mcp.json> --new <export.xlsx|mcp.json> [--json out.json]
//
// Snapshots: Sentric web export (docs/dokumen/project-control_*.xlsx) or the saved output of the MCP tool
// list_project_control. MCP output is capped at 100 items: when the new side is truncated, items missing from it
// are reported as "tidak terbaca", not as removed.
const fs = require('fs');
const { PHASES, loadPc } = require('./lib');

const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : null;
};

const FIELDS = ['milestone', 'role', 'modul', 'fitur', 'sub_fitur', 'item_pekerjaan', 'acceptance_criteria'];
const flags = (it) => PHASES.map(([k]) => (it[k] ? 1 : 0)).join('');

function stats(items) {
  const perMs = {};
  for (const it of items) {
    const s = (perMs[it.milestone] ||= { items: 0, feBe: 0, qa: 0, ac: 0 });
    s.items++;
    if (it.fe && it.be) s.feBe++;
    if (it.qa) s.qa++;
    if (it.acceptance_criteria) s.ac++;
  }
  const sum = (k) => Object.values(perMs).reduce((a, s) => a + s[k], 0);
  return { items: items.length, feBe: sum('feBe'), qa: sum('qa'), ac: sum('ac'), perMs };
}

(async () => {
  const oldFile = opt('--old');
  const newFile = opt('--new');
  if (!oldFile || !newFile) {
    console.error('Usage: pc-diff.js --old <file> --new <file> [--json out.json]');
    process.exit(2);
  }
  const a = await loadPc(oldFile);
  const b = await loadPc(newFile);
  const A = new Map(a.items.map((it) => [it.id, it]));
  const B = new Map(b.items.map((it) => [it.id, it]));

  // MCP output truncates item_pekerjaan at ~200 chars, so that field is only compared export ↔ export.
  const mcpSide = !/\.xlsx$/i.test(a.source) || !/\.xlsx$/i.test(b.source);
  const added = b.items.filter((it) => !A.has(it.id));
  const missing = a.items.filter((it) => !B.has(it.id));
  const changed = [];
  let shifted = 0;
  for (const it of b.items) {
    const o = A.get(it.id);
    if (!o) continue;
    if (o.nomor !== it.nomor) shifted++;
    const diff = [];
    for (const f of FIELDS) {
      if (f === 'acceptance_criteria' && (o.acceptance_criteria_truncated || it.acceptance_criteria_truncated)) continue;
      if (f === 'item_pekerjaan' && mcpSide) continue;
      if (o[f] !== it[f]) diff.push({ field: f, from: o[f], to: it[f] });
    }
    const phase = PHASES.filter(([k]) => o[k] !== it[k]).map(([k]) => `${k}${it[k] ? '+' : '-'}`);
    if (diff.length || phase.length) changed.push({ id: it.id, from: o.nomor, nomor: it.nomor, milestone: it.milestone, sub_fitur: it.sub_fitur, diff, phase });
  }
  const sa = stats(a.items);
  const sb = stats(b.items);

  const line = (it) => `#${it.nomor} | ${it.milestone} | ${it.role} | ${it.sub_fitur} | ${flags(it)}`;
  console.log(`LAMA ${a.source}: ${a.items.length}/${a.total} item${a.truncated ? ' (terpotong)' : ''}`);
  console.log(`BARU ${b.source}: ${b.items.length}/${b.total} item${b.truncated ? ' (terpotong)' : ''}`);
  console.log(`FE+BE ${sa.feBe} → ${sb.feBe} · QA ${sa.qa} → ${sb.qa} · AC terisi ${sa.ac} → ${sb.ac} · nomor bergeser ${shifted}`);
  console.log(`\n== BARU (${added.length}) ==`);
  added.forEach((it) => console.log(`${line(it)}\n   ITEM: ${it.item_pekerjaan.slice(0, 300)}\n   AC: ${it.acceptance_criteria.slice(0, 400) || '-'}`));
  console.log(`\n== ${b.truncated ? 'TIDAK TERBACA (output baru terpotong)' : 'DIHAPUS'} (${missing.length}) ==`);
  missing.forEach((it) => console.log(line(it)));
  console.log(`\n== BERUBAH (${changed.length}) ==`);
  for (const c of changed) {
    console.log(`#${c.from}→#${c.nomor} | ${c.milestone} | ${c.sub_fitur}${c.phase.length ? ' | fase ' + c.phase.join(',') : ''}`);
    c.diff.forEach((d) => console.log(`   ${d.field}: ${JSON.stringify(d.from.slice(0, 300))}\n     → ${JSON.stringify(d.to.slice(0, 300))}`));
  }
  console.log('\n== PER MILESTONE (item · FE+BE · AC) ==');
  for (const ms of new Set([...Object.keys(sa.perMs), ...Object.keys(sb.perMs)])) {
    const o = sa.perMs[ms] || { items: 0, feBe: 0, ac: 0 };
    const n = sb.perMs[ms] || { items: 0, feBe: 0, ac: 0 };
    const mark = o.items !== n.items || o.feBe !== n.feBe || o.ac !== n.ac ? ' *' : '';
    console.log(`${ms}: ${o.items}·${o.feBe}·${o.ac} → ${n.items}·${n.feBe}·${n.ac}${mark}`);
  }
  if (b.truncated) console.log('\n! Sisi BARU terpotong: angka per milestone hanya untuk item yang terbaca.');

  const out = opt('--json');
  if (out) fs.writeFileSync(out, JSON.stringify({ old: a.source, new: b.source, added, missing, changed, shifted, stats: { old: sa, new: sb } }, null, 1));
})();
