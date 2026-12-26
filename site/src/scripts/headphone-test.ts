// Headphone page: four tests, the result panel with a final answer, and the matching fix.
import lu from '../sounds/left.wav?url'; import ru from '../sounds/right.wav?url'; import bu from '../sounds/both.wav?url';
// iPhone: play even when the silent switch is on.
const ses = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (ses) ses.type = 'playback';
type R = { ok: boolean | null; w: string; fix?: string };
const $ = (s: string, r: ParentNode = document) => r.querySelector<HTMLElement>(s)!, $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
const KEYS = ['lr', 'bal', 'range', 'dir'], st: Record<string, string> = {}, res: Record<string, R> = {};
let last = 'lr', token = 0, ac: AudioContext | null = null, kill: (() => void) | null = null, pan: StereoPannerNode | null = null, main: GainNode | null = null, on = ''; // main: the volume slider, live
const btn = (a: string, t: string, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
const wait = (ms: number) => { const me = token; return new Promise<boolean>((r) => setTimeout(() => r(me === token), ms)); };
const hzt = (n: number) => n.toLocaleString('en-US') + ' Hz', vol = () => (+($('#xvol') as HTMLInputElement).value / 100) ** 1.5;
/* sound: one at a time */
function cut() { token++; kill?.(); kill = pan = null; on = ''; }
function hush(k: string) { cut(); for (const x of KEYS) if (x !== k && st[x] !== 'idle' && st[x] !== 'done') { st[x] = 'idle'; draw(x); } }
async function play(o: { url?: string; clicks?: boolean; f?: number; to?: number; dur?: number; pan?: number }) {
  kill?.(); kill = null; ac ||= new AudioContext(); const a = ac, me = token; await a.resume(); if (!main) { main = a.createGain(); main.connect(a.destination); } main.gain.value = vol(); let n: AudioBufferSourceNode | OscillatorNode, d = o.dur || 0, gain = 1;
  if (o.f) { const x = a.createOscillator(); x.frequency.setValueAtTime(o.f, a.currentTime); if (o.to) x.frequency.exponentialRampToValueAtTime(o.to, a.currentTime + d); n = x; gain *= o.f > 4000 ? 0.3 : o.to ? 0.9 : 0.3; }
  else { let b: AudioBuffer | null = null; if (o.url) try { b = await a.decodeAudioData(await (await fetch(o.url)).arrayBuffer()); } catch {} /* no voice file: play clicks */ if (!b) { b = a.createBuffer(1, a.sampleRate * 0.9, a.sampleRate); const c = b.getChannelData(0); for (let i = 0; i < c.length; i++) { const p = (i / a.sampleRate) % 0.3; c[i] = p < 0.12 ? (Math.random() * 2 - 1) * 0.5 * Math.min(1, p / 0.006) * Math.exp(-p * 28) : 0; } gain *= 2; } const s = a.createBufferSource(); s.buffer = b; d = b.duration; n = s; }
  if (me !== token) return false; const g = a.createGain(), p = a.createStereoPanner(), t = a.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + (o.f ? 0.05 : 0.003)); p.pan.value = o.pan || 0; pan = p; n.connect(g); g.connect(p); p.connect(main); n.start(t); if (d) n.stop(t + d);
  return new Promise<boolean>((r) => { n.onended = () => r(me === token); kill = () => { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, 0.015); try { n.stop(a.currentTime + 0.1); } catch {} r(false); }; });
}
/* tests */
let bal = 0, lo = 0, hi = 0, hz = 0, order: number[] = [], got: number[] = [];
const finish = (k: string, r: R) => { cut(); res[k] = r; st[k] = 'done'; last = k; drawAll(); };
async function runLr() { st.lr = 'play'; for (const [s, p, u] of [['L', -1, lu], ['R', 1, ru], ['B', 0, bu]] as const) { on = s; draw('lr'); if (!(await play({ url: u, pan: p }))) return; on = ''; draw('lr'); if (!(await wait(450))) return; } st.lr = 'ask'; draw('lr'); }
async function sweep(part: 'low' | 'high') { cut(); st.range = part; const f = part === 'low' ? 200 : 8000, to = part === 'low' ? 20 : 20000, t0 = performance.now(), me = token; hz = f; draw('range'); const tick = () => { if (me !== token) return; hz = f * (to / f) ** Math.min(1, (performance.now() - t0) / 12000); drawHz(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); if (await play({ f, to, dur: 12 })) { hz = to; gone(); } }
function gone() { const v = hz < 1000 ? Math.max(20, Math.round(hz)) : Math.round(hz / 100) * 100; if (st.range === 'low') { cut(); lo = v; st.range = 'mid'; draw('range'); } else { hi = v; finish('range', { ok: null, w: `${lo} to ${hzt(hi)}` }); } }
async function dirAsk() { hush('dir'); st.dir = 'play'; draw('dir'); if (!(await wait(350)) || !(await play({ clicks: true, pan: order[got.length] / 2 - 1 }))) return; st.dir = 'ask'; draw('dir'); }
function dirDone() { const hit = order.filter((o, i) => got[i] === o).length, by = (o: number) => got[order.indexOf(o)], side = order.every((o, i) => Math.sign(o - 2) === Math.sign(got[i] - 2)); finish('dir', got.every((g) => g === 2) ? { ok: false, w: 'Mono', fix: 'fr-call' } : by(0) > 2 && by(4) < 2 ? { ok: false, w: 'Swapped', fix: 'fr-swap' } : hit >= 4 || (side && hit > 2) ? { ok: true, w: `${hit} of 5` } : { ok: false, w: `${hit} of 5`, fix: 'sur' }); }
function start(k: string) { hush(k); delete res[k]; last = k; if (k === 'lr') { drawAll(); runLr(); } else if (k === 'bal') { bal = 0; st.bal = 'play'; drawAll(); play({ f: 1000 }); } else if (k === 'range') { drawAll(); sweep('low'); } else { got = []; order = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } drawAll(); dirAsk(); } }
function reset(k: string) { if (st[k] !== 'idle' && st[k] !== 'done') cut(); delete res[k]; st[k] = 'idle'; if (k === 'bal') bal = 0; if (k === 'dir') got = []; if (k === 'range') hz = lo = hi = 0; }
/* screen */
const next = () => KEYS.find((k) => !res[k]);
const goKey = () => (st[last] !== 'done' ? last : last === 'lr' && next() ? 'lr' : next() || '');
function drawHz() { $('#t-range .rw b').textContent = hz ? hzt(hz < 1000 ? Math.round(hz) : Math.round(hz / 100) * 100) : '– Hz'; const s = $('#t-range .rw s'), x = (f: number) => (Math.log10(f / 20) / 3) * 100; if (res.range) { s.style.left = x(lo) + '%'; s.style.width = x(hi) - x(lo) + '%'; } else { s.style.left = hz ? `calc(${x(hz)}% - 6px)` : '0'; s.style.width = hz ? '12px' : '0'; } }
const end = (k: string, go: string) => (res[k].fix ? btn('fix', 'See the fix', k === 'lr' ? go : '') : '') ;
function draw(k: string) {
  const c = $('#t-' + k), s = st[k], r = res[k], go = goKey() === k ? 'go' : '';
  if (k === 'lr') { c.dataset.on = on; $('.xs', c).textContent = on ? 'Playing: ' + { L: 'Left', R: 'Right', B: 'Both' }[on] : r ? (r.ok ? 'Both ears work' : r.w) : s === 'play' ? 'Listen…' : s === 'ask' ? 'Was every side correct?' : s === 'wrong' ? 'What did you hear?' : 'Ready to test';
    $('.xa', c).innerHTML = r ? end(k, go) + (next() ? btn('next', 'Next test', r.fix ? '' : go) : '') + btn('start', 'Test again') : s === 'play' ? '<small>Listen for this sound.</small>' : s === 'ask' ? btn('ok', '✓ Yes') + btn('no', '✕ No') : s === 'wrong' ? ['Left silent', 'Right silent', 'Swapped', 'Same on both', 'No sound'].map((x) => btn('w', x)).join('') : btn('start', 'Start', go) + '<small>Plays left, right, then both. About 6 seconds.</small>';
    const e = $('.xh em', c); e.textContent = r ? r.w : 'Not tested'; e.className = r ? (r.ok ? 'ok' : 'bad') : ''; return; }
  const q = $('.qs', c), a = $('.qa', c); let t = '', h = '';
  if (k === 'bal') { const i = $('input', c) as HTMLInputElement; i.disabled = s !== 'play'; i.value = String(bal); $('.bw span', c).textContent = bal ? `${Math.abs(bal)}% ${bal < 0 ? 'left' : 'right'}` : 'Middle'; t = r ? (r.ok ? 'Both ears are even.' : r.w + '.') : s === 'play' ? 'Drag until it sits in the middle.' : 'One tone plays in both ears.'; h = s === 'play' ? btn('mid', 'It’s in the middle', 'go') : ''; }
  if (k === 'range') { drawHz(); t = r ? `You heard ${r.w}.` : s === 'low' ? 'Going low. Press when it disappears.' : s === 'high' ? 'Going high. Press when it disappears.' : s === 'mid' ? `Lowest: ${hzt(lo)}. Now the high part.` : 'Two tones: first low, then high.'; h = s === 'low' || s === 'high' ? btn('gone', 'It’s gone', 'go') : s === 'mid' ? btn('high', 'Play the high part', 'go') : ''; }
  if (k === 'dir') { c.dataset.s = s; $$('.sp5 button', c).forEach((b, i) => { (b as HTMLButtonElement).disabled = s !== 'ask'; b.className = r && r.w !== 'Skipped' ? (got[order.indexOf(i)] === i ? 'hit' : 'miss') : ''; }); t = r ? (r.w === 'Skipped' ? 'Skipped. You can still try it.' : r.w === 'Mono' ? 'Mono. Every sound sat in the middle.' : r.w === 'Swapped' ? 'Left and right are swapped.' : r.w + (r.ok ? ' right. Clear direction.' : ' right. Direction is not clear.')) : s === 'play' ? `Sound ${got.length + 1} of 5` : s === 'ask' ? `Sound ${got.length + 1} of 5: where was it?` : '5 sounds. Tap where you hear each one.'; h = s === 'play' ? '<span>Listen…</span>' : s === 'ask' ? btn('again', 'Play again') : r ? '' : btn('start', 'Start', go) + btn('skip', 'I don’t play games'); }
  q.textContent = t; q.className = 'qs' + (r ? (r.ok === false ? ' bad' : ' ok') : ''); a.innerHTML = r ? end(k, go) + btn('start', r.w === 'Skipped' ? 'Start' : 'Test again') : h || btn('start', 'Start', go);
}
// Final answer from the visitor's own four results, most serious first.
function verdict(): [string, string, string, string, string] {
  const l = res.lr, d = res.dir, b = res.bal;
  if (l.w === 'No sound') return ['bad', 'Check a setting', 'No sound at all. Check the volume and the output first.', '/#fr-nosound', 'See the fix'];
  if (/silent/.test(l.w)) return ['bad', 'May be faulty', `${l.w}. Try the headphones on a second device first.`, 'fr-silent', 'See the fix'];
  if (l.w === 'Swapped' || d.w === 'Swapped') return ['bad', 'Check a setting', 'Left and right are swapped. Check the L and R marks first.', 'fr-swap', 'See the fix'];
  if (d.w === 'Mono' || l.w === 'Same on both') return ['bad', 'Check a setting', 'Both ears play the same sound. This is usually a setting.', 'fr-call', 'See the fix'];
  if (!b.ok) return ['bad', 'May be faulty', `${b.w}. Turn them around to rule out your ears.`, 'flip', 'Turn them around'];
  if (d.ok === false) return ['bad', 'Check a setting', 'Direction was not clear. If 7.1 is on, turn it off and try again.', 'sur', 'Stereo or 7.1'];
  if (d.ok === null) return ['ok', 'Good to use', 'Both ears work and the volume is even.', '', ''];
  return ['ok', 'Ready to play', 'Both ears work, the volume is even and direction is clear.', '', ''];
}
function drawAll() {
  KEYS.forEach(draw); const n = KEYS.filter((k) => res[k]).length; $('[data-cnt]').textContent = n + ' of 4 done';
  for (const k of KEYS) { const e = $(`[data-r=${k}] em`), r = res[k]; e.textContent = r ? r.w : k === next() ? 'Next' : 'Not tested'; e.className = r ? (r.ok === false ? 'bad' : 'ok') : k === next() ? 'nx' : ''; }
  const v = $('.nv'); if (n < 4) { v.className = 'nv'; v.innerHTML = '<b>Final result</b><p>Finish all four tests to see if your headphones are ready.</p>'; } else { const [c, t, p, to, l] = verdict(); v.className = 'nv ' + c; v.innerHTML = `<b>${t}</b><p>${p}</p><div>${to ? `<button type="button" class="go" data-to="${to}">${l}</button>` : ''}<button type="button" data-copy>Copy result</button></div>`; }
  const marks: Record<string, [string, boolean | null] | undefined> = { silent: res.lr && (res.lr.ok || /silent/.test(res.lr.w)) ? [res.lr.ok ? 'Both ears work' : res.lr.w, res.lr.ok] : undefined, swap: res.lr?.w === 'Swapped' || res.dir?.w === 'Swapped' ? ['Swapped', false] : res.lr?.ok ? ['Not swapped', true] : undefined, uneven: res.bal && [res.bal.w, res.bal.ok], bass: res.range && [`Lowest: ${hzt(lo)}`, null], high: res.range && [`Highest: ${hzt(hi)}`, null], call: res.dir?.w === 'Mono' || res.lr?.w === 'Same on both' ? ['Mono', false] : res.dir && res.dir.ok !== null && ['Not mono', true] };
  $$('[data-chip]').forEach((c) => { const m = marks[c.dataset.chip!], d = c.closest('details')!; c.textContent = m ? m[0] : c.dataset.def!; c.className = 'yc ' + (m ? (m[1] === null ? 'mid' : m[1] ? 'ok' : 'bad') : ''); if (m && m[1] === false) { if (!d.dataset.auto) { d.open = true; d.dataset.auto = '1'; } } else if (d.dataset.auto) { d.open = false; delete d.dataset.auto; } });
  const bar = $('[data-ru]'), lab = $('[data-rl]'), x = (f: number) => (Math.log10(f / 20) / 3) * 100; if (res.range) { bar.style.left = x(lo) + '%'; bar.style.width = x(hi) - x(lo) + '%'; lab.textContent = `You heard ${res.range.w}`; } else { bar.style.width = '0'; lab.textContent = 'Run Low and high to see your range'; }
}
function goTo(id: string) { if (id[0] === '/') { location.href = id; return; } const e = document.getElementById(id); if (!e) return; if (e instanceof HTMLDetailsElement) e.open = true; e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }
$('#test').addEventListener('click', async (e) => {
  const t = (e.target as HTMLElement).closest('button'); if (!t) return; const k = t.closest('[id^=t-]')?.id.slice(2) || '', a = t.dataset.a;
  if (t.dataset.reset) { reset(t.dataset.reset); last = next() || 'lr'; drawAll(); }
  else if ('all' in t.dataset) { KEYS.forEach(reset); last = 'lr'; drawAll(); }
  else if (t.dataset.to) goTo(t.dataset.to);
  else if ('copy' in t.dataset) { const x = 'Headphone test: ' + $('.nv b').textContent + '\n' + $$('.nr').map((r) => $('span', r).textContent + ': ' + $('em', r).textContent).join('\n'); try { await navigator.clipboard.writeText(x); t.textContent = 'Copied'; } catch { t.textContent = 'Could not copy'; } setTimeout(() => (t.textContent = 'Copy result'), 1800); }
  else if (t.dataset.i) { got.push(+t.dataset.i); got.length < 5 ? dirAsk() : dirDone(); }
  else if (a === 'start') start(k); else if (a === 'again') dirAsk(); else if (a === 'fix') goTo(res[k].fix!);
  else if (a === 'next') { const n = next()!; last = n; drawAll(); goTo('t-' + n); $(`#t-${n} [data-a=start]`).focus({ preventScroll: true }); }
  else if (a === 'ok') finish('lr', { ok: true, w: 'Works' }); else if (a === 'no') { st.lr = 'wrong'; draw('lr'); } else if (a === 'w') finish('lr', { ok: false, w: t.textContent!, fix: ({ Swapped: 'fr-swap', 'Same on both': 'fr-call', 'No sound': '/#fr-nosound' } as Record<string, string>)[t.textContent!] || 'fr-silent' });
  else if (a === 'mid') { const ok = Math.abs(bal) <= 10; finish('bal', { ok, w: ok ? 'Even' : (bal > 0 ? 'Left' : 'Right') + ' ear is louder', fix: ok ? undefined : 'fr-uneven' }); }
  else if (a === 'skip') { hush('dir'); got = []; finish('dir', { ok: null, w: 'Skipped' }); }
  else if (a === 'gone') gone(); else if (a === 'high') sweep('high');
});
$('#t-bal input').addEventListener('input', (e) => { bal = +(e.target as HTMLInputElement).value; if (pan && ac) pan.pan.setTargetAtTime(bal / 100, ac.currentTime, 0.02); $('#t-bal .bw span').textContent = bal ? `${Math.abs(bal)}% ${bal < 0 ? 'left' : 'right'}` : 'Middle'; });
$('#xvol').addEventListener('input', () => { $('#xvo').textContent = ($('#xvol') as HTMLInputElement).value + '%'; if (main && ac) main.gain.setTargetAtTime(vol(), ac.currentTime, 0.02); });
document.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest<HTMLElement>('[data-open]'); if (a?.dataset.open) ($('#fr-' + a.dataset.open) as HTMLDetailsElement).open = true; });
KEYS.forEach((k) => (st[k] = 'idle')); drawAll();
