const { chromium, exe, open } = require('./lib');
const fs = require('fs');
const src = fs.readFileSync('layout.js', 'utf8');
const body = src.slice(src.indexOf('const toScene'), src.indexOf('(async () => {'));
eval(body.replace(/const (toScene|measure)/g, 'global.$1'));
const IDS = ['intro','about','projects','skills','contact'];
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const jobs = [['C',1440,900],['C',1280,800],['C',1100,700],['A',1440,900],['A',1280,800],['A',390,844],['D',1440,900],['D',1280,800],['B',1440,900],['B',390,844],['C',390,844],['D',390,844]];
  for (const [d,w,h] of jobs) {
    const o = await open(b, d, 'home-desktop.html', { w, h }); const p = o.p;
    for (let i = 0; i < 5; i++) {
      await toScene(p, i); await p.waitForTimeout(1300);
      const m = await measure(p);
      const extra = await p.evaluate((d) => { const r = {}; const st = document.querySelector('.hero-sticky');
        if (d==='C') { const a=document.querySelector('.sign-art'); r.art = a && getComputedStyle(a).display!=='none' ? [...Object.values(a.getBoundingClientRect().toJSON()).slice(0,4)].map(Math.round) : null; }
        if (d==='A') { const bub=st.querySelector('.bubble'), h=st.querySelector('h1,h2,.scene-title'); if (bub&&h) { const rr=document.createRange(); rr.selectNodeContents(h); r.bubble=[...Object.values(bub.getBoundingClientRect().toJSON()).slice(0,4)].map(Math.round); r.headRects=[...rr.getClientRects()].map(x=>[x.left,x.top,x.right,x.bottom].map(Math.round)); }
          const pills=[...document.querySelectorAll('.pill')].map(x=>x.getBoundingClientRect()); r.pillMaxRight=Math.round(Math.max(...pills.map(x=>x.right))); r.pillsOverflow=(()=>{const c=document.querySelector('.pills'); return c.scrollWidth-c.clientWidth})();
          const rib=[...document.querySelectorAll('body *')].find(e=>/Mockup: chat replies/.test(e.textContent)&&e.children.length<4&&getComputedStyle(e).position==='fixed'); const cp=document.querySelector('.chat'); if (rib&&cp) { const a=rib.getBoundingClientRect(), c=cp.getBoundingClientRect(); r.ribbon=[a.left,a.top,a.right,a.bottom].map(Math.round); r.chatPanel=[c.left,c.top,c.right,c.bottom].map(Math.round); r.ribbonOverlapsPanel = !(a.right<=c.left||a.left>=c.right||a.bottom<=c.top||a.top>=c.bottom); } }
        return r; }, d);
      console.log(d, w+'x'+h, IDS[i], 'hscroll', m.hscroll, 'cut', m.cut.length, m.cut.slice(0,2).join('|'), 'overlap', m.overlap.length, m.overlap.slice(0,2).join('|'), d==='C'?'decorTextOverlap '+m.decor.length+' '+m.decor.slice(0,3).join('|'):'', JSON.stringify(extra));
      await p.screenshot({ path: `after/${d.toLowerCase()}-${w}x${h}-${IDS[i]}.png` });
    }
    await o.ctx.close();
  }
  await b.close();
})();
