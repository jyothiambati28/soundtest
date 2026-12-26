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
    ['Push the cable in', 'Wired speakers', 'Unplug the silent side and plug it back in firmly.', '30 s'],
    ['Swap the two speakers', 'Still silent', 'If the silence moves with the speaker, the speaker is faulty. If not, it’s the cable or port.', '2 min'],
  ], more: ['/headphone-test/', 'On headphones? Check each ear'] },
  { key: 'swapped', title: 'Left and right are swapped', cause: 'Plugs on the wrong sides, or a game setting', steps: [
    ['Swap the plugs', 'Red and white cables', 'Swapping red and white is safe and won’t damage anything.', '1 min'],
    ['Check the L and R marks', 'Headphones', 'Wear the side marked L on your left ear.', '10 s'],
    ['Check the game', 'Swapped only in one game', 'Set its speaker mode to Headphones or Stereo and turn off virtual surround.', '1 min'],
    ['No swap switch in Windows', 'Can’t move the plugs', 'Windows has balance, not swap. Use an equaliser app such as Equalizer APO.', '5 min'],
  ], more: ['/speaker-test/', 'Check the wiring of each speaker'] },
  { key: 'mono', title: 'Every sound plays on both sides', cause: 'Mono audio or Bluetooth Hands-Free mode', steps: [
    ['Turn off Mono audio', 'Both sides always equal', 'Windows: Settings › Accessibility › Audio. iPhone: Accessibility › Audio/Visual.', '30 s'],
    ['Pick Stereo, not Hands-Free', 'Bluetooth headset', 'Choose the output named Stereo or Headphones in sound settings.', '30 s'],
    ['Close the call app', 'Sounds like a phone line', 'A call app holding the mic forces Hands-Free mode.', '30 s'],
  ], more: ['/headphone-test/', 'Test your headphones'] },
  { key: 'crackle', title: 'Crackling or buzzing', cause: 'Too loud, a bad cable or sound effects', steps: [
    ['Lower the volume', 'Crackles at high volume', 'Turn down the speakers, then test again.', '10 s'],
    ['Try another cable or port', 'Crackles when you touch it', 'A worn cable or loose port is the usual cause.', '2 min'],
    ['Turn off enhancements', 'Windows', 'Sound settings › your device › turn off Audio enhancements.', '30 s'],
    ['Move closer', 'Bluetooth', 'Walls and distance break up the signal.', '10 s'],
  ], more: ['/bass-test/', 'Buzz on deep notes? Run the bass test'] },
  { key: 'quieter', title: 'One side is quieter', cause: 'Balance, dirt in the mesh or a hearing setting', steps: [
    ['Center the balance', 'First thing to check', 'Make left and right the same level in sound settings.', '30 s'],
    ['Clean the mesh', 'Earbuds', 'Wipe the speaker mesh with a dry, soft brush or cloth.', '2 min'],
    ['Turn off hearing settings', 'iPhone', 'Accessibility › Audio/Visual › check Headphone Accommodations and Balance.', '1 min'],
  ], more: ['/headphone-test/', 'Compare each ear'] },
];

// "Who it helps": situations based on real forum problems, written to the reader.
export const situations: { img: string; tag: string; game?: boolean; text: string; fix: FaultKey | string; link: string }[] = [
  { img: 'val', tag: 'Valorant', game: true, text: 'You’re streaming Valorant. The enemy is on your left, but your viewers hear the shots from the right.', fix: 'swapped', link: 'Check left and right' },
  { img: 'cs', tag: 'CS2', game: true, text: 'You plug in a new gaming headset for CS2. Footsteps on your right now come from your left ear.', fix: 'swapped', link: 'See the swap fix' },
  { img: 'bar', tag: 'Netflix · soundbar', text: 'You set up a soundbar with rear speakers. In a movie, a car passing left to right sounds backwards at the front.', fix: '/speaker-test/', link: 'Check your front speakers' },
  { img: 'rca', tag: 'Desk speakers', text: 'Short cables force you to put the right speaker on the left. You wonder if swapping the red and white plugs is safe.', fix: 'swapped', link: 'Swap, then test again' },
  { img: 'lap', tag: 'Laptop', text: 'One day your laptop’s left speaker goes quiet, while the right one still plays.', fix: 'silent', link: 'Check one silent side' },
  { img: 'bt', tag: 'Bluetooth headset', text: 'After reinstalling Windows, your Bluetooth headset sounds flat, like a phone call, with no left or right.', fix: 'mono', link: 'Fix mono sound' },
];

