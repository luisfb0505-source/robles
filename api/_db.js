const { MongoClient } = require('mongodb');
let p;
function db() {
  if (!p) { p = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5 }).connect(); p.catch(() => { p = null; }); }
  return p.then(c => c.db(process.env.DB_NAME || 'territorios'));
}
// Devuelve 'admin', 'user' o null según el código recibido
function role(req) {
  const c = String(req.headers['x-code'] || (req.query && req.query.c) || '');
  if (!c) return null;
  if (process.env.ADMIN_CODE && c === process.env.ADMIN_CODE) return 'admin';
  if (process.env.ACCESS_CODE && c === process.env.ACCESS_CODE) return 'user';
  return null;
}
function guard(req, res, need) {
  const r = role(req);
  if (!r) { res.status(401).json({ error: 'Código incorrecto' }); return null; }
  if (need === 'admin' && r !== 'admin') { res.status(403).json({ error: 'Solo el administrador puede hacer esto' }); return null; }
  return r;
}
module.exports = { db, guard };
