/* Bilim shell: storage, router, sound, home, progress, settings, search. */
(() => {
const B = window.B, I = B.I, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = B.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
B.$ = $; B.$$ = $$;
B.VER = '3.0';

/* ---------- storage ---------- */
const KEY = 'bilim3', blank = () => ({ v: 3, xp: { t: 0, d: {} }, en: { u: {}, ph: {}, lv: '' }, srs: {}, ma: { t: {}, l: {}, x: [] }, sat: { t: {}, l: {}, x: [] }, te: { t: {}, l: {}, x: [] }, err: [], fav: [], opt: { theme: 'auto', fx: 1, bkf: 21, goal: 40 }, rd: {}, iv: [], wr: {}, ex: [], tm: {} });
let S;
const deep = (a, b) => { for (const k in b) { if (a[k] === undefined) a[k] = b[k]; else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && typeof a[k] === 'object') deep(a[k], b[k]) } return a };
const day = B.day = (t = Date.now()) => Math.floor((t - new Date().getTimezoneOffset() * 60000) / 864e5);
function load() {
  let o = null; try { o = JSON.parse(localStorage.getItem(KEY)) } catch (e) { }
  if (!o) {
    o = blank();
    try { /* progress from the first version of Bilim */
      const g = k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, x = g('xp'), s = g('srs');
      if (x && x.d) { for (const k in x.d) if (/^\d+$/.test(k)) o.xp.d[k] = x.d[k]; else if (/^d\d+$/.test(k)) o.xp.d[k.slice(1)] = x.d[k]; o.xp.t = x.t || 0 }
      if (s) for (const w in s) if (s[w] && s[w].due) o.srs[w] = { b: s[w].b || 1, d: s[w].due };
    } catch (e) { }
  }
  return deep(o, blank());
}
S = B.S = load();
let tmr; B.save = () => { clearTimeout(tmr); tmr = setTimeout(B.flush, 250) };
B.flush = () => { clearTimeout(tmr); try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { B.toast('Память телефона заполнена, прогресс не сохранился') } };
addEventListener('pagehide', () => B.flush()); addEventListener('visibilitychange', () => { if (document.hidden) B.flush() });
B.xp = n => { const d = day(), was = S.xp.d[d] || 0; S.xp.d[d] = was + n; S.xp.t += n; B.save(); if (was < S.opt.goal && was + n >= S.opt.goal) setTimeout(() => B.toast('Дневная цель выполнена!'), 900) };
B.streak = () => { let d = day(), n = 0; if (!S.xp.d[d]) d--; while (S.xp.d[d]) { n++; d-- } return n };
B.setS = o => { S = B.S = deep(o, blank()); B.flush() };

/* ---------- data files ---------- */
const mem = {};
B.get = path => mem[path] || (mem[path] = fetch(path).then(r => { if (!r.ok) throw new Error(path + ' ' + r.status); return path.endsWith('.json') ? r.json() : r.arrayBuffer() }).catch(e => { delete mem[path]; throw e }));

/* ---------- sound: one unlocked element for recorded speech ---------- */
const au = new Audio(); au.preload = 'auto'; let unlocked = false, cur = null;
const SIL = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
const unlock = () => { if (unlocked) return; unlocked = true; try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch (e) { } au.src = SIL; const p = au.play(); if (p) p.catch(() => { unlocked = false }) };
addEventListener('pointerup', unlock, true); addEventListener('keydown', unlock, true);
const packs = {};
B.pack = name => packs[name] || (packs[name] = B.get('a/' + name + '.bin').then(b => { const n = new DataView(b).getUint32(0, true); return { ix: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), b, o: 4 + n } }).catch(() => { delete packs[name]; return null }));
B.clip = async (pack, id) => { const p = pack && await B.pack(pack); if (!p || !p.ix[id]) return null; const [o, l, ms] = p.ix[id]; return { buf: p.b.slice(p.o + o, p.o + o + l), ms } };
const urls = {};
B.hush = () => { if (cur) { const c = cur; cur = null; c.done(false) } au.pause(); try { speechSynthesis.cancel() } catch (e) { } };
/* say a recorded line; without a recording use the voice of the device */
B.say = (text, o = {}) => {
  B.hush();
  return new Promise(async res => {
    const me = cur = { done: ok => { if (o.el) o.el.classList.remove('playing'); res(ok) } }; if (o.el) o.el.classList.add('playing');
    const k = o.pack + '/' + o.id; let u = urls[k];
    if (!u && o.pack) { const c = await B.clip(o.pack, o.id); if (c) u = urls[k] = URL.createObjectURL(new Blob([c.buf], { type: 'audio/mpeg' })) }
    if (cur !== me) return;
    if (u) {
      au.src = u; au.playbackRate = o.rate || 1; au.preservesPitch = true; au.webkitPreservesPitch = true;
      au.onended = () => { if (cur === me) { cur = null; me.done(true) } }; au.onerror = au.onended;
      au.play().catch(() => { if (cur === me) { cur = null; me.done(false) } }); return;
    }
    if (!text || !window.speechSynthesis) { cur = null; return me.done(false) }
    const s = new SpeechSynthesisUtterance(text); s.lang = 'en-US'; const v = voice(); if (v) s.voice = v; s.rate = (o.rate || 1) * .92;
    s.onend = s.onerror = () => { if (cur === me) { cur = null; me.done(true) } }; speechSynthesis.speak(s);
    setTimeout(() => { if (cur === me && !speechSynthesis.speaking) { cur = null; me.done(false) } }, 2500 + text.length * 120);
  });
};
let vc; const voice = () => { if (vc) return vc; const l = speechSynthesis.getVoices().filter(v => /^en[-_](US|GB)/.test(v.lang)); return vc = l.find(v => /Samantha|Ava|Google US|Aria|Jenny|Allison/i.test(v.name)) || l[0] };
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { vc = null };
/* small signals */
let ac; B.beep = k => { if (!S.opt.fx) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime, n = { ok: [[660, 0], [880, .09]], no: [[220, 0], [185, .12]], end: [[523, 0], [659, .12], [784, .24], [1047, .36]] }[k]; n.forEach(([f, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = k === 'no' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.16, t + d + .015); g.gain.exponentialRampToValueAtTime(.001, t + d + .28); o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + .3) }) } catch (e) { } };

