#!/usr/bin/env node
// Guard + preparation for Strix (usestrix/strix) AI pentest runs — used by /imp.strix.
//
//   node scripts/strix/strix-scan.js check
//       Tooling readiness: strix CLI, Docker, LLM env vars (values never printed).
//   node scripts/strix/strix-scan.js prepare --name <slug> --target <url> [--target <url>]
//        --izin "<written permission reference>" [--mode quick|standard|deep] [--focus "<text>"]
//        [--budget <usd>] [--turns <n>] [--auth]
//       Validates targets against qa-kit.config.json → strix (allow/block hosts, prod patterns),
//       writes results/securities/<slug>-strix/{scan.json,instruction.md} and prints the command.
//       --auth also writes .probe/strix/<slug>-instruction.md (gitignored) with a credential
//       placeholder the tester fills in themselves — credentials never go to tracked files.
//   node scripts/strix/strix-scan.js collect --name <slug> --run <strix_runs/<run>>
//       Inventories a finished run into results/securities/<slug>-strix/strix-files.json
//       (names/sizes only; raw run data stays in gitignored strix_runs/).
//
// Scope is enforced here (targets) and by instruction text (what the agent may touch). Strix's
// sandbox itself has no egress allowlist, so the instruction is the only guard once it runs.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const cfg = require('../lib/kit-config');

const ROOT = cfg.ROOT;
const STRIX = cfg.get('strix', null);
const MODES = ['quick', 'standard', 'deep'];

function die(msg, code = 1) {
  console.error(`✖ ${msg}`);
  process.exit(code);
}

function parseArgs(argv) {
  const out = { _: [], target: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) {
      out._.push(a);
      continue;
    }
    const key = a.slice(2);
    if (key === 'auth') {
      out.auth = true;
      continue;
    }
    const val = argv[i + 1];
    if (val === undefined || val.startsWith('--')) die(`--${key} butuh nilai`);
    i++;
    if (key === 'target') out.target.push(val);
    else out[key] = val;
  }
  return out;
}

// Host glob: "*.example.com" matches sub-domains (not the apex); otherwise exact match.
function hostMatches(host, pattern) {
  const p = pattern.toLowerCase();
  if (p.startsWith('*.')) return host.endsWith(p.slice(1));
  return host === p;
}

function requireConfig() {
  if (!STRIX) die('qa-kit.config.json belum punya key "strix" (allow_hosts, block_hosts, …) — lihat skill strix-pentest.');
  const allow = STRIX.allow_hosts || [];
  if (!allow.length) die('strix.allow_hosts kosong — isi host staging yang diizinkan tertulis.');
  return STRIX;
}

function checkTarget(raw, s) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return `bukan URL: ${raw} — /imp.strix hanya menerima URL staging (bukan folder lokal, repo, atau spec API)`;
  }
  const host = u.hostname.toLowerCase();
  if (u.protocol !== 'https:') return `${raw}: wajib https`;
  if (u.username || u.password) return `${raw}: kredensial di URL dilarang`;
  for (const b of s.block_hosts || []) if (hostMatches(host, b)) return `${host} diblokir (strix.block_hosts: ${b}) — sistem eksternal/produksi`;
  for (const p of s.prod_patterns || ['prod', 'production']) {
    if (host.split(/[.-]/).includes(p.toLowerCase())) return `${host} terlihat seperti produksi (pola "${p}") — diblokir`;
  }
  if (!(s.allow_hosts || []).some((a) => hostMatches(host, a))) {
    return `${host} tidak ada di strix.allow_hosts (${s.allow_hosts.join(', ')}) — tambah ke config hanya bila izin tertulis mencakupnya`;
  }
  return null;
}

function slugOk(name) {
  return /^[0-9a-z][0-9a-z-]{1,60}$/.test(name || '');
}

function has(cmd) {
  try {
    execSync(cmd, { stdio: 'ignore', timeout: 20000 });
    return true;
  } catch {
    return false;
  }
}

function cmdCheck() {
  const s = STRIX;
  const rows = [
    ['config strix', !!s, s ? `${(s.allow_hosts || []).length} host diizinkan` : 'key "strix" belum ada di qa-kit.config.json'],
    ['strix CLI', has('strix --version'), 'pasang: curl -sSL https://strix.ai/install | bash (WSL/Linux/macOS) atau pipx install strix-agent'],
    ['Docker daemon', has('docker info'), 'Docker Desktop harus berjalan (sandbox Strix = container)'],
    ['STRIX_LLM', !!process.env.STRIX_LLM, 'export STRIX_LLM="<provider>/<model>" di terminal tester'],
    ['LLM_API_KEY / LLM_API_BASE', !!(process.env.LLM_API_KEY || process.env.LLM_API_BASE), 'kunci API penyedia LLM (atau API base model lokal)'],
    ['STRIX_TELEMETRY=0', /^(0|false|no|off)$/i.test(process.env.STRIX_TELEMETRY || ''), 'disarankan mematikan telemetri (perintah dari "prepare" sudah menyetelnya)'],
  ];
  for (const [k, ok, hint] of rows) console.log(`${ok ? '✓' : '✗'} ${k}${ok ? '' : ` — ${hint}`}`);
  const blocking = rows.slice(0, 5).filter((r) => !r[1]).length;
  console.log(JSON.stringify({ siap: blocking === 0, kurang: blocking }));
}

