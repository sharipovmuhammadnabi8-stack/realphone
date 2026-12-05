// =========================================================
// AI-ёрдамчӣ: тугмаи «Пурсед аз AI» ва равзанаи чат.
// Танҳо вақте бор мешавад, ки сервер AI-ро фаъол кардааст (common.js → initAI).
// Ҷавоб тадриҷан (stream) меояд; [[p:ID]] дар ҷавоб → корти маҳсулот бо расм, нарх ва «Ба сабад».
// =========================================================
(() => {
  if (document.querySelector('.ai-fab')) return;
  const KEY = 'rp-ai';
  let msgs = [];
  try { msgs = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.filter((m) => !m.error).slice(-30))); } catch {} };
  let busy = false, ctrl = null;

  const SUGGEST = ['Телефони хуб то 3000 смн', 'Камераи беҳтарин кадом аст?', 'iPhone-и Б/У доред?', 'Расонидан ва пардохт чӣ тавр?'];

  document.body.insertAdjacentHTML('beforeend', `
    <button class="ai-fab" type="button" aria-haspopup="dialog" aria-expanded="false">${icon('sparkle', 22)}<span>Пурсед аз AI</span></button>
    <section class="ai-panel" role="dialog" aria-modal="false" aria-label="RealPhone AI" hidden>
      <header class="ai-head">
        <span class="ai-ava">${icon('sparkle', 20)}</span>
        <div class="ai-title"><b>RealPhone AI</b><small><i></i>Ёрдамчии шумо · 24/7</small></div>
        <button type="button" class="ai-icon" data-ai="clear" title="Чати нав">${icon('refresh', 18)}</button>
        <button type="button" class="ai-icon" data-ai="close" title="Пӯшидан">${icon('x', 20)}</button>
      </header>
      <div class="ai-body" aria-live="polite"></div>
      <form class="ai-form">
        <textarea rows="1" maxlength="1500" placeholder="Саволатонро нависед..." aria-label="Савол"></textarea>
        <button type="submit" class="ai-send" aria-label="Фиристодан">${icon('send', 19)}</button>
      </form>
      <div class="ai-note">AI метавонад хато кунад — нарх ва мавҷудиятро дар саҳифаи маҳсулот санҷед.</div>
    </section>`);

  const fab = document.querySelector('.ai-fab');
  const panel = document.querySelector('.ai-panel');
  const body = panel.querySelector('.ai-body');
  const form = panel.querySelector('.ai-form');
  const input = form.querySelector('textarea');

  // ---------- Кушодан / пӯшидан ----------
  const open = (on) => {
    panel.hidden = !on;
    fab.classList.toggle('hide', on);
    fab.setAttribute('aria-expanded', on);
    document.documentElement.classList.toggle('ai-open', on);
    if (on) { render(); body.scrollTop = body.scrollHeight; if (matchMedia('(min-width: 721px)').matches) input.focus(); }
  };
  fab.onclick = () => open(true);
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ai]');
    if (b && b.dataset.ai === 'close') open(false);
    if (b && b.dataset.ai === 'clear') { if (ctrl) ctrl.abort(); msgs = []; busy = false; save(); render(); input.focus(); }
    const s = e.target.closest('[data-ask]');
    if (s) ask(s.textContent.trim());
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) open(false); });

  // ---------- Матни ҷавоб → HTML ----------
  // **ғафс**, рӯйхати «- », сархати холӣ → банди нав, [[p:ID]] → корт
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  function format(text, streaming) {
    let t = String(text || '');
    if (streaming) t = t.replace(/\[(\[(p(:\d*)?)?)?$|\[\[p:\d+\]?$/, ''); // теги нопурра дар охир
    const parts = t.split(/\[\[p:(\d+)\]\]/);
    let html = '';
    parts.forEach((part, i) => {
      if (i % 2) { html += card(Number(part)); return; }
      const blocks = part.split(/\n{2,}/);
      for (const blk of blocks) {
        const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
        if (!lines.length) continue;
        let list = [], para = [];
        const flush = () => {
          if (para.length) html += `<p>${para.map(inline).join('<br>')}</p>`;
          if (list.length) html += `<ul>${list.map((l) => `<li>${inline(l)}</li>`).join('')}</ul>`;
          para = []; list = [];
        };
        for (const l of lines) {
          const m = l.match(/^[-•*]\s+(.*)$/);
          if (m) { if (para.length) { html += `<p>${para.map(inline).join('<br>')}</p>`; para = []; } list.push(m[1]); }
          else { if (list.length) { html += `<ul>${list.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`; list = []; } para.push(l); }
        }
        flush();
      }
    });
    return html;
  }

  // ---------- Корти маҳсулот (маълумот аз /api/products/:id, як бор) ----------
  const loading = new Map();
  function card(id) {
    const p = PRODUCTS[id];
    if (!p) {
      if (!loading.has(id)) loading.set(id, api('/api/products/' + id).then((x) => { PRODUCTS[x.id] = x; }).catch(() => { PRODUCTS[id] = { missing: true }; }).finally(() => render()));
      return `<div class="ai-card skel"></div>`;
    }
    if (p.missing) return '';
    const sale = discount(p);
    return `<div class="ai-card">
      <a class="ai-card-img" href="product.html?id=${p.id}"><img src="${phoneImg(p)}" alt="" loading="lazy"></a>
      <div class="ai-card-body">
        <a class="ai-card-name" href="product.html?id=${p.id}">${esc(p.name)}</a>
        <div class="price"><b>${money(p.price)}</b>${sale ? `<s>${money(p.old_price)}</s>` : ''}${p.condition === 'used' ? '<span class="ai-tag">Б/У</span>' : ''}</div>
        <button type="button" class="btn btn-dark ai-add" data-add="${p.id}" ${p.stock > 0 ? '' : 'disabled'}>${icon('cart', 15)} ${p.stock > 0 ? 'Ба сабад' : 'Тамом шуд'}</button>
      </div></div>`;
  }

  // ---------- Нишон додан ----------
  // Танҳо паёмҳои тағйирёфта иваз мешаванд (ҳангоми stream — фақат охирин), то чат намилтад ва расмҳо аз нав бор нашаванд
  let raf = 0, shown = [];
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
  function render() {
    if (panel.hidden) return;
    const nearEnd = body.scrollHeight - body.scrollTop - body.clientHeight < 80;
    const items = [`<div class="ai-msg bot"><p>Салом! Ман ёрдамчии AI-и RealPhone ҳастам. Бигӯед, чӣ гуна телефон меҷӯед — буҷа, камера, батарея ё бренд — ман аз мағоза беҳтаринашро пешниҳод мекунам.</p></div>`];
    if (!msgs.length) items.push(`<div class="ai-suggest">${SUGGEST.map((s) => `<button type="button" data-ask>${s}</button>`).join('')}</div>`);
    msgs.forEach((m, i) => {
      const last = i === msgs.length - 1;
      if (m.role === 'user') items.push(`<div class="ai-msg me" data-no-i18n>${esc(m.content).replace(/\n/g, '<br>')}</div>`);
      else if (m.error) items.push(`<div class="ai-msg bot err">${m.content ? `<div data-no-i18n>${format(m.content)}</div>` : ''}<p>${esc(m.error)}</p></div>`);
      else if (!m.content && busy && last) items.push(`<div class="ai-msg bot typing"><i></i><i></i><i></i></div>`);
      else items.push(`<div class="ai-msg bot" data-no-i18n>${format(m.content, busy && last)}</div>`);
    });
    const tmp = document.createElement('div');
    items.forEach((html, i) => {
      if (shown[i] === html && body.children[i]) return;
      tmp.innerHTML = html;
      const el = tmp.firstElementChild;
      if (i >= shown.length) el.classList.add('ai-new'); // танҳо паёми нав бо аниматсия пайдо мешавад
      if (body.children[i]) body.children[i].replaceWith(el); else body.append(el);
    });
    while (body.children.length > items.length) body.lastElementChild.remove();
    shown = items;
    if (nearEnd || busy) body.scrollTop = body.scrollHeight;
    form.querySelector('.ai-send').disabled = busy;
  }

  // ---------- Пурсидан ----------
  async function ask(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true;
    msgs.push({ role: 'user', content: text });
    const a = { role: 'assistant', content: '' };
    msgs.push(a);
    input.value = ''; grow();
    render();
    ctrl = new AbortController();
    const mine = ctrl;
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ lang: window.I18N ? I18N.lang : 'tg', messages: msgs.filter((m) => m !== a && m.content && !m.error).map(({ role, content }) => ({ role, content })) }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Хатогӣ рух дод');
      const reader = res.body.getReader(), dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let n;
        while ((n = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, n).trim(); buf = buf.slice(n + 1);
          if (!line) continue;
          const o = JSON.parse(line);
          if (o.d) { a.content += o.d; later(); }
          if (o.error) throw new Error(o.error);
        }
      }
      if (!a.content) throw new Error('Ҷавоб наомад — боз кӯшиш кунед.');
    } catch (e) {
      if (mine.signal.aborted) return;               // «Чати нав» — ҷавоби кӯҳна лозим нест
      a.error = e.message || 'Пайваст қатъ шуд — боз кӯшиш кунед.';
    }
    busy = false; ctrl = null;
    save(); render();
  }

  // ---------- Майдони навиштан ----------
  const grow = () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; };
  input.addEventListener('input', grow);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); }
  });
  form.onsubmit = (e) => { e.preventDefault(); ask(input.value); };
})();
