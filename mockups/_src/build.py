#!/usr/bin/env python3
"""Builds the self-contained mockups in /mockups from the shared sources in _src.

Run:  python3 mockups/_src/build.py
Each output inlines all CSS and JS, so it opens straight from disk with no build
step. Images and clips are loaded from ../public, so open the files from inside
the repo (or serve the repo root, see mockups/README.md).
"""
import html
import json
from pathlib import Path

SRC = Path(__file__).parent
OUT = SRC.parent
CSS = (SRC / "styles.css").read_text()
DATA = (SRC / "data.js").read_text()
APP = (SRC / "app.js").read_text()
FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800'
    '&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&display=swap">'
)


def doc(title, body, extra_css="", mock=None, desc="Portfolio redesign mockup"):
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
    return doc(
        "William Nasoni",
        '<div id="app"></div><script>Mock.initPage(document.getElementById("app"))</script>',
        mock=mock,
    )


SHOWCASE_CSS = """
body { background: var(--paper); }
.sc-head { padding: 28px 0 8px; }
.sc-head h1 { font-size: clamp(40px, 6vw, 72px); }
.sc-head p { max-width: 64ch; margin-top: 12px; font-size: 18px; }
.sc-nav { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 18px; }
.sc-nav a { padding: 6px 12px; border: 2px solid var(--ink); border-radius: 999px; font-weight: 700; text-decoration: none; font-size: 14px; background: var(--paper); }
.sc-nav a[aria-current='page'] { background: var(--ink); color: var(--paper); }
.sc-label { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }
.sc-label h2 { font-size: 30px; }
.sc-label span { font-weight: 600; color: var(--ink-soft); font-size: 15px; }
.sc-note { font-size: 15px; color: var(--ink-soft); margin-top: 10px; max-width: 46ch; }
.showcase .chat-dock .chat { position: static !important; animation: none !important; height: 560px; }
.showcase .chat-dock:not([data-state='closed']) .chat-launcher { display: none !important; }
.showcase .chat-dock[data-state='closed'] .chat-launcher { display: flex !important; }
.showcase .chat .close-btn { display: inline-grid; }
"""

PAGES = [
    ("home-desktop.html", "Full page"),
    ("home-mobile.html", "Phone"),
    ("hero-scenes.html", "Hero scenes"),
    ("avatar-states.html", "Avatar states"),
    ("chat.html", "Chat states"),
]


def nav(current):
    return '<nav class="sc-nav" aria-label="Mockups">' + "".join(
        f'<a href="{f}"{" aria-current=page" if f == current else ""}>{l}</a>' for f, l in PAGES
    ) + "</nav>"


def frame_src(mock):
    return html.escape(home(mock), quote=True)


# 1. Full page
(OUT / "home-desktop.html").write_text(home())

# 2. Phone: the real page rendered at 390px inside an iframe, so media queries fire.
mobile_css = SHOWCASE_CSS + """
.phone-wrap { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 48px; align-items: start; padding: 24px 0 64px; }
.phone { width: 390px; height: 844px; border: 4px solid var(--ink); border-radius: 48px; overflow: hidden; box-shadow: var(--shadow-lg); background: var(--paper); }
.phone iframe { width: 390px; height: 836px; border: 0; display: block; }
.tips { display: grid; gap: 14px; max-width: 46ch; }
.tips li { margin-left: 1.1em; }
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
      <li>The hero stays pinned while you scroll. Each screen-height of scrolling moves on one scene.</li>
      <li>The avatar shrinks to a small card in the top corner, and its speech bubble sits beside it.</li>
      <li>The chat is a bar under the hero. Tap it and it opens as a sheet from the bottom.</li>
      <li>The scene pills scroll sideways if they don’t fit.</li>
      <li>On a real phone, open this file and the frame fills the screen.</li>
    </ul>
  </div>
</div>""",
    extra_css=mobile_css,
))

# 3. Hero scenes, side by side: one real hero per scene.
scenes_css = SHOWCASE_CSS + """
.strip { display: flex; gap: 28px; overflow-x: auto; padding: 18px 4px 36px; scroll-snap-type: x mandatory; }
.cell { flex: none; scroll-snap-align: start; }
.frame { border: 3px solid var(--ink); border-radius: 18px; overflow: hidden; box-shadow: var(--shadow); background: var(--paper); position: relative; }
.frame iframe { border: 0; transform-origin: 0 0; display: block; }
.d .frame { width: 640px; height: 400px; } .d iframe { width: 1280px; height: 800px; transform: scale(.5); }
.m .frame { width: 293px; height: 600px; } .m iframe { width: 390px; height: 800px; transform: scale(.75); }
.swatch-row { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 15px; margin-top: 10px; }
.swatch-row i { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--ink); }
"""
CONTRAST = {"intro": "ink on sunflower 12.5:1", "about": "ink on mint 11.9:1", "projects": "white on cobalt 5.4:1",
            "skills": "ink on lilac 10.0:1", "contact": "ink on tomato 6.4:1"}
