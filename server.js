const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const db = require('./db');
const tg = require('./telegram');
const { checkPhone } = require('./phone');
const ai = require('./ai');

const app = express();
const PORT = process.env.PORT || 3000;
const PROD = process.env.NODE_ENV === 'production';
const SECRET = process.env.JWT_SECRET || 'realphone-change-this-secret';
if (PROD && !process.env.JWT_SECRET) console.warn('ОГОҲӢ: JWT_SECRET муқаррар нашудааст!');

// Купонҳо: код → фоизи тахфиф
const COUPONS = { REALPHONE10: 10, WELCOME5: 5 };

// Расмҳои кӯҳна, ки пеш дар диск нигоҳ дошта мешуданд (public/uploads)
const UPLOAD_DIR = process.env.DATA_DIR ? path.join(db.DATA_DIR, 'uploads') : path.join(__dirname, 'public', 'uploads');

app.set('trust proxy', 1);
app.use(express.json());
app.use(cookieParser());
app.get('/healthz', (req, res) => res.send('ok'));
// Swagger — ҳуҷҷатҳои API (public/api-docs.html + public/openapi.json)
app.get(['/api/docs', '/swagger'], (req, res) => res.redirect('/api-docs.html'));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Ёрирасонҳо ----------
const publicUser = (u) => u && { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, created_at: u.created_at };
const httpError = (status, message) => Object.assign(new Error(message), { status });
// Рақам: холӣ → ''; ҳамон рақами пешина (масалан, кӯҳна) → бетағйир; дигар → бояд дуруст бошад
function phoneField(v, current) {
  const s = String(v ?? '').trim();
  const bare = (x) => String(x ?? '').replace(/[^\d+]/g, '');
  if (!s || bare(s) === '+992' || bare(s) === '+7') return '';         // танҳо рамзи кишвар — холӣ
  if (current != null && bare(s) === bare(current)) return current;     // ҳамон рақами пешина
  const c = checkPhone(s);
  if (c.error) throw httpError(400, c.error);
  return c.phone;
}
// Танзимоти мағоза (ҷадвали settings)
const getSetting = async (k, def) => { const r = await db.get('SELECT value FROM settings WHERE key=?', k); return r ? r.value : def; };
const setSetting = (k, v) => db.run('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', k, String(v));
// Тасдиқи иловагӣ дар Telegram ҳатмӣ аст? Пешфарз — не (на ҳамаи мизоҷон Telegram доранд);
// санҷиши худкори рақам (шакл ва рамзи оператор) ҳамеша кор мекунад.
const verifyOn = async () => (await getSetting('verify_phone', '0')) === '1';
const phoneRequired = async () => tg.enabled && (await verifyOn());

function setToken(res, user) {
  const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 7 * 24 * 3600 * 1000 });
}

// Ҳар хато дар route-ҳои async ба ҷавоби JSON табдил мешавад
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch((e) => {
  if (e && e.status) return res.status(e.status).json({ error: e.message });
  console.error(e);
  res.status(500).json({ error: 'Хатои сервер' });
});

const auth = wrap(async (req, res, next) => {
  let id;
  try { ({ id } = jwt.verify(req.cookies.token || '', SECRET)); } catch { id = null; }
  const user = id && await db.get('SELECT * FROM users WHERE id=?', id);
  if (!user) return res.status(401).json({ error: 'Лутфан ворид шавед' });
  req.user = user;
  next();
});

function admin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Дастрасӣ манъ аст' });
  next();
}

// ---------- Расмҳо (дар база нигоҳ дошта мешаванд) ----------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype)),
});

