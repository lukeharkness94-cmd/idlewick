/* The field guide as an album (Dec 2026, from the player: everything you work with, easy to navigate, a place to come
   back to and check your unlocks). Three parts side by side: an index of topics with how full each is, an album of
   picture tiles (the ones closest to a new entry first), and the selected page as a ladder of entries showing what
   each one gives and how far the next is. Creatures keep their six entries and full pages (js/bestiary.js); fish,
   trees, ores, pockets and recipes have five, filled in by doing them (js/mastery.js). Nothing here changes a rule. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
if (!Q.mastInfo) return;
const NODE_SK = { fish: 'fishing', wood: 'woodcutting', mine: 'mining', thieve: 'thieving' }, VERB = { fish: 'caught', wood: 'cut', mine: 'mined', thieve: 'picked', recipe: 'made', crop: 'harvested', animal: 'collected', brew: 'brewed', sail: 'voyages', train: 'traps laid', drill: 'drills', course: 'laps', capture: 'coaxed' };
const studyQ = m => D.QUESTS.find(q => S().q[q.id] && ['active', 'new'].includes(S().q[q.id].s) && q.obj.some((o, j) => o.ev === 'guide' && o.key === m.id && Q.objProg(q, S().q[q.id], j) < o.n));
/* ---------- one shape for everything in the book ---------- */
const creature = m => { const r = Q.research(m), R = D.RESEARCH.ranks, seen = r.rank > 0, sq = studyQ(m), prev = r.rank ? r.T[Math.min(r.rank, r.T.length) - 1] : 0;
  return { key: m.id, kind: 'creature', name: seen || sq ? m.name : '???', known: seen, quest: sq, filled: r.rank, total: R.length, n: r.kills, pct: r.next ? Math.max(0, Math.min(100, (r.kills - prev) / Math.max(1, r.next - prev) * 100)) : 100, left: r.next ? r.need : 0,
    art: size => Q.monSprite(m, size, seen || sq ? '' : 'sil'), sub: m.hl ? (seen ? `Hunting ${m.hl} · ${fmt(r.kills)} caught${Q.huntLureLine && Q.huntLureLine(m.id) ? ' · ' + Q.huntLureLine(m.id) : ''}` : `Hunting ${m.hl}`) : seen ? `Level ${m.cl}${m.boss ? ' boss' : m.mini ? ' challenge' : ''} · ${fmt(r.kills)} defeated` : `${D.TOWN[m.town].name}`,
    ladder: R.map((x, i) => ({ name: x[1], text: x[2], at: r.T[i], done: r.rank > i })), unit: 'defeated', m, lvl: m.hl || m.cl || 0 }; };
const material = (kind, x, sk, o = {}) => { const m = Q.mastInfo(kind, x.id), lvl = o.lvl != null ? o.lvl : x.lvl, open = ((o.open != null ? o.open : Q.lvl(sk) >= lvl) || m.n > 0) && (kind!=='recipe'||Q.recipeDiscovered(x)), itemId = o.itemId || (kind === 'recipe' ? Object.keys(x.out)[0] : x.item), it = D.ITEMS[itemId], need = kind==='recipe'&&Q.recipeDiscovery(x)?Q.recipeDiscovery(x).reason:o.need || `${D.SK[sk].name} ${lvl}`;
  const art = size => { try { if (o.art) return `<span class="${open ? '' : 'blackout'}">${o.art(size)}</span>`; if (NODE_SK[kind]) return `<span class="${open ? '' : 'blackout'}">${Q.artImage(kind, x.id, size, open ? '' : 'sil', x.name)}</span>`; } catch (e) {} return `<span aria-hidden="${!open}" class="activity-item-art guide-item ${open ? '' : 'blackout'}" style="--art-size:${size >= 96 ? 64 : size >= 64 ? 48 : 32}px">${it ? Q.itemIco(it) : ico('book')}</span>`; };
  return { key: x.id, kind, sk, name: open ? (o.name || x.name) : '???', known: m.n > 0, locked: !open, need, filled: m.stars, total: 5, n: m.n, pct: m.pct, left: m.next ? m.next - m.n : 0, art,
    sub: `${need}${m.n ? ` · ${fmt(m.n)} ${VERB[kind]}` : ''}`, itemId,
    ladder: Q.ENTRY_NAMES.map((nm, i) => ({ name: nm, text: Q.entryPerk(kind, i + 1), at: D.MASTERY_STEPS[i], done: m.stars > i })), unit: VERB[kind], lvl: +lvl || 0 }; };
