// "Para Ikaw ay Makatulog Agad" — 2D cartoon, 1080x1920, draw(t) is deterministic.
const W = 1080, H = 1920;
const OUT = '#2A1B14';
const PJ = '#6CC79A';
let ctx;
let ENV = { nar: [], ton: [] };

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const outBack = t => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function envAt(arr, t) { const i = Math.floor(t * 30); return arr[i] || 0; }

// ---------- caption timing (measured from the voiceover) ----------
const CHUNKS = [
  [0.12, 1.58, 'Hindi ka ba makatulog sa gabi?', 'n'],
  [2.23, 2.83, "Subukan mo 'to.", 'n'],
  [3.30, 5.72, "Gagana 'to sa loob lang ng isang minuto.", 'n'],
  [6.43, 6.69, 'Una.', 'n'],
  [7.24, 9.03, 'Painitin ang isang basong gatas,', 'n'],
  [9.36, 11.04, 'at inumin nang dahan-dahan.', 'n'],
  [11.78, 12.23, 'Pangalawa.', 'n'],
  [12.67, 14.03, 'Ilagay ang cellphone mo...', 'n'],
  [14.55, 15.47, 'sa kabilang kwarto.', 'n'],
  [16.11, 16.53, 'Pangatlo.', 'n'],
  [16.99, 18.05, 'Patayin ang ilaw...', 'n'],
  [18.37, 19.80, 'at humiga nang maayos.', 'n'],
  [20.43, 20.84, 'Pang-apat...', 'n'],
  [21.37, 22.60, 'huminga nang malalim...', 'n'],
  [23.30, 23.83, 'isa...', 'n'],
  [25.04, 25.61, 'dalawaaa...', 'n'],
  [26.40, 27.67, 'At para ikaw ay...', 'n'],
  [27.87, 28.66, 'makatulog...', 'drip'],
  [29.27, 29.58, 'a...', 'drip'],
  [30.05, 30.20, 'g...', 'drip'],
  [33.14, 33.48, 'Kuya?', 't'],
  [34.04, 34.37, 'Kuya,', 't'],
  [34.68, 35.43, "ano'ng pang-lima?", 't'],
  [36.31, 36.60, 'HOY!', 'shout'],
  [37.05, 38.35, 'GISING!', 'shout'],
  [38.86, 39.10, 'HA?!', 'n'],
];
const syl = w => { const m = w.toLowerCase().replace(/[^a-z]/g, '').match(/[aeiou]+/g); return Math.max(1, m ? m.length : 1); };
const WORDS = [];
CHUNKS.forEach(([a, b, text, kind], ci) => {
  const ws = text.split(' ');
  const tot = ws.reduce((s, w) => s + syl(w), 0);
  let acc = 0;
  ws.forEach(w => { WORDS.push({ w, t0: a + (b - a) * acc / tot, kind, ci }); acc += syl(w); });
});
WORDS.forEach((w, i) => {
  const next = WORDS[i + 1];
  const chunkEnd = CHUNKS[w.ci][1] + 0.45;
  w.t1 = next ? Math.min(next.t0, Math.max(chunkEnd, w.t0 + 0.25)) : w.t0 + 0.9;
});

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fs(fill, lw = 8, stroke = OUT) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); } }
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); }
function line(pts, lw = 8, col = OUT) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function rand(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function star(x, y, r, a) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#FFF6C9'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr2 = i % 2 ? r * .35 : r; const an = i * Math.PI / 4; ctx.lineTo(x + Math.cos(an) * rr2, y + Math.sin(an) * rr2); } ctx.closePath(); ctx.fill(); ctx.restore(); }

// ---------- Tonyo ----------
// head-local units: face radius 100
function head(o) {
  const { x, y, s = 1, rot = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const lw = 7;
  // ears
  circ(-99, 18, 21); fs('#C98A5A', lw); circ(99, 18, 21); fs('#C98A5A', lw);
  // face (slightly egg-shaped)
  ell(0, 4, 102, 108); fs('#D9A06B', lw);
  // cheeks
  ctx.globalAlpha = .55; ell(-60, 42, 20, 12); ctx.fillStyle = '#E8736A'; ctx.fill(); ell(60, 42, 20, 12); ctx.fill(); ctx.globalAlpha = 1;
  // hair: fluffy curls + one curl sticking up
  const curls = [[-96, -12, 30], [-104, -48, 36], [-86, -86, 40], [-50, -112, 44], [-6, -124, 46], [40, -116, 44], [80, -92, 40], [102, -54, 36], [98, -14, 30], [-40, -86, 36], [10, -92, 38], [52, -82, 34]];
  ctx.beginPath(); curls.forEach(([cx, cy, r]) => { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); });
  ctx.lineWidth = lw * 2; ctx.strokeStyle = OUT; ctx.stroke();
  ctx.beginPath(); curls.forEach(([cx, cy, r]) => { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); });
  ctx.fillStyle = '#3B2418'; ctx.fill();
  [[-70, -96], [-20, -112], [30, -104], [74, -78], [-92, -40], [96, -40]].forEach(([cx, cy]) => { ctx.beginPath(); ctx.arc(cx, cy, 16, 3.6, 5.6); ctx.lineWidth = 5; ctx.strokeStyle = '#6A4330'; ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(-6, -166); ctx.bezierCurveTo(-10, -205, 40, -215, 34, -186); ctx.bezierCurveTo(30, -168, 8, -176, 14, -190); ctx.lineWidth = 9; ctx.strokeStyle = '#3B2418'; ctx.stroke();
  // thick eyebrows + little nose
  if (o.eyes !== 'angry' && o.eyes !== 'hopeful') { line([-58, -36, -20, -40], 11, '#3B2418'); line([20, -40, 58, -36], 11, '#3B2418'); }
  ctx.beginPath(); ctx.arc(0, 30, 9, .1 * Math.PI, .9 * Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = '#8A5633'; ctx.stroke();
  // eyes
  const eyes = o.eyes || 'wide', blink = clamp(o.blink || 0), lk = o.look || [0, 0];
  [-1, 1].forEach(sd => {
    const ex = sd * 38, ey = 4;
    ctx.save(); ctx.translate(ex, ey);
    if (eyes === 'closed' || blink > .85) { line([-20, 2, 0, 10, 20, 2], 6); }
    else if (eyes === 'happy') { line([-18, 8, 0, -8, 18, 8], 6); }
    else {
      ctx.scale(1, 1 - blink);
      const r = eyes === 'hopeful' ? 27 : eyes === 'angry' ? 22 : 26;
      circ(0, 0, r); fs('#FFFFFF', 6);
      const pr = eyes === 'hopeful' ? 17 : 8;
      circ(lk[0] * (r - pr - 3), lk[1] * (r - pr - 3), pr); ctx.fillStyle = '#1D1623'; ctx.fill();
      if (eyes === 'hopeful') { circ(lk[0] * 7 - 6, lk[1] * 7 - 7, 6); ctx.fillStyle = '#fff'; ctx.fill(); circ(lk[0] * 7 + 6, lk[1] * 7 + 6, 3); ctx.fill(); }
    }
    ctx.restore();
    if (o.bags !== false && eyes !== 'happy') { ctx.beginPath(); ctx.arc(ex, ey + 22, 20, .15 * Math.PI, .85 * Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = '#9B7BB8'; ctx.stroke(); ctx.beginPath(); ctx.arc(ex, ey + 30, 16, .2 * Math.PI, .8 * Math.PI); ctx.lineWidth = 4; ctx.strokeStyle = '#B9A0CF'; ctx.stroke(); }
    if (eyes === 'angry') line([ex - sd * 26, ey - 40, ex + sd * 20, ey - 26], 9);
    if (eyes === 'hopeful') { ctx.beginPath(); ctx.arc(ex, ey - 30, 20, 1.15 * Math.PI, 1.85 * Math.PI); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke(); }
    if (eyes === 'wide' && o.brows) line([ex - 18, ey - 42, ex + 18, ey - 42], 7);
  });
  // tears
  if (o.tears) {
    const tt = o.tears;
    [-1, 1].forEach(sd => { for (let k = 0; k < 2; k++) { const ph = (tt * 1.6 + k * .5) % 1; ell(sd * 42 + sd * 6, 40 + ph * 70, 7, 11); ctx.fillStyle = '#7CC8FF'; ctx.globalAlpha = 1 - ph; ctx.fill(); ctx.globalAlpha = 1; } });
  }
  // sweat
  if (o.sweat) { ctx.beginPath(); ctx.moveTo(92, -40); ctx.quadraticCurveTo(104, -12, 92, -4); ctx.quadraticCurveTo(80, -12, 92, -40); fs('#8FD3FF', 4); }
  // mouth
  const m = o.mouth || 'flat', open = clamp(o.open || 0);
  ctx.save(); ctx.translate(0, 58);
  if (m === 'flat') line([-14, 0, 14, 0], 6);
  else if (m === 'smile') { ctx.beginPath(); ctx.arc(0, -8, 18, .2 * Math.PI, .8 * Math.PI); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); }
  else if (m === 'wobble') line([-20, 4, -10, -2, 0, 4, 10, -2, 20, 4], 6);
  else if (m === 'sad') { ctx.beginPath(); ctx.arc(0, 14, 16, 1.2 * Math.PI, 1.8 * Math.PI); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); }
  else if (m === 'talk') { const h = 4 + open * 20; ell(0, 2, 10 + open * 6, h); fs('#7A2E2E', 5); }
  else if (m === 'shout') { const h = 16 + open * 26; ctx.beginPath(); ctx.ellipse(0, 6, 30 + open * 6, h, 0, 0, Math.PI * 2); fs('#6B1F24', 6); ell(0, 6 + h * .55, 16, h * .35); ctx.fillStyle = '#F07C86'; ctx.fill(); }
  else if (m === 'o') { ell(0, 4, 12, 15); fs('#6B1F24', 5); }
  ctx.restore();
  ctx.restore();
}

function pajamaTorso(x, y, s, w = 150, h = 170) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-w / 2, 0, w, h, 40); fs(PJ, 7);
  ctx.save(); rr(-w / 2, 0, w, h, 40); ctx.clip();
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 8; j++) { circ(i * 34 + (j % 2) * 17, 22 + j * 34, 7); ctx.fillStyle = '#EFFFF5'; ctx.fill(); }
  ctx.restore(); rr(-w / 2, 0, w, h, 40); fs(null, 7);
  // collar
  ctx.beginPath(); ctx.moveTo(-30, 2); ctx.lineTo(0, 34); ctx.lineTo(30, 2); fs('#FFFFFF', 6);
  ctx.restore();
}
function arm(x1, y1, x2, y2, s = 1) {
  line([x1, y1, x2, y2], 38 * s, OUT); line([x1, y1, x2, y2], 26 * s, PJ);
  circ(x2, y2, 17 * s); fs('#D9A06B', 6 * s);
}

