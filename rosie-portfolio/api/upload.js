// POST /api/upload  body: { name: "my-photo.webp", data: "data:image/webp;base64,..." }
// Saves the file in assets/uploads/ and returns its path for content.json.
const { send, requireAuth, readBody, writeFile } = require('./_lib');

const TYPES = {
  'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif',
  'image/svg+xml': null, // not allowed: SVG can carry scripts
  'application/pdf': 'pdf'
};
const MAX_BYTES = 3.2 * 1024 * 1024; // keeps the request under Vercel's 4.5 MB limit

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST' });
  if (!requireAuth(req, res)) return;
  try {
    const body = await readBody(req);
    const m = /^data:([\w/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(body.data || '');
    if (!m) return send(res, 400, { error: 'Unreadable file.' });
    const ext = TYPES[m[1]];
    if (!ext) return send(res, 400, { error: 'Only WebP, PNG, JPG, GIF or PDF files are allowed.' });
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > MAX_BYTES) return send(res, 400, { error: 'File is bigger than 3 MB. Please use a smaller file.' });
    const base = String(body.name || 'file').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file';
    const rel = 'assets/uploads/' + base + '-' + Date.now().toString(36) + '.' + ext;
    await writeFile(rel, buf, 'Upload ' + rel + ' from admin');
    send(res, 200, { path: rel });
  } catch (e) {
    send(res, 500, { error: e.message || 'Upload failed' });
  }
};
