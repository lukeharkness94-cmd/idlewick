/* Combat, the fighter's journal (owner, 7 Dec 2026, option 3 of the layouts: "C2's view ... docked on wide screens and
   sliding on laptops"). The journal is one compact panel with three tabs: Gear (what you wear, your weapon, the
   other weapons you own), Tactics (the board: Auto, pace, how abilities are used) and Stats (combat level and the
   attributes). On every desktop size it slides out over the stage as an edge drawer (owner, 16 Dec 2026), so the fight keeps the page width; its
   button is "Your fighter" in the header. Under the stage sit abilities, food and
   the next fight; in a fight the header carries the area's creatures, one click to track the next one.
   Weak spots are shown where they can be used (owner, 7 Dec: "I don't think it's obvious to the player how to make the
   most of this"): the foe card offers the weapon you own that hits its weak spot (or the spell, or where to get one),
   your other weapons are tagged with what they do against it, and the creature strip marks which creatures your
   hits are strong or weak against. Every weapon kind of a tier has the same stats, so the swap is the whole gain. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, ico } = DQ;
const fightAct = () => DQ.act && DQ.act.kind === 'fight' ? DQ.act : null;
const met = id => (S().beast.kills[id] || 0) > 0;
const TABS = [['gear', 'Gear', 'bag'], ['tactics', 'Tactics', 'shield'], ['stats', 'Stats', 'attack']];
UI.cwjTab = UI.cwjTab || 'gear';
UI.cwjOpen = false;
/* Keep the existing journal as an edge drawer on desktop: the fight owns the space. */
const sliding = () => true;

/* ---------- weak spots ---------- */
const kindDt = it => it && it.slot === 'weapon' ? (D.WTYPES[D.weaponKindOf(it)] || {}).dtype : null;
const wearable = it => Object.entries(it.req || {}).every(([k, v]) => DQ.lvl(k) >= v);
const owned = () => { const w = S().equip.weapon, ids = new Set([...Object.keys(S().inv || {}), ...Object.keys(S().bank || {})]);
  return [...ids].filter(id => id !== w && D.ITEMS[id] && D.ITEMS[id].slot === 'weapon' && DQ.have(id) > 0); };
/* the creature the advice is about: the one on the stage, else the one selected in Where to fight (met only) */
const target = () => { const id = fightAct() ? UI.shownFoeId() : UI.cwCreature || document.querySelector('#view .cw-mon.selected .cw-creature-choice')?.dataset.b, m = id && D.MON[id];
  return m && (fightAct() || met(m.id)) ? m : null; };
const fightOf = m => DQ.fight && DQ.fight.id === m.id ? DQ.fight : null;
/* what a weapon's hit counts as on this creature: its own type, or the element on it that finds the weak spot (js/attune.js) */
const countDt = (it, m) => { const k = kindDt(it); return k && DQ.countsAs(m, fightOf(m), k, it.id); };
/* the hit a weapon would land on this creature, by the engine's own rule (Attack + the weapon's attack, times the type) */
const hitOn = (it, m, dt0) => { const dt = DQ.countsAs(m, fightOf(m), dt0, it && it.id), w = DQ.weakOf(m, fightOf(m)), base = DQ.attackLvl() + ((it && it.b && it.b.str) || 0);
  return base * (w.weak.includes(dt) ? DQ.typeMult(m, 'weak') : w.resist.includes(dt) ? DQ.typeMult(m, 'resist') : 1); };
