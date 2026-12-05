/* ============================================================
   Printella data: talks to Supabase when it is set up
   (supabase-config.js), otherwise uses sample data (demo mode).
   Shared by index.html and admin.html.
   ============================================================ */
(function () {
const PCFG = window.PRINTELLA_CONFIG || {};
const SB_URL = String(PCFG.supabaseUrl || '').trim().replace(/\/+$/, '');
const SB_KEY = String(PCFG.supabaseKey || '').trim();
const ADMIN_EMAIL = String(PCFG.adminEmail || '').trim();
const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const BUCKET = 'printella';

/* ---------- Default words on the website (editable in admin > Website content) ---------- */
const DEFAULT_CONTENT = {
  heroTitle: 'Cute templates made',
  heroHighlight: 'just for you',
  heroText: 'Sweet planners, invitations, social media posts and small-business kits. Grab the free ones today, or get a paid template and pay easily with GCash, Maya or MariBank.',
  featTitle: 'Featured templates',
  featLead: 'A few of our favorites. Tap the heart to save one for later.',
  notesTitle: 'Thank-you notes',
  notesLead: "Sweet messages from our Printella family. If you'd like to leave us a message to inspire us to create more free templates, you can leave yours too!",
  tplTitle: 'Templates',
  tplLead: 'Free templates download right away. For paid templates, tap Buy now to see how to pay.',
  buyTitle: 'How to buy a paid template',
  buyLead: "Tap Buy now on any paid template. You'll follow these same 4 steps.",
  steps: [
    { t: 'Choose how to pay', d: 'Pick GCash, Maya or MariBank.' },
    { t: 'Scan or send', d: 'Scan the QR code in your app, or send the exact amount to the account number shown.' },
    { t: 'Screenshot your receipt', d: 'Save a screenshot of your receipt that shows the reference number.' },
    { t: 'Message us', d: "Tick \"I've sent my payment\", then tap Message us and send your receipt. We'll send your template once we confirm your payment." }
  ],
  findsTitle: 'Printella Finds',
  findsLead: "Printing and crafting supplies we love and recommend. Tap a find to check it out in the online shop where it's sold.",
  findsDisc: "Printella doesn't sell these items. These are affiliate links: when you buy through them, Printella may earn a small commission at no extra cost to you. Your order, payment, shipping and returns are all handled by the shop.",
  faqTitle: 'Questions',
  sugTitle: 'Suggestion box',
  sugLead: 'What free template should we make next? Tell us and we might make it for you!',
  footTagline: 'Print · Cut · Create'
};

/* Starting categories for Printella Finds. The admin edits the real list in admin > Printella Finds > Categories
   (saved in settings as findCats: [{ name, image }]). */
const FIND_CATEGORIES = ['Photo paper', 'Bond paper', 'Sticker paper', 'Cardstock', 'Specialty paper', 'Ink & toner', 'Printers', 'Cutting tools', 'Tapes & adhesives', 'Laminating', 'Craft supplies'];

/* Category icons (72×72). They use the site's theme colors, so they match whatever theme a visitor picks. */
const A = 'var(--accent,#a6dcd6)', W = 'var(--paper,#fff)', SO = 'var(--soft,#cbebe7)', Y = '#ffe27a', R = '#ef6b7b';
const HEART = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s / 32})" fill="${c}" stroke="none" d="M16 28C5 20 2 13.5 5.5 8.5S14 5 16 10c2-5 7.5-6.5 10.5-1.5S27 20 16 28z"/>`;
const SPARK = (x, y, r, c) => `<path fill="${c}" stroke-width="1.6" d="M${x} ${y - r}Q${x + r * .2} ${y - r * .2} ${x + r} ${y}Q${x + r * .2} ${y + r * .2} ${x} ${y + r}Q${x - r * .2} ${y + r * .2} ${x - r} ${y}Q${x - r * .2} ${y - r * .2} ${x} ${y - r}z"/>`;
const CAT_ICONS = {
  photo: { label: 'Photo paper', svg: `<rect x="10" y="14" width="52" height="46" rx="8" fill="${W}" stroke-width="2.5"/><rect x="16" y="20" width="40" height="28" rx="4" fill="${SO}" stroke-width="2"/><path d="M16 46l12-13 8 8 6-5 14 11v1H16z" fill="${A}" stroke-width="2"/><circle cx="46" cy="28" r="4.5" fill="${Y}" stroke-width="2"/>` },
  bond: { label: 'Bond paper', svg: `<rect x="20" y="8" width="38" height="50" rx="6" fill="${SO}" stroke-width="2.5"/><rect x="14" y="14" width="38" height="50" rx="6" fill="${W}" stroke-width="2.5"/><path d="M22 28h22M22 36h22M22 44h14" stroke-width="2.5"/><rect x="22" y="19" width="12" height="4" rx="2" fill="${A}" stroke="none"/>` },
  sticker: { label: 'Sticker paper', svg: `<path d="M12 12h48v32L44 60H12z" fill="${W}" stroke-width="2.5"/><path d="M60 44H48a4 4 0 0 0-4 4v12z" fill="${A}" stroke-width="2.5"/><circle cx="25" cy="25" r="7" fill="${A}" stroke-width="2"/>${HEART(34, 30, 16, R)}${SPARK(22, 46, 5, Y)}` },
  cardstock: { label: 'Cardstock', svg: `<rect x="18" y="10" width="34" height="48" rx="6" fill="${Y}" stroke-width="2.5" transform="rotate(14 35 34)"/><rect x="18" y="12" width="34" height="48" rx="6" fill="${A}" stroke-width="2.5" transform="rotate(-6 35 36)"/><rect x="20" y="16" width="34" height="48" rx="6" fill="${W}" stroke-width="2.5"/>${HEART(29, 32, 16, R)}` },
  specialty: { label: 'Specialty / glitter paper', svg: `<rect x="14" y="12" width="44" height="52" rx="8" fill="${A}" stroke-width="2.5"/><path d="M14 30l44-12M14 48l44-12" stroke="${W}" stroke-width="3" opacity=".7"/>${SPARK(30, 30, 8, Y)}${SPARK(46, 48, 6, W)}${SPARK(54, 10, 5, Y)}` },
  ink: { label: 'Ink & toner', svg: `<rect x="34" y="26" width="26" height="36" rx="6" fill="${W}" stroke-width="2.5"/><rect x="40" y="18" width="14" height="9" rx="2" fill="${A}" stroke-width="2.5"/><rect x="34" y="40" width="26" height="12" fill="${A}" stroke="none"/><rect x="34" y="26" width="26" height="36" rx="6" fill="none" stroke-width="2.5"/><path d="M20 14c6 9 10 14 10 20a10 10 0 0 1-20 0c0-6 4-11 10-20z" fill="${A}" stroke-width="2.5"/><path d="M16 34a4 4 0 0 0 4 4" fill="none" stroke="${W}" stroke-width="2.5"/>` },
  printer: { label: 'Printer', svg: `<rect x="20" y="8" width="32" height="20" rx="3" fill="${W}" stroke-width="2.5"/><rect x="8" y="24" width="56" height="26" rx="8" fill="${A}" stroke-width="2.5"/><circle cx="54" cy="33" r="2.5" fill="${Y}" stroke-width="1.5"/><rect x="18" y="42" width="36" height="22" rx="3" fill="${W}" stroke-width="2.5"/>${HEART(29, 46, 14, R)}` },
  cutter: { label: 'Scissors / cutter', svg: `<circle cx="22" cy="54" r="9" fill="${W}" stroke-width="2.5"/><circle cx="50" cy="54" r="9" fill="${W}" stroke-width="2.5"/><path d="M28 47L52 10M44 47L20 10" fill="none" stroke-width="3.5"/><circle cx="36" cy="30" r="2.5" fill="${A}"/>` },
  tape: { label: 'Tape & glue', svg: `<circle cx="34" cy="36" r="24" fill="${A}" stroke-width="2.5"/><circle cx="34" cy="36" r="10" fill="${W}" stroke-width="2.5"/><path d="M56 44l10 16-14-4z" fill="${A}" stroke-width="2"/>` },
  laminate: { label: 'Laminating', svg: `<rect x="10" y="10" width="52" height="54" rx="10" fill="${SO}" stroke-width="2.5"/><rect x="18" y="18" width="36" height="38" rx="5" fill="${W}" stroke-width="2.5"/><path d="M24 30h24M24 38h18" stroke="${A}" stroke-width="3"/><path d="M15 50L44 12M24 58L56 18" stroke="${W}" stroke-width="3" opacity=".8"/>` },
  craft: { label: 'Craft supplies', svg: `<path d="M44 10l12 12-26 26-14 2 2-14z" fill="${Y}" stroke-width="2.5"/><path d="M40 14l12 12" stroke-width="2.5"/><path d="M18 36l12 12" stroke-width="2"/>${HEART(36, 40, 24, R)}` },
  heart: { label: 'Heart', svg: `<circle cx="36" cy="36" r="26" fill="${SO}" stroke-width="2.5"/>${HEART(20, 20, 32, R)}${SPARK(56, 14, 6, Y)}` },
  other: { label: 'Shopping bag', svg: `<path d="M14 26h44l-4 36H18z" fill="${A}" stroke-width="2.5"/><path d="M26 26c0-10 4-14 10-14s10 4 10 14" fill="none" stroke-width="2.5"/>${HEART(28, 34, 16, W)}` },
  all: { label: 'All', svg: `<rect x="12" y="12" width="21" height="21" rx="6" fill="${A}" stroke-width="2.5"/><rect x="39" y="12" width="21" height="21" rx="6" fill="${W}" stroke-width="2.5"/><rect x="12" y="39" width="21" height="21" rx="6" fill="${W}" stroke-width="2.5"/><rect x="39" y="39" width="21" height="21" rx="6" fill="${Y}" stroke-width="2.5"/>` }
};
/* The icon that fits a category name best (used when no icon was chosen). */
function guessCatIcon(name) {
  const n = String(name || '').toLowerCase();
  const rules = [[/photo/, 'photo'], [/bond|copy|a4|letter/, 'bond'], [/sticker|label|vinyl/, 'sticker'], [/card/, 'cardstock'],
    [/special|glitter|metal|pearl|holo|textur/, 'specialty'], [/ink|toner|refill/, 'ink'], [/printer/, 'printer'], [/cut|scissor|punch|blade/, 'cutter'],
    [/tape|adhesive|glue/, 'tape'], [/lamin/, 'laminate'], [/craft|pen|marker|brush|paint/, 'craft']];
  for (const [re, k] of rules) if (re.test(n)) return k;
  return 'other';
}
const catIconKey = c => (c && CAT_ICONS[c.icon] && c.icon !== 'all') ? c.icon : guessCatIcon(c && c.name);
function catIconSvg(key, cls = '') {
  const ic = CAT_ICONS[key] || CAT_ICONS.other;
  return `<svg class="${cls}" viewBox="0 0 72 72" aria-hidden="true" fill="none" stroke="var(--stroke,#517b76)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" style="overflow:visible">${ic.svg}</svg>`;
}

