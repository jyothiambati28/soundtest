// Content for the Speaker page. Edit text here; the page only lays it out.

// Pictures for the fixes: a pair of speakers or a few bars, drawn to show the problem.
const sp = (x: number, c = '', t = '') => `<g class="${c}"><rect x="${x}" y="12" width="40" height="60" rx="7"/>${t ? `<text x="${x + 20}" y="49">${t}</text>` : `<circle cx="${x + 20}" cy="27" r="5"/><circle cx="${x + 20}" cy="51" r="12"/>`}</g>`;
const w = (x: number, n: number, d: number) => [0, 1, 2].slice(0, n).map((i) => `<path class="on" d="M${x + d * i * 9} ${33 - i * 6}q${d * (5 + i * 2)} ${9 + i * 6} 0 ${18 + i * 12}"/>`).join('');
const bar = (v: number[]) => v.map((h, i) => (h ? `<rect class="fi" x="${52 + i * 36}" y="${72 - h}" width="24" height="${h}" rx="5"/>` : `<rect class="off da" x="${52 + i * 36}" y="16" width="24" height="56" rx="5"/>`)).join('');
const wav = (a: number, c: string, y = 42) => { let d = ''; for (let x = 0; x <= 160; x += 4) d += `${x ? 'L' : 'M'}${x + 20} ${(y - a * Math.sin((x / 160) * Math.PI * 4)).toFixed(1)}`; return `<path class="${c}" d="${d}"/>`; };
const drawn: Record<string, string> = {
  nosound: sp(34, 'off da') + sp(126, 'off da') + '<path class="wa" d="M93 35l14 14M107 35l-14 14"/>',
  silent: sp(24) + w(72, 3, 1) + sp(136, 'off da'),
  quieter: sp(24) + w(72, 3, 1) + sp(136) + w(128, 1, -1),
  swapped: sp(30, 'wt', 'R') + sp(130, 'wt', 'L') + '<path class="wa" d="M86 34h28l-6-6M114 50H86l6 6"/>',
  mono: sp(30, '', 'L') + sp(130, '', 'L') + '<path class="wa" d="M90 38h20M90 48h20"/>',
  low: bar([0, 38, 50]), high: bar([50, 38, 0]),
  sub: '<rect class="off da" x="68" y="14" width="64" height="58" rx="8"/><circle class="off da" cx="100" cy="43" r="18"/><path class="wa" d="M142 30l14 14M156 30l-14 14"/>',
  buzz: sp(28) + '<path class="wa" d="M82 42h12l6-18 9 36 9-40 9 40 8-24 5 6h26"/>',
  wire: wav(20, 'on') + wav(-20, 'wa da'),
};
export const fixPic = (k: string) => `<svg viewBox="0 0 200 84" aria-hidden="true">${drawn[k]}</svg>`;
// The first choice in the fix section: [name, picture, fixes inside].
export const fixGroups: [string, string, string[]][] = [
  ['Silent or quiet', 'silent', ['nosound', 'silent', 'quieter', 'sub']],
  ['Wrong side', 'swapped', ['swapped', 'mono']],
  ['Sounds bad', 'buzz', ['low', 'high', 'buzz', 'wire']],
];

