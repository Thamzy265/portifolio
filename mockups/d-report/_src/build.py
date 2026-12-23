#!/usr/bin/env python3
"""Builds Direction D (Programme report) into mockups/d-report/.

Run:  python3 mockups/d-report/_src/build.py
Each output inlines all CSS and JS, so it opens straight from disk with no build
step. Images and clips load from ../../public, so open the files from inside the
repo (or serve the repo root, see README.md). Content comes from the shared
mockups/_src/data.js, read here and never edited.
"""
import html
import json
from pathlib import Path

SRC = Path(__file__).parent
OUT = SRC.parent
CSS = (SRC / "styles.css").read_text()
# data.js paths start with ../public/; outputs live one folder deeper.
DATA = (SRC / "../../_src/data.js").resolve().read_text().replace("'../public/", "'../../public/")
APP = (SRC / "app.js").read_text()
FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700;800'
    '&family=Instrument+Serif:ital@0;1&display=swap">'
)


def doc(title, body, extra_css="", mock=None, desc="Portfolio redesign mockup, Direction D: Programme report"):
    mock_js = f"<script>window.MOCK={json.dumps(mock or {})}</script>"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="{desc}">
<meta name="theme-color" content="#FFFDF8">
<link rel="icon" href="data:,">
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
    return doc("William Nasoni",
               '<div id="app"></div><script>Mock.initPage(document.getElementById("app"))</script>', mock=mock)


def frame_src(mock):
    return html.escape(home(mock), quote=True)


SHOWCASE_CSS = """
.sc-head { padding: 32px 0 8px; }
.sc-head h1 { font: 400 clamp(48px, 7vw, 96px)/.9 var(--serif); }
.sc-head p { max-width: 64ch; margin-top: 14px; font-size: 18px; }
.sc-nav { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 20px; }
.sc-nav a { display: inline-flex; align-items: center; min-height: 44px; padding: 6px 18px; border-radius: 999px; font-weight: 700; text-decoration: none; background: var(--paper-2); }
.sc-nav a[aria-current='page'] { background: var(--ink); color: var(--paper); }
.sc-label { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.sc-label h2 { font: 400 40px/1 var(--serif); }
.sc-label span { font-weight: 600; color: var(--ink-soft); font-size: 15px; }
"""
NAV = [("home-desktop.html", "Full page"), ("home-mobile.html", "Phone"), ("hero-scenes.html", "Hero scenes")]


def nav(current):
    return '<nav class="sc-nav" aria-label="Mockups">' + "".join(
        f'<a href="{f}"{" aria-current=page" if f == current else ""}>{l}</a>' for f, l in NAV) + "</nav>"


# 1. Full page
(OUT / "home-desktop.html").write_text(home())

# 2. Phone: the real page at 390px in an iframe, so its media queries fire.
mobile_css = SHOWCASE_CSS + """
.phone-wrap { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 56px; align-items: start; padding: 24px 0 64px; }
.phone { width: 390px; height: 844px; border: 6px solid var(--ink); border-radius: 52px; overflow: hidden; background: var(--paper); }
.phone iframe { width: 378px; height: 832px; border: 0; display: block; }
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
  <header class="sc-head"><h1>The page on a phone</h1><p>The same page as home-desktop.html, rendered 390px wide. Scroll inside the phone.</p>{nav('home-mobile.html')}</header>
  <div class="phone-wrap">
    <div class="phone"><iframe title="Home page at 390px wide" srcdoc="{frame_src({'hideRibbon': True})}"></iframe></div>
    <ul class="tips">
      <li>The hero stays pinned while you scroll. Each stretch of scrolling raises the next chapter.</li>
      <li>The avatar sits on the lower edge of the colour block, with its quote beside it.</li>
      <li>The chat is a bar under the hero. Tap it and it opens as a sheet from the bottom.</li>
      <li>On a real phone, open this file and the frame fills the screen.</li>
    </ul>
  </div>
</div>""", extra_css=mobile_css))

# 3. Hero scenes, side by side: one real hero per scene.
scenes_css = SHOWCASE_CSS + """
.strip { display: flex; gap: 28px; overflow-x: auto; padding: 18px 4px 36px; scroll-snap-type: x mandatory; }
.cell { flex: none; scroll-snap-align: start; }
.frame { border-radius: 24px; overflow: hidden; background: var(--paper); position: relative; box-shadow: 0 0 0 6px var(--paper-2); }
.frame iframe { border: 0; transform-origin: 0 0; display: block; }
.d .frame { width: 640px; height: 400px; } .d iframe { width: 1280px; height: 800px; transform: scale(.5); }
.m .frame { width: 293px; height: 600px; } .m iframe { width: 390px; height: 800px; transform: scale(.75); }
.swatch-row { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 15px; margin-top: 14px; }
.swatch-row i { width: 24px; height: 24px; border-radius: 50%; }
"""
SCENES = [("intro", "Intro", "#FFE66D", "ink on lemon 14.5:1"), ("about", "About", "#5BD68A", "ink on grass 9.9:1"),
          ("projects", "Projects", "#7CC8FF", "ink on sky 10.0:1"), ("skills", "Skills", "#FF9EC7", "ink on pink 9.5:1"),
          ("contact", "Contact", "#FF8A3D", "ink on tangerine 7.7:1")]


def strip(kind):
    cells = []
    for sid, label, colour, ratio in SCENES:
        mock = {"heroOnly": True, "forceScene": sid, "staticAvatar": True, "hideRibbon": True,
                "chatState": "open" if kind == "d" else "closed"}
        cells.append(f"""<figure class="cell" style="margin:0">
      <div class="sc-label"><h2>{label}</h2></div>
      <div class="frame"><iframe loading="lazy" title="{label} scene" srcdoc="{frame_src(mock)}"></iframe></div>
      <figcaption class="swatch-row"><i style="background:{colour}"></i>{colour}, {ratio}</figcaption>
    </figure>""")
    return f'<div class="strip {kind}">' + "".join(cells) + "</div>"


(OUT / "hero-scenes.html").write_text(doc(
    "Hero scenes",
    f"""<div class="wrap">
  <header class="sc-head"><h1>Hero, all five chapters</h1>
  <p>Each frame is the real hero, frozen on one chapter. The numbered tabs inside each frame still work, so you can click them to see the curtain rise. Scroll sideways for more.</p>{nav('hero-scenes.html')}</header>
  <div class="sc-label" style="margin-top:24px"><h2>Desktop</h2><span>1280 × 800, shown at half size</span></div>
  {strip('d')}
  <div class="sc-label"><h2>Phone</h2><span>390 wide, shown at three-quarter size</span></div>
  {strip('m')}
</div>""", extra_css=scenes_css))

print("Built:", ", ".join(f for f, _ in NAV))
