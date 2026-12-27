/* Idlewick: contextual routes. When something you need is missing, a small button takes you to where it comes from
   (the fishing spot, tree, rock, recipe, field, creature or shop), with the right card already selected. A slim
   "Back to …" bar returns you to where you were. Routes respect unlocks: a locked skill opens its explanation page. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, { $, esc, ico } = DQ;
const S = () => DQ.S;
const PAGE = { fish: 'fishing', wood: 'woodcutting', mine: 'mining', thieve: 'thieving' };
const VERB = { fish: 'Fish', wood: 'Chop', mine: 'Mine', thieve: 'Steal', recipe: 'Make', ship: 'Build', farm: 'Grow', animal: 'Raise', fight: 'Fight', hunt: 'Hunt', shop: 'Buy' };

/* Where an item comes from, cheapest/earliest source first. Null when it has no single obvious source. */
/* a creature you have not defeated stays unnamed everywhere (the player's rule: locked things are blacked out) */
DQ.monName = m => !m ? '' : (m.boss || m.mini || m.tower || (S().beast.kills[m.id] || 0) > 0 || (DQ.fight && DQ.fight.mon && DQ.fight.mon.id === m.id)) ? m.name : 'Unknown creature';
DQ.sourceOf = id => {
  const it = D.ITEMS[id]; if (!it) return null;
  for (const kind of ['fish', 'wood', 'mine', 'thieve']) {
    const nodes = (D.NODES[kind] || []).filter(n => n.item === id).sort((a, b) => a.lvl - b.lvl);
    if (nodes.length) { const n = nodes.find(x => DQ.nodeHere(x)) || nodes[0]; return { kind, id: n.id, page: PAGE[kind], skill: n.skill, lvl: n.lvl, town: n.town, name: DQ.skillUnlocked(n.skill) && DQ.lvl(n.skill) >= n.lvl ? n.name : '???' }; }
  }
  if (id.startsWith('crop_')) return { kind: 'farm', page: 'farming', skill: 'farming', lvl:D.CROP[id.slice(5)]?.lvl||1, name: it.name };
  const animal = (D.ANIMALS || []).find(a => a.prod === id); if (animal) return { kind: 'animal', page: 'farming', skill: 'farming', lvl:animal.lvl, name: animal.name };
  const recipes = Object.values(D.RECIPES || {}).filter(r => r.out && r.out[id] && !r.treatise /* a treatise's recipe turns one thing into another both ways (js/treatises.js), so it is never where a thing comes from */ && (!r.secret || DQ.recipeUsable?.(r))).sort((a,b)=>a.lvl-b.lvl);
  const recipe=recipes.find(r=>Object.keys(r.out)[0]===id);
  const recipeSource=r=>({kind:'recipe',id:r.id,page:D.SK[r.skill].page,skill:r.skill,lvl:DQ.recipeLvl(r),town:r.town,name:r.name});
  const readyRecipe=recipes.find(r=>Object.keys(r.out)[0]===id&&DQ.skillUnlocked(r.skill)&&DQ.lvl(r.skill)>=DQ.recipeLvl(r)&&!(DQ.recipeGate?.(r))&&!DQ.recipeDiscovery?.(r));
  if(readyRecipe)return recipeSource(readyRecipe);
  const shops = Object.entries(D.SHOPS || {}).filter(([,list])=>list.includes(id)).map(([town])=>town);
  const shop=shops.find(t=>t===S().town)||shops.find(t=>DQ.townUnlocked(t));
  if(shop)return {kind:'shop',page:'shop',town:shop,name:'Shop'};
  /* animals off the one hunting ground (26 Nov 2026) are no source: they cannot be hunted any more */
  const monsters=D.MONLIST.filter(m=>(!m.hl||m.ground)&&!m.champ&&((m.drops||[]).some(d=>d[0]===id)||m.first===id)).sort((a,b)=>Number(!!a.boss)-Number(!!b.boss)||a.cl-b.cl);
  const fight=m=>({kind:'fight',id:m.id,page:'combat',town:m.town,name:DQ.monName(m)});
  const hunt = m => ({
    kind: 'hunt', id: m.id, page: 'hunting', skill: 'hunting',
    lvl: m.hl, town: m.town, name: DQ.monName(m)
  });
  const canHunt = m => DQ.isAnimal?.(m.id) && DQ.KIND_EXT?.hunt?.check(m.id) === '';
  const fightable = m => !DQ.isAnimal?.(m.id) && (m.boss || m.mini || DQ.areaForMonster?.(m.id)) &&
    (!m.boss || DQ.combatLvl() >= m.boss.req) && (!m.mini || DQ.combatLvl() >= m.mini.req);
  const quarry = DQ.skillUnlocked('hunting') && monsters.find(canHunt);
  if (quarry) return hunt(quarry);
  const reachable = monsters.find(m => m.town === S().town && fightable(m)) ||
    monsters.find(m => DQ.townUnlocked(m.town) && fightable(m));
  if (reachable) return fight(reachable);
  if(recipe)return recipeSource(recipe);
  /* nothing reachable yet: a later town's shop that sells it beats a rare drop from that town's creatures (20 Nov) */
  if(shops.length)return {kind:'shop',page:'shop',town:shops[0],name:'Shop'};
  if(monsters.length)return DQ.isAnimal?.(monsters[0].id) ? hunt(monsters[0]) : fight(monsters[0]);
  // Incidental outputs must not outrank a direct source or send a survey's feather requirement back to itself.
  const secondary=recipes.find(r=>DQ.skillUnlocked(r.skill)&&DQ.lvl(r.skill)>=DQ.recipeLvl(r)&&!DQ.recipeGate?.(r)&&!DQ.recipeDiscovery?.(r));
  if(secondary)return recipeSource(secondary);
  return DQ.depthByproductSource?.(id) || null;
};
const ingredient0=DQ.ingredientDiscovery;
/* Can the hero go and get it now (owner, 18 Dec 2026: the thing you need is the button to its source)? A source counts
   only when its skill is learned, its level met and its town reached; otherwise the line names what unlocks it. */
