// Версияи нави css/js (?v=…) дар ҳамаи саҳифаҳо. Пас аз ҳар тағйири файлҳои css/js иҷро кунед: npm run bump
// Браузерҳо ин файлҳоро як сол дар хотира нигоҳ медоранд (сайт тез кушода мешавад);
// версияи нав онҳоро маҷбур мекунад, ки файли навро гиранд.
const fs = require('fs');
const path = require('path');

const pub = path.join(__dirname, '..', 'public');
const v = Math.floor(Date.now() / 1000);
const files = fs.readdirSync(pub).filter((f) => f.endsWith('.html')).map((f) => path.join(pub, f))
  .concat(path.join(pub, 'js', 'common.js')); // common.js ai-chat.js-ро бо ?v= бор мекунад
let links = 0;
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  const t = s.replace(/(\.(?:css|js)\?v=)\d+/g, (m, a) => { links++; return a + v; });
  if (t !== s) fs.writeFileSync(f, t);
}
console.log(`?v=${v} — ${links} пайванд нав шуд`);
