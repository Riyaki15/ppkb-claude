// Shared helpers for the UAT scenario toolchain (/imp.uat).
// All project-specific values come from qa-kit.config.json → "uat" (see scripts/lib/kit-config.js).
const fs = require('fs');
const path = require('path');
const kit = require('../lib/kit-config');

const ROOT = kit.ROOT;
const FIELDS = ['id', 'modul', 'submodul', 'tipe', 'persona', 'nama', 'deskripsi', 'precondition', 'langkah', 'kriteria', 'sumber', 'catatan'];
const TIPE = ['Positive', 'Negative'];

function uatConfig() {
  const u = kit.get('uat');
  if (!u || !Array.isArray(u.modul) || !u.modul.length) {
    throw new Error('qa-kit.config.json belum punya key "uat" berisi daftar modul — lihat skill uat-scenario-design.');
  }
  return u;
}

const abs = (p) => path.resolve(ROOT, p);
const pad = (n, w) => String(n).padStart(w, '0');

function modules() {
  return uatConfig().modul;
}

/** Resolve a module from number, name, prefix (with/without "UAT-") or slug. Returns null if unknown. */
function findModule(arg) {
  const a = String(arg).trim().toLowerCase();
  return (
    modules().find(
      (m) =>
        String(m.no) === a ||
        m.nama.toLowerCase() === a ||
        m.slug === a ||
        m.prefix.toLowerCase() === a ||
        m.prefix.toLowerCase() === `uat-${a}`,
    ) || null
  );
}

/** Resolve a CLI selection ("all", or comma/space separated module refs). Throws on unknown refs. */
function selectModules(args) {
  const refs = args.flatMap((s) => s.split(',')).map((s) => s.trim()).filter(Boolean);
  if (!refs.length || refs.includes('all')) return modules();
  return refs.map((r) => {
    const m = findModule(r);
    if (!m) throw new Error(`Modul tidak dikenal: "${r}" (pakai nomor, nama, prefix, atau slug dari qa-kit.config.json → uat.modul)`);
    return m;
  });
}

function scenarioFile(m) {
  return path.join(abs(uatConfig().dir_skenario), `${pad(m.no, 2)}-${m.slug}.json`);
}

function readScenarios(m) {
  const f = scenarioFile(m);
  if (!fs.existsSync(f)) return null;
  const data = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (!Array.isArray(data)) throw new Error(`${path.relative(ROOT, f)}: isi harus array skenario`);
  return data;
}

/** Expand "0020-0033" / "0159" into 4-digit test numbers. */
function expandTestRefs(refs) {
  const out = [];
  for (const r of refs || []) {
    const [a, b] = String(r).split('-').map((x) => parseInt(x, 10));
    const end = Number.isInteger(b) ? b : a;
    for (let n = a; n <= end; n++) out.push(pad(n, 4));
  }
  return out;
}

/** Test plan folders for a module, skipping archived ones, with banner status (FINAL/DRAFT/?). */
function testPlans(m) {
  const dir = abs(uatConfig().sumber_utama.test_plan);
  const all = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const res = [];
  for (const no of expandTestRefs(m.test)) {
    const matches = all.filter((d) => d.startsWith(`${no}-`));
    const active = matches.filter((d) => !/-arsip$/.test(d));
    for (const d of matches.filter((x) => /-arsip$/.test(x))) res.push({ no, folder: d, status: 'ARSIP', report: null });
    for (const d of active) {
      const report = path.join(dir, d, 'test-report.md');
      let status = '?';
      if (fs.existsSync(report)) {
        // Banner = first quoted line with a bold FINAL/DRAFT label; later notes may mention the other word.
        const banner = fs
          .readFileSync(report, 'utf8')
          .split('\n')
          .slice(0, 12)
          .map((l) => l.match(/^>.*?\*\*(FINAL|DRAFT)\b/))
          .find(Boolean);
        status = banner ? banner[1] : '?';
      }
      res.push({ no, folder: d, status, report: fs.existsSync(report) ? path.relative(ROOT, report).split(path.sep).join('/') : null });
    }
    if (!matches.length) res.push({ no, folder: null, status: 'TIDAK ADA', report: null });
  }
  return res;
}

/** Lines of a multi-persona value ("1. A\n2. B") → ["A","B"]. */
function personaList(value) {
  return String(value)
    .split('\n')
    .map((p) => p.replace(/^\s*\d+\.\s*/, '').trim())
    .filter(Boolean);
}

/** Normalise multi-line text: CRLF → LF, strip leading spaces per line, trim. */
function tidy(s) {
  return String(s == null ? '' : s)
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.replace(/^\s+/, ''))
    .join('\n')
    .trim();
}

function readJson(p, fallback) {
  const f = abs(p);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fallback;
}

module.exports = {
  ROOT,
  FIELDS,
  TIPE,
  uatConfig,
  abs,
  pad,
  modules,
  findModule,
  selectModules,
  scenarioFile,
  readScenarios,
  expandTestRefs,
  testPlans,
  personaList,
  tidy,
  readJson,
};
