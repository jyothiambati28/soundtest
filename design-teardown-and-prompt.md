# How soundtest.io and mousetests.io are built, and a prompt for our page

Checked on 14 December 2026 in a desktop browser at 1280–1366px wide. The numbers below were read from the live pages (computed CSS), not guessed.

---

## Part 1: The design system they share

Both sites come from the same playbook. Five rules explain almost everything:

1. **The tool is the hero.** There is no big banner headline. The H1 is only 16px, weight 500, and sits inside the card header ("Sound test", "Mouse Test"). The working test fills the first screen.
2. **A 2/3 + 1/3 grid everywhere.** The big card sits on the left, and smaller cards stack on the right. The same split repeats lower down, with content on the left and the FAQ on the right.
3. **Every card has the same anatomy.** A header row (small icon, title, chip on the right), then the body, then an optional footer bar.
4. **Pictures and chips instead of sentences.** Status chips ("Not tested", "5 checks"), mini line drawings, small waveforms and numbered markers do the talking. Text is one short line.
5. **Flat and quiet.** 1px borders, 8px corners, almost no shadow, 12px gaps, a system font and one accent colour.

### Measured tokens

| Token | soundtest.io (light) | mousetests.io (dark) |
|---|---|---|
| Font | System stack: -apple-system, "SF Pro Text", "Segoe UI Variable Text", "Segoe UI", sans-serif | Same |
| Base size | 14px | 14px |
| Page text | #09090B | #FAFAFA on #09090B |
| Card | White, 1px border #DDE0E5, radius 8px, no shadow | #18181B, 1px border #2F2F35, radius 8px, shadow 0 1px 2px rgba(0,0,0,.4) |
| H1 / card title | 16px / 500 | 16px / 500 |
| Section title above a grid | 21px / 700 ("All sound tests") | 16px / 600 |
| FAQ question (H3) | 14px / 600 | 14px / 500 |
| Grid | 12 columns, 12px gap | 2/3 + 1/3 columns, 12px gap |
| Tool tile | Radius 12px, padding 12px, about 180px tall, pastel gradient at 165° (tint fading to near-white by 80%) | n/a |
| Accent | One red | One violet |
| Fix panel | n/a | Left 3px accent bar (inset shadow) on #202024 |

### soundtest.io, top to bottom

1. **Header:** logo, text tabs (the current tab is bold and underlined), then a few small icon buttons on the right (language, feedback, theme) and one coloured button.
2. **Row 1, bento:**
   - Left (about 7/12): the **test card**. Its header is an icon square, the title, a grey subtitle ("Left, right and both") and a status chip on the right ("Not started"). The body is a dark stage with a faint grid and a line drawing of the speakers and the listener. The footer has 3 big buttons (Left / Both / Right, each with a sub-label and a key hint) and a volume row with a "No sound?" link at the right.
   - Right (about 5/12): **12 tool tiles** in a 3-column grid. Each tile is a pastel gradient with a line-art illustration (isometric speaker, headphones, waveform, bars) and a 1–2 word label at the bottom-left. No paragraphs.
3. **Row 2, two columns:**
   - Left: content cards. "No sound on your computer" is a table: step number + name, a mini picture of the setting, "What to check", "Try this". "No sound on your phone" is a phone line drawing with numbered markers beside a numbered list. "Which test to try next" is a table of symptom, mini picture and link. "Audio terms" is a bar chart of frequency ranges.
   - Right: **FAQ card, sticky**. Each question has a coloured "Q", then a short-answer chip (for example "Press Left and Right"), then 1–2 lines.
4. Every card header ends with a **count chip** ("5 checks", "6 tests", "10").

### mousetests.io, top to bottom

1. **Header:** logo, text tabs with an underline on the current one, theme button.
2. **Row 1:**
   - Left (2/3): the **instrument card**. A dark grid background with a large mouse drawing; the pressed part glows in the accent colour. Counters sit around it (0/30), a step chip on the right ("Step 1 of 3"), and a footer with "Your result: Not tested" and buttons.
   - Right (1/3): **4 compact cards**, each about 100px tall: icon, title and an (i) button in the header; a value ("— Hz") at left and an instruction ("Move in fast circles") at right.
3. **Row 2:** "Health report" (a step list with Next / Not tested) beside "What suits you" (segmented tabs: Everyday / Gamer / Esports).
4. **Row 3, "What's wrong with your mouse?":** 5 small cards in one row. Each has an icon, a one-line question, a status chip and a link to the matching test.
5. **Row 4, "Not working at all?":** 4 large illustrated step tiles (a big line icon on a dark tile, a number, a title and 2 lines). The footer bar has a "Works now?" chip and a CTA button.
6. **Row 5:** "Find your fault" is a table: symptom (bold plus a grey cause line), a mini signal waveform, a status chip and an expand arrow. The OS switch (Windows 11 / 10 / macOS) sits in the card header. The FAQ sits on the right, again with a short-answer chip under each question.

### Why it looks "more visual, less content"

- Each row or card carries **one picture + one line + one chip**. Long text is hidden behind an expand arrow or an (i) button.
- **Tables replace paragraphs.** The columns do the explaining.
- **The same line-art style everywhere:** about 1.5px strokes, grey with one accent highlight, the same corner radius.
- **Status is always visible** ("Not tested" → "Works" / "Silent"), so the page feels alive after one test.
- **Small type and dense spacing** (14px base, 12px gaps) fit a lot on one screen without feeling crowded.

---

## Part 2: About copying

Copy the **layout patterns, grid, card anatomy, density and kind of visuals**. Those are general design patterns.