const DEFAULT_SETTINGS = {
  messageLink: 'https://m.me/printellaprints',
  pageLink: 'https://www.facebook.com/printellaprints',
  announce: { title: 'Welcome to Printella!', text: 'Cute free and paid templates you can print, cut and create with. Follow our Facebook page so you never miss a new template.', btnText: 'See templates', btnLink: '#templates' },
  payMethods: [
    { name: 'GCash', acctName: 'Your GCash Name', number: '09XX XXX XXXX', qr: '' },
    { name: 'Maya', acctName: 'Your Maya Name', number: '09XX XXX XXXX', qr: '' },
    { name: 'MariBank', acctName: 'Your MariBank Name', number: 'XXXX XXXX XXXX', qr: '' }
  ],
  findCats: FIND_CATEGORIES.map(name => ({ name, icon: guessCatIcon(name), image: '' })),
  content: DEFAULT_CONTENT
};

/* In FAQ answers, [words in brackets] become a "message us on Messenger" link. */
const DEFAULT_FAQS = [
  ['What app do I need to edit the templates?', 'Mostly Canva. You can open and edit our templates with a free Canva account on your phone or computer. Some printables also come as PDF files you can print right away.'],
  ['Do I need Canva Pro?', 'Most templates work with a free Canva account. If a template needs Canva Pro, it says so in the template details.'],
  ['Can I use the templates for my business?', "Yes! Free templates are free to use for physical products only. You're not allowed to sell, resell, reshare or claim the templates as your own."],
  ['How do I pay for a paid template?', 'Tap Buy now on any paid template. Choose GCash, Maya or MariBank, scan the QR code or send the exact amount to the account shown, then screenshot your receipt and message us.'],
  ['When will I get my paid template?', 'We send your template through Messenger as soon as we confirm your payment. Include your reference number so we can find it quickly.'],
  ["I paid but didn't get my file.", 'For local Philippine clients and buyers, kindly [message us here]. Send your receipt and the name of the template you bought.'],
  ['Can I change the colors, fonts and text?', 'Yes. Everything in the template is editable in Canva, so you can make it match your style or brand.'],
  ['Can I share the template with my friends?', "Please don't. Each purchase is for the buyer only. Your friends can get their own copy here, which helps us keep making new templates."],
  ['Can I request a custom template?', "Yes! [Message us] with what you need and we'll let you know if we can make it."],
  ['Can I get a refund?', "Because templates are digital files, all sales are final. If a file is broken or missing, message us and we'll fix or replace it."]
].map(([question, answer], i) => ({ question, answer, sort: i + 1, hidden: false }));

