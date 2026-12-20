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
    ladder: R.map((x, i) => ({ name: x[1], text: x[2], at: r.T[i], done: r.rank > i })), unit: 'defeated', m, lvl: m.hl || m.cl || 0,
    /* met: seen at least once; open: you can meet it now (its town reached, or the Hunting level for an animal) */
    met: seen, town: m.hl ? 'hunt' : m.town, ...(() => { const open = m.hl ? Q.skillUnlocked('hunting') && Q.lvl('hunting') >= m.hl : !!(S().towns[m.town] && S().towns[m.town].visited);
      return { locked: !open && !seen, need: m.hl ? (Q.skillUnlocked('hunting') ? `Hunting ${m.hl}` : 'Learn Hunting') : `Reach ${D.TOWN[m.town].name}` }; })() }; };
const material = (kind, x, sk, o = {}) => { const m = Q.mastInfo(kind, x.id), lvl = o.lvl != null ? o.lvl : x.lvl, open = ((o.open != null ? o.open : Q.lvl(sk) >= lvl) || m.n > 0) && (kind!=='recipe'||Q.recipeDiscovered(x)), itemId = o.itemId || (kind === 'recipe' ? Object.keys(x.out)[0] : x.item), it = D.ITEMS[itemId], need = kind==='recipe'&&Q.recipeDiscovery(x)?Q.recipeDiscovery(x).reason:o.need || `${D.SK[sk].name} ${lvl}`;
  const art = size => { try { if (o.art) return `<span class="${open ? '' : 'blackout'}">${o.art(size)}</span>`; if (NODE_SK[kind]) return `<span class="${open ? '' : 'blackout'}">${Q.artImage(kind, x.id, size, open ? '' : 'sil', x.name)}</span>`; } catch (e) {} return `<span aria-hidden="${!open}" class="activity-item-art guide-item ${open ? '' : 'blackout'}" style="--art-size:${size >= 96 ? 64 : size >= 64 ? 48 : 32}px">${it ? Q.itemIco(it) : ico('book')}</span>`; };
  return { key: x.id, kind, sk, name: open ? (o.name || x.name) : '???', known: m.n > 0, locked: !open, need, filled: m.stars, total: 5, n: m.n, pct: m.pct, left: m.next ? m.next - m.n : 0, art,
    sub: `${need}${m.n ? ` · ${fmt(m.n)} ${VERB[kind]}` : ''}`, itemId,
    ladder: Q.ENTRY_NAMES.map((nm, i) => ({ name: nm, text: Q.entryPerk(kind, i + 1), at: D.MASTERY_STEPS[i], done: m.stars > i })), unit: VERB[kind], lvl: +lvl || 0,
    met: m.n > 0, town: x.town || null, course: o.course }; };
/* the chapters (owner, 7 Dec 2026; docs/field-guide-plan.md): the rail lists chapters only, each chapter's sections come
   from js/guide_sections.js, and regions are chips inside the chapters where every entry has a town */
