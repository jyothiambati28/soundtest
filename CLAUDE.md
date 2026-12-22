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
- No emoji icons. Text contrast at least 4.5:1. Tap targets about 40px. No external requests.
- Test cards never move or change height while testing. Graphics appear only once a test starts.
- Each test has its own reset. Hz is shown everywhere except the main left and right test.
- No wiring pictures with crossing wires.

## Where things are
- Homepage: `src/pages/index.astro`, text in `src/data/home.ts`, logic in `src/scripts/sound-test.js`.
- Speaker page: `src/pages/speaker-test.astro`, text in `src/data/speaker.ts`, card markup in `src/scripts/speaker-cards.ts`, logic in `src/scripts/speaker-test.ts`, styles in `src/styles/speaker.css`.
- Shared: `src/layouts/Base.astro`, `src/styles/global.css`, `src/components/`.
- Headphone page: `src/pages/headphone-test.astro`, text in `src/data/headphone.ts`, card markup in `src/scripts/headphone-cards.ts`, logic in `src/scripts/headphone-test.ts` and `src/scripts/headphone-fix.ts` (links results to the fix rows, range ruler and ear tip check), styles in `src/styles/headphone.css` on top of `speaker.css`.
- The Mic page is still a single HTML file in `src/pages`, in the older design.
- `site/old-pages` holds the previous Speaker page.

## Status (22 December 2026)
Done: homepage, Speaker page and Headphone page. The Speaker and Headphone sounds have not been checked by ear.

Next:
1. Rebuild the Mic page in the Speaker page's style.
2. Build /bass-test, /about, /privacy and /terms. They are linked but don't exist yet.

Before going live:
- Put the real domain in `site/astro.config.mjs`, and fix the www.example.com canonical in the Mic page.
- Delete every `site/src/pages/mock-*.astro` page.
- Confirm the Samsung diagnostics menu name in the homepage phone fixes.
- Later: add real Search Console questions and own device measurements.
