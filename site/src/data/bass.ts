// Bass page text: notes, cases, typical reach, music sounds, FAQs and fixes.
// [key, name, plays Hz, example, range]
export const bands = [
  ['up', 'Upper bass', 150, 'Punch, low voices', '100–200 Hz'],
  ['mid', 'Mid-bass', 80, 'Kick drum thump', '60–100 Hz'],
  ['deep', 'Deep bass', 40, 'Bass guitar low notes', '30–60 Hz'],
  ['sub', 'Sub-bass', 25, 'Rumble you feel', '20–30 Hz'],
] as const;

// [picture, tag, situation, link text, link]

// Typical lowest note for each kind of speaker (Hz). Real speakers vary.
export const reach = [
  ['Phone speaker', 200],
  ['Laptop speakers', 150],
  ['Small Bluetooth speaker', 80],
  ['Bookshelf speakers', 50],
  ['Subwoofer', 25],
  ['Over-ear headphones', 20],
] as const;

// Lowest note of each sound (Hz).
export const sounds: [string, number][] = [['Male voice', 90], ['Kick drum thump', 50], ['Bass guitar, lowest string', 41], ['Five-string bass, lowest string', 31], ['Piano, lowest key', 28]];

// What the visitor listens on: [key, name, highest lowest-note that is still normal, usual result, advice when it stops earlier, fix].
// 999 = no bass at all is normal. The notes are the ones in the first test: 150, 80, 40 and 25 Hz.
export const listen: [string, string, number, string, string, string][] = [
  ['phone', 'Phone', 999, 'Phones are too small for bass. Silent is normal.', '', ''],
  ['laptop', 'Laptop', 150, 'Laptops usually stop near 150 Hz.', 'Most laptops can play 150 Hz. Turn the volume up a little and test again. Some thin laptops can’t.', 'fix-early'],
  ['speakers', 'Speakers', 80, 'Most speakers reach 80 Hz. Bigger ones go lower.', 'Most speakers go lower than this. Check your bass setting and cables. Very small ones may stop here.', 'fix-early'],
  ['sub', 'Subwoofer', 40, 'A subwoofer should play 40 Hz, and often 25 Hz.', 'A subwoofer should go lower. It may be off, turned down or not connected.', 'fix-quiet'],
  ['phones', 'Headphones', 40, 'Headphones and earbuds usually reach 40 Hz or lower.', 'Headphones should go lower. On earbuds, a loose ear tip is the usual cause.', 'fix-seal'],
];

export const faq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ['How low should my speakers go?', 'It depends on the speaker', 'ok', 'Play a note and answer Yes or No. After a Yes, try the lower note the page suggests. Your lowest note is the last one before silence. Laptops often stop near 150 Hz and small Bluetooth speakers near 80 Hz. A subwoofer or good over-ear headphones can reach 25 Hz. Below the test, tap what you listen on to see if your result is normal.'],
  ['Why can’t I hear the 25 Hz note?', 'Usually normal', 'ok', 'Phones, laptops and small speakers can’t play a note that low, so No is the right answer. It doesn’t mean they are broken. To check that your sound is on, play 200 Hz. On a subwoofer or over-ear headphones, raise the volume a little and test again.'],
  ['What Hz is bass?', 'About 20 to 250 Hz', 'ok', 'Bass is the low frequency range, roughly 20 to 250 Hz. Below about 40 Hz you feel it more than you hear it. On this page you can play any note from 20 to 200 Hz. The four notes next to the speaker cover each part of the bass range.'],
  ['Why does my small speaker flutter at 25 Hz?', 'It can’t play that note', 'warn', 'The speaker shakes but can’t move enough air, so you hear a flutter in place of a deep hum. Press No when that happens. If you count the flutter as bass, your result looks better than it is.'],
  ['Do lower notes always sound quieter?', 'Yes, a little', 'ok', 'Our ears are less sensitive to low notes, so each lower note sounds a little softer even at the same level. That is normal. In Boom check, only pick a note that clearly jumps out or disappears.'],
  ['I don’t have a subwoofer. Can I still use this page?', 'Yes, all four tests', 'ok', 'The four tests work on any speaker or headphones. Only the 0° / 180° switch needs a separate subwoofer, so it sits lower down, in the fix “Thin bass with a subwoofer”.'],
  ['Can I test the bass in my car?', 'Yes, from your phone', 'ok', 'Connect your phone to the car by cable or Bluetooth, park, and open this page. Start with the volume low. “Find rattles” in the Bass sweep is the most useful one here, because door panels and boot trim often rattle at one note.'],
  ['Is it safe to turn up the volume for deep notes?', 'Yes, in small steps', 'warn', 'The slider starts at 30%. Raise it slowly, and turn it down if anything rattles, distorts or feels uncomfortable. Deep notes push a small speaker hard, so don’t jump to full volume.'],
];

