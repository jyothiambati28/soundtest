// Situations on the Speaker, Headphone, Mic and Bass pages (the homepage has its own in home.ts).
// want: what should happen. get: what you notice instead. bars: two levels that picture the problem.
export type Situation = { title: string; text: string; want: string; get: string; bars: [string, number][]; href: string; link: string };
const lr = (l: number, r: number): [string, number][] => [['L', l], ['R', r]];
const two = (a: string, x: number, b: string, y: number): [string, number][] => [[a, x], [b, y]];

export const speaker: Situation[] = [
  { title: 'New speakers, thin bass', text: 'You play Spotify on a new pair. Voices are clear, but the bass almost disappears.', want: 'Full bass', get: 'Thin bass', bars: two('Bass', 20, 'Voice', 90), href: '#fr-wire', link: 'Check the wiring' },
  { title: 'Deep voices buzz', text: 'In a Netflix movie, a deep voice makes your laptop buzz. On headphones it’s clean.', want: 'Clean voice', get: 'Buzz', bars: two('Voice', 70, 'Buzz', 55), href: '#fr-buzz', link: 'Find the buzz' },
  { title: 'Buying a used pair', text: 'The seller plays one loud YouTube song and says they’re perfect. The loud side can hide a weak one.', want: 'Both play', get: 'One is weak', bars: lr(100, 30), href: '#test', link: 'Test each side' },
  { title: 'The voice has no clear place', text: 'You edit a video in Premiere Pro. The voice should sit in the middle, but it floats around.', want: 'In the middle', get: 'Floats around', bars: lr(80, 80), href: '#fr-wire', link: 'Check the wiring' },
  { title: 'Explosions rattle the desk', text: 'Every blast in Call of Duty makes something shake. It could be a speaker, or the cup next to it.', want: 'Deep boom', get: 'Rattle', bars: two('Boom', 90, 'Rattle', 60), href: '#fr-buzz', link: 'Find what shakes' },
  { title: 'One side silent after a move', text: 'You set up your speakers in a new room and start your PS5. Only the left one plays.', want: 'Both play', get: 'Only left', bars: lr(100, 0), href: '#fr-silent', link: 'Fix the silent side' },
];

export const headphone: Situation[] = [
  { title: 'In front or behind?', text: 'In Valorant, an enemy runs up on your left. You can’t tell if they’re in front of you or behind.', want: 'Left, behind', get: 'Left, but where?', bars: lr(100, 30), href: '#fr-dir', link: 'Make direction clearer' },
  { title: 'One AirPod gets quieter', text: 'You play Spotify, and your right AirPod sounds weaker than it did last month.', want: 'Even sound', get: 'Right is quiet', bars: lr(100, 35), href: '#fr-uneven', link: 'Clean the mesh first' },
  { title: 'One earbud won’t start', text: 'You take your Galaxy Buds out of the case and open YouTube. Only the left one plays.', want: 'Both ears', get: 'Only left', bars: lr(100, 0), href: '#fr-silent', link: 'Pair both buds again' },
  { title: 'One cup plays on PS5', text: 'You plug your headset into the PS5 controller. Only the left cup plays. If both play on your phone, the controller port is the likely cause.', want: 'Both cups', get: 'Only left', bars: lr(100, 0), href: '#fr-silent', link: 'Find the faulty part' },
  { title: 'Teammates on the wrong side', text: 'On Xbox, a Fortnite teammate stands on your left. You hear them on your right.', want: 'Teammate left', get: 'Heard right', bars: lr(0, 100), href: '#fr-swap', link: 'Fix swapped sides' },
  { title: 'Music turns thin in a call', text: 'You join a Teams call on Bluetooth headphones. Your music goes flat, like a phone line.', want: 'Full stereo', get: 'Thin and flat', bars: lr(50, 50), href: '#fr-call', link: 'Get full sound back' },
];

