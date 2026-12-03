// Огоҳиҳо дар Telegram: ҳар фармоиши нав ба чатҳои пайвастшуда фиристода мешавад.
// Токени бот танҳо дар .env (TELEGRAM_BOT_TOKEN) нигоҳ дошта мешавад — ҳеҷ гоҳ дар код ё GitHub.
//
// Пайвастшавӣ: админ дар панел пайванди t.me/<бот>?start=<код>-ро мекушояд ва «Start»-ро пахш мекунад.
// Сервер ин паёмро бо getUpdates мегирад (танҳо вақте ки панел интизор аст) ва чатро дар база нигоҳ медорад.
const crypto = require('crypto');
const db = require('./db');

const TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
// Пайванд ба панели админ дар паём — танҳо аз танзимот, на аз сарлавҳаи Host-и дархост (то фишинг набошад)
const BASE_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
const CODE_TTL = 15 * 60 * 1000;

const codes = new Map();  // код → мӯҳлат (ms)
const linked = new Map(); // код → { chat_id, name, at } — барои ҷавоб ба панел
let bot = null;           // { username, name } аз getMe
let offset = 0;           // update_id-и навбатӣ барои getUpdates
let polling = null;       // дар як вақт танҳо як getUpdates

const hide = (s) => (TOKEN ? String(s).split(TOKEN).join('***') : String(s));
const escHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cut = (s, n) => { s = String(s ?? '').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const money = (n) => Number(n || 0).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' смн';
const log = (e) => console.error('Telegram:', hide(e && e.message));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function once(method, body) {
  let res, data;
  try {
    res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    data = await res.json();
  } catch (e) {
    throw Object.assign(new Error('Telegram дастрас нест (' + hide((e.cause && e.cause.code) || e.message) + ')'), { network: true });
  }
  if (!data.ok) {
    throw Object.assign(new Error(hide(data.description || 'Telegram: ' + res.status)),
      { code: data.error_code, retryAfter: data.parameters && data.parameters.retry_after });
  }
  return data.result;
}

// Интернет метавонад як лаҳза канда шавад — хатоҳои муваққатӣ (шабака, 429, 5xx) такрор мешаванд
async function call(method, body = {}, tries = 1) {
  if (!TOKEN) throw new Error('Токени бот (TELEGRAM_BOT_TOKEN) муқаррар нашудааст');
  for (let attempt = 1; ; attempt++) {
    try {
      return await once(method, body);
    } catch (e) {
      const transient = e.network || e.code === 429 || e.code >= 500;
      if (!transient || attempt >= tries) throw e;
      await sleep(e.retryAfter ? Math.min(e.retryAfter, 30) * 1000 : [2000, 5000, 10000][attempt - 1] || 10000);
    }
  }
}

async function getBot() {
  if (!bot) {
    const me = await call('getMe', {}, 2);
    bot = { username: me.username, name: me.first_name };
  }
  return bot;
}

const send = (chat_id, text, tries = 3) => call('sendMessage', { chat_id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }, tries);
const chatName = (c) => cut(c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || (c.username ? '@' + c.username : String(c.id)), 80);

async function status() {
  const chats = await db.all('SELECT chat_id, name, created_at FROM tg_chats ORDER BY created_at, chat_id');
  if (!TOKEN) return { enabled: false, bot: null, chats };
  try {
    return { enabled: true, bot: await getBot(), chats };
  } catch (e) {
    return { enabled: true, bot: null, chats, error: e.message };
  }
}

// Пайванди нав барои пайваст кардани чат (як бор истифода мешавад, 15 дақиқа эътибор дорад)
async function newLink() {
  const { username } = await getBot();
  prune();
  const code = crypto.randomBytes(12).toString('base64url'); // 16 аломат: A–Z a–z 0–9 _ -
  codes.set(code, Date.now() + CODE_TTL);
  watch(); // сервер худаш мепурсад — саҳифаи админ метавонад пӯшида бошад
  return { code, url: `https://t.me/${username}?start=${code}`, app: `tg://resolve?domain=${username}&start=${code}`, expires_in: CODE_TTL / 1000 };
}

function prune() {
  const now = Date.now();
  for (const [c, exp] of codes) if (exp < now) codes.delete(c);
  for (const [c, v] of linked) if (v.at + CODE_TTL < now) linked.delete(c);
}

// То вақте ки пайванди кушода ҳаст, ҳар 3 сония паёмҳои навро аз бот мегирем
let watcher = null;
function watch() {
  if (watcher) return;
  watcher = setInterval(() => {
    prune();
    if (!codes.size) { clearInterval(watcher); watcher = null; return; }
    poll().catch(() => {}); // интернет канда шуд — дафъаи дигар
  }, 3000);
  if (watcher.unref) watcher.unref();
}

// Коди навтарини ҳанӯз истифоданашуда, ки ПЕШ аз ин паём сохта шудааст.
// Telegram паёмҳоро то 24 соат нигоҳ медорад — «/start»-и кӯҳнаи шахси бегона набояд пайваст шавад.
const codeFor = (sentAtMs) => ([...codes]
  .filter(([, exp]) => exp > Date.now() && exp - CODE_TTL <= sentAtMs + 5000)
  .sort((a, b) => b[1] - a[1])[0] || [])[0];

// Паёмҳои навро аз Telegram мегирад ва «/start»-ро коркард мекунад
function poll() {
  if (polling) return polling;
  polling = (async () => {
    const updates = await call('getUpdates', { offset, timeout: 0, allowed_updates: ['message'] });
    for (const u of updates) {
      offset = Math.max(offset, u.update_id + 1);
      const m = u.message;
      if (!m || typeof m.text !== 'string' || !m.text.startsWith('/start')) continue;
      const chatId = String(m.chat.id);
      const given = (m.text.match(/^\/start(?:@\w+)?\s+([\w-]{8,64})\s*$/) || [])[1];
      let code = given && codes.get(given) > Date.now() ? given : null;
      // Баъзе барномаҳои Telegram кодро намефиристанд (масалан, агар чат аллакай кушода бошад):
      // дар 15 дақиқаи пас аз пахши тугма дар панел «/start»-и оддӣ дар чати шахсӣ ҳам қабул мешавад
      if (!code && !given && m.chat.type === 'private') code = codeFor((m.date || 0) * 1000) || null;
      if (!code) {
        const known = await db.get('SELECT 1 AS x FROM tg_chats WHERE chat_id = ?', chatId);
        send(chatId, known ? '✅ Ин чат аллакай пайваст аст — фармоишҳои нав ба ин ҷо меоянд.'
          : 'Салом! Ин боти огоҳиҳои мағозаи <b>RealPhone</b> аст.\nБарои пайваст шудан, дар панели админ бахши «Telegram» → «Пайваст кардани Telegram»-ро пахш кунед.').catch(log);
        continue;
      }
      codes.delete(code);
      const chat = { chat_id: chatId, name: chatName(m.chat) };
      await db.run('INSERT INTO tg_chats (chat_id, name) VALUES (?, ?) ON CONFLICT(chat_id) DO UPDATE SET name = excluded.name', chat.chat_id, chat.name);
      linked.set(code, { ...chat, at: Date.now() });
      console.log(`Telegram: чат пайваст шуд — ${chat.name}`);
      send(chatId, '✅ <b>RealPhone пайваст шуд!</b>\nАкнун ҳар фармоиши нав фавран ба ин чат меояд.').catch(log);
    }
  })().finally(() => { polling = null; });
  return polling;
}

// Панел ҳар чанд сония мепурсад: оё ин код пайваст шуд?
async function checkLink(code) {
  if (!linked.has(code) && codes.has(code)) await poll();
  const hit = linked.get(code);
  if (hit) return { linked: true, chat: { chat_id: hit.chat_id, name: hit.name } };
  const exp = codes.get(code);
  return exp && exp > Date.now() ? { linked: false } : { linked: false, expired: true };
}

async function removeChat(chatId) {
  const r = await db.run('DELETE FROM tg_chats WHERE chat_id = ?', String(chatId));
  if (r.changes) send(chatId, 'Огоҳиҳои RealPhone дар ин чат хомӯш карда шуданд.').catch(() => {});
  return r.changes > 0;
}

// Ба ҳамаи чатҳо мефиристад; шумораи бомуваффақиятро бармегардонад
async function broadcast(text, tries) {
  const chats = await db.all('SELECT chat_id FROM tg_chats');
  let sent = 0, lastErr = null;
  await Promise.all(chats.map((c) => send(c.chat_id, text, tries).then(() => { sent++; }, (e) => { lastErr = e; log(e); })));
  return { total: chats.length, sent, error: lastErr };
}

async function sendTest() {
  const { total, sent, error } = await broadcast('🔔 <b>Паёми санҷишӣ аз RealPhone</b>\nОгоҳиҳо кор мекунанд — фармоишҳои нав ба ин чат меоянд.', 2);
  if (!total) throw Object.assign(new Error('Ҳоло ягон чат пайваст нест'), { status: 400 });
  if (!sent) throw Object.assign(new Error(error ? error.message : 'Паём фиристода нашуд'), { status: 502 });
  return { sent, total };
}

function orderText(o, items) {
  const shown = items.slice(0, 25);
  const lines = [
    `🛒 <b>Фармоиши нав №${o.id}</b>`,
    '',
    `👤 ${escHtml(cut(o.customer_name || o.user_name || '—', 80))}`,
    `📞 ${escHtml(cut(o.phone, 40))}`,
  ];
  if (o.user_email) lines.push(`✉️ ${escHtml(cut(o.user_email, 80))}`);
  lines.push(`📍 ${escHtml(cut(o.address, 300))}`, `💳 ${o.payment === 'card' ? 'Корти бонкӣ' : 'Пули нақд'}`);
  if (o.note) lines.push(`📝 ${escHtml(cut(o.note, 500))}`);
  lines.push('', '📦 <b>Маҳсулот:</b>');
  for (const i of shown) lines.push(`• ${escHtml(cut(i.name, 120))} × ${i.qty} — ${money(i.price * i.qty)}`);
  if (items.length > shown.length) lines.push(`… ва боз ${items.length - shown.length} маҳсулот`);
  if (o.discount) lines.push(`🏷 Купон ${escHtml(o.coupon)}: −${money(o.discount)}`);
  lines.push('', `💰 <b>Ҳамагӣ: ${money(o.total)}</b>`);
  if (BASE_URL) lines.push('', `🔗 ${escHtml(BASE_URL)}/admin.html#orders`);
  return lines.join('\n');
}

// Фармоиши нав → ба ҳамаи чатҳо. Хато фармоишро вайрон намекунад — танҳо дар лог.
async function notifyOrder(orderId) {
  if (!TOKEN) return;
  if (!(await db.get('SELECT 1 AS x FROM tg_chats LIMIT 1'))) return;
  const o = await db.get(`SELECT o.*, u.name AS user_name, u.email AS user_email
                          FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE o.id = ?`, orderId);
  if (!o) return;
  const items = await db.all('SELECT name, price, qty FROM order_items WHERE order_id = ? ORDER BY id', orderId);
  await broadcast(orderText(o, items), 4); // то 4 кӯшиш (~17 сония), то огоҳӣ гум нашавад
}

module.exports = { enabled: !!TOKEN, status, newLink, checkLink, removeChat, sendTest, notifyOrder, orderText };
