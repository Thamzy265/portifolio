const { chromium, exe, open, SW } = require('./lib');
const fs = require('fs');
const IDS = ['intro','about','projects','skills','contact'];
const scan = (p) => p.evaluate(() => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const vis = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.display==='none'||cs.visibility==='hidden') return false; if (parseFloat(cs.opacity) === 0) return false; } return true; };
  const bgOf = (el) => { let layers = []; let img = false; for (let n = el; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.backgroundImage !== 'none') img = true; const c = parse(cs.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } } let base = { r: 255, g: 255, b: 255, a: 1 }; for (const l of layers.reverse()) base = blend(l, base); return { bg: base, img }; };
  const out = new Map();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement; if (['SCRIPT','STYLE','NOSCRIPT'].includes(el.tagName)) continue; if (!vis(el)) continue;
    const r = document.createRange(); r.selectNodeContents(n); const rc = r.getBoundingClientRect(); if (rc.width < 1) continue;
    const cs = getComputedStyle(el); const fg0 = parse(cs.color); const { bg, img } = bgOf(el); const fg = blend(fg0, bg);
    const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700; const large = size >= 24 || (size >= 18.66 && bold);
    const rt = ratio(fg, bg); const key = cs.color + '|' + `${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)}` + '|' + large;
    const hex = (c) => '#' + [c.r, c.g, c.b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase();
    if (!out.has(key)) out.set(key, { fg: hex(fg), bg: hex(bg), ratio: +rt.toFixed(2), large, need: large ? 3 : 4.5, img, sample: t.slice(0, 40), cls: (el.className.baseVal ?? el.className).toString().slice(0, 30), size, count: 0 });
    out.get(key).count++;
  }
  return [...out.values()];
});
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  const res = {};
  for (const d of ['A','B','C','D']) {
    const all = new Map();
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const o = await open(b, d, 'home-desktop.html', { w, h }); const p = o.p;
      const add = async (tag) => { for (const r of await scan(p)) { const k = r.fg + r.bg + r.large; if (!all.has(k)) all.set(k, { ...r, where: [] }); all.get(k).where.push(tag); } };
      for (const id of IDS) { await p.evaluate((id) => window.showScene(id), id); await p.waitForTimeout(900); await p.evaluate(() => window.scrollTo({top:0,behavior:'instant'})); await add(`${w}:${id}`); }
      // chat open with a reply (desktop panel or mobile sheet)
      const l = p.locator('.chat-launcher'); if (await l.isVisible()) { await l.click(); await p.waitForTimeout(600); }
      await p.locator('.chip').first().click(); await p.waitForTimeout(6000); await add(`${w}:chat`);
      // full page sections
      await p.evaluate(() => { document.querySelector('#about').scrollIntoView(); }); await p.waitForTimeout(500);
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } });
      await p.waitForTimeout(800); await add(`${w}:sections`);
      await o.ctx.close();
    }
    res[d] = [...all.values()].sort((a, b) => a.ratio - b.ratio);
    console.log('==', d, 'pairs', res[d].length);
    for (const r of res[d].filter((r) => r.ratio < r.need || r.img).slice(0, 25)) console.log(JSON.stringify({ ...r, where: r.where.slice(0, 3) }));
    console.log('min', res[d][0].ratio);
  }
  await b.close();
  fs.writeFileSync('contrast.json', JSON.stringify(res, null, 1));
})();
