// Speaker page: four tests, one sound at a time, results in the panel and in the fix list.
import { cardHTML, resultHTML, hz, TONES, START, KEYS, type Res } from './speaker-cards';

type Play = { f?: number; to?: number; dur: number; pan?: number; invert?: boolean; noise?: number };
const pg = document.querySelector<HTMLElement>('.pg')!;
const hosts = [...pg.querySelectorAll<HTMLElement>('[data-t]')];
const res: Res = {};
const marks: Record<string, Record<string, 'you' | 'none'>> = {};
const volume = () => pg.querySelector<HTMLInputElement>('input[type=range]')!;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- sound ---------- */
let ac: AudioContext | null = null, timers: number[] = [], owner: (() => void) | null = null;
let flip: GainNode | null = null, osc: OscillatorNode | null = null;

function quiet() {
  timers.forEach(clearTimeout); timers = []; osc = null; flip = null;
  if (ac) { ac.close(); ac = null; }
  if (owner) { const o = owner; owner = null; o(); }
}

// `end` runs when the sound stops for any reason; `next` runs instead when it finishes by itself.
function sound(p: Play, end: () => void, next?: () => void) {
  quiet(); owner = end; ac = new AudioContext();
  const a = ac, t = a.currentTime + 0.03, g = a.createGain();
  let v = (+volume().value / 100) * 0.4 * ((p.f || 0) > 4000 ? 0.5 : 1), src: OscillatorNode | AudioBufferSourceNode;
  if (p.noise) {
    const b = a.createBuffer(1, Math.ceil(a.sampleRate * p.dur), a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = a.createBufferSource(), l = a.createBiquadFilter(); n.buffer = b; l.frequency.value = p.noise;
    n.connect(l); l.connect(g); src = n; v *= 2;
  } else {
    const o = a.createOscillator(); o.frequency.setValueAtTime(p.f!, t);
    if (p.to) o.frequency.exponentialRampToValueAtTime(p.to, t + p.dur);
    o.connect(g); src = osc = o;
  }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.04);
  g.gain.setValueAtTime(v, t + p.dur - 0.08); g.gain.linearRampToValueAtTime(0, t + p.dur);
  if (p.invert !== undefined) {
    const m = a.createChannelMerger(2), i = a.createGain(); i.gain.value = p.invert ? -1 : 1; flip = i;
    g.connect(m, 0, 0); g.connect(i); i.connect(m, 0, 1); m.connect(a.destination);
  } else { const s = a.createStereoPanner(); s.pan.value = p.pan ?? 0; g.connect(s); s.connect(a.destination); }
  src.start(t); src.stop(t + p.dur);
  timers.push(window.setTimeout(next ? () => { owner = null; next(); } : quiet, p.dur * 1000 + (next ? 350 : 80)));
}

/* ---------- result panel and fix list ---------- */
function openRow(k: string, scroll = false) {
  const r = document.getElementById('fr-' + k); if (!r) return;
  r.classList.add('open'); r.querySelector('button')!.setAttribute('aria-expanded', 'true');
  if (scroll) r.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
}
function render() {
  pg.querySelector('[data-result]')!.innerHTML = resultHTML(res);
  document.querySelectorAll<HTMLElement>('.fr').forEach((row) => {
    const k = row.id.slice(3), all = Object.values(marks).map((m) => m[k]), c = row.querySelector('.stc')!;
    const s = all.includes('you') ? 'you' : all.includes('none') ? 'none' : '';
    c.className = 'stc ' + s; c.textContent = s === 'you' ? 'Your result' : s ? 'Not found' : 'Not tested';
  });
}
document.querySelectorAll<HTMLElement>('.fr>button').forEach((b) => b.addEventListener('click', () => {
  b.setAttribute('aria-expanded', String(b.parentElement!.classList.toggle('open')));
}));
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-row]');
  if (a) { e.preventDefault(); openRow(a.dataset.row!, true); }
});
if (location.hash.startsWith('#fr-')) openRow(location.hash.slice(4), true);

/* ---------- hold the buzzing note ---------- */
const hold = document.querySelector<HTMLElement>('[data-hold]')!, holdPlay = hold.querySelector<HTMLButtonElement>('[data-hp]')!;
let note = 100;
const showNote = (saved?: boolean) => {
  hold.querySelector('[data-hn]')!.textContent = hz(note);
  if (saved !== undefined) hold.querySelector('[data-hs]')!.textContent = saved ? 'Saved from your test. Step it until the buzz is loudest.' : 'No saved note yet. Step up or down until it buzzes.';
};
holdPlay.addEventListener('click', () => {
  if (holdPlay.classList.contains('play')) { quiet(); return; }
  sound({ f: note, dur: 20 }, () => { holdPlay.classList.remove('play'); holdPlay.textContent = 'Play'; });
  holdPlay.classList.add('play'); holdPlay.textContent = 'Playing';
});
hold.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) => b.addEventListener('click', () => {
  note = Math.max(40, Math.min(900, note + +b.dataset.step!)); showNote();
  if (osc && ac && holdPlay.classList.contains('play')) osc.frequency.setTargetAtTime(note, ac.currentTime, 0.02);
}));

