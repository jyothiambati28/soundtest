// Mic page text: fixes and FAQs.
export const icon = (d: string, c = '#0F766E') => `<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const mic = '<rect x="19" y="8" width="10" height="20" rx="5"/><path d="M13 24a11 11 0 0 0 22 0M24 35v5"/>';
export const fixes: [string, string, string, string, string[]][] = [
  ['blocked', 'Mic blocked', 'The browser or the computer is not letting this page use the mic.', mic + '<path d="M8 8l32 32" stroke="#B91C1C"/>', ['Click the lock icon left of the web address and set Microphone to Allow, then reload.', 'Windows: Settings › Privacy & security › Microphone. Turn on Microphone access and Let desktop apps access your microphone.', 'Mac: System Settings › Privacy & Security › Microphone. Turn on your browser.']],
  ['none', 'No mic found or mic muted', 'The computer does not see the mic, or a mute switch is on.', mic + '<circle cx="38" cy="10" r="6" stroke="#B91C1C"/>', ['Check the mute button on your headset or mic. On a PS5 controller, an orange light means it is muted.', 'Plug the mic in again, or try another USB port.', 'Using a headset with one plug? It needs a combo jack, or a splitter.', 'Windows: Settings › System › Sound › Input. Pick your mic there.']],
  ['busy', 'Mic in use by another app', 'Zoom, Teams, Discord or OBS has taken the mic.', mic + '<rect x="30" y="4" width="14" height="10" rx="2" stroke="#B45309"/>', ['Close the other app fully, also from the system tray.', 'Windows: Sound settings › your mic › Properties › Advanced. Untick Allow applications to take exclusive control.']],
  ['quiet', 'Voice too quiet', 'Your loudest dB stayed below the Good zone.', '<path d="M8 34h6M18 34V28M26 34v-4M34 34v-2" stroke="#B45309"/>', ['Move the mic closer, about a hand width from your mouth.', 'Raise the input level in Sound settings. Windows also has Microphone Boost under Levels.', 'Zoom: Settings › Audio. Turn off Automatically adjust microphone volume.']],
  ['loud', 'Voice too loud or cracking', 'Your loudest dB reached the red zone, so loud words break up.', '<path d="M8 34V14M16 34V8M24 34V6M32 34V8M40 34V14" stroke="#B91C1C"/>', ['Lower the input level or turn off Microphone Boost.', 'Move the mic a little further away, or to the side of your mouth.']],
  ['noise', 'Noisy room', 'The mic hears a fan, AC, traffic or a PC fan when you are silent.', '<path d="M6 24c4-8 8 8 12 0s8 8 12 0 8 8 12 0"/>', ['Turn on noise suppression in your call app.', 'Point the mic away from the fan or window.', 'A headset mic close to your mouth picks up less room noise.']],
  ['call', 'Bluetooth mic makes music sound flat', 'Using a Bluetooth headset mic switches it to Hands-Free mode.', '<path d="M12 30v-6a12 12 0 0 1 24 0v6"/><rect x="9" y="28" width="7" height="10" rx="2"/><rect x="32" y="28" width="7" height="10" rx="2"/>', ['This is normal for Bluetooth. Use the laptop or a USB mic for talking, and keep the headset for listening.', 'Windows: pick the Hands-Free version of the headset only as the input.']],
];
export const faq: [string, string, 'ok' | 'warn' | 'bad', string][] = [
  [
  "Why does the mic test not pick up my mic at all?",
  "Check input device first",
  "ok",
  "Press Start mic and allow access, then talk. The Mic works row changes to Works once the page hears you. If it says No sound, check that your headset is the selected input in your system sound settings, then press the reset icon and try again."
  ],
  [
  "Why is my browser blocking my mic on this page?",
  "Allow it in site settings",
  "ok",
  "Your browser blocks the mic until you allow it. If the Mic works row says Blocked, press See the fix, allow the microphone in your browser’s site settings, then press Start mic again. When the row says Works, access is fixed."
  ],
  [
  "Why does it say no mic found when my mic is plugged in?",
  "No input device detected",
  "ok",
  "That message shows when the page can’t see an input device, and the Mic works row says No mic. Check that the cable is seated, or try another USB port, then press Start mic again."
  ],
  [
  "Why does my mic work here but nobody hears me in my game or call?",
  "Likely your app settings",
  "ok",
  "Passing Mic works only shows your mic and browser permission are fine. Use Hear yourself next: record 5 seconds and listen to what others would hear. If it sounds clear here, the problem sits in your game or chat app’s input device, push-to-talk or mute settings."
  ],
  [
  "Why is my mic so quiet in games?",
  "Measure it with Voice level",
  "warn",
  "Run the Voice level card: press Start and talk normally for 4 seconds, like you would on a call. It rates your level as too quiet, good or too loud. If it says too quiet, move the mic closer or raise your system input volume, then run it again."
  ],
  [
  "Why do my friends say my mic is too loud or crackly?",
  "Lower your input level",
  "warn",
  "Use Voice level and talk at your normal call volume for 4 seconds. If the card says too loud, lower your input volume or sit farther from the mic. Then use Hear yourself to record 5 seconds and check that your voice sounds clean."
  ],
  [
  "Why do people hear fans or room noise when I talk?",
  "Test your room first",
  "warn",
  "Press Start on the Background noise card and stay silent for 3 seconds. The page listens to your room and shows how quiet it is. If it’s noisy, switch off fans, close windows or move the mic away from them, then run it again."
  ],
  [
  "Why do I hear nothing when I play back my recording?",
  "Check your speakers next",
  "warn",
  "Press Record on the Hear yourself card and speak for 5 seconds. Your voice should play back right after. If you hear nothing, your speakers or headphones may be the problem, so run the Speakers or Headphones test, then record again."
  ],
  [
  "What does 0 of 4 done mean in my results?",
  "Four checks to finish",
  "ok",
  "Your result panel counts finished checks: Mic works, Hear yourself, Background noise and Voice level. The next one to run is marked Next, and the rest say Not tested. Each card has its own reset icon, and Reset all clears every row so you can start over, for example after switching to a different mic."
  ],
  [
  "Is it safe to allow my mic on this page?",
  "Yes, you stay in control",
  "ok",
  "The page asks for access after you press Start mic, so nothing starts until you allow it. Hear yourself only records when you press Record, for 5 seconds, and the recording stays in your browser. Nothing is uploaded. You can block access in your browser’s site settings any time."
  ]
  ];
// The small label each fix row shows before a test has run.
export const chips: Record<string, string> = {"blocked":"Start mic","none":"Start mic","busy":"Start mic","quiet":"Voice level","loud":"Voice level","noise":"Background noise","call":"Bluetooth headsets"};
