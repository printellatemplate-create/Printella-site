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
  prodNav: 'Handmade by Printella',
  prodTitle: 'Handmade by Printella',
  prodLead: 'Real products we print, cut and pack by hand. Order one of our products, or see what we made for our clients and ask for your own version.',
  prodOrderLead: 'Want one? Tap Order this and tell us what you need. We\'ll message you about the design, price and delivery.',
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
/* ---------- Seasonal themes: Christmas, New Year, Valentine's (admin > 🎨 Seasonal themes) ----------
   season = 'newyear' or 'valentine' (none = Christmas); shape = hanging ornaments and lights ('star', 'heart' or none = Christmas balls).
   Each theme is a full set: website colors, buttons, the big holiday banner on Home,
   the moving banner, the string of lights under the menu, little heading icons and falling snow.
   c = website colors, btn = button background, hero = holiday banner background,
   tick = moving banner [background, text], lights = bulb colors, balls = hanging ornament colors,
   scene = drawn moving scene on the banner (printella-scenes.js; those themes have no falling drawings),
   mark = small icon beside headings, deco = drawings on the banner card, fall = falling pack. */
const MARKS = {
  firework: `<g fill="none" stroke-width="2.8" stroke-linecap="round"><path d="M16 11V3M16 21v8" stroke="#f0b93a"/><path d="M11 16H3M21 16h8" stroke="#f0b93a"/><path d="M12.5 12.5L6.8 6.8M19.5 19.5l5.700 5.700" stroke="#ff7fa8"/><path d="M19.500 12.500l5.700-5.700M12.500 19.500l-5.700 5.700" stroke="#5fb4ea"/></g><circle cx="16" cy="16" r="2.600" fill="#f0b93a"/>`,
  clink: `<g stroke="#a8803a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5 8l8-2 1 9a4.300 4.300 0 0 1-8 2z" fill="#f7d98c"/><path d="M27 8l-8-2-1 9a4.300 4.300 0 0 0 8 2z" fill="#f7d98c"/><path d="M10.500 19l1.500 8M8.500 28l7-1.500M21.500 19L20 27M23.500 28l-7-1.500" fill="none"/></g><circle cx="16" cy="3" r="1.500" fill="#e9bd4c"/>`,
  heart: `<path d="M16 28C5 20 2 13.500 5.500 8.500S14 5 16 10c2-5 7.500-6.500 10.500-1.500S27 20 16 28z" fill="#ef5f8a"/><ellipse cx="10" cy="11.500" rx="2" ry="3" fill="#fff" opacity=".7" transform="rotate(30 10 11.500)"/>`,
  rose: `<path d="M16 18v12M16 26c-4-1-6-4-6-4s4-1 6 2" fill="none" stroke="#3f8a5c" stroke-width="2.400" stroke-linecap="round"/><circle cx="16" cy="11" r="8.500" fill="#c8283f"/><path d="M16 6.500a4.500 4.500 0 1 1-4.500 4.500M16 9.500a1.700 1.700 0 1 0 1.700 1.700" fill="none" stroke="#ffc4cc" stroke-width="1.700" stroke-linecap="round"/>`,
  letter: `<rect x="3" y="7" width="26" height="19" rx="3" fill="#fff" stroke="#9a6aa8" stroke-width="2"/><path d="M4 9l12 9L28 9" fill="none" stroke="#9a6aa8" stroke-width="2"/><path d="M16 23c-4-3-5-5-3.700-6.800s3.200-1 3.700.6c.5-1.600 2.400-2.400 3.700-.6S20 20 16 23z" fill="#ee6f8c"/>`,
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
  },
  nyemidnight: {
    name: 'Midnight Countdown', desc: 'Real fireworks over a little town at midnight. Navy and gold.', season: 'newyear', dark: true,
    c: { bg: '#12132b', paper: '#1d1f42', ink: '#fbf6e6', muted: '#cdcbe4', accent: '#f4cd62', onAccent: '#2a2105', soft: '#2a2c5a', line: '#41447f', stroke: '#f4cd62', deep: '#dcb04a', check: 'rgba(255,255,255,.03)', glow: 'rgba(0,0,0,.45)', accentL: '#f9e09a', tape: 'rgba(244,205,98,.75)' },
    btn: 'linear-gradient(180deg,#f9e09a,#f4cd62)', btnInk: '#2a2105', btnDeep: '#a8842a',
    hero: 'linear-gradient(180deg,#080a1f 0%,#1a1b4b 58%,#4a3a7c 100%)',
    tick: ['linear-gradient(90deg,#1a1b40,#33307a,#1a1b40)', '#fff3cf'],
    lights: ['#f4cd62', '#ff9ec4', '#9fd3f5', '#ffffff'], balls: ['#f4cd62', '#ff9ec4', '#ffffff'], shape: 'star',
    mark: 'firework', deco: ['f-confetti', 's-star', 's-sparkle'], fall: 'off',
    scene: { kind: 'fireworks', colors: ['#ffd66b', '#ff7fa8', '#7fd0ff', '#ffffff', '#b79bff'], far: '#2b2860', near: '#0b0c22', lit: '#ffd98a', shade: 'rgba(8,10,31,.85)' }
  },
  nyechampagne: {
    name: 'Champagne Toast', desc: 'Golden fireworks at dusk, champagne and blush. Classy Media Noche.', season: 'newyear',
    c: { bg: '#fdf8f1', paper: '#fffdfa', ink: '#3d2b1c', muted: '#6d5744', accent: '#eac586', onAccent: '#3d2b1c', soft: '#f8ead8', line: '#ecd6b8', stroke: '#97703a', deep: '#ab8044', check: 'rgba(234,197,134,.1)', glow: 'rgba(120,85,40,.16)', accentL: '#f6ddb0', tape: 'rgba(242,184,176,.8)' },
    btn: 'linear-gradient(180deg,#f9e3b8,#e6bd78)', btnInk: '#3d2b1c', btnDeep: '#ab8044',
    hero: 'linear-gradient(180deg,#23122b 0%,#5b2b46 55%,#c9785a 88%,#f0b070 100%)',
    tick: ['linear-gradient(90deg,#f3d9a8,#f7d6cb,#f3d9a8)', '#3d2b1c'],
    lights: ['#ffd77a', '#ffffff', '#f5b8a8', '#fff0c4'], balls: ['#dcae5c', '#ffffff', '#f2b8b0'], shape: 'star',
    mark: 'clink', deco: ['s-sparkle', 'f-bubble', 's-star'], fall: 'off',
    scene: { kind: 'fireworks', colors: ['#ffe2a0', '#ffc46b', '#ffb3a0', '#fff6e0'], far: '#7c3f50', near: '#2c1428', lit: '#ffdf9a', shade: 'rgba(40,18,40,.85)' }
  },
  nyeconfetti: {
    name: 'Confetti Party', desc: 'Every color of paputok in a violet sky. Manigong Bagong Taon!', season: 'newyear',
    c: { bg: '#fff8fb', paper: '#ffffff', ink: '#35204d', muted: '#65507a', accent: '#ff8fb3', onAccent: '#35103a', soft: '#ffe4ee', line: '#f8cbdc', stroke: '#9a4f86', deep: '#d1608c', check: 'rgba(159,211,245,.12)', glow: 'rgba(130,60,120,.16)', accentL: '#ffb5cd', tape: 'rgba(255,211,107,.85)' },
    btn: 'linear-gradient(180deg,#ffb0ca,#ff8fb3)', btnInk: '#35103a', btnDeep: '#cc5f8a',
    hero: 'linear-gradient(180deg,#1b1152 0%,#4a2a96 55%,#b24fa0 100%)',
    tick: ['linear-gradient(90deg,#ffd9e6,#fff0b8,#d3f3e4,#d6e9ff,#ffd9e6)', '#35204d'],
    lights: ['#ff8fb3', '#ffd36b', '#8fdcbb', '#8fc6f5', '#c5b3f0'], balls: ['#ffd36b', '#ff8fb3', '#8fdcbb'], shape: 'star',
    mark: 'firework', deco: ['f-balloon', 'f-confetti', 'f-gift'], fall: 'off',
    scene: { kind: 'fireworks', colors: ['#ffe066', '#ff8fc0', '#7ff0c4', '#8fd0ff', '#ff9f6b'], far: '#4f2f94', near: '#1c1046', lit: '#ffe08a', shade: 'rgba(27,17,82,.85)' }
  },
  valsweet: {
    name: 'Sweetheart Pink', desc: 'A sweet couple watching the pink sunset, with heart balloons.', season: 'valentine',
    c: { bg: '#fff4f7', paper: '#ffffff', ink: '#4f1430', muted: '#7d4660', accent: '#f58bb0', onAccent: '#45102a', soft: '#ffdfe9', line: '#f8c0d3', stroke: '#b04a74', deep: '#cb5f8a', check: 'rgba(245,139,176,.1)', glow: 'rgba(190,80,120,.2)', accentL: '#ffb3cb', tape: 'rgba(245,139,176,.75)' },
    btn: 'linear-gradient(180deg,#ffb3cb,#f58bb0)', btnInk: '#45102a', btnDeep: '#c65c86',
    hero: 'linear-gradient(180deg,#ff9db5 0%,#ffc2bd 48%,#ffe0c8 100%)',
    tick: ['linear-gradient(90deg,#ffd3e0,#ffeaf1,#ffd3e0)', '#4f1430'],
    lights: ['#f58bb0', '#ffffff', '#ff6f91', '#ffc9da'], balls: ['#f58bb0', '#ffffff', '#ff6f91'], shape: 'heart',
    mark: 'heart', deco: ['f-letter', 's-heart', 's-ribbon'], fall: 'off',
    scene: { kind: 'couple', place: 'sunset', disc: 'radial-gradient(circle,#fff6dc 0 52%,#ffe9c4 100%)', look: { dress: '#f2688f', trim: '#ffffff', dots: '#ffd3de', bow: '#ffffff', top: '#fff4e6', stripe: '#7fb6d8', pants: '#5f7fb0', shoe1: '#d8436c', hair1: '#6b3a2c', hair2: '#3f2a2a', heart: '#e8486f', heart2: '#ff8fab' } }
  },
  valrose: {
    name: 'Red Roses', desc: 'Date night under a big moon, with rose bushes on both sides.', season: 'valentine',
    c: { bg: '#fdf6f3', paper: '#ffffff', ink: '#43101a', muted: '#74434b', accent: '#c0283f', onAccent: '#ffffff', soft: '#f9e0e0', line: '#efc4c6', stroke: '#962035', deep: '#8a1a2e', check: 'rgba(192,40,63,.06)', glow: 'rgba(130,20,40,.18)', accentL: '#dc5468', tape: 'rgba(240,170,175,.85)' },
    btn: 'linear-gradient(180deg,#d8455b,#b8243a)', btnInk: '#ffffff', btnDeep: '#7d1527',
    hero: 'linear-gradient(180deg,#3d0a1c 0%,#7a1630 60%,#a82a42 100%)',
    tick: ['linear-gradient(90deg,#8f1a30,#b3263e,#8f1a30)', '#fff6f4'],
    lights: ['#e23b55', '#ffb3bf', '#ffffff', '#e9bd6c'], balls: ['#e8556b', '#ffc9d0', '#ffffff'], shape: 'heart',
    mark: 'rose', deco: ['f-rose', 'f-letter', 'f-rose'], fall: 'off',
    scene: { kind: 'couple', place: 'roses', disc: 'radial-gradient(circle at 42% 40%,#fff8e8 0 45%,#ffe3c2 100%)', look: { dress: '#c8283f', trim: '#ffe9e2', dots: '', bow: '#c8283f', top: '#3d4668', stripe: '', pants: '#2d3048', shoe1: '#7a1630', hair1: '#2f1d22', hair2: '#4a2c24', heart: '#e0445c', heart2: '#f0798a' } }
  },
  valletter: {
    name: 'Love Letter', desc: 'Above the lavender clouds, with love letters flying by.', season: 'valentine',
    c: { bg: '#fcf7f4', paper: '#fffefb', ink: '#3f2440', muted: '#6d5170', accent: '#d9b3e6', onAccent: '#3f2440', soft: '#f3e6f5', line: '#e3cde8', stroke: '#875a94', deep: '#a274b0', check: 'rgba(217,179,230,.12)', glow: 'rgba(110,70,120,.16)', accentL: '#ead0f2', tape: 'rgba(240,139,160,.75)' },
    btn: 'linear-gradient(180deg,#ecd3f4,#d9b3e6)', btnInk: '#3f2440', btnDeep: '#a274b0',
    hero: 'linear-gradient(180deg,#a98fd0 0%,#cfb3e2 50%,#f3d3e0 100%)',
    tick: ['linear-gradient(90deg,#f0dcf5,#ffe1e8,#f0dcf5)', '#3f2440'],
    lights: ['#d9b3e6', '#ee8aa0', '#ffffff', '#f9d9a8'], balls: ['#d9b3e6', '#ee8aa0', '#ffffff'], shape: 'heart',
    mark: 'letter', deco: ['f-letter', 'f-rose', 's-heart'], fall: 'off',
    scene: { kind: 'couple', place: 'letters', disc: 'radial-gradient(circle,#fffaf0 0 50%,#fdeedd 100%)', look: { dress: '#b58ad0', trim: '#fffaf3', dots: '#e9d5f2', bow: '#e8607f', top: '#e88a9c', stripe: '#fff0ee', pants: '#6a5a8c', shoe1: '#7a5596', hair1: '#8a5236', hair2: '#33262e', heart: '#e8607f', heart2: '#ffffff' } }
  }
};
/* One entry per season: its name in admin, the short greeting on the theme cards, a good "turn off by itself" day
   and the starting words for the big banner on Home. */
