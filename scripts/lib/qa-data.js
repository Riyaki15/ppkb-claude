// Shared QA data for the monitoring dashboard and the slide report.
//
// collectQaData() reads (never writes):
//   results/tests/*/test-report.md                         source of truth for TC status (Pass/Fail/Block/Ready to Test)
//   <devlog dari qa-kit.config.json>                       bugs, Sentric tickets, run history
//   scripts/milestone-index/data/*                         test → Sentric milestone mapping (same as MILESTONE-INDEX)
// and returns parsed reports, aggregates, bugs, run trend and a list of report/devlog disagreements (`issues`).
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const TESTS_DIR = path.join(ROOT, 'results/tests');
const kitConfig = require('./kit-config');
const DEVLOG = kitConfig.devlogPath();
const MS_DATA = path.join(ROOT, 'scripts/milestone-index/data');

function collectQaData() {
  const TYPES = ['Positive', 'Negative', 'Edge Case'];
  const STATUS_KEY = { Pass: 'pass', Fail: 'fail', Block: 'block' }; // anything else counts as "ready" (not run)
  const SEGS = ['pass', 'fail', 'block', 'ready'];
  const SEG_LABEL = { pass: 'Pass', fail: 'Fail', block: 'Block', ready: 'Belum dijalankan' };
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  // ---------- helpers ----------
  const nf = new Intl.NumberFormat('id-ID');
  const pctFmt = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pct = (a, b) => (b ? `${pctFmt.format((a / b) * 100)}%` : '–');
  const tgl = (iso) => (iso ? `${+iso.slice(8, 10)} ${BULAN[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}` : '–');
  const tglShort = (iso) => `${+iso.slice(8, 10)} ${BULAN[+iso.slice(5, 7) - 1]}`;
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const inlineMd = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '$1');
  const zero = () => ({ pass: 0, fail: 0, block: 0, ready: 0 });
  const addTo = (a, b) => SEGS.forEach((k) => (a[k] += b[k] || 0));
  const executed = (c) => c.pass + c.fail + c.block;
  const RESULT_RE = /(\d+) pass \/ (\d+) fail \/ (\d+) block/g;
  const lastResult = (s) => {
    const m = [...String(s).matchAll(RESULT_RE)].pop();
    return m ? { pass: +m[1], fail: +m[2], block: +m[3] } : null;
  };
  const sameResult = (a, b) => a.pass === b.pass && a.fail === b.fail && a.block === b.block;
  const fmtResult = (r) => `${r.pass}/${r.fail}/${r.block}`;
  const git = (cmd) => {
    try {
      return execSync(`git ${cmd}`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    } catch {
      return null;
    }
  };

  // ---------- reports ----------
  function parseReport(dir) {
    const text = fs.readFileSync(path.join(TESTS_DIR, dir, 'test-report.md'), 'utf8');
    const lines = text.split(/\r?\n/);
    // First banner line only: the IN PROGRESS banner's second line mentions "FINAL" ("Banner akan jadi ✅ FINAL").
    const banner = lines.slice(0, 8).find((l) => /FINAL —|DRAFT —|IN PROGRESS —/.test(l)) || '';
    const titleIdx = lines.indexOf('## TITLE NAME');
    const tcs = new Map();
    for (const l of lines) {
      if (!/^\| TC\d+-[PNE] /.test(l)) continue;
      const c = l.split('|').map((s) => s.trim());
      const n = c.length; // last cell is '' after the closing pipe
      const type = c[n - 5];
      // Some reports repeat TC ids in other tables (e.g. traceability); only the main TC table has a Type column.
      if (!TYPES.includes(type) || tcs.has(c[1])) continue;
      // feature/scenario = 2nd/3rd cells (Feature | Test Scenario) — used by the test summary report appendix.
      tcs.set(c[1], { id: c[1], type, status: STATUS_KEY[c[n - 4]] || 'ready', priority: c[n - 3], feature: c[2], scenario: c[3] });
    }
    const counts = zero();
    const p1 = zero();
    const byType = { Positive: 0, Negative: 0, 'Edge Case': 0 };
    for (const t of tcs.values()) {
      counts[t.status]++;
      byType[t.type]++;
      if (t.priority === 'P1') p1[t.status]++;
    }
    const gc = {};
    for (const k of ['Pass', 'Fail', 'Block']) {
      const m = text.match(new RegExp(`^\\| ${k} \\| (\\d+) \\|`, 'm'));
      gc[k.toLowerCase()] = m ? +m[1] : null;
    }
    const refSection = text.split('## Tiket / Reference')[1] || '';
    const ticket = refSection.match(/https:\/\/sentric\.impstudio\.id\/ticket\/([0-9A-Z]+)\//);
    return {
      dir,
      key: dir.slice(0, 4),
      final: /FINAL —/.test(banner),
      inProgress: /IN PROGRESS —/.test(banner),
      version: (banner.match(/version (\d+)/) || [])[1] || null,
      updated: (banner.match(/\((\d{4}-\d{2}-\d{2})/) || [])[1] || null,
      title: titleIdx >= 0 ? lines[titleIdx + 1].replace(/^Testing (menu )?/i, '').trim() : dir,
      execDate: (text.match(/\|\s*\*\*Execution Date\*\*\s*\|\s*(\d{4}-\d{2}-\d{2})/) || [])[1] || null,
      ticket: ticket ? { code: ticket[1], url: ticket[0] } : null,
      tcs,
      counts,
      p1,
      byType,
      total: tcs.size,
      gc,
    };
  }

  const reports = (fs.existsSync(TESTS_DIR) ? fs.readdirSync(TESTS_DIR) : [])
    .filter((d) => /^\d{4}-/.test(d) && fs.existsSync(path.join(TESTS_DIR, d, 'test-report.md')))
    .sort()
    .map(parseReport);
  const byKey = Object.fromEntries(reports.map((r) => [r.key, r]));

  // ---------- milestones ----------
  // Project tanpa Sentric belum punya data milestone: semua test masuk kelompok "tanpa milestone", jangan crash.
  const MS_EMPTY = { 'milestones.json': [], 'project-control.json': [], 'test-pc-map.json': {} };
  const readMs = (f) => (fs.existsSync(path.join(MS_DATA, f)) ? JSON.parse(fs.readFileSync(path.join(MS_DATA, f), 'utf8')) : MS_EMPTY[f]);
  const milestones = readMs('milestones.json');
  const pcById = Object.fromEntries(readMs('project-control.json').map((i) => [i.id, i]));
  const testPcMap = readMs('test-pc-map.json');
  const NO_MS = 'Belum terpetakan';
  const milestoneOf = (key) => {
    let v = testPcMap[key];
    if (Array.isArray(v)) v = v[0];
    if (!v) return NO_MS;
    if (v.startsWith('ms:')) return v.slice(3);
    return pcById[v]?.milestone || NO_MS;
  };
  reports.forEach((r) => (r.milestone = milestoneOf(r.key)));

  // Short module name from the folder slug ("0025-master-jenis-layanan-test" → "Jenis Layanan"), cased as in the
  // report title ("kbli" → "KBLI"). Titles alone are ambiguous ("Master Layanan: Master Jenis Layanan ...").
  const moduleName = (r) => {
    // "-test-arsip" = test plan frozen because its Sentric ticket was archived (see milestone-index gen.js).
    const words = r.dir.replace(/^\d{4}-/, '').replace(/-test(-arsip)?$/, '').split('-').filter((w) => !['master', 'data'].includes(w));
    if (!words.length) return r.title;
    const m = r.title.match(new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[\\s-]+'), 'i'));
    return m ? m[0] : words.map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
  };
  reports.forEach((r) => (r.name = moduleName(r)));

  // ---------- report layout (qa-kit.config.json → dashboard.susunan) ----------
  // Template order of the results report. Placement: explicit "test" key (module or sub) wins, then the module whose
  // "milestone" list holds the test's Sentric milestone, else the trailing "lainnya" group. Without config, the
  // layout falls back to one group per milestone (old behaviour) so other projects keep working.
  const layoutIssues = [];
  const layoutCfg = kitConfig.get('dashboard', {}) || {};
  const expandKeys = (list, where) =>
    (list || []).flatMap((s) => {
      const m = String(s).match(/^(\d{4})(?:-(\d{4}))?$/);
      if (!m) {
        layoutIssues.push(`Susunan laporan: "${s}" di ${where} bukan NNNN / NNNN-NNNN.`);
        return [];
      }
      const out = [];
      for (let n = +m[1]; n <= +(m[2] || m[1]); n++) out.push(String(n).padStart(4, '0'));
      return out.filter((k) => byKey[k] || (!m[2] && layoutIssues.push(`Susunan laporan: test ${k} di ${where} tidak ada di results/tests.`) && false));
    });
  const msNames = new Set(milestones.map((m) => m.nama));
  const groupsCfg = Array.isArray(layoutCfg.susunan) && layoutCfg.susunan.length
    ? layoutCfg.susunan
    : [...milestones.map((m) => m.nama), NO_MS].map((nama) => ({ nama, milestone: [nama] }));
  const SUB_LAIN = layoutCfg.sub_lain || 'Lainnya';
  const placed = {}; // key → { g, s } (s = sub index, -1 = module level)
  const groups = groupsCfg.map((g, gi) => {
    const where = `"${g.nama}"`;
    for (const ms of g.milestone || []) if (milestones.length && ms !== NO_MS && !msNames.has(ms)) layoutIssues.push(`Susunan laporan: milestone "${ms}" (${where}) tidak ada di data milestone Sentric.`);
    const claim = (k, s, w) => {
      if (placed[k]) layoutIssues.push(`Susunan laporan: test ${k} disebut dua kali (${w} dan "${groupsCfg[placed[k].g].nama}") — dipakai yang pertama.`);
      else placed[k] = { g: gi, s };
    };
    const subs = (g.sub || []).map((s, si) => {
      const keys = expandKeys(s.test, `${where} › "${s.nama}"`);
      keys.forEach((k) => claim(k, si, `${where} › "${s.nama}"`));
      return { nama: s.nama, keys };
    });
    const keys = expandKeys(g.test, where);
    keys.forEach((k) => claim(k, -1, where));
    return { no: gi + 1, nama: g.nama, milestone: g.milestone || [], keys, subs };
  });
  // Milestone fallback for every test without an explicit place.
  for (const r of reports) {
    if (placed[r.key]) continue;
    const gi = groups.findIndex((g) => g.milestone.includes(r.milestone));
    if (gi >= 0) placed[r.key] = { g: gi, s: -1 };
  }
  const summarize = (rs) => {
    const c = zero();
    rs.forEach((r) => addTo(c, r.counts));
    return { rs, c, total: rs.reduce((a, r) => a + r.total, 0), finals: rs.filter((r) => r.final).length };
  };
  // Order inside a module/sub: listed keys first (in config order), then the rest by test number.
  const ordered = (keys, rs) => [...rs].sort((a, b) => {
    const ia = keys.indexOf(a.key);
    const ib = keys.indexOf(b.key);
    return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib) || a.key.localeCompare(b.key);
  });
  const susunan = groups.map((g, gi) => {
    const mine = reports.filter((r) => placed[r.key]?.g === gi);
    const subs = g.subs.map((s, si) => ({ nama: s.nama, ...summarize(ordered(s.keys, mine.filter((r) => placed[r.key].s === si))) }));
    // Module-level tests follow the test number (explicit keys only decide placement); subs keep config order.
    const loose = ordered([], mine.filter((r) => placed[r.key].s === -1));
    // A module with subs shows its unplaced tests as a trailing "Lainnya" sub; without subs they are the module itself.
    if (subs.length && loose.length) subs.push({ nama: SUB_LAIN, lain: true, ...summarize(loose) });
    const rs = subs.length ? subs.flatMap((s) => s.rs) : loose;
    return { no: g.no, nama: g.nama, milestone: g.milestone, subs, ...summarize(rs) };
  });
  const rest = reports.filter((r) => !placed[r.key]);
  if (rest.length) susunan.push({ no: null, nama: layoutCfg.lainnya || 'Modul lain', milestone: [], subs: [], lain: true, ...summarize(rest) });
  for (const g of susunan) g.sublabel = Object.fromEntries(g.subs.flatMap((s) => s.rs.map((r) => [r.key, s.nama])));

  // ---------- devlog ----------
  // Project baru bisa belum punya devlog: anggap kosong (bug & riwayat run tidak tampil), jangan crash.
  const devlog = DEVLOG && fs.existsSync(DEVLOG) ? fs.readFileSync(DEVLOG, 'utf8') : '';
  const sections = devlog.split(/\r?\n(?=#{2,3} )/);
  const sectionOf = (heading) => (devlog.split(`\n## ${heading}`)[1] || '').split(/\r?\n## /)[0];
  const specKeyIn = (s) => (s.match(/\b(\d{4})-[a-z0-9-]+-test\b/) || [])[1] || null;
  const TC_RE = /\bTC\d+-[PNE]\b/;
  const sentricHost = kitConfig.get('sentric.host', 'https://sentric.impstudio.id').replace(/\/+$/, '');
  const TICKET_RE = new RegExp(`${sentricHost.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\/ticket\\/([0-9A-Z]+)\\/`);

  // "Test yang Dibuat": per-spec status cell (for sync check) and which spec mentions which bug number.
  const devlogStatus = {};
  const bugMention = {};
  for (const l of sectionOf('Test yang Dibuat').split(/\r?\n/)) {
    if (!/^\| \d+ \|/.test(l)) continue;
    const key = specKeyIn(l);
    if (!key) continue;
    const r = lastResult(l.split('|').slice(-2).join('|'));
    if (r) devlogStatus[key] = r;
    // "Bug #1–#4", "Bug #7, #8"
    for (const m of l.matchAll(/Bug #\d+(?:\s*(?:,|–|dan|&)\s*#\d+)*/g)) {
      for (const part of m[0].matchAll(/#(\d+)(?:–#(\d+))?/g)) {
        for (let n = +part[1]; n <= +(part[2] || part[1]); n++) bugMention[n] ??= key;
      }
    }
  }

  // "Sentric Sync": every bug ticket QA created, with its spec and TC.
  const synced = [];
  for (const s of sections) {
    const m = s.match(/^### (\d{4}-\d{2}-\d{2})[^\n]*Tiket bug → Sentric([^\n]*)/);
    const t = m && s.match(TICKET_RE);
    if (!t) continue;
    const title = (s.match(/[`"]\[BUG\]([^`"]*)[`"]/) || [])[1] || '';
    synced.push({
      date: m[1],
      code: t[1],
      url: t[0],
      key: (m[2].match(/\b(\d{4})\b/) || [])[1] || specKeyIn(s),
      tc: (m[2].match(TC_RE) || s.match(TC_RE) || [])[0] || null,
      summary: title.split(' - ').slice(2).join(' - ').trim() || title.trim(),
    });
  }
  const syncedByCode = Object.fromEntries(synced.map((x) => [x.code, x]));

  // "Bug Ditemukan": numbered bugs.
  const bugs = [];
  for (const s of sections) {
    const m = s.match(/^### Bug #(\d+) — ([^\n]*)/);
    if (!m) continue;
    const no = +m[1];
    // Some bugs have no "Status" label and state the outcome as "- ✅ **SELESAI — terverifikasi ...**".
    const statusLine = (s.match(/\*\*Status[^\n]*/) || s.match(/[^\n]*\*\*SELESAI[^\n]*/) || [''])[0];
    const noTicket = /belum (dibuat tiket|dilaporkan)|tidak pernah dibuat tiket/i.test(statusLine);
    // A status line may cite the ticket as a bare "#0013ZE"; take its URL from the Sentric Sync entry.
    const bare = (statusLine.match(/#([0-9A-Z]{6})\b/) || [])[1];
    const t = noTicket
      ? null
      : statusLine.match(TICKET_RE) ||
        // Not every ticket went through QA's Sentric Sync; the URL pattern is the same for all of them.
        (bare ? [syncedByCode[bare]?.url || `https://sentric.impstudio.id/ticket/${bare}/`, bare] : null);
    // Status vocabulary seen in the devlog (free text, Indonesian and English mixed):
    //   withdrawn — "dicabut", "bukan bug", "tidak berlaku", "catatan PO", or a struck-through heading "~~...~~"
    //   fixed     — "diperbaiki" / "fixed" / bold "**SELESAI" (but not "belum diperbaiki" / "tampaknya")
    //   likely    — "tampaknya sudah diperbaiki", or a retest that passed ("retest/uji ulang ... Pass")
    const heading = m[2];
    // Some bugs record the outcome as a quote right under the heading: "> ✅ **Dicabut 2026-11-12**: ...".
    const quote = s.split(/\r?\n/).filter((l) => l.startsWith('> ')).join(' ');
    const status =
      /\bdicabut\b|bukan bug|tidak berlaku|catatan PO/i.test(`${heading} ${statusLine} ${quote}`) || /^~~/.test(heading)
        ? 'Dicabut'
        : /closed|ditutup/i.test(statusLine)
          ? 'Ditutup'
          : /tampaknya sudah diperbaiki/i.test(statusLine)
            ? 'Tampaknya diperbaiki'
            : (/\b(diperbaiki|fixed)\b/i.test(statusLine) || /\*\*SELESAI/.test(statusLine)) && !/belum diperbaiki/i.test(statusLine)
              ? 'Diperbaiki'
              : /(retest|uji ulang)[^\n]*\bPass\b/i.test(statusLine)
                ? 'Tampaknya diperbaiki'
                : 'Open';
    const sync = t ? syncedByCode[t[1]] : null;
    bugs.push({
      no,
      summary: m[2].replace(/^~~|~~.*$/g, '').replace(/\s*\([^()]*\)\s*$/, '').trim(),
      severity: (s.match(/Severity[^\n]*?(Low|Medium|High|Critical)/) || [])[1] || '–',
      status,
      ticket: t ? { code: t[1], url: t[0] } : null,
      // Heading may name the spec only by its 4-digit key: "### Bug #16 — ... (0087, TC09-P/...)".
      key: specKeyIn(s) || ((m[2].match(/\((\d{4})\b/) || [])[1] in byKey ? m[2].match(/\((\d{4})\b/)[1] : null) || sync?.key || bugMention[no] || null,
      tc: (m[2].match(TC_RE) || s.match(TC_RE) || [])[0] || sync?.tc || null,
      // Every TC named in the heading ("TC26-P, TC27-P, TC31-P"; "TC09-P/TC11-P/TC24-E") — used by the sync check.
      tcs: [...new Set((m[2].match(new RegExp(TC_RE.source, 'g')) || []))],
      // QA wrote that the TC passes only because the trigger no longer occurs — not a stale status.
      unverified: /belum bisa diverifikasi/i.test(statusLine),
    });
  }
  const bugTicketCodes = new Set(bugs.filter((b) => b.ticket).map((b) => b.ticket.code));
  const extraTickets = synced.filter((x) => !bugTicketCodes.has(x.code));

  // "Riwayat Run": one row per run; the last "N pass / N fail / N block" in the result cell is the report state after it.
  const runs = sectionOf('Riwayat Run')
    .split(/\r?\n/)
    .filter((l) => /^\| 20\d\d-\d\d-\d\d/.test(l))
    .map((l, i) => {
      const c = l.split('|').map((x) => x.trim());
      return { i, date: c[1].slice(0, 10), key: (c[2].match(/^(\d{4})-/) || [])[1] || null, res: lastResult(c[3]) };
    })
    .filter((r) => r.key)
    .sort((a, b) => a.date.localeCompare(b.date) || a.i - b.i);
  const lastRunDate = {};
  const lastRunResult = {};
  for (const r of runs) {
    lastRunDate[r.key] = r.date;
    if (r.res) lastRunResult[r.key] = r.res;
  }
  const trend = [...new Set(runs.map((r) => r.date))].map((date) => {
    const latest = {};
    for (const r of runs) if (r.date <= date && r.res) latest[r.key] = r.res;
    const c = zero();
    Object.values(latest).forEach((x) => addTo(c, x));
    return { date, specs: Object.keys(latest).length, ...c };
  });

  // ---------- sync checks ----------
  const issues = [];
  for (const r of reports.filter((x) => x.final)) {
    const rows = r.counts;
    if (['pass', 'fail', 'block'].some((k) => r.gc[k] !== null && r.gc[k] !== rows[k])) {
      issues.push(
        `${r.key}: tabel "General Conclusion" di report (${fmtResult(r.gc)}) berbeda dengan status per TC (${fmtResult(rows)}).`,
      );
    }
    if (devlogStatus[r.key] && !sameResult(devlogStatus[r.key], rows)) {
      issues.push(
        `${r.key}: devlog bagian "Test yang Dibuat" mencatat ${fmtResult(devlogStatus[r.key])}, report ${fmtResult(rows)}.`,
      );
    }
    if (lastRunResult[r.key] && !sameResult(lastRunResult[r.key], rows)) {
      issues.push(`${r.key}: entri terakhir "Riwayat Run" di devlog ${fmtResult(lastRunResult[r.key])}, report ${fmtResult(rows)}.`);
    }
    if (!runs.some((x) => x.key === r.key)) issues.push(`${r.key}: report FINAL tetapi belum ada entri di "Riwayat Run" devlog.`);
  }
  // Open bug whose every linked TC (found in the current report) now passes → devlog status is probably stale.
  for (const b of bugs) {
    if (b.status !== 'Open' || b.unverified || !b.key || !byKey[b.key]) continue;
    const ids = (b.tcs.length ? b.tcs : [b.tc]).filter(Boolean);
    const found = ids.map((id) => byKey[b.key].tcs.get(id)).filter(Boolean);
    if (found.length && found.every((t) => t.status === 'pass')) {
      issues.push(`Bug #${b.no}: status Open di devlog tetapi TC terkait (${b.key} ${found.map((t) => t.id).join(', ')}) sudah Pass — perbarui baris Status.`);
    }
  }
  for (const b of bugs) if (!b.key) issues.push(`Bug #${b.no}: spec tidak bisa ditentukan dari devlog.`);
  issues.push(...layoutIssues);

  // ---------- aggregates ----------
  const finals = reports.filter((r) => r.final);
  const all = zero();
  const exec = zero();
  const p1 = zero();
  reports.forEach((r) => addTo(all, r.counts));
  finals.forEach((r) => {
    addTo(exec, r.counts);
    addTo(p1, r.p1);
  });
  const totalTc = reports.reduce((a, r) => a + r.total, 0);
  const execTc = finals.reduce((a, r) => a + r.total, 0);
  const bugOpen = bugs.filter((b) => b.status === 'Open').length;

  const msOrder = [...milestones.map((m) => m.nama), NO_MS];
  const msRows = msOrder
    .map((name) => {
      const rs = reports.filter((r) => r.milestone === name);
      const c = zero();
      rs.forEach((r) => addTo(c, r.counts));
      const meta = milestones.find((m) => m.nama === name);
      return { name, rs, c, total: rs.reduce((a, r) => a + r.total, 0), finals: rs.filter((r) => r.final).length, meta };
    })
    .filter((m) => m.rs.length);

  return { ROOT, SEGS, SEG_LABEL, BULAN, nf, pct, tgl, tglShort, esc, inlineMd, zero, addTo, executed, fmtResult, git, reports, byKey, milestones, msRows, susunan, layoutIssues, finals, all, exec, p1, totalTc, execTc, bugs, bugOpen, extraTickets, synced, runs, lastRunDate, lastRunResult, trend, issues, devlogStatus };
}

module.exports = { collectQaData, ROOT };
