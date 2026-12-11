/* ===== Printella Community: Cost Calculator (members only) =====
   Lives in the Community member area (tab "Cost Calculator").
   - Order calculator: cost of one customer order (e.g. 10 calendars), with optional waste,
     electricity, effort, packaging and other costs, a suggested price and the profit.
   - My spending: a simple record of what the member bought (week / month totals).
   - Saved orders: the member's saved costings.
   Data is saved per member in Supabase (circle_calc_list / _save / _delete, see
   supabase/migrations/20261211090000_community_cost_calculator.sql). Excel downloads are real .xlsx files. */
(() => {
'use strict';
const P = window.Printella;
const esc = P.esc;
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const ic = id => `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><use href="#${id}"/></svg>`;

/* ---- Numbers and dates ---- */
const num = v => { const n = parseFloat(String(v ?? '').replace(/[₱,\s]/g, '')); return isFinite(n) && n > 0 ? n : 0; };
const peso = v => '₱' + (Math.round((Number(v) || 0) * 100) / 100).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pesoSigned = v => (v < 0 ? '−' : '') + peso(Math.abs(v));
const pad = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dayKey(new Date());
const parseDay = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(); };
const niceDay = s => parseDay(s).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
const monthKey = s => String(s || today()).slice(0, 7);
const niceMonth = k => { const [y, m] = k.split('-'); return new Date(+y, +m - 1, 1).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' }); };
function weekStart(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }

/* ---- The calculation ---- */
const EXTRAS = [
  ['waste', 'Waste / extra copies', 'For misprints and test prints. Added on top of your materials.'],
  ['power', 'Electricity', 'Printer, laminator, cutter… for this whole order.'],
  ['effort', 'Effort (your time)', 'Hours you spend on this order × how much your time is worth.'],
  ['pack', 'Packaging', 'Plastic, box, sticker seal… for each piece.'],
  ['other', 'Delivery & other costs', 'Fare, shipping, fees… for this whole order.']
];
const blankOrder = () => ({
  product: '', customer: '', qty: '1', date: today(),
  materials: [{ name: '', price: '', pack: '', use: '1' }],
  extras: { waste: { on: false, pct: '10' }, power: { on: false, amt: '' }, effort: { on: false, hours: '', rate: '' }, pack: { on: false, amt: '' }, other: { on: false, amt: '' } },
  markup: '50', round: '1', own: ''
});
function fixOrder(o) {
  const b = blankOrder();
  o = Object.assign(b, o || {});
  o.extras = Object.assign(blankOrder().extras, o.extras || {});
  for (const k of Object.keys(b.extras)) o.extras[k] = Object.assign({}, blankOrder().extras[k], o.extras[k] || {});
  if (!Array.isArray(o.materials) || !o.materials.length) o.materials = blankOrder().materials;
  o.materials = o.materials.slice(0, 40).map(m => ({ name: String(m.name || ''), price: String(m.price ?? ''), pack: String(m.pack ?? ''), use: String(m.use ?? '') }));
  return o;
}
function calc(o) {
  const qty = Math.max(1, Math.floor(num(o.qty)) || 1);
  const lines = o.materials.map(m => {
    const per = num(m.pack) ? num(m.price) / num(m.pack) : num(m.price);
    const each = per * num(m.use);
    return { name: m.name.trim() || 'Material', each, total: each * qty };
  });
  const mat = lines.reduce((s, l) => s + l.total, 0);
  const x = o.extras;
  const parts = [['Materials', mat]];
  if (x.waste.on) parts.push([`Waste (${num(x.waste.pct)}%)`, mat * num(x.waste.pct) / 100]);
  if (x.power.on) parts.push(['Electricity', num(x.power.amt)]);
  if (x.effort.on) parts.push(['Effort', num(x.effort.hours) * num(x.effort.rate)]);
  if (x.pack.on) parts.push(['Packaging', num(x.pack.amt) * qty]);
  if (x.other.on) parts.push(['Delivery & other costs', num(x.other.amt)]);
  const cost = parts.reduce((s, p) => s + p[1], 0), each = cost / qty;
  const r = num(o.round) || 1;
  const priceEach = each > 0 ? Math.ceil((each * (1 + num(o.markup) / 100)) / r - 1e-9) * r : 0;
  const own = num(o.own);
  const sellEach = own || priceEach, sell = sellEach * qty, profit = sell - cost;
  return { qty, lines, parts, cost, each, priceEach, sellEach, sell, profit, own: !!own, margin: sell > 0 ? profit / sell * 100 : 0 };
}

/* ---- Tiny .xlsx writer (one sheet, text + numbers, bold header). No library needed. ---- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for (const [name, text] of files) {
    const nb = enc.encode(name), data = enc.encode(text), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true);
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
function xlsx(sheetName, rows, widths, intCols = []) {
  const x = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const body = rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => {
    const ref = col(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : (typeof v === 'number' ? (intCols.includes(ci) ? ' s="3"' : ' s="2"') : '');
    if (v === null || v === undefined || v === '') return '';
    return typeof v === 'number' ? `<c r="${ref}"${st}><v>${Math.round(v * 100) / 100}</v></c>` : `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  }).join('')}</row>`).join('');
  const cols = widths ? `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : '';
  const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  return zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ${NS} ${R}><sheets><sheet name="${x(sheetName).slice(0, 31)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet ${NS}><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFDE2EC"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ['xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet ${NS}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${cols}<sheetData>${body}</sheetData></worksheet>`]
  ]);
}
function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ---- State ---- */
let opt = null, root = null, bound = false, user = '', view = 'calc', rows = [], loaded = false, loadingRows = false;
let O = blankOrder(), editId = null, saving = false, spendMonth = '', spendEdit = null, ordersQ = '';
let stockEdit = null, stockAct = null; /* stockAct: { id, mode: 'buy' | 'use' } for the small form inside an item */
const draftKey = () => 'printella-calc-draft-' + user;
const saveDraft = () => store.set(draftKey(), JSON.stringify({ O, editId }));
const orders = () => rows.filter(r => r.kind === 'order');
const spends = () => rows.filter(r => r.kind === 'expense').sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)) || Date.parse(b.created_at) - Date.parse(a.created_at));
const say = t => opt.toast(t);
async function call(fn) {
  try { return await fn(); }
  catch (err) {
    if (['bad_code', 'old_code', 'disabled', 'device_limit', 'expired', 'not_ready'].includes(err && err.reason)) opt.onAuthError(err);
    else say(err && err.reason === 'too_many' ? 'You have saved a lot! Please delete some old records first.' : err && err.reason === 'too_big' ? 'That is too long to save. Please remove some materials.' : opt.errMsg(err));
    throw err;
  }
}
async function loadRows() {
  if (loadingRows) return; loadingRows = true;
  try { rows = await call(() => P.circle.calcList(opt.getCode())) || []; loaded = true; } catch (e) {}
  loadingRows = false; if (view !== 'calc') draw(); else { drawSavedCount(); updateLive(); }
}

