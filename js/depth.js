/* Idlewick: skill depth (owner, 29 Nov 2026; cut back 25 Dec 2026, docs/layer-audit-2026-12-24.md, docs/skill-depth.md).
   D.DEPTH_REWARDS[skill] lists what a skill opens as it grows (internal data; the player sees each thing once it opens,
   announced like any unlock through D.UNL), each backed by one of the shared layers here, by a system of the skill's own,
   or by something already in the game ('have', checked against D.UNL).
     method     two ways of working a skill beside Standard (D.DEPTH_METHODS): one brings home more, the other finds more
                rare things; both earn a tenth less XP, so Standard is always the quickest to level. Chosen in S.depth.method
     prize      the one lucky extra (D.DEPTH_PRIZE, D.DEPTH_MASTER): about one go in twenty when you gather, one in sixty
                at a bench, gives three more of the same. It took the place of the flourish, fine and prize grades, the
                spot events and the graded stock
     legend     one legendary find per skill: the way that finds things, at the spot's own weather or hour (all that the
                weather and the hour decide), 1 in 2,000 and certain by 2,500 tries
     commission bounties for the fighting styles, counted from your kills and paid atomically; for the rest, big orders on
                the Notice board (js/orders.js)
     byproduct  spots from about level 50 sometimes give resin, sap, fish oil, ore dust or sinew, each with a recipe
     finds99    at 99 rare things and the legend turn up twice as often, wherever you work
   Every gathering spot, hunting animal, crop, voyage and survey also hides its own rare thing (about 1 in 2,000), a
   curio with its own art that the museum's Lucky finds wing takes (D.DEPTH_RARE; the every-item-has-a-use rule).
   Rules: nothing here runs in a forecast (DQ.forecasting); time away (DQ.sim) rolls like live play; game rolls use
   DQ.chance and DQ.pick, never Math.random in presentation; locked spots and creatures are never named. */
