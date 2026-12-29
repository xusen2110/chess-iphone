/* Reader: stories and books with sound, translation on tap and a dictionary. */
(() => {
const B = window.B, I = B.I, $ = B.$, $$ = B.$$, esc = B.esc;

/* ---------- dictionary: glossary of the text, course words, Sloveli, Mueller ---------- */
const IRR = {}; let irrOk = null, CW = null, SL = null;
const irr = () => irrOk || (irrOk = B.get('data/irr.json').then(l => l.forEach(v => { for (const f of [v[1], v[2]]) f.split(/[\/, ]+/).forEach(x => { if (x) IRR[x.toLowerCase()] = v[0] }) })).catch(() => { }));
const EXTRA = { am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be', has: 'have', had: 'have', does: 'do', did: 'do', done: 'do', better: 'good', best: 'good', worse: 'bad', worst: 'bad', children: 'child', men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth', mice: 'mouse', people: 'people', lives: 'life', wives: 'wife', knives: 'knife', leaves: 'leaf', wolves: 'wolf', me: 'I', him: 'he', them: 'they', us: 'we', an: 'a' };
const bases = B.bases = w => {
  w = w.toLowerCase().replace(/[’]/g, "'").replace(/'s$|s'$/, ''); const o = [w], p = x => { if (x && x.length > 1 && !o.includes(x)) o.push(x) }; if (EXTRA[w]) p(EXTRA[w]); if (IRR[w]) p(IRR[w]);
  if (/ies$/.test(w)) p(w.slice(0, -3) + 'y'); if (/ves$/.test(w)) { p(w.slice(0, -3) + 'f'); p(w.slice(0, -3) + 'fe') } if (/es$/.test(w)) p(w.slice(0, -2)); if (/s$/.test(w) && !/ss$/.test(w)) p(w.slice(0, -1));
  if (/ied$/.test(w)) p(w.slice(0, -3) + 'y'); if (/ed$/.test(w)) { p(w.slice(0, -1)); p(w.slice(0, -2)); if (/(.)\1ed$/.test(w)) p(w.slice(0, -3)) }
  if (/ing$/.test(w)) { p(w.slice(0, -3)); p(w.slice(0, -3) + 'e'); if (/(.)\1ing$/.test(w)) p(w.slice(0, -4)) } if (/ying$/.test(w)) p(w.slice(0, -4) + 'ie');
  if (/iest$/.test(w)) p(w.slice(0, -4) + 'y'); if (/est$/.test(w)) { p(w.slice(0, -3)); p(w.slice(0, -2)); if (/(.)\1est$/.test(w)) p(w.slice(0, -4)) } if (/ier$/.test(w)) p(w.slice(0, -3) + 'y'); if (/er$/.test(w)) { p(w.slice(0, -2)); p(w.slice(0, -1)); if (/(.)\1er$/.test(w)) p(w.slice(0, -3)) }
  if (/ily$/.test(w)) p(w.slice(0, -3) + 'y'); if (/ly$/.test(w)) { p(w.slice(0, -2)); p(w.slice(0, -1) + 'e') } return o;
};
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const sl = async () => { if (SL) return SL; const m = {}; await Promise.all(LV.map(async l => { const d = await B.get(`data/voc/${l}.json`).catch(() => ({})); for (const k in d) (m[d[k][0].toLowerCase()] = m[d[k][0].toLowerCase()] || []).push([l, ...d[k]]) })); return SL = m };
B.dict = async (w, gl) => {
  await irr(); const bs = bases(w);
  for (const b of bs) { const g = (gl || []).find(x => x[0].toLowerCase() === b); if (g) return { w: g[0], ru: g[1], ipa: '', src: 'g', more: await big(bs) } }
  if (!CW) CW = Object.fromEntries((await B.get('data/words.json').catch(() => [])).map(x => [x[0].toLowerCase(), x])); const s = await sl();
  for (const b of bs) { const c = CW[b], e = s[b], ru = [...new Set([c && c[1], ...(e || []).sort((x, y) => LV.indexOf(x[0]) - LV.indexOf(y[0])).map(x => x[2])].filter(Boolean))]; if (ru.length) return { w: b === 'i' ? 'I' : (e ? e[0][1] : c[0]), ru: ru.slice(0, 5).join('; '), ipa: c && c[4] || e && e[0][5] || '', lv: e ? e[0][0] : '', more: await big(bs) } }
  const m = await big(bs); return m ? { w: m.w, ru: m.t.slice(0, 260), ipa: m.p, more: null, src: 'm' } : null;
};
const big = async bs => { for (const b of bs) { const f = /^[a-z]/.test(b) ? b[0] : ''; if (!f) continue; const d = await B.get(`data/dict/${f}.json`).catch(() => null); if (d && d[b]) return { w: b, p: d[b][0], t: d[b][1] } } return null };

const card = async (w, gl, ctx) => {
  $$('.wd').forEach(x => x.remove()); const d = await B.dict(w, gl), c = document.createElement('div'); c.className = 'wd'; c.setAttribute('role', 'dialog');
  c.innerHTML = `${B.tiles(280, 220)}<h2>${esc(d ? d.w : w)}${d && d.ipa ? `<span>[${esc(d.ipa)}]</span>` : ''}${d && d.lv ? `<span class="tag" style="background:rgba(255,255,255,.2);color:#fff">${d.lv}</span>` : ''}</h2><p>${d ? esc(d.ru) : 'Этого слова нет в словаре. Возможно, это имя.'}</p>${d && d.more && d.more.t !== d.ru ? `<p class="sm" style="opacity:.86" hidden id="wm">${esc(d.more.t)}</p>` : ''}<div class="r"><button data-a="wds">${I('sound', 20)}Слушать</button>${d ? `<button data-a="wda">${I('plus', 20)}В словарь</button>` : ''}${d && d.more && d.more.t !== d.ru ? `<button data-a="wdm">Ещё</button>` : ''}<button data-a="wdx" aria-label="Закрыть">${I('x', 20)}</button></div>`;
  document.body.append(c); B.wsay(d ? d.w : w); B.act('wds', (_, el) => B.wsay(d ? d.w : w, el)); B.act('wda', () => { B.addWord(d.w, d.ru.split(/[;.]/)[0].slice(0, 60)); c.remove() }); B.act('wdm', (_, el) => { $('#wm').hidden = false; el.remove() }); B.act('wdx', () => c.remove());
};
B.wcard = card;
const wrapw = s => esc(s).replace(/&(amp|lt|gt|quot);|([A-Za-z]+(?:['’][A-Za-z]+)*)/g, (m, e, w) => w ? `<w>${w}</w>` : m);

/* o = {title, sub, back, lines:[[en,ru]], pack, gl, foot, go, book} */
B.reader = o => {
  const P = [[]]; o.lines.forEach((l, i) => { if (!l[0]) P.push([]); else P[P.length - 1].push([l, i]) }); const has = o.lines.some(l => l[1]); let play = null, tr = false, off;
  return { full: true, title: o.title, html: B.hd(esc(o.title), o.back, `<button class="rnd" data-a="rf" aria-label="Размер текста">A</button>${has ? `<button class="rnd" data-a="rt" aria-label="Перевод">${I('cc')}</button>` : ''}`) + `<div class="wrap narrow" style="padding-bottom:calc(150px + var(--sb))"><p class="mu sm" style="margin-bottom:12px">${esc(o.sub || '')} Нажмите на слово, чтобы увидеть перевод.</p><article class="bk" id="bk">${P.map(p => `<p>${p.map(([l, i]) => `<span class="sn1" data-l="${i}">${wrapw(l[0])}</span> ${l[1] ? `<span class="trl" hidden>${esc(l[1])}</span>` : ''}`).join('')}</p>`).join('')}</article>${o.go ? `<button class="btn big" data-a="rgo" style="margin-top:20px">${esc(o.foot)}</button>` : ''}${o.after || ''}</div>${o.pack ? `<div class="aplay"><button class="rnd" data-a="rp" id="rp" aria-label="Слушать">${I('ear', 28, 2.1)}</button>${B.bar(0)}<button class="rnd" style="background:var(--card);color:var(--lk);width:44px;height:44px" data-a="rs" id="rs" aria-label="Медленнее">1×</button></div>` : ''}`,
    after: () => {
      const bk = $('#bk'); bk.style.setProperty('--bkf', B.S.opt.bkf + 'px'); let rate = 1, at = 0; const idx = o.lines.map((l, i) => l[0] ? i : -1).filter(i => i >= 0);
      bk.onclick = e => { const w = e.target.closest('w'); if (!w) return; $$('w.hl', bk).forEach(x => x.classList.remove('hl')); w.classList.add('hl'); card(w.textContent, o.gl) };
      const run = async () => { const my = play = {}; $('#rp').innerHTML = I('pause', 26, 2.6); for (; at < idx.length && play === my; at++) { const i = idx[at], el = $(`[data-l="${i}"]`, bk); $$('.now', bk).forEach(x => x.classList.remove('now')); el.classList.add('now'); const r = el.getBoundingClientRect(); if (r.bottom > innerHeight - 140 || r.top < 80) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('.aplay .bar i').style.width = (at + 1) / idx.length * 100 + '%'; const ok = await B.say(o.lines[i][0], { pack: o.pack, id: (o.pre || 't') + i, rate }); if (play !== my) return; await new Promise(z => setTimeout(z, 260)) } if (play === my) { play = null; at = 0; $('#rp') && ($('#rp').innerHTML = I('ear', 28, 2.1)) } };
      B.act('rp', () => { if (play) { play = null; B.hush(); $('#rp').innerHTML = I('play', 26, 2.2) } else run() }); B.act('rs', (_, el) => { rate = rate === 1 ? .8 : rate === .8 ? .65 : rate === .65 ? 1.2 : 1; el.textContent = rate + '×'; if (play) { play = null; B.hush(); run() } });
      B.act('rt', () => { tr = !tr; $$('.trl', bk).forEach(x => { x.hidden = !tr }) }); B.act('rf', () => { B.S.opt.bkf = B.S.opt.bkf >= 27 ? 18 : B.S.opt.bkf + 3; B.save(); bk.style.setProperty('--bkf', B.S.opt.bkf + 'px') }); B.act('rgo', () => { play = null; B.hush(); off = o.go() }); if (o.mount) o.mount(bk);
    }, leave: () => { play = null; if (off) off(); if (o.bye) o.bye() } };
};
})();
