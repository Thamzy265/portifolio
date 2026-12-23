# Phase 2 homepage and /projects: UI spec

Date: 2026-12-13. Design note: `docs/design/phase2-rebrand.md`. Status: draft, waiting for PM approval.
Visual reference: `mockups/e-combined/option-2.html` (hero from `mockups/_src/`, sections from `mockups/e-combined/_src/`).

## User and task

- **Users:** recruiters and hiring managers, plus potential clients (NGOs and programme teams).
- **Task:** find out in under a minute who William is, what he has shipped and with what results, then get in touch.
- **Success:**
  - The Featured work section is reached by about 60% of visitors, measured after launch if analytics are added. Analytics is not in scope.
  - Contact form submissions are no fewer than on the current site.

## Flow

```mermaid
flowchart LR
  A[Land on hero: Intro] -->|scroll or pill| B[About / Projects / Skills / Contact scenes]
  B --> C[Sections below the hero]
  C -->|Ask me about it| D[Hero jumps to the project; bubble shows its avatarLine]
  C -->|More work: see all| E[/projects]
  C --> F[Contact form]
  F -->|error| G[Inline field error, focus moves to the first error]
  F -->|sent| H[Netlify thank-you]
```

## States matrix

| Component | Default | Hover | Focus | Disabled | Loading | Empty | Error | Success | Long content | Offline | Permission denied |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Scene pills | Five pills; the active one is filled, with `aria-current` | Lifts 2px | 3px ink ring with a 3px paper gap | n/a: never disabled | n/a: static | n/a: always 5 | n/a | Scene changes, colour sweeps | Labels are one word | Works (static) | n/a |
| Hero scene panel | The scene's heading and text | n/a | n/a | n/a | No JS: the Intro scene | n/a | n/a | n/a | Headings balance-wrap | Works | n/a |
| Avatar and bubble | Still portrait; the bubble shows the scene's `avatarLine` | n/a | n/a | n/a | The image has a fixed aspect ratio, so the layout doesn't shift | n/a | If the image fails, show alt text in a tinted circle | n/a | The bubble clamps to 4 lines and wraps | Works | n/a |
| Featured row | Band, title, status, figure sentence, description, tags, button | The button darkens | Ring visible on dark buttons (paper inner ring) | n/a | n/a | No figure: the outcome sentence is the headline | n/a | n/a | Outcome headline at most 3 lines on 390px (smaller size step) | Works | n/a |
| More work table | Three rows and a "See all projects" link | Row tint | Row link ring | n/a | n/a | n/a | n/a | n/a | Titles wrap; the period goes below on mobile | Works | n/a |
| Contact form | Name, email and message fields, and a Send button | n/a | Ring on each field | Send disabled while sending | "Sending…" | n/a | Inline error under the field that says how to fix it | Netlify success page | The message box grows | Browser error; the form keeps its data | n/a |
| /projects page | Every project, then Experience, Industries, Capabilities and Showcase | Cards: none | Ring on links | n/a | n/a | n/a | n/a | n/a | Wraps | Works | n/a |

## Breakpoints

- **320px:** one column. Pills scroll sideways inside their own row only, with no page scroll. The figure is at most 56px.
- **390px:** as at 320, with a larger figure size step.
- **768–1099px:** hero in one column with the avatar beside the scene text. Section rows in one column.
- **1100px and up:** hero in two columns (the chat slot is empty until Phase 4, and the avatar fills it). Featured rows are text plus screenshot.
- **1440px:** content maximum width 1240px.

## Accessibility notes

- **Landmarks:** `header`, `nav`, `main` and `footer`. There is one `h1`: a visually hidden "name, role" (changed 2026-12-14 after review F7); scene titles are `h2` and each section has an `h2`.
- **Keyboard:**
  - Tab order is skip link, nav, pills, sections, then form.
  - Arrow keys move between pills.
  - The sticky header never covers the focused element (`scroll-padding-top`).
- **Accessible names:**
  - Each "Ask me about it" button includes the project title.
  - The portrait's alt text is "William Nasoni, illustrated portrait".
  - Placeholder screenshots get `alt=""` and a visible caption.
- **Form:** labels are tied to their fields, and errors use `aria-describedby`.
- **Target size:** at least 44px on touch.
- **Reduced motion:**
  - No colour sweep or count-up; figures show their final value.
  - Scenes still change.

## Copy

Taken from `data/bio.json` and `data/projects.json`, which are built from `lib/site.ts` and `mockups/_src/data.js`:

- Buttons: "Ask me about it", "See all projects", "Send message".
- Form errors: "Enter your name", "Enter an email like name@example.com", "Write a message".
- Unknown values stay `[PLACEHOLDER: …]`. Nothing is invented.

## Tokens used

- **Colours:**
  - Base: `--paper #FFFDF8` and `--ink #161616`.
  - Scene colours from A's hero.
  - Section colours from D: tang, pink, grass, sky, lemon.
  - Contrast pairs are as listed in `mockups/e-combined/README.md`.
- **Fonts:** `--font-display` (Bricolage Grotesque), `--font-body` (DM Sans) and `--font-figure` (Instrument Serif).
- **Theme:** light only, which is a brief requirement.
