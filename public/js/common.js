// =========================================================
// RealPhone — JavaScript-и умумӣ барои ҳамаи саҳифаҳо
// =========================================================

// ---------- SVG иконкаҳо ----------
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  cart: '<path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.3-9.1C1.5 7.6 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.5 3.1 4.3 6.4C19.5 15.4 12 20 12 20z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sparkle: '<path d="M12 3c.4 3.9 2.1 5.6 6 6-3.9.4-5.6 2.1-6 6-.4-3.9-2.1-5.6-6-6 3.9-.4 5.6-2.1 6-6z"/><path d="M19 15c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  truck: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1z"/><path d="M17 19c0 1.5-2 2.5-5 2.5"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  tablet: '<rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="m9 6 1-3.5h4L15 6M9 18l1 3.5h4l1-3.5"/>',
  headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.2"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  flame: '<path d="M12 21c-4 0-7-2.7-7-6.5 0-3 2-5 3.5-6.5.3 2 1.3 3 2.5 3.5C11 8 12 5 14.5 3c.4 3 4.5 5.5 4.5 11 0 4-3 7-7 7z"/>',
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
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  call: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  message: '<path d="M4 4h16v12H8l-4 4z"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  send: '<path d="M21 3 3 10l7 3 3 7z"/><path d="m10 13 4-4"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h.01"/>',
  code: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  inbox: '<path d="M4 13h4l2 3h4l2-3h4"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
  reply: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/>',
};
const CATEGORY_ICONS = ['phone', 'star', 'wallet', 'zap', 'tag', 'tablet', 'watch', 'headphones', 'grid', 'package'];

