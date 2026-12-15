// Minimal .docx writer shared by /imp.laporan (scripts/laporan/gen.js) and /imp.userguide-docx
// (scripts/userguide/to-docx.js) — raw WordprocessingML zipped with jszip (already a dependency of
// exceljs/pptxgenjs), so no extra package is needed.
//
// Block model (both callers build an array of these):
//   { t: 'title' | 'subtitle' | 'center', text, italic? }   cover lines
//   { t: 'h', level: 1..4, text }                            heading (Heading1..4; 1–2 feed the table of contents)
//   { t: 'p', text, style?: 'Quote' | 'Caption' | 'Note', italic? }
//   { t: 'bullets', items: [text] }                         flat bullet list (kept for the test summary report)
//   { t: 'list', ordered, start?, items: [{ text, level, bullet? }] }  nesting level 0..2; each ordered list is its own
//        numbering instance starting at `start` (default 1); `bullet` = this item is a bullet inside an ordered list
//   { t: 'table', head: [..], rows: [[..] | { group }], widths?: [ratio], align?: ['l'|'r'|'c'], small?: bool }
//   { t: 'image', data: Buffer, ext: 'png' | 'jpeg', w, h, alt? }   w/h in pixels; scaled to the text width
//   { t: 'code', text } · { t: 'hr' } · { t: 'toc', levels? = '1-2' } · { t: 'pagebreak' } · { t: 'spacer', lines }
//   { t: 'section', landscape? }  ends the current section; following blocks use the requested orientation
//
// Inline text: **bold**, *italic* / _italic_, `code`, [text](https://…) (external link), [text](#anchor) → plain text.
// Cell text: '\n' = new paragraph.
//
// OOXML gotcha: element ORDER inside rPr / pPr / tcPr / settings must follow the schema, or Word refuses the file
// ("unreadable content") even though the XML is well-formed. Keep new properties in schema order.

// pnpm does not hoist jszip; load the copy pptxgenjs/exceljs already ship with (no extra dependency).
const JSZip = (() => {
  for (const host of ['pptxgenjs', 'exceljs']) {
    try {
      return require(require.resolve('jszip', { paths: [require.resolve(host)] }));
    } catch {
      /* try next */
    }
  }
  return require('jszip');
})();

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const FONT = 'Arial';
const MONO = 'Consolas';
const A4 = { w: 11906, h: 16838 };
const MARGIN = { top: 1418, right: 1418, bottom: 1418, left: 1701 }; // 2.5 cm / 3 cm left (binding)
const contentWidth = (landscape) => (landscape ? A4.h : A4.w) - MARGIN.left - MARGIN.right;
const contentHeight = (landscape) => (landscape ? A4.w : A4.h) - MARGIN.top - MARGIN.bottom;
const EMU_PER_TWIP = 635;
const EMU_PER_PX = 9525; // 96 dpi

