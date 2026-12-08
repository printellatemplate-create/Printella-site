/* Tindahan ni Lola: 3D diorama of the store for the title screen and the end-of-day night shot.
   The world is low-poly 3D; the people and Mingming are the game's own 2D SVG art, used as billboards. */
import * as THREE from './vendor/three.module.min.js';

const cv = document.getElementById('d3');
const noop = { show() {}, enter() {}, hide() {} };
window.Diorama = noop;

let R;
try {
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' });
} catch (e) { R = null; }

if (R) init();

function init() {
  document.body.classList.add('has3d');
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 2, 0.1, 120);
  const rnd = mulberry(7);

  /* ---------- canvas textures ---------- */
  function tex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  const planks = (base, dark, light) => tex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = dark; g.fillRect(x + 30, 0, 2, h);
      g.fillStyle = light; g.fillRect(x + 2, 0, 1, h);
    }
    const gr = g.createLinearGradient(0, h * .6, 0, h); gr.addColorStop(0, 'rgba(60,40,20,0)'); gr.addColorStop(1, 'rgba(60,40,20,.22)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, [3, 1]);
  const tin = tex(256, 64, (g, w, h) => {
    for (let x = 0; x < w; x += 16) {
      const gr = g.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, '#8e989e'); gr.addColorStop(.5, '#d5dadd'); gr.addColorStop(1, '#7d878d');
      g.fillStyle = gr; g.fillRect(x, 0, 16, h);
    }
    for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(150,80,30,${.08 + rnd() * .15})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 8 + rnd() * 30); }
  }, [3, 1]);
  const asphalt = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#5d5a57'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},.07)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
  }, [10, 2]);
  const concrete = tex(256, 64, (g, w, h) => {
    g.fillStyle = '#cfc6b4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,80,60,.35)'; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  }, [6, 1]);
  const grillT = tex(256, 128, (g, w, h) => {
    g.strokeStyle = '#2f6f73'; g.lineWidth = 3;
    for (let k = -h; k < w + h; k += 22) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); g.beginPath(); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
    g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.clearRect(70, h - 44, 64, 38); g.strokeRect(70, h - 44, 64, 38); // the abutan hole
  });
  const interior = tex(1024, 512, (g, w, h) => {
    g.fillStyle = '#9cc8ae'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 48) { g.fillStyle = '#86b296'; g.fillRect(x + 46, 0, 2, h); }
    const cols = ['#c8432f', '#f2b632', '#3f7d4e', '#4f7fb0', '#e88a3a', '#f49ac1', '#fff3c4', '#8a5330'];
    [150, 290, 430].forEach(y => {
      g.fillStyle = '#8a5330'; g.fillRect(0, y, w, 14); g.fillStyle = '#5a3418'; g.fillRect(0, y + 14, w, 5);
      for (let x = 12; x < w - 30;) {
        const t = rnd(), c = cols[Math.floor(rnd() * cols.length)];
        if (t < .4) { const bw = 26 + rnd() * 10, bh = 40 + rnd() * 30; g.fillStyle = c; g.fillRect(x, y - bh, bw, bh); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 4, y - bh * .7, bw - 8, 10); x += bw + 4; }
        else if (t < .7) { for (let k = 0; k < 3; k++) { g.fillStyle = c; g.beginPath(); g.ellipse(x + 13, y - 10 - k * 18, 13, 9, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x, y - 12 - k * 18, 26, 3); } x += 30; }
        else { g.fillStyle = 'rgba(220,240,250,.55)'; g.fillRect(x, y - 70, 40, 70); g.fillStyle = c; for (let k = 0; k < 9; k++) g.fillRect(x + 4 + (k % 3) * 11, y - 64 + Math.floor(k / 3) * 20, 8, 12); g.fillStyle = '#c8432f'; g.fillRect(x - 2, y - 78, 44, 9); x += 46; }
      }
    });
    for (let i = 0; i < 7; i++) { const x = 60 + i * 140; g.strokeStyle = '#7a6450'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 120); g.stroke();
      for (let k = 0; k < 5; k++) { g.fillStyle = cols[(i + k) % cols.length]; g.fillRect(x - 11, 8 + k * 22, 22, 19); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 7, 12 + k * 22, 14, 5); } }
  });
  const shutterT = tex(512, 256, (g, w, h) => {
    for (let y = 0; y < h; y += 16) { const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#b6c0c4'); gr.addColorStop(.6, '#98a4a9'); gr.addColorStop(1, '#7c878c'); g.fillStyle = gr; g.fillRect(0, y, w, 16); }
    g.save(); g.translate(w / 2, h / 2); g.rotate(-.05);
    g.fillStyle = '#f6e7c8'; g.fillRect(-130, -42, 260, 84);
    g.fillStyle = '#c8432f'; g.font = '700 54px Kalam, cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Sarado po!', 0, 4); g.restore();
  });
  const leafT = tex(128, 512, (g, w, h) => {
    g.strokeStyle = '#3f6e3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    for (let y = 10; y < h; y += 14) { const l = (w / 2 - 4) * Math.sin(Math.PI * (y / h)) + 8; g.strokeStyle = y % 28 ? '#4f8f5a' : '#5ea766'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 - l, y + 26); g.moveTo(w / 2, y); g.lineTo(w / 2 + l, y + 26); g.stroke(); }
  });

  /* ---------- helpers ---------- */
  const M = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .85, metalness: 0 }, o));
  const box = (w, h, d, mat, x, y, z, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m;
  };
  const world = new THREE.Group(); scene.add(world);

  /* ---------- ground: sidewalk, road, verge ---------- */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), M({ color: '#8fa66a' }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  box(30, .12, 1.8, M({ map: concrete }), 0, .06, 2.95, false);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 5), M({ map: asphalt, roughness: .95 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, .01, 6.4); road.receiveShadow = true; scene.add(road);
  for (let x = -28; x < 28; x += 3) box(1.6, .005, .12, M({ color: '#efe6cf' }), x, .02, 6.4, false);

  /* ---------- the store ---------- */
  const wallM = M({ map: planks('#b9dac4', '#86b296', '#d4ecdc') });
  const woodM = M({ color: '#8a5330' });
  box(.7, 3.3, .16, wallM, -2.65, 1.65, 2); box(.7, 3.3, .16, wallM, 2.65, 1.65, 2);
  box(4.6, .85, .16, wallM, 0, 2.875, 2); box(4.6, .95, .16, wallM, 0, .475, 2);
  box(.16, 3.3, 4, wallM, -3.0, 1.65, 0); box(.16, 3.3, 4, wallM, 3.0, 1.65, 0); box(6, 3.6, .16, wallM, 0, 1.8, -2);
  box(4.9, .09, .55, M({ color: '#c48a52' }), 0, .99, 2.2);           // counter ledge
  box(4.78, .1, .1, woodM, 0, 2.47, 2.08); box(.1, 1.55, .1, woodM, -2.34, 1.72, 2.08); box(.1, 1.55, .1, woodM, 2.34, 1.72, 2.08);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.9), M({ map: interior, roughness: 1 }));
  back.position.set(0, 1.5, -1.9); scene.add(back);
  box(5.8, .05, 3.8, M({ color: '#7a5a3a' }), 0, .9, 0, false);       // inner counter top
  const grill = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.5), new THREE.MeshStandardMaterial({ map: grillT, transparent: true, opacity: .7, alphaTest: .3, side: THREE.DoubleSide, roughness: .5, metalness: .3 }));
  grill.position.set(0, 1.72, 2.1); scene.add(grill);
  const shutter = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.5), M({ map: shutterT, metalness: .35, roughness: .55 }));
  shutter.position.set(0, 1.72, 2.16); scene.add(shutter);
  // shed roof, sloping down to the street
  const roof = new THREE.Mesh(new THREE.BoxGeometry(7, .06, 5.6), M({ map: tin, metalness: .55, roughness: .45 }));
  roof.position.set(0, 3.55, .55); roof.rotation.x = .16; roof.castShadow = roof.receiveShadow = true; scene.add(roof);
  box(.12, 3.1, .12, woodM, -3.2, 1.55, 3.1); box(.12, 3.1, .12, woodM, 3.2, 1.55, 3.1);
  // painted sign
  let signMesh;
  const makeSign = () => {
    const t = tex(1024, 192, (g, w, h) => {
      g.fillStyle = '#efd3a0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5330'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 104px Kalam, cursive';
      g.fillStyle = '#2b2118'; g.fillText('Tindahan ni Lola', w / 2 + 7, 84 + 7);
      g.fillStyle = '#f2b632'; g.fillText('Tindahan ni Lola', w / 2 + 3, 84 + 3);
      g.fillStyle = '#c8432f'; g.fillText('Tindahan ni Lola', w / 2, 84);
      g.font = '900 26px Nunito, sans-serif'; g.fillStyle = '#5a3418'; g.fillText('SARI-SARI STORE  ·  SA KANTO', w / 2, 158);
    });
    if (signMesh) { signMesh.material.map.dispose(); signMesh.material.map = t; signMesh.material.needsUpdate = true; return; }
    signMesh = new THREE.Mesh(new THREE.BoxGeometry(5.2, .98, .08), [woodM, woodM, woodM, woodM, M({ map: t }), woodM]);
    signMesh.position.set(0, 2.74, 2.14); signMesh.rotation.z = -.012; signMesh.castShadow = true; scene.add(signMesh);
  };
  makeSign();
  document.fonts && document.fonts.load('700 104px Kalam').then(makeSign).catch(() => {});
  // bulb hanging inside the window
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 2 }));
  bulb.position.set(.3, 2.25, 1.2); scene.add(bulb);
  const bulbL = new THREE.PointLight('#ffcf80', 6, 7, 1.6); bulbL.position.copy(bulb.position); scene.add(bulbL);

  /* ---------- the kanto: post, wires, banderitas, palm, neighbours, plants ---------- */
  box(.2, 6.5, .2, M({ color: '#8c8a84' }), -4.6, 3.25, 4.2); box(1.6, .12, .12, M({ color: '#6f6d68' }), -4.6, 6.1, 4.2);
  const lampL = new THREE.PointLight('#ffb35c', 0, 9, 1.4); lampL.position.set(-4.2, 5.6, 4.4); scene.add(lampL);
  const lampG = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffe6b0', emissive: '#ffb35c', emissiveIntensity: 0 }));
  lampG.position.copy(lampL.position); scene.add(lampG);
  const wireM = new THREE.LineBasicMaterial({ color: '#2a2a2a' });
  [[-5.3, 6.1], [-3.9, 6.1], [-4.6, 5.8]].forEach(([x, y], i) => {
    const pts = []; for (let k = 0; k <= 20; k++) { const t = k / 20; pts.push(new THREE.Vector3(x + t * 22, y - Math.sin(t * Math.PI) * (.6 + i * .2), 4.2 - t * 9)); }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM));
  });
  const flagCols = ['#c8432f', '#f2b632', '#3f7d4e', '#4f7fb0', '#f49ac1'];
  const flags = new THREE.Group(); scene.add(flags);
  const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.14, 0, 0), new THREE.Vector3(.14, 0, 0), new THREE.Vector3(0, -.3, 0)]); tri.computeVertexNormals();
  const a = new THREE.Vector3(-4.5, 4.9, 4.2), b = new THREE.Vector3(6.0, 4.6, -1.0);
  for (let i = 0; i <= 30; i++) { const t = i / 30, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * .55;
    const f = new THREE.Mesh(tri, new THREE.MeshStandardMaterial({ color: flagCols[i % 5], side: THREE.DoubleSide, roughness: .9 })); f.position.copy(p); f.rotation.y = .5; f.userData.ph = i; flags.add(f); }
  // palm
  const palm = new THREE.Group(); palm.position.set(4.9, 0, -1.2); palm.scale.setScalar(.72); scene.add(palm);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.3, 2.5, 0), new THREE.Vector3(1.1, 5, .2), new THREE.Vector3(1.6, 6.4, .3)]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .17, 8), M({ color: '#7a5a3a' })); trunk.castShadow = true; palm.add(trunk);
  const crown = new THREE.Group(); crown.position.set(1.6, 6.4, .3); palm.add(crown);
  const leafM = new THREE.MeshStandardMaterial({ map: leafT, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .8 });
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.9, 3.2, 1, 6), leafM);
    const pos = l.geometry.attributes.position; for (let k = 0; k < pos.count; k++) { const y = pos.getY(k) + 1.6; pos.setZ(k, -y * y * .12); }
    l.geometry.translate(0, 1.6, 0); l.geometry.computeVertexNormals();
    const piv = new THREE.Group(); piv.rotation.y = i / 9 * Math.PI * 2; l.rotation.x = 1.05; l.castShadow = true; piv.add(l); crown.add(piv); }
  // neighbours
  const house = (x, w, col, roofCol) => { box(w, 3.4, 4, M({ color: col }), x, 1.7, -.4); const r = box(w + .5, .08, 4.8, M({ color: roofCol, metalness: .4, roughness: .5 }), x, 3.55, -.1); r.rotation.x = .12;
    box(.9, 1, .05, M({ color: '#d6e7ef', roughness: .2, metalness: .2 }), x, 1.9, 1.62); box(1.05, .08, .1, M({ color: '#f4f1ea' }), x, 1.36, 1.64); };
  house(-7.2, 3.6, '#e9b9b0', '#9aa3a8'); house(8.2, 3.8, '#f1dc96', '#a58a6a');
  for (let i = 0; i < 3; i++) { const x = -2.4 + i * .7; box(.32, .34, .32, M({ color: '#b5563a' }), x, .29, 2.5); const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 0), M({ color: i % 2 ? '#4f8f5a' : '#3f7d4e', flatShading: true })); bush.position.set(x, .62, 2.5); bush.castShadow = true; scene.add(bush); }
  // a bench for waiting suki
  box(1.5, .08, .4, woodM, 2.2, .45, 2.6); box(.08, .42, .36, woodM, 1.55, .22, 2.6); box(.08, .42, .36, woodM, 2.85, .22, 2.6);

  /* ---------- tricycle ---------- */
  const trike = new THREE.Group(); scene.add(trike);
  const tc = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M({ color: c, roughness: .5 })); m.position.set(x, y, z); m.castShadow = true; trike.add(m); return m; };
  tc(1.5, .7, 1.0, '#2f6fb3', 0, .75, .55); tc(1.5, .12, 1.1, '#f4f1ea', 0, 1.55, .55); tc(.08, .7, .08, '#c9c9c9', -.7, 1.2, 1.0); tc(.08, .7, .08, '#c9c9c9', .7, 1.2, 1.0);
  tc(1.2, .4, .3, '#c8432f', .1, .75, -.25); tc(.4, .5, .3, '#2a2a2a', -.2, 1.15, -.25);
  const wheelG = new THREE.CylinderGeometry(.24, .24, .12, 14); wheelG.rotateX(Math.PI / 2);
  [[-.5, .24, -.25], [.6, .24, -.25], [0, .24, 1.1]].forEach(p => { const w = new THREE.Mesh(wheelG, M({ color: '#222' })); w.position.set(...p); trike.add(w); });
  trike.position.set(-20, 0, 5.6);

  /* ---------- 2D billboards from the game's own SVG art ---------- */
  const HL = '<defs><radialGradient id="hl" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
  const shadowM = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .22, depthWrite: false });
  function billboard(svgBody, vb, h, pos, shadow = true) {
    const [, , vw, vh] = vb.split(' ').map(Number), aspect = vw / vh;
    const c = document.createElement('canvas'); c.width = Math.round(512 * aspect); c.height = 512;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const img = new Image();
    img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); t.needsUpdate = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${c.width}" height="${c.height}">${HL}${svgBody}</svg>`);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: .05 }));
    s.center.set(.5, 0); s.scale.set(h * aspect, h, 1); s.position.copy(pos); scene.add(s);
    if (shadow) { const sh = new THREE.Mesh(new THREE.CircleGeometry(h * aspect * .32, 20), shadowM); sh.rotation.x = -Math.PI / 2; sh.position.set(pos.x, pos.y + .015, pos.z); scene.add(sh); s.userData.sh = sh; }
    return s;
  }
  const T = window.TNL;
  const people = T ? T.PEOPLE : [];
  const sprites = [];
  let lola, cat, kid, walker;
  function cast() {
    sprites.forEach(s => { scene.remove(s); s.userData.sh && scene.remove(s.userData.sh); s.material.map.dispose(); }); sprites.length = 0;
    if (!T) return;
    const P = n => people.find(p => p.n === n) || people[0];
    lola = billboard(T.person(T.LOLA, 'happy'), '120 52 160 208', 1.45, new THREE.Vector3(-.55, .93, 1.25), false);
    cat = billboard(T.petSVG(), '30 330 150 75', .42, new THREE.Vector3(1.55, 1.035, 2.25));
    kid = billboard(T.person(P('Junjun'), 'happy'), '120 52 160 208', 1.05, new THREE.Vector3(.75, .12, 2.75));
    walker = billboard(T.person(P('Aling Nena'), 'ok'), '120 52 160 208', 1.5, new THREE.Vector3(-9, .12, 3.3));
    sprites.push(lola, cat, kid, walker);
  }
  cast();

  /* ---------- sky & lighting moods ---------- */
  const skyTex = (top, mid, bot, stars) => tex(16, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (stars) for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,240,${.3 + rnd() * .6})`; g.fillRect(rnd() * w, rnd() * h * .5, 1, 1); }
  });
  const skies = { day: skyTex('#7fbfd9', '#f7d9a8', '#f6b98a'), night: skyTex('#141a3a', '#2d3566', '#5a4a6e', 1) };
  const hemi = new THREE.HemisphereLight('#ffe9c4', '#6a5a40', 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffd49a', 2.4); sun.position.set(-7, 9, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -6, near: 1, far: 40 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
  scene.add(sun);
  let mode = 'day';
  function setMode(m) {
    mode = m; const n = m === 'night';
    scene.background = skies[m];
    scene.fog = new THREE.Fog(n ? '#2d3566' : '#f3d3a6', 18, 60);
    hemi.color.set(n ? '#5a6aa8' : '#ffe9c4'); hemi.groundColor.set(n ? '#1c1a24' : '#6a5a40'); hemi.intensity = n ? .55 : 1.1;
    sun.color.set(n ? '#9fb4ff' : '#ffd49a'); sun.intensity = n ? .55 : 2.4; sun.position.set(n ? 6 : -7, 9, 8);
    lampL.intensity = n ? 14 : 0; lampG.material.emissiveIntensity = n ? 3 : 0;
    bulbL.intensity = n ? 3 : 6;
    shutter.visible = n; grill.visible = !n;
    sprites.forEach(s => { s.material.color.set(n ? '#8d93b8' : '#ffffff'); });
    if (lola) lola.visible = !n; if (kid) kid.visible = !n; if (walker) walker.visible = !n;
    R.toneMappingExposure = n ? 1.25 : 1.05;
  }

  /* ---------- camera ---------- */
  const look = new THREE.Vector3(), pos = new THREE.Vector3();
  const ptr = { x: 0, y: 0 };
  addEventListener('pointermove', e => { if (mode !== 'day') return; ptr.x = e.clientX / innerWidth - .5; ptr.y = e.clientY / innerHeight - .5; });
  let dolly = null, t0 = performance.now(), running = false, visible = false, overModal = false;
  function frame(rest) {
    // keep the store left of the menu: shift the look target right on wide screens
    const asp = innerWidth / innerHeight, shift = Math.min(2.2, Math.max(.6, (asp - 1.2) * 1.4));
    rest.pos.set(shift + .2, 2.3, 11.5 + Math.max(0, 1.8 - asp) * 5); rest.look.set(shift, 1.75, 0);
    return rest;
  }
  const rest = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();

  function loop(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    frame(rest);
    pos.copy(rest.pos); look.copy(rest.look);
    pos.x += Math.sin(t * .17) * .35 + ptr.x * .8; pos.y += Math.sin(t * .11) * .08 - ptr.y * .35;
    if (dolly) {
      const k = Math.min(1, (now - dolly.t) / dolly.d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      pos.lerp(new THREE.Vector3(0, 1.75, 3.6), e); look.lerp(new THREE.Vector3(0, 1.6, 0), e);
      if (k >= 1 && !dolly.done) { dolly.done = 1; cv.classList.remove('on'); setTimeout(stop, 650); }
    }
    cam.position.copy(pos); cam.lookAt(look);
    // life: flags flutter, palm sways, trike passes, a suki strolls, Lola breathes
    flags.children.forEach(f => { f.rotation.x = Math.sin(t * 3 + f.userData.ph) * .35; });
    crown.rotation.z = Math.sin(t * .8) * .04; crown.rotation.x = Math.sin(t * .6) * .03;
    const tp = ((t * 2.6) % 52) - 26; trike.position.x = tp; trike.position.y = Math.abs(Math.sin(t * 9)) * .02;
    if (walker) { walker.position.x = -9 + ((t * .55) % 7.5); walker.position.y = .12 + Math.abs(Math.sin(t * 5)) * .04; walker.userData.sh.position.x = walker.position.x; }
    if (lola) lola.scale.y = 1.45 * (1 + Math.sin(t * 1.6) * .008);
    if (kid) kid.position.y = .12 + Math.max(0, Math.sin(t * 2.2)) * .05;
    R.render(scene, cam);
    requestAnimationFrame(loop);
  }
  function start() { if (running) return; running = true; requestAnimationFrame(loop); }
  function stop() { running = false; visible = false; cv.classList.remove('night'); }

  // night shot hides itself when the summary sheet closes
  new MutationObserver(() => {
    if (overModal && !document.getElementById('modal').classList.contains('on')) { overModal = false; cv.classList.remove('on'); setTimeout(() => { if (!cv.classList.contains('on')) stop(); }, 650); }
  }).observe(document.getElementById('modal'), { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else if (visible) start(); });

  window.Diorama = {
    show(m, modal) {
      dolly = null; overModal = !!modal; ptr.x = ptr.y = 0; cast(); setMode(m || 'day');
      cv.classList.toggle('night', !!modal); visible = true; start();
      requestAnimationFrame(() => cv.classList.add('on'));
    },
    enter() { if (!visible) return; dolly = { t: performance.now(), d: 1300 }; },
    hide() { cv.classList.remove('on'); setTimeout(stop, 650); }
  };
  if (T && T.phase === 'title') window.Diorama.show('day');
}

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
