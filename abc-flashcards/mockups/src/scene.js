// ABC Flashcards — 3D preview mockups (three.js). Artwork is applied as-is from the
// finished PDFs (see prep_textures.py); geometry is built in millimetres from the dieline.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const P = new URLSearchParams(location.search);
const VIEW = P.get('view') || '1';
const W = +P.get('w') || 1200, H = +P.get('h') || 800;
const LO = P.get('lo') === '1';
const meta = await (await fetch('tex/meta.json')).json();
const { CW, CH, CR } = meta;
const T = 0.35;            // 300 gsm card thickness (mm)
const DEG = Math.PI / 180;

// ------------------------------------------------------------------ renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const loader = new THREE.TextureLoader();
const ANI = renderer.capabilities.getMaxAnisotropy();
const texCache = {};
async function tex(url) {
  if (texCache[url]) return texCache[url];
  const t = await loader.loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI;
  return (texCache[url] = t);
}

// ------------------------------------------------------------------ procedural paper grain
function noiseTexture(size, amp, blur) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d');
  const d = x.createImageData(size, size);
  let s = 12345; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < size * size; i++) { const v = 128 + (rnd() - 0.5) * amp; d.data.set([v, v, v, 255], i * 4); }
  x.putImageData(d, 0, 0);
  if (blur) { x.filter = `blur(${blur}px)`; x.drawImage(c, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const paper = noiseTexture(512, 120, 0.6);
paper.repeat.set(5, 7);
const boxPaper = noiseTexture(512, 120, 0.6);
boxPaper.repeat.set(14, 12);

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
function cardMat(t) {
  return new THREE.MeshPhysicalMaterial({
    map: t, roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.45,
    bumpMap: paper, bumpScale: 0.25, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  });
}
const LETTERS = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
async function makeCard(L, hi = false) {
  const sfx = (hi && !LO) ? '' : '_lo';
  const g = new THREE.Group();
  const e = new THREE.Mesh(edgeGeo, edgeMat); e.castShadow = e.receiveShadow = true; g.add(e);
  const f = new THREE.Mesh(faceGeo, cardMat(await tex(`tex/${L}_front${sfx}.png`)));
  f.position.z = T / 2 + 0.01; f.receiveShadow = true; g.add(f);
  const b = new THREE.Mesh(faceGeo, cardMat(await tex(`tex/${L}_back${sfx}.png`)));
  b.rotation.y = Math.PI; b.position.z = -T / 2 - 0.01; b.receiveShadow = true; g.add(b);
  g.userData.letter = L;
  return g;
}
// lay a card flat on the table, face up, rotated by `rot` (deg) about vertical; y = bottom of card
function layFlat(card, x, z, rot = 0, y = 0, faceUp = true) {
  card.rotation.set(faceUp ? -Math.PI / 2 : Math.PI / 2, 0, 0);
  const holder = new THREE.Group(); holder.add(card);
  holder.position.set(x, y + T / 2, z); holder.rotation.y = rot * DEG;
  return holder;
}

// ------------------------------------------------------------------ box (folded from the flat dieline)
const C = meta.crop; // [x, y, w, h] in flat mm
const v = (x, y, z) => new THREE.Vector3(x, y, z);
function rotAbout(axis, pivot, ang) {
  const m = new THREE.Matrix4().makeTranslation(pivot.x, pivot.y, pivot.z);
  m.multiply(new THREE.Matrix4().makeRotationAxis(axis.clone().normalize(), ang));
  m.multiply(new THREE.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z));
  return m;
}
async function makeBox({ open = false } = {}) {
  const art = await tex('tex/box_art.png');
  const inner = await tex('tex/box_inner.png');
  const outMat = new THREE.MeshPhysicalMaterial({
    map: art, alphaTest: 0.5, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3,
    bumpMap: boxPaper, bumpScale: 0.2, side: THREE.FrontSide,
  });
  const inMat = new THREE.MeshStandardMaterial({ map: inner, alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide });
  const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: art, alphaTest: 0.5 });
  const { xb, xs1, xf, xs2, xe, yb, yt, W: BW, H: BH, D, LID, TUCK, DUST } = meta;
  const g = new THREE.Group();
  const I = new THREE.Matrix4();
  function panel(r, O, ex, ey, M = I) {
    const [fx0, fy0, fx1, fy1] = r;
    const pts = [[fx0, fy0], [fx1, fy0], [fx1, fy1], [fx0, fy1]];
    const pos = [], uv = [];
    for (const [fx, fy] of pts) {
      const p = O.clone().addScaledVector(ex, fx - fx0).addScaledVector(ey, fy - fy0);
      pos.push(p.x, p.y, p.z); uv.push((fx - C[0]) / C[2], (fy - C[1]) / C[3]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeVertexNormals();
    geo.applyMatrix4(M); geo.computeVertexNormals();
    for (const mat of [outMat, inMat]) {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true; m.customDepthMaterial = depthMat;
      g.add(m);
    }
  }
  panel([xf, yb, xs2, yt], v(-BW / 2, 0, D / 2), v(1, 0, 0), v(0, 1, 0));          // front
  panel([xs2, yb, xe, yt], v(BW / 2, 0, D / 2), v(0, 0, -1), v(0, 1, 0));          // right side
  panel([xb, yb, xs1, yt], v(BW / 2, 0, -D / 2), v(-1, 0, 0), v(0, 1, 0));         // back
  panel([xs1, yb, xf, yt], v(-BW / 2, 0, -D / 2), v(0, 0, 1), v(0, 1, 0));         // left side
  const Mlid = open ? rotAbout(v(1, 0, 0), v(0, BH, -D / 2), -112 * DEG) : I;
  panel([xb, yt, xs1, yt + LID], v(BW / 2, BH, -D / 2), v(-1, 0, 0), v(0, 0, 1), Mlid);  // top lid
  const Mtuck = open ? Mlid.clone().multiply(rotAbout(v(1, 0, 0), v(0, BH, D / 2), -62 * DEG)) : I;
  panel([xb, yt + LID, xs1, yt + LID + TUCK], v(BW / 2, BH, D / 2 - 0.4), v(-1, 0, 0), v(0, -1, 0), Mtuck);
  const yd = BH - 0.45;
  panel([xs2, yt, xe, yt + DUST], v(BW / 2, yd, D / 2), v(0, 0, -1), v(-1, 0, 0),
        open ? rotAbout(v(0, 0, 1), v(BW / 2, yd, 0), -98 * DEG) : I);              // dust flaps (top)
  panel([xs1, yt, xf, yt + DUST], v(-BW / 2, yd, -D / 2), v(0, 0, 1), v(1, 0, 0),
        open ? rotAbout(v(0, 0, 1), v(-BW / 2, yd, 0), 98 * DEG) : I);
  panel([xf, yb - LID, xs2, yb], v(-BW / 2, 0, -D / 2), v(1, 0, 0), v(0, 0, 1));   // bottom lid
  panel([xf, yb - LID - TUCK, xs2, yb - LID], v(-BW / 2, TUCK, -D / 2 + 0.4), v(1, 0, 0), v(0, -1, 0));
  panel([xs2, yb - DUST, xe, yb], v(BW / 2 - DUST, 0.45, D / 2), v(0, 0, -1), v(1, 0, 0));
  panel([xs1, yb - DUST, xf, yb], v(-BW / 2 + DUST, 0.45, -D / 2), v(0, 0, 1), v(-1, 0, 0));
  const outer = new THREE.Group(); g.position.y = 0.05; outer.add(g);
  return outer;
}
// box lying on its back, front panel facing up
function lieBack(box, x, z, rot = 0) {
  box.rotation.x = -Math.PI / 2;
  const h = new THREE.Group(); h.add(box);
  box.position.set(0, meta.D / 2, -meta.H / 2);
  const p = new THREE.Group(); p.add(h);
  h.position.z = meta.H / 2;     // centre the footprint
  p.position.set(x, 0, z); p.rotation.y = rot * DEG;
  return p;
}

// ------------------------------------------------------------------ environment
function softShadowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.filter = 'blur(22px)'; x.fillStyle = 'rgba(0,0,0,1)'; x.fillRect(48, 48, 160, 160);
  return new THREE.CanvasTexture(c);
}
const contactTex = softShadowTex();
function contactShadow(w, d, opacity = 0.35) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, d * 1.6),
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.04; m.renderOrder = -1;
  return m;
}
function cyclorama(color) {
  // floor that sweeps up into a backdrop (no horizon line)
  const prof = [];
  for (let z = 1600; z > -300; z -= 100) prof.push([z, 0]);
  for (let a = 0; a <= 90; a += 3) prof.push([-300 - 500 * Math.sin(a * DEG), 500 - 500 * Math.cos(a * DEG)]);
  prof.push([-800, 3000]);
  const pos = [], idx = [];
  const xs = [-3000, 3000];
  prof.forEach(([z, y]) => xs.forEach(x => pos.push(x, y, z)));
  for (let i = 0; i < prof.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  return m;
}
function woodTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 2048;
  const x = c.getContext('2d');
  let s = 777; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const plank = 2048 / 6;
  for (let p = 0; p < 6; p++) {
    const base = [222 + rnd() * 10, 190 + rnd() * 10, 150 + rnd() * 10];
    x.fillStyle = `rgb(${base.map(Math.round).join(',')})`; x.fillRect(p * plank, 0, plank, 2048);
    for (let k = 0; k < 120; k++) {
      const xx = p * plank + rnd() * plank, w = 0.6 + rnd() * 2.2, dk = 10 + rnd() * 26;
      x.strokeStyle = `rgba(${130 - dk},${92 - dk},${60 - dk},${0.08 + rnd() * 0.12})`; x.lineWidth = w;
      x.beginPath(); x.moveTo(xx, 0);
      for (let yy = 0; yy <= 2048; yy += 64) x.lineTo(xx + Math.sin(yy / 300 + k) * 6 + Math.sin(yy / 90 + p) * 1.5, yy);
      x.stroke();
    }
    x.fillStyle = 'rgba(90,60,35,0.35)'; x.fillRect(p * plank, 0, 2, 2048);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANI;
  return t;
}
function lights({ key = [-320, 520, 380], keyI = 2.3, hemiI = 1.25, warm = 0xfff4e8, ground = 0xf2e8df, span = 320 } = {}) {
  scene.add(new THREE.HemisphereLight(0xffffff, ground, hemiI));
  const k = new THREE.DirectionalLight(warm, keyI);
  k.position.set(...key); k.castShadow = true;
  k.shadow.mapSize.set(4096, 4096);
  Object.assign(k.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 10, far: 2500 });
  k.shadow.radius = 5; k.shadow.bias = -0.00015; k.shadow.normalBias = 0.15;
  scene.add(k);
  const f = new THREE.DirectionalLight(0xffffff, 0.55); f.position.set(400, 250, 300); scene.add(f);
  return k;
}
function camera(pos, target, fov = 28) {
  const c = new THREE.PerspectiveCamera(fov, W / H, 10, 8000);
  c.position.set(...pos); c.lookAt(...target);
  return c;
}
const BG = 0xf4ede6;   // soft warm white backdrop (same for every studio view)

