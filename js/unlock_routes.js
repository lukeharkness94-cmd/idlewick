/* Unlock notices browse their named destination. They never apply the thing being browsed.
   Approved desktop consistency pass, 15 December 2026. Loaded after the normal page selectors. */
(() => {
const Q = window.DQ, D = Q.data, U = Q.ui;
const bare = s => String(s || '').replace(/\s*\(\d+\)$/, '');
const open = page => U.view === page ? U.render(false) : Q.go(page);
const route = (kind, id, page, go) => ({kind, id, page, go:() => { Q.ackUnlockDestination?.(kind,id); return go(); }});
const guide = (kind, id) => { const r = Q.guideRoute?.(kind, id); return r && route(kind, id, r.page, r.go); };
const preview = (title, body) => Q.modal({title, body, wide:true});
const reveal = selector => requestAnimationFrame(() => {
  const e = document.querySelector(selector); e?.scrollIntoView({block:'nearest'});
});
Q.unlockDestination = (sk, level, name) => {
 const page = D.SK[sk]?.page; if (!page) return null;
 const recipe = D.RLIST[sk]?.find(r => r.lvl === level && bare(r.name) === bare(name));
 if (recipe) return route('recipe', recipe.id, page, () => U.focusTask(page, recipe.id, recipe.tab, sk));
 const node = Object.values(D.NODE).find(n => n.skill === sk && n.lvl === level && bare(n.name) === bare(name));
 if (node) return route('node', node.id, page, () => U.focusTask(page, node.id, null, sk));
 const crop = sk === 'farming' && D.CROPS.find(c => c.lvl === level && name === 'Grow ' + c.name);
 if (crop) return guide('crop', crop.id);
 const animal = sk === 'farming' && D.ANIMALS.find(a => a.lvl === level && name === 'Keep ' + a.name);
 if (animal) return guide('animal', animal.id);
 const tier = (D.HUNT_TIERS || []).findIndex(t => t.lo === level && name === `${t.name} ${sk === 'hunting' ? 'animals' : 'beasts'}`);
 if (tier >= 0 && ['hunting','beastmastery'].includes(sk)) return route('tier', tier, page, () => {
   if (sk === 'beastmastery') U.DO.capturetier(String(tier));
   else { U.huntMode = 'ground'; U.huntTier = tier; delete U.taskChoice.hunting; open(page); }
 });
 const voyage = sk === 'sailing' && D.VOYAGES.find(v => v.lvl === level && name === 'Voyage to ' + v.name);
 if (voyage) return guide('sail', voyage.id);
 const course = sk === 'athletics' && Object.values(D.ATH).flatMap(c => c.rows.map(r => ({...r, label:c.name + ': ' + r.name}))).find(r => r.lvl === level && r.label === name);
 if (course) return guide('course', course.id);
 const spell = sk === 'magic' && D.SPELLS.find(s => s.lvl === level && name === s.name + ' spell');
 if (spell) return route('spell', spell.id, page, () => { U.selectStyleBook('magic'); open(page); reveal(`#view .spell[data-a="${spell.id}"]`); preview(spell.name, `${Q.movePic('magic',spell.id,spell.name)}<p>${Q.esc(D.DTYPES[D.SPELL_EL[spell.id]].name)}, hits up to ${Q.spellMax ? Q.spellMax(spell) : spell.max}</p><p>${spell.runes} Arcane rune${spell.runes === 1 ? '' : 's'} a cast, Magic ${spell.lvl}</p>`); });
 const art = D.ARTS?.[sk]?.find(a => a.lvl === level && name === a.name + ' (New combat art)');
 if (art) return route('art', art.id, page, () => { U.selectStyleBook(sk); open(page); reveal(`#view [data-do="artpick"][data-b="${art.id}"]`); preview(art.name, `${Q.movePic(sk,art.id,art.name)}<p>${Q.esc(art.text)}</p><p>${Q.esc(D.SK[sk].name)} ${art.lvl}</p>`); });
 const alch = sk === 'magic' && D.ALCH.find(a => a.lvl === level && a.name === name);
 if (alch) return route('alchemy', alch.id || alch.name, page, () => { U.tab.magic = 'Alchemy'; open(page); });
 const ability = D.ABIL.find(a => (Q.skId ? Q.skId(a.skill) : a.skill) === sk && a.lvl === level && name === 'Ability: ' + a.name);
 if (ability) return route('ability', ability.id, 'combat', () => { open('combat'); U.DO.combatmore('abilities'); reveal(`.modal [data-do="abil"][data-a="${ability.id}"]`); });
 const item = name.startsWith('Equip: ') && Object.values(D.ITEMS).find(it => it.name === name.slice(7) && Object.entries(it.req || {}).some(([s,l]) => (Q.skId ? Q.skId(s) : s) === sk && l === level));
 if (item) return route('equipment', item.id, 'character', () => {
   /* Catalogue tooltip describes unowned gear too; no purchase or equip handler is called. */
   Q.modal({title:item.name, body:Q.tips.item(item.id), wide:true});
 });
 const perk = D.SKILL_PERKS[sk]?.find(p => p.lvl === level && (name === p.name || name.startsWith(p.name + ' (')));
 if (perk) return route('perk', perk.name, page, () => { U.DO.perktrack(sk); requestAnimationFrame(() => {
   const e = [...document.querySelectorAll('.modal .pk')].find(e => e.querySelector('span')?.textContent === perk.name); e?.scrollIntoView({block:'nearest'});
 }); });
 const method = D.DEPTH_METHODS[sk]?.find(m => m.lvl === level && (name === m.name || name.startsWith(m.name + ' (')));
 if (method) return route('method', method.id, page, () => {
   if (['melee','ranged'].includes(sk)) U.DO.styletab(sk,'drill');
   if (sk === 'magic') U.tab.magic = 'Alchemy';
   if (sk === 'hunting') U.huntMode = 'field';
   open(page); reveal(`#view [data-skill="${sk}"] [data-dpk="methods"], #view [data-dpk="method:${method.id}"]`);
 });
 const field = sk === 'hunting' && name.startsWith('Fieldwork in ') && D.TOWNS.find(t => name === 'Fieldwork in ' + t.name);
 if (field) return route('fieldwork', field.id, page, () => { U.huntMode='field'; U.focusTask(page, 'lure:' + field.id, null, sk); });
 const study = sk === 'research' && /^Tier (II|III|IV) studies$/.test(name) && ['II','III','IV'].indexOf(name.split(' ')[1]) + 2;
 if (study) return route('study-tier', study, page, () => { U.tab.researchChoice=null; U.tab.researchTier=study; open(page); });
 /* the treatises stand on three shelves of their own, after the four tiers (js/treatises.js) */
 const shelf = sk === 'research' && ({'Write books on towns':5,'Write four more books on towns':5,'Write books on creatures':6,'Write four more books on creatures':6,'Write books on materials':7,'Write books on gems and seeds':7,'Write a book about yourself':7})[name];
 if (shelf) return route('study-tier', shelf, page, () => { const next = Q.treatiseNext && Q.treatiseNext(shelf, level); U.tab.researchTier=shelf; U.tab.researchChoice=next||null; open(page); });
 /* Passive rewards have no selectable task. Read their actual description instead of opening an unrelated last tab. */
 const reward = D.DEPTH_REWARDS?.[sk]?.find(r => r.lvl === level && (name === r.name || name.startsWith(r.name + ' (')));
 const technique = D.TECHNIQUES?.find(t => t.skill === sk && t.lvl === level && name.startsWith('Technique: ' + t.name + ' ('));
 return route('reference', name, page, () => Q.modal({title:name, wide:true,
   body:`<p>${Q.esc(D.SK[sk].name)}, level ${level}</p><p>${Q.esc(reward?.text || technique?.text || name)}</p>`}));
};
/* Level rewards are created inside fx.js and recorded through DQ.bellRecord before any card or moment is shown.
   Attach the exact destination there, so live cards, moments and this session's bell share it. */
const attach = o => {
 const parts = String(o.key || '').split(':');
 if (parts[0] !== 'feature' || !D.SK[parts[1]] || !/^\d+$/.test(parts[2])) return;
 const sk = parts[1], level = Number(parts[2]);
 /* Saved keys are bounded, so recover the full catalogue title rather than parsing a potentially clipped name. */
 const name = (D.UNL[sk]?.[level] || []).find(n => n === o.title || n === o.name);
 if (!name) return;
 const r = Q.unlockDestination(sk, level, name);
 if (r) { o.action = {label:'Open ' + D.SK[sk].name, fn:r.go}; o.exactUnlockRoute = r.kind; }
};
const restore = Q.restoreBell;
Q.restoreBell = (...args) => { const result = restore(...args); Q.noteLog.forEach(e => attach(e.o)); return result; };
const record = Q.bellRecord;
Q.bellRecord = (o, ...rest) => {
 if (o?.levelReward && o.skill && o.name && !o.exactUnlockRoute) {
   const r = Q.unlockDestination(o.skill, Number(String(o.key).split(':')[2]), o.name);
   if (r) { o.action = {label:o.action?.label || 'Open ' + D.SK[o.skill].name, fn:r.go}; o.exactUnlockRoute = r.kind; }
 }
 return record(o, ...rest);
};
})();
