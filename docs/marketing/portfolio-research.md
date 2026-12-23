# Personal developer portfolio research, and three design directions (B, C, D)

Job: research for the portfolio redesign. Prepared for the lead. Not public copy: no claims table, no QA claim check.
Date checked for every source: 2026-12-11, unless marked otherwise.
Scope note: I read `lib/site.ts` and `mockups/_src/data.js`, and the first 150 lines of `mockups/_src/styles.css` (tokens and base components). I did not open `mockups/home-desktop.html`; Direction A is taken from the brief and the CSS tokens. No project CLAUDE.md exists, so Team setup defaults apply.

## Summary

Hiring reviewers decide fast, and the available evidence says to treat the first pass as seconds to about three minutes. A design-portfolio survey reports 80% of recruiters spend three minutes or less. Developer-specific timing data is thin and mostly anecdotal. What they want is proof of real work: a few strong projects with the problem, the outcome and the person's own role, quickly scannable, running or demonstrable. A survey of 60+ hiring managers found most will look at a personal site, but about half say a candidate without one is not at a disadvantage. So the site cannot win a job by novelty; it can lose one by getting in the way. The memorable portfolios (Bruno Simon, Lynn Fisher, Josh Comeau, game-style and avatar-led sites) earn attention with one strong, consistent idea, and usually pay for it in clarity, load weight or accessibility. The documented failure modes are long intros, scroll-jacking (Nielsen Norman Group: "more user pain than benefits"), unreadable novelty and thin claims. For AI chat, the best public evidence is one company's 100-day report: useful when grounded in the site's own content and honest about not knowing, weak as a lead-capture gimmick. No source found measures visitor reaction to talking avatars on personal sites, so that part is a design judgement, not a finding. William's real strength is unusual: field data systems for ministries and development organisations, with concrete outcomes. All three new directions put that proof first and use the playful layer to carry it, not hide it.

## 1. What hiring managers and recruiters look for

- Time on a portfolio. In a UX-design survey (100+ responses), 80% of recruiters spend three minutes or less on a portfolio, and 54% of design managers spend 5 to 10 minutes. Design roles, not developer roles, so treat it as an indicator only. — https://uxdesign.cc/ever-wonder-how-recruiters-look-at-your-design-portfolio-cc8dd1ecb698 (figures from a search summary; the page returned 403 to my fetch, so unverified at source)
- Developer repository reviews. One guide says reviewers often spend under 30 seconds on a repository unless something stands out. Practitioner opinion, not a survey. — https://soltech.net/what-do-hiring-managers-actually-look-for-in-a-github-portfolio/ (from search summary)
- A 7.4-second figure is often quoted. It is for CV screening, not portfolios. Do not use it for this site. — secondary note in the same search results (unverified)
- Do hiring managers look at personal sites? Profy.dev surveyed 60+ recruiters and React team leads. Most would look at a site if given one; the most common answer to "does lacking one lower chances" was "it depends". The survey charts are images, so I could not read exact percentages; a secondary guide reports 93% would look and 51% say chances are no lower without one (unverified). — https://dev.to/profydev/this-survey-among-60-hiring-managers-reveals-don-t-waste-your-time-on-a-react-portfolio-website-17ge
- Reviewers named poor design, broken links and outdated content as problems; one commenter said he rejected "overengineered" sites that used "inappropriate technology" (a single commenter, anecdotal). — same page
- Curated beats complete. Two projects with a written case study can outperform fifteen with no context; case studies should cover problem, approach, technical challenges, outcome and what you would change. — https://scrimba.com/articles/how-to-build-a-web-developer-portfolio-that-gets-you-hired (from search summary)
- Show it running. "If a reviewer can't see it running or read the code, it does not exist." Opinion, but consistent across sources. For William much of the code is client-owned, so the equivalent is the public project pages and the Akasi CRM walkthrough video. — https://scrimba.com/articles/how-to-build-a-web-developer-portfolio-that-gets-you-hired
- Tutorial-clone projects read as a negative; real delivered systems read as a positive. — same Scrimba page
- Client-side buyers ask about process, scope, cost and ownership. In Atomic Object's chatbot logs, project process (27.5%), services (19.8%) and pricing (15.0%) were the top topics, and about a quarter of messages described concrete project ideas. That is the nearest thing to evidence of what prospective clients want to know. — https://spin.atomicobject.com/our-websites-ai-chatbot/

