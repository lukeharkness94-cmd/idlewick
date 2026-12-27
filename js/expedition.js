/* Food for an expedition, not for the next fight (Nov 2026). Small restocks used to interrupt combat again and again
   (eight fishing starts and nine cooking starts in one simulated hour). Instead the Ready line says how long your food
   lasts against the creature you are about to fight, using your real gear and a dry-run forecast, and "Plan food"
   works out what a 30 minute, 1 hour, 2 hour or overnight trip needs and starts one batch that stops when it is done
   ("Batch complete"), not a warning. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
const meals = () => (Q.foods ? Q.foods() : []).reduce((n, f) => n + Q.have(f), 0);
const LENGTHS = [[30, '30 minutes'], [60, '1 hour'], [120, '2 hours'], [240, 'Overnight (4 hours)']];
const span = min => !isFinite(min) ? 'all day' : min < 1 ? 'under a minute' : min < 90 ? `${Math.round(min)} min` : `${(min / 60).toFixed(min < 600 ? 1 : 0).replace(/\.0$/, '')} h`;
Q.expeditionSpan = span;
/* how fast the creature in front of you eats your food: a ten minute dry run with your own gear and an endless pack,
   counting the meals that auto-eat uses (a single fight rarely triggers one, so a per-kill count would say "none") */
/* one answer kept for each creature and set of choices, the last dozen: creatures take turns in a quick fight, and a
   forecast each time stopped the picture for half a second (27 Dec 2026) */
