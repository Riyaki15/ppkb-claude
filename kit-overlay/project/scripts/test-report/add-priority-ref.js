#!/usr/bin/env node
// Migrasi tabel Test Cases test-report.md dari 10 → 12 kolom (tambah Priority & Ref).
//
// Usage (dari root repo):
//   node scripts/test-report/add-priority-ref.js --dry-run         ringkasan saja, tidak menulis
//   node scripts/test-report/add-priority-ref.js                   semua results/tests/*/test-report.md
//   node scripts/test-report/add-priority-ref.js <path> [<path>…]  file tertentu
//   … --redo   hitung ulang dari backup .bak (setelah rubrik diperbaiki); file tanpa .bak dilewati
//
// Priority = rubrik skill risk-based-prioritization (aturan pertama yang cocok menang):
//   R1 akses · R2 uang · R3 dokumen legal terbit · R4 integritas status/data · R5 keamanan input
//   → P1; R6 jalur utama (Positive yang menyelesaikan aksi inti) → P1; kosmetik → P3; sisanya P2.
// Ref = ID acuan yang tertulis di baris TC + pemetaan balik dari tabel "… | Dicakup oleh |"
//   di ## Description (### Flow Tiket → "Flow n", ### Keterlacakan Dokumen Acuan → ID).
//
// Hasilnya HEURISTIK (kata kunci) — tinjau daftar P1 per test. Idempotent: tabel yang sudah
// 12 kolom dilewati. Backup: test-report.pre-priority-ref.md.bak (tidak ditimpa bila sudah ada).

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const REDO = args.includes('--redo');
const targets = args.filter((a) => !a.startsWith('--'));

const HEADER_RE = /^\|\s*Test Case ID\s*\|/;
const ROW_RE = /^\|\s*TC\d+-[PNE]\s*\|/;
const SEP_RE = /^\|[\s:-]+(\|[\s:-]+)+\|\s*$/;
const splitCells = (line) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());

const REF_ID_RE =
  /\b(BRP-\d+|VRP-\d+|AMB-\d+[a-z]?|AK-\d+|STP-[A-Z]+(?:-\d+)?|STP-\d+|P-[A-Z]{2,4}-[PNE]\d+|GAP-DIO-\d+|DIO-[A-Z]+-\d+|D\d{2}\.\d+|SEED-\d+|DU-[A-Z]+-\d+|(?:REG|HPK|PGS|EXT|CBT|UBH|UM|SKT|HTL|MNV)-D?\d+J?)\b/g;
const MAX_REF = 6;

