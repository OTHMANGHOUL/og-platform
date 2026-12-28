/* O.G morph stage: one set of strokes redraws itself from monogram to plan, house, straw stool and window. */
(() => {
  const st = document.querySelector('.stage'); if (!st) return;
  const cv = st.querySelector('canvas'), c = cv.getContext('2d'), pic = st.querySelector('.stage-pic'), steps = [...st.querySelectorAll('.step')], dots = [...st.querySelectorAll('.ticks button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches && localStorage.ogMotion !== 'on';
  const N = 1500, F = 6; // x y z dx dy dz
  const strokes = lines => {
    let L = 0; const ln = lines.map(l => { const d = Math.hypot(l[3] - l[0], l[4] - l[1], l[5] - l[2]); L += d; return d; });
    const o = new Float32Array(N * F), h = L / N; let k = 0, acc = 0;
    for (let i = 0; i < N; i++) {
      const s = (i + .5) * h; while (k < lines.length - 1 && s > acc + ln[k]) acc += ln[k++];
      const l = lines[k], t = Math.min(1, (s - acc) / (ln[k] || 1)), q = h * .56 / (ln[k] || 1);
      for (let j = 0; j < 3; j++) { o[i * F + j] = l[j] + (l[j + 3] - l[j]) * t; o[i * F + 3 + j] = (l[j + 3] - l[j]) * q; }
    } return o;
  };
  const sort = (o, key) => { const id = [...Array(N).keys()].map(i => [key(o, i * F), i]).sort((a, b) => a[0] - b[0]), r = new Float32Array(N * F); id.forEach(([, i], n) => r.set(o.subarray(i * F, i * F + F), n * F)); return r; };
  const ang = (o, i) => Math.atan2(o[i + 1] - o[i + 2], o[i]);
  const box = (x, y, z, w, h, d) => { const X = x + w, Y = y + h, Z = z + d; return [[x,y,z,X,y,z],[X,y,z,X,y,Z],[X,y,Z,x,y,Z],[x,y,Z,x,y,z],[x,Y,z,X,Y,z],[X,Y,z,X,Y,Z],[X,Y,Z,x,Y,Z],[x,Y,Z,x,Y,z],[x,y,z,x,Y,z],[X,y,z,X,Y,z],[X,y,Z,X,Y,Z],[x,y,Z,x,Y,Z]]; };
  const logo = (() => { const S = window.OG_LOGO, n = S.s.length / 4, o = new Float32Array(N * F); for (let i = 0; i < N; i++) { const k = Math.floor(i * n / N) * 4, a = S.s; o.set([a[k], a[k + 1], 0, a[k + 2] * S.half, a[k + 3] * S.half, 0], i * F); } return sort(o, ang); })();
  const H = .46, wall = (x, z, X, Z) => [[x,0,z,X,0,Z],[x,H,z,X,H,Z],[x,0,z,x,H,z],[X,0,Z,X,H,Z]];
  const house = [
    ...wall(-1.15,-.8,1.15,-.8), ...wall(1.15,-.8,1.15,.8), ...wall(-1.15,-.8,-1.15,.8), ...wall(-1.15,.8,-.1,.8), ...wall(.22,.8,1.15,.8),
    ...wall(-1.15,.1,-.75,.1), ...wall(-.45,.1,.35,.1), ...wall(.35,-.8,.35,-.2), ...wall(.35,.1,.35,.3), ...wall(.35,.58,.35,.8), ...wall(.35,.1,.72,.1), ...wall(.98,.1,1.15,.1),
    ...box(-1,0,-.68,.9,.16,.24), ...box(-1,0,-.44,.22,.16,.36), ...box(-.55,0,-.28,.42,.09,.22), ...box(.6,0,-.7,.42,.14,.5), ...box(.6,.14,-.7,.42,.06,.1), ...box(-1.05,0,.24,.2,.2,.46), ...box(-.6,0,.36,.34,.17,.24), ...box(.62,0,.36,.4,.16,.24),
    [-.9,.14,-.8,-.3,.14,-.8],[-.3,.14,-.8,-.3,.36,-.8],[-.3,.36,-.8,-.9,.36,-.8],[-.9,.36,-.8,-.9,.14,-.8],[1.15,.14,-.55,1.15,.14,-.1],[1.15,.36,-.55,1.15,.36,-.1],[1.15,.14,-.55,1.15,.36,-.55],[1.15,.14,-.1,1.15,.36,-.1]];
  const A = sort(strokes(house), (o, i) => Math.atan2(o[i + 2], o[i])), plan = A.slice();
  for (let i = 0; i < N; i++) { plan[i * F + 1] = 0; plan[i * F + 4] = 0; }
  const stool = (() => {
    const l = [], a = .52, t = .5; for (const x of [-a, a]) for (const z of [-a, a]) l.push(...box(x - .05, -.72, z - .05, .1, 1.3, .1));
    for (const y of [-.42, -.08]) for (const s of [-a, a]) l.push([-a,y,s,a,y,s],[-a,y+.05,s,a,y+.05,s],[s,y+.12,-a,s,y+.12,a],[s,y+.17,-a,s,y+.17,a]);
    for (let i = 1; i <= 13; i++) { const r = a * i / 13; l.push([-r,t,-r,r,t,-r],[r,t,-r,r,t,r],[r,t,r,-r,t,r],[-r,t,r,-r,t,-r]); }
    l.push([-a,t,-a,a,t,a],[-a,t,a,a,t,-a]); return sort(strokes(l), (o, i) => Math.atan2(o[i + 2], o[i]));
  })();
  const arch = (() => { const l = []; for (const r of [.62, .68, .8]) { const b = -.98 - (r - .62) * .4; l.push([-r,b,0,-r,.3,0],[r,b,0,r,.3,0],[-r,b,0,r,b,0]); for (let i = 0; i < 40; i++) { const p = Math.PI * i / 40, q = Math.PI * (i + 1) / 40; l.push([Math.cos(p)*r,.3+Math.sin(p)*r,0,Math.cos(q)*r,.3+Math.sin(q)*r,0]); } }
    for (let i = 1; i < 11; i++) { const p = Math.PI * i / 11; l.push([Math.cos(p)*.68,.3+Math.sin(p)*.68,0,Math.cos(p)*.8,.3+Math.sin(p)*.8,0]); } l.push([-.92,-1.06,0,.92,-1.06,0],[-.92,-1.13,0,.92,-1.13,0]); return sort(strokes(l), ang); })();
  const S = [[logo, 0, 0, 1], [plan, 1.5707, 0, 1], [A, .62, -.55, 1], [stool, .42, .6, 1.02], [arch, 0, 0, .92]];
  const E = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, mix = (a, b, t) => a + (b - a) * t;
  let w = 0, h = 0, dpr = 1, p = 0, last = -1, raf = 0, seen = true, intro = calm ? 1 : 0, t0 = 0, tp = 0;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; last = -1; };
  const frame = now => {
    raf = 0; t0 ||= now; const r = st.getBoundingClientRect(), n = S.length; const raw = Math.min(1, Math.max(0, (77 - r.top) / Math.max(1, r.height - cv.clientHeight))) * n;
    const dt = Math.min(400, now - (tp || now - 16)); tp = now; p += (raw - p) * (calm ? 1 : 1 - Math.exp(-dt / 95)); if (Math.abs(raw - p) < .0006) p = raw; if (intro < 1) intro = Math.min(1, (now - t0) / 1500);
    const cur = Math.min(n - 1, Math.floor(p)), nx = Math.min(n - 1, cur + 1), f = cur === n - 1 ? 0 : E(Math.min(1, Math.max(0, (p - cur - .45) / .55)));
    const act = Math.min(n - 1, f > .5 ? nx : cur); if (act !== last) { last = act; steps.forEach((s, i) => { s.classList.toggle('on', i === act); s.inert = i !== act; }); dots.forEach((d, i) => d.setAttribute('aria-current', i === act)); }
    const [a, pa, ya, sa] = S[cur], [b, pb, yb, sb] = S[nx], sway = calm ? 0 : Math.sin(now / 2600) * .16;
    const dy = i => i === 2 || i === 3 ? sway : 0, pt = mix(pa, pb, f), yw = mix(ya + dy(cur), yb + dy(nx), f), wide = w > 900, cx = w * (wide ? .3 : .5), cy = h * (wide ? .52 : .69), sc = Math.min(w * (wide ? .2 : .34), h * (wide ? .36 : .23)) * mix(sa, sb, f);
    const cp = Math.cos(pt), sp = Math.sin(pt), cyw = Math.cos(yw), syw = Math.sin(yw), bow = Math.sin(Math.PI * f), I = E(intro);
    const open = cur === n - 1 ? E(Math.min(1, Math.max(0, (p - cur - .12) / .6))) : 0;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.beginPath();
    if (open < .98) for (let i = 0; i < N; i++) {
      const o = i * F, d = Math.min(1, Math.max(0, f * 1.5 - (i / N) * .5)), g = d * d * (3 - 2 * d); if (i / N > I) break;
      const x = mix(a[o], b[o], g), y = mix(a[o+1], b[o+1], g) + bow * Math.sin(i * 12.9898) * .1, z = mix(a[o+2], b[o+2], g) + bow * Math.cos(i * 7.233) * .1, u = mix(a[o+3], b[o+3], g), v = mix(a[o+4], b[o+4], g), q = mix(a[o+5], b[o+5], g);
      const X = x * cyw + z * syw, Z = -x * syw + z * cyw, Y = y * cp - Z * sp, U = u * cyw + q * syw, Q = -u * syw + q * cyw, V = v * cp - Q * sp;
      c.moveTo(cx + (X - U) * sc, cy - (Y - V) * sc); c.lineTo(cx + (X + U) * sc, cy - (Y + V) * sc);
    }
    c.strokeStyle = getComputedStyle(st).getPropertyValue('--stroke'); c.globalAlpha = 1 - open; c.lineWidth = wide ? 1.5 : 1.15; c.lineCap = 'round'; c.stroke();
    const show = cur === n - 1 ? 1 : nx === n - 1 ? Math.max(0, (f - .75) * 4) : 0, R = .62 * sc, top = cy - .92 * sc, bot = cy + .98 * sc;
    pic.style.opacity = show; pic.style.clipPath = `inset(${mix(top, 0, open)}px ${mix(w - cx - R, 0, open)}px ${mix(h - bot, 0, open)}px ${mix(cx - R, 0, open)}px round ${mix(R, 0, open)}px ${mix(R, 0, open)}px 0 0)`; st.classList.toggle('lit', open > .5);
    if (!(seen && (p !== raw || intro < 1 || !calm))) tp = 0;
    if (seen && (p !== raw || intro < 1 || (!calm && (cur === 2 || cur === 3 || nx === 2)))) kick();
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) kick(); }).observe(st);
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { size(); kick(); });
  dots.forEach((d, i) => d.onclick = () => scrollTo({ top: st.offsetTop - 77 + (st.offsetHeight - cv.clientHeight) * (i + (i === 4 ? .85 : .2)) / S.length, behavior: calm ? 'auto' : 'smooth' }));
  size(); kick();
})();
