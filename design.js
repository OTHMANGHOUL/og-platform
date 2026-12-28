/* Wardrobe and kitchen designer. All measures in centimetres. */
(() => {
  const { $, $$, el, add, qs } = window.OG, demo = $('#demo'), cv = $('#gl'), f = $('#dz'); if (!demo && !cv) return;
  const tint = (h, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.max(0, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
  const INS = { hang: 'تعليق طويل', double: 'تعليق مزدوج', shelf: 'رفوف', draw: 'أدراج ورفوف' }, CL = ['#d8cfc0', '#8b7a66', '#4d533f', '#33342f', '#b79d80'];
  const make = s => {
    const B = [], { w, h, d } = s, sideLen = s.shape === 'مستقيم' ? 0 : Math.max(40, s.s - d), U = s.shape === 'حرف U', col = s.color, dark = tint(col, .74), inn = tint(col, 1.14), T = 2;
    const place = k => k === 'm' ? (u, y, v, a, b, c, ...r) => B.push([u, y, v, a, b, c, ...r]) : k === 'l' ? (u, y, v, a, b, c, ...r) => B.push([v, y, d + u, c, b, a, ...r]) : (u, y, v, a, b, c, ...r) => B.push([w - v - c, y, d + u, c, b, a, ...r]);
    const runs = [['m', w, U ? d : 0, sideLen ? d : 0]]; if (sideLen) runs.push(['l', sideLen, 0, 0]); if (U) runs.push(['r', sideLen, 0, 0]);
    let mods = 0, main = 0, run = w + sideLen * (U ? 2 : 1), isl = 0;
    if (s.type === 'خزانة') {
      runs.forEach(([k, L]) => {
        const p = place(k), n = Math.max(1, Math.round(L / 80)), W = L / n; if (k === 'm') main = n; mods += n;
        for (let i = 0; i < n; i++) {
          const u = i * W, kind = k === 'm' ? s.bays[i] || 'hang' : ['shelf', 'double', 'draw', 'hang'][i % 4], y0 = 8, iw = W - 2 * T;
          p(u, 0, 4, W, 8, d - 6, tint(col, .5)); p(u, y0, 0, T, h - y0, d, col); p(u + W - T, y0, 0, T, h - y0, d, col); p(u + T, y0, 0, iw, T, d, inn); p(u + T, h - T, 0, iw, T, d, col); p(u + T, y0 + T, 0, iw, h - y0 - 2 * T, 1, dark);
          const shelf = y => p(u + T, y, 1, iw, T, d - 6, inn), rail = (y, len) => { p(u + T, y, d / 2 - 1, iw, 2, 2, '#1f1f1c'); const m = Math.floor(iw / 9); for (let j = 1; j < m; j++) p(u + T + j * iw / m, y - len - (j * 7 % 5) * 2, d / 2 - 17, 3.5, len - 3 + (j * 7 % 5) * 2, 34, CL[(j + i) % 5]); };
          const top = h - 42; shelf(top);
          if (kind === 'hang') rail(top - 9, Math.min(120, top - 40)); 
          if (kind === 'double') { const mid = (top + y0) / 2; shelf(mid); rail(top - 8, Math.min(74, top - mid - 18)); rail(mid - 8, Math.min(74, mid - y0 - 18)); }
          if (kind === 'shelf') { const m = Math.round((top - y0) / 36); for (let j = 1; j < m; j++) shelf(y0 + (top - y0) * j / m); }
          if (kind === 'draw') { for (let j = 0; j < 4; j++) { p(u + T + .5, y0 + T + j * 22, 2, iw - 1, 21, d - 5, tint(col, 1.06)); p(u + W / 2 - 8, y0 + T + j * 22 + 15, d - 3, 16, 1.4, 2, '#1f1f1c'); } shelf(y0 + 92); const m = Math.round((top - y0 - 92) / 38); for (let j = 1; j < m; j++) shelf(y0 + 92 + (top - y0 - 92) * j / m); }
          if (s.door !== 'بدون أبواب') {
            const gl = s.door === 'زجاج', c = gl ? '#8fa09b' : tint(col, 1.03), a = gl ? .26 : 1;
            if (s.door === 'جرّار') p(u + .4, y0, d + (i % 2 ? 0 : 3), W - .8 + (i < n - 1 ? 2 : 0), h - y0, 2.4, i % 2 ? tint(col, .92) : c);
            else for (let j = 0; j < 2; j++) { p(u + j * W / 2 + .4, y0, d, W / 2 - .8, h - y0, 2, c, a); p(u + W / 2 + (j ? 3 : -4.2), h * .42, d + 2, 1.2, 26, 2, '#1f1f1c'); }
          }
        }
      });
    } else {
      const top = s.top === 'رخام فاتح' ? '#ece7dd' : '#3a3936', free = w - (sideLen ? d : 0) - (U ? d : 0), up = Math.max(60, h - 145);
      runs.forEach(([k, L, , off]) => {
        const p = place(k), a = k === 'm' ? off : 0, tall = k === 'm' && !U && L - a >= 240 ? 120 : 0, b = L - (k === 'm' && U ? d : 0) - tall, len = b - a;
        p(0, 8, 0, L - tall, 78, k === 'm' ? d - 3 : d - 3, dark); p(0, 0, 0, L - tall, 8, d - 8, tint(col, .45)); p(0, 86, 0, L - tall, 4, d, top); p(0, 90, 0, L - tall, 55, 1, tint(top, .95));
        const n = Math.max(1, Math.round(len / 60)), W = len / n; mods += n; if (k === 'm') main = n;
        for (let i = 0; i < n; i++) { const u = a + i * W; if (k === 'm' && i === 0) for (let j = 0; j < 3; j++) p(u + .5, 9 + j * 26, d - 3, W - 1, 24.5, 2, col); else p(u + .5, 9, d - 3, W - 1, 76, 2, col); if (k === 'm') { p(u, 145, 0, W, up, 33, dark); p(u + .5, 145.5, 33, W - 1, up - 1, 2, tint(col, 1.08)); } }
        if (k === 'm') { p(a, 143.4, 4, len, 1.4, 26, '#ffe6b0'); if (len > 150) p(a + len * .68 - 28, 90, 10, 56, .9, 42, '#181816'); if (!sideLen) sink(p, a + len * .22, d); }
        if (k === 'l') sink(p, Math.max(30, L * .5), d);
        if (tall) { p(L - 120, 0, 0, 60, h, d, dark); p(L - 119.5, 8, d, 59, 60, 2, col); p(L - 118, 70, d, 56, 56, 2.4, '#1b1b19'); p(L - 118, 128, d, 56, 40, 2.4, '#1b1b19'); p(L - 119.5, 170, d, 59, h - 171, 2, col); p(L - 60, 0, 0, 60, h, d, dark); p(L - 59.5, 8, d, 59, h - 9, 2, tint(col, .96)); p(L - 56, h * .38, d + 2, 1.6, 50, 2.5, '#1f1f1c'); mods += 2; }
      });
      if (s.extra === 'جزيرة') { const max = sideLen ? free - 90 * (U ? 2 : 1) : w * .62; isl = Math.min(240, Math.floor(max / 5) * 5); if (isl < 90) isl = 0; else { const x = sideLen && !U ? w - isl : U ? (w - isl) / 2 : (w - isl) / 2, z = d + 105; B.push([x + 4, 0, z + 4, isl - 8, 8, 72, tint(col, .45)], [x, 8, z, isl, 78, 80, col], [x - 3, 86, z - 3, isl + 6, 5, 86, top]); const m = Math.floor(isl / 60); for (let i = 0; i < m; i++) { const c = x + isl * (i + .5) / m; B.push([c - 17, 62, z + 92, 34, 6, 34, '#b79d80'], [c - 2, 2, z + 107, 4, 60, 4, '#1f1f1c'], [c - 14, 0, z + 95, 28, 2, 28, '#1f1f1c']); } } }
    }
    function sink(p, u, d) { p(u - 27, 90, 12, 54, .8, 38, '#8d8b84'); p(u - 1.5, 90, 6, 3, 30, 3, '#2a2a27'); p(u - 1.5, 118, 6, 3, 2.5, 20, '#2a2a27'); }
    return { B, mods, main, run, isl };
  };
  if (demo) { const b = new window.Box3D(demo); b.pitch = .16; b.set(make({ type: 'خزانة', shape: 'حرف L', w: 320, s: 220, h: 250, d: 60, color: '#7b5a3e', door: 'بدون أبواب', bays: ['double', 'draw', 'hang', 'shelf'] }).B); if (!b.ok) demo.replaceWith(el('p', { textContent: 'متصفحك لا يدعم العرض ثلاثي الأبعاد.' })); return; }
  const box = new window.Box3D(cv), bays = ['double', 'draw', 'hang', 'shelf', 'double', 'hang']; let last, shape = '';
  if (!box.ok) $('.view .note').textContent = 'متصفحك لا يدعم العرض ثلاثي الأبعاد، ويمكنك إكمال المقاسات وإضافتها للسلة.';
  if (qs.get('t') === 'kitchen') f.elements.type.value = 'مطبخ';
  const read = () => ({ type: f.elements.type.value, shape: f.elements.shape.value, w: +$('#r-w').value, s: +$('#r-s').value, h: +$('#r-h').value, d: +$('#r-d').value, door: f.elements.door.value, extra: f.elements.extra.value, top: f.elements.top.value, colorName: f.elements.color.value, color: $('[name=color]:checked').dataset.hex, bays });
  const draw = () => {
    const s = read(), ward = s.type === 'خزانة'; last = make(s); if (shape !== s.shape) { shape = s.shape; box.yaw = s.shape === 'حرف U' ? -.12 : -.55; box.pitch = s.shape === 'حرف U' ? .42 : .26; } box.set(last.B);
    ['w', 's', 'h', 'd'].forEach(k => $('#o-' + k).textContent = s[k] + ' سم'); $('[data-row=s]').hidden = s.shape === 'مستقيم'; $$('[data-only]').forEach(x => x.hidden = x.dataset.only !== s.type);
    const host = $('#bays'); if (ward && host.children.length !== last.main) host.replaceChildren(...Array.from({ length: last.main }, (_, i) => el('label', {}, `وحدة ${i + 1}`, el('select', { onchange: e => { bays[i] = e.target.value; draw(); } }, ...Object.entries(INS).map(([v, t]) => el('option', { value: v, textContent: t, selected: v === (bays[i] || 'hang') }))))));
    $('#sum').replaceChildren(...[['الطول الكلي على الجدران', (last.run / 100).toFixed(2) + ' م'], ['عدد الوحدات', last.mods], ...(ward ? [['مساحة الواجهة', (last.run * s.h / 1e4).toFixed(1) + ' م²']] : [['الجزيرة', last.isl ? last.isl + ' × 80 سم' : s.extra === 'جزيرة' ? 'لا تتسع لها المساحة' : 'بدون']]), ['السعر', 'عند الطلب']].map(([a, b]) => el('li', {}, el('span', { textContent: a }), el('strong', { textContent: b }))));
  };
  f.addEventListener('input', e => { if (e.target.tagName !== 'SELECT') draw(); }); draw();
  f.onsubmit = e => {
    e.preventDefault(); const s = read(), ward = s.type === 'خزانة'; let i = 'img/shop/daw-s.webp';
    if (box.ok) { box.draw(); const c = el('canvas', { width: 240, height: 300 }), g = c.getContext('2d'); g.fillStyle = '#e8e2d8'; g.fillRect(0, 0, 240, 300); const k = 232 / cv.width; g.drawImage(cv, 4, (300 - cv.height * k) / 2, 232, cv.height * k); i = c.toDataURL('image/jpeg', .8); }
    add({ id: 'custom-' + (ward ? 'wardrobe' : 'kitchen'), n: (ward ? 'خزانة' : 'مطبخ') + ' من تصميمك', q: 1, i, u: 'design.html' + (ward ? '' : '?t=kitchen'), o: [['الشكل', s.shape], ['العرض', s.w + ' سم'], ...(s.shape === 'مستقيم' ? [] : [['الجانبي', s.s + ' سم']]), ['الارتفاع', s.h + ' سم'], ['العمق', s.d + ' سم'], ['اللون', s.colorName], ...(ward ? [['الأبواب', s.door], ['التقسيم', Array.from({ length: last.main }, (_, j) => INS[bays[j] || 'hang']).join(' ثم ')]] : [['السطح', s.top], ['الجزيرة', last.isl ? last.isl + ' × 80 سم' : 'بدون']])] });
  };
})();
