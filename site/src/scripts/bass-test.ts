// Bass page: three tests, the subwoofer switch inside its fix, the result panel with a final answer, and the matching fix.
// iPhone: play even when the silent switch is on.
const ses = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (ses) ses.type = 'playback';
import { listen as kinds } from '../data/bass';
type R = { ok: boolean | null; w: string; fix?: string };
const $ = (s: string, r: ParentNode = document) => r.querySelector<HTMLElement>(s)!, $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
// ALL also holds the subwoofer switch test, which does not count towards the result.
const KEYS = ['low', 'rat', 'even'], ALL = [...KEYS, 'ph'], st: Record<string, string> = {}, res: Record<string, R> = {};
const B: [string, string, number][] = [['up', 'Upper bass', 150], ['mid', 'Mid-bass', 80], ['deep', 'Deep bass', 40], ['sub', 'Sub-bass', 25]];
const phone = matchMedia('(pointer:coarse)').matches;
let last = 'low', token = 0, ac: AudioContext | null = null, vg: GainNode | null = null, kill: (() => void) | null = null;
let holding = false, heard: (boolean | undefined)[] = [], bi = 0, hz = 0, ni = -1, kind = '', pk = 0, bad = -1;
const btn = (a: string, t: string, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
const vol = () => (+($('#xvol') as HTMLInputElement).value / 100) * 0.9, lg = (f: number) => Math.log10(f / 20) * 100;
const low = () => { const h = B.filter((_, i) => heard[i]).map((b) => b[2]); return h.length ? Math.min(...h) : 0; };
// Boom check uses notes this speaker can play, once the first test is done.
const notes = () => { const l = res.low ? low() : phone ? 0 : 40; return l && l <= 40 ? [100, 80, 60, 45] : l === 80 ? [150, 120, 100, 80] : [250, 220, 180, 150]; };
/* sound: one tone at a time */
function cut() { token++; kill?.(); kill = null; if (holding) { holding = false; holdBtn(); } }
// Replay the note that buzzed, so people can find the loose part. The button sits in the rattle fix.
function holdBtn() { const b = $('[data-hold]') as HTMLButtonElement; b.hidden = res.rat?.ok !== false; b.textContent = holding ? `Pause ${hz} Hz` : `Play ${hz} Hz again`; }
async function holdNote() { if (holding) return cut(); hush(''); holding = true; holdBtn(); if (await tone(hz, 10)) { holding = false; holdBtn(); } }
function hush(k: string) { cut(); for (const x of ALL) if (x !== k && st[x] !== 'idle' && st[x] !== 'done') { st[x] = 'idle'; if (x === 'low') { heard = []; bi = 0; } if (x === 'rat') hz = 0; draw(x); } }
const wait = (ms: number) => { const me = token; return new Promise<boolean>((r) => setTimeout(() => r(me === token), ms)); };
async function tone(f: number, dur: number, to = f, tick?: (k: number) => void, lv = 1) {
  kill?.(); kill = null; ac ||= new AudioContext(); const a = ac, me = token; await a.resume(); if (me !== token) return false; if (!vg) { vg = a.createGain(); vg.connect(a.destination); } vg.gain.value = vol();
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + 0.08); g.gain.setValueAtTime(lv, t + dur - 0.12); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(vg); o.start(t); o.stop(t + dur);
  const step = () => { if (me !== token) return; tick?.(Math.min(1, (a.currentTime - t) / dur)); if (a.currentTime < t + dur) requestAnimationFrame(step); }; if (tick) step();
  return new Promise<boolean>((r) => { o.onended = () => r(me === token); kill = () => { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, 0.02); try { o.stop(a.currentTime + 0.12); } catch {} r(false); }; });
}
const finish = (k: string, r: R) => { cut(); res[k] = r; st[k] = 'done'; last = k; drawAll(); };
/* tests */
// A beep any speaker can play comes first, so silence later means no bass, not no sound.
async function beep() { st.low = 'beep'; draw('low'); if ((await tone(500, 0.5, 500, undefined, 0.35)) && (await wait(700))) band(); }
async function band() { cut(); st.low = 'play'; draw('low'); if (await tone(B[bi][2], 3)) { st.low = 'ask'; draw('low'); } }
// The test ends at the first silent note: a lower one would only be a buzz, and pushing on strains a small speaker.
async function answer(y: boolean) { cut(); heard[bi] = y; if (++bi < 4 && y) { st.low = 'gap'; draw('low'); if (await wait(350)) band(); return; } const l = low(); finish('low', l ? { ok: l <= 40 ? true : null, w: `Down to ${l} Hz`, fix: l <= 40 ? undefined : 'reach' } : phone ? { ok: null, w: 'Normal for a phone', fix: 'reach' } : { ok: false, w: 'None heard', fix: 'fix-early' }); }
async function rattle() { st.rat = 'play'; draw('rat'); if (await tone(20, 15, 200, (k) => { hz = Math.round(20 * 10 ** k); meter(); })) { hz = 0; finish('rat', { ok: true, w: 'No buzz' }); } }
async function even() { st.even = 'play'; for (const [i, f] of notes().entries()) { ni = i; draw('even'); if (!(await tone(f, 1.5))) return; ni = -1; draw('even'); if (!(await wait(250))) return; } st.even = 'ask'; draw('even'); }
async function phase() { st.ph = 'play'; pk = 0; draw('ph'); let q = 0; if (await tone(80, 20, 80, (k) => { pk = k; $('.pw s').style.width = k * 100 + '%'; const n = Math.min(3, Math.floor(k * 4)); if (n !== q) { q = n; draw('ph'); } })) { st.ph = 'ask'; draw('ph'); } }
function start(k: string) { hush(k); wipe(k); last = k; st[k] = 'play'; drawAll(); k === 'low' ? beep() : k === 'rat' ? rattle() : k === 'even' ? even() : phase(); }
function wipe(k: string) { delete res[k]; if (k === 'low') { heard = []; bi = 0; } if (k === 'rat') hz = 0; if (k === 'even') { ni = bad = -1; kind = ''; } if (k === 'ph') { pk = 0; $('.pw s').style.width = '0'; } }
function reset(k: string) { if ((st[k] !== 'idle' && st[k] !== 'done') || (k === 'rat' && holding)) cut(); wipe(k); st[k] = 'idle'; }
/* screen */
const next = () => KEYS.find((k) => !res[k]), goKey = () => (st[last] !== 'done' ? last : last === 'low' && res.low?.ok === false ? 'low' : next() || '');
function meter() { const c = $('#t-rat'); $('small b', c).textContent = hz ? hz + ' Hz' : res.rat ? 'No buzz' : '15 seconds'; const i = $('.rv i', c); i.style.left = lg(hz || 20) + '%'; i.style.opacity = hz ? '1' : '0'; }
const end = (k: string, go: string) => (res[k].fix ? btn('fix', k === 'low' && res.low.ok === null ? 'Is this normal?' : 'See the fix', k === 'low' && res.low.ok === false ? go : '') : '');
function draw(k: string) {
  const c = $('#t-' + k), s = st[k], r = res[k], go = goKey() === k ? 'go' : ''; c.dataset.s = s;
  if (k === 'low') { const live = s !== 'idle' && s !== 'done', b = B[Math.min(bi, 3)], l = low();
    B.forEach(([id], i) => ($(`[data-b=${id}]`, c).setAttribute('class', live && s !== 'beep' && i === bi ? 'cur' : heard[i] ? 'yes' : heard[i] === false ? 'no' : '')));
    const f = s === 'beep' ? 0 : live ? b[2] : r && l ? l : 0; $('.nd', c).style.transform = `rotate(${150 + 2.4 * lg(f || 20)}deg)`; $('.bz', c).textContent = f ? f + ' Hz' : '';
    $('.xs', c).textContent = r ? (l ? `You hear bass down to ${l} Hz` : phone ? 'Normal for a phone speaker' : 'No bass heard. Try headphones.') : s === 'beep' ? 'First, a short beep' : s === 'play' ? `Playing: ${b[1]}` : s === 'gap' ? 'Next note…' : s === 'ask' ? `Did you hear ${b[1]}?` : 'Ready to test';
    $('.xa', c).innerHTML = r ? end(k, go) + btn('start', 'Test again') : s === 'idle' ? btn('start', 'Start', go) + '<small>A beep, then up to 4 notes, from 150 down to 25 Hz.</small>' : s === 'beep' ? '<small>No beep? Check your volume and output.</small>' : s === 'gap' ? `<small>Note ${bi + 1} of 4</small>` : btn('yes', '✓ Heard it') + btn('no', '✕ Silent') + (s === 'ask' ? btn('again', 'Play again') : '') + `<small>Note ${bi + 1} of 4. A buzz counts as silent.</small>`;
    const e = $('.xh em', c); e.textContent = r ? r.w : 'Not tested'; e.className = r ? (r.ok === false ? 'bad' : 'ok') : ''; return; }
  let t = '', h = '';
  if (k === 'rat') { meter(); t = r ? (r.ok ? (!res.low ? 'No buzz heard.' : low() ? 'No buzz. Your bass is clean.' : 'No buzz, but no deep bass either.') : `Something buzzed ${r.w.toLowerCase().replace('hz', 'Hz')}.`) : s === 'play' ? 'Hear a buzz? Press now.' : 'Bass plays. Listen for a buzz.'; h = s === 'play' ? btn('hit', 'It buzzed', 'go') : ''; }
  if (k === 'even') { const n = notes(); $$('.ev button', c).forEach((b, i) => { (b as HTMLButtonElement).disabled = s !== 'pick'; $('span', b).textContent = n[i] + ' Hz'; b.className = ni === i ? 'on' : bad === i && r ? (kind === 'loud' ? 'loud' : 'gone') : ''; }); t = r ? (r.ok ? 'All four notes are equally loud.' : `The ${parseInt(r.w)} Hz note ${kind === 'loud' ? 'booms' : 'is missing'}.`) : s === 'play' ? 'Listen to all four notes…' : s === 'ask' ? 'Did one note boom?' : s === 'pick' ? (kind === 'loud' ? 'Tap the note that booms.' : 'Tap the missing note.') : '4 notes play. Is one much louder?'; h = s === 'play' ? '<span>Listen…</span>' : s === 'ask' ? btn('even', 'All same') + btn('loud', 'One booms') + btn('gone', 'One missing') : s === 'pick' ? btn('back', 'Back') : ''; }
  if (k === 'ph') { const q = Math.min(3, Math.floor(pk * 4)), at = r ? r.w.includes('180') : s === 'play' && q % 2 === 1; c.classList.toggle('turned', at); t = r ? (r.w === 'No difference' ? 'No difference. Is the subwoofer on?' : r.w + '. It gives you more bass.') : s === 'play' ? (at ? 'Now move it to 180°.' : 'Set the switch to 0°.') : s === 'ask' ? 'Which side is louder?' : 'Find the 0° / 180° switch on the back.'; h = s === 'idle' ? btn('start', 'Start') : s === 'ask' || (s === 'play' && q > 1) ? btn('p0', '0° louder') + btn('p180', '180° louder') + btn('same', 'Same') : s === 'play' ? '<span>Listen…</span>' : ''; }
  const q = $('.qs', c); q.textContent = t; q.className = 'qs' + (r ? (r.ok === false ? ' bad' : ' ok') : ''); $('.qa', c).innerHTML = r ? end(k, go) + btn('start', 'Test again') : h || btn('start', 'Start', go);
}
// Final answer from the visitor's own three results, most serious first.
function verdict(): [string, string, string, string, string] {
  const l = low(); if (!l && phone) return ['ok', 'Normal for a phone', 'Phone speakers are too small for bass. Connect headphones and test again.', 'reach', 'Compare speakers']; if (!l) return ['bad', 'No bass heard', 'If you heard the beep, your speaker is too small for bass. Try headphones.', 'fix-early', 'See the fix'];
  if (!res.rat.ok) return ['bad', 'Fix the rattle', `Something buzzes ${res.rat.w.toLowerCase().replace('hz', 'Hz')}. A loose part is the usual cause.`, res.rat.fix!, 'See the fix'];
  if (!res.even.ok) return ['bad', kind === 'loud' ? 'One note booms' : 'One note is missing', `${res.even.w}. On speakers, the room is often the cause.`, res.even.fix!, 'See the fix'];
  if (l > 40) return ['ok', 'Good, but not deep', `Clean and even down to ${l} Hz. Many small speakers stop here.`, 'reach', 'Is this normal?'];
  return ['ok', 'Deep, clean bass', `You hear down to ${l} Hz, with no rattle and no booming note.`, '', ''];
}
function drawAll() {
  ALL.forEach(draw); const n = KEYS.filter((k) => res[k]).length; $('[data-cnt]').textContent = n + ' of 3 done';
  for (const k of KEYS) { const e = $(`[data-r=${k}] em`), r = res[k]; e.textContent = r ? r.w : k === next() ? 'Next' : 'Not tested'; e.className = r ? (r.ok === false ? 'bad' : 'ok') : k === next() ? 'nx' : ''; }
  const v = $('.nv'); if (n < 3) { v.className = 'nv'; v.innerHTML = '<b>Final result</b><p>Finish all three tests to see how good your bass is.</p>'; } else { const [c, t, p, to, l] = verdict(); v.className = 'nv ' + c; v.innerHTML = `<b>${t}</b><p>${p}</p><div>${to ? `<button type="button" class="go" data-to="${to}">${l}</button>` : ''}<button type="button" data-copy>Copy result</button></div>`; }
  const l = low(), L = res.low, E = res.even, m: Record<string, [string, boolean] | undefined> = { rat: res.rat && [res.rat.w, !!res.rat.ok], boom: E && (kind === 'loud' ? [E.w, false] : ['No boom', true]), dip: E && (kind === 'gone' ? [E.w, false] : ['None missing', true]), thin: res.ph && [res.ph.w, true], quiet: res.ph && [res.ph.w, res.ph.ok !== false], early: L && (l ? [`Lowest: ${l} Hz`, true] : ['None heard', phone]) };
  for (const k of ['rat', 'boom', 'dip', 'thin', 'quiet', 'early']) { const d = $('#fix-' + k) as HTMLDetailsElement, e = $('[data-fix-st]', d), x = m[k], w = !!x && !x[1]; e.textContent = x ? x[0] : 'Not tested'; e.className = x ? (w ? 'bs-warn' : 'bs-ok') : ''; d.classList.toggle('mine', w); if (w) { if (!d.dataset.auto) { d.open = true; d.dataset.auto = '1'; } } else if (d.dataset.auto) { d.open = false; delete d.dataset.auto; } }
  holdBtn(); listen();
  $$('.mu [data-f]').forEach((d) => { const e = $('em', d), hit = +d.dataset.f! >= l && !!l; e.textContent = !L ? 'Not tested' : hit ? 'You hear it' : 'Likely missing'; e.className = !L ? '' : hit ? 'bs-ok' : 'bs-warn'; });
}
// “What are you listening on?”: compares the first test with what that kind of speaker should play.
let on = '';
function listen() {
  $$('[data-ls]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ls === on))); const d = kinds.find((x) => x[0] === on); $('.lr').hidden = !d; if (!d) return;
  const [k, , max, usual, advice, fix] = d, l = low(), done = !!res.low, good = max === 999 || (!!l && l <= max), a = $('.lsay a') as HTMLAnchorElement;
  $$('.lt i').forEach((e) => { const f = +e.dataset.n!, y = e.parentElement!.dataset.row === 'y'; e.className = y ? (!done ? '' : l && f >= l ? 'on' : 'off') : max !== 999 && f >= max ? 'on' : 'off'; });
  $('.lsay').className = 'lsay' + (done ? (good ? ' ok' : ' bad') : ''); $('.lsay b').textContent = !done ? 'Not tested yet' : good ? 'Normal' : 'Something may be wrong'; $('.lsay p').textContent = done && !good ? advice : done && l && (k === 'phone' || (k === 'laptop' && l < 150)) ? 'That is more bass than most. If a deep note sounded like a buzz, count it as Silent.' : usual;
  a.hidden = done && good; a.textContent = done ? 'See the fix' : 'Run the first test'; a.href = done && fix ? '#' + fix : '#test';
}
function goTo(id: string) { const e = document.getElementById(id); if (!e) return; if (e instanceof HTMLDetailsElement) e.open = true; e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }
const onClick = async (e: Event) => {
  const t = (e.target as HTMLElement).closest('button'); if (!t) return; const k = t.closest('[id^=t-]')?.id.slice(2) || '', a = t.dataset.a;
  if (t.dataset.reset) { reset(t.dataset.reset); last = next() || 'low'; drawAll(); }
  else if ('all' in t.dataset) { ALL.forEach(reset); last = 'low'; drawAll(); }
  else if (t.dataset.to) goTo(t.dataset.to);
  else if ('copy' in t.dataset) { const x = 'Bass test: ' + $('.nv b').textContent + '\n' + $$('.nr').map((r) => $('span', r).textContent + ': ' + $('em', r).textContent).join('\n'); try { await navigator.clipboard.writeText(x); t.textContent = 'Copied'; } catch { t.textContent = 'Could not copy'; } setTimeout(() => (t.textContent = 'Copy result'), 1800); }
  else if (t.dataset.n) { bad = +t.dataset.n; finish('even', { ok: false, w: `${notes()[bad]} Hz ${kind === 'loud' ? 'booms' : 'is missing'}`, fix: kind === 'loud' ? 'fix-boom' : 'fix-dip' }); }
  else if (a === 'start') start(k); else if (a === 'fix') goTo(res[k].fix!);
  else if (a === 'yes' || a === 'no') answer(a === 'yes'); else if (a === 'again') band();
  else if (a === 'hit') { hz = Math.max(20, Math.round(hz * 0.94)); finish('rat', { ok: false, w: `Near ${hz} Hz`, fix: 'fix-rat' }); }
  else if (a === 'even') { kind = ''; finish('even', { ok: true, w: 'Even' }); } else if (a === 'loud' || a === 'gone') { kind = a; st.even = 'pick'; draw('even'); } else if (a === 'back') { kind = ''; st.even = 'ask'; draw('even'); }
  else if (a === 'p0' || a === 'p180') finish('ph', { ok: true, w: a === 'p0' ? 'Keep 0°' : 'Keep 180°' }); else if (a === 'same') finish('ph', { ok: false, w: 'No difference', fix: 'fix-quiet' });
};
$('#test').addEventListener('click', onClick); $('#t-ph').addEventListener('click', onClick);
$$('[data-ls]').forEach((b) => b.addEventListener('click', () => { on = b.dataset.ls!; listen(); }));
// Closing a fix stops its sound.
$('#fix-thin').addEventListener('toggle', (e) => { if (!(e.target as HTMLDetailsElement).open && st.ph !== 'done' && st.ph !== 'idle') { reset('ph'); draw('ph'); } });
$('#fix-rat').addEventListener('toggle', (e) => { if (!(e.target as HTMLDetailsElement).open && holding) cut(); });
$('[data-hold]').addEventListener('click', holdNote);
// Leaving the tab stops the sound. The first test keeps its place and offers Play again.
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (holding) cut(); if (st.low === 'play' || st.low === 'gap') { cut(); st.low = 'ask'; draw('low'); } for (const k of ALL) if (st[k] === 'play' || st[k] === 'beep') { reset(k); drawAll(); } });
$('#xvol').addEventListener('input', () => { $('#xvo').textContent = ($('#xvol') as HTMLInputElement).value + '%'; if (vg && ac) vg.gain.setTargetAtTime(vol(), ac.currentTime, 0.02); });
document.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#fix-"]'); if (a) (document.querySelector(a.hash) as HTMLDetailsElement).open = true; });
ALL.forEach((k) => (st[k] = 'idle')); drawAll();
