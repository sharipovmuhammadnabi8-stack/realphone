// База маълумот — SQLite / Turso (libSQL)
//  • Дар компютер: файли realphone.db (ҳеҷ чиз танзим кардан лозим нест)
//  • Дар интернет: базаи абрии ройгони Turso — TURSO_DATABASE_URL ва TURSO_AUTH_TOKEN-ро диҳед
const { createClient } = require('@libsql/client');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DATA_DIR = process.env.DATA_DIR || __dirname;
const REMOTE = !!process.env.TURSO_DATABASE_URL;
if (!REMOTE) fs.mkdirSync(DATA_DIR, { recursive: true });

const client = createClient(REMOTE
  ? { url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN }
  : { url: 'file:' + path.join(DATA_DIR, 'realphone.db').replace(/\\/g, '/') });

// Сатрҳои libSQL → объектҳои оддӣ
const plain = (row) => (row ? { ...row } : undefined);
const api = (exec) => ({
  get: async (sql, ...args) => plain((await exec({ sql, args })).rows[0]),
  all: async (sql, ...args) => (await exec({ sql, args })).rows.map(plain),
  run: async (sql, ...args) => {
    const r = await exec({ sql, args });
    return { changes: r.rowsAffected, lastInsertRowid: r.lastInsertRowid === undefined ? undefined : Number(r.lastInsertRowid) };
  },
});

// Интернет метавонад як лаҳза канда шавад. Такрор танҳо дар ҳолатҳои бехатар:
//  • пайваст ҳатто барқарор нашуд (дархост ба база нарасидааст) — ҳар фармон;
//  • хониш (SELECT/PRAGMA) — ҳангоми ҳама гуна хатои шабака.
const errText = (e) => { let s = ''; for (let x = e, i = 0; x && i < 5; x = x.cause, i++) s += ` ${x.code || ''} ${x.message || ''}`; return s; };
async function retrying(fn, sql = '', tries = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      const t = errText(e);
      const notSent = /UND_ERR_CONNECT_TIMEOUT|Connect Timeout|ECONNREFUSED|ENOTFOUND|EAI_AGAIN/i.test(t);
      const read = /^\s*(SELECT|PRAGMA|WITH)\b/i.test(sql) && /fetch failed|ECONNRESET|ETIMEDOUT|UND_ERR|socket/i.test(t);
      if (attempt >= tries || !(notSent || read)) throw e;
      console.warn(`База: хатои шабака, кӯшиши ${attempt + 1}/${tries}...`);
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
}

const db = {
  ...api((s) => retrying(() => client.execute(s), s.sql)),
  REMOTE,
  DATA_DIR,
  retrying,
  exec: (sql) => client.executeMultiple(sql),
  // Якчанд фармони навиштан якҷоя (ё ҳама, ё ҳеҷ кадом)
  batch: (stmts) => retrying(() => client.batch(stmts.map(([sql, ...args]) => ({ sql, args })), 'write')),
  // Транзаксия: tx.get / tx.all / tx.run; хато → ROLLBACK
  async tx(fn) {
    const t = await retrying(() => client.transaction('write'));
    try {
      const out = await fn(api((s) => t.execute(s)));
      await t.commit();
      return out;
    } catch (e) {
      await t.rollback().catch(() => {});
      throw e;
    } finally {
      t.close();
    }
  },
};