// Each key matches a result in src/scripts/speaker-test.ts. test: the test that finds it. Steps: [what to do, how].
export const fixes: { key: string; title: string; cause: string; test: string; steps: [string, string][] }[] = [
  { key: 'nosound', title: 'No sound at all', cause: 'Power, volume or the wrong output', test: 'lr', steps: [
    ['Look for the power light', 'No light? Check the power cable and the switch on the speaker.'],
    ['Turn up every volume', 'There can be three: the knob on the speaker, your computer and the slider on this page.'],
    ['Pick the right output', 'Open your sound settings and choose your speakers. A monitor or Bluetooth device may be taking the sound.'],
    ['On a phone, check Silent mode', 'Turn off Silent or Do Not Disturb, raise the media volume, and make sure your hand or case isn’t covering the speaker opening.'],
    ['On a PC, check the plug', 'Speakers go in the green socket. <a href="/#plugs">See which plug goes where</a>.'],
    ['Try headphones', 'Sound there? The speakers or their cable are the cause. Still silent? It’s the computer or phone.'],
  ] },
  { key: 'silent', title: 'One speaker stays silent', cause: 'The speaker, its cable or the amp', test: 'lr', steps: [
    ['Check the balance', 'Open sound settings. Set left and right to the same level.'],
    ['Push both cable ends in', 'One end is at the speaker, the other at the amp.'],
    ['Swap the two cables', 'Turn the amp off first. Then swap left and right at the amp.'],
    ['Test again', 'Is the other speaker silent now? The amp or source is the cause. If not, it’s the speaker or its cable.'],
  ] },
  { key: 'sub', title: 'The subwoofer stays silent', cause: 'Power, volume, its cable, or a device with no subwoofer', test: 'lr', steps: [
    ['No subwoofer?', 'Laptop, phone and small speakers can’t play this deep note. Silence is normal without a subwoofer.'],
    ['Check the power and volume', 'Look for the light on the subwoofer and turn its own volume knob up to the middle.'],
    ['Check the cable', 'Push the sub cable in at both ends: the LFE or SUB OUT on the amp, and the input on the subwoofer.'],
    ['Check the crossover', 'Set it to about 80 to 120 Hz. In the amp or TV settings, set Subwoofer to Yes or On.'],
  ] },
  { key: 'quieter', title: 'One side is quieter', cause: 'Balance, a loose cable or where you sit', test: 'lr', steps: [
    ['Check the balance', 'Open sound settings. Set left and right to the same level.'],
    ['Check each speaker', 'Some speakers have their own volume knob. Set both the same, and push the cables in.'],
    ['Sit in the middle', 'The closer speaker always sounds louder. Keep the same distance to both.'],
    ['Swap the two speakers', 'The quiet side moved with the speaker? That speaker is weak. If not, it’s the cable or the device.'],
  ] },
  { key: 'swapped', title: 'Left plays from the right', cause: 'Cables or speakers on the wrong sides', test: 'lr', steps: [
    ['Try another app', 'Wrong in one app only? Set that app to Stereo. You’re done.'],
    ['Swap the cables', 'Turn the amp off. Swap left and right at the amp. Keep + on + and − on −.'],
    ['No separate cables?', 'Move the left speaker to the right, and the right one to the left.'],
  ] },
  { key: 'mono', title: 'Both sides play the same sound', cause: 'Mono audio is on, or it’s one speaker', test: 'lr', steps: [
    ['Only one speaker?', 'A single Bluetooth speaker often mixes left and right. That’s normal.'],
    ['Turn off Mono audio', 'Windows: Settings, Accessibility, Audio. iPhone: Settings, Accessibility, Audio & Visual.'],
    ['Push the plug all the way in', 'A plug that is halfway in can mix or cut one side.'],
  ] },
  { key: 'low', title: 'Low sound is missing', cause: 'Often normal. It depends on the speaker', test: 'tone', steps: [
    ['Laptop, phone or tablet?', 'This is normal. Small speakers can’t play deep sound. Nothing is broken.'],
    ['Small desk speakers?', 'Move them closer to a wall. This makes the bass louder.'],
    ['Do you have a subwoofer?', 'Check that its light is on. Then turn up its own volume knob.'],
    ['Big speakers?', 'Run the Polarity test. One may be wired backwards.'],
  ] },
  { key: 'high', title: 'Middle or high sound is missing', cause: 'A dead tweeter, an equaliser or your hearing', test: 'tone', steps: [
    ['Listen close to each speaker', 'Keep the volume low and play the test. Put your ear near the small round part at the top.'],
    ['Is only one speaker silent?', 'Its small top part (the tweeter) is likely broken.'],
    ['Are both silent?', 'Turn off the equaliser and sound effects. Then test again.'],
    ['Try headphones', 'You hear it there? The speakers are the cause. If not, it’s the device or your hearing.'],
  ] },
  { key: 'buzz', title: 'Buzz or rattle', cause: 'A loose part, something nearby or a worn cone', test: 'tone', steps: [
    ['Play the note that buzzes', 'Press Play above. Use − and + until the buzz is loudest.'],
    ['Press on things nearby', 'Try the speaker case, the front cover and the shelf. When the buzz stops, you found it.'],
    ['Using a laptop?', 'Play the same note on headphones. Clean there? Turn off audio enhancements.'],
    ['Look at the speaker cone', 'A torn edge needs a repair or a new speaker.'],
  ] },
  { key: 'wire', title: 'Bass is weak with both speakers on', cause: 'One speaker is wired backwards', test: 'wire', steps: [
    ['Turn the amp off', 'Always do this before you touch the wires.'],
    ['Check the wires on both speakers', '+ goes to +, and − goes to −. The wire with a stripe helps you follow it.'],
    ['Fix one speaker only', 'Swap the two wires on the wrong one. Don’t swap both.'],
    ['Test again', 'Keep the way that gives more bass.'],
  ] },
];

