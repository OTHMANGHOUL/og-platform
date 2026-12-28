/* O.G platform: navigation, morphs, search, saved items, cart, requests, filters and forms. State lives in this browser only. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, R = root.dataset.r || '', qs = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const get = (k, d) => { try { return JSON.parse(localStorage[k]) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage[k] = JSON.stringify(v); return true; } catch { return false; } };
  const el = (t, p = {}, ...c) => { const n = document.createElement(t); for (const k in p) k in n && k !== 'list' ? n[k] = p[k] : n.setAttribute(k, p[k]); n.append(...c); return n; };
  const morph = fn => document.startViewTransition && !calm ? document.startViewTransition(fn) : fn();
  const WA = 'https://wa.me/970598214213?text=';

  /* header */
  const theme = $('#theme'), burger = $('#burger'), nav = $('#nav');
  const paint = () => theme.setAttribute('aria-pressed', root.dataset.theme === 'dark'); paint();
  theme.onclick = () => morph(() => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.ogTheme = root.dataset.theme; } catch {} paint(); });
  const menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.onclick = () => menu(!nav.classList.contains('open'));
  let tt; const toast = (msg, href, label) => { let t = $('.toast'); if (!t) { t = el('div', { className: 'toast', role: 'status' }); document.body.append(t); } t.replaceChildren(msg + ' ', ...(href ? [el('a', { href, textContent: label })] : [])); requestAnimationFrame(() => t.classList.add('on')); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 4000); };

  /* morph: the clicked picture becomes the next page's lead picture */
  document.addEventListener('click', e => {
    const a = e.target.closest('.card a[href], .scene li a, .styles a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.target) return;
    const im = $('img', a); if (!im) return; $$('img').forEach(i => i.style.viewTransitionName = i === im ? 'hero' : i.classList.contains('vt') ? 'none' : '');
  });

  /* cart */
  const cart = () => get('ogCart', []), count = () => { const n = cart().reduce((s, x) => s + x.q, 0); $('#cc').textContent = n || ''; };
  const add = it => { const c = cart(), same = c.find(x => x.id === it.id && JSON.stringify(x.o) === JSON.stringify(it.o)); if (same) same.q = Math.min(99, same.q + it.q); else c.push(it); if (!put('ogCart', c)) return toast('تعذّر الحفظ في هذا المتصفح.'); count(); toast('أضيفت إلى السلة.', R + 'cart.html', 'افتح السلة'); };
  window.OG = { add, el, $, $$, qs, R, toast }; count();
  const buy = $('#buy');
  if (buy) {
    let n = 1; $$('[data-q]', buy).forEach(b => b.onclick = () => { n = Math.min(99, Math.max(1, n + +b.dataset.q)); $('#qn').textContent = n; });
    buy.onsubmit = e => { e.preventDefault(); add({ id: buy.dataset.id, n: buy.dataset.n, q: n, i: `img/shop/${buy.dataset.id}-s.webp`, u: `p/${buy.dataset.id}.html`, o: [...new FormData(buy)].filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim() + (k === 'الخامة' ? '' : ' سم')]) }); };
  }
  const list = $('#cart'), order = $('#order');
  const drawCart = () => {
    const c = cart(); order.hidden = !c.length;
    if (!c.length) return list.replaceChildren(el('div', { className: 'empty' }, el('p', { textContent: 'السلة فارغة. ابدأ بقطعة من المتجر أو صمّم خزانتك.' }), el('div', { className: 'acts' }, el('a', { className: 'btn', href: 'shop.html', textContent: 'ادخل المتجر' }), el('a', { className: 'btn line', href: 'design.html', textContent: 'صمّم بنفسك' }))));
    list.replaceChildren(...c.map((x, i) => {
      const set = q => { const k = cart(); if (q < 1) k.splice(i, 1); else k[i].q = Math.min(99, q); put('ogCart', k); count(); morph(drawCart); };
      const b = (t, l, q) => el('button', { type: 'button', className: 'icon', textContent: t, 'aria-label': l + ' ' + x.n, onclick: () => set(q) });
      return el('article', { className: 'line-item' }, el('img', { src: x.i, alt: '' }), el('div', {}, el('h2', {}, el('a', { href: x.u, textContent: x.n })), ...x.o.map(([k, v]) => el('p', { textContent: `${k}: ${v}` })), el('button', { type: 'button', className: 'link', textContent: 'احذف', 'aria-label': 'احذف ' + x.n, onclick: () => set(0) })), el('span', { className: 'qty' }, b('−', 'أنقص', x.q - 1), el('b', { textContent: x.q }), b('+', 'زد', x.q + 1)));
    }));
  };
  if (list) drawCart();

  /* saved */
  const saved = () => get('ogSaved', []);
  const hearts = () => { const s = saved().map(x => x.u); $$('[data-save]').forEach(b => { const on = s.includes(b.dataset.save); b.setAttribute('aria-pressed', on); if (b.classList.contains('btn')) b.textContent = on ? 'محفوظ' : 'احفظ'; }); };
  const shelf = $('#saved'), drawShelf = () => { if (!shelf) return; const s = saved(); shelf.replaceChildren(...(s.length ? s.map(x => { const [p, h] = x.u.split('#'); return el('li', { className: 'card' }, el('a', { href: `${p}.html${h ? '#' + h : ''}` }, el('img', { src: `img/${x.i}.webp`, alt: '' }), el('strong', { textContent: x.t })), el('button', { className: 'link', type: 'button', textContent: 'أزل من المحفوظات', 'data-save': x.u })); }) : [el('li', { className: 'empty' }, 'لا محفوظات بعد. اضغط القلب على أي قطعة أو مشروع.')])); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-save]'); if (!b) return; const s = saved(), i = s.findIndex(x => x.u === b.dataset.save);
    if (i < 0) s.unshift({ u: b.dataset.save, t: b.dataset.t, i: b.dataset.i }); else s.splice(i, 1);
    if (!put('ogSaved', s)) return toast('تعذّر الحفظ في هذا المتصفح.'); hearts(); drawShelf(); toast(i < 0 ? 'حُفظت في حسابك.' : 'أزيلت من المحفوظات.', R + 'account.html', 'حسابي');
  });
  hearts(); drawShelf(); addEventListener('pageshow', e => { if (e.persisted) { hearts(); count(); drawShelf(); if (list) drawCart(); } });
  $$('[data-share]').forEach(b => b.onclick = async () => { const [p, h] = b.dataset.share.split('#'), url = new URL(`${R}${p}.html#${h}`, location.href).href; try { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); toast('نُسخ الرابط.'); } } catch (x) { if (x.name !== 'AbortError') toast('تعذّرت المشاركة من هذا المتصفح.'); } });

  /* requests kept on this device */
  const reqs = $('#reqs');
  const drawReqs = () => { const r = get('ogReqs', []); reqs.replaceChildren(...(r.length ? r.map((x, i) => el('article', { className: 'post' }, el('small', { textContent: `${x.d}، رسالة مجهّزة` }), el('h3', { textContent: x.t }), el('p', { textContent: x.m.split('\n').slice(1).join('، ') }), el('div', { className: 'acts' }, el('a', { className: 'btn line', href: WA + encodeURIComponent(x.m), target: '_blank', rel: 'noopener', textContent: 'افتح الرسالة مجددًا' }), el('button', { className: 'link', type: 'button', textContent: 'احذف', onclick: () => { r.splice(i, 1); put('ogReqs', r); drawReqs(); } })))) : [el('p', { className: 'empty' }, 'لا طلبات بعد. ', el('a', { href: 'requests.html', textContent: 'اكتب أول طلب' }))])); };
  if (reqs) drawReqs();

  /* filters: chips, search, room, sort. Cards glide to their new places. */
  const grid = $('[data-filter]');
  if (grid) {
    const items = [...grid.children], chips = $$('.chip[data-f]'), q = $('#q'), room = $('#room'), sort = $('#sort'); let c = qs.get('c') || '';
    if (!chips.some(b => b.dataset.f === c)) c = '';
    const norm = s => s.replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
    const apply = () => {
      const t = norm(q?.value.trim() || ''), s = saved().map(x => x.u); let n = 0;
      items.forEach(li => { const ok = (!c || li.dataset.c === c) && (!room?.value || li.dataset.r === room.value) && (!t || norm(li.dataset.n || '').includes(t)); li.hidden = !ok; n += ok; });
      if (sort) { const o = [...items]; if (sort.value === 'az') o.sort((a, b) => a.dataset.n.localeCompare(b.dataset.n, 'ar')); if (sort.value === 'saved') o.sort((a, b) => s.includes('p/' + b.dataset.id) - s.includes('p/' + a.dataset.id)); grid.append(...o); }
      if ($('#num')) $('#num').textContent = `المعروض ${n} من ${items.length}`; if ($('#none')) $('#none').hidden = n > 0;
      chips.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === c));
    };
    const glide = () => { if (calm || !document.startViewTransition || grid.tagName !== 'UL') return apply(); items.forEach((li, i) => li.style.viewTransitionName = 'g' + i); document.startViewTransition(apply).finished.finally(() => items.forEach(li => li.style.viewTransitionName = '')); };
    chips.forEach(b => b.onclick = () => { c = b.dataset.f; const u = new URL(location.href); c ? u.searchParams.set('c', c) : u.searchParams.delete('c'); history.replaceState(null, '', u); glide(); });
    q?.addEventListener('input', apply); room?.addEventListener('change', glide); sort?.addEventListener('change', glide); apply();
  }

  /* hotspots inside pictures */
  let tip, from; const shut = () => { tip?.remove(); from?.setAttribute('aria-expanded', 'false'); tip = from = null; };
  $$('.spot').forEach(b => b.onclick = () => {
    if (from === b) return shut(); shut(); from = b; b.setAttribute('aria-expanded', 'true'); const x = parseFloat(b.style.left), y = parseFloat(b.style.top), box = b.parentElement;
    tip = el('div', { className: 'tip', role: 'status' }, el('strong', { textContent: b.dataset.t }), el('p', { textContent: b.dataset.d }), ...(b.dataset.u ? [el('a', { href: `${R}${b.dataset.u}.html`, textContent: 'افتح القطعة' })] : []));
    b.after(tip); const w = tip.offsetWidth, h = tip.offsetHeight, W = box.clientWidth, H = box.clientHeight; tip.style.left = Math.min(W - w - 8, Math.max(8, W * x / 100 - w / 2)) + 'px'; const py = H * y / 100; tip.style.top = (py + 28 + h < H ? py + 28 : Math.max(8, py - h - 28)) + 'px';
  });
  document.addEventListener('click', e => { if (tip && !e.target.closest('.spot, .tip')) shut(); });

  /* full-size gallery */
  const shots = $$('.gal img');
  if (shots.length) {
    const im = el('img', { alt: '' }), n = el('span'), d = el('dialog', { id: 'view', 'aria-label': 'عرض اللقطات' }, el('div', { className: 'vbar' }, n, el('button', { type: 'button', className: 'btn line', textContent: 'إغلاق', onclick: () => d.close() })), im, el('div', { className: 'vbar' }, el('button', { type: 'button', className: 'btn line', textContent: 'السابقة', onclick: () => go(-1) }), el('button', { type: 'button', className: 'btn line', textContent: 'التالية', onclick: () => go(1) }))); let i = 0, sx = 0;
    const show = () => { im.src = shots[i].src; im.alt = shots[i].alt; n.textContent = `${i + 1} من ${shots.length}`; }, go = k => { i = (i + k + shots.length) % shots.length; morph(show); };
    document.body.append(d); d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(1); if (e.key === 'ArrowRight') go(-1); }); im.onpointerdown = e => { sx = e.clientX; e.preventDefault(); }; im.onpointerup = e => { const k = e.clientX - sx; if (Math.abs(k) > 40) go(k > 0 ? 1 : -1); };
    shots.forEach((s, k) => { const b = el('button', { type: 'button', className: 'shot', 'aria-label': 'كبّر ' + s.alt, onclick: () => { i = k; show(); d.showModal(); } }); s.replaceWith(b); b.append(s); });
  }

  /* search everything */
  let index; const norm = s => s.replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
  const input = el('input', { type: 'search', placeholder: 'ابحث عن قطعة أو مشروع أو نصيحة', 'aria-label': 'ابحث في المنصة' }), hits = el('div', { id: 'hits', role: 'region', 'aria-label': 'النتائج' }), find = el('dialog', { id: 'find', 'aria-label': 'بحث' }, el('div', { className: 'in' }, input, el('button', { type: 'button', className: 'btn line', textContent: 'إغلاق', onclick: () => find.close() })), hits);
  document.body.append(find);
  const look = () => {
    if (!index) return; const w = norm(input.value).split(/\s+/).filter(Boolean);
    const r = w.length ? index.map(x => { const t = norm(x[0]), a = norm(x.join(' ')); return [w.every(k => a.includes(k)) ? w.filter(k => t.includes(k)).length + 1 : 0, x]; }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 30).map(x => x[1]) : index.filter((x, i) => i % 23 === 0);
    hits.replaceChildren(...(r.length ? r.map(x => { const [p, h] = x[2].split('#'); return el('a', { href: `${R}${p}.html${h ? '#' + h : ''}` }, el('img', { src: `${R}img/${x[3]}.webp`, alt: '', loading: 'lazy' }), el('strong', { textContent: x[0] }), el('small', { textContent: x[1] })); }) : [el('p', { className: 'empty', textContent: 'لا نتائج. جرّب كلمة أقصر مثل: رخام أو سرير.' })]));
  };
  const openFind = async () => { if (find.open) return; find.showModal(); input.focus(); if (!index) { hits.textContent = 'جارٍ التحميل'; try { index = await (await fetch(R + 'search.json')).json(); } catch { hits.textContent = 'تعذّر تحميل البحث. حدّث الصفحة وحاول مجددًا.'; return; } } look(); };
  input.oninput = look; hits.onclick = e => { if (e.target.closest('a')) find.close(); }; find.onclick = e => { if (e.target === find) find.close(); }; $('#search').onclick = openFind;
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); openFind(); } if (e.key === 'Escape') { shut(); if (nav.classList.contains('open')) { menu(false); burger.focus(); } } });

  /* house rooms and quiet videos */
  const rooms = $$('.house a'); rooms.forEach(a => ['pointerenter', 'focus'].forEach(v => a.addEventListener(v, () => rooms.forEach(x => x.classList.toggle('lit', x === a)))));
  if (!calm) $$('video').forEach(v => new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => {}) : v.pause(), { threshold: .4 }).observe(v));

  /* forms prepare a WhatsApp message; the visitor sends it */
  const choose = v => { if (v) $$('input[type=radio]').forEach(r => { if (r.value === v) r.checked = true; }); };
  choose(qs.get('service')); choose(qs.get('t')); if (qs.get('ref') && $('#ref')) $('#ref').value = qs.get('ref');
  $$('form[data-wa]').forEach(f => {
    f.noValidate = true;
    f.onsubmit = e => {
      e.preventDefault(); const err = $('.err', f), name = $('#name', f), space = f.elements['المساحة'];
      const bad = [...$$('[data-need]', f).map(x => [x, x.dataset.need]), [name, 'اكتب اسمك حتى نعرف مع من نتحدث.']]; $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
      let miss = space && !space.value ? [$('input', f), 'اختر نوع المساحة أولًا.'] : bad.find(([x]) => !x.value.trim()); err.hidden = !miss;
      if (miss) { err.textContent = miss[1]; if (miss[0].type !== 'radio') miss[0].setAttribute('aria-invalid', 'true'); miss[0].focus(); return; }
      const rows = [...new FormData(f)].filter(([k, v]) => v.trim() && (k !== 'العملة' || f.elements['الميزانية من'].value || f.elements['الميزانية إلى'].value)).map(([k, v]) => `${k}: ${v.trim()}`), items = f === order ? cart().map((x, i) => `${i + 1}. ${x.n}، العدد ${x.q}${x.o.length ? '، ' + x.o.map(o => o.join(': ')).join('، ') : ''}`) : [], m = [f.dataset.wa, ...items, ...rows].join('\n');
      if (f === order || 'keep' in f.dataset) { const r = get('ogReqs', []); r.unshift({ t: f.elements['العنوان']?.value.trim() || f.dataset.wa, m, d: new Date().toLocaleDateString('ar-PS-u-nu-latn') }); put('ogReqs', r.slice(0, 30)); }
      open(WA + encodeURIComponent(m), '_blank', 'noopener'); toast('الرسالة جاهزة في واتساب. راجعها ثم أرسلها.');
    };
  });
})();
