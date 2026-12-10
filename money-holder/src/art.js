// Shared geometry + sample artwork for the Snap Money Holder.
// Units: 1 inch = 100 units. All panel art is drawn "final-view upright"
// (how the panel looks on the finished holder); sheet() rotates as needed.
(function (g) {
  const G = {
    W: 700,          // body width 7.00 in
    FLAP: 125,       // flap 1.25 in
    BACK: 325,       // back 3.25 in
    FRONT: 325,      // front 3.25 in
    BLEED: 12.5,     // 0.125 in
    SAFE: 12.5,      // keep text 0.125 in inside trim
    SNAP: { x: 350, y: 62.5 },   // centre of flap / top band of front
    EYE: { x: 680, y: 305 },     // eyelet, front panel bottom-right (final view)
  };
  G.H = G.FLAP + G.BACK + G.FRONT; // 775 = 7.75 in

  const C = {
    green: '#17553A', green2: '#21754C', leaf: '#3FA36B', red: '#D7263D',
    red2: '#B81D33', cream: '#FFF6E9', gold: '#F2B134', ink: '#173B2B', pink: '#F7C9D0'
  };
  const SERIF = "'Liberation Serif','DejaVu Serif',serif";
  const SANS = "'DejaVu Sans','Liberation Sans',sans-serif";

  function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function star(cx, cy, r, fill) {
    let p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return `<polygon points="${p.join(' ')}" fill="${fill}"/>`;
  }
  function tree(x, base, h, col) {
    const w = h * 0.62; let s = '';
    s += `<rect x="${x - h * 0.05}" y="${base - h * 0.12}" width="${h * 0.1}" height="${h * 0.12}" fill="#6B3E26"/>`;
    for (let i = 0; i < 3; i++) {
      const top = base - h + i * h * 0.24, bot = base - h * 0.1 - (2 - i) * h * 0.2;
      const ww = w * (0.55 + i * 0.22);
      s += `<polygon points="${x},${top} ${x + ww / 2},${bot} ${x - ww / 2},${bot}" fill="${col}"/>`;
      s += `<path d="M${x - ww / 2} ${bot} Q ${x} ${bot - 8} ${x + ww / 2} ${bot}" stroke="${C.cream}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
    s += star(x, base - h - 2, h * 0.09, C.gold);
    return s;
  }
  function snow(w, h, n, seed, col, maxr) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) s += `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(0.8 + r() * maxr).toFixed(1)}" fill="${col}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
    return s;
  }
  function stripes(w, h, a, b, sw) {
    let s = `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="${a}"/>`;
    for (let x = -h - 40; x < w + 40; x += sw * 2) s += `<polygon points="${x},${h + 20} ${x + sw},${h + 20} ${x + sw + h + 40},-20 ${x + h + 40},-20" fill="${b}"/>`;
    return s;
  }
  function ornament(x, y, r, col) {
    return `<line x1="${x}" y1="${y - r - 14}" x2="${x}" y2="${y - r}" stroke="${C.gold}" stroke-width="2"/>` +
      `<rect x="${x - 5}" y="${y - r - 4}" width="10" height="6" fill="${C.gold}"/>` +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.25}" fill="#fff" opacity=".55"/>`;
  }

  // ---------- panel artwork (final-view upright, includes bleed area around 0..w,0..h) ----------
  const ART = {
    frontOut(w, h) {
      // top 125 units are hidden under the flap when closed
      return `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="${C.green}"/>
      <rect x="-20" y="-20" width="${w + 40}" height="${G.FLAP + 20}" fill="${C.green2}" opacity=".35"/>
      ${snow(w, h - 60, 70, 7, C.cream, 2.4)}
      <path d="M-20 ${h - 40} Q 180 ${h - 95} 400 ${h - 50} T ${w + 20} ${h - 70} V ${h + 20} H -20 Z" fill="${C.cream}"/>
      <path d="M-20 ${h - 15} Q 260 ${h - 55} ${w + 20} ${h - 20} V ${h + 20} H -20 Z" fill="#F1E3CC"/>
      ${tree(560, h - 52, 150, C.leaf)}${tree(635, h - 40, 112, '#2F8F5B')}${tree(492, h - 36, 92, '#2F8F5B')}
      ${ornament(395, 160, 14, C.red)}${ornament(430, 150, 10, C.gold)}
      <text x="38" y="205" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="58" fill="${C.cream}">Merry</text>
      <text x="40" y="252" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="44" fill="${C.gold}">&amp; Bright</text>
      <text x="42" y="282" font-family="${SANS}" font-weight="700" font-size="12.5" letter-spacing="3.2" fill="${C.ink}">A LITTLE GIFT FOR YOU</text>`;
    },
    flapOut(w, h) {
      return `${stripes(w, h, C.red, C.cream, 18)}
      <rect x="-20" y="${h - 12}" width="${w + 40}" height="32" fill="${C.gold}"/>
      <rect x="-20" y="-20" width="${w + 40}" height="26" fill="${C.red2}"/>
      <circle cx="${G.SNAP.x}" cy="${G.SNAP.y}" r="30" fill="${C.cream}" stroke="${C.gold}" stroke-width="4"/>
      <g transform="translate(70 ${h / 2 + 2})"><rect x="-44" y="-18" width="112" height="36" rx="18" fill="${C.green}"/>
      <text x="12" y="6" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="14" letter-spacing="2" fill="${C.cream}">FOR YOU</text></g>
      <g transform="translate(${w - 82} ${h / 2 + 2})"><rect x="-56" y="-18" width="112" height="36" rx="18" fill="${C.green}"/>
      <text x="0" y="6" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="14" letter-spacing="2" fill="${C.cream}">OPEN ME</text></g>`;
    },
    backOut(w, h) {
      let pat = '';
      for (let y = 30; y < h + 20; y += 60) for (let x = (y / 60) % 2 ? 20 : 60; x < w + 20; x += 80) pat += tree(x, y + 22, 34, '#BFD9C6');
      return `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="${C.cream}"/>${pat}
      <rect x="170" y="95" width="360" height="135" rx="22" fill="${C.green}"/>
      <rect x="180" y="105" width="340" height="115" rx="16" fill="none" stroke="${C.gold}" stroke-width="2" stroke-dasharray="6 5"/>
      <text x="350" y="160" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="40" fill="${C.cream}">Happy Holidays</text>
      <text x="350" y="195" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="12" letter-spacing="4" fill="${C.gold}">WITH LOVE · 2026</text>`;
    },
    flapIn(w, h) {
      return `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="${C.green}"/>${snow(w, h, 30, 3, C.cream, 1.8)}
      <text x="${w / 2}" y="${h / 2 + 4}" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="30" fill="${C.cream}">something special inside ✦</text>`;
    },
    backIn(w, h) {
      return `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="${C.cream}"/>
      ${stripes(w, 26, C.red, C.cream, 12).replace(/<rect[^>]*\/>/, '')}
      <rect x="-20" y="${h - 14}" width="${w + 40}" height="40" fill="${C.green}"/>
      <text x="60" y="110" font-family="${SANS}" font-weight="700" font-size="20" letter-spacing="3" fill="${C.ink}">TO:</text>
      <line x1="125" y1="112" x2="640" y2="112" stroke="${C.ink}" stroke-width="2"/>
      <text x="60" y="180" font-family="${SANS}" font-weight="700" font-size="20" letter-spacing="3" fill="${C.ink}">FROM:</text>
      <line x1="150" y1="182" x2="640" y2="182" stroke="${C.ink}" stroke-width="2"/>
      <text x="${w / 2}" y="255" text-anchor="middle" font-family="${SERIF}" font-style="italic" font-weight="700" font-size="30" fill="${C.red}">Merry Christmas!</text>`;
    },
    frontIn(w, h) {
      let s = `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="#EAF3EC"/>`;
      for (let x = 0; x < w + 40; x += 50) for (let y = 25; y < h + 30; y += 50) s += star(x + ((y / 50) % 2) * 25, y, 7, '#BFD9C6');
      return s;
    },
  };

  // ---------- blank template panel "art" ----------
  function blankPanel(label, sub, col, w, h, opts = {}) {
    let s = `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="${col}"/>
    <text x="${h < 200 ? 200 : w / 2}" y="${h / 2 - (sub ? 4 : -8)}" text-anchor="middle" font-family="${SANS}" font-weight="700" font-size="${h < 200 ? 20 : 26}" fill="#333">${label}</text>`;
    if (sub) s += `<text x="${h < 200 ? 200 : w / 2}" y="${h / 2 + 22}" text-anchor="middle" font-family="${SANS}" font-size="13" fill="#555">${sub}</text>`;
    s += `<g fill="#333" opacity=".55"><polygon points="${w - 130},${20} ${w - 120},${38} ${w - 140},${38}"/><text x="${w - 130}" y="54" text-anchor="middle" font-family="${SANS}" font-size="10" font-weight="700">TOP</text></g>`;
    if (opts.hidden) s += `<rect x="0" y="0" width="${w}" height="${G.FLAP}" fill="#000" opacity=".07"/><text x="${w / 2}" y="${G.FLAP - 12}" text-anchor="middle" font-family="${SANS}" font-size="11" fill="#666">↑ covered by the flap when closed — keep text below this band ↑</text>`;
    return s;
  }
  const BLANK = {
    frontOut: (w, h) => blankPanel('FRONT COVER (outside)', 'Main design · visible area = bottom 2.00 in', '#FFE3E8', w, h, { hidden: true }),
    flapOut: (w, h) => blankPanel('FLAP (outside)', 'Shows across the top of the front when closed', '#FFF1C9', w, h),
    backOut: (w, h) => blankPanel('BACK (outside)', 'Rear of the holder', '#DDF1E4', w, h),
    flapIn: (w, h) => blankPanel('FLAP (inside)', 'Seen when the flap is opened', '#F1E6FF', w, h),
    backIn: (w, h) => blankPanel('BACK (inside)', 'Inner wall of the pocket — good for To / From', '#E2EEFF', w, h),
    frontIn: (w, h) => blankPanel('FRONT (inside)', 'Inside of the pocket (pattern / plain)', '#F2F2F2', w, h),
  };

  // ---------- sheet composition ----------
  // side 'A' = outside, side 'B' = inside. Each viewed from its own side.
  // Layout top->bottom on BOTH sides: flap, back, front (flip on long edge keeps y).
  // Side A: flap & front are printed rotated 180°, back upright.
  function panelSVG(fn, w, h) { return fn(w, h); }
  function placed(fn, w, h, y, rot, idx) {
    const cid = 'c' + idx + Math.random().toString(36).slice(2, 7);
    const B = G.BLEED;
    // clip: extend into bleed on outer sides only
    const top = y === 0 ? -B : 0, bot = (y + h === G.H) ? B : 0;
    let tr = rot ? `translate(${G.W} ${y + h}) rotate(180)` : `translate(0 ${y})`;
    // when rotated, the panel's own top maps to sheet bottom: swap bleed sides
    const ctop = rot ? -bot : top, cbot = rot ? -top : bot;
    return `<clipPath id="${cid}"><rect x="${-B}" y="${ctop}" width="${G.W + 2 * B}" height="${h - ctop + cbot}"/></clipPath>
      <g transform="${tr}"><g clip-path="url(#${cid})">${fn(G.W, h)}</g></g>`;
  }
  function marks(side, opts) {
    const B = G.BLEED; let s = '';
    const cm = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="0.6"/>`;
    // crop marks outside bleed
    for (const [x, y] of [[0, 0], [G.W, 0], [0, G.H], [G.W, G.H]]) {
      const dx = x === 0 ? -1 : 1, dy = y === 0 ? -1 : 1;
      s += cm(x + dx * (B + 4), y, x + dx * (B + 30), y) + cm(x, y + dy * (B + 4), x, y + dy * (B + 30));
    }
    // fold marks (outside bleed)
    for (const fy of [G.FLAP, G.FLAP + G.BACK]) {
      s += `<line x1="${-B - 30}" y1="${fy}" x2="${-B - 4}" y2="${fy}" stroke="#000" stroke-width="0.6" stroke-dasharray="3 2"/>`;
      s += `<line x1="${G.W + B + 4}" y1="${fy}" x2="${G.W + B + 30}" y2="${fy}" stroke="#000" stroke-width="0.6" stroke-dasharray="3 2"/>`;
      if (side === 'B') { // tiny score ticks that survive trimming, inside edge on the inside face
        s += `<line x1="0" y1="${fy}" x2="6" y2="${fy}" stroke="#999" stroke-width="0.8"/><line x1="${G.W - 6}" y1="${fy}" x2="${G.W}" y2="${fy}" stroke="#999" stroke-width="0.8"/>`;
      }
    }
    if (opts.guides) {
      s += `<rect x="${-B}" y="${-B}" width="${G.W + 2 * B}" height="${G.H + 2 * B}" fill="none" stroke="#E0218A" stroke-width="1" stroke-dasharray="4 3"/>`;
      s += `<rect x="0" y="0" width="${G.W}" height="${G.H}" fill="none" stroke="#000" stroke-width="1.4"/>`;
      s += `<rect x="${G.SAFE}" y="${G.SAFE}" width="${G.W - 2 * G.SAFE}" height="${G.H - 2 * G.SAFE}" fill="none" stroke="#1E88E5" stroke-width="1" stroke-dasharray="2 3"/>`;
      for (const fy of [G.FLAP, G.FLAP + G.BACK]) s += `<line x1="0" y1="${fy}" x2="${G.W}" y2="${fy}" stroke="#000" stroke-width="1.2" stroke-dasharray="10 6"/>`;
      // snap + eyelet markers (in sheet coordinates)
      const pts = sheetPoints(side);
      for (const p of pts) s += `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="none" stroke="${p.c}" stroke-width="1.4"/><line x1="${p.x - 5}" y1="${p.y}" x2="${p.x + 5}" y2="${p.y}" stroke="${p.c}"/><line x1="${p.x}" y1="${p.y - 5}" x2="${p.x}" y2="${p.y + 5}" stroke="${p.c}"/>`;
    }
    return s;
  }
  // snap/eyelet positions on the flat sheet as seen from given side
  function sheetPoints(side) {
    const W = G.W, fy = G.FLAP, ry = G.FLAP + G.BACK;
    // Side A (outside): flap rotated 180 → flap point (x,y) → (W-x, FLAP-y)
    const A = [
      { x: W - G.SNAP.x, y: fy - G.SNAP.y, r: 20, c: '#E53935' },                // snap on flap
      { x: W - G.SNAP.x, y: G.H - G.SNAP.y, r: 20, c: '#E53935' },             // snap on front (front rotated)
      { x: W - G.EYE.x, y: ry + (G.FRONT - G.EYE.y), r: 8, c: '#8E24AA' },     // eyelet on front
      { x: G.EYE.x === undefined ? 0 : W - G.EYE.x, y: fy + G.EYE.y, r: 8, c: '#8E24AA' }, // eyelet on back (rear view mirrors x)
    ];
    if (side === 'A') return A;
    return A.map(p => ({ ...p, x: W - p.x }));
  }

  function sheet(side, opts = {}) {
    const art = opts.blank ? BLANK : ART;
    const B = G.BLEED, M = 50; // extra margin for marks
    let body = '';
    if (side === 'A') {
      body += placed(art.flapOut, G.W, G.FLAP, 0, true, 1);
      body += placed(art.backOut, G.W, G.BACK, G.FLAP, false, 2);
      body += placed(art.frontOut, G.W, G.FRONT, G.FLAP + G.BACK, true, 3);
    } else {
      body += placed(art.flapIn, G.W, G.FLAP, 0, false, 4);
      body += placed(art.backIn, G.W, G.BACK, G.FLAP, false, 5);
      body += placed(art.frontIn, G.W, G.FRONT, G.FLAP + G.BACK, false, 6);
    }
    const vbx = -B - M, vby = -B - M, vbw = G.W + 2 * (B + M), vbh = G.H + 2 * (B + M);
    return { vb: [vbx, vby, vbw, vbh], svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbx} ${vby} ${vbw} ${vbh}" width="${vbw / 100}in" height="${vbh / 100}in">${body}${opts.noMarks ? '' : marks(side, opts)}</svg>` };
  }

  function panel(name, opts = {}) {
    const h = name.startsWith('flap') ? G.FLAP : G.FRONT;
    const art = (opts.blank ? BLANK : ART)[name];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${G.W} ${h}" width="${G.W * (opts.scale || 1)}" height="${h * (opts.scale || 1)}"><clipPath id="p"><rect width="${G.W}" height="${h}"/></clipPath><g clip-path="url(#p)">${art(G.W, h)}</g></svg>`;
  }

  g.MH = { G, C, ART, BLANK, sheet, panel, star, tree, stripes, snow, sheetPoints, SERIF, SANS };
})(typeof window !== 'undefined' ? window : globalThis);
