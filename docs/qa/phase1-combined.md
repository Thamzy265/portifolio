# QA: Phase 1 combined mockups (A hero + D below-hero), options 1, 2, 3

Date: 2026-12-12. Environment: Linux 7.0, Chromium 1248 (playwright-core, headless), commit 0ca0b8d plus untracked `mockups/e-combined/`, served from the repo root with `python3 -m http.server 8793 --bind 127.0.0.1` (stopped after the run). Google Fonts loaded as the pages intend. Scripts: `docs/qa/phase1-combined/scripts/run.js`, `run2.js`, `run3.js`, `run4.js` (node; absolute paths to this machine). Raw results (`results.json`, `focus.json`, `r3.json`, focus and talk shots) in git-ignored `qa-artifacts/phase1-combined/`. Screenshots (7 files) in `docs/qa/phase1-combined/screens/`. Featured shots were taken with the fixed skip link, sticky header, chat dock and mockup banner hidden by injected CSS (they otherwise overlay element screenshots; QA artefact, not a page bug). Files tested: option-1/2/3.html, option-1/2/3-mobile.html, featured-compare.html.

## Acceptance criteria (copied from the brief)

1. Pages load with no console errors.
2. Each featured project reads as one unit: figure, title and description together.
3. No invented figures: every number in Featured and About exists in `mockups/_src/data.js`; "Any number" and "2 -> 1" are not headline figures.
4. Hero: scene pills, scroll, arrow keys, `showScene(id)`, `showProject(id)` work; avatar plays present.mp4 on scene change, talk.mp4 while a reply speaks, then returns to idle.
5. No horizontal scroll at 390, 1100, 1280, 1440.
6. Keyboard: visible focus ring on every interactive element below the hero.
7. Text contrast 4.5:1 or better (spot-check against the README table).
8. Reduced motion: still image only, no clip playback.
9. Nothing from the banned list.

## Results