const SAMPLE = {
  templates: [
    { name: 'Weekly Planner', fmt: 'PDF · A4 & Letter', kind: 'planner', price: 0, link: '#' },
    { name: 'Grocery Checklist', fmt: 'PDF · A4', kind: 'list', price: 0, link: '#' },
    { name: 'Habit Tracker', fmt: 'Canva · PDF', kind: 'planner', price: 0, link: '#' },
    { name: 'Birthday Invitation', fmt: 'Canva · 5×7 in', kind: 'card', price: 0, link: '#' },
    { name: 'Small Business Starter Kit', fmt: 'Canva · 25 designs', kind: 'kit', price: 149, link: '#' },
    { name: 'Wedding Invitation Suite', fmt: 'Canva · 8 designs', kind: 'card', price: 299, link: '#' },
    { name: 'Instagram Post Pack', fmt: 'Canva · 30 posts', kind: 'social', price: 199, link: '#' },
    { name: 'Budget Planner Bundle', fmt: 'PDF · 12 pages', kind: 'planner', price: 249, link: '#' }
  ],
  finds: [
    { name: 'Matte sticker paper, A4', store: 'Shopee', price: '₱120', note: 'Great for printing planner stickers.', link: '#', kind: 'paper', category: 'Sticker paper' },
    { name: 'Mini paper cutter', store: 'Lazada', price: '₱350', note: 'Clean, straight cuts for cards and tags.', link: '#', kind: 'cutter', category: 'Cutting tools' },
    { name: 'Pastel washi tape set', store: 'Shopee', price: '₱99', note: 'Cute for decorating your printables.', link: '#', kind: 'tape', category: 'Tapes & adhesives' },
    { name: 'Glossy photo paper', store: 'TikTok Shop', price: '₱180', note: 'Bright colors for invitations.', link: '#', kind: 'paper', category: 'Photo paper' },
    { name: 'Bond paper, A4 (500 sheets)', store: 'Shopee', price: '₱250', note: 'Everyday paper for planners and checklists.', link: '#', kind: 'paper', category: 'Bond paper' }
  ],
  notes: [],
  faqs: DEFAULT_FAQS
};
const TABLES = ['templates', 'finds', 'notes', 'faqs'];
/* Columns each table accepts (anything else is dropped before saving). */
const COLS = {
  templates: ['name', 'fmt', 'kind', 'price', 'link', 'image', 'featured', 'hidden'],
  finds: ['name', 'category', 'store', 'price', 'note', 'link', 'image', 'kind', 'hidden'],
  notes: ['name', 'message', 'hidden'],
  faqs: ['question', 'answer', 'sort', 'hidden']
};

