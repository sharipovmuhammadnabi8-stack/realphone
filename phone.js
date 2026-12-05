// Санҷиши худкори рақами телефон. Ҳамин код дар public/js/common.js ҳам ҳаст — ҳардуро якхела нигоҳ доред.
// Тоҷикистон: +992 ва 9 рақам (масалан +992 93 123 4567); ду рақами аввал — рамзи оператор.
// Россия / Қазоқистон: +7 ва 10 рақам (масалан +7 916 123 45 67); «8 916 …» ҳам қабул мешавад.
// Рамзҳои Тоҷикистон аз феҳристи e164.com (Tcell, MegaFon, ZET-Mobile, Babilon-M, O-Mobile ва ғ.) ва телефонҳои шаҳрӣ (3x, 44, 47, 48).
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

module.exports = { checkPhone, normPhone, prettyPhone, PHONE_BAD };
