// Local preview server: run `node server.js`, then open http://localhost:3000
// The admin (http://localhost:3000/admin) saves straight to the files in this folder.
// Default local password: changeme   (set ADMIN_PASSWORD to change it)
const http = require('http');
const fs = require('fs');
const path = require('path');

process.env.LOCAL_DEV = '1';
const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml'
};
const API = { '/api/login': require('./api/login'), '/api/content': require('./api/content'), '/api/upload': require('./api/upload') };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (API[url.pathname]) return API[url.pathname](req, res);

  let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  let file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT) || /[\\/](api|node_modules|\.git)[\\/]/.test(file.slice(ROOT.length))) { res.writeHead(403); return res.end('Forbidden'); }
  if (!path.extname(file) && fs.existsSync(file + '.html')) file += '.html';
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}).listen(PORT, () => {
  console.log('\n  Website:  http://localhost:' + PORT);
  console.log('  Admin:    http://localhost:' + PORT + '/admin');
  console.log('  Password: ' + (process.env.ADMIN_PASSWORD ? '(your ADMIN_PASSWORD)' : 'changeme') + '\n');
});
