const { chromium } = require('/home/tama/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core');
const fs=require('fs');
const B='http://127.0.0.1:8793/mockups/e-combined/';
const SC='/home/tama/code/portifolio/docs/qa/phase1-combined/screens/';
const AR='/home/tama/code/portifolio/qa-artifacts/phase1-combined/';
const exe=process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome';
const out={};
const HIDE='.site-header,.skip,.chat-dock,.mock-banner,[class*=banner]{display:none!important}';
(async()=>{
 const br=await chromium.launch({executablePath:exe});
 for(const n of [1,2,3]){
  const ctx=await br.newContext({viewport:{width:1440,height:900}});const pg=await ctx.newPage();
  await pg.goto(B+`option-${n}.html`);await pg.waitForTimeout(800);
  // contrast: all text nodes below hero
  out['contrast'+n]=await pg.evaluate(()=>{
   const parse=s=>s.match(/[\d.]+/g).map(Number);
   const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
   const bgOf=e=>{let x=e;while(x){const c=parse(getComputedStyle(x).backgroundColor);if(c.length<4||c[3]>0.95)if(!(c.length==4&&c[3]===0))return c.slice(0,3);x=x.parentElement}return [255,253,248]};
   const res={};const worst=[];
   document.querySelectorAll('section.below *, footer *, .site-header *').forEach(e=>{
     if(![...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim()))return;
     const cs=getComputedStyle(e);if(cs.visibility==='hidden'||e.getBoundingClientRect().width==0)return;
     if(cs.backgroundImage!=='none')return;
     const fg=parse(cs.color);const bg=bgOf(e);const a=fg.length>3?fg[3]:1;
     const l1=L(fg),l2=L(bg);const r=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
     worst.push([+r.toFixed(2),(e.innerText||'').trim().slice(0,28),cs.color,'on rgb('+bg+')',cs.fontSize,a]);
   });
   worst.sort((a,b)=>a[0]-b[0]);return {n:worst.length,low:worst.slice(0,6)};
  });
  // banned
  out['banned'+n]=await pg.evaluate(()=>{
   const all=[...document.querySelectorAll('body *')];
   const emoji=/\p{Extended_Pictographic}/u;
   const txt=document.body.innerText;
   return {darkMQ:[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>r.media&&/prefers-color-scheme/.test(r.media.mediaText))}catch(e){return false}}),
    bodyBg:getComputedStyle(document.body).backgroundColor,
    backdrop:all.filter(e=>{const c=getComputedStyle(e);return (c.backdropFilter&&c.backdropFilter!=='none')}).length,
    gradients:all.filter(e=>/gradient/.test(getComputedStyle(e).backgroundImage)).map(e=>e.className+'|'+getComputedStyle(e).backgroundImage.slice(0,80)).slice(0,5),
    blurShadow:all.filter(e=>{const s=getComputedStyle(e).boxShadow;return s!=='none'&&/ (\d+)px (\d+)px ([1-9]\d*)px/.test(s)}).map(e=>e.className+'|'+getComputedStyle(e).boxShadow.slice(0,70)).slice(0,5),
    emoji:txt.match(emoji)||[],
    arrows:(txt.match(/[→←↗➜]/g)||[]).length,
    arrowsInBtn:[...document.querySelectorAll('button,a')].filter(e=>/[→↗➜]/.test(e.innerText)).map(e=>e.innerText.trim()),
    upper:all.filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&getComputedStyle(e).textTransform==='uppercase').map(e=>e.className+':'+e.innerText.slice(0,20)).slice(0,6),
    mono:all.filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&/mono|Courier/i.test(getComputedStyle(e).fontFamily)).map(e=>e.className).slice(0,6),
    anyNumber:/Any number/i.test(txt),twoToOne:/2\s*(→|->|to)\s*1/i.test(txt),
    hairline:all.filter(e=>{const c=getComputedStyle(e);return c.borderTopWidth==='1px'&&c.borderTopStyle==='solid'&&e.getBoundingClientRect().width>600}).length
   };
  });
  await ctx.close();
 }
 // retake screenshots with fixed overlays hidden
 for(const n of [1,2,3])for(const w of [1440,390]){
  const ctx=await br.newContext({viewport:{width:w,height:900}});const pg=await ctx.newPage();
  await pg.goto(B+`option-${n}.html`);await pg.waitForTimeout(800);
  await pg.addStyleTag({content:HIDE});
  const h=await pg.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<h;y+=500){await pg.evaluate(y=>window.scrollTo(0,y),y);await pg.waitForTimeout(80)}
  await pg.waitForTimeout(2500);
  await (await pg.$('#work')).screenshot({path:`${SC}option-${n}-featured-${w}.png`});
  await ctx.close();
 }
 // focus screenshots + header overlap
 for(const n of [1,3]){
  const ctx=await br.newContext({viewport:{width:1440,height:900}});const pg=await ctx.newPage();
  await pg.goto(B+`option-${n}.html`);await pg.waitForTimeout(800);
  await pg.evaluate(()=>document.querySelector('#work').scrollIntoView());
  await pg.focus('#work .foot button');await pg.keyboard.press('Tab');await pg.keyboard.press('Shift+Tab');await pg.waitForTimeout(300);
  await pg.screenshot({path:`${AR}focus-btn-${n}.png`});
  // header overlap
  let hid=0;const hh=await pg.evaluate(()=>document.querySelector('.site-header').getBoundingClientRect().bottom);
  await pg.evaluate(()=>window.scrollTo(0,0));
  for(let i=0;i<70;i++){await pg.keyboard.press('Tab');const t=await pg.evaluate(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();return {top:r.top,bot:r.bottom,h:r.height,inHdr:!!e.closest('.site-header'),inHero:!!e.closest('.hero-track')}});if(!t.inHdr&&!t.inHero&&(t.top<hh||t.bot>900)&&t.h>0)hid++;}
  out['hidden'+n]={hid,hh};
  await ctx.close();
 }
 fs.writeFileSync(AR+'r3.json',JSON.stringify(out,null,1));
 await br.close();
})();
