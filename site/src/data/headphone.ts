// Headphone page text: fixes, the flip picture, the range ruler and FAQs.
export type Fix = { id: string; t: string; test: string; you?: string; ok?: boolean; why: string; steps: string[]; pic: string };
const P = (d: string) => `<svg viewBox="0 0 64 48" aria-hidden="true">${d}</svg>`;
const cupL = (c = '#CBD2DA', f = '#F6F8FA') => `<rect x="8" y="14" width="18" height="26" rx="8" fill="${f}" stroke="${c}" stroke-width="2.5"/>`;
const cupR = (c = '#CBD2DA', f = '#F6F8FA') => `<rect x="38" y="14" width="18" height="26" rx="8" fill="${f}" stroke="${c}" stroke-width="2.5"/>`;
const bandS = '<path d="M14 15V12a18 9 0 0 1 36 0v3" fill="none" stroke="#CBD2DA" stroke-width="3" stroke-linecap="round"/>';
export const fixes: Fix[] = [
  { id: 'silent', t: 'One ear is silent', test: 'Left and right', why: 'Usually the plug, a phone case or one earbud that lost its pairing.', steps: ['Push the plug in all the way. Take off a thick phone case if it blocks the socket.', 'Wireless: put both earbuds in the case for 10 seconds, then take them out and pair again.', 'Try a second pair on this device. Works? Your first pair is at fault.', 'Try your pair on another device. Works? The problem is the first device or its settings.', 'Using a cable or USB-C adapter? Swap it. Works? The cable or adapter was the problem.'], pic: P(bandS + cupL('#14B8A6', '#E6FAF7') + cupR('#E5484D', '#FDECEC') + '<path d="M44 24l6 6M50 24l-6 6" stroke="#E5484D" stroke-width="2.5" stroke-linecap="round"/>') },
  { id: 'swap', t: 'Left and right are swapped', test: 'Left and right', why: 'The pair is on backwards, or a swap setting is on.', steps: ['Look for a small L and R inside the band or on each earbud, and wear L on your left ear.', 'Still swapped? Turn off any “swap left and right” option in your audio app.'], pic: P(bandS + cupL() + cupR() + '<path d="M20 8h24M40 4l4 4-4 4M44 44H20M24 40l-4 4 4 4" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>') },
  { id: 'uneven', t: 'One ear is louder', test: 'Balance', why: 'Earwax on the mesh, a loose ear tip or a balance setting.', steps: ['Brush the mesh of the quiet side with a dry, soft toothbrush. Do not use water.', 'Try the next ear tip size. A loose tip on one side sounds quieter.', 'Turn off noise cancelling, then run Balance again.', 'Check the balance slider. Windows: Settings › Sound › your headphones. Mac: System Settings › Sound › Output. iPhone: Settings › Accessibility › Audio & Visual. Android: Settings › Accessibility › Audio adjustment.'], pic: P(bandS + cupL('#14B8A6', '#E6FAF7') + cupR('#14B8A6', '#14B8A6') + '<path d="M2 27h4M58 21v12M62 23v8" stroke="#14B8A6" stroke-width="2.5" stroke-linecap="round"/>') },
  { id: 'bass', t: 'Bass sounds weak', test: 'Low and high', why: 'On earbuds, weak bass is almost always a seal problem, not a broken driver.', steps: ['Try a bigger ear tip and push the earbud in with a small twist.', 'Press Lowest again. A better seal brings the number down.', 'Over-ear pair: check the pads are not flat or cracked.'], pic: P('<path d="M4 34c6-14 10-14 16 0s10 14 16 0" fill="none" stroke="#CBD2DA" stroke-width="2.5"/><path d="M4 34c6-6 10-6 16 0" fill="none" stroke="#14B8A6" stroke-width="3"/><circle cx="48" cy="24" r="10" fill="#E6FAF7" stroke="#14B8A6" stroke-width="2.5"/><circle cx="48" cy="24" r="4" fill="#14B8A6"/>') },
  { id: 'high', t: 'High notes stop early', test: 'Low and high', why: 'This is often your hearing, not the headphones. Many adults stop hearing tones between 15,000 and 17,000 Hz.', steps: ['Run Highest on a second pair. If both stop near the same Hz, it is your ears.', 'If only this pair stops early, its tweeter side may be worn or blocked by wax.'], pic: P('<path d="M4 30c3-8 5-8 8 0s5 8 8 0 4-8 6 0 3 6 4 0 2-5 3 0" fill="none" stroke="#14B8A6" stroke-width="2.5"/><path d="M40 30h20" stroke="#CBD2DA" stroke-width="2.5" stroke-dasharray="3 4"/>') },
  { id: 'call', t: 'Sound is flat, the same in both ears', test: 'Stereo or mono', why: 'A Bluetooth call mode, a cheap adapter or the Mono audio setting sends one signal to both ears.', steps: ['Windows: in Sound settings, pick the entry named Stereo, not Hands-Free.', 'Close apps that use the mic, such as Zoom or Discord, then play again.', 'Turn off Mono audio. iPhone: Settings › Accessibility › Audio & Visual. Android: Settings › Accessibility. Windows: Settings › Accessibility › Audio.', 'Wired with a USB-C adapter? Try another adapter.'], pic: P('<rect x="22" y="6" width="20" height="36" rx="4" fill="#F6F8FA" stroke="#CBD2DA" stroke-width="2.5"/><path d="M8 18c-4 4-4 8 0 12M56 18c4 4 4 8 0 12" fill="none" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round"/>') },
];
export const faq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  [
  "Why is one of my ears quieter than the other?",
  "Check Balance first",
  "ok",
  "Open the Balance card and press Start. A steady tone plays in both ears, and you drag the slider until it sits in the middle of your head. If you must push toward L or R, your gear is uneven. Check your device’s balance setting, then retest."
  ],
  [
  "Why do I hear nothing in one ear?",
  "Test each ear separately",
  "ok",
  "Tap the left ear on the headphone diagram, then the right. Each tap plays a sound in that ear only, so you’ll hear which side is silent. If one stays quiet, raise the volume slider and open the No sound? link, then try another device."
  ],
  [
  "How do I know if my left and right are swapped?",
  "Tap left ear first",
  "ok",
  "Follow the instruction to tap the left ear first. The sound should play in the left side of your headphones. If it comes from the right, your headphones are on backwards or your device has the channels reversed. Flip them around, then tap both ears again."
  ],
  [
  "Why doesn’t the sound move between my ears?",
  "Likely mono or wrong output",
  "warn",
  "Use the Stereo or mono card and press Start. It takes 6 seconds, and a sound glides from your left ear to your right, twice. If it stays in the middle or one side, your audio is mono or the wrong output is chosen. Check your device settings and retest."
  ],
  [
  "Why do my earbuds have no bass?",
  "Often a poor seal",
  "warn",
  "Press the Lowest button in the Low and high card. It plays from 200 down to 20 Hz, and you press It’s gone the moment the sound disappears. If it fades early, try a bigger ear tip or a tighter fit, then press it again."
  ],
  [
  "Why can’t I hear the highest tones?",
  "Often normal",
  "ok",
  "Press Highest in the Low and high card. It runs from 8,000 up to 20,000 Hz. Press It’s gone the moment the sound disappears, and the page saves that number. Many people lose the top end, so retest on another pair before blaming yours."
  ],
  [
  "Why does my result still say Not tested?",
  "That row isn’t finished",
  "ok",
  "Each row in the Your result panel stays Not tested until you finish its card. Progress reads 0 of 4 done at the start, covering the ear test, Balance, Low and high, and Stereo or mono. Run each one, or press Reset all to start over."
  ],
  [
  "How do I redo a test I messed up?",
  "Use that card’s reset",
  "ok",
  "Each card has its own reset button next to the Not tested badge. Press it to clear just that test, like Balance or Stereo or mono, and run it again. Reset all in the Your result panel clears every row, so use it only to start fresh."
  ],
  [
  "Where do I test my speakers or mic instead?",
  "Use the menu at the top",
  "ok",
  "This page is built for headphones, with one sound per ear. For loudspeakers, use Speaker test in the menu at the top, or the Speakers link under Also test. Mic test and Bass test in the same menu cover the microphone and low end."
  ],
  [
  "Is it safe to play the tones through my headphones?",
  "Yes, keep it low",
  "warn",
  "Start with the volume slider low; it shows 30% on the page. Tap one ear and raise it only until you hear the tone. Loud steady tones can hurt, so turn it down if anything feels uncomfortable, especially before you press Start in Balance."
  ]
];
export const chip = (f: Fix) => `<em class="yc" data-chip="${f.id}">${f.test}</em>`;
const flipPic = (louder: 'same' | 'moved') => `<svg viewBox="0 0 220 96" aria-hidden="true">
  <g><circle cx="58" cy="50" r="26" fill="#F6F8FA" stroke="#CBD2DA" stroke-width="2"/><text x="58" y="54" text-anchor="middle" font-size="11" fill="#4B5563">You</text>
  <rect x="22" y="36" width="12" height="28" rx="5" fill="${louder === 'same' ? '#14B8A6' : '#14B8A6'}"/><rect x="82" y="36" width="12" height="28" rx="5" fill="#E6FAF7" stroke="#14B8A6" stroke-width="2"/><text x="28" y="80" text-anchor="middle" font-size="10" fill="#4B5563">A</text><text x="88" y="80" text-anchor="middle" font-size="10" fill="#4B5563">B</text></g>
  <path d="M104 50h14" stroke="#9AA4B2" stroke-width="2"/><path d="M114 45l5 5-5 5" fill="none" stroke="#9AA4B2" stroke-width="2"/>
  <g><circle cx="164" cy="50" r="26" fill="#F6F8FA" stroke="#CBD2DA" stroke-width="2"/><text x="164" y="54" text-anchor="middle" font-size="11" fill="#4B5563">You</text>
  <rect x="128" y="36" width="12" height="28" rx="5" ${louder === 'same' ? 'fill="#14B8A6"' : 'fill="#E6FAF7" stroke="#14B8A6" stroke-width="2"'}/><rect x="188" y="36" width="12" height="28" rx="5" ${louder === 'same' ? 'fill="#E6FAF7" stroke="#14B8A6" stroke-width="2"' : 'fill="#14B8A6"'}/><text x="134" y="80" text-anchor="middle" font-size="10" fill="#4B5563">B</text><text x="194" y="80" text-anchor="middle" font-size="10" fill="#4B5563">A</text></g></svg>`;
