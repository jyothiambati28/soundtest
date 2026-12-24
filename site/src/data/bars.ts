// Left and right level bars, used by the fixes and situations cards.
export const bars = (l: number, r: number, k = '') => `<span class="lr ${k}" aria-hidden="true"><b>${k === 'swapped' ? 'R' : 'L'}</b><i><u style="width:${l}%"></u></i><b>${k === 'swapped' ? 'L' : 'R'}</b><i><u style="width:${r}%"></u></i></span>`;
