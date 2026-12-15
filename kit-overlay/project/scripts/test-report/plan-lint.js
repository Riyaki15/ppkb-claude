#!/usr/bin/env node
// Lint SEMANTIK test-report.md — melengkapi .claude/scripts/validate-report.js (yang hanya memeriksa struktur).
// Dipakai /imp.plan Langkah 7f: tulis DRAFT → lint → perbaiki error → ulangi.
//
// Usage (dari root repo):
//   node scripts/test-report/plan-lint.js <test-report.md|folder|NNNN> [...] [--json] [--strict] [--errors-only]
//   node scripts/test-report/plan-lint.js --all [--summary]
//
// Exit 1 bila ada ERROR (atau WARN dengan --strict). Kode temuan stabil (E01…, W01…) — lihat RULES di bawah.
const fs = require('fs');
const path = require('path');
const kitConfig = require('../lib/kit-config');
const keputusan = require('./keputusan');

const ROOT = kitConfig.ROOT;
const TESTS_DIR = path.join(ROOT, 'results/tests');
const splitCells = (line) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
const TYPE_OF = { P: 'Positive', N: 'Negative', E: 'Edge Case' };

const RULES = {
  E01: 'ID TC ganda',
  E02: 'Type/grup tidak sesuai suffix ID',
  E03: 'Tabel "Dicakup oleh" merujuk TC yang tidak ada',
  E04: 'Baris acuan tanpa TC dan tanpa alasan "Tidak dicakup"',
  E05: 'ID acuan di kolom Ref tidak ditemukan di dokumen acuan',
  E06: 'Ref "Flow n" / "AC-n" tidak ada di tabel Flow Tiket / AC Tiket',
  E07: 'TC merujuk bug yang sudah dicabut keputusan',
  W01: 'Ref "-" tanpa alasan di Test Case Description',
  W02: 'P1 di atas 35% TC',
  W03: 'Expected Result terlalu pendek/kabur',
  W04: 'Angka identitas 16 digit ditulis langsung',
  W05: 'Ada input tetapi tanpa TC keamanan input (7e)',
  W06: 'Tanpa TC Negative/Edge Case',
  W07: 'Tiket Sentric tanpa "### Flow Tiket"',
  W08: 'Dokumen acuan dikonfigurasi tetapi tanpa "### Keterlacakan Dokumen Acuan"',
  W09: 'Nomor TC berlubang',
};

// Keluarga ID yang diverifikasi keberadaannya. Kode dokumen (REG-/HPK-/PGS-…) sengaja tidak — "HPK-01" juga kode Master RPTKA.
const VERIFIED_ID_RE = /\b(BRP-\d+[a-z]?|VRP-\d+[a-z]?|AMB-\d+[a-z]?|AK-\d+[a-z]?|STP-[A-Z]+(?:-\d+)?|STP-\d+|P-[A-Z]{2,4}-[PNE]\d+|GAP-DIO-\d+|DIO-[A-Z]+-\d+|D\d{2}\.\d+|SEED-\d+|DU-[A-Z]+-\d+)\b/g;

// ---------- korpus ID acuan (dibangun sekali) ----------
let corpusCache = null;
function idCorpus() {
  if (corpusCache) return corpusCache;
  const files = (kitConfig.config.dokumen_acuan || []).map((d) => path.join(ROOT, d.path));
  files.push(keputusan.FILE);
  const tiketDir = path.join(ROOT, 'docs/tiket');
  if (fs.existsSync(tiketDir)) for (const f of fs.readdirSync(tiketDir)) if (f.endsWith('.md')) files.push(path.join(tiketDir, f));
  const ids = new Set();
  const sources = [];
  for (const f of files) {
    if (!fs.existsSync(f)) continue;
    sources.push(path.relative(ROOT, f));
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(VERIFIED_ID_RE)) ids.add(m[1]);
    // Rentang: "BRP-138..144", "AMB-65 s.d. AMB-70", "BRP-207–210"
    const RANGE = /\b([A-Z]+(?:-[A-Z]+)*)-(\d+)\s*(?:\.\.|–|—|s\.d\.|sampai)\s*(?:\1-)?(\d+)\b/g;
    for (const m of text.matchAll(RANGE)) {
      const a = +m[2];
      const b = +m[3];
      if (b > a && b - a <= 200) for (let n = a; n <= b; n++) ids.add(`${m[1]}-${String(n).padStart(m[2].length, '0')}`);
    }
  }
  corpusCache = { ids, sources };
  return corpusCache;
}
const idKnown = (id, corpus) => corpus.ids.has(id) || corpus.ids.has(id.replace(/[a-z]$/, ''));

