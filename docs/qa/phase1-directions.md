# QA: Phase 1 design directions (A, B, C, D)

Date: 2026-12-11. Environment: Linux 7.0, Chromium 1248 (playwright-core, headless), repo commit 9c0c256 plus the untracked mockup files, served from the repo root with `python3 -m http.server 8780 --bind 127.0.0.1` (stopped after the run). Google Fonts loaded from the network as the pages intend. Scripts: `docs/qa/phase1-directions/scripts/` (run with node; ports and paths are absolute to this machine). Screenshots committed in `docs/qa/phase1-directions/screens/` (21 files, 3.6 MB: top 3 per direction, after-fix shots, index). All before-fix and bulk evidence (full pages, per-scene shots, defect zooms, focus and reduced-motion shots) was moved to `qa-artifacts/phase1-directions/` (git-ignored, not committed). Evidence paths named below without a `screens/` prefix live there. The first-run screenshot names in the results tables refer to that folder.

These are static design mockups. "Mobile" means the real `home-desktop.html` page at 390x844 (the responsive layout); `home-mobile.html` was also loaded for criterion 1. Scenes were reached at pinned positions in the scroll track.

## Acceptance criteria (copied from the brief)

1. Page loads with 0 page errors and 0 failed requests other than favicon.
2. Every scene reachable by switcher click, by scrolling and by `window.showScene(id)`; `window.showProject(id)` changes the avatar's line.
3. A chat chip produces a reply plus a "Showing/Now at" note and moves the hero.
4. At 390x844: no horizontal scroll, pinned hero content not cut off in any of the 5 scenes.
5. At 1440x900: no text overlaps other text or decorations; nothing cut off.
6. Scene switcher works from the keyboard (Tab, then arrows) with a visible focus ring.
7. Text contrast spot check, computed colours vs each README table; report pairs under 4.5:1.
8. Reduced motion emulated: page works and shows the still image, not video.
9. Banned list (dark default, gradient washes, glass, neon glows, glowing orbs, emoji icons, robot/sparkle imagery, plus the shared-rules bans).

## Results

Legend: all rows automated (Playwright) unless noted. Tool: `node func.js | layout.js | contrast.js | banned.js | shots.js` from the scripts folder.

### Direction A (sticker neo-brutalism, baseline)

| Criterion | Automated/manual | Result | Evidence |
|---|---|---|---|
| 1 Load | automated (func.js) | PASS (note) | home-desktop, home-mobile, hero-scenes, avatar-states, chat all 0 page errors. Only 404 is `/favicon.ico` (server log). hero-scenes and avatar-states log `idle.mp4`/`sleep.mp4 net::ERR_ABORTED`: the page aborts its own video preload when it swaps clips; the file is served 200. Not counted as failures, lead may overrule. |
| 2 Scenes | automated | PASS | click 5/5, scroll 5/5, `showScene` 5/5; `showProject` gives 4 distinct bubble lines (marketsa, akasi, tmis, 3d) and moves to Projects. |
| 3 Chat | automated | PASS | 3 chips: Intro to About, to Projects, to Contact; notes "Showing About/Projects/Contact". `a-desktop-chat.png`, `a-desktop-chat-after.png`. |
| 4 Mobile 390 | automated + screenshot | FAIL (Minor), now PASS (re-check 2026-12-11, see Re-check) | No horizontal scroll (0 px at all 5 scenes and down the page). But the "Contact" tab is cut off at the right (x 342-429 vs 390) in all 5 scenes. `a-mobile-intro.png`. |
| 5 Desktop 1440 | automated + visual | FAIL (Major), now PASS (re-check) | About scene: the speech bubble covers the end of the heading "Self-taught," (the "t," is hidden). `a-desktop-scene-about.png`, `a-desktop-about-zoom-bubble-over-heading.png`. Also the "Mockup: chat replies are scripted" banner overlaps the bottom edge of the chat panel (Minor). |
| 6 Keyboard | automated | PASS | Switcher is the 7th Tab stop; ArrowRight/ArrowLeft move and select (about, projects, about, projects, skills, contact). Focus ring: solid 3px ink, 3px offset, `:focus-visible` true. `a-desktop-focus-switcher.png`. |
| 7 Contrast | automated (contrast.js) | PASS | 18 text pairs, lowest 5.41 (white on cobalt `#3355FF`); placeholders 5.92 and 4.61 (`#757575` on white, form message). Nothing under 4.5. |
| 8 Reduced motion | automated | PASS | `matchMedia` true; both video elements have no src and are hidden; still `avatar.jpeg` opacity 1; scene and chat work. Normal motion plays `wake.mp4`/`sleep.mp4`. `a-desktop-reduced-motion.png`. |
| 9 Banned list | automated + visual | n/a (baseline) | Not applicable, A is the reference. Light default; hard offset shadows on 42 elements (its signature). Outline star sticker in About is a plain star, not sparkle. |

