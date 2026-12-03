// Телефонҳои истифодашуда (Б/У) ба база илова мекунад: 20 iPhone + 20 бренди дигар.
// Истифода: node --env-file-if-exists=.env scripts/seed-used.js
// Такрор иҷро кардан бехатар аст — телефонҳои Б/У, ки аллакай ҳастанд (аз рӯи ном), илова намешаванд.
const db = require('../db');
const { APPLE, OTHERS } = require('./phone-models');

let seed = 20261204;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const r100 = (n) => Math.round(n / 100) * 100;

// Моделҳое, ки одатан Б/У мефурӯшанд
const USED_APPLE = ['iPhone 11', 'iPhone SE (2022)', 'iPhone 12', 'iPhone 12 Pro Max', 'iPhone 13', 'iPhone 13 Pro', 'iPhone 13 Pro Max',
  'iPhone 14', 'iPhone 14 Plus', 'iPhone 14 Pro', 'iPhone 14 Pro Max', 'iPhone 15', 'iPhone 15 Pro', 'iPhone 15 Pro Max', 'iPhone 16'];
const USED_OTHERS = ['Samsung', 'Xiaomi', 'Google', 'Honor', 'OnePlus', 'Huawei'];

const DESC = {
  top: (h) => `Истифодашуда, ҳолати аъло. Саломатии батарея: ${h}%. Ҳамаи функсияҳо санҷида шудаанд.`,
  ok: (h) => `Истифодашуда, ҳолати хуб. Саломатии батарея: ${h}%. Ҳамаи функсияҳо санҷида шудаанд.`,
};

(async () => {
  await db.ready;
  const cats = Object.fromEntries((await db.all('SELECT id, name FROM categories')).map((c) => [c.name, c.id]));
  const have = new Set((await db.all("SELECT name FROM products WHERE condition='used'")).map((p) => p.name));

  const apple = APPLE.filter((m) => USED_APPLE.includes(m[0])).map((m) => ({ brand: 'Apple', m }));
  const others = OTHERS.filter((m) => USED_OTHERS.includes(m[0])).map(([brand, ...m]) => ({ brand, m }));

  const make = (pool, count) => {
    const out = [];
    for (let i = 0; out.length < count && i < count * 4; i++) {
      const { brand, m } = pool[i % pool.length];
      const [model, screen, cpu, ram, camera, battery, price, storages, colors, img] = m;
      const si = Math.floor(rnd() * storages.length);
      const name = `${model} ${storages[si]} · ${pick(colors)}`;
      if (out.some((o) => o.name === name)) continue;
      const health = 78 + Math.floor(rnd() * 22); // 78–99%
      const used = r100(price * (1 + 0.12 * si) * (0.55 + rnd() * 0.15)); // 55–70% аз нархи нав
      out.push({ name, brand, screen, cpu, ram, camera, battery, storage: storages[si], img, health, price: used });
    }
    return out;
  };
  const list = [...make(apple, 20), ...make(others, 20)];

  const rows = [];
  for (const v of list) {
    if (have.has(v.name)) continue;
    const catId = cats[v.price >= 9000 ? 'Флагманҳо' : v.price >= 3500 ? 'Миёна' : 'Арзон'] ?? null;
    rows.push([`INSERT INTO products (name,brand,category_id,price,old_price,stock,image,description,screen,cpu,ram,storage,camera,battery,rating,reviews,condition)
                VALUES (?,?,?,?,NULL,?,?,?,?,?,?,?,?,?,?,?,'used')`,
      v.name, v.brand, catId, v.price, 1 + Math.floor(rnd() * 3), v.img ? `/img/phones/${v.img}.jpg` : '',
      (v.health >= 90 ? DESC.top : DESC.ok)(v.health), v.screen, v.cpu, v.ram, v.storage, v.camera, v.battery,
      Math.round((4.2 + rnd() * 0.7) * 10) / 10, Math.floor(rnd() * 25)]);
  }
  if (rows.length) await db.batch(rows);
  const total = (await db.get("SELECT COUNT(*) c FROM products WHERE condition='used'")).c;
  console.log(`✔ Илова шуд: ${rows.length} телефони Б/У; ҳамагӣ Б/У дар база: ${total}`);
})().catch((e) => { console.error('✖', e.message); process.exit(1); });
