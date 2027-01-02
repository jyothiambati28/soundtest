// Headphone page: three tests and two extras, the result panel with a final answer, and the matching fix.
import { settings } from '../data/headphone';
// iPhone: play even when the silent switch is on.
const ses = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (ses) ses.type = 'playback';
type R = { ok: boolean | null; w: string; fix?: string };
const $ = (s: string, r: ParentNode = document) => r.querySelector<HTMLElement>(s)!, $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
const KEYS = ['lr', 'range', 'dir'], ALL = [...KEYS, 'mus', 'quiet'], st: Record<string, string> = {}, res: Record<string, R> = {};
let last = 'lr', token = 0, ac: AudioContext | null = null, kill: (() => void) | null = null, main: GainNode | null = null, on = ''; // main: the volume slider, live
const btn = (a: string, t: string, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
const wait = (ms: number) => { const me = token; return new Promise<boolean>((r) => setTimeout(() => r(me === token), ms)); };
const hzt = (n: number) => n.toLocaleString('en-US') + ' Hz', vol = () => { const x = +($('#xvol') as HTMLInputElement).value / 100; return x * (1.6 - 0.6 * x); }; // louder at low and middle settings, the same as before at 100%
/* sound: one at a time. A limiter keeps loud parts from distorting. */
function lim(a: AudioContext) { const c = a.createDynamicsCompressor(); c.threshold.value = -9; c.knee.value = 3; c.ratio.value = 14; c.attack.value = 0.002; c.release.value = 0.12; c.connect(a.destination); return c; }
function cut() { token++; kill?.(); kill = null; on = ''; }
function hush(k: string) { cut(); if (k !== 'lr') draw('lr'); for (const x of ALL) if (x !== 'lr' && x !== k && st[x] !== 'idle' && st[x] !== 'done') { st[x] = 'idle'; draw(x); } }
async function play(o: { url?: string; buf?: AudioBuffer; clicks?: boolean; f?: number; to?: number; dur?: number; pan?: number }) {
  kill?.(); kill = null; ac ||= new AudioContext(); const a = ac, me = token; await a.resume(); if (!main) { main = a.createGain(); main.connect(lim(a)); } main.gain.value = vol(); let n: AudioBufferSourceNode | OscillatorNode, d = o.dur || 0, gain = 1;
  if (o.f) { const x = a.createOscillator(); x.frequency.setValueAtTime(o.f, a.currentTime); if (o.to) x.frequency.exponentialRampToValueAtTime(o.to, a.currentTime + d); n = x; gain *= o.f > 4000 ? 0.3 : o.to ? 0.9 : 0.3; }
  else { let b: AudioBuffer | null = o.buf || null; if (o.url) try { b = await a.decodeAudioData(await (await fetch(o.url)).arrayBuffer()); } catch {} /* no voice file: play clicks */ if (!b) { b = a.createBuffer(1, a.sampleRate * 0.9, a.sampleRate); const c = b.getChannelData(0); for (let i = 0; i < c.length; i++) { const p = (i / a.sampleRate) % 0.3; c[i] = p < 0.12 ? (Math.random() * 2 - 1) * 0.5 * Math.min(1, p / 0.006) * Math.exp(-p * 28) : 0; } gain *= 2; } const s = a.createBufferSource(); s.buffer = b; d = b.duration; n = s; }
  if (me !== token) return false; const g = a.createGain(), p = a.createStereoPanner(), t = a.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + (o.f ? 0.05 : 0.003)); p.pan.value = o.pan || 0; n.connect(g); g.connect(p); p.connect(main); n.start(t); if (d) n.stop(t + d);
  return new Promise<boolean>((r) => { n.onended = () => { if (me === token) kill = null; r(me === token); }; kill = () => { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, 0.015); try { n.stop(a.currentTime + 0.1); } catch {} r(false); }; });
}
/* tests */
const before: Record<string, string> = {};
let lo = 0, hi = 0, hz = 0, sides = new Set<string>(), at: [number, number] = [14, 24];
const finish = (k: string, r: R) => { cut(); res[k] = r; st[k] = 'done'; last = k; drawAll(); };
// Left and right: the visitor plays each side (buttons, ear pictures or the ←, → and Space keys). After all three, one question.
const did = new Set<string>(), SIDE: Record<string, number> = { L: -1, R: 1, B: 0 };
// The left and right sound: a soft harp-like chord, rising, made in code.
let harpB: AudioBuffer | null = null;
function harp(a: AudioContext) { if (harpB) return harpB; const sr = a.sampleRate, b = a.createBuffer(1, Math.round(sr * 1.5), sr), c = b.getChannelData(0); [523.25, 659.25, 783.99, 1046.5].forEach((f, j) => { const s = Math.round(j * 0.11 * sr); for (let i = 0; s + i < c.length; i++) { const t = i / sr; c[s + i] += Math.min(1, t / 0.004) * Math.exp(-t * 3.2) * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 6) + 0.12 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t * 9)) * 0.2; } }); return (harpB = b); }
async function press(k: string) { hush('lr'); if (!res.lr) last = 'lr'; on = k; drawAll(); ac ||= new AudioContext(); if (!(await play({ buf: harp(ac), pan: SIDE[k] }))) return; on = ''; if (!res.lr) { did.add(k); if (did.size === 3 && st.lr === 'idle') st.lr = 'ask'; } drawAll(); }
async function sweep(part: 'low' | 'high') { cut(); st.range = part; const f = part === 'low' ? 200 : 8000, to = part === 'low' ? 20 : 20000, t0 = performance.now(), me = token; hz = f; draw('range'); const tick = () => { if (me !== token) return; hz = f * (to / f) ** Math.min(1, (performance.now() - t0) / 12000); drawHz(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); if (await play({ f, to, dur: 12 })) { hz = to; gone(); } }
function gone() { const v = hz < 1000 ? Math.max(20, Math.round(hz)) : Math.round(hz / 100) * 100; if (st.range === 'low') { cut(); lo = v; st.range = 'mid'; draw('range'); } else { hi = v; finish('range', { ok: null, w: `${hzt(lo)} to ${hzt(hi)}` }); } }
/* direction map: one repeating sound that follows the dot. Left and right by the angle from You, far = softer, duller, a little echo. */
let move: (() => void) | null = null, room: AudioBuffer | null = null;
function placed() { const x = (at[0] - 50) * 2, y = Math.max(0, 86 - at[1]), d = Math.hypot(x, y); return { pan: d < 8 ? 0 : x / d, far: Math.min(1, Math.max(0, (Math.hypot(x * 0.7, y) - 20) / 60)) }; }
// The place the dot is nearest to: its name shows on the map, its chip lights up.
function mark() { const sp = $$('.spot'); let bi = 0, bd = 1e9; sp.forEach((s, i) => { const d = Math.hypot(+s.dataset.x! - at[0], (+s.dataset.y! - at[1]) * 0.6); if (d < bd) { bd = d; bi = i; } }); sp.forEach((s, i) => s.classList.toggle('on', i === bi)); $$('.chip').forEach((c, i) => c.classList.toggle('on', i === bi)); $('#where').textContent = sp[bi].getAttribute('aria-label')!; }
const DV = $('#test').dataset.dv || 'hop', SEQ = [0, 3, 4, 1, 5, 2, 5, 1, 4, 3];
function put(x: number, y: number) { at = [Math.min(96, Math.max(4, x)), Math.min(92, Math.max(8, y))]; const d = $('#dot'), p = placed().pan; d.style.left = at[0] + '%'; d.style.top = at[1] + '%'; if (p < -0.35) sides.add('L'); if (p > 0.35) sides.add('R'); move?.(); mark(); }
async function dirPlay() {
  hush('dir'); if (res.dir) { if (res.dir.ok !== null) before.dir = res.dir.w; delete res.dir; } last = 'dir'; st.dir = 'play'; sel('dir'); drawAll();
  ac ||= new AudioContext(); const a = ac, me = token; await a.resume(); if (me !== token) return; if (!main) { main = a.createGain(); main.connect(lim(a)); } main.gain.value = vol();
  // Footsteps on grass (the owner chose this on 31 December 2026): two very soft steps every 1.2 seconds, no hard thump.
  const sr = a.sampleRate, b = a.createBuffer(1, Math.round(sr * 1.2), sr), c = b.getChannelData(0);
  for (const t0 of [0.02, 0.6]) { let lp = 0; const st0 = Math.round(t0 * sr); for (let i = 0; i < sr * 0.35 && st0 + i < c.length; i++) { const t = i / sr; lp += ((Math.random() * 2 - 1) - lp) * 0.08; c[st0 + i] += lp * (1 - Math.exp(-t * 60)) * Math.exp(-t * 14) * 2.2 * Math.min(1, t / 0.002); } }
  { let pk = 0; for (const x of c) pk = Math.max(pk, Math.abs(x)); for (let i = 0; i < c.length; i++) c[i] *= 0.9 / (pk || 1); }
  if (!room) { room = a.createBuffer(2, a.sampleRate * 0.5, a.sampleRate); for (const n of [0, 1]) { const v = room.getChannelData(n); for (let i = 0; i < v.length; i++) v[i] = (Math.random() * 2 - 1) * Math.exp(-i / a.sampleRate * 11) * 0.12; } }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), p = a.createStereoPanner(), w = a.createGain(), v = a.createConvolver(), out = a.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; v.buffer = room;
  s.connect(f); f.connect(g); g.connect(p); p.connect(out); g.connect(w); w.connect(v); v.connect(p); out.connect(main);
  const go = (now = false) => { const q = placed(), t = a.currentTime, k = now ? 0.001 : 0.04; p.pan.setTargetAtTime(q.pan, t, k); g.gain.setTargetAtTime(1.1 * (1 - q.far * 0.65), t, k); f.frequency.setTargetAtTime(15000 * Math.pow(0.22, q.far), t, k); w.gain.setTargetAtTime(q.far * 0.9, t, k); };
  move = go; go(true); s.start(); s.stop(a.currentTime + 30); // stops by itself after 30 seconds
  kill = () => { move = null; out.gain.setTargetAtTime(0, a.currentTime, 0.015); try { s.stop(a.currentTime + 0.1); } catch {} };
  s.onended = () => { if (me === token) { cut(); st.dir = 'ask'; drawAll(); } };
}
/* the dot can move by itself, slowly from side to side around You */
let auto = 0; function autoMove(y: boolean) { clearInterval(auto); auto = 0; const b = $('#auto'); b.setAttribute('aria-pressed', String(y)); b.textContent = y ? 'Stop moving' : 'Move it for me'; $('#t-dir').classList.toggle('am', y); if (!y) return; if (st.dir !== 'play') { if (res.dir) sides.clear(); dirPlay(); } const t0 = performance.now(); auto = window.setInterval(() => { if (st.dir !== 'play' && performance.now() - t0 > 600) { autoMove(false); return; } if (DV !== 'arc') { const sp = $$('.spot').map((s) => [+s.dataset.x!, +s.dataset.y!]), e = (performance.now() - t0) / 1800, i = Math.floor(e) % SEQ.length, f = Math.min(1, (e % 1) / 0.35), k = f * f * (3 - 2 * f), a = sp[SEQ[(i + SEQ.length - 1) % SEQ.length]], b = sp[SEQ[i]], n0 = sides.size; put(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); if (n0 !== sides.size) draw('dir'); return; } const u = ((performance.now() - t0) / 8000) % 1, p = (15 + 150 * (u < 0.5 ? u * 2 : 2 - u * 2)) * Math.PI / 180, m = $('#map'), w = m.clientWidth, h = m.clientHeight, R = Math.min(w * 0.4, h * 0.7), n = sides.size; put(50 - Math.cos(p) * R / w * 100, 86 - Math.sin(p) * R / h * 100); if (n !== sides.size) draw('dir'); }, 40); }
/* music: four parts, each its own short tune made in code, or all together */
let pp = -1, song: AudioBuffer[] = []; const heardP = new Set<number>(), PARTS = ['Drums', 'Bass', 'Piano', 'Cymbals', 'All parts'];
 const partsW = (): string => { const l = [...heardP].filter((i) => i < 4).sort((x, y) => x - y); if (heardP.has(4) || l.length === 4 || !l.length) return 'All parts'; const n = l.map((i, j) => (j ? PARTS[i].toLowerCase() : PARTS[i])); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0]; };
