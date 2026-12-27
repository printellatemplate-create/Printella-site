/* ID Photo Maker: "My ID photo business" (calculator, history, inventory) and the link to the page around it.
   parent.PrintellaIdp gives { name, expires, records, save(kind, id, data), remove(id) }. Records live in
   idphoto_records in Supabase, under the person's code. No photos are ever saved. */
(() => {
const $ = i => document.getElementById(i), B = parent.PrintellaIdp || { records: [], save: async (kind, id, data) => ({ id: id || 'x' + Math.random(), kind, data, created_at: new Date().toISOString() }), remove: async () => {} };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(/[₱,\s]/g, '')); return isFinite(n) && n > 0 ? Math.min(n, 1e7) : 0 }, r2 = n => Math.round(n * 100) / 100;
const peso = n => (n < 0 ? '−' : '') + '₱' + Math.abs(r2(n)).toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const nice = s => { const [y, m, d] = s.split('-'); return new Date(y, m - 1, d).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) };
const mem = { get: k => { try { return localStorage.getItem('printella-idp-' + k) || '' } catch (e) { return '' } }, set: (k, v) => { try { localStorage.setItem('printella-idp-' + k, v) } catch (e) {} } };
let recs = [...(B.records || [])], per = 'month', shown = 20, view = 'calc', busy = false;
const jobs = () => recs.filter(r => r.kind === 'job').sort((a, b) => (b.data.date + b.created_at).localeCompare(a.data.date + a.created_at)), stocks = () => recs.filter(r => r.kind === 'stock');
const say = t => { $('rmsg').textContent = t }, left = s => Math.max(0, +s.data.left || 0);
const what = q => [[q.p2, '2×2'], [q.p1, '1×1'], [q.pp, 'passport']].filter(x => x[0]).map(x => x.join(' pcs ')).join(' + ') || 'No photos';
const put = r => { const i = recs.findIndex(x => x.id === r.id); i < 0 ? recs.unshift(r) : recs[i] = r };
const WHY = { expired: 'Your access has ended. Refresh the page to renew.', off: 'This code is turned off. Please message us.', too_many_records: 'Your list is full. Delete some old records first.', device_limit: 'This code is already used on 2 devices.' };
async function act(fn, ok) { if (busy) return; busy = true; say('Saving…'); try { await fn(); say(ok) } catch (e) { console.warn(e); say(WHY[e && e.idp] || 'Not saved. Check your internet and try again.') } busy = false; draw() }

