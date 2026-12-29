/* Drawings: small SVG builder for geometry figures and function graphs. Colours come from CSS. */
(() => {
const B = window.B, n = v => +(+v).toFixed(1);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
class Fig {
  constructor(w, h) { this.w = w; this.h = h; this.o = [] }
  p(s) { this.o.push(s); return this }
  line(a, b, c = 'fl') { return this.p(`<path class="${c}" d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}"/>`) }
  poly(l, c = 'fp') { return this.p(`<path class="${c}" d="M${l.map(q => n(q[0]) + ' ' + n(q[1])).join('L')}Z"/>`) }
  path(l, c = 'fc') { return this.p(`<path class="${c}" d="M${l.map(q => n(q[0]) + ' ' + n(q[1])).join('L')}"/>`) }
  circ(c, r, k = 'fo') { return this.p(`<circle class="${k}" cx="${n(c[0])}" cy="${n(c[1])}" r="${n(r)}"/>`) }
  ell(c, a, b, k = 'fo') { return this.p(`<ellipse class="${k}" cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(a)}" ry="${n(b)}"/>`) }
  dot(c, k = 'fd') { return this.p(`<circle class="${k}" cx="${n(c[0])}" cy="${n(c[1])}" r="3.4"/>`) }
  raw(d, k = 'fl') { return this.p(`<path class="${k}" d="${d}"/>`) }
  /* label near a point: dx, dy in px */
  t(c, s, dx = 0, dy = 0, k = 'ft') { return this.p(`<text class="${k}" x="${n(c[0] + dx)}" y="${n(c[1] + dy + 5)}">${esc(s)}</text>`) }
  /* angle mark at B between BA and BC, optional label */
  ang(A, V, C, s, r = 20, k = 'fa') {
    let a = Math.atan2(A[1] - V[1], A[0] - V[0]), b = Math.atan2(C[1] - V[1], C[0] - V[0]); let d = b - a; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
    const q = t => [V[0] + r * Math.cos(t), V[1] + r * Math.sin(t)], s1 = q(a), s2 = q(a + d);
    this.p(`<path class="${k}" d="M${n(s1[0])} ${n(s1[1])}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${n(s2[0])} ${n(s2[1])}"/>`);
    if (s) { const m = a + d / 2, R = r + 14; this.t([V[0] + R * Math.cos(m), V[1] + R * Math.sin(m)], s, 0, 0, 'ft fs') } return this;
  }
  /* right angle mark */
  sq(A, V, C, r = 11) { const u = (P) => { const d = Math.hypot(P[0] - V[0], P[1] - V[1]); return [(P[0] - V[0]) / d * r, (P[1] - V[1]) / d * r] }, a = u(A), c = u(C); return this.p(`<path class="fa" d="M${n(V[0] + a[0])} ${n(V[1] + a[1])}L${n(V[0] + a[0] + c[0])} ${n(V[1] + a[1] + c[1])}L${n(V[0] + c[0])} ${n(V[1] + c[1])}"/>`) }
  /* tick marks for equal segments */
  tick(a, b, k = 1) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let i = 0; i < k; i++) { const o = (i - (k - 1) / 2) * 5; this.p(`<path class="fa" d="M${n(m[0] + u[0] * o - u[1] * 5)} ${n(m[1] + u[1] * o + u[0] * 5)}L${n(m[0] + u[0] * o + u[1] * 5)} ${n(m[1] + u[1] * o - u[0] * 5)}"/>`) } return this }
  /* label in the middle of a segment, shifted to the outer side from point O */
  side(a, b, s, O, d = 14) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (O && (m[0] + nx - O[0]) ** 2 + (m[1] + ny - O[1]) ** 2 < (m[0] - O[0]) ** 2 + (m[1] - O[1]) ** 2) { nx = -nx; ny = -ny } return this.t([m[0] + nx * d, m[1] + ny * d], s) }
  toString() { return `<svg class="fig" viewBox="0 0 ${this.w} ${this.h}" style="max-width:${this.w}px" role="img" aria-label="Чертёж">${this.o.join('')}</svg>` }
}
B.fig = (w = 280, h = 180) => new Fig(w, h);

