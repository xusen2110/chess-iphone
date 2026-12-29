/* Spoken conversation with Madina: lesson dialogues, endless small talk, interview practice, live AI teacher. No send button. */
(() => {
const B = window.B, I = B.I, $ = B.$, $$ = B.$$, esc = B.esc, V = B.V, sleep = ms => new Promise(r => setTimeout(r, ms));
const pn = n => 'u' + String(n).padStart(2, '0'), one = l => l[Math.floor(Math.random() * l.length)];

/* ---------- general lines, recorded in the pack "gen" ---------- */
const G = B.GEN = {
  rep: ["Sorry, could you say that again?", "I didn't quite catch that. Could you repeat it, please?", "Pardon? Say it once more, please."],
  slow: ["Of course. I'll say it again.", "Sure, listen once more."],
  wait: ["Take your time.", "No hurry. Think about it.", "I'm listening."],
  hint: ["Let me help you. You can say:", "Try saying this:"],
  move: ["Never mind. Let's go on.", "That's all right. Let's continue."],
  ok: ["I see.", "Interesting!", "Great!", "Really?", "That's nice.", "Good for you!", "Wonderful!", "I understand."],
  bye: ["It was lovely talking to you. See you soon!", "You did very well today. Goodbye!", "Thank you for the conversation. I'm proud of you!"],
  hi: ["Hello! How nice to hear you. Let's have a chat.", "Hi there! I'm so glad you came. Shall we talk?", "Hello, my friend! I have a few questions for you today."],
  how: ["I'm very well, thank you!", "I'm fine, thanks for asking!"],
  me: ["I'm Madina. I'm your English teacher, and I love long conversations."],
  mean: ["Good question! Look at the screen."],
  thx: ["You're welcome!", "My pleasure!"],
  next: ["Thank you. Next question.", "Thank you for your answer.", "I see. Let's move on.", "All right, thank you."],
  ivbye: ["Thank you for coming today. We will let you know. Now let's look at your answers.", "That's the end of the interview. Well done! Let's look at your answers."]
};
const gen = async (k, S) => { const l = G[k], i = Math.floor(Math.random() * l.length); return S.say(l[i], { pack: 'gen', id: k + i }, k !== 'ok') };

/* ---------- what people usually ask in the middle of a conversation ---------- */
const ASK = [
  [/\b(repeat|again|say that again|pardon|once more|what did you say)\b/i, 'again'], [/\b(slow|slowly|slower)\b/i, 'slow'],
  [/\b(don't|do not|didn't|did not) understand\b|\bwhat do you mean\b/i, 'ru'], [/\b(help me|hint|i don't know|i do not know|no idea)\b/i, 'hint'],
  [/what (?:does|is|do) (?:the word )?["']?([a-z' -]+?)["']? means?\b/i, 'mean'], [/\bhow are you\b/i, 'how'], [/\bwhat(?:'s| is) your name\b|\bwho are you\b/i, 'me'],
  [/\b(stop|finish|bye|goodbye|good bye|see you)\b[^a-z]*$/i, 'bye'], [/^\W*(thank you|thanks)\W*$/i, 'thx']
];
const match = B.pat1 = (pat, text) => { const t = ' ' + text.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/ +/g, ' ').trim() + ' ', u = ' ' + B.toks(text).join(' ') + ' '; return pat.split('|').some(a => a === '*' || a.split('&').every(p => { const q = ' ' + p.trim() + ' '; return t.includes(q) || u.includes(q) })) };

/* ---------- the stage ---------- */
const wave = `<div class="wv" id="wv" aria-hidden="true">${'<i></i>'.repeat(12)}</div>`;
const stage = (title, sub) => `<div class="tk"><div class="stage">${B.archMadina('ta')}<div class="top"><button class="rnd" data-a="tkx" aria-label="Закончить">${I('back')}</button><h3>${esc(title)}<small id="tks">${esc(sub || '')}</small></h3><button class="rnd" data-a="tkr" id="tkr" aria-label="Перевод">${I('cc')}</button></div></div>
<div class="say"><div class="cap" id="cap"></div><div class="ls" id="ls" hidden>${wave}<b id="lt">Слушаю вас<small id="lh">Говорите, я отвечу сама</small></b></div><form id="kf" hidden style="display:flex;gap:10px;max-width:680px;width:100%;margin:0 auto"><input class="fld" id="ki" autocomplete="off" autocapitalize="off" placeholder="Ответ по-английски" enterkeyhint="send"><button class="btn" aria-label="Ответить">${I('next')}</button></form>
<div class="ctl" id="ctl"><button class="rnd" data-a="tkh" aria-label="Подсказка">${I('bulb', 26)}</button><button class="rnd m" data-a="tkm" id="tkm" aria-label="Микрофон">${I('mic', 32, 2.1)}</button><button class="rnd e" data-a="tkx" aria-label="Закончить">${I('x', 26, 2.6)}</button></div></div></div>`;

/* one conversation session: captions, listening, typing instead of the microphone */
class Talk {
  constructor(o) { this.o = o; this.tr = B.S.opt.tr !== 0; this.alive = true; this.typing = false; this.log = []; this.fix = []; this.n = 0; this.t0 = Date.now(); this.spoke = 0 }
  mount() {
    const mad = $('.mad'); V.mouth = k => { mad.classList.toggle('o1', k === 1); mad.classList.toggle('o2', k === 2) }; this.mad = mad;
    const bars = $$('#wv i'); let hist = new Array(12).fill(0); V.level = v => { hist.push(v); hist.shift(); bars.forEach((b, i) => { b.style.height = 12 + Math.min(88, hist[i] * 130) + '%' }) };
    B.act('tkx', () => this.quit()); B.act('tkr', () => { this.tr = !this.tr; B.S.opt.tr = this.tr ? 1 : 0; B.save(); $$('.say .r').forEach(r => { r.hidden = !this.tr }) }); B.act('tkh', () => this.hint && this.hint()); B.act('tkm', () => this.tap());
    $('#kf').onsubmit = e => { e.preventDefault(); const t = $('#ki').value.trim(); if (t && this.wait) { $('#ki').value = ''; this.got(t) } };
    this.tick = setInterval(() => { const s = $('#tks'); if (s && this.run) s.textContent = `${this.o.sub ? this.o.sub + ', ' : ''}${B.mins((Date.now() - this.t0) / 1000)}` }, 1000);
  }
  cap(html, add) { const c = $('#cap'); if (!c) return; if (add) c.insertAdjacentHTML('beforeend', html); else c.innerHTML = html; c.scrollTop = c.scrollHeight }
  state(s, big, small) { const l = $('#ls'); if (!l) return; l.hidden = !s; if (s) { $('#lt').firstChild.data = big; $('#lh').textContent = small || '' } const m = $('#tkm'); if (m) m.classList.toggle('off', s !== 'listen'); if (this.mad) this.mad.classList.toggle('lis', s === 'listen') }
  gate(text, go) {
    this.state(null); $('#ctl').hidden = true; const has = B.S.opt.asr;
    this.cap(`<div style="display:grid;gap:12px"><h2>${text.h}</h2><p>${text.p}</p><button class="btn big tu" id="gs">${I('mic', 22)}Начать разговор</button><button class="btn sec2" id="gk">${I('keyb', 22)}Отвечать на клавиатуре</button>${has ? '' : '<p class="xs mu">При первом запуске загрузится распознавание речи, 58 МБ. Лучше по Wi-Fi. Дальше оно работает без интернета, а ваш голос не покидает телефон.</p>'}</div>`);
    $('#gs').onclick = async () => { V.unlock(); if (await this.open()) { this.start(go) } }; $('#gk').onclick = () => { V.unlock(); this.typing = true; this.start(go) };
  }
  async open() {
    this.cap('<h2>Готовлю микрофон…</h2><p class="mu" id="gp">Разрешите доступ, если телефон спросит.</p><div class="bar"><i id="gb" style="width:0"></i></div>');
    try { await V.open({ end: this.o.end || 900, load: p => { const b = $('#gb'); if (b) { b.style.width = p * 100 + '%'; $('#gp').textContent = `Загружаю распознавание речи, один раз: ${Math.round(p * 100)}%` } } }); V.mute(true); V.on.start = () => { if (!this.wait) return; clearTimeout(this.sil); this.spoke = 1; this.state('listen', 'Слышу вас', 'Говорите дальше, я подожду') }; V.on.busy = () => this.wait && this.state('think', 'Секунду…', 'Разбираю, что вы сказали'); V.on.text = m => { if (this.wait) this.got(m.text, m.sec) }; return true }
    catch (e) { this.cap(`<div style="display:grid;gap:12px"><h2>Микрофон не включился</h2><p>${esc(e.message)}</p><button class="btn" id="g1">Попробовать ещё раз</button><button class="btn sec2" id="g2">Отвечать на клавиатуре</button></div>`); $('#g1').onclick = async () => { if (await this.open()) this.start(this.go) }; $('#g2').onclick = () => { this.typing = true; this.start(this.go) }; return false }
  }
  start(go) { this.go = go; this.run = true; this.t0 = Date.now(); $('#ctl').hidden = false; $('#kf').hidden = !this.typing; this.cap(''); go().catch(e => { if (this.alive) { console.error(e); this.cap(`<p>${esc(e.message || 'Разговор прервался')}</p>`) } }) }
  /* Madina says a line */
  async say(en, a, quiet, ru) { if (!this.alive) throw 0; V.mute(true); if (!quiet) this.cap(`<p class="e en">${esc(en)}</p>${ru ? `<p class="r" ${this.tr ? '' : 'hidden'}>${esc(ru)}</p>` : ''}`); this.state(null); this.speaking = true; await V.say(en, a || {}); this.speaking = false; if (!this.alive) throw 0; await sleep(180) }
  /* listen until the person has answered; tms = when to offer help */
  listen(tms = 9000) {
    if (!this.alive) return Promise.reject(0); this.spoke = 0;
    return new Promise((res, rej) => {
      this.wait = res; this.rej = rej; const arm = k => { clearTimeout(this.sil); this.sil = setTimeout(() => { if (!this.wait) return; if (k === 0) { this.hint && this.hint(true); arm(1) } else if (k === 1) { V.mute(true); V.say(G.wait[0], { pack: 'gen', id: 'wait0' }).then(() => { if (this.wait && !this.typing) V.mute(false) }); arm(2) } }, k ? 14000 : tms) }; arm(0);
      if (this.typing) { this.state('listen', 'Ваш ответ', 'Напишите и нажмите Enter'); $('#ki').focus() } else { V.mute(false); this.state('listen', 'Слушаю вас', 'Говорите, я отвечу сама') }
    });
  }
  got(t, sec) { const w = this.wait; if (!w) return; this.wait = null; clearTimeout(this.sil); V.mute(true); this.state(null); w({ t: (t || '').trim(), sec: sec || 0 }) }
  tap() { if (this.speaking) { V.hush(); return } if (this.typing) return; if (this.paused) { this.paused = false; V.mute(false); this.state('listen', 'Слушаю вас', 'Говорите, я отвечу сама') } else if (this.wait) { this.paused = true; V.mute(true); this.state('pause', 'Пауза', 'Нажмите на микрофон, чтобы продолжить') } }
  heard(t) { this.n++; this.log.push(t); const f = B.check(t, 2); this.fix.push(...f.map(x => ({ ...x, t }))); this.cap(`<p class="me">${esc(t)}</p>${f.length ? `<div class="fix">${f.map(x => `<b>${esc(x.from)}</b> лучше так: <b class="en">${esc(x.to)}</b>. ${esc(x.why)}`).join('<br>')}</div>` : ''}`, true); return f }
  stop() { this.alive = false; this.run = false; clearInterval(this.tick); clearTimeout(this.sil); this.wait = null; V.level = () => { }; V.close(); V.live.alive && V.live.finish() }
  quit() { this.stop(); B.go(this.o.back) }
  end(html) { this.stop(); const c = $('.tk'); if (!c) return; document.body.classList.add('full'); $('#v').innerHTML = `<div class="pl"><div class="body"><div class="res" style="justify-items:stretch;text-align:left;margin:0;padding-top:calc(20px + var(--st))">${html}</div></div></div>`; scrollTo(0, 0) }
}
const fixes = l => l.length ? `<section class="sec"><h2>Что поправить</h2><div class="list">${l.slice(0, 8).map(x => `<div class="box"><p><s class="mu">${esc(x.from)}</s> <b class="en">${esc(x.to)}</b></p><p class="sm mu">${esc(x.why)}</p></div>`).join('')}</div></section>` : `<div class="box tl" style="margin-top:14px">Типичных ошибок в ваших ответах я не заметила.</div>`;

/* ---------- a scripted turn: question, answer, reaction ---------- */
async function turn(S, m, key, pack, last) {
  let miss = 0; const ask = () => S.say(m.en, { pack, id: 'm' + key }, false, m.ru);
  S.hint = auto => { if (!m.h.length || $('.hint')) return; const h = one(m.h), j = m.h.indexOf(h); S.cap(`<button class="hint en" data-a="thh:${j}">${I('sound', 20)}<span>${esc(h)}</span></button>`, true); B.act('thh', async () => { if (S.speaking) return; V.mute(true); await V.say(h, { pack, id: `h${key}.${j}` }); if (S.wait && !S.typing && !S.paused) V.mute(false) }) };
  await ask();
  for (; ;) {
    const { t } = await S.listen(8000 + m.en.length * 25);
    if (!/[a-z]{2}|\bi\b|\d/i.test(t)) { if (++miss > 2) break; await gen('rep', S); await ask(); continue }
    const q = ASK.map(([re, k]) => { const x = t.match(re); return x && [k, x] }).find(Boolean), hit = m.ok.find(a => a[0] !== '*' && match(a[0], t));
    if (q && !(hit && q[0] !== 'bye') && t.split(' ').length < 9) {
      const [k, x] = q; S.cap(`<p class="me">${esc(t)}</p>`, true);
      if (k === 'bye') { await gen('bye', S); return 'bye' }
      if (k === 'hint') { S.hint(); continue }
      if (k === 'mean') { const d = B.dict ? await B.dict(x[1].trim()) : null; await gen('mean', S); S.cap(`<p class="e en">${esc(x[1])}</p><p>${d ? esc(d.ru) : 'Этого слова нет в словаре.'}</p>`); await sleep(2600); await ask(); continue }
      if (k === 'ru') { S.tr = true; await gen('slow', S); await ask(); continue }
      if (k === 'how' || k === 'me' || k === 'thx') { await gen(k, S); await sleep(300); await ask(); continue }
      await gen('slow', S); await ask(); continue;
    }
    const a = hit || m.ok.find(z => z[0].split('|').includes('*'));
    if (!a) { S.cap(`<p class="me">${esc(t)}</p>`, true); if (++miss > 1) { await gen('move', S); break } await gen('rep', S); S.hint(); continue }
    const f = S.heard(t), j = m.ok.indexOf(a); await sleep(f.length ? 1500 : 500);
    if (a[1]) await S.say(a[1], { pack, id: `r${key}.${j}` }, false, a[2]); else if (!last) await gen('ok', S); await sleep(260); break;
  }
  return 'ok';
}
const result = (S, h, back, next) => { const mins = (Date.now() - S.t0) / 1000, w = S.log.join(' ').split(/\s+/).filter(Boolean).length; B.xp(Math.min(40, 6 + S.n * 3)); B.beep('end'); return `<h1>${h}</h1><div class="stat"><div><b>${S.n}</b><small>${B.pl(S.n, ['ответ', 'ответа', 'ответов'])}</small></div><div><b>${w}</b><small>слов сказано</small></div><div><b>${B.mins(mins)}</b><small>время</small></div></div>${fixes(S.fix)}<div class="btns" style="margin-top:22px"><a class="btn sec2" href="#${back}">Готово</a>${next ? `<a class="btn" href="#${next[0]}">${next[1]}</a>` : ''}</div>` };

/* lesson dialogue */
B.dialog = (u, pack, back, done) => { const S = new Talk({ back, sub: '' }); B.pack('gen'); return { full: true, html: stage('Мадина', u.d[0]), leave: () => S.stop(), after: () => { S.mount(); S.gate({ h: esc(u.d[0]), p: `${esc(u.d[1])} Мадина заговорит первой. Отвечайте вслух, когда увидите «Слушаю вас».` }, async () => { for (let i = 0; i < u.d[2].length; i++) if (await turn(S, u.d[2][i], i, pack, i === u.d[2].length - 1) === 'bye') break; const r = S.n >= 2 && done ? done() : null; S.end(result(S, 'Отличный разговор!', back, r && r.next)) }) } } };

/* endless small talk without AI: questions from all lessons up to the person's level */
async function mix() {
  const ix = await B.get('data/en.json'), S = new Talk({ back: 'talk', sub: 'Разговор' }), done = ix.filter(u => (B.S.en.u[u[0]] || {}).d || (B.S.en.u[u[0]] || {}).c).map(u => u[0]), top = Math.max(6, (B.S.en.from || 1) + 4, ...done), pool = ix.filter(u => u[0] <= top).map(u => u[0]); B.pack('gen');
  return { full: true, html: stage('Мадина', 'Разговор'), leave: () => S.stop(), after: () => { S.mount(); S.gate({ h: 'Поболтаем?', p: 'Мадина задаст вопросы на разные темы вашего уровня. Можно попросить: «Repeat, please», «Slowly, please» или «What does … mean?». Чтобы закончить, скажите «Goodbye».' }, async () => {
    await gen('hi', S); const used = new Set(); let k = 0;
    while (k < 12) { const n = one(pool), u = await B.unit(n), l = u.d[2].map((m, i) => [m, i]).filter(([m]) => /\?/.test(m.en) && !used.has(m.en) && m.en.length < 170 && !/^(so|and|then|next|now)\b/i.test(m.en)); if (!l.length) { if (used.size > 300) break; pool.length > 1 && pool.splice(pool.indexOf(n), 1); continue } const [m, i] = one(l); used.add(m.en); await B.pack(pn(n)); if (await turn(S, m, i, pn(n)) === 'bye') break; if (++k === 12) await gen('bye', S) }
    S.end(result(S, 'Приятно поговорили!', 'talk', ['talk-mix', 'Ещё раз']));
  }) } };
}

/* ---------- interview: long answers, a report at the end ---------- */
const LINK = /\b(because|however|although|for example|for instance|moreover|furthermore|therefore|besides|firstly|secondly|finally|in addition|as a result|on the other hand|so that|while|whereas|actually|in my opinion|i believe|i think)\b/gi, FILL = /\b(um+|uh+|er+|hmm|you know|like,|well,)\b/gi;
let LEV = null;
const levels = async () => { if (LEV) return LEV; const L = {}; for (const l of ['C2', 'C1', 'B2', 'B1', 'A2', 'A1']) { try { const d = await B.get(`data/voc/${l}.json`); for (const k in d) L[d[k][0].toLowerCase()] = l } catch (e) { } } return LEV = L };
B.rate = async (text, sec, q) => {                                 // analysis of one spoken or written answer
  const w = B.toks(text), n = w.length, L = await levels(), hi = [...new Set(w.filter(x => ['B1', 'B2', 'C1', 'C2'].includes(L[x]) && x.length > 3))], ln = [...new Set((text.match(LINK) || []).map(x => x.toLowerCase()))], fl = (text.match(FILL) || []).length, fx = B.check(text, 6), key = (q && q.k || []).filter(k => match(k, text)).length;
  const need = q && q.min || 25; let s = 20 + Math.min(40, n / need * 40) + Math.min(14, ln.length * 5) + Math.min(14, hi.length * 3) + Math.min(12, new Set(w).size / Math.max(1, n) * 14) - fx.length * 5 - Math.max(0, fl - 2) * 2; if (n < 5) s = Math.min(s, 20); s = Math.round(Math.max(5, Math.min(98, s)));
  const tips = []; if (n < need * .6) tips.push(`Ответ короткий: ${n} ${B.pl(n, ['слово', 'слова', 'слов'])}. Постарайтесь сказать хотя бы ${need}: добавьте причину и пример.`); if (!ln.length && n > 8) tips.push('Свяжите мысли словами because, for example, however.'); if (fl > 3) tips.push('Много пауз-заполнителей. Лучше короткая тишина, чем «um».'); if (sec > 6 && n / sec * 60 < 70) tips.push('Говорите чуть быстрее и ровнее, около 100–130 слов в минуту.'); if (sec > 6 && n / sec * 60 > 190) tips.push('Говорите спокойнее, около 100–150 слов в минуту.');
  return { n, sec, wpm: sec > 3 ? Math.round(n / sec * 60) : 0, hi, ln, fl, fx, s, tips };
};
async function interview(id, qi) {
  const D = await B.get('data/iv.json'), T = D.find(x => x.id === id), S = new Talk({ back: 'talk-iv', sub: T.t, end: 1700 }), ans = []; B.pack('gen'); B.pack('iv-' + id); const pk = 'iv-' + id, list = qi != null ? [T.q[qi]] : T.r ? B.sh(T.q).slice(0, T.r) : T.q;
  return { full: true, html: stage(T.who || 'Мадина', T.t), leave: () => S.stop(), after: () => { S.mount(); S.gate({ h: esc(T.t), p: `${esc(T.about)} Отвечайте развёрнуто. Когда вы закончите и помолчите около трёх секунд, прозвучит следующий вопрос. В конце будет разбор каждого ответа и образец.` }, async () => {
    if (T.hi && qi == null) await S.say(T.hi[0], { pack: pk, id: 'hi' }, false, T.hi[1]);
    for (let i = 0; i < list.length; i++) {
      const q = list[i], k = T.q.indexOf(q); S.hint = () => { if (!$('.hint')) S.cap(`<div class="hint" style="display:block"><b>Как построить ответ</b><br>${esc(q.tip)}</div>`, true) };
      if (q.card) { await S.say(q.en, { pack: pk, id: 'q' + k }, false, q.ru); S.cap(`<div class="box en">${q.card.map(esc).join('<br>')}</div>`, true); S.state('think', 'Подготовка: 1 минута', 'Нажмите на микрофон, если готовы раньше'); await new Promise(r => { const t = setTimeout(r, 60000); S.tapReady = () => { clearTimeout(t); r() } }); S.tapReady = null } else await S.say(q.en, { pack: pk, id: 'q' + k }, false, q.ru);
      let text = '', sec = 0, bye = false;
      for (; ;) { /* the answer may consist of several parts with pauses */
        const r = await (text ? Promise.race([S.listen(60000), new Promise(z => { S.pz = setTimeout(() => z(null), 2600); const o = V.on.start; V.on.start = () => { clearTimeout(S.pz); o && o() } })]) : S.listen(12000)); clearTimeout(S.pz); if (!r) { S.wait = null; clearTimeout(S.sil); V.mute(true); break }
        if (!/[a-z]{2}/i.test(r.t)) { if (text) break; await gen('rep', S); continue } if (!text && /\b(repeat|say that again|pardon)\b/i.test(r.t) && r.t.split(' ').length < 9) { await S.say(q.en, { pack: pk, id: 'q' + k }, false, q.ru); continue } if (/^\W*(stop|goodbye|bye)\W*$/i.test(r.t)) { bye = true; break }
        text += (text ? ' ' : '') + r.t; sec += r.sec; S.cap(`<p class="me">${esc(r.t)}</p>`, true); if (S.typing) break; S.state('listen', 'Продолжайте', 'Или помолчите, и я задам следующий вопрос');
      }
      S.state(null); if (text) { S.n++; S.log.push(text); ans.push({ q, k, text, sec }) } if (bye) break; if (i < list.length - 1) await gen('next', S);
    }
    if (qi == null) await gen('ivbye', S); const R = []; for (const a of ans) R.push(await B.rate(a.text, a.sec, a.q)); const sc = R.length ? Math.round(R.reduce((x, y) => x + y.s, 0) / R.length) : 0; if (R.length > 1) { B.S.iv.push({ id, d: Date.now(), s: sc, n: R.length }); B.save() } B.xp(5 + R.length * 4); B.beep('end');
    S.end(`<h1>${sc >= 75 ? 'Сильное интервью!' : sc >= 50 ? 'Хорошая тренировка!' : 'Начало положено!'}</h1><p class="mu">Общая оценка: ${sc} из 100. Она учитывает длину, связность, словарь и ошибки, но не заменяет живого экзаменатора.</p><div class="list" style="margin-top:14px">${ans.map((a, i) => { const r = R[i]; return `<details class="box" ${i ? '' : 'open'}><summary style="cursor:pointer"><b class="en">${esc(a.q.en)}</b> <span class="tag ${r.s >= 70 ? 'g' : r.s < 45 ? 'r' : ''}">${r.s}</span></summary><div class="th" style="margin-top:12px"><p class="en">${esc(a.text)}</p><p class="sm mu">${r.n} ${B.pl(r.n, ['слово', 'слова', 'слов'])}${r.wpm ? `, ${r.wpm} слов в минуту` : ''}${r.hi.length ? `. Сильные слова: <span class="en">${r.hi.slice(0, 8).map(esc).join(', ')}</span>` : ''}</p>${r.fx.map(x => `<div class="miss"><s>${esc(x.from)}</s> <b class="en">${esc(x.to)}</b><br><span class="sm">${esc(x.why)}</span></div>`).join('')}${r.tips.map(t => `<p class="sm">${esc(t)}</p>`).join('')}<div class="ruleex"><button class="snd sm2" data-a="iva:${a.k}" aria-label="Послушать образец">${I('sound', 20)}</button><div><small>Образец ответа</small><div class="en" style="font-size:17px">${esc(a.q.a)}</div></div></div></div></details>` }).join('')}</div><div class="btns" style="margin-top:22px"><a class="btn sec2" href="#talk-iv">Готово</a><a class="btn" href="#talk-iv-${id}">Ещё раз</a></div>`);
    B.act('iva', (k, el) => B.say(T.q[k].a, { pack: pk, id: 'a' + k, el }));
  }); const tap = S.tap.bind(S); S.tap = () => S.tapReady ? S.tapReady() : tap() } };
}
B.view('ivq', async a => { const D = await B.get('data/iv.json'), T = D.find(x => x.id === a[0]); B.pack('iv-' + T.id); return { tab: 'talk', html: B.hd(esc(T.t), 'talk-iv') + `<div class="wrap narrow"><p class="mu" style="margin-bottom:14px">${esc(T.about)}</p><a class="btn big tu" href="#talk-iv-${T.id}">${I('mic', 22)}Начать интервью</a><section class="sec"><h2>Вопросы и образцы</h2><div class="list">${T.q.map((q, k) => `<details class="box"><summary style="cursor:pointer"><b class="en">${esc(q.en)}</b><small class="mu" style="display:block">${esc(q.ru)}</small></summary><div class="th" style="margin-top:12px"><p class="sm"><b>Как построить ответ.</b> ${esc(q.tip)}</p>${q.card ? `<div class="fcard en">${q.card.map(esc).join('<br>')}</div>` : ''}<div class="ruleex"><button class="snd sm2" data-a="iva:${k}" aria-label="Послушать">${I('sound', 20)}</button><div class="en" style="font-size:17px">${esc(q.a)}</div></div><a class="btn sec2" href="#talk-iv-${T.id}-${k}">Ответить на этот вопрос</a></div></details>`).join('')}</div></section></div>`, after: () => B.act('iva', (k, el) => B.say(T.q[k].a, { pack: 'iv-' + T.id, id: 'a' + k, el })) } }, { tab: 'talk' });

/* ---------- live AI teacher ---------- */
const ROLE = {
  free: ['Свободный разговор', 'О чём угодно, как с подругой', l => `You are Madina, a warm, witty English teacher from Samarkand talking by voice with a Russian-speaking learner whose level is ${l}. Have a natural spoken conversation. Speak clearly, at a pace that suits ${l}, in 1 to 3 short sentences, then ask one question. If the learner makes an important mistake, gently say the correct version in one short sentence and go on. If they are stuck or ask in Russian, explain briefly in Russian and return to English. Never use lists or markup.`],
  iv: ['Собеседование', 'Настоящее интервью и честный отзыв', l => `You are a friendly but professional interviewer conducting a realistic job interview by voice in English with a Russian-speaking candidate, level ${l}. First ask which position they want. Then ask one question at a time, react to the answers and ask follow-up questions. After about eight questions give short spoken feedback: two strengths, two things to improve, and better versions of two of their sentences. Speak in short sentences, no lists or markup.`],
  ielts: ['IELTS Speaking', 'Три части и оценка', l => `You are an IELTS Speaking examiner. Conduct a realistic test by voice: part 1 (four short questions), part 2 (give a cue card topic, let the candidate speak up to two minutes), part 3 (four abstract questions). One question at a time. At the end estimate a band for fluency, vocabulary, grammar and pronunciation and give two pieces of advice in Russian. Say clearly that it is only an estimate.`],
  role: ['Ситуации', 'Аэропорт, врач, магазин, отель', l => `You play everyday situations by voice with a Russian-speaking learner of English, level ${l}. First ask which situation they want: airport, doctor, hotel, shop, restaurant, police or phone call. Then play the other person realistically, one short turn at a time, and add one small unexpected problem. Afterwards praise them and correct two mistakes. No lists or markup.`],
  math: ['Репетитор по математике', 'Объясняет по-русски, шаг за шагом', () => `Ты Мадина, терпеливый репетитор по математике. Говори по-русски, голосом, короткими фразами и без формул в виде символов: проговаривай их словами. Готовишь ученика к национальному сертификату Узбекистана по математике на оценку A плюс. Сначала спроси, какая тема или задача непонятна. Объясняй по одному шагу и после каждого шага задавай короткий вопрос, понял ли ученик. Не давай ответ сразу, подводи к нему.`]
};
async function free(r) {
  const R = ROLE[r] || ROLE.free, lv = B.S.en.lv || 'A2', S = new Talk({ back: 'talk', sub: R[0] });
  return { full: true, html: stage('Мадина', R[0]), leave: () => S.stop(), after: () => { S.mount(); S.gate({ h: R[0], p: `${R[1]}. Это живой ИИ Google Gemini с вашим ключом: можно перебивать и говорить о чём угодно.` }, () => { }); $('#gk').remove(); const x = $('.xs', $('#cap')); if (x) x.textContent = 'Нужен интернет. Голос уходит в Google, поэтому не говорите личного. У бесплатного ключа есть дневной лимит.';
    $('#gs').onclick = async () => {
      let she = '', you = ''; const draw = () => S.cap(`${you ? `<p class="me">${esc(you)}</p>` : ''}${she ? `<p class="e en">${esc(she)}</p>` : ''}`);
      S.run = true; S.t0 = Date.now(); $('#ctl').hidden = false; S.cap('<h2>Соединяю…</h2>'); S.hint = () => V.live.send('Give me a short hint: what could I answer? Say one example sentence.');
      S.tap = () => { V.live.paused = !V.live.paused; S.state(V.live.paused ? 'pause' : 'listen', V.live.paused ? 'Пауза' : 'Слушаю вас', V.live.paused ? 'Нажмите на микрофон, чтобы продолжить' : 'Говорите, можно перебивать') };
      try { await V.live.start({ sys: R[2](lv), first: r === 'math' ? 'Поздоровайся и начни.' : 'Greet me and start.', on: { state: s => S.alive && S.state(s === 'speak' ? null : 'listen', 'Слушаю вас', 'Говорите, можно перебивать'), you: t => { if (she) { S.log.push(you); you = ''; she = '' } you += t; draw() }, she: t => { she += t; draw() }, turn: () => { if (you) S.n++ }, err: m => { S.state('pause', 'Разговор остановлен', ''); S.cap(`<p>${esc(m)}</p><a class="btn sec2" href="#opts">Настройки</a>`) } } }) } catch (e) { S.cap(`<p>${esc(e.message)}</p>`) }
    } } };
}

/* ---------- reading aloud with feedback ---------- */
async function aloud() { const ix = await B.get('data/en.json'), n = B.en.next(ix)[0], ns = [...new Set([n, Math.max(1, n - 1), Math.max(1, n - 2)])], us = await Promise.all(ns.map(B.unit)); await Promise.all(ns.map(x => B.pack(pn(x)))); const it = B.sh(us.flatMap((u, k) => u.s.map((s, i) => ({ k: 'say', en: s[1][0], a: s[1], ru: s[0], pack: pn(ns[k]), id: 's' + i, auto: 1 })))).slice(0, 10); return B.player(it, { back: 'talk' }) }

B.view('talk', async a => {
  if (a[0] === 'mix') return mix(); if (a[0] === 'free') return B.S.opt.gkey ? free(a[1] || 'free') : { html: B.hd('Живой разговор', 'talk') + `<div class="wrap narrow"><p>Для свободного разговора нужен бесплатный ключ Google Gemini. Его можно вставить в настройках за две минуты.</p><a class="btn" style="margin-top:14px" href="#opts">Открыть настройки</a></div>` };
  if (a[0] === 'say') return aloud(); if (a[0] === 'iv' && a[1]) return interview(a[1], a[2] != null ? +a[2] : null);
  if (a[0] === 'iv') { const D = await B.get('data/iv.json'), by = {}; D.forEach(d => (by[d.g] = by[d.g] || []).push(d)); return { tab: 'talk', html: B.hd('Собеседование', 'talk') + `<div class="wrap"><p class="mu" style="margin-bottom:6px">Вопросы звучат голосом, вы отвечаете вслух. После интервью каждый ответ разбирается: ошибки, словарь, темп и образец.</p>${Object.entries(by).map(([g, l]) => `<section class="sec"><h2>${esc(g)}</h2><div class="list c2">${l.map(d => { const s = B.S.iv.filter(x => x.id === d.id).pop(); return B.li('ivq-' + d.id, d.ic || 'bag', '#1c3fa8', esc(d.t), `${d.q.length} ${B.pl(d.q.length, ['вопрос', 'вопроса', 'вопросов'])}, ${d.lv}`, s ? `<span class="tag g">${s.s}</span>` : '') }).join('')}</div></section>`).join('')}</div>` } }
  const ix = await B.get('data/en.json'), cur = B.en.next(ix), key = !!B.S.opt.gkey, by = {}; ix.forEach(u => (by[u[1]] = by[u[1]] || []).push(u)); const lv = B.S.opt.tl || cur[1], us = await Promise.all(by[lv].map(u => B.unit(u[0])));
  return { tab: 'talk', html: `<div class="hero" style="height:calc(360px + var(--st));background:var(--de)">${B.archMadina('hm').replace('class="amad"', 'class="amad" style="position:absolute;inset:0;width:100%;height:100%"')}</div><div class="sheet1"><div class="band">${B.band()}</div><div class="wrap">
<h1 style="margin-top:18px">Разговор</h1><p class="mu" style="margin-top:4px">Мадина говорит, вы отвечаете вслух. Кнопку «отправить» нажимать не нужно.</p><div class="g3" style="margin-top:16px"><a class="btn big tu" href="#talk-${key ? 'free' : 'mix'}">${I('mic', 24)}Поговорить с Мадиной</a>${key ? `<a class="btn big sec2" href="#talk-mix">Разговор без интернета</a>` : ''}<a class="btn big co" href="#talk-iv">${I('bag', 24)}Собеседование</a></div>
${key ? `<section class="sec"><h2>Живой ИИ-учитель</h2><div class="list c2">${Object.entries(ROLE).map(([k, r]) => B.li('talk-free-' + k, 'mic', '#e2483d', r[0], r[1])).join('')}</div></section>` : `<a class="li" href="#opts" style="margin-top:14px">${B.nich('key', '#e08a00', 40)}<span><b>Включить живой ИИ</b><small>Свободный разговор на любую тему с бесплатным ключом Google</small></span>${I('next', 20)}</a>`}
<section class="sec"><h2>Диалоги по темам</h2><div class="chips">${Object.keys(by).map(l => `<button class="chip ${l === lv ? 'on' : ''}" data-a="tl:${l}">${l}</button>`).join('')}</div><div class="list c2">${us.map(u => B.li(`en-u${u.n}-d`, (B.S.en.u[u.n] || {}).d ? 'check' : 'talk', (B.S.en.u[u.n] || {}).d ? '#12a7ab' : '#d4202f', esc(u.d[0]), esc(u.d[1]))).join('')}</div></section>
<section class="sec"><h2>Произношение</h2><div class="list c2">${B.li('talk-say', 'mic', '#12a7ab', 'Читайте вслух', 'Приложение покажет, какие слова прозвучали нечётко')}${B.li('ph', 'sound', '#12a7ab', 'Звуки', 'Различать ship и sheep, bed и bad')}</div></section></div></div>`, after: () => B.act('tl', l => { B.S.opt.tl = l; B.save(); B.re() }) };
}, { tab: 'talk' });
B.sources.push(async () => { const D = await B.get('data/iv.json').catch(() => []); return D.map(d => ({ t: d.t, s: 'Собеседование', h: 'ivq-' + d.id, ic: 'bag', c: '#1c3fa8', k: d.q.map(q => q.en + ' ' + q.ru).join(' ') })) });
})();
