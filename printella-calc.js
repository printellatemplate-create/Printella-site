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
function xlsx(sheetName, rows, widths) {
  const x = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const body = rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => {
    const ref = col(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : (typeof v === 'number' ? ' s="2"' : '');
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
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet ${NS}><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFDE2EC"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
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
  loadingRows = false; if (view !== 'calc') draw(); else drawSavedCount();
}

/* ---- Shell ---- */
function shell() {
  root.innerHTML = `
  <div class="cc-head paper"><span class="tape" aria-hidden="true"></span>
    <div class="cc-title"><span class="cc-ico">${CALC_SVG}</span><div><h2>Cost Calculator</h2><p>Know your puhunan and the right price for every order. Saved only for you.</p></div></div>
    <button type="button" class="btn ghost cc-colors" data-cc="colors">${ic('s-heart')}Change colors</button>
  </div>
  <div class="seg cc-tabs" role="group" aria-label="Cost Calculator sections">
    <button type="button" data-cv="calc">Order calculator</button>
    <button type="button" data-cv="spend">My spending</button>
    <button type="button" data-cv="orders">Saved orders<span class="n" id="ccN"></span></button>
  </div>
  <div id="ccBody"></div>`;
}
function drawSavedCount() { const n = $('ccN'); if (n) n.textContent = loaded ? orders().length : ''; }
function draw() {
  root.querySelectorAll('[data-cv]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cv === view)));
  drawSavedCount();
  const b = $('ccBody');
  if (view === 'calc') b.innerHTML = calcHTML(), updateLive();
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
    <div class="cc-f cc-mname"><label for="ccMn${i}">Material</label><input class="field" id="ccMn${i}" data-m="name" value="${esc(m.name)}" maxlength="60" placeholder="e.g. Cardstock 250gsm" autocomplete="off"></div>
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
    ${lose ? `<p class="cc-warn">This price is lower than your puhunan. Try a higher price.</p>` : ''}`;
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
      <div class="cc-obtns"><button type="button" class="btn ghost" data-oopen="${esc(o.id)}">Open</button><button type="button" class="btn ghost" data-oagain="${esc(o.id)}">Use for a new order</button><button type="button" class="cc-del" data-odel="${esc(o.id)}">Delete</button></div></li>`; }).join('')}</ul>`
      : `<p class="empty">${all.length ? 'No saved orders match that search.' : 'No saved orders yet. Use the Order calculator and tap "Save this order".'}</p>`}`;
}
function xlsOrders() {
  const head = ['Date', 'Product', 'Customer', 'Pieces', 'Materials', 'Waste', 'Electricity', 'Effort', 'Packaging', 'Delivery & other', 'Total puhunan', 'Puhunan per piece', 'Price per piece', 'Order total', 'Profit'];
  const data = orders().slice().sort((a, b) => String(a.data.date).localeCompare(String(b.data.date))).map(o => {
    const d = fixOrder(o.data), r = calc(d), get = n => { const p = r.parts.find(x => x[0].startsWith(n)); return p ? p[1] : 0; };
    return [d.date, d.product, d.customer, r.qty, get('Materials'), get('Waste'), get('Electricity'), get('Effort'), get('Packaging'), get('Delivery'), r.cost, r.each, r.sellEach, r.sell, r.profit];
  });
  download(xlsx('Saved orders', [head, ...data], [12, 26, 18, 8, 12, 10, 12, 10, 12, 16, 15, 16, 14, 13, 12]), `printella-orders-${today()}.xlsx`);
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
    const v = t.closest('[data-cv]'); if (v) { view = v.dataset.cv; spendEdit = null; draw(); if (!loaded) loadRows(); return; }
    const q = t.closest('[data-quick]');
    if (q) { const blank = O.materials.findIndex(m => !m.name.trim() && !m.price); if (blank >= 0) O.materials[blank].name = q.dataset.quick; else O.materials.push({ name: q.dataset.quick, price: '', pack: '', use: '1' }); saveDraft(); draw(); const i = blank >= 0 ? blank : O.materials.length - 1; const f = $('ccMp' + i); if (f) f.focus(); return; }
    const mk = t.closest('[data-mk]'); if (mk) { O.markup = mk.dataset.mk; $('ccMarkup').value = O.markup; root.querySelectorAll('[data-mk]').forEach(b => b.setAttribute('aria-pressed', String(b === mk))); saveDraft(); updateLive(); return; }
    const op = t.closest('[data-oopen],[data-oagain]');
    if (op) {
      const id = op.dataset.oopen || op.dataset.oagain, r = rows.find(x => x.id === id); if (!r) return;
      const { totals, ...d } = r.data; O = fixOrder(JSON.parse(JSON.stringify(d)));
      if (op.dataset.oagain) { editId = null; O.customer = ''; O.qty = '1'; O.date = today(); O.own = ''; } else editId = id;
      saveDraft(); view = 'calc'; draw(); root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (op.dataset.oagain) { const f = $('ccQty'); f.focus(); f.select(); }
      return;
    }
    const od = t.closest('[data-odel],[data-sdel]');
    if (od) {
      const id = od.dataset.odel || od.dataset.sdel, r = rows.find(x => x.id === id); if (!r) return;
      if (!confirm(`Delete "${r.data.product || r.data.item}"? This can't be undone.`)) return;
      try { await call(() => P.circle.calcDelete(opt.getCode(), id)); rows = rows.filter(x => x.id !== id); if (editId === id) { editId = null; saveDraft(); } if (spendEdit === id) spendEdit = null; draw(); say('Deleted.'); } catch (err) {}
      return;
    }
    const se = t.closest('[data-sedit]'); if (se) { spendEdit = se.dataset.sedit; draw(); $('ccSitem').focus(); return; }
    const b = t.closest('[data-cc]'); if (!b) return;
    const a = b.dataset.cc;
    if (a === 'colors') { const cz = $('cz'); if (cz) { scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => { cz.open = true; const s = cz.querySelector('summary'); if (s) s.focus({ preventScroll: true }); }, 50); } }
    else if (a === 'addmat') { O.materials.push({ name: '', price: '', pack: '', use: '1' }); saveDraft(); draw(); $('ccMn' + (O.materials.length - 1)).focus(); }
    else if (a === 'delmat') { O.materials.splice(+b.dataset.i, 1); if (!O.materials.length) O.materials = blankOrder().materials; saveDraft(); draw(); }
    else if (a === 'save') saveOrder();
    else if (a === 'new') { if ((O.product || O.materials.some(m => m.price)) && !editId && !confirm('Clear this order and start a new one?')) return; O = blankOrder(); editId = null; saveDraft(); draw(); $('ccProduct').focus(); }
    else if (a === 'copy') { let ok = false; try { await navigator.clipboard.writeText(summaryText()); ok = true; } catch (err) {} $('ccMsg').textContent = ok ? 'Summary copied! You can paste it anywhere.' : "Copy didn't work here, sorry."; }
    else if (a === 'xlsorders') xlsOrders();
    else if (a === 'xlsspend') xlsSpend();
    else if (a === 'spendcancel') { spendEdit = null; draw(); }
  });
  root.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.o) { O[t.dataset.o] = t.value; if (t.dataset.o === 'markup') root.querySelectorAll('[data-mk]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mk === t.value.trim()))); }
    else if (t.dataset.m) { const i = +t.closest('[data-i]').dataset.i; O.materials[i][t.dataset.m] = t.value; }
    else if (t.dataset.x) { const [k, f] = t.dataset.x.split('.'); O.extras[k][f] = t.value; }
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
  root.addEventListener('submit', e => { if (e.target.id === 'ccSpendForm') { e.preventDefault(); saveSpend(e.target); } });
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