const topics = () => { const t = [];
  for (const town of D.TOWNS) if (S().towns[town.id] && S().towns[town.id].visited) t.push({ id: 'c:' + town.id, group: 'Creatures', name: town.name, ic: 'attack', items: () => D.MONLIST.filter(m => m.town === town.id && !m.tower && !m.hl).sort((a, b) => a.cl - b.cl).map(creature) });
  /* animals are on the one hunting ground (26 Nov 2026), so they have one page, by Hunting level; an animal that has
     left the ground stays here once you have caught one */
  const animals = () => D.MONLIST.filter(m => m.hl && (Q.animalListed ? Q.animalListed(m) : true)).sort((a, b) => a.hl - b.hl);
  if (Q.skillUnlocked('hunting') || animals().some(m => S().beast.kills[m.id])) t.push({ id: 'c:hunt', group: 'Creatures', name: 'Hunting ground', ic: 'hunting', items: () => animals().map(creature) });
  for (const [kind, sk] of Object.entries(NODE_SK)) if ((D.NODES[kind] || []).length && Q.skillUnlocked(sk)) t.push({ id: kind, group: 'Gathering', name: D.SK[sk].name, ic: sk, items: () => [...D.NODES[kind]].sort((a, b) => a.lvl - b.lvl).map(x => material(kind, x, sk)) });
  const seen = new Set(); for (const r of Object.values(D.RECIPES)) if (!seen.has(r.skill) && D.SK[r.skill] && Q.skillUnlocked(r.skill)) { seen.add(r.skill); const sk = r.skill; t.push({ id: 'recipe:' + sk, group: 'Making', name: D.SK[sk].name, ic: sk, items: () => Object.values(D.RECIPES).filter(x => x.skill === sk && (!x.secret || (Q.recipeKnown && Q.recipeKnown(x.secret)))).sort((a, b) => a.lvl - b.lvl).map(x => material('recipe', x, sk)) }); }
  /* everything else you repeat: crops, livestock, potions, voyages and trap lines */
  if (Q.skillUnlocked('farming')) { t.push({ id: 'crop', group: 'Growing', name: 'Crops', ic: 'farming', items: () => [...D.CROPS].sort((a, b) => a.lvl - b.lvl).map(c => material('crop', c, 'farming', { itemId: 'crop_' + c.id })) });
    t.push({ id: 'animal', group: 'Growing', name: 'Livestock', ic: 'farming', items: () => [...D.ANIMALS].sort((a, b) => a.lvl - b.lvl).map(a => material('animal', a, 'farming', { itemId: a.prod })) }); }
  if (D.POTION_RECIPES && Q.skillUnlocked('herbalism')) t.push({ id: 'brew', group: 'Making', name: 'Potions', ic: 'herbalism', items: () => D.POTION_RECIPES.map(r => material('brew', { id: r.id, name: (D.ITEMS[r.id] || {}).name || r.id }, 'herbalism', { itemId: r.id, lvl: 1, open: !!(Q.canBrew && Q.canBrew(r)), need: 'Research its recipe' })) });
  if (D.VOYAGES && Q.skillUnlocked('sailing')) t.push({ id: 'sail', group: 'Gathering', name: 'Sailing', ic: 'sailing', items: () => [...D.VOYAGES].sort((a, b) => a.lvl - b.lvl).map(v => material('sail', v, 'sailing', { art: size => Q.artImage('skill', 'sailing', Math.min(64, size), '', v.name) })) });
  if (Q.lureLvl && (Q.skillUnlocked('beastmastery')||(Q.fieldAccessLevel&&Q.skillUnlocked('hunting')))) t.push({ id: 'train', group: 'Gathering', name: 'Trap lines', ic: Q.fieldAccessLevel?'hunting':'beastmastery', items: () => D.TOWNS.map(tw => material('train', { id: 'lure:' + tw.id, name: tw.name }, Q.fieldAccessLevel?'hunting':'beastmastery', { lvl: Q.lureLvl(tw.id), open: (Q.fieldAccessLevel?Q.fieldAccessLevel():Q.lvl('beastmastery')) >= Q.lureLvl(tw.id) && !!(S().towns[tw.id] && S().towns[tw.id].visited), art: size => Q.artImage('skill', Q.fieldAccessLevel?'hunting':'beastmastery', Math.min(64, size), '', tw.name) })) });
  /* Beastmastery captures (beast_capture.js): the mythical beasts, by Beastmastery level; one is named once you have
     tried to catch it */
  if (Q.KIND_EXT.capture && D.MYTHS && Q.skillUnlocked('beastmastery')) t.push({ id: 'capture', group: 'Gathering', name: 'Captures', ic: 'beastmastery', items: () => [...D.MYTHS].sort((a, b) => a.bl - b.bl).map(m => { const seen = Q.mythSeen ? Q.mythSeen(m.id) : false, open = Q.lvl('beastmastery') >= m.bl;
    return material('capture', { id: m.id, name: m.name, lvl: m.bl }, 'beastmastery', { open: open && seen, need: !open ? `Beastmastery ${m.bl}` : seen ? `Beastmastery ${m.bl} · ${D.CAPTURE_KINDS[m.kind].toLowerCase()}${Q.captureReadLine && Q.captureReadLine(m.id) ? ' · ' + Q.captureReadLine(m.id) : ''}` : 'Try to catch one', art: size => Q.artImage('creature', m.id, Math.min(64, size), seen ? '' : 'sil', seen ? m.name : 'Unknown beast') }); }) });
  /* practice yards (combat_skills.js): one topic per style you have practised or can practise */
  if (D.DRILLS) for (const [st, rows] of Object.entries(D.DRILLS)) t.push({ id: 'drill:' + st, group: 'Practice', name: D.SK[st].name, ic: st, items: () => rows.map(r => material('drill', { id: st + ':' + r.id, name: r.name, lvl: r.lvl }, st, { itemId: r.art })) });
  /* Athleticism's gauntlet (athletics.js): one page per course, its stations by level */
  if (D.ATH && Q.skillUnlocked('athletics')) for (const c of D.ATH_ORDER) t.push({ id: 'course:' + c, group: 'Practice', name: D.ATH[c].name, ic: 'athletics', items: () => D.ATH[c].rows.map(r => material('course', { id: r.id, name: r.name, lvl: r.lvl }, 'athletics', { art: size => Q.artImage('course', r.id, Math.min(64, size), '', r.name) })) });
  const order = ['Creatures', 'Gathering', 'Growing', 'Making', 'Practice']; t.sort((x, y) => order.indexOf(x.group) - order.indexOf(y.group));
  return t; };
