/* Uses for materials that piled up with nowhere to go (owner, 29 Nov 2026: "yeah, like those ideas"; the systems
   audit found down and horn fed one capture tool each, and walrus ivory, old bones and burnt food fed nothing):
     down       -> the second and third bed and bunk-bed upgrades (softer bedding), beside the fowling nets
     horn       -> horn bows of maple, yew and magic wood, a little stronger than the plain bow
     ivory      -> an ivory ring and an ivory amulet (defence), as the item's own text always promised
     old bones,
     burnt food -> animal feed from scraps (Cooking), for livestock and beast training
   Art: the horn bows through the weapon painter (js/pixel_items_weapons.js), the jewellery through the armour file's
   ring and amulet painter. Levels pass through js/level_spread.js like every other recipe. */
(() => {
const D = window.DQ.data;
const addR = r => { r.t = r.t || 2800; D.RECIPES[r.id] = r; (D.RLIST[r.skill] = D.RLIST[r.skill] || []).push(r); return r; };
const unl = (sk, lvl, name) => { D.UNL[sk] = D.UNL[sk] || {}; D.UNL[sk][lvl] = [...(D.UNL[sk][lvl] || []), name]; };
const mk = (id, o) => { D.ITEMS[id] = Object.assign({ id }, o); };

/* down: softer bedding in the cottage */
for (const room of D.ROOMS || []) for (const f of room.furn || []) if (f.id === 'bed' || f.id === 'cot') {
  if (f.costs[1]) f.costs[1].down = Math.max(f.costs[1].down || 0, 10);
  if (f.costs[2]) f.costs[2].down = Math.max(f.costs[2].down || 0, 30);
}

/* horn bows: a plain bow's wood, backed with horn (stronger, and a use for the horn great game and fierce beasts give) */
const HORN_BOWS = [
  { wood: 'maple', name: 'Maple horn bow', req: 35, rng: 36, lvl: 47, logs: 'log_maple', horn: 2, xp: 120, val: 900 },
  { wood: 'yew', name: 'Yew horn bow', req: 45, rng: 49, lvl: 68, logs: 'log_yew', horn: 3, xp: 170, val: 2400 },
  { wood: 'magic', name: 'Magic horn bow', req: 55, rng: 63, lvl: 79, logs: 'log_magic', horn: 4, xp: 230, val: 5200 }
];
for (const h of HORN_BOWS) { const id = 'hornbow_' + h.wood, base = D.ITEMS['bow_' + h.wood];
  mk(id, { name: h.name, ic: 'bow', col: base ? base.col : '#c9a070', val: h.val, type: 'gear', slot: 'weapon', style: 'ranged', req: { ranged: h.req }, b: { rng: h.rng }, flavour: 'Wood on the front, horn on the back, sinew between. It throws further than wood alone.' });
  addR({ id: 'craft_' + id, skill: 'crafting', tab: 'Bows', name: h.name, lvl: h.lvl, xp: h.xp, in: { [h.logs]: 2, horn: h.horn, string: 1 }, out: { [id]: 1 }, ev: 'craft' });
  unl('crafting', h.lvl, h.name); }

/* ivory: jewellery (the walrus ivory "jewellers pay for") */
if (D.ITEMS.ivory) {
  mk('ring_ivory', { name: 'Ivory ring', ic: 'ring', col: '#f4ecd6', val: 900, type: 'gear', slot: 'ring', b: { def: 6 } });
  mk('amulet_ivory', { name: 'Ivory amulet', ic: 'amulet', col: '#f4ecd6', val: 1500, type: 'gear', slot: 'amulet', b: { def: 10 } });
  addR({ id: 'craft_ring_ivory', skill: 'crafting', tab: 'Jewellery', name: 'Ivory ring', lvl: 84, xp: 260, in: { bar_gold: 1, ivory: 1 }, out: { ring_ivory: 1 }, ev: 'craft' }); unl('crafting', 84, 'Ivory ring');
  addR({ id: 'craft_amulet_ivory', skill: 'crafting', tab: 'Jewellery', name: 'Ivory amulet', lvl: 86, xp: 320, in: { bar_gold: 1, ivory: 2 }, out: { amulet_ivory: 1 }, ev: 'craft' }); unl('crafting', 86, 'Ivory amulet');
  D.ITEMS.ivory.sub = 'A walrus tusk. Jewellers set it in gold for ivory rings and amulets.';
}

/* old bones and burnt food: animal feed from scraps */
if (D.ITEMS.burnt && D.ITEMS.old_bone) {
  addR({ id: 'cook_scrap_feed', skill: 'cooking', tab: 'Farmhouse', name: 'Animal feed (scraps)', lvl: 3, xp: 8, t: 4000, in: { burnt: 4, old_bone: 1 }, out: { feed: 8 }, ev: 'cook', cross: true });
  unl('cooking', 3, 'Animal feed from scraps');
}
})();
