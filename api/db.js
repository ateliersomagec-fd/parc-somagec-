'use strict';
const crypto = require('crypto');

const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const SESSION_SECONDS = 12 * 3600;
const LEVEL = { anon: 0, agent: 1, admin: 2 };
// lecture / écriture minimales par collection
const RULES = {
  added:   { r: 'agent', w: 'admin' },
  edits:   { r: 'agent', w: 'admin' },
  docs:    { r: 'agent', w: 'admin' },
  etats:   { r: 'agent', w: 'admin' },
  sorties: { r: 'agent', w: 'admin' },   // archives des matériels sortis : jamais supprimées
  auth:    { r: 'agent', w: 'admin' },   // un agent ne voit que sa propre fiche, sans empreinte
  agentpw: { r: 'admin', w: 'admin' },
  logins:  { r: 'admin', w: 'agent' },
};
const ID_RE = /^[A-Za-z0-9_\-.~:@+]{1,200}$/;
const MAX_DOC = 200 * 1024;

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function pipeline(cmds) {
  if (!RURL || !RTOK) throw new HttpError(503, 'Base de données non connectée (Upstash Redis).');
  const r = await fetch(RURL.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + RTOK, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new HttpError(502, 'Base de données indisponible (' + r.status + ').');
  const j = await r.json();
  return j.map(x => { if (x && x.error) throw new HttpError(502, 'Erreur base : ' + x.error); return x.result; });
}
const R = async (...c) => (await pipeline([c]))[0];

/* ---------- mots de passe (PBKDF2-SHA256, même format que la page) ---------- */
function hashPw(pw, saltHex, iter) {
  return crypto.pbkdf2Sync(String(pw), Buffer.from(saltHex, 'hex'), iter || 120000, 32, 'sha256').toString('hex');
}
function mkPw(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return { salt, iter: 120000, hash: hashPw(pw, salt, 120000) };
}
function verifyPw(pw, rec) {
  if (!rec || !rec.salt || !rec.hash) { hashPw(pw, '00', 120000); return false; }
  const a = Buffer.from(hashPw(pw, rec.salt, rec.iter), 'hex'), b = Buffer.from(String(rec.hash), 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ---------- accès aux documents ---------- */
const col = c => 'db:' + c;
async function getDoc(c, id) {
  const v = await R('HGET', col(c), id);
  return v ? JSON.parse(v) : null;
}
async function putDoc(c, id, doc) {
  const s = JSON.stringify(doc);
  if (s.length > MAX_DOC) throw new HttpError(413, 'Document trop volumineux.');
  await pipeline([['HSET', col(c), id, s], ['INCR', 'ver:' + c]]);
}
async function delDoc(c, id) { await pipeline([['HDEL', col(c), id], ['INCR', 'ver:' + c]]); }
async function allDocs(c) {
  const flat = (await R('HGETALL', col(c))) || [];
  const out = {};
  for (let i = 0; i < flat.length; i += 2) { try { out[flat[i]] = JSON.parse(flat[i + 1]); } catch (e) {} }
  return out;
}

/* ---------- initialisation (données de départ + mot de passe administrateur) ---------- */
let ready = null;
async function init() {
  const seeded = await R('GET', 'meta:seeded');
  if (!seeded) {
    let seed = {};
    try { seed = require('./_seed.json'); } catch (e) {}
    const cmds = [];
    for (const c of Object.keys(seed)) {
      const ids = Object.keys(seed[c]);
      if (!ids.length) continue;
      for (let i = 0; i < ids.length; i += 50) {
        const part = ['HSET', col(c)];
        ids.slice(i, i + 50).forEach(id => { part.push(id, JSON.stringify(seed[c][id])); });
        cmds.push(part);
      }
      cmds.push(['INCR', 'ver:' + c]);
    }
    cmds.push(['SET', 'meta:seeded', String(Date.now())]);
    await pipeline(cmds);
  }
  const envPw = process.env.ADMIN_PASSWORD;
  const admin = await getDoc('auth', 'admin');
  if (envPw && String(envPw).length >= 6) {
    const fp = crypto.createHash('sha256').update(String(envPw)).digest('hex');
    const last = await R('GET', 'meta:adminfp');
    if (last !== fp || !admin) {
      const cur = admin || { name: 'Administrateur', role: 'admin', login: process.env.ADMIN_LOGIN || 'FDYOUSSEF', ts: Date.now() };
      await putDoc('auth', 'admin', Object.assign({}, cur, mkPw(envPw)));
      await putDoc('agentpw', 'admin', { pw: String(envPw), ts: Date.now() });
      await R('SET', 'meta:adminfp', fp);
    }
  }
}
const ensure = () => (ready = ready || init().catch(e => { ready = null; throw e; }));

/* ---------- sessions ---------- */
async function session(req) {
  const h = String(req.headers.authorization || '');
  const t = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  if (!/^[a-f0-9]{48}$/.test(t)) return null;
  const v = await R('GET', 'sess:' + t);
  if (!v) return null;
  try { const s = JSON.parse(v); s.token = t; return s; } catch (e) { return null; }
}
const need = (s, lvl) => { if (!s) throw new HttpError(401, 'Connexion requise.'); if (LEVEL[s.role] < LEVEL[lvl]) throw new HttpError(403, 'Droits insuffisants.'); };
const DEFPERMS = { consulter: true, ajouter: false, modifier: false, sortir: false, archiver: true, exporter: true };
async function agentPerms(s) {
  if (s.role === 'admin') return { consulter: true, ajouter: true, modifier: true, sortir: true, archiver: true, exporter: true };
  const d = await getDoc('auth', 'u_' + s.id);
  return Object.assign({}, DEFPERMS, (d && isObj(d.perms)) ? d.perms : {});
}
async function needWrite(s, c, a, body, r) {
  if (s.role === 'admin' || r.w === 'agent') return;
  const P = await agentPerms(s), any = (...k) => k.some(x => P[x] === true);
  let ok = false;
  if (a === 'delete') ok = false;
  else if (c === 'added') ok = any('ajouter', 'modifier');
  else if (c === 'edits' || c === 'etats') ok = any('modifier');
  else if (c === 'docs') ok = any('ajouter', 'modifier', 'sortir');
  else if (c === 'sorties') ok = any('sortir') && isObj(body.data) && body.data.status === 'sorti';
  if (!ok) throw new HttpError(403, 'Droit insuffisant pour cette opération (autorisation non accordée par l\'administrateur).');
}
const sortieId = k => String(k).replace(/[^A-Za-z0-9_\-.~:@+]/g, ch => '_' + ch.charCodeAt(0).toString(16) + '_').slice(0, 190);
const rule = c => { const r = RULES[c]; if (!r) throw new HttpError(400, 'Collection inconnue.'); return r; };
const cleanId = id => { if (!ID_RE.test(String(id || ''))) throw new HttpError(400, 'Identifiant de document invalide.'); return String(id); };
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);

// un agent ne voit de la collection auth que sa propre fiche, sans empreinte de mot de passe
function filterRead(s, c, docs) {
  if (c !== 'auth' || s.role === 'admin') return docs;
  const key = 'u_' + s.id, out = {};
  if (docs[key]) { const d = docs[key]; out[key] = { name: d.name, login: d.login, role: d.role, notify: !!d.notify, perms: d.perms || null }; }
  return out;
}
function filterOne(s, c, id, doc) {
  if (!doc) return doc;
  if (c === 'auth' && s.role !== 'admin') return id === 'u_' + s.id ? { name: doc.name, login: doc.login, role: doc.role, notify: !!doc.notify, perms: doc.perms || null } : null;
  return doc;
}
function topLogins(c, docs) {
  if (c !== 'logins') return docs;
  const ids = Object.keys(docs).sort((a, b) => (docs[b].ts || 0) - (docs[a].ts || 0)).slice(0, 100);
  const out = {}; ids.forEach(i => out[i] = docs[i]); return out;
}

/* ---------- actions ---------- */
async function act(req, body) {
  const a = String(body.a || '');

  if (a === 'status') {
    await ensure();
    return { configured: !!(await getDoc('auth', 'admin')) };
  }

  if (a === 'login') {
    await ensure();
    const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim().slice(0, 60);
    const rk = 'rl:' + crypto.createHash('sha1').update(ip).digest('hex');
    const n = await R('INCR', rk);
    if (n === 1) await R('EXPIRE', rk, 900);
    if (n > 20) throw new HttpError(429, 'Trop de tentatives. Réessayez dans quelques minutes.');
    const raw = String(body.login || '').trim().toLowerCase().slice(0, 60);
    const pw = String(body.password || '').slice(0, 200);
    const adm = await getDoc('auth', 'admin');
    const isA = !!adm && raw === String(adm.login || 'admin').toLowerCase();
    const id = raw.replace(/[^a-z0-9_-]/g, '');
    const d = isA ? adm : (id ? await getDoc('auth', 'u_' + id) : null);
    if (!verifyPw(pw, d)) throw new HttpError(401, 'Identifiant ou mot de passe incorrect.');
    const sess = { id: isA ? 'admin' : id, name: isA ? 'Administrateur' : (d.name || id), role: isA ? 'admin' : 'agent' };
    const token = crypto.randomBytes(24).toString('hex');
    await R('SET', 'sess:' + token, JSON.stringify(sess), 'EX', String(SESSION_SECONDS));
    sess.perms = await agentPerms(sess);
    return { token, session: sess };
  }

  const s = await session(req);
  if (!s) throw new HttpError(401, 'Connexion requise.');
  await ensure();

  if (a === 'me') return { id: s.id, name: s.name, role: s.role, perms: await agentPerms(s) };
  if (a === 'logout') { await R('DEL', 'sess:' + s.token); return { ok: true }; }

  if (a === 'poll') {
    const noC = s.role !== 'admin' && (await agentPerms(s)).consulter === false;
    const cols = (Array.isArray(body.cols) ? body.cols : []).filter(c => RULES[c] && LEVEL[s.role] >= LEVEL[RULES[c].r] && (!noC || c === 'auth' || c === 'logins')).slice(0, 10);
    const vers = isObj(body.vers) ? body.vers : {};
    if (!cols.length) return { ver: {}, data: {} };
    const cur = await pipeline(cols.map(c => ['GET', 'ver:' + c]));
    const ver = {}, data = {};
    for (let i = 0; i < cols.length; i++) {
      const v = Number(cur[i] || 0); ver[cols[i]] = v;
      if (vers[cols[i]] !== v) data[cols[i]] = filterRead(s, cols[i], topLogins(cols[i], await allDocs(cols[i])));
    }
    return { ver, data };
  }

  if (a === 'asset_put') {
    if (s.role !== 'admin') { const P = await agentPerms(s); if (!(P.ajouter || P.modifier || P.sortir)) throw new HttpError(403, 'Droits insuffisants.'); }
    const id = String(body.id || ''); if (!/^[a-z0-9]{6,40}$/.test(id)) throw new HttpError(400, 'Identifiant invalide.');
    const n = Number(body.n), total = Number(body.total), data = String(body.data || '');
    if (!Number.isInteger(n) || !Number.isInteger(total) || n < 0 || n >= total || total > 24) throw new HttpError(400, 'Fichier trop volumineux.');
    if (!data || data.length > 700000 || !/^[A-Za-z0-9+/=]+$/.test(data)) throw new HttpError(400, 'Données invalides.');
    const mime = ['application/pdf', 'image/jpeg', 'image/png'].includes(body.mime) ? body.mime : 'application/octet-stream';
    await R('SET', 'asset:' + id + ':' + n, data);
    if (n === 0) await R('SET', 'asset:' + id + ':meta', JSON.stringify({ total, mime }));
    return { ok: true };
  }
  if (a === 'asset_get') {
    const id = String(body.id || ''); if (!/^[a-z0-9]{6,40}$/.test(id)) throw new HttpError(400, 'Identifiant invalide.');
    const n = Number(body.n) || 0;
    const meta = JSON.parse((await R('GET', 'asset:' + id + ':meta')) || 'null');
    if (!meta || n < 0 || n >= meta.total) throw new HttpError(404, 'Document introuvable.');
    const data = await R('GET', 'asset:' + id + ':' + n);
    if (!data) throw new HttpError(404, 'Document introuvable.');
    return { data, total: meta.total, mime: meta.mime };
  }
  if (a === 'asset_del') {
    need(s, 'admin');
    const id = String(body.id || ''); if (!/^[a-z0-9]{6,40}$/.test(id)) throw new HttpError(400, 'Identifiant invalide.');
    const meta = JSON.parse((await R('GET', 'asset:' + id + ':meta')) || 'null');
    const keys = ['asset:' + id + ':meta']; for (let i = 0; i < ((meta && meta.total) || 24); i++) keys.push('asset:' + id + ':' + i);
    await R('DEL', ...keys); return { ok: true };
  }

  const c = String(body.c || '');
  const r = rule(c);
  if (s.role !== 'admin' && c !== 'auth' && c !== 'logins' && a !== 'add' && a !== 'set' && a !== 'update' && a !== 'delete') { const P = await agentPerms(s); if (P.consulter === false) throw new HttpError(403, 'Accès en consultation désactivé par l\'administrateur.'); }

  if (a === 'list') { need(s, r.r); return { docs: filterRead(s, c, topLogins(c, await allDocs(c))) }; }
  if (a === 'get') { need(s, r.r); const id = cleanId(body.id); return { doc: filterOne(s, c, id, await getDoc(c, id)) }; }

  need(s, r.w === 'admin' && s.role !== 'admin' ? 'agent' : r.w);
  await needWrite(s, c, a, body, r);
  if (a === 'add') {
    if (!isObj(body.data)) throw new HttpError(400, 'Données invalides.');
    const id = crypto.randomBytes(10).toString('hex');
    await putDoc(c, id, body.data);
    return { id };
  }
  if (a === 'set') {
    const id = cleanId(body.id); if (!isObj(body.data)) throw new HttpError(400, 'Données invalides.');
    if (c === 'sorties') {
      const cur = await getDoc(c, id);
      if (cur && (!Array.isArray(body.data.hist) || body.data.hist.length < (cur.hist || []).length)) throw new HttpError(403, "L'historique d'une sortie ne peut pas être effacé.");
    }
    await putDoc(c, id, body.data); return { ok: true };
  }
  if (a === 'update') {
    const id = cleanId(body.id); if (!isObj(body.data)) throw new HttpError(400, 'Données invalides.');
    const cur = (await getDoc(c, id)) || {};
    if (c === 'sorties' && body.data.hist !== undefined && (!Array.isArray(body.data.hist) || body.data.hist.length < (cur.hist || []).length)) throw new HttpError(403, "L'historique d'une sortie ne peut pas être effacé.");
    await putDoc(c, id, Object.assign({}, cur, body.data)); return { ok: true };
  }
  if (a === 'delete') {
    const id = cleanId(body.id);
    if (c === 'sorties') throw new HttpError(403, 'Suppression interdite : les archives des matériels sortis sont conservées.');
    if (c === 'docs') {
      const d = await getDoc('docs', id);
      if (d && d.k) { const sr = await getDoc('sorties', sortieId(d.k)); if (sr && sr.status === 'sorti') throw new HttpError(403, 'Suppression interdite : document d\'un matériel sorti du parc.'); }
    }
    await delDoc(c, id); return { ok: true };
  }
  throw new HttpError(400, 'Action inconnue.');
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    if (req.method !== 'POST') throw new HttpError(405, 'Méthode non autorisée.');
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    if (!isObj(body)) body = {};
    const out = await act(req, body);
    res.statusCode = 200; res.end(JSON.stringify(out));
  } catch (e) {
    const st = e && e.status ? e.status : 500;
    if (st >= 500) console.error('api/db', e && e.message);
    res.statusCode = st; res.end(JSON.stringify({ error: st >= 500 && !(e instanceof HttpError) ? 'Erreur serveur.' : e.message }));
  }
};
