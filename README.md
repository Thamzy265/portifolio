# William Nasoni — Portfolio

My personal portfolio site — Senior Full Stack & Mobile Developer, based in Manchester, UK.

Homepage: a pinned hero with five scenes (Intro, About, Projects, Skills, Contact) and a living avatar, then About, Featured work, Skills, More work and Contact. `/projects` lists every project plus Showcase, Industries, Capabilities, Experience and Selected work.

Built with **Next.js (App Router) + TypeScript** and plain CSS (`app/globals.css`), fonts self-hosted via `next/font` (Bricolage Grotesque, DM Sans, Instrument Serif), configured as a **static export** and deployed to **Netlify** with **Netlify Forms** for the contact form.

---

## Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Build (static export)

```bash
npm run build
```

The output lands in `out/` and can be served by any static host. `netlify.toml` is preconfigured so it just works on Netlify.

---


## Project structure

```
data/
  bio.json            # ALL site copy, links, scenes (with avatarLine), skills, /projects sections
  projects.json       # every project: placement featured | more | projects-only
lib/
  content.ts          # types + validators; a missing field fails `npm run build`
  data.ts             # the only place pages read content from
  avatar.ts           # avatar state machine (sleep → wake → idle, present, talk, 60 s sleep)
  hero.ts             # scene/project controller behind window.showScene / window.showProject
app/
  layout.tsx          # fonts, metadata
  page.tsx            # homepage
  projects/page.tsx   # /projects
  globals.css         # design tokens + all styles
components/           # Hero, Avatar, HomeSections, Contact, SiteHeader, SiteFooter, ...
public/
  __forms.html        # hidden static form for Netlify detection (do not delete)
  avatar/             # avatar.jpeg + sleep/wake/idle/talk/present.mp4
tests/
  unit/               # Vitest: data validation, avatar, hero
  e2e/                # Playwright against the static export in out/
```

## Tests

```bash
npm run build   # the e2e tests serve out/
npm test        # Vitest, then Playwright (uses the cached Chromium in ~/.cache/ms-playwright, or PW_CHROMIUM)
```