### Direction B (Field notebook)

| Criterion | Automated/manual | Result | Evidence |
|---|---|---|---|
| 1 Load | automated | PASS (note) | 0 page errors and 0 failures on home-desktop and home-mobile at 1440 and 390. hero-scenes: `idle.mp4 ERR_ABORTED` (same benign abort as A). |
| 2 Scenes | automated | PASS | click 5/5, scroll 5/5, `showScene` 5/5, `showProject` 4 distinct lines. |
| 3 Chat | automated | PASS | Notes "Showing About/Projects/Contact"; hero moved each time. `b-desktop-chat.png`, `b-mobile-chat.png`. |
| 4 Mobile 390 | automated + screenshot | PASS (note; flip overflow now 0, see Re-check) | Settled state: 0 px horizontal overflow and no cut text in all 5 scenes (`b-mobile-scene-*.png`). Minor note: during the page flip the document `scrollWidth` transiently exceeds the viewport by up to 115 px (about 150 ms, `.sheet.flip-in`; body has no overflow-x clip). `scrollX` could not be moved in headless Chromium, so no real horizontal scroll was observed; a real iOS Safari check is not observed. |
| 5 Desktop 1440 | automated + visual | PASS | No text-on-text overlap, nothing cut off. The only overlap hits were line boxes inside the round stamps ("7" above "years building"), no glyph collision (`b-desktop-scene-about.png`). |
| 6 Keyboard | automated | PASS | 7th Tab stop; arrows work; focus ring 3px ink, offset 3px. `b-desktop-focus-switcher.png`. |
| 7 Contrast | automated | PASS | Lowest real pair 4.67 (white on stamp red `#D63A2A`), matches README. White-on-band headings sit on a CSS background image, so the script cannot compute them; checked visually and against the README row (4.67). Placeholders 8.27 and 8.40. |
| 8 Reduced motion | automated | PASS | Videos have no src, hidden; still shown; page and chat work. `b-desktop-reduced-motion.png`. |
| 9 Banned list | automated + visual | PASS | Light default (body `#FFFDF8`), no `prefers-color-scheme: dark`, no backdrop-filter or blur, 0 emoji (only the (c) sign), 0 uppercase, 0 mono, 0 arrows in buttons. Gradients are hard-edged ruled lines and highlighter bands, not washes. Soft paper drop shadows (18px blur, 12% ink) are not glows. No hard offset shadows on bordered elements. No sparkle or robot imagery. |

### Direction C (The line)

| Criterion | Automated/manual | Result | Evidence |
|---|---|---|---|
| 1 Load | automated | PASS (note) | 0 errors; hero-scenes `idle.mp4 ERR_ABORTED` (benign, as A). |
| 2 Scenes | automated | PASS | click 5/5, scroll 5/5, `showScene` 5/5, `showProject` 4 distinct lines (prefixed "Now at: <project>"). |
| 3 Chat | automated | PASS | Notes "Now at: About/Projects/Contact"; hero moved. `c-desktop-chat.png`, `c-mobile-chat.png`. |
| 4 Mobile 390 | automated + screenshot | PASS | 0 px overflow, 0 cut-off in all 5 scenes (vertical line layout). `c-mobile-scene-*.png`. |
| 5 Desktop 1440 | automated + visual | FAIL (Major), now PASS (re-check) | Known item confirmed. The rainbow track art in the hero panel's bottom right collides with the paragraph: Intro, the comma after "engagement," touches the yellow stripe (word box x713-832, art box x713-933, y625-885); Skills, "whatever the" runs into the stripe tops; About, "I'm" is about 10 px from the stripes. Contact and Projects are clear. `c-desktop-intro-zoom-collision.png`, `c-desktop-skills-zoom-collision.png`, `c-desktop-scene-about.png`. |
| 6 Keyboard | automated | PASS | 7th Tab stop; arrows work; focus ring 3px ink outline with 3px paper gap, clearly visible on the roundel. `c-desktop-focus-switcher.png`. |
| 7 Contrast | automated | PASS | 19 pairs, lowest 5.18 (white on cobalt), matches README. Placeholders 6.77. |
| 8 Reduced motion | automated | PASS | Videos no src, hidden; still shown; scene and chat work. `c-desktop-reduced-motion.png`. |
| 9 Banned list | automated + visual | PASS (PM taste note) | Light default, no blur, glow or glass, 0 emoji, 0 uppercase, 0 mono, 0 arrows. The line track gradient is five hard-stop colour bars. No hard offset shadows. Note for the PM: C uses 3px ink outlines on many items (chips, cards, chat), which is close to A's thick outline look, but without the hard shadows or tilt. Subjective. |

