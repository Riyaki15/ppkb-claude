#!/usr/bin/env node
// Pasang / cek / ambil overlay kit QA (lihat kit-overlay/README.md).
//
//   node kit-overlay/install.js [--target <root-project>] [--groups core,sentric,reporting] [--dry-run]
//        pasang overlay: file .claude/ ditimpa (yang lama dibackup ke .claude/.overlay-backup/<waktu>/),
//        file project disalin HANYA bila belum ada, settings.json ditambal (hook Node, daftar command).
//   node kit-overlay/install.js --check [--target <root>] [--groups …]
//        laporkan drift: file .claude yang hilang / berbeda dari overlay, settings yang belum ditambal. Exit 1 bila ada.
//   node kit-overlay/install.js --capture [--groups …] [--dry-run]
//        ambil versi terbaru dari .claude/ & root project ASAL (repo tempat overlay ini berada) ke dalam overlay.
//        Jalankan setelah mengedit command/skill/script, lalu commit kit-overlay/.
//
// --groups default = manifest.default_groups. Grup: core, sentric, reporting, sumber (atau "all").
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const OVERLAY = __dirname;
const SOURCE_ROOT = path.resolve(OVERLAY, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(OVERLAY, 'manifest.json'), 'utf8'));
const patch = JSON.parse(fs.readFileSync(path.join(OVERLAY, manifest.settings_patch), 'utf8'));

const argv = process.argv.slice(2);
const opt = (f) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : null);
const DRY = argv.includes('--dry-run');
const MODE = argv.includes('--capture') ? 'capture' : argv.includes('--check') ? 'check' : 'install';
const TARGET = path.resolve(opt('--target') || process.cwd());
const groupArg = opt('--groups');
const GROUPS = !groupArg ? manifest.default_groups : groupArg === 'all' ? Object.keys(manifest.groups) : groupArg.split(',').map((g) => g.trim());
for (const g of GROUPS) if (!manifest.groups[g]) fail(`Grup tidak dikenal: ${g} (pilihan: ${Object.keys(manifest.groups).join(', ')}, all)`);

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(2);
}
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const same = (a, b) => fs.existsSync(a) && fs.existsSync(b) && sha(a) === sha(b);
const rel = (p) => path.relative(process.cwd(), p) || '.';

/** Uraikan entri manifest (file atau folder "x/") menjadi daftar file relatif. */
function expandClaude(entry, base) {
  const abs = path.join(base, entry);
  if (!entry.endsWith('/')) return [entry];
  if (!fs.existsSync(abs)) return [];
  const out = [];
  const walk = (dir) => {
    for (const n of fs.readdirSync(dir)) {
      const p = path.join(dir, n);
      if (fs.statSync(p).isDirectory()) walk(p);
      else out.push(path.relative(base, p).split(path.sep).join('/'));
    }
  };
  walk(abs);
  return out.sort();
}

