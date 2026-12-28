// Homepage test: Start plays left, right, then both. One question gives the result and marks its fix row.
import leftUrl from '../sounds/left.wav?url';
import rightUrl from '../sounds/right.wav?url';
import bothUrl from '../sounds/both.wav?url';
const $ = (id) => document.getElementById(id);

/* ---------- fix rows ---------- */
const ROWS = [...document.querySelectorAll('.fr')].map((r) => r.id.slice(3));
function closeRow(r) { r.classList.remove('open'); r.querySelector('button').setAttribute('aria-expanded', 'false'); }
function openRow(k, scroll) {
  const r = $('fr-' + k);
  if (!r) return;
  document.querySelectorAll('.fr.open').forEach((x) => x !== r && closeRow(x)); // one open at a time
  r.classList.add('open');
  r.querySelector('button').setAttribute('aria-expanded', 'true');
  if (scroll) r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: r.offsetHeight > innerHeight * 0.8 ? 'start' : 'center' });
}
document.querySelectorAll('.fr>button').forEach((b) => (b.onclick = () => {
  const r = b.parentNode;
  if (r.classList.contains('open')) closeRow(r); else openRow(r.id.slice(3));
}));
document.querySelectorAll('[data-open],[data-row]').forEach((a) => (a.onclick = (e) => {
  e.preventDefault(); openRow(a.dataset.open || a.dataset.row, true);
}));
// Links such as /#fr-nosound open that row.
if (location.hash.startsWith('#fr-')) openRow(location.hash.slice(4), true);

/* ---------- sound ---------- */
const NAME = { L: 'Left', R: 'Right', B: 'Both' }, SEQ = ['L', 'R', 'B'], TAU = 2 * Math.PI, clips = {};
let ctx, vol, src, token = 0, on = '', st = 'idle', fault = '', played = 0, auto = true, next = null;
const level = () => ($('vol').value / 100) ** 1.5;
function audio() {
  if (!ctx) { if (navigator.audioSession) navigator.audioSession.type = 'playback'; /* iPhone: play with the silent switch on */ ctx = new AudioContext(); vol = ctx.createGain(); vol.gain.value = level(); vol.connect(ctx.destination); }
  return ctx.resume();
}
function make(len, fn) {
  const r = ctx.sampleRate, b = ctx.createBuffer(1, Math.ceil(len * r), r), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = fn(i / r);
  return b;
}
const sounds = {
  beeps: () => make(1.15, (t) => { const p = t % 0.4, e = p < 0.27 ? Math.min(1, p / 0.015, (0.27 - p) / 0.03) : 0; return 0.5 * e * Math.sin(TAU * 880 * t); }),
};
// The voice files load on the first press. If one can't load, that side plays beeps instead.
const VOICE = { L: leftUrl, R: rightUrl, B: bothUrl };
const spoken = (ch) => (clips['voice' + ch] ||= fetch(VOICE[ch]).then((r) => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch(() => { delete clips['voice' + ch]; return (clips.beeps ||= sounds.beeps()); }));
function hush() {
  token++; on = '';
  if (!src) return;
  const { node, env } = src, t = ctx.currentTime;
  env.gain.cancelScheduledValues(t); env.gain.setTargetAtTime(0, t, 0.012); node.stop(t + 0.08); src = null;
}
// Plays one side. Gives true when it ends by itself, false when something else took over.
async function play(ch) {
  hush(); const me = token; on = ch; draw(); await audio();
  if (me !== token) return false;
  const kind = $('snd').value;
  if (kind === 'voice') SEQ.forEach(spoken);
  const b = kind === 'voice' ? await spoken(ch) : (clips[kind] ||= sounds[kind]());
  if (me !== token) return false;
  const node = ctx.createBufferSource(), env = ctx.createGain(), pan = ctx.createStereoPanner(), an = ctx.createAnalyser(), t = ctx.currentTime + 0.18, end = t + b.duration;
  an.fftSize = 512; node.buffer = b; pan.pan.value = ch === 'L' ? -1 : ch === 'R' ? 1 : 0;
  node.connect(env); env.connect(pan).connect(vol); env.connect(an);
  env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + 0.015); env.gain.setValueAtTime(1, end - 0.03); env.gain.linearRampToValueAtTime(0, end);
  node.start(t); src = { node, env, an };
  await new Promise((r) => (node.onended = r));
  if (me !== token) return false;
  src = null; on = ''; return true;
}
async function start() {
  st = 'play'; fault = ''; played = 0; mark();
  for (const k of SEQ) {
    if (!(await play(k))) return;
    played++; const me = token;
    if (!auto && played < 3) { st = 'step'; draw(true); await new Promise((r) => (next = r)); if (me === token) st = 'play'; }
    else { draw(); await new Promise((r) => setTimeout(r, 600)); }
    if (me !== token) return;
  }
  st = 'ask'; draw(true);
}
async function single(k) { if (st !== 'play' && st !== 'step' && (await play(k))) draw(); }
function reset() { hush(); st = 'idle'; fault = ''; played = 0; mark(); draw(); }

