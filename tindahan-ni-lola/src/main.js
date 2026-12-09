import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createLola } from './customers/lola.js';

const CUSTOMER_SCALE = 1.3; // chibi proportions, scaled to read well over the counter

// ---------------- Renderer ----------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.getElementById('app').appendChild(renderer.domElement);

// =====================================================================
//  STORE SCENE (player is inside the sari-sari store, looking out)
// =====================================================================
const store = new THREE.Scene();
store.background = new THREE.Color(0xf3c99a);
store.fog = new THREE.Fog(0xf3c99a, 9, 22);
const storeCam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.05, 60);
storeCam.position.set(0, 1.5, -1.7);
const storeLook = new THREE.Vector3(0, 1.2, 1.2);
storeCam.lookAt(storeLook);

store.add(new THREE.HemisphereLight(0xfff1dc, 0x8a6a50, 1.1));
const sun = new THREE.DirectionalLight(0xffd29a, 2.4);
sun.position.set(-4, 6, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 25 });
sun.shadow.bias = -0.0005;
store.add(sun);
const bulb = new THREE.PointLight(0xffc77a, 6, 5, 2);
bulb.position.set(0, 2.25, -0.7);
store.add(bulb);

const mat = (color, rough = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: rough });
const box = (w, h, d, m, x, y, z) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  b.castShadow = b.receiveShadow = true;
  store.add(b);
  return b;
};

// Street / ground outside
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat(0xb9a58a, 1));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
store.add(ground);
const road = new THREE.Mesh(new THREE.PlaneGeometry(40, 3), mat(0x8d8172, 1));
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0.005, 4.2);
road.receiveShadow = true;
store.add(road);

// Store front wall with a window opening (x: -1.2..1.2, y: 0.85..2.05)
const wallM = mat(0x8fb7a6);
const W = { x0: -1.2, x1: 1.2, y0: 0.85, y1: 2.05, z: 0 };
box(4, W.y0, 0.12, wallM, 0, W.y0 / 2, W.z); // below window
box(4, 2.8 - W.y1, 0.12, wallM, 0, (2.8 + W.y1) / 2, W.z); // above
box(0.8, W.y1 - W.y0, 0.12, wallM, -1.6, (W.y0 + W.y1) / 2, W.z);
box(0.8, W.y1 - W.y0, 0.12, wallM, 1.6, (W.y0 + W.y1) / 2, W.z);
// Interior side walls + ceiling + floor
const inside = mat(0xe8dcc3);
box(0.1, 2.8, 2.6, inside, -2, 1.4, -1.3);
box(0.1, 2.8, 2.6, inside, 2, 1.4, -1.3);
box(4, 0.1, 2.6, inside, 0, 2.8, -1.3);
box(4, 0.05, 2.6, mat(0x9b7b5b), 0, 0.02, -1.3);
// Counter ledge
const wood = mat(0x9a6a3e, 0.7);
box(2.6, 0.06, 0.55, wood, 0, W.y0 + 0.03, -0.18);
// Window frame
const frameM = mat(0x5b4a3a, 0.6);
box(2.5, 0.06, 0.16, frameM, 0, W.y1, W.z);
box(0.06, W.y1 - W.y0, 0.16, frameM, W.x0, (W.y0 + W.y1) / 2, W.z);
box(0.06, W.y1 - W.y0, 0.16, frameM, W.x1, (W.y0 + W.y1) / 2, W.z);
// Grille (leaves a serving gap at the bottom)
const grilleM = new THREE.MeshStandardMaterial({ color: 0x3d3d3d, metalness: 0.6, roughness: 0.45 });
for (let x = W.x0 + 0.3; x < W.x1 - 0.1; x += 0.3) {
  if (Math.abs(x) < 0.4) continue; // serving opening in the middle
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, W.y1 - 1.18, 6), grilleM);
  bar.position.set(x, (W.y1 + 1.18) / 2, 0.03);
  store.add(bar);
}
const hBar = (x0, x1, y) => {
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, x1 - x0, 6), grilleM);
  bar.rotation.z = Math.PI / 2;
  bar.position.set((x0 + x1) / 2, y, 0.03);
  store.add(bar);
};
hBar(W.x0, W.x1, 1.8);
hBar(W.x0, -0.45, 1.18); // lower bar stops at the serving opening
hBar(0.45, W.x1, 1.18);
// Awning outside
const awn = box(4.2, 0.05, 1.1, mat(0xc8553d), 0, 2.55, 0.55);
awn.rotation.x = 0.22;