/** Parse inline Markdown into [{ text, bold, italic, code, link }] segments. */
function inline(src) {
  const out = [];
  const push = (text, f) => text && out.push({ text, ...f });
  const walk = (s, f) => {
    // Earliest match wins; order of alternatives breaks ties (code before emphasis).
    const re = /`([^`]+)`|\*\*([^*]+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])|(?<![\w_])_([^_\s][^_]*?)_(?![\w_])/g;
    let last = 0;
    let m;
    while ((m = re.exec(s))) {
      push(s.slice(last, m.index), f);
      if (m[1] !== undefined) push(m[1], { ...f, code: true });
      else if (m[2] !== undefined) walk(m[2], { ...f, bold: true });
      else if (m[3] !== undefined) walk(m[3], { ...f, link: /^https?:\/\//.test(m[4]) ? m[4] : f.link });
      else if (m[5] !== undefined) walk(m[5], { ...f, italic: true });
      else walk(m[6], { ...f, italic: true });
      last = re.lastIndex;
    }
    push(s.slice(last), f);
  };
  walk(String(src ?? ''), {});
  return out;
}

function makeDoc() {
  // Per-document state: relationships (images, links), ordered-list instances, drawing ids.
  const rels = [];
  const media = [];
  const orderedNums = [];
  let drawingId = 0;
  const rel = (type, target, external) => {
    const id = `rId${rels.length + 10}`;
    rels.push({ id, type, target, external });
    return id;
  };

  function runs(text, base = {}) {
    return inline(text)
      .map((seg) => {
        const b = seg.bold || base.bold;
        const i = seg.italic || base.italic;
        const color = seg.link ? '1F5FAD' : base.color;
        const rPr = [
          seg.code ? `<w:rFonts w:ascii="${MONO}" w:hAnsi="${MONO}" w:cs="${MONO}"/>` : '',
          b ? '<w:b/>' : '',
          i ? '<w:i/>' : '',
          color ? `<w:color w:val="${color}"/>` : '', // schema order: rFonts, b, i, color, sz, u, shd
          base.size ? `<w:sz w:val="${base.size}"/><w:szCs w:val="${base.size}"/>` : '',
          seg.link ? '<w:u w:val="single"/>' : '',
          seg.code ? '<w:shd w:val="clear" w:color="auto" w:fill="EEF0F3"/>' : '',
        ].join('');
        const r = `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(seg.text)}</w:t></w:r>`;
        return seg.link ? `<w:hyperlink r:id="${rel('hyperlink', seg.link, true)}">${r}</w:hyperlink>` : r;
      })
      .join('');
  }

  const para = (inner, pPr = '') => `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${inner}</w:p>`;

  function image(b, landscape) {
    const idx = media.length + 1;
    const name = `img${idx}.${b.ext === 'jpeg' ? 'jpeg' : 'png'}`;
    media.push({ name, data: b.data });
    const rid = rel('image', `media/${name}`);
    let cx = Math.round(b.w * EMU_PER_PX);
    let cy = Math.round(b.h * EMU_PER_PX);
    const maxW = contentWidth(landscape) * EMU_PER_TWIP;
    const maxH = Math.round(contentHeight(landscape) * EMU_PER_TWIP * 0.8); // leave room for the caption
    const k = Math.min(1, maxW / cx, maxH / cy);
    cx = Math.round(cx * k);
    cy = Math.round(cy * k);
    const id = ++drawingId;
    const alt = esc(b.alt || '');
    return para(
      `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Gambar ${id}" descr="${alt}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="${name}" descr="${alt}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`,
      '<w:keepNext/><w:spacing w:before="120" w:after="40"/><w:jc w:val="center"/>',
    );
  }

  function table(b, landscape) {
    const cols = b.head.length;
    const total = contentWidth(landscape);
    const widths = b.widths && b.widths.length === cols ? scale(b.widths, total) : Array(cols).fill(Math.floor(total / cols));
    const size = b.small ? 16 : 18; // half-points: 8pt / 9pt
    const jc = (i) => ({ r: 'right', c: 'center' })[(b.align || [])[i]] || 'left';
    const cell = (text, i, header) =>
      `<w:tc><w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/>${header ? '<w:shd w:val="clear" w:color="auto" w:fill="DCE3EC"/>' : ''}<w:vAlign w:val="${header ? 'center' : 'top'}"/></w:tcPr>${String(
        text ?? '',
      )
        .split('\n')
        .map((line) => para(runs(line, { size, bold: header }), `<w:spacing w:before="20" w:after="20"/><w:jc w:val="${header ? 'center' : jc(i)}"/>`))
        .join('')}</w:tc>`;
    const border =
      '<w:top w:val="single" w:sz="4" w:color="8C96A3"/><w:left w:val="single" w:sz="4" w:color="8C96A3"/><w:bottom w:val="single" w:sz="4" w:color="8C96A3"/><w:right w:val="single" w:sz="4" w:color="8C96A3"/><w:insideH w:val="single" w:sz="4" w:color="8C96A3"/><w:insideV w:val="single" w:sz="4" w:color="8C96A3"/>';
    const head = `<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>${b.head.map((h, i) => cell(h, i, true)).join('')}</w:tr>`;
    const body = b.rows
      .map((r) => {
        // Group rows ({ group: 'text' }) span the whole table.
        if (!Array.isArray(r))
          return `<w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${total}" w:type="dxa"/><w:gridSpan w:val="${cols}"/><w:shd w:val="clear" w:color="auto" w:fill="F1F3F6"/></w:tcPr>${para(runs(r.group, { size, bold: true }), '<w:spacing w:before="20" w:after="20"/>')}</w:tc></w:tr>`;
        const cells = r.slice(0, cols);
        while (cells.length < cols) cells.push('');
        return `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cells.map((c, i) => cell(c, i, false)).join('')}</w:tr>`;
      })
      .join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/><w:tblBorders>${border}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths
      .map((w) => `<w:gridCol w:w="${w}"/>`)
      .join('')}</w:tblGrid>${head}${body}</w:tbl>${para('', '<w:spacing w:after="120"/>')}`;
  }

  function list(items, ordered, start = 1) {
    let listNum = 1; // numId 1 = bullets
    if (ordered) {
      listNum = orderedNums.length + 2;
      orderedNums.push({ id: listNum, start: Math.max(1, start || 1) });
    }
    return items
      .map((it) => {
        const lvl = Math.max(0, Math.min(2, it.level || 0));
        const numId = it.bullet ? 1 : listNum;
        return para(runs(it.text), `<w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="${lvl}"/><w:numId w:val="${numId}"/></w:numPr><w:jc w:val="both"/>`);
      })
      .join('');
  }

  const sectPr = (landscape, titlePg) =>
    `<w:sectPr><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="${landscape ? A4.h : A4.w}" w:h="${landscape ? A4.w : A4.h}"${landscape ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${MARGIN.top}" w:right="${MARGIN.right}" w:bottom="${MARGIN.bottom}" w:left="${MARGIN.left}" w:header="709" w:footer="709" w:gutter="0"/>${titlePg ? '<w:titlePg/>' : ''}</w:sectPr>`;

  function body(blocks) {
    let landscape = false;
    let first = true; // first section = cover: no footer on its first page
    const out = [];
    for (const b of blocks) {
      switch (b.t) {
        case 'title':
          out.push(para(runs(b.text, { bold: true, size: 40 }), '<w:spacing w:before="240" w:after="120"/><w:jc w:val="center"/>'));
          break;
        case 'subtitle':
          out.push(para(runs(b.text, { bold: true, size: 28 }), '<w:spacing w:after="120"/><w:jc w:val="center"/>'));
          break;
        case 'center':
          out.push(para(runs(b.text, { size: 22, italic: b.italic }), '<w:spacing w:after="80"/><w:jc w:val="center"/>'));
          break;
        case 'spacer':
          for (let i = 0; i < (b.lines || 1); i++) out.push(para(''));
          break;
        case 'h':
          out.push(para(runs(b.text), `<w:pStyle w:val="Heading${Math.min(4, b.level)}"/>`));
          break;
        case 'p':
          out.push(para(runs(b.text, { italic: b.italic }), b.style ? `<w:pStyle w:val="${b.style}"/>` : '<w:jc w:val="both"/>'));
          break;
        case 'bullets':
          out.push(list(b.items.map((text) => ({ text, level: 0 })), false));
          break;
        case 'list':
          out.push(list(b.items, b.ordered, b.start));
          break;
        case 'table':
          out.push(table(b, landscape));
          break;
        case 'image':
          out.push(image(b, landscape));
          break;
        case 'code':
          out.push(...String(b.text).split('\n').map((l) => `<w:p><w:pPr><w:pStyle w:val="Code"/></w:pPr><w:r><w:t xml:space="preserve">${esc(l)}</w:t></w:r></w:p>`));
          break;
        case 'hr':
          out.push(para('', '<w:pStyle w:val="Rule"/>'));
          break;
        case 'pagebreak':
          out.push(para('<w:r><w:br w:type="page"/></w:r>'));
          break;
        case 'toc':
          out.push(
            para(
              `<w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "${b.levels || '1-2'}" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>` +
                runs('Daftar isi dimuat saat dokumen dibuka (Word: klik kanan → Perbarui Bidang / Update Field).', { italic: true }) +
                '<w:r><w:fldChar w:fldCharType="end"/></w:r>',
            ),
          );
          break;
        case 'section':
          out.push(`<w:p><w:pPr>${sectPr(landscape, first)}</w:pPr></w:p>`);
          landscape = !!b.landscape;
          first = false;
          break;
        default:
          throw new Error(`Unknown block type: ${b.t}`);
      }
    }
    out.push(sectPr(landscape, first));
    return out.join('');
  }

  return { body, rels, media, orderedNums };
}

