/* The late-game hero the layout checks look at: every skill at 92, every town reached and restored, a house in each, and the
   longest names of every kind of thing in the pack and worn. Runs in the page: await p.evaluate(require('./late-hero.cjs')).
   Used by scripts/audit-cut.cjs, and by audit-overflow.cjs and audit-wrap.cjs with LATE=1. */
module.exports = () => { const Q = DQ, D = Q.data, S = Q.S; Q.paused = true; S.settings.notify = false; S.settings.tips = false; S.tut.hidden = true; S.playtime = 9e7; S.town = 'hollow'; S.coins = 3e6;
      for (const t of D.TOWNS) S.towns[t.id] = { visited: true, unlocked: true, boss: true };
      for (const k of D.SKILLS) { S.unlocked[k.id] = true; S.xp[k.id] = D.XPF[92]; } S.atkXp = D.XPF[88];
      for (const q of D.QUESTS.slice(0, -12)) S.q[q.id] = { s: 'done' }; for (const m of D.MONLIST) S.beast.kills[m.id] = 40;
      for (const [id, pr] of Object.entries(D.PROJECTS)) if (!pr.relic) S.projects[id] = true;
      /* the longest names of every kind of thing */
      const by = {}; for (const [id, it] of Object.entries(D.ITEMS)) { const k = (it.slot || it.type) + ''; (by[k] = by[k] || []).push([it.name.length, id]); }
      for (const l of Object.values(by)) for (const [, id] of l.sort((a, b) => b[0] - a[0]).slice(0, 6)) if (Object.keys(S.inv).length < 60) S.inv[id] = 3;
      for (const [slot, l] of Object.entries(by)) if (slot in S.equip) S.equip[slot] = l[0][1];
      S.houses = {}; for (const t of D.TOWNS) S.houses[t.id] = { at: 0, last: 0, use: 'strong' };
      Q.checkAch = () => {}; Q.openingCombatNeed = () => null; Q.fightSupplyNeed = () => null; Q.fxDirty(); for (let i = 0; i < 12; i++) Q.closeModal(); };
