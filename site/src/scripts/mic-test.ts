// Mic page logic: one mic stream shared by all tests. Nothing is stored or sent.
import { nextStep } from './next-step';
import { zone } from './mic-scale';
  let stream: MediaStream | null = null, ctx: AudioContext | null = null, an: AnalyserNode | null = null, raf = 0;
  const buf = new Float32Array(2048);
  const rms = () => { an!.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; return Math.sqrt(s / buf.length); };
  const db = (r: number) => Math.max(-90, Math.round(20 * Math.log10(r || 1e-5)));
  const pct = (d: number) => Math.min(100, Math.max(0, ((d + 70) / 70) * 100));
  async function open() {
    if (stream) return true;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); ctx = new AudioContext(); an = ctx.createAnalyser(); an.fftSize = 2048; ctx.createMediaStreamSource(stream).connect(an); return true; }
    catch (e) { const n = (e as DOMException).name; return n === 'NotAllowedError' ? 'blocked' : n === 'NotFoundError' ? 'none' : n === 'NotReadableError' ? 'busy' : 'blocked'; }
  }
  const MSG: Record<string, string> = { blocked: 'Mic blocked. Click the lock icon in the address bar and allow the mic.', none: 'No mic found. Plug one in, then press Start mic again.', busy: 'Another app is using your mic. Close Zoom, Teams or Discord and try again.' };
  document.querySelectorAll<HTMLElement>('.pg.mic').forEach((pg) => {
    const total = 4, saved = new Map<HTMLElement, string>();
    pg.querySelectorAll<HTMLElement>('.cd[data-k]').forEach((c) => saved.set(c, c.innerHTML));
    const idle = new Map([...saved.keys()].map((c) => [c, c.querySelector('.cf .q')!.textContent!]));
    const fixOf = (k: string) => { const w = pg.querySelector(`[data-r="${k}"] em`)!.firstChild!.textContent!; return ({ Blocked: 'blocked', 'In use': 'busy', 'Too quiet': 'quiet', 'Too loud': 'loud', Noisy: 'noise' } as Record<string, string>)[w] || 'none'; };
    /* One bright action at a time: Start mic, Record, Background noise, Voice level. */
    const sync = () => {
      const em = (k: string) => pg.querySelector(`[data-r="${k}"] em`)!.className;
      pg.querySelectorAll('.fixb').forEach((e) => e.remove());
      const k = em('mic') !== 'ok' ? 'mic' : ['rec', 'noise', 'voice'].find((x) => !em(x)) || '';
      nextStep(pg, k ? pg.querySelector<HTMLElement>(`[data-p="${k}"]`) : null, k);
      // All four done and something is off: "See the fix" becomes the one bright button.
      const bad = k ? '' : ['voice', 'noise'].find((x) => em(x) === 'bad');
      if (bad) { const b = document.createElement('button'); b.type = 'button'; b.className = 'fixb'; b.textContent = 'See the fix'; b.dataset.fix = fixOf(bad); pg.querySelector(`.cd[data-k="${bad}"] .cf`)!.append(b); }
    };
    const setRes = (k: string, ok: boolean | null, w = 'Not tested', n = '') => {
      const card = pg.querySelector<HTMLElement>(`.cd[data-k="${k}"] .ch em`)!; card.textContent = w; card.className = ok === null ? '' : ok ? 'ok' : 'bad';
      const r = pg.querySelector(`[data-r="${k}"] em`)!; r.className = card.className; r.innerHTML = `${w}<small>${n}</small>`;
      r.parentElement!.querySelector('span a')?.remove(); if (ok === false) r.parentElement!.querySelector('span')!.insertAdjacentHTML('beforeend', `<a href="#fr-${fixOf(k)}">See the fix ↓</a>`);
      const ns = k === 'mic' && ok === false && pg.querySelector<HTMLAnchorElement>('.ns'); if (ns) { ns.textContent = 'See the fix'; ns.href = '#fr-' + fixOf(k); }
      pg.querySelector('[data-cnt]')!.textContent = `${pg.querySelectorAll('[data-r] em.ok,[data-r] em.bad').length} of ${total} done`;
      sync();
    };
    const q = (cd: HTMLElement, t: string, c = '') => { const e = cd.querySelector<HTMLElement>('.cf .q')!; e.textContent = t; e.className = 'q ' + c; };
    let stopAll = () => {};
    const fail = (cd: HTMLElement, why: string) => { q(cd, MSG[why], 'bad'); setRes('mic', false, why === 'busy' ? 'In use' : why === 'none' ? 'No mic' : 'Blocked'); };
    async function micTop(cd: HTMLElement) {
      if (cd.classList.contains('on')) { stopAll(); return; }
      stopAll(); const ok = await open();
      if (ok !== true) { fail(cd, ok); return; }
      const dev = cd.querySelector<HTMLSelectElement>('[data-dev]');
      if (dev && dev.options.length < 2) { const list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput'); dev.innerHTML = list.map((d, i) => `<option>${d.label || 'Mic ' + (i + 1)}</option>`).join(''); }
      cd.classList.add('on'); cd.querySelector('[data-mt]')!.textContent = 'Listening'; q(cd, 'Say something…');
      let heard = 0; const since = performance.now(), bars = [...cd.querySelectorAll<HTMLElement>('.wv i')];
      const loop = () => { const d = db(rms()), p = pct(d);
        cd.style.setProperty('--l', p + '%'); cd.querySelector<HTMLElement>('.ring')!.style.setProperty('--s', String(1 + p / 400));
        if (bars.length) { bars.forEach((b, i) => b.style.setProperty('--h', bars[i + 1]?.style.getPropertyValue('--h') || String(p / 100))); const lv = cd.querySelector('[data-live]'); if (lv) lv.textContent = String(d); }
        if (d > -45 && !heard) { heard = 1; q(cd, 'Your mic works. Keep talking to watch the level.', 'ok'); setRes('mic', true, 'Works', 'picks up your voice'); }
        raf = requestAnimationFrame(loop); };
      loop();
      stopAll = () => { cancelAnimationFrame(raf); cd.classList.remove('on'); cd.classList.add('done'); cd.querySelector('[data-mt]')!.textContent = 'Start mic'; if (heard) q(cd, 'Your mic works.', 'ok'); else { q(cd, 'No sound reached the page. Check the mic is not muted.', 'bad'); if (performance.now() - since > 3000) setRes('mic', false, 'No sound'); } stopAll = () => {}; };
    }
    async function timed(cd: HTMLElement, k: string, secs: number, tick: (t: number, d: number) => void, end: (vals: number[]) => void) {
      stopAll(); const ok = await open(); if (ok !== true) { fail(cd, ok); return; }
      cd.classList.add('playing'); const vals: number[] = [], t0 = performance.now();
      const loop = () => { const t = (performance.now() - t0) / 1000, d = db(rms()); vals.push(d); tick(t, d); if (t < secs) raf = requestAnimationFrame(loop); else { cd.classList.remove('playing'); cd.classList.add('done'); end(vals); stopAll = () => {}; } };
      stopAll = () => { cancelAnimationFrame(raf); cd.classList.remove('playing'); q(cd, idle.get(cd)!); stopAll = () => {}; }; loop();
    }
    let take = 0, au: HTMLAudioElement | null = null; // a newer press cancels an older recording
    async function rec(cd: HTMLElement) {
      const id = take, ok = await open(); if (ok !== true) { fail(cd, ok); return; } if (id !== take) return;
      timed(cd, 'rec', 5, (t) => { cd.style.setProperty('--p', (t / 5) * 100 + '%'); cd.querySelector('[data-st]')!.textContent = 'Recording… ' + Math.max(0, Math.ceil(5 - t)); }, () => {});
      if (!stream) return;
      const mr = new MediaRecorder(stream), parts: Blob[] = []; mr.ondataavailable = (e) => parts.push(e.data);
      mr.onstop = () => { if (id !== take) return; const a = au = new Audio(URL.createObjectURL(new Blob(parts))); a.play(); cd.querySelector('[data-st]')!.textContent = 'Playing back…'; q(cd, 'Listen: this is what others hear.');
        a.onended = () => { cd.querySelector('[data-st]')!.textContent = 'Done'; setRes('rec', true, 'Played back', '5 seconds'); q(cd, 'Press Record to try again.', 'ok'); }; };
      mr.start(); setTimeout(() => mr.state === 'recording' && mr.stop(), 5000); q(cd, 'Talk now…');
    }
    function noise(cd: HTMLElement) {
      q(cd, 'Stay quiet…'); cd.querySelector('.lv .hzn')!.textContent = 'Listening…';
      timed(cd, 'noise', 3, (_t, d) => (cd.querySelector('[data-db]')!.textContent = String(d)), (v) => { const avg = Math.round(v.reduce((a, b) => a + b, 0) / v.length);
        cd.querySelector('[data-db]')!.textContent = String(avg); cd.querySelector('.lv .hzn')!.textContent = 'Your room'; const w = avg < -55 ? 'Quiet room' : avg < -40 ? 'Some noise' : 'Noisy';
        setRes('noise', avg < -40, w, `${avg} dB`); q(cd, avg < -40 ? 'Good for calls and recording.' : 'A fan, AC or traffic may be picked up.', avg < -40 ? 'ok' : 'bad'); });
    }
    function voice(cd: HTMLElement) {
      q(cd, 'Talk now…'); let pk = -90;
      timed(cd, 'voice', 4, (_t, d) => { pk = Math.max(pk, d); cd.style.setProperty('--x', zone(d) + '%'); cd.querySelector('[data-db2]')!.textContent = d + ' dB'; }, () => {
        const w = pk < -30 ? 'Too quiet' : pk > -6 ? 'Too loud' : 'Good'; cd.style.setProperty('--x', zone(pk) + '%'); cd.querySelector('[data-db2]')!.textContent = 'Loudest: ' + pk + ' dB';
        setRes('voice', w === 'Good', w, `loudest ${pk} dB`); q(cd, w === 'Good' ? 'People will hear you clearly.' : w === 'Too quiet' ? 'Move closer or raise the mic level.' : 'Move back or lower the mic level.', w === 'Good' ? 'ok' : 'bad'); });
    }
    pg.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return; const cd = b.closest<HTMLElement>('.cd[data-k]');
      if (b.dataset.fix) { const row = document.getElementById('fr-' + b.dataset.fix) as HTMLDetailsElement; row.open = true; row.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      take++; if (au) { au.pause(); au = null; }
      const rq = pg.querySelector<HTMLElement>('.cd[data-k="rec"]'); if (rq && !rq.querySelector('.ch em')!.className) { rq.classList.remove('done'); q(rq, 'Press Record and say a sentence.'); }
      if (b.dataset.p) pg.classList.add('played');
      if (b.dataset.p === 'mic') micTop(cd!); else if (b.dataset.p === 'rec') rec(cd!); else if (b.dataset.p === 'noise') noise(cd!); else if (b.dataset.p === 'voice') voice(cd!);
      else if (b.dataset.reset !== undefined && cd) { stopAll(); cd.className = cd.className.replace(/\b(on|done|playing)\b/g, '').trim(); cd.innerHTML = saved.get(cd)!; cd.removeAttribute('style'); setRes(cd.dataset.k!, null); }
      else if (b.dataset.all !== undefined) pg.querySelectorAll<HTMLElement>('[data-reset]').forEach((x) => x.click());
      if (b.dataset.all !== undefined) pg.classList.remove('played');
    });
    sync();
  });
export {};
