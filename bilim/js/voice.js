/* Voice: microphone, on-device recognition, Madina's recorded speech with moving lips, live Gemini teacher. */
(() => {
const B = window.B, sleep = ms => new Promise(r => setTimeout(r, ms));
let ctx = null, stream = null, node = null, src = null, W = null, wReady = null, prog = 0, out = null, an = null, playing = null, raf = 0;
const V = B.V = { muted: false, on: {}, mouth: () => { }, level: () => { } };
const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t } catch (e) { } };

/* ---------- recogniser ---------- */
const worker = () => {
  if (wReady) return wReady;
  return wReady = new Promise((res, rej) => {
    W = new Worker('voice/worker.js'); W.onerror = e => { wReady = null; rej(new Error('Распознавание речи не запустилось: ' + (e.message || 'нет файла'))) };
    W.onmessage = ({ data: m }) => {
      if (m.t === 'load') { prog = m.p; V.on.load && V.on.load(m.p) } else if (m.t === 'ready') { B.S.opt.asr = 1; B.save(); res() }
      else if (m.t === 'err') { console.warn('voice', m.m); if (prog < 1 && !W.ok) { wReady = null; rej(new Error('Не удалось загрузить распознавание речи. Проверьте интернет.')) } }
      else if (m.t === 'level') V.level(m.v, m.p); else if (V.on[m.t]) V.on[m.t](m);
      if (m.t === 'ready') W.ok = 1;
    };
    W.postMessage({ t: 'init' });
  });
};
V.preload = () => worker();

/* ---------- microphone ---------- */
const context = () => { if (!ctx) { ctx = new (window.AudioContext || webkitAudioContext)({ latencyHint: 'interactive' }); out = ctx.createGain(); an = ctx.createAnalyser(); an.fftSize = 512; out.connect(an); an.connect(ctx.destination) } return ctx };
V.unlock = () => { const c = context(); if (c.state !== 'running') c.resume(); const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); return c };
V.micOk = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
let sink = null;
V.mic = async cb => {
  if (stream) { sink = cb; return }
  if (!V.micOk()) throw new Error('Этот браузер не даёт доступ к микрофону. Откройте приложение в Safari или Chrome.');
  session('play-and-record');
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) }
  catch (e) { session('playback'); throw new Error(e && e.name === 'NotAllowedError' ? 'Доступ к микрофону запрещён. Разрешите его в настройках браузера для этого сайта и попробуйте ещё раз.' : 'Микрофон не найден или занят другим приложением.') }
  const c = context(); if (c.state !== 'running') await c.resume(); sink = cb; src = c.createMediaStreamSource(stream);
  try { await c.audioWorklet.addModule('voice/mic.js'); node = new AudioWorkletNode(c, 'mic'); node.port.onmessage = e => sink && sink(e.data, c.sampleRate) }
  catch (e) { node = c.createScriptProcessor(2048, 1, 1); node.onaudioprocess = ev => sink && sink(new Float32Array(ev.inputBuffer.getChannelData(0)), c.sampleRate) }
  const z = c.createGain(); z.gain.value = 0; src.connect(node); node.connect(z); z.connect(c.destination);
};
/* open: microphone + recogniser; h = {load,start,busy,text} */
V.open = async h => {
  V.on = h || {}; V.unlock(); const mic = V.mic((d, sr) => { if (W && W.ok) W.postMessage({ t: 'pcm', d, sr }, [d.buffer]) });
  await mic; await worker(); W.postMessage({ t: 'reset' }); V.mute(false); V.end(h && h.end || 900);
};
V.end = ms => W && W.postMessage({ t: 'opt', end: ms });
V.mute = on => { V.muted = on; if (W) W.postMessage({ t: 'mute', on }) };
V.close = () => { V.hush(); V.on = {}; sink = null; if (node) { try { node.disconnect() } catch (e) { } node = null } if (src) { src.disconnect(); src = null } if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null } if (W) W.postMessage({ t: 'mute', on: true }); session('playback') };
/* one phrase for the "say it" exercises */
V.once = o => new Promise(async res => {
  let done = false; const fin = r => { if (!done) { done = true; clearTimeout(t); V.mute(true); res(r) } }; let t = 0;
  try { await V.open({ end: o.end || 800, load: p => o.onload && o.onload(p), busy: () => o.onbusy && o.onbusy(), text: m => fin({ text: m.text, sec: m.sec }) }); o.onlisten && o.onlisten(); t = setTimeout(() => fin({ err: 'Я ничего не услышала. Поднесите телефон ближе и попробуйте ещё раз.' }), 9000); V.on.start = () => { clearTimeout(t); t = setTimeout(() => fin({ err: 'Слишком длинно. Попробуйте ещё раз.' }), 30000) } } catch (e) { fin({ err: e.message }) }
});

