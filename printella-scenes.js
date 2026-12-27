/* ============================================================
   PRINTELLA SCENES: the drawn, moving scenes on the holiday banner.
   New Year = fireworks over a little town. Valentine's = a couple sitting on the banner.
   A theme uses one with scene: { kind: 'fireworks' | 'couple', ... } in printella-data.js.
   Everything is drawn here (SVG and canvas), so there are no pictures to load.
   Visitors who turned on "reduce motion" see a still picture.
   ============================================================ */
(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
/* Same "random" numbers every time, so the town and stars don't jump around. */
function seeded(n) { return () => (n = (n * 16807) % 2147483647) / 2147483647; }

const CSS = `
.xhero.sc{padding-top:var(--sc-top)}
.xhero.sc .xh-orn{inset:0;height:auto}
.xhero.sc .xh-deco{display:none}
.xhero.sc .wrap{position:relative;z-index:2}
.xhero.sc .xh-orn svg{filter:none}
.xhero.sc .xh-orn .sc-fill{position:absolute;inset:0;width:100%;height:100%;display:block}
/* fireworks */
.xhero.sc-fireworks{--sc-top:clamp(120px,10vw,150px);padding-bottom:clamp(170px,15vw,210px)}
.xhero.sc-fireworks .xh-card{background:none;border:0;outline:0;box-shadow:none;padding-top:0;padding-bottom:0}
.xhero.sc-fireworks .xh-card::before,.xhero.sc-fireworks .xh-card::after,.xhero.sc .xh-card>.tape{display:none!important}
.xhero.sc-fireworks h2{color:#fffaf0;font-size:clamp(36px,6vw,68px);line-height:1.05;text-shadow:0 2px 18px var(--sc-shade),0 0 3px var(--sc-shade)}
.xhero.sc-fireworks p.xh-text{color:#fff6e6;text-shadow:0 1px 10px var(--sc-shade),0 0 3px var(--sc-shade)}
.xhero.sc-fireworks .xh-tag{background:none;padding:0;color:#ffe3a0;text-shadow:0 1px 8px var(--sc-shade)}
.xhero.sc .xh-orn .sc-town{position:absolute;bottom:-1px;left:50%;width:max(100%,1440px);transform:translateX(-50%);display:block}
/* couple */
.xhero.sc-couple{--sc-w:clamp(214px,24vw,270px);--sc-top:calc(var(--sc-w)*.74 + 34px);padding-bottom:clamp(64px,8vw,110px)}
.xhero.sc-couple .xh-card{padding-top:calc(var(--sc-w)*.25 + 26px)}
.sc-pair{position:absolute;left:50%;top:0;width:var(--sc-w);transform:translate(-50%,-72.300%);overflow:visible;pointer-events:none}
.sc-disc{position:absolute;left:50%;top:calc(var(--sc-top) - var(--sc-w)*.3);width:calc(var(--sc-w)*1.320);aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%)}
.xhero.sc .xh-orn .sc-land{position:absolute;bottom:-1px;left:50%;width:max(100%,1200px);transform:translateX(-50%);display:block}
.xhero.sc .xh-orn .sc-side{width:clamp(130px,25vw,350px);position:absolute;overflow:visible}
.sc-pair .leg{animation:scleg 2.600s ease-in-out infinite alternate}
.sc-pair .l2{animation-delay:-1.300s}.sc-pair .l3{animation-duration:3.100s;animation-delay:-.7s}.sc-pair .l4{animation-duration:3.100s;animation-delay:-2.200s}
@keyframes scleg{from{transform:rotate(-7deg)}to{transform:rotate(8deg)}}
.sc-pair .lean{animation:sclean 5s ease-in-out infinite alternate}
@keyframes sclean{from{transform:rotate(0)}to{transform:rotate(2.200deg)}}
.sc-pair .eye{animation:scblink 5.200s infinite;transform-box:fill-box;transform-origin:center}
.sc-pair .boy .eye{animation-delay:-2.100s}
@keyframes scblink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
.sc-pair .up{opacity:0;animation:scup 6s ease-out infinite}
.sc-pair .up:nth-child(2){animation-delay:-2s}.sc-pair .up:nth-child(3){animation-delay:-4s}
@keyframes scup{0%{opacity:0;transform:translate(0,14px) scale(.4)}15%{opacity:1}70%{opacity:.9}100%{opacity:0;transform:translate(var(--dx),-62px) scale(1.100)}}
.sc-float{animation:scfloat 7s ease-in-out infinite alternate}
@keyframes scfloat{from{transform:translateY(8px)}to{transform:translateY(-10px)}}
.sc-drift{animation:scdrift 26s ease-in-out infinite alternate}
@keyframes scdrift{from{transform:translateX(-22px)}to{transform:translateX(26px)}}
@media(max-width:760px){.xhero.sc .xh-orn .sc-wide{opacity:.9}}
@media(prefers-reduced-motion:reduce){.sc-pair *,.sc-float,.sc-drift{animation:none!important}.sc-pair .up{opacity:.9}}
`;

/* ---------- New Year ---------- */
function stars(n, h) {
  const r = seeded(77); let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 100).toFixed(2)}%" cy="${(r() * h).toFixed(2)}%" r="${(.5 + r() * r() * 1.5).toFixed(2)}" opacity="${(.3 + r() * .6).toFixed(2)}"/>`;
  return `<svg class="sc-fill" fill="#fff8e4" aria-hidden="true">${s}</svg>`;
}
function town(far, near, lit) {
  const r = seeded(2027), W = 1440, H = 220; let a = '', b = '', w = '';
  const win = (x, y, p) => { if (r() < p) w += `<rect x="${x}" y="${y}" width="5" height="7" rx=".8" opacity="${(.55 + r() * .45).toFixed(2)}"/>`; };
  /* city far away */
  for (let x = -10; x < W;) {
    const bw = 34 + r() * 46, mid = Math.abs(x / W - .5) * 2, bh = 62 + r() * 46 + mid * 34, y = H - bh, t = r();
    a += `<path d="M${x.toFixed(1)} ${H}V${y.toFixed(1)}${t < .25 ? `l${(bw / 2).toFixed(1)} -13l${(bw / 2).toFixed(1)} 13` : t < .45 ? `h${(bw * .3).toFixed(1)}v-11h${(bw * .4).toFixed(1)}v11h${(bw * .3).toFixed(1)}` : `h${bw.toFixed(1)}`}V${H}z"/>`;
    if (t > .8) a += `<path d="M${(x + bw / 2 - 1).toFixed(1)} ${y.toFixed(1)}v-19h2v19z"/>`;
    for (let wy = y + 11; wy < H - 62; wy += 14) for (let wx = x + 8; wx < x + bw - 9; wx += 12) win(wx.toFixed(1), wy.toFixed(1), .3);
    x += bw + 2 + r() * 9;
  }
  /* houses near us */
  const houses = [[-12, 128, 56], [122, 96, 72], [226, 142, 50], [396, 104, 62], [512, 120, 46], [650, 134, 52], [800, 100, 48], [914, 128, 58], [1062, 98, 74], [1172, 146, 54], [1334, 118, 66]];
  const roofs = [];
  houses.forEach(([x, bw, bh], i) => {
    const y = H - bh, rh = i % 3 === 1 ? 30 : 24; roofs.push([x + bw / 2, y - rh]);
    b += `<path d="M${x} ${H}V${y}H${x + bw}V${H}z"/><path d="M${x - 9} ${y + 3}L${x + bw * .22} ${y - rh}H${x + bw * .78}L${x + bw + 9} ${y + 3}z" stroke-width="3" stroke-linejoin="round"/>`;
    for (let k = 0; k < 2; k++) { const wx = x + bw * (.24 + k * .34), wy = y + 13; if ((i + k) % 3) w += `<g><rect x="${wx}" y="${wy}" width="18" height="15" rx="1.500"/><path d="M${wx + 9} ${wy}v15M${wx} ${wy + 7.500}h18" stroke="${near}" stroke-width="1.600"/></g>`; }
  });
  const palm = (x, h, s) => { let f = ''; for (const [dx, dy, c] of [[-34, 10, -16], [-26, -8, -18], [-8, -22, -14], [16, -20, -14], [31, -5, -17], [35, 13, -15]]) f += `<path d="M0 0Q${dx * .5} ${dy + c} ${dx} ${dy}Q${dx * .45} ${dy + c + 9} 0 4z"/>`; return `<g transform="translate(${x} ${H - h}) scale(${s})">${f}</g><path d="M${x - 2.500} ${H - h}q${7 * s} ${h * .5} ${1} ${h}h7q${-1 * s} ${-h * .5} -4 ${-h}z"/>`; };
  b += palm(206, 128, 1.100) + palm(380, 104, .9) + palm(1044, 120, 1) + palm(1326, 136, 1.200);
  /* cat on a roof, watching */
  const [cx, cy] = roofs[8];
  b += `<g transform="translate(${cx - 6} ${cy + 1})"><path d="M-9 0C-11-12-5-17-3-20l-1-9 5 4h5l5-4-1 10c2 3 1 5 0 7 3 4 3 8 2 12z"/><path d="M-8-2c-9 1-12-5-9-11" fill="none" stroke="${near}" stroke-width="3" stroke-linecap="round"/></g>`;
  /* fiesta lights between the roofs */
  let l = '';
  for (const i of [0, 2, 3, 6, 7, 9]) {
    const [x1, y1] = roofs[i], [x2, y2] = roofs[i + 1], mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 26;
    l += `<path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${near}" stroke-width="1.300"/>`;
    for (let t = .12; t < .95; t += .127) { const u = 1 - t; l += `<circle cx="${(u * u * x1 + 2 * u * t * mx + t * t * x2).toFixed(1)}" cy="${(u * u * y1 + 2 * u * t * my + t * t * y2 + 2).toFixed(1)}" r="2.300" fill="${lit}"/>`; }
  }
  return `<svg class="sc-town" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g fill="${far}">${a}</g><g fill="${near}" stroke="none">${b}</g><g fill="${lit}">${w}</g>${l}</svg>`;
}
/* Real fireworks: rockets go up, burst, fall with gravity and fade. */
function fireworks(cv, colors, still) {
  const g = cv.getContext('2d'); let W = 0, H = 0, rockets = [], bits = [], glows = [], next = .2, last = 0, raf = 0, seen = true, side = 0;
  function size() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); }
  function spot() {
    if (W < 760) return [rnd(.14, .86) * W, rnd(48, 118)];
    side = (side + 1) % 5;
    return side === 4 ? [rnd(.38, .62) * W, rnd(.1, .15) * H] : [(side % 2 ? rnd(.07, .25) : rnd(.75, .93)) * W, rnd(.16, .5) * H];
  }
  function burst(x, y) {
    const small = W < 760, kind = pick(['peony', 'peony', 'willow', 'ring', 'two']), c = pick(colors), c2 = pick(colors.filter(k => k !== c));
    const R = (small ? 88 : 150) * rnd(.8, 1.150), n = Math.round((small ? 64 : 112) * (kind === 'willow' ? 1.100 : 1));
    glows.push({ x, y, r: R * 1.500, c, t: 0 });
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832 + rnd(-.04, .04);
      const v = kind === 'ring' ? rnd(.95, 1) : kind === 'two' ? (i % 2 ? rnd(.9, 1) : rnd(.42, .52)) : Math.sqrt(rnd(.04, 1));
      const drag = kind === 'willow' ? 1.500 : 2.300;
      bits.push({ x, y, vx: Math.cos(a) * v * R * drag, vy: Math.sin(a) * v * R * drag, drag, g: kind === 'willow' ? 62 : 38, t: 0, life: (kind === 'willow' ? 2.700 : 1.700) * rnd(.8, 1.150), c: kind === 'willow' ? '#ffd98a' : kind === 'two' && i % 2 ? c2 : c, tw: Math.random() < .35, tail: kind === 'willow' ? .24 : .13, s: kind === 'willow' ? 1.500 : 2 });
    }
  }
  function launch() { const [x, y] = spot(), y0 = H - 60, T = rnd(.95, 1.250); rockets.push({ x0: x + rnd(-36, 36), x1: x, y0, y1: y, t: 0, T, c: '#ffe7b0' }); }
  function step(dt) {
    next -= dt; if (next <= 0) { launch(); if (Math.random() < .28) launch(); next = rnd(.55, 1.150); }
    rockets = rockets.filter(r => { r.t += dt; if (r.t >= r.T) { burst(r.x1, r.y1); return false } return true });
    for (const b of bits) { b.t += dt; const k = Math.exp(-b.drag * dt); b.vx *= k; b.vy = b.vy * k + b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt }
    bits = bits.filter(b => b.t < b.life); for (const f of glows) f.t += dt; glows = glows.filter(f => f.t < .7);
  }
  function draw() {
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const f of glows) { const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r); gr.addColorStop(0, f.c); gr.addColorStop(1, 'transparent'); g.globalAlpha = .34 * (1 - f.t / .7) ** 2; g.fillStyle = gr; g.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2) }
    for (const r of rockets) { const at = t => { const e = 1 - (1 - t) ** 2; return [r.x0 + (r.x1 - r.x0) * e, r.y0 + (r.y1 - r.y0) * e] }, p = r.t / r.T, [x, y] = at(p), [tx, ty] = at(Math.max(0, p - .09)); g.globalAlpha = .85; g.strokeStyle = r.c; g.lineWidth = 2; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke() }
    for (const b of bits) {
      const p = b.t / b.life; let al = p < .55 ? 1 : 1 - (p - .55) / .45; if (b.tw && p > .5) al *= Math.random() < .5 ? .25 : 1;
      g.globalAlpha = al; g.strokeStyle = b.c; g.lineWidth = b.s * (1 - p * .5); g.beginPath(); g.moveTo(b.x - b.vx * b.tail, b.y - b.vy * b.tail); g.lineTo(b.x, b.y); g.stroke();
      if (p < .4) { g.globalAlpha = al * .8; g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, b.s * .55, 0, 6.2832); g.fill() }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function frame(now) { raf = 0; const dt = Math.min(.04, (now - last) / 1000 || 0); last = now; step(dt); draw(); go() }
  function go() { if (!raf && seen && !document.hidden && !still) raf = requestAnimationFrame(frame) }
  function stop() { cancelAnimationFrame(raf); raf = 0 }
  function photo() { bits = []; glows = []; (W < 760 ? [[.25, 78], [.74, 96]] : [[.13, .3 * H], [.27, .14 * H], [.86, .26 * H], [.72, .13 * H]]).forEach(([x, y]) => burst(x * W, y)); for (let i = 0; i < 28; i++) { next = 9; step(.025) } draw() }
  size(); if (still) photo();
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; seen ? go() : stop() }); io.observe(cv);
  const vis = () => document.hidden ? stop() : go(); document.addEventListener('visibilitychange', vis);
  const ro = new ResizeObserver(() => { const w = W, h = H; const r = cv.getBoundingClientRect(); if (Math.abs(r.width - w) > 1 || Math.abs(r.height - h) > 1) { size(); if (still) photo() } }); ro.observe(cv);
  go();
  return () => { stop(); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', vis) };
}