app.get('/uploads/:id', wrap(async (req, res) => {
  const img = await db.get('SELECT mime, data FROM images WHERE id=?', req.params.id);
  if (!img) return res.status(404).end();
  res.set('Content-Type', img.mime).set('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(Buffer.from(img.data));
}));

// ---------- Auth ----------
app.post('/api/auth/register', wrap(async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Ном, email ва парол лозиманд' });
  if (password.length < 6) return res.status(400).json({ error: 'Парол бояд на камтар аз 6 аломат бошад' });
  const mail = String(email).trim().toLowerCase();
  const ph = phoneField(phone);
  if (await db.get('SELECT id FROM users WHERE email=?', mail))
    return res.status(409).json({ error: 'Ин email аллакай сабт шудааст' });
  const r = await db.run('INSERT INTO users (name,email,phone,password) VALUES (?,?,?,?)',
    String(name).trim(), mail, ph, bcrypt.hashSync(password, 10));
  const user = await db.get('SELECT * FROM users WHERE id=?', r.lastInsertRowid);
  setToken(res, user);
  res.json({ user: publicUser(user) });
}));

app.post('/api/auth/login', wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await db.get('SELECT * FROM users WHERE email=?', String(email || '').trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password || '', user.password))
    return res.status(401).json({ error: 'Email ё парол нодуруст аст' });
  setToken(res, user);
  res.json({ user: publicUser(user) });
}));

app.post('/api/auth/logout', (req, res) => { res.clearCookie('token', { httpOnly: true, sameSite: 'lax', secure: PROD }); res.json({ ok: true }); });

