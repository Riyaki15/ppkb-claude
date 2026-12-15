#!/usr/bin/env node
// Salin tiket Sentric UTUH dari halaman web (sesi login milik tester) ke docs/tiket/<KODE>.md.
// Pengganti copy-paste manual saat get_tiket_detail (MCP) memotong deskripsi ±2.000 karakter.
//
// HANYA MEMBACA halaman tiket yang memang bisa dibuka akun tester. Password tidak pernah disimpan:
// login dilakukan manual di jendela browser; sesi disimpan di profil lokal playwright/.auth/sentric-profile/
// (gitignored, berisi cookie aktif — jangan dibagikan).
//
// Usage (dari root repo):
//   node scripts/sentric/tiket-salin.js --login [--tunggu 10]    buka browser, login manual, simpan sesi
//   node scripts/sentric/tiket-salin.js --cek                    sesi masih berlaku? (exit 0 / 3)
//   node scripts/sentric/tiket-salin.js 00139G 0013BA …          salin tiket (lewati yang sudah punya salinan)
//   node scripts/sentric/tiket-cakupan.js --kode-saja | node scripts/sentric/tiket-salin.js --stdin
//   … --perbarui    timpa salinan yang sudah ada bila isinya berbeda (lama → <KODE>.md.bak)
//   … --dry-run     ambil & tampilkan ringkasan, tidak menulis file
//   … --perbarui --dry-run   CEK PERUBAHAN: salinan yang ada dibandingkan dengan web (teks, abaikan format) tanpa menulis
//   node scripts/sentric/tiket-salin.js --banding 00139G --mcp <file>   cek salinan vs deskripsi MCP (awalan; exit 0 cocok / 1 beda)
//   node scripts/sentric/tiket-salin.js --probe 00139G           (pengembangan) simpan HTML + peta struktur ke folder temp
//
// Exit: 0 sukses · 1 sebagian tiket gagal · 2 argumen salah · 3 sesi belum ada/habis (jalankan --login).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('@playwright/test');
const kitConfig = require('../lib/kit-config');

const ROOT = kitConfig.ROOT;
const HOST = kitConfig.get('sentric.host', 'https://sentric.impstudio.id').replace(/\/+$/, '');
const PROFILE = path.join(ROOT, 'playwright/.auth/sentric-profile');
const TIKET_DIR = path.join(ROOT, 'docs/tiket');
const argv = process.argv.slice(2);
const opt = (f) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : null);

const SKELETON = {
  feature: ['Role User', 'User Stories', 'Goal / Expected Result', 'URL', 'Fields', 'Flow', 'Constraint', 'To Do', 'Acceptance Criteria'],
  bug: ['Role User', 'Current Condition', 'Expected Result', 'Link Halaman', 'Step to Reproduce', 'Evidence', 'Environment'],
  change_req: ['User Story', 'Role User', 'Link Halaman', 'Current Condition', 'Evidence Current Condition', 'Goal / Expected Result', 'To Do'],
};
// Judul section yang dikenali walau ditulis sebagai paragraf tebal / h3–h4 (selain h2 yang selalu dianggap section)
const KNOWN_HEADINGS = [...new Set([...Object.values(SKELETON).flat(), 'User Stories', 'Acceptance Criteria', 'Related Tickets', 'Tabel & Kolom Terkait', 'Catatan', 'Alasan Story Point', 'Goal', 'Expected Result'])];

function testerName() {
  try {
    const qa = fs.readFileSync(path.join(ROOT, '.ai-driven-development/qa.md'), 'utf8');
    return (qa.match(/^tester_name:\s*"?([^"\n]+)"?/m) || [])[1] || 'tester';
  } catch {
    return 'tester';
  }
}

const isLoginUrl = (u) => /\/login(\?|$|\/)/.test(u);

// Cookie sesi Sentric (sessionid) TANPA tanggal kedaluwarsa → Chromium membuangnya saat browser ditutup.
// Karena itu cookie disimpan ke STATE setelah login/tiap run dan dipasang ulang saat browser dibuka.
const STATE = path.join(ROOT, 'playwright/.auth/sentric-state.json');

