const { chromium, exe, BASE, DIRS } = require('./lib');
const SH = '/home/tama/code/portifolio/docs/qa/phase1-directions/screens';
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const mk = async (d, scene, clip, name) => { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 }); const p = await ctx.newPage(); await p.goto(BASE + DIRS[d] + 'home-desktop.html'); await p.waitForTimeout(1200); await p.evaluate((s) => window.showScene(s), scene); await p.waitForTimeout(1500); await p.screenshot({ path: `${SH}/${name}`, clip }); 
    if (d==='C') { console.log(JSON.stringify(await p.evaluate(() => { const para=[...document.querySelectorAll('.hero-sticky p')].find(x=>/engagement/.test(x.innerText)); const r=document.createRange(); const w=document.createTreeWalker(para,NodeFilter.SHOW_TEXT); let n,res=[]; while(n=w.nextNode()){ const i=n.textContent.indexOf('engagement,'); if(i>=0){ r.setStart(n,i); r.setEnd(n,i+11); const b=r.getBoundingClientRect(); res.push([b.left,b.top,b.right,b.bottom].map(Math.round)); } } const art=document.querySelector('.sign-art').getBoundingClientRect(); return { word: res, art:[art.left,art.top,art.right,art.bottom].map(Math.round), paraRight: Math.round(para.getBoundingClientRect().right) }; }))); }
    await ctx.close(); };
  await mk('C', 'intro', { x: 560, y: 570, width: 380, height: 150 }, 'c-desktop-intro-zoom-collision.png');
  await mk('D', 'projects', { x: 100, y: 340, width: 560, height: 120 }, 'd-desktop-projects-zoom-comma.png');
  await b.close();
})();
