#!/usr/bin/env node
// Refresh snapshot Sentric di data/ dari output tool MCP (disimpan ke file JSON).
//
// Usage (dari root repo):
//   node scripts/milestone-index/import-sentric.js --pc <file>          output list_project_control
//   node scripts/milestone-index/import-sentric.js --milestones <file>  output list_milestones
//   node scripts/milestone-index/import-sentric.js --tikets <file> [--tikets <file> ...] [--arsip <file>]
//        output list_tikets (boleh beberapa file, mis. per status karena limit 100) + list_tiket_arsip;
//        data/tickets.json DIGANTI seluruhnya dari file-file ini, jadi sertakan semua bagian —
//        kecuali dengan --merge: status lama dipertahankan, kode tiket di file baru menimpa.
//   --pc <file> --allow-truncated   terima output PC yang terpotong server (limit 100, tanpa paginasi);
//        hanya boleh bila tidak ada item lama yang hilang. Jumlah item yang terlewat dicatat di data/sentric-meta.json
//        dan ditampilkan sebagai peringatan di MILESTONE-INDEX.
//   --pc <file> --allow-truncated --merge   seperti di atas, tetapi item lama yang tidak ada di output terpotong
//        DIPERTAHANKAN (dengan nomor lama, yang mungkin sudah bergeser) alih-alih berhenti. Item baru ditambahkan dan
//        nomor item yang terbaca diperbarui. Pakai bila item baru harus masuk sebelum seluruh item bisa dibaca ulang.
//
// Format yang diterima: [{type:'text', text:'{...}'}] (tool-result tersimpan), {"result":[...]}, {"items":[...]}, atau array.
// Item PC dipetakan via id, jadi penomoran ulang di Sentric tidak merusak test-pc-map.json.
// Item PC ikut menyimpan acceptance_criteria (+ acceptance_criteria_truncated) — sumber AC cadangan /imp.plan
// Langkah 2b saat AC tiket terpotong. Baca per test: node scripts/milestone-index/pc-ac.js <kode-test>.
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, 'data');
const argv = process.argv.slice(2);
const opts = (name) => argv.flatMap((a, i) => (a === name && argv[i + 1] ? [argv[i + 1]] : []));
const opt = (name) => opts(name)[0] || null;

function loadRaw(file) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  return Array.isArray(j) && j[0] && j[0].type === 'text' ? JSON.parse(j[0].text) : j;
}

function load(file, { allowTruncated = false } = {}) {
  const j = loadRaw(file);
  if (j && j.truncated && !allowTruncated) throw new Error(`${file}: output terpotong (truncated) — ulangi dengan limit lebih besar`);
  return Array.isArray(j) ? j : j.items || j.result;
}

const write = (f, v) => fs.writeFileSync(path.join(DATA, f), JSON.stringify(v, null, 2) + '\n');

