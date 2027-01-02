/* Idlewick: where to fight, and who you are fighting (20 Nov 2026, owner feedback).
   Out of combat, the stage becomes a "Where to fight" window: each hunting area with the combat level it suits, the
   creatures you can meet there (portrait opens the field entry, odds beneath). On desktop, select a creature to
   use the shared Track action, or Explore the selected area. Tracking takes a few seconds before each fight
   (DQ.trackRounds in engine.js). In combat the stage is the fight, and the left column swaps the area list for the
   creature you are fighting (level, health, speed, max hit, weaknesses, drops you have found) above the next boss.
   Challenges stay in the left column out of combat, so the window fits a 1280 x 720 laptop without scrolling. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, ico } = DQ;
/* a hunting ground fights on its town's first area backdrop */
const bd0 = DQ.backdropUrl; if (bd0) DQ.backdropUrl = k => bd0(/:(hunt|farm)$/.test(String(k)) ? String(k).split(':')[0] + ':0' : k);
const fightAct = () => DQ.act && DQ.act.kind === 'fight' ? DQ.act : null;
const met = id => (S().beast.kills[id] || 0) > 0;
const questMon = () => { const id = DQ.questHuntTarget ? DQ.questHuntTarget() : null, m = id && D.MON[id]; return m && m.town === S().town && !m.boss ? id : null; };
const tone = (lo, hi) => { const c = DQ.combatLvl(); return c >= hi ? 'ok' : c >= lo ? 'warn' : 'bad'; };
const monTile = (x, qt, area, selected) => { const m = x.monster, k = met(x.id), nm = k ? m.name : '???';
  /* how much of its field guide page is filled; how often you meet it is in the tooltip (owner, 1 Jan 2027: the bare percentage read as a chance of winning) */
  const r = DQ.research(m), all = r.T.length, guide = `${r.rank} of ${all} field guide entries`, who = k ? m.name : 'Unknown creature', meets = `${k ? m.name : 'This creature'} turns up in ${x.pct}% of fights when you explore here`;
  const entry = `<b>${esc(nm)}</b><small>Lv ${m.cl}, field guide ${r.rank}/${all}</small>`;
  return `<div class="cw-mon ${qt === x.id ? 'quest' : ''} ${selected ? 'selected' : ''}">${UI.wantedTag ? UI.wantedTag(x.id) : ''}<button type="button" class="cw-mon-art" data-do="guide" data-a="${x.id}" aria-label="${esc(who)}, level ${m.cl}, ${guide}. ${esc(meets)}. Open this creature’s field entry." data-tip="text:${esc(who)}, level ${m.cl}. ${esc(meets)}. ${guide}.">${DQ.monSprite(m, 40, k ? '' : 'sil')}</button><div class="cw-legacy-pick">${entry}<button type="button" class="btn sm" data-do="hunttrack" data-a="${x.id}" data-b="${esc(area)}" aria-label="Track ${esc(k ? m.name : 'unknown creature')}">${ico('paw')}Track</button></div><button type="button" class="cw-creature-choice" data-do="cwchoose" data-a="${esc(area)}" data-b="${x.id}" aria-pressed="${selected}" aria-label="Select ${esc(k ? m.name : 'unknown creature')}, level ${m.cl}, ${guide}" data-tip="text:${esc(who)}, level ${m.cl}. ${esc(meets)}. ${guide}.">${entry}</button></div>`; };
/* the hunting ground: animals, locked by Hunting level, for Hunting XP and materials (moved here from Hunting → Quarry) */
const huntTile = x => { const m = x.monster, k = met(x.id), ok = DQ.canHunt ? DQ.canHunt(m) : true, nm = k ? m.name : '???';
  return `<div class="cw-mon ${ok ? '' : 'cw-locked'}"><button type="button" class="cw-mon-art" data-do="guide" data-a="${x.id}" aria-label="${esc(k ? m.name : 'Unknown creature')}, ${ok ? `level ${m.cl}, ${x.pct}% of encounters` : `needs Hunting ${m.hl}`}. Open this creature’s field entry." data-tip="text:${esc(k ? m.name : 'Unknown creature')}, ${ok ? `Lv ${m.cl}, ${x.pct}%` : `Hunting ${m.hl}`}">${DQ.monSprite(m, 40, k && ok ? '' : 'sil')}</button><b>${esc(ok ? nm : '???')}</b><small>${ok ? `Lv ${m.cl}, ${x.pct}%` : `Hunting ${m.hl}`}</small>${ok ? `<button type="button" class="btn sm" data-do="hunttrack" data-a="${x.id}" aria-label="Track ${esc(k ? m.name : 'unknown creature')}">${ico('paw')}Track</button>` : `<button type="button" class="btn sm" disabled>${ico('lock')}Lv ${m.hl}</button>`}</div>`; };