/* ---------- radar: one colour, slow ripples on the playing side ---------- */
const cv = $('cv'), g = cv.getContext('2d'), H = 266, GREY = '#4C5866', TEAL = '#2DD4BF', calm = matchMedia('(prefers-reduced-motion: reduce)');
const lean = { L: 0, R: 0 };
let last = 0, frame = 0, W = 840, X = 420, A = 205, text = 16; // width, centre, arc radius, label size
const line = (c, w, a, f) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); g.globalAlpha = 1; };
const fill = (c, a, f) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); f(); g.fill(); g.globalAlpha = 1; };
const Y = 250, dir = (d, r) => [X + r * Math.sin(d * TAU / 360), Y - r * Math.cos(d * TAU / 360)];
function speaker(x, k) {
  const m = lean[k], r = 34;
  fill('#171C23', 1, () => g.roundRect(x - 54, 40, 108, 172, 12));
  for (const [c, a] of [[GREY, 1 - m], [TEAL, m]]) line(c, 2.5, a, () => { g.roundRect(x - 54, 40, 108, 172, 12); g.moveTo(x + r, 156); g.arc(x, 156, r, 0, TAU); g.moveTo(x + 13, 80); g.arc(x, 80, 13, 0, TAU); });
  g.font = `600 ${text}px system-ui,sans-serif`; g.textAlign = 'center'; g.fillStyle = m > 0.4 ? TEAL : '#AEB8C4'; g.fillText(NAME[k], x, 238);
}
// Three soft ripples drift slowly from the playing side to the middle. Nothing swings across.
const SLOW = 4500; // ms for one ripple to reach the middle
function ripples(a, m, now) {
  for (let n = 0; n < 3; n++) {
    const f = 1 - ((now / SLOW + n / 3) % 1);
    line(TEAL, 3, m * Math.sin(f * Math.PI) ** 0.8, () => g.arc(X, Y, 20 + f * (A - 34), (a - 104) * TAU / 360, (a - 76) * TAU / 360));
  }
}
function paint() {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1), box = cv.parentElement, iw = box.clientWidth, ih = box.clientHeight, small = iw < 520;
  W = small ? 660 : 840; X = W / 2; A = small ? 188 : 205;
  const k = Math.min(iw / W, ih / H) * d;
  text = Math.max(16, (13 * d) / k);
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, (cv.width - W * k) / 2, box.offsetTop * d + (ih * d - H * k) / 2);
  line('#333D48', 2, 1, () => g.arc(X, Y, A, Math.PI, TAU));
  const now = calm.matches ? 0 : performance.now();
  ripples(-60, lean.L, now); ripples(60, lean.R, now);
  fill('#E6EAF0', 1, () => g.arc(X, Y, 6, 0, TAU));
  speaker(small ? 57 : 92, 'L'); speaker(small ? 603 : 748, 'R');
}
function tick() {
  const now = performance.now(), dt = Math.max(0, now - last), ease = calm.matches ? 1 : 1 - Math.exp(-dt / 220); last = now;
  let busy = on !== '';
  for (const k of ['L', 'R']) { lean[k] += ((on === k || on === 'B' ? 1 : 0) - lean[k]) * ease; if (on === '' && lean[k] > 0.01) busy = true; }
  paint(); if (busy) frame = requestAnimationFrame(tick);
}
const wake = () => { cancelAnimationFrame(frame); last = performance.now(); tick(); };
new ResizeObserver(paint).observe(cv);