// Candy jars on the counter
const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, thickness: 0.02, transparent: true, opacity: 0.5 });
[[-0.85, 0xe05a5a], [-0.6, 0xf2b84b], [0.75, 0x5aa0e0]].forEach(([x, c]) => {
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 20), glass);
  jar.position.set(x, W.y0 + 0.16, -0.25);
  store.add(jar);
  const candy = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 20), mat(c, 0.5));
  candy.position.set(x, W.y0 + 0.11, -0.25);
  store.add(candy);
});
// Coin tray
box(0.3, 0.02, 0.2, mat(0x7a7f86, 0.4), 0.3, W.y0 + 0.07, -0.25);

// Simple houses across the road
[[-4, 0xe2b07a], [0, 0xd6d0bf], [4.2, 0xb9cfa1]].forEach(([x, c]) => {
  box(3.2, 2.6, 2, mat(c), x, 1.3, 7.2);
  const roof = box(3.5, 0.12, 2.4, mat(0x7d3f2e), x, 2.7, 7.2);
  roof.rotation.x = -0.12;
  box(0.6, 0.6, 0.05, mat(0x3d5566), x - 0.7, 1.5, 6.18);
  box(0.6, 0.6, 0.05, mat(0x3d5566), x + 0.7, 1.5, 6.18);
});
// Electric post
box(0.15, 5, 0.15, mat(0x8f8f8f), -2.6, 2.5, 2.6);

// ---------------- Customer in the store scene ----------------
const customer = createLola();
customer.object.scale.setScalar(CUSTOMER_SCALE);
store.add(customer.object);

const SPOT = new THREE.Vector3(0, 0, 0.62); // in front of the window
const ENTER = new THREE.Vector3(5.5, 0, 3.2);
const EXIT = new THREE.Vector3(-5.5, 0, 3.2);
customer.object.position.copy(ENTER);

const flow = { state: 'away', t: 1.2, patience: 0, order: null, target: null, served: 0, missed: 0 };

const ui = {
  bubble: document.getElementById('bubble'),
  bName: document.getElementById('b-name'),
  bText: document.getElementById('b-text'),
  bOrder: document.getElementById('b-order'),
  bBar: document.getElementById('b-bar'),
  serve: document.getElementById('serve'),
  score: document.getElementById('score'),
};

function say(text, order = null, showBar = false) {
  ui.bName.textContent = customer.data.name;
  ui.bText.textContent = text;
  ui.bOrder.innerHTML = order ? order.map(([item, n]) => `<li><b>${n}×</b> ${item}</li>`).join('') : '';
  ui.bBar.parentElement.style.display = showBar ? '' : 'none';
  ui.bubble.classList.add('show');
}
const hush = () => ui.bubble.classList.remove('show');
const updateScore = () => (ui.score.textContent = `Served: ${flow.served} · Walked away: ${flow.missed}`);