SCENES = [("intro", "Intro", "#FFD23F"), ("about", "About", "#8BE3C0"), ("projects", "Projects", "#3355FF"),
          ("skills", "Skills", "#C9B6FF"), ("contact", "Contact", "#FF6B4A")]


def strip(kind):
    cells = []
    for sid, label, colour in SCENES:
        mock = {"heroOnly": True, "forceScene": sid, "staticAvatar": True, "hideRibbon": True,
                "chatState": "open" if kind == "d" else "closed"}
        cells.append(f"""<figure class="cell" style="margin:0">
      <div class="sc-label"><h2>{label}</h2></div>
      <div class="frame"><iframe loading="lazy" title="{label} scene" srcdoc="{frame_src(mock)}"></iframe></div>
      <figcaption class="swatch-row"><i style="background:{colour}"></i>{colour}, {CONTRAST[sid]}</figcaption>
    </figure>""")
    return f'<div class="strip {kind}">' + "".join(cells) + "</div>"


(OUT / "hero-scenes.html").write_text(doc(
    "Hero scenes",
    f"""<div class="wrap">
  <header class="sc-head"><h1>Hero, all five scenes</h1>
  <p>Each frame is the real hero, frozen on one scene. The pills inside each frame still work, so you can click them to see the colour sweep. Scroll sideways for more.</p>{nav('hero-scenes.html')}</header>
  <div class="sc-label" style="margin-top:24px"><h2>Desktop</h2><span>1280 × 800, shown at half size</span></div>
  {strip('d')}
  <div class="sc-label"><h2>Phone</h2><span>390 wide, shown at three-quarter size</span></div>
  {strip('m')}
</div>""",
    extra_css=scenes_css,
))

# 4. Avatar states
avatar_css = SHOWCASE_CSS + """
.states { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 32px 28px; padding: 24px 0 48px; }
.state { position: relative; border: 3px solid var(--ink); border-radius: var(--r-xl); padding: 92px 22px 22px; box-shadow: var(--shadow); }
.state .avatar { width: 100%; }
.state .bubble { top: 14px; left: 18px; right: auto; max-width: calc(100% - 36px); border-radius: 22px 22px 22px 6px; transform: rotate(-2deg); }
.state .bubble::after { right: auto; left: 18px; bottom: -14px; transform: rotate(90deg); }
.state h2 { font-size: 30px; margin-top: 18px; }
.state dl { margin: 8px 0 0; font-size: 15px; display: grid; gap: 4px; }
.state dt { font-weight: 700; display: inline; } .state dd { display: inline; margin: 0; }
.missing { position: absolute; top: -14px; right: 14px; --tilt: 4deg; background: var(--sun); font-size: 13px; }
.lab { border: 3px solid var(--ink); border-radius: var(--r-xl); padding: 24px; background: var(--paper-2); box-shadow: var(--shadow); display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 32px; align-items: center; margin-bottom: 64px; }
.lab .stage { position: relative; padding-top: 80px; }
.lab .bubble { top: 0; left: 0; right: auto; border-radius: 22px 22px 22px 6px; }
.lab .bubble::after { right: auto; left: 18px; bottom: -14px; transform: rotate(90deg); }
.lab .row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
.lab .log { font-weight: 600; margin-top: 16px; }
@media (max-width: 720px) { .lab { grid-template-columns: minmax(0, 1fr); } }
"""
STATES = [
    ("sleep", "Asleep", "sleep.mp4", "Page load. Eyes closed, slow breathing.", "Zzz…", "Start, and after 60s with no activity"),
    ("wake", "Waking", "wake.mp4", "Opens eyes and smiles at you. Plays once.", "Oh, hello!", "First scroll, opening the chat, or pressing the mic"),
    ("idle", "Idle", "idle.mp4", "Blinks, small head movements. Loops.", "Hi! Scroll down and I’ll show you around.", "After waking, and after presenting or talking"),
    ("talk", "Talking", "talk.mp4", "Natural talking loop, with the outline pulsing to the voice volume.", "I moved 300+ agents off desktop installs and into the browser.", "While text-to-speech audio plays"),
    ("present", "Presenting", "present.mp4", "Turns and gestures to the side, toward the scene content.", "Pick a project and I’ll tell you the story behind it.", "showScene(id) or showProject(id)"),
]
missing = {"talk", "present"}
state_cards = "".join(f"""<article class="state">
    {'<span class="sticker missing">Clip not made yet</span>' if sid in missing else ''}
    <p class="bubble">{line}</p>
    <div class="avatar-host" data-force="{sid}"></div>
    <h2>{label}</h2>
    <dl><div><dt>Clip:</dt> <dd>{clip}</dd></div><div><dt>Looks like:</dt> <dd>{what}</dd></div><div><dt>Trigger:</dt> <dd>{trig}</dd></div></dl>
  </article>""" for sid, label, clip, what, line, trig in STATES)