function math() { const j = forJob(), price = num($('jp').value), paper = num($('jc').value) * j.pages, ink = num($('ji').value) * j.pages, other = num($('jo').value), cost = r2(paper + ink + other); return { ...j, price, paper$: paper, ink, other, cost, profit: r2(price - cost) } }
window.jobInfo = () => {
  const j = math(), n = j.q.p2 + j.q.p1 + j.q.pp;
  $('jobWhat').textContent = n ? `This job: ${what(j.q)}, ${j.pages} page${j.pages > 1 ? 's' : ''} of ${j.paper}. Change it in the Print tab above.` : 'Choose how many photos in the Print tab above first.';
  $('jobCards').innerHTML = `<div>Paper<b>${peso(j.paper$)}</b></div><div>Ink<b>${peso(j.ink)}</b></div><div>Total cost<b>${peso(j.cost)}</b></div><div class="main">${j.profit < 0 ? 'You lose' : 'Your profit'}<b>${peso(Math.abs(j.profit))}</b></div>`;
  $('jobSave').disabled = !j.pages || !j.price;
};
function draw() {
  for (const v of ['calc', 'hist', 'stock']) { $('r-' + v).setAttribute('aria-selected', v === view); $('q-' + v).hidden = v !== view }
  /* paper choices */
  const cur = $('js').value, ss = stocks();
  $('js').innerHTML = `<option value="">Not in my inventory</option>` + ss.map(s => `<option value="${esc(s.id)}">${esc(s.data.name)} (${left(s)} left)</option>`).join('');
  $('js').value = ss.some(s => s.id === cur) ? cur : ss.some(s => s.id === mem.get('stock')) && !draw.did ? mem.get('stock') : ''; if (!draw.did) { draw.did = 1; pick() }
  /* history */
  const t = new Date(), today = day(t), all = jobs(), list = all.filter(j => per === 'all' || (per === 'day' ? j.data.date === today : j.data.date.startsWith(today.slice(0, per === 'month' ? 7 : 4)))), sum = f => list.reduce((a, j) => a + (f(j.data) || 0), 0), un = list.filter(j => !j.data.paid);
  document.querySelectorAll('#per button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === per));
  $('sum').innerHTML = `<div>Jobs<b>${list.length}</b></div><div>Photos made<b>${sum(d => d.q.p2 + d.q.p1 + d.q.pp)}</b></div><div>Sales<b>${peso(sum(d => d.price))}</b></div><div class="main">Profit<b>${peso(sum(d => d.profit))}</b></div>` + (un.length ? `<div style="grid-column:1/-1">Not yet paid: <b>${peso(un.reduce((a, j) => a + j.data.price, 0))}</b>${un.length} job${un.length > 1 ? 's' : ''}</div>` : '');
  $('jobs').innerHTML = list.slice(0, shown).map(({ id, data: d }) => `<li><div><b>${esc(d.name || 'No name')}</b><small>${nice(d.date)} · ${esc(what(d.q))}</small><small>${d.pages} page${d.pages > 1 ? 's' : ''} ${esc(d.paper)}</small></div><div class="r"><b>${peso(d.price)}</b><small class="${d.profit < 0 ? 'neg' : ''}">Profit ${peso(d.profit)}</small></div><div class="row"><button class="chip" data-paid="${esc(id)}" aria-pressed="${!!d.paid}">${d.paid ? 'Paid' : 'Mark as paid'}</button><button class="chip" data-del="${esc(id)}">Delete</button></div></li>`).join('') || `<li><p class="hint">${all.length ? 'No jobs in this time.' : 'No jobs yet. Save your first one in the Calculator.'}</p></li>`;
  $('moreJobs').hidden = list.length <= shown; $('csv').disabled = !list.length;
  /* inventory */
  $('stocks').innerHTML = ss.map(s => { const d = s.data, low = left(s) < d.low; return `<li><div><b>${esc(d.name)}</b><small>${peso(d.each)} each sheet</small></div><div class="r"><b class="${low ? 'low' : ''}">${left(s)} left</b>${low ? '<small class="low">Running low</small>' : ''}</div><div class="row"><button class="chip" data-add="${esc(s.id)}">+ Bought more</button><button class="chip" data-use="${esc(s.id)}">− Used some</button><button class="chip" data-del="${esc(s.id)}">Delete</button></div><form class="row" data-f="${esc(s.id)}" hidden><label class="f">Sheets<input class="in" inputmode="numeric" style="width:110px"></label><label class="f" data-c>Total price (₱)<input class="in" inputmode="decimal" style="width:130px"></label><button class="chip" style="align-self:end">Save</button></form></li>` }).join('') || '<li><p class="hint">No paper yet. Add one and its price per sheet goes into the calculator by itself.</p></li>';
  jobInfo();
}
function pick() { const s = stocks().find(x => x.id === $('js').value); if (s) $('jc').value = r2(s.data.each); else if (!$('jc').value) $('jc').value = mem.get('paper') }
$('ji').value = mem.get('ink');
$('js').onchange = () => { mem.set('stock', $('js').value); pick(); jobInfo() };
for (const i of ['jp', 'jc', 'ji', 'jo']) $(i).oninput = () => jobInfo();
$('rtabs').onclick = e => { const b = e.target.closest('button'); if (b) { view = b.id.slice(2); say(''); draw() } };
$('rtabs').onkeydown = e => { const o = ['calc', 'hist', 'stock'], d = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (d) { view = o[(o.indexOf(view) + d) % 3]; draw(); $('r-' + view).focus() } };
const move = async (id, by) => { const s = stocks().find(x => x.id === id); if (s) put(await B.save('stock', id, { ...s.data, left: Math.max(0, left(s) + by) })) };
$('jobForm').onsubmit = e => { e.preventDefault(); const j = math(); if (!j.pages || !j.price) return; const sid = $('js').value;
  mem.set('ink', $('ji').value); if (!sid) mem.set('paper', $('jc').value);
  const s = stocks().find(x => x.id === sid), took = s ? Math.min(left(s), j.pages) : 0;
  act(async () => { put(await B.save('job', null, { date: day(new Date()), name: $('jn').value.trim(), q: j.q, pages: j.pages, paper: j.paper, price: j.price, cost: j.cost, profit: j.profit, paid: $('jd').checked, ...(s ? { stock: sid, took } : {}) })); $('jn').value = ''; $('jo').value = ''; if (took) await move(sid, -took) },
    s && took < j.pages ? `Saved. Your inventory only had ${took} sheet${took === 1 ? '' : 's'}, so please add more paper.` : `Saved to your History.${s ? ` ${took} sheet${took > 1 ? 's' : ''} taken off your inventory.` : ''}`) };
document.querySelector('#per').onclick = e => { const b = e.target.closest('button'); if (b) { per = b.dataset.p; shown = 20; draw() } };
$('moreJobs').onclick = () => { shown += 40; draw() };
$('stockForm').onsubmit = e => { e.preventDefault(); const name = $('sn').value.trim(), q = Math.floor(num($('sq').value)), p = num($('sp').value); if (!name || !q) { say('Type the paper name and how many sheets.'); return }
  act(async () => { put(await B.save('stock', null, { name, left: q, each: r2(p / q), low: Math.floor(num($('sl').value)) })); for (const i of ['sn', 'sq', 'sp']) $(i).value = '' }, 'Added to your inventory.') };
document.querySelector('.rec').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.paid) { const j = recs.find(r => r.id === d.paid); act(async () => put(await B.save('job', j.id, { ...j.data, paid: !j.data.paid })), j.data.paid ? 'Marked as not yet paid.' : 'Marked as paid.') }
  else if (d.add || d.use) { const f = b.closest('li').querySelector('form'), m = d.add ? 'add' : 'use'; f.hidden = !f.hidden && f.dataset.m === m; f.dataset.m = m; f.querySelector('[data-c]').hidden = m === 'use'; if (!f.hidden) f.querySelector('input').focus() }
  else if (d.del) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Delete' }, 3500); return }
    const x = recs.find(r => r.id === d.del); act(async () => { await B.remove(x.id); recs = recs.filter(r => r !== x); if (x.kind === 'job' && x.data.took) await move(x.data.stock, x.data.took) }, x.kind === 'job' && x.data.took && stocks().some(s => s.id === x.data.stock) ? 'Deleted. The sheets went back to your inventory.' : 'Deleted.') }
});
$('stocks').addEventListener('submit', e => { e.preventDefault(); const f = e.target, s = stocks().find(x => x.id === f.dataset.f), [a, c] = f.querySelectorAll('input'), n = Math.floor(num(a.value)), p = num(c.value); if (!s || !n) return;
  if (f.dataset.m === 'use') act(() => move(s.id, -n), 'Inventory updated.');
  /* new price per sheet = the average of the old and the new paper */
  else act(async () => put(await B.save('stock', s.id, { ...s.data, left: left(s) + n, each: p ? r2((left(s) * s.data.each + p) / (left(s) + n)) : s.data.each })), 'Inventory updated.') });