const huntCard = g => { if (!DQ.skillUnlocked('hunting')) return `<article class="cw-area cw-hunt-locked"><div class="cw-area-h"><div><b>${esc(g.name)}</b><small>Learn Hunting to hunt animals here</small></div><button type="button" class="btn" data-do="go" data-a="hunting">${ico('paw')}Hunting</button></div><div class="cw-mons">${DQ.encounterOdds(g).map(x => `<div class="cw-mon cw-locked"><span class="cw-mon-art">${DQ.monSprite(x.monster, 40, 'sil')}</span><b>???</b><small>Hunting ${x.monster.hl}</small></div>`).join('')}</div></article>`;
  const odds = DQ.encounterOdds(g), open = odds.filter(x => DQ.canHunt ? DQ.canHunt(x.monster) : true);
  return `<article class="cw-area cw-hunt"><div class="cw-area-h"><div><b>${esc(g.name)}</b><small>Hunting ${DQ.huntLevel ? DQ.huntLevel() : DQ.lvl('hunting')}, animals for hides, feathers and meat</small></div><button type="button" class="btn primary" data-do="huntarea" data-a="${g.id}" ${open.length ? '' : 'disabled'}>${ico('paw')}Hunt</button></div><div class="cw-mons">${odds.map(huntTile).join('')}</div></article>`; };
