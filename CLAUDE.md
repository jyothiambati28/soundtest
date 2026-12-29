# Sound test website: notes for Claude

Astro static site in `site/`. Commands, run inside `site/`: `npm ci`, `npm run dev`, `npm run build`.
After a build, `npm run preview -- --port 4321` serves `dist`.

## The owner and how to work
- New to audio terms. Use plain, short English. Wants pages simple, minimal and compact, with few options.
- Show mocks first for design changes, and build after approval. Keep token use low.
- Check results in the browser on desktop and at phone width (375px).

## Content rules
- Main keyword once, in the H1 (twice at most across headings). Partial and semantic variations about twice each in the body. No stuffing in H2 or H3.
- Headings are specific, and are not repeated across pages.
- Add content only if it answers a real question, is something other sites lack (the visitor's own result, a clear fix, a diagram), stays below the tool and isn't repeated. Never pad the word count.
- FAQs: short answer visible first, full answer on opening, about what this tool does (mousetests.io style).
- Take layout ideas from competitors, never their text or look. No made-up reviews or numbers.
- No links to a footstep test or an audio delay test. Bass test links are fine.
- Don't show or mention an Esc key or a Stop/Esc option.
- No source lines ("From: ...") on cards. Fewer choices: one main action per screen, and the next step stands out.

## Design rules
- Hick's Law, for every above-the-fold test area: (1) one obvious main action, (2) the main button stands out more than everything around it, (3) hide advanced options until needed, (4) never two buttons that look equally important, (5) don't show an option that isn't relevant yet. Keep the existing options; change only when and how strongly they show.
- Homepage top: keep the original layout, test card 70% on the left, result and other tests 30% on the right (the owner chose this over the wider layout).
- Homepage test (sound radar): Start is the one bright button. It plays left, right, both by itself, then asks one Yes/No question. Three slow ripples (4.5 s) fade in on the playing side; nothing swings or shakes. One teal colour for every side, no colour changes, no heads. Sound choices are Voice and Beeps only. Voice ("Left channel", "Right channel", "Both channels") is the default sound, files in `src/sounds/`. No device switch or output menu.
- The owner wants the homepage test area left as it is (28 December 2026): no Left, Both and Right buttons, Auto-play stays.
- No emoji icons. Text contrast at least 4.5:1. Tap targets about 40px. No external requests.
- Every section below a test is one card with a title bar and icon (`src/styles/cards.css`). Smaller cards sit inside it. No loose headings on the page background.
- Test cards never move or change height while testing. Graphics appear only once a test starts.
- No Next test button on any page (the owner removed them). After a good result the next test's Start turns bright; after a problem, See the fix does.
- Each test has its own reset. Hz is shown everywhere except the main left and right test.
- Homepage and Speaker page: no fix is picked before the test. After a problem, the matching fix opens by itself. Reset sits in the test card, volume first on the left of the options row.
- Each game is named on one test page only (Valorant and CS2 on the homepage), and apps repeat as little as possible (the owner asked for this).
- Situation cards: a short title, one clear sentence naming a real game or app, the “this → that” labels and left/right bars, one link. One row each (the owner chose this over boxes). All five test pages use this design: the homepage in `WhoItHelps.astro`, the other four in `src/components/Situations.astro` with text in `src/data/situations.ts`.
- No wiring pictures with crossing wires.

## Where things are
- Homepage: `src/pages/index.astro`, text in `src/data/home.ts`, logic in `src/scripts/sound-test.js`, test area styles in `src/styles/home.css`. Sections below the test: visual cards in `src/styles/home-cards.css`, title bars in `src/components/CardHead.astro`, left/right bars in `src/data/bars.ts`. The problem list (`FaultFinder.astro`) is full width; the arrow opens the steps under a row, one at a time.
- Speaker page: `src/pages/speaker-test.astro`, text in `src/data/speaker.ts` (fixes, cases, weak bass chart, FAQ), test names and result panel in `src/scripts/speaker-cards.ts`, logic in `src/scripts/speaker-test.ts`, styles in `src/styles/speaker-page.css` on top of `speaker.css` (shared with Headphone and Mic) and `home-cards.css`. Three tests: Left and right (one Start, homepage style), Frequency, Polarity. After the sounds play, tapping a speaker picture plays that side again; while playing, one line says which speaker the sound should come from. Six answers after No, each with its own fix on this page. The 9 fixes sit in three groups (Silent or quiet, Wrong side, Sounds bad; `fixGroups` and pictures in `src/data/speaker.ts`): all closed before the test, a group shows its rows, a row shows its steps (the owner chose this over picture cards and a compact grid). After all three tests the panel gives a final result; “Before: …” shows after a fixed problem; Polarity has Skip. “Hear the difference” plays Clean, Buzz, Crackle and Thin (made in code), and a speaker picker compares the visitor’s bass with their kind of speaker. No surround (planned as its own page), no Balance, no water eject.
- Shared: `src/layouts/Base.astro`, `src/styles/global.css`, `src/components/`.
- Header, footer, dark mode: all in `Base.astro` and `global.css`. Phone menu (760px and below) is one button that opens a list (the owner chose this). The sun/moon button saves `theme` in localStorage; the first visit follows the device. Colours that change in dark mode live in `src/styles/theme.css` as `--b-` background, `--x-` text, `--l-` line, `--p-` picture fill, `--k-` picture line, plus the light colour. Use these names in new styles and drawings, never a plain light colour. The black test areas keep fixed colours in both modes. If the saved theme changes, update the Privacy page.
- Headphone page: `src/pages/headphone-test.astro`, text in `src/data/headphone.ts` (fixes, setting pictures, FAQ), all logic in `src/scripts/headphone-test.ts`, styles in `src/styles/headphone-page.css` (Mic and Bass load it too: keep the fix styles under `.hx`) on top of `speaker-page.css`, `headphone.css` (shared with Mic) and `speaker.css`. Four tests: Left and right (one Start), Balance (one question: Left, Both same or Right; no slider, the owner found it confusing), Low and high, Direction (five spots on a curve). Each small card has a label for who it is for: For everyone, New headphones, For gamers (others can skip Direction with I don’t play games). On phones all four tests come before the result. After all four, the panel gives a final result: Ready to play, Check a setting or May be faulty. After the sounds play, tapping an ear plays that side again; six answers after No, each with its own fix. The 10 fixes sit in three groups (`fixGroups`), closed before the test, like the Speaker page. “The same sound in both ears” shows drawn setting screens for the visitor’s device; “One ear is louder” has text steps only (the owner removed its pictures) (the owner did not understand a separate settings card). Direction remembers the last score, so stereo and 7.1 are compared by running it twice (the owner did not want a second test that repeats it). “Bluetooth stuck in call mode?” plays Full sound and Call sound. “Before: …” shows after a fixed problem. Direction checks left to right only, never front and back. No polarity, rattle, delay or burn-in test, and no range chart here.
- Bass page: `src/pages/bass-test.astro`, text in `src/data/bass.ts` (notes, cases, reach chart, music sounds, FAQ, fixes), fix rows in `src/components/BassFixes.astro`, all logic in `src/scripts/bass-test.ts`, styles in `src/styles/bass.css` on top of `headphone-page.css` and `speaker-page.css`. Four tests: Lowest bass (one Start: a 500 Hz beep to prove the sound is on, then 4 notes on the dial), Rattle check, Even bass (is one note louder or missing), Subwoofer switch (the 0° / 180° phase switch; can be skipped with No subwoofer). Each small card has a label: For speakers, For music, Optional. After all four, the panel gives a final result: Deep, clean bass, Good, but not deep, or the one thing to fix first. Even bass picks its notes from the first test's result.
- Mic page: `src/pages/mic-test.astro`, text (fixes, FAQs) in `src/data/mic.ts`, all logic in `src/scripts/mic-test.ts`, other sections in `src/components/Mic*.astro`, styles in `src/styles/mic.css` on top of `headphone-page.css` and `speaker-page.css`. Four tests: Your voice (one Start: talk 5 seconds, hear it back, Yes/No), Background noise, Keyboard noise, Echo (plays a beep). Each small card has a label for who it is for (For calls, For gamers, For everyone) and gives its result as what other people hear. After all four, the panel gives a final result: Ready to talk, or the one thing to fix first. The mic is read raw (no noise removal), so rooms can look noisier than in call apps. No mic picker or sound switches. Each mic problem has its own message and fix: blocked, not found, muted, in use, disconnected during a test, did not start, browser not supported. The blocked fix shows only the steps for the visitor’s device (`data-os`). The mic name stays under the test after the mic turns off. While talking, “Your mic works” shows as soon as real sound arrives; Play again repeats the recording; the panel gives a short answer after the first test; “Works here but not in your app?” shows the tested mic’s name. FAQs do not repeat the fixes. “When to check your mic” (`MicTalk.astro`) has six picture cards in soft colours, each with a title and short text that includes the good result; no Why, How or Good labels (the owner chose this). The 10 fixes sit five left and five right. No more tests on this page, and no “What your team hears” chart (it repeated the results).
- About, Privacy, Terms: `src/pages/about.astro`, `privacy.astro`, `terms.astro`, text in `src/data/site-pages.ts`, layout of Privacy and Terms in `src/components/SitePage.astro`; About has its own layout in `about.astro` (mousetests.io order: tests, steps, promises, facts). `runBy`, `country` and `contactEmail` show on About once filled in. Update Privacy before adding analytics or ads.
- Google files: `src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts` (add new pages to its list), `src/pages/404.astro`.
- Public preview: https://jyothiambati28.github.io/soundtest/ (GitHub Pages, branch `gh-pages`). To update it: build, run `node scripts/make-preview.mjs <new folder>` in `site/`, then push that folder to `gh-pages`. It leaves out the mock pages and is hidden from Google.
- `site/old-pages` holds the previous Speaker, Headphone and Mic pages.

## Status (26 December 2026)
Done: homepage, Speaker, Headphone, Mic, Bass, About, Privacy and Terms pages. All five test areas use 70/30 with Hick's Law. No sounds have been checked by ear, and the mic tests have not been tried with a real mic.

Audit (26 December 2026), four stages: 1 bug fixes (done: live volume slider, "Same on both" answer, mic turns off after 30 idle seconds, links end with "/"); 2 header, footer, dark mode (done); 3 shorter homepage, About text, titles, sitemap, robots, 404 (done; still open: structured data on Headphone, Mic and Bass, share image); 4 final tests and launch.

Next:
1. Keep the 70/30 layout and Hick's Law on every test page (all five are done). Speaker was rebuilt on 24 December with its own logic; Headphone was rebuilt the same day with its own logic; Mic was rebuilt the same day with its own logic; Bass was rebuilt on 26 December with its own logic.
2. Add the public contact email, name and country in `site/src/data/site-pages.ts` (the contact cards stay hidden while it is empty).

Before going live:
- Try the Mic page with a real mic. The echo limit (10 dB rise) and keyboard limit (20 dB below the voice) in `mic-test.ts` are starting values.
- Replace the Windows voice in `site/src/sounds/*.wav` with the owner's own recordings (same file names).
- The domain is soundtests.io (set in `site/astro.config.mjs`). On 26 December 2026 it did not resolve yet: check that the owner has registered it.
- Delete every `site/src/pages/mock-*.astro` page.
- Confirm the Samsung diagnostics menu name in the homepage phone fixes.
- Check the setting names in the Headphone fixes (`settings` in `src/data/headphone.ts`) on real devices, Android most of all.
- Check the Hz numbers in the Speaker page's weak bass chart (`kinds` in `src/data/speaker.ts`) against real speaker specs. They are rough estimates. The same goes for `reach` and `sounds` in `src/data/bass.ts`.
- Later: add real Search Console questions and own device measurements.