function instructionText({ s, targets, mode, focus, izin, auth }) {
  const hosts = [...new Set(targets.map((t) => new URL(t).hostname))];
  const app = cfg.get('app.nama', 'aplikasi');
  const lines = [
    `# Instruksi pengujian Strix — ${app} (${cfg.get('app.label_environment', 'staging')})`,
    '',
    `Pengujian terotorisasi tertulis (rujukan izin: ${izin}). Mode: ${mode}.`,
    '',
    '## Cakupan (WAJIB)',
    `- HANYA host berikut yang boleh diakses: ${hosts.join(', ')}.`,
    '- Jangan mengikuti tautan, redirect, atau callback ke host lain. Bila aplikasi mengarahkan ke host di luar daftar, berhenti di situ dan catat sebagai observasi.',
    `- Host di luar cakupan (jangan disentuh sama sekali): ${(s.block_hosts || []).join(', ') || '-'}.`,
    '- Jangan melakukan enumerasi subdomain, port scan, atau pengujian infrastruktur di luar host di atas.',
    '',
    '## Larangan',
    '- Tanpa DoS/stress: jaga laju permintaan rendah (maks ±2 permintaan/detik), tanpa fuzzing bervolume besar.',
    '- Tanpa brute force / credential stuffing pada form login atau reset password (akun bisa terkunci; SSO adalah sistem produksi bersama).',
    '- Tanpa payload destruktif (DROP/DELETE/TRUNCATE, menghapus atau menonaktifkan data, mengubah konfigurasi global).',
    '- Jangan mengirim atau menyetujui pengajuan, pembayaran, tanda tangan elektronik (TTE), atau aksi permanen lain; cukup buktikan celah dengan permintaan baca atau respons validasi.',
    '- Jangan mengunggah web shell atau berkas berbahaya; uji unggahan hanya dengan berkas tidak berbahaya.',
    '- Jangan mengekstrak data pribadi melebihi satu contoh bukti; samarkan data sensitif di laporan.',
    ...(s.rules || []).map((r) => `- ${r}`),
    '',
    '## Fokus',
    focus ? `- ${focus}` : '- Kerentanan OWASP Top 10:2025 dan OWASP API Security Top 10 2023 (kontrol akses/IDOR antar peran, autentikasi & sesi, injeksi, misconfiguration, SSRF).',
    '',
    '## Pelaporan',
    '- Setiap temuan sertakan langkah reproduksi, permintaan/respons bukti (token & cookie disamarkan), dan perkiraan severity.',
    '- Tulis laporan dalam Bahasa Indonesia bila memungkinkan.',
  ];
  if (auth) {
    lines.push(
      '',
      '## Kredensial',
      '- Akun uji staging (diisi tester, JANGAN akun produksi/SSO):',
      '  - <role>: <email> / <password>   ← ganti baris ini, jangan commit berkas ini',
      '- Hanya login lewat form native aplikasi; jangan memakai tombol login SSO pihak ketiga.',
      '- Jangan mengganti password, email, atau status akun uji.',
    );
  }
  return lines.join('\n') + '\n';
}

