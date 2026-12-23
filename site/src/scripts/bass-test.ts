// Bass page logic: band tones, rattle sweep, subwoofer phase tone, results and resets.
const mk = document.querySelector<HTMLElement>('[data-mk]')!;
const $ = <T extends Element = HTMLElement>(s: string) => mk.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string) => [...mk.querySelectorAll<T>(s)];
const lg = (f: number) => (Math.log(f / 20) / Math.log(10)) * 100;
let ctx: AudioContext | null = null, osc: OscillatorNode | null = null, raf = 0;

const stop = () => { cancelAnimationFrame(raf); $$('.bs-tile').forEach((t) => t.classList.remove('run')); try { osc?.stop(); } catch {} osc = null; mk.classList.remove('on'); };
const tone = (f: number, to = f, secs = 2.5, tick?: (f: number, k: number) => void, done?: () => void) => {
  stop(); mk.classList.add('on');
  const a = (ctx ??= new AudioContext()), g = a.createGain(), o = (osc = a.createOscillator()), t0 = a.currentTime;
  const v = (+$<HTMLInputElement>('[data-vol]').value / 100) * 0.5;
  o.frequency.value = f; if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t0 + secs);
  g.gain.value = 0; g.gain.linearRampToValueAtTime(v, t0 + 0.1); g.gain.setValueAtTime(v, t0 + secs - 0.15); g.gain.linearRampToValueAtTime(0, t0 + secs);
  o.connect(g).connect(a.destination); o.start();
  const step = () => { if (osc !== o) return; const k = Math.min(1, (a.currentTime - t0) / secs); tick?.(Math.round(f * Math.pow(to / f, k)), k); if (k < 1) raf = requestAnimationFrame(step); else { stop(); done?.(); } };
  step();
};

const R = (k: string, t: string, c = '') => $$(`[data-r="${k}"]`).forEach((e) => { e.textContent = t; e.classList.remove('bs-ok', 'bs-warn'); if (c) e.classList.add('bs-' + c); });
const done = () => {
  const n = ['low', 'rat', 'ph'].filter((k) => $(`.bs-rep [data-r="${k}"]`).textContent !== 'Not tested').length;
  $('[data-done]').textContent = `${n} of 3 done`;
  $<HTMLAnchorElement>('[data-more="low"]').hidden = !$('.bs-rep [data-r="low"]').classList.contains('bs-warn');
  $<HTMLAnchorElement>('[data-more="rat"]').hidden = !$('.bs-rep [data-r="rat"]').classList.contains('bs-warn');
};
const name = (f: number) => (f <= 30 ? 'Sub-bass' : f <= 50 ? 'Deep bass' : f <= 100 ? 'Mid-bass' : 'Upper bass');

// Your line in the "how low common speakers go" chart.
const you = (f: number | null) => {
  const y = document.querySelector<HTMLElement>('[data-you]')!, note = document.querySelector<HTMLElement>('[data-you-note]')!;
  y.hidden = f === null; note.hidden = f !== null;
  if (f !== null) { y.style.left = (Math.log(f / 20) / Math.log(20)) * 100 + '%'; document.querySelector('[data-you-hz]')!.textContent = `${f} Hz`; }
};

// Fix rows below the test: mark the one that matches a result.
const fix = (k: string, t: string | null, warn = true) => {
  const r = document.getElementById('fix-' + k) as HTMLDetailsElement, e = r.querySelector<HTMLElement>('[data-fix-st]')!;
  e.textContent = t ?? 'Not tested'; e.className = t ? (warn ? 'bs-warn' : 'bs-ok') : '';
  r.classList.toggle('mine', !!t && warn); r.open = !!t && warn;
};
const openFix = () => { if (location.hash.startsWith('#fix-')) { const r = document.getElementById(location.hash.slice(1)) as HTMLDetailsElement | null; if (r) r.open = true; } };
addEventListener('hashchange', openFix); openFix();
document.querySelectorAll<HTMLAnchorElement>('a[href^="#fix-"]').forEach((a) => a.addEventListener('click', () => ((document.querySelector(a.hash) as HTMLDetailsElement).open = true)));

// Dial needle: 240° from 20 to 200 Hz
const ndl = $<SVGGElement>('.bs-ndl');
const needle = (f: number) => (ndl.style.transform = `rotate(${150 + 2.4 * lg(f)}deg)`);
needle(20);