// ---------- props ----------
function phone(x, y, s, rot = 0, glow = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-34, -60, 68, 120, 14); fs('#2B2E3D', 6);
  rr(-26, -48, 52, 92, 6); fs(glow ? '#8FE3FF' : '#33384C', 0);
  if (glow) { circ(0, -6, 12); ctx.fillStyle = '#FF7AA8'; ctx.fill(); line([-14, 18, 14, 18], 5, '#fff'); line([-10, 30, 10, 30], 5, '#fff'); }
  ctx.restore();
}
function milkGlass(x, y, s, rot = 0, level = 1, t = 0, steam = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // steam
  if (steam > 0) for (let k = 0; k < 3; k++) {
    const ph = (t * .6 + k / 3) % 1; ctx.globalAlpha = steam * (1 - ph) * .8;
    ctx.beginPath(); const sx = (k - 1) * 22; ctx.moveTo(sx, -80 - ph * 90);
    ctx.bezierCurveTo(sx + 18, -100 - ph * 90, sx - 18, -120 - ph * 90, sx, -150 - ph * 90);
    ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.beginPath(); ctx.moveTo(-50, -80); ctx.lineTo(-40, 80); ctx.lineTo(40, 80); ctx.lineTo(50, -80); ctx.closePath();
  ctx.save(); ctx.clip(); const top = lerp(76, -62, level); ctx.fillStyle = '#FFF8EC'; ctx.fillRect(-60, top, 120, 200); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-50, -80); ctx.lineTo(-40, 80); ctx.lineTo(40, 80); ctx.lineTo(50, -80); ctx.closePath();
  ctx.fillStyle = 'rgba(200,235,255,.25)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = OUT; ctx.stroke();
  line([-30, -60, -24, 50], 6, 'rgba(255,255,255,.8)');
  ctx.restore();
}
function clockFace(x, y, s, txt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-95, -48, 190, 96, 20); fs('#3A2F2A', 7);
  rr(-80, -34, 160, 68, 10); fs('#12161F', 0);
  ctx.fillStyle = '#FF4D5E'; ctx.font = '900 54px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#FF4D5E'; ctx.shadowBlur = 14; ctx.fillText(txt, 0, 3); ctx.shadowBlur = 0;
  ctx.restore();
}

