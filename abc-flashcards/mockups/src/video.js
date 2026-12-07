// ABC Flashcards — 10 s product animation (three.js, rendered frame by frame).
// Artwork comes unchanged from the finished print PDFs (prep_textures.py). Geometry in mm.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const P = new URLSearchParams(location.search);
const W = +P.get('w') || 960, H = +P.get('h') || 540;
const PORTRAIT = H > W;
const meta = await (await fetch('tex/meta.json')).json();
const { CW, CH, CR } = meta;
const T = 0.35, DEG = Math.PI / 180;
const v = (x, y, z) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ easing helpers
const clamp01 = x => Math.min(1, Math.max(0, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const ease = x => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ renderer / scene
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const loader = new THREE.TextureLoader();
const ANI = renderer.capabilities.getMaxAnisotropy();
async function tex(url) {
  const t = await loader.loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI; return t;
}
function noiseTexture(size, amp, blur) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const d = x.createImageData(size, size);
  let s = 12345; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < size * size; i++) { const g = 128 + (rnd() - 0.5) * amp; d.data.set([g, g, g, 255], i * 4); }
  x.putImageData(d, 0, 0); if (blur) { x.filter = `blur(${blur}px)`; x.drawImage(c, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const paper = noiseTexture(512, 120, 0.6); paper.repeat.set(5, 7);
const boxPaper = noiseTexture(512, 120, 0.6); boxPaper.repeat.set(14, 12);

// backdrop: floor sweeping into a wall (no horizon line)
{
  const prof = [];
  for (let z = 2400; z > -500; z -= 100) prof.push([z, 0]);
  for (let a = 0; a <= 90; a += 3) prof.push([-500 - 700 * Math.sin(a * DEG), 700 - 700 * Math.cos(a * DEG)]);
  prof.push([-1200, 4000]);
  const pos = [], idx = [];
  prof.forEach(([z, y]) => [-4000, 4000].forEach(x => pos.push(x, y, z)));
  for (let i = 0; i < prof.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf4ede6, roughness: 1, side: THREE.DoubleSide }));
  m.receiveShadow = true; scene.add(m);
}
scene.add(new THREE.HemisphereLight(0xffffff, 0xf2e8df, 1.25));
const key = new THREE.DirectionalLight(0xfff4e8, 2.3);
key.position.set(-320 + 150, 620, 380); key.target.position.set(150, 0, 0); scene.add(key.target);
key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
Object.assign(key.shadow.camera, { left: -560, right: 560, top: 560, bottom: -560, near: 10, far: 3000 });
key.shadow.radius = 5; key.shadow.bias = -0.00015; key.shadow.normalBias = 0.15;
scene.add(key);
const fill = new THREE.DirectionalLight(0xffffff, 0.55); fill.position.set(400, 250, 300); scene.add(fill);

// ------------------------------------------------------------------ cards
function roundedShape(w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(r, 0); s.lineTo(w - r, 0); s.absarc(w - r, r, r, -Math.PI / 2, 0);
  s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2);
  s.lineTo(r, h); s.absarc(r, h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(0, r); s.absarc(r, r, r, Math.PI, 1.5 * Math.PI);
  return s;
}
const cardShape = roundedShape(CW, CH, CR);
const edgeGeo = new THREE.ExtrudeGeometry(cardShape, { depth: T, bevelEnabled: false, curveSegments: 20 });
edgeGeo.translate(-CW / 2, -CH / 2, -T / 2);
const faceGeo = new THREE.ShapeGeometry(cardShape, 20);
{ const uv = faceGeo.attributes.uv, p = faceGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / CW, p.getY(i) / CH); }
faceGeo.translate(-CW / 2, -CH / 2, 0);
const edgeMat = new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.9 });
const cardMat = t => new THREE.MeshPhysicalMaterial({
  map: t, roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.45, bumpMap: paper, bumpScale: 0.25,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
const LETTERS = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
const cards = [];
for (const L of LETTERS) {
  const g = new THREE.Group();
  const e = new THREE.Mesh(edgeGeo, edgeMat); e.castShadow = e.receiveShadow = true; g.add(e);
  const f = new THREE.Mesh(faceGeo, cardMat(await tex(`tex/${L}_front_lo.png`)));
  f.position.z = T / 2 + 0.01; f.receiveShadow = true; g.add(f);
  const b = new THREE.Mesh(faceGeo, cardMat(await tex(`tex/${L}_back_lo.png`)));
  b.rotation.y = Math.PI; b.position.z = -T / 2 - 0.01; b.receiveShadow = true; g.add(b);
  scene.add(g); cards.push(g);
}

// ------------------------------------------------------------------ box (folded from the dieline, hinged parts animatable)
const C = meta.crop;
const { xb, xs1, xf, xs2, xe, yb, yt, W: BW, H: BH, D, LID, TUCK, DUST } = meta;
function rotAbout(axis, pivot, ang) {
  const m = new THREE.Matrix4().makeTranslation(pivot.x, pivot.y, pivot.z);
  m.multiply(new THREE.Matrix4().makeRotationAxis(axis.clone().normalize(), ang));
  m.multiply(new THREE.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z));
  return m;
}
const boxRoot = new THREE.Group(); boxRoot.matrixAutoUpdate = false; scene.add(boxRoot);
const art = await tex('tex/box_art.png'), inner = await tex('tex/box_inner.png');
const outMat = new THREE.MeshPhysicalMaterial({ map: art, alphaTest: 0.5, roughness: 0.42, clearcoat: 0.4,
  clearcoatRoughness: 0.3, bumpMap: boxPaper, bumpScale: 0.2, side: THREE.FrontSide });
const inMat = new THREE.MeshStandardMaterial({ map: inner, alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide });
const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: art, alphaTest: 0.5 });
function panel(r, O, ex, ey) {
  const [fx0, fy0, fx1, fy1] = r;
  const pos = [], uv = [];
  for (const [fx, fy] of [[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1]]) {
    const p = O.clone().addScaledVector(ex, fx - fx0).addScaledVector(ey, fy - fy0);
    pos.push(p.x, p.y, p.z); uv.push((fx - C[0]) / C[2], (fy - C[1]) / C[3]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals();
  const grp = new THREE.Group(); grp.matrixAutoUpdate = false;
  for (const mat of [outMat, inMat]) {
    const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = depthMat; grp.add(m);
  }
  boxRoot.add(grp); return grp;
}
panel([xf, yb, xs2, yt], v(-BW / 2, 0, D / 2), v(1, 0, 0), v(0, 1, 0));
panel([xs2, yb, xe, yt], v(BW / 2, 0, D / 2), v(0, 0, -1), v(0, 1, 0));
panel([xb, yb, xs1, yt], v(BW / 2, 0, -D / 2), v(-1, 0, 0), v(0, 1, 0));
panel([xs1, yb, xf, yt], v(-BW / 2, 0, -D / 2), v(0, 0, 1), v(0, 1, 0));
const lidG = panel([xb, yt, xs1, yt + LID], v(BW / 2, BH, -D / 2), v(-1, 0, 0), v(0, 0, 1));
const tuckG = panel([xb, yt + LID, xs1, yt + LID + TUCK], v(BW / 2, BH, D / 2 - 0.4), v(-1, 0, 0), v(0, -1, 0));
const yd = BH - 0.45;
const dustR = panel([xs2, yt, xe, yt + DUST], v(BW / 2, yd, D / 2), v(0, 0, -1), v(-1, 0, 0));
const dustL = panel([xs1, yt, xf, yt + DUST], v(-BW / 2, yd, -D / 2), v(0, 0, 1), v(1, 0, 0));
panel([xf, yb - LID, xs2, yb], v(-BW / 2, 0.05, -D / 2), v(1, 0, 0), v(0, 0, 1));
panel([xf, yb - LID - TUCK, xs2, yb - LID], v(-BW / 2, TUCK, -D / 2 + 0.4), v(1, 0, 0), v(0, -1, 0));
panel([xs2, yb - DUST, xe, yb], v(BW / 2 - DUST, 0.45, D / 2), v(0, 0, -1), v(1, 0, 0));
panel([xs1, yb - DUST, xf, yb], v(-BW / 2 + DUST, 0.45, -D / 2), v(0, 0, 1), v(-1, 0, 0));

function setBox(lidA, tuckA, dustA, layA, layK = 0) {
  const Ml = rotAbout(v(1, 0, 0), v(0, BH, -D / 2), lidA * DEG);
  lidG.matrix.copy(Ml);
  tuckG.matrix.copy(Ml.clone().multiply(rotAbout(v(1, 0, 0), v(0, BH, D / 2), tuckA * DEG)));
  dustR.matrix.copy(rotAbout(v(0, 0, 1), v(BW / 2, yd, 0), -dustA * DEG));
  dustL.matrix.copy(rotAbout(v(0, 0, 1), v(-BW / 2, yd, 0), dustA * DEG));
  const lay = rotAbout(v(1, 0, 0), v(0, 0, -D / 2), layA * DEG);
  boxRoot.matrix.copy(new THREE.Matrix4().makeTranslation(BOX_END.x * layK, 0.05, BOX_END.z * layK).multiply(lay));
  boxRoot.matrixWorldNeedsUpdate = true;
}

// ------------------------------------------------------------------ choreography
// in-box pose: A at the front of the stack, standing, fronts facing +z
const inBox = i => v(0, 0.55 + CH / 2, D / 2 - 1.3 - T / 2 - i * T);
// fan: rainbow arc above the box, centre cards on top
const PIV = v(0, 70, 26), R0 = 150;
const fanAng = i => (75 - 150 * i / 25) * DEG;
const layer = i => (i <= 12 ? i : 24.5 - i);      // unique layer per card, M on top
function fanPos(i) {
  const a = fanAng(i), r = R0 + CH / 2;
  return v(PIV.x - Math.sin(a) * r, PIV.y + Math.cos(a) * r, PIV.z + layer(i) * 0.7);
}
const qFan = i => new THREE.Quaternion().setFromAxisAngle(v(0, 0, 1), fanAng(i));
const qFlip = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.PI);
// flat lay grid beside the box (box lies on its back with the top pointing to -z)
const GAP = 8, COLS = PORTRAIT ? 4 : 7;
const ROWS = Math.ceil(26 / COLS);
const GW = COLS * CW + (COLS - 1) * GAP, GH = ROWS * CH + (ROWS - 1) * GAP;
// landscape: box (lying) on the left, 7x4 grid to its right; portrait: 4x7 grid, box beside Y and Z
const GX0 = PORTRAIT ? -GW / 2 : BW / 2 + 30, GZC = PORTRAIT ? -40 : -55;
const GZ0 = GZC - GH / 2;
function gridPos(i) {
  const r = Math.floor(i / COLS), c = i % COLS;
  return v(GX0 + CW / 2 + c * (CW + GAP), T / 2 + 0.02, GZ0 + CH / 2 + r * (CH + GAP));
}
// where the lying box ends up (offset of the box origin), so the flat lid clears the cards above it
const BOX_END = PORTRAIT
  ? v(GX0 + 2 * (CW + GAP) + (2 * CW + GAP) / 2, 0, GZ0 + (ROWS - 2) * (CH + GAP) + CH + 6 + D / 2 + BH + LID + TUCK)
  : v(0, 0, 0);
const qFlat = new THREE.Quaternion().setFromAxisAngle(v(1, 0, 0), -Math.PI / 2);   // face up, top toward -z

const tmpQ = new THREE.Quaternion();
function bez(p0, p1, p2, k) {
  return p0.clone().multiplyScalar((1 - k) * (1 - k)).addScaledVector(p1, 2 * (1 - k) * k).addScaledVector(p2, k * k);
}
const qBackUp = qFlat.clone().multiply(qFlip);          // lying face down, top still toward -z
// departure order from the fan: top layer first (M), then outward, so no card ever passes through another
const depart = i => 6.0 + (12 - layer(i)) * 2 * 0.021;
function poseCard(i, t) {
  const c = cards[i];
  const s0 = 3.7 + 0.045 * i;            // leave the box into the fan
  const d0 = depart(i);                  // fan -> flat lay (face up)
  const f0 = 7.25 + 0.022 * i;           // flip wave on the table: fronts -> backs
  const b0 = 8.35 + 0.022 * i;           // flip wave back: backs -> fronts
  let pos, q;
  if (t < s0) { pos = inBox(i); q = new THREE.Quaternion(); }
  else if (t < d0) {
    const k = ease(seg(t, s0, s0 + 1.1));
    const p0 = inBox(i), p2 = fanPos(i);
    const p1 = v(0, CH / 2 + BH + 70, p0.z + 8);
    if (k < 0.35) pos = p0.clone().lerp(v(p0.x, p1.y - 30, p0.z), smooth(k / 0.35));
    else pos = bez(v(p0.x, p1.y - 30, p0.z), p1, p2, ease((k - 0.35) / 0.65));
    q = new THREE.Quaternion().slerp(qFan(i), smooth(seg(k, 0.3, 1)));
  } else if (t < f0) {
    const k = seg(t, d0, d0 + 0.75);
    const p0 = fanPos(i), pa = p0.clone().add(v(0, 0, 55)), p2 = gridPos(i);
    if (k < 0.22) { pos = p0.clone().lerp(pa, smooth(k / 0.22)); q = qFan(i); }
    else {
      const kk = ease((k - 0.22) / 0.78);
      const p1 = v(lerp(pa.x, p2.x, 0.5), Math.max(pa.y, p2.y) + 40, lerp(pa.z, p2.z, 0.5) + 30);
      pos = bez(pa, p1, p2, kk); q = qFan(i).clone().slerp(qFlat, kk);
    }
  } else {
    const g = gridPos(i);
    const k1 = seg(t, f0, f0 + 0.3), k2 = seg(t, b0, b0 + 0.3);
    const th = Math.PI * (smooth(k1) - smooth(k2));          // 0 -> pi (back up) -> 0 (front up)
    pos = g.clone(); pos.y += (CW / 2) * Math.abs(Math.sin(th)) + (th > 0.001 ? 0.4 : 0);
    q = qFlat.clone().multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), th));
  }
  c.position.copy(pos); c.quaternion.copy(q);
}

