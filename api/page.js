'use strict';
const P = require('../patches.json');
function patch(h) {
  P.forEach(p => { const i = h.indexOf(p[0]); if (i >= 0) h = h.slice(0, i) + p[1] + h.slice(i + p[0].length); });
  const k = h.lastIndexOf('</body>');
  if (k >= 0 && !h.includes('src="/detail.js"')) h = h.slice(0, k) + '<script src="/eye.js"></script><script src="/detail.js"></script><script src="/famfilter.js"></script><script src="/selfilter.js"></script><script src="/recap.js"></script><script src="/sortie.js"></script><script src="/sidebar.js"></script>' + h.slice(k);
  return h;
}
module.exports = async (req, res) => {
  try {
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const r = await fetch('https://' + host + '/app.html', { headers: { 'cache-control': 'no-cache' } });
    const h = patch(await r.text());
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(h);
  } catch (e) { res.statusCode = 500; res.end('Erreur'); }
};
module.exports.patch = patch;
