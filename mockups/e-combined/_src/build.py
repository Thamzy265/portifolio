#!/usr/bin/env python3
"""Builds the three combined options (A hero + D below-hero) into mockups/e-combined/.

Run:  python3 mockups/e-combined/_src/build.py
Outputs inline all CSS and JS. Images and clips load from ../../public, so serve the
repo root (see README.md). The hero is Direction A's own app.js and styles.css, read
here and never edited: build.py patches the text in memory (see PATCHES) to
  1. point clips and images at ../../public,
  2. use the talk and present clips (A assumed they were missing),
  3. ignore stale clip loads so quick state changes cannot leave both videos hidden,
  4. wait for the present clip to load before waiting for it to end (A listened on the wrong video),
  5. swap A's below-hero sections for Below.sections() from below.js.
"""
import html
import json
from pathlib import Path

SRC = Path(__file__).parent
OUT = SRC.parent
A = SRC.parent.parent / "_src"
A_CSS = (A / "styles.css").read_text()
CSS = (SRC / "styles.css").read_text()
DATA = (A / "data.js").read_text().replace("'../public/", "'../../public/")
BELOW = (SRC / "below.js").read_text()
APP = (A / "app.js").read_text()

PATCHES = [
    ("const CLIPS = { sleep: 'sleep', wake: 'wake', idle: 'idle', talk: null, present: null }; // talk/present not generated yet",
     "const CLIPS = { sleep: 'sleep', wake: 'wake', idle: 'idle', talk: 'talk', present: 'present' };"),
    ("`../public/avatar/${name}.mp4`", "`../../public/avatar/${name}.mp4`"),
    ("    let pulseRaf;\n", "    let pulseRaf;\n    let seq = 0; // newest play() wins: stale clips must not flip the videos\n"),
    ("      const back = vids[1 - front];\n      return new Promise((resolve) => {", "      const back = vids[1 - front];\n      const mine = ++seq;\n      return new Promise((resolve) => {"),
    ("        const go = () => {\n          back.play()", "        const go = () => {\n          if (mine !== seq) return resolve();\n          back.play()"),
    ("        play('present', false);\n        onEnded(() => { if (state === 'present') { set('idle'); play('idle', true); } });",
     "        play('present', false).then(() => onEnded(() => { if (state === 'present') { set('idle'); play('idle', true); } }));"),
]
for old, new in PATCHES:
    assert old in APP, old[:60]
    APP = APP.replace(old, new)
start = APP.index('      <section class="section" id="about"')
end = APP.index("    </main>")
APP = APP[:start] + "      ${Below.sections(window.OPTION)}\n" + APP[end:]
# after the page is built, start the count-ups
tail_old = "    const chat = wireChat($('.chat-dock'), { avatar, showScene, showProject });"
assert tail_old in APP
APP = APP.replace(tail_old, tail_old + "\n    Below.countUps();")

FONTS = {
    1: "family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700",
    2: "family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Instrument+Serif:ital@0;1",
    3: "family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Instrument+Serif:ital@0;1&family=Hanken+Grotesk:wght@400;500;600;700;800",
}