/* ---------- result ---------- */
// key: [answer, verdict, tip, fix row, words for each side]
const FAULT = {
  ls: ['Left silent', 'Left side is silent', 'Push the plug fully in, then set Balance to the middle.', 'silent', { L: 'Silent', B: 'One side' }],
  rs: ['Right silent', 'Right side is silent', 'Push the plug fully in, then set Balance to the middle.', 'silent', { R: 'Silent', B: 'One side' }],
  sw: ['Swapped', 'Left and right are swapped', 'Turn headphones around, or swap the speaker plugs.', 'swapped', { L: 'On the right', R: 'On the left' }],
  mo: ['Same on both', 'Same sound on both sides', 'Turn off Mono audio in your sound settings.', 'mono', { L: 'Both sides', R: 'Both sides' }],
  ns: ['No sound', 'No sound at all', 'Turn the volume up, then check your output.', 'nosound', { L: 'Silent', R: 'Silent', B: 'Silent' }],
};
// Fix rows: the matching one says "Your result", the ones this test rules out say "Not found".
function mark() {
  const done = st === 'ok' || st === 'bad', row = FAULT[fault]?.[3];
  ROWS.forEach((k) => {
    const c = $('sc-' + k), mine = done && k === row, out = done && !mine && ['silent', 'swapped', 'mono', 'nosound'].includes(k);
    if (!done || !row) closeRow($('fr-' + k));
    c.className = 'stc' + (mine ? ' you' : out ? ' none' : ''); c.textContent = mine ? 'Your result' : out ? 'Not found' : ['crackle', 'quieter'].includes(k) ? 'Listen for this' : 'Not tested';
  });
  if (done && row) openRow(row); // the matching fix opens by itself
}
const btn = (a, t, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
let shown = $('act').innerHTML;
function draw(focus) {
  const f = FAULT[fault], end = st === 'ok' || st === 'bad', act = $('act'), up = NAME[SEQ[played]]?.toLowerCase();
  $('status').textContent = on ? 'Playing: ' + NAME[on] : { idle: 'Ready to test', play: 'Listen…', step: 'Now play ' + up, ask: 'Was every side correct?', wrong: 'What did you hear?', ok: 'Your sound works', bad: f?.[1] }[st];
  const html = {
    idle: () => btn('start', 'Start test', 'go') + `<small>${auto ? 'Plays left, right, then both. About 6 seconds.' : 'Plays one side at a time. You press for the next one.'}</small>`,
    step: () => btn('next', 'Play ' + up, 'go') + `<small>${played} of 3 played</small>`,
    play: () => `<div class="rd-row">${SEQ.map((k, i) => `<span class="${on === k ? 'now' : i < played ? 'was' : ''}">${NAME[k]}</span>`).join('')}</div>`,
    ask: () => `<div class="rd-row two">${btn('yes', '✓ Yes')}${btn('no', '✕ No')}</div><small>Left on the left, right on the right, then both.</small>`,
    wrong: () => `<div class="rd-row five">${Object.entries(FAULT).map(([k, x]) => btn(k, x[0])).join('')}</div>`,
    ok: () => btn('start', 'Test again') + '<small>Left and right are the right way round.</small>',
    bad: () => `<div class="rd-row two"><a class="go" href="#fr-${f[3]}" data-a="fix">See the fix</a>${btn('start', 'Test again')}</div><small>${f[2]}</small>`,
  }[st]();
  if (html !== shown) {
    const had = act.contains(document.activeElement);
    act.innerHTML = shown = html;
    if (had || (focus && document.activeElement === document.body)) act.querySelector('button,a')?.focus({ preventScroll: true });
  }
  SEQ.forEach((k, i) => {
    const e = document.querySelector(`[data-r=${k}]`), bad = end && f?.[4][k], good = end && !bad;
    e.classList.toggle('on', on === k); e.classList.toggle('was', i < played); e.classList.toggle('good', good); e.classList.toggle('wrong', !!bad);
    e.lastElementChild.textContent = on === k ? 'Playing' : bad || (good ? 'Works' : i < played ? 'Played' : 'Not played');
  });
  $('badge').textContent = end ? (f ? 'Problem found' : 'All 3 work') : played + ' of 3 played';
  $('badge').className = end ? (f ? 'n' : 'y') : '';
  wake();
}

/* ---------- controls ---------- */
document.querySelector('.rd').addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a, c = e.target.closest('[data-ch]');
  if (c) single(c.dataset.ch);
  else if (a === 'start') start();
  else if (a === 'next') next?.();
  else if (a === 'fix') { e.preventDefault(); openRow(FAULT[fault][3], true); }
  else if (a) { hush(); if (a === 'yes') st = 'ok'; else if (a === 'no') st = 'wrong'; else { st = 'bad'; fault = a; } mark(); draw(); }
});
$('reset').onclick = reset;
$('auto').onclick = () => {
  auto = !auto; $('auto').setAttribute('aria-checked', String(auto)); $('auto').querySelector('b').textContent = auto ? 'On' : 'Off';
  if (auto && st === 'step') next?.(); else draw();
};
$('vol').oninput = () => { $('volv').textContent = $('vol').value + '%'; if (ctx) vol.gain.setTargetAtTime(level(), ctx.currentTime, 0.015); };
// Left and Right arrow keys replay one side while the test is on screen.
addEventListener('keydown', (e) => {
  const k = { ArrowLeft: 'L', ArrowRight: 'R' }[e.key];
  if (!k || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest?.('input,select,textarea,[role=tab]') || $('test').getBoundingClientRect().bottom < 80) return;
  single(k);
});
draw();