Implication for William: both audiences skim first. A recruiter wants role, stack, scale and outcome in under a minute. An NGO or development-organisation buyer wants named comparable work, who the client was, how it was delivered in low-connectivity settings, and how to get in touch.

## 2. What works

- One consistent, distinctive idea beats many effects. Reviewers credit personality in design and tone, one consistent visual identity, and a single memorable animation. — https://mailchimp.com/resources/web-developer-portfolio-examples (from search summary)
- Restraint plus a little play. Brittany Chiang's site is a plain vertical page (About, numbered Experience timeline, Project cards with tech tags, Writing) with a skip link, one small clickable TARDIS and friendly first-person copy. — https://brittanychiang.com (fetched)
- Case studies with reasoning, not just screenshots. Jeremy Thomas lists clients and gives detailed challenge, solution and reasoning write-ups. Sean Halpin includes sketches and personal notes. — https://scrimba.com/articles/web-developer-portfolio-inspiration/ (fetched)
- Scroll-driven storytelling is tolerated when it is short and discloses useful information. NN/g: scrolljacks "were best tolerated when they were used to progressively disclose relevant information" and when the effect ended quickly into normal scrolling, with one or two scroll actions producing a visible change. — https://www.nngroup.com/articles/scrolljacking-101/ (fetched)
- Annual or regular change of the site as a craft signal. Lynn Fisher refreshes her portfolio each year with the content "usually" staying the same, and archives past versions. — https://blog.andyet.com/2018/01/09/case-study-lynnandtonic-refresh/ (from search summary)
- A character with a job to do. Avatar-led and game-style portfolios are remembered because the visitor is "taken" somewhere (see section 3 table), but see "What doesn't" for the cost.
- Named numbers tied to named systems. For this site the strongest are in `lib/site.ts` (the Teacher Management Information System: 23,000+ teachers registered, 9,700+ licensing exams passed, 3,700 teachers recruited onto payroll; campaign launches cut from 3 to 5 days to hours). Supporting principle: reviewers want outcome, not duties. — https://soltech.net/what-do-hiring-managers-actually-look-for-in-a-github-portfolio/

## 3. Standout portfolios, 2023 to 2026

"Opened" means I fetched the page myself; otherwise the description comes from a roundup or search summary, and I could not check cost claims at source. I could not run performance tests (no shell). "Cost" is the cost in clarity or speed as far as the evidence shows, and where there is no evidence I say so.

