// Test names and the result panel of the Speaker page. Used at build time and again in the browser.
export type Res = Record<string, { ok: boolean; word: string; note: string; fix?: string }>;
export const KEYS = ['lr', 'tone', 'wire'];
export const NAME: Record<string, string> = { lr: 'Left and right', tone: 'Frequency test', wire: 'Polarity test' };
export type Extra = { normal?: boolean; picked?: boolean; before?: Record<string, string> };
// Final answer from the visitor's own three results, most serious first.
export const verdict = (res: Res, normal = false, picked = false): [string, string, string] => {
  if (KEYS.some((k) => !res[k])) return ['', 'Final result', 'Finish all three tests to see if your speakers are fine.'];
  const l = res.lr.word, t = res.tone, w = res.wire;
  if (l === 'No sound') return ['bad', 'Check a setting', 'No sound at all. Check the power, volume and output first.'];
  if (/silent/.test(l)) return ['bad', 'May be faulty', l + '. Swap the cables to see which part is the cause.'];
  if (t.fix === 'buzz') return ['bad', 'May be faulty', 'Something buzzes. Look for a loose part first.'];
  if (t.fix === 'high') return ['bad', 'May be faulty', 'Some sounds are missing. Try headphones to compare.'];
  if (/not heard/i.test(l)) return ['bad', 'Check the speaker', 'A speaker stayed silent. Check its cable and that your device is set to the right setup.'];
  if (l === 'Wrong place') return ['bad', 'Check the cables', 'A speaker plays from the wrong place. Check its cable and your speaker setting.'];
  if (l === 'Swapped') return ['bad', 'Check the cables', 'Left and right are on the wrong sides.'];
  if (w.fix) return ['bad', 'Check the wiring', 'One speaker seems to be wired backwards.'];
  if (!res.lr.ok) return ['bad', 'Check a setting', l === 'One quieter' ? 'One side is quieter. Check the balance first.' : 'Both sides play the same sound. Check Mono audio.'];
  if (t.fix === 'low' && picked && !normal) return ['bad', 'Check a setting', 'The bass is weaker than usual for your speakers.'];
  if (t.fix === 'low' && !normal) return ['ok', 'Good, but light on bass', 'Often normal for small speakers. <a href="#reach">Check yours ↓</a>'];
  return ['ok', 'Speakers are fine', t.fix === 'low' ? 'Both sides work, and the bass is normal for your speakers.' : 'Both sides work, and the sound is clear from low to high.'];
};
export const resultHTML = (res: Res, x: Extra = {}) => `<aside class="cd rs" aria-label="Your result"><div class="rh"><h2>Your result</h2><small>${Object.keys(res).length} of ${KEYS.length} done</small><button class="rall" data-all>Reset all</button></div>${(([c, t, p]) => `<div class="fin ${c}"><b>${t}</b><p>${p}</p></div>`)(verdict(res, x.normal, x.picked))}${KEYS.map((k) => { const r = res[k]; return `<div class="rr"${k !== 'lr' ? ` data-go="${k}" role="button" tabindex="0" aria-label="Go to ${NAME[k]}"` : ''}><span>${NAME[k]}${r && x.before?.[k] ? `<small class="bf">Before: ${x.before[k]}</small>` : ''}${r?.fix ? `<a href="#fr-${r.fix}" data-row="${r.fix}">See the fix ↓</a>` : ''}</span><em class="${r && r.word !== 'Skipped' ? (r.ok ? 'ok' : 'bad') : ''}">${r ? r.word : 'Not tested'}<small>${r ? r.note : ''}</small></em></div>`; }).join('')}<a class="rr rb" href="/bass-test/"><span>Bass test</span><em>Open →</em></a><div class="also">Also test: <a href="/headphone-test/">Headphones</a><a href="/mic-test/">Mic</a></div></aside>`;
export const resetIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/></svg>';
