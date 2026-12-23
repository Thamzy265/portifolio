# Direction D: Programme report

A joyful annual-report take on the portfolio: one big colour block per hero chapter, each holding one giant serif figure or line, numbered chapter tabs, a round cut-out avatar sitting on the block's edge with a serif pull-quote, and a chat called "Ask for the numbers". Spec: `docs/design/alt-directions.md` (section D). Content comes from `mockups/_src/data.js` (read at build time, never edited).

Files (each self-contained, open from inside the repo so `../../public` resolves, or serve the repo root):
- `home-desktop.html`: the full page.
- `home-mobile.html`: the same page in a 390 x 844 phone frame (iframe).
- `hero-scenes.html`: the real hero frozen on each of the 5 chapters, at desktop and phone sizes.

## Rebuild

    python3 mockups/d-report/_src/build.py

Sources: `_src/styles.css`, `_src/app.js`, `_src/build.py`. Fonts: Instrument Serif and Hanken Grotesk from Google Fonts only. Serve with `python3 -m http.server 8773 --bind 127.0.0.1` from the repo root.

## Contrast (all text pairs, WCAG ratio)

| Text | Background | Ratio |
|---|---|---|
| ink #161616 | paper #FFFDF8 | 17.8 |
| ink | paper-2 #F4EEDF (chat, work text cards, index rows) | 15.6 |
| ink | tangerine #FF8A3D (contact scene and block, Say hi, figure card, fact 1) | 7.7 |
| ink | grass #5BD68A (About scene, fact 2, Voice on) | 9.9 |
| ink | sky #7CC8FF (Projects scene, fact 3) | 10.0 |
| ink | lemon #FFE66D (Intro scene, pull-quote block, tool note) | 14.5 |
| ink | pink #FF9EC7 (Skills scene, listening bar) | 9.5 |
| ink | white #FFF (chat bot messages, tags, inputs) | 18.1 |
| ink-soft #4A453D | paper | 9.4 |
| ink-soft | paper-2 | 8.2 |
| ink-soft | white | 9.5 |
| paper | ink (bubble, launcher, chat header, footer, ink buttons) | 17.8 |
| #E5DFD0 | ink (small captions on ink) | 13.6 |
| tangerine | ink (quote marks in the bubble, decorative) | 7.7 |
| placeholder #6B665D | white / paper | 5.7 / 5.6 |

ink-soft on tangerine is 4.05 and fails, so it is never used there (hover rows switch to ink).

## Deviations and notes

- Scene colours: data.js carries direction A's colours. This direction overrides them in `app.js` with the palette from the spec (Intro lemon, About grass, Projects sky, Skills pink, Contact tangerine). All carry ink text.
- Derived figures: "2 → 1" on the 3D row is derived from "Merging separate Android and iOS codebases into one". "Any number" on Akasi is from "any number of campaigns, run from configuration". Both flagged for the PM; every other figure is verbatim from data.js. The 23,000+ is shown as "teachers registered on TMIS".
- Chat figure cards (300+ agent call centre, 23,000+ teachers on TMIS, 7 years) are added to three scripted replies. `reply()` itself is unchanged. A new question now completes the previous answer instantly (A overwrote its typing timer).
- About hero scene heading reads "7 / years building. Self-taught."; data.js's own scene title is not shown there.
- Below 1100px the chat is a bar under the hero and opens as a bottom sheet with a dim backdrop. Tabs are stacked number-over-label at phone width and do not scroll.
- Skills blocks are sized by group (Frontend/Backend wide, DevOps wide, the rest smaller). No "See every project" button (target page does not exist in the mockup; not in the spec).
- Talk and present avatar clips do not exist yet, so those states fall back to the still image (as in A). Screenshot placeholders stay marked `[PLACEHOLDER: ...]`.
- Reduced motion: no curtain, count-up, wobble or sheet animation; avatar shows the still.