DQ.sourceReach = id => {
  const it = D.ITEMS[id]; if (!it) return { ok: false, lock: '' };
  const src = DQ.sourceOf(id), name = it.name;
  const lockOf = () => { const s = DQ.ingredientDiscovery(id); return (s && s.label) || 'No source you can reach yet'; };
  if (!src) return { ok: false, lock: lockOf() };
  if (src.skill && D.SK[src.skill] && !DQ.skillUnlocked(src.skill)) return { ok: false, src, lock: `Learn ${D.SK[src.skill].name} first` };
  if (src.skill && D.SK[src.skill] && src.lvl > 1 && DQ.lvl(src.skill) < src.lvl) return { ok: false, src, lock: `Needs ${D.SK[src.skill].name} ${src.lvl}` };
  if (src.town && D.TOWN[src.town] && !DQ.townUnlocked(src.town)) return { ok: false, src, lock: `Reach ${D.TOWN[src.town].name} first` };
  if (src.kind === 'recipe') { const r = D.RECIPES[src.id], disc = DQ.recipeDiscovery?.(r);
    if (disc) return { ok: false, src, lock: String(disc.reason || lockOf()).split(' • ')[0] };
    if (DQ.recipeGate?.(r)) return { ok: false, src, lock: lockOf() }; }
  const dest = (D.SK[src.skill] && D.SK[src.skill].name) || titleOf(src.page), verb = DQ.findVerb(id);
  const away = src.town && src.town !== S().town && D.TOWN[src.town] ? ` in ${D.TOWN[src.town].name}` : '';
  const lvl = src.skill && D.SK[src.skill] && src.lvl > 1 ? ` (${D.SK[src.skill].name} ${src.lvl})` : '';
  const what = id === 'coins' ? 'coins' : D.ITEMS[id] ? DQ.lowItem(D.ITEMS[id].name) : 'this';
  const how = src.kind === 'recipe' ? `${verb} ${what} in ${dest}${src.lvl > 1 ? ` (level ${src.lvl})` : ''}`
    : src.kind === 'shop' ? `Buy ${what} at the ${D.TOWN[src.town].name} shop`
    : src.kind === 'fight' ? `Loot ${what} from ${src.name}${away}`
    : src.kind === 'hunt' ? `Hunt the ${src.name.toLowerCase()}${lvl}`
    : src.kind === 'farm' ? `Grow ${what} on the farm${lvl}`
    : src.kind === 'animal' ? `Raise ${src.name} on the farm${lvl}`
    : `${verb} ${what} in ${dest} (${src.name}${src.lvl > 1 ? `, level ${src.lvl}` : ''})${away}`;
  return { ok: true, src, how, dest };
};
/* the action word that gets an item, from where it really comes from (owner, 29 Nov 2026: action words cue how to
   unlock it): Mine, Catch, Chop, Steal, Harvest, Farm, Smelt / Smith / Cook / Craft / Brew / Enchant, Hunt, Loot, Buy */
