const express = require('express');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const PROD = process.env.NODE_ENV === 'production';
const SECRET = process.env.JWT_SECRET || 'realphone-change-this-secret';
if (PROD && !process.env.JWT_SECRET) console.warn('ОГОҲӢ: JWT_SECRET муқаррар нашудааст!');

// Купонҳо: код → фоизи тахфиф
const COUPONS = { REALPHONE10: 10, WELCOME5: 5 };

// Расмҳои боргузоришуда дар DATA_DIR/uploads (дар компютер — public/uploads)
const UPLOAD_DIR = process.env.DATA_DIR ? path.join(db.DATA_DIR, 'uploads') : path.join(__dirname, 'public', 'uploads');
require('fs').mkdirSync(UPLOAD_DIR, { recursive: true });

app.set('trust proxy', 1);
app.use(express.json());
app.use(cookieParser());
app.get('/healthz', (req, res) => res.send('ok'));
// Swagger — ҳуҷҷатҳои API (public/api-docs.html + public/openapi.json)
app.get(['/api/docs', '/swagger'], (req, res) => res.redirect('/api-docs.html'));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Боргузории расм ----------
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) =>
      cb(null, crypto.randomBytes(8).toString('hex') + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype)),
});

// ---------- Ёрирасонҳо ----------
const publicUser = (u) => u && { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, created_at: u.created_at };

function setToken(res, user) {
  const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 7 * 24 * 3600 * 1000 });
}

function auth(req, res, next) {
  try {
    const { id } = jwt.verify(req.cookies.token || '', SECRET);
    const user = db.prepare('SELECT * FROM users WHERE id=?').get(id);
    if (!user) throw new Error();
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Лутфан ворид шавед' });
  }
}

function admin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Дастрасӣ манъ аст' });
  next();
}

const wrap = (fn) => (req, res) => {
  try { fn(req, res); } catch (e) { if (e.status) return res.status(e.status).json({ error: e.message }); console.error(e); res.status(500).json({ error: 'Хатои сервер' }); }
};

// ---------- Auth ----------
app.post('/api/auth/register', wrap((req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'Ном, email ва парол лозиманд' });
  if (password.length < 6) return res.status(400).json({ error: 'Парол бояд на камтар аз 6 аломат бошад' });
  const mail = String(email).trim().toLowerCase();
  if (db.prepare('SELECT id FROM users WHERE email=?').get(mail))
    return res.status(409).json({ error: 'Ин email аллакай сабт шудааст' });
  const r = db.prepare('INSERT INTO users (name,email,phone,password) VALUES (?,?,?,?)')
    .run(name.trim(), mail, phone || '', bcrypt.hashSync(password, 10));
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(r.lastInsertRowid);
  setToken(res, user);
  res.json({ user: publicUser(user) });
}));

