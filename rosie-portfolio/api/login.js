const { send, readBody, makeToken, adminPassword, safeEqual, isGitHubMode } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST' });
  const pass = adminPassword();
  if (!pass) return send(res, 500, { error: 'ADMIN_PASSWORD is not set. Add it in your hosting environment variables.' });
  let body;
  try { body = await readBody(req); } catch (e) { return send(res, 400, { error: 'Bad request' }); }
  if (!body.password || !safeEqual(body.password, pass)) {
    await new Promise((r) => setTimeout(r, 900)); // slow down guessing
    return send(res, 401, { error: 'Wrong password.' });
  }
  send(res, 200, { token: makeToken(), mode: isGitHubMode() ? 'github' : 'local' });
};
