/* On-device speech recognition for Bilim. Nothing leaves the phone.
   Silero VAD finds where a phrase starts and ends, Moonshine Tiny (MIT) turns it into text.
   Messages in:  {t:'init'} {t:'pcm',d:Float32Array,sr} {t:'mute',on} {t:'opt',end}
   Messages out: {t:'load',p} {t:'ready'} {t:'start'} {t:'level',v} {t:'busy'} {t:'text',text,sec} {t:'err',m} */
importScripts('ort.wasm.min.js');
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = './';
ort.env.logLevel = 'error';

const FILES = { enc: ['moonshine-encoder.bin', 13281600], dec: ['moonshine-decoder.bin', 30412256], vad: ['silero-vad.bin', 643854], tok: ['tokens.txt', 549350] };
const LAYERS = 6, HEADS = 8, DIM = 36, EOS = 2, BOS = 1;
let enc, dec, vad, toks, ready = false;

async function grab(name, onp) {
  const r = await fetch(name); if (!r.ok) throw new Error(name + ' ' + r.status);
  if (!r.body || !r.body.getReader) { const b = new Uint8Array(await r.arrayBuffer()); onp(b.length); return b }
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onp(n) }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length } return out;
}

async function init() {
  if (ready) return postMessage({ t: 'ready' });
  const total = Object.values(FILES).reduce((a, f) => a + f[1], 0), got = {};
  const prog = k => n => { got[k] = n; postMessage({ t: 'load', p: Math.min(.99, Object.values(got).reduce((a, b) => a + b, 0) / total) }) };
  const [e, d, v, k] = await Promise.all(Object.entries(FILES).map(([key, f]) => grab(f[0], prog(key))));
  toks = new TextDecoder().decode(k).trim().split('\n').map(l => { const b = atob(l.slice(0, l.lastIndexOf(' '))); return Uint8Array.from(b, c => c.charCodeAt(0)) });
  const o = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
  vad = await ort.InferenceSession.create(v, o);
  enc = await ort.InferenceSession.create(e, o);
  dec = await ort.InferenceSession.create(d, o);
  ready = true; postMessage({ t: 'ready' });
}

