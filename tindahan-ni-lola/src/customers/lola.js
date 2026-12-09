import * as THREE from 'three';
import { makeFloralTexture, makeWeaveTexture, makeFaceCanvas, drawFace, FACE_LAYOUT } from '../textures.js';

// Customer data. Rename / change orders freely; the game reads from this.
export const LOLA_CUSTOMER = {
  id: 'lola_floral',
  name: 'Aling Rosa', // placeholder name
  greeting: 'Pabili po!',
  thanks: 'Salamat, iho!',
  complaint: 'Ang tagal naman...',
  patience: 20, // seconds before she gets annoyed and leaves
  usualOrders: [
    [['Sardinas', 2], ['Kape 3-in-1', 1]],
    [['Pandesal', 6], ['Kape 3-in-1', 2]],
    [['Sabon', 1], ['Shampoo sachet', 2]],
    [['Asukal (1/4 kilo)', 1], ['Itlog', 4]],
  ],
};

// Head geometry constants
const HEAD_R = 0.27;
const FACE = { phiStart: Math.PI / 2 - 0.95, phiLen: 1.9, thetaStart: 0.86, thetaLen: 1.5 };

// Point on the head sphere for a (u, v) in the face texture.
function headPoint(u, v, r = HEAD_R) {
  const phi = FACE.phiStart + u * FACE.phiLen;
  const theta = FACE.thetaStart + v * FACE.thetaLen;
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(theta), r * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta));
}

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

