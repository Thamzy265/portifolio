const { chromium, exe, BASE, DIRS } = require('./lib');
const SH = '/home/tama/code/portifolio/docs/qa/phase1-directions/screens';
(async () => { const b = await chromium.launch({ executablePath: exe });
 const run = async (d, scene, clip, name) => { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); await p.goto(BASE + DIRS[d] + 'home-desktop.html'); await p.waitForTimeout(1200); await p.evaluate((s) => window.showScene(s), scene); await p.waitForTimeout(1500); await p.screenshot({ path: `${SH}/${name}`, clip }); await ctx.close(); };
 await run('D','intro',{x:90,y:180,width:420,height:200},'d-desktop-intro-zoom-comma-W.png');
 await run('C','skills',{x:560,y:590,width:380,height:110},'c-desktop-skills-zoom-collision.png');
 await run('A','about',{x:100,y:190,width:600,height:160},'a-desktop-about-zoom-bubble-over-heading.png');
 await b.close(); })();