const SEC = Q.GUIDE_SECTIONS;
const topics = () => { const t = [];
  /* every creature in one chapter: the ones you fight by town, the hunting ground's animals (an animal that has left the
     ground stays once caught), the towers' copies left out as before */
  t.push({ id: 'creatures', group: 'Creatures', name: 'Creatures', ic: 'attack', regions: true,
    items: () => D.MONLIST.filter(m => !m.tower && (!m.hl || (Q.animalListed ? Q.animalListed(m) : true))).map(creature) });
  for (const [kind, sk] of Object.entries(NODE_SK)) if ((D.NODES[kind] || []).length && Q.skillUnlocked(sk)) t.push({ id: kind, group: 'Gathering', name: D.SK[sk].name, ic: sk, regions: true, items: () => D.NODES[kind].map(x => material(kind, x, sk)) });
  const seen = new Set(); for (const r of Object.values(D.RECIPES)) if (!seen.has(r.skill) && D.SK[r.skill] && Q.skillUnlocked(r.skill)) { seen.add(r.skill); const sk = r.skill; t.push({ id: 'recipe:' + sk, group: 'Making', name: D.SK[sk].name, ic: sk, items: () => Object.values(D.RECIPES).filter(x => x.skill === sk && (!x.secret || (Q.recipeKnown && Q.recipeKnown(x.secret)))).map(x => material('recipe', x, sk)) }); }
  /* everything else you repeat: crops, livestock, potions, voyages and trap lines */
  if (Q.skillUnlocked('farming')) { t.push({ id: 'crop', group: 'Growing', name: 'Crops', ic: 'farming', items: () => D.CROPS.map(c => material('crop', c, 'farming', { itemId: 'crop_' + c.id })) });
    t.push({ id: 'animal', group: 'Growing', name: 'Livestock', ic: 'farming', items: () => D.ANIMALS.map(a => material('animal', a, 'farming', { itemId: a.prod })) }); }
  if (D.POTION_RECIPES && Q.skillUnlocked('herbalism')) t.push({ id: 'brew', group: 'Making', name: 'Potions', ic: 'herbalism', items: () => D.POTION_RECIPES.map(r => material('brew', { id: r.id, name: (D.ITEMS[r.id] || {}).name || r.id }, 'herbalism', { itemId: r.id, lvl: 1, open: !!(Q.canBrew && Q.canBrew(r)), need: 'Research its recipe' })) });
  if (D.VOYAGES && Q.skillUnlocked('sailing')) t.push({ id: 'sail', group: 'Gathering', name: 'Sailing', ic: 'sailing', items: () => D.VOYAGES.map(v => material('sail', v, 'sailing', { art: size => Q.artImage('skill', 'sailing', Math.min(64, size), '', v.name) })) });
  if (Q.lureLvl && (Q.skillUnlocked('beastmastery')||(Q.fieldAccessLevel&&Q.skillUnlocked('hunting')))) t.push({ id: 'train', group: 'Gathering', name: 'Trap lines', ic: Q.fieldAccessLevel?'hunting':'beastmastery', items: () => D.TOWNS.map(tw => material('train', { id: 'lure:' + tw.id, name: tw.name }, Q.fieldAccessLevel?'hunting':'beastmastery', { lvl: Q.lureLvl(tw.id), open: (Q.fieldAccessLevel?Q.fieldAccessLevel():Q.lvl('beastmastery')) >= Q.lureLvl(tw.id) && !!(S().towns[tw.id] && S().towns[tw.id].visited), art: size => Q.artImage('skill', Q.fieldAccessLevel?'hunting':'beastmastery', Math.min(64, size), '', tw.name) })) });
  /* Beastmastery captures (beast_capture.js): the mythical beasts, by Beastmastery level; one is named once you have
     tried to catch it */
  if (Q.KIND_EXT.capture && D.MYTHS && Q.skillUnlocked('beastmastery')) t.push({ id: 'capture', group: 'Gathering', name: 'Captures', ic: 'beastmastery', items: () => D.MYTHS.map(m => { const seen = Q.mythSeen ? Q.mythSeen(m.id) : false, open = Q.lvl('beastmastery') >= m.bl;
    return material('capture', { id: m.id, name: m.name, lvl: m.bl }, 'beastmastery', { open: open && seen, need: !open ? `Beastmastery ${m.bl}` : seen ? `Beastmastery ${m.bl} · ${D.CAPTURE_KINDS[m.kind].toLowerCase()}${Q.captureReadLine && Q.captureReadLine(m.id) ? ' · ' + Q.captureReadLine(m.id) : ''}` : 'Try to catch one', art: size => Q.artImage('creature', m.id, Math.min(64, size), seen ? '' : 'sil', seen ? m.name : 'Unknown beast') }); }) });
  /* practice yards (combat_skills.js): one chapter, a section per style */
  if (D.DRILLS) t.push({ id: 'drill', group: 'Practice', name: 'Practice yards', ic: 'attack', items: () => Object.entries(D.DRILLS).flatMap(([st, rows]) => rows.map(r => material('drill', { id: st + ':' + r.id, name: r.name, lvl: r.lvl }, st, { art: size => Q.artImage('drill', st + ':' + r.id, size, '', r.name) }))) });
  /* Athleticism's gauntlet (athletics.js): one chapter, a section per course */
  if (D.ATH && Q.skillUnlocked('athletics')) t.push({ id: 'course', group: 'Practice', name: 'Athleticism', ic: 'athletics', items: () => D.ATH_ORDER.flatMap(c => D.ATH[c].rows.map(r => material('course', { id: r.id, name: r.name, lvl: r.lvl }, 'athletics', { course: D.ATH[c].name, art: size => Q.artImage('course', r.id, Math.min(64, size), '', r.name) }))) });
  const order = ['Creatures', 'Gathering', 'Growing', 'Making', 'Practice']; t.sort((x, y) => order.indexOf(x.group) - order.indexOf(y.group));
  /* each entry knows its section; within a section, by level (unlock order, owner 28 Nov 2026) */
  for (const tp of t) { const raw = tp.items; tp.items = () => raw().map(e => (e.sec = SEC.of(tp.id, e), e)).sort((a, b) => a.lvl - b.lvl); }
  return t; };
