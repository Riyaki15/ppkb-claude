#!/usr/bin/env node
// Baseline sumber acuan test plan: results/tests/<test>/plan-sumber.json.
// Menyimpan isi butir tiket (docs/tiket/<KODE>.md) yang dirujuk test-report saat plan terakhir disusun/direvisi,
// supaya replan-dampak.js bisa menghitung apa yang berubah sejak itu. Tracked di git (dipakai bersama tim).
//
// Usage (dari root repo):
//   node scripts/test-report/plan-sumber.js <NNNN|folder|--all>            buat baseline yang BELUM ada
//   node scripts/test-report/plan-sumber.js <NNNN> --perbarui               timpa baseline (setelah /imp.plan atau /imp.replan selesai)
//   node scripts/test-report/plan-sumber.js --all --bak                     bootstrap: tiket yang punya docs/tiket/<KODE>.md.bak
//                                                                           memakai .bak (versi lama) sebagai baseline
//   node scripts/test-report/plan-sumber.js <NNNN> --tampil                 ringkasan baseline
//
// Tahap 1 hanya tiket. Struktur menyisakan kunci "id" untuk dokumen acuan (BRP/VRP/AK …) pada tahap berikutnya.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const kitConfig = require('../lib/kit-config');
const { parseTicket } = require('../sentric/tiket-butir');
const keputusan = require('./keputusan');

const ROOT = kitConfig.ROOT;
const TESTS = path.join(ROOT, 'results/tests');
const TIKET = path.join(ROOT, 'docs/tiket');
const FILE = 'plan-sumber.json';
const VERSI_FORMAT = 1;

const sha = (s) => crypto.createHash('sha1').update(s.replace(/\r\n/g, '\n')).digest('hex').slice(0, 12);
const today = () => new Date().toLocaleDateString('sv-SE');

function testDirs(arg) {
  const all = fs.readdirSync(TESTS).filter((d) => /^\d{4}-/.test(d) && fs.existsSync(path.join(TESTS, d, 'test-report.md')));
  if (arg === '--all') return all;
  const hit = all.filter((d) => d === arg || d.startsWith(`${arg}-`) || path.basename(arg) === d);
  return hit;
}

/** Kode tiket yang dirujuk test-report: utama = link pertama di "## Tiket / Reference", lalu semua link lain. */
function ticketRefs(reportText) {
  const refSec = (reportText.split(/^## Tiket \/ Reference\s*$/m)[1] || '').split(/^## /m)[0];
  const utama = (refSec.match(/\/ticket\/([0-9A-Z]{5,7})\/?/) || [])[1] || null;
  const semua = [...new Set([...reportText.matchAll(/\/ticket\/([0-9A-Z]{5,7})\/?/g)].map((m) => m[1]))];
  return { utama, semua };
}

/** Snapshot satu tiket dari teks salinan. */
function ticketSnapshot(kode, text, asal) {
  const p = parseTicket(text);
  return {
    asal, // "salinan" | "bak"
    disalin: p.meta.disalin || null,
    sumber: p.meta.sumber || 'manual',
    hash: sha(text.replace(/^---[\s\S]*?\n---\n?/, '')),
    sections: Object.fromEntries(p.sections.map((s) => [s.judul, s.butir.map((b) => b.text)])),
  };
}

function build(dir, { useBak }) {
  const report = fs.readFileSync(path.join(TESTS, dir, 'test-report.md'), 'utf8');
  const { utama, semua } = ticketRefs(report);
  const tiket = {};
  const tanpaSalinan = [];
  for (const kode of semua) {
    const f = path.join(TIKET, `${kode}.md`);
    const bak = `${f}.bak`;
    if (useBak && fs.existsSync(bak)) tiket[kode] = ticketSnapshot(kode, fs.readFileSync(bak, 'utf8'), 'bak');
    else if (fs.existsSync(f)) tiket[kode] = ticketSnapshot(kode, fs.readFileSync(f, 'utf8'), 'salinan');
    else tanpaSalinan.push(kode);
  }
  const reg = keputusan.load();
  const kepIds = reg.entries.map((e) => e.id).sort();
  return {
    format: VERSI_FORMAT,
    test: dir.slice(0, 4),
    tanggal: today(),
    catatan: 'Baseline sumber acuan saat test plan terakhir disusun/direvisi — dibuat scripts/test-report/plan-sumber.js; jangan diedit manual.',
    tiket_utama: utama,
    tiket,
    tiket_tanpa_salinan: tanpaSalinan,
    keputusan_terakhir: kepIds[kepIds.length - 1] || null,
    id: {},
  };
}

module.exports = { build, ticketRefs, ticketSnapshot, FILE, TESTS, sha };

if (require.main === module) {
  const argv = process.argv.slice(2);
  const target = argv.find((a) => !a.startsWith('--')) || (argv.includes('--all') ? '--all' : null);
  if (!target) {
    console.error('Usage: plan-sumber.js <NNNN|folder|--all> [--perbarui] [--bak] [--tampil]');
    process.exit(2);
  }
  const dirs = testDirs(target);
  if (!dirs.length) {
    console.error(`Test "${target}" tidak ditemukan di results/tests/`);
    process.exit(2);
  }
  const PERBARUI = argv.includes('--perbarui');
  const useBak = argv.includes('--bak');
  const hasil = { dibuat: [], diperbarui: [], ada: [], dariBak: [] };
  for (const dir of dirs) {
    const out = path.join(TESTS, dir, FILE);
    if (argv.includes('--tampil')) {
      if (!fs.existsSync(out)) console.log(`${dir}: belum ada baseline`);
      else {
        const b = JSON.parse(fs.readFileSync(out, 'utf8'));
        console.log(`${dir}: baseline ${b.tanggal} · tiket utama ${b.tiket_utama || '-'} · ${Object.keys(b.tiket).length} tiket (${Object.entries(b.tiket).map(([k, v]) => `${k}${v.asal === 'bak' ? '[bak]' : ''}`).join(', ')}) · tanpa salinan ${b.tiket_tanpa_salinan.length} · KEP s.d. ${b.keputusan_terakhir}`);
      }
      continue;
    }
    if (fs.existsSync(out) && !PERBARUI) {
      hasil.ada.push(dir.slice(0, 4));
      continue;
    }
    const snap = build(dir, { useBak });
    const existed = fs.existsSync(out);
    fs.writeFileSync(out, `${JSON.stringify(snap, null, 1)}\n`);
    (existed ? hasil.diperbarui : hasil.dibuat).push(dir.slice(0, 4));
    if (Object.values(snap.tiket).some((t) => t.asal === 'bak')) hasil.dariBak.push(`${dir.slice(0, 4)} (${Object.entries(snap.tiket).filter(([, t]) => t.asal === 'bak').map(([k]) => k).join(', ')})`);
  }
  if (!argv.includes('--tampil')) {
    console.log(`plan-sumber: dibuat ${hasil.dibuat.length} · diperbarui ${hasil.diperbarui.length} · sudah ada (dilewati) ${hasil.ada.length}`);
    if (hasil.dariBak.length) console.log(`  baseline dari .bak (versi tiket sebelum diperbarui): ${hasil.dariBak.join('; ')}`);
  }
}