/* ---------- Hick's Law: one bright action at a time ---------- */
let lastCard = 'lr', played = false;
const cardOf = (k: string) => pg.querySelector<HTMLElement>(`[data-t="${k}"]>.cd`)!;
const asks = (c: HTMLElement) => !!c.querySelector('.cf [data-a]:not([hidden])');
function sync() {
  pg.querySelectorAll('.nx').forEach((e) => e.classList.remove('nx'));
  pg.querySelectorAll('.fixb').forEach((e) => e.remove());
  pg.querySelectorAll<HTMLElement>('.q[data-was]').forEach((e) => { e.textContent = e.dataset.was!; delete e.dataset.was; });
  KEYS.forEach((k) => cardOf(k).classList.toggle('asking', asks(cardOf(k))));
  const untested = (s: string) => pg.querySelector<HTMLElement>(s);
  const silent = res.lr?.word === 'Both silent', asking = KEYS.find((k) => asks(cardOf(k)));
  const bad = KEYS.filter((k) => res[k]?.fix), main = !!(res.lr && res.tone && res.buzz);
  const lr = ['L', 'R'].map((p) => pg.querySelector<HTMLElement>(`.sbtn[data-p="${p}"]`)!).find((b) => !b.querySelector('small.ok,small.bad'));
  const lane = untested('.lanes button:not(.ok):not(.bad)');
  let el: HTMLElement | null = null, row = '', fix = false;
  if (asking) row = asking;
  else if (cardOf('wire').classList.contains('playing')) { row = 'wire'; el = untested('.seg button:not(.heard)'); }
  else if (silent) el = pg.querySelector<HTMLElement>('.vol a');
  else if (lr) { row = 'lr'; el = lr; }
  else if (lane) { row = 'tone'; el = lane; }
  else if (!res.buzz) { row = 'buzz'; el = cardOf('buzz').querySelector<HTMLElement>('.pl'); }
  else if (main && bad.length) fix = true; // the sync test is optional, so a found problem comes first
  else if (!res.wire) { row = 'wire'; el = cardOf('wire').querySelector<HTMLElement>('.pl'); }
  el?.classList.add('nx');
  if (fix) {
    const k = bad.includes(lastCard) ? lastCard : bad[0], c = cardOf(lastCard), q = c.querySelector<HTMLElement>('.q')!;
    if (k !== lastCard) { q.dataset.was = q.textContent!; q.textContent = `To fix: ${res[k].word}.`; }
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fixb'; b.textContent = 'See the fix'; b.dataset.row = res[k].fix!;
    c.querySelector('.cf')!.append(b);
  }
  // Result panel: point at the next test.
  pg.querySelectorAll<HTMLElement>('.rr').forEach((r, i) => {
    const k = KEYS[i], em = r.querySelector('em')!, on = k === row && !res[k];
    r.classList.toggle('now', on);
    if (!res[k]) em.innerHTML = !on ? 'Not tested' : k === 'lr' ? 'Next' : `<a href="#t-${k}">Next ↓</a>`;
  });
  pg.classList.toggle('played', played);
  pg.classList.toggle('all-ok', KEYS.every((k) => res[k]?.ok));
}

/* ---------- the four tests ---------- */
function reset(k?: string) {
  quiet(); const old = volume().value;
  hosts.forEach((h) => {
    const t = h.dataset.t!; if (k && t !== k) return;
    delete res[t]; delete marks[t]; h.innerHTML = cardHTML(t); init(h);
    if (t === 'buzz') { note = 100; showNote(false); }
  });
  if (!k) played = false;
  volume().value = old; pg.querySelector('[data-vv]')!.textContent = old + '%'; render(); sync();
  pg.querySelector<HTMLElement>(k ? `[data-t="${k}"] [data-reset]` : '[data-all]')!.focus({ preventScroll: true });
}

