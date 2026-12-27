/* Finds the person in an ID-style photo, on the device. Nothing is sent anywhere.
   1) a head-and-shoulders guess from the guide, 2) colors of person and wall are learned (GMM),
   3) the cleanest line between them is found (graph cut), 4) the edge is softened to follow hair.
   cutout(rgba, w, h) -> { w, h, alpha: Float32Array 0..1, wall: Float32Array rgb } */
(() => {
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) };

/* The guide shape. x, y in units of the picture's height, x from the middle. Returns about -1 (far outside) .. 1 (deep inside). */
const HEAD = { y: .40, rx: .195, ry: .265 };
function shape(x, y) {
  const e = Math.hypot(x / HEAD.rx, (y - HEAD.y) / HEAD.ry), head = (1 - e) * .22;
  const ax = Math.abs(x), neck = Math.min(.1 - ax, y - .55);
  const top = .725 + Math.max(0, ax - .08) * .34 + Math.max(0, ax - .4) * .8, body = y - top;
  return Math.max(head, neck, body);
}

function kmeans(px, idx, k) {
  const n = idx.length, c = new Float64Array(k * 3), lab = new Uint8Array(n);
  /* start from points far from each other */
  let p = idx[n >> 1] * 3; for (let j = 0; j < 3; j++) c[j] = px[p + j];
  const step = Math.max(1, n / 4000 | 0);
  for (let m = 1; m < k; m++) { let best = -1, bi = 0; for (let i = 0; i < n; i += step) { const q = idx[i] * 3; let d = 1e9; for (let g = 0; g < m; g++) { const a = px[q] - c[g * 3], b = px[q + 1] - c[g * 3 + 1], e = px[q + 2] - c[g * 3 + 2]; d = Math.min(d, a * a + b * b + e * e) } if (d > best) { best = d; bi = q } } for (let j = 0; j < 3; j++) c[m * 3 + j] = px[bi + j] }
  for (let it = 0; it < 7; it++) {
    const s = new Float64Array(k * 4);
    for (let i = 0; i < n; i++) { const q = idx[i] * 3; let bd = 1e12, b = 0; for (let g = 0; g < k; g++) { const x = px[q] - c[g * 3], y = px[q + 1] - c[g * 3 + 1], z = px[q + 2] - c[g * 3 + 2], d = x * x + y * y + z * z; if (d < bd) { bd = d; b = g } } lab[i] = b; s[b * 4] += px[q]; s[b * 4 + 1] += px[q + 1]; s[b * 4 + 2] += px[q + 2]; s[b * 4 + 3]++ }
    for (let g = 0; g < k; g++) if (s[g * 4 + 3]) for (let j = 0; j < 3; j++) c[g * 3 + j] = s[g * 4 + j] / s[g * 4 + 3];
  }
  return lab;
}
/* odd = how likely a color never seen before is. High for the person (hair, clothes), low for the wall. */
function gmm(px, idx, k, odd) {
  const lab = kmeans(px, idx, k), out = [];
  for (let g = 0; g < k; g++) {
    let n = 0; const m = [0, 0, 0], v = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < idx.length; i++) if (lab[i] === g) { const q = idx[i] * 3; n++; for (let j = 0; j < 3; j++) m[j] += px[q + j] }
    if (n < 8) continue; for (let j = 0; j < 3; j++) m[j] /= n;
    for (let i = 0; i < idx.length; i++) if (lab[i] === g) { const q = idx[i] * 3, a = px[q] - m[0], b = px[q + 1] - m[1], c = px[q + 2] - m[2]; v[0] += a * a; v[1] += a * b; v[2] += a * c; v[3] += b * b; v[4] += b * c; v[5] += c * c }
    for (let j = 0; j < 6; j++) v[j] /= n; v[0] += 18; v[3] += 18; v[5] += 18;
    const [a, b, c, d, e, f] = v, A = d * f - e * e, B = c * e - b * f, C = b * e - c * d, det = a * A + b * B + c * C;
    out.push({ w: n / idx.length / Math.sqrt(det), m, i: [A / det, B / det, C / det, (a * f - c * c) / det, (b * c - a * e) / det, (a * d - b * b) / det] });
  }
  return (r, g, b) => { let s = odd; for (const o of out) { const x = r - o.m[0], y = g - o.m[1], z = b - o.m[2], q = o.i; s += o.w * Math.exp(-.5 * (x * (q[0] * x + 2 * (q[1] * y + q[2] * z)) + y * (q[3] * y + 2 * q[4] * z) + q[5] * z * z)) } return -Math.log(s) };
}

