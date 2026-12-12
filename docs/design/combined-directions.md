# Combined directions: A hero + D sections (Phase 1, round 3)

Size: small (static mockups only: no data store, integration or personal data).

PM decision (2026-12-12): "i like hero for A and the bottom below hero section for D ... i like the simplicity of D showing numbers only part that can seem confusing is on featured projects we have numbers and then on the other side description but they dont seem together"

## What is fixed for every option

- **Hero:** Direction A's hero, unchanged in behaviour: sticker pill switcher, circle colour sweep, five scenes, avatar with speech bubble, chat beside it (bar plus bottom sheet below 1100px), `showScene(id)` and `showProject(id)`. Reuse `mockups/_src/app.js` and `mockups/_src/styles.css` for it.
- **All five clips now exist** in `public/avatar/` (sleep, wake, idle, talk, present). Talk plays while a reply speaks; present plays on a scene or project change. No more still-image fallback for those two (reduced motion still shows the still).
- **Below the hero:** Direction D's structure and calm: About as a two-column spread with a pull-quote, Featured work, Skills as coloured blocks sized by group, More work as an index table, Contact as a full-width block. Thick colour blocks, no hairline grid.
- **Content:** only `mockups/_src/data.js`, never edited. No invented figures. A project gets a big figure only if a real number is in its achievements. D's "Any number" (Akasi) and "2 → 1" (3D) are not real figures and must not be used as headline numbers.
- **Bridge:** the page must feel like one site. The hero's ink lines and scene colours continue below, quieter.
- **Banned:** as in `docs/design/alt-directions.md` (dark default, gradient washes, glass, glows, orbs, SaaS hero, emoji icons, robot or sparkle AI imagery, all-caps eyebrows, mono data labels, "→" on buttons, hairline broadsheet).
- **Quality:** 4.5:1 contrast for every text pair (listed in the README), visible focus, keyboard, no sideways scroll at 390, 1100 and 1280 (fixes A's known About-sticker overflow), reduced motion.

## The problem to solve

In D, each featured project is two separate panels side by side: a colour panel with the figure and a grey panel with the title and text. They read as two things. Each option must make the figure and the description one unit that you read in one go.

## Option 1: One card

- Each featured project is a single colour block (D colours) with A's 3px ink outline and a small hard shadow, so it matches the hero.
- Reading order inside the block: status pill, title, the figure (if real) with its caption directly under the title, then the description, tags and "Ask me about it". The screenshot sits inside the same block on the side (stacks under the text on mobile).
- Projects without a real figure lead with their one-line outcome instead, in the same slot and size as the caption.
- Type: A's fonts (Bricolage Grotesque headings and figures, DM Sans body) throughout.

## Option 2: The number is the headline

- Each project is a paper row with a thick colour band on the left. The headline is a sentence that contains the figure, such as "23,000+ teachers registered since January 2024", with the figure set large in Instrument Serif and the rest of the sentence in the same line or straight below. The project title sits small above it; the description follows directly under it.
- Projects without a figure use an outcome sentence from their achievements as the headline, no big number.
- Type: Bricolage Grotesque for headings, Instrument Serif only for figures, DM Sans body.

## Option 3: Case-study block with a stat strip

- Each project is one full-width colour block: title and one-line summary on top, then a strip of up to three labelled figures taken from its achievements (each figure directly above its label, inside one shared strip), then the description and the screenshot.
- Projects with no real figures skip the strip and show their achievements as a short ticked list in its place.
- Type: D's fonts below the hero (Instrument Serif headings and figures, Hanken Grotesk body), A's fonts in the hero.

## Files

- `mockups/e-combined/_src/` (own `styles.css`, `app.js`, `build.py`; may import from `mockups/_src/`).
- Outputs: `option-1.html`, `option-2.html`, `option-3.html` (desktop, full page), and `option-1-mobile.html` etc. (390 phone frame), plus `featured-compare.html`, showing only the featured section of all three options one after another.
- Add the three options to `mockups/index.html`. Update `mockups/e-combined/README.md` with how to open them and the contrast table.