/* the hearth pins the pages you have finished (js/remember.js): the same topics and entries as the book */
Q.guideTopics = topics;
/* ---------- the three parts ---------- */
const tile = (e, sel, near) => `<button class="gt ${sel ? 'on' : ''} ${e.filled >= e.total ? 'full' : ''} ${e.known ? '' : 'unk'} ${e.quest ? 'quest' : ''}" data-do="guidepick" data-a="${esc(e.key)}" aria-pressed="${!!sel}" ${e.locked ? `data-tip="text:${esc(e.need)}"` : ''} aria-label="${esc(e.name)}, ${e.filled} of ${e.total} entries"><span class="gt-art">${e.art(64)}</span><b>${esc(e.name)}</b><small class="gt-status">${e.quest ? 'Quest · ' : ''}${e.filled} / ${e.total} entries${near ? ' · Near next entry' : ''}</small>${e.known ? Q.studyBar(e.filled >= e.total ? 100 : e.pct, e.filled >= e.total) : ''}</button>`;
const pageOf = e => { const nextI = e.ladder.findIndex(l => !l.done), sq = e.quest;
  const rows = e.ladder.map((l, i) => `<li class="${l.done ? 'done' : i === nextI ? 'next' : 'later'}"><span class="gl-dot" aria-hidden="true">${l.done ? '✓' : i + 1}</span><div><b>${l.done || i === nextI ? esc(l.name) : '???'}</b>${l.done || i === nextI ? `<small>${esc(l.text)}</small>` : ''}${i === nextI && e.known ? `<span class="gl-prog"><span class="bar"><i style="width:${e.pct}%"></i></span><em class="mono">${fmt(e.n)} / ${fmt(l.at)}</em></span>` : ''}</div>${l.done || (i === nextI && e.known) ? '' : `<em class="gl-at mono">${fmt(l.at)}</em>`}</li>`).join('');
  const act = e.kind === 'creature' ? `<button class="btn primary" data-do="guide" data-a="${e.key}">${sq ? `Read it for ${esc(sq.giver)}` : 'Read the full page'}</button>${e.m && e.m.hl ? `<button class="btn" data-do="guidemat" data-a="creature" data-b="${esc(e.key)}">Hunt it</button>` : ''}` : e.locked ? `<span class="tag">${ico('lock')} ${esc(e.need)}</span>` : `<button class="btn primary" data-do="guidemat" data-a="${e.kind}" data-b="${esc(e.key)}">${esc((Q.guideRoute(e.kind, e.key) || {}).label || 'Go there')}</button>`;
  const discovery=Q.studyDiscovery?.(e.kind,e.key),discoveryHtml=discovery&&e.known?`<p class="guide-discovery">${ico('book')} ${esc(discovery.text)} · ${fmt(discovery.left)} more Guide progress</p>`:'';
  return `<section class="panel guide-page ${e.filled >= e.total ? 'full' : ''}"><div class="gp-head"><span class="gp-art" data-kind="${e.kind}" data-key="${esc(e.key)}" data-locked="${e.locked || (e.kind === 'creature' && !e.known) ? 1 : 0}">${e.art(96)}</span><div><span class="k">${e.filled} of ${e.total} entries</span><h2>${esc(e.name)}</h2><small>${esc(e.sub)}</small></div></div>${sq ? `<p class="study-tag">${ico('quest')}${esc(sq.giver)} asks you to read this</p>` : ''}${discoveryHtml}${Q.ui.rareProgressHtml && e.known ? Q.ui.rareProgressHtml(e.kind, e.key) : ''}<ol class="guide-ladder">${rows}</ol><div class="btnrow">${act}</div></section>`; };
