// Card markup for the Mic page, rendered at build time.
const ic = (d: string) => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MIC = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>';
const RST = '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>';
const bigMic = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' + MIC + '</svg>';
const INFO: Record<string, [string, string, string, string]> = {
  rec: ['Hear yourself', 'Record 5 seconds, then listen', '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/>', 'Press Record and say a sentence.'],
  noise: ['Background noise', 'How quiet is your room?', '<path d="M3 12h2l2-5 3 10 3-7 2 4 2-2h4"/>', 'Stay quiet for 3 seconds.'],
  voice: ['Voice level', 'Too quiet, good or too loud?', '<path d="M4 18V14M9 18V9M14 18V5M19 18v-6"/>', 'Press Start and talk normally.'],
};
const BODY: Record<string, string> = {
  rec: `<div class="slot"><p class="say">Your voice plays back right after, so you hear what others hear.</p><div class="lv"><div class="cbar"><i></i></div><small class="hzn" data-st>Recording… 5</small></div></div><div class="ctl"><button class="pl" data-p="rec">Record</button></div>`,
  noise: `<div class="slot"><p class="say">The page listens to the room while you stay silent.</p><div class="lv"><div class="hzv"><span data-db>–</span> <small>dB</small></div><small class="hzn">Listening…</small></div></div><div class="ctl"><button class="pl" data-p="noise">Start</button></div>`,
  voice: `<div class="slot"><p class="say">Talk like you would on a call for 4 seconds.</p><div class="lv"><div class="zones"><span>Quiet</span><span>Good</span><span>Loud</span><i data-pk></i></div><small class="hzn" data-db2>–</small></div></div><div class="ctl"><button class="pl" data-p="voice">Start</button></div>`,
};
export const card = (k: string) => `<section class="cd" data-k="${k}"><div class="ch"><span class="ci">${ic(INFO[k][2])}</span><span class="ctt"><h2>${INFO[k][0]}</h2><small>${INFO[k][1]}</small></span><em>Not tested</em><button class="rst" data-reset aria-label="Reset ${INFO[k][0]}">${ic(RST)}</button></div><div class="bd">${BODY[k]}</div><div class="cf"><span class="q" aria-live="polite">${INFO[k][3]}</span></div></section>`;
const wave = '<div class="wv">' + Array.from({ length: 32 }, () => '<i></i>').join('') + '</div>';
export const top = (v: string) => `<section class="cd dk mic-top v${v}" data-k="mic"><div class="ch"><span class="ci">${ic(MIC)}</span><span class="ctt"><h1>Mic test</h1></span><em>Not tested</em><button class="rst" data-reset aria-label="Reset mic test">${ic(RST)}</button></div>
<div class="bd mstage">
  <button class="mbtn" data-p="mic"><span class="ring"></span>${bigMic}<b data-mt>Start mic</b></button>
  ${v === 'A' ? '<div class="mtr"><i data-lvl></i></div>' : ''}
  ${v === 'B' ? `<div class="wvw">${wave}<div class="dbn"><span data-live>–</span><small>dB</small></div></div>` : ''}
  ${v === 'C' ? '<div class="mtr z"><span>Quiet</span><span>Good</span><span>Loud</span><i data-lvl></i></div>' : ''}
</div>
<div class="cf"><span class="q" aria-live="polite">Press Start mic, then allow it.</span>${v === 'B' ? '<select class="dev" aria-label="Choose a mic" data-dev><option>Default mic</option></select>' : '<a class="ns" href="#fr-blocked">Mic blocked?</a>'}</div></section>`;
export const res = `<aside class="cd rs"><div class="rh"><h2>Your result</h2><small data-cnt>0 of 4 done</small><button class="rall" data-all>Reset all</button></div>${[['mic', 'Mic works'], ['rec', 'Hear yourself'], ['noise', 'Background noise'], ['voice', 'Voice level']].map(([k, l]) => `<div class="rr" data-r="${k}"><span>${l}</span><em>Not tested<small></small></em></div>`).join('')}<div class="also">Also test: <a href="/speaker-test">Speakers</a><a href="/headphone-test">Headphones</a><a href="/bass-test">Bass</a></div></aside>`;
