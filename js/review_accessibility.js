/* Preserve existing tabs and visuals while giving headings/switches their own semantic group. */
(() => {
const Q=window.DQ,U=Q.ui;
function prepare(root){if(!root)return;
 root.querySelectorAll('[role="tablist"],.lr-cats').forEach(nav=>{
  const tabs=[...nav.querySelectorAll('[role="tab"]')];
  if(!tabs.length){if(nav.getAttribute('role')==='tablist')nav.setAttribute('role','group');return;}
  if(!nav.querySelector('h2,[role="switch"],button:not([role="tab"])'))return;
  nav.setAttribute('role','group');const list=document.createElement('div');list.setAttribute('role','tablist');list.setAttribute('aria-label',nav.getAttribute('aria-label')||'Choices');list.style.display='contents';nav.insertBefore(list,tabs[0]);for(const t of tabs)list.appendChild(t);
 });
 root.querySelectorAll('[aria-hidden="true"] [tabindex]').forEach(e=>e.removeAttribute('tabindex'));
 root.querySelectorAll('.ach-page').forEach(e=>{e.tabIndex=0;e.setAttribute('aria-label','Achievements');});
}
const render=U.render;U.render=(...a)=>{const r=render(...a);const v=document.getElementById('view');if(v){v.tabIndex=0;v.setAttribute('aria-label','Current page');}prepare(v);prepare(document.getElementById('pagebar'));return r;};
const modal=Q.modal;Q.modal=(...a)=>{const r=modal(...a);prepare(document.querySelector('.modal:last-of-type'));return r;};
})();
