// Bridge that puts the 3D customer into the 2D (SVG) Tindahan ni Lola window.
// The figure is rendered with Three.js to a small offscreen canvas and shown as an
// <image> inside the SVG #cust group, so the window grill, shutter, counter and
// slide-in/out animations all still layer and move exactly like the 2D customers.
import * as THREE from 'three';
import { createLola } from './customers/lola.js';

// Where she stands in SVG viewBox units (800 x 400 board). Feet on the street line.
const K = 120; // SVG units per metre
const WORLD = { left: -0.55, right: 0.55, bottom: -0.05, top: 1.32 };
const FEET = { x: 300, y: 250 };
const BOX = {
  w: (WORLD.right - WORLD.left) * K,
  h: (WORLD.top - WORLD.bottom) * K,
};
BOX.x = FEET.x + WORLD.left * K;
BOX.y = FEET.y - WORLD.top * K;

const MOOD = {
  happy: ['happy', 'idle'],
  ok: ['happy', 'idle'],
  meh: ['neutral', 'idle'],
  mad: ['annoyed', 'impatient'],
  sad: ['sad', 'idle'],
};

const canvas = document.createElement('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(WORLD.left, WORLD.right, WORLD.top, WORLD.bottom, 0.1, 20);
cam.position.set(0, 0, 6);
const hemi = new THREE.HemisphereLight(0xfff4e2, 0x9a7a60, 1.5);
const key = new THREE.DirectionalLight(0xfff0d8, 2.0);
key.position.set(1.5, 3, 4);
const rim = new THREE.DirectionalLight(0xffe2b0, 0.8);
rim.position.set(-2, 2, -2);
scene.add(hemi, key, rim);

const lola = createLola();
lola.object.rotation.y = -0.18; // slight three-quarter turn, like she's looking at the shelves
scene.add(lola.object);

function sizeCanvas() {
  const board = document.getElementById('board');
  const px = board ? board.getBoundingClientRect().width / 800 : 1.5;
  const s = Math.min(3, Math.max(1, px * (window.devicePixelRatio || 1)));
  renderer.setPixelRatio(1);
  renderer.setSize(Math.round(BOX.w * s), Math.round(BOX.h * s), false);
}
sizeCanvas();
addEventListener('resize', sizeCanvas);

let url = '';
let encoding = false;
let lastCur = null;
let waveUntil = 0;
let mood = 'happy';

function frameURL() {
  if (encoding) return;
  encoding = true;
  canvas.toBlob((b) => {
    encoding = false;
    if (!b) return;
    const next = URL.createObjectURL(b);
    const img = document.querySelector('#cust image.c3d');
    if (img) img.setAttribute('href', next);
    if (url) setTimeout(((u) => () => URL.revokeObjectURL(u))(url), 500);
    url = next;
  }, 'image/png');
}

function timeLight(t, closed) {
  // match the game's sky: warm morning/afternoon, orange dusk, blue night
  const night = closed || t >= 1150;
  if (night) { hemi.color.set(0x8a96d8); hemi.intensity = 0.9; key.color.set(0xb8c4ff); key.intensity = 0.9; return; }
  if (t >= 1020) { hemi.color.set(0xffd2a8); key.color.set(0xffb070); hemi.intensity = 1.3; key.intensity = 1.8; return; }
  hemi.color.set(0xfff4e2); key.color.set(0xfff0d8); hemi.intensity = 1.5; key.intensity = 2.0;
}

const clock = new THREE.Clock();
let acc = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.1);
  const T = window.TNL;
  const cur = T && T.cur;
  if (!cur || !cur.p || !cur.p.td) { lastCur = cur; return; }

  // New arrival: wave hello
  if (cur !== lastCur) { lastCur = cur; waveUntil = performance.now() + 1600; }

  const [expr, base] = MOOD[cur.m || mood] || MOOD.happy;
  lola.setExpression(expr);
  const phase = T.phase;
  let m = base;
  if (performance.now() < waveUntil) m = 'wave';
  else if (phase === 'bayad') m = 'handOver';
  lola.setMode(m);

  lola.update(dt);
  acc += dt;
  if (acc < 1 / 24) return; // ~24 fps is plenty for a 2D board
  acc = 0;
  const t = (T.today && T.today.t) || 600;
  timeLight(t, phase === 'closed');
  renderer.render(scene, cam);
  frameURL();
}

// Render one frame right away so the first <image> has something to show.
lola.update(0.016);
renderer.render(scene, cam);
url = canvas.toDataURL('image/png');
requestAnimationFrame(loop);

window.Cust3D = {
  svg(p, m) {
    mood = m || 'happy';
    return `<image class="c3d" x="${BOX.x.toFixed(1)}" y="${BOX.y.toFixed(1)}" width="${BOX.w.toFixed(1)}" height="${BOX.h.toFixed(1)}" preserveAspectRatio="none" href="${url}"/>`;
  },
};

// If she was already at the window before this module loaded, swap the 2D stand-in for 3D.
try {
  const c = window.TNL && window.TNL.cur;
  if (c && c.p && c.p.td && window.TNL.redrawCust) window.TNL.redrawCust();
} catch (e) { /* ignore */ }
