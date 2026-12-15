#!/usr/bin/env node
// Terapkan revisi test-report.md dari spesifikasi perubahan JSON — pengganti edit manual baris tabel.
// Model menulis APA yang berubah; script menyunting markdown, menjaga nomor TC, menyinkronkan tabel
// "Dicakup oleh", memperbarui ringkasan Prioritas & banner, membuat backup, lalu memvalidasi.
//
// Usage (dari root repo):
//   node scripts/test-report/plan-apply.js <test-report.md|NNNN> <perubahan.json> [--dry-run] [--force]
//
// Spesifikasi (semua bagian opsional kecuali "ringkasan"):
// {
//   "ringkasan": "Keputusan PO 2026-11-18: Masa Berlaku tidak berlaku",
//   "tanggal": "2026-11-22",              // default hari ini
//   "versi": 8,                           // default: version di banner + 1
//   "hapus":  [{ "id": "TC62-E", "alasan": "…" }],
//   "ubah":   [{ "id": "TC10-P", "alasan": "…", "kolom": { "Expected Result": "…", "Priority": "P2", "Ref": "BRP-1, Flow 3" } }],
//   "tambah": [{ "tipe": "N", "setelah": "TC12-N", "kolom": { "Test Scenario": "…", "Test Case": "…",
//               "Test Case Description": "…", "Testing Steps": ["Buka …", "Klik …"], "Expected Result": "…",
//               "Priority": "P2", "Ref": "VRP-022, Flow 4" } }],
//   "pemetaan": [{ "baris": "Flow 4", "tambah": ["TC12-N"], "hapus": ["TC62-E"], "alasan": "…" }],
//   "bersihkan_pemetaan": true,           // buang rujukan TC yang sudah tidak ada dari tabel "Dicakup oleh"
//   "tabel_tiket": [                      // baris tabel "Flow Tiket"/"AC Tiket" — dipakai /imp.replan saat tiket berubah
//     { "baris": "Constraint 4", "label": "Constraint 6" },                       // nomori ulang (serentak; "baris" = label ASLI)
//     { "baris": "Constraint 3", "teks": "…", "dicakup": "TC25-E" },              // ubah teks / isi "Dicakup oleh"
//     { "baris": "AC-9", "hapus": true, "alasan": "butir dihapus dari tiket" },
//     { "tambah": "Constraint 10", "setelah": "Constraint 7", "teks": "…" }       // "setelah" = label asli atau label baris tambah sebelumnya
//   ]                                                                             // baris baru tanpa "dicakup" terisi otomatis oleh TC ber-Ref label itu
// }
// Token label yang dinomori ulang ikut diganti di kolom Ref semua TC (tanpa reset hasil — Ref bukan isi uji).
//
// Aturan: ID TC tidak pernah dipakai ulang (TC baru = nomor terbesar + 1). Type tidak bisa diubah (hapus + tambah).
// Report FINAL: TC yang Steps/Expected-nya diubah atau TC baru → Actual/Comment "(pending)", Status "Ready to Test".
// Exit 0 = tersimpan (atau dry-run lolos), 1 = ditolak (spesifikasi salah, validator gagal, atau error lint baru).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { lintText, parseReport } = require('./plan-lint');
const kitConfig = require('../lib/kit-config');

const ROOT = kitConfig.ROOT;
const COLS = ['Test Case ID', 'Test Scenario', 'Test Case', 'Test Case Description', 'Testing Steps', 'Expected Result', 'Actual Result', 'Comment', 'Type', 'Status', 'Priority', 'Ref'];
const CI = Object.fromEntries(COLS.map((c, i) => [c, i]));
const EDITABLE = ['Test Scenario', 'Test Case', 'Test Case Description', 'Testing Steps', 'Expected Result', 'Priority', 'Ref'];
const CONTENT = ['Test Scenario', 'Test Case', 'Test Case Description', 'Testing Steps', 'Expected Result']; // perubahan = perlu run ulang
const TYPE_OF = { P: 'Positive', N: 'Negative', E: 'Edge Case' };
const GROUP_HEAD = { P: '### Positive (TCxx-P)', N: '### Negative (TCxx-N)', E: '### Edge Case (TCxx-E)' };
const splitCells = (line) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
const joinCells = (cells) => `| ${cells.join(' | ')} |`;
const tcNum = (id) => +id.match(/\d+/)[0];

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

