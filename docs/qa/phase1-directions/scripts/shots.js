const { chromium, exe, BASE, DIRS, SW, open } = require('./lib');
const SH = '/home/tama/code/portifolio/docs/qa/phase1-directions/screens';
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  for (const d of ['A','B','C','D']) {
    const n = d.toLowerCase();
    for (const [vp, w, h] of [['desktop',1440,900],['mobile',390,844]]) {
      const o = await open(b, d, 'home-desktop.html', { w, h }); const p = o.p;
      await p.screenshot({ path: `${SH}/${n}-${vp}-intro.png` });
      await p.evaluate(() => window.showScene('projects')); await p.waitForTimeout(1500);
      await p.screenshot({ path: `${SH}/${n}-${vp}-projects.png` });
      await p.evaluate(() => window.showScene('intro')); await p.waitForTimeout(800);
      if (vp === 'mobile') { await p.locator('.chat-launcher').click(); await p.waitForTimeout(900); }
      await p.locator('.chip').nth(1).click(); await p.waitForTimeout(1800);
      await p.screenshot({ path: `${SH}/${n}-${vp}-chat.png` });
      if (vp === 'desktop') {
        await p.waitForTimeout(4000);
        await p.screenshot({ path: `${SH}/${n}-desktop-chat-after.png` });
        await p.evaluate(() => window.showScene('intro')); await p.waitForTimeout(800);
        await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo({top:y,behavior:'instant'}); await new Promise(r => setTimeout(r, 120)); } window.scrollTo({top:0,behavior:'instant'}); });
        await p.waitForTimeout(800);
        await p.screenshot({ path: `${SH}/${n}-desktop-full.png`, fullPage: true });
        // keyboard focus
        await p.reload(); await p.waitForTimeout(1200);
        let tabs = 0; for (; tabs < 60; tabs++) { await p.keyboard.press('Tab'); if (await p.evaluate((sw) => document.activeElement.matches(sw), SW[d])) break; }
        await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900);
        await p.screenshot({ path: `${SH}/${n}-desktop-focus-switcher.png` });
        console.log(d, 'tabs from page load to switcher', tabs + 1);
      } else {
        await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo({top:y,behavior:'instant'}); await new Promise(r => setTimeout(r, 100)); } window.scrollTo({top:0,behavior:'instant'}); });
        await p.waitForTimeout(600);
        await p.screenshot({ path: `${SH}/${n}-mobile-full.png`, fullPage: true });
      }
      await o.ctx.close();
    }
    const r = await open(b, d, 'home-desktop.html', { reduce: true });
    await r.p.evaluate(() => window.showScene('projects')); await r.p.waitForTimeout(1200);
    await r.p.screenshot({ path: `${SH}/${n}-desktop-reduced-motion.png` });
    await r.ctx.close();
  }
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('requestfailed', r => errs.push(r.url()));
  await p.goto(BASE + 'index.html'); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${SH}/index-comparison.png`, fullPage: true });
  console.log('index errors', errs, 'links', await p.evaluate(() => [...document.querySelectorAll('a')].map(a => a.getAttribute('href'))));
  await b.close();
})();
