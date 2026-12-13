# Portfolio redesign plan

## Team setup

- Plan: `docs/PLAN.md` · Status log: `docs/status.md` · Design notes: `docs/design/` · Marketing: `docs/marketing/`
- Check command: `npm run lint && npm run build` (site) and `python3 mockups/_src/build.py` (mockups). Confirm with the PM.
- End-to-end tool: Playwright (uses the cached Chromium at `~/.cache/ms-playwright/chromium-1248`).
- Project phase: `MVP`
- Privacy regions: UK + EU
- Approved tools:
  - Impeccable (project scope, telemetry off): `DO_NOT_TRACK=1 npx impeccable install --providers=claude --scope=project`, approved 2026-12-11

## Milestone: redesign (phases from the PM's brief)

- [x] Phase 0: understand the current site (reported 2026-12-11)
- [ ] Phase 1: mockups. Directions A–D and combined options built. PM chose combined **Option 2** (A hero + D sections, number-as-headline featured work) on 2026-12-13 (`mockups/e-combined/option-2.html`, commit 778f0ba). Box ticks when `redesign` merges to main.
- [ ] Phase 2: rebrand, hero scenes, `data/bio.json` + `data/projects.json`
- [ ] Phase 3: living avatar (clips, state machine)
- [ ] Phase 4: text chat (`/api/chat` → Ollama)
- [ ] Phase 5: voice (STT, TTS)
- [ ] Phase 6: hosting docs (Ollama, whisper, TTS, Cloudflare Tunnel)

## Open decisions (PM)

1. ~~Which design direction~~ Decided 2026-12-13: combined Option 2.
2. ~~Featured and More~~ Decided 2026-12-13: Featured MarketSA, Akasi CRM, TMIS, 3D; More Perivoli, Wi De Ya, Social Cash Transfer; all projects stay on /projects.
3. ~~Old sections~~ Decided 2026-12-13: Industries, Capabilities, Experience and Showcase move to /projects. Nothing deleted.
4. ~~Avatar clips~~ Decided 2026-12-13: PM supplied all five clips (1280×720, 10 s); commit them to the repo.
5. Chat backend route on a static Netlify site: Netlify Function proxy (recommended) or a direct call to the tunnel.

## Later

(none yet)
