#!/usr/bin/env node
// Analisa dampak perubahan sumber acuan ke test plan: bandingkan baseline results/tests/<test>/plan-sumber.json
// dengan salinan tiket terkini (docs/tiket/), lalu petakan butir yang berubah ke baris tabel "Dicakup oleh"
// dan kolom Ref TC. Deterministik — model di /imp.replan hanya menilai & menulis revisi untuk dampak yang dicetak.
//
// Usage (dari root repo):
//   node scripts/test-report/replan-dampak.js <NNNN>            rincian dampak satu test (teks lama → baru utuh)
//   node scripts/test-report/replan-dampak.js <NNNN> --json     sama, JSON (untuk dibaca mesin)
//   node scripts/test-report/replan-dampak.js --all             ringkasan satu baris per test yang terdampak
//   node scripts/test-report/replan-dampak.js --all --json
//
// Exit: 0 tidak ada dampak · 10 ada dampak · 2 argumen/baseline salah.
const fs = require('fs');
const path = require('path');
const kitConfig = require('../lib/kit-config');
const { parseTicket, diffTicket, overlap } = require('../sentric/tiket-butir');
const REDAKSI_MIN = 0.95; // kemiripan ≥ ini = perubahan redaksi (ejaan/singkatan), bukan perubahan aturan
const { parseReport } = require('./plan-lint');
const keputusan = require('./keputusan');
const { FILE, TESTS, sha, ticketRefs } = require('./plan-sumber');

const ROOT = kitConfig.ROOT;
const TIKET = path.join(ROOT, 'docs/tiket');
const MAPPED_SECTIONS = /^(flow|constraints?|acceptance criteria)$/i; // dipetakan per butir ke tabel "Flow Tiket"

const CATEGORY = {
  TIKET_BUTIR_BERUBAH: { lvl: '⚠️', ket: 'butir tiket yang dipetakan ke TC berubah isinya' },
  TIKET_BUTIR_HILANG: { lvl: '⚠️', ket: 'butir tiket yang dipetakan ke TC dihapus dari tiket' },
  TIKET_BUTIR_BARU: { lvl: '⚠️', ket: 'butir tiket baru belum dipetakan ke TC' },
  TIKET_BUTIR_REDAKSI: { lvl: 'ℹ️', ket: `perubahan redaksi saja (kemiripan ≥ ${REDAKSI_MIN}) — cek sekilas; nomori ulang bila bergeser` },
  TIKET_BUTIR_BERGESER: { lvl: 'ℹ️', ket: 'isi sama, nomor butir bergeser — label tabel & Ref perlu dinomori ulang' },
  TIKET_SECTION_BERUBAH: { lvl: '🟡', ket: 'section tiket tanpa pemetaan per butir (Goal, Fields, To Do, …) berubah' },
  TIKET_TERKAIT_BERUBAH: { lvl: '🟡', ket: 'tiket terkait (bukan tiket utama) berubah' },
  TIKET_BARU_DIRUJUK: { lvl: 'ℹ️', ket: 'tiket dirujuk test-report tetapi belum ada di baseline' },
  KEPUTUSAN_BARU: { lvl: '⚠️', ket: 'keputusan baru di docs/keputusan.md menyebut test ini' },
};

function findDir(key) {
  return fs.readdirSync(TESTS).find((d) => d.startsWith(`${key}-`) && fs.existsSync(path.join(TESTS, d, 'test-report.md')));
}

/** Ubah sections baseline {judul: [teks]} menjadi bentuk parseTicket. */
function fromBaseline(snap) {
  const { label } = require('../sentric/tiket-butir');
  return { sections: Object.entries(snap.sections).map(([judul, arr]) => ({ judul, butir: arr.map((text, i) => ({ n: i + 1, label: label(judul, i + 1), text })) })) };
}

/** TC di sel "Dicakup oleh" (rentang TC03-P–TC09-P diperluas memakai daftar TC report). */
function tcsInCell(cell, allIds) {
  const out = new Set(cell.match(/TC\d+-[PNE]/g) || []);
  for (const m of cell.matchAll(/(TC(\d+)-([PNE]))\s*[–—-]\s*(TC(\d+)-([PNE]))/g)) {
    const [lo, hi] = [+m[2], +m[5]];
    for (const id of allIds) {
      const n = +id.match(/\d+/)[0];
      if (n >= lo && n <= hi && (m[3] === m[6] ? id.endsWith(`-${m[3]}`) : true)) out.add(id);
    }
  }
  return [...out];
}

