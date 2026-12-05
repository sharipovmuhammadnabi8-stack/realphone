// Огоҳиҳо дар Telegram: ҳар фармоиши нав ба чатҳои пайвастшуда фиристода мешавад.
// Токени бот танҳо дар .env (TELEGRAM_BOT_TOKEN) нигоҳ дошта мешавад — ҳеҷ гоҳ дар код ё GitHub.
//
// Пайвастшавӣ: админ дар панел пайванди t.me/<бот>?start=<код>-ро мекушояд ва «Start»-ро пахш мекунад.
// Код дар база (tg_codes) 24 соат эътибор дорад. То вақте ки коди истифоданашуда ҳаст, сервер ботро
// бо long polling гӯш мекунад — ҳатто агар саҳифаи админ пӯшида бошад ё сервер аз нав оғоз шуда бошад.
// Чатҳои пайвастшуда дар tg_chats нигоҳ дошта мешаванд.
const crypto = require('crypto');
const db = require('./db');
const { prettyPhone } = require('./phone');

const TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
// Пайванд ба панели админ дар паём — танҳо аз танзимот, на аз сарлавҳаи Host-и дархост (то фишинг набошад)
const BASE_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
const CODE_TTL = 24 * 3600 * 1000;   // пайванди бо коди махфӣ — 24 соат
const PLAIN_WINDOW = 15 * 60 * 1000; // «/start» бе код — танҳо 15 дақиқа пас аз пахши тугма дар панел
const LONG_POLL = 25;                // сония: Telegram ҷавобро то омадани паём нигоҳ медорад

let bot = null;         // { username, name } аз getMe
let offset = 0;         // update_id-и навбатӣ барои getUpdates
let polling = null;     // дар як вақт танҳо як getUpdates
let watching = false;   // давраи гӯш кардан фаъол аст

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
      // long polling то 25 сония интизор мешавад — мӯҳлати дархост бояд аз он зиёд бошад
      signal: AbortSignal.timeout(method === 'getUpdates' ? ((body.timeout || 0) + 15) * 1000 : 15000),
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

const send = (chat_id, text, tries = 3, extra = {}) =>
  call('sendMessage', { chat_id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, ...extra }, tries);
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

// Пайванди нав барои пайваст кардани чат (як бор истифода мешавад)
async function newLink() {
  const { username } = await getBot();
  const now = Date.now();
  const code = crypto.randomBytes(12).toString('base64url'); // 16 аломат: A–Z a–z 0–9 _ -
  await db.run('DELETE FROM tg_codes WHERE expires_at < ?', now - 3600 * 1000);
  await db.run('INSERT INTO tg_codes (code, created_at, expires_at) VALUES (?, ?, ?)', code, now, now + CODE_TTL);
  start();
  return { code, url: `https://t.me/${username}?start=${code}`, app: `tg://resolve?domain=${username}&start=${code}`, expires_in: CODE_TTL / 1000 };
}

// То вақте ки коди истифоданашуда ҳаст (пайвасти админ ё тасдиқи рақами мизоҷ), ботро гӯш мекунем
async function watch() {
  if (watching || !TOKEN) return;
  watching = true;
  try {
    for (;;) {
      let pending;
      try {
        const now = Date.now();
        pending = await db.get('SELECT 1 AS x FROM tg_codes WHERE chat_id IS NULL AND expires_at > ? LIMIT 1', now)
          || await db.get('SELECT 1 AS x FROM phone_checks WHERE verified_at IS NULL AND expires_at > ? LIMIT 1', now);
      } catch {
        pending = true; // база як лаҳза дастрас нест — гӯш карданро идома медиҳем
      }
      if (!pending) break;
      try {
        await poll(LONG_POLL);
        await sleep(300);
      } catch (e) {
        await sleep(e.code === 409 ? 10000 : 3000); // 409: сервери дигар (масалан, Render) ҳам ҳоло гӯш мекунад
      }
    }
  } finally {
    watching = false;
  }
}
// Аз server.js пас аз оғоз (агар коди кушода монда бошад) ва пас аз ҳар пайванди нав.
// Дар реҷаи cluster ботро танҳо протсесси 0 гӯш мекунад (Telegram ду getUpdates-ро якҷоя иҷозат намедиҳад) —
// протсессҳои дигар ба он хабар мефиристанд.
const LEADER = !process.env.WORKER_INDEX || process.env.WORKER_INDEX === '0';
function start() {
  if (LEADER) watch().catch(log);
  else if (process.send && process.connected) process.send({ cmd: 'tg-start' });
}
if (LEADER) process.on('message', (m) => { if (m && m.cmd === 'tg-start') start(); });

