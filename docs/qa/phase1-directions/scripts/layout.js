const { chromium, exe, open, SW } = require('./lib');
const fs = require('fs');
const SH = '/home/tama/code/portifolio/docs/qa/phase1-directions/screens';
const IDS = ['intro','about','projects','skills','contact'];
const toScene = (p, i) => p.evaluate((frac) => { const t=document.querySelector('.hero-track'), s=document.querySelector('.hero-sticky'); const span=t.offsetHeight-s.offsetHeight; const start=t.offsetTop-(parseFloat(getComputedStyle(s).top)||0); window.scrollTo({ top: start+span*frac, behavior: 'instant' }); }, (i+0.5)/5);
const measure = (p) => p.evaluate(() => {
  const W = innerWidth, H = innerHeight, res = { hscroll: document.documentElement.scrollWidth - W, cut: [], clip: [], overlap: [], decor: [] };
  const sticky = document.querySelector('.hero-sticky');
  const sr = sticky.getBoundingClientRect(); res.sticky = { top: Math.round(sr.top), bottom: Math.round(sr.bottom), h: Math.round(sr.height), vh: H, scrollOverflow: sticky.scrollHeight - sticky.clientHeight };
  const vis = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0) return false; } return true; };
  const inClosedChat = (e) => { const c = e.closest('#chat-panel, .chat-dock'); if (!c) return false; return false; };
  const textRects = [];
  const walker = document.createTreeWalker(sticky, NodeFilter.SHOW_TEXT);
  let n; while ((n = walker.nextNode())) {
    if (!n.textContent.trim()) continue; const el = n.parentElement; if (!vis(el)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) { if (r.width < 1 || r.height < 1) continue; textRects.push({ el, r, t: n.textContent.trim().slice(0, 30) }); }
  }
  for (const { el, r, t } of textRects) {
    if (r.bottom > H + 1 || r.right > W + 1 || r.left < -1 || r.top < -1) res.cut.push(`${t} @${Math.round(r.left)},${Math.round(r.top)}-${Math.round(r.right)},${Math.round(r.bottom)}`);
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      if (r.bottom > ar.bottom + 1.5 || r.right > ar.right + 1.5 || r.top < ar.top - 1.5 || r.left < ar.left - 1.5) { if (!(cs.overflowY === 'auto' || cs.overflowY === 'scroll') ) res.clip.push(`${t} clipped by ${a.className.toString().slice(0,30)}`); }
    }
  }
  // text vs text overlap
  for (let i = 0; i < textRects.length; i++) for (let j = i + 1; j < textRects.length; j++) {
    const A = textRects[i], B = textRects[j]; if (A.el === B.el) continue;
    const ox = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), oy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
    if (ox > 2 && oy > 3) res.overlap.push(`"${A.t}" x "${B.t}" ${Math.round(ox)}x${Math.round(oy)}`);
  }
  // text vs aria-hidden / decorative elements (non-ancestor)
  const decos = [...sticky.querySelectorAll('[aria-hidden="true"], svg, .deco, [class*="deco"], [class*="tape"], [class*="art"]')].filter(vis);
  for (const d of decos) { if (d.matches('video,img,.avatar *')) continue; const dr = d.getBoundingClientRect(); if (dr.width < 4 || dr.height < 4) continue;
    for (const { el, r, t } of textRects) { if (d.contains(el) || el.contains(d)) continue;
      const ox = Math.min(dr.right, r.right) - Math.max(dr.left, r.left), oy = Math.min(dr.bottom, r.bottom) - Math.max(dr.top, r.top);
      if (ox > 2 && oy > 3) res.decor.push(`"${t}" x ${d.tagName}.${(d.className.baseVal||d.className).toString().slice(0,24)} ${Math.round(ox)}x${Math.round(oy)}`); } }
  // non-text controls/images beyond viewport
  for (const e of sticky.querySelectorAll('button, img, .avatar, input')) { if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (r.width<2) continue; if (r.bottom > H + 1 || r.right > W + 1 || r.left < -1) res.cut.push(`[${e.tagName}.${e.className.toString().slice(0,20)}] ${Math.round(r.left)},${Math.round(r.top)}-${Math.round(r.right)},${Math.round(r.bottom)}`); }
  return res;
});
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const out = {};
  for (const d of ['A','B','C','D']) {
    const lc = d.toLowerCase(); out[d] = {};
    for (const [vp, w, h] of [['mobile', 390, 844], ['desktop', 1440, 900]]) {
      const o = await open(b, d, 'home-desktop.html', { w, h }); const p = o.p;
      out[d][vp] = {};
      for (let i = 0; i < 5; i++) {
        await toScene(p, i); await p.waitForTimeout(1300);
        const m = await measure(p); out[d][vp][IDS[i]] = m;
        await p.screenshot({ path: `${SH}/${lc}-${vp}-scene-${IDS[i]}.png` });
      }
      // full-page horizontal scroll check scrolling down
      const hs = [];
      for (let y = 0; y < 12000; y += 700) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(80); hs.push(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); }
      out[d][vp].maxHScrollDown = Math.max(...hs);
      await o.ctx.close();
    }
    // mobile phone-frame page
    const o = await open(b, d, 'home-mobile.html', { w: 1440, h: 900 });
    out[d].mobileFrame = { frames: await o.p.evaluate(() => document.querySelectorAll('iframe').length) };
    await o.ctx.close();
  }
  await b.close();
  fs.writeFileSync('layout.json', JSON.stringify(out, null, 1));
  for (const d in out) for (const vp of ['mobile','desktop']) for (const s of IDS) { const m = out[d][vp][s]; console.log(d, vp, s, 'hscroll', m.hscroll, 'stickyOverflow', m.sticky.scrollOverflow, 'sticky', m.sticky.h+'/'+m.sticky.vh, 'cut', m.cut.length, 'clip', m.clip.length, 'overlap', m.overlap.length, 'decor', m.decor.length); }
})();