UI.fightSupplyEntry = () => {
  const need = DQ.fightSupplyNeed();
  if (!need) return '';
  const name = D.ITEMS[need.item].name;
  return `<div class="fight-supply" role="status"><span>${esc(need.reason)}</span><button type="button" class="btn sm" data-do="${need.equip ? 'combatequip' : 'route'}" data-a="${need.item}">${need.equip ? 'Equip ' + esc(name.toLowerCase()) : ((DQ.findVerb && DQ.findVerb(need.item)) || 'Find') + ' ' + (need.item === 'rune' ? 'runes' : 'arrows')}</button></div>`;
};
UI.DO.routefight = id => {
  const route = UI.routeSource, m = D.MON[id];
  if (!m || route?.id !== id || m.town !== S().town) return;
  if (DQ.act?.kind === 'fight' && DQ.act.id === id) return DQ.stopAct();
  if (route.quest && !DQ.questWantsKill(id, route.quest) && !m.boss) return;
  if (m.boss || m.mini) DQ.startAct('fight', id);
  else if (route.quest) UI.DO.huntquest(id);
  else UI.DO.hunttrack(id);
};
const routedFight = () => {
  const route = UI.routeSource;
  const m = route?.kind === 'fight' && D.MON[route.id];
  if (!m || (route.quest && !m.boss && !DQ.questWantsKill(m.id, route.quest))) return null;
  return { m, route };
};
const routedFightHtml = ({ m, route }) => {
  const kind = route.quest ? 'Quest objective' : D.ITEMS[route.item]?.name || 'Ingredient source';
  const label = route.quest ? m.name : DQ.monName(m);
  const locked = DQ.openingCombatNeed?.() || DQ.fightSupplyNeed() || DQ.combatLvl() < (m.boss?.req || m.mini?.req || 0);
  return `<div class="cw-quest cw-route-fight"><span><small>${esc(kind)}</small> <b>${esc(label)}</b></span>${m.town === S().town ? `<button class="btn sm" data-do="routefight" data-a="${m.id}" ${locked ? 'disabled' : ''}>${route.quest ? 'Fight' : 'Track'}</button>` : ''}</div>`;
};
const windowHtml = () => {
  const town = S().town, ground = DQ.huntGround ? DQ.huntGround(town) : null; if (!ground) UI.cwTab = 'areas';
  const areas = (DQ.combatAreas ? DQ.combatAreas(town) : D.AREAS[town] || []), qt = questMon(), qm = qt && D.MON[qt];
  /* animals are hunted on the Hunting page (hunt_stalk.js); the window keeps a way there */
  const wtabs = ground && DQ.skillUnlocked('hunting') ? `<div class="cw-tabs"><button type="button" class="btn sm" data-do="huntground" data-tip="text:Hunt animals on the Hunting page">${ico('paw')}Hunting ground</button></div>` : '';
  if (UI.cwTab === 'hunt' && ground) return `<div class="cw-window cw-window-hunt" role="region" aria-label="Hunting ground"><div class="cw-head">${wtabs}</div><div class="cw-areas">${huntCard(ground)}</div></div>`;
  /* nothing is picked until you pick it, or a quest wants it here (owner, 1 Jan 2027); Explore needs no pick */
  const area = DQ.combatArea(), pick = DQ.combatPick(), selected = area && pick && area.monsters.find(x => x.id === pick.id);
  const cards = areas.map(a => { const odds = DQ.encounterOdds(a), lv = odds.map(x => x.monster.cl), lo = Math.min(...lv), hi = Math.max(...lv), on = a === area;
    const heading = `<b>${esc(a.name)}</b><small class="${tone(lo, hi)}" data-tip="text:Recommended combat level ${lo}–${hi}" aria-label="Recommended combat level ${lo} to ${hi}">${ico('sword')} ${lo}–${hi}</small>`;
    return `<article class="cw-area ${on ? 'selected' : ''}"><div class="cw-area-h"><div class="cw-legacy-pick">${heading}</div><button type="button" class="btn primary cw-legacy-pick" data-do="huntarea" data-a="${a.id}">${ico('attack')}Explore</button><button type="button" class="cw-area-choice" data-do="cwchoose" data-a="${a.id}" aria-pressed="${on}">${heading}</button>${UI.wantedStamp ? UI.wantedStamp(a.id) : ''}${UI.champChip ? UI.champChip(a) : ''}</div><div class="cw-mons">${odds.map(x => monTile(x, qt, a.id, on && selected?.id === x.id)).join('')}</div></article>`; }).join('');
  const route = routedFight(), needsSupply = !!(DQ.openingCombatNeed?.() || DQ.fightSupplyNeed());
  const quest = route ? routedFightHtml(route) : qm ? `<button type="button" class="cw-quest" data-do="huntquest" data-a="${qt}" ${needsSupply && !(DQ.isAnimal?.(qt) && DQ.skillUnlocked('hunting')) ? 'disabled' : ''}>${DQ.monSprite(qm, 32)}<span><small>Quest${qm.mini ? ', challenge' : ''}</small><b>${esc(qm.name)}</b></span></button>` : '';
  /* a champion picked on its area's card (js/champions.js) brings its own Challenge button */
  const champ = UI.champControls ? UI.champControls(area, needsSupply) : '';
  const controls = champ || (area ? `<div class="cw-selection"><button type="button" class="btn primary" data-do="huntarea" data-a="${area.id}" ${needsSupply ? 'disabled' : ''}>${ico('attack')}Explore ${esc(area.name)}</button>${selected ? `<button type="button" class="btn" data-do="hunttrack" data-a="${selected.id}" data-b="${area.id}" ${needsSupply ? 'disabled' : ''}>${ico('paw')}Track ${esc(met(selected.id) ? D.MON[selected.id].name : 'unknown creature')}</button>` : ''}${selected && UI.afterPick && met(selected.id) ? UI.afterPick(selected.id) : ''}</div>` : '');
  /* Rook's line shares the Explore / Track row, so the creatures above keep their names (22 Dec 2026) */
  /* on short windows the way to the hunting ground shares it too, so a whole row goes to the creatures (26 Dec 2026) */
  const low = !quest && controls && document.documentElement.classList.contains('short'), line = (low ? wtabs : '') + (UI.boardLine ? UI.boardLine('wanted') : ''), foot = controls && line ? controls.replace(/<\/div>$/, line + '</div>') : controls + line;
  return `<div class="cw-window" role="region" aria-label="Where to fight"><div class="cw-head">${quest}${low ? '' : wtabs}</div>${UI.scoutScene()}${UI.fightSupplyEntry()}<div class="cw-areas">${cards}</div>${UI.boardLine ? '' : UI.wantedStrip ? UI.wantedStrip() : ''}${foot}</div>`;
};
/* the creature the stage is showing: the engine rolls the next creature at once, but the stage (and its header) keep the
   last one until its fall has played out (UI.updateEncounter waits for the hold), so the foe card and the rail's Now
   card follow the stage rather than running ahead of it (audit, 5 Dec 2026) */