const FIND_VERB={fish:'Catch',wood:'Chop',mine:'Mine',thieve:'Steal',farm:'Harvest',animal:'Farm',hunt:'Hunt',fight:'Loot',shop:'Buy'};
const MAKE_VERB={smithing:'Smith',cooking:'Cook',crafting:'Craft',herbalism:'Brew',enchanting:'Enchant'};
/* by-products with no recipe or spot of their own: burnt food comes off the cooking fire, coppice poles off the stools */
const VERB_EXTRA={burnt:'Cook',coppice_pole:'Chop'};
DQ.findVerb=id=>{try{const src=DQ.sourceOf(id);if(src){if(src.kind==='recipe'){const r=D.RECIPES[src.id];if(r&&r.verb)return r.verb;return r&&r.skill==='smithing'&&(r.id.startsWith('smelt_')||(D.ITEMS[id]||{}).ic==='bar')?'Smelt':(r&&MAKE_VERB[r.skill])||'Make';}return FIND_VERB[src.kind]||'Find';}const s=ingredient0(id);return (s&&s.verb)||VERB_EXTRA[id]||'Find';}catch(e){return 'Find';}};
DQ.ingredientDiscovery=id=>{const src=DQ.sourceOf(id);if(!src){const lock=DQ.depthByproductLock?.(id);return lock?{...ingredient0(id),label:'No source you can reach yet: '+lock,none:true}:ingredient0(id);}
 if(src.skill&&D.SK[src.skill])return {...src,level:src.lvl||1,label:D.SK[src.skill].name+' '+(src.lvl||1)};
 if(src.kind==='shop')return {...src,label:'Shop, '+(DQ.townUnlocked(src.town)?D.TOWN[src.town].name:'reach a later town')};
 if(src.kind==='fight')return {...src,label:'Combat, creature drop'};
 return ingredient0(id);
};

const where = src => {
  const town = src.town && src.town !== S().town && !(src.kind !== 'shop' && D.NODE && DQ.nodeHere(D.NODE[src.kind + ':' + src.id])) ? ` in ${D.TOWN[src.town].name}` : '';
  const lvl = src.skill && src.lvl > 1 ? ` (${D.SK[src.skill].name} ${src.lvl})` : '';
  return `${src.name}${lvl}${town}`;
};
/* a compact button beside anything you are short of */
UI.routeChip = id => {
  const src=DQ.sourceOf(id);if(!src)return '';
  const unknown=DQ.itemDiscovered&&!DQ.itemDiscovered(id),locked=src.skill&&!DQ.skillUnlocked(src.skill);
  const label=unknown?DQ.findVerb(id)+' '+D.ITEMS[id].name+', '+DQ.ingredientDiscovery(id).label:`${VERB[src.kind]} ${D.ITEMS[id].name}: ${where(src)}${locked?', skill locked':''}`;
  const destination = (D.SK[src.skill] && D.SK[src.skill].name) || titleOf(src.page);
  return `<button class="route-chip route-icon skill-route" data-do="route" data-a="${id}" data-tip="text:${esc(label)}" aria-label="${esc(label)}">${UI.activityIcon(src.page)}<span class="route-label">${esc(destination)}</span></button>`;
};

