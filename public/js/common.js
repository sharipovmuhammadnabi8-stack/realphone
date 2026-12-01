// ---------- SVG иконкаҳо ----------
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2.5 3h2.7l2.4 12.2a1 1 0 0 0 1 .8h9.3a1 1 0 0 0 1-.8L20.5 7H6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  truck: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  tablet: '<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="m9 6 1-3.5h4L15 6M9 18l1 3.5h4l1-3.5"/>',
  headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.2"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  package: '<path d="m3 7 9-4 9 4v10l-9 4-9-4z"/><path d="m3 7 9 4 9-4M12 11v10"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15v2M12 10v7M17 6v11"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  call: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  message: '<path d="M4 4h16v12H8l-4 4z"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
};
// Иконкаҳое, ки барои категорияҳо интихоб кардан мумкин
const CATEGORY_ICONS = ['phone', 'star', 'wallet', 'zap', 'tag', 'tablet', 'watch', 'headphones', 'grid', 'package'];

function icon(name, size = 20, cls = '') {
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.phone}</svg>`;
}

// Дар GitHub Pages сервер нест — API дар худи браузер кор мекунад (js/static-api.js)
const STATIC = location.hostname.endsWith('github.io');
if (STATIC) document.write('<script src="js/static-api.js"><\/script>');

// ---------- Ёрирасонҳои умумӣ ----------
async function api(url, opts = {}) {
  const o = { headers: {}, ...opts };
  if (o.body && !(o.body instanceof FormData)) {
    o.headers['Content-Type'] = 'application/json';
    o.body = JSON.stringify(o.body);
  }
  if (STATIC) return StaticAPI.handle(url, opts);
  const res = await fetch(url, o);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Хатогӣ рух дод');
  return data;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const money = (n) => Number(n || 0).toLocaleString('ru-RU') + ' смн';

const date = (s) => new Date(s.replace(' ', 'T') + 'Z').toLocaleString('ru-RU',
  { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const STATUS = { new: 'Нав', processing: 'Дар коркард', shipped: 'Фиристода шуд', done: 'Супорида шуд', cancelled: 'Бекор шуд' };
const statusBadge = (s) => `<span class="status ${s}">${STATUS[s] || s}</span>`;

const emptyState = (ico, title, text = '', action = '') =>
  `<div class="empty"><div class="empty-ico">${icon(ico, 28)}</div><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}${action}</div>`;

// Расми пешфарз барои телефон (SVG), агар расм набошад
function phoneImg(p) {
  if (p.image) return p.image.replace(/^\/(?=img\/|uploads\/)/, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <rect x="100" y="35" width="100" height="230" rx="20" fill="#f1f3f8" stroke="#cdd2de" stroke-width="3"/>
    <rect x="132" y="47" width="36" height="8" rx="4" fill="#cdd2de"/>
    <text x="150" y="158" text-anchor="middle" fill="#8a91a8" font-family="Inter,Segoe UI,Arial" font-size="15" font-weight="600">${esc(p.brand)}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function toast(msg, err = false) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.innerHTML = icon(err ? 'alert' : 'check', 18) + `<span>${esc(msg)}</span>`;
  t.classList.toggle('err', err);
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2800);
}

// ---------- Сабад (localStorage) ----------
const Cart = {
  get() { try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; } },
  save(c) { try { localStorage.setItem('cart', JSON.stringify(c)); } catch {} updateCartBadge(); },
  add(p, qty = 1) {
    const c = Cart.get();
    const it = c.find((i) => i.id === p.id);
    if (it) it.qty = Math.min(it.qty + qty, p.stock);
    else c.push({ id: p.id, name: p.name, brand: p.brand, price: p.price, image: p.image, stock: p.stock, qty: Math.min(qty, p.stock) });
    Cart.save(c);
  },
  setQty(id, qty) { const c = Cart.get(); const it = c.find((i) => i.id === id); if (it) it.qty = Math.max(1, Math.min(qty, it.stock)); Cart.save(c); },
  remove(id) { Cart.save(Cart.get().filter((i) => i.id !== id)); },
  clear() { Cart.save([]); },
  count() { return Cart.get().reduce((s, i) => s + i.qty, 0); },
  total() { return Cart.get().reduce((s, i) => s + i.qty * i.price, 0); },
};
function updateCartBadge() {
  const b = document.getElementById('cartBadge');
  if (b) { const n = Cart.count(); b.textContent = n; b.style.display = n ? '' : 'none'; }
}

// ---------- Корбари ҷорӣ ----------
let ME = null;
async function loadMe() {
  try { ME = (await api('/api/auth/me')).user; } catch { ME = null; }
  return ME;
}
async function logout() {
  await api('/api/auth/logout', { method: 'POST' });
  location.href = 'index.html';
}

const LOGO = `<a href="index.html" class="logo"><span class="logo-mark">${icon('phone', 18)}</span><span>Real<b>Phone</b></span></a>`;

// ---------- Header / Footer ----------
async function renderLayout() {
  await loadMe();
  const here = location.pathname.split('/').pop() || 'index.html';
  const link = (href, label, ico) =>
    `<a href="${href}" class="${here === href ? 'active' : ''}">${icon(ico, 18)}<span class="lbl">${label}</span></a>`;
  const h = document.getElementById('header');
  if (h) h.outerHTML = `
    <header class="header"><div class="container">
      ${LOGO}
      <nav class="nav">
        ${link('index.html', 'Каталог', 'grid')}
        <a href="cart.html" class="nav-cart ${here === 'cart.html' ? 'active' : ''}">${icon('cart', 18)}<span class="lbl">Сабад</span><span class="cart-badge" id="cartBadge"></span></a>
        ${ME ? link('account.html', esc(ME.name.split(' ')[0]), 'user') : `<a href="login.html" class="btn btn-sm">${icon('login', 16)}Ворид шудан</a>`}
      </nav>
    </div></header>`;
  const f = document.getElementById('footer');
  if (f) f.outerHTML = `
    <footer class="footer"><div class="container">
      <div class="footer-grid">
        <div>${LOGO}<p class="muted">Смартфонҳои аслӣ бо кафолати расмӣ ва расонидани зуд дар тамоми шаҳр.</p></div>
        <div><h4>Мағоза</h4><a href="index.html">Каталог</a><a href="cart.html">Сабад</a><a href="account.html">Кабинети ман</a></div>
        <div><h4>Тамос</h4>
          <span>${icon('call', 16)} +992 00 000 0000</span>
          <span>${icon('mail', 16)} info@realphone.tj</span>
          <span>${icon('pin', 16)} Душанбе, Тоҷикистон</span>
        </div>
        <div><h4>Соатҳои корӣ</h4><span>${icon('clock', 16)} Ду–Шб: 09:00 – 20:00</span><span>${icon('clock', 16)} Якшанбе: 10:00 – 18:00</span></div>
      </div>
      <div class="footer-bottom">© ${new Date().getFullYear()} RealPhone. Ҳамаи ҳуқуқҳо ҳифз шудаанд.</div>
    </div></footer>`;
  updateCartBadge();
  return ME;
}