UI.shownFoeId = () => { const a = fightAct(); if (!a) return null; if (UI.view !== 'combat') return a.id;
  const on = document.querySelector('#view .encounter-arena #av-foe')?.dataset.a; return on && D.MON[on] ? on : a.id; };
const foeHtml = id => {
  const act = fightAct(); if (!act) return '';
  const m = D.MON[id || (DQ.fight && DQ.fight.id)]; if (!m) return '';
  const f = DQ.fight && DQ.fight.id === m.id ? DQ.fight : null;
  /* damage types say what deals them (hover) and which one is yours, so "Weak to Slash" leads somewhere */
  const own = DQ.myDtype ? DQ.myDtype() : null, mine = own ? DQ.myDtype(m) : null; /* own: the weapon's type; mine: what its hits count as here (js/attune.js) */
  const w = DQ.weakOf ? DQ.weakOf(m, f) : { weak: [], resist: [] }, dt = k => D.DTYPES[k] ? `<span class="cw-dt ${k === mine ? 'mine' : ''}" style="--c:${D.DTYPES[k].col}" data-tip="text:${esc(DQ.dtypeSources(k))}">${k === mine ? '✓ ' : ''}${esc(D.DTYPES[k].name)}</span>` : '';
  const seen = (S().seen && S().seen.items) || {}, drops = (m.drops || []).map(d => d[0]).filter((id, i, a) => D.ITEMS[id] && a.indexOf(id) === i), known = drops.filter(id => seen[id]), unknown = drops.length - known.length;
  const area = act.area && Object.values(D.AREAS || {}).flat().find(a => a.id === act.area);
  /* the foe card is a small tag under the creature's own health bar on the stage (owner, 6 Dec 2026: "the foe card
     doesn't look great ... It should be nice and simple. Also could sit nearer the creature itself"): the name, level
     and health are already on that bar, so the tag says only how it fights and what it drops, in two rows */
  const tracking = act.track ? `<button type="button" class="btn cw-explore" data-do="huntexplore" data-a="${act.area || ''}">Explore instead</button>` : '';
  const chip = (icon, val, tip) => `<span class="cw-chip" data-tip="text:${esc(tip)}">${icon ? ico(icon) : ''}<b>${val}</b></span>`;
  const types = [];
  if (mine && D.DTYPES[mine]) { const st = w.weak.includes(mine) ? 'good' : w.resist.includes(mine) ? 'bad' : ''; types.push(`<span class="cw-chip cw-you ${st}" data-tip="text:${esc(st === 'good' ? 'This creature is weak to your hits: more damage and accuracy.' : st === 'bad' ? 'This creature resists your hits: less damage.' : 'Neither weak nor resistant to your hits.')} ${esc(DQ.dtypeSources(mine))}"><span class="cw-chip-k">You deal</span>${[own, ...DQ.elementsOn()].map(k => `<span class="cw-dt mine" style="--c:${D.DTYPES[k].col}">${esc(D.DTYPES[k].name)}</span>`).join('')}</span>`); }
  if (w.weak.length) types.push(`<span class="cw-chip"><span class="cw-chip-k">Weak to</span>${w.weak.map(dt).join('')}</span>`);
  if (w.resist.length) types.push(`<span class="cw-chip"><span class="cw-chip-k">Resists</span>${w.resist.map(dt).join('')}</span>`);
  const how = [chip('clock', ((m.attackMs || 2000) / 1000).toFixed(1) + 's', 'Time between this creature’s attacks'), chip('attack', 'Hits up to ' + m.max, 'This creature’s biggest possible hit')];
  const dropRow = drops.length ? `<span class="cw-drops" aria-label="Drops">${known.map(id => `<span class="cw-drop" data-tip="item:${id}">${DQ.itemIco(D.ITEMS[id])}</span>`).join('')}${unknown ? `<span class="cw-drop unknown cw-drop-words" data-tip="text:${unknown} drop${unknown > 1 ? 's' : ''} not found yet">${unknown} to find</span>` : ''}</span>` : '';
  return `<section class="cw-foe" tabindex="0" aria-label="How the ${esc(m.name)} fights"><div class="cw-ft-row">${types.join('')}${tracking}</div><div class="cw-ft-row">${how.join('')}${dropRow}</div>${UI.wantedFoeRow ? UI.wantedFoeRow(m.id) : ''}${UI.cwWeakHint ? UI.cwWeakHint(m) : ''}</section>`;
};
/* the card's own creature: while the stage still shows a beaten one, it reads 0, not the next creature's full health */
UI.DO.cwtab = t => { UI.cwTab = t === 'hunt' ? 'hunt' : 'areas'; document.querySelector('#view .cw-window')?.remove(); UI.render(false); };
UI.DO.huntground = () => { UI.cwTab = 'hunt'; document.querySelector('#view .cw-window')?.remove(); if (UI.view === 'combat') UI.render(false); else DQ.go('combat'); };
/* one title while the window is open, no loose caption above it (owner, 12 Dec 2026), after a click as after a full draw */
const windowTitle = x => { const t = x.querySelector('.cx-title'); if (t) t.hidden = false /* the fight's own header hides it, and the hero may still be running off */, t.innerHTML = `<b>${UI.cwTab === 'hunt' ? 'Hunting ground' : 'Where to fight'} in ${esc(D.TOWN[S().town].name)}</b>`; x.querySelector('.cx-go')?.remove(); };
UI.DO.cwchoose = (area, id) => {
  UI.cwArea = area;
  UI.cwCreature = id || null; UI.taskChoice.combat = null; /* this click is the latest word on what you picked */
  const win = document.querySelector('#view .cw-window');
  if (!win) return;
  const scroll = win.querySelector('.cw-areas').scrollTop;
  win.outerHTML = windowHtml();
  const next = document.querySelector('#view .cw-window');
  next.querySelector('.cw-areas').scrollTop = scroll;
  if (UI.updateCombatHeader) UI.updateCombatHeader(); windowTitle(document.getElementById('view')); const brief = document.querySelector('#view .battle-brief'); if (brief && UI.battleBrief) brief.outerHTML = UI.battleBrief(); if (UI.prepareControlLanguage) UI.prepareControlLanguage();
  next.querySelector(`${id ? '.cw-creature-choice' : '.cw-area-choice'}[aria-pressed="true"]`)?.focus({preventScroll: true});
};
UI.DO.hunttrack = (id, area) => {
  const a = area ? DQ.combatAreas(S().town).find(a => a.id === area && a.monsters.some(m => m.id === id)) : DQ.areaForMonster?.(id);
  if (!a || a.town !== S().town) return;
  if (!DQ.startHunt(a.id, id, false)) return;
  DQ.act.track = true; S().act.track = true; if (DQ.fight) DQ.fight.tracking = DQ.trackRounds(); DQ.save();
  /* from the Notice board, say, you go and watch the hunt begin (owner, 27 Dec 2026) */
  if (UI.view !== 'combat') DQ.go('combat'); else UI.render(false);
};
/* Where everything sits (owner, 22 Nov 2026: "it should really feel logical"):
   left column, YOUR FIGHTER: what you wear, how you fight (weapon, art, training focus) and your abilities;
   the stage: WHERE TO FIGHT, or the fight itself;
   the row under it, THIS FIGHT: the foe you are facing (in a fight) or the boss and challenges you could take on next,
   beside your food. Built from the same panels, moved into place after each render. */
