// Shared loaders for the QA data-source tooling (/imp.sumber).
// Sources: Sentric Project Control export (.xlsx), Sentric MCP output (list_project_control JSON),
// and generic workbooks (e.g. the Excel Project Controller in qa-kit.config.json → sumber.project_controller).
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const PHASES = [
  ['wf', 'WF'],
  ['figma', 'Figma'],
  ['fe', 'FE'],
  ['be', 'BE/API'],
  ['qa', 'QA'],
  ['staging', 'Staging'],
  ['prod', 'PROD'],
];

const norm = (v) =>
  String(v ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^"(.*)"$/, '$1')
    .trim();

const bool = (v) => v === true || String(v).trim().toLowerCase() === 'true';

function cellText(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((x) => x.text).join('');
    if ('result' in v) return cellText(v.result);
    if (v.text) return String(v.text);
    if (v instanceof Date) return v.toISOString().slice(0, 10);
  }
  return String(v);
}

// Sentric export: first sheet, header in row 1. Returns items in the common model.
async function loadExport(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.worksheets[0];
  const header = [];
  ws.getRow(1).eachCell({ includeEmpty: true }, (c, i) => (header[i] = cellText(c.value).trim()));
  const items = [];
  ws.eachRow({ includeEmpty: false }, (row, r) => {
    if (r === 1) return;
    const rec = {};
    header.forEach((h, i) => h && (rec[h] = row.getCell(i).value));
    if (!rec.ID) return;
    items.push({
      id: cellText(rec.ID).trim(),
      nomor: Number(cellText(rec.No)),
      milestone: norm(cellText(rec.Milestone)),
      role: norm(cellText(rec.Role)),
      modul: norm(cellText(rec.Modul)),
      fitur: norm(cellText(rec.Fitur)),
      sub_fitur: norm(cellText(rec['Sub Fitur'])),
      item_pekerjaan: norm(cellText(rec['Item Pekerjaan'])),
      acceptance_criteria: norm(cellText(rec['Acceptance Criteria'])),
      acceptance_criteria_truncated: false,
      remark: norm(cellText(rec.Remark)),
      ...Object.fromEntries(PHASES.map(([k, col]) => [k, bool(cellText(rec[col]))])),
    });
  });
  return { items, total: items.length, truncated: false, source: path.basename(file) };
}

// MCP list_project_control output, as saved by the harness ([{type:'text',text:'{...}'}]) or plain JSON.
function loadMcp(file) {
  let data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (Array.isArray(data) && data[0] && data[0].type === 'text') data = JSON.parse(data[0].text);
  const list = Array.isArray(data) ? data : data.items || data.result || [];
  const items = list.map((it) => ({
    ...it,
    milestone: norm(it.milestone),
    role: norm(it.role),
    modul: norm(it.modul),
    fitur: norm(it.fitur),
    sub_fitur: norm(it.sub_fitur),
    item_pekerjaan: norm(it.item_pekerjaan),
    acceptance_criteria: norm(it.acceptance_criteria),
  }));
  const total = data.total ?? items.length;
  return { items, total, truncated: Boolean(data.truncated) || items.length < total, source: path.basename(file) };
}

async function loadPc(file) {
  return /\.xlsx$/i.test(file) ? loadExport(file) : loadMcp(file);
}

// Every non-empty cell (merge masters only) of every sheet, plus merge ranges.
async function dumpWorkbook(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const sheets = [];
  wb.eachSheet((ws) => {
    const cells = {};
    ws.eachRow({ includeEmpty: false }, (row) => {
      row.eachCell({ includeEmpty: false }, (c) => {
        if (c.isMerged && c.master.address !== c.address) return;
        const t = cellText(c.value);
        if (t !== '') cells[c.address] = t;
      });
    });
    const merges = Object.values(ws._merges || {})
      .map((m) => m.range)
      .sort();
    sheets.push({ name: ws.name, cells, merges });
  });
  return sheets;
}

module.exports = { PHASES, norm, bool, cellText, loadExport, loadMcp, loadPc, dumpWorkbook };
