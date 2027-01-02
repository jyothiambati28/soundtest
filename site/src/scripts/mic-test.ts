const micName = (l: string): string => /^headset earpiece$/i.test(l.trim()) ? 'Phone mic (held to ear)' : /^speakerphone$/i.test(l.trim()) ? 'Phone mic (speaker mode)' : l;
// Mic page: four tests, one bright button at a time, and a final result from the visitor’s own answers.
type R = { ok: boolean | null; w: string; fix?: string; to?: string };
const $ = (s: string, r: ParentNode = document) => r.querySelector<HTMLElement>(s)!, $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
const KEYS = ['voice', 'noise', 'keys', 'echo'], st: Record<string, string> = {}, res: Record<string, R> = {}, val: Record<string, number | undefined> = {};
const TALK = 5, SHUT: Record<string, [string, string]> = { blocked: ['Mic blocked', 'Tap the lock or settings icon next to the web address, set Microphone to Allow, then press Start again.'], https: ['The mic needs a secure link', 'Browsers only let a page use the mic when its address starts with https. Open this test at soundtest.dev/mic-test.'], none: ['No mic found', 'Plug a mic in, then test again.'], busy: ['Mic in use', 'Close other apps that use the mic, then test again.'], lost: ['Mic disconnected', 'Plug it in or connect it again, then test again.'], fail: ['Mic did not start', 'Plug the mic in again, then test again.'], old: ['No mic access here', 'This browser can’t record. Update it, or open this page in Chrome, Edge, Firefox or Safari.'] };
const WORD: Record<string, string> = { blocked: 'Blocked', none: 'No mic', busy: 'In use', lost: 'Disconnected', fail: 'Did not start', old: 'Not supported', https: 'Needs https' }, FIX: Record<string, string | undefined> = { blocked: 'fr-blocked', none: 'fr-none', busy: 'fr-busy', lost: 'fr-none', fail: 'fr-none' };
const phone = matchMedia('(pointer:coarse)').matches;
let last = 'voice', token = 0, stream: MediaStream | null = null, ac: AudioContext | null = null, an: AnalyserNode | null = null, clip = '', au: HTMLAudioElement | null = null, tone: OscillatorNode | null = null, hist: number[] = [], left = 0, note: Record<string, string> = {};
const btn = (a: string, t: string, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
const db = (r: number) => Math.max(-90, Math.round(20 * Math.log10(r || 1e-5))), pc = (d: number) => Math.min(100, Math.max(0, ((d + 90) / 90) * 100));
const pick = (v: number[], p: number) => (v.length ? [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(v.length * p))] : -90);
const buf = new Float32Array(2048);
/* The mic: raw sound, so noise removal does not hide the room, keys or echo. */
function cut() { token++; au?.pause(); au = null; try { tone?.stop(); } catch {} tone = null; }
function hush(k: string) { cut(); for (const x of KEYS) if (x !== k && st[x] !== 'idle' && st[x] !== 'done') { st[x] = 'idle'; draw(x); } }
let used = 0, idle = 0, mic = '', heard = 0, chosen = '', cuts = 0, opened = '';
const proc: Record<string, boolean> = { ns: false, ec: false, ag: false };
const want = (k: string) => (k === 'voice' ? 'v' + +proc.ns + +proc.ec + +proc.ag : 'raw'); // heard: seconds of real sound during the voice test
// The mic was unplugged or its Bluetooth dropped while a test was listening.
function lost() { const k = KEYS.find((x) => st[x] === (x === 'voice' ? 'talk' : 'play')); close(); if (k) { cut(); shutAs('lost', k); } }
function shutAs(e: string, k: string) { res.voice = { ok: false, w: WORD[e], fix: FIX[e], to: e }; delete val.voice; if (k !== 'voice') { delete val[k]; st[k] = 'idle'; } st.voice = 'done'; last = 'voice'; drawAll(); }
function close() { clearInterval(idle); ; stream?.getTracks().forEach((t) => t.stop()); stream = null; ac?.close(); ac = an = null; }
async function open(k = '') {
  if (stream?.getAudioTracks()[0]?.readyState === 'live' && opened === want(k)) { await ac!.resume(); return ''; } close();
  if (!window.isSecureContext) return 'https';
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return 'old';
  try { const v = k === 'voice'; stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: v && proc.ec, noiseSuppression: v && proc.ns, autoGainControl: v && proc.ag, ...(chosen ? { deviceId: { exact: chosen } } : {}) } }); opened = want(k); info(); ac = new AudioContext(); an = ac.createAnalyser(); an.fftSize = 2048; ac.createMediaStreamSource(stream).connect(an); await ac.resume(); used = performance.now(); idle = window.setInterval(() => { if (KEYS.some((k) => ['wait', 'talk', 'play'].includes(st[k]))) used = performance.now(); else if (performance.now() - used > 30000) close(); }, 1000); stream.getAudioTracks()[0].addEventListener('ended', lost); mic = (micName(stream.getAudioTracks()[0].label).replace(/^(Default|Communications) - /, '').replace(/ \([0-9a-f]{4}:[0-9a-f]{4}\)$/i, '') || 'your default mic'); ; $('[data-mic]').textContent = 'You tested: ' + mic; mics(); return ''; }
  catch (e) { const n = (e as DOMException)?.name; if (chosen && n === 'OverconstrainedError') { chosen = ''; return open(k); } return n === 'NotFoundError' ? 'none' : n === 'NotReadableError' ? 'busy' : n === 'NotAllowedError' || n === 'SecurityError' ? 'blocked' : 'fail'; }
}
function frame() { an!.getFloatTimeDomainData(buf); let s = 0, m = 0, a = 0, b = 0; const w = (2 * Math.PI * 1000) / ac!.sampleRate; for (let i = 0; i < buf.length; i++) { const x = buf[i]; s += x * x; m = Math.max(m, Math.abs(x)); a += x * Math.cos(w * i); b += x * Math.sin(w * i); } return { rms: db(Math.sqrt(s / buf.length)), peak: db(m), hz: db((2 * Math.hypot(a, b)) / buf.length) }; }
const listen = (sec: number, on: (f: ReturnType<typeof frame>, t: number) => void) => { const me = token, t0 = performance.now(); return new Promise<boolean>((done) => { const go = () => { if (me !== token || !an) return done(false); const t = (performance.now() - t0) / 1000; on(frame(), t); t < sec ? requestAnimationFrame(go) : done(true); }; go(); }); };
async function ready(k: string) { liveOff(); hush(k); delete res[k]; delete val[k]; note[k] = ''; last = k; st[k] = 'wait'; drawAll(); const me = token, e = await open(k); if (me !== token) return false; if (e) { cut(); shutAs(e, k); return false; } if (res.voice?.to) { delete res.voice; st.voice = 'idle'; drawAll(); } /* the mic works now */ return true; }
const finish = (k: string, r: R) => { cut(); res[k] = r; st[k] = 'done'; last = k; if (KEYS.every((x) => res[x])) close(); drawAll(); };
/* tests */
// Total silence before the voice test: a muted mic, not a quiet room.
const muted = (k: string, v: number[]) => { if (val.voice !== undefined || pick(v, 0.9) > -88) return false; cut(); delete val[k]; st[k] = 'idle'; note[k] = 'No sound from your mic. Is it muted?'; drawAll(); return true; };
// Keys against the voice. Runs again when the voice test changes.
const rate = (): R => ((val.voice ?? -18) - val.keys! >= 20 ? { ok: true, w: 'Quiet keys' } : { ok: false, w: 'Loud keys', fix: 'fr-keys' });
async function voice() {
  if (!(await ready('voice'))) return; st.voice = 'talk'; left = TALK; heard = 0; hist = []; draw('voice');
  const parts: Blob[] = [], mr = new MediaRecorder(stream!), me = token; mr.ondataavailable = (e) => parts.push(e.data); mr.start(); let pk = -90;
  let was = 0, prev = -90, drop = 0; cuts = 0;
  const ok = await listen(TALK, (f, t) => { if (t > 0.3) pk = Math.max(pk, f.peak); bars(f.peak); if (t > 0.3) { if (prev > -32 && f.peak < -58) drop = t; else if (drop && f.peak > -32) { if (t - drop < 0.25) { cuts++; draw('voice'); } drop = 0; } else if (drop && t - drop >= 0.25) drop = 0; prev = f.peak; } if (t > 0.3 && f.peak > -50 && heard < 0.15 && (heard += Math.min(t - was, 0.1)) >= 0.15) draw('voice'); was = t; const l = Math.max(1, Math.ceil(TALK - t)); if (l !== left) { left = l; draw('voice'); } });
  if (mr.state !== 'inactive') await new Promise<void>((r) => { mr.onstop = () => r(); mr.stop(); }); if (!ok || me !== token) return;
  if (pk <= -60) return finish('voice', { ok: false, w: 'No sound', fix: 'fr-muted' }); val.voice = pk;
  if (clip) URL.revokeObjectURL(clip); clipType = mr.mimeType; clip = URL.createObjectURL(new Blob(parts, { type: mr.mimeType })); st.voice = 'play'; draw('voice'); const a = (au = new Audio(clip));
  const played = await new Promise<boolean>((r) => { a.onended = a.onpause = () => r(true); a.onerror = () => r(false); a.play().catch(() => r(false)); }); if (me !== token) return;
  if (pk < -30) return finish('voice', { ok: false, w: 'Too quiet', fix: 'fr-quiet' }); if (pk > -6) return finish('voice', { ok: false, w: 'Too loud', fix: 'fr-loud' }); if (!played) return finish('voice', { ok: false, w: 'No playback', fix: '/headphone-test/' }); st.voice = 'ask'; draw('voice');
}
async function noise() { if (!(await ready('noise'))) return; st.noise = 'play'; draw('noise'); const v: number[] = []; if (!(await listen(3.5, (f, t) => { if (t > 0.5) { v.push(f.rms); val.noise = f.rms; meters(); } }))) return; if (muted('noise', v)) return; const n = (val.noise = pick(v, 0.5)); finish('noise', n < -40 ? { ok: true, w: n < -55 ? 'Quiet' : 'Some noise' } : { ok: false, w: 'Noisy', fix: 'fr-noise' }); }
async function keys() { if (!(await ready('keys'))) return; st.keys = 'play'; draw('keys'); const v: number[] = []; if (!(await listen(4.5, (f, t) => { if (t > 0.5) { v.push(f.peak); val.keys = pick(v, 0.95); meters(); } }))) return; if (muted('keys', v)) return; if (val.keys! - pick(v, 0.1) < 6) { delete val.keys; return finish('keys', { ok: null, w: res.noise?.ok === false ? 'Room too noisy' : 'No keys heard' }); } finish('keys', rate()); }
let leak = false, clipType = '';
async function echo() {
  if (!(await ready('echo'))) return; st.echo = 'play'; draw('echo'); const base: number[] = [], all: number[] = [], v: number[] = []; if (!(await listen(1, (f, t) => { if (t > 0.3) { base.push(f.hz); all.push(f.rms); } }))) return; if (muted('echo', all)) return;
  const g = ac!.createGain(), o = (tone = ac!.createOscillator()), t0 = ac!.currentTime; o.frequency.value = 1000; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.15, t0 + 0.08); g.gain.setValueAtTime(0.15, t0 + 1.9); g.gain.linearRampToValueAtTime(0, t0 + 2); o.connect(g); g.connect(ac!.destination); o.start(); o.stop(t0 + 2.05);
  if (!(await listen(2, (f, t) => { if (t > 0.5 && t < 1.8) v.push(f.hz); }))) return; leak = pick(v, 0.5) - pick(base, 0.5) >= 10 && pick(v, 0.5) > -75; st.echo = 'ask'; draw('echo');
}
// Play the same 5 seconds again, without losing the result.
async function replay(b: HTMLButtonElement) {
  hush('voice'); const me = token, done = !!res.voice, a = (au = new Audio(clip)); if (done) { b.textContent = 'Playing…'; b.disabled = true; } else { st.voice = 'play'; draw('voice'); }
  await new Promise<void>((r) => { a.onended = a.onpause = a.onerror = () => r(); a.play().catch(() => r()); }); if (me !== token) return; if (!done) st.voice = 'ask'; draw('voice');
}
const run: Record<string, () => void> = { voice, noise, keys, echo };
function reset(k: string) { if ((st[k] !== 'idle' && st[k] !== 'done') || (k === 'voice' && au)) cut(); delete res[k]; delete val[k]; note[k] = ''; st[k] = 'idle'; if (k === 'voice') { hist = []; cuts = 0; paint(); if (clip) { URL.revokeObjectURL(clip); clip = ''; } } }
/* screen */
const next = () => KEYS.find((k) => !res[k]), shut = () => (res.voice?.to ? SHUT[res.voice.to] : null);
const goKey = () => (st[last] !== 'done' ? last : last === 'voice' && res.voice?.ok === false ? 'voice' : next() || '');
const bars = (d: number) => { hist.unshift(d); hist.length = Math.min(hist.length, 92); paint(); };
const paint = () => { const d = hist[0], on = d !== undefined && st.voice === 'talk', z = d === undefined ? '' : d < -30 ? 'q' : d > -6 ? 'l' : 'g', k = on ? Math.max(0, Math.min(1, (d + 60) / 60)) : 0, l = $('.mring .lvl'); l.setAttribute('stroke-dasharray', (k * 490).toFixed(1) + ' 490'); l.setAttribute('class', 'lvl ' + z); const w = $('.mring .zw'); w.textContent = on ? ({ q: 'Too quiet', g: 'Good', l: 'Too loud' } as Record<string, string>)[z] + ' · ' + d + ' dB' : ''; w.setAttribute('class', 'zw ' + z); };
function meters() { const n = val.noise, c = $('#t-noise'); $('.rw b', c).textContent = n === undefined ? 'Your room' : n + ' dB'; const s = $('.rw s', c); s.style.left = (n === undefined ? 0 : pc(n)) + '%'; s.style.opacity = n === undefined ? '0' : '1'; $$('#t-keys .kw').forEach((w) => ['voice', 'keys'].forEach((k, i) => { const x = val[k]; $$('s', w)[i].style.width = (x === undefined ? 0 : pc(x)) + '%'; $$('em', w)[i].textContent = x === undefined ? '–' : x + ' dB'; })); }
const end = (k: string, go: string) => (res[k].fix ? btn('fix', 'See the fix', k === 'voice' ? go : '') : '');
function draw(k: string) {
  const c = $('#t-' + k), s = st[k], r = res[k], go = goKey() === k ? 'go' : ''; c.dataset.s = s;
  if (k === 'voice') {
    paint(); const no = shut(); $('.xs', c).textContent = r ? (no ? no[0] : r.ok ? 'You sound clear' : r.w === 'No sound' ? 'No sound reached the page' : r.w === 'No playback' ? 'You heard nothing back' : 'Your voice is ' + r.w.toLowerCase()) : s === 'wait' ? 'Tap Allow' : s === 'talk' ? `Talk now: ${left}` : s === 'play' ? 'Playing: your voice' : s === 'ask' ? 'Did you sound clear?' : s === 'wrong' ? 'What was wrong?' : 'Ready to test';
    const dl = clip ? `<a class="dl" href="${clip}" download="my-mic-test.${/mp4/.test(clipType) ? 'm4a' : /ogg/.test(clipType) ? 'ogg' : 'webm'}">Download</a>` : '', cw = cuts ? `<small class="cw">May be cutting out: the sound dropped ${cuts} time${cuts > 1 ? 's' : ''}. <a href="#fr-cutout">See the fix</a></small>` : '';
    $('.xa', c).innerHTML = r ? (no ? '<small>' + no[1] + '</small>' + (res.voice!.to !== 'https' ? btn('start', 'Try again') : '') : '') + end(k, go) + (clip && val.voice !== undefined ? btn('replay', 'Play back') + dl : '') + cw : s === 'wait' ? '<small>Your browser is asking to use your mic. Look at the top of your screen; on a phone it may be at the bottom.</small>' : s === 'talk' ? '<small class="say"><em>Read this out loud</em>Please pass the pepper, and pick some sweet strawberries.</small>' + (cw || (heard >= 0.15 ? '<small class="yes">Your mic works. Keep talking.</small>' : '')) : s === 'play' ? '<small>This is what your mic picks up.</small>' : s === 'ask' ? '<small>Listen for popping P and sharp S sounds.</small>' + btn('ok', 'Yes', 'go') + btn('no', 'No') + '<span class="lks">' + btn('replay', 'Play back', 'lk') + dl + '</span>' + cw : s === 'wrong' ? ['Crackly', 'Muffled', 'Heard nothing'].map((x) => btn('w', x)).join('') : btn('start', 'Start', go) + '<small>Talk for 5 seconds, then hear yourself. Your browser will ask to use your mic.</small>';
    const e = $('.xh em', c); e.textContent = r ? r.w : 'Not tested'; e.className = r ? (r.ok ? 'ok' : 'bad') : ''; return;
  }
  const n = val[k]; let t = '', h = ''; meters();
  if (k === 'noise') t = r ? (r.ok ? (r.w === 'Quiet' ? 'Quiet room. People hear only you.' : 'Some noise, but fine for calls.') : 'Noisy room. People can hear it.') : s === 'play' ? 'Stay quiet…' : 'Stay quiet for 3 seconds.';
  if (k === 'keys') { t = r ? (r.w === 'Skipped' ? 'Skipped.' : r.w === 'Room too noisy' ? 'Your room is too noisy to hear keys.' : r.w === 'No keys heard' ? 'No keys heard. Did you type?' : val.voice === undefined ? (r.ok ? 'Your keys are quiet.' : 'Your keys are loud.') : r.ok ? 'Your keys are much quieter than you.' : n! >= val.voice ? 'Your keys are as loud as you.' : val.voice - n! < 10 ? 'Your keys are almost as loud as you.' : 'Your keys are easy to hear.') : s === 'play' ? 'Keep typing…' : 'Type for 4 seconds. Don’t talk.'; if (!r && s === 'idle' && val.voice === undefined) { t = 'Test your voice first. Your keys are compared with it.'; h = btn('gov', 'Test your voice first', go) + (phone ? btn('skip', 'No keyboard') : ''); } else if (!r && s === 'idle' && phone) h = btn('start', 'Start', go) + btn('skip', 'No keyboard'); }
  if (k === 'echo') { c.classList.toggle('leak', r?.ok === false); t = r ? (r.ok ? 'No echo. Your mic didn’t hear the beep.' : 'Echo. Your mic heard the beep.') : s === 'play' ? 'Stay quiet. A beep plays…' : s === 'ask' ? 'Did you hear the beep?' : 'Use your usual setup, headphones or speakers. A short beep plays.'; h = s === 'ask' ? btn('ey', 'Yes') + btn('en', 'No') : ''; }
  if (s === 'wait') t = 'Allow your mic first.'; else if (s === 'idle' && note[k]) t = note[k]; const q = $('.qs', c); q.textContent = t; q.className = 'qs' + (r ? (r.ok === false ? ' bad' : ' ok') : '');
  $('.qa', c).innerHTML = r ? end(k, go) : h || (s === 'idle' ? btn('start', 'Start', go) : '<span>Listening…</span>');
}
// Final answer from the visitor's own four results, most serious first.
function verdict(): [string, string, string, string, string] {
  const v = res.voice; if (!v.ok) return ['bad', v.w === 'No playback' ? 'Check your headphones' : 'Fix your voice first', { 'No sound': 'No sound reached the page. Check the mute button.', 'Too quiet': `Your loudest word was ${val.voice} dB. Move the mic closer.`, 'Too loud': `Your loudest word was ${val.voice} dB. Lower the input level.`, Crackly: 'Your voice cracks. Lower the input level.', Muffled: 'Your voice is muffled. Bluetooth is a common cause.', 'No playback': 'Your mic works, but you heard nothing. Check your output.' }[v.w] || '', v.fix!, v.w === 'No playback' ? 'Test headphones' : 'See the fix'];
  if (!res.echo.ok) return ['bad', 'Fix the echo', 'Teammates may hear themselves or your game.', 'fr-echo', 'See the fix'];
  if (res.keys.ok === false) return ['bad', 'Quieten your keys', 'Your keyboard is close to your voice level.', 'fr-keys', 'See the fix'];
  if (!res.noise.ok) return ['bad', 'Quieten your room', `Your room is ${val.noise} dB. Others may hear it.`, 'fr-noise', 'See the fix'];
  if (KEYS.some((x) => res[x].ok !== true)) return ['', 'Almost ready', 'One test was skipped or unclear. Run it again to finish.', '', ''];
  return ['ok', 'Ready to talk', 'Your voice is clear, with no echo and little noise.', '', ''];
}
function drawAll() {
  requestAnimationFrame(savePrev);
  if (res.keys && res.keys.ok !== null) res.keys = rate(); KEYS.forEach(draw); const n = KEYS.filter((k) => res[k]).length, no = shut(); $('[data-cnt]').textContent = n + ' of 4 done';
  for (const k of KEYS) { const e = $(`[data-r=${k}] em`), r = res[k], det = r ? r.w + (val[k] !== undefined && k !== 'voice' ? `, ${val[k]} dB` : '') : ''; e.innerHTML = r ? (r.ok === false ? `Problem<small>${det}</small>${r.fix ? `<a href="${r.fix[0] === '/' ? r.fix : '#' + r.fix}">See the fix</a>` : ''}` : r.ok ? `Good<small>${det}</small>` : `Not tested<small>${det}</small>`) : k === next() && !no ? 'Next' : 'Not tested'; e.className = r ? (r.ok === false ? 'bad' : r.ok ? 'ok' : '') : k === next() && !no ? 'nx' : ''; }
  const v = $('.nv'); if (no) { v.className = 'nv bad'; v.innerHTML = `<b>${no[0]}</b><p>${no[1]}</p>`; } else if (n < 4 && res.voice) { const ok = !!res.voice.ok, x = ok ? ['', 'Your mic works', 'You sound clear. The next three tests check your room, keys and echo.'] : verdict(); v.className = 'nv ' + (ok ? 'ok' : 'bad'); v.innerHTML = `<b>${x[1]}</b><p>${x[2]}</p>`; } else if (n < 4) { v.className = 'nv'; v.innerHTML = '<b>Final result</b><p>Finish all four tests to see if your mic is ready for voice chat.</p>'; } else { const [c, t, p, to, l] = verdict(); v.className = 'nv ' + c; v.innerHTML = `<b>${t}</b><p>${p}</p><div>${to ? `<button type="button" class="go" data-to="${to}">${l}</button>` : ''}<button type="button" data-copy>Copy result</button></div>`; }
  const m: Record<string, [string, boolean] | undefined> = {}, r = res.voice, lv = val.voice === undefined ? '' : `Loudest ${val.voice} dB`;
  if (r?.to) { if (r.fix) m[r.fix.slice(3)] = [r.w, false]; } else if (r) { m.blocked = m.busy = m.none = ['Mic works', true]; m.muted = r.w === 'No sound' ? ['No sound', false] : ['Mic works', true]; if (lv) { m.quiet = [lv, r.w !== 'Too quiet']; m.loud = [r.w === 'Crackly' ? 'Crackly' : lv, !/loud|Crackly/.test(r.w)]; } if (r.w === 'Muffled') m.call = ['Muffled', false]; if (val.voice !== undefined) m.cutout = cuts ? ['Dropped ' + cuts + '×', false] : ['No drops', true]; }
  if (res.noise) m.noise = [`Your room: ${val.noise} dB`, !!res.noise.ok]; if (res.keys && res.keys.ok !== null && val.keys !== undefined) m.keys = [`Your keys: ${val.keys} dB`, !!res.keys.ok]; if (res.echo) m.echo = [res.echo.w, !!res.echo.ok];
  $$('[data-chip]').forEach((c) => { const x = m[c.dataset.chip!], d = c.closest('details')!; c.textContent = x ? x[0] : c.dataset.def!; c.className = 'yc ' + (x ? (x[1] ? 'ok' : 'bad') : ''); if (x && !x[1]) { if (!d.dataset.auto) { d.open = true; d.dataset.auto = '1'; } } else if (d.dataset.auto) { d.open = false; delete d.dataset.auto; } });
}
function goTo(id: string) { const e = document.getElementById(id); if (!e) return; if (e instanceof HTMLDetailsElement) e.open = true; e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }
$('#test').addEventListener('click', async (e) => {
  const t = (e.target as HTMLElement).closest('button'); if (!t) return; const k = t.closest('[id^=t-]:is(.xm,.qc)')?.id.slice(2) || '', a = t.dataset.a;
  if (t.dataset.reset) { reset(t.dataset.reset); last = next() || 'voice'; drawAll(); }
  else if ('all' in t.dataset) { cut(); KEYS.forEach(reset); close(); ; last = 'voice'; drawAll(); }
  else if (t.dataset.to) t.dataset.to[0] === '/' ? (location.href = t.dataset.to) : goTo(t.dataset.to);
  else if ('copy' in t.dataset) { const x = 'Mic test: ' + $('.nv b').textContent + '\n' + KEYS.map((x, i) => $$('.nr')[i].querySelector('span')!.textContent + ': ' + (res[x] ? (res[x].ok === false ? 'Problem' : res[x].ok ? 'Good' : 'Not tested') + ' (' + res[x].w + ')' : 'Not tested')).join('\n'); try { await navigator.clipboard.writeText(x); t.textContent = 'Copied'; } catch { t.textContent = 'Could not copy'; } setTimeout(() => (t.textContent = 'Copy result'), 1800); }
  else if (a === 'start') run[k](); else if (a === 'replay') replay(t as HTMLButtonElement); else if (a === 'fix') { const x = res[k].fix!; x[0] === '/' ? (location.href = x) : goTo(x); }
  else if (a === 'ok') finish('voice', { ok: true, w: 'Clear' }); else if (a === 'no') { st.voice = 'wrong'; draw('voice'); }
  else if (a === 'w') { const w = t.textContent!; finish('voice', w === 'Crackly' ? { ok: false, w, fix: 'fr-loud' } : w === 'Muffled' ? { ok: false, w, fix: 'fr-call' } : { ok: false, w: 'No playback', fix: '/headphone-test/' }); }
  else if (a === 'skip') finish('keys', { ok: null, w: 'Skipped' }); else if (a === 'gov') goTo('t-voice');
  else if (a === 'ey') finish('echo', leak ? { ok: false, w: 'Echo', fix: 'fr-echo' } : { ok: true, w: 'No echo' }); else if (a === 'en') { cut(); st.echo = 'idle'; note.echo = 'Turn your volume up, then try again.'; draw('echo'); }
});
/* Compare mics, in the row under the test: opens Advanced at Compare two mics. */
document.addEventListener('click', (e) => { const c = (e.target as HTMLElement).closest('a.mcmp'); if (!c) return; e.preventDefault(); ($('#adv') as HTMLDetailsElement).open = true; $('#cmp').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); });
document.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#fr-"]'); if (a) (document.querySelector(a.hash) as HTMLDetailsElement).open = true; });
// Leaving the tab stops the test and turns the mic off. A finished recording can be played again.
document.addEventListener('visibilitychange', () => { if (!document.hidden || KEYS.some((k) => st[k] === 'wait')) return; const k = KEYS.find((x) => st[x] === 'talk' || st[x] === 'play'); if (k || au) cut(); if (k === 'voice' && st.voice === 'play') st.voice = 'ask'; else if (k) { delete val[k]; st[k] = 'idle'; note[k] = 'The test stopped when you left. Try again.'; if (k === 'voice') { hist = []; paint(); } } if (stream) close(); if (k || res.voice) drawAll(); });
// Show only the steps for this visitor's device.
const ua = navigator.userAgent, os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPhone' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : '';
if (os) $$('#fr-blocked [data-os]').forEach((l) => (l.hidden = l.dataset.os !== os && !(l.dataset.os === 'Computer' && !/Android|iPhone/.test(os))));
KEYS.forEach((k) => (st[k] = 'idle')); paint(); drawAll();

