const { chromium, exe, open } = require('./lib');
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  for (const d of ['A','B','C','D']) {
  const o = await open(b, d, 'home-desktop.html', { w: 390, h: 844 }); const p = o.p;
  let worst = 0, sx = 0;
  // scroll gradually through the hero and sample scrollWidth + attempt horizontal scroll continuously
  for (let y = 0; y < 4200; y += 60) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y); const r = await p.evaluate(() => { window.scrollTo(60, scrollY); const x = scrollX; window.scrollTo(0, scrollY); return { w: document.documentElement.scrollWidth - innerWidth, x }; }); worst = Math.max(worst, r.w); sx = Math.max(sx, r.x); await p.waitForTimeout(40); }
  console.log(d, 'worst transient overflow px', worst, 'max scrollX reachable', sx, 'overflow-x', await p.evaluate(()=>getComputedStyle(document.documentElement).overflowX+'/'+getComputedStyle(document.body).overflowX));
  await o.ctx.close(); }
  await b.close();
})();
