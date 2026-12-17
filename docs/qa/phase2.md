# QA — Phase 2 (rebrand, hero scenes, data JSON, avatar clips, /projects)

Date: 2026-12-14 — Environment: Linux 7.0 x86_64, Node (project), Chrome for Testing 156.0.8078.4 (cached chromium-1248, headless) driven by @playwright/test 1.66.0, branch `feat/phase2-rebrand` at dab1e7b, static export from `npm run build`, served with `node scripts/serve-out.mjs 4417` (not port 8000). Real H.264 clips played (canPlayType "probably"). Not Safari, not a real phone.

Method: the tester's suite first (`npm run lint && npm run build && npm test`: lint clean, build exit 0, Vitest 129/129, Playwright 136/136), then my own drive scripts (kept in git-ignored `qa-artifacts/phase2/*.mjs`, one per check group; commands below).

## Acceptance criteria (docs/PLAN.md, Phase 2)

| # | Criterion | Automated / manual | Tool and command | Result | Evidence |
|---|---|---|---|---|---|
| 1 | Homepage matches option-2: A hero (5 scenes, pills, scroll, arrow keys), About, Featured (MarketSA, Akasi CRM, TMIS, 3D), Skills, More work (Perivoli, Wi De Ya, SCTP) with /projects link, Contact (same Netlify form) | automated for structure and behaviour; visual match to the mockup is subjective, see PM check | Playwright scripts a.mjs, d.mjs; `node qa-artifacts/phase2/a.mjs` | PASS (structure and behaviour) / visual sign-off NOT RUN — needs PM | Sections in order: top, about, work, skills, more, contact. Featured h3: MarketSA, Akasi CRM, TMIS, 3D. More rows: Perivoli, Wi De Ya, SCTP; "See all projects" href `/projects`. 5 pills Intro/About/Projects/Skills/Contact reachable by click (each shows its title and avatarLine), by ArrowRight/ArrowLeft (focus moves with it, wraps), and by scroll (track 3420px: 0.05 intro, 0.3 about, 0.5 projects, 0.7 skills, 0.95 contact). Form fields name/email/message, honeypot `bot-field`, POST body `form-name=contact&bot-field=&name=…` to `/__forms.html`, which exists in `public/` and `out/`. Screens: home-1440-hero, scene-about/projects/skills/contact-1440, featured-1440, featured-390 |
| 2 | Content from data/bio.json + data/projects.json; each scene and project has an avatarLine; lib/site.ts no longer the source | automated | grep and a content diff, l.mjs; `git show redesign:lib/site.ts` | PASS | Every scene shows its avatarLine in the bubble (a.mjs); all 4 featured projects showed theirs via showProject. Rendered numbers compared with `redesign:lib/site.ts` and `mockups/_src/data.js`: the only figures not literally in site.ts are 300 (primary schools, Wi De Ya) and 300,000+/5,000+, which are in `mockups/_src/data.js` or site.ts (23,000+, 9,700+, 300+ agents, 3–5 days, ~90%, 2024 – Jul 2026 all found in site.ts). No figure without a source |
| 3 | `window.showScene(id)` / `window.showProject(id)` work and are used by pills, scroll and "Ask me about it" | automated | a.mjs, c.mjs | PASS | showScene('about') true, ('bogus') false and no change; showProject marketsa/akasi/tmis/3d/perivoli true, scene switches to Projects and bubble shows the project's avatarLine; ('bogus') false. "Ask me about it" from scrollY 5402/6294/7222/7995 at 390×844 (touch tap): page scrolls to the hero (scrollY 1253), scene Projects, bubble shows the project line, bubble inside the viewport, avatar `present`, all four buttons. Screen: ask-me-390-after |
| 4 | Avatar plays sleep → wake → idle; present on scene/project change, returns to idle, sleeps after 60 s quiet; reduced motion shows the still only | automated | f.mjs, g.mjs (real pointer click arms clips; 25 s + 75 s waits) | PASS | No `.mp4` request after 2 s with no interaction, state `sleep`, still shown. After a click on a pill: wake.mp4 plays 0–10.3 s → idle → present.mp4 plays 10.3–20.4 s → idle (idle.mp4 loops); at 60.2 s of no interaction state `sleep` and sleep.mp4 is playing. Reduced motion: scene still changes, bubble updates, 0 mp4 requests, both video elements have empty src and opacity 0, the still image is visible. Event log in f.mjs shows `play`/`playing`/`ended` per clip |
| 5 | /projects lists every project and has Experience, Industries, Capabilities, Showcase; nothing deleted; old `/#section` links reach their content | automated | d.mjs | PASS | 10 project cards (MarketSA, Akasi, TMIS, 3D, Perivoli, Wi De Ya, SCTP, MESIP, PROSPER, MEL), h2s: Every project, Showcase, Industries, Capabilities, Experience, Selected work, Code and CV. `/#industries`, `/#capabilities`, `/#experience`, `/#showcase`, `/#selected-work` redirect to `/projects#…` and land with the section at the top (84px, below the header). Same-page anchors `/#about /#work /#skills /#more /#contact /#top` land correctly. Header nav has Projects → `/projects`. "Nothing deleted" vs `redesign` was not diffed line by line; the PM already has a list of removed items (status.md F14). Screen: projects-1440-top |
| 6 | No invented facts: unconfirmed facts show `[PLACEHOLDER: …]`; "8 years", "6 countries" | automated | curl + Playwright text check | PASS | Facts strip: 8 years, `[PLACEHOLDER: count]` production systems, 6 countries. Re-checked 2026-12-17 after the CGA decision: the Education card shows "300" / "Primary schools on one attendance system" and the proof says "300 primary schools" with no placeholder; no "[PLACEHOLDER: confirm 300+ …]" text remains anywhere (see the CGA figures re-check below). No "10+ production systems" text anywhere. Six older projects: no status sticker on /projects (only marketsa Shipped, akasi Building now, tmis Shipped, 3d Building now). SEO/og description has no placeholder. The 6 countries figure and the four statuses are PM-owned content; I can only confirm they match the rulings, not that they are true |
| 7 | WCAG 2.2 AA: 4.5:1 text, keyboard, visible focus (including dark buttons), no sideways scroll at 320/390/1100/1280/1440, reduced motion | automated | e.mjs, h.mjs, i.mjs, j.mjs | PASS | See Accessibility section below |
| 8 | Fonts self-hosted via next/font; no requests to Google from the browser | automated | request log in h.mjs, `grep` of out/ | PASS | Every request on `/` and `/projects` (document, font, image, stylesheet, script, media, other) went to `127.0.0.1:4417` only; 10 `.woff2` files in `out/_next/static/media`. The only `googleapis` string in the bundle is Next's internal font-optimisation allow-list, not a request |
| 9 | `npm run lint && npm run build && npm test` pass; static export still works; `public/__forms.html` kept | automated | the check command | PASS | lint "No ESLint warnings or errors"; build 6 static pages exported (/, /_not-found, /projects, sitemap); Vitest 8 files / 129 tests; Playwright 136 passed (2.4 min); `out/__forms.html` present |

