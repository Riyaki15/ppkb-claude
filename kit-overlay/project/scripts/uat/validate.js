#!/usr/bin/env node
// Validate UAT scenario JSON files (results/uat/skenario/*.json) against the rules of skill uat-scenario-design.
//
//   node scripts/uat/validate.js [modul…|all] [--json]
//
// Exit 1 when there is at least one error. Warnings never fail the run.
// Cross references (UAT-XXX-NNN in any text) are always resolved against ALL module files.
const fs = require('fs');
const path = require('path');
const L = require('./lib');

const MAIN = ['submodul', 'nama', 'deskripsi', 'precondition', 'langkah', 'kriteria'];

// Technical QA vocabulary that must not appear in the user-facing columns (move it to sumber/catatan).
const TECH_ERRORS = [
  [/\bHTTP\b|\bstatus code\b/i, 'kode/istilah HTTP'],
  [/\/api\/|\bendpoint\b|\bpayload\b|\brequest body\b/i, 'endpoint/API'],
  [/\b(locator|getBy\w+|data-testid|selector|xpath)\b/i, 'locator/selector'],
  [/\b001[3-9][0-9A-Z]{2}\b/, 'ID tiket Sentric'],
  [/\b(AMB|BRP|VRP|STP|GAP|DIO|AK|SPC|PSN|SEED|DU|UDF)[-#]\d/, 'kode referensi dokumen (AMB/BRP/VRP/STP/…)'],
  [/\bP-[A-Z]{2,5}-[PNE]\d/, 'kode skenario probis (P-xxx)'],
  [/\bTC\d+-[PNE]\b/, 'nomor TC test plan'],
  [/\b0\d{3}-[a-z]|results\/tests|\.spec\.ts|docs\//, 'nomor/path test plan atau dokumen'],
];
const TECH_WARNINGS = [
  [/(?<![\d.,])\b[45]\d\d\b(?![.,]?\d)/, 'angka mirip kode HTTP (abaikan bila memang nilai bisnis)'],
  [/\bBug #?\d+/i, 'rujukan bug (pindahkan ke catatan)'],
];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function validateAll(selected) {
  const u = L.uatConfig();
  const personas = new Set(u.persona);
  const usang = (u.istilah_usang || []).map((t) => ({ ...t, re: new RegExp(`(?<![\\w-])${esc(t.lama)}(?![\\w])`) }));
  const lock = u.terkunci ? L.readJson(u.file_id_lock, null) : null;

  // Load everything first so cross references resolve across modules.
  const files = [];
  const loadErrors = [];
  for (const m of L.modules()) {
    try {
      const rows = L.readScenarios(m);
      if (rows) files.push({ m, rows });
    } catch (e) {
      loadErrors.push({ m, msg: e.message });
    }
  }
  const allIds = new Map();
  for (const { m, rows } of files) for (const r of rows) if (r && r.id) allIds.set(r.id, { modul: m.nama, pensiun: !!r.pensiun });

  const selNames = new Set(selected.map((m) => m.nama));
  const report = [];
  for (const { m, msg } of loadErrors) if (selNames.has(m.nama)) report.push({ modul: m.nama, file: null, errors: [msg], warnings: [], stats: null });

  for (const { m, rows } of files) {
    if (!selNames.has(m.nama)) continue;
    const errors = [];
    const warnings = [];
    const err = (id, s) => errors.push(`${id || '?'}: ${s}`);
    const warn = (id, s) => warnings.push(`${id || '?'}: ${s}`);
    const seen = new Set();
    const names = new Map();
    const idRe = new RegExp(`^${esc(m.prefix)}-(\\d{3})$`);
    const nums = [];

    rows.forEach((r, i) => {
      if (!r || typeof r !== 'object') return err(`#${i}`, 'baris bukan objek');
      const id = r.id;
      for (const f of L.FIELDS) if (typeof r[f] !== 'string') err(id || `#${i}`, `field "${f}" hilang / bukan string`);
      if ('pensiun' in r && typeof r.pensiun !== 'boolean') err(id, 'field "pensiun" harus boolean');
      if (typeof id !== 'string') return;
      const mm = id.match(idRe);
      if (!mm) err(id, `format ID harus ${m.prefix}-NNN`);
      else nums.push(parseInt(mm[1], 10));
      if (seen.has(id)) err(id, 'ID ganda dalam modul');
      seen.add(id);
      for (const [other, info] of allIds) if (other === id && info.modul !== m.nama) err(id, `ID juga dipakai modul ${info.modul}`);
      if (r.modul !== m.nama) err(id, `modul "${r.modul}" ≠ "${m.nama}" (file ${L.pad(m.no, 2)}-${m.slug}.json)`);
      if (r.pensiun) {
        if (!String(r.catatan || '').trim()) err(id, 'skenario pensiun wajib punya alasan di "catatan"');
        return;
      }
      if (!L.TIPE.includes(r.tipe)) err(id, `tipe "${r.tipe}" (harus ${L.TIPE.join('/')})`);

      const ps = L.personaList(r.persona || '');
      if (!ps.length) err(id, 'persona kosong');
      for (const p of ps) if (!personas.has(p)) err(id, `persona "${p}" tidak ada di daftar (qa-kit.config.json → uat.persona)`);
      if (ps.length > 1) {
        const lines = String(r.persona).split('\n').map((l) => l.trim()).filter(Boolean);
        if (!lines.every((l, k) => l.startsWith(`${k + 1}. `))) err(id, 'persona lintas peran harus bernomor "1. A\\n2. B"');
        const steps = L.tidy(r.langkah).split('\n');
        if (steps.some((l) => !/^\d+\.\s*\(/.test(l))) warn(id, 'skenario lintas peran: tiap langkah sebaiknya diawali "(Persona)"');
      }

      const steps = L.tidy(r.langkah).split('\n').filter(Boolean);
      if (steps.length < 3 || steps.length > 8) err(id, `langkah ${steps.length} baris (harus 3–8)`);
      steps.forEach((l, k) => {
        if (!l.startsWith(`${k + 1}. `)) err(id, `langkah baris ${k + 1} harus diawali "${k + 1}. "`);
      });
      for (const f of ['submodul', 'nama', 'deskripsi', 'precondition', 'kriteria', 'sumber']) if (!L.tidy(r[f]).length) err(id, `"${f}" kosong`);
      if (String(r.submodul).length > 60) warn(id, `submodul ${String(r.submodul).length} karakter (sebaiknya ≤ 60, nama sub-fitur singkat)`);
      if (/\n/.test(String(r.submodul))) err(id, 'submodul harus satu baris');
      if (String(r.nama).length > 120) warn(id, `nama ${String(r.nama).length} karakter (sebaiknya ≤ 120)`);
      const key = String(r.nama).trim().toLowerCase();
      if (names.has(key)) warn(id, `nama sama dengan ${names.get(key)}`);
      names.set(key, id);

      for (const f of MAIN) {
        const v = String(r[f] || '');
        for (const [re, label] of TECH_ERRORS) {
          const hit = v.match(re);
          if (hit) err(id, `kolom ${f}: ${label} "${hit[0]}" — pindahkan ke sumber/catatan`);
        }
        for (const [re, label] of TECH_WARNINGS) {
          const hit = v.match(re);
          if (hit) warn(id, `kolom ${f}: ${label} "${hit[0]}"`);
        }
        for (const t of usang) {
          if (t.re.test(v)) (t.tingkat === 'error' ? err : warn)(id, `kolom ${f}: istilah usang "${t.lama}" → "${t.baru}"`);
        }
      }
    });

    // Cross references in any text field must point to existing, active IDs.
    for (const r of rows) {
      for (const f of L.FIELDS.filter((x) => x !== 'id')) {
        for (const ref of String(r[f] || '').match(/\bUAT-[A-Z]+-\d{3}\b/g) || []) {
          const t = allIds.get(ref);
          if (!t) err(r.id, `rujukan ${ref} di "${f}" tidak ditemukan`);
          else if (t.pensiun) warn(r.id, `rujukan ${ref} di "${f}" menunjuk skenario pensiun`);
        }
      }
    }

    // Numbering & stability.
    const sorted = [...nums].sort((a, b) => a - b);
    sorted.forEach((n, k) => {
      if (k && n === sorted[k - 1] + 1) return;
      if (k && n > sorted[k - 1] + 1) warn('-', `lompatan nomor ${m.prefix}-${L.pad(sorted[k - 1], 3)} → ${m.prefix}-${L.pad(n, 3)}`);
    });
    if (lock) {
      for (const [lid, info] of Object.entries(lock.ids || {})) {
        if (info.modul === m.nama && !seen.has(lid)) err(lid, 'ID terkunci hilang — jangan hapus/nomori ulang, tandai "pensiun": true');
      }
    }

    const active = rows.filter((r) => r && !r.pensiun);
    const pos = active.filter((r) => r.tipe === 'Positive').length;
    const stats = { total: active.length, positive: pos, negative: active.length - pos, pensiun: rows.length - active.length };
    if (active.length < 3) warn('-', `hanya ${active.length} skenario aktif (minimal 3, kecuali modul memang belum berwujud — jelaskan di laporan)`);
    if (active.length >= 6) {
      const ratio = pos / active.length;
      if (ratio < 0.55 || ratio > 0.85) warn('-', `porsi Positive ${Math.round(ratio * 100)}% (target 65–75%)`);
    }
    report.push({ modul: m.nama, file: path.relative(L.ROOT, L.scenarioFile(m)).split(path.sep).join('/'), errors, warnings, stats });
  }
  for (const m of selected) if (!report.find((x) => x.modul === m.nama)) report.push({ modul: m.nama, file: null, errors: [], warnings: [], stats: null });
  return report;
}

function print(report) {
  let e = 0;
  let w = 0;
  for (const r of report) {
    if (!r.stats && !r.errors.length) {
      console.log(`· ${r.modul}: belum ada file skenario`);
      continue;
    }
    const s = r.stats ? `${r.stats.total} aktif (P ${r.stats.positive} / N ${r.stats.negative})${r.stats.pensiun ? ` + ${r.stats.pensiun} pensiun` : ''}` : '';
    console.log(`${r.errors.length ? '✗' : '✓'} ${r.modul}: ${s}${r.errors.length ? ` — ${r.errors.length} error` : ''}${r.warnings.length ? ` — ${r.warnings.length} warning` : ''}`);
    for (const x of r.errors) console.log(`    ✗ ${x}`);
    for (const x of r.warnings) console.log(`    ! ${x}`);
    e += r.errors.length;
    w += r.warnings.length;
  }
  console.log(`\nTotal: ${e} error, ${w} warning`);
  return e;
}

module.exports = { validateAll };

if (require.main === module) {
  try {
    const argv = process.argv.slice(2);
    const report = validateAll(L.selectModules(argv.filter((a) => !a.startsWith('--'))));
    if (argv.includes('--json')) {
      console.log(JSON.stringify(report, null, 2));
      process.exit(report.some((r) => r.errors.length) ? 1 : 0);
    }
    process.exit(print(report) ? 1 : 0);
  } catch (e) {
    console.error(`✗ ${e.message}`);
    process.exit(2);
  }
}
