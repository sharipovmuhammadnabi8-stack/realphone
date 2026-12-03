// 300 телефони нав ба база илова мекунад: 100 iPhone + 200 бренди дигар.
// Истифода: node --env-file-if-exists=.env scripts/seed-300.js
// Такрор иҷро кардан бехатар аст — телефонҳое, ки аллакай ҳастанд (аз рӯи ном), илова намешаванд.
const db = require('../db');

const { APPLE, OTHERS } = require('./phone-models');

// Тасодуфии такроршаванда (ҳар бор ҳамон натиҷа)
let seed = 20261203;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const r100 = (n) => Math.round(n / 100) * 100;

// Ҳар модел → ҳамаи вариантҳо (хотира × ранг), баъд «давр ба давр» интихоб мекунем, то ҳама моделҳо бошанд
function variants(models, count) {
  const lists = models.map((m) => {
    const out = [];
    m.storages.forEach((st, si) => m.colors.forEach((color) => out.push({ ...m, storage: st, color, step: si })));
    return out;
  });
  const res = [];
  for (let round = 0; res.length < count; round++) {
    let added = false;
    for (const l of lists) if (l[round] && res.length < count) { res.push(l[round]); added = true; }
    if (!added) break;
  }
  return res;
}

const toModel = (brand, [model, screen, cpu, ram, camera, battery, price, storages, colors, img]) =>
  ({ brand, model, screen, cpu, ram, camera, battery, price, storages, colors, img });

const DESC = {
  flag: (v) => `Флагмани ${v.brand}: протсессори ${v.cpu}, камераи ${v.camera} ва экрани ${v.screen}.`,
  mid: (v) => `Тавозуни беҳтарини нарх ва сифат — экрани ${v.screen} ва батареяи ${v.battery}.`,
  low: (v) => `Телефони боэътимод ва арзон барои ҳар рӯз — батареяи ${v.battery} ва ${v.storage} хотира.`,
};

(async () => {
  await db.ready;
  const cats = Object.fromEntries((await db.all('SELECT id, name FROM categories')).map((c) => [c.name, c.id]));
  const have = new Set((await db.all('SELECT name FROM products')).map((p) => p.name));

  const list = [
    ...variants(APPLE.map((m) => toModel('Apple', m)), 100),
    ...variants(OTHERS.map(([brand, ...rest]) => toModel(brand, rest)), 200),
  ];

  const rows = [];
  for (const v of list) {
    const name = `${v.model} ${v.storage} · ${v.color}`;
    if (have.has(name)) continue;
    const price = r100(v.price * (1 + 0.12 * v.step));
    const tier = price >= 9000 ? 'flag' : price >= 3500 ? 'mid' : 'low';
    const catId = cats[{ flag: 'Флагманҳо', mid: 'Миёна', low: 'Арзон' }[tier]] ?? null;
    const old = rnd() < 0.3 ? r100(price * (1.05 + rnd() * 0.15)) : null;
    const rating = Math.round((4 + rnd() * 0.9) * 10) / 10;
    const reviews = Math.floor(rnd() * 240);
    const stock = rnd() < 0.08 ? 0 : 1 + Math.floor(rnd() * 30);
    rows.push([`INSERT INTO products (name,brand,category_id,price,old_price,stock,image,description,screen,cpu,ram,storage,camera,battery,rating,reviews)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      name, v.brand, catId, price, old, stock, v.img ? `/img/phones/${v.img}.jpg` : '', DESC[tier](v),
      v.screen, v.cpu, v.ram, v.storage, v.camera, v.battery, rating, reviews]);
  }

  for (let i = 0; i < rows.length; i += 50) {
    await db.batch(rows.slice(i, i + 50));
    console.log(`… ${Math.min(i + 50, rows.length)} / ${rows.length}`);
  }
  const apple = list.filter((v) => v.brand === 'Apple').length;
  console.log(`✔ Илова шуд: ${rows.length} (iPhone: ${apple}, дигар: ${list.length - apple}); ҳамагӣ дар база: ${(await db.get('SELECT COUNT(*) c FROM products')).c}`);
})().catch((e) => { console.error('✖', e.message); process.exit(1); });