/* The mic list: names show only after the mic is allowed. Picking one is used for the next test. */
async function mics() {
  const list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.deviceId !== 'communications'), id = stream?.getAudioTracks()[0]?.getSettings().deviceId || chosen;
  const opt = (d: MediaDeviceInfo, i: number) => `<option value="${d.deviceId === 'default' ? '' : d.deviceId}"${d.deviceId === id ? ' selected' : ''}>${micName(d.label || 'Mic ' + (i + 1)).replace(/^Default - /, 'Default: ').replace(/ \([0-9a-f]{4}:[0-9a-f]{4}\)$/i, '').replace(/[<>&]/g, '')}</option>`;
  const s = $('#micsel') as HTMLSelectElement; s.innerHTML = list.map(opt).join('') || '<option>Your default mic</option>'; s.disabled = false; (s.parentElement as HTMLElement).hidden = !list.some((d) => d.label);
  if (list.some((d) => d.label)) named = true;
  $$('[data-cmp]').forEach((c, i) => { const v = (c as HTMLSelectElement).value; c.innerHTML = list.map(opt).join(''); if (v) (c as HTMLSelectElement).value = v; else if (list[i]) (c as HTMLSelectElement).selectedIndex = Math.min(i, list.length - 1); });
}
/* Compare lists: before the mic is allowed, a tap asks for it (the browser's own question), then both lists show the real mic names. */
let named = false, asking = false;
async function askNames(sel: HTMLSelectElement) {
  if (named || asking) return; asking = true;
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) => t.stop()); named = true; await mics(); try { (sel as HTMLSelectElement & { showPicker?: () => void }).showPicker?.(); } catch {} }
  catch { $$('[data-cmp]').forEach((c) => { (c as HTMLSelectElement).options[0].textContent = 'Mic blocked: allow it in your browser'; }); }
  asking = false;
}
$$('[data-cmp]').forEach((c) => {
  const go = (e: Event) => { if (named) return; e.preventDefault(); askNames(c as HTMLSelectElement); };
  c.addEventListener('mousedown', go); c.addEventListener('touchstart', go, { passive: false });
  c.addEventListener('keydown', (e) => { if (!named && [' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes((e as KeyboardEvent).key)) go(e); });
});
navigator.mediaDevices?.enumerateDevices().then((l) => { if (l.some((d) => d.kind === 'audioinput' && d.label)) { named = true; mics(); } }).catch(() => {});
$('#micsel').addEventListener('change', (e) => { chosen = (e.target as HTMLSelectElement).value; cut(); close(); KEYS.forEach((x) => { if (['wait', 'talk', 'play'].includes(st[x])) { st[x] = 'idle'; } }); drawAll(); });
/* Advanced: the sound switches change the voice test only. Unsupported switches are turned off. */
{ const sup = (navigator.mediaDevices?.getSupportedConstraints?.() || {}) as Record<string, boolean>, map: Record<string, string> = { ns: 'noiseSuppression', ec: 'echoCancellation', ag: 'autoGainControl' };
  $$('[data-proc]').forEach((i) => { const ok = !!sup[map[i.dataset.proc!]]; (i as HTMLInputElement).disabled = !ok; (i.parentElement!.querySelector('small') as HTMLElement).hidden = ok; i.addEventListener('change', () => { proc[i.dataset.proc!] = (i as HTMLInputElement).checked; if (res.voice) { reset('voice'); drawAll(); } }); }); }
/* Compare two mics: 4 seconds with each, then both played back one after another. */
const cmpUrl: string[] = ['', ''], cmpName: string[] = ['', ''];
const cms = (t: string) => ($('.cms').textContent = t);
async function cmpRec(i: number) {
  cut(); close(); const sel = $(`[data-cmp="${i + 1}"]`) as HTMLSelectElement, me = token; let s: MediaStream;
  try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: proc.ec, noiseSuppression: proc.ns, autoGainControl: proc.ag, ...(sel.value ? { deviceId: { exact: sel.value } } : {}) } }); }
  catch (e) { const n = (e as DOMException)?.name; cms(n === 'NotAllowedError' ? 'The mic is blocked. Allow it, then try again.' : n === 'NotFoundError' ? 'No mic found.' : 'This mic did not start. Try the other one.'); return; }
  if (me !== token) { s.getTracks().forEach((t) => t.stop()); return; } await mics();
  const parts: Blob[] = [], mr = new MediaRecorder(s); mr.ondataavailable = (e) => parts.push(e.data); mr.start(); cmpName[i] = sel.selectedOptions[0]?.textContent || 'Mic ' + (i + 1);
  for (let n = 4; n > 0; n--) { cms(`Recording mic ${i + 1}: ${n}…`); if (!(await new Promise<boolean>((r) => setTimeout(() => r(me === token), 1000)))) break; }
  await new Promise<void>((r) => { mr.onstop = () => r(); mr.stop(); }); s.getTracks().forEach((t) => t.stop()); if (me !== token) { cms(''); return; }
  if (cmpUrl[i]) URL.revokeObjectURL(cmpUrl[i]); cmpUrl[i] = URL.createObjectURL(new Blob(parts, { type: mr.mimeType })); ($('[data-a="cboth"]') as HTMLButtonElement).disabled = !(cmpUrl[0] && cmpUrl[1]); cms(cmpUrl[0] && cmpUrl[1] ? 'Both recorded. Press Play both.' : `Mic ${i + 1} recorded. Now record the other one.`);
}
async function cmpPlay() { cut(); const me = token; for (const i of [0, 1]) { cms(`Playing mic ${i + 1}: ${cmpName[i]}`); const a = (au = new Audio(cmpUrl[i])); await new Promise<void>((r) => { a.onended = a.onerror = () => r(); a.onpause = () => r(); a.play().catch(() => r()); }); if (me !== token) return; } cms('Done. Which one sounded clearer?'); }
$('#adv').addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'c1' || a === 'c2') cmpRec(+a[1] - 1); else if (a === 'cboth') cmpPlay(); });
addEventListener('pagehide', () => { cut(); close(); });

