#!/usr/bin/env node
// Convert the Project Control export from the Sentric web page (Project Control → export .xlsx)
// into the JSON shape accepted by `import-sentric.js --pc`. The export has no 100-item limit,
// so it is the complete source when the MCP `list_project_control` output is truncated.
//
// Usage (dari root repo):
//   node scripts/milestone-index/pc-xlsx.js <export.xlsx> [out.json]
//   node scripts/milestone-index/import-sentric.js --pc <out.json>
//
// Kolom yang dibaca: No, Milestone, Role, Modul, Fitur, Sub Fitur, ID, Acceptance Criteria.
// Ekspor tidak memuat milestone_id → diambil dari snapshot lama (per id, lalu per nama milestone).
const fs = require('fs');
const os = require('os');
const path = require('path');
const ExcelJS = require('exceljs');

const [src, outArg] = process.argv.slice(2);
if (!src) {
  console.error('Usage: pc-xlsx.js <export.xlsx> [out.json]');
  process.exit(1);
}
const out = outArg || path.join(os.tmpdir(), `${path.basename(src, path.extname(src))}.json`);

const text = (v) => {
  if (v == null) return '';
  if (typeof v === 'object') return v.richText ? v.richText.map((t) => t.text).join('') : (v.text ?? v.result ?? '');
  return String(v);
};

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(src);
  const ws = wb.getWorksheet('Project Control') || wb.worksheets[0];
  const header = ws.getRow(1).values.map((v) => text(v).trim());
  const col = (name) => {
    const i = header.indexOf(name);
    if (i < 0) throw new Error(`Kolom "${name}" tidak ada di ${src}`);
    return i;
  };
  const c = Object.fromEntries(['No', 'Milestone', 'Role', 'Modul', 'Fitur', 'Sub Fitur', 'ID', 'Acceptance Criteria'].map((n) => [n, col(n)]));

  const oldFile = path.join(__dirname, 'data', 'project-control.json');
  const old = fs.existsSync(oldFile) ? JSON.parse(fs.readFileSync(oldFile, 'utf8')) : [];
  const msIdById = Object.fromEntries(old.map((i) => [i.id, i.milestone_id]));
  const msIdByName = Object.fromEntries(old.filter((i) => i.milestone_id).map((i) => [i.milestone, i.milestone_id]));

  const items = [];
  const skipped = [];
  ws.eachRow((row, r) => {
    if (r === 1) return;
    const v = row.values;
    const id = text(v[c.ID]).trim();
    if (!id) {
      if (text(v[c.Milestone]).trim()) skipped.push(r);
      return;
    }
    const milestone = text(v[c.Milestone]).trim();
    items.push({
      id,
      nomor: Number(text(v[c.No])),
      milestone,
      milestone_id: msIdById[id] || msIdByName[milestone] || null,
      role: text(v[c.Role]).trim(),
      modul: text(v[c.Modul]).trim(),
      fitur: text(v[c.Fitur]).trim(),
      sub_fitur: text(v[c['Sub Fitur']]).trim(),
      acceptance_criteria: text(v[c['Acceptance Criteria']]),
      acceptance_criteria_truncated: false,
    });
  });

  const dup = items.map((i) => i.id).filter((id, i, a) => a.indexOf(id) !== i);
  if (dup.length) throw new Error(`ID ganda di ekspor: ${[...new Set(dup)].join(', ')}`);
  fs.writeFileSync(out, JSON.stringify({ items, total: items.length, truncated: false, source: path.basename(src) }, null, 2));
  console.log(`pc-xlsx: ${items.length} item dari "${ws.name}" → ${out}${skipped.length ? ` · baris tanpa ID dilewati: ${skipped.join(', ')}` : ''}`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
