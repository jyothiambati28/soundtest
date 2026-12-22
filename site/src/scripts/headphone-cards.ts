// Card markup for the Headphone page, rendered at build time.
// MOCK ONLY: three layouts for the Headphone page, in the Speaker page's style. Buttons play real sound.

const ic = (d: string) => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const rst = '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>';
const cup = (on = false) => `<svg viewBox="0 0 70 96" width="70" height="96" aria-hidden="true"><rect x="8" y="14" width="54" height="72" rx="22" fill="#171C23" stroke="currentColor" stroke-width="3"/><rect x="20" y="28" width="30" height="44" rx="12" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/></svg>`;
const band = '<svg class="band" viewBox="0 0 300 70" aria-hidden="true"><path d="M40 66V48a110 44 0 0 1 220 0v18" fill="none" stroke="#46525F" stroke-width="7" stroke-linecap="round"/></svg>';
const head = '<svg class="head" viewBox="0 0 190 150" aria-hidden="true"><ellipse cx="95" cy="78" rx="62" ry="70" fill="#171C23" stroke="#46525F" stroke-width="3"/><path d="M86 10l9-9 9 9" fill="none" stroke="#46525F" stroke-width="3" stroke-linejoin="round"/><text x="95" y="82" text-anchor="middle" font-size="12" fill="#9AA4B2" font-family="system-ui">You</text></svg>';
const INFO: Record<string, [string, string, string]> = {
  lr: ['Headphone test', '', '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>'],
  bal: ['Balance', 'Is one ear louder?', '<path d="M12 4v16M5 8h14M5 8l-3 6h6zM19 8l-3 6h6z"/>'],
  range: ['Low and high', 'How far can they play?', '<path d="M2 12c2-8 5-8 7 0s4 8 5.5 0 2.5-8 3.5 0 1.5 6 2 0"/>'],
  rattle: ['Bass rattle', 'Does a driver buzz?', '<path d="M3 12h3l2-6 3 12 3-9 2 5h5"/>'],
  wire: ['Wired right', 'Is one ear reversed?', '<path d="M4 8h8M8 4v8M14 17h6"/>'],
};
const START: Record<string, string> = { lr: 'Tap the left ear first.', bal: 'Press Start, then move the slider.', range: 'Press each one.', rattle: 'Takes 8 seconds.', wire: 'Press Start.' };
const ANS: Record<string, [string, string][]> = {
  lr: [['ok', 'Yes'], ['other', 'Other ear'], ['none', 'Nothing']],
  bal: [['mid', 'It’s in the middle']], range: [['gone', 'It’s gone']],
  rattle: [['ok', 'Clean'], ['bad', 'It rattled']], wire: [['good', 'Normal'], ['bad', 'Flipped'], ['same', 'Same']],
};
const balBody = (inner = false) => `<div class="balw${inner ? ' in' : ''}"><div class="slot sm"><p class="say">A steady tone plays in both ears. Drag until it sits in the middle of your head.</p><div class="lv"><div class="hzv"><span data-bv>Centre</span></div></div></div><div class="sl"><span>L</span><input type="range" min="-100" max="100" value="0" step="5" aria-label="Balance" data-bal><span>R</span></div>${inner ? '' : '<div class="ctl"><button class="pl" data-p="bal">Start</button></div>'}</div>`;
const lane = (p: string, l: string, d: string) => `<button data-p="${p}"><span class="ic2"></span><span><b>${l}</b><small data-live>${d}</small></span><span></span><em class="ls"></em></button>`;
const body: Record<string, (v: string) => string> = {
  lr: (v) => `<div class="ears ${v}">${v === 'c' ? head : band}<div class="pair">${[['L', 'Left'], ['R', 'Right']].map(([c, l]) => `<button class="sbtn eb" data-p="${c}">${cup()}${l} ear<small>Tap to play</small></button>`).join('')}</div></div>${v === 'b' ? '<div class="inbal"><b>Balance</b><div class="sl"><span>L</span><input type="range" min="-100" max="100" value="0" step="5" aria-label="Balance" data-bal><span>R</span></div><button class="pl sm2" data-p="bal">Check</button></div>' : ''}`,
  bal: () => balBody(),
  range: () => `<div class="lanes">${lane('lo', 'Lowest', '200 down to 20 Hz')}${lane('hi', 'Highest', '8,000 up to 20,000 Hz')}</div><p class="tip">Stop each one the moment the sound is gone.</p>`,
  rattle: () => `<div class="slot"><p class="say">A deep sound climbs from 20 to 200 Hz. Listen for a buzz.</p><div class="lv"><div class="hzv"><span data-hz>20</span> <small>Hz</small></div><svg class="dw" viewBox="0 0 300 72" preserveAspectRatio="none" aria-hidden="true"><path/></svg></div></div><div class="ctl"><button class="pl" data-p="rattle">Start</button></div>`,
  wire: () => `<div class="slot"><p class="say">One sound plays two ways. Normal should sit inside your head, in the middle.</p><div class="lv"><svg class="hd2" viewBox="0 0 200 80" aria-hidden="true"><ellipse cx="100" cy="42" rx="40" ry="32" fill="#F6F8FA" stroke="#CBD2DA" stroke-width="2"/><circle class="dot" cx="100" cy="42" r="10" fill="#14B8A6"/><g class="spread" fill="#F59E0B"><circle cx="52" cy="42" r="7"/><circle cx="148" cy="42" r="7"/></g></svg></div></div><div class="ctl"><div class="seg"><button data-p="n">Normal</button><button data-p="f">Flipped</button></div><button class="pl" data-p="n">Start</button></div>`,
};
export const card = (k: string, v: string) => `<section class="cd ${k === 'lr' ? 'dk' : ''}" data-k="${k}"><div class="ch"><span class="ci">${ic(INFO[k][2])}</span><span class="ctt">${k === 'lr' ? '<h1>' : '<h2>'}${INFO[k][0]}${k === 'lr' ? '</h1>' : '</h2>'}${INFO[k][1] ? `<small>${INFO[k][1]}</small>` : ''}</span><em>Not tested</em><button class="rst" data-reset aria-label="Reset ${INFO[k][0]}">${ic(rst)}</button></div><div class="bd">${body[k](v)}</div><div class="cf"><span class="q" aria-live="polite">${START[k]}</span>${(k === 'lr' && v === 'b' ? [...ANS.lr, ...ANS.bal] : ANS[k]).map(([a, l]) => `<button data-a="${a}" hidden>${l}</button>`).join('')}</div>${k === 'lr' ? '<div class="vol"><span>Volume</span><input type="range" min="0" max="100" value="30" aria-label="Volume" data-vol><span data-vv>30%</span><a href="/#fr-nosound">No sound?</a></div>' : ''}</section>`;
export const res = (keys: string[]) => `<aside class="cd rs"><div class="rh"><h2>Your result</h2><small data-cnt>0 of ${keys.length} done</small><button class="rall" data-all>Reset all</button></div>${keys.map((k) => `<div class="rr" data-r="${k}"><span>${k === 'lr' ? 'Left and right' : INFO[k][0]}</span><em>Not tested<small></small></em></div>`).join('')}<div class="also">Also test: <a href="/speaker-test">Speakers</a><a href="/mic-test">Mic</a><a href="/bass-test">Bass</a></div></aside>`;