const rates = new Map(), special = m => !!(m.boss || m.mini || m.champ || m.tower);
const dryRun = monId => {
  const snap = JSON.stringify(S()), act = Q.act, fight = Q.fight, hist = JSON.stringify(Q.hist), awayDone = Q.awayDone, res = { eaten: 0, ms: 0, died: false };
  Q.forecasting = true; const orig = Q.S; /* run on a copy and put the original object back: code that holds the save by reference stays valid */
  try { (Q.ownDice || ((w, f) => f()))('food|' + monId, () => { /* its own dice: never the game's (plan.js) */
    Q.S = JSON.parse(snap); Q.S.queue = []; Q.S.settings.autoEat = true;
    const carried = (Q.foods ? Q.foods() : []); for (const f of (carried.length ? carried : ['shrimp'])) if (D.ITEMS[f]) Q.S.inv[f] = (Q.S.inv[f] || 0) + 999;
    Q.S.hp = Q.maxHp(); Q.fxDirty(); Q.act = null; Q.fight = null;
    if (!Q.startAct('fight', monId, { quiet: true })) { res.blocked = true; } else {
      while (res.ms < 10 * 60000) { const sum = Q.simulate(5000); res.ms += 5000; res.eaten += sum.eaten || 0; if (sum.died) { res.died = true; break; } if (!Q.act) { res.died = !special(D.MON[monId]); break; } } } /* an ordinary fight only ends by itself when the hero has to leave it */
  }); } finally { Q.S = orig; Q.act = act; Q.fight = fight; Q.hist = JSON.parse(hist); Q.forecasting = false; Q.awayDone = awayDone; Q.fxDirty(); }
  return res;
};
Q.expedition = () => {
  const m = Q.combatFocus && Q.combatFocus(); if (!m || m.town !== S().town || Q.forecasting) return null;
  /* a choice (creature, gear, food, spell, how you fight) is worked out again at once; levels creeping up in a fight wait their turn */
  const s = S(), have = meals(), who = JSON.stringify([m.id, s.equip, s.ammo && s.ammo.id, Q.foods ? Q.foods() : [], s.abilities, s.style, s.spell, s.defPace, s.settings, s.town]), key = who + JSON.stringify([Q.combatLvl(), Q.maxHp()]);
  let c = rates.get(who);
  if (!c || c.key !== key && Date.now() - c.at > 2500) { c = { key, at: Date.now(), res: null }; try { c.res = dryRun(m.id); } catch (e) {} rates.delete(who); rates.set(who, c); if (rates.size > 12) rates.delete(rates.keys().next().value); }
  const r = c.res;
  if (!r || r.blocked || !r.ms) return { m, have, unknown: true };
  const perMin = r.eaten / (r.ms / 60000);
  return { m, have, perMin, minutes: perMin > .01 ? have / perMin : Infinity, died: r.died };
};
/* the best food you could make from a fish you can catch here, or already hold */
const source = () => {
  const options = Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && Q.skillUnlocked('cooking') && Q.recipeLvlOk(r) && (!Q.recipeUsable || Q.recipeUsable(r)) && Object.keys(r.in || {}).length === 1).map(r => {
    const raw = Object.keys(r.in)[0], per = r.in[raw], out = Object.keys(r.out)[0], node = (D.NODES.fish || []).find(n => n.item === raw && n.lvl <= Q.lvl('fishing') && Q.nodeHere(n));
    return D.ITEMS[out] && D.ITEMS[out].heal ? { r, raw, per, out, node, heal: D.ITEMS[out].heal, held: Q.have(raw) } : null; }).filter(Boolean);
  return options.filter(o => o.held > 0 || o.node).sort((a, b) => (b.held >= b.per) - (a.held >= a.per) || (b.held > 0) - (a.held > 0) || b.heal - a.heal)   /* one you can make a whole meal of comes first */[0] || null;
};
UI.DO.planfood = len => {
  const e = Q.expedition(); if (!e) return; const min = +len || 60;
  const need = e.unknown ? null : Math.ceil(e.perMin * min), short = need == null ? 0 : Math.max(0, need - e.have), src = source();
  const chips = LENGTHS.map(([m, l]) => `<button class="chip ${m === min ? 'on' : ''}" data-do="planfood" data-a="${m}" aria-pressed="${m === min}">${esc(l)}</button>`).join('');
  const verdict = e.died ? `<p>${esc(DQ.monName(e.m))} beats you however much you eat. Wear better armour or pick a weaker creature first.</p>`
    : e.unknown ? `<p>No estimate yet: pick a creature in this area and the plan will use your real gear.</p>`
    : need === 0 ? `<p class="ok">${esc(DQ.monName(e.m))} barely scratches you. No food needed for ${esc(span(min))}.</p>`
    : short === 0 ? `<p class="ok">You carry <b>${fmt(e.have)}</b> meals; ${esc(span(min))} of ${esc(DQ.monName(e.m))} needs about <b>${fmt(need)}</b>. You are ready.</p>`
    : `<p>${esc(span(min))} of ${esc(DQ.monName(e.m))} needs about <b>${fmt(need)}</b> meals. You carry <b>${fmt(e.have)}</b>: <b>${fmt(short)} more</b> to be safe.</p>`;
  let act = '';
  if (e.died) act = '';
  else if (short > 0 && src) {
    const can = Math.floor(src.held / src.per), burn = src.r.burn ? Math.min(.92, Q.burnChance(src.r) * (D.PACE[S().defPace] || D.PACE.steady).risk) : 0, n = Math.min(Math.ceil(short / (1 - burn)), can), lost = Math.round(n * burn), name = D.ITEMS[src.out].name.toLowerCase();
    act = n > 0 ? `<div class="btnrow"><button class="btn primary" data-do="planfoodgo" data-a="${src.r.id}|${n}">Cook ${fmt(n)} ${esc(name)}${n === can && n * (1 - burn) < short ? ` (all the fish you hold)` : ''}</button></div>${lost ? `<p class="sm dim">About ${fmt(lost)} will burn.</p>` : ''}`
      : src.node ? `<div class="btnrow"><button class="btn primary" data-do="planfoodfish" data-a="${src.node.id}">Catch ${esc(D.ITEMS[src.raw].name.toLowerCase())}</button></div><p class="sm dim">Catch about ${fmt(short * src.per)}, then plan again to cook them as one batch.</p>` : '';
  } else if (short > 0) act = `<p class="sm dim">Nothing you can cook here yet. The shop sells bread.</p>`;
  Q.closeModal && Q.closeModal();
  Q.modal({ title: 'Plan your food', body: `<div class="chips" role="group" aria-label="Expedition length">${chips}</div><div class="plan-food">${verdict}${act}</div>`, actions: [{ label: 'Close' }] });
};
Object.assign(UI.DO, {
  planfoodgo: a => { const [id, n] = String(a).split('|'); Q.closeModal && Q.closeModal(); if (Q.startAct('recipe', id, { limit: +n })) { Q.go(D.RECIPES[id].skill); } },
  planfoodfish: a => { Q.closeModal && Q.closeModal(); if (Q.startAct('fish', a)) Q.go('fishing'); }
});
})();