/* the hearth pins the pages you have finished (js/remember.js): the same topics and entries as the book */
Q.guideTopics = topics;
/* older links named a topic per town, per style or per course; they land on the chapter (with its region chip) */
const ALIAS = id => { id = String(id || ''); if (id.startsWith('c:')) return { topic: 'creatures', region: id.slice(2) };
  if (id.startsWith('drill:')) return { topic: 'drill' }; if (id.startsWith('course:')) return { topic: 'course' }; return { topic: id }; };
Q.guideAlias = ALIAS;
/* ---------- counts: things met (the bar) and entries filled (the completionist layer) ---------- */
/* the counts cover what you can reach (owner, 19 Dec 2026, polish sweep: a new hero read "0 of 146 met"): an entry counts
   once met, or once its town is reached (the hunting ground's by Hunting level), or, with no town, once it is open */
const reached = e => e.met || (e.town === 'hunt' ? !e.locked : e.town ? !!(S().towns[e.town] && S().towns[e.town].visited) : !e.locked);
Q.guideCounts = reached;
const count = all => { const list = all.filter(reached); return { met: list.filter(e => e.met).length, n: list.length, filled: list.reduce((a, e) => a + e.filled, 0), total: list.reduce((a, e) => a + e.total, 0) }; };
const countLine = c => `${fmt(c.met)} of ${fmt(c.n)} met · ${fmt(c.filled)} of ${fmt(c.total)} entries`;
Q.guideCount = count;
/* near its next entry: met, not full, at least three quarters of the way */
const isNear = e => e.met && e.filled < e.total && e.pct >= 75;
Q.guideNear = isNear;
/* ---------- filters, per chapter: region, near completion, undiscovered (saved); search (this visit only) ---------- */
UI.guideQ = UI.guideQ || {}; UI.guideExpanded = UI.guideExpanded || new Set();
const filt = id => { const st = S().settings || {}; st.guideFilter = st.guideFilter || {}; return st.guideFilter[id] = st.guideFilter[id] || {}; };
const townName = id => id === 'hunt' ? 'Hunting ground' : (D.TOWN[id] || {}).name || id;
const regionsOf = (topic, items) => { if (!topic.regions) return []; const out = D.TOWNS.filter(t => S().towns[t.id] && S().towns[t.id].visited && items.some(e => e.town === t.id)).map(t => t.id);
  if (items.some(e => e.town === 'hunt' && (e.met || !e.locked))) out.push('hunt'); return out; };
/* ---------- the parts ---------- */
const pips = e => `<span class="gt-pips" aria-hidden="true">${Array.from({ length: e.total }, (_, i) => `<i class="${i < e.filled ? 'on' : ''}"></i>`).join('')}</span>`;
const tile = (e, sel, showTown) => { const near = isNear(e), full = e.filled >= e.total, fresh = !e.met && !e.locked;
  const tip = e.locked ? e.need : near ? `Near its next entry · ${fmt(e.left)} more` : fresh ? `Not met yet · ${e.need || ''}` : '';
  return `<button class="gt ${sel ? 'on' : ''} ${full ? 'full' : ''} ${e.met ? '' : 'unk'} ${near ? 'near' : ''} ${fresh ? 'fresh' : ''} ${e.quest ? 'quest' : ''}" data-do="guidepick" data-a="${esc(e.key)}" aria-pressed="${!!sel}" ${tip ? `data-tip="text:${esc(tip)}"` : ''} aria-label="${esc(e.name)}, ${e.filled} of ${e.total} entries${near ? ', near its next entry' : ''}"><span class="gt-art">${e.art(64)}</span><b>${esc(e.name)}</b>${pips(e)}${showTown && e.town ? `<small class="gt-town">${esc(townName(e.town))}</small>` : ''}</button>`; };
