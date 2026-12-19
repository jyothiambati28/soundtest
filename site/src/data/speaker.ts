// Content for the Speaker page. Edit text here; the components only lay it out.
import type { Step } from './home';

const bars = (v: number[]) => v.map((x) => `<span class="${x ? '' : 'off'}" style="height:${x ? Math.round(6 + 20 * x) : 24}px"></span>`).join('');
const line = (d: string) => `<svg width="62" height="24" viewBox="0 0 62 24" fill="none" stroke="#14B8A6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

// Each key matches a result in src/scripts/speaker-test.ts.
export const fixes: { key: string; title: string; cause: string; signal: string; steps: Step[]; more?: [string, string] }[] = [
  { key: 'silent', title: 'One speaker stays silent', cause: 'The speaker, its cable or the amp', signal: bars([1, 0]), steps: [
    ['Center the balance', 'Quickest check', 'Open sound settings, pick your speakers and set left and right to the same level.', ''],
    ['Push in both cable ends', 'Speakers with wires', 'One end is at the speaker, one at the amp. Bare wire should sit fully inside the clip.', ''],
    ['Swap the two cables', 'Still silent', 'Swap them at the amp and play Left and Right again. Where the silence goes tells you the cause.', ''],
  ], more: ['#swap', 'See what the swap tells you'] },
  { key: 'swapped', title: 'Left plays from the right', cause: 'Cables or speakers on the wrong sides', signal: '<em>L ⇄ R</em>', steps: [
    ['Swap the cables at the amp', 'Speakers with wires', 'Move the left cable to the right output, and the right cable to the left. Keep + on + and − on −.', ''],
    ['Swap where they stand', 'Desk speakers joined by one cable', 'Look for L and R marks on the back or base, then put each one on its own side.', ''],
    ['Leave the cables alone', 'Wrong in one game or app only', 'Your speakers are fine. Set that game or app to Stereo.', ''],
  ] },
  { key: 'low', title: 'Low sound is missing', cause: 'Often normal. It depends on the speaker', signal: bars([0, 0.6, 0.9]), steps: [
    ['Laptop, phone or tablet', 'Normal', 'Speakers this small can’t move enough air for 110 Hz. There is nothing to repair.', ''],
    ['Small desk speakers', 'Faint is normal', 'Move them closer to a wall. A wall behind a speaker lifts the bass.', ''],
    ['Bookshelf or floor speakers', 'Should be clear', 'Run Speakers in sync first. One speaker wired backwards can hide the bass of both.', ''],
    ['Set with a subwoofer', 'Should be strong', 'Check the subwoofer’s power light, then its own volume knob.', ''],
  ] },
  { key: 'high', title: 'Middle or high sound is missing', cause: 'A dead tweeter, an equaliser or your hearing', signal: bars([0.9, 0.6, 0]), steps: [
    ['Listen close to each one', 'First check', 'Turn the volume low, play High and put your ear near the small top driver, the tweeter. Silence on one side points to that tweeter.', ''],
    ['Play it on headphones', 'Both speakers silent', 'If headphones play it, the speakers are the cause. If they don’t, suspect the device or your hearing.', ''],
    ['Turn off the equaliser', 'Sound effects are on', 'Switch off EQ and audio enhancements, then play High again.', ''],
  ] },
  { key: 'buzz', title: 'Buzz or rattle', cause: 'A loose part, something nearby or a worn cone', signal: line('<path d="M2 12h10l4-7 5 14 5-16 5 17 5-13 4 8 3-3h17"/>'), steps: [
    ['Press while the note plays', 'Find the loose part', 'Press the case, the grille, the shelf and anything close by. When the buzz stops, your hand is on it.', ''],
    ['Compare with headphones', 'Laptop', 'If the same note is clean on headphones, the laptop’s speaker or case is buzzing. Turn off audio enhancements, which can boost bass.', ''],
    ['Look at the cone’s edge', 'Pressing changes nothing', 'A torn or crumbling edge needs a repair or a new speaker.', ''],
  ] },
  { key: 'wire', title: 'Bass is weak with both speakers on', cause: 'One speaker is wired backwards', signal: line('<path d="M2 8c5-8 10-8 15 0s10 8 15 0 10-8 15 0 9 7 13 2"/><path stroke="#F59E0B" d="M2 16c5 8 10 8 15 0s10-8 15 0 10 8 15 0 9-7 13-2"/>'), steps: [
    ['Follow the marked wire', 'Amp turned off', 'One side of speaker wire has a stripe or colour. It should join + to + at both ends. Getting this wrong is called reversed polarity.', ''],
    ['Change one speaker only', 'You found the mix-up', 'Swap the two wires on that speaker. If you swap both speakers, nothing changes.', ''],
    ['Both ends look right', 'Still weak', 'A speaker can be reversed inside. Swap the wires on one speaker anyway and keep the way with more bass.', ''],
  ] },
];

const spk = (x: number, on: boolean, s = 1) => { const c = on ? '#2DD4BF' : '#5B6573'; return `<g transform="translate(${x} 10) scale(${s})"><rect width="38" height="60" rx="7" fill="#1E252E" stroke="${c}" stroke-width="2"/><circle cx="19" cy="16" r="5" fill="none" stroke="${c}" stroke-width="2"/><circle cx="19" cy="40" r="11" fill="none" stroke="${c}" stroke-width="2"/>${on ? `<circle cx="19" cy="40" r="4" fill="${c}"/>` : '<path d="M12 33l14 14M26 33L12 47" stroke="#F87171" stroke-width="3" stroke-linecap="round"/>'}</g>`; };
const cap = (x: number, t: string) => `<text x="${x}" y="90" text-anchor="middle" font-family="system-ui" font-size="11" fill="#9AA4B2">${t}</text>`;
const go = '<path d="M98 40h20M112 33l7 7-7 7" fill="none" stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
const pic = (after: [boolean, boolean], t: string) => `<svg viewBox="0 0 216 98" aria-hidden="true">${spk(4, false)}${spk(50, true)}${go}${spk(128, after[0])}${spk(174, after[1])}${cap(46, 'Before')}${cap(170, t)}</svg>`;
export const swap = [
  { pic: pic([true, false], 'After the swap'), when: 'The other speaker is silent now', title: 'It’s the amp or the source', text: 'The speaker you blamed is fine. Try another output on the amp, or another device.' },
  { pic: pic([false, true], 'After the swap'), when: 'The same speaker is still silent', title: 'It’s the speaker or its cable', text: 'Now give that speaker the cable from the one that works, and play it again.' },
  { pic: pic([true, true], 'Good cable'), when: 'It plays with the good cable', title: 'It’s the old cable', text: 'Replace the cable. If it was still silent, the speaker itself needs a repair.' },
];

// Situations: each one comes from real owner questions on support forums.
const T = 'font-family="system-ui" font-size="10" text-anchor="middle"';
const mini = (x: number, y: number, c = '#2DD4BF') => `<rect x="${x}" y="${y}" width="22" height="36" rx="4" fill="#1E252E" stroke="${c}" stroke-width="2"/><circle cx="${x + 11}" cy="${y + 24}" r="6" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${x + 11}" cy="${y + 9}" r="2.5" fill="${c}"/>`;
const art = (d: string) => `<svg width="150" height="86" viewBox="0 0 150 86">${d}</svg>`;
const zig = (x: number, y: number) => `<path d="M${x} ${y}l5-6 5 11 5-12 5 11 5-5" fill="none" stroke="#FBBF24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
export const situations: { tag: string; game?: boolean; art: string; text: string; href: string; row?: string; link: string }[] = [
  { tag: 'New speakers', art: art(`${mini(22, 16)}${mini(106, 16)}<path d="M62 48v-6M72 48v-10M82 48v-6" stroke="#FBBF24" stroke-width="5" stroke-linecap="round"/><text x="75" y="72" fill="#FBBF24" ${T}>thin bass</text>`), text: 'You connect a new pair. They’re bigger than your old ones, yet the bass is thinner.', href: '#t-wire', link: 'Check they’re in sync' },
  { tag: 'Laptop', art: art(`<rect x="38" y="12" width="74" height="46" rx="5" fill="#1E252E" stroke="#9AA4B2" stroke-width="2"/><path d="M26 64h98" stroke="#9AA4B2" stroke-width="5" stroke-linecap="round"/><path d="M67 42V26l14-3v15" fill="none" stroke="#2DD4BF" stroke-width="2.5"/><circle cx="63" cy="42" r="4" fill="#2DD4BF"/><circle cx="77" cy="38" r="4" fill="#2DD4BF"/>${zig(62, 77)}`), text: 'A piano song or a deep voice makes your laptop buzz. On headphones it’s clean.', href: '#t-buzz', link: 'Find the note that buzzes' },
  { tag: 'Second-hand', art: art(`${mini(34, 22)}${mini(64, 22)}<path d="M100 26h18l12 12-18 18-12-12z" fill="#1E252E" stroke="#FBBF24" stroke-width="2" stroke-linejoin="round"/><circle cx="107" cy="33" r="2.500" fill="#FBBF24"/><text x="60" y="74" fill="#9AA4B2" ${T}>used pair</text>`), text: 'You’re about to pay for a used pair. The seller plays one loud song and says they’re perfect.', href: '#test', link: 'Run all four before you pay' },
  { tag: 'Home studio', art: art(`${mini(14, 16)}${mini(114, 16)}<circle cx="75" cy="34" r="20" fill="none" stroke="#FBBF24" stroke-width="2" stroke-dasharray="4 4"/><text x="75" y="38" fill="#FBBF24" ${T}>voice?</text><circle cx="75" cy="70" r="6" fill="#2DD4BF"/>`), text: 'The singer should sound centered between your monitors. Instead the voice floats with no clear place.', href: '#t-wire', link: 'Compare Normal and Flipped' },
  { tag: 'Gaming desk', game: true, art: art(`${mini(26, 14)}${mini(102, 14)}<path d="M12 56h126" stroke="#9AA4B2" stroke-width="5" stroke-linecap="round"/><rect x="66" y="34" width="16" height="18" rx="3" fill="none" stroke="#F87171" stroke-width="2"/><path d="M82 38h5v8h-5M60 38l-4 3 4 3-4 3M93 34l4 3-4 3 4 3" fill="none" stroke="#F87171" stroke-width="2"/><text x="75" y="75" fill="#F87171" ${T}>rattle</text>`), text: 'Explosions make something on your desk rattle. It could be a speaker, or the cup next to it.', href: '#fr-buzz', row: 'buzz', link: 'Hold the note and find it' },
  { tag: 'After a move', art: art(`${mini(34, 14)}${mini(94, 14, '#5B6573')}<path d="M98 26l14 14M112 26L98 40" stroke="#F87171" stroke-width="3" stroke-linecap="round"/><text x="45" y="70" fill="#2DD4BF" ${T}>plays</text><text x="105" y="70" fill="#F87171" ${T}>silent</text>`), text: 'You set up your stereo in a new room and only one speaker plays. Both worked last week.', href: '#fr-silent', row: 'silent', link: 'Find what failed' },
];

// FAQ: [question, short answer, dot colour, full answer (may hold a link)]
export const speakerFaq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ['What do the Hz numbers in my result mean?', 'Low number, deep sound', 'ok', 'Hz is the frequency: how many times a second the sound vibrates. 110 Hz is deep like a drum, and 7,000 Hz is sharp like a whistle. If your result says “near 120 Hz”, that’s the pitch that was playing when you pressed It buzzed.'],
  ['Why do I get a different buzz number each time?', 'The pitch climbs while you react', 'ok', 'The sound keeps rising in the moment between hearing the buzz and pressing, so the number is usually a little high. Open “Buzz or rattle” in the fix list, play your saved note and step it down until the buzz is loudest. That’s the true frequency.'],
  ['Flipped goes silent on my Bluetooth speaker. Is it broken?', 'No, it plays in mono', 'ok', 'A single Bluetooth speaker often adds left and right together. Flipped sends opposite sound to each side, so the two cancel and little or nothing is left. Speakers in sync is only for two separate speakers, so use the other three tests on yours.'],
  ['Normal and Flipped sound the same. What now?', 'Sit in the middle', 'warn', 'Flipped reverses the polarity of one side, and the difference is clearest at the same distance from both speakers. Move to the middle, turn off virtual surround or sound effects, then press Normal and Flipped again. It also takes two separate stereo speakers: on a laptop the change can be hard to hear.'],
  ['Can a test tone damage my speakers?', 'Not at a normal volume', 'warn', 'A steady tone works a speaker harder than music does, so keep it at a level you could talk over. Every sound here starts at 30% on the slider and stops by itself. If a cone flaps or the tone turns rough, lower the volume straight away.'],
  ['All four tests pass, but music still sounds bad. Why?', 'Look past the speakers', 'warn', 'A clean speaker check means the parts work, so look at what’s around them. Try another song, switch off any equaliser, move the speakers out of the corner if bass booms, and turn them to face you if they sound dull.'],
  ['Can I check a 5.1 or 7.1 system here?', 'Front pair only', 'warn', 'This page plays two channels, so it covers the front left and front right. For the center, rear and subwoofer, use the test tone in your receiver’s speaker setup menu, which plays each one in turn.'],
  ['Do I need this page or the sound test?', 'No sound? Start there', 'ok', 'Use the <a href="/">Sound test</a> when you hear nothing or want a quick left and right check. Come here to test your speakers in more depth: missing bass or treble, a buzz, or two speakers that don’t work together.'],
];
