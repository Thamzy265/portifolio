const { chromium, exe, open, SW } = require('./lib');
const IDS = ['intro','about','projects','skills','contact'];
const cur = (p, sw) => p.evaluate((sw) => { const e=[...document.querySelectorAll(sw)].find(x=>x.getAttribute('aria-current')==='true'); return e&&e.dataset.scene; }, sw);
const bubble = (p) => p.evaluate(() => { const e=document.querySelector('.hero-sticky [role=status]'); return e ? e.innerText.replace(/\s+/g,' ').trim() : null; });
const hero = (p) => p.evaluate(() => document.querySelector('.hero-sticky').innerText.replace(/\s+/g,' ').slice(0,4000));
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const out = {};
  for (const d of ['A','B','C','D']) {
    const r = out[d] = {};
    const sw = SW[d];
    // 1: load errors on all pages, desktop and mobile
    r.load = {};
    const pages = d==='A' ? ['home-desktop.html','home-mobile.html','hero-scenes.html'] : ['home-desktop.html','home-mobile.html','hero-scenes.html'];
    for (const pg of pages) for (const [w,h] of [[1440,900],[390,844]]) {
      const o = await open(b, d, pg, { w, h });
      r.load[`${pg}@${w}`] = { errors: o.errors, failed: o.failed };
      await o.ctx.close();
    }
    // 2: scenes
    const o = await open(b, d, 'home-desktop.html');
    const p = o.p;
    r.click = {}; r.api = {}; r.scroll = {};
    for (const id of [...IDS].reverse().concat(IDS)) {} // noop
    const seen = new Set();
    for (const id of IDS) {
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await p.waitForTimeout(300);
      await p.click(`${sw}[data-scene="${id}"]`); await p.waitForTimeout(900);
      const h = await hero(p); r.click[id] = { current: await cur(p, sw), ok: (await cur(p, sw)) === id, bubble: await bubble(p) }; seen.add(h);
    }
    r.clickDistinctContent = seen.size;
    for (const id of IDS.slice().reverse()) {
      await p.evaluate((id) => window.showScene(id), id); await p.waitForTimeout(700);
      r.api[id] = { current: await cur(p, sw), ok: (await cur(p, sw)) === id };
    }
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(500);
    for (let i = 0; i < 5; i++) {
      const frac = (i + 0.5) / 5;
      await p.evaluate((frac) => { const t=document.querySelector('.hero-track'), s=document.querySelector('.hero-sticky'); const span=t.offsetHeight-s.offsetHeight; const start=t.offsetTop-(parseFloat(getComputedStyle(s).top)||0); window.scrollTo({ top: start+span*frac, behavior: 'instant' }); }, frac);
      await p.waitForTimeout(900);
      r.scroll[IDS[i]] = { current: await cur(p, sw), ok: (await cur(p, sw)) === IDS[i] };
    }
    // showProject
    r.project = {};
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(400);
    await p.evaluate(() => window.showScene('intro')); await p.waitForTimeout(500);
    const lines = [];
    for (const id of ['marketsa','akasi','tmis','3d']) {
      await p.evaluate((id) => window.showProject(id), id); await p.waitForTimeout(900);
      const bb = await bubble(p); lines.push(bb); r.project[id] = { scene: await cur(p, sw), bubble: bb };
    }
    r.projectDistinct = new Set(lines).size;
    // 3: chat chip
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(400);
    await p.evaluate(() => window.showScene('intro')); await p.waitForTimeout(500);
    r.chat = [];
    const chipN = await p.locator('.chip').count();
    for (let i = 0; i < chipN; i++) {
      await p.evaluate(() => window.showScene('intro')); await p.waitForTimeout(500);
      const before = await cur(p, sw);
      const label = (await p.locator('.chip').nth(i).innerText()).trim();
      await p.locator('.chip').nth(i).click(); await p.waitForTimeout(6000);
      const res = await p.evaluate(() => { const log=document.querySelector('#chat-panel .log, #chat-panel [role=log], .log'); const notes=[...document.querySelectorAll('.tool-note')].map(n=>n.innerText.trim()); const msgs=[...document.querySelectorAll('.msg')].map(n=>n.innerText.replace(/\s+/g,' ').slice(0,90)); return { notes, msgs }; });
      r.chat.push({ chip: label, before, after: await cur(p, sw), ...res });
      await p.screenshot({ path: `${process.env.SHOTS||'/tmp'}/__chat_${d}_${i}.png` }).catch(()=>{});
    }
    // 6 keyboard
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(400);
    await p.evaluate(() => window.showScene('intro')); await p.waitForTimeout(500);
    await p.evaluate(() => document.activeElement && document.activeElement.blur());
    let tabs = 0, hit = false;
    for (; tabs < 40; tabs++) { await p.keyboard.press('Tab'); const m = await p.evaluate((sw) => document.activeElement && document.activeElement.matches(sw), sw); if (m) { hit = true; break; } }
    r.kb = { reached: hit, tabs: tabs + 1 };
    if (hit) {
      const ring = () => p.evaluate(() => { const e=document.activeElement, cs=getComputedStyle(e); return { text: e.innerText.trim(), fv: e.matches(':focus-visible'), outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} off ${cs.outlineOffset}`, shadow: cs.boxShadow }; });
      r.kb.start = await ring();
      await p.screenshot({ path: `${process.env.SHOTS||'/tmp'}/__kb_${d}_focus.png`, clip: { x: 0, y: 0, width: 1440, height: 900 } });
      const seq = [];
      for (const k of ['ArrowRight','ArrowRight','ArrowLeft','ArrowRight','ArrowRight','ArrowRight']) { await p.keyboard.press(k); await p.waitForTimeout(500); seq.push(k + '->' + await cur(p, sw)); }
      r.kb.seq = seq; r.kb.after = await ring();
    }
    await o.ctx.close();
    // 8 reduced motion
    const ro = await open(b, d, 'home-desktop.html', { reduce: true });
    const rp = ro.p;
    await rp.evaluate(() => window.showScene('projects')); await rp.waitForTimeout(800);
    await rp.keyboard.press('Home');
    const rm = await rp.evaluate(() => { const vs=[...document.querySelectorAll('.hero-sticky video')]; return { matches: matchMedia('(prefers-reduced-motion: reduce)').matches, videos: vs.length, srcs: vs.map(v=>v.currentSrc||v.getAttribute('src')||''), paused: vs.map(v=>v.paused), vis: vs.map(v=>getComputedStyle(v).opacity+'/'+getComputedStyle(v).display), state: document.querySelector('.hero-sticky .avatar')&&document.querySelector('.hero-sticky .avatar').dataset.state, still: [...document.querySelectorAll('.hero-sticky .avatar img')].map(i=>i.getAttribute('src')+' '+i.complete+' '+getComputedStyle(i).opacity), anim: (()=>{const e=document.querySelector('.hero-sticky'); return getComputedStyle(e).animationName})() }; });
    r.reduced = rm;
    const rid = await cur(rp, sw);
    await rp.evaluate(() => window.showScene('contact')); await rp.waitForTimeout(600);
    r.reduced.sceneWorks = (await cur(rp, sw)) === 'contact';
    await rp.locator('.chip').first().click(); await rp.waitForTimeout(5000);
    r.reduced.chatNotes = await rp.evaluate(() => [...document.querySelectorAll('.tool-note')].map(n=>n.innerText.trim()));
    r.reduced.errors = ro.errors;
    await ro.ctx.close();
    // normal motion: which videos play
    const no = await open(b, d, 'home-desktop.html');
    await no.p.mouse.wheel(0, 200); await no.p.waitForTimeout(3000);
    r.normalVideo = await no.p.evaluate(() => [...document.querySelectorAll('.hero-sticky video')].map(v=>({src:(v.currentSrc||'').split('/').pop(), paused:v.paused, t:v.currentTime})));
    await no.ctx.close();
  }
  await b.close();
  require('fs').writeFileSync('func.json', JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})();
