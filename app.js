(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, q = new URLSearchParams(location.search);
  const theme = $('#theme'), burger = $('#burger'), nav = $('#nav');
  const paint = () => theme.setAttribute('aria-pressed', root.dataset.theme === 'dark'); paint();
  theme.onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.ogTheme = root.dataset.theme; } catch {} paint(); };
  const menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.onclick = () => menu(!nav.classList.contains('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });

  // plan: the lit room follows the visitor
  const rooms = $$('.plan a');
  rooms.forEach(a => ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => rooms.forEach(r => r.classList.toggle('on', r === a)))));

  // work
  const dlg = $('#dlg');
  if (dlg) {
    $$('[data-cat].chip').forEach(b => b.onclick = () => {
      $$('.chip[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('#works li').forEach(li => li.hidden = !!b.dataset.cat && li.dataset.cat !== b.dataset.cat);
    });
    const open = id => {
      const p = window.PROJECTS.find(x => x.id === +id); if (!p) return;
      $('#dt').textContent = p.ar; $('#ds').textContent = p.s || p.c;
      $('#da').href = 'start.html?ref=' + encodeURIComponent(p.ar);
      $('#db').hidden = !p.b; if (p.b) $('#db').href = p.b;
      $('#dg').replaceChildren(...p.i.map((s, i) => Object.assign(new Image(), { loading: i < 2 ? 'eager' : 'lazy', src: 'img/' + s, alt: `${p.ar}، لقطة ${i + 1}` })));
      if (!dlg.open) dlg.showModal(); $('.dl-body').scrollTop = 0; history.replaceState(null, '', '#p' + id);
    };
    $$('#works button').forEach(b => b.onclick = () => open(b.dataset.id));
    $('#dx').onclick = () => dlg.close();
    dlg.addEventListener('close', () => history.replaceState(null, '', location.pathname));
    const fromHash = () => { if (/^#p\d+$/.test(location.hash)) open(location.hash.slice(2)); };
    addEventListener('hashchange', fromHash); fromHash();
  }

  // furniture elevation, drawn to scale (cm)
  const draw = $('#draw');
  if (draw) {
    const form = $('form'), v = i => +$('#' + i).value;
    const defaults = { 'خزانة': [240, 240, 60], 'مكتبة': [200, 220, 35], 'وحدة تلفاز': [260, 45, 40], 'طاولة': [200, 75, 100] };
    const render = () => {
      const w = v('w'), h = v('h'), kind = form.elements['القطعة'].value;
      const k = Math.min(500 / (w + 80), 400 / Math.max(h, 175)), W = w * k, H = h * k, x = (640 - W - 75 * k) / 2, y = 450 - H;
      let s = `<line x1="20" x2="620" y1="450" y2="450"/>`;
      if (kind === 'طاولة') s += `<rect class="front" x="${x}" y="${y}" width="${W}" height="${4 * k}"/><rect class="front" x="${x + 8 * k}" y="${y + 4 * k}" width="${6 * k}" height="${H - 4 * k}"/><rect class="front" x="${x + W - 14 * k}" y="${y + 4 * k}" width="${6 * k}" height="${H - 4 * k}"/>`;
      else {
        const n = Math.max(1, Math.round(w / (kind === 'خزانة' ? 50 : 70)));
        s += `<rect class="front" x="${x}" y="${y}" width="${W}" height="${H}"/>`;
        for (let i = 1; i < n; i++) s += `<line x1="${x + W * i / n}" x2="${x + W * i / n}" y1="${y}" y2="${450}"/>`;
        if (kind === 'مكتبة') { const m = Math.max(1, Math.round(h / 36)); for (let i = 1; i < m; i++) s += `<line x1="${x}" x2="${x + W}" y1="${y + H * i / m}" y2="${y + H * i / m}"/>`; }
        if (kind === 'خزانة') for (let i = 0; i < n; i++) { const hx = x + W * (i + (i % 2 ? .1 : .9)) / n; s += `<line x1="${hx}" x2="${hx}" y1="${y + H * .45}" y2="${y + H * .55}"/>`; }
      }
      const mx = x + W + 48 * k, T = 450 - 175 * k; // figure, 175 cm
      s += `<path class="man" d="M${mx} ${T}a${11 * k} ${11 * k} 0 1 1 -.1 0Z M${mx - 20 * k} ${T + 90 * k}V${T + 32 * k}H${mx + 20 * k}V${T + 90 * k} M${mx - 11 * k} ${T + 32 * k}V450 M${mx + 11 * k} ${T + 32 * k}V450 M${mx} ${T + 95 * k}V450"/>`;
      s += `<text x="${x + W / 2}" y="482">${w} سم</text><text x="${x + W / 2}" y="${y - 14}">ارتفاع ${h} سم، عمق ${v('d')} سم</text>`;
      draw.innerHTML = s; ['w', 'h', 'd'].forEach(i => $('#o' + i).textContent = v(i) + ' سم');
    };
    form.addEventListener('input', e => {
      if (e.target.name === 'القطعة') ['w', 'h', 'd'].forEach((i, n) => $('#' + i).value = defaults[e.target.value][n]);
      render();
    }); render();
  }

  const choose = val => $$('input[type=radio]').forEach(r => { if (r.value === val) r.checked = true; });
  if (q.get('service')) choose(q.get('service'));
  if (q.get('ref') && $('#ref')) $('#ref').value = q.get('ref');
  $$('[data-course]').forEach(a => a.addEventListener('click', () => choose(a.dataset.course)));

  // forms only prepare a WhatsApp message; the visitor sends it
  $$('form[data-wa]').forEach(f => {
    f.noValidate = true;
    f.onsubmit = e => {
      e.preventDefault();
      const err = $('.err', f), name = $('#name', f), bad = !name.value.trim();
      const miss = f.elements['المساحة'] && !f.elements['المساحة'].value;
      name.setAttribute('aria-invalid', bad); err.hidden = !(bad || miss);
      if (miss) { err.textContent = 'اختر نوع المساحة أولًا.'; $('input', f).focus(); return; }
      if (bad) { err.textContent = 'اكتب اسمك حتى نعرف مع من نتحدث.'; name.focus(); return; }
      const rows = [...new FormData(f)].filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`);
      open('https://wa.me/970598214213?text=' + encodeURIComponent([f.dataset.wa, ...rows].join('\n')), '_blank', 'noopener');
    };
  });
})();