/** Nilai sel: array → langkah bernomor; newline → <br>; pipe di-escape. */
function cellValue(v) {
  const s = Array.isArray(v) ? v.map((x, i) => (/^\d+\.\s/.test(String(x).trim()) ? String(x).trim() : `${i + 1}. ${String(x).trim()}`)).join('<br>') : String(v);
  return s.replace(/\r?\n/g, '<br>').replace(/(?<!\\)\|/g, '\\|').trim();
}

const refTokens = (ref) => (ref === '-' ? [] : ref.split(',').map((t) => t.trim()).filter(Boolean));
const norm = (s) => s.toLowerCase().replace(/[*`\s]/g, '');
/** Baris pemetaan cocok dengan token Ref? Kunci bisa gabungan ("BRP-171 / AMB-58a"). */
const rowMatches = (rowKey, token) => rowKey.split(/\s*[/,]\s*/).some((k) => norm(k) === norm(token));

// Rentang di sel pemetaan: "TC03-P–TC09-P" (en dash, em dash, atau tanda minus)
const RANGE_RE = /TC(\d+)-([PNE])\s*[–—-]\s*TC(\d+)-([PNE])/g;
let ALL_IDS = []; // semua ID TC di report sebelum perubahan — dipakai mengurai rentang
const inRange = (cell, tc) => [...cell.matchAll(RANGE_RE)].some((m) => m[2] === tc.slice(-1) && tcNum(tc) >= +m[1] && tcNum(tc) <= +m[3]);
const expandRanges = (cell) =>
  cell.replace(RANGE_RE, (all, a, s, b, s2) => {
    const ids = ALL_IDS.filter((id) => tcNum(id) >= +a && tcNum(id) <= +b && (id.endsWith(s) || id.endsWith(s2))).sort((x, y) => tcNum(x) - tcNum(y));
    return ids.length ? ids.join(', ') : all;
  });

function addTc(cell, tc) {
  if (new RegExp(`\\b${tc}\\b`).test(cell) || inRange(cell, tc)) return cell;
  const tcs = [...cell.matchAll(/TC\d+-[PNE]/g)];
  if (!tcs.length) return tc; // kosong / "Tidak dicakup: …" → kini dicakup
  const last = tcs[tcs.length - 1];
  const at = last.index + last[0].length;
  return `${cell.slice(0, at)}, ${tc}${cell.slice(at)}`;
}

function removeTc(cell, tc, reason) {
  // TC di dalam rentang → urai rentang jadi daftar eksplisit dulu, supaya TC yang dihapus benar-benar hilang
  if (!new RegExp(`\\b${tc}\\b`).test(cell) && inRange(cell, tc)) cell = expandRanges(cell);
  if (!new RegExp(`\\b${tc}\\b`).test(cell)) return cell;
  let out = cell
    .split(new RegExp(`\\s*,?\\s*\\b${tc}\\b`))
    .join('')
    .replace(/^\s*,\s*/, '')
    .replace(/,\s*,/g, ',')
    .trim();
  if (!/TC\d+-[PNE]/.test(out) && /^[\s,.;:()\-—–]*$/.test(out)) out = `— **Tidak dicakup**: ${reason}`;
  return out;
}

function stampNow() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

// ---------------- main ----------------
const argv = process.argv.slice(2);
const DRY = argv.includes('--dry-run');
const FORCE = argv.includes('--force');
const pos = argv.filter((a) => !a.startsWith('--'));
if (pos.length !== 2) fail('Usage: plan-apply.js <test-report.md|NNNN> <perubahan.json> [--dry-run] [--force]');

let reportFile = pos[0];
if (/^\d{4}$/.test(reportFile)) {
  const dir = fs.readdirSync(path.join(ROOT, 'results/tests')).find((d) => d.startsWith(`${reportFile}-`) && !/arsip/.test(d));
  if (!dir) fail(`Test ${reportFile} tidak ditemukan`);
  reportFile = path.join(ROOT, 'results/tests', dir, 'test-report.md');
}
reportFile = path.resolve(reportFile);
if (!fs.existsSync(reportFile)) fail(`${reportFile} tidak ada`);
const specFile = path.resolve(pos[1]);
let spec;
try {
  spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
} catch (e) {
  fail(`Spesifikasi ${pos[1]} bukan JSON valid: ${e.message}`);
}

const raw = fs.readFileSync(reportFile, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const parsed = parseReport(raw);
const L = raw.split(/\r?\n/);
const rowsById = new Map(parsed.rows.map((r) => [r.id, r]));
ALL_IDS = parsed.rows.map((r) => r.id);
const isFinal = /✅ \*\*FINAL — Test Completed\*\*/.test(L.slice(0, 12).join('\n'));
const today = spec.tanggal || new Date().toISOString().slice(0, 10);

// ---------- validasi spesifikasi ----------
const problems = [];
if (!spec.ringkasan || typeof spec.ringkasan !== 'string') problems.push('"ringkasan" wajib (teks satu kalimat)');
const hapus = spec.hapus || [];
const ubah = spec.ubah || [];
const tambah = spec.tambah || [];
for (const h of hapus) {
  if (!rowsById.has(h.id)) problems.push(`hapus: ${h.id} tidak ada di report`);
  if (!h.alasan) problems.push(`hapus: ${h.id} tanpa "alasan"`);
}
const hapusIds = new Set(hapus.map((h) => h.id));
for (const u of ubah) {
  if (!rowsById.has(u.id)) problems.push(`ubah: ${u.id} tidak ada di report`);
  if (hapusIds.has(u.id)) problems.push(`ubah: ${u.id} juga ada di "hapus"`);
  if (!u.alasan) problems.push(`ubah: ${u.id} tanpa "alasan"`);
  const keys = Object.keys(u.kolom || {});
  if (!keys.length) problems.push(`ubah: ${u.id} tanpa "kolom"`);
  for (const k of keys) if (!EDITABLE.includes(k)) problems.push(`ubah: ${u.id} kolom "${k}" tidak boleh diubah (boleh: ${EDITABLE.join(', ')}; Type → hapus + tambah)`);
}
for (const [i, t] of tambah.entries()) {
  const at = `tambah[${i}]`;
  if (!TYPE_OF[t.tipe]) problems.push(`${at}: "tipe" harus P, N, atau E`);
  for (const k of EDITABLE) if (t.kolom?.[k] === undefined || String(t.kolom[k]).trim() === '') problems.push(`${at}: kolom "${k}" wajib`);
  if (t.setelah && (!rowsById.has(t.setelah) || t.setelah.slice(-1) !== t.tipe)) problems.push(`${at}: "setelah" ${t.setelah} harus TC ber-tipe ${t.tipe} yang ada`);
}
// tabel_tiket: validasi terhadap baris tabel jenis flow/ac (label asli, sebelum penomoran ulang)
const tabelTiket = spec.tabel_tiket || [];
const ticketTables = parsed.maps.filter((t) => t.kind === 'flow' || t.kind === 'ac');
const origTicketRows = ticketTables.flatMap((t) => t.rows.map((r) => ({ ...r, section: t.section })));
const findOrig = (lab) => origTicketRows.filter((r) => norm(r.key) === norm(lab));
{
  const finalLabels = new Map(origTicketRows.map((r) => [norm(r.key), r.key]));
  const touched = new Set();
  for (const [i, op] of tabelTiket.entries()) {
    const at = `tabel_tiket[${i}]`;
    if (op.tambah) {
      if (!op.teks) problems.push(`${at}: baris tambah "${op.tambah}" tanpa "teks"`);
      if (!op.setelah) problems.push(`${at}: baris tambah "${op.tambah}" tanpa "setelah"`);
      continue;
    }
    const hits = findOrig(op.baris || '');
    if (!hits.length) problems.push(`${at}: baris "${op.baris}" tidak ada di tabel Flow/AC Tiket`);
    if (hits.length > 1) problems.push(`${at}: baris "${op.baris}" muncul ${hits.length}× — tidak bisa dipilih`);
    if (touched.has(norm(op.baris || ''))) problems.push(`${at}: baris "${op.baris}" diubah lebih dari sekali`);
    touched.add(norm(op.baris || ''));
    if (op.hapus && !op.alasan) problems.push(`${at}: hapus "${op.baris}" tanpa "alasan"`);
    if (!op.hapus && op.label === undefined && op.teks === undefined && op.dicakup === undefined) problems.push(`${at}: tidak ada perubahan (label/teks/dicakup/hapus)`);
    if (hits.length === 1) {
      finalLabels.delete(norm(hits[0].key));
      if (!op.hapus) finalLabels.set(`__${i}`, op.label || hits[0].key);
    }
  }
  for (const op of tabelTiket) if (op.tambah) finalLabels.set(`__t${op.tambah}`, op.tambah);
  const seen = new Map();
  for (const lab of finalLabels.values()) seen.set(norm(lab), (seen.get(norm(lab)) || 0) + 1);
  for (const [lab, n] of seen) if (n > 1) problems.push(`tabel_tiket: label "${lab}" akan muncul ${n}× setelah perubahan — nomori ulang baris lain juga`);
}
for (const x of [...ubah.map((u) => u.kolom || {}), ...tambah.map((t) => t.kolom || {})]) {
  if (x.Priority !== undefined && !/^P[123]$/.test(x.Priority)) problems.push(`Priority "${x.Priority}" — harus P1/P2/P3`);
  if (x.Ref !== undefined && !String(x.Ref).trim()) problems.push('Ref kosong — isi ID acuan atau "-" + alasan di Description');
}
if (problems.length) {
  console.error('✗ Spesifikasi ditolak:');
  problems.forEach((p) => console.error(`  - ${p}`));
  process.exit(1);
}

// ---------- terapkan ke baris ----------
const deleted = new Set(); // index baris (0-based) yang dihapus
const insertAfter = new Map(); // index → [baris baru]
const notes = [];
const rerun = [];
const changedRefs = []; // { id, before[], after[] }

// Tabel pemetaan (salinan sel yang bisa diubah)
const mapRows = parsed.maps.flatMap((t) => t.rows.map((r) => ({ ...r, section: t.section, idx: r.line - 1, cells: [...r.cells] })));
const mapEdit = (row, fn) => {
  const lastI = row.cells.length - 1;
  const before = row.cells[lastI];
  row.cells[lastI] = fn(before);
  if (row.cells[lastI] !== before) row.dirty = true;
};

// ---------- tabel_tiket (sebelum sinkron Ref, supaya label baru sudah dikenal) ----------
const tableInserts = new Map(); // index baris L → [baris tabel baru]
const tiketLog = { label: 0, ubah: 0, tambah: 0, hapus: 0 };
{
  const renames = []; // [labelLama, labelBaru]
  const removedRows = new Set();
  for (const op of tabelTiket.filter((o) => !o.tambah)) {
    const orig = findOrig(op.baris)[0];
    const m = mapRows.find((x) => x.idx === orig.line - 1);
    if (op.hapus) {
      deleted.add(m.idx);
      removedRows.add(m);
      tiketLog.hapus++;
      notes.push(`tabel tiket: baris "${m.key}" dihapus — ${op.alasan}`);
      continue;
    }
    if (op.label && norm(op.label) !== norm(m.key)) {
      renames.push([m.key, op.label]);
      m.cells[0] = m.cells[0].replace(/[^*`]+/, op.label.trim());
      if (!m.cells[0].includes(op.label.trim())) m.cells[0] = op.label.trim();
      m.key = op.label.trim();
      tiketLog.label++;
    }
    if (op.teks !== undefined) (m.cells[1] = cellValue(op.teks), tiketLog.ubah++);
    if (op.dicakup !== undefined) m.cells[m.cells.length - 1] = cellValue(op.dicakup);
    m.dirty = true;
  }
  for (let i = mapRows.length - 1; i >= 0; i--) if (removedRows.has(mapRows[i])) mapRows.splice(i, 1);
  for (const op of tabelTiket.filter((o) => o.tambah)) {
    const label = op.tambah.trim();
    const anchorNew = mapRows.find((x) => x.isNew && norm(x.key) === norm(op.setelah));
    const anchorOrig = anchorNew ? null : findOrig(op.setelah)[0];
    if (!anchorNew && !anchorOrig) fail(`tabel_tiket: "setelah" "${op.setelah}" tidak ditemukan (label asli atau baris tambah sebelumnya)`);
    const section = anchorNew ? anchorNew.section : anchorOrig.section;
    const ncol = anchorNew ? anchorNew.cells.length : anchorOrig.cells.length;
    const cells = [label, cellValue(op.teks), ...Array(Math.max(0, ncol - 3)).fill('-'), op.dicakup ? cellValue(op.dicakup) : `— **Tidak dicakup**: butir baru tiket (${today}) — belum ada TC`];
    const row = { key: label, cells, section, isNew: true, dirty: true, idx: null, raw: '' };
    const anchorIdx = anchorNew ? anchorNew.anchorIdx : anchorOrig.line - 1;
    row.anchorIdx = anchorIdx;
    const list = tableInserts.get(anchorIdx) || tableInserts.set(anchorIdx, []).get(anchorIdx);
    if (anchorNew) list.splice(list.indexOf(anchorNew) + 1, 0, row);
    else list.unshift(row); // tepat setelah baris asli; tambah berikutnya memakai "setelah" baris baru ini
    mapRows.push(row);
    tiketLog.tambah++;
  }
  // Nomori ulang token label di kolom Ref semua TC (serentak)
  if (renames.length) {
    for (const r of parsed.rows) {
      const toks = refTokens(r.c[CI.Ref]);
      let changed = false;
      const out = toks.map((t) => {
        const hit = renames.find(([a]) => norm(a) === norm(t));
        if (hit) changed = true;
        return hit ? hit[1] : t;
      });
      if (changed) {
        r.c = [...r.c];
        r.c[CI.Ref] = out.join(', ');
        L[r.line - 1] = joinCells(r.c);
      }
    }
  }
}