(() => {
const DQ = window.DQ, D = DQ.data, S = () => DQ.S;
const UI = DQ.ui || (DQ.ui = {});
const esc = DQ.esc || (s => String(s)), fmt = DQ.fmt || (n => String(n)), ico = DQ.ico || (() => '');
const chance = p => DQ.chance ? DQ.chance(p) : false;
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const lvl = sk => (DQ.lvl ? DQ.lvl(sk) : 1);
const GT = () => (S() && S().gameTime) || 0;
const MIN = 60000;

/* ---------- the saved state: S.depth ---------- */
const blank = () => ({ v: 1, method: {}, best: {}, comm: {}, found: {}, donated: {}, orders: {}, soil: {} });
const Z = () => { const st = S(); if (!st) return blank(); if (!st.depth || typeof st.depth !== 'object') st.depth = blank();
  const z = st.depth; for (const [k, v] of Object.entries(blank())) if (!z[k] || typeof z[k] !== 'object') z[k] = v; return z; };
DQ.depthState = Z;
/* a way of working that has gone gives way to the one that does its job now (25 Dec 2026: two a skill) */
const METHOD_NOW = { blasting: 'shoring', gloves: 'distraction', old: 'blind', quench: 'batch', sets: 'quick', decoct: 'distil', trawl: 'cargo' };
(DQ.saveChecks = DQ.saveChecks || []).push(result => {
  delete result.flourish;
  const z = result.depth; if (z === undefined) return; if (!z || typeof z !== 'object') { delete result.depth; return; }
  for (const k of ['method', 'best', 'comm', 'found', 'donated', 'orders', 'soil']) if (!z[k] || typeof z[k] !== 'object' || Array.isArray(z[k])) z[k] = {};
  if (z.season !== undefined && typeof z.season !== 'string') delete z.season;
  for (const [sk, id] of Object.entries(z.method)) { const now = METHOD_NOW[id] || id; if (now === 'standard' || (D.DEPTH_METHODS[sk] || []).some(m => m.id === now)) z.method[sk] = now; else delete z.method[sk]; }
  /* the counts of fine and prize pieces, spot events, own spots and rubble are gone (25 Dec 2026): what was made of them is
     still in the pack; the heaviest catch and the studies finished are kept */
  for (const k of ['event', 'evCount', 'rubble', 'grade']) delete z[k];
  if (!(z.own && typeof z.own === 'object' && result.chart === undefined && typeof z.own.exploration === 'string')) delete z.own; /* a save from before the map: js/charts.js reads its own region, then drops it */
  for (const [k, b] of Object.entries(z.best)) { const kg = b && +b.kg > 0 ? +b.kg : 0, done = b && +b.done > 0 ? Math.floor(+b.done) : 0; if (!kg && !done) delete z.best[k]; else { z.best[k] = {}; if (kg) z.best[k].kg = kg; if (done) z.best[k].done = done; } }
  for (const [sk, c] of Object.entries(z.comm)) if (!c || typeof c !== 'object' || !Number.isFinite(c.n) || c.n < 1 || !(CFG[sk] && CFG[sk].comm)) delete z.comm[sk];
  /* Defence and Health lost their depth (13 Dec 2026): their old bounties and counts are dropped quietly */
  for (const sk of Object.keys(z.orders)) if (!(CFG[sk] && CFG[sk].comm)) delete z.orders[sk];
});

/* ---------- spots: every place a skill works ---------- */
/* key: "<kind>:<id>". Rare things live at fish, wood, mine, thieve, hunt, crop, sail and survey spots. */
const SPOT = {};
const addSpot = o => { SPOT[o.key] = o; return o; };
for (const kind of ['fish', 'wood', 'mine', 'thieve']) for (const n of (D.NODES && D.NODES[kind]) || []) addSpot({ key: kind + ':' + n.id, kind, id: n.id, skill: n.skill, name: n.name, lvl: n.lvl, item: n.item || null, town: n.town, rare: true });
for (const id of D.HUNT_GROUND || []) { const m = D.MON && D.MON[id]; if (m) addSpot({ key: 'hunt:' + id, kind: 'hunt', id, skill: 'hunting', name: m.name, lvl: m.hl || m.cl || 1, rare: true }); }
for (const c of D.CROPS || []) addSpot({ key: 'crop:' + c.id, kind: 'crop', id: c.id, skill: 'farming', name: c.name, lvl: c.lvl, item: 'crop_' + c.id, rare: true });
for (const v of D.VOYAGES || []) addSpot({ key: 'sail:' + v.id, kind: 'sail', id: v.id, skill: 'sailing', name: v.name, lvl: v.lvl, rare: true });
for (const s of D.SURVEYS || []) addSpot({ key: 'survey:' + s.town, kind: 'survey', id: s.town, skill: 'exploration', name: (D.TOWN[s.town] || {}).name || s.town, lvl: s.lvl, item: s.material, recipe: 'observe_' + s.town, rare: true });
DQ.depthSpot = key => SPOT[key] || null;

/* the spot an activity works at, and its skill */
DQ.depthKey = a => { if (!a) return null; const k = a.kind, id = a.id;
  if (['fish', 'wood', 'mine', 'thieve', 'hunt', 'sail'].includes(k)) return k + ':' + id;
  if (k === 'recipe') { const r = D.RECIPES[id]; if (!r) return null; if (r.walk) return 'survey:' + r.walk; if (r.long && DQ.longTown) return 'survey:' + DQ.longTown(r.long, a.count); return 'recipe:' + id; }
  if (k === 'capture') return 'capture:' + id;
  if (k === 'train') return String(id).startsWith('lure:') ? 'field:' + String(id).slice(5) : 'train:' + id;
  if (k === 'drill') return 'drill:' + id;
  if (k === 'alch') return 'alch:' + id;
  return null; };
const skillOfKey = key => { if (!key) return null; const s = SPOT[key]; if (s) return s.skill; const [k, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
  if (k === 'recipe') return (D.RECIPES[id] || {}).skill || null; if (k === 'capture' || k === 'train') return 'beastmastery'; if (k === 'field') return 'hunting'; if (k === 'study') return 'research'; if (k === 'alch') return 'magic';
  if (k === 'drill') return (DQ.act && DQ.act.kind === 'drill' && DQ.actSkill) ? DQ.actSkill(DQ.act) : null; return null; };
DQ.depthSkillOfKey = skillOfKey;
const keyName = key => { const s = SPOT[key]; if (s) return s.name; const id = key.slice(key.indexOf(':') + 1), k = key.slice(0, key.indexOf(':'));
  if (k === 'recipe') return (D.RECIPES[id] || {}).name || id; if (k === 'capture') return ((D.MYTH || {})[id] || {}).name || id; if (k === 'study') return ((D.TECH || {})[id] || {}).name || id; return id; };

/* ---------- by-products: new materials with real recipes in other skills ---------- */
const BY = [
  { id: 'fish_oil', name: 'Fish oil', col: '#d8b04a', val: 6, skill: 'fishing', desc: 'Pressed out of big fish. Keep the lid on.' },
  { id: 'resin', name: 'Resin', col: '#d88a2a', val: 7, skill: 'woodcutting', desc: 'Amber resin from a cut trunk. It doesn’t wash off.' },
  { id: 'sap', name: 'Tree sap', col: '#a8c86a', val: 6, skill: 'woodcutting', desc: 'Thin and sweet, straight from the trunk. It goes into draughts.' },
  { id: 'ore_dust', name: 'Ore dust', col: '#8e8a94', val: 5, skill: 'mining', desc: 'Fine grit from deep rock. There’s enough iron in it to smelt.' },
  { id: 'sinew', name: 'Sinew', col: '#e6d2b0', val: 6, skill: 'hunting', desc: 'Dried tendon from big game. It twists into more string than flax does.' },
];
for (const b of BY) if (!D.ITEMS[b.id]) D.ITEMS[b.id] = { id: b.id, name: b.name, type: 'resource', ic: 'bit', col: b.col, val: b.val, buy: 0, desc: b.desc, depthBy: b.skill };
/* each by-product feeds another skill; levels are free ones in their category (unique-levels rule) */
const freeLvl = recipe => {
  const recipes = D.RLIST[recipe.skill] || [];
  const groupOf = DQ.recipeGroup || (r => ({ g: r.tab }));
  for (let level = recipe.lvl; level <= 99; level++) {
    const group = groupOf({ ...recipe, lvl: level });
    if (!recipes.some(r => {
      if (r.lvl !== level) return false;
      const other = groupOf(r);
      return group.g === other.g && group.s === other.s;
    })) return level;
  }
  return recipe.lvl;
};
const addRecipe = r => { if (D.RECIPES[r.id]) return; r.lvl = freeLvl(r); D.RECIPES[r.id] = r; (D.RLIST[r.skill] = D.RLIST[r.skill] || []).push(r);
  const u = D.UNL[r.skill] = D.UNL[r.skill] || {}; (u[r.lvl] = u[r.lvl] || []).includes(r.name) || u[r.lvl].push(r.name); };
DQ.depthAddRecipe = addRecipe;
addRecipe({ id: 'cook_pressed_bait', skill: 'cooking', tab: 'Lures', name: 'Pressed fish-oil bait', lvl: 52, xp: 70, t: 2000, in: { fish_oil: 2, tallow: 1 }, out: { fishoil_bait: 10 }, ev: 'cook', depthBy: true });
addRecipe({ id: 'enchant_resin_wash', skill: 'enchanting', tab: 'Gems', name: 'Resin-warmed ruby', lvl: 52, xp: 80, t: 4000, in: { gem_emerald: 2, resin: 3, rune: 20 }, out: { gem_ruby: 1 }, ev: 'craft', depthBy: true, note: 'Warm resin turns the green to red.' });
addRecipe({ id: 'brew_sap_draught', skill: 'herbalism', tab: 'Field supplies', name: 'Sap-sweetened draught', lvl: 52, xp: 75, t: 4000, in: { sap: 3 }, out: { calming_draught: 2 }, ev: 'brew', depthBy: true });
addRecipe({ id: 'smelt_dust_iron', skill: 'smithing', tab: 'Bars', name: 'Sintered iron bar', lvl: 52, xp: 14, t: 2600, in: { ore_dust: 5 }, out: { bar_iron: 1 }, ev: 'smelt', depthBy: true });
addRecipe({ id: 'craft_sinew_string', skill: 'crafting', tab: 'Leather', name: 'Sinew string', lvl: 57, xp: 10, t: 1800, in: { sinew: 1 }, out: { string: 4 }, ev: 'craft', depthBy: true });

/* ---------- the ways of working (owner, 25 Dec 2026: two a skill beside Standard) ----------
   `goods`: exactly that share more of whatever the work gives, after every other extra (20% gathering, 10% at a bench);
   `finds`: rare things twice as often (at a bench, the perfect piece), and the skill's legend only turns up this way.
   Both earn a tenth less XP. [id, name, level, kind, note] */
const BENCH = new Set(['cooking', 'smithing', 'crafting', 'carpentry', 'herbalism', 'enchanting']);
D.DEPTH_WAY = { goods: .20, bench: .10, finds: 2, xp: .9 };
const M = (id, name, l, kind, note) => ({ id, name, lvl: l, kind, goods: 0, xp: D.DEPTH_WAY.xp, rare: kind === 'finds' ? D.DEPTH_WAY.finds : 1, note });
const STD = { id: 'standard', name: 'Standard', lvl: 1, kind: null, goods: 0, xp: 1, rare: 1, note: 'The usual way.' };
D.DEPTH_METHODS = {
  fishing: [M('nets', 'Nets', 30, 'goods', 'Lots of small fish at once.'), M('harpoon', 'Harpoon', 80, 'finds', 'One big throw at a time.')],
  woodcutting: [Object.assign(M('coppice', 'Coppicing', 30, 'goods', 'Straight young poles, cut from the same stump every time.'), { also: 'Coppice pole every other swing' }), M('oldgrowth', 'Old-growth felling', 80, 'finds', 'The big old ones. You find more in them.')],
  mining: [M('prospect', 'Prospecting', 30, 'finds', 'Tap the rock and listen before you swing.'), M('shoring', 'Shoring', 50, 'goods', 'Props up first, then you can take the whole seam.')],
  thieving: [M('distraction', 'Distraction', 60, 'goods', 'Drop an apple and lift while they bend down.'), M('disguise', 'Disguises', 80, 'finds', 'Nobody minds a baker leaning over them.')],
  farming: [M('rotation', 'Crop rotation', 30, 'finds', 'Something different in every bed, every time. You dig up more that way.'), M('cloches', 'Glass cloches', 80, 'goods', 'Warmer and tidier under glass.')],
  hunting: [M('fresh', 'Fresh trail', 10, 'goods', 'Follow the tracks while they’re fresh.'), M('blind', 'From a blind', 30, 'finds', 'Sit still until something walks past.')],
  cooking: [M('simmer', 'Slow simmer', 30, 'finds', 'A low heat, and the lid on.'), M('preserve', 'Preserving batch', 40, 'goods', 'Salt and smoke a bigger batch.')],
  smithing: [M('temper', 'Careful temper', 20, 'finds', 'Heat it, quench it and heat it again.'), M('batch', 'Batch work', 40, 'goods', 'Several pieces in the fire at once.')],
  crafting: [M('careful', 'Careful stitching', 10, 'finds', 'Small stitches and straight seams.'), M('quick', 'Quick work', 30, 'goods', 'Big stitches. It’ll hold.')],
  carpentry: [M('seasoned', 'Seasoned wood', 10, 'finds', 'Only wood that’s stopped moving.'), M('rough', 'Rough sawing', 40, 'goods', 'Straight off the saw.')],
  herbalism: [M('cold', 'Cold steep', 10, 'finds', 'Overnight in cold water.'), M('distil', 'Distilling', 50, 'goods', 'Through the still, and catch every drop.')],
  enchanting: [M('slow_ink', 'Slow inking', 20, 'finds', 'One line at a time, left to dry.'), M('runeburn', 'Rune burning', 50, 'goods', 'Burn the marks in, a few at a time.')],
  sailing: [M('cargo', 'Cargo runs', 20, 'goods', 'Fill the hold and sit on the lid.'), M('stars', 'Sail by the stars', 80, 'finds', 'Sail at night and stop at anything odd.')],
  exploration: [M('digs', 'Digs', 30, 'finds', 'Bring a spade and dig where it looks odd.'), M('paths', 'Hidden paths', 50, 'goods', 'Take the short cuts, and carry more back.')],
};
for (const [sk, list] of Object.entries(D.DEPTH_METHODS)) for (const m of list) if (m.kind === 'goods') m.goods = BENCH.has(sk) ? D.DEPTH_WAY.bench : D.DEPTH_WAY.goods;
D.DEPTH_STANDARD = STD;
/* native: the engine already rolls DQ.dblChance for these activity kinds */
const NATIVE = new Set(['fish', 'wood', 'mine', 'recipe']);

/* ---------- the town's weather and the hour ---------- */
const WEATHER = ['rain', 'mist', 'snow', 'cloud', 'clear'], PHASES = ['dawn', 'day', 'dusk', 'night'];
D.DEPTH_COND_WORD = { rain: 'in rain', mist: 'in mist', snow: 'in snow', cloud: 'under cloud', clear: 'in clear weather', dawn: 'at dawn', day: 'by day', dusk: 'at dusk', night: 'at night' };
/* the weather or the hour a spot's legend waits for; it decides nothing else (docs/layer-audit-2026-12-24.md) */
const NOW_WORD = { rain: 'raining', mist: 'misty', snow: 'snowing', cloud: 'cloudy', clear: 'clear', dawn: 'dawn', day: 'day', dusk: 'dusk', night: 'night' };

/* ---------- the per-skill layer settings ---------- */
const CFG = {
  fishing: { conds: ['rain', 'mist', 'dawn', 'dusk', 'night', 'cloud'], by: ['fish_oil'], legend: { id: 'legend_fishing', name: 'Scale of Old Whiskers', method: 'harpoon', text: 'A gold scale as big as your palm, from a carp three generations of one family have tried to catch.' }, comm: 'deliver', givers: ['ilsa', 'mabel', 'piers'] },
  woodcutting: { conds: ['clear', 'day', 'dawn', 'rain', 'cloud'], by: ['resin', 'sap'], legend: { id: 'legend_woodcutting', name: 'Living heartwood', method: 'oldgrowth', text: 'The middle of a very old tree. It’s warm and smells of cut grass.' }, comm: 'deliver', givers: ['sorrel', 'wren', 'bramble'] },
  mining: { conds: ['dawn', 'day', 'dusk', 'night'], by: ['ore_dust'], legend: { id: 'legend_mining', name: 'Fallen-star iron', method: 'prospect', text: 'Heavier than it looks, and still warm from the fall.' }, comm: 'deliver', givers: ['brannoc', 'dagna', 'dunmore'] },
  thieving: { conds: ['night', 'dusk', 'rain', 'mist', 'day'], legend: { id: 'legend_thieving', name: 'The guildmaster’s signet', method: 'disguise', text: 'The guildmaster’s signet ring. They still think it’s down the back of the dresser.' }, comm: 'count', givers: ['whisper', 'silt'] },
  farming: { conds: ['rain', 'clear', 'dawn', 'day', 'cloud'], legend: { id: 'legend_farming', name: 'Tin of heirloom seeds', method: 'rotation', text: 'Thirty kinds of seed in a tobacco tin. The labels are in somebody’s grandmother’s handwriting.' }, comm: 'deliver', givers: ['bramble', 'wren', 'mabel'] },
  hunting: { conds: ['dawn', 'dusk', 'night', 'mist', 'snow'], by: ['sinew'], legend: { id: 'legend_hunting', name: 'Antler of the white stag', method: 'blind', text: 'A shed antler, white all the way through. There’s moss on one side of it.' }, comm: 'deliver', givers: ['wynn'] },
  cooking: { conds: ['dawn', 'day', 'dusk', 'rain'], legend: { id: 'legend_cooking', name: 'A letter with the perfect recipe', method: 'simmer', text: 'A letter with gravy on it. “More butter” is underlined three times.' }, comm: 'deliver', givers: ['mabel', 'piers', 'brunn'] },
  smithing: { conds: ['night', 'dusk', 'dawn'], legend: { id: 'legend_smithing', name: 'Edda’s maker’s mark', method: 'temper', text: 'The punch Smith Edda used to sign her best work. It says E.D.' }, comm: 'deliver', givers: ['tolla', 'grotta', 'kael', 'brannoc'] },
  crafting: { conds: ['day', 'clear', 'cloud', 'dawn'], legend: { id: 'legend_crafting', name: 'Mended relic brooch', method: 'careful', text: 'It was in three pieces. You can feel the joins with a fingernail but you can’t see them.' }, comm: 'deliver', givers: ['hettie', 'sorrel'] },
  carpentry: { conds: ['clear', 'day', 'cloud', 'dusk'], legend: { id: 'legend_carpentry', name: 'Little figurehead', method: 'seasoned', text: 'Carved from an offcut. It looks like Harbourmaster Ilsa, hat and all.' }, comm: 'deliver', givers: ['sorrel', 'ilsa'] },
  herbalism: { conds: ['dawn', 'mist', 'rain', 'night'], legend: { id: 'legend_herbalism', name: 'Phial of panacea', method: 'cold', text: 'One drop cures nearly everything. There are about nine drops.' }, comm: 'deliver', givers: ['alder', 'bramble'] },
  enchanting: { conds: ['night', 'mist', 'dusk', 'snow'], legend: { id: 'legend_enchanting', name: 'First enchanter’s sigil', method: 'slow_ink', text: 'A brass seal from before there was a guild, with half a shopping list scratched on the back.' }, comm: 'deliver', givers: ['merrow', 'aldous', 'seren'] },
  research: { comm: 'count', givers: ['merrow', 'seren', 'aldous'] },
  sailing: { conds: ['clear', 'cloud', 'mist', 'dawn', 'day'], legend: { id: 'legend_sailing', name: 'Ghost ship’s bell', method: 'stars', text: 'It rings by itself at midnight. Ilsa won’t have it in the harbour.' }, comm: 'deliver', givers: ['ilsa', 'silt'] },
  exploration: { conds: ['clear', 'mist', 'dawn', 'dusk', 'cloud', 'snow'], legend: { id: 'legend_exploration', name: 'Map of the first road', method: 'digs', text: 'The first map of the road, with all the towns on it. Every one is spelled wrong.' }, comm: 'deliver', givers: ['merrow', 'herald', 'wren'] },
  beastmastery: { comm: 'count', givers: ['bramble', 'wynn'] },
  melee: { comm: 'kill', givers: ['orrin', 'hrod', 'ignis'] },
  ranged: { comm: 'kill', givers: ['wynn', 'hrod', 'vess'] },
  magic: { comm: 'kill', givers: ['merrow', 'aldous', 'seren'] },
};
D.DEPTH_CFG = CFG;

/* ---------- what each skill opens as it grows ----------
   Only real things to do, make, catch or choose (docs/layer-audit-2026-12-24.md): no step stands in for a gap.
   Defence and Health are attributes (AGENTS.md, 4 Dec 2026): no page, no rail row and no depth of their own. Second
   wind is automatic from Health 20 (D.SECOND_WIND); kill jobs for any weapon are the Wanted board's (js/wanted.js).
   kind 'have' names something the game already has at that level (arg.unl is checked against D.UNL[skill][lvl]). */
const st = (l, name, kind, text, arg, sys) => ({ lvl: l, name, kind, text, arg: arg === undefined ? null : arg, sys: sys || null });
/* a step may also open a skill's own system (sys: { id, line, card }) beside its layer (js/depth_gather.js) */
const SYS = (id, line, card) => ({ id, line, card: !!card });
const LEGEND_SURE = 'can turn up a legendary find, certain within 2,500 tries.';
D.DEPTH = {
  fishing: [
    st(10, 'More bait choices', 'signature', 'Each fish likes one bait best. Use it and you’ll catch two at once more often, and find rare things half as often again.', { id: 'bait', line: 'each fish prefers one bait' }),
    st(30, 'Nets', 'method', 'Nets: 20% more fish, but 10% less XP. And three fish pots that fill while you’re away.', 'nets', SYS('pots', 'set fish pots that fill while you are away')),
    st(60, 'Pots in the weed beds', 'more', 'Shellfish live in the weed. A pot there takes longer to fill than one in the shallows, and it’s worth more.', { line: 'you can put a pot where the shellfish live' }),
    st(60, 'Fish oil', 'byproduct', 'Spots from level 50: 5% a catch for fish oil, which Cooking presses into bait.'),
    st(70, 'Big orders', 'commission', 'Some of the notes that ask for fish now ask for three times as many, and pay for it.'),
    st(80, 'Harpoon', 'method', 'Harpoon: rare finds twice as often, but 10% less XP.', 'harpoon'),
    st(85, 'Pots in deep water', 'more', 'The big fish are down there. A pot takes eight hours to fill, so set it before bed.', { line: 'you can put a pot down where the big fish are' }),
    st(90, 'Legendary fish', 'legend', `Throwing the harpoon in a fish’s own weather or hour ${LEGEND_SURE}`),
    st(99, 'You know the water', 'finds99', 'Rare finds and the legend turn up twice as often, wherever you fish.')],
  woodcutting: [
    st(30, 'Coppicing', 'method', 'Coppicing: 20% more logs and a pole with every other swing, but 10% less XP.', 'coppice'),
    st(50, 'Your grove', 'signature', 'Three places to plant beside a very old oak. Fell each tree, coppice it or leave it standing.', { id: 'grove', line: 'you have trees of your own to look after' }),
    st(50, 'Tapping: resin and sap', 'byproduct', 'Trees from level 50: 5% a log for resin (Enchanting) or sap (Herbalism).'),
    st(65, 'Two more places in the grove', 'more', 'Your grove has room for five trees.', { line: 'your grove has room for five trees' }),
    st(70, 'Big orders', 'commission', 'Some of the notes that ask for logs now ask for three times as many, and pay for it.'),
    st(80, 'Old-growth felling', 'method', 'Old-growth felling: rare finds twice as often, but 10% less XP.', 'oldgrowth'),
    st(80, 'The old oak', 'more', 'You can start on the old oak in your grove, and there’s room for a sixth tree beside it.', { line: 'you can start on it and there’s room for a sixth tree' }),
    st(90, 'Heartwood', 'legend', `Felling old growth in a tree’s own weather or hour ${LEGEND_SURE}`),
    st(99, 'You know the woods', 'finds99', 'Rare finds and the legend turn up twice as often, whatever you cut.')],
  mining: [
    st(30, 'Prospecting', 'method', 'Prospecting: rare finds twice as often, but 10% less XP.', 'prospect'),
    st(50, 'Your mine', 'signature', 'A shaft of your own. Every rock you mine digs it deeper, and you say what each floor is for.', { id: 'mine', line: 'you have a shaft that gets deeper with every rock you mine' }),
    st(50, 'Shoring', 'method', 'Shoring: 20% more ore, but 10% less XP.', 'shoring'),
    st(65, 'Deeper', 'more', 'Your shaft can go down to six floors.', { line: 'your shaft can go down to six floors' }),
    st(70, 'Big orders', 'commission', 'Some of the notes that ask for ore now ask for three times as much, and pay for it.'),
    st(80, 'Ore dust', 'byproduct', 'Rocks from level 50 sometimes give ore dust, which smelts into iron.'),
    st(80, 'The bottom of the mine', 'more', 'Your shaft can go all the way down, eight floors. Somebody’s left a lamp burning at the bottom.', { line: 'your shaft can go all the way down' }),
    st(90, 'Meteorites', 'legend', `Prospecting at a rock’s own hour ${LEGEND_SURE}`),
    st(99, 'You know the rock', 'finds99', 'Rare finds and the legend turn up twice as often, wherever you dig.')],
  thieving: [
    st(10, 'Read the mark', 'signature', 'Marks get wary as you lift, and warier if they catch you. Now you can see exactly how wary.', { id: 'alertness', line: 'see how wary each mark is' }),
    st(40, 'Your round', 'signature', 'Pick three marks and go round them. You move on when one gets wary, and by the time you’re back their purses have filled up again.', { id: 'round', line: 'you can go round three marks and move on when one gets wary' }),
    st(60, 'Distractions', 'method', 'Distraction: 20% more coins, but 10% less XP.', 'distraction'),
    st(60, 'A fourth mark', 'more', 'Your round has room for four marks, so each has longer to forget you.', { line: 'your round has room for four marks' }),
    st(70, 'Big orders', 'commission', 'Some of the notes that ask for picked pockets now ask for three times as many, and pay for it.'),
    st(80, 'Disguises', 'method', 'Disguises: rare finds twice as often, but 10% less XP.', 'disguise'),
    st(80, 'A fifth mark', 'more', 'Your round has room for five marks, so each has longer to forget you.', { line: 'your round has room for five marks' }),
    st(90, 'Grand heist', 'legend', `Stealing in disguise, at a mark’s own weather or hour, ${LEGEND_SURE}`),
    st(99, 'You know every pocket', 'finds99', 'Rare finds and the legend turn up twice as often, whoever you steal from.')],
  farming: [
    st(10, 'Richer soil', 'signature', 'Compost a plot up to three times, not once. Richer soil, more crops at harvest.', { id: 'soil', line: 'compost a plot up to three times' }),
    st(30, 'Crop rotation', 'method', 'Crop rotation: rare finds twice as often, but 10% less XP.', 'rotation'),
    st(50, 'Cross-breeding', 'signature', 'Two different crops side by side can cross into a new seed.', { id: 'cross', line: 'neighbouring crops can cross' }),
    st(60, 'Livestock lines', 'signature', 'Your animals raise young, two at a time. You keep one.', { id: 'lines', line: 'your animals raise young and you choose which to keep' }),
    st(70, 'Big orders', 'commission', 'Some of the notes that ask for crops now ask for three times as many, and pay for it.'),
    st(80, 'Glass cloches', 'method', 'Glass cloches: 20% more crops, but 10% less XP.', 'cloches'),
    st(90, 'Heirloom seeds', 'legend', `With crop rotation, harvesting a crop in its own weather or hour ${LEGEND_SURE}`),
    st(99, 'You know your soil', 'finds99', 'Rare finds and the legend turn up twice as often, whatever you harvest.')],
  hunting: [
    st(10, 'Fresh trail', 'method', 'Fresh trail: 20% more drops, but 10% less XP.', 'fresh'),
    st(30, 'Blinds', 'method', 'From a blind: rare finds twice as often, but 10% less XP.', 'blind'),
    st(50, 'The herd', 'signature', 'A big herd on the move. Field traps bring back twice as much wherever it is, and your lures choose where it goes next.', { id: 'herd', line: 'field traps bring back twice as much wherever it is' }),
    st(60, 'Sinew', 'byproduct', 'Animals from level 50 sometimes give sinew, which Crafting twists into string.'),
    st(70, 'Big orders', 'commission', 'Some of the notes that ask for game now ask for three times as much, and pay for it.'),
    st(80, 'Legendary animals', 'legend', `Hunting from a blind, in an animal’s own weather or hour, ${LEGEND_SURE}`),
    st(99, 'You know the ground', 'finds99', 'Rare finds and the legend turn up twice as often, whatever you hunt.')],
  cooking: [
    st(10, 'Herb seasoning', 'signature', 'Herbs: the food heals a little more, but takes longer to cook.', { id: 'seasoning', line: 'herbs for more healing with slower cooking' }),
    st(30, 'Slow simmer', 'method', 'Slow simmer: perfect plates twice as often, but 10% less XP. And travel meals for a fight or the road.', 'simmer', SYS('travel_meals', 'meals for fighting or the trail')),
    st(40, 'Preserves', 'method', 'Preserving batch: 10% more food, but 10% less XP.', 'preserve'),
    st(60, 'A pie for the window', 'more', 'Chef Piers wants a pie for his window in Saltmere, in the shape of something. You pick the shape and keep the recipe.', { line: 'you can bake a pie for a window in Saltmere' }),
    st(70, 'Big orders', 'commission', 'Some of the notes that ask for dishes now ask for three times as many, and pay for it.'),
    st(75, 'A midwinter cake', 'more', 'Dagna wants a cake for midwinter in Cold Edge. You pick the shape and keep the recipe.', { line: 'you can bake a midwinter cake for Cold Edge' }),
    st(90, 'The long table', 'more', 'Hester wants something for the long table at the Hollow Crown. You pick what it is and keep the recipe.', { line: 'you can cook for the long table at the Hollow Crown' }),
    st(90, 'Letter recipes', 'legend', `Slow simmering a dish in its own weather or hour ${LEGEND_SURE}`)],
  smithing: [
    st(20, 'Tempering', 'method', 'Careful temper: flawless pieces twice as often, but 10% less XP.', 'temper'),
    st(40, 'Batch work', 'method', 'Batch work: 10% more pieces, but 10% less XP. From level 41, three steel bars in one heat.', 'batch', SYS('shared_heat', 'shared-heat steel opens at 41')),
    st(60, 'Two empty hooks', 'more', 'Quartermaster Bax has two hooks on Smeltham’s wall and nothing to hang on them. You pick what goes up, and keep one.', { line: 'you can make something to hang on Smeltham’s wall' }),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for metalwork now ask for three times as much, and pay for it.'),
    st(75, 'A weathervane', 'more', 'Elder Peg wants a weathervane for the church in Withy Green. You pick what’s on it, and keep one.', { line: 'you can make a weathervane for the church in Withy Green' }),
    st(90, 'A crown', 'more', 'The Last Herald wants a crown to stand in front of the castle. You pick the sort, and keep one.', { line: 'you can make a crown for the Hollow Crown' }),
    st(90, 'A legendary piece', 'legend', `Careful tempering at a piece’s own hour ${LEGEND_SURE}`)],
  crafting: [
    st(10, 'Careful stitching', 'method', 'Careful stitching: flawless pieces twice as often, but 10% less XP.', 'careful'),
    st(30, 'Quick work', 'method', 'Quick work: 10% more pieces, but 10% less XP. And jewellery sets: a ring and amulet of one gem give a bonus.', 'quick', SYS('jewellery_sets', 'match a ring and amulet')),
    st(60, 'A hat for the scarecrow', 'more', 'Mossbarrow’s scarecrow has nothing on his head. You pick the hat, and make one for yourself.', { line: 'you can make a hat for the scarecrow in Mossbarrow' }),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for things you craft now ask for three times as many, and pay for it.'),
    st(75, 'A coat for the figurehead', 'more', 'The carved lady by Mucklefen’s ferry has no coat. You pick one, and make a second for yourself.', { line: 'you can make a coat for the figurehead in Mucklefen' }),
    st(90, 'A cloak for the stone monk', 'more', 'He has stood at the top of the steps in Highstairs since he was carved. You pick the cloak, and make a second for yourself.', { line: 'you can make a cloak for the stone monk in Highstairs' }),
    st(90, 'Relic restoring', 'legend', `Careful stitching in a piece’s own weather or hour ${LEGEND_SURE}`)],
  carpentry: [
    st(10, 'Seasoned wood', 'method', 'Seasoned wood: flawless jobs twice as often, but 10% less XP.', 'seasoned'),
    st(20, 'Shallow-water refit', 'signature', 'Refit the skiff once and its voyages are 15% shorter.', { id: 'shallow_refit', line: 'shorten sheltered voyages' }),
    st(40, 'Rough sawing', 'method', 'Rough sawing: 10% more pieces, but 10% less XP.', 'rough'),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for planks now ask for three times as many, and pay for it.'),
    st(70, 'Joinery in Highstairs', 'have', 'Work for all six buildings in Highstairs, in magic planks.', { unl: 'Fit joinery in Highstairs' }),
    st(90, 'A figurehead', 'legend', `Working seasoned wood in a job’s own weather or hour ${LEGEND_SURE}`)],
  herbalism: [
    st(10, 'Cold steep', 'method', 'Cold steep: perfect brews twice as often, but 10% less XP.', 'cold'),
    st(30, 'Goodtrail', 'signature', 'One brew for safer traps and better training.', { id: 'dual_decoction', line: 'one brew for traps and training' }),
    st(45, 'Your flask', 'signature', 'A leather flask with two necks. Put a brew in each and you sip them while you work.', { id: 'flask', line: 'you have a flask to sip two brews from while you work' }),
    st(50, 'Distilling', 'method', 'Distilling: 10% more brews, but 10% less XP.', 'distil'),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for brews now ask for three times as many, and pay for it.'),
    st(75, 'A third neck', 'more', 'Your flask takes three brews at once.', { line: 'your flask takes three brews' }),
    st(90, 'Panacea', 'legend', `Cold steeping a blend in its own weather or hour ${LEGEND_SURE}`)],
  enchanting: [
    st(20, 'Slow inking', 'method', 'Slow inking: flawless workings twice as often, but 10% less XP.', 'slow_ink'),
    st(50, 'Rune burning', 'method', 'Rune burning: 10% more pieces, but 10% less XP.', 'runeburn'),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for shards or gems now ask for three times as many, and pay for it.'),
    st(80, 'First enchanter’s sigil', 'legend', `Slow inking in a working’s own weather or hour ${LEGEND_SURE}`),
    st(90, 'Starmetal infusions', 'have', 'Starmetal gear, one piece a level from 90.', { unl: 'Starmetal dagger' })],
  research: [
    st(10, 'Tier II studies', 'have', 'A second tier of studies opens.', { unl: 'Tier II studies' }),
    st(20, 'Second study slot', 'have', 'Two studies at once, and Tier III.', { unl: 'Second study slot' }),
    st(30, 'Tier IV studies', 'have', 'The last tier of studies opens.', { unl: 'Tier IV studies' }),
    st(40, 'Treatises on towns', 'have', 'Write a book about a town, and any shop will sell you its local supplies.', { unl: 'Write books on towns' }),
    st(50, 'Four more towns', 'have', 'Mucklefen, Smeltham, Highstairs and the Hollow Crown to write about.', { unl: 'Write four more books on towns' }),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for studies now ask for three times as many, and pay for it.'),
    st(80, 'Treatises on materials', 'have', 'Write a book about a material and you get a new way to work it: old armour back into bars, seeds out of your own crops.', { unl: 'Write books on materials' }),
    st(90, 'Treatises on gems and seeds', 'have', 'Two more books on materials: splitting gems, and saving seed.', { unl: 'Write books on gems and seeds' }),
    st(99, 'A book about yourself', 'have', 'One more book, and a title to go with it.', { unl: 'Write a book about yourself' })],
  sailing: [
    st(20, 'Cargo runs', 'method', 'Cargo runs: 20% more cargo, but 10% less XP.', 'cargo'),
    st(25, 'The fleet', 'signature', 'Every ship you’ve built and aren’t sailing yourself gets a route of her own, and brings home goods or coins.', { id: 'fleet', line: 'the ships you aren’t sailing go out by themselves' }),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for voyages now ask for three times as many, and pay for it.'),
    st(72, 'Masts in the water', 'signature', 'There’s a wreck past Coral Reach. Every trip you sail helps haul her up, and then she’s your sixth ship.', { id: 'wreck', line: 'you can raise the wreck past Coral Reach' }),
    st(80, 'Sail by the stars', 'method', 'Sail by the stars: rare finds twice as often, but 10% less XP.', 'stars'),
    st(90, 'Ghost ship', 'legend', `Sailing by the stars in an island’s own weather or hour ${LEGEND_SURE}`),
    st(99, 'You know the sea', 'finds99', 'Rare finds and the legend turn up twice as often, wherever you sail.')],
  exploration: [
    st(10, 'Rebuild a ruin', 'have', 'A ruin you’ve found can be a lookout, a garden or a market stall, and it helps the towns either side.', { unl: 'Rebuild ruins' }),
    st(30, 'Digs', 'method', 'Digs: rare finds twice as often, but 10% less XP.', 'digs'),
    st(45, 'Smeltham', 'have', 'Chart Smeltham and there are three more places to find, the scrap heap among them.', { unl: 'Smeltham field chart' }),
    st(50, 'Hidden paths', 'method', 'Hidden paths: 20% more to bring home, but 10% less XP.', 'paths'),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for walks now ask for three times as many, and pay for it.'),
    st(70, 'The coast path', 'have', 'A long walk through Withy Green, Mossbarrow and Saltmere, with something from each and one great landmark.', { unl: 'The coast path' }),
    st(80, 'The mountain pass', 'have', 'Cold Edge, Mucklefen and Smeltham in one walk, and a landmark a hundred feet long.', { unl: 'The mountain pass' }),
    st(90, 'Buried by the road', 'legend', `Digging in a town’s own weather or hour ${LEGEND_SURE}`),
    st(99, 'Your name on the map', 'have', 'Your ruins do more: lookouts double rare finds, gardens grow twice as much and a stall’s walks double up 10% more often.', { unl: 'Your name on the map' })],
  beastmastery: [
    st(17, 'The crag', 'have', 'A home for winged beasts, up in the snow above Cold Edge.', { unl: 'Build the crag for winged beasts' }),
    st(24, 'The warm pools', 'have', 'A home for spirits, who like their water hot.', { unl: 'Build the warm pools for spirits' }),
    st(27, 'The meadow', 'have', 'A home for hoofed beasts, with a stream through it.', { unl: 'Build the meadow for hoofed beasts' }),
    st(40, 'Two go out', 'have', 'Two beasts from every home go out and find things for you, and skilled beasts can be caught.', { unl: 'Send two beasts out from each home' }),
    st(57, 'The den', 'have', 'A home for fierce beasts, in the Hollow King’s old kennels.', { unl: 'Build the den for fierce beasts' }),
    st(60, 'Big orders', 'commission', 'Some of the notes that ask for goes at a wild beast now ask for three times as many, and pay for it.'),
    st(70, 'Three go out', 'have', 'Three beasts from every home go out for you.', { unl: 'Send three beasts out from each home' }),
    st(80, 'Master beasts', 'have', 'Master beasts can be caught.', { unl: 'Master beasts' })],
  /* Athleticism (js/athletics_data.js): every step is something the gauntlet already opens at that level */
  athletics: [
    st(15, 'Second stations', 'have', 'The sand bag, the pine log and the river stone.', { unl: 'Sand bag' }),
    st(22, 'Races', 'signature', 'People turn up to race you at a station of their own, and build you a piece of a gauntlet if you win. Fletcher Sibbie’s first.', { id: 'race', line: 'somebody wants to race you on the sand bag and will build you a climbing wall if you win' }),
    st(30, 'Third stations', 'have', 'The leather bag, the oak log and the millstone.', { unl: 'Leather bag' }),
    st(37, 'Dob’s race', 'have', 'A hundred hauls of the millstone against Dob, for some iron bars to swing on.', { unl: 'Race Dob on the millstone' }),
    st(45, 'Fourth stations', 'have', 'The twin bags, the twin logs and the old anvil.', { unl: 'Twin bags' }),
    st(52, 'Corwen’s race', 'have', 'A hundred laps under the twin logs against Corwen, for a balance beam.', { unl: 'Race Corwen under the twin logs' }),
    st(60, 'Fifth stations', 'have', 'The chain bag, the iron-shod ram and the cracked bell.', { unl: 'Chain bag' }),
    st(70, 'Aldous’s race', 'have', 'A hundred hauls of the cracked bell against Brother Aldous, for some of the monastery’s steps.', { unl: 'Race Aldous on the cracked bell' }),
    st(80, 'Runed stations', 'have', 'The runed bag, the runed ram and the runed block.', { unl: 'Runed bag' }),
    st(85, 'The full gauntlet', 'have', 'All four pieces in one go. Every lap trains Speed, Dodge and Recovery together.', { unl: 'Run the full gauntlet' }),
    st(92, 'The goat', 'have', 'Forty laps of the full gauntlet against the goat that once did it in under two minutes.', { unl: 'Race the goat' })],
  melee: [
    st(30, 'Heavy Swing', 'have', 'A combat art: +14% damage, −12% accuracy.', { unl: 'Heavy Swing' }),
    st(40, 'Bleeding Edge', 'have', 'A combat art: hits make the foe bleed.', { unl: 'Bleeding Edge' }),
    st(50, 'Guard Breaker', 'have', 'A combat art: +15% accuracy, −10% damage.', { unl: 'Guard Breaker' }),
    st(60, 'Bounties', 'commission', 'A bounty from someone you know: defeat a number of one creature.'),
    st(70, 'Cleave', 'have', 'A new ability.', { unl: 'Ability: Cleave' }),
    st(80, 'Battle Rhythm', 'have', 'Technique: +3% melee damage.', { unl: 'Battle Rhythm' }),
    st(90, 'Bloodlust', 'have', 'A new ability and the Master’s Form art.', { unl: 'Ability: Bloodlust' })],
  ranged: [
    st(30, 'Keep Distance', 'have', 'A new ability.', { unl: 'Ability: Keep Distance' }),
    st(40, 'Yew bows', 'have', 'Yew shortbows and adamant arrows.', { unl: 'Equip: Yew shortbow' }),
    st(50, 'Magic bows', 'have', 'Magic shortbows and runite arrows.', { unl: 'Equip: Magic shortbow' }),
    st(60, 'Bounties', 'commission', 'A bounty from someone you know: defeat a number of one creature.'),
    st(70, 'Volley', 'have', 'A new ability.', { unl: 'Ability: Volley' }),
    st(80, 'Heavy Draw', 'have', 'Technique: +3% ranged damage.', { unl: 'Heavy Draw' }),
    st(90, 'Deadeye', 'have', 'A new ability and the Starshot art.', { unl: 'Ability: Deadeye' })],
  magic: [
    st(10, 'Quartz runes', 'have', 'Oak staves and the quartz rune batch.', { unl: 'Quartz rune batch' }),
    st(30, 'Maple staves', 'have', 'Maple staves and mystic robes.', { unl: 'Equip: Maple staff' }),
    st(30, 'Heavy casting', 'more', 'You can save a spell up, so it comes half as often and hits more than twice as hard.', { line: 'you can save a spell up and hit harder with it' }),
    st(40, 'High Alchemy', 'have', 'Better coins from Alchemy.', { unl: 'High Alchemy' }),
    st(50, 'Lingering casting', 'more', 'A spell can land every time and do its damage over three blows.', { line: 'you can make a spell that never misses and burns on' }),
    st(60, 'Bounties', 'commission', 'A bounty from someone you know: defeat a number of one creature.'),
    st(60, 'Turn it into the next', 'more', 'Alchemy can turn logs and ore into the next kind up, for as much as they were worth.', { line: 'Alchemy can turn logs and ore into the next kind up' }),
    st(70, 'Thrifty casting', 'more', 'Every other cast costs you no runes, for a quarter less damage.', { line: 'you can cast every other spell for no runes' }),
    st(70, 'Overcharge', 'have', 'A new ability.', { unl: 'Ability: Overcharge' }),
    st(80, 'Kindled Runes', 'have', 'Technique: +3% spell damage.', { unl: 'Kindled Runes' }),
    st(85, 'Twin casting', 'more', 'A spell can go as two smaller bolts, the second in another element you know.', { line: 'you can cast two elements at once' }),
    st(90, 'Spell Echo', 'have', 'A new ability.', { unl: 'Ability: Spell Echo' })]
};
/* a step that only says "A new ability." says what the ability does, from its own line (writing pass, 13 Dec 2026) */
for (const steps of Object.values(D.DEPTH)) for (const s of steps) if (s.text === 'A new ability.') { const a = (D.ABIL || []).find(x => x && x.name === s.name); if (a && a.text) s.text = `A new ability. ${a.text}.`; }
D.DEPTH_KINDS = ['method', 'commission', 'legend', 'byproduct', 'finds99', 'signature', 'more', 'have']; /* 'more': something already open grows (another place in the grove, another water for pots) */
D.DEPTH_SKILL_NAME = sk => (D.SK[sk] || {}).name || sk;
/* write the steps into the level-up lists (D.UNL) so level-up notes and Skill levels name them */
/* plain words for each skill: what the work gives, and what one go is called ("5% of your casts") */
D.DEPTH_WORDS = { fishing: ['fish', 'casts'], woodcutting: ['logs', 'swings'], mining: ['ore', 'swings'], thieving: ['coins', 'lifts'], farming: ['crops', 'harvests'], hunting: ['drops', 'catches'],
  cooking: ['food', 'batches'], smithing: ['pieces', 'heats'], crafting: ['pieces', 'jobs'], carpentry: ['pieces', 'jobs'], herbalism: ['brews', 'batches'], enchanting: ['pieces', 'workings'],
  sailing: ['cargo', 'voyages'], exploration: ['goods', 'walks'] };
/* the one lucky extra, in each skill's own words: [what it is called, the plural the finds way doubles at a bench] */
D.DEPTH_LUCK = { fishing: ['specimen', 'a specimen'], woodcutting: ['flawless', 'a flawless log'], mining: ['flawless', 'a flawless piece of ore'], thieving: ['perfect', 'a perfect lift'],
  farming: ['prize', 'a prize crop'], hunting: ['trophy', 'a trophy'], sailing: ['rich', 'a rich haul'], exploration: ['remarkable', 'a remarkable find'],
  cooking: ['perfect', 'a perfect plate'], smithing: ['flawless', 'a flawless piece'], crafting: ['flawless', 'a flawless piece'], carpentry: ['flawless', 'a flawless job'], herbalism: ['perfect', 'a perfect brew'], enchanting: ['flawless', 'a flawless working'] };
DQ.luckWord = sk => (D.DEPTH_LUCK[sk] || [])[1] || 'something extra';
const words = sk => D.DEPTH_WORDS[sk] || ['yield', 'actions'];
const capFirst = t => t ? t[0].toUpperCase() + t.slice(1) : t;
/* what the finds way finds more of: rare things, or at a bench the perfect piece */
const findsPhrase = sk => `${BENCH.has(sk) ? capFirst(D.DEPTH_LUCK[sk][1].slice(2)) + 's' : 'Rare finds'} twice as often`;
/* every effect of a way of working, as plain phrases (tooltips and announcements) */
DQ.depthMethodWords = (sk, m) => [m.goods ? `${Math.round(m.goods * 100)}% more ${words(sk)[0]}` : '', m.rare > 1 ? findsPhrase(sk) : '', m.also || '', m.xp !== 1 ? `XP −${Math.round((1 - m.xp) * 100)}%` : ''].filter(Boolean).map((w, i) => i && !/^[A-Z]{2}/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
/* each step is announced like any unlock: a short stat line in D.UNL, so level-up notes and the "Next" preview name it */
const unlLine = (sk, s) => { const k = s.kind, C = CFG[sk] || {};
  if (k === 'signature' || k === 'more') return [`${s.name} (${s.arg.line})`];
  if (k === 'method') return [].concat(s.arg).map(id => { const m = (D.DEPTH_METHODS[sk] || []).find(x => x.id === id); return m ? `${m.name} (${DQ.depthMethodWords(sk, m).join(', ')})` : ''; }).filter(Boolean);
  return [{ commission: C.comm === 'kill' ? `${s.name} (Townsfolk pay you to beat creatures)` : `${s.name} (Some notes on the board ask and pay for three times as much)`, legend: `${s.name} (A legendary find)`, byproduct: `${s.name} (Extra materials from level 50 ${({ woodcutting: 'trees', mining: 'rocks', hunting: 'animals' })[sk] || 'spots'})`,
    finds99: `${s.name} (Rare finds twice as often)` }[k]].filter(Boolean); };
const SYS_NAME = { pots: 'Fish pots', travel_meals: 'Travel meals', shared_heat: 'Shared-heat alloying', jewellery_sets: 'Jewellery sets', shallow_refit: 'Shallow-water refits' };
// The journal lists even the systems that still need a previous step. Their
// actual opening has its own notification, distinct from other same-level rewards.
D.DEPTH_SYSTEM_LABELS = new Set();
for (const [sk, steps] of Object.entries(D.DEPTH)) for (const s of steps) if (s.kind !== 'have') {
  const u = D.UNL[sk] = D.UNL[sk] || {}, labels = unlLine(sk, s);
  const extra = s.sys && `${SYS_NAME[s.sys.id] || s.name} (${s.sys.line})`;
  if (extra) labels.push(extra);
  for (const label of labels) {
    if (s.kind === 'signature' || label === extra) D.DEPTH_SYSTEM_LABELS.add(`${sk}:${s.lvl}:${label}`);
    (u[s.lvl] = u[s.lvl] || []).includes(label) || u[s.lvl].push(label);
  }
}

D.DEPTH_REWARDS = { ...D.DEPTH };
if (D.SAILING_LADDER) D.DEPTH.sailing = D.SAILING_LADDER;
if (D.buildNoncombatLadders) {
  D.NONCOMBAT_LADDERS = D.buildNoncombatLadders(D.DEPTH_REWARDS);
  Object.assign(D.DEPTH,D.NONCOMBAT_LADDERS);
}
const stepAt = (sk, kind) => (D.DEPTH_REWARDS[sk] || []).find(s => s.kind === kind) || null;
const reached = (sk, kind) => { const s = stepAt(sk, kind); return !!s && (!DQ.skillUnlocked || DQ.skillUnlocked(sk)) && lvl(sk) >= s.lvl; };
DQ.depthReached = reached;

// Ingredients use the same eligibility rule as the by-product roll.
const byproductSpot = spot => spot && spot.lvl >= 50;
/* only a spot the hero can work now is a route (review Q5, 13 Dec 2026): its town reached (the hunting ground is the
   same from every town), the skill learned and at the spot's level and the by-product step's. With none, there is no
   route and DQ.depthByproductLock names the nearest unlock without naming the spot. */
const byproductSpots = id => {
  const skill = Object.keys(CFG).find(key => CFG[key].by?.includes(id));
  const step = skill && stepAt(skill, 'byproduct');
  if (!step) return null;
  const spots = Object.values(SPOT).filter(spot => spot.skill === skill && byproductSpot(spot)).sort((a, b) => a.lvl - b.lvl);
  return { skill, step, spots };
};
const spotTownOk = spot => spot.kind === 'hunt' || !spot.town || DQ.townUnlocked(spot.town);
const spotLvl = (b, spot) => Math.max(b.step.lvl, spot.lvl);
DQ.depthByproductSource = id => {
  const b = byproductSpots(id); if (!b) return null;
  const { skill } = b, open = !DQ.skillUnlocked || DQ.skillUnlocked(skill);
  const ok = b.spots.filter(spot => open && spotTownOk(spot) && lvl(skill) >= spotLvl(b, spot));
  const here = spot => spot.kind === 'hunt' || DQ.nodeHere(D.NODE[spot.key]);
  const pick = ok.find(here) || ok[0];
  if (!pick) return null;
  const name = pick.kind === 'hunt' ? DQ.monName(D.MON[pick.id]) : pick.name;
  return { kind: pick.kind, id: pick.id, page: D.SK[skill].page, skill, lvl: spotLvl(b, pick), town: pick.town, name };
};
DQ.depthByproductLock = id => {
  const b = byproductSpots(id); if (!b || !b.spots.length || DQ.depthByproductSource(id)) return '';
  const near = b.spots[0], need = [];
  if (lvl(b.skill) < spotLvl(b, near) || (DQ.skillUnlocked && !DQ.skillUnlocked(b.skill))) need.push(`${D.SK[b.skill].name} ${spotLvl(b, near)}`);
  if (!spotTownOk(near)) need.push(`Reach ${D.TOWN[near.town].name}`);
  return need.join(', ');
};

/* a skill's own system (stage 2): open once the step that carries it is reached */
DQ.depthSys = (sk, id) => { const s = (D.DEPTH_REWARDS[sk] || []).find(x => (x.sys && x.sys.id === id) || (x.kind === 'signature' && x.arg && x.arg.id === id)); return !!s && (!DQ.skillUnlocked || DQ.skillUnlocked(sk)) && lvl(sk) >= s.lvl; };
DQ.depthSysStep = (sk, id) => (D.DEPTH_REWARDS[sk] || []).find(x => (x.sys && x.sys.id === id) || (x.kind === 'signature' && x.arg && x.arg.id === id)) || null;
/* ---------- rare things: one per spot ---------- */
const RARE_NAME = {
  fish: s => `Golden ${s.name.toLowerCase()}`,
  wood: s => s.id === 'flax' ? 'Silk-flax sheaf' : s.id === 'normal' ? 'Petrified old-tree heart' : s.id === 'magic' ? 'Petrified magic-tree heart' : `Petrified ${s.name.replace(/ tree$/i, '').toLowerCase()} heart`,
  mine: s => `Starlit ${s.name.replace(/ (rock|ore|deposit|vein)$/i, '').toLowerCase()} geode`,
  thieve: s => `${/^(the |a )/i.test(s.name) ? '' : 'The '}${s.name.toLowerCase().replace(/^./, c => c.toUpperCase())}’s lost cameo`,
  hunt: s => `Golden ${s.name.toLowerCase()} trophy`,
  crop: s => s.id === 'goldleaf' ? 'Solid-gold goldleaf' : `Golden ${s.name.toLowerCase()}`,
  sail: s => ({ gull_rock: 'Pearl-white gull quill', kelp_isle: 'Kelp-crowned mackerel', smugglers_cay: 'Smuggler’s gilded purse', amber_shoals: 'Amber with a fly in it', coral_reach: 'Coral-set emerald', spice_atoll: 'Saffron seed of the atoll', storm_spire: 'Lightning-glass ray', sunken_crown: 'Drowned king’s strongbox', worlds_edge: 'Edge-of-the-world stone', reed_inlet: 'Silver birch from the inlet', cloud_shoal: 'Cloud-caught moonstone' })[s.id] || `Treasure of ${s.name}`,
  survey: s => `Fossil from ${s.name.replace(/^The /, 'the ')}`,
};
const RARE_TXT = { fish: 'You could fish for years and not see another one.', wood: 'A lump of stone from the middle of a living trunk.', mine: 'Plain on the outside. The inside is full of tiny crystals.',
  thieve: 'A carved cameo, worn smooth at the back.', hunt: 'The best one you’ve seen. It would look good on a wall.', crop: 'It turned gold overnight. Don’t eat it.', sail: 'You brought it home wrapped in a sock.', survey: 'Older than the town that’s on top of it.' };
D.DEPTH_RARE = {};
const rareOfKey = {};
const rareFor = s => { if (!s.rare) return; const id = 'rare_' + s.kind + '_' + s.id; const name = RARE_NAME[s.kind](s);
  if (!D.ITEMS[id]) D.ITEMS[id] = { id, name, type: 'curio', ic: 'gem', col: '#f0c84a', val: 40 + s.lvl * 5, buy: 0, rare: true, desc: RARE_TXT[s.kind], depthRare: s.key };
  D.DEPTH_RARE[id] = { item: id, spot: s.key, skill: s.skill }; rareOfKey[s.key] = id; };
for (const s of Object.values(SPOT)) rareFor(s);
/* a crop added later (stage 2's hybrids, js/depth_gather.js) gets its spot and its rare thing like the rest */
DQ.depthAddCropSpot = c => { const key = 'crop:' + c.id; if (SPOT[key]) return; rareFor(addSpot({ key, kind: 'crop', id: c.id, skill: 'farming', name: c.name, lvl: c.lvl, item: 'crop_' + c.id, rare: true })); };
for (const [sk, c] of Object.entries(CFG)) if (c.legend) { const L = c.legend;
  if (!D.ITEMS[L.id]) D.ITEMS[L.id] = { id: L.id, name: L.name, type: 'curio', ic: 'star', col: '#c8a0ff', val: 2500, buy: 0, rare: true, desc: L.text, depthLegend: sk };
  D.DEPTH_RARE[L.id] = { item: L.id, spot: null, skill: sk, legend: true }; }
if (D.ITEM_CAT) D.ITEM_CAT.curio = 'jewel';
DQ.depthRareOf = key => rareOfKey[key] || null;
D.DEPTH_RARE_CHANCE = 1 / 2000; D.DEPTH_LEGEND_CHANCE = 1 / 2000; D.DEPTH_LEGEND_GUARANTEE = 2500;   /* owner, 4 Dec 2026: the older legends as easy as the seven new ones */
D.DEPTH_BY = .05;
/* the one lucky extra (owner, 25 Dec 2026): a go in twenty when you gather, one in sixty at a bench, gives three more */
D.DEPTH_PRIZE = 1 / 20; D.DEPTH_MASTER = 1 / 60; D.DEPTH_PRIZE_N = 3; D.DEPTH_99 = 2;

/* ---------- the chosen way of working and what it does at a spot ---------- */
const methodsOf = sk => D.DEPTH_METHODS[sk] || [];
DQ.depthMethods = sk => [STD, ...methodsOf(sk)];
DQ.depthMethodOpen = (sk, m) => m.id === 'standard' || (lvl(sk) >= m.lvl && (!DQ.skillUnlocked || DQ.skillUnlocked(sk)));
DQ.depthMethod = sk => { const id = S() ? Z().method[sk] : null; const m = methodsOf(sk).find(x => x.id === id); return m && DQ.depthMethodOpen(sk, m) ? m : STD; };
const condOf = key => { const sk = skillOfKey(key), c = CFG[sk]; if (!c || !c.conds || !key) return null; return c.conds[hash(key) % c.conds.length]; };
DQ.depthCondOf = condOf;
const weatherOff = () => !!(S() && S().settings && S().settings.townWeather === false);
const alwaysDay = () => !!(S() && S().settings && S().settings.townTime === 'day');
DQ.depthNow = () => { const town = S() && S().town; let weather = 'clear', phase = 'day';
  try { if (DQ.townWeather && town) weather = DQ.townWeather(town, DQ.sim.on ? DQ.sim.awayNow : undefined) || 'clear'; } catch (e) {}
  try { if (DQ.townLight && DQ.townHour) phase = DQ.townLight(DQ.townHour(DQ.sim.on ? DQ.sim.awayNow : undefined)).phase || 'day'; } catch (e) {}
  return { weather, phase }; };
const condOn = key => { const sk = skillOfKey(key), c = condOf(key); if (!c || !reached(sk, 'legend')) return false; const n = DQ.depthNow(); return n.weather === c || n.phase === c; };
DQ.depthCondOn = condOn;
/* the extra double chance at a spot: a fish's favourite bait (js/depth_gather.js), a market stall's walks (js/ruins.js) */
const depthDbl = (sk, key) => DQ.depthDblExtra ? DQ.depthDblExtra(sk, key) : 0;
/* at 99 a skill turns rare things up twice as often wherever it works; it took the place of naming one spot your own */
const at99 = sk => reached(sk, 'finds99') ? D.DEPTH_99 : 1;
const rareMult = (sk, key) => DQ.depthMethod(sk).rare * at99(sk) * (DQ.depthRareExtra ? DQ.depthRareExtra(sk, key) : 1);
DQ.depthDbl = depthDbl; DQ.depthRareMult = rareMult;
/* field charts (polish sweep decision 27, owner, 21 Dec 2026: "Charts raise curio odds", "After 300 observations
   there"): once a town's observations reach the field guide's third rank, every rare thing at a spot in that town turns up
   twice as often; the guarantee count is unchanged */
D.CHART_ODDS = { at: 300, mult: 2 };
DQ.chartObs = town => DQ.mastCount ? DQ.mastCount('recipe', 'observe_' + town) : 0;
DQ.chartOn = town => !!town && !!D.TOWN[town] && DQ.chartObs(town) >= D.CHART_ODDS.at;
const spotTownOf = DQ.depthSpotTown = key => { const s = SPOT[key]; return s ? (s.kind === 'survey' ? s.id : s.town) || null : null; };
DQ.chartMult = key => DQ.chartOn(spotTownOf(key)) ? D.CHART_ODDS.mult : 1;
{ const r0 = DQ.depthRareExtra; DQ.depthRareExtra = (sk, key) => (r0 ? r0(sk, key) : 1) * DQ.chartMult(key); }
const curKey = () => (DQ.act ? DQ.depthKey(DQ.act) : null);
let harvestKey = null, paying = false;
/* which spot the skill is working right now: the running activity, or a harvest in progress */
const workingKey = sk => { if (harvestKey && sk === 'farming') return harvestKey; const k = curKey(); return k && skillOfKey(k) === sk ? k : null; };
const working = sk => !paying && (!!workingKey(sk) || (sk === 'farming' && !!harvestKey));

/* ---------- the three effect wrappers ---------- */
{ const sp0 = DQ.extraSpeed; DQ.extraSpeed = sk => (sp0 ? sp0(sk) : 0) + (sk === 'cooking' && working(sk) ? (season().speed || 0) : 0); }
{ const xp0 = DQ.extraXp; DQ.extraXp = sk => { const base = (xp0 ? xp0(sk) : 1) * (sk === 'cooking' && working(sk) ? (season().xp || 1) : 1); return working(sk) ? base * DQ.depthMethod(sk).xp : base; }; }
{ const d0 = DQ.dblChance; DQ.dblChance = sk => { const base = d0 ? d0(sk) : 0, k = workingKey(sk); if (!k || paying) return base; const kind = k.slice(0, k.indexOf(':'));
  /* the engine rolls this for gathering and recipes (surveys are recipes) */
  return NATIVE.has(kind) || kind === 'survey' ? base + depthDbl(sk, k) : base; }; }
/* herb seasoning can make a dish take longer than its base time: the engine's ceiling rises to 1.5 for that */
DQ.SPEED_CEIL = 1.5;

/* ---------- recording one work cycle ---------- */
let rec = null, inDepth = 0;
const silent = () => (DQ.sim && DQ.sim.on) || DQ.forecasting;
DQ.depthBegin = a => { rec = DQ.forecasting || !a ? null : { a, items: [], coins: 0, xp: 0, sk: DQ.actSkill ? DQ.actSkill(a) : null }; };
{ const g0 = DQ.grant; DQ.grant = (id, n = 1) => { if (rec && !inDepth && n > 0) rec.items.push([id, n]); return g0(id, n); }; }
{ const c0 = DQ.addCoins; DQ.addCoins = (n, o) => { if (rec && !inDepth && n > 0) rec.coins += n; return c0(n, o); }; }
{ const x0 = DQ.addXp; DQ.addXp = (sk, base, o) => { const r = x0(sk, base, o); if (rec && !inDepth && rec.sk && DQ.skId && DQ.skId(sk) === rec.sk) rec.xp += r || 0; return r; }; }
const give = (id, n) => { inDepth++; try { DQ.grant(id, n); } finally { inDepth--; } };
const coins = n => { inDepth++; try { DQ.addCoins(Math.round(n)); } finally { inDepth--; } };
const xp = (sk, n) => { if (!(n > 0)) return 0; inDepth++; try { return DQ.addXp(sk, n, { raw: true }); } finally { inDepth--; } };
const say = (m, k) => { if (!silent() && DQ.log) DQ.log(m, k || 'good'); };
const note = o => { if (!silent() && DQ.notify) DQ.notify(Object.assign({ kind: 'info', sound: false, ttl: 7000 }, o)); };
const nm = id => (D.ITEMS[id] || {}).name || id;
/* what can be doubled from a cycle: ordinary materials and food, never curios, eggs, gear or containers */
const doublable = id => { const it = D.ITEMS[id]; return !!it && !['curio', 'gear', 'ammo', 'container', 'relic', 'tool', 'boat'].includes(it.type) && !it.unique && !/egg/.test(id) && !it.depthBy; };

/* the main yield of a cycle: [[id, n]...] (items) or coins */
const yieldOf = (r, key) => { const k = key.slice(0, key.indexOf(':')), sp = SPOT[key];
  /* a walk: whatever that walk brings home, and a long one brings something from every town on it (js/charts.js) */
  if (k === 'survey') { const w = r.a && D.RECIPES[r.a.id], outs = Object.keys(w ? DQ.recipeOut(w) : {}), got = r.items.filter(([id]) => outs.includes(id)); return got.length ? { items: got } : null; }
  if (sp && sp.item && ['fish', 'wood', 'mine', 'crop'].includes(sp.kind)) { const item = sp.item, n = r.items.filter(([id]) => id === item).reduce((t, [, q]) => t + q, 0); return n ? { items: [[item, n]] } : null; }
  if (k === 'recipe') { const rc = D.RECIPES[key.slice(7)]; if (!rc || rc.once) return null; const outs = Object.keys(rc.out); const got = r.items.filter(([id]) => outs.includes(id)); return got.length ? { items: got } : null; }
  if (k === 'thieve') return r.coins > 0 ? { coins: r.coins } : null;
  if (k === 'hunt' || k === 'sail' || k === 'field') { const got = r.items.filter(([id]) => doublable(id)); return got.length ? { items: got } : null; }
  return null; };
/* what a lucky piece or a goods way may add more of: anything the work gives except one-of-a-kind things. A tool counts, as a
   smith makes those to sell as well */
const more = id => { const it = D.ITEMS[id]; return !!it && !it.unique && !it.depthBy && !/egg/.test(id) && !['curio', 'container', 'relic', 'boat'].includes(it.type); };

/* one cycle finished: the lucky extra, the goods way, rare finds, legends, by-products and order progress */
DQ.depthCycle = (a, made, extra) => {
  const r = rec; rec = null;
  if (DQ.forecasting || !a || !S()) return;
  const key = (extra && extra.key) || DQ.depthKey(a); if (!key) return;
  const sk = (extra && extra.sk) || skillOfKey(key) || (DQ.actSkill && DQ.actSkill(a)); if (!sk || !D.DEPTH[sk]) return;
  const ok = made > 0, kind = key.slice(0, key.indexOf(':')), y = ok && r && D.DEPTH_LUCK[sk] ? yieldOf(r, key) : null;
  if (y) { const x = DQ.yieldTimes ? DQ.yieldTimes(sk, key) : 1; if (x > 1) (y.items || []).forEach(([id, n]) => { if (more(id)) give(id, Math.round(n * (x - 1))); }); lucky(sk, key, kind, y, r); goodsWay(sk, y); }
  if (ok && SPOT[key] && SPOT[key].rare) rareRoll(sk, key, 1);
  if (ok) { DQ.legendLeadTick?.(sk, key); legendRoll(sk, key); }
  if (ok && reached(sk, 'byproduct') && byproductSpot(SPOT[key]) && chance(D.DEPTH_BY)) { const by = CFG[sk].by || []; if (by.length) { const id = by.length > 1 ? DQ.pick(by) : by[0]; give(id, 1); say(`You also get ${nm(id).toLowerCase()}.`); } }
  if (ok) DQ.orderTick(sk, key); /* js/orders.js counts lifts and tries */
};
/* Welcome Back says what happened to a legend's count while away */
if (UI.welcomeBody && !UI.welcomeBody._spot) { const w0 = UI.welcomeBody; UI.welcomeBody = (sum, gap) => { let html = w0(sum, gap);
  const legs = sum && sum.legends ? Object.values(sum.legends) : [];
  for (const r of legs) { const skn = D.SK[r.sk] ? D.SK[r.sk].name : ''; if (r.found) html += `<p class="wb-spot wb-legend">${ico('star')}A legendary find while you were away: ${esc(r.found)}.</p>`;
    else if (r.n > 0) { const it = D.ITEMS[r.id], pity = it && it.legend7 ? D.LEGEND7.pity : D.DEPTH_LEGEND_GUARANTEE, now = (Z().legendCount || {})[r.id] || 0; html += `<p class="wb-spot wb-legend">${ico('star')}${esc(skn)}’s legendary find: ${fmtN(r.n)} more ${r.n === 1 ? 'try' : 'tries'} while you were away, ${fmtN(now)} of ${fmtN(pity)}. Try ${fmtN(pity)} finds it for certain.</p>`; } }
  return html; }; UI.welcomeBody._spot = 1; }
const best = key => { const b = Z().best; return b[key] || (b[key] = {}); };
/* the lucky extra: three more of what the work just gave (three times the coins again for a lift), with half the XP again;
   at a bench it is rarer and pays the XP again. Nothing about it is saved but the count a guild asks for */
const stageEl = () => typeof document === 'undefined' ? null : document.querySelector('.card.active') || document.querySelector('.activity-stage') || document.querySelector('.nowp');
const calm = () => (S().settings && S().settings.reduceFx) || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const luckShow = (sk, text) => { if (silent()) return; const el = stageEl(); DQ.floatAt(el, text, '#f3d58a'); if (el && !calm() && DQ.burstEl) DQ.burstEl(el, '#f3d58a', 18); DQ.sfx && DQ.sfx('gem'); DQ.emit && DQ.emit('lucky', sk); };
/* the chance a go turns out lucky: the finds way doubles it at a bench, where there are no rare things to find */
DQ.luckChance = sk => !D.DEPTH_LUCK[sk] ? 0 : BENCH.has(sk) ? D.DEPTH_MASTER * DQ.depthMethod(sk).rare : D.DEPTH_PRIZE;
DQ.luckTip = sk => `${Math.round(DQ.luckChance(sk) * 1000) / 10}% of the time you get ${DQ.luckWord(sk)}: ${sk === 'thieving' ? 'three times the coins on top' : 'three more of the same'}, and ${BENCH.has(sk) ? 'the' : 'half the'} XP again`;
const aOr = w => /^[aeiou]/i.test(w) ? 'an' : 'a';
const luckyWhat = (sk, key, kind, thing) => { const w = D.DEPTH_LUCK[sk][0], own = D.DEPTH_LUCK[sk][1].slice(2), name = keyName(key).toLowerCase();
  return { fish: `${w} ${name}`, wood: key === 'wood:flax' ? 'flawless bundle' : own, crop: `${w} ${thing}`, hunt: `${w} ${name}`, field: 'full trap' }[kind] || own; };
const lucky = (sk, key, kind, y, r) => {
  const bench = kind === 'recipe', rc = bench ? D.RECIPES[key.slice(7)] : null;
  const main = (y.items || []).map(([id]) => id).find(more) || null, N = D.DEPTH_PRIZE_N, hit = (main || y.coins) && chance(DQ.luckChance(sk));
  if (hit) {
    const n = main ? N * (bench ? rc.out[main] || 1 : 1) : 0;
    if (main) { give(main, n); y.extra = [[main, n]]; } else { coins(y.coins * N); y.coins *= 1 + N; }
    const x = xp(sk, (r ? r.xp : 0) * (bench ? 1 : .5));
    if (bench) { DQ.qev('masterwork', key.slice(7)); DQ.qev('masterworkskill', sk); } else { DQ.qev('prize', key); DQ.qev('prizeskill', sk); }
    const thing = main ? nm(main).toLowerCase() : '', what = luckyWhat(sk, key, kind, thing);
    say(`${capFirst(aOr(what))} ${what}! ${main ? `${fmt(n)} more ${thing} for the pack.` : 'Three times the coins on top.'}`);
    luckShow(sk, `${capFirst(what)}! ${main ? `+${fmt(n)}` : ''}${x ? `${main ? ', ' : ''}+${fmt(x)} XP` : ''}`); }
  /* a fish or a vegetable has a size: every one is weighed, and your heaviest is kept for its field guide page */
  if (kind === 'fish' || kind === 'crop') { const sp = SPOT[key], base = kind === 'fish' ? .03 * Math.pow(1.1, sp.lvl) : .15 * Math.pow(1.035, sp.lvl), kg = base * (DQ.rnd ? DQ.rnd(70, 130) : 100) / 100 * (hit ? 2.2 : 1), b = best(key);
    if (!(b.kg >= kg)) { const was = b.kg; b.kg = Math.round(kg * 1000) / 1000; if (was) say(`Your heaviest ${nm(sp.item).toLowerCase()} yet: ${kgTxt(kg)}.`); } }
};
/* the goods way: exactly its share more of everything this go gave, doubles and lucky pieces included; the part that isn't
   a whole one is rolled, so it is never rounded away */
const goodsWay = (sk, y) => { const share = DQ.depthMethod(sk).goods; if (!share) return;
  const got = {}; for (const [id, n] of [...(y.items || []), ...(y.extra || [])]) if (more(id)) got[id] = (got[id] || 0) + n;
  for (const [id, n] of Object.entries(got)) { const v = n * share, w = Math.floor(v), m = w + (chance(v - w) ? 1 : 0); if (m) give(id, m); }
  if (y.coins) coins(y.coins * share); };
const kgTxt = kg => kg < 1 ? `${Math.round(kg * 1000)} g` : kg < 100 ? `${(Math.round(kg * 10) / 10).toFixed(1)} kg` : `${Math.round(kg)} kg`;
DQ.depthKg = kgTxt;
D.DEPTH_RARE_GUARANTEE = 4000;
const rareRoll = (sk, key, n, advance = true) => {
  const id = rareOfKey[key]; if (!id) return;
  const z = Z(), progress = z.rareProgress ||= {};
  if (advance && !z.found[id]) progress[id] = Math.min(D.DEPTH_RARE_GUARANTEE, (Number(progress[id]) || 0) + 1);
  for (let i = 0; i < n; i++) if ((!z.found[id] && progress[id] >= D.DEPTH_RARE_GUARANTEE) || chance(D.DEPTH_RARE_CHANCE * rareMult(sk, key))) { foundRare(id, key, sk); return; }
};
const foundRare = (id, key, sk) => { const z = Z(), first = !z.found[id]; give(id, 1);
  if (first) z.found[id] = { t: Date.now(), town: S().town };
  say(`${first ? 'A rare find' : 'Another rare find'} at ${keyName(key).toLowerCase()}: ${nm(id)}!`, 'quest');
  note({ key: 'depthrare:' + id, kind: 'discovery', first, art: { kind: 'item', id }, icon: 'gem', col: '#f3d58a', title: first ? 'Rare find!' : 'Rare find again', text: z.donated[id] ? `${nm(id)}. The museum has one, so this is spare.` : `${nm(id)}. The museum would love it.`, ttl: 9000, action: { label: 'Backpack', fn: () => DQ.go && DQ.go('character') } }); };
DQ.depthFoundRare = foundRare;
const fmtN = n => Number(n).toLocaleString('en-GB');
/* time away keeps what happened to a legend's count, for Welcome Back */
const awayLegend = (id, sk, found) => { if (!(DQ.sim && DQ.sim.on) || DQ.forecasting) return; const m = DQ.sim.legends || (DQ.sim.legends = {}), r = m[id] || (m[id] = { id, sk, n: 0 }); if (found) r.found = found; else r.n++; };
DQ.depthAwayLegend = awayLegend;
const legendRoll = (sk, key) => { const L = (CFG[sk] || {}).legend; if (!L || !reached(sk, 'legend')) return; const z = Z(); if (z.found[L.id]) return;
  if (DQ.depthMethod(sk).id !== L.method || !condOn(key)) return;
  /* every try that could find it is counted, and the count's end hands it over */
  const lc = z.legendCount && typeof z.legendCount === 'object' && !Array.isArray(z.legendCount) ? z.legendCount : (z.legendCount = {});
  const tries = lc[L.id] = Math.min(D.DEPTH_LEGEND_GUARANTEE, (Number(lc[L.id]) || 0) + 1);
  awayLegend(L.id, sk);
  if (!DQ.legendEarned?.(sk) && tries < D.DEPTH_LEGEND_GUARANTEE && !chance(D.DEPTH_LEGEND_CHANCE * (lvl(sk) >= 99 ? D.DEPTH_99 : 1) * DQ.legendBoost(sk, key))) return;
  delete lc[L.id];
  awayLegend(L.id, sk, L.name);
  give(L.id, 1); z.found[L.id] = { t: Date.now(), town: S().town }; DQ.qev('legend_find', sk); say(`A legendary find: ${L.name}!`, 'quest');
  note({ key: 'depthlegend:' + sk, art: { kind: 'item', id: L.id }, kind: 'unlock', icon: 'star', col: '#c8a0ff', title: 'Legendary find!', text: L.name + '.', ttl: 14000, burst: true }); };
DQ.depthLegendTries = sk => { const L = (CFG[sk] || {}).legend, c = Z().legendCount; return (L && c && Number(c[L.id])) || 0; };
/* every older legend, for the Collection's Lucky finds: its skill, its level, what the hero has done about it */
DQ.depthLegendList = () => Object.keys(CFG).filter(sk => CFG[sk].legend && D.SK[sk]).map(sk => { const L = CFG[sk].legend, st = stepAt(sk, 'legend'), m = methodsOf(sk).find(x => x.id === L.method);
  return { sk, id: L.id, name: L.name, lvl: st ? st.lvl : 0, open: reached(sk, 'legend'), found: !!(S() && Z().found[L.id]), tries: DQ.depthLegendTries(sk), pity: D.DEPTH_LEGEND_GUARANTEE, chance: D.DEPTH_LEGEND_CHANCE, method: m ? m.name : '' }; });
/* one lucky find's odds for the museum's Lucky finds wing (owner, 21 Dec 2026, polish sweep decision 24: the Collection
   folded into the Museum): where it comes from (the spot named only once the hero can work it), its chance a try, the
   count that makes it certain and how far along that count is */
DQ.depthRareInfo = id => { const r = D.DEPTH_RARE[id]; if (!r || !S()) return null; const z = Z(), sk = r.skill, skn = (D.SK[sk] || {}).name || sk;
  const base = { id, skill: sk, found: !!z.found[id], donated: !!z.donated[id], held: DQ.have(id) > 0 };
  if (r.heir) return { ...base, where: `${skn}, ${sk === 'mining' ? 'the bottom of your mine' : 'the old oak in your grove'}`, lvl: 80, open: DQ.lvl(sk) >= 80 };
  const x = (D.LEGENDS7 || []).find(y => y.id === id);
  if (x) return { ...base, legend: true, where: x.skills.map(s => (D.SK[s] || {}).name || s).join(' and '), per: x.per, chance: D.LEGEND7.chance, pity: D.LEGEND7.pity, tries: DQ.legend7Count(x.key), open: DQ.legend7Open(x.key), lvl: D.LEGEND7.lvl };
  if (r.legend) { const L = DQ.depthLegendList().find(l => l.id === id); if (!L) return null;
    return { ...base, legend: true, where: skn + (L.method && L.open ? `, ${L.method}` : ''), per: 'try', chance: L.chance, pity: L.pity, tries: L.tries, open: L.open, lvl: L.lvl }; }
  const s = SPOT[r.spot] || {}, can = DQ.skillUnlocked && DQ.skillUnlocked(sk) && DQ.lvl(sk) >= (s.lvl || 1) && (!s.town || !DQ.townUnlocked || DQ.townUnlocked(s.town));
  return { ...base, where: can ? `${skn}, ${s.name}` : `${skn}, a spot at Lv ${s.lvl || 1}`, per: 'action', chance: D.DEPTH_RARE_CHANCE * DQ.chartMult(r.spot), pity: D.DEPTH_RARE_GUARANTEE, tries: Number((z.rareProgress || {})[id]) || 0, open: !!can, lvl: s.lvl || 1 }; };
DQ.depthLegendOk = (sk, key) => { const L = (CFG[sk] || {}).legend; return !!L && reached(sk, 'legend') && DQ.depthMethod(sk).id === L.method && condOn(key); };

/* ---------- engine hooks that live outside the activity loop ---------- */
/* farming: a harvest (yours, not a farmhand's) is one cycle at that crop */
if (DQ.harvest) { const h0 = DQ.harvest; DQ.harvest = (i, o = {}) => { const p = S().farm.plots[i], cid = p && p.crop; if (o.by || !cid || DQ.forecasting || !DQ.plotRipe(p)) return h0(i, o);
  const key = 'crop:' + cid; DQ.depthBegin({ kind: 'crop', id: cid }); rec.sk = 'farming'; harvestKey = key; let ok;
  const soil = soilOf(i);
  try { ok = h0(i, o); } finally { harvestKey = null; }
  if (ok && soil > 0) { give('crop_' + cid, soil); Z().soil[i] = soil - 1; }
  if (ok) { harvestKey = key; try { DQ.depthCycle({ kind: 'crop', id: cid }, 1, { key, sk: 'farming' }); } finally { harvestKey = null; } } else rec = null;
  return ok; }; }
/* Scholarship: a finished study is one cycle */
if (DQ.qev) { const q0 = DQ.qev; DQ.qev = (ev, k, n) => { const r = q0(ev, k, n); if (ev === 'study' && !DQ.forecasting && D.TECH && D.TECH[k]) studyDone(k); return r; }; }
const studyDone = tid => { const sk = 'research', key = 'study:' + tid;
  const b = best(key); b.done = (b.done || 0) + 1;
  DQ.orderTick(sk, key); };

/* ---------- Farming's soil: each plot keeps its own; compost from burnt food or old bones enriches the poorest ---------- */
const SOIL_MAX = 3;
const soilLimit = () => reached('farming', 'signature') ? SOIL_MAX : 1;
const soilOf = i => { const z = Z(); z.soil = z.soil || {}; return Math.max(0, Math.min(soilLimit(), z.soil[i] || 0)); };
DQ.depthSoil = soilOf;
DQ.depthCompostCost = () => DQ.have('old_bone') >= 1 ? { old_bone: 1 } : DQ.have('burnt') >= 2 ? { burnt: 2 } : null;
DQ.depthCompost = () => { if (DQ.forecasting || !DQ.skillUnlocked('farming')) return false; const plots = (S().farm || {}).plots || []; if (!plots.length) return false;
  let at = -1, low = soilLimit(); plots.forEach((p, i) => { const v = soilOf(i); if (v < low) { low = v; at = i; } }); if (at < 0) return false;
  const cost = DQ.depthCompostCost(); if (!cost) return false;
  const z = Z(), before = z.soil[at];
  const [id, n] = Object.entries(cost)[0];
  DQ.take(id, n);
  z.soil[at] = low + 1;
  if (DQ.save && !DQ.save()) {
    if (before === undefined) delete z.soil[at]; else z.soil[at] = before;
    DQ.S.inv[id] = DQ.have(id) + n;
    return false;
  }
  say(`You dig compost into plot ${at + 1}.`, '');
  return at;
};
/* ---------- Cooking's seasoning: herbs (the food you eat heals more, cooking is slower) or pepper (more XP) ----------
   Pepper (owner, 18 Dec 2026, Step 4): one ground pepper from the farm's processing bench a dish, Cooking XP +8% and
   nothing else (it no longer burns more); with none held the dish cooks plain. */
D.DEPTH_SEASONING = [{ id: 'plain', name: 'Plain', note: 'Just salt' }, { id: 'herbs', name: 'Herbs', note: 'Food heals more, slower cooking', heal: .03, speed: -.10 }, { id: 'pepper', name: 'Pepper', note: 'More XP, uses ground pepper', xp: 1.08, uses: 'ground_pepper' }];
const seasoningOpen = id => id !== 'herbs' || reached('cooking', 'signature');
const seasonHeld = x => !x.uses || (DQ.have ? DQ.have(x.uses) : 0) > 0;
const season = () => { const id = S() ? Z().season : null; return D.DEPTH_SEASONING.find(x => x.id === id && seasoningOpen(id) && seasonHeld(x)) || D.DEPTH_SEASONING[0]; };
/* a dish cooked with pepper (not burnt) takes one ground pepper; the XP was already paid with it */
{ const qev0 = DQ.qev; if (qev0) DQ.qev = (ev, key, n, ...r) => { const out = qev0(ev, key, n, ...r);
  if (ev === 'cook' && S() && DQ.act && DQ.act.kind === 'recipe' && (D.RECIPES[DQ.act.id] || {}).skill === 'cooking') { const se = season(); if (se.uses && DQ.take) { DQ.take(se.uses, 1); if (!seasonHeld(se)) { DQ.fxDirty && DQ.fxDirty(); } } }
  return out; }; }
DQ.depthSeason = season;
{ const fx0 = DQ.fx; if (fx0) DQ.fx = () => { const f = fx0(); if (!f._depthSeason) { f._depthSeason = true; const se = season(); if (se.heal) f.heal = (f.heal || 0) + se.heal; if (se.burn) f.burn = (f.burn || 0) - se.burn; } return f; }; }

/* ---------- commissions and bounties ---------- */
const met = () => (DQ.folkMet ? DQ.folkMet() : []);
const giverFor = sk => { const all = met(); if (!all.length) return null; const pref = (CFG[sk] || {}).givers || []; return all.find(f => pref.includes(f.id)) || all[hash(sk) % all.length]; };
const XPOF = (sk, key) => { const s = SPOT[key]; if (!s) return 0; const n = D.NODE && D.NODE[key]; if (n) return n.xp || 0; if (s.kind === 'sail') return (D.VOYAGE[s.id] || {}).xp || 0; if (s.kind === 'crop') return (D.CROP[s.id] || {}).hxp || 0; if (s.kind === 'survey') return (D.RECIPES[s.recipe] || {}).xp || 0; if (s.kind === 'hunt') return DQ.huntXp ? DQ.huntXp(s.id, true) : 0; return 0; };
/* what a skill can deliver right now: [{ item, each (per action), xp (per action), lvl }] */
const deliverables = (sk, all) => { const L = lvl(sk), out = [];
  if (['fishing', 'woodcutting', 'mining'].includes(sk)) { const kind = { fishing: 'fish', woodcutting: 'wood', mining: 'mine' }[sk];
    for (const n of D.NODES[kind] || []) if (n.lvl <= L && n.item && (!DQ.nodeHere || DQ.nodeHere(n)) && (!DQ.itemDiscovered || DQ.itemDiscovered(n.item))) out.push({ item: n.item, each: 1, xp: n.xp, lvl: n.lvl }); }
  else if (sk === 'farming') { for (const c of D.CROPS || []) if (c.lvl <= L && DQ.have && (DQ.itemDiscovered ? DQ.itemDiscovered('crop_' + c.id) : true)) out.push({ item: 'crop_' + c.id, each: (c.yld[0] + c.yld[1]) / 2, xp: c.hxp, lvl: c.lvl }); }
  else if (sk === 'hunting') { for (const id of D.HUNT_GROUND || []) { const m = D.MON[id]; if (!m || (m.hl || 1) > L || !((S().beast.kills || {})[id] > 0)) continue; const d = (m.drops || []).find(x => x[2] >= .5 && doublable(x[0])); if (d) out.push({ item: d[0], each: (d[1][0] + d[1][1]) / 2 * d[2], xp: DQ.huntXp ? DQ.huntXp(id, true) : 20, lvl: m.hl || 1 }); } }
  else if (sk === 'sailing') { for (const v of D.VOYAGES || []) { if (v.lvl > L || (DQ.KIND_EXT && DQ.KIND_EXT.sail && DQ.KIND_EXT.sail.check(v.id))) continue; const d = v.loot.find(x => x[2] >= .5 && doublable(x[0])); if (d) out.push({ item: d[0], each: (d[1][0] + d[1][1]) / 2 * d[2], xp: v.xp, lvl: v.lvl }); } }
  else if (sk === 'exploration') { for (const s of D.SURVEYS || []) { const r = D.RECIPES['observe_' + s.town]; if (!r || r.lvl > L || (DQ.recipeGate && DQ.recipeGate(r))) continue; out.push({ item: s.material, each: r.out[s.material] || 1, xp: r.xp, lvl: r.lvl }); } }
  else { for (const r of Object.values(D.RECIPES)) { if (r.skill !== sk || r.once || r.treatise || r.lvl > L || r.skill === 'exploration') continue; if (DQ.recipeDiscovered && !DQ.recipeDiscovered(r)) continue; if (DQ.recipeGate && DQ.recipeGate(r)) continue;
      const o = Object.keys(r.out)[0], it = D.ITEMS[o]; if (!it || it.type === 'tool' || it.type === 'boat' || it.unique) continue; out.push({ item: o, each: r.out[o], xp: r.xp, lvl: r.lvl, gear: !!it.slot || it.type === 'gem' }); } }
  /* the best few things for your level, by level */
  out.sort((a, b) => b.lvl - a.lvl); return all ? out : out.slice(0, 6); };
DQ.depthDeliverables = deliverables;
const killables = sk => { const cl = DQ.combatLvl ? DQ.combatLvl() : lvl(sk), kills = (S().beast || {}).kills || {}, taken = new Set(Object.entries(Z().comm).filter(([k, c]) => k !== sk && c.mon).map(([, c]) => c.mon));
  return (D.MONLIST || []).filter(m => !m.boss && !m.mini && !m.tower && !m.ground && !(DQ.isAnimal && DQ.isAnimal(m.id)) && (kills[m.id] || 0) > 0 && (!DQ.townUnlocked || DQ.townUnlocked(m.town)) && (m.cl || 1) <= cl + 3 && !taken.has(m.id))
    .sort((a, b) => (b.cl || 0) - (a.cl || 0)).slice(0, 6); };
/* a creature already on another style's bounty is used only when there is no other */
const killablesFor = sk => { const own = killables(sk); if (own.length) return own; const keep = Z().comm; const saved = {}; for (const [k, c] of Object.entries(keep)) if (k !== sk && c.mon) { saved[k] = c; delete keep[k]; } try { return killables(sk); } finally { Object.assign(keep, saved); } };
DQ.depthKillables = killables;
/* a new bounty, chosen without dice: the next creature in turn from the ones you can beat now. What people want made or gathered
   is on the Notice board, three notes at a time (js/orders.js; owner, 24 Dec 2026) */
const makeOrder = sk => { const c = CFG[sk]; if (!c || !c.comm) return null; const f = giverFor(sk); if (!f) return null; const z = Z(), done = z.orders[sk] || 0, L = lvl(sk);
  const base = { giver: f.n, at: GT(), done: 0 };
  if (c.comm === 'kill') { const list = killablesFor(sk); if (!list.length) return null; const m = list[(hash(sk) + done) % list.length], n = 10 + Math.floor(L / 6);
    return Object.assign(base, { type: 'kill', mon: m.id, start: winsFor(sk, m.id), sw: 1, n, coins: Math.round(n * ((m.cl || 1) * 2 + 5)), xp: Math.round(n * (m.hp || 10) * 1.2) }); }
  return null; };
DQ.depthOrder = sk => { if (!STYLE_SK[sk] || !reached(sk, 'commission')) return null; const z = Z(); let o = z.comm[sk];
  if (o && o.type === 'kill' && !(D.MON[o.mon])) { delete z.comm[sk]; o = null; }
  if (!o && !DQ.forecasting) { o = makeOrder(sk); if (o) z.comm[sk] = o; }
  return o || null; };
/* Melee, Ranged and Magic bounties count only wins with that style's weapon in hand (owner, 7 Dec 2026: "required you
   use a weapon in that field"): S.styleWins[style][creature], counted by a kill hook */
const STYLE_SK = { melee: 1, ranged: 1, magic: 1 };
const winsFor = (sk, mon) => STYLE_SK[sk] ? (((S().styleWins || {})[sk] || {})[mon] || 0) : (((S().beast || {}).kills || {})[mon] || 0);
DQ.styleWinsFor = winsFor;
(DQ.killHooks = DQ.killHooks || []).push(m => { if (DQ.forecasting || !m || !S()) return; const st = DQ.weaponStyle ? DQ.weaponStyle() : 'melee'; if (!STYLE_SK[st]) return;
  const W = S().styleWins || (S().styleWins = {}), T = W[st] || (W[st] = {}); T[m.id] = (T[m.id] || 0) + 1; });
(DQ.saveChecks = DQ.saveChecks || []).push(st => { const w = st.styleWins, out = {}; if (w && typeof w === 'object') for (const sk of Object.keys(STYLE_SK)) { const t = w[sk]; if (!t || typeof t !== 'object') continue; out[sk] = {};
  for (const [k, v] of Object.entries(t)) if (D.MON[k] && Number.isFinite(+v) && +v > 0) out[sk][k] = Math.floor(+v); } st.styleWins = out;
  /* a style bounty from before the rule starts its count again from the style's own tally */
  const c = st.depth && st.depth.comm; if (c && typeof c === 'object') for (const sk of Object.keys(STYLE_SK)) { const o = c[sk]; if (o && o.type === 'kill' && !o.sw) { o.start = (out[sk] || {})[o.mon] || 0; o.sw = 1; } } });
DQ.depthOrderProgress = (sk, o) => { o = o || Z().comm[sk]; return o && o.type === 'kill' ? Math.min(o.n, Math.max(0, winsFor(sk, o.mon) - o.start)) : 0; };
DQ.depthOrderReady = sk => { const o = Z().comm[sk]; return !!o && DQ.depthOrderProgress(sk, o) >= o.n; };
/* a swap waits 5 minutes of play (owner, 13 Dec 2026; was 20), and the order row says so while it counts down */
const ORDER_WAIT = D.DEPTH_ORDER_WAIT = 5 * MIN;
DQ.depthOrderWait = sk => { const o = Z().comm[sk]; return o ? Math.max(0, (o.at || 0) + ORDER_WAIT - GT()) : 0; };
/* pay a bounty: coins and XP in, saved in one step; nothing changes if the save fails */
DQ.depthDeliver = sk => { if (DQ.forecasting || !S()) return false; const z = Z(), o = z.comm[sk]; if (!o || DQ.depthOrderProgress(sk, o) < o.n) return false;
  const before = JSON.parse(JSON.stringify(S())); let pay = 0; /* craft towns pay a little over (js/town_spec.js) */
  paying = true;
  try { DQ.addCoins(pay = DQ.orderCoins(o)); DQ.addXp(sk, o.xp, { raw: true });
    z.orders[sk] = (z.orders[sk] || 0) + 1; delete z.comm[sk]; DQ.qev('order', sk);
  } finally { paying = false; }
  if (DQ.save && !DQ.save()) { DQ.S = before; DQ.xpAliases && DQ.xpAliases(DQ.S); DQ.fxDirty && DQ.fxDirty(); DQ.invDirty = true; DQ.toast && DQ.toast('That couldn’t be saved, so nothing was paid. Please try again.', true); return false; }
  say(`${o.giver} pays ${fmt(pay)} coins for the bounty.`, 'quest'); DQ.sfx && DQ.sfx('coin');
  DQ.depthOrder(sk); if (DQ.save) DQ.save(); return true; };
/* swap an order for another, at most once every 5 minutes of play */
DQ.depthNewOrder = sk => { if (DQ.forecasting || DQ.depthOrderWait(sk) > 0) return false; const z = Z(); z.orders[sk] = (z.orders[sk] || 0) + 1; delete z.comm[sk]; DQ.depthOrder(sk); if (z.comm[sk]) z.comm[sk].at = GT(); if (DQ.save) DQ.save(); return true; };

/* ---------- museum donations ---------- */
DQ.depthDonate = id => { if (DQ.forecasting || !D.DEPTH_RARE[id] || Z().donated[id] || DQ.have(id) < 1) return false;
  const before = JSON.parse(JSON.stringify(S())); DQ.take(id, 1); Z().donated[id] = Date.now();
  if (DQ.museumScan) DQ.museumScan(); if (DQ.fxDirty) DQ.fxDirty();
  if (DQ.save && !DQ.save()) { DQ.S = before; DQ.xpAliases && DQ.xpAliases(DQ.S); DQ.fxDirty && DQ.fxDirty(); DQ.invDirty = true; return false; }
  say(`You donate ${nm(id).toLowerCase()} to the museum.`, 'quest'); return true; };
if (Array.isArray(D.WINGS) && !D.WINGS.some(w => w.id === 'rarefinds'))
  D.WINGS.push({ id: 'rarefinds', name: 'Lucky finds', bonus: { find: .03 }, gives: 'Chance of a lucky find +3%',
    entries: () => Object.values(D.DEPTH_RARE).map(r => ({ key: 'd:' + r.item, name: nm(r.item), text: (D.ITEMS[r.item] || {}).desc || '', item: r.item, have: () => !!Z().donated[r.item] })) });

/* the find moment (js/weight.js): a rare thing found at work is an epic find, titled the first time */
if (DQ.WEIGHT && DQ.WEIGHT.workFindChance) { const w0 = DQ.WEIGHT.workFindChance; DQ.WEIGHT.workFindChance = o => { const r = D.DEPTH_RARE[o && o.item]; if (r) return r.legend ? D.DEPTH_LEGEND_CHANCE : D.DEPTH_RARE_CHANCE; return w0(o); }; }

/* ================= the page: ways of working, the spot's line, orders; each shows once its level is reached ================= */
const KIND_LABEL = { method: 'Method', commission: 'Orders', legend: 'Legendary find', byproduct: 'By-products', finds99: 'At 99', have: 'In the game' };
DQ.depthKindLabel = KIND_LABEL;
/* the heaviest one you've had, on its field guide page */
UI.heaviestHtml = (kind, id) => { const b = S() && Z().best[kind + ':' + id]; return b && b.kg ? `<p class="gp-kg">Your heaviest: <b>${kgTxt(b.kg)}</b></p>` : ''; };
const dateTxt = t => { try { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
const condWord = c => D.DEPTH_COND_WORD[c] || c;
/* the condition's own name, for the chip's sentence ("Best time: Dawn"; owner, 12 Dec 2026) */
const COND_NAME = { rain: 'Rain', mist: 'Mist', snow: 'Snow', cloud: 'Cloud', clear: 'Clear skies', dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' };
/* Show, don't explain (owner, 29 Nov 2026): each mechanic is a small picture with a few words; the detail lives in its
   passive tooltip. The next mechanic within reach shows as a dim, locked slot with its level. */
/* the one line on a way of working: what it gives and what it costs, in plain words (the tooltip has the numbers) */
const methodStat = (sk, m) => m.id === 'standard' ? 'Quickest to level' : `${m.goods ? `${Math.round(m.goods * 100)}% more ${words(sk)[0]}` : findsPhrase(sk)}, less XP`;
const methodTip = (sk, m) => m.id === 'standard' ? 'The usual way, and the quickest to level' : `${m.name}: ${DQ.statSay ? DQ.statSay(DQ.depthMethodWords(sk, m).join(', '), sk) : DQ.depthMethodWords(sk, m).join(', ')}. ${m.note}`;
const METHOD_ART = {
  nets: 'fish', harpoon: 'ranged', coppice: 'woodcutting', oldgrowth: 'woodcutting', prospect: 'lens', shoring: 'shield',
  distraction: 'coin', disguise: 'cloak', rotation: 'farming', cloches: 'plant', fresh: 'paw', blind: 'hunting',
  simmer: 'cooking', preserve: 'jar', temper: 'hammer', batch: 'smithing', careful: 'crafting', quick: 'clock',
  seasoned: 'woodcutting', rough: 'carpentry', cold: 'snow', distil: 'herbalism', slow_ink: 'book', runeburn: 'rune',
  cargo: 'chest', stars: 'star', digs: 'mining', paths: 'pin'
};
const methodIcon = m => m.id === 'standard' ? ico('check') : DQ.artImage('icon', METHOD_ART[m.id], 16) || ico('crafting');
/* the next step a skill will open, for its dim slot */
const nextStep = sk => { const L = lvl(sk); return (D.DEPTH_REWARDS[sk] || []).find(x => x.kind !== 'have' && x.lvl > L) || null; };
/* the ways of working: a labelled dropdown once there are two or more (js/dropdown.js); before that, the dim slot of the first */
const methodsHtml = sk => { const all = methodsOf(sk); if (!all.length) return ''; const open = all.filter(m => DQ.depthMethodOpen(sk, m)), nx = nextStep(sk);
  const soon = nx && nx.kind === 'method' ? nx : null; /* no lone locked slot beside the task before any method opens (Keep it short, 6 Dec 2026) */ if (!open.length) return '';
  const cur = DQ.depthMethod(sk), list = open.length ? [STD, ...open] : [];
  /* the farm's method is a secondary choice beside its fields, so it always takes the dropdown */
  /* one labelled dropdown per choice category with several options (owner, 29 Nov 2026), in every skill alike */
  if (list.length > 1 && UI.dropdown) return `<div class="dp-methods" data-dpk="methods">${UI.dropdown({ id: 'method-' + sk, label: 'Method', value: cur.id, act: { do: 'depthmethod', a: sk },
    options: [...list.map(m => ({ value: m.id, label: m.name, icon: methodIcon(m), note: methodStat(sk, m), tip: methodTip(sk, m) })), ...(soon ? [{ value: 'soon', locked: true, lvl: soon.lvl }] : [])] })}</div>`;
  const b = m => `<button class="btn sm dp-m ${cur.id === m.id ? 'on' : ''}" data-dpk="method:${m.id}" data-do="depthmethod" data-a="${sk}" data-b="${m.id}" aria-pressed="${cur.id === m.id}" data-tip="text:${esc(methodTip(sk, m))}">${methodIcon(m)}<span><b>${esc(m.name)}</b><small>${esc(methodStat(sk, m))}</small></span></button>`;
  return `<div class="dp-methods" role="group" aria-label="Method">${list.map(b).join('')}</div>`; };
/* weather and hour pictures: drawn by hand at 32 x 32 (js/hand_places_4.js, H.CONDS); what follows is for when that file is absent */
const CONDPIC = {};
/* k > 1: drawn at k times the detail for a box that shows it at k x (A.fineUrl) */
const condPic = (c, k = 1) => { const A = DQ.pixelArt; if (!A || !A.url || !A.Spr) return ''; const H = A.HANDMADE, hand = H && H.CONDS && H.CONDS[c];
  if (hand) { const f = () => H.sprOf(hand(), 16, 16); return k > 1 && A.fineUrl ? A.fineUrl('depthcond:' + c, k, f) : A.url('depthcond:' + c, f); }
  return (k > 1 && A.fineUrl ? (f => A.fineUrl('depthcond:' + c, k, f)) : (f => A.url('depthcond:' + c, f)))(() => { const s = A.Spr(16, 16), R = A.ramp;
  const sun = R('#f2c040'), cloud = R('#c8d4e0'), dark = R('#7c8ca4'), moon = R('#e8e2c0'), drop = R('#5aa0e0'), snow = R('#f4f8ff'), mist = R('#b8c4cc'), dawn = R('#f0a070'), dusk = R('#e07050'), land = R('#5a6a4a');
  const cl = (x, y, r) => { s.ell(x, y + 1, 3.5, 2.2, r); s.ell(x + 3, y, 3, 2.6, r); s.ell(x + 5.5, y + 1.5, 2.5, 1.8, r); };
  if (c === 'day' || c === 'clear') { s.ell(8, 8, 4, 4, sun); if (c === 'clear') for (const [x, y] of [[8, 1], [8, 15], [1, 8], [15, 8], [3, 3], [13, 3], [3, 13], [13, 13]]) s.dot(x, y, sun); }
  else if (c === 'dawn' || c === 'dusk') { s.ell(8, 11, 5, 5, c === 'dawn' ? dawn : dusk); s.rect(1, 11, 14, 4, land); for (const x of [2, 6, 10, 14]) s.dot(x, 4, c === 'dawn' ? dawn : dusk); }
  else if (c === 'night') { s.ell(7, 8, 5, 5, moon); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x - 10) * (x - 10) + (y - 6) * (y - 6) < 18) s.erase(x, y); s.dot(13, 3, moon); s.dot(12, 12, moon); }
  else if (c === 'rain') { cl(3, 4, dark); for (const [x, y] of [[4, 10], [7, 12], [10, 10], [5, 14], [11, 14]]) { s.dot(x, y, drop); s.dot(x, y + 1, drop); } }
  else if (c === 'snow') { for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) s.line(8 - 5 * dx, 8 - 5 * dy, 8 + 5 * dx, 8 + 5 * dy, snow); }
  else if (c === 'mist') { for (const y of [4, 8, 12]) for (let x = 1; x < 15; x++) s.dot(x, y + (x % 4 < 2 ? 0 : 1), mist); }
  else if (c === 'cloud') { cl(2, 6, cloud); }
  else if (c === 'scale') { const br = R('#c89a40'); s.line(8, 2, 8, 13, br); s.line(2, 5, 14, 5, br); s.line(2, 5, 1, 9, br); s.line(2, 5, 4, 9, br); s.line(14, 5, 12, 9, br); s.line(14, 5, 15, 9, br); s.rect(1, 9, 4, 1, br); s.rect(12, 9, 4, 1, br); s.rect(5, 13, 7, 2, br); }
  else if (c === 'eye') { s.ell(8, 8, 6.5, 4, R('#f0ece0'), { flat: true }); s.ell(8, 8, 2.6, 2.6, R('#5a8ac8')); s.dot(8, 8, R('#1a1a28')); s.dot(7, 7, R('#ffffff')); }
  else if (c === 'soil') { s.ell(8, 12, 6.5, 3, R('#6a4428')); s.line(8, 10, 8, 5, R('#5aa040')); s.ell(6, 5, 2, 1.2, R('#6ac050')); s.ell(10, 4, 2, 1.2, R('#6ac050')); }
  return s; }); };
const condImg = (c, size = 32) => { const u = condPic(c, size % 16 === 0 ? Math.max(1, size / 16) : 1); return u ? `<img class="px dp-cpic" src="${u}" width="${size}" height="${size}" alt="">` : ico(c === 'night' || c === 'dusk' ? 'moon' : 'sun'); };
UI.depthPic = condImg;
/* the weather or hour a spot's legend waits for: its picture, lit when it matches now; the reasons in the tooltip */
const condHtml = key => { const sk = skillOfKey(key), c = condOf(key), L = (CFG[sk] || {}).legend; if (!c || !L || !reached(sk, 'legend') || Z().found[L.id]) return '';
  const n = DQ.depthNow(), on = condOn(key), isW = WEATHER.includes(c);
  const off = isW && weatherOff() && c !== 'clear' ? ' Weather is off in Settings.' : !isW && alwaysDay() && c !== 'day' ? ' Always daytime is on in Settings.' : '';
  return `<span class="dp-chip dp-cond ${on ? 'on' : ''}" data-dpk="cond" data-tip="text:${esc(`The legendary find only turns up ${condWord(c)}. It is ${NOW_WORD[isW ? n.weather : n.phase] || ''} now.${off}`)}"><span class="dp-text">Legend turns up: <b>${esc(COND_NAME[c] || c)}</b></span>${on ? '<i class="dp-on">now ✓</i>' : ''}${condImg(c)}</span>`; };
/* what a spot hides: its rare thing (a silhouette until found), the legend, its by-product */
const itemPic = (id, dim) => `<span class="activity-item-art dp-ipic ${dim ? 'blackout' : ''}" style="--art-size:32px">${DQ.itemIco ? DQ.itemIco(D.ITEMS[id]).replace(/data-tip="[^"]*"/, '').replace(/ alt="[^"]*"/, dim ? ' alt=""' : '$&') : ''}</span>`; /* a silhouette is never named, alt text included */
/* a rare find's own chance here, and what makes it likelier (walks in its town, js/ruins.js's lookouts) */
const rareSay = key => { const x = DQ.chartMult(key), t = spotTownOf(key), why = [DQ.chartOn(t) ? 'all your walks there' : '', DQ.lookoutAt(t) ? 'a lookout' : ''].filter(Boolean);
  return `${Math.round(D.DEPTH_RARE_CHANCE * x * 1e5) / 1e3}% a try${x > 1 && why.length ? `, more than usual because of ${why.join(' and ')}` : ''}`; };
const findsHtml = key => { const sk = skillOfKey(key), rid = rareOfKey[key], z = Z(), bits = [], maker = key.startsWith('recipe:');
  if (rid) { const f = z.found[rid]; bits.push(f ? `<span class="dp-chip dp-rare got" data-dpk="rare" data-tip="text:${esc(nm(rid))}, found ${esc(dateTxt(f.t))}${z.donated[rid] ? ', in the museum' : ''}"><span class="dp-text">Rare find: <b>${esc(nm(rid))}</b></span>${itemPic(rid)}${z.donated[rid] ? ico('museum') : ''}</span>`
    : `<span class="dp-chip dp-rare" data-dpk="rare" data-tip="text:Something rare hides here. Chance of finding it: about ${rareSay(key)}."><span class="dp-text">Rare find: <b>???</b></span>${itemPic(rid, true)}</span>`); }
  if (SPOT[key] && SPOT[key].kind === 'survey') { const t = SPOT[key].id, n = DQ.chartObs(t), on = n >= D.CHART_ODDS.at, tn = esc((D.TOWN[t] || {}).name || t);
    bits.push(`<span class="dp-chip dp-chart ${on ? 'on' : ''}" data-dpk="chart" data-tip="text:${on ? `You know ${tn} so well that rare finds anywhere there turn up twice as often.` : `Go on ${D.CHART_ODDS.at} walks round ${tn} and rare finds anywhere there turn up twice as often.`}"><span class="dp-text">${on ? `Chart: <b>rare finds ×2</b>` : `Chart: <b class="mono">${Math.min(n, D.CHART_ODDS.at)} / ${D.CHART_ODDS.at}</b>`}</span>${ico('map')}</span>`); }
  const L = (CFG[sk] || {}).legend; if (L && reached(sk, 'legend') && (SPOT[key] || maker)) { const got = !!z.found[L.id], ok = DQ.depthLegendOk(sk, key), m = methodsOf(sk).find(x => x.id === L.method);
    bits.push(`<span class="dp-chip dp-leg ${got ? 'got' : ok ? 'on' : ''}" data-dpk="legend" data-tip="text:${got ? esc(L.name) + ', found' : `A legendary find hides here. It needs ${esc(m ? m.name : 'the right way of working')}, in the right weather or hour${lvl(sk) >= 99 ? ', and at 99 it is twice as likely' : ''}. ${DQ.depthLegendTries(sk).toLocaleString('en-GB')} of ${D.DEPTH_LEGEND_GUARANTEE.toLocaleString('en-GB')} tries; the last one is certain.`}">${got ? itemPic(L.id) : ico('star')}<b>Legend${got ? '' : ` ${DQ.depthLegendTries(sk).toLocaleString('en-GB')}/${D.DEPTH_LEGEND_GUARANTEE.toLocaleString('en-GB')}`}</b></span>`); }
  const by = (CFG[sk] || {}).by; if (by && reached(sk, 'byproduct') && byproductSpot(SPOT[key])) bits.push(`<span class="dp-chip dp-by" data-dpk="by" data-tip="text:Sometimes you also get ${esc(by.map(id => nm(id).toLowerCase()).join(' or '))} here">${by.map(id => itemPic(id)).join('')}</span>`);
  return bits.join(''); };
/* the Notice board's Wanted tab (js/notice_board.js): the styles whose bounties are open */
DQ.depthOrderSkills = () => Object.keys(STYLE_SK).filter(sk => D.SK[sk] && reached(sk, 'commission'));
DQ.depthOrderStyle = sk => !!STYLE_SK[sk];
/* a page keeps one quiet line for its bounty, or for a note on the board that wants its work (js/notice_board.js) */
const orderLine = sk => { if (!UI.boardLine) return ''; const l = STYLE_SK[sk] ? (DQ.depthOrder(sk) ? UI.boardLine('wanted', sk) : '') : DQ.orderFor(sk) ? UI.boardLine('orders', sk) : ''; return l ? `<div class="dp-order-line" data-dpk="order">${l}</div>` : ''; };
/* a bounty in words for the board's card: who asks, and for what */
DQ.depthOrderInfo = sk => { const o = DQ.depthOrder(sk); if (!o) return null; const m = D.MON[o.mon];
  const name = (DQ.monName ? DQ.monName(m) : m.name).toLowerCase(), what = `${o.n} ${DQ.countName ? DQ.countName(o.n, name) : name} beaten with ${({ melee: 'a melee weapon', ranged: 'a bow, crossbow or knives', magic: 'a staff or wand' })[sk]}`;
  return { o, what, have: DQ.depthOrderProgress(sk, o), ready: DQ.depthOrderProgress(sk, o) >= o.n, wait: DQ.depthOrderWait(sk), mon: m, swapEvery: ORDER_WAIT / MIN, waitTxt: waitTxt(DQ.depthOrderWait(sk)) }; };
/* the swap's countdown: minutes, then seconds in the last minute */
const waitTxt = ms => ms >= MIN ? `${Math.ceil(ms / MIN)}m` : `${Math.max(1, Math.ceil(ms / 1000))}s`;
/* the parts that change while you watch (the hour, an order's count) */
const liveHtml = (sk, key) => `${key ? condHtml(key) : ''}${STYLE_SK[sk] ? '' : orderLine(sk)}`;
/* Cooking's seasoning: its own choice, separate from the method */
const seasonHtml = sk => { if (sk !== 'cooking' || !DQ.skillUnlocked('cooking') || !UI.dropdown) return ''; const cur = season();
  return `<div class="dp-methods dp-season" data-dpk="season">${UI.dropdown({ id: 'season-cooking', label: 'Seasoning', value: (D.DEPTH_SEASONING.find(x => x.id === Z().season && seasoningOpen(x.id)) || cur).id, act: { do: 'depthseason', a: 'cooking' },
    options: D.DEPTH_SEASONING.filter(x => seasoningOpen(x.id)).map(x => ({ value: x.id, label: x.name, icon: DQ.artImage('icon', 'season_' + (x.id === 'plain' ? 'salt' : x.id), 16), note: x.uses && !seasonHeld(x) ? 'No ground pepper: cooks plain' : x.note, tip: x.id === 'herbs' ? 'Herbs: the food you eat heals 3% more; cooking is 10% slower' : x.id === 'pepper' ? `Pepper: Cooking XP +8%, using one ground pepper a dish. You have ${DQ.have('ground_pepper')}; with none, dishes cook plain.` : 'Plain: salt only, with standard Cooking XP and burn chance' })) })}</div>`; };
/* Farming's compost: a button with what it uses, and the soil shown on each plot */
const compostHtml = sk => { if (sk !== 'farming' || !DQ.skillUnlocked('farming')) return ''; const cost = DQ.depthCompostCost(), full = ((S().farm || {}).plots || []).every((p, i) => soilOf(i) >= soilLimit());
  return `<button class="btn sm dp-compost" data-dpk="soil" data-do="depthcompost" ${cost && !full ? '' : 'disabled'} data-tip="text:${esc(full ? 'Every plot’s soil is as rich as it gets.' : cost ? `Dig compost into your poorest plot (uses ${cost.old_bone ? 'an old bone' : 'two burnt dishes'}). Rich soil gives extra crops at harvest.` : 'Compost needs two burnt dishes or an old bone.')}">${condImg('soil')}<span><b>Compost</b><small>${fmt(DQ.have('burnt'))} burnt dishes, ${fmt(DQ.have('old_bone'))} old bones</small></span></button>`; };
UI.depthBlock = (sk, key, o = {}) => { if (!D.DEPTH[sk] || (DQ.skillUnlocked && !DQ.skillUnlocked(sk))) return '';
  const meth = methodsHtml(sk) + seasonHtml(sk) + compostHtml(sk), finds = key ? findsHtml(key) : '', live = liveHtml(sk, key);
  if (o.part === 'choices') return meth;
  if (o.part === 'notes' ? !finds && !live : !meth && !finds && !live) return '';
  const keyArg = esc((key || '').replace(/:/g, '|'));
  return `<div class="depth ${o.cls || ''}" data-skill="${sk}">${o.part === 'notes' ? '' : meth}<div class="dp-row">${finds}<span class="dp-live" data-b="depthlive:${sk}:${keyArg}">${live}</span></div></div>`; };
UI.B = UI.B || {};
UI.B.depthlive = (el, sk, k) => { const key = k ? k.replace(/\|/g, ':') : null, h = liveHtml(sk, key); if (el.dataset.sig !== h) { el.dataset.sig = h; el.innerHTML = h; } };
/* a level-up that opens a mechanic: it arrives with the game's unlock moment (js/unlock_moment.js) */
let dpSeen = { page: null, keys: new Set() };
const unlockMoment = () => { try { if (typeof document === 'undefined') return; const page = UI.view, keys = new Set([...document.querySelectorAll('#view :is(.depth,.activity-preparation) [data-dpk]')].map(e => e.dataset.dpk));
    if (page === dpSeen.page) { const fresh = [...keys].filter(k => !dpSeen.keys.has(k)); if (fresh.length) { requestAnimationFrame(() => { for (const k of fresh) { const e = document.querySelector(`#view :is(.depth,.activity-preparation) [data-dpk="${k}"]`); if (!e) continue; e.classList.remove('just-unlocked'); void e.offsetWidth; e.classList.add('just-unlocked'); setTimeout(() => e.isConnected && e.classList.remove('just-unlocked'), 2400); } }); DQ.sfx && DQ.sfx('unlock'); } }
    dpSeen = { page, keys }; } catch (e) {} };
DQ.depthUnlockMoment = unlockMoment;
UI.DO = UI.DO || {};
const rerender = () => { if (UI.render) UI.render(false); };
UI.DO.depthmethod = (sk, id) => { if (!D.DEPTH_METHODS[sk]) return; const m = id === 'standard' ? STD : methodsOf(sk).find(x => x.id === id); if (!m || !DQ.depthMethodOpen(sk, m)) return; Z().method[sk] = m.id;
  if (DQ.act && DQ.actDur) DQ.act.dur = DQ.actDur(DQ.act); DQ.sfx && DQ.sfx('tab'); DQ.save && DQ.save(); rerender(); };
UI.DO.depthseason = (sk, id) => { if (!D.DEPTH_SEASONING.some(x => x.id === id && seasoningOpen(id)) || !DQ.skillUnlocked('cooking')) return; Z().season = id; DQ.fxDirty && DQ.fxDirty(); { const se = D.DEPTH_SEASONING.find(x => x.id === id); if (se && !seasonHeld(se)) DQ.toast && DQ.toast('No ground pepper yet, so dishes cook plain. Grind some at the farm’s processing bench.'); } if (DQ.act && DQ.actDur) DQ.act.dur = DQ.actDur(DQ.act); DQ.sfx && DQ.sfx('tab'); DQ.save && DQ.save(); rerender(); };
UI.DO.depthcompost = () => { if (DQ.depthCompost() !== false) { DQ.sfx && DQ.sfx('wood'); rerender(); } };
UI.DO.depthdeliver = sk => { if (DQ.depthDeliver(sk)) rerender(); };
UI.DO.depthneworder = sk => { if (DQ.depthNewOrder(sk)) rerender(); };
UI.DO.depthdonate = id => { if (DQ.depthDonate(id)) { DQ.toast && DQ.toast(`${nm(id)} is in the museum now.`); DQ.sfx && DQ.sfx('perk'); if (UI.render) UI.render(false); } };

/* into each activity page: the skill's open mechanics and, for the chosen spot, its line */
const PAGE_KIND = { fish: 1, wood: 1, mine: 1, thieve: 1, hunt: 1, sail: 1, recipe: 1, capture: 1, train: 1, drill: 1, alch: 1 };
UI.activityPreparation = (sk, kind, choice) => {
  const key = PAGE_KIND[kind] && DQ.depthKey({ kind, id: choice.id });
  const methods = sk === 'magic' && kind !== 'alch' || sk === 'farming' && kind === 'recipe' ? '' : UI.depthBlock(key && skillOfKey(key) || sk, key, { part: 'choices' });
  const controls = (choice.preparation || '') + methods + (UI.skillFirstAction?.(sk, kind, choice) || '');
  return controls ? `<div class="activity-preparation" aria-label="Activity preparation">${controls}</div>` : '';
};
if (UI.taskPanel) { const tp0 = UI.taskPanel; UI.taskPanel = (key, title, kind, choices, verb) => { const h = tp0(key, title, kind, choices, verb); if (!PAGE_KIND[kind]) return h;
  try { const id = UI.taskChoice && UI.taskChoice[key], c = (choices || []).find(x => x.id === id), dk = id != null ? DQ.depthKey({ kind, id }) : null;
    const sk = (dk && skillOfKey(dk)) || (D.SK[key] && D.DEPTH[key] ? key : null); if (!sk || !D.DEPTH[sk]) return h;
    const block = UI.depthBlock(sk, c && !c.locked ? dk : null, { cls: 'beside', part: 'notes' });
    /* beside the thing you picked, under its own numbers (owner, 22 Dec 2026): the list stays a list */
    const list = h.indexOf('<section class="panel activity-choices">'), at = h.lastIndexOf('</div></section>', list < 0 ? h.length : list); if (at < 0) return h;
    return h.slice(0, at) + block + h.slice(at); } catch (e) { return h; } }; }
/* pages that open with the skill's own header: Scholarship, Melee, Ranged and Magic */
const HERO_SKILLS = new Set(['research', 'melee', 'ranged', 'magic']);
/* a "Next · Lv N" chip that names nothing (the next unlock is still locked content) is left out (owner, 29 Nov 2026) */
if (UI.goalLine) { const g0 = UI.goalLine; UI.goalLine = sk => { const nx = UI.nextUnlock && UI.nextUnlock(sk); return nx && UI.unlockShort && !UI.unlockShort(nx) ? '' : g0(sk); }; }
if (UI.skillHero) { const sh0 = UI.skillHero; UI.skillHero = (sk, extra = '') => { let h = sh0(sk, extra).replace(/<button class="sh-next-btn"[^>]*><span class="sh-next-k">Next at Lv \d+<\/span><\/button>/, ''); if (!HERO_SKILLS.has(sk) || !D.DEPTH[sk]) return h; const i = h.lastIndexOf('</section>'); return i < 0 ? h : h.slice(0, i) + (UI.styleBountyLine ? UI.styleBountyLine(sk) : '') + UI.depthBlock(sk, null, { cls: 'in-hero', part: UI.inStylePractice?.(sk) ? 'notes' : null }) + h.slice(i); }; }
/* the farm: the seed you have chosen is the spot */
const farmKey = () => { const F = S().farm || {}, c = (UI.seed && D.CROP[UI.seed]) ? UI.seed : D.CROP[F.next] ? F.next : D.CROP[F.last] ? F.last : null; return c ? 'crop:' + c : null; };
if (UI.V && UI.V.farming) { const f0 = UI.V.farming; UI.V.farming = (...a) => { const h = f0(...a); if (!DQ.skillUnlocked || !DQ.skillUnlocked('farming')) return h; const at = h.indexOf('<div class="estate-actions">'); if (at < 0) return h; return h.slice(0, at) + `<div class="dp-farm">${UI.depthBlock('farming', farmKey(), { cls: 'in-farm' })}${UI.skillFirstAction?.('farming', 'crop', {}) || ''}</div>` + h.slice(at); }; }
/* the style bounty is one quiet line in the style page's header beside its seal (owner, 21 Dec 2026: "Drop the tab, line
   in header"); it opens its card on the Notice board, where it is taken and handed in */
const SEAL = { melee: '#b5453a', ranged: '#4f8a3f', magic: '#3e5a73' };
UI.styleBountyOpen = sk => !!SEAL[sk] && reached(sk, 'commission');
UI.styleBountyLine = sk => { if (!UI.styleBountyOpen(sk) || !DQ.depthOrder(sk) || !UI.boardLine) return ''; const l = UI.boardLine('wanted', sk); return l ? `<div class="style-bounty" style="--seal:${SEAL[sk]}"><span class="sb-seal" aria-hidden="true" data-tip="text:${esc(D.SK[sk].name)} bounty: only wins with ${({ melee: 'a melee weapon', ranged: 'a bow, crossbow or knives', magic: 'a staff or wand' })[sk]} count">${esc(D.SK[sk].name[0])}</span>${l}</div>` : ''; };
/* the farm: on desktop the block moves under the fields, leaving the seed column and the farm scene their room */
const soilPips = () => { try { if (UI.view !== 'farming' || !DQ.skillUnlocked('farming')) return; for (const el of document.querySelectorAll('#view .plot[data-i]')) { const i = +el.dataset.i, v = soilOf(i); el.querySelector('.dp-soilpips')?.remove();
    el.insertAdjacentHTML('beforeend', `<span class="dp-soilpips" data-tip="text:${v ? `Rich soil: ${v} extra crop${v > 1 ? 's' : ''} at the next harvest` : 'Plain soil'}" aria-label="Soil ${v} of ${SOIL_MAX}">${[0, 1, 2].map(k => `<i class="${k < v ? 'on' : ''}"></i>`).join('')}</span>`); } } catch (e) {} };
const farmPlace = () => { try { if (UI.view !== 'farming' || typeof document === 'undefined') return; const f = document.querySelector('#view .dp-farm'), land = document.querySelector('#view .estate-land'); if (f && land && f.parentElement !== land) land.appendChild(f); } catch (e) {} };
if (UI.render) { const r0 = UI.render; UI.render = function (...a) { const r = r0.apply(this, a); farmPlace(); soilPips(); unlockMoment(); return r; }; }

/* the backpack: a rare thing can go to the museum */
if (DQ.openButtons) { const ob0 = DQ.openButtons; DQ.openButtons = (id, n, from, small) => { const h = ob0(id, n, from, small); if (!D.DEPTH_RARE[id]) return h;
  return h + (Z().donated[id] ? `<span class="keepsake-note">${ico('museum')} In the museum</span>` : `<button class="btn ${small ? 'sm ' : ''}primary" data-do="depthdonate" data-a="${id}">Donate to the museum</button>`); }; }
/* how to get it and where it goes (js/item_navigation.js): a rare thing comes from its skill and goes to the museum */
if (DQ.itemNavigation) { const n0 = DQ.itemNavigation; DQ.itemNavigation = id => { const r = n0(id), d = D.DEPTH_RARE[id], it = D.ITEMS[id];
  const push = (list, key, page, label, pic) => { if (list && !list.some(x => x.key === key)) list.push({ key, page, kind: 'page', target: page, label, pic }); };
  if (d) { const sk = d.skill, page = (D.SK[sk] || {}).page || sk; push(r.get, 'depth:' + sk, page, `${d.legend ? 'A legendary find' : 'A rare find'} in ${D.DEPTH_SKILL_NAME(sk)}`, UI.activityIcon ? UI.activityIcon(page) : ico(sk)); const mu = (r.use || []).find(x => x.page === 'museum'); if (mu) { mu.pic = ico('museum'); mu.label = 'Donate to the museum'; } else push(r.use, 'museum', 'museum', 'Donate to the museum', ico('museum')); }
  else if (it && it.depthBy) { const sk = it.depthBy, page = (D.SK[sk] || {}).page || sk; push(r.get, 'depth:' + sk, page, `A by-product of ${D.DEPTH_SKILL_NAME(sk)} from level 50 spots`, UI.activityIcon ? UI.activityIcon(page) : ico(sk)); }
  return r; }; }
/* why you need it (js/item_uses.js): rare things go to the museum; by-products feed their recipe */
if (DQ.usesOf) { const u0 = DQ.usesOf; DQ.usesOf = id => { const out = u0(id);
  if (D.DEPTH_RARE[id]) out.unshift({ k: 'museum', text: Z().donated[id] ? 'Already in the museum’s Lucky finds wing. Spares can only be sold' : 'Donate it to the museum’s Lucky finds wing', go: { do: 'go', a: 'museum', label: 'Museum' } });
  else if (D.ITEMS[id] && D.ITEMS[id].depthBy && !out.some(x => x.k === 'recipe')) { const r = Object.values(D.RECIPES).find(r => r.depthBy && r.in[id]); if (r) out.push({ k: 'recipe', text: `${D.DEPTH_SKILL_NAME(r.skill)} ${r.lvl}: ${r.name}`, go: { do: 'go', a: (D.SK[r.skill] || {}).page || r.skill, label: D.DEPTH_SKILL_NAME(r.skill) } }); }
  return out.slice(0, 3); }; }

/* ================= art: every rare thing drawn from its spot's own picture, 16 x 16 ================= */
/* A treatment keeps the base drawing's shape and shading order and recasts it in a new material (gold, petrified
   stone, a starlit geode, sea pearl, an old fossil), with its own outline and added glints; hunting animals and
   thieving marks become a golden head on a plaque and a cameo. All drawn in code, deterministic and cached. */
const A = DQ.pixelArt;
if (A && A.itemSprite && A.Spr && A.ramp) {
  const { Spr, ramp } = A;
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = h => { const [r, g, b] = hx(h); return .299 * r + .587 * g + .114 * b; };
  const W = 16, idx = (x, y) => y * W + x, inb = (x, y) => x >= 0 && y >= 0 && x < W && y < W;
  const sprOf = arr => { const sp = Spr(W, W); arr.forEach((v, i) => { if (v) sp.fix(i % W, (i / W) | 0, v); }); sp.render = () => arr.slice(); return sp; };
  /* recast filled pixels by brightness onto a ramp; edge pixels take the ramp's outline */
  const recast = (src, R, o = {}) => { const out = new Array(W * W).fill(null), ls = []; src.forEach((v, i) => { if (v) ls.push(lum(v)); });
    if (!ls.length) return out; const lo = Math.min(...ls), hi = Math.max(...ls), span = Math.max(1, hi - lo);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const v = src[idx(x, y)]; if (!v) continue;
      const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !inb(x + a, y + b) || !src[idx(x + a, y + b)]);
      const t = (lum(v) - lo) / span; out[idx(x, y)] = edge && t < .55 ? R.out : t < .22 ? R.lo : t < .5 ? R.base : t < .8 ? R.hi : R.gl; }
    return out; };
  /* a small four-point sparkle on empty pixels (never over the drawing) */
  const sparkle = (out, x, y, c, arm) => { const put = (X, Y, col) => { if (inb(X, Y) && !out[idx(X, Y)]) out[idx(X, Y)] = col; };
    put(x, y, '#fffbe8'); if (arm) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a, y + b, c); };
  /* glints sit close to the drawing (two pixels off it), in its upper part where the light comes from */
  const glints = (out, seed, c, n = 2) => { const spots = [], filled = (x, y) => inb(x, y) && out[idx(x, y)];
    for (let y = 1; y < 11; y++) for (let x = 1; x < W - 1; x++) { if (out[idx(x, y)]) continue; const touch = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => filled(x + a, y + b)); let close = false;
      for (let b = -2; b <= 2 && !close; b++) for (let a = -2; a <= 2; a++) if (filled(x + a, y + b)) { close = true; break; } if (!touch && close) spots.push([x, y]); }
    for (let i = 0; i < n && spots.length; i++) { const k = (seed >> (i * 5)) % spots.length, [x, y] = spots.splice(k, 1)[0]; sparkle(out, x, y, c, i === 0); } return out; };
  /* stars inside the drawing: single bright pixels on its lighter part */
  const innerStars = (out, seed, n, c) => { const inside = []; for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { const v = out[idx(x, y)]; if (v && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => out[idx(x + a, y + b)])) inside.push([x, y]); }
    for (let i = 0; i < n && inside.length; i++) { const k = ((seed >> (i * 4)) + i * 7) % inside.length, [x, y] = inside.splice(k, 1)[0]; out[idx(x, y)] = c; } return out; };
  const R = { gold: ramp('#e2a92a', { hi: .42, gl: .74 }), crop: ramp('#f0c23a', { hi: .4, gl: .72 }), stone: ramp('#8c8274'), amber: ramp('#e08a1e'), star: ramp('#3d4fb8', { hi: .3, gl: .6 }),
    pearl: ramp('#b8d4dc', { hi: .45, gl: .8 }), fossil: ramp('#b49468'), plaque: ramp('#7a4a2a'), cameo: ramp('#f2e2c6', { hi: .5 }), frame: ramp('#d6a032', { hi: .4, gl: .7 }) };
  const CAMEO_BG = ['#7a3a3a', '#2e4e7a', '#2e6a4a', '#5a3a7a', '#7a5a2a'];
  /* a creature's head and shoulders, from the top of its 32 x 32 drawing, at half size: each 2 x 2 block takes its
     most common colour, so the whole head reads in a few pixels (a portrait, not the sprite shrunk on screen) */
  const headOf = (id, w, h) => { let src = null; try { const sp = A.creatureSprite && A.creatureSprite(id); src = sp && sp.render(); } catch (e) {} if (!src) return null;
    const S2 = 32, k = 2; let top = S2, l = S2, r = -1; for (let i = 0; i < S2 * S2; i++) if (src[i]) { top = Math.min(top, (i / S2) | 0); }
    for (let y = top; y < Math.min(S2, top + h * k); y++) for (let x = 0; x < S2; x++) if (src[y * S2 + x]) { l = Math.min(l, x); r = Math.max(r, x); }
    const cx = Math.round((l + r) / 2), x0 = Math.max(0, Math.min(S2 - w * k, cx - w)), out = [];
    for (let by = 0; by < h; by++) for (let bx = 0; bx < w; bx++) { const n = new Map(); for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const Y = top + by * k + j, X = x0 + bx * k + i; const v = Y < S2 && X < S2 ? src[Y * S2 + X] : null; if (v) n.set(v, (n.get(v) || 0) + 1); }
      let best = null, bn = 0, tot = 0; for (const [c, q] of n) { tot += q; if (q > bn || (q === bn && lum(c) > lum(best))) { best = c; bn = q; } } out.push(tot >= 2 ? best : null); }
    return out; };
  const baseArr = id => { try { const sp = A.itemSprite(id); return sp ? sp.render().slice(0, W * W) : null; } catch (e) { return null; } };
  const VOYAGE_BASE = { gull_rock: 'feather', kelp_isle: 'raw_mackerel', smugglers_cay: 'coin_pouch', amber_shoals: 'ore_amber', coral_reach: 'gem_emerald', spice_atoll: 'seed_goldleaf', storm_spire: 'raw_stormray', sunken_crown: 'treasure_chest', worlds_edge: 'ore_astralite', reed_inlet: 'log_birch', cloud_shoal: 'ore_moonstone' };
  const draw = {
    fish: (s, sd) => glints(recast(baseArr(s.item), R.gold), sd, R.gold.gl, 2),
    crop: (s, sd) => glints(recast(baseArr(s.item), R.crop), sd, R.crop.gl, 3),
    wood: (s, sd) => { const out = recast(baseArr(s.item), R.stone); innerStars(out, sd, 3, R.amber.hi); return glints(out, sd, R.amber.gl, 1); },
    mine: (s, sd) => { const out = recast(baseArr(s.item), R.star); innerStars(out, sd, 4, '#fff4c0'); return glints(out, sd >> 3, '#bcd0ff', 1); },
    sail: (s, sd) => { const b = baseArr(VOYAGE_BASE[s.id] || 'feather'); const out = recast(b, R.pearl); innerStars(out, sd, 2, '#ffd0e0'); return glints(out, sd, R.gold.gl, 2); },
    survey: (s, sd) => { const out = recast(baseArr(s.item), R.fossil);
      /* an ammonite: a small gold spiral pressed into the middle */
      const sp = [[0, 0], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [2, -1], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [-1, 2]];
      let cx = 7, cy = 7, best = -1; for (let y = 4; y < 11; y++) for (let x = 4; x < 11; x++) { let n = 0; for (const [a, b] of sp) if (out[idx(x + a, y + b)]) n++; if (n > best) { best = n; cx = x; cy = y; } }
      sp.forEach(([a, b], i) => { if (out[idx(cx + a, cy + b)]) out[idx(cx + a, cy + b)] = i < 4 ? R.gold.hi : i % 2 ? R.gold.base : R.gold.lo; }); return glints(out, sd, R.fossil.gl, 1); },
    hunt: (s, sd) => { const out = new Array(W * W).fill(null), head = headOf(s.id, 12, 11);
      /* the plaque: a shield of dark wood under the head */
      for (let y = 9; y < 16; y++) { const half = y < 13 ? 5 : 5 - (y - 12); for (let x = 8 - half; x < 8 + half; x++) out[idx(x, y)] = x === 8 - half || x === 7 + half || y === 15 ? R.plaque.out : y === 9 ? R.plaque.hi : (x + y) % 4 === 0 ? R.plaque.lo : R.plaque.base; }
      if (head) { const g = new Array(W * W).fill(null); for (let y = 0; y < 11; y++) for (let x = 0; x < 12; x++) g[idx(x + 2, y)] = head[y * 12 + x]; const gold = recast(g, R.gold); gold.forEach((v, i) => { if (v) out[i] = v; }); }
      return glints(out, sd, R.gold.gl, 2); },
    thieve: (s, sd) => { const out = new Array(W * W).fill(null), bg = ramp((A.CAMEO_BG && A.CAMEO_BG[s.id]) || CAMEO_BG[sd % CAMEO_BG.length]); /* the 64 x 64 cameo's own field (js/pixel_items_big_curios.js) */
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = (x - 7.5) / 7.2, dy = (y - 7.5) / 7.6, d = dx * dx + dy * dy; if (d > 1) continue; out[idx(x, y)] = d > .66 ? (d > .84 ? R.frame.out : (x * 3 + y) % 7 === 0 ? R.frame.gl : y < 8 ? R.frame.hi : R.frame.base) : y < 6 ? bg.hi : bg.base; }
      /* the sitter in cream relief, shaded from the drawing, cut off at the shoulders by the frame */
      const head = headOf(s.id, 9, 9); if (head) { const g = new Array(W * W).fill(null); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (head[y * 9 + x]) g[idx(x + 4, y + 4)] = head[y * 9 + x]; const c = recast(g, R.cameo); c.forEach((v, i) => { if (v && (out[i] === bg.base || out[i] === bg.hi)) out[i] = v === R.cameo.out ? bg.lo : v; }); }
      return out; },
  };
  /* legendary finds: the skill's own emblem cast in moon-silver with opal fire, a halo of sparks round it */
  const MOON = ramp('#a88ae0', { hi: .5, gl: .85 }), FIRE = ['#ff9ac0', '#ffd27a', '#9ef0c0', '#8ad0ff'];
  const legendArr = sk => { let src = null; try { const sp = A.iconSprite && A.iconSprite(sk); src = sp && sp.render(); } catch (e) {} if (!src) return null;
    const out = recast(src, MOON); innerStars(out, hash(sk), 3, FIRE[hash(sk) % FIRE.length]); innerStars(out, hash(sk) >> 7, 2, FIRE[(hash(sk) + 2) % FIRE.length]);
    for (const [x, y] of [[0, 1], [15, 0], [1, 15], [14, 14]]) sparkle(out, x, y, '#e8d8ff', false);
    return out; };
  /* the by-products: drawn by hand */
  const BYART = {
    fish_oil: sp => { const glass = ramp('#9cc8c8'), oil = ramp('#d8a830'), cork = ramp('#9a6a3a'); sp.rect(6, 2, 4, 2, cork); sp.rect(7, 4, 2, 2, glass); sp.ell(8, 10, 4.5, 4.5, glass); sp.ell(8, 11, 3.4, 3, oil); sp.fix(6, 8, '#f4fff8'); sp.fix(6, 9, '#f4fff8'); },
    resin: sp => { const am = ramp('#d8821a'); sp.ell(8, 10, 5, 4, am); sp.ell(7, 6, 2.5, 3, am); sp.dot(10, 14, am); sp.dot(10, 15, am); sp.fix(6, 5, '#fff2c0'); sp.fix(6, 8, '#ffe0a0'); sp.fix(9, 11, '#7a3a0a'); },
    sap: sp => { const leaf = ramp('#5a9a3a'), sap = ramp('#c8e08a'); sp.poly([[2, 13], [8, 6], [14, 8], [9, 15]], leaf); sp.line(3, 13, 12, 9, null, '#3a6a2a'); sp.ell(8, 5, 2.5, 3.5, sap); sp.dot(8, 1, sap); sp.fix(7, 4, '#ffffe8'); },
    ore_dust: sp => { const cloth = ramp('#b0905a'), dust = ramp('#8a8698'); sp.poly([[3, 6], [13, 6], [14, 14], [2, 14]], cloth); sp.ell(8, 6, 5, 2.5, dust); sp.rect(7, 3, 2, 2, cloth); sp.fix(6, 5, '#e8e4f0'); sp.fix(10, 6, '#d0ccdc'); sp.fix(8, 5, '#f4f0ff'); },
    sinew: sp => { const s1 = ramp('#e6d0a8'); for (let i = 0; i < 3; i++) sp.ell(8, 4 + i * 4, 5 - i, 1.6, s1, { flat: true }); sp.line(3, 4, 4, 13, s1); sp.line(13, 4, 11, 12, s1); sp.fix(6, 3, '#fffaf0'); },
  };
  const cache = new Map();
  const item0 = A.itemSprite;
  A.itemSprite = id => {
    if (cache.has(id)) return cache.get(id) ? sprOf(cache.get(id)) : item0(id);
    const make = () => { let arr = null;
      const r = D.DEPTH_RARE[id];
      if (r && r.legend) arr = legendArr(r.skill);
      else if (r) { const sp = SPOT[r.spot]; const f = sp && draw[sp.kind]; if (f) try { arr = f(sp, hash(id)); } catch (e) { arr = null; } }
      else if (BYART[id]) { const sp = Spr(W, W); BYART[id](sp); arr = sp.render(); }
      return arr; };
    /* the pixel arrays are always made at 1x (inside A.fineUrl the painter is finer and they came out wrong, cached as none) */
    const sc = A.scaleNow ? A.scaleNow() : 1; let arr = sc > 1 && A.atScale ? A.atScale(1 / sc, make) : make();
    if (arr && arr.filter(Boolean).length < 20) arr = null;
    cache.set(id, arr); return arr ? sprOf(arr) : item0(id);
  };
  const mi0 = A.materialItem; if (mi0) A.materialItem = id => !!BYART[id] || mi0(id);
}
})();
