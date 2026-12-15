#!/usr/bin/env node
// Convert the merged user guide (/imp.merge-userguide → user-guide/COMPLETE-USER-GUIDE.md) into a Word document.
//
// Usage (from repo root):
//   node scripts/userguide/to-docx.js                        COMPLETE-USER-GUIDE.md → COMPLETE-USER-GUIDE.docx (same folder)
//   node scripts/userguide/to-docx.js --in <file.md> --out <file.docx>
//   node scripts/userguide/to-docx.js --check                parse only: block/image stats, missing images, no output
//   node scripts/userguide/to-docx.js --asli                 embed the original PNGs (large file) instead of resized JPEGs
//   node scripts/userguide/to-docx.js --lebar 900 --kualitas 0.7     resize settings (max width px, JPEG quality 0–1; defaults)
//
// Screenshots are resized to <= --lebar px and re-encoded as JPEG in headless Chromium (canvas; local data only, no
// network), cached in .probe/userguide-docx-cache/ keyed by file path + size + mtime + settings. The Markdown
// "Daftar Isi" list is replaced by a Word TOC field; the first H1 becomes the cover page. Shared writer: scripts/lib/docx.js.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { buildDocx } = require('../lib/docx');
const kitConfig = require('../lib/kit-config');

const ROOT = path.resolve(__dirname, '../..');
const argv = process.argv.slice(2);
const argOf = (flag, def) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? argv[i + 1] : def;
};
const IN = path.resolve(argOf('--in', path.join(ROOT, 'user-guide/COMPLETE-USER-GUIDE.md')));
const OUT = path.resolve(argOf('--out', IN.replace(/\.md$/i, '.docx')));
const CHECK = argv.includes('--check');
const ORIGINAL = argv.includes('--asli');
const MAX_W = Number(argOf('--lebar', 900));
const QUALITY = Number(argOf('--kualitas', 0.7));
const CACHE = path.join(ROOT, '.probe/userguide-docx-cache');
const app = { nama: kitConfig.get('app.nama', 'Aplikasi'), pendek: kitConfig.get('app.nama_pendek', 'Aplikasi'), instansi: kitConfig.get('app.instansi', '') };

// ---------- Markdown → blocks ----------
const md = fs.readFileSync(IN, 'utf8').split(/\r?\n/);
const blocks = [];
const images = []; // { block, file }
const stats = { headings: 0, paragraphs: 0, lists: 0, tables: 0, quotes: 0, images: 0, code: 0, missing: [] };
const IMG = /^\s*!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)\s*$/;
const LIST = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const isBlank = (l) => !l || !l.trim();
const splitRow = (l) =>
  l
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|').replace(/<br\s*\/?>/gi, '\n'));

let i = 0;
let titleSkipped = false;
let para = [];
const flush = () => {
  if (para.length) {
    blocks.push({ t: 'p', text: para.join(' ') });
    stats.paragraphs++;
  }
  para = [];
};
const nextNonBlank = (from) => {
  for (let j = from; j < md.length; j++) if (!isBlank(md[j])) return md[j];
  return '';
};