const THEME_SEASONS = {
  christmas: { name: 'Christmas', icon: '🎄', hi: 'Merry Christmas!', until: 'January 7', hero: { tag: 'Merry Christmas', title: 'Merry Christmas from Printella!', text: 'Cute Christmas templates for your gifts, parties and small business. Print, cut and celebrate with us!', btnText: 'See Christmas templates', btnLink: '#templates' } },
  newyear: { name: 'New Year', icon: '🎆', hi: 'Happy New Year!', until: 'January 15', hero: { tag: 'Happy New Year', title: 'Happy New Year from Printella!', text: 'New year, new plans! Start fresh with cute calendars, planners and party printables made for you.', btnText: 'See templates', btnLink: '#templates' } },
  valentine: { name: "Valentine's", icon: '💕', hi: 'Be my Valentine!', until: 'February 15', hero: { tag: "Happy Valentine's Day", title: 'Made with love, just for you', text: 'Sweet printables for your special someone, your barkada and your small business. Print, cut and share the love!', btnText: 'See templates', btnLink: '#templates' } }
};
const themeSeason = id => (XMAS_THEMES[id] && XMAS_THEMES[id].season) || 'christmas';
/* CSS for one theme: every color the website uses, plus the theme's own button, banner and icon. */
function themeCss(id, sel) {
  const t = XMAS_THEMES[id]; if (!t) return '';
  const c = t.c;
  const S = sel || `html[data-theme=${id}]`;
  /* Theme pieces always apply; the colors step aside when a visitor picks their own color (data-tc="own"). */
  return `${S}{--t-btn:${t.btn};--t-btn-ink:${t.btnInk};--t-btn-deep:${t.btnDeep};--t-hero:${t.hero};--t-mark:${markUrl(t.mark)}}${S}:not([data-tc=own]):not(.night){--bg:${c.bg};--paper:${c.paper};--ink:${c.ink};--muted:${c.muted};--accent:${c.accent};--on-accent:${c.onAccent};--soft:${c.soft};--line:${c.line};--stroke:${c.stroke};--deep:${c.deep};--check:${c.check};--glow:${c.glow};--accent-l:${c.accentL};--tape:${c.tape};color-scheme:${t.dark ? 'dark' : 'light'}}`;
}
/* Is the seasonal theme on right now? (Turns itself off after the "until" date, by the visitor's own calendar.) */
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
  fbFollowers: '10.8k',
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
  /* ID Photo Maker: paid page (admin > 🪪 ID Photo). circle = active Community members can use their member code. */
  idphoto: { show: false, free: true, price: 99, circle: true, text: 'Make 2×2, 1×1 and passport photos on your phone or computer. Change the background, add a name, then save a PDF that is ready to print.' },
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
  postCats: ['Question', 'Share my work', 'Tips', 'Request'],
  /* true: posts by people whose membership ended show a small "Former member" tag next to their name. */
  formerBadge: false
};

