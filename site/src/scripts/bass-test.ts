// Bass page: any note from 20 to 200 Hz, three small tests, the subwoofer switch inside its fix, the result panel with a final answer, and the matching fix.
// iPhone: play even when the silent switch is on.
const ses = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (ses) ses.type = 'playback';
import { listen as kinds } from '../data/bass';
type R = { ok: boolean | null; w: string; fix?: string };
const $ = (s: string, r: ParentNode = document) => r.querySelector<HTMLElement>(s)!, $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
// ALL also holds the subwoofer switch test, which does not count towards the result.
const KEYS = ['low', 'rat', 'even', 'beat'], ALL = [...KEYS, 'sw', 'ph'], st: Record<string, string> = {}, res: Record<string, R> = {};
const B: [string, string, number][] = [['up', 'Upper bass', 150], ['mid', 'Mid-bass', 80], ['deep', 'Deep bass', 40], ['sub', 'Sub-bass', 25]];
const phone = matchMedia('(pointer:coarse)').matches;
let last = 'low', token = 0, ac: AudioContext | null = null, vg: GainNode | null = null, kill: (() => void) | null = null;
let holding = false, pn = 0, osc: OscillatorNode | null = null, fq = 80, said = '', half = 0, step = -1, mode = '', sf = 0, hz = 0, ni = -1, kind = '', pk = 0, bad = -1;
const btn = (a: string, t: string, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
const vol = () => (+($('#xvol') as HTMLInputElement).value / 100) * 0.9, lg = (f: number) => Math.log10(f / 20) * 100;
// Answers for the notes played so far: Hz -> heard or silent.
const H = new Map<number, boolean>(), low = () => { const h = [...H].filter((x) => x[1]).map((x) => x[0]); return h.length ? Math.min(...h) : 0; };
// One Yes is not the lowest note yet. Done means a silent note was found close below it, or 25 Hz was heard. Otherwise: which note to try next.
function plan(): { done: boolean; next: number } {
  const l = low(), s = Math.max(0, ...[...H].filter((x) => !x[1] && (!l || x[0] < l)).map((x) => x[0]));
  if (!l) return { done: s >= 150, next: [25, 40, 80, 150].find((f) => f > s) || 0 };
  return { done: l <= 25 || s >= l * 0.47, next: s ? Math.round(Math.sqrt(l * s)) : B.map((b) => b[2]).find((f) => f < l) || 0 };
}
// Boom check uses notes this speaker can play, once the first test is done.
const notes = () => { const l = low() || (res.low || phone ? 0 : 40); return l && l <= 40 ? [100, 80, 60, 45] : l && l <= 80 ? [150, 120, 100, 80] : [250, 220, 180, 150]; };
/* sound: one tone at a time */
function cut() { token++; kill?.(); kill = osc = null; if (pn) { pn = 0; noteBtns(); } if (holding) { holding = false; holdBtn(); } }
// Replay the note that buzzed, so people can find the loose part. The button sits in the rattle fix.
function holdBtn() { const b = $('[data-hold]') as HTMLButtonElement; b.hidden = res.rat?.ok !== false; b.textContent = holding ? `Pause ${hz} Hz` : `Play ${hz} Hz again`; }
async function holdNote() { if (holding) return cut(); hush(''); holding = true; holdBtn(); if (await tone(hz, 10)) { holding = false; holdBtn(); } }
// Notes under “What are you listening on?”: tap to play one for 3 seconds, tap again to pause.
function noteBtns() { $$('[data-note]').forEach((b) => { const f = +b.dataset.note!, p = pn === f, h = H.get(f); b.setAttribute('aria-pressed', String(p)); b.className = h ? 'on' : ''; $('small', b).textContent = p ? 'Playing' : h ? 'Heard' : h === false ? 'Silent' : 'Play'; }); }
async function playNote(f: number) { if (pn === f) return cut(); hush(''); pn = f; noteBtns(); if (await tone(f, 3)) { pn = 0; noteBtns(); } }
function hush(k: string) { cut(); for (const x of ALL) if (x !== k && st[x] !== 'idle' && st[x] !== 'done') { st[x] = res[x] ? 'done' : 'idle'; if (x === 'rat') hz = 0; if (x === 'sw') sf = 0; if (x === 'beat') step = -1; draw(x); } }
const wait = (ms: number) => { const me = token; return new Promise<boolean>((r) => setTimeout(() => r(me === token), ms)); };
let sync = () => {}; // sets the note on screen from the sound's own clock
async function tone(f: number, dur: number, to = f, tick?: (k: number) => void, lv = 1) {
  kill?.(); kill = null; ac ||= new AudioContext(); const a = ac, me = token; await a.resume(); if (me !== token) return false; if (!vg) { vg = a.createGain(); vg.connect(a.destination); } vg.gain.value = vol();
  const o = (osc = a.createOscillator()), g = a.createGain(), t = a.currentTime; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + 0.08); g.gain.setValueAtTime(lv, t + dur - 0.12); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(vg); o.start(t); o.stop(t + dur);
  sync = () => { if (me === token) tick?.(Math.min(1, (a.currentTime - t) / dur)); }; const step = () => { if (me !== token) return; sync(); if (a.currentTime < t + dur) requestAnimationFrame(step); }; if (tick) step();
  return new Promise<boolean>((r) => { o.onended = () => r(me === token); kill = () => { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, 0.02); try { o.stop(a.currentTime + 0.12); } catch {} r(false); }; });
}
const finish = (k: string, r: R) => { cut(); res[k] = r; st[k] = 'done'; last = k; drawAll(); };
/* tests */
// Any note: plays only the note chosen, for up to 30 seconds, and never moves by itself.
async function playLow(f: number) { hush('low'); cut(); fq = f; last = 'low'; st.low = 'play'; drawAll(); let was = f; if (await tone(f, 30, f, () => { if (fq !== was && osc && ac) { was = fq; osc.frequency.setTargetAtTime(fq, ac.currentTime, 0.02); } })) pause(); }
function pause() { cut(); st.low = res.low ? 'done' : 'idle'; drawAll(); }
const tap = (f: number) => (st.low === 'play' && fq === f ? pause() : playLow(f));
// Dragging changes the note that is playing, without a new start.
function move(f: number) { f = Math.min(200, Math.max(20, Math.round(f))); if (st.low !== 'play') return void playLow(f); if (f === fq) return; fq = f; if (osc && ac) osc.frequency.setTargetAtTime(f, ac.currentTime, 0.02); draw('low'); }
function answer(y: boolean) {
  const f = fq; H.set(f, y); const l = low(), p = plan();
  if (!p.done) { said = y ? `You hear ${f} Hz. Try ${p.next} Hz next.` : `${f} Hz is silent. Try ${p.next} Hz.`; delete res.low; cut(); st.low = 'idle'; drawAll(); return; }
  lowDone();
}
function lowDone() {
  const l = low(); finish('low', l ? { ok: l <= 40 ? true : null, w: `Down to ${l} Hz`, fix: l <= 40 ? undefined : 'reach' } : phone ? { ok: null, w: 'Normal for a phone', fix: 'reach' } : { ok: false, w: 'None heard', fix: 'fix-early' });
}
// Beat test: the same short tune with bass, then without it.
async function beat() {
  st.beat = 'play'; ac ||= new AudioContext(); const a = ac, me = token; await a.resume(); if (me !== token) return; if (!vg) { vg = a.createGain(); vg.connect(a.destination); } vg.gain.value = vol();
  const on: [OscillatorNode, GainNode][] = []; kill = () => on.forEach(([o, g]) => { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, 0.02); try { o.stop(a.currentTime + 0.12); } catch {} });
  const hit = (type: OscillatorType, f: number, d: number, lv: number) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + 0.01; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + d / 4); g.gain.setValueAtTime(lv, t + d * 0.7); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(vg!); o.start(t); o.stop(t + d); on.push([o, g]); };
  for (half = 0; half < 2; half++) for (let i = 0; i < 16; i++) { step = i % 8; hit('triangle', [392, 494, 587, 494, 440, 523, 659, 523][step], 0.22, 0.16); if (!half) { if (i % 4 === 0) hit('sine', 62, 0.24, 0.8); hit('sine', step < 4 ? 49 : 55, 0.26, 0.45); } draw('beat'); if (!(await wait(280))) return; }
  step = -1; half = 0; st.beat = 'ask'; draw('beat');
}
// Bass sweep, down: the sound slides from 200 to 20 Hz. Reaction time (about 0.4 s) is allowed for.
async function sweepDown() { hush('sw'); cut(); last = 'low'; st.sw = 'play'; sf = 200; said = ''; drawAll(); if (await tone(200, 24, 20, (k) => { sf = Math.round(200 * 0.1 ** k); meter(); })) { st.sw = 'ask'; sf = 20; draw('sw'); } }
function sweepSave(l: number) { st.sw = 'idle'; sf = 0; H.clear(); if (l) { for (const b of B) if (b[2] >= l) H.set(b[2], true); H.set(l, true); if (l > 20) H.set(l - 1, false); fq = l; } else H.set(200, false); lowDone(); }
const way = () => mode || (res.low && !res.rat ? 'up' : 'down');
async function rattle() { st.rat = 'play'; draw('rat'); if (await tone(20, 15, 200, (k) => { hz = Math.round(20 * 10 ** k); meter(); })) { hz = 0; finish('rat', { ok: true, w: 'No buzz' }); } }
async function even() { st.even = 'play'; for (const [i, f] of notes().entries()) { ni = i; draw('even'); if (!(await tone(f, 1.5))) return; ni = -1; draw('even'); if (!(await wait(250))) return; } st.even = 'ask'; draw('even'); }
async function phase() { st.ph = 'play'; pk = 0; draw('ph'); let q = 0; if (await tone(80, 20, 80, (k) => { pk = k; $('.pw s').style.width = k * 100 + '%'; const n = Math.min(3, Math.floor(k * 4)); if (n !== q) { q = n; draw('ph'); } })) { st.ph = 'ask'; draw('ph'); } }
function start(k: string) { hush(k); wipe(k); last = k; st[k] = 'play'; drawAll(); k === 'beat' ? beat() : k === 'rat' ? rattle() : k === 'even' ? even() : phase(); }
function wipe(k: string) { delete res[k]; if (k === 'low') { H.clear(); fq = 80; said = ''; } if (k === 'rat') hz = 0; if (k === 'beat') { step = -1; half = 0; } if (k === 'even') { ni = bad = -1; kind = ''; } if (k === 'ph') { pk = 0; $('.pw s').style.width = '0'; } }
function reset(k: string) { if ((st[k] !== 'idle' && st[k] !== 'done') || (k === 'rat' && holding)) cut(); wipe(k); st[k] = 'idle'; }
/* screen */
const next = () => KEYS.find((k) => !res[k]), goKey = () => (st.sw === 'play' || st.sw === 'ask' ? 'rat' : st[last] !== 'done' ? last : last === 'low' && res.low?.ok === false ? 'low' : next() || '');
function meter() {
  const c = $('#t-rat'), dn = way() === 'down', play = (dn ? st.sw : st.rat) !== 'idle' && (dn ? st.sw : st.rat) !== 'done', f = dn ? (play ? sf : low()) : hz, x = f ? lg(f) : -1;
  $('.sf', c).textContent = f ? f + ' Hz' : dn ? '200 → 20 Hz' : res.rat ? 'No buzz' : '20 → 200 Hz';
  const all = !dn && !!res.rat?.ok; $$('.bars i', c).forEach((e, i) => { const p = i * 2.5; e.className = all || (f && (dn ? p >= x - 0.6 : p <= x + 0.6)) ? 'on' : ''; }); const u = $('.bars u', c); u.style.left = Math.max(0, x) + '%'; u.style.opacity = f ? '1' : '0'; u.className = !play && !dn && res.rat && !res.rat.ok ? 'bad' : '';
}
function drawSweep() {
  const c = $('#t-rat'), dn = way() === 'down', s = dn ? st.sw : st.rat, r = dn ? res.low : res.rat, live = s === 'play' || s === 'ask', go = goKey() === 'rat' && !dn ? 'go' : ''; c.dataset.s = live ? 'play' : 'idle'; meter();
  $$('[data-mode]', c).forEach((b) => { b.setAttribute('aria-pressed', String((b.dataset.mode === 'down') === dn)); const d = b.dataset.mode === 'down', e = $('em', b); e.textContent = d ? (res.low ? (low() ? 'Down to ' + low() + ' Hz' : phone ? 'Normal for a phone' : 'No bass heard') : '200 → 20 Hz') : res.rat ? (res.rat.ok ? 'No buzz' : res.rat.w.replace('hz', 'Hz')) : '20 → 200 Hz'; e.className = (d ? res.low : res.rat) ? ((d ? res.low.ok : res.rat.ok) === false ? 'bad' : 'ok') : ''; });
  const t = s === 'ask' ? 'Do you still hear 20 Hz?' : s === 'play' ? (dn ? 'Can you still hear it?' : 'Hear a buzz? Press now.') : dn ? (r ? (low() ? `You hear bass down to ${low()} Hz.` : phone ? 'Normal for a phone.' : 'No bass heard.') : said.startsWith('Press') ? said : 'Press when the sound disappears.') : r ? (r.ok ? (!res.low ? 'No buzz heard.' : low() ? 'No buzz. Your bass is clean.' : 'No buzz, but no deep bass either.') : `Something buzzed ${r.w.toLowerCase().replace('hz', 'Hz')}.`) : 'Press when something buzzes.';
  const q = $('.qs', c); q.textContent = t; q.className = 'qs' + (!live && r ? (r.ok === false ? ' bad' : ' ok') : '');
  $('.qa', c).innerHTML = s === 'ask' ? btn('yes', 'Yes') + btn('no', 'No') : s === 'play' ? btn('hit', dn ? 'It went silent' : 'It buzzed', 'go') : (r && !dn ? end('rat', go) : r && !res.rat ? btn('rattle', 'Find rattles', r.ok === false ? '' : 'go') : '') + (r ? '' : btn('start', 'Start', go));
}
const end = (k: string, go: string) => (res[k].fix ? btn('fix', res[k].ok === null ? 'Is this normal?' : 'See the fix', k === 'low' && res.low.ok === false ? go : '') : '');
function draw(k: string) {
  if (k === 'rat' || k === 'sw') return drawSweep();
  const c = $('#t-' + k), s = st[k], r = res[k], go = goKey() === k ? 'go' : ''; c.dataset.s = s;
  if (k === 'low') { const live = s === 'play', l = low(), i = fq >= 100 ? 0 : fq >= 60 ? 1 : fq >= 30 ? 2 : 3, nx = H.size && !r ? plan().next : 0;
    $('.bz b', c).textContent = String(fq); $('.bnm', c).textContent = B[i][1]; $('[data-pd]', c).textContent = (1000 / fq).toFixed(1) + ' ms'; $('[data-wl]', c).textContent = (343 / fq).toFixed(1) + ' m';
    const x = $('#xhz') as HTMLInputElement; if (Math.round(20 * 10 ** (+x.value / 1000)) !== fq) x.value = String(lg(fq) * 10); x.setAttribute('aria-valuetext', fq + ' Hz'); $('.btr u', c).style.left = lg(fq) + '%'; $$('.btr i', c).forEach((e, n) => e.classList.toggle('on', n === 3 - i));
    $$('.btk button', c).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.f! === fq)));
    $$('.nt button').forEach((b) => { const f = +b.dataset.f!, p = live && f === fq, h = H.get(f), w = $('[data-w]', b); b.setAttribute('aria-pressed', String(p)); w.textContent = p ? 'Playing' : h ? 'Heard' : h === false ? 'Silent' : f === nx ? 'Next' : 'Play'; w.className = h === false && !p ? 'no' : h || f === nx ? 'yes' : ''; });
    $('.xs', c).textContent = live ? `Can you hear ${fq} Hz?` : r ? (l ? `You hear bass down to ${l} Hz` : phone ? 'Normal for a phone speaker' : 'No bass heard. Check your volume.') : said || 'Pick a note, then press Start';
    $('.xa', c).innerHTML = live ? btn('yes', 'Yes') + btn('no', 'No') + btn('pause', 'Pause') : (r ? end(k, go) : '') + btn('start', 'Start', r?.ok === false ? '' : go);
    const e = $('.xh em', c); e.textContent = r ? r.w : l ? `${l} Hz so far` : 'Not tested'; e.className = r ? (r.ok === false ? 'bad' : 'ok') : ''; return; }
  let t = '', h = '';
  if (k === 'even') { const n = notes(); $$('.ev button', c).forEach((b, i) => { (b as HTMLButtonElement).disabled = s !== 'pick'; $('span', b).textContent = n[i] + ' Hz'; b.className = ni === i ? 'on' : bad === i && r ? (kind === 'loud' ? 'loud' : 'gone') : ''; }); t = r ? (r.ok ? 'All four notes are equally loud.' : `The ${parseInt(r.w)} Hz note ${kind === 'loud' ? 'booms' : 'is missing'}.`) : s === 'play' ? (ni >= 0 ? `Note ${ni + 1} of 4: ${n[ni]} Hz` : 'Listen to all four notes…') : s === 'ask' ? 'Did one note boom?' : s === 'pick' ? (kind === 'loud' ? 'Tap the note that booms.' : 'Tap the missing note.') : '4 bass notes, from higher to deeper. Is one much louder?'; h = s === 'play' ? '<span>Listen…</span>' : s === 'ask' ? btn('even', 'All same') + btn('loud', 'One booms') + btn('gone', 'One missing') : s === 'pick' ? btn('back', 'Back') : ''; }
  if (k === 'beat') { $$('.bt i', c).forEach((e, i) => { const off = i > 7 && s === 'play' && half === 1; e.className = off ? 'off' : i % 8 === step ? 'on' : ''; }); t = r ? (r.ok ? 'You hear the bass in music.' : r.ok === null ? 'Small speakers leave the bass out.' : 'The bass is missing.') : s === 'play' ? (half ? 'Now without bass' : 'First, with bass') : s === 'ask' ? 'Did you hear a clear difference?' : 'A tune plays with bass, then without.'; h = s === 'play' ? '<span>Listen…</span>' : s === 'ask' ? btn('diff', 'Yes') + btn('nodiff', 'No') : ''; }
  if (k === 'ph') { const q = Math.min(3, Math.floor(pk * 4)), at = r ? r.w.includes('180') : s === 'play' && q % 2 === 1; c.classList.toggle('turned', at); t = r ? (r.w === 'No difference' ? 'No difference. Is the subwoofer on?' : r.w + '. It gives you more bass.') : s === 'play' ? (at ? 'Now move it to 180°.' : 'Set the switch to 0°.') : s === 'ask' ? 'Which side is louder?' : 'Find the 0° / 180° switch on the back.'; h = s === 'idle' ? btn('start', 'Start') : s === 'ask' || (s === 'play' && q > 1) ? btn('p0', '0° louder') + btn('p180', '180° louder') + btn('same', 'Same') : s === 'play' ? '<span>Listen…</span>' : ''; }
  const q = $('.qs', c); q.textContent = t; q.className = 'qs' + (r ? (r.ok === false ? ' bad' : ' ok') : ''); $('.qa', c).innerHTML = r ? end(k, go) : h || btn('start', 'Start', go);
}
// Final answer from the visitor's own four results, most serious first.
function verdict(): [string, string, string, string, string] {
  const l = low(); if (!l && phone) return ['ok', 'Normal for a phone', 'Phone speakers are too small for bass. Connect headphones and test again.', 'reach', 'Compare speakers']; if (!l) return ['bad', 'No bass heard', 'Check your volume first. Many small speakers can’t play bass, so try headphones too.', 'fix-early', 'See the fix'];
  if (!res.rat.ok) return ['bad', 'Fix the rattle', `Something buzzes ${res.rat.w.toLowerCase().replace('hz', 'Hz')}. A loose part is the usual cause.`, res.rat.fix!, 'See the fix'];
  if (!res.even.ok) return ['bad', kind === 'loud' ? 'One note booms' : 'One note is missing', `${res.even.w}. On speakers, the room is often the cause.`, res.even.fix!, 'See the fix'];
  if (res.beat.ok === false) return ['bad', 'Bass missing in music', `You hear single notes down to ${l} Hz, but not the bass in a tune. Check your EQ and bass setting.`, 'fix-early', 'See the fix'];
  if (l > 40) return ['ok', 'Good, but not deep', `Clean and even down to ${l} Hz. Many small speakers stop here.`, 'reach', 'Is this normal?'];
  return ['ok', 'Deep, clean bass', `You hear down to ${l} Hz, with no rattle and no booming note.`, '', ''];
}
function drawAll() {
  ALL.forEach(draw); const n = KEYS.filter((k) => res[k]).length; $('[data-cnt]').textContent = n + ' of 4 done';
  for (const k of KEYS) { const e = $(`[data-r=${k}] em`), r = res[k]; e.textContent = r ? r.w : k === 'low' && low() ? `${low()} Hz so far` : k === next() ? 'Next' : 'Not tested'; e.className = r ? (r.ok === false ? 'bad' : 'ok') : k === next() ? 'nx' : ''; }
  const v = $('.nv'); if (n < 4) { v.className = 'nv'; v.innerHTML = '<div><b>Final result</b><p>Finish all four tests to see how good your bass is.</p></div>'; } else { const [c, t, p, to, l] = verdict(); v.className = 'nv ' + c; v.innerHTML = `<div><b>${t}</b><p>${p}</p></div>${to ? `<button type="button" class="go" data-to="${to}">${l}</button>` : ''}<button type="button" data-copy>Copy result</button>`; }
  const l = low(), L = res.low, E = res.even, m: Record<string, [string, boolean] | undefined> = { rat: res.rat && [res.rat.w, !!res.rat.ok], boom: E && (kind === 'loud' ? [E.w, false] : ['No boom', true]), dip: E && (kind === 'gone' ? [E.w, false] : ['None missing', true]), thin: res.ph && [res.ph.w, true], quiet: res.ph && [res.ph.w, res.ph.ok !== false], early: res.beat?.ok === false ? ['Missing in music', false] : L && (l ? [`Lowest: ${l} Hz`, true] : ['None heard', phone]) };
  for (const k of ['rat', 'boom', 'dip', 'thin', 'quiet', 'early']) { const d = $('#fix-' + k) as HTMLDetailsElement, e = $('[data-fix-st]', d), x = m[k], w = !!x && !x[1]; e.textContent = x ? x[0] : 'Not tested'; e.className = x ? (w ? 'bs-warn' : 'bs-ok') : ''; d.classList.toggle('mine', w); if (w) { if (!d.dataset.auto) { d.open = true; d.dataset.auto = '1'; } } else if (d.dataset.auto) { d.open = false; delete d.dataset.auto; } }
  holdBtn(); listen();
  $$('.mu [data-f]').forEach((d) => { const e = $('em', d), hit = +d.dataset.f! >= l && !!l; e.textContent = !L ? 'Not tested' : hit ? 'Full sound' : 'Sounds thin'; e.className = !L ? '' : hit ? 'bs-ok' : 'bs-warn'; });
}
// “What are you listening on?”: compares the first test with what that kind of speaker should play.
let on = '';
function listen() {
  $$('[data-ls]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ls === on))); const d = kinds.find((x) => x[0] === on); $('.lr').hidden = !d; if (!d) return;
  const [k, , max, usual, advice, fix] = d, l = low(), done = !!res.low, good = max === 999 || (!!l && l <= max), a = $('.lsay a') as HTMLAnchorElement;
  noteBtns();
  $('.lsay').className = 'lsay' + (done ? (good ? ' ok' : ' bad') : ''); $('.lsay b').textContent = !done ? 'Not tested yet' : good ? 'Normal' : 'Something may be wrong'; $('.lsay p').textContent = done && !good ? advice : done && l && (k === 'phone' || (k === 'laptop' && l < 150)) ? 'That is more bass than most. If a deep note sounded like a buzz, count it as Silent.' : usual;
  a.hidden = done && good; a.textContent = done ? 'See the fix' : 'Run the first test'; a.href = done && fix ? '#' + fix : '#test';
}
function goTo(id: string) { const e = document.getElementById(id); if (!e) return; if (e instanceof HTMLDetailsElement) e.open = true; e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }
let began = 0; // a double-click on Start must not count as an answer
const onClick = async (e: Event) => {
  const t = (e.target as HTMLElement).closest('button'); if (!t) return; const k = t.closest('[id^=t-]')?.id.slice(2) || '', a = t.dataset.a;
  if (['yes', 'no', 'hit', 'pause'].includes(a!) && performance.now() - began < 500) return; if (a === 'start' || a === 'rattle' || t.dataset.f) began = performance.now(); if (a === 'hit') sync();
  if (t.dataset.reset) { reset(t.dataset.reset); if (k === 'rat') { reset('sw'); sf = 0; if (way() === 'down') reset('low'); mode = ''; } last = next() || 'low'; drawAll(); }
  else if ('all' in t.dataset) { ALL.forEach(reset); last = 'low'; mode = ''; sf = 0; drawAll(); }
  else if (t.dataset.to) goTo(t.dataset.to);
  else if ('copy' in t.dataset) { const x = 'Bass test: ' + $('.nv b').textContent + '\n' + $$('.nr').map((r) => $('span', r).textContent + ': ' + $('em', r).textContent).join('\n'); try { await navigator.clipboard.writeText(x); t.textContent = 'Copied'; } catch { t.textContent = 'Could not copy'; } setTimeout(() => (t.textContent = 'Copy result'), 1800); }
  else if (t.dataset.n) { bad = +t.dataset.n; finish('even', { ok: false, w: `${notes()[bad]} Hz ${kind === 'loud' ? 'booms' : 'is missing'}`, fix: kind === 'loud' ? 'fix-boom' : 'fix-dip' }); }
  else if (t.dataset.mode) { if (t.dataset.mode !== way()) { if (st.sw !== 'idle') { cut(); st.sw = 'idle'; sf = 0; } if (st.rat === 'play') reset('rat'); mode = t.dataset.mode; drawAll(); } }
  else if (a === 'rattle') { mode = 'up'; start('rat'); }
  else if (k === 'rat' && way() === 'down' && a) { const f = sf; if (a === 'start') { mode = 'down'; sweepDown(); } else if (a === 'hit') sweepSave(f > 165 ? 0 : Math.min(200, Math.round(f * 1.04))); else if (a === 'yes') sweepSave(20); else { cut(); st.sw = 'idle'; sf = 0; said = 'Press as soon as it disappears.'; drawAll(); } }
  else if (t.dataset.f) tap(+t.dataset.f); else if (t.dataset.d) move(fq + +t.dataset.d); else if (a === 'pause') pause();
  else if (a === 'start') if (k === 'rat') { mode = 'up'; start(k); } else k === 'low' ? playLow(fq) : start(k); else if (a === 'fix') goTo(res[k].fix!);
  else if (a === 'yes' || a === 'no') answer(a === 'yes');
  else if (a === 'hit') { hz = Math.max(20, Math.round(hz * 0.94)); finish('rat', { ok: false, w: `Near ${hz} Hz`, fix: 'fix-rat' }); }
  else if (a === 'even') { kind = ''; finish('even', { ok: true, w: 'Even' }); } else if (a === 'loud' || a === 'gone') { kind = a; st.even = 'pick'; draw('even'); } else if (a === 'back') { kind = ''; st.even = 'ask'; draw('even'); }
  else if (a === 'diff') finish('beat', { ok: true, w: 'Bass heard' }); else if (a === 'nodiff') { const small = phone || low() > 80; finish('beat', { ok: small ? null : false, w: 'No difference', fix: small ? 'reach' : 'fix-early' }); }
  else if (a === 'p0' || a === 'p180') finish('ph', { ok: true, w: a === 'p0' ? 'Keep 0°' : 'Keep 180°' }); else if (a === 'same') finish('ph', { ok: false, w: 'No difference', fix: 'fix-quiet' });
};
$('#test').addEventListener('click', onClick); $('#t-ph').addEventListener('click', onClick);
$$('[data-note]').forEach((b) => b.addEventListener('click', () => playNote(+b.dataset.note!)));
$$('[data-ls]').forEach((b) => b.addEventListener('click', () => { on = b.dataset.ls!; listen(); }));
// Closing a fix stops its sound.
$('#fix-thin').addEventListener('toggle', (e) => { if (!(e.target as HTMLDetailsElement).open && st.ph !== 'done' && st.ph !== 'idle') { reset('ph'); draw('ph'); } });
$('#fix-rat').addEventListener('toggle', (e) => { if (!(e.target as HTMLDetailsElement).open && holding) cut(); });
$('[data-hold]').addEventListener('click', holdNote);
// Leaving the tab stops the sound. Answers stay.
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (holding || pn) cut(); if (st.low === 'play') pause(); for (const k of ALL) if (st[k] === 'play') { reset(k); drawAll(); } });
$('#xhz').addEventListener('input', (e) => move(20 * 10 ** (+(e.target as HTMLInputElement).value / 1000)));
$('#xvol').addEventListener('input', () => { $('#xvo').textContent = ($('#xvol') as HTMLInputElement).value + '%'; if (vg && ac) vg.gain.setTargetAtTime(vol(), ac.currentTime, 0.02); });
document.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#fix-"]'); if (a) (document.querySelector(a.hash) as HTMLDetailsElement).open = true; });
ALL.forEach((k) => (st[k] = 'idle')); drawAll();
