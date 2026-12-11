const { chromium, exe, open } = require('./lib');
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  for (const d of ['B','A','C','D']) {
    const o = await open(b, d, 'home-desktop.html', { w: 390, h: 844 }); const p = o.p;
    const r = await p.evaluate(async () => { let max = 0, frames = 0; let run = true; const loop = () => { max = Math.max(max, document.documentElement.scrollWidth - innerWidth); frames++; if (run) requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      for (const id of ['about','projects','skills','contact','intro','skills','about','contact','projects','intro']) { window.showScene(id); await new Promise(r => setTimeout(r, 900)); }
      // also scroll-driven flips
      const t=document.querySelector('.hero-track'); for (let y=0;y<t.offsetHeight;y+=40){ window.scrollTo({top:y,behavior:'instant'}); await new Promise(r=>setTimeout(r,30)); }
      run = false; return { max, frames }; });
    console.log(d, '390 flips: max scrollWidth overflow px per frame =', r.max, 'frames', r.frames);
    await o.ctx.close();
  }
  await b.close();
})();
