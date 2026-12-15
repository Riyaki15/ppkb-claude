#!/usr/bin/env node
// Generate results/dashboard/index.html — test monitoring dashboard (plans, results, bugs, trend).
//
// Usage (from repo root):
//   node scripts/dashboard/gen.js                     write results/dashboard/index.html (report links are relative)
//   node scripts/dashboard/gen.js --fragment <file>   also write an Artifact-ready fragment: no <html>/<head>/<body>,
//                                                     report links point to the GitLab branch
//
// Data comes from scripts/lib/qa-data.js (reports = TC status, devlog = bugs/tickets/run history).
// Any disagreement between the report and the devlog is listed in the "Sinkronisasi data" section.
const fs = require('fs');
const path = require('path');
const { collectQaData } = require('../lib/qa-data');
const kitConfig = require('../lib/kit-config');

const APP = kitConfig.config.app; // judul & label dari qa-kit.config.json
const EYEBROW = ['QA', [APP.instansi, APP.nama_pendek].filter(Boolean).join(' '), APP.label_environment].filter(Boolean).join(' · ');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'results/dashboard/index.html');

const argv = process.argv.slice(2);
const fragIdx = argv.indexOf('--fragment');
const FRAGMENT_OUT = fragIdx >= 0 ? argv[fragIdx + 1] : null;
if (fragIdx >= 0 && !FRAGMENT_OUT) {
  console.error('--fragment needs an output file path');
  process.exit(1);
}

const {
  SEGS,
  SEG_LABEL,
  BULAN,
  nf,
  pct,
  tgl,
  tglShort,
  esc,
  inlineMd,
  zero,
  addTo,
  executed,
  fmtResult,
  git,
  reports,
  byKey,
  milestones,
  msRows,
  susunan,
  finals,
  all,
  exec,
  p1,
  totalTc,
  execTc,
  bugs,
  bugOpen,
  extraTickets,
  synced,
  runs,
  lastRunDate,
  lastRunResult,
  trend,
  issues,
  devlogStatus,
} = collectQaData();

// ---------- links ----------
const remote = git('remote get-url origin');
const branch = git('branch --show-current');
const gitlabBase = remote && branch ? remote.replace(/\.git$/, '').replace(/^git@([^:]+):/, 'https://$1/') : null;
const reportHref = (dir, forArtifact) =>
  forArtifact
    ? gitlabBase
      ? `${gitlabBase}/-/blob/${branch}/results/tests/${dir}/test-report.md`
      : null
    : `../tests/${dir}/test-report.md`;