function quoteSh(v) {
  return `'${String(v).replace(/'/g, `'\\''`)}'`;
}

function cmdPrepare(a) {
  const s = requireConfig();
  if (!slugOk(a.name)) die('--name wajib: slug huruf kecil/angka/tanda hubung, mis. 0010-verifikasi-rptka atau be-api');
  if (!a.target.length) die('minimal satu --target (URL staging)');
  if (!a.izin || a.izin.trim().length < 5) die('--izin wajib: rujukan izin tertulis (nomor surat / tautan email / tiket) — bukan sekadar "ya"');
  const mode = a.mode || s.mode_default || 'standard';
  if (!MODES.includes(mode)) die(`--mode harus ${MODES.join('|')}`);
  const budget = Number(a.budget || s.max_budget_usd || 10);
  if (!(budget > 0)) die('--budget harus > 0 (USD)');
  const turns = a.turns ? Number(a.turns) : s.max_turns || null;
  if (turns !== null && !(turns > 0)) die('--turns harus > 0');

  const errs = a.target.map((t) => checkTarget(t, s)).filter(Boolean);
  if (errs.length) die(`target ditolak:\n  - ${errs.join('\n  - ')}`);

  const dirRel = path.posix.join(s.output_dir || 'results/securities', `${a.name}-strix`);
  const dir = path.join(ROOT, dirRel);
  fs.mkdirSync(dir, { recursive: true });
  const text = instructionText({ s, targets: a.target, mode, focus: a.focus, izin: a.izin, auth: !!a.auth });
  fs.writeFileSync(path.join(dir, 'instruction.md'), instructionText({ s, targets: a.target, mode, focus: a.focus, izin: a.izin, auth: false }));

  let instrRel = path.posix.join(dirRel, 'instruction.md');
  if (a.auth) {
    const pdir = path.join(ROOT, '.probe', 'strix');
    fs.mkdirSync(pdir, { recursive: true });
    instrRel = `.probe/strix/${a.name}-instruction.md`;
    fs.writeFileSync(path.join(ROOT, instrRel), text);
  }

  const meta = {
    name: a.name,
    dibuat: new Date().toISOString(),
    targets: a.target,
    mode,
    max_budget_usd: budget,
    max_turns: turns,
    izin: a.izin,
    fokus: a.focus || null,
    auth: !!a.auth,
    instruction: instrRel,
    run_dir: null,
  };
  fs.writeFileSync(path.join(dir, 'scan.json'), JSON.stringify(meta, null, 2) + '\n');

  const tArgs = a.target.map((t) => `-t ${quoteSh(t)}`).join(' ');
  const extra = turns ? ` --max-turns ${turns}` : '';
  const bash = `STRIX_TELEMETRY=0 strix -n ${tArgs} --scan-mode ${mode} --instruction-file ${quoteSh(instrRel)} --max-budget ${budget}${extra}`;
  const ps = `$env:STRIX_TELEMETRY='0'; strix -n ${a.target.map((t) => `-t '${t}'`).join(' ')} --scan-mode ${mode} --instruction-file '${instrRel}' --max-budget ${budget}${extra}`;
  console.log(`✓ target lolos guard: ${a.target.join(', ')}`);
  console.log(`✓ ${dirRel}/scan.json + instruction.md${a.auth ? ` · instruksi berkredensial: ${instrRel} (gitignored — isi kredensial sendiri)` : ''}`);
  console.log('\nJalankan dari root project (bash/WSL):');
  console.log(`  ${bash}`);
  console.log('PowerShell:');
  console.log(`  ${ps}`);
  console.log(JSON.stringify({ ok: true, dir: dirRel, instruction: instrRel, mode, budget, bash }));
}

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out);
    else out.push({ file: path.relative(base, p).split(path.sep).join('/'), bytes: fs.statSync(p).size });
  }
  return out;
}

function cmdCollect(a) {
  const s = requireConfig();
  if (!slugOk(a.name)) die('--name wajib (slug yang dipakai saat prepare)');
  if (!a.run) die('--run wajib: folder run, mis. strix_runs/<nama-run>');
  const run = path.resolve(ROOT, a.run);
  if (!fs.existsSync(run) || !fs.statSync(run).isDirectory()) die(`folder run tidak ada: ${a.run}`);
  const dir = path.join(ROOT, s.output_dir || 'results/securities', `${a.name}-strix`);
  const metaFile = path.join(dir, 'scan.json');
  if (!fs.existsSync(metaFile)) die(`${path.relative(ROOT, metaFile)} tidak ada — jalankan prepare dulu`);
  const files = walk(run);
  const inv = { run: path.relative(ROOT, run).split(path.sep).join('/'), dikumpulkan: new Date().toISOString(), files };
  fs.writeFileSync(path.join(dir, 'strix-files.json'), JSON.stringify(inv, null, 2) + '\n');
  const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
  meta.run_dir = inv.run;
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n');
  const md = files.filter((f) => /\.(md|json|csv|sarif)$/i.test(f.file));
  console.log(`✓ ${files.length} berkas di ${inv.run}; kandidat laporan/temuan:`);
  for (const f of md) console.log(`  ${f.file} (${f.bytes} B)`);
  console.log(JSON.stringify({ ok: true, files: files.length, kandidat: md.length }));
}

const a = parseArgs(process.argv.slice(2));
const sub = a._[0];
if (sub === 'check') cmdCheck();
else if (sub === 'prepare') cmdPrepare(a);
else if (sub === 'collect') cmdCollect(a);
else die('subperintah: check | prepare | collect (lihat komentar di atas berkas)');
