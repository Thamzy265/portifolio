#!/usr/bin/env python3
"""Builds the self-contained Direction B (Field notebook) mockups in mockups/b-notebook.

Run:  python3 mockups/b-notebook/_src/build.py
Each output inlines all CSS, JS and the shared copy (mockups/_src/data.js, read only,
never edited), so it opens straight from disk. Images and clips load from ../../public,
so open the files from inside the repo or serve the repo root (see README.md).
"""
import html
import json
from pathlib import Path

SRC = Path(__file__).parent
OUT = SRC.parent
CSS = (SRC / "styles.css").read_text()
APP = (SRC / "app.js").read_text()
# Shared content. Outputs live one folder deeper than the Direction A ones, so rewrite asset paths.
DATA = (SRC / "../../_src/data.js").read_text().replace("'../public/", "'../../public/")
assert "'../public/" not in DATA

FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500..700'
    '&family=Figtree:ital,wght@0,400..800;1,400..800&family=Young+Serif&display=swap">'
)


def luminance(hexc):
    h = hexc.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


# Every text/background pair used. Printed on build, and the build fails under 4.5:1.
PAIRS = [
    ("Body text", "#1E2228", "#FFFDF8"),
    ("Soft text (labels, captions)", "#474E58", "#FFFDF8"),
    ("Soft text on ruled paper lines", "#474E58", "#DCE7F3"),
    ("Soft text on desk (Skills, Contact bands)", "#474E58", "#EFE7D4"),
    ("Body text on desk", "#1E2228", "#EFE7D4"),
    ("Body text on white (cards, inputs, chat slips)", "#1E2228", "#FFFFFF"),
    ("Soft text on white", "#474E58", "#FFFFFF"),
    ("Ink on highlighter yellow (Intro tab, band)", "#1E2228", "#FFE04D"),
    ("Ink on field green (About tab, band, Voice on)", "#1E2228", "#7ED6A5"),
    ("Ink on sky (Projects tab, band)", "#1E2228", "#8EC5FF"),
    ("Ink on tape pink (Skills tab, band)", "#1E2228", "#FFB3C7"),
    ("White on stamp red (Contact tab, band, mic held)", "#FFFFFF", "#D63A2A"),
    ("Stamp red ink on paper (stamps, counts)", "#B5301F", "#FFFDF8"),
    ("Stamp red ink on white (status stamps)", "#B5301F", "#FFFFFF"),
    ("Green stamp ink on paper", "#1B6B43", "#FFFDF8"),
    ("Green stamp ink on white", "#1B6B43", "#FFFFFF"),
    ("Red ink on listening strip", "#B5301F", "#FFE9EE"),
    ("Ink on listening strip", "#1E2228", "#FFE9EE"),
    ("Ink on speaking strip", "#1E2228", "#E9F7EF"),
    ("Ink on chip hover / input focus tint", "#1E2228", "#FFF7D1"),
    ("Ink on selected project row", "#1E2228", "#E6F3FF"),
    ("Paper on ink (primary buttons, Send)", "#FFFDF8", "#1E2228"),
]
if __name__ == "__main__":
    worst = min(ratio(f, b) for _, f, b in PAIRS)
    for n, f, b in PAIRS:
        print(f"{ratio(f, b):5.2f}  {f} on {b}  {n}")
    assert worst >= 4.5, f"contrast {worst:.2f} below 4.5"


def doc(title, body, extra_css="", mock=None, desc="Portfolio redesign mockup: field notebook"):
    mock_js = f"<script>window.MOCK={json.dumps(mock or {})}</script>"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="{desc}">
