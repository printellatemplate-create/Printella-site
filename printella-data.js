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

const DEFAULT_SETTINGS = {
  messageLink: 'https://m.me/printellaprints',
  pageLink: 'https://www.facebook.com/printellaprints',
  announce: { title: 'Welcome to Printella!', text: 'Cute free and paid templates you can print, cut and create with. Follow our Facebook page so you never miss a new template.', btnText: 'See templates', btnLink: '#templates' },
  payMethods: [
    { name: 'GCash', acctName: 'Your GCash Name', number: '09XX XXX XXXX', qr: '' },
    { name: 'Maya', acctName: 'Your Maya Name', number: '09XX XXX XXXX', qr: '' },
    { name: 'MariBank', acctName: 'Your MariBank Name', number: 'XXXX XXXX XXXX', qr: '' }
  ],
  content: DEFAULT_CONTENT
};

/* ---------- Printella Community: words on the join page (editable in admin > Community page) ---------- */
const DEFAULT_CIRCLE = {
  title: 'Printella Community',
  tagline: 'A cozy little circle for Printella friends',
  intro: "Our small, friendly space for crafters, planners and small-business makers. Get templates made only for members, updates, video tutorials, and a place to ask questions and share your work with other Ka-Printella.",
  price: 149,
  per: 'month',
  perks: [
    'Templates made only for members (Canva and Google Drive)',
    'New designs added every month',
    'Video tutorials and tips',
    'Ask questions and share your work with other members',
    'Updates and news from Printella first'
  ],
  joinTitle: 'How to join',
  joinSteps: [
    'Message us on our Facebook page and say you want to join.',
    'Pay the monthly fee by GCash, Maya or MariBank.',
    'We send you your own personal member code.',
    'Type your code on this page and you\'re in!'
  ],
  joinBtn: 'Message us to join',
  joinLink: '',
  payTitle: 'Where your monthly fee goes',
  payNote: "Your monthly support keeps Printella going: the website, the apps and subscriptions we use to make templates, and the time we spend creating new designs for you. Thank you for supporting a small creator!",
  codeNote: "Your code is just for you, sa'yo lang 'yan! No two codes are the same, and each code works on only 2 of your own devices (like your phone and laptop). So if you share it, it won't work for anyone else.",
  hello: 'Hi, Ka-Printella',
  postCats: ['Question', 'Share my work', 'Tips', 'Request']
};