/* ---- Shell ---- */
function shell() {
  root.innerHTML = `
  <div class="cc-head paper"><span class="tape" aria-hidden="true"></span>
    <div class="cc-title"><span class="cc-ico">${CALC_SVG}</span><div><h2>Cost Calculator</h2><p>Know your puhunan and the right price for every order. Saved only for you.</p></div></div>
  </div>
  <div class="seg cc-tabs" role="group" aria-label="Cost Calculator sections">
    <button type="button" data-cv="calc">Order calculator</button>
    <button type="button" data-cv="stock">My stock<span class="n" id="ccKN"></span></button>
    <button type="button" data-cv="spend">My spending</button>
    <button type="button" data-cv="orders">Saved orders<span class="n" id="ccN"></span></button>
  </div>
  <div id="ccBody"></div>`;
}
function drawSavedCount() {
  const n = $('ccN'); if (n) n.textContent = loaded ? orders().length : '';
  const k = $('ccKN'); if (k) { const low = loaded ? stocks().filter(s => stockState(s.data) !== 'ok').length : 0; k.textContent = low ? `${low} low` : ''; k.classList.toggle('warn', !!low); }
  const l = $('ccStockList'); if (l) l.innerHTML = stocks().map(s => `<option value="${esc(s.data.name)}">`).join('');
}
function draw() {
  root.querySelectorAll('[data-cv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cv === view)));
  drawSavedCount();
  const b = $('ccBody');
  if (view === 'calc') b.innerHTML = calcHTML(), drawSavedCount(), updateLive();
  else if (view === 'stock') b.innerHTML = stockHTML();
  else if (view === 'spend') b.innerHTML = spendHTML();
  else b.innerHTML = ordersHTML();
}

/* ---- Order calculator ---- */
const field = (id, label, value, attrs = '', hint = '') => `<div class="cc-f"><label for="${id}">${label}</label><input class="field" id="${id}" value="${esc(value)}" ${attrs}>${hint ? `<small>${hint}</small>` : ''}</div>`;
const money = 'inputmode="decimal" autocomplete="off" placeholder="0.00"';
const count = 'inputmode="decimal" autocomplete="off"';
const QUICK = ['Paper', 'Sticker paper', 'Cardstock', 'Photo paper', 'Ink', 'Laminating film', 'Ribbon', 'Ring binding', 'Magnet sheet', 'Plastic sleeve'];
function matRow(m, i) {
  return `<li class="cc-mat" data-i="${i}">
    <div class="cc-f cc-mname"><label for="ccMn${i}">Material</label><input class="field" id="ccMn${i}" data-m="name" value="${esc(m.name)}" maxlength="60" placeholder="e.g. Cardstock 250gsm" autocomplete="off" list="ccStockList"></div>
    <div class="cc-f"><label for="ccMp${i}">Price of 1 pack</label><input class="field" id="ccMp${i}" data-m="price" value="${esc(m.price)}" ${money}></div>
    <div class="cc-f"><label for="ccMk${i}">Pieces in 1 pack</label><input class="field" id="ccMk${i}" data-m="pack" value="${esc(m.pack)}" ${count} placeholder="e.g. 20"></div>
    <div class="cc-f"><label for="ccMu${i}">Used for 1 product</label><input class="field" id="ccMu${i}" data-m="use" value="${esc(m.use)}" ${count} placeholder="e.g. 1"></div>
    <p class="cc-each" id="ccMe${i}"></p>
    <button type="button" class="cc-x" data-cc="delmat" data-i="${i}" aria-label="Remove ${esc(m.name || 'this material')}">×</button>
  </li>`;
}
function extraHTML([k, label, hint]) {
  const x = O.extras[k], on = !!x.on;
  let inputs = '';
  if (k === 'waste') inputs = field('ccXwaste', 'Extra %', x.pct, `data-x="waste.pct" ${count}`);
  if (k === 'power') inputs = field('ccXpower', 'Amount for this order', x.amt, `data-x="power.amt" ${money}`);
  if (k === 'effort') inputs = field('ccXhours', 'Hours', x.hours, `data-x="effort.hours" ${count} placeholder="e.g. 2"`) + field('ccXrate', 'Per hour', x.rate, `data-x="effort.rate" ${money}`);
  if (k === 'pack') inputs = field('ccXpack', 'Per piece', x.amt, `data-x="pack.amt" ${money}`);
  if (k === 'other') inputs = field('ccXother', 'Amount for this order', x.amt, `data-x="other.amt" ${money}`);
  return `<li class="cc-ex${on ? ' on' : ''}">
    <label class="cc-tg"><input type="checkbox" data-xon="${k}"${on ? ' checked' : ''}><span class="cc-sw" aria-hidden="true"></span><span><b>${label}</b><small>${hint}</small></span></label>
    <div class="cc-exin"${on ? '' : ' hidden'}>${inputs}</div></li>`;
}
function calcHTML() {
  const mk = ['30', '50', '100', '150'];
  return `<div class="cc-grid">
  <div class="cc-form">
    ${editId ? `<p class="cc-editing">${ic('s-sparkle')}<span>You're editing a saved order.</span><button type="button" data-cc="new">Start a new one instead</button></p>` : ''}
    <section class="cc-card paper"><span class="tape" aria-hidden="true"></span>
      <h3><span class="cc-num">1</span>The order</h3>
      <div class="cc-row3">
        ${field('ccProduct', 'Product', O.product, 'data-o="product" maxlength="80" placeholder="e.g. Desk calendar" autocomplete="off"')}
        ${field('ccQty', 'How many pieces?', O.qty, 'data-o="qty" inputmode="numeric" autocomplete="off" placeholder="e.g. 10"')}
        ${field('ccCustomer', 'Customer (optional)', O.customer, 'data-o="customer" maxlength="60" autocomplete="off"')}
      </div>
      <div class="cc-row3">${field('ccDate', 'Order date', O.date, 'data-o="date" type="date"')}</div>
    </section>
    <section class="cc-card paper"><span class="tape" aria-hidden="true"></span>
      <h3><span class="cc-num">2</span>Materials you use</h3>
      <p class="cc-help">Type the price of the whole pack and how many are inside. We'll work out the cost of each piece. Tip: if 4 stickers fit on 1 sheet, type <b>0.25</b> in "Used for 1 product".</p>
      <ul class="cc-mats" id="ccMats">${O.materials.map(matRow).join('')}</ul>
      <datalist id="ccStockList"></datalist>
      <div class="cc-add"><button type="button" class="btn ghost" data-cc="addmat">+ Add material</button></div>
      <p class="cc-quick-l" id="ccQuickL">Quick add:</p>
      <div class="chipsrow cc-quick" role="group" aria-labelledby="ccQuickL">${QUICK.map(q => `<button type="button" data-quick="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    </section>
    <section class="cc-card paper"><span class="tape" aria-hidden="true"></span>
      <h3><span class="cc-num">3</span>Other costs <em>(optional)</em></h3>
      <p class="cc-help">Turn on only what you want to count.</p>
      <ul class="cc-exs">${EXTRAS.map(extraHTML).join('')}</ul>
    </section>
    <section class="cc-card paper"><span class="tape" aria-hidden="true"></span>
      <h3><span class="cc-num">4</span>Your price</h3>
      <p class="cc-lbl" id="ccMkL">How much profit do you want to add?</p>
      <div class="chipsrow cc-mk" role="group" aria-labelledby="ccMkL">${mk.map(v => `<button type="button" data-mk="${v}" aria-pressed="${O.markup === v}">+${v}%</button>`).join('')}
        <label class="cc-mkc"><span class="sr">Your own profit percent</span><input class="field" id="ccMarkup" data-o="markup" value="${esc(O.markup)}" ${count}><span>%</span></label></div>
      <div class="cc-row3">
        <div class="cc-f"><label for="ccRound">Round the price up to</label><select class="field" id="ccRound" data-o="round">${[['1', 'Nearest ₱1'], ['5', 'Nearest ₱5'], ['10', 'Nearest ₱10']].map(([v, t]) => `<option value="${v}"${O.round === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
        ${field('ccOwn', 'Or type your own price per piece', O.own, `data-o="own" ${money} placeholder="optional"`, 'See your profit at this price.')}
      </div>
    </section>
  </div>
  <aside class="cc-sum paper" aria-labelledby="ccSumT"><span class="tape" aria-hidden="true"></span>
    <h3 id="ccSumT">${ic('s-star')}Live result</h3>
    <div id="ccLive" aria-live="polite"></div>
    <div class="cc-btns">
      <button type="button" class="btn" data-cc="save" id="ccSave">${editId ? 'Save changes' : 'Save this order'}</button>
      <button type="button" class="btn ghost" data-cc="copy">Copy summary</button>
      <button type="button" class="btn ghost" data-cc="new">New order</button>
    </div>
    <p class="cc-msg" id="ccMsg" aria-live="polite"></p>
  </aside></div>`;
}
function updateLive() {
  const live = $('ccLive'); if (!live) return;
  const r = calc(O);
  O.materials.forEach((m, i) => { const e = $('ccMe' + i); if (e) e.textContent = r.lines[i].each ? `= ${peso(r.lines[i].each)} per product` : ''; });
  if (!r.cost) { live.innerHTML = `<p class="cc-empty">Add a material with its pack price to see your puhunan here.</p>`; return; }
  const lose = r.profit < 0;
  live.innerHTML = `
    <div class="cc-big"><span>Total puhunan for ${r.qty} ${r.qty > 1 ? 'pieces' : 'piece'}</span><b>${peso(r.cost)}</b><small>${peso(r.each)} per piece</small></div>
    <ul class="cc-parts">${r.parts.filter(p => p[1] > 0).map(([n, v]) => `<li><span>${esc(n)}</span><b>${peso(v)}</b></li>`).join('')}</ul>
    <div class="cc-big cc-price"><span>${r.own ? 'Your price' : 'Suggested price'}</span><b>${peso(r.sellEach)} <small>each</small></b><small>${peso(r.sell)} for the whole order</small></div>
    ${r.own ? `<p class="cc-note">Suggested price with +${num(O.markup)}%: <b>${peso(r.priceEach)}</b> each</p>` : ''}
    <div class="cc-profit${lose ? ' lose' : ''}"><span>${lose ? "You'll lose" : 'Your profit'}</span><b>${peso(Math.abs(r.profit))}</b><small>${pesoSigned(r.profit / r.qty)} per piece · ${Math.round(r.margin)}% of the price</small></div>
    ${lose ? `<p class="cc-warn">This price is lower than your puhunan. Try a higher price.</p>` : ''}
    ${stockCheckHTML(O)}`;
}
/* Does the member have enough in My stock for this order? Only materials with the same name as a stock item are checked. */
function stockCheckHTML(o) {
  if (!loaded || !stocks().length) return '';
  const { hit } = stockNeeds(o);
  if (!hit.length) return `<p class="cc-note cc-kcheck0">${ic('s-sparkle')}Tip: give a material the same name as an item in <b>My stock</b> to check if you have enough.</p>`;
  return `<div class="cc-kcheck"><p class="cc-lbl">Stock check</p><ul>${hit.map(({ s, need }) => { const have = +s.data.qty || 0, u = esc(unitOf(s.data)), ok = have >= need;
    return `<li class="${ok ? 'ok' : 'short'}"><span>${esc(s.data.name)}</span><b>${ok ? '✓' : '⚠'} need ${fmtN(need)} · have ${fmtN(have)} ${u}</b>${ok ? '' : `<small>Short by ${fmtN(need - have)} ${u}</small>`}</li>`; }).join('')}</ul></div>`;
}
function summaryText() {
  const r = calc(O);
  return [`${O.product || 'Order'} × ${r.qty}${O.customer ? ` (for ${O.customer})` : ''}`,
    ...r.parts.filter(p => p[1] > 0).map(([n, v]) => `${n}: ${peso(v)}`),
    `Total puhunan: ${peso(r.cost)} (${peso(r.each)} each)`,
    `Price: ${peso(r.sellEach)} each · ${peso(r.sell)} total`,
    `Profit: ${pesoSigned(r.profit)}`].join('\n');
}
async function saveOrder() {
  if (saving) return;
  const r = calc(O), msg = $('ccMsg');
  if (!O.product.trim()) { msg.textContent = 'Please type the product name first.'; $('ccProduct').focus(); return; }
  if (!r.cost) { msg.textContent = 'Please add at least one material with its price.'; return; }
  saving = true; $('ccSave').disabled = true; msg.textContent = 'Saving…';
  const data = { ...JSON.parse(JSON.stringify(O)), totals: { qty: r.qty, cost: r.cost, each: r.each, price: r.sellEach, sell: r.sell, profit: r.profit } };
  try {
    const saved = await call(() => P.circle.calcSave(opt.getCode(), 'order', editId, data));
    rows = rows.filter(x => x.id !== saved.id); rows.unshift(saved); editId = saved.id; saveDraft();
    msg.textContent = 'Saved! Find it in Saved orders.'; drawSavedCount();
    const s = $('ccSave'); if (s) s.textContent = 'Save changes';
  } catch (e) { msg.textContent = ''; }
  saving = false; const s = $('ccSave'); if (s) s.disabled = false;
}

/* ---- Saved orders ---- */
function ordersHTML() {
  if (!loaded) return `<p class="empty">Loading your saved orders…</p>`;
  const term = ordersQ.trim().toLowerCase();
  const all = orders(), list = all.filter(o => !term || `${o.data.product} ${o.data.customer}`.toLowerCase().includes(term));
  const tot = list.reduce((a, o) => { const t = o.data.totals || {}; a.cost += +t.cost || 0; a.sell += +t.sell || 0; a.profit += +t.profit || 0; return a; }, { cost: 0, sell: 0, profit: 0 });
  return `<div class="cc-toolbar">
      <div class="search"><label class="sr" for="ccOq">Search saved orders</label><input class="field" id="ccOq" type="search" placeholder="Search product or customer…" value="${esc(ordersQ)}" autocomplete="off"></div>
      <button type="button" class="btn ghost" data-cc="xlsorders"${all.length ? '' : ' disabled'}>${XLS_SVG}Download Excel</button>
    </div>
    ${all.length ? `<div class="cc-stats"><div class="paper"><span>Puhunan</span><b>${peso(tot.cost)}</b></div><div class="paper"><span>Sales</span><b>${peso(tot.sell)}</b></div><div class="paper"><span>Profit</span><b>${pesoSigned(tot.profit)}</b></div></div>` : ''}
    ${list.length ? `<ul class="cc-olist">${list.map(o => { const d = o.data, t = d.totals || {}; return `<li class="paper">
      <div class="cc-oh"><h4>${esc(d.product || 'Order')} <span>× ${esc(t.qty || d.qty)}</span></h4><p>${niceDay(d.date)}${d.customer ? ' · ' + esc(d.customer) : ''}</p></div>
      <dl class="cc-odl"><div><dt>Puhunan</dt><dd>${peso(t.cost)}</dd></div><div><dt>Price each</dt><dd>${peso(t.price)}</dd></div><div><dt>Order total</dt><dd>${peso(t.sell)}</dd></div><div><dt>Profit</dt><dd class="${(+t.profit || 0) < 0 ? 'neg' : ''}">${pesoSigned(+t.profit || 0)}</dd></div></dl>
      ${d.made ? `<p class="cc-made">${ic('s-star')}<span>Taken out of My stock on ${niceDay(d.made.at)}${(d.made.used || []).length ? `: ${esc(d.made.used.map(u => `${u.name} −${fmtN(u.n)}`).join(', '))}` : ''}</span></p>` : ''}
      <div class="cc-obtns">${d.made ? `<button type="button" class="btn ghost" data-oback="${esc(o.id)}">Put back in stock</button>` : `<button type="button" class="btn" data-omade="${esc(o.id)}">✓ I made this</button>`}<button type="button" class="btn ghost" data-oopen="${esc(o.id)}">Open</button><button type="button" class="btn ghost" data-oagain="${esc(o.id)}">Use for a new order</button><button type="button" class="cc-del" data-odel="${esc(o.id)}">Delete</button></div></li>`; }).join('')}</ul>`
      : `<p class="empty">${all.length ? 'No saved orders match that search.' : 'No saved orders yet. Use the Order calculator and tap "Save this order".'}</p>`}`;
}
function xlsOrders() {
  const head = ['Date', 'Product', 'Customer', 'Pieces', 'Materials', 'Waste', 'Electricity', 'Effort', 'Packaging', 'Delivery & other', 'Total puhunan', 'Puhunan per piece', 'Price per piece', 'Order total', 'Profit'];
  const data = orders().slice().sort((a, b) => String(a.data.date).localeCompare(String(b.data.date))).map(o => {
    const d = fixOrder(o.data), r = calc(d), get = n => { const p = r.parts.find(x => x[0].startsWith(n)); return p ? p[1] : 0; };
    return [d.date, d.product, d.customer, r.qty, get('Materials'), get('Waste'), get('Electricity'), get('Effort'), get('Packaging'), get('Delivery'), r.cost, r.each, r.sellEach, r.sell, r.profit];
  });
  const sum = i => data.reduce((t, r) => t + (+r[i] || 0), 0);
  const total = ['', '', 'Total', sum(3), sum(4), sum(5), sum(6), sum(7), sum(8), sum(9), sum(10), '', '', sum(13), sum(14)];
  download(xlsx('Saved orders', [head, ...data, [], total], [12, 26, 20, 8, 12, 10, 12, 10, 12, 16, 15, 16, 14, 13, 12], [3]), `printella-orders-${today()}.xlsx`);
}

/* ---- My stock (inventory) ----
   One record per item, kind 'stock': { name, unit, per (pieces in 1 pack), qty (pieces left now), price (1 pack, optional),
   low (warn when below, optional), log: [{ d: 'YYYY-MM-DD', n: +/- pieces, why }] newest first, last 60 kept }.
   "I made this" on a saved order takes the materials out of stock by name, and "Put back" returns them. */
const UNITS = ['pcs', 'sheets', 'rolls', 'meters', 'ml', 'grams'];
const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const fmtN = n => (Math.round((Number(n) || 0) * 100) / 100).toLocaleString('en-PH', { maximumFractionDigits: 2 });
const unitOf = d => UNITS.includes(d.unit) ? d.unit : 'pcs';
const stocks = () => rows.filter(r => r.kind === 'stock').sort((a, b) => norm(a.data.name).localeCompare(norm(b.data.name)));
const findStock = name => { const k = norm(name); return k ? stocks().find(s => norm(s.data.name) === k) : null; };
function stockState(d) { const q = +d.qty || 0; if (q <= 0) return 'out'; return num(d.low) && q < num(d.low) ? 'low' : 'ok'; }
const addLog = (d, n, why) => { d.log = [{ d: today(), n: Math.round(n * 100) / 100, why: String(why || '').slice(0, 80) }, ...(Array.isArray(d.log) ? d.log : [])].slice(0, 60); };
/* Pieces this order takes from each stock item: used for 1 product × pieces, plus waste %, rounded up to whole pieces. */
function stockNeeds(o) {
  o = fixOrder(o); const qty = Math.max(1, Math.floor(num(o.qty)) || 1), w = o.extras.waste.on ? 1 + num(o.extras.waste.pct) / 100 : 1;
  const by = new Map(), miss = [];
  for (const m of o.materials) {
    if (!m.name.trim() || !num(m.use)) continue;
    const s = findStock(m.name); if (!s) { miss.push(m.name.trim()); continue; }
    by.set(s.id, { s, need: (by.has(s.id) ? by.get(s.id).need : 0) + num(m.use) * qty * w });
  }
  const hit = [...by.values()].map(x => ({ ...x, need: Math.ceil(x.need - 1e-9) }));
  return { hit, miss };
}
async function saveStockData(id, d) {
  const saved = await call(() => P.circle.calcSave(opt.getCode(), 'stock', id, d));
  rows = rows.filter(x => x.id !== saved.id); rows.unshift(saved); return saved;
}
function stockHTML() {
  if (!loaded) return `<p class="empty">Loading your stock…</p>`;
  const all = stocks(), low = all.filter(s => stockState(s.data) !== 'ok');
  const value = all.reduce((s, x) => s + (num(x.data.per) && num(x.data.price) ? (+x.data.qty || 0) * num(x.data.price) / num(x.data.per) : 0), 0);
  const e = stockEdit ? (all.find(x => x.id === stockEdit) || {}).data || {} : {};
  const list = [...all].sort((a, b) => (stockState(a.data) === 'ok') - (stockState(b.data) === 'ok'));
  const known = [...new Set(orders().flatMap(o => (o.data.materials || []).map(m => String(m.name || '').trim())).filter(n => n && !findStock(n)))].slice(0, 50);
  const unitSel = (id, v) => `<div class="cc-f"><label for="${id}">Counted as</label><select class="field" id="${id}">${UNITS.map(u => `<option${u === v ? ' selected' : ''}>${u}</option>`).join('')}</select></div>`;
  return `<div class="cc-stats"><div class="paper"><span>Items</span><b>${all.length}</b></div><div class="paper${low.length ? ' cc-swarn' : ''}"><span>Running low</span><b>${low.length}</b></div><div class="paper"><span>Stock value</span><b>${peso(value)}</b></div></div>
  <div class="cc-grid cc-sgrid">
    <form class="cc-card paper cc-sform" id="ccStockForm" novalidate><span class="tape" aria-hidden="true"></span>
      <h3>${stockEdit ? 'Change this item' : 'Add an item'}</h3>
      ${field('ccKname', 'Item', e.name || '', 'maxlength="60" placeholder="e.g. Sticker paper A4" autocomplete="off" list="ccKnown" required')}
      <datalist id="ccKnown">${known.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="cc-row2">${unitSel('ccKunit', unitOf(e))}${field('ccKper', 'Pieces in 1 pack', e.per ? String(e.per) : '', `${count} placeholder="e.g. 20" required`)}</div>
      ${stockEdit ? field('ccKqty', 'Pieces left now', String(+e.qty || 0), `${count} required`, 'Change this if your real count is different.')
        : `<div class="cc-row2">${field('ccKpacks', 'Packs you have', '', `${count} placeholder="e.g. 2"`)}${field('ccKloose', 'Extra loose pieces', '', `${count} placeholder="optional"`)}</div>`}
      <div class="cc-row2">${field('ccKprice', 'Price of 1 pack', e.price ? String(e.price) : '', `${money} placeholder="optional"`)}${field('ccKlow', 'Warn me below', e.low ? String(e.low) : '', `${count} placeholder="optional"`)}</div>
      ${stockEdit ? '' : `<label class="cc-chk"><input type="checkbox" id="ccKspend"> Also add the packs to My spending</label>`}
      <p class="cc-kprev" id="ccKprev" aria-live="polite"></p>
      <div class="cc-btns"><button type="submit" class="btn" id="ccKbtn">${stockEdit ? 'Save changes' : 'Add to my stock'}</button>${stockEdit ? '<button type="button" class="btn ghost" data-cc="stockcancel">Cancel</button>' : ''}</div>
      <p class="cc-msg" id="ccKmsg" aria-live="polite"></p>
    </form>
    <div>
      <div class="cc-toolbar"><p class="cc-help cc-khelp">When you finish an order, open <b>Saved orders</b> and tap <b>✓ I made this</b>. The materials with the same name as your stock items are taken out automatically.</p>
        <button type="button" class="btn ghost" data-cc="xlsstock"${all.length ? '' : ' disabled'}>${XLS_SVG}Download Excel</button></div>
      ${list.length ? `<ul class="cc-olist cc-klist">${list.map(stockItemHTML).join('')}</ul>`
        : `<p class="empty">Nothing in your stock yet. Add what you have, like paper, ink, vinyl or packaging, and we'll count it down every time you make an order.</p>`}
    </div>
  </div>`;
}
function stockItemHTML(x) {
  const d = x.data, st = stockState(d), u = esc(unitOf(d)), q = +d.qty || 0, per = num(d.per), log = Array.isArray(d.log) ? d.log : [];
  const act = stockAct && stockAct.id === x.id ? stockAct.mode : '';
  const logLi = l => `<li><span>${niceDay(l.d)}</span><b class="${l.n < 0 ? 'neg' : 'pos'}">${l.n > 0 ? '+' : '−'}${fmtN(Math.abs(l.n))}</b><em>${esc(l.why)}</em></li>`;
  return `<li class="paper cc-kitem ${st}">
    <div class="cc-kh"><h4>${esc(d.name)}</h4>${st === 'ok' ? '' : `<span class="cc-kbadge">${st === 'out' ? 'Out of stock' : 'Running low'}</span>`}</div>
    <p class="cc-kleft"><b>${fmtN(q)}</b> ${u} left${per ? ` <small>≈ ${fmtN(q / per)} ${q / per === 1 ? 'pack' : 'packs'} · ${fmtN(per)} per pack${num(d.price) ? ` · ${peso(num(d.price) / per)} each` : ''}</small>` : ''}</p>
    ${act ? `<form class="cc-kact" data-kform="${esc(x.id)}" novalidate>
        ${act === 'buy' ? `${field('ccKn', 'How many packs did you buy?', '1', `${count} required`, per ? `1 pack = ${fmtN(per)} ${u}` : '')}${num(d.price) ? `<label class="cc-chk"><input type="checkbox" id="ccKsp" checked> Also add to My spending</label>` : ''}`
          : `${field('ccKn', `How many ${u} did you use?`, '', `${count} required`)}${field('ccKwhy', 'For what? (optional)', '', 'maxlength="60" autocomplete="off" placeholder="e.g. Test prints"')}`}
        <div class="cc-btns"><button type="submit" class="btn">${act === 'buy' ? 'Add to stock' : 'Take out'}</button><button type="button" class="btn ghost" data-cc="kcancel">Cancel</button></div>
        <p class="cc-msg" id="ccKamsg" aria-live="polite"></p></form>`
      : `<div class="cc-obtns"><button type="button" class="btn ghost" data-kbuy="${esc(x.id)}">+ Bought more</button><button type="button" class="btn ghost" data-kuse="${esc(x.id)}">− Used some</button><button type="button" class="btn ghost" data-kedit="${esc(x.id)}">Edit</button><button type="button" class="cc-del" data-kdel="${esc(x.id)}">Delete</button></div>`}
    ${log.length ? `<ul class="cc-klog">${log.slice(0, 3).map(logLi).join('')}</ul>${log.length > 3 ? `<details class="cc-kmore"><summary>See all history (${log.length})</summary><ul class="cc-klog">${log.slice(3).map(logLi).join('')}</ul></details>` : ''}` : ''}
  </li>`;
}
function stockPreview() {
  const p = $('ccKprev'); if (!p) return;
  const per = num($('ccKper').value), u = $('ccKunit').value;
  if (stockEdit) { p.textContent = ''; return; }
  const total = num($('ccKpacks').value) * per + num($('ccKloose').value);
  const price = num($('ccKprice').value), packs = num($('ccKpacks').value);
  p.textContent = total ? `= ${fmtN(total)} ${u} in stock${price && packs ? ` · ${peso(price * packs)} for ${fmtN(packs)} ${packs === 1 ? 'pack' : 'packs'}` : ''}` : '';
}
async function saveStock() {
  if (saving) return;
  const msg = $('ccKmsg'), name = $('ccKname').value.trim(), per = num($('ccKper').value);
  if (!name) { msg.textContent = 'Please type the item name.'; $('ccKname').focus(); return; }
  if (!per) { msg.textContent = 'Please type how many pieces are in 1 pack.'; $('ccKper').focus(); return; }
  const same = findStock(name); if (same && same.id !== stockEdit) { msg.textContent = `"${same.data.name}" is already in your stock. Use "+ Bought more" on it instead.`; return; }
  const old = stockEdit ? (rows.find(x => x.id === stockEdit) || {}).data || {} : {};
  const d = { ...old, name, unit: $('ccKunit').value, per, price: num($('ccKprice').value), low: num($('ccKlow').value) };
  let spend = null;
  if (stockEdit) {
    const q = num($('ccKqty').value), was = +old.qty || 0; d.qty = q;
    if (Math.abs(q - was) > 1e-9) addLog(d, q - was, 'Count corrected');
  } else {
    const packs = num($('ccKpacks').value); d.qty = packs * per + num($('ccKloose').value); d.log = [];
    addLog(d, d.qty, 'Starting stock');
    if ($('ccKspend').checked && packs && d.price) spend = { date: today(), item: `${name}, ${fmtN(packs)} ${packs === 1 ? 'pack' : 'packs'}`, store: '', amount: Math.round(packs * d.price * 100) / 100, note: 'From My stock' };
  }
  saving = true; $('ccKbtn').disabled = true; msg.textContent = 'Saving…';
  try {
    await saveStockData(stockEdit, d);
    if (spend) { const s = await call(() => P.circle.calcSave(opt.getCode(), 'expense', null, spend)); rows.unshift(s); }
    const wasEdit = !!stockEdit; stockEdit = null; saving = false; draw();
    const m = $('ccKmsg'); if (m) m.textContent = wasEdit ? 'Changes saved!' : `Added ${name}: ${fmtN(d.qty)} ${unitOf(d)}.${spend ? ` ${peso(spend.amount)} added to My spending.` : ''}`;
    if (!wasEdit) { const f = $('ccKname'); if (f) f.focus(); }
    return;
  } catch (e) { msg.textContent = ''; }
  saving = false; const b = $('ccKbtn'); if (b) b.disabled = false;
}
async function stockMove(form) {
  if (saving) return;
  const x = rows.find(r => r.id === form.dataset.kform); if (!x) return;
  const d = JSON.parse(JSON.stringify(x.data)), u = unitOf(d), n = num($('ccKn').value), msg = $('ccKamsg');
  if (!n) { msg.textContent = 'Please type a number.'; $('ccKn').focus(); return; }
  let spend = null;
  if (stockAct.mode === 'buy') {
    const add = n * (num(d.per) || 1); d.qty = (+d.qty || 0) + add; addLog(d, add, `Bought ${fmtN(n)} ${n === 1 ? 'pack' : 'packs'}`);
    const sp = $('ccKsp'); if (sp && sp.checked && num(d.price)) spend = { date: today(), item: `${d.name}, ${fmtN(n)} ${n === 1 ? 'pack' : 'packs'}`, store: '', amount: Math.round(n * num(d.price) * 100) / 100, note: 'From My stock' };
  } else {
    const have = +d.qty || 0, take = Math.min(n, have);
    if (n > have && !confirm(`You only have ${fmtN(have)} ${u} of ${d.name}. Take out ${fmtN(have)} and set it to 0?`)) return;
    d.qty = have - take; addLog(d, -take, $('ccKwhy').value.trim() || 'Used');
  }
  saving = true; msg.textContent = 'Saving…';
  try {
    await saveStockData(x.id, d);
    if (spend) { const s = await call(() => P.circle.calcSave(opt.getCode(), 'expense', null, spend)); rows.unshift(s); }
    stockAct = null; saving = false; draw(); say(`${d.name}: ${fmtN(d.qty)} ${u} left.${spend ? ` ${peso(spend.amount)} added to My spending.` : ''}`);
    return;
  } catch (e) { msg.textContent = ''; }
  saving = false;
}
/* Saved order → "I made this": take its materials out of stock. "Put back" returns exactly what was taken. */
async function orderMade(o) {
  if (saving) return;
  const { hit, miss } = stockNeeds(o.data);
  if (!hit.length) { alert(stocks().length ? 'None of the materials in this order are in My stock. Add them in My stock with the same names, then try again.' : 'Your stock is empty. Add your materials in My stock first.'); return; }
  const lines = hit.map(({ s, need }) => { const have = +s.data.qty || 0, u = unitOf(s.data); return `• ${s.data.name}: −${fmtN(need)} ${u} (${fmtN(have)} → ${fmtN(Math.max(0, have - need))})${need > have ? ` ⚠ you only have ${fmtN(have)}` : ''}`; });
  if (!confirm(`Take these out of My stock for "${o.data.product || 'this order'}"?\n\n${lines.join('\n')}${miss.length ? `\n\nNot in My stock (skipped): ${miss.join(', ')}` : ''}`)) return;
  saving = true;
  const used = [], why = `${o.data.product || 'Order'} × ${Math.max(1, Math.floor(num(o.data.qty)) || 1)}`.slice(0, 80);
  try {
    for (const { s, need } of hit) {
      const d = JSON.parse(JSON.stringify(s.data)), have = +d.qty || 0, take = Math.min(need, have);
      d.qty = have - take; addLog(d, -take, why); await saveStockData(s.id, d); used.push({ id: s.id, name: d.name, n: take });
    }
    const saved = await call(() => P.circle.calcSave(opt.getCode(), 'order', o.id, { ...o.data, made: { at: today(), used } }));
    rows = rows.filter(x => x.id !== saved.id); rows.unshift(saved);
    say(`Done! Taken out of My stock: ${used.map(u => `${u.name} −${fmtN(u.n)}`).join(', ')}.`);
  } catch (e) { if (used.length) say('Some items were taken out before the error. Check My stock.'); }
  saving = false; draw();
}
async function orderPutBack(o) {
  if (saving) return;
  const used = (o.data.made && o.data.made.used) || [];
  if (!confirm(`Put these back in My stock?\n\n${used.map(u => `• ${u.name}: +${fmtN(u.n)}`).join('\n') || '(nothing was taken)'}`)) return;
  saving = true;
  try {
    for (const u of used) {
      const s = rows.find(r => r.id === u.id && r.kind === 'stock'); if (!s) continue;
      const d = JSON.parse(JSON.stringify(s.data)); d.qty = (+d.qty || 0) + u.n; addLog(d, u.n, `Put back: ${o.data.product || 'Order'}`); await saveStockData(s.id, d);
    }
    const { made, ...rest } = o.data;
    const saved = await call(() => P.circle.calcSave(opt.getCode(), 'order', o.id, rest));
    rows = rows.filter(x => x.id !== saved.id); rows.unshift(saved); say('Put back in My stock.');
  } catch (e) {}
  saving = false; draw();
}
function xlsStock() {
  const head = ['Item', 'Counted as', 'Pieces in 1 pack', 'Left now', 'Packs left', 'Price of 1 pack', 'Cost per piece', 'Value', 'Warn me below', 'Status'];
  const data = stocks().map(s => { const d = s.data, per = num(d.per), q = +d.qty || 0, each = per && num(d.price) ? num(d.price) / per : 0, st = stockState(d);
    return [d.name, unitOf(d), per, q, per ? q / per : '', num(d.price) || '', each || '', each ? each * q : '', num(d.low) || '', st === 'ok' ? 'OK' : st === 'out' ? 'Out of stock' : 'Running low']; });
  download(xlsx('My stock', [head, ...data], [28, 11, 15, 10, 11, 14, 13, 12, 14, 14]), `printella-stock-${today()}.xlsx`);
}

/* ---- My spending ---- */
function spendHTML() {
  if (!loaded) return `<p class="empty">Loading your spending…</p>`;
  const all = spends(), ws = dayKey(weekStart()), mk = monthKey(today());
  const sum = l => l.reduce((s, x) => s + (+x.data.amount || 0), 0);
  const week = sum(all.filter(x => x.data.date >= ws && x.data.date <= today())), month = sum(all.filter(x => monthKey(x.data.date) === mk));
  const months = [...new Set([mk, ...all.map(x => monthKey(x.data.date))])].sort().reverse();
  if (spendMonth && spendMonth !== 'all' && !months.includes(spendMonth)) spendMonth = '';
  const sel = spendMonth || mk, list = sel === 'all' ? all : all.filter(x => monthKey(x.data.date) === sel);
  const e = spendEdit ? (all.find(x => x.id === spendEdit) || {}).data || {} : {};
  const stores = [...new Set(all.map(x => String(x.data.store || '').trim()).filter(Boolean))].slice(0, 50);
  const groups = []; for (const x of list) { const g = groups[groups.length - 1]; if (g && g.d === x.data.date) g.l.push(x); else groups.push({ d: x.data.date, l: [x] }); }
  return `<div class="cc-stats"><div class="paper"><span>This week</span><b>${peso(week)}</b></div><div class="paper"><span>This month</span><b>${peso(month)}</b></div><div class="paper"><span>${sel === 'all' ? 'All time' : niceMonth(sel)}</span><b>${peso(sum(list))}</b></div></div>
  <div class="cc-grid cc-sgrid">
    <form class="cc-card paper cc-sform" id="ccSpendForm" novalidate><span class="tape" aria-hidden="true"></span>
      <h3>${spendEdit ? 'Change this record' : 'Add what you bought'}</h3>
      ${field('ccSdate', 'Date', e.date || today(), 'type="date" required')}
      ${field('ccSitem', 'What did you buy?', e.item || '', 'maxlength="80" placeholder="e.g. Sticker paper, 2 packs" autocomplete="off" required')}
      ${field('ccSstore', 'Store or supplier', e.store || '', 'maxlength="60" placeholder="e.g. Shopee, National Book Store" autocomplete="off" list="ccStores"')}
      <datalist id="ccStores">${stores.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
      ${field('ccSamt', 'How much?', e.amount ? String(e.amount) : '', `${money} required`)}
      ${field('ccSnote', 'Note (optional)', e.note || '', 'maxlength="120" autocomplete="off"')}
      <div class="cc-btns"><button type="submit" class="btn" id="ccSbtn">${spendEdit ? 'Save changes' : 'Add to my spending'}</button>${spendEdit ? '<button type="button" class="btn ghost" data-cc="spendcancel">Cancel</button>' : ''}</div>
      <p class="cc-msg" id="ccSmsg" aria-live="polite"></p>
    </form>
    <div>
      <div class="cc-toolbar">
        <div class="cc-f"><label for="ccSmonth">Show</label><select class="field" id="ccSmonth">${months.map(m => `<option value="${m}"${m === sel ? ' selected' : ''}>${niceMonth(m)}</option>`).join('')}<option value="all"${sel === 'all' ? ' selected' : ''}>All time</option></select></div>
        <button type="button" class="btn ghost" data-cc="xlsspend"${all.length ? '' : ' disabled'}>${XLS_SVG}Download Excel</button>
      </div>
      ${groups.length ? groups.map(g => `<div class="cc-day"><h4><span>${niceDay(g.d)}</span><b>${peso(sum(g.l))}</b></h4><ul>${g.l.map(x => `<li>
        <div><b>${esc(x.data.item)}</b>${x.data.store || x.data.note ? `<small>${esc([x.data.store, x.data.note].filter(Boolean).join(' · '))}</small>` : ''}</div>
        <span class="cc-amt">${peso(x.data.amount)}</span>
        <span class="cc-ib"><button type="button" data-sedit="${esc(x.id)}" aria-label="Change ${esc(x.data.item)}">Edit</button><button type="button" data-sdel="${esc(x.id)}" aria-label="Delete ${esc(x.data.item)}">Delete</button></span></li>`).join('')}</ul></div>`).join('')
        : `<p class="empty">${all.length ? 'Nothing recorded for this month.' : 'Nothing recorded yet. Add what you buy for your shop, like paper, ink or packaging, to see how much you spend each week.'}</p>`}
    </div>
  </div>`;
}
async function saveSpend(form) {
  if (saving) return;
  const msg = $('ccSmsg'), item = $('ccSitem').value.trim(), amount = num($('ccSamt').value), date = $('ccSdate').value || today();
  if (!item) { msg.textContent = 'Please type what you bought.'; $('ccSitem').focus(); return; }
  if (!amount) { msg.textContent = 'Please type how much you paid.'; $('ccSamt').focus(); return; }
  const data = { date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today(), item, store: $('ccSstore').value.trim(), amount: Math.round(amount * 100) / 100, note: $('ccSnote').value.trim() };
  saving = true; $('ccSbtn').disabled = true; msg.textContent = 'Saving…';
  try {
    const saved = await call(() => P.circle.calcSave(opt.getCode(), 'expense', spendEdit, data));
    rows = rows.filter(x => x.id !== saved.id); rows.unshift(saved);
    const wasEdit = !!spendEdit; spendEdit = null; spendMonth = monthKey(data.date);
    saving = false; draw(); const m = $('ccSmsg'); if (m) m.textContent = wasEdit ? 'Changes saved!' : `Added ${peso(data.amount)} for ${data.item}.`;
    const f = $('ccSitem'); if (f && !wasEdit) f.focus();
    return;
  } catch (e) { msg.textContent = ''; }
  saving = false; const b = $('ccSbtn'); if (b) b.disabled = false;
}
function xlsSpend() {
  const list = spends().slice().reverse();
  const rowsX = [['Date', 'What I bought', 'Store or supplier', 'Amount', 'Note'], ...list.map(x => [x.data.date, x.data.item, x.data.store || '', +x.data.amount || 0, x.data.note || ''])];
  rowsX.push([], ['', '', 'Total', list.reduce((s, x) => s + (+x.data.amount || 0), 0), '']);
  download(xlsx('My spending', rowsX, [12, 32, 24, 12, 30]), `printella-spending-${today()}.xlsx`);
}

/* ---- Events ---- */
function bind() {
  root.addEventListener('click', async e => {
    const t = e.target;
    const v = t.closest('[data-cv]'); if (v) { view = v.dataset.cv; spendEdit = null; stockEdit = null; stockAct = null; draw(); if (!loaded) loadRows(); return; }
    const om = t.closest('[data-omade],[data-oback]');
    if (om) { const r = rows.find(x => x.id === (om.dataset.omade || om.dataset.oback)); if (r) (om.dataset.omade ? orderMade : orderPutBack)(r); return; }
    const kb = t.closest('[data-kbuy],[data-kuse]');
    if (kb) { stockAct = { id: kb.dataset.kbuy || kb.dataset.kuse, mode: kb.dataset.kbuy ? 'buy' : 'use' }; stockEdit = null; draw(); const f = $('ccKn'); if (f) { f.focus(); f.select(); } return; }
    const ke = t.closest('[data-kedit]'); if (ke) { stockEdit = ke.dataset.kedit; stockAct = null; draw(); const f = $('ccKname'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); f.focus({ preventScroll: true }); } return; }
    const q = t.closest('[data-quick]');
    if (q) { const blank = O.materials.findIndex(m => !m.name.trim() && !m.price); if (blank >= 0) O.materials[blank].name = q.dataset.quick; else O.materials.push({ name: q.dataset.quick, price: '', pack: '', use: '1' }); saveDraft(); draw(); const i = blank >= 0 ? blank : O.materials.length - 1; const f = $('ccMp' + i); if (f) f.focus(); return; }
    const mk = t.closest('[data-mk]'); if (mk) { O.markup = mk.dataset.mk; $('ccMarkup').value = O.markup; root.querySelectorAll('[data-mk]').forEach(b => b.setAttribute('aria-pressed', String(b === mk))); saveDraft(); updateLive(); return; }
    const op = t.closest('[data-oopen],[data-oagain]');
    if (op) {
      const id = op.dataset.oopen || op.dataset.oagain, r = rows.find(x => x.id === id); if (!r) return;
      const { totals, ...d } = r.data; O = fixOrder(JSON.parse(JSON.stringify(d)));
      if (op.dataset.oagain) { editId = null; delete O.made; O.customer = ''; O.qty = '1'; O.date = today(); O.own = ''; } else editId = id;
      saveDraft(); view = 'calc'; draw(); root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (op.dataset.oagain) { const f = $('ccQty'); f.focus(); f.select(); }
      return;
    }
    const od = t.closest('[data-odel],[data-sdel],[data-kdel]');
    if (od) {
      const id = od.dataset.odel || od.dataset.sdel || od.dataset.kdel, r = rows.find(x => x.id === id); if (!r) return;
      if (!confirm(`Delete "${r.data.product || r.data.item || r.data.name}"? This can't be undone.`)) return;
      try { await call(() => P.circle.calcDelete(opt.getCode(), id)); rows = rows.filter(x => x.id !== id); if (editId === id) { editId = null; saveDraft(); } if (spendEdit === id) spendEdit = null; if (stockEdit === id) stockEdit = null; draw(); say('Deleted.'); } catch (err) {}
      return;
    }
    const se = t.closest('[data-sedit]'); if (se) { spendEdit = se.dataset.sedit; draw(); $('ccSitem').focus(); return; }
    const b = t.closest('[data-cc]'); if (!b) return;
    const a = b.dataset.cc;
    if (a === 'addmat') { O.materials.push({ name: '', price: '', pack: '', use: '1' }); saveDraft(); draw(); $('ccMn' + (O.materials.length - 1)).focus(); }
    else if (a === 'delmat') { O.materials.splice(+b.dataset.i, 1); if (!O.materials.length) O.materials = blankOrder().materials; saveDraft(); draw(); }
    else if (a === 'save') saveOrder();
    else if (a === 'new') { if ((O.product || O.materials.some(m => m.price)) && !editId && !confirm('Clear this order and start a new one?')) return; O = blankOrder(); editId = null; saveDraft(); draw(); $('ccProduct').focus(); }
    else if (a === 'copy') { let ok = false; try { await navigator.clipboard.writeText(summaryText()); ok = true; } catch (err) {} $('ccMsg').textContent = ok ? 'Summary copied! You can paste it anywhere.' : "Copy didn't work here, sorry."; }
    else if (a === 'xlsorders') xlsOrders();
    else if (a === 'xlsspend') xlsSpend();
    else if (a === 'spendcancel') { spendEdit = null; draw(); }
    else if (a === 'stockcancel') { stockEdit = null; draw(); }
    else if (a === 'kcancel') { stockAct = null; draw(); }
    else if (a === 'xlsstock') xlsStock();
  });
  root.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.o) { O[t.dataset.o] = t.value; if (t.dataset.o === 'markup') root.querySelectorAll('[data-mk]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mk === t.value.trim()))); }
    else if (t.dataset.m) {
      const i = +t.closest('[data-i]').dataset.i, m = O.materials[i]; m[t.dataset.m] = t.value;
      /* Picked an item from My stock: fill in its pack price and pieces if those are still empty. */
      if (t.dataset.m === 'name') { const s = findStock(t.value); if (s) {
        if (!m.price && num(s.data.price)) { m.price = String(s.data.price); const f = $('ccMp' + i); if (f) f.value = m.price; }
        if (!m.pack && num(s.data.per)) { m.pack = String(s.data.per); const f = $('ccMk' + i); if (f) f.value = m.pack; } } }
    }
    else if (t.dataset.x) { const [k, f] = t.dataset.x.split('.'); O.extras[k][f] = t.value; }
    else if (t.closest('#ccStockForm')) { stockPreview(); return; }
    else if (t.id === 'ccOq') { ordersQ = t.value; const pos = t.selectionStart; draw(); const q = $('ccOq'); q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) {} return; }
    else return;
    if ($('ccMsg')) $('ccMsg').textContent = '';
    saveDraft(); updateLive();
  });
  root.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.xon) { O.extras[t.dataset.xon].on = t.checked; const li = t.closest('.cc-ex'); li.classList.toggle('on', t.checked); li.querySelector('.cc-exin').hidden = !t.checked; saveDraft(); updateLive(); if (t.checked) { const f = li.querySelector('.cc-exin input'); if (f) f.focus(); } }
    else if (t.id === 'ccRound' || t.id === 'ccDate') { O[t.dataset.o] = t.value; saveDraft(); updateLive(); }
    else if (t.id === 'ccSmonth') { spendMonth = t.value; draw(); }
  });
  root.addEventListener('submit', e => {
    if (e.target.id === 'ccSpendForm') { e.preventDefault(); saveSpend(e.target); }
    else if (e.target.id === 'ccStockForm') { e.preventDefault(); saveStock(); }
    else if (e.target.dataset.kform) { e.preventDefault(); stockMove(e.target); }
  });
}

