/* Start: service worker, saving the whole app for offline use. */
(() => {
const B = window.B, I = B.I, $ = B.$;
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && !window.claude) navigator.serviceWorker.register('sw.js').then(r => { r.addEventListener('updatefound', () => { const w = r.installing; if (w && navigator.serviceWorker.controller) w.addEventListener('statechange', () => { if (w.state === 'installed') B.toast('Bilim обновился. Новое появится при следующем открытии.') }) }) }).catch(() => { });
if (navigator.storage && navigator.storage.persist && B.S.xp.t > 30) navigator.storage.persist().catch(() => { });
const GR = [['main', 'Приложение, уроки и задачи', f => !/^(a|voice|books|data\/dict)\//.test(f)], ['a', 'Озвучка уроков', f => /^a\//.test(f)], ['voice', 'Распознавание речи', f => /^voice\//.test(f)], ['books', 'Книги и большой словарь', f => /^(books|data\/dict)\//.test(f)]];
let busy = false;
B.offline = async el => {
  if (!el) return; if (!('caches' in window) || window.claude) { el.innerHTML = '<p class="mu sm">В этом окне сохранение недоступно. Откройте Bilim в браузере по ссылке.</p>'; return }
  const M = await fetch('files.json').then(r => r.json()).catch(() => null); if (!M) { el.innerHTML = '<p class="mu sm">Список файлов появится, когда будет интернет.</p>'; return }
  const c = await caches.open('bilim-files'), have = new Set((await c.keys()).map(r => decodeURI(new URL(r.url).pathname + new URL(r.url).search))), base = new URL('./', location.href).pathname, url = f => `${base}${f}?v=${M[f][0]}`;
  const draw = () => { el.innerHTML = GR.map(([k, t, f]) => { const l = Object.keys(M).filter(f), sz = l.reduce((a, x) => a + M[x][1], 0), n = l.filter(x => have.has(url(x))).length; if (!l.length) return ''; return `<div style="display:flex;gap:12px;align-items:center;padding:8px 0"><span style="flex:1"><b>${t}</b><small class="mu" style="display:block">${(sz / 1048576).toFixed(sz < 1e7 ? 1 : 0)} МБ${n === l.length ? ', сохранено' : n ? `, сохранено ${Math.round(n / l.length * 100)}%` : ''}</small></span>${n === l.length ? `<span class="tag g">${I('check', 18)}</span>` : `<button class="btn sec2" style="background:var(--bg)" data-a="off:${k}">Сохранить</button>`}</div>` }).join('') }; draw();
  B.act('off', async k => {
    if (busy) return B.toast('Уже сохраняю, подождите'); busy = true; const l = Object.keys(M).filter(GR.find(g => g[0] === k)[2]).filter(f => !have.has(url(f))), tot = l.reduce((a, x) => a + M[x][1], 0); let got = 0;
    const b = $(`[data-a="off:${k}"]`); const show = () => { if (b && b.isConnected) b.textContent = Math.round(got / tot * 100) + '%' }; show();
    try { for (let i = 0; i < l.length; i += 4) await Promise.all(l.slice(i, i + 4).map(async f => { const r = await fetch(url(f)); if (!r.ok) throw new Error(f); await c.put(url(f), r); have.add(url(f)); got += M[f][1]; show() })); B.S.opt.off = [...new Set([...(B.S.opt.off || []), k])]; B.save(); B.toast('Сохранено, работает без интернета') } catch (e) { B.toast('Не всё сохранилось. Проверьте интернет и место в телефоне.') }
    busy = false; if ($('#ofl')) draw();
  });
};
/* what was saved for offline use is kept complete after an update */
B.refill = async () => {
  const l0 = B.S.opt.off || []; if (!l0.length || !navigator.onLine || !('caches' in window) || window.claude) return;
  const M = await fetch('files.json').then(r => r.json()).catch(() => null); if (!M) return; const c = await caches.open('bilim-files'), base = new URL('./', location.href).pathname, have = new Set((await c.keys()).map(r => decodeURI(new URL(r.url).pathname + new URL(r.url).search)));
  for (const f of Object.keys(M).filter(f => l0.some(k => GR.find(g => g[0] === k)[2](f)))) { const u = `${base}${f}?v=${M[f][0]}`; if (have.has(u)) continue; try { const r = await fetch(u); if (!r.ok) return; await c.put(u, r) } catch (e) { return } }
};
setTimeout(() => B.refill().catch(() => { }), 9000);
B.start();
})();