function icon(name, size = 20, cls = '') {
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.phone}</svg>`;
}
const heartIcon = (on, size = 18) => on
  ? `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${ICONS.heart}</svg>`
  : icon('heart', size);

// ---------- Режими GitHub Pages: сервер нест, API дар браузер ----------
const STATIC = location.hostname.endsWith('github.io');
if (STATIC) document.write('<script src="js/static-api.js?v=1796552001"><\/script>');

// ---------- Ёрирасонҳо ----------
// Интернети суст ё канда: хондан (GET) худкор то 3 бор такрор мешавад; агар ҷавоб дер ояд —
// як бор хабар медиҳем, ки интернет суст аст (саҳифа ҳамоно бор мешавад)
let slowNoted = false;
async function api(url, opts = {}) {
  if (STATIC) return StaticAPI.handle(url, opts);
  const o = { headers: {}, ...opts };
  if (o.body && !(o.body instanceof FormData)) {
    o.headers['Content-Type'] = 'application/json';
    o.body = JSON.stringify(o.body);
  }
  const read = !o.method || o.method === 'GET';
  const slow = read && !slowNoted ? setTimeout(() => { slowNoted = true; toast('Интернет суст аст — саҳифа каме дертар бор мешавад...'); }, 8000) : 0;
  let res;
  try {
    for (let i = 0; ; i++) {
      try { res = await fetch(url, o); break; } catch (e) {
        if (!read || i >= 2) throw Object.assign(new Error('Пайваст бо интернет нест — боз кӯшиш кунед'), { status: 0 });
        await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
      }
    }
  } finally { clearTimeout(slow); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Хатогӣ рух дод'), { code: data.code, status: res.status });
  return data;
}

// Рақами телефон — ҳамон код дар сервер (phone.js); якхела нигоҳ доред
const TJ_CODES = new Set(('00 01 02 03 04 05 06 07 08 09 10 11 12 17 18 19 20 21 22 27 30 31 32 33 34 35 37 38 40 44 47 48 '
  + '50 55 66 70 71 75 77 78 80 81 87 88 89 90 91 92 93 94 95 96 97 98 99').split(' '));

const PHONE_BAD = 'Рақами телефон нодуруст аст. Намуна: +992 93 123 4567';
const junkPhone = (n) => /^(\d)\1+$/.test(n) || '0123456789'.includes(n) || '9876543210'.includes(n);

// → { phone: '+992931234567' } ё { error: 'сабаб' }
function checkPhone(s) {
  let d = String(s ?? '').trim();
  if (!d) return { error: 'Рақами телефонро нависед' };
  if (!/^\+?[\d\s().-]+$/.test(d)) return { error: PHONE_BAD };
  const plus = d.startsWith('+');
  d = d.replace(/\D/g, '');
  if (!plus && d.startsWith('00')) d = d.slice(2);                                // 00992… / 007…
  else if (!plus && d.length === 11 && d[0] === '8') d = '7' + d.slice(1);         // 8 916 123 45 67
  else if (!plus && !d.startsWith('992') && !(d.length === 11 && d[0] === '7')) d = '992' + d; // 93 123 4567
  if (d.startsWith('992')) {
    const n = d.slice(3);
    if (n.length !== 9) return { error: `Пас аз +992 бояд 9 рақам бошад (ҳоло ${n.length})` };
    if (junkPhone(n)) return { error: 'Ин рақам қалбакӣ аст' };
    if (!TJ_CODES.has(n.slice(0, 2))) return { error: `Дар Тоҷикистон рамзи «${n.slice(0, 2)}» нест — рақамро санҷед` };
    return { phone: '+' + d };
  }
  if (d.startsWith('7')) {
    const n = d.slice(1);
    if (n.length !== 10) return { error: `Пас аз +7 бояд 10 рақам бошад (ҳоло ${n.length})` };
    if (junkPhone(n)) return { error: 'Ин рақам қалбакӣ аст' };
    if (!'34789'.includes(n[0])) return { error: `Рақами +7 бо «${n[0]}» сар намешавад — рақамро санҷед` };
    return { phone: '+7' + n };
  }
  return { error: 'Танҳо рақамҳои Тоҷикистон (+992) ва Россия / Қазоқистон (+7) қабул мешаванд' };
}

const normPhone = (s) => checkPhone(s).phone || null;
const prettyPhone = (p) => (/^\+992\d{9}$/.test(p || '') ? `+992 ${p.slice(4, 6)} ${p.slice(6, 9)} ${p.slice(9)}`
  : /^\+7\d{10}$/.test(p || '') ? `+7 ${p.slice(2, 5)} ${p.slice(5, 8)} ${p.slice(8, 10)} ${p.slice(10)}` : p || '');

// ---------- Майдони телефон (ҳар input[type=tel]) ----------
// Чап — интихоби кишвар (Тоҷикистон +992 / Россия +7 / Қазоқистон +7); баъд танҳо рақам:
// +992 — 9 рақам (93 123 4567), +7 — 10 рақам (916 123 45 67). Ҳарф, аломат ва рақами зиёдатӣ навишта намешаванд;
// paste тоза мешавад, рақами «+7…» ё «+992…» кишварро худаш иваз мекунад.
const TEL = 'input[type="tel"]';
const TEL_C = {
  tj: { code: '992', len: 9, name: 'Тоҷикистон', groups: [2, 3, 4], sample: '+992 93 123 4567' },
  ru: { code: '7', len: 10, name: 'Россия', groups: [3, 3, 2, 2], sample: '+7 916 123 45 67' },
  kz: { code: '7', len: 10, name: 'Қазоқистон', groups: [3, 3, 2, 2], sample: '+7 701 123 45 67' },
};
const telPrefix = (c) => '+' + TEL_C[c].code + ' ';
// Кишвар аз рақам: «+7 7…» — Қазоқистон, «+7 …» ё «8 9…» — Россия, дигар — Тоҷикистон
function telGuess(v) {
  const s = String(v ?? '').replace(/[^\d+]/g, '');
  if (!(/^\+7/.test(s) || /^[78]\d{10}$/.test(s))) return 'tj';
  return /^(\+7|[78])[67]/.test(s) ? 'kz' : 'ru';
}
// Рақамҳои миллӣ аз матни майдон (бе рамзи кишвар); paste бо рамзи дигар кишварро иваз мекунад
function telParse(raw, c) {
  c = TEL_C[c] ? c : telGuess(raw);
  let s = String(raw ?? '');
  const m = s.match(new RegExp('\\+\\s*' + TEL_C[c].code.split('').join('\\s*'))); // рамзи намоён (як бор)
  if (m) s = s.slice(0, m.index) + s.slice(m.index + m[0].length);
  let d = s.replace(/\D/g, '');
  if (d.length > TEL_C[c].len) {
    if (/^00992\d{9}/.test(d)) { c = 'tj'; d = d.slice(5); }
    else if (/^992\d{9}/.test(d)) { c = 'tj'; d = d.slice(3); }
    else if (/^[78]\d{10}/.test(d)) { c = /^[78][67]/.test(d) ? 'kz' : 'ru'; d = d.slice(1); }
  }
  return { c, d: d.slice(0, TEL_C[c].len) };
}
function telFormat(c, d) {
  const parts = []; let i = 0;
  for (const n of TEL_C[c].groups) { if (i >= d.length) break; parts.push(d.slice(i, i + n)); i += n; }
  return telPrefix(c) + parts.join(' ');
}
// Барои қимати аввала (масалан аз профил): «+992931234567» → «+992 93 123 4567»
function fmtPhoneInput(v) { const { c, d } = telParse(v); return d ? telFormat(c, d) : ''; }
const isTel = (el) => el && el.matches && el.matches(TEL);
const telC = (el) => (TEL_C[el.dataset.cc] ? el.dataset.cc : (el.dataset.cc = telGuess(el.value)));
// Рақам пурра навишта шуд? (9 ё 10 рақам)
const telDone = (el) => { const { c, d } = telParse(el.value, telC(el)); return d.length >= TEL_C[c].len; };
const caretToEnd = (el) => { try { const n = el.value.length; el.setSelectionRange(n, n); } catch {} };
// Курсор набояд дар дохили рамзи кишвар бошад
function keepCaret(el) {
  const p = telPrefix(telC(el));
  try {
    if (el.value.startsWith(p) && el.selectionStart === el.selectionEnd && el.selectionStart < p.length) el.setSelectionRange(p.length, p.length);
  } catch {}
}

// Интихоби кишвар дар чапи майдон (select-и аслӣ — дар телефон рӯйхати оддии система кушода мешавад)
function enhanceTel(el) {
  if (el.dataset.telReady) return;
  el.dataset.telReady = '1';
  const c = telC(el);
  const box = document.createElement('span');
  box.className = 'tel-box';
  box.dataset.cc = c;
  box.innerHTML = `<span class="tel-cc"><i class="flag flag-${c}"></i><b>+${TEL_C[c].code}</b>${icon('chevronDown', 14)}`
    + `<select aria-label="Рамзи кишвар" tabindex="-1">${Object.entries(TEL_C).map(([k, x]) =>
      `<option value="${k}"${k === c ? ' selected' : ''}>${x.name} +${x.code}</option>`).join('')}</select></span>`;
  el.before(box);
  box.append(el);
  if (el.disabled) box.classList.add('off');
  // Нишони 📞-и label.input-wrap ҷои интихобро мегирад — пинҳон; пахши label ба худи майдон равад
  const wrap = box.closest('.input-wrap');
  if (wrap) wrap.classList.add('has-cc');
  const label = box.closest('label');
  if (label) { if (!el.id) el.id = 'tel-' + Math.random().toString(36).slice(2, 8); label.htmlFor = el.id; }
  el.placeholder = TEL_C[c].sample;
  el.inputMode = 'numeric';
  box.querySelector('select').addEventListener('change', (e) => setTelC(el, e.target.value, true));
}
function setTelC(el, c, byUser) {
  el.dataset.cc = c;
  const box = el.closest('.tel-box');
  if (box) {
    box.dataset.cc = c;
    box.querySelector('.flag').className = 'flag flag-' + c;
    box.querySelector('.tel-cc b').textContent = '+' + TEL_C[c].code;
    box.querySelector('select').value = c;
  }
  el.placeholder = TEL_C[c].sample;
  if (byUser) { el.value = telPrefix(c); el.focus(); caretToEnd(el); el.dispatchEvent(new Event('input', { bubbles: true })); }
}
const telScan = () => document.querySelectorAll('input[type="tel"]:not([data-tel-ready])').forEach(enhanceTel);
new MutationObserver(telScan).observe(document.documentElement, { childList: true, subtree: true });
telScan();

document.addEventListener('focusin', (e) => {
  const el = e.target;
  if (!isTel(el)) return;
  enhanceTel(el);
  const c = telC(el), { d } = telParse(el.value, c);
  if (!d) { el.value = telPrefix(c); requestAnimationFrame(() => caretToEnd(el)); }
  else if (telFormat(c, d) !== el.value) el.value = telFormat(c, d);
});
document.addEventListener('focusout', (e) => {
  const el = e.target;
  if (isTel(el) && el.value && !telParse(el.value, telC(el)).d) { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); }
});
['click', 'keyup'].forEach((t) => document.addEventListener(t, (e) => { if (isTel(e.target)) keepCaret(e.target); }));
document.addEventListener('beforeinput', (e) => {
  const el = e.target;
  // Як аломат аз клавиатура; матни дарозтар (пешниҳоди клавиатура, paste) — дар «input» тоза мешавад
  if (!isTel(el) || e.inputType !== 'insertText' || !e.data || e.data.length !== 1) return;
  if (/\D/.test(e.data)) { e.preventDefault(); return; }                         // танҳо рақам
  if (el.selectionStart === el.selectionEnd && telDone(el)) e.preventDefault();  // на зиёда аз 9 / 10
});
// Ҳар тағйир (навиштан, paste, autofill): тоза ва формат мекунем — пеш аз дигар коркардҳо (capture)
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!isTel(el)) return;
  const c0 = telC(el), raw = el.value, pos = el.selectionStart ?? raw.length;
  const { c, d } = telParse(raw, c0);
  if (c !== c0) setTelC(el, c);
  const out = d ? telFormat(c, d) : (document.activeElement === el ? telPrefix(c) : '');
  if (out === raw) return;
  const before = c !== c0 ? d.length : Math.min(d.length, telParse(raw.slice(0, pos), c).d.length); // рақамҳо пеш аз курсор
  el.value = out;
  let i = Math.min(telPrefix(c).length, out.length);
  for (let k = 0; i < out.length && k < before; i++) if (/\d/.test(out[i])) k++;
  try { el.setSelectionRange(i, i); } catch {}
}, true);


const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => Number(n || 0).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' смн';
const date = (s) => new Date(String(s).replace(' ', 'T') + 'Z').toLocaleString('ru-RU',
  { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const qs = (k) => new URLSearchParams(location.search).get(k);
// Тарҷума (js/i18n.js); дар панели админ — бе тарҷума
const tr = (s) => (window.I18N ? I18N.t(s) : s);
const $ = (sel, root = document) => root.querySelector(sel);

const STATUS = { new: 'Нав', processing: 'Дар коркард', shipped: 'Фиристода шуд', done: 'Супорида шуд', cancelled: 'Бекор шуд' };
const statusBadge = (s) => `<span class="status ${s}">${STATUS[s] || s}</span>`;
const emptyState = (ico, title, text = '', action = '') =>
  `<div class="empty"><div class="empty-ico">${icon(ico, 30)}</div><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}${action}</div>`;
const initial = (name) => esc(String(name || '?').trim()[0] || '?').toUpperCase();
const sectionHead = (eyebrow, title, right = '') =>
  `<span class="eyebrow">${eyebrow}</span><div class="section-head"><h2>${title}</h2>${right}</div>`;

// Расми телефон ё ҷойгузини SVG
function phoneImg(p) {
  if (p.image) return p.image.replace(/^\/(?=img\/|uploads\/)/, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <rect x="100" y="35" width="100" height="230" rx="20" fill="#fff" stroke="#d9d0ce" stroke-width="3"/>
    <rect x="132" y="47" width="36" height="8" rx="4" fill="#d9d0ce"/>
    <text x="150" y="158" text-anchor="middle" fill="#a08f8c" font-family="Inter,Segoe UI,Arial" font-size="15" font-weight="600">${esc(p.brand)}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function stars(rating = 0, size = 14) {
  const full = Math.round(Number(rating) || 0);
  let s = '';
  for (let i = 1; i <= 5; i++) {
    s += `<svg class="${i <= full ? '' : 'off'}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS.star}</svg>`;
  }
  return `<span class="stars" aria-label="Рейтинг ${rating}">${s}</span>`;
}