/* Ready profile pictures for members who don't want to show their face. */
const face = (y = 36) => `<circle cx="25" cy="${y}" r="2.6" fill="#4a2a33"/><circle cx="39" cy="${y}" r="2.6" fill="#4a2a33"/><circle cx="26" cy="${y - 1}" r=".9" fill="#fff"/><circle cx="40" cy="${y - 1}" r=".9" fill="#fff"/><path d="M29 ${y + 4}q3 3 6 0" fill="none" stroke="#4a2a33" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="20" cy="${y + 4}" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/><ellipse cx="44" cy="${y + 4}" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/>`;
const av = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${bg}"/>${body}</svg>`;
const AVATARS = [
  ['bunny', 'Bunny', av('#ffd6e5', `<ellipse cx="23" cy="16" rx="6" ry="15" fill="#fff"/><ellipse cx="41" cy="16" rx="6" ry="15" fill="#fff"/><ellipse cx="23" cy="17" rx="2.8" ry="10" fill="#ffb3cc"/><ellipse cx="41" cy="17" rx="2.8" ry="10" fill="#ffb3cc"/><ellipse cx="32" cy="42" rx="20" ry="18" fill="#fff"/>${face(40)}`)],
  ['kitty', 'Kitty', av('#ffe4cc', `<path d="M14 30L16 10 30 22zM50 30L48 10 34 22z" fill="#ffb877"/><path d="M18 24l1-9 7 6zM46 24l-1-9-7 6z" fill="#ffd7b0"/><ellipse cx="32" cy="40" rx="21" ry="18" fill="#ffb877"/><path d="M10 40h9M10 45l9-2M54 40h-9M54 45l-9-2" stroke="#b9784a" stroke-width="1.4" stroke-linecap="round"/>${face(39)}`)],
  ['bear', 'Bear', av('#efe0cf', `<circle cx="16" cy="20" r="8" fill="#b98a66"/><circle cx="48" cy="20" r="8" fill="#b98a66"/><circle cx="16" cy="20" r="4" fill="#e7c6a6"/><circle cx="48" cy="20" r="4" fill="#e7c6a6"/><circle cx="32" cy="38" r="21" fill="#b98a66"/><ellipse cx="32" cy="45" rx="9" ry="7" fill="#e7c6a6"/><ellipse cx="32" cy="41.5" rx="3" ry="2" fill="#4a2a33"/><circle cx="25" cy="34" r="2.6" fill="#4a2a33"/><circle cx="39" cy="34" r="2.6" fill="#4a2a33"/><path d="M29.5 46q2.5 2.4 5 0" fill="none" stroke="#4a2a33" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="18" cy="41" rx="3" ry="1.8" fill="#ff7fa3" opacity=".5"/><ellipse cx="46" cy="41" rx="3" ry="1.8" fill="#ff7fa3" opacity=".5"/>`)],
  ['chick', 'Chick', av('#fff3b8', `<path d="M30 12q2-6 5-2-1-5 4-3" fill="none" stroke="#f0b72f" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="38" r="22" fill="#ffd94d"/><path d="M28 42l4 4 4-4z" fill="#ff9a3c"/><circle cx="25" cy="35" r="2.6" fill="#4a2a33"/><circle cx="39" cy="35" r="2.6" fill="#4a2a33"/><ellipse cx="19" cy="42" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/><ellipse cx="45" cy="42" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/>`)],
  ['cloud', 'Cloud', av('#d6ecfb', `<path d="M16 46a10 10 0 0 1-1-20 14 14 0 0 1 27-3 11 11 0 0 1 7 23z" fill="#fff"/>${face(34)}`)],
  ['berry', 'Strawberry', av('#d8f3e4', `<path d="M32 58C14 48 12 30 20 24q12-6 24 0c8 6 6 24-12 34z" fill="#ff7b93"/><path d="M20 24q4-8 12-4 8-4 12 4-6 4-12 0-6 4-12 0z" fill="#6fc28b"/><g fill="#ffe08a"><circle cx="22" cy="44" r="1.1"/><circle cx="42" cy="44" r="1.1"/><circle cx="32" cy="51" r="1.1"/><circle cx="27" cy="29" r="1"/><circle cx="37" cy="29" r="1"/></g>${face(37)}`)],
  ['flower', 'Flower', av('#e8defb', `<g fill="#c9b2f2"><circle cx="32" cy="14" r="10"/><circle cx="50" cy="27" r="10"/><circle cx="43" cy="48" r="10"/><circle cx="21" cy="48" r="10"/><circle cx="14" cy="27" r="10"/></g><circle cx="32" cy="34" r="15" fill="#fff3b0"/>${face(33)}`)],
  ['froggy', 'Froggy', av('#e2f3d3', `<circle cx="21" cy="22" r="8" fill="#86cf7f"/><circle cx="43" cy="22" r="8" fill="#86cf7f"/><circle cx="21" cy="22" r="4.6" fill="#fff"/><circle cx="43" cy="22" r="4.6" fill="#fff"/><circle cx="21" cy="23" r="2.4" fill="#4a2a33"/><circle cx="43" cy="23" r="2.4" fill="#4a2a33"/><ellipse cx="32" cy="42" rx="22" ry="16" fill="#86cf7f"/><path d="M24 44q8 6 16 0" fill="none" stroke="#3e6b3a" stroke-width="2" stroke-linecap="round"/><ellipse cx="18" cy="43" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/><ellipse cx="46" cy="43" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/>`)]
];
/* The picture to show for a member's avatar value ('' -> no picture, use their letter). */
function avatarSrc(a) {
  a = String(a || '');
  const p = a.match(/^preset:([a-z]+)$/);
  if (p) { const f = AVATARS.find(x => x[0] === p[1]); return f ? 'data:image/svg+xml,' + encodeURIComponent(f[2]) : ''; }
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(a) ? a : '';
}
/* A random id for this browser, so a member's code only works on their own devices. */
function deviceId() {
  const K = 'printella-device';
  try { const v = localStorage.getItem(K); if (/^[A-Za-z0-9_-]{16,64}$/.test(v || '')) return v; } catch (e) {}
  const b = new Uint8Array(18); crypto.getRandomValues(b);
  const v = 'd' + [...b].map(n => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[n % 64]).join('');
  try { localStorage.setItem(K, v); } catch (e) {}
  return v;
}

