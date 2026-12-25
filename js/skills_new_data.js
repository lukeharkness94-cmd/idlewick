/* Carpentry, Sailing and Beastmastery (Nov 2026): data. Art is in skills_new_art.js, behaviour and pages in
   skills_new.js.
   Each unlocks from something you have made, mid-game rather than at the end:
   - Carpentry (artisan): smith a bronze handsaw. Saw logs into planks for house furniture, town projects and the ships built at Saltmere.
   - Sailing (gathering): reach Saltmere and build a skiff on the ship screen. Voyages bring cloth, gems, exotic seeds and other
     regions' ores early; every Sailing level makes Fishing 0.3% faster.
   - Beastmastery (gathering): own 3 wooden traps (Crafting) and reach Combat 10. Lay traps to befriend each
     region's signature companion (the reliable route to them) and gather hides; train companions; every level makes
     companion bonuses stronger and, from 25, farm animals faster. */
(() => {
const DQ = window.DQ, D = DQ.data;
for (const s of [
  { id: 'carpentry', name: 'Carpentry', col: '#c08a4a', group: 'artisan', page: 'carpentry', actionReq: { craft: 5, 'own:tool_handsaw': 1 }, blurb: 'Saw logs into planks for house fittings, town projects and ships.' },
  { id: 'sailing', name: 'Sailing', col: '#3f8fc8', group: 'gather', page: 'sailing', actionReq: { 'visit:saltmere': 1, 'own:boat_skiff': 1 }, blurb: 'Sail from Saltmere to far islands and bring back what you find.' },
  { id: 'beastmastery', name: 'Beastmastery', col: '#d08a5a', group: 'gather', page: 'beastmastery', actionReq: { 'skill:hunting': 3, 'own:wooden_trap': 3, combat: 10 }, blurb: 'Win a mythical beast’s trust, give it a home and send it out for you, or take it along.' }
]) { D.SKILLS.push(s); D.SK[s.id] = s; }
const icons = DQ.ICONS || {}; for (const k of ['carpentry', 'sailing', 'beastmastery', 'plank', 'boat', 'island']) if (!(k in icons)) icons[k] = 'M4 12h16';

/* ---------- items: planks from the seven main woods, and five boats ---------- */
const item = (id, o) => { D.ITEMS[id] = Object.assign({ id, val: 1, ic: 'plank', col: '#aab', type: 'resource' }, o); return D.ITEMS[id]; };
const WOODS = [['normal', 'Planks', 1, 19], ['oak', 'Oak planks', 10, 31], ['willow', 'Willow planks', 22, 46], ['maple', 'Maple planks', 38, 68], ['yew', 'Yew planks', 52, 86], ['magic', 'Magic planks', 68, 108], ['elder', 'Elder planks', 82, 125]];
D.RLIST.carpentry = D.RLIST.carpentry || [];
const add = r => { r.t = r.t || 2400; D.RECIPES[r.id] = r; D.RLIST.carpentry.push(r); return r; };
for (const [w, name, lvl, xp] of WOODS) {
  const log = D.ITEMS['log_' + w]; if (!log) continue;
  item('plank_' + w, { name, col: log.col, val: Math.round(log.val * 1.15) + 1, buy: Math.round(log.buy * 2.4), wood: w, sub: 'Sawn and squared, for ships and most other things.' });
  add({ id: 'saw_' + w, skill: 'carpentry', tab: 'Planks', name, lvl, xp, t: 2200, in: { ['log_' + w]: 1 }, out: { ['plank_' + w]: 1 }, ev: 'carve' });
}
/* boats: tier sets which islands you can reach; owned boats are moored, not carried (like tools). A ship is built
   only on the ship screen (js/shipyard.js), part by part from these materials (owner, 13 Dec 2026: no Carpentry recipe
   makes a whole boat). [id, name, tier, the Sailing level its parts need (js/shipyard.js), -, materials, colour] */
D.BOATS = [
  ['boat_skiff', 'Skiff', 1, 1, 120, { plank_normal: 12, string: 4 }, '#a07a4f'],
  ['boat_cog', 'Cog', 2, 25, 450, { plank_oak: 20, plank_willow: 10, cloth: 4, bar_iron: 6 }, '#b58a52'],
  ['boat_sloop', 'Sloop', 3, 45, 1200, { plank_maple: 25, cloth: 8, bar_steel: 8 }, '#c9703f'],
  ['boat_caravel', 'Caravel', 4, 65, 3000, { plank_yew: 30, cloth: 12, bar_mithril: 8 }, '#5f9a5a'],
  ['boat_galleon', 'Galleon', 5, 85, 7000, { plank_magic: 30, plank_elder: 15, cloth: 20, bar_adamant: 10 }, '#8f7fe0']
];
for (const [id, name, tier, , , inp, col] of D.BOATS)
  item(id, { name, col, type: 'boat', ic: 'boat', tier, val: Object.entries(inp).reduce((v, [k, n]) => v + (D.ITEMS[k] ? D.ITEMS[k].val * n : 0), 0), sub: `A tier ${tier} ship, moored at Saltmere.` });

/* the handsaw that opens Carpentry: smithed from a bronze bar and two logs, then kept with your tools */
item('tool_handsaw', { name: 'Bronze handsaw', type: 'tool', ic: 'carpentry', col: '#c08a4a', val: 12, buy: 0, sub: 'Saws logs into planks. You need one to learn Carpentry.' });
if (D.RLIST.smithing) { const r = { id: 'smith_handsaw', skill: 'smithing', tab: 'Tools', name: 'Bronze handsaw', lvl: 2, xp: 14, t: 2600, in: { bar_bronze: 1, log_normal: 2 }, out: { tool_handsaw: 1 }, ev: 'smith' }; D.RECIPES[r.id] = r; D.RLIST.smithing.push(r); }
/* planks in the house: the second and third tier of every piece of furniture asks for planks instead of logs */
for (const room of D.ROOMS || []) for (const f of room.furn || []) (f.costs || []).forEach((c, t) => { if (t < 1) return; for (const k of Object.keys(c)) if (k.startsWith('log_') && D.ITEMS['plank_' + k.slice(4)]) { c['plank_' + k.slice(4)] = c[k]; delete c[k]; } });

/* ---------- Sailing: islands ---------- */
/* [id, name, level, boat tier, seconds, xp, coins, loot [[item, [min,max], chance]], blurb] */
D.VOYAGES = [
  ['gull_rock', 'Gull Rock', 1, 1, 20, 24, [10, 40], [['feather', [6, 14], .9], ['raw_herring', [2, 5], .6], ['string', [1, 3], .3]], 'A tall rock an hour out of the harbour, white with gulls. There’s sometimes a wreck.'],
  ['kelp_isle', 'Kelp Isle', 10, 1, 28, 42, [20, 60], [['raw_mackerel', [3, 6], .7], ['seed_cabbage', [1, 3], .4], ['cloth', [1, 1], .15]], 'Kelp, and a hermit who swaps seeds for news.'],
  ['smugglers_cay', 'Smugglers’ Cay', 20, 2, 36, 75, [60, 160], [['coin_pouch', [1, 1], .35], ['gem_sapphire', [1, 1], .2], ['cloth', [1, 3], .4]], 'The smugglers’ caves. The harbour wardens have a map of them.'],
  ['amber_shoals', 'Amber Shoals', 30, 2, 42, 110, [80, 200], [['ore_amber', [3, 7], .8], ['raw_tuna', [2, 5], .6], ['seed_strawberry', [1, 3], .3]], 'Shallow water where amber washes up on every tide.'],
  ['coral_reach', 'Coral Reach', 40, 3, 50, 165, [120, 300], [['raw_swordfish', [2, 4], .7], ['raw_lobster', [2, 5], .6], ['gem_emerald', [1, 1], .2]], 'You can walk along the reef at low tide. Keep an eye on the time.'],
  ['spice_atoll', 'Spice Atoll', 52, 3, 58, 225, [160, 380], [['seed_goldleaf', [3, 6], .7], ['seed_pumpkin', [4, 8], .7], ['cloth', [4, 7], .6]], 'Traders who’ll swap rare seeds for good cloth.'],
  ['storm_spire', 'Storm Spire', 64, 4, 66, 310, [240, 520], [['raw_stormray', [1, 3], .6], ['ore_skyglass', [1, 3], .4], ['gem_ruby', [1, 1], .25]], 'A thin needle of rock that gets struck by lightning every evening, at about seven.'],
  ['sunken_crown', 'Sunken Crown', 78, 4, 74, 440, [600, 1300], [['raw_monkfish', [8, 14], .9], ['gem_diamond', [1, 2], .3], ['treasure_chest', [1, 1], .08]], 'A palace under the water, older than anything on the coast. The stairs go down.'],
  ['worlds_edge', 'World’s Edge', 90, 5, 84, 620, [900, 1800], [['raw_voideel', [5, 9], .9], ['ore_astralite', [2, 3], .5], ['seed_starfruit', [1, 2], .3]], 'The map stops here.']
].map(([id, name, lvl, boat, secs, xp, coins, loot, blurb]) => ({ id, name, lvl, boat, t: secs * 1000, xp: Math.round(secs * (6 + lvl * .42)), coins, loot: loot.filter(([k]) => D.ITEMS[k]), blurb }));
/* a voyage's haul and coins are worth about half of what Fishing earns at the same level; Spice Atoll, Sunken Crown and
   World's Edge had slipped under a third (24 Dec 2026) */
/* voyage XP is about 75–110% of Fishing's at the same level (scripts/sim-new-skills.cjs), since the haul is half the reward */
D.VOYAGE = Object.fromEntries(D.VOYAGES.map(v => [v.id, v]));

/* ---------- unlocks announced on level-up ---------- */
const unl = (sk, l, name) => { if (l <= 1) return; ((D.UNL[sk] = D.UNL[sk] || {})[l] = D.UNL[sk][l] || []).push(name); };
for (const v of D.VOYAGES) unl('sailing', v.lvl, `Voyage to ${v.name}`);
[[5, 'Sea legs: Fishing 0.3% faster per Sailing level']].forEach(([l, n]) => unl('sailing', l, n));
[[10, 'Lay traps in Mossbarrow'], [20, 'Lay traps in Saltmere'], [30, 'Lay traps in Cold Edge'], [40, 'Lay traps in Mucklefen'], [50, 'Lay traps in Smeltham'], [60, 'Lay traps in Highstairs'], [70, 'Lay traps in the Hollow'], [17, 'Build the crag for winged beasts'], [24, 'Build the warm pools for spirits'], [25, 'Farm animals produce faster'], [27, 'Build the meadow for hoofed beasts'], [40, 'Send two beasts out from each home'], [57, 'Build the den for fierce beasts'], [70, 'Send three beasts out from each home'], [75, 'Take a second companion along']].forEach(([l, n]) => unl('beastmastery', l, n));
})();