export const flip = `<div class="flip"><div><div class="fp">${flipPic('moved')}</div><b>The loud side moved with cup A</b><p>The headphones are uneven. Clean or replace that side.</p></div><div><div class="fp">${flipPic('same')}</div><b>The loud side stayed on your left ear</b><p>Your ears hear differently. A hearing check can tell you more.</p></div></div>`;
const ticks = [[20, '20'], [100, '100'], [1000, '1,000'], [8000, '8,000'], [20000, '20,000']] as const;
const xp = (f: number) => (Math.log10(f / 20) / 3) * 100;
export const ruler = `<div class="rul"><div class="bar"><span class="typ" style="left:${xp(15000)}%;width:${xp(17000) - xp(15000)}%"></span><span class="you" data-ru style="left:0;width:0"></span></div>
  <div class="tk">${ticks.map(([f, l]) => `<span style="left:${xp(f)}%">${l}</span>`).join('')}</div>
  <ul class="lg"><li><i class="l1"></i><span data-rl>Run Low and high to see your range</span></li><li><i class="l2"></i>Many adults stop between 15,000 and 17,000 Hz</li><li><i class="l3"></i>Hearing clinics test up to 8,000 Hz</li></ul><span class="clin" style="left:${xp(8000)}%"></span></div>`;