/* ---------- interface helpers ---------- */
B.toast = (m, ms = 2600) => { $$('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), ms) };
B.sheet = html => { B.shut(); const o = document.createElement('div'); o.className = 'ovl'; o.innerHTML = `<div class="dlg" role="dialog" aria-modal="true">${html}</div>`; o.addEventListener('click', e => { if (e.target === o) B.shut() }); document.body.append(o); const f = $('button,a,input', o); if (f) f.focus({ preventScroll: true }) };
B.shut = () => $$('.ovl').forEach(o => o.remove());
B.act = (n, f) => { ACT[n] = f }; const ACT = {};
B.hd = (title, back, right = '') => `<header class="hd"><a class="rnd" href="#${back}" aria-label="Назад">${I('back')}</a><h1>${title}</h1>${right}</header>`;
B.li = (href, ic, c, a, b, right = '', cls = '') => `<a class="li ${cls}" href="#${href}">${ic === null ? '' : B.nich(ic, c, 40)}<span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span>${right || I('next', 20)}</a>`;
B.bar = (p, cls = '') => `<div class="bar ${cls}" role="progressbar" aria-valuenow="${Math.round(p * 100)}"><i style="width:${Math.max(0, Math.min(1, p)) * 100}%"></i></div>`;
B.md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
/* text with $TeX$ */
const kc = {}; B.K = s => String(s == null ? '' : s).replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_, d, x) => { const k = d ? 'D' + d : x; return kc[k] || (kc[k] = window.katex ? katex.renderToString(d || x, { throwOnError: false, displayMode: !!d, output: 'html' }) : esc(d || x)) });
B.cp = s => { const t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { document.execCommand('copy') } catch (e) { } t.remove(); if (navigator.clipboard) navigator.clipboard.writeText(s).catch(() => { }) };
B.mins = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------- router ---------- */
const VW = B.VW = {}; B.view = (n, f, o = {}) => { VW[n] = { f, o } }; let leave = null, token = 0;
B.go = h => { if (location.hash === '#' + h) route(); else location.hash = h };
B.re = () => route(true);
async function route(keep) {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home', p = h.split('-'), V = VW[p[0]] || VW.home, my = ++token;
  B.hush(); if (leave) { try { leave() } catch (e) { } leave = null } B.shut(); $$('.wd').forEach(w => w.remove());
  const y = scrollY, v = $('#v'); let r;
  try { r = V.f(p.slice(1)); if (r && r.then) { if (!keep) v.innerHTML = `<div class="boot">Загружаю…</div>`; r = await r } } catch (e) { console.error(e); r = `<div class="wrap narrow sec"><h2>Не получилось открыть</h2><p class="mu" style="margin:10px 0 16px">${navigator.onLine === false ? 'Этот раздел ещё не сохранён в телефоне, а интернета сейчас нет.' : 'Проверьте интернет и попробуйте ещё раз.'}</p><button class="btn" data-a="re">Повторить</button> <a class="btn sec2" href="#home">На главную</a></div>` }
  if (my !== token) { if (r && r.leave) r.leave(); return }
  if (typeof r === 'string') r = { html: r };
  document.body.classList.toggle('full', !!(r.full || V.o.full)); v.innerHTML = r.html; leave = r.leave || null;
  const tab = r.tab || V.o.tab || 'home'; $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.t === tab));
  document.title = (r.title ? r.title + ' · ' : '') + 'Bilim'; scrollTo(0, keep ? y : 0); if (r.after) r.after(v);
}
addEventListener('hashchange', () => route());
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const s = b.dataset.a, i = s.indexOf(':'), n = i < 0 ? s : s.slice(0, i), a = i < 0 ? '' : s.slice(i + 1); if (ACT[n]) { if (b.tagName === 'A') e.preventDefault(); ACT[n](a, b, e) } });
document.addEventListener('input', e => { const n = e.target.dataset && e.target.dataset.i; if (n && ACT[n]) ACT[n](e.target.type === 'checkbox' ? e.target.checked : e.target.value, e.target, e) });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('.ovl')) B.shut(); else if ($('.wd')) $('.wd').remove(); return } if (B.onkey) B.onkey(e) });
B.act('re', () => route(true)); B.act('shut', () => B.shut()); B.act('go', a => { B.shut(); B.go(a) });