// Паёмҳои навро аз Telegram мегирад ва «/start»-ро коркард мекунад
function poll(timeout = 0) {
  if (polling) return polling;
  polling = (async () => {
    const updates = await call('getUpdates', { offset, timeout, allowed_updates: ['message'] });
    for (const u of updates) {
      offset = Math.max(offset, u.update_id + 1);
      try { await handleMessage(u.message); } catch (e) { log(e); }
    }
  })().finally(() => { polling = null; });
  return polling;
}

// Ҳар паёми нав: рақами фиристодашуда, «/start v_<код>» (тасдиқи рақам) ё пайвасти админ
async function handleMessage(m) {
  if (!m || !m.chat) return;
  if (m.contact) return handleContact(m);
  if (typeof m.text !== 'string') return;
  const v = m.text.match(/^\/start(?:@\w+)?\s+v_([\w-]{8,64})\s*$/);
  if (v) return handleVerifyStart(m, v[1]);
  // Мизоҷ ба ҷои тугма матн навишт — боз тугмаро нишон медиҳем (на пайвасти админ!)
  const chatId = String(m.chat.id);
  if (await db.get('SELECT 1 AS x FROM phone_checks WHERE chat_id = ? AND verified_at IS NULL AND expires_at > ? LIMIT 1', chatId, Date.now()))
    return askContact(chatId);
  return handleStart(m);
}

async function handleStart(m) {
  // Ҳар паёми матнӣ: «/start <код>», «/start» ё ҳатто «салом» (дар 15 дақиқаи пайвастшавӣ)
  if (!m || typeof m.text !== 'string' || !m.chat) return;
  const chatId = String(m.chat.id), now = Date.now();
  const given = (m.text.match(/^\/start(?:@\w+)?\s+([\w-]{8,64})\s*$/) || [])[1];
  const known = await db.get('SELECT 1 AS x FROM tg_chats WHERE chat_id = ?', chatId);
  // Чати мизоҷ (ягон бор рақам тасдиқ кардааст) бе код ҳеҷ гоҳ ба огоҳиҳои админ пайваст намешавад
  const customer = await db.get('SELECT 1 AS x FROM phone_checks WHERE chat_id = ? LIMIT 1', chatId);
  let row = given ? await db.get('SELECT code FROM tg_codes WHERE code = ? AND chat_id IS NULL AND expires_at > ?', given, now) : null;
  // Баъзе барномаҳои Telegram кодро намефиристанд (ё коди кӯҳна мефиристанд): дар чати шахсӣ «/start»
  // қабул мешавад, танҳо агар дар 15 дақиқаи охир дар панел тугма пахш шуда бошад ва паём ПАС аз он омада бошад.
  // Telegram паёмҳоро то 24 соат нигоҳ медорад — «/start»-и кӯҳнаи шахси бегона пайваст намешавад.
  if (!row && !known && !customer && m.chat.type === 'private') {
    row = await db.get(`SELECT code FROM tg_codes WHERE chat_id IS NULL AND expires_at > ? AND created_at > ? AND created_at <= ?
                        ORDER BY created_at DESC LIMIT 1`, now, now - PLAIN_WINDOW, (m.date || 0) * 1000 + 5000);
  }
  if (!row) {
    await send(chatId, known ? '✅ Ин чат аллакай пайваст аст — фармоишҳои нав ба ин ҷо меоянд.'
      : 'Салом! Ин боти мағозаи <b>RealPhone</b> аст.\nБарои тасдиқи рақами телефон, дар саҳифаи фармоиш тугмаи «Тасдиқ дар Telegram»-ро пахш кунед.').catch(log);
    return;
  }
  // Кодро «мегирем»; агар сервери дигар онро пештар гирифта бошад — ҳеҷ кор намекунем
  const name = chatName(m.chat);
  const claim = await db.run('UPDATE tg_codes SET chat_id = ?, name = ? WHERE code = ? AND chat_id IS NULL', chatId, name, row.code);
  if (!claim.changes) return;
  await db.run('INSERT INTO tg_chats (chat_id, name) VALUES (?, ?) ON CONFLICT(chat_id) DO UPDATE SET name = excluded.name', chatId, name);
  console.log(`Telegram: чат пайваст шуд — ${name}`);
  const waiting = (await db.get("SELECT COUNT(*) AS n FROM orders WHERE status = 'new'")).n;
  await send(chatId, '✅ <b>RealPhone пайваст шуд!</b>\nАкнун ҳар фармоиши нав фавран ба ин чат меояд.'
    + (waiting ? `\n\n📦 Ҳоло ${waiting} фармоиши нав интизори коркард аст — онҳоро дар панели админ бинед.` : '')).catch(log);
}