// ---------- backgrounds ----------
function bedroomTop(t, dark = 1) {
  // floor planks
  ctx.fillStyle = '#9A6A45'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { line([i * 100 + 20, 0, i * 100 + 20, H], 4, '#7E5537'); for (let j = 0; j < 4; j++) { const yy = (rand(i * 7 + j) * H); line([i * 100 + 20, yy, i * 100 + 120, yy], 3, '#7E5537'); } }
  // rug
  rr(150, 1520, 780, 330, 60); fs('#D86A5B', 7); rr(185, 1555, 710, 260, 44); fs(null, 5, '#F2B47A');
  // nightstand + clock
  rr(40, 330, 250, 250, 24); fs('#B9814F', 7); rr(62, 352, 206, 206, 16); fs('#C9925E', 5);
  clockFace(165, 455, .95, clockText(t));
  // bed
  rr(250, 260, 580, 1370, 36); fs('#7B4A2F', 8); // frame
  rr(262, 250, 556, 110, 28); fs('#5E3720', 8);  // headboard
  rr(280, 380, 520, 1220, 26); fs('#EAF0FA', 7);  // sheet
  // pillow
  rr(330, 420, 420, 260, 80); fs('#FFFFFF', 7); line([360, 450, 380, 470], 5, '#D5DDEA'); line([720, 650, 700, 630], 5, '#D5DDEA');
  // moonlight patch
  ctx.save(); ctx.globalAlpha = .18 * dark; ctx.fillStyle = '#D8E8FF'; ctx.beginPath(); ctx.moveTo(860, 900); ctx.lineTo(1080, 820); ctx.lineTo(1080, 1250); ctx.lineTo(880, 1330); ctx.closePath(); ctx.fill(); ctx.restore();
}
function blanket(y0, hump = 0) {
  ctx.save();
  ctx.beginPath(); ctx.moveTo(268, y0 + 20); ctx.quadraticCurveTo(540, y0 - 20 - hump * 30, 812, y0 + 20); ctx.lineTo(812, 1610); ctx.lineTo(268, 1610); ctx.closePath(); fs('#5566CF', 8);
  ctx.clip();
  for (let i = 0; i < 18; i++) star(300 + rand(i) * 480, y0 + 60 + rand(i + 40) * (1500 - y0), 16, .9);
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(268, y0 + 20); ctx.quadraticCurveTo(540, y0 - 20 - hump * 30, 812, y0 + 20); ctx.lineTo(812, y0 + 70); ctx.quadraticCurveTo(540, y0 + 30 - hump * 30, 268, y0 + 70); ctx.closePath(); fs('#F4F1E6', 7);
}
function nightOverlay(a) { ctx.fillStyle = `rgba(16,22,58,${a})`; ctx.fillRect(0, 0, W, H); }
function clockText(t) { return t < 30.4 ? '2:47' : '2:48'; }