| Site | URL | What makes it memorable | Cost |
|---|---|---|---|
| Bruno Simon | https://bruno-simon.com | A 3D driving game: you drive a car around a world to learn about him. Opened: controls for keyboard, touch and gamepad, a map, achievements, a leaderboard, a "Whispers" message wall and an "I'm stuck!" respawn. Widely listed as the example of a gamified portfolio. | The fetched text mentions no plain-content fallback and no project list. A recruiter with a 3-minute budget has to learn the controls first. Heavy 3D (Three.js, Rapier physics). |
| Lynn Fisher | https://lynnandtonic.com | Annual full redesign; each year a new concept with past versions archived. Opened: clean numbered nav (About, Work, Thoughts, Archive, RSS, Gifs). Her 2017 case study describes a different layout per breakpoint. | One reviewer calls the concept "quirky and possibly unclear to many visitors" (roundup, from search summary). She reports hitting a creative wall around 12 layouts, so it is costly to maintain. |
| Brittany Chiang | https://brittanychiang.com | Plain, fast, scannable page with a skip link; a single spinning TARDIS "Click to time travel" gives a human touch. Opened. | Low novelty. Strong for clarity, so the cost is mainly distinctiveness. |
| Josh W. Comeau | https://www.joshwcomeau.com | Warm, enthusiastic voice and playful details such as a sound toggle and themed articles. Opened. | It is a teaching and course brand, not a hiring portfolio; its headlines use emoji, which this client bans. Borrow the voice, not the format. |
| Henry Heffernan | https://henryheffernan.com | A retro-computer 3D portfolio, so often copied that several Three.js forum projects cite it as their inspiration (search results). Page title fetched: "Portfolio 2022", which is just before the date range. | No performance data found. Any 3D scene adds load and risk on phones, and it hides ordinary content inside the scene. |
| Jason Harvey, "somefolk" | https://www.awwwards.com/somefolk-r-digital-goods.html | 2023 portfolio where an illustrated character is the identity (Awwwards listing, from search summary; not opened). | Unknown. Illustration-led work is memorable but this is a designer and art director, so the audience differs. |
| Peter Oravec | https://www.awwwards.com/sites/peteroravec-com-portfolio | Developer portfolio built as a pixel-art game: control a character and visit skills, work experience and projects on a map. Opened. Awwwards Honorable Mention, 4 March 2026. | Evidence of the trade-off: of the four community-rated categories, usability scored lowest (about 7.3 of 10 by my calculation from the listed votes) against about 8.0 overall. |
| 6G Studio | https://tympanus.net/codrops/2026/12/04/6g-studio-portfolio/ | A 3D avatar in "free fall" with project cards in a helix; scrolling moves the gallery and the avatar's clothing. Opened (Codrops write-up, 4 Dec 2026). | The write-up covers mobile (lighter textures, separate Three.js chunk) but says nothing about reduced motion, WebGL fallbacks or keyboard and screen-reader access. Glass-look avatar is not a style we can use. |
| "Marvin" chat portfolio (Mark Ring) | https://dev.to/markring/my-portfolios-ai-chatbot-hates-its-job-its-the-best-career-decision-ive-made-4jel | A terminal-style chat with a sulky robot persona, easter eggs and greetings that change by visit count. Opened. The author says visitors stay longer and write to him about it. | His first version deflected questions and was useless to a recruiter; he fixed it so the persona is in the delivery, never in withholding facts. No recruiter or hiring data, and analytics were added weeks after launch. Robot persona is banned for us. |
| Gilles Vermeulen | https://gillesvermeulen.be/ | A witty animated character head that opens to reveal his projects (Scrimba roundup, fetched list; site not opened). | Unknown; date of the current version not confirmed. |
| Iuri De Paula | https://iuri.is/ | Award-winning scroll-driven walkthrough of his career, code open source (Scrimba roundup; site not opened). | A scroll-driven career story is exactly the pattern NN/g warns about when it is long. Not tested by me. |
| Jeremy Thomas | https://jgthms.com/ | Lists client companies with detailed case studies of the challenge, solution and reasoning (Scrimba roundup; not opened). | Low novelty. It is the clarity benchmark for the Projects scene. |

Gap: I found no named 2023 to 2026 personal developer site where a video-animated avatar speaks beside the content, so I could not find a direct precedent for William's hero. Closest are 6G Studio (3D avatar) and Peter Oravec (pixel character). That is a reason to prototype and test it, not a reason to avoid it.

## 4. What doesn't work

- Making people sit through an intro before the work. One guide calls forcing a recruiter through an intro animation before the work history "arrogance"; a recruiter-focused commenter says slow animations frustrate. Opinion, but consistent. — https://emergent.sh/learn/portfolio-website-mistakes (from search summary; vendor blog)
- Scroll-jacking. NN/g found it threatens "user control, discoverability, attention, efficiency, and task success"; task-focused users (which is what a recruiter is) were much less tolerant; "excessively lengthy" scrolljacks made participants think it was a bug; mobile and hidden navigation made it worse; overall "more user pain than benefits". — https://www.nngroup.com/articles/scrolljacking-101/
- Parallax. NN/g says even subtler modern parallax produces many of the old problems and users often respond unfavourably. — https://www.nngroup.com/articles/parallax-usability/ (from search summary)
- Hiding the work inside a game or scene. Usability was the lowest-scoring category on a game-style developer portfolio (see Oravec above). — https://www.awwwards.com/sites/peteroravec-com-portfolio
- Over-engineering. One hiring commenter rejected candidates whose sites were "overengineered" with "inappropriate technology". Anecdotal. — https://dev.to/profydev/this-survey-among-60-hiring-managers-reveals-don-t-waste-your-time-on-a-react-portfolio-website-17ge
- Slow load and unreadable or inaccessible novelty. Sources list slow carousels and heavy hero images, and sites unusable to people with visual impairments or slow connections. Vendor and opinion content; figures unverified. — https://emergent.sh/learn/portfolio-website-mistakes
- Tutorial-clone projects and long unprioritised project lists. — https://scrimba.com/articles/how-to-build-a-web-developer-portfolio-that-gets-you-hired
- Vague claims. The recurring advice is to give role, outcome and numbers rather than adjectives. William's own list of "personal attributes" in `lib/site.ts` (team player, excellent communicator, self-starter and so on) is exactly the kind of unprovable line to leave out or replace with a project fact. — https://soltech.net/what-do-hiring-managers-actually-look-for-in-a-github-portfolio/ (principle); the attribute list is in `lib/site.ts`
- Generic AI-looking pages. I found no study. This one is the client's own banned list; the practical test is whether the page could belong to anyone (stock gradients, sparkle icons, identical hero template). Treat as a design judgement, not evidence.
- Chatbots without grounding. Hallucination is the known risk, so builders restrict answers to the site's content and tell the bot not to invent. — https://spin.atomicobject.com/our-websites-ai-chatbot/

