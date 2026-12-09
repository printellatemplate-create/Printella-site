import * as THREE from 'three';

// Small seeded random so textures look the same every load.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvasTexture(canvas, { repeat = null, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

// ---------- Floral shirt (coral with yellow flowers + teal leaf stars) ----------
export function makeFloralTexture() {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#ec8670';
  g.fillRect(0, 0, S, S);
  const r = rng(7);

  // Draw at wrapped offsets so the pattern tiles seamlessly.
  const tiled = (x, y, size, fn) => {
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      if (x + ox + size < 0 || x + ox - size > S || y + oy + size < 0 || y + oy - size > S) continue;
      fn(x + ox, y + oy);
    }
  };

  const leafStar = (x, y, size, rot) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = '#4ea79b';
    for (let i = 0; i < 5; i++) {
      g.rotate((Math.PI * 2) / 5);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(size * 0.32, -size * 0.45, 0, -size);
      g.quadraticCurveTo(-size * 0.32, -size * 0.45, 0, 0);
      g.fill();
    }
    g.restore();
  };

  const flower = (x, y, size, rot) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = '#f5ca66';
    for (let i = 0; i < 5; i++) {
      g.rotate((Math.PI * 2) / 5);
      g.beginPath();
      g.ellipse(0, -size * 0.55, size * 0.36, size * 0.5, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(220,150,60,0.55)';
    g.lineWidth = size * 0.06;
    for (let i = 0; i < 5; i++) {
      g.rotate((Math.PI * 2) / 5);
      g.beginPath();
      g.moveTo(0, -size * 0.2);
      g.lineTo(0, -size * 0.7);
      g.stroke();
    }
    g.fillStyle = '#e39a3c';
    g.beginPath();
    g.arc(0, 0, size * 0.18, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };

  for (let i = 0; i < 14; i++) {
    const x = r() * S, y = r() * S, s = 40 + r() * 30, a = r() * 6.28;
    tiled(x, y, s, (px, py) => leafStar(px, py, s, a));
  }
  for (let i = 0; i < 16; i++) {
    const x = r() * S, y = r() * S, s = 26 + r() * 30, a = r() * 6.28;
    tiled(x, y, s, (px, py) => flower(px, py, s, a));
  }
  return canvasTexture(c, { repeat: [2, 1.4] });
}

// ---------- Woven bayong-style bag ----------
export function makeWeaveTexture() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#cfae6c';
  g.fillRect(0, 0, S, S);
  const cell = 32;
  for (let y = 0; y < S; y += cell) {
    for (let x = 0; x < S; x += cell) {
      const flip = ((x + y) / cell) % 2 === 0;
      const grad = flip
        ? g.createLinearGradient(x, y, x + cell, y + cell)
        : g.createLinearGradient(x + cell, y, x, y + cell);
      grad.addColorStop(0, '#e2c88e');
      grad.addColorStop(0.5, '#d4b577');
      grad.addColorStop(1, '#b8945a');
      g.fillStyle = grad;
      g.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      g.strokeStyle = 'rgba(120,85,40,0.45)';
      g.lineWidth = 1.5;
      for (let k = 6; k < cell; k += 7) {
        g.beginPath();
        if (flip) { g.moveTo(x + k, y + 2); g.lineTo(x + k, y + cell - 2); }
        else { g.moveTo(x + 2, y + k); g.lineTo(x + cell - 2, y + k); }
        g.stroke();
      }
    }
  }
  return canvasTexture(c, { repeat: [1.5, 1.5] });
}

// ---------- Face (drawn on a transparent canvas, redrawn for expressions) ----------
// Layout is in a 512x512 square that is wrapped onto the front of the head.
export const FACE_LAYOUT = {
  size: 512,
  eyeL: { x: 172, y: 268 }, // viewer's left
  eyeR: { x: 340, y: 268 },
};

export function makeFaceCanvas() {
  const c = document.createElement('canvas');
  c.width = c.height = FACE_LAYOUT.size;
  const tex = canvasTexture(c);
  return { canvas: c, texture: tex };
}