function walkTo(target, dt) {
  const o = customer.object;
  const d = new THREE.Vector3().subVectors(target, o.position);
  d.y = 0;
  const dist = d.length();
  if (dist < 0.03) return true;
  const yaw = Math.atan2(d.x, d.z);
  o.rotation.y = turnToward(o.rotation.y, yaw, dt * 6);
  const step = Math.min(dist, 0.95 * dt);
  o.position.addScaledVector(d.normalize(), step);
  return false;
}
function turnToward(cur, target, k) {
  let diff = ((target - cur + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * Math.min(1, k);
}

function setFlow(s, t = 0) {
  flow.state = s;
  flow.t = t;
}

ui.serve.addEventListener('click', () => {
  if (flow.state !== 'ordering') return;
  flow.served++;
  updateScore();
  customer.setExpression('happy');
  customer.setMode('handOver');
  say(customer.data.thanks);
  ui.serve.disabled = true;
  setFlow('served', 1.8);
});

function updateStore(dt) {
  flow.t -= dt;
  const o = customer.object;
  switch (flow.state) {
    case 'away':
      if (flow.t <= 0) {
        o.position.copy(ENTER);
        customer.setExpression('happy');
        customer.setMode('walk');
        setFlow('arriving');
      }
      break;
    case 'arriving':
      if (walkTo(SPOT, dt)) {
        customer.setMode('wave');
        flow.order = customer.data.usualOrders[Math.floor(Math.random() * customer.data.usualOrders.length)];
        flow.patience = customer.data.patience;
        say(customer.data.greeting, flow.order, true);
        ui.serve.disabled = false;
        setFlow('ordering');
      }
      break;
    case 'ordering': {
      o.rotation.y = turnToward(o.rotation.y, Math.PI, dt * 6); // face the window
      if (customer.mode === 'wave' && flow.t < -1.4) customer.setMode('idle');
      flow.patience -= dt;
      const p = Math.max(0, flow.patience / customer.data.patience);
      ui.bBar.style.width = `${p * 100}%`;
      ui.bBar.style.background = p > 0.5 ? '#5bb56b' : p > 0.2 ? '#e6b33c' : '#d9534f';
      if (p < 0.5 && p >= 0.2) customer.setExpression('neutral');
      if (p < 0.35 && customer.mode === 'idle') customer.setMode('impatient');
      if (p < 0.2) customer.setExpression('annoyed');
      if (p <= 0) {
        flow.missed++;
        updateScore();
        ui.serve.disabled = true;
        say(customer.data.complaint);
        customer.setMode('idle');
        setFlow('leavingAngry', 1.6);
      }
      break;
    }
    case 'served':
    case 'leavingAngry':
      if (flow.t <= 0) {
        hush();
        customer.setMode('walk');
        setFlow('leaving');
      }
      break;
    case 'leaving':
      if (walkTo(EXIT, dt)) setFlow('away', 3);
      break;
  }

  // Keep the bubble above her head
  if (ui.bubble.classList.contains('show')) {
    const p = new THREE.Vector3();
    customer.headTop.getWorldPosition(p);
    p.y += 0.55;
    p.project(storeCam);
    ui.bubble.style.left = `${(p.x * 0.5 + 0.5) * innerWidth}px`;
    ui.bubble.style.top = `${(-p.y * 0.5 + 0.5) * innerHeight}px`;
  }
  customer.update(dt);
}

// Subtle head-look for the player (mouse)
const mouse = new THREE.Vector2();
addEventListener('pointermove', (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));

// =====================================================================
//  INSPECT SCENE (turntable, matches the reference sheet views)
// =====================================================================
const studio = new THREE.Scene();
studio.background = new THREE.Color(0xf4f1ec);
const studioCam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.05, 50);
studio.add(new THREE.HemisphereLight(0xffffff, 0xd8cfc4, 1.5));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(2, 4, 3);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 });
studio.add(key);
const fill = new THREE.DirectionalLight(0xfff0e0, 0.8);
fill.position.set(-3, 2, -2);
studio.add(fill);
const floor = new THREE.Mesh(new THREE.CircleGeometry(3, 48), new THREE.ShadowMaterial({ opacity: 0.18 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
studio.add(floor);

const model = createLola();
studio.add(model.object);
const controls = new OrbitControls(studioCam, renderer.domElement);
controls.target.set(0, 0.62, 0);
controls.enableDamping = true;
controls.minDistance = 1.2;
controls.maxDistance = 6;
controls.enabled = false;

const VIEWS = {
  front: [0, 0.65, 3.4],
  side: [3.4, 0.65, 0],
  back: [0, 0.65, -3.4],
  top: [0, 3.6, 0.01],
};
function setView(name) {
  studioCam.position.set(...VIEWS[name]);
  controls.target.set(0, name === 'top' ? 0.4 : 0.62, 0);
  controls.update();
}
setView('front');

// =====================================================================
//  UI wiring
// =====================================================================
let mode = 'store';
const storeUI = document.getElementById('store-ui');
const inspectUI = document.getElementById('inspect-ui');
function setMode(m) {
  mode = m;
  controls.enabled = m === 'inspect';
  storeUI.style.display = m === 'store' ? '' : 'none';
  inspectUI.style.display = m === 'inspect' ? '' : 'none';
  ui.bubble.style.visibility = m === 'store' ? '' : 'hidden';
  document.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
}
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
document.querySelectorAll('[data-expr]').forEach((b) => b.addEventListener('click', () => model.setExpression(b.dataset.expr)));
document.querySelectorAll('[data-anim]').forEach((b) => b.addEventListener('click', () => model.setMode(b.dataset.anim)));
const spin = document.getElementById('spin');
setMode(new URLSearchParams(location.search).get('mode') === 'inspect' ? 'inspect' : 'store');
if (new URLSearchParams(location.search).get('view')) setView(new URLSearchParams(location.search).get('view'));
updateScore();

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  for (const c of [storeCam, studioCam]) { c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); }
});

// ---------------- Loop ----------------
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (mode === 'store') {
    updateStore(dt);
    const look = storeLook.clone().add(new THREE.Vector3(-mouse.x * 0.5, -mouse.y * 0.25, 0));
    storeCam.lookAt(look);
    renderer.render(store, storeCam);
  } else {
    if (spin.checked) model.object.rotation.y += dt * 0.6;
    model.update(dt);
    controls.update();
    renderer.render(studio, studioCam);
  }
});

window.__lola = { customer, model, setView, setMode, flow, SPOT };