// ------------------------------------------------------------------ views
async function view1() {           // closed box, 3/4 angle
  scene.add(cyclorama(BG)); lights();
  const box = await makeBox(); box.rotation.y = -8 * DEG; scene.add(box);
  const cs = contactShadow(meta.W, meta.D + 6, 0.45); box.add(cs);
  return camera([215, 165, 330], [4, 45, 0], 17);
}

async function view2() {           // open box, cards partly pulled out
  scene.add(cyclorama(BG)); lights({ key: [-260, 560, 420] });
  const root = new THREE.Group(); root.rotation.y = -8 * DEG; scene.add(root);
  root.add(await makeBox({ open: true }));
  root.add(contactShadow(meta.W, meta.D + 6, 0.45));
  // the front cards are pulled up as a loose group (each one a little lower than the one in front)
  const lift = { A: 34, B: 31.5, C: 29, D: 26.5, E: 24, F: 21.5, G: 19 }, tilt = {};
  for (let k = 0; k < 26; k++) {
    const L = LETTERS[k];
    const card = await makeCard(L, k < 3);
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.5 + (lift[L] || 0), meta.D / 2 - 1.3 - T / 2 - k * T);
    card.position.y = CH / 2;
    pivot.rotation.z = (tilt[L] || 0) * DEG;
    pivot.add(card); root.add(pivot);
  }
  return camera([170, 300, 250], [2, 72, -4], 22);
}