const labelRe = (lab) => new RegExp(`(^|[^\\w-])${lab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*')}(?![\\w.]*\\d)`, 'i');

function analyse(key) {
  const dir = findDir(key);
  if (!dir) return { key, error: 'test tidak ditemukan' };
  const basePath = path.join(TESTS, dir, FILE);
  if (!fs.existsSync(basePath)) return { key, dir, error: 'belum ada baseline — jalankan: node scripts/test-report/plan-sumber.js ' + key };
  const base = JSON.parse(fs.readFileSync(basePath, 'utf8'));
  const reportText = fs.readFileSync(path.join(TESTS, dir, 'test-report.md'), 'utf8');
  const rep = parseReport(reportText);
  const allIds = rep.rows.map((r) => r.id);
  const tcStatus = Object.fromEntries(rep.rows.map((r) => [r.id, r.c[9]]));
  const isFinal = /✅ \*\*FINAL — Test Completed\*\*/.test(reportText.split(/\r?\n/).slice(0, 12).join('\n')); // sama dengan plan-apply
  const mapRows = rep.maps.flatMap((t) => t.rows.map((r) => ({ ...r, section: t.section, kind: t.kind })));
  const flowRows = mapRows.filter((r) => r.kind === 'flow' || r.kind === 'ac');

  // Keputusan: oracle = build menyaring dampak tiket; keputusan baru sejak baseline
  const keps = keputusan.forTest(key).filter((e) => e.status === 'berlaku');
  const oracleBuild = keps.find((e) => /oracle\s*=?\s*build/i.test(`${e.keputusan} ${e.dampak}`));
  const kepBaru = keputusan.forTest(key).filter((e) => !base.keputusan_terakhir || e.id > base.keputusan_terakhir);

  const dampak = [];
  const add = (kat, data) => dampak.push({ kategori: kat, tingkat: CATEGORY[kat].lvl, ...data, disaring: oracleBuild && kat.startsWith('TIKET_') ? oracleBuild.id : undefined });
  const tcsForLabel = (lab) => {
    const rows = flowRows.filter((r) => r.key.toLowerCase() === lab.toLowerCase());
    const viaTable = rows.flatMap((r) => tcsInCell(r.cells[r.cells.length - 1], allIds));
    const viaRef = rep.rows.filter((r) => labelRe(lab).test(r.c[11])).map((r) => r.id);
    return { rows, tcs: [...new Set([...viaTable, ...viaRef])] };
  };

  const { semua } = ticketRefs(reportText);
  for (const kode of semua) if (!base.tiket[kode] && fs.existsSync(path.join(TIKET, `${kode}.md`))) add('TIKET_BARU_DIRUJUK', { tiket: kode });

  for (const [kode, snap] of Object.entries(base.tiket)) {
    const f = path.join(TIKET, `${kode}.md`);
    if (!fs.existsSync(f)) continue;
    const cur = fs.readFileSync(f, 'utf8');
    if (sha(cur.replace(/^---[\s\S]*?\n---\n?/, '')) === snap.hash) continue;
    const curParsed = parseTicket(cur);
    const diff = diffTicket(fromBaseline(snap), curParsed);
    const changedSecs = diff.filter((s) => s.status !== 'sama');
    if (!changedSecs.length) continue; // hanya format/spasi
    const isUtama = kode === base.tiket_utama;
    const meta = { tiket: kode, disalin_lama: snap.disalin, disalin_baru: curParsed.meta.disalin || null };

    if (!isUtama) {
      const tcs = new Set();
      for (const r of mapRows) if (r.raw.includes(kode)) tcsInCell(r.cells[r.cells.length - 1], allIds).forEach((t) => tcs.add(t));
      rep.rows.filter((r) => r.c[11].includes(kode)).forEach((r) => tcs.add(r.id));
      add('TIKET_TERKAIT_BERUBAH', { ...meta, sections: changedSecs.map((s) => ({ judul: s.judul, status: s.status, butir: s.items.filter((x) => x.status !== 'sama').map(brief) })), tc: [...tcs] });
      continue;
    }
    for (const s of changedSecs) {
      if (!MAPPED_SECTIONS.test(s.judul)) {
        const items = s.items.filter((x) => x.status !== 'sama');
        if (items.length) add('TIKET_SECTION_BERUBAH', { ...meta, section: s.judul, butir: items.map(brief) });
        continue;
      }
      for (const x of s.items) {
        if (x.status === 'sama' && !x.bergeser) continue;
        if (x.status === 'baru') {
          add('TIKET_BUTIR_BARU', { ...meta, section: s.judul, label_baru: x.baru.label, teks_baru: x.baru.text });
          continue;
        }
        const { rows, tcs } = tcsForLabel(x.lama.label);
        const baris = rows.map((r) => ({ key: r.key, teks: r.cells[1] || '', dicakup: r.cells[r.cells.length - 1] }));
        const selaras = rows.length ? Math.max(...rows.map((r) => overlap(r.cells[1] || '', x.lama.text))) : null;
        const common = {
          ...meta,
          section: s.judul,
          label_lama: x.lama.label,
          label_baru: x.baru ? x.baru.label : null,
          teks_lama: x.lama.text,
          teks_baru: x.baru ? x.baru.text : null,
          kemiripan: x.sim,
          baris_tabel: baris,
          label_tidak_selaras: selaras !== null && selaras < 0.3 ? +selaras.toFixed(2) : undefined,
          tc: tcs.map((id) => ({ id, status: tcStatus[id] })),
        };
        if (x.status === 'hilang') add('TIKET_BUTIR_HILANG', common);
        else if (x.status === 'berubah') add(x.sim >= REDAKSI_MIN ? 'TIKET_BUTIR_REDAKSI' : 'TIKET_BUTIR_BERUBAH', common);
        else add('TIKET_BUTIR_BERGESER', common);
      }
    }
  }
  for (const e of kepBaru) add('KEPUTUSAN_BARU', { keputusan: e.id, tanggal: e.tanggal, isi: e.keputusan, dampak_kep: e.dampak, dicabut: e.dicabut });
  return { key, dir, final: isFinal, baseline: base.tanggal, tiket_utama: base.tiket_utama, oracle_build: oracleBuild ? oracleBuild.id : null, dampak };
}

