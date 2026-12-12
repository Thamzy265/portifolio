const { chromium } = require('/home/tama/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core');
const fs=require('fs');
const B='http://127.0.0.1:8793/mockups/e-combined/';
const SC='/home/tama/code/portifolio/docs/qa/phase1-combined/screens/';
const AR='/home/tama/code/portifolio/qa-artifacts/phase1-combined/';
const exe=process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome';
const out={};
(async()=>{
 const br=await chromium.launch({executablePath:exe});
 for(const n of [1,2,3]){
  const ctx=await br.newContext({viewport:{width:1440,height:900}});const pg=await ctx.newPage();
  await pg.goto(B+`option-${n}.html`);await pg.waitForTimeout(800);
  const skip=await pg.evaluate(()=>{const s=document.querySelector('.skip,a[href="#main"]');const r=s.getBoundingClientRect();return {cls:s.className,r:[r.x,r.y,r.width,r.height],pos:getComputedStyle(s).position}});
  // focus audit: tab through everything after hero
  const total=await pg.evaluate(()=>document.querySelectorAll('a,button,input,textarea,select,[tabindex]').length);
  const rows=[];
  await pg.evaluate(()=>{document.querySelector('#work').scrollIntoView();});
  await pg.focus('#work a, #work button');
  for(let i=0;i<90;i++){
    const info=await pg.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const cs=getComputedStyle(e);const r=e.getBoundingClientRect();return {tag:e.tagName,txt:(e.innerText||e.getAttribute('aria-label')||e.id||'').slice(0,28),ow:cs.outlineWidth,os:cs.outlineStyle,oc:cs.outlineColor,bs:cs.boxShadow.slice(0,60),fv:e.matches(':focus-visible'),w:Math.round(r.width),h:Math.round(r.height),sec:(e.closest('section')||{}).id,in:r.width>0}});
    if(info)rows.push(info);
    if(rows.length&&rows[rows.length-1].txt.includes('Skip')&&i>5)break;
    await pg.keyboard.press('Tab');
  }
  out['focus'+n]=rows.filter(r=>r.sec&&['work','about','skills','more','contact'].includes(r.sec)).map(r=>`${r.sec}|${r.tag}|${r.txt}|${r.os} ${r.ow} ${r.oc}|shadow:${r.bs}|fv:${r.fv}|${r.w}x${r.h}`);
  out['skip'+n]=skip;
  await ctx.close();
 }
 fs.writeFileSync(AR+'focus.json',JSON.stringify(out,null,1));
 await br.close();
})();