async function init() {
  if (!REMOTE) await client.execute('PRAGMA foreign_keys = ON');
  await db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL DEFAULT 'phone',
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  price REAL NOT NULL,
  old_price REAL,
  stock INTEGER NOT NULL DEFAULT 0,
  image TEXT,
  description TEXT,
  screen TEXT, cpu TEXT, ram TEXT, storage TEXT, camera TEXT, battery TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  price REAL NOT NULL,
  qty INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Расмҳои боргузоришуда дар худи база (то дар хостинг гум нашаванд)
CREATE TABLE IF NOT EXISTS images (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  data BLOB NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Чатҳои Telegram, ки огоҳии фармоишҳои навро мегиранд
CREATE TABLE IF NOT EXISTS tg_chats (
  chat_id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Кодҳои якдафъаинаи пайвастшавӣ (t.me/<бот>?start=<код>); вақт — ms
CREATE TABLE IF NOT EXISTS tg_codes (
  code TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  chat_id TEXT,
  name TEXT
);
-- Тасдиқи рақами мизоҷ тавассути Telegram (t.me/<бот>?start=v_<код>); вақт — ms
CREATE TABLE IF NOT EXISTS phone_checks (
  code TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  chat_id TEXT,
  phone TEXT,
  verified_at INTEGER
);
-- Рақамҳое, ки мизоҷ соҳиби онҳо будани худро исбот кардааст
CREATE TABLE IF NOT EXISTS verified_phones (
  user_id INTEGER NOT NULL,
  phone TEXT NOT NULL,
  verified_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, phone)
);
-- Танзимоти мағоза (масалан verify_phone = 1/0)
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);`);

  // Муҳоҷиратҳо: сутунҳои нав барои базаҳои кӯҳна
  const addColumn = async (table, column, definition) => {
    if (!(await db.all(`PRAGMA table_info(${table})`)).some((c) => c.name === column))
      await client.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  };
  await addColumn('products', 'category_id', 'INTEGER REFERENCES categories(id) ON DELETE SET NULL');
  await addColumn('products', 'rating', 'REAL NOT NULL DEFAULT 4.5');
  await addColumn('products', 'reviews', 'INTEGER NOT NULL DEFAULT 0');
  await addColumn('products', 'condition', "TEXT NOT NULL DEFAULT 'new'"); // new | used (Б/У)
  await addColumn('orders', 'customer_name', "TEXT NOT NULL DEFAULT ''");
  await addColumn('orders', 'payment', "TEXT NOT NULL DEFAULT 'cash'");
  await addColumn('orders', 'coupon', "TEXT NOT NULL DEFAULT ''");
  await addColumn('orders', 'discount', 'REAL NOT NULL DEFAULT 0');

  // Категорияҳои аввалин
  if ((await db.get('SELECT COUNT(*) AS c FROM categories')).c === 0) {
    await db.batch([['Флагманҳо', 'star', 1], ['Миёна', 'phone', 2], ['Арзон', 'wallet', 3]]
      .map((c) => ['INSERT INTO categories (name,icon,sort) VALUES (?,?,?)', ...c]));
  }

  // Муҳоҷират: эмоҷиҳои кӯҳна → номи SVG иконкаҳо
  const ICON_KEYS = ['phone', 'star', 'wallet', 'zap', 'tag', 'tablet', 'watch', 'headphones', 'grid', 'package'];
  const EMOJI_MAP = { '⭐': 'star', '📱': 'phone', '💰': 'wallet', '🎧': 'headphones', '⌚': 'watch', '⚡': 'zap' };
  for (const c of await db.all('SELECT id, icon FROM categories')) {
    if (!ICON_KEYS.includes(c.icon)) await db.run('UPDATE categories SET icon=? WHERE id=?', EMOJI_MAP[c.icon] || 'phone', c.id);
  }

  // Админи аввалин (дар хостинг email ва паролро тавассути ADMIN_EMAIL / ADMIN_PASSWORD диҳед)
  const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@realphone.tj').trim().toLowerCase();
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
  if (!(await db.get("SELECT id FROM users WHERE role='admin'"))) {
    await db.run('INSERT INTO users (name,email,phone,password,role) VALUES (?,?,?,?,?)',
      'Админ', ADMIN_EMAIL, '+992000000000', bcrypt.hashSync(ADMIN_PASSWORD, 10), 'admin');
    console.log(`Админ сохта шуд: ${ADMIN_EMAIL}` + (process.env.ADMIN_PASSWORD ? '' : ' / admin123'));
  }

  // Маҳсулоти намунавӣ
  if ((await db.get('SELECT COUNT(*) AS c FROM products')).c === 0) {
    const seed = [
      ['iPhone 16 Pro', 'Apple', 14500, 15900, 8, '', 'Флагмани Apple бо корпуси титанӣ ва камераи пурқувват.', '6.3" OLED 120Hz', 'A18 Pro', '8 GB', '256 GB', '48+48+12 MP', '3582 mAh'],
      ['iPhone 15', 'Apple', 10200, null, 12, '', 'Телефони боэътимод бо Dynamic Island ва USB‑C.', '6.1" OLED', 'A16 Bionic', '6 GB', '128 GB', '48+12 MP', '3349 mAh'],
      ['Galaxy S24 Ultra', 'Samsung', 13900, 14900, 5, '', 'Бо S Pen, экрани калон ва зуми 100x.', '6.8" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '256 GB', '200+50+12+10 MP', '5000 mAh'],
      ['Galaxy A55', 'Samsung', 4300, null, 20, '', 'Миёнаи беҳтарин — экрани зебо ва батареяи қавӣ.', '6.6" AMOLED 120Hz', 'Exynos 1480', '8 GB', '128 GB', '50+12+5 MP', '5000 mAh'],
      ['Redmi Note 13 Pro', 'Xiaomi', 3400, 3800, 25, '', 'Нарх ва сифат дар як телефон.', '6.67" AMOLED 120Hz', 'Snapdragon 7s Gen 2', '8 GB', '256 GB', '200+8+2 MP', '5100 mAh'],
      ['Xiaomi 14', 'Xiaomi', 8900, null, 6, '', 'Камераи Leica дар корпуси хурд.', '6.36" AMOLED', 'Snapdragon 8 Gen 3', '12 GB', '256 GB', '50+50+50 MP', '4610 mAh'],
      ['Pixel 9', 'Google', 8500, null, 4, '', 'Android-и тоза ва аксҳои беҳтарин бо AI.', '6.3" OLED 120Hz', 'Tensor G4', '12 GB', '128 GB', '50+48 MP', '4700 mAh'],
      ['Honor 200', 'Honor', 4900, 5400, 10, '', 'Камераи портретӣ ва заряди тез.', '6.7" OLED 120Hz', 'Snapdragon 7 Gen 3', '12 GB', '256 GB', '50+50+12 MP', '5200 mAh'],
    ];
    await db.batch(seed.map((p) => [`INSERT INTO products
      (name,brand,price,old_price,stock,image,description,screen,cpu,ram,storage,camera,battery)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`, ...p]));
  }

  // Расмҳо, категорияҳо ва рейтинги телефонҳои намунавӣ (танҳо агар холӣ бошанд)
  const SEED_EXTRA = {
    'iPhone 16 Pro': ['/img/phones/iphone-16-pro.jpg', 'Флагманҳо', 4.9, 128],
    'iPhone 15': ['/img/phones/iphone-15.jpg', 'Миёна', 4.7, 96],
    'Galaxy S24 Ultra': ['/img/phones/galaxy-s24-ultra.jpg', 'Флагманҳо', 4.8, 88],
    'Galaxy A55': ['/img/phones/galaxy-a55.jpg', 'Миёна', 4.5, 64],
    'Redmi Note 13 Pro': ['/img/phones/redmi-note-13-pro.jpg', 'Арзон', 4.6, 152],
    'Xiaomi 14': ['/img/phones/xiaomi-14.jpg', 'Флагманҳо', 4.7, 41],
    'Pixel 9': ['/img/phones/pixel-9.jpg', 'Флагманҳо', 4.6, 37],
    'Honor 200': ['', 'Миёна', 4.4, 29],
  };
  const fix = [];
  for (const [name, [img, cat, rating, reviews]] of Object.entries(SEED_EXTRA)) {
    if (img) fix.push(["UPDATE products SET image=? WHERE name=? AND (image IS NULL OR image='')", img, name]);
    fix.push([`UPDATE products SET category_id=(SELECT id FROM categories WHERE name=?) WHERE name=? AND category_id IS NULL`, cat, name]);
    fix.push(['UPDATE products SET rating=?, reviews=? WHERE name=? AND reviews=0', rating, reviews, name]);
  }
  await db.batch(fix);

  console.log(REMOTE ? 'База: Turso (абрӣ)' : 'База: ' + path.join(DATA_DIR, 'realphone.db'));
}

// Интернет метавонад як лаҳза канда шавад — оғози база то 5 бор такрор мешавад (init такроршаванда аст)
async function initWithRetry() {
  for (let attempt = 1; ; attempt++) {
    try {
      return await init();
    } catch (e) {
      const network = /fetch failed|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|UND_ERR/i.test(String(e && (e.message + ' ' + ((e.cause && e.cause.code) || ''))));
      if (!REMOTE || !network || attempt >= 5) throw e;
      console.warn(`База дастрас нест (кӯшиши ${attempt}/5) — пас аз ${attempt * 3} сония аз нав...`);
      await new Promise((r) => setTimeout(r, attempt * 3000));
    }
  }
}

db.ready = initWithRetry();
module.exports = db;