/* ---------- Valentine's ---------- */
const HEART = 'M0 9C-11 1-14-5-10.500-10S-2-13 0-8c2-5 7-7 10.500-2S11 1 0 9z';
/* The couple. The seat (top edge of the banner card) is at y = 188 of 260. */
function pair(o) {
  const L = '#4a2230', S = '#ffdcc4', S2 = '#f7c6a8', line = `stroke="${L}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"`;
  const leg = (x, y, tilt, cls, skin, sock, shoe) => `<g transform="rotate(${tilt} ${x} ${y})"><g class="leg ${cls}" style="transform-origin:${x}px ${y}px"><path d="M${x - 7} ${y - 6}V${y + 34}h14V${y - 6}z" fill="${skin}" ${line}/><path d="M${x - 7} ${y + 21}v15h14v-15z" fill="${sock}" ${line}/><path d="M${x - 8} ${y + 34}h16q6 4 5 10 0 5-6 5h-14q-6 0-6-5 0-6 5-10z" fill="${shoe}" ${line}/></g></g>`;
  const face = (x, y, cls) => `<g class="eye"><ellipse cx="${x - 11.500}" cy="${y}" rx="3" ry="4.200" fill="${L}"/><circle cx="${x - 10.500}" cy="${y - 1.600}" r="1.150" fill="#fff"/></g><g class="eye"><ellipse cx="${x + 11.500}" cy="${y}" rx="3" ry="4.200" fill="${L}"/><circle cx="${x + 12.500}" cy="${y - 1.600}" r="1.150" fill="#fff"/></g><ellipse cx="${x - 18}" cy="${y + 8}" rx="5" ry="3" fill="#ff9fae" opacity=".75"/><ellipse cx="${x + 18}" cy="${y + 8}" rx="5" ry="3" fill="#ff9fae" opacity=".75"/><path d="M${x - 4.500} ${y + 6}q4.500 5 9 0" fill="none" ${line}/>`;
  const up = (x, y, s, c, dx) => `<g class="up" style="--dx:${dx}px;transform-origin:${x}px ${y}px"><path d="${HEART}" transform="translate(${x} ${y}) scale(${s})" fill="${c}"/></g>`;
  return `<svg class="sc-pair" viewBox="0 0 260 260" aria-hidden="true">
  <g>${up(130, 34, .8, o.heart, -14)}${up(142, 30, .55, o.heart2, 16)}${up(122, 28, .62, o.heart, 6)}</g>
  <!-- legs -->
  ${leg(78, 194, -13, 'l1', S, '#fff', o.shoe1)}${leg(108, 194, 13, 'l2', S, '#fff', o.shoe1)}
  ${leg(152, 196, 5, 'l3', o.pants, '#fff', '#fff')}${leg(188, 196, -7, 'l4', o.pants, '#fff', '#fff')}
  <!-- boy -->
  <g class="boy">
    <path d="M144 180C139 150 143 126 156 119q12-5 25 0c14 7 18 32 13 61z" fill="${o.top}" ${line}/>
    ${o.stripe ? `<path d="M143 146q26 7 53 0M142.500 160q27 7 54 0" fill="none" stroke="${o.stripe}" stroke-width="5"/>` : ''}
    <path d="M144 180C139 150 143 126 156 119q12-5 25 0c14 7 18 32 13 61z" fill="none" ${line}/>
    <path d="M138 196c-2-20 4-33 17-34 11 0 15 8 15 18 0-10 4-18 15-18 14 1 20 14 17 34-1 13-29 13-31 0l-1-9-1 9c-2 13-30 13-31 0z" fill="${o.pants}" ${line}/><path d="M145 193q8-7 16 0M179 193q8-7 16 0" fill="none" ${line} style="stroke-width:1.800;opacity:.45"/>
    <path d="M187 126c14 9 19 30 18 52" fill="none" stroke="${L}" stroke-width="17" stroke-linecap="round"/><path d="M187 126c14 9 19 30 18 50" fill="none" stroke="${o.top}" stroke-width="12" stroke-linecap="round"/><path d="M198.500 178q0-4 6.500-4t6.500 4v5q0 6-6.500 6t-6.500-6z" fill="${S}" ${line}/>
    <g class="lean" style="transform-origin:167px 122px"><g transform="rotate(-9 167 122)">
      <path d="M161 108h13v14q-6.500 5-13 0z" fill="${S2}" ${line}/>
      <circle cx="133" cy="86" r="6.500" fill="${S}" ${line}/><circle cx="202" cy="86" r="6.500" fill="${S}" ${line}/>
      <path d="M134 80c0-25 14-36 33.500-36S201 55 201 80c0 24-14 36-33.500 36S134 104 134 80z" fill="${S}" ${line}/>
      <path d="M131 82c-6-28 9-48 34-49 8-7 17-3 18 0 17 4 26 24 21 49-3-4-5-9-6-15-6 1-13-2-17-7-9 7-25 9-37 7-4 4-8 8-13 15z" fill="${o.hair2}" ${line}/>
      <path d="M153 43q9-5 18-3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".25"/>
      ${face(167.500, 87)}
    </g></g>
  </g>
  <!-- girl -->
  <g class="girl">
    <g class="lean" style="transform-origin:94px 126px;animation-direction:alternate-reverse"><g transform="rotate(10 94 126)">
      <path d="M57 82c-4 26-8 44-15 58 9 6 22 4 28 0h46c8 4 19 5 27-1-6-12-11-31-13-57z" fill="${o.hair1}" ${line}/>
    </g></g>
    <path d="M58 196c-7-3-7-10-4-16 8-12 20-20 22-36 1-12 4-19 12-22h12c8 3 11 10 12 22 2 16 14 24 21 36 3 6 3 13-4 16-6 8-27 9-32 1q-4-5-8 0c-5 8-26 7-31-1z" fill="${o.dress}" ${line}/><path d="M76 147q18 6 36 0" fill="none" stroke="${o.trim}" stroke-width="3.500"/><path d="M84 160q-6 12-6 24M104 160q6 12 6 24" fill="none" ${line} style="stroke-width:1.800;opacity:.35"/>
    ${o.dots ? [[74, 168], [94, 158], [92, 176], [68, 182], [116, 182], [101, 138], [86, 139]].map(([x, y]) => `<path d="${HEART}" transform="translate(${x} ${y}) scale(.24)" fill="${o.dots}"/>`).join('') : ''}
    <path d="M57 190q18 12 34 2 3-2 6 0 14 10 34-2" fill="none" stroke="${o.trim}" stroke-width="3.500" stroke-linecap="round"/>
    <path d="M82 124q12 11 24 0l4 6q-7 9-16 6-9 4-16-6z" fill="${o.trim}" ${line}/>
    <path d="M76 132c-12 9-17 27-18 45" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M76 132c-12 9-17 27-18 43" fill="none" stroke="${S}" stroke-width="10" stroke-linecap="round"/><path d="M81 126c-11 3-17 12-18 23q8 5 16 2z" fill="${o.dress}" ${line}/><path d="M52 177q0-3 6-3t6 3v6q0 5-6 5t-6-5z" fill="${S}" ${line}/>
    <!-- holding hands -->
    <path d="M150 134c-8 8-15 20-19 33" fill="none" stroke="${L}" stroke-width="16" stroke-linecap="round"/><path d="M150 134c-8 8-15 20-18 31" fill="none" stroke="${o.top}" stroke-width="11" stroke-linecap="round"/>
    <path d="M110 134c7 9 12 20 17 33" fill="none" stroke="${L}" stroke-width="14" stroke-linecap="round"/><path d="M110 134c7 9 12 20 17 31" fill="none" stroke="${S}" stroke-width="9" stroke-linecap="round"/><path d="M106 126c9 3 14 11 16 20q-6 6-13 5z" fill="${o.dress}" ${line}/>
    <path d="M120 171q1-7 9-7t9 7q0 8-9 8t-9-8z" fill="${S}" ${line}/><path d="M127 166q4 5 1 11" fill="none" ${line} style="stroke-width:1.800"/>
    <g class="lean" style="transform-origin:94px 126px;animation-direction:alternate-reverse"><g transform="rotate(10 94 126)">
      <path d="M88 112h12v13q-6 5-12 0z" fill="${S2}" ${line}/>
      <path d="M60 85c0-25 14-37 34-37s34 12 34 37c0 23-14 35-34 35S60 108 60 85z" fill="${S}" ${line}/>
      <path d="M57 96c-9-34 8-60 37-60s46 26 37 60c-4-4-6-9-7-16-15 0-29-6-37-17-5 11-13 17-24 19-1 6-3 10-6 14z" fill="${o.hair1}" ${line}/>
      <path d="M72 50q8-8 20-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/>
      ${face(94, 92)}
      <g transform="translate(66 50) rotate(-24)"><path d="M0 0c-6-9-17-9-17 0s11 9 17 0c6 9 17 9 17 0S6-9 0 0z" fill="${o.bow}" ${line}/><circle r="4" fill="${o.bow}" ${line}/></g>
    </g></g>
  </g></svg>`;
}
const cloud = (x, y, s, f, o) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="sc-drift" d="M-70 20c-16 0-22-22-4-27 0-20 26-26 36-12C-28-46 14-46 22-20c18-12 40 2 34 18 18 2 16 22 0 22z" fill="${f}" opacity="${o}"/></g>`;
const balloon = (x, y, s, c, d) => `<g class="sc-float" style="animation-delay:${d}s"><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 26c-8 26 9 40-2 70" fill="none" stroke="#fff" stroke-width="1.300" opacity=".9"/><path d="${HEART}" transform="translate(0 4) scale(2.600)" fill="${c}"/><path d="M-19-15q3-9 11-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/><path d="M-4 31l4-6 4 6z" fill="${c}"/></g></g>`;
const rose = (x, y, s, c, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24-3c-5-14 5-25 17-24 9-7 24-1 25 9 10 7 8 23-2 28-6 12-23 13-30 5-9-1-14-10-10-18z" fill="${c}"/><path d="M-24-3c4 13 16 19 30 14 9-3 14-12 12-23 6 14-1 28-14 31-14 4-29-6-28-22zM-14-12c0-10 14-14 22-7 7 7 3 19-6 20-8 1-14-5-11-11 2-5 9-5 11-1" fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round"/></g>`;
const leaf = (x, y, r, s, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C10-18 34-20 48-6 34 10 12 12 0 0z" fill="${c}"/><path d="M4-1q18-6 36-5" fill="none" stroke="#fff" stroke-width="1.400" opacity=".25"/></g>`;
const VAL = {
  sunset: () => `<svg class="sc-land" viewBox="0 0 1200 300" aria-hidden="true"><path d="M0 170C170 92 330 200 520 158s300-108 680-14v156H0z" fill="#f79ab4" opacity=".75"/><path d="M0 232c210-74 380 26 600-10s380-78 600 2v76H0z" fill="#ee7d9e"/></svg>
    <svg class="sc-fill sc-wide" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${cloud(170, 120, 1.200, '#fff3ee', .85)}${cloud(1040, 92, 1, '#fff3ee', .8)}${cloud(60, 300, .8, '#ffe1e2', .7)}${cloud(1130, 280, .9, '#ffe1e2', .7)}${balloon(120, 240, 1, '#e8486f', 0)}${balloon(176, 196, .74, '#ff8fab', -3)}${balloon(1070, 210, .95, '#e8486f', -4)}${balloon(1016, 262, .7, '#fff3ee', -1.500)}</svg>`,
  roses: () => {
    const bush = f => `<svg class="sc-side" viewBox="0 0 380 330" style="bottom:-14px;${f ? 'right:-26px;transform:scaleX(-1)' : 'left:-26px'};" aria-hidden="true">${leaf(60, 130, -70, 1.500, '#2f6b4a')}${leaf(150, 190, -48, 1.500, '#3c7f59')}${leaf(236, 240, -30, 1.400, '#2f6b4a')}${leaf(282, 292, -8, 1.300, '#3c7f59')}${leaf(20, 190, -110, 1.300, '#3c7f59')}${leaf(100, 180, -96, 1.300, '#265a3e')}${rose(62, 176, 1.500, '#e0445c', '#a51f38')}${rose(142, 236, 1.750, '#f0798a', '#c23c55')}${rose(44, 270, 1.900, '#c92f49', '#8a1a2e')}${rose(226, 284, 1.350, '#e0445c', '#a51f38')}${rose(128, 316, 1.500, '#ffd3d3', '#e58c97')}${rose(292, 324, 1.100, '#f0798a', '#c23c55')}</svg>`;
    return stars(60, 70) + bush(0) + bush(1);
  },
  letters: () => {
    const env = (x, y, r, s, d) => `<g class="sc-float" style="animation-delay:${d}s"><g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-42" y="-28" width="84" height="56" rx="5" fill="#fffaf3"/><path d="M-42-23L0 8l42-31" fill="none" stroke="#c9a3d6" stroke-width="2.600"/><path d="${HEART}" transform="translate(0 7) scale(.95)" fill="#e8607f"/></g></g>`;
    return `<svg class="sc-land" viewBox="0 0 1200 260" aria-hidden="true"><path d="M0 150c60-46 130-40 170-8 50-56 150-50 190 4 70-40 150-26 190 14 60-44 150-44 200-4 40-52 140-60 190-6 60-40 160-40 260 6v104H0z" fill="#e6d3f2"/><path d="M0 206c80-44 150-30 200 0 60-40 170-36 230 6 80-40 180-32 240 0 60-38 170-40 230-2 80-40 200-36 300 0v50H0z" fill="#f7eefa"/></svg>
    <svg class="sc-fill sc-wide" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path d="M-20 330C90 330 190 300 178 236s-92-44-70 8 120 40 172-62" fill="none" stroke="#fff" stroke-width="2.600" stroke-dasharray="2 10" stroke-linecap="round"/><g transform="translate(292 160) rotate(-14)"><path d="M0 0L-60-4l16 18zM0 0l-44 14 2 20 12-14z" fill="#fff"/><path d="M0 0l-44 14 2 20z" fill="#d9c0e6"/></g>${env(110, 118, -12, .95, 0)}${env(1060, 150, 11, 1.150, -3)}${env(960, 84, -8, .7, -5)}${env(1120, 300, -9, .8, -1.500)}</svg>`;
  }
};

/* ---------- Put a scene on the banner ---------- */
let now = '', end = null;
function render(box, id, t) {
  const sc = t && t.scene, key = sc ? id : '';
  if (key === now) return; now = key;
  if (end) { end(); end = null }
  box.classList.remove('sc', 'sc-fireworks', 'sc-couple');
  const old = box.querySelector('.sc-pair'); if (old) old.remove();
  if (!sc) return;
  if (!document.getElementById('scCss')) { const s = document.createElement('style'); s.id = 'scCss'; s.textContent = CSS; document.head.appendChild(s) }
  box.classList.add('sc', 'sc-' + sc.kind);
  const back = box.querySelector('.xh-orn');
  if (sc.kind === 'fireworks') {
    box.style.setProperty('--sc-shade', sc.shade);
    back.innerHTML = stars(110, 72) + '<canvas class="sc-fill" aria-hidden="true"></canvas>' + town(sc.far, sc.near, sc.lit);
    end = fireworks(back.querySelector('canvas'), sc.colors, matchMedia('(prefers-reduced-motion:reduce)').matches);
  } else {
    back.innerHTML = `<span class="sc-disc" style="background:${sc.disc}"></span>` + VAL[sc.place]();
    box.querySelector('.xh-card').insertAdjacentHTML('beforeend', pair(sc.look));
  }
}
/* Small still picture for the theme cards in admin. */
function thumb(t) {
  const sc = t.scene; if (!sc) return '';
  if (sc.kind === 'couple') return pair(sc.look).replace('class="sc-pair"', 'class="thm-pair"');
  const b = (x, y, r, c) => { let p = ''; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; p += `M${(x + Math.cos(a) * r * .35).toFixed(1)} ${(y + Math.sin(a) * r * .35).toFixed(1)}L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}` } return `<path d="${p}" stroke="${c}" stroke-width="1.500" stroke-linecap="round"/>` };
  return `<svg class="thm-fire" viewBox="0 0 200 46" aria-hidden="true">${b(36, 22, 17, sc.colors[0])}${b(100, 16, 12, sc.colors[1])}${b(160, 23, 18, sc.colors[2])}</svg>`;
}
window.PrintellaScenes = { render, thumb };
})();