let mode = 'demo', sb = null, connecting = null;
const clone = o => JSON.parse(JSON.stringify(o));
const mem = { settings: clone(DEFAULT_SETTINGS) };
const memWatchers = { settings: [] };
let idn = 1;
for (const t of TABLES) {
  mem[t] = SAMPLE[t].map((d, i) => ({ id: 'sample' + idn++, ...d, hidden: !!d.hidden, createdAt: Date.now() - i * 1000 }));
  memWatchers[t] = [];
}

function isConfigured() { return /^https:\/\//i.test(SB_URL) && SB_KEY.length > 20; }
function getMode() { return mode; }

function connect() {
  if (connecting) return connecting;
  connecting = (async () => {
    if (!isConfigured()) return (mode = 'demo');
    try {
      const { createClient } = await import(SDK);
      sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
      return (mode = 'live');
    } catch (e) {
      console.warn('Printella: Supabase did not load, using demo mode.', e);
      return (mode = 'demo');
    }
  })();
  return connecting;
}

const toMs = v => typeof v === 'number' ? v : (v ? Date.parse(v) || Date.now() : Date.now());
function sortList(table, arr) {
  if (table === 'faqs') return arr.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || toMs(a.createdAt) - toMs(b.createdAt));
  return arr.sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
}
const fromRow = r => { const { created_at, ...rest } = r; return { ...rest, createdAt: created_at }; };
function pickCols(table, data) { const o = {}; for (const k of COLS[table]) if (k in data) o[k] = data[k]; return o; }
function emit(table) { const list = sortList(table, mem[table].map(d => ({ ...d }))); memWatchers[table].forEach(cb => cb(list)); }

