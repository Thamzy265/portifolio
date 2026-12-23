#!/usr/bin/env python3
"""Builds the self-contained Direction C mockups in mockups/c-line from this folder.

Run:  python3 mockups/c-line/_src/build.py
Each output inlines all CSS and JS, so it opens straight from disk. The content comes
from ../../_src/data.js (never edited); its asset paths start with ../public, so they
are rewritten to ../../public here, because these files live one folder deeper.
Images and clips load from ../../public, so open the files from inside the repo (or
serve the repo root, see README.md).
"""
import html
import json
from pathlib import Path

SRC = Path(__file__).parent
OUT = SRC.parent
CSS = (SRC / "styles.css").read_text()
DATA = (SRC.parent.parent / "_src" / "data.js").read_text().replace("'../public/", "'../../public/")
APP = (SRC / "app.js").read_text()
FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900'
    '&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400;1,700&display=swap">'
)


def doc(title, body, extra_css="", mock=None, desc="Portfolio redesign mockup, Direction C: The line"):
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


SHOWCASE_CSS = """
.sc-head { padding: 28px 0 8px; }
.sc-head h1 { font-size: clamp(40px, 6vw, 72px); }
.sc-head p { max-width: 64ch; margin-top: 12px; font-size: 19px; }
.sc-nav { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 18px; }
.sc-nav a { padding: 6px 14px; border: 3px solid var(--ink); border-radius: 999px; font-weight: 700; text-decoration: none; font-size: 15px; background: #fff; }
.sc-nav a[aria-current='page'] { background: var(--ink); color: #fff; }
.sc-label { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
.sc-label h2 { font-size: 30px; }
.sc-label span { font-weight: 700; color: var(--ink-soft); font-size: 16px; }
"""

PAGES = [("home-desktop.html", "Full page"), ("home-mobile.html", "Phone"), ("hero-scenes.html", "Hero scenes")]


def nav(current):
    return '<nav class="sc-nav" aria-label="Mockups"><a href="../index.html">All directions</a>' + "".join(
        f'<a href="{f}"{" aria-current=page" if f == current else ""}>{l}</a>' for f, l in PAGES
    ) + "</nav>"


# 1. Full page
(OUT / "home-desktop.html").write_text(home())

# 2. Phone: the real page at 390px inside an iframe, so its media queries fire.
mobile_css = SHOWCASE_CSS + """
.phone-wrap { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 48px; align-items: start; padding: 24px 0 64px; }
.phone { width: 398px; height: 852px; border: 4px solid var(--ink); border-radius: 52px; overflow: hidden; background: var(--paper); }
.phone iframe { width: 390px; height: 844px; border: 0; display: block; }
.tips { display: grid; gap: 14px; max-width: 46ch; font-size: 18px; }
.tips li { margin-left: 1.1em; list-style: disc; }
@media (max-width: 860px) { .phone-wrap { grid-template-columns: minmax(0, 1fr); justify-items: center; } }
@media (max-width: 440px) {
  .sc-head, .tips { display: none; }
  .phone-wrap { padding: 0; }
  .phone { width: 100vw; height: 100svh; border: 0; border-radius: 0; }
  .phone iframe { width: 100%; height: 100%; }
}
"""
(OUT / "home-mobile.html").write_text(doc(
    "William Nasoni, phone",
    f"""<div class="wrap">
  <header class="sc-head"><h1>The line on a phone</h1><p>The same page as home-desktop.html, rendered 390px wide. Scroll inside the phone.</p>{nav('home-mobile.html')}</header>
  <div class="phone-wrap">
    <div class="phone"><iframe title="Home page at 390px wide" srcdoc="{frame_src({})}"></iframe></div>
    <ul class="tips">
      <li>The line runs down the left edge. Tap a station, or scroll, and the avatar rides to it.</li>
      <li>The avatar sits in the station sign, with its next-stop announcement beside it.</li>
      <li>The info desk is a bar under the hero. Tap it and it opens as a sheet from the bottom.</li>
      <li>On a real phone, open this file and the frame fills the screen.</li>
    </ul>
  </div>
</div>""",
    extra_css=mobile_css,
))

# 3. Hero scenes, side by side.
scenes_css = SHOWCASE_CSS + """
.strip { display: flex; gap: 28px; overflow-x: auto; padding: 18px 4px 36px; scroll-snap-type: x mandatory; }
.cell { flex: none; scroll-snap-align: start; }
.frame { border: 3px solid var(--ink); border-radius: 18px; overflow: hidden; background: var(--paper); position: relative; }
.frame iframe { border: 0; transform-origin: 0 0; display: block; }
.d .frame { width: 640px; height: 400px; } .d iframe { width: 1280px; height: 800px; transform: scale(.5); }
.m .frame { width: 293px; height: 600px; } .m iframe { width: 390px; height: 800px; transform: scale(.75); }
.swatch-row { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 16px; margin-top: 10px; }
.swatch-row i { width: 22px; height: 22px; border-radius: 50%; border: 3px solid var(--ink); }
"""
SCENES = [("intro", "Intro", "#FFC21A", "ink on sun 11.2:1"), ("about", "About", "#2BB673", "ink on green 6.9:1"),
          ("projects", "Projects", "#2D5BFF", "white on cobalt 5.2:1"), ("skills", "Skills", "#FF5A3C", "ink on coral 5.8:1"),
          ("contact", "Contact", "#B79CFF", "ink on lilac 7.9:1")]


def strip(kind):
    cells = []
    for sid, label, colour, note in SCENES:
        mock = {"heroOnly": True, "forceScene": sid, "staticAvatar": True, "chatState": "open" if kind == "d" else "closed"}
        cells.append(f"""<figure class="cell" style="margin:0">
      <div class="sc-label"><h2>{label}</h2></div>
      <div class="frame"><iframe loading="lazy" title="{label} scene" srcdoc="{frame_src(mock)}"></iframe></div>
      <figcaption class="swatch-row"><i style="background:{colour}"></i>{colour}, {note}</figcaption>
    </figure>""")
    return f'<div class="strip {kind}">' + "".join(cells) + "</div>"


(OUT / "hero-scenes.html").write_text(doc(
    "Hero scenes, the line",
    f"""<div class="wrap">
  <header class="sc-head"><h1>Hero, all five stations</h1>
  <p>Each frame is the real hero, frozen on one scene. The stations inside each frame still work, so click them to ride the line. Scroll sideways for more.</p>{nav('hero-scenes.html')}</header>
  <div class="sc-label" style="margin-top:24px"><h2>Desktop</h2><span>1280 × 800, shown at half size</span></div>
  {strip('d')}
  <div class="sc-label"><h2>Phone</h2><span>390 wide, shown at three-quarter size</span></div>
  {strip('m')}
</div>""",
    extra_css=scenes_css,
))
print("Built:", ", ".join(p for p, _ in PAGES))
