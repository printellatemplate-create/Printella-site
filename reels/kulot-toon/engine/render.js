const { chromium } = require('playwright');
const fs = require('fs'); const { spawn } = require('child_process');
(async () => {
  const mode = process.argv[2]; // 'preview' or 'full'
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(`<html><body style="margin:0"><canvas id=c width=1080 height=1920></canvas></body></html>`);
  await pg.addScriptTag({ content: fs.readFileSync(__dirname + '/scene.js', 'utf8') });
  const env = JSON.parse(fs.readFileSync(__dirname + '/env.json', 'utf8'));
  await pg.evaluate(async (env) => { await document.fonts.load('900 100px Inter'); await document.fonts.load('900 50px "JetBrains Mono"'); init(document.getElementById('c'), env); }, env);
  const grab = async t => { const d = await pg.evaluate(t => { draw(t); return document.getElementById('c').toDataURL('image/jpeg', .93); }, t); return Buffer.from(d.split(',')[1], 'base64'); };
  if (mode === 'preview') {
    const ts = process.argv.slice(3).map(Number);
    for (const t of ts) fs.writeFileSync(`${__dirname}/prev_${t.toFixed(2)}.jpg`, await grab(t));
  } else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', __dirname + '/video.mp4']);
    for (let i = 0; i < 1200; i++) { const buf = await grab(i / 30); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