app.post('/api/auth/login', wrap((req, res) => {
  const { email, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email=?').get(String(email || '').trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password || '', user.password))
    return res.status(401).json({ error: 'Email ё парол нодуруст аст' });
  setToken(res, user);
  res.json({ user: publicUser(user) });
}));

app.post('/api/auth/logout', (req, res) => { res.clearCookie('token', { httpOnly: true, sameSite: 'lax', secure: PROD }); res.json({ ok: true }); });

app.get('/api/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

// ---------- Маҳсулот (оммавӣ) ----------
app.get('/api/products', wrap((req, res) => {
  const { q = '', brand = '', category = '', sort = 'new' } = req.query;
  const order = { new: 'p.id DESC', popular: 'p.reviews DESC', cheap: 'p.price ASC', expensive: 'p.price DESC', name: 'p.name ASC' }[sort] || 'p.id DESC';
  const where = [];
  const params = [];
  if (q) { where.push('(p.name LIKE ? OR p.brand LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
  if (brand) { where.push('p.brand = ?'); params.push(brand); }
  if (category) { where.push('p.category_id = ?'); params.push(Number(category)); }
  const sql = `SELECT p.*, c.name category_name, c.icon category_icon FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${order}`;
  res.json(db.prepare(sql).all(...params));
}));

app.get('/api/brands', wrap((req, res) => {
  res.json(db.prepare('SELECT DISTINCT brand FROM products ORDER BY brand').all().map((r) => r.brand));
}));

app.get('/api/categories', wrap((req, res) => {
  res.json(db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id=c.id) count
                       FROM categories c ORDER BY c.sort, c.name`).all());
}));

app.get('/api/products/:id', wrap((req, res) => {
  const p = db.prepare(`SELECT p.*, c.name category_name, c.icon category_icon FROM products p
                        LEFT JOIN categories c ON c.id = p.category_id WHERE p.id=?`).get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Маҳсулот ёфт нашуд' });
  res.json(p);
}));

// ---------- Панели корбар ----------
app.put('/api/me', auth, wrap((req, res) => {
  const { name, phone, password, newPassword } = req.body || {};
  if (newPassword) {
    if (!bcrypt.compareSync(password || '', req.user.password))
      return res.status(400).json({ error: 'Пароли ҷорӣ нодуруст аст' });
    if (newPassword.length < 6) return res.status(400).json({ error: 'Пароли нав кӯтоҳ аст' });
    db.prepare('UPDATE users SET password=? WHERE id=?').run(bcrypt.hashSync(newPassword, 10), req.user.id);
  }
  db.prepare('UPDATE users SET name=?, phone=? WHERE id=?')
    .run(name || req.user.name, phone ?? req.user.phone, req.user.id);
  res.json({ user: publicUser(db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id)) });
}));

app.post('/api/orders', auth, wrap((req, res) => {
  const { items, address, phone, note, customer_name, payment, coupon } = req.body || {};
  if (payment && !['cash', 'card'].includes(payment)) return res.status(400).json({ error: 'Тарзи пардохти нодуруст' });
  const couponCode = String(coupon || '').trim().toUpperCase();
  if (couponCode && !COUPONS[couponCode]) return res.status(400).json({ error: 'Купон нодуруст аст' });
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'Сабад холӣ аст' });
  if (!address || !phone) return res.status(400).json({ error: 'Суроға ва телефон лозиманд' });

  db.exec('BEGIN');
  try {
    let total = 0;
    const rows = [];
    for (const it of items) {
      const qty = Math.max(1, parseInt(it.qty, 10) || 1);
      const p = db.prepare('SELECT * FROM products WHERE id=?').get(Number(it && it.id) || 0);
      if (!p) throw { user: 'Маҳсулот ёфт нашуд' };
      if (p.stock < qty) throw { user: `«${p.name}» дар анбор кам аст (${p.stock} адад)` };
      total += p.price * qty;
      rows.push({ p, qty });
    }
    const discount = couponCode ? Math.round(total * COUPONS[couponCode]) / 100 : 0;
    total -= discount;
    const o = db.prepare(`INSERT INTO orders (user_id,total,address,phone,note,customer_name,payment,coupon,discount)
                          VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(req.user.id, total, address, phone, note || '', customer_name || req.user.name, payment || 'cash', couponCode, discount);
    for (const { p, qty } of rows) {
      db.prepare('INSERT INTO order_items (order_id,product_id,name,price,qty) VALUES (?,?,?,?,?)')
        .run(o.lastInsertRowid, p.id, p.name, p.price, qty);
      db.prepare('UPDATE products SET stock = stock - ? WHERE id=?').run(qty, p.id);
    }
    db.exec('COMMIT');
    res.json({ id: Number(o.lastInsertRowid), total, discount });
  } catch (e) {
    db.exec('ROLLBACK');
    if (e && e.user) return res.status(400).json({ error: e.user });
    throw e;
  }
}));

function withItems(orders) {
  const st = db.prepare('SELECT * FROM order_items WHERE order_id=?');
  return orders.map((o) => ({ ...o, items: st.all(o.id) }));
}

app.get('/api/orders/mine', auth, wrap((req, res) => {
  res.json(withItems(db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC').all(req.user.id)));
}));

app.post('/api/orders/:id/cancel', auth, wrap((req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id=? AND user_id=?').get(req.params.id, req.user.id);
  if (!o) return res.status(404).json({ error: 'Фармоиш ёфт нашуд' });
  if (o.status !== 'new') return res.status(400).json({ error: 'Танҳо фармоиши навро бекор кардан мумкин' });
  cancelOrder(o.id);
  res.json({ ok: true });
}));

function cancelOrder(id) {
  db.exec('BEGIN');
  for (const it of db.prepare('SELECT * FROM order_items WHERE order_id=?').all(id))
    if (it.product_id) db.prepare('UPDATE products SET stock = stock + ? WHERE id=?').run(it.qty, it.product_id);
  db.prepare("UPDATE orders SET status='cancelled' WHERE id=?").run(id);
  db.exec('COMMIT');
}

// ---------- Панели админ ----------
app.get('/api/admin/stats', auth, admin, wrap((req, res) => {
  const one = (sql) => db.prepare(sql).get();
  res.json({
    users: one('SELECT COUNT(*) c FROM users').c,
    products: one('SELECT COUNT(*) c FROM products').c,
    orders: one('SELECT COUNT(*) c FROM orders').c,
    newOrders: one("SELECT COUNT(*) c FROM orders WHERE status='new'").c,
    unreadMessages: one('SELECT COUNT(*) c FROM messages WHERE is_read=0').c,
    revenue: one("SELECT COALESCE(SUM(total),0) s FROM orders WHERE status='done'").s,
    lowStock: db.prepare('SELECT id,name,stock FROM products WHERE stock < 5 ORDER BY stock').all(),
    recent: withItems(db.prepare(`SELECT o.*, u.name user_name FROM orders o JOIN users u ON u.id=o.user_id
                                   ORDER BY o.id DESC LIMIT 5`).all()),
  });
}));

// ---------- Категорияҳо (админ) ----------
app.post('/api/admin/categories', auth, admin, wrap((req, res) => {
  const { name, icon, sort } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'Номи категория лозим аст' });
  if (db.prepare('SELECT id FROM categories WHERE name=?').get(name.trim()))
    return res.status(409).json({ error: 'Чунин категория аллакай ҳаст' });
  const r = db.prepare('INSERT INTO categories (name,icon,sort) VALUES (?,?,?)')
    .run(name.trim(), icon || 'phone', parseInt(sort, 10) || 0);
  res.json(db.prepare('SELECT * FROM categories WHERE id=?').get(r.lastInsertRowid));
}));

app.put('/api/admin/categories/:id', auth, admin, wrap((req, res) => {
  const { name, icon, sort } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'Номи категория лозим аст' });
  if (db.prepare('SELECT id FROM categories WHERE name=? AND id<>?').get(name.trim(), req.params.id))
    return res.status(409).json({ error: 'Чунин категория аллакай ҳаст' });
  db.prepare('UPDATE categories SET name=?, icon=?, sort=? WHERE id=?')
    .run(name.trim(), icon || 'phone', parseInt(sort, 10) || 0, req.params.id);
  res.json({ ok: true });
}));

app.delete('/api/admin/categories/:id', auth, admin, wrap((req, res) => {
  db.prepare('DELETE FROM categories WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}));

const productFields = ['name', 'brand', 'category_id', 'price', 'old_price', 'stock', 'image', 'description',
  'screen', 'cpu', 'ram', 'storage', 'camera', 'battery', 'rating', 'reviews'];

function productValues(body) {
  return productFields.map((f) => {
    const v = body[f];
    if (f === 'category_id') return v === '' || v == null ? null : Number(v);
    if (['price', 'old_price'].includes(f)) return v === '' || v == null ? null : Number(v);
    if (f === 'stock' || f === 'reviews') return Math.max(0, parseInt(v, 10) || 0);
    if (f === 'rating') return Math.min(5, Math.max(0, Number(v) || 4.5));
    return v ?? '';
  });
}

app.post('/api/admin/upload', auth, admin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Файли расм лозим аст (png, jpg, webp)' });
  res.json({ url: '/uploads/' + req.file.filename });
});

app.post('/api/admin/products', auth, admin, wrap((req, res) => {
  if (!req.body.name || !req.body.brand || !req.body.price)
    return res.status(400).json({ error: 'Ном, бренд ва нарх лозиманд' });
  const r = db.prepare(`INSERT INTO products (${productFields.join(',')}) VALUES (${productFields.map(() => '?').join(',')})`)
    .run(...productValues(req.body));
  res.json(db.prepare('SELECT * FROM products WHERE id=?').get(r.lastInsertRowid));
}));

app.put('/api/admin/products/:id', auth, admin, wrap((req, res) => {
  if (!req.body.name || !req.body.brand || !req.body.price)
    return res.status(400).json({ error: 'Ном, бренд ва нарх лозиманд' });
  db.prepare(`UPDATE products SET ${productFields.map((f) => f + '=?').join(',')} WHERE id=?`)
    .run(...productValues(req.body), req.params.id);
  res.json(db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id));
}));

app.delete('/api/admin/products/:id', auth, admin, wrap((req, res) => {
  db.prepare('DELETE FROM products WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}));

app.get('/api/admin/orders', auth, admin, wrap((req, res) => {
  res.json(withItems(db.prepare(`SELECT o.*, u.name user_name, u.email user_email FROM orders o
                                 JOIN users u ON u.id=o.user_id ORDER BY o.id DESC`).all()));
}));

app.put('/api/admin/orders/:id', auth, admin, wrap((req, res) => {
  const b = req.body || {};
  const o = db.prepare('SELECT * FROM orders WHERE id=?').get(req.params.id);
  if (!o) return res.status(404).json({ error: 'Фармоиш ёфт нашуд' });
  // Маълумоти мизоҷ (ном, телефон, суроға, эзоҳ, пардохт)
  const f = {};
  for (const k of ['customer_name', 'phone', 'address', 'note']) if (b[k] !== undefined) f[k] = String(b[k]).trim().slice(0, 500);
  if (b.payment !== undefined) f.payment = b.payment === 'card' ? 'card' : 'cash';
  if (f.phone === '' || f.address === '') return res.status(400).json({ error: 'Телефон ва суроға лозиманд' });
  if (Object.keys(f).length)
    db.prepare(`UPDATE orders SET ${Object.keys(f).map((k) => k + '=?').join(',')} WHERE id=?`).run(...Object.values(f), o.id);
  const { status } = b;
  if (status !== undefined && status !== o.status) {
    if (!['new', 'processing', 'shipped', 'done', 'cancelled'].includes(status))
      return res.status(400).json({ error: 'Ҳолати нодуруст' });
    if (o.status === 'cancelled') return res.status(400).json({ error: 'Фармоиши бекоршударо тағйир додан мумкин нест' });
    if (status === 'cancelled') cancelOrder(o.id);
    else db.prepare('UPDATE orders SET status=? WHERE id=?').run(status, o.id);
  }
  res.json({ ok: true });
}));

app.delete('/api/admin/orders/:id', auth, admin, wrap((req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id=?').get(req.params.id);
  if (!o) return res.status(404).json({ error: 'Фармоиш ёфт нашуд' });
  if (o.status !== 'cancelled') cancelOrder(o.id); // маҳсулот ба анбор бармегардад
  db.prepare('DELETE FROM orders WHERE id=?').run(o.id);
  res.json({ ok: true });
}));

app.get('/api/admin/users', auth, admin, wrap((req, res) => {
  res.json(db.prepare(`SELECT u.id,u.name,u.email,u.phone,u.role,u.created_at,
      (SELECT COUNT(*) FROM orders o WHERE o.user_id=u.id) orders
      FROM users u ORDER BY u.id DESC`).all());
}));

function userFields(b, isNew) {
  const f = {};
  if (b.name !== undefined) { f.name = String(b.name).trim().slice(0, 100); if (!f.name) throw httpError(400, 'Ном лозим аст'); }
  if (b.email !== undefined) {
    f.email = String(b.email).trim().toLowerCase();
    if (!/^[^s@]+@[^s@]+.[^s@]+$/.test(f.email)) throw httpError(400, 'Email нодуруст аст');
  }
  if (b.phone !== undefined) f.phone = String(b.phone).trim().slice(0, 30);
  if (b.role !== undefined) { if (!['user', 'admin'].includes(b.role)) throw httpError(400, 'Нақши нодуруст'); f.role = b.role; }
  if (b.password) {
    if (String(b.password).length < 6) throw httpError(400, 'Парол бояд на камтар аз 6 аломат бошад');
    f.password = bcrypt.hashSync(String(b.password), 10);
  } else if (isNew) throw httpError(400, 'Парол лозим аст');
  return f;
}
const httpError = (status, message) => Object.assign(new Error(message), { status });

app.post('/api/admin/users', auth, admin, wrap((req, res) => {
  const b = req.body || {};
  if (!b.name || !b.email) return res.status(400).json({ error: 'Ном, email ва парол лозиманд' });
  const f = userFields({ role: 'user', ...b }, true);
  if (db.prepare('SELECT id FROM users WHERE email=?').get(f.email)) return res.status(409).json({ error: 'Ин email аллакай сабт шудааст' });
  const r = db.prepare('INSERT INTO users (name,email,phone,password,role) VALUES (?,?,?,?,?)')
    .run(f.name, f.email, f.phone || '', f.password, f.role);
  res.json({ id: Number(r.lastInsertRowid) });
}));

app.put('/api/admin/users/:id', auth, admin, wrap((req, res) => {
  const id = Number(req.params.id);
  if (!db.prepare('SELECT id FROM users WHERE id=?').get(id)) return res.status(404).json({ error: 'Корбар ёфт нашуд' });
  const f = userFields(req.body || {}, false);
  if (id === req.user.id && f.role && f.role !== 'admin') return res.status(400).json({ error: 'Нақши худро иваз карда наметавонед' });
  if (f.email && db.prepare('SELECT id FROM users WHERE email=? AND id<>?').get(f.email, id))
    return res.status(409).json({ error: 'Ин email аллакай сабт шудааст' });
  if (Object.keys(f).length)
    db.prepare(`UPDATE users SET ${Object.keys(f).map((k) => k + '=?').join(',')} WHERE id=?`).run(...Object.values(f), id);
  res.json({ ok: true });
}));

app.delete('/api/admin/users/:id', auth, admin, wrap((req, res) => {
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ error: 'Худро нест карда наметавонед' });
  db.prepare('DELETE FROM users WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}));

app.get('/api/coupons/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  if (!COUPONS[code]) return res.status(404).json({ error: 'Купон нодуруст аст' });
  res.json({ code, percent: COUPONS[code] });
});

// ---------- Паёмҳо (саҳифаи «Тамос») ----------
app.post('/api/messages', wrap((req, res) => {
  const { name, email, phone, message } = req.body || {};
  if (!name || !email || !message) return res.status(400).json({ error: 'Ном, email ва паём лозиманд' });
  if (String(message).length > 3000) return res.status(400).json({ error: 'Паём хеле дароз аст' });
  const r = db.prepare('INSERT INTO messages (name,email,phone,message) VALUES (?,?,?,?)')
    .run(String(name).trim(), String(email).trim(), phone || '', String(message).trim());
  res.json({ id: Number(r.lastInsertRowid) });
}));

app.get('/api/admin/messages', auth, admin, wrap((req, res) => {
  res.json(db.prepare('SELECT * FROM messages ORDER BY id DESC').all());
}));

app.put('/api/admin/messages/:id', auth, admin, wrap((req, res) => {
  db.prepare('UPDATE messages SET is_read=? WHERE id=?').run(req.body && req.body.is_read ? 1 : 0, req.params.id);
  res.json({ ok: true });
}));

app.delete('/api/admin/messages/:id', auth, admin, wrap((req, res) => {
  db.prepare('DELETE FROM messages WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Ёфт нашуд' }));

app.listen(PORT, () => console.log(`RealPhone кор мекунад: http://localhost:${PORT}`));
