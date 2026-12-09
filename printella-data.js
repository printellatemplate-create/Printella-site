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
  tplLead: 'Free templates download right away. For paid templates, add them to your cart and pay with GCash, Maya, MariBank or Wise.',
  buyTitle: 'How to buy a paid template',
  buyLead: "Tap Buy now on any paid template. You'll follow these same 4 steps.",
  steps: [
    { t: 'Choose how to pay', d: 'Pick GCash, Maya, MariBank, or Wise if you are outside the Philippines.' },
    { t: 'Scan or send', d: 'Scan the QR code in your app, or send the exact amount to the account number shown.' },
    { t: 'Screenshot your receipt', d: 'Save a screenshot of your receipt.' },
    { t: 'Send your order', d: "Type your name and email, add your receipt, then tap Send my order. We'll email your templates once we confirm your payment." }
  ],
  findsTitle: 'Printella Finds',
  findsLead: "Printing and crafting supplies we love and recommend. Tap a find to check it out in the online shop where it's sold.",
  findsDisc: "Printella doesn't sell these items. These are affiliate links: when you buy through them, Printella may earn a small commission at no extra cost to you. Your order, payment, shipping and returns are all handled by the shop.",
  faqTitle: 'Questions',
  sugTitle: 'Suggestion box',
  sugLead: 'What free template should we make next? Tell us and we might make it for you!',
  footTagline: 'Print · Cut · Create'
};

/* Designs for the moving banner: [name, background, text color]. "var(--accent)" follows the visitor's chosen color. */
const BANNER_DESIGNS = {
  stripes: ['Pastel stripes', 'repeating-linear-gradient(-45deg,rgba(255,255,255,.22) 0 10px,transparent 10px 20px),var(--accent)', 'var(--on-accent)'],
  solid: ['Simple color', 'var(--accent)', 'var(--on-accent)'],
  rainbow: ['Pastel rainbow', 'linear-gradient(90deg,#ffd1dc,#ffe3b8,#fff3b0,#d4f5d4,#cfe8ff,#e3d6ff,#ffd1dc)', '#4a2a3a'],
  dots: ['Polka dots', 'radial-gradient(circle,rgba(255,255,255,.55) 3px,transparent 3.5px) 0 0/22px 22px,var(--accent)', 'var(--on-accent)'],
  gingham: ['Gingham', 'linear-gradient(90deg,rgba(255,255,255,.35) 50%,transparent 50%) 0 0/22px 22px,linear-gradient(rgba(255,255,255,.35) 50%,transparent 50%) 0 0/22px 22px,var(--accent)', 'var(--on-accent)'],
  candy: ['Pink candy', 'repeating-linear-gradient(-45deg,#ffd6e5 0 12px,#fff0f6 12px 24px)', '#6a1f45'],
  sakura: ['Sakura hearts', 'radial-gradient(circle,#ffc2d6 2.5px,transparent 3px) 0 0/16px 16px,#ffe4ee', '#6a1f45'],
  mint: ['Mint fresh', 'repeating-linear-gradient(90deg,#c8f1e0 0 18px,#dcf7ec 18px 36px)', '#1d4a3a'],
  sunny: ['Sunny lemon', 'radial-gradient(circle,#fff 2px,transparent 2.5px) 0 0/18px 18px,linear-gradient(90deg,#fff1a6,#ffd9a0)', '#5a3d10'],
  lavender: ['Lavender dream', 'linear-gradient(90deg,#e6dcff,#d6e6ff,#e6dcff)', '#2e2357'],
  kraft: ['Kraft paper', 'repeating-linear-gradient(0deg,rgba(0,0,0,.03) 0 2px,transparent 2px 5px),#ead7b7', '#4a3420'],
  night: ['Starry night', 'radial-gradient(circle,#fff 1px,transparent 1.5px) 0 0/26px 26px,radial-gradient(circle,#ffe9a0 1.4px,transparent 2px) 13px 9px/38px 38px,linear-gradient(90deg,#2b2350,#3d2f6b,#2b2350)', '#fff8e6'],
  christmas: ['Christmas', 'repeating-linear-gradient(-45deg,#f9c9cd 0 12px,#fff6f6 12px 24px)', '#7a1520'],
  holly: ['Holly green', 'radial-gradient(circle,#e8505b 2.5px,transparent 3px) 0 0/24px 24px,#2f7d5b', '#fffaf0']
};
/* ---------- Christmas themes (admin > 🎄 Christmas themes) ----------
   Each theme is a full set: website colors, buttons, the big Christmas banner on Home,
   the moving banner, the string of lights under the menu, little heading icons and falling snow.
   c = website colors, btn = button background, hero = Christmas banner background,
   tick = moving banner [background, text], lights = bulb colors, balls = hanging ornament colors,
   mark = small icon beside headings, deco = drawings on the banner card, fall = falling pack. */
