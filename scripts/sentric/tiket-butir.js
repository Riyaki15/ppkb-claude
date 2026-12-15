#!/usr/bin/env node
// Pecah salinan tiket docs/tiket/<KODE>.md menjadi butir per section, dan selaraskan dua versi butir.
// Dipakai plan-sumber.js (baseline) dan replan-dampak.js (dampak perubahan tiket ke TC).
//
// Butir = baris bernomor ("1. …") bila section memuat daftar bernomor (salinan web), selain itu tiap baris
// tidak kosong (salinan manual tanpa nomor). Nomor butir = urutan (1..n), sama dengan label tabel
// "Flow Tiket" di test-report: Flow n · Constraint n · AC-n.
//
// CLI (debug): node scripts/sentric/tiket-butir.js <file.md> [--section Constraint]
//              node scripts/sentric/tiket-butir.js --banding <lama.md> <baru.md> [--section Constraint]
const fs = require('fs');

/** Label tabel test-report untuk butir ke-n dari section. */
function label(section, n) {
  const s = section.trim();
  if (/^flow$/i.test(s)) return `Flow ${n}`;
  if (/^constraints?$/i.test(s)) return `Constraint ${n}`;
  if (/^acceptance criteria$/i.test(s)) return `AC-${n}`;
  return `${s} ${n}`;
}