// ---------- parsing ----------
function parseReport(text) {
  const L = text.split(/\r?\n/);
  const tcStart = L.findIndex((l) => l === '## Test Cases');
  let tcEnd = tcStart < 0 ? -1 : L.findIndex((l, i) => i > tcStart && /^## /.test(l));
  if (tcStart >= 0 && tcEnd < 0) tcEnd = L.length;
  const rows = [];
  let group = null;
  for (let i = Math.max(tcStart, 0); tcStart >= 0 && i < tcEnd; i++) {
    const g = L[i].match(/^### (?:Positive|Negative|Edge Case) \(TCxx-([PNE])\)/);
    if (g) group = g[1];
    if (/^\|\s*TC\d+-[PNE]\s*\|/.test(L[i])) {
      const c = splitCells(L[i]);
      if (c.length === 12) rows.push({ id: c[0], num: +c[0].match(/\d+/)[0], suffix: c[0].slice(-1), c, line: i + 1, group });
    }
  }
  // Tabel pemetaan "Dicakup oleh" di atas ## Test Cases
  const maps = [];
  const head = tcStart < 0 ? L : L.slice(0, tcStart);
  let section = '';
  for (let i = 0; i < head.length; i++) {
    if (/^### /.test(head[i])) section = head[i].replace(/^### /, '').trim();
    if (!head[i].startsWith('|')) continue;
    const hdr = splitCells(head[i]);
    if (!/dicakup oleh/i.test(hdr[hdr.length - 1] || '') || !/^\|[\s:|-]+\|\s*$/.test(head[i + 1] || '')) continue;
    // Jenis tabel dari judul section: "Flow Tiket" → kunci "Flow n", "AC Tiket" → "AC-n", lainnya apa adanya.
    const kind = /^Flow Tiket/i.test(section) ? 'flow' : /^AC Tiket/i.test(section) ? 'ac' : 'other';
    const isFlow = kind === 'flow';
    const table = { section, kind, isFlow, rows: [] };
    for (let j = i + 2; j < head.length && head[j].startsWith('|'); j++) {
      const cells = splitCells(head[j]);
      const key = (cells[0] || '').replace(/[*`]/g, '').trim();
      const numeric = /^\d+[a-z]?$/.test(key);
      let norm = key;
      if (kind === 'flow') norm = numeric ? `Flow ${key}` : key.replace(/^flow\s+/i, 'Flow ');
      if (kind === 'ac') norm = numeric ? `AC-${key}` : key.replace(/^ac[\s-]*(\d+)/i, 'AC-$1');
      table.rows.push({ key: norm, raw: head[j], cells, line: j + 1 });
    }
    maps.push(table);
    i += 1 + table.rows.length;
  }
  return { L, tcStart, tcEnd, rows, maps, desc: head.join('\n') };
}

// ---------- lint ----------
function lintText(text, file) {
  const key = (path.basename(path.dirname(file)).match(/^(\d{4})/) || [])[1] || null;
  const { L, rows, maps, desc } = parseReport(text);
  const out = [];
  const add = (code, line, msg) => out.push({ code, level: code[0] === 'E' ? 'error' : 'warn', line, msg });
  const ids = new Set(rows.map((r) => r.id));
  const all = text;
  const onlyPositive = /hanya Positive/i.test(desc.slice(0, 6000));

  // E01
  const seen = new Map();
  for (const r of rows) {
    if (seen.has(r.id)) add('E01', r.line, `${r.id} juga ada di baris ${seen.get(r.id)}`);
    else seen.set(r.id, r.line);
  }
  // E02
  for (const r of rows) {
    if (r.c[8] !== TYPE_OF[r.suffix]) add('E02', r.line, `${r.id}: Type "${r.c[8]}" ≠ ${TYPE_OF[r.suffix]}`);
    if (r.group && r.group !== r.suffix) add('E02', r.line, `${r.id} berada di grup ${TYPE_OF[r.group]}`);
  }
  // E03 / E04
  const flowKeys = new Set();
  const acKeys = new Set();
  const explained = /tidak dicakup|dipindah|dihapus|diuji di|dicakup di|tidak berlaku|\b0\d{3}\b/i;
  for (const t of maps) {
    for (const row of t.rows) {
      if (t.kind === 'flow') flowKeys.add(row.key);
      if (t.kind === 'ac') {
        const nums = row.key.match(/AC-?\s*(\d+)/gi) || [];
        // Tabel AC gabungan beberapa tiket ("VV AC-1 / VW AC-1", "0014EP-1") tidak bisa dipetakan ke "AC-n" → lewati cek AC
        if (nums.length === 1 && /^AC-\d+\b/i.test(row.key)) acKeys.add(nums[0].replace(/\s/g, '').toUpperCase());
        else acKeys.mixed = true;
      }
      const last = row.cells[row.cells.length - 1] || '';
      const tcs = last.match(/TC\d+-[PNE]/g) || [];
      if (!explained.test(row.raw)) for (const tc of tcs) if (!ids.has(tc)) add('E03', row.line, `"${t.section || 'tabel'}" ${row.key} → ${tc} tidak ada di Test Cases`);
      // Kosong / tanda strip saja = tanpa alasan. Teks lain (mis. "Pre-Condition", "Tidak dicakup: …") dianggap penjelasan.
      if (!tcs.length && /^[\s\-—–]*$/.test(last.replace(/[*_]/g, '')) && !explained.test(row.raw)) add('E04', row.line, `"${t.section || 'tabel'}" ${row.key}: kolom "Dicakup oleh" kosong tanpa alasan`);
    }
  }
  // E05 / E06 / W01
  const corpus = idCorpus();
  const unknown = new Map();
  let refDashNoReason = [];
  for (const r of rows) {
    const ref = r.c[11];
    if (ref === '-') {
      if (!/\((?:error guessing|tanpa acuan|eksplorasi|observasi|tidak ada acuan)[^)]*\)/i.test(r.c[3])) refDashNoReason.push(r.id);
      continue;
    }
    for (const m of ref.matchAll(VERIFIED_ID_RE)) if (!idKnown(m[1], corpus)) (unknown.get(m[1]) || unknown.set(m[1], []).get(m[1])).push(r.id);
    for (const m of ref.matchAll(/\bFlow (\d+[a-z]?)\b/g)) if (flowKeys.size && !flowKeys.has(`Flow ${m[1]}`)) add('E06', r.line, `${r.id}: Ref "Flow ${m[1]}" tidak ada di ### Flow Tiket`);
    for (const m of ref.matchAll(/\bAC-(\d+)\b/g)) if (acKeys.size && !acKeys.mixed && !acKeys.has(`AC-${m[1]}`)) add('E06', r.line, `${r.id}: Ref "AC-${m[1]}" tidak ada di ### AC Tiket`);
  }
  if (corpus.sources.length) for (const [id, tcs] of unknown) add('E05', rows.find((r) => r.id === tcs[0]).line, `${id} (dipakai ${tcs.slice(0, 4).join(', ')}${tcs.length > 4 ? ` +${tcs.length - 4}` : ''}) tidak ada di ${corpus.sources.length} dokumen acuan — cek ejaan atau hapus`);
  if (refDashNoReason.length) add('W01', rows.find((r) => r.id === refDashNoReason[0]).line, `${refDashNoReason.length} TC Ref "-" tanpa alasan di Description, mis. ${refDashNoReason.slice(0, 5).join(', ')} — tulis "(error guessing: …)" atau isi ID acuan`);
  // E07
  if (key) {
    const revoked = keputusan.revokedBugs(key);
    for (const r of rows) {
      const text = r.c.slice(1, 8).join(' | ');
      for (const m of text.matchAll(/Bug #\d+/g)) {
        if (!revoked.has(m[0])) continue;
        // "(Bug #18 dicabut)" justru mencatat pencabutan — bukan pelanggaran
        const around = text.slice(Math.max(0, m.index - 25), m.index + m[0].length + 25);
        if (/dicabut|dibatalkan|bukan bug/i.test(around)) continue;
        add('E07', r.line, `${r.id} merujuk ${m[0]} yang dicabut ${revoked.get(m[0])} — ikuti keputusan, jangan tandai bug`);
      }
    }
  }
  // W02
  const p1 = rows.filter((r) => r.c[10] === 'P1').length;
  if (rows.length >= 8 && p1 / rows.length > 0.35) add('W02', null, `P1 ${p1}/${rows.length} (${Math.round((p1 / rows.length) * 100)}%) — sasaran ≤ 35% kecuali modul uang/legal/hak akses (skill risk-based-prioritization)`);
  // W03
  const vague = /^(berhasil|sukses|sesuai|normal|tampil|ok|valid|benar|gagal|error)\.?$/i;
  for (const r of rows) {
    const exp = r.c[5].replace(/<br>/g, ' ').trim();
    if (exp.length < 25 || vague.test(exp)) add('W03', r.line, `${r.id}: Expected "${exp.slice(0, 40)}" — sebutkan hasil yang teramati (pesan, status, data)`);
  }
  // W04
  for (const r of rows) if (/(?<![\d.])\d{16}(?!\d)/.test(`${r.c[4]} ${r.c[5]}`)) add('W04', r.line, `${r.id}: angka 16 digit di Steps/Expected — tulis jenis nilai ("NIK valid 16 digit"), nilai dibangkitkan identitas-id.ts`);
  // W05 / W06
  const cnt = { P: 0, N: 0, E: 0 };
  rows.forEach((r) => cnt[r.suffix]++);
  const hasInput = rows.some((r) => /\b(isi|ketik|masukkan|fill|unggah|upload|input)\b/i.test(r.c[4]));
  const hasSec = rows.some((r) => /xss|sql|<script|injection|injeksi|payload|onerror/i.test(r.c.slice(1, 6).join(' ')));
  if (rows.length && !onlyPositive && hasInput && !hasSec) add('W05', null, 'Ada langkah input tetapi tidak ada TC keamanan input (SQL/XSS/payload) — lihat /imp.plan 7e');
  if (rows.length && !onlyPositive && cnt.N + cnt.E === 0) add('W06', null, `Hanya Positive (${cnt.P} TC) — tambahkan Negative/Edge Case, atau tulis "hanya Positive" beserta alasannya di Description`);
  // W07 / W08
  const hasSentric = /\]\(https?:\/\/[^)]*\/ticket\/[0-9A-Z]{5,8}\/?\)/.test(desc);
  if (hasSentric && !/^### Flow Tiket/m.test(desc)) add('W07', null, 'Description merujuk tiket Sentric tetapi tanpa "### Flow Tiket"');
  if ((kitConfig.config.dokumen_acuan || []).length && rows.length && !/^### Keterlacakan Dokumen Acuan/m.test(desc)) add('W08', null, 'Tanpa "### Keterlacakan Dokumen Acuan" (Langkah 2c)');
  // W09
  const nums = [...new Set(rows.map((r) => r.num))].sort((a, b) => a - b);
  const holes = [];
  for (let n = 1; nums.length && n <= nums[nums.length - 1]; n++) if (!nums.includes(n)) holes.push(n);
  if (holes.length) add('W09', null, `Nomor TC tidak terpakai: ${holes.slice(0, 10).join(', ')}${holes.length > 10 ? ` +${holes.length - 10}` : ''} (wajar setelah TC dihapus; jangan menomori ulang TC yang sudah dirujuk)`);

  const info = key ? keputusan.forTest(key).map((e) => `${e.id}${e.status === 'menunggu' ? ' (menunggu)' : ''}`) : [];
  return { file, key, tc: rows.length, findings: out, keputusan: info, lines: L.length };
}

function resolveTargets(args) {
  const out = [];
  for (const a of args) {
    if (/^\d{4}$/.test(a)) {
      const d = fs.readdirSync(TESTS_DIR).find((x) => x.startsWith(`${a}-`) && !/arsip/.test(x));
      if (d) out.push(path.join(TESTS_DIR, d, 'test-report.md'));
      else console.error(`Test ${a} tidak ditemukan di results/tests/`);
    } else if (fs.existsSync(a) && fs.statSync(a).isDirectory()) out.push(path.join(a, 'test-report.md'));
    else out.push(path.resolve(a));
  }
  return out;
}

module.exports = { lintText, parseReport, RULES };

if (require.main === module) {
  const argv = process.argv.slice(2);
  const flags = new Set(argv.filter((a) => a.startsWith('--')));
  let targets = resolveTargets(argv.filter((a) => !a.startsWith('--')));
  if (flags.has('--all')) targets = fs.readdirSync(TESTS_DIR).filter((d) => !/arsip/.test(d)).map((d) => path.join(TESTS_DIR, d, 'test-report.md')).filter((f) => fs.existsSync(f));
  if (!targets.length) {
    console.error('Usage: plan-lint.js <test-report.md|folder|NNNN> [...] [--json] [--strict] [--errors-only] | --all [--summary]');
    process.exit(2);
  }
  const results = targets.filter((f) => fs.existsSync(f)).map((f) => lintText(fs.readFileSync(f, 'utf8'), f));
  const errorsOnly = flags.has('--errors-only');
  let errors = 0;
  let warns = 0;
  for (const r of results) {
    errors += r.findings.filter((f) => f.level === 'error').length;
    warns += r.findings.filter((f) => f.level === 'warn').length;
  }
  if (flags.has('--json')) console.log(JSON.stringify(results, null, 2));
  else if (flags.has('--summary')) {
    const byCode = {};
    for (const r of results) for (const f of r.findings) ((byCode[f.code] ||= new Set()).add(r.key || r.file));
    console.log(`${results.length} report · ${errors} error · ${warns} warning`);
    for (const code of Object.keys(RULES)) if (byCode[code]) console.log(`  ${code} ${String(byCode[code].size).padStart(4)} report  ${RULES[code]}  (mis. ${[...byCode[code]].slice(0, 6).join(', ')})`);
  } else {
    for (const r of results) {
      const shown = r.findings.filter((f) => !errorsOnly || f.level === 'error');
      const e = r.findings.filter((f) => f.level === 'error').length;
      const w = r.findings.length - e;
      console.log(`${e ? '✗' : '✓'} ${path.relative(process.cwd(), r.file)} — ${r.tc} TC · ${e} error · ${w} warning${r.keputusan.length ? ` · keputusan terkait: ${r.keputusan.join(', ')}` : ''}`);
      for (const f of shown) console.log(`  ${f.level === 'error' ? '✗' : '⚠'} ${f.code}${f.line ? ` L${f.line}` : ''}: ${f.msg}`);
    }
  }
  process.exit(errors || (flags.has('--strict') && warns) ? 1 : 0);
}