<meta name="theme-color" content="#FFFDF8">
<title>{title}</title>
{FONTS}
<style>{CSS}
{extra_css}</style>
{mock_js}
<script>{DATA}</script>
<script>{APP}</script>
</head>
<body>
{body}
</body>
</html>
"""


def home(mock=None):
    return doc("William Nasoni", '<div id="app"></div><script>Mock.initPage(document.getElementById("app"))</script>', mock=mock)


def frame_src(mock):
    return html.escape(home(mock), quote=True)


PAGES = [("home-desktop.html", "Full page"), ("home-mobile.html", "Phone"), ("hero-scenes.html", "Hero scenes")]


def nav(current):
    return '<nav class="sc-nav" aria-label="Mockups">' + "".join(
        f'<a href="{f}"{" aria-current=page" if f == current else ""}>{l}</a>' for f, l in PAGES
    ) + "</nav>"


SHOWCASE_CSS = """
body { background: var(--desk); }
.sc-head { padding: 28px 0 8px; }
.sc-head h1 { font-size: clamp(38px, 6vw, 64px); line-height: 1.15; }
.sc-head p { max-width: 64ch; margin-top: 12px; font-size: 18px; color: var(--ink-soft); }
.sc-nav { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 18px; }
.sc-nav a { padding: 8px 14px; border: var(--line) solid var(--ink); border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 15px; background: var(--paper); }
.sc-nav a[aria-current='page'] { background: var(--ink); color: var(--paper); }
.sc-label { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
.sc-label h2 { font-size: 30px; }
.sc-label span { font-weight: 600; color: var(--ink-soft); font-size: 15px; }
"""

# Phone: the real page rendered at 390px inside an iframe, so media queries fire.
mobile_css = SHOWCASE_CSS + """
.phone-wrap { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 48px; align-items: start; padding: 24px 0 64px; }
.phone { width: 390px; height: 844px; border: 5px solid var(--ink); border-radius: 48px; overflow: hidden; box-shadow: var(--shadow); background: var(--paper); }
.phone iframe { width: 390px; height: 834px; border: 0; display: block; }
.tips { display: grid; gap: 14px; max-width: 46ch; }
.tips li { margin-left: 1.1em; list-style: disc; }
@media (max-width: 860px) { .phone-wrap { grid-template-columns: minmax(0, 1fr); justify-items: center; } }
@media (max-width: 440px) {
  .sc-head, .tips { display: none; }
  .phone-wrap { padding: 0; }
  .phone { width: 100vw; height: 100svh; border: 0; border-radius: 0; box-shadow: none; }
  .phone iframe { width: 100%; height: 100%; }
}
"""
(OUT / "home-mobile.html").write_text(doc(
    "William Nasoni, phone",
    f"""<div class="wrap">
  <header class="sc-head"><h1>The page on a phone</h1><p>The same page as home-desktop.html, rendered 390px wide. Scroll inside the phone.</p>{nav('home-mobile.html')}</header>
  <div class="phone-wrap">
    <div class="phone"><iframe title="Home page at 390px wide" srcdoc="{frame_src({'hideRibbon': True})}"></iframe></div>
    <ul class="tips">
      <li>The hero stays pinned while you scroll. Each screen-height of scrolling flips to the next scene.</li>
      <li>The scene tabs stack along the top of the page. Tap one to flip the page.</li>
      <li>The passport photo shrinks to the top corner, with the margin note beside it.</li>
      <li>The Questions? notepad is a bar under the hero. Tap it and it opens as a sheet from the bottom.</li>
      <li>On a real phone, open this file and the frame fills the screen.</li>
    </ul>
  </div>
</div>""",
    extra_css=mobile_css,
))

(OUT / "home-desktop.html").write_text(home())

# Hero scenes, side by side: one real hero per scene.
scenes_css = SHOWCASE_CSS + """
.strip { display: flex; gap: 28px; overflow-x: auto; padding: 18px 4px 36px; scroll-snap-type: x mandatory; }
.cell { flex: none; scroll-snap-align: start; margin: 0; }
.frame { border: 2px solid var(--ink); border-radius: 12px; overflow: hidden; box-shadow: var(--shadow); background: var(--paper); position: relative; }
.frame iframe { border: 0; transform-origin: 0 0; display: block; }
.d .frame { width: 640px; height: 400px; } .d iframe { width: 1280px; height: 800px; transform: scale(.5); }
.m .frame { width: 293px; height: 600px; } .m iframe { width: 390px; height: 800px; transform: scale(.75); }
.swatch-row { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 15px; margin-top: 10px; }
.swatch-row i { width: 22px; height: 22px; border-radius: 50%; border: var(--line) solid var(--ink); }
"""
SCENES = [("intro", "Intro", "#FFE04D", "ink on highlighter yellow", "#1E2228"), ("about", "About", "#7ED6A5", "ink on field green", "#1E2228"),
          ("projects", "Projects", "#8EC5FF", "ink on sky", "#1E2228"), ("skills", "Skills", "#FFB3C7", "ink on tape pink", "#1E2228"),
          ("contact", "Contact", "#D63A2A", "white on stamp red", "#FFFFFF")]


def strip(kind):
    cells = []
    for sid, label, colour, what, ink in SCENES:
        mock = {"heroOnly": True, "forceScene": sid, "staticAvatar": True, "hideRibbon": True, "chatState": "open" if kind == "d" else "closed"}
        cells.append(f"""<figure class="cell">
      <div class="sc-label"><h2>{label}</h2></div>
      <div class="frame"><iframe loading="lazy" title="{label} scene" srcdoc="{frame_src(mock)}"></iframe></div>
      <figcaption class="swatch-row"><i style="background:{colour}"></i>{colour}, {what} {ratio(ink, colour):.1f}:1</figcaption>
    </figure>""")
    return f'<div class="strip {kind}">' + "".join(cells) + "</div>"


(OUT / "hero-scenes.html").write_text(doc(
    "Hero scenes",
    f"""<div class="wrap">
  <header class="sc-head"><h1>Hero, all five scenes</h1>
  <p>Each frame is the real hero, frozen on one scene. The index tabs inside each frame still work, so you can click them to see the page flip. Scroll sideways for more.</p>{nav('hero-scenes.html')}</header>
  <div class="sc-label" style="margin-top:24px"><h2>Desktop</h2><span>1280 × 800, shown at half size</span></div>
  {strip('d')}
  <div class="sc-label"><h2>Phone</h2><span>390 wide, shown at three-quarter size</span></div>
  {strip('m')}
</div>""",
    extra_css=scenes_css,
))
print("Built:", ", ".join(p for p, _ in PAGES))