export const mic: Situation[] = [
  { title: 'Your callouts go missing', text: 'In a ranked Valorant match, you call out an enemy. Your team asks why you went quiet.', want: 'Team hears you', get: 'Silence', bars: two('You', 80, 'Team', 0), href: '#test', link: 'Test your voice' },
  { title: 'Keys louder than your voice', text: 'You play CS2 with an open mic. Teammates hear your keyboard over your callouts.', want: 'Clear voice', get: 'Loud keys', bars: two('Voice', 45, 'Keys', 85), href: '#fr-keys', link: 'Quiet the keyboard' },
  { title: 'Mic stops during a match', text: 'Your headset is plugged into the PS5 controller. In Call of Duty, your mic suddenly goes silent.', want: 'Mic on', get: 'Muted', bars: two('Before', 80, 'Now', 0), href: '#fr-muted', link: 'Fix a muted mic' },
  { title: 'The game covers your voice', text: 'You go live on Twitch with OBS. Chat hears the game, but can barely hear you.', want: 'Voice on top', get: 'Game on top', bars: two('Voice', 25, 'Game', 90), href: '#fr-quiet', link: 'Raise your voice level' },
  { title: 'No mic before an exam', text: 'Your online exam starts in five minutes. The exam page says no microphone found.', want: 'Mic ready', get: 'Not found', bars: two('Need', 80, 'Mic', 0), href: '#fr-none', link: 'Find a missing mic' },
  { title: 'Your voice fades in a meeting', text: 'You start a Zoom meeting and sound fine. Later, people keep asking you to speak up.', want: 'Steady voice', get: 'Too quiet', bars: two('Start', 80, 'Later', 25), href: '#fr-quiet', link: 'Fix a quiet voice' },
  { title: 'Students hear a robot', text: 'You teach a class on Google Meet. Students say your voice sounds robotic and cuts out.', want: 'Clear voice', get: 'Cuts out', bars: two('You', 80, 'Class', 35), href: '#test', link: 'Hear yourself back' },
  { title: 'AirPods connect, but no voice', text: 'Your laptop says your AirPods are connected. On the Teams call, nobody hears you.', want: 'Connected', get: 'No voice', bars: two('Sound', 80, 'Mic', 0), href: '#fr-call', link: 'Fix the Bluetooth mic' },
];

export const bass: Situation[] = [
  { title: 'New subwoofer, small explosions', text: 'You watch a Netflix action movie with a new subwoofer. From the couch, explosions still sound thin.', want: 'Deep boom', get: 'Thin boom', bars: two('Low', 25, 'High', 80), href: '#fix-thin', link: 'Set the subwoofer' },
  { title: 'The car trunk buzzes', text: 'You turn up a Spotify track with deep bass. Something in the trunk or a door starts to buzz.', want: 'Clean bass', get: 'Buzz', bars: two('Bass', 85, 'Buzz', 60), href: '#fix-rat', link: 'Find what buzzes' },
  { title: 'A bass video plays nothing', text: 'You open a bass video on YouTube. Your laptop stays almost silent, and you think it’s broken.', want: 'Deep notes', get: 'Almost silent', bars: two('Low', 5, 'High', 80), href: '#reach', link: 'See what is normal' },
  { title: 'Explosions hide the footsteps', text: 'In Call of Duty, every blast becomes one long boom. It covers the quiet sounds.', want: 'Short boom', get: 'Long boom', bars: two('Boom', 100, 'Steps', 20), href: '#fix-boom', link: 'Calm the loud note' },
  { title: 'Checking used speakers', text: 'You find a used pair on Facebook Marketplace. You want to know if they still play deep notes cleanly.', want: 'Deep and clean', get: 'Not sure', bars: two('Low', 50, 'High', 80), href: '#test', link: 'Run the four tests' },
  { title: 'Earbuds with weak bass', text: 'You turn on Bass Booster in Spotify, and your earbuds still sound thin.', want: 'More bass', get: 'Still thin', bars: two('Low', 20, 'High', 80), href: '#fix-seal', link: 'Check the ear tips' },
];