for (const h of hapus) {
  const r = rowsById.get(h.id);
  deleted.add(r.line - 1);
  for (const m of mapRows) mapEdit(m, (c) => removeTc(c, h.id, `${h.id} dihapus (${today}): ${h.alasan}`));
}

for (const u of ubah) {
  const r = rowsById.get(u.id);
  const cells = [...r.c];
  const refBefore = refTokens(cells[CI.Ref]);
  let contentChanged = false;
  for (const [k, v] of Object.entries(u.kolom)) {
    const nv = cellValue(v);
    if (cells[CI[k]] !== nv && CONTENT.includes(k)) contentChanged = true;
    cells[CI[k]] = nv;
  }
  if (isFinal && contentChanged) {
    cells[CI['Actual Result']] = '(pending)';
    cells[CI.Comment] = '(pending)';
    cells[CI.Status] = 'Ready to Test';
    rerun.push(u.id);
  }
  L[r.line - 1] = joinCells(cells);
  r.c = cells;
  if (u.kolom.Ref !== undefined) changedRefs.push({ id: u.id, before: refBefore, after: refTokens(cells[CI.Ref]) });
}

let nextNum = Math.max(0, ...parsed.rows.map((r) => r.num)) + 1;
const newIds = [];
const lastRowOfGroup = (s) => {
  const rows = parsed.rows.filter((r) => r.suffix === s);
  if (rows.length) return rows[rows.length - 1].line - 1;
  const h = L.findIndex((l) => l.trim() === GROUP_HEAD[s]);
  if (h < 0) fail(`Sub-heading "${GROUP_HEAD[s]}" tidak ada — report tidak mengikuti template`);
  const sep = L.findIndex((l, i) => i > h && /^\|[\s:|-]+\|\s*$/.test(l));
  if (sep < 0) fail(`Tabel di bawah "${GROUP_HEAD[s]}" tidak ditemukan`);
  return sep;
};
for (const t of tambah) {
  const id = `TC${String(nextNum++).padStart(2, '0')}-${t.tipe}`;
  newIds.push(id);
  const k = t.kolom;
  const cells = [id, cellValue(k['Test Scenario']), cellValue(k['Test Case']), cellValue(k['Test Case Description']), cellValue(k['Testing Steps']), cellValue(k['Expected Result']), '(pending)', '(pending)', TYPE_OF[t.tipe], 'Ready to Test', k.Priority, cellValue(k.Ref)];
  const anchor = t.setelah ? rowsById.get(t.setelah).line - 1 : lastRowOfGroup(t.tipe);
  (insertAfter.get(anchor) || insertAfter.set(anchor, []).get(anchor)).push(joinCells(cells));
  changedRefs.push({ id, before: [], after: refTokens(cells[CI.Ref]) });
  if (isFinal) rerun.push(id);
}