## 5. AI chat and talking avatars

Evidence base is small: personal-site builder write-ups and one company report. No study of visitor annoyance was found.

Where it worked or looked useful
- Atomic Object, first 100 days: about 1,900 messages from about 170 visitors; answers judged clear and professional; about a quarter of messages described concrete project ideas; "I don't know" answers exposed gaps in the site's content. — https://spin.atomicobject.com/our-websites-ai-chatbot/
- Marvin: visitors reportedly stayed longer and wrote to the author (self-reported, no metrics). — https://dev.to/markring/my-portfolios-ai-chatbot-hates-its-job-its-the-best-career-decision-ive-made-4jel

Where it fell short
- Atomic Object: no chat converted to a qualified lead inside the bot. Of 24 chats with contact details, almost all came from employees testing or from salespeople. It captured intent but not identity. Testers tried to break it with emotional appeals and requests to rank developers. — https://spin.atomicobject.com/our-websites-ai-chatbot/
- Marvin v1: personality that withheld facts made the bot useless to a recruiter. — https://dev.to/markring/my-portfolios-ai-chatbot-hates-its-job-its-the-best-career-decision-ive-made-4jel
- Most portfolio bots are unmeasured side projects whose authors are still asking whether visitors want them. — search summary of dev.to and Peerlist posts

How to make it feel human (derived from the sources above plus the brief)
1. Ground it in the site's own facts only (`lib/site.ts`, `data.js`), and let it say "I don't know, but you can email William" instead of guessing. (Atomic Object, Marvin.)
2. Label it plainly as an automated assistant that answers from William's published information. Atomic Object added this label at the team's request. Do not present it as William himself in real time.
3. Personality in delivery, never in withholding facts (Marvin). William's own lines in `data.js` ("My code has gone where I haven't, and I'm proud of that.") are the voice to copy.
4. Start with three or four suggested questions that match what real visitors ask (process, what he has built, how he works in low-connectivity settings, how to contact him). Atomic Object's top topics support this.
5. Use the chat to navigate, but never as the only route. The five scenes must be reachable by scroll, keyboard and a visible menu without the chat.
6. Short replies. Marvin capped output at 250 tokens and found concision helped. Reasonable guideline.
7. Pilot internally and try to break it before launch (Atomic Object), including "should I hire someone else?" and questions about pay, which William should decide in advance.
8. Voice: leave off by default. Autoplay with sound is an accessibility problem (section 6).

Privacy item for the PM (not a marketing decision): chat messages typed by visitors are personal data and would go to a third-party model provider. UK GDPR applies. Needs a notice, retention rule and a PM decision before build. See also "Privacy items" in my report.

## 6. Accessibility and performance expectations

