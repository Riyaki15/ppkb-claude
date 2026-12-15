#!/usr/bin/env node
// Loader qa-kit.config.json — satu-satunya sumber nilai khusus project untuk script & command kit QA.
//
// Dipakai dari script:   const cfg = require('../lib/kit-config'); cfg.get('app.nama_pendek')
// Dipakai dari command:  node scripts/lib/kit-config.js --check
//                        node scripts/lib/kit-config.js --get <path.titik> [--json]
//                        node scripts/lib/kit-config.js --doc <peran>          path dokumen acuan
//                        node scripts/lib/kit-config.js --docs                 tabel dokumen acuan (markdown)
//                        node scripts/lib/kit-config.js --repo-url             URL web repo
//                        node scripts/lib/kit-config.js --blob <sha> <path>    URL file di repo, terkunci ke commit
//
// File config tidak ada → nilai default generik (script tetap jalan, label tanpa nama aplikasi).
// URL aplikasi & tester sengaja TIDAK di sini: tetap di .ai-driven-development/qa.md (diisi /imp.setup).
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const FILE = path.join(ROOT, 'qa-kit.config.json');
const PERAN = ['prototipe', 'alur', 'probis', 'dokumen_upload', 'data_uji'];

const DEFAULTS = {
  versi: 1,
  app: { nama: 'Aplikasi', nama_pendek: 'Aplikasi', instansi: '', label_environment: 'staging' },
  repo: { web_url: '' },
  devlog: '',
  sentric: null,
  dokumen_acuan: [],
};

function load() {
  if (!fs.existsSync(FILE)) return { ...DEFAULTS, _file: null };
  const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  return {
    ...DEFAULTS,
    ...raw,
    app: { ...DEFAULTS.app, ...(raw.app || {}) },
    repo: { ...DEFAULTS.repo, ...(raw.repo || {}) },
    _file: FILE,
  };
}

const config = load();

/** Ambil nilai lewat path bertitik, mis. get('sentric.project_id'). */
function get(key, fallback = undefined) {
  const v = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), config);
  return v === undefined || v === '' ? fallback : v;
}

/** Path absolut file devlog (null bila belum diset). */
function devlogPath() {
  return config.devlog ? path.join(ROOT, config.devlog) : null;
}

/** Entri dokumen acuan berdasarkan peran (prototipe|alur|probis|dokumen_upload|data_uji). */
function doc(peran) {
  return (config.dokumen_acuan || []).find((d) => d.peran === peran) || null;
}