/* Boykov-Kolmogorov max flow. Nodes 1..n, edges in pairs starting at 2. Returns 1 for the "person" side. */
function flow(n, first, weight, dst, next, ew) {
  const NIL = n + 1, par = new Int32Array(n + 2), T = new Uint8Array(n + 2), ts = new Int32Array(n + 2), dist = new Int32Array(n + 2), q = new Int32Array(n + 2), orph = [];
  let head = NIL, last = 0, now = 0; const BIG = 1e9;
  const push = v => { if (!q[v]) { q[v] = NIL; if (head === NIL) head = v; else q[last] = v; last = v } };
  for (let v = 1; v <= n; v++) if (weight[v] !== 0) { dist[v] = 1; par[v] = -1; T[v] = weight[v] < 0 ? 1 : 0; push(v) }
  for (;;) {
    let e0 = 0;
    while (head !== NIL) {
      const v = head;
      if (par[v]) {
        const vt = T[v];
        for (let e = first[v]; e; e = next[e]) {
          if (ew[e ^ vt] <= 0) continue; const u = dst[e];
          if (!par[u]) { T[u] = vt; par[u] = e ^ 1; ts[u] = ts[v]; dist[u] = dist[v] + 1; push(u); continue }
          if (T[u] !== vt) { e0 = e ^ vt; break }
          if (dist[u] > dist[v] + 1 && ts[u] <= ts[v]) { par[u] = e ^ 1; ts[u] = ts[v]; dist[u] = dist[v] + 1 }
        }
        if (e0) break;
      }
      head = q[v]; q[v] = 0;
    }
    if (!e0) break;
    let m = ew[e0];
    for (let k = 1; k >= 0; k--) { let v = dst[e0 ^ k], e; while ((e = par[v]) > 0) { m = Math.min(m, ew[e ^ k]); v = dst[e] } m = Math.min(m, Math.abs(weight[v])) }
    ew[e0] -= m; ew[e0 ^ 1] += m;
    for (let k = 1; k >= 0; k--) {
      let v = dst[e0 ^ k], e;
      while ((e = par[v]) > 0) { ew[e ^ k ^ 1] += m; if ((ew[e ^ k] -= m) <= 1e-9) { ew[e ^ k] = 0; orph.push(v); par[v] = -2 } v = dst[e] }
      weight[v] += m * (1 - k * 2); if (Math.abs(weight[v]) <= 1e-9) { weight[v] = 0; orph.push(v); par[v] = -2 }
    }
    now++;
    while (orph.length) {
      const v = orph.pop(), vt = T[v]; let best = BIG, be = 0;
      for (let e = first[v]; e; e = next[e]) {
        if (ew[e ^ vt ^ 1] <= 0) continue; let u = dst[e]; if (T[u] !== vt || !par[u]) continue;
        let d = 0; for (;;) { if (ts[u] === now) { d += dist[u]; break } const p = par[u]; d++; if (p < 0) { if (p === -2) d = BIG; else { ts[u] = now; dist[u] = 1 } break } u = dst[p] }
        if (++d < BIG) { if (d < best) { best = d; be = e } for (u = dst[e]; ts[u] !== now; u = dst[par[u]]) { ts[u] = now; dist[u] = --d } }
      }
      if (be) { par[v] = be; ts[v] = now; dist[v] = best; continue }
      par[v] = 0; ts[v] = 0;
      for (let e = first[v]; e; e = next[e]) { const u = dst[e], p = par[u]; if (T[u] !== vt || !p) continue; if (ew[e ^ vt ^ 1] > 0) push(u); if (p > 0 && dst[p] === v) { orph.push(u); par[u] = -2 } }
    }
  }
  const side = new Uint8Array(n); for (let v = 1; v <= n; v++) side[v - 1] = par[v] && !T[v] ? 1 : 0; return side;
}

function box(a, w, h, r) {
  const o = new Float32Array(a.length), t = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let s = 0, n = 0; const R = y * w; for (let x = 0; x < r && x < w; x++) { s += a[R + x]; n++ } for (let x = 0; x < w; x++) { if (x + r < w) { s += a[R + x + r]; n++ } if (x - r - 1 >= 0) { s -= a[R + x - r - 1]; n-- } t[R + x] = s / n } }
  for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let y = 0; y < r && y < h; y++) { s += t[y * w + x]; n++ } for (let y = 0; y < h; y++) { if (y + r < h) { s += t[(y + r) * w + x]; n++ } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; n-- } o[y * w + x] = s / n } }
  return o;
}

