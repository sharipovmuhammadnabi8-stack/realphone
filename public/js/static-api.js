// =========================================================
// Версияи демо барои GitHub Pages: ҳамон API-и сервер, аммо
// маълумот дар localStorage-и браузер нигоҳ дошта мешавад.
// Ҳар меҳмон нусхаи худро дорад — тағйироти ӯ ба дигарон намерасад.
// =========================================================
const StaticAPI = (() => {
  const KEY = 'rp_demo_db_v2';
  const COUPONS = { REALPHONE10: 10, WELCOME5: 5 };
  const SESSION = 'rp_demo_session';
  const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

  const SEED_CATEGORIES = [
    { id: 1, name: 'Флагманҳо', icon: 'star', sort: 1 },
    { id: 2, name: 'Миёна', icon: 'phone', sort: 2 },
    { id: 3, name: 'Арзон', icon: 'wallet', sort: 3 },
  ];
  const RATING = { 1: [4.9, 128], 2: [4.7, 96], 3: [4.8, 88], 4: [4.5, 64], 5: [4.6, 152], 6: [4.7, 41], 7: [4.6, 37], 8: [4.4, 29] };
  const P = (id, name, brand, category_id, price, old_price, stock, image, description, screen, cpu, ram, storage, camera, battery) =>
    ({ id, name, brand, category_id, price, old_price, stock, image, description, screen, cpu, ram, storage, camera, battery,
       rating: RATING[id][0], reviews: RATING[id][1], created_at: now() });
  const SEED_PRODUCTS = [
    P(1, 'iPhone 16 Pro', 'Apple', 1, 14500, 15900, 8, 'img/phones/iphone-16-pro.jpg', 'Флагмани Apple бо корпуси титанӣ ва камераи пурқувват.', '6.3" OLED 120Hz', 'A18 Pro', '8 GB', '256 GB', '48+48+12 MP', '3582 mAh'),
    P(2, 'iPhone 15', 'Apple', 2, 10200, null, 12, 'img/phones/iphone-15.jpg', 'Телефони боэътимод бо Dynamic Island ва USB‑C.', '6.1" OLED', 'A16 Bionic', '6 GB', '128 GB', '48+12 MP', '3349 mAh'),
    P(3, 'Galaxy S24 Ultra', 'Samsung', 1, 13900, 14900, 5, 'img/phones/galaxy-s24-ultra.jpg', 'Бо S Pen, экрани калон ва зуми 100x.', '6.8" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '256 GB', '200+50+12+10 MP', '5000 mAh'),
    P(4, 'Galaxy A55', 'Samsung', 2, 4300, null, 20, 'img/phones/galaxy-a55.jpg', 'Миёнаи беҳтарин — экрани зебо ва батареяи қавӣ.', '6.6" AMOLED 120Hz', 'Exynos 1480', '8 GB', '128 GB', '50+12+5 MP', '5000 mAh'),
    P(5, 'Redmi Note 13 Pro', 'Xiaomi', 3, 3400, 3800, 25, 'img/phones/redmi-note-13-pro.jpg', 'Нарх ва сифат дар як телефон.', '6.67" AMOLED 120Hz', 'Snapdragon 7s Gen 2', '8 GB', '256 GB', '200+8+2 MP', '5100 mAh'),
    P(6, 'Xiaomi 14', 'Xiaomi', 1, 8900, null, 6, 'img/phones/xiaomi-14.jpg', 'Камераи Leica дар корпуси хурд.', '6.36" AMOLED', 'Snapdragon 8 Gen 3', '12 GB', '256 GB', '50+50+50 MP', '4610 mAh'),
    P(7, 'Pixel 9', 'Google', 1, 8500, null, 4, 'img/phones/pixel-9.jpg', 'Android-и тоза ва аксҳои беҳтарин бо AI.', '6.3" OLED 120Hz', 'Tensor G4', '12 GB', '128 GB', '50+48 MP', '4700 mAh'),
    P(8, 'Honor 200', 'Honor', 2, 4900, 5400, 10, '', 'Камераи портретӣ ва заряди тез.', '6.7" OLED 120Hz', 'Snapdragon 7 Gen 3', '12 GB', '256 GB', '50+50+12 MP', '5200 mAh'),
  ];

  // ---------- Нигоҳдорӣ ----------
  let mem = null; // агар localStorage дастрас набошад
  function load() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (!d) d = mem;
    if (!d) {
      d = {
        seq: { users: 1, products: 8, categories: 3, orders: 0, items: 0 },
        users: [{ id: 1, name: 'Админ', email: 'admin@realphone.tj', phone: '+992000000000', password: 'admin123', role: 'admin', created_at: now() }],
        categories: SEED_CATEGORIES, products: SEED_PRODUCTS, orders: [], messages: [],
      };
      save(d);
    }
    if (!d.messages) d.messages = [];
    if (!d.seq.messages) d.seq.messages = 0;
    return d;
  }
  function save(d) { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} }
  const getSession = () => { try { return Number(localStorage.getItem(SESSION)) || null; } catch { return mem && mem._sid; } };
  const setSession = (id) => { try { id ? localStorage.setItem(SESSION, id) : localStorage.removeItem(SESSION); } catch { if (mem) mem._sid = id; } };

  // ---------- Ёрирасонҳо ----------
  class HttpError extends Error {}
  const fail = (msg) => { throw new HttpError(msg); };
  const publicUser = (u) => u && { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, created_at: u.created_at };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const num = (v) => (v === '' || v == null ? null : Number(v));
  // Рақам: холӣ → ''; ҳамон рақами пешина → бетағйир; дигар → бояд дуруст бошад (checkPhone дар common.js)
  const phoneOk = (v) => { const c = checkPhone(v); return c.error ? fail(c.error) : c.phone; };
  const phoneField = (v, current) => {
    const s = String(v ?? '').trim();
    const bare = (x) => String(x ?? '').replace(/[^\d+]/g, '');
    if (!s || bare(s) === '+992' || bare(s) === '+7') return '';     // танҳо рамзи кишвар — холӣ
    if (current != null && bare(s) === bare(current)) return current; // ҳамон рақами пешина
    return phoneOk(s);
  };

  function withCat(d, p) {
    const c = d.categories.find((c) => c.id === p.category_id);
    return { ...p, category_name: c ? c.name : null, category_icon: c ? c.icon : null };
  }
  function me(d) {
    const u = d.users.find((u) => u.id === getSession());
    if (!u) fail('Лутфан ворид шавед');
    return u;
  }
  function admin(d) { const u = me(d); if (u.role !== 'admin') fail('Дастрасӣ манъ аст'); return u; }

  function returnStock(d, o) {
    for (const it of o.items) {
      const p = d.products.find((p) => p.id === it.product_id);
      if (p) p.stock += it.qty;
    }
    o.status = 'cancelled';
  }

  const BRAND_ORDER = ['Apple', 'Samsung', 'Xiaomi', 'Google', 'Honor', 'Huawei', 'OnePlus', 'Oppo', 'Vivo', 'Realme', 'Motorola', 'Nothing', 'Tecno', 'Infinix'];
  const brandRank = (b) => { const i = BRAND_ORDER.indexOf(b); return i < 0 ? 99 : i; };

  function productFrom(body, base = {}) {
    if (!body.name || !body.brand || !body.price) fail('Ном, бренд ва нарх лозиманд');
    return {
      ...base,
      name: body.name, brand: body.brand, category_id: num(body.category_id),
      price: Number(body.price), old_price: num(body.old_price), stock: parseInt(body.stock, 10) || 0,
      image: body.image || '', description: body.description || '',
      screen: body.screen || '', cpu: body.cpu || '', ram: body.ram || '',
      storage: body.storage || '', camera: body.camera || '', battery: body.battery || '',
      rating: Math.min(5, Math.max(0, Number(body.rating) || 4.5)), reviews: Math.max(0, parseInt(body.reviews, 10) || 0),
      condition: body.condition === 'used' ? 'used' : 'new',
    };
  }

  const fileToDataURL = (file) => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file);
  });

  // ---------- Маршрутҳо ----------
  async function route(method, path, query, body) {
    const d = load();
    let m;

    // Auth
    if (method === 'GET' && path === '/api/auth/me') return { user: publicUser(me(d)) };
    if (method === 'POST' && path === '/api/auth/logout') { setSession(null); return { ok: true }; }
    if (method === 'POST' && path === '/api/auth/login') {
      const u = d.users.find((u) => u.email === String(body.email || '').trim().toLowerCase());
      if (!u || u.password !== body.password) fail('Email ё парол нодуруст аст');
      setSession(u.id); return { user: publicUser(u) };
    }
    if (method === 'POST' && path === '/api/auth/register') {
      const { name, email, phone, password } = body;
      if (!name || !email || !password) fail('Ном, email ва парол лозиманд');
      if (password.length < 6) fail('Парол бояд на камтар аз 6 аломат бошад');
      const mail = email.trim().toLowerCase();
      if (d.users.some((u) => u.email === mail)) fail('Ин email аллакай сабт шудааст');
      const ph = phoneField(phone);
      const u = { id: ++d.seq.users, name: name.trim(), email: mail, phone: ph, password, role: 'user', created_at: now() };
      d.users.push(u); save(d); setSession(u.id);
      return { user: publicUser(u) };
    }

    // Каталог
    if (method === 'GET' && path === '/api/products') {
      const q = (query.get('q') || '').toLowerCase();
      const brand = query.get('brand') || '';
      const cat = query.get('category') || '';
      const cond = query.get('condition') || '';
      let list = d.products.filter((p) =>
        (!q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)) &&
        (!brand || p.brand === brand) && (!cat || p.category_id === Number(cat)) &&
        (!cond || (p.condition || 'new') === cond));
      const sorts = { cheap: (a, b) => a.price - b.price, expensive: (a, b) => b.price - a.price,
        name: (a, b) => a.name.localeCompare(b.name), new: (a, b) => b.id - a.id, popular: (a, b) => b.reviews - a.reviews,
        brand: (a, b) => brandRank(a.brand) - brandRank(b.brand) || a.brand.localeCompare(b.brand) || b.price - a.price || b.id - a.id };
      list.sort(sorts[query.get('sort')] || sorts.new);
      return list.map((p) => withCat(d, p));
    }
    if (method === 'GET' && path === '/api/brands') return [...new Set(d.products.map((p) => p.brand))].sort();
    if (method === 'GET' && path === '/api/catalog') {
      const isNew = (p) => (p.condition || 'new') === 'new';
      return {
        new: d.products.filter(isNew).length, used: d.products.filter((p) => !isNew(p)).length,
        categories: [...d.categories].sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name))
          .map((c) => ({ id: c.id, name: c.name, icon: c.icon, count: d.products.filter((p) => p.category_id === c.id && isNew(p)).length })),
      };
    }
    if (method === 'GET' && path === '/api/categories') {
      return [...d.categories].sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name))
        .map((c) => ({ ...c, count: d.products.filter((p) => p.category_id === c.id).length }));
    }
    if (method === 'GET' && (m = path.match(/^\/api\/products\/(\d+)$/))) {
      const p = d.products.find((p) => p.id === Number(m[1]));
      if (!p) fail('Маҳсулот ёфт нашуд');
      return withCat(d, p);
    }

    // Панели корбар
    if (method === 'PUT' && path === '/api/me') {
      const u = me(d);
      if (body.newPassword) {
        if (u.password !== body.password) fail('Пароли ҷорӣ нодуруст аст');
        if (body.newPassword.length < 6) fail('Пароли нав кӯтоҳ аст');
        u.password = body.newPassword;
      }
      if (body.name) u.name = body.name;
      if (body.phone != null) u.phone = phoneField(body.phone, u.phone);
      save(d); return { user: publicUser(u) };
    }
    if (method === 'POST' && path === '/api/orders') {
      const u = me(d);
      if (!Array.isArray(body.items) || !body.items.length) fail('Сабад холӣ аст');
      if (!body.address || !body.phone) fail('Суроға ва телефон лозиманд');
      const ph = phoneOk(body.phone);
      if (body.payment && !['cash', 'card'].includes(body.payment)) fail('Тарзи пардохти нодуруст');
      const code = String(body.coupon || '').trim().toUpperCase();
      if (code && !COUPONS[code]) fail('Купон нодуруст аст');
      let total = 0; const items = [];
      for (const it of body.items) {
        const qty = Math.max(1, parseInt(it.qty, 10) || 1);
        const p = d.products.find((p) => p.id === Number(it.id));
        if (!p) fail('Маҳсулот ёфт нашуд');
        if (p.stock < qty) fail(`«${p.name}» дар анбор кам аст (${p.stock} адад)`);
        total += p.price * qty;
        items.push({ p, qty });
      }
      const disc = code ? Math.round(total * COUPONS[code]) / 100 : 0;
      total -= disc;
      const o = { id: ++d.seq.orders, user_id: u.id, total, status: 'new', address: body.address, phone: ph,
        note: body.note || '', customer_name: body.customer_name || u.name, payment: body.payment || 'cash', coupon: code, discount: disc,
        created_at: now(), items: [] };
      for (const { p, qty } of items) {
        o.items.push({ id: ++d.seq.items, order_id: o.id, product_id: p.id, name: p.name, price: p.price, qty });
        p.stock -= qty;
      }
      d.orders.push(o); save(d);
      return { id: o.id, total, discount: disc };
    }
    if (method === 'GET' && path === '/api/orders/mine') {
      const u = me(d);
      return d.orders.filter((o) => o.user_id === u.id).sort((a, b) => b.id - a.id);
    }
    if (method === 'POST' && (m = path.match(/^\/api\/orders\/(\d+)\/cancel$/))) {
      const u = me(d);
      const o = d.orders.find((o) => o.id === Number(m[1]) && o.user_id === u.id);
      if (!o) fail('Фармоиш ёфт нашуд');
      if (o.status !== 'new') fail('Танҳо фармоиши навро бекор кардан мумкин');
      returnStock(d, o); save(d); return { ok: true };
    }

    // Купон ва паём
    if (method === 'GET' && (m = path.match(/^\/api\/coupons\/(.+)$/))) {
      const code = decodeURIComponent(m[1]).trim().toUpperCase();
      if (!COUPONS[code]) fail('Купон нодуруст аст');
      return { code, percent: COUPONS[code] };
    }
    if (method === 'GET' && path === '/api/phone/status') return { required: false, verified: [] };
    if (path.startsWith('/api/phone/verify')) fail('Дар версияи демо Telegram дастрас нест');
    if (method === 'POST' && path === '/api/messages') {
      if (!body.name || !body.email || !body.message) fail('Ном, email ва паём лозиманд');
      const msg = { id: ++d.seq.messages, name: String(body.name).trim(), email: String(body.email).trim(), phone: phoneField(body.phone),
        message: String(body.message).trim().slice(0, 3000), is_read: 0, created_at: now() };
      d.messages.push(msg); save(d); return { id: msg.id };
    }

    // Панели админ
    if (path.startsWith('/api/admin/')) {
      const a = admin(d);
      const userOf = (o) => d.users.find((u) => u.id === o.user_id) || { name: '—', email: '' };

      if (method === 'GET' && path === '/api/admin/stats') {
        return {
          users: d.users.length, products: d.products.length, orders: d.orders.length,
          newOrders: d.orders.filter((o) => o.status === 'new').length,
          unreadMessages: d.messages.filter((x) => !x.is_read).length,
          revenue: d.orders.filter((o) => o.status === 'done').reduce((s, o) => s + o.total, 0),
          lowStock: d.products.filter((p) => p.stock < 5).sort((x, y) => x.stock - y.stock).map(({ id, name, stock }) => ({ id, name, stock })),
          recent: [...d.orders].sort((x, y) => y.id - x.id).slice(0, 5).map((o) => ({ ...o, user_name: userOf(o).name })),
        };
      }
      if (method === 'GET' && path === '/api/admin/pulse') {
        const last = [...d.orders].sort((x, y) => y.id - x.id)[0];
        return {
          lastOrder: last ? { id: last.id, total: last.total, customer_name: last.customer_name || userOf(last).name } : null,
          newOrders: d.orders.filter((o) => o.status === 'new').length,
          unreadMessages: d.messages.filter((x) => !x.is_read).length,
        };
      }
      // Огоҳиҳои Telegram танҳо дар сервери асосӣ кор мекунанд
      if (method === 'GET' && path === '/api/admin/telegram') return { enabled: false, demo: true, bot: null, chats: [] };
      if (path.startsWith('/api/admin/telegram')) fail('Дар версияи демо Telegram дастрас нест');
      if (method === 'POST' && path === '/api/admin/upload') {
        const file = body instanceof FormData ? body.get('image') : null;
        if (!file || !/^image\//.test(file.type)) fail('Файли расм лозим аст (png, jpg, webp)');
        if (file.size > 1.5 * 1024 * 1024) fail('Дар версияи демо расм бояд то 1.5 MB бошад');
        return { url: await fileToDataURL(file) };
      }
      if (method === 'POST' && path === '/api/admin/products') {
        const p = productFrom(body, { id: ++d.seq.products, created_at: now() });
        d.products.push(p); save(d); return withCat(d, p);
      }
      if ((m = path.match(/^\/api\/admin\/products\/(\d+)$/))) {
        const i = d.products.findIndex((p) => p.id === Number(m[1]));
        if (i < 0) fail('Маҳсулот ёфт нашуд');
        if (method === 'PUT') {
          const cur = d.products[i], p = productFrom(body, cur);
          // Нарх кам шуд → нархи пешина хат мехӯрад; зиёд шуд → тахфиф нест
          if (p.price < cur.price) p.old_price = cur.price; else if (p.price > cur.price) p.old_price = null;
          d.products[i] = p; save(d); return withCat(d, p);
        }
        if (method === 'DELETE') { d.products.splice(i, 1); save(d); return { ok: true }; }
      }
      if (method === 'POST' && path === '/api/admin/categories') {
        const name = (body.name || '').trim();
        if (!name) fail('Номи категория лозим аст');
        if (d.categories.some((c) => c.name === name)) fail('Чунин категория аллакай ҳаст');
        const c = { id: ++d.seq.categories, name, icon: body.icon || 'phone', sort: parseInt(body.sort, 10) || 0 };
        d.categories.push(c); save(d); return c;
      }
      if ((m = path.match(/^\/api\/admin\/categories\/(\d+)$/))) {
        const id = Number(m[1]);
        const c = d.categories.find((c) => c.id === id);
        if (!c) fail('Категория ёфт нашуд');
        if (method === 'PUT') {
          const name = (body.name || '').trim();
          if (!name) fail('Номи категория лозим аст');
          if (d.categories.some((x) => x.name === name && x.id !== id)) fail('Чунин категория аллакай ҳаст');
          Object.assign(c, { name, icon: body.icon || 'phone', sort: parseInt(body.sort, 10) || 0 });
          save(d); return { ok: true };
        }
        if (method === 'DELETE') {
          d.categories = d.categories.filter((x) => x.id !== id);
          d.products.forEach((p) => { if (p.category_id === id) p.category_id = null; });
          save(d); return { ok: true };
        }
      }
      if (method === 'GET' && path === '/api/admin/orders') {
        return [...d.orders].sort((x, y) => y.id - x.id).map((o) => ({ ...o, user_name: userOf(o).name, user_email: userOf(o).email }));
      }
      if ((m = path.match(/^\/api\/admin\/orders\/(\d+)$/))) {
        const o = d.orders.find((o) => o.id === Number(m[1]));
        if (!o) fail('Фармоиш ёфт нашуд');
        if (method === 'DELETE') {
          if (o.status !== 'cancelled') returnStock(d, o);
          d.orders = d.orders.filter((x) => x !== o); save(d); return { ok: true };
        }
        if (method === 'PUT') {
          if (body.phone !== undefined && !String(body.phone).trim()) fail('Телефон ва суроға лозиманд');
          if (body.phone !== undefined) body.phone = phoneField(body.phone, o.phone);
          for (const k of ['customer_name', 'phone', 'address', 'note']) if (body[k] !== undefined) o[k] = String(body[k]).trim().slice(0, 500);
          if (body.payment !== undefined) o.payment = body.payment === 'card' ? 'card' : 'cash';
          if (body.status !== undefined && body.status !== o.status) {
            if (!['new', 'processing', 'shipped', 'done', 'cancelled'].includes(body.status)) fail('Ҳолати нодуруст');
            if (o.status === 'cancelled') fail('Фармоиши бекоршударо тағйир додан мумкин нест');
            if (body.status === 'cancelled') returnStock(d, o); else o.status = body.status;
          }
          save(d); return { ok: true };
        }
      }
      if (method === 'GET' && path === '/api/admin/messages') return [...d.messages].sort((x, y) => y.id - x.id);
      if ((m = path.match(/^\/api\/admin\/messages\/(\d+)$/))) {
        const msg = d.messages.find((x) => x.id === Number(m[1]));
        if (!msg) fail('Паём ёфт нашуд');
        if (method === 'PUT') { msg.is_read = body.is_read ? 1 : 0; save(d); return { ok: true }; }
        if (method === 'DELETE') { d.messages = d.messages.filter((x) => x !== msg); save(d); return { ok: true }; }
      }
      if (method === 'GET' && path === '/api/admin/users') {
        return [...d.users].sort((x, y) => y.id - x.id).map((u) => ({ ...publicUser(u), orders: d.orders.filter((o) => o.user_id === u.id).length }));
      }
      const userFields = (u) => {
        if (body.name !== undefined) { if (!String(body.name).trim()) fail('Ном лозим аст'); u.name = String(body.name).trim(); }
        if (body.email !== undefined) {
          const mail = String(body.email).trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) fail('Email нодуруст аст');
          if (d.users.some((x) => x.email === mail && x.id !== u.id)) fail('Ин email аллакай сабт шудааст');
          u.email = mail;
        }
        if (body.phone !== undefined) u.phone = phoneField(body.phone, u.phone ?? null);
        if (body.role !== undefined) { if (!['user', 'admin'].includes(body.role)) fail('Нақши нодуруст'); u.role = body.role; }
        if (body.password) { if (String(body.password).length < 6) fail('Парол бояд на камтар аз 6 аломат бошад'); u.password = String(body.password); }
      };
      if (method === 'POST' && path === '/api/admin/users') {
        if (!body.name || !body.email || !body.password) fail('Ном, email ва парол лозиманд');
        const u = { id: d.seq.users + 1, phone: '', role: 'user', created_at: now() };
        userFields(u); d.seq.users++; d.users.push(u); save(d); return { id: u.id };
      }
      if ((m = path.match(/^\/api\/admin\/users\/(\d+)$/))) {
        const id = Number(m[1]);
        const u = d.users.find((u) => u.id === id);
        if (!u) fail('Корбар ёфт нашуд');
        if (method === 'PUT') {
          if (id === a.id && body.role && body.role !== 'admin') fail('Нақши худро иваз карда наметавонед');
          userFields(u); save(d); return { ok: true };
        }
        if (method === 'DELETE' && id === a.id) fail('Худро нест карда наметавонед');
        if (method === 'DELETE') {
          d.users = d.users.filter((x) => x.id !== id);
          d.orders = d.orders.filter((o) => o.user_id !== id);
          save(d); return { ok: true };
        }
      }
    }
    fail('Ёфт нашуд');
  }

  async function handle(url, opts = {}) {
    const u = new URL(url, location.origin);
    const method = (opts.method || 'GET').toUpperCase();
    const body = opts.body instanceof FormData ? opts.body : (opts.body || {});
    // ҷавоб ҳамеша нусха аст, то саҳифа маълумотро тасодуфан тағйир надиҳад
    return clone(await route(method, u.pathname, u.searchParams, body));
  }

  // Эълони хурд дар боло: ин версияи демо аст
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    // Огоҳии равшан: фармоиш аз ин ҷо ба панели админи мағоза намерасад
    bar.style.cssText = 'background:#fff4e5;color:#8a4b00;border-bottom:1px solid #f5d9b0;font:600 13px/1.4 Inter,Segoe UI,sans-serif;text-align:center;padding:8px 16px';
    bar.textContent = 'Версияи демо — фармоишҳо ба мағоза намераванд, танҳо дар ҳамин браузер нигоҳ дошта мешаванд';
    document.body.prepend(bar);
  });

  return { handle };
})();