/** URL web repo: config.repo.web_url, atau diturunkan dari git remote origin. */
function repoWebUrl() {
  if (config.repo.web_url) return config.repo.web_url.replace(/\/+$/, '');
  let remote = '';
  try {
    remote = execSync('git config --get remote.origin.url', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return null;
  }
  const ssh = remote.match(/^[\w.-]+@([^:]+):(.+?)(\.git)?$/); // git@host:group/repo.git
  if (ssh) return `https://${ssh[1]}/${ssh[2]}`;
  const https = remote.match(/^https?:\/\/(?:[^@/]+@)?(.+?)(\.git)?$/); // https://[user@]host/group/repo.git
  return https ? `https://${https[1]}` : null;
}

/** URL file di repo terkunci ke commit (GitLab/GitHub). */
function blobUrl(sha, file) {
  const base = repoWebUrl();
  if (!base || !sha) return null;
  const rel = file.replace(/\\/g, '/').replace(/^\.?\//, '');
  return /github\.com/.test(base) ? `${base}/blob/${sha}/${rel}` : `${base}/-/blob/${sha}/${rel}`;
}

/** Validasi: { errors, warnings }. Error = config tidak bisa dipakai; warning = perlu dicek. */
function validate() {
  const errors = [];
  const warnings = [];
  if (!config._file) warnings.push('qa-kit.config.json tidak ada — memakai default generik');
  if (config.versi !== 1) errors.push(`versi ${config.versi} tidak dikenal (loader mendukung 1)`);
  if (!config.app.nama || config.app.nama === DEFAULTS.app.nama) warnings.push('app.nama belum diisi');
  // Placeholder "<…>" dari qa-kit.config.example.json yang belum diganti. Teks di dalam `backtick` diabaikan:
  // petunjuk seperti `<NNNN>` atau `…/<alur>/` memang bagian isi, bukan placeholder.
  const placeholders = [];
  const scan = (v, p) => {
    if (typeof v === 'string' && /<[^>]+>/.test(v.replace(/`[^`]*`/g, '')) && !p.endsWith('$comment')) placeholders.push(p);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!k.startsWith('_')) scan(x, p ? `${p}.${k}` : k);
  };
  scan({ app: config.app, devlog: config.devlog, sentric: config.sentric, dokumen_acuan: config.dokumen_acuan }, '');
  for (const p of placeholders) warnings.push(`${p} masih placeholder <…> dari contoh`);
  if (!config.devlog) warnings.push('devlog belum diisi — dashboard/slide tidak bisa membaca bug & riwayat run');
  else if (!fs.existsSync(devlogPath())) warnings.push(`devlog ${config.devlog} tidak ditemukan`);
  const s = config.sentric;
  if (s) {
    if (s.project_id && !/^[0-9a-f-]{36}$/i.test(s.project_id)) errors.push('sentric.project_id bukan UUID');
    if (s.uiux_project_id && !/^[0-9a-f-]{36}$/i.test(s.uiux_project_id)) errors.push('sentric.uiux_project_id bukan UUID');
    if (!s.host) warnings.push('sentric.host kosong — link tiket di MILESTONE-INDEX tidak bisa dibuat');
    if (!s.project_id) warnings.push('sentric.project_id kosong — isi dari MCP list_projects, atau hapus objek "sentric" bila tidak memakai Sentric');
    for (const k of ['host', 'uiux_url']) if (s[k] && !/^https?:\/\//.test(s[k])) errors.push(`sentric.${k} harus diawali http(s)://`);
  }
  const seenNo = new Set();
  const seenPeran = new Set();
  for (const d of config.dokumen_acuan || []) {
    if (!d.no || !d.path) errors.push(`dokumen_acuan: entri tanpa no/path (${JSON.stringify(d).slice(0, 60)})`);
    if (d.peran && !PERAN.includes(d.peran)) warnings.push(`dokumen_acuan ${d.no}: peran "${d.peran}" bukan salah satu ${PERAN.join('/')}`);
    if (seenNo.has(d.no)) errors.push(`dokumen_acuan: no "${d.no}" ganda`);
    if (d.peran && seenPeran.has(d.peran)) errors.push(`dokumen_acuan: peran "${d.peran}" ganda`);
    seenNo.add(d.no);
    if (d.peran) seenPeran.add(d.peran);
    if (d.path && !fs.existsSync(path.join(ROOT, d.path))) warnings.push(`dokumen_acuan ${d.no}: ${d.path} tidak ditemukan`);
  }
  if (!repoWebUrl()) warnings.push('URL repo tidak bisa ditentukan (repo.web_url kosong & tidak ada git remote origin)');
  return { errors, warnings };
}

/** Tabel dokumen acuan dalam format yang sama dengan /imp.plan Langkah 2c. */
function docsTable() {
  const rows = (config.dokumen_acuan || []).map(
    (d) => `| ${d.no} | \`${d.path}\`${d.besar ? ' (**besar — jangan baca utuh**; Grep ID/kata kunci modul lalu Read section terkait)' : ''} | ${d.cari || ''} | ${d.dipakai_untuk || ''} |`,
  );
  return ['| No. | Dokumen | Cari (per modul yang di-plan) | Dipakai untuk |', '|---|---|---|---|', ...rows].join('\n');
}

module.exports = { ROOT, FILE, config, get, devlogPath, doc, repoWebUrl, blobUrl, validate, docsTable };

if (require.main === module) {
  const argv = process.argv.slice(2);
  const arg = (f) => argv[argv.indexOf(f) + 1];
  const out = (v) => console.log(typeof v === 'object' && v !== null ? JSON.stringify(v, null, 2) : v ?? '');
  if (argv.includes('--get')) {
    const v = get(arg('--get'));
    if (v === undefined) process.exit(3);
    out(v);
  } else if (argv.includes('--doc')) {
    const d = doc(arg('--doc'));
    if (!d) process.exit(3);
    console.log(d.path);
  } else if (argv.includes('--docs')) {
    if (!(config.dokumen_acuan || []).length) process.exit(3);
    console.log(docsTable());
  } else if (argv.includes('--repo-url')) {
    const u = repoWebUrl();
    if (!u) process.exit(3);
    console.log(u);
  } else if (argv.includes('--blob')) {
    const i = argv.indexOf('--blob');
    const u = blobUrl(argv[i + 1], argv[i + 2] || '');
    if (!u) process.exit(3);
    console.log(u);
  } else {
    const { errors, warnings } = validate();
    console.log(`qa-kit.config.json: ${config._file ? 'ada' : 'TIDAK ADA'} · app: ${config.app.nama} · sentric: ${config.sentric ? config.sentric.project_nama || 'ya' : 'tidak dipakai'} · dokumen acuan: ${(config.dokumen_acuan || []).length} · repo: ${repoWebUrl() || '?'}`);
    for (const e of errors) console.log(`  ✗ ${e}`);
    for (const w of warnings) console.log(`  ⚠️ ${w}`);
    if (!errors.length && !warnings.length) console.log('  ✓ valid');
    process.exit(errors.length ? 1 : 0);
  }
}
