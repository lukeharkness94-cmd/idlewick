/* Why you need it, not just what it makes (Nov 2026). Seeds, fish, ore and planks said what they produce but not why
   you want them now. This reads the live save and names, in priority order, the real uses that apply to you today:
   a project you could finish in this town, a hand-in for an active quest, a research step, the next ship you could
   build, or the recipe it feeds. Each use links straight to the place that uses it. Nothing is shown that is not true. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
const held = k => k === 'coins' ? S().coins : Q.have(k);
Q.usesOf = id => {
  const it = D.ITEMS[id], out = []; if (!it || it.type === 'tool') return out;
  /* 1 a restoration here that still needs it (the pinned one first) */
  const projects = Object.keys(D.PROJECTS || {}).filter(k => D.PROJECTS[k].town === S().town && !S().projects[k] && (Q.projectNeed(k)[id] || 0) > 0)
    .sort((a, b) => (S().pinnedProject === b) - (S().pinnedProject === a));
  /* the real shortfall: deliveries, the pack and accepted substitutes count (Project Tracker, 14 Dec 2026) */
  for (const k of projects.slice(0, 1)) { const short = Object.fromEntries(Q.projectShortfall(k))[id] || 0;
    out.push({ k: 'project', text: `${D.PROJECTS[k].name}: ${short ? `${fmt(short)} more needed` : 'Enough held'}`, go: { do: 'openproject', a: k, label: 'Open project' } }); }
  /* 2 a hand-in an active quest asks for */
  for (const q of D.QUESTS) { if (Q.questState(q) !== 'active') continue; const st = S().q[q.id], o = q.obj.find((o, j) => o.ev === 'deliver' && o.key === id && Q.objProg(q, st, j) < o.n); if (o) { out.push({ k: 'quest', text: `Hand-in for “${q.name}” (${fmt(o.n - Q.objProg(q, st, q.obj.indexOf(o)))} more)`, go: { do: 'go', a: 'quests', label: 'Quests' } }); break; } }
  /* or somebody a quest sends you to with it, or a supper it promises (js/quest_people.js, js/quest_story.js) */
  if (!out.some(u => u.k === 'quest')) for (const q of D.QUESTS) { if (Q.questState(q) !== 'active') continue; const st = S().q[q.id], due = (o, j) => Q.objProg(q, st, j) < o.n;
    const o = q.obj.find((o, j) => due(o, j) && (o.give && o.give.item === id || o.ev === 'host' && q.host && q.host.item === id)); if (!o) continue;
    out.push({ k: 'quest', text: `${o.give ? `For ${o.key}` : `Supper for ${o.key}`}, in “${q.name}” (${fmt(o.give ? o.give.n : q.host.n)} needed)`, go: { do: 'openquest', a: q.id, label: 'Quests' } }); break; }
  /* 3 a research step that spends it */
  const tech = (D.TECHS || []).find(t => t.cost && t.cost[id] && !(Q.techDone && Q.techDone(t.id)) && (!t.req || t.req.every(r => Q.techDone(r))));
  if (tech) out.push({ k: 'research', text: `Needed for ${tech.name.replace(/ (I|II|III|IV)$/, '')} research (${fmt(Math.min(held(id), tech.cost[id]))}/${fmt(tech.cost[id])})`, go: { do: 'go', a: 'research', label: 'Scholarship' } });
  /* 4 the next boat you could build */
  const boat = (D.BOATS || []).find(([bid]) => !Q.have(bid)); if (boat) { const need = boat[5]; if (need[id]) out.push({ k: 'boat', text: `Next ship: the ${boat[1].toLowerCase()} (${fmt(Math.min(held(id), need[id]))}/${fmt(need[id])})`, go: { do: 'shipyardopen', a: boat[0], label: 'Ship screen' } }); }
  /* 5 a recipe you can already make with it */
  if (out.length < 3) { const r = Object.values(D.RECIPES).filter(r => r.in && r.in[id] && r.skill !== 'carpentry' && Q.skillUnlocked(r.skill) && Q.recipeLvlOk(r) && Q.recipeDiscovered(r)).sort((a, b) => b.lvl - a.lvl)[0];
    if (r) { const o = Object.keys(r.out)[0]; out.push({ k: 'recipe', text: `${{ cooking: 'Cooks into', smithing: 'Smelts or smiths into', crafting: 'Crafts into' }[r.skill] || 'Makes'} ${D.ITEMS[o] ? D.ITEMS[o].name.toLowerCase() : o}`, go: { do: 'focusrecipe', a: r.id, page: D.SK[r.skill].page || r.skill, label: D.SK[r.skill].name } }); } }
  /* 6 a seed grows into a crop worth something */
  if (!out.length && id.startsWith('seed_')) out.push({ k: 'farm', text: 'Plant these seeds in a field plot', go: { do: 'go', a: 'farming', label: 'Farm' } });
  return out.slice(0, 3);
};
/* a recipe use opens that exact recipe, selected and not started (browsing never starts anything) */
UI.DO.focusrecipe = id => { const r = D.RECIPES[id]; if (r) UI.focusTask(D.SK[r.skill].page || r.skill, id); };
Q.usesHtml = (id, cls = '') => { const u = Q.usesOf(id); if (!u.length) return ''; return `<ul class="item-uses ${cls}" aria-label="Why you need this">${u.map(x => `<li class="u-${x.k}"><span>${esc(x.text)}</span>${x.go ? `<button class="linkish" data-do="${x.go.do}" data-a="${esc(x.go.a)}">${esc(x.go.label)}</button>` : ''}</li>`).join('')}</ul>`; };
/* in every item tooltip and inventory panel */
const tip0 = Q.tips.item;
Q.tips.item = id => { const h = tip0(id); if (!h) return h; const u = Q.usesOf(id); if (!u.length) return h;
  const add = `<div class="tt-k">Why you need this</div><ul class="tt-list">${u.map(x => `<li class="ok"><span class="tt-l">${esc(x.text)}</span></li>`).join('')}</ul>`; return h.replace(/<\/div>\s*$/, add + '</div>'); };
