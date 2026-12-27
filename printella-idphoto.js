/* ===== ID Photo Maker page (index.html#id-photo): free with a code from Messenger, or paid by QR; code box =====
   The tool itself is id-photo.html (in a frame), its records id-photo-records.js.
   Database: supabase/migrations/20261228000000_idphoto_access.sql. Admin: the ID Photo tab. */
(async () => {
const P = window.Printella, $ = i => document.getElementById(i), esc = P.esc, KEY = 'printella-idp-code';
const get = () => { try { return localStorage.getItem(KEY) || '' } catch (e) { return '' } }, set = v => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY) } catch (e) {} };
const WHY = { bad_code: "This code doesn't match. Check the letters and numbers and try again.", expired: 'Your 1 year has ended. Pay again to continue. Your code, history and inventory stay the same.', off: 'This code is turned off. Please message us so we can help.', device_limit: 'This code is already used on 2 devices. Changed your phone? Message us and we will reset it.', circle_expired: 'Your Community membership has ended. Renew it, or get access here.', too_many: 'Too many tries. Please wait 15 minutes, then try again.', bad_device: "Your browser blocks saved data, so the code can't be used here. Please open this page in Chrome or Safari.",
  bad_name: 'Please type your name.', bad_email: 'Please type your email correctly.', bad_receipt: 'Please add a photo or PDF of your receipt.', bad_method: 'Please choose how you paid.', bad_reference: 'The reference number is too long.', closed: 'This page is not open yet.' };