// Sinkron dua arah Ref ↔ tabel "Dicakup oleh"
for (const ch of changedRefs) {
  const removed = ch.before.filter((t) => !ch.after.some((a) => norm(a) === norm(t)));
  for (const tok of ch.after) {
    const hits = mapRows.filter((m) => rowMatches(m.key, tok));
    for (const m of hits) {
      const before = m.cells[m.cells.length - 1];
      mapEdit(m, (c) => addTc(c, ch.id));
      if (/tidak dicakup/i.test(before) && m.dirty && !m.isNew) notes.push(`"${m.section}" ${m.key} sebelumnya "Tidak dicakup" — kini dicakup ${ch.id}; cek ulang alasannya`);
    }
  }
  for (const tok of removed) for (const m of mapRows.filter((x) => rowMatches(x.key, tok))) mapEdit(m, (c) => removeTc(c, ch.id, `${ch.id} tidak lagi merujuk ${tok} (${today})`));
}

for (const p of spec.pemetaan || []) {
  const hits = mapRows.filter((m) => rowMatches(m.key, p.baris));
  if (!hits.length) fail(`pemetaan: baris "${p.baris}" tidak ditemukan di tabel "Dicakup oleh"`);
  for (const m of hits) {
    for (const tc of p.tambah || []) mapEdit(m, (c) => addTc(c, tc));
    for (const tc of p.hapus || []) mapEdit(m, (c) => removeTc(c, tc, p.alasan || `${tc} dilepas (${today})`));
  }
}

