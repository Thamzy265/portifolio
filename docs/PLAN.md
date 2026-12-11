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
- [ ] Phase 1: mockups. Direction A built (`mockups/`, commit 9c0c256). **In progress:** 2–3 alternative directions for the PM to compare.
- [ ] Phase 2: rebrand, hero scenes, `data/bio.json` + `data/projects.json`
- [ ] Phase 3: living avatar (clips, state machine)
- [ ] Phase 4: text chat (`/api/chat` → Ollama)
- [ ] Phase 5: voice (STT, TTS)
- [ ] Phase 6: hosting docs (Ollama, whisper, TTS, Cloudflare Tunnel)

## Open decisions (PM)

1. Which design direction (A, or one of the alternatives) to take into Phase 2.
2. Featured 4 projects and the 3 for "More work".
3. What happens to Industries, Capabilities, Experience and Showcase (drop, fold in, or another page).
4. Avatar clips: regenerate all five as portrait 4–6s loops, or keep the three landscape 10s clips.
5. Chat backend route on a static Netlify site: Netlify Function proxy (recommended) or a direct call to the tunnel.

## Later

(none yet)