/* ---------- text from one phrase ---------- */
const i64 = (a, dims) => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), dims);
async function transcribe(pcm) {
  const min = 16000; if (pcm.length < min) { const p = new Float32Array(min); p.set(pcm, 1600); pcm = p }
  const mask = new BigInt64Array(pcm.length).fill(1n);
  const h = (await enc.run({ input_values: new ort.Tensor('float32', pcm, [1, pcm.length]), attention_mask: new ort.Tensor('int64', mask, [1, pcm.length]) })).last_hidden_state;
  const L = h.dims[1], em = new ort.Tensor('int64', new BigInt64Array(L).fill(1n), [1, L]);
  const empty = () => new ort.Tensor('float32', new Float32Array(0), [1, HEADS, 0, DIM]);
  const past = {};
  for (let i = 0; i < LAYERS; i++) for (const s of ['decoder', 'encoder']) for (const x of ['key', 'value']) past[`past_key_values.${i}.${s}.${x}`] = empty();
  const max = Math.ceil(pcm.length / 16000 * 7) + 4, out = []; let tok = BOS, first = true;
  for (let n = 0; n < max; n++) {
    const r = await dec.run({ encoder_attention_mask: em, input_ids: i64([tok], [1, 1]), encoder_hidden_states: h, use_cache_branch: new ort.Tensor('bool', [!first], [1]), ...past });
    const lg = r.logits.data; let b = 0, m = -Infinity; for (let i = 0; i < lg.length; i++) if (lg[i] > m) { m = lg[i]; b = i }
    for (let i = 0; i < LAYERS; i++) for (const s of ['decoder', 'encoder']) { if (s === 'encoder' && !first) continue; for (const x of ['key', 'value']) past[`past_key_values.${i}.${s}.${x}`] = r[`present.${i}.${s}.${x}`] }
    first = false; tok = b; if (b === EOS) break; out.push(b);
  }
  let len = 0; for (const t of out) len += toks[t].length; const bytes = new Uint8Array(len); let o = 0; for (const t of out) { bytes.set(toks[t], o); o += toks[t].length }
  return new TextDecoder().decode(bytes).replace(/\u2581/g, ' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

/* ---------- voice activity: phrase start and end ---------- */
const SR = 16000, FR = 512;
const V = { h: null, c: null, on: false, buf: [], pre: [], sil: 0, sp: 0, end: 900, mute: false, rest: new Float32Array(0), pos: 0, last: 0 };
const zero = () => new ort.Tensor('float32', new Float32Array(128), [2, 1, 64]);
function reset() { V.h = zero(); V.c = zero(); V.on = false; V.buf = []; V.pre = []; V.sil = 0; V.sp = 0 }

function to16k(d, sr) {
  if (sr === SR) return d;
  /* average over each output step: cheap low-pass, good enough for speech */
  const k = sr / SR, all = new Float32Array(V.rest.length + d.length); all.set(V.rest); all.set(d, V.rest.length);
  const n = Math.floor((all.length - V.pos) / k), out = new Float32Array(Math.max(0, n)); let p = V.pos;
  for (let i = 0; i < n; i++) { const a = Math.floor(p), b = Math.min(all.length, Math.floor(p + k)); let s = 0; for (let j = a; j < b; j++) s += all[j]; out[i] = s / Math.max(1, b - a); p += k }
  const cut = Math.floor(p); V.rest = all.slice(cut); V.pos = p - cut; return out;
}

let acc = new Float32Array(0), chain = Promise.resolve();
async function frame(x) {
  let e = 0; for (const s of x) e += s * s; e = Math.sqrt(e / x.length);
  const r = await vad.run({ x: new ort.Tensor('float32', x, [1, FR]), h: V.h, c: V.c }); V.h = r.new_h; V.c = r.new_c;
  const p = r.prob.data[0], now = Date.now();
  if (now - V.last > 90) { V.last = now; postMessage({ t: 'level', v: Math.min(1, e * 9), p }) }
  if (V.mute) { V.on = false; V.buf = []; V.pre = []; return }
  if (!V.on) {
    V.pre.push(x); if (V.pre.length > 12) V.pre.shift();
    V.sp = p > .5 ? V.sp + 1 : 0;
    if (V.sp >= 3) { V.on = true; V.buf = V.pre.slice(); V.pre = []; V.sil = 0; postMessage({ t: 'start' }) }
    return;
  }
  V.buf.push(x); V.sil = p < .35 ? V.sil + FR / 16 : 0;
  const long = V.buf.length * FR > SR * 28;
  if (V.sil >= V.end || long) {
    const drop = Math.max(0, Math.floor((V.sil - 250) / (FR / 16))), keep = V.buf.slice(0, V.buf.length - (long ? 0 : drop));
    const pcm = new Float32Array(keep.length * FR); keep.forEach((b, i) => pcm.set(b, i * FR));
    V.on = false; V.buf = []; V.sp = 0; V.sil = 0;
    postMessage({ t: 'busy' });
    const t0 = Date.now(), text = await transcribe(pcm);
    postMessage({ t: 'text', text, sec: pcm.length / SR, ms: Date.now() - t0 });
  }
}
function feed(d, sr) {
  const x = to16k(d, sr), a = new Float32Array(acc.length + x.length); a.set(acc); a.set(x, acc.length);
  let i = 0; for (; i + FR <= a.length; i += FR) { const f = a.slice(i, i + FR); chain = chain.then(() => frame(f)).catch(e => postMessage({ t: 'err', m: String(e && e.message || e) })) }
  acc = a.slice(i);
}

onmessage = async ({ data: m }) => {
  try {
    if (m.t === 'init') { await init(); reset() }
    else if (m.t === 'pcm') { if (ready) feed(m.d, m.sr) }
    else if (m.t === 'mute') { V.mute = m.on; if (m.on) { V.on = false; V.buf = [] } }
    else if (m.t === 'opt') V.end = m.end;
    else if (m.t === 'reset') { acc = new Float32Array(0); V.rest = new Float32Array(0); V.pos = 0; reset() }
    else if (m.t === 'once') { if (!ready) await init(); const text = await transcribe(m.d); postMessage({ t: 'once', id: m.id, text }) }
  } catch (e) { postMessage({ t: 'err', m: String(e && e.message || e) }) }
};