- Scroll and parallax motion can trigger vestibular symptoms. WCAG SC 2.3.3 (Level AAA) says non-essential interaction-triggered motion must be able to be switched off, and the Understanding page calls parallax "often non-essential". Movement needed to bring content into view is allowed. Aim for it even though AAA. — https://w3c.github.io/wcag/understanding/animation-from-interactions.html
- Respect `prefers-reduced-motion`. The query reads the OS setting; JavaScript-driven scroll effects need a `matchMedia` check, with the end state or a static state shown, and a listener so it updates without reload. Content must stay reachable when effects are off. — https://web.dev/learn/accessibility/motion and https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries/Using_media_queries_for_accessibility (JS and "keep content reachable" points are from secondary summaries: https://blog.openreplay.com/prefers-reduced-motion-accessible-animation/)
- Also give users their own on-page motion toggle, since OS wording differs. — https://web.dev/learn/accessibility/motion
- Autoplaying or looping video: WCAG SC 2.2.2 (Level A) requires a way to pause, stop or hide moving content that starts automatically, lasts more than five seconds and runs alongside other content. Plan for a visible pause control on the avatar video, muted by default, with a still poster. — https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
- Flashing: nothing may flash more than three times per second. — https://web.dev/learn/accessibility/motion
- Speech bubble and scene copy should be real text in the page, so screen readers and search engines get the same content as sighted visitors. A transcript or captions for any spoken avatar video is standard practice (WCAG 1.2 family); I did not fetch a source for that, so it is `unverified` here and should be checked by QA.
- Core Web Vitals "good" thresholds at the 75th percentile: Largest Contentful Paint 2.5 s or less, Interaction to Next Paint 200 ms or less, Cumulative Layout Shift 0.1 or less. Same for mobile and desktop. Page last updated 7 May 2025. — https://web.dev/articles/defining-core-web-vitals-thresholds
- Scroll-jacking and mobile: NN/g found scrolljacks last longer and cause more trouble on mobile, and users need sticky navigation to escape. Keep native scroll, sticky menu, no hijacked scroll speed. — https://www.nngroup.com/articles/scrolljacking-101/
- Contrast: 4.5:1 is the client's stated floor. All directions below use dark ink for text and use the bright colours as fills only, so a designer should verify each text and fill pair before build.

## 7. Candidate directions

All three keep the fixed constraints (light base, bright and cheerful, human, no dark default, no purple or blue gradient wash, no glass, no neon or orbs, no emoji icons, no robot or sparkle AI imagery) and the same five scenes and content. A for reference: neo-brutal stickers, thick ink outline, hard offset shadows, one big rounded panel whose whole colour sweeps by scene, Bricolage Grotesque and DM Sans, polaroid avatar.

To stay clearly different from A, each direction drops three of A's signature moves: heavy outlines, hard shadows and tilted stickers.

### Direction B: "The Field Notebook"

- Concept. William's systems replaced paper forms in places with poor connectivity (tablet data capture across 3 countries, 5,000+ paper records digitised in Perivoli). This site is the paper form, filled in. The self-taught angle shows up as handwritten notes in the margins. Nothing here claims he used a notebook; it is a metaphor for his work.
- Palette. Paper `#FBF6E9`, ink `#20242B` (text), highlighter yellow `#FFE04D`, stamp red `#D93A2B`, field green `#7ED6A5`, tape pink `#FFB3C7`. Use red for stamps and large text only, and check it against paper before using it for small text. Yellow, green and pink are fills behind ink text.
- Type. Young Serif for headings, Figtree for body, Caveat for short margin notes only (20 px or larger, decorative, never the only place a fact appears). All Google Fonts.
- Hero. Full-width ruled page with thin 1.5 px ink lines and flat shapes, no panel and no shadows. The five scenes are index tabs on the page edge (Intro, About, Projects, Skills, Contact); scrolling moves to the next page and the active tab and highlighter band change colour, rather than the whole background. Handwriting-style reveals on key lines, with a static version under reduced motion. Projects scene is a stack of filled-in form cards (client, country, what was captured, outcome) with stamped status marks ("Shipped", "Building now").
- Avatar and chat. The video avatar sits in a passport-style photo corner-taped to the page. The speech bubble is a handwritten margin note beside it using the `avatarLine` strings in `data.js`. Chat is a "Questions?" line at the foot of the page where replies are typed in as notes; when a reply refers to a scene, the page flips to that tab, and the tab menu always works without chat.
- Evidence. Personality and one consistent idea make portfolios memorable (Mailchimp roundup). A form-card Projects scene mirrors the case-study structure reviewers want (problem, approach, outcome). The effect is plain CSS and SVG, so no 3D cost, unlike Bruno Simon or Henry Heffernan. Lynn Fisher shows a regular-site concept can carry real personality without a game. Marvin shows a persona must deliver facts.
- Main risk. Notebook and handwriting looks are a common template and can read as kitsch or twee; Caveat is legible in short bursts only. Paper cream overlaps A's `#FFFDF8` base, so the ruled lines, serif and tab structure must carry the difference. Hand-drawn must not slip into the "illustrated cartoon dev" cliché.