/* Live list of a table. Returns an unsubscribe function. */
const refreshers = {};
function watch(table, cb, opts = {}) {
  if (mode === 'live') {
    let alive = true, timer = 0;
    const load = async () => {
      let q = sb.from(table).select('*').limit(500);
      if (opts.publicOnly) q = q.eq('hidden', false);
      const { data, error } = await q;
      if (!alive) return;
      if (error) { console.warn('Printella: could not read ' + table, error); cb([]); return; }
      cb(sortList(table, data.map(fromRow)));
    };
    const soon = () => { clearTimeout(timer); timer = setTimeout(load, 250); };
    (refreshers[table] = refreshers[table] || []).push(soon);
    load();
    const ch = sb.channel('pt-' + table + '-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table }, soon).subscribe();
    return () => { alive = false; sb.removeChannel(ch); refreshers[table] = refreshers[table].filter(f => f !== soon); };
  }
  memWatchers[table].push(cb); emit(table);
  return () => { memWatchers[table] = memWatchers[table].filter(f => f !== cb); };
}
const refresh = t => (refreshers[t] || []).forEach(f => f());

async function add(table, data) {
  if (mode === 'live') {
    const row = pickCols(table, data);
    // Visitors (notes) can add but not read back hidden rows, so don't ask for the row back.
    const { error } = await sb.from(table).insert(row);
    if (error) throw error;
    refresh(table); return;
  }
  const id = 'local' + idn++; mem[table].push({ id, ...data, createdAt: Date.now() }); emit(table); return id;
}
async function update(table, id, data) {
  if (mode === 'live') {
    const { error } = await sb.from(table).update(pickCols(table, data)).eq('id', id);
    if (error) throw error;
    refresh(table); return;
  }
  const d = mem[table].find(x => x.id === id); if (d) Object.assign(d, data); emit(table);
}
async function remove(table, id) {
  if (mode === 'live') {
    const { error } = await sb.from(table).delete().eq('id', id);
    if (error) throw error;
    refresh(table); return;
  }
  mem[table] = mem[table].filter(x => x.id !== id); emit(table);
}

/* Site settings: links, payment accounts, announcement and website words. One row: id = 'site'. */
function mergeSettings(s) {
  s = s || {};
  return {
    ...DEFAULT_SETTINGS, ...s,
    announce: { ...DEFAULT_SETTINGS.announce, ...(s.announce || {}) },
    findCats: Array.isArray(s.findCats) ? s.findCats.filter(c => c && String(c.name || '').trim()) : DEFAULT_SETTINGS.findCats,
    payMethods: (Array.isArray(s.payMethods) && s.payMethods.length) ? s.payMethods : DEFAULT_SETTINGS.payMethods,
    content: { ...DEFAULT_CONTENT, ...(s.content || {}), steps: (s.content && Array.isArray(s.content.steps) && s.content.steps.length) ? s.content.steps : DEFAULT_CONTENT.steps }
  };
}
let lastSettings = null;
function watchSettings(cb) {
  if (mode === 'live') {
    let alive = true;
    const load = async () => {
      const { data, error } = await sb.from('settings').select('data').eq('id', 'site').maybeSingle();
      if (!alive) return;
      if (error) console.warn('Printella: could not read settings', error);
      lastSettings = (data && data.data) || {};
      cb(mergeSettings(lastSettings));
    };
    (refreshers.settings = refreshers.settings || []).push(load);
    load();
    const ch = sb.channel('pt-settings-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, load).subscribe();
    return () => { alive = false; sb.removeChannel(ch); };
  }
  memWatchers.settings.push(cb); cb(mergeSettings(mem.settings));
  return () => {};
}
async function saveSettings(part) {
  if (mode === 'live') {
    const { data: cur } = await sb.from('settings').select('data').eq('id', 'site').maybeSingle();
    const next = { ...((cur && cur.data) || {}), ...part };
    const { error } = await sb.from('settings').upsert({ id: 'site', data: next, updated_at: new Date().toISOString() });
    if (error) throw error;
    refresh('settings'); return;
  }
  mem.settings = { ...mem.settings, ...part };
  memWatchers.settings.forEach(cb => cb(mergeSettings(clone(mem.settings))));
}

/* Upload a picture or template file to Supabase Storage and get its public link.
   In demo mode pictures stay as data: links (preview only). */
function dataUrlToBlob(u) {
  const [head, b64] = u.split(','); const type = (head.match(/data:([^;]+)/) || [])[1] || 'application/octet-stream';
  const bin = atob(b64); const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type });
}
async function upload(fileOrDataUrl, folder = 'images', name = '') {
  if (mode !== 'live') {
    if (typeof fileOrDataUrl === 'string') return fileOrDataUrl;
    throw new Error('Uploading files works once your site is connected to Supabase.');
  }
  const blob = typeof fileOrDataUrl === 'string' ? dataUrlToBlob(fileOrDataUrl) : fileOrDataUrl;
  const extFromType = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'application/pdf': 'pdf' };
  const base = String(name || (fileOrDataUrl && fileOrDataUrl.name) || 'file').toLowerCase()
    .replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'file';
  const ext = ((fileOrDataUrl && fileOrDataUrl.name || '').match(/\.([a-z0-9]+)$/i) || [])[1] || extFromType[blob.type] || 'bin';
  const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}-${base}.${ext.toLowerCase()}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || undefined, cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/* Admin login */
