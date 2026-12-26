// Content for the Speaker page. Edit text here; the page only lays it out.
const bars = (v: number[]) => v.map((x) => `<span class="${x ? '' : 'off'}" style="height:${x ? Math.round(6 + 20 * x) : 24}px"></span>`).join('');
const line = (d: string) => `<svg width="62" height="24" viewBox="0 0 62 24" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

// Each key matches a result in src/scripts/speaker-test.ts. test: the test that finds it. Steps: [what to do, how].
export const fixes: { key: string; title: string; cause: string; signal: string; test: string; steps: [string, string][] }[] = [
  { key: 'silent', title: 'One speaker stays silent', cause: 'The speaker, its cable or the amp', signal: bars([1, 0]), test: 'lr', steps: [
    ['Check the balance', 'Open sound settings. Set left and right to the same level.'],
    ['Push both cable ends in', 'One end is at the speaker, the other at the amp.'],
    ['Swap the two cables', 'Turn the amp off first. Then swap left and right at the amp.'],
    ['Test again', 'Is the other speaker silent now? The amp or source is the cause. If not, it’s the speaker or its cable.'],
  ] },
  { key: 'swapped', title: 'Left plays from the right', cause: 'Cables or speakers on the wrong sides', signal: '<em>L ⇄ R</em>', test: 'lr', steps: [
    ['Try another app', 'Wrong in one app only? Set that app to Stereo. You’re done.'],
    ['Swap the cables', 'Turn the amp off. Swap left and right at the amp. Keep + on + and − on −.'],
    ['No separate cables?', 'Move the left speaker to the right, and the right one to the left.'],
  ] },
  { key: 'low', title: 'Low sound is missing', cause: 'Often normal. It depends on the speaker', signal: bars([0, 0.6, 0.9]), test: 'tone', steps: [
    ['Laptop, phone or tablet?', 'This is normal. Small speakers can’t play deep sound. Nothing is broken.'],
    ['Small desk speakers?', 'Move them closer to a wall. This makes the bass louder.'],
    ['Do you have a subwoofer?', 'Check that its light is on. Then turn up its own volume knob.'],
    ['Big speakers?', 'Run the Polarity test. One may be wired backwards.'],
  ] },
  { key: 'high', title: 'Middle or high sound is missing', cause: 'A dead tweeter, an equaliser or your hearing', signal: bars([0.9, 0.6, 0]), test: 'tone', steps: [
    ['Listen close to each speaker', 'Keep the volume low and play the test. Put your ear near the small round part at the top.'],
    ['Is only one speaker silent?', 'Its small top part (the tweeter) is likely broken.'],
    ['Are both silent?', 'Turn off the equaliser and sound effects. Then test again.'],
    ['Try headphones', 'You hear it there? The speakers are the cause. If not, it’s the device or your hearing.'],
  ] },
  { key: 'buzz', title: 'Buzz or rattle', cause: 'A loose part, something nearby or a worn cone', signal: line('<path d="M2 12h10l4-7 5 14 5-16 5 17 5-13 4 8 3-3h17"/>'), test: 'tone', steps: [
    ['Play the note that buzzes', 'Press Play above. Use − and + until the buzz is loudest.'],
    ['Press on things nearby', 'Try the speaker case, the front cover and the shelf. When the buzz stops, you found it.'],
    ['Using a laptop?', 'Play the same note on headphones. Clean there? Turn off audio enhancements.'],
    ['Look at the speaker cone', 'A torn edge needs a repair or a new speaker.'],
  ] },
  { key: 'wire', title: 'Bass is weak with both speakers on', cause: 'One speaker is wired backwards', signal: line('<path d="M2 8c5-8 10-8 15 0s10 8 15 0 10-8 15 0 9 7 13 2"/><path stroke="var(--warn-mark)" d="M2 16c5 8 10 8 15 0s10-8 15 0 10 8 15 0 9-7 13-2"/>'), test: 'wire', steps: [
    ['Turn the amp off', 'Always do this before you touch the wires.'],
    ['Check the wires on both speakers', '+ goes to +, and − goes to −. The wire with a stripe helps you follow it.'],
    ['Fix one speaker only', 'Swap the two wires on the wrong one. Don’t swap both.'],
    ['Test again', 'Keep the way that gives more bass.'],
  ] },
];

// Lowest note each kind of speaker usually plays. Rough guide: check against real specs before launch.
export const kinds: [string, number, string][] = [['Phone', 300, 'about 300 Hz'], ['Laptop', 150, 'about 150 Hz'], ['Small desk pair', 80, 'about 80 Hz'], ['Bookshelf pair', 50, 'about 50 Hz'], ['With a subwoofer', 25, 'about 25 Hz']];

// Situations: each one comes from real owner questions on support forums.
export const situations: { tag: string; text: string; from: string; to: string; test: string }[] = [
  { tag: 'New speakers', text: 'You connect a new pair. They’re bigger than your old ones, yet the bass is thinner.', from: 'Bigger speakers', to: 'Thinner bass', test: 'wire' },
  { tag: 'Laptop', text: 'A piano song or a deep voice makes your laptop buzz. On headphones it’s clean.', from: 'Deep voice', to: 'Buzz', test: 'tone' },
  { tag: 'Second-hand', text: 'You’re about to pay for a used pair. The seller plays one loud song and says they’re perfect.', from: 'One loud song', to: 'Hides faults', test: 'lr' },
  { tag: 'Home studio', text: 'The singer should sound centered between your monitors. Instead the voice floats with no clear place.', from: 'Voice in the middle', to: 'Floats around', test: 'wire' },
  { tag: 'Gaming desk', text: 'Explosions make something on your desk rattle. It could be a speaker, or the cup next to it.', from: 'Explosion', to: 'Desk rattles', test: 'tone' },
  { tag: 'After a move', text: 'You set up your stereo in a new room and only one speaker plays. Both worked last week.', from: 'Both played', to: 'Only one plays', test: 'lr' },
];

// FAQ: [question, short answer, dot colour, full answer (may hold a link)]. Each one is about what this test shows.
export const speakerFaq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ['My result says Weak bass. Is my speaker broken?', 'Often normal', 'ok', 'You get Weak bass when you press I hear it after the sound has passed 150 Hz. Phones and laptops often start there, because their speakers are tiny. Look at the weak bass chart on this page: if your bar starts near your kind of speaker, nothing is broken.'],
  ['What does “from 70 Hz” in my result mean?', 'Your lowest sound', 'ok', 'It’s the note that was playing when you pressed I hear it. A low number means your speaker plays deep sound. The sound keeps climbing while you react, so your real number is a little lower.'],
  ['Should I pick Clear or Parts missing?', 'Did it drop out?', 'ok', 'Pick Parts missing if the sound went silent or very weak partway, then came back or never did. Pick Clear if you heard it all the way up. It gets a little softer near the end on purpose, to protect your ears, so that part is normal.'],
  ['It buzzed. Can I find the exact note?', 'Yes, step through the notes', 'ok', 'Open “Buzz or rattle” in the fix list and press Play. Use − 5 and + 5 until the buzz is loudest. The number on the screen is the note that shakes something loose.'],
  ['Sound 1 and Sound 2 are the same to me. What now?', 'Sit in the middle', 'warn', 'Press Hard to tell, so you don’t have to guess. The difference is clearest when both speakers are the same distance from you, so move to the middle, turn off virtual surround or sound effects, then play the Polarity test again. On a laptop the change can be hard to hear, so you can skip it there.'],
  ['Sound 2 goes silent on my Bluetooth speaker. Is it broken?', 'No, it plays in mono', 'ok', 'A single Bluetooth speaker often adds left and right together. Sound 2 sends opposite sound to each side, so the two cancel and little or nothing is left. This test is only for two separate speakers, so use the other two tests on yours.'],
  ['Can a test tone damage my speakers?', 'Not at a normal volume', 'warn', 'A steady tone works a speaker harder than music does, so keep it at a level you could talk over. Every sound here starts at 30% on the slider and stops by itself. If a cone flaps or the tone turns rough, lower the volume straight away.'],
  ['Can I check a 5.1 or 7.1 system here?', 'Front pair only', 'warn', 'This page plays two channels, so it covers the front left and front right. For the center, rear and subwoofer, use the test tone in your receiver’s speaker setup menu, which plays each one in turn.'],
];

// What each result means: [test, normal, not normal, what to do next]
export const meaning: [string, string, string, string][] = [
  ['Left and right', 'Each speaker plays on its own side', 'One is silent, or the sides are swapped', 'Check the balance and the cables'],
  ['Frequency', 'A smooth sound from low to high. Small speakers miss the lowest part', 'Gaps in the middle, or a buzz', 'Find the buzzing note in the fixes below'],
  ['Polarity', 'Sound 1 has more bass', 'Sound 2 has more bass', 'Swap the two wires on one speaker'],
];
