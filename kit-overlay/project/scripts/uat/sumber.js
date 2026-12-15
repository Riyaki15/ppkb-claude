#!/usr/bin/env node
// Source list per UAT module (input for /imp.uat agents) + overview for the module picker.
//
//   node scripts/uat/sumber.js                 overview: all modules, scenario count, test plan FINAL/DRAFT
//   node scripts/uat/sumber.js <modul…|all>    source detail per module (markdown)
//   node scripts/uat/sumber.js <modul…> --json same, as JSON
//
// <modul> = number, name, prefix (MDT / UAT-MDT) or slug from qa-kit.config.json → uat.modul.
const fs = require('fs');
const path = require('path');
const L = require('./lib');

const argv = process.argv.slice(2);
const asJson = argv.includes('--json');
const refs = argv.filter((a) => !a.startsWith('--'));

function detail(m) {
  const u = L.uatConfig();
  const plans = L.testPlans(m);
  const scen = L.readScenarios(m);
  return {
    no: m.no,
    nama: m.nama,
    prefix: m.prefix,
    file_skenario: path.relative(L.ROOT, L.scenarioFile(m)).split(path.sep).join('/'),
    skenario_ada: scen ? scen.filter((s) => !s.pensiun).length : 0,
    test_plan: plans,
    probis: { path: u.sumber_utama.probis, section: m.probis, umum: u.sumber_umum.probis },
    prototipe: { path: u.sumber_utama.prototipe, section: m.prototipe, umum: u.sumber_umum.prototipe },
    sekunder: (m.sekunder || []).map((p) => ({ path: p, ada: fs.existsSync(L.abs(p)) })),
    sumber_tipis: plans.filter((p) => p.status === 'FINAL' || p.status === 'DRAFT').length === 0,
  };
}

function overview() {
  const rows = L.modules().map((m) => {
    const d = detail(m);
    const cnt = (s) => d.test_plan.filter((p) => p.status === s).length;
    return { ...d, final: cnt('FINAL'), draft: cnt('DRAFT'), arsip: cnt('ARSIP') };
  });
  if (asJson) return console.log(JSON.stringify(rows, null, 2));
  console.log('| # | Modul | Prefix | Skenario | Test plan FINAL / DRAFT (arsip dilewati) |');
  console.log('|---|---|---|---|---|');
  for (const r of rows) {
    const tp = r.final + r.draft ? `${r.final} / ${r.draft}${r.arsip ? ` (+${r.arsip} arsip)` : ''}` : '— (sumber tipis)';
    console.log(`| ${r.no} | ${r.nama} | ${r.prefix} | ${r.skenario_ada || '—'} | ${tp} |`);
  }
}

function printDetail(d) {
  console.log(`## ${d.no}. ${d.nama} (${d.prefix})`);
  console.log(`- File skenario: \`${d.file_skenario}\` — ${d.skenario_ada ? `${d.skenario_ada} skenario aktif (pertahankan ID-nya)` : 'belum ada'}`);
  console.log(`- Probis \`${d.probis.path}\`: ${d.probis.section} | umum: ${d.probis.umum}`);
  console.log(`- Prototipe \`${d.prototipe.path}\`: ${d.prototipe.section} | umum: ${d.prototipe.umum}`);
  console.log('- Test plan:');
  if (!d.test_plan.length) console.log('  - (tidak ada — modul bersumber tipis, ikuti aturan sumber tipis di skill)');
  for (const p of d.test_plan) {
    if (p.status === 'ARSIP') console.log(`  - ~~${p.folder}~~ (arsip — jangan dipakai)`);
    else if (!p.folder) console.log(`  - ${p.no}: folder tidak ditemukan`);
    else console.log(`  - [${p.status}] \`${p.report}\``);
  }
  console.log('- Sekunder:');
  for (const s of d.sekunder) console.log(`  - \`${s.path}\`${s.ada ? '' : ' ⚠️ tidak ditemukan'}`);
  if (d.sumber_tipis) console.log('- ⚠️ Sumber tipis: tidak ada test plan aktif.');
  console.log('');
}

try {
  if (!refs.length) overview();
  else {
    const ds = L.selectModules(refs).map(detail);
    if (asJson) console.log(JSON.stringify(ds, null, 2));
    else ds.forEach(printDetail);
  }
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exit(2);
}
