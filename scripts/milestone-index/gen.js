#!/usr/bin/env node
// Generate results/tests/MILESTONE-INDEX.md — pengelompokan test per milestone Sentric.
//
// Usage (dari root repo):
//   node scripts/milestone-index/gen.js            generate (berhenti kalau index diubah di luar script)
//   node scripts/milestone-index/gen.js --check    hanya laporkan ringkasan & test yang belum terpetakan
//   node scripts/milestone-index/gen.js --force    timpa walau index diubah di luar script (cek dulu isinya!)
//
// Data (data/): milestones.json & project-control.json (snapshot Sentric, refresh via import-sentric.js),
// test-pc-map.json ({"0001": "<id item PC>" | ["<id PC>", "<id PC>"] | "ms:<nama milestone>"}) — tambahkan test baru di sini.
// Array dipakai bila satu test mencakup beberapa item PC (mis. "Barcode Surat" + "Halaman Hasil Scan Barcode");
// milestone test mengikuti item PC pertama.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '../..');
const kitConfig = require('../lib/kit-config');
const SENTRIC_HOST = kitConfig.get('sentric.host', 'https://sentric.impstudio.id').replace(/\/+$/, '');
const PROJECT_NAMA = kitConfig.get('sentric.project_nama', kitConfig.config.app.nama);
const TESTS_DIR = path.join(ROOT, 'results/tests');
const OUT = path.join(TESTS_DIR, 'MILESTONE-INDEX.md');
const DATA = path.join(__dirname, 'data');
const STATE = path.join(DATA, '.last-output.sha256');
const args = new Set(process.argv.slice(2));

const readJson = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const milestones = readJson('milestones.json');
const pc = readJson('project-control.json');
const map = readJson('test-pc-map.json');
const tickets = fs.existsSync(path.join(DATA, 'tickets.json')) ? readJson('tickets.json') : {};
const subtasks = fs.existsSync(path.join(DATA, 'subtasks.json')) ? readJson('subtasks.json') : {};
const meta = fs.existsSync(path.join(DATA, 'sentric-meta.json')) ? readJson('sentric-meta.json') : {};
const pcById = Object.fromEntries(pc.map((i) => [i.id, i]));

// ['0122','0123','0124','0128'] → '0122–0124, 0128'
const toRanges = (ks) => {
  const out = [];
  for (const k of ks) {
    const last = out[out.length - 1];
    if (last && +k === +last[1] + 1) last[1] = k;
    else out.push([k, k]);
  }
  return out.map(([a, b]) => (a === b ? a : `${a}–${b}`)).join(', ');
};

const STATUS_ORDER =['backlog', 'todo', 'in_progress', 'in_review', 'done', 'arsip'];
const subtaskSummary = (kode) => {
  const subs = subtasks[kode]?.sub_tiket || [];
  if (!subs.length) return '—';
  const per = subs.reduce((a, s) => ((a[s.status] = (a[s.status] || 0) + 1), a), {});
  const order = (s) => (STATUS_ORDER.includes(s) ? STATUS_ORDER.indexOf(s) : STATUS_ORDER.length);
  const parts = Object.keys(per).sort((a, b) => order(a) - order(b)).map((s) => `${per[s]} ${s}`);
  return [`${subs.length} sub`, ...parts].join(' · ');
};

const ticketStatus = (kode) => {
  if (!kode) return '—';
  const t = tickets[kode];
  if (!t) return '⚠️ tidak ditemukan';
  if (t.status === 'arsip') return `🗄️ arsip: ${t.alasan} (beku ${t.status_beku})`;
  return t.status;
};

