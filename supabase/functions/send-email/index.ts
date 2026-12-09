// Printella email sender (Resend).
// POST {action:'status'|'test'|'send'|'planner_code'|'deliver'|'reject', ...} needs the admin's login token.
// GET or POST ?u=<token> unsubscribes a subscriber (link in every email).
// The Resend key lives only in Supabase secrets (RESEND_API_KEY), never in this file.
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const RESEND = Deno.env.get('RESEND_API_KEY') || '';
const FROM = 'Printella <hello@printellatemplate.site>';
const SITE = 'https://printellatemplate.site';
const SELF = URL_ + '/functions/v1/send-email';
const db = createClient(URL_, SERVICE, { auth: { persistSession: false } });

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

function page(title: string, text: string) {
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;background:#edf8f7;font-family:Nunito,Arial,sans-serif;color:#1d3f3b"><div style="max-width:460px;margin:60px auto;padding:30px 26px;background:#fff;border-radius:26px;border-bottom:6px solid #a6dcd6;box-shadow:0 14px 30px rgba(29,63,59,.15);text-align:center">
<img src="${SITE}/logo.png" width="80" height="80" alt="Printella" style="border-radius:50%"><h1 style="font-size:24px">${title}</h1><p style="line-height:1.6;color:#426662">${text}</p>
<a href="${SITE}" style="display:inline-block;margin-top:8px;background:#a6dcd6;color:#1d3f3b;text-decoration:none;font-weight:800;padding:12px 26px;border-radius:999px;border-bottom:4px solid #689590">Back to Printella</a></div></body></html>`, { headers: { ...cors, 'Content-Type': 'text/html; charset=utf-8' } });
}

async function unsubscribe(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return false;
  const { data } = await db.from('subscribers').update({ unsubscribed: true }).eq('unsub_token', token).select('id');
  return !!(data && data.length);
}

const toText = (html: string) => html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<br\s*\/?>(\s*)/gi, '\n').replace(/<\/(p|div|h1|h2|tr|li)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n\s*\n+/g, '\n\n').trim();

// Signed redirect links: the email shows only our link, so Gmail does not turn Drive links into attachment chips
const b64u = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
async function sign(text: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(SERVICE), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('go:' + text)))).slice(0, 32);
}
const goLink = async (link: string) => `${SELF}?go=${b64u(new TextEncoder().encode(link))}&s=${await sign(link)}`;

async function resendBatch(items: unknown[]) {
  const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { Authorization: `Bearer ${RESEND}`, 'Content-Type': 'application/json' }, body: JSON.stringify(items) });
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, body };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const url = new URL(req.url);

  // Download/Canva button in the delivery email: check the signature, then send the buyer to the real link
  const go = url.searchParams.get('go');
  if (go) {
    let link = '';
    try { link = unb64u(go); } catch { link = ''; }
    if (!/^https:\/\//i.test(link) || (url.searchParams.get('s') || '') !== await sign(link)) return page('Link not found', 'This link is not valid. Please reply to your Printella email and we will send it again.');
    return new Response(null, { status: 302, headers: { ...cors, Location: link, 'Cache-Control': 'no-store' } });
  }

  // Unsubscribe link (GET from the email, POST from Gmail's one-click button)
  const u = url.searchParams.get('u');
  if (u) {
    const ok = await unsubscribe(u);
    if (req.method === 'POST') return new Response('ok', { headers: cors });
    return ok ? page("You're unsubscribed", "You won't get any more emails from Printella. You can join again anytime on our website. Thank you for being part of the Printella family ♡")
              : page('Link not found', 'This unsubscribe link is not valid anymore, or you were already removed from our list.');
  }
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405);

  // Admin only
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const { data: ud } = await db.auth.getUser(token);
  const email = ud?.user?.email || '';
  if (!email) return json({ error: 'Please log in to the admin panel again.' }, 401);
  const { data: adm } = await db.from('admins').select('email').ilike('email', email).maybeSingle();
  if (!adm) return json({ error: 'Only the admin can send emails.' }, 403);
  if (!RESEND.startsWith('re_')) return json({ error: 'The Resend key is missing in Supabase secrets (RESEND_API_KEY).' }, 500);

  const body = await req.json().catch(() => ({}));
  const action = String(body.action || '');

  if (action === 'status') {
    const { data: subs } = await db.from('subscribers').select('contact').eq('unsubscribed', false).eq('hidden', false);
    return json({ ok: true, subscribers: (subs || []).filter(s => EMAIL_RE.test(s.contact)).length, adminEmail: email });
  }

  if (action === 'test') {
    const subject = String(body.subject || '').slice(0, 150);
    const html = String(body.html || '').split('{{UNSUB_URL}}').join(SITE);
    if (!subject || !html) return json({ error: 'Add a subject first.' }, 400);
    const r = await resendBatch([{ from: FROM, to: [email], reply_to: email, subject: '[TEST] ' + subject, html, text: toText(html) }]);
    if (!r.ok) return json({ error: (r.body as any)?.message || 'Resend did not accept the email.' }, 502);
    return json({ ok: true, to: email });
  }

  if (action === 'send') {
    const id = String(body.campaignId || '');
    const { data: c } = await db.from('campaigns').select('*').eq('id', id).maybeSingle();
    if (!c) return json({ error: 'Campaign not found. Save it first.' }, 404);
    if (!c.subject || !c.html) return json({ error: 'This campaign has no subject or content.' }, 400);
    const { data: subs } = await db.from('subscribers').select('id, contact, unsub_token').eq('unsubscribed', false).eq('hidden', false);
    const { data: done } = await db.from('campaign_recipients').select('subscriber_id').eq('campaign_id', id);
    const already = new Set((done || []).map(d => d.subscriber_id));
    const todo = (subs || []).filter(s => EMAIL_RE.test(s.contact) && !already.has(s.id));
    await db.from('campaigns').update({ status: 'sending' }).eq('id', id);
    let sent = 0, stopped = '';
    for (let i = 0; i < todo.length; i += 50) {
      const chunk = todo.slice(i, i + 50);
      const items = chunk.map(s => {
        const unsub = `${SELF}?u=${s.unsub_token}`;
        const html = String(c.html).split('{{UNSUB_URL}}').join(unsub);
        return { from: FROM, to: [s.contact], reply_to: email, subject: c.subject, html, text: toText(html),
          headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } };
      });
      const r = await resendBatch(items);
      if (!r.ok) { stopped = (r.body as any)?.message || `Resend error ${r.status}`; break; }
      await db.from('campaign_recipients').insert(chunk.map(s => ({ campaign_id: id, subscriber_id: s.id })));
      sent += chunk.length;
      if (i + 50 < todo.length) await sleep(700);
    }
    const total = already.size + sent, left = todo.length - sent;
    await db.from('campaigns').update({ status: left ? 'partial' : 'sent', sent_at: new Date().toISOString(), sent_count: total, failed_count: left }).eq('id', id);
    return json({ ok: !stopped, sent, total, left, error: stopped || undefined });
  }

  if (action === 'planner_code') {
    const { data: pu } = await db.from('planner_users').select('id, name, email, code, active').eq('id', String(body.userId || '')).maybeSingle();
    if (!pu) return json({ error: 'Planner user not found.' }, 404);
    if (!EMAIL_RE.test(pu.email || '')) return json({ error: 'Add a valid email for this person first.' }, 400);
    if (!pu.active) return json({ error: 'This code is turned off. Turn it on first.' }, 400);
    const e = (s: string) => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
    const hi = pu.name ? `Hi ${e(pu.name)}!` : 'Hi there!';
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"></head>
<body style="margin:0;padding:0;background:#e3f4f2"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e3f4f2;background-image:linear-gradient(#e3f4f2,#e3f4f2)"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;background-image:linear-gradient(#ffffff,#ffffff);border-radius:26px;border-bottom:6px solid #a6dcd6;font-family:Nunito,Arial,sans-serif;color:#1d3f3b">
<tr><td align="center" style="padding:28px 26px 30px">
<img src="${SITE}/logo.png" width="76" height="76" alt="Printella" style="display:block;border-radius:50%">
<h1 style="font-size:24px;margin:14px 0 6px">Your Printella Planner code 🗓️</h1>
<p style="font-size:16px;line-height:1.6;color:#426662;margin:0 0 18px">${hi} Here's your own private code for the Printella Planner. Save your plans, projects and orders in one cute place. It's free and just for you ♡</p>
<div style="display:inline-block;padding:12px 24px;border-radius:16px;background:#e2f5f2;background-image:linear-gradient(#e2f5f2,#e2f5f2);border:2px dashed #8fcfc7;font-size:26px;font-weight:800;letter-spacing:3px;color:#1d3f3b">${e(pu.code)}</div>
<p style="margin:22px 0 0"><a href="${SITE}/#planner" style="display:inline-block;background:#a6dcd6;background-image:linear-gradient(#a6dcd6,#a6dcd6);color:#1d3f3b;text-decoration:none;font-weight:800;font-size:16px;padding:13px 30px;border-radius:999px;border-bottom:4px solid #689590">Open my planner</a></p>
<p style="font-size:13px;line-height:1.6;color:#426662;margin:22px 0 0">Tap <b>Open my planner</b>, type your code once and your planner opens. Please keep this code to yourself: anyone with it can open your planner. Lost it? Just message us.</p>
</td></tr></table></td></tr></table></body></html>`;
    const r = await resendBatch([{ from: FROM, to: [pu.email], reply_to: email, subject: 'Your Printella Planner code 🗓️', html, text: toText(html) }]);
    if (!r.ok) return json({ error: (r.body as any)?.message || 'Resend did not accept the email.' }, 502);
    return json({ ok: true, to: pu.email });
  }

  // Website orders: approve = send the bought files by email; reject = tell the buyer the payment was not found
  if (action === 'deliver' || action === 'reject') {
    const { data: o } = await db.from('orders').select('*').eq('id', String(body.orderId || '')).maybeSingle();
    if (!o) return json({ error: 'Order not found.' }, 404);
    if (!EMAIL_RE.test(o.email || '')) return json({ error: 'This order has no valid email.' }, 400);
    const e = (s: string) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
    const items = Array.isArray(o.items) ? o.items : [];
    const money = (n: number) => o.currency === 'USD' ? '$' + Number(n).toFixed(2) : '₱' + Number(n).toLocaleString('en-PH');
    const orderNo = String(o.id).replace(/-/g, '').slice(0, 8).toUpperCase();
    const shell = (title: string, inner: string, foot = `Order no. <b>${e(orderNo)}</b> · Questions? Just reply to this email.`) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"></head>
<body style="margin:0;padding:0;background:#e3f4f2"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e3f4f2;background-image:linear-gradient(#e3f4f2,#e3f4f2)"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;background:#ffffff;background-image:linear-gradient(#ffffff,#ffffff);border-radius:26px;border-bottom:6px solid #a6dcd6;font-family:Nunito,Arial,sans-serif;color:#1d3f3b">
<tr><td style="padding:28px 26px 30px"><div style="text-align:center"><img src="${SITE}/logo.png" width="76" height="76" alt="Printella" style="display:inline-block;border-radius:50%"><h1 style="font-size:24px;margin:14px 0 6px">${title}</h1></div>${inner}
<p style="font-size:13px;line-height:1.6;color:#426662;margin:22px 0 0">${foot}</p>
</td></tr></table></td></tr></table></body></html>`;

    if (action === 'reject') {
      const why = String(body.reason || '').trim().slice(0, 300);
      const html = shell("We couldn't confirm your payment", `<p style="font-size:16px;line-height:1.6;color:#426662">Hi ${e(o.name)}! Thank you for ordering from Printella. We checked your receipt${o.reference ? ` (reference <b>${e(o.reference)}</b>)` : ''} but we couldn't find a matching payment of <b>${money(o.total)}</b> via ${e(o.method)}.</p>${why ? `<p style="font-size:16px;line-height:1.6;padding:12px 16px;border-radius:16px;background:#e2f5f2">${e(why)}</p>` : ''}<p style="font-size:16px;line-height:1.6;color:#426662">If you think this is a mistake, please reply to this email with a clear screenshot of your receipt and we'll check again ♡</p>`);
      const r = await resendBatch([{ from: FROM, to: [o.email], reply_to: email, subject: 'About your Printella order', html, text: toText(html) }]);
      if (!r.ok) return json({ error: (r.body as any)?.message || 'Resend did not accept the email.' }, 502);
      await db.from('orders').update({ status: 'rejected', note: why }).eq('id', o.id);
      return json({ ok: true, to: o.email });
    }

    // Build the download list from the private links
    const ids = [...new Set(items.map((x: any) => String(x.t || '')))].filter(Boolean);
    const { data: files } = await db.from('template_files').select('*').in('template_id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000']);
    const { data: st } = await db.from('settings').select('data').eq('id', 'site').maybeSingle();
    const dm: any = (st?.data as any)?.deliveryEmail || {};
    const btnLabel = e(String(dm.button ?? '').trim().slice(0, 30) || 'Open');
    const byT = new Map((files || []).map((f: any) => [f.template_id, f]));
    const rows: string[] = [], missing: string[] = [];
    const btn = (href: string, label: string) => `<a href="${e(href)}" style="display:inline-block;margin:3px 0 3px 6px;background:#a6dcd6;background-image:linear-gradient(#a6dcd6,#a6dcd6);color:#1d3f3b;text-decoration:none;font-weight:800;font-size:15px;padding:10px 18px;border-radius:999px;border-bottom:4px solid #689590;white-space:nowrap">${label}</a>`;
    // Turns a saved link into a button; null if the link is not usable
    const toBtn = async (raw: string, video = false) => {
      let link = raw;
      const path = link.startsWith('paid-files:') ? link.slice(11) : '';
      if (path) {
        // Files download (7 days); a tutorial video opens to play in the browser (30 days)
        const { data: s, error } = video
          ? await db.storage.from('paid-files').createSignedUrl(path, 30 * 24 * 3600)
          : await db.storage.from('paid-files').createSignedUrl(path, 7 * 24 * 3600, { download: true });
        if (error || !s) return null;
        link = s.signedUrl;
      } else if (!/^https:\/\//i.test(link)) return null;
      return btn(await goLink(link), video ? '▶ Tutorial' : btnLabel);
    };
    const videoDone = new Set<string>();
    for (const x of items as any[]) {
      const f: any = byT.get(String(x.t)) || {};
      const links = (x.i ? [(f.item_links || {})[x.i], (f.item_links2 || {})[x.i]] : [f.set_link, f.set_link2]).map(v => String(v || '').trim()).filter(Boolean);
      const btns: string[] = [];
      for (const l of links) { const b = await toBtn(l); if (b) btns.push(b); }
      if (!btns.length) { missing.push(x.name); continue; }
      // Buyers-only tutorial video of this template (once per template)
      const vid = String(f.video || '').trim();
      if (vid && !videoDone.has(String(x.t))) { videoDone.add(String(x.t)); const vb = await toBtn(vid, true); if (vb) btns.push(vb); }
      rows.push(`<tr><td style="padding:12px 0;border-bottom:2px dashed #cdebe7;font-size:16px;font-weight:700">${e(x.name)}</td><td align="right" style="padding:9px 0 9px 10px;border-bottom:2px dashed #cdebe7">${btns.join('')}</td></tr>`);
    }
    if (missing.length) return json({ error: 'No file link yet for: ' + missing.join(', ') + '. Add it in the Templates tab, then approve again.' }, 400);
    // Wording the admin can edit (Orders tab → Email for approved orders)
    const pick = (v: unknown, d: string) => String(v ?? '').trim() || d;
    const fill = (t: string, html: boolean) => html
      ? e(t).replace(/\{order\}/g, `<b>${e(orderNo)}</b>`).replace(/\{name\}/g, e(o.name)).replace(/\{total\}/g, `<b>${money(o.total)}</b>`).replace(/\r?\n/g, '<br>')
      : t.replace(/\{order\}/g, orderNo).replace(/\{name\}/g, String(o.name ?? '')).replace(/\{total\}/g, money(o.total));
    const subject = fill(pick(dm.subject, 'Your Printella templates are here! 🎉'), false).slice(0, 150);
    const title = fill(pick(dm.title, 'Your templates are here! 🎉'), true);
    const msg = fill(pick(dm.message, 'Hi {name}! Your payment of {total} is confirmed. Thank you so much for supporting Printella ♡'), true);
    const note = fill(dm.note === undefined ? "Uploaded files can be downloaded for 7 days, so please save them to your device. Canva links stay open. Each purchase is for your own use only, please don't share the files." : String(dm.note).trim(), true);
    const html = shell(title, `<p style="font-size:16px;line-height:1.6;color:#426662;text-align:center">${msg}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px">${rows.join('')}</table>
${note ? `<p style="font-size:14px;line-height:1.6;color:#426662;margin:18px 0 0">${note}</p>` : ''}`, fill(pick(dm.footer, 'Order no. {order} · Questions? Just reply to this email.'), true));
    const r = await resendBatch([{ from: FROM, to: [o.email], reply_to: email, subject, html, text: toText(html) }]);
    if (!r.ok) return json({ error: (r.body as any)?.message || 'Resend did not accept the email.' }, 502);
    await db.from('orders').update({ status: 'sent', delivered_at: new Date().toISOString() }).eq('id', o.id);
    return json({ ok: true, to: o.email });
  }

  return json({ error: 'Unknown action' }, 400);
});