const section = (topic, name, list, sel, showTown, flat) => { const c = count(list), key = topic.id + '|' + name;
  const head = `<header class="gs-head"><h3>${esc(name)}</h3><span class="gs-count">${countLine(c)}</span><span class="bar" aria-hidden="true"><i style="width:${c.n ? c.met / c.n * 100 : 0}%"></i></span></header>`;
  if (flat) return `<section class="gs">${head}<div class="guide-entry-list">${list.map(e => tile(e, e === sel, showTown)).join('')}</div></section>`;
  /* the undiscovered fold into one row; the next one or two you can meet now lead it (owner, 7 Dec 2026) */
  const unmet = list.filter(e => !e.met), lead = unmet.filter(e => !e.locked).slice(0, 2), rest = unmet.filter(e => !lead.includes(e)), shown = list.filter(e => e.met || lead.includes(e));
  const open = UI.guideExpanded.has(key) || rest.includes(sel), next = rest.find(e => !e.locked) || rest[0];
  const more = rest.length ? `<button class="btn gs-more" data-do="guidemore" data-a="${esc(key)}" aria-expanded="${open}">${open ? 'Hide the rest' : `${rest.length} still to discover here`}${!open && next && next.locked ? `<small>${esc(next.need)}</small>` : ''}</button>` : '';
  return `<section class="gs">${head}${shown.length ? `<div class="guide-entry-list">${shown.map(e => tile(e, e === sel, showTown)).join('')}</div>` : ''}${more}${open && rest.length ? `<div class="guide-entry-list gs-rest">${rest.map(e => tile(e, e === sel, showTown)).join('')}</div>` : ''}</section>`; };
/* Next up: the few things you could do now that are nearest a new entry, then one or two not yet met (owner, 7 Dec
   2026: the check-in surface; no pop-ups, no badges) */
const nextUp = all => { const pool = all.filter(x => !x.e.locked && Q.guideRoute(x.e.kind, x.e.key));
  const near = pool.filter(x => x.e.met && x.e.filled < x.e.total && x.e.pct >= 50).sort((a, b) => b.e.pct - a.e.pct).slice(0, 3);
  const fresh = pool.filter(x => !x.e.met && x.e.lvl > 0).sort((a, b) => a.e.lvl - b.e.lvl).slice(0, 5 - near.length > 2 ? 2 : 5 - near.length);
  return near.concat(fresh).slice(0, 5); };
const nextHtml = list => list.length ? `<section class="panel guide-next" aria-label="Next up"><span class="k">Next up</span><div class="gn-row">${list.map(({ t, e }) => `<button class="gn" data-do="guidenext" data-a="${esc(t.id + '|' + e.kind + '|' + e.key)}" aria-label="${esc(e.met ? e.name : 'Not met yet')}: ${esc((Q.guideRoute(e.kind, e.key) || {}).label || 'Go there')}"><span class="gn-art">${e.kind !== 'creature' && e.itemId && D.ITEMS[e.itemId] ? Q.artImage('item', e.itemId, 32, '', e.met ? e.name : '') : e.art(32)}</span><b>${esc(e.met ? e.name : e.name === '???' ? 'Not met yet' : e.name)}</b><small>${e.met ? `${fmt(e.left)} to next entry` : ['New', e.lvl > 0 ? 'Lv ' + e.lvl : '', e.town ? esc(townName(e.town)) : ''].filter(Boolean).join(' · ') /* two unmet cards told apart by level (polish run, 12 Dec 2026) */}</small></button>`).join('')}</div></section>` : '';
const pageOf = e => { const nextI = e.ladder.findIndex(l => !l.done), sq = e.quest;
  const rows = e.ladder.map((l, i) => `<li class="${l.done ? 'done' : i === nextI ? 'next' : 'later'}"><span class="gl-dot" aria-hidden="true">${l.done ? '✓' : i + 1}</span><div><b>${l.done || i === nextI ? esc(l.name) : '???'}</b>${l.done || i === nextI ? `<small>${esc(l.text)}</small>` : ''}${i === nextI && e.known ? `<span class="gl-prog"><span class="bar"><i style="width:${e.pct}%"></i></span><em class="mono">${fmt(e.n)} / ${fmt(l.at)}</em></span>` : ''}</div>${l.done || (i === nextI && e.known) ? '' : `<em class="gl-at mono">${fmt(l.at)}</em>`}</li>`).join('');
  const act = e.kind === 'creature' ? (`<button class="btn primary" data-do="guide" data-a="${e.key}">${sq ? `Read it for ${esc(sq.giver)}` : 'Read the full page'}</button>${e.m && e.m.hl ? `<button class="btn" data-do="guidemat" data-a="creature" data-b="${esc(e.key)}">Hunt it</button>` : ''}${e.locked ? `<span class="tag">${ico('lock')} ${esc(e.need)}</span>` : ''}`) : e.locked ? `<span class="tag">${ico('lock')} ${esc(e.need)}</span>` : `<button class="btn primary" data-do="guidemat" data-a="${e.kind}" data-b="${esc(e.key)}">${esc((Q.guideRoute(e.kind, e.key) || {}).label || 'Go there')}</button>`;
  const discovery=Q.studyDiscovery?.(e.kind,e.key),discoveryHtml=discovery&&e.known?`<p class="guide-discovery">${ico('book')} ${esc(discovery.text)} · ${fmt(discovery.left)} more field-guide progress</p>`:'';
  return `<section class="panel guide-page ${e.filled >= e.total ? 'full' : ''}"><div class="gp-head"><span class="gp-art" data-kind="${e.kind}" data-key="${esc(e.key)}" data-locked="${e.locked || (e.kind === 'creature' && !e.known) ? 1 : 0}">${e.art(96)}</span><div><span class="k">${e.filled} of ${e.total} entries</span><h2>${esc(e.name)}</h2><small>${esc(e.sub)}</small></div></div>${sq ? `<p class="study-tag">${ico('quest')}${esc(sq.giver)} asks you to read this</p>` : ''}${discoveryHtml}${Q.ui.rareProgressHtml && e.known ? Q.ui.rareProgressHtml(e.kind, e.key) : ''}<ol class="guide-ladder">${rows}</ol><div class="btnrow">${act}</div></section>`; };
