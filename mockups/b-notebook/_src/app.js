/* Field notebook mockup behaviour. Plain JS, no build step. */
(function () {
  const S = window.SITE;
  const MOCK = window.MOCK || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Scene tab colours (spec palette). `ink` is the text colour used on that colour. */
  const THEME = {
    intro: { hl: '#FFE04D', ink: '#1E2228' },
    about: { hl: '#7ED6A5', ink: '#1E2228' },
    projects: { hl: '#8EC5FF', ink: '#1E2228' },
    skills: { hl: '#FFB3C7', ink: '#1E2228' },
    contact: { hl: '#D63A2A', ink: '#FFFFFF' },
  };

  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const icon = {
    mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    send: I('<path d="M4 12l16-8-6 16-3-7-7-1z"/>'),
    vol: I('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>'),
    mute: I('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'),
    x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    down: I('<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>'),
    out: I('<path d="M8 16L16 8M9 8h7v7"/>'),
    chat: I('<path d="M5 18l-1.5 3L8 19.5A9 9 0 1 0 5 18z"/>'),
    gh: I('<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.5 6-6.6a5 5 0 0 0-1.4-3.6 4.6 4.6 0 0 0-.1-3.6s-1.1-.3-3.6 1.4a12.5 12.5 0 0 0-6.5 0C6 1 4.9 1.3 4.9 1.3a4.6 4.6 0 0 0-.1 3.6A5 5 0 0 0 3.4 8.5c0 5.1 3 6.3 6 6.6a3 3 0 0 0-.9 2.3V21"/>'),
    li: I('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"/>'),
    eye: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  };
  const tick = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10.5l4.2 4.6L17 4.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const arrowDown = '<svg class="arrow arrow-d" viewBox="0 0 90 70" aria-hidden="true"><path d="M8 6c30-4 62 8 66 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M60 40l14 14 10-17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const arrowSide = '<svg class="arrow arrow-m" viewBox="0 0 70 50" aria-hidden="true"><path d="M4 12c24-10 42 0 54 22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M42 30l16 6 0-17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const sceneById = (id) => S.scenes.find((s) => s.id === id);
  const allProjects = () => [...S.featured, ...S.more];
  const projectById = (id) => allProjects().find((p) => p.id === id);
  const statusTone = (s) => (s === 'Shipped' ? 'green' : 'red');
  const statusStamp = (s, cls = '') => `<span class="status ${cls}" data-ink="${statusTone(s)}">${esc(s)}</span>`;

  /* ── Avatar ── */
  const CLIPS = { sleep: 'sleep', wake: 'wake', idle: 'idle', talk: null, present: null }; // talk/present not generated yet
  const clipSrc = (name) => `../../public/avatar/${name}.mp4`;

  function avatarHTML(state = 'sleep') {
    return `
      <div class="avatar" data-state="${state}">
        <span class="tape tape-l" aria-hidden="true"></span><span class="tape tape-r" aria-hidden="true"></span>
        <div class="photo-card">
          <img class="still" src="${S.bio.avatar}" alt="Cartoon portrait of William in glasses and headphones">
          <video class="v0" muted playsinline preload="none" poster="${S.bio.avatar}" aria-hidden="true"></video>
          <video class="v1" muted playsinline preload="none" poster="${S.bio.avatar}" aria-hidden="true"></video>
        </div>
      </div>`;
  }

  /** State machine: sleep → wake → idle; present/talk return to idle; 60s quiet → sleep. */
  function makeAvatar(el, { idleTimeout = 60000, onState } = {}) {
    const vids = [$('.v0', el), $('.v1', el)];
    let front = 0;
    let state = 'sleep';
    let quietTimer;
    let pulseRaf;

    function play(name, loop) {
      if (reduce || !CLIPS[name]) {
        vids.forEach((v) => v.classList.remove('show'));
        return Promise.resolve();
      }
      const back = vids[1 - front];
      return new Promise((resolve) => {
        back.loop = loop;
        back.src = clipSrc(CLIPS[name]);
        back.currentTime = 0;
        const go = () => {
          back.play().catch(() => {});
          back.classList.add('show');
          vids[front].classList.remove('show');
          front = 1 - front;
          resolve();
        };
        back.addEventListener('canplay', go, { once: true });
        back.addEventListener('error', () => resolve(), { once: true });
        back.load();
      });
    }
    function onEnded(fn) {
      const v = vids[front];
      if (!CLIPS[state] || reduce) return setTimeout(fn, 1600);
      v.addEventListener('ended', fn, { once: true });
    }
    function set(next) {
      state = next;
      el.dataset.state = next;
      onState && onState(next);
    }
    function armQuiet() {
      clearTimeout(quietTimer);
      quietTimer = setTimeout(() => { stopPulse(); set('sleep'); play('sleep', true); }, idleTimeout);
    }
    function wake() {
      armQuiet();
      if (state !== 'sleep') return Promise.resolve();
      set('wake');
      return play('wake', false).then(() => new Promise((r) => onEnded(() => { set('idle'); play('idle', true); r(); })));
    }
    function present() {
      armQuiet();
      return wake().then(() => {
        set('present');
        play('present', false);
        onEnded(() => { if (state === 'present') { set('idle'); play('idle', true); } });
      });
    }
    function startPulse() {
      const t0 = performance.now();
      const tick = (t) => {
        const v = Math.abs(Math.sin((t - t0) / 90) * Math.sin((t - t0) / 230));
        el.style.setProperty('--pulse', (2 + v * 8).toFixed(1) + 'px');
        pulseRaf = requestAnimationFrame(tick);
      };
      if (!reduce) pulseRaf = requestAnimationFrame(tick);
    }
    function stopPulse() { cancelAnimationFrame(pulseRaf); el.style.setProperty('--pulse', '0px'); }
    function talk() {
      armQuiet();
      return wake().then(() => { set('talk'); play('talk', true); startPulse(); });
    }
    function stopTalk() {
      stopPulse();
      if (state === 'talk') { set('idle'); play('idle', true); }
      armQuiet();
    }
    function force(s) {
      clearTimeout(quietTimer);
      set(s);
      if (s === 'talk') startPulse(); else stopPulse();
      play(s, s !== 'wake');
    }
    if (!MOCK.staticAvatar) play('sleep', true);
    return { wake, present, talk, stopTalk, force, get state() { return state; } };
  }

  /* ── Chat ── */
  const CHIPS = [
    { q: 'Tell me about you', k: 'about' },
    { q: 'What have you built?', k: 'projects' },
    { q: 'How do I reach you?', k: 'contact' },
  ];

  function chatHTML(state = 'open') {
    const b = S.bio;
    return `
    <div class="chat-dock" data-state="${state}">
      <button class="chat-launcher" type="button" aria-expanded="${state !== 'closed'}" aria-controls="chat-panel">
        <span class="chat-face"><img src="${b.avatar}" alt=""></span>
        <span class="l-text"><strong>Questions?</strong><span>Ask me anything about my work</span></span>
        <span class="l-go" aria-hidden="true">${icon.chat}</span>
      </button>
      <section class="chat" id="chat-panel" aria-label="Chat with William">
        <span class="binder" aria-hidden="true"></span>
        <header class="chat-head">
          <div class="chat-title"><strong>Questions?</strong><span>Answers from my CV and projects</span></div>
          <button class="voice-toggle" type="button" aria-pressed="true">${icon.vol}<span>Voice on</span></button>
          <button class="icon-btn close-btn" type="button" aria-label="Close chat">${icon.x}</button>
        </header>
        <div class="chat-log" role="log" aria-live="polite">
          <div class="msg bot">Hi, I'm William. Well, a talking version of me. Ask about my work, my skills, or how to get in touch.</div>
        </div>
        <div class="speaking" role="status" hidden><span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span>Speaking</span><button class="stop" type="button">Stop</button></div>
        <div class="listening" role="status" hidden>${icon.mic}<span>Listening… <em class="partial"></em></span></div>
        <div class="chips" role="group" aria-label="Suggested questions">${CHIPS.map((c) => `<button class="chip" type="button" data-k="${c.k}"><span class="box" aria-hidden="true">${tick}</span><span class="chip-t">${esc(c.q)}</span></button>`).join('')}</div>
        <form class="chat-form">
          <div class="chat-input-wrap">
            <label class="sr-only" for="chat-input">Your message</label>
            <input class="chat-input" id="chat-input" name="q" maxlength="500" autocomplete="off" placeholder="Write a question here">
            <span class="count" aria-hidden="true"></span>
          </div>
          <button class="mic" type="button" aria-pressed="false" aria-label="Hold to talk">${icon.mic}</button>
          <button class="send" type="submit" aria-label="Send">${icon.send}</button>
        </form>
      </section>
    </div>`;
  }

  // Canned replies built only from SITE data. The real ones come from the model.
  function reply(text) {
    const t = text.toLowerCase();
    const b = S.bio;
    const has = (...w) => w.some((x) => t.includes(x));
    if (has('reach', 'contact', 'email', 'hire', 'touch', 'linkedin'))
      return { a: `Email me at ${b.email}, or find me on LinkedIn. I read everything.`, tools: [['show_scene', 'contact']] };
    if (has('marketsa', 'call cent', 'call-cent'))
      return { a: 'At MarketSA I moved a 300+ agent call centre off desktop installs and into the browser. Campaign launches went from 3–5 days to hours.', tools: [['show_project', 'marketsa']] };
    if (has('akasi', 'crm', 'product'))
      return { a: 'Akasi CRM is my own product: one platform that runs any number of call-centre campaigns from configuration. I’m building it now.', tools: [['show_project', 'akasi']] };
    if (has('tmis', 'teacher', 'sierra'))
      return { a: 'TMIS is Sierra Leone’s national teacher platform. 23,000+ teachers are registered on it, and 3,700 were recruited onto payroll through it.', tools: [['show_project', 'tmis']] };
    if (has('flutter', '3d', 'mobile app'))
      return { a: 'I’m leading the Flutter rebuild of CGA’s 3D app, merging the Android and iOS codebases into one.', tools: [['show_project', '3d']] };
    if (has('built', 'project', 'work', 'portfolio'))
      return { a: 'Lately: a browser-based campaign platform for a 300+ agent call centre, my own product Akasi CRM, and a national teacher system in Sierra Leone. Want the story behind one?', tools: [['show_scene', 'projects']] };
    if (has('skill', 'stack', 'tech', 'language', 'framework'))
      return { a: 'Full stack plus mobile: Angular, React and Vue on the front, Node.js, Laravel and ASP.NET behind them, Flutter for mobile, and Docker, CI/CD and AWS to ship it.', tools: [['show_scene', 'skills']] };
    if (has('about', 'you', 'who', 'yourself', 'background'))
      return { a: 'I’m a self-taught Senior Full Stack & Mobile Developer in Manchester. What started as a joke became 7 years of production systems for the World Bank, Corus International and governments across Africa.', tools: [['show_scene', 'about']] };
    return { a: `I don’t know that one, and I’d rather not guess. Email me at ${b.email} and I’ll answer properly.`, tools: [] };
  }

  function wireChat(dock, api) {
    const log = $('.chat-log', dock);
    const input = $('.chat-input', dock);
    const count = $('.count', dock);
    const mic = $('.mic', dock);
    const speaking = $('.speaking', dock);
    const listening = $('.listening', dock);
    const voice = $('.voice-toggle', dock);
    let typingTimer;
    let voiceOn = true;
    const setState = (s) => { dock.dataset.state = s; $('.chat-launcher', dock).setAttribute('aria-expanded', s !== 'closed'); };

    $('.chat-launcher', dock).addEventListener('click', () => { setState('open'); api.avatar && api.avatar.wake(); setTimeout(() => input.focus(), 50); });
    $('.close-btn', dock).addEventListener('click', () => { setState('closed'); $('.chat-launcher', dock).focus(); });
    voice.addEventListener('click', () => {
      voiceOn = !voiceOn;
      voice.setAttribute('aria-pressed', voiceOn);
      voice.innerHTML = `${voiceOn ? icon.vol : icon.mute}<span>Voice ${voiceOn ? 'on' : 'off'}</span>`;
    });
    input.addEventListener('input', () => { const n = input.value.length; count.textContent = n > 400 ? `${n}/500` : ''; });

    function add(cls, html) {
      const d = document.createElement('div');
      d.className = cls;
      d.innerHTML = html;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      return d;
    }
    function stopSpeaking() {
      clearInterval(typingTimer);
      speaking.hidden = true;
      if (dock.dataset.state === 'speaking') setState('open');
      api.avatar && api.avatar.stopTalk();
    }
    $('.stop', speaking).addEventListener('click', stopSpeaking);

    function ask(q) {
      if (!q.trim()) return;
      setState('open');
      add('msg me', esc(q.slice(0, 500)));
      const typing = add('msg bot typing', '<i></i><i></i><i></i>');
      typing.setAttribute('aria-label', 'Typing');
      const r = reply(q);
      setTimeout(() => {
        typing.remove();
        r.tools.forEach(([fn, id]) => {
          const label = fn === 'show_scene' ? sceneById(id).label : projectById(id).title;
          add('tool-note', `${icon.eye}<span>Showing ${esc(label)}</span>`);
          if (fn === 'show_scene') api.showScene && api.showScene(id, { from: 'ai' });
          else api.showProject && api.showProject(id, { from: 'ai' });
        });
        const m = add('msg bot pop', '');
        const words = r.a.split(' ');
        let i = 0;
        if (voiceOn) { setState('speaking'); speaking.hidden = false; api.avatar && api.avatar.talk(); }
        typingTimer = setInterval(() => {
          m.textContent = words.slice(0, ++i).join(' ');
          log.scrollTop = log.scrollHeight;
          if (i >= words.length) { clearInterval(typingTimer); setTimeout(stopSpeaking, voiceOn ? 900 : 0); }
        }, voiceOn ? 140 : 45);
      }, 650);
    }
    $$('.chip', dock).forEach((c) => c.addEventListener('click', () => { c.classList.add('ticked'); ask($('.chip-t', c).textContent); }));
    $('.chat-form', dock).addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; count.textContent = ''; });

    // Hold to talk (pointer); Space/Enter toggles for keyboard users. Transcript is simulated.
    const fake = 'How do I reach you?';
    let listenTimer;
    let listening_ = false;
    function startListen() {
      if (listening_) return;
      listening_ = true;
      api.avatar && api.avatar.wake();
      setState('listening');
      mic.setAttribute('aria-pressed', 'true');
      mic.setAttribute('aria-label', 'Release to send');
      listening.hidden = false;
      const p = $('.partial', listening);
      p.textContent = '';
      let i = 0;
      listenTimer = setInterval(() => { p.textContent = fake.slice(0, (i += 2)); }, 70);
    }
    function endListen() {
      if (!listening_) return;
      listening_ = false;
      clearInterval(listenTimer);
      mic.setAttribute('aria-pressed', 'false');
      mic.setAttribute('aria-label', 'Hold to talk');
      listening.hidden = true;
      ask(fake);
    }
    mic.addEventListener('pointerdown', (e) => { e.preventDefault(); startListen(); });
    mic.addEventListener('pointerup', endListen);
    mic.addEventListener('pointerleave', endListen);
    mic.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); listening_ ? endListen() : startListen(); } });

    return { ask, setState, startListen };
  }

  /* ── Scene content (the page) ── */
  const hl = (t) => `<span class="hl">${esc(t)}</span>`;
  function sceneCopy(scene, activeProject) {
    const b = S.bio;
    const H = scene.id === 'intro' ? 'h1' : 'h2';
    let extra = '';
    let lede = `<p class="lede">${esc(scene.body)}</p>`;
    if (scene.id === 'intro') {
      lede = `<dl class="form-lines">
        <div><dt>Name:</dt><dd>${esc(b.name)}</dd></div>
        <div><dt>Role:</dt><dd>${esc(b.role)}</dd></div>
        <div><dt>Based in:</dt><dd>${esc(b.location)}</dd></div>
        <div class="notes"><dt>Notes:</dt><dd>${esc(b.summary)}</dd></div></dl>`;
      extra = `<div class="actions">
        <a class="btn btn--ink" href="#work">See my work</a>
        <a class="btn" href="#contact">Say hi</a>
        <a class="btn" href="${b.cv}" download>${icon.down}Download CV</a></div>`;
    } else if (scene.id === 'about') {
      extra = `<div class="mini-stamps">${b.facts.map((f, i) => `<span class="stamp" data-ink="${['red', 'green', 'red'][i]}" style="--rot:${[-7, 4, -3][i]}deg"><b>${esc(f.value)}</b><span>${esc(f.label)}</span></span>`).join('')}</div>`;
    } else if (scene.id === 'projects') {
      extra = `<ul class="file-list" aria-label="Featured projects">${S.featured.map((p) => `<li><button type="button" data-project="${p.id}" aria-pressed="${p.id === activeProject}"><span class="box" aria-hidden="true">${tick}</span><span class="f-t">${esc(p.title)}</span>${statusStamp(p.status, 'status--mini')}</button></li>`).join('')}</ul>`;
    } else if (scene.id === 'skills') {
      const top = ['Angular', 'React', 'Vue.js', 'Node.js', 'PHP / Laravel', 'C# / ASP.NET MVC', 'Flutter / Dart', 'Kotlin (Android)', 'PostgreSQL / MySQL', 'Docker', 'AWS', 'CI/CD pipelines'];
      extra = `<ul class="checks">${top.map((s) => `<li><span class="box" aria-hidden="true">${tick}</span>${esc(s)}</li>`).join('')}</ul>`;
    } else if (scene.id === 'contact') {
      extra = `<a class="email" href="mailto:${b.email}">${esc(b.email)}</a>
        <div class="actions">
          <a class="btn btn--ink" href="${b.linkedin}" target="_blank" rel="noopener">${icon.li}LinkedIn</a>
          <a class="btn" href="${b.github}" target="_blank" rel="noopener">${icon.gh}GitHub</a></div>`;
    }
    return `<${H} id="scene-title">${hl(scene.title)}</${H}>${lede}${extra}`;
  }

  /* ── Page ── */
  const featuredStamp = (p) => statusStamp(p.status, 'status--big');

  function pageHTML() {
    const b = S.bio;
    const first = S.scenes[0];
    return `
    <a class="skip" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="wrap">
        <a class="brand" href="#top"><span class="brand-mark"><img src="${b.avatar}" alt=""></span>${esc(b.name)}</a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
        <nav class="nav" id="site-nav" aria-label="Main">
          <a href="#about">About</a><a href="#work">Work</a><a href="#skills">Skills</a><a class="say-hi" href="#contact">Say hi</a>
        </nav>
      </div>
    </header>
    <main id="main">
      <section class="hero-track" id="top" aria-label="Introduction">
        <div class="hero-sticky">
          <div class="wrap hero-grid">
            <div class="board" style="--hl:${THEME.intro.hl};--hl-ink:${THEME.intro.ink}">
              <span class="clip" aria-hidden="true"></span>
              <div class="tabs" role="group" aria-label="Scenes">
                ${S.scenes.map((s, i) => `<button class="tab" type="button" data-scene="${s.id}" aria-current="${i === 0}" style="--tab:${THEME[s.id].hl};--tab-ink:${THEME[s.id].ink}"><span>${esc(s.label)}</span></button>`).join('')}
              </div>
              <div class="sheet">
                <div class="scene-body">
                  <div class="scene-copy" aria-live="polite">${sceneCopy(first)}</div>
                  <div class="avatar-stage">
                    <p class="note" role="status">${esc(first.avatarLine)}</p>
                    ${arrowDown}${arrowSide}
                    ${avatarHTML('sleep')}
                  </div>
                </div>
              </div>
            </div>
            ${chatHTML(MOCK.chatState || (innerWidth > 1100 ? 'open' : 'closed'))}
          </div>
        </div>
      </section>

      <section class="section" id="about" aria-labelledby="about-h">
        <div class="wrap about-grid">
          <div class="report">
            <div class="section-head"><h2 id="about-h"><span class="hl hl--green">About me</span></h2></div>
            ${b.about.map((p) => `<p>${esc(p)}</p>`).join('')}
            <p class="margin-note">“${esc(b.quote)}”</p>
          </div>
          <div class="report-side">
            <figure class="polaroid"><span class="tape tape-l" aria-hidden="true"></span><span class="tape tape-r" aria-hidden="true"></span><img src="${b.photo}" alt="Photo of William Nasoni"></figure>
            <div class="stamps">${b.facts.map((f, i) => `<p class="stamp stamp--big" data-ink="${['red', 'green', 'red'][i]}" style="--rot:${[-8, 5, -4][i]}deg"><b>${esc(f.value)}</b><span>${esc(f.label)}</span></p>`).join('')}</div>
          </div>
        </div>
      </section>

      <section class="section featured" id="work" aria-labelledby="work-h">
        <div class="wrap">
          <div class="section-head"><h2 id="work-h"><span class="hl hl--sky">Featured work</span></h2><p>Four things I’m proud of. Two are live, two I’m building right now.</p></div>
          <div class="proj-grid">
            ${S.featured.map((p, i) => `
            <article class="proj" id="project-${p.id}" style="--tilt:${[-0.7, 0.6, 0.5, -0.5][i]}deg" aria-labelledby="p-${p.id}">
              ${featuredStamp(p)}
              <div class="proj-media">
                <span class="paperclip" aria-hidden="true"></span>
                ${p.media.type === 'image' ? `<img src="${p.media.src}" alt="${esc(p.media.alt)}">` : `<div class="placeholder">${esc(p.media.label)}</div>`}
              </div>
              <div class="proj-body">
                <h3 id="p-${p.id}">${esc(p.title)}</h3>
                <p class="one">${esc(p.oneLiner)}</p>
                <dl class="meta"><div><dt>Period:</dt><dd>${esc(p.period)}</dd></div><div><dt>Stack:</dt><dd>${p.tech.map(esc).join(', ')}</dd></div></dl>
                <ul class="wins">${p.achievements.map((a) => `<li><span class="box" aria-hidden="true">${tick}</span>${esc(a)}</li>`).join('')}</ul>
                <button class="btn" type="button" data-show-project="${p.id}" aria-label="Ask me about it: ${esc(p.title)}">${icon.chat}Ask me about it</button>
              </div>
            </article>`).join('')}
          </div>
        </div>
      </section>

      <section class="section skills" id="skills" aria-labelledby="skills-h">
        <div class="wrap">
          <div class="section-head"><h2 id="skills-h"><span class="hl hl--pink">What I work with</span></h2><p>Database to API to web to mobile to deployment.</p></div>
          <div class="skills-board">
            ${b.skills.map((g) => `<div class="skill-group"><h3>${esc(g.group)}</h3><ul class="checks">${g.items.map((s) => `<li><span class="box" aria-hidden="true">${tick}</span>${esc(s)}</li>`).join('')}</ul></div>`).join('')}
          </div>
        </div>
      </section>

      <section class="section" id="more" aria-labelledby="more-h">
        <div class="wrap">
          <div class="section-head"><h2 id="more-h"><span class="hl hl--yellow">More work</span></h2><p>Client systems delivered through CGA Technologies. The code belongs to the clients, so each links to its public project page.</p></div>
          <ul class="cards">
            ${S.more.map((p, i) => `<li class="card" style="--tilt:${[-0.8, 0.5, -0.4][i]}deg">
              <h3>${esc(p.title)}</h3>
              <p class="where">${esc(p.where)}, ${esc(p.period)}</p>
              <p>${esc(p.line)}</p>
              <p class="stack">${p.tech.map(esc).join(', ')}</p>
              <a class="btn" href="${p.href}" target="_blank" rel="noopener" aria-label="Project page: ${esc(p.title)}">Project page${icon.out}</a></li>`).join('')}
          </ul>
          <a class="btn btn--ink more-all" href="/projects">See every project</a>
        </div>
      </section>

      <section class="section contact-band" id="contact" aria-labelledby="contact-h">
        <div class="wrap">
          <div class="slip">
            <div class="slip-main">
              <h2 id="contact-h"><span class="hl hl--red">Say hi.</span></h2>
              <p class="slip-lede">Have a project in mind, a role to discuss, or just want to say hi? Drop a message. I read everything.</p>
              <a class="big-email" href="mailto:${b.email}">${esc(b.email)}</a>
              <div class="row">
                <a class="btn btn--ink" href="${b.linkedin}" target="_blank" rel="noopener">${icon.li}LinkedIn</a>
                <a class="btn" href="${b.github}" target="_blank" rel="noopener">${icon.gh}GitHub</a>
                <a class="btn" href="${b.cv}" download>${icon.down}Download CV</a>
              </div>
              <p class="where">Based in ${esc(b.location)}, working with clients worldwide.</p>
            </div>
            <form class="form" onsubmit="event.preventDefault();this.querySelector('button').textContent='Sent (mockup)'">
              <div><label for="f-name">Name</label><input id="f-name" autocomplete="name" required></div>
              <div><label for="f-email">Email</label><input id="f-email" type="email" autocomplete="email" required></div>
              <div><label for="f-msg">Message</label><textarea id="f-msg" required rows="4" placeholder="Tell me about your project, timeline, or what's on your mind"></textarea></div>
              <div><button class="btn btn--ink" type="submit">${icon.send}Send message</button></div>
            </form>
          </div>
        </div>
      </section>
    </main>
    <footer class="site-footer">
      <div class="wrap">
        <span>© 2026 ${esc(b.name)}</span>
        <nav aria-label="Footer"><a href="/projects">All projects</a><a href="${b.github}">GitHub</a><a href="${b.linkedin}">LinkedIn</a></nav>
      </div>
    </footer>`;
  }

  /* ── Page behaviour ── */
  function initPage(root) {
    root.innerHTML = pageHTML();
    document.documentElement.classList.add('js');
    if (MOCK.heroOnly) document.documentElement.classList.add('hero-only');

    const board = $('.board');
    const sheet = $('.sheet');
    const copy = $('.scene-copy');
    const note = $('.note');
    const track = $('.hero-track');
    const avatarEl = $('.avatar');
    const avatar = makeAvatar(avatarEl, { idleTimeout: MOCK.idleTimeout || 60000 });
    let current = 'intro';
    let activeProject = null;
    let suppressScroll = 0;
    let flipTimer;

    function say(line) {
      note.hidden = false;
      note.textContent = line;
      note.classList.remove('pop');
      void note.offsetWidth;
      note.classList.add('pop');
    }

    function setTheme(scene) {
      board.style.setProperty('--hl', THEME[scene.id].hl);
      board.style.setProperty('--hl-ink', THEME[scene.id].ink);
      board.style.setProperty('--hl-h', scene.id === 'contact' ? '100%' : '68%');
    }

    // Flip the clipboard page up on its clip, swap the content, drop the next page in.
    function flipTo(scene) {
      clearTimeout(flipTimer);
      setTheme(scene);
      const swap = () => {
        copy.innerHTML = sceneCopy(scene, activeProject);
        wireScene();
        sheet.classList.remove('flip-out');
        sheet.classList.remove('flip-in');
        void sheet.offsetWidth;
        if (!reduce) sheet.classList.add('flip-in');
      };
      if (reduce) return swap();
      sheet.classList.remove('flip-in');
      sheet.classList.add('flip-out');
      flipTimer = setTimeout(swap, 210);
    }

    function showScene(id, { from = 'scroll', silent = false } = {}) {
      const scene = sceneById(id);
      if (!scene) return;
      if (from !== 'scroll') scrollToScene(id);
      if (id === current && from === 'scroll') return;
      const changed = id !== current;
      current = id;
      $$('.tab').forEach((p) => p.setAttribute('aria-current', p.dataset.scene === id));
      if (changed) flipTo(scene);
      if (!silent) { avatar.present(); say(scene.avatarLine); }
    }

    function showProject(id, { from = 'click' } = {}) {
      const p = projectById(id);
      if (!p) return;
      activeProject = S.featured.some((f) => f.id === id) ? id : null;
      if (current !== 'projects') showScene('projects', { from, silent: true });
      else $$('.file-list button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.project === id));
      avatar.present();
      say(p.avatarLine);
    }

    function scrollToScene(id) {
      if (MOCK.heroOnly) return;
      const i = S.scenes.findIndex((s) => s.id === id);
      const span = track.offsetHeight - innerHeight;
      const y = track.offsetTop + (span * (i + 0.5)) / S.scenes.length;
      suppressScroll = performance.now() + 1200;
      scrollTo({ top: Math.max(0, y - 1), behavior: reduce ? 'auto' : 'smooth' });
    }

    function wireScene() {
      $$('.file-list button', copy).forEach((b) => b.addEventListener('click', () => { avatar.wake(); showProject(b.dataset.project); }));
    }
    wireScene();

    $$('.tab').forEach((p) => p.addEventListener('click', () => { avatar.wake(); showScene(p.dataset.scene, { from: 'click' }); }));
    $$('[data-show-project]').forEach((b) => b.addEventListener('click', () => { avatar.wake(); showProject(b.dataset.showProject, { from: 'click' }); }));

    // Scroll drives scenes while the hero is pinned (native scroll, no scroll-jacking).
    let woke = false;
    addEventListener('scroll', () => {
      if (!woke && scrollY > 10) { woke = true; avatar.wake(); }
      if (MOCK.heroOnly) return;
      if (performance.now() < suppressScroll) { suppressScroll = performance.now() + 160; return; }
      const span = track.offsetHeight - innerHeight;
      const p = (scrollY - track.offsetTop) / span;
      if (p < -0.05 || p > 1.05) return;
      const i = Math.min(S.scenes.length - 1, Math.max(0, Math.floor(p * S.scenes.length)));
      showScene(S.scenes[i].id, { from: 'scroll' });
    }, { passive: true });

    // Keyboard: arrow keys move between scene tabs.
    $('.tabs').addEventListener('keydown', (e) => {
      const fwd = ['ArrowRight', 'ArrowDown'];
      if (![...fwd, 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const tabs = $$('.tab');
      const i = tabs.indexOf(document.activeElement);
      const n = tabs[(i + (fwd.includes(e.key) ? 1 : -1) + tabs.length) % tabs.length];
      n.focus(); n.click();
    });

    // Menu (mobile).
    const menuBtn = $('.menu-btn');
    const nav = $('#site-nav');
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.textContent = open ? 'Close' : 'Menu';
    });
    $$('a', nav).forEach((a) => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menu'; }));

    // Stamps thump in once when scrolled into view.
    if (!reduce && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('thump'); io.unobserve(e.target); }
      }), { threshold: 0.6 });
      $$('.stamp--big, .status--big').forEach((s) => io.observe(s));
    }

    const chat = wireChat($('.chat-dock'), { avatar, showScene, showProject });

    window.showScene = (id) => showScene(id, { from: 'api' });
    window.showProject = (id) => showProject(id, { from: 'api' });

    if (MOCK.forceScene) {
      const s = sceneById(MOCK.forceScene);
      current = s.id;
      setTheme(s);
      copy.innerHTML = sceneCopy(s);
      wireScene();
      $$('.tab').forEach((p) => p.setAttribute('aria-current', p.dataset.scene === s.id));
      say(s.avatarLine);
      avatar.force(s.id === 'intro' ? 'idle' : 'present');
    }
    return { avatar, chat, showScene, showProject };
  }

  window.Mock = { initPage, avatarHTML, makeAvatar, chatHTML, wireChat, reply, icon, esc, sceneById, projectById };
})();