def fonts(n):
    return ('<link rel="preconnect" href="https://fonts.googleapis.com">'
            '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
            f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{FONTS[n]}&display=swap">')


def doc(title, body, n, extra_css="", mock=None, with_app=True, body_class=""):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="Portfolio redesign mockup: Direction A hero with Direction D sections, option {n}">
<meta name="theme-color" content="#FFFDF8">
<link rel="icon" href="data:,">
<title>{title}</title>
{fonts(n)}
<style>{A_CSS}
{CSS}
{extra_css}</style>
<script>window.MOCK={json.dumps(mock or {})};window.OPTION={n}</script>
<script>{DATA}</script>
<script>{APP}</script>
<script>{BELOW}</script>
</head>
<body class="{body_class}">
{body}
</body>
</html>
"""


def home(n, mock=None):
    # APP defines Mock; BELOW must load before initPage runs, so initPage runs in the body.
    return doc("William Nasoni", '<div id="app"></div><script>Mock.initPage(document.getElementById("app"))</script>',
               n, mock=mock, body_class=f"o{n}")


SHOW = """
.sc-head { padding: 28px 0 8px; }
.sc-head h1 { font-size: clamp(36px, 6vw, 68px); }
.sc-head p { max-width: 64ch; margin-top: 12px; font-size: 18px; }
.sc-nav { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 18px; }
.sc-nav a { display: inline-flex; align-items: center; min-height: 44px; padding: 6px 16px; border: 2px solid var(--ink); border-radius: 999px; font-weight: 700; text-decoration: none; font-size: 15px; background: var(--paper); }
.sc-nav a[aria-current='page'] { background: var(--ink); color: var(--paper); }
"""
NAV = [("option-1-mobile.html", "Option 1"), ("option-2-mobile.html", "Option 2"), ("option-3-mobile.html", "Option 3")]


def nav(cur):
    return '<nav class="sc-nav" aria-label="Phone views">' + "".join(
        f'<a href="{f}"{" aria-current=page" if f == cur else ""}>{l}</a>' for f, l in NAV) + "</nav>"


PHONE = SHOW + """
.phone-wrap { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 48px; align-items: start; padding: 24px 0 64px; }
.phone { width: 390px; height: 844px; border: 4px solid var(--ink); border-radius: 48px; overflow: hidden; box-shadow: var(--shadow-lg); background: var(--paper); }
.phone iframe { width: 382px; height: 836px; border: 0; display: block; }
.tips { display: grid; gap: 14px; max-width: 46ch; list-style: disc; }
.tips li { margin-left: 1.1em; }
@media (max-width: 860px) { .phone-wrap { grid-template-columns: minmax(0, 1fr); justify-items: center; } }
@media (max-width: 440px) {
  .sc-head, .tips { display: none; }
  .phone-wrap { padding: 0; }
  .phone { width: 100vw; height: 100svh; border: 0; border-radius: 0; box-shadow: none; }
  .phone iframe { width: 100%; height: 100%; }
}
"""
TIPS = {
    1: "Each project is one coloured card: title, then the figure and its caption, then the description, with the screenshot under the text.",
    2: "Each project is a paper row with a colour band. The figure sits in the sentence that is the headline, and the description follows it.",
    3: "Each project is one full-width colour block with a strip of figures under the title. Projects without a real figure show a ticked list instead.",
}
for n in (1, 2, 3):
    (OUT / f"option-{n}.html").write_text(home(n))
    src = html.escape(home(n, {"hideRibbon": True}), quote=True)
    (OUT / f"option-{n}-mobile.html").write_text(doc(
        f"Option {n}, phone",
        f"""<div class="wrap">
  <header class="sc-head"><h1>Option {n} on a phone</h1><p>The real page rendered 390px wide. Scroll inside the phone.</p>{nav(f'option-{n}-mobile.html')}</header>
  <div class="phone-wrap">
    <div class="phone"><iframe title="Option {n} at 390px wide" srcdoc="{src}"></iframe></div>
    <ul class="tips"><li>{TIPS[n]}</li>
      <li>The hero is Direction A's: pinned, five scenes, avatar and chat bar.</li>
      <li>On a real phone, open this file and the frame fills the screen.</li></ul>
  </div>
</div>""", n, extra_css=PHONE))

# Featured-compare: only the featured section of each option, one after another.
cmp_css = SHOW + """
.cmp-label { padding: 56px 0 0; }
.cmp-label h2 { font-size: clamp(30px, 4vw, 44px); }
.cmp-label p { margin-top: 6px; max-width: 70ch; color: var(--ink-soft); }
.cmp-label + .bx { padding-top: 28px; }
.bx-head { display: none; }
.featured { border-bottom: 3px solid var(--ink); }
"""
labels = {
    1: ("Option 1: One card", "One colour block with an ink outline. Status, title, figure and caption, description, tags, button. The screenshot sits inside."),
    2: ("Option 2: The number is the headline", "A paper row with a colour band. The figure is part of the headline sentence; the description follows directly under it."),
    3: ("Option 3: Case-study block with a stat strip", "One full-width colour block. Title and summary, then a strip of figures (or a ticked list when there are none), then the description and screenshot."),
}
parts = ""
for n in (1, 2, 3):
    parts += f'<div class="wrap cmp-label"><h2>{labels[n][0]}</h2><p>{labels[n][1]}</p></div><div id="cmp{n}"></div>'
(OUT / "featured-compare.html").write_text(doc(
    "Featured work, three options",
    f"""<div class="wrap"><header class="sc-head"><h1>Featured work, three ways</h1>
<p>Only the Featured section of each option. Each one makes the figure, title and description a single unit. Content and figures come from the same data in all three.</p></header></div>
{parts}
<script>
[1, 2, 3].forEach(n => {{ document.getElementById('cmp' + n).innerHTML = Below.featured(n).replace('id="work"', 'id="work-' + n + '"').replace('id="work-h"', 'id="work-h-' + n + '"').replace('aria-labelledby="work-h"', 'aria-labelledby="work-h-' + n + '"'); }});
Below.countUps();
</script>""", 3, extra_css=cmp_css))
print("Built option-1..3, option-1..3-mobile, featured-compare")
