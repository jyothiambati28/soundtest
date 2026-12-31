// Speaker page: runs the three tests, fills the result panel and marks the matching fix.
import leftUrl from '../sounds/left.wav?url';
import rightUrl from '../sounds/right.wav?url';
import bothUrl from '../sounds/both.wav?url';
import { resultHTML, KEYS, NAME } from './speaker-cards';
import { kinds } from '../data/speaker';
// iPhone: play even when the silent switch is on.
const ses = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (ses) ses.type = 'playback';
type R = { ok: boolean; word: string; note: string; fix?: string };
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!, all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const root = $('.x'), TAU = Math.PI * 2;
const HINT: Record<string, string> = { lr: 'Plays left, right, then both. About 6 seconds.', tone: 'One sound, low to high. 15 seconds.', wire: 'For 2 separate speakers. Sit in the middle.' };
const num = (n: number) => n.toLocaleString('en-US') + ' Hz', near = (n: number) => (n < 1000 ? Math.round(n / 5) * 5 : Math.round(n / 50) * 50);
const st: Record<string, string> = { lr: 'idle', tone: 'idle', wire: 'idle' };
let last = 'lr', pk = '', on = '', auto = true, sound = 'music', hz = 40, lowAt = 0, note = 100, token = 0;
const res: Record<string, R> = {}, before: Record<string, string> = {};
let kind = -1, smp = '';
// Frequency test: three single tones next to the sweep. FV picks the design (mock).
let tn = '', fm = 'sweep'; const heardT = new Set<string>(), FV = document.querySelector<HTMLElement>('#test')!.dataset.fv || 'a';
const TONES: [string, string, string, number, string][] = [['b', 'Bass', '60 Hz', 60, 'M1 7q3-6 6 0t6 0 6 0'], ['m', 'Middle', '1,000 Hz', 1000, 'M1 7q1.5-6 3 0t3 0 3 0 3 0 3 0 3 0'], ['t', 'Treble', '8,000 Hz', 8000, 'M1 7l1-5 1 10 1-10 1 10 1-10 1 10 1-10 1 10 1-10 1 10 1-10 1 10 1-10 1 10 1-10 1 10']];
const normal = () => kind >= 0 && !!lowAt && lowAt <= Math.max(56, kinds[kind][1] * 1.6);
/* sound */
let ac: AudioContext | null = null, kill: (() => void) | null = null, main: GainNode | null = null; // main: the volume slider, live
const vol = () => (+$<HTMLInputElement>('#xvol').value / 100) ** 1.5;
function cutSound() { token++; on = ''; tn = ''; kill?.(); kill = null; }
// Stops the sound and puts an unfinished test back to its start.
function hush() { cutSound(); pk = ''; KEYS.forEach((k) => { if (['play', 'step', 'ask', 'wrong'].includes(st[k])) { st[k] = 'idle'; draw(k); } }); }
async function out(o: { mus?: string; f?: number; to?: number; dur?: number; pan?: number; noise?: boolean; flip?: boolean; url?: string; beeps?: boolean; lp?: number; clip?: string }) {
  cutSound(); const me = token; ac ||= new AudioContext(); await ac.resume(); const a = ac; if (!main) { main = a.createGain(); main.connect(a.destination); } main.gain.value = vol(); let dur = o.dur || 1, src: OscillatorNode | AudioBufferSourceNode;
  const g = a.createGain();
  if (o.url) { try { const b = await a.decodeAudioData(await (await fetch(o.url)).arrayBuffer()); if (me !== token) return false; const n = a.createBufferSource(); n.buffer = b; dur = b.duration; src = n; } catch { return out({ ...o, url: undefined, beeps: true }); } }
  else if (o.mus) { const b = phrase(a, o.mus === 'sub'); dur = b.duration; const n = a.createBufferSource(); n.buffer = b; src = n; }
  else if (o.clip) { const b = clip(a, o.clip); dur = b.duration; const n = a.createBufferSource(); n.buffer = b; src = n; }
  else if (o.beeps || o.noise) { dur = o.beeps ? 1.1 : dur; const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) { const t = i / a.sampleRate, p = t % 0.4; d[i] = o.noise ? Math.random() * 2 - 1 : p < 0.27 ? 0.5 * Math.min(1, p / 0.015, (0.27 - p) / 0.03) * Math.sin(TAU * 880 * t) : 0; } const n = a.createBufferSource(); n.buffer = b; src = n; }
  else { const n = a.createOscillator(); n.frequency.value = o.f!; if (o.to) { n.frequency.setValueAtTime(o.f!, a.currentTime); n.frequency.exponentialRampToValueAtTime(o.to, a.currentTime + dur); } src = n; }
  if (o.noise) { const l = a.createBiquadFilter(); l.frequency.value = o.lp || 350; src.connect(l); l.connect(g); } else src.connect(g);
  const t = a.currentTime, v = o.url || o.beeps || o.clip || o.mus ? 1 : o.noise ? 2.2 : o.f! > 4000 ? 0.3 : 0.6;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.04); if (o.to) g.gain.linearRampToValueAtTime(v * 0.35, t + dur - 0.06); else g.gain.setValueAtTime(v, t + dur - 0.06); g.gain.linearRampToValueAtTime(0, t + dur);
  if (o.noise) { const m = a.createChannelMerger(2), i = a.createGain(); i.gain.value = o.flip ? -1 : 1; g.connect(m, 0, 0); g.connect(i); i.connect(m, 0, 1); m.connect(main); } else { const p = a.createStereoPanner(); p.pan.value = o.pan || 0; g.connect(p); p.connect(main); }
  src.start(t); src.stop(t + dur);
  await new Promise<void>((r) => { src.onended = () => r(); kill = () => { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, 0.015); src.stop(a.currentTime + 0.1); r(); }; });
  if (me !== token) return false; kill = null; return true;
}
// The same short tune, clean or with one fault added. Made here, no files.
function clip(a: AudioContext, kindOf: string) {
  const sr = a.sampleRate, n = Math.floor(sr * 4), b = a.createBuffer(1, n, sr), d = b.getChannelData(0), low = [98, 98, 131, 110], tune = [392, 494, 587, 494, 523, 659, 784, 659, 440, 523, 659, 523, 392, 494, 587, 784];
  let lp = 0, pop = 0, gap = 0, x1 = 0, y1 = 0, x2 = 0, y2 = 0; const c = 1 / (1 + (TAU * 450) / sr);
  for (let i = 0; i < n; i++) {
    const t = i / sr, bt = t % 1, mt = t % 0.25, f = low[Math.floor(t)], m = tune[Math.floor(t * 4)];
    const bass = Math.min(1, bt / 0.01) * Math.exp(-bt * 1.6) * Math.min(1, (1 - bt) / 0.02) * (Math.sin(TAU * f * bt) + 0.45 * Math.sin(TAU * 2 * f * bt) + 0.2 * Math.sin(TAU * 3 * f * bt));
    const mel = Math.min(1, mt / 0.006) * Math.exp(-mt * 7) * Math.min(1, (0.25 - mt) / 0.01) * (Math.sin(TAU * m * mt) + 0.3 * Math.sin(TAU * 2 * m * mt));
    let v = 0.34 * bass + 0.2 * mel; const r = Math.random() * 2 - 1;
    if (kindOf === 'buzz') { lp += 0.35 * (r - lp); v += bass > 0.35 ? (bass - 0.35) * lp * 0.9 : 0; }
    if (kindOf === 'crackle') { if (Math.random() < 9 / sr) pop = 1; if (Math.random() < 2.2 / sr) gap = sr * 0.05; if (gap > 0) { gap--; v *= 0.05; } v += pop * r * 0.55; pop *= 0.985; }
    if (kindOf === 'thin') { y1 = c * (y1 + v - x1); x1 = v; y2 = c * (y2 + y1 - x2); x2 = y1; v = y2 * 1.3; }
    d[i] = Math.max(-0.95, Math.min(0.95, v));
  }
  return b;
}
const wait = (ms: number) => { const me = token; return new Promise<boolean>((r) => setTimeout(() => r(me === token), ms)); };
/* pictures: one accent, thin lines */
// After the sounds have played, each speaker picture plays its own side again.
const canTap = () => !!res.lr || ['ask', 'wrong'].includes(st.lr);
const spk = (x: number, c: string, t: string) => `<g class="sp ${c}"${canTap() ? ` role="button" tabindex="0" data-side="${c}" aria-label="Play the ${t.toLowerCase()} speaker again"` : ''}><rect class="hit" x="${x - 28}" y="30" width="140" height="178" rx="14"/><rect x="${x}" y="42" width="84" height="132" rx="12"/><circle cx="${x + 42}" cy="74" r="11"/><circle cx="${x + 42}" cy="126" r="27"/><circle class="co" cx="${x + 42}" cy="126" r="9"/><text x="${x + 42}" y="198">${t}</text></g>`;
const arcs = (l: boolean) => `<g class="rp ${l ? 'l' : 'r'}">${[0, 1, 2].map((i) => { const x = l ? 172 + i * 38 : 468 - i * 38, h = 26 + i * 16, b = l ? 16 + i * 6 : -16 - i * 6; return `<path style="--i:${i}" d="M${x} ${108 - h}q${b} ${h} 0 ${h * 2}"/>`; }).join('')}</g>`;
// Frequency test: a wave that gets tighter from low to high
const X = (f: number) => 24 + (Math.log(f / 40) / Math.log(200)) * 312;
const chirp = (to: number) => { let d = '', p = 0; for (let x = 24; x <= to; x += 0.7) { p += 0.045 * 22 ** ((x - 24) / 312); d += `${x === 24 ? 'M' : 'L'}${x.toFixed(1)} ${(40 + 27 * Math.sin(p)).toFixed(1)}`; } return d; };
// Polarity test: the left and right wave, and under them what you hear (they add up, or cancel)
const wave = (y: number, amp: number, c: string) => { let d = ''; for (let x = 0; x <= 200; x += 4) d += `${x ? 'L' : 'M'}${x} ${(y - amp * Math.sin((x / 200) * Math.PI * 6)).toFixed(1)}`; return `<path class="wv ${c}" d="${d}"/>`; };
const tile = (n: string, lit: boolean) => `<div class="wtile ${lit ? 'on' : ''}"><b>Sound ${n}</b><svg viewBox="0 0 200 74" preserveAspectRatio="none" aria-hidden="true">${wave(20, 9, 'a')}${wave(20, n === '1' ? 9 : -9, 'b')}${wave(54, n === '1' ? 16 : 0.8, 'sum')}</svg></div>`;
const PIC: Record<string, () => string> = {
  lr: () => spk(60, 'l', 'Left') + spk(496, 'r', 'Right') + arcs(true) + arcs(false) + (canTap() && !on ? '<text class="m" x="320" y="104">Tap a speaker <tspan x="320" dy="1.4em">to hear it again</tspan></text>' : ''),
  tone: () => `<path d="${chirp(336)}"/><path class="on" id="fw" d="${st.tone === 'idle' ? '' : chirp(st.tone === 'play' ? X(hz) : 336)}"/><text x="24" y="87" class="s">Low 40 Hz</text><text x="336" y="87" class="e">High 8,000 Hz</text>`,
  wire: () => ['1', '2'].map((n) => tile(n, on === n || (res.wire ? !!res.wire.fix === (n === '2') && !['Not sure', 'Skipped'].includes(res.wire.word) : false))).join(''),
};
/* screen */
const b = (a: string, t: string, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
const nextKey = () => KEYS.find((k) => !res[k]);
// The one bright button: the current test, its fix, or the next test.
const hot = () => (!res[last] ? last : res[last].fix ? last : nextKey() || '');
const SAY: Record<string, () => string> = { tone: () => (res.tone.ok ? 'All clear' + (lowAt ? ', heard from ' + num(lowAt) : '') : res.tone.word + (res.tone.note ? ' ' + res.tone.note : '')), wire: () => (res.wire.word === 'Skipped' ? 'Skipped. Only for 2 separate speakers.' : res.wire.ok ? 'Correct. Both are wired the same way.' : !res.wire.fix ? 'Sit in the middle, then play it again.' : 'Reversed. Swap the wires on one speaker.') };
function card(k: string) {
  const c = $(`#t-${k}`), r = res[k], s = st[k], go = hot() === k ? 'go' : '', was = on; if (k !== pk) on = '';
  c.dataset.s = s; c.querySelector('.qp')!.innerHTML = k === 'tone' ? toneQP() : PIC.wire(); on = was;
  const t = c.querySelector('.qs')!; t.className = 'qs' + (r && r.word !== 'Skipped' ? (r.ok ? ' ok' : ' bad') : '');
  t.textContent = r ? SAY[k]() : k === 'tone' && tn ? 'Playing: ' + TONES.find((x) => x[0] === tn)![1] : s === 'play' ? (k === 'tone' ? num(Math.round(hz)) : 'Sound ' + (on || '1')) : s === 'ask' ? (k === 'tone' ? (heardT.size && !lowAt ? 'Did they all sound clear?' : 'Heard it all the way up?') : 'Which one had more bass?') : k === 'tone' && FV === 'b' && fm === 'tones' ? 'Tap Bass, Middle and Treble.' : k === 'tone' && FV === 'c' ? 'Tap a tone, or play low to high.' : HINT[k];
  c.querySelector('.qa')!.innerHTML = r ? (r.fix ? b('fix', 'See the fix', go) : '')
    : s === 'play' ? (k === 'wire' ? '' : lowAt ? '<span>Listen…</span>' : b('heard', 'I hear it', 'go'))
    : s === 'ask' ? (k === 'tone' ? (heardT.size && !lowAt ? b('clear', 'Clear') + b('tb', 'Bass weak') + b('tt', 'Treble missing') + b('buzz', 'It buzzed') : b('clear', 'Clear') + b('part', 'Parts missing') + b('buzz', 'It buzzed')) : b('s1', 'Sound 1') + b('s2', 'Sound 2') + b('same', 'Hard to tell'))
    : k === 'tone' && FV === 'b' && fm === 'tones' ? '' : b('start', k === 'wire' ? 'Play both sounds' : k === 'tone' && FV === 'c' ? 'Play low to high' : 'Start', go) + (k === 'wire' ? b('skip', 'Skip') : '');
}
function draw(k: string, focus = false) {
  if (k !== 'lr') { card(k); if (focus) $(`#t-${k}`).querySelector<HTMLElement>('.qa button')?.focus({ preventScroll: true }); return; }
  if (set !== '2.0') { drawSur(); return; }
  const c = $(`[data-c="${k}"]`), r = res[k], s = st[k], go = k === last ? 'go' : '', sound = k === pk ? on : '', was = on; on = sound;
  c.querySelector('.xp')!.innerHTML = `<svg viewBox="0 0 640 214" class="${k} on-${sound}"${canTap() ? ' role="group" aria-label="Hear one side again"' : ' aria-hidden="true"'}>${PIC[k]()}</svg>`; on = was;
  c.querySelector('.xs')!.textContent = sound && s !== 'play' ? 'Playing: ' + { L: 'Left', R: 'Right', B: 'Both' }[sound] : s === 'play' ? (sound ? 'Playing: ' + { L: 'Left', R: 'Right', B: 'Both' }[sound] : 'Listen…') : s === 'step' ? 'Ready for the next sound' : s === 'ask' ? 'Was every side correct?' : s === 'wrong' ? 'What did you hear?' : r ? (r.ok && before.lr ? 'Works now' : r.word) : 'Press ' + NX[nxLR()] + (heardLR.size ? '' : ' to start');
  c.querySelector('.xa')!.innerHTML = s === 'play' ? `<small>${sound ? `This should come from ${{ L: 'your left speaker', R: 'your right speaker', B: 'both speakers' }[sound]}.` : ''}</small>` : s === 'step' ? b('step', 'Play next', 'go') : s === 'ask' ? b('ok', 'Yes') + b('wrong', 'No')
    : s === 'wrong' ? b('w-Left silent', 'Left silent') + b('w-Right silent', 'Right silent') + b('w-Swapped', 'Swapped') + b('w-One quieter', 'One quieter') + b('w-Same on both', 'Same on both') + b('w-No sound', 'No sound')
    : r ? (r.fix ? b('fix', 'See the fix', go) : '') + (nextKey() ? `<button type="button" data-go="${nextKey()}" class="${r.fix ? '' : 'go'}">Next test: ${({ tone: 'Frequency', wire: 'Polarity' } as Record<string, string>)[nextKey()!]}</button>` : '') : three() + `<small>${heardLR.size ? 'Use the buttons or the ← → and Space keys.' : 'Each button plays one side. The keys work too.'}</small>`;
  c.dataset.s = s; const chip = c.querySelector('em')!; chip.textContent = r ? r.word : 'Not tested'; chip.className = r ? (r.ok ? 'ok' : 'bad') : '';
  if (focus) c.querySelector<HTMLElement>('.xa button')?.focus({ preventScroll: true });
}
let shown = '';
function panel() {
  $('[data-result]').innerHTML = resultHTML(res, { normal: normal(), picked: kind >= 0, before }); reach(); const n = nextKey();
  all('.rr').forEach((row, i) => { if (KEYS[i] === n) { row.classList.add('now'); row.querySelector('em')!.innerHTML = n === 'lr' ? 'Next' : `<a href="#t-${n}" data-go="${n}">Next ↓</a>`; } });
  const bar = $('#xbar'), full = !!lowAt && st.tone === 'done' && res.tone?.fix !== 'high', P = (f: number) => (Math.log(f / 30) / Math.log(16000 / 30)) * 100; bar.hidden = !full; if (full) { bar.style.left = P(lowAt) + '%'; bar.style.right = 100 - P(8000) + '%'; }
  $('#xyou').textContent = res.tone ? (full ? 'from ' + num(lowAt) : res.tone.word) : 'Not tested yet';
  // The latest problem opens its fix by itself. A reset or a new test closes it.
  const want = res[last]?.fix || '';
  if (want !== shown && $('#fr-' + want)) open((shown = want)); else if (shown && !KEYS.some((k) => res[k]?.fix === shown)) { if ($('#fr-' + shown).classList.contains('open')) open(''); shown = ''; }
  all('.fr').forEach((f) => { const hit = KEYS.some((k) => res[k]?.fix && f.id === 'fr-' + res[k].fix), c = f.querySelector('.stc')!; const fine = res[f.dataset.t!]?.ok && res[f.dataset.t!].word !== 'Skipped'; c.className = hit ? 'stc you' : fine ? 'stc none' : 'stc'; c.textContent = hit ? 'Your result' : fine ? 'OK' : 'Not tested'; });
  all('[data-grp]').forEach((b) => b.classList.toggle('hit', !!$('#gp-' + b.dataset.grp).querySelector('.stc.you')));
}
function reach() {
  all('[data-kind]').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.kind! === kind))); const P = (f: number) => (Math.log(f / 30) / Math.log(16000 / 30)) * 100, k = kinds[kind], heard = !!lowAt && st.tone === 'done' && res.tone?.fix !== 'high';
  $('#kname').textContent = k ? k[0] : 'Your speakers'; $('#kbar').hidden = !k; if (k) $('#kbar').style.left = P(k[1]) + '%'; $('#kval').textContent = k ? k[2] : 'Pick above';
  const s = $('#ksay'); s.className = 'ksay' + (k && heard ? (normal() ? ' ok' : ' bad') : '');
  s.innerHTML = !k ? 'Pick your speakers to compare.' : !heard ? 'Now run the <a href="#t-tone" data-go="tone">Frequency test</a> to compare.' : normal() ? '<b>Normal.</b> Your bass starts where it should.' : '<b>Weaker than usual.</b> <a href="#fr-low" data-row="low">See the fix</a>';
}
const SAMPLE: Record<string, string> = { clean: '<b>Clean:</b> smooth and full. This is how it should sound.', buzz: '<b>Buzz:</b> rough on the deep notes. <a href="#fr-buzz" data-row="buzz">Find the buzz</a>', crackle: '<b>Crackle:</b> pops and short gaps. <a href="/#fr-crackle">See the fix</a>', thin: '<b>Thin:</b> the deep notes are gone. <a href="#fr-low" data-row="low">See the fix</a>' };
const smpDraw = () => all('[data-smp]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.smp === smp)));
async function sample(k: string) { hush(); if (smp === k) { smp = ''; smpDraw(); return; } smp = k; smpDraw(); $('#smpsay').innerHTML = SAMPLE[k]; await out({ clip: k }); if (smp === k) { smp = ''; smpDraw(); } }
const paint = () => { KEYS.forEach((k) => draw(k)); panel(); };
const done = (k: string, ok: boolean, word: string, note = '', fix?: string) => { st[k] = 'done'; on = ''; pk = ''; res[k] = { ok, word, note, fix }; paint(); draw(k, true); };
const clear = (k: string) => { delete res[k]; st[k] = 'idle'; if (k === 'lr') { heardLR.clear(); heardS.clear(); for (const x in ansS) delete ansS[x]; askK = ''; } if (k === 'tone') { lowAt = 0; hz = 40; heardT.clear(); } };
let go: (() => void) | null = null;
const pause = async (k: string, ms: number) => { if (auto) { draw(k); return wait(ms); } st[k] = 'step'; draw(k, true); const me = token; await new Promise<void>((r) => (go = r)); return me === token; };
async function start(k: string) {
  hush(); if (res[k] && !res[k].ok) before[k] = res[k].word; else if (res[k]) delete before[k]; clear(k); last = k; pk = k; st[k] = 'play'; paint();
  if (k === 'lr') {
    for (const p of ['L', 'R', 'B']) {
      st.lr = 'play'; const s = out({ pan: p === 'L' ? -1 : p === 'R' ? 1 : 0, ...(sound === 'voice' ? { url: { L: leftUrl, R: rightUrl, B: bothUrl }[p] } : { beeps: true }) }); on = p; draw(k);
      if (!(await s)) return; on = ''; if (p !== 'B' && !(await pause(k, 600))) return;
    }
    st.lr = 'ask'; draw(k, true);
  } else if (k === 'tone') {
    const s = out({ f: 40, to: 8000, dur: 15 }), t0 = performance.now(), me = token, c = $('#t-tone'); draw(k, true);
    const tick = () => { if (st.tone !== 'play' || me !== token) return; hz = 40 * 200 ** Math.min(1, (performance.now() - t0) / 15e3); c.querySelector('.qs')!.textContent = num(Math.round(hz)); document.getElementById('fw')?.setAttribute('d', chirp(X(hz))); if (FV === 'c') all('#t-tone [data-a^="t-"]').forEach((x) => x.classList.toggle('sw', x.dataset.a === 't-' + (hz < 250 ? 'b' : hz < 3000 ? 'm' : 't'))); requestAnimationFrame(tick); }; tick();
    if (await s) { st.tone = 'ask'; draw(k, true); }
  } else {
    for (const n of ['1', '2']) { const s = out({ noise: true, flip: n === '2', dur: 2.4 }); on = n; draw(k); if (!(await s)) return; on = ''; draw(k); if (n === '1' && !(await wait(400))) return; }
    st.wire = 'ask'; draw(k, true);
  }
}
async function again(side: string) {
  if (res.lr) hush(); else cutSound();
  const L = side === 'l', B = side === 'b', s = out({ pan: B ? 0 : L ? -1 : 1, ...(sound === 'voice' ? { url: B ? bothUrl : L ? leftUrl : rightUrl } : { mus: 'side' }) });
  const show = () => { draw('lr'); $<HTMLElement>(`[data-side="${side}"]`)?.focus({ preventScroll: true }); };
  on = B ? 'B' : L ? 'L' : 'R'; pk = 'lr'; show(); if (await s) { on = ''; heardLR.add(side); if (!res.lr && st.lr === 'idle' && heardLR.size === 3) st.lr = 'ask'; show(); }
}
function answer(k: string, a: string) {
  if (k === 'lr') cutSound();
  if (k === 'lr') { if (a === 'ok') done(k, true, 'Works'); else if (a === 'wrong') { st.lr = 'wrong'; draw(k, true); } else { const w = a.slice(2); done(k, false, w, '', w === 'Swapped' ? 'swapped' : w === 'No sound' ? 'nosound' : w === 'Same on both' ? 'mono' : w === 'One quieter' ? 'quieter' : 'silent'); } }
  if (k === 'tone' && (a === 'tb' || a === 'tt')) { done(k, false, a === 'tb' ? 'Weak bass' : 'Treble missing', '', a === 'tb' ? 'low' : 'high'); return; }
  if (k === 'tone') {
    if (a === 'heard') { lowAt = near(hz); draw(k); }
    else if (a === 'buzz') done(k, false, 'It buzzes', '', 'buzz');
    else if (a === 'part') lowAt > 150 ? done(k, false, 'Weak bass', 'from ' + num(lowAt), 'low') : done(k, false, 'Parts missing', '', 'high');
    else lowAt > 150 ? done(k, false, 'Weak bass', 'from ' + num(lowAt), 'low') : done(k, true, 'All clear', lowAt ? 'from ' + num(lowAt) : 'to 8,000 Hz');
  }
  if (k === 'wire' && a === 'skip') { done(k, true, 'Skipped'); return; }
  if (k === 'wire' && a === 'same') done(k, false, 'Not sure', 'play again');
  else if (k === 'wire') done(k, a === 's1', a === 's1' ? 'Correct' : 'Reversed', '', a === 's1' ? undefined : 'wire');
}
const pick = (k: string) => { hush(); last = k; paint(); const c = $('#t-' + k); c.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); c.querySelector<HTMLElement>('.xa button,.qa button')?.focus({ preventScroll: true }); };
const reset = (k?: string) => { hush(); (k ? [k] : KEYS).forEach((x) => { clear(x); delete before[x]; }); last = k || 'lr'; paint(); };
/* fixes */
// The three groups come first; opening a fix shows its group, and open('') closes everything.
const group = (i: number) => all('[data-grp]').forEach((b) => { const y = +b.dataset.grp! === i; b.setAttribute('aria-expanded', String(y)); $('#gp-' + b.dataset.grp).hidden = !y; });
const open = (k: string, scroll = false, toggle = false) => { group(k ? +$('#fr-' + k).closest('.gpan')!.id.slice(3) : -1); all('.fr').forEach((r) => { const y = r.id === 'fr-' + k && !(toggle && r.classList.contains('open')); r.classList.toggle('open', y); r.querySelector('button')!.setAttribute('aria-expanded', String(y)); }); if (scroll) $('#fr-' + k).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); };

