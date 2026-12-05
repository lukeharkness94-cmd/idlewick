/* Three more kinds of weapon (owner, 5 Dec 2026: "Can we add a couple of other options for weapons too? Such as throwing
   knives and crossbows (or equivalent fantasy name) into ranged and wands into magic?"):
     throwing knives (Ranged): smithed from bars on each metal's weapon ladder, a set you throw and pick up again
     crossbows (Ranged): crafted from logs, a bar of the matching metal for the lock and prod fittings, and string
     wands (Magic): crafted from one log (a staff takes two), runes and a bar for the ferrule
   Every weapon of a tier hits the same (AGENTS.md, Attack and the three weapon kinds): each new piece copies the old
   stat line of its sibling, the bow or staff of the same tier and style, so D.unifyGear gives it exactly the same
   Accuracy, Attack and Spell power, and it is worn at the same level. The kind is a look, a way of fighting on the stage
   (js/combat_motion_rules.js: a throw, a crossbow shot, a wand flick) and a recipe route, never more power.
   Throwing knives take no arrows (the set comes back to you); a crossbow takes the same arrows as a bow, as the same
   optional bonus; a wand needs no runes to fire, like a staff. Named for their metal or wood like every made weapon
   (tests/weapon-names.cjs). Two infused tiers each at the enchanting table, as the bow and staff have (js/infused_gear.js).
   Levels: knives sit on their metal's Smithing weapon ladder in the free level beside the sword; crossbows and wands have
   ladders of their own in Crafting (Wood: Crossbows, Wands); the infused ones take the free Infusions levels just under
   their metal's band. js/level_spread.js still runs last; tests/weapon-kinds.cjs checks every level is its own. */