/* Cute reactions (the same 5 everywhere). */
const REACTIONS = [
  ['love', 'Love', '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28C5 20 2 13.5 5.5 8.5S14 5 16 10c2-5 7.5-6.5 10.5-1.5S27 20 16 28z" fill="#ff9fbf" stroke="#c45a80" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="9.6" cy="10.6" rx="2" ry="1.2" fill="#fff" opacity=".9"/><circle cx="12.5" cy="15.5" r="1.4" fill="#4a2a33"/><circle cx="19.5" cy="15.5" r="1.4" fill="#4a2a33"/><path d="M14.4 18.2q1.6 1.6 3.2 0" fill="none" stroke="#4a2a33" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="10" cy="18.4" rx="1.9" ry="1.1" fill="#ff6f9a" opacity=".55"/><ellipse cx="22" cy="18.4" rx="1.9" ry="1.1" fill="#ff6f9a" opacity=".55"/></svg>'],
  ['star', 'Galing!', '<svg viewBox="0 0 32 32" aria-hidden="true"><polygon points="16,2.8 19.6,11.6 29,12.2 21.8,18.4 24.2,27.6 16,22.6 7.8,27.6 10.2,18.4 3,12.2 12.4,11.6" fill="#ffd86b" stroke="#c99a1e" stroke-width="1.6" stroke-linejoin="round"/><path d="M12.6 15.6q1.2-1.4 2.4 0M17 15.6q1.2-1.4 2.4 0" fill="none" stroke="#4a2a33" stroke-width="1.3" stroke-linecap="round"/><path d="M14 18.6q2 2 4 0" fill="none" stroke="#4a2a33" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="11.6" cy="18.6" rx="1.6" ry="1" fill="#ff8fa8" opacity=".6"/><ellipse cx="20.4" cy="18.6" rx="1.6" ry="1" fill="#ff8fa8" opacity=".6"/></svg>'],
  ['cute', 'Cute', '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#d4c2f7" stroke="#8d74c4" stroke-width="1.4"><circle cx="16" cy="7.2" r="5.2"/><circle cx="24.4" cy="13.4" r="5.2"/><circle cx="21.2" cy="23.4" r="5.2"/><circle cx="10.8" cy="23.4" r="5.2"/><circle cx="7.6" cy="13.4" r="5.2"/></g><circle cx="16" cy="16.4" r="7" fill="#fff3b8" stroke="#d1b54a" stroke-width="1.4"/><circle cx="13.6" cy="15.8" r="1.2" fill="#4a2a33"/><circle cx="18.4" cy="15.8" r="1.2" fill="#4a2a33"/><path d="M14.6 18.4q1.4 1.3 2.8 0" fill="none" stroke="#4a2a33" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="11.8" cy="18.2" rx="1.3" ry=".8" fill="#ff8fa8" opacity=".6"/><ellipse cx="20.2" cy="18.2" rx="1.3" ry=".8" fill="#ff8fa8" opacity=".6"/></svg>'],
  ['aww', 'Aww', '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16.5" r="12.5" fill="#ffe2b3" stroke="#d49a52" stroke-width="1.6"/><circle cx="11.5" cy="15" r="3" fill="#4a2a33"/><circle cx="20.5" cy="15" r="3" fill="#4a2a33"/><circle cx="12.4" cy="13.9" r="1.1" fill="#fff"/><circle cx="21.4" cy="13.9" r="1.1" fill="#fff"/><circle cx="10.8" cy="16.3" r=".55" fill="#fff"/><circle cx="19.8" cy="16.3" r=".55" fill="#fff"/><path d="M14.6 21.4q1.4-1 2.8 0" fill="none" stroke="#4a2a33" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="8" cy="20" rx="2" ry="1.2" fill="#ff8fa8" opacity=".55"/><ellipse cx="24" cy="20" rx="2" ry="1.2" fill="#ff8fa8" opacity=".55"/><path d="M16 1.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#ff9fbf"/></svg>'],
  ['haha', 'Haha', '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16.5" r="12.5" fill="#bfe9d6" stroke="#5aa585" stroke-width="1.6"/><path d="M9.6 14.2q2-2.4 4 0M18.4 14.2q2-2.4 4 0" fill="none" stroke="#4a2a33" stroke-width="1.5" stroke-linecap="round"/><path d="M11 18.6h10q-.6 5.4-5 5.4t-5-5.4z" fill="#f47b8f" stroke="#4a2a33" stroke-width="1.2" stroke-linejoin="round"/><path d="M5.6 15.8q-1.6 2.6.2 3.4 1.6-.8-.2-3.4zM26.4 15.8q1.6 2.6-.2 3.4-1.6-.8.2-3.4z" fill="#8fd0f2"/></svg>']
];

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
    { name: 'Matte sticker paper, A4', store: 'Shopee', price: '₱120', note: 'Great for printing planner stickers.', link: '#', kind: 'paper' },
    { name: 'Mini paper cutter', store: 'Lazada', price: '₱350', note: 'Clean, straight cuts for cards and tags.', link: '#', kind: 'cutter' },
    { name: 'Pastel washi tape set', store: 'Shopee', price: '₱99', note: 'Cute for decorating your printables.', link: '#', kind: 'tape' },
    { name: 'Glossy photo paper', store: 'TikTok Shop', price: '₱180', note: 'Bright colors for invitations.', link: '#', kind: 'paper' }
  ],
  notes: [],
  faqs: DEFAULT_FAQS,
  /* Demo-mode only: sample community so the pages can be previewed. Try the code DEMO-CODE-2026. */
  circle_members: [
    { id: 'm-ana', name: 'Ana Santos', username: 'ana.crafts', code: 'DEMO-CODE-2026', expires_at: new Date(Date.now() + 26 * 864e5).toISOString(), disabled: false, note: 'Paid by GCash', avatar: '', max_devices: 2 },
    { id: 'm-bea', name: 'Bea Cruz', username: 'bea', code: 'BEAA-2222-CCCC', expires_at: new Date(Date.now() + 3 * 864e5).toISOString(), disabled: false, note: '', avatar: 'preset:bunny', max_devices: 2 },
    { id: 'm-cora', name: 'Cora Reyes', username: 'cora', code: 'CORA-3333-DDDD', expires_at: new Date(Date.now() - 2 * 864e5).toISOString(), disabled: false, note: '', avatar: '', max_devices: 2 }
  ],
  circle_devices: [
    { id: 'dv-1', member_id: 'm-bea', device: 'demo-device-bea-phone' }
  ],
  circle_items: [
    { id: 'i-1', kind: 'update', title: 'Welcome to the Printella Community!', body: "Hello, Ka-Printella! This is our little space. Every month I'll add new member-only templates here, plus video tutorials. Feel free to ask anything in the Community tab.", category: '', pinned: true },
    { id: 'i-2', kind: 'template', title: 'Cute Monthly Budget Planner', body: 'Editable in Canva. A4 and Letter sizes.', category: 'Planners', canva_link: 'https://www.canva.com/', drive_link: 'https://drive.google.com/' },
    { id: 'i-3', kind: 'template', title: 'Sticker Sheet Pack: Pastel Labels', body: 'Print on matte sticker paper and cut with your cutter.', category: 'Stickers', drive_link: 'https://drive.google.com/' },
    { id: 'i-4', kind: 'template', title: 'Small Business Price List', body: 'Change the colors to match your shop.', category: 'Small business', canva_link: 'https://www.canva.com/' },
    { id: 'i-5', kind: 'video', title: 'How to print stickers without borders', body: 'Step-by-step with the settings I use.', category: 'Tutorials', video_link: 'https://drive.google.com/file/d/1DemoVideoForPreviewOnly/view' },
    { id: 'i-6', kind: 'update', title: 'New templates every 15th of the month', body: "Next drop: Christmas gift tags and invitation set. Abangan!", category: '' }
  ],
  circle_posts: [
    { id: 'p-1', member_id: 'm-bea', is_admin: false, category: 'Question', body: 'Hi po! Anong paper ang gamit niyo para sa stickers? Matte or glossy?', approved: true },
    { id: 'p-2', member_id: null, is_admin: true, category: 'Tips', body: 'Tip: Always do a test print on plain paper first so you can check the size before using sticker paper.', approved: true },
    { id: 'p-3', member_id: 'm-ana', is_admin: false, category: 'Share my work', body: 'Ginawa ko yung budget planner, ang cute! Thank you Printella!', approved: false }
  ],
  circle_comments: [
    { id: 'c-1', post_id: 'p-1', member_id: 'm-ana', is_admin: false, body: 'Matte for me! Mas madali sulatan.' },
    { id: 'c-2', post_id: 'p-1', member_id: null, is_admin: true, body: 'Matte din ako! Glossy is nice for photos.' }
  ],
  circle_reactions: [
    { id: 'r-1', target_type: 'post', target_id: 'p-2', reactor: 'm-bea', member_id: 'm-bea', emoji: 'love' },
    { id: 'r-2', target_type: 'post', target_id: 'p-2', reactor: 'm-ana', member_id: 'm-ana', emoji: 'star' },
    { id: 'r-3', target_type: 'item', target_id: 'i-2', reactor: 'm-bea', member_id: 'm-bea', emoji: 'cute' }
  ]
};
const CIRCLE_TABLES = ['circle_members', 'circle_devices', 'circle_items', 'circle_posts', 'circle_comments', 'circle_reactions'];
const TABLES = ['templates', 'finds', 'notes', 'faqs', ...CIRCLE_TABLES];
/* Columns each table accepts (anything else is dropped before saving). */
const COLS = {
  templates: ['name', 'fmt', 'kind', 'price', 'link', 'image', 'featured', 'hidden'],
  finds: ['name', 'store', 'price', 'note', 'link', 'image', 'kind', 'hidden'],
  notes: ['name', 'message', 'hidden'],
  faqs: ['question', 'answer', 'sort', 'hidden'],
  circle_members: ['name', 'username', 'code', 'expires_at', 'disabled', 'note', 'avatar', 'max_devices'],
  circle_devices: ['member_id', 'device'],
  circle_items: ['kind', 'title', 'body', 'category', 'image', 'canva_link', 'drive_link', 'video_link', 'pinned', 'hidden'],
  circle_posts: ['member_id', 'is_admin', 'category', 'body', 'approved', 'hidden'],
  circle_comments: ['post_id', 'member_id', 'is_admin', 'body', 'hidden'],
  circle_reactions: ['target_type', 'target_id', 'reactor', 'member_id', 'emoji']
};

