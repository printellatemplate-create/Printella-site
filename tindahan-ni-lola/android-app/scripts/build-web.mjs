// Copies the game into www/ and adds the native bridge (ads + billing) before game.js.
import { cpSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
const src = new URL('../../game/', import.meta.url), out = new URL('../www/', import.meta.url);
rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });
cpSync(new URL('../bridge.js', import.meta.url), new URL('bridge.js', out));
const idx = new URL('index.html', out);
const html = readFileSync(idx, 'utf8');
if (!html.includes('<script src="game.js">')) throw new Error('game.js tag not found');
writeFileSync(idx, html.replace('<script src="game.js">', '<script src="bridge.js"></script>\n<script src="game.js">'));
console.log('www ready');