### Direction C: "The Atlas"

- Concept. "My code has gone where I haven't, and I'm proud of that." The site is a flat illustrated map and the five scenes are stops along a route drawn as you scroll. Pins can be the places named in `lib/site.ts`: Malawi, Sierra Leone, Namibia, Zambia and Ethiopia, plus Manchester as home. `data.js` says "6 countries" but does not name all six, so William needs to confirm the list before any pin or count goes live.
- Palette. Sand `#FFF7E8`, ink `#22303C` (text and route line), sun `#FFC22E`, coral `#FF6B57`, leaf `#34C27A`, sea `#6EC9E8` (light blue fill, flat, never a gradient). Bright colours are fills behind ink text.
- Type. Gabarito for headings, Atkinson Hyperlegible for body. Both Google Fonts. Atkinson was designed for legibility, which supports the accessibility story.
- Hero. A bold flat map with simple land shapes in two or three colours and a dotted route that draws as you scroll. Scenes are map stops: Intro is Manchester, About is a "route so far" line, Projects fans out pins that open to project cards, Skills is a legend, Contact is the destination pin. Scroll stays native: the route line is tied to scroll position but never changes scroll speed or direction. On mobile the route runs vertically down the page. Under reduced motion the route is fully drawn and static.
- Avatar and chat. The video avatar lives in a round map-pin frame at the current stop, and the speech bubble is anchored to the pin. Chat is "Where would you like to go?" with suggested stops; answers move the pin along the route and show the relevant card. Menu and keyboard stop navigation always work without chat.
- Evidence. Spatial metaphors are the most memorable pattern in the table (Bruno Simon, Peter Oravec, Henry Heffernan) but those pay in clarity or load. A 2D SVG route keeps the idea and drops the 3D cost. NN/g tolerates scroll effects that are short, reveal useful information and keep normal scrolling, so the route should reveal only what each scene needs. The hero maps directly to William's actual line, which is the one thing no other developer's site has.
- Main risk. Highest of the three. (1) Maps of African countries as decoration can read as exoticising or "saviour" imagery; keep the tone about systems and ministries, name real clients as `lib/site.ts` does, no stock people, no poverty imagery. (2) Geographic accuracy and a country count that is unconfirmed. (3) Game-like sites score lowest on usability (Oravec), so the Projects scene must also be a plain list under the pins. (4) Map illustration is the most design work.

### Direction D: "The Programme Report"

- Concept. William's clients are ministries and development organisations that think in reports and numbers, and he builds the dashboards behind them. The site is a joyful annual report: one huge figure per scene, big type, bright colour blocks, no decoration without a number or a name behind it. It speaks to both audiences, since recruiters like evidence and clients like comparable scale. Numbers must keep the system-versus-William distinction (see claims to avoid).
- Palette. Warm white `#FFFEFA`, ink `#17171C` (text), tangerine `#FF7A1A`, grass `#2FB36D`, sky `#8FD3FF`, lemon `#FFE45E`, pink `#FF9EC4`. All fills behind ink text; check any accent used as text colour.
- Type. Instrument Serif for display figures and headlines, Hanken Grotesk for body and labels. Google Fonts.
- Hero. A typographic poster: one giant figure per scene (Intro: "7 years"; About: the quote; Projects: "23,000+ teachers registered"; Skills: a simple chart-style bar or dot grid of the stack groups; Contact: an invitation). The figure, the colour block behind it and one line of context change with each scene, using a short slide or counter that is static under reduced motion. Layout is an asymmetric editorial grid with flat blocks and thin rules: no outline panel, no sticker tilt, no shadows. Projects scene uses a table-like "programme index" with client, country, period and one outcome per row, expanding to the story.
- Avatar and chat. The avatar is a large round cut-out at the edge of the poster and the speech bubble is a pull-quote beside it. Chat is "Ask for the numbers" and answers with a short sentence plus a figure card that links to the project row; asking about a scene moves the poster there.
- Evidence. The strongest hiring evidence in this research is concrete outcomes on a few strong projects (Scrimba, SOLTECH, Jeremy Thomas). Atomic Object's chat logs show buyers ask about process, scope and cost, which a figures-first layout answers fast. It is the cheapest to run (type, colour and counters only), which fits Core Web Vitals and reduced motion well.
- Main risk. Numbers can overreach. Several outcomes belong to the client or the team, not to William alone, and some counts are unconfirmed ("10+ production systems", "6 countries"). A numbers-first site makes those errors very visible. It is also the closest to a conventional editorial look, so it needs real colour and warmth to stay playful, and the avatar must carry the human side or it turns corporate.

