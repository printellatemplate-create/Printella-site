// GET  /api/content  -> the latest content.json (straight from GitHub, so it is never stale)
// POST /api/content  -> save content.json   body: { content: {...} }
const { send, requireAuth, readBody, readFile, writeFile } = require('./_lib');

module.exports = async (req, res) => {
  if (!requireAuth(req, res)) return;
  try {
    if (req.method === 'GET') {
      const f = await readFile('content.json');
      if (!f) return send(res, 404, { error: 'content.json not found' });
      return send(res, 200, { content: JSON.parse(f.text) });
    }
    if (req.method === 'POST') {
      const body = await readBody(req);
      const c = body.content;
      if (!c || typeof c !== 'object' || Array.isArray(c) || !c.hero || !c.contact) {
        return send(res, 400, { error: 'That content does not look right, nothing was saved.' });
      }
      const text = JSON.stringify(c, null, 2) + '\n';
      if (text.length > 1.5e6) return send(res, 400, { error: 'Content is too large.' });
      await writeFile('content.json', Buffer.from(text, 'utf8'), 'Update website content from admin');
      return send(res, 200, { ok: true });
    }
    send(res, 405, { error: 'Use GET or POST' });
  } catch (e) {
    send(res, 500, { error: e.message || 'Something went wrong' });
  }
};