// --- Rubrik (lihat .claude/skills/risk-based-prioritization/SKILL.md) ---
// Tahap 1 — dibaca dari Test Case + Description (apa yang diverifikasi), BUKAN Steps/Scenario:
// kata seperti "Login SSO", "menu Hak Akses", "tanpa duplikat" di Steps/Expected sering kebetulan.
const P1_GUARD_RULES = [
  ['R1', /(\brbac\b|otorisasi|tanpa (login|sesi)|belum login|role (lain|selain|non-|tidak (valid|berhak))|selain [\w ]{2,25} ditolak|bukan (pemilik|miliknya)|milik (pk|pemberi kerja|pemohon|pengguna|operator|perusahaan) lain|(data|pengajuan|permohonan) wilayah lain|\bidor\b|\b40[13]\b|forbidden|unauthori[sz]ed|sesi (habis|berakhir|kedaluwarsa|diputus)|url langsung|akses langsung|akses (ditolak|tidak sah)|tidak berhak|tidak memiliki (hak )?akses|manipulasi (id|request|role|url)|id (manipulasi|milik))/],
  ['R4', /(proses ulang|diproses (ulang|lagi)|tidak bisa diproses|lompat tahap|melewati tahap|status (tidak valid|salah)|transisi (status )?tidak valid|\b409\b|conflict|klik ganda|double[- ]?click|(data|pengajuan|permohonan|pendaftaran|nomor) (ganda|duplikat)|duplikasi|tidak boleh duplikat|unik untuk|konkuren|race condition|dua (petugas|verifikator|validator|operator|direktur|super admin|tab|sesi|pengguna)|(memproses|mengubah|men-?tte|submit|aksi)[\w ]{0,30}bersamaan|tertimpa)/],
  ['R5', /(\bsql\b|injection|injeksi|\bxss\b|<script|onerror|data pribadi|bocor|kebocoran)/],
];
const STATUS_CODE_RULE = ['R1', /\b(401|403)\b/]; // dari Expected Result
const CONFLICT_CODE_RULE = ['R4', /\b409\b/];
// Tahap 3 — hanya judul Test Case: nama modul (Scenario/Steps/Description) tidak ikut menaikkan.
const P1_VALUE_RULES = [
  ['R2', /((billing|ntpn|\bntb\b|tarif|retribusi|\bskrd\b|pembayaran|\bbayar\b|tagihan|dkptka).{0,40}(hitung|perhitungan|nominal|jumlah|total|kedaluwarsa|expired|lunas|belum (lunas|bayar)|dibayar|terbayar|sesuai|berbeda|tidak (cocok|sesuai))|(nominal|perhitungan|total|jumlah) (billing|tagihan|pembayaran|tarif|retribusi|dkptka)|kode billing|ntpn|bukti bayar)/],
  ['R3', /(\btte\b|men-?tte|di-?tte|tanda tangan elektronik|ditandatangani|keaslian|\bqr\b|barcode|nomor (rptka|hpk|pengesahan|surat|sk|dokumen)|diterbitkan|menerbitkan|terbitkan|dokumen (resmi|terbit)|surat (terbit|resmi))/],
];
const R6_ACTION = /(\bajukan\b|mengajukan|\bkirim\b|mengirim|submit|\bsimpan\b|menyimpan|\bverifikasi\b|memverifikasi|\bsetujui\b|menyetujui|\bvalidasi\b|memvalidasi|terbitkan|mendaftar|registrasi|\bcabut\b|mencabut|perpanjang|perbaik|\blogin\b)/;
const R6_OUTCOME = /(berhasil|sukses|tersimpan|terkirim|terdaftar|status (menjadi|berubah)|berubah menjadi|→|menjadi\b|status \**"?(aktif|terbit|menunggu|perbaikan|perlu perbaikan|tervalidasi|terverifikasi|disetujui|lunas|diajukan|dikirim)|menunggu verifikasi|diteruskan)/;
const VIEW_ONLY = /(halaman (utama )?(tampil|terbuka)|struktur halaman|tampil lengkap)/;
// Judul yang bukan aksi inti walau memuat kata aksi/status (filter "Tervalidasi", simpan draft, batal, buka detail).
const R6_EXCLUDE = /(^daftar\b|hanya data|\bpilihan\b|\bfilter\b|\blihat\b|\bbuka\b|membuka|terbuka|\bdetail\b|daftar (opsi|lengkap)|muncul di daftar|\bbatal\b|tanpa menyimpan|\btampil|pencarian|\bcari\b|\bdraf|\btahap\b|\btetap\b|disable|enable|ikut berubah)/;
const P3_RULE = /(urutan|\burut\b|sorting|\bsort\b|pagination|paginasi|halaman berikut|per halaman|tooltip|placeholder|\blabel\b|\bjudul\b|\bikon\b|\bicon\b|\bwarna\b|responsif|responsive|breadcrumb|data kosong|tabel kosong|belum ada data|empty state|format tanggal|tampilan|layout|\bscroll\b|terpotong|truncat|huruf besar|emoji)/;

function prioritize(cells) {
  const [, scenario, tcName, desc, steps, expected, , , type] = cells;
  const title = tcName.toLowerCase();
  const focus = `${tcName} ${desc}`.toLowerCase(); // apa yang diverifikasi TC
  const exp = expected.toLowerCase();
  // 1. Akses, integritas, keamanan input — selalu P1
  for (const [code, re] of P1_GUARD_RULES) if (re.test(focus)) return ['P1', code];
  for (const [code, re] of [STATUS_CODE_RULE, CONFLICT_CODE_RULE]) if (re.test(exp)) return ['P1', code];
  // 2. Kosmetik — P3 walau modulnya uang/legal (sort di daftar billing tetap kosmetik)
  if (P3_RULE.test(title)) return ['P3', 'kosmetik'];
  // 3. Uang & dokumen legal — hanya bila judul TC memverifikasi nilai/aksinya
  for (const [code, re] of P1_VALUE_RULES) if (re.test(title)) return ['P1', code];
  // 4. Jalur utama — Positive yang menyelesaikan aksi inti sampai status berubah / tersimpan
  if (/positive/i.test(type) && R6_ACTION.test(title) && !R6_EXCLUDE.test(title) && R6_OUTCOME.test(`${title} ${exp}`) && !VIEW_ONLY.test(focus)) return ['P1', 'R6'];
  return ['P2', '-'];
}

// Pemetaan balik dari tabel "Dicakup oleh" di atas ## Test Cases.
function reverseRefs(lines, tcStart) {
  const map = {};
  for (let i = 0; i < tcStart; i++) {
    if (!lines[i].startsWith('|')) continue;
    const head = splitCells(lines[i]);
    if (!/dicakup oleh/i.test(head[head.length - 1] || '') || !SEP_RE.test(lines[i + 1] || '')) continue;
    const isFlow = /^#$/.test(head[0]);
    for (let j = i + 2; j < tcStart && lines[j].startsWith('|'); j++) {
      const cells = splitCells(lines[j]);
      let key = (cells[0] || '').replace(/[*`]/g, '').trim();
      if (!key) continue;
      if (isFlow || /^\d+[a-z]?$/.test(key)) key = `Flow ${key}`;
      if (key.length > 25) continue;
      for (const tc of (cells[cells.length - 1] || '').match(/TC\d+-[PNE]/g) || []) (map[tc] ||= []).push(key);
    }
  }
  return map;
}

function buildRef(cells, rev) {
  const ids = [...(rev[cells[0]] || [])];
  const text = [cells[1], cells[2], cells[3], cells[4], cells[5]].join(' ');
  for (const m of text.matchAll(REF_ID_RE)) ids.push(m[1]);
  const uniq = [...new Set(ids)];
  if (uniq.length === 0) return '-';
  return uniq.length > MAX_REF ? `${uniq.slice(0, MAX_REF).join(', ')} (+${uniq.length - MAX_REF})` : uniq.join(', ');
}

function migrate(file) {
  const bak = path.join(path.dirname(file), 'test-report.pre-priority-ref.md.bak');
  if (REDO && !fs.existsSync(bak)) return { file, skipped: '--redo tanpa backup .bak' };
  // --redo: sumber = backup 10 kolom. Hanya aman bila test-report belum diedit manual sejak migrasi.
  const raw = fs.readFileSync(REDO ? bak : file, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);
  const tcStart = lines.findIndex((l) => l === '## Test Cases');
  if (tcStart === -1) return { file, skipped: 'tanpa ## Test Cases' };
  let tcEnd = lines.findIndex((l, i) => i > tcStart && /^## /.test(l));
  if (tcEnd === -1) tcEnd = lines.length;

  const firstHeader = lines.slice(tcStart, tcEnd).find((l) => HEADER_RE.test(l));
  if (firstHeader && splitCells(firstHeader).length === 12) return { file, skipped: 'sudah 12 kolom' };

  const rev = reverseRefs(lines, tcStart);
  const stat = { P1: [], P2: [], P3: [], rules: {}, noRef: 0, bad: [] };
  for (let i = tcStart + 1; i < tcEnd; i++) {
    const line = lines[i];
    if (HEADER_RE.test(line)) {
      lines[i] = `${line.replace(/\s*$/, '')} Priority | Ref |`;
      if (SEP_RE.test(lines[i + 1] || '')) lines[i + 1] = `${lines[i + 1].replace(/\s*$/, '')}----------|-----|`;
    } else if (ROW_RE.test(line)) {
      const cells = splitCells(line);
      if (cells.length !== 10) { stat.bad.push(`${cells[0]} (${cells.length} sel)`); continue; }
      const [prio, rule] = prioritize(cells);
      const ref = buildRef(cells, rev);
      stat[prio].push(cells[0]);
      stat.rules[rule] = (stat.rules[rule] || 0) + 1;
      if (ref === '-') stat.noRef++;
      lines[i] = `${line.replace(/\s*$/, '')} ${prio} | ${ref} |`;
    }
  }
  if (stat.bad.length) return { file, skipped: `baris rusak: ${stat.bad.join(', ')}` };

  // Sub-field ringkasan di ## Test Coverage Analysis (sub-field boleh, aturan template #8).
  const cov = lines.findIndex((l) => l === '## Test Coverage Analysis');
  const summary = `**Prioritas**: P1 ${stat.P1.length} · P2 ${stat.P2.length} · P3 ${stat.P3.length} (rubrik risk-based-prioritization, migrasi otomatis 2026-10-21 — tinjau P1) — P1: ${stat.P1.join(', ') || '-'}`;
  if (cov !== -1) {
    const existing = lines.findIndex((l, i) => i > cov && i < cov + 4 && l.startsWith('**Prioritas**:'));
    if (existing !== -1) lines[existing] = summary;
    else lines.splice(cov + 1, 0, '', summary);
  }

  if (!DRY) {
    if (!fs.existsSync(bak)) fs.writeFileSync(bak, raw);
    fs.writeFileSync(file, lines.join(eol));
  }
  return { file, stat };
}

module.exports = { prioritize, buildRef, splitCells, P1_GUARD_RULES, P1_VALUE_RULES };
if (require.main !== module) return;

const files = targets.length
  ? targets.map((t) => path.resolve(t))
  : fs.readdirSync(path.join(ROOT, 'results/tests'))
      .map((d) => path.join(ROOT, 'results/tests', d, 'test-report.md'))
      .filter((f) => fs.existsSync(f));

const total = { P1: 0, P2: 0, P3: 0, noRef: 0, rules: {} };
const heavy = [];
for (const f of files) {
  const r = migrate(f);
  const rel = path.relative(ROOT, r.file);
  if (r.skipped) { console.log(`- ${rel}: dilewati (${r.skipped})`); continue; }
  const n = r.stat.P1.length + r.stat.P2.length + r.stat.P3.length;
  for (const p of ['P1', 'P2', 'P3']) total[p] += r.stat[p].length;
  total.noRef += r.stat.noRef;
  for (const [k, v] of Object.entries(r.stat.rules)) total.rules[k] = (total.rules[k] || 0) + v;
  if (r.stat.P1.length / n > 0.35) heavy.push(`${path.basename(path.dirname(r.file)).slice(0, 4)} ${Math.round((r.stat.P1.length / n) * 100)}%`);
}
const all = total.P1 + total.P2 + total.P3;
const pct = (x) => `${Math.round((x / all) * 100)}%`;
console.log(`${DRY ? '[dry-run] ' : ''}${files.length} file · ${all} TC · P1 ${total.P1} (${pct(total.P1)}) · P2 ${total.P2} (${pct(total.P2)}) · P3 ${total.P3} (${pct(total.P3)}) · Ref "-" ${total.noRef} (${pct(total.noRef)})`);
console.log('Aturan:', JSON.stringify(total.rules));
console.log(`File P1 > 35% (${heavy.length}):`, heavy.join(', ') || '-');