### Comparison

| | A (existing) | B Field Notebook | C Atlas | D Programme Report |
|---|---|---|---|---|
| Visual idea | Stickers, outlines, hard shadows | Paper form, ruled lines, tabs | Illustrated route map | Typographic poster, big figures |
| Scene change | Whole panel colour sweeps | Page and tab flip, highlighter band | Route draws to next stop | Figure and colour block swap |
| Avatar frame | Tilted polaroid | Taped passport photo | Round map pin | Round cut-out beside pull-quote |
| Type | Bricolage Grotesque, DM Sans | Young Serif, Figtree, Caveat | Gabarito, Atkinson Hyperlegible | Instrument Serif, Hanken Grotesk |
| Speed and complexity | Low | Low | Medium | Lowest |
| Memorability | Medium-high | Medium-high | Highest | Medium |
| Clarity for recruiters | High | High | Medium, needs plain list fallback | Highest |
| Risk | n/a | Kitsch, overlaps A cream | Imagery, accuracy, design effort | Overclaiming numbers, corporate feel |

## 8. Recommendation

Choose B as the main alternative to A. It is warm and human, tied to the field-data story, cheap to build and fast, and clearly different from A once outlines, shadows and stickers are gone. Take two ideas from the others: D's "programme index" rows for the Projects scene (that is where hiring managers look), and C's idea of a progress marker showing the five scenes. Keep C as the bold option if the client wants the most memorable hero and accepts the risk. It is the one that says the tagline literally, but needs William to confirm the countries and a plain-list fallback. Whichever is chosen, prototype the avatar plus chat on a throwaway page first; no precedent exists, so test it with two or three real recruiters.

## 9. Claims to avoid without evidence

- "Senior" is the client's chosen title. Fine as self-description, but do not add a years-by-level claim. Also check "7 years": `lib/site.ts` dates his first role to 2018, which by December 2026 is closer to 8. Ask William which is right.
- "10+ production systems" and "6 countries" (`data.js` facts) are not backed by a list in either file. The countries named in `lib/site.ts` are Malawi, Namibia, Zambia, Sierra Leone and Ethiopia. Do not show either number until confirmed.
- Do not say William "built", "led" or "delivered" a system alone. The data says "full stack developer" on TMIS, "lead developer" on Perivoli, "technical lead" on MESIP, "Android developer in a four-person team" on the Ethiopia platform, and the work was through CGA Technologies. Use the role wording from `lib/site.ts`, or "a system I helped build" as `data.js` does.
- National figures are system outcomes, not personal ones: 23,000+ teachers registered, 9,700+ exams, 3,700 recruited, 36,000+ payroll teachers, 300,000+ households. Present them as the system's results.
- "300+ schools" (the teacher-management system in `lib/site.ts` SELECTED_WORK) versus "300 primary schools" (Wi De Ya attendance) are different systems. Do not merge them, and check which one the "300+ schools" headline in `INDUSTRIES` refers to.
- "The World Bank" or "Corus International" as clients: `lib/site.ts` says World Bank-funded (TMIS, Wi De Ya) and "delivered for the World Bank" (one education system), and Corus International for the 3D app. Say "funded by" or "for" exactly as written; do not use logos or imply a direct contract.
- Cost, speed or time-saving figures beyond what is written: 3 to 5 days to hours, about 90% less developer involvement per campaign, 2 codebases into 1. Do not extend them to other projects.
- Akasi CRM: the name and period are marked TODO in `lib/site.ts` (`[PLACEHOLDER: period]` in `data.js`). Do not state a name, date or "launched" status; it is "a product I am building".
- MarketSA ended July 2026; do not write present tense.
- Anything that says the chat is "AI-powered", "smart" or "instant" without evidence of how it works, or that implies it is William speaking live. Say it answers from his published information.
- Awards, rankings, "top", "best", testimonials or "trusted by". None exist in the supplied content.
- Do not describe the avatar as a likeness produced by a named tool unless William confirms how it was made. The `public/avatar/` folder is untracked in git, so confirm the file, the permission to use it and the sound or captions.
- Personal attributes (team player, excellent communicator, self-starter and the rest) have no evidence and are generic. Leave them out or replace each with a project fact.
- Any claim of accessibility conformance ("WCAG compliant") until QA has tested it; the brief's 4.5:1 is a target.