function onUser(cb) {
  if (mode === 'live') {
    sb.auth.getSession().then(({ data }) => cb(data.session ? data.session.user : null));
    const { data } = sb.auth.onAuthStateChange((_e, session) => cb(session ? session.user : null));
    return () => data.subscription.unsubscribe();
  }
  cb(null); return () => {};
}
async function login(email, password) {
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
}
function logout() { return mode === 'live' ? sb.auth.signOut() : Promise.resolve(); }
async function resetPassword(email, redirectTo) {
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw error;
}
async function setPassword(password) {
  const { error } = await sb.auth.updateUser({ password });
  if (error) throw error;
}

/* Helpers shared by both pages */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function safeUrl(u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) ? u : '#'; }
function safeImg(u) { u = String(u || '').trim(); return /^(data:image\/(png|jpe?g|webp|gif);base64,|https:\/\/)/i.test(u) ? u : ''; }

window.Printella = {
  ADMIN_EMAIL, DEFAULT_SETTINGS, DEFAULT_CONTENT, DEFAULT_FAQS, FIND_CATEGORIES, CAT_ICONS, catIconKey, catIconSvg,
  isConfigured, getMode, connect, watch, add, update, remove,
  watchSettings, saveSettings, upload, onUser, login, logout, resetPassword, setPassword,
  esc, safeUrl, safeImg
};
})();