function toast(msg, err = false) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.innerHTML = icon(err ? 'alert' : 'check', 18) + `<span>${esc(msg)}</span>`;
  t.classList.toggle('err', err);
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2800);
}

// ---------- Нигоҳдорӣ дар браузер ----------
const store = {
  get(k, def) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const Cart = {
  get() { return store.get('cart', []); },
  save(c) { store.set('cart', c); updateBadges(); },
  add(p, qty = 1) {
    if (p.stock <= 0) return toast('Ин маҳсулот тамом шудааст', true);
    const c = Cart.get();
    const it = c.find((i) => i.id === p.id);
    if (it) it.qty = Math.min(it.qty + qty, p.stock);
    else c.push({ id: p.id, name: p.name, brand: p.brand, price: p.price, old_price: p.old_price, image: p.image,
      stock: p.stock, ram: p.ram, storage: p.storage, qty: Math.min(qty, p.stock) });
    Cart.save(c);
  },
  setQty(id, qty) { const c = Cart.get(); const it = c.find((i) => i.id === id); if (it) it.qty = Math.max(1, Math.min(qty, it.stock)); Cart.save(c); },
  remove(id) { Cart.save(Cart.get().filter((i) => i.id !== id)); },
  clear() { Cart.save([]); },
  count() { return Cart.get().reduce((s, i) => s + i.qty, 0); },
  total() { return Cart.get().reduce((s, i) => s + i.qty * i.price, 0); },
};

const Wish = {
  get() { return store.get('wishlist', []); },
  has(id) { return Wish.get().includes(id); },
  toggle(id) {
    const w = Wish.get();
    const on = !w.includes(id);
    store.set('wishlist', on ? [...w, id] : w.filter((x) => x !== id));
    updateBadges();
    return on;
  },
  clear() { store.set('wishlist', []); updateBadges(); },
};

const Coupon = {
  get() { return store.get('coupon', null); },
  set(c) { store.set('coupon', c); },
  clear() { try { localStorage.removeItem('coupon'); } catch {} },
};

function updateBadges() {
  const n = Cart.count();
  const w = Wish.get().length;
  document.querySelectorAll('[data-badge="cart"]').forEach((b) => { b.textContent = n; b.style.display = n ? '' : 'none'; });
  document.querySelectorAll('[data-badge="wish"]').forEach((b) => { b.textContent = w; b.style.display = w ? '' : 'none'; });
}

// ---------- Корти маҳсулот (ҳамаи саҳифаҳо) ----------
const PRODUCTS = {}; // id → маҳсулот, барои тугмаҳои «ба сабад» ва «дилхоҳ»

function discount(p) { return p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0; }

function productCard(p, opts = {}) {
  PRODUCTS[p.id] = p;
  const sale = discount(p);
  const used = p.condition === 'used';
  const tag = sale ? `−${sale}%` : used ? 'Б/У' : opts.tag || '';
  const tagCls = sale ? '' : used ? 'used' : opts.tagCls || '';
  return `
    <article class="pcard">
      <a class="pcard-img" href="product.html?id=${p.id}" aria-label="${esc(p.name)}">
        ${tag ? `<span class="pcard-tag ${tagCls}">${tag}</span>` : ''}
        <img src="${phoneImg(p)}" alt="${esc(p.name)}" loading="lazy">
      </a>
      <div class="pcard-acts">
        ${opts.remove ? `<button class="icon-btn danger" data-unwish="${p.id}" title="Хориҷ кардан">${icon('trash', 16)}</button>`
          : `<button class="icon-btn ${Wish.has(p.id) ? 'on' : ''}" data-wish="${p.id}" title="Ба дилхоҳ">${heartIcon(Wish.has(p.id), 17)}</button>
             <a class="icon-btn" href="product.html?id=${p.id}" title="Дидан">${icon('eye', 17)}</a>`}
      </div>
      <div class="pcard-body">
        <a class="pcard-name" href="product.html?id=${p.id}">${esc(p.name)}</a>
        <div class="price"><b>${money(p.price)}</b>${sale ? `<s>${money(p.old_price)}</s>` : ''}</div>
        <div class="rating">${stars(p.rating)} <span>(${p.reviews || 0})</span></div>
      </div>
      <div class="pcard-foot">
        <button class="btn btn-block ${opts.soft ? '' : 'btn-dark'}" data-add="${p.id}" ${p.stock > 0 ? '' : 'disabled'}>
          ${icon('cart', 17)} ${p.stock > 0 ? 'Ба сабад' : 'Тамом шуд'}</button>
      </div>
    </article>`;
}

// Боргирии тадриҷӣ: аввал `first` маҳсулот; ҳангоми расидан ба поён — пас аз `delay` мс (1 сония) боз `step` то
let lazySeq = 0;
function lazyList(container, items, renderItem, { first = 12, step = 12, delay = 1000 } = {}) {
  if (container._lazy) { container._lazy.io.disconnect(); clearTimeout(container._lazy.timer); container._lazy.loader.remove(); container._lazy.unhide(); }
  container.innerHTML = '';
  let shown = 0;
  const more = (n) => {
    container.insertAdjacentHTML('beforeend', items.slice(shown, shown + n).map((it, k) => renderItem(it, shown + k)).join(''));
    shown = Math.min(shown + n, items.length);
  };
  more(first);
  const loader = document.createElement('div');
  loader.className = 'lazy-loader';
  loader.innerHTML = '<span class="spinner"></span><span>Боргирӣ...</span>';
  const state = { loader, timer: 0, io: null, unhide() {} };
  container._lazy = state;
  if (shown >= items.length) { state.io = { disconnect() {} }; return; }
  container.after(loader);
  // То ҳама бор нашаванд, ҳар чизи поёнӣ (бахшҳои дигар, footer) пинҳон — «Боргирӣ...» охирин чизи саҳифа аст.
  // Менюи поёнии телефон (position: fixed) намоён мемонад.
  const lid = 'l' + (++lazySeq);
  for (let n = loader; n && n !== document.body; n = n.parentElement) {
    for (let s = n.nextElementSibling; s; s = s.nextElementSibling) {
      if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(s.tagName) || s.classList.contains('lazy-hide') || s.classList.contains('tabbar')) continue;
      if (/fixed|sticky/.test(getComputedStyle(s).position)) continue;
      s.classList.add('lazy-hide'); s.dataset.lazy = lid;
    }
  }
  // Бо нишонаи data-lazy (на бо истинод): footer-и баъдтар сохташуда ҳам дуруст кушода мешавад
  state.unhide = () => document.querySelectorAll(`[data-lazy="${lid}"]`).forEach((el) => { el.classList.remove('lazy-hide'); delete el.dataset.lazy; });
  let busy = false;
  const near = () => loader.getBoundingClientRect().top < innerHeight + 120;
  const load = () => {
    if (busy || shown >= items.length) return;
    busy = true;
    state.timer = setTimeout(() => {
      more(step); busy = false;
      if (shown >= items.length) { state.io.disconnect(); loader.remove(); state.unhide(); }
      else if (near()) load();
    }, delay);
  };
  state.io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) load(); }, { rootMargin: '0px 0px 120px 0px' });
  state.io.observe(loader);
}