async function view3() {           // fan of all 26 (fronts) + front/back pair
  scene.add(cyclorama(BG)); lights({ key: [-300, 700, 300], span: 520 });
  const R = 352, a0 = 172, a1 = 8;
  for (let i = 0; i < 26; i++) {
    const L = LETTERS[i];
    const a = (a0 + (a1 - a0) * i / 25) * DEG;
    const card = await makeCard(L);
    const h = layFlat(card, R * Math.cos(a), 60 - R * Math.sin(a), (a / DEG) - 90, i * (T + 0.02));
    scene.add(h);
  }
  const fA = await makeCard('A', true), bA = await makeCard('A', true);
  scene.add(layFlat(fA, -37, -40, 0));
  scene.add(layFlat(bA, 37, -40, 0, 0, false));
  return camera([0, 1180, 330], [0, 0, -165], 30);
}

async function view4() {           // flat lay: A–Z grid + box
  scene.add(cyclorama(BG)); lights({ key: [-350, 900, 300], span: 420 });
  const gap = 9, cols = 7;
  const gw = cols * CW + (cols - 1) * gap, gh = 4 * CH + 3 * gap;
  for (let i = 0; i < 26; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    const x = -gw / 2 + CW / 2 + c * (CW + gap), z = -gh / 2 + CH / 2 + r * (CH + gap);
    scene.add(layFlat(await makeCard(LETTERS[i]), x, z, 0));
  }
  const bx = -gw / 2 + CW / 2 + 5.5 * (CW + gap), bz = -gh / 2 + CH / 2 + 3 * (CH + gap);
  const box = lieBack(await makeBox(), bx, bz, 0);
  scene.add(box);
  const cs = contactShadow(meta.W, meta.H, 0.4); cs.position.set(bx, 0.04, bz); scene.add(cs);
  return camera([0, 1350, 120], [0, 0, -8], 24);
}

