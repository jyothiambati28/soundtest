// Card markup for the Speaker page. Used at build time (so the tool is in the HTML)
// and again in the browser when a card is reset.
export type Res = Record<string, { ok: boolean; word: string; note: string; fix?: string }>;
const svg = (d: string) => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const KEYS = ['lr', 'tone', 'buzz', 'wire'];
const INFO: Record<string, [string, string]> = {
  lr: ['Speaker test', '<rect x="3" y="5" width="6" height="14" rx="1.5"/><rect x="15" y="5" width="6" height="14" rx="1.5"/>'],
  tone: ['Low, middle, high', '<path d="M5 20v-5M12 20V10M19 20V4"/>'],
  buzz: ['Buzz and rattle', '<path d="M3 12h3l2-6 3 12 3-9 2 5h5"/>'],
  wire: ['Speakers in sync', '<path d="M4 8h8M8 4v8M14 17h6"/>'],
};
const SUB: Record<string, string> = { tone: 'Can you hear all three?', buzz: 'Is a part loose?', wire: 'Is one wired backwards?' };
export const hz = (n: number) => n.toLocaleString('en-US') + ' Hz';
export const TONES: Record<string, [string, number, number, string]> = { low: ['Low', 110, 1.5, 'drum'], mid: ['Middle', 1000, 4, 'voice'], high: ['High', 7000, 9, 'whistle'] };
const flow = (w: number, per: number, amp: number, h: number) => { let d = ''; for (let x = -per; x <= w + per; x += 2) d += `${x === -per ? 'M' : 'L'}${x} ${(h / 2 + amp * Math.sin((x / per) * Math.PI * 2)).toFixed(1)}`; return d; };
const LANE: Record<string, [number, number, string, string]> = { low: [90, 14, '7s', '1.3s'], mid: [30, 11, '4s', '.5s'], high: [11, 8, '2.4s', '.16s'] };
const lanes = `<div class="lanes">${Object.entries(TONES).map(([c, [l, , , d]]) => `<button data-p="${c}"><span class="ic2"></span><span><b>${l}</b><small>${hz(TONES[c][1])} · ${d}</small></span><svg viewBox="0 0 180 38" preserveAspectRatio="none" aria-hidden="true"><path style="--p:${LANE[c][0]}px;--s:${LANE[c][2]};--f:${LANE[c][3]}" d="${flow(180, LANE[c][0], LANE[c][1], 38)}"/></svg><em class="ls"></em></button>`).join('')}</div>`;
const win = (x: number, y: number, w: number, h: number, per: number, amp: number, dir: number, c = '') => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:hidden"><g class="${c}"><path class="wl fx" style="--p:${dir * per}px" d="${flow(w, per, amp, h)}"/></g></svg>`;
const spk = (x: number, n: string, c: string) => `<rect x="${x}" y="14" width="52" height="80" rx="9" fill="#1B2430"/><circle cx="${x + 26}" cy="32" r="6" fill="#46525F"/><circle cx="${x + 26}" cy="64" r="19" fill="#2A323C"/><circle class="cn ${c}" cx="${x + 26}" cy="64" r="12" fill="#5EEAD4"/><text x="${x + 26}" y="110" text-anchor="middle" font-size="12.5" fill="#4B5563">${n}</text>`;
const seg = '<div class="seg"><button data-p="n">Normal</button><button data-p="f">Flipped</button></div>';
const scene = `<svg viewBox="0 0 340 116" role="img" aria-label="Sound from the left and right speaker meets at you. Together it is strong. Flipped, it cancels out.">${spk(2, 'Left', '')}${spk(286, 'Right', 'rt')}${win(60, 42, 66, 44, 33, 14, 1)}${win(214, 42, 66, 44, 33, 14, -1, 'inv')}<g class="no"><circle cx="170" cy="60" r="36" fill="#CCFBF1"/><circle cx="170" cy="60" r="26" fill="#5EEAD4"/></g><g class="fo"><circle cx="170" cy="60" r="22" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 4"/></g><circle cx="170" cy="60" r="15" fill="#1B2430"/><text x="170" y="64" text-anchor="middle" font-size="11" fill="#fff">You</text><text class="no" x="170" y="112" text-anchor="middle" font-size="13" fill="#0F7A6C">Strong bass</text><text class="fo" x="170" y="112" text-anchor="middle" font-size="13" fill="#92400E">Weak bass</text></svg>`;
const sres = `<div class="sres"><svg viewBox="0 0 44 44" aria-hidden="true"><g class="rg"><circle cx="22" cy="22" r="22" fill="#D1FAE5"/><path d="M13 23l6 6 12-13" fill="none" stroke="#047857" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g><g class="rb"><circle cx="22" cy="22" r="22" fill="#FEE2E2"/><path d="M15 15l14 14M29 15L15 29" stroke="#B91C1C" stroke-width="4" stroke-linecap="round"/></g></svg><div class="rg"><b>Your speakers work together</b><p>Both push at the same time, so the bass is full.</p></div><div class="rb"><b>One speaker is wired backwards</b><ol><li>Turn the sound off.</li><li>Go behind one speaker.</li><li>Swap its two wires.</li></ol></div></div>`;
const body: Record<string, string> = {
  lr: `<p class="hint">Tap a speaker. Only that one should play.</p><div class="pair">${[['L', 'Left'], ['R', 'Right']].map(([c, l]) => `<button class="sbtn" data-p="${c}"><span class="box"><i></i><i></i></span>${l}<small>Tap to play</small></button>`).join('')}</div>`,
  tone: lanes,
  buzz: `<div class="slot"><p class="say">A low sound climbs from 40 to 900 Hz. Listen for a buzz.</p><div class="lv"><div class="hzv"><span data-hz>40</span> <small>Hz</small></div><svg class="dw" viewBox="0 0 300 72" preserveAspectRatio="none" aria-hidden="true"><path/></svg></div></div><div class="ctl"><button class="pl" data-p="buzz">Start</button></div>`,
  wire: `<div class="sy"><div class="slot"><p class="say">For two separate speakers joined by wires. Skip this on a laptop or phone.</p><div class="lv">${scene}</div></div><div class="ctl">${seg}<button class="pl" data-p="n">Start</button></div></div>${sres}`,
};
export const START: Record<string, string> = { lr: 'Tap the left speaker first.', tone: 'Press each one.', buzz: 'Takes 10 seconds.', wire: 'Sit between your speakers.' };
const ANS: Record<string, [string, string][]> = { lr: [['ok', 'Yes'], ['other', 'Other side'], ['none', 'Nothing']], tone: [['ok', 'Clear'], ['buzz', 'Buzzy'], ['none', 'Nothing']], buzz: [['ok', 'Clean'], ['bad', 'It buzzed']], wire: [['good', 'Normal'], ['bad', 'Flipped'], ['same', 'Same']] };
const resetIcon = svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>');

