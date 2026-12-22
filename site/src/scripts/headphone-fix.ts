// Links the result panel to the fix rows and the range ruler below the tool.
const xp = (f: number) => (Math.log10(f / 20) / 3) * 100;
const num = (t: string) => (t.match(/[\d,]+/g) || []).map((n) => +n.replace(/,/g, ''));
const rule: Record<string, (t: string, bad: boolean) => [string, string] | null> = {
  silent: (t) => (/silent/i.test(t) ? [t, 'bad'] : null),
  swap: (t) => (/swapped/i.test(t) ? [t, 'bad'] : null),
};
function update() {
  const get = (k: string) => document.querySelector<HTMLElement>(`[data-r="${k}"] em`);
  const marks: Record<string, [string, string] | null> = {};
  const lr = get('lr'), bal = get('bal'), rg = get('range'), rt = get('rattle');
  for (const id of ['silent', 'swap']) marks[id] = lr && lr.className === 'bad' ? rule[id](lr.firstChild?.textContent || '', true) : null;
  if (lr?.className === 'ok') marks.silent = marks.swap = ['Both ears work', 'ok'];
  if (bal?.className) marks.uneven = [bal.innerText.replace(/\n/g, ' '), bal.className];
  if (rt?.className) marks.rattle = [rt.innerText.replace(/\n/g, ' '), rt.className];
  const r = rg?.className ? num(rg.firstChild?.textContent || '') : [];
  marks.bass = r[0] ? [`Lowest you heard: ${r[0].toLocaleString('en-US')} Hz`, 'mid'] : null;
  marks.high = r[1] ? [`Highest you heard: ${r[1].toLocaleString('en-US')} Hz`, 'mid'] : null;
  document.querySelectorAll<HTMLElement>('[data-chip]').forEach((c) => {
    const m = marks[c.dataset.chip!], row = c.closest('details')!;
    if (!c.dataset.def) c.dataset.def = c.textContent!;
    c.textContent = m ? m[0] : c.dataset.def; c.className = 'yc ' + (m ? m[1] : '');
    if (m && m[1] === 'bad' && !row.dataset.auto) { row.open = true; row.dataset.auto = '1'; }
    if (!m) delete row.dataset.auto;
  });
  const bar = document.querySelector<HTMLElement>('[data-ru]'), lab = document.querySelector('[data-rl]');
  if (bar && lab) {
    if (r[0] && r[1]) { bar.style.left = xp(r[0]) + '%'; bar.style.width = xp(r[1]) - xp(r[0]) + '%'; lab.textContent = `You heard ${r[0].toLocaleString('en-US')} to ${r[1].toLocaleString('en-US')} Hz`; }
    else { bar.style.width = '0'; lab.textContent = 'Run Low and high to see your range'; }
  }
}
const panel = document.querySelector('[data-r]')?.parentElement;
if (panel) new MutationObserver(update).observe(panel, { subtree: true, childList: true, characterData: true, attributes: true });

// Ear tip check: save the current Lowest result against each tip size.
const tips: Record<string, number> = {};
let lowest = 0;
function tipView() {
  document.querySelectorAll<HTMLElement>('[data-tip]').forEach((tr) => {
    const t = tr.dataset.tip!, v = tips[t];
    tr.querySelector('[data-tv]')!.textContent = v ? `${v.toLocaleString('en-US')} Hz` : 'Not saved';
    tr.querySelector<HTMLButtonElement>('[data-save]')!.disabled = !lowest;
  });
  const saved = Object.entries(tips), best = saved.sort((a, b) => a[1] - b[1])[0];
  document.querySelectorAll('[data-tip]').forEach((tr) => tr.classList.toggle('best', saved.length > 1 && (tr as HTMLElement).dataset.tip === best[0]));
  const w = document.querySelector('[data-win]');
  if (w) w.textContent = saved.length > 1 ? `${best[0]} seals best so far` : saved.length ? 'Now change the tip, press Lowest again and save.' : '';
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-save]');
  if (b && lowest) { tips[b.closest<HTMLElement>('[data-tip]')!.dataset.tip!] = lowest; tipView(); }
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-open]');
  if (a) { const row = document.getElementById('fr-' + a.dataset.open) as HTMLDetailsElement | null; if (row) row.open = true; }
});
function extra() {
  const t = document.querySelector('.cd[data-k="range"] [data-p="lo"] .ls')?.textContent || '';
  lowest = (t.match(/[\d,]+/) || [''])[0] ? +(t.match(/[\d,]+/)![0].replace(/,/g, '')) : 0;
  tipView();
}
const rcard = document.querySelector('.cd[data-k="range"]');
if (rcard) new MutationObserver(extra).observe(rcard, { subtree: true, childList: true, characterData: true });
if (panel) new MutationObserver(extra).observe(panel, { subtree: true, childList: true, characterData: true, attributes: true });
extra();
if (location.hash.startsWith('#fr-')) { const row = document.getElementById(location.hash.slice(1)) as HTMLDetailsElement | null; if (row) row.open = true; }
