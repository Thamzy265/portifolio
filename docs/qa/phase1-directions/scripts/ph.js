const { chromium, exe, open } = require('./lib');
(async () => {
  const b = await chromium.launch({ executablePath: exe });
  for (const d of ['A','B','C','D']) {
    const o = await open(b, d, 'home-desktop.html'); 
    console.log(d, JSON.stringify(await o.p.evaluate(() => { const lum=(c)=>{const v=c.match(/[\d.]+/g).map(Number);const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(v[0])+.7152*f(v[1])+.0722*f(v[2])}; return [...document.querySelectorAll('input, textarea')].map(i=>{const ph=getComputedStyle(i,'::placeholder').color; let bg=null; for(let n=i;n;n=n.parentElement){const c=getComputedStyle(n).backgroundColor; if(!/rgba\(.*, 0\)|transparent/.test(c)){bg=c;break}} const a=lum(ph),b=lum(bg); return i.id+' '+ph+' on '+bg+' = '+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)})})));
    await o.ctx.close(); }
  await b.close();
})();
