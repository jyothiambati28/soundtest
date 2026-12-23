// Links the Mic results to the fix rows and the two dB scales below the tool.
import { zone } from './mic-scale';
const res = (k: string) => document.querySelector<HTMLElement>(`[data-r="${k}"] em`)!;
const word = (e: HTMLElement) => e.firstChild?.textContent || '';
const small = (e: HTMLElement) => e.querySelector('small')?.textContent || '';
const dbOf = (e: HTMLElement) => (e.className ? small(e).match(/-?\d+(?= dB)/) : null);
function update() {
  const mic = res('mic'), voice = res('voice'), noise = res('noise'), marks: Record<string, [string, string] | undefined> = {};
  if (mic.className === 'bad') marks[({ Blocked: 'blocked', 'In use': 'busy' } as Record<string, string>)[word(mic)] || 'none'] = [word(mic), 'bad'];
  if (mic.className === 'ok') marks.blocked = marks.none = marks.busy = ['Mic works', 'ok'];
  const v = dbOf(voice), n = dbOf(noise);
  if (v) { const t = `Loudest ${v[0]} dB`; if (voice.className === 'ok') marks.quiet = marks.loud = [t, 'ok']; else marks[word(voice) === 'Too loud' ? 'loud' : 'quiet'] = [t, 'bad']; }
  if (n) marks.noise = [`Your room: ${n[0]} dB`, noise.className];
  document.querySelectorAll<HTMLElement>('[data-chip]').forEach((c) => {
    const m = marks[c.dataset.chip!], row = c.closest('details')!;
    c.dataset.def ??= c.textContent!;
    c.textContent = m ? m[0] : c.dataset.def; c.className = 'yc ' + (m ? m[1] : '');
    if (m?.[1] === 'bad') { if (!row.dataset.auto) { row.open = true; row.dataset.auto = '1'; } }
    else if (row.dataset.auto) { row.open = false; delete row.dataset.auto; }
  });
  const show = (k: string, d: RegExpMatchArray | null, pos: (x: number) => number) => {
    const sc = document.querySelector<HTMLElement>(`[data-sc="${k}"]`)!, x = d ? Math.min(100, Math.max(0, pos(+d[0]))) : 0;
    sc.classList.toggle('on', !!d); sc.style.setProperty('--x', x + '%'); sc.querySelector('em')!.textContent = d ? `You: ${d[0]} dB` : '';
    document.querySelector<HTMLElement>(`[data-tip="${k}"]`)!.style.visibility = d ? 'hidden' : '';
  };
  show('noise', n, (x) => ((x + 90) / 90) * 100); show('voice', v, zone);
}
new MutationObserver(update).observe(document.querySelector('.rs')!, { subtree: true, childList: true, characterData: true, attributes: true });
const openRow = (hash: string) => { if (hash.startsWith('#fr-')) { const r = document.querySelector<HTMLDetailsElement>(hash); if (r) r.open = true; } };
document.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#fr-"]'); if (a) openRow(a.hash); });
openRow(location.hash);
