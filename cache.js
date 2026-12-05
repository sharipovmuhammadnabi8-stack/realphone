// =========================================================
// Кеши хотира — то сайт ҳатто бо ҳазорҳо меҳмон ва базаи суст тез кор кунад
//
//  • Маҳсулот ва категорияҳо як бор аз база хонда шуда, дар хотира мемонанд: /api/products,
//    /api/catalog ва ғ. бе интизории база ҷавоб медиҳанд. Ҳар CACHE_TTL сония (20) дар замина
//    аз нав хонда мешаванд; пас аз тағйири админ — фавран, пас аз фармоиш (анбор) — то 2 сония.
//  • Агар база як лаҳза дастрас набошад — маълумоти охирин нишон дода мешавад (сайт намеафтад).
//  • Ҷавобҳо пешакӣ фишурда мешаванд (brotli + gzip) ва ETag доранд: агар браузер ҳамон
//    нусхаро дошта бошад — 304 бе бадан (дар интернети суст хеле муҳим).
//  • Корбарон (барои ворид шудан) ва расмҳои база ҳам дар хотира нигоҳ дошта мешаванд.
//  • Дар реҷаи cluster (WEB_CONCURRENCY) тағйирот ба ҳамаи протсессҳо хабар дода мешавад.
// =========================================================
const zlib = require('zlib');
const crypto = require('crypto');
const { promisify } = require('util');
const db = require('./db');

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);
const hash = (s) => crypto.createHash('sha1').update(s).digest('base64url').slice(0, 20);
const httpError = (status, message) => Object.assign(new Error(message), { status });

const TTL = (Number(process.env.CACHE_TTL) || 20) * 1000; // маълумот дар замина нав мешавад
const SOFT_GAP = 2000;   // тағйири анбор (фармоиш) — на зудтар аз ҳар 2 сония аз нав хондан
const RETRY_GAP = 5000;  // база хато дод — то 5 сония маълумоти охиринро медиҳем ва базаро азият намедиҳем
const RESP_MAX = 48 * 1024 * 1024;  // ҷавобҳои тайёр дар хотира — то 48 МБ
const IMG_MAX = 64 * 1024 * 1024;   // расмҳо дар хотира — то 64 МБ
const USER_TTL = 60 * 1000;

// ---------- Фиристодан: фишурдан, ETag, 304 ----------
// Фишурдани пешакӣ: brotli (браузерҳои нав) + gzip (ҳама). Аз 1 КБ хурдтар — бе фишурдан.
async function pack(body) {
  const e = { body, etag: `W/"${hash(body)}"`, bytes: body.length };
  if (body.length >= 1024) {
    [e.br, e.gz] = await Promise.all([
      brotli(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: body.length } }),
      gzip(body, { level: 7 }),
    ]);
    e.bytes += e.br.length + e.gz.length;
  }
  return e;
}

// Браузер кадом фишурданро қабул мекунад (q=0 — «не»)
function encoding(req) {
  const h = String(req.headers['accept-encoding'] || '').toLowerCase();
  const ok = (name) => {
    const m = h.match(new RegExp(`(?:^|,)\\s*${name}\\s*(?:;\\s*q=([\\d.]+))?\\s*(?=,|$)`));
    return !!m && (m[1] === undefined || Number(m[1]) > 0);
  };
  return ok('br') ? 'br' : ok('gzip') ? 'gzip' : null;
}

