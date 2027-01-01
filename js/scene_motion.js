/* Scene-local effects driven by completed work cycles (the fight stage moves in js/combat_motion.js).
   No simulation timers or permanent animation loop are added. */
(() => {
const Q=window.DQ,UI=Q.ui;
const calm=()=>Q.S.settings.reduceFx||matchMedia('(prefers-reduced-motion: reduce)').matches;
const active=new Set(),channels=new WeakMap();
function animate(el,frames,options,channel='pose'){
 if(!el||!el.isConnected||calm()||document.hidden)return;
 let owned=channels.get(el);if(!owned){owned=new Map();channels.set(el,owned);}
 owned.get(channel)?.cancel();
 const a=el.animate(frames,options);owned.set(channel,a);active.add(a);
 const clean=()=>{active.delete(a);if(owned.get(channel)===a)owned.delete(channel);};a.onfinish=clean;a.oncancel=clean;return a;
}
function effect(scene,cls,html,x,y){
 const el=document.createElement('span');el.className='scene-effect '+cls;el.setAttribute('aria-hidden','true');el.innerHTML=html;el.style.left=x+'px';el.style.top=y+'px';scene.appendChild(el);
 const older=scene.querySelectorAll('.scene-effect');if(older.length>12)older[0].remove();return el;
}
function fly(el,frames,options){
 const a=animate(el,frames,{fill:'both',...options});/* it stays gone until it is taken away */if(!a){el.remove();return;}const finish=a.onfinish,cancel=a.oncancel;
 a.onfinish=()=>{finish?.();el.remove();};a.oncancel=()=>{cancel?.();el.remove();};
 return a;
}
function point(el,scene){const a=el.getBoundingClientRect(),b=scene.getBoundingClientRect();return {x:(a.left-b.left+a.width/2)/(window.DQ.zoom||1),y:(a.top-b.top+a.height*.55)/(window.DQ.zoom||1)};}
function sparks(scene,x,y,col,count=4){
 for(let i=0;i<count;i++){
  const el=effect(scene,'pixel-spark','',x,y);el.style.background=col;
  fly(el,[{transform:'translate(0,0)',opacity:1},{transform:`translate(${(i%2?-1:1)*(10+i*6)}px,${-12-i*5}px)`,opacity:.9,offset:.5},{transform:`translate(${(i%2?-1:1)*(15+i*7)}px,${8+i*4}px)`,opacity:0}],{duration:450+i*35,easing:'cubic-bezier(.22,.7,.3,1)'});
 }
}
/* the fight stage's blows, projectiles and reactions are drawn by js/combat_motion.js (28 Nov 2026) */
/* the catch: the output rises from the target and flies toward the yield, and a fish leaps. Both stay inside the
   scene (the flight is clamped below its top edge) and both survive a redraw of the scene part-way through (owner,
   26 Nov 2026: "the animations of the fish being caught are chopped sometimes"): a redraw shortly after a catch
   (first catch, a level, a field-guide entry) used to throw the half-played animation away. */
let catchFx=null;
const playCatch=(scene,age)=>{const f=catchFx;if(!f)return;const target=scene.querySelector('.scene-target');if(!target)return;const at=point(target,scene);
 const rise=Math.min(110,Math.max(24,at.y-14)),output=effect(scene,'work-result',f.html,at.x,at.y);
 fly(output,[{transform:'translate(-50%,-30%) scale(.6)',opacity:0},{transform:'translate(-50%,-75%) scale(1)',opacity:1,offset:.25},{transform:`translate(65px,${-rise}px) scale(.6)`,opacity:0}],{duration:850,delay:-age,easing:'cubic-bezier(.2,.65,.4,1)'});
 // The rig owns transform. Add the leap to its current position, including after a redraw.
 if(f.kind==='fish'&&age<600)animate(target,[{translate:'0 0',rotate:'0deg'},{translate:'0 -18px',rotate:'-8deg',offset:.4},{translate:'0 0',rotate:'0deg'}],{duration:600,delay:-age,easing:'cubic-bezier(.22,.7,.3,1)'});};
const resumeCatch=()=>{const f=catchFx;if(!f||calm()||document.hidden)return;const age=performance.now()-f.t;if(age>=850){catchFx=null;return;}
 const scene=document.querySelector('.activity-scene');if(!scene||scene===f.scene||scene.dataset.kind!==f.kind||scene.dataset.task!==f.id)return;f.scene=scene;playCatch(scene,age);};
Q.on('workcycle',event=>{
 if(calm()||document.hidden||Q.sim.on)return;
 const scene=document.querySelector('.activity-scene');if(!scene||scene.dataset.kind!==event.kind||scene.dataset.task!==event.id)return;
 const target=scene.querySelector('.scene-target'),at=point(target,scene);
 if(event.quantity>0){
  const node=Q.data.NODE[event.kind+':'+event.id],recipe=Q.data.RECIPES[event.id];
  const item=node?.item||recipe&&Object.keys(recipe.out)[0];
  const html=item?Q.itemIco(Q.data.ITEMS[item]):Q.ico('coin');
  catchFx={t:performance.now(),kind:event.kind,id:event.id,html,scene};playCatch(scene,0);
  const yieldIcon=scene.querySelector('.scene-yield');if(yieldIcon)animate(yieldIcon,[{filter:'brightness(1)'},{filter:'brightness(1.4)',offset:.4},{filter:'brightness(1)'}],{duration:450});
  if(event.kind==='wood'||event.kind==='mine')sparks(scene,at.x-25,at.y+25,event.kind==='wood'?'#c5a06a':'#d8c69d');

 }else if(event.kind==='thieve')animate(target,[{filter:'brightness(1)'},{filter:'brightness(.8)',offset:.4},{filter:'brightness(1)'}],{duration:400});
});
const render=UI.render;
UI.render=fresh=>{render(fresh);if(calm())for(const a of [...active])a.cancel();else if(UI.afterSteady)UI.afterSteady(resumeCatch);else resumeCatch();};
/* partial redraws replace the scene without UI.render: pick the catch up on whichever scene is now showing */
new MutationObserver(()=>{if(catchFx)resumeCatch();}).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('visibilitychange',()=>{
 document.body.classList.toggle('scene-paused',document.hidden);
 if(document.hidden)for(const a of [...active])a.cancel();
});
})();