export function cardHTML(k: string) {
  const h = k === 'lr' ? 'h1' : 'h2';
  return `<section class="cd ${k === 'lr' ? 'dk' : ''}" aria-label="${INFO[k][0]}"><div class="ch"><span class="ci">${svg(INFO[k][1])}</span><span class="ctt"><${h}>${INFO[k][0]}</${h}>${SUB[k] ? `<small>${SUB[k]}</small>` : ''}</span><em>Not tested</em><button class="rst" data-reset aria-label="Reset ${INFO[k][0]}" title="Reset this test">${resetIcon}</button></div><div class="bd">${body[k]}</div><div class="cf"><span class="q" aria-live="polite">${START[k]}</span>${ANS[k].map(([a, l]) => `<button data-a="${a}" hidden>${l}</button>`).join('')}</div>${k === 'lr' ? '<div class="vol"><span>Volume</span><input type="range" min="0" max="100" value="30" aria-label="Volume"><span data-vv>30%</span><a href="/#fr-nosound">No sound?</a></div>' : ''}</section>`;
}

export function resultHTML(res: Res) {
  return `<aside class="cd rs" aria-label="Your result"><div class="rh"><h2>Your result</h2><small>${Object.keys(res).length} of ${KEYS.length} done</small><button class="rall" data-all>Reset all</button></div>${KEYS.map((k) => {
    const r = res[k];
    return `<div class="rr"><span>${k === 'lr' ? 'Left and right' : INFO[k][0]}${r?.fix ? `<a href="#fr-${r.fix}" data-row="${r.fix}">See the fix ↓</a>` : ''}</span><em class="${r ? (r.ok ? 'ok' : 'bad') : ''}">${r ? r.word : 'Not tested'}<small>${r ? r.note : ''}</small></em></div>`;
  }).join('')}<div class="also">Also test: <a href="/headphone-test">Headphones</a><a href="/mic-test">Mic</a><a href="/bass-test">Bass</a></div></aside>`;
}