let mode = 'demo', sb = null, connecting = null;
const clone = o => JSON.parse(JSON.stringify(o));
const mem = { settings: clone(DEFAULT_SETTINGS) };
const memWatchers = { settings: [] };
let idn = 1;
for (const t of TABLES) {
  mem[t] = SAMPLE[t].map((d, i) => ({ id: 'sample' + idn++, ...d, hidden: !!d.hidden, createdAt: Date.now() - i * 3600000 }));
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

function mergeCircle(c) {
  c = c || {};
  const list = (v, d) => (Array.isArray(v) && v.filter(x => String(x).trim()).length) ? v.filter(x => String(x).trim()) : d;
  const out = { ...DEFAULT_CIRCLE, ...c };
  for (const k of Object.keys(DEFAULT_CIRCLE)) if (typeof DEFAULT_CIRCLE[k] === 'string' && !String(out[k] ?? '').trim() && k !== 'joinLink') out[k] = DEFAULT_CIRCLE[k];
  out.price = Number(c.price) > 0 ? Math.round(Number(c.price)) : DEFAULT_CIRCLE.price;
  out.perks = list(c.perks, DEFAULT_CIRCLE.perks);
  out.joinSteps = list(c.joinSteps, DEFAULT_CIRCLE.joinSteps);
  out.postCats = list(c.postCats, DEFAULT_CIRCLE.postCats);
  return out;
}
/* Site settings: links, payment accounts, announcement and website words. One row: id = 'site'. */
function mergeSettings(s) {
  s = s || {};
  return {
    ...DEFAULT_SETTINGS, ...s,
    announce: { ...DEFAULT_SETTINGS.announce, ...(s.announce || {}) },
    payMethods: (Array.isArray(s.payMethods) && s.payMethods.length) ? s.payMethods : DEFAULT_SETTINGS.payMethods,
    content: { ...DEFAULT_CONTENT, ...(s.content || {}), steps: (s.content && Array.isArray(s.content.steps) && s.content.steps.length) ? s.content.steps : DEFAULT_CONTENT.steps },
    circle: mergeCircle(s.circle)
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

/* ============================================================
   Printella Community, member side. Members have no account:
   every call sends their personal code, and the database checks it.
   Errors come back as Error objects with .reason:
   bad_code, disabled, expired (+ .until), device_limit (+ .until = how many),
   bad_device, bad_picture, too_many_waiting,
   slow_down, bad_text, not_found, not_ready, network.
   ============================================================ */
function circleError(reason, until) { const e = new Error('circle:' + reason); e.reason = reason; if (until) e.until = until; return e; }
function mapCircleError(err) {
  const m = String((err && (err.message || err.details)) || '');
  const hit = m.match(/circle:([a-z_]+)(?::(.+))?/);
  if (hit) return circleError(hit[1], hit[2]);
  if ((err && err.code === 'PGRST202') || /could not find the function|does not exist/i.test(m)) return circleError('not_ready');
  return circleError('network');
}
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(.{4})(.{4})(.{4})$/, '$1-$2-$3');
/* Demo mode copies of the database functions (see supabase-setup.sql). */
function demoMember(code, device) {
  const m = mem.circle_members.find(x => x.code === normCode(code));
  if (!m) throw circleError('bad_code');
  if (m.disabled) throw circleError('disabled');
  if (Date.parse(m.expires_at) <= Date.now()) throw circleError('expired', m.expires_at);
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(device || '')) throw circleError('bad_device');
  const mine = mem.circle_devices.filter(d => d.member_id === m.id);
  if (!mine.some(d => d.device === device)) {
    if (mine.length >= (m.max_devices || 2)) throw circleError('device_limit', String(m.max_devices || 2));
    mem.circle_devices.push({ id: 'local' + idn++, member_id: m.id, device, hidden: false, createdAt: Date.now() }); emit('circle_devices');
  }
  return m;
}
const iso = v => new Date(toMs(v)).toISOString();
const uname = id => { const m = mem.circle_members.find(x => x.id === id); return m ? m.username : 'member'; };
const demoCircle = {
  circle_load({ p_code, p_device }) {
    const m = demoMember(p_code, p_device);
    const visPosts = mem.circle_posts.filter(p => !p.hidden && (p.approved || p.member_id === m.id));
    const okPost = new Set(mem.circle_posts.filter(p => p.approved && !p.hidden).map(p => p.id));
    const groups = {};
    for (const r of mem.circle_reactions) {
      const k = r.target_type + '|' + r.target_id + '|' + r.emoji;
      (groups[k] = groups[k] || { t: r.target_type, id: r.target_id, e: r.emoji, n: 0, mine: false });
      groups[k].n++; if (r.reactor === m.id) groups[k].mine = true;
    }
    return {
      member: { name: m.name, username: m.username, expires_at: m.expires_at, avatar: m.avatar || '' },
      people: Object.fromEntries(mem.circle_members.filter(u => u.avatar && (visPosts.some(p => p.member_id === u.id) || mem.circle_comments.some(c => c.member_id === u.id && !c.hidden && okPost.has(c.post_id)))).map(u => [u.username, u.avatar])),
      items: mem.circle_items.filter(i => !i.hidden).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || toMs(b.createdAt) - toMs(a.createdAt))
        .map(i => ({ id: i.id, created_at: iso(i.createdAt), kind: i.kind, title: i.title, body: i.body || '', category: i.category || '', image: i.image || '', canva_link: i.canva_link || '', drive_link: i.drive_link || '', video_link: i.video_link || '', pinned: !!i.pinned })),
      posts: visPosts.sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt)).map(p => ({ id: p.id, created_at: iso(p.createdAt), author: p.is_admin ? 'Printella' : uname(p.member_id), is_admin: !!p.is_admin, category: p.category || '', body: p.body, approved: !!p.approved, mine: p.member_id === m.id })),
      comments: mem.circle_comments.filter(c => !c.hidden && okPost.has(c.post_id)).sort((a, b) => toMs(a.createdAt) - toMs(b.createdAt)).map(c => ({ id: c.id, created_at: iso(c.createdAt), post_id: c.post_id, author: c.is_admin ? 'Printella' : uname(c.member_id), is_admin: !!c.is_admin, body: c.body, mine: c.member_id === m.id })),
      reactions: Object.values(groups)
    };
  },
  circle_post({ p_code, p_device, p_category, p_body }) {
    const m = demoMember(p_code, p_device), b = String(p_body || '').trim();
    if (!b || b.length > 2000) throw circleError('bad_text');
    if (mem.circle_posts.filter(p => p.member_id === m.id && !p.approved && !p.hidden).length >= 5) throw circleError('too_many_waiting');
    const id = 'local' + idn++;
    mem.circle_posts.push({ id, member_id: m.id, is_admin: false, category: String(p_category || '').slice(0, 40), body: b, approved: false, hidden: false, createdAt: Date.now() });
    emit('circle_posts'); return id;
  },
  circle_comment({ p_code, p_device, p_post, p_body }) {
    const m = demoMember(p_code, p_device), b = String(p_body || '').trim();
    if (!b || b.length > 1000) throw circleError('bad_text');
    if (!mem.circle_posts.some(p => p.id === p_post && p.approved && !p.hidden)) throw circleError('not_found');
    const id = 'local' + idn++;
    mem.circle_comments.push({ id, post_id: p_post, member_id: m.id, is_admin: false, body: b, hidden: false, createdAt: Date.now() });
    emit('circle_comments'); return id;
  },
  circle_react({ p_code, p_device, p_type, p_id, p_emoji }) {
    const m = demoMember(p_code, p_device);
    if (!REACTIONS.some(r => r[0] === p_emoji)) throw circleError('not_found');
    const i = mem.circle_reactions.findIndex(r => r.target_type === p_type && r.target_id === p_id && r.reactor === m.id && r.emoji === p_emoji);
    if (i >= 0) { mem.circle_reactions.splice(i, 1); emit('circle_reactions'); return false; }
    mem.circle_reactions.push({ id: 'local' + idn++, target_type: p_type, target_id: p_id, reactor: m.id, member_id: m.id, emoji: p_emoji, createdAt: Date.now() });
    emit('circle_reactions'); return true;
  },
  circle_set_avatar({ p_code, p_device, p_avatar }) {
    const m = demoMember(p_code, p_device), a = String(p_avatar || '').trim();
    if (!(a === '' || /^preset:[a-z]{2,20}$/.test(a) || (a.length <= 60000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(a)))) throw circleError('bad_picture');
    m.avatar = a; emit('circle_members'); return true;
  },
  circle_delete_mine({ p_code, p_device, p_type, p_id }) {
    const m = demoMember(p_code, p_device), t = p_type === 'post' ? 'circle_posts' : p_type === 'comment' ? 'circle_comments' : '';
    if (!t) throw circleError('not_found');
    const before = mem[t].length;
    mem[t] = mem[t].filter(x => !(x.id === p_id && x.member_id === m.id));
    if (t === 'circle_posts') mem.circle_comments = mem.circle_comments.filter(c => mem.circle_posts.some(p => p.id === c.post_id));
    emit(t); return mem[t].length < before;
  }
};
async function circleCall(fn, args) {
  if (mode === 'live') {
    let res;
    try { res = await sb.rpc(fn, args); } catch (e) { throw circleError('network'); }
    if (res.error) throw mapCircleError(res.error);
    return res.data;
  }
  await new Promise(r => setTimeout(r, 150));
  return clone(demoCircle[fn](args) ?? null);
}
const who = code => ({ p_code: normCode(code), p_device: deviceId() });
const circle = {
  load: code => circleCall('circle_load', who(code)),
  post: (code, category, body) => circleCall('circle_post', { ...who(code), p_category: category, p_body: body }),
  comment: (code, postId, body) => circleCall('circle_comment', { ...who(code), p_post: postId, p_body: body }),
  react: (code, type, id, emoji) => circleCall('circle_react', { ...who(code), p_type: type, p_id: id, p_emoji: emoji }),
  setAvatar: (code, avatar) => circleCall('circle_set_avatar', { ...who(code), p_avatar: avatar }),
  deleteMine: (code, type, id) => circleCall('circle_delete_mine', { ...who(code), p_type: type, p_id: id })
};

