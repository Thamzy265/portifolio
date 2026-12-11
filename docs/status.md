# Status log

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
