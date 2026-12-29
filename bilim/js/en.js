/* English: course from zero to C1, vocabulary, grammar, phonics, level test. */
(() => {
const B = window.B, I = B.I, $ = B.$, $$ = B.$$, esc = B.esc, C = '#d4202f', day = B.day;
const LV = { A0: 'Старт', A1: 'Начальный', A2: 'Базовый', B1: 'Средний', B2: 'Выше среднего', C1: 'Свободный' };
const LC = { A0: '#12a7ab', A1: '#1c3fa8', A2: '#2f5bd0', B1: '#d4202f', B2: '#e08a00', C1: '#12266d' };
const pn = n => 'u' + String(n).padStart(2, '0');
const unit = B.unit = n => B.get(`data/en/${pn(n)}.json`);
const STEPS = [['w', 'cards', 'Слова', '14 новых слов'], ['g', 'bulb', 'Правило', 'Коротко и с примерами'], ['s', 'pen', 'Фразы', 'Собрать и сказать'], ['t', 'book', 'История', 'Читать и слушать'], ['l', 'ear', 'На слух', 'Понять без текста'], ['d', 'mic', 'Разговор', 'Говорить с Мадиной'], ['c', 'star', 'Проверка', 'Закрепить урок']];

/* ---------- words in memory: intervals grow, a mistake brings the word back ---------- */
const IV = [0, 1, 2, 4, 8, 16, 35, 75, 150, 300];
const srs = () => B.S.srs;
B.en = {
  steps: n => { const u = B.S.en.u[n]; return u ? STEPS.filter(s => u[s[0]]).length : 0 },
  next: ix => { const from = B.S.en.from || 1; return ix.find(u => u[0] >= from && !((B.S.en.u[u[0]] || {}).c)) || ix.find(u => !((B.S.en.u[u[0]] || {}).c)) || ix[ix.length - 1] },
  did: (n, k) => { const u = B.S.en.u[n] || (B.S.en.u[n] = {}); u[k] = 1; u.at = Date.now(); B.save() },
  meet: w => { if (!srs()[w]) { srs()[w] = { b: 1, d: day() + 1 }; B.save() } },
  mark: (w, ok) => { const s = srs()[w] || (srs()[w] = { b: 0, d: day() }); if (ok) { s.b = Math.min(9, s.b + 1); s.d = day() + IV[s.b] } else { s.b = Math.max(0, s.b - 2); s.d = day() } B.save() }
};
const sample = (l, n, not) => B.sh(l.filter(x => !not || !not(x))).slice(0, n);

/* ---------- course map ---------- */
B.view('en', async a => {
  if (a[0]) return a[1] ? step(+a[0].slice(1), a[1]) : page(+a[0].slice(1));
  const ix = await B.get('data/en.json'), cur = B.en.next(ix)[0], by = {}; ix.forEach(u => (by[u[1]] = by[u[1]] || []).push(u));
  const done = ix.filter(u => (B.S.en.u[u[0]] || {}).c).length;
  return { tab: 'en', html: B.hd('Английский', 'learn', `<a class="rnd" href="#find" aria-label="Поиск">${I('search')}</a>`) + `<div class="wrap">
<div class="chips">${[['ph', 'Звуки'], ['words', 'Словарь'], ['books', 'Библиотека'], ['gram', 'Грамматика'], ['talk', 'Разговор'], ['write', 'Письмо'], ['exam', 'Экзамены'], ['level', 'Мой уровень']].map(([h, t]) => `<a class="chip" href="#${h}">${t}</a>`).join('')}</div>
<div class="box"><div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:9px"><b>Пройдено ${done} из ${ix.length} уроков</b><span class="mu">${Math.round(done / ix.length * 100)}%</span></div>${B.bar(done / ix.length)}</div>
${Object.entries(by).map(([l, us]) => `<section class="sec"><h2>${l} · ${LV[l]}</h2><div class="list c2">${us.map(u => { const s = B.en.steps(u[0]), c = (B.S.en.u[u[0]] || {}).c; return `<a class="li ${c ? 'done' : ''}" href="#en-u${u[0]}" ${u[0] === cur ? 'id="cur"' : ''}>${B.nich(c ? 'check' : String(u[0]), u[0] === cur ? '#e08a00' : LC[l], 42)}<span><b>${esc(u[3])}</b><small>${esc(u[4])}</small></span>${s ? `<span class="tag ${c ? 'g' : ''}">${s} из 7</span>` : I('next', 20)}</a>` }).join('')}</div></section>`).join('')}</div>`, after: () => { const c = $('#cur'); if (c && done > 2) c.scrollIntoView({ block: 'center' }) } };
}, { tab: 'en' });

/* ---------- lesson page ---------- */
async function page(n) {
  const u = await unit(n), st = B.S.en.u[n] || {}, nx = STEPS.find(s => !st[s[0]]) || STEPS[0], ix = await B.get('data/en.json'); B.pack(pn(n));
  return { tab: 'en', title: u.ru, html: B.hd(`Урок ${n}`, 'en', `<span class="tag">${u.lv}</span>`) + `<div class="wrap"><div class="cont" style="margin-top:6px">${B.tiles(340, 280)}<div><p>${esc(u.ru)}</p><h2>${esc(u.t)}</h2><p>Вы сможете: ${esc(u.goal)}.</p></div><div class="r">${B.stars(7, B.en.steps(n))}<a class="btn" href="#en-u${n}-${nx[0]}">${Object.keys(st).length > 1 ? 'Продолжить' : 'Начать урок'}</a></div></div>
<div class="home2"><section class="sec"><h2>Шаги урока</h2><div class="list">${STEPS.map((s, i) => `<a class="li ${st[s[0]] ? 'done' : ''}" href="#en-u${n}-${s[0]}">${B.nich(st[s[0]] ? 'check' : s[1], st[s[0]] ? '#12a7ab' : s === nx ? '#e08a00' : LC[u.lv], 42)}<span><b>${i + 1}. ${s[2]}</b><small>${s[3]}</small></span>${I('next', 20)}</a>`).join('')}</div></section>
<section class="sec"><h2>Слова урока</h2><div class="list">${u.w.map((w, k) => `<button class="li" data-a="uw:${k}" style="min-height:52px;padding:9px 13px"><span style="flex:none;width:34px;font-size:25px;text-align:center">${w[2] || '•'}</span><span><b class="en">${esc(w[0])}</b><small>${esc(w[1])}</small></span>${I('sound', 22)}</button>`).join('')}</div></section></div>
<div class="btns" style="margin-top:26px">${n > 1 ? `<a class="btn sec2" href="#en-u${n - 1}">Урок ${n - 1}</a>` : ''}${n < ix.length ? `<a class="btn sec2" href="#en-u${n + 1}">Урок ${n + 1}</a>` : ''}</div></div>`, after: () => B.act('uw', (k, el) => B.say(u.w[k][0], { pack: pn(n), id: 'w' + k, el })) };
}

/* ---------- theory text ---------- */
const rule = B.rule = (g, pack) => { let ul = '', o = '', k = 0; const flush = () => { if (ul) { o += `<ul>${ul}</ul>`; ul = '' } }; for (const l of g) { if (l.startsWith('- ')) { ul += `<li>${mk(l.slice(2))}</li>`; continue } flush(); if (l.startsWith('= ')) { const i = l.lastIndexOf(' — '), e = i > 0 ? l.slice(2, i) : l.slice(2), r = i > 0 ? l.slice(i + 3) : ''; o += `<div class="ruleex">${pack ? `<button class="snd sm2" data-a="gx:${k}" aria-label="Послушать">${I('sound', 20)}</button>` : ''}<div><div class="en">${esc(e)}</div>${r ? `<small>${esc(r)}</small>` : ''}</div></div>`; k++ } else if (l.startsWith('! ')) o += `<div class="miss"><b>Обратите внимание</b>${mk(l.slice(2))}</div>`; else o += `<p>${mk(l)}</p>` } flush(); return o };
const mk = s => esc(s).replace(/(^|[^A-Za-z'’])((?:[A-Za-z][A-Za-z'’-]*)(?:[ ,/+…-]+(?:[A-Za-z][A-Za-z'’-]*))*[.!?]?)/g, (m, a, b) => /^(amp|lt|gt|quot)$/.test(b) ? m : `${a}<b class="en">${b}</b>`);
const gtxt = l => l.slice(2, l.lastIndexOf(' — ') > 0 ? l.lastIndexOf(' — ') : undefined).replace(/ [=→] /g, '. ').replace(/…/g, '');

/* ---------- exercises from the lesson ---------- */
const near = (l, k, i) => { const w = l[i], o = l.filter((x, j) => j !== i && x[k] !== w[k]); return sample(o, 3) };
const wpick = (u, k, mode, pk) => {
  const w = u.w[k], base = { k: 'pick', pack: pk, id: 'w' + k, en: w[0], ru: w[1], info: `<span class="en">${esc(w[0])}</span> <span class="mu">${esc(w[1])}</span>`, after: 1 };
  const opt = B.sh([w, ...near(u.w, mode === 1 ? 1 : 0, k)]), i = opt.indexOf(w);
  if (mode === 0) return { ...base, ask: 'Что это значит?', snd: 1, auto: 1, txt: esc(w[0]), txtEn: 1, opts: opt.map(x => ({ t: x[1] })), i, after: 0 };
  if (mode === 1) return { ...base, ask: `Как по-английски «${w[1]}»?`, en: '', id: null, opts: opt.map(x => ({ t: x[0], emo: opt.every(y => y[2]) ? x[2] : '', en: 1 })), i, info: base.info, after: 0 };
  return { ...base, ask: 'Что вы услышали?', snd: 1, auto: 1, long: 1, txt: '', opts: opt.map(x => ({ t: x[1], emo: opt.every(y => y[2]) ? x[2] : '' })), i, after: 0 };
};
const gap = (u, k, pk) => { const q = u.q[k], o = B.sh(q.slice(1)), i = o.indexOf(q[1]), s = esc(q[0]).replace('___', '<u style="text-decoration-thickness:2px;opacity:.5">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>'); return { k: 'pick', ask: 'Вставьте слово', txt: s, txtEn: 1, en: '', opts: o.map(t => ({ t: t === '-' ? 'ничего не нужно' : t, en: 1 })), i, full: esc(q[0]).replace('___', q[1] === '-' ? '' : `<b style="color:var(--ok)">${esc(q[1])}</b>`), pack: pk, id: 'q' + k, after: 1, info: '' } };
const build = (u, k, pk, snd) => ({ k: 'build', ask: snd ? 'Соберите то, что услышали' : 'Скажите по-английски', ru: u.s[k][0], a: u.s[k][1], en: u.s[k][1][0], pack: pk, id: 's' + k, snd, auto: snd, long: snd });

async function step(n, k) {
  const u = await unit(n), pk = pn(n), back = 'en-u' + n, ix = await B.get('data/en.json'); await B.pack(pk);
  const fin = key => () => { B.en.did(n, key); const st = B.S.en.u[n], nx = STEPS.find(s => !st[s[0]]); return { next: nx ? [`en-u${n}-${nx[0]}`, 'Дальше: ' + nx[2].toLowerCase()] : n < ix.length ? ['en-u' + (n + 1), 'Следующий урок'] : null } };
  if (k === 'w') {
    const wd = await B.get('data/words.json'), inf = {}; wd.forEach(w => { if (w[3] === n) inf[w[0]] = w }); const it = [], N = u.w.length, G = [[0, 5], [5, 10], [10, N]];
    G.forEach(([a, b], g) => {
      const l = B.sys ? Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i) : [];
      l.forEach((i, j) => { const w = u.w[i], f = inf[w[0]] || []; it.push({ k: 'intro', en: w[0], ru: w[1], emo: w[2], ex: w[3], ipa: f[4], say: f[5], pack: pk, id: 'w' + i, xid: 'x' + i, auto: 1, word: w[0], c: ['#12a7ab', '#1c3fa8', '#2f5bd0'][g] }); if (j % 2 === 1) it.push(wpick(u, l[B.sh([j, j - 1])[0]], 0, pk)) });
      it.push({ k: 'pairs', l: B.sh(l).slice(0, 5).map(i => [u.w[i][0], u.w[i][1], { pack: pk, id: 'w' + i }]) }); B.sh(l).slice(0, 3).forEach(i => it.push(wpick(u, i, 1, pk))); B.sh(l).slice(0, 2).forEach(i => it.push(wpick(u, i, 2, pk)));
    });
    B.sh(u.w.map((_, i) => i)).filter(i => u.w[i][0].length < 14 && !/[–(/]/.test(u.w[i][0])).slice(0, 4).forEach(i => it.push({ k: 'type', ru: u.w[i][1], emo: u.w[i][2], a: [u.w[i][0]], en: u.w[i][0], pack: pk, id: 'w' + i, tip: `Первая буква: ${u.w[i][0][0]}, всего букв: ${u.w[i][0].replace(/[^A-Za-z]/g, '').length}` }));
    return B.player(it, { back, done: fin('w') });
  }
  if (k === 'g') {
    let off; const it = B.sh(u.q.map((_, i) => gap(u, i, pk))).concat(B.sh([0, 1, 2, 3, 4, 5, 6, 7]).filter(i => u.s[i]).slice(0, 4).map(i => build(u, i, pk)));
    return { full: true, title: u.g[0], html: B.hd('Правило', back) + `<div class="wrap narrow"><article class="th" style="margin-top:8px"><h1>${esc(u.g[0])}</h1>${rule(u.g[1], pk)}</article><button class="btn big" style="margin:26px 0 40px" data-a="gogo">Потренироваться</button></div>`, after: () => { const g = u.g[1].filter(l => l.startsWith('= ')); B.act('gx', (i, el) => B.say(gtxt(g[i]), { pack: 'gr-' + u.lv, id: n + '.' + i, el })); B.act('gogo', () => { off = B.play(it, { back, done: fin('g') }) }) }, leave: () => off && off() };
  }
  if (k === 's') { const l = u.s.map((_, i) => i), it = l.map(i => build(u, i, pk)).concat(sample(l, 3).map(i => build(u, i, pk, 1))).concat(B.S.opt.nosay ? [] : sample(l, 4).map(i => ({ k: 'say', en: u.s[i][1][0], a: u.s[i][1], ru: u.s[i][0], pack: pk, id: 's' + i, auto: 1 }))); return B.player(it, { back, done: fin('s') }) }
  if (k === 't') return B.reader({ title: u.st[0], sub: `Урок ${n}, ${u.lv}`, back, lines: u.st[1], pack: pk, gl: (u.nt || []).concat(u.w.map(w => [w[0], w[1]])), foot: 'Ответить на вопросы', go: () => B.play(u.sq.map(q => { const o = B.sh(q.slice(1)); return { k: 'pick', ask: 'Ответьте по истории', txt: esc(q[0]), txtEn: 1, en: '', opts: o.map(t => ({ t, en: 1 })), i: o.indexOf(q[1]), info: '' } }), { back, done: fin('t'), xp: 12 }) });
  if (k === 'l') return B.player(listen(u, pk), { back, done: fin('l') });
  if (k === 'd') return B.dialog(u, pk, back, fin('d'));
  const it = B.sh([...sample(u.w.map((_, i) => i), 5).map((i, j) => wpick(u, i, j % 3, pk)), ...sample(u.q.map((_, i) => i), 4).map(i => gap(u, i, pk)), ...sample(u.s.map((_, i) => i), 4).map((i, j) => build(u, i, pk, j > 2 ? 1 : 0)), ...listen(u, pk).slice(0, 2)]);
  return B.player(it, { back, xp: 20, done: r => { if (r.sc >= 60) { const f = fin('c')(); B.S.en.u[n].sc = r.sc; const all = B.en.steps(n) === 7; return { ...f, h: all ? 'Урок пройден!' : 'Проверка сдана!', html: `<p>Результат: ${r.sc}%. ${n < ix.length ? `Впереди: «${esc(ix[n][3])}».` : 'Вы прошли весь курс. Откройте библиотеку и читайте!'}</p>` } } return { h: 'Почти получилось', html: `<p>Результат: ${r.sc}%. Чтобы закрыть урок, нужно 60%. Повторите слова и правило и попробуйте ещё раз.</p>`, next: [`en-u${n}-c`, 'Ещё раз'] } } });
}
const listen = (u, pk) => {
  const S = u.s.map((s, i) => ({ en: s[1][0], ru: s[0], id: 's' + i })), T = u.st[1].map((t, i) => ({ en: t[0], ru: t[1], id: 't' + i })).filter(t => t.en && t.en.length < 90 && t.en.length > 12), it = [];
  sample(S, 4).forEach(s => { const o = B.sh([s, ...sample(S.concat(T), 2, x => x.en === s.en)]); it.push({ k: 'pick', ask: 'Какую фразу вы услышали?', snd: 1, auto: 1, long: 1, pack: pk, id: s.id, en: s.en, ru: s.ru, opts: o.map(x => ({ t: x.en, en: 1 })), i: o.indexOf(s), info: esc(s.ru || '') }) });
  sample(u.w.map((_, i) => i), 3).forEach(i => it.push(wpick(u, i, 2, pk)));
  sample(T, 4).forEach(t => it.push({ k: 'build', ask: 'Соберите то, что услышали', snd: 1, auto: 1, long: 1, pack: pk, id: t.id, en: t.en, ru: t.ru, a: [t.en] }));
  sample(S.filter(s => s.en.split(' ').length <= 7), 2).forEach(s => it.push({ k: 'type', ask: 'Напишите то, что услышали', snd: 1, auto: 1, long: 1, pack: pk, id: s.id, en: s.en, ru: s.ru, a: u.s[+s.id.slice(1)][1] }));
  return it;
};

/* ---------- vocabulary ---------- */
const DL = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], DN = 20;
B.view('words', async a => {
  if (a[0] === 'go') return review();
  if (a[0] === 'my') return mine();
  if (a[0] === 'd') return deck(a[1], +a[2], a[3]);
  const due = B.due(), all = Object.keys(srs()).length, V = await B.get('data/voc.json'), lv = B.S.opt.vl || 'A1', D = V.decks[lv];
  return { tab: 'en', html: B.hd('Словарь', 'learn', `<a class="rnd" href="#find" aria-label="Поиск">${I('search')}</a>`) + `<div class="wrap">
<a class="cont" href="#words-${due ? 'go' : 'my'}" style="margin-top:4px">${B.tiles(340, 240)}<div><p>${all ? `В памяти ${all} ${B.pl(all, ['слово', 'слова', 'слов'])}` : 'Слова из уроков попадают сюда сами'}</p><h2>${due ? `Повторить: ${due}` : 'На сегодня всё повторено'}</h2><p>Слово возвращается через 1, 2, 4, 8, 16 дней и дальше, пока не запомнится навсегда.</p></div><div class="r"><span class="btn">${due ? 'Начать' : 'Мои слова'}</span></div></a>
<section class="sec"><h2>Наборы по уровням</h2><div class="chips">${DL.map(l => `<button class="chip ${l === lv ? 'on' : ''}" data-a="vl:${l}">${l}, ${V.n[l]}</button>`).join('')}</div><div class="list c2">${D.map((d, i) => { const k = d[2].filter(w => srs()[w]).length; return B.li(`words-d-${lv}-${i}`, String(i + 1), LC[lv] || '#12266d', esc(d[0]), esc(d[1]), k ? `<span class="tag ${k >= d[2].length ? 'g' : ''}">${k} из ${d[2].length}</span>` : '') }).join('')}</div><p class="xs mu" style="margin-top:14px">Список слов: Sloveli word list, CC BY-SA 4.0.</p></section></div>`, after: () => B.act('vl', l => { B.S.opt.vl = l; B.save(); B.re() }) };
}, { tab: 'en' });
const vload = l => B.get(`data/voc/${l}.json`);
const wsay = (en, el) => { const k = en.toLowerCase(); return B.get('data/wsnd.json').catch(() => ({})).then(m => B.say(en, { pack: m[k] && m[k][0], id: m[k] && m[k][1], el })) };
B.wsay = wsay;
async function deck(l, i, go) {
  const [W, V] = await Promise.all([vload(l), B.get('data/voc.json')]), d = V.decks[l][i], ws = d[2].map(k => W[k]).filter(Boolean), snd = await B.get('data/wsnd.json').catch(() => ({})), aud = w => { const m = snd[w[0].toLowerCase()] || []; return { pack: m[0], id: m[1] } };
  if (go) {
    const it = [], G = []; for (let j = 0; j < ws.length; j += 5) G.push(ws.slice(j, j + 5)); await Promise.all([...new Set(ws.map(w => aud(w).pack).filter(Boolean))].map(B.pack));
    G.forEach((g, gi) => { g.forEach(w => it.push({ k: 'intro', en: w[0], ru: w[1], ex: '', ipa: w[4], emo: '', word: l + '|' + d[2][ws.indexOf(w)], auto: 1, ...aud(w), c: ['#12a7ab', '#1c3fa8', '#2f5bd0', '#12266d'][gi % 4] })); it.push({ k: 'pairs', l: g.map(w => [w[0], w[1], aud(w)]) }); B.sh(g).slice(0, 3).forEach((w, j) => it.push(vpick(w, ws, j % 3, aud(w)))) });
    return B.player(it, { back: `words-d-${l}-${i}`, done: () => ({ next: V.decks[l][i + 1] ? [`words-d-${l}-${i + 1}`, 'Следующий набор'] : null }) });
  }
  return { tab: 'en', html: B.hd(esc(d[0]), 'words', `<span class="tag">${l}</span>`) + `<div class="wrap narrow"><a class="btn big" href="#words-d-${l}-${i}-go">Учить ${ws.length} ${B.pl(ws.length, ['слово', 'слова', 'слов'])}</a><div class="list" style="margin-top:16px">${ws.map((w, k) => `<button class="li" data-a="ws:${k}" style="min-height:54px;padding:9px 14px"><span><b class="en">${esc(w[0])}${w[4] ? ` <span class="mu sm" style="font-weight:400">[${esc(w[4])}]</span>` : ''}</b><small>${esc(w[1])}${w[3] ? `. ${esc(w[3])}` : ''}</small></span>${srs()[l + '|' + d[2][k]] ? '<span class="tag g">учу</span>' : I('sound', 22)}</button>`).join('')}</div></div>`, after: () => B.act('ws', (k, el) => wsay(ws[k][0], el)) };
}
const vpick = (w, ws, m, a, word) => { const f = m === 1 ? 0 : 1, l = B.sh([w, ...sample(ws, 3, x => x[1] === w[1] || x[0] === w[0])]); return { k: 'pick', ask: m === 1 ? `Как по-английски «${w[1]}»?` : m === 2 ? 'Что вы услышали?' : 'Что это значит?', snd: m !== 1, auto: m !== 1, long: 1, txt: m === 0 ? esc(w[0]) : '', txtEn: 1, en: m === 1 ? '' : w[0], ...a, opts: l.map(x => ({ t: x[f], en: f === 0 })), i: l.indexOf(w), info: `<span class="en">${esc(w[0])}</span> <span class="mu">${esc(w[1])}</span>${w[3] ? `<div class="mu sm">${esc(w[3])}</div>` : ''}`, word } };
/* every remembered word with its translation: course, decks, own words from books */
async function known(keys) {
  const cw = await B.get('data/words.json'), m = {}; cw.forEach(w => { m[w[0]] = [w[0], w[1], '', w[6] || '', w[4]] });
  const lv = [...new Set(keys.filter(k => k.includes('|')).map(k => k.split('|')[0]))], D = {}; await Promise.all(lv.map(async l => { D[l] = await vload(l).catch(() => ({})) }));
  return keys.map(k => { const s = srs()[k]; let w = m[k]; if (!w && k.includes('|')) { const [l, i] = k.split('|'); w = D[l][i] } if (!w && s && s.ru) w = [k, s.ru, '', '', '']; return w ? [k, w] : null }).filter(Boolean);
}
async function review() {
  const d = day(), keys = Object.keys(srs()).filter(k => srs()[k].d <= d).sort((a, b) => srs()[a].d - srs()[b].d).slice(0, 25), kn = await known(keys), cw = (await B.get('data/words.json')).map(w => [w[0], w[1]]), snd = await B.get('data/wsnd.json').catch(() => ({}));
  if (!kn.length) return { tab: 'en', html: B.hd('Повторение', 'words') + `<div class="wrap narrow sec ctr"><h2>Сейчас повторять нечего</h2><p class="mu" style="margin:10px 0 18px">Пройдите урок или возьмите новый набор слов.</p><a class="btn" href="#words">К словарю</a></div>` };
  const pool = kn.map(x => x[1]).concat(sample(cw, 30)), aud = w => { const m = snd[w[0].toLowerCase()] || []; return { pack: m[0], id: m[1] } };
  await Promise.all([...new Set(kn.map(x => aud(x[1]).pack).filter(Boolean))].map(B.pack));
  const it = B.sh(kn).map(([k, w]) => { const b = srs()[k].b, a = aud(w); return b >= 4 && w[0].length < 16 && !/[(/–]/.test(w[0]) ? { k: 'type', ru: w[1], a: [w[0]], en: w[0], ...a, word: k, tip: `Первая буква: ${w[0][0]}` } : vpick(w, pool, b <= 1 ? 0 : b === 2 ? 1 : 2, a, k) });
  return B.player(it, { back: 'words', done: () => ({ next: B.due() ? ['words-go', 'Ещё слова'] : null }) });
}
async function mine() {
  const keys = Object.keys(srs()).sort((a, b) => srs()[a].b - srs()[b].b), kn = await known(keys);
  return { tab: 'en', html: B.hd('Мои слова', 'words') + `<div class="wrap narrow"><p class="mu" style="margin-bottom:12px">${kn.length ? 'Сначала те, что запоминаются хуже.' : 'Здесь появятся слова из уроков, наборов и книг.'}</p><div class="list">${kn.slice(0, 400).map(([k, w]) => `<div class="li" style="min-height:54px;padding:9px 14px"><span><b class="en">${esc(w[0])}</b><small>${esc(w[1])}</small></span>${B.stars(5, Math.min(5, Math.ceil(srs()[k].b / 1.8)), 'var(--fill)')}<button class="rnd" style="width:36px;height:36px" data-a="wdel:${esc(k)}" aria-label="Убрать">${I('x', 18)}</button></div>`).join('')}</div></div>`, after: () => B.act('wdel', (k, el) => { delete srs()[k]; B.save(); el.closest('.li').remove() }) };
}
B.addWord = (en, ru) => { const s = srs(); if (s[en]) { B.toast('Это слово уже в вашем словаре'); return } s[en] = { b: 1, d: day() + 1, ru }; B.save(); B.toast('Добавлено в словарь') };

/* ---------- grammar handbook ---------- */
B.view('gram', async a => {
  const G = await B.get('data/gram.json');
  if (a[0]) { const g = G.find(x => x[0] === +a[0]), i = G.indexOf(g); B.pack(pn(g[0])); return { tab: 'en', title: g[2], html: B.hd('Грамматика', 'gram', `<span class="tag">${g[1]}</span>`) + `<div class="wrap narrow"><article class="th"><h1>${esc(g[2])}</h1>${rule(g[3], pn(g[0]))}</article><div class="btns" style="margin-top:24px"><a class="btn sec2" href="#en-u${g[0]}">Урок ${g[0]}</a><a class="btn" href="#en-u${g[0]}-g">Потренироваться</a></div><div class="btns" style="margin-top:12px">${G[i - 1] ? `<a class="btn sec2" href="#gram-${G[i - 1][0]}">Назад</a>` : ''}${G[i + 1] ? `<a class="btn sec2" href="#gram-${G[i + 1][0]}">Дальше</a>` : ''}</div></div>`, after: () => { const l = g[3].filter(x => x.startsWith('= ')); B.act('gx', (k, el) => B.say(gtxt(l[k]), { pack: 'gr-' + g[1], id: g[0] + '.' + k, el })) } } }
  const by = {}; G.forEach(g => (by[g[1]] = by[g[1]] || []).push(g));
  return { tab: 'en', html: B.hd('Грамматика', 'learn') + `<div class="wrap">${B.li('irr', 'list', '#12a7ab', 'Неправильные глаголы', 'Таблица с озвучкой и тренировкой')}${Object.entries(by).map(([l, x]) => `<section class="sec"><h2>${l} · ${LV[l]}</h2><div class="list c2">${x.map(g => B.li('gram-' + g[0], 'bulb', LC[l], esc(g[2]), '')).join('')}</div></section>`).join('')}</div>` };
}, { tab: 'en' });
B.view('irr', async a => {
  const V = await B.get('data/irr.json');
  if (a[0]) { const it = sample(V, 14).map((v, j) => { const f = 1 + j % 2, o = B.sh([v[f], ...sample([v[0], v[1], v[2], v[0] + 'ed', v[1] + 'ed', ...sample(V, 3).map(x => x[f])].filter((x, i, l) => x !== v[f] && l.indexOf(x) === i), 3)]); return { k: 'pick', ask: f === 1 ? 'Прошедшее время (вторая форма)' : 'Третья форма', txt: `${esc(v[0])} <span class="mu">${esc(v[3])}</span>`, txtEn: 1, en: v[0], opts: o.map(t => ({ t, en: 1 })), i: o.indexOf(v[f]), info: `<span class="en">${v.slice(0, 3).map(esc).join(' – ')}</span>` } }); return B.player(it, { back: 'irr' }) }
  return { tab: 'en', html: B.hd('Неправильные глаголы', 'gram') + `<div class="wrap narrow"><a class="btn big" href="#irr-go">Тренировка</a><div class="scr" style="margin-top:16px"><table class="tb"><tr><th>1</th><th>2</th><th>3</th><th>Перевод</th></tr>${V.map((v, i) => `<tr data-a="iv:${i}" style="cursor:pointer">${v.slice(0, 3).map(x => `<td class="en">${esc(x)}</td>`).join('')}<td>${esc(v[3])}</td></tr>`).join('')}</table></div></div>`, after: () => B.act('iv', i => B.say(V[i].slice(0, 3).join(', '), { pack: 'irr', id: 'v' + i })) };
}, { tab: 'en' });

/* ---------- sounds and reading ---------- */
B.view('ph', async a => {
  const P = await B.get('data/ph.json');
  if (!a[0]) return { tab: 'en', html: B.hd('Звуки и чтение', 'learn') + `<div class="wrap"><p class="mu" style="margin-bottom:14px">Если вы начинаете с нуля, пройдите эти уроки первыми. Вы научитесь читать английские слова и слышать разницу между похожими звуками.</p><div class="list c2">${P.map((p, i) => B.li('ph-' + i, B.S.en.ph[i] ? 'check' : String(i + 1), B.S.en.ph[i] ? '#12a7ab' : C, esc(p.t), esc(p.s))).join('')}</div></div>` };
  const i = +a[0], p = P[i]; let off; await B.pack('ph');
  const it = p.ex.map((e, k) => e.t === 'hear' ? { k: 'pick', ask: 'Какое слово вы услышали?', snd: 1, auto: 1, long: 1, en: e.o[0], pack: 'ph', id: `e${i}.${k}`, ...(() => { const o = B.sh(e.o); return { opts: o.map(t => ({ t, en: 1 })), i: o.indexOf(e.o[0]) } })(), info: `<span class="en">${esc(e.o[0])}</span> ${esc(e.r || '')}` } : { k: 'pick', ask: e.q, txt: e.w ? esc(e.w) : '', txtEn: 1, en: '', pack: e.w ? 'ph' : '', id: `e${i}.${k}`, after: e.w ? 1 : 0, ...(() => { const o = B.sh(e.o); return { opts: o.map(t => ({ t })), i: o.indexOf(e.o[0]) } })(), info: esc(e.r || '') });
  return { full: true, tab: 'en', html: B.hd(esc(p.t), 'ph') + `<div class="wrap narrow"><div class="th">${p.b.map((b, k) => b.p ? `<p>${mk(b.p)}</p>` : b.w ? `<div class="g2" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${b.w.map((w, j) => `<button class="cell" style="min-height:64px" data-a="phs:${k}.${j}"><span><b class="en" style="font-size:21px">${esc(w[0])}</b><small>${esc(w[1])}${w[2] ? ', ' + esc(w[2]) : ''}</small></span></button>`).join('')}</div>` : `<div class="miss">${mk(b.n)}</div>`).join('')}</div><button class="btn big" style="margin:26px 0 40px" data-a="gogo">Потренироваться</button></div>`, after: () => { B.act('phs', (k, el) => { const [x, y] = k.split('.'); B.say(p.b[x].w[y][3] || p.b[x].w[y][0], { pack: 'ph', id: `b${i}.${k}`, el }) }); B.act('gogo', () => { off = B.play(it, { back: 'ph', done: () => { B.S.en.ph[i] = 1; B.save(); return { next: P[i + 1] ? ['ph-' + (i + 1), 'Следующий урок'] : ['en-u1', 'К первому уроку'] } } }) }) }, leave: () => off && off() };
}, { tab: 'en' });

/* ---------- level test: goes up after right answers and down after mistakes ---------- */
B.view('level', async a => {
  if (!a[0]) return { tab: 'en', html: B.hd('Мой уровень', 'learn') + `<div class="wrap narrow"><div class="box co" style="padding:24px"><h2>Тест на 5 минут</h2><p style="margin:8px 0 18px">24 вопроса. Если отвечаете верно, вопросы становятся труднее. В конце приложение подскажет, с какого урока начать.</p><a class="btn" href="#level-go">Начать</a></div>${B.S.en.lv ? `<p style="margin-top:16px">Прошлый результат: <b>${B.S.en.lv}</b>. Курс начинается с урока ${B.S.en.from || 1}.</p>` : ''}<p class="mu" style="margin-top:14px">Не знаете ответ? Нажмите «Не знаю», это честнее, чем угадывать.</p></div>` };
  const L = await B.get('data/level.json'), lv = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
  return { full: true, html: `<div class="pl"><header class="hd"><a class="rnd" href="#level" aria-label="Закрыть">${I('x')}</a><div class="bar"><i id="xb" style="width:0"></i></div><span class="sm mu" id="xn"></span></header><div class="body" id="xv"></div><div class="foot"><div><button class="btn sec2 big" data-a="lva:9">Не знаю</button></div></div></div>`, after: () => {
    let cur = 1, n = 0, q, row = 0; const used = new Set(), hist = [];
    const next = () => {
      if (n >= 24) { const last = hist.slice(-14), sc = {}; last.forEach(([l, ok]) => { sc[l] = sc[l] || [0, 0]; sc[l][0] += ok; sc[l][1]++ }); let best = 0; for (const l in sc) if (sc[l][0] / sc[l][1] >= .6 && +l > best) best = +l; const lev = lv[best], ns = Math.min(5, best + 1); return B.get('data/en.json').then(ix => { const from = ix.find(u => u[1] === lv[best === 0 ? 0 : ns])[0]; B.S.en.lv = lev; B.S.en.from = from; B.xp(15); B.flush(); $('.foot').innerHTML = `<div><a class="btn big" href="#en-u${from}">Начать с урока ${from}</a></div>`; $('#xv').innerHTML = `<div class="res"><h1>Ваш уровень: ${lev}</h1><p>${LV[lev]}. Вам подойдёт урок ${from}: «${esc(ix[from - 1][3])}».</p><p class="mu">Если будет слишком легко или трудно, откройте любой другой урок: все они доступны.</p></div>` }) }
      const p = L[lv[cur]].map((x, i) => [x, lv[cur] + i]).filter(x => !used.has(x[1])), [x, id] = p[Math.floor(Math.random() * p.length)]; used.add(id); const o = B.sh(x.slice(1)); q = { i: o.indexOf(x[1]) }; $('#xb').style.width = n / 24 * 100 + '%'; $('#xn').textContent = `${n + 1} из 24`;
      $('#xv').innerHTML = `<h2 class="ask">${x[0].includes('___') ? 'Вставьте слово' : 'Что это значит?'}</h2><div class="prompt"><div class="txt en">${esc(x[0]).replace('___', '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>')}</div></div><div class="opts">${o.map((t, i) => `<button class="opt en" data-a="lva:${i}"><span class="k">${i + 1}</span>${esc(t === '-' ? 'ничего не нужно' : t)}</button>`).join('')}</div>`;
    };
    B.act('lva', i => { if (!q) return; const ok = +i === q.i ? 1 : 0; hist.push([cur, ok]); n++; row = ok ? Math.max(1, row + 1) : Math.min(-1, row - 1); if (row >= 2) { cur = Math.min(5, cur + 1); row = 0 } else if (row <= -2) { cur = Math.max(0, cur - 1); row = 0 } q = null; next() }); B.onkey = e => { if (/^[1-4]$/.test(e.key)) { const b = $$('.opt')[+e.key - 1]; if (b) b.click() } }; next();
  }, leave: () => { B.onkey = null } };
}, { tab: 'en' });

/* ---------- search ---------- */
B.sources.push(async () => { const [ix, G, W] = await Promise.all([B.get('data/en.json'), B.get('data/gram.json'), B.get('data/words.json')]); return [...ix.map(u => ({ t: u[3], s: `Английский, урок ${u[0]}: ${u[2]}`, h: 'en-u' + u[0], ic: 'talk', c: C, k: u[4] })), ...G.map(g => ({ t: g[2], s: 'Грамматика, ' + g[1], h: 'gram-' + g[0], ic: 'bulb', c: C, k: g[3].join(' ') })), ...W.map(w => ({ t: w[0], s: w[1], h: 'en-u' + w[3], ic: 'cards', c: '#12a7ab' })), ...[['Звуки и чтение', 'ph', 'алфавит произношение буквы'], ['Библиотека', 'books', 'книги читать чтение'], ['Письмо', 'write', 'эссе сочинение письмо writing ielts'], ['Собеседование', 'talk-iv', 'работа интервью виза job interview'], ['Экзамены IELTS и Multilevel', 'exam', 'listening reading'], ['Неправильные глаголы', 'irr', 'irregular'], ['Мой уровень', 'level', 'тест'], ['Живой ИИ-учитель', 'opts', 'gemini ключ']].map(([t, h, k]) => ({ t, h, k, s: 'Английский', ic: 'talk', c: C }))] });
})();
