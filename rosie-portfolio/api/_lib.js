// Shared helpers for the admin API.
// On Vercel: content is saved to your GitHub repo, and Vercel redeploys the site.
// On your computer (node server.js): content is saved straight to the local files.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TOKEN_HOURS = 12;

function env(name, fallback) {
  const v = process.env[name];
  return v == null || v === '' ? fallback : v;
}

function isGitHubMode() {
  // node server.js on your computer always edits the local files
  if (process.env.LOCAL_DEV === '1') return false;
  return !!env('GITHUB_TOKEN');
}

function adminPassword() {
  const p = env('ADMIN_PASSWORD');
  if (p) return p;
  if (process.env.LOCAL_DEV === '1') return 'changeme';
  return null;
}

function secret() {
  return 'rosie-admin:' + adminPassword() + ':' + env('SESSION_SECRET', '');
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

function makeToken() {
  const exp = String(Date.now() + TOKEN_HOURS * 3600 * 1000);
  return exp + '.' + sign(exp);
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !adminPassword()) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = Buffer.from(sign(exp));
  const given = Buffer.from(sig);
  return good.length === given.length && crypto.timingSafeEqual(good, given);
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

function requireAuth(req, res) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!verifyToken(token)) {
    send(res, 401, { error: 'Please log in again.' });
    return false;
  }
  return true;
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  return await new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 6e6) reject(new Error('Too large')); });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

/* ---------- storage: GitHub or local disk ---------- */
function repoPath(rel) {
  const dir = env('SITE_DIR', '').replace(/^\/+|\/+$/g, '');
  return dir ? dir + '/' + rel : rel;
}

async function gh(method, rel, body) {
  const repo = env('GITHUB_REPO');
  if (!repo) throw new Error('GITHUB_REPO is not set (example: your-name/your-repo).');
  const branch = env('GITHUB_BRANCH', 'main');
  const url = 'https://api.github.com/repos/' + repo + '/contents/' + encodeURI(repoPath(rel)) + (method === 'GET' ? '?ref=' + encodeURIComponent(branch) : '');
  const r = await fetch(url, {
    method,
    headers: {
      Authorization: 'Bearer ' + env('GITHUB_TOKEN'),
      Accept: 'application/vnd.github+json',
      'User-Agent': 'portfolio-admin',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify({ ...body, branch }) : undefined
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok && !(method === 'GET' && r.status === 404)) {
    throw new Error('GitHub said ' + r.status + ': ' + (json.message || 'unknown error'));
  }
  return { status: r.status, json };
}

async function readFile(rel) {
  if (isGitHubMode()) {
    const { status, json } = await gh('GET', rel);
    if (status === 404) return null;
    return { text: Buffer.from(json.content || '', 'base64').toString('utf8'), sha: json.sha };
  }
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) return null;
  return { text: fs.readFileSync(p, 'utf8'), sha: null };
}

async function writeFile(rel, buffer, message) {
  if (isGitHubMode()) {
    let sha;
    const existing = await gh('GET', rel);
    if (existing.status !== 404) sha = existing.json.sha;
    await gh('PUT', rel, { message, content: buffer.toString('base64'), ...(sha ? { sha } : {}) });
    return;
  }
  if (process.env.VERCEL) {
    throw new Error('Saving needs GITHUB_TOKEN and GITHUB_REPO in your Vercel environment variables.');
  }
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, buffer);
}

module.exports = { send, requireAuth, readBody, readFile, writeFile, makeToken, adminPassword, safeEqual, isGitHubMode };