function compose(a: AudioContext) {
  const sr = a.sampleRate, bt = 0.6, len = Math.round(sr * bt * 16), T = 2 * Math.PI, bufs = [0, 1, 2, 3].map(() => a.createBuffer(1, len, sr)), d = bufs.map((b) => b.getChannelData(0));
  const add = (c: number, at: number, dur: number, f: (t: number) => number) => { const s = Math.round(at * bt * sr), n = Math.round(dur * sr); for (let i = 0; i < n; i++) d[c][(s + i) % len] += f(i / sr) * Math.min(1, i / (sr * 0.003)) * Math.min(1, (n - i) / (sr * 0.02)); };
  const kick = (t: number) => Math.sin(T * (50 * t + 7 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 9) * 0.6, snare = (t: number) => ((Math.random() * 2 - 1) * 0.7 + Math.sin(T * 185 * t) * 0.4) * Math.exp(-t * 18) * 0.34, tom = (f: number) => (t: number) => Math.sin(T * f * t * (1 + 0.3 * Math.exp(-t * 20))) * Math.exp(-t * 7) * 0.4;
  for (let b = 0; b < 16; b++) { if (b % 4 === 0 || b % 4 === 2 || b === 7) add(0, b, 0.4, kick); if (b % 2 === 1 && b !== 15) add(0, b, 0.25, snare); } [[15, 196], [15.25, 165], [15.5, 130], [15.75, 110]].forEach(([at, f]) => add(0, at, 0.3, tom(f)));
  let q = 0; const hat = (g: number, k: number) => (t: number) => { const x = Math.random() * 2 - 1, y = x - q; q = x; return y * Math.exp(-t * k) * g; };
  for (let b = 0; b < 16; b++) { add(3, b, 0.08, hat(0.22, 60)); add(3, b + 0.5, b % 4 === 3 ? 0.5 : 0.08, b % 4 === 3 ? hat(0.16, 7) : hat(0.13, 60)); } add(3, 0, 2.2, hat(0.3, 1.8)); add(3, 8, 2.2, hat(0.26, 1.8));
  const pl = (f: number, g: number, k: number) => (t: number) => (Math.sin(T * f * t) + 0.3 * Math.sin(2 * T * f * t)) * Math.exp(-t * k) * g;
  [55, 55, 65.4, 73.4, 43.65, 43.65, 49, 55, 65.4, 65.4, 82.4, 73.4, 49, 49, 61.7, 73.4].forEach((f, i) => { add(1, i, 0.5, pl(f, 0.42, 2.4)); if (i % 2) add(1, i + 0.5, 0.25, pl(f * 2, 0.22, 5)); });
  const mel = [659.3, 587.3, 523.3, 587.3, 659.3, 659.3, 659.3, 0, 587.3, 587.3, 587.3, 0, 659.3, 784, 784, 0];
  const pn = (f: number) => (t: number) => [1, 0.5, 0.22, 0.1].reduce((s, g, k) => s + g * Math.sin(T * f * (k + 1) * t) * Math.exp(-t * (2.5 + k)), 0) * 0.15;
  mel.forEach((f, i) => { if (f) add(2, i, 0.95, pn(f)); }); [[0, [261.6, 329.6, 392]], [4, [220, 261.6, 329.6]], [8, [196, 246.9, 293.7]], [12, [261.6, 329.6, 392]]].forEach(([at, ch]) => (ch as number[]).forEach((f) => add(2, at as number, 2.2, pn(f / 2))));
  const all = a.createBuffer(1, len, sr), m = all.getChannelData(0); for (let i = 0; i < len; i++) m[i] = (d[0][i] + d[1][i] + d[2][i] + d[3][i]) * 0.8;
  return [...bufs, all];
}
async function musPlay(i: number) {
  hush('mus'); if (res.mus) delete res.mus; last = 'mus'; ac ||= new AudioContext(); const a = ac, me = token; await a.resume(); if (me !== token) return; if (!main) { main = a.createGain(); main.connect(lim(a)); } main.gain.value = vol(); if (!song.length) song = compose(a);
  const s = a.createBufferSource(), g = a.createGain(), pn = a.createStereoPanner(); s.buffer = song[i]; s.loop = true; s.connect(g); g.connect(pn); pn.connect(main); g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(1, a.currentTime + 0.02); s.start(); s.stop(a.currentTime + 30);
  pp = i; heardP.add(i); st.mus = 'play'; drawAll();
  kill = () => { pp = -1; g.gain.setTargetAtTime(0, a.currentTime, 0.02); try { s.stop(a.currentTime + 0.12); } catch {} };
  s.onended = () => { if (me === token) { cut(); st.mus = 'ask'; drawAll(); } };
}
function part(i: number) { if (pp === i) { cut(); st.mus = 'ask'; drawAll(); } else musPlay(i); }
/* quiet sounds: one bell in both ears, 6 dB softer each time. "I can't hear it" ends it. */
let lvl = 0, best = 0;
async function chime() { const a = (ac ||= new AudioContext()), me = token; const b = a.createBuffer(1, Math.round(a.sampleRate * 0.9), a.sampleRate), c = b.getChannelData(0), g = 0.5 * 10 ** (-(lvl * 6) / 20); for (let i = 0; i < c.length; i++) { const t = i / a.sampleRate; c[i] = g * Math.min(1, t / 0.01) * Math.exp(-t * 4) * (Math.sin(2 * Math.PI * 880 * t) + 0.4 * Math.sin(2 * Math.PI * 1320 * t)); } if (me === token) play({ buf: b }); }
function round() { st.quiet = 'play'; drawAll(); const me = token; setTimeout(() => { if (me === token) chime(); }, 350); }
function hearQ(y: boolean) { cut(); if (y) lvl++; if (!y || lvl === 10) { best = Math.max(best, lvl); finish('quiet', { ok: null, w: 'Heard ' + lvl + ' of 10' }); } else round(); }
const musEnd = (x: string): R => (x === 'It crackles' ? { ok: false, w: 'Crackles', fix: 'fr-crackle' } : { ok: false, w: x + ' unclear', fix: x === 'Bass' || x === 'Drums' ? 'fr-bass' : x === 'Cymbals' ? 'fr-high' : 'fr-crackle' });
const dirEnd: Record<string, R> = { yes: { ok: true, w: 'Clear' }, 'Always in the middle': { ok: false, w: 'Mono', fix: 'fr-mono' }, 'Wrong side': { ok: false, w: 'Swapped', fix: 'fr-swap' }, 'Not clear': { ok: false, w: 'Not clear', fix: 'fr-dir' } };
const sel = (k: string) => $$(".qc").forEach((c) => c.classList.toggle("sel", c.id === "t-" + k));
function start(k: string) { sel(k); hush(k); if (res[k]?.ok === false || (k === 'dir' && res.dir?.ok)) before[k] = res[k].w; delete res[k]; last = k; if (k === 'lr') { did.clear(); st.lr = 'idle'; drawAll(); } else if (k === 'bal') { st.bal = 'play'; drawAll(); play({ f: 1000 }); } else if (k === 'range') { drawAll(); sweep('low'); } else if (k === 'mus') musPlay(4); else if (k === 'quiet') { lvl = 0; round(); } else { sides.clear(); put(14, 24); dirPlay(); } }
function reset(k: string) { if ((st[k] !== 'idle' && st[k] !== 'done') || (k === 'lr' && on)) cut(); delete res[k]; delete before[k]; st[k] = 'idle'; if (k === 'lr') did.clear(); if (k === 'dir') { sides.clear(); at = [14, 24]; } if (k === 'range') hz = lo = hi = 0; if (k === 'mus') heardP.clear(); if (k === 'quiet') lvl = 0; }
/* screen */
const next = () => KEYS.find((k) => !res[k]);
const goKey = () => (st[last] !== 'done' ? last : last === 'lr' && res.lr?.ok === false ? 'lr' : next() || '');
function drawHz() { $('#t-range .rw b').textContent = res.range ? `${lo} – ${hzt(hi)}` : hz ? hzt(hz < 1000 ? Math.round(hz) : Math.round(hz / 100) * 100) : 'Lowest – highest'; const s = $('#t-range .rw s'), x = (f: number) => (Math.log10(f / 20) / 3) * 100; if (res.range) { s.style.left = x(lo) + '%'; s.style.width = x(hi) - x(lo) + '%'; } else { s.style.left = hz ? `calc(${x(hz)}% - 6px)` : '0'; s.style.width = hz ? '12px' : '0'; } }
// After the sounds have played, each ear in the picture plays its own side again.
const canTap = () => false; // the owner removed "tap an ear to hear it again" (2 January 2027)
const again = press;
const ico = (d: string) => `<kbd><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></kbd>`;
const three = (go: string) => { const nx = ['L', 'R', 'B'].find((x) => !did.has(x)); return '<div class="thr">' + [['L', ico('M19 12H5m6-6-6 6 6 6') + 'Left'], ['B', 'Both<kbd class="sp">Space</kbd>'], ['R', 'Right' + ico('M5 12h14m-6-6 6 6-6 6')]].map(([x, h]) => `<button type="button" data-ch="${x}" class="${on === x ? 'now' : !on && go && x === nx ? 'go' : ''}">${h}</button>`).join('') + '</div>'; };
const NAMES: Record<string, string> = { range: 'Low and high', dir: 'Direction', mus: 'Music', quiet: 'Quiet sounds' };
const nextBtn = (go: boolean) => { const n = ['range', 'dir', 'mus', 'quiet'].find((x) => !res[x]); return n ? `<button type="button" data-open="${n}" class="${go ? 'go' : ''}">Next test: ${NAMES[n]}</button>` : ''; };
const end = (k: string, go: string) => (res[k].fix ? btn('fix', 'See the fix', k === 'lr' ? go : '') : '') ;
function draw(k: string) {
  const c = $('#t-' + k), s = st[k], r = res[k], go = goKey() === k ? 'go' : '';
  if (k === 'lr') { c.dataset.on = on; c.dataset.s = r ? 'done' : s; const tap = canTap(); $('.xp svg', c).setAttribute('aria-hidden', String(!tap)); c.classList.toggle('tap', !on && (!!r || s === 'ask' || s === 'wrong')); $$('.cu', c).forEach((g, i) => { if (tap) { g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.dataset.side = 'LR'[i]; g.setAttribute('aria-label', `Play the ${i ? 'right' : 'left'} ear again`); } else ['role', 'tabindex', 'data-side', 'aria-label'].forEach((x) => g.removeAttribute(x)); }); $('.xs', c).textContent = on ? 'Playing: ' + { L: 'Left', R: 'Right', B: 'Both' }[on] : r ? (r.ok ? (before.lr ? 'Works now' : 'Both ears work') : r.w) : s === 'ask' ? 'Was every side correct?' : s === 'wrong' ? 'What did you hear?' : did.size ? 'Now press ' + { L: 'Left', R: 'Right', B: 'Both' }[['L', 'R', 'B'].find((x) => !did.has(x))!] : 'Press Left to start';
    $('.xa', c).innerHTML = r ? end(k, go) + nextBtn(!!r.ok) : s === 'ask' ? btn('ok', 'Yes', 'go') + btn('no', 'No') : s === 'wrong' ? ['Left silent', 'Right silent', 'Swapped', 'One quieter', 'Same on both', 'No sound'].map((x) => btn('w', x)).join('') : three(go) + `<small>${on ? { L: 'You should hear it in your left ear only.', R: 'You should hear it in your right ear only.', B: 'You should hear it in both ears.' }[on] : did.size ? 'Which ear did you hear it in?' : 'Put your headphones on first.'}</small>`;
    const e = $('.xh em', c); e.textContent = r ? r.w : 'Not tested'; e.className = r ? (r.ok ? 'ok' : 'bad') : ''; return; }
  const q = $('.qs', c), a = $('.qa', c); let t = '', h = '';
  if (k === 'bal') { c.dataset.b = r ? (r.ok ? 'same' : r.w[0]) : s === 'play' ? 'same' : ''; t = r ? (r.ok ? 'Both ears are equally loud.' : r.w + '.') : s === 'play' ? 'Which ear is louder?' : 'One sound plays in both ears.'; h = s === 'play' ? btn('bal', 'Left') + btn('bal', 'Both same') + btn('bal', 'Right') : ''; }
  if (k === 'range') { drawHz(); t = r ? (lo <= 60 && hi >= 12000 ? 'You hear deep and high sounds.' : 'Your lowest and highest sounds.') : s === 'low' ? 'The sound gets deeper. Still hear it?' : s === 'high' ? 'The sound gets higher. Still hear it?' : s === 'mid' ? `Lowest: ${hzt(lo)}. Now the high part.` : 'Press when the sound disappears.'; h = s === 'low' || s === 'high' ? btn('gone', 'It’s gone', 'go') : s === 'mid' ? btn('high', 'Play the high part', 'go') : ''; }
  if (k === 'dir') { c.dataset.s = s; const both = sides.size > 1; $('#dot').hidden = s === 'idle' || (!!r && r.ok === null); t = r ? (r.w === 'Skipped' ? 'Skipped. You can still try it.' : before.dir ? `${r.w} now. Before: ${before.dir}.` : { Clear: 'Clear. You can hear where sounds are.', Mono: 'The sound stays in the middle.', Swapped: 'Left and right are swapped.' }[r.w] || 'Direction is not clear.') : s === 'idle' ? 'Hear where each sound is.' : s === 'wrong' ? 'What did you hear?' : auto && !both ? 'Listen as the sound moves' : both ? 'Does the sound follow the dot?' : sides.has('L') ? 'Now tap the right side' : sides.has('R') ? 'Now tap the left side' : 'Now tap the left or right side'; const pp = btn(s === 'play' ? 'pause' : 'again', s === 'play' ? 'Stop' : 'Play'); h = s === 'idle' ? btn('start', 'Start', go) + btn('skip', 'I don’t play games') : s === 'wrong' ? ['Always in the middle', 'Wrong side', 'Not clear'].map((x) => btn('dw', x)).join('') : both ? btn('dy', 'Yes') + btn('dn', 'No') + pp : pp; }
  if (k === 'mus') { const sa = s === 'idle' && heardP.size ? 'ask' : s; c.dataset.s = sa; $$('[data-part]', c).forEach((b, i) => { b.setAttribute('aria-pressed', String(pp === i)); b.classList.toggle('hd', heardP.has(i)); }); t = r ? (r.ok ? r.w + (/^(Bass|Piano)$/.test(r.w) ? ' sounds' : ' sound') + ' clean.' : r.w + '.') : pp >= 0 ? 'Playing: ' + PARTS[pp] : sa === 'wrong' ? 'Which part sounded wrong?' : sa === 'ask' ? 'Did every part sound clean?' : 'Tap a part to hear it. Tap again to stop.'; h = sa === 'wrong' ? ['Drums', 'Bass', 'Piano', 'Cymbals', 'It crackles'].map((x) => btn('mw', x)).join('') : sa === 'ask' || pp >= 0 ? btn('my', 'Clean', 'go') + btn('mn', 'Problem') : '<span></span>'; }
  if (k === 'quiet') { $$('.lad i', c).forEach((b, i) => (b.className = i < lvl ? 'y' : i === lvl && s === 'play' ? 'now' : '')); t = r ? (lvl === 10 ? 'You heard all 10. Very good!' : `You heard ${lvl} of 10.${best > lvl ? ' Your best: ' + best + '.' : ''}`) : s === 'play' ? `Sound ${lvl + 1} of 10. Did you hear it?` : 'Each sound is softer than the last.'; h = s === 'play' ? btn('qy', 'I heard it', 'go') + btn('qn', 'I can’t hear it') : ''; }
  q.textContent = t; q.className = 'qs' + (r ? (r.ok === false ? ' bad' : ' ok') : ''); a.innerHTML = r ? end(k, go) + (r.w === 'Skipped' ? btn('start', 'Start') : '') : h || btn('start', 'Start', go);
}
// Final answer from the visitor's own four results, most serious first.
function verdict(): [string, string, string, string, string] {
  const l = res.lr, d = res.dir;
  if (l.w === 'No sound') return ['bad', 'Check a setting', 'No sound at all. Check the volume and the output first.', 'fr-nosound', 'See the fix'];
  if (/silent/.test(l.w)) return ['bad', 'May be faulty', `${l.w}. Try the headphones on a second device first.`, 'fr-silent', 'See the fix'];
  if (l.w === 'Swapped' || d.w === 'Swapped') return ['bad', 'Check a setting', 'Left and right are swapped. Check the L and R marks first.', 'fr-swap', 'See the fix'];
  if (d.w === 'Mono' || l.w === 'Same on both') return ['bad', 'Check a setting', 'Both ears play the same sound. This is usually a setting.', 'fr-mono', 'See the fix'];
  if (l.w === 'One quieter') return ['bad', 'Check a setting', 'One ear sounded quieter. Check the fit and the balance setting first.', 'fr-uneven', 'See the fix'];
  if (d.ok === false) return ['bad', 'Check a setting', 'Direction was not clear. If 7.1 is on, turn it off and try again.', 'fr-dir', 'See the fix'];
  if (lo > 80) return ['ok', 'Good, but light on bass', `Both ears work. Your bass stopped at ${hzt(lo)}: a better fit often helps.`, 'fr-bass', 'See the fix'];
  if (d.ok === null) return ['ok', 'Good to use', 'Both ears work and sound clear.', '', ''];
  return ['ok', 'Ready to play', 'Both ears work and direction is clear.', '', ''];
}
function drawAll() {
  ALL.forEach(draw); const n = KEYS.filter((k) => res[k]).length; $('[data-cnt]').textContent = n + ' of 3 done';
  for (const k of ALL) { const e = $(`[data-r=${k}] em`), r = res[k]; { const s = $(`[data-r=${k}] small`); s.textContent = r && before[k] ? 'Before: ' + before[k] : s.dataset.q || ''; } e.textContent = r ? r.w : k === next() ? 'Next' : 'Not tested'; e.className = r ? (r.ok === false ? 'bad' : 'ok') : k === next() ? 'nx' : ''; }
  const v = $('.nv'); if (n < 3) { v.className = 'nv'; v.innerHTML = '<b>Final result</b><p>Finish the three tests to see if your headphones are ready.</p>'; } else { const [c, t, p, to, l] = verdict(); v.className = 'nv ' + c; v.innerHTML = `<b>${t}</b><p>${p}</p><div>${to ? `<button type="button" class="go" data-to="${to}">${l}</button>` : ''}<button type="button" data-copy>Copy result</button></div>`; }
  const marks: Record<string, [string, boolean | null] | undefined | false> = { dir: res.dir && res.dir.ok !== null && !/Mono|Swapped/.test(res.dir.w) && [res.dir.w, res.dir.ok], nosound: res.lr?.w === 'No sound' && ['No sound', false], mono: res.dir?.w === 'Mono' || res.lr?.w === 'Same on both' ? ['Mono', false] : res.dir && res.dir.ok !== null && ['Not mono', true], call: ck ? [ck === 'same' ? 'Call mode' : 'Full sound', ck !== 'same'] : undefined, silent: res.lr && (res.lr.ok || /silent/.test(res.lr.w)) ? [res.lr.ok ? 'Both ears work' : res.lr.w, res.lr.ok] : undefined, swap: res.lr?.w === 'Swapped' || res.dir?.w === 'Swapped' ? ['Swapped', false] : res.lr?.ok ? ['Not swapped', true] : undefined, uneven: res.lr?.w === 'One quieter' ? ['One quieter', false] : res.lr?.ok ? ['Even', true] : undefined, bass: res.range && [`Lowest: ${hzt(lo)}`, lo > 80 ? false : null], high: res.range && [`Highest: ${hzt(hi)}`, null] };
  $$('[data-chip]').forEach((c) => { const m = marks[c.dataset.chip!], d = c.closest('details')!; c.textContent = m ? m[0] : c.dataset.def!; c.className = 'yc ' + (m ? (m[1] === null ? 'mid' : m[1] ? 'ok' : 'bad') : ''); if (m && m[1] === false) { if (!d.dataset.auto) { d.open = true; d.dataset.auto = '1'; group(+d.closest('.gpan')!.id.slice(3)); } } else if (d.dataset.auto) { d.open = false; delete d.dataset.auto; } });
  $$('[data-grp]').forEach((b) => b.classList.toggle('hit', !!$('#gp-' + b.dataset.grp).querySelector('.yc.bad')));
  if (!$('.yc.bad') && !$('.gpan details[open]') && !keep) group(-1);
}
/* fixes: three groups first, then the rows inside */
let keep = false;
function group(i: number) { $$('[data-grp]').forEach((b) => { const y = +b.dataset.grp! === i; b.setAttribute('aria-expanded', String(y)); $('#gp-' + b.dataset.grp).hidden = !y; }); }
function goTo(id: string) { if (id[0] === '/') { location.href = id; return; } const e = document.getElementById(id); if (!e) return; if (e instanceof HTMLDetailsElement) { group(+e.closest('.gpan')!.id.slice(3)); e.open = true; } e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: (e as HTMLElement).offsetHeight > innerHeight * 0.8 ? 'start' : 'center' }); }
$('#test').addEventListener('click', async (e) => {
  const t = (e.target as HTMLElement).closest('button'); if (!t) return; const k = t.closest('[id^=t-]')?.id.slice(2) || '', a = t.dataset.a;
  if (t.classList.contains('chip')) { if (auto) autoMove(false); $$('.spot')[+t.dataset.si!].click(); return; } if (t.id === 'auto') { autoMove(t.getAttribute('aria-pressed') !== 'true'); return; } if (t.dataset.part) { part(+t.dataset.part); return; }
  if (t.dataset.open) { open(t.dataset.open); return; }
  if (t.dataset.ch) { on === t.dataset.ch ? (cut(), drawAll()) : press(t.dataset.ch); return; }
  if (t.dataset.reset) { reset(t.dataset.reset); last = next() || 'lr'; drawAll(); }
  else if ('all' in t.dataset) { cut(); ALL.forEach(reset); best = 0; ck = ''; heard.clear(); drawCk(); last = 'lr'; drawAll(); }
  else if (t.dataset.to) goTo(t.dataset.to);
  else if ('copy' in t.dataset) { const x = 'Headphone test: ' + $('.nv b').textContent + '\n' + $$('.nr').map((r) => $('span', r).firstChild!.textContent + ': ' + $('em', r).textContent).join('\n'); try { await navigator.clipboard.writeText(x); t.textContent = 'Copied'; } catch { t.textContent = 'Could not copy'; } setTimeout(() => (t.textContent = 'Copy result'), 1800); }
  else if (t.classList.contains('spot')) return; // the map handles its own taps
  else if (a === 'my') finish('mus', { ok: true, w: partsW() }); else if (a === 'mn') { cut(); st.mus = 'wrong'; drawAll(); } else if (a === 'mw') finish('mus', musEnd(t.textContent!)); else if (a === 'mstop') { cut(); st.mus = 'ask'; drawAll(); } else if (a === 'qy' || a === 'qn') hearQ(a === 'qy'); else if (a === 'qa') chime(); else if (a === 'start') start(k); else if (a === 'again') dirPlay(); else if (a === 'pause') { if (auto) autoMove(false); cut(); st.dir = 'ask'; drawAll(); } else if (a === 'dy') finish('dir', dirEnd.yes); else if (a === 'dn') { cut(); st.dir = 'wrong'; drawAll(); } else if (a === 'dw') finish('dir', dirEnd[t.textContent!]); else if (a === 'fix') goTo(res[k].fix!);
  else if (a === 'ok') finish('lr', { ok: true, w: 'Works' }); else if (a === 'no') { st.lr = 'wrong'; draw('lr'); } else if (a === 'w') finish('lr', { ok: false, w: t.textContent!, fix: ({ Swapped: 'fr-swap', 'Same on both': 'fr-mono', 'One quieter': 'fr-uneven', 'No sound': 'fr-nosound' } as Record<string, string>)[t.textContent!] || 'fr-silent' });
  else if (a === 'bal') { const ok = t.textContent === 'Both same'; finish('bal', { ok, w: ok ? 'Even' : t.textContent + ' ear is louder', fix: ok ? undefined : 'fr-uneven' }); }
  else if (a === 'skip') { hush('dir'); finish('dir', { ok: null, w: 'Skipped' }); }
  else if (a === 'gone') gone(); else if (a === 'high') sweep('high');
});
// Tap or drag anywhere on the map. The six places are buttons too, for the keyboard.
{ const m = $('#map'); let drag = false; const to = (x: number, y: number) => { if (res.dir || st.dir === 'wrong') sides.clear(); const had = sides.size; put(x, y); if (st.dir !== 'play') dirPlay(); else if (had !== sides.size) draw('dir'); }, pos = (e: PointerEvent) => { const r = m.getBoundingClientRect(); to((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); };
  m.addEventListener('pointerdown', (e) => { if ((e.target as Element).closest('#auto')) return; if (auto) autoMove(false); drag = e.pointerType === 'mouse'; const s = (e.target as Element).closest<HTMLElement>('.spot'); if (s) to(+s.dataset.x!, +s.dataset.y!); else pos(e); });
  m.addEventListener('pointermove', (e) => { if (drag && e.buttons) pos(e); }); addEventListener('pointerup', () => { drag = false; });
  m.addEventListener('click', (e) => { const s = (e.target as Element).closest<HTMLElement>('.spot'); if (s && !e.detail) to(+s.dataset.x!, +s.dataset.y!); }); }
$('#xvol').addEventListener('input', () => { $('#xvo').textContent = ($('#xvol') as HTMLInputElement).value + '%'; if (main && ac) main.gain.setTargetAtTime(vol(), ac.currentTime, 0.02); });
$('#test').addEventListener('click', (e) => { const g = (e.target as Element).closest<HTMLElement>('[data-side]'); if (g) again(g.dataset.side!); });
$('#test').addEventListener('keydown', (e) => { const g = (e.target as Element).closest<HTMLElement>('[data-side]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); again(g.dataset.side!); } });
/* call mode: the same tune with and without the part that Bluetooth calls cut off */
let ck = ''; const heard = new Set<string>(), made: Record<string, AudioBuffer> = {};
async function clip(kind: string) {
  if (made[kind]) return made[kind]; const o = new OfflineAudioContext(1, 44100 * 3, 44100); let out: AudioNode = o.destination;
  const chain = (type: BiquadFilterType, f: number, to: AudioNode) => { for (let i = 0; i < 4; i++) { const b = o.createBiquadFilter(); b.type = type; b.frequency.value = f; b.connect(to); to = b; } return to; };
  if (kind === 'call') out = chain('lowpass', 6500, out);
  [392, 494, 587, 494, 523, 659, 587, 494, 440, 523, 494, 392].forEach((f, i) => { const x = o.createOscillator(), g = o.createGain(), t = i * 0.25; x.type = 'triangle'; x.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.28, t + 0.01); g.gain.exponentialRampToValueAtTime(0.004, t + 0.24); x.connect(g); g.connect(out); x.start(t); x.stop(t + 0.25); });
  const n = o.createBuffer(1, 44100 * 3, 44100), v = n.getChannelData(0); for (let i = 0; i < v.length; i++) { const t = (i / 44100) % 0.125; v[i] = (Math.random() * 2 - 1) * Math.min(1, t / 0.004) * Math.exp(-t * 34); } const s = o.createBufferSource(); s.buffer = n; const g = o.createGain(); g.gain.value = 0.9; g.connect(out); s.connect(chain('highpass', 9000, g)); s.start();
  return (made[kind] = await o.startRendering());
}
function drawCk(p = '') { $$('[data-ck]').forEach((b) => b.classList.toggle('now', b.dataset.ck === p)); $('#ckr').innerHTML = ck === 'diff' ? '<p><b>Not in call mode.</b> Your headphones play the full sound.</p>' : ck === 'same' ? '<p><b>May be in call mode.</b> <a href="#fr-call">See the fix</a></p>' : heard.size > 1 && !p ? '<p>Was the shaker only in Full sound?</p><div><button type="button" data-ca="diff">Yes, only there</button><button type="button" data-ca="same">No, both the same</button></div>' : p ? '<p>Listen for the soft shaker…</p>' : heard.size ? '<p>Now play the other one.</p>' : '<p>Play both, then answer one question.</p>'; }
document.addEventListener('click', async (e) => {
  const x = e.target as Element, a = x.closest<HTMLAnchorElement>('a[href^="#"]'), b = x.closest<HTMLElement>('button'), d = b?.dataset || {};
  if (a && document.getElementById(a.hash.slice(1)) && !a.classList.contains('skip')) { e.preventDefault(); goTo(a.hash.slice(1)); return; }
  if (d.grp) { const y = b!.getAttribute('aria-expanded') === 'true'; $$('.gpan details').forEach((r) => ((r as HTMLDetailsElement).open = false)); group(y ? -1 : +d.grp); keep = !y; }
  else if (d.ck) { hush(''); if (ck) { ck = ''; heard.clear(); drawAll(); } drawCk(d.ck); const me = token, buf = await clip(d.ck); if (me !== token) return; if (await play({ buf })) { heard.add(d.ck); drawCk(); } else if (!on) $$('[data-ck]').forEach((q) => q.classList.remove('now')); }
  else if (d.ca) { ck = d.ca; drawCk(); drawAll(); }
  else if (d.dv) dev(+d.dv);
});
// Leaving the tab stops the sound. Low and high keeps its low result, and Direction offers Play again.
document.addEventListener('visibilitychange', () => { if (!document.hidden || !(kill || KEYS.some((k) => st[k] === 'play'))) return; cut(); for (const k of KEYS) { if (st[k] === 'play') st[k] = k === 'dir' ? 'ask' : 'idle'; else if (st[k] === 'low') { st[k] = 'idle'; hz = 0; } else if (st[k] === 'high') st[k] = 'mid'; } drawCk(); drawAll(); });
/* setting pictures inside a fix */
const sTap = (n: string, r: string) => `<div class="tap"><span>${n}</span>${r}</div>`, sLine = (w: number) => `<u style="--w:${w}%"></u>`;
const sShot = (title: string, body: string, say: string) => `<div class="sf"><div class="sw" aria-hidden="true"><header>${title}</header>${body}</div><p>${say}</p></div>`;
function shots(k: string, i: number) { const s = settings[k][i];
  return sShot(s[0], sLine(60) + sTap(s[1], '<b>›</b>') + sLine(42), `Open <b>${s[0]}</b>, then <b>${s[1]}</b>`) + sShot(s[2], sLine(38) + sLine(55) + sTap(s[3], '<b>›</b>'), `Choose <b>${s[3]}</b>`) + sShot(s[4], sTap(s[5], '<i class="tg"></i>') + sLine(50) + sLine(35), `Switch <b>${s[5]}</b> off`); }
const dev = (i: number) => { $$('[data-dv]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.dv! === i))); $$('[data-set]').forEach((e) => (e.innerHTML = shots(e.dataset.set!, i))); };
const ua = navigator.userAgent; dev(/Android/.test(ua) ? 3 : /iPhone|iPad/.test(ua) ? 2 : /Mac/.test(ua) ? 1 : 0);
// A test on the right side takes the visitor to its card below the main test. It never plays by itself.
function open(k: string) { if (st[k] === 'idle' || st[k] === 'done') { hush(k); if (!res[k]) last = k; drawAll(); } sel(k); goTo('t-' + k); $('.qa button', $('#t-' + k))?.focus({ preventScroll: true }); }
// ←, → and Space play a side while the card is on screen, also after the mouse used the volume bar or a button.
let tabbed = false; addEventListener('pointerdown', () => { tabbed = false; }, true);
addEventListener('keydown', (e) => { 
  if (e.key === 'Tab') tabbed = true; const k = ({ ArrowLeft: 'L', ArrowRight: 'R', ' ': 'B', Space: 'B' } as Record<string, string>)[e.key] || ({ ArrowLeft: 'L', ArrowRight: 'R', Space: 'B' } as Record<string, string>)[e.code];
  const c = (e.target as Element).closest?.<HTMLElement>('input,select,textarea,button,a,summary,[data-side]'), b = $('#t-lr').getBoundingClientRect();
  if (!k || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !b.height || b.bottom < 80 || (kill && !on)) return;
  const field = c?.matches('input,select,textarea'); if (c && (field || k === 'B') && (tabbed || !c.closest('#t-lr'))) return;
  e.preventDefault(); if (e.repeat) return; if (k === 'B' || field) (e.target as HTMLElement).blur?.(); press(k);
});
// The three fix groups get the height of the tallest, so switching groups never moves the page below.
function evenGroups() { const ps = [...$$('.gpan')] as HTMLElement[]; if (!ps.length) return; const was = ps.map((p) => p.hidden); ps.forEach((p) => { p.style.minHeight = ''; p.hidden = false; }); const h = Math.max(...ps.map((p) => p.offsetHeight)); ps.forEach((p, i) => { p.hidden = was[i]; p.style.minHeight = h + 'px'; }); }
evenGroups(); let evT = 0; addEventListener('resize', () => { clearTimeout(evT); evT = setTimeout(evenGroups, 150) as unknown as number; });
ALL.forEach((k) => (st[k] = 'idle')); drawAll(); if (/^#fr-\w+$/.test(location.hash)) goTo(location.hash.slice(1));
