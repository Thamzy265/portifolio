# Redesign mockups (Phase 1)

Static design mockups. They are not part of the Next.js site, and nothing here is deployed.

| File | What it shows |
| --- | --- |
| `home-desktop.html` | The full page, every section. Scroll through the pinned hero to see the five scenes. |
| `home-mobile.html` | The same page rendered 390px wide inside a phone frame. |
| `hero-scenes.html` | The hero frozen on each of the five scenes, at desktop and phone sizes. |
| `avatar-states.html` | The avatar in each state, plus a playground for the state machine. |
| `chat.html` | The chat panel closed, open, listening and speaking, plus a live version to try. |

## Open them

The pages load the portrait and clips from `../public`, so serve the **repo root**:

```bash
cd ~/code/portifolio
python3 -m http.server 8000 --bind 0.0.0.0
```

- On this machine: <http://localhost:8000/mockups/home-desktop.html>
- On the iPad (same Wi-Fi): `http://<this machine's LAN IP>:8000/mockups/home-desktop.html`

Double-clicking a file also works, but some browsers block the video clips from `file://`.

## Edit them

The five files are generated. Edit the sources in `_src/` and rebuild:

```bash
python3 mockups/_src/build.py
```

- `_src/data.js`: all copy. This becomes `data/bio.json` and `data/projects.json` in Phase 2.
- `_src/styles.css`: the design tokens and components.
- `_src/app.js`: scene switching, colour sweep, avatar state machine and the scripted chat.
- `_src/build.py`: puts everything inline, so each output is one self-contained file.

Chat replies here are scripted from `data.js`. The live model replaces them in Phase 4.