// expr: 'happy' | 'neutral' | 'annoyed' | 'surprised' | 'sad'; blink: 0..1 (1 = closed)
export function drawFace(canvas, { expr = 'happy', blink = 0 } = {}) {
  const g = canvas.getContext('2d');
  const { eyeL, eyeR } = FACE_LAYOUT;
  g.clearRect(0, 0, canvas.width, canvas.height);

  // Blush
  for (const e of [eyeL, eyeR]) {
    const bx = e.x + (e.x < 256 ? -22 : 22), by = e.y + 78;
    const grad = g.createRadialGradient(bx, by, 0, bx, by, 48);
    grad.addColorStop(0, expr === 'annoyed' ? 'rgba(235,90,80,0.55)' : 'rgba(240,120,110,0.45)');
    grad.addColorStop(1, 'rgba(240,120,110,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(bx, by, 48, 0, Math.PI * 2);
    g.fill();
  }

  // Smile lines / gentle wrinkles (she's a lola)
  g.strokeStyle = 'rgba(150,85,55,0.35)';
  g.lineWidth = 3;
  g.lineCap = 'round';
  for (const e of [eyeL, eyeR]) {
    const s = e.x < 256 ? -1 : 1;
    g.beginPath();
    g.moveTo(e.x - 26, e.y + 58);
    g.quadraticCurveTo(e.x, e.y + 66, e.x + 26, e.y + 58);
    g.stroke();
    g.beginPath();
    g.moveTo(e.x + s * 58, e.y - 4);
    g.lineTo(e.x + s * 70, e.y + 4);
    g.stroke();
  }

  // Eyes
  const open = 1 - Math.min(1, Math.max(0, blink));
  for (const e of [eyeL, eyeR]) {
    if (open < 0.15) {
      g.strokeStyle = '#2b170c';
      g.lineWidth = 7;
      g.beginPath();
      if (expr === 'happy') g.arc(e.x, e.y + 8, 34, Math.PI * 1.15, Math.PI * 1.85);
      else { g.moveTo(e.x - 34, e.y + 4); g.quadraticCurveTo(e.x, e.y + 16, e.x + 34, e.y + 4); }
      g.stroke();
      continue;
    }
    const ry = 50 * open * (expr === 'annoyed' ? 0.78 : 1) * (expr === 'surprised' ? 1.08 : 1);
    g.save();
    g.beginPath();
    g.ellipse(e.x, e.y, 42, ry, 0, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = '#fbf7f2';
    g.fillRect(e.x - 50, e.y - 60, 100, 120);
    const iris = g.createRadialGradient(e.x, e.y + 8, 4, e.x, e.y, 44);
    iris.addColorStop(0, '#7a4a28');
    iris.addColorStop(0.65, '#5a331b');
    iris.addColorStop(1, '#2f1a0d');
    g.fillStyle = iris;
    g.beginPath();
    g.ellipse(e.x, e.y + 3, 36, 44, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1c0f07';
    g.beginPath();
    g.ellipse(e.x, e.y + 4, 17, 21, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(e.x + 12, e.y - 16, 12, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(e.x - 12, e.y + 20, 5, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // Upper lash line
    g.strokeStyle = '#24130a';
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(e.x, e.y, 43, ry + 1, 0, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
    // annoyed: heavy lid
    if (expr === 'annoyed') {
      g.fillStyle = 'rgba(214,150,115,1)';
      g.beginPath();
      g.ellipse(e.x, e.y - ry * 0.55, 46, ry * 0.5, 0, Math.PI, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#24130a';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(e.x - 44, e.y - ry * 0.5);
      g.lineTo(e.x + 44, e.y - ry * 0.5);
      g.stroke();
    }
  }

  // Brows
  g.strokeStyle = '#3d2416';
  g.lineWidth = 10;
  for (const e of [eyeL, eyeR]) {
    const inner = e.x < 256 ? 1 : -1; // direction toward nose
    let innerY = e.y - 78, outerY = e.y - 82;
    if (expr === 'annoyed') { innerY = e.y - 62; outerY = e.y - 86; }
    if (expr === 'surprised') { innerY -= 14; outerY -= 14; }
    if (expr === 'happy') { innerY -= 2; outerY += 2; }
    if (expr === 'sad') { innerY = e.y - 92; outerY = e.y - 70; }
    g.beginPath();
    g.moveTo(e.x - inner * 40, outerY);
    g.quadraticCurveTo(e.x, Math.min(innerY, outerY) - 10, e.x + inner * 32, innerY);
    g.stroke();
  }

  // Nose (tiny shading)
  g.strokeStyle = 'rgba(160,90,60,0.5)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(256, 330, 10, Math.PI * 0.15, Math.PI * 0.85);
  g.stroke();

  // Mouth
  g.strokeStyle = '#8a3a2a';
  g.lineWidth = 7;
  g.beginPath();
  if (expr === 'happy') {
    g.arc(256, 352, 30, Math.PI * 0.2, Math.PI * 0.8);
  } else if (expr === 'neutral') {
    g.moveTo(236, 380);
    g.quadraticCurveTo(256, 386, 276, 380);
  } else if (expr === 'annoyed') {
    g.arc(256, 402, 24, Math.PI * 1.2, Math.PI * 1.8);
  } else if (expr === 'sad') {
    g.moveTo(238, 392);
    g.quadraticCurveTo(256, 378, 274, 392);
  } else if (expr === 'surprised') {
    g.fillStyle = '#7a2e22';
    g.ellipse(256, 385, 12, 15, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.stroke();
}