let S = {}, pay = 0, code = '', opening = false, renew = '', sent = false;
await P.connect();
const cfg = () => S.idphoto || {}, methods = () => (S.payMethods || []).filter(m => m && !m.off && m.currency !== 'USD' && (m.qr || m.number)), peso = n => '₱' + Number(n || 0).toLocaleString('en-PH');
const isFree = () => cfg().free !== false, why = k => (isFree() && k === 'expired' ? 'Your 1 year has ended. Message us on Messenger and we will renew it for free. Your code, history and inventory stay the same.' : isFree() && k === 'circle_expired' ? 'Your Community membership has ended. Message us on Messenger for your own free code.' : WHY[k]);
/* Opens the owner's Messenger with the question already typed (m.me links only). */
const askLink = () => { const u = P.safeUrl(S.messageLink), l = u === '#' ? 'https://m.me/printellaprints' : u; return /^https:\/\/m\.me\/[^?#]+$/i.test(l) ? l + '?text=' + encodeURIComponent('Hi Printella! Can I get an access code for the ID Photo Maker?') : l };
function fill() {
  const c = cfg(), free = c.free !== false; $('idpText').textContent = c.text || ''; $('idpPrice').textContent = free ? 'Free' : peso(c.price);
  $('idpHead').textContent = free ? 'Get your own access code' : 'Use it as often as you like for 1 year'; $('idpPer').textContent = free ? 'with an access code' : 'for 1 year, one payment';
  $('idpFree').hidden = !free; $('idpFree').style.display = free ? 'grid' : 'none'; $('idpAsk').href = askLink();
  if (free) { $('idpBuy').hidden = $('idpPay').hidden = true; $('idpBuy').setAttribute('aria-expanded', false) } else if (!sent) $('idpBuy').hidden = false;
  if (!$('idpEnded').hidden) $('idpEnded').textContent = why('expired'); $('idpCircle').hidden = c.circle === false;
  const ms = methods(); if (pay >= ms.length) pay = 0;
  if (!$('idpPick').contains(document.activeElement)) $('idpPick').innerHTML = '<legend class="sr">Payment method</legend>' + ms.map((m, i) => `<label><input type="radio" name="idpm" value="${i}"${i === pay ? ' checked' : ''}><span>${esc(m.name)}</span></label>`).join('');
  const m = ms[pay], qr = m && P.safeImg(m.qr);
  $('idpQr').innerHTML = m ? `${qr ? `<img src="${esc(qr)}" alt="${esc(m.name)} QR code">` : ''}<span>Send exactly <b>${peso(c.price)}</b> with ${esc(m.name)}</span><b>${esc(m.acctName || '')}</b>${m.number ? `<span><b>${esc(m.number)}</b></span><button type="button" class="btn ghost" id="idpCopy">Copy number</button>` : ''}` : 'Please message us for the payment details.';
}
P.watchSettings(s => { S = s; fill() });
$('idpPick').addEventListener('change', e => { pay = +e.target.value; fill() });
$('idpQr').addEventListener('click', async e => { if (e.target.id !== 'idpCopy') return; try { await navigator.clipboard.writeText(methods()[pay].number); e.target.textContent = 'Copied' } catch (x) { e.target.textContent = 'Press and hold the number to copy' } });
$('idpBuy').addEventListener('click', () => { const on = $('idpPay').hidden; $('idpPay').hidden = !on; $('idpBuy').setAttribute('aria-expanded', on) });
$('idpPay').addEventListener('submit', async e => { e.preventDefault();
  const say = t => { $('idpPayMsg').textContent = t }, f = $('idpFile').files[0], o = { name: $('idpName').value.trim(), email: $('idpEmail').value.trim(), reference: $('idpRef').value.trim(), method: (methods()[pay] || {}).name, code: renew };
  if (!o.name) { say(WHY.bad_name); $('idpName').focus(); return }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email)) { say(WHY.bad_email); $('idpEmail').focus(); return }
  if (!f || !/^(image\/(jpeg|png|webp|hei[cf])|application\/pdf)$/.test(f.type || 'image/jpeg')) { say(WHY.bad_receipt); $('idpFile').focus(); return }
  if (f.size > 6 * 1024 * 1024) { say('That picture is too big (max 6 MB). Try a screenshot instead.'); return }
  $('idpSend').disabled = true; say('Sending…');
  try { const r = await P.idphoto.request(o, f); if (r.error) say(WHY[r.error] || 'Not sent. Please try again.'); else { $('idpPay').innerHTML = `<p class="idpnote" style="margin:0">Thank you, ${esc(o.name)}! We got your receipt (no. ${esc(r.order)}). We'll check it and email your code to ${esc(o.email)}. When it arrives, type it below.</p>`; $('idpBuy').hidden = true; sent = true } }
  catch (x) { console.warn(x); say('Not sent. Check your internet and try again, or message us.') }
  $('idpSend') && ($('idpSend').disabled = false);
});
const clean = v => { const k = v.toUpperCase().replace(/[^A-Z0-9]/g, ''); return /^IDP/.test(k) && k.length === 11 ? `IDP-${k.slice(3, 7)}-${k.slice(7)}` : k.length === 12 ? k.match(/.{4}/g).join('-') : v.trim().toUpperCase() };
async function open(c, quiet) {
  if (opening) return; opening = true; $('idpOpen').disabled = true; $('idpMsg').textContent = quiet ? 'Opening…' : 'Checking your code…';
  try {
    const r = await P.idphoto.open(c);
    if (r.error) {
      $('idpMsg').textContent = why(r.error) || 'Something went wrong. Please try again.'; $('idpCode').value = c;
      const old = r.error === 'expired'; renew = old ? c : ''; $('idpEnded').hidden = !old; if (old) { $('idpEnded').textContent = why('expired'); $('idpBuy').textContent = 'Renew for 1 year' }
      if (/^(bad_code|off)$/.test(r.error) && quiet) set('');
    } else {
      code = c; set(c); $('idpMsg').textContent = ''; const check = x => { if (x && x.error) throw Object.assign(new Error(x.error), { idp: x.error }); return x };
      window.PrintellaIdp = { name: r.name, expires: r.expires_at, records: r.records || [], save: async (k, id, d) => check(await P.idphoto.save(c, k, id, d)), remove: async id => check(await P.idphoto.remove(c, id)) };
      $('idpGate').hidden = true; $('idpTool').hidden = false; $('idpFrame').src = 'id-photo.html?v=20261228a'; if (!quiet) scrollTo(0, 0);
    }
  } catch (x) { console.warn(x); $('idpMsg').textContent = 'No connection. Check your internet and tap Open again.'; $('idpCode').value = c }
  opening = false; $('idpOpen').disabled = false;
}
$('idpForm').addEventListener('submit', e => { e.preventDefault(); const c = clean($('idpCode').value); if (!c) { $('idpMsg').textContent = 'Type your code first.'; return } open(c) });
$('idpOut').addEventListener('click', () => { set(''); code = ''; $('idpFrame').removeAttribute('src'); $('idpTool').hidden = true; $('idpGate').hidden = false; $('idpCode').value = ''; $('idpCode').focus() });
const auto = () => { if (location.hash === '#id-photo' && !code && get()) open(get(), true) };
addEventListener('hashchange', auto); auto();
})();