const page0 = UI.V.bestiary;
UI.guideSel = {};
UI.V.bestiary = () => {
  const T = topics(), al = ALIAS(UI.guideTopic); if (al.region && al.topic === 'creatures') filt('creatures').region = al.region;
  let topic = T.find(t => t.id === al.topic) || T[0]; if (!topic) return page0();
  if (UI.guideTopic !== topic.id) { const old = UI.guideTopic; UI.guideTopic = topic.id; if (old && UI.guideSel[old] && !UI.guideSel[topic.id]) UI.guideSel[topic.id] = UI.guideSel[old]; }
  const lists = T.map(t => ({ t, items: t.id === topic.id ? null : t.items() })); const items = topic.items(); lists.find(x => x.t === topic).items = items;
  const F = filt(topic.id), regions = regionsOf(topic, items); if (F.region && !regions.includes(F.region)) delete F.region;
  const q = (UI.guideQ[topic.id] || '').trim().toLowerCase(), pool = F.region ? items.filter(e => e.town === F.region) : items;
  const narrowed = F.near || F.undisc || q, shownList = pool.filter(e => (!F.near || isNear(e)) && (!F.undisc || (!e.met && !e.locked)) && (!q || ((e.met || !e.locked) && e.name !== '???' && e.name.toLowerCase().includes(q))));
  const selKey = UI.guideSel[topic.id], sel = items.find(e => e.key === selKey) || items.find(e => e.quest) || pool.filter(isNear).sort((a, b) => b.pct - a.pct)[0] || pool.find(e => e.met) || pool.find(e => !e.locked) || items[0];
  /* the rail: chapters only, things met in each */
  let group = ''; const index = lists.map(({ t, items: it }) => { const c = count(it), head = t.group !== group ? `<span class="gi-group">${group = t.group}</span>` : '';
    return `${head}<button class="gi ${t.id === topic.id ? 'on' : ''}" data-do="guidetopic" data-a="${t.id}" aria-pressed="${t.id === topic.id}" aria-label="${esc(t.name)}, ${c.met} of ${c.n} met">${ico(t.ic)}<b>${esc(t.name)}</b><em class="mono">${c.met}/${c.n}</em><span class="bar"><i style="width:${c.n ? c.met / c.n * 100 : 0}%"></i></span></button>`; }).join('');
  const names = SEC.order(topic.id, [...new Set(shownList.map(e => e.sec))]), showTown = topic.regions && !F.region;
  const body = names.map(n => section(topic, n, shownList.filter(e => e.sec === n), sel, showTown, narrowed)).join('');
  const chips = regions.length > 1 || F.region ? `<div class="gf-regions" role="group" aria-label="Region"><button class="gf-chip ${F.region ? '' : 'on'}" data-do="guideregion" data-a="" aria-pressed="${!F.region}">All</button>${regions.map(r => `<button class="gf-chip ${F.region === r ? 'on' : ''}" data-do="guideregion" data-a="${r}" aria-pressed="${F.region === r}">${esc(townName(r))}</button>`).join('')}</div>` : '';
  const tools = `<div class="gf-tools"><button class="gf-chip ${F.near ? 'on' : ''}" data-do="guidefilt" data-a="near" aria-pressed="${!!F.near}">Near completion</button><button class="gf-chip ${F.undisc ? 'on' : ''}" data-do="guidefilt" data-a="undisc" aria-pressed="${!!F.undisc}">Undiscovered</button><input class="gf-search" type="search" placeholder="Search" aria-label="Search ${esc(topic.name)}" value="${esc(UI.guideQ[topic.id] || '')}" data-guide-search="${esc(topic.id)}">${F.region || narrowed ? `<button class="btn sm gf-clear" data-do="guideclear">Clear</button>` : ''}</div>`;
  const c = count(pool), empty = !body ? UI.emptyState('lens', 'Not a sausage.', 'Nothing here matches. Clear the filters to see the whole chapter.', 'sm') : '';
  const all = lists.flatMap(({ t, items: it }) => it.map(e => ({ t, e })));
  return `<div class="guide-book gb2">${nextHtml(nextUp(all))}<nav class="panel guide-index" aria-label="Field guide chapters">${index}<button class="btn sm gi-eggs" data-do="go" data-a="collection">Beast eggs</button></nav>
    <section class="panel guide-album"><div class="phead"><h2>${esc(topic.name)}</h2></div><p class="ga-count">${F.region ? `<b>${esc(townName(F.region))}</b> · ` : ''}${countLine(c)}</p><div class="gf-bar">${chips}${tools}</div>
      <div class="ga-body">${body || empty}</div></section>
    ${sel ? pageOf(sel) : ''}</div>`; };