(OUT / "avatar-states.html").write_text(doc(
    "Avatar states",
    f"""<div class="wrap">
  <header class="sc-head"><h1>The avatar, state by state</h1>
  <p>Asleep, waking and idle use the clips already in public/avatar. Talking and presenting don’t have clips yet, so they show the still image with the motion the site will add on top.</p>{nav('avatar-states.html')}</header>
  <div class="states">{state_cards}</div>
  <section class="lab" aria-labelledby="lab-h">
    <div class="stage"><p class="bubble" id="lab-bubble" role="status">Zzz…</p><div id="lab-avatar"></div></div>
    <div>
      <h2 id="lab-h" style="font-size:40px">Try the state machine</h2>
      <p class="sc-note">Press the buttons in any order. The quiet timeout is cut from 60 seconds to 8, so you can watch him fall asleep.</p>
      <div class="row">
        <button class="btn btn--ink" type="button" data-ev="wake">Scroll (wakes him)</button>
        <button class="btn" type="button" data-ev="scene">showScene('projects')</button>
        <button class="btn" type="button" data-ev="talk">Play a spoken reply</button>
      </div>
      <p class="log" aria-live="polite">State: <span id="lab-state">sleep</span></p>
    </div>
  </section>
</div>
<script>
document.querySelectorAll('.avatar-host').forEach(h => {{
  h.outerHTML = Mock.avatarHTML(h.dataset.force, {{chip: true}}).replace('class="avatar"', 'class="avatar" data-force="' + h.dataset.force + '"');
}});
window.MOCK.staticAvatar = true;
document.querySelectorAll('.avatar[data-force]').forEach(el => Mock.makeAvatar(el).force(el.dataset.force));
window.MOCK.staticAvatar = false;
const host = document.getElementById('lab-avatar');
host.innerHTML = Mock.avatarHTML('sleep', {{chip: true}});
const stateEl = document.getElementById('lab-state');
const bubble = document.getElementById('lab-bubble');
const lines = {{sleep: 'Zzz…', wake: 'Oh, hello!', idle: 'Hi! Scroll down and I’ll show you around.'}};
const av = Mock.makeAvatar(host.querySelector('.avatar'), {{ idleTimeout: 8000, onState: s => {{ stateEl.textContent = s; if (lines[s]) bubble.textContent = lines[s]; }} }});
document.querySelector('[data-ev=wake]').onclick = () => av.wake();
document.querySelector('[data-ev=scene]').onclick = () => {{ av.present(); bubble.textContent = Mock.sceneById('projects').avatarLine; }};
document.querySelector('[data-ev=talk]').onclick = () => {{ av.talk(); bubble.textContent = 'I moved 300+ agents off desktop installs and into the browser.'; setTimeout(() => av.stopTalk(), 4000); }};
</script>""",
    extra_css=avatar_css,
))

# 5. Chat states
chat_css = SHOWCASE_CSS + """
.chat-states { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 32px 28px; padding: 24px 0 56px; align-items: start; }
.try { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 32px; align-items: center; padding: 28px; margin-bottom: 64px; border: 3px solid var(--ink); border-radius: var(--r-xl); background: var(--sun); box-shadow: var(--shadow-lg); transition: background .6s var(--ease); }
.try .stage { position: relative; padding-top: 96px; max-width: 320px; justify-self: center; width: 100%; }
.try .bubble { top: 0; left: 0; right: auto; border-radius: 22px 22px 22px 6px; }
.try .bubble::after { right: auto; left: 18px; bottom: -14px; transform: rotate(90deg); }
.try .scene-name { font: 800 22px/1 var(--display); margin-top: 18px; text-align: center; }
@media (max-width: 860px) { .try { grid-template-columns: minmax(0, 1fr); } }
"""