// AC dari spreadsheet Project Control sering terbungkus kutip ("\"1. …\"") dan ber-CRLF.
const normAc = (s) => {
  const t = String(s ?? '').replace(/\r\n/g, '\n').trim();
  return (t.length >= 2 && t.startsWith('"') && t.endsWith('"') ? t.slice(1, -1) : t).trim();
};
const readOld = (f) => (fs.existsSync(path.join(DATA, f)) ? JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')) : []);

if (opt('--pc')) {
  const old = Object.fromEntries(readOld('project-control.json').map((i) => [i.id, i]));
  const raw = loadRaw(opt('--pc'));
  const allowTruncated = argv.includes('--allow-truncated');
  const today = new Date().toISOString().slice(0, 10);
  const pc = load(opt('--pc'), { allowTruncated })
    .map(({ id, nomor, milestone, milestone_id, role, modul, fitur, sub_fitur, acceptance_criteria, acceptance_criteria_truncated }) => {
      const item = { id, nomor, milestone, milestone_id, role, modul, fitur, sub_fitur };
      const prev = old[id] || {};
      if (acceptance_criteria === undefined) {
        // Output tanpa kolom AC (versi tool lama) → jangan hapus AC yang sudah tersimpan.
        for (const k of ['acceptance_criteria', 'acceptance_criteria_truncated', 'ac_updated', 'ac_changed']) if (k in prev) item[k] = prev[k];
        return item;
      }
      item.acceptance_criteria = normAc(acceptance_criteria);
      item.acceptance_criteria_truncated = !!acceptance_criteria_truncated;
      // Tanggal AC terakhir berubah — /imp.plan memakai ini untuk menilai kesegaran AC cadangan.
      item.ac_updated = prev.acceptance_criteria === item.acceptance_criteria && prev.ac_updated ? prev.ac_updated : today;
      // ac_changed hanya terisi bila AC yang SUDAH tersimpan berubah isinya (bukan saat pertama tercatat) —
      // gen.js memakainya untuk mendeteksi test-report yang lebih tua dari perubahan AC.
      const acBerubah = 'acceptance_criteria' in prev && prev.acceptance_criteria !== item.acceptance_criteria;
      if (acBerubah) item.ac_changed = today;
      else if (prev.ac_changed) item.ac_changed = prev.ac_changed;
      return item;
    })
    .sort((a, b) => a.nomor - b.nomor);
  // Hanya item yang sebelumnya SUDAH menyimpan AC — import pertama setelah fitur ini bukan "perubahan".
  const acChanged = pc.filter((i) => old[i.id] && 'acceptance_criteria' in old[i.id] && 'acceptance_criteria' in i && old[i.id].acceptance_criteria !== i.acceptance_criteria);
  const added = pc.filter((i) => !old[i.id]);
  const renum = pc.filter((i) => old[i.id] && old[i.id].nomor !== i.nomor);
  const gone = Object.values(old).filter((o) => !pc.some((i) => i.id === o.id));
  const merge = raw.truncated && argv.includes('--merge');
  if (raw.truncated && gone.length && !merge) {
    // Item lama tak ada di output terpotong: tidak bisa dibedakan antara "dihapus" dan "terpotong" → jangan timpa.
    console.error(`BERHENTI: output terpotong dan ${gone.length} item lama tidak ada di dalamnya; data lama dipertahankan. Pakai --merge untuk mempertahankannya.`);
    process.exit(2);
  }
  // --merge: item di luar jendela baca belum tentu dihapus, jadi disimpan apa adanya (nomor lama).
  const out = merge ? [...pc, ...gone].sort((a, b) => a.nomor - b.nomor) : pc;
  write('project-control.json', out);
  write('sentric-meta.json', { pc_total: raw.total ?? pc.length, pc_loaded: pc.length, pc_truncated: !!raw.truncated, updated: new Date().toISOString().slice(0, 10) });
  console.log(`project-control: ${pc.length}${raw.truncated ? ` dari ${raw.total} (TERPOTONG)` : ''} item · baru ${added.length} · nomor berubah ${renum.length} · ${merge ? 'dipertahankan' : 'hilang'} ${gone.length}`);
  for (const i of added) console.log(`  + #${i.nomor} ${i.milestone} — ${i.role} — ${i.sub_fitur}`);
  for (const o of gone) console.log(merge ? `  = #${o.nomor} ${o.milestone} — ${o.role} — ${o.sub_fitur} (tidak terbaca; nomor lama mungkin sudah bergeser)` : `  - #${o.nomor} ${o.milestone} — ${o.role} — ${o.sub_fitur} (cek test-pc-map.json!)`);
  const withAc = pc.filter((i) => i.acceptance_criteria);
  const acTrunc = pc.filter((i) => i.acceptance_criteria_truncated);
  console.log(`  AC: terisi ${withAc.length}/${pc.length} · terpotong ${acTrunc.length} · berubah sejak import lalu ${acChanged.length}`);
  for (const i of acChanged) console.log(`  ~ AC berubah #${i.nomor} ${i.sub_fitur} — DRAFT test yang memetakan item ini perlu dicek ulang`);
}

if (opt('--milestones')) {
  const ms = load(opt('--milestones')).map((m) => ({
    nama: m.nama,
    mulai: m.tanggal_mulai,
    selesai: m.tanggal_selesai,
    progress: m.progress_control,
  }));
  const oldNames = new Set(readOld('milestones.json').map((m) => m.nama));
  write('milestones.json', ms);
  console.log(`milestones: ${ms.length} · baru: ${ms.filter((m) => !oldNames.has(m.nama)).map((m) => m.nama).join('; ') || '-'}`);
}

if (opt('--tikets')) {
  // list_tikets dibatasi 100 item per panggilan: ambil per status lalu gabungkan di sini.
  const tickets = argv.includes('--merge') ? readOld('tickets.json') : {};
  for (const f of opts('--tikets')) for (const t of load(f, { allowTruncated: true })) tickets[t.kode_tiket] = { status: t.status };
  for (const f of opts('--arsip'))
    for (const t of load(f))
      tickets[t.kode_tiket] = { status: 'arsip', status_beku: t.status_beku, alasan: t.archived_reason_label || t.archived_reason, catatan: t.archived_note || '' };
  const sorted = Object.fromEntries(Object.keys(tickets).sort().map((k) => [k, tickets[k]]));
  write('tickets.json', sorted);
  const per = Object.values(sorted).reduce((a, t) => ((a[t.status] = (a[t.status] || 0) + 1), a), {});
  console.log(`tickets: ${Object.keys(sorted).length} · ${Object.entries(per).map(([s, n]) => `${s} ${n}`).join(' · ')}`);
}

if (opt('--subtasks')) {
  // Hasil pindai get_tiket_detail per tiket test: { "<kode>": { parent, sub_tiket: [{kode_tiket, judul, status, archived}] } }
  // Developer bisa memakai ulang sub-task untuk lingkup lain (judul berubah) → simpan judul lama sebagai peringatan.
  const raw = JSON.parse(fs.readFileSync(opt('--subtasks'), 'utf8'));
  const old = Array.isArray(readOld('subtasks.json')) ? {} : readOld('subtasks.json');
  const oldSub = Object.fromEntries(Object.values(old).flatMap((v) => v.sub_tiket || []).map((s) => [s.kode_tiket, s]));
  const today = new Date().toISOString().slice(0, 10);
  const out = {};
  for (const k of Object.keys(raw).sort()) {
    const v = raw[k];
    if (v.error) {
      if (old[k]) out[k] = old[k];
      continue;
    }
    out[k] = {
      parent: v.parent ? v.parent.kode_tiket || v.parent : null,
      sub_tiket: (v.sub_tiket || []).map((s) => {
        const prev = oldSub[s.kode_tiket];
        const sub = { kode_tiket: s.kode_tiket, judul: s.judul, status: s.archived ? 'arsip' : s.status, sejak: prev ? prev.sejak : today };
        if (prev && prev.judul !== s.judul) Object.assign(sub, { judul_lama: prev.judul, judul_berubah: today });
        else if (prev?.judul_lama) Object.assign(sub, { judul_lama: prev.judul_lama, judul_berubah: prev.judul_berubah });
        return sub;
      }),
    };
  }
  write('subtasks.json', out);
  const parents = Object.keys(out).filter((k) => out[k].sub_tiket.length);
  const baru = parents.flatMap((k) => out[k].sub_tiket.filter((s) => !oldSub[s.kode_tiket]).map((s) => `${k}/${s.kode_tiket}`));
  const ganti = parents.flatMap((k) => out[k].sub_tiket.filter((s) => s.judul_berubah === today).map((s) => `${k}/${s.kode_tiket}`));
  console.log(`subtasks: ${Object.keys(out).length} tiket dipindai · parent dengan sub-task: ${parents.map((k) => `${k} (${out[k].sub_tiket.length})`).join(', ') || '-'}`);
  console.log(`  sub-task baru: ${baru.join(', ') || '-'} · judul berubah: ${ganti.join(', ') || '-'}`);
}

if (!opt('--pc') && !opt('--milestones') && !opt('--tikets') && !opt('--subtasks')) {
  console.error('Usage: import-sentric.js [--pc <file>] [--milestones <file>] [--tikets <file> ... --arsip <file>] [--subtasks <file>]');
  process.exit(1);
}
