// Content for the homepage. Edit text here; the components only lay it out.

export const tests = [
  { href: '/speaker-test/', name: 'Speaker test', note: 'Low, high, buzz, polarity', icon: 'speaker' },
  { href: '/headphone-test/', name: 'Headphone test', note: 'Each ear, balance, range', icon: 'headphone' },
  { href: '/mic-test/', name: 'Mic test', note: 'Can others hear you?', icon: 'mic' },
  { href: '/bass-test/', name: 'Bass test', note: 'Deep notes, buzz', icon: 'bass' },
];

export type FaultKey = 'nosound' | 'silent' | 'swapped' | 'mono' | 'crackle' | 'quieter';

export type Step = [title: string, when: string, text: string, time: string];

export const faults: {
  key: FaultKey; title: string; cause: string;
  steps: Step[];
  // Separate step lists per device (shown with a Computer / Phone switch).
  devices?: { computer: Step[]; phone: Step[] };
  more?: [href: string, label: string];
}[] = [
  { key: 'nosound', title: 'No sound at all', cause: 'Wrong output, muted, or silent mode', steps: [], devices: {
    computer: [
      ['Check the power and cable', 'Speakers with their own power', 'Is the speaker’s light on? Check its power, its cable and its volume knob.', '10 s'],
      ['Pick the right output', 'Sound goes to a monitor, TV (HDMI) or Bluetooth', 'Windows: click the speaker icon in the taskbar › choose your speakers. Mac: System Settings › Sound › Output.', '30 s'],
      ['Unmute the tab and browser', 'The tab shows a crossed speaker', 'Right-click the tab › Unmute site. Also check the browser’s site settings allow sound.', '10 s'],
      ['Check the volume mixer', 'Only the browser is silent', 'Windows: right-click the speaker icon › Volume mixer › raise your browser.', '30 s'],
      ['Turn off audio enhancements', 'Sound stopped after an update', 'Windows: Settings › System › Sound › your device › turn off Audio enhancements.', '30 s'],
      ['Update the driver', 'Still silent after a restart', 'Device Manager › Sound, video and game controllers › your device › Update driver.', '3 min'],
      ['Run the audio troubleshooter', 'Nothing else worked', 'Windows: Settings › System › Sound › Troubleshoot common sound problems › Output devices.', '2 min'],
    ],
    phone: [
      ['Turn off Silent and Do Not Disturb', 'No ringtone or alerts either', 'iPhone: check the side switch or Action button, and turn off Focus. Android: swipe down › turn off Do Not Disturb.', '10 s'],
      ['Disconnect Bluetooth earbuds', 'Sound goes to earbuds in your pocket or case', 'Turn Bluetooth off, then play the sound again.', '10 s'],
      ['Raise media volume, not ringer', 'Ringtone works, videos don’t', 'Press volume up while a video plays. Android: Settings › Sound › Media volume.', '10 s'],
      ['Get out of headphone mode', 'A headphone icon shows with nothing plugged in', 'Plug headphones in and out once, then gently clean the charging or headphone port.', '1 min'],
      ['Restart the phone', 'Still silent', 'Turn it off and on again. It clears a stuck audio app.', '1 min'],
      ['Run the phone’s speaker test', 'Silent after a restart', 'Samsung: Samsung Members › Diagnostics › Speaker. Other Android: look for a diagnostics or device care app. iPhone: Apple Support can run one.', '2 min'],
    ],
  } },
  { key: 'silent', title: 'One side is silent', cause: 'Balance, a loose cable or a dead speaker', steps: [
    ['Center the balance', 'First thing to check', 'Sound settings › your device › set left and right to the same level.', '30 s'],
    ['Try another device', 'Is it the computer or the speakers?', 'Play music from your phone through the same speakers. If both sides work, the computer is the cause.', '1 min'],
    ['Reconnect wireless earbuds', 'AirPods or other earbuds', 'Put both in the case for 30 seconds, then take them out. Still silent? Remove them in Bluetooth settings and pair again.', '1 min'],
    ['Push the cable in', 'Wired speakers', 'Unplug the silent side and plug it back in firmly.', '30 s'],
    ['Check the cable between the speakers', 'Desktop speakers', 'In many sets, one speaker plugs into the other. Push both ends in firmly.', '30 s'],
    ['Swap the two speakers', 'Still silent', 'If the silence moves with the speaker, the speaker is faulty. If not, it’s the cable or port.', '2 min'],
  ], more: ['/headphone-test/', 'On headphones? Check each ear'] },
  { key: 'swapped', title: 'Left and right are swapped', cause: 'Plugs on the wrong sides, or a game setting', steps: [
    ['Swap the plugs', 'Red and white cables', 'Swapping red and white is safe and won’t damage anything.', '1 min'],
    ['Check the L and R marks', 'Headphones', 'Wear the side marked L on your left ear.', '10 s'],
    ['Check the game', 'Swapped only in one game', 'Set its speaker mode to Headphones or Stereo and turn off virtual surround.', '1 min'],
    ['No swap switch in Windows', 'Can’t move the plugs', 'Windows has balance, not swap. Use an equaliser app such as Equalizer APO.', '5 min'],
  ], more: ['/speaker-test/', 'Check the wiring of each speaker'] },
  { key: 'mono', title: 'Every sound plays on both sides', cause: 'Mono audio or Bluetooth Hands-Free mode', steps: [
    ['Turn off Mono audio', 'Both sides always equal', 'Windows: Settings › Accessibility › Audio. Mac: System Settings › Accessibility › Audio. iPhone: Accessibility › Audio/Visual. Android: search Settings for “Mono audio”.', '30 s'],
    ['Pick Stereo, not Hands-Free', 'Bluetooth headset', 'Choose the output named Stereo or Headphones in sound settings.', '30 s'],
    ['Close the call app', 'Sounds like a phone line', 'A call app holding the mic forces Hands-Free mode.', '30 s'],
  ], more: ['/headphone-test/', 'Test your headphones'] },
  { key: 'crackle', title: 'Crackling or buzzing', cause: 'Too loud, a bad cable or sound effects', steps: [
    ['Lower the volume', 'Crackles at high volume', 'Turn down the speakers, then test again.', '10 s'],
    ['Try another cable or port', 'Crackles when you touch it', 'A worn cable or loose port is the usual cause.', '2 min'],
    ['Turn off enhancements', 'Windows', 'Sound settings › your device › turn off Audio enhancements.', '30 s'],
    ['On Bluetooth? Move closer', 'Bluetooth', 'Walls and distance break up the signal.', '10 s'],
  ], more: ['/bass-test/', 'Buzz on deep notes? Run the bass test'] },
  { key: 'quieter', title: 'One side is quieter', cause: 'Balance, dirt in the mesh or a hearing setting', steps: [
    ['Center the balance', 'First thing to check', 'Make left and right the same level in sound settings.', '30 s'],
    ['Clean the mesh', 'Earbuds', 'Wipe the speaker mesh with a dry, soft brush or cloth.', '2 min'],
    ['Turn off hearing settings', 'iPhone', 'Accessibility › Audio/Visual › check Headphone Accommodations and Balance.', '1 min'],
  ], more: ['/headphone-test/', 'Compare each ear'] },
];