/* ---------- Madina speaks ---------- */
const lips = () => { cancelAnimationFrame(raf); const d = new Uint8Array(an.fftSize); let m = 0, h = 0; const f = t => { if (!playing) { V.mouth(0); return } an.getByteTimeDomainData(d); let s = 0; for (const x of d) s += (x - 128) ** 2; s = Math.sqrt(s / d.length) / 128; const k = s < .018 ? 0 : s < .075 ? 1 : 2; if (k !== m && t - h > 70) { m = k; h = t; V.mouth(k) } raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) };
V.hush = () => { if (playing) { const p = playing; playing = null; try { p.stop() } catch (e) { } } try { speechSynthesis.cancel() } catch (e) { } live.stop(); V.mouth(0) };
const dec = {};
V.say = async (text, o = {}) => {
  V.hush(); const c = context(); if (c.state !== 'running') await c.resume().catch(() => { }); const k = o.pack + '/' + o.id; let buf = dec[k];
  if (!buf && o.pack) { const cl = await B.clip(o.pack, o.id); if (cl) try { buf = dec[k] = await new Promise((r, j) => c.decodeAudioData(cl.buf, r, j)) } catch (e) { } }
  if (buf) return new Promise(res => { const s = c.createBufferSource(); s.buffer = buf; s.playbackRate.value = 1; s.connect(out); playing = s; s.onended = () => { if (playing === s) { playing = null; V.mouth(0); res(true) } else res(false) }; s.start(); lips() });
  if (!text || !window.speechSynthesis) { await sleep(300); return true }
  return new Promise(res => { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .95; const me = playing = { stop() { } }; let on = 0; const iv = setInterval(() => { on = (on + 1) % 3; V.mouth(on) }, 130), end = () => { clearInterval(iv); if (playing === me) { playing = null; V.mouth(0); res(true) } else res(false) }; u.onend = u.onerror = end; speechSynthesis.speak(u); setTimeout(() => { if (!speechSynthesis.speaking) end() }, 3000 + text.length * 90) });
};
V.speaking = () => !!playing;