/* ---------- theme ---------- */
const mq = matchMedia('(prefers-color-scheme:dark)');
const theme = B.theme = () => { const t = S.opt.theme, d = t === 'dark' || t === 'auto' && mq.matches; document.documentElement.dataset.theme = d ? 'dark' : 'light'; const m = $('meta[name=theme-color]'); if (m) m.content = d ? '#0a1130' : '#152a78' };
mq.addEventListener && mq.addEventListener('change', theme);

/* ---------- sections and the plan for today ---------- */
B.SEC = {
  en: { t: 'Английский', c: '#d4202f', ic: 'talk', h: 'en' }, ma: { t: 'Математика', c: '#1c3fa8', ic: 'math', h: 'ma' },
  sat: { t: 'SAT Math', c: '#e08a00', ic: 'chart', h: 'sat' }, te: { t: 'Аттестация', c: '#12a7ab', ic: 'cap', h: 'te' }
};
B.due = () => { const d = day(); let n = 0; for (const w in S.srs) if (S.srs[w].d <= d) n++; return n };
/* accuracy of the last answers for a math-like subject, 0..1 */
B.acc = (sub, ids) => { let n = 0, k = 0; for (const t in S[sub].t) { if (ids && !ids.includes(t)) continue; const l = S[sub].t[t].l || []; n += l.length; k += l.reduce((a, b) => a + b, 0) } return n ? k / n : null };
B.fc = sub => { const x = S[sub].x; if (!x.length) return ''; const l = x.slice(-3); return Math.round(l.reduce((a, b) => a + b.sc, 0) / l.length) };
const grade = B.grade = s => s >= 70 ? 'A+' : s >= 65 ? 'A' : s >= 60 ? 'B+' : s >= 55 ? 'B' : s >= 50 ? 'C+' : s >= 46 ? 'C' : 'пока ниже C';