// --- baca test-report ---
const info = {};
for (const d of fs.readdirSync(TESTS_DIR).filter((d) => /^\d{4}-/.test(d))) {
  const f = path.join(TESTS_DIR, d, 'test-report.md');
  if (!fs.existsSync(f)) continue;
  const t = fs.readFileSync(f, 'utf8');
  const sec = (h) => ((t.match(new RegExp(`## ${h}[^\\n]*\\r?\\n(.+)`)) || [])[1] || '').trim();
  const st = sec('Status');
  const tiket = sec('Tiket').match(/\[#?([0-9A-Z]+)\]\((https?:[^)]+)\)/);
  // Banner status (baris "> ✅ FINAL …" / "> 📋 DRAFT …"): tanggal terbaru di dalamnya = kapan report terakhir disentuh.
  const banner = (t.split(/\r?\n/).slice(0, 8).find((l) => /^> .*(FINAL|DRAFT|IN PROGRESS)/.test(l)) || '');
  const bannerDates = banner.match(/\d{4}-\d{2}-\d{2}/g) || [];
  // Rujukan nomor PC di teks. "SPC#n@dd-mm" bertanggal = nomor historis yang sah; tanpa tanggal = dianggap nomor kini.
  const pcRefs = [...t.matchAll(/\bS?PC ?#(\d+)(@\d{2}-\d{2})?/g)];
  info[d.slice(0, 4)] = {
    dir: d,
    // Folder "<kode>-<slug>-test-arsip" = test plan sengaja dibekukan karena tiket acuannya diarsipkan di Sentric.
    arsip: d.endsWith('-arsip'),
    title: sec('TITLE NAME').replace(/^Testing menu /, '').replace(/\|/g, '/'),
    kodeTiket: tiket ? tiket[1] : null,
    refs: new Set([...t.matchAll(/ticket\/([0-9A-Z]+)\//g)].map((x) => x[1])),
    tiket: tiket ? `[${tiket[1]}](${tiket[2]})` : '—',
    // Hitung baris tabel Test Cases saja; rujukan TC test lain di teks tidak ikut terhitung.
    tc: new Set((t.match(/^\| TC\d+-[A-Z]+ \|/gm) || []).map((x) => x.slice(2, -2))).size,
    status: /DRAFT/i.test(st) ? 'DRAFT' : /FINAL/i.test(st) ? 'FINAL' : st || '?',
    reportDate: bannerDates.sort().pop() || null,
    pcRefsUndated: new Set(pcRefs.filter((m) => !m[2]).map((m) => +m[1])),
  };
}

// --- kelompokkan ---
const groups = Object.fromEntries(milestones.map((m) => [m.nama, []]));
const unmapped = [];
const byPc = {};
const pcTidakDikenal = []; // id di test-pc-map.json yang tidak ada di snapshot PC
for (const k of Object.keys(info).sort()) {
  const v = map[k];
  const ids = v && !(typeof v === 'string' && v.startsWith('ms:')) ? [].concat(v) : [];
  const ps = ids.map((id) => pcById[id]).filter(Boolean);
  ids.filter((id) => !pcById[id]).forEach((id) => pcTidakDikenal.push(`${k}: ${id}`));
  const p = ps[0] || null;
  const ms = p ? p.milestone : typeof v === 'string' && v.startsWith('ms:') ? v.slice(3) : null;
  if (!ms || !groups[ms]) {
    unmapped.push(k);
    continue;
  }
  groups[ms].push({ k, p, ps });
  for (const x of ps) (byPc[x.id] ||= []).push(k);
}

const sum = [];
const body = [];
let totT = 0;
let totTC = 0;
for (const [idx, m] of milestones.entries()) {
  const no = idx + 1;
  const rows = groups[m.nama];
  const tc = rows.reduce((a, r) => a + info[r.k].tc, 0);
  const pcN = pc.filter((i) => i.milestone === m.nama).length;
  const cov = new Set(rows.flatMap((r) => r.ps).filter((x) => x.milestone === m.nama).map((x) => x.id)).size;
  const per = m.mulai || m.selesai ? `${m.mulai || '—'} → ${m.selesai || '—'}` : '— (belum dijadwalkan)';
  totT += rows.length;
  totTC += tc;
  sum.push(`| ${no} | ${m.nama} | ${per} | ${m.progress}% | ${pcN} | ${pcN ? `${cov}/${pcN}` : '—'} | ${rows.length} | ${tc} |`);
  body.push(`\n## ${no}. ${m.nama}\n\nPeriode: ${per} · Progress control: ${m.progress}% · ${rows.length} test · ${tc} TC\n`);
  if (!rows.length) {
    body.push('_Belum ada test case untuk milestone ini._');
    continue;
  }
  body.push('| Kode | Test | Tiket Sentric | Status Sentric | Sub-task | PC # | Role | Sub Fitur (Project Control) | TC | Status |');
  body.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const { k, ps } of rows) {
    const i = info[k];
    const nomor = ps.map((x) => x.nomor).join(', ') || '—';
    const role = [...new Set(ps.map((x) => x.role))].join(', ') || '—';
    const sub = ps.map((x) => (x.sub_fitur || x.fitur).trim()).join(' + ') || '— (tidak ada item PC)';
    body.push(`| ${k} | [${i.title}](./${i.dir}/test-report.md) | ${i.tiket} | ${ticketStatus(i.kodeTiket)} | ${subtaskSummary(i.kodeTiket)} | ${nomor} | ${role} | ${sub} | ${i.tc} | ${i.status} |`);
  }
}

const covered = new Set(Object.keys(byPc));
const gap = pc.filter((i) => !covered.has(i.id));
const dup = Object.entries(byPc).filter(([, ks]) => ks.length > 1);
const empty = milestones.filter((m) => !groups[m.nama].length).map((m) => m.nama);
const noTiket = Object.keys(info).filter((k) => info[k].tiket === '—');
// Bagian "Parent Task & Sub-task": satu tabel per tiket test yang punya sub-task
const msOf = {};
milestones.forEach((m, i) => groups[m.nama].forEach((r) => (msOf[r.k] = `${i + 1}. ${m.nama}`)));
const parentTests = Object.keys(info).filter((k) => (subtasks[info[k].kodeTiket]?.sub_tiket || []).length);
const allSubs = parentTests.flatMap((k) => subtasks[info[k].kodeTiket].sub_tiket.map((s) => ({ k, s })));
const refBy = (kode) => Object.keys(info).filter((t) => info[t].refs.has(kode));
const subTanpaRujukan = allSubs.filter(({ s }) => !refBy(s.kode_tiket).length);
const subJudulBerubah = allSubs.filter(({ s }) => s.judul_lama);
const esc = (s) => String(s).replace(/\|/g, '/');
const parentSection = parentTests.length
  ? parentTests
      .map((k) => {
        const kode = info[k].kodeTiket;
        const subs = subtasks[kode].sub_tiket;
        const rows = subs.map((s) => {
          const by = refBy(s.kode_tiket);
          const notes = [];
          if (!by.length) notes.push('⚠️ belum dirujuk test mana pun');
          else if (!by.includes(k)) notes.push(`dirujuk test lain, bukan ${k}`);
          if (s.judul_lama) notes.push(`⚠️ judul berubah (${s.judul_berubah}); dulu: "${esc(s.judul_lama)}" — cek pemetaan TC`);
          return `| [${s.kode_tiket}](${SENTRIC_HOST}/ticket/${s.kode_tiket}/) | ${esc(s.judul)} | ${s.status} | ${by.join(', ') || '—'} | ${notes.join('; ') || '—'} |`;
        });
        return [
          `\n### ${kode} — test ${k} (${msOf[k] || '?'})\n`,
          `Status parent: ${ticketStatus(kode)} · Sub-task: ${subtaskSummary(kode)} · Belum dirujuk: ${subs.filter((s) => !refBy(s.kode_tiket).length).length}\n`,
          '| Sub-task | Judul | Status | Dirujuk di test | Catatan |',
          '|---|---|---|---|---|',
          ...rows,
        ].join('\n');
      })
      .join('\n')
  : '\n_Tidak ada tiket test yang punya sub-task._';
const belumDipindai =Object.keys(info).filter((k) => info[k].kodeTiket && tickets[info[k].kodeTiket] && !subtasks[info[k].kodeTiket]);
const tiketArsip =Object.keys(info).filter((k) => tickets[info[k].kodeTiket]?.status === 'arsip');
const tiketHilang = Object.keys(info).filter((k) => info[k].kodeTiket && !tickets[info[k].kodeTiket]);
const ticketCount = Object.values(info).reduce((a, i) => {
  const s = i.kodeTiket ? (tickets[i.kodeTiket]?.status ?? 'tidak ditemukan') : 'tanpa tiket';
  return (a[s] = (a[s] || 0) + 1), a;
}, {});
const pcLabel = (p) => `#${p.nomor} ${p.milestone} — ${p.role} — ${(p.sub_fitur || p.fitur).trim()}`;
const statusCount = Object.values(info).reduce((a, i) => ((a[i.status] = (a[i.status] || 0) + 1), a), {});
// --- Kecocokan Sentric ↔ test plan ---
// Setiap kategori: [kode, ikon, arti, tindakan]. Kode stabil — dipakai /imp.sumber & skill sumber-data-acuan.
const MISMATCH = [
  ['PC_DIHAPUS', '⚠️', 'Item PC yang dipetakan ke test sudah tidak ada di Project Control', 'Petakan ulang di `test-pc-map.json`; cek apakah fiturnya dihapus atau digabung'],
  ['TIKET_ARSIP', '⚠️', 'Tiket acuan test diarsipkan di Sentric (dibatalkan/duplikat/blocker/hold), test plan belum ditandai arsip', 'Putuskan: pertahankan test, ganti tiket acuan, atau tandai arsip (folder `…-test-arsip` + catatan 🗄️ ARSIP di banner & judul)'],
  ['ARSIP_TIKET_AKTIF', '⚠️', 'Test plan ditandai `-arsip` tetapi tiket acuannya tidak lagi berstatus arsip di Sentric', 'Tinjau ulang test plan, hapus akhiran `-arsip` & catatan 🗄️ ARSIP bila tiket dipakai lagi'],
  ['TIKET_HILANG', '⚠️', 'Tiket acuan test sudah dipindai tetapi tidak ditemukan di Sentric', 'Perbaiki "Tiket / Reference" di test-report'],
  ['TIKET_BELUM_DIPINDAI', '🟡', 'Tiket acuan test belum ada di snapshot (test baru / belum dipindai) — status & sub-task belum diketahui', 'Pindai `get_tiket_detail` lalu `import-sentric.js --tikets … --merge` dan `--subtasks`'],
  ['AC_BERUBAH', '⚠️', 'AC item PC berubah setelah test-report terakhir diperbarui', '`node scripts/milestone-index/pc-ac.js <kode>`, lalu `/imp.plan` ulang bila Expected terdampak'],
  ['TEST_TANPA_PEMETAAN', '⚠️', 'Test belum dipetakan ke item PC atau milestone', 'Tambahkan ke `test-pc-map.json`'],
  ['NOMOR_PC_USANG', '🟡', 'Test-report menyebut nomor PC tanpa tanggal yang tidak cocok dengan item terpetakan (nomor bergeser)', 'Ganti rujukan menjadi `SPC#<nomor kini>@dd-mm`'],
  ['SUBTASK_BELUM_DIRUJUK', '🟡', 'Sub-task tiket test belum dirujuk test-report mana pun', 'Tambahkan ke matriks sub-tiket test parent (bagian Parent Task & Sub-task)'],
  ['SUBTASK_JUDUL_BERUBAH', '🟡', 'Judul sub-task berubah sejak dipindai — lingkupnya mungkin dipakai ulang', 'Cek pemetaan TC untuk sub-task itu'],
  ['SIAP_EKSEKUSI', 'ℹ️', 'Tiket acuan sudah done/in_review tetapi test masih DRAFT', '`/imp.implement <kode>` (cek dulu akun & data uji)'],
  ['TEST_DIARSIP', 'ℹ️', 'Test plan sudah ditandai arsip (folder `…-test-arsip`) dan tiket acuannya memang diarsipkan atau sudah tidak ditemukan di Sentric', 'Tidak dieksekusi; pantau bila tiket diaktifkan kembali'],
];
const psOf = {};
for (const rows of Object.values(groups)) for (const r of rows) psOf[r.k] = r.ps;
const mm = Object.fromEntries(MISMATCH.map(([kode]) => [kode, []]));
for (const s of pcTidakDikenal) {
  const [k, id] = s.split(': ');
  mm.PC_DIHAPUS.push({ k, detail: `id \`${id}\`` });
}
for (const k of tiketArsip) {
  const t = tickets[info[k].kodeTiket];
  (info[k].arsip ? mm.TEST_DIARSIP : mm.TIKET_ARSIP).push({ k, detail: `${info[k].kodeTiket} — ${t.alasan}${t.catatan ? `: "${esc(t.catatan)}"` : ''} · test ${info[k].status}` });
}
for (const k of Object.keys(info).filter((k) => info[k].arsip && tickets[info[k].kodeTiket] && tickets[info[k].kodeTiket].status !== 'arsip'))
  mm.ARSIP_TIKET_AKTIF.push({ k, detail: `${info[k].kodeTiket} kini ${tickets[info[k].kodeTiket].status}` });
// subtasks.json berisi semua tiket yang pernah dipindai (termasuk found=false) → pembeda "hilang" vs "belum dipindai".
// A "-arsip" test whose scanned ticket no longer exists was frozen on purpose (e.g. superseded) → info, not a warning.
for (const k of tiketHilang) {
  if (!subtasks[info[k].kodeTiket]) mm.TIKET_BELUM_DIPINDAI.push({ k, detail: info[k].kodeTiket });
  else if (info[k].arsip) mm.TEST_DIARSIP.push({ k, detail: `${info[k].kodeTiket} — tiket tidak ditemukan di Sentric · test ${info[k].status}` });
  else mm.TIKET_HILANG.push({ k, detail: info[k].kodeTiket });
}
for (const k of unmapped) mm.TEST_TANPA_PEMETAAN.push({ k, detail: info[k].dir });
for (const k of Object.keys(info).sort()) {
  const i = info[k];
  const ps = psOf[k] || [];
  const acBaru = ps.filter((p) => p.ac_changed && (!i.reportDate || p.ac_changed > i.reportDate));
  if (acBaru.length) mm.AC_BERUBAH.push({ k, detail: `${acBaru.map((p) => `#${p.nomor} (AC berubah ${p.ac_changed})`).join(', ')} · report ${i.reportDate || '?'} · ${i.status}` });
  if (ps.length && i.pcRefsUndated.size && !ps.some((p) => i.pcRefsUndated.has(p.nomor))) {
    const disebut = [...i.pcRefsUndated].sort((a, b) => a - b);
    mm.NOMOR_PC_USANG.push({ k, detail: `disebut #${disebut.join(', #')} · kini #${ps.map((p) => p.nomor).join(', #')}` });
  }
  const st = tickets[i.kodeTiket]?.status;
  if (i.status === 'DRAFT' && !i.arsip && ['done', 'in_review'].includes(st)) mm.SIAP_EKSEKUSI.push({ k, detail: `${i.kodeTiket} ${st}` });
}
for (const { k, s } of subTanpaRujukan) mm.SUBTASK_BELUM_DIRUJUK.push({ k, detail: `${s.kode_tiket} (${s.status}) ${esc(s.judul)}` });
for (const { k, s } of subJudulBerubah) mm.SUBTASK_JUDUL_BERUBAH.push({ k, detail: `${s.kode_tiket}: "${esc(s.judul_lama)}" → "${esc(s.judul)}"` });
const mmPerlu = MISMATCH.filter(([kode, ikon]) => ikon !== 'ℹ️').reduce((a, [kode]) => a + mm[kode].length, 0);
const mmLine = `mismatch=${mmPerlu} ${MISMATCH.map(([kode]) => `${kode}=${mm[kode].length}`).join(' ')}`;
const testLink = (k) => (info[k] ? `[${k}](./${info[k].dir}/test-report.md)` : k);
const mmSection = [
  `Dihitung otomatis dari snapshot Sentric di \`scripts/milestone-index/data/\` dan isi test-report (banner, "Tiket / Reference", rujukan \`SPC#n\`). Perlu tindakan: **${mmPerlu}** · peluang eksekusi: **${mm.SIAP_EKSEKUSI.length}** · test diarsip: **${mm.TEST_DIARSIP.length}**. Item PC tanpa test ada di bagian Catatan.`,
  '',
  '| Kode | | Arti | Jumlah | Tindakan |',
  '|---|---|---|---|---|',
  ...MISMATCH.map(([kode, ikon, arti, tindakan]) => `| \`${kode}\` | ${ikon} | ${arti} | ${mm[kode].length} | ${tindakan} |`),
  ...MISMATCH.filter(([kode]) => mm[kode].length).flatMap(([kode, ikon, arti]) => [
    `\n### ${ikon} ${kode} (${mm[kode].length})\n`,
    '| Test | Detail |',
    '|---|---|',
    ...mm[kode].map(({ k, detail }) => `| ${testLink(k)} | ${detail} |`),
  ]),
].join('\n');

const summaryLine = `tests=${totT}/${Object.keys(info).length} tc=${totTC} unmapped=[${unmapped}] gap=${gap.length} dup=${dup.map((d) => d[1].join('&'))}`;

const jsonIdx = process.argv.indexOf('--mismatch-json');
if (jsonIdx > 0 && process.argv[jsonIdx + 1]) {
  // Untuk /imp.sumber: ringkasan & daftar ketidaksesuaian dalam bentuk data.
  const out = { generated: new Date().toISOString(), perlu_tindakan: mmPerlu, kategori: MISMATCH.map(([kode, ikon, arti, tindakan]) => ({ kode, ikon, arti, tindakan, jumlah: mm[kode].length, item: mm[kode] })) };
  fs.writeFileSync(process.argv[jsonIdx + 1], JSON.stringify(out, null, 2));
}

if (args.has('--check')) {
  console.log(summaryLine);
  console.log(mmLine);
  if (unmapped.length) console.log(`Tambahkan ke data/test-pc-map.json: ${unmapped.map((k) => info[k].dir).join(', ')}`);
  if (pcTidakDikenal.length) console.log(`id PC di test-pc-map.json tidak ada di snapshot: ${pcTidakDikenal.join(', ')}`);
  process.exit(unmapped.length ? 1 : 0);
}

const md = `# Pengelompokan Test Case per Milestone Sentric

> File ini **digenerate otomatis** oleh \`scripts/milestone-index/gen.js\` — jangan diedit manual, perubahan akan tertimpa. Lihat \`scripts/milestone-index/README.md\`.

Project: **${PROJECT_NAMA}** · Sumber: Sentric \`list_milestones\` (${milestones.length} milestone) + \`list_project_control\` (${meta.pc_truncated ? `${pc.length} dari ${meta.pc_total} item ⚠️ terpotong` : `${pc.length} item`}) · Diperbarui: ${new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16)} WIB

Setiap test dipetakan ke item Project Control (role + sub fitur). Nomor PC mengikuti penomoran Sentric saat pembaruan ini. Kolom **Tiket Sentric** = tiket utama (link pertama) di section "Tiket / Reference" tiap test-report. Folder test **tidak dipindahkan**, jadi kode test (\`0001\`, dst.) tetap bisa dipakai oleh \`/imp.*\`.

## Ringkasan

| No | Milestone | Periode | Progress | Item PC | PC tercover | Test | TC |
|---|---|---|---|---|---|---|---|
${sum.join('\n')}
| | **Total** | | | **${pc.length}** | **${covered.size}/${pc.length}** | **${totT}** | **${totTC}** |

Status test: ${Object.entries(statusCount).map(([s, n]) => `${s} ${n}`).join(' · ')}
Status Sentric tiket test: ${Object.entries(ticketCount).map(([s, n]) => `${s} ${n}`).join(' · ')}
Ketidaksesuaian Sentric ↔ test plan: **${mmPerlu}** perlu tindakan · ${mm.SIAP_EKSEKUSI.length} test siap dieksekusi · ${mm.TEST_DIARSIP.length} test diarsip (detail di bagian _Kecocokan Sentric ↔ Test Plan_)
${body.join('\n')}

## Kecocokan Sentric ↔ Test Plan

${mmSection}

## Parent Task & Sub-task

Tiket test yang di Sentric dipecah developer menjadi sub-task. Sub-task tidak dibuatkan test sendiri: cakupannya dilacak di test-report parent (atau test lain bila lingkupnya fitur lain). Ringkasan: ${parentTests.length} parent · ${allSubs.length} sub-task · ${subTanpaRujukan.length} belum dirujuk test · ${subJudulBerubah.length} judul berubah.
${parentSection}

## Catatan

- **Item Project Control tanpa test (${gap.length}):**
${gap.length ? gap.map((p) => `  - ${pcLabel(p)}`).join('\n') : '  - tidak ada'}
- **Satu item PC diuji lebih dari satu test:** ${dup.length ? dup.map(([id, ks]) => `${ks.join(' & ')} → PC #${pcById[id].nomor} (${(pcById[id].sub_fitur || '').trim()})`).join('; ') : 'tidak ada'}
${meta.pc_truncated ? `- ⚠️ **Data Project Control terpotong:** Sentric melaporkan ${meta.pc_total} item, tetapi \`list_project_control\` hanya mengembalikan ${meta.pc_loaded ?? pc.length} (batas server, tanpa paginasi; diambil ${meta.updated}).${meta.pc_loaded && pc.length > meta.pc_loaded ? ` ${pc.length - meta.pc_loaded} item lama di luar jendela baca dipertahankan dari snapshot sebelumnya (\`--merge\`; nomornya mungkin sudah bergeser).` : ''} ${meta.pc_total - pc.length} item tidak terbaca, jadi kolom "Item PC" / "PC tercover" dan daftar "Item Project Control tanpa test" belum lengkap.\n` : ''}- **Test dipetakan ke milestone tanpa item PC** (kolom PC # kosong): ${Object.entries(groups).map(([ms, rows]) => [ms, rows.filter((r) => !r.p).map((r) => r.k)]).filter(([, ks]) => ks.length).map(([ms, ks]) => `${ms} (${ks.length} test: ${toRanges(ks)})`).join('; ') || 'tidak ada'}.
- **Milestone tanpa test:** ${empty.join('; ') || 'tidak ada'}
${subTanpaRujukan.length || subJudulBerubah.length ? `- **Sub-task perlu ditindaklanjuti** (detail di bagian Parent Task & Sub-task): ${subTanpaRujukan.length} belum dirujuk test (${subTanpaRujukan.map(({ k, s }) => `${k}: ${s.kode_tiket}`).join(', ') || '-'}); ${subJudulBerubah.length} judul berubah (${subJudulBerubah.map(({ k, s }) => `${k}: ${s.kode_tiket}`).join(', ') || '-'})\n` : ''}${belumDipindai.length ? `- **Tiket test belum dipindai sub-task-nya** (kolom Sub-task belum pasti): ${belumDipindai.join(', ')}\n` : ''}${tiketArsip.length ? `- **Tiket test sudah diarsipkan di Sentric:** ${tiketArsip.map((k) => { const t = tickets[info[k].kodeTiket]; return `${k} → ${info[k].kodeTiket} (${t.alasan}${t.catatan ? `: "${t.catatan}"` : ''})`; }).join('; ')}\n` : ''}${mm.TIKET_HILANG.length ? `- **Tiket test tidak ditemukan di Sentric** (dihapus/kode salah — cek "Tiket / Reference" di test-report): ${mm.TIKET_HILANG.map(({ k }) => `${k} → ${info[k].kodeTiket}`).join('; ')}\n` : ''}${noTiket.length ? `- **Test tanpa link tiket di "Tiket / Reference":** ${noTiket.join(', ')}\n` : ''}${unmapped.length ? `- **Test belum terpetakan ke milestone:** ${unmapped.join(', ')}\n` : ''}`;

// --- guard: jangan timpa index yang diubah di luar script ---
if (fs.existsSync(OUT) && !args.has('--force')) {
  const current = sha(fs.readFileSync(OUT, 'utf8'));
  const last = fs.existsSync(STATE) ? fs.readFileSync(STATE, 'utf8').trim() : null;
  if (current !== last) {
    console.error(
      `BERHENTI: ${path.relative(ROOT, OUT)} ${last ? 'sudah diubah di luar gen.js sejak generate terakhir' : 'belum pernah digenerate oleh script ini'}.\n` +
        'Kemungkinan diedit manual atau oleh sesi lain. Periksa isinya, pindahkan perubahan yang perlu ke data/ atau gen.js,\n' +
        'lalu jalankan ulang dengan --force.',
    );
    process.exit(2);
  }
}

fs.writeFileSync(OUT, md);
fs.writeFileSync(STATE, sha(md) + '\n');
console.log(summaryLine);