const ext = (href, label) => (href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${label}</a>` : label);

// ---------- rendering ----------
const now = new Date();
const wib = now.toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' });
const generatedLabel = `${tgl(wib.slice(0, 10))}, ${wib.slice(11, 16).replace(':', '.')} WIB`;

function stackBar(c, extraClass = '') {
  const tip = SEGS.filter((k) => c[k]).map((k) => `${SEG_LABEL[k]}: ${nf.format(c[k])}`).join('\n');
  const aria = SEGS.filter((k) => c[k]).map((k) => `${SEG_LABEL[k]} ${c[k]}`).join(', ');
  return `<div class="bar ${extraClass}" tabindex="0" role="img" aria-label="${esc(aria)}" data-tip="${esc(tip)}">${SEGS.filter((k) => c[k])
    .map((k) => `<span class="seg seg-${k}" style="flex-grow:${c[k]}"></span>`)
    .join('')}</div>`;
}

const legend = (keys) =>
  `<ul class="legend">${keys.map((k) => `<li><span class="sw seg-${k}"></span>${SEG_LABEL[k]}</li>`).join('')}</ul>`;

function niceStep(raw) {
  // Round a raw tick step up to 1, 2, 2.5 or 5 × 10^k so the y axis gets ~5 readable ticks.
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  const f = raw / pow;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * pow;
}

function trendChart() {
  if (!trend.length) return '<p class="empty">Belum ada riwayat run di devlog.</p>';
  // Label rules (keep text from colliding as the run history grows):
  // - band (column width) has a floor; the chart widens past the panel and scrolls instead of squeezing;
  // - y axis: ~5 "nice" ticks, never one tick per 100/200 units;
  // - date & value labels only on every k-th column counted back from the latest (latest always labelled),
  //   k chosen so a label never overlaps its neighbour; the full numbers stay in each column's tooltip.
  const n = trend.length;
  const MIN_BAND = 22;
  const LABEL_W = 48; // widest label ("4.412" bold / "25 Okt") at 12px, plus breathing room
  const m = { t: 28, r: 16, b: 34, l: 52 };
  const W = Math.max(1100, m.l + m.r + n * MIN_BAND); // ≈ panel width on desktop, so the chart fills it at ~1:1 scale
  const H = 280;
  const maxV = Math.max(...trend.map((d) => executed(d)));
  const step = niceStep(maxV / 5);
  const top = Math.ceil(maxV / step) * step || step;
  const y = (v) => m.t + (H - m.t - m.b) * (1 - v / top);
  const band = (W - m.l - m.r) / n;
  const bw = Math.min(56, band * 0.6);
  const every = Math.max(1, Math.ceil(LABEL_W / band));
  const labelled = (i) => (n - 1 - i) % every === 0;
  const ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
  const grid = ticks
    .map(
      (v) =>
        `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${nf.format(v)}</text>`,
    )
    .join('');
  const cols = trend
    .map((d, i) => {
      const x = m.l + band * i + (band - bw) / 2;
      let acc = 0;
      const rects = ['pass', 'fail', 'block']
        .filter((k) => d[k])
        .map((k) => {
          const y0 = y(acc);
          acc += d[k];
          const y1 = y(acc);
          const h = Math.max(0, y0 - y1 - 2); // 2px surface gap between stacked segments
          return `<rect class="seg-${k}" x="${x}" y="${y1}" width="${bw}" height="${h}" rx="2"/>`;
        })
        .join('');
      const total = executed(d);
      const tip = `${tgl(d.date)}\n${d.specs} spec dijalankan\nTotal: ${nf.format(total)}\nPass: ${nf.format(d.pass)}\nFail: ${nf.format(d.fail)}\nBlock: ${nf.format(d.block)}`;
      const labels = labelled(i)
        ? `<text class="val" x="${x + bw / 2}" y="${y(total) - 8}" text-anchor="middle">${nf.format(total)}</text>
        <text class="axis" x="${x + bw / 2}" y="${H - m.b + 20}" text-anchor="middle">${tglShort(d.date)}</text>`
        : '';
      return `<g class="col" tabindex="0" data-tip="${esc(tip)}" aria-label="${esc(tip.replace(/\n/g, ', '))}">
        <rect class="hit" x="${m.l + band * i}" y="${m.t}" width="${band}" height="${H - m.t - m.b}"/>
        ${rects}
        ${labels}
      </g>`;
    })
    .join('');
  // min-width = W: the viewBox is never squeezed (text stays 12px); narrower panels scroll instead.
  return `<svg class="trend" style="min-width:${W}px" viewBox="0 0 ${W} ${H}" role="img" aria-label="Jumlah test case Pass, Fail, dan Block per tanggal">${grid}${cols}</svg>`;
}

const sevChip = (s) => `<span class="chip sev-${esc(s.toLowerCase())}">${esc(s)}</span>`;
const STATUS_CLASS = { Open: 'st-open', 'Tampaknya diperbaiki': 'st-likely', Diperbaiki: 'st-fixed', Ditutup: 'st-closed', Dicabut: 'st-closed' };
const statusChip = (s) => `<span class="chip ${STATUS_CLASS[s] || ''}"><span class="dot"></span>${esc(s)}</span>`;
const tcStatus = (key, tc) => {
  if (!tc) return '<span class="muted">–</span>';
  const t = key ? byKey[key]?.tcs.get(tc) : null;
  // Plans can be renumbered (e.g. 0020 v4 restarted at TC01), so an old TC id may no longer exist.
  if (!t) return `${esc(tc)} <span class="muted">(nomor plan lama)</span>`;
  return `${esc(tc)} <span class="tcst tcst-${t.status}">${SEG_LABEL[t.status]}</span>`;
};
const modName = (key) => (key && byKey[key] ? byKey[key].name : '–');
// Template position of a test ("1. Master Data › Negara") — same order as the "Hasil per modul" table.
const groupOf = Object.fromEntries(susunan.flatMap((g) => g.rs.map((r) => [r.key, g])));
const groupLabel = (g) => (g.no ? `${g.no}. ${g.nama}` : g.nama);
const placeLabel = (key) => {
  const g = groupOf[key];
  if (!g) return '';
  return g.sublabel[key] ? `${groupLabel(g)} › ${g.sublabel[key]}` : groupLabel(g);
};

function render(forArtifact) {
  const kpis = [
    {
      label: 'Test plan dieksekusi',
      value: `${finals.length}<small> / ${reports.length}</small>`,
      note: `${pct(finals.length, reports.length)} plan sudah FINAL`,
      meter: finals.length / reports.length,
    },
    {
      label: 'Test case dijalankan',
      value: nf.format(execTc),
      note: `dari ${nf.format(totalTc)} TC di semua plan (${pct(execTc, totalTc)})`,
      meter: execTc / totalTc,
    },
    {
      label: 'Pass rate',
      value: pct(exec.pass, exec.pass + exec.fail),
      note: `${nf.format(exec.pass)} pass · ${nf.format(exec.fail)} fail (Block tidak dihitung)`,
    },
    { label: 'Block', value: nf.format(exec.block), note: `${pct(exec.block, execTc)} TC menunggu prasyarat` },
    {
      label: 'P1 lulus',
      value: pct(p1.pass, executed(p1)),
      note: `${nf.format(p1.pass)} dari ${nf.format(executed(p1))} TC prioritas P1 yang dijalankan`,
    },
    {
      label: 'Bug open',
      value: `${bugOpen}<small> / ${bugs.length}</small>`,
      note: `${bugs.filter((b) => !b.ticket && b.status === 'Open').length} belum bertiket · ${extraTickets.length} tiket bug lain`,
      alert: bugOpen > 0,
    },
  ];

  const kpiHtml = kpis
    .map(
      (k) => `<div class="kpi${k.alert ? ' kpi-alert' : ''}">
      <p class="kpi-label">${k.label}</p>
      <p class="kpi-value">${k.value}</p>
      ${k.meter !== undefined ? `<div class="meter" aria-hidden="true"><span style="width:${(k.meter * 100).toFixed(1)}%"></span></div>` : ''}
      <p class="kpi-note">${k.note}</p>
    </div>`,
    )
    .join('');

  const msHtml = msRows
    .map(
      (m) => `<div class="ms-row">
      <div class="ms-name">
        <strong>${esc(m.name)}</strong>
        <span class="muted">${m.meta?.mulai ? `${tglShort(m.meta.mulai)} – ${tgl(m.meta.selesai)}` : 'belum dijadwalkan'}</span>
      </div>
      <div class="ms-plan"><span class="num">${m.finals}</span>/<span class="num">${m.rs.length}</span> plan</div>
      ${stackBar(m.c)}
      <div class="ms-num num">${executed(m.c) ? `${nf.format(executed(m.c))} / ${nf.format(m.total)} TC` : `${nf.format(m.total)} TC`}</div>
    </div>`,
    )
    .join('');

  const modHtml = susunan
    .map(
      (g) => `<div class="ms-row${g.lain ? ' ms-row-lain' : ''}">
      <div class="ms-name">
        <strong>${esc(groupLabel(g))}</strong>
        <span class="muted">${g.subs.length ? `${g.subs.filter((x) => !x.lain).length} sub-modul` : `${g.rs.length} test plan`}${g.finals < g.rs.length ? ` · ${g.rs.length - g.finals} DRAFT` : ''}</span>
      </div>
      <div class="ms-plan"><span class="num">${g.finals}</span>/<span class="num">${g.rs.length}</span> plan</div>
      ${stackBar(g.c)}
      <div class="ms-num num">${executed(g.c) ? `${nf.format(executed(g.c))} / ${nf.format(g.total)} TC` : `${nf.format(g.total)} TC`}</div>
    </div>`,
    )
    .join('');

  // "Hasil per modul": FINAL specs grouped in template order (qa-kit.config.json → dashboard.susunan). A module or
  // sub-module without a FINAL plan still gets a (dimmed) row, so every template item stays visible.
  const specRow = (r, subName) => {
    const c = r.counts;
    const last = [lastRunDate[r.key], r.execDate].filter(Boolean).sort().pop();
    const renamed = subName && subName !== modName(r.key);
    const title = renamed ? subName : modName(r.key);
    const sub = renamed ? `${modName(r.key)} · ${r.milestone}` : r.milestone;
    return `<tr>
        <td class="num">${ext(reportHref(r.dir, forArtifact), r.key)}</td>
        <td><span class="cell-title">${esc(title)}</span><span class="muted cell-sub">${esc(sub)}</span></td>
        <td class="num">${r.byType.Positive}/${r.byType.Negative}/${r.byType['Edge Case']}</td>
        <td class="bar-cell">${stackBar(c, 'bar-sm')}</td>
        <td class="num">${c.pass}</td>
        <td class="num${c.fail ? ' is-fail' : ''}">${c.fail}</td>
        <td class="num">${c.block}</td>
        <td class="num">${pct(c.pass, c.pass + c.fail)}</td>
        <td class="num">${r.p1.pass}/${executed(r.p1)}</td>
        <td class="num">${tgl(last)}</td>
        <td>${r.ticket ? ext(r.ticket.url, esc(r.ticket.code)) : '–'}</td>
      </tr>`;
  };
  const NCOL = 11;
  const pendingRow = (name, rs) =>
    `<tr class="row-pending"><td class="num">${rs.length === 1 ? ext(reportHref(rs[0].dir, forArtifact), rs[0].key) : '–'}</td><td colspan="${NCOL - 1}"><span class="cell-title">${esc(name)}</span><span class="muted cell-sub">${rs.length ? `belum dieksekusi · ${rs.length} plan DRAFT · ${nf.format(rs.reduce((a, r) => a + r.total, 0))} TC${rs.length > 1 ? ` — ${rs.map((r) => ext(reportHref(r.dir, forArtifact), r.key)).join(', ')}` : ''}` : 'belum ada test plan'}</span></td></tr>`;
  const specBodies = susunan
    .map((g) => {
      const c = zero();
      g.rs.filter((r) => r.final).forEach((r) => addTo(c, r.counts));
      const head = `<tr class="grp"><th colspan="${NCOL}" scope="rowgroup"><span>${esc(groupLabel(g))}</span><span class="grp-meta">${g.finals}/${g.rs.length} plan FINAL${executed(c) ? ` · ${nf.format(c.pass)} pass · ${nf.format(c.fail)} fail · ${nf.format(c.block)} block` : ''}</span></th></tr>`;
      let rows;
      if (g.subs.length) {
        rows = g.subs
          .map((x) => {
            const fin = x.rs.filter((r) => r.final);
            const dr = x.rs.filter((r) => !r.final);
            const label = x.lain ? `${x.nama} (DRAFT)` : x.nama;
            return fin.map((r) => specRow(r, x.lain ? null : x.nama)).join('') + (dr.length || !x.rs.length ? pendingRow(label, dr) : '');
          })
          .join('');
      } else {
        const fin = g.rs.filter((r) => r.final);
        const dr = g.rs.filter((r) => !r.final);
        rows = fin.map((r) => specRow(r)).join('') + (dr.length ? pendingRow(fin.length ? 'Test plan lain' : g.nama, dr) : '');
      }
      return `<tbody>${head}${rows}</tbody>`;
    })
    .join('');

  const bugRows = [
    ...bugs.map(
      (b) => `<tr class="${b.status === 'Open' ? 'row-open' : ''}">
        <td class="num">#${b.no}</td>
        <td>${esc(modName(b.key))}${b.key && placeLabel(b.key) ? `<span class="muted cell-sub">${esc(placeLabel(b.key))}</span>` : ''}</td>
        <td>${inlineMd(b.summary)}</td>
        <td>${sevChip(b.severity)}</td>
        <td>${statusChip(b.status)}</td>
        <td class="nowrap">${b.key ? `${b.key} · ` : ''}${tcStatus(b.key, b.tc)}</td>
        <td>${
          b.ticket
            ? ext(b.ticket.url, esc(b.ticket.code))
            : b.status === 'Open'
              ? '<span class="chip st-none">Belum bertiket</span>'
              : '<span class="muted">tidak dibuat</span>'
        }</td>
      </tr>`,
    ),
    ...extraTickets.map(
      (x) => `<tr>
        <td class="num muted">–</td>
        <td>${esc(modName(x.key))}</td>
        <td>${inlineMd(x.summary)}</td>
        <td><span class="muted">–</span></td>
        <td><span class="muted">lihat Sentric</span></td>
        <td class="nowrap">${x.key ? `${x.key} · ` : ''}${tcStatus(x.key, x.tc)}</td>
        <td>${ext(x.url, esc(x.code))}</td>
      </tr>`,
    ),
  ].join('');

  const draftHtml = susunan
    .filter((m) => m.rs.some((r) => !r.final))
    .map((m) => {
      const ds = m.rs.filter((r) => !r.final);
      return `<details>
        <summary><span>${esc(groupLabel(m))}</span><span class="muted num">${ds.length} plan · ${nf.format(ds.reduce((a, r) => a + r.total, 0))} TC</span></summary>
        <ul class="draft-list">${ds
          .map(
            (r) =>
              `<li><span class="num">${ext(reportHref(r.dir, forArtifact), r.key)}</span><span>${esc(r.title)}</span><span class="muted num">${r.total} TC · P1 ${r.tcs.size ? [...r.tcs.values()].filter((t) => t.priority === 'P1').length : 0}</span></li>`,
          )
          .join('')}</ul>
      </details>`;
    })
    .join('');

  const issuesHtml = issues.length
    ? `<ul class="issues">${issues.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
    : '<p class="ok"><span class="dot"></span>Report, devlog, dan riwayat run saling cocok.</p>';

  const head = `<title>Monitor Uji ${esc(APP.nama_pendek)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Public+Sans:wght@400;500;600&display=swap">
<style>
/* Layout: one column of stacked panels — summary tiles, module progress (template order), milestone progress, trend, results per module, bugs, sync, backlog. */
:root {
  --bg: #f4f6f8; --surface: #ffffff; --surface-2: #eef1f4; --ink: #121820; --ink-2: #48525e; --muted: #737d88;
  --line: #dbe0e6; --accent: #1f4e79; --accent-soft: #e3ecf5;
  --pass: #0ca30c; --fail: #d03b3b; --block: #9a988f; --ready: #dfe3e8; --warn: #fab219;
  --font-display: "Archivo", "Segoe UI", system-ui, sans-serif;
  --font-body: "Public Sans", "Segoe UI", system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0e1215; --surface: #151a1f; --surface-2: #1c2228; --ink: #e7ebef; --ink-2: #b3bcc6; --muted: #8a939d;
    --line: #29313a; --accent: #8db8e4; --accent-soft: #1b2a3a;
    --block: #7d7c76; --ready: #2a3139; color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --bg: #0e1215; --surface: #151a1f; --surface-2: #1c2228; --ink: #e7ebef; --ink-2: #b3bcc6; --muted: #8a939d;
  --line: #29313a; --accent: #8db8e4; --accent-soft: #1b2a3a;
  --block: #7d7c76; --ready: #2a3139; color-scheme: dark;
}
* { box-sizing: border-box; }
body {
  margin: 0; background: var(--bg); color: var(--ink); font: 15px/1.5 var(--font-body);
  padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px));
  padding-block: 28px 48px;
}
.wrap { max-width: 1180px; margin: 0 auto; display: grid; gap: 28px; }
h1, h2 { font-family: var(--font-display); text-wrap: balance; margin: 0; }
h1 { font-size: clamp(1.7rem, 3.4vw, 2.3rem); font-weight: 800; letter-spacing: -0.01em; }
h2 { font-size: 1.15rem; font-weight: 700; }
p { margin: 0; }
a { color: var(--accent); text-underline-offset: 2px; }
a:focus-visible, [tabindex]:focus-visible, summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 3px; }
code { font: 0.86em ui-monospace, "Cascadia Mono", Consolas, monospace; background: var(--surface-2); padding: 0 4px; border-radius: 3px; }
.num, td.num { font-variant-numeric: tabular-nums; }
.muted { color: var(--muted); }
.eyebrow { font: 600 0.75rem/1 var(--font-body); letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent); }
header { display: grid; gap: 8px; padding-bottom: 20px; border-bottom: 1px solid var(--line); }
header .meta { color: var(--ink-2); max-width: 70ch; }

.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
.kpi { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 14px 16px; display: grid; gap: 6px; align-content: start; }
.kpi-label { font-size: 0.8rem; color: var(--ink-2); font-weight: 600; }
.kpi-value { font: 800 1.9rem/1.1 var(--font-display); font-variant-numeric: tabular-nums; }
.kpi-value small { font-size: 0.55em; color: var(--muted); font-weight: 700; }
.kpi-note { font-size: 0.8rem; color: var(--muted); }
.kpi-alert { border-color: color-mix(in srgb, var(--fail) 45%, var(--line)); }
.kpi-alert .kpi-value { color: var(--fail); }
.meter { height: 6px; background: var(--ready); border-radius: 3px; overflow: hidden; }
.meter span { display: block; height: 100%; background: var(--accent); border-radius: 3px; }

.panel { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 18px 20px; display: grid; gap: 14px; min-width: 0; }
.panel-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 16px; }
.panel-head p { color: var(--muted); font-size: 0.85rem; max-width: 70ch; }

.legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 0.8rem; color: var(--ink-2); }
.legend li { display: flex; align-items: center; gap: 6px; }
.sw { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
.seg-pass { background: var(--pass); fill: var(--pass); }
.seg-fail { background: var(--fail); fill: var(--fail); }
.seg-block { background: var(--block); fill: var(--block); }
.seg-ready { background: var(--ready); fill: var(--ready); }

.bar { display: flex; gap: 2px; height: 14px; border-radius: 4px; overflow: hidden; background: var(--surface); min-width: 0; cursor: default; }
.bar-sm { height: 10px; min-width: 90px; }
.seg { display: block; min-width: 2px; }

.ms-list { display: grid; gap: 4px; }
.ms-row { display: grid; grid-template-columns: minmax(0, 15rem) 5.5rem minmax(0, 1fr) 9rem; align-items: center; gap: 6px 16px; padding: 8px 0; border-top: 1px solid var(--line); }
.ms-row:first-child { border-top: 0; }
.ms-name { display: grid; min-width: 0; }
.ms-name strong { font-weight: 600; font-size: 0.92rem; }
.ms-name .muted { font-size: 0.78rem; }
.ms-plan { font-size: 0.85rem; color: var(--ink-2); }
.ms-num { font-size: 0.85rem; color: var(--ink-2); text-align: right; }

.trend-wrap { overflow-x: auto; }
.trend { width: 100%; height: auto; display: block; } /* min-width set inline from the column count; .trend-wrap scrolls below it */
.trend .grid { stroke: var(--line); stroke-width: 1; }
.trend .axis { fill: var(--muted); font: 12px var(--font-body); }
.trend .val { fill: var(--ink-2); font: 600 12px var(--font-body); font-variant-numeric: tabular-nums; }
.trend .hit { fill: transparent; }
.trend .col:hover .hit, .trend .col:focus-visible .hit { fill: var(--surface-2); }

.table-wrap { overflow-x: auto; margin-inline: -4px; }
table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
th { text-align: left; font-weight: 600; color: var(--ink-2); font-size: 0.76rem; letter-spacing: 0.03em; text-transform: uppercase; padding: 8px 8px; border-bottom: 1px solid var(--line); white-space: nowrap; }
td { padding: 8px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
tr:last-child td { border-bottom: 0; }
td.num, th.num { text-align: right; white-space: nowrap; }
td.bar-cell { vertical-align: middle; width: 16%; }
td.is-fail { color: var(--fail); font-weight: 700; }
.nowrap { white-space: nowrap; }
.cell-title { display: block; font-weight: 500; }
.cell-sub { display: block; font-size: 0.76rem; }
tr.row-open td:first-child { box-shadow: inset 3px 0 0 var(--fail); }
tr.grp th { text-transform: none; letter-spacing: 0; font: 700 0.92rem/1.3 var(--font-display); color: var(--ink); background: var(--surface-2); padding: 9px 10px; white-space: normal; }
tr.grp th span { display: inline-block; margin-right: 12px; }
tr.grp th .grp-meta { font: 500 0.78rem var(--font-body); color: var(--muted); margin-right: 0; }
tbody + tbody tr.grp th { border-top: 14px solid var(--surface); }
tbody tr:last-child td { border-bottom: 1px solid var(--line); }
tbody:last-child tr:last-child td { border-bottom: 0; }
tr.row-pending td { color: var(--muted); }
.ms-row-lain strong { color: var(--ink-2); }

.chip { display: inline-flex; align-items: center; gap: 6px; padding: 1px 8px; border-radius: 999px; font-size: 0.76rem; font-weight: 600; white-space: nowrap; background: var(--surface-2); color: var(--ink); }
.chip .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--muted); }
.st-open { background: color-mix(in srgb, var(--fail) 14%, var(--surface)); }
.st-open .dot { background: var(--fail); }
.st-likely { background: color-mix(in srgb, var(--warn) 20%, var(--surface)); }
.st-likely .dot { background: var(--warn); }
.st-fixed { background: color-mix(in srgb, var(--pass) 14%, var(--surface)); }
.st-fixed .dot { background: var(--pass); }
.st-closed .dot { background: var(--block); }
.st-none { color: var(--ink-2); }
.sev-medium, .sev-high, .sev-critical { background: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
.tcst { font-size: 0.74rem; font-weight: 600; padding: 0 6px; border-radius: 3px; border: 1px solid var(--line); }
.tcst-pass { border-color: color-mix(in srgb, var(--pass) 55%, var(--line)); }
.tcst-fail { border-color: var(--fail); }

.issues { margin: 0; padding-left: 1.2em; display: grid; gap: 4px; color: var(--ink-2); font-size: 0.9rem; }
.ok { display: flex; align-items: center; gap: 8px; color: var(--ink-2); }
.ok .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--pass); }

details { border-top: 1px solid var(--line); }
details:first-of-type { border-top: 0; }
summary { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; cursor: pointer; font-weight: 500; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary::before { content: "›"; color: var(--muted); margin-right: 8px; transition: transform 0.15s; display: inline-block; }
details[open] summary::before { transform: rotate(90deg); }
summary > span:first-child { flex: 1; }
.draft-list { list-style: none; margin: 0 0 10px; padding: 0 0 0 18px; display: grid; gap: 2px; font-size: 0.86rem; }
.draft-list li { display: grid; grid-template-columns: 3rem minmax(0, 1fr) auto; gap: 12px; padding: 3px 0; }

footer { color: var(--muted); font-size: 0.8rem; display: grid; gap: 4px; }

#tip { position: fixed; z-index: 20; pointer-events: none; background: var(--ink); color: var(--bg); font-size: 0.8rem; line-height: 1.45; padding: 7px 10px; border-radius: 6px; white-space: pre-line; max-width: 260px; box-shadow: 0 4px 14px rgb(0 0 0 / 0.18); font-variant-numeric: tabular-nums; }

@media (max-width: 760px) {
  .ms-row { grid-template-columns: minmax(0, 1fr) auto; }
  .ms-row .bar { grid-column: 1 / -1; }
  .ms-num { text-align: left; }
  .draft-list li { grid-template-columns: 3rem minmax(0, 1fr); }
  .draft-list li > :last-child { grid-column: 2; }
}
@media (prefers-reduced-motion: reduce) { summary::before { transition: none; } }
</style>`;

  const body = `<div class="wrap">
  <header>
    <p class="eyebrow">${esc(EYEBROW)}</p>
    <h1>Monitor Uji ${esc(APP.nama_pendek)}</h1>
    <p class="meta">Diperbarui ${generatedLabel} dari ${reports.length} test report dan devlog QA. Status test case diambil dari report; bug, tiket, dan riwayat run dari devlog.</p>
  </header>

  <section class="kpis" aria-label="Ringkasan">${kpiHtml}</section>

  <section class="panel" aria-labelledby="h-mod">
    <div class="panel-head">
      <h2 id="h-mod">Progres per modul</h2>
      ${legend(SEGS)}
    </div>
    <p class="muted">Urutan template laporan. Test ditempatkan menurut pemetaan milestone Sentric (MILESTONE-INDEX), kecuali yang disebut langsung di susunan.</p>
    <div class="ms-list">${modHtml}</div>
  </section>

  <section class="panel" aria-labelledby="h-ms">
    <div class="panel-head">
      <h2 id="h-ms">Progres per milestone</h2>
      ${legend(SEGS)}
    </div>
    <p class="muted">Acuan milestone Sentric — urutan &amp; jadwal dari Project Control.</p>
    <div class="ms-list">${msHtml}</div>
  </section>

  <section class="panel" aria-labelledby="h-trend">
    <div class="panel-head">
      <h2 id="h-trend">Tren hasil eksekusi</h2>
      ${legend(['pass', 'fail', 'block'])}
    </div>
    <p class="muted">Jumlah TC per tanggal, dihitung dari hasil terakhir tiap spec sampai tanggal itu (bagian Riwayat Run di devlog).</p>
    <div class="trend-wrap">${trendChart()}</div>
  </section>

  <section class="panel" aria-labelledby="h-spec">
    <div class="panel-head">
      <h2 id="h-spec">Hasil per modul</h2>
      <p>${finals.length} spec FINAL, dikelompokkan per modul sesuai urutan template laporan. Baris redup = modul/sub-modul yang belum dieksekusi. Pass rate = Pass ÷ (Pass + Fail).</p>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Spec</th><th>Modul · milestone</th><th class="num">P/N/E</th><th>Komposisi</th><th class="num">Pass</th><th class="num">Fail</th><th class="num">Block</th><th class="num">Pass rate</th><th class="num">P1 lulus</th><th class="num">Run terakhir</th><th>Tiket</th></tr></thead>
        ${specBodies}
      </table>
    </div>
  </section>

  <section class="panel" aria-labelledby="h-bug">
    <div class="panel-head">
      <h2 id="h-bug">Bug &amp; tiket Sentric</h2>
      <p>${bugs.length} bug bernomor (${bugOpen} open) dan ${extraTickets.length} tiket bug lain. Kolom TC menunjukkan status test case terkait di report terbaru.</p>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th class="num">No</th><th>Modul</th><th>Ringkasan</th><th>Severity</th><th>Status</th><th>TC terkait</th><th>Tiket</th></tr></thead>
        <tbody>${bugRows}</tbody>
      </table>
    </div>
  </section>

  <section class="panel" aria-labelledby="h-sync">
    <div class="panel-head">
      <h2 id="h-sync">Sinkronisasi data</h2>
      <p>Selisih antara report, devlog, dan riwayat run.</p>
    </div>
    ${issuesHtml}
  </section>

  <section class="panel" aria-labelledby="h-draft">
    <div class="panel-head">
      <h2 id="h-draft">Belum dieksekusi</h2>
      <p>${reports.length - finals.length} test plan masih DRAFT, dikelompokkan per modul sesuai susunan laporan.</p>
    </div>
    <div>${draftHtml}</div>
  </section>

  <footer>
    <p>Dibuat oleh <code>scripts/dashboard/gen.js</code>. Jalankan ulang setelah <code>/imp.run</code> atau <code>/imp.implement</code> untuk memperbarui angka.</p>
    <p>Susunan modul dari <code>qa-kit.config.json</code> → <code>dashboard.susunan</code>; milestone mengikuti pemetaan <code>scripts/milestone-index/data</code>.${gitlabBase ? ` Branch: ${esc(branch)}.` : ''}</p>
  </footer>
</div>
<div id="tip" role="tooltip" hidden></div>
<script>
(() => {
  // Wide trend chart: open scrolled to the latest run (right edge).
  document.querySelectorAll('.trend-wrap').forEach((w) => { w.scrollLeft = w.scrollWidth; });
  const tip = document.getElementById('tip');
  const show = (el, x, y) => {
    tip.textContent = el.getAttribute('data-tip');
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(x + 14, window.innerWidth - w - 8)) + 'px';
    tip.style.top = Math.max(8, y - h - 12 < 8 ? y + 18 : y - h - 12) + 'px';
  };
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el) show(el, e.clientX, e.clientY); else tip.hidden = true;
  });
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) { tip.hidden = true; return; }
    const r = el.getBoundingClientRect();
    show(el, r.left + r.width / 2, r.top);
  });
  document.addEventListener('focusout', () => { tip.hidden = true; });
  document.addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
})();
</script>`;

  return { head, body };
}

// ---------- write ----------
const local = render(false);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  `<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n${local.head}\n</head>\n<body>\n${local.body}\n</body>\n</html>\n`,
);
console.log(`written ${path.relative(ROOT, OUT)}`);
if (FRAGMENT_OUT) {
  const frag = render(true);
  fs.mkdirSync(path.dirname(path.resolve(FRAGMENT_OUT)), { recursive: true });
  fs.writeFileSync(FRAGMENT_OUT, `${frag.head}\n${frag.body}\n`);
  console.log(`written ${FRAGMENT_OUT}`);
}
console.log(
  JSON.stringify({
    plans: reports.length,
    final: finals.length,
    tc: totalTc,
    executedTc: execTc,
    ...{ pass: exec.pass, fail: exec.fail, block: exec.block },
    bugs: bugs.length,
    bugOpen,
    extraTickets: extraTickets.length,
    trendDates: trend.length,
    syncIssues: issues.length,
  }),
);
if (issues.length) issues.forEach((i) => console.log(`! ${i}`));