function bedroomFront(t, lit = 0) {
  ctx.fillStyle = lit ? '#E9B97C' : '#28356B'; ctx.fillRect(0, 0, W, 1500);
  // wall pattern
  ctx.globalAlpha = .12; for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) { circ(60 + i * 125 + (j % 2) * 60, 60 + j * 120, 8); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.globalAlpha = 1;
  // window
  rr(640, 230, 330, 380, 20); fs('#5E3B26', 9); rr(665, 255, 280, 330, 10); fs('#0F1838', 0);
  circ(860, 350, 50); ctx.fillStyle = '#FFF2B8'; ctx.fill(); circ(882, 336, 44); ctx.fillStyle = '#0F1838'; ctx.fill();
  for (let i = 0; i < 6; i++) star(690 + rand(i + 3) * 240, 280 + rand(i + 9) * 260, 10, .5 + .5 * Math.sin(t * 3 + i));
  line([805, 255, 805, 585], 8, '#5E3B26'); line([665, 420, 945, 420], 8, '#5E3B26');
  // poster
  rr(110, 300, 230, 290, 10); fs('#F7E3B5', 7); circ(225, 410, 60); fs('#F2A541', 6); line([150, 520, 300, 520], 8, '#C96F3B'); line([170, 552, 280, 552], 8, '#C96F3B');
  // floor
  ctx.fillStyle = '#7E5537'; ctx.fillRect(0, 1500, W, 420); line([0, 1500, W, 1500], 8);
}
function bedBack(y) { rr(90, y - 260, 900, 120, 40); fs('#5E3720', 8); }
function bedFront(y = 1240, back = true) {
  if (back) bedBack(y);
  rr(110, y - 40, 860, 210, 30); fs('#EAF0FA', 8); // mattress
  rr(110, y - 40, 860, 70, 30); fs('#5566CF', 8); // blanket edge
  rr(90, y + 150, 900, 70, 20); fs('#7B4A2F', 8);
  rr(120, y + 210, 50, 80, 10); fs('#5E3720', 7); rr(910, y + 210, 50, 80, 10); fs('#5E3720', 7);
}

function kitchen(t) {
  ctx.fillStyle = '#2E8C8C'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .18; for (let i = 0; i < 10; i++) for (let j = 0; j < 14; j++) { rr(i * 110 + 5, j * 110 + 5, 100, 100, 10); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); } ctx.globalAlpha = 1;
  // cabinets
  rr(60, 150, 420, 300, 16); fs('#E8C291', 8); line([270, 150, 270, 450], 7); circ(250, 300, 10); fs(OUT, 0); circ(290, 300, 10); fs(OUT, 0);
  // fridge
  rr(740, 160, 300, 900, 30); fs('#EDF3F7', 8); line([740, 480, 1040, 480], 7); line([780, 260, 780, 400], 10); line([780, 540, 780, 720], 10);
  // pendant lamp
  line([420, 0, 420, 120], 6); ctx.beginPath(); ctx.moveTo(340, 190); ctx.lineTo(500, 190); ctx.lineTo(450, 120); ctx.lineTo(390, 120); ctx.closePath(); fs('#F4C542', 7);
  ctx.save(); ctx.globalAlpha = .13; ctx.beginPath(); ctx.moveTo(350, 190); ctx.lineTo(490, 190); ctx.lineTo(720, 1300); ctx.lineTo(120, 1300); ctx.closePath(); ctx.fillStyle = '#FFF4C2'; ctx.fill(); ctx.restore();
}
function counterFront() { rr(-20, 1250, 1120, 120, 16); fs('#C98A55', 8); ctx.fillStyle = '#8C5A36'; ctx.fillRect(0, 1370, W, 560); line([0, 1370, W, 1370], 8); for (let i = 1; i < 4; i++) line([i * 270, 1370, i * 270, H], 7); }

function hallway(t) {
  ctx.fillStyle = '#C98F6B'; ctx.fillRect(0, 0, W, 1500);
  ctx.globalAlpha = .15; for (let i = 0; i < 12; i++) line([i * 100, 0, i * 100, 1500], 30, '#fff'); ctx.globalAlpha = 1;
  ctx.fillStyle = '#7E5537'; ctx.fillRect(0, 1500, W, 420); line([0, 1500, W, 1500], 8);
  // picture frame
  rr(90, 330, 220, 170, 10); fs('#F4E6C8', 8); ctx.beginPath(); ctx.moveTo(110, 480); ctx.lineTo(180, 390); ctx.lineTo(230, 450); ctx.lineTo(260, 420); ctx.lineTo(290, 480); ctx.closePath(); fs('#6FB06A', 5);
}

// ---------- captions ----------
function drawWordAt(word, x, y, size, fill, k, pop, extra) {
  ctx.save(); ctx.translate(x, y);
  const sc = lerp(.6, 1, outBack(pop)); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  if (extra && extra.drip) {
    // letters sag and fall as the narrator falls asleep
    const chars = [...word]; const widths = chars.map(c => ctx.measureText(c).width); const tw = widths.reduce((a, b) => a + b, 0);
    let cx = -tw / 2;
    chars.forEach((c, i) => {
      const fall = extra.drip(i, chars.length);
      ctx.save(); ctx.translate(cx + widths[i] / 2, fall.dy); ctx.rotate(fall.rot); ctx.globalAlpha = fall.a;
      ctx.lineWidth = size * .2; ctx.strokeStyle = '#151018'; ctx.strokeText(c, 0, 0); ctx.fillStyle = fill; ctx.fillText(c, 0, 0);
      ctx.restore(); cx += widths[i];
    });
  } else {
    ctx.lineWidth = size * .2; ctx.strokeStyle = '#151018'; ctx.strokeText(word, 0, 0);
    ctx.fillStyle = fill; ctx.fillText(word, 0, 0);
  }
  ctx.restore();
}
function captions(t) {
  const w = WORDS.find(w => t >= w.t0 && t < w.t1);
  if (!w) return;
  const pop = prog(t, w.t0, w.t0 + .12);
  let size = 104, fill = '#FFFFFF', y = 1330, x = W / 2, extra = null;
  if (w.kind === 't') { fill = '#FFD84D'; size = 96; }
  if (w.kind === 'shout') { fill = '#FF5A4E'; size = 150; x += Math.sin(t * 90) * 8; y = 1310; }
  if (w.w === 'HA?!') { size = 150; fill = '#FFFFFF'; }
  if (w.kind === 'drip') {
    const p = prog(t, w.t0, w.t1);
    extra = { drip: (i, n) => { const d = clamp(p * 1.6 - i / n * .6); return { dy: d * d * (220 + i * 30), rot: d * (rand(i) - .5) * 1.2, a: 1 - clamp(d * 1.2 - .5) }; } };
    fill = '#E7E3FF';
  }
  // soften big captions when they would shrink to fit
  ctx.font = `900 ${size}px Inter`; const tw = ctx.measureText(w.w).width; if (tw > 940) size *= 940 / tw;
  drawWordAt(w.w, x, y, size, fill, 0, pop, extra);
}