const shape = () => {
  const x = document.querySelector('#view .combat-x'); if (!x) return;
  const col = x.querySelector('.combat-targets'), arena = x.querySelector('.encounter-arena'), hud = x.querySelector('.combat-hud'), act = fightAct();
  if (!col) return;
  /* a fight that just ended plays out on the stage first (a death, a fall, a last breath: js/combat_motion.js); the
     Where to fight window takes the stage when it has */
  /* a first boss win keeps the fight on the stage until its pop-up closes (DQ.bossHold, js/engine.js) */
  const outro = !act && ((UI.stageOutroUntil || 0) > performance.now() || !!DQ.bossHold);
  if (outro && !DQ.bossHold) { clearTimeout(shape.t); shape.t = setTimeout(() => { if (UI.view === 'combat') try { shape(); } catch (e) {} }, UI.stageOutroUntil - performance.now() + 20); }
  x.classList.add('cw-reorg'); x.classList.toggle('cw-fighting', !!act || outro); x.classList.toggle('cw-idle', !act && !outro);
  const where = x.querySelector('.where'), boss = x.querySelector('.boss-foot');
  if (where) { where.querySelector('.wh-areas')?.remove(); where.querySelector('.wh-quest')?.remove(); where.querySelector('.phead')?.remove(); where.querySelector('.wh-minis-h')?.remove(); }
  /* the fight row's first panel: foe, or what to take on next */
  let next = hud && hud.querySelector('.cw-next');
  if (hud && !next) { hud.insertAdjacentHTML('afterbegin', '<section class="panel cw-next" aria-live="polite"><div class="kit-head"><span class="k"></span></div><div class="cw-next-body"></div></section>'); next = hud.querySelector('.cw-next'); }
  const body = next && next.querySelector('.cw-next-body'), label = next && next.querySelector('.kit-head .k');
  if (act) {
    if (where) where.remove();
    /* the foe card hangs under the creature's health bar on the stage */
    const shown = UI.shownFoeId(), old = x.querySelector('.cw-foe'), html = foeHtml(shown), sig = [shown, !!act.track, S().equip.weapon, DQ.spellOn() && S().spell, Object.keys(S().inv || {}).length, UI.wantedSig ? UI.wantedSig() : ''].join(':');
    const sides = arena ? arena.querySelectorAll(':scope>.side') : [], home = (x.closest('.combat-d') && sides.length > 1 ? sides[sides.length - 1] : null) || body;
    if (!old || old.dataset.sig !== sig || !home || !home.contains(old)) { if (old) old.remove(); if (html && home) { home.insertAdjacentHTML(home === body ? 'afterbegin' : 'beforeend', html); const n = home.querySelector('.cw-foe'); if (n) n.dataset.sig = sig; } }
    const route = routedFight(), previousRoute = body?.querySelector('.cw-route-fight');
    /* a quest target already shown beside it, as the boss card or a challenge, is not said twice (owner, 27 Dec 2026) */
    const shownBeside = route && !!x.querySelector(`.boss-foot[data-b="bossentry:${route.m.id}"], .wh-mini-art[data-a="${route.m.id}"]`);
    if (route && route.m.id !== act.id && route.m.town === S().town && !shownBeside) {
      if (!previousRoute) body?.insertAdjacentHTML('afterbegin', routedFightHtml(route));
    } else previousRoute?.remove();
    arena && arena.classList.toggle('cw-peeking', !!UI.cwPeek);
    if (UI.cwPeek) { if (arena && !arena.querySelector('.cw-window')) { arena.insertAdjacentHTML('beforeend', windowHtml()); arena.querySelector('.cw-window .cw-head')?.insertAdjacentHTML('beforeend', `<button type="button" class="btn sm cw-peek-close" data-do="cwpeek" data-a="0">${ico('close')}Back to the fight</button>`); } }
    else arena && arena.querySelector('.cw-window')?.remove();
    if (label) label.textContent = body && body.querySelector('.cw-foe') ? 'Your foe' : body && body.querySelector('.cw-route-fight') ? 'Next fight' : 'Next boss';
  } else {
    arena && arena.classList.remove('cw-peeking');
    x.querySelector('.cw-foe')?.remove();
    body?.querySelector('.cw-route-fight')?.remove();
    if (label) label.textContent = x.querySelector('.wh-mini') ? 'Challenges and boss' : (S().towns[S().town] || {}).boss ? 'Town boss' : 'Next boss';
    if (where && body && !body.contains(where)) { if (where.querySelector('.wh-minis')) body.prepend(where); else where.remove(); }
    if (arena && !arena.querySelector('.cw-window') && !outro) arena.insertAdjacentHTML('beforeend', windowHtml());
    windowTitle(x);
  }
  if (boss && body && !body.contains(boss)) body.append(boss);
  /* nothing left to take on here (the town's boss beaten, no challenges): say so and name the next boss on the road */
  if (!act && body && !body.querySelector('.boss-foot,.where,.cw-route-fight')) {
    const town = D.TOWNS.find(t => !(S().towns[t.id] || {}).boss && (D.MONLIST || []).some(m => m.boss && m.town === t.id)), nb = town && D.MONLIST.find(m => m.boss && m.town === town.id);
    const sig = nb ? nb.id : 'none';
    if (!body.querySelector('.empty-state') || body.dataset.empty !== sig) { body.dataset.empty = sig; /* the next boss itself, with a way to the map (owner, 7 Dec 2026: "tighten those spaces or make others bigger") */
      body.innerHTML = nb ? `<div class="cw-nextboss"><button type="button" class="cw-nb-art" data-do="guide" data-a="${nb.id}" aria-label="${esc(nb.name)}: open its field entry">${DQ.artImage('creature', nb.id, 96, '', nb.name)}</button><span class="cw-nb-t"><b>${esc(nb.boss && nb.boss.short || nb.name)}</b><small>In ${esc(town.name)}, Combat ${nb.cl}</small><button type="button" class="btn sm" data-do="go" data-a="map">${DQ.ico('map')}Map</button></span></div>`
        : UI.emptyState ? UI.emptyState('map', `${esc(D.TOWN[S().town].name)}’s boss is beaten.`, 'Every boss on the road is beaten.', 'row') : ''; }
    if (label) label.textContent = 'Next boss';
  } else if (body) { body.querySelector('.empty-state')?.remove(); delete body.dataset.empty; }
  if (!act && (DQ.openingCombatNeed?.() || DQ.fightSupplyNeed())) {
    const need = DQ.openingCombatNeed?.() || DQ.fightSupplyNeed(); /* a greyed button says why (polish run, 12 Dec 2026) */
    for (const button of x.querySelectorAll('.cw-window [data-do="hunttrack"], .cw-window [data-do="huntarea"], .wh-mini [data-do="act"]')) { button.disabled = true; if (need && need.title) button.dataset.tip = 'text:' + need.title; }
  }
  /* the left column: your fighter */
  const stepH = col.querySelector('.step-h'); if (stepH) stepH.textContent = 'Your fighter';
  if (UI.cwJournal) UI.cwJournal(x);
  if (UI.upd) UI.upd();
};
/* scouting is shown where you fight (owner, 4 Dec: "needs a visual of you doing it on the combat screen"): the hero crouched,
   watching the boss from a distance, with the time left */