/* on the activity page: under the selected task, the item it makes and why you want it now */
/* the same list kept true while only counts move (js/count_patch.js): changed only when it would read differently */
UI.freshUses = () => { const sc = document.querySelector('#view .activity-scene[data-task]'), had = document.querySelector('#view .item-uses'); if (!sc || !had) return true;
  const id = itemOf(sc), t = document.createElement('template'); t.innerHTML = id && Q.usesHtml(id) || ''; const now = t.content.firstElementChild; if (!now) return false;
  const texts = e => [...e.querySelectorAll('li>span:first-child')], a = texts(had), b = texts(now); if (a.length !== b.length || had.querySelectorAll('button').length !== now.querySelectorAll('button').length) return false;
  a.forEach((e, i) => { if (e.textContent !== b[i].textContent) e.textContent = b[i].textContent; }); return true; };
const itemOf = el => { const kind = el.dataset.kind, task = el.dataset.task; if (!task) return null;
  if (kind === 'recipe') { const r = D.RECIPES[task]; return r ? Object.keys(r.out)[0] : null; }
  const n = D.NODE && D.NODE[kind + ':' + task]; return n ? n.item : null; };
const render0 = UI.render;
UI.render = function (...a) { const r = render0.apply(this, a);
  try { const sc = document.querySelector('#view .activity-scene[data-task]'), box = sc && document.querySelector('#view .activity-caption .task-summary');
    const detail = box && (box.closest('.activity-detail') || box);
    if (sc && detail && !detail.querySelector('.item-uses')) { const id = itemOf(sc); const h = id && Q.usesHtml(id); if (h) detail.insertAdjacentHTML('beforeend', h); }
    /* gear you can make shows its stats against what you wear (owner, 26 Nov 2026: "smithing an item or weapon doesn't
       show you its stats if you were to smith it, let alone compared to your own") */
    const r = sc && sc.dataset.kind === 'recipe' ? D.RECIPES[sc.dataset.task] : sc && D.RECIPES[sc.dataset.task];
    const oid = r && Object.keys(r.out)[0], o = oid && D.ITEMS[oid];
    /* only what changes, as chips (owner, 12 Dec 2026: "far too much information on the skills screens. The items just
       need to show +1 health or something"); the full comparison stays in the shop and the item's own panel */
    if (box && o && (o.slot || o.type === 'tool') && !(Q.recipeDiscovery && Q.recipeDiscovery(r)) && UI.gearChange && !box.querySelector('.recipe-gear')) { const c = UI.gearChange(oid); if (c) box.insertAdjacentHTML('afterbegin', `<div class="recipe-gear">${c}</div>`); }
  } catch (e) { /* the page is still usable without it */ }
  return r; };
})();