B.view('home', async () => {
  const p = B.part(), hi = { m: 'Доброе утро', d: 'Добрый день', e: 'Добрый вечер', n: 'Доброй ночи' }[p], st = B.streak(), ix = await B.get('data/en.json'), cur = B.en.next(ix), un = cur[0], dn = B.en.steps(un), wide = innerWidth >= 900;
  const done = Object.keys(S.en.u).filter(n => S.en.u[n].c).length, due = B.due(), xp = S.xp.d[day()] || 0, mf = B.fc('ma'), sf = B.fc('sat'), tf = B.fc('te'), first = !S.xp.t;
  const plan = [
    B.li('en-u' + un, 'talk', '#d4202f', first ? 'Первый урок английского' : `Урок ${un}: ${esc(cur[3])}`, esc(cur[4]), dn ? `<span class="tag">${dn} из 7</span>` : ''),
    due ? B.li('words-go', 'cards', '#12a7ab', 'Повторить слова', `${due} ${B.pl(due, ['слово ждёт', 'слова ждут', 'слов ждут'])}, это ${Math.max(1, Math.round(due / 6))} мин`) : B.li('words', 'cards', '#12a7ab', 'Словарь', 'Выбрать новые слова'),
    B.li('talk', 'mic', '#e2483d', 'Поговорить с Мадиной', 'Она говорит первой, вы отвечаете голосом'),
    B.li('ma-mix', 'math', '#1c3fa8', '10 задач по слабым темам', 'С подробным решением каждой')];
  return { tab: 'home', html: `<div class="hero">${B.skyline('hm', p, wide)}<div class="gr"><h1>${hi}</h1><p>${st ? I('fire', 22, 2) + `${st} ${B.pl(st, ['день', 'дня', 'дней'])} подряд` : 'Начнём сегодня?'}</p></div><a class="rnd" href="#find" aria-label="Поиск">${I('search')}</a><a class="rnd" href="#opts" aria-label="Настройки">${I('gear')}</a></div>
<div class="sheet1"><div class="band">${B.band()}</div><div class="wrap"><div class="home2"><div>
<a class="cont" href="#en-u${un}">${B.tiles(340, 280)}<div><p>Английский, урок ${un}, ${cur[1]}</p><h2>${esc(cur[2])}</h2><p>${esc(cur[3])}</p></div><div class="r">${B.stars(7, dn)}<span class="btn">${dn || done ? 'Продолжить' : 'Начать'}</span></div></a>
<div class="g2" style="margin-top:14px">${sec('en', `${done} из ${ix.length} уроков`)}${sec('ma', mf ? `прогноз ${mf}, ${grade(mf)}` : 'темы, формулы, варианты')}${sec('sat', sf ? `прогноз ${sf}` : 'вопросы на английском')}${sec('te', tf ? `${tf} из 100` : 'педагогика и закон')}</div></div>
<div><section class="sec"><h2>План на сегодня</h2><div class="sub">${xp} из ${S.opt.goal} очков${xp >= S.opt.goal ? ', цель выполнена' : ''}</div>${B.bar(xp / S.opt.goal)}<div class="list" style="margin-top:14px">${plan.join('')}</div></section></div></div>${tipInstall()}</div></div>` };
});
const sec = (k, sub) => { const s = B.SEC[k]; return `<a class="cell" href="#${s.h}">${B.nich(s.ic, s.c)}<span><b>${s.t}</b><small>${sub}</small></span></a>` };
B.standalone = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
const iOS = B.iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let prom = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prom = e; const b = $('#inst'); if (b) b.hidden = false });
const tipInstall = () => B.standalone() || S.opt.noinst || !/^https?:/.test(location.protocol) || window.claude ? '' : `<section class="sec box tl" id="inst"><h3>Установите Bilim на экран</h3><p style="margin:6px 0 12px">${iOS ? 'В Safari нажмите «Поделиться», затем «На экран „Домой“». Приложение откроется на весь экран и будет работать без интернета.' : 'Приложение откроется в своём окне и будет работать без интернета.'}</p>${iOS ? '' : `<button class="btn tu" data-a="inst">Установить</button> `}<button class="btn sec2" data-a="noinst">Не сейчас</button></section>`;
B.act('inst', async () => { if (prom) { prom.prompt(); await prom.userChoice; prom = null; $('#inst') && $('#inst').remove() } else B.sheet('<h2>Как установить</h2><p>Откройте меню браузера (три точки) и выберите «Установить приложение» или «Добавить на главный экран».</p><button class="btn" data-a="shut">Понятно</button>') });
B.act('noinst', () => { S.opt.noinst = 1; B.save(); $('#inst').remove() });