/* Ready profile pictures for members who don't want to show their face. */
const avFace = (y = 36) => `<circle cx="25" cy="${y}" r="2.6" fill="#4a2a33"/><circle cx="39" cy="${y}" r="2.6" fill="#4a2a33"/><circle cx="26" cy="${y - 1}" r=".9" fill="#fff"/><circle cx="40" cy="${y - 1}" r=".9" fill="#fff"/><path d="M29 ${y + 4}q3 3 6 0" fill="none" stroke="#4a2a33" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="20" cy="${y + 4}" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/><ellipse cx="44" cy="${y + 4}" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/>`;
const avSvg = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${bg}"/>${body}</svg>`;
const AVATARS = [
  ['bunny', 'Bunny', avSvg('#ffd6e5', `<ellipse cx="23" cy="16" rx="6" ry="15" fill="#fff"/><ellipse cx="41" cy="16" rx="6" ry="15" fill="#fff"/><ellipse cx="23" cy="17" rx="2.8" ry="10" fill="#ffb3cc"/><ellipse cx="41" cy="17" rx="2.8" ry="10" fill="#ffb3cc"/><ellipse cx="32" cy="42" rx="20" ry="18" fill="#fff"/>${avFace(40)}`)],
  ['kitty', 'Kitty', avSvg('#ffe4cc', `<path d="M14 30L16 10 30 22zM50 30L48 10 34 22z" fill="#ffb877"/><path d="M18 24l1-9 7 6zM46 24l-1-9-7 6z" fill="#ffd7b0"/><ellipse cx="32" cy="40" rx="21" ry="18" fill="#ffb877"/><path d="M10 40h9M10 45l9-2M54 40h-9M54 45l-9-2" stroke="#b9784a" stroke-width="1.4" stroke-linecap="round"/>${avFace(39)}`)],
  ['bear', 'Bear', avSvg('#efe0cf', `<circle cx="16" cy="20" r="8" fill="#b98a66"/><circle cx="48" cy="20" r="8" fill="#b98a66"/><circle cx="16" cy="20" r="4" fill="#e7c6a6"/><circle cx="48" cy="20" r="4" fill="#e7c6a6"/><circle cx="32" cy="38" r="21" fill="#b98a66"/><ellipse cx="32" cy="45" rx="9" ry="7" fill="#e7c6a6"/><ellipse cx="32" cy="41.5" rx="3" ry="2" fill="#4a2a33"/><circle cx="25" cy="34" r="2.6" fill="#4a2a33"/><circle cx="39" cy="34" r="2.6" fill="#4a2a33"/><path d="M29.5 46q2.5 2.4 5 0" fill="none" stroke="#4a2a33" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="18" cy="41" rx="3" ry="1.8" fill="#ff7fa3" opacity=".5"/><ellipse cx="46" cy="41" rx="3" ry="1.8" fill="#ff7fa3" opacity=".5"/>`)],
  ['chick', 'Chick', avSvg('#fff3b8', `<path d="M30 12q2-6 5-2-1-5 4-3" fill="none" stroke="#f0b72f" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="38" r="22" fill="#ffd94d"/><path d="M28 42l4 4 4-4z" fill="#ff9a3c"/><circle cx="25" cy="35" r="2.6" fill="#4a2a33"/><circle cx="39" cy="35" r="2.6" fill="#4a2a33"/><ellipse cx="19" cy="42" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/><ellipse cx="45" cy="42" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/>`)],
  ['cloud', 'Cloud', avSvg('#d6ecfb', `<path d="M16 46a10 10 0 0 1-1-20 14 14 0 0 1 27-3 11 11 0 0 1 7 23z" fill="#fff"/>${avFace(34)}`)],
  ['berry', 'Strawberry', avSvg('#d8f3e4', `<path d="M32 58C14 48 12 30 20 24q12-6 24 0c8 6 6 24-12 34z" fill="#ff7b93"/><path d="M20 24q4-8 12-4 8-4 12 4-6 4-12 0-6 4-12 0z" fill="#6fc28b"/><g fill="#ffe08a"><circle cx="22" cy="44" r="1.1"/><circle cx="42" cy="44" r="1.1"/><circle cx="32" cy="51" r="1.1"/><circle cx="27" cy="29" r="1"/><circle cx="37" cy="29" r="1"/></g>${avFace(37)}`)],
  ['flower', 'Flower', avSvg('#e8defb', `<g fill="#c9b2f2"><circle cx="32" cy="14" r="10"/><circle cx="50" cy="27" r="10"/><circle cx="43" cy="48" r="10"/><circle cx="21" cy="48" r="10"/><circle cx="14" cy="27" r="10"/></g><circle cx="32" cy="34" r="15" fill="#fff3b0"/>${avFace(33)}`)],
  ['froggy', 'Froggy', avSvg('#e2f3d3', `<circle cx="21" cy="22" r="8" fill="#86cf7f"/><circle cx="43" cy="22" r="8" fill="#86cf7f"/><circle cx="21" cy="22" r="4.6" fill="#fff"/><circle cx="43" cy="22" r="4.6" fill="#fff"/><circle cx="21" cy="23" r="2.4" fill="#4a2a33"/><circle cx="43" cy="23" r="2.4" fill="#4a2a33"/><ellipse cx="32" cy="42" rx="22" ry="16" fill="#86cf7f"/><path d="M24 44q8 6 16 0" fill="none" stroke="#3e6b3a" stroke-width="2" stroke-linecap="round"/><ellipse cx="18" cy="43" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/><ellipse cx="46" cy="43" rx="3.2" ry="1.9" fill="#ff7fa3" opacity=".5"/>`)]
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
  products: [
    { name: 'Personalized mug wrap', kind: 'product', category: 'Mug wraps', price: '₱120 each', details: 'Min. 5 pcs · 3–5 days', description: 'Your name, photo or theme on a sublimation mug wrap. Great for birthdays and giveaways.', orderable: true, featured: true },
    { name: 'Cute sticker sheets', kind: 'product', category: 'Stickers', price: 'From ₱35', details: 'A6 or A5 · matte or glossy', description: 'Kiss-cut planner and label stickers. Choose a ready design or send us your own.', orderable: true },
    { name: 'Ref magnet souvenirs', kind: 'product', category: 'Souvenirs', price: '₱25 each', details: 'Min. 20 pcs', description: 'Laminated ref magnets for weddings, christenings and birthdays.', orderable: true, sold_out: true },
    { name: 'Baptism souvenir set', kind: 'made', category: 'Souvenirs', made_for: 'For baby Lia\'s christening · 50 pcs', description: 'Ref magnets and thank-you tags in soft pink.', orderable: true },
    { name: 'Small business label pack', kind: 'made', category: 'Stickers', made_for: 'For a home bakery · 300 labels', description: 'Round labels with their logo for cookie jars.', orderable: true }
  ],
  campaigns: [],
  planner_users: [],
  planner_requests: [],
  idphoto_users: [], idphoto_orders: [], idphoto_devices: [],
  /* Demo-mode only: sample community so the pages can be previewed. Try the code DEMO-CODE-2026. */
  /* Profiles are permanent. Access comes from circle_memberships. Cora's membership ended and she asked to renew. */
  circle_members: [
    { id: 'm-ana', name: 'Ana Santos', username: 'ana.crafts', code: 'DEMO-CODE-2026', note: 'Paid by GCash', avatar: '', max_devices: 2 },
    { id: 'm-bea', name: 'Bea Cruz', username: 'bea', code: 'BEAA-2222-CCCC', note: '', avatar: 'preset:bunny', max_devices: 2 },
    { id: 'm-cora', name: 'Cora Reyes', username: 'cora', code: 'CORA-3333-DDDD', note: '', avatar: '', max_devices: 2 }
  ],
  circle_memberships: [
    { id: 'ms-ana', profile_id: 'm-ana', status: 'active', starts_at: new Date(Date.now() - 4 * 864e5).toISOString(), expires_at: new Date(Date.now() + 26 * 864e5).toISOString() },
    { id: 'ms-bea', profile_id: 'm-bea', status: 'active', starts_at: new Date(Date.now() - 27 * 864e5).toISOString(), expires_at: new Date(Date.now() + 3 * 864e5).toISOString() },
    { id: 'ms-cora', profile_id: 'm-cora', status: 'expired', starts_at: new Date(Date.now() - 32 * 864e5).toISOString(), expires_at: new Date(Date.now() - 2 * 864e5).toISOString() }
  ],
  circle_renewal_requests: [
    { id: 'rq-cora', profile_id: 'm-cora', status: 'pending', via: 'pin', message: 'Paid ₱149 by GCash, ref 5551234', decided_at: null }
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
    { id: 'p-3', member_id: 'm-ana', is_admin: false, category: 'Share my work', body: 'Ginawa ko yung budget planner, ang cute! Thank you Printella!', approved: false },
    { id: 'p-4', member_id: 'm-cora', is_admin: false, category: 'Tips', body: 'Tip from Cora: let the ink dry 5 minutes before cutting your stickers.', approved: true }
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
const CIRCLE_TABLES = ['circle_members', 'circle_memberships', 'circle_renewal_requests', 'circle_devices', 'circle_items', 'circle_posts', 'circle_comments', 'circle_reactions'];
const TABLES = [...CIRCLE_TABLES, 'templates', 'finds', 'notes', 'faqs', 'photos', 'orders', 'reviews', 'subscribers', 'custom_requests', 'products', 'campaigns', 'planner_users', 'planner_requests', 'idphoto_users', 'idphoto_orders', 'idphoto_devices'];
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
  idphoto_users: ['name', 'email', 'active'],
  idphoto_orders: ['status'],
  idphoto_devices: ['user_id'],
  custom_requests: ['product', 'message', 'pieces', 'needed_by', 'contact', 'status', 'hidden'],
  products: ['name', 'kind', 'category', 'price', 'details', 'description', 'made_for', 'image', 'gallery', 'orderable', 'sold_out', 'featured', 'sort', 'hidden'],
  circle_members: ['name', 'username', 'code', 'note', 'avatar', 'max_devices'],
  circle_memberships: ['profile_id', 'status', 'starts_at', 'expires_at'],
  circle_renewal_requests: ['profile_id', 'status', 'via', 'message', 'decided_at'],
  circle_devices: ['member_id', 'device'],
  circle_items: ['kind', 'title', 'body', 'category', 'image', 'images', 'canva_link', 'drive_link', 'pdf_link', 'guide_link', 'video_link', 'pinned', 'hidden'],
  circle_posts: ['member_id', 'is_admin', 'category', 'body', 'approved', 'hidden', 'pinned'],
  circle_comments: ['post_id', 'member_id', 'is_admin', 'body', 'hidden'],
  circle_reactions: ['target_type', 'target_id', 'reactor', 'member_id', 'emoji']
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
  if (table === 'products') return arr.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0) || toMs(b.createdAt) - toMs(a.createdAt));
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