/* triangle with labels: o = {A,B,C names, a,b,c side labels, pts?} */
B.tri = (pts, names = ['A', 'B', 'C'], sides = [], w = 280, h = 180) => {
  const f = B.fig(w, h), [P, Q, R] = pts, O = [(P[0] + Q[0] + R[0]) / 3, (P[1] + Q[1] + R[1]) / 3];
  f.poly(pts); pts.forEach((p, i) => { const d = Math.hypot(p[0] - O[0], p[1] - O[1]) || 1; f.t(p, names[i], (p[0] - O[0]) / d * 13, (p[1] - O[1]) / d * 13, 'ft fv') });
  if (sides[0]) f.side(Q, R, sides[0], O); if (sides[1]) f.side(P, R, sides[1], O); if (sides[2]) f.side(P, Q, sides[2], O);
  f.O = O; return f;
};

/* graph: o = {x:[a,b], y:[a,b], f:[fn or [fn,class]], area:[f,g,a,b], pts:[[x,y,label,dx,dy]], v:[x], w, h, step} */
B.plot = o => {
  const W = o.w || 280, H = o.h || 220, [xa, xb] = o.x, [ya, yb] = o.y, pd = 12;
  const X = x => pd + (x - xa) / (xb - xa) * (W - 2 * pd), Y = y => H - pd - (y - ya) / (yb - ya) * (H - 2 * pd), f = new Fig(W, H);
  const sx = o.step || 1, sy = o.stepy || sx;
  let g = ''; for (let x = Math.ceil(xa / sx) * sx; x <= xb + 1e-9; x += sx) g += `M${n(X(x))} ${n(Y(ya))}V${n(Y(yb))}`; for (let y = Math.ceil(ya / sy) * sy; y <= yb + 1e-9; y += sy) g += `M${n(X(xa))} ${n(Y(y))}H${n(X(xb))}`;
  f.raw(g, 'fg');
  if (o.area) { const [p, q, a, b] = o.area, u = [], v = []; for (let i = 0; i <= 60; i++) { const x = a + (b - a) * i / 60; u.push([X(x), Y(p(x))]); v.unshift([X(x), Y(q(x))]) } f.poly(u.concat(v), 'fz') }
  const y0 = ya <= 0 && yb >= 0, x0 = xa <= 0 && xb >= 0;
  if (y0) f.raw(`M${n(X(xa))} ${n(Y(0))}H${n(X(xb))}m-6 -4l6 4l-6 4`, 'fx'); if (x0) f.raw(`M${n(X(0))} ${n(Y(ya))}V${n(Y(yb))}m-4 6l4 -6l4 6`, 'fx');
  if (y0) f.t([X(xb), Y(0)], 'x', -3, 13, 'ft fv'); if (x0) f.t([X(0), Y(yb)], 'y', 11, 4, 'ft fv');
  if (o.num !== false) { if (y0 && xa <= sx && xb >= sx) f.t([X(sx), Y(0)], String(sx).replace('.', ','), 0, 11, 'ft fn'); if (x0 && ya <= sy && yb >= sy) f.t([X(0), Y(sy)], String(sy).replace('.', ','), -9, 0, 'ft fn') }
  (o.xt || []).forEach(([x, s]) => f.t([X(x), Y(0)], s, 0, 12, 'ft fn'));
  (o.v || []).forEach(x => f.raw(`M${n(X(x))} ${n(Y(ya))}V${n(Y(yb))}`, 'fh'));
  (o.f || []).forEach(e => {
    const [fn, k] = Array.isArray(e) ? e : [e, 'fc']; let d = '', up = true;
    for (let i = 0; i <= 240; i++) { const x = xa + (xb - xa) * i / 240, y = fn(x); if (!isFinite(y) || y > yb + (yb - ya) * .02 || y < ya - (yb - ya) * .02) { up = true; continue } d += (up ? 'M' : 'L') + n(X(x)) + ' ' + n(Y(y)); up = false }
    if (d) f.raw(d, k);
  });
  (o.pts || []).forEach(([x, y, s, dx, dy, k]) => { f.dot([X(x), Y(y)], k || 'fd'); if (s) f.t([X(x), Y(y)], s, dx == null ? 12 : dx, dy == null ? -10 : dy, 'ft fs') });
  f.X = X; f.Y = Y; return f;
};

/* cabinet projection for solids: x right, y depth, z up */
B.pr = (ox, oy, k = 1) => (x, y, z) => [ox + (x + y * .46) * k, oy - (z + y * .36) * k];
})();