// "Who it helps": situations based on real forum reports, written to the reader.
// hear: [what should play, what you hear, left level, right level, bar style].
type Hear = [string, string, number, number, string?];
export const situations: { title: string; text: string; hear: Hear; fix: FaultKey; link: string }[] = [
  { title: 'Footsteps on the wrong side', text: 'In Valorant, an enemy walks on your left. You hear the steps in your right ear.', hear: ['Enemy left', 'Heard right', 0, 100], fix: 'swapped', link: 'Fix swapped sides' },
  { title: 'Only one game is swapped', text: 'YouTube plays left and right correctly. Then you open CS2, and the two sides trade places.', hear: ['YouTube fine', 'CS2 swapped', 100, 100, 'swapped'], fix: 'swapped', link: 'Check the game setting' },
  { title: 'A call spoils your music', text: 'You join a Discord call on a Bluetooth headset. Spotify turns flat, with the same sound in both ears.', hear: ['Left and right', 'Same on both', 100, 100], fix: 'mono', link: 'Get stereo back' },
  { title: 'One earbud goes quiet', text: 'You watch Netflix on your laptop with AirPods. Sound plays in the right ear only.', hear: ['Both ears', 'Only right', 0, 100], fix: 'silent', link: 'Fix the silent side' },
  { title: 'New desk speakers', text: 'You plug in new speakers. This test says “Left channel”, but the voice comes from the right speaker.', hear: ['Voice says left', 'Right speaker', 0, 100], fix: 'swapped', link: 'Swap the plugs' },
  { title: 'Sound goes to the monitor', text: 'You connect a monitor by HDMI. Your speakers go silent, because the PC now sends sound to the screen.', hear: ['Your speakers', 'No sound', 0, 0], fix: 'nosound', link: 'Pick the right output' },
];