/* Advanced: your mic's details, and hear yourself live (headphones, half a second late) */
function info() { const t = stream?.getAudioTracks()[0], g = (t?.getSettings() || {}) as MediaTrackSettings & { latency?: number }; const e = $('.mdet'); if (!e || !t) return; const v = (x: unknown, f: (n: number) => string) => (typeof x === 'number' ? f(x) : 'Not shown'); e.innerHTML = `<span><b>${micName(t.label || 'Your mic')}</b>Mic</span><span><b>${v(g.sampleRate, (n) => n / 1000 + ' kHz')}</b>Sample rate</span><span><b>${v(g.channelCount, String)}</b>Channels</span><span><b>${v(g.latency, (n) => Math.round(n * 1000) + ' ms')}</b>Delay</span>`; }
let live: { s: MediaStream; a: AudioContext } | null = null;
const lvIn = document.querySelector<HTMLInputElement>('#lvsw'), lvS = document.querySelector<HTMLElement>('.lvs');
function liveOff() { if (!live) return; live.s.getTracks().forEach((t) => t.stop()); live.a.close(); live = null; if (lvIn) lvIn.checked = false; if (lvS) lvS.textContent = 'Headphones on first, or the speakers will whistle.'; }
async function liveOn() { hush(''); cut(); close(); if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) { lvIn!.checked = false; lvS!.textContent = 'The mic needs a secure link (https).'; return; }
  lvS!.textContent = 'Tap Allow if your browser asks.';
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, ...(chosen ? { deviceId: { exact: chosen } } : {}) } }); if (!lvIn!.checked) { s.getTracks().forEach((t) => t.stop()); return; }
    const a = new AudioContext(), src = a.createMediaStreamSource(s), d = a.createDelay(1), g = a.createGain(); d.delayTime.value = 0.5; g.gain.value = 0.9; src.connect(d).connect(g).connect(a.destination); live = { s, a }; lvS!.textContent = 'You are hearing your mic, half a second late.'; }
  catch { lvIn!.checked = false; lvS!.textContent = 'The mic did not start. Allow it, then try again.'; } }
