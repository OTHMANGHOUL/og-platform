/* Small WebGL box renderer used by the wardrobe and kitchen designer. Units: cm. */
window.Box3D = class {
  constructor(cv) {
    this.cv = cv; const g = this.g = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false }); this.ok = !!g; this.yaw = -.55; this.pitch = .3; this.zoom = 1; if (!g) return;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, pr = this.pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec3 p;attribute vec3 n;attribute vec4 c;uniform mat4 m;varying vec4 v;void main(){float l=length(n)<.1?1.:.66+.34*max(0.,dot(n,normalize(vec3(.45,.9,.7))))+.06*n.z;v=vec4(c.rgb*l,c.a);gl_Position=m*vec4(p,1.);}'));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}')); g.linkProgram(pr); g.useProgram(pr);
    this.um = g.getUniformLocation(pr, 'm'); this.buf = [g.createBuffer(), g.createBuffer(), g.createBuffer()]; g.enable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1, 1);
    let d = null; cv.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY, this.yaw, this.pitch]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!d) return; this.yaw = d[2] + (e.clientX - d[0]) / 160; this.pitch = Math.min(1.35, Math.max(.02, d[3] + (e.clientY - d[1]) / 220)); this.draw(); });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => d = null));
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (k) { e.preventDefault(); this.yaw += k[0]; this.pitch = Math.min(1.35, Math.max(.02, this.pitch + k[1])); this.draw(); } });
    new ResizeObserver(() => this.draw()).observe(cv);
  }
  set(boxes) {
    if (!this.ok) return; const g = this.g, S = [], G = [], L = []; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
    for (const b of boxes) {
      const [x, y, z, w, h, d, col, a = 1] = b, X = x + w, Y = y + h, Z = z + d, c = [...hex(col), a], T = a < 1 ? G : S;
      [[x, X], [y, Y], [z, Z]].forEach(([p, q], i) => { lo[i] = Math.min(lo[i], p); hi[i] = Math.max(hi[i], q); });
      const q = (n, ...v) => [0, 1, 2, 0, 2, 3].forEach(i => T.push(...v[i], ...n, ...c));
      q([0,0,1],[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]); q([0,0,-1],[X,y,z],[x,y,z],[x,Y,z],[X,Y,z]); q([1,0,0],[X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z]); q([-1,0,0],[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]); q([0,1,0],[x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z]); q([0,-1,0],[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
      const e = [.1, .1, .08, .5], ln = (p, r) => L.push(...p, 0, 0, 0, ...e, ...r, 0, 0, 0, ...e), P = [[x,y,z],[X,y,z],[X,y,Z],[x,y,Z],[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]];
      [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([i, j]) => ln(P[i], P[j]));
    }
    this.n = [S, L, G].map((a, i) => { g.bindBuffer(g.ARRAY_BUFFER, this.buf[i]); g.bufferData(g.ARRAY_BUFFER, new Float32Array(a), g.DYNAMIC_DRAW); return a.length / 10; });
    this.mid = lo.map((v, i) => (v + hi[i]) / 2); this.rad = Math.hypot(...lo.map((v, i) => hi[i] - v)) / 2; this.draw();
  }
  draw() {
    if (!this.ok || !this.n) return; const g = this.g, cv = this.cv, r = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth * r | 0, H = cv.clientHeight * r | 0; if (!W) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const as = W / H, fv = 3.4, D = this.rad * fv * .92 / Math.min(1, as) , n = D - this.rad * 1.5, f = D + this.rad * 1.5, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch), [a, b, c] = this.mid;
    const R = [[cy, 0, sy], [sp * sy, cp, -sp * cy], [-cp * sy, sp, cp * cy]], t = R.map(q => -(q[0] * a + q[1] * b + q[2] * c)), A = (f + n) / (n - f), B = 2 * f * n / (n - f), m = [];
    for (let j = 0; j < 3; j++) m.push(R[0][j] * fv / as, R[1][j] * fv, R[2][j] * A, -R[2][j]); m.push(t[0] * fv / as, t[1] * fv, (t[2] - D) * A + B, -(t[2] - D)); g.uniformMatrix4fv(this.um, false, new Float32Array(m));
    [0, 1, 2].forEach(i => { if (!this.n[i]) return; g.bindBuffer(g.ARRAY_BUFFER, this.buf[i]); ['p', 'n', 'c'].forEach((k, j) => { const l = g.getAttribLocation(this.pr, k); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, j === 2 ? 4 : 3, g.FLOAT, false, 40, j * 12); }); g.depthMask(i !== 2); g.drawArrays(i === 1 ? g.LINES : g.TRIANGLES, 0, this.n[i]); }); g.depthMask(true);
  }
};