/** { meta:{…frontmatter}, sections:[{ judul, butir:[{ n, label, text }] }] } */
function parseTicket(text) {
  const t = text.replace(/\r\n/g, '\n');
  const fmMatch = t.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta = {};
  if (fmMatch) for (const l of fmMatch[1].split('\n')) {
    const m = l.match(/^([a-z_]+):\s*"?(.*?)"?\s*$/);
    if (m) meta[m[1]] = m[2];
  }
  const body = fmMatch ? t.slice(fmMatch[0].length) : t;
  const sections = [];
  let cur = null;
  for (const line of body.split('\n')) {
    const h = line.match(/^## (.+?)\s*$/);
    if (h) {
      cur = { judul: h[1].replace(/\s*:\s*$/, ''), lines: [] };
      sections.push(cur);
      continue;
    }
    if (cur) cur.lines.push(line);
  }
  for (const s of sections) {
    const numbered = s.lines.filter((l) => /^\s*\d+\.\s+\S/.test(l));
    const src = numbered.length ? numbered : s.lines.filter((l) => l.trim() && !/^#{3,6}\s/.test(l) && l.trim() !== '-');
    s.butir = src.map((l, i) => ({ n: i + 1, label: label(s.judul, i + 1), text: l.replace(/^\s*\d+\.\s+/, '').replace(/^\s*[-*]\s+/, '').trim() }));
    s.teks = s.lines.join('\n').trim();
    delete s.lines;
  }
  return { meta, sections };
}

const normText = (s) =>
  s
    .toLowerCase()
    .replace(/\*\*|`|\[|\]\([^)]*\)/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
const tokens = (s) => normText(s).split(' ').filter((w) => w.length > 1);

/** Kemiripan Dice atas multiset kata (0..1). */
function similarity(a, b) {
  const ta = tokens(a);
  const tb = tokens(b);
  if (!ta.length && !tb.length) return 1;
  const count = new Map();
  for (const w of ta) count.set(w, (count.get(w) || 0) + 1);
  let inter = 0;
  for (const w of tb) if (count.get(w) > 0) (inter++, count.set(w, count.get(w) - 1));
  return (2 * inter) / (ta.length + tb.length);
}

/** Koefisien tumpang-tindih (irisan / kata himpunan terkecil): ringkasan pendek di tabel report vs butir tiket panjang. */
function overlap(a, b) {
  const ta = new Set(tokens(a));
  const tb = new Set(tokens(b));
  if (!ta.size || !tb.size) return 0;
  let inter = 0;
  for (const w of ta) if (tb.has(w)) inter++;
  return inter / Math.min(ta.size, tb.size);
}

/**
 * Selaraskan butir lama ↔ baru (rakus berdasarkan kemiripan; sama persis didahulukan).
 * Hasil: [{ status: sama|berubah|baru|hilang, lama?, baru?, sim, bergeser }]
 * diurutkan menurut posisi baru (butir hilang disisipkan di posisi lamanya).
 */
function align(oldList, newList, threshold = 0.5) {
  const pairs = [];
  for (const o of oldList) for (const n of newList) {
    const same = normText(o.text) === normText(n.text);
    pairs.push({ o, n, sim: same ? 1.01 : similarity(o.text, n.text), dist: Math.abs(o.n - n.n) });
  }
  pairs.sort((a, b) => b.sim - a.sim || a.dist - b.dist);
  const usedO = new Set();
  const usedN = new Set();
  const out = [];
  for (const p of pairs) {
    if (p.sim < threshold || usedO.has(p.o.n) || usedN.has(p.n.n)) continue;
    usedO.add(p.o.n);
    usedN.add(p.n.n);
    out.push({ status: p.sim > 1 ? 'sama' : 'berubah', lama: p.o, baru: p.n, sim: Math.min(1, +p.sim.toFixed(2)), bergeser: p.o.n !== p.n.n });
  }
  for (const n of newList) if (!usedN.has(n.n)) out.push({ status: 'baru', baru: n, sim: 0, bergeser: false });
  for (const o of oldList) if (!usedO.has(o.n)) out.push({ status: 'hilang', lama: o, sim: 0, bergeser: false });
  const pos = (x) => (x.baru ? x.baru.n : x.lama.n - 0.5);
  return out.sort((a, b) => pos(a) - pos(b));
}

/** Selaraskan seluruh section dua versi tiket. Section yang hilang/baru dilaporkan utuh. */
function diffTicket(oldParsed, newParsed) {
  const key = (s) => s.judul.toLowerCase();
  const oldMap = new Map(oldParsed.sections.map((s) => [key(s), s]));
  const newMap = new Map(newParsed.sections.map((s) => [key(s), s]));
  const names = [...new Set([...newParsed.sections.map(key), ...oldParsed.sections.map(key)])];
  return names.map((k) => {
    const o = oldMap.get(k);
    const n = newMap.get(k);
    const judul = (n || o).judul;
    const items = align(o ? o.butir : [], n ? n.butir : []);
    const berubah = items.some((x) => x.status !== 'sama' || x.bergeser);
    return { judul, status: !o ? 'section_baru' : !n ? 'section_hilang' : berubah ? 'berubah' : 'sama', items };
  });
}

module.exports = { parseTicket, align, diffTicket, similarity, overlap, label, normText };

if (require.main === module) {
  const argv = process.argv.slice(2);
  const sec = argv.includes('--section') ? argv[argv.indexOf('--section') + 1].toLowerCase() : null;
  if (argv[0] === '--banding') {
    const d = diffTicket(parseTicket(fs.readFileSync(argv[1], 'utf8')), parseTicket(fs.readFileSync(argv[2], 'utf8')));
    for (const s of d) {
      if (sec && s.judul.toLowerCase() !== sec) continue;
      if (s.status === 'sama' && !sec) continue;
      console.log(`## ${s.judul} — ${s.status}`);
      for (const x of s.items) {
        if (x.status === 'sama' && !x.bergeser) continue;
        const lab = x.lama && x.baru && x.bergeser ? `${x.lama.label} → ${x.baru.label}` : (x.baru || x.lama).label;
        console.log(`  [${x.status}${x.bergeser ? ', bergeser' : ''}${x.status === 'berubah' ? ` ${x.sim}` : ''}] ${lab}: ${(x.baru || x.lama).text.slice(0, 110)}`);
      }
    }
  } else {
    const p = parseTicket(fs.readFileSync(argv[0], 'utf8'));
    for (const s of p.sections) {
      if (sec && s.judul.toLowerCase() !== sec) continue;
      console.log(`## ${s.judul} (${s.butir.length} butir)`);
      for (const b of s.butir) console.log(`  ${b.label}: ${b.text.slice(0, 110)}`);
    }
  }
}
