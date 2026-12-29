/* Exercise player: cards, choice, pairs, sentence building, typing, gaps, speaking. */
(() => {
const B = window.B, I = B.I, $ = B.$, $$ = B.$$, esc = B.esc;

/* ---------- comparing English answers ---------- */
const CT = [["won't", 'will not'], ["can't", 'can not'], ['cannot', 'can not'], ["shan't", 'shall not'], ["let's", 'let us'], ["i'm", 'i am'], ['gonna', 'going to'], ['wanna', 'want to'], ['ok', 'okay'], ['mr', 'mister'], ['mum', 'mom'], ['colour', 'color'], ['favourite', 'favorite'], ['neighbour', 'neighbor'], ['centre', 'center'], ['grey', 'gray'], ['programme', 'program'], ['travelling', 'traveling'], ['theatre', 'theater'], ['per cent', 'percent'], ['apologise', 'apologize'], ['realise', 'realize'], ['organise', 'organize'], ['behaviour', 'behavior'], ['metre', 'meter'], ['kilometre', 'kilometer'], ['licence', 'license'], ['practise', 'practice'], ['analyse', 'analyze'], ['emphasise', 'emphasize']];
const N1 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), N10 = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
const say = n => n < 20 ? N1[n] : n < 100 ? N10[Math.floor(n / 10)] + (n % 10 ? ' ' + N1[n % 10] : '') : n < 1000 ? N1[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + say(n % 100) : '') : n < 1e6 ? (n >= 1100 && n < 2000 || n > 2009 && n < 2100 ? say(Math.floor(n / 100)) + (n % 100 ? ' ' + (n % 100 < 10 ? 'oh ' : '') + say(n % 100) : ' hundred') : say(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + say(n % 1000) : '')) : String(n);
B.numw = say;
const toks = B.toks = s => {
  let t = ' ' + String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/(\d+):00/g, '$1').replace(/(\d+):(\d\d)/g, '$1 $2').replace(/\$\s?(\d+)/g, '$1 dollars').replace(/%/g, ' percent').replace(/(\d),(\d{3})/g, '$1$2').replace(/(\d+)(st|nd|rd|th)\b/g, '$1').replace(/-/g, ' ').replace(/[^a-z0-9' ]+/g, ' ') + ' ';
  t = t.replace(/\d+/g, m => say(+m)).replace(/ +/g, ' ');
  for (const [a, b] of CT) t = t.split(' ' + a + ' ').join(' ' + b + ' ');
  t = t.replace(/ (\w+)n't(?= )/g, ' $1 not').replace(/'re(?= )/g, ' are').replace(/'ve(?= )/g, ' have').replace(/'ll(?= )/g, ' will').replace(/ (he|she|it|that|there|what|where|who|how|here|when)'s(?= )/g, ' $1 is').replace(/ (i|you|he|she|it|we|they)'d(?= )/g, ' $1 would');
  return t.trim().split(' ').map(w => w.replace(/^'+|'+$/g, '')).filter(Boolean);
};
const lev = B.lev = (a, b) => { const m = a.length, n = b.length; if (!m || !n) return m + n; let p = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q } return p[n] };
/* longest common subsequence: which words of the target were said */
const lcs = (a, b, eq) => { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, () => new Uint8Array(n + 1)); for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) d[i][j] = eq(a[i], b[j]) ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]); const hit = new Array(m).fill(false); let i = 0, j = 0; while (i < m && j < n) { if (eq(a[i], b[j])) { hit[i] = true; i++; j++ } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++ } return hit };
/* typed answer: exact, or small typo */
B.cmp = (text, vars) => {
  const a = toks(text); let best = null;
  for (const v of [].concat(vars)) { const b = toks(v), x = a.join(' '), y = b.join(' '); if (x === y) return { ok: true, v }; const d = lev(x, y); if (!best || d < best.d) best = { d, v, b } }
  const typo = best.d <= Math.max(1, Math.floor(best.b.join('').length / 14)) && a.length === best.b.length && a.every((w, i) => w === best.b[i] || w.length > 3 && best.b[i].length > 3 && lev(w, best.b[i]) === 1);
  return { ok: typo, typo, v: best.v };
};
/* spoken answer: word by word, similar sounding words are fine */
const snd = w => w.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/^wh/, 'w').replace(/ph/g, 'f').replace(/ght/g, 't').replace(/ck/g, 'k').replace(/[sz]e?s?$/, 's').replace(/(.)\1/g, '$1').replace(/[aeiouy]+/g, 'a').replace(/c(?=[kao])/g, 'k');
B.spoken = (text, vars) => {
  const a = toks(text), eq = (x, y) => x === y || snd(x) === snd(y) || x.length > 3 && y.length > 3 && lev(x, y) <= 1; let best = null;
  for (const v of [].concat(vars)) { const b = toks(v), h = lcs(b, a, eq), s = h.filter(Boolean).length / Math.max(1, b.length); if (!best || s > best.s) best = { s, v, b, h } }
  best.ok = best.s >= (best.b.length < 3 ? .5 : best.b.length < 5 ? .66 : .7); return best;
};