// Браузер ҳамин нусхаро дорад? (If-None-Match, муқоисаи «суст» — бе W/)
function notModified(req, etag) {
  const inm = req.headers['if-none-match'];
  if (!inm) return false;
  const bare = etag.replace(/^W\//, '');
  return inm.split(',').some((t) => { t = t.trim(); return t === '*' || t.replace(/^W\//, '') === bare; });
}

function send(req, res, e, type, cacheControl) {
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', e.etag);
  if (e.br) res.setHeader('Vary', 'Accept-Encoding');
  if (notModified(req, e.etag)) return res.status(304).end();
  const enc = e.br ? encoding(req) : null;
  const body = enc === 'br' ? e.br : enc === 'gzip' ? e.gz : e.body;
  if (enc) res.setHeader('Content-Encoding', enc);
  res.setHeader('Content-Length', body.length);
  res.end(req.method === 'HEAD' ? undefined : body);
}

// ---------- Маҳсулот ва категорияҳо ----------
const PRODUCTS_SQL = `SELECT p.*, c.name category_name, c.icon category_icon FROM products p
  LEFT JOIN categories c ON c.id = p.category_id ORDER BY p.id`;
const CATEGORIES_SQL = 'SELECT * FROM categories ORDER BY sort, name';

let cur = null;              // { products, categories, byId, sig, from, responses, bytes }
let version = 0;             // админ чизеро иваз кард → version++ → маълумоти навро интизор мешавем
let curVersion = -1;
let dirtyAt = 0;             // фармоиш анборро иваз кард (вақт)
let failedAt = 0;
let loading = null;          // { v, p } — дар як вақт танҳо як хондан аз база

function load() {
  if (loading && loading.v === version) return loading.p;
  const v = version, from = Date.now();
  const p = (async () => {
    const [products, categories] = await Promise.all([db.all(PRODUCTS_SQL), db.all(CATEGORIES_SQL)]);
    if (v < curVersion) return cur; // дар ин миён маълумоти навтар омад
    const sig = hash(JSON.stringify([products, categories]));
    // Агар ҳеҷ чиз иваз нашуда бошад — ҷавобҳои тайёр (ва ETag-ҳо) мемонанд
    if (!cur || cur.sig !== sig) cur = { products, categories, byId: new Map(products.map((x) => [x.id, x])), sig, responses: new Map(), bytes: 0 };
    cur.from = from;
    curVersion = v;
    failedAt = 0;
    return cur;
  })();
  loading = { v, p };
  p.then(() => {}, (e) => { failedAt = Date.now(); console.warn('[кеш] базаро хонда нашуд:', e.message); })
    .finally(() => { if (loading && loading.p === p) loading = null; });
  return p;
}

// Маълумоти ҷорӣ: аз хотира; агар кӯҳна бошад — дар замина нав мешавад (stale-while-revalidate)
async function data() {
  const now = Date.now();
  if (cur && curVersion === version) {
    const age = now - cur.from;
    if ((age > TTL || (dirtyAt > cur.from && age > SOFT_GAP)) && !loading && now - failedAt > RETRY_GAP) load().catch(() => {});
    return cur;
  }
  if (cur && now - failedAt < RETRY_GAP) return cur; // база ҳозир хато дод — маълумоти охирин
  try {
    return await load();
  } catch (e) {
    if (cur) return cur;
    throw httpError(503, 'Сервер ҳоло ба база пайваст шуда наметавонад — пас аз чанд сония аз нав кӯшиш кунед');
  }
}

// Ҷавоби тайёр барои калид (масалан «products?sort=brand»), дар доираи ҳамин маълумот
function cached(ds, key, make) {
  const m = ds.responses;
  let s = m.get(key);
  if (s) { m.delete(key); m.set(key, s); return s.p; } // LRU: охирин истифодашуда — дар охир
  s = { bytes: 0 };
  s.p = pack(Buffer.from(JSON.stringify(make())));
  m.set(key, s);
  s.p.then((e) => {
    if (m.get(key) !== s) return;
    s.bytes = e.bytes;
    ds.bytes += e.bytes;
    for (const [k, old] of m) { // аз ҳад гузашт — кӯҳнатаринҳо хориҷ мешаванд
      if (ds.bytes <= RESP_MAX || old === s) break;
      m.delete(k);
      ds.bytes -= old.bytes;
    }
  }, () => { if (m.get(key) === s) m.delete(key); });
  return s.p;
}

// Браузер ҳар дафъа мепурсад (ETag → 304), CDN (Cloudflare) метавонад 10 сония нигоҳ дорад
const API_CC = 'public, no-cache';
const CDN_CC = 'public, max-age=10, stale-while-revalidate=60';
async function json(req, res, ds, key, make) {
  const e = await cached(ds, key, make);
  res.setHeader('CDN-Cache-Control', CDN_CC);
  send(req, res, e, 'application/json; charset=utf-8', API_CC);
}

// ---------- Корбарон (барои auth) ----------
const users = new Map(); // id → { p, at }
function user(id) {
  id = Number(id);
  const hit = users.get(id);
  if (hit && Date.now() - hit.at < USER_TTL) return hit.p;
  const slot = { at: Date.now() };
  slot.p = db.get('SELECT * FROM users WHERE id=?', id).catch((e) => {
    if (users.get(id) === slot) users.delete(id);
    if (hit) return hit.p; // база хато дод — маълумоти пешина
    throw e;
  });
  users.set(id, slot);
  if (users.size > 20000) users.delete(users.keys().next().value);
  return slot.p;
}

// ---------- Расмҳои база (/uploads/:id) ----------
const images = new Map(); // id → { p, bytes }
let imageBytes = 0;
function image(id) {
  let s = images.get(id);
  if (s) { images.delete(id); images.set(id, s); return s.p; }
  s = { bytes: 0 };
  s.p = db.get('SELECT mime, data FROM images WHERE id=?', id).then((r) => {
    if (!r) { if (images.get(id) === s) images.delete(id); return null; }
    const e = { mime: r.mime, body: Buffer.from(r.data), etag: `"${id}"` };
    if (images.get(id) === s) {
      s.bytes = e.body.length;
      imageBytes += s.bytes;
      for (const [k, old] of images) {
        if (imageBytes <= IMG_MAX || old === s) break;
        images.delete(k);
        imageBytes -= old.bytes;
      }
    }
    return e;
  }, (e) => { if (images.get(id) === s) images.delete(id); throw e; });
  images.set(id, s);
  return s.p;
}

// ---------- Тағйирот ----------
// 'data' — админ маҳсулот/категория/фармоишро иваз кард (фавран); 'stock' — фармоиш (то 2 с);
// 'user' — корбар (id ё ҳама)
function bust(kind, id, fromPeer) {
  if (kind === 'data') version++;
  else if (kind === 'stock') dirtyAt = Date.now();
  else if (kind === 'user') { if (id == null) users.clear(); else users.delete(Number(id)); }
  if (!fromPeer && process.send && process.connected && process.env.WORKER_INDEX) process.send({ cmd: 'cache', kind, id });
}
process.on('message', (m) => { if (m && m.cmd === 'cache') bust(m.kind, m.id, true); });

// Пайвасти базаро гарм нигоҳ медорем (Turso пас аз танаффус бори аввал суст ҷавоб медиҳад)
if (db.REMOTE) setInterval(() => db.get('SELECT 1 AS ok').catch(() => {}), 25000).unref();

module.exports = { data, json, user, image, bust, send, notModified };