const scoutLeft = () => { const a = DQ.act; return a && a.kind === 'scout' ? Math.max(0, Math.ceil((a.t0 + a.dur - Date.now()) / 1000)) : 0; };
UI.scoutScene = () => { const a = DQ.act, m = a && a.kind === 'scout' && D.MON[a.id]; if (!m) return '';
  return `<div class="cw-scout" role="status" aria-label="Scouting ${esc(m.name)}"><span class="cw-scout-hero" aria-hidden="true"><img class="px" src="${DQ.heroWorkFigureUrl ? DQ.heroWorkFigureUrl(S().look) : DQ.heroFigureUrl(S().look)}" width="72" height="96" alt=""></span><span class="cw-scout-trail" aria-hidden="true">${ico('paw')}${ico('paw')}${ico('paw')}</span><div class="cw-scout-text"><b>Scouting ${esc(m.boss?.short || m.name)}</b><small><span class="cw-scout-left">${scoutLeft()}s</span> left, watching how ${esc(m.boss?.short || m.name)} fights</small><span class="bar prog" role="img" aria-label="Scouting progress"><i data-prog="@"></i></span></div><span class="cw-scout-foe" aria-hidden="true">${DQ.monSprite(m, 96, true)}</span></div>`; };
/* the stage tells you when it is still tracking */
DQ.on('ui', () => { const arena = document.querySelector('#view .combat-x .encounter-arena'); if (!arena) return; const on = !!(DQ.fight && DQ.fight.tracking > 0 && fightAct()); arena.classList.toggle('cw-tracking', on);
  let msg = arena.querySelector('.cw-trackmsg'); if (on && !msg) { arena.insertAdjacentHTML('beforeend', `<div class="cw-trackmsg" role="status">${ico('paw')}Tracking… <b class="cw-track-left"></b></div><span class="cw-trail" aria-hidden="true">${ico('paw')}${ico('paw')}${ico('paw')}${ico('paw')}</span>`); msg = arena.querySelector('.cw-trackmsg'); } else if (!on && msg) { msg.remove(); arena.querySelector('.cw-trail')?.remove(); }
  if (on && msg) { const left = Math.max(1, Math.ceil(DQ.fight.tracking * Math.max(600, DQ.combatInterval()) / 1000)) + 's', el = msg.querySelector('.cw-track-left'); if (el && el.textContent !== left) el.textContent = left; } });
