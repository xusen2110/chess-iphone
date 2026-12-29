/* Bilim core: exact numbers, seeded randomness, TeX helpers, question builder.
   Works without a network and without any AI. */
(() => {
const B = window.B = window.B || {};

/* ---------- randomness: the same id always gives the same task ---------- */
B.hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
B.rng = seed => {
  let a = B.hash(seed) || 1;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  for (let i = 0; i < 5; i++) r();
  r.i = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  r.nz = (lo, hi) => { let v; do v = r.i(lo, hi); while (!v); return v };
  r.pick = l => l[Math.floor(r() * l.length)];
  r.shuf = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l };
  r.some = (l, n) => r.shuf(l).slice(0, n);
  r.yes = (p = .5) => r() < p;
  return r;
};

/* ---------- exact numbers ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a };
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
class Fr {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d } const g = gcd(n, d) || 1; this.n = n / g; this.d = d / g; if (this.n === 0) this.n = 0 }
  add(x) { x = F(x); return new Fr(this.n * x.d + x.n * this.d, this.d * x.d) }
  sub(x) { x = F(x); return new Fr(this.n * x.d - x.n * this.d, this.d * x.d) }
  mul(x) { x = F(x); return new Fr(this.n * x.n, this.d * x.d) }
  div(x) { x = F(x); return new Fr(this.n * x.d, this.d * x.n) }
  pow(k) { return k >= 0 ? new Fr(this.n ** k, this.d ** k) : new Fr(this.d ** -k, this.n ** -k) }
  neg() { return new Fr(-this.n, this.d) }
  get v() { return this.n / this.d }
  get int() { return this.d === 1 }
  get t() { return this.d === 1 ? num(this.n) : (this.n < 0 ? '-' : '') + `\\frac{${num(Math.abs(this.n))}}{${num(this.d)}}` }
  get s() { return this.d === 1 ? String(this.n) : this.n + '/' + this.d }
}
const F = (n, d) => n instanceof Fr ? (d === undefined ? n : n.div(d)) : new Fr(n, d);
const E = (t, v) => ({ t, v });                                   // any expression: TeX + value
const val = x => x == null ? NaN : typeof x === 'number' ? x : typeof x === 'object' ? x.v : NaN;

/* numbers as TeX: 360\,000 and 0{,}25 */
B.point = false;                                                  // SAT pages switch to 0.25 and 360,000
const num = v => { if (!Number.isInteger(v)) return dec(v); const s = String(Math.abs(v)); return (v < 0 ? '-' : '') + (s.length > (B.point ? 3 : 4) ? s.replace(/\B(?=(\d{3})+$)/g, B.point ? '{,}' : '\\,') : s) };
const dec = (v, k = 6) => { const s = String(+v.toFixed(k)); return B.point ? s : s.replace('.', '{,}') };
const tx = v => v == null ? '' : typeof v === 'number' ? num(v) : typeof v === 'object' ? v.t : String(v);

/* c = k²·m, m without squares */
const sqf = c => { let k = 1, m = c; for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i } return [k, m] };
/* q·√c */
const rt = (c, q = 1) => { q = F(q); const [k, m] = sqf(c), f = q.mul(k); if (m === 1 || f.n === 0) return f; const n = Math.abs(f.n), top = (n === 1 ? '' : num(n)) + `\\sqrt{${m}}`; return E((f.n < 0 ? '-' : '') + (f.d === 1 ? top : `\\frac{${top}}{${f.d}}`), f.v * Math.sqrt(m)) };
/* √(p/q) */
const rtf = f => { f = F(f); return rt(f.n * f.d, F(1, f.d)) };
/* q·π */
const pi = q => { q = F(q); if (!q.n) return F(0); const n = Math.abs(q.n), top = (n === 1 ? '' : num(n)) + '\\pi'; return E((q.n < 0 ? '-' : '') + (q.d === 1 ? top : `\\frac{${top}}{${q.d}}`), q.v * Math.PI) };
/* p + q√c */
const su = (p, q, c) => { p = F(p); const b = rt(c, q); if (b instanceof Fr) return p.add(b); if (!p.n) return b; return E(p.t + (b.t[0] === '-' ? ' - ' + b.t.slice(1) : ' + ' + b.t), p.v + b.v) };