/* ---------- live teacher: Google Gemini with the person's own key ---------- */
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s) };
const live = V.live = {
  ws: null, q: [], at: 0, h: null, alive: false,
  stop() { live.q.forEach(s => { try { s.stop() } catch (e) { } }); live.q = []; live.at = 0 },
  /* o = {sys, first, on:{state,you,she,err,end}, voice} */
  async start(o) {
    const key = B.S.opt.gkey, models = [B.S.opt.gmodel, 'gemini-live-1', 'gemini-4-live', 'gemini-3.8-live'].filter((m, i, l) => m && l.indexOf(m) === i); V.unlock(); live.alive = true; live.h = null; let rest = new Float32Array(0), pos = 0;
    await V.mic((d, sr) => {
      let e = 0; for (const x of d) e += x * x; V.level(Math.min(1, Math.sqrt(e / d.length) * 9)); if (!live.ws || live.ws.readyState !== 1 || !live.ok || live.paused) return;
      const k = sr / 16000, all = new Float32Array(rest.length + d.length); all.set(rest); all.set(d, rest.length); const n = Math.floor((all.length - pos) / k), pcm = new Int16Array(Math.max(0, n)); let p = pos;
      for (let i = 0; i < n; i++) { const a = Math.floor(p), b = Math.min(all.length, Math.floor(p + k)); let s = 0; for (let j = a; j < b; j++) s += all[j]; pcm[i] = Math.max(-1, Math.min(1, s / Math.max(1, b - a))) * 32767; p += k } const cut = Math.floor(p); rest = all.slice(cut); pos = p - cut;
      live.ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(new Uint8Array(pcm.buffer)), mimeType: 'audio/pcm;rate=16000' } } }));
    });
    const open = (mi, alt, first) => {
      live.ok = false; const m = models[mi]; if (!m) { o.on.err('Google не открыл живой разговор на этом ключе. Проверьте ключ в настройках.'); return }
      const ws = live.ws = new WebSocket((B.LIVE_URL || 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent') + '?key=' + encodeURIComponent(key));
      ws.binaryType = 'arraybuffer'; const sp = { voiceConfig: { prebuiltVoiceConfig: { voiceName: o.voice || 'Kore' } } };
      const setup = { model: 'models/' + m, systemInstruction: { parts: [{ text: o.sys }] }, realtimeInputConfig: { automaticActivityDetection: { silenceDurationMs: 700, prefixPaddingMs: 20 } }, inputAudioTranscription: {}, outputAudioTranscription: {}, contextWindowCompression: { slidingWindow: {} }, sessionResumption: live.h ? { handle: live.h } : {} };
      if (alt) { setup.responseModalities = ['AUDIO']; setup.speechConfig = sp } else setup.generationConfig = { responseModalities: ['AUDIO'], speechConfig: sp };
      ws.onopen = () => ws.send(JSON.stringify({ setup }));
      ws.onmessage = async ev => {
        const m = JSON.parse(typeof ev.data === 'string' ? ev.data : new TextDecoder().decode(ev.data instanceof Blob ? await ev.data.arrayBuffer() : ev.data));
        if (m.setupComplete) { live.ok = true; B.S.opt.gmodel = models[mi]; o.on.state('listen'); if (first && o.first) ws.send(JSON.stringify({ realtimeInput: { text: o.first } })) }
        if (m.sessionResumptionUpdate && m.sessionResumptionUpdate.newHandle) live.h = m.sessionResumptionUpdate.newHandle;
        if (m.goAway) { live.again = true }
        const s = m.serverContent; if (!s) return;
        if (s.interrupted) { live.stop(); o.on.state('listen') }
        if (s.inputTranscription && s.inputTranscription.text) o.on.you(s.inputTranscription.text);
        if (s.outputTranscription && s.outputTranscription.text) o.on.she(s.outputTranscription.text);
        for (const p of (s.modelTurn && s.modelTurn.parts) || []) if (p.inlineData && p.inlineData.data) live.play(p.inlineData.data, () => o.on.state('listen'), () => o.on.state('speak'));
        if (s.turnComplete) { o.on.turn && o.on.turn(); if (live.again) { live.again = false; ws.onclose = null; ws.close(); open(mi, alt, false) } }
      };
      ws.onclose = e => { if (!live.alive || live.ws !== ws) return; if (!live.ok) return alt ? open(mi + 1, false, first) : open(mi, true, first); if (live.h) return open(mi, alt, false); live.alive = false; o.on.err(/quota|limit|exhaust/i.test(e.reason || '') ? 'Бесплатный лимит Google на сегодня закончился. Без ключа разговоры продолжают работать.' : 'Связь прервалась. Нажмите на микрофон, чтобы продолжить.') };
    };
    open(0, false, true);
  },
  play(data, end, begin) {
    const c = context(), s = atob(data), n = s.length >> 1, buf = c.createBuffer(1, n, 24000), ch = buf.getChannelData(0); for (let i = 0; i < n; i++) { let v = s.charCodeAt(2 * i) | s.charCodeAt(2 * i + 1) << 8; if (v > 32767) v -= 65536; ch[i] = v / 32768 }
    const b = c.createBufferSource(); b.buffer = buf; b.connect(out); const t = Math.max(c.currentTime + .04, live.at); if (!live.q.length) { begin(); playing = playing || { stop() { } }; lips() } live.q.push(b); live.at = t + buf.duration; b.onended = () => { live.q = live.q.filter(x => x !== b); if (!live.q.length) { playing = null; V.mouth(0); end() } }; b.start(t);
  },
  send(text) { if (live.ws && live.ws.readyState === 1) live.ws.send(JSON.stringify({ realtimeInput: { text } })) },
  finish() { live.alive = false; live.stop(); if (live.ws) { live.ws.onclose = null; live.ws.close(); live.ws = null } V.close() }
};
})();
