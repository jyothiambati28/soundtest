// Bass page text: bands, steps, audience cards, typical reach and FAQs.
// [key, name, plays Hz, example, range]
export const bands = [
  ['up', 'Upper bass', 150, 'Punch, low voices', '100–200 Hz'],
  ['mid', 'Mid-bass', 80, 'Kick drum thump', '60–100 Hz'],
  ['deep', 'Deep bass', 40, 'Bass guitar low notes', '30–60 Hz'],
  ['sub', 'Sub-bass', 25, 'Rumble you feel', '20–30 Hz'],
] as const;

// [title, line, svg path data]
export const steps = [
  ['Set the volume to 30%', 'Raise it slowly. Deep bass can strain small speakers.', '<path d="M8 24h32"/><circle cx="20" cy="24" r="5" fill="#E6F4F2"/>'],
  ['Tap each band', 'Start at Upper bass, go lower, and answer Heard it or Silent.', '<path d="M12 36V26M20 36V18M28 36V22M36 36V12"/>'],
  ['Run Rattle check', 'Press It rattled the moment anything buzzes.', '<rect x="8" y="14" width="18" height="20" rx="3"/><circle cx="17" cy="24" r="5"/><path d="M32 16l4 4-4 4 4 4-4 4"/>'],
  ['Subwoofer? Flip phase', 'Keep the setting that sounds louder from your seat.', '<rect x="8" y="17" width="32" height="14" rx="7"/><circle cx="16" cy="24" r="4" fill="#3F8F87"/>'],
] as const;

