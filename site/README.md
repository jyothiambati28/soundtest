# Sound Test site (Astro)

## Run it
- Preview the built site: `npm run build`, then `npm run preview` and open http://localhost:4321
- Live editing: `npm run dev`

## Where to change things
- **Homepage text** (fixes, situations, app paths, FAQ): `src/data/home.ts`
- **Homepage sections**: `src/components/` (Tool, HowItWorks, FaultFinder, WhoItHelps, AppOutput, Faq)
- **Header and footer** (shared by the homepage): `src/layouts/Base.astro`
- **Colours and spacing**: `src/styles/global.css`
- **Test logic** (beeps, answers, result): `src/scripts/sound-test.js`
- **Speaker, Headphone and Mic pages**: `src/pages/*.html` (kept as finished pages)

## Before going live
- Set your real domain in `astro.config.mjs` (`site:`). Canonical links use it.
- The Mic and Headphone pages still have `www.example.com` in their canonical and schema tags.
- `/bass-test`, `/about`, `/privacy` and `/terms` are linked but not built yet.