$('csv').onclick = () => { const q = v => `"${String(v ?? '').replace(/^([=+@-])/, "'$1").replace(/"/g, '""')}"`, all = jobs(), rows = [['Date', 'Customer', '2x2', '1x1', 'Passport', 'Pages', 'Paper', 'Price', 'Cost', 'Profit', 'Paid'].map(q)].concat(all.map(({ data: d }) => [q(d.date), q(d.name), d.q.p2, d.q.p1, d.q.pp, d.pages, q(d.paper), d.price, d.cost, d.profit, q(d.paid ? 'Yes' : 'No')]));
  const u = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.join(',')).join('\r\n')], { type: 'text/csv' })), a = document.createElement('a'); a.href = u; a.download = 'ID photo jobs.csv'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); say('All your jobs are in the file.') };

/* ---- fits the page around it: height and colors ---- */
if (parent !== self) {
  const root = document.documentElement, size = () => { try { frameElement.style.height = Math.ceil(document.body.getBoundingClientRect().height) + 4 + 'px' } catch (e) {} };
  const colors = () => { const c = parent.getComputedStyle(parent.document.documentElement); for (const v of ['--bg', '--ink', '--muted', '--accent', '--on-accent', '--soft', '--line', '--deep', '--paper']) root.style.setProperty(v, c.getPropertyValue(v)); root.style.colorScheme = c.colorScheme; try { frameElement.style.colorScheme = c.colorScheme } catch (e) {} /* same on both, or the frame turns solid black in dark themes */ };
  window.idpRo = new ResizeObserver(size); idpRo.observe(document.body); window.idpMo = new parent.MutationObserver(colors); idpMo.observe(parent.document.documentElement, { attributes: true }); colors(); size();
  addEventListener('pagehide', () => idpMo.disconnect());
}
if (B.name !== undefined) $('hi').innerHTML = `Hi, ${esc(B.name || 'Ka-Printella')}!<small>${B.expires ? 'You can use this until ' + esc(new Date(B.expires).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })) : ''}</small>`;
draw();
})();