function scale(ws, total) {
  const sum = ws.reduce((a, b) => a + b, 0);
  const out = ws.map((w) => Math.floor((w / sum) * total));
  out[out.length - 1] += total - out.reduce((a, b) => a + b, 0);
  return out;
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${FONT}" w:hAnsi="${FONT}" w:cs="${FONT}" w:eastAsia="${FONT}"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:pageBreakBefore/><w:spacing w:before="0" w:after="200"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="1F3A5F"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1F3A5F"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading4"><w:name w:val="heading 4"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="3"/></w:pPr><w:rPr><w:b/><w:i/><w:color w:val="3C4654"/><w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/><w:ind w:left="720"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="8CA6C8"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="F2F5F9"/><w:spacing w:before="60" w:after="120"/><w:ind w:left="284" w:right="284"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="0" w:after="200"/><w:jc w:val="center"/></w:pPr><w:rPr><w:i/><w:color w:val="5A6472"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="EEF0F3"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="${MONO}" w:hAnsi="${MONO}" w:cs="${MONO}"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Rule"><w:name w:val="Horizontal Rule"/><w:basedOn w:val="Normal"/><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="C5CCD6"/></w:pBdr><w:spacing w:after="160" w:line="120" w:lineRule="exact"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:rPr><w:color w:val="5A6472"/><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TOC1"><w:name w:val="toc 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="8777"/></w:tabs><w:spacing w:after="60"/></w:pPr><w:rPr><w:b/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TOC2"><w:name w:val="toc 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="8777"/></w:tabs><w:spacing w:after="40"/><w:ind w:left="220"/></w:pPr></w:style>
</w:styles>`;

function numbering(orderedNums) {
  const lvls = (fmts) =>
    fmts
      .map(
        ([fmt, text], i) =>
          `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 + i * 360}" w:hanging="360"/></w:pPr></w:lvl>`,
      )
      .join('');
  const bullet = lvls([
    ['bullet', '•'],
    ['bullet', '◦'],
    ['bullet', '▪'],
  ]);
  const decimal = lvls([
    ['decimal', '%1.'],
    ['lowerLetter', '%2.'],
    ['lowerRoman', '%3.'],
  ]);
  const restart = (start) => [0, 1, 2].map((l) => `<w:lvlOverride w:ilvl="${l}"><w:startOverride w:val="${l ? 1 : start}"/></w:lvlOverride>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${bullet}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${decimal}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${orderedNums
    .map((n) => `<w:num w:numId="${n.id}"><w:abstractNumId w:val="1"/>${restart(n.start)}</w:num>`)
    .join('')}</w:numbering>`;
}

