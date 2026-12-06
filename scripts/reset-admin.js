// Пароли нав барои админ (агар фаромӯш шуда бошад).
// Истифода: reset-admin.bat-ро ду бор клик кунед ё: npm run reset-admin
// Парол ҳангоми навиштан бо * нишон дода мешавад ва ба ҳеҷ ҷо фиристода намешавад — танҳо рамзгузоришуда дар база.
const readline = require('readline');
const bcrypt = require('bcryptjs');
const db = require('../db');

const tty = !!process.stdin.isTTY;
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: tty });
let hidden = false;
if (tty) {
  // Ҳангоми навиштани парол ба ҷои ҳарфҳо * нишон медиҳем
  rl._writeToOutput = (s) => {
    if (!hidden || /^\r?\n$/.test(s)) return process.stdout.write(s);
    const p = rl.getPrompt();
    process.stdout.write(s.startsWith(p) ? p + '*'.repeat(s.length - p.length) : '*'.repeat(s.length));
  };
}
// Сатрҳо дар навбат (агар якбора оянд, гум намешаванд)
const lines = [];
let waiting = null;
rl.on('line', (l) => { if (waiting) { const w = waiting; waiting = null; w(l); } else lines.push(l); });
let closed = false; // вуруд тамом шуд (масалан, ҳама сатрҳо якбора омаданд)
rl.on('close', () => { closed = true; if (waiting) { console.log('\nБекор шуд.'); process.exit(1); } });
const ask = (q, secret = false) => new Promise((resolve) => {
  const done = (a) => { hidden = false; resolve(a.trim()); };
  hidden = false;
  if (closed) process.stdout.write(q); else { rl.setPrompt(q); hidden = secret; rl.prompt(); }
  if (lines.length) done(lines.shift());
  else if (closed) { console.log('\nБекор шуд.'); process.exit(1); } else waiting = done;
});

(async () => {
  await db.ready;
  const admins = await db.all("SELECT id, name, email FROM users WHERE role='admin' ORDER BY id");
  if (!admins.length) { console.log('Дар база админ нест.'); process.exit(1); }
  console.log('\nАдминҳо: ' + admins.map((a) => `${a.email} (${a.name})`).join(', '));
  const email = (await ask(`Email [${admins[0].email}]: `)).toLowerCase() || admins[0].email;
  const admin = admins.find((a) => a.email === email);
  if (!admin) { console.log('Ин email админ нест.'); process.exit(1); }
  const p1 = await ask('Пароли нав (на камтар аз 8 аломат): ', true);
  if (p1.length < 8) { console.log('\nПарол кӯтоҳ аст — на камтар аз 8 аломат.'); process.exit(1); }
  const p2 = await ask('Боз як бор ҳамон парол: ', true);
  if (p1 !== p2) { console.log('\nПаролҳо якхела нестанд — аз нав кӯшиш кунед.'); process.exit(1); }
  await db.run('UPDATE users SET password=? WHERE id=?', await bcrypt.hash(p1, 10), admin.id);
  console.log(`\n✔ Пароли ${admin.email} нав шуд. Акнун дар /admin.html бо ҳамин email ва пароли нав ворид шавед.`);
  process.exit(0);
})().catch((e) => { console.error('\nХато:', e.message); process.exit(1); });
