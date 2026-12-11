/* ===== Printella Excel reports (used by the Cost Calculator, printella-calc.js) =====
   Makes real .xlsx files in the browser, with no library:
   - a Summary dashboard sheet (big totals, month / product / supplier tables, charts),
   - data sheets as Excel tables with filter buttons, live formulas and SUBTOTAL totals
     (totals follow the filter), conditional formatting and frozen headers.
   Formulas use plain ranges (rows 5 to 2000) so they also work in Google Sheets and Numbers,
   and every formula carries its value so phones that don't recalculate still show numbers. */
(() => {
'use strict';
const X = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const colL = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
const A1 = (c, r) => colL(c) + r;
const ABS = (sheet, c1, r1, c2, r2) => `${sheet}!$${colL(c1)}$${r1}` + (c2 === undefined ? '' : `:$${colL(c2)}$${r2}`);
const LAST = 2000; /* formulas look at data rows 5..LAST, so rows typed later are counted too */

/* ---- zip (stored, no compression) ---- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const [name, text] of files) {
    const nb = enc.encode(name), data = enc.encode(text), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 0x21, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
    parts.push(new Uint8Array(h.buffer), nb, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 0x21, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), nb);
    off += 30 + nb.length + data.length;
  }
  const size = central.reduce((s, a) => s + a.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

/* ---- Colors and number formats ---- */
const K = {
  ink: '1D3F3B', muted: '5E7C78', teal: 'A6DCD6', tealD: '4E9C93', tealL: 'EAF6F4', band: 'F3FAF9', line: 'D3EAE6',
  pink: 'F4A3B4', pinkL: 'FFF1F5', butter: 'FFF6D6', good: '2F8A5A', bad: 'C4374D', white: 'FFFFFF'
};
const CHART = ['6FC1B6', 'F4A3B4', 'FFD36B', 'B9A7E8', '9FCDEE', 'F7B7A3', 'A8D98A', 'D6CCC2', 'E8A0C8', '8FB8DE'];
const F = {
  peso: '"₱"#,##0.00;[Red]-"₱"#,##0.00;"₱"0.00',
  peso0: '"₱"#,##0;[Red]-"₱"#,##0;"₱"0',
  int: '#,##0', pct: '0%', date: 'mmm d, yyyy', month: 'mmm yyyy', buys: '#,##0" bought"'
};
const BUILTIN = { '#,##0': 3, '0%': 9 };

/* ---- Workbook builder ---- */
function Book() {
  const fonts = [], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
  const borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>'], numFmts = [], xfs = [], dxfs = [], cache = new Map();
  const put = (arr, x) => { let i = arr.indexOf(x); if (i < 0) { arr.push(x); i = arr.length - 1; } return i; };
  const fontX = o => `<font>${o.b ? '<b/>' : ''}${o.i ? '<i/>' : ''}<sz val="${o.sz || 11}"/><color rgb="FF${o.color || K.ink}"/><name val="Calibri"/><family val="2"/></font>`;
  put(fonts, fontX({}));
  const side = (n, st, c) => st ? `<${n} style="${st}"><color rgb="FF${c}"/></${n}>` : `<${n}/>`;
  function style(o = {}) {
    const key = JSON.stringify(o); if (cache.has(key)) return cache.get(key);
    const fontId = put(fonts, fontX(o));
    const fillId = o.fill ? put(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${o.fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
    let borderId = 0;
    if (o.box || o.under) {
      const b = o.box || [], u = o.under;
      borderId = put(borders, `<border>${side('left', b[0], b[1])}${side('right', b[0], b[1])}${side('top', b[0], b[1])}${side('bottom', u ? u[0] : b[0], u ? u[1] : b[1])}<diagonal/></border>`);
    }
    let numFmtId = 0;
    if (o.fmt) { numFmtId = BUILTIN[o.fmt] ?? (164 + put(numFmts, o.fmt)); }
    const al = o.h || o.wrap || o.indent || o.v !== false ? `<alignment${o.h ? ` horizontal="${o.h}"` : ''} vertical="${o.v || 'center'}"${o.wrap ? ' wrapText="1"' : ''}${o.indent ? ` indent="${o.indent}"` : ''}/>` : '';
    xfs.push(`<xf numFmtId="${numFmtId}" fontId="${fontId}" fillId="${fillId}" borderId="${borderId}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${al}</xf>`);
    const id = xfs.length; /* index 0 is the default xf, added on write */
    cache.set(key, id); return id;
  }
  function dxf(o) { return put(dxfs, `<dxf>${o.color ? `<font>${o.b ? '<b/>' : ''}<color rgb="FF${o.color}"/></font>` : ''}${o.fill ? `<fill><patternFill patternType="solid"><bgColor rgb="FF${o.fill}"/></patternFill></fill>` : ''}</dxf>`); }

  const strings = [], strIdx = new Map();
  const sst = s => { s = String(s); if (!strIdx.has(s)) { strIdx.set(s, strings.length); strings.push(s); } return strIdx.get(s); };
  const sheets = []; let tableN = 0, chartN = 0;

  function sheet(name, tab) {
    const S = { name, tab, rows: new Map(), heights: {}, widths: [], merges: [], cfs: [], tables: [], charts: [], freeze: 0, landscape: true, prio: 1 };
    S.cell = (c, r, v, st = 0) => { if (!S.rows.has(r)) S.rows.set(r, new Map()); S.rows.get(r).set(c, { v, st }); return S; };
    /* formula cell; v is the value shown until the spreadsheet recalculates */
    S.f = (c, r, f, v, st = 0) => S.cell(c, r, { f, v }, st);
    S.fill = (c1, c2, r, st) => { for (let c = c1; c <= c2; c++) { const row = S.rows.get(r); if (!row || !row.has(c)) S.cell(c, r, null, st); } return S; };
    S.merge = (c1, r1, c2, r2) => { S.merges.push(`${A1(c1, r1)}:${A1(c2, r2)}`); return S; };
    S.cf = rule => { S.cfs.push(rule(S.prio++)); return S; };
    S.table = (t) => { t.id = ++tableN; S.tables.push(t); return S; };
    S.chart = (from, to, xml) => { S.charts.push({ from, to, xml, id: ++chartN }); return S; };
    sheets.push(S); return S;
  }

  function sheetXml(S, si) {
    const rowsX = [...S.rows.keys()].sort((a, b) => a - b).map(r => {
      const cells = [...S.rows.get(r).entries()].sort((a, b) => a[0] - b[0]).map(([c, { v, st }]) => {
        const ref = A1(c, r), s = st ? ` s="${st}"` : '';
        if (v === null || v === undefined || v === '') return `<c r="${ref}"${s}/>`;
        if (typeof v === 'object') {
          const val = v.v;
          if (typeof val === 'string') return `<c r="${ref}"${s} t="str"><f>${X(v.f)}</f><v>${X(val)}</v></c>`;
          return `<c r="${ref}"${s}><f>${X(v.f)}</f>${typeof val === 'number' && isFinite(val) ? `<v>${Math.round(val * 1e6) / 1e6}</v>` : ''}</c>`;
        }
        if (typeof v === 'number') return `<c r="${ref}"${s}><v>${Math.round(v * 1e6) / 1e6}</v></c>`;
        return `<c r="${ref}"${s} t="s"><v>${sst(v)}</v></c>`;
      }).join('');
      const ht = S.heights[r] ? ` ht="${S.heights[r]}" customHeight="1"` : '';
      return `<row r="${r}"${ht}>${cells}</row>`;
    }).join('');
    const cols = S.widths.length ? `<cols>${S.widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : '';
    const pane = S.freeze ? `<pane ySplit="${S.freeze}" topLeftCell="A${S.freeze + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${S.freeze + 1}" sqref="A${S.freeze + 1}"/>` : '';
    const rels = [];
    const drawing = S.charts.length ? (rels.push(['drawing', `../drawings/drawing${si + 1}.xml`]), `<drawing r:id="rId${rels.length}"/>`) : '';
    const tparts = S.tables.length ? `<tableParts count="${S.tables.length}">${S.tables.map(t => (rels.push(['table', `../tables/table${t.id}.xml`]), `<tablePart r:id="rId${rels.length}"/>`)).join('')}</tableParts>` : '';
    const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><tabColor rgb="FF${S.tab}"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"${si === 0 ? ' tabSelected="1"' : ''} zoomScale="100">${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18" customHeight="1"/>${cols}<sheetData>${rowsX}</sheetData>${S.merges.length ? `<mergeCells count="${S.merges.length}">${S.merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}${S.cfs.join('')}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="${S.landscape ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/>${drawing}${tparts}</worksheet>`;
    return { xml, rels };
  }

  function write() {
    const files = [], ct = [];
    sheets.forEach((S, i) => {
      const { xml, rels } = sheetXml(S, i);
      files.push([`xl/worksheets/sheet${i + 1}.xml`, xml]);
      ct.push(`<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`);
      if (rels.length) files.push([`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.map(([t, target], k) => `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${t}" Target="${target}"/>`).join('')}</Relationships>`]);
      S.tables.forEach(t => {
        const ref = `${A1(t.c1, t.r1)}:${A1(t.c1 + t.cols.length - 1, t.r2)}`;
        files.push([`xl/tables/table${t.id}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="${t.id}" name="${t.name}" displayName="${t.name}" ref="${ref}" totalsRowShown="0"><autoFilter ref="${ref}"/><tableColumns count="${t.cols.length}">${t.cols.map((n, k) => `<tableColumn id="${k + 1}" name="${X(n)}"${t.calc && t.calc[k] ? `><calculatedColumnFormula>${X(t.calc[k])}</calculatedColumnFormula></tableColumn>` : '/>'}`).join('')}</tableColumns><tableStyleInfo name="TableStyleLight15" showFirstColumn="0" showLastColumn="0" showRowStripes="0" showColumnStripes="0"/></table>`]);
        ct.push(`<Override PartName="/xl/tables/table${t.id}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.table+xml"/>`);
      });
      if (S.charts.length) {
        const anchors = S.charts.map((ch, k) => `<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>${ch.from[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${ch.from[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>${ch.to[0]}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${ch.to[1]}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${k + 2}" name="Chart ${k + 1}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId${k + 1}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`).join('');
        files.push([`xl/drawings/drawing${i + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">${anchors}</xdr:wsDr>`]);
        files.push([`xl/drawings/_rels/drawing${i + 1}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${S.charts.map((ch, k) => `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart${ch.id}.xml"/>`).join('')}</Relationships>`]);
        ct.push(`<Override PartName="/xl/drawings/drawing${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`);
        S.charts.forEach(ch => { files.push([`xl/charts/chart${ch.id}.xml`, ch.xml]); ct.push(`<Override PartName="/xl/charts/chart${ch.id}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`); });
      }
    });
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${numFmts.length ? `<numFmts count="${numFmts.length}">${numFmts.map((f, k) => `<numFmt numFmtId="${164 + k}" formatCode="${X(f)}"/>`).join('')}</numFmts>` : ''}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="${borders.length}">${borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length + 1}"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="${dxfs.length}">${dxfs.join('')}</dxfs><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/></styleSheet>`;
    files.unshift(
      ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>${ct.join('')}</Types>`],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sheets.map((S, i) => `<sheet name="${X(S.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((S, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId${sheets.length + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/></Relationships>`],
      ['xl/styles.xml', styles]
    );
    /* shared strings last: every sheet has been written, so every string is known */
    files.push(['xl/sharedStrings.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strings.length}" uniqueCount="${strings.length}">${strings.map(s => `<si><t xml:space="preserve">${X(s)}</t></si>`).join('')}</sst>`]);
    return zip(files);
  }
  return { style, dxf, sheet, write };
}

/* ---- Charts ---- */
const txt = (sz, color, b) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="${sz}"${b ? ' b="1"' : ''}><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="Calibri"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr>`;
const titleX = t => `<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1300" b="1"><a:solidFill><a:srgbClr val="${K.ink}"/></a:solidFill></a:defRPr></a:pPr><a:r><a:rPr lang="en-US" sz="1300" b="1"><a:solidFill><a:srgbClr val="${K.ink}"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${X(t)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/>`;
const strCache = vals => `<c:strCache><c:ptCount val="${vals.length}"/>${vals.map((v, i) => `<c:pt idx="${i}"><c:v>${X(v)}</c:v></c:pt>`).join('')}</c:strCache>`;
const numCache = (vals, fmt) => `<c:numCache><c:formatCode>${X(fmt)}</c:formatCode><c:ptCount val="${vals.length}"/>${vals.map((v, i) => `<c:pt idx="${i}"><c:v>${Math.round((+v || 0) * 100) / 100}</c:v></c:pt>`).join('')}</c:numCache>`;
const fillX = c => `<c:spPr><a:solidFill><a:srgbClr val="${c}"/></a:solidFill><a:ln><a:noFill/></a:ln></c:spPr>`;
const space = body => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart>${body}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="9525"><a:solidFill><a:srgbClr val="${K.line}"/></a:solidFill></a:ln></c:spPr>${txt(1000, K.muted)}</c:chartSpace>`;
const dLbls = (fmt, pos) => `<c:dLbls><c:numFmt formatCode="${X(fmt)}" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${txt(900, K.ink, true)}${pos ? `<c:dLblPos val="${pos}"/>` : ''}<c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>`;
/* Category axis data: dates (cat.fmt + cat.nums) go as numbers so every app shows them as months. */
const catX = cat => cat.fmt && cat.nums ? `<c:cat><c:numRef><c:f>${cat.ref}</c:f>${numCache(cat.nums, cat.fmt)}</c:numRef></c:cat>` : `<c:cat><c:strRef><c:f>${cat.ref}</c:f>${strCache(cat.vals)}</c:strRef></c:cat>`;
/* Column (dir 'col') or horizontal bar (dir 'bar') chart. cat = {ref, vals}; series = [{name, ref, vals, color}] */
function barChart({ title, dir = 'col', cat, series, labels = false, legend = true }) {
  const horiz = dir === 'bar';
  const sers = series.map((s, i) => `<c:ser><c:idx val="${i}"/><c:order val="${i}"/><c:tx><c:v>${X(s.name)}</c:v></c:tx>${fillX(s.color)}<c:invertIfNegative val="0"/>${labels ? dLbls(F.peso0, 'outEnd') : ''}${catX(cat)}<c:val><c:numRef><c:f>${s.ref}</c:f>${numCache(s.vals, F.peso)}</c:numRef></c:val></c:ser>`).join('');
  const grid = `<c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E8F1EF"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>`;
  return space(`${titleX(title)}<c:plotArea><c:layout/><c:barChart><c:barDir val="${dir}"/><c:grouping val="clustered"/><c:varyColors val="0"/>${sers}<c:gapWidth val="${horiz ? 60 : 90}"/><c:overlap val="-8"/><c:axId val="5001"/><c:axId val="5002"/></c:barChart>`
    + `<c:catAx><c:axId val="5001"/><c:scaling><c:orientation val="${horiz ? 'maxMin' : 'minMax'}"/></c:scaling><c:delete val="0"/><c:axPos val="${horiz ? 'l' : 'b'}"/><c:numFmt formatCode="${X(cat.fmt || 'General')}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln w="9525"><a:solidFill><a:srgbClr val="${K.line}"/></a:solidFill></a:ln></c:spPr>${txt(1000, K.ink)}<c:crossAx val="5002"/><c:crosses val="autoZero"/><c:auto val="0"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>`
    + `<c:valAx><c:axId val="5002"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="${horiz ? 1 : 0}"/><c:axPos val="${horiz ? 'b' : 'l'}"/>${horiz ? '' : grid}<c:numFmt formatCode="${X(F.peso0)}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr>${txt(900, K.muted)}<c:crossAx val="5001"/><c:crosses val="${horiz ? 'max' : 'autoZero'}"/><c:crossBetween val="between"/></c:valAx>`
    + `<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>${legend ? `<c:legend><c:legendPos val="b"/><c:overlay val="0"/>${txt(1000, K.ink)}</c:legend>` : ''}`);
}
function doughnut({ title, cat, ser }) {
  const pts = cat.vals.map((_, i) => `<c:dPt><c:idx val="${i}"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="${CHART[i % CHART.length]}"/></a:solidFill><a:ln w="19050"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></c:spPr></c:dPt>`).join('');
  const lbl = `<c:dLbls><c:numFmt formatCode="0%" sourceLinked="0"/><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr>${txt(900, K.ink, true)}<c:showLegendKey val="0"/><c:showVal val="0"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/><c:showBubbleSize val="0"/><c:showLeaderLines val="0"/></c:dLbls>`;
  return space(`${titleX(title)}<c:plotArea><c:layout/><c:doughnutChart><c:varyColors val="1"/><c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:v>${X(ser.name)}</c:v></c:tx>${pts}${lbl}<c:cat><c:strRef><c:f>${cat.ref}</c:f>${strCache(cat.vals)}</c:strRef></c:cat><c:val><c:numRef><c:f>${ser.ref}</c:f>${numCache(ser.vals, F.peso)}</c:numRef></c:val></c:ser><c:firstSliceAng val="0"/><c:holeSize val="55"/></c:doughnutChart><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea><c:legend><c:legendPos val="r"/><c:overlay val="0"/>${txt(1000, K.ink)}</c:legend>`);
}

/* ---- Shared look ---- */
function looks(B) {
  const base = { v: 'center' };
  return {
    title: B.style({ b: true, sz: 22, color: K.ink }),
    sub: B.style({ i: true, sz: 10, color: K.muted, wrap: true, v: 'top' }),
    sec: B.style({ b: true, sz: 14, color: K.ink, under: ['medium', K.teal] }),
    secLine: B.style({ under: ['medium', K.teal] }),
    kLbl: B.style({ b: true, sz: 10, color: K.muted, fill: K.tealL, h: 'center', box: ['thick', K.white] }),
    kVal: fmt => B.style({ b: true, sz: 18, color: K.ink, fill: K.tealL, h: 'center', fmt, box: ['thick', K.white] }),
    kGood: fmt => B.style({ b: true, sz: 18, color: K.good, fill: K.tealL, h: 'center', fmt, box: ['thick', K.white] }),
    head: (h = 'left') => B.style({ b: true, sz: 11, color: K.ink, fill: K.teal, h, wrap: true, box: ['thin', K.white] }),
    cell: (fmt, h, extra = {}) => B.style({ ...base, ...extra, fmt, h, box: ['thin', K.line] }),
    total: (fmt, h) => B.style({ b: true, fill: K.pinkL, fmt, h, box: ['thin', 'F6CFDA'] }),
    hint: B.style({ i: true, sz: 10, color: K.muted, wrap: true, v: 'top' })
  };
}
const serial = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); const d = m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : Date.now(); return Math.round((d - Date.UTC(1899, 11, 30)) / 864e5); };
const monthSerial = s => serial(String(s || '').slice(0, 7) + '-01');
const monthName = ser => { const d = new Date(Date.UTC(1899, 11, 30) + ser * 864e5); return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }); };
const nice = () => new Date().toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' });
const sum = (a, f) => a.reduce((t, x) => t + (+f(x) || 0), 0);

function kpis(S, L, r, items) {
  items.forEach(([label, f, v, fmt, good], i) => {
    const c = 1 + i;
    S.cell(c, r, label, L.kLbl);
    S.f(c, r + 1, f, v, good ? L.kGood(fmt) : L.kVal(fmt));
  });
  S.heights[r] = 22; S.heights[r + 1] = 38;
}
function section(S, L, r, c1, c2, text) { S.cell(c1, r, text, L.sec); S.fill(c1 + 1, c2, r, L.secLine); S.heights[r] = 24; }

/* ======================= Orders report ======================= */
/* orders: [{date, product, customer, qty, parts:{materials, waste, power, effort, pack, other}, price, materials:[{name, price, pack, use, each}]}] */
function ordersReport(orders, user) {
  const B = Book(), L = looks(B);
  orders = orders.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const n = orders.length, R0 = 5, RN = R0 + n - 1, END = Math.max(RN, LAST);
  const sum_ = col => `SUM(Orders!$${col}$${R0}:$${col}$${END})`;
  const cost = o => sum(Object.values(o.parts), x => x), sell = o => o.price * o.qty;

  /* ---- Summary ---- */
  const S = B.sheet('Summary', K.pink);
  S.widths = [26, 15, 15, 16, 16, 16, 13, 3, 11, 11, 11, 11, 11, 11, 11, 11];
  S.cell(0, 1, 'Printella · My Orders', L.title).merge(0, 1, 6, 1); S.heights[1] = 38;
  S.cell(0, 2, `Made for @${user} on ${nice()}. Change a "Price per piece" (yellow) or Pieces in the Orders sheet and everything here updates, charts too.`, L.sub).merge(0, 2, 6, 2); S.heights[2] = 30;
  const P = sum(orders, o => o.qty), C = sum(orders, cost), Sa = sum(orders, sell);
  kpis(S, L, 4, [
    ['ORDERS', `COUNT(Orders!$A$${R0}:$A$${END})`, n, F.int],
    ['PIECES', sum_('E'), P, F.int],
    ['TOTAL PUHUNAN', sum_('L'), C, F.peso],
    ['SALES', sum_('O'), Sa, F.peso],
    ['PROFIT', sum_('P'), Sa - C, F.peso, true],
    ['PROFIT %', `IF(E5=0,0,F5/E5)`, Sa ? (Sa - C) / Sa : 0, F.pct, true]
  ]);
  /* by month */
  const months = [...new Set(orders.map(o => monthSerial(o.date)))].sort((a, b) => a - b);
  let r = 8; section(S, L, r, 0, 6, 'Month by month'); r++;
  ['Month', 'Orders', 'Pieces', 'Puhunan', 'Sales', 'Profit', 'Profit %'].forEach((h, c) => S.cell(c, r, h, L.head(c ? 'center' : 'left')));
  S.heights[r] = 22; const mH = r; r++;
  const mStart = r;
  const crit_ = (col, cell) => `Orders!$${col}$${R0}:$${col}$${END},${cell}`;
  months.forEach(ms => {
    const os = orders.filter(o => monthSerial(o.date) === ms), mc = sum(os, cost), msa = sum(os, sell);
    S.cell(0, r, ms, L.cell(F.month, 'left', { b: true }));
    S.f(1, r, `COUNTIFS(${crit_('B', '$A' + r)})`, os.length, L.cell(F.int, 'center'));
    S.f(2, r, `SUMIFS(Orders!$E$${R0}:$E$${END},${crit_('B', '$A' + r)})`, sum(os, o => o.qty), L.cell(F.int, 'center'));
    S.f(3, r, `SUMIFS(Orders!$L$${R0}:$L$${END},${crit_('B', '$A' + r)})`, mc, L.cell(F.peso));
    S.f(4, r, `SUMIFS(Orders!$O$${R0}:$O$${END},${crit_('B', '$A' + r)})`, msa, L.cell(F.peso));
    S.f(5, r, `E${r}-D${r}`, msa - mc, L.cell(F.peso, null, { b: true }));
    S.f(6, r, `IF(E${r}=0,0,F${r}/E${r})`, msa ? (msa - mc) / msa : 0, L.cell(F.pct, 'center'));
    r++;
  });
  const mEnd = r - 1;
  S.cell(0, r, 'Total', L.total(null, 'left'));
  [[1, F.int, 'center'], [2, F.int, 'center'], [3, F.peso], [4, F.peso], [5, F.peso]].forEach(([c, fmt, h]) => S.f(c, r, `SUM(${colL(c)}${mStart}:${colL(c)}${mEnd})`, [n, P, C, Sa, Sa - C][c - 1], L.total(fmt, h)));
  S.f(6, r, `IF(E${r}=0,0,F${r}/E${r})`, Sa ? (Sa - C) / Sa : 0, L.total(F.pct, 'center'));
  S.cf(p => `<conditionalFormatting sqref="F${mStart}:F${mEnd}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FF8FD3C9"/></dataBar></cfRule></conditionalFormatting>`);
  const mLabels = months.map(monthName);
  S.chart([8, mH - 2], [16, mH + Math.max(15, months.length + 4)], barChart({
    title: 'Puhunan, sales and profit by month',
    cat: { ref: ABS('Summary', 0, mStart, 0, mEnd), vals: mLabels, nums: months, fmt: F.month },
    series: [
      { name: 'Puhunan', ref: ABS('Summary', 3, mStart, 3, mEnd), vals: months.map(ms => sum(orders.filter(o => monthSerial(o.date) === ms), cost)), color: CHART[1] },
      { name: 'Sales', ref: ABS('Summary', 4, mStart, 4, mEnd), vals: months.map(ms => sum(orders.filter(o => monthSerial(o.date) === ms), sell)), color: CHART[0] },
      { name: 'Profit', ref: ABS('Summary', 5, mStart, 5, mEnd), vals: months.map(ms => { const os = orders.filter(o => monthSerial(o.date) === ms); return sum(os, sell) - sum(os, cost); }), color: CHART[2] }
    ]
  }));
  /* by product */
  const prods = [...new Set(orders.map(o => o.product || 'Order'))].map(name => {
    const os = orders.filter(o => (o.product || 'Order') === name); return { name, os, c: sum(os, cost), s: sum(os, sell) };
  }).sort((a, b) => (b.s - b.c) - (a.s - a.c));
  r = Math.max(r + 3, mH + Math.max(15, months.length + 4) + 2);
  section(S, L, r, 0, 6, 'Products (best profit first)'); r++;
  ['Product', 'Orders', 'Pieces', 'Puhunan', 'Sales', 'Profit', 'Profit %'].forEach((h, c) => S.cell(c, r, h, L.head(c ? 'center' : 'left')));
  S.heights[r] = 22; const pH = r; r++; const pStart = r;
  prods.forEach(pr => {
    S.cell(0, r, pr.name, L.cell(null, 'left', { b: true }));
    S.f(1, r, `COUNTIFS(${crit_('C', '$A' + r)})`, pr.os.length, L.cell(F.int, 'center'));
    S.f(2, r, `SUMIFS(Orders!$E$${R0}:$E$${END},${crit_('C', '$A' + r)})`, sum(pr.os, o => o.qty), L.cell(F.int, 'center'));
    S.f(3, r, `SUMIFS(Orders!$L$${R0}:$L$${END},${crit_('C', '$A' + r)})`, pr.c, L.cell(F.peso));
    S.f(4, r, `SUMIFS(Orders!$O$${R0}:$O$${END},${crit_('C', '$A' + r)})`, pr.s, L.cell(F.peso));
    S.f(5, r, `E${r}-D${r}`, pr.s - pr.c, L.cell(F.peso, null, { b: true }));
    S.f(6, r, `IF(E${r}=0,0,F${r}/E${r})`, pr.s ? (pr.s - pr.c) / pr.s : 0, L.cell(F.pct, 'center'));
    r++;
  });
  const pEnd = r - 1;
  S.cf(p => `<conditionalFormatting sqref="G${pStart}:G${pEnd} G${mStart}:G${mEnd}"><cfRule type="colorScale" priority="${p}"><colorScale><cfvo type="num" val="0"/><cfvo type="num" val="0.3"/><cfvo type="num" val="0.6"/><color rgb="FFF8C4CD"/><color rgb="FFFFF1B8"/><color rgb="FFBFE8CF"/></colorScale></cfRule></conditionalFormatting>`);
  const top = prods.slice(0, 10), tEnd = pStart + top.length - 1;
  S.chart([8, pH - 2], [16, pH + Math.max(14, top.length * 2 + 3)], barChart({
    title: 'Profit by product', dir: 'bar', labels: true, legend: false,
    cat: { ref: ABS('Summary', 0, pStart, 0, tEnd), vals: top.map(p => p.name) },
    series: [{ name: 'Profit', ref: ABS('Summary', 5, pStart, 5, tEnd), vals: top.map(p => p.s - p.c), color: CHART[0] }]
  }));
  /* materials */
  const mats = new Map();
  orders.forEach(o => o.materials.forEach(m => { const k = m.name || 'Material'; mats.set(k, (mats.get(k) || 0) + m.each * o.qty); }));
  const matList = [...mats.entries()].sort((a, b) => b[1] - a[1]);
  const nMat = sum(orders, o => o.materials.length);
  r = Math.max(r + 3, pH + Math.max(14, top.length * 2 + 3) + 2);
  section(S, L, r, 0, 6, 'Where your puhunan goes (materials)'); r++;
  ['Material', 'Used in orders', 'Cost', 'Share'].forEach((h, c) => S.cell(c, r, h, L.head(c ? 'center' : 'left')));
  S.heights[r] = 22; const tH = r; r++; const tStart = r; const matTotal = sum(matList, x => x[1]);
  const MR = `Materials!$C$${R0}:$C$${Math.max(R0 + nMat - 1, LAST)}`, MV = `Materials!$I$${R0}:$I$${Math.max(R0 + nMat - 1, LAST)}`;
  matList.forEach(([name, v]) => {
    S.cell(0, r, name, L.cell(null, 'left', { b: true }));
    S.f(1, r, `COUNTIFS(${MR},$A${r})`, orders.filter(o => o.materials.some(m => (m.name || 'Material') === name)).length, L.cell(F.int, 'center'));
    S.f(2, r, `SUMIFS(${MV},${MR},$A${r})`, v, L.cell(F.peso));
    S.f(3, r, `IF(SUM($C$${tStart}:$C$${tStart + matList.length - 1})=0,0,C${r}/SUM($C$${tStart}:$C$${tStart + matList.length - 1}))`, matTotal ? v / matTotal : 0, L.cell(F.pct, 'center'));
    r++;
  });
  const tEnd2 = r - 1;
  if (matList.length) {
    S.cf(p => `<conditionalFormatting sqref="C${tStart}:C${tEnd2}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FFF4A3B4"/></dataBar></cfRule></conditionalFormatting>`);
    const mt = matList.slice(0, 8), mtEnd = tStart + mt.length - 1;
    S.chart([8, tH - 2], [16, tH + 16], doughnut({ title: 'Materials cost', cat: { ref: ABS('Summary', 0, tStart, 0, mtEnd), vals: mt.map(m => m[0]) }, ser: { name: 'Cost', ref: ABS('Summary', 2, tStart, 2, mtEnd), vals: mt.map(m => m[1]) } }));
  }

  /* ---- Orders ---- */
  const O = B.sheet('Orders', K.teal);
  const head = ['Date', 'Month', 'Product', 'Customer', 'Pieces', 'Materials', 'Waste', 'Electricity', 'Effort', 'Packaging', 'Delivery & other', 'Total puhunan', 'Puhunan per piece', 'Price per piece', 'Order total', 'Profit', 'Profit %'];
  O.widths = [14, 11, 28, 20, 9, 12, 10, 11, 10, 11, 13, 14, 13, 13, 14, 13, 10];
  O.cell(0, 1, 'Orders', L.title).merge(0, 1, 8, 1); O.heights[1] = 34;
  O.cell(0, 2, 'Tip: tap ▼ on a title to sort or filter. The pink TOTAL row adds up only what you see. Yellow cells are yours to change: type a new price or pieces and the profit updates.', L.sub).merge(0, 2, 16, 2); O.heights[2] = 30;
  O.cell(0, 3, 'TOTAL', L.total(null, 'left'));
  O.f(1, 3, `SUBTOTAL(103,A${R0}:A${END})`, n, L.total('#,##0" orders"', 'left')).merge(1, 3, 3, 3); O.fill(2, 3, 3, L.total());
  const subt = (c, v, fmt, h) => O.f(c, 3, `SUBTOTAL(109,${colL(c)}${R0}:${colL(c)}${END})`, v, L.total(fmt, h));
  subt(4, P, F.int, 'center');
  ['materials', 'waste', 'power', 'effort', 'pack', 'other'].forEach((k, i) => subt(5 + i, sum(orders, o => o.parts[k]), F.peso));
  subt(11, C, F.peso); O.f(12, 3, `IF(E3=0,0,L3/E3)`, P ? C / P : 0, L.total(F.peso)); O.fill(13, 13, 3, L.total());
  subt(14, Sa, F.peso); subt(15, Sa - C, F.peso); O.f(16, 3, `IF(O3=0,0,P3/O3)`, Sa ? (Sa - C) / Sa : 0, L.total(F.pct, 'center'));
  O.heights[3] = 24;
  head.forEach((h, c) => O.cell(c, 4, h, L.head(c >= 4 ? 'center' : 'left'))); O.heights[4] = 34; O.freeze = 4;
  const inp = (fmt, h) => L.cell(fmt, h, { fill: K.butter });
  orders.forEach((o, i) => {
    const r = R0 + i, ds = serial(o.date), c = cost(o), s = sell(o);
    O.cell(0, r, ds, L.cell(F.date, 'left'));
    O.f(1, r, `DATE(YEAR(A${r}),MONTH(A${r}),1)`, monthSerial(o.date), L.cell(F.month, 'left'));
    O.cell(2, r, o.product || 'Order', L.cell(null, 'left', { b: true }));
    O.cell(3, r, o.customer || '', L.cell(null, 'left'));
    O.cell(4, r, o.qty, inp(F.int, 'center'));
    ['materials', 'waste', 'power', 'effort', 'pack', 'other'].forEach((k, j) => O.cell(5 + j, r, Math.round(o.parts[k] * 100) / 100, L.cell(F.peso)));
    O.f(11, r, `SUM(F${r}:K${r})`, c, L.cell(F.peso, null, { b: true }));
    O.f(12, r, `IF(E${r}=0,0,L${r}/E${r})`, o.qty ? c / o.qty : 0, L.cell(F.peso));
    O.cell(13, r, o.price, inp(F.peso));
    O.f(14, r, `E${r}*N${r}`, s, L.cell(F.peso));
    O.f(15, r, `O${r}-L${r}`, s - c, L.cell(F.peso, null, { b: true }));
    O.f(16, r, `IF(O${r}=0,0,P${r}/O${r})`, s ? (s - c) / s : 0, L.cell(F.pct, 'center'));
  });
  O.table({ name: 'OrdersTable', c1: 0, r1: 4, r2: Math.max(RN, 5), cols: head,
    calc: { 1: 'DATE(YEAR(OrdersTable[[#This Row],[Date]]),MONTH(OrdersTable[[#This Row],[Date]]),1)', 11: 'SUM(OrdersTable[[#This Row],[Materials]:[Delivery & other]])', 12: 'IF(OrdersTable[[#This Row],[Pieces]]=0,0,OrdersTable[[#This Row],[Total puhunan]]/OrdersTable[[#This Row],[Pieces]])', 14: 'OrdersTable[[#This Row],[Pieces]]*OrdersTable[[#This Row],[Price per piece]]', 15: 'OrdersTable[[#This Row],[Order total]]-OrdersTable[[#This Row],[Total puhunan]]', 16: 'IF(OrdersTable[[#This Row],[Order total]]=0,0,OrdersTable[[#This Row],[Profit]]/OrdersTable[[#This Row],[Order total]])' } });
  const bad = B.dxf({ color: K.bad, b: true, fill: 'FDE2E6' }), band = B.dxf({ fill: K.band });
  O.cf(p => `<conditionalFormatting sqref="P${R0}:P${END}"><cfRule type="cellIs" dxfId="${bad}" priority="${p}" operator="lessThan"><formula>0</formula></cfRule></conditionalFormatting>`);
  O.cf(p => `<conditionalFormatting sqref="P${R0}:P${END}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="num" val="0"/><cfvo type="max"/><color rgb="FF8FD3C9"/></dataBar></cfRule></conditionalFormatting>`);
  O.cf(p => `<conditionalFormatting sqref="Q${R0}:Q${END}"><cfRule type="colorScale" priority="${p}"><colorScale><cfvo type="num" val="0"/><cfvo type="num" val="0.3"/><cfvo type="num" val="0.6"/><color rgb="FFF8C4CD"/><color rgb="FFFFF1B8"/><color rgb="FFBFE8CF"/></colorScale></cfRule></conditionalFormatting>`);
  O.cf(p => `<conditionalFormatting sqref="A${R0}:D${END} F${R0}:M${END} O${R0}:P${END}"><cfRule type="expression" dxfId="${band}" priority="${p}"><formula>AND($C${R0}&lt;&gt;"",MOD(ROW(),2)=0)</formula></cfRule></conditionalFormatting>`);

  /* ---- Materials ---- */
  const M = B.sheet('Materials', K.butter.replace('D6', '9B'));
  const mh = ['Date', 'Product', 'Material', 'Price of 1 pack', 'Pieces in 1 pack', 'Used for 1 product', 'Cost for 1 product', 'Pieces ordered', 'Cost for the order'];
  M.widths = [14, 26, 26, 14, 13, 14, 15, 13, 16];
  M.cell(0, 1, 'Materials per order', L.title).merge(0, 1, 6, 1); M.heights[1] = 34;
  M.cell(0, 2, 'Every material you typed in the calculator. Change a pack price (yellow) to see what happens to your cost.', L.sub).merge(0, 2, 8, 2); M.heights[2] = 30;
  const mrows = []; orders.forEach(o => o.materials.forEach(m => mrows.push({ o, m })));
  M.cell(0, 3, 'TOTAL', L.total(null, 'left')); M.fill(1, 7, 3, L.total());
  M.f(8, 3, `SUBTOTAL(109,I${R0}:I${Math.max(R0 + mrows.length - 1, LAST)})`, sum(mrows, x => x.m.each * x.o.qty), L.total(F.peso)); M.heights[3] = 24;
  mh.forEach((h, c) => M.cell(c, 4, h, L.head(c >= 3 ? 'center' : 'left'))); M.heights[4] = 34; M.freeze = 4;
  mrows.forEach(({ o, m }, i) => {
    const r = R0 + i;
    M.cell(0, r, serial(o.date), L.cell(F.date, 'left'));
    M.cell(1, r, o.product || 'Order', L.cell(null, 'left'));
    M.cell(2, r, m.name || 'Material', L.cell(null, 'left', { b: true }));
    M.cell(3, r, m.price, inp(F.peso));
    M.cell(4, r, m.pack, inp('General', 'center'));
    M.cell(5, r, m.use, inp('General', 'center'));
    M.f(6, r, `IF(E${r}=0,D${r},D${r}/E${r})*F${r}`, m.each, L.cell(F.peso));
    M.cell(7, r, o.qty, L.cell(F.int, 'center'));
    M.f(8, r, `G${r}*H${r}`, m.each * o.qty, L.cell(F.peso, null, { b: true }));
  });
  M.table({ name: 'MaterialsUsed', c1: 0, r1: 4, r2: Math.max(R0 + mrows.length - 1, 5), cols: mh,
    calc: { 6: 'IF(MaterialsUsed[[#This Row],[Pieces in 1 pack]]=0,MaterialsUsed[[#This Row],[Price of 1 pack]],MaterialsUsed[[#This Row],[Price of 1 pack]]/MaterialsUsed[[#This Row],[Pieces in 1 pack]])*MaterialsUsed[[#This Row],[Used for 1 product]]', 8: 'MaterialsUsed[[#This Row],[Cost for 1 product]]*MaterialsUsed[[#This Row],[Pieces ordered]]' } });
  M.cf(p => `<conditionalFormatting sqref="I${R0}:I${LAST}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FFF4A3B4"/></dataBar></cfRule></conditionalFormatting>`);
  M.cf(p => `<conditionalFormatting sqref="A${R0}:C${LAST} G${R0}:I${LAST}"><cfRule type="expression" dxfId="${band}" priority="${p}"><formula>AND($C${R0}&lt;&gt;"",MOD(ROW(),2)=0)</formula></cfRule></conditionalFormatting>`);
  return B.write();
}

/* ======================= Spending report ======================= */
/* items: [{date, item, store, amount, note}] */
function spendingReport(items, user) {
  const B = Book(), L = looks(B);
  items = items.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const n = items.length, R0 = 5, RN = R0 + n - 1, END = Math.max(RN, LAST);
  const AMT = `Spending!$E$${R0}:$E$${END}`, DT = `Spending!$A$${R0}:$A$${END}`;
  const now = new Date(), tSer = serial(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`);
  const wkStart = tSer - ((now.getDay() + 6) % 7), mStartS = monthSerial(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
  const total = sum(items, x => x.amount);

  const S = B.sheet('Summary', K.pink);
  S.widths = [28, 15, 16, 16, 16, 16, 16, 3, 11, 11, 11, 11, 11, 11, 11, 11];
  S.cell(0, 1, 'Printella · My Spending', L.title).merge(0, 1, 5, 1); S.heights[1] = 38;
  S.cell(0, 2, `Made for @${user} on ${nice()}. "This week" and "This month" follow today's date. Add a new row under the list in the Spending sheet and everything here updates.`, L.sub).merge(0, 2, 5, 2); S.heights[2] = 30;
  kpis(S, L, 4, [
    ['THIS WEEK', `SUMIFS(${AMT},${DT},">="&(TODAY()-WEEKDAY(TODAY(),3)),${DT},"<="&TODAY())`, sum(items.filter(x => serial(x.date) >= wkStart && serial(x.date) <= tSer), x => x.amount), F.peso],
    ['THIS MONTH', `SUMIFS(${AMT},${DT},">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),${DT},"<="&EOMONTH(TODAY(),0))`, sum(items.filter(x => monthSerial(x.date) === mStartS), x => x.amount), F.peso],
    ['ALL TIME', `SUM(${AMT})`, total, F.peso],
    ['PURCHASES', `COUNT(${AMT})`, n, F.int],
    ['BIGGEST BUY', `MAX(${AMT})`, Math.max(0, ...items.map(x => +x.amount || 0)), F.peso],
    ['AVERAGE BUY', `IF(E5=0,0,D5/E5)`, n ? total / n : 0, F.peso]
  ]);
  const months = [...new Set(items.map(x => monthSerial(x.date)))].sort((a, b) => a - b);
  let r = 8; section(S, L, r, 0, 5, 'Month by month'); r++;
  ['Month', 'Purchases', 'Amount', 'Share'].forEach((h, c) => S.cell(c, r, h, L.head(c ? 'center' : 'left'))); S.heights[r] = 22;
  const mH = r; r++; const mStart = r;
  months.forEach(ms => {
    const xs = items.filter(x => monthSerial(x.date) === ms), a = sum(xs, x => x.amount);
    S.cell(0, r, ms, L.cell(F.month, 'left', { b: true }));
    S.f(1, r, `COUNTIFS(Spending!$B$${R0}:$B$${END},$A${r})`, xs.length, L.cell(F.int, 'center'));
    S.f(2, r, `SUMIFS(${AMT},Spending!$B$${R0}:$B$${END},$A${r})`, a, L.cell(F.peso, null, { b: true }));
    S.f(3, r, `IF($D$5=0,0,C${r}/$D$5)`, total ? a / total : 0, L.cell(F.pct, 'center'));
    r++;
  });
  const mEnd = r - 1;
  S.cell(0, r, 'Total', L.total(null, 'left')); S.f(1, r, `SUM(B${mStart}:B${mEnd})`, n, L.total(F.int, 'center')); S.f(2, r, `SUM(C${mStart}:C${mEnd})`, total, L.total(F.peso)); S.f(3, r, `IF($D$5=0,0,C${r}/$D$5)`, 1, L.total(F.pct, 'center'));
  S.cf(p => `<conditionalFormatting sqref="C${mStart}:C${mEnd}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FFF4A3B4"/></dataBar></cfRule></conditionalFormatting>`);
  S.chart([8, mH - 2], [16, mH + Math.max(15, months.length + 4)], barChart({
    title: 'Spending by month', labels: true, legend: false,
    cat: { ref: ABS('Summary', 0, mStart, 0, mEnd), vals: months.map(monthName), nums: months, fmt: F.month },
    series: [{ name: 'Amount', ref: ABS('Summary', 2, mStart, 2, mEnd), vals: months.map(ms => sum(items.filter(x => monthSerial(x.date) === ms), x => x.amount)), color: CHART[1] }]
  }));
  /* by store */
  const stores = [...new Set(items.map(x => String(x.store || '').trim()))].map(s => ({ s, xs: items.filter(x => String(x.store || '').trim() === s) }))
    .map(o => ({ ...o, a: sum(o.xs, x => x.amount) })).sort((a, b) => b.a - a.a);
  r = Math.max(r + 3, mH + Math.max(15, months.length + 4) + 2);
  section(S, L, r, 0, 5, 'Where you buy'); r++;
  ['Store or supplier', 'Purchases', 'Amount', 'Share'].forEach((h, c) => S.cell(c, r, h, L.head(c ? 'center' : 'left'))); S.heights[r] = 22;
  const sH = r; r++; const sStart = r;
  stores.forEach(o => {
    const critCell = o.s ? `$A${r}` : '""';
    S.cell(0, r, o.s || '(no store typed)', L.cell(null, 'left', { b: true }));
    S.f(1, r, `COUNTIFS(Spending!$D$${R0}:$D$${END},${critCell},${AMT},"<>")`, o.xs.length, L.cell(F.int, 'center'));
    S.f(2, r, `SUMIFS(${AMT},Spending!$D$${R0}:$D$${END},${critCell})`, o.a, L.cell(F.peso, null, { b: true }));
    S.f(3, r, `IF($D$5=0,0,C${r}/$D$5)`, total ? o.a / total : 0, L.cell(F.pct, 'center'));
    r++;
  });
  const sEnd = r - 1;
  S.cf(p => `<conditionalFormatting sqref="C${sStart}:C${sEnd}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FF8FD3C9"/></dataBar></cfRule></conditionalFormatting>`);
  const top = stores.slice(0, 8), tEnd = sStart + top.length - 1;
  S.chart([8, sH - 2], [16, sH + 16], doughnut({ title: 'Share by store or supplier', cat: { ref: ABS('Summary', 0, sStart, 0, tEnd), vals: top.map(o => o.s || '(no store typed)') }, ser: { name: 'Amount', ref: ABS('Summary', 2, sStart, 2, tEnd), vals: top.map(o => o.a) } }));

  /* ---- Spending ---- */
  const D = B.sheet('Spending', K.teal);
  const head = ['Date', 'Month', 'What I bought', 'Store or supplier', 'Amount', 'Note'];
  D.widths = [15, 12, 34, 24, 14, 34];
  D.landscape = false;
  D.cell(0, 1, 'My spending', L.title).merge(0, 1, 4, 1); D.heights[1] = 34;
  D.cell(0, 2, 'Tip: tap ▼ on a title to sort or filter (for example, one store). The pink TOTAL adds up only what you see. To add a purchase, type in the first empty row under the list.', L.sub).merge(0, 2, 5, 2); D.heights[2] = 30;
  D.cell(0, 3, 'TOTAL', L.total(null, 'left')); D.fill(1, 1, 3, L.total());
  D.f(2, 3, `SUBTOTAL(103,C${R0}:C${END})`, n, L.total(F.buys, 'left')); D.fill(3, 3, 3, L.total());
  D.f(4, 3, `SUBTOTAL(109,E${R0}:E${END})`, total, L.total(F.peso)); D.fill(5, 5, 3, L.total()); D.heights[3] = 24;
  head.forEach((h, c) => D.cell(c, 4, h, L.head(c === 4 ? 'center' : 'left'))); D.heights[4] = 30; D.freeze = 4;
  items.forEach((x, i) => {
    const r = R0 + i;
    D.cell(0, r, serial(x.date), L.cell(F.date, 'left'));
    D.f(1, r, `DATE(YEAR(A${r}),MONTH(A${r}),1)`, monthSerial(x.date), L.cell(F.month, 'left'));
    D.cell(2, r, x.item || '', L.cell(null, 'left', { b: true }));
    D.cell(3, r, x.store || '', L.cell(null, 'left'));
    D.cell(4, r, +x.amount || 0, L.cell(F.peso, null, { b: true }));
    D.cell(5, r, x.note || '', L.cell(null, 'left', { color: K.muted }));
  });
  D.table({ name: 'SpendingTable', c1: 0, r1: 4, r2: Math.max(RN, 5), cols: head, calc: { 1: 'DATE(YEAR(SpendingTable[[#This Row],[Date]]),MONTH(SpendingTable[[#This Row],[Date]]),1)' } });
  const band = B.dxf({ fill: K.band });
  D.cf(p => `<conditionalFormatting sqref="E${R0}:E${END}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="num" val="0"/><cfvo type="max"/><color rgb="FFF4A3B4"/></dataBar></cfRule></conditionalFormatting>`);
  D.cf(p => `<conditionalFormatting sqref="A${R0}:F${END}"><cfRule type="expression" dxfId="${band}" priority="${p}"><formula>AND($C${R0}&lt;&gt;"",MOD(ROW(),2)=0)</formula></cfRule></conditionalFormatting>`);
  return B.write();
}

/* ======================= Stock report ======================= */
/* items: [{name, unit, per, qty, price, low, log:[{d, n, why}]}] */
function stockReport(items, user) {
  const B = Book(), L = looks(B);
  items = items.slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const n = items.length, R0 = 5, RN = R0 + n - 1, END = Math.max(RN, LAST);
  const each = x => x.per && x.price ? x.price / x.per : 0, value = x => each(x) * x.qty;
  const state = x => x.qty <= 0 ? 'Out of stock' : (x.low && x.qty < x.low ? 'Running low' : 'OK');
  const totalV = sum(items, value), lowN = items.filter(x => state(x) === 'Running low').length, outN = items.filter(x => state(x) === 'Out of stock').length;
  const ST = `Stock!$J$${R0}:$J$${END}`;

  const S = B.sheet('Summary', K.pink);
  S.widths = [30, 15, 16, 16, 16, 3, 11, 11, 11, 11, 11, 11, 11, 11];
  S.cell(0, 1, 'Printella · My Stock', L.title).merge(0, 1, 4, 1); S.heights[1] = 38;
  S.cell(0, 2, `Made for @${user} on ${nice()}. Change "Left now" (yellow) in the Stock sheet after you count, and the warnings and totals here update.`, L.sub).merge(0, 2, 4, 2); S.heights[2] = 30;
  kpis(S, L, 4, [
    ['ITEMS', `COUNTA(Stock!$A$${R0}:$A$${END})`, n, F.int],
    ['RUNNING LOW', `COUNTIF(${ST},"Running low")`, lowN, F.int],
    ['OUT OF STOCK', `COUNTIF(${ST},"Out of stock")`, outN, F.int],
    ['STOCK VALUE', `SUM(Stock!$H$${R0}:$H$${END})`, totalV, F.peso, true]
  ]);
  const warnLow = B.dxf({ color: '9A6A00', b: true, fill: 'FFF1B8' }), warnOut = B.dxf({ color: K.bad, b: true, fill: 'FDE2E6' }), ok = B.dxf({ color: K.good, b: true, fill: 'DFF3E8' });
  S.cf(p => `<conditionalFormatting sqref="C5"><cfRule type="cellIs" dxfId="${warnLow}" priority="${p}" operator="greaterThan"><formula>0</formula></cfRule></conditionalFormatting>`);
  S.cf(p => `<conditionalFormatting sqref="D5"><cfRule type="cellIs" dxfId="${warnOut}" priority="${p}" operator="greaterThan"><formula>0</formula></cfRule></conditionalFormatting>`);
  /* need to buy */
  let r = 8; section(S, L, r, 0, 4, 'Need to buy'); r++;
  ['Item', 'Left now', 'Warn me below', 'Status'].forEach((h, c) => S.cell(c, r, h, L.head(c ? 'center' : 'left'))); S.heights[r] = 22; r++;
  const need = items.filter(x => state(x) !== 'OK');
  const nStart = r;
  if (!need.length) { S.cell(0, r, 'Nothing is running low. Nice!', L.cell(null, 'left', { i: true, color: K.good })); S.merge(0, r, 3, r); r++; }
  need.forEach(x => {
    S.cell(0, r, x.name, L.cell(null, 'left', { b: true }));
    S.f(1, r, `SUMIFS(Stock!$D$${R0}:$D$${END},Stock!$A$${R0}:$A$${END},$A${r})`, x.qty, L.cell('#,##0.##', 'center'));
    S.f(2, r, `SUMIFS(Stock!$I$${R0}:$I$${END},Stock!$A$${R0}:$A$${END},$A${r})`, x.low || 0, L.cell('#,##0.##', 'center'));
    S.f(3, r, `IF(B${r}<=0,"Out of stock",IF(AND(C${r}>0,B${r}<C${r}),"Running low","OK"))`, state(x), L.cell(null, 'center'));
    r++;
  });
  if (need.length) {
    S.cf(p => `<conditionalFormatting sqref="D${nStart}:D${r - 1}"><cfRule type="cellIs" dxfId="${warnOut}" priority="${p}" operator="equal"><formula>"Out of stock"</formula></cfRule><cfRule type="cellIs" dxfId="${warnLow}" priority="${p + 100}" operator="equal"><formula>"Running low"</formula></cfRule><cfRule type="cellIs" dxfId="${ok}" priority="${p + 200}" operator="equal"><formula>"OK"</formula></cfRule></conditionalFormatting>`);
  }
  /* value by item */
  r += 2; section(S, L, r, 0, 4, 'Money sitting in your stock'); r++;
  ['Item', 'Left now', 'Cost per piece', 'Value', 'Share'].forEach((h, c) => S.cell(c, r, h, L.head(c ? 'center' : 'left'))); S.heights[r] = 22;
  const vH = r; r++; const vStart = r;
  const byV = items.slice().sort((a, b) => value(b) - value(a));
  byV.forEach(x => {
    S.cell(0, r, x.name, L.cell(null, 'left', { b: true }));
    S.f(1, r, `SUMIFS(Stock!$D$${R0}:$D$${END},Stock!$A$${R0}:$A$${END},$A${r})`, x.qty, L.cell('#,##0.##', 'center'));
    S.f(2, r, `SUMIFS(Stock!$G$${R0}:$G$${END},Stock!$A$${R0}:$A$${END},$A${r})`, each(x), L.cell(F.peso));
    S.f(3, r, `SUMIFS(Stock!$H$${R0}:$H$${END},Stock!$A$${R0}:$A$${END},$A${r})`, value(x), L.cell(F.peso, null, { b: true }));
    S.f(4, r, `IF($E$5=0,0,D${r}/$E$5)`, totalV ? value(x) / totalV : 0, L.cell(F.pct, 'center'));
    r++;
  });
  const vEnd = r - 1;
  if (byV.length) {
    S.cf(p => `<conditionalFormatting sqref="D${vStart}:D${vEnd}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="FF8FD3C9"/></dataBar></cfRule></conditionalFormatting>`);
    const top = byV.slice(0, 10), tEnd = vStart + top.length - 1;
    S.chart([6, 6], [14, 6 + Math.max(16, top.length * 2 + 4)], barChart({ title: 'Stock value by item', dir: 'bar', labels: true, legend: false,
      cat: { ref: ABS('Summary', 0, vStart, 0, tEnd), vals: top.map(x => x.name) },
      series: [{ name: 'Value', ref: ABS('Summary', 3, vStart, 3, tEnd), vals: top.map(value), color: CHART[0] }] }));
  }

  /* ---- Stock ---- */
  const D = B.sheet('Stock', K.teal);
  const head = ['Item', 'Counted as', 'Pieces in 1 pack', 'Left now', 'Packs left', 'Price of 1 pack', 'Cost per piece', 'Value', 'Warn me below', 'Status'];
  D.widths = [30, 12, 13, 12, 11, 14, 13, 14, 13, 15];
  D.cell(0, 1, 'My stock', L.title).merge(0, 1, 5, 1); D.heights[1] = 34;
  D.cell(0, 2, 'Yellow cells are yours to change. After you count, type the new "Left now" and the Status and Value update. Tap ▼ on Status to see only what is running low.', L.sub).merge(0, 2, 9, 2); D.heights[2] = 30;
  D.cell(0, 3, 'TOTAL', L.total(null, 'left')); D.fill(1, 6, 3, L.total());
  D.f(7, 3, `SUBTOTAL(109,H${R0}:H${END})`, totalV, L.total(F.peso)); D.fill(8, 9, 3, L.total()); D.heights[3] = 24;
  head.forEach((h, c) => D.cell(c, 4, h, L.head(c ? 'center' : 'left'))); D.heights[4] = 34; D.freeze = 4;
  const inp = (fmt, h) => L.cell(fmt, h, { fill: K.butter });
  items.forEach((x, i) => {
    const r = R0 + i;
    D.cell(0, r, x.name, L.cell(null, 'left', { b: true }));
    D.cell(1, r, x.unit, L.cell(null, 'center'));
    D.cell(2, r, x.per || 0, inp('#,##0.##', 'center'));
    D.cell(3, r, x.qty, inp('#,##0.##', 'center'));
    D.f(4, r, `IF(C${r}=0,0,D${r}/C${r})`, x.per ? x.qty / x.per : 0, L.cell('#,##0.0', 'center'));
    D.cell(5, r, x.price || 0, inp(F.peso));
    D.f(6, r, `IF(C${r}=0,0,F${r}/C${r})`, each(x), L.cell(F.peso));
    D.f(7, r, `D${r}*G${r}`, value(x), L.cell(F.peso, null, { b: true }));
    D.cell(8, r, x.low || 0, inp('#,##0.##', 'center'));
    D.f(9, r, `IF(D${r}<=0,"Out of stock",IF(AND(I${r}>0,D${r}<I${r}),"Running low","OK"))`, state(x), L.cell(null, 'center'));
  });
  D.table({ name: 'StockTable', c1: 0, r1: 4, r2: Math.max(RN, 5), cols: head, calc: {
    4: 'IF(StockTable[[#This Row],[Pieces in 1 pack]]=0,0,StockTable[[#This Row],[Left now]]/StockTable[[#This Row],[Pieces in 1 pack]])',
    6: 'IF(StockTable[[#This Row],[Pieces in 1 pack]]=0,0,StockTable[[#This Row],[Price of 1 pack]]/StockTable[[#This Row],[Pieces in 1 pack]])',
    7: 'StockTable[[#This Row],[Left now]]*StockTable[[#This Row],[Cost per piece]]',
    9: 'IF(StockTable[[#This Row],[Left now]]<=0,"Out of stock",IF(AND(StockTable[[#This Row],[Warn me below]]>0,StockTable[[#This Row],[Left now]]<StockTable[[#This Row],[Warn me below]]),"Running low","OK"))' } });
  D.cf(p => `<conditionalFormatting sqref="J${R0}:J${END}"><cfRule type="cellIs" dxfId="${warnOut}" priority="${p}" operator="equal"><formula>"Out of stock"</formula></cfRule><cfRule type="cellIs" dxfId="${warnLow}" priority="${p + 100}" operator="equal"><formula>"Running low"</formula></cfRule><cfRule type="cellIs" dxfId="${ok}" priority="${p + 200}" operator="equal"><formula>"OK"</formula></cfRule></conditionalFormatting>`);
  D.cf(p => `<conditionalFormatting sqref="H${R0}:H${END}"><cfRule type="dataBar" priority="${p}"><dataBar><cfvo type="num" val="0"/><cfvo type="max"/><color rgb="FF8FD3C9"/></dataBar></cfRule></conditionalFormatting>`);

  /* ---- History ---- */
  const H = B.sheet('History', 'B9A7E8');
  H.widths = [15, 30, 13, 40]; H.landscape = false;
  H.cell(0, 1, 'Stock history', L.title).merge(0, 1, 3, 1); H.heights[1] = 34;
  H.cell(0, 2, 'What went in (+) and out (−) of your stock, newest first (the last 60 moves of each item).', L.sub).merge(0, 2, 3, 2); H.heights[2] = 30;
  const logs = []; items.forEach(x => x.log.forEach(l => logs.push({ d: l.d, name: x.name, n: +l.n || 0, why: l.why || '', unit: x.unit })));
  logs.sort((a, b) => String(b.d).localeCompare(String(a.d)));
  ['Date', 'Item', 'Change', 'Why'].forEach((h, c) => H.cell(c, 4, h, L.head(c === 2 ? 'center' : 'left'))); H.heights[4] = 28; H.freeze = 4;
  const plus = B.dxf({ color: K.good, b: true }), minus = B.dxf({ color: K.bad, b: true });
  logs.forEach((l, i) => {
    const r = R0 + i;
    H.cell(0, r, serial(l.d), L.cell(F.date, 'left'));
    H.cell(1, r, l.name, L.cell(null, 'left', { b: true }));
    H.cell(2, r, l.n, L.cell('+#,##0.##;−#,##0.##;0', 'center'));
    H.cell(3, r, l.why, L.cell(null, 'left', { color: K.muted }));
  });
  if (logs.length) {
    H.table({ name: 'HistoryTable', c1: 0, r1: 4, r2: R0 + logs.length - 1, cols: ['Date', 'Item', 'Change', 'Why'] });
    H.cf(p => `<conditionalFormatting sqref="C${R0}:C${R0 + logs.length - 1}"><cfRule type="cellIs" dxfId="${plus}" priority="${p}" operator="greaterThan"><formula>0</formula></cfRule><cfRule type="cellIs" dxfId="${minus}" priority="${p + 100}" operator="lessThan"><formula>0</formula></cfRule></conditionalFormatting>`);
  }
  return B.write();
}

window.PrintellaExcel = { ordersReport, spendingReport, stockReport };
})();