function mergeCircle(c) {
  c = c || {};
  const list = (v, d) => (Array.isArray(v) && v.filter(x => String(x).trim()).length) ? v.filter(x => String(x).trim()) : d;
  const out = { ...DEFAULT_CIRCLE, ...c };
  for (const k of Object.keys(DEFAULT_CIRCLE)) if (typeof DEFAULT_CIRCLE[k] === 'string' && !String(out[k] ?? '').trim() && k !== 'joinLink') out[k] = DEFAULT_CIRCLE[k];
  out.price = Number(c.price) > 0 ? Math.round(Number(c.price)) : DEFAULT_CIRCLE.price;
  out.perks = list(c.perks, DEFAULT_CIRCLE.perks);
  out.joinSteps = list(c.joinSteps, DEFAULT_CIRCLE.joinSteps);
  out.postCats = list(c.postCats, DEFAULT_CIRCLE.postCats);
  out.formerBadge = c.formerBadge === true;
  return out;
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
    idphoto: { ...DEFAULT_SETTINGS.idphoto, ...(s.idphoto || {}) },
    maintenance: { ...DEFAULT_SETTINGS.maintenance, ...(s.maintenance || {}) },
    bundles: { ...DEFAULT_SETTINGS.bundles, ...(s.bundles || {}) },
    tips: { ...DEFAULT_SETTINGS.tips, ...(s.tips || {}), items: (s.tips && Array.isArray(s.tips.items)) ? s.tips.items : DEFAULT_SETTINGS.tips.items },
    findCats: Array.isArray(s.findCats) ? s.findCats.filter(c => c && String(c.name || '').trim()) : DEFAULT_SETTINGS.findCats,
    payMethods: (Array.isArray(s.payMethods) && s.payMethods.length) ? s.payMethods : DEFAULT_SETTINGS.payMethods,
    content: { ...DEFAULT_CONTENT, ...(s.content || {}), steps: (s.content && Array.isArray(s.content.steps) && s.content.steps.length) ? s.content.steps : DEFAULT_CONTENT.steps },
    circle: mergeCircle(s.circle)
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
async function emailAction(action, body, fn = 'send-email') {
  if (mode !== 'live') throw new Error('Sending emails works once your site is connected to Supabase.');
  const { data, error } = await sb.functions.invoke(fn, { body: { action, ...(body || {}) } });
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
/* ---- ID Photo Maker: paid access. The database checks the code, the device and the end date every time. ---- */
const demoIdp = { records: [] };
async function idpCall(fn, args) {
  if (mode !== 'live') {
    if (fn === 'idphoto_request') return { ok: true, order: 'DEMO1234' };
    if (args.p_code === 'IDP-OLDD-CODE') return { error: 'expired' };
    if (args.p_code !== 'IDP-DEMO-2026') return { error: 'bad_code' };
    if (fn === 'idphoto_open') return { name: 'Demo shop', expires_at: new Date(Date.now() + 365 * 864e5).toISOString(), records: clone(demoIdp.records) };
    if (fn === 'idphoto_delete') { demoIdp.records = demoIdp.records.filter(r => r.id !== args.p_id); return { ok: true }; }
    let r = demoIdp.records.find(x => x.id === args.p_id); if (r) r.data = clone(args.p_data); else demoIdp.records.push(r = { id: 'idp' + idn++, kind: args.p_kind, data: clone(args.p_data), created_at: new Date().toISOString() }); return clone(r);
  }
  const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data || {};
}
const idphoto = {
  open: code => idpCall('idphoto_open', { p_code: code, p_device: deviceId() }),
  save: (code, kind, id, data) => idpCall('idphoto_save', { p_code: code, p_device: deviceId(), p_kind: kind, p_id: id || null, p_data: data }),
  remove: (code, id) => idpCall('idphoto_delete', { p_code: code, p_device: deviceId(), p_id: id }),
  request: async (o, file) => {
    const ext = ((file.name || '').match(/\.([a-z0-9]+)$/i) || [])[1] || ({ 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' }[file.type] || 'jpg'), path = `r/${rid()}.${ext.toLowerCase().replace('jpeg', 'jpg')}`;
    if (mode === 'live') { const up = await sb.storage.from('receipts').upload(path, file, { contentType: file.type || undefined, upsert: false }); if (up.error) throw up.error; }
    return idpCall('idphoto_request', { p_name: o.name, p_email: o.email, p_method: o.method, p_reference: o.reference || '', p_receipt: path, p_code: o.code || '' });
  },
  /* Admin only (the database checks): 'approve' {p_order}, 'add' {p_name, p_email}, 'user' {p_user, p_do: 'renew' | 'code' | 'devices'} */
  admin: async (what, args) => {
    if (mode !== 'live') throw new Error('This works once your site is connected to Supabase.');
    const { data, error } = await sb.rpc('idphoto_admin_' + what, args); if (error) throw error;
    ['idphoto_users', 'idphoto_orders', 'idphoto_devices'].forEach(refresh); return data;
  },
  email: (action, body) => emailAction(action, body, 'idphoto-email')
};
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

/* ============================================================
   Printella Community, member side. Members have no account:
   every call sends their personal code, and the database checks it.
   Errors come back as Error objects with .reason:
   bad_code, old_code, disabled, expired (+ .until), device_limit (+ .until = how many),
   bad_login, locked, bad_pin, not_recognized, still_active,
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
const memberCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^(.{4})(.{4})(.{4})$/, '$1-$2-$3');
/* Demo mode copies of the database functions (see supabase-setup.sql). */
const demoOldCodes = {}, demoPins = { 'm-cora': '123456' };
const demoCalc = [];
function demoExpireDue() { for (const x of mem.circle_memberships) if (x.status === 'active' && Date.parse(x.expires_at) <= Date.now()) x.status = 'expired'; }
const demoActive = id => { demoExpireDue(); return mem.circle_memberships.find(x => x.profile_id === id && x.status === 'active' && Date.parse(x.expires_at) > Date.now()) || null; };
const demoEnded = id => { const e = mem.circle_memberships.filter(x => x.profile_id === id).map(x => Date.parse(x.expires_at)); return e.length ? new Date(Math.min(Date.now(), Math.max(...e))).toISOString() : ''; };
function demoMonths(from, n) { const d = new Date(Math.max(Date.now(), Date.parse(from) || 0)), day = d.getDate(); d.setMonth(d.getMonth() + n); if (d.getDate() < day) d.setDate(0); d.setHours(23, 59, 59, 0); return d.toISOString(); }
function demoNewCode() { let c; do { c = newMemberCode(); } while (mem.circle_members.some(m => m.code === c) || demoOldCodes[c]); return c; }
function demoMember(code, device) {
  const m = mem.circle_members.find(x => x.code === memberCode(code));
  if (!m) throw circleError(demoOldCodes[memberCode(code)] ? 'old_code' : 'bad_code');
  if (!demoActive(m.id)) throw circleError('expired', demoEnded(m.id));
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(device || '')) throw circleError('bad_device');
  const mine = mem.circle_devices.filter(d => d.member_id === m.id);
  if (!mine.some(d => d.device === device)) {
    if (mine.length >= (m.max_devices || 2)) throw circleError('device_limit', String(m.max_devices || 2));
    mem.circle_devices.push({ id: 'local' + idn++, member_id: m.id, device, hidden: false, createdAt: Date.now() }); emit('circle_devices');
  }
  return m;
}
const iso = v => new Date(toMs(v)).toISOString();
const uname = id => { const m = mem.circle_members.find(x => x.id === id); return m ? m.username : 'Former member'; };
const isFormer = (x) => !x.is_admin && !(x.member_id && mem.circle_members.some(m => m.id === x.member_id) && demoActive(x.member_id));
function demoStartMembership(id, months, newCode) {
  const m = mem.circle_members.find(x => x.id === id); if (!m) throw circleError('not_found');
  const ends = mem.circle_memberships.filter(x => x.profile_id === id).map(x => Date.parse(x.expires_at));
  const prev = ends.length ? Math.max(...ends) : null;
  mem.circle_memberships.forEach(x => { if (x.profile_id === id && x.status === 'active') x.status = 'expired'; });
  if (newCode) { demoOldCodes[m.code] = true; m.code = demoNewCode(); mem.circle_devices = mem.circle_devices.filter(d => d.member_id !== id); emit('circle_devices'); }
  const ms = { id: 'local' + idn++, profile_id: id, status: 'active', starts_at: new Date().toISOString(), expires_at: demoMonths(new Date().toISOString(), months || 1), hidden: false, createdAt: Date.now() };
  mem.circle_memberships.push(ms); emit('circle_memberships'); emit('circle_members');
  const n = prev == null ? 0 : mem.circle_items.filter(i => i.kind === 'template' && !i.hidden && toMs(i.createdAt) > prev).length;
  return { code: m.code, expires_at: ms.expires_at, membership_id: ms.id, left_at: prev == null ? null : new Date(prev).toISOString(), new_templates: n };
}
function demoWho({ p_code, p_username, p_pin, p_device }) {
  const c = memberCode(p_code);
  if (c) { const m = mem.circle_members.find(x => x.code === c); return m ? { m, via: 'code' } : { error: demoOldCodes[c] ? 'old_code' : 'bad_code' }; }
  const m = mem.circle_members.find(x => x.username.toLowerCase() === String(p_username || '').trim().toLowerCase());
  if (p_pin) return m && demoPins[m.id] === p_pin ? { m, via: 'pin' } : { error: 'bad_login' };
  return m && mem.circle_devices.some(d => d.member_id === m.id && d.device === p_device) ? { m, via: 'device' } : { error: 'not_recognized' };
}
/* Demo mode: post pictures, kept apart like the circle_post_images table. */
const demoPostImages = {};
/* Demo mode: the Community activity log (visits and downloads), newest first. */
const demoActivity = [];
const demoCircle = {
  circle_track({ p_code, p_device, p_action, p_item, p_via }) {
    const m = demoMember(p_code, p_device), now = Date.now();
    const recent = (fn, ms) => demoActivity.some(a => a.member_id === m.id && fn(a) && now - Date.parse(a.created_at) < ms);
    let row = null;
    if (p_action === 'visit') {
      if (recent(a => a.action === 'visit', 30 * 60000)) return { ok: true, skipped: true };
      row = { action: 'visit', item_id: null, item_title: '', via: '' };
    } else if (p_action === 'download') {
      if (!['canva', 'drive', 'picture', 'pdf', 'guide'].includes(p_via)) throw circleError('bad_text');
      const it = mem.circle_items.find(i => i.id === p_item && i.kind === 'template' && !i.hidden);
      if (!it) throw circleError('not_found');
      if (recent(a => a.action === 'download' && a.item_id === p_item && a.via === p_via, 2 * 60000)) return { ok: true, skipped: true };
      row = { action: 'download', item_id: p_item, item_title: it.title, via: p_via };
    } else throw circleError('bad_text');
    demoActivity.unshift({ id: 'local' + idn++, created_at: new Date(now).toISOString(), member_id: m.id, username: m.username, ...row });
    return { ok: true };
  },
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
      member: { name: m.name, username: m.username, expires_at: demoActive(m.id).expires_at, avatar: m.avatar || '', has_pin: !!demoPins[m.id], welcome_back: (() => {
        const cur = demoActive(m.id), prev = mem.circle_memberships.filter(x => x.profile_id === m.id && x.id !== cur.id && Date.parse(x.starts_at) < Date.parse(cur.starts_at)).map(x => Date.parse(x.expires_at));
        if (!prev.length) return null; const left = Math.max(...prev);
        return { membership_id: cur.id, left_at: new Date(left).toISOString(), new_templates: mem.circle_items.filter(i => i.kind === 'template' && !i.hidden && toMs(i.createdAt) > left).length };
      })() },
      people: Object.fromEntries(mem.circle_members.filter(u => u.avatar && (visPosts.some(p => p.member_id === u.id) || mem.circle_comments.some(c => c.member_id === u.id && !c.hidden && okPost.has(c.post_id)))).map(u => [u.username, u.avatar])),
      items: mem.circle_items.filter(i => !i.hidden).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || toMs(b.createdAt) - toMs(a.createdAt))
        .map(i => ({ id: i.id, created_at: iso(i.createdAt), kind: i.kind, title: i.title, body: i.body || '', category: i.category || '', image: i.image || '', images: Array.isArray(i.images) ? i.images : [], canva_link: i.canva_link || '', drive_link: i.drive_link || '', pdf_link: i.pdf_link || '', guide_link: i.guide_link || '', video_link: i.video_link || '', pinned: !!i.pinned })),
      posts: visPosts.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || toMs(b.createdAt) - toMs(a.createdAt)).map(p => ({ id: p.id, created_at: iso(p.createdAt), author: p.is_admin ? 'Printella' : uname(p.member_id), former: isFormer(p), is_admin: !!p.is_admin, category: p.category || '', body: p.body, approved: !!p.approved, has_image: !!demoPostImages[p.id], pinned: !!p.pinned, mine: p.member_id === m.id })),
      comments: mem.circle_comments.filter(c => !c.hidden && okPost.has(c.post_id)).sort((a, b) => toMs(a.createdAt) - toMs(b.createdAt)).map(c => ({ id: c.id, created_at: iso(c.createdAt), post_id: c.post_id, author: c.is_admin ? 'Printella' : uname(c.member_id), former: isFormer(c), is_admin: !!c.is_admin, body: c.body, mine: c.member_id === m.id })),
      reactions: Object.values(groups)
    };
  },
  circle_post({ p_code, p_device, p_category, p_body, p_image }) {
    const m = demoMember(p_code, p_device), b = String(p_body || '').trim(), img = String(p_image || '').trim();
    if ((!b && !img) || b.length > 2000) throw circleError('bad_text');
    if (img && (img.length > 450000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img))) throw circleError('bad_image');
    if (mem.circle_posts.filter(p => p.member_id === m.id && !p.approved && !p.hidden).length >= 5) throw circleError('too_many_waiting');
    const id = 'local' + idn++;
    mem.circle_posts.push({ id, member_id: m.id, is_admin: false, category: String(p_category || '').slice(0, 40), body: b, approved: false, hidden: false, createdAt: Date.now() });
    if (img) demoPostImages[id] = img;
    emit('circle_posts'); return id;
  },
  circle_post_image({ p_code, p_device, p_post }) {
    const m = demoMember(p_code, p_device), p = mem.circle_posts.find(x => x.id === p_post);
    return p && !p.hidden && (p.approved || p.member_id === m.id) ? demoPostImages[p_post] || null : null;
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
  circle_calc_list({ p_code, p_device }) {
    const m = demoMember(p_code, p_device);
    return demoCalc.filter(c => c.member_id === m.id).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).map(({ member_id, ...c }) => c);
  },
  circle_calc_save({ p_code, p_device, p_kind, p_id, p_data }) {
    const m = demoMember(p_code, p_device);
    if (!['order', 'expense', 'stock'].includes(p_kind)) throw circleError('bad_text');
    if (!p_data || typeof p_data !== 'object' || JSON.stringify(p_data).length > 20000) throw circleError('too_big');
    const now = new Date().toISOString();
    if (!p_id) { const r = { id: 'local' + idn++, member_id: m.id, kind: p_kind, data: clone(p_data), created_at: now, updated_at: now }; demoCalc.push(r); const { member_id, ...out } = r; return out; }
    const r = demoCalc.find(c => c.id === p_id && c.member_id === m.id && c.kind === p_kind);
    if (!r) throw circleError('not_found');
    r.data = clone(p_data); r.updated_at = now; const { member_id, ...out } = r; return out;
  },
  circle_calc_delete({ p_code, p_device, p_id }) {
    const m = demoMember(p_code, p_device), i = demoCalc.findIndex(c => c.id === p_id && c.member_id === m.id);
    if (i < 0) return false; demoCalc.splice(i, 1); return true;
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
  },
  circle_set_pin({ p_code, p_device, p_pin }) {
    const m = demoMember(p_code, p_device);
    if (!/^[0-9]{6}$/.test(p_pin || '')) throw circleError('bad_pin');
    demoPins[m.id] = p_pin; return true;
  },
  circle_login({ p_username, p_pin, p_device }) {
    const w = demoWho({ p_username, p_pin: p_pin || '-', p_device }); if (w.error) return { error: w.error };
    try { demoMember(w.m.code, p_device); } catch (e) { return { error: e.reason, until: e.until }; }
    return { code: w.m.code, username: w.m.username };
  },
  circle_renewal(a) {
    const w = demoWho(a); if (w.error) return { error: w.error };
    const m = w.m, active = !!demoActive(m.id), mine = () => mem.circle_renewal_requests.filter(r => r.profile_id === m.id).sort((x, y) => toMs(y.createdAt) - toMs(x.createdAt));
    if (a.p_action === 'request') {
      if (active) return { error: 'still_active' };
      if (!mine().some(r => r.status === 'pending')) { mem.circle_renewal_requests.push({ id: 'local' + idn++, profile_id: m.id, status: 'pending', via: w.via, message: String(a.p_message || '').trim().slice(0, 300), decided_at: null, hidden: false, createdAt: Date.now() }); emit('circle_renewal_requests'); }
    }
    const last = mine()[0];
    return { username: m.username, avatar: m.avatar || '', active, ended_at: active ? null : demoEnded(m.id), has_pin: !!demoPins[m.id],
      request: last ? { status: last.status, created_at: iso(last.createdAt), decided_at: last.decided_at } : null };
  },
  /* admin */
  circle_admin_add_member({ p_name, p_username, p_note, p_max_devices, p_expires_at }) {
    const u = String(p_username).toLowerCase().trim();
    if (mem.circle_members.some(m => m.username.toLowerCase() === u)) throw new Error('duplicate key value violates unique constraint "circle_members_username_key"');
    const id = 'local' + idn++, code = demoNewCode(), on = Date.parse(p_expires_at) > Date.now();
    mem.circle_members.push({ id, name: String(p_name).trim(), username: u, code, note: p_note || '', avatar: '', max_devices: p_max_devices || 2, hidden: false, createdAt: Date.now() });
    mem.circle_memberships.push({ id: 'local' + idn++, profile_id: id, status: on ? 'active' : 'expired', starts_at: new Date(Math.min(Date.now(), Date.parse(p_expires_at) - 1000)).toISOString(), expires_at: p_expires_at, hidden: false, createdAt: Date.now() });
    emit('circle_members'); emit('circle_memberships'); return { id, code };
  },
  circle_admin_renew({ p_member, p_months }) {
    const cur = demoActive(p_member); let res;
    if (cur) { cur.expires_at = demoMonths(cur.expires_at, p_months || 1); emit('circle_memberships'); res = { code: mem.circle_members.find(m => m.id === p_member).code, expires_at: cur.expires_at, membership_id: cur.id, new_code: false, new_templates: 0 }; }
    else res = { ...demoStartMembership(p_member, p_months, true), new_code: true };
    mem.circle_renewal_requests.forEach(r => { if (r.profile_id === p_member && r.status === 'pending') { r.status = 'approved'; r.decided_at = new Date().toISOString(); } });
    emit('circle_renewal_requests'); return res;
  },
  circle_admin_approve_renewal({ p_request, p_months }) {
    const r = mem.circle_renewal_requests.find(x => x.id === p_request && x.status === 'pending'); if (!r) throw circleError('not_found');
    return demoCircle.circle_admin_renew({ p_member: r.profile_id, p_months });
  },
  circle_admin_reject_renewal({ p_request }) {
    const r = mem.circle_renewal_requests.find(x => x.id === p_request && x.status === 'pending'); if (!r) return false;
    r.status = 'rejected'; r.decided_at = new Date().toISOString(); emit('circle_renewal_requests'); return true;
  },
  circle_admin_set_access({ p_member, p_expires_at, p_on }) {
    let ms = demoActive(p_member) || mem.circle_memberships.filter(x => x.profile_id === p_member).sort((a, b) => Date.parse(b.expires_at) - Date.parse(a.expires_at))[0];
    const e = p_expires_at || (ms && ms.expires_at) || new Date().toISOString();
    if (!ms) { ms = { id: 'local' + idn++, profile_id: p_member, starts_at: new Date().toISOString(), hidden: false, createdAt: Date.now() }; mem.circle_memberships.push(ms); }
    ms.expires_at = e; ms.status = p_on && Date.parse(e) > Date.now() ? 'active' : 'expired';
    emit('circle_memberships'); return { status: ms.status, expires_at: ms.expires_at };
  },
  circle_admin_delete_profile({ p_member }) {
    mem.circle_renewal_requests = mem.circle_renewal_requests.filter(x => x.profile_id !== p_member);
    mem.circle_memberships = mem.circle_memberships.filter(x => x.profile_id !== p_member);
    mem.circle_devices = mem.circle_devices.filter(x => x.member_id !== p_member);
    for (const t of ['circle_posts', 'circle_comments', 'circle_reactions']) mem[t].forEach(x => { if (x.member_id === p_member) x.member_id = null; });
    delete demoPins[p_member];
    mem.circle_members = mem.circle_members.filter(x => x.id !== p_member);
    CIRCLE_TABLES.forEach(emit); return true;
  },
  circle_admin_reset_pin({ p_member }) { const had = !!demoPins[p_member]; delete demoPins[p_member]; return had; },
  circle_admin_pins() { demoExpireDue(); return Object.keys(demoPins); }
};
async function circleCall(fn, args) {
  if (mode === 'live') {
    let res;
    try { res = await sb.rpc(fn, args); } catch (e) { throw circleError('network'); }
    if (res.error) throw mapCircleError(res.error);
    if (res.data && res.data.error) throw circleError(res.data.error, res.data.until);
    return res.data;
  }
  await new Promise(r => setTimeout(r, 150));
  const out = clone(demoCircle[fn](args) ?? null);
  if (out && out.error) throw circleError(out.error, out.until);
  return out;
}
/* Admin-only community functions. Errors are passed on as they are (the admin page explains them). */
async function circleAdminCall(fn, args = {}) {
  if (mode === 'live') {
    const { data, error } = await sb.rpc(fn, args);
    if (error) throw error;
    CIRCLE_TABLES.forEach(refresh);
    return data;
  }
  return clone(demoCircle[fn](args) ?? null);
}
const circleAdmin = {
  addMember: (name, username, note, maxDevices, expiresAt) => circleAdminCall('circle_admin_add_member', { p_name: name, p_username: username, p_note: note || '', p_max_devices: maxDevices || 2, p_expires_at: expiresAt }),
  renew: (memberId, months = 1) => circleAdminCall('circle_admin_renew', { p_member: memberId, p_months: months }),
  approve: (requestId, months = 1) => circleAdminCall('circle_admin_approve_renewal', { p_request: requestId, p_months: months }),
  reject: requestId => circleAdminCall('circle_admin_reject_renewal', { p_request: requestId }),
  setAccess: (memberId, expiresAt, on) => circleAdminCall('circle_admin_set_access', { p_member: memberId, p_expires_at: expiresAt || null, p_on: !!on }),
  deleteProfile: memberId => circleAdminCall('circle_admin_delete_profile', { p_member: memberId }),
  resetPin: memberId => circleAdminCall('circle_admin_reset_pin', { p_member: memberId }),
  pins: () => circleAdminCall('circle_admin_pins'),
  /* Community activity log (newest first): { created_at, member_id, username, action: 'visit'|'download', item_id, item_title, via }. */
  activity: async (limit = 2000) => {
    if (mode === 'live') {
      const { data, error } = await sb.from('circle_activity').select('*').order('created_at', { ascending: false }).limit(limit);
      if (error) throw error;
      return data;
    }
    return clone(demoActivity.slice(0, limit));
  },
  clearActivity: async () => {
    if (mode === 'live') {
      const { error } = await sb.from('circle_activity').delete().gte('created_at', '1970-01-01');
      if (error) throw error;
      return;
    }
    demoActivity.length = 0;
  },
  /* One post picture, or null. Read on its own so the posts list stays light. */
  postImage: async postId => {
    if (mode === 'live') {
      const { data, error } = await sb.from('circle_post_images').select('image').eq('post_id', postId).maybeSingle();
      if (error) throw error;
      return data ? data.image : null;
    }
    return demoPostImages[postId] || null;
  }
};
const who = code => ({ p_code: memberCode(code), p_device: deviceId() });
const circle = {
  load: code => circleCall('circle_load', who(code)),
  post: (code, category, body, image) => circleCall('circle_post', { ...who(code), p_category: category, p_body: body, p_image: image || '' }),
  postImage: (code, postId) => circleCall('circle_post_image', { ...who(code), p_post: postId }),
  comment: (code, postId, body) => circleCall('circle_comment', { ...who(code), p_post: postId, p_body: body }),
  react: (code, type, id, emoji) => circleCall('circle_react', { ...who(code), p_type: type, p_id: id, p_emoji: emoji }),
  setAvatar: (code, avatar) => circleCall('circle_set_avatar', { ...who(code), p_avatar: avatar }),
  deleteMine: (code, type, id) => circleCall('circle_delete_mine', { ...who(code), p_type: type, p_id: id }),
  setPin: (code, pin) => circleCall('circle_set_pin', { ...who(code), p_pin: String(pin || '') }),
  /* Activity log for the admin: action 'visit', or 'download' with the template id and via 'canva' | 'drive' | 'picture'. */
  track: (code, action, itemId, via) => circleCall('circle_track', { ...who(code), p_action: action, p_item: itemId || null, p_via: via || '' }),
  /* Cost Calculator: the member's own saved order costings and spending records. */
  calcList: code => circleCall('circle_calc_list', who(code)),
  calcSave: (code, kind, id, data) => circleCall('circle_calc_save', { ...who(code), p_kind: kind, p_id: id || null, p_data: data }),
  calcDelete: (code, id) => circleCall('circle_calc_delete', { ...who(code), p_id: id }),
  /* Username + PIN -> { code } when the membership is active. */
  login: (username, pin) => circleCall('circle_login', { p_username: String(username || '').trim(), p_pin: String(pin || ''), p_device: deviceId() }),
  /* action: 'status' or 'request'. proof: { code } or { username, pin } or { username } (this device). */
  renewal: (action, proof = {}, message = '') => circleCall('circle_renewal', { p_action: action, p_code: memberCode(proof.code || ''), p_username: String(proof.username || '').trim(),
    p_pin: String(proof.pin || ''), p_device: deviceId(), p_message: String(message || '') })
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
  ADMIN_EMAIL, DEFAULT_SETTINGS, BANNER_DESIGNS, XMAS_THEMES, THEME_SEASONS, themeSeason, themeCss, themeActive, DEFAULT_CONTENT, DEFAULT_FAQS, FIND_CATEGORIES, CAT_ICONS, catIconKey, catIconSvg,
  isConfigured, getMode, connect, watch, add, update, remove,
  watchSettings, cachedSettings, cachedList, saveSettings, onStatus, watchNewVersion, upload, vote, pollCounts, resetPoll, idphoto, trackVisit, markMyVisits, emailAction, plannerOpen, plannerSave, plannerDelete, plannerReceipts, plannerReceiptSave, plannerReceiptDelete, plannerCounts, plannerRequest, plannerClaim, addReturning, visitStats, toolPing, toolStats, viewTemplate, downloadStats, popularTemplates, lookupOrder, placeOrder, receiptUrl, removeReceipt, usdRateOf, toUsd, fetchUsdRate, uploadPaid, getFiles, allFiles, saveFiles, onUser, login, logout, resetPassword, setPassword,
  esc, safeUrl, safeImg, perfectForParts, perfectForHtml,
  DEFAULT_CIRCLE, REACTIONS, AVATARS, avatarSrc, circle, circleAdmin, newMemberCode, memberCode, videoEmbed, richText
};
})();
