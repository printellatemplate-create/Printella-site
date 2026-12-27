/* Paper layout and files, with real sizes in millimeters.
   arrange(want, width, height, margin) puts photos on as few pages as it can.
   pdf(pages, width, height, pictures, lines) writes a PDF whose photos print at their exact size.
   jpegDpi(bytes, dpi) marks a JPG so apps know its real size (600 px at 300 dpi = 2 inches). */
(() => {
const inch = (a, b) => [a * 25.4, b * 25.4];
/* name, width, height (mm), kind */
const PAPERS = { a4: ['A4', 210, 297, 'Bond and photo paper'], letter: ['Letter / Short (8.5 × 11 in)', ...inch(8.5, 11), 'Bond and photo paper'], long: ['Long / Folio (8.5 × 13 in)', ...inch(8.5, 13), 'Bond and photo paper'], legal: ['Legal (8.5 × 14 in)', ...inch(8.5, 14), 'Bond and photo paper'], a5: ['A5', 148, 210, 'Bond and photo paper'], a6: ['A6', 105, 148, 'Bond and photo paper'], a3: ['A3', 297, 420, 'Bond and photo paper'],
  r2: ['Wallet / 2R (2.5 × 3.5 in)', ...inch(2.5, 3.5), 'Photo sizes'], r3: ['3R (3.5 × 5 in)', ...inch(3.5, 5), 'Photo sizes'], r4: ['4R (4 × 6 in)', ...inch(4, 6), 'Photo sizes'], r5: ['5R (5 × 7 in)', ...inch(5, 7), 'Photo sizes'], r6: ['6R (6 × 8 in)', ...inch(6, 8), 'Photo sizes'], r8: ['8R (8 × 10 in)', ...inch(8, 10), 'Photo sizes'], custom: ['My own size…', ...inch(5, 5), 'Other'] };
const PHOTOS = { p2: ['2 × 2', 50.8, 50.8], p1: ['1 × 1', 25.4, 25.4], pp: ['Passport', 35, 45] };
/* Neat first: every size in its own straight rows. If that needs more pages, use the space-saving layout instead. */
function arrange(want, PW, PH, margin) {
  const a = rows(want, PW, PH, margin), b = pack(want, PW, PH, margin, 0), n = Object.values(want).reduce((x, y) => x + y, 0), has = p => p.reduce((x, g) => x + g.at.length, 0);
  const best = has(a) === n && (has(b) < n || a.length <= b.length) ? a : b;
  best.missing = n - has(best); for (const g of best) { const d = (PW - margin - Math.max(...g.at.map(p => p.x + p.w))) / 2; for (const p of g.at) p.x += d } return best;
}
function rows(want, PW, PH, m) {
  const pages = [], e = 1e-6; let y = Infinity;
  for (const k of ['p2', 'pp', 'p1']) { const [, w, h] = PHOTOS[k], most = Math.floor((PW - 2 * m + e) / w), cols = most && Math.ceil(want[k] / Math.ceil(want[k] / most)); /* even rows: 4 = 2 + 2 */ if (!want[k] || !cols || h > PH - 2 * m + e) continue; for (let left = want[k]; left > 0; left -= cols) { if (y + h > PH - m + e) { if (pages.length > 60) return pages; pages.push({ at: [] }); y = m } for (let i = 0; i < Math.min(cols, left); i++) pages[pages.length - 1].at.push({ k, x: m + i * w, y, w, h }); y += h } }
  return pages;
}
function pack(want, PW, PH, margin, gap) {
  const list = Object.entries(want).flatMap(([k, n]) => Array(n).fill(k)).sort((a, b) => PHOTOS[b][2] - PHOTOS[a][2]), pages = [];
  for (const k of list) {
    const w = PHOTOS[k][1] + gap, h = PHOTOS[k][2] + gap; let done = false;
    for (let p = 0; !done; p++) {
      if (!pages[p]) { if (p > 60) return pages; pages.push({ at: [], free: [[margin, margin, PW - margin + gap, PH - margin + gap]] }) }
      const g = pages[p]; let b = null; for (const f of g.free) if (f[2] - f[0] >= w - 1e-6 && f[3] - f[1] >= h - 1e-6 && (!b || f[1] < b[1] - 1e-6 || (Math.abs(f[1] - b[1]) < 1e-6 && f[0] < b[0]))) b = f;
      if (!b) { if (!g.at.length) { pages.pop(); break } continue }
      const x = b[0], y = b[1], X = x + w, Y = y + h; g.at.push({ k, x, y, w: PHOTOS[k][1], h: PHOTOS[k][2] }); done = true;
      const n = []; for (const f of g.free) { if (x >= f[2] - 1e-6 || X <= f[0] + 1e-6 || y >= f[3] - 1e-6 || Y <= f[1] + 1e-6) { n.push(f); continue } if (x > f[0] + 1) n.push([f[0], f[1], x, f[3]]); if (X < f[2] - 1) n.push([X, f[1], f[2], f[3]]); if (y > f[1] + 1) n.push([f[0], f[1], f[2], y]); if (Y < f[3] - 1) n.push([f[0], Y, f[2], f[3]]) }
      g.free = n.filter((a, i) => !n.some((c, j) => j !== i && c[0] <= a[0] + 1e-6 && c[1] <= a[1] + 1e-6 && c[2] >= a[2] - 1e-6 && c[3] >= a[3] - 1e-6 && (j < i || c[0] < a[0] - 1e-6 || c[1] < a[1] - 1e-6 || c[2] > a[2] + 1e-6 || c[3] > a[3] + 1e-6)));
    }
  }
  return pages;
}
/* fix: 1 = exact. If a printer always prints a little big or small, everything is scaled the other way, from the middle of the page. */
const CHECK = 'This line must be exactly 2 inches (5.08 cm). If not, print again at 100%.';
/* Room for the size-check line under the photos: its y, or null */
function checkAt(g, PW, PH, m) { const y = Math.max(0, ...g.at.map(a => a.y + a.h)) + 5; return y + 6 <= PH - m && PW - 2 * m >= 50.8 ? y : null }
function pdf(pages, PW, PH, pics, lines, o = {}) {
  const fix = o.fix || 1, pt = v => (v * 72 / 25.4).toFixed(3), parts = [], off = [], enc = new TextEncoder(); let size = 0;
  const add = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); size += b.length }, obj = (n, f) => { off[n] = size; add(n + ' 0 obj\n'); f(); add('\nendobj\n') };
  const keys = Object.keys(pics), P0 = 3 + keys.length;
  add('%PDF-1.4\n%\u00e2\u00e3\n');
  obj(1, () => add('<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>'));
  obj(2, () => add(`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => P0 + i * 2 + ' 0 R').join(' ')}]>>`));
  keys.forEach((k, i) => obj(3 + i, () => { const p = pics[k]; add(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.data.length}>>stream\n`); add(p.data); add('\nendstream') }));
  pages.forEach((g, i) => {
    let s = `${fix} 0 0 ${fix} ${pt(PW * (1 - fix) / 2)} ${pt(PH * (1 - fix) / 2)} cm\n` + (g.draw || ''); for (const a of g.at) s += `q ${pt(a.w)} 0 0 ${pt(a.h)} ${pt(a.x)} ${pt(PH - a.y - a.h)} cm /${a.k} Do Q\n`;
    if (lines) { s += '0.6 G 0.4 w\n'; for (const a of g.at) s += `${pt(a.x)} ${pt(PH - a.y - a.h)} ${pt(a.w)} ${pt(a.h)} re S\n` }
    const c = o.check ? checkAt(g, PW, PH, o.margin) : null;
    if (c !== null) { const x = Math.max(o.margin, Math.min(...g.at.map(a => a.x))), Y = PH - c; s += `0 G 0.6 w ${pt(x)} ${pt(Y)} m ${pt(x + 50.8)} ${pt(Y)} l S ${pt(x)} ${pt(Y - 1.5)} m ${pt(x)} ${pt(Y + 1.5)} l S ${pt(x + 50.8)} ${pt(Y - 1.5)} m ${pt(x + 50.8)} ${pt(Y + 1.5)} l S\n` + text(x, Y - 4, 4, CHECK) }
    obj(P0 + i * 2, () => add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pt(PW)} ${pt(PH)}]/Resources<</Font<</F<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold>>>>/XObject<<${keys.map((k, j) => `/${k} ${3 + j} 0 R`).join('')}>>>>/Contents ${P0 + i * 2 + 1} 0 R>>`));
    obj(P0 + i * 2 + 1, () => add(`<</Length ${s.length}>>stream\n${s}endstream`));
  });
  const x = size, n = P0 + pages.length * 2; add(`xref\n0 ${n}\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
const mm = v => (v * 72 / 25.4).toFixed(3), text = (x, y, size, t) => `0 g BT /F ${size} Tf ${mm(x)} ${mm(y)} Td (${t}) Tj ET\n`;
/* A page that shows how close to the edge a printer can print, and whether it prints at the true size. */
const EDGES = [2, 3, 4, 5, 6, 8, 10, 12.7];
function testPage(PW, PH, fix) {
  let d = '0 G 1 w\n'; const n = EDGES.length, L = (a, b, c, e) => `${mm(a)} ${mm(b)} m ${mm(c)} ${mm(e)} l S\n`, f = PW < 100 ? 5 : 7;
  EDGES.forEach((v, i) => {
    const sx = (PW - 36) / n, sy = (PH - 36) / n, x = 18 + sx * i, y = 18 + sy * i, t = v === 12.7 ? '13' : String(v);
    d += L(x, PH - v, x + sx * .8, PH - v) + text(x, PH - 16.5, f, t) + L(x, v, x + sx * .8, v) + text(x, 14.5, f, t) + L(v, y, v, y + sy * .8) + text(14.5, y, f, t) + L(PW - v, y, PW - v, y + sy * .8) + text(PW - 17, y, f, t);
  });
  const w = 50.8, x = (PW - w) / 2, y = (PH - w) / 2 + (PH > 110 ? 8 : 0); 
  if (PW >= 95 && PH >= 95) { d += `0.8 w ${mm(x)} ${mm(y)} ${mm(w)} ${mm(w)} re S\n` + text(x + 4, y + 40, 9, '2 x 2 inches') + text(x + 4, y + 34, 7, 'Each side must be') + text(x + 4, y + 30.5, 7, '2 inches (5.08 cm)') + text(x + 4, y + 22, 7, 'EDGE NUMBERS (mm):') + text(x + 4, y + 18.5, 7, 'use the smallest number') + text(x + 4, y + 15, 7, 'whose line you can see') + text(x + 4, y + 11.5, 7, 'on all 4 sides.') }
  const g = [{ at: [], draw: d }]; return pdf(g, PW, PH, {}, false, { fix });
}
function jpegDpi(b, dpi) {
  if (b[2] === 0xff && b[3] === 0xe0 && b[6] === 74 && b[7] === 70) { const o = b.slice(); o[13] = 1; o[14] = dpi >> 8; o[15] = dpi & 255; o[16] = dpi >> 8; o[17] = dpi & 255; return o }
  const h = [255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 1, 1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255, 0, 0], o = new Uint8Array(b.length + h.length); o.set([255, 216]); o.set(h, 2); o.set(b.subarray(2), 2 + h.length); return o;
}
window.Sheet = { PAPERS, PHOTOS, arrange, pdf, jpegDpi, testPage, checkAt, CHECK, EDGES };
})();