/* the breath between fighters (owner, 6 Dec 2026): "vs" reads "Next creature approaching" while the next one comes in */
DQ.on('ui', () => { const vs = document.querySelector('#view .encounter-arena .mid .vs'); if (!vs) return; const on = !!(DQ.fight && DQ.restLeft && DQ.restLeft() > 0 && !(DQ.fight.tracking > 0) && fightAct());
  if (vs.classList.contains('cw-next') !== on) { vs.classList.toggle('cw-next', on); vs.textContent = on ? 'Next creature approaching' : 'vs'; } });
/* the scouting strip: its seconds count down, and it comes and goes with the scout */
DQ.on('ui', () => { if (UI.view !== 'combat') return; const el = document.querySelector('#view .cw-scout'), on = !!(DQ.act && DQ.act.kind === 'scout');
  if (on && el) { const t = scoutLeft() + 's', n = el.querySelector('.cw-scout-left'); if (n.textContent !== t) n.textContent = t; }
  else if (on !== !!el && document.querySelector('#view .cw-window')) { document.querySelector('#view .cw-window').remove(); UI.render(false); } });
const render0 = UI.render;
UI.render = (...a) => { const r = render0(...a); try { if (UI.view === 'combat') shape(); } catch (e) { console.error(e); } return r; };
/* in-place combat refreshes (UI.updateEncounter, player_feedback.js) redraw the column and header from the plain combat
   page, so reshape after them too; wrapped once everything has loaded */