function brief(x) {
  return { status: x.status, label: (x.baru || x.lama).label, label_lama: x.lama ? x.lama.label : null, teks_lama: x.lama ? x.lama.text : null, teks_baru: x.baru ? x.baru.text : null };
}

function count(r) {
  const c = {};
  for (const d of r.dampak) c[d.kategori] = (c[d.kategori] || 0) + 1;
  return c;
}

function printDetail(r) {
  if (r.error) return console.log(`${r.key}: ${r.error}`);
  console.log(`# Dampak ${r.dir} — ${r.final ? 'FINAL' : 'DRAFT'} · baseline ${r.baseline} · tiket utama ${r.tiket_utama || '-'}`);
  if (r.oracle_build) console.log(`  ⚠️ ${r.oracle_build}: oracle test ini = build staging → dampak tiket bukan perubahan Expected otomatis; catat selisih sebagai ⚠️ PO kecuali build sudah mengikuti tiket.`);
  if (!r.dampak.length) return console.log('  Tidak ada dampak sejak baseline.');
  const order = Object.keys(CATEGORY);
  for (const kat of order) {
    const items = r.dampak.filter((d) => d.kategori === kat);
    if (!items.length) continue;
    console.log(`\n## ${CATEGORY[kat].lvl} ${kat} (${items.length}) — ${CATEGORY[kat].ket}`);
    for (const d of items) {
      if (kat === 'KEPUTUSAN_BARU') {
        console.log(`- ${d.keputusan} (${d.tanggal}): ${d.isi}\n    dampak: ${d.dampak_kep} · dicabut: ${d.dicabut}`);
      } else if (kat === 'TIKET_BARU_DIRUJUK') {
        console.log(`- ${d.tiket}`);
      } else if (kat === 'TIKET_SECTION_BERUBAH' || kat === 'TIKET_TERKAIT_BERUBAH') {
        console.log(`- ${d.tiket}${d.section ? ` · ${d.section}` : ''}${d.tc ? ` · TC terkait: ${d.tc.join(', ') || '-'}` : ''}`);
        const list = d.butir || d.sections.flatMap((s) => s.butir.map((b) => ({ ...b, sec: s.judul })));
        for (const b of list) console.log(`    [${b.status}] ${b.sec && !b.label.startsWith(b.sec) ? `${b.sec}: ` : ''}${b.label_lama && b.label_lama !== b.label ? `${b.label_lama} → ` : ''}${b.label}\n      lama: ${b.teks_lama || '-'}\n      baru: ${b.teks_baru || '-'}`);
      } else if (kat === 'TIKET_BUTIR_BARU') {
        console.log(`- ${d.label_baru} (baru): ${d.teks_baru}`);
      } else {
        const lab = d.label_baru && d.label_baru !== d.label_lama ? `${d.label_lama} → ${d.label_baru}` : d.label_lama;
        console.log(`- ${lab}${d.kategori === 'TIKET_BUTIR_BERUBAH' ? ` (kemiripan ${d.kemiripan})` : ''}`);
        if (kat !== 'TIKET_BUTIR_BERGESER') {
          console.log(`    lama: ${d.teks_lama}`);
          if (d.teks_baru) console.log(`    baru: ${d.teks_baru}`);
        }
        for (const b of d.baris_tabel) console.log(`    tabel "${b.key}": ${b.teks.slice(0, 140)} → ${b.dicakup.slice(0, 160)}`);
        if (!d.baris_tabel.length) console.log('    tabel: (label ini tidak ada di tabel "Dicakup oleh")');
        if (d.label_tidak_selaras !== undefined) console.log(`    ⚠ teks baris tabel tidak mirip butir tiket lama (kemiripan ${d.label_tidak_selaras}) — penomoran tabel mungkin tidak mengikuti tiket; cek manual`);
        console.log(`    TC: ${d.tc.map((t) => `${t.id}${t.status ? ` [${t.status}]` : ''}`).join(', ') || '-'}`);
      }
      if (d.disaring) console.log(`    (disaring ${d.disaring}: oracle = build)`);
    }
  }
  const tcAll = [...new Set(r.dampak.flatMap((d) => (d.tc || []).map((t) => (typeof t === 'string' ? t : t.id))))].sort();
  console.log(`\nRingkas: ${Object.entries(count(r)).map(([k, v]) => `${k} ${v}`).join(' · ')}\nTC berpotensi direvisi (${tcAll.length}): ${tcAll.join(', ') || '-'}`);
}

