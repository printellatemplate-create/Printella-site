// Bundles src/ into one self-contained index.html (Three.js included, no CDN needed).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const out = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  write: false,
  target: 'es2020',
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/index.template.html', 'utf8').replace('/*__BUNDLE__*/', () => js);
writeFileSync('index.html', html);
console.log(`index.html written (${(html.length / 1024).toFixed(0)} KB)`);

// customer3d.js: drop-in module for the Tindahan ni Lola game. It uses the game's own
// vendor/three.module.min.js (same r170) instead of bundling a second copy of Three.js.
const game = await build({
  entryPoints: ['src/game3d.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  write: false,
  target: 'es2020',
  plugins: [{
    name: 'vendor-three',
    setup(b) {
      b.onResolve({ filter: /^three$/ }, () => ({ path: './vendor/three.module.min.js', external: true }));
    },
  }],
});
mkdirSync('dist', { recursive: true });
writeFileSync('dist/customer3d.js', game.outputFiles[0].text);
console.log(`dist/customer3d.js written (${(game.outputFiles[0].text.length / 1024).toFixed(0)} KB)`);