const MARKS = {
  holly: `<path d="M16 17C12 9 5 9 3 12c3 0 4 3 3 5 3-1 6 1 6 4 2-2 4-3 4-4z" fill="#2f7d5b"/><path d="M16 17c4-8 11-8 13-5-3 0-4 3-3 5-3-1-6 1-6 4-2-2-4-3-4-4z" fill="#3f9670"/><circle cx="13" cy="19" r="3.2" fill="#d6334a"/><circle cx="19" cy="19" r="3.2" fill="#d6334a"/><circle cx="16" cy="15" r="3.2" fill="#e8475a"/>`,
  cane: `<path d="M12 29V11a6 6 0 0 1 12 0v2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M12 29V11a6 6 0 0 1 12 0v2" fill="none" stroke="#d6334a" stroke-width="6" stroke-dasharray="3.2 3.2"/>`,
  snow: `<g fill="none" stroke="#5aa6dc" stroke-width="2.6" stroke-linecap="round"><path d="M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13"/><path d="M12.5 5.5L16 8.5l3.5-3M12.5 26.5L16 23.5l3.5 3"/></g>`,
  star: `<polygon points="16,2 19.8,11.6 30,12.2 22.1,18.7 24.7,28.6 16,23 7.3,28.6 9.9,18.7 2,12.2 12.2,11.6" fill="#e9bd4c"/><circle cx="13" cy="15" r="1.6" fill="#fff"/>`,
  bauble: `<rect x="13" y="3" width="6" height="5" rx="1.5" fill="#d9b45a"/><circle cx="16" cy="18" r="11" fill="#f7a1c0"/><path d="M6 16q10 5 20 0" fill="none" stroke="#fff" stroke-width="2"/><ellipse cx="12" cy="14" rx="2.5" ry="3.5" fill="#fff" opacity=".7"/>`,
  ginger: `<circle cx="16" cy="8" r="6" fill="#c98a55"/><path d="M10 14h12l6 5-2 3-5-3 3 10h-5l-3-6-3 6H8l3-10-5 3-2-3z" fill="#c98a55"/><path d="M12 22q4 2 8 0" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="14" cy="7" r="1" fill="#3d2414"/><circle cx="18" cy="7" r="1" fill="#3d2414"/><circle cx="16" cy="17" r="1.3" fill="#d6334a"/>`,
  parol: `<path d="M13 22l-2 9M19 22l2 9M16 23v8" fill="none" stroke="#d6334a" stroke-width="1.6"/><polygon points="16,2 19.2,10.2 28,10.6 21.2,16.2 23.4,24.6 16,19.9 8.6,24.6 10.8,16.2 4,10.6 12.8,10.2" fill="#ffc93c"/><circle cx="16" cy="14" r="3.4" fill="#d6334a"/>`,
  moon: `<path d="M20 4a12 12 0 1 0 8 18A10 10 0 0 1 20 4z" fill="#f2cf6b"/><circle cx="8" cy="7" r="1.5" fill="#f2cf6b"/>`,
  tree: `<rect x="14" y="24" width="4" height="5" rx="1" fill="#8a5530"/><path d="M16 3l9 10h-4l7 11H4l7-11H7z" fill="#2f7d5b"/><circle cx="12" cy="19" r="1.6" fill="#d6334a"/><circle cx="20" cy="20" r="1.6" fill="#ffd34d"/><circle cx="16" cy="13" r="1.5" fill="#fff"/>`,
  hat: `<path d="M5 22C6 11 13 5 22 7l4 9z" fill="#cf3f35"/><rect x="3" y="20" width="24" height="7" rx="3.5" fill="#fff" stroke="#e8d9d6"/><circle cx="26.5" cy="16" r="3.5" fill="#fff" stroke="#e8d9d6"/>`
};
const markUrl = k => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'>${(MARKS[k] || MARKS.star).replace(/"/g, "'")}</svg>`)}")`;
const XMAS_THEMES = {
  classic: {
    name: 'Classic Christmas', desc: 'Red and green on warm cream, like a cozy Noche Buena.',
    c: { bg: '#fbf6ee', paper: '#ffffff', ink: '#3b1414', muted: '#6b4040', accent: '#c8303f', onAccent: '#ffffff', soft: '#f6e3df', line: '#ecc9c4', stroke: '#8a2a33', deep: '#8e1f2a', check: 'rgba(47,125,91,.07)', glow: 'rgba(120,30,40,.18)', accentL: '#e45a67', tape: 'rgba(47,125,91,.75)' },
    btn: 'linear-gradient(180deg,#e45a67,#c8303f)', btnInk: '#ffffff', btnDeep: '#8e1f2a',
    hero: 'radial-gradient(circle,rgba(255,255,255,.22) 2px,transparent 2.5px) 0 0/26px 26px,linear-gradient(135deg,#2f7d5b,#1f5e43)',
    tick: ['radial-gradient(circle,#e8505b 2.5px,transparent 3px) 0 0/24px 24px,#2f7d5b', '#fffaf0'],
    lights: ['#e23b4e', '#ffd34d', '#3fae72', '#ffffff'], balls: ['#c8303f', '#e0b54a', '#ffffff'],
    mark: 'holly', deco: ['f-tree', 'f-gift', 'f-cane'], fall: 'christmas'
  },
  candycane: {
    name: 'Candy Cane', desc: 'Sweet red and white stripes. Buttons look like candy canes.',
    c: { bg: '#fff7f7', paper: '#ffffff', ink: '#4a0f18', muted: '#7a3a44', accent: '#d6334a', onAccent: '#ffffff', soft: '#ffe1e5', line: '#f8c3ca', stroke: '#b3263a', deep: '#a81d30', check: 'rgba(214,51,74,.07)', glow: 'rgba(168,29,48,.18)', accentL: '#ef5d70', tape: 'rgba(214,51,74,.7)' },
    btn: 'repeating-linear-gradient(-45deg,#d6334a 0 10px,#e4566a 10px 20px)', btnInk: '#ffffff', btnDeep: '#8f1727',
    hero: 'repeating-linear-gradient(-45deg,#d6334a 0 22px,#fff5f6 22px 44px)',
    tick: ['repeating-linear-gradient(-45deg,#ffd9de 0 12px,#fff6f7 12px 24px)', '#7a1520'],
    lights: ['#d6334a', '#ffffff', '#ff9aa8', '#ffffff'], balls: ['#d6334a', '#ffffff', '#ff9aa8'],
    mark: 'cane', deco: ['f-cane', 'f-gift', 'f-candy'], fall: 'christmas'
  },
  winter: {
    name: 'Winter Wonderland', desc: 'Icy blue and snowy white with soft falling snow.',
    c: { bg: '#f1f7fc', paper: '#ffffff', ink: '#13314a', muted: '#3f5e78', accent: '#9fd0f2', onAccent: '#0f2a40', soft: '#dcedfa', line: '#bfdcf2', stroke: '#3f79a6', deep: '#4f8dbd', check: 'rgba(90,166,220,.08)', glow: 'rgba(40,90,130,.16)', accentL: '#c9e6fa', tape: 'rgba(159,208,242,.85)' },
    btn: 'linear-gradient(180deg,#d6eefc,#9fd0f2)', btnInk: '#0f2a40', btnDeep: '#5f9cc6',
    hero: 'radial-gradient(circle,#fff 2.5px,transparent 3px) 0 0/30px 30px,radial-gradient(circle,rgba(255,255,255,.85) 1.5px,transparent 2px) 15px 15px/30px 30px,linear-gradient(180deg,#9fcdef,#dff0fc)',
    tick: ['linear-gradient(90deg,#cfe8fa,#eaf6fe,#cfe8fa)', '#13314a'],
    lights: ['#ffffff', '#9fd0f2', '#d0d8e2', '#c9b8f0'], balls: ['#ffffff', '#9fd0f2', '#c0cad6'],
    mark: 'snow', deco: ['f-snow', 'f-tree', 'f-snow'], fall: 'snow'
  },
  gold: {
    name: 'Gold & Ivory', desc: 'Elegant gold and soft ivory. Fancy, classy and calm.',
    c: { bg: '#fbf7ee', paper: '#fffdf8', ink: '#3a2c12', muted: '#6b5a3a', accent: '#d9b45a', onAccent: '#3a2c12', soft: '#f4ead2', line: '#e9d8ad', stroke: '#9a7a2e', deep: '#a8852f', check: 'rgba(217,180,90,.09)', glow: 'rgba(110,85,30,.16)', accentL: '#f0d58c', tape: 'rgba(217,180,90,.75)' },
    btn: 'linear-gradient(180deg,#f3dc98,#d4a943)', btnInk: '#3a2c12', btnDeep: '#9a7a2e',
    hero: 'radial-gradient(circle,#f0d58c 1.5px,transparent 2px) 0 0/22px 22px,linear-gradient(135deg,#3a2c12,#614a1f)',
    tick: ['linear-gradient(90deg,#3a2c12,#5a4520,#3a2c12)', '#f7e3a6'],
    lights: ['#ffd77a', '#fff3cf', '#e9bd4c', '#fffaf0'], balls: ['#d9b45a', '#fff3cf', '#b8913a'],
    mark: 'star', deco: ['s-star', 'f-gift', 's-sparkle'], fall: 'christmas'
  },
  pink: {
    name: 'Pink Christmas', desc: 'Pastel pink and mint. The cutest, most Printella Christmas.',
    c: { bg: '#fff3f7', paper: '#ffffff', ink: '#4a1830', muted: '#7a4a60', accent: '#f7a1c0', onAccent: '#4a1830', soft: '#ffdce8', line: '#f6bfd2', stroke: '#b05a7d', deep: '#cc7e9b', check: 'rgba(247,161,192,.1)', glow: 'rgba(204,126,155,.22)', accentL: '#ffc1d6', tape: 'rgba(159,220,196,.85)' },
    btn: 'linear-gradient(180deg,#ffc8db,#f7a1c0)', btnInk: '#4a1830', btnDeep: '#cc7e9b',
    hero: 'radial-gradient(circle,rgba(255,255,255,.75) 3px,transparent 3.5px) 0 0/28px 28px,linear-gradient(135deg,#ffc9dc,#c9f0df)',
    tick: ['repeating-linear-gradient(90deg,#ffd6e5 0 18px,#d9f5e8 18px 36px)', '#4a1830'],
    lights: ['#f7a1c0', '#9fdcc4', '#ffffff', '#d6c4f5'], balls: ['#f7a1c0', '#9fdcc4', '#ffffff'],
    mark: 'bauble', deco: ['f-gift', 'f-tree', 's-heart'], fall: 'christmas'
  },
  gingerbread: {
    name: 'Gingerbread House', desc: 'Warm cookie brown with white icing, like fresh baking.',
    c: { bg: '#fbf3ea', paper: '#fffaf4', ink: '#3d2414', muted: '#6e4c36', accent: '#e7b88b', onAccent: '#3d2414', soft: '#f5e2cf', line: '#ecd0b4', stroke: '#8a5530', deep: '#a66a3b', check: 'rgba(201,138,85,.08)', glow: 'rgba(110,60,25,.16)', accentL: '#f0cba5', tape: 'rgba(214,51,74,.6)' },
    btn: 'linear-gradient(180deg,#f2d0ad,#e2ad7b)', btnInk: '#3d2414', btnDeep: '#a66a3b',
    hero: 'radial-gradient(circle at 50% 0,#fffaf4 11px,transparent 11.5px) 0 0/28px 22px repeat-x,radial-gradient(circle,rgba(255,255,255,.45) 2px,transparent 2.5px) 0 0/24px 24px,linear-gradient(180deg,#b0733f,#8a5530)',
    tick: ['radial-gradient(circle,#fff 2px,transparent 2.5px) 0 0/18px 18px,#9a6036', '#fffaf0'],
    lights: ['#ffffff', '#d6334a', '#9fdcc4', '#ffd34d'], balls: ['#c98a55', '#ffffff', '#d6334a'],
    mark: 'ginger', deco: ['f-cookie', 'f-cane', 'f-cookie'], fall: 'christmas'
  },
  parol: {
    name: 'Paskong Pinoy', desc: 'Bright parol colors: yellow, red and blue. Maligayang Pasko!',
    c: { bg: '#fffaeb', paper: '#ffffff', ink: '#33220a', muted: '#6b5428', accent: '#ffd34d', onAccent: '#33220a', soft: '#fff0bf', line: '#f9df8f', stroke: '#b2832a', deep: '#c98d12', check: 'rgba(49,80,184,.06)', glow: 'rgba(120,90,20,.18)', accentL: '#ffe27a', tape: 'rgba(214,51,74,.7)' },
    btn: 'linear-gradient(180deg,#ffe58a,#ffc93c)', btnInk: '#33220a', btnDeep: '#c98d12',
    hero: 'radial-gradient(circle,#ffd34d 1.6px,transparent 2px) 0 0/34px 34px,radial-gradient(circle,rgba(255,255,255,.7) 1px,transparent 1.5px) 17px 11px/34px 34px,linear-gradient(135deg,#1f3a8a,#3150b8)',
    tick: ['linear-gradient(90deg,#ffd34d,#ffb347,#ffd34d)', '#33220a'],
    lights: ['#ffd34d', '#d6334a', '#3a6bd6', '#3fae72', '#ffffff'], balls: ['#ffd34d', '#d6334a', '#3a6bd6'],
    mark: 'parol', deco: ['f-parol', 's-star', 'f-parol'], fall: 'christmas'
  },
  silentnight: {
    name: 'Silent Night', desc: 'Dark navy sky with gold stars. Cozy and magical.', dark: true,
    c: { bg: '#141a33', paper: '#1e2647', ink: '#f7f3e6', muted: '#cfcce0', accent: '#f2cf6b', onAccent: '#2a2105', soft: '#2a3360', line: '#3d4880', stroke: '#f2cf6b', deep: '#d9b04a', check: 'rgba(255,255,255,.03)', glow: 'rgba(0,0,0,.45)', accentL: '#f7de92', tape: 'rgba(242,207,107,.75)' },
    btn: 'linear-gradient(180deg,#f7de92,#f2cf6b)', btnInk: '#2a2105', btnDeep: '#a8842a',
    hero: 'radial-gradient(circle,#fff 1px,transparent 1.5px) 0 0/26px 26px,radial-gradient(circle,#f2cf6b 1.5px,transparent 2px) 13px 9px/40px 40px,linear-gradient(180deg,#0e1430,#2a3576)',
    tick: ['radial-gradient(circle,#fff 1px,transparent 1.5px) 0 0/26px 26px,linear-gradient(90deg,#1b2250,#2a3576,#1b2250)', '#fff6dc'],
    lights: ['#f2cf6b', '#fff3cf', '#f2cf6b', '#ffffff'], balls: ['#f2cf6b', '#c9d2ff', '#ffffff'],
    mark: 'moon', deco: ['f-moon', 's-star', 'f-tree'], fall: 'snow'
  },
  evergreen: {
    name: 'Evergreen Plaid', desc: 'Pine green with red buffalo plaid, like a cabin in the woods.',
    c: { bg: '#f3f7f2', paper: '#ffffff', ink: '#143222', muted: '#3f5c4b', accent: '#2f7d5b', onAccent: '#ffffff', soft: '#dcebe1', line: '#bcd8c6', stroke: '#2f6b4e', deep: '#1f5a40', check: 'rgba(184,50,63,.06)', glow: 'rgba(20,60,40,.16)', accentL: '#3f9670', tape: 'rgba(184,50,63,.7)' },
    btn: 'linear-gradient(180deg,#3f9670,#2f7d5b)', btnInk: '#ffffff', btnDeep: '#1a4a35',
    hero: 'linear-gradient(90deg,rgba(20,20,20,.38) 50%,transparent 50%) 0 0/44px 44px,linear-gradient(rgba(20,20,20,.38) 50%,transparent 50%) 0 0/44px 44px,#b8323f',
    tick: ['linear-gradient(90deg,rgba(0,0,0,.3) 50%,transparent 50%) 0 0/22px 22px,linear-gradient(rgba(0,0,0,.3) 50%,transparent 50%) 0 0/22px 22px,#b8323f', '#ffffff'],
    lights: ['#e23b4e', '#ffffff', '#ffd34d', '#e23b4e'], balls: ['#b8323f', '#2f7d5b', '#ffffff'],
    mark: 'tree', deco: ['f-tree', 'f-tree', 'f-gift'], fall: 'snow'
  },
  santa: {
    name: "Santa's Workshop", desc: 'Santa red with fluffy white trim, toys and cookies.',
    c: { bg: '#fff8f3', paper: '#ffffff', ink: '#40140f', muted: '#74413a', accent: '#cf3f35', onAccent: '#ffffff', soft: '#fde3dc', line: '#f6c7bd', stroke: '#a3302a', deep: '#962a23', check: 'rgba(207,63,53,.06)', glow: 'rgba(130,40,30,.18)', accentL: '#e2574c', tape: 'rgba(47,125,91,.7)' },
    btn: 'linear-gradient(180deg,#e2574c,#c73a30)', btnInk: '#ffffff', btnDeep: '#8a231d',
    hero: 'radial-gradient(circle at 50% 100%,#fff 13px,transparent 13.5px) 0 100%/30px 22px repeat-x,radial-gradient(circle,rgba(255,255,255,.25) 2px,transparent 2.5px) 0 0/24px 24px,linear-gradient(180deg,#d8443a,#b8322a)',
    tick: ['radial-gradient(circle,rgba(255,255,255,.3) 2px,transparent 2.5px) 0 0/20px 20px,#c73a30', '#ffffff'],
    lights: ['#e23b4e', '#ffffff', '#3fae72', '#ffd34d'], balls: ['#cf3f35', '#ffffff', '#3fae72'],
    mark: 'hat', deco: ['f-santa', 'f-gift', 'f-cookie'], fall: 'christmas'
  }
};
/* CSS for one theme: every color the website uses, plus the theme's own button, banner and icon. */
function themeCss(id, sel) {
  const t = XMAS_THEMES[id]; if (!t) return '';
  const c = t.c;
  const S = sel || `html[data-theme=${id}]`;
  /* Theme pieces always apply; the colors step aside when a visitor picks their own color (data-tc="own"). */
  return `${S}{--t-btn:${t.btn};--t-btn-ink:${t.btnInk};--t-btn-deep:${t.btnDeep};--t-hero:${t.hero};--t-mark:${markUrl(t.mark)}}${S}:not([data-tc=own]):not(.night){--bg:${c.bg};--paper:${c.paper};--ink:${c.ink};--muted:${c.muted};--accent:${c.accent};--on-accent:${c.onAccent};--soft:${c.soft};--line:${c.line};--stroke:${c.stroke};--deep:${c.deep};--check:${c.check};--glow:${c.glow};--accent-l:${c.accentL};--tape:${c.tape};color-scheme:${t.dark ? 'dark' : 'light'}}`;
}
/* Is the Christmas theme on right now? (Turns itself off after the "until" date, by the visitor's own calendar.) */
function themeActive(th, now) {
  th = th || {};
  if (!th.on || !XMAS_THEMES[th.id]) return '';
  if (th.until) { const d = now || new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (today > th.until) return ''; }
  return th.id;
}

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
  banner: { show: true, label: 'Coming soon', items: ['New templates are on the way, abangan!', 'Follow our Facebook page so you never miss a new template'], style: 'scroll', speed: 'normal', link: '', design: 'stripes' },
  categories: [
    { id: 'planner', name: 'Planners', draw: 'planner' },
    { id: 'card', name: 'Invitations & cards', draw: 'card' },
    { id: 'social', name: 'Social media', draw: 'social' },
    { id: 'list', name: 'Checklists', draw: 'list' },
    { id: 'kit', name: 'Business kits', draw: 'kit' }
  ],
  greeting: {
    show: true,
    morning: '☀️ Good morning!', afternoon: '🌤️ Good afternoon!', evening: '🌙 Good evening!', night: '🌙 Hello, night owl!',
    auto: false, hiMorning: '☀️ Good morning!', hiAfternoon: '🌤️ Good afternoon!', hiEvening: '🌙 Good evening!', hiNight: '🦉 Hi, night owl!',
    extra: '',
    holidays: [
      { text: '🎄 Maligayang Pasko!', from: '12-01', to: '12-25' },
      { text: '🎉 Happy New Year!', from: '12-26', to: '01-07' },
      { text: "💕 Happy Valentine's!", from: '02-07', to: '02-15' },
      { text: '🌸 Happy spring!', from: '03-20', to: '03-31' },
      { text: '🍉 Happy summer!', from: '04-01', to: '05-04' },
      { text: "🌷 Happy Mother's Day!", from: '05-05', to: '05-14' },
      { text: '🎒 Happy back to school!', from: '06-01', to: '06-20' },
      { text: '🍂 Ber months na!', from: '09-01', to: '10-19' },
      { text: '🎃 Happy Halloween!', from: '10-20', to: '11-02' },
      { text: '🍂 Ber months na!', from: '11-03', to: '11-30' }
    ]
  },
  theme: { on: false, id: 'classic', until: '', tickMatch: true, snow: true, hero: { show: true, tag: 'Merry Christmas', title: 'Merry Christmas from Printella!', text: 'Cute Christmas templates for your gifts, parties and small business. Print, cut and celebrate with us!', btnText: 'See Christmas templates', btnLink: '#templates' } },
  countdown: { show: true, title: 'Christmas templates drop in', date: '2026-12-20T20:00', link: '#templates' },
  freebie: { show: true, id: '', note: 'Our gift to you this week. Download it free!' },
  poll: { show: true, id: 'poll-1', question: 'What free template should we make next?', options: ['Weekly planner', 'Birthday invitation', 'Budget tracker', 'Recipe cards'] },
  shop: { status: 'open', statusText: '', popular: true, todShow: true, stepsShow: true, joinShow: true, joinText: 'Get an email when we add new templates, products, freebies and sales.', reviewsShow: true, orderShow: true },
  promos: { show: true, items: [] },
  maintenance: { on: false, full: false, title: '', text: '' },
  planner: { show: false, mode: 'message', title: 'My Printella Planner', text: 'Want your own planner? Save your plans, projects and orders in one cute place. It\'s all free, and it\'s just for you.' },
  bundles: { show: true, items: [] },
  tips: {
    show: true,
    items: [
      { title: 'Print at 100% (actual size)', text: 'In the print window, pick "Actual size" or "100%", not "Fit to page". This keeps cards and planners the right size.' },
      { title: 'Pick the right paper', text: 'Use 80 gsm paper for planners and checklists, 200 to 250 gsm cardstock for invitations and cards, and sticker paper for labels.' },
      { title: 'Use the best quality setting', text: 'Set your printer to "High" or "Best" quality and choose the paper type you loaded (matte, glossy or cardstock) for brighter colors.' },
      { title: 'Do a test print first', text: 'Print one page on plain paper first to check the size and colors before using your nice paper.' },
      { title: 'Cut neatly', text: 'Use a paper cutter or a ruler and craft knife for straight edges. Cut a little inside the line so no white edge shows.' },
      { title: 'Let the ink dry', text: 'Wait a few minutes before touching or stacking your prints, especially on glossy paper, so the ink doesn\'t smudge.' }
    ]
  },
  payMethods: [
    { name: 'GCash', acctName: 'Your GCash Name', number: '09XX XXX XXXX', qr: '' },
    { name: 'Maya', acctName: 'Your Maya Name', number: '09XX XXX XXXX', qr: '' },
    { name: 'MariBank', acctName: 'Your MariBank Name', number: 'XXXX XXXX XXXX', qr: '' },
    { name: 'Wise', acctName: '', number: '', qr: '', currency: 'USD', off: true }
  ],
  usdRate: { rate: 58, auto: true, at: '' },
  perfectForShow: true,
  findCats: FIND_CATEGORIES.map(name => ({ name, icon: guessCatIcon(name), image: '' })),
  content: DEFAULT_CONTENT
};

/* In FAQ answers, [words in brackets] become a "message us on Messenger" link. */
const DEFAULT_FAQS = [
  ['What app do I need to edit the templates?', 'Mostly Canva. You can open and edit our templates with a free Canva account on your phone or computer. Some printables also come as PDF files you can print right away.'],
  ['Do I need Canva Pro?', 'Most templates work with a free Canva account. If a template needs Canva Pro, it says so in the template details.'],
  ['Can I use the templates for my business?', "Yes! Free templates are free to use for physical products only. You're not allowed to sell, resell, reshare or claim the templates as your own."],
  ['How do I pay for a paid template?', 'Add the templates you want to your cart. Choose GCash, Maya, MariBank or Wise, send the exact amount, then add your name, email and receipt screenshot and tap Send my order.'],
  ['When will I get my paid template?', 'We email your templates as soon as we confirm your payment. Check your Spam or Promotions folder too. Uploaded files can be downloaded for 7 days, so save them right away.'],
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
    { name: 'Matte sticker paper, A4', store: 'Shopee', price: '₱120', note: 'Planner stickers, labels, journaling', link: '#', kind: 'paper', category: 'Sticker paper' },
    { name: 'Mini paper cutter', store: 'Lazada', price: '₱350', note: 'Cards, tags, invitations', link: '#', kind: 'cutter', category: 'Cutting tools' },
    { name: 'Pastel washi tape set', store: 'Shopee', price: '₱99', note: 'Decorating printables, gift wrapping, scrapbooks', link: '#', kind: 'tape', category: 'Tapes & adhesives' },
    { name: 'Glossy photo paper', store: 'TikTok Shop', price: '₱180', note: 'Invitations, photo prints, greeting cards', link: '#', kind: 'paper', category: 'Photo paper' },
    { name: 'Bond paper, A4 (500 sheets)', store: 'Shopee', price: '₱250', note: 'Everyday printing of planners and checklists.', link: '#', kind: 'paper', category: 'Bond paper' }
  ],
  notes: [],
  faqs: DEFAULT_FAQS,
  photos: [],
  orders: [],
  reviews: [],
  subscribers: [],
  custom_requests: [],
  campaigns: [],
  planner_users: [],
  planner_requests: []
};
const TABLES = ['templates', 'finds', 'notes', 'faqs', 'photos', 'orders', 'reviews', 'subscribers', 'custom_requests', 'campaigns', 'planner_users', 'planner_requests'];
/* Columns each table accepts (anything else is dropped before saving). */
const COLS = {
  templates: ['name', 'fmt', 'kind', 'price', 'sale_price', 'price_usd', 'sale_usd', 'gallery', 'items', 'sell_items', 'link', 'video', 'image', 'featured', 'hidden'],
  finds: ['name', 'category', 'show_for', 'store', 'price', 'note', 'link', 'image', 'kind', 'hidden'],
  notes: ['name', 'message', 'hidden', 'style'],
  faqs: ['question', 'answer', 'sort', 'hidden'],
  photos: ['image', 'caption', 'hidden'],
  orders: ['name', 'item', 'status', 'note', 'hidden', 'email'],
  reviews: ['template_id', 'name', 'stars', 'message', 'hidden'],
  subscribers: ['contact', 'hidden', 'unsubscribed'],
  campaigns: ['subject', 'data', 'html', 'status', 'hidden'],
  planner_users: ['name', 'email', 'code', 'active', 'hidden'],
  planner_requests: ['username', 'hidden'],
  custom_requests: ['product', 'message', 'pieces', 'needed_by', 'contact', 'status', 'hidden']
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
    /* Try the database code a few times (and a second CDN) before giving up, so a short
       hiccup doesn't swap the real website for the sample one. */
    const urls = [SDK, SDK + '?r=2', 'https://esm.sh/@supabase/supabase-js@2', SDK + '?r=4'];
    for (let i = 0; i < urls.length; i++) {
      try {
        const { createClient } = await import(urls[i]);
        sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
        if (i) setNet(true);
        return (mode = 'live');
      } catch (e) {
        console.warn('Printella: Supabase did not load (try ' + (i + 1) + ')', e);
        setNet(false);
        if (i < urls.length - 1) await new Promise(r => setTimeout(r, 1500 * (i + 1)));
      }
    }
    return (mode = 'demo');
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

/* ---------- Staying steady while the website or database is being updated ----------
   - A failed read never empties the page: the last good list stays and we try again by ourselves.
   - A list that suddenly comes back empty is checked again before we believe it
     (during a database update the rules can be missing for a moment).
   - The website keeps a copy of what it last showed (this browser only), so a visit
     during an update still shows the templates, settings and Planner button.
   - onStatus(cb) tells the page when reading fails ('trouble') and when it works again ('ok'). */
const CACHE = 'printella-cache-';
function cacheGet(k) { if (!k) return null; try { const v = JSON.parse(localStorage.getItem(CACHE + k) || 'null'); return v && v.d !== undefined ? v.d : null; } catch (e) { return null; } }
function cacheSet(k, d) { if (!k) return; try { localStorage.setItem(CACHE + k, JSON.stringify({ at: Date.now(), d })); } catch (e) { /* storage full or blocked: skip */ } }
let netBad = false;
const statusWatchers = [];
function setNet(ok) { const bad = !ok; if (bad === netBad) return; netBad = bad; statusWatchers.forEach(cb => { try { cb(bad ? 'trouble' : 'ok'); } catch (e) { console.warn(e); } }); }
function onStatus(cb) { statusWatchers.push(cb); if (netBad) cb('trouble'); return () => { const i = statusWatchers.indexOf(cb); if (i >= 0) statusWatchers.splice(i, 1); }; }
const retryWait = n => Math.min(30000, 2000 * n);

/* Live list of a table. Returns an unsubscribe function. */
const refreshers = {};
function watch(table, cb, opts = {}) {
  if (mode === 'live') {
    let alive = true, timer = 0, last = null, lastSig = '', fails = 0, emptyChecks = 0;
    const ck = opts.publicOnly ? table : '';
    const again = ms => { clearTimeout(timer); timer = setTimeout(load, ms); };
    const load = async () => {
      let q = sb.from(table).select('*').limit(500);
      if (opts.publicOnly) q = q.eq('hidden', false);
      let data = null, error = null;
      try { ({ data, error } = await q); } catch (e) { error = e; }
      if (!alive) return;
      if (error) {
        console.warn('Printella: could not read ' + table + ', trying again soon', error);
        setNet(false);
        if (last === null) { last = cacheGet(ck) || []; cb(last.map(d => ({ ...d }))); }
        again(retryWait(++fails)); return;
      }
      fails = 0; setNet(true);
      const list = sortList(table, (data || []).map(fromRow));
      if (!list.length && last && last.length && emptyChecks < 2) { emptyChecks++; again(1500 * emptyChecks); return; }
      emptyChecks = 0;
      /* Nothing changed for visitors: don't redraw (keeps open items, swipes and scroll as they are). */
      const sig = JSON.stringify(list); if (sig === lastSig) return;
      lastSig = sig; last = list; cacheSet(ck, list); cb(list);
    };
    const soon = () => again(250);
    (refreshers[table] = refreshers[table] || []).push(soon);
    load();
    const ch = sb.channel('pt-' + table + '-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table }, soon).subscribe();
    return () => { alive = false; clearTimeout(timer); sb.removeChannel(ch); refreshers[table] = refreshers[table].filter(f => f !== soon); };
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
    usdRate: { ...DEFAULT_SETTINGS.usdRate, ...(s.usdRate || {}) },
    banner: { ...DEFAULT_SETTINGS.banner, ...(s.banner || {}) },
    categories: (Array.isArray(s.categories) && s.categories.length) ? s.categories : DEFAULT_SETTINGS.categories,
    greeting: { ...DEFAULT_SETTINGS.greeting, ...(s.greeting || {}), holidays: (s.greeting && Array.isArray(s.greeting.holidays)) ? s.greeting.holidays : DEFAULT_SETTINGS.greeting.holidays },
    theme: { ...DEFAULT_SETTINGS.theme, ...(s.theme || {}), hero: { ...DEFAULT_SETTINGS.theme.hero, ...((s.theme && s.theme.hero) || {}) } },
    countdown: { ...DEFAULT_SETTINGS.countdown, ...(s.countdown || {}) },
    freebie: { ...DEFAULT_SETTINGS.freebie, ...(s.freebie || {}) },
    poll: { ...DEFAULT_SETTINGS.poll, ...(s.poll || {}) },
    shop: { ...DEFAULT_SETTINGS.shop, ...(s.shop || {}) },
    promos: { ...DEFAULT_SETTINGS.promos, ...(s.promos || {}) },
    planner: { ...DEFAULT_SETTINGS.planner, ...(s.planner || {}) },
    maintenance: { ...DEFAULT_SETTINGS.maintenance, ...(s.maintenance || {}) },
    bundles: { ...DEFAULT_SETTINGS.bundles, ...(s.bundles || {}) },
    tips: { ...DEFAULT_SETTINGS.tips, ...(s.tips || {}), items: (s.tips && Array.isArray(s.tips.items)) ? s.tips.items : DEFAULT_SETTINGS.tips.items },
    findCats: Array.isArray(s.findCats) ? s.findCats.filter(c => c && String(c.name || '').trim()) : DEFAULT_SETTINGS.findCats,
    payMethods: (Array.isArray(s.payMethods) && s.payMethods.length) ? s.payMethods : DEFAULT_SETTINGS.payMethods,
    content: { ...DEFAULT_CONTENT, ...(s.content || {}), steps: (s.content && Array.isArray(s.content.steps) && s.content.steps.length) ? s.content.steps : DEFAULT_CONTENT.steps }
  };
}
let lastSettings = null;
/* This browser's copy of the last settings (live mode only), so the page can open with the owner's real
   banner, words and theme instead of the sample defaults while the database is read. */
function cachedSettings() { if (mode !== 'live' && !isConfigured()) return null; const c = cacheGet('settings'); return c ? mergeSettings(c) : null; }
/* This browser's copy of a public list (like templates), same use as cachedSettings(). */
function cachedList(table) { if (mode !== 'live' && !isConfigured()) return null; const c = cacheGet(table); return Array.isArray(c) ? c.map(d => ({ ...d })) : null; }
function watchSettings(cb) {
  if (mode === 'live') {
    let alive = true, timer = 0, fails = 0, lastSig = '';
    const load = async () => {
      let data = null, error = null;
      try { ({ data, error } = await sb.from('settings').select('data').eq('id', 'site').maybeSingle()); } catch (e) { error = e; }
      if (!alive) return;
      if (error || !(data && data.data)) {
        /* Keep showing the last good settings (or this browser's copy) instead of the defaults,
           so the Planner, theme and words don't vanish while the database is being updated. */
        if (lastSettings === null) { lastSettings = cacheGet('settings') || {}; cb(mergeSettings(lastSettings)); }
        if (error) { console.warn('Printella: could not read settings, trying again soon', error); setNet(false); clearTimeout(timer); timer = setTimeout(load, retryWait(++fails)); }
        return;
      }
      fails = 0; setNet(true);
      const sig = JSON.stringify(data.data); if (sig === lastSig) return; lastSig = sig;
      lastSettings = data.data; cacheSet('settings', lastSettings);
      cb(mergeSettings(lastSettings));
    };
    (refreshers.settings = refreshers.settings || []).push(load);
    load();
    const ch = sb.channel('pt-settings-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, load).subscribe();
    return () => { alive = false; clearTimeout(timer); sb.removeChannel(ch); };
  }
  memWatchers.settings.push(cb); cb(mergeSettings(mem.settings));
  return () => {};
}

/* Tells the page when a newer copy of the website has been published (GitHub Pages),
   so it can offer a Refresh button. It never reloads by itself. */
function watchNewVersion(cb, everyMs = 180000) {
  let first = null, told = false;
  const url = location.pathname + (location.pathname.endsWith('/') ? 'index.html' : '');
  const check = async () => {
    if (told || document.hidden || !/^https?:/.test(location.protocol)) return;
    try {
      const r = await fetch(url + '?vcheck=' + Date.now(), { method: 'HEAD', cache: 'no-store' });
      if (!r.ok) return;
      const tag = r.headers.get('etag') || r.headers.get('last-modified') || '';
      if (!tag) return;
      if (first === null) { first = tag; return; }
      if (tag !== first) { told = true; cb(); }
    } catch (e) { /* offline: try next time */ }
  };
  check(); setInterval(check, everyMs);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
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
/* Stays logged in after a refresh or when the device wakes up: a short network hiccup while the login is
   renewed is not treated as a log out. Only a real log out (or a login that can no longer be renewed) shows the login screen. */
function onUser(cb) {
  if (mode !== 'live') { cb(null); return () => {}; }
  let last, timer = 0, stopped = false;
  const send = u => { const id = u ? u.id : null; if (id === last) return; last = id; cb(u); };
  const check = async (tries = 0) => {
    clearTimeout(timer); if (stopped) return;
    let res; try { res = await sb.auth.getSession(); } catch (e) { res = { data: {}, error: e }; }
    const session = res && res.data && res.data.session;
    if (session) { send(session.user); return; }
    if (res && res.error && tries < 8 && last !== null) { timer = setTimeout(() => check(tries + 1), Math.min(10000, 1500 * (tries + 1))); return; }
    send(null);
  };
  check();
  const { data } = sb.auth.onAuthStateChange((event, session) => {
    if (session) send(session.user); else if (event === 'SIGNED_OUT') send(null);
  });
  const wake = () => { if (document.visibilityState === 'visible') { try { sb.auth.startAutoRefresh(); } catch (e) {} check(); } };
  document.addEventListener('visibilitychange', wake); addEventListener('online', wake);
  return () => { stopped = true; clearTimeout(timer); data.subscription.unsubscribe(); document.removeEventListener('visibilitychange', wake); removeEventListener('online', wake); };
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

/* Template poll: anyone can vote; totals come back as {choiceIndex: votes}. */
const memVotes = {};
async function vote(poll, choice) {
  if (mode === 'live') { const { error } = await sb.from('poll_votes').insert({ poll, choice }); if (error) throw error; return; }
  memVotes[poll] = memVotes[poll] || {}; memVotes[poll][choice] = (memVotes[poll][choice] || 0) + 1;
}
async function pollCounts(poll) {
  if (mode === 'live') {
    const { data, error } = await sb.rpc('poll_counts', { p: poll });
    if (error) throw error;
    const o = {}; (data || []).forEach(r => { o[r.choice] = Number(r.votes) || 0; }); return o;
  }
  return { ...(memVotes[poll] || {}) };
}
async function resetPoll(poll) {
  if (mode === 'live') { const { error } = await sb.from('poll_votes').delete().eq('poll', poll); if (error) throw error; return; }
  delete memVotes[poll];
}

/* Visitor counter: one anonymous row per visit (random browser id, where they came from, phone or computer). */
async function trackVisit(row) {
  if (mode !== 'live') return;
  const { error } = await sb.from('visits').insert(row);
  if (error) console.warn('Printella: visit not counted', error);
}
/* Planner: each small-business printer opens their own plans with a private code from the admin.
   The plans are only reachable through these functions with the right code. */
const memPlans = {};
const planErr = e => { const m = String((e && e.message) || e || ''); return new Error(/too_many/.test(m) ? 'too_many' : /bad_code/.test(m) ? 'bad_code' : m || 'failed'); };
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function demoPlanUser(code) {
  const k = normCode(code);
  if (k === 'PLANDEMO2026') return { id: 'demo', name: 'Demo shop' };
  return mem.planner_users.find(u => u.active !== false && normCode(u.code) === k) || null;
}
async function plannerOpen(code) {
  await connect(); /* wait for the database connection, so a saved code is not mistaken for a wrong one */
  if (mode === 'live') {
    const { data, error } = await sb.rpc('planner_open', { p_code: String(code || '') });
    if (error) throw planErr(error); if (data && data.error) throw planErr(data.error); return data;
  }
  const u = demoPlanUser(code); if (!u) throw new Error('bad_code');
  return { name: u.name, items: clone(memPlans[u.id] || []) };
}
async function plannerSave(code, item) {
  await connect(); /* wait for the database connection, so a saved code is not mistaken for a wrong one */
  if (mode === 'live') {
    const { data, error } = await sb.rpc('planner_save', { p_code: String(code || ''), p_item: item });
    if (error) throw planErr(error); if (data && data.error) throw planErr(data.error); return data.id;
  }
  const u = demoPlanUser(code); if (!u) throw new Error('bad_code');
  const list = memPlans[u.id] = memPlans[u.id] || [];
  const i = item.id ? list.findIndex(x => x.id === item.id) : -1;
  if (i >= 0) { list[i] = clone(item); return item.id; }
  const id = 'plan' + idn++; list.push({ ...clone(item), id }); return id;
}
async function plannerDelete(code, id) {
  await connect(); /* wait for the database connection, so a saved code is not mistaken for a wrong one */
  if (mode === 'live') {
    const { data, error } = await sb.rpc('planner_delete', { p_code: String(code || ''), p_id: id });
    if (error) throw planErr(error); if (data && data.error) throw planErr(data.error); return;
  }
  const u = demoPlanUser(code); if (!u) throw new Error('bad_code');
  memPlans[u.id] = (memPlans[u.id] || []).filter(x => x.id !== id);
}
/* Receipts saved by a planner user (history and weekly totals). The number is given by the server. */
const memReceipts = {};
async function plannerReceipts(code) {
  await connect(); /* wait for the database connection, so a saved code is not mistaken for a wrong one */
  if (mode === 'live') {
    const { data, error } = await sb.rpc('planner_receipts_list', { p_code: String(code || '') });
    if (error) throw planErr(error); if (data && data.error) throw planErr(data.error); return data.items || [];
  }
  const u = demoPlanUser(code); if (!u) throw new Error('bad_code');
  return clone((memReceipts[u.id] || []).slice().sort((a, b) => b.no - a.no));
}
async function plannerReceiptSave(code, item) {
  await connect(); /* wait for the database connection, so a saved code is not mistaken for a wrong one */
  if (mode === 'live') {
    const { data, error } = await sb.rpc('planner_receipt_save', { p_code: String(code || ''), p_item: item });
    if (error) throw planErr(error); if (data && data.error) throw planErr(data.error); return data;
  }
  const u = demoPlanUser(code); if (!u) throw new Error('bad_code');
  const list = memReceipts[u.id] = memReceipts[u.id] || [];
  const i = item.id ? list.findIndex(x => x.id === item.id) : -1;
  if (i >= 0) { list[i] = { ...clone(item), no: list[i].no }; return { id: item.id, no: list[i].no }; }
  const no = list.reduce((m, x) => Math.max(m, x.no), 0) + 1, id = 'rc' + idn++;
  list.push({ ...clone(item), id, no }); return { id, no };
}
async function plannerReceiptDelete(code, id) {
  await connect(); /* wait for the database connection, so a saved code is not mistaken for a wrong one */
  if (mode === 'live') {
    const { data, error } = await sb.rpc('planner_receipt_delete', { p_code: String(code || ''), p_id: id });
    if (error) throw planErr(error); if (data && data.error) throw planErr(data.error); return;
  }
  const u = demoPlanUser(code); if (!u) throw new Error('bad_code');
  memReceipts[u.id] = (memReceipts[u.id] || []).filter(x => x.id !== id);
}
/* A visitor picks a username, then messages the shop for their code. The request lasts 1 hour. */
async function plannerRequest(username) {
  await connect(); /* wait for the database connection, so a saved code is not mistaken for a wrong one */
  if (mode === 'live') {
    const { data, error } = await sb.rpc('planner_request', { p_username: String(username || '') });
    if (error) throw planErr(error); if (data && data.error) throw new Error(data.error); return data;
  }
  const u = String(username || '').trim().replace(/\s+/g, ' ');
  if ([...u].length < 2 || [...u].length > 30) throw new Error('bad_name');
  const hour = 36e5, now = Date.now();
  mem.planner_requests = mem.planner_requests.filter(r => now - toMs(r.createdAt) < hour);
  if (mem.planner_users.some(x => String(x.name).toLowerCase() === u.toLowerCase()) || mem.planner_requests.some(r => r.username.toLowerCase() === u.toLowerCase())) throw new Error('taken');
  mem.planner_requests.push({ id: 'req' + idn++, username: u, hidden: false, createdAt: now }); emit('planner_requests');
  return { ok: true, username: u, expires_at: new Date(now + hour).toISOString() };
}
/* Instant mode: the code is made right away and shown on the website (only while admin picked instant). */
async function plannerClaim(username) {
  await connect(); /* wait for the database connection, so a saved code is not mistaken for a wrong one */
  if (mode === 'live') {
    const { data, error } = await sb.rpc('planner_claim', { p_username: String(username || '') });
    if (error) throw planErr(error); if (data && data.error) throw new Error(data.error); return data;
  }
  const u = String(username || '').trim().replace(/\s+/g, ' ');
  if (((mem.settings.planner || {}).mode || 'message') !== 'instant') throw new Error('not_instant');
  if ([...u].length < 2 || [...u].length > 30) throw new Error('bad_name');
  if (mem.planner_users.some(x => String(x.name).toLowerCase() === u.toLowerCase())) throw new Error('taken');
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint32Array(8); crypto.getRandomValues(r);
  const k = [...r].map(n => abc[n % abc.length]).join(''), code = `PLAN-${k.slice(0, 4)}-${k.slice(4)}`;
  mem.planner_users.push({ id: 'pu' + idn++, name: u, email: '', code, active: true, hidden: false, createdAt: Date.now() }); emit('planner_users');
  return { ok: true, username: u, code };
}
/* Admin: how many plans each person saved (not what they wrote). */
async function plannerCounts() {
  if (mode !== 'live') { const o = {}; for (const k in memPlans) o[k] = memPlans[k].length; return o; }
  const { data, error } = await sb.rpc('planner_counts'); if (error) throw error; return data || {};
}
/* Email campaigns: talks to the send-email function (Resend). Admin only. */
async function emailAction(action, body) {
  if (mode !== 'live') throw new Error('Sending emails works once your site is connected to Supabase.');
  const { data, error } = await sb.functions.invoke('send-email', { body: { action, ...(body || {}) } });
  if (error) {
    let msg = error.message;
    try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch (e) {}
    throw new Error(msg);
  }
  return data;
}
async function addReturning(table, data) {
  if (mode === 'live') {
    const { data: row, error } = await sb.from(table).insert(pickCols(table, data)).select('id').single();
    if (error) throw error;
    refresh(table); return row.id;
  }
  return add(table, data);
}
/* Move this device's past visits to (or out of) "Your own visits". Admin only. */
async function markMyVisits(visitor, on) {
  if (mode !== 'live' || !visitor) return;
  const { error } = await sb.from('visits').update({ is_owner: !!on }).eq('visitor', String(visitor).slice(0, 40));
  if (error) throw error;
}
async function visitStats() {
  if (mode !== 'live') return null;
  const { data, error } = await sb.rpc('visit_stats');
  if (error) throw error;
  return data;
}

/* Tool use (Vinyl Decal Calculator, Planner): seconds spent on a tool, per open. Anonymous.
   Sent with keepalive so it still arrives when the visitor closes the tab. Admin reads totals with toolStats(). */
function toolPing(row) {
  if (!row || !row.id || !isConfigured()) return;
  const body = JSON.stringify({ p_id: row.id, p_tool: row.tool, p_visitor: String(row.visitor || '').slice(0, 40), p_device: row.device || '',
    p_seconds: Math.max(0, Math.round(row.seconds || 0)), p_used: !!row.used, p_owner: !!row.owner });
  try {
    fetch(SB_URL + '/rest/v1/rpc/tool_ping', { method: 'POST', keepalive: true, body,
      headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY } }).catch(() => {});
  } catch (e) {}
}
async function toolStats() {
  if (mode !== 'live') return null;
  const { data, error } = await sb.rpc('tool_stats');
  if (error) throw error;
  return data;
}

/* Template views: one row each time a visitor opens a template. Totals power the "Popular" ribbons. */
const memViews = {};
async function viewTemplate(template_id, visitor, action) {
  if (mode === 'live') { const { error } = await sb.from('template_views').insert({ template_id, visitor: String(visitor || '').slice(0, 64), action: action === 'buy' ? 'buy' : 'download' }); if (error) console.warn('Printella: view not counted', error); return; }
  memViews[template_id] = (memViews[template_id] || 0) + 1;
}
/* Downloads and Buy now taps for admin > Visitors (customers only, last 30 days). */
async function downloadStats() {
  if (mode !== 'live') return null;
  const { data, error } = await sb.rpc('download_stats');
  if (error) throw error;
  return data;
}
async function popularTemplates() {
  if (mode === 'live') { const { data, error } = await sb.rpc('popular_templates'); if (error) throw error; return (data || []).map(r => ({ id: r.template_id, views: Number(r.views) || 0 })); }
  return Object.entries(memViews).map(([id, views]) => ({ id, views })).sort((a, b) => b.views - a.views);
}
/* Order status: buyers type their @username and see only their own orders. */
async function lookupOrder(u) {
  if (mode === 'live') { const { data, error } = await sb.rpc('order_lookup', { u }); if (error) throw error; return data || []; }
  const k = String(u || '').trim().replace(/^@+/, '').toLowerCase();
  return mem.orders.filter(o => !o.hidden && String(o.name).replace(/^@+/, '').toLowerCase() === k).map(o => ({ item: o.item, status: o.status, note: o.note, updated_at: o.createdAt }));
}

/* ---- Shop: cart orders, receipts and private template files ---- */
const rid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 14) + '-' + Math.random().toString(36).slice(2, 14));
/* Buyer uploads a receipt (private bucket, only the admin can open it) and places the order.
   Prices are worked out by the database from the templates, never from the browser. Returns the order number. */
async function placeOrder(o, receiptFile) {
  if (mode !== 'live') return 'DEMO1234';
  const ext = ((receiptFile.name || '').match(/\.([a-z0-9]+)$/i) || [])[1] || ({ 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' }[receiptFile.type] || 'jpg');
  const path = `r/${rid()}.${ext.toLowerCase().replace('jpeg', 'jpg')}`;
  const up = await sb.storage.from('receipts').upload(path, receiptFile, { contentType: receiptFile.type || undefined, upsert: false });
  if (up.error) throw up.error;
  const { data, error } = await sb.rpc('place_order', { p_name: o.name, p_email: o.email, p_method: o.method, p_reference: o.reference, p_receipt: path, p_promo: o.promo || '', p_cart: o.cart });
  if (error) throw error;
  return data;
}
/* Admin: open a buyer's receipt (link works for 10 minutes). */
async function receiptUrl(path) {
  if (mode !== 'live' || !path) return '';
  const { data, error } = await sb.storage.from('receipts').createSignedUrl(path, 600);
  if (error) throw error;
  return data.signedUrl;
}
async function removeReceipt(path) { if (mode === 'live' && path) { const { error } = await sb.storage.from('receipts').remove([path]); if (error) throw error; } }
/* Dollar prices: a set dollar price wins; otherwise the peso price is converted with settings.usdRate
   (rounded up to the cent). The database (place_order) uses the same rule. */
const usdRateOf = s => { const r = Number(((s || {}).usdRate || {}).rate); return r > 1 ? r : 58; };
const toUsd = (php, s) => { php = Number(php) || 0; return php > 0 ? Math.ceil(Math.round(php / usdRateOf(s) * 1e8) / 1e6) / 100 : 0; /* rounding guard: same result as the database */ };
/* Admin: today's rate (1 US dollar in pesos) from free public sources. */
async function fetchUsdRate() {
  const srcs = [
    ['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json', j => j.usd.php],
    ['https://latest.currency-api.pages.dev/v1/currencies/usd.json', j => j.usd.php],
    ['https://open.er-api.com/v6/latest/USD', j => j.rates.PHP]
  ];
  for (const [u, get] of srcs) {
    try { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) continue; const v = Number(get(await r.json())); if (v > 20 && v < 200) return Math.round(v * 100) / 100; } catch (e) {}
  }
  throw new Error("Couldn't get today's rate. Check your internet, or type the rate yourself.");
}
/* Admin: upload a paid template file to the private bucket. Saved as "paid-files:<path>". */
async function uploadPaid(file) {
  if (mode !== 'live') throw new Error('Uploading files works once your site is connected to Supabase.');
  const base = String(file.name || 'file').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'file';
  const ext = ((file.name || '').match(/\.([a-z0-9]+)$/i) || [])[1] || 'bin';
  const path = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}-${base}.${ext.toLowerCase()}`;
  const { error } = await sb.storage.from('paid-files').upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (error) throw error;
  return 'paid-files:' + path;
}
/* Admin: private links of paid templates (whole set + each item). */
const memFiles = {};
async function getFiles(templateId) {
  if (mode !== 'live') return memFiles[templateId] || { set_link: '', item_links: {}, set_link2: '', item_links2: {} };
  const { data, error } = await sb.from('template_files').select('*').eq('template_id', templateId).maybeSingle();
  if (error) throw error;
  return data || { set_link: '', item_links: {}, set_link2: '', item_links2: {} };
}
async function allFiles() {
  if (mode !== 'live') return Object.entries(memFiles).map(([template_id, f]) => ({ template_id, ...f }));
  const { data, error } = await sb.from('template_files').select('*');
  if (error) throw error;
  return data || [];
}
async function saveFiles(templateId, set_link, item_links, set_link2 = '', item_links2 = {}, video = '') {
  if (mode !== 'live') { memFiles[templateId] = { set_link, item_links, set_link2, item_links2, video }; return; }
  const { error } = await sb.from('template_files').upsert({ template_id: templateId, set_link, item_links, set_link2, item_links2, video, updated_at: new Date().toISOString() });
  if (error) throw error;
}

