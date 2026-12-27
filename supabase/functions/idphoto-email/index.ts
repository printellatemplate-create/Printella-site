// ID Photo Maker emails (Resend). POST {action:'code', userId} sends a person their access code.
// POST {action:'reject', orderId, reason} tells them the payment was not found.
// Only the logged-in admin can call it (checked below), like send-email.
import { createClient } from 'npm:@supabase/supabase-js@2';

const RESEND = Deno.env.get('RESEND_API_KEY') || '';
const FROM = 'Printella <hello@printellatemplate.site>';
const SITE = 'https://printellatemplate.site';
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const e = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
const shell = (title: string, inner: string) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:#e3f4f2"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e3f4f2"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:26px;border-bottom:6px solid #a6dcd6;font-family:Nunito,Arial,sans-serif;color:#1d3f3b"><tr><td align="center" style="padding:28px 26px 30px">
<img src="${SITE}/logo.png" width="76" height="76" alt="Printella" style="display:block;border-radius:50%"><h1 style="font-size:24px;margin:14px 0 6px">${title}</h1>${inner}</td></tr></table></td></tr></table></body></html>`;
const P = (t: string) => `<p style="font-size:16px;line-height:1.6;color:#426662;margin:0 0 18px">${t}</p>`;
const toText = (h: string) => h.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<\/(p|div|h1|tr)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/\n\s*\n+/g, '\n\n').trim();

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405);
  const { data: ud } = await db.auth.getUser((req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, ''));
  const admin = ud?.user?.email || '';
  if (!admin) return json({ error: 'Please log in to the admin panel again.' }, 401);
  const { data: adm } = await db.from('admins').select('email').ilike('email', admin).maybeSingle();
  if (!adm) return json({ error: 'Only the admin can send emails.' }, 403);
  if (!RESEND.startsWith('re_')) return json({ error: 'The Resend key is missing in Supabase secrets (RESEND_API_KEY).' }, 500);
  const body = await req.json().catch(() => ({}));
  let to = '', subject = '', html = '';
  if (body.action === 'code') {
    const { data: u } = await db.from('idphoto_users').select('name, email, code, active, expires_at').eq('id', String(body.userId || '')).maybeSingle();
    if (!u) return json({ error: 'Person not found.' }, 404);
    if (!u.active) return json({ error: 'This code is turned off. Turn it on first.' }, 400);
    const until = new Date(u.expires_at).toLocaleDateString('en-US', { timeZone: 'Asia/Manila', month: 'long', day: 'numeric', year: 'numeric' });
    to = u.email; subject = 'Your Printella ID Photo Maker code';
    html = shell('Your ID Photo Maker code', P(`Hi ${e(u.name)}! Thank you, your payment is confirmed. Here is your own code. You can use the ID Photo Maker as often as you like until <b>${e(until)}</b>.`)
      + `<div style="display:inline-block;padding:12px 24px;border-radius:16px;background:#e2f5f2;border:2px dashed #8fcfc7;font-size:26px;font-weight:800;letter-spacing:3px;color:#1d3f3b">${e(u.code)}</div><p style="margin:22px 0"><a href="${SITE}/#id-photo" style="display:inline-block;background:#a6dcd6;color:#1d3f3b;text-decoration:none;font-weight:800;font-size:16px;padding:13px 30px;border-radius:999px;border-bottom:4px solid #689590">Open the ID Photo Maker</a></p>`
      + P('Type your code once and it opens by itself next time. The code works on 2 of your own devices, so please keep it to yourself. Changed your phone? Just reply to this email.'));
  } else if (body.action === 'reject') {
    const { data: o } = await db.from('idphoto_orders').select('*').eq('id', String(body.orderId || '')).maybeSingle();
    if (!o) return json({ error: 'Payment not found.' }, 404);
    const why = String(body.reason || '').trim().slice(0, 300);
    to = o.email; subject = 'About your Printella ID Photo Maker payment';
    html = shell("We couldn't confirm your payment", P(`Hi ${e(o.name)}! We checked the receipt you sent${o.reference ? ` (reference <b>${e(o.reference)}</b>)` : ''}, but we couldn't find a matching payment of <b>&#8369;${e(o.price)}</b> via ${e(o.method)}.`) + (why ? P(`<b>${e(why)}</b>`) : '') + P("If you think this is a mistake, please reply with a clear screenshot of your receipt and we'll check again."));
  } else return json({ error: 'Unknown action' }, 400);
  if (!EMAIL_RE.test(to || '')) return json({ error: 'Add a valid email for this person first.' }, 400);
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${RESEND}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: FROM, to: [to], reply_to: admin, subject, html, text: toText(html) }) });
  if (!r.ok) { const b = await r.json().catch(() => ({})); return json({ error: b?.message || 'Resend did not accept the email.' }, 502); }
  return json({ ok: true, to });
});

