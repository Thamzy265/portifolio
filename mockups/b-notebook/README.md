# Direction B: Field notebook (Phase 1 mockup)

William's work turns paper forms into live data, so the site is a well-loved field notebook and data-capture form. Static design mockup: not part of the Next.js site, nothing is deployed. Spec: `docs/design/alt-directions.md`, section "B".

| File | What it shows |
| --- | --- |
| `home-desktop.html` | The full page. Scroll the pinned hero to flip through the five scenes. |
| `home-mobile.html` | The same page at 390px inside a phone frame. |
| `hero-scenes.html` | The real hero frozen on each of the five scenes, desktop and phone sizes. |

Open them from a server at the repo root (the portrait and clips load from `../../public`):

```bash
python3 -m http.server 8000 --bind 127.0.0.1
# http://127.0.0.1:8000/mockups/b-notebook/home-desktop.html
```

## Rebuild

```bash
python3 mockups/b-notebook/_src/build.py
```

Sources: `_src/styles.css`, `_src/app.js` (avatar state machine, scripted chat and scene logic copied from `mockups/_src/app.js` and restyled), `_src/build.py`. Content is read from `mockups/_src/data.js` (never edited) and asset paths are rewritten from `../public/` to `../../public/`. Fonts come from Google Fonts only. The build prints every contrast ratio below and fails if any is under 4.5:1.

## Contrast (all text 4.5:1 or better)

| Text on background | Where | Ratio |
| --- | --- | --- |
| `#1E2228` on `#FFFDF8` | body text | 15.71 |
| `#474E58` on `#FFFDF8` | labels, captions | 8.27 |
| `#474E58` on `#DCE7F3` | soft text over ruled lines | 6.71 |
| `#474E58` on `#EFE7D4` | soft text on desk bands | 6.82 |
| `#1E2228` on `#EFE7D4` | body on desk bands | 12.97 |
| `#1E2228` on `#FFFFFF` | cards, inputs, chat slips | 15.97 |
| `#474E58` on `#FFFFFF` | soft text on cards, placeholders | 8.40 |
| `#1E2228` on highlighter `#FFE04D` | Intro tab and heading band, Say hi | 12.19 |
| `#1E2228` on field green `#7ED6A5` | About tab and band, Voice on | 9.17 |
| `#1E2228` on sky `#8EC5FF` | Projects tab and band | 8.81 |
| `#1E2228` on tape pink `#FFB3C7` | Skills tab and band | 9.53 |
| `#FFFFFF` on stamp red `#D63A2A` | Contact tab and band, mic held | 4.67 |
| `#B5301F` on `#FFFDF8` | red stamps, char count | 6.06 |
| `#B5301F` on `#FFFFFF` | status stamps | 6.16 |
| `#1B6B43` on `#FFFDF8` | green stamps | 6.39 |
| `#1B6B43` on `#FFFFFF` | status stamps | 6.50 |
| `#B5301F` on `#FFE9EE` | listening strip icon | 5.32 |
| `#1E2228` on `#FFE9EE` | listening strip text | 13.80 |
| `#1E2228` on `#E9F7EF` | speaking strip | 14.46 |
| `#1E2228` on `#FFF7D1` | chip hover, input focus | 14.82 |
| `#1E2228` on `#E6F3FF` | selected project row | 14.17 |
| `#FFFDF8` on `#1E2228` | primary buttons, Send | 15.71 |

## Deviations from the spec, and why

- **Darker stamp inks for text.** Stamp red `#D63A2A` is only 4.59:1 on paper (too marginal for small text), so stamp text and labels use a darker `#B5301F`; rings and borders keep `#D63A2A`. Green stamps use a deeper `#1B6B43` because field green `#7ED6A5` is far too light for text. Both are shades of the spec colours.
- **Contact uses stamp red as its scene colour** (five scenes, four other spec colours). White text on it is 4.67:1, so the Contact heading and tab use white, and its highlighter band covers the full line height so the white glyphs never sit on paper.
- **Extra neutrals:** desk `#EFE7D4` (behind the clipboard and on the Skills and Contact bands), kraft `#D6C49B` (clipboard board), ruled-line blue `#DCE7F3`, margin line `#F2A9A0`, soft ink `#474E58`.
- **Answers are "typed" as slips**, not a typewriter face: the spec fonts are fixed (Young Serif, Figtree, Caveat) and mono is banned, so bot answers sit on small white slips with a green edge, and your messages sit on the ruled lines in bold with a "You:" lead.
- **Photo is 3:4** (the avatar still is portrait), taped with a pink and a sky washi strip.
- Hero scale steps up on desktop screens 860px or taller so the page fills the clipboard.

## Known gaps

- Talk and present clips do not exist yet, so those states show the still image plus the pulse ring and a small lift (as in Direction A).
- On very small phones (320x568, 360x640) the hero page scrolls inside itself on Projects and Skills instead of fitting; 390x844 fits every scene.
- Screenshot placeholders for MarketSA, TMIS and 3D are `[PLACEHOLDER: ...]` from `data.js`; Akasi's period is also a placeholder.
- Page flip and tape peel were checked in code and still frames, not recorded as video.
