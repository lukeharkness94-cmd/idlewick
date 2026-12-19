/* One type scale (owner, 30 Nov 2026; css/type.css): every font size in the stylesheets is a --fs-* token, and every
   piece of text a page shows (desktop 1920 x 1080 and a 1440 x 900 laptop) is drawn at one of the scale's sizes, never under
   14px, and the pixel face Jersey 15 never under 18px (owner, 5 Dec 2026: "Yes to the pixel font too"; it is drawn
   small for its size, so small labels are Rubik and every control's lettering is 18px or more).
   Drawn lettering (canvas) and sizes that follow the window (clamp, calc) are outside it.
   Start a local server, then: IDLEWICK_URL=http://127.0.0.1:8765/index.html node tests/type-scale.cjs */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('fs'),path=require('path');
const SCALE=[14,15,16,17,18,20,24,28,32,40,48,52,76],PIXEL_MIN=18;
/* 1. the stylesheets: no literal px font size outside the scale's own definition */
const css=path.join(__dirname,'..','css');
/* project_tracker.css is the owner's approved Project Tracker sheet (14 Dec 2026), kept to its reference values;
   its sizes are checked in the browser below (nothing under 14px, Jersey never under 18px) instead. */
for(const f of fs.readdirSync(css).filter(f=>f.endsWith('.css')&&f!=='type.css'&&f!=='project_tracker.css')){
 const s=fs.readFileSync(path.join(css,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 const bad=[...s.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px|font:\s*(?:(?:italic|normal|small-caps|\d{3}|bold)\s+)*(\d+(?:\.\d+)?)px/g)].map(m=>m[0]);
 assert.deepEqual(bad,[],`${f}: font sizes come from the type scale (css/type.css), not literal px`);
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  for(const [w,h] of [[1920,1080],[1440,900]]){
   const p=await browser.newPage({viewport:{width:w,height:h}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.IDLEWICK_URL||'http://127.0.0.1:8765/index.html');
   await p.locator('#t-new').click();await p.locator('#cr-go').click();await p.waitForFunction(()=>DQ.started);
   const pages=await p.evaluate(()=>{const S=DQ.S,D=DQ.data;DQ.paused=true;S.settings.notify=false;S.tut.hidden=true;for(const sk of Object.keys(S.xp)){S.xp[sk]=D.XPF[60];S.unlocked[sk]=true;}for(const t of D.TOWNS.slice(0,5))S.towns[t.id]={visited:true,boss:true};S.coins=50000;DQ.fxDirty();for(let i=0;i<12;i++)DQ.closeModal();return Object.keys(DQ.ui.V);});
   const off=new Map();
   const look=async where=>{const r=await p.evaluate(([SCALE,PIXEL_MIN])=>{const out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
     while((n=w.nextNode())){if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||e.closest('.sr-only,.cm-sr,[aria-hidden=true],svg,canvas'))continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;
      const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')continue;const s=Math.round(parseFloat(cs.fontSize)*100)/100;
      const pixel=/Jersey/.test(cs.fontFamily.split(',')[0]);
      /* the approved Project Tracker (14 Dec 2026) sets its list title at 23px and the task's name at 27px, off the scale */
      const tracked=e.closest('.lr-flow .activity-choices .page-ribbon,.lr-flow .activity-controls h2')&&[23,27].includes(s);
      if(!tracked&&(!SCALE.includes(s)||(pixel&&s<PIXEL_MIN)))out.push(`${pixel?'pixel face ':''}${s}px ${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).slice(0,2).join('.')} in ${e.parentElement?e.parentElement.tagName.toLowerCase()+'.'+String(e.parentElement.className).trim().split(/\s+/).slice(0,2).join('.'):''} "${n.nodeValue.trim().slice(0,24)}"`);}
     return out;},[SCALE,PIXEL_MIN]);for(const x of r)if(!off.has(x))off.set(x,where);};
   for(const pg of pages){await p.evaluate(v=>{DQ.go(v);DQ.ui.render(true);for(let i=0;i<4;i++)DQ.closeModal();},pg);await p.waitForTimeout(80);await look(pg);
    const tabs=await p.evaluate(()=>document.querySelectorAll('#pagebar .stab').length);
    for(let i=0;i<Math.min(tabs,8);i++){await p.evaluate(i=>{const t=document.querySelectorAll('#pagebar .stab')[i];t&&t.click();},i);await p.waitForTimeout(60);await look(pg+'#'+i);}}
   /* a pop-up, a tooltip and the perks list */
   await p.evaluate(()=>{DQ.go('fishing');DQ.ui.DO.perktrack('fishing');});await p.waitForTimeout(100);await look('perks pop-up');await p.evaluate(()=>DQ.closeModal());
   assert.deepEqual([...off].map(([k,v])=>v+' | '+k),[],`${w}px: every visible text is drawn at a size on the scale, the pixel face at 18px or more`);
   assert.deepEqual(errors,[]);await p.close();
  }
  console.log('type scale: stylesheets and every page on the scale, nothing under 14px, the pixel face never under 18px');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
