// База маълумот — SQLite (дар худи Node.js сохта шудааст)
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const bcrypt = require('bcryptjs');

const fs = require('fs');

// DATA_DIR — ҷое, ки база ва расмҳои боргузоришуда нигоҳ дошта мешаванд (дар хостинг — диски доимӣ)
const DATA_DIR = process.env.DATA_DIR || __dirname;
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'realphone.db'));
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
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
`);

// Муҳоҷиратҳо: сутунҳои нав барои базаҳои кӯҳна
function addColumn(table, column, definition) {
  if (!db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}
addColumn('products', 'category_id', 'INTEGER REFERENCES categories(id) ON DELETE SET NULL');
addColumn('products', 'rating', 'REAL NOT NULL DEFAULT 4.5');
addColumn('products', 'reviews', 'INTEGER NOT NULL DEFAULT 0');
addColumn('orders', 'customer_name', "TEXT NOT NULL DEFAULT ''");
addColumn('orders', 'payment', "TEXT NOT NULL DEFAULT 'cash'");
addColumn('orders', 'coupon', "TEXT NOT NULL DEFAULT ''");
addColumn('orders', 'discount', 'REAL NOT NULL DEFAULT 0');

// Паёмҳо аз саҳифаи «Тамос»
db.exec(`CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
)`);

// Категорияҳои аввалин
if (db.prepare('SELECT COUNT(*) AS c FROM categories').get().c === 0) {
  const ins = db.prepare('INSERT INTO categories (name,icon,sort) VALUES (?,?,?)');
  [['Флагманҳо', 'star', 1], ['Миёна', 'phone', 2], ['Арзон', 'wallet', 3]].forEach((c) => ins.run(...c));
}

// Муҳоҷират: эмоҷиҳои кӯҳна → номи SVG иконкаҳо
const ICON_KEYS = ['phone', 'star', 'wallet', 'zap', 'tag', 'tablet', 'watch', 'headphones', 'grid', 'package'];
const EMOJI_MAP = { '⭐': 'star', '📱': 'phone', '💰': 'wallet', '🎧': 'headphones', '⌚': 'watch', '⚡': 'zap' };
for (const c of db.prepare('SELECT id, icon FROM categories').all()) {
  if (!ICON_KEYS.includes(c.icon)) db.prepare('UPDATE categories SET icon=? WHERE id=?').run(EMOJI_MAP[c.icon] || 'phone', c.id);
}

// Админи аввалин (дар хостинг email ва паролро тавассути ADMIN_EMAIL / ADMIN_PASSWORD диҳед)
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@realphone.tj').trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
if (!db.prepare("SELECT id FROM users WHERE role='admin'").get()) {
  db.prepare('INSERT INTO users (name,email,phone,password,role) VALUES (?,?,?,?,?)')
    .run('Админ', ADMIN_EMAIL, '+992000000000', bcrypt.hashSync(ADMIN_PASSWORD, 10), 'admin');
  console.log(`Админ сохта шуд: ${ADMIN_EMAIL}` + (process.env.ADMIN_PASSWORD ? '' : ' / admin123'));
}

// Маҳсулоти намунавӣ
if (db.prepare('SELECT COUNT(*) AS c FROM products').get().c === 0) {
  const ins = db.prepare(`INSERT INTO products
    (name,brand,price,old_price,stock,image,description,screen,cpu,ram,storage,camera,battery)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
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
  for (const p of seed) ins.run(...p);
}

// Расмҳои аслӣ ва категорияҳо барои телефонҳои намунавӣ (танҳо агар холӣ бошанд)
const SEED_EXTRA = {
  'iPhone 16 Pro': ['/img/phones/iphone-16-pro.jpg', 'Флагманҳо'],
  'iPhone 15': ['/img/phones/iphone-15.jpg', 'Миёна'],
  'Galaxy S24 Ultra': ['/img/phones/galaxy-s24-ultra.jpg', 'Флагманҳо'],
  'Galaxy A55': ['/img/phones/galaxy-a55.jpg', 'Миёна'],
  'Redmi Note 13 Pro': ['/img/phones/redmi-note-13-pro.jpg', 'Арзон'],
  'Xiaomi 14': ['/img/phones/xiaomi-14.jpg', 'Флагманҳо'],
  'Pixel 9': ['/img/phones/pixel-9.jpg', 'Флагманҳо'],
  'Honor 200': ['', 'Миёна'],
};
for (const [name, [img, cat]] of Object.entries(SEED_EXTRA)) {
  if (img) db.prepare("UPDATE products SET image=? WHERE name=? AND (image IS NULL OR image='')").run(img, name);
  db.prepare(`UPDATE products SET category_id=(SELECT id FROM categories WHERE name=?)
              WHERE name=? AND category_id IS NULL`).run(cat, name);
}

// Рейтинги намунавӣ (танҳо агар ҳанӯз шарҳ набошад)
const SEED_RATING = { 'iPhone 16 Pro': [4.9, 128], 'iPhone 15': [4.7, 96], 'Galaxy S24 Ultra': [4.8, 88],
  'Galaxy A55': [4.5, 64], 'Redmi Note 13 Pro': [4.6, 152], 'Xiaomi 14': [4.7, 41], 'Pixel 9': [4.6, 37], 'Honor 200': [4.4, 29] };
for (const [name, [rating, reviews]] of Object.entries(SEED_RATING)) {
  db.prepare('UPDATE products SET rating=?, reviews=? WHERE name=? AND reviews=0').run(rating, reviews, name);
}

db.DATA_DIR = DATA_DIR;
module.exports = db;
