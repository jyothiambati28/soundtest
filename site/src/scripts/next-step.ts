// Hick's Law on the Headphone and Mic pages: one bright button, and the result row of the next test.
export function nextStep(pg: HTMLElement, el: HTMLElement | null, row: string) {
  pg.querySelectorAll('.nx').forEach((e) => e.classList.remove('nx'));
  el?.classList.add('nx');
  const rows = [...pg.querySelectorAll<HTMLElement>('[data-r]')];
  rows.forEach((r, i) => {
    const em = r.querySelector('em')!, open = !em.className, on = open && r.dataset.r === row;
    r.classList.toggle('now', on);
    if (open) em.innerHTML = !on ? 'Not tested' : i ? `<a href="#t-${row}">Next ↓</a>` : 'Next';
  });
  pg.classList.toggle('all-ok', rows.every((r) => r.querySelector('em.ok')));
}