| # | Criterion | Automated / manual | Tool and command | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Load, no console errors | automated | `node scripts/run.js` (pageerror, console error, requestfailed, HTTP >= 400, all 7 pages) | PASS (note) | 0 page errors, 0 console errors, 0 HTTP errors on all 7 pages. Only request failures: `avatar/present.mp4 net::ERR_ABORTED` on option-1/2/3 desktop (page aborts its own video preload when it swaps clips; file serves 200; same benign abort as the earlier round). Mobile frames and compare page: none. |
| 2 | Featured project is one unit | manual (judgement from screenshots) plus automated DOM text | `screens/option-N-featured-1440.png`, `-390.png` | PASS (3 Minor notes) | Opt 1: one outlined colour card; order status, title, figure/outcome, caption, description, list, tags, button; screenshot in the same card. Opt 2: title, figure sentence, description, all in one row with the colour band. Opt 3: title and summary, stat strip, then description and screenshot, all in one block. Nothing reads as detached. Notes in Findings 3 to 5. |
| 3 | No invented figures | automated text dump of `#work` and `#about` at 1440, compared by eye to data.js | `run.js` (`results.json` figures) | PASS | Numbers shown: 3-5 days to hours, ~90% ("roughly 90%"), 300+, 23,000+, 9,700+, 3,700, years 7, 10+, 6, "2024 - Jul 2026", "2023 - 2024", "Oct 2024 - present". All are in data.js (achievements, oneLiner, periods, bio.facts). Akasi and 3D headline with outcome sentences, no figure. "2 -> 1" absent from all pages. "Any number" appears only inside the data.js oneLiner ("any number of campaigns", lowercase, in the description), not as a headline figure. |
| 4 | Hero behaviour and avatar clips | automated | `run.js`: click each pill, scroll pinned track at 10/30/50/70/90%, ArrowRight/Left on pill, `showScene` x5, `showProject` x4, chip click and poll the visible video | PASS | All 3 options identical. Pills 5/5, scroll 5/5 (intro, about, projects, skills, contact), arrows move and select (intro to about to projects, Left back to about), `showScene` 5/5, `showProject` stays on Projects and sets 4 distinct bubble lines. Clips: start state sleep (sleep.mp4); pill click to About gives state `present`, visible video `present.mp4`, playing; about 9 s later state `idle`, `idle.mp4`. Chip click: state `talk`, visible `talk.mp4` for about 5.6 s while the reply types, then `idle`, `idle.mp4` (20 samples each). Only one video element shown at a time. `screens/hero-present-1440.png` (option 1). Real iPad playback: see Needs PM. |
| 5 | No horizontal scroll | automated | `run.js`: scrollWidth vs clientWidth at 390/1100/1280/1440 after scrolling the whole page, all 7 pages; also list of elements with right edge past the viewport | PASS | scrollWidth == clientWidth on every page at every width (28 checks); 0 offending elements. A's About-sticker overflow is gone. |
| 6 | Keyboard focus below hero | automated | `run2.js`: Tab from `#work`, read computed outline and `:focus-visible` at each stop; `run4.js`: Shift+Tab up from Contact at 1440 and 390 | PASS (Minor note) | Every stop in Work, More, Contact: `:focus-visible` true, solid 3px ink outline (plus 3px hard shadow on opt 1/2 buttons or a 6px paper halo on links and inputs; inputs use a 3px paper plus ink box-shadow ring). Stops: 4 Ask buttons, 3 More links, email, LinkedIn, GitHub, CV, 3 fields, Send. No stop hidden under the 72px sticky header in either direction (only the skip link and body wrapper sat above it). Screenshot of the ring on the dark Ask button over orange: `qa-artifacts/phase1-combined/focus-btn-1.png` (visible, ink ring separated by a gap). The nav (About, Work, Skills, Say hi) is in the header, not counted as below hero. Note Finding 6. |
| 7 | Text contrast >= 4.5:1 | automated | `run3.js`: computed colour vs nearest opaque background, every text node in below-hero sections, footer and header (140 to 145 nodes per option) | PASS | Lowest 6.30 (ink-soft `#3B3A36` on lilac `#C9B6FF`), 6.42 (ink on tomato Say hi), then 7.72 (ink on tang). Matches README rows (6.30, 6.42, 7.72). Text over CSS background images (placeholder stripes) is skipped by the script; README gives 9.43. Hero white on cobalt (5.41) is taken from the README, not re-measured here. |
| 8 | Reduced motion | automated | `run.js` with `reducedMotion: 'reduce'`: pill click, `showProject('tmis')`, chat chip, 3 s wait | PASS | `matchMedia` true. Both video elements have no src, not shown, opacity 0, paused, currentTime 0; `avatar.jpeg` opacity 1. Chat state still moves to `talk` (state label only) with no clip. All 3 options. |
| 9 | Banned list | automated plus visual | `run3.js` banned probe, screenshots | PASS | Light default (body `#FFFDF8`), no `prefers-color-scheme` rule, 0 backdrop-filter, 0 blurred shadows (only hard offset shadows on opt 1/2 cards and buttons, A's signature, allowed in the hero bridge), only gradients are the placeholder stripes (hard-edged), 0 emoji (only the (c) sign), 0 arrows in buttons or text, 0 uppercase, 0 mono fonts, 0 full-width 1px hairline rules. No sparkle or robot imagery seen. Brief says option 1 and A's outline are intended. |

## Findings

1. Minor (not a defect, for the lead): `present.mp4 ERR_ABORTED` request failure logged on desktop pages (criterion 1). Not counted as a failure.
2. Minor, `mockups/e-combined/option-1.html` and others: the "Mockup: chat replies are scripted" banner is fixed at bottom left and overlaps card content at 1440 while scrolling (seen over the TMIS description in option 2 and the figure in option 1 before hiding it). Mockup chrome only; expected to go in the real build.
3. Minor, option 3 at 1440 (`.b3-lower`): MarketSA, Akasi, TMIS and 3D blocks leave a large empty colour area under the tags and button, beside the taller screenshot (about 150 to 200 px). Looks unfinished but not detached.
4. Minor, option 3 at 390: titles wrap hard beside the status pill ("MarketSA / campaign / platform", "Teacher / Management / Information / System", "Akasi / CRM", "3D field- / to-insight / app") because the pill takes a column. Costs height and reads slightly cramped; the status pill could sit under the title on narrow screens.
5. Minor, option 2 at 390 (`.band`): the colour band on the left does not run the full height of the card on Akasi, TMIS and 3D (it stops where the content column ends; the screenshot below sits outside it). Slightly weakens the "one row" read. Opt 2 also gives Akasi/3D a very large serif outcome sentence as the headline (about 4 lines at 390), which is consistent with the brief but heavy.
6. Minor, option 1/2: focus ring on the dark "Ask me about it" button is ink on an ink fill, so it reads as a 3px halo around the button (gap from the paper offset). It is visible on all four card colours in the screenshot I viewed (orange); I did not view the pink, green and sky cards individually.

No Blocker or Major findings.

## Not observed
- Real iPad or iPhone Safari playback of present, talk, idle clips (autoplay, decode, muted inline policy): needs the PM's device. Headless Chromium only here.
- Live screen reader not run; names and roles not inspected in the accessibility tree this round (the brief's criteria did not list it). Focus order matched visual order in the stop list.
- 200% zoom and 320 px width not run (not in the brief's criteria).
- Focus ring on pink, green and sky cards by screenshot: measured by computed style only.
- Hero 5.41 contrast pair: README value, not re-measured.

## PM check
1. Before you start: iPad or iPhone on the same network as your laptop, about 5 minutes. On the laptop, in a terminal, run `python3 -m http.server 8000 --bind 0.0.0.0` from `~/code/portifolio`, and find the laptop's LAN IP.
```bash
cd ~/code/portifolio
python3 -m http.server 8000 --bind 0.0.0.0
```
2. On the iPad open `http://<laptop-ip>:8000/mockups/e-combined/option-1.html`. Expected: the avatar wakes and plays; tapping a scene pill plays the "present" clip once then settles to idle; asking a chat chip makes the avatar talk, then return to idle. Failed if the avatar stays a still image or a play button or black box appears.
3. Clean-up: press Ctrl+C in the terminal to stop the server.

PM check steps verified by QA: no. The server step was not run on a LAN address (needs the PM's device); the same page was exercised on 127.0.0.1.