function init(host: HTMLElement) {
  const k = host.dataset.t!, part: Record<string, string> = {}; let last = '', prog = 0;
  const cd = host.firstElementChild as HTMLElement;
  const $ = (s: string) => cd.querySelector<HTMLElement>(s)!, all = (s: string) => [...cd.querySelectorAll<HTMLElement>(s)];
  const q = (t: string, c = '') => { $('.q').textContent = t; $('.q').className = 'q ' + c; };
  const show = (keep: string[] | boolean) => all('.cf [data-a]').forEach((b) => (b.hidden = keep === true ? false : !keep || !keep.includes(b.dataset.a!)));
  const chip = (t: string, c = '') => { const e = $('.ch em'); e.textContent = t; e.className = c; };
  const done = (ok: boolean, word: string, note = '', fix?: string) => { res[k] = { ok, word, note, fix }; chip(word, ok ? 'ok' : 'bad'); render(); };
  const undo = () => { delete res[k]; chip('Not tested'); render(); };
  const end = () => {
    all('.play').forEach((e) => e.classList.remove('play')); cd.classList.remove('playing', 'm-n', 'm-f');
    const b = cd.querySelector<HTMLElement>('.pl'); if (b) b.textContent = 'Start';
    if (cd.isConnected) sync();
  };
  const climb = () => 40 * Math.pow(22.5, prog);

  function draw(dur: number) {
    const W = 300, H = 72, path = $('.dw path'), num = $('[data-hz]'), t0 = performance.now(); let prev = t0, ph = 0;
    const step = (now: number) => {
      if (!cd.classList.contains('playing')) return;
      prog = Math.min(1, Math.max(0, (now - t0) / dur / 1000)); const per = 150 * Math.pow(16 / 150, prog);
      if (!still) ph += ((now - prev) / 1000) * Math.min(4, 170 / per) * 6.283; prev = now;
      let d = ''; for (let x = 0; x <= W; x += Math.max(1, per / 32)) d += (x ? 'L' : 'M') + x.toFixed(1) + ' ' + (H / 2 + (H / 2 - 6) * Math.sin((x / per) * 6.283 - ph)).toFixed(1);
      path.setAttribute('d', d); num.textContent = String(Math.round(climb())); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function play(p: string, b: HTMLElement) {
    if (b.classList.contains('play')) { quiet(); return; }
    const mark = () => { b.classList.add('play'); cd.classList.add('playing'); if (b.classList.contains('pl')) b.textContent = 'Playing'; };
    last = p; played = true;
    // Leaving another test unanswered puts its question away.
    hosts.forEach((h) => { if (h === host) return; const o = h.querySelectorAll<HTMLElement>('.cf [data-a]:not([hidden])'); if (o.length) { o.forEach((x) => (x.hidden = true)); h.querySelector('.q')!.textContent = START[h.dataset.t!]; } });
    if (k === 'lr') {
      const s = b.querySelector('small')!;
      sound({ f: 660, dur: 1.1, pan: p === 'L' ? -1 : 1 }, () => { end(); if (s.textContent === 'Playing') s.textContent = 'Played'; });
      mark(); s.textContent = 'Playing'; s.className = ''; q(`Did it come from the ${p === 'L' ? 'left' : 'right'}?`); show(true);
    }
    if (k === 'tone') { sound({ f: TONES[p][1], dur: 1.8 }, end); mark(); q(`${hz(TONES[p][1])} sounds:`); show(true); }
    if (k === 'buzz') {
      prog = 0;
      sound({ f: 40, to: 900, dur: 10 }, () => { end(); show(false); q(START.buzz); }, () => { quiet(); end(); q('Did anything buzz?'); show(['ok', 'bad']); sync(); });
      mark(); draw(10); q('Press when it buzzes:'); show(['bad']);
    }
    if (k === 'wire') {
      b = $(`.seg [data-p="${p}"]`);
      if (cd.classList.contains('playing') && flip && ac) {
        flip.gain.setValueAtTime(flip.gain.value, ac.currentTime); flip.gain.linearRampToValueAtTime(p === 'f' ? -1 : 1, ac.currentTime + 0.04);
        all('.play').forEach((e) => e.classList.remove('play'));
      } else sound({ noise: 350, dur: 20, invert: p === 'f' }, end);
      cd.classList.remove('m-n', 'm-f'); mark(); cd.classList.add('m-' + p); part[p] = 'heard'; b.classList.add('heard');
      const both = !!(part.n && part.f); show(both); q(both ? 'More bass in:' : `Now press ${p === 'n' ? 'Flipped' : 'Normal'}.`);
    }
  }

  function answer(a: string) {
    const at = k === 'buzz' && cd.classList.contains('playing') ? Math.max(40, Math.round(climb() / 5) * 5) : 0;
    quiet(); show(false); lastCard = k; const ok = a === 'ok';
    if (k === 'lr') {
      part[last] = a; const L = last === 'L', o = L ? 'R' : 'L', s = $(`[data-p="${last}"] small`);
      s.textContent = ok ? 'Works' : a === 'other' ? 'Swapped' : 'Silent'; s.className = ok ? 'ok' : 'bad';
      const none = ['L', 'R'].filter((x) => part[x] === 'none'), swapped = ['L', 'R'].some((x) => part[x] === 'other');
      marks.lr = {}; if (none.length) marks.lr.silent = 'you'; if (swapped) marks.lr.swapped = 'you';
      if (none.length === 2) { done(false, 'Both silent'); q('Press No sound? below for the steps.', 'bad'); return; }
      if (none.length || swapped) {
        done(false, none.length ? `${none[0] === 'L' ? 'Left' : 'Right'} silent` : 'Swapped', '', none.length ? 'silent' : 'swapped');
        if (!ok) q(a === 'none' ? 'Center the balance, then check that speaker’s cable.' : 'Swap the two speaker plugs, then test again.', 'bad');
        else q(`Tap the ${L ? 'right' : 'left'} speaker again.`);
      } else if (part[o]) { marks.lr = { silent: 'none', swapped: 'none' }; done(true, 'Works'); q('Both speakers work.', 'ok'); }
      else { undo(); q(`Now tap the ${L ? 'right' : 'left'} speaker.`); }
    }
    if (k === 'tone') {
      part[last] = a; const b = $(`[data-p="${last}"]`); b.classList.remove('ok', 'bad'); b.classList.add(ok ? 'ok' : 'bad');
      b.querySelector('.ls')!.textContent = ok ? 'Clear' : a === 'buzz' ? 'Buzzy' : 'Missing';
      const keys = Object.keys(TONES), bad = keys.filter((x) => part[x] && part[x] !== 'ok'), next = keys.find((x) => !part[x]);
      const row = (x: string) => (part[x] === 'buzz' ? 'buzz' : x === 'low' ? 'low' : 'high');
      marks.tone = {}; if (part.low) marks.tone.low = 'none'; if (part.mid && part.high) marks.tone.high = 'none'; bad.forEach((x) => (marks.tone[row(x)] = 'you'));
      if (bad.length) {
        const f = bad.includes(last) ? last : bad[0];
        done(false, bad.length > 1 ? `${bad.length} problems` : `${TONES[f][0]} ${part[f] === 'buzz' ? 'buzzy' : 'missing'}`, 'at ' + bad.map((x) => TONES[x][1].toLocaleString('en-US')).join(', ').replace(/, ([^ ]+)$/, ' and $1') + ' Hz', row(f));
      } else if (!next) done(true, 'All clear', '110, 1,000 and 7,000 Hz'); else undo();
      if (!ok) q(a === 'buzz' ? 'Lower the volume and try again.' : last === 'low' ? 'Normal on laptops and phones.' : 'Try headphones to compare.', 'bad');
      else if (next) q(`Now play ${TONES[next][0]}.`); else if (!bad.length) q('All three sounds are clear.', 'ok'); else q('Tap any one again to change it.');
    }
    if (k === 'buzz') {
      marks.buzz = { buzz: ok ? 'none' : 'you' };
      done(ok, ok ? 'Clean' : 'Buzzes', at ? 'near ' + hz(at) : '40 to 900 Hz', ok ? undefined : 'buzz');
      q(ok ? 'Clean from 40 to 900 Hz.' : `${at ? `Buzz near ${hz(at)}. ` : ''}Look for a loose part.`, ok ? 'ok' : 'bad');
      if (at) { note = at; showNote(true); }
    }
    if (k === 'wire') {
      if (a === 'same') { q('Sit between the speakers and try again.'); return; }
      cd.classList.remove('good', 'bad'); cd.classList.add(a); marks.wire = { wire: a === 'good' ? 'none' : 'you' };
      done(a === 'good', a === 'good' ? 'In sync' : 'Backwards', 'bass below 350 Hz', a === 'good' ? undefined : 'wire');
      q(a === 'good' ? 'Nothing to change.' : 'Fix it, then press reset.', a === 'good' ? 'ok' : 'bad');
    }
  }

  cd.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return;
    if (b.dataset.p) play(b.dataset.p, b); else if (b.dataset.a) answer(b.dataset.a); else if (b.dataset.reset !== undefined) reset(k);
    sync();
  });
}

hosts.forEach(init); sync();
volume().value = '30'; // some browsers restore the old slider position
pg.addEventListener('input', (e) => (pg.querySelector('[data-vv]')!.textContent = (e.target as HTMLInputElement).value + '%'));
pg.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('[data-all]')) reset(); });
addEventListener('pagehide', quiet);