export const apps = [
  { key: 'youtube', name: 'YouTube', path: 'Speaker icon on the video › unmute it and turn it up', tip: 'Then right-click the tab › Unmute site.' },
  { key: 'zoom', name: 'Zoom', path: 'Settings › Audio › Speaker', tip: 'Press Test Speaker to check.' },
  { key: 'discord', name: 'Discord', path: 'User Settings › Voice & Video › Output Device', tip: 'Then raise Output Volume.' },
  { key: 'teams', name: 'Teams', path: 'Settings › Devices › Speaker', tip: 'Then make a test call.' },
  { key: 'games', name: 'Games', path: 'Windows Settings › System › Sound › Volume mixer › Output device', tip: 'Open the game first, so it shows in the list.' },
];

// FAQ: [question, short answer, dot colour, full answer (may hold a link)]
export const faq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ['How do I check if my left and right speakers work?', 'Press Left, Right, then Both', 'ok', 'Press Left, then Right, then Both, or use the ←, → and Space keys. “Left channel” should come only from the left speaker, and “Right channel” only from the right. “Both channels” should sound like it comes from the middle. If all three are correct, press Yes. If not, press No and pick what you heard, and the matching fix opens.'],
  ['Is my speaker broken, or is it a setting?', 'Try a second device', 'warn', 'Play music from another device, such as your phone, through the same speaker or headphones. If the problem is still there, it’s the speaker or its cable. If it sounds fine, it’s a setting on the first device: run this test there and follow the fix it opens.'],
  ['I can’t tell left from right. What should I do?', 'Move the speakers apart', 'ok', 'Sit in the middle and put the speakers at least one metre apart. Laptop speakers are very close together, so headphones make the sides much clearer. Then press Test again.'],
  ['Does this test surround speakers, like 5.1 or 7.1?', 'No, left and right only', 'warn', 'It plays two channels: left and right. Your center, rear and other speakers may stay silent here, and that is normal. It doesn’t mean they are broken.'],
  ['Should I pick Voice or Beeps?', 'Voice is easiest', 'ok', 'Voice says which side should be playing, so you can tell at once if it comes from the wrong place. Pick Beeps if you don’t want speech, or to compare how loud each side is.'],
  ["One side sounds quieter. Does the test catch that?","Only by ear","warn","This audio test checks where sound comes from, not how loud it is. Press the ← and → keys one after the other, or tap the two speaker pictures, to compare both sides at the same volume. If one is weaker, follow “One side is quieter”: balance first, then cleaning the mesh. For headphones, the <a href=\"/headphone-test/\">Headphone test</a> compares each ear."],
  ["Does it work with Bluetooth speakers and earbuds?","Yes, any connection","ok","The test plays through whatever audio equipment your device is using, wired or Bluetooth. A short Bluetooth delay is normal and doesn’t change the result. If a Bluetooth headset plays the same sound on both sides, it’s in Hands-Free mode: pick the Stereo output and close any call app."],
  ["Can I test on my phone?","Yes, use headphones","ok","Phone speakers sit too close together to separate left and right, so plug in headphones or earbuds and tap Left, Right and Both the same way. If the phone stays silent, “No sound at all” opens on the Phone steps."],
];