UI.DO.guidetopic = a => { UI.guideTopic = a; UI.beastTab = null; UI.render(false); };
UI.DO.guidepick = a => { UI.guideSel[UI.guideTopic] = a; UI.render(false); };
UI.DO.guidemore = a => { UI.guideExpanded.has(a) ? UI.guideExpanded.delete(a) : UI.guideExpanded.add(a); UI.render(false); };
UI.DO.guideregion = a => { const F = filt(UI.guideTopic); if (a) F.region = a; else delete F.region; Q.save && Q.save(); UI.render(false); };
UI.DO.guidefilt = a => { const F = filt(UI.guideTopic); F[a] = !F[a]; if (!F[a]) delete F[a]; Q.save && Q.save(); UI.render(false); };
UI.DO.guideclear = () => { const st = S().settings; if (st.guideFilter) delete st.guideFilter[UI.guideTopic]; UI.guideQ[UI.guideTopic] = ''; Q.save && Q.save(); UI.render(false); };
UI.DO.guidenext = a => { const [t, kind, ...k] = String(a).split('|'), key = k.join('|'); UI.guideSel[t] = key; const r = Q.guideRoute(kind, key); if (r) r.go(); };
/* search narrows as you type; the box keeps its focus and caret through the redraw */
let searchT = 0;
document.addEventListener('input', ev => { const el = ev.target; if (!el || !el.matches || !el.matches('[data-guide-search]')) return; const id = el.dataset.guideSearch; UI.guideQ[id] = el.value;
  clearTimeout(searchT); searchT = setTimeout(() => { const at = el.selectionStart; UI.render(false); const box = document.querySelector(`[data-guide-search="${CSS.escape(id)}"]`); if (box) { box.focus({ preventScroll: true }); try { box.setSelectionRange(at, at); } catch (e) {} } }, 160); });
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
       (Herbalism's Preparations, Enchanting's Gems & infusions, Exploration's Surveys) and the card itself */
    return { label: 'Go there', page, key: sk, id, go: () => { UI.taskChoice[sk] = id; UI.focusTask(page, id); } }; },
  crop: id => ({ label: 'Go there', page: 'farming', key: 'seed', id, go: () => { UI.seed = id; UI.farmRoute = id; UI.estateTab = 'seeds'; UI.estateSection = 'seeds'; UI.tab.farmSection = 'crops';
    UI.estateSeedPage = farmPage(D.CROPS.filter(c => Q.have('seed_' + c.id)), id, innerWidth <= 860 ? 4 : 6); open('farming'); if (UI.estateSection !== 'seeds') { UI.estateSection = 'seeds'; UI.render(false); } } }),
  /* livestock is bought and kept on the farm: the pens and their livestock market */
  animal: id => ({ label: 'Go there', page: 'farming', key: 'farmAnimal', id, go: () => { UI.farmAnimal = id; UI.estateTab = 'animals'; UI.farmMarket = !!(DQ.townUnlocked && DQ.townUnlocked('mossbarrow')); UI.estateSection = 'animals'; UI.tab.farmSection = 'livestock';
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
