// usage: node render_video.js <baseURL> <outDir> <w> <h> <fps> <seconds> [t1,t2,... for test stills]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [base, out, w, h, fps, secs, only] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.goto(`${base}/video.html?w=${w}&h=${h}`);
  await p.waitForFunction('window.READY === true', null, { timeout: 600000, polling: 500 });
  const times = only ? only.split(',').map(Number) : Array.from({ length: Math.round(fps * secs) }, (_, i) => i / fps);
  for (let i = 0; i < times.length; i++) {
    const name = only ? `still-${times[i].toFixed(2)}.png` : `f${String(i).padStart(4, '0')}.png`;
    if (!only && fs.existsSync(`${out}/${name}`)) continue;          // resumable
    const t0 = Date.now();
    const data = await p.evaluate(t => window.renderFrame(t), times[i]);
    fs.writeFileSync(`${out}/${name}`, Buffer.from(data.split(',')[1], 'base64'));
    if (i % 12 === 0) console.log(name, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  await b.close();
})();