// Тугмаҳои корт дар ҳар саҳифа кор мекунанд
document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add && PRODUCTS[add.dataset.add]) {
    e.preventDefault();
    const p = PRODUCTS[add.dataset.add];
    Cart.add(p); if (p.stock > 0) toast(`«${p.name}» ба сабад илова шуд`);
    return;
  }
  const w = e.target.closest('[data-wish]');
  if (w) {
    e.preventDefault();
    const id = Number(w.dataset.wish);
    const on = Wish.toggle(id);
    document.querySelectorAll(`[data-wish="${id}"]`).forEach((b) => { b.classList.toggle('on', on); b.innerHTML = heartIcon(on, 17); });
    toast(on ? 'Ба рӯйхати дилхоҳ илова шуд' : 'Аз рӯйхати дилхоҳ хориҷ шуд');
  }
});

// ---------- Ҳисобкунаки вақт (Flash Sales) ----------
function countdown(el, target) {
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    el.innerHTML = [['Рӯз', d], ['Соат', h], ['Дақ', m], ['Сон', s]]
      .map(([l, v]) => `<div class="unit"><small>${l}</small><b>${pad(v)}</b></div>`).join('<i>:</i>');
  };
  tick();
  return setInterval(tick, 1000);
}

// ---------- Корбари ҷорӣ ----------
let ME = null;
async function loadMe() {
  // Сервер кукии rp_s=0 гузоштааст — корбар ворид нашудааст, дархости беҳуда намефиристем
  if (!STATIC && /(?:^|;\s*)rp_s=0(?:;|$)/.test(document.cookie)) { ME = null; return ME; }
  try { ME = (await api('/api/auth/me')).user; } catch { ME = null; }
  return ME;
}
async function logout() {
  await api('/api/auth/logout', { method: 'POST' });
  location.href = 'index.html';
}