app.get('/api/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

// ---------- Маҳсулот (оммавӣ) ----------
// Тартиби брендҳо: аввал Apple, баъд Samsung ва дигарон; дар дохили бренд — аввал гаронҳо
const BRAND_ORDER = ['Apple', 'Samsung', 'Xiaomi', 'Google', 'Honor', 'Huawei', 'OnePlus', 'Oppo', 'Vivo', 'Realme', 'Motorola', 'Nothing', 'Tecno', 'Infinix'];
const BRAND_SQL = `CASE p.brand ${BRAND_ORDER.map((b, i) => `WHEN '${b}' THEN ${i}`).join(' ')} ELSE 99 END, p.brand, p.price DESC, p.id DESC`;

app.get('/api/products', wrap(async (req, res) => {
  const { q = '', brand = '', category = '', sort = 'new', condition = '' } = req.query;
  const order = { new: 'p.id DESC', popular: 'p.reviews DESC', cheap: 'p.price ASC', expensive: 'p.price DESC', name: 'p.name ASC', brand: BRAND_SQL }[sort] || 'p.id DESC';
  const where = [];
  const params = [];
  if (q) { where.push('(p.name LIKE ? OR p.brand LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
  if (brand) { where.push('p.brand = ?'); params.push(String(brand)); }
  if (category) { where.push('p.category_id = ?'); params.push(Number(category) || 0); }
  if (condition === 'new' || condition === 'used') { where.push('p.condition = ?'); params.push(condition); }
  const sql = `SELECT p.*, c.name category_name, c.icon category_icon FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order}`;
  res.json(await db.all(sql, ...params));
}));

app.get('/api/brands', wrap(async (req, res) => {
  res.json((await db.all('SELECT DISTINCT brand FROM products ORDER BY brand')).map((r) => r.brand));
}));

// Каталог: шумораи телефонҳои нав ва Б/У ва категорияҳо (танҳо навҳо)
app.get('/api/catalog', wrap(async (req, res) => {
  const [categories, t] = await Promise.all([
    db.all(`SELECT c.id, c.name, c.icon, (SELECT COUNT(*) FROM products p WHERE p.category_id=c.id AND p.condition='new') count
            FROM categories c ORDER BY c.sort, c.name`),
    db.get("SELECT SUM(condition='new') n, SUM(condition='used') u FROM products"),
  ]);
  res.json({ new: Number(t.n) || 0, used: Number(t.u) || 0, categories });
}));

app.get('/api/categories', wrap(async (req, res) => {
  res.json(await db.all(`SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id=c.id) count
                         FROM categories c ORDER BY c.sort, c.name`));
}));

app.get('/api/products/:id', wrap(async (req, res) => {
  const p = await db.get(`SELECT p.*, c.name category_name, c.icon category_icon FROM products p
                          LEFT JOIN categories c ON c.id = p.category_id WHERE p.id=?`, Number(req.params.id) || 0);
  if (!p) return res.status(404).json({ error: 'Маҳсулот ёфт нашуд' });
  res.json(p);
}));

// ---------- Панели корбар ----------
app.put('/api/me', auth, wrap(async (req, res) => {
  const { name, phone, password, newPassword } = req.body || {};
  const ph = phone == null ? req.user.phone : phoneField(phone, req.user.phone);
  if (newPassword) {
    if (!bcrypt.compareSync(password || '', req.user.password))
      return res.status(400).json({ error: 'Пароли ҷорӣ нодуруст аст' });
    if (newPassword.length < 6) return res.status(400).json({ error: 'Пароли нав кӯтоҳ аст' });
    await db.run('UPDATE users SET password=? WHERE id=?', bcrypt.hashSync(newPassword, 10), req.user.id);
  }
  await db.run('UPDATE users SET name=?, phone=? WHERE id=?', name || req.user.name, ph, req.user.id);
  res.json({ user: publicUser(await db.get('SELECT * FROM users WHERE id=?', req.user.id)) });
}));

app.post('/api/orders', auth, wrap(async (req, res) => {
  const { items, address, phone, note, customer_name, payment, coupon } = req.body || {};
  if (payment && !['cash', 'card'].includes(payment)) return res.status(400).json({ error: 'Тарзи пардохти нодуруст' });
  const couponCode = String(coupon || '').trim().toUpperCase();
  if (couponCode && !COUPONS[couponCode]) return res.status(400).json({ error: 'Купон нодуруст аст' });
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Сабад холӣ аст' });
  if (!address || !phone) return res.status(400).json({ error: 'Суроға ва телефон лозиманд' });
  const pc = checkPhone(phone);
  if (pc.error) return res.status(400).json({ error: pc.error });
  const ph = pc.phone;
  // Рақами қалбакӣ нагузарад: мизоҷ бояд исбот кунад, ки рақам аз они ӯст (тавассути Telegram)
  if (await phoneRequired() && !(await db.get('SELECT 1 AS x FROM verified_phones WHERE user_id=? AND phone=?', req.user.id, ph)))
    return res.status(400).json({ error: 'Рақами телефонро тавассути Telegram тасдиқ кунед', code: 'PHONE_UNVERIFIED' });

  const result = await db.tx(async (tx) => {
    let total = 0;
    const rows = [];
    for (const it of items) {
      const qty = Math.max(1, parseInt(it && it.qty, 10) || 1);
      const p = await tx.get('SELECT * FROM products WHERE id=?', Number(it && it.id) || 0);
      if (!p) throw httpError(400, 'Маҳсулот ёфт нашуд');
      if (p.stock < qty) throw httpError(400, `«${p.name}» дар анбор кам аст (${p.stock} адад)`);
      total += p.price * qty;
      rows.push({ p, qty });
    }
    const discount = couponCode ? Math.round(total * COUPONS[couponCode]) / 100 : 0;
    total -= discount;
    const o = await tx.run(`INSERT INTO orders (user_id,total,address,phone,note,customer_name,payment,coupon,discount)
                            VALUES (?,?,?,?,?,?,?,?,?)`,
      req.user.id, total, address, ph, note || '', customer_name || req.user.name, payment || 'cash', couponCode, discount);
    for (const { p, qty } of rows) {
      await tx.run('INSERT INTO order_items (order_id,product_id,name,price,qty) VALUES (?,?,?,?,?)', o.lastInsertRowid, p.id, p.name, p.price, qty);
      await tx.run('UPDATE products SET stock = stock - ? WHERE id=?', qty, p.id);
    }
    return { id: o.lastInsertRowid, total, discount };
  });
  res.json(result);
  // Огоҳӣ дар Telegram — пас аз ҷавоб, то муштарӣ интизор нашавад; хато фармоишро вайрон намекунад
  tg.notifyOrder(result.id).catch((e) => console.error('Telegram:', e.message));
}));

async function withItems(orders) {
  if (!orders.length) return [];
  const items = await db.all(`SELECT * FROM order_items WHERE order_id IN (${orders.map(() => '?').join(',')})`, ...orders.map((o) => o.id));
  return orders.map((o) => ({ ...o, items: items.filter((i) => i.order_id === o.id) }));
}

// ---------- Тасдиқи рақами телефон (Telegram) ----------
app.get('/api/phone/status', auth, wrap(async (req, res) => {
  const verified = (await db.all('SELECT phone FROM verified_phones WHERE user_id=? ORDER BY verified_at DESC', req.user.id)).map((r) => r.phone);
  res.json({ required: await phoneRequired(), verified });
}));
app.post('/api/phone/verify', auth, wrap(async (req, res) => {
  if (!tg.enabled) throw httpError(400, 'Тасдиқ тавассути Telegram ҳоло дастрас нест');
  try { res.json(await tg.newPhoneCheck(req.user.id)); } catch (e) { throw httpError(502, 'Telegram ҳоло ҷавоб намедиҳад — каме дертар кӯшиш кунед'); }
}));
app.get('/api/phone/verify/:code', auth, wrap(async (req, res) => res.json(await tg.phoneCheckStatus(String(req.params.code), req.user.id))));

app.get('/api/orders/mine', auth, wrap(async (req, res) => {
  res.json(await withItems(await db.all('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC', req.user.id)));
}));

app.post('/api/orders/:id/cancel', auth, wrap(async (req, res) => {
  const o = await db.get('SELECT * FROM orders WHERE id=? AND user_id=?', Number(req.params.id) || 0, req.user.id);
  if (!o) return res.status(404).json({ error: 'Фармоиш ёфт нашуд' });
  if (o.status !== 'new') return res.status(400).json({ error: 'Танҳо фармоиши навро бекор кардан мумкин' });
  const done = await cancelOrder(o.id);
  res.json({ ok: true });
  if (done) tg.notifyCancel(o.id, 'customer').catch((e) => console.error('Telegram:', e.message));
}));

// Бекор кардан: маҳсулот ба анбор бармегардад (як транзаксия).
// true — агар ҳамин даъват фармоишро бекор кард (то огоҳӣ ду бор наравад)
function cancelOrder(id) {
  return db.tx(async (tx) => {
    const o = await tx.get('SELECT status FROM orders WHERE id=?', id);
    if (!o || o.status === 'cancelled') return false;
    for (const it of await tx.all('SELECT * FROM order_items WHERE order_id=?', id))
      if (it.product_id) await tx.run('UPDATE products SET stock = stock + ? WHERE id=?', it.qty, it.product_id);
    await tx.run("UPDATE orders SET status='cancelled' WHERE id=?", id);
    return true;
  });
}

// ---------- Панели админ ----------
app.get('/api/admin/stats', auth, admin, wrap(async (req, res) => {
  const [counts, lowStock, recent] = await Promise.all([
    db.get(`SELECT (SELECT COUNT(*) FROM users) users, (SELECT COUNT(*) FROM products) products,
              (SELECT COUNT(*) FROM orders) orders, (SELECT COUNT(*) FROM orders WHERE status='new') newOrders,
              (SELECT COUNT(*) FROM messages WHERE is_read=0) unreadMessages,
              (SELECT COALESCE(SUM(total),0) FROM orders WHERE status='done') revenue`),
    db.all('SELECT id,name,stock FROM products WHERE stock < 5 ORDER BY stock'),
    db.all(`SELECT o.*, u.name user_name FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC LIMIT 5`),
  ]);
  res.json({ ...counts, lowStock, recent: await withItems(recent) });
}));

// ---------- Категорияҳо (админ) ----------
// Санҷиши сабук барои огоҳии зинда дар панел (ҳар 15 сония)
app.get('/api/admin/pulse', auth, admin, wrap(async (req, res) => {
  const [last, c] = await Promise.all([
    db.get('SELECT id, total, customer_name FROM orders ORDER BY id DESC LIMIT 1'),
    db.get(`SELECT (SELECT COUNT(*) FROM orders WHERE status='new') AS newOrders,
                   (SELECT COUNT(*) FROM messages WHERE is_read=0) AS unreadMessages`),
  ]);
  res.json({ lastOrder: last || null, newOrders: c.newOrders, unreadMessages: c.unreadMessages });
}));

// ---------- Telegram ----------
app.get('/api/admin/telegram', auth, admin, wrap(async (req, res) =>
  res.json({ ...(await tg.status()), verifyPhone: await verifyOn() })));
app.put('/api/admin/settings', auth, admin, wrap(async (req, res) => {
  const b = req.body || {};
  if (b.verify_phone !== undefined) await setSetting('verify_phone', b.verify_phone ? '1' : '0');
  res.json({ verifyPhone: await verifyOn() });
}));
app.post('/api/admin/telegram/link', auth, admin, wrap(async (req, res) => {
  if (!tg.enabled) throw httpError(400, 'Токени бот (TELEGRAM_BOT_TOKEN) муқаррар нашудааст');
  try { res.json(await tg.newLink()); } catch (e) { throw httpError(502, e.message); }
}));
app.get('/api/admin/telegram/link/:code', auth, admin, wrap(async (req, res) => {
  try { res.json(await tg.checkLink(String(req.params.code))); } catch (e) { throw httpError(502, e.message); }
}));
app.post('/api/admin/telegram/test', auth, admin, wrap(async (req, res) => res.json(await tg.sendTest())));
app.delete('/api/admin/telegram/chats/:id', auth, admin, wrap(async (req, res) => {
  if (!(await tg.removeChat(req.params.id))) throw httpError(404, 'Чат ёфт нашуд');
  res.json({ ok: true });
}));

app.post('/api/admin/categories', auth, admin, wrap(async (req, res) => {
  const { name, icon, sort } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Номи категория лозим аст' });
  if (await db.get('SELECT id FROM categories WHERE name=?', String(name).trim()))
    return res.status(409).json({ error: 'Чунин категория аллакай ҳаст' });
  const r = await db.run('INSERT INTO categories (name,icon,sort) VALUES (?,?,?)', String(name).trim(), icon || 'phone', parseInt(sort, 10) || 0);
  res.json(await db.get('SELECT * FROM categories WHERE id=?', r.lastInsertRowid));
}));

app.put('/api/admin/categories/:id', auth, admin, wrap(async (req, res) => {
  const { name, icon, sort } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Номи категория лозим аст' });
  if (await db.get('SELECT id FROM categories WHERE name=? AND id<>?', String(name).trim(), Number(req.params.id) || 0))
    return res.status(409).json({ error: 'Чунин категория аллакай ҳаст' });
  await db.run('UPDATE categories SET name=?, icon=?, sort=? WHERE id=?', String(name).trim(), icon || 'phone', parseInt(sort, 10) || 0, Number(req.params.id) || 0);
  res.json({ ok: true });
}));

app.delete('/api/admin/categories/:id', auth, admin, wrap(async (req, res) => {
  const id = Number(req.params.id) || 0;
  await db.batch([['UPDATE products SET category_id=NULL WHERE category_id=?', id], ['DELETE FROM categories WHERE id=?', id]]);
  res.json({ ok: true });
}));

const productFields = ['name', 'brand', 'category_id', 'price', 'old_price', 'stock', 'image', 'description',
  'screen', 'cpu', 'ram', 'storage', 'camera', 'battery', 'rating', 'reviews', 'condition'];

function productValues(body) {
  return productFields.map((f) => {
    const v = body[f];
    if (f === 'category_id') return v === '' || v == null ? null : Number(v);
    if (['price', 'old_price'].includes(f)) return v === '' || v == null ? null : Number(v);
    if (f === 'stock' || f === 'reviews') return Math.max(0, parseInt(v, 10) || 0);
    if (f === 'rating') return Math.min(5, Math.max(0, Number(v) || 4.5));
    if (f === 'condition') return v === 'used' ? 'used' : 'new';
    return v == null ? '' : String(v);
  });
}

app.post('/api/admin/upload', auth, admin, upload.single('image'), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Файли расм лозим аст (png, jpg, webp)' });
  const id = crypto.randomBytes(8).toString('hex') + path.extname(req.file.originalname).toLowerCase().replace(/[^.a-z]/g, '');
  await db.run('INSERT INTO images (id,mime,data) VALUES (?,?,?)', id, req.file.mimetype, req.file.buffer);
  res.json({ url: '/uploads/' + id });
}));

app.post('/api/admin/products', auth, admin, wrap(async (req, res) => {
  if (!req.body.name || !req.body.brand || !req.body.price)
    return res.status(400).json({ error: 'Ном, бренд ва нарх лозиманд' });
  const r = await db.run(`INSERT INTO products (${productFields.join(',')}) VALUES (${productFields.map(() => '?').join(',')})`, ...productValues(req.body));
  res.json(await db.get('SELECT * FROM products WHERE id=?', r.lastInsertRowid));
}));

app.put('/api/admin/products/:id', auth, admin, wrap(async (req, res) => {
  if (!req.body.name || !req.body.brand || !req.body.price)
    return res.status(400).json({ error: 'Ном, бренд ва нарх лозиманд' });
  const id = Number(req.params.id) || 0;
  const cur = await db.get('SELECT price, old_price FROM products WHERE id=?', id);
  if (!cur) return res.status(404).json({ error: 'Маҳсулот ёфт нашуд' });
  const vals = productValues(req.body);
  // Нарх кам шуд → нархи пешина хат мехӯрад; зиёд шуд → тахфиф нест
  const iP = productFields.indexOf('price'), iO = productFields.indexOf('old_price');
  if (vals[iP] < cur.price) vals[iO] = cur.price;
  else if (vals[iP] > cur.price) vals[iO] = null;
  await db.run(`UPDATE products SET ${productFields.map((f) => f + '=?').join(',')} WHERE id=?`, ...vals, id);
  res.json(await db.get('SELECT * FROM products WHERE id=?', id));
}));

app.delete('/api/admin/products/:id', auth, admin, wrap(async (req, res) => {
  const id = Number(req.params.id) || 0;
  await db.batch([['UPDATE order_items SET product_id=NULL WHERE product_id=?', id], ['DELETE FROM products WHERE id=?', id]]);
  res.json({ ok: true });
}));

app.get('/api/admin/orders', auth, admin, wrap(async (req, res) => {
  res.json(await withItems(await db.all(`SELECT o.*, u.name user_name, u.email user_email FROM orders o
                                         JOIN users u ON u.id=o.user_id ORDER BY o.id DESC`)));
}));

app.put('/api/admin/orders/:id', auth, admin, wrap(async (req, res) => {
  const b = req.body || {};
  const o = await db.get('SELECT * FROM orders WHERE id=?', Number(req.params.id) || 0);
  if (!o) return res.status(404).json({ error: 'Фармоиш ёфт нашуд' });
  // Маълумоти мизоҷ (ном, телефон, суроға, эзоҳ, пардохт)
  const f = {};
  for (const k of ['customer_name', 'phone', 'address', 'note']) if (b[k] !== undefined) f[k] = String(b[k]).trim().slice(0, 500);
  if (b.payment !== undefined) f.payment = b.payment === 'card' ? 'card' : 'cash';
  if (f.phone) f.phone = phoneField(f.phone, o.phone);
  if (f.phone === '' || f.address === '') return res.status(400).json({ error: 'Телефон ва суроға лозиманд' });
  const { status } = b;
  const changeStatus = status !== undefined && status !== o.status;
  if (changeStatus) {
    if (!['new', 'processing', 'shipped', 'done', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Ҳолати нодуруст' });
    if (o.status === 'cancelled') return res.status(400).json({ error: 'Фармоиши бекоршударо тағйир додан мумкин нест' });
  }
  if (Object.keys(f).length)
    await db.run(`UPDATE orders SET ${Object.keys(f).map((k) => k + '=?').join(',')} WHERE id=?`, ...Object.values(f), o.id);
  let cancelled = false;
  if (changeStatus) {
    if (status === 'cancelled') cancelled = await cancelOrder(o.id);
    else await db.run('UPDATE orders SET status=? WHERE id=?', status, o.id);
  }
  res.json({ ok: true });
  if (cancelled) tg.notifyCancel(o.id, 'admin').catch((e) => console.error('Telegram:', e.message));
}));

app.delete('/api/admin/orders/:id', auth, admin, wrap(async (req, res) => {
  const o = await db.get('SELECT * FROM orders WHERE id=?', Number(req.params.id) || 0);
  if (!o) return res.status(404).json({ error: 'Фармоиш ёфт нашуд' });
  if (o.status !== 'cancelled') await cancelOrder(o.id); // маҳсулот ба анбор бармегардад
  await db.batch([['DELETE FROM order_items WHERE order_id=?', o.id], ['DELETE FROM orders WHERE id=?', o.id]]);
  res.json({ ok: true });
}));

app.get('/api/admin/users', auth, admin, wrap(async (req, res) => {
  res.json(await db.all(`SELECT u.id,u.name,u.email,u.phone,u.role,u.created_at,
      (SELECT COUNT(*) FROM orders o WHERE o.user_id=u.id) orders
      FROM users u ORDER BY u.id DESC`));
}));

function userFields(b, isNew, cur) {
  const f = {};
  if (b.name !== undefined) { f.name = String(b.name).trim().slice(0, 100); if (!f.name) throw httpError(400, 'Ном лозим аст'); }
  if (b.email !== undefined) {
    f.email = String(b.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) throw httpError(400, 'Email нодуруст аст');
  }
  if (b.phone !== undefined) f.phone = phoneField(b.phone, cur ? cur.phone : null);
  if (b.role !== undefined) { if (!['user', 'admin'].includes(b.role)) throw httpError(400, 'Нақши нодуруст'); f.role = b.role; }
  if (b.password) {
    if (String(b.password).length < 6) throw httpError(400, 'Парол бояд на камтар аз 6 аломат бошад');
    f.password = bcrypt.hashSync(String(b.password), 10);
  } else if (isNew) throw httpError(400, 'Парол лозим аст');
  return f;
}

app.post('/api/admin/users', auth, admin, wrap(async (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.email) return res.status(400).json({ error: 'Ном, email ва парол лозиманд' });
  const f = userFields({ role: 'user', ...b }, true);
  if (await db.get('SELECT id FROM users WHERE email=?', f.email)) return res.status(409).json({ error: 'Ин email аллакай сабт шудааст' });
  const r = await db.run('INSERT INTO users (name,email,phone,password,role) VALUES (?,?,?,?,?)', f.name, f.email, f.phone || '', f.password, f.role);
  res.json({ id: r.lastInsertRowid });
}));

app.put('/api/admin/users/:id', auth, admin, wrap(async (req, res) => {
  const id = Number(req.params.id) || 0;
  const cur = await db.get('SELECT id, phone FROM users WHERE id=?', id);
  if (!cur) return res.status(404).json({ error: 'Корбар ёфт нашуд' });
  const f = userFields(req.body || {}, false, cur);
  if (id === req.user.id && f.role && f.role !== 'admin') return res.status(400).json({ error: 'Нақши худро иваз карда наметавонед' });
  if (f.email && await db.get('SELECT id FROM users WHERE email=? AND id<>?', f.email, id))
    return res.status(409).json({ error: 'Ин email аллакай сабт шудааст' });
  if (Object.keys(f).length)
    await db.run(`UPDATE users SET ${Object.keys(f).map((k) => k + '=?').join(',')} WHERE id=?`, ...Object.values(f), id);
  res.json({ ok: true });
}));

app.delete('/api/admin/users/:id', auth, admin, wrap(async (req, res) => {
  const id = Number(req.params.id) || 0;
  if (id === req.user.id) return res.status(400).json({ error: 'Худро нест карда наметавонед' });
  await db.batch([
    ['DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE user_id=?)', id],
    ['DELETE FROM orders WHERE user_id=?', id],
    ['DELETE FROM users WHERE id=?', id],
  ]);
  res.json({ ok: true });
}));

app.get('/api/coupons/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  if (!COUPONS[code]) return res.status(404).json({ error: 'Купон нодуруст аст' });
  res.json({ code, percent: COUPONS[code] });
});

// ---------- Паёмҳо (саҳифаи «Тамос») ----------
app.post('/api/messages', wrap(async (req, res) => {
  const { name, email, phone, message } = req.body || {};
  if (!name || !email || !message) return res.status(400).json({ error: 'Ном, email ва паём лозиманд' });
  if (String(message).length > 3000) return res.status(400).json({ error: 'Паём хеле дароз аст' });
  const ph = phoneField(phone);
  const r = await db.run('INSERT INTO messages (name,email,phone,message) VALUES (?,?,?,?)',
    String(name).trim(), String(email).trim(), ph, String(message).trim());
  res.json({ id: r.lastInsertRowid });
}));

app.get('/api/admin/messages', auth, admin, wrap(async (req, res) => {
  res.json(await db.all('SELECT * FROM messages ORDER BY id DESC'));
}));

app.put('/api/admin/messages/:id', auth, admin, wrap(async (req, res) => {
  await db.run('UPDATE messages SET is_read=? WHERE id=?', req.body && req.body.is_read ? 1 : 0, Number(req.params.id) || 0);
  res.json({ ok: true });
}));

app.delete('/api/admin/messages/:id', auth, admin, wrap(async (req, res) => {
  await db.run('DELETE FROM messages WHERE id=?', Number(req.params.id) || 0);
  res.json({ ok: true });
}));

// ---------- AI-ёрдамчӣ (Claude) ----------
app.get('/api/ai/status', wrap(async (req, res) => res.json({ enabled: await ai.enabled() })));

// Ҷавоб бо stream: ҳар сатр як JSON — {"d":"порчаи матн"} … {"done":true} ё {"error":"..."}
app.post('/api/ai/chat', wrap(async (req, res) => {
  if (!(await ai.enabled())) throw httpError(503, 'Ёрдамчӣ ҳоло хомӯш аст');
  const messages = ai.cleanMessages(req.body && req.body.messages);
  if (!messages) throw httpError(400, 'Саволро нависед');
  const busy = ai.limit(req.ip);
  if (busy) throw httpError(429, busy);
  // Агар мизоҷ ворид шуда бошад — AI фармоишҳои ӯро мебинад
  let user = null;
  try { const { id } = jwt.verify(req.cookies.token || '', SECRET); user = await db.get('SELECT id, name FROM users WHERE id=?', id); } catch {}

  res.set({ 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
  res.flushHeaders();
  const send = (o) => { if (!res.writableEnded) res.write(JSON.stringify(o) + '\n'); };
  const stop = new AbortController();
  res.on('close', () => { if (!res.writableEnded) stop.abort(); }); // мизоҷ чатро пӯшид — ҷавобро қатъ мекунем
  try {
    const lang = ['tg', 'ru', 'en', 'uz'].includes(req.body.lang) ? req.body.lang : 'tg';
    const { stop: why } = await ai.reply({ messages, user, lang }, (d) => send({ d }), stop.signal);
    if (why === 'refusal') send({ d: '\n\nБубахшед, ба ин савол ҷавоб дода наметавонам. Дар бораи телефонҳо ва харид бо хурсандӣ кумак мекунам!' });
    send({ done: true });
  } catch (e) {
    if (!stop.signal.aborted) { console.error('[AI]', e.constructor.name, e.message); send({ error: ai.errorText(e) }); }
  }
  res.end();
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Ёфт нашуд' }));

// Хатои multer (масалан, файли калон) → JSON
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Расм аз 5 МБ калон аст' : err.message });
  console.error(err);
  res.status(500).json({ error: 'Хатои сервер' });
});

db.ready
  .then(() => app.listen(PORT, () => {
    console.log(`RealPhone кор мекунад: http://localhost:${PORT}`);
    if (tg.enabled) tg.start(); // агар пайванди Telegram интизори «Start» бошад — гӯш карданро идома медиҳем
    ai.enabled(); // AI-ёрдамчӣ: калидро месанҷад ва дар лог менависад (фаъол / хомӯш)
  }))
  .catch((e) => { console.error('Базаро кушода нашуд:', e); process.exit(1); });
