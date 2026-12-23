# Status log

## 2026-12-23 — Maintain — deps: Netlify deploy preview ready
- Changed: draft PR #1 (https://github.com/Thamzy265/portifolio/pull/1) opened; Netlify deploy preview built and passed (https://deploy-preview-1--benevolent-pony-01a5f7.netlify.app). Header and redirect rule checks pass. Spot check: / 200, /projects/ 301, CV PDF 200, unknown path 404.
- Gates: developer pass · tester pass · reviewer approve with notes · QA next (can use the preview) · PM merge waiting
- Open findings: N1, N2 Low. R5: the Node version used by the build is not yet read from the Netlify deploy log (needs the PM's Netlify login); R5 box stays unticked until confirmed.
- Decisions: none new
- Blockers: Lead (PM): confirm "Node 24" in the deploy log

## 2026-12-23 — Maintain — deps: PM approved a draft PR for the Netlify preview
- Changed: no Netlify build appeared for the pushed branch (branch deploys look off), so a draft PR into main opens a deploy preview. The draft PR is for the preview only; merge approval is still separate.
- Gates: developer pass · tester pass · reviewer approve with notes · QA next · PM merge waiting
- Open findings: N1, N2 Low (left as is); R5 tick waits for the preview build
- Decisions: PM (2026-12-23) said: "yes, open a draft PR for the preview"
- Blockers: none new

## 2026-12-23 — PM decisions: finish avatar fixes, push for preview
- Changed: PM approved pushing chore/deps-next-eslint to origin for a Netlify preview build (R5), and re-dispatching the developer to finish the avatar-clips fix round.
- Gates: unchanged from the entry below
- Open findings: unchanged
- Decisions: PM (2026-12-23) said: "yes, finish the avatar fixes and push for preview"
- Blockers: Lead (PM): AI disclosure (L6); CV look sign-off; iPhone check; country count wording

## 2026-12-23 — All items — PM status update
- Changed: status update sent to PM. No team work since 2026-12-21. Found on chore/avatar-clips: developer fix round committed b89ad94 (F1), e86bffc (L1, L2), d65cae0 (F2, L5), not yet logged; uncommitted edits to app/globals.css and tests/e2e/edge.spec.ts in its worktree (likely L3/B1, round not finished).
- Gates: deps — developer pass · tester pass · reviewer approve with notes · QA next · PM merge waiting. Avatar clips — developer fix round unfinished · tester pass · reviewer block (re-check after fixes) · QA · PM merge waiting. Content/countries — developer pass · tester next · reviewer · QA · PM merge waiting.
- Open findings: avatar clips F1, F2 Medium (fixes committed, not re-checked); L3 open; L6 PM question. Deps N1, N2 Low (left as is).
- Decisions: none new
- Blockers: Lead (PM): push for a Netlify deploy preview (R5); AI disclosure (L6); CV look sign-off; iPhone check; country count wording

## 2026-12-21 — Maintain — deps: reviewer re-check approve with notes
- Changed: reviewer re-checked 518d912, 633e568, 9878af2, c162a3a and the PLAN changes: R2, R4–R9 fixed; serve-out probed for traversal (none); Node 24 EOL table verified. Check command exit 0: Vitest 163, Playwright 156.
- Gates: developer pass · tester pass · reviewer approve with notes · QA next · PM merge waiting
- Open findings: N1 Low stale-build guard ignores app/components/lib changes (check command always rebuilds); N2 Low EOL test fails with no early warning (intended). Left as is by lead. R5 box not ticked until a Netlify deploy preview builds on Node 24 (needs PM push approval).
- Decisions: none new
- Blockers: Lead (PM): push for a deploy preview

## 2026-12-21 — Maintain — deps: Node 24 for Netlify (R5) developer pass
- Changed: c162a3a netlify.toml NODE_VERSION 20 → 24, .nvmrc 24, engines node >=24; tests/unit/node-version.test.ts (agreement + EOL table; failed first on 20). Node 24 chosen over 26: Netlify's docs name 24 (its default) and do not name 26. Check command exit 0: Vitest 163, Playwright 156.
- Gates: developer pass · tester pass (round 1; R5 covered by the developer's tests) · reviewer re-check next (cleanup round + R5) · QA after · PM merge waiting
- Open findings: none. Unverified: a real Netlify build on Node 24 (needs a push for a deploy preview; PM approval needed). Local checks run on Node 26.
- Decisions: none new
- Blockers: Lead (PM): push for a deploy preview (later)

## 2026-12-21 — Maintain — deps: cleanup round done; Node upgrade added
- Changed: 518d912 (R4 dev binds 127.0.0.1), 633e568 (R2 serve-out returns 404.html with 404, R7 exact-case names, R9 font filter), 9878af2 (R8 stale-build guard, R6 head snapshot rename). Failing runs shown for R4 and R2; R7 cannot fail first on Linux. Check command exit 0: Vitest 161, Playwright 156. PM approved the Node upgrade (R5), recorded in fix/content-countries' log entry "2026-12-21 — PM decisions: CV, production systems, Node upgrade, clips sign-off": PM said "… and node upgrade …". R5 is added to this branch.
- Gates: developer (R5) next · tester pass (round 1) · reviewer re-check after (cleanup + R5) · QA after · PM merge waiting
- Open findings: none open apart from R5 in progress; R1 Later line; R3 dated task
- Decisions: PM (2026-12-21) approved the Node upgrade
- Blockers: Lead (PM): a push for a Netlify deploy preview will need approval

## 2026-12-21 — Maintain — deps (D1, D2): reviewer approve with notes
- Changed: reviewer approved bb56b6c and 77fed7e; supply chain clean (all registry.npmjs.org, sha512, exact pins). Check command exit 0: Vitest 158, Playwright 152. Lead added the R1 Later line (next 16) and two dated tasks (R5 Node 20 on Netlify, R3 not-found page) to docs/PLAN.md.
- Gates: developer cleanup round next (R2, R4, R6–R9) · tester pass · reviewer approve with notes · QA after · PM merge waiting
- Open findings: R1 Low (postcss in next, not reachable; Later line). R2 serve-out plain-text 404; R4 `npm run dev` listens on all interfaces; R6–R9 test cleanup — fixing now. R3, R5 pre-existing, now dated tasks.
- Decisions: none new
- Blockers: Lead (PM): OK to move Netlify builds to Node 22/24 (R5)

## 2026-12-21 — Maintain — deps (D1, D2): tester pass
- Changed: 77fed7e adds 28 regression locks (tests/unit/build-output.test.ts, tests/e2e/upgrade.spec.ts, fixture head-tags.txt from the 15.1.4 build). Old and new builds are identical apart from hashed chunk names; the locks were shown to catch faults on a mutated out/. Check command exit 0: Vitest 158, Playwright 152.
- Gates: developer pass · tester pass · reviewer next · QA · PM merge waiting
- Open findings: none. Not testable locally: Netlify form parsing and deploy redirects.
- Decisions: none new
- Blockers: none new

## 2026-12-21 — Maintain — deps (D1, D2): developer pass
- Changed: bb56b6c next 15.1.4 → 15.5.31, eslint-config-next → 15.5.31, eslint 9.17.0 → 9.39.5, `npm audit fix` (non-breaking) for transitive packages. No code changes. Check command exit 0: Vitest 138, Playwright 144. out/ page list unchanged; __forms.html byte-identical.
- Gates: developer pass · tester next · reviewer · QA · PM merge waiting
- Open findings: npm audit 15 → 2 (0 critical). Remaining: next's bundled postcss <=8.5.22 (high) and the next advisory that points at it (moderate); npm offers a fix only via next 16 (major). Reviewer to judge reachability for a static export. `next lint` is deprecated in Next 16 (notice only).
- Decisions: none new
- Blockers: Lead (PM): whether to plan a Next 16 upgrade (after the reviewer's view)

## 2026-12-21 — Maintain — PM approvals: ffmpeg and the Next.js upgrade
- Changed: Phase 2 merged into redesign (d1f6538, local, not pushed). ffmpeg and the next upgrade recorded under Approved tools in docs/PLAN.md. D1 (eslint, due today) and D2 (next) go together on chore/deps-next-eslint, because eslint-config-next must match the next version. Clip re-encoding becomes its own item once ffmpeg is installed.
- Gates: deps item: developer next · tester · reviewer · QA · PM merge waiting
- Open findings: none new
- Decisions: PM (2026-12-21) said: "yes on the install ffmpeg, and next.js upgrade". Country count: PM did not pick an option; still open.
- Blockers: Lead (PM): run the ffmpeg install (needs sudo); country count wording; production systems count; statuses; removed content

## 2026-12-21 — Phase 2 — PM merge approval
- Changed: PM approved the merge of feat/phase2-rebrand into redesign (local `git merge --no-ff`, no push). Plan box stays unticked until redesign merges to main (per docs/PLAN.md).
- Gates: developer pass · tester pass · reviewer approve with notes · QA pass · PM merge approved
- Open findings: N1–N3 Low notes (non-blocking)
- Decisions: PM merge approval (2026-12-21). PM said: "you can go ahead and merge". Countries (2026-12-21), PM said: "I have worked on projects that have been used in Malawi, Botswana, Namibia, Zimbabwe, Ethiopia, Sierra Leona, South Africa". That is 7 countries against "6 countries" on the site; wording change waits for PM confirmation (whether the UK counts, and Zambia, which data/projects.json lists for Perivoli).
- Blockers: Lead (PM): country count wording; production systems count; statuses; removed content; ffmpeg; next upgrade (D2). D1 eslint upgrade is due today.

## 2026-12-17 — Phase 2 — CGA figures: QA pass, waiting for PM merge approval
- Changed: QA 5/5 criteria pass, all automated, on the built site (5ad2559). Evidence: docs/qa/phase2.md ("2026-12-17 CGA figures re-check"; criterion 6 rewritten), screens docs/qa/phase2/screens/cga-education-card-320.png, cga-education-card-1440.png, cga-selected-work-tmis-1440.png. Contrast 9.96:1. Build fails with a clear message on a headline "301". No video (no new user flow).
- Gates: developer pass · tester pass · reviewer approve with notes · QA pass · PM merge waiting (proposed: local `git merge --no-ff feat/phase2-rebrand` into `redesign`, no push)
- Open findings: N1–N3 Low notes (non-blocking). QA note: one muddled sentence about 200% zoom in the new QA section (wording only).
- Decisions: none new
- Blockers: Lead (PM): merge approval; iPhone/iPad check; production systems count; sixth country; statuses; removed content; ffmpeg; next upgrade

## 2026-12-17 — Phase 2 — CGA figures: reviewer re-check approve with notes
- Changed: reviewer narrow re-check of 23d68b0 and 70d6691; all prior items fixed. Check command exit 0 after the final commit: Vitest 138, Playwright 144.
- Gates: developer pass · tester pass · reviewer approve with notes · QA next · PM merge waiting
- Open findings: 3 Low notes, non-blocking, left as is by lead: N1 build check compares digits only, so "300+" vs "300" is caught by the unit and built-page tests, not by parseBio; N2 a headline with no digits skips the check (no current data affected); N3 single-digit numbers are a weak match ("3-level" is in its proof today).
- Decisions: none new
- Blockers: none new

## 2026-12-17 — Phase 2 — CGA figures: developer cleanup round
- Changed: 23d68b0 industry headline numbers must appear in their proof (build error otherwise; failing test shown first). 70d6691 fixes T1 (removed), T2 (head check only near "school"), T3 (select by #ind-education, values from bio). Check command exit 0: Vitest 138, Playwright 144.
- Gates: developer pass · tester pass · reviewer re-check next · QA after · PM merge waiting
- Open findings: none open (T1–T4 and headline check fixed)
- Decisions: none new
- Blockers: none new

## 2026-12-17 — Phase 2 — CGA figures: reviewer approve with notes
- Changed: reviewer checked 43c02e7 and 235bbd0 against the CGA quotes: all three wordings supported. Check command exit 0 (Vitest 135, Playwright 145).
- Gates: developer small cleanup round next (T1–T3 and headline check) · tester pass · reviewer approve with notes · QA after · PM merge waiting
- Open findings: 4 Low/cleanup: T1 reduced-motion test cannot fail (no animation) — T2 head test would fail on a true "300+ agents" — T3 tests depend on industry order and exact label — T4 log wording (fixed by lead). Pre-existing Low: industry headline values are not checked against their proof at build time; lead schedules the fix in the same round (data integrity is never deferred).
- Decisions: none new
- Blockers: none new

## 2026-12-17 — Phase 2 — CGA figures: tester pass
- Changed: 235bbd0 adds 15 tests (tests/unit/schools-figure.edge.test.ts, tests/e2e/schools-figure.spec.ts), the data-driven ones shown failing on the old data (the hasNumber and production-systems tests are regression locks, not red-then-green; corrected after review T4). Covers 320–1440px fit, 200% root font, reduced motion, no "300+ schools" or PLACEHOLDER in built pages and head. Check command exit 0.
- Gates: developer pass · tester pass · reviewer next · QA after · PM merge waiting
- Open findings: none. Tester note: industry headlines are not checked by hasNumber at build time (pre-existing gap); sent to the reviewer to weigh.
- Decisions: none new
- Blockers: none new

## 2026-12-17 — Phase 2 — CGA figures: developer pass
- Changed: 43c02e7 fix(content): use the CGA-sourced school and teacher figures. data/bio.json education headline "300" / "Primary schools on one attendance system", proof and TMIS detail reworded; tests updated (failing first at content.test.ts:118). Check command exit 0: Vitest 129, Playwright 136.
- Gates: developer pass · tester next · reviewer after · QA after · PM merge waiting
- Open findings: none
- Decisions: none new
- Blockers: none new

## 2026-12-17 — Phase 2 — PM decision: school figures from the CGA website
- Changed: lead checked the 8 CGA project pages linked from data/projects.json. "300 schools" belongs to Wi De Ya ("rollout of Wi De Ya to 300 primary schools in Sierra Leone"), not TMIS. TMIS figures are teachers: over 23,400 registered (CGA, as of Dec 2025). MESIP: 1,200 primary schools.
- Gates: developer next (content fix, small: one data file, no new data or integration) · tester · reviewer · QA · PM merge waiting
- Open findings: none
- Decisions: PM approved the three wording changes proposed on 2026-12-17 (Education headline "300" primary schools; Education proof line with 300 primary schools and 23,000+ teachers registered; TMIS detail with 23,000+ teachers registered). PM said: "Make those changes". Still open: "10+ production systems" (stays [PLACEHOLDER]), sixth country.
- Blockers: Lead (PM): merge approval; iPhone/iPad check; production systems count; sixth country; statuses; removed content; ffmpeg; next upgrade

## 2026-12-14 — Phase 2 — QA pass, waiting for PM merge approval
- Changed: reviewer narrow re-check approved N1–N3 and cleanup (6 commits e1b283d..dab1e7b), check command passes (Vitest 129, Playwright 136). QA: 9/9 criteria pass; evidence `docs/qa/phase2.md`, `docs/qa/phase2/screens/` (12 files), video `qa-artifacts/phase2/video/phase2-main-flow.webm` (git-ignored). LCP on throttled mobile 1.55–2.15 s.
- Gates: developer pass · tester pass · reviewer approve with notes · QA pass · PM merge waiting (proposed: local `git merge --no-ff feat/phase2-rebrand` into `redesign`)
- Open findings: none blocking. Carried: D1 eslint (due 2026-12-21), D2 next upgrade (before release to main), N4 Later line. QA info: 1.26 MB mobile load without clips; real Netlify form delivery and real iOS playback not observed.
- Decisions: none new
- Blockers: Lead (PM): merge approval; iPhone/iPad check; facts, statuses, removed content, ffmpeg, next upgrade

## 2026-12-14 — Phase 2 — reviewer re-check: approve with notes
- Changed: reviewer re-check. F1–F13 and the F14 header link fixed; regression tests confirmed failing on the old code. Check command passes (Vitest 126, Playwright 132).
- Gates: developer small round next (N1–N3) · tester pass · reviewer approve with notes · QA after · PM merge waiting
- Open findings: 4 Low new: N1 contact form fails on Safari before 16 (no AbortSignal.timeout); N2 placeholder in the SEO/social description; N3 rare pause race in the avatar; N4 avatar stays on still if it woke before the first interaction (Later line added). Cleanup: substring figure match, failure path doesn't pause, serve-out path with spaces. Dependencies: D1 eslint chain (dev only) and D2 next 15.1.4 (pre-existing) added as dated tasks in docs/PLAN.md. UI spec h1 line updated.
- Decisions: none new
- Blockers: Lead (PM): facts, statuses, removed content, ffmpeg, next upgrade approval

## 2026-12-14 — Phase 2 — developer fix round 2
- Changed: 15 commits (6cd07dd..9bf0432) fixing F1–F13 and the header Projects link (F14 partial). Check command exit 0: Vitest 126/126, Playwright 132/132. vitest 4.1.12 (tinypool gone). Later line added by developer: avatar step stuck when a clip stalls after starting (trigger: one report of >20 s in wake/present).
- Gates: developer pass · tester pass (round 1) · reviewer re-check running · QA after · PM merge waiting
- Open findings: npm audit dev-only eslint 9.17 / typescript-eslint chain (cross-spawn critical, brace-expansion and js-yaml high); prod next 15.1.4 (pre-existing). Awaiting the reviewer on how to handle them.
- Decisions: none new. The PM stopped the mockup server on port 8000.
- Blockers: Lead (PM): F5 statuses, F6 facts, F14 removed content, clip re-encoding (ffmpeg), next upgrade

## 2026-12-14 — Phase 2 — reviewer: block
- Changed: reviewer branch review. Check command passes. Verdict: block, 14 findings.
- Gates: developer fix round 2 (escalated to high effort, per the escalation rule) · tester pass · reviewer block · QA after · PM merge waiting
- Open findings: Major F1 (Ask me about it from far down the page loses the project; no scroll when already on Projects). Medium F2 (avatar stuck when play() rejects or a clip stalls: Low Power Mode iPhones), F3 (clips load on page load on phones, ~0.5–1.5 MB before any interaction), F4 (contact POST has no timeout). Content F5 (six "Shipped" statuses not in any source), F6 ("10+ production systems" and 300+ schools shipped as live wording against the 2026-12-13 entry). Low F7 (no h1 after scene change), F8 (38px buttons on short phones), F9 (vitest 3.2.7 pulls tinypool advisories, dev only), F10–F13 (duplicate ids risk, first achievement always dropped, untrimmed email posted, test server crash on bad URL), F14 (old content no longer shown: list for the PM; header Projects link missing). Pre-existing: next 15.1.4 advisories (static export, not reachable), upgrade advised.
- Decisions: none new. Lead applies the recorded 2026-12-13 rule for unanswered facts: F6 numbers become [PLACEHOLDER] and the six statuses render no sticker until the PM confirms.
- Blockers: Lead (PM): F5 statuses, F6 facts, F14 removed content, whether clips may be re-encoded smaller (needs ffmpeg install), next upgrade as a separate item

## 2026-12-14 — Phase 2 — developer fix round 1
- Changed: commits 42d67c6 (B4), 57a8d1a (B5), 4238481 (B2), 049783a (B1, B3, contact border), 4d946a9 (footer credit restored). Check command exit 0: Vitest 112/112, Playwright 109/109.
- Gates: developer pass · tester findings fixed (all repros pass) · reviewer next · QA · PM merge waiting
- Open findings: none open from the tester. Developer design call: mini-project status stickers hidden on phones ≤600px tall.
- Decisions: none new
- Blockers: Lead (PM): removed content (stat, hero drawing, intro-video setting), "Shipped" statuses, two facts, sixth country

## 2026-12-13 — Phase 2 — tester hand-off
- Changed: tester commit e2c8352: 152 new tests (78 unit, 74 e2e). Suite: Vitest 109 pass / 3 fail, Playwright 100 pass / 9 fail; all failures are intentional repros.
- Gates: developer fixing · tester findings open · reviewer next · QA · PM merge waiting
- Open findings: 3 Major: B1 sideways scroll at ≥1101px while a clip shows; B2 a failed clip leaves the avatar stuck in "wake"; B3 short phones (320×640, 320×568, 390×667) cut off scene content. 3 Minor: B4 figure validation doesn't check achievements; B5 NaN scene index when the track has no scroll span; Impeccable hook: border on rounded Contact corners. Sent back to the developer (same effort, first fix round).
- Decisions: none new
- Blockers: Tester none · Lead (PM): removed content, "Shipped" statuses, the two facts, the sixth country

## 2026-12-13 — Phase 2 — developer hand-off
- Changed: 5 commits on `feat/phase2-rebrand` (data JSON + validators, avatar state machine, hero controller, homepage + /projects rebuild, clips committed, lib/site.ts removed after move). Check command exit 0: lint clean, build OK, Vitest 34 passed, Playwright 32 passed. Tailwind, postcss, autoprefixer and lucide-react uninstalled (unused after the CSS port); vitest pinned 3.2.7.
- Gates: developer pass · tester next · reviewer · QA · PM merge waiting
- Open findings: developer-reported risks: Intro buttons cut off at 320×640; avatar shadow past content width at 1440 (no scroll).
- Decisions: none new. Lead brief conflicted with the 2026-12-13 entry on "10+ production systems" / "300+ schools": developer kept the existing live wording (lead brief); PM to confirm.
- Blockers: Lead (PM): content removed without PM approval — footer line "Designed & built by William Nasoni", the "Web + Mobile" stat (kept in JSON, not shown), the decorative hero illustration, the unused IntroVideo placeholder; 6 projects set to "Shipped" by assumption (MESIP, PROSPER, MEL, Perivoli, Wi De Ya, SCTP); 3 new avatarLines (MESIP, PROSPER, MEL); facts.

## 2026-12-13 — Phase 2 — PM approved the deck
- Changed: none (approval only). Developer briefed on `feat/phase2-rebrand` (from `redesign`), starting on opus because the work spans several modules and changes the content model.
- Gates: design approved · developer in progress · tester, reviewer, QA, PM merge to come
- Open findings: none new
- Decisions: PM said (2026-12-13): "I have permissions to use the avatar, you can proceed with the recommendation". Applied to the deck's decisions: 1 motion Option A (hooks + CSS); 2 avatar clips folded into Phase 2; 4 portrait and clip rights confirmed by PM; 5 install Vitest and @playwright/test as dev dependencies. Decision 3 (facts) not answered: sixth country, "10+ production systems" and the 300+ schools attribution ship as `[PLACEHOLDER]` until the PM confirms.
- Blockers: Lead: the three facts (PM)

## 2026-12-13 — Phase 2 — design and deck ready for the PM
- Changed: size large (many modules, all content moves to new JSON files, font change; no new data store or personal data). Design note `docs/design/phase2-rebrand.md`, UI spec `docs/ui/phase2-home.md`, deck `docs/slides/phase2-rebrand.html`.
- Gates: design waiting for PM approval · developer not briefed
- Open findings: none new
- Decisions: none new
- Blockers: Lead: PM approval of the deck plus 5 decisions (motion approach, fold in the clips, facts, portrait rights, test tool install)

## 2026-12-13 — Phase 2 — content decisions
- Changed: none (decisions only).
- Gates: n/a — decisions before the Phase 2 design
- Open findings: none new
- Decisions (PM, 2026-12-13, chosen answers word for word): projects "Mockup set + /projects (Recommended)"; old sections "Move to /projects (Recommended)"; years "8 years"; countries "Keep 6" (the sixth country is not named yet).
- Blockers: Lead: name of the sixth country, "10+ production systems" count, 300+ schools attribution (PM); Phase 2 deck approval (PM)

## 2026-12-13 — Phase 1 mockups — PM chose combined Option 2
- Changed: PM viewed the combined options on the local server.
- Gates: developer pass · tester n/a (design mockups) · reviewer n/a (design mockups) · QA pass · PM approved the design
- Open findings: 5 Minor from QA (see 2026-12-12), fix in Phase 2 for Option 2 where they apply.
- Decisions: PM said (2026-12-13): "Let's go with this design", then chose "Option 2 (Recommended)" when asked which option. PM chose "Commit them (Recommended)" for the avatar photo and five clips in `public/avatar/`.
- Blockers: Lead: Phase 2 design and deck need PM approval; open decisions 2 and 3 and the fact confirmations (PM)

## 2026-12-12 — Phase 1 mockups — combined options QA
- Changed: QA ran all 9 criteria on options 1–3: all pass. Evidence `docs/qa/phase1-combined.md`, `docs/qa/phase1-combined/screens/` (7 files).
- Gates: developer pass · tester n/a (design mockups) · reviewer n/a (design mockups) · QA pass · PM chooses an option
- Open findings: 5 Minor: option 3 empty colour under tags (1440); option 3 titles wrap beside the pill (390); option 2 colour band stops short and long serif outcome headlines (390); focus ring on the dark "Ask me about it" button reads as a halo; mockup banner overlaps cards while scrolling. Fix in Phase 2 for the chosen option.
- Decisions: none new
- Blockers: Developer none · Tester none · Reviewer none · QA none · Marketer none · Lead: PM option choice, iPad clip playback check, fact confirmations

## 2026-12-12 — Phase 1 mockups — combined options built
- Changed: `mockups/e-combined/` options 1–3 (+ mobile, featured-compare.html), link block in `mockups/index.html`. Developer: no console errors, no sideways scroll at 390/1100/1280/1440, lowest contrast 5.41:1, one contrast fix (ink-soft on tang 4.85 → ink 7.72). Avatar fixes applied at build time: talk and present clips enabled, present now returns to idle, sequence guard in play(). D's non-figures ("Any number", "2 → 1") dropped.
- Gates: developer pass · tester n/a (design mockups) · reviewer n/a (design mockups) · QA running · PM chooses an option
- Open findings: none yet. Developer notes: option 3 leaves empty colour under tags next to the screenshot; real iPad clip playback not tested.
- Decisions: none new
- Blockers: Developer none · Tester none · Reviewer none · QA running · Marketer none · Lead: fact confirmations (PM)

## 2026-12-12 — Phase 1 mockups — combined A hero + D sections started
- Changed: PM picked A's hero and D's sections, and added talk.mp4 and present.mp4 (1280×720, 10 s, same as the others). Brief: `docs/design/combined-directions.md` (3 options that make each featured project one unit). Developer building in `mockups/e-combined/`.
- Gates: developer in progress · tester n/a (design mockups) · reviewer n/a (design mockups) · QA screenshots after build · PM chooses an option
- Open findings: 1 Minor carried (A About stickers scroll sideways at 1280/1100; must be fixed in these options)
- Decisions: PM said (2026-12-12): "i like hero for A and the bottom below hero section for D ... i like the simplicity of D showing numbers only part that can seem confusing is on featured projects we have numbers and then on the other side description but they dont seem together"
- Blockers: Developer none · Tester none · Reviewer none · QA none · Marketer none · Lead: fact confirmations still open (PM)

## 2026-12-11 — Phase 1 mockups — directions B, C, D ready for the PM
- Changed: B `mockups/b-notebook/`, C `mockups/c-line/`, D `mockups/d-report/`, comparison page `mockups/index.html`. QA first run: A 7/8, B 8/8, C 7/8, D 7/8. Fixes: C art/text collision (Major), A bubble over the About heading (Major), A Contact pill cut off at 390, A ribbon over the chat panel, D comma touching the W plus 3 observations, B flip widening the page at 390. QA re-check: all pass, no regressions. Evidence: `docs/qa/phase1-directions.md`, `docs/qa/phase1-directions/screens/` (3.6 MB); the rest is in the git-ignored `qa-artifacts/`.
- Gates: developer pass · tester n/a (design mockups) · reviewer n/a (design mockups) · QA pass · PM direction choice waiting
- Open findings: 1 Minor (A, existed before the fixes): about 20px sideways scroll at 1280/1100 from the About fact stickers. Fix in Phase 2 if A is chosen.
- Decisions: none new
- Blockers: Developer none · Tester none · Reviewer none · QA none · Marketer none · Lead: PM choice of direction; PM iPad check

## 2026-12-11 — Phase 1 mockups — directions B, C, D briefed
- Changed: marketer research done (`docs/marketing/portfolio-research.md`). Design note `docs/design/alt-directions.md` (B Field notebook, C The line, D Programme report). The marketer's "Atlas" map was replaced by "The line" because of the exoticising risk the research flagged. Three developers are building in parallel in `mockups/b-notebook/`, `mockups/c-line/` and `mockups/d-report/`; C also builds `mockups/index.html`.
- Gates: developer in progress · tester n/a (design mockups) · reviewer n/a (design mockups) · QA screenshots after build · PM chooses a direction
- Open findings: none
- Decisions: none new
- Blockers: Marketer (for the PM): confirm "7 years" (2018 start ≈ 8 years), the "6 countries" list (site names 5), the "10+ production systems" count, the 300+ schools attribution, and the avatar image rights; chat privacy (visitor messages to a model) needs a notice and a retention rule before Phase 4. Lead none.

## 2026-12-11 — Phase 1 mockups — alternative directions started
- Changed: PM asked for 2–3 alternative design directions next to Direction A, researched by the marketer first. Impeccable design skills installed (project scope, telemetry off).
- Gates: mockups are design artefacts, not shipped code. Developer builds · tester n/a (no product code) · reviewer n/a (no product code) · QA screenshots for the comparison · PM picks a direction
- Open findings: none
- Decisions: PM chose "Project install, no telemetry (Recommended)" for Impeccable (2026-12-11).
- Blockers: Developer none · Tester none · Reviewer none · QA none · Marketer research running · Lead none

## 2026-12-11 — Phase 1 mockups — Direction A built
- Changed: five mockups in `mockups/` (commit 9c0c256 on branch `redesign`).
- Gates: n/a (design mockups, PM review)
- Open findings: none
- Decisions: none
- Blockers: Lead: no Gemini MCP and no ffmpeg for Phase 3 (PM)