/* ---------- TeX sums with correct signs ---------- */
const term = (c, s) => { const f = F(c); if (!f.n) return ''; const a = new Fr(Math.abs(f.n), f.d), sg = f.n < 0 ? '-' : ''; if (!s) return sg + a.t; return sg + (a.n === 1 && a.d === 1 ? '' : a.t) + s };
const sum = l => { let o = ''; for (const [c, s] of l) { const t = term(c, s); if (!t) continue; o += !o ? t : t[0] === '-' ? ' - ' + t.slice(1) : ' + ' + t } return o || '0' };
const poly = (c, x = 'x') => sum(c.map((k, i) => { const p = c.length - 1 - i; return [k, p > 1 ? `${x}^{${p}}` : p === 1 ? x : ''] }));
const pm = v => { const t = tx(v); return t[0] === '-' ? ' - ' + t.slice(1) : ' + ' + t };
const par = v => { const t = tx(v); return t[0] === '-' ? `(${t})` : t };
const bin = (x, c) => c ? `(${sum([[1, x], [c, '']])})` : x;     // (x + c)
const ev = (c, x) => c.reduce((a, k) => a * x + (k instanceof Fr ? k.v : k), 0);
const evF = (c, x) => c.reduce((a, k) => a.mul(x).add(k), F(0));
const pl = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return f[a > 10 && a < 20 ? 2 : b === 1 ? 0 : b > 1 && b < 5 ? 1 : 2] };
const primes = n => { const o = []; for (let p = 2; p * p <= n; p++) { let k = 0; while (n % p === 0) { n /= p; k++ } if (k) o.push([p, k]) } if (n > 1) o.push([n, 1]); return o };
const ptex = n => primes(n).map(([p, k]) => k > 1 ? `${p}^{${k}}` : p).join('\\cdot ') || '1';
const divs = n => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o };
const fact = n => n < 2 ? 1 : n * fact(n - 1);
const C = (n, k) => { let v = 1; for (let i = 1; i <= k; i++) v = v * (n - k + i) / i; return Math.round(v) };
const sys = (...l) => `\\begin{cases}${l.join('\\\\')}\\end{cases}`;
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/* ---------- templates ---------- */
B.T = {}; B.TL = [];
/* id, topic, level 1-3, generator, exam slots */
const t = (id, topic, lvl, gen, x) => { if (B.T[id]) throw new Error('dup ' + id); B.T[id] = { id, topic, lvl, gen, x: x == null ? [] : [].concat(x), sub: B.sub || 'ma' }; B.TL.push(id) };

const show = v => typeof v === 'string' && (v.includes('$') || /[а-яё]/i.test(v) || v[0] === '@') ? v.replace(/^@/, '') : `$${tx(v)}$`;
const key = v => String(show(v)).replace(/\s|\\,|\\;/g, '');
const same = (a, b) => { const x = val(a), y = val(b); if (!isNaN(x) && !isNaN(y)) return Math.abs(x - y) < 1e-9 * Math.max(1, Math.abs(x)); return key(a) === key(b) };

function neighbours(a, r) {
  const o = [];
  if (typeof a === 'number' || a instanceof Fr && a.int) { const n = val(a), k = Math.max(1, Math.round(Math.abs(n) / 10)); o.push(n + 1, n - 1, n + 2, n - 2, 2 * n, n + k, n - k, -n, n + 3, n + 5) }
  else if (a instanceof Fr) o.push(F(a.n + 1, a.d), F(a.n - 1, a.d), F(a.d, a.n || 1), a.neg(), a.mul(2), a.div(2), F(a.n, a.d + 1), F(a.n + 2, a.d));
  return r.shuf(o).filter(x => !(val(a) > 0 && val(x) <= 0));
}

/* build a full question from a template id and a seed */
B.make = (id, seed) => {
  const T = B.T[id]; if (!T) return null;
  const pt = B.point; B.point = T.sub === 'sat';
  try {
    for (let k = 0; k < 80; k++) {
      const r = B.rng(id + ':' + seed + (k ? ':' + k : ''));
      let g; try { g = T.gen(r) } catch (e) { if (B.debug) throw e; g = null }
      if (!g) continue;
      const Q = { id: (T.sub === 'sat' ? 's:' : 'm:') + id + ':' + seed, s: T.sub, tpl: id, topic: T.topic, lvl: T.lvl, q: g.q, fig: g.fig || '', steps: g.s || [], tip: g.tip || '', ru: g.ru || '', raw: g };
      if (g.parts) { Q.type = 'open'; Q.parts = g.parts.map(p => ({ q: p.q, a: p.a, show: show(p.a), u: p.u || '', steps: p.s || [] })); return Q }
      if (g.open) { Q.type = 'open'; Q.parts = [{ q: '', a: g.a, show: show(g.a), u: g.u || '', steps: [] }]; return Q }
      if (g.m) { Q.type = 'match'; Q.rows = g.m.map(x => x.q); const opts = []; const put = v => { if (!opts.some(o => same(o, v))) opts.push(v) }; g.m.forEach(x => put(x.a)); (g.x || []).forEach(v => opts.length < 6 && put(v)); if (opts.length < 6) continue; const sh = r.shuf(opts); Q.opts = sh.map(show); Q.a = g.m.map(x => sh.findIndex(o => same(o, x.a))); return Q }
      const out = [{ v: g.a, why: '' }];
      const put = (v, why) => { if (v == null || out.length > 3) return; const n = val(v); if (typeof v === 'number' && !isFinite(n)) return; if (!out.some(o => same(o.v, v))) out.push({ v, why: why || '' }) };
      (g.w || []).forEach(w => Array.isArray(w) ? put(w[0], w[1]) : put(w));
      if (out.length < 4) neighbours(g.a, r).forEach(v => put(v));
      if (out.length < 4) continue;
      const sh = r.shuf(out.slice(1, 4)); sh.splice(r.i(0, 3), 0, out[0]);
      Q.type = 'mc'; Q.opts = sh.map(o => show(o.v)); Q.whys = sh.map(o => o.why); Q.a = sh.indexOf(out[0]);
      return Q;
    }
    return null;
  } finally { B.point = pt }
};

Object.assign(B, { gcd, lcm, Fr, F, E, val, num, dec, tx, sqf, rt, rtf, pi, su, term, sum, poly, pm, par, bin, ev, evF, pl, primes, ptex, divs, fact, C, sys, range, t, show, same });
})();