// Fix rows: [key, problem, cause, signal path, steps[title, when, how, time]]
export const fixes: [string, string, string, string, [string, string, string, string][]][] = [
  ['rat', 'Rattle at one note', 'A loose panel, screw, grille or object shakes', 'M0 11H20L23 3L26 19L29 4L32 18L35 11H60', [
    ['Find the Hz', 'First thing to check', 'Run “Find rattles” in the Bass sweep and press It rattled the moment you hear it. Note the Hz.', '20 s'],
    ['Press on nearby parts', 'The rattle is near the speaker', 'After a rattle, a Play button appears below. Press it, then push on the shelf, grille, door panel or trim one at a time. When the rattle stops, you found it.', '2 min'],
    ['Tighten or pad it', 'A part was loose', 'Tighten screws and clips, or add foam tape or a rubber pad under the speaker.', '5 min'],
    ['Check the speaker itself', 'Still rattles with nothing touching', 'Look for a torn cone or a loose rim. A damaged speaker rattles at any volume and needs repair.', '5 min'],
  ]],
  ['boom', 'One note booms', 'Your room boosts that note, often from a corner', 'M0 15H18Q26 15 30 3Q34 15 42 15H60', [
    ['Find the loud note', 'One note jumps out', 'Run Boom check and tap the note that sounds much louder.', '1 min'],
    ['Pull it out of the corner', 'Speaker or subwoofer in a corner', 'Move it at least 30 cm from the walls. Corners boost every room boom.', '5 min'],
    ['Do the subwoofer crawl', 'You have a subwoofer', 'Put the sub on your seat, play a song with steady bass, and crawl around the room. Where the bass sounds even, put the sub there.', '10 min'],
    ['Lower it with EQ', 'Moving it didn’t help', 'Turn that note down in your app, TV or receiver EQ, or run its room correction.', '5 min'],
  ]],
  ['dip', 'One note vanishes at your seat', 'Sound bouncing off walls cancels it where you sit', 'M0 7H18Q26 7 30 20Q34 7 42 7H60', [
    ['Move your seat', 'First thing to check', 'Move your chair 30 to 50 cm forward or back and run Boom check again.', '1 min'],
    ['Try the other phase', 'You have a subwoofer', 'Open “Thin bass with a subwoofer”, press Start and keep the louder setting.', '1 min'],
    ['Move the subwoofer', 'Still missing', 'Turning the EQ up can’t fill a gap like this. Moving the sub or your seat is the fix.', '10 min'],
  ]],
  ['thin', 'Thin bass with a subwoofer', 'Phase or crossover makes the sub and speakers fight', 'M0 8H22Q28 8 30 16Q32 8 38 8H60', [
    ['Set the phase by ear', 'First thing to check', 'Find the 0° / 180° switch on the back of the subwoofer. Press Start above and keep the louder side.', '1 min'],
    ['Start both at 0°', 'The sub has a switch and an app setting', 'Set both to 0°, then flip only one of them.', '1 min'],
    ['Set the crossover to 80 Hz', 'Bass sounds thin or doubled', 'In your receiver or sub settings, set the crossover to 80 Hz, a common starting point.', '2 min'],
    ['Rerun room correction', 'Sonos Trueplay or similar', 'Room correction sets the phase for you, so the phase switch may be greyed out.', '5 min'],
  ]],
  ['quiet', 'Subwoofer is silent', 'It’s off, turned down or not getting a signal', 'M0 19H60', [
    ['Check the power and volume', 'First thing to check', 'Look for a light on the subwoofer. Turn its volume knob to the middle.', '1 min'],
    ['Check the cable', 'It has power but no sound', 'The cable goes from the Sub Out or LFE socket on your receiver to the input on the subwoofer. Push both ends in.', '2 min'],
    ['Turn it on in the settings', 'The cable is fine', 'In your receiver, TV or speaker app, check that the subwoofer is set to On or Yes.', '2 min'],
    ['Play 80 Hz again', 'After each change', 'Open “Thin bass with a subwoofer”, press Start and put your hand on the subwoofer. You should feel it move.', '20 s'],
  ]],
  ['early', 'Bass stops early', 'Small speakers can’t play low notes', 'M0 20Q14 19 22 9H60', [
    ['Check what is normal', 'Phone or laptop', 'Laptops often stop around 150 Hz and phones above 200 Hz. That is normal, not broken.', '10 s'],
    ['Use headphones', 'You want deep bass now', 'Plug in over-ear headphones and run the test again.', '1 min'],
    ['Add a subwoofer', 'Speakers stop above 60 Hz', 'A subwoofer plays the notes below 60 Hz that small speakers miss.', '—'],
  ]],
  ['dist', 'Bass distorts when loud', 'The speaker or a bass boost is at its limit', 'M0 18L10 5H20L30 18H40L50 5H60', [
    ['Turn it down', 'First thing to check', 'Lower the volume until the bass sounds clean again.', '10 s'],
    ['Turn off bass boost', 'It still sounds rough', 'Switch off Bass Boost or lower the bass in your EQ, music app or car stereo.', '1 min'],
    ['Try headphones', 'It’s rough at low volume too', 'If headphones sound clean, the speaker is the likely problem. If not, check the app or the cable.', '1 min'],
  ]],
  ['seal', 'Weak bass in earbuds', 'Air leaks past the ear tip', 'M0 18Q12 17 18 9H60', [
    ['Press the tips in', 'Deep bass sounds faint', 'Play 40 Hz and gently press each earbud in. If the bass grows, the seal leaks.', '20 s'],
    ['Try a bigger tip', 'Bass grew when you pressed', 'Swap to the next tip size and run the test again.', '1 min'],
    ['Check the EQ', 'Still weak', 'Turn off any bass-reducing EQ in Spotify, your phone or the earbud app.', '1 min'],
  ]],
];