export function createLola() {
  const floral = makeFloralTexture();
  const weave = makeWeaveTexture();
  const face = makeFaceCanvas();

  const M = {
    skin: new THREE.MeshStandardMaterial({ color: 0xf1c09c, roughness: 0.72 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x65412b, roughness: 0.5 }),
    hairDark: new THREE.MeshStandardMaterial({ color: 0x4a2f1f, roughness: 0.6 }),
    shirt: new THREE.MeshStandardMaterial({ map: floral, roughness: 0.85 }),
    shorts: new THREE.MeshStandardMaterial({ color: 0xdcd6c8, roughness: 0.9 }),
    sandal: new THREE.MeshStandardMaterial({ color: 0x6e4a2e, roughness: 0.7 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd8ad55, metalness: 0.85, roughness: 0.3 }),
    jade: new THREE.MeshStandardMaterial({ color: 0x5fae7a, roughness: 0.35 }),
    bag: new THREE.MeshStandardMaterial({ map: weave, roughness: 0.9 }),
    face: new THREE.MeshStandardMaterial({ map: face.texture, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  };

  const root = new THREE.Group();
  root.name = 'Lola';
  const body = new THREE.Group(); // bobs while walking
  root.add(body);

  // ---------------- Legs ----------------
  const legs = [];
  for (const side of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.085, 0.38, 0);
    const shortsLeg = mesh(new THREE.CylinderGeometry(0.072, 0.066, 0.22, 20), M.shorts, 0, -0.1, 0);
    const shortsCuff = mesh(new THREE.TorusGeometry(0.066, 0.012, 8, 20), M.shorts, 0, -0.21, 0);
    shortsCuff.rotation.x = Math.PI / 2;
    const shin = mesh(new THREE.CapsuleGeometry(0.042, 0.13, 6, 14), M.skin, 0, -0.27, 0);
    const foot = mesh(new THREE.SphereGeometry(0.05, 16, 12), M.skin, 0, -0.345, 0.025);
    foot.scale.set(0.95, 0.55, 1.45);
    const sole = mesh(new THREE.BoxGeometry(0.1, 0.022, 0.17), M.sandal, 0, -0.369, 0.025);
    const strap = mesh(new THREE.TorusGeometry(0.048, 0.012, 6, 16, Math.PI), M.sandal, 0, -0.36, 0.05);
    strap.scale.set(1, 0.55, 1);
    hip.add(shortsLeg, shortsCuff, shin, foot, sole, strap);
    body.add(hip);
    legs.push(hip);
  }
  // Pelvis / seat of shorts
  const pelvis = mesh(new THREE.SphereGeometry(0.155, 24, 16), M.shorts, 0, 0.38, 0);
  pelvis.scale.set(1.2, 0.55, 0.85);
  body.add(pelvis);

  // ---------------- Torso (loose floral shirt) ----------------
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.33;
  body.add(torsoPivot);
  const profile = [
    [0.0, 0.0], [0.168, 0.0], [0.175, 0.012], [0.186, 0.08], [0.183, 0.17],
    [0.168, 0.25], [0.135, 0.31], [0.08, 0.345], [0.0, 0.35],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const torso = mesh(new THREE.LatheGeometry(profile, 36), M.shirt);
  torso.scale.set(1.15, 1, 0.9);
  torsoPivot.add(torso);

  // Neck
  const neck = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.06, 14), M.skin, 0, 0.36, 0);
  torsoPivot.add(neck);

  // ---------------- Arms ----------------
  const arms = [];
  let leftHand = null;
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.18, 0.28, 0);
    shoulder.rotation.z = side * 0.32; // relaxed A-pose
    const sleeve = mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 18), M.shirt, 0, -0.04, 0);
    const sleeveEnd = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.006, 18), M.shirt, 0, -0.1, 0);
    const elbowPivot = new THREE.Group();
    elbowPivot.position.y = -0.09;
    const arm = mesh(new THREE.CapsuleGeometry(0.036, 0.14, 6, 12), M.skin, 0, -0.08, 0);
    const hand = mesh(new THREE.SphereGeometry(0.046, 16, 12), M.skin, 0, -0.185, 0.005);
    hand.scale.set(0.9, 1.1, 0.75);
    const thumb = mesh(new THREE.CapsuleGeometry(0.014, 0.025, 4, 8), M.skin, -side * 0.035, -0.17, 0.02);
    thumb.rotation.z = -side * 0.5;
    elbowPivot.add(arm, hand, thumb);
    shoulder.add(sleeve, sleeveEnd, elbowPivot);
    torsoPivot.add(shoulder);
    arms.push({ shoulder, elbow: elbowPivot, hand, side });
    if (side === 1) leftHand = { elbowPivot, hand };
  }

  // Bangles on her left wrist (+x side)
  const bangleSpecs = [[M.jade, -0.13], [M.gold, -0.145], [M.jade, -0.158]];
  for (const [mat, y] of bangleSpecs) {
    const b = mesh(new THREE.TorusGeometry(0.043, 0.008, 8, 24), mat, 0, y, 0);
    b.rotation.x = Math.PI / 2;
    leftHand.elbowPivot.add(b);
  }

  // ---------------- Woven bag in left hand ----------------
  const bagPivot = new THREE.Group(); // swings like a pendulum
  bagPivot.position.set(0.0, -0.19, 0.0);
  leftHand.elbowPivot.add(bagPivot);
  const bagGeo = new THREE.BoxGeometry(0.15, 0.17, 0.07, 1, 1, 1);
  const pos = bagGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0) { pos.setX(i, pos.getX(i) * 0.82); pos.setZ(i, pos.getZ(i) * 0.75); }
  bagGeo.computeVertexNormals();
  const bag = mesh(bagGeo, M.bag, 0.0, -0.17, 0);
  // a bayong sits outward from the leg: shift it outward and rotate it to face sideways like the art
  bagPivot.add(bag);
  for (const s of [-1, 1]) {
    const handle = mesh(new THREE.TorusGeometry(0.045, 0.007, 6, 16, Math.PI), M.bag, 0, -0.085, s * 0.022);
    handle.scale.set(1, 1.3, 1);
    bagPivot.add(handle);
  }
  bagPivot.rotation.y = 0.35;

  // ---------------- Head ----------------
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.36;
  torsoPivot.add(headPivot);
  const head = new THREE.Group();
  head.scale.setScalar(0.93);
  head.position.y = HEAD_R * 0.93 - 0.01;
  headPivot.add(head);

  head.add(mesh(new THREE.SphereGeometry(HEAD_R, 40, 30), M.skin));
  // Slight chubby cheeks / jaw
  const jaw = mesh(new THREE.SphereGeometry(HEAD_R * 0.9, 32, 20), M.skin, 0, -0.045, 0.02);
  jaw.scale.set(1.02, 0.85, 0.95);
  head.add(jaw);

  // Face decal: a patch of a slightly larger sphere that carries the canvas face.
  const faceGeo = new THREE.SphereGeometry(HEAD_R * 1.004, 48, 40, FACE.phiStart, FACE.phiLen, FACE.thetaStart, FACE.thetaLen);
  const faceMesh = mesh(faceGeo, M.face);
  faceMesh.renderOrder = 2;
  head.add(faceMesh);

  // Ears
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.SphereGeometry(0.05, 14, 10), M.skin, s * 0.262, -0.015, -0.01);
    ear.scale.set(0.55, 1, 0.8);
    head.add(ear);
  }

  // Hair: cap + back bob + wavy lumps + swept bangs
  const cap = mesh(new THREE.SphereGeometry(HEAD_R * 1.07, 40, 20, 0, Math.PI * 2, 0, 0.95), M.hair, 0, 0.012, -0.008);
  head.add(cap);
  const bob = mesh(new THREE.SphereGeometry(0.3, 36, 28), M.hair, 0, 0.025, -0.065);
  bob.scale.set(1.08, 1, 1);
  head.add(bob);
  const lumpGeo = new THREE.SphereGeometry(0.08, 16, 12);
  for (let a = 62; a <= 298; a += 21) {
    const r = (a * Math.PI) / 180;
    const l = mesh(lumpGeo, M.hair, Math.sin(r) * 0.25, -0.12 + Math.abs(Math.cos(r)) * 0.01, Math.cos(r) * 0.24 - 0.05);
    l.scale.set(1, 1.25, 1);
    head.add(l);
  }
  // Side waves framing the face (cheek level)
  for (const s of [-1, 1]) {
    const w = mesh(new THREE.SphereGeometry(0.085, 16, 12), M.hair, s * 0.245, -0.02, 0.07);
    w.scale.set(0.8, 1.5, 1);
    head.add(w);
    const w2 = mesh(new THREE.SphereGeometry(0.075, 16, 12), M.hair, s * 0.262, 0.08, 0.03);
    w2.scale.set(0.8, 1.2, 1.1);
    head.add(w2);
  }
  // Bangs swept to each side from a center part
  for (const s of [-1, 1]) {
    const bang = mesh(new THREE.SphereGeometry(1, 24, 16), M.hair, s * 0.12, 0.15, 0.17);
    bang.scale.set(0.16, 0.07, 0.075);
    bang.rotation.set(0.35, s * 0.55, -s * 0.42, 'YXZ');
    head.add(bang);
  }

  // Glasses (thin gold round frames)
  const glasses = new THREE.Group();
  const ringGeo = new THREE.TorusGeometry(0.06, 0.0055, 8, 32);
  const lensMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const ringCenters = [];
  for (const e of [FACE_LAYOUT.eyeL, FACE_LAYOUT.eyeR]) {
    const p = headPoint(e.x / FACE_LAYOUT.size, e.y / FACE_LAYOUT.size, HEAD_R + 0.02);
    const n = p.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    const ring = mesh(ringGeo, M.gold, p.x, p.y, p.z);
    ring.quaternion.copy(q);
    ring.scale.set(1.12, 0.95, 1);
    const lens = mesh(new THREE.CircleGeometry(0.06, 24), lensMat, p.x, p.y, p.z);
    lens.quaternion.copy(q);
    lens.scale.copy(ring.scale);
    glasses.add(ring, lens);
    ringCenters.push(p);
  }
  // bridge
  const [pl, pr] = ringCenters;
  const bridgeCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(pl.x + 0.066, pl.y + 0.01, pl.z + 0.005),
    new THREE.Vector3(0, pl.y + 0.03, pl.z + 0.03),
    new THREE.Vector3(pr.x - 0.066, pr.y + 0.01, pr.z + 0.005),
  );
  glasses.add(mesh(new THREE.TubeGeometry(bridgeCurve, 12, 0.005, 6), M.gold));
  // temples to the ears
  for (const [p, s] of [[pl, -1], [pr, 1]]) {
    const from = new THREE.Vector3(p.x + s * 0.064, p.y + 0.01, p.z - 0.01);
    const to = new THREE.Vector3(s * 0.27, 0.0, -0.02);
    const mid = new THREE.Vector3(s * 0.27, 0.01, (from.z + to.z) / 2 + 0.03);
    glasses.add(mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, to), 10, 0.004, 6), M.gold));
  }
  head.add(glasses);

  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.material !== M.face && o.material !== lensMat;
      o.receiveShadow = true;
    }
  });

  // ---------------- Animation / state ----------------
  const state = {
    mode: 'idle', // idle | walk | wave | handOver | impatient
    expr: 'happy',
    blink: 0,
    nextBlink: 2,
    blinkT: -1,
    phase: 0,
    t: 0,
    gestureT: 0,
    lastDrawn: '',
  };

  function setExpression(expr) { state.expr = expr; }
  function setMode(mode) {
    if (mode !== state.mode) state.gestureT = 0;
    state.mode = mode;
  }

  const lerp = (a, b, k) => a + (b - a) * k;

  function update(dt) {
    state.t += dt;
    state.gestureT += dt;
    const t = state.t;
    const k = 1 - Math.pow(0.0005, dt); // smoothing factor

    // Blinking
    state.nextBlink -= dt;
    if (state.nextBlink <= 0 && state.blinkT < 0) { state.blinkT = 0; state.nextBlink = 2 + Math.random() * 3.5; }
    if (state.blinkT >= 0) {
      state.blinkT += dt;
      state.blink = Math.sin(Math.min(1, state.blinkT / 0.16) * Math.PI);
      if (state.blinkT > 0.16) { state.blinkT = -1; state.blink = 0; }
    }
    const key = state.expr + ':' + (state.blink > 0.6 ? 1 : 0);
    if (key !== state.lastDrawn) {
      drawFace(face.canvas, { expr: state.expr, blink: state.blink > 0.6 ? 1 : 0 });
      face.texture.needsUpdate = true;
      state.lastDrawn = key;
    }

    // Targets
    let legSwing = 0, armSwing = 0, bob = 0, headYaw = 0, headPitch = 0, headRoll = 0, torsoLean = 0;
    let rArmLift = 0, rArmOut = 0, rElbow = 0, footTap = 0;
    const [rightArm, leftArm] = arms; // side -1 = her right, +1 = her left

    if (state.mode === 'walk') {
      state.phase += dt * 9;
      const s = Math.sin(state.phase);
      legSwing = s * 0.55;
      armSwing = s * 0.45;
      bob = Math.abs(Math.cos(state.phase)) * 0.025;
      headRoll = s * 0.04;
      torsoLean = 0.05;
    } else {
      const breathe = Math.sin(t * 2.1);
      bob = breathe * 0.004;
      headYaw = Math.sin(t * 0.6) * 0.12;
      headPitch = Math.sin(t * 0.9) * 0.03;
      if (state.mode === 'wave') {
        rArmOut = 1.9;
        rArmLift = -0.45; // bring the hand forward so it isn't hidden behind the hair
        rElbow = 0.3 + Math.sin(state.gestureT * 9) * 0.35;
        headRoll = 0.12;
      } else if (state.mode === 'handOver') {
        const p = Math.min(1, state.gestureT / 0.35);
        rArmLift = -1.25 * p;
        rElbow = -0.35 * p;
        headPitch = 0.12;
        headYaw = 0;
      } else if (state.mode === 'impatient') {
        footTap = Math.max(0, Math.sin(t * 9)) * 0.18;
        headYaw = Math.sin(t * 1.7) * 0.35;
        headRoll = -0.06;
        torsoLean = -0.03;
      }
    }

    // Apply with smoothing
    legs[0].rotation.x = lerp(legs[0].rotation.x, legSwing - footTap, k);
    legs[1].rotation.x = lerp(legs[1].rotation.x, -legSwing, k);
    body.position.y = lerp(body.position.y, bob, k);
    torsoPivot.rotation.x = lerp(torsoPivot.rotation.x, torsoLean, k);
    headPivot.rotation.y = lerp(headPivot.rotation.y, headYaw, k * 0.6);
    headPivot.rotation.x = lerp(headPivot.rotation.x, headPitch, k * 0.6);
    headPivot.rotation.z = lerp(headPivot.rotation.z, headRoll, k * 0.6);

    rightArm.shoulder.rotation.x = lerp(rightArm.shoulder.rotation.x, -armSwing + rArmLift, k);
    rightArm.shoulder.rotation.z = lerp(rightArm.shoulder.rotation.z, -0.32 - rArmOut, k);
    rightArm.elbow.rotation.x = lerp(rightArm.elbow.rotation.x, rElbow, k);
    if (state.mode === 'wave') rightArm.elbow.rotation.z = lerp(rightArm.elbow.rotation.z, -rElbow, k);
    else rightArm.elbow.rotation.z = lerp(rightArm.elbow.rotation.z, 0, k);
    leftArm.shoulder.rotation.x = lerp(leftArm.shoulder.rotation.x, armSwing * 0.35, k);

    // Bag swings as a lagging pendulum
    const target = -leftArm.shoulder.rotation.x * 0.8 + Math.sin(t * 3) * 0.02;
    bagPivot.rotation.x = lerp(bagPivot.rotation.x, -target, k * 0.4);
  }

  update(0);

  return {
    object: root,
    data: LOLA_CUSTOMER,
    setExpression,
    setMode,
    update,
    get mode() { return state.mode; },
    headTop: head, // used to anchor speech bubbles
  };
}