// tag label like "MAINIT-INIT"
function tag(text, x, y, a, pointLeft = true) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); const s = lerp(.5, 1, outBack(a)); ctx.scale(s, s);
  ctx.font = '900 44px Inter'; const tw = ctx.measureText(text).width + 44;
  ctx.beginPath(); if (pointLeft) { ctx.moveTo(-24, 0); ctx.lineTo(0, -34); ctx.lineTo(tw, -34); ctx.lineTo(tw, 34); ctx.lineTo(0, 34); } else { ctx.moveTo(tw + 24, 0); ctx.lineTo(tw, -34); ctx.lineTo(0, -34); ctx.lineTo(0, 34); ctx.lineTo(tw, 34); }
  ctx.closePath(); fs('#FFD84D', 6, '#151018');
  ctx.fillStyle = '#151018'; ctx.textBaseline = 'middle'; ctx.fillText(text, 22, 3);
  ctx.restore();
}
function stepBadge(n, t, t0) {
  const a = prog(t, t0, t0 + .25); if (a <= 0) return;
  ctx.save(); ctx.translate(150, 230); ctx.scale(outBack(a), outBack(a)); ctx.rotate(-.08);
  circ(0, 0, 82); fs('#FFD84D', 9, '#151018');
  ctx.font = '900 104px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#151018'; ctx.fillText(String(n), 0, 6);
  ctx.restore();
}
function zzz(t, t0, x0, y0, big = 1, alpha = 1) {
  for (let k = 0; k < 4; k++) {
    const ph = ((t - t0) * .45 + k / 4); if (t < t0 + k * .5) continue; const p = ph % 1;
    ctx.save(); ctx.globalAlpha = alpha * Math.sin(p * Math.PI);
    ctx.translate(x0 - p * 220 + Math.sin(p * 9 + k) * 20, y0 + p * 260); ctx.rotate(-.2);
    ctx.font = `900 ${Math.round((60 + k % 2 * 30) * big)}px Inter`; ctx.textAlign = 'center';
    ctx.lineWidth = 12; ctx.strokeStyle = '#151018'; ctx.strokeText('Z', 0, 0); ctx.fillStyle = '#C9D4FF'; ctx.fillText('Z', 0, 0);
    ctx.restore();
  }
}