/* ---------- lessons tab ---------- */
B.view('learn', () => ({ tab: 'learn', html: `<header class="hd"><h1>Уроки</h1><a class="rnd" href="#find" aria-label="Поиск">${I('search')}</a></header><div class="wrap">
<section class="sec" style="margin-top:6px"><h2>Английский</h2><div class="list c2">${B.li('en', 'talk', '#d4202f', 'Курс с нуля до C1', '72 урока: слова, правило, история, разговор')}${B.li('ph', 'sound', '#d4202f', 'Звуки и чтение', 'Для тех, кто начинает с алфавита')}${B.li('words', 'cards', '#d4202f', 'Словарь', '6 000 слов по уровням, умное повторение')}${B.li('books', 'book', '#d4202f', 'Библиотека', 'Книги с переводом по касанию')}${B.li('gram', 'list', '#d4202f', 'Грамматика', 'Все правила простыми словами')}${B.li('write', 'pen', '#d4202f', 'Письмо', 'Письма и эссе с проверкой и образцами')}${B.li('exam', 'flag', '#d4202f', 'Экзамены', 'IELTS и Multilevel: пробные варианты')}${B.li('level', 'star', '#d4202f', 'Узнать свой уровень', 'Тест на 5 минут')}</div></section>
<section class="sec"><h2>Математика</h2><div class="list c2">${B.li('ma', 'math', '#1c3fa8', 'Темы и задачи', 'Уроки с нуля и задачи до уровня A+')}${B.li('ma-exam', 'flag', '#1c3fa8', 'Вариант сертификата', '45 заданий, 150 минут')}${B.li('form', 'list', '#1c3fa8', 'Формулы', 'Справочник с примерами')}${B.li('err', 'undo', '#1c3fa8', 'Мои ошибки', 'Повторить то, что не получилось')}</div></section>
<section class="sec"><h2>SAT Math</h2><div class="list c2">${B.li('sat', 'chart', '#e08a00', 'Темы SAT', 'Вопросы на английском, объяснения на русском')}${B.li('sat-exam', 'flag', '#e08a00', 'Пробный SAT Math', '2 модуля по 22 вопроса')}</div></section>
<section class="sec"><h2>Аттестация учителя</h2><div class="list c2">${B.li('te', 'cap', '#12a7ab', 'Темы и конспекты', 'Стандарт, педагогика, психология, закон')}${B.li('te-exam', 'flag', '#12a7ab', 'Пробный вариант', 'Проверить себя по времени')}</div></section></div>` }), { tab: 'learn' });

/* ---------- progress tab ---------- */
B.view('me', async () => {
  const ix = await B.get('data/en.json'), d = day(), st = B.streak(); let steps = 0; for (const n in S.en.u) steps += B.en.steps(n);
  const words = Object.keys(S.srs).length, known = Object.values(S.srs).filter(w => w.b >= 4).length, days = Array.from({ length: 28 }, (_, i) => S.xp.d[d - 27 + i] || 0), mx = Math.max(S.opt.goal, ...days);
  const solved = ['ma', 'sat', 'te'].map(k => Object.values(S[k].t).reduce((a, b) => a + b.n, 0));
  const wk = 'пн вт ср чт пт сб вс'.split(' '), sh = ((d - 27 + 3) % 7 + 7) % 7;
  return { tab: 'me', html: `<header class="hd"><h1>Успехи</h1><a class="rnd" href="#opts" aria-label="Настройки">${I('gear')}</a></header><div class="wrap">
<div class="home2"><div><section class="sec" style="margin-top:6px"><h2>Ваша мозаика</h2><p class="sub">Каждый пройденный шаг урока кладёт одну плитку. Собрано ${steps} из ${ix.length * 7}.</p>${B.mosaic(steps, ix.length * 7, innerWidth > 900 ? 28 : 24)}</section>
<section class="sec"><h2>Последние 4 недели</h2><div class="box"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center" class="xs mu">${wk.map((w, i) => `<span>${wk[(sh + i) % 7]}</span>`).join('')}${days.map((x, i) => `<span title="${x}" style="aspect-ratio:1;border-radius:9px;display:grid;place-items:center;font-weight:600;color:${x ? '#fff' : 'inherit'};background:${x ? `color-mix(in srgb,var(--tu) ${40 + Math.round(60 * Math.min(1, x / mx))}%,var(--co))` : 'var(--fill)'}">${x || ''}</span>`).join('')}</div></div></section></div>
<div><section class="sec" style="margin-top:6px"><div class="stat"><div><b>${st}</b><small>${B.pl(st, ['день', 'дня', 'дней'])} подряд</small></div><div><b>${S.xp.t}</b><small>очков всего</small></div><div><b>${words}</b><small>слов в повторении, ${known} знаете твёрдо</small></div></div></section>
<section class="sec"><h2>Экзамены</h2><div class="list">${exrow('ma', 'Сертификат по математике', s => `${s} баллов, ${grade(s)}`)}${exrow('sat', 'SAT Math', s => s + ' из 800')}${exrow('te', 'Аттестация', s => s + ' из 100')}</div><p class="xs mu" style="margin-top:8px">Прогноз считается по трём последним пробным вариантам. Это оценка приложения, а не официальный результат.</p></section>
<section class="sec"><h2>Решено задач</h2><div class="stat"><div><b>${solved[0]}</b><small>математика</small></div><div><b>${solved[1]}</b><small>SAT</small></div><div><b>${solved[2]}</b><small>аттестация</small></div></div></section>
<section class="sec"><div class="list">${B.li('err', 'undo', '#d4202f', 'Мои ошибки', S.err.length ? `${S.err.length} ${B.pl(S.err.length, ['задание', 'задания', 'заданий'])} на повторение` : 'Пока пусто')}${B.li('favs', 'star', '#e08a00', 'Закладки', S.fav.length ? `Сохранено: ${S.fav.length}` : 'Сохраняйте важные задачи')}${B.li('keep', 'save', '#12a7ab', 'Сохранить прогресс в файл', 'Перенести на другой телефон или ноутбук')}</div></section></div></div></div>` };
}, { tab: 'me' });
const exrow = (k, t, f) => { const s = B.fc(k); return B.li(B.SEC[k].h + '-exam', 'flag', B.SEC[k].c, t, s ? 'Прогноз: ' + f(s) : 'Решите пробный вариант, чтобы увидеть прогноз') };