function copy(src, dst) {
  if (DRY) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

const selected = GROUPS.map((g) => [g, manifest.groups[g]]);
const report = { ditimpa: [], baru: [], sama: [], projectBaru: [], projectAda: [], hilangDiOverlay: [], drift: [] };

// ======================= CAPTURE =======================
if (MODE === 'capture') {
  const srcClaude = path.join(SOURCE_ROOT, '.claude');
  let changed = 0;
  for (const [, g] of selected) {
    for (const entry of g.claude) {
      const files = expandClaude(entry, srcClaude);
      if (!files.length) report.hilangDiOverlay.push(`.claude/${entry}`);
      // Folder skill: file yang sudah tidak ada di sumber ikut dihapus dari overlay
      if (entry.endsWith('/')) {
        for (const old of expandClaude(entry, path.join(OVERLAY, 'claude'))) {
          if (!files.includes(old)) {
            console.log(`  - claude/${old} (sudah tidak ada di .claude)`);
            if (!DRY) fs.unlinkSync(path.join(OVERLAY, 'claude', old));
            changed++;
          }
        }
      }
      for (const f of files) {
        const src = path.join(srcClaude, f);
        const dst = path.join(OVERLAY, 'claude', f);
        if (same(src, dst)) continue;
        console.log(`  ${fs.existsSync(dst) ? '~' : '+'} claude/${f}`);
        copy(src, dst);
        changed++;
      }
    }
    for (const p of g.project) {
      const src = path.join(SOURCE_ROOT, p.path);
      const dst = path.join(OVERLAY, 'project', p.from || p.path);
      if (p.from) {
        // Template (config/narasi contoh) dirawat langsung di overlay — tidak diambil dari nilai project asal.
        if (!fs.existsSync(dst)) report.hilangDiOverlay.push(`project/${p.from} (template — buat manual)`);
        continue;
      }
      if (!fs.existsSync(src)) {
        report.hilangDiOverlay.push(p.path);
        continue;
      }
      if (same(src, dst)) continue;
      console.log(`  ${fs.existsSync(dst) ? '~' : '+'} project/${p.path}`);
      copy(src, dst);
      changed++;
    }
  }
  for (const h of report.hilangDiOverlay) console.log(`  ⚠️ tidak ditemukan: ${h}`);
  console.log(`${DRY ? '[dry-run] ' : ''}capture: ${changed} file berubah (grup: ${GROUPS.join(', ')})`);
  process.exit(0);
}

// ======================= INSTALL / CHECK =======================
const tClaude = path.join(TARGET, '.claude');
if (!fs.existsSync(tClaude)) fail(`${rel(tClaude)} tidak ada — pasang kit dasar dulu (/imp.install atau installer kit), baru overlay.`);
const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
const backupDir = path.join(tClaude, '.overlay-backup', stamp);

for (const [, g] of selected) {
  for (const entry of g.claude) {
    for (const f of expandClaude(entry, path.join(OVERLAY, 'claude'))) {
      const src = path.join(OVERLAY, 'claude', f);
      const dst = path.join(tClaude, f);
      if (same(src, dst)) {
        report.sama.push(f);
        continue;
      }
      const existed = fs.existsSync(dst);
      if (MODE === 'check') {
        report.drift.push(`${existed ? 'berbeda' : 'hilang '} .claude/${f}`);
        continue;
      }
      if (existed) {
        copy(dst, path.join(backupDir, f));
        report.ditimpa.push(f);
      } else report.baru.push(f);
      copy(src, dst);
    }
  }
  for (const p of g.project) {
    const src = path.join(OVERLAY, 'project', p.from || p.path);
    const dst = path.join(TARGET, p.path);
    if (fs.existsSync(dst)) {
      report.projectAda.push(p.path);
      continue;
    }
    if (MODE === 'check') {
      report.drift.push(`hilang  ${p.path}${p.keterangan ? ` — ${p.keterangan}` : ''}`);
      continue;
    }
    if (!fs.existsSync(src)) {
      report.hilangDiOverlay.push(p.from || p.path);
      continue;
    }
    copy(src, dst);
    report.projectBaru.push(p.path + (p.keterangan ? ` — ${p.keterangan}` : ''));
  }
}

// ---------- settings.json ----------
const settingsFile = path.join(tClaude, 'settings.json');
const settings = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : {};
const settingsNotes = [];
const legacy = new RegExp(patch.legacy_pattern);
settings.hooks = settings.hooks || {};
for (const h of patch.hooks) {
  const list = (settings.hooks[h.event] = settings.hooks[h.event] || []);
  let slot = list.find((e) => e.matcher === h.matcher);
  if (!slot) {
    slot = { matcher: h.matcher, hooks: [] };
    list.push(slot);
  }
  const before = slot.hooks.length;
  const legacyCount = slot.hooks.filter((x) => legacy.test(x.command || '')).length;
  slot.hooks = slot.hooks.filter((x) => !legacy.test(x.command || ''));
  if (!slot.hooks.some((x) => x.command === h.command)) {
    slot.hooks.push({ type: 'command', command: h.command, timeout: h.timeout });
    settingsNotes.push(`hook ${h.event} ${h.matcher}: + hook-guard${legacyCount ? ` (buang ${legacyCount} perintah python3 lama)` : ''}`);
  } else if (legacyCount) settingsNotes.push(`hook ${h.event} ${h.matcher}: buang ${legacyCount} perintah python3 lama`);
  void before;
}
const installedCmd = (c) => fs.existsSync(path.join(tClaude, 'commands', `${c.slice(1)}.md`)) || (DRY && selected.some(([, g]) => g.claude.includes(`commands/${c.slice(1)}.md`)));
for (const entry of settings.hooks.SessionStart || []) {
  for (const x of entry.hooks || []) {
    if (!/Commands:/.test(x.command || '')) continue;
    const missing = patch.session_commands.filter((c) => installedCmd(c) && !new RegExp(`${c.replace('.', '\\.')}(\\s|'|$)`).test(x.command));
    if (!missing.length) continue;
    // Sisipkan setelah /imp.perf bila ada, kalau tidak di akhir daftar (sebelum kutip penutup).
    x.command = /\/imp\.perf /.test(x.command)
      ? x.command.replace('/imp.perf ', `/imp.perf ${missing.join(' ')} `)
      : x.command.replace(/'(\s*)$/, ` ${missing.join(' ')}'$1`);
    settingsNotes.push(`SessionStart: + ${missing.join(' ')}`);
  }
}
const newSettings = JSON.stringify(settings, null, 2) + '\n';
const oldSettings = fs.existsSync(settingsFile) ? fs.readFileSync(settingsFile, 'utf8') : '';
const settingsChanged = settingsNotes.length > 0;
if (MODE === 'check') {
  for (const n of settingsNotes) report.drift.push(`settings  ${n}`);
} else if (settingsChanged && !DRY) {
  if (oldSettings) copy(settingsFile, path.join(backupDir, 'settings.json'));
  fs.writeFileSync(settingsFile, newSettings);
}

// ---------- catatan instalasi ----------
if (MODE === 'install' && !DRY) {
  fs.writeFileSync(
    path.join(tClaude, '.overlay-installed.json'),
    JSON.stringify({ versi: manifest.versi, dipasang: new Date().toISOString(), dari: path.relative(TARGET, OVERLAY) || OVERLAY, grup: GROUPS }, null, 2) + '\n',
  );
}

// ---------- laporan ----------
const head = `${DRY ? '[dry-run] ' : ''}${MODE === 'check' ? 'CHECK' : 'INSTALL'} overlay ${manifest.versi} → ${rel(TARGET)} · grup: ${GROUPS.join(', ')}`;
console.log(head);
if (MODE === 'check') {
  console.log(`  sesuai overlay: ${report.sama.length} file .claude · file project ada: ${report.projectAda.length}`);
  for (const d of report.drift) console.log(`  ✗ ${d}`);
  console.log(report.drift.length ? `  ${report.drift.length} drift — jalankan: node ${path.relative(TARGET, path.join(OVERLAY, 'install.js'))}${opt('--target') ? ` --target ${opt('--target')}` : ''}` : '  ✓ tidak ada drift');
  process.exit(report.drift.length ? 1 : 0);
}
console.log(`  .claude: ${report.baru.length} baru · ${report.ditimpa.length} ditimpa · ${report.sama.length} sudah sama`);
for (const f of report.baru) console.log(`    + ${f}`);
for (const f of report.ditimpa) console.log(`    ~ ${f}`);
if (report.ditimpa.length || settingsChanged) console.log(`  backup: ${rel(backupDir)}`);
console.log(`  project: ${report.projectBaru.length} disalin · ${report.projectAda.length} sudah ada (tidak ditimpa)`);
for (const f of report.projectBaru) console.log(`    + ${f}`);
for (const n of settingsNotes) console.log(`  settings: ${n}`);
for (const h of report.hilangDiOverlay) console.log(`  ⚠️ tidak ada di overlay: ${h}`);
// Satu baris per paket (keterangan dalam kurung dari grup pertama yang menyebutnya)
const npmByName = new Map();
for (const n of selected.flatMap(([, g]) => g.npm)) if (!npmByName.has(n.split(' ')[0])) npmByName.set(n.split(' ')[0], n);
const npm = [...npmByName.values()];
if (npm.length) console.log(`  npm yang dibutuhkan grup terpilih: ${npm.join(', ')}`);
console.log('  langkah berikut: isi qa-kit.config.json → node scripts/lib/kit-config.js --check; buka /hooks atau restart Claude Code agar hook baru aktif.');