// [picture, tag, situation, link text, link]
export const who = [
  ['sub', 'Home theater · new subwoofer', 'You set up a new subwoofer for movies, but explosions still sound thin from the couch.', 'Check subwoofer phase', '#t-ph'],
  ['car', 'Car audio · trunk sub', 'You turn up a track with deep bass, and something in the boot or a door panel buzzes.', 'Find the rattle Hz', '#t-rat'],
  ['laptop', 'Laptop · YouTube', 'A bass video on your laptop plays almost nothing, and you wonder if the speakers are broken.', 'See what is normal', '#reach'],
  ['studio', 'Home studio · mixing', 'Your mix sounds full at your desk but boomy or thin in the car.', 'Check your monitors', '#test'],
  ['used', 'Used speakers · buying', 'You are buying second-hand speakers and want to know the woofers still play deep without buzzing.', 'Run all three tests', '#test'],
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

export const faq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ['Why does my subwoofer rattle when I turn the bass up?', 'Often a loose part', 'warn', 'Use the Rattle check card. A tone climbs from 20 to 200 Hz in 15 seconds, so press It rattled the moment anything buzzes. The card saves the Hz where it happened and opens the matching fix. Check nearby shelves, screws and the port for loose parts, then run it again.'],
  ['Should my subwoofer phase switch be at 0° or 180°?', 'Whichever sounds louder', 'ok', 'Use the Subwoofer phase card. Press Play 80 Hz, which plays for 20 seconds, while you sit in your usual seat. Flip the switch on the back of your subwoofer when the card says so, then press 0° louder or 180° louder and keep that setting. No subwoofer? Skip this card. 2 of 3 done is fine.'],
  ['Why can’t I hear the Sub-bass note on my laptop?', 'Usually normal on laptops', 'ok', 'The Sub-bass band plays 25 Hz, and phones and laptops rarely play below 100 Hz. Tap the band, press Silent if you hear nothing, and check Lowest band you heard. A silent result on a laptop is normal. Try again on a subwoofer or good headphones.'],
  ['Why does my Lowest band you heard stop at Mid-bass?', 'Your speaker’s limit, or volume', 'ok', 'Your result shows the deepest band you marked Heard it, with a four-part bar. If it stops at Mid-bass, which covers 60–100 Hz, you didn’t hear Deep bass or Sub-bass. Raise the volume a little from 30% and test those two bands again. If you have a subwoofer, check its level too.'],
  ['Is it safe to turn up my volume for the deep notes?', 'Yes, in small steps', 'warn', 'The volume slider starts at 30%. Raise it in small steps, and turn it down if anything buzzes, distorts or feels uncomfortable. Deep notes can push a small speaker hard, so don’t jump to full. If it rattles, run the Rattle check.'],
  ['Which bass notes will this test play on my speakers?', 'Four notes, 150 to 25 Hz', 'ok', 'Upper bass covers 100–200 Hz and plays 150 Hz. Mid-bass covers 60–100 Hz and plays 80 Hz. Deep bass covers 30–60 Hz and plays 40 Hz. Sub-bass covers 20–30 Hz and plays 25 Hz. Start with Upper bass.'],
  ['Where are the Heard it and Silent buttons?', 'Pick a band first', 'ok', 'They appear once you tap a band, because there is nothing to answer before that. Tap Upper bass first. The dial then points to the note, and the Range and Sounds like boxes fill in. Press Heard it or Silent, then move to the next band.'],
  ['How do I clear my results if I tapped the wrong button?', 'Tap that band again', 'ok', 'Tap the same band again and press the right answer. The new answer replaces the old one. To start over, use the circular arrow in the Bass test panel to clear all four bands. Reset all also clears Rattle check and Subwoofer phase.'],
  ['Why does my Rattle check show – Hz and no reading?', 'Press Start first', 'ok', 'The Hz number shows – until you press Start. The tone then climbs from 20 to 200 Hz over 15 seconds, and a line moves along the wave. Press It rattled when you hear a buzz. The result says “Near” because people take a moment to press.'],
  ['Why does the bass sound weak on my headphones?', 'Often a loose fit', 'warn', 'Good over-ear headphones can usually play all four bands, so a loose fit is the first thing to check. Play Deep bass and gently press the ear cups or tips. If the bass grows, air is leaking, so adjust the fit or try a bigger ear tip. If nothing changes, run the bands on another pair and compare.'],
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
    ['Find the loud band', 'One band jumps out', 'Tap the bass bands again and note which one sounds much louder.', '1 min'],
    ['Pull it out of the corner', 'Speaker or subwoofer in a corner', 'Move it at least 30 cm from the walls. Corners boost every room boom.', '5 min'],
    ['Do the subwoofer crawl', 'You have a subwoofer', 'Put the sub on your seat, play the loud band, and crawl around the room. Where the bass sounds even, put the sub there.', '10 min'],
    ['Lower it with EQ', 'Moving it didn’t help', 'Turn that note down in your app, TV or receiver EQ, or run its room correction.', '5 min'],
  ]],
  ['dip', 'One note vanishes at your seat', 'Sound bouncing off walls cancels it where you sit', 'M0 7H18Q26 7 30 20Q34 7 42 7H60', [
    ['Move your seat', 'First thing to check', 'Move your chair 30 to 50 cm forward or back and tap that band again.', '1 min'],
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
    ['Use headphones', 'You want deep bass now', 'Plug in over-ear headphones and tap the bands again.', '1 min'],
    ['Add a subwoofer', 'Speakers stop above 60 Hz', 'A subwoofer plays the notes below 60 Hz that small speakers miss.', '—'],
  ]],
  ['seal', 'Weak bass in earbuds', 'Air leaks past the ear tip', 'M0 18Q12 17 18 9H60', [
    ['Press the tips in', 'Deep bass sounds faint', 'Play Deep bass and gently press each earbud. If the bass grows, the seal leaks.', '20 s'],
    ['Try a bigger tip', 'Bass grew when you pressed', 'Swap to the next tip size and tap Deep bass again.', '1 min'],
    ['Check the EQ', 'Still weak', 'Turn off any bass-reducing EQ in Spotify, your phone or the earbud app.', '1 min'],
  ]],
];