/* ---------- settings ---------- */
const sw = (k, t, s) => `<label class="sw"><span><b>${t}</b>${s ? `<small class="mu" style="display:block">${s}</small>` : ''}</span><input type="checkbox" data-i="opt" data-k="${k}" ${S.opt[k] ? 'checked' : ''}></label>`;
B.act('opt', (v, el) => { S.opt[el.dataset.k] = v ? 1 : 0; B.save() });
const seg = (k, l) => `<div class="seg">${l.map(([v, t]) => `<button class="${String(S.opt[k]) === String(v) ? 'on' : ''}" data-a="seg:${k}=${v}">${t}</button>`).join('')}</div>`; B.seg = seg;
B.act('seg', (a, el) => { const [k, v] = a.split('='); S.opt[k] = isNaN(v) ? v : +v; B.save(); theme(); $$('button', el.parentNode).forEach(b => b.classList.toggle('on', b === el)); if (B.onseg) B.onseg(k) });
B.view('opts', async () => {
  const q = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate().catch(() => null) : null;
  return { tab: 'me', html: B.hd('Настройки', 'me') + `<div class="wrap narrow">
<section class="sec" style="margin-top:8px"><h2>Вид</h2>${seg('theme', [['auto', 'Как в телефоне'], ['light', 'День'], ['dark', 'Ночь']])}</section>
<section class="sec"><h2>Цель на день</h2>${seg('goal', [[20, '20 очков'], [40, '40'], [80, '80'], [150, '150']])}<div style="margin-top:10px">${sw('fx', 'Звуковые сигналы', 'Верно и неверно')}</div></section>
<section class="sec"><h2>Работа без интернета</h2><div class="box"><p>Всё, что вы уже открывали, работает без интернета. Можно сразу сохранить всё приложение: уроки, озвучку, книги и распознавание речи. Лучше делать это по Wi-Fi.</p><div id="ofl" style="margin-top:12px"></div>${q && q.usage ? `<p class="xs mu" style="margin-top:10px">Сейчас занято ${(q.usage / 1048576).toFixed(0)} МБ.</p>` : ''}</div></section>
<section class="sec"><h2>Живой ИИ-учитель</h2><div class="box"><p>Без ключа Мадина ведёт готовые разговоры и понимает вашу речь прямо в телефоне. С бесплатным ключом Google Gemini она сможет говорить свободно на любую тему и объяснять задачи своими словами.</p><ol style="margin:10px 0 12px;display:grid;gap:5px"><li>Откройте <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> и войдите в свой аккаунт Google.</li><li>Нажмите «Create API key» и скопируйте ключ.</li><li>Вставьте его сюда.</li></ol><input class="fld" id="gk" type="password" autocomplete="off" placeholder="Ключ Gemini" value="${esc(S.opt.gkey || '')}"><div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap"><button class="btn tu" data-a="gksave">Сохранить и проверить</button>${S.opt.gkey ? '<button class="btn sec2" data-a="gkdel">Удалить ключ</button>' : ''}</div><p id="gkm" class="sm" style="margin-top:10px"></p><p class="xs mu" style="margin-top:8px">Ключ хранится только на этом устройстве и уходит только в Google. На бесплатном тарифе Google может использовать разговоры для улучшения своих моделей, поэтому не говорите там личного. У бесплатного ключа есть дневной лимит.</p></div></section>
<section class="sec"><h2>Прогресс</h2><div class="list">${B.li('keep', 'save', '#12a7ab', 'Сохранить или перенести', 'Файл с вашим прогрессом')}</div></section>
<section class="sec"><h2>О приложении</h2><div class="list">${B.li('credits', 'book', '#1c3fa8', 'Источники и лицензии', 'Словари, книги, шрифты, голос')}</div><p class="xs mu" style="margin-top:12px">Bilim ${B.VER}. Задания составлены для подготовки по образцу экзаменов и не являются официальными.</p></section></div>`, after: () => B.offline && B.offline($('#ofl')) };
}, { tab: 'me' });
B.act('gkdel', () => { delete S.opt.gkey; delete S.opt.gmodel; B.save(); route(true) });
B.act('gksave', async () => {
  const k = $('#gk').value.trim(), m = $('#gkm'); if (!k) return m.textContent = 'Вставьте ключ.'; m.textContent = 'Проверяю…';
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=' + encodeURIComponent(k)), j = await r.json();
    if (!r.ok) throw new Error(r.status === 400 || r.status === 403 ? 'Google не принял ключ. Проверьте, что он скопирован целиком.' : 'Google ответил ошибкой ' + r.status);
    const l = (j.models || []).filter(x => (x.supportedGenerationMethods || []).includes('bidiGenerateContent')).map(x => x.name.replace('models/', '')), t = (j.models || []).filter(x => (x.supportedGenerationMethods || []).includes('generateContent')).map(x => x.name.replace('models/', ''));
    const live = ['gemini-live-1', 'gemini-4-live', 'gemini-3.8-live'].find(x => l.includes(x)) || l.find(x => /live|audio/.test(x)) || l[0], txt = t.filter(x => /flash/.test(x) && !/image|tts|audio|live|embed|lite/.test(x)).sort().reverse()[0] || t[0];
    S.opt.gkey = k; S.opt.gmodel = live || ''; S.opt.gtext = txt || ''; B.save(); m.innerHTML = live ? 'Готово! Живой разговор включён. <a href="#talk-free">Попробовать</a>' : 'Ключ работает для текста, но живой разговор на нём недоступен.';
  } catch (e) { m.textContent = e.message === 'Failed to fetch' || /Load failed|NetworkError/.test(e.message) ? 'Не получилось связаться с Google. Проверьте интернет.' : e.message }
});
/* text help from Gemini when the person has a key */
B.ask = async (prompt, sys) => {
  const o = S.opt; if (!o.gkey || !o.gtext) return null;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${o.gtext}:generateContent?key=${encodeURIComponent(o.gkey)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ systemInstruction: sys ? { parts: [{ text: sys }] } : undefined, contents: [{ role: 'user', parts: [{ text: prompt }] }] }) });
  if (!r.ok) throw new Error(r.status === 429 ? 'Бесплатный лимит Google на сегодня закончился.' : 'Google ответил ошибкой ' + r.status);
  const j = await r.json(); return ((j.candidates || [])[0]?.content?.parts || []).map(p => p.text || '').join('');
};