/* ---- Pictures ---- */
const CALC_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="6" width="40" height="52" rx="10" fill="var(--paper)" stroke="var(--stroke)" stroke-width="2.5"/><rect x="18" y="12" width="28" height="12" rx="4" fill="var(--soft)" stroke="var(--stroke)" stroke-width="2"/><g fill="var(--accent)" stroke="var(--stroke)" stroke-width="1.6"><rect x="18" y="29" width="8" height="7" rx="2.5"/><rect x="28" y="29" width="8" height="7" rx="2.5"/><rect x="38" y="29" width="8" height="7" rx="2.5"/><rect x="18" y="39" width="8" height="7" rx="2.5"/><rect x="28" y="39" width="8" height="7" rx="2.5"/><rect x="18" y="49" width="18" height="5" rx="2.5"/></g><rect x="38" y="39" width="8" height="15" rx="2.5" fill="#ffd36b" stroke="var(--stroke)" stroke-width="1.6"/><path d="M41 19h2m-6 0h2" stroke="var(--stroke)" stroke-width="2" stroke-linecap="round"/><path d="M50 2c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6z" fill="#ffd36b" stroke="var(--stroke)" stroke-width="1.4"/></svg>`;
const XLS_SVG = `<svg class="cc-xls" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#2f9e62"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;

/* ---- Public ---- */
window.PrintellaCalc = {
  CALC_SVG,
  /* o: { getCode, getUser, toast, errMsg, onAuthError } */
  init(o) { opt = o; },
  show() {
    if (!opt) return;
    root = root || $('cmCalc');
    const u = opt.getUser() || '';
    if (root.dataset.ready !== '1' || u !== user) {
      user = u; rows = []; loaded = false; view = view || 'calc'; spendEdit = null; ordersQ = ''; spendMonth = '';
      O = blankOrder(); editId = null;
      try { const d = JSON.parse(store.get(draftKey()) || 'null'); if (d && d.O) { O = fixOrder(d.O); editId = d.editId || null; } } catch (e) {}
      if (root.dataset.ready !== '1') { shell(); root.dataset.ready = '1'; }
      if (!bound) { bind(); bound = true; }
      draw(); loadRows();
    }
  },
  /* Logged out: forget what is on screen (the draft stays on this device). */
  reset() { if (root) { root.innerHTML = ''; root.dataset.ready = ''; } user = ''; rows = []; loaded = false; view = 'calc'; },
  _calc: calc
};
})();