## Suggestions to the lead (the PM decides)

1. Ask William to confirm "7 years" versus 2018 start, the six countries, and the "10+ systems" count.
2. Add a "plain list" or "skip the tour" link to every direction so scene navigation never depends on the scroll effect or the chat.
3. Raise the chat's privacy and third-party processing as a privacy item before build.
4. Prototype avatar plus chat once, with a pause control and a still poster, and check it on a mid-range phone.

## Sources

Opened by me (fetched):
- https://dev.to/profydev/this-survey-among-60-hiring-managers-reveals-don-t-waste-your-time-on-a-react-portfolio-website-17ge (checked 2026-12-11)
- https://dev.to/markring/my-portfolios-ai-chatbot-hates-its-job-its-the-best-career-decision-ive-made-4jel (checked 2026-12-11)
- https://spin.atomicobject.com/our-websites-ai-chatbot/ (checked 2026-12-11)
- https://www.nngroup.com/articles/scrolljacking-101/ (checked 2026-12-11)
- https://web.dev/learn/accessibility/motion (checked 2026-12-11)
- https://w3c.github.io/wcag/understanding/animation-from-interactions.html (checked 2026-12-11)
- https://scrimba.com/articles/web-developer-portfolio-inspiration/ (checked 2026-12-11)
- https://bruno-simon.com (checked 2026-12-11)
- https://lynnandtonic.com (checked 2026-12-11)
- https://www.joshwcomeau.com (checked 2026-12-11)
- https://brittanychiang.com (checked 2026-12-11)
- https://tympanus.net/codrops/2026/12/04/6g-studio-portfolio/ (checked 2026-12-11)
- https://www.awwwards.com/sites/peteroravec-com-portfolio (checked 2026-12-11)

Seen through search summaries only (not opened, treat as secondary or unverified):
- https://uxdesign.cc/ever-wonder-how-recruiters-look-at-your-design-portfolio-cc8dd1ecb698 (fetch returned 403)
- https://soltech.net/what-do-hiring-managers-actually-look-for-in-a-github-portfolio/
- https://scrimba.com/articles/how-to-build-a-web-developer-portfolio-that-gets-you-hired
- https://emergent.sh/learn/portfolio-website-mistakes
- https://mailchimp.com/resources/web-developer-portfolio-examples
- https://www.nngroup.com/articles/parallax-usability/
- https://blog.andyet.com/2018/01/09/case-study-lynnandtonic-refresh/
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
- https://web.dev/articles/defining-core-web-vitals-thresholds
- https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries/Using_media_queries_for_accessibility
- https://blog.openreplay.com/prefers-reduced-motion-accessible-animation/
- https://www.awwwards.com/somefolk-r-digital-goods.html
- https://henryheffernan.com (title only; popularity from Three.js forum threads)
- https://gillesvermeulen.be/ and https://iuri.is/ and https://jgthms.com/ (names and descriptions from the Scrimba roundup)

Project facts: `lib/site.ts` and `mockups/_src/data.js` in this repository.
