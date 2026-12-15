#!/usr/bin/env node
// Tampilkan acceptance criteria item Project Control untuk satu test (sumber AC cadangan /imp.plan Langkah 2b).
//
// Usage (dari root repo):
//   node scripts/milestone-index/pc-ac.js <kode-test>        mis. 0003
//   node scripts/milestone-index/pc-ac.js <kode-test> --json
//
// Sumber: data/test-pc-map.json (test → id item PC | [id…] | "ms:<milestone>") + data/project-control.json
// (snapshot; refresh via import-sentric.js --pc). Exit 0 = ada AC, 3 = item terpetakan tapi AC kosong/tidak
// tersimpan, 4 = test tidak terpetakan ke item PC, 1 = argumen salah.
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, 'data');
const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const [kode, flag] = process.argv.slice(2);
if (!/^\d{4}$/.test(kode || '')) {
  console.error('Usage: pc-ac.js <kode-test 4 digit> [--json]');
  process.exit(1);
}

const map = read('test-pc-map.json');
const pc = Object.fromEntries(read('project-control.json').map((i) => [i.id, i]));
const meta = fs.existsSync(path.join(DATA, 'sentric-meta.json')) ? read('sentric-meta.json') : {};
const target = map[kode];
const ids = target === undefined ? [] : (Array.isArray(target) ? target : [target]).filter((t) => !String(t).startsWith('ms:'));

const items = ids.map((id) => pc[id] || { id, missing: true });
const out = {
  kode_test: kode,
  snapshot: meta.updated || null,
  snapshot_truncated: !!meta.pc_truncated,
  pemetaan: target === undefined ? null : target,
  items: items.map((i) => ({
    id: i.id,
    nomor: i.nomor ?? null,
    milestone: i.milestone ?? null,
    sub_fitur: i.sub_fitur ?? null,
    tidak_ada_di_snapshot: !!i.missing,
    ac_tersimpan: 'acceptance_criteria' in i,
    acceptance_criteria: i.acceptance_criteria ?? null,
    acceptance_criteria_truncated: !!i.acceptance_criteria_truncated,
    ac_updated: i.ac_updated ?? null,
  })),
};

if (flag === '--json') console.log(JSON.stringify(out, null, 2));
else {
  console.log(`Test ${kode} · snapshot PC ${out.snapshot || '?'}${out.snapshot_truncated ? ' (TERPOTONG — sebagian item tidak terbaca)' : ''}`);
  if (target === undefined) console.log('  ⚠️ Test tidak ada di test-pc-map.json');
  else if (!ids.length) console.log(`  ⚠️ Dipetakan ke milestone (${target}), bukan item PC — tidak ada AC item`);
  for (const i of out.items) {
    const head = `  PC #${i.nomor ?? '?'} ${i.milestone ?? ''} — ${i.sub_fitur ?? ''} (${i.id})`;
    if (i.tidak_ada_di_snapshot) console.log(`${head}\n    ⚠️ Item tidak ada di snapshot — refresh import-sentric.js --pc`);
    else if (!i.ac_tersimpan) console.log(`${head}\n    ⚠️ Snapshot belum menyimpan AC — refresh import-sentric.js --pc`);
    else if (!i.acceptance_criteria) console.log(`${head}\n    (AC kosong di Project Control)`);
    else {
      console.log(`${head} · AC per ${i.ac_updated}${i.acceptance_criteria_truncated ? ' · ⚠️ AC TERPOTONG' : ''}`);
      for (const line of i.acceptance_criteria.split('\n')) console.log(`    ${line}`);
    }
  }
}

const anyAc = out.items.some((i) => i.acceptance_criteria);
process.exit(anyAc ? 0 : ids.length ? 3 : 4);