root.addEventListener('keydown', (e) => { const p = (e.target as Element).closest<HTMLElement>('[data-side]'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); again(p.dataset.side!); } });
root.addEventListener('click', (e) => {
  const p = (e.target as Element).closest<HTMLElement>('[data-side]'); if (p) { again(p.dataset.side!); return; }
  const sk = (e.target as Element).closest<HTMLElement>('[data-sk]'); if (sk) { playSpk(sk.dataset.sk!); return; }
  const sv = (e.target as Element).closest<HTMLElement>('button[data-set]'); if (sv) { setSet(sv.dataset.set!); return; }
  const row = (e.target as Element).closest<HTMLElement>('.rr[data-go]'); if (row && !(e.target as Element).closest('a,button')) { pick(row.dataset.go!); return; }
  const t = (e.target as Element).closest<HTMLElement>('button,a'); if (!t) return; const d = t.dataset, k = t.closest<HTMLElement>('[data-c]')?.dataset.c || '';
  if (d.grp) { const y = t.getAttribute('aria-expanded') === 'true'; open(''); if (!y) group(+d.grp); return; }
  if (d.smp) { sample(d.smp); return; } if (d.kind) { kind = +d.kind; panel(); return; }
  if (d.go) { e.preventDefault(); pick(d.go); } else if (d.row) { e.preventDefault(); fix(d.row); }
  else if (d.x) { const o = t.parentElement!.dataset.o!; if (o === 'sound') sound = d.x; t.parentElement!.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === t))); }
  else if (d.h) { note = Math.max(40, Math.min(900, note + +d.h)); $('#xhz').textContent = note + ' Hz'; hush(); out({ f: note, dur: 4 }); }
  else if (t.id === 'auto2') { auto = !auto; t.setAttribute('aria-checked', String(auto)); } else if ('all' in d) reset(); else if ('reset' in d) reset(k);
  else if (t.closest('.fr') && !t.closest('.fp')) open(t.closest('.fr')!.id.slice(3), false, true);
  else if (d.a === 'sy' || d.a === 'sn' || d.a === 's0') { cutSound(); done('lr', d.a === 'sy', d.a === 'sy' ? 'Every speaker works' : d.a === 'sn' ? 'Wrong place' : 'A speaker is silent', '', d.a === 'sy' ? undefined : d.a === 'sn' ? 'swapped' : 'silent'); } else if (d.a === 'hy' || d.a === 'hn') answerSpk(d.a === 'hy'); else if (d.a === 'check') { readCh(); draw('lr'); } else if (d.a && d.a.startsWith('t-')) tone(d.a.slice(2)); else if (d.a && d.a.startsWith('m-')) { hush(); fm = d.a.slice(2); card('tone'); } else if (d.a === 'start') start(k); else if (d.a === 'step') { const g = go; go = null; g?.(); } else if (d.a === 'fix') fix(res[k].fix!); else if (d.a) answer(k, d.a);
});
const fix = (f: string) => { if (f.startsWith('home-')) location.href = '/#fr-' + f.slice(5); else open(f, true); };
$('#xvol').oninput = () => { $('#xvo').textContent = $<HTMLInputElement>('#xvol').value + '%'; if (main && ac) main.gain.setTargetAtTime(vol(), ac.currentTime, 0.02); };
// Leaving the tab stops the sound. A test that was playing goes back to its start.
document.addEventListener('visibilitychange', () => { if (!document.hidden || !(kill || KEYS.some((k) => st[k] === 'play'))) return; cutSound(); pk = ''; smp = ''; smpDraw(); KEYS.forEach((k) => { if (st[k] === 'play') clear(k); }); paint(); });
/* where to sit */
const tri = () => { const m = +$<HTMLInputElement>('#xgap').value / 10, s = 60 + m * 46, h = s * 0.866, x = 220, top = 20, L = x - s / 2, Rr = x + s / 2, y = top + 14 + h; const box = (p: number, a: number) => `<rect x="${p - 13}" y="${top - 6}" width="26" height="22" rx="4" transform="rotate(${a} ${p} ${top + 5})"/>`; $('#xtri').innerHTML = `<svg viewBox="0 0 440 226" aria-hidden="true"><path d="M${L} ${top + 14}H${Rr}L${x} ${y}Z"/>${box(L, -30)}${box(Rr, 30)}<circle cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${top + 6}">${m.toFixed(1)} m</text><text x="${x + s / 4 + 34}" y="${top + 20 + h / 2}">${m.toFixed(1)} m</text></svg>`; $('#xsay').innerHTML = `Sit <b>${m.toFixed(1)} m (${(m * 3.281).toFixed(1)} ft)</b> from each speaker.`; };
$('#xgap').oninput = tri; tri();
if (/^#fr-\w+$/.test(location.hash) && document.querySelector(location.hash)) open(location.hash.slice(4), true);

// The tile that matches the Frequency result: Weak bass marks Bass, missing high sound marks Treble.
const weakT = () => (res.tone?.fix === 'low' ? 'b' : res.tone?.fix === 'high' ? 't' : '');
// Frequency card picture: the sweep wave, the three tones, or both (by design).
function toneQP() {
  const wave = `<svg viewBox="0 8 360 84" aria-hidden="true">${PIC.tone()}</svg>`;
  const tiles = `<div class="tn">${TONES.map(([k, n, h, , d]) => `<button type="button" data-a="t-${k}" class="${tn === k ? 'on' : ''}${heardT.has(k) ? ' heard' : ''}${weakT() === k ? ' weak' : ''}" aria-pressed="${tn === k}"><svg viewBox="0 0 20 14" aria-hidden="true"><path d="${d}"/></svg><b>${n}</b><small>${weakT() === k ? (k === 'b' ? 'Weak bass' : 'Missing') : h}</small></button>`).join('')}</div>`;
  if (FV === 'c') return tiles;
  if (FV === 'b') return `<div class="fmode" role="group" aria-label="How to test">${[['sweep', 'Sweep'], ['tones', '3 tones']].map(([m, n]) => `<button type="button" data-a="m-${m}" aria-pressed="${fm === m}">${n}</button>`).join('')}</div>${fm === 'tones' ? tiles : wave}`;
  return wave + tiles;
}
// One tone for 3 seconds. Tap it again to stop. In designs B and C the question shows after a tone.
async function tone(n: string) {
  if (tn === n) { cutSound(); card('tone'); return; }
  hush(); last = 'tone';
  const p = out({ f: TONES.find((x) => x[0] === n)![3], dur: 3 }); tn = n; card('tone'); const ok = await p;
  if (!ok) return; tn = ''; heardT.add(n); if (FV !== 'a' && !res.tone) st.tone = 'ask'; card('tone');
}
// ←, → and Space play the left, right or both speakers while the main test is on screen.
addEventListener('keydown', (e) => {
  const k = ({ ArrowLeft: 'l', ArrowRight: 'r', ' ': 'b' } as Record<string, string>)[e.key]; if (!k || set !== '2.0' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if ((e.target as Element).closest?.('input,select,textarea,button,a,summary,[data-side],[data-go]')) return;
  const r = $('#t-lr').getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80 || st.lr === 'play') return;
  e.preventDefault(); if (!e.repeat) again(k);
});
root.addEventListener('keydown', (e) => { const sk = (e.target as Element).closest<HTMLElement>('[data-sk]'); if (sk && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); playSpk(sk.dataset.sk!); return; } const row = (e.target as Element).closest<HTMLElement>('.rr[data-go]'); if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(row.dataset.go!); } });

