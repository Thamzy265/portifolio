const { chromium } = require('/home/tama/.npm/_npx/9833c18b2d85bc59/node_modules/playwright-core');
const fs = require('fs');
const B = 'http://127.0.0.1:8793/mockups/e-combined/';
const SC = '/home/tama/code/portifolio/docs/qa/phase1-combined/screens/';
const AR = '/home/tama/code/portifolio/qa-artifacts/phase1-combined/';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome';
const out = {};
const pages = ['option-1','option-2','option-3','option-1-mobile','option-2-mobile','option-3-mobile','featured-compare'];
const lum = (c)=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
(async()=>{
 const br = await chromium.launch({executablePath:exe});
 // 1 console + 5 overflow
 out.load={}; out.overflow={};
 for (const p of pages){
  const ctx = await br.newContext({viewport:{width:1280,height:900}}); const pg = await ctx.newPage();
  const errs=[],fails=[];
  pg.on('pageerror',e=>errs.push('pageerror '+e.message));
  pg.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
  pg.on('requestfailed',r=>fails.push(r.url().split('/').slice(-2).join('/')+' '+r.failure().errorText));
  pg.on('response',r=>{if(r.status()>=400)fails.push(r.status()+' '+r.url())});
  await pg.goto(B+p+'.html',{waitUntil:'load'}); await pg.waitForTimeout(1200);
  out.load[p]={errs,fails};
  out.overflow[p]={};
  for (const w of [390,1100,1280,1440]){
    await pg.setViewportSize({width:w,height:900}); await pg.waitForTimeout(300);
    // scroll through to trigger reveals
    const h = await pg.evaluate(()=>document.documentElement.scrollHeight);
    for(let y=0;y<h;y+=700){await pg.evaluate(y=>window.scrollTo(0,y),y);await pg.waitForTimeout(60)}
    out.overflow[p][w]=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,bsw:document.body.scrollWidth,wide:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>document.documentElement.clientWidth+1&&r.width>0&&getComputedStyle(e).position!=='fixed'}).slice(0,4).map(e=>e.className+'|'+Math.round(e.getBoundingClientRect().right))}));
  }
  await ctx.close();
 }
 // 3 figures: text of featured + about
 const data = fs.readFileSync('/home/tama/code/portifolio/mockups/_src/data.js','utf8');
 out.figures={};
 for (const n of [1,2,3]){
  const ctx = await br.newContext({viewport:{width:1440,height:900}}); const pg = await ctx.newPage();
  await pg.goto(B+`option-${n}.html`); await pg.waitForTimeout(800);
  const h = await pg.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<h;y+=600){await pg.evaluate(y=>window.scrollTo(0,y),y);await pg.waitForTimeout(80)}
  await pg.waitForTimeout(2500);
  const t = await pg.evaluate(()=>({f:document.querySelector('#work').innerText,a:document.querySelector('#about').innerText}));
  out.figures[n]=t;
  await ctx.close();
 }
 // 2 screenshots
 for (const n of [1,2,3]){
  for (const w of [1440,390]){
   const ctx = await br.newContext({viewport:{width:w,height:900},deviceScaleFactor:1}); const pg = await ctx.newPage();
   await pg.goto(B+`option-${n}.html`); await pg.waitForTimeout(800);
   const h = await pg.evaluate(()=>document.documentElement.scrollHeight);
   for(let y=0;y<h;y+=500){await pg.evaluate(y=>window.scrollTo(0,y),y);await pg.waitForTimeout(80)}
   await pg.waitForTimeout(2500);
   const el = await pg.$('#work'); await el.scrollIntoViewIfNeeded();
   await el.screenshot({path:`${SC}option-${n}-featured-${w}.png`});
   await ctx.close();
  }
 }
 // 4 hero
 out.hero={};
 for (const n of [1,2,3]){
  const ctx = await br.newContext({viewport:{width:1440,height:900}}); const pg = await ctx.newPage();
  await pg.goto(B+`option-${n}.html`); await pg.waitForTimeout(1000);
  const st = ()=>pg.evaluate(()=>{const a=document.querySelector('.hero-track .avatar');const vs=[...a.querySelectorAll('video')];return {state:a.dataset.state,vis:vs.filter(v=>v.classList.contains('show')).map(v=>({src:(v.currentSrc||v.src).split('/').pop(),paused:v.paused,t:+v.currentTime.toFixed(2)})),scene:document.querySelector('.pill[aria-current="true"]')?.dataset.scene}});
  const r={};
  r.initial=await st();
  const ids=['intro','about','projects','skills','contact'];
  r.pill={};
  for(const id of ids){ await pg.click(`.pill[data-scene="${id}"]`); await pg.waitForTimeout(700); r.pill[id]=(await st()).scene; }
  // present
  await pg.click('.pill[data-scene="about"]'); await pg.waitForTimeout(1500); r.presentAfterPill=await st();
  if(n===1) await pg.screenshot({path:SC+'hero-present-1440.png'});
  await pg.waitForTimeout(9000); r.afterPresentWait=await st();
  // keyboard arrows
  await pg.focus('.pill[data-scene="intro"]'); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(500); r.arrow1=(await st()).scene;
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(500); r.arrow2=(await st()).scene;
  await pg.keyboard.press('ArrowLeft'); await pg.waitForTimeout(500); r.arrowL=(await st()).scene;
  // scroll
  await pg.evaluate(()=>window.scrollTo(0,0)); await pg.waitForTimeout(500);
  const trackH = await pg.evaluate(()=>document.querySelector('.hero-track').offsetHeight);
  r.scroll={};
  for (const f of [0.1,0.3,0.5,0.7,0.9]){ await pg.evaluate(y=>window.scrollTo(0,y),(trackH-900)*f); await pg.waitForTimeout(700); r.scroll[f]=(await st()).scene;}
  await pg.evaluate(()=>window.scrollTo(0,0)); await pg.waitForTimeout(600);
  // api
  r.api={};
  for(const id of ids){ await pg.evaluate(id=>window.showScene(id),id); await pg.waitForTimeout(500); r.api[id]=(await st()).scene;}
  r.proj={};
  for(const id of ['marketsa','akasi','tmis','3d']){ await pg.evaluate(id=>window.showProject(id),id); await pg.waitForTimeout(600); r.proj[id]={scene:(await st()).scene,bubble:await pg.evaluate(()=>(document.querySelector('.bubble')||{}).innerText)}; }
  // chat talk
  await pg.evaluate(()=>window.showScene('intro')); await pg.waitForTimeout(800);
  const chip = await pg.$('.chip'); 
  if(!(await pg.isVisible('.chip'))){ const l=await pg.$('.chat-launcher'); if(l&&await l.isVisible()) await l.click(); await pg.waitForTimeout(400);}
  await pg.click('.chip'); 
  r.talk=[];
  for(let i=0;i<14;i++){ await pg.waitForTimeout(700); r.talk.push(await st()); }
  for(let i=0;i<4;i++){ await pg.waitForTimeout(1500); r.talk.push(await st()); }
  if(n===1) await pg.screenshot({path:AR+'talk-1.png'});
  out.hero[n]=r;
  await ctx.close();
 }
 // 8 reduced motion
 out.reduced={};
 for (const n of [1,2,3]){
  const ctx = await br.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}); const pg = await ctx.newPage();
  await pg.goto(B+`option-${n}.html`); await pg.waitForTimeout(1000);
  await pg.click('.pill[data-scene="projects"]'); await pg.waitForTimeout(800);
  await pg.evaluate(()=>window.showProject('tmis')); await pg.waitForTimeout(800);
  await pg.click('.chip').catch(()=>{}); await pg.waitForTimeout(3000);
  out.reduced[n]=await pg.evaluate(()=>{const a=document.querySelector('.hero-track .avatar');const vs=[...a.querySelectorAll('video')];return {rm:matchMedia('(prefers-reduced-motion: reduce)').matches,state:a.dataset.state,videos:vs.map(v=>({src:v.getAttribute('src'),shown:v.classList.contains('show'),op:getComputedStyle(v).opacity,paused:v.paused,t:v.currentTime})),img:[...a.querySelectorAll('img')].map(i=>({src:i.src.split('/').pop(),op:getComputedStyle(i).opacity}))}});
  await ctx.close();
 }
 fs.writeFileSync(AR+'results.json',JSON.stringify(out,null,1));
 await br.close();
})();
