# Combined options: A hero + D sections

Direction A's hero (sticker pills, colour sweep, avatar, chat) with Direction D's below-hero sections. Three ways of showing each featured project, so the figure, title and description read as one unit. Brief: `docs/design/combined-directions.md`.

| File | What it shows |
| --- | --- |
| `option-1.html` | Option 1, One card. Full page. |
| `option-2.html` | Option 2, The number is the headline. Full page. |
| `option-3.html` | Option 3, Case-study block with a stat strip. Full page. |
| `option-N-mobile.html` | The same option rendered 390px wide in a phone frame (fills the screen on a real phone). |
| `featured-compare.html` | Only the Featured section of all three, one after another. |

## Open them

Serve the repo root so the portrait and avatar clips load:

```bash
cd ~/code/portifolio
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://localhost:8000/mockups/e-combined/featured-compare.html> (start here) or `option-1.html`.

## How each option solves the featured problem

1. **One card.** One colour block with A's 3px ink outline and hard shadow. Order: status, title, figure with caption, description, tags, button. The screenshot sits inside the same block.
2. **The number is the headline.** A paper row with a thick colour band. The figure is set large in Instrument Serif and its sentence sits straight under it ("23,000+ teachers registered since January 2024"). Title is small above, description directly below.
3. **Case-study block.** One full-width colour block: title and summary, then one shared strip of up to three figures (each above its label), then description and screenshot. Projects without real figures (Akasi, 3D) show a ticked list in the strip's place.

## Figures (all from `mockups/_src/data.js`)

MarketSA: "3–5 days to hours" (launch time), "~90%" (roughly 90% less developer involvement), "300+" agents. TMIS: 23,000+, 9,700+, 3,700. Akasi and 3D have no number in their achievements, so they lead with an outcome sentence. D's "Any number" and "2 → 1" are not used.

## Fixes to A

- Talk and present clips now play (A's `CLIPS` listed them as missing).
- Present clip returns to idle (A waited for the end of the previous clip's video, which never ends), and a quick second state change can no longer leave both videos hidden.
- A's About fact stickers (the ~20px sideways scroll at 1280 and 1100) are replaced by D's About spread, which has nothing hanging off the edge.

All three patches are applied to A's `app.js` text at build time. A's source files are not edited.

## Edit them

```bash
python3 mockups/e-combined/_src/build.py
```

`_src/below.js` (below-hero markup and figures), `_src/styles.css`, `_src/build.py`. The hero comes from `mockups/_src/`.

## Contrast (WCAG AA, 4.5:1 for text)

Measured from rendered pages (every text node, computed colour on its real background) plus the pairs not visible in the static state. Lowest: **5.41:1**.

| Text on background | Ratio | Where |
| --- | --- | --- |
| White on cobalt #3355FF | 5.41 | Hero Projects scene |
| Ink #161616 on tomato #FF6B4A | 6.42 | Say hi button, Contact scene |
| Ink-soft on lilac #C9B6FF | 6.30 | Skills section intro |
| Input placeholder #66645E on white | 5.92 | Chat input |
| Char count #5E5D59 on paper | 6.48 | Chat input |
| Ink on tang #FF8A3D | 7.72 | About stat, Skills, Contact, Option 1 card 1 |
| Ink on pink #FF9EC7 | 9.45 | Cards, skills |
| Ink on grass #5BD68A | 9.85 | Cards, stat |
| Ink on sky #7CC8FF | 9.96 | Cards, stat |
| Ink on lilac #C9B6FF | 10.01 | Skills, hero Skills scene |
| Ink-soft on paper-2 #FFF6E4 | 10.60 | Chat header, rows |
| Ink-soft on paper #FFFDF8 | 11.20 | Notes, section intros |
| Ink on mint #8BE3C0 | 11.93 | Hero About scene, Voice pill |
| Ink on sun #FFD23F | 12.53 | Hero Intro scene |
| Ink on lemon #FFE66D | 14.47 | Pull-quote |
| Ink-soft on placeholder stripes | 9.43 | Screenshot placeholders |
| Paper on ink | 17.80 | Footer, pills, buttons |
| Ink on white | 18.10 | Tags, inputs |

Focus: A's 3px ink outline with a paper halo, visible on every colour used. Reduced motion: A's rule removes animation and shows the still avatar; the count-up skips.
