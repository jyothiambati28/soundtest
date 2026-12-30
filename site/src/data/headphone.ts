// Headphone page text: fixes, the flip picture, the range ruler and FAQs.
export type Fix = { id: string; t: string; test: string; why: string; set?: [string, string]; steps: string[] };
// Pictures: a pair of headphones or a few bars, drawn to show the problem.
const cup = (x: number, c = '', t = '') => `<g class="${c}"><rect x="${x}" y="36" width="26" height="38" rx="11"/>${t ? `<text x="${x + 13}" y="62" style="font-size:17px">${t}</text>` : ''}</g>`;
const band = '<path d="M55 36v-4a45 24 0 0 1 90 0v4"/>';
const w = (x: number, n: number, d: number) => [0, 1, 2].slice(0, n).map((i) => `<path class="on" d="M${x + d * i * 8} ${49 - i * 4}q${d * (4 + i * 2)} ${6 + i * 4} 0 ${12 + i * 8}"/>`).join('');
const bar = (v: number[]) => v.map((h, i) => (h ? `<rect class="fi" x="${52 + i * 36}" y="${72 - h}" width="24" height="${h}" rx="5"/>` : `<rect class="off da" x="${52 + i * 36}" y="16" width="24" height="56" rx="5"/>`)).join('');
const drawn: Record<string, string> = {
  nosound: band + cup(42, 'off da') + cup(132, 'off da') + '<path class="wa" d="M93 48l14 14M107 48l-14 14"/>',
  silent: band + cup(42) + w(75, 3, 1) + cup(132, 'off da'),
  uneven: band + cup(42) + w(75, 3, 1) + cup(132) + w(125, 1, -1),
  swap: band + cup(42, '', 'R') + cup(132, '', 'L') + '<path class="wa" d="M86 49h28l-6-6M114 63H86l6 6"/>',
  mono: band + cup(42, '', 'L') + cup(132, '', 'L') + '<path class="wa" d="M90 51h20M90 61h20"/>',
  dir: band + cup(42) + cup(132) + '<path class="wa" d="M93 48a7 7 0 1 1 10 7q-3 2-3 5M100 67v.5"/>',
  crackle: band + cup(42) + cup(132) + '<path class="wa" d="M76 56h6l5-12 8 24 8-26 8 26 6-12h7"/>',
  call: bar([0, 50, 0]), bass: bar([0, 38, 50]), high: bar([50, 38, 0]),
};
export const fixPic = (k: string) => `<svg viewBox="0 0 200 84" aria-hidden="true">${drawn[k]}</svg>`;
// The first choice in the fix section: [name, picture, fixes inside].
export const fixGroups: [string, string, string[]][] = [
  ['Silent or quiet', 'silent', ['nosound', 'silent', 'uneven']],
  ['Wrong side', 'swap', ['swap', 'mono', 'dir']],
  ['Sounds bad', 'crackle', ['crackle', 'call', 'bass', 'high']],
];
export const fixes: Fix[] = [
  { id: 'nosound', t: 'No sound at all', test: 'Left and right', why: 'Volume, the wrong output or a lost connection.', steps: ['Turn up the volume in three places: the headphones, your device and the slider on this page.', 'Open your sound settings and pick your headphones as the output.', 'Cable: push the plug all the way in. Bluetooth: check that it says Connected, not just Paired.', 'Try another device. Works there? The first device or its settings are the cause.'] },
  { id: 'silent', t: 'One ear is silent', test: 'Left and right', why: 'The plug, a phone case or an earbud that lost its pairing.', steps: ['Push the plug in all the way. Take off a thick phone case if it blocks the socket.', 'Wireless: put both earbuds in the case for 10 seconds, then take them out and pair again.', 'Using a cable or USB-C adapter? Swap it. Works? The cable or adapter was the problem.', 'Try your pair on another device. Same ear silent? The headphones are the likely cause.'] },
  { id: 'uneven', t: 'One ear is louder', test: 'Left and right', why: 'Earwax on the mesh, a loose ear tip or a balance setting.', steps: ['Set the balance to the middle. Windows: Settings › System › Sound › your headphones. Mac: System Settings › Sound. Phone: Settings › Accessibility, then the audio page.', 'Brush the mesh of the quiet side with a dry, soft toothbrush. Do not use water.', 'Try the next ear tip size. A loose tip on one side sounds quieter.', 'Turn off noise cancelling, then run Left and right again.'] },
  { id: 'swap', t: 'Left and right are swapped', test: 'Left and right', why: 'The pair is on backwards, or a swap setting is on.', steps: ['Look for a small L and R inside the band or on each earbud, and wear L on your left ear.', 'Still swapped? Turn off any “swap left and right” option in your audio app.'] },
  { id: 'mono', t: 'The same sound in both ears', test: 'Direction', why: 'The Mono audio setting or an adapter mixes the left and right channels.', set: ['mono', 'Your device may be mixing left and right. Turn this setting off.'], steps: ['Wear both earbuds. Some pairs switch to mono when you use only one.', 'Wired with a USB-C adapter? Try another adapter.', 'On Bluetooth? Run <a href="#callck">Stuck in call mode</a>.'] },
  { id: 'dir', t: 'Hard to tell where sounds are', test: 'Direction', why: 'Sound effects, a loose fit or one weaker ear blur the direction.', steps: ['Turn off 7.1, spatial sound and 3D audio in your headset app and your device.', 'Run <a href="#t-dir">Direction</a> again. Tap the same places and listen if they are clearer now.', 'Seat both sides firmly. A loose pad or ear tip makes that side weaker.', 'Run <a href="#t-lr">Left and right</a>. If one ear is quieter, fix that first.'] },
  { id: 'crackle', t: 'Crackles or cuts out', test: 'By ear', why: 'A worn cable, or a weak Bluetooth connection.', steps: ['Cable: play music and gently bend it near each end. Crackles more there? That part is worn.', 'Bluetooth: charge the pair, then keep your device in the same room, a few steps away.', 'Still cuts out? Remove the pair from your Bluetooth list, then pair it again.', 'Crackles only when loud? Lower the volume and turn off bass boost.'] },
  { id: 'call', t: 'Thin, like a phone call', test: 'Call mode', why: 'Bluetooth drops to call quality when an app uses the mic.', steps: ['Close apps that use the mic, such as Zoom, Teams or Discord, then play again.', 'Windows: if your headphones are listed twice, pick Stereo, not Hands-Free.', 'Mac: under Sound, Input, pick the Mac’s own mic.', 'Need the mic in games? Use a USB dongle or a cable.'] },
  { id: 'bass', t: 'Bass sounds weak', test: 'Low and high', why: 'On earbuds, this is most often a loose fit.', steps: ['Try a bigger ear tip and push the earbud in with a small twist.', 'Run Low and high again. A better seal brings the number down.', 'Over-ear pair: check the pads are not flat or cracked.'] },
  { id: 'high', t: 'High notes stop early', test: 'Low and high', why: 'Often your hearing. Many adults stop between 15,000 and 17,000 Hz.', steps: ['Run Low and high on a second pair. If both stop near the same Hz, it is your ears.', 'If only this pair stops early, check the mesh for wax.', 'On Bluetooth? Run <a href="#callck">Stuck in call mode</a>.'] },
];
// Where each setting is. Names can differ a little between versions.
// Setting pictures inside a fix, per device: [first screen, tap, second screen, tap, last screen, setting name]
export const devices = ['Windows', 'Mac', 'iPhone', 'Android'];
export const settings: Record<string, string[][]> = {
  mono: [['Settings', 'Accessibility', 'Accessibility', 'Audio', 'Audio', 'Mono audio'], ['System Settings', 'Accessibility', 'Accessibility', 'Audio', 'Audio', 'Play stereo audio as mono'], ['Settings', 'Accessibility', 'Accessibility', 'Audio & Visual', 'Audio & Visual', 'Mono Audio'], ['Settings', 'Accessibility', 'Accessibility', 'Audio or Hearing', 'Audio or Hearing', 'Mono audio']],
};
export const faq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ["Why do my earbuds have no bass?","Often a poor seal","warn","Press Start in Low and high. The first sound falls from 200 to 20 Hz, and you press It’s gone when it disappears. If that happens early, try a bigger ear tip or a tighter fit, then test again."],
  ["Why can’t I hear the highest tones?","Often normal","ok","The second tone in Low and high climbs from 8,000 to 20,000 Hz. Press It’s gone when it disappears, and the page saves that number. Many people lose the top end, so try another pair before blaming yours."],
  ["Should I turn 7.1 off for FPS games?","Try stereo first","ok","Turn 7.1 off in your headset app and run the Direction test. Then turn it on and run it again. Tap the same places both times, and keep the setting where the sound follows the dot better. Use one 3D sound setting at a time, either the game’s own or the headset’s."],
  ["Is my new headset faulty, or is it a setting?","Try a second device","warn","Run all three tests, then connect the headset to another device, such as your phone, and run them again. If the same ear fails on both, the headset is the likely cause. If only one device has the problem, check its sound settings."],
  ["Why does my headset sound worse when my mic is on?","Bluetooth call mode","warn","Many Bluetooth headsets drop to a lower quality when an app uses their mic. Close that app, then run Stuck in call mode on this page to check. For games, use the USB dongle or a cable if your headset has one."],
  ["Does this work with AirPods and other Bluetooth earbuds?","Yes, connect them first","ok","Connect the pair, then press Left. Wear both earbuds, because some pairs switch from stereo sound to mono when you use only one. Close call apps such as Teams or Discord first, or you may hear lower call quality."],
  ["What do Check a setting and May be faulty mean?","Your final result","ok","The page shows one final result after all three tests. Check a setting means a setting, the fit or the connection is the likely cause. May be faulty means one ear is silent or louder, so try the pair on a second device before you return it. The button beside the result opens the next step."],
  ["Is it safe to play the tones through my headphones?","Yes, keep it low","warn","The volume slider starts at 30%. Keep it low at first and raise it only until you hear the sound. Steady tones can feel louder than music, so turn it down if anything is uncomfortable, especially in Low and high."],
];
const flipPic = (louder: 'same' | 'moved') => `<svg viewBox="0 0 220 96" aria-hidden="true">
  <g><circle cx="58" cy="50" r="26" fill="var(--p-f6f8fa)" stroke="var(--k-cbd2da)" stroke-width="2"/><text x="58" y="54" text-anchor="middle" font-size="11" fill="var(--p-4b5563)">You</text>
  <rect x="22" y="36" width="12" height="28" rx="5" fill="${louder === 'same' ? '#14B8A6' : '#14B8A6'}"/><rect x="82" y="36" width="12" height="28" rx="5" fill="var(--p-e6faf7)" stroke="#14B8A6" stroke-width="2"/><text x="28" y="80" text-anchor="middle" font-size="10" fill="var(--p-4b5563)">A</text><text x="88" y="80" text-anchor="middle" font-size="10" fill="var(--p-4b5563)">B</text></g>
  <path d="M104 50h14" stroke="#9AA4B2" stroke-width="2"/><path d="M114 45l5 5-5 5" fill="none" stroke="#9AA4B2" stroke-width="2"/>
  <g><circle cx="164" cy="50" r="26" fill="var(--p-f6f8fa)" stroke="var(--k-cbd2da)" stroke-width="2"/><text x="164" y="54" text-anchor="middle" font-size="11" fill="var(--p-4b5563)">You</text>
  <rect x="128" y="36" width="12" height="28" rx="5" ${louder === 'same' ? 'fill="#14B8A6"' : 'fill="var(--p-e6faf7)" stroke="#14B8A6" stroke-width="2"'}/><rect x="188" y="36" width="12" height="28" rx="5" ${louder === 'same' ? 'fill="var(--p-e6faf7)" stroke="#14B8A6" stroke-width="2"' : 'fill="#14B8A6"'}/><text x="134" y="80" text-anchor="middle" font-size="10" fill="var(--p-4b5563)">B</text><text x="194" y="80" text-anchor="middle" font-size="10" fill="var(--p-4b5563)">A</text></g></svg>`;
export const flip = `<div class="flip"><div><div class="fp">${flipPic('moved')}</div><b>The loud side moved with cup A</b><p>The headphones are uneven. Clean or replace that side.</p></div><div><div class="fp">${flipPic('same')}</div><b>The loud side stayed on your left ear</b><p>Your ears hear differently. A hearing check can tell you more.</p></div></div>`;

