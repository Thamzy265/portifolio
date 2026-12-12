/* Below-hero sections for the combined options (D's structure, three featured treatments).
   Exposes window.Below. Reads window.SITE (data.js, never edited) and A's Mock helpers. */
(function () {
  const S = window.SITE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = () => window.Mock.icon;
  const COLOURS = ['var(--tang)', 'var(--pink)', 'var(--grass)', 'var(--sky)'];

  /* Real figures only. Each one is copied from a project's oneLiner or achievements in data.js.
     lead: the headline in options 1 and 2. list: achievements still listed in the body.
     strip: up to three labelled figures for option 3 (none when the project has no real number). */
  const FIG = {
    marketsa: {
      fig: { v: 'From 3–5 days to hours', cap: 'to launch a new campaign', text: true },
      list: [1, 2],
      strip: [
        { v: '300+', l: 'agents moved off desktop installs and into the browser', count: [300, '+'] },
        { v: '3–5 days to hours', l: 'to launch a new campaign', text: true },
        { v: '~90%', l: 'less developer involvement per campaign, roughly' },
      ],
      stripList: [2],
    },
    akasi: { outcome: 1, list: [0, 2] },
    tmis: {
      fig: { v: '23,000+', cap: 'teachers registered since January 2024', count: [23000, '+'] },
      list: [1, 2],
      strip: [
        { v: '23,000+', l: 'teachers registered since January 2024', count: [23000, '+'] },
        { v: '9,700+', l: 'licensing exams passed through it', count: [9700, '+'] },
        { v: '3,700', l: 'teachers recruited onto payroll', count: [3700, ''] },
      ],
      stripList: [],
    },
    '3d': { outcome: 0, list: [1] },
  };

  const period = (p) => p.period.startsWith('[') ? '' : p.period;
  const status = (s) => `<span class="sticker status ${s === 'Shipped' ? 'status--shipped' : 'status--building'}"><span class="dot" aria-hidden="true"></span>${esc(s)}</span>`;
  const tags = (p) => `<div class="tags" aria-label="Tech stack">${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
  const ask = (p) => `<button class="btn btn--ink" type="button" data-show-project="${p.id}" aria-label="Ask me about it: ${esc(p.title)}">${icon().chat}Ask me about it</button>`;
  const shot = (p) => `<div class="shot"><div class="shot-bar" aria-hidden="true"><i></i><i></i><i></i></div>${p.media.type === 'image' ? `<img src="${p.media.src}" alt="${esc(p.media.alt)}">` : `<div class="placeholder">${esc(p.media.label)}</div>`}</div>`;
  const wins = (p, idx) => idx.length ? `<ul class="wins">${idx.map((i) => `<li>${esc(p.achievements[i])}</li>`).join('')}</ul>` : '';
  const countAttr = (c) => c ? ` data-count="${c[0]}" data-suffix="${c[1]}"` : '';

  /* Option 1: one card. Status, title, figure + caption, description, tags, button; screenshot inside. */
  function card1(p, i) {
    const f = FIG[p.id];
    const lead = f.fig
      ? `<p class="fig${f.fig.text ? ' is-text' : ''}"${countAttr(f.fig.count)}>${esc(f.fig.v)}</p><p class="fig-cap">${esc(f.fig.cap)}</p>`
      : `<p class="outcome">${esc(p.achievements[f.outcome])}</p>`;
    return `<article class="card" id="project-${p.id}" style="--c:${COLOURS[i]}" aria-labelledby="p-${p.id}">
      <div class="card-main">
        <div class="card-top">${status(p.status)}<span class="period">${esc(period(p))}</span></div>
        <h3 id="p-${p.id}">${esc(p.title)}</h3>
        <div class="lead">${lead}</div>
        <p class="one">${esc(p.oneLiner)}</p>
        ${wins(p, f.list)}
        ${tags(p)}
        <div class="foot">${ask(p)}</div>
      </div>
      <div class="card-media">${shot(p)}</div>
    </article>`;
  }

  /* Option 2: the number is the headline. Paper row, thick colour band on the left. */
  function row2(p, i) {
    const f = FIG[p.id];
    const head = f.fig
      ? `<p class="hl"><span class="hl-fig${f.fig.text ? ' is-text' : ''}"${countAttr(f.fig.count)}>${esc(f.fig.v)}</span> <span class="hl-rest">${esc(f.fig.cap)}</span></p>`
      : `<p class="hl hl--sentence">${esc(p.achievements[f.outcome])}</p>`;
    return `<article class="row2" id="project-${p.id}" style="--c:${COLOURS[i]}" aria-labelledby="p-${p.id}">
      <div class="band" aria-hidden="true"></div>
      <div class="row2-main">
        <div class="row2-top"><h3 id="p-${p.id}">${esc(p.title)}</h3>${status(p.status)}<span class="period">${esc(period(p))}</span></div>
        ${head}
        <p class="one">${esc(p.oneLiner)}</p>
        ${wins(p, f.list)}
        ${tags(p)}
        <div class="foot">${ask(p)}</div>
      </div>
      <div class="row2-media">${shot(p)}</div>
    </article>`;
  }

  /* Option 3: case-study block with a stat strip (or a ticked list when there are no real figures). */
  function block3(p, i) {
    const f = FIG[p.id];
    const mid = f.strip
      ? `<div class="strip" role="group" aria-label="Key figures for ${esc(p.title)}">${f.strip.map((s) => `<p class="cell"><b class="${s.text ? 'is-text' : ''}"${countAttr(s.count)}>${esc(s.v)}</b><span>${esc(s.l)}</span></p>`).join('')}</div>`
      : `<div class="tick-panel">${wins(p, p.achievements.map((_, k) => k))}</div>`;
    const extra = f.strip ? wins(p, f.stripList) : '';
    return `<article class="block3" id="project-${p.id}" style="--c:${COLOURS[i]}" aria-labelledby="p-${p.id}">
      <header class="b3-head">
        <div><h3 id="p-${p.id}">${esc(p.title)}</h3><p class="period">${esc(period(p))}</p></div>
        ${status(p.status)}
      </header>
      <p class="b3-sum">${esc(p.oneLiner)}</p>
      ${mid}
      <div class="b3-lower">
        <div class="b3-text">${extra}${tags(p)}<div class="foot">${ask(p)}</div></div>
        <div class="b3-media">${shot(p)}</div>
      </div>
    </article>`;
  }

  const featured = (n) => {
    const fn = { 1: card1, 2: row2, 3: block3 }[n];
    const cls = { 1: 'cards', 2: 'rows2', 3: 'blocks3' }[n];
    return `<section class="bx below o${n} featured" id="work" aria-labelledby="work-h">
      <div class="wrap">
        <div class="bx-head"><h2 id="work-h">Featured work</h2><p>Four things I’m proud of. Two are live, two I’m building right now.</p></div>
        <div class="${cls}">${S.featured.map(fn).join('')}</div>
      </div></section>`;
  };

  function sections(n) {
    const b = S.bio;
    const facts = b.facts.map((f) => `<p class="stat"><b data-count="${parseInt(f.value, 10)}" data-suffix="${f.value.includes('+') ? '+' : ''}">${esc(f.value)}</b><span>${esc(f.label)}</span></p>`).join('');
    return `
      <section class="bx below o${n}" id="about" aria-labelledby="about-h">
        <div class="wrap">
          <div class="bx-head"><h2 id="about-h">About me</h2></div>
          <div class="spread">
            <figure class="pull">
              <blockquote>${esc(b.quote)}</blockquote>
              <figcaption class="who"><span><img src="${b.photo}" alt="Photo of William Nasoni"></span>${esc(b.name)}</figcaption>
            </figure>
            <div class="copy">${b.about.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
            <div class="facts">${facts}</div>
          </div>
        </div>
      </section>
      ${featured(n)}
      <section class="bx below o${n} skills" id="skills" aria-labelledby="skills-h">
        <div class="wrap">
          <div class="bx-head"><h2 id="skills-h">What I work with</h2><p>Database to API to web to mobile to deployment.</p></div>
          <div class="skill-grid">${b.skills.map((g) => `<div class="skill-group"><h3>${esc(g.group)}</h3><ul>${g.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('')}</div>
        </div>
      </section>
      <section class="bx below o${n}" id="more" aria-labelledby="more-h">
        <div class="wrap">
          <div class="bx-head"><h2 id="more-h">More work</h2><p>Client systems delivered through CGA Technologies. The code belongs to the clients, so each links to its public project page.</p></div>
          <ul class="index">${S.more.map((p, i) => `<li class="irow">
            <span class="no" aria-hidden="true">0${i + 1}</span>
            <div><h3><a href="${p.href}" target="_blank" rel="noopener" aria-label="${esc(p.title)}, project page (opens in a new tab)">${esc(p.title)}</a></h3><p class="where">${esc(p.where)}, ${esc(p.period)}</p></div>
            <div class="detail"><p class="line">${esc(p.line)}</p><div class="tags">${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>
            <span class="go" aria-hidden="true">Project page${icon().out}</span></li>`).join('')}</ul>
        </div>
      </section>
      <section class="below o${n} contact" id="contact" aria-labelledby="contact-h">
        <div class="wrap contact-grid">
          <div>
            <h2 id="contact-h">Say hi.</h2>
            <p class="intro">Have a project in mind, a role to discuss, or just want to say hi? Drop a message. I read everything.</p>
            <a class="big-email" href="mailto:${b.email}">${esc(b.email)}</a>
            <div class="links">
              <a class="btn btn--ink" href="${b.linkedin}" target="_blank" rel="noopener">${icon().li}LinkedIn</a>
              <a class="btn" href="${b.github}" target="_blank" rel="noopener">${icon().gh}GitHub</a>
              <a class="btn" href="${b.cv}" download>${icon().down}Download CV</a>
            </div>
            <p class="where">Based in ${esc(b.location)}, working with clients worldwide.</p>
          </div>
          <form class="form" onsubmit="event.preventDefault();this.querySelector('button').textContent='Sent (mockup)'">
            <div class="two">
              <div><label for="f-name">Name</label><input id="f-name" autocomplete="name" required></div>
              <div><label for="f-email">Email</label><input id="f-email" type="email" autocomplete="email" required></div>
            </div>
            <div><label for="f-msg">Message</label><textarea id="f-msg" required placeholder="Tell me about your project, timeline, or what's on your mind"></textarea></div>
            <div><button class="btn btn--ink" type="submit">${icon().send}Send message</button></div>
          </form>
        </div>
      </section>`;
  }

  /* Count-up: figures count up once, only when scrolled into view. */
  function countUps(root = document) {
    const els = [...root.querySelectorAll('[data-count]')];
    if (reduce || window.MOCK.staticAvatar) return;
    const run = (el) => {
      const to = Number(el.dataset.count), suffix = el.dataset.suffix || '', t0 = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * e).toLocaleString('en-GB') + (k < 1 ? '' : suffix);
        if (k < 1) requestAnimationFrame(tick); else el.textContent = to.toLocaleString('en-GB') + suffix;
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.4 });
    els.forEach((el) => io.observe(el));
  }

  window.Below = { sections, featured, countUps };
})();