const LOGO = `<a href="index.html" class="logo notranslate" translate="no"><span class="logo-mark">${icon('phone', 17)}</span><span>Real<b>Phone</b></span></a>`;

// ---------- Header, менюи поёнӣ ва footer ----------
// Интихоби забон дар header
function langPicker() {
  if (!window.I18N) return '';
  const cur = I18N.LANGS.find((l) => l.code === I18N.lang);
  return `<div class="lang-pick" data-no-i18n>
    <button type="button" class="lang-btn" aria-haspopup="true" aria-expanded="false" title="${esc(I18N.t('Забон'))}">${icon('globe', 18)}<span>${cur.short}</span>${icon('chevronDown', 14, 'chev')}</button>
    <div class="lang-menu" role="menu">${I18N.LANGS.map((l) => `<button type="button" role="menuitemradio" aria-checked="${l.code === cur.code}" data-lang="${l.code}" class="${l.code === cur.code ? 'on' : ''}"><span class="code">${l.short}</span><span class="nm">${l.name}</span>${l.code === cur.code ? icon('check', 16) : ''}</button>`).join('')}</div>
  </div>`;
}
document.addEventListener('click', (e) => {
  const pick = document.querySelector('.lang-pick');
  if (!pick) return;
  const btn = e.target.closest('.lang-btn'), opt = e.target.closest('[data-lang]'), opener = e.target.closest('[data-lang-open]');
  if (opt) return I18N.setLang(opt.dataset.lang);
  const open = btn ? !pick.classList.contains('open') : !!opener;
  if (opener) window.scrollTo({ top: 0, behavior: 'smooth' });
  pick.classList.toggle('open', open);
  pick.querySelector('.lang-btn').setAttribute('aria-expanded', open);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelector('.lang-pick.open')?.classList.remove('open'); });

