/* Player-selected combat preparation. One policy drives live play, forecasts and time away. */
(() => {
const Q = window.DQ, UI = Q.ui, S = () => Q.S;
const PRESETS = {
  automatic: { name: 'Automatic', text: 'Use offensive abilities on their usual rhythm. Defensive abilities answer specials whenever ready.' },
  finish: { name: 'Finish strong', text: 'Charge offensive bursts normally, then release them below half foe health. Defensive responses protect you throughout.' },
  guarded: { name: 'Guarded', text: 'Use abilities normally. Retreat before your next attack if food is gone and your health is below half. Defensive abilities answer specials whenever ready.' }
};
Q.combatTactic = () => Object.hasOwn(PRESETS, S().settings.combatTactic) ? S().settings.combatTactic : 'automatic';
Q.tacticalAbility = id => Q.ability(id) && !(Q.combatTactic() === 'finish' && ['power', 'aimed', 'cleave', 'volley', 'overcharge'].includes(id)
  && Q.fight && Q.fight.hp > Q.data.MON[Q.fight.id].hp * .5);
Q.burstReady = (id, interval) => {
  const fight = Q.fight;
  if (!fight) return false;
  const uses = fight.tacticUses ||= {};
  const last = Number(uses[id]) || 0;
  const ready = fight.pa - last >= interval;
  const due = Q.combatTactic() === 'finish' ? fight.hp <= Q.data.MON[fight.id].hp * .5 : fight.pa % interval === 0;
  if (!ready || !due) return false;
  uses[id] = fight.pa;
  return true;
};
Q.tacticalRetreat = () => {
  if (Q.combatTactic() !== 'guarded' || Q.foods().length && Q.mealsLeft() > 0 || S().hp >= Q.maxHp() * .5) return false;
  if (Q.refeed()) return true;
  Q.stopAct(true, Q.foods().length ? `Guarded: you withdrew under half health with all ${Q.data.BOSS_MEALS} meals eaten. Better food would last longer.` : 'Guarded: you withdrew under half health with no food left. Bring food next time.');
  return true;
};
UI.DO.tactics = () => Q.modal({ title: 'Combat tactics', body: `<p>Choose how your fighter handles the next fight. These rules also apply while you are away.</p><p>Retreat floors: Careful 40%, Steady 25%, Push 15%. While away, your fighter also withdraws before any lethal hit.</p><div class="muse-choices">${Object.entries(PRESETS).map(([id, p]) => `<button class="btn muse-choice ${Q.combatTactic() === id ? 'on' : ''}" data-do="settactic" data-a="${id}"><b>${p.name}</b><span>${p.text}</span></button>`).join('')}</div>` });
UI.DO.settactic = id => {
  if (!Object.hasOwn(PRESETS, id)) return;
  const previous = S().settings.combatTactic;
  S().settings.combatTactic = id;
  if (!Q.save()) S().settings.combatTactic = previous;
  Q.closeModal(); UI.render(false);
};
UI.tacticsButton = () => `<button class="btn sm" data-do="tactics" aria-label="Choose combat tactics: ${PRESETS[Q.combatTactic()].name}" data-tip="text:Combat tactics: ${PRESETS[Q.combatTactic()].name}">${Q.ico('shield')}<span class="muse-tactic-label">${PRESETS[Q.combatTactic()].name}</span></button>`;
})();
