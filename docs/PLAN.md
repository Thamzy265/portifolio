# Portfolio redesign plan

## Team setup

- Plan: `docs/PLAN.md` · Status log: `docs/status.md` · Design notes: `docs/design/` · Marketing: `docs/marketing/`
- Check command: `npm run lint && npm run build && npm test` (site; `npm test` added in Phase 2) and `python3 mockups/_src/build.py` (mockups). Confirm with the PM.
- End-to-end tool: Playwright (uses the cached Chromium at `~/.cache/ms-playwright/chromium-1248`).
- Project phase: `MVP`
- Privacy regions: UK + EU
- Approved tools:
  - Impeccable (project scope, telemetry off): `DO_NOT_TRACK=1 npx impeccable install --providers=claude --scope=project`, approved 2026-12-11
  - Vitest and @playwright/test (dev dependencies): `npm i -D vitest @playwright/test` (plus `@vitejs/plugin-react`, `@testing-library/react`, `jsdom` if needed for component tests), approved 2026-12-13
  - ffmpeg (system package, to re-encode the avatar clips smaller): `sudo apt install ffmpeg`, run by the PM, approved 2026-12-21
  - next 15.1.4 → latest 15.5.x and eslint-config-next to match (D2): `npm i next@15.5.x eslint-config-next@15.5.x`, approved 2026-12-21

## Milestone: redesign (phases from the PM's brief)

- [x] Phase 0: understand the current site (reported 2026-12-11)
- [ ] Phase 1: mockups. Directions A–D and combined options built. PM chose combined **Option 2** (A hero + D sections, number-as-headline featured work) on 2026-12-13 (`mockups/e-combined/option-2.html`, commit 778f0ba). Box ticks when `redesign` merges to main.
- [ ] Phase 2: rebrand, hero scenes, `data/bio.json` + `data/projects.json`, plus the avatar clips (Phase 3 folded in by the PM on 2026-12-13). Design `docs/design/phase2-rebrand.md`, UI spec `docs/ui/phase2-home.md`. **In progress** on `feat/phase2-rebrand`.
  - Acceptance criteria:
    1. Homepage matches `mockups/e-combined/option-2.html`: A hero (5 scenes, pills, scroll, arrow keys), About, Featured (MarketSA, Akasi CRM, TMIS, 3D), Skills, More work (Perivoli, Wi De Ya, Social Cash Transfer) with a link to /projects, Contact (same Netlify form).
    2. All content comes from `data/bio.json` and `data/projects.json`; each scene and project has an `avatarLine`; `lib/site.ts` is no longer the content source.
    3. `window.showScene(id)` and `window.showProject(id)` work and are used by pills, scroll and "Ask me about it".
    4. Avatar plays sleep → wake → idle, present on scene/project change, returns to idle, sleeps after 60 s quiet; reduced motion shows the still only.
    5. /projects lists every project and contains Experience, Industries, Capabilities and Showcase; nothing deleted; old `/#section` links reach their content.
    6. No invented facts: unconfirmed facts show `[PLACEHOLDER: …]`; "8 years", "6 countries".
    7. WCAG 2.2 AA: 4.5:1 text contrast, keyboard, visible focus (including on dark buttons), no sideways scroll at 320/390/1100/1280/1440, reduced motion.
    8. Fonts self-hosted via next/font; no requests to Google from the browser.
    9. `npm run lint && npm run build && npm test` pass; static export still works; `public/__forms.html` kept.
- [ ] Phase 3: living avatar — folded into Phase 2 (PM, 2026-12-13)
- [ ] Phase 4: text chat (`/api/chat` → Ollama)
- [ ] Phase 5: voice (STT, TTS)
- [ ] Phase 6: hosting docs (Ollama, whisper, TTS, Cloudflare Tunnel)

## Tasks (dated)

- [ ] Upgrade eslint 9.17 chain to the non-breaking fix (eslint 9.39.x + typescript-eslint) — reviewer D1 (dev-only advisories: cross-spawn, brace-expansion, js-yaml, minimatch) — owner: developer — due 2026-12-21
- [ ] Upgrade next 15.1.4 to the latest 15.5.x — reviewer D2 (pre-existing advisories incl. GHSA-9qr9-h5gf-34mp; static export not affected, `next dev`/`next start` are) — owner: developer — due before the next release to main. Until then run `npm run dev` bound to 127.0.0.1 only. PM approved 2026-12-21.
- [ ] Move Netlify builds from Node 20 (end of life 2026-04-30) to a supported LTS (22 or 24) in netlify.toml, checked with a Netlify deploy preview — reviewer R5 — owner: developer — due before the next release to main. PM approved 2026-12-21 ("node upgrade"). Deploy preview needs a push: ask the PM first.
- [ ] Add app/not-found.tsx with its own title and robots noindex, so 404.html has one title and no "index, follow" — reviewer R3 (pre-existing) — owner: developer — due before the next release to main.

## Open decisions (PM)

1. ~~Which design direction~~ Decided 2026-12-13: combined Option 2.
2. ~~Featured and More~~ Decided 2026-12-13: Featured MarketSA, Akasi CRM, TMIS, 3D; More Perivoli, Wi De Ya, Social Cash Transfer; all projects stay on /projects.
3. ~~Old sections~~ Decided 2026-12-13: Industries, Capabilities, Experience and Showcase move to /projects. Nothing deleted.
4. ~~Avatar clips~~ Decided 2026-12-13: PM supplied all five clips (1280×720, 10 s); commit them to the repo.
5. Chat backend route on a static Netlify site: Netlify Function proxy (recommended) or a direct call to the tunnel.

## Later

- Upgrade next 15.5.x → 16.x and move `npm run lint` from `next lint` (removed in 16) to the ESLint CLI with flat config — npm audit's 2 remaining advisories (next's bundled postcss 8.4.31: GHSA-qx2v-qp2m-jg93, GHSA-6g55-p6wh-862q, GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849) are fixed only in next 16 and can't be reached on this static export (postcss runs only at build and dev, on app/globals.css, which has no @import or sourceMappingURL; no CSS source maps are emitted) — trigger: npm audit --omit=dev reports ≥ 1 next advisory beyond these 4, or ≥ 1 stylesheet from outside this repo enters the build, or ≥ 1 route is served by `next start` or another Next server, or Next.js publishes ≥ 1 security advisory affecting 15.x with no 15.x fix — noted 2026-12-21 by reviewer (R1)
- Avatar: replay the current state's clip when clips arm after a wake that happened before the first interaction (N4) — cosmetic, the still shows until the next scene change — trigger: one report of the avatar showing the still after interaction for more than one scene — noted 2026-12-14 by lead

- Avatar: end a wake or present step when its clip stalls after it has started playing (today only clips that never start are timed out, F2) — rare; while stuck in wake, later scene changes don't move the avatar until 60 s pass with no scene change (scenes and bubble still work), and the still or last frame stays on screen meanwhile — trigger: one report from QA, the PM or a visitor of the avatar staying in "wake" or "present" for more than 20 s — noted 2026-12-14 by developer
