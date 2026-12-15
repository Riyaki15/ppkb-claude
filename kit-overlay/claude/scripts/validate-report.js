#!/usr/bin/env node

/**
 * validate-report.js — anti-drift validator untuk test-report.md
 *
 * Dipakai dari /imp.implement Langkah 8e dan bisa standalone:
 *   node .claude/scripts/validate-report.js results/tests/0001-login-test/test-report.md
 *
 * Exit 0 = struktur OK. Non-zero = ada drift, lihat stderr.
 */

const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
if (args.length !== 1) {
  console.error("Usage: validate-report.js <path-to-test-report.md>");
  process.exit(2);
}

const filePath = path.resolve(args[0]);
if (!fs.existsSync(filePath)) {
  console.error(`File tidak ada: ${filePath}`);
  process.exit(2);
}

const content = fs.readFileSync(filePath, "utf8");
const lines = content.split("\n");
const errors = [];

// Urutan canonical sesuai "Template lengkap" di SKILL.md test-report-template.
// Validator cek 2 hal: (1) tiap header WAJIB ada sebagai `## SECTION` flat,
// (2) urutan-nya di file match urutan di list ini.
const REQUIRED_FLAT_HEADERS = [
  "TITLE NAME",
  "TESTING BY",
  "PERIOD OF TESTING",
  "Status",
  "Group Menu",
  "Description",
  "Pre-Condition",
  "User Role",
  "User Login Data",
  "Test Data",
  "Test Execution Summary",
  "General Conclusion",
  "Tiket / Reference",
  "Tracker",
  "Test Cases",
];

const CANONICAL_TC_COLUMNS = [
  "Test Case ID",
  "Test Scenario",
  "Test Case",
  "Test Case Description",
  "Testing Steps",
  "Expected Result",
  "Actual Result",
  "Comment",
  "Type",
  "Status",
  "Priority",
  "Ref",
];
// 12 kolom: 1–10 = format lama (posisi tidak bergeser), 11 Priority, 12 Ref.
const TC_COLUMN_COUNT = CANONICAL_TC_COLUMNS.length;
const VALID_PRIORITY = /^P[123]$/;

// Pecah baris tabel markdown di pipe yang TIDAK di-escape (isi sel boleh berisi `\|`).
const splitCells = (line) =>
  line
    .split(/(?<!\\)\|/)
    .slice(1, -1)
    .map((c) => c.trim());

const CANONICAL_TC_SUBHEADINGS = [
  /^### Positive \(TCxx-P\)$/,
  /^### Negative \(TCxx-N\)$/,
  /^### Edge Case \(TCxx-E\)$/,
];

const VALID_BANNERS = [
  /📋 \*\*DRAFT — Awaiting Approval\*\*/,
  /🔄 \*\*IN PROGRESS — Test Running\*\*/,
  /✅ \*\*FINAL — Test Completed\*\*/,
];

const VALID_STATUS_VALUES = [
  "📋 DRAFT — Awaiting Approval",
  "🔄 IN PROGRESS — Test Running",
  "✅ FINAL — Test Completed",
];

const CANONICAL_H1 = "# Test Type: Functionality";

// === Check 0: H1 wajib tepat di baris 1 + tidak boleh ada H1 lain ===

if (lines[0] !== CANONICAL_H1) {
  errors.push(
    `Baris 1 = ${JSON.stringify(lines[0])} — WAJIB persis "${CANONICAL_H1}". Lihat skill test-report-template "Template lengkap" line 1.`
  );
}