/* follow a route, remembering where you came from */
const PLACES = { overview: 'Home', projects: 'Town projects', research: 'Scholarship', character: 'Inventory', quests: 'Quests', noticeboard: 'Notice board', people: 'People', combat: 'Combat', brewery: 'Brewery', enchanting: 'Enchanting', shop: 'Shop', map: 'Map', house: 'House', houses: 'Houses', hirelings: 'Workers', bank: 'Bank', tools: 'Tools', bestiary: 'Field guide', museum: 'Museum', achievements: 'Achievements', skillsummary: 'Skill levels', mastery: 'Mastery guilds', journal: 'Story', tower: 'Trial tower', bellraids: 'Bell Raids', activity: 'Activity', settings: 'Settings' };
const titleOf = page => (D.SK[page] && D.SK[page].name) || PLACES[page] || ((Object.values(D.SK).find(s => s.page === page) || {}).name) || 'the last page';
UI.placeName = titleOf;
/* The way back is a short trail, so a detour from a detour still leads to where you began: Notice board, Cooking, Fishing
   and back again (26 Dec 2026). Setting UI.returnTo adds a step and null forgets the trail; coming to a page that is on
   it drops that step and the ones after it. */
let trail = [];
const TRAIL = 6;
Object.defineProperty(UI, 'returnTo', { configurable: true, get: () => trail[trail.length - 1] || null,
  set: r => { if (!r) { trail = []; return; } const i = trail.findIndex(x => x.page === r.page); if (i >= 0) trail.length = i; trail.push(r); if (trail.length > TRAIL) trail.shift(); } });
const go = page => { DQ.go(page); };
Object.assign(UI.DO, {
  route: id => {
    const src = DQ.sourceOf(id); if (!src) return;
    if (UI.view !== src.page) UI.returnTo = { page: UI.view, label: titleOf(UI.view) };
    if (src.kind === 'shop' && src.town !== S().town) DQ.toast(`${D.ITEMS[id].name} is sold in ${D.TOWN[src.town].name}`);
    if (src.id && ['fish', 'wood', 'mine', 'thieve', 'recipe', 'fight'].includes(src.kind)) UI.taskChoice[src.page] = src.id;
    go(src.page);
  },
  routeback: () => { const r = trail.pop(); UI.routeSource = null; if (r) go(r.page); else UI.render(false); }
});
const render0 = UI.render;
UI.render = fresh => {
  render0(fresh);
  /* the return link sits in the page bar beside the page tabs and pinned quest, not as a row of its own */
  const bar = $('#routebar') || $('#view'); if (bar && bar.id === 'routebar') bar.innerHTML = '';
  const here = trail.findIndex(x => x.page === UI.view); if (here >= 0) trail.length = here;
  const r = UI.returnTo; if (!r) return;
  if (!bar || bar.querySelector('.returnbar')) return;
  bar.insertAdjacentHTML('afterbegin', `<div class="returnbar" role="navigation" aria-label="Return"><button class="btn sm skill-route" data-do="routeback" aria-label="Back to ${esc(r.label)}">${UI.activityIcon(r.page)}<span>Back to ${esc(r.label)}</span></button></div>`);
  /* no dismiss cross (owner, 7 Dec 2026: "a random cross that's not only out of its box but also does nothing"): the bar
     already goes when you use the menus or arrive back */
};
/* moving through the main menus is a fresh start, not a detour */
const hub0 = UI.DO.hub; if (hub0) UI.DO.hub = (...a) => { UI.returnTo = null; return hub0(...a); };

/* ---------- What a material is for ----------
   Built from the real recipes, village projects and quests, so it never goes stale. Shown in the item detail panel,
   the backpack selection bar and tooltips (not on the inventory cards themselves), with one route to a recipe that uses it. */