(() => {
const Q = window.DQ, D = Q.data;
const WOODS = ['normal', 'oak', 'willow', 'maple', 'yew', 'magic', 'elder'], WOOD_NAME = { normal: 'Wooden', oak: 'Oak', willow: 'Willow', maple: 'Maple', yew: 'Yew', magic: 'Magic', elder: 'Elder' };
const mk = (id, o) => { D.ITEMS[id] = Object.assign({ id, type: 'gear', slot: 'weapon' }, o); return D.ITEMS[id]; };
const addR = r => { r.t = r.t || 2400; D.RECIPES[r.id] = r; (D.RLIST[r.skill] = D.RLIST[r.skill] || []).push(r); return r; };
const statOf = id => { const it = D.ITEMS[id]; return { ...(it.b0 || it.b) }; };
const stock = (sib, id) => { for (const s of Object.values(D.SHOPS || {})) if (s.includes(sib) && !s.includes(id)) s.push(id); };
const buyOf = val => Math.max(1, Math.ceil(val * 2.5));
/* kind -> its ids in tier order; id -> the sibling it mirrors (same tier, same style) */
const K = D.WEAPON_KINDS = { knives: [], crossbow: [], wand: [] }, SIB = D.WEAPON_SIBLING = {};
D.WEAPON_KIND_FLAVOUR = {
  knives: 'A set of balanced knives. Throw one, then the next, and pick them all up afterwards.',
  crossbow: 'Wind it, sight down it, squeeze. Slower to love than a bow, quicker to learn.',
  wand: 'A staff’s worth of magic in a stick you can keep up your sleeve.'
};

/* ---------- throwing knives: Smithing, two bars, on their metal's weapon ladder (bronze 3, iron 17 ... astral 94) ---------- */
D.TIERS.forEach((t, i) => {
  const id = `${t.id}_knives`, sib = 'bow_' + WOODS[i], sword = D.ITEMS[`${t.id}_sword`];
  mk(id, { name: `${t.name} throwing knives`, ic: 'dagger', wtype: 'knives', col: t.col, val: sword.val, buy: buyOf(sword.val), style: 'ranged', req: { ranged: t.equip }, b: statOf(sib), tier: i, flavour: D.WEAPON_KIND_FLAVOUR.knives });
  addR({ id: 'smith_' + id, skill: 'smithing', tab: 'Weapons', name: `${t.name} throwing knives`, lvl: Math.min(99, t.bar + 2), xp: Math.round(2 * 12.5 * (1 + i * .25)), t: 3000, in: { ['bar_' + t.id]: 2 }, out: { [id]: 1 }, ev: 'smith' });
  K.knives.push(id); SIB[id] = sib; stock(`${t.id}_dagger`, id);
});

/* ---------- crossbows and wands: Crafting, each its own ladder in Wood ---------- */
WOODS.forEach((w, i) => {
  const bow = D.ITEMS['bow_' + w], staff = D.ITEMS['staff_' + w], bar = 'bar_' + D.TIERS[i].id;
  const bowR = D.RECIPES['craft_bow_' + w], staffR = D.RECIPES['craft_staff_' + w];
  const cid = 'crossbow_' + w, cval = Math.round(bow.val * 1.15);
  mk(cid, { name: WOOD_NAME[w] + ' crossbow', ic: 'bow', wtype: 'crossbow', col: bow.col, val: cval, buy: buyOf(cval), style: 'ranged', req: { ranged: bow.req.ranged }, b: statOf(bow.id), tier: i, flavour: D.WEAPON_KIND_FLAVOUR.crossbow });
  addR({ id: 'craft_' + cid, skill: 'crafting', tab: 'Crossbows', name: D.ITEMS[cid].name, lvl: Math.min(99, bowR.lvl + 2), xp: Math.round(bowR.xp * 1.1), t: 2800, in: { ['log_' + w]: 2, [bar]: 1, string: 1 }, out: { [cid]: 1 }, ev: 'craft' });
  K.crossbow.push(cid); SIB[cid] = bow.id; stock(bow.id, cid);
  const wid = 'wand_' + w, wval = Math.round(staff.val * .9);
  mk(wid, { name: WOOD_NAME[w] + ' wand', ic: 'staff', wtype: 'wand', col: staff.col, val: wval, buy: buyOf(wval), style: 'magic', req: { magic: staff.req.magic }, b: statOf(staff.id), tier: i, flavour: D.WEAPON_KIND_FLAVOUR.wand });
  addR({ id: 'craft_' + wid, skill: 'crafting', tab: 'Wands', name: D.ITEMS[wid].name, lvl: Math.min(99, staffR.lvl + 2), xp: Math.round(staffR.xp * .9), t: 2800, in: { ['log_' + w]: 1, rune: 4, [bar]: 1 }, out: { [wid]: 1 }, ev: 'craft' });
  K.wand.push(wid); SIB[wid] = staff.id; stock(staff.id, wid);
});

/* ---------- the infused tiers (js/infused_gear.js): the elder or astral piece taken on at the enchanting table ---------- */
if (D.INFUSED_TIERS) {
  const INF = [
    { id: 'voidsteel', name: 'Voidsteel', col: '#5a3f8a', equip: 75, ore: 'ore_voidstone', runes: 25, xp: 600, lvl: [72, 73, 74], from: { knives: 'astral_knives', crossbow: 'crossbow_elder', wand: 'wand_elder' } },
    { id: 'starmetal', name: 'Starmetal', col: '#f2e6b0', equip: 90, ore: 'ore_nullite', runes: 50, xp: 1400, lvl: [87, 88, 89], from: { knives: 'voidsteel_knives', crossbow: 'voidsteel_crossbow', wand: 'voidsteel_wand' } }
  ];
  for (const t of INF) {
    const unl = (lvl, name) => { const U = D.UNL.enchanting = D.UNL.enchanting || {}; U[lvl] = [...(U[lvl] || []), name]; };
    const flav = (D.ITEMS[t.id + '_bow'] || {}).flavour;
    [['knives', `${t.name} throwing knives`, 'dagger', 'ranged', t.id + '_bow', 1], ['crossbow', `${t.name}-bound crossbow`, 'bow', 'ranged', t.id + '_bow', 2], ['wand', `${t.name}-bound wand`, 'staff', 'magic', t.id + '_staff', 2]].forEach(([kind, name, ic, style, sib, ore], k) => {
      const id = `${t.id}_${kind}`, lvl = t.lvl[k];
      mk(id, { name, ic, wtype: kind, col: t.col, val: (D.ITEMS[sib] || {}).val || 1000, style, req: { [style]: t.equip }, b: statOf(sib), flavour: flav });
      addR({ id: 'infuse_' + id, skill: 'enchanting', tab: 'Infusions', name, lvl, xp: t.xp + (k + 1) * (t.id === 'voidsteel' ? 40 : 80), t: 6000, in: { [t.from[kind]]: 1, [t.ore]: ore, rune: t.runes }, out: { [id]: 1 }, ev: 'craft' });
      unl(lvl, name); K[kind].push(id); SIB[id] = sib;
    });
  }
}
})();