const strayH1s = lines
  .map((l, i) => ({ line: l, index: i }))
  .filter(({ line, index }) => /^# /.test(line) && index !== 0);
for (const { line, index } of strayH1s) {
  errors.push(
    `H1 nyasar di line ${index + 1}: ${JSON.stringify(line)}. Hanya 1 H1 diperbolehkan ("${CANONICAL_H1}" di line 1). Section lain WAJIB pakai \`## \` (H2). Judul \`# Test Report — <Nama>\` adalah pelanggaran — feature name muncul di section "## TITLE NAME".`
  );
}

// === Check 1: header sections flat (bukan Field/Value table) ===

const headerLineIndices = {};
for (const header of REQUIRED_FLAT_HEADERS) {
  const flatPattern = new RegExp(`^## ${escapeRegex(header)}$`, "m");
  const tablePattern = new RegExp(
    `^\\|\\s*\\*\\*${escapeRegex(header)}\\*\\*\\s*\\|`,
    "m"
  );

  const hasFlat = flatPattern.test(content);
  const hasTable = tablePattern.test(content);

  if (hasTable && !hasFlat) {
    errors.push(
      `Header "## ${header}" di-consolidate ke Field/Value table. WAJIB flat \`## ${header}\` terpisah.`
    );
  } else if (!hasFlat && !hasTable) {
    errors.push(`Header "## ${header}" tidak ada. Section wajib ada walau isi \`-\` / \`N/A\`.`);
  } else if (hasFlat) {
    const lineIdx = lines.findIndex((l) => l === `## ${header}`);
    headerLineIndices[header] = lineIdx;
  }
}

// === Check 1b: urutan section match canonical ===

const presentHeaders = REQUIRED_FLAT_HEADERS.filter((h) => h in headerLineIndices);
for (let i = 1; i < presentHeaders.length; i++) {
  const prev = presentHeaders[i - 1];
  const curr = presentHeaders[i];
  if (headerLineIndices[curr] < headerLineIndices[prev]) {
    errors.push(
      `Urutan section salah: "## ${curr}" (line ${headerLineIndices[curr] + 1}) muncul SEBELUM "## ${prev}" (line ${headerLineIndices[prev] + 1}). Urutan canonical: ${REQUIRED_FLAT_HEADERS.join(" → ")}.`
    );
  }
}

// === Check 2: 12 kolom Test Cases urutan persis + isi Priority/Ref per baris ===

const tcSectionStart = lines.findIndex((l) => /^## Test Cases$/.test(l));
if (tcSectionStart === -1) {
  errors.push(`Section "## Test Cases" tidak ada.`);
} else {
  // Cari semua header tabel di section Test Cases (sampai section ## berikutnya)
  let inTcSection = true;
  let tableHeadersFound = 0;
  for (let i = tcSectionStart + 1; i < lines.length; i++) {
    const line = lines[i];
    if (/^## /.test(line)) {
      inTcSection = false;
      break;
    }
    if (inTcSection && /^\|\s*TC\d+-[PNE]\s*\|/.test(line)) {
      const cells = splitCells(line.replace(/\r$/, ""));
      const tcId = cells[0];
      if (cells.length !== TC_COLUMN_COUNT) {
        errors.push(
          `Baris ${tcId} (line ${i + 1}): ${cells.length} sel — WAJIB ${TC_COLUMN_COUNT}. Cek pipe di isi sel yang belum di-escape (\\|).`
        );
      } else {
        if (!VALID_PRIORITY.test(cells[10])) {
          errors.push(
            `Baris ${tcId} (line ${i + 1}): Priority = "${cells[10]}" — WAJIB P1 / P2 / P3 (skill risk-based-prioritization).`
          );
        }
        if (cells[11].length === 0) {
          errors.push(
            `Baris ${tcId} (line ${i + 1}): Ref kosong — isi ID acuan atau "-" (skill test-design-techniques).`
          );
        }
      }
    }
    if (inTcSection && /^\|\s*Test Case ID\s*\|/.test(line)) {
      tableHeadersFound++;
      const cols = splitCells(line.replace(/\r$/, ""));

      if (cols.length !== TC_COLUMN_COUNT) {
        const legacyHint =
          cols.length === 10
            ? " Format lama 10 kolom — migrasi: node scripts/test-report/add-priority-ref.js <path>."
            : "";
        errors.push(
          `Tabel Test Cases (line ${i + 1}): ${cols.length} kolom — WAJIB ${TC_COLUMN_COUNT} kolom (${CANONICAL_TC_COLUMNS.join(" | ")}).${legacyHint}`
        );
      } else {
        for (let j = 0; j < TC_COLUMN_COUNT; j++) {
          if (cols[j] !== CANONICAL_TC_COLUMNS[j]) {
            errors.push(
              `Tabel Test Cases (line ${i + 1}): kolom posisi ${j + 1} = "${cols[j]}", WAJIB "${CANONICAL_TC_COLUMNS[j]}".`
            );
          }
        }
      }
    }
  }
  if (tableHeadersFound === 0) {
    errors.push(
      `Section "## Test Cases" ada tapi tidak ada tabel Test Cases. Minimal 1 group (Positive/Negative/Edge Case) wajib punya tabel.`
    );
  }
}

// === Check 3: sub-heading literal Positive/Negative/Edge Case ===

const subHeadings = lines
  .map((l, i) => ({ line: l, index: i }))
  .filter(
    ({ line, index }) =>
      /^### /.test(line) &&
      // Hanya cek sub-heading yang ada di section ## Test Cases
      isInsideTestCasesSection(lines, index)
  );

const tcSubHeadings = subHeadings.filter(({ line }) => {
  const lower = line.toLowerCase();
  return (
    lower.includes("positive") ||
    lower.includes("negative") ||
    lower.includes("edge")
  );
});

for (const { line, index } of tcSubHeadings) {
  const matched = CANONICAL_TC_SUBHEADINGS.some((re) => re.test(line));
  if (!matched) {
    errors.push(
      `Sub-heading di Test Cases (line ${index + 1}): "${line}" — WAJIB literal "### Positive (TCxx-P)" / "### Negative (TCxx-N)" / "### Edge Case (TCxx-E)".`
    );
  }
}

// === Check 4: banner quote ada + match valid ===

const firstNonBlankLines = lines.filter((l) => l.trim().length > 0).slice(0, 5);
const hasValidBanner = firstNonBlankLines.some((l) =>
  VALID_BANNERS.some((re) => re.test(l))
);
if (!hasValidBanner) {
  errors.push(
    `Banner quote di top file tidak ada / tidak valid. WAJIB salah satu: "📋 DRAFT — Awaiting Approval", "🔄 IN PROGRESS — Test Running", "✅ FINAL — Test Completed".`
  );
}

// === Check 5: Status field konsisten dengan banner ===

const statusFieldMatch = content.match(/^## Status\n([^\n]+)/m);
if (statusFieldMatch) {
  const statusValue = statusFieldMatch[1].trim();
  const statusValid = VALID_STATUS_VALUES.includes(statusValue);
  if (!statusValid) {
    errors.push(
      `## Status value = "${statusValue}" — WAJIB salah satu: ${VALID_STATUS_VALUES.map((s) => `"${s}"`).join(", ")}.`
    );
  }
}

// === Report ===

if (errors.length === 0) {
  console.log(`✓ ${path.relative(process.cwd(), filePath)} — struktur OK (H1 canonical, ${REQUIRED_FLAT_HEADERS.length} header, ${TC_COLUMN_COUNT} kolom Test Cases + Priority/Ref per baris, banner & status valid)`);
  process.exit(0);
}

console.error(`✗ ${path.relative(process.cwd(), filePath)} — ${errors.length} pelanggaran struktur:\n`);
errors.forEach((e, i) => console.error(`  ${i + 1}. ${e}`));
console.error(`\nLihat .claude/skills/test-report-template/SKILL.md section "Aturan Strict" + "Template lengkap" untuk format canonical.`);
process.exit(1);

// === Helpers ===

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isInsideTestCasesSection(lines, lineIndex) {
  for (let i = lineIndex - 1; i >= 0; i--) {
    if (/^## /.test(lines[i])) {
      return /^## Test Cases$/.test(lines[i]);
    }
  }
  return false;
}
