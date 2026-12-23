// Headphone page: ear test, balance, low and high, stereo or mono. One sound at a time.
import { nextStep } from './next-step';
let ac: AudioContext | null = null, osc: OscillatorNode | null = null, pan: StereoPannerNode | null = null, flip: GainNode | null = null, timer = 0, owner: (() => void) | null = null;
  function quiet() { clearTimeout(timer); if (ac) { ac.close(); ac = null; } osc = pan = flip = null; if (owner) { const o = owner; owner = null; o(); } }
  function sound(o: { f?: number; to?: number; dur: number; pan?: number; sweep?: boolean; invert?: boolean; noise?: boolean }, vol: number, end: () => void, next?: () => void) {
    quiet(); owner = end; ac = new AudioContext(); const a = ac, t = a.currentTime + 0.03, g = a.createGain(), v = vol * 0.3 * ((o.f || 0) > 4000 ? 0.5 : 1);
    let src: AudioScheduledSourceNode;
    if (o.noise) { const b = a.createBuffer(1, a.sampleRate * o.dur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = a.createBufferSource(), l = a.createBiquadFilter(); n.buffer = b; l.frequency.value = 600; n.connect(l); l.connect(g); src = n; }
    else { const x = a.createOscillator(); x.frequency.setValueAtTime(o.f!, t); if (o.to) x.frequency.exponentialRampToValueAtTime(o.to, t + o.dur); x.connect(g); src = osc = x; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, t + o.dur - 0.08); g.gain.linearRampToValueAtTime(0, t + o.dur);
    if (o.invert !== undefined) { const m = a.createChannelMerger(2), i = a.createGain(); i.gain.value = o.invert ? -1 : 1; flip = i; g.connect(m, 0, 0); g.connect(i); i.connect(m, 0, 1); m.connect(a.destination); }
    else { pan = a.createStereoPanner(); pan.pan.value = o.pan ?? 0; if (o.sweep) { const h = o.dur / 2; pan.pan.setValueAtTime(-1, t); pan.pan.linearRampToValueAtTime(1, t + h); pan.pan.setValueAtTime(-1, t + h); pan.pan.linearRampToValueAtTime(1, t + o.dur); } g.connect(pan); pan.connect(a.destination); }
    src.start(t); src.stop(t + o.dur); timer = window.setTimeout(next ? () => { owner = null; next(); } : quiet, o.dur * 1000 + 100);
  }
  const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

  document.querySelectorAll<HTMLElement>('.pg').forEach((pg) => {
    const vol = () => +pg.querySelector<HTMLInputElement>('[data-vol]')!.value / 100;
    pg.querySelector('[data-vol]')!.addEventListener('input', (e) => (pg.querySelector('[data-vv]')!.textContent = (e.target as HTMLInputElement).value + '%'));
    const saved = new Map<HTMLElement, string>(); pg.querySelectorAll<HTMLElement>('.cd[data-k]').forEach((c) => saved.set(c, c.innerHTML));
    const total = pg.querySelectorAll('[data-r]').length;
    /* One bright action at a time: left ear, right ear, Balance, Lowest, Highest, Stereo, then the fix. */
    const FIX: Record<string, (t: string) => string> = { lr: (t) => (/swap/i.test(t) ? 'swap' : 'silent'), bal: () => 'uneven', stereo: () => 'call' };
    const cards = [...saved.keys()], start = new Map(cards.map((c) => [c, c.querySelector('.q')!.textContent!]));
    const asks = (c: HTMLElement) => !!c.querySelector('.cf [data-a]:not([hidden])');
    const em = (k: string) => pg.querySelector<HTMLElement>(`[data-r="${k}"] em`)!;
    let lastCard = cards[0];
    const sync = () => {
      pg.querySelectorAll('.fixb').forEach((e) => e.remove());
      pg.querySelectorAll<HTMLElement>('.q[data-was]').forEach((e) => { e.textContent = e.dataset.was!; delete e.dataset.was; });
      cards.forEach((c) => c.classList.toggle('asking', asks(c)));
      const one = (s: string) => pg.querySelector<HTMLElement>(s), asking = cards.find(asks);
      const ear = [...pg.querySelectorAll<HTMLElement>('.eb')].find((b) => !b.querySelector('small.ok,small.bad'));
      const lane = [...pg.querySelectorAll<HTMLElement>('.lanes button')].find((b) => !b.querySelector('.ls')!.textContent);
      const bad = cards.map((c) => c.dataset.k!).filter((k) => em(k).className === 'bad');
      let el: HTMLElement | null = null, row = '';
      if (asking) row = asking.dataset.k!;
      else if (em('lr').textContent!.startsWith('Both')) el = one('.vol a');
      else if (ear) { row = 'lr'; el = ear; }
      else if (!em('bal').className) { row = 'bal'; el = one('[data-k=bal] .pl'); }
      else if (lane) { row = 'range'; el = lane; }
      else if (!em('stereo').className) { row = 'stereo'; el = one('[data-k=stereo] .pl'); }
      else if (bad.length) {
        const k = bad.includes(lastCard.dataset.k!) ? lastCard.dataset.k! : bad[0], q = lastCard.querySelector<HTMLElement>('.q')!, word = em(k).firstChild!.textContent!;
        if (k !== lastCard.dataset.k) { q.dataset.was = q.textContent!; q.textContent = `To fix: ${word}.`; }
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'fixb'; b.textContent = 'See the fix'; b.dataset.fix = FIX[k](word);
        lastCard.querySelector('.cf')!.append(b);
      }
      nextStep(pg, el, row);
    };
    const setRes = (k: string, ok: boolean | null, w = 'Not tested', n = '') => {
      const r = pg.querySelector(`[data-r="${k}"] em`); if (!r) return; r.className = ok === null ? '' : ok ? 'ok' : 'bad'; r.innerHTML = `${w}<small>${n}</small>`;
      r.parentElement!.querySelector('span a')?.remove(); if (ok === false) { const f = FIX[k](w); r.parentElement!.querySelector('span')!.insertAdjacentHTML('beforeend', `<a href="#fr-${f}" data-open="${f}">See the fix ↓</a>`); }
      pg.querySelector('[data-cnt]')!.textContent = `${pg.querySelectorAll('[data-r] em.ok,[data-r] em.bad').length} of ${total} done`;
    };
    pg.querySelectorAll<HTMLElement>('.cd[data-k]').forEach((cd) => {
      const k = cd.dataset.k!, part: Record<string, string> = {}; let last = '', prog = 0, mode = k;
      const $ = (s: string) => cd.querySelector<HTMLElement>(s)!, all = (s: string) => [...cd.querySelectorAll<HTMLElement>(s)];
      const q = (t: string, c = '') => { $('.q').textContent = t; $('.q').className = 'q ' + c; };
      const show = (keep: string[]) => all('.cf [data-a]').forEach((b) => (b.hidden = !keep.includes(b.dataset.a!)));
      const chip = (t: string, ok: boolean | null, sub = '', rk = k) => { if (rk === k || rk === 'lr') { const e = $('.ch em'); e.textContent = t; e.className = ok === null ? '' : ok ? 'ok' : 'bad'; } setRes(rk, ok, t, sub); };
      const end = () => { all('.play').forEach((e) => e.classList.remove('play')); cd.classList.remove('playing', 'm-n', 'm-f'); const b = cd.querySelector('.ctl .pl'); if (b) b.textContent = 'Start'; sync(); };
      const bv = () => cd.querySelector<HTMLInputElement>('[data-bal]');
      const balText = () => { const v = +bv()!.value; return v === 0 ? 'Centre' : `${Math.abs(v)}% to the ${v < 0 ? 'left' : 'right'}`; };
      function draw(dur: number, a: number, z: number, f: (p: number) => number) {
        const path = cd.querySelector('.dw path'), num = cd.querySelector('[data-hz]'), live = cd.querySelector(`[data-p="${last}"] [data-live]`), t0 = performance.now(); let prev = t0, ph = 0;
        const step = (now: number) => { if (!cd.classList.contains('playing')) return; prog = Math.min(1, (now - t0) / dur / 1000);
          if (path) { const per = a * Math.pow(z / a, prog); ph += ((now - prev) / 1000) * Math.min(4, 170 / per) * 6.283; let d = ''; for (let x = 0; x <= 300; x += Math.max(1, per / 32)) d += (x ? 'L' : 'M') + x.toFixed(1) + ' ' + (36 + 30 * Math.sin((x / per) * 6.283 - ph)).toFixed(1); path.setAttribute('d', d); }
          prev = now; if (num) num.textContent = fmt(f(prog)); if (live) live.textContent = 'Now ' + fmt(f(prog)) + ' Hz'; requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
      function play(p: string, b: HTMLElement) {
        if (b.classList.contains('play')) { quiet(); return; }
        pg.classList.add('played');
        // Leaving another test unanswered puts its question away.
        cards.forEach((c) => { if (c === cd || !asks(c)) return; c.querySelectorAll<HTMLElement>('.cf [data-a]').forEach((x) => (x.hidden = true)); const o = c.querySelector('.q')!; o.textContent = start.get(c)!; o.className = 'q'; });
        last = p; const mark = () => { b.classList.add('play'); cd.classList.add('playing'); if (b.matches('.ctl .pl')) b.textContent = 'Playing'; };
        if (p === 'L' || p === 'R') { mode = 'lr'; sound({ f: 660, dur: 1.2, pan: p === 'L' ? -1 : 1 }, vol(), end); mark(); b.querySelector('small')!.textContent = 'Playing'; q(`Did it come from the ${p === 'L' ? 'left' : 'right'} ear?`); show(['ok', 'other', 'none']); }
        if (p === 'bal') { mode = 'bal'; sound({ f: 1000, dur: 30, pan: +bv()!.value / 100 }, vol(), () => { end(); const s = cd.querySelector('.inbal .slot'); if (s) (s as HTMLElement).hidden = true; }); mark(); const s = cd.querySelector<HTMLElement>('.inbal .slot'); if (s) s.hidden = true; q('Drag until it sits in the middle:'); show(['mid']); }
        if (p === 'lo' || p === 'hi') { mode = 'range'; const lo = p === 'lo', a = lo ? 200 : 8000, z = lo ? 20 : 20000; sound({ f: a, to: z, dur: 12 }, vol(), end, () => { quiet(); answer('gone'); }); mark(); draw(12, 1, 1, (t) => a * Math.pow(z / a, t)); q(lo ? 'Press when you can’t hear it:' : 'Press when it goes silent:'); show(['gone']); }
        if (p === 'stereo') { cd.classList.remove('st-ok', 'st-mono'); sound({ f: 500, dur: 6, sweep: true }, vol(), end); mark(); q('Did it move?'); show(['moved', 'mono']); }
        if (p === 'n' || p === 'f') {
          b = cd.querySelector<HTMLElement>(`.seg [data-p="${p}"]`)!;
          if (cd.classList.contains('playing') && flip && ac) { flip.gain.setTargetAtTime(p === 'f' ? -1 : 1, ac.currentTime, 0.02); all('.play').forEach((e) => e.classList.remove('play')); }
          else sound({ noise: true, dur: 20, invert: p === 'f' }, vol(), end);
          cd.classList.remove('m-n', 'm-f'); mark(); cd.classList.add('m-' + p); part[p] = '1';
          if (part.n && part.f) { q('In the middle:'); show(['good', 'bad', 'same']); } else q(`Now press ${p === 'n' ? 'Flipped' : 'Normal'}.`);
        }
      }
      function answer(a: string) {
        const at = prog; lastCard = cd; quiet(); show([]);
        if (mode === 'lr') { const s = $(`[data-p="${last}"] small`); part[last] = a; s.textContent = a === 'ok' ? 'Works' : a === 'other' ? 'Swapped' : 'Silent'; s.className = a === 'ok' ? 'ok' : 'bad';
          const bad = ['L', 'R'].filter((x) => part[x] && part[x] !== 'ok'), next = ['L', 'R'].find((x) => !part[x]);
          const both = part.L === 'none' && part.R === 'none';
          if (bad.length) { chip(both ? 'Both silent' : part[bad[0]] === 'other' ? 'Swapped' : `${bad[0] === 'L' ? 'Left' : 'Right'} silent`, false, '', 'lr'); if (next) q(`Now tap the ${next === 'L' ? 'left' : 'right'} ear.`); else if (both) q('No sound in either ear. Open the bright link below.', 'bad'); else q(part[bad[0]] === 'other' ? 'Wear the side marked L on your left ear.' : 'Push the plug in fully, then try again.', 'bad'); }
          else if (next) q(`Now tap the ${next === 'L' ? 'left' : 'right'} ear.`); else { chip('Works', true, '', 'lr'); q('Both ears work.', 'ok'); } }
        if (mode === 'bal') { const v = +bv()!.value, ok = Math.abs(v) <= 10; chip(ok ? 'Even' : `${v > 0 ? 'Left' : 'Right'} louder`, ok, ok ? 'within 10%' : `by about ${Math.abs(v)}%`, 'bal'); q(ok ? 'Both ears play at the same level.' : 'Clean that earbud’s mesh, then check the balance setting.', ok ? 'ok' : 'bad'); }
        if (mode === 'range') { const lo = last === 'lo', a0 = lo ? 200 : 8000, z = lo ? 20 : 20000, f = Math.round(a0 * Math.pow(z / a0, at) / (lo ? 1 : 100)) * (lo ? 1 : 100); part[last] = String(f);
          const b = $(`[data-p="${last}"]`); b.querySelector('.ls')!.textContent = fmt(f) + ' Hz'; b.querySelector('[data-live]')!.textContent = lo ? 'Lowest you heard' : 'Highest you heard';
          if (part.lo && part.hi) { chip(`${fmt(+part.lo)}–${fmt(+part.hi)} Hz`, true, 'what you heard', 'range'); q('Both ends saved.', 'ok'); } else q(`Now press ${lo ? 'Highest' : 'Lowest'}.`); }
        if (k === 'stereo') { const ok = a === 'moved'; cd.classList.add(ok ? 'st-ok' : 'st-mono'); chip(ok ? 'Stereo' : 'Mono', ok, 'at 500 Hz'); if (ok) q('Left and right are separate.', 'ok'); else q('Both ears get the same sound.', 'bad'); }
        if (k === 'wire') { if (a === 'same') { q('Try again with the volume a little higher.'); return; } chip(a === 'good' ? 'Correct' : 'Reversed', a === 'good', 'below 600 Hz'); q(a === 'good' ? 'Both ears push together.' : 'One ear is wired backwards.', a === 'good' ? 'ok' : 'bad'); }
      }
      cd.addEventListener('input', (e) => { const t = e.target as HTMLInputElement; if (!t.matches('[data-bal]')) return; if (pan && ac && mode === 'bal') pan.pan.setTargetAtTime(+t.value / 100, ac.currentTime, 0.02); const o = cd.querySelector('[data-bv]'); if (o) o.textContent = balText(); });
      cd.addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return;
        if (b.dataset.fix) { const r = document.getElementById('fr-' + b.dataset.fix) as HTMLDetailsElement; r.open = true; r.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        if (b.dataset.p) play(b.dataset.p, b); else if (b.dataset.a) answer(b.dataset.a);
        else if (b.dataset.reset !== undefined) { quiet(); cd.innerHTML = saved.get(cd)!; cd.classList.remove('st-ok', 'st-mono'); Object.keys(part).forEach((x) => delete part[x]); [k, ...(cd.querySelector('.inbal') ? ['bal'] : [])].forEach((x) => setRes(x, null)); }
        sync();
      });
    });
    pg.querySelector('[data-all]')!.addEventListener('click', () => { pg.querySelectorAll<HTMLElement>('[data-reset]').forEach((b) => b.click()); pg.classList.remove('played'); });
    sync();
  });
