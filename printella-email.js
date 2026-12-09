/* ============================================================
   Printella email layout (used by admin.html > Email).
   buildEmail(data, templates) returns the full email HTML.
   {{UNSUB_URL}} is replaced for each subscriber when sending.
   ============================================================ */
(function () {
const SITE = 'https://printellatemplate.site';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const httpsUrl = u => { u = String(u || '').trim(); return /^https:\/\//i.test(u) ? u : ''; };
const link = u => { u = String(u || '').trim(); if (/^#[a-z-]*$/i.test(u)) return SITE + '/' + u; return /^https?:\/\//i.test(u) ? u : SITE; };
const lines = s => esc(s).replace(/\n/g, '<br>');
const H = "font-family:'Cherry Bomb One',Nunito,Arial,sans-serif;font-weight:400";
const TAPES = [['#f6bfd2', '#fde2ea'], ['#cfc3f0', '#e7e1f8'], ['#f5d699', '#fff1d6'], ['#a8dcc3', '#d8f0e6'], ['#9fd6cf', '#cbebe7'], ['#f7b7a3', '#fde3da']];

const DEFAULT_EMAIL = {
  subject: 'Fresh templates are here! 🎄',
  preheader: 'New cute templates are here, plus a little treat for you ♡',
  tag: '✨ NEW THIS WEEK',
  title: 'Fresh templates are here! 🎄',
  message: "Hi friend! We just added cute new templates. Grab the free ones while they're hot ♡",
  hero: '',
  btnText: 'See the new templates →',
  btnLink: '#templates',
  showNew: true,
  newTitle: 'Just added ✦',
  picks: [],
  promoOn: false,
  promoCode: 'PASKO10',
  promoText: '10% off any paid template until Dec 25',
  persOn: true,
  persTitle: '📦 Want it made just for you?',
  persText: 'We also make personalized mug wraps, stickers, notepads and ref magnets with your name, photo or theme.',
  address: 'Printella · Philippines'
};

function price(t) {
  const p = Number(t.price) || 0, s = Number(t.sale_price);
  if (!p) return `<span style="display:inline-block;background-color:#cfeee9;border-radius:999px;padding:3px 12px;font-size:13px;font-weight:800;box-shadow:0 2px 0 #a6dcd6">FREE</span>`;
  const sale = t.sale_price !== null && t.sale_price !== undefined && t.sale_price !== '' && s > 0 && s < p;
  return `<span style="display:inline-block;background-color:#ffeeb8;border-radius:999px;padding:3px 12px;font-size:14px;font-weight:800;box-shadow:0 2px 0 #f0c36b">${sale ? `<s style="color:#9a7a3a;font-weight:600">₱${esc(p)}</s> ₱${esc(s)}` : '₱' + esc(p)}</span>`;
}

function card(t, i) {
  const [a, b] = TAPES[i % TAPES.length], img = httpsUrl(t.image);
  const pic = img
    ? `<img src="${esc(img)}" width="248" alt="" style="display:block;width:100%;height:auto;border-radius:16px">`
    : `<div style="height:150px;border-radius:16px;background:${b};background-image:radial-gradient(${a} 2px,transparent 2.5px);background-size:18px 18px;text-align:center;line-height:150px;font-weight:800;font-size:15px;color:#1d3f3b">${esc(t.name)}</div>`;
  return `<a class="dm-card" href="${SITE}/#templates" style="text-decoration:none;color:#1d3f3b;display:block;background-color:#ffffff;border:2px solid #cbebe7;border-bottom:6px solid #b1e0db;border-radius:22px;padding:10px 10px 12px;box-shadow:0 12px 22px rgba(29,63,59,.14)">
    <div style="width:70px;height:16px;margin:-20px auto 6px;background:repeating-linear-gradient(-45deg,${a} 0 7px,${b} 7px 14px);border-radius:3px;box-shadow:0 2px 4px rgba(29,63,59,.12)"></div>
    ${pic}
    <div style="font-weight:800;font-size:16px;margin:10px 4px 6px">${esc(t.name)}</div>
    <div style="margin:0 4px">${price(t)}</div></a>`;
}

function grid(items) {
  let rows = '';
  for (let i = 0; i < items.length; i += 2) {
    const l = items[i], r = items[i + 1];
    rows += `<tr><td class="col" width="50%" valign="top" style="padding:0 8px 22px 0">${card(l, i)}</td><td class="col" width="50%" valign="top" style="padding:0 0 22px 8px">${r ? card(r, i + 1) : ''}</td></tr>`;
  }
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>`;
}

function buildEmail(d, templates) {
  d = { ...DEFAULT_EMAIL, ...(d || {}) };
  const byId = new Map((templates || []).map(t => [t.id, t]));
  const picks = (d.picks || []).map(id => byId.get(id)).filter(Boolean).slice(0, 6);
  const hero = httpsUrl(d.hero);
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting">
<title>${esc(d.subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Cherry+Bomb+One&family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">
<style>body{margin:0;padding:0;background:#e3f4f2}a{color:#1d3f3b}
@media (prefers-color-scheme:dark){body,.dm-bg{background-color:#10201e!important;background-image:none!important}
.dm-wrap{background-color:#182b29!important;border-color:#2c4744!important;color:#e3f4f2!important}
.dm-head,.dm-soft,.dm-foot{background-color:#1f3734!important;background-image:none!important}
.dm-card{background-color:#1f3734!important;border-color:#2c4744!important;color:#e3f4f2!important}
.dm-txt,.dm-wrap h1,.dm-wrap h2,.dm-wrap a{color:#e3f4f2!important}.dm-mut{color:#a9cbc6!important}
.dm-pill{background-color:#2c4744!important;color:#e3f4f2!important}
.dm-wrap .dm-btn{background-color:#a6dcd6!important;color:#10201e!important}
.dm-promo{background-color:#3a311a!important;background-image:none!important}.dm-promo div{color:#ffe7a6!important}.dm-promo .dm-code{background-color:#182b29!important;color:#ffe7a6!important}}
@media (max-width:620px){.wrap{width:100%!important}.px{padding-left:16px!important;padding-right:16px!important}.col a{padding:6px 6px 8px!important}.col div{font-size:14px!important}.h1{font-size:28px!important}}</style></head>
<body style="margin:0;padding:0;background:#e3f4f2">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(d.preheader)}</div>
<table role="presentation" class="dm-bg" width="100%" cellpadding="0" cellspacing="0" style="background-color:#e3f4f2;background-image:radial-gradient(#c3e6e1 1.6px,transparent 2px);background-size:22px 22px"><tr><td align="center" style="padding:28px 10px 36px">
<table role="presentation" class="wrap dm-wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background-color:#ffffff;border-radius:30px;border:2px solid #cbebe7;border-bottom:7px solid #a6dcd6;box-shadow:0 18px 40px rgba(29,63,59,.16),0 4px 10px rgba(29,63,59,.08);font-family:Nunito,'Arial Rounded MT Bold',Arial,sans-serif;color:#1d3f3b">
<tr><td class="dm-head" align="center" style="padding:0 24px 6px;background-color:#d7f0ec;border-radius:28px 28px 0 0">
  <div style="width:120px;height:18px;margin:0 auto 18px;background:repeating-linear-gradient(45deg,#a6dcd6 0 8px,#c5e8e4 8px 16px);border-radius:0 0 6px 6px;box-shadow:0 3px 6px rgba(29,63,59,.12)"></div>
  <img src="${SITE}/logo.png" width="88" height="88" alt="Printella" style="display:block;border-radius:50%;border:4px solid #ffffff;box-shadow:0 8px 18px rgba(29,63,59,.22),0 0 0 3px #a6dcd6">
  <div style="${H};font-size:31px;line-height:1.2;margin-top:10px;color:#1d3f3b" class="dm-txt">Printella</div>
  <div class="dm-mut" style="font-size:13px;color:#426662;letter-spacing:2px">PRINT · CUT · CREATE</div>
</td></tr>
<tr><td class="px" style="padding:18px 32px 6px" align="center">
  ${d.tag ? `<div class="dm-pill" style="display:inline-block;background-color:#cfeee9;color:#1d3f3b;border-radius:999px;padding:5px 16px;font-size:13px;font-weight:800;box-shadow:0 3px 0 #a6dcd6,0 6px 12px rgba(29,63,59,.12)">${esc(d.tag)}</div>` : ''}
  <h1 class="h1" style="${H};font-size:34px;line-height:1.2;margin:16px 0 8px;color:#1d3f3b">${esc(d.title)}</h1>
  <p class="dm-mut" style="font-size:16px;line-height:1.6;color:#426662;margin:0 0 20px">${lines(d.message)}</p>
  ${hero ? `<div style="background:#ffffff;padding:10px;border-radius:24px;box-shadow:0 14px 28px rgba(29,63,59,.18),0 3px 8px rgba(29,63,59,.1);border:1px solid #e3f4f2">
    <div style="width:110px;height:22px;margin:-22px auto 6px;background:repeating-linear-gradient(-45deg,rgba(166,220,214,.95) 0 9px,rgba(197,232,228,.95) 9px 18px);border-radius:3px;box-shadow:0 2px 4px rgba(29,63,59,.15)"></div>
    <img src="${esc(hero)}" width="516" alt="" style="display:block;width:100%;max-width:516px;height:auto;border-radius:16px"></div>` : ''}
</td></tr>
${d.btnText ? `<tr><td align="center" style="padding:26px 24px 8px">
  <a class="dm-btn" href="${esc(link(d.btnLink))}" style="display:inline-block;background-color:#a6dcd6;color:#1d3f3b;text-decoration:none;font-weight:800;font-size:17px;padding:15px 36px;border-radius:999px;border:2px solid #8fcfc7;box-shadow:0 5px 0 #689590,0 12px 20px rgba(29,63,59,.22)">${esc(d.btnText)}</a>
</td></tr>` : ''}
${d.showNew && picks.length ? `<tr><td class="px" style="padding:30px 32px 4px">
  <h2 style="${H};font-size:25px;margin:0 0 4px;color:#1d3f3b">${esc(d.newTitle)}</h2>
  <p class="dm-mut" style="margin:0 0 20px;font-size:14px;color:#426662">Tap any template to see it on our website.</p>
  ${grid(picks)}
</td></tr>` : ''}
${d.promoOn && d.promoCode ? `<tr><td class="px" style="padding:8px 32px 14px">
  <table role="presentation" width="100%" cellpadding="0" class="dm-promo" cellspacing="0" style="background-color:#fff4d6;border:2px dashed #f0c36b;border-bottom:6px solid #f0c36b;border-radius:22px;box-shadow:0 12px 22px rgba(122,90,20,.16)">
  <tr><td align="center" style="padding:20px 28px">
    <div style="font-size:14px;font-weight:800;color:#7a5a14">🎁 A little treat for you</div>
    <div class="dm-code" style="display:inline-block;margin:10px 0 8px;padding:6px 22px;background-color:#ffffff;border-radius:14px;box-shadow:inset 0 2px 6px rgba(122,90,20,.18);${H};font-size:28px;letter-spacing:4px;color:#1d3f3b">${esc(d.promoCode)}</div>
    <div style="font-size:14px;color:#7a5a14">${esc(d.promoText)}</div>
  </td></tr></table>
</td></tr>` : ''}
${d.persOn ? `<tr><td class="px" style="padding:12px 32px 30px">
  <table role="presentation" width="100%" cellpadding="0" class="dm-soft" cellspacing="0" style="background-color:#d9f1ed;border-radius:22px;border-bottom:5px solid #a6dcd6;box-shadow:0 12px 22px rgba(29,63,59,.12)">
  <tr><td style="padding:20px 22px">
    <div class="dm-txt" style="font-weight:800;font-size:17px;margin-bottom:4px;color:#1d3f3b">${esc(d.persTitle)}</div>
    <div class="dm-mut" style="font-size:14px;line-height:1.6;color:#426662;margin-bottom:14px">${lines(d.persText)}</div>
    <a class="dm-pill" href="${SITE}/#templates" style="display:inline-block;background-color:#ffffff;color:#1d3f3b;text-decoration:none;font-weight:800;font-size:15px;padding:11px 24px;border-radius:999px;border:2px solid #a6dcd6;box-shadow:0 4px 0 #8fcfc7,0 8px 14px rgba(29,63,59,.15)">✨ Order a personalized item</a>
  </td></tr></table>
</td></tr>` : '<tr><td style="padding:0 0 26px"></td></tr>'}
<tr><td class="dm-foot dm-mut" align="center" style="background-color:#cfeee9;padding:24px 24px 26px;font-size:13px;line-height:1.7;color:#426662;border-radius:0 0 28px 28px;border-top:2px dashed #a6dcd6">
  <a class="dm-pill" href="https://www.facebook.com/printellaprints" style="display:inline-block;margin:0 3px 6px;padding:6px 14px;background-color:#ffffff;border-radius:999px;font-weight:800;text-decoration:none;box-shadow:0 3px 0 #a6dcd6">Facebook</a>
  <a class="dm-pill" href="https://m.me/printellaprints" style="display:inline-block;margin:0 3px 6px;padding:6px 14px;background-color:#ffffff;border-radius:999px;font-weight:800;text-decoration:none;box-shadow:0 3px 0 #a6dcd6">Messenger</a>
  <a class="dm-pill" href="${SITE}" style="display:inline-block;margin:0 3px 6px;padding:6px 14px;background-color:#ffffff;border-radius:999px;font-weight:800;text-decoration:none;box-shadow:0 3px 0 #a6dcd6">Website</a>
  <div style="margin-top:10px">You're getting this because you joined the Printella list on our website.<br>Don't want these emails? <a href="{{UNSUB_URL}}" style="font-weight:800">Unsubscribe</a> anytime.</div>
  <div style="margin-top:8px">♡ ${esc(d.address)}</div>
</td></tr>
</table></td></tr></table></body></html>`;
}

window.PrintellaEmail = { buildEmail, DEFAULT_EMAIL };
})();
