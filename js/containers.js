/* Opening coin pouches and treasure chests from the backpack (owner, 29 Nov 2026: "I have a chest but there's no way to
   open the chest"). A pouch or chest that drops in a fight opens on the spot (engine.js, kill()); the ones that reach the
   pack (Sailing voyages, the pickpocket companion's pouches) open here with the same rewards, scaled to the strongest
   ordinary creature of the town you are in: a pouch is coins; a chest is coins, a gem (two from Thieving 30) and
   sometimes a piece of the town's gear. The opening and the save happen together; a failed save puts everything back. */
(() => {
const Q = window.DQ, D = Q.data, S = () => Q.S;
const OPENS = { coin_pouch: 1, treasure_chest: 1 };
Q.opensFrom = id => !!OPENS[id];
/* the town's strongest ordinary creature sets the coin range, as a fight there would */
const townFoe = () => D.MONLIST.filter(m => m.town === S().town && !m.boss && !m.mini && !m.tower && !m.hl && !m.huntKind && !(Q.isAnimal && Q.isAnimal(m.id)) && m.coins && m.coins[1] > 0).sort((a, b) => b.cl - a.cl)[0] || { coins: [2, 8], town: S().town };
const openOne = id => {
  const m = townFoe(), out = { coins: 0, items: [] };
  if (id === 'coin_pouch') out.coins = Math.round(Q.rnd(m.coins[0] + 5, m.coins[1] * 3 + 10) * Q.coinMult());
  if (id === 'treasure_chest') {
    out.coins = Math.round((Q.rnd(m.coins[1] * 5, m.coins[1] * 12) + 50) * Q.coinMult() * (1 + .01 * Q.thiefLvl()));
    out.items.push(Q.weighted(D.GEM_WEIGHTS)); if (Q.thiefLvl() >= 30) out.items.push(Q.weighted(D.GEM_WEIGHTS));
    const gear = (D.TOWN_GEAR[m.town] || []).filter(g => !Q.lockedSkillFor(g)); if (gear.length && Q.chance(.35)) out.items.push(Q.pick(gear));
    S().stats.rare = (S().stats.rare || 0) + 1;
  }
  return out;
};
Q.openContainer = (id, count) => {
  if (!OPENS[id] || !Q.have(id)) return null;
  const n = Math.min(Q.have(id), count === 'all' ? Infinity : Math.max(1, +count || 1)), before = JSON.stringify(S());
  const got = { coins: 0, items: {} };
  Q.take(id, n);
  for (let i = 0; i < n; i++) { const r = openOne(id); got.coins += r.coins; for (const it of r.items) got.items[it] = (got.items[it] || 0) + 1; }
  if (got.coins) Q.addCoins(got.coins);
  for (const [it, k] of Object.entries(got.items)) Q.grant(it, k);
  if (Q.save && Q.save() === false && !Q.forecasting) { Q.S = JSON.parse(before); Q.fxDirty && Q.fxDirty(); Q.toast && Q.toast('Could not save, so the ' + D.ITEMS[id].name.toLowerCase() + ' stays shut.', true); return null; }
  const parts = [got.coins ? `${Q.fmt(got.coins)} coins` : '', ...Object.entries(got.items).map(([it, k]) => `${k > 1 ? k + ' × ' : ''}${D.ITEMS[it].name}`)].filter(Boolean);
  got.n = n; got.text = `${n > 1 ? `${n} ${D.ITEMS[id].name.toLowerCase()}s` : `The ${D.ITEMS[id].name.toLowerCase()}`}: ${parts.join(', ')}`;
  return got;
};
/* says what came out: a chest gets its full-screen moment (js/chest_moment.js), anything else (or a chest where the
   moment does not show) a plain note */
const announce = (id, got) => {
  const list = Object.keys(got.items).slice(0, 10);
  if (id === 'treasure_chest' && Q.chestMoment && Q.chestMoment({ n: got.n, coins: got.coins, items: list, counts: got.items })) return;
  Q.toast && Q.toast(got.text); if (Q.sfx) try { Q.sfx('coin'); } catch (e) {}
};
/* the button, in the backpack's item detail and the selection bar (ui_pages.js, ui_meta.js) */
Q.openButtons = (id, n, from, small) => !OPENS[id] || from === 'bank' ? '' :
  `<button class="btn ${small ? 'sm ' : ''}primary" data-do="opencontainer" data-a="${id}" data-b="1">Open</button>${n > 1 ? `<button class="btn ${small ? 'sm' : ''}" data-do="opencontainer" data-a="${id}" data-b="all">Open all ${n}</button>` : ''}`;
const UI = Q.ui; if (UI && UI.DO) UI.DO.opencontainer = (a, b) => { const got = Q.openContainer(a, b); if (got) announce(a, got); if (!Q.have(a) && UI.sel === a) UI.sel = null; UI.render ? UI.render(true) : UI.upd && UI.upd(); };
})();