// ---------- Тасдиқи рақами мизоҷ ----------
// Мизоҷ дар сайт t.me/<бот>?start=v_<код>-ро мекушояд → бот тугмаи «📱 Фиристодани рақами ман»-ро нишон медиҳад →
// Telegram рақами ҳисоби худи ӯро мефиристад (contact.user_id === from.id). Рақами қалбакӣ ин тавр гузашта наметавонад.
const CHECK_TTL = 30 * 60 * 1000;
const CONTACT_KB = { reply_markup: { keyboard: [[{ text: '📱 Фиристодани рақами ман', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } };
const NO_KB = { reply_markup: { remove_keyboard: true } };

async function newPhoneCheck(userId) {
  const { username } = await getBot();
  const now = Date.now();
  const code = crypto.randomBytes(12).toString('base64url');
  await db.run('DELETE FROM phone_checks WHERE expires_at < ? OR (user_id = ? AND verified_at IS NULL)', now - 3600 * 1000, userId);
  await db.run('INSERT INTO phone_checks (code, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)', code, userId, now, now + CHECK_TTL);
  start();
  return { code, url: `https://t.me/${username}?start=v_${code}`, app: `tg://resolve?domain=${username}&start=v_${code}`, expires_in: CHECK_TTL / 1000 };
}

async function phoneCheckStatus(code, userId) {
  const r = await db.get('SELECT phone, verified_at, expires_at FROM phone_checks WHERE code = ? AND user_id = ?', String(code), userId);
  if (r && r.verified_at) return { verified: true, phone: r.phone };
  if (!r || r.expires_at < Date.now()) return { verified: false, expired: true };
  start();
  return { verified: false };
}

const askContact = (chatId) => send(chatId, '📱 <b>Тасдиқи рақами телефон — RealPhone</b>\n'
  + 'Тугмаи «📱 Фиристодани рақами ман»-ро дар поён пахш кунед — Telegram рақами шуморо худаш мефиристад.', 3, CONTACT_KB).catch(log);

async function handleVerifyStart(m, code) {
  if (m.chat.type !== 'private') return;
  const chatId = String(m.chat.id);
  const r = await db.get('SELECT chat_id, verified_at, expires_at FROM phone_checks WHERE code = ?', code);
  if (!r || r.verified_at || r.expires_at < Date.now() || (r.chat_id && r.chat_id !== chatId)) {
    await send(chatId, '⌛ Ин пайванд дигар кор намекунад.\nБа сайт баргардед ва тугмаи «Тасдиқ дар Telegram»-ро аз нав пахш кунед.', 3, NO_KB).catch(log);
    return;
  }
  await db.run('UPDATE phone_checks SET chat_id = ? WHERE code = ? AND (chat_id IS NULL OR chat_id = ?)', chatId, code, chatId);
  await askContact(chatId);
}

async function handleContact(m) {
  if (m.chat.type !== 'private') return;
  const chatId = String(m.chat.id), now = Date.now(), c = m.contact;
  const rows = await db.all('SELECT code, user_id FROM phone_checks WHERE chat_id = ? AND verified_at IS NULL AND expires_at > ?', chatId, now);
  if (!rows.length) {
    await send(chatId, 'Аввал дар сайт, дар саҳифаи фармоиш, тугмаи «Тасдиқ дар Telegram»-ро пахш кунед.', 3, NO_KB).catch(log);
    return;
  }
  // Танҳо рақами ҳисоби худи фиристанда (на контакти шахси дигар)
  if (!m.from || !c.user_id || String(c.user_id) !== String(m.from.id)) {
    await send(chatId, 'Лутфан рақами <b>худатонро</b> бо тугмаи «📱 Фиристодани рақами ман» фиристед.', 3, CONTACT_KB).catch(log);
    return;
  }
  // Рақамро худи Telegram медиҳад (воқеӣ аст) — танҳо ба шакли +992… меорем, рамзи операторро намесанҷем
  const digits = String(c.phone_number || '').replace(/\D/g, '');
  const phone = digits.length >= 10 && digits.length <= 15 ? '+' + digits : null;
  if (!phone) {
    await send(chatId, 'Ин рақамро қабул карда наметавонем. Лутфан бо мағоза тамос гиред.', 3, NO_KB).catch(log);
    return;
  }
  for (const r of rows) {
    const u = await db.run('UPDATE phone_checks SET phone = ?, verified_at = ? WHERE code = ? AND verified_at IS NULL', phone, now, r.code);
    if (u.changes) await db.run(`INSERT INTO verified_phones (user_id, phone, verified_at) VALUES (?, ?, ?)
                                 ON CONFLICT(user_id, phone) DO UPDATE SET verified_at = excluded.verified_at`, r.user_id, phone, now);
  }
  console.log('Telegram: рақам тасдиқ шуд — ' + prettyPhone(phone));
  await send(chatId, `✅ Рақами <b>${escHtml(prettyPhone(phone))}</b> тасдиқ шуд!\nБа сайт баргардед ва фармоишро тамом кунед.`, 3, NO_KB).catch(log);
}

// Панел ҳар чанд сония мепурсад: оё ин код пайваст шуд?
async function checkLink(code) {
  start();
  const r = await db.get('SELECT chat_id, name, expires_at FROM tg_codes WHERE code = ?', String(code));
  if (r && r.chat_id) return { linked: true, chat: { chat_id: r.chat_id, name: r.name } };
  if (!r || r.expires_at < Date.now()) return { linked: false, expired: true };
  return { linked: false };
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
    `📞 ${escHtml(cut(prettyPhone(o.phone), 40))}${o.phone_ok ? ' ✅ тасдиқшуда' : ''}`,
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

// by: 'customer' — мизоҷ худаш бекор кард, 'admin' — дар панели админ
function cancelText(o, items, by) {
  const shown = items.slice(0, 10);
  const lines = [
    `❌ <b>Фармоиши №${o.id} бекор шуд</b>`,
    ...(by === 'customer' ? ['Мизоҷ фармоишро худаш бекор кард.'] : by === 'admin' ? ['Дар панели админ бекор карда шуд.'] : []),
    '',
    `👤 ${escHtml(cut(o.customer_name || o.user_name || '—', 80))}`,
    `📞 ${escHtml(cut(prettyPhone(o.phone), 40))}`,
  ];
  for (const i of shown) lines.push(`• ${escHtml(cut(i.name, 120))} × ${i.qty}`);
  if (items.length > shown.length) lines.push(`… ва боз ${items.length - shown.length} маҳсулот`);
  lines.push(`💰 ${money(o.total)}`, '', '↩️ Маҳсулот ба анбор баргардонида шуд.');
  if (BASE_URL) lines.push('', `🔗 ${escHtml(BASE_URL)}/admin.html#orders`);
  return lines.join('\n');
}

async function loadOrder(orderId) {
  if (!TOKEN) return null;
  if (!(await db.get('SELECT 1 AS x FROM tg_chats LIMIT 1'))) return null;
  const o = await db.get(`SELECT o.*, u.name AS user_name, u.email AS user_email
                          FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE o.id = ?`, orderId);
  if (!o) return null;
  o.phone_ok = !!(await db.get('SELECT 1 AS x FROM verified_phones WHERE user_id = ? AND phone = ?', o.user_id, o.phone));
  return { o, items: await db.all('SELECT name, price, qty FROM order_items WHERE order_id = ? ORDER BY id', orderId) };
}

// Фармоиши нав → ба ҳамаи чатҳо. Хато фармоишро вайрон намекунад — танҳо дар лог.
async function notifyOrder(orderId) {
  const r = await loadOrder(orderId);
  if (r) await broadcast(orderText(r.o, r.items), 4); // то 4 кӯшиш (~17 сония), то огоҳӣ гум нашавад
}

// Фармоиш бекор шуд → ба ҳамаи чатҳо
async function notifyCancel(orderId, by) {
  const r = await loadOrder(orderId);
  if (r) await broadcast(cancelText(r.o, r.items, by), 4);
}

module.exports = { enabled: !!TOKEN, start, status, newLink, checkLink, removeChat, sendTest, notifyOrder, notifyCancel, orderText, cancelText,
  newPhoneCheck, phoneCheckStatus };