// ---------- scenes ----------
function sceneA(t) { // 0 - 2.1 lying awake (top view)
  ctx.save(); const z = lerp(1, 1.08, ease(prog(t, 0, 2.1))); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700);
  bedroomTop(t); blanket(760, 0);
  pajamaTorso(540, 690, 1.1, 170, 90);
  const blink = (t > 1.0 && t < 1.18) ? Math.sin(prog(t, 1.0, 1.18) * Math.PI) : 0;
  head({ x: 540, y: 560, s: 1.25, eyes: 'wide', blink, mouth: 'flat', look: [0, 0] });
  nightOverlay(.35);
  ctx.restore();
}
function sceneA2(t) { // 2.1 - 6.3 sitting up, turns to camera hopeful
  bedroomFront(t, 0);
  const p = ease(prog(t, 2.1, 2.45));
  const y = lerp(1150, 760, p);
  bedBack(1250);
  pajamaTorso(540, y + 150, 1.5);
  arm(455, y + 230, 380, y + 430); arm(625, y + 230, 700, y + 430);
  const bounce = Math.sin(prog(t, 3.3, 3.7) * Math.PI) * 18;
  head({ x: 540, y: y - bounce, s: 1.75, eyes: t > 3.0 ? 'hopeful' : 'wide', mouth: t > 3.3 ? 'smile' : 'flat', look: [0, 0] });
  bedFront(1250, false);
  nightOverlay(.28);
  // badge
  const a = prog(t, 3.30, 3.55);
  if (a > 0) {
    ctx.save(); ctx.translate(540, 300); ctx.rotate(-.05 + Math.sin(t * 3) * .02); const s = outBack(a); ctx.scale(s, s);
    rr(-400, -80, 800, 160, 40); fs('#FFD84D', 10, '#151018');
    ctx.font = '900 62px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#151018'; ctx.fillText('1-MINUTE SLEEP HACK', 0, 6);
    ctx.restore();
    star(200, 200, 30, Math.abs(Math.sin(t * 4))); star(900, 420, 24, Math.abs(Math.cos(t * 4)));
  }
}
function sceneB(t) { // 6.3 - 11.5 warm milk
  kitchen(t);
  const sip = prog(t, 9.6, 11.2);
  const lift = ease(prog(t, 9.4, 9.8)) * (1 - ease(prog(t, 11.15, 11.45)));
  const hy = 680;
  pajamaTorso(540, hy + 175, 1.6);
  // glass position: on counter then lifted to mouth
  const gx = lerp(740, 620, lift), gy = lerp(1150, hy + 150, lift), grot = lerp(0, -.75, lift * ease(prog(t, 9.7, 10.0)));
  arm(645, hy + 270, gx - 40, gy + 40);
  arm(435, hy + 270, 400, 1230);
  head({ x: 540, y: hy, s: 1.8, eyes: lift > .5 ? 'happy' : 'wide', mouth: lift > .5 ? 'o' : 'flat', look: [.6, .5] });
  milkGlass(gx, gy, 1.35, grot, 1 - sip * .85, t, 1 - lift);
  counterFront();
  tag('MAINIT-INIT', 300, 1060, prog(t, 8.3, 8.55) * (1 - prog(t, 9.3, 9.45)), false);
  if (lift > .5) { ctx.save(); ctx.globalAlpha = .8; ell(540, hy + 115, 30, 9); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); }
  stepBadge(1, t, 6.43);
}
function sceneC(t) { // 11.5 - 15.9 phone goes to the other room
  hallway(t);
  // doorway into other room
  const dx = 640, dw = 330, dy = 560, dh = 940;
  rr(dx - 20, dy - 20, dw + 40, dh + 20, 10); fs('#6B4228', 9);
  ctx.fillStyle = '#1C2140'; ctx.fillRect(dx, dy, dw, dh);
  // small table inside the other room
  rr(dx + 90, dy + 560, 150, 24, 6); fs('#A87449', 6); line([dx + 110, dy + 584, dx + 110, dy + 720], 10); line([dx + 220, dy + 584, dx + 220, dy + 720], 10);
  const placed = t > 15.0;
  if (placed) phone(dx + 165, dy + 520, .7, 0, 1);
  // door closes (swings) 15.05 - 15.3
  const close = ease(prog(t, 15.05, 15.3));
  if (close > 0) { ctx.save(); const ww = dw * close; rr(dx, dy, ww, dh, 6); fs('#9C6440', 8); if (close > .5) { circ(dx + ww - 40, dy + 480, 14); fs('#F4C542', 5); rr(dx + 30, dy + 60, ww - 60, 300, 10); fs(null, 6); rr(dx + 30, dy + 420 + 60, ww - 60, 300, 10); fs(null, 6); } ctx.restore(); }
  // Tonyo walks: hug (12.0-14.5) -> to door (14.5-14.9) -> back (15.0-15.4)
  const toDoor = ease(prog(t, 14.45, 14.85)) * (1 - ease(prog(t, 15.0, 15.4)));
  const x = lerp(330, 560, toDoor), y = 820 + Math.abs(Math.sin(t * 9)) * 10 * (toDoor > 0 && toDoor < 1 ? 1 : 0);
  // legs
  line([x - 40, y + 360, x - 40, y + 640], 46); line([x - 40, y + 360, x - 40, y + 640], 32, PJ);
  line([x + 40, y + 360, x + 40, y + 640], 46); line([x + 40, y + 360, x + 40, y + 640], 32, PJ);
  ell(x - 46, y + 660, 44, 22); fs('#D9A06B', 6); ell(x + 46, y + 660, 44, 22); fs('#D9A06B', 6);
  pajamaTorso(x, y + 150, 1.3);
  const hugging = !placed && t < 14.6;
  const crying = t > 12.6 && t < 15.6;
  if (hugging) {
    const sway = Math.sin(t * 5) * .1;
    phone(x, y + 290, 1.05, sway, 1);
    arm(x - 80, y + 210, x - 20, y + 300); arm(x + 80, y + 210, x + 20, y + 300);
    const kiss = t > 13.2 && t < 13.7;
    head({ x, y: y + (kiss ? 20 : 0), s: 1.45, eyes: 'closed', tears: crying ? t : 0, mouth: kiss ? 'o' : 'wobble', rot: sway * .6 });
  } else if (!placed) {
    phone(x + 150, y + 220, .95, 0, 1);
    arm(x + 80, y + 210, x + 150, y + 260); arm(x - 80, y + 210, x - 110, y + 380);
    head({ x, y, s: 1.45, eyes: 'closed', tears: t, mouth: 'wobble' });
  } else {
    arm(x + 80, y + 210, x + 120, y + 380); arm(x - 80, y + 210, x - 120, y + 380);
    head({ x, y, s: 1.45, eyes: 'closed', tears: crying ? t : 0, mouth: 'wobble' });
  }
  if (close >= 1) { ctx.save(); ctx.globalAlpha = prog(t, 15.35, 15.55); ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#151018'; ctx.strokeText('bye...', 805, 470); ctx.fillStyle = '#fff'; ctx.fillText('bye...', 805, 470); ctx.restore(); }
  stepBadge(2, t, 11.78);
}
function sceneD1(t) { // 15.9 - 18.3 light switch
  const off = t > 16.99;
  bedroomFront(t, off ? 0 : 1);
  // switch plate
  rr(780, 760, 110, 170, 18); fs('#F5F1E8', 7); rr(812, 800, 46, 90, 10); fs('#D8D2C4', 5);
  ctx.save(); rr(816, off ? 846 : 804, 38, 40, 8); fs('#ffffff', 5); ctx.restore();
  const x = 470, y = 760;
  pajamaTorso(x, y + 150, 1.35);
  const reach = ease(prog(t, 16.3, 16.9));
  arm(x + 90, y + 220, lerp(x + 140, 835, reach), lerp(y + 400, off ? 880 : 840, reach));
  arm(x - 90, y + 220, x - 130, y + 400);
  head({ x, y, s: 1.5, eyes: 'wide', mouth: 'flat', look: [.8, .2] });
  if (off) { nightOverlay(.72); // glowing eyes in the dark
    ctx.save(); ctx.globalAlpha = .9; [-1, 1].forEach(sd => { circ(x + sd * 57, y + 12, 34); ctx.fillStyle = 'rgba(255,255,230,.12)'; ctx.fill(); }); ctx.restore();
    head({ x, y, s: 1.5, eyes: 'wide', mouth: 'flat', look: [0, 0], bags: false }); nightOverlay(.55);
    [-1, 1].forEach(sd => { circ(x + sd * 57, y + 12, 36); ctx.fillStyle = '#FFFFFF'; ctx.fill(); circ(x + sd * 57, y + 12, 12); ctx.fillStyle = '#1D1623'; ctx.fill(); });
  }
  stepBadge(3, t, 16.11);
}
function bodyTop(y, s = 1) { // lying body seen from above
  ctx.save(); ctx.translate(540, y); ctx.scale(s, s);
  // legs
  line([-40, 360, -40, 720], 70); line([-40, 360, -40, 720], 56, PJ);
  line([40, 360, 40, 720], 70); line([40, 360, 40, 720], 56, PJ);
  ell(-40, 740, 34, 26); fs('#D9A06B', 6); ell(40, 740, 34, 26); fs('#D9A06B', 6);
  // arms straight like a plank
  line([-110, 140, -110, 390], 44); line([-110, 140, -110, 390], 30, PJ); circ(-110, 400, 20); fs('#D9A06B', 6);
  line([110, 140, 110, 390], 44); line([110, 140, 110, 390], 30, PJ); circ(110, 400, 20); fs('#D9A06B', 6);
  pajamaTorso(0, 100, 1.25, 170, 260);
  ctx.restore();
}
function sceneD2(t) { // 18.3 - 20.2 lies down stiff as a plank
  bedroomTop(t);
  const drop = prog(t, 18.37, 18.75);
  const s = lerp(1.5, 1, ease(drop));
  ctx.save(); ctx.translate(540, 900); ctx.scale(s, s); ctx.translate(-540, -900);
  if (drop < 1) { ctx.save(); ctx.globalAlpha = .25 * drop; ell(540, 1050, 260 * drop, 500 * drop); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore(); }
  bodyTop(560);
  const cover = ease(prog(t, 19.2, 19.7));
  if (cover > 0) blanket(lerp(1600, 760, cover), 0);
  head({ x: 540, y: 560, s: 1.25, eyes: 'wide', mouth: 'flat', bags: true });
  ctx.restore();
  if (drop >= 1 && t < 19.0) { ctx.save(); ctx.globalAlpha = 1 - prog(t, 18.75, 19.0); ctx.font = '900 80px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#151018'; ctx.strokeText('*BOOGSH*', 540, 1180); ctx.fillStyle = '#FFD84D'; ctx.fillText('*BOOGSH*', 540, 1180); ctx.restore(); }
  nightOverlay(.4);
}
function sceneE(t) { // 20.2 - 30.4 breathing, narrator falls asleep, Tonyo stays awake
  const z = lerp(1, 1.12, ease(prog(t, 20.2, 30.4)));
  ctx.save(); ctx.translate(540, 650); ctx.scale(z, z); ctx.translate(-540, -650);
  bedroomTop(t);
  let breath = 0;
  if (t > 21.3 && t < 26.2) breath = (Math.sin((t - 21.3) / 1.6 * Math.PI * 2 - Math.PI / 2) + 1) / 2;
  blanket(760, breath);
  pajamaTorso(540, 690, 1.1 + breath * .06, 170, 90);
  const blinkT = [21.0, 24.4, 27.2, 29.0];
  let blink = 0; blinkT.forEach(b => { if (t > b && t < b + .18) blink = Math.sin(prog(t, b, b + .18) * Math.PI); });
  const cheeks = breath; // puffed while breathing in
  const look = t > 28.9 ? [.55, -.65] : [0, 0];
  head({ x: 540, y: 560, s: 1.25 + cheeks * .03, eyes: 'wide', blink, mouth: breath > .5 ? 'o' : 'flat', look });
  ctx.restore();
  nightOverlay(.35);
  // counting numbers
  [[23.3, '1'], [25.04, '2']].forEach(([t0, n]) => {
    const a = prog(t, t0, t0 + .2) * (1 - prog(t, t0 + 1.2, t0 + 1.9));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(820, 380 + (t - t0) * 40); ctx.rotate(Math.sin(t * 2) * .12); ctx.scale(outBack(prog(t, t0, t0 + .25)), 1);
    ctx.font = '900 220px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 22; ctx.strokeStyle = '#151018'; ctx.strokeText(n, 0, 0); ctx.fillStyle = '#C9D4FF'; ctx.fillText(n, 0, 0);
    ctx.restore();
  });
  // everything gets sleepy: soft vignette darkens as narrator dozes off
  const doze = prog(t, 22.5, 29.6);
  const g = ctx.createRadialGradient(540, 900, 300, 540, 900, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(5,8,25,${.75 * doze})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (t > 29.75) zzz(t, 29.75, 960, 120, 1.2);
  stepBadge(4, t, 20.43);
}
function sceneG(t) { // 30.4 - 36.0 close-up, wide awake, whispering
  ctx.fillStyle = '#EAF0FA'; ctx.fillRect(0, 0, W, H);
  rr(-100, 380, 1280, 1100, 200); fs('#FFFFFF', 8);
  line([60, 470, 120, 530], 6, '#D5DDEA'); line([1000, 1350, 950, 1300], 6, '#D5DDEA');
  ctx.fillStyle = '#5566CF'; ctx.fillRect(0, 1520, W, 400); line([0, 1520, W, 1520], 8);
  const ton = envAt(ENV.ton, t);
  const blinks = [31.3, 32.5, 35.6]; let blink = 0; blinks.forEach(b => { if (t > b && t < b + .2) blink = Math.sin(prog(t, b, b + .2) * Math.PI); });
  const look = t > 33.0 ? [.6, -.7] : (t > 31.8 ? [-.5, 0] : [0, 0]);
  const speaking = t > 33.0 && t < 35.6;
  head({ x: 540, y: 980, s: 3.6, eyes: 'wide', blink, mouth: speaking ? 'talk' : 'flat', open: ton * .7, look, sweat: t > 34.5 });
  nightOverlay(.38);
  // clock bubble: only 1 minute passed
  const ca = prog(t, 30.5, 30.8);
  if (ca > 0) { ctx.save(); ctx.translate(250, 240); ctx.scale(outBack(ca), outBack(ca)); clockFace(0, 0, 1.3, '2:48'); ctx.restore(); }
  zzz(t, 30.0, 1010, 60, 1.3);
}
function sceneH(t) { // 36.0 - 40.0 stands on bed and shouts; narrator wakes up
  let sx = 0, sy = 0;
  const shake = Math.max(1 - prog(t, 36.3, 36.8), 0) * (t > 36.3 ? 1 : 0) + Math.max(1 - prog(t, 37.05, 37.8), 0) * (t > 37.05 ? 1 : 0);
  if (shake > 0) { sx = Math.sin(t * 95) * 22 * shake; sy = Math.cos(t * 80) * 18 * shake; }
  ctx.save(); ctx.translate(sx, sy);
  bedroomFront(t, 0);
  bedFront(1360);
  const x = 470, y = 560;
  const ton = envAt(ENV.ton, t);
  // legs standing on the mattress
  line([x - 45, y + 380, x - 55, y + 760], 50); line([x - 45, y + 380, x - 55, y + 760], 36, PJ);
  line([x + 45, y + 380, x + 55, y + 760], 50); line([x + 45, y + 380, x + 55, y + 760], 36, PJ);
  pajamaTorso(x, y + 160, 1.4);
  const surprised = t > 38.86;
  if (!surprised) { arm(x - 90, y + 230, x - 200, y + 60); arm(x + 90, y + 230, x + 230, y + 40); }
  else { arm(x - 90, y + 230, x - 150, y + 420); arm(x + 90, y + 230, x + 150, y + 420); }
  head({ x, y, s: 1.6, eyes: surprised ? 'wide' : 'angry', mouth: surprised ? 'o' : 'shout', open: ton, look: [.6, -.7], bags: true, rot: surprised ? 0 : -.06 });
  if (!surprised && t > 36.25) { // shout lines
    for (let k = 0; k < 5; k++) { const a = -1.2 + k * .22; line([x + Math.cos(a) * 260, y + 60 + Math.sin(a) * 260, x + Math.cos(a) * 330, y + 60 + Math.sin(a) * 330], 10, '#FFD84D'); }
  }
  nightOverlay(.25);
  if (t < 38.86) zzz(t, 30.0, 1010, 60, 1.3, 1 - prog(t, 38.4, 38.86));
  // narrator wakes: big "?!" pop where the Zzz were
  if (surprised) {
    const a = prog(t, 38.86, 39.05);
    ctx.save(); ctx.translate(880, 330); ctx.scale(outBack(a), outBack(a)); ctx.rotate(.1);
    ctx.font = '900 260px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 26; ctx.strokeStyle = '#151018'; ctx.strokeText('?!', 0, 0); ctx.fillStyle = '#FFD84D'; ctx.fillText('?!', 0, 0);
    ctx.restore();
    for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2, r = 60 + a * 160; circ(880 + Math.cos(an) * r, 250 + Math.sin(an) * r, 10 * (1 - a)); ctx.fillStyle = '#C9D4FF'; ctx.fill(); }
  }
  ctx.restore();
}

function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  if (t < 2.1) sceneA(t);
  else if (t < 6.3) sceneA2(t);
  else if (t < 11.5) sceneB(t);
  else if (t < 15.9) sceneC(t);
  else if (t < 18.3) sceneD1(t);
  else if (t < 20.2) sceneD2(t);
  else if (t < 30.4) sceneE(t);
  else if (t < 36.0) sceneG(t);
  else sceneH(t);
  captions(t);
  // quick cut flashes between scenes
  [2.1, 6.3, 11.5, 15.9, 18.3, 20.2, 30.4, 36.0].forEach(c => { const a = 1 - prog(t, c, c + .12); if (t >= c && a > 0) { ctx.fillStyle = `rgba(255,255,255,${a * .35})`; ctx.fillRect(0, 0, W, H); } });
  // final white flash -> loops back to the start
  const f = prog(t, 39.3, 39.9);
  if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
}

function init(canvas, env) { ctx = canvas.getContext('2d'); ENV = env; }
if (typeof window !== 'undefined') { window.init = init; window.draw = draw; }