// Real problems from owner posts and support pages.
const T = '#14B8A6', G = '#CBD2DA', R = '#E5484D', A = '#F59E0B', BG = '#F6F8FA';
const S = (d: string, vb = '0 0 120 80') => `<svg viewBox="${vb}" aria-hidden="true">${d}</svg>`;
const bud = (x: number, c: string, f = BG) => `<path d="M${x} 24a12 12 0 0 1 24 0v8a12 12 0 0 1-8 11v19a4 4 0 0 1-8 0V43a12 12 0 0 1-8-11z" fill="${f}" stroke="${c}" stroke-width="2.5"/>`;
const pad = (c = G) => `<rect x="22" y="26" width="76" height="34" rx="17" fill="${BG}" stroke="${c}" stroke-width="2.5"/><circle cx="42" cy="43" r="6" fill="none" stroke="${c}" stroke-width="2"/><circle cx="78" cy="43" r="6" fill="none" stroke="${c}" stroke-width="2"/><rect x="56" y="54" width="8" height="6" rx="1" fill="${c}"/>`;
export const real = [
  { tag: 'AirPods', pic: S(bud(30, T, '#E6FAF7') + bud(66, A) + '<circle cx="78" cy="22" r="3" fill="#B08968"/><circle cx="72" cy="28" r="2" fill="#B08968"/>'), text: 'Your right AirPod has been getting quieter for weeks. Moving the balance slider only turns the left one down.', fix: 'uneven', link: 'Clean the mesh first', src: 'Apple Community' },
  { tag: 'Galaxy Buds', pic: S(bud(30, T, '#E6FAF7') + bud(66, R, '#FDECEC') + '<path d="M74 70l8 8M82 70l-8 8" stroke="' + R + '" stroke-width="2.5" stroke-linecap="round"/>'), text: 'You take your Galaxy Buds out of the case. One plays music, the other stays silent.', fix: 'silent', link: 'Pair both buds again', src: 'Samsung support' },
  { tag: 'PS5 controller', pic: S(pad() + '<path d="M60 60v12h22" fill="none" stroke="' + G + '" stroke-width="2.5"/><rect x="82" y="64" width="14" height="14" rx="5" fill="#E6FAF7" stroke="' + T + '" stroke-width="2"/>'), text: 'Your new headset plays only in the left cup when it’s plugged into the PS5 controller.', fix: 'silent', link: 'Find which part is at fault', tip: 'Plug the headset into your phone and test again. Both sides work? The controller port is at fault.', src: 'Razer Insider, GTPlanet' },
  { tag: 'Xbox controller', pic: S(pad() + '<path d="M30 14h60M84 9l6 5-6 5M36 74H96M42 69l-6 5 6 5" fill="none" stroke="' + A + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 120 84'), text: 'On Xbox, a teammate on your left sounds like they’re on your right.', fix: 'swap', link: 'Fix swapped sides', src: 'Microsoft Community, iFixit' },
  { tag: 'Teams · Zoom', pic: S('<rect x="14" y="14" width="56" height="40" rx="6" fill="' + BG + '" stroke="' + G + '" stroke-width="2.5"/><circle cx="42" cy="32" r="8" fill="none" stroke="' + G + '" stroke-width="2.5"/><path d="M78 40h8v-8h8v16h8V24" fill="none" stroke="' + A + '" stroke-width="2.5" stroke-linejoin="round"/>'), text: 'Music sounds great until you join a Teams call. Then everything turns thin and flat, like a phone line.', fix: 'call', link: 'Get stereo back', src: 'Microsoft Q&A, Discord support' },
  { tag: 'USB-C adapter', pic: S('<rect x="10" y="32" width="40" height="16" rx="4" fill="' + BG + '" stroke="' + G + '" stroke-width="2.5"/><path d="M50 40h20" stroke="' + G + '" stroke-width="2.5"/><rect x="70" y="34" width="22" height="12" rx="3" fill="#FFF4E0" stroke="' + A + '" stroke-width="2"/><path d="M92 40h18" stroke="' + G + '" stroke-width="2.5"/>'), text: 'With a cheap USB-C adapter, your wired earphones play from one side only, or both sides sound the same.', fix: 'silent', link: 'Try the swap steps', src: 'Samsung Community' },
];