/* 2.0: Left, Both and Right. The next one to press is bright. */
const heardLR = new Set<string>(), NX: Record<string, string> = { l: 'Left', b: 'Both', r: 'Right' };
const nxLR = () => ['l', 'r', 'b'].find((x) => !heardLR.has(x)) || 'l';
function three() {
  const nx = heardLR.size < 3 ? nxLR() : '', ic = (d: string) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  return '<div class="x3">' + ([['l', ic('M19 12H5m6-6-6 6 6 6') + 'Left'], ['b', 'Both<kbd>Space</kbd>'], ['r', 'Right' + ic('M5 12h14m-6-6 6 6-6 6')]] as [string, string][]).map(([k, h]) => `<button type="button" data-side="${k}" class="${on === k.toUpperCase() ? 'now' : !on && k === nx ? 'go' : ''}">${h}</button>`).join('') + '</div>';
}
// Music: a short rising piano phrase made in code. The subwoofer gets a deep bass note.
function phrase(a: AudioContext, sub: boolean) {
  const sr = a.sampleRate, b = a.createBuffer(1, Math.round(sr * 1.5), sr), d = b.getChannelData(0);
  const notes = sub ? [[0, 41.2], [0.5, 41.2], [1, 55]] : [[0, 523.3], [0.16, 659.3], [0.32, 784], [0.5, 1046.5]];
  for (const [at, f] of notes) { const s = Math.round(at * sr); for (let i = 0; s + i < d.length; i++) { const t = i / sr, env = Math.min(1, t / 0.005) * Math.exp(-t * (sub ? 3 : 3.6)); d[s + i] += env * (Math.sin(TAU * f * t) + (sub ? 0.3 * Math.sin(TAU * 2 * f * t) : 0.4 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 5) + 0.15 * Math.sin(TAU * 3 * f * t) * Math.exp(-t * 8))) * (sub ? 0.45 : 0.3); } }
  return b;
}
/* setups: 2.0 is the test above; 2.1, 5.1 and 7.1 show each speaker around You */
let set = '2.0', chN = 0; const heardS = new Set<string>();
const SPK: Record<string, [string, number, number, number]> = { FL: ['Front left', 170, 74, 0], FR: ['Front right', 470, 74, 1], C: ['Center', 320, 44, 2], SUB: ['Subwoofer', 66, 74, 3], SL: ['Side left', 100, 232, 4], SR: ['Side right', 540, 232, 5], BL: ['Rear left', 200, 246, 6], BR: ['Rear right', 440, 246, 7] };
const SETS: Record<string, string[]> = { '2.1': ['FL', 'FR', 'SUB'], '5.1': ['FL', 'C', 'FR', 'SUB', 'SL', 'SR'], '7.1': ['FL', 'C', 'FR', 'SUB', 'SL', 'SR', 'BL', 'BR'] }, NEED: Record<string, number> = { '2.0': 2, '2.1': 2, '5.1': 6, '7.1': 8 };
const ua = navigator.userAgent, DEV = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ? 'phone' : /Windows/i.test(ua) ? 'windows' : /Mac OS X/i.test(ua) ? 'mac' : 'other';
function readCh() { try { ac ||= new AudioContext(); chN = ac.destination.maxChannelCount || 0; } catch { chN = 0; } }
const enough = () => chN >= NEED[set];
const HELP: Record<string, (s: string) => string> = {
  phone: (s) => `<b>Phones play 2 channels only.</b> To test ${s}, use a computer or TV that is connected to ${s} speakers.`,
  windows: (s) => `<b>Your computer is sending ${chN || 2} channels.</b> Open Settings › System › Sound › your speakers, or Control Panel › Sound › Configure, and pick ${s}. Then press Check again.`,
  mac: (s) => `<b>Your Mac is sending ${chN || 2} channels.</b> Open Audio MIDI Setup › your output › Configure Speakers › ${s}. Then press Check again.`,
  other: (s) => `<b>Your device is sending ${chN || 2} channels.</b> Change your sound setting to ${s}, then press Check again.`,
};
function setSet(s: string) {
  if (s === set) return; hush(); set = s; clear('lr'); last = 'lr'; NAME.lr = s === '2.0' ? 'Left and right' : 'Speakers (' + s + ')';
  if (s !== '2.0') readCh(); else if (ac) { ac.destination.channelCount = 2; ac.destination.channelInterpretation = 'speakers'; }
  all('[data-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === s))); $('#t-lr').dataset.setup = s; paint();
}
const pos = (k: string) => (set === '7.1' && (k === 'SL' || k === 'SR') ? [k === 'SL' ? 90 : 550, 160] : [SPK[k][1], SPK[k][2]]);
// One speaker at a time, on its own output. A stereo device has no sub output: the deep note goes to both sides and the sub plays it through its crossover.
let surOut: ChannelMergerNode | null = null;
async function playSpk(k: string) {
  if (!enough()) return; if (ansS[k] && !res.lr) delete ansS[k]; cutSound(); const me = token; ac ||= new AudioContext(); const a = ac; await a.resume(); if (me !== token) return;
  const n = Math.max(2, NEED[set]); if (!surOut || surOut.numberOfInputs !== n) { a.destination.channelCount = n; a.destination.channelCountMode = 'explicit'; a.destination.channelInterpretation = 'discrete'; surOut?.disconnect(); surOut = a.createChannelMerger(n); surOut.connect(a.destination); }
  const s = a.createBufferSource(), g = a.createGain(), sub = k === 'SUB'; s.buffer = phrase(a, sub); s.connect(g); g.gain.value = vol();
  if (sub && n === 2) { g.connect(surOut, 0, 0); g.connect(surOut, 0, 1); } else g.connect(surOut, 0, SPK[k][3]);
  s.start(); on = k; pk = 'lr'; draw('lr');
  await new Promise<void>((r) => { s.onended = () => r(); kill = () => { g.gain.setTargetAtTime(0, a.currentTime, 0.015); try { s.stop(a.currentTime + 0.1); } catch {} r(); }; });
  if (me !== token) return; kill = null; on = ''; heardS.add(k); if (!res.lr) askK = k; draw('lr'); $<HTMLElement>(`[data-sk="${k}"]`)?.focus({ preventScroll: true });
}
// Surround: the speakers sit on a circle around You at their real angles. After each one plays, Heard it or Not heard.
const ANG: Record<string, number> = { FL: -30, FR: 30, C: 0, SL: -110, SR: 110, BL: -150, BR: 150 }, SHORT: Record<string, string> = { FL: 'FL', FR: 'FR', C: 'C', SUB: 'SUB', SL: 'SL', SR: 'SR', BL: 'RL', BR: 'RR' };
const ansS: Record<string, string> = {}; let askK = '';
const ang = (k: string) => (set === '7.1' && (k === 'SL' || k === 'SR') ? (k === 'SL' ? -90 : 90) : ANG[k]);
function answerSpk(yes: boolean) {
  if (!askK) return; ansS[askK] = yes ? 'y' : 'n'; askK = ''; const list = SETS[set];
  if (list.every((k) => ansS[k])) { const miss = list.filter((k) => ansS[k] === 'n').map((k) => SPK[k][0]); done('lr', !miss.length, miss.length ? (miss.length === 1 ? 'Not heard: ' + miss[0] : miss.length + ' not heard') : 'Every speaker works', miss.length > 1 ? miss.join(', ') : '', miss.length ? (miss.length === 1 && miss[0] === SPK.SUB[0] ? 'sub' : 'silent') : undefined); }
  else draw('lr');
}
// The answers so far, in words: Heard: FL, FR. Not heard: SUB.
const sumS = () => { const l = SETS[set], y = l.filter((k) => ansS[k] === 'y').map((k) => SHORT[k]), n = l.filter((k) => ansS[k] === 'n').map((k) => SHORT[k]); return (y.length ? ' Heard: ' + y.join(', ') + '.' : '') + (n.length ? ' Not heard: ' + n.join(', ') + '.' : ''); };
function drawSur() {
  const c = $('#t-lr'), list = SETS[set], ok = enough(), r = res.lr, nx = list.find((k) => !ansS[k] && k !== askK), P = pk === 'lr' ? on : '', sm = matchMedia('(max-width:600px)').matches, R = sm ? 140 : 118, cx = 320, cy = sm ? 200 : 166, rr = sm ? 40 : 30;
  const pt = (k: string) => { if (k === 'SUB') return sm ? [172, 352] : [112, 70]; const a = (ang(k) * Math.PI) / 180; return [cx + R * Math.sin(a), cy - R * Math.cos(a)]; };
  const beam = P && P !== 'SUB' ? (() => { const [x, y] = pt(P), a = Math.atan2(y - cy, x - cx), w = 0.16, L = R - 30; return `<path class="beam" d="M${cx} ${cy}L${cx + L * Math.cos(a - w)} ${cy + L * Math.sin(a - w)}L${cx + L * Math.cos(a + w)} ${cy + L * Math.sin(a + w)}Z"/>`; })() : '';
  const dot = (k: string) => {
    const [x, y] = pt(k), cl = P === k ? 'on' : askK === k ? 'ask' : ansS[k] === 'y' ? 'yes' : ansS[k] === 'n' ? 'no' : ok && !P && !askK && k === nx && !r ? 'next' : '';
    const mark = ansS[k] === 'y' ? `<path class="mk" d="M${x + 14} ${y - 30}l5 5 9-10"/>` : ansS[k] === 'n' ? `<path class="mk" d="M${x + 15} ${y - 34}l10 10m0-10l-10 10"/>` : '';
    return `<g class="s2 ${cl} ${ok ? '' : 'off'}"${ok ? ` role="button" tabindex="0" aria-label="Play ${SPK[k][0]}${ansS[k] ? (ansS[k] === 'y' ? ', heard' : ', not heard') : ''}" data-sk="${k}"` : ' aria-disabled="true"'}><circle class="hit" cx="${x}" cy="${y}" r="${rr + 8}"/><circle class="wv" cx="${x}" cy="${y}" r="${rr}"/><circle class="bd" cx="${x}" cy="${y}" r="${rr}"/><text class="code" x="${x}" y="${y + 5}">${SHORT[k]}</text>${sm ? '' : `<text class="nm" x="${x}" y="${y + 48}">${k === 'SUB' ? '<tspan class="lg">Subwoofer</tspan><tspan class="sh">Sub</tspan>' : SPK[k][0]}</text>${ansS[k] ? `<text class="stt ${ansS[k] === 'y' ? 'y' : 'n'}" x="${x}" y="${y + 66}">${ansS[k] === 'y' ? 'Heard' : 'Not heard'}</text>` : ''}`}</g>`;
  };
  c.querySelector('.xp')!.innerHTML = `<svg viewBox="${sm ? '140 0 360 395' : '0 0 640 330'}" class="sur2" role="group" aria-label="${set} speakers around you"><circle class="orbit" cx="${cx}" cy="${cy}" r="${R}"/>${sm ? '' : `<text class="front" x="${cx}" y="18">Front</text>`}${beam}${list.map(dot).join('')}<g class="you"><circle cx="${cx}" cy="${cy}" r="20"/><text x="${cx}" y="${cy + 5}">You</text></g></svg>`;
  const n = list.filter((k) => ansS[k]).length;
  c.querySelector('.xs')!.textContent = !ok ? set + ' needs ' + NEED[set] + ' channels' : P ? 'Playing: ' + SPK[P][0] : askK ? 'Did you hear the ' + SPK[askK][0].toLowerCase() + '?' : r ? r.word : 'Tap ' + SPK[nx!][0].toLowerCase();
  c.querySelector('.xa')!.innerHTML = !ok ? `<p class="xwarn">${HELP[DEV](set)}</p>` + (DEV === 'phone' ? '' : b('check', 'Check again'))
    : r ? (r.fix ? b('fix', 'See the fix', 'go') : '') + (nextKey() ? `<button type="button" data-go="${nextKey()}" class="${r.fix ? '' : 'go'}">Next test: ${({ tone: 'Frequency', wire: 'Polarity' } as Record<string, string>)[nextKey()!]}</button>` : '')
    : askK && !P ? b('hy', 'Heard it', 'go') + b('hn', 'Not heard') + `<small>${n} of ${list.length} answered.${sumS()} Tap the speaker to hear it again.</small>`
    : `<small>${P ? `This should come from the ${SPK[P][0].toLowerCase()}${P === 'SUB' ? '. A deep note. Nothing? Check its power and volume.' : ' speaker.'}` : set === '2.1' && !n ? 'The subwoofer plays a deep note. Laptop and phone speakers can’t play it, so silence is normal without a subwoofer.' : n + ' of ' + list.length + ' answered.' + sumS() + ' The next speaker is marked.'}</small>`;
  c.dataset.s = r ? 'done' : 'idle'; const chip = c.querySelector('em')!; chip.textContent = r ? r.word : n ? n + ' of ' + list.length : 'Not tested'; chip.className = r ? (r.ok ? 'ok' : 'bad') : '';
}

// First draw, after every part above is ready.
paint();
