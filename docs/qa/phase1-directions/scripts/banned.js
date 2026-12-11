const { chromium, exe, open } = require('./lib');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const res = {};
  for (const d of ['A','B','C','D']) {
    const o = await open(b, d, 'home-desktop.html'); const p = o.p;
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); } window.scrollTo(0,0); });
    await p.locator('.chip').first().click(); await p.waitForTimeout(5000);
    res[d] = await p.evaluate(() => {
      const css = [...document.styleSheets].filter(s=>{try{s.cssRules;return true}catch{return false}}).flatMap(s => [...s.cssRules].map(r => r.cssText)).join('\n');
      const count = (re) => (css.match(re) || []).length;
      const body = getComputedStyle(document.body).backgroundColor;
      const els = [...document.querySelectorAll('body *')].filter(e => { const r=e.getBoundingClientRect(); return r.width>0 && r.height>0; });
      const hard = [], upper = [], mono = [], glow = [];
      for (const e of els) { const cs = getComputedStyle(e);
        if (cs.textTransform === 'uppercase' && e.innerText && e.innerText.trim()) upper.push(e.tagName + '.' + e.className.toString().slice(0,20) + ':' + e.innerText.trim().slice(0,20));
        if (/mono|courier|consolas/i.test(cs.fontFamily) && e.innerText && e.innerText.trim()) mono.push(e.tagName + '.' + e.className.toString().slice(0,20));
        const bw = parseFloat(cs.borderTopWidth); const sh = cs.boxShadow; 
        if (sh !== 'none') { const parts = sh.match(/rgba?\([^)]*\)\s+-?\d+(\.\d+)?px\s+-?\d+(\.\d+)?px\s+\d+(\.\d+)?px/g) || []; for (const s of parts) { const nums = s.match(/-?\d+(\.\d+)?px/g).map(parseFloat); if (nums[2] > 0) glow.push(e.tagName + '.' + e.className.toString().slice(0,20) + ' ' + s); else if (Math.abs(nums[0]) >= 3 && bw >= 2) hard.push(e.tagName + '.' + e.className.toString().slice(0,20)); } }
      }
      const text = document.body.innerText + [...document.querySelectorAll('[aria-label],[alt],[title]')].map(e=>e.getAttribute('aria-label')||e.getAttribute('alt')||e.getAttribute('title')).join(' ');
      const emoji = text.match(/\p{Extended_Pictographic}/gu) || [];
      const arrows = [...document.querySelectorAll('button, a')].filter(e => /→|->|➜|>>/.test(e.innerText||'')).map(e => e.innerText.trim().slice(0,40));
      const btnsTotal = document.querySelectorAll('button, .card, .sticker').length;
      return { bodyBg: body, htmlBg: getComputedStyle(document.documentElement).backgroundColor, colorScheme: getComputedStyle(document.documentElement).colorScheme, prefersDarkRule: count(/prefers-color-scheme:\s*dark/g),
        backdrop: count(/backdrop-filter/g), blurFilter: count(/filter:\s*blur/g), radial: count(/radial-gradient/g), linear: count(/linear-gradient/g), textShadow: count(/text-shadow:\s*[^n]/g),
        glowShadows: glow.length, glowSample: glow.slice(0,5), hardShadowBordered: hard.length, elems: els.length, hardSample: [...new Set(hard)].slice(0,8),
        upper: upper.slice(0,8), mono: mono.slice(0,5), emoji: [...new Set(emoji)], arrows, svgCount: document.querySelectorAll('svg').length, tilted: [...els].filter(e=>/rotate|matrix/.test(getComputedStyle(e).transform) && getComputedStyle(e).transform!=='none').length,
        robotWords: (text.match(/robot|sparkle|✨|magic|AI assistant|chatbot/gi) || []), fonts: [...new Set(els.slice(0,400).map(e=>getComputedStyle(e).fontFamily.split(',')[0]))] };
    });
    await o.ctx.close();
  }
  await b.close();
  fs.writeFileSync('banned.json', JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1));
})();
