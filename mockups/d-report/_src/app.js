/* Direction D mockup behaviour. Plain JS, no build step. Avatar state machine, reply() and chat wiring are copied from mockups/_src/app.js. */
(function () {
  const S = window.SITE;
  const MOCK = window.MOCK || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── Icons (inline SVG, stroke = currentColor) ── */
  const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const icon = {
    mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    send: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    vol: I('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>'),
    mute: I('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'),
    x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    mail: I('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>'),
    down: I('<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>'),
    out: I('<path d="M8 16L16 8M9 8h7v7"/>'),
    chat: I('<path d="M5 18l-1.5 3L8 19.5A9 9 0 1 0 5 18z"/>'),
    arrow: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    gh: I('<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.4c3-.3 6-1.5 6-6.6a5 5 0 0 0-1.4-3.6 4.6 4.6 0 0 0-.1-3.6s-1.1-.3-3.6 1.4a12.5 12.5 0 0 0-6.5 0C6 1 4.9 1.3 4.9 1.3a4.6 4.6 0 0 0-.1 3.6A5 5 0 0 0 3.4 8.5c0 5.1 3 6.3 6 6.6a3 3 0 0 0-.9 2.3V21"/>'),
    li: I('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"/>'),
    eye: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  };

  /* Colour per scene for this direction (data.js colours belong to direction A). All carry ink text. */
  const TANG = '#FF8A3D', GRASS = '#5BD68A', SKY = '#7CC8FF', LEMON = '#FFE66D', PINK = '#FF9EC7';
  const SCENE_COLOUR = { intro: LEMON, about: GRASS, projects: SKY, skills: PINK, contact: TANG };
  S.scenes.forEach((s) => { s.colour = SCENE_COLOUR[s.id]; s.ink = '#161616'; });

  const sceneById = (id) => S.scenes.find((s) => s.id === id);
  const allProjects = () => [...S.featured, ...S.more];
  const projectById = (id) => allProjects().find((p) => p.id === id);

  /* ── Count-up: figures count up once ── */
  const counted = new WeakSet();
  const fmt = (n, suffix) => n.toLocaleString('en-GB') + (suffix || '');
  function countUp(el) {
    if (!el || counted.has(el) || MOCK.staticAvatar || reduce) return;
    counted.add(el);
    const to = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const t0 = performance.now();
    const dur = 1100;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(to * e), k < 1 ? '' : suffix);
      if (k < 1) requestAnimationFrame(tick); else el.textContent = fmt(to, suffix);
    };
    requestAnimationFrame(tick);
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); } }), { threshold: 0.4 }) : null;

  /* ── Avatar ── */
  const CLIPS = { sleep: 'sleep', wake: 'wake', idle: 'idle', talk: null, present: null }; // talk/present not generated yet
  const clipSrc = (name) => `../../public/avatar/${name}.mp4`;

  /** Small state machine: sleep → wake → idle; present/talk return to idle; 60s quiet → sleep. */
  function makeAvatar(el, { idleTimeout = 60000, onState } = {}) {
    const vids = [$('.v0', el), $('.v1', el)];
    let front = 0;
    let state = 'sleep';
    let quietTimer;
    let pulseRaf;

    function play(name, loop) {
      if (reduce || !CLIPS[name]) {
        // No clip for this state yet (or reduced motion): keep the still image visible.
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
      const chip = $('.avatar-state-chip', el);
      if (chip) chip.textContent = next;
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
      // Stand-in for the Web Audio AnalyserNode: a fake volume curve.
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
      // For the states page: jump straight into a state and loop it.
      clearTimeout(quietTimer);
      set(s);
      if (s === 'talk') startPulse(); else stopPulse();
      play(s, s !== 'wake');
      if (s === 'wake') onEnded(() => { const v = vids[front]; v.currentTime = 0; v.play().catch(() => {}); });
    }
    if (!MOCK.staticAvatar) play('sleep', true);
    return { wake, present, talk, stopTalk, force, get state() { return state; } };
  }


  function avatarHTML(state = 'sleep') {
    return `
      <div class="avatar" data-state="${state}">
        <img class="still" src="${S.bio.avatar}" alt="Cartoon portrait of William in glasses and headphones">
        <video class="v0" muted playsinline preload="none" poster="${S.bio.avatar}" aria-hidden="true"></video>
        <video class="v1" muted playsinline preload="none" poster="${S.bio.avatar}" aria-hidden="true"></video>
      </div>`;
  }

  /* ── Chat: "Ask for the numbers" ── */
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
        <span><strong>Ask for the numbers</strong><span>About my work, skills or contact</span></span>
        <span class="icon-btn go" aria-hidden="true">${icon.chat}</span>
      </button>
      <section class="chat" id="chat-panel" aria-label="Chat with William: ask for the numbers">
        <header class="chat-head">
          <span class="chat-face"><img src="${b.avatar}" alt=""></span>
          <div class="chat-title"><strong>Ask for the numbers</strong><span>Answers from my CV and projects</span></div>
          <button class="voice-toggle" type="button" aria-pressed="true">${icon.vol}<span>Voice on</span></button>
          <button class="icon-btn close-btn" type="button" aria-label="Close chat">${icon.x}</button>
        </header>
        <div class="chat-log" role="log" aria-live="polite">
          <div class="msg bot">Hi, I'm William. Well, a talking version of me. Ask about my work, my skills, or how to get in touch.</div>
        </div>
        <div class="speaking" role="status" hidden><span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span>Speaking</span><button class="stop" type="button">Stop</button></div>
        <div class="listening" role="status" hidden>${icon.mic}<span>Listening… <em class="partial"></em></span></div>
        <div class="chips">${CHIPS.map((c) => `<button class="chip" type="button" data-k="${c.k}">${esc(c.q)}</button>`).join('')}</div>
        <form class="chat-form">
          <div class="chat-input-wrap">
            <label class="sr-only" for="chat-input">Your message</label>
            <input class="chat-input" id="chat-input" name="q" maxlength="500" autocomplete="off" placeholder="Type a question">
            <span class="count" aria-hidden="true"></span>
          </div>
          <button class="mic" type="button" aria-pressed="false" aria-label="Hold to talk">${icon.mic}</button>
          <button class="icon-btn send" type="submit" aria-label="Send">${icon.send}</button>
        </form>
      </section>
    </div>`;
  }

  /* Small figure card shown with some answers. Every figure is already in data.js. */
  function figureFor(r) {
    const t = r.tools[0];
    if (!t) return null;
    const key = t.join(':');
    return {
      'show_project:marketsa': { n: '300+', to: 300, suffix: '+', l: 'agent call centre, moved into the browser' },
      'show_project:tmis': { n: '23,000+', to: 23000, suffix: '+', l: 'teachers registered on TMIS' },
      'show_scene:about': { n: '7', to: 7, suffix: '', l: 'years building' },
    }[key] || null;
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

    let finishPrev = null;
    function ask(q) {
      if (!q.trim()) return;
      if (finishPrev) finishPrev(); // a new question completes the previous answer instantly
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
        const fc = figureFor(r);
        if (fc) { const card = add('figcard', `<b data-count="${fc.to}" data-suffix="${fc.suffix || ''}">${esc(fc.n)}</b><span>${esc(fc.l)}</span>`); countUp($('b', card)); }
        const words = r.a.split(' ');
        let i = 0;
        if (voiceOn) { setState('speaking'); speaking.hidden = false; api.avatar && api.avatar.talk(); }
        finishPrev = () => { clearInterval(typingTimer); m.textContent = r.a; finishPrev = null; };
        typingTimer = setInterval(() => {
          m.textContent = words.slice(0, ++i).join(' ');
          log.scrollTop = log.scrollHeight;
          if (i >= words.length) { clearInterval(typingTimer); finishPrev = null; setTimeout(stopSpeaking, voiceOn ? 900 : 0); }
        }, voiceOn ? 140 : 45);
      }, 650);
    }
    $$('.chip', dock).forEach((c) => c.addEventListener('click', () => ask(c.textContent)));
    $('.chat-form', dock).addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; count.textContent = ''; });

    // Hold to talk (pointer) — Space/Enter toggles for keyboard users. Transcript is simulated.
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


  /* ── Scene content: one big figure or line per scene ── */
  const num = (n, suffix = '', cls = 'fig') => `<span class="${cls}" data-count="${n}" data-suffix="${suffix}">${fmt(n, suffix)}</span>`;

  function sceneCopy(scene, activeProject) {
    const b = S.bio;
    const f = b.facts;
    switch (scene.id) {
      case 'intro':
        return `<h1 class="fig fig--line" id="scene-title">${esc(scene.title)}</h1>
          <p class="lede">${esc(scene.body)}</p>
          <div class="actions"><a class="btn btn--ink" href="#work">See my work</a><a class="btn" href="#contact">Say hi</a><a class="btn" href="${b.cv}" download>${icon.down}Download CV</a></div>`;
      case 'about':
        return `<h2 id="scene-title" class="scene-h"><span class="fig fig--about" data-count="7" data-suffix="">7</span><span class="sr-only"> years building</span></h2>
          <p class="cap cap--fig" aria-hidden="true">years building. Self-taught.</p>
          <p class="lede">${esc(scene.body)}</p>
          <div class="pillrow">${f.slice(1).map((x) => `<span class="stat"><b>${esc(x.value)}</b><span>${esc(x.label)}</span></span>`).join('')}</div>`;
      case 'projects':
        return `<h2 id="scene-title" class="scene-h"><span class="fig" data-count="23000" data-suffix="+">23,000+</span><span class="cap cap--fig" style="display:block">teachers registered on TMIS</span></h2>
          <p class="lede">${esc(scene.body)}</p>
          <ul class="minis">${S.featured.map((p) => `<li><button type="button" data-project="${p.id}" aria-pressed="${p.id === activeProject}">${esc(p.title.length > 30 ? shortTitle(p) : p.title)}<small>${esc(p.status)}</small></button></li>`).join('')}</ul>`;
      case 'skills': {
        const top = ['Angular', 'React', 'Vue.js', 'Node.js', 'PHP / Laravel', 'C# / ASP.NET MVC', 'Flutter / Dart', 'Kotlin (Android)', 'PostgreSQL / MySQL', 'Docker', 'AWS', 'CI/CD pipelines'];
        return `<h2 id="scene-title" class="fig fig--phrase">Full stack + mobile</h2>
          <p class="lede">${esc(scene.body)}</p>
          <div class="tags">${top.map((s) => `<span class="tag">${esc(s)}</span>`).join('')}</div>`;
      }
      default:
        return `<h2 id="scene-title" class="cap">${esc(scene.title)}</h2>
          <a class="fig fig--mail" href="mailto:${b.email}">${esc(b.email).replace("@", "<wbr>@")}</a>
          <p class="lede">${esc(scene.body)}</p>
          <div class="actions"><a class="btn btn--ink" href="${b.linkedin}" target="_blank" rel="noopener">${icon.li}LinkedIn</a><a class="btn" href="${b.github}" target="_blank" rel="noopener">${icon.gh}GitHub</a></div>`;
    }
  }
  const SHORT = { marketsa: 'MarketSA platform', akasi: 'Akasi CRM', tmis: 'TMIS', '3d': '3D field app' };
  const shortTitle = (p) => SHORT[p.id] || p.title;

  /* Hero figure for each featured project, taken from its achievements. */
  const ROW_FIG = {
    marketsa: { big: '3–5 days → hours', text: true, cap: 'New-campaign launch time' },
    akasi: { big: 'Any number', text: true, cap: 'of campaigns, run from configuration' },
    tmis: { big: '23,000+', count: [23000, '+'], cap: 'teachers registered since January 2024' },
    '3d': { big: '2 → 1', text: true, cap: 'Merging separate Android and iOS codebases into one' },
  };

  /* ── Page ── */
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
            <div class="stage">
              <div class="tabs" role="group" aria-label="Chapters">
                ${S.scenes.map((s, i) => `<button class="tab" type="button" data-scene="${s.id}" aria-current="${i === 0}" style="--tc:${s.colour}"><span class="n" aria-hidden="true">0${i + 1}</span><span>${esc(s.label)}</span></button>`).join('')}
              </div>
              <div class="block" style="--scene:${first.colour}">
                <div class="block-bg" aria-hidden="true"><div class="curtain"></div></div>
                <div class="block-body"><div class="scene-copy" aria-live="polite">${sceneCopy(first)}</div></div>
              </div>
              <div class="speaker">
                <p class="bubble" role="status">${esc(first.avatarLine)}</p>
                ${avatarHTML('sleep')}
              </div>
            </div>
            ${chatHTML(MOCK.chatState || (innerWidth > 1100 ? 'open' : 'closed'))}
          </div>
        </div>
      </section>

      <section class="section" id="about" aria-labelledby="about-h">
        <div class="wrap">
          <div class="section-head"><h2 id="about-h">About me</h2></div>
          <div class="spread">
            <figure class="pull">
              <blockquote>${esc(b.quote)}</blockquote>
              <figcaption class="who"><span><img src="${b.photo}" alt="Photo of William Nasoni"></span>${esc(b.name)}</figcaption>
            </figure>
            <div class="copy">${b.about.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
            <div class="facts">${b.facts.map((f) => `<p class="fact"><b data-count="${parseInt(f.value, 10)}" data-suffix="${f.value.includes('+') ? '+' : ''}">${esc(f.value)}</b><span>${esc(f.label)}</span></p>`).join('')}</div>
          </div>
        </div>
      </section>

      <section class="section featured" id="work" aria-labelledby="work-h">
        <div class="wrap">
          <div class="section-head"><h2 id="work-h">Featured work</h2><p>Four things I’m proud of. Two are live, two I’m building right now.</p></div>
          <div class="rows">
            ${S.featured.map((p) => { const g = ROW_FIG[p.id]; return `
            <article class="row" id="project-${p.id}" aria-labelledby="p-${p.id}">
              <div class="row-fig">
                <span class="status">${esc(p.status)}</span>
                <p class="big${g.text ? ' is-text' : ''}"${g.count ? ` data-count="${g.count[0]}" data-suffix="${g.count[1]}"` : ''}>${esc(g.big)}</p>
                <p class="big-cap">${esc(g.cap)}</p>
              </div>
              <div class="row-body">
                <div><h3 id="p-${p.id}">${esc(p.title)}</h3><p class="meta">${esc(p.period)}</p></div>
                <div class="media">${p.media.type === 'image' ? `<img src="${p.media.src}" alt="${esc(p.media.alt)}">` : `<div class="placeholder">${esc(p.media.label)}</div>`}</div>
                <p class="one">${esc(p.oneLiner)}</p>
                <ul class="wins">${p.achievements.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
                <div class="tags" aria-label="Tech stack">${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
                <div class="foot"><button class="btn btn--ink" type="button" data-show-project="${p.id}" aria-label="Ask me about it: ${esc(p.title)}">${icon.chat}Ask me about it</button></div>
              </div>
            </article>`; }).join('')}
          </div>
        </div>
      </section>

      <section class="section skills" id="skills" aria-labelledby="skills-h">
        <div class="wrap">
          <div class="section-head"><h2 id="skills-h">What I work with</h2><p>Database to API to web to mobile to deployment.</p></div>
          <div class="skill-grid">
            ${b.skills.map((g) => `<div class="skill-group"><h3>${esc(g.group)}</h3><ul>${g.items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>`).join('')}
          </div>
        </div>
      </section>

      <section class="section" id="more" aria-labelledby="more-h">
        <div class="wrap">
          <div class="section-head"><h2 id="more-h">More work</h2><p>Client systems delivered through CGA Technologies. The code belongs to the clients, so each links to its public project page.</p></div>
          <ul class="index">
            ${S.more.map((p, i) => `<li class="irow">
              <span class="no" aria-hidden="true">0${i + 1}</span>
              <div><h3><a href="${p.href}" target="_blank" rel="noopener" aria-label="${esc(p.title)}, project page (opens in a new tab)">${esc(p.title)}</a></h3><p class="where">${esc(p.where)}, ${esc(p.period)}</p></div>
              <div class="detail"><p class="line">${esc(p.line)}</p><div class="tags">${p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>
              <span class="go" aria-hidden="true">Project page${icon.out}</span></li>`).join('')}
          </ul>
        </div>
      </section>

      <section class="contact" id="contact" aria-labelledby="contact-h">
        <div class="wrap contact-grid">
          <div>
            <h2 id="contact-h">Say hi.</h2>
            <p class="intro">Have a project in mind, a role to discuss, or just want to say hi? Drop a message. I read everything.</p>
            <a class="big-email" href="mailto:${b.email}">${esc(b.email)}</a>
            <div class="links">
              <a class="btn btn--ink" href="${b.linkedin}" target="_blank" rel="noopener">${icon.li}LinkedIn</a>
              <a class="btn" href="${b.github}" target="_blank" rel="noopener">${icon.gh}GitHub</a>
              <a class="btn" href="${b.cv}" download>${icon.down}Download CV</a>
            </div>
            <p class="where">Based in ${esc(b.location)}, working with clients worldwide.</p>
          </div>
          <form class="form" onsubmit="event.preventDefault();this.querySelector('button').textContent='Sent (mockup)'">
            <div class="two">
              <div><label for="f-name">Name</label><input id="f-name" autocomplete="name" required></div>
              <div><label for="f-email">Email</label><input id="f-email" type="email" autocomplete="email" required></div>
            </div>
            <div><label for="f-msg">Message</label><textarea id="f-msg" required placeholder="Tell me about your project, timeline, or what's on your mind"></textarea></div>
            <div><button class="btn btn--ink" type="submit">${icon.send}Send message</button></div>
          </form>
        </div>
      </section>
    </main>
    <footer class="site-footer">
      <div class="wrap">
        <span>© 2026 ${esc(b.name)}</span>
        <nav aria-label="Footer"><a href="${b.github}">GitHub</a><a href="${b.linkedin}">LinkedIn</a></nav>
      </div>
    </footer>
    ${MOCK.hideRibbon ? '' : `<div class="mock-ribbon">Mockup: chat replies are scripted <button type="button" onclick="this.parentNode.remove()">Hide</button></div>`}`;
  }

  /* ── Page behaviour ── */
  function initPage(root) {
    root.innerHTML = pageHTML();
    if (MOCK.heroOnly) document.documentElement.classList.add('hero-only');

    const block = $('.block');
    const curtain = $('.curtain');
    const copy = $('.scene-copy');
    const bubble = $('.bubble');
    const track = $('.hero-track');
    const sticky = $('.hero-sticky');
    const avatar = makeAvatar($('.avatar'), { idleTimeout: MOCK.idleTimeout || 60000 });
    let current = 'intro';
    let activeProject = null;
    let suppressScroll = 0;
    let paintTimer;

    function say(line) {
      bubble.hidden = false;
      bubble.textContent = line;
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
    }

    /* The next colour block rises from below like a curtain. */
    function paint(scene) {
      clearTimeout(paintTimer);
      curtain.classList.remove('go');
      curtain.style.setProperty('--next', scene.colour);
      void curtain.offsetWidth;
      if (reduce) { block.style.setProperty('--scene', scene.colour); return; }
      curtain.classList.add('go');
      paintTimer = setTimeout(() => {
        block.style.setProperty('--scene', scene.colour);
        curtain.classList.remove('go');
      }, 740);
    }

    const seen = new Set(['intro']);
    function figures(id) {
      if (seen.has(id) || MOCK.staticAvatar || reduce) return;
      seen.add(id); // figures count up once per scene
      $$('[data-count]', copy).forEach((el) => { el.textContent = fmt(0, ''); countUp(el); });
    }

    function render(scene) {
      copy.classList.add('out');
      setTimeout(() => {
        copy.innerHTML = sceneCopy(scene, activeProject);
        copy.classList.remove('out');
        wireScene();
        figures(scene.id);
      }, reduce ? 0 : 200);
    }

    function showScene(id, { from = 'scroll', silent = false } = {}) {
      const scene = sceneById(id);
      if (!scene) return;
      if (from !== 'scroll') scrollToScene(id);
      if (id === current && from === 'scroll') return;
      const changed = id !== current;
      current = id;
      $$('.tab').forEach((p) => p.setAttribute('aria-current', p.dataset.scene === id));
      if (changed) { paint(scene); render(scene); }
      if (!silent) { avatar.present(); say(scene.avatarLine); }
    }

    function showProject(id, { from = 'click' } = {}) {
      const p = projectById(id);
      if (!p) return;
      activeProject = S.featured.some((f) => f.id === id) ? id : null;
      if (current !== 'projects') showScene('projects', { from, silent: true });
      else $$('.minis button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.project === id));
      avatar.present();
      say(p.avatarLine);
    }

    function scrollToScene(id) {
      if (MOCK.heroOnly) return;
      const i = S.scenes.findIndex((s) => s.id === id);
      const span = track.offsetHeight - sticky.offsetHeight;
      const start = track.offsetTop - (parseFloat(getComputedStyle(sticky).top) || 0);
      suppressScroll = performance.now() + 900;
      scrollTo({ top: Math.max(0, start + (span * (i + 0.5)) / S.scenes.length), behavior: reduce ? 'auto' : 'smooth' });
    }

    function wireScene() {
      $$('.minis button', copy).forEach((b) => b.addEventListener('click', () => { avatar.wake(); showProject(b.dataset.project); }));
    }
    wireScene();

    $$('.tab').forEach((p) => p.addEventListener('click', () => { avatar.wake(); showScene(p.dataset.scene, { from: 'click' }); }));
    $$('[data-show-project]').forEach((b) => b.addEventListener('click', () => { avatar.wake(); showProject(b.dataset.showProject, { from: 'click' }); }));

    // Native scroll drives the scenes while the hero is pinned.
    let woke = false;
    addEventListener('scroll', () => {
      if (!woke && scrollY > 10) { woke = true; avatar.wake(); }
      if (performance.now() < suppressScroll || MOCK.heroOnly) return;
      const span = track.offsetHeight - sticky.offsetHeight;
      const start = track.offsetTop - (parseFloat(getComputedStyle(sticky).top) || 0);
      const p = (scrollY - start) / span;
      if (p < -0.05 || p > 1.05) return;
      const i = Math.min(S.scenes.length - 1, Math.max(0, Math.floor(p * S.scenes.length)));
      showScene(S.scenes[i].id, { from: 'scroll' });
    }, { passive: true });

    // Keyboard: arrow keys move between the chapter tabs.
    $('.tabs').addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const tabs = $$('.tab');
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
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

    // Figures below the hero count up once, when they scroll into view.
    if (io && !MOCK.heroOnly) $$('main [data-count]').forEach((el) => { if (!el.closest('.hero-track')) io.observe(el); });

    const chat = wireChat($('.chat-dock'), { avatar, showScene, showProject });

    window.showScene = (id) => showScene(id, { from: 'api' });
    window.showProject = (id) => showProject(id, { from: 'api' });

    if (MOCK.forceScene) {
      const s = sceneById(MOCK.forceScene);
      current = s.id;
      block.style.setProperty('--scene', s.colour);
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
