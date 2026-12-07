// usage: node render.js <baseURL> <outDir> <view> <w> <h> [lo]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [base, out, view, w, h, lo] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  p.on('console', m => console.log('console:', m.text()));
  p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.goto(`${base}/index.html?view=${view}&w=${w}&h=${h}&lo=${lo || 0}`);
  await p.waitForFunction('window.DONE === true', null, { timeout: 1500000, polling: 1000 });
  const data = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  fs.writeFileSync(`${out}/raw-${view}.png`, Buffer.from(data.split(',')[1], 'base64'));
  await b.close();
})();
