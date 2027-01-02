// Text for the About, Privacy and Terms pages, and the test list on the page-not-found page.
// Public contact email. While it is empty, the "Write to ..." cards stay hidden.
export const contactEmail = '';
// Shown on the About page. While one is empty, its box stays hidden.
export const runBy = '';
export const country = '';

export const I = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  dev: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  no: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  spk: '<rect x="6" y="3" width="12" height="18" rx="2"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7" r="1"/>',
  ear: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="5" height="7" rx="2"/><rect x="16" y="13" width="5" height="7" rx="2"/>',
  fix: '<path d="M4 12l5 5L20 6"/>',
  vol: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
  bass: '<path d="M3 12c3-9 6-9 9 0s6 9 9 0"/>',
};

export type SitePage = {
  id: string; h1: string; lead: string;
  tiles: [icon: string, title: string, text: string, href?: string][];
  secs: [title: string, text: string][];
  note?: string;
};

export const sitePages: SitePage[] = [
  { id: 'privacy', h1: 'Privacy policy', lead: 'The tests on SoundTest.dev run inside your browser. Your voice and your results are not sent to us.',
    tiles: [[I.mic, 'Your voice', 'Stays on your device'], [I.no, 'No cookies', 'No ads or tracking either'], [I.dev, 'Your results', 'Gone when you close the page'], [I.user, 'No account', 'We never ask your name']],
    secs: [
      ['When you use the mic', 'The Mic page listens only after you press a test button and your browser allows it. The first test records 5 seconds and plays it back to you. The recording is never uploaded, and it is gone when you test again, reset, or close the page.'],
      ['Turning the mic off', 'The mic turns off when you finish all four tests, after 30 seconds without a test, or when you close the page. To take back permission, click the icon left of the web address and set Microphone to Block.'],
      ['Light or dark mode', 'If you press the sun or moon button, your browser saves that one choice on your device, so the next page looks the same. It is not sent to us. Clearing this site’s data in your browser removes it.'],
      ['What our web host sees', 'Like any website, the company that hosts this one receives your IP address, your browser type and the page you opened. It needs this to send you the page and keep the site safe.'],
      ['If this changes', 'If we add visitor statistics or ads, we will update this page first and ask for your consent where the law requires it.'],
      ['Questions about your data', 'Write to {email}.']], note: 'Last updated: 26 December 2026' },
  { id: 'terms', h1: 'Terms of use', lead: 'Use the tests on SoundTest.dev freely, start with the volume low, and treat the results as a guide.',
    tiles: [[I.fix, 'Free to use', 'At home or at work'], [I.vol, 'Start quiet', 'Loud tones can hurt'], [I.spk, 'Only a guide', 'Not a repair report']],
    secs: [
      ['Your ears and your speakers', 'Start with the volume low and raise it slowly. Stop if a sound hurts, buzzes or distorts. Loud or very deep tones can harm your hearing or a small speaker.'],
      ['What the results mean', 'The tests help you find a likely problem. They don’t replace a technician, and they are not medical advice. If you are worried about your hearing, see a doctor.'],
      ['No guarantee', 'We try to keep the site correct and working, but we can’t promise it always will be. As far as the law allows, we are not responsible for loss or damage from using it.'],
      ['Fair use', 'You can link to any page. Please don’t copy the site, overload it or try to break it.'],
      ['If these terms change', 'We will update this page and the date below.'],
      ['Questions about these terms', 'Write to {email}.']], note: 'Last updated: 23 December 2026' },
];

// [icon, test, the problem it helps with, link]
export const testList = [
  [I.vol, 'Sound Test', 'One side is silent, or left and right are swapped', '/'],
  [I.spk, 'Speaker Test', 'Music sounds thin, or a speaker buzzes', '/speaker-test/'],
  [I.ear, 'Headphone Test', 'One ear is quieter than the other', '/headphone-test/'],
  [I.mic, 'Mic Test', 'People on calls can’t hear you well', '/mic-test/'],
  [I.bass, 'Bass Test', 'Bass is weak, or something rattles', '/bass-test/'],
];
export const about = {
  steps: [['You start a test', 'A sound plays, or you talk'], ['You answer', 'Say what you heard'], ['You get a result', 'With the first thing to try']],
  // [icon, title, text, link text, link]
  promises: [
    ['<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4"/>', 'Your voice stays with you', 'Tests run in your browser. Recordings and results are never sent to us.', 'Read Privacy', '/privacy/'],
    [I.fix, 'Every problem gets a next step', 'If something fails, you see what to try first, in plain words.', 'See the fixes', '/#fix'],
    [I.user, 'No audio terms needed', 'You only say what you heard. There is no account and nothing to install.'],
    ['<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.500h.01"/>', 'Honest about limits', 'These are quick checks, not lab measurements or a hearing test. Your room and volume change the result.', 'Read Terms', '/terms/'],
  ],
  facts: [
    ['Run by', runBy], ['Country', country], ['Started', '2026'],
    ['Why we made it', 'To show whether the speaker, the app or a setting is the problem.'], ['Works on', 'Phones, tablets and computers, in a modern browser'], ['Contact', contactEmail],
  ].filter(([, v]) => v),
};