function cutout(rgba, w, h) {
  const n = w * h, px = new Float32Array(n * 3), S = new Float32Array(n), hard = new Int8Array(n), out0 = new Uint8Array(n); /* out0: outside the photo (zoomed out), always background */
  for (let i = 0; i < n; i++) { px[i * 3] = rgba[i * 4]; px[i * 3 + 1] = rgba[i * 4 + 1]; px[i * 3 + 2] = rgba[i * 4 + 2]; out0[i] = rgba[i * 4 + 3] < 250 ? 1 : 0 }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const s = S[i] = shape((x + .5 - w / 2) / h, (y + .5) / h); hard[i] = s > .085 && Math.abs(x + .5 - w / 2) / h < .13 ? 1 : s < -.24 ? -1 : 0; if (out0[i]) hard[i] = -1 }
  /* first look: the person = middle of the face and chest; the wall = the strip along the top and upper sides */
  const inset = Math.round(h * .05), core = new Int8Array(n); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const u = Math.min(x, w - 1 - x) / h, v = y / h, m = Math.abs(x + .5 - w / 2) / h; /* the edge strip follows the photo's own edge when it is zoomed out */
    const edge = out0[i] ? 0 : (x < w - 1 - inset && out0[i + inset]) || (x >= inset && out0[i - inset]) || (y >= inset && out0[i - inset * w]); core[i] = out0[i] ? 0 : S[i] > .05 && m < .2 ? 1 : (S[i] < -.05 && ((v < .07 && m > .24) || ((u < .07 || edge) && v < .66))) ? -1 : 0 }
  let side = new Uint8Array(n); for (let i = 0; i < n; i++) side[i] = S[i] > .012 ? 1 : 0;
  /* how different neighbors are, on average */
  const D = [[1, 0, 1], [0, 1, 1], [1, 1, .707], [-1, 1, .707]], df = (a, b) => { const x = px[a * 3] - px[b * 3], y = px[a * 3 + 1] - px[b * 3 + 1], z = px[a * 3 + 2] - px[b * 3 + 2]; return x * x + y * y + z * z };
  let sum = 0, cnt = 0; for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const i = y * w + x; sum += df(i, i + 1) + df(i, i + w); cnt += 2 } const beta = 1 / (2 * Math.max(6, sum / cnt));
  for (let it = 0; it < 4; it++) {
    const F = [], B = []; for (let i = 0; i < n; i++) { if (out0[i]) continue; if (it ? side[i] : core[i] > 0) F.push(i); else if (it || core[i] < 0) B.push(i) }
    if (F.length < 60 || B.length < 60) break;
    const f = gmm(px, F, 6, 1.5e-7), b = gmm(px, B, 5, 5e-9);
    const E = 2 + 8 * n, first = new Int32Array(n + 2), tw = new Float64Array(n + 2), dst = new Int32Array(E), next = new Int32Array(E), ew = new Float64Array(E); let e = 2;
    for (let i = 0; i < n; i++) { const q = i * 3; tw[i + 1] = hard[i] > 0 ? 900 : hard[i] < 0 ? -900 : Math.max(-14, Math.min(14, b(px[q], px[q + 1], px[q + 2]) - f(px[q], px[q + 1], px[q + 2]))) + Math.max(-3, Math.min(3, S[i] * 30)) }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; for (const [dx, dy, g] of D) { const X = x + dx, Y = y + dy; if (X < 0 || X >= w || Y >= h) continue; const j = Y * w + X, c = out0[i] || out0[j] ? 0 : 42 * g * Math.exp(-beta * df(i, j)) + .6 * g; dst[e] = j + 1; next[e] = first[i + 1]; first[i + 1] = e; ew[e++] = c; dst[e] = i + 1; next[e] = first[j + 1]; first[j + 1] = e; ew[e++] = c } }
    side = flow(n, first, tw, dst, next, ew);
  }
  /* keep the piece with the face; close holes */
  const flood = (want, seeds) => { const on = new Uint8Array(n), st = []; for (const s of seeds) if (side[s] === want && !on[s]) { on[s] = 1; st.push(s) } while (st.length) { const i = st.pop(), x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < n && !on[j] && side[j] === want) { on[j] = 1; st.push(j) } } return on };
  side = flood(1, [Math.round(h * HEAD.y) * w + (w >> 1)]);
  const rim = []; for (let x = 0; x < w; x++) rim.push(x); for (let y = 0; y < h; y++) rim.push(y * w, y * w + w - 1);
  const out = flood(0, rim); for (let i = 0; i < n; i++) side[i] = out[i] || out0[i] ? 0 : 1;
  /* soften: a color guided filter, only near the edge */
  const r = Math.max(3, Math.round(h / 60)), eps = 60, P = Float32Array.from(side), I = [0, 1, 2].map(j => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = px[i * 3 + j]; return a });
  const mul = (a, b) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * b[i]; return o }, mI = I.map(a => box(a, w, h, r)), mP = box(P, w, h, r), cIP = I.map(a => box(mul(a, P), w, h, r));
  const V = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]].map(([a, b]) => box(mul(I[a], I[b]), w, h, r)), A = [0, 1, 2].map(() => new Float32Array(n)), Bf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const m0 = mI[0][i], m1 = mI[1][i], m2 = mI[2][i], a = V[0][i] - m0 * m0 + eps, b = V[1][i] - m0 * m1, c = V[2][i] - m0 * m2, d = V[3][i] - m1 * m1 + eps, e = V[4][i] - m1 * m2, f = V[5][i] - m2 * m2 + eps, p0 = cIP[0][i] - m0 * mP[i], p1 = cIP[1][i] - m1 * mP[i], p2 = cIP[2][i] - m2 * mP[i];
    const X = d * f - e * e, Y = c * e - b * f, Z = b * e - c * d, det = a * X + b * Y + c * Z;
    const x = (X * p0 + Y * p1 + Z * p2) / det, y = (Y * p0 + (a * f - c * c) * p1 + (b * c - a * e) * p2) / det, z = (Z * p0 + (b * c - a * e) * p1 + (a * d - b * b) * p2) / det;
    A[0][i] = x; A[1][i] = y; A[2][i] = z; Bf[i] = mP[i] - x * m0 - y * m1 - z * m2;
  }
  const near = box(P, w, h, Math.max(2, r - 1));
  return { w, h, A: A.map(a => box(a, w, h, r)), B: box(Bf, w, h, r), near, side, wall: wallColor(px, side, w, h, out0) };
}
/* The wall's color around each spot, so its tint can be taken out of the hair edges. */
function wallColor(px, side, w, h, out0) {
  const n = w * h, r = Math.round(h / 16), k = new Float32Array(n), near = box(Float32Array.from(side), w, h, 2); for (let i = 0; i < n; i++) k[i] = near[i] < .02 && !out0[i] ? 1 : 0;
  const K = box(k, w, h, r); return [0, 1, 2].map(j => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = px[i * 3 + j] * k[i]; const o = box(a, w, h, r); for (let i = 0; i < n; i++) o[i] = K[i] > .01 ? o[i] / K[i] : -1; return o });
}
/* Full-size alpha and clean person colors from the small result. */
function finish(cut, rgba, W, H) {
  const { w, h, A, B, near, wall } = cut, N = W * H, alpha = new Float32Array(N), clean = new Uint8ClampedArray(rgba);
  for (let y = 0, i = 0; y < H; y++) {
    const fy = Math.min(h - 1.001, Math.max(0, (y + .5) * h / H - .5)), y0 = fy | 0, ty = fy - y0;
    for (let x = 0; x < W; x++, i++) {
      const fx = Math.min(w - 1.001, Math.max(0, (x + .5) * w / W - .5)), x0 = fx | 0, tx = fx - x0, a = y0 * w + x0, L = m => (m[a] * (1 - tx) + m[a + 1] * tx) * (1 - ty) + (m[a + w] * (1 - tx) + m[a + w + 1] * tx) * ty;
      if (rgba[i * 4 + 3] < 250) { alpha[i] = 0; continue } const m = L(near); if (m < .004) { alpha[i] = 0; continue } if (m > .996) { alpha[i] = 1; continue }
      const q = i * 4, v = smooth(.12, .9, L(A[0]) * rgba[q] + L(A[1]) * rgba[q + 1] + L(A[2]) * rgba[q + 2] + L(B)); alpha[i] = v;
      if (v > .02 && v < .985 && wall[0][a] >= 0) for (let j = 0; j < 3; j++) clean[q + j] = (rgba[q + j] - (1 - v) * wall[j][a]) / Math.max(v, .25);
    }
  }
  return { alpha, clean };
}
(typeof window !== 'undefined' ? window : globalThis).Cutout = { cutout, finish, shape, HEAD };
})();