lvIn?.addEventListener('change', () => (lvIn.checked ? liveOn() : liveOff()));
document.addEventListener('visibilitychange', () => { if (document.hidden) liveOff(); });
addEventListener('pagehide', liveOff);

/* Save your results: a PNG of the four results, drawn on the device. Nothing is uploaded. */
function savePic(): HTMLCanvasElement {
  const W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, F = 'system-ui, Segoe UI, sans-serif';
  x.fillStyle = '#F4FBF9'; x.fillRect(0, 0, W, H); x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(48, 48, W - 96, H - 96, 28); x.fill(); x.strokeStyle = '#D9EFEA'; x.lineWidth = 2; x.stroke();
  x.save(); x.translate(92, 92); x.scale(2, 2); x.fillStyle = '#14B8A6'; x.beginPath(); x.moveTo(4, 10.6); x.lineTo(8.4, 10.6); x.lineTo(14, 6); x.lineTo(14, 22); x.lineTo(8.4, 17.4); x.lineTo(4, 17.4); x.closePath(); x.fill();
  x.strokeStyle = '#14B8A6'; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.arc(14, 14, 4.6, -0.95, 0.95); x.stroke(); x.beginPath(); x.arc(14, 14, 8.6, -0.95, 0.95); x.stroke(); x.restore();
  x.fillStyle = '#0F766E'; x.font = '700 30px ' + F; x.fillText('SoundTest.dev', 160, 132);
  x.fillStyle = '#111827'; x.font = '700 44px ' + F; x.fillText('Mic Test result', 92, 210);
  const ms = $('#micsel') as HTMLSelectElement, mic = !(ms.parentElement as HTMLElement).hidden && ms.selectedOptions[0] ? ms.selectedOptions[0].textContent!.replace(/^Default: /, '') : 'Your mic';
  const d = new Date().toLocaleString(undefined, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  x.fillStyle = '#4B5563'; x.font = '400 24px ' + F; x.fillText((mic.length > 46 ? mic.slice(0, 45) + '…' : mic) + '  ·  ' + d, 92, 252);
  const bad = KEYS.some((k) => res[k] && res[k].ok === false), all = KEYS.every((k) => res[k] && res[k].ok === true);
  const v = all ? 'Ready to talk' : bad ? 'Check a problem' : 'Not finished';
  x.fillStyle = bad ? '#FFF1EE' : all ? '#E6F6F2' : '#F1F5F9'; x.beginPath(); x.roundRect(W - 422, 168, 330, 64, 32); x.fill();
  x.fillStyle = bad ? '#B4442C' : all ? '#0F766E' : '#4B5563'; x.font = '700 26px ' + F; x.textAlign = 'center'; x.fillText(v, W - 257, 210); x.textAlign = 'left';
  const names = [...$$('.nr')].map((e) => e.querySelector('span')!.textContent || '');
  KEYS.forEach((k, i) => { const y = 300 + i * 66, r = res[k]; x.strokeStyle = '#EEF2F5'; x.beginPath(); x.moveTo(92, y - 8); x.lineTo(W - 92, y - 8); x.stroke();
    x.fillStyle = '#111827'; x.font = '600 26px ' + F; x.fillText(names[i] || k, 92, y + 36);
    let w = r ? r.w + (val[k] !== undefined && k !== 'voice' ? ', ' + val[k] + ' dB' : '') : ''; if (w.length > 44) w = w.slice(0, 43) + '…';
    x.fillStyle = '#4B5563'; x.font = '400 23px ' + F; x.fillText(w, 420, y + 36);
    const t = r ? (r.ok === false ? 'Problem' : r.ok ? 'Good' : 'Not sure') : 'Not tested'; x.fillStyle = r?.ok === false ? '#B4442C' : r?.ok ? '#0F766E' : '#6B7280'; x.font = '700 24px ' + F; x.textAlign = 'right'; x.fillText(t, W - 92, y + 36); x.textAlign = 'left'; });
  return c;
}
function savePrev() { const d = document.querySelector('.msvd') as HTMLDialogElement | null; if (d?.open) (d.querySelector('.msvp') as HTMLImageElement).src = savePic().toDataURL('image/png'); }
$('#adv').addEventListener('toggle', savePrev);
const dlg = document.querySelector('.msvd') as HTMLDialogElement | null;
document.querySelector('.msvb')?.addEventListener('click', () => { if (!dlg) return; (dlg.querySelector('.msvp') as HTMLImageElement).src = savePic().toDataURL('image/png'); dlg.showModal(); });
dlg?.querySelector('.msvx')?.addEventListener('click', () => dlg.close());
dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg?.querySelector('.msvgo')?.addEventListener('click', () => { savePic().toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mic-test-result.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, 'image/png'); });
