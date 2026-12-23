# Phase 2: rebrand, hero scenes and data (design note)

Date: 2026-12-13. Status: draft, waiting for PM approval (deck `docs/slides/phase2-rebrand.html`).
Size: **large**. It touches many modules (layout, every homepage component, `/projects`), moves all content into new data files and changes the fonts. There is no new data store, integration or personal-data field.

## Context

The PM chose combined **Option 2**: A's hero with D's sections below it, and featured work with the number as the headline (`mockups/e-combined/option-2.html`). The live site is Next.js 15 (App Router), React 19, Tailwind 3 and a static export on Netlify. All content is in `lib/site.ts`.

## Requirements

- **Homepage:**
  - Sticky header, then A's pinned hero with five scenes (Intro, About, Projects, Skills, Contact) that change with normal scrolling.
  - Then D's sections: About (spread and pull-quote), Featured work (Option 2 rows), Skills (blocks), More work (index table, linking to `/projects`), Contact (block with the existing Netlify form).
- **Data:**
  - `data/bio.json` holds the name, role, location, facts, links, scenes (each with an `avatarLine`) and skill groups.
  - `data/projects.json` holds every project. Each has `id`, `title`, `status`, `period`, `summary`, `achievements`, `figure` (real numbers only, otherwise `null`), `tags`, `screenshot` and `avatarLine`, plus a `placement` of `featured`, `more` or `projects-only`.
  - These replace `lib/site.ts` as the content source.
- **API:** `window.showScene(id)` and `window.showProject(id)`. The scene pills, scrolling, the arrow keys and "Ask me about it" all use them.
- **Content decisions (PM, 2026-12-13):**
  - Featured: MarketSA, Akasi CRM, TMIS and 3D.
  - More: Perivoli, Wi De Ya and Social Cash Transfer.
  - Every project stays on `/projects`.
  - Industries, Capabilities, Experience and Showcase move to `/projects`. Nothing is deleted.
  - "8 years". "6 countries" (the sixth country isn't named yet).
- **Avatar in Phase 2:** the still portrait with the speech bubble showing each scene's or project's `avatarLine`. The clips come in Phase 3, unless the PM folds Phase 3 in (see Decisions).
- **Chat in Phase 2:** none. The chat area is not shown until Phase 4. The hero layout keeps its two columns so the chat can drop in later without a redesign.
- **Fix the five Minor QA findings** that apply to Option 2: the colour band too short on phones, long serif outcome headlines on phones, and the focus ring on dark buttons.
- **Accessibility:** WCAG 2.2 AA, 4.5:1 text contrast, keyboard support, visible focus, reduced motion, and no sideways scroll at 320, 390, 1100, 1280 and 1440px.
- **Non-goals:** chat, voice, clips (unless folded in), a CMS, and dark mode.

## Top 3 qualities

1. Accessibility and readability. Recruiters skim, and the page must work by keyboard and on phones.
2. Performance on a static host. LCP under 2.5s on mobile, and no heavy animation library unless the PM chooses one.
3. Easy content changes. Editing one JSON file updates the homepage, `/projects` and, later, the chat.

## Options

### A: port the mockup's behaviour into small React hooks with CSS transitions (recommended)

- The scene switching, the circle colour sweep and the number count-up already work in about 300 lines of plain JS in the mockup. They become hooks (`useScene`, `useCountUp`) plus CSS.
- No new runtime dependency.

### B: Framer Motion

- Nicer spring physics and layout animation.
- Adds about 40 KB gzipped to every page and is a new dependency to maintain. The mockup shows we don't need it.

## Decision

Option A, pending PM approval.

## Fonts

- Bricolage Grotesque, DM Sans and Instrument Serif, loaded through `next/font/google`. That downloads them at build time and serves them from our own site, so visitors' browsers never contact Google. This is a privacy improvement over the mockups.
- Geist, Geist Mono and Newsreader are removed.

## Failure plan

- **JavaScript fails or is slow:** the hero shows the Intro scene, and every section below it is plain server-rendered HTML.
- **A JSON field is missing:** the build fails, through a type check on the data at build time, instead of shipping an empty card.

## Observability

n/a: this is a static site, and Netlify's deploy log is enough for the MVP.

## Trust boundaries and abuse cases

- **No new trust boundary.** The contact form is unchanged (Netlify Forms, with the existing honeypot) and `public/__forms.html` stays.
- **External links** (GitHub and LinkedIn) open with `rel="noopener noreferrer"`.
- **No user content is rendered as HTML.** JSON strings are rendered as text, never with `dangerouslySetInnerHTML`.

## Privacy

- No new personal data is collected; the contact form fields are unchanged.
- Self-hosted fonts remove the third-party font requests.
- The AI portrait's usage rights are still for the PM to confirm (open since 2026-12-11).

## Rollout and rollback

- Work happens on `feat/phase2-rebrand` (from `redesign`). Netlify's deploy preview shows it before the merge to main.
- To roll back, revert the merge commit on main. There is no data to migrate.

## Later lines

None in this phase.
