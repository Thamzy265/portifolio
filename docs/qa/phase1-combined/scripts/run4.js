const { chromium } = require('/home/tama/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core');
const exe=process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome';
(async()=>{const br=await chromium.launch({executablePath:exe});
for(const n of [1,2,3])for(const w of [1440,390]){
 const ctx=await br.newContext({viewport:{width:w,height:900}});const pg=await ctx.newPage();
 await pg.goto(`http://127.0.0.1:8793/mockups/e-combined/option-${n}.html`);await pg.waitForTimeout(800);
 const hh=await pg.evaluate(()=>document.querySelector('.site-header').getBoundingClientRect().bottom);
 await pg.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
 await pg.focus('#contact input, #contact a');
 const bad=[];const seen=[];
 for(let i=0;i<40;i++){await pg.keyboard.press('Shift+Tab');await pg.waitForTimeout(40);
  const t=await pg.evaluate(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();return {txt:(e.innerText||e.id||'').slice(0,20),top:Math.round(r.top),bot:Math.round(r.bottom),sec:(e.closest('section,header')||{}).id||(e.closest('header')?'hdr':''),hdr:!!e.closest('.site-header'),hero:!!e.closest('.hero-track,.chat-dock')}});
  if(t.hdr||t.hero)continue; seen.push(t); if(t.top<hh)bad.push(t);}
 // also forward
 console.log(n,w,'hdrBottom',hh,'stops',seen.length,'under-header',JSON.stringify(bad));
 await ctx.close();}
await br.close()})();