/* ---------- keep progress ---------- */
B.view('keep', () => ({ tab: 'me', html: B.hd('Перенос прогресса', 'me') + `<div class="wrap narrow"><section class="sec" style="margin-top:8px"><h2>Сохранить</h2><p class="mu" style="margin-bottom:12px">Прогресс хранится только на этом устройстве. Сохраните файл, чтобы не потерять его или открыть на другом телефоне или ноутбуке.</p><div class="btns"><button class="btn" data-a="kdown">Скачать файл</button><button class="btn sec2" data-a="kcopy">Скопировать код</button></div></section><section class="sec"><h2>Восстановить</h2><p class="mu" style="margin-bottom:12px">Выберите сохранённый файл или вставьте код. Прогресс на этом устройстве заменится.</p><input type="file" id="kf" accept=".json,.txt,application/json" class="fld"><textarea class="fld" id="kt" style="min-height:90px;margin-top:10px" placeholder="или вставьте код сюда"></textarea><button class="btn" data-a="kload" style="margin-top:10px">Восстановить</button></section></div>` }), { tab: 'me' });
const dump = () => { const o = JSON.parse(JSON.stringify(S)); delete o.opt.gkey; return JSON.stringify(o) };
B.act('kdown', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([dump()], { type: 'application/json' })); a.download = 'bilim-progress.json'; document.body.append(a); a.click(); a.remove() });
B.act('kcopy', () => { B.cp(dump()); B.toast('Код скопирован') });
B.act('kload', async () => { let t = $('#kt').value.trim(); const f = $('#kf').files[0]; if (f) t = await f.text(); try { const o = JSON.parse(t); if (!o || o.v !== 3 || !o.xp) throw 0; const k = S.opt.gkey; o.opt = o.opt || {}; if (k) o.opt.gkey = k; B.setS(o); theme(); B.toast('Прогресс восстановлен'); B.go('me') } catch (e) { B.toast('Это не файл Bilim. Проверьте его и попробуйте ещё раз.') } });

