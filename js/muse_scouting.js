/* Scouts and attempts unlock details. Forecast calculations remain available to internal guidance. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
Q.scoutKnown = id => !!S().seen.bossScouts?.[id] || !!S().seen.bossAttempts?.[id] || (S().beast.kills[id] || 0) > 0;
const remember = (field, id) => { (S().seen[field] ||= {})[id] = true; };
const scoutable = id => !!(D.MON[id]?.boss || D.MON[id]?.mini);
const start = Q.startAct;
Q.startAct = (kind, id, ...args) => {
  const ok = start(kind, id, ...args);
  if (ok && kind === 'fight' && !Q.forecasting && scoutable(id)) remember('bossAttempts', id);
  return ok;
};
Q.KIND_EXT.scout = {
  valid: scoutable,
  skillFor: () => Q.weaponStyle(), page:'combat', label: a => `Scouting ${D.MON[a.id]?.name || 'a challenge'}`,
  dur: () => 45000,
  check: id => !scoutable(id) ? 'Choose a boss or challenge.' : D.MON[id].town !== S().town ? `Travel to ${D.TOWN[D.MON[id].town].name} to scout this opponent.` : Q.scoutKnown(id) ? 'You already know this opponent.' : '',
  done: a => {
    if (Q.forecasting) return;
    remember('bossScouts', a.id);
    Q.stopAct(true, `You’ve watched ${D.MON[a.id].name}. Odds now shows your real chances.`);
    Q.save(); Q.emit('quests');
  }
};
UI.DO.scoutboss = id => { if (Q.startAct('scout', id)) { Q.save(); UI.render(false); } };
const forecast = UI.DO.forecast, compare = UI.DO.comparegear;
UI.DO.forecast = id => {
  if (Q.scoutKnown(id) || !(D.MON[id]?.boss || D.MON[id]?.mini)) return forecast(id);
  const r = Q.forecast(id);
  const text = !r || r.blocked ? 'Not from here: check level and town' : `${r.winRate >= .8 ? 'Favourable' : r.winRate >= .4 ? 'Even' : 'Risky'}, scout for exact odds`;
  UI.forecastResults[id] = text;
  const el = document.getElementById('fc-' + id); if (el) el.textContent = text;
};
UI.DO.comparegear = (id, gear) => Q.scoutKnown(id) ? compare(id, gear) : UI.DO.forecast(id);
})();