/* ---------- word bank for the tiles ---------- */
const words = s => s.replace(/[.,!?;:"“”…]+(?=\s|$)/g, '').replace(/^["“]/, '').split(/\s+/).filter(Boolean);
const NOISE = 'is are do does not a the to in on at it he she they we my your have has did was will can for of with this that go went going been be am an'.split(' ');

/* ---------- the player ---------- */
/* items: {k:'intro'|'pick'|'pairs'|'build'|'type'|'gap'|'say'|'card', …}; o = {title, back, done(result)} */
B.play = (items, o) => {
  let q = items.slice(), n = 0, right = 0, wrong = 0, first = new Set(), it, locked = false; const total = items.length, t0 = Date.now(), miss = [];
  const v = $('#v'); document.body.classList.add('full');
  v.innerHTML = `<div class="pl"><header class="hd"><button class="rnd" data-a="exq" aria-label="Закрыть">${I('x')}</button><div class="bar"><i id="xb" style="width:0"></i></div><span class="sm mu nw" id="xn"></span></header><div class="body" id="xv"></div><div class="foot" id="xf"></div></div>`;
  const body = $('#xv'), foot = $('#xf');
  const spk = (x, slow) => B.say(x.en || x.a || '', { pack: x.pack, id: x.id, rate: slow ? .72 : 1, el: $(slow ? '.snd.slow' : '.snd', body) });
  const F = (html, cls = '') => { foot.className = 'foot ' + cls; foot.innerHTML = `<div>${html}</div>` };
  const nextBtn = `<button class="btn big" data-a="exn" id="nx">Дальше</button>`;
  const step = () => {
    if (n >= q.length) return finish();
    B.cur = it = q[n]; locked = false; B.hush(); $('#xb').style.width = Math.min(100, n / q.length * 100) + '%'; $('#xn').textContent = `${Math.min(n + 1, q.length)} из ${q.length}`; body.scrollTop = 0; scrollTo(0, 0);
    (R[it.k] || R.pick)(it); if (it.auto) setTimeout(() => { if (q[n] === it && !locked) spk(it) }, 120);
  };
  const verdict = (ok, info = '') => {
    if (locked) return; locked = true; B.beep(ok ? 'ok' : 'no'); const again = !ok && !it.rep;
    if (ok) right++; else { wrong++; miss.push(it); if (!it.rep) q.push({ ...it, rep: 1 }) }
    if (it.word) B.en.mark(it.word, ok);
    F(`<div class="fb"><b>${ok ? ['Верно!', 'Отлично!', 'Правильно!', 'Так и есть!'][right % 4] : 'Не совсем'}</b>${info ? `<div>${info}</div>` : ''}${again ? `<small class="mu">Это задание ещё раз встретится в конце.</small>` : ''}</div>${nextBtn}`, ok ? 'ok' : 'bad'); const b = $('#nx'); if (b) b.focus({ preventScroll: true });
  };
  const tr = x => (x.show || x.en ? `<span class="en">${esc(x.show || x.en)}</span>${x.ru ? ` <span class="mu">${esc(x.ru)}</span>` : ''}` : '') + (x.why ? `<div style="margin-top:4px">${x.why}</div>` : '');
  const sndBtns = x => `<button class="snd" data-a="exs" aria-label="Послушать">${I('sound', 28)}</button>${x.long ? `<button class="snd slow sm2" data-a="exs:1" aria-label="Послушать медленно">${I('slow', 24)}</button>` : ''}`;
  const R = {
    intro(x) {
      body.innerHTML = `<div class="wcard"><div class="pic"><svg viewBox="0 0 212 250" aria-hidden="true"><path fill="${x.c || '#12a7ab'}" d="${B.arch(6, 250, 200, 246)}"/><path fill="none" stroke="#ffb52e" stroke-width="4" d="${B.arch(14, 250, 184, 232)}"/>${x.emo ? '' : `<path fill="#fff" opacity=".9" d="${B.star8(106, 140, 52, .7)}"/>`}</svg><span>${x.emo || ''}</span></div><h2>${esc(x.en)}</h2>${x.ipa ? `<div class="ipa">[${esc(x.ipa)}]${x.say ? ` читается «${esc(x.say)}»` : ''}</div>` : ''}<div class="tr">${esc(x.ru)}</div><button class="snd" data-a="exs" aria-label="Послушать">${I('sound', 28)}</button>${x.ex ? `<button class="ex1" data-a="exx">${I('sound', 22)}<span class="en">${esc(x.ex)}</span></button>` : ''}</div>`; F(nextBtn); locked = false;
    },
    card(x) { body.innerHTML = `<div class="th">${x.html}</div>`; F(nextBtn) },
    pick(x) {
      const pic = x.opts.some(p => p.emo);
      body.innerHTML = `<h2 class="ask">${esc(x.ask)}</h2>${x.en || x.txt ? `<div class="prompt">${x.snd ? sndBtns(x) : ''}${x.txt ? `<div class="txt ${x.txtEn ? 'en' : ''}">${x.txt}</div>` : ''}</div>` : ''}<div class="opts ${pic || x.two ? 'two2' : ''}">${x.opts.map((p, i) => `<button class="opt ${p.emo ? 'pic' : ''} ${p.en ? 'en' : ''}" data-a="exo:${i}">${p.emo ? `<span class="emo">${p.emo}</span>` : `<span class="k">${i + 1}</span>`}<span>${esc(p.t)}</span></button>`).join('')}</div>`; F('');
    },
    pairs(x) {
      const L = x.l, a = B.sh(L.map((_, i) => i)), b = B.sh(L.map((_, i) => i)); let s = null, left = L.length, bad = 0;
      body.innerHTML = `<h2 class="ask">${esc(x.ask || 'Соедините пары')}</h2><div class="pairs">${a.map((i, r) => `<button class="opt en" data-p="0" data-n="${i}">${esc(L[i][0])}</button><button class="opt" data-p="1" data-n="${b[r]}">${esc(L[b[r]][1])}</button>`).join('')}</div>`; F('');
      $('.pairs', body).onclick = e => {
        const c = e.target.closest('.opt'); if (!c || c.classList.contains('gone')) return; if (c.dataset.p === '0' && L[c.dataset.n][2]) B.say(L[c.dataset.n][0], L[c.dataset.n][2]);
        if (!s || s.dataset.p === c.dataset.p) { if (s) s.classList.remove('sel'); s = c; c.classList.add('sel'); return }
        const p = s; s = null; p.classList.remove('sel');
        if (p.dataset.n === c.dataset.n) { [p, c].forEach(z => { z.classList.add('right'); setTimeout(() => z.classList.add('gone'), 260) }); B.beep('ok'); if (!--left) setTimeout(() => verdict(bad < 3), 380) }
        else { bad++; [p, c].forEach(z => { z.classList.add('wrong'); setTimeout(() => z.classList.remove('wrong'), 420) }); B.beep('no') }
      };
    },
    build(x) {
      const main = words(x.a[0]), ex = B.sh((x.extra || NOISE).filter(w => !main.some(m => m.toLowerCase() === w.toLowerCase()))).slice(0, x.hard ? 4 : 3), bank = B.sh(main.concat(ex)), low = w => /^(I|I'm|I've|I'll|I'd|[A-Z][a-z]+)$/.test(w) && !NOISE.includes(w.toLowerCase()) && main.indexOf(w) > 0 || /^I('|$)/.test(w) ? w : w[0].toLowerCase() + w.slice(1);
      let got = [];
      body.innerHTML = `<h2 class="ask">${esc(x.ask || 'Соберите предложение')}</h2><div class="prompt">${x.snd ? sndBtns(x) : ''}${x.ru && !x.snd ? `<div class="txt">${esc(x.ru)}</div>` : ''}</div><div class="wtiles line en" id="ln"></div><div class="wtiles en" id="bk">${bank.map((w, i) => `<button class="wt" data-w="${i}">${esc(low(w))}</button>`).join('')}</div>`;
      const draw = () => { $('#ln').innerHTML = got.map((g, i) => `<button class="wt" data-g="${i}">${esc(low(bank[g]))}</button>`).join(''); $$('#bk .wt').forEach((b, i) => b.classList.toggle('used', got.includes(i))); const c = $('#ck'); if (c) c.disabled = !got.length };
      F(`<button class="btn big" id="ck" disabled>Проверить</button>`);
      $('#bk').onclick = e => { const b = e.target.closest('.wt'); if (b && !locked) { got.push(+b.dataset.w); draw() } };
      $('#ln').onclick = e => { const b = e.target.closest('.wt'); if (b && !locked) { got.splice(+b.dataset.g, 1); draw() } };
      $('#ck').onclick = () => { const r = B.cmp(got.map(i => bank[i]).join(' '), x.a); verdict(r.ok, tr({ show: x.a[0], ru: x.snd ? x.ru : '', why: x.why })); if (x.pack) spk(x) };
    },
    type(x) {
      body.innerHTML = `<h2 class="ask">${esc(x.ask || 'Напишите по-английски')}</h2><div class="prompt">${x.snd ? sndBtns(x) : ''}${x.ru && !x.snd ? `<div class="txt">${x.emo ? x.emo + ' ' : ''}${esc(x.ru)}</div>` : ''}</div><input class="fld en" id="ty" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Ваш ответ"${x.tip ? ` aria-describedby="tp"` : ''}>${x.tip ? `<p class="mu sm" id="tp" style="margin-top:8px">${esc(x.tip)}</p>` : ''}`;
      F(`<button class="btn big" id="ck">Проверить</button>`); const f = $('#ty'); if (matchMedia('(hover:hover)').matches) f.focus();
      const go = () => { if (locked) return; if (!f.value.trim()) return f.focus(); f.blur(); const r = B.cmp(f.value, x.a); verdict(r.ok, (r.typo ? 'Почти без ошибок, проверьте написание: ' : '') + tr({ show: x.a[0], ru: x.snd ? x.ru : '', why: x.why })) };
      $('#ck').onclick = go; f.onkeydown = e => { if (e.key === 'Enter' && !locked) { e.preventDefault(); e.stopPropagation(); go() } };
    },
    say(x) {
      body.innerHTML = `<h2 class="ask">Скажите вслух</h2><div class="prompt">${sndBtns({ long: 1 })}<div class="txt en">${esc(x.en)}</div></div>${x.ru ? `<p class="mu">${esc(x.ru)}</p>` : ''}<div class="box" id="sy" style="margin-top:22px;min-height:92px;display:grid;align-content:center;text-align:center"></div>`;
      const box = $('#sy'); let tries = 0;
      F(`<div class="btns"><button class="btn sec2" id="sk">Не могу говорить</button><button class="btn tu" id="mc">${I('mic', 22)}Говорить</button></div>`);
      $('#sk').onclick = () => { S_off(); n++; step() };
      const lis = async () => {
        B.hush(); box.innerHTML = '<p>Готовлю микрофон…</p>'; $('#mc').disabled = true;
        const r = await B.V.once({ end: 800, onload: p => { box.innerHTML = `<p>Загружаю распознавание речи, один раз: ${Math.round(p * 100)}%</p>` }, onlisten: () => { box.innerHTML = '<p><b>Говорите…</b></p><p class="mu sm">Я сама пойму, когда вы закончите</p>' }, onbusy: () => { box.innerHTML = '<p>Слушаю, что получилось…</p>' } });
        if (q[n] !== it) return; $('#mc') && ($('#mc').disabled = false);
        if (r.err) { box.innerHTML = `<p>${esc(r.err)}</p>`; return }
        const m = B.spoken(r.text, x.a || x.en); tries++; box.innerHTML = `<p class="en" style="font-size:20px">${m.b.map((w, i) => `<span style="color:var(--${m.h[i] ? 'ok' : 'bad'})">${esc(w)}</span>`).join(' ')}</p><p class="mu sm" style="margin-top:6px">Я услышала: ${esc(r.text || 'ничего не разобрала')}</p>`;
        if (m.ok) verdict(true, m.s > .95 ? 'Каждое слово слышно чётко.' : 'Вас можно понять. Красные слова произнесите чётче.'); else if (tries >= 3) verdict(true, 'Это сложная фраза, вернёмся к ней позже.'); else { B.beep('no'); box.innerHTML += `<p class="sm" style="margin-top:6px">Послушайте и попробуйте ещё раз.</p>` }
      };
      $('#mc').onclick = lis;
    }
  };
  const S_off = () => { q = q.filter((z, i) => i <= n || z.k !== 'say') };
  R.gap = R.pick;
  const nx = () => { if (it.k === 'intro' || it.k === 'card') { if (it.word) B.en.meet(it.word) } n++; step() };
  const pick = i => {
    if (locked || !it.opts || i >= it.opts.length) return; const ok = i === it.i, l = $$('.opt', body); l.forEach((b, j) => { b.disabled = true; b.classList.add(j === it.i ? 'right' : j === i ? 'wrong' : 'dim') });
    if (it.full) { const t = $('.txt', body); if (t) t.innerHTML = it.full } verdict(ok, it.info !== undefined ? it.info : tr(it)); if (it.after && it.pack) spk(it);
  };
  const finish = () => {
    B.hush(); B.V && B.V.close && B.V.close(); B.onkey = null; B.beep('end'); const ok = Math.max(0, total - miss.filter(m => !m.rep).length), sc = Math.round(ok / Math.max(1, total) * 100), pts = o.xp == null ? Math.max(5, Math.round(total * .7)) : o.xp; B.xp(pts);
    const extra = o.done ? o.done({ sc, ok, total, miss, sec: (Date.now() - t0) / 1000 }) : null; $('#xb').style.width = '100%';
    body.innerHTML = `<div class="res"><svg width="190" height="190" viewBox="0 0 190 190" aria-hidden="true"><path fill="#1c3fa8" d="${B.star8(95, 95, 92, .76)}"/><path fill="#12a7ab" d="${B.star8(95, 95, 72, .76)}"/><path fill="#ffb52e" d="${B.star8(95, 95, 46, .6)}"/></svg><h1>${extra && extra.h || (sc >= 90 ? 'Блестяще!' : sc >= 70 ? 'Хорошая работа!' : 'Шаг пройден')}</h1><p class="mu">Верно с первого раза: ${ok} из ${total}. Время: ${B.mins((Date.now() - t0) / 1000)}. Очки: +${pts}</p>${extra && extra.html || ''}</div>`;
    F(`<div class="btns">${extra && extra.next ? `<a class="btn sec2" href="#${o.back}">К уроку</a><a class="btn" href="#${extra.next[0]}">${extra.next[1]}</a>` : `<a class="btn big" href="#${o.back}">Готово</a>`}</div>`);
  };
  B.act('exn', nx); B.act('exo', a => pick(+a)); B.act('exs', a => spk(it, !!a)); B.act('exx', (a, el) => B.say(it.ex, { pack: it.pack, id: it.xid, el })); B.act('exq', () => { if (n < 3) return B.go(o.back); B.sheet(`<h2>Выйти из упражнения?</h2><p class="mu">Этот шаг придётся начать сначала.</p><div class="btns"><button class="btn sec2" data-a="go:${o.back}">Выйти</button><button class="btn" data-a="shut">Продолжить</button></div>`) });
  B.onkey = e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || $('.ovl')) return; if (e.key === 'Enter') { if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return; const b = $('#nx') || $('#ck'); if (b && !b.disabled) { e.preventDefault(); b.click() } } else if (/^[1-9]$/.test(e.key)) pick(+e.key - 1); else if (e.key === ' ' && it && (it.pack || it.en)) { e.preventDefault(); spk(it) } };
  step(); return () => { B.onkey = null; B.hush(); if (B.V && B.V.close) B.V.close() };
};
B.sh = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l };
/* a view that starts the player */
B.player = (items, o) => { let off; return { html: '', full: true, after: () => { off = B.play(items, o) }, leave: () => off && off() } };
})();