async function view5() {           // lifestyle: child's hand holding a card, wooden table, window light
  const wood = woodTexture(); wood.repeat.set(1.4, 1.4);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400),
    new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62 }));
  table.rotation.x = -Math.PI / 2; table.rotation.z = Math.PI / 2; table.receiveShadow = true; scene.add(table);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1500), new THREE.MeshStandardMaterial({ color: 0xf6f0e8, roughness: 1 }));
  wall.position.set(0, 600, -700); scene.add(wall);
  lights({ key: [-480, 420, 120], keyI: 2.6, hemiI: 1.15, warm: 0xfff0dc, ground: 0xe8d6c0, span: 380 });

  // cards on the table
  for (const [L, x, z, r] of [['B', 58, 28, 14], ['C', 112, -32, -9], ['D', -95, 52, -12], ['S', 150, 70, 22]])
    scene.add(layFlat(await makeCard(L, true), x, z, r));
  const box = lieBack(await makeBox(), -120, -110, 28); scene.add(box);

  // held card + hand
  const card = await makeCard('A', true);
  const held = new THREE.Group(); held.add(card);
  held.position.set(-5, 102, 30); held.rotation.set(-14 * DEG, 16 * DEG, 4 * DEG);
  held.add(makeHand());
  scene.add(held);
  return camera([70, 150, 360], [8, 78, 0], 30);
}

function makeHand() {
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xf0c3a0, roughness: 0.55, sheen: 0.5,
    sheenColor: new THREE.Color(0xffb8a0), sheenRoughness: 0.6, clearcoat: 0.05 });
  const nail = new THREE.MeshPhysicalMaterial({ color: 0xf7d6cc, roughness: 0.3, clearcoat: 0.4 });
  const g = new THREE.Group();
  function capsule(a, b, r, mat = skin) {
    a = v(...a); b = v(...b);
    const len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 16, 32), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize());
    m.castShadow = m.receiveShadow = true;
    g.add(m); return m;
  }
  function blob(c, r, mat = skin) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat);
    m.position.set(...c); m.scale.set(...r); m.castShadow = m.receiveShadow = true; g.add(m); return m;
  }
  const L = -CW / 2;   // card left edge
  // thumb on the front, fingers behind the card
  capsule([L - 14, -24, 7.5], [L + 8, -15, 5.2], 5.6);
  blob([L + 7.6, -15.2, 9.6], [3.6, 3.0, 1.0], nail);
  const fingers = [[-1, 5.0], [-11, 5.3], [-21, 5.0], [-30, 4.3]];
  fingers.forEach(([y, r], i) => {
    capsule([L - 16, y - 2, -7], [L + 10 - i * 2, y + 1, -r - 0.4], r);
  });
  blob([L - 22, -16, -3], [15, 21, 9.5]);          // palm
  capsule([L - 27, -26, -3], [L - 85, -95, -6], 13);  // wrist / forearm
  return g;
}

const views = { 1: view1, 2: view2, 3: view3, 4: view4, 5: view5, 6: view6 };

async function view6() {           // stack of 26 beside the closed box (real thickness)
  scene.add(cyclorama(BG)); lights({ key: [-300, 420, 380] });
  let s = 99; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) - 0.5;
  for (let i = 25; i >= 0; i--) {     // Z at the bottom, A on top
    const k = 25 - i;
    scene.add(layFlat(await makeCard(LETTERS[i], i === 0), 48 + rnd() * 1.2, 4 + rnd() * 1.2, -10 + rnd() * 1.6, k * T));
  }
  const cs = contactShadow(CW, CH, 0.35); cs.position.set(48, 0.04, 4); cs.rotation.z = -10 * DEG; scene.add(cs);
  const box = await makeBox(); box.position.set(-50, 0, -10); box.rotation.y = 12 * DEG; scene.add(box);
  const cb = contactShadow(meta.W, meta.D + 6, 0.45); cb.position.set(-50, 0.04, -10); cb.rotation.z = 12 * DEG; scene.add(cb);
  return camera([150, 120, 340], [0, 32, 0], 27);
}

const cam = await views[VIEW]();
renderer.render(scene, cam);
window.DONE = true;