## Other requested checks

| Check | Result | Evidence |
|---|---|---|
| Every scene reachable by pill, scroll, arrows | PASS | criterion 1 |
| Contact form validation | PASS | Empty submit: "Enter your name", "Enter an email like name@example.com", "Write a message"; focus moves to Name; each field has `aria-invalid="true"` and `aria-describedby` pointing at its error element, label text "Name/Email/Message". Fixing name, typing a bad email: email and message errors remain, focus on Email. Screen: contact-form-error |
| Contact success (mocked 200) | PASS | Request intercepted, body `form-name=contact&bot-field=&name=QA+Tester&email=qa%40example.com&message=Synthetic+QA+message` (email typed with spaces was trimmed). Status text "Thanks — I’ll get back to you soon." in a `role="status"`, fields cleared |
| Contact failure | PASS | Mocked 500 and an aborted request both show "Something went wrong sending your message. Please email me directly instead."; typed values kept. The 15 s timeout path was not run (the tester's suite covers it) |
| Avatar: no clip before first interaction | PASS | criterion 4 |
| Reduced motion, still only | PASS | criterion 4 |
| No sideways scroll | PASS | e.mjs: `scrollWidth − innerWidth` = 0 at 320, 390, 768, 1100, 1280, 1440 on `/` and `/projects`, at load, while scrolling the full page, and with each of the four scenes' clips showing; no element wider than the viewport outside the pill row |
| 200% zoom | PASS | 720×450 CSS px at DSF 2: overflow 0 |
| No third-party requests | PASS | criterion 8 |
| LCP on throttled mobile | PASS (Performance API, not Lighthouse) | CDP: 390×844 @2x, 150 ms latency, 1.6 Mbit/s down, 4× CPU slowdown, 3 runs each. `/`: LCP 1548–2096 ms (the lede paragraph), CLS 0–0.0018. `/projects`: LCP 2136–2152 ms, CLS 0. Under 2.5 s on every run. Transfer before interaction about 1.26 MB on `/`, 0 clip requests. Lighthouse itself not run (not installed, no install asked) |
| Content check for invented figures | PASS | criterion 2 and 6 |

## Accessibility

1. Keyboard: Tab through the homepage = 34 stops, order skip link, logo, 5 nav links, 5 pills, hero buttons, 4 Ask buttons, 3 More rows, See all, contact links, 3 form fields, Send, footer links. No trap (Tab ended on the footer links then left the page). Arrow keys move among pills. Every stop shows a ring: 3px ink outline (3px paper outline in the dark footer); dark buttons and the active pill use the inner paper ring plus an outer paper ring (screen: focus-ring-dark-button); inputs use a 3px paper + 3px ink box-shadow; More rows draw the ring on the row's `::after` (3px solid). No focused element was under the sticky header. PASS
2. 200% zoom and 320 px: no overflow, see above. PASS
3. Contrast (computed from rendered colours, `j.mjs`, every visible text node, 4.5:1, or 3:1 for large text): zero failures on `/`, `/projects` and each hero scene. Lowest ratios per area: scene Intro ink on yellow 12.53; About ink on mint 11.93; Projects white on blue 5.41; Skills ink on lilac 10.01; Contact ink on coral 6.42; section tang 7.72; pink 9.45; More-work body 10.6; paper body 11.2; error text 7.77 (rgb 163,18,26 on paper); textarea placeholder rgb(102,100,94) on white 5.92; placeholder screenshot blocks rgb(59,58,54) on cream, 10+. Touch targets: smallest measured 44 px high. PASS
4. Screen reader: live reader not observed. Accessibility tree: one h1 (name, role), h2 per section, h3 per project; landmarks header, nav "Main", main, footer; pills in `role="group"` named "Scenes" with `aria-current`; scene copy is `aria-live="polite"`; bubble and form status are `role="status"`; every Ask button is named "Ask me about it: <project>"; portrait alt "William Nasoni, illustrated portrait"; placeholder screenshots `alt=""` with a visible caption; `lang="en"`. PASS (tree only)

Accessibility: pass.

## Privacy

Contact form posts name, email and message to the site's own `/__forms.html` (Netlify Forms). No cookies set by the app and no third-party hosts requested (above). Cookie response headers and localStorage were not inspected separately. No consent banner needed because nothing third-party loads. n/a for tracking/consent items; no legal claims made.

## Findings

No Blocker, Major or failing item. Observations (Minor / info):

1. Info — `showScene()` / `showProject()` called before any real pointer, key, touch or wheel input run the state machine on timers only; clips load after the first real input. This is by design (docs/PLAN.md Later, N4) and matters for the Phase 4 chat: a chat-driven call before any input shows the still. Location: `components/Avatar.tsx` `arm()`.
2. Info — at 390 px the five-pill row is wider than the panel, so Contact is cut off and the row scrolls sideways inside itself (as the UI spec allows; the page does not scroll). Screen: home-390-hero.
3. Info — about 1.26 MB is downloaded on mobile page load (before any clip), mainly images and fonts; LCP still under 2.5 s throttled.
4. Info — the static test server answers a POST to `/__forms.html` with 200; real Netlify form handling and spam filtering were not observed.

## 2026-12-17 CGA figures re-check

Date: 2026-12-17 — Environment: Linux 7.0 x86_64, Chrome for Testing (cached chromium-1248, headless) via @playwright/test 1.66.0, branch `feat/phase2-rebrand` at 70d6691, `npm run build` then `node scripts/serve-out.mjs 4418` (127.0.0.1, stopped after). Drive script (git-ignored): `qa-artifacts/phase2/cga.mjs`; run `node qa-artifacts/phase2/cga.mjs`.

| # | Criterion | Automated / manual | Tool and command | Result | Evidence |
|---|---|---|---|---|---|
| C1 | /projects Education card: headline "300", label "Primary schools on one attendance system", inside its card, no sideways scroll at 320, 390, 1100, 1440 | automated | Playwright script, reads `#ind-education` card, compares child boxes with the card box and `scrollWidth` with `innerWidth` | PASS | Headline `300` (no "+") and the exact label at all four widths. No child outside the card box; page scrollWidth equals viewport width (320, 390, 1100, 1440); card scrollWidth equals clientWidth (284, 354, 520, 396). screens/cga-education-card-320.png, screens/cga-education-card-1440.png |
| C2 | Education proof reads the new sentence | automated | same script, proof text of the card | PASS | Text equals "An attendance system rolled out to 300 primary schools, a national teacher registry with over 23,000 teachers registered, a paper-to-digital data platform running in 3 countries, and systems delivered for the World Bank and international education organisations." (after the "Proof" label) at all four widths |
| C3 | Selected work first entry starts "23,000+ teachers registered; real-time dashboards, teacher licensing module, and on-demand ministry reporting." | automated | same script, first `#selected-work li` | PASS | Entry "National Teacher Management Information System", detail text exactly as written. screens/cga-selected-work-tmis-1440.png |
| C4 | No "300+ … schools" on any built page or in title/meta/OG; "300+ agents" lines remain; homepage "production systems" fact still `[PLACEHOLDER: count]` | automated | `grep -rEoi "300\+?[^<]{0,40}schools\|schools[^<]{0,30}300\+" out`; `grep -rEoh ".{30}300\+.{30}" out`; grep of title/meta/og in out/index.html and out/projects.html | PASS | Only "300 primary schools" (no "+") found, in index/projects html and txt. Every remaining "300+" is "agents" (call centre, legacy modernisation, TMIS-adjacent call-centre entries). Title/meta/OG: 0 matches for "300" in both pages. `PLACEHOLDER: count` present in out/index.html. No "PLACEHOLDER: confirm 300" anywhere |
| C5 | Build fails with a clear message when an industry headline number is not in its proof | automated | set `data/bio.json` line 148 value to "301", `npm run build`, restore from a saved copy | PASS | Exit 1: `ContentError: Invalid content: bio.industries[0].headline.value "301" (Education): 301 appears nowhere in its proof`. File restored (sha256 aac04c7a…82d8 before and after), `git status --short data/` empty; clean rebuild afterwards exit 0 |

Accessibility for the Education card (unchanged styling): the 7 files in the commit range 43c02e7~1..HEAD are data, lib/content.ts and tests only, no CSS or component change. The card has 0 focusable elements, so the keyboard path and focus rings are unchanged (focus ring check of the page's controls is the earlier `focus-ring-dark-button.png`). Contrast, computed from rendered colours: text rgb(22,22,22) on card background rgb(124,200,255) is 9.96:1 for the headline, label and body (needs 4.5:1; large text 3:1). Layout at 320 px: no overflow (C1). 200% zoom is the same as 160 px-equivalent width of a 320 CSS px viewport and was not separately run; the 320 result covers the reflow need.

Notes from the reviewer, not failures: the build check compares digits only (so "300+" vs "300" is caught by unit and built-page tests), and single-digit headlines are a weak match.

## Not observed

- Real iPad / iPhone Safari clip playback, Low Power Mode, iOS autoplay: needs a real device (PM).
- Netlify deploy preview and real form delivery: not pushed (PM/lead, later).
- Live screen reader (VoiceOver, NVDA): not available; accessibility tree checked instead.
- Lighthouse score: not installed; LCP/CLS taken from the Performance API under CDP throttling.
- Visual match to `mockups/e-combined/option-2.html` side by side and taste: subjective (PM). I looked at the screenshots; no obvious deviation.
- "Nothing deleted" line-by-line against `redesign`: not diffed; the removed-content list is with the PM (F14).
- Truth of the 6 countries, 8 years and the Shipped/Building statuses: only PM can confirm; checked only that they match the rulings.
- The 15 s form timeout, Safari < 16 `AbortSignal.timeout` fallback: unit tests only.
- Cookies/localStorage inspection: not done separately.

## PM check

Needs the PM (real device or subjective):

- **Before you start:** a real iPhone or iPad with Safari, a Low Power Mode toggle, and the site at an address the phone can reach (ask the lead for the Netlify deploy preview once pushed). About 10 minutes.

1. Open the site on the phone in Safari. Wait for the page to load, then scroll down a little with your finger.
   Expected: the portrait starts as a still picture and then moves (wakes up). If it never moves, note it.
2. Tap the "About" pill, then "Projects". 
   Expected: the headline changes and the portrait waves or presents; the speech bubble changes text each time. If the portrait freezes on one frame, note which scene.
3. Scroll to Featured work and tap "Ask me about it" under any project.
   Expected: the page jumps up to the top panel, shows that project in the hero and the bubble tells that project's line.
4. Turn on Low Power Mode (Settings, Battery) and repeat steps 2 and 3.
   Expected: scenes and bubble still change; the portrait may stay a still picture. If the page or scene change gets stuck, note it.
5. Sign-off (subjective): compare with the approved mockup (`mockups/e-combined/option-2.html` on your computer). Say whether the hero, Featured and /projects look right, and whether the [PLACEHOLDER: …] texts are acceptable until you supply the facts.
6. Clean-up: turn Low Power Mode off.

The Netlify deploy preview check (form submission arrives in the Netlify dashboard) is a later PM step once the branch is pushed.

PM check steps were not run in a clean shell because they need a phone; verified: no.

## Evidence files

- Screens (12): `docs/qa/phase2/screens/`: home-1440-hero, home-390-hero, scene-about/projects/skills/contact-1440 (Intro is the home hero), featured-1440, featured-390, ask-me-390-after, projects-1440-top, contact-form-error, focus-ring-dark-button.
- Video (git-ignored): `/home/tama/code/portifolio/qa-artifacts/phase2/video/phase2-main-flow.webm` (1280×720, about 1.5 min: scroll through the five scenes, pill and arrow keys, then Featured, "Ask me about it" on TMIS, hero jumps and shows it, More work, See all projects).
- Drive scripts (git-ignored): `qa-artifacts/phase2/{a,b,c,d,e,f,g,h,i,j,k,l,v}.mjs`.