while (i < md.length) {
  const line = md[i];
  // fenced code
  if (/^\s*```/.test(line)) {
    flush();
    const body = [];
    i++;
    while (i < md.length && !/^\s*```/.test(md[i])) body.push(md[i++]);
    i++;
    blocks.push({ t: 'code', text: body.join('\n') });
    stats.code++;
    continue;
  }
  if (isBlank(line)) {
    flush();
    i++;
    continue;
  }
  const h = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
  if (h) {
    flush();
    const level = h[1].length;
    const text = h[2];
    if (level === 1 && !titleSkipped && !blocks.length) {
      titleSkipped = true; // document title → cover page
      i++;
      continue;
    }
    if (/daftar isi/i.test(text)) {
      // Replace the hand-made TOC (anchor links) with a Word TOC field.
      blocks.push({ t: 'subtitle', text: 'DAFTAR ISI' }, { t: 'toc', levels: '1-2' });
      i++;
      while (i < md.length && !/^#{1,6}\s/.test(md[i]) && !/^---+\s*$/.test(md[i])) i++;
      continue;
    }
    blocks.push({ t: 'h', level: Math.min(4, level), text });
    stats.headings++;
    i++;
    continue;
  }
  if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)) {
    flush();
    // Skip rules right before an H1 (H1 starts a new page) and duplicate rules.
    const nxt = nextNonBlank(i + 1);
    const prev = blocks[blocks.length - 1];
    if (!/^#\s/.test(nxt) && prev && prev.t !== 'hr' && prev.t !== 'toc') blocks.push({ t: 'hr' });
    i++;
    continue;
  }
  const im = line.match(IMG);
  if (im) {
    flush();
    const file = path.resolve(path.dirname(IN), decodeURI(im[2]));
    const block = { t: 'image', alt: im[1] };
    blocks.push(block);
    if (im[1]) blocks.push({ t: 'p', style: 'Caption', text: im[1] });
    images.push({ block, file });
    stats.images++;
    i++;
    continue;
  }
  if (/^\s*>/.test(line)) {
    flush();
    let buf = [];
    const out = () => {
      if (buf.length) blocks.push({ t: 'p', style: 'Quote', text: buf.join(' ') });
      buf = [];
    };
    while (i < md.length && /^\s*>/.test(md[i])) {
      const tx = md[i].replace(/^\s*>\s?/, '');
      if (isBlank(tx)) out();
      else buf.push(tx.replace(/^([-*+])\s+/, '• '));
      i++;
    }
    out();
    stats.quotes++;
    continue;
  }
  if (/^\s*\|/.test(line)) {
    flush();
    const rows = [];
    while (i < md.length && /^\s*\|/.test(md[i])) rows.push(md[i++]);
    const head = splitRow(rows[0]);
    const sep = rows[1] && /^\s*\|?\s*:?-{2,}/.test(rows[1]) ? splitRow(rows[1]) : null;
    const body = rows.slice(sep ? 2 : 1).map(splitRow);
    const align = (sep || []).map((c) => (/^:-+:$/.test(c) ? 'c' : /-+:$/.test(c) ? 'r' : 'l'));
    // Column width ∝ longest cell text, clamped so short columns stay readable.
    const widths = head.map((_, c) => Math.max(6, Math.min(60, ...[head, ...body].map((r) => String(r[c] || '').replace(/[*`]/g, '').length))));
    blocks.push({ t: 'table', head, rows: body, widths, align });
    stats.tables++;
    continue;
  }
  const li = line.match(LIST);
  if (li) {
    flush();
    const items = [];
    const ordered = /\d/.test(li[2]);
    const start = ordered ? parseInt(li[2], 10) : 1;
    while (i < md.length) {
      const m = md[i].match(LIST);
      if (m) {
        const indent = m[1].replace(/\t/g, '    ').length;
        items.push({ text: m[3], level: indent >= 6 ? 2 : indent >= 2 ? 1 : 0, bullet: ordered && !/\d/.test(m[2]) });
        i++;
      } else if (!isBlank(md[i]) && /^\s{2,}\S/.test(md[i]) && !IMG.test(md[i]) && items.length) {
        items[items.length - 1].text += ` ${md[i].trim()}`; // continuation line
        i++;
      } else break;
    }
    // A bullet list nested under nothing ordered: mark ordered=false; bullets inside ordered keep their own marker.
    blocks.push({ t: 'list', ordered, start, items: items.map((it) => (ordered ? it : { ...it, bullet: false })) });
    stats.lists++;
    continue;
  }
  para.push(line.trim());
  i++;
}
flush();

// Cover page
const today = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
const guides = blocks.filter((b) => b.t === 'h' && b.level === 1 && /panduan\s+\d+/i.test(b.text)).length; // H1 'Panduan N: …' (not the Appendix)
blocks.unshift(
  { t: 'spacer', lines: 7 },
  { t: 'title', text: 'PANDUAN PENGGUNA' },
  { t: 'subtitle', text: `Aplikasi ${app.nama}` },
  { t: 'center', text: `Edisi Lengkap — ${guides} panduan fitur` },
  { t: 'spacer', lines: 5 },
  { t: 'center', text: `Diperbarui ${today}` },
  ...(app.instansi ? [{ t: 'center', text: kitConfig.get('app.instansi_lengkap', app.instansi) }] : []),
  { t: 'pagebreak' },
);

// ---------- images ----------
function pngSize(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('bukan PNG');
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}
function jpegSize(buf) {
  let o = 2;
  while (o < buf.length) {
    if (buf[o] !== 0xff) throw new Error('JPEG rusak');
    const marker = buf[o + 1];
    const len = buf.readUInt16BE(o + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { h: buf.readUInt16BE(o + 5), w: buf.readUInt16BE(o + 7) };
    o += 2 + len;
  }
  throw new Error('ukuran JPEG tidak ditemukan');
}

async function loadImages() {
  for (const it of images) if (!fs.existsSync(it.file)) stats.missing.push(path.relative(ROOT, it.file));
  if (stats.missing.length || CHECK) return;
  if (ORIGINAL) {
    for (const it of images) {
      const data = fs.readFileSync(it.file);
      Object.assign(it.block, { data, ext: 'png', ...pngSize(data) });
    }
    return;
  }
  fs.mkdirSync(CACHE, { recursive: true });
  const keyOf = (f) => {
    const st = fs.statSync(f);
    return crypto.createHash('sha1').update(`${f}|${st.size}|${st.mtimeMs}|${MAX_W}|${QUALITY}`).digest('hex');
  };
  const todo = images.filter((it) => !fs.existsSync(path.join(CACHE, `${keyOf(it.file)}.jpg`)));
  if (todo.length) {
    const { chromium } = require(require.resolve('@playwright/test', { paths: [ROOT] }));
    const browser = await chromium.launch();
    const page = await browser.newPage();
    let n = 0;
    for (const it of todo) {
      const b64 = fs.readFileSync(it.file).toString('base64');
      const jpg = await page.evaluate(
        async ({ b64, maxW, q }) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64}`;
          await img.decode();
          const k = Math.min(1, maxW / img.naturalWidth);
          const c = document.createElement('canvas');
          c.width = Math.round(img.naturalWidth * k);
          c.height = Math.round(img.naturalHeight * k);
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#fff'; // transparent PNG areas → white (JPEG has no alpha)
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, c.width, c.height);
          return c.toDataURL('image/jpeg', q).split(',')[1];
        },
        { b64, maxW: MAX_W, q: QUALITY },
      );
      fs.writeFileSync(path.join(CACHE, `${keyOf(it.file)}.jpg`), Buffer.from(jpg, 'base64'));
      if (++n % 100 === 0) console.log(`  gambar diperkecil: ${n}/${todo.length}`);
    }
    await browser.close();
  }
  for (const it of images) {
    const data = fs.readFileSync(path.join(CACHE, `${keyOf(it.file)}.jpg`));
    Object.assign(it.block, { data, ext: 'jpeg', ...jpegSize(data) });
  }
}

(async () => {
  await loadImages();
  const summary = { in: path.relative(ROOT, IN), panduan: guides, ...stats, missing: stats.missing.length };
  if (stats.missing.length) {
    stats.missing.slice(0, 20).forEach((f) => console.log(`! gambar tidak ditemukan: ${f}`));
    console.log(JSON.stringify(summary));
    process.exit(1);
  }
  if (!CHECK) {
    const buf = await buildDocx(blocks, {
      title: `Panduan Pengguna — Aplikasi ${app.nama}`,
      subject: 'Panduan pengguna (edisi lengkap)',
      author: 'Tim Quality Assurance',
      footer: `Panduan Pengguna ${app.pendek}`,
    });
    fs.writeFileSync(OUT, buf);
    summary.out = path.relative(ROOT, OUT).replace(/\\/g, '/');
    summary.mb = +(buf.length / 1e6).toFixed(1);
    summary.gambar = ORIGINAL ? 'PNG asli' : `JPEG ≤ ${MAX_W}px q${QUALITY}`;
  }
  console.log(JSON.stringify(summary));
})();