async function renderLayout(opts = {}) {
  await loadMe();
  const here = location.pathname.split('/').pop() || 'index.html';
  const navLink = (href, label) => `<a href="${href}" class="${here === href ? 'active' : ''}">${label}</a>`;
  const accountHref = ME ? 'account.html' : 'login.html';

  const h = document.getElementById('header');
  if (h) h.outerHTML = `
    <header class="header"><div class="container">
      ${LOGO}
      <nav class="nav-links" aria-label="Менюи асосӣ">
        ${navLink('index.html', 'Асосӣ')}${navLink('shop.html', 'Категорияҳо')}${navLink('contact.html', 'Тамос')}${navLink('about.html', 'Дар бораи мо')}
      </nav>
      <form class="search" action="shop.html" role="search">
        ${icon('search', 18)}<input name="q" type="search" placeholder="Ҷустуҷӯ..." value="${esc(qs('q') || '')}" aria-label="Ҷустуҷӯ">
      </form>
      <div class="head-actions">
        ${langPicker()}
        <a class="head-btn" href="wishlist.html" title="Дилхоҳ">${icon('heart', 22)}<span class="badge-dot" data-badge="wish"></span></a>
        <a class="head-btn hide-m" href="cart.html" title="Сабад">${icon('cart', 22)}<span class="badge-dot" data-badge="cart"></span></a>
        ${ME ? `<a href="account.html" class="avatar" title="${esc(ME.name)}">${initial(ME.name)}</a>`
             : `<a class="head-btn" href="login.html" title="Ворид шудан">${icon('user', 22)}</a>`}
      </div>
    </div></header>`;

  // Менюи поёнӣ — танҳо дар телефон намоён аст (CSS)
  if (!opts.noTabbar) {
    const tab = (href, label, ico, badge = '', match = [href]) =>
      `<a href="${href}" class="${match.includes(here) ? 'active' : ''}">${icon(ico, 23)}${badge}<span>${label}</span></a>`;
    document.body.insertAdjacentHTML('beforeend', `
      <nav class="tabbar" aria-label="Менюи поёнӣ">
        ${tab('index.html', 'Асосӣ', 'home')}
        ${tab('shop.html', 'Категорияҳо', 'compass', '', ['shop.html', 'product.html'])}
        ${tab('cart.html', 'Сабад', 'cart', '<span class="badge-dot" data-badge="cart"></span>', ['cart.html', 'checkout.html'])}
        ${tab('wishlist.html', 'Дилхоҳ', 'heart')}
        ${tab(accountHref, 'Ҳисоб', 'user', '', ['account.html', 'login.html', 'register.html'])}
      </nav>`);
  }

  const f = document.getElementById('footer');
  const fLazy = f && f.dataset.lazy; // агар боргирии тадриҷӣ footer-ро пинҳон карда бошад
  if (f) f.outerHTML = `
    <footer class="footer"><div class="container">
      <div class="footer-grid">
        <div>
          ${LOGO.replace('<a ', '<a style="font-size:22px" ')}
          <p>Барои фармоиши аввал аз телефон 10% тахфиф гиред — ба почта обуна шавед.</p>
          <form class="subscribe" id="subForm"><input type="email" required placeholder="Email-и шумо" aria-label="Email"><button aria-label="Обуна">${icon('send', 18)}</button></form>
        </div>
        <div><h4>Дастгирӣ</h4>
          <span>Душанбе, хиёбони Рӯдакӣ 1</span><span>info@realphone.tj</span><span>+992 00 000 0000</span></div>
        <div><h4>Пайвандҳо</h4>
          <a href="shop.html">Категорияҳо</a><a href="contact.html">Тамос</a><a href="about.html">Дар бораи мо</a><a href="api-docs.html">API (Swagger)</a></div>
        <div class="f-hours"><h4>Ҳисоб</h4>
          <a href="${accountHref}">Ҳисоби ман</a><a href="cart.html">Сабад</a><a href="wishlist.html">Дилхоҳ</a><a href="shop.html">Харид</a></div>
      </div>
      <div class="footer-bottom">© ${new Date().getFullYear()} RealPhone. Ҳамаи ҳуқуқҳо ҳифз шудаанд.</div>
    </div></footer>`;
  if (fLazy) { const nf = document.querySelector('footer.footer'); if (nf) { nf.classList.add('lazy-hide'); nf.dataset.lazy = fLazy; } }
  const sf = document.getElementById('subForm');
  if (sf) sf.onsubmit = (e) => { e.preventDefault(); sf.reset(); toast('Ташаккур! Шумо обуна шудед'); };

  updateBadges();
  initAI();
  return ME;
}

// AI-ёрдамчӣ: агар дар сервер фаъол бошад (калиди Claude ҳаст) — тугмаи «Пурсед аз AI» пайдо мешавад
let aiInit = false;
function initAI() {
  if (STATIC || aiInit) return;
  aiInit = true;
  api('/api/ai/status').then((s) => {
    if (!s.enabled) return;
    const sc = document.createElement('script');
    sc.src = 'js/ai-chat.js?v=1796552001';
    document.body.append(sc);
  }).catch(() => {});
}

// Кнопкаи «нишон додани парол»
function bindEyes(root = document) {
  root.querySelectorAll('.eye').forEach((b) => {
    b.innerHTML = icon('eyeOff', 20);
    b.onclick = () => {
      const inp = b.parentElement.querySelector('input');
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      b.innerHTML = icon(show ? 'eye' : 'eyeOff', 20);
    };
  });
}