### Direction D (Programme report)

| Criterion | Automated/manual | Result | Evidence |
|---|---|---|---|
| 1 Load | automated | PASS (note) | 0 errors; hero-scenes `idle.mp4 ERR_ABORTED` (benign). |
| 2 Scenes | automated | PASS | click 5/5, scroll 5/5, `showScene` 5/5, `showProject` 4 distinct lines. |
| 3 Chat | automated | PASS | Notes "Showing About/Projects/Contact"; hero moved. `d-desktop-chat.png`, `d-mobile-chat.png`. |
| 4 Mobile 390 | automated + screenshot | PASS | 0 px overflow, 0 cut-off in all 5 scenes. Minor visual note: on mobile the closing quote mark of the pull-quote hangs below the bubble edge (`d-mobile-projects.png`). |
| 5 Desktop 1440 | automated + visual | FAIL (Minor), now PASS (re-check) | Intro: the tail of the comma in "Hi," touches the top serif of the "W" in "William." (line-height too tight): `d-desktop-intro-zoom-comma-W.png`. Projects: the comma of "23,000" ends about 3 px above "registered" (near touch, not overlap): `d-desktop-projects-zoom-comma.png`. About: the `.avatar` box extends 6 px past the 900 px viewport but the visible circle ends about 7 px inside it. The pinned hero's own scroll height exceeds its box by 34 px, with no visible clipping. |
| 6 Keyboard | automated | PASS | 7th Tab stop; arrows work; focus ring 3px ink outline plus 3px paper gap. `d-desktop-focus-switcher.png`. |
| 7 Contrast | automated | PASS | 21 pairs, lowest 7.72 (ink on tangerine). Placeholders 5.70. |
| 8 Reduced motion | automated | PASS | Videos no src, opacity 0; still shown; scene and chat work. `d-desktop-reduced-motion.png`. |
| 9 Banned list | automated + visual | PASS | Light default, no gradients at all, no blur or glow, 0 emoji, 0 uppercase, 0 mono, 0 arrows, no hard shadows. |

### mockups/index.html

Loads with 0 errors and 0 failed requests; 14 links, all returning 200 (curl). Screenshot: `index-comparison.png`.

## Defects (for the developer, via the lead)

| # | Dir | Severity | File and viewport | Steps | Observed vs expected | Screenshot |
|---|---|---|---|---|---|---|
| 1 | C | Major | `mockups/c-line/home-desktop.html`, 1440x900 | Load, scroll to Intro; click Skills and About | The rainbow track art touches the paragraph end ("engagement,"), and runs into "whatever the" on Skills; keep it clear of the text | `c-desktop-intro-zoom-collision.png`, `c-desktop-skills-zoom-collision.png` |
| 2 | A | Major | `mockups/home-desktop.html`, 1440x900 | Load, click About | Speech bubble covers the end of the heading "Self-taught," | `a-desktop-about-zoom-bubble-over-heading.png` |
| 3 | A | Minor | `mockups/home-desktop.html`, 390x844 | Load, any scene | "Contact" scene tab is cut off at the right edge | `a-mobile-intro.png` |
| 4 | D | Minor | `mockups/d-report/home-desktop.html`, 1440x900 | Load (Intro scene) | Comma of "Hi," touches the "W" of "William."; tighten line-height | `d-desktop-intro-zoom-comma-W.png` |
| 5 | B | Minor | `mockups/b-notebook/home-desktop.html`, 390x844 | Scroll slowly through the hero | Brief document width overflow (up to 115 px) during the page flip; clip the flip on the page wrapper | `b-mobile-projects.png` (settled state; overflow is transient) |
| 6 | A | Minor | `mockups/home-desktop.html`, 1440x900 | Load | "Mockup: chat replies are scripted" banner overlaps the bottom edge of the chat panel | `a-desktop-scene-about.png` |

## Top 3 screenshots for the PM, per direction

(Retaken on the fixed build, in `screens/`.)
- A: `a-desktop-intro.png`, `a-desktop-projects.png`, `a-mobile-chat.png`
- B: `b-desktop-intro.png`, `b-desktop-chat.png`, `b-mobile-projects.png`
- C: `c-desktop-projects.png`, `c-desktop-chat.png`, `c-mobile-skills.png`
- D: `d-desktop-projects.png`, `d-desktop-intro.png`, `d-mobile-chat.png`