if (spec.bersihkan_pemetaan) {
  const alive = new Set([...parsed.rows.filter((r) => !hapusIds.has(r.id)).map((r) => r.id), ...newIds]);
  const explained = /tidak dicakup|dipindah|dihapus|diuji di|dicakup di|tidak berlaku|\b0\d{3}\b/i;
  for (const m of mapRows) {
    if (explained.test(m.raw) && !m.dirty) continue;
    for (const tc of (m.cells[m.cells.length - 1].match(/TC\d+-[PNE]/g) || [])) {
      if (!alive.has(tc)) mapEdit(m, (c) => removeTc(c, tc, 'TC yang mencakupnya sudah dihapus dari Test Cases — tinjau perlu TC baru atau tidak'));
    }
  }
}

for (const m of mapRows) if (m.dirty && !m.isNew) L[m.idx] = joinCells(m.cells);

// ---------- ringkasan: Prioritas, General Conclusion, banner ----------
let out = [];
L.forEach((line, i) => {
  if (!deleted.has(i)) out.push(line);
  for (const r of tableInserts.get(i) || []) out.push(joinCells(r.cells));
  for (const nl of insertAfter.get(i) || []) out.push(nl);
});
const after = parseReport(out.join('\n'));
const pr = { P1: [], P2: [], P3: [] };
after.rows.forEach((r) => pr[r.c[CI.Priority]]?.push(r.id));
const covIdx = out.findIndex((l) => l === '## Test Coverage Analysis');
const prIdx = out.findIndex((l, i) => covIdx >= 0 && i > covIdx && i < covIdx + 6 && l.startsWith('**Prioritas**:'));
if (prIdx >= 0) out[prIdx] = `**Prioritas**: P1 ${pr.P1.length} · P2 ${pr.P2.length} · P3 ${pr.P3.length} (rubrik risk-based-prioritization) — P1: ${pr.P1.join(', ') || '-'}`;
if (!isFinal) {
  const gc = out.findIndex((l) => l === '## General Conclusion');
  for (let i = gc + 1; gc >= 0 && i < out.length && !/^## /.test(out[i]); i++) out[i] = out[i].replace(/Ready to Test: \d+/, () => `Ready to Test: ${after.rows.length}`);
}
const bannerIdx = out.findIndex((l) => /^> (📋|🔄|✅) \*\*/.test(l));
let versi = spec.versi;
if (bannerIdx >= 0) {
  const m = out[bannerIdx].match(/version (\d+)/);
  if (!versi) versi = m ? +m[1] + 1 : null;
  if (m && versi) out[bannerIdx] = out[bannerIdx].replace(/version \d+/, () => `version ${versi}`);
  let end = bannerIdx;
  while (end + 1 < out.length && out[end + 1].startsWith('>')) end++;
  const part = [
    hapus.length ? `${hapus.length} dihapus (${hapus.map((h) => h.id).join(', ')})` : null,
    ubah.length ? `${ubah.length} diubah (${ubah.map((u) => u.id).join(', ')})` : null,
    tambah.length ? `${tambah.length} ditambah (${newIds.join(', ')})` : null,
  ].filter(Boolean);
  if (tabelTiket.length) part.push(`tabel tiket: ${[tiketLog.label && `${tiketLog.label} dinomori ulang`, tiketLog.ubah && `${tiketLog.ubah} diubah`, tiketLog.tambah && `${tiketLog.tambah} ditambah`, tiketLog.hapus && `${tiketLog.hapus} dihapus`].filter(Boolean).join(', ')}`);
  const rerunNote = rerun.length ? ` Perlu dijalankan ulang: ${rerun.join(', ')} (\`/imp.run\`).` : '';
  out.splice(end + 1, 0, '>', `> 🔄 **Revisi v${versi || '?'} (${today})** — ${spec.ringkasan}.${part.length ? ` TC: ${part.join('; ')}.` : ''}${rerunNote}`);
}
const newText = out.join(eol);

// ---------- validasi ----------
const tmp = path.join(os.tmpdir(), `plan-apply-${process.pid}.md`);
fs.writeFileSync(tmp, newText.replace(/\r\n/g, '\n'));
const validator = path.join(ROOT, '.claude/scripts/validate-report.js');
let validateMsg = 'validator tidak ditemukan — dilewati';
if (fs.existsSync(validator)) {
  const v = spawnSync(process.execPath, [validator, tmp], { encoding: 'utf8' });
  validateMsg = v.status === 0 ? 'OK' : 'GAGAL';
  if (v.status !== 0) {
    fs.unlinkSync(tmp);
    console.error(`✗ Hasil revisi gagal validate-report.js — tidak disimpan:\n${(v.stderr || v.stdout).trim()}`);
    process.exit(1);
  }
}
fs.unlinkSync(tmp);
const sig = (f) => `${f.code}|${f.msg}`;
const beforeErr = new Set(lintText(raw, reportFile).findings.filter((f) => f.level === 'error').map(sig));
const lintAfter = lintText(newText, reportFile);
const afterErr = lintAfter.findings.filter((f) => f.level === 'error');
const introduced = afterErr.filter((f) => !beforeErr.has(sig(f)));
const fixed = [...beforeErr].filter((s) => !afterErr.some((f) => sig(f) === s)).length;

// ---------- laporan ----------
const rel = path.relative(process.cwd(), reportFile);
console.log(`${DRY ? '[dry-run] ' : ''}plan-apply → ${rel}${isFinal ? ' (FINAL)' : ' (DRAFT)'} · versi ${versi || '?'}`);
console.log(`  TC: ${parsed.rows.length} → ${after.rows.length} · dihapus ${hapus.length} · diubah ${ubah.length} · ditambah ${tambah.length}${newIds.length ? ` (${newIds.join(', ')})` : ''}`);
if (tabelTiket.length) console.log(`  tabel tiket: dinomori ulang ${tiketLog.label} · teks diubah ${tiketLog.ubah} · ditambah ${tiketLog.tambah} · dihapus ${tiketLog.hapus}`);
console.log(`  pemetaan diperbarui: ${mapRows.filter((m) => m.dirty).length} baris · Prioritas P1 ${pr.P1.length} / P2 ${pr.P2.length} / P3 ${pr.P3.length}`);
console.log(`  validate-report: ${validateMsg} · lint error: ${beforeErr.size} → ${afterErr.length} (diperbaiki ${fixed}, baru ${introduced.length})`);
for (const n of notes) console.log(`  ⚠ ${n}`);
if (rerun.length) console.log(`  ↻ perlu /imp.run: ${rerun.join(', ')}`);
if (introduced.length) {
  console.log('  ✗ error lint BARU akibat revisi:');
  introduced.forEach((f) => console.log(`    ${f.code}: ${f.msg}`));
  if (!FORCE) {
    console.error('✗ Tidak disimpan — perbaiki spesifikasi (atau --force bila memang disengaja).');
    process.exit(1);
  }
}
if (DRY) process.exit(0);

let bak = path.join(path.dirname(reportFile), `test-report.${stampNow()}.md.bak`);
for (let n = 2; fs.existsSync(bak); n++) bak = bak.replace(/(-\d+)?\.md\.bak$/, `-${n}.md.bak`);
fs.copyFileSync(reportFile, bak);
fs.writeFileSync(reportFile, newText);
console.log(`  ✓ disimpan · backup ${path.relative(process.cwd(), bak)}`);
if (path.dirname(specFile) === path.dirname(reportFile)) {
  const specBak = path.join(path.dirname(specFile), `plan-change.${stampNow()}.json.bak`);
  fs.renameSync(specFile, specBak);
  console.log(`  spesifikasi diarsipkan → ${path.relative(process.cwd(), specBak)}`);
}