const page0 = UI.V.bestiary;
UI.guideSel = {};
UI.V.bestiary = () => { if (UI.beastTab === 'pets') return page0();
  const T = topics(); let topic = T.find(t => t.id === UI.guideTopic) || T.find(t => t.id === 'c:' + S().town) || T[0]; if (!topic) return page0(); UI.guideTopic = topic.id;
  const items = topic.items(), near = items.filter(e => e.known && e.filled < e.total).sort((a, b) => b.pct - a.pct).slice(0, 4);
  const sel = items.find(e => e.key === UI.guideSel[topic.id]) || items.find(e => e.quest) || near[0] || items.find(e => !e.locked) || items[0];
  const fill = t => { const it = t.items(); return [it.reduce((n, e) => n + e.filled, 0), it.reduce((n, e) => n + e.total, 0)]; };
  let group = ''; const index = T.map(t => { const [a, b] = fill(t), head = t.group !== group ? `<span class="gi-group">${group = t.group}</span>` : ''; return `${head}<button class="gi ${t.id === topic.id ? 'on' : ''}" data-do="guidetopic" data-a="${t.id}" aria-pressed="${t.id === topic.id}">${ico(t.ic)}<b>${esc(t.name)}</b><em class="mono">${a}/${b}</em><span class="bar"><i style="width:${b ? a / b * 100 : 0}%"></i></span></button>`; }).join('');
  /* left to right in the order you unlock them (owner, 28 Nov 2026); the ones nearest their next entry keep their
     "Near next entry" line where they stand instead of jumping to the front */
  const [a, b] = fill(topic);
  return `<div class="guide-book"><nav class="panel guide-index" aria-label="Field guide topics"><span class="k">Field guide</span>${index}<button class="btn sm gi-eggs" data-do="go" data-a="collection">Beast eggs</button></nav>
    <section class="panel guide-album"><div class="phead"><div><span class="k">${esc(topic.group)}</span><h2>${esc(topic.name)}</h2></div></div>
      <div class="guide-entry-list">${items.map(e => tile(e, e === sel, near.includes(e))).join('')}</div></section>
    ${sel ? pageOf(sel) : ''}</div>`; };
UI.DO.guidetopic = a => { UI.guideTopic = a; UI.beastTab = null; UI.render(false); };
UI.DO.guidepick = a => { UI.guideSel[UI.guideTopic] = a; UI.render(false); };
/* older links that named a region still land on it */
UI.DO.guidetown = id => { UI.guideTopic = 'c:' + id; UI.render(false); };
/* a material's page takes you to it, selected, like any other route */
/* where every entry's button goes (owner, 6 Dec 2026: "on a chicken it still says 'fight it' and takes you to the combat
   even though a chicken isn't something to fight anymore ... check all the links take you to the right place"): one
   table read by the page's buttons, the full page's actions (js/bestiary.js) and tests/guide-links.cjs. Each route opens
   the page where you do that thing with the entry itself selected (AGENTS.md: routes select the exact target) and never
   starts, spends or claims anything; `key` names the selection the page reads, so the test can check it. */