// camera keyframes: [t, target, azimuth°, elevation°, fit width, fit height]
// framing of the final hero frame (bounding box of grid + lying box incl. its open lid)
const HX0 = PORTRAIT ? GX0 : -BW / 2, HX1 = GX0 + GW;
const HZ0 = Math.min(GZ0, BOX_END.z - D / 2 - BH - LID - TUCK), HZ1 = Math.max(GZ0 + GH, BOX_END.z - D / 2);
const GRID_CX = (HX0 + HX1) / 2, HERO_Z = (HZ0 + HZ1) / 2 - 6;
const HW = (HX1 - HX0) * 1.12 / (PORTRAIT ? 0.82 : 1), HH = (HZ1 - HZ0) * 1.12;
const KF = [
  [0.0, v(0, 46, 0), 48, 16, 150, 182],
  [3.0, v(0, 47, 0), 34, 14, 118, 132],
  [3.6, v(0, 66, 0), 28, 13, 200, 215],
  [4.6, v(0, 140, 12), 14, 10, 470, 330],
  [5.8, v(0, 160, 20), 5, 8, 560, 330],
  [6.1, v(0, 150, 20), 3, 10, 575, 340],
  [7.3, v(GRID_CX, 0, HERO_Z + 30), 8, 52, HW * 0.92, HH * 0.80],
  [8.3, v(GRID_CX, 0, HERO_Z + 25), 4, 60, HW * 0.94, HH * 0.86],
  [9.6, v(GRID_CX, 0, HERO_Z), 0, 88.5, HW, HH],
  [10.0, v(GRID_CX, 0, HERO_Z), 0, 88.5, HW * 1.012, HH * 1.012],
];
const cam = new THREE.PerspectiveCamera(PORTRAIT ? 38 : 28, W / H, 20, 6000);
function camAt(t) {
  let a = KF[0], b = KF[KF.length - 1];
  for (let i = 0; i < KF.length - 1; i++) if (t >= KF[i][0] && t <= KF[i + 1][0]) { a = KF[i]; b = KF[i + 1]; break; }
  const k = ease(seg(t, a[0], b[0]));
  const target = a[1].clone().lerp(b[1], k);
  const az = lerp(a[2], b[2], k) * DEG, el = lerp(a[3], b[3], k) * DEG;
  let fw = lerp(a[4], b[4], k), fh = lerp(a[5], b[5], k);
  if (PORTRAIT) fw *= 0.82;
  const tv = Math.tan(cam.fov * DEG / 2);
  const d = Math.max(fh / 2 / tv, fw / 2 / (tv * cam.aspect)) + 40;
  cam.position.set(target.x + d * Math.cos(el) * Math.sin(az), target.y + d * Math.sin(el), target.z + d * Math.cos(el) * Math.cos(az));
  cam.up.set(0, 1, 0);
  cam.lookAt(target);
}

function frame(t) {
  // box: lid + dust flaps open 3.0–3.75 s; box lies down beside the flat lay 8.0–8.9 s
  const o = ease(seg(t, 3.0, 3.75)), dl = ease(seg(t, 3.2, 3.75)), lay = ease(seg(t, 8.0, 8.9));
  setBox(lerp(lerp(0, -112, o), -89, lay), lerp(lerp(0, -62, o), -88, lay), lerp(0, 98, dl), -90 * lay, lay);
  for (let i = 0; i < 26; i++) poseCard(i, t);
  camAt(t);
  renderer.render(scene, cam);
}
window.renderFrame = t => { frame(t); return renderer.domElement.toDataURL('image/png'); };
window.READY = true;