const usesCache = new Map();
const TAB_USE = { Bars: 'bars', Weapons: 'weapons', Armour: 'armour', Leather: 'leather armour', Bows: 'bows', Staves: 'staves', Arrows: 'ammunition', Jewellery: 'jewellery', Potions: 'potions' };
DQ.itemUses = id => {
  if (usesCache.has(id)) return usesCache.get(id);
  const out = [], recipes = Object.values(D.RECIPES || {}).filter(r => r.in && r.in[id]).sort((a, b) => a.lvl - b.lvl);
  const bySkill = {};
  recipes.forEach(r => { const k = D.SK[r.skill] ? D.SK[r.skill].name : r.skill; (bySkill[k] = bySkill[k] || new Set()).add(TAB_USE[r.tab] || (r.skill === 'cooking' ? 'meals' : (r.tab || '').toLowerCase())); });
  Object.entries(bySkill).forEach(([k, set]) => out.push(`${k} (${[...set].filter(Boolean).slice(0, 3).join(', ')})`));
  if ((D.CROPS || []).some(c => 'seed_' + c.id === id)) out.push('Farming (planting)');
  const it = D.ITEMS[id]; if (it && it.heal) out.push(`Eating (heals ${it.heal})`);
  if (id === 'rune') out.push('Magic (spell runes)');
  const proj = Object.values(D.PROJECTS || {}).filter(p => p.cost && p.cost[id]); if (proj.length) out.push(`Restoration (${proj.slice(0, 2).map(p => p.name.toLowerCase()).join(', ')})`);
  const quests = (D.QUESTS || []).filter(q => q.obj.some(o => o.ev === 'deliver' && o.key === id)); if (quests.length) out.push(`Quests (${quests.length})`);
  const r = { list: out, recipe: recipes.find(r => DQ.skillUnlocked(r.skill)) || recipes[0] || null };
  usesCache.set(id, r); return r;
};
const usesLine = id => { const u = DQ.itemUses(id); return u.list.length ? `Used for: ${u.list.join(', ')}` : ''; };
const tip0 = DQ.tips.item;
DQ.tips.item = id => { const h = tip0(id), line = usesLine(id); return h && line ? h + `<div class="uses">${esc(line)}</div>` : h; };
const detail1 = UI.detail;
UI.detail = (id, from) => {
  const h = detail1(id, from), it = id && D.ITEMS[id]; if (!it || it.slot) return h;
  const u = DQ.itemUses(id), line = usesLine(id); if (!line) return h;
  const r = u.recipe, go = r ? `<button class="btn sm" data-do="userecipe" data-a="${r.id}">${ico('arrow')} ${esc(D.SK[r.skill].name)}: ${esc(DQ.recipeDiscovered(r)?r.name:'Discover recipe ingredients')}</button>` : '';
  return h.replace(/<\/div>\s*$/, `${go}</div>`);
};
UI.DO.userecipe = id => { const r = D.RECIPES[id]; if (!r) return; UI.returnTo = { page: UI.view, label: titleOf(UI.view) }; UI.focusTask ? UI.focusTask(D.SK[r.skill].page, r.id, r.tab, r.skill) : go(D.SK[r.skill].page); };
/* ---------- One shared answer to "what is this, what is it for, how do I get it" (Nov 2026) ----------
   Generated from the game's own definitions every time, so it cannot drift: gathering spots (with skill level and
   whether they work from any town), recipes (with the ingredients you hold), shops in towns you have reached, creature
   drops (unmet creatures stay unnamed) and quest rewards. Used by every item tooltip and the inventory detail panel. */