const multText = (m, dt) => { const w = DQ.weakOf(m, fightOf(m)); return w.weak.includes(dt) ? `×${DQ.typeMult(m, 'weak')} damage` : w.resist.includes(dt) ? `×${DQ.typeMult(m, 'resist')} damage` : ''; };
const short = m => esc(m.boss && m.boss.short || m.name);
/* one line under the foe card: the best thing to do about its weak spot, or nothing when you already hit it */
UI.cwWeakHint = m => {
  if (!m) return ''; const w = DQ.weakOf(m, fightOf(m)), mine = DQ.myDtype && DQ.myDtype(m); if (!w.weak.length || w.weak.includes(mine)) return '';
  const cur = D.ITEMS[S().equip.weapon], now = hitOn(cur, m, mine);
  const best = owned().map(id => D.ITEMS[id]).filter(it => wearable(it) && w.weak.includes(countDt(it, m)))
    .map(it => ({ it, hit: hitOn(it, m, countDt(it, m)) })).filter(x => x.hit > now).sort((a, b) => b.hit - a.hit)[0];
  if (best) { const dt = countDt(best.it, m);
    return `<div class="cw-weak"><button type="button" class="btn sm primary" data-do="combatequip" data-a="${best.it.id}" data-tip="text:${esc(DQ.fullName(best.it.id))} deals ${esc(D.DTYPES[dt].name)}: ${esc(multText(m, dt))} and +10% to hit against the ${short(m)}">${DQ.itemIco(best.it)}Use ${esc(best.it.name)} (${esc(multText(m, dt))})</button></div>`; }
  /* an element you can put on the weapon in your hand (js/attune.js): the way to the bench, nothing spent from here */
  const el = DQ.attuneFor && DQ.attuneFor(m); if (el) return `<div class="cw-weak"><button type="button" class="btn sm" data-do="attunego" data-a="${el}" data-tip="text:At the enchanting bench. Your hits would count as ${esc(D.DTYPES[el].name.toLowerCase())}: ${esc(multText(m, el))} on every hit">${ico('enchanting')}Put ${esc(D.DTYPES[el].name.toLowerCase())} on your ${esc(cur ? (D.WTYPES[D.weaponKindOf(cur)] || {}).name?.toLowerCase() || 'weapon' : 'weapon')}</button></div>`;
  /* a spell you know in its element (a fifth of your damage, so after a weapon) */
  const sp = DQ.skillUnlocked('magic') && (D.SPELLS || []).filter(s => DQ.lvl('magic') >= s.lvl && w.weak.includes(D.SPELL_EL[s.id])).pop(), on = DQ.spellOn() && DQ.spellKnown();
  if (sp && !(on && on.id === sp.id)) return `<div class="cw-weak"><button type="button" class="btn sm" data-do="boardspell" data-a="${sp.id}" data-tip="text:${esc(sp.name)} is ${esc(D.DTYPES[D.SPELL_EL[sp.id]].name)} magic: ${esc(multText(m, D.SPELL_EL[sp.id]))} on its spell hits">${ico('magic')}Ready ${esc(sp.name)}</button></div>`;
  /* nothing of yours hits it there: name the kind of weapon that does, with a way to get one you could wear */
  const kind = Object.entries(D.WTYPES).find(([, t]) => w.weak.includes(t.dtype)); if (!kind) return '';
  const dt = kind[1].dtype, get = Object.values(D.ITEMS).filter(it => it.slot === 'weapon' && kindDt(it) === dt && wearable(it) && DQ.sourceOf && DQ.sourceOf(it.id))
    .sort((a, b) => ((b.b && b.b.str) || 0) - ((a.b && a.b.str) || 0))[0];
  return `<div class="cw-weak"><span>Weak to ${esc(D.DTYPES[dt].name)}: ${esc((kind[1].plural || kind[1].name + 's').toLowerCase())} deal ${esc(D.DTYPES[dt].name.toLowerCase())}</span>${get && UI.routeChip ? UI.routeChip(get.id) : ''}</div>`;
};
/* the tag a weapon wears against the creature in view: "×1.5 vs Mudling", or the resisted "×0.5 vs Mudling" */
const weakTag = (it, m) => { if (!m || !it) return ''; const dt = countDt(it, m), w = DQ.weakOf(m, fightOf(m)); if (!dt) return '';
  const k = w.weak.includes(dt) ? 'good' : w.resist.includes(dt) ? 'bad' : ''; return k ? `<span class="cwj-tag ${k}" data-tip="text:${esc(D.DTYPES[dt].name)} against the ${short(m)}: ${esc(multText(m, dt))}${k === 'good' ? ' and +10% to hit' : ''}">${esc(multText(m, dt).replace(' damage', ''))} vs ${short(m)}</span>` : ''; };

/* ---------- the journal ---------- */
const weaponsHtml = m => { const list = owned().map(id => D.ITEMS[id]).sort((a, b) => (wearable(b) - wearable(a)) || (((b.b && b.b.str) || 0) - ((a.b && a.b.str) || 0)));
  if (!list.length) return `<section class="panel cwj-weapons"><div class="kit-head"><span class="k">Other weapons</span></div><p class="cwj-none">No spare weapons yet. Smithing, Crafting and the shop make more.</p></section>`;
  const rows = list.map(it => { const ok = wearable(it), req = Object.entries(it.req || {}).find(([k, v]) => DQ.lvl(k) < v);
    return `<div class="cwj-wpn" data-tip="item:${it.id}">${DQ.itemIco(it)}<span class="cwj-wpn-n"><b>${esc(it.name)}</b>${DQ.buildLine(it.id) ? `<small>${esc(DQ.buildLine(it.id))}</small>` : ''}${weakTag(it, m)}</span>${ok ? `<button type="button" class="btn sm" data-do="combatequip" data-a="${it.id}">Equip</button>` : `<span class="cwj-req">${esc(D.SK[req[0]] ? D.SK[req[0]].name : req[0])} ${req[1]}</span>`}</div>`; }).join('');
  return `<section class="panel cwj-weapons"><div class="kit-head"><span class="k">Other weapons</span></div><div class="cwj-wlist">${rows}</div></section>`; };