/* ---------- search over the whole app ---------- */
let SI = null;
B.sources = [];                                                    // sections add {t:title, s:sub, h:hash, k:keywords}
B.view('find', () => ({ html: B.hd('Поиск', 'home') + `<div class="wrap narrow"><div class="srch">${I('search')}<input id="fq" type="search" data-i="find" placeholder="Тема, правило, формула или слово" autocomplete="off" enterkeyhint="search"></div><div class="list" id="fr" style="margin-top:14px"></div></div>`, after: async () => { $('#fq').focus(); if (!SI) { const l = await Promise.all(B.sources.map(f => Promise.resolve().then(f).catch(() => []))); SI = l.flat() } find($('#fq').value) } }));
const nrm = s => s.toLowerCase().replace(/ё/g, 'е');
const find = v => { const r = $('#fr'); if (!r) return; const q = nrm(v).split(/[^a-zа-я0-9+]+/).filter(Boolean); if (!q.length) return r.innerHTML = `<p class="mu">Например: «пирамида», «present perfect», «логарифм», «предлоги», «собеседование».</p>`; if (!SI) return; const st = w => w.length > 5 && /[а-я]/.test(w) ? w.slice(0, -2) : w; const hit = SI.map(e => { const t = nrm(e.t), k = nrm(e.t + ' ' + (e.s || '') + ' ' + (e.k || '')); let s = 0; for (const w0 of q) { const w = st(w0); if (!k.includes(w)) return null; s += t.startsWith(w) ? 5 : t.includes(w) ? 3 : 1 } return [s, e] }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 40); r.innerHTML = hit.map(([, e]) => B.li(e.h, e.ic || 'book', e.c || '#1c3fa8', esc(e.t), esc(e.s || ''))).join('') || '<p class="mu">Ничего не нашлось. Попробуйте другое слово или его начало.</p>' };
B.act('find', v => find(v));

B.view('credits', async () => ({ html: B.hd('Источники', 'opts') + `<div class="wrap narrow th sec" style="margin-top:8px">${(await B.get('data/credits.json')).map(([t, s]) => `<div class="fcard"><h3>${esc(t)}</h3><p class="sm">${esc(s)}</p></div>`).join('')}</div>` }));

/* ---------- start ---------- */
B.start = () => {
  $('#nav').innerHTML = `<div class="brand">${B.logo(42)}<span>Bilim</span></div>${[['home', 'home', 'Главная'], ['talk', 'talk', 'Разговор'], ['learn', 'book', 'Уроки'], ['me', 'chart', 'Успехи']].map(([h, i, t]) => `<a href="#${h}" data-t="${h}">${I(i, 27)}<span>${t}</span></a>`).join('')}<div class="side"><small>Разделы</small>${Object.entries(B.SEC).map(([k, s]) => `<a href="#${s.h}" data-t="${k}">${I(s.ic, 24)}<span>${s.t}</span></a>`).join('')}<a href="#books" data-t="books">${I('book', 24)}<span>Библиотека</span></a><a href="#find" data-t="find">${I('search', 24)}<span>Поиск</span></a></div>`;
  theme(); route(); setInterval(() => { if (!document.hidden) { const d = day(); S.tm[d] = (S.tm[d] || 0) + 1; B.save() } }, 60000);
};
})();