// Lowest note each kind of speaker usually plays. Rough guide: check against real specs before launch.
export const kinds: [string, number, string][] = [['Phone', 200, 'above 200 Hz'], ['Laptop', 150, 'about 150 Hz'], ['Small desk pair', 80, 'about 80 Hz'], ['Bookshelf pair', 50, 'about 50 Hz'], ['With a subwoofer', 25, 'about 25 Hz']];

// Situations: each one comes from real owner questions on support forums.

// FAQ: [question, short answer, dot colour, full answer (may hold a link)]. Each one is about what this test shows.
export const speakerFaq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ['How do I know if my speaker is blown?', 'It buzzes or stays silent', 'bad', 'Run the Frequency test at a low volume. A blown speaker usually buzzes, scratches or drops out even when it’s quiet. Then play the same sound on headphones. If it’s clean there, the speaker is the likely cause. If headphones buzz too, look at the device or its settings.'],
  ['My result says Weak bass. Is my speaker broken?', 'Often normal', 'ok', 'You get Weak bass when you press I hear it after the sound has passed 150 Hz. Phones and laptops often start there, because their speakers are tiny. Pick your kind of speaker under “Is weak bass normal for your speakers?” on this page. If it says Normal, nothing is broken.'],
  ['It buzzed. Can I find the exact note?', 'Yes, step through the notes', 'ok', 'Open “Buzz or rattle” in the fix list and press Play. Use − 5 and + 5 until the buzz is loudest. The number on the screen is the note that shakes something loose.'],
  ['Sound 1 and Sound 2 are the same to me. What now?', 'Sit in the middle', 'warn', 'Press Hard to tell, so you don’t have to guess. The difference is clearest when both speakers are the same distance from you, so move to the middle, turn off virtual surround or sound effects, then play the Polarity test again. On a laptop the change can be hard to hear, so you can skip it there.'],
  ['Only the bottom of my phone plays. Is that normal?', 'Often, yes', 'ok', 'On many phones, one of the two bottom openings is the mic, not a speaker. The second speaker is the small one you hold to your ear. Turn the phone sideways and run the test: you should hear one end, then the other. Some phones have only one speaker, so they can’t play stereo sound and both sides come from the same place.'],
  ['Sound 2 goes silent on my Bluetooth speaker. Is it broken?', 'No, it plays in mono', 'ok', 'A single Bluetooth speaker often adds the left and right channels together. Sound 2 sends opposite sound to each side, so the two cancel and little or nothing is left. This test is only for two separate speakers, so use the other two tests on yours.'],
  ['Can a test tone damage my speakers?', 'Not at a normal volume', 'warn', 'A steady tone works a speaker harder than music does, so keep it at a level you could talk over. Every sound here starts at 30% on the slider and stops by itself. If a cone flaps or the tone turns rough, lower the volume straight away.'],
  ['Can I check a 5.1 or 7.1 system here?', 'Yes, if your device sends it', 'ok', 'Pick 5.1 or 7.1 at the top of the test. The page asks your browser how many channels your device sends. With 6 for 5.1, or 8 for 7.1, tap each speaker to hear it alone. Phones and most laptops send 2, so the page shows how to change your sound setting first. The Frequency and Polarity tests check the front left and right only.'],
];
