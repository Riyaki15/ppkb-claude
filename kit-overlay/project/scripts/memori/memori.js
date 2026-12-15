#!/usr/bin/env node
// Read-only helper for Claude Code's per-project auto-memory (used by /imp.memori). Never writes.
//
//   node scripts/memori/memori.js dir                 memory folder path (+ whether it exists)
//   node scripts/memori/memori.js list [--type <t>]   name · type · modified · description
//   node scripts/memori/memori.js cari <kata…>        match in name/description/body (case-insensitive)
//   node scripts/memori/memori.js lint                structural problems + stale-reference hints, JSON summary last
//
// Folder: $QA_MEMORY_DIR, else ~/.claude/projects/<project path with every non-alphanumeric char → '-'>/memory
// (the slug Claude Code uses, e.g. d:\QA_AI\X_Y → d--QA-AI-X-Y).
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const TYPES = ['user', 'feedback', 'project', 'reference'];
const INDEX = 'MEMORY.md';
const INDEX_MAX_LINES = 200; // the index is loaded into every session; keep it short
const STALE_DAYS = 30;

function memoryDir() {
  if (process.env.QA_MEMORY_DIR) return path.resolve(process.env.QA_MEMORY_DIR);
  const slug = ROOT.replace(/[^A-Za-z0-9]/g, '-');
  const base = path.join(os.homedir(), '.claude', 'projects');
  const exact = path.join(base, slug, 'memory');
  if (fs.existsSync(exact)) return exact;
  // Drive-letter case can differ between how the session was started and this script's cwd.
  if (fs.existsSync(base)) {
    const hit = fs.readdirSync(base).find((d) => d.toLowerCase() === slug.toLowerCase());
    if (hit) return path.join(base, hit, 'memory');
  }
  return exact;
}