export const apps = [
  { key: 'zoom', name: 'Zoom', path: 'Settings › Audio › Speaker', tip: 'Press Test Speaker to check.' },
  { key: 'discord', name: 'Discord', path: 'User Settings › Voice & Video › Output Device', tip: 'Then raise Output Volume.' },
  { key: 'teams', name: 'Teams', path: 'Settings › Devices › Speaker', tip: 'Then make a test call.' },
  { key: 'games', name: 'Games', path: 'Windows Settings › System › Sound › Volume mixer › Output device', tip: 'Open the game first, so it shows in the list.' },
];

// FAQ: [question, short answer, dot colour, full answer (may hold a link)]
export const faq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  ["I heard Left on both sides. Why?","Mono is on","warn","Press No after the sounds and pick Same on both. Your result then shows “Both sides”, and the fix list marks “Every sound plays on both sides”. That almost always means Mono audio is on, or a Bluetooth headset has dropped to Hands-Free mode. Turn Mono off or pick the Stereo output, then press Test again: Left should now play on the left only."],
  ["I hear Left from my right speaker. Is a speaker broken?","No, they’re swapped","ok","Press No and pick Swapped, and the fix list marks “Left and right are swapped”. Nothing is broken: the plugs or speakers are on the wrong sides, or a game flips them. After swapping the plugs, press Test again and check that Left plays on the left."],
  ["One speaker makes no sound. Is it dead?","Check balance first","warn","Press No and pick Left silent or Right silent, and the fix list marks “One side is silent”. Before blaming the speaker, center the balance and push the cable in firmly. Then swap the two speakers: if the silence moves with the speaker, the speaker is faulty; if it stays on the same side, it’s the cable or port."],
  ["Why do some problems say “Not found” and others “Not tested”?","It depends on your answer","ok","“Not found” appears once you finish the test, and means your answer ruled that problem out. Crackling and a quieter side stay “Not tested”, because a short sound can’t measure them. Listen for those yourself and open their rows if you hear them."],
  ["One side sounds quieter. Does the test catch that?","Only by ear","warn","This audio test checks where sound comes from, not how loud it is. Tap Left and Right under Your result to compare them at the same volume, or use the ← and → keys. If one is weaker, follow “One side is quieter”: balance first, then cleaning the mesh. For headphones, the <a href=\"/headphone-test/\">Headphone test</a> compares each ear."],
  ["The test says Works, but a game still sounds swapped. Why?","A game setting","warn","Works here means your speakers and cables are fine, so the game is mixing the sides. Set its audio to Stereo or Headphones and turn off virtual surround or Windows Sonic. If footsteps still come from the wrong side, the game’s own setting is the cause, not your speakers."],
  ["Does it work with Bluetooth speakers and earbuds?","Yes, any connection","ok","The test plays through whatever output your device is using, wired or Bluetooth. A short Bluetooth delay is normal and doesn’t change the result. If a Bluetooth headset plays the same sound on both sides, it’s in Hands-Free mode: pick the Stereo output and close any call app."],
  ["Can I test on my phone?","Yes, use headphones","ok","Phone speakers sit too close together to separate left and right, so plug in headphones or earbuds and press Start the same way. If the phone stays silent, “No sound at all” opens on the Phone steps."],
];
