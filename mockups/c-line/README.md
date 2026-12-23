# Direction C: The line

A transit-line map of William's career. The five hero scenes are stations on one bright line, and the avatar rides along it. It is a journey, not a geographic map. Spec: `docs/design/alt-directions.md`, section "C: The line".

Same content, structure, scenes and behaviour as Direction A. Content comes from `mockups/_src/data.js` (never edited). Only the look differs.

## Files

| File | What it is |
|---|---|
| `home-desktop.html` | The full page |
| `home-mobile.html` | The same page in a 390 x 844 phone frame (the line runs vertically) |
| `hero-scenes.html` | The real hero frozen on each of the 5 scenes, desktop and phone |
| `_src/` | `styles.css`, `app.js`, `build.py` |

Each output is self-contained (CSS, JS and data inlined). Fonts load from Google Fonts. Images and avatar clips load from `../../public/`, so open the files from inside the repo, or serve the repo root:

```
python3 -m http.server 8772 --bind 127.0.0.1
# then open http://127.0.0.1:8772/mockups/c-line/home-desktop.html
```

## Rebuild

```
python3 mockups/c-line/_src/build.py
```

The script reads `../../_src/data.js`, rewrites its `../public/` asset paths to `../../public/` (these files live one folder deeper), and writes the three HTML files.

## What works

- Stations (the scene switcher) are real buttons with `aria-current`; arrow keys move between them. Clicking one, scrolling, `window.showScene(id)`, project "Ask me about it" buttons, the project buttons in the Projects scene and chat replies all move the line, the avatar train, the sign and the speech panel.
- `window.showScene(id)` and `window.showProject(id)` are exposed.
- Avatar: the `makeAvatar` state machine from A (sleep, wake, idle, present, talk, 60 s quiet back to sleep). Talk and present have no clips yet, so they show the still. Reduced motion shows the still only.
- Chat ("Ask at the info desk"): scripted `reply()`, chips, typed questions, hold-to-talk mic (Space or Enter toggles for keyboard users), Voice on/off, 500-character limit, speaking and listening states. Answers that move the hero add a "Now at: Projects" note.

## Contrast (computed, WCAG relative luminance)

All text is 4.5:1 or better. The scene colour is only ever a background for ink text, except cobalt, which takes white text.

| Text | Background | Ratio | Where |
|---|---|---|---|
| Ink `#161616` | Paper `#FFFDF8` | 17.80:1 | Page body, headings, nav |
| Ink `#161616` | White `#FFFFFF` | 18.10:1 | Station sign, cards, speech panel, chat panel, form |
| Ink `#161616` | Warm grey `#F4EFE2` | 15.76:1 | Tags, bot messages, featured band |
| Ink-soft `#46443F` | Paper `#FFFDF8` | 9.57:1 | Locations and dates |
| Ink-soft `#46443F` | Warm grey `#F4EFE2` | 8.47:1 | Placeholder screenshot text |
| Ink `#161616` | Sun `#FFC21A` | 11.19:1 | Intro chat strip, fact chips, 7 badge, hover states |
| Ink `#161616` | Green `#2BB673` | 6.93:1 | About chat strip, 10+ badge |
| **White `#FFFFFF`** | **Cobalt `#2D5BFF`** | **5.18:1** | Projects chat strip (set by `--fg` on the scene) |
| Ink `#161616` | Coral `#FF5A3C` | 5.84:1 | Skills chat strip, Contact section, "Say hi" nav pill |
| Ink `#161616` | Lilac `#B79CFF` | 7.94:1 | Contact scene chat strip, 6 badge |
| White `#FFFFFF` | Ink `#161616` | 18.10:1 | Primary buttons, my chat messages, listening bar, footer, selected project button |
| Placeholder `#5D5A52` | Paper `#FFFDF8` | 6.77:1 | Input placeholders |

Non-text: station roundels and buttons have a 3px ink outline (at least 3:1 on paper). Line colours are decoration. Focus is a 3px ink outline with a paper gap.

## Deviations from the spec, and why

- **Train carries the real avatar on wide screens only.** On phones (860px and under) the 390px-wide vertical line has no room for a 70px+ avatar, so a small roundel with the avatar still rides the line and the real avatar (with its clips and states) sits in the station sign beside its speech panel. The code moves the one avatar element between the two places.
- **Mobile station names read sideways.** There is no horizontal room for them next to a vertical line, so they run vertically beside each station. The active one gets a scene-colour pill.
- **The line is a base track plus coloured segments.** Each segment takes the colour of the station it runs to (sun to green is green, and so on), and fills as you pass it. Backwards scrolling un-draws it.
- **Scene colours are applied at runtime.** `data.js` still holds A's scene colours; `app.js` overrides them with C's line colours by scene id. Data is untouched.
- **Speech panel title.** The panel says "Now at: Projects", and "Last stop: Contact" on the final scene. That wording is new copy and uses no new facts.
- **Skills order of colours.** Skills use the five line colours, plus ink for the sixth group ("Ways of working"), because the palette has five.
- **Decorative track art** (five curved stripes) sits in the station sign on desktop. Hidden on phones and very short screens.
- **Extra breakpoints for short screens** (under 820px and 680px tall) tighten the hero so its content always fits the pinned viewport.

## Known gaps

- Talk and present avatar clips do not exist yet, so those states show the still.
- Project screenshots for MarketSA, TMIS and 3D are `[PLACEHOLDER: ...]`, and Akasi's period is `[PLACEHOLDER: period]` (as in `data.js`).
- Fonts need a network connection (Google Fonts); the fallback stack is Trebuchet / system-ui.
- Chat replies are scripted, and the mic transcript is simulated.