const open = page => UI.view === page ? UI.render(false) : Q.go(page);
const farmPage = (list, id, size) => Math.max(0, Math.floor(list.findIndex(x => x.id === id) / size));
const ROUTE = {
  /* a hunting-ground animal is hunted, never fought; a creature is fought from its town's Combat page */
  creature: id => { const m = D.MON[id]; if (!m) return null;
    if (m.hl) return { label: 'Hunt it', page: 'hunting', key: 'hunting', id, go: () => UI.DO.huntground ? UI.DO.huntground(id) : open('hunting') };
    return { label: 'Fight it', page: 'combat', key: 'combat', id, go: () => { UI.taskChoice.combat = id; open('combat'); } }; },
  recipe: id => { const r = D.RECIPES[id]; if (!r) return null; const sk = r.skill, page = D.SK[sk].page || sk;
    /* the shared recipe route (ux_update.js, crosslinks.js): its category and row, the page's recipe workspace
       (Herbalism's Preparations, Enchanting's Inscribe & infuse, Exploration's Surveys) and the card itself */
    return { label: 'Go there', page, key: sk, id, go: () => { UI.taskChoice[sk] = id; UI.focusTask(page, id); } }; },
  crop: id => ({ label: 'Go there', page: 'farming', key: 'seed', id, go: () => { UI.seed = id; UI.farmRoute = id; UI.estateTab = 'seeds'; UI.estateSection = 'seeds'; UI.tab.farmSection = 'crops';
    UI.estateSeedPage = farmPage(D.CROPS.filter(c => Q.have('seed_' + c.id)), id, innerWidth <= 860 ? 4 : 6); open('farming'); if (UI.estateSection !== 'seeds') { UI.estateSection = 'seeds'; UI.render(false); } } }),
  /* livestock is bought and kept on the farm: the pens and their livestock market */
  animal: id => ({ label: 'Go there', page: 'farming', key: 'farmAnimal', id, go: () => { UI.farmAnimal = id; UI.estateTab = 'animals'; UI.estateSection = 'animals'; UI.tab.farmSection = 'livestock';
    UI.estateMarketPage = farmPage(D.ANIMALS, id, innerWidth <= 860 ? 3 : 6); open('farming'); if (UI.estateSection !== 'animals') { UI.estateSection = 'animals'; UI.render(false); } } }),
  brew: id => ({ label: 'Go there', page: 'brewery', key: 'potion', id, go: () => { UI.tab['cross:brewery'] = 'potions'; open('brewery'); } }),
  sail: id => ({ label: 'Go there', page: 'sailing', key: 'sailing', id, go: () => { UI.tab.sailingDock = 'depart'; UI.taskChoice.sailing = id; open('sailing'); } }),
  train: id => ({ label: 'Go there', page: 'hunting', key: 'hunting', id, go: () => { UI.huntMode = 'field'; UI.taskChoice.hunting = id; open('hunting'); } }),
  capture: id => ({ label: 'Catch it', page: 'beastmastery', key: 'beastmastery', id, go: () => UI.DO.capturepick ? UI.DO.capturepick(id) : open('beastmastery') }),
  course: id => ({ label: 'Go there', page: 'athletics', key: 'athletics', id, go: () => UI.focusCourse ? UI.focusCourse(id) : open('athletics') }),
  drill: id => { const st = String(id).split(':')[0]; return { label: 'Go there', page: st, key: st, id, go: () => { UI.taskChoice[st] = id; open(st); if (UI.DO.styletab) UI.DO.styletab(st, 'drill'); } }; }
};
for (const [kind, sk] of Object.entries(NODE_SK)) ROUTE[kind] = id => ({ label: 'Go there', page: D.SK[sk].page || sk, key: sk, id, go: () => { UI.taskChoice[sk] = id; UI.spot = { id, until: Date.now() + 2600 }; open(D.SK[sk].page || sk); } });
Q.guideRoute = (kind, id) => ROUTE[kind] ? ROUTE[kind](id) : null;
UI.DO.guidemat = (kind, id) => { const r = Q.guideRoute(kind, id); if (r) r.go(); };
/* brewing fills a potion's page; its entries are a chance of a second bottle */
const brew0 = Q.brew; if (brew0) Q.brew = id => { const ok = brew0(id); if (ok) { Q.mastTick({ kind: 'brew', id }); if (Q.chance(Q.mastExtra('brew', id))) { Q.give(id, 1); Q.toast && Q.toast('A second bottle!'); } } return ok; };
})();