Do **not** copy their text, illustrations, logos or brand colours word for word or pixel for pixel:
- It is their copyrighted work.
- Google treats copied text as duplicate content, so it would hurt our ranking.

The prompt below asks for **our own text in the same short style** and our own teal accent.

---

## Part 3: Prompt to apply to our page

Paste this as the request for the next version of `index.html`:

```text
Redesign my sound test homepage (index.html) using the layout patterns of soundtest.io and
mousetests.io: tool-first, bento grid, compact cards, more pictures, less text. Keep every
working feature and all JavaScript behaviour (test, routing, Stop/Esc, output picker, popup,
report, persistence, the No sound fix section, FAQ and schema). Write all text yourself, in a
short plain style; do not copy any wording, illustration or brand colour from those sites.

DESIGN TOKENS
- Font: system stack (-apple-system, "Segoe UI Variable Text", "Segoe UI", Roboto, sans-serif). Base 14px.
- Page: white #FFFFFF. Text #14171F, secondary #4F5866.
- Card: white, 1px border #DDE0E5, radius 8px, no shadow. Gaps 12px everywhere.
- The test card stays dark (#12161D, 1px border #2A303B) with a faint grid on its stage.
- One accent: teal #0F766E (#2DD4BF on dark). Status colours: ok #047857, warn #96470A, error #B91C1C.
- Card title 16px/500. Section title above a grid 20px/700. FAQ question 14px/600.
- No horizontal divider lines: use zebra rows (#F7F8FA) inside tables instead.

CARD ANATOMY (use for every card)
- Header row, 48px: icon in a 28px tinted square, title, optional grey subtitle, then a chip
  pushed right (count like "5 checks", or status like "Not tested", or a small OS switch).
- Body: picture first, then at most one line of text (about 12 words).
- Optional footer bar: result chip at left, actions at right.
- Status chips everywhere: Not tested (grey), Works (green), Swapped/Mono (amber), Silent (red).

LAYOUT (12-column grid, max width 1240px)
1. Header: logo, text tabs (current tab bold and underlined in teal), theme and feedback icons right.
2. Row 1:
   - Left 8 columns: the dark test card. Its header holds the H1 "Sound test" (16px), the subtitle
     "Left, right and both" and a status chip. The body is the speaker line drawing, level bars,
     the 3 big buttons (Left / Both / Right with a sub-label and key hint), the volume row and a
     "No sound?" link. The answer tiles appear inside the card as now.
   - Right 4 columns: a 2-column grid of 6 tool tiles (Speaker, Headphone, Bass, Surround,
     Mic, Tone generator). Each tile: pastel gradient (165deg, tint to near-white), our own
     line-art illustration, label bottom-left, about 150px tall. Under the tiles: the compact
     Sound report card (3 rows with status chips), so the right column is as tall as the test.
3. Row 2, "What's wrong?": 5 small symptom cards in one row (No sound, One side silent,
   Sides swapped, Plays as mono, Quiet or crackly). Each: icon, a one-line question, a status
   chip filled from the test result, and "See the fix →". The card matching the result gets a
   teal outline. This replaces the "Other fixes for your result" grid; the steps open below in
   an expandable panel with a 3px teal left bar.
4. Row 3, two columns:
   - Left 8 columns, stacked cards:
     a) "Hear nothing? Fix it in two clicks": keep the current Now / Change to pictures; put the
        OS switch and a "5 checks" chip in the card header.
     b) "Works here but not in an app": a table, not cards. Columns: App (icon + name),
        Where to set it (2–3 word click path), a mini picture of the setting.
     c) "Is it safe?": 3 chips with icons (No microphone, Nothing uploaded, Starts at 30%
        volume) plus one line.
   - Right 4 columns: FAQ card, sticky (top 16px). Header chip shows the count (10). Each
     question: a teal "Q" marker, a short-answer chip (2–4 words), and 1–2 lines that open on click.
5. Row 4, "Check more": a row of 4 tool tiles in the same style as Row 1 (Headphone test,
   Bass test, Audio delay, Mic test).
6. Footer: as now (Your data card, last updated, author placeholder).

CONTENT RULES
- Remove "What each part does" and "How to test your speakers". Turn the 4 how-to steps into
  one line of 4 numbered chips under the test card header.
- Shrink "Who uses it, and when" into 6 small tiles (icon + 2-word role + test link) or remove it.
- Every card body: one picture plus at most one sentence. Labels 1–3 words.
- Keep the H1 and the target keywords in body text only, never in H2/H3.

RESPONSIVE
- Below 1024px: one column. Tool tiles become a 3-column grid; the FAQ moves below the content.
- Below 640px: tiles in 2 columns; symptom cards scroll sideways in one row; tap targets of at least 44px.
- No sideways page scroll at 375px.

QUALITY CHECKS BEFORE PUBLISHING
- Contrast of at least 4.5:1 for all text; visible focus rings; one H1.
- The test still routes Left/Right/Both correctly; Stop and Esc silence everything.
- No console errors; all sections render at 1280px and 375px.
```

---

## Part 4: What changes on our page, in short

| Our page now | After the prompt |
|---|---|
| Big intro text above the test | The test card is the first thing; the H1 sits in the card header |
| Sound report alone on the right, with empty space under it | Tool tiles plus the compact report fill the right column |
| "Other fixes" cards full of steps | 5 small symptom cards; steps open only when clicked |
| "What each part does" and "How to test" sections | Removed; 4 small step chips instead |
| FAQ at the bottom | FAQ in a sticky right column beside the fixes |
| Text-heavy app section | One compact table with click paths |