const footer = (text) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:pPr><w:pStyle w:val="Footer"/><w:tabs><w:tab w:val="right" w:pos="8787"/></w:tabs></w:pPr><w:r><w:t xml:space="preserve">${esc(text)}</w:t></w:r><w:r><w:tab/><w:t xml:space="preserve">Halaman </w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;

const REL_TYPE = {
  image: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image',
  hyperlink: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',
};

/** Build the .docx as a Buffer. meta = { title, subject, author, footer }. */
async function buildDocx(blocks, meta) {
  const doc = makeDoc();
  const bodyXml = doc.body(blocks);
  const zip = new JSZip();
  const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`,
  );
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`,
  );
  zip.file(
    'docProps/core.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(meta.title)}</dc:title><dc:subject>${esc(meta.subject)}</dc:subject><dc:creator>${esc(meta.author)}</dc:creator><dc:language>id-ID</dc:language><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`,
  );
  zip.file(
    'docProps/app.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>qa-kit scripts/lib/docx.js</Application></Properties>`,
  );
  const extraRels = doc.rels
    .map((r) => `<Relationship Id="${r.id}" Type="${REL_TYPE[r.type]}" Target="${esc(r.target)}"${r.external ? ' TargetMode="External"' : ''}/>`)
    .join('');
  zip.file(
    'word/_rels/document.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rIdNumbering" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/><Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>${extraRels}</Relationships>`,
  );
  zip.file('word/styles.xml', STYLES);
  zip.file('word/numbering.xml', numbering(doc.orderedNums));
  // updateFields: Word offers to refresh the TOC on open. Schema order: defaultTabStop → updateFields → compat.
  zip.file(
    'word/settings.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:defaultTabStop w:val="720"/><w:updateFields w:val="true"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`,
  );
  zip.file('word/footer1.xml', footer(meta.footer || meta.title));
  doc.media.forEach((m) => zip.file(`word/media/${m.name}`, m.data, { compression: 'STORE' })); // already compressed
  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${bodyXml}</w:body></w:document>`,
  );
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

module.exports = { buildDocx, inline };
