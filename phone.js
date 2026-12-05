// Санҷиши худкори рақами телефон. Ҳамин код дар public/js/common.js ҳам ҳаст — ҳардуро якхела нигоҳ доред.
// Тоҷикистон: +992 ва 9 рақам (масалан +992 93 123 4567); ду рақами аввал — рамзи оператор.
// Рақами хориҷӣ — танҳо бо «+» ва 10–15 рақам.
// Рамзҳо аз феҳристи e164.com (Tcell, MegaFon, ZET-Mobile, Babilon-M, O-Mobile ва ғ.) ва телефонҳои шаҳрӣ (3x, 44, 47, 48).
const TJ_CODES = new Set(('00 01 02 03 04 05 06 07 08 09 10 11 12 17 18 19 20 21 22 27 30 31 32 33 34 35 37 38 40 44 47 48 '
  + '50 55 66 70 71 75 77 78 80 81 87 88 89 90 91 92 93 94 95 96 97 98 99').split(' '));

const PHONE_BAD = 'Рақами телефон нодуруст аст. Намуна: +992 93 123 4567';

// → { phone: '+992931234567' } ё { error: 'сабаб' }
function checkPhone(s) {
  let d = String(s ?? '').trim();
  if (!d) return { error: 'Рақами телефонро нависед' };
  if (!/^\+?[\d\s().-]+$/.test(d)) return { error: PHONE_BAD };
  const plus = d.startsWith('+');
  d = d.replace(/\D/g, '');
  if (!plus && d.startsWith('00')) d = d.slice(2);        // 00992…
  if (!plus && !d.startsWith('992')) d = '992' + d;       // 93 123 4567
  if (d.startsWith('992')) {
    const n = d.slice(3);
    if (n.length !== 9) return { error: `Пас аз +992 бояд 9 рақам бошад (ҳоло ${n.length})` };
    if (/^(\d)\1+$/.test(n) || '0123456789'.includes(n) || '9876543210'.includes(n)) return { error: 'Ин рақам қалбакӣ аст' };
    if (!TJ_CODES.has(n.slice(0, 2))) return { error: `Дар Тоҷикистон рамзи «${n.slice(0, 2)}» нест — рақамро санҷед` };
    return { phone: '+' + d };
  }
  if (d.length < 10 || d.length > 15 || d[0] === '0') return { error: PHONE_BAD };
  return { phone: '+' + d };
}

const normPhone = (s) => checkPhone(s).phone || null;
const prettyPhone = (p) => (/^\+992\d{9}$/.test(p || '') ? `+992 ${p.slice(4, 6)} ${p.slice(6, 9)} ${p.slice(9)}` : p || '');

module.exports = { checkPhone, normPhone, prettyPhone, PHONE_BAD };