DQ.sourcesOf = id => {
  const it = D.ITEMS[id], out = []; if (!it) return out;
  for (const kind of ['fish', 'wood', 'mine', 'thieve']) for (const n of (D.NODES[kind] || []).filter(n => n.item === id)) {
    const sk = D.SK[n.skill], lock = !DQ.skillUnlocked(n.skill) ? ` (learn ${sk.name} first)` : DQ.lvl(n.skill) < n.lvl ? ` (you are ${DQ.lvl(n.skill)})` : '';
    const where = DQ.nodeRegional(n) ? `only in ${DQ.townUnlocked(n.town) ? D.TOWN[n.town].name : 'a later region'}` : DQ.nodeDiscovered(n) ? 'from any town' : DQ.townUnlocked(n.town) ? `found in ${D.TOWN[n.town].name}, then from any town` : 'found in a later region';
    out.push({ pic: DQ.artImage('skill', n.skill, 32, '', ''), text: `${{ fish: 'Catch', wood: 'Chop', mine: 'Mine', thieve: 'Steal' }[kind]}: ${sk.name} ${n.lvl}${lock}`, note: where, ok: DQ.skillUnlocked(n.skill) && DQ.lvl(n.skill) >= n.lvl });
  }
  for (const r of Object.values(D.RECIPES).filter(r => r.out && r.out[id]).sort((a, b) => a.lvl - b.lvl).slice(0, 2)) {
    const ing = Object.entries(r.in).map(([k, n]) => `${DQ.fmt(Math.min(DQ.have(k), n))}/${n} ${D.ITEMS[k] ? D.ITEMS[k].name.toLowerCase() : k}`).join(', ');
    out.push({ pic: DQ.artImage('skill', r.skill, 32, '', ''), text: `Make: ${D.SK[r.skill].name} ${r.lvl}${!DQ.skillUnlocked(r.skill) ? ' (not learned yet)' : DQ.lvl(r.skill) < DQ.recipeLvl(r) ? ` (you are ${DQ.lvl(r.skill)})` : ''}`, note: ing, ok: DQ.skillUnlocked(r.skill) && DQ.lvl(r.skill) >= DQ.recipeLvl(r) && DQ.canMake && DQ.canMake(r) });
  }
  const shops = Object.entries(D.SHOPS || {}).filter(([t, l]) => l.includes(id) && DQ.townUnlocked(t)).map(([t]) => D.TOWN[t].name);
  if (shops.length) out.push({ pic: DQ.ico('shop'), text: 'Buy in the shop', note: `${shops.slice(0, 3).join(', ')}${shops.length > 3 ? '…' : ''}`, ok: shops.includes(D.TOWN[S().town].name) });
  const mons = D.MONLIST.filter(m => (!m.hl || !DQ.animalListed || DQ.animalListed(m)) && (m.drops || []).some(d => d[0] === id)), met = mons.filter(m => (S().beast.kills[m.id] || 0) > 0);
  if (met.length) out.push({ pic: DQ.monSprite(met[0], 32), text: `Dropped by ${met.slice(0, 2).map(m => m.name).join(', ')}`, note: mons.length > met.length ? 'and creatures you have not met' : '' });
  else if (mons.length && !it.unique) out.push({ pic: DQ.ico('paw'), text: 'Dropped by a creature', note: DQ.townUnlocked(mons[0].town) ? `around ${D.TOWN[mons[0].town].name}` : 'further down the road' });
  const qs = D.QUESTS.filter(q => !q.secret && q.reward && q.reward.items && q.reward.items[id] && DQ.questState(q) !== 'done');
  if (qs.length) out.push({ pic: DQ.ico('quest'), text: 'Quest reward', note: qs.slice(0, 2).map(q => q.name).join(', ') });
  return out;
};
/* the item's one line: what a charm does while worn, else its own line (sub or desc), else what a raw catch cooks into */
DQ.purposeOf = id => { const it = D.ITEMS[id]; if (!it) return ''; if (it.charm) { const n = it.charm.skill === 'research' ? 'Scholarship' : D.SK[it.charm.skill] ? D.SK[it.charm.skill].name : it.charm.skill; return it.charm.speed ? `While worn: ${n} ${Math.round(it.charm.speed * 100)}% faster` : `While worn: ${n} XP +${Math.round(it.charm.xp * 100)}%`; }
  return it.sub || it.desc || (!it.heal && UI.effectShort ? UI.effectShort(id) : '') || ''; };
const tipInfo0 = DQ.tips.item;
DQ.tips.item = id => {
  const h = tipInfo0(id); if (!h) return h;
  const p = DQ.purposeOf(id), src = DQ.sourcesOf(id);
  const line = p && !h.includes(esc(p)) ? `<div class="item-purpose">${esc(p)}</div>` : '';
  const add = src.length ? `<div class="tt-k">How to get this</div><ul class="tt-list">${src.map(x => `<li class="${x.ok ? 'ok' : ''}"><span class="tt-pic">${x.pic}</span><span class="tt-l">${esc(x.text)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</span></li>`).join('')}</ul>` : '';
  const withLine = line ? h.replace(/<div class="dim">(?=Worth|Can’t be sold)/, m => line + m) : h;
  return add ? withLine.replace(/<\/div>\s*$/, add + '</div>') : withLine;
};
})();