async function openContext(headless) {
  fs.mkdirSync(PROFILE, { recursive: true });
  const ctx = await chromium.launchPersistentContext(PROFILE, { headless, viewport: { width: 1280, height: 900 } });
  if (fs.existsSync(STATE)) {
    try {
      await ctx.addCookies(JSON.parse(fs.readFileSync(STATE, 'utf8')).cookies || []);
    } catch (e) {
      console.error(`(sesi tersimpan tidak terbaca: ${e.message})`);
    }
  }
  return ctx;
}

/** Simpan cookie Sentric (mungkin dirotasi server) — hanya dipanggil saat sesi terbukti berlaku. */
async function saveState(ctx) {
  const cookies = (await ctx.cookies(HOST)).filter((c) => HOST.includes(c.domain.replace(/^\./, '')));
  fs.writeFileSync(STATE, JSON.stringify({ disimpan: new Date().toISOString(), cookies }, null, 1), { mode: 0o600 });
}

/** Buka halaman tiket; null bila diarahkan ke login. */
async function gotoTicket(page, kode) {
  const res = await page.goto(`${HOST}/ticket/${kode}/`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  if (isLoginUrl(page.url())) return null;
  return res;
}

// ---------- --login ----------
async function login() {
  const menit = +(opt('--tunggu') || 10);
  const ctx = await openContext(false);
  const page = ctx.pages()[0] || (await ctx.newPage());
  await page.goto(`${HOST}/login?next=/`, { waitUntil: 'domcontentloaded' });
  console.log(`Jendela browser terbuka — silakan login ke Sentric (menunggu maks ${menit} menit).`);
  const deadline = Date.now() + menit * 60000;
  while (Date.now() < deadline) {
    await page.waitForTimeout(2000);
    if (page.isClosed()) break;
    if (!isLoginUrl(page.url())) {
      // Pastikan benar-benar login: halaman tiket tidak lagi diarahkan ke /login
      const ok = await gotoTicket(page, '00139G').catch(() => null);
      if (ok) {
        await saveState(ctx);
        console.log('✓ Login berhasil — sesi tersimpan di playwright/.auth/ (sentric-state.json, gitignored; jangan dibagikan)');
        await ctx.close();
        return 0;
      }
    }
  }
  await ctx.close().catch(() => {});
  console.error('✗ Login tidak selesai dalam batas waktu.');
  return 3;
}

// ---------- ekstraksi ----------
// Struktur halaman (diprobe 2026-11-22): judul [data-testid=tiket-detail-judul], tracker = .badge pertama sesudahnya,
// deskripsi = #deskripsi-content (HTML editor Quill: h2 = section kerangka, h3 = sub-judul, p, ol/ul > li.ql-indent-N, strong).
// Hanya MEMBACA — halaman memuat tombol ubah status (hx-post); jangan klik apa pun.
async function extract(page) {
  return page.evaluate((KNOWN) => {
    const box = document.querySelector('#deskripsi-content');
    if (!box) return { error: 'elemen #deskripsi-content tidak ditemukan (struktur halaman berubah? jalankan --probe)' };
    const ws = (s) => s.replace(/ /g, ' ').replace(/[ \t\r\n]+/g, ' ');
    const inline = (node) => {
      if (node.nodeType === 3) return ws(node.textContent);
      if (node.nodeType !== 1) return '';
      const el = node;
      const tag = el.tagName.toLowerCase();
      if (el.classList.contains('ql-ui')) return '';
      if (tag === 'br') return '\n';
      if (tag === 'img') return `![${el.getAttribute('alt') || ''}](${el.src})`;
      const inner = [...el.childNodes].map(inline).join('');
      if (!inner.trim()) return inner;
      const wrap = (m) => {
        const lead = inner.match(/^\s*/)[0];
        const trail = inner.match(/\s*$/)[0];
        return `${lead}${m}${inner.trim()}${m}${trail}`;
      };
      if (tag === 'strong' || tag === 'b') return wrap('**');
      if (tag === 'em' || tag === 'i') return wrap('*');
      if (tag === 'code') return wrap('`');
      if (tag === 'a' && el.href && el.textContent.trim() !== el.href) return `[${inner.trim()}](${el.href})`;
      return inner;
    };
    const lineOf = (el) =>
      inline(el)
        .split('\n')
        .map((l) => l.trim())
        .join('\n')
        .trim();
    const sections = [];
    let cur = null;
    const push = (text) => {
      if (!cur) cur = sections[sections.push({ judul: '(tanpa judul)', baris: [] }) - 1];
      cur.baris.push(text);
    };
    // Judul section: h1/h2, atau h3–h4 / paragraf berawalan teks tebal yang namanya judul kerangka dikenal
    // (sebagian tiket CR menulis "<p><strong>Role User:</strong> …</p>" alih-alih <h2>). Titik dua di akhir judul dibuang.
    const known = new Set(KNOWN.map((k) => k.toLowerCase()));
    const headName = (s) => ws(s).trim().replace(/\s*:\s*$/, '');
    const isKnown = (s) => known.has(headName(s).toLowerCase());
    // Judul kosong (mis. <h2></h2> sisa editor di akhir tiket) diabaikan
    const section = (judul) => headName(judul) && (cur = sections[sections.push({ judul: headName(judul), baris: [] }) - 1]);
    for (const el of box.children) {
      const tag = el.tagName.toLowerCase();
      const first = el.firstElementChild;
      const leadBold = tag === 'p' && first && /^(strong|b)$/i.test(first.tagName) && !(el.firstChild.nodeType === 3 && el.firstChild.textContent.trim()) ? first : null;
      if (tag === 'h1' || tag === 'h2' || (/^h[34]$/.test(tag) && isKnown(el.textContent))) {
        section(lineOf(el));
      } else if (leadBold && isKnown(leadBold.textContent)) {
        section(leadBold.textContent);
        const rest = el.cloneNode(true);
        rest.removeChild(rest.firstElementChild);
        const t = lineOf(rest).replace(/^:\s*/, '');
        if (t) push(t);
      } else if (/^h[3-6]$/.test(tag)) {
        push(`${'#'.repeat(+tag[1])} ${lineOf(el)}`);
      } else if (tag === 'ol' || tag === 'ul') {
        // Nomor berurutan per daftar, termasuk butir menjorok — sama dengan tampilan web Sentric
        let n = 0;
        const items = [];
        for (const li of el.querySelectorAll(':scope > li')) {
          const lvl = +((li.className.match(/ql-indent-(\d+)/) || [])[1] || 0);
          const kind = li.getAttribute('data-list') || (tag === 'ol' ? 'ordered' : 'bullet');
          const marker = kind === 'bullet' ? '-' : kind === 'checked' ? '- [x]' : kind === 'unchecked' ? '- [ ]' : `${++n}.`;
          items.push(`${'   '.repeat(lvl)}${marker} ${lineOf(li).replace(/\n/g, ' ')}`);
        }
        push(items.join('\n'));
      } else if (tag === 'table') {
        const trs = [...el.querySelectorAll('tr')];
        const rows = trs.map((tr) => `| ${[...tr.children].map((c) => lineOf(c).replace(/\|/g, '/').replace(/\n/g, ' ')).join(' | ')} |`);
        if (rows.length) rows.splice(1, 0, `|${' --- |'.repeat(trs[0].children.length)}`);
        push(rows.join('\n'));
      } else if (tag === 'pre') {
        push('```\n' + el.textContent.replace(/\n+$/, '') + '\n```');
      } else if (tag === 'blockquote') {
        push(
          lineOf(el)
            .split('\n')
            .map((l) => `> ${l}`)
            .join('\n'),
        );
      } else {
        const t = lineOf(el);
        if (t) push(t);
      }
    }
    const judulEl = document.querySelector('[data-testid="tiket-detail-judul"]');
    const badge = judulEl && judulEl.parentElement.parentElement.querySelector('.badge');
    return {
      title: judulEl ? ws(judulEl.textContent).trim() : '',
      trackerLabel: badge ? ws(badge.textContent).trim() : '',
      sections: sections.map((s) => ({ judul: s.judul, isi: s.baris.join('\n\n') })),
    };
  }, KNOWN_HEADINGS);
}

/** Teks polos untuk dibandingkan dengan `deskripsi` MCP (tag dibuang, spasi dirapatkan): tanpa penanda markdown & tanpa spasi. */
function plainForCompare(md) {
  return md
    .replace(/^---[\s\S]*?\n---/, '')
    .replace(/^(#{1,6}\s+.*?)\s*:\s*$/gm, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*(\d+\.|-( \[[ x]\])?|>)\s+/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .replace(/^\| --- .*$/gm, '')
    .replace(/\|/g, '')
    .replace(/\s+/g, '');
}

/** null bila isi dua salinan sama (abaikan markdown & spasi); selain itu cuplikan di titik beda pertama. */
function selisih(lamaMd, baruMd) {
  const a = plainForCompare(lamaMd).replace(/\*/g, '');
  const b = plainForCompare(baruMd).replace(/\*/g, '');
  if (a === b) return null;
  if (a.length > 200 && b.includes(a)) return { sebagian: true }; // salinan sebagian (mis. mulai dari Constraint) yang masih cocok
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return { posisi: i, lama: a.slice(Math.max(0, i - 30), i + 70), web: b.slice(Math.max(0, i - 30), i + 70) };
}

/** Cek salinan vs awalan deskripsi MCP. posisi = indeks karakter (tanpa spasi) pertama yang berbeda. */
function banding(md, deskripsi) {
  let d = deskripsi.trim();
  const terpotong = /…$/.test(d);
  if (terpotong) d = d.replace(/…$/, '').replace(/\S+$/, ''); // kata terakhir mungkin terpotong
  const a = d.replace(/\*/g, '').replace(/\s+/g, '');
  const b = plainForCompare(md).replace(/\*/g, '');
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return { cocok: i === a.length, posisi: i, terpotong, mcp: a.slice(Math.max(0, i - 40), i + 40), salinan: b.slice(Math.max(0, i - 40), i + 40) };
}

function toMarkdown(kode, data, meta) {
  const fm = [
    '---',
    `kode: ${kode}`,
    `url: ${HOST}/ticket/${kode}/`,
    `judul: ${JSON.stringify(meta.judul || data.title || '')}`,
    `tracker: ${meta.tracker}`,
    `disalin: ${new Date().toLocaleDateString('sv-SE')}`, // tanggal lokal YYYY-MM-DD
    `disalin_oleh: ${JSON.stringify(`${testerName()} (tiket-salin.js, sesi web)`)}`,
    'cakupan: "seluruh tiket"',
    'sumber: web',
    '---',
    '',
    '',
  ];
  const body = data.sections.map((s) => `## ${s.judul}\n${s.isi || ''}\n`).join('\n');
  return `${fm.join('\n')}${body}`.replace(/\n{3,}/g, '\n\n');
}

function guessTracker(label, headings) {
  if (/bug/i.test(label)) return 'bug';
  if (/change|cr\b/i.test(label)) return 'change_req';
  if (/feat/i.test(label)) return 'feature';
  const set = new Set(headings.map((h) => h.toLowerCase()));
  for (const [t, sk] of Object.entries(SKELETON)) if (sk.filter((h) => set.has(h.toLowerCase())).length >= Math.min(3, sk.length)) return t;
  return label ? label.toLowerCase().replace(/\s+/g, '_') : 'feature';
}

const normBody = (t) => t.replace(/^---[\s\S]*?---/, '').replace(/\s+/g, ' ').trim();

// ---------- main ----------
(async () => {
  if (argv.includes('--login')) process.exit(await login());
  if (argv.includes('--banding')) {
    // node tiket-salin.js --banding <KODE|file.md> < deskripsi-mcp.txt   (deskripsi MCP lewat stdin, atau --mcp <file>)
    const target = opt('--banding');
    const file = fs.existsSync(target || '') ? target : path.join(TIKET_DIR, `${target}.md`);
    if (!target || !fs.existsSync(file)) {
      console.error(`salinan tidak ada: ${file}`);
      process.exit(2);
    }
    const deskripsi = opt('--mcp') ? fs.readFileSync(opt('--mcp'), 'utf8') : fs.readFileSync(0, 'utf8');
    const r = banding(fs.readFileSync(file, 'utf8'), deskripsi);
    if (r.cocok) console.log(`✓ cocok — deskripsi MCP (${r.terpotong ? 'terpotong' : 'utuh'}) adalah awalan salinan ${path.basename(file)}`);
    else console.log(`✗ TIDAK cocok pada karakter ke-${r.posisi} (tanpa spasi)\n  MCP     : …${r.mcp}…\n  salinan : …${r.salinan}…`);
    process.exit(r.cocok ? 0 : 1);
  }

  const ctx = await openContext(true);
  const page = ctx.pages()[0] || (await ctx.newPage());
  try {
    if (argv.includes('--cek')) {
      const ok = await gotoTicket(page, '00139G');
      if (ok) await saveState(ctx);
      console.log(ok ? '✓ sesi Sentric berlaku' :'✗ sesi belum ada / habis — jalankan: node scripts/sentric/tiket-salin.js --login');
      process.exitCode = ok ? 0 : 3;
      return;
    }
    if (argv.includes('--probe')) {
      const kode = opt('--probe');
      if (!(await gotoTicket(page, kode))) {
        console.error('✗ sesi belum ada — --login dulu');
        process.exitCode = 3;
        return;
      }
      const out = path.join(os.tmpdir(), `sentric-probe-${kode}`);
      fs.mkdirSync(out, { recursive: true });
      fs.writeFileSync(path.join(out, 'page.html'), await page.content());
      const map = await page.evaluate(() =>
        [...document.querySelectorAll('h1,h2,h3,h4,h5,strong,b,label,dt')].slice(0, 120).map((e) => {
          const p = [];
          for (let n = e; n && n !== document.body && p.length < 6; n = n.parentElement) p.unshift(n.tagName.toLowerCase() + (n.id ? `#${n.id}` : '') + (n.className && typeof n.className === 'string' ? `.${n.className.trim().split(/\s+/).slice(0, 2).join('.')}` : ''));
          return `${p.join(' > ')} :: ${e.textContent.trim().slice(0, 60)}`;
        }),
      );
      fs.writeFileSync(path.join(out, 'struktur.txt'), map.join('\n'));
      await page.screenshot({ path: path.join(out, 'halaman.png'), fullPage: true });
      console.log(`probe → ${out}`);
      return;
    }

    let codes = argv.filter((a) => /^[0-9A-Z]{5,7}$/.test(a));
    if (argv.includes('--stdin')) codes = codes.concat(fs.readFileSync(0, 'utf8').split(/\s+/).filter((s) => /^[0-9A-Z]{5,7}$/.test(s)));
    codes = [...new Set(codes)];
    if (!codes.length) {
      console.error('Usage: tiket-salin.js <KODE …> | --stdin | --login | --cek  [--perbarui] [--dry-run]');
      process.exitCode = 2;
      return;
    }
    const DRY = argv.includes('--dry-run');
    const PERBARUI = argv.includes('--perbarui');
    const hasil = { baru: [], diperbarui: [], sama: [], dilewati: [], gagal: [] };
    for (const [i, kode] of codes.entries()) {
      const file = path.join(TIKET_DIR, `${kode}.md`);
      if (fs.existsSync(file) && !PERBARUI) {
        hasil.dilewati.push(kode);
        continue;
      }
      const ok = await gotoTicket(page, kode);
      if (!ok) {
        console.error('✗ sesi belum ada / habis — jalankan: node scripts/sentric/tiket-salin.js --login');
        process.exitCode = 3;
        break;
      }
      if (ok.status() === 404 || /tidak ditemukan|not found/i.test(await page.title())) {
        hasil.gagal.push(`${kode} (tidak ditemukan / tidak bisa diakses)`);
        continue;
      }
      const data = await extract(page);
      if (data.error || !data.sections.length) {
        hasil.gagal.push(`${kode} (${data.error || 'tanpa section'})`);
        continue;
      }
      const tracker = guessTracker(data.trackerLabel, data.sections.map((s) => s.judul));
      const md = toMarkdown(kode, data, { tracker, judul: data.title });
      const panjang = normBody(md).length;
      const status = `${kode} [${tracker}]: ${data.sections.length} section (${data.sections.map((s) => s.judul).join(' · ')}) · ${panjang} karakter${panjang >= 1990 ? ' · MCP terpotong' : ''}`;
      // Isi dibandingkan tanpa penanda markdown & spasi → salinan manual (tanpa nomor daftar) dengan teks sama dianggap sama
      const lama = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
      const beda = lama === null ? null : selisih(lama, md);
      if (DRY) {
        if (lama === null) console.log(`[dry-run] ${status} · salinan belum ada`);
        else if (!beda) (hasil.sama.push(kode), console.log(`[dry-run] ${kode}: salinan masih sama dengan web`));
        else if (beda.sebagian) (hasil.sama.push(kode), console.log(`[dry-run] ${kode}: salinan SEBAGIAN, isinya masih cocok — --perbarui akan menggantinya dengan tiket utuh`));
        else (hasil.diperbarui.push(kode), console.log(`[dry-run] ${kode}: TIKET BERUBAH sejak disalin ${(lama.match(/^disalin:\s*(\S+)/m) || [])[1] || '?'}\n    salinan: …${beda.lama}…\n    web    : …${beda.web}…`));
        if (i < codes.length - 1) await page.waitForTimeout(800);
        continue;
      }
      fs.mkdirSync(TIKET_DIR, { recursive: true });
      if (lama !== null) {
        if (!beda) {
          hasil.sama.push(kode);
          continue;
        }
        fs.copyFileSync(file, `${file}.bak`);
        hasil.diperbarui.push(kode);
      } else hasil.baru.push(kode);
      fs.writeFileSync(file, md);
      console.log(`✓ ${status}`);
      if (i < codes.length - 1) await page.waitForTimeout(800); // sopan ke server
    }
    if (DRY) console.log(`\n[dry-run] berubah di web ${hasil.diperbarui.length}${hasil.diperbarui.length ? ` (${hasil.diperbarui.join(', ')})` : ''} · sama ${hasil.sama.length} · gagal ${hasil.gagal.length} — tidak ada file ditulis`);
    else console.log(`\nSelesai: baru ${hasil.baru.length} · diperbarui ${hasil.diperbarui.length} · sama ${hasil.sama.length} · dilewati (sudah ada) ${hasil.dilewati.length} · gagal ${hasil.gagal.length}`);
    for (const g of hasil.gagal) console.log(`  ✗ ${g}`);
    if (hasil.diperbarui.length && !DRY) console.log('  Dampak ke test plan: node scripts/test-report/replan-dampak.js --all  →  /imp.replan <NNNN>');
    if (hasil.diperbarui.length && !DRY) console.log('  Salinan lama disimpan sebagai docs/tiket/<KODE>.md.bak');
    if (hasil.gagal.length && !process.exitCode) process.exitCode = 1;
    if (process.exitCode !== 3 && hasil.baru.length + hasil.diperbarui.length + hasil.sama.length > 0) await saveState(ctx);
  } finally {
    await ctx.close();
  }
})();
