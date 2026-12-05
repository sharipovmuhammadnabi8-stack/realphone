// Санҷиши рақами телефон. Ҳамин қоида дар public/js/common.js (normPhone) ҳам ҳаст — ҳардуро якхела нигоҳ доред.
// Тоҷикистон: +992 ва 9 рақам (масалан +992 93 123 4567). Рақами хориҷӣ — танҳо бо «+» ва 10–15 рақам.
// Танҳо шакл санҷида мешавад; рақами воқеӣ будан — бо тасдиқ дар Telegram (telegram.js).
function normPhone(s) {
  let d = String(s ?? '').trim();
  if (!/^\+?[\d\s().-]{7,25}$/.test(d)) return null;
  const plus = d.startsWith('+');
  d = d.replace(/\D/g, '');
  if (!plus && d.startsWith('00')) d = d.slice(2);  // 00992…
  if (!plus && d.length === 9) d = '992' + d;       // 93 123 4567
  if (d.startsWith('992')) {
    const n = d.slice(3);
    if (n.length !== 9) return null;
    if (/^(\d)\1+$/.test(n)) return null;                                     // 000000000, 777777777
    if ('0123456789'.includes(n) || '9876543210'.includes(n)) return null;    // 123456789, 987654321
    return '+' + d;
  }
  if (!plus || d.length < 10 || d.length > 15 || d[0] === '0') return null;
  return '+' + d;
}

const prettyPhone = (p) => (/^\+992\d{9}$/.test(p || '') ? `+992 ${p.slice(4, 6)} ${p.slice(6, 9)} ${p.slice(9)}` : p || '');

const PHONE_BAD = 'Рақами телефон нодуруст аст. Намуна: +992 93 123 4567';

module.exports = { normPhone, prettyPhone, PHONE_BAD };