// Bass bands
const ans = (on: boolean) => $$<HTMLButtonElement>('[data-yes],[data-no]').forEach((b) => (b.disabled = !on));
const upd = () => {
  const heard = $$('[data-band].heard').map((b) => +b.dataset.band!), all = $$('[data-band].heard,[data-band].silent').length;
  $('[data-prog]').textContent = `${all} of 4 bands`;
  $$('[data-seg]').forEach((i) => i.classList.toggle('on', $(`[data-band][data-k="${i.dataset.seg}"]`).classList.contains('heard')));
  $('[data-sum]').textContent = heard.length ? `${name(Math.min(...heard))}, ${Math.min(...heard)} Hz` : 'None heard';
  if (heard.length) { const lo = Math.min(...heard); R('low', `${name(lo)}, ${lo} Hz`, lo <= 40 ? 'ok' : 'warn'); you(lo); fix('early', all === 4 ? `Lowest ${lo} Hz` : null, lo >= 80); }
  else if (all) { R('low', 'None heard', 'warn'); you(null); fix('early', all === 4 ? 'None heard' : null); }
  done();
};
$$('[data-band]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-band]').forEach((x) => x.classList.toggle('cur', x === b));
  const f = +b.dataset.band!;
  $('[data-hz]').textContent = String(f); $('[data-lab]').textContent = `${b.dataset.name}. Did you hear it?`;
  $('[data-rng]').textContent = b.dataset.r2!; $('[data-ex]').textContent = b.dataset.s!; needle(f);
  $$<SVGPathElement>('[data-arc]').forEach((a) => a.classList.toggle('on', a.dataset.arc === b.dataset.k));
  tone(f); ans(true);
}));
$$('[data-yes],[data-no]').forEach((b) => b.addEventListener('click', () => {
  const c = $$('[data-band].cur')[0]; if (!c) return; stop(); const y = b.matches('[data-yes]');
  c.classList.remove('cur', 'heard', 'silent'); c.classList.add(y ? 'heard' : 'silent');
  c.querySelector('.bs-stt')!.textContent = y ? 'Heard' : 'Silent'; ans(false); upd();
  $('[data-lab]').textContent = $$('[data-band]:not(.heard):not(.silent)').length ? 'Pick the next band' : 'All 4 bands done';
}));

// Rattle check
const rt = $('[data-tile="rat"]'), hit = $<HTMLButtonElement>('[data-rat]');
let cur = 20, found = false;
$('[data-rat-go]').addEventListener('click', () => {
  found = false; rt.classList.remove('hit');
  tone(20, 200, 15, (f) => { cur = f; rt.style.setProperty('--p', lg(f) + '%'); $('[data-hz2]').textContent = String(f); }, () => { hit.disabled = true; if (!found) { R('rat', 'No rattle', 'ok'); fix('rat', 'No rattle', false); done(); } });
  rt.classList.add('run'); hit.disabled = false;
});
hit.addEventListener('click', () => { stop(); found = true; hit.disabled = true; rt.classList.add('hit'); rt.style.setProperty('--m', lg(cur) + '%'); $('[data-mkhz]').textContent = `${cur} Hz`; rt.classList.toggle('far', cur > 120); R('rat', `Near ${cur} Hz`, 'warn'); fix('rat', `Near ${cur} Hz`); done(); });

// Subwoofer phase
const pt = $('[data-tile="ph"]'), pb = $$<HTMLButtonElement>('[data-ph]');
const say = (now: string, next: string, at180 = false) => { if ($('[data-now]').textContent !== now) { $('[data-now]').textContent = now; $('[data-next]').textContent = next; } pt.classList.toggle('flip', at180); };
const bar = (k: number) => ($('[data-cnt]').style.width = k * 100 + '%');
$('[data-ph-go]').addEventListener('click', () => {
  tone(80, 80, 20, (_, k) => { bar(k); Math.floor(k * 3.999) % 2 ? say('Now flip to 180°', 'Louder or quieter than at 0°?', true) : say('Set the switch to 0°', 'Listen to how loud the bass is.'); }, () => say('Which was louder?', 'Pick your answer below.', true));
  pt.classList.add('run'); pb.forEach((b) => (b.disabled = false));
});
pb.forEach((b) => b.addEventListener('click', () => { stop(); pb.forEach((x) => (x.disabled = true)); const v = b.dataset.ph!; say(`Keep it at ${v}°`, 'Leave the switch there.', v === '180'); R('ph', `Keep ${v}°`, 'ok'); fix('thin', `Keep ${v}°`, false); done(); }));

// Resets
const reset = (k: string) => {
  stop();
  if (k === 'bands') {
    $$('[data-band]').forEach((x) => { x.classList.remove('cur', 'heard', 'silent'); x.querySelector('.bs-stt')!.textContent = 'Not tested'; });
    $('[data-hz]').textContent = '–'; $('[data-lab]').textContent = 'Pick a band below'; $('[data-prog]').textContent = '0 of 4 bands'; ans(false); R('low', 'Not tested'); you(null); fix('early', null); needle(20);
    ['[data-rng]', '[data-ex]', '[data-sum]'].forEach((q) => ($(q).textContent = '–')); $$('[data-seg]').forEach((i) => i.classList.remove('on')); $$<SVGPathElement>('[data-arc]').forEach((a) => a.classList.remove('on'));
  }
  if (k === 'rat') { rt.classList.remove('run', 'hit'); hit.disabled = true; $('[data-hz2]').textContent = '–'; R('rat', 'Not tested'); fix('rat', null); }
  if (k === 'ph') { pt.classList.remove('run'); pb.forEach((b) => (b.disabled = true)); R('ph', 'Not tested'); fix('thin', null); bar(0); say('Press Play 80 Hz', 'This card tells you when to flip the switch.'); }
  done();
};
$$('[data-reset-one]').forEach((b) => b.addEventListener('click', () => reset(b.dataset.resetOne!)));
$('[data-all]').addEventListener('click', () => ['bands', 'rat', 'ph'].forEach(reset));

const vol = $<HTMLInputElement>('[data-vol]');
vol.addEventListener('input', () => (vol.nextElementSibling!.textContent = vol.value + '%'));
