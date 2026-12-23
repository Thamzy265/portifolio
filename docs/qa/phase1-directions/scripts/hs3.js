const { chromium, exe, open } = require('./lib');
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const o = await open(b, 'B', 'home-desktop.html', { w: 390, h: 844 }); const p = o.p;
  const r = await p.evaluate(async () => { const out = []; window.showScene('skills'); for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 50)); window.scrollTo(80, scrollY); out.push([document.documentElement.scrollWidth - innerWidth, scrollX]); window.scrollTo(0, scrollY); } return out; });
  console.log(JSON.stringify(r));
  await p.evaluate(() => window.showScene('about')); await p.waitForTimeout(120); await p.screenshot({ path: 'b-flip-mid.png' });
  await b.close();
})();
