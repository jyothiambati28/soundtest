// Bass page text: notes, cases, typical reach, music sounds, FAQs and fixes.
// [key, name, plays Hz, example, range]
export const bands = [
  ['up', 'Upper bass', 150, 'Punch, low voices', '100–200 Hz'],
  ['mid', 'Mid-bass', 80, 'Kick drum thump', '60–100 Hz'],
  ['deep', 'Deep bass', 40, 'Bass guitar low notes', '30–60 Hz'],
  ['sub', 'Sub-bass', 25, 'Rumble you feel', '20–30 Hz'],
] as const;

// [picture, tag, situation, link text, link]
export const who = [
  ['sub', 'Home theater · new subwoofer', 'You set up a new subwoofer for movies, but explosions still sound thin from the couch.', 'Check subwoofer phase', '#t-ph'],
  ['car', 'Car audio · trunk sub', 'You turn up a track with deep bass, and something in the boot or a door panel buzzes.', 'Find the rattle Hz', '#t-rat'],
  ['laptop', 'Laptop · YouTube', 'A bass video on your laptop plays almost nothing, and you wonder if the speakers are broken.', 'See what is normal', '#reach'],
  ['game', 'Call of Duty · headset', 'Every explosion turns into one long boom, and it covers the other sounds in the match.', 'Check for a booming note', '#t-even'],
  ['used', 'Used speakers · buying', 'You are buying second-hand speakers and want to know the woofers still play deep without buzzing.', 'Run all four tests', '#test'],
  ['buds', 'Earbuds · Spotify', 'Bass feels weak in your earbuds, even with the bass boost turned on.', 'Fix weak earbud bass', '#fix-seal'],
] as const;

// Typical lowest note for each kind of speaker (Hz). Real speakers vary.
export const reach = [
  ['Phone speaker', 300],
  ['Laptop speakers', 150],
  ['Small Bluetooth speaker', 80],
  ['Bookshelf speakers', 50],
  ['Subwoofer', 25],
  ['Over-ear headphones', 20],
] as const;

// Lowest note of each sound (Hz).
export const sounds: [string, number][] = [['Male voice', 90], ['Kick drum thump', 50], ['Bass guitar, lowest string', 41], ['Five-string bass, lowest string', 31], ['Piano, lowest key', 28]];

export const faq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ['How low should my speakers go?', 'It depends on the speaker', 'ok', 'Press Start and answer Heard it or Silent for four notes: 150, 80, 40 and 25 Hz. Laptops often stop near 150 Hz and small Bluetooth speakers near 80 Hz. A subwoofer or good over-ear headphones can reach 25 Hz. Compare your line with the chart below the test.'],
  ['Why can’t I hear the 25 Hz note?', 'Usually normal', 'ok', 'Phones, laptops and small speakers can’t play a note that low, so Silent is the right answer. It doesn’t mean they are broken. On a subwoofer or over-ear headphones, raise the volume a little and test again.'],
  ['Why does my subwoofer rattle when I turn the bass up?', 'Often a loose part', 'warn', 'Run Rattle check. A tone climbs from 20 to 200 Hz in 15 seconds, so press It rattled the moment anything buzzes. The card saves the Hz where it happened and opens the matching fix. Check nearby shelves, screws and the grille for loose parts, then run it again.'],
  ['Why is one bass note much louder than the others?', 'Often the room', 'warn', 'Walls and corners can boost one note, so it booms. Run Even bass. It plays four notes at the same level, and you tap the one that stood out. Then move the speaker away from the corner and run it again. On headphones, check for a bass boost instead.'],
  ['Do lower notes always sound quieter?', 'Yes, a little', 'ok', 'Our ears are less sensitive to low notes, so each lower note sounds a little softer even at the same level. That is normal. In Even bass, only pick a note that clearly jumps out or disappears.'],
  ['Should my subwoofer phase switch be at 0° or 180°?', 'Whichever sounds louder', 'ok', 'Run Subwoofer phase from your usual seat. It plays 80 Hz for 20 seconds and tells you when to flip the switch on the back of your subwoofer. Keep the louder setting. If both sound the same, press Same and leave it at 0°.'],
  ['I don’t have a subwoofer. Can I still use this page?', 'Yes, skip one card', 'ok', 'Press No subwoofer on the phase card. It counts as done, and your final result uses the other three tests. They work on any speaker or headphones.'],
  ['Can I test the bass in my car?', 'Yes, from your phone', 'ok', 'Connect your phone to the car by cable or Bluetooth, park, and open this page. Start with the volume low. Rattle check is the most useful one here, because door panels and boot trim often buzz at one note.'],
  ['Is it safe to turn up the volume for deep notes?', 'Yes, in small steps', 'warn', 'The slider starts at 30%. Raise it slowly, and turn it down if anything buzzes, distorts or feels uncomfortable. Deep notes push a small speaker hard, so don’t jump to full volume.'],
  ['Why does the bass sound weak on my headphones?', 'Often a loose fit', 'warn', 'Over-ear headphones and earbuds lose bass when air leaks out. Press the cups or tips in gently while a low note plays. If the bass grows, adjust the fit or try a bigger ear tip, then test again.'],
];