// Minimal frontmatter parser: top-level "key: value" plus one nested level (metadata:).
function parse(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { fm: null, body: raw };
  const fm = {};
  let parent = null;
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\s*)([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const [, ind, k, v] = kv;
    if (!ind) {
      parent = v === '' ? k : null;
      fm[k] = v === '' ? {} : v.replace(/^["']|["']$/g, '');
    } else if (parent) fm[parent][k] = v.replace(/^["']|["']$/g, '');
  }
  return { fm, body: m[2] };
}

function load(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== INDEX)
    .sort()
    .map((f) => {
      const p = path.join(dir, f);
      const { fm, body } = parse(p);
      const meta = (fm && typeof fm.metadata === 'object' && fm.metadata) || {};
      return {
        file: f,
        name: fm && fm.name,
        description: fm && fm.description,
        type: meta.type || (fm && fm.type),
        modified: (meta.modified || fs.statSync(p).mtime.toISOString()).slice(0, 10),
        hasFm: !!fm,
        body,
      };
    });
}

function need(dir) {
  if (!fs.existsSync(dir)) {
    console.error(`✖ folder memori tidak ada: ${dir} (set QA_MEMORY_DIR bila lokasinya lain)`);
    process.exit(1);
  }
}

function cmdList(dir, type) {
  need(dir);
  const rows = load(dir).filter((r) => !type || r.type === type);
  for (const r of rows) console.log(`${r.modified}  ${(r.type || '?').padEnd(9)} ${r.name || r.file} — ${r.description || '(tanpa description)'}`);
  console.log(JSON.stringify({ dir, total: rows.length }));
}

function cmdCari(dir, words) {
  need(dir);
  if (!words.length) {
    console.error('✖ cari butuh kata kunci');
    process.exit(1);
  }
  const ws = words.map((w) => w.toLowerCase());
  const hits = load(dir).filter((r) => {
    const hay = `${r.name} ${r.description} ${r.body}`.toLowerCase();
    return ws.every((w) => hay.includes(w));
  });
  for (const r of hits) {
    const line = r.body.split('\n').find((l) => ws.some((w) => l.toLowerCase().includes(w))) || '';
    console.log(`${r.file}  [${r.type || '?'}] ${r.description || ''}\n    ${line.trim().slice(0, 200)}`);
  }
  console.log(JSON.stringify({ kata: words, cocok: hits.length }));
}

function cmdLint(dir) {
  need(dir);
  const rows = load(dir);
  const issues = [];
  const add = (level, file, msg) => issues.push({ level, file, msg });
  const names = new Map();

  for (const r of rows) {
    if (!r.hasFm) {
      add('error', r.file, 'tanpa frontmatter (--- name/description/metadata.type ---)');
      continue;
    }
    if (!r.name) add('error', r.file, 'frontmatter tanpa name');
    else if (r.name !== r.file.replace(/\.md$/, '')) add('warn', r.file, `name "${r.name}" ≠ nama berkas`);
    if (!r.description) add('error', r.file, 'frontmatter tanpa description');
    if (!TYPES.includes(r.type)) add('error', r.file, `type "${r.type || ''}" bukan ${TYPES.join('|')}`);
    if (r.name) names.set(r.name, (names.get(r.name) || 0) + 1);
    if ((r.type === 'feedback' || r.type === 'project') && !/\*\*Why:?\*\*/i.test(r.body)) add('info', r.file, `${r.type} tanpa baris **Why:**`);
    if (r.type === 'project' && (Date.now() - Date.parse(r.modified)) / 864e5 > STALE_DAYS) add('info', r.file, `project > ${STALE_DAYS} hari tidak diperbarui (${r.modified}) — masih berlaku?`);
    // Repo paths mentioned in backticks that no longer exist → likely stale memory.
    for (const m of r.body.matchAll(/`((?:tests|scripts|docs|results|kit-overlay|\.claude)\/[^`\s*<>{}]+)`/g)) {
      const p = m[1].replace(/[),.;:]+$/, '');
      if (/[[\]]/.test(p) || p.includes('NNNN')) continue;
      if (!fs.existsSync(path.join(ROOT, p))) add('info', r.file, `path tidak ada lagi di repo: ${p}`);
    }
    if (/(password|passwd|api[_-]?key|token|secret)\s*[:=]\s*\S{6,}/i.test(r.body)) add('error', r.file, 'tampak memuat rahasia (password/token/API key) — hapus nilainya');
  }
  for (const [n, c] of names) if (c > 1) add('error', '-', `name "${n}" dipakai ${c} berkas`);

  const idxPath = path.join(dir, INDEX);
  if (!fs.existsSync(idxPath)) add('error', INDEX, 'indeks tidak ada');
  else {
    const idx = fs.readFileSync(idxPath, 'utf8').replace(/\r\n/g, '\n');
    const lines = idx.split('\n').filter((l) => l.trim());
    if (lines.length > INDEX_MAX_LINES) add('warn', INDEX, `${lines.length} baris (> ${INDEX_MAX_LINES}) — bagian akhir bisa terpotong saat dimuat`);
    const linked = new Set();
    for (const l of lines) {
      const m = l.match(/\]\(([^)]+\.md)\)/);
      if (!m) {
        if (l.startsWith('- ')) add('warn', INDEX, `baris tanpa tautan berkas: ${l.slice(0, 80)}`);
        continue;
      }
      linked.add(m[1]);
      if (!fs.existsSync(path.join(dir, m[1]))) add('error', INDEX, `menunjuk berkas yang tidak ada: ${m[1]}`);
      if (l.length > 220) add('info', INDEX, `baris panjang (${l.length} karakter): ${m[1]}`);
      if (/^---|^name:|metadata:/m.test(l)) add('error', INDEX, 'indeks memuat frontmatter/isi memori');
    }
    for (const r of rows) if (!linked.has(r.file)) add('warn', r.file, 'tidak tercantum di MEMORY.md');
  }

  // [[links]] to names that don't exist are allowed (they mark memories worth writing) — counted only.
  const known = new Set(rows.map((r) => r.name));
  const dangling = new Set();
  for (const r of rows) for (const m of r.body.matchAll(/\[\[([^\]]+)\]\]/g)) if (!known.has(m[1])) dangling.add(m[1]);

  const order = { error: 0, warn: 1, info: 2 };
  issues.sort((a, b) => order[a.level] - order[b.level] || a.file.localeCompare(b.file));
  for (const i of issues) console.log(`${i.level === 'error' ? '✖' : i.level === 'warn' ? '!' : '·'} ${i.file}: ${i.msg}`);
  const count = (lv) => issues.filter((i) => i.level === lv).length;
  console.log(
    JSON.stringify({ dir, memori: rows.length, error: count('error'), warn: count('warn'), info: count('info'), tautan_belum_ditulis: [...dangling].sort() }),
  );
}

const [sub, ...rest] = process.argv.slice(2);
const dir = memoryDir();
if (sub === 'dir') console.log(JSON.stringify({ dir, ada: fs.existsSync(dir) }));
else if (sub === 'list') {
  const i = rest.indexOf('--type');
  cmdList(dir, i >= 0 ? rest[i + 1] : null);
} else if (sub === 'cari') cmdCari(dir, rest);
else if (sub === 'lint') cmdLint(dir);
else {
  console.error('subperintah: dir | list [--type t] | cari <kata…> | lint');
  process.exit(1);
}