const tabsHtml = () => `<div class="cwj-tabs" role="tablist" aria-label="Your fighter">${TABS.map(([k, n, ic]) => `<button type="button" class="btn sm ${UI.cwjTab === k ? 'on' : ''}" role="tab" aria-selected="${UI.cwjTab === k}" data-do="cwjtab" data-a="${k}">${ico(ic)}${n}</button>`).join('')}</div>`;
const pane = (col, k) => { let p = col.querySelector(`:scope>.cwj-pane[data-k="${k}"]`); if (!p) { col.insertAdjacentHTML('beforeend', `<div class="cwj-pane" data-k="${k}" role="tabpanel"></div>`); p = col.querySelector(`:scope>.cwj-pane[data-k="${k}"]`); } return p; };
UI.cwJournal = x => {
  const col = x.querySelector('.combat-targets'), hud = x.querySelector('.combat-hud'); if (!col) return;
  x.classList.add('cwj'); x.classList.toggle('cwj-slide', sliding()); x.classList.toggle('cwj-open', sliding() && UI.cwjOpen);
  col.setAttribute('aria-label', 'Your fighter');
  const head = col.querySelector(':scope>.step-h');
  if (head && !col.querySelector(':scope>.cwj-head')) { head.insertAdjacentHTML('beforebegin', `<div class="cwj-head"></div>`); const h = col.querySelector(':scope>.cwj-head'); h.append(head); h.insertAdjacentHTML('beforeend', `<button type="button" class="btn sm cwj-close" data-do="cwjslide" data-a="0" aria-label="Close Your fighter">${ico('close')}</button>`); }
  let tabs = col.querySelector(':scope>.cwj-tabs'); const th = tabsHtml(); if (!tabs) { (col.querySelector(':scope>.cwj-head') || col.firstChild).insertAdjacentHTML('afterend', th); } else if (tabs.dataset.t !== UI.cwjTab) tabs.outerHTML = th;
  tabs = col.querySelector(':scope>.cwj-tabs'); if (tabs) tabs.dataset.t = UI.cwjTab;
  const gear = pane(col, 'gear'), tac = pane(col, 'tactics'), st = pane(col, 'stats');
  const eq = col.querySelector('.combat-equipped'), train = col.querySelector('.hud-train') || hud && hud.querySelector('.hud-train'), strip = train && train.querySelector('.style-strip') || col.querySelector('.style-strip');
  if (eq && eq.parentElement !== gear) gear.prepend(eq);
  if (train && train.parentElement !== gear) gear.append(train);
  if (strip && strip.parentElement !== st) st.append(strip);
  /* the board's button lives with the abilities it sets (under the stage) and opens this journal's Tactics tab */
  eq && eq.querySelector('h3 .muse-tactic')?.remove();
  const m = target(), sig = JSON.stringify([S().equip.weapon, Object.keys(S().inv || {}).length, m && m.id, DQ.myDtype && DQ.myDtype(), DQ.lvl('melee'), DQ.lvl('ranged'), DQ.lvl('magic')]);
  if (gear.dataset.sig !== sig) { gear.dataset.sig = sig; gear.querySelector('.cwj-weapons')?.remove(); gear.insertAdjacentHTML('beforeend', weaponsHtml(m));
    const ww = train && train.querySelector('.ss-weapon'); train?.querySelector('.cwj-tag')?.remove(); if (ww) ww.insertAdjacentHTML('afterend', weakTag(D.ITEMS[S().equip.weapon], m)); }
  const tsig = JSON.stringify([DQ.boardAuto(), DQ.fightPace(), DQ.combatTactic && DQ.combatTactic(), DQ.lvl('hitpoints'), DQ.lvl('defence'), S().settings.guard, S().settings.wind, DQ.fight && DQ.guardNow && DQ.guardNow(DQ.data.MON[DQ.fight.id]), S().abilities, S().settings.abilTrig, DQ.openMove && DQ.openMove(), S().equip.shield]);
  if (tac.dataset.sig !== tsig && UI.boardSheet) { tac.dataset.sig = tsig; tac.innerHTML = `<section class="panel cwj-board">${UI.boardSheet(true)}</section>`; }
  for (const p of [gear, tac, st]) p.hidden = p.dataset.k !== UI.cwjTab;
  /* abilities go under the stage, between the next fight and your food; the board button heads them */
  const abils = col.querySelector('.combat-abils') || hud && hud.querySelector('.combat-abils');
  if (abils && hud) { const food = hud.querySelector(':scope>.combat-food'); if (food && abils.nextElementSibling !== food) food.before(abils); else if (!food && abils.parentElement !== hud) hud.append(abils); }
  /* the technique in use belongs with the weapon (Gear); the abilities' heading keeps the spell, the board and Manage */
  const art = abils && abils.querySelector('.kit-head .cx-art:not(.cx-spell)'), tk = train && train.querySelector('.kit-head');
  if (art && tk) { tk.querySelector('.cx-art:not(.cx-spell)')?.remove(); tk.append(art); }
  const ah = abils && abils.querySelector('.kit-head'); if (ah && !ah.querySelector('.cb-open') && UI.tacticsButton) { const mg = ah.querySelector('.linkish:not(.cx-art)'); mg ? mg.insertAdjacentHTML('beforebegin', UI.tacticsButton()) : ah.insertAdjacentHTML('beforeend', UI.tacticsButton()); }

  /* the header: a way to open the journal on laptops, and the area's creatures one click away in a fight */
  const tools = x.querySelector('.cx-tools');
  if (tools && !tools.querySelector('.cwj-toggle')) tools.insertAdjacentHTML('afterbegin', `<button type="button" class="btn sm cwj-toggle" data-do="cwjslide" data-a="1" aria-expanded="false">${ico('bag')}<span>Your fighter</span></button>`);
  /* the gear chip in the header said what the Gear tab shows: gone where the journal is */
  x.querySelector('.cx-chips [data-do="combatgear"]')?.remove();
  const tg = tools && tools.querySelector('.cwj-toggle'); if (tg) { tg.setAttribute('aria-expanded', String(!!UI.cwjOpen)); tg.classList.toggle('on', !!UI.cwjOpen); }
  stripUpdate(x);
  /* the header keeps the creature strip whole: when it does not fit, the reference buttons drop their words */
  const st2 = x.querySelector('.cwj-strip'), over = () => st2.scrollWidth > st2.clientWidth + 1; x.classList.add('cwj-fitting'); x.classList.remove('cwj-tight', 'cwj-tight2', 'cwj-wrap');
  if (st2) for (const c of ['cwj-tight', 'cwj-tight2', 'cwj-wrap']) { if (!over()) break; if (c === 'cwj-tight' && sliding()) continue; x.classList.add(c); }
  void x.offsetWidth; x.classList.remove('cwj-fitting');
  const tight = sliding() || x.classList.contains('cwj-tight');
  if (tools) for (const bt of tools.querySelectorAll('.btn:not(.cwj-toggle)')) { const l = bt.querySelector('.cx-tl'); if (l && tight) bt.dataset.tip = 'text:' + l.textContent; else if (l) delete bt.dataset.tip; }
};
/* the creature strip: the fight's area, each creature one click to track; marked where your hits are strong or weak */
const stripUpdate = x => {
  const act = fightAct(), head = x.querySelector('.cx-head'); if (!head) return; let el = head.querySelector('.cwj-strip');
  const area = act && act.area && (DQ.combatAreas ? DQ.combatAreas(S().town) : []).find(a => a.id === act.area);
  if (!area) { el?.remove(); return; }
  const mine = DQ.myDtype && DQ.myDtype(), shown = UI.shownFoeId(), trk = act.track ? act.id : null;
  const sig = JSON.stringify([area.id, shown, trk, mine, DQ.elementsOn(), area.monsters.map(x => met(x.id))]); if (el && el.dataset.sig === sig) return;
  const tiles = DQ.encounterOdds(area).map(o => { const m = o.monster, k = met(m.id), w = k ? DQ.weakOf(m, fightOf(m)) : null, own = DQ.myDtype ? DQ.myDtype(m) : mine, mark = w && w.weak.includes(own) ? 'good' : w && w.resist.includes(own) ? 'bad' : '';
    const nm = k ? m.name : 'Unknown creature', tip = `${nm}, Lv ${m.cl}, ${o.pct}% of encounters${mark === 'good' ? ', weak to your hits' : mark === 'bad' ? ', resists your hits' : ''}. Click to track this creature`;
    return `<button type="button" class="cwj-mon ${m.id === shown ? 'here' : ''} ${mark}" data-do="hunttrack" data-a="${m.id}" data-b="${area.id}" aria-pressed="${trk === m.id}" aria-label="${esc(tip)}" data-tip="text:${esc(tip)}">${DQ.monSprite(m, 32, k ? '' : 'sil')}<small>Lv ${m.cl}</small>${mark ? `<i class="cwj-mark" aria-hidden="true">${mark === 'good' ? '✓' : '✗'}</i>` : ''}</button>`; }).join('');
  /* the last tile opens Where to fight over the stage, for another area, the fight carrying on behind it */
  const where = `<button type="button" class="cwj-mon cwj-where" data-do="cwpeek" aria-label="Where to fight" data-tip="text:Where to fight: every area here, the fight carries on">${ico('map')}<small>Areas</small></button>`;
  const html = `<div class="cwj-strip" role="group" aria-label="Creatures in ${esc(area.name)}">${tiles}${where}</div>`;
  if (el) el.outerHTML = html; else (head.querySelector('.cx-title') || head.firstChild).insertAdjacentHTML('afterend', html);
  el = head.querySelector('.cwj-strip'); el.dataset.sig = sig;
};
UI.DO.cwjtab = k => { if (!TABS.some(t => t[0] === k)) return; UI.cwjTab = k; const x = document.querySelector('#view .combat-x'); if (x) UI.cwJournal(x); document.querySelector(`#view .cwj-tabs [data-a="${k}"]`)?.focus({ preventScroll: true }); };
/* the slide belongs to the player's own open or close, never to a redraw */
let moving = 0; const slide = x => { if (!x) return; x.classList.add('cwj-moving'); x.querySelector('.combat-targets')?.getBoundingClientRect(); clearTimeout(moving); moving = setTimeout(() => x.classList.remove('cwj-moving'), 400); UI.cwJournal(x); };
UI.DO.cwjslide = v => { UI.cwjOpen = v === '1' || v === 1 || v === true; const x = document.querySelector('#view .combat-x'); slide(x);
  if (UI.cwjOpen) x?.querySelector('.cwj-tabs .on')?.focus({ preventScroll: true }); else x?.querySelector('.cwj-toggle')?.focus({ preventScroll: true }); };
