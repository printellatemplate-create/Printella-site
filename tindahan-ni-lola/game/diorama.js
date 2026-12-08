/* Tindahan ni Lola: 3D diorama of the store and the street (title, Labas look-around, end-of-day night shot).
   Low-poly 3D world and people; faces, Mingming and signs are drawn in 2D and placed into it. */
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

  /* ---------- across the street: water refilling + ukay-ukay (not open yet: shutters down) ---------- */
  box(30, .12, 3.6, M({ map: concrete }), 0, .06, 10.7, false);
  const plainShutter = tex(256, 256, (g, w, h) => {
    for (let y = 0; y < h; y += 12) { const gr = g.createLinearGradient(0, y, 0, y + 12); gr.addColorStop(0, '#b9c2c6'); gr.addColorStop(.6, '#9aa5aa'); gr.addColorStop(1, '#7e898e'); g.fillStyle = gr; g.fillRect(0, y, w, 12); }
    g.fillStyle = '#6d777c'; g.fillRect(w / 2 - 14, h - 20, 28, 8);
  });
  const signTex = (bg, draw) => tex(1024, 220, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); draw(g, w, h); });
  function tapat(x, w, wall, signT) {
    const z0 = 12.5;
    box(w, 3.6, 3.5, M({ color: wall }), x, 1.8, z0 + 1.75);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w - .9, 2.3), M({ map: plainShutter, metalness: .35, roughness: .55 }));
    sh.position.set(x, 1.15, z0 - .02); sh.rotation.y = Math.PI; scene.add(sh);
    box(w - .7, .14, .14, M({ color: '#6d777c' }), x, 2.34, z0 - .05);
    const s = new THREE.Mesh(new THREE.BoxGeometry(w - .3, .95, .08), [woodM, woodM, woodM, woodM, M({ map: signT }), woodM]);
    s.position.set(x, 2.95, z0 - .1); s.rotation.y = Math.PI; s.castShadow = true; scene.add(s);
    const r = box(w + .4, .07, 1.6, M({ map: tin, metalness: .5, roughness: .45 }), x, 3.62, z0 - .5); r.rotation.x = -.14;
  }
  const waterSign = signTex('#eaf5fb', (g, w, h) => {
    g.fillStyle = '#1f6fb3'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 26, w, 26);
    g.fillStyle = '#3aa0e0'; g.beginPath(); g.moveTo(110, 48); g.bezierCurveTo(60, 120, 70, 175, 110, 178); g.bezierCurveTo(150, 175, 160, 120, 110, 48); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(95, 140, 10, 18, -.3, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#16528a'; g.font = '900 70px Nunito, sans-serif'; g.fillText('WATER REFILLING', 590, 92);
    g.font = '800 34px Nunito, sans-serif'; g.fillStyle = '#2b7fc0'; g.fillText('Purified · Alkaline · Mineral', 590, 152);
  });
  const ukaySign = signTex('#f7d35a', (g, w, h) => {
    g.fillStyle = '#c8432f'; for (let i = 0; i < w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, 22); g.lineTo(i + 64, 0); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 110px Kalam, cursive';
    g.fillStyle = '#2b2118'; g.fillText('Ukay-Ukay', w / 2 + 5, 108 + 5); g.fillStyle = '#c8432f'; g.fillText('Ukay-Ukay', w / 2, 108);
    g.font = '900 30px Nunito, sans-serif'; g.fillStyle = '#5a3418'; g.fillText('DAMIT · SAPATOS · BAG', w / 2, 186);
    g.strokeStyle = '#5a3418'; g.lineWidth = 6; [120, 900].forEach(x => { g.beginPath(); g.arc(x, 70, 14, Math.PI, 0); g.lineTo(x, 90); g.lineTo(x - 50, 130); g.lineTo(x + 50, 130); g.lineTo(x, 90); g.stroke(); });
  });
  tapat(-3, 5.2, '#e8eef2', waterSign); tapat(2.7, 5, '#f2c7a6', ukaySign);
  // neighbours on that side so the street doesn't end in empty lots
  [[-8.6, 5.4, '#c9d8b0'], [8.1, 5, '#e6d2a6']].forEach(([x, w, c]) => {
    box(w, 3.1, 3.4, M({ color: c }), x, 1.55, 14.3);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1), M({ map: grillT, transparent: true }));
    win.position.set(x, 1.7, 12.58); win.rotation.y = Math.PI; scene.add(win);
    const r = box(w + .4, .07, 1.2, M({ map: tin, metalness: .5, roughness: .45 }), x, 3.2, 12.4); r.rotation.x = -.14;
  });

  /* ---------- Pasko: Christmas lights and parol ---------- */
  const XC = ['#ff3b30', '#ffd23a', '#2fd35a', '#3aa0ff', '#ff6fb5'].map(c => new THREE.Color(c));
  const bulbPts = [];
  const strand = (a, b, n, sag) => { for (let i = 0; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; bulbPts.push(p); } };
  for (let k = 0; k < 6; k++) { const x0 = -3.2 + k * 6.4 / 6; strand(new THREE.Vector3(x0, 3.08, 3.32), new THREE.Vector3(x0 + 6.4 / 6, 3.08, 3.32), 6, .16); }
  [-3.2, 3.2].forEach(x => { for (let i = 0; i < 26; i++) { const a = i * .9; bulbPts.push(new THREE.Vector3(x + Math.cos(a) * .09, .15 + i * .11, 3.1 + Math.sin(a) * .09)); } });
  strand(new THREE.Vector3(-2.33, 2.42, 2.13), new THREE.Vector3(2.33, 2.42, 2.13), 22, .0);
  strand(new THREE.Vector3(-2.33, 1.0, 2.5), new THREE.Vector3(2.33, 1.0, 2.5), 22, .0);
  strand(new THREE.Vector3(-4.5, 4.6, 4.2), new THREE.Vector3(-3.2, 3.08, 3.32), 9, .25);
  for (let i = 0; i < 40; i++) { const t = .05 + i / 44, p = curve.getPoint(t), a = i * 1.3; bulbPts.push(new THREE.Vector3(palm.position.x + (p.x + Math.cos(a) * .2) * .72, (p.y) * .72, palm.position.z + (p.z + Math.sin(a) * .2) * .72)); }
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(.042, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), bulbPts.length);
  const m4 = new THREE.Matrix4(); bulbPts.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); bulbs.setMatrixAt(i, m4); bulbs.setColorAt(i, XC[i % 5]); });
  scene.add(bulbs);
  function parol(size, colA, colB) {
    const g = new THREE.Group(), sh = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? size * .42 : size, a = Math.PI / 2 + i * Math.PI / 5; const fn = i ? 'lineTo' : 'moveTo'; sh[fn](Math.cos(a) * r, Math.sin(a) * r); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: size * .18, bevelEnabled: false }); geo.translate(0, 0, -size * .09);
    g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colA, emissive: colA, emissiveIntensity: .9, roughness: .6 })));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(size * 1.05, size * .05, 6, 30), new THREE.MeshStandardMaterial({ color: colB, emissive: colB, emissiveIntensity: .7 })); g.add(ring);
    [-.25, 0, .25].forEach((dx, i) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(size * .14, size * 1.3), new THREE.MeshStandardMaterial({ color: i === 1 ? colB : colA, emissive: colA, emissiveIntensity: .4, side: THREE.DoubleSide })); t.position.set(dx * size, -size * 1.6, 0); t.rotation.z = dx * .3; g.add(t); });
    const glow = new THREE.PointLight(colA, 1.2, 3, 1.6); g.add(glow); g.userData.glow = glow;
    scene.add(g); return g;
  }
  const parols = [parol(.32, '#ff3b30', '#ffd23a'), parol(.32, '#2fd35a', '#ff3b30'), parol(.45, '#ffd23a', '#3aa0ff')];
  parols[0].position.set(-2.75, 2.55, 3.05); parols[1].position.set(2.75, 2.55, 3.05); parols[2].position.set(-4.6, 4.05, 4.45);
  parols[2].rotation.y = .3;

  /* ---------- 3D people with the game's faces ---------- */
  const T = window.TNL;
  const people = T ? T.PEOPLE : [];
  const shadowM = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .22, depthWrite: false });
  const hash = s => { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) | 0; return Math.abs(h); };
  const PANTS = ['#3b4f7a', '#2f3640', '#8a7356', '#4a5a3a', '#5c3d2e'], SLIP = ['#2f6fb3', '#c8432f', '#3f9a5a', '#f2b632', '#2b2b2b'];
  function faceTex(p, glasses) {
    return tex(128, 128, (g) => {
      g.clearRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(240,120,120,.45)'; g.beginPath(); g.ellipse(34, 76, 11, 7, 0, 0, 7); g.ellipse(94, 76, 11, 7, 0, 0, 7); g.fill();
      g.strokeStyle = '#2b2118'; g.lineCap = 'round'; g.lineWidth = 6;
      [44, 84].forEach(x => { g.beginPath(); g.arc(x, 58, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
      g.lineWidth = 5; g.beginPath(); g.arc(64, 78, 14, .2, Math.PI - .2); g.stroke();
      if (glasses) { g.lineWidth = 3.5; g.strokeStyle = '#6a4a2a'; [44, 84].forEach(x => { g.beginPath(); g.arc(x, 57, 15, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(59, 57); g.lineTo(69, 57); g.stroke(); }
    });
  }
  function nameTag(text) {
    const t = tex(512, 112, (g, w, h) => {
      g.font = '800 46px Nunito, sans-serif'; const tw = Math.min(w - 20, g.measureText(text).width + 50);
      g.fillStyle = 'rgba(43,33,24,.82)'; g.beginPath(); g.roundRect((w - tw) / 2, 18, tw, 76, 38); g.fill();
      g.fillStyle = '#fff7e0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 58);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(.85, .19, 1); s.renderOrder = 10; return s;
  }
  const SKIN = new Map();
  const mat = c => { if (!SKIN.has(c)) SKIN.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: .8 })); return SKIN.get(c); };
  const G = {
    head: new THREE.SphereGeometry(.17, 20, 16), hairCap: new THREE.SphereGeometry(.182, 20, 12, 0, Math.PI * 2, 0, Math.PI * .55),
    torso: new THREE.CapsuleGeometry(.16, .3, 6, 14), arm: new THREE.CapsuleGeometry(.048, .32, 4, 8), leg: new THREE.CapsuleGeometry(.062, .36, 4, 8),
    foot: new THREE.BoxGeometry(.11, .035, .22), ball: new THREE.SphereGeometry(.07, 10, 8), face: new THREE.CircleGeometry(.15, 20),
    skirt: new THREE.CylinderGeometry(.17, .27, .5, 16, 1, true), visor: new THREE.BoxGeometry(.22, .02, .14), cone: new THREE.ConeGeometry(.05, .12, 6)
  };
  function makePerson(p, opt = {}) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const h = hash(p.n || 'x'), skin = mat(p.s), shirt = mat(p.b), hair = mat(p.h), pants = mat(PANTS[h % 5]), slip = mat(SLIP[(h >> 3) % 5]);
    const lola = p.st === 'lola' || p.st === 'bun' && /Nena/.test(p.n);
    const add = (geo, m, x, y, z, par = body) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; par.add(o); return o; };
    // legs swing from the hip
    const legs = [-1, 1].map(sd => { const hip = new THREE.Group(); hip.position.set(sd * .08, .74, 0); body.add(hip);
      add(G.leg, lola ? skin : pants, 0, -.33, 0, hip); add(G.foot, slip, 0, -.69, .05, hip); return hip; });
    if (lola) { const sk = add(G.skirt, mat(p.b), 0, .62, 0); sk.material = new THREE.MeshStandardMaterial({ color: p.b, side: THREE.DoubleSide, roughness: .9 }); }
    add(G.torso, shirt, 0, 1.0, 0).scale.set(1, 1, .72);
    const arms = [-1, 1].map(sd => { const sh = new THREE.Group(); sh.position.set(sd * .2, 1.2, 0); body.add(sh);
      add(G.arm, skin, 0, -.2, 0, sh); add(G.ball, shirt, 0, -.02, 0, sh).scale.set(.95, 1.1, .95); sh.rotation.z = sd * .08; return sh; });
    if (p.towel) { const tw = add(new THREE.TorusGeometry(.13, .045, 8, 16), mat('#e05a4a'), 0, 1.3, 0); tw.rotation.x = Math.PI / 2; }
    const head = new THREE.Group(); head.position.set(0, 1.5, 0); body.add(head);
    add(G.head, skin, 0, 0, 0, head);
    const face = new THREE.Mesh(G.face, new THREE.MeshStandardMaterial({ map: faceTex(p, p.st === 'lola'), transparent: true, roughness: .9 }));
    face.position.set(0, -.01, .171); head.add(face);
    [-1, 1].forEach(sd => add(new THREE.SphereGeometry(.035, 8, 6), skin, sd * .168, 0, 0, head));
    const st = p.st;
    if (st !== 'bald' && st !== 'turban') { const c = add(G.hairCap, hair, 0, .015, -.012, head); c.rotation.x = -.35; }
    if (st === 'bald') { const c = add(new THREE.TorusGeometry(.15, .03, 6, 16, Math.PI), hair, 0, -.02, -.04, head); c.rotation.set(0, 0, Math.PI); c.rotation.x = Math.PI / 2; }
    if (st === 'bun' || st === 'lola') add(new THREE.SphereGeometry(.085, 12, 10), hair, 0, .15, -.12, head);
    if (st === 'pony') { const pt = add(new THREE.CapsuleGeometry(.05, .2, 4, 8), hair, 0, -.02, -.2, head); pt.rotation.x = .5; }
    if (st === 'pigtail') [-1, 1].forEach(sd => add(new THREE.SphereGeometry(.07, 10, 8), hair, sd * .2, .02, -.05, head));
    if (st === 'curly' || st === 'bob') [-1, 1].forEach(sd => add(new THREE.SphereGeometry(.09, 10, 8), hair, sd * .14, -.06, -.06, head));
    if (st === 'spiky') for (let i = 0; i < 5; i++) { const c = add(G.cone, hair, (i - 2) * .06, .17, -.02, head); c.rotation.z = (i - 2) * -.25; }
    if (st === 'cap') { const c = add(new THREE.SphereGeometry(.185, 16, 10, 0, Math.PI * 2, 0, Math.PI * .5), mat('#d0453a'), 0, .02, 0, head); add(G.visor, mat('#d0453a'), 0, .03, .2, head); }
    if (st === 'turban') add(new THREE.SphereGeometry(.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * .55), mat('#f4f1ea'), 0, .05, -.02, head);
    const k = p.kid ? .74 : 1; root.scale.setScalar(k);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(.3, 18), shadowM); sh.rotation.x = -Math.PI / 2; sh.position.y = .02; root.add(sh);
    Object.assign(root.userData, { legs, arms, head, body, pose: opt.pose || 'stand', ph: (h % 100) / 16 });
    if (opt.pose === 'sit') { legs.forEach(l => { l.rotation.x = -Math.PI / 2; }); body.position.y = -.28; }
    if (opt.tag) { const t = nameTag(opt.tag); t.position.y = (opt.pose === 'sit' ? 1.55 : 1.85); root.add(t); root.userData.tag = t; t.visible = false; }
    if (opt.pos) root.position.copy(opt.pos); if (opt.face != null) root.rotation.y = opt.face;
    scene.add(root); return root;
  }
  function animPerson(o, t) {
    const u = o.userData, s = Math.sin(t * 2 + u.ph);
    u.body.position.y = (u.pose === 'sit' ? -.28 : 0) + (u.pose === 'jump' ? Math.max(0, Math.sin(t * 5 + u.ph)) * .18 : s * .006);
    u.head.rotation.z = Math.sin(t * .9 + u.ph) * .06; u.head.rotation.y = Math.sin(t * .5 + u.ph) * .25;
    if (u.pose === 'walk') { const w = Math.sin(t * 6); u.legs[0].rotation.x = w * .5; u.legs[1].rotation.x = -w * .5; u.arms[0].rotation.x = -w * .4; u.arms[1].rotation.x = w * .4; }
    if (u.pose === 'talk') u.arms[1].rotation.x = -.6 + Math.sin(t * 3 + u.ph) * .4;
    if (u.pose === 'wave') u.arms[1].rotation.z = 2.6 + Math.sin(t * 6) * .3;
  }
  const P = n => people.find(p => p.n === n) || people[0];
  const crowd = [];
  let apo, cat, kid, walker, lolaFig;
  function catBillboard() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const img = new Image(); img.onload = () => { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); t.needsUpdate = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 330 150 75" width="1024" height="512"><defs><radialGradient id="hl" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${T.petSVG()}</svg>`);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: .05 })); s.center.set(.5, 0); s.scale.set(.84, .42, 1); s.position.set(1.55, 1.035, 2.25); scene.add(s); return s;
  }
  function cast() {
    crowd.forEach(o => scene.remove(o)); crowd.length = 0; if (cat) scene.remove(cat);
    if (!T) return;
    const a = T.apo || { n: 'Apo', st: 'short', h: '#2c1b12', b: '#3f7d4e', s: '#c98a5e' };
    const keep = o => (crowd.push(o), o);
    apo = keep(makePerson(a, { pos: new THREE.Vector3(-.5, 0, 1.15), tag: a.n + ' (ikaw)' }));
    cat = catBillboard();
    kid = keep(makePerson(P('Junjun'), { pos: new THREE.Vector3(.8, .12, 2.85), pose: 'wave', tag: 'Junjun' }));
    walker = keep(makePerson(P('Aling Nena'), { pos: new THREE.Vector3(-9, .12, 3.4), pose: 'walk', face: Math.PI / 2, tag: 'Aling Nena' }));
    // tambays outside
    keep(makePerson(P('Lolo Pido'), { pos: new THREE.Vector3(1.85, .1, 2.68), pose: 'sit', face: .5, tag: 'Lolo Pido' }));
    keep(makePerson(P('Mang Tonyo'), { pos: new THREE.Vector3(2.6, .1, 2.68), pose: 'sit', face: -.5, tag: 'Mang Tonyo' }));
    keep(makePerson(P('Mimay'), { pos: new THREE.Vector3(-4.0, .12, 3.0), pose: 'jump', face: .4, tag: 'Mimay' }));
    keep(makePerson(P('Kuya Jhay'), { pos: new THREE.Vector3(-4.35, .12, 4.75), pose: 'stand', face: .9, tag: 'Kuya Jhay' }));
    keep(makePerson(P('Aling Marites'), { pos: new THREE.Vector3(-1.4, .12, 11.3), pose: 'talk', face: Math.PI / 2 + .3, tag: 'Aling Marites' }));
    keep(makePerson(P('Mareng Lorna'), { pos: new THREE.Vector3(-.7, .12, 11.3), pose: 'talk', face: -Math.PI / 2 - .3, tag: 'Mareng Lorna' }));
    keep(makePerson(P('Ate Joy'), { pos: new THREE.Vector3(3.6, .12, 11.6), pose: 'stand', face: Math.PI, tag: 'Ate Joy' }));
    keep(makePerson(P('Kuya Nonoy'), { pos: new THREE.Vector3(5.2, .12, 3.4), pose: 'stand', face: -.6, tag: 'Kuya Nonoy' }));
    // dama board between the two lolos
    if (!scene.getObjectByName('dama')) { const d = new THREE.Mesh(new THREE.BoxGeometry(.34, .03, .34), new THREE.MeshStandardMaterial({ map: tex(64, 64, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#2b2118' : '#e8d3a8'; g.fillRect(i * 8, j * 8, 8, 8); } }) })); d.name = 'dama'; d.position.set(2.22, .505, 2.6); scene.add(d); }
  }
  cast();

  /* ---------- sky & lighting moods: day, dusk (Pasko title), night (closing) ---------- */
  const skyTex = (top, mid, bot, stars) => tex(16, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (stars) for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,240,${.3 + rnd() * .6})`; g.fillRect(rnd() * w, rnd() * h * .5, 1, 1); }
  });
  const skies = { day: skyTex('#7fbfd9', '#f7d9a8', '#f6b98a'), dusk: skyTex('#2b3a78', '#9a6aa0', '#f3a46a', 1), night: skyTex('#141a3a', '#2d3566', '#5a4a6e', 1) };
  const hemi = new THREE.HemisphereLight('#ffe9c4', '#6a5a40', 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffd49a', 2.4); sun.position.set(-7, 9, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 16, bottom: -8, near: 1, far: 45 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
  scene.add(sun);
  let mode = 'day';
  const MOODS = {
    day: { fog: '#f3d3a6', hc: '#ffe9c4', hg: '#6a5a40', hi: 1.1, sc: '#ffd49a', si: 2.4, sp: [-7, 9, 8], lamp: 0, bulb: 6, tint: '#ffffff', exp: 1.05 },
    dusk: { fog: '#7a5a86', hc: '#c9a6d8', hg: '#4a3a40', hi: .8, sc: '#ff9a5a', si: 1.3, sp: [-9, 4, 6], lamp: 12, bulb: 7, tint: '#ffe2d0', exp: 1.15 },
    night: { fog: '#2d3566', hc: '#5a6aa8', hg: '#1c1a24', hi: .55, sc: '#9fb4ff', si: .55, sp: [6, 9, 8], lamp: 14, bulb: 3, tint: '#aab0d0', exp: 1.25 }
  };
  function setMode(m) {
    mode = m; const k = MOODS[m] || MOODS.day, n = m === 'night';
    scene.background = skies[m]; scene.fog = new THREE.Fog(k.fog, 20, 65);
    hemi.color.set(k.hc); hemi.groundColor.set(k.hg); hemi.intensity = k.hi;
    sun.color.set(k.sc); sun.intensity = k.si; sun.position.set(...k.sp);
    lampL.intensity = k.lamp; lampG.material.emissiveIntensity = k.lamp ? 3 : 0; bulbL.intensity = k.bulb;
    shutter.visible = n; grill.visible = !n;
    if (cat) cat.material.color.set(k.tint);
    crowd.forEach(o => { o.visible = !n; });
    const showX = !!(T && T.pasko); bulbs.visible = showX; parols.forEach(p => { p.visible = showX; });
    R.toneMappingExposure = k.exp;
  }

  /* ---------- camera: title framing, dolly into the window, and the free "Labas" look-around ---------- */
  const look = new THREE.Vector3(), pos = new THREE.Vector3();
  const ptr = { x: 0, y: 0 };
  addEventListener('pointermove', e => { if (view !== 'title') return; ptr.x = e.clientX / innerWidth - .5; ptr.y = e.clientY / innerHeight - .5; });
  let dolly = null, t0 = performance.now(), running = false, visible = false, overModal = false, view = 'title';
  const lab = { yaw: 0, to: 0, drag: null };
  const C = new THREE.Vector3(.3, 1.85, 7.4); // middle of the street; the camera steps back from it
  function frame(rest) {
    const asp = innerWidth / innerHeight, shift = Math.min(2.2, Math.max(.6, (asp - 1.2) * 1.4));
    rest.pos.set(shift + .2, 2.3, 11.5 + Math.max(0, 1.8 - asp) * 3); rest.look.set(shift, 1.75, 0);
    return rest;
  }
  const rest = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = view === 'labas' ? 52 : 30; cam.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize();
  cv.addEventListener('pointerdown', e => { if (view !== 'labas') return; lab.drag = { x: e.clientX, y0: lab.to }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (lab.drag) lab.to = lab.drag.y0 - (e.clientX - lab.drag.x) * .006; });
  cv.addEventListener('pointerup', () => { lab.drag = null; });

  let blinkT = 0, blinkI = 0;
  function loop(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    if (view === 'labas') {
      lab.yaw += (lab.to - lab.yaw) * .12;
      const dx = -Math.sin(lab.yaw), dz = -Math.cos(lab.yaw);
      pos.set(C.x - dx * 2, C.y + Math.sin(t * 1.1) * .012, C.z - dz * 2);
      look.set(C.x + dx * 6, 1.45, C.z + dz * 6);
    } else {
      frame(rest); pos.copy(rest.pos); look.copy(rest.look);
      pos.x += Math.sin(t * .17) * .35 + ptr.x * .8; pos.y += Math.sin(t * .11) * .08 - ptr.y * .35;
    }
    if (dolly) {
      const k = Math.min(1, (now - dolly.t) / dolly.d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      pos.lerp(new THREE.Vector3(0, 1.75, 3.6), e); look.lerp(new THREE.Vector3(0, 1.6, 0), e);
      if (k >= 1 && !dolly.done) { dolly.done = 1; cv.classList.remove('on'); setTimeout(stop, 650); }
    }
    cam.position.copy(pos); cam.lookAt(look);
    flags.children.forEach(f => { f.rotation.x = Math.sin(t * 3 + f.userData.ph) * .35; });
    crown.rotation.z = Math.sin(t * .8) * .04; crown.rotation.x = Math.sin(t * .6) * .03;
    const tp = ((t * 2.6) % 52) - 26; trike.position.x = tp; trike.visible = view !== 'labas'; trike.position.y = Math.abs(Math.sin(t * 9)) * .02;
    if (walker) { walker.position.x = -9 + ((t * .55) % 7.5); }
    crowd.forEach(o => animPerson(o, t));
    parols.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.3 + i) * .06; });
    if (bulbs.visible && t - blinkT > .45) { blinkT = t; blinkI++; for (let i = 0; i < bulbPts.length; i++) bulbs.setColorAt(i, (i + blinkI) % 7 === 0 ? new THREE.Color('#3a2a20') : XC[(i + (blinkI >> 1)) % 5]); bulbs.instanceColor.needsUpdate = true; }
    R.render(scene, cam);
    requestAnimationFrame(loop);
  }
  function start() { if (running) return; running = true; requestAnimationFrame(loop); }
  function stop() { running = false; visible = false; cv.classList.remove('night', 'labas'); }

  new MutationObserver(() => {
    if (overModal && !document.getElementById('modal').classList.contains('on')) { overModal = false; cv.classList.remove('on'); setTimeout(() => { if (!cv.classList.contains('on')) stop(); }, 650); }
  }).observe(document.getElementById('modal'), { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else if (visible) start(); });

  const tags = on => crowd.forEach(o => { if (o.userData.tag) o.userData.tag.visible = on; });
  window.Diorama = {
    show(m, modal) {
      dolly = null; overModal = !!modal; view = 'title'; ptr.x = ptr.y = 0; cast(); tags(false); resize();
      setMode(m === 'day' && T && T.pasko ? 'dusk' : (m || 'day'));
      cv.classList.toggle('night', !!modal); cv.classList.remove('labas'); visible = true; start();
      requestAnimationFrame(() => cv.classList.add('on'));
    },
    labas(face) {
      dolly = null; overModal = false; view = 'labas'; cast(); tags(true); resize();
      lab.to = lab.yaw = face === 'tapat' ? Math.PI : 0;
      setMode(T && T.pasko ? 'dusk' : 'day'); cv.classList.add('labas'); cv.classList.remove('night'); visible = true; start();
      requestAnimationFrame(() => cv.classList.add('on'));
    },
    look(face) { lab.to = face === 'tapat' ? Math.round(lab.to / (2 * Math.PI)) * 2 * Math.PI + Math.PI : Math.round(lab.to / (2 * Math.PI)) * 2 * Math.PI; },
    enter() { if (!visible) return; dolly = { t: performance.now(), d: 1300 }; },
    hide() { cv.classList.remove('on'); setTimeout(stop, 650); }
  };
  if (T && T.phase === 'title') window.Diorama.show('day');
}

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