/* Helpers shared by both pages */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function safeUrl(u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) ? u : '#'; }
/* "Perfect for" on Printella Finds. Whatever way the uses are typed (commas, bullets •, slashes /, new lines),
   they become little tags. A long sentence stays a sentence. */
function perfectForParts(note) {
  note = String(note || '').trim();
  if (!note) return null;
  const seen = new Set();
  const parts = note.split(/\s*(?:\r?\n|,|;|\||\/|•|·|●|◦|▪|★|☆|♡|❤|✓|✔|(?:^|\s)[-–*]\s)\s*/)
    .map(x => x.replace(/^[\s\-–*.:]+|[\s.:]+$/g, '').replace(/\s+/g, ' '))
    .filter(x => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()))
    .map(x => x.charAt(0).toUpperCase() + x.slice(1));
  const isTags = parts.length > 1 ? parts.length <= 24 && parts.every(x => x.length <= 40)
    : parts.length === 1 && parts[0].length <= 30 && !/[.!?]$/.test(note);
  return isTags ? { tags: parts } : { text: note };
}
/* A small "♡ Perfect for" that opens when tapped (no arrow). open = start opened (admin preview). */
function perfectForHtml(note, open) {
  const p = perfectForParts(note);
  if (!p) return '';
  const heart = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 28C5 20 2 13.5 5.5 8.5S14 5 16 10c2-5 7.5-6.5 10.5-1.5S27 20 16 28z"/></svg>';
  return `<details class="ffor"${open ? ' open' : ''}><summary>${heart}Perfect for</summary><div class="ffor-in">${p.tags ? `<ul>${p.tags.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(p.text)}</p>`}</div></details>`;
}
function safeImg(u) { u = String(u || '').trim(); return /^(data:image\/(png|jpe?g|webp|gif);base64,|https:\/\/)/i.test(u) ? u : ''; }

window.Printella = {
  ADMIN_EMAIL, DEFAULT_SETTINGS, BANNER_DESIGNS, XMAS_THEMES, themeCss, themeActive, DEFAULT_CONTENT, DEFAULT_FAQS, FIND_CATEGORIES, CAT_ICONS, catIconKey, catIconSvg,
  isConfigured, getMode, connect, watch, add, update, remove,
  watchSettings, cachedSettings, cachedList, saveSettings, onStatus, watchNewVersion, upload, vote, pollCounts, resetPoll, trackVisit, markMyVisits, emailAction, plannerOpen, plannerSave, plannerDelete, plannerReceipts, plannerReceiptSave, plannerReceiptDelete, plannerCounts, plannerRequest, plannerClaim, addReturning, visitStats, toolPing, toolStats, viewTemplate, downloadStats, popularTemplates, lookupOrder, placeOrder, receiptUrl, removeReceipt, usdRateOf, toUsd, fetchUsdRate, uploadPaid, getFiles, allFiles, saveFiles, onUser, login, logout, resetPassword, setPassword,
  esc, safeUrl, safeImg, perfectForParts, perfectForHtml
};
})();