/* A new personal member code like K7QD-2MXP-9HTA (no 0/O/1/I/L, so it's easy to type). */
function newMemberCode() {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = new Uint32Array(12);
  crypto.getRandomValues(b);
  const s = [...b].map(n => A[n % A.length]).join('');
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8);
}
/* Google Drive (or YouTube) link -> a link that plays inside the page. '' if it can't. */
function videoEmbed(u) {
  u = String(u || '').trim(); if (!/^https:\/\//i.test(u)) return '';
  let m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{10,})/i);
  if (m) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
  m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/i);
  if (m) return 'https://www.youtube-nocookie.com/embed/' + m[1];
  return '';
}
/* Plain text -> safe HTML with clickable https links and line breaks. */
function richText(t) {
  return esc(t).replace(/https?:\/\/[^\s<]+[^\s<.,!?)\]]/g, u => `<a href="${u}" target="_blank" rel="noopener nofollow">${u}</a>`).replace(/\n/g, '<br>');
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
  ADMIN_EMAIL, DEFAULT_SETTINGS, DEFAULT_CONTENT, DEFAULT_FAQS, DEFAULT_CIRCLE, REACTIONS, AVATARS, avatarSrc,
  isConfigured, getMode, connect, watch, add, update, remove,
  watchSettings, saveSettings, upload, onUser, login, logout, resetPassword, setPassword,
  esc, safeUrl, safeImg,
  circle, newMemberCode, normCode, videoEmbed, richText
};
})();
