# Alternative design directions (Phase 1)

Size: small for each direction (static mockups only: no data store, integration or personal data).
Research: `docs/marketing/portfolio-research.md`.
Direction A (sticker neo-brutalism, `mockups/`) is the baseline. The PM likes it. The new directions must look clearly different from A. They keep the same content, page structure, scenes and behaviour.

## Shared rules for every direction

- **Content:** use only `mockups/_src/data.js`, and never edit it. Mark anything missing with `[PLACEHOLDER: …]`. Never invent facts.
- **Structure:** header (name, plus About, Work, Skills, Say hi), then a pinned hero with 5 scenes (Intro, About, Projects, Skills, Contact) that change with native scroll (no scroll-jacking). Below the hero: About with 3 facts, Featured work (4), Skills (grouped), More work (3, compact), and a Contact band with the existing form fields.
- **Hero:** scene switcher (real buttons, `aria-current`, arrow keys), scene content, avatar with a speech bubble, and the chat beside it (a bar under the hero below 1100px that opens as a bottom sheet).
- **API:** expose `window.showScene(id)` and `window.showProject(id)`. Scrolling, the scene buttons, the project "Ask me about it" buttons and the scripted chat all call them.
- **Avatar:** reuse the state machine from `mockups/_src/app.js` (`makeAvatar`): sleep → wake → idle, present on scene or project change, talk while a reply "speaks", 60 seconds of quiet → sleep. Clips are in `../../public/avatar/` (sleep, wake and idle exist; talk and present fall back to the still image). Still image `avatar.jpeg`, reduced motion shows the still only.
- **Chat:** reuse `reply()` and the chips from `mockups/_src/app.js`. Show the "Showing …" tool note, the speaking indicator, the listening state, the Voice on/off toggle and a 500-character limit.
- **Banned:** dark default, purple/blue gradient washes, glassmorphism, neon glows, glowing orbs, generic SaaS hero, emoji icons, robot or sparkle AI imagery, all-caps eyebrow labels, mono data labels, "→" appended to button text, hairline broadsheet layouts. Also: none of A's signature moves (thick ink outlines with hard offset shadows on everything, tilted pill stickers).
- **Quality:** 4.5:1 text contrast (list every text/background pair and its ratio in the direction's README), visible focus, labels, keyboard support, no horizontal scroll at 390px, `prefers-reduced-motion`.

## B: Field notebook

Concept: William's work turns paper forms into live data, so the site is a well-loved field notebook and data-capture form.

- **Palette:** paper `#FFFDF8`, ink `#1E2228`, highlighter `#FFE04D`, field green `#7ED6A5`, sky `#8EC5FF`, tape pink `#FFB3C7`, stamp red `#D63A2A` (for borders and stamps; use it for text only if it passes 4.5:1).
- **Type:** Young Serif for headings; Figtree for body; Caveat only for the handwritten margin notes (the speech bubble and the odd annotation).
- **Hero:** a clipboard page on the paper background. The scenes are coloured index tabs that stick out from the right edge of the page (they stack on top on mobile). Changing scene flips the page with a short springy flip and swipes a highlighter band, in that scene's colour, behind the heading. Intro reads like a filled-in form: "Name: William Nasoni", "Role: …", "Based in: …", on ruled lines.
- **Avatar:** a passport photo taped to the page with two washi-tape strips. The speech bubble is a handwritten margin note with a hand-drawn arrow pointing at the photo.
- **Chat:** a lined "Questions?" notepad sheet clipped beside the page. Your messages sit on the ruled lines; answers are typed. Chips look like ruled tick boxes.
- **Sections:** About as a field report with three rubber-stamp facts (round, slightly rotated, in stamp red or green ink). Featured work as filed forms with a paper-clipped screenshot and a stamp ("Shipped", "Building now"). Skills as checklists with ticked boxes. More work as index cards. Contact as a tear-off slip with a perforated edge.
- **Motion:** page flip, highlighter swipe, tape that peels a little on hover, stamps that thump in once when scrolled into view.

## C: The line

Concept: a transit-line map of his career. The five scenes are stations on one bright line, and the avatar rides along it. It's a journey without a geographic map.

- **Palette:** paper `#FFFDF8`, ink `#161616`, one line colour per scene: sun `#FFC21A`, green `#2BB673`, cobalt `#2D5BFF` (white text only if it passes 4.5:1), coral `#FF5A3C`, lilac `#B79CFF`.
- **Type:** Gabarito for headings; Atkinson Hyperlegible for body.
- **Hero:** a thick rounded line (about 14px) runs across the top of the hero with 5 station roundels; those roundels are the scene switcher. The avatar sits in a circular roundel "train" that slides along the line to the active station as you scroll. Each segment takes its station's colour, and the line draws in as you go. The scene content sits below in a light station-sign panel, edged with a thick bar in the scene colour. On mobile the line runs vertically down the left edge.
- **Avatar:** circular, with a thick ring in the scene colour. The bubble is a rounded "next stop" announcement panel.
- **Chat:** "Ask at the info desk", a light rounded panel with a coloured header strip; answers that move the hero show "Now at: Projects".
- **Sections:** About as "The route so far", with the 3 facts as big station badges. Featured work as 4 cards, each with its line-colour band and a station dot. Skills as parallel coloured lines with stops (one line per group, one stop per skill). More work as a compact list of stops. Contact as "Last stop: Say hi" in coral.
- **Motion:** the line drawing in, the train sliding with a spring, and the roundels popping when reached.

## D: Programme report

Concept: a joyful annual report with big, confident numbers. It's the clearest and fastest option for recruiters.

- **Palette:** paper `#FFFDF8`, ink `#161616`, tangerine `#FF8A3D`, grass `#5BD68A`, sky `#7CC8FF`, lemon `#FFE66D`, pink `#FF9EC7`.
- **Type:** Instrument Serif for headings and the huge figures (italic allowed for the figures); Hanken Grotesk for body.
- **Hero:** each scene is one big colour block holding one giant figure or line. Intro: "Hi, I'm William." About: "7" years. Projects: "23,000+" teachers registered on TMIS. Skills: "Full stack + mobile". Contact: the email address set huge. Changing scene raises the next colour block like a curtain from below (no circle sweep). The scene switcher is a row of numbered chapter tabs. Numbering is fine here, because the chapters really are a sequence.
- **Avatar:** a round cut-out portrait sitting on the edge of the colour block. The bubble is a serif pull-quote with oversized quote marks.
- **Chat:** "Ask for the numbers". Some answers include a small figure card (for example "300+ agents").
- **Sections:** About as a two-column spread with a pull-quote. Featured work as alternating big rows, each with a hero figure from its achievements (for example "3–5 days → hours"). Skills as chunky coloured blocks sized by group. More work as an index table with big row hover. Contact as a full-width tangerine block.
- **Motion:** figures count up once, blocks rise like a curtain, and quote marks wobble on hover. Thick colour blocks, no hairline grid.