const wrapUpdate = () => { const u0 = UI.updateEncounter; if (!u0 || u0._cw) return; UI.updateEncounter = (...a) => { const r = u0(...a); try { if (UI.view === 'combat') { shape(); if (fightAct() && UI.hudFoe !== UI.shownFoeId()) UI.renderHud(); } } catch (e) {} return r; }; UI.updateEncounter._cw = true; };
setTimeout(wrapUpdate, 0);
/* the stage's health bar too: while it still shows a beaten creature it reads 0 rather than the next one's health */
let beaten = null;
for (const k of ['act', 'encounter']) DQ.on(k, () => { if (DQ.fight && DQ.fight.hp > 0) beaten = null; });
/* nothing refreshes the stage once a fight is over, so the bar is emptied from here as the blow lands (2 s at most) */
DQ.on('slain', () => { beaten = DQ.fight && D.MON[DQ.fight.id] || null; if (!beaten || (DQ.sim && DQ.sim.on) || DQ.forecasting) return; const end = performance.now() + 2000;
  const empty = () => { if (DQ.fight || !beaten || UI.view !== 'combat') return; const now = performance.now(); if (now < end && (now < (UI.impactUntil || 0) || UI.impactFlights?.size)) { setTimeout(empty, 40); return; }
    const w = document.querySelector('#view .encounter-arena [data-b="fhp"]'), t = document.querySelector('#view .encounter-arena [data-b="fhptxt"]'); if (w) w.style.width = '0%'; if (t) UI.set(t, `0 / ${beaten.hp}`); };
  setTimeout(empty, 0); });
setTimeout(() => { for (const key of ['fhp', 'fhptxt']) { const bind = UI.B[key]; if (!bind || bind._cw) continue;
  UI.B[key] = (e, ...a) => { const f = DQ.fight, id = f && UI.shownFoeId(), m = id && id !== f.id && D.MON[id];
    /* a first win ends the fight before its last blow is seen to land: the bar empties with the blow, not never (28 Dec 2026) */
    if (!f && beaten) { if (performance.now() < (UI.impactUntil || 0) || UI.impactFlights?.size) return; if (key === 'fhp') e.style.width = '0%'; else UI.set(e, `0 / ${beaten.hp}`); return; }
    if (!m) return bind(e, ...a); if (key === 'fhp') e.style.width = '0%'; else UI.set(e, `0 / ${m.hp}`); };
  UI.B[key]._cw = true; } }, 0);
DQ.on('act', () => { if (UI.view === 'combat') setTimeout(() => { try { shape(); } catch (e) {} }, 0); });
DQ.on('encounter', () => { if (UI.view === 'combat') setTimeout(() => { try { shape(); } catch (e) {} }, 0); });
})();
/* starting a fight from a pop-up (the Boss card's Challenge, a field guide's Fight it) closes the pop-up first, so the
   fight itself is what you see (27 Nov 2026 audit: the boss, its special and the victory all played behind it) */
(() => { const UI = DQ.ui, act0 = UI.DO.act; if (!act0 || act0._closesModal) return;
  UI.DO.act = (k, ...r) => { if (k === 'fight' && document.querySelector('.modal')) DQ.closeModal(); return act0(k, ...r); }; UI.DO.act._closesModal = true; })();