## Re-check after fixes (2026-12-11, same server setup, port 8780 stopped afterwards)

Tools: `scripts/recheck.js` (layout and overlap at several viewports), `flip.js` (per-frame scrollWidth), `aft.js` and `top3.js` (screenshots), `func.js` (regression). Defects 1 to 6 (numbering as in the table above; the D observations are grouped with 4):

| # | Defect | Result | Evidence |
|---|---|---|---|
| 1 | C art/text collision | PASS | All 5 scenes at 1440x900, 1280x800 and 1100x700: 0 text/art overlaps, 0 text overlaps, 0 cut-off, 0 horizontal overflow. The art now sits clear of the paragraphs (e.g. at 1100x700 Skills the art starts at x925, text ends before x650). `screens/c-desktop-intro-after.png`, `screens/c-1100x700-skills-after.png`. Mobile 390 unchanged (art hidden), 0 issues. |
| 2 | A bubble over About heading | PASS | All 5 scenes at 1440x900 and 1280x800: bubble box never intersects the heading line boxes (About 1440: bubble x572-827, heading right edge 483). `screens/a-desktop-about-after.png`. |
| 3 | A Contact pill cut off at 390 | PASS | Pills' right edge 355-356 px (viewport 390), row overflow 0 in all 5 scenes. `screens/a-mobile-intro-after.png`. |
| 4 | A ribbon over chat panel at 1440 | PASS | Ribbon box x8-274, y869-897; chat panel x980-1340: no intersection in all 5 scenes (also at 1280). Visible in `screens/a-desktop-about-after.png`. |
| 5 | D comma touches "W" | PASS | Visible gap between the comma tail and the W. `screens/d-desktop-intro-after-zoom.png`. Observations: the "23,000+" comma now has a clear gap above "registered" (`screens/d-desktop-projects-after-zoom.png`); the mobile closing quote mark now sits inside the bubble (`screens/d-mobile-projects-after.png`); the About avatar box is now y706-890 inside the 900 px viewport (was 906). Hero scroll overflow is 24 px (was 34), with no visible clipping. |
| 6 | B flip widens document at 390 | PASS | Sampled `scrollWidth - innerWidth` on every animation frame (678 frames) across 10 `showScene` flips plus a slow scroll through the whole hero: max 0 px (before: up to 115 px). Same check for A, C, D: 0. |
| 7 | Regression | PASS | `func.js` rerun on all four: 0 page errors (only `/favicon.ico` 404, and the benign `idle.mp4 ERR_ABORTED` on hero-scenes.html), click, scroll and `showScene` 5/5 each, `showProject` 4 distinct lines, chips move the hero and show "Showing X" (A, B, D) or "Now at: X" (C), keyboard arrows work with a visible ring, reduced motion shows the still. Mobile 390 (all 5 scenes, all four): 0 overflow, 0 cut-off. |

New finding from the re-check (outside the brief's sizes, pre-existing, not a regression):

| # | Dir | Severity | File and viewport | Observed | Evidence |
|---|---|---|---|---|---|
| 8 | A | Minor | `mockups/home-desktop.html`, 1280x800 and 1100x700 | Page scrolls sideways by 20 px (1280) and 24 px (1100): the `.fact` stickers (tilted) in the About section run past the right edge. `scrollX` is reachable. The unfixed HEAD version has the same 20 px at 1280, and 0 at 1440. B, C and D have 0 at both sizes. | `scripts/a1280.js` output (not saved as a screenshot) |

## Not observed

- A real iPad or phone (touch scrolling, iOS Safari address-bar behaviour, the flip overflow in defect 5): needs the PM's device.
- A live screen reader: not run; names and roles were not exhaustively read from the accessibility tree in this pass, only keyboard operation and focus.
- Hover and focus-state colour contrast, and non-text 3:1 contrast: not computed.
- Talk and present avatar states: no clips exist (known gap in every README).
- 320 px and 200% zoom: outside this brief.
- Pixel-sampled contrast over background images (B white-on-band headings): checked against the README and visually.

## PM check

Only the iPad check and subjective taste need the PM:

1. Open each direction's `home-desktop.html` on the iPad (from a server on the same network) and scroll the hero through the five scenes. Expected: the scenes change, nothing sideways-scrolls, the chat bar opens as a sheet. Report anything that looks wrong.
2. Pick a direction by taste, using the top-3 screenshots above.
