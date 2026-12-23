/* One settings navigation, composed from the original controls so all existing actions and save keys remain intact. */
(() => {
const Q=window.DQ,UI=Q.ui,{esc,ico}=Q;
const source=UI.V.settings;
const groups=[['display','Display','gear'],['audio','Audio','sound'],['gameplay','Gameplay','attack'],['saves','Saves & backups','save'],['help','Help & extras','book']];
const legacy={Interface:'display','Interface size':'display',Lettering:'display',Backdrop:'display',Audio:'audio',Gameplay:'gameplay',Time:'gameplay','Help & learning':'gameplay','Save data':'saves',Shortcuts:'help',About:'help',Playtest:'help','Art showcase':'help'};
const card=(title,body,cls='')=>`<section class="panel settings-card ${cls}"><div class="phead"><h2>${title}</h2></div><div class="stack">${body}</div></section>`;
UI.V.settings=()=>{
 const t=document.createElement('template');t.innerHTML=source();const panels=new Map(),used=new Set();
 for(const p of t.content.querySelectorAll('section.panel')){const h=p.querySelector('h2');if(h&&!panels.has(h.textContent.trim()))panels.set(h.textContent.trim(),p);}
 const get=name=>{used.add(name);return panels.get(name);};
 const take=(p,selector)=>{const n=p?.querySelector(selector);if(!n)return '';const h=n.outerHTML;n.remove();return h;};
 const body=p=>{if(!p)return '';p.querySelector(':scope>.phead')?.remove();return p.innerHTML;};
 const iface=get('Interface'),audio=get('Audio'),game=get('Gameplay'),save=get('Save data'),about=get('About');
 const name=take(iface,'.nameedit'),dev=take(about,'[data-do="devtog"]');
 const size=body(get('Interface size'));
 const notation = `<div class="settings-field"><h3>Number notation</h3><div class="btnrow wrap">${[['default','Default'],['suffix','Suffix (1.2k)'],['scientific','Scientific (1.2e3)']].map(([id, label]) => `<button class="btn ${(Q.S.settings.numberNotation || 'default') === id ? 'on' : ''}" data-do="numbernotation" data-a="${id}" aria-pressed="${(Q.S.settings.numberNotation || 'default') === id}">${label}</button>`).join('')}</div></div>`;
 const display=[card('Appearance',`<div class="settings-field"><h3>Interface size</h3>${size}</div>${notation}`),card('Notifications & accessibility',body(iface))];
 /* Appearance and Town life share one column, so Lettering and Notifications get room to keep their labels on one line
    (text fit, 29 Nov 2026) */
 if(Q.townLifeSettings)display[0]=`<div class="settings-col">${display[0]}${card('Town life',Q.townLifeSettings())}</div>`;
 const volume=take(audio,'[data-do="set"][data-a="muted"]')+['masterVol','vol','musicVol','ambVol'].map(k=>take(audio,`label:has([data-in="${k}"])`)).join('');
 const musicLabel=audio?.querySelector('[data-do="set"][data-a="music"] b');if(musicLabel)musicLabel.textContent='Music';
 const layers=['music','ambience','sfx'].map(k=>take(audio,`[data-do="set"][data-a="${k}"]`)).join('');
 const task=audio?.querySelector('[data-do="tasksound"]')?.closest('.seg')?.parentElement;const taskTitle=task?.querySelector('.k');if(taskTitle)taskTitle.textContent='Repeated task effects';const taskNote=task?.querySelector('small');if(taskNote)taskNote.textContent='Off silences repeated gathering and production effects. Village ambience and music keep their own controls.';const taskHtml=task?.outerHTML||'';task?.remove();
 const filters=audio?.querySelector('[data-do="sndcat"]')?.closest('.stack.tight')?.parentElement;
 filters?.querySelector(':scope>.k')?.remove();
 if(filters)for(const b of filters.querySelectorAll('[data-do="sndcat"] b'))b.textContent=(b.textContent==='Rewards'?'Reward':b.textContent)+' sounds';
 const audioCards=[card('Volume',volume),card('Music & effects',layers+taskHtml),card('Sound filters',(filters?.outerHTML||'')+'')];
 const lessons=get('Help & learning');const lessonText=lessons?.querySelector('p');if(lessonText)lessonText.textContent='Quick guides explain each skill when you first open it. Revisit them whenever you need.';
 const gameCards=[card('Combat & offline progress',body(game)),card('Your hero',name),card('Story & learning',body(lessons)),card('Play time',body(get('Time')))];
 /* Saves (owner, 20 Dec 2026: "make the whole saving and load a save settings simpler"): one card for the save with
    its two jobs, Save to file and Load from file, text copy as two small links, and Save and exit; the earlier saves
    the game keeps (three at most) to go back to; Start over. */
 const danger=take(save,'[data-do="newgame"]');
 const S0=Q.S,ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?`${m} min ago`:m<2880?`${Math.round(m/60)} h ago`:`${Math.round(m/1440)} days ago`;};
 const why={auto:'Automatic','before erase':'Before you started over','before restore':'Before you went back','before import':'Before you loaded a save','before new hero':'Before a new hero','before update':'Before the game was updated'};
 const status=Q.saveHealth?`<p class="save-status bad" role="alert">${esc(Q.saveHealth)}</p>`:`<p class="save-status">Saves itself every few seconds. Last saved <b>${S0?.lastSeen?ago(S0.lastSeen):'just now'}</b></p>`;
 const fileLine=`<p class="sm dim save-file-line">${S0?.exportedAt?`Last saved to a file ${ago(S0.exportedAt)}.`:'Not saved to a file yet. A file keeps your hero safe and moves them to another device.'}</p>`;
 const yourSave=card('Your save',status+fileLine+`<div class="btnrow wrap"><button class="btn primary" data-do="dlsave">${ico('save')}Save to file</button><button class="btn" data-do="ulsave">Load from file</button><input type="file" id="impfile" accept=".txt,.idlewick,text/plain" hidden></div><div class="save-text-links"><button class="linkish" data-do="copystring">Copy as text</button><button class="linkish" data-do="pastestring">Paste text</button></div><div class="save-exit"><button class="btn" data-do="saveexit">Save and exit</button><small class="dim">Your hero keeps working while you're away.</small></div>`,'save-card');
 const L=Q.backups?Q.backups():[];
 const earlier=card('Go back to an earlier save',L.length?`<div class="bklist">${L.map((b,i)=>`<div class="bkrow"><span><b>${esc(ago(b.t))}</b><small>${esc(why[b.reason]||b.reason)}, ${esc(b.name||'Hero')}, Hero ${b.hero}</small></span><button class="btn sm" data-do="bkrestore" data-a="${i}">Restore</button></div>`).join('')}</div>`:UI.emptyState('chest','The chest is empty and suspiciously tidy.','Earlier saves appear here as you play.','sm'));
 const saveCards=[yourSave,earlier,card('Start over',danger,'settings-danger')];
 const shortcuts=get('Shortcuts');shortcuts?.querySelector('.keys')?.insertAdjacentHTML('beforeend','<dt><kbd>Enter</kbd> or <kbd>Esc</kbd></dt><dd>Continue from Welcome Back</dd><dt><kbd>V</kbd> / <kbd>G</kbd></dt><dd>Town projects / Field guide</dd>');
 /* the maker's own tools (play test notes, the art page, the tuning tab) are not part of the game anyone plays: open it
    with #tools at the end of the address, or leave the tuning tab on, to see them (owner, 22 Dec 2026) */
 const makers=Q.S.settings.dev||typeof location!=='undefined'&&/\btools\b/.test(location.hash||''),play=body(get('Playtest')),art=body(get('Art showcase'));
 const helpCards=[card('Keyboard shortcuts',body(shortcuts)),card('About Idlewick',body(about))];if(makers)helpCards.push(card('Testing & artwork',play+art+dev));
 for(const[name,p]of panels)if(!used.has(name))helpCards.push(card(esc(name),body(p)));
 const content={display,audio:audioCards,gameplay:gameCards,saves:saveCards,help:helpCards};
 const old=UI.tab.settingsPanel,selected=groups.some(g=>g[0]===old)?old:Object.prototype.hasOwnProperty.call(legacy,old)?legacy[old]:'display';UI.tab.settingsPanel=selected;
 return `<section class="panel settings-navigation"><h1>Settings</h1><nav aria-label="Settings categories">${groups.map(([id,label,ic])=>`<button class="btn ${selected===id?'on':''}" data-do="settingsgroup" data-a="${id}" aria-pressed="${selected===id}">${ico(ic)}${esc(label)}</button>`).join('')}</nav></section><div class="settings-workspace" data-settings-group="${selected}">${content[selected].join('')}</div>`;
};
/* The old after-hook made one tab per contributed panel; this renderer already supplies the grouped navigation. */
UI.after.settings=()=>{};
const render0=UI.render;UI.render=(...args)=>{const r=render0(...args);if(UI.view==='settings'){const nav=document.getElementById('subnav');if(nav?.querySelectorAll('.stab').length===1&&nav.querySelector('[data-a="settings"]'))nav.innerHTML='';}return r;};
UI.DO.settingsgroup=id=>{if(groups.some(g=>g[0]===id)){UI.tab.settingsPanel=id;UI.render(false);document.querySelector('.settings-navigation [data-a="'+id+'"]')?.focus({preventScroll:true});}};
UI.DO.numbernotation = id => {
 if (!['default', 'suffix', 'scientific'].includes(id)) return;
 Q.S.settings.numberNotation = id;
 Q.save(); UI.renderHud(); UI.render(false);
};
UI.DO.copystring = () => {
 const value = Q.exportSave();
 Q.modal({ title: 'Copy as text', body: `<p>Keep this text somewhere safe. Paste it on any device to load this hero.</p><label for="save-string">Your save</label><textarea id="save-string" readonly rows="6">${esc(value)}</textarea>`,
   actions: [{ label: 'Done' }, { label: 'Copy', primary: true, fn: () => {
     const field = document.querySelector('#save-string');
     field.focus(); field.select();
     navigator.clipboard?.writeText(value).then(() => Q.toast('Save copied.'), () => Q.toast('Use your device’s Copy command.'));
     return false;
   } }] });
};
/* Save and exit: save, then back to the title, where Continue picks the hero up again with the time away counted */
UI.DO.saveexit = () => {
 if (!Q.save()) { Q.toast(Q.saveHealth || 'The game could not be saved. Save to file first.', true); UI.render(false); return; }
 location.reload();
};
UI.DO.pastestring = () => {
 Q.modal({ title: 'Paste text', body: '<p>This replaces the hero on this device. Your current hero is kept as an earlier save first.</p><label for="save-string">Paste your save</label><textarea id="save-string" rows="6"></textarea>',
   actions: [{ label: 'Cancel' }, { label: 'Load this save', primary: true, fn: () => {
     const value = document.querySelector('#save-string').value.trim();
     if (!Q.importSave(value)) { Q.fieldError(document.querySelector('#save-string'), 'This isn’t an Idlewick save. Paste the whole text and try again. Your current game hasn’t changed.'); return false; }
     location.reload();
   } }] });
};
})();
