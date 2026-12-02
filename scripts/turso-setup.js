// Сохтани базаи Turso барои RealPhone: воридшавӣ тавассути браузер → база → токен → .env
// Истифода: node scripts/turso-setup.js
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const API = 'https://api.turso.tech';
const DB_NAME = 'realphone';
const ENV_FILE = path.join(__dirname, '..', '.env');

function login() {
  return new Promise((resolve, reject) => {
    const state = crypto.randomBytes(16).toString('hex');
    const server = http.createServer((req, res) => {
      const q = new URL(req.url, 'http://localhost').searchParams;
      if (q.get('state') !== state || !q.get('jwt')) { res.writeHead(400); return res.end(); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<body style="font:18px sans-serif;text-align:center;padding:60px">✅ Тайёр! Ин саҳифаро пӯшед ва ба Claude баргардед.</body>');
      server.close();
      resolve(q.get('jwt'));
    });
    server.listen(0, '127.0.0.1', () => {
      const url = `${API}/?port=${server.address().port}&redirect=true&type=cli&state=${state}`;
      console.log('Браузер кушода мешавад. Дар он «Authorize»-ро пахш кунед.');
      exec(`start "" "${url}"`);
    });
    setTimeout(() => { server.close(); reject(new Error('Вақт тамом шуд (5 дақиқа)')); }, 5 * 60 * 1000);
  });
}

async function call(token, method, p, body) {
  // Пайвасти суст: то 5 бор кӯшиш мекунем
  for (let i = 1; ; i++) {
    try { return await callOnce(token, method, p, body); }
    catch (e) {
      if (i >= 5) throw new Error(method + ' ' + p + ': ' + (e.cause && e.cause.code || e.message));
      console.log('… пайваст суст аст, боз кӯшиш (' + i + ')');
      await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
}

async function callOnce(token, method, p, body) {
  const r = await fetch(API + p, { signal: AbortSignal.timeout(30000),
    method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { ok: r.ok, status: r.status, data };
}

(async () => {
  const token = await login();
  console.log('✔ Ворид шудед');

  const orgs = await call(token, 'GET', '/v1/organizations');
  if (!orgs.ok) throw new Error('organizations: ' + orgs.status + ' ' + JSON.stringify(orgs.data));
  const org = (orgs.data.find((o) => o.type === 'personal') || orgs.data[0]).slug;
  console.log('✔ Ташкилот:', org);

  // Гурӯҳ (ҷойгоҳ) — агар набошад, месозем
  const groups = await call(token, 'GET', `/v1/organizations/${org}/groups`);
  let group = groups.ok && groups.data.groups && groups.data.groups[0] && groups.data.groups[0].name;
  if (!group) {
    const locs = await call(token, 'GET', '/v1/locations');
    const ids = Object.keys((locs.data && locs.data.locations) || {});
    const location = ['aws-eu-central-1', 'aws-eu-west-1', 'fra', 'ams'].find((l) => ids.includes(l)) || ids[0];
    const g = await call(token, 'POST', `/v1/organizations/${org}/groups`, { name: 'default', location });
    if (!g.ok && g.status !== 409) throw new Error('group: ' + g.status + ' ' + JSON.stringify(g.data));
    group = 'default';
    console.log('✔ Гурӯҳ сохта шуд:', location);
  } else console.log('✔ Гурӯҳ:', group);

  // База
  let hostname;
  const existing = await call(token, 'GET', `/v1/organizations/${org}/databases/${DB_NAME}`);
  if (existing.ok) {
    hostname = existing.data.database.Hostname;
    console.log('✔ База аллакай ҳаст');
  } else {
    const d = await call(token, 'POST', `/v1/organizations/${org}/databases`, { name: DB_NAME, group });
    if (d.status === 409) hostname = (await call(token, 'GET', `/v1/organizations/${org}/databases/${DB_NAME}`)).data.database.Hostname;
    else if (!d.ok) throw new Error('database: ' + d.status + ' ' + JSON.stringify(d.data));
    else hostname = d.data.database.Hostname;
    console.log('✔ База сохта шуд');
  }

  // Токени база (бе мӯҳлат, хондан ва навиштан)
  const t = await call(token, 'POST', `/v1/organizations/${org}/databases/${DB_NAME}/auth/tokens?expiration=never&authorization=full-access`);
  if (!t.ok) throw new Error('token: ' + t.status + ' ' + JSON.stringify(t.data));

  const url = 'libsql://' + hostname;
  fs.writeFileSync(ENV_FILE, `TURSO_DATABASE_URL=${url}\nTURSO_AUTH_TOKEN=${t.data.jwt}\n`);
  console.log('✔ URL:', url);
  console.log('✔ Токен дар .env нигоҳ дошта шуд (ба GitHub намеравад)');
})().catch((e) => { console.error('✖', e.message); process.exit(1); });