def chat_state(n, state, title, note):
    return f"""<figure class="state-cell" style="margin:0">
    <div class="sc-label"><h2>{title}</h2></div>
    <div class="showcase" data-chat="{state}" data-n="{n}"></div>
    <figcaption class="sc-note">{note}</figcaption></figure>"""


(OUT / "chat.html").write_text(doc(
    "Chat states",
    f"""<div class="wrap">
  <header class="sc-head"><h1>The chat, state by state</h1>
  <p>Four frozen states, then a live one to play with. Replies are scripted from the same data the page uses. The real ones come from your local model.</p>{nav('chat.html')}</header>
  <div class="chat-states">
    {chat_state(1, 'closed', 'Closed', 'On phones and tablets the chat waits as this bar under the hero. On desktop it starts open.')}
    {chat_state(2, 'open', 'Open', 'Suggestion chips, a text box with a 500-character limit, and a hold-to-talk mic.')}
    {chat_state(3, 'listening', 'Listening', 'While the mic is held, you see the words as they’re heard. Release to send.')}
    {chat_state(4, 'speaking', 'AI speaking', 'The reply types in while it’s read aloud. The “Showing” note marks a tool call that moved the hero.')}
  </div>
  <section class="try" aria-labelledby="try-h">
    <div><div class="stage"><p class="bubble" id="try-bubble" role="status">Ask me something!</p><div id="try-avatar"></div></div>
    <p class="scene-name" id="try-scene" aria-live="polite">Scene: Intro</p></div>
    <div class="showcase" id="try-chat"></div>
  </section>
  <h2 id="try-h" class="sr-only">Try the chat</h2>
</div>
<script>
const uniq = (html, n) => html.replace(/(id|for|aria-controls)="(chat-input|chat-panel)"/g, (m, a, v) => a + '="' + v + '-' + n + '"');
const convo = [
  ['me', 'What have you built?'],
  ['tool', 'Projects'],
  ['bot', 'Lately: a browser-based campaign platform for a 300+ agent call centre, my own product Akasi CRM, and a national teacher system in Sierra Leone. Want the story behind one?'],
];
document.querySelectorAll('[data-chat]').forEach(host => {{
  const state = host.dataset.chat;
  host.innerHTML = uniq(Mock.chatHTML(state), host.dataset.n);
  const log = host.querySelector('.chat-log');
  if (state === 'listening') {{
    host.querySelector('.listening').hidden = false;
    host.querySelector('.partial').textContent = 'How do I reach';
    const mic = host.querySelector('.mic'); mic.setAttribute('aria-pressed', 'true'); mic.setAttribute('aria-label', 'Release to send');
  }}
  if (state === 'speaking') {{
    convo.forEach(([who, text], i) => {{
      const d = document.createElement('div');
      if (who === 'tool') {{ d.className = 'tool-note'; d.innerHTML = Mock.icon.eye + '<span>Showing ' + text + '</span>'; }}
      else {{ d.className = 'msg ' + who; d.textContent = i === 2 ? text.split(' ').slice(0, 15).join(' ') : text; }}
      log.appendChild(d);
    }});
    host.querySelector('.speaking').hidden = false;
  }}
}});
// Live demo
const tryHost = document.getElementById('try-chat');
tryHost.innerHTML = uniq(Mock.chatHTML('open'), 9);
document.getElementById('try-avatar').innerHTML = Mock.avatarHTML('sleep');
const av = Mock.makeAvatar(document.querySelector('#try-avatar .avatar'), {{ idleTimeout: 60000 }});
const bubble = document.getElementById('try-bubble');
const sceneEl = document.getElementById('try-scene');
const panel = document.querySelector('.try');
Mock.wireChat(tryHost.querySelector('.chat-dock'), {{
  avatar: av,
  showScene: id => {{ const s = Mock.sceneById(id); panel.style.background = s.colour; panel.style.color = s.ink; sceneEl.textContent = 'Scene: ' + s.label; bubble.textContent = s.avatarLine; av.present(); }},
  showProject: id => {{ const s = Mock.sceneById('projects'); const p = Mock.projectById(id); panel.style.background = s.colour; panel.style.color = s.ink; sceneEl.textContent = 'Project: ' + p.title; bubble.textContent = p.avatarLine; av.present(); }},
}});
</script>""",
    extra_css=chat_css,
))

print("Built:", ", ".join(p for p, _ in PAGES))