/* the board button on the combat page opens the journal at Tactics; elsewhere it is the sheet as before */
const board0 = UI.DO.board; UI.DO.board = UI.DO.tactics = (...a) => { const x = UI.view === 'combat' && document.querySelector('#view .combat-x.cwj');
  if (!x) return board0 && board0(...a); UI.cwjTab = 'tactics'; if (sliding()) UI.cwjOpen = true; slide(x); x.querySelector('.cwj-tabs .on')?.focus({ preventScroll: true }); };
/* Where to fight during a fight: the window over the stage, the fight carrying on behind it */
UI.cwPeek = false;
UI.DO.cwpeek = v => { UI.cwPeek = v === undefined ? !UI.cwPeek : v === '1'; UI.render(false); };
setTimeout(() => { const ch0 = UI.DO.cwchoose; if (ch0 && !ch0._cwj) { UI.DO.cwchoose = (...a) => { const r = ch0(...a); const x = document.querySelector('#view .combat-x'); if (x) UI.cwJournal(x); return r; }; UI.DO.cwchoose._cwj = true; } }, 0);
setTimeout(() => { for (const k of ['huntarea', 'hunttrack', 'huntquest']) { const f0 = UI.DO[k]; if (!f0 || f0._cwj) continue; UI.DO[k] = (...a) => { UI.cwPeek = false; UI.cwjOpen = false; return f0(...a); }; UI.DO[k]._cwj = true; } }, 0);
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !UI.cwjOpen || document.querySelector('.modal')) return; UI.DO.cwjslide(0); }, true);
addEventListener('resize', () => { const x = UI.view === 'combat' && document.querySelector('#view .combat-x'); if (x) UI.cwJournal(x); });
})();
/* other pages' render hooks (the technique line, combat_arts.js) add to the page after combat_window's shape(): run the
   journal last of all, so what they add is placed too */
setTimeout(() => { const r0 = DQ.ui.render; if (r0._cwj) return; DQ.ui.render = (...a) => { const r = r0(...a); try { const x = DQ.ui.view === 'combat' && document.querySelector('#view .combat-x'); if (x && DQ.ui.cwJournal) DQ.ui.cwJournal(x); } catch (e) { console.error(e); } return r; }; DQ.ui.render._cwj = true; }, 0);