module.exports = { analyse, CATEGORY };

if (require.main === module) {
  const argv = process.argv.slice(2);
  const JSONOUT = argv.includes('--json');
  if (argv.includes('--all')) {
    const keys = fs.readdirSync(TESTS).filter((d) => /^\d{4}-/.test(d) && fs.existsSync(path.join(TESTS, d, FILE))).map((d) => d.slice(0, 4));
    const res = keys.map(analyse).filter((r) => !r.error && r.dampak.length);
    if (JSONOUT) console.log(JSON.stringify(res, null, 1));
    else {
      const tanpa = fs.readdirSync(TESTS).filter((d) => /^\d{4}-/.test(d) && fs.existsSync(path.join(TESTS, d, 'test-report.md')) && !fs.existsSync(path.join(TESTS, d, FILE))).length;
      console.log(`Dampak sumber ke test plan: ${res.length} dari ${keys.length} test ber-baseline terdampak${tanpa ? ` · ${tanpa} test belum punya baseline (plan-sumber.js --all)` : ''}`);
      for (const r of res) {
        const c = count(r);
        const utama = ['TIKET_BUTIR_BERUBAH', 'TIKET_BUTIR_HILANG', 'TIKET_BUTIR_BARU', 'KEPUTUSAN_BARU'].reduce((a, k) => a + (c[k] || 0), 0);
        console.log(`  ${r.key} ${r.final ? 'FINAL' : 'DRAFT'}${r.oracle_build ? ` (oracle build ${r.oracle_build})` : ''} · ⚠️ ${utama} · ${Object.entries(c).map(([k, v]) => `${k.replace('TIKET_', '')} ${v}`).join(' · ')}`);
      }
      if (res.length) console.log('\nRincian: node scripts/test-report/replan-dampak.js <NNNN> · revisi: /imp.replan <NNNN>');
    }
    process.exit(res.length ? 10 : 0);
  }
  const key = (argv.find((a) => !a.startsWith('--')) || '').slice(0, 4);
  if (!/^\d{4}$/.test(key)) {
    console.error('Usage: replan-dampak.js <NNNN> [--json] | --all [--json]');
    process.exit(2);
  }
  const r = analyse(key);
  if (JSONOUT) console.log(JSON.stringify(r, null, 1));
  else printDetail(r);
  process.exit(r.error ? 2 : r.dampak.length ? 10 : 0);
}