// Fix rows: [key, problem, cause, signal path, steps[title, when, how, time]]
export const fixes: [string, string, string, string, [string, string, string, string][]][] = [
  ['rat', 'Rattle or buzz at one note', 'A loose panel, screw, grille or object shakes', 'M0 11H20L23 3L26 19L29 4L32 18L35 11H60', [
    ['Find the Hz', 'First thing to check', 'Run Rattle check and press It rattled the moment it buzzes. Note the Hz.', '20 s'],
    ['Press on nearby parts', 'The buzz is near the speaker', 'Replay the tone and press on the shelf, grille, door panel or trim one at a time. When the buzz stops, you found it.', '2 min'],
    ['Tighten or pad it', 'A part was loose', 'Tighten screws and clips, or add foam tape or a rubber pad under the speaker.', '5 min'],
    ['Check the speaker itself', 'Still buzzes with nothing touching', 'Look for a torn cone or a loose rim. A damaged speaker buzzes at any volume and needs repair.', '5 min'],
  ]],
  ['boom', 'One note booms', 'Your room boosts that note, often from a corner', 'M0 15H18Q26 15 30 3Q34 15 42 15H60', [
    ['Find the loud note', 'One note jumps out', 'Run Even bass and tap the note that sounds much louder.', '1 min'],
    ['Pull it out of the corner', 'Speaker or subwoofer in a corner', 'Move it at least 30 cm from the walls. Corners boost every room boom.', '5 min'],
    ['Do the subwoofer crawl', 'You have a subwoofer', 'Put the sub on your seat, play a song with steady bass, and crawl around the room. Where the bass sounds even, put the sub there.', '10 min'],
    ['Lower it with EQ', 'Moving it didn’t help', 'Turn that note down in your app, TV or receiver EQ, or run its room correction.', '5 min'],
  ]],
  ['dip', 'One note vanishes at your seat', 'Sound bouncing off walls cancels it where you sit', 'M0 7H18Q26 7 30 20Q34 7 42 7H60', [
    ['Move your seat', 'First thing to check', 'Move your chair 30 to 50 cm forward or back and run Even bass again.', '1 min'],
    ['Try the other phase', 'You have a subwoofer', 'Run Subwoofer phase and keep the louder setting.', '1 min'],
    ['Move the subwoofer', 'Still missing', 'Turning the EQ up can’t fill a gap like this. Moving the sub or your seat is the fix.', '10 min'],
  ]],
  ['thin', 'Thin bass with a subwoofer', 'Phase or crossover makes the sub and speakers fight', 'M0 8H22Q28 8 30 16Q32 8 38 8H60', [
    ['Set the phase by ear', 'First thing to check', 'Run Subwoofer phase, flip 0° and 180° and keep the louder one.', '1 min'],
    ['Start both at 0°', 'The sub has a switch and an app setting', 'Set both to 0°, then flip only one of them.', '1 min'],
    ['Set the crossover to 80 Hz', 'Bass sounds thin or doubled', 'In your receiver or sub settings, set the crossover to 80 Hz, a common starting point.', '2 min'],
    ['Rerun room correction', 'Sonos Trueplay or similar', 'Room correction sets the phase for you, so the phase switch may be greyed out.', '5 min'],
  ]],
  ['early', 'Bass stops early', 'Small speakers can’t play low notes', 'M0 20Q14 19 22 9H60', [
    ['Check what is normal', 'Phone or laptop', 'Laptops often stop around 150 Hz. That is normal, not broken.', '10 s'],
    ['Use headphones', 'You want deep bass now', 'Plug in over-ear headphones and run the test again.', '1 min'],
    ['Add a subwoofer', 'Speakers stop above 60 Hz', 'A subwoofer plays the notes below 60 Hz that small speakers miss.', '—'],
  ]],
  ['seal', 'Weak bass in earbuds', 'Air leaks past the ear tip', 'M0 18Q12 17 18 9H60', [
    ['Press the tips in', 'Deep bass sounds faint', 'Run the test and gently press each earbud while the low notes play. If the bass grows, the seal leaks.', '20 s'],
    ['Try a bigger tip', 'Bass grew when you pressed', 'Swap to the next tip size and run the test again.', '1 min'],
    ['Check the EQ', 'Still weak', 'Turn off any bass-reducing EQ in Spotify, your phone or the earbud app.', '1 min'],
  ]],
];

// What each result means: [test, normal, not normal, what to do next]
export const meaning: [string, string, string, string][] = [
  ['Lowest bass', 'Laptops stop near 150 Hz. Subwoofers reach about 25 Hz', 'You hear none of the four notes', 'Raise the volume a little, then test again'],
  ['Rattle check', 'A smooth hum all the way up', 'A buzz or rattle at one note', 'Press on nearby parts to find the loose one'],
  ['Even bass', 'Each lower note is a little softer', 'One note jumps out or disappears', 'Move the speaker or your seat'],
  ['Subwoofer phase', 'One setting is louder, or both are the same', 'There is no wrong answer here', 'Keep the louder setting'],
];
