/* Idlewick: how big things really are (owner, 28 Nov 2026: "presume the main character is around 6 ft tall, a lot of
   the bosses should be larger larger but some of the small creatures should be barely up to his knee for example -
   consider scale in all of the skills to bring in realism").
   One shared table of real sizes in metres, for the fight stage now and the skills and the home room later:
   - DQ.realSize(kind, id): { h, l, cls } — h how tall it stands (or hovers, top of the body above its feet), l its
     length nose to tail where that is what you notice (serpents, seals), cls its size class. kind: 'hero', 'creature'
     (anything in D.MON: monsters, hunting animals, bosses), 'beast' (a companion, D.PET: its own size, or the mythical
     beast it was caught as), 'myth' (D.MYTHS), 'livestock' (D.ANIMALS), 'fish', 'tree' or 'rock' (work targets).
   - DQ.realScale({ kind, id, drawn, drawnW, heroK, maxPx, maxW }): the same rule for the scenes outside combat (the
     hearth, hunting, capture, the ranch, the farm, the work scenes): { s, want, capped, wants64 }.
   - D.CREATURE_SIZE: every creature's size, filled on first use from the list below, then from its name, its archetype
     (js/combat_motion_rules.js) and its tier, so a new creature gets a sensible size without anyone listing it.
   - DQ.stageScale(o): the whole-number scale a sprite is drawn at so it stands its real height beside the hero.
   Pure: no DOM, no randomness, nothing in the save (tests/combat-motion.cjs). */
(() => {
const DQ = window.DQ, D = DQ.data || {};
const HERO_H = 1.83; /* six foot */
/* size classes by standing height (metres): what the eye reads against a 1.83 m hero */
const CLASSES = [['tiny', .45, 'at the ankle or shin'], ['small', .75, 'up to the knee'], ['low', 1.1, 'up to the waist'], ['medium', 1.5, 'up to the chest'],
  ['man', 2.05, 'about the hero\'s height'], ['large', 2.8, 'a head or two taller'], ['huge', 4, 'twice the hero'], ['colossal', Infinity, 'towering']];
const sizeClass = h => (CLASSES.find(c => h < c[1]) || CLASSES[CLASSES.length - 1])[0];
/* heights (and lengths) in metres, by id: looked up from the real animal, or judged from the drawing and the name */
const H = {
  chicken: .45, rat: .3, goblin: 1.25, grubnash: 2.0, boar: .9, wolf: .9, scarecrow: 2.0, oldtusk: 2.2, bandit: 1.78, smuggler: 1.74, pirate: 1.8, barnacle: 1.9,
  bat: .2, icewolf: 1.0, raider: 1.35, troll: 3.0, frostmaw: 3.9, zombie: 1.75, skeleton: 1.76, bogsnapper: [.4, 1.6], wraith: 2.0, morwenna: 2.3, imp: .9,
  hound: 1.1, drake: 2.4, emberlord: 2.2, pyrrhax: 5.6, golem: 3.2, wyvern: 3.0, zephyrion: 5.0, voidknight: 2.3, shade: 2.0, horror: [2.6, 3.4], hollowking: 4.2,
  brambleback: .6, lanternmoth: .55, rilljaw: [.25, 1.6], tattercap: 1.0, rootbound: 2.3, kelplantern: 1.3, wreckling: 1.7, snowcoil: [1.0, 3], cairnmimic: 1.2,
  rimewing: 1.5, murkbell: 1.3, reedstalker: 2.1, siltmarionette: 1.9, ashveil: 1.9, cinderloom: 1.4, furnacemite: .6, thunderloom: 2.2, galehermit: 1.7,
  echohusk: 1.6, paleorbit: 1.3, threadsaint: 2.0, nullbloom: 1.6, goblin_slinger: 1.15, thicket_spider: .5, goblin_hexer: 1.15, goblin_brute: 1.6,
  rabbit: .28, pheasant: .4, sheep: .9, poacher: 1.76, mossback_spider: .75, barrow_ghoul: 1.55, grave_robber: 1.74, bramble_witch: 1.7, dire_wolf: 1.0,
  red_deer: 1.9, tide_thief: 1.7, drowned_sailor: 1.78, pirate_bosun: 1.9, sea_hag: 1.6, reef_serpent: [1.6, 5], seal: [.6, 1.9], kobold: 1.0,
  ice_wight: 1.95, yeti: 2.7, mountain_goat: 1.2, woolly_yak: 2.5, giant_leech: [.2, 1.6], bog_hag: 1.6, fen_ghoul: 1.2, ash_cultist: 1.76, magma_golem: 3.1,
  ember_wraith: 2.0, harpy: 1.6, sky_pirate: 1.8, storm_elemental: 2.7, cloud_giant: 4.2, void_stalker: 1.5, hollow_wight: 2.0,
  rock_dove: .3, mallard: .4, greylag_goose: .75, red_grouse: .3, capercaillie: .7, turkey: .9, great_bustard: 1.0, brown_hare: .45, roe_deer: 1.0,
  red_fox: .5, fallow_deer: 1.3, beaver: [.35, 1.15], ibex: 1.4, lynx: .7, black_bear: 1.0, reindeer: 1.6, wolverine: .45, elk: 2.3, musk_ox: 1.5,
  aurochs: 2.3, moose: 2.3, brown_bear: 1.3, bison: 1.9, water_buffalo: 1.7, argali: 1.5, walrus: [1.1, 3.2], giant_eland: 2.4, cape_buffalo: 2.2,
  elephant_seal: [1.4, 4.5], gaur: 2.3, polar_bear: 1.5,
  mudling: .6, goblin_raider: 1.2, gnarlroot: 3.2, rookmother: 2.4, brinemaw: [1.6, 3.2], lanternjack: 2.6, hoarfang: 2.0, cairnwarden: 3.6, bellringer: 2.6,
  gallowmoth: 1.1, slagmaw: [1.8, 3.2], ashmatriarch: 4.2, stormram: 2.6, cloudbreaker: [3.8, 16],
  tw_emberfall_4: .98 /* to the cowl of its chimney */, tw_squeak: 1.0, tw_greenknight: 2.4, tw_keeper: 2.3, tw_rimebeard: 2.9, tw_abbot: 2.4, tw_ashka: 2.7, tw_bellringer: 2.5, tw_shadow: 3.4,
  ev_raider: 1.78, ev_bandits: 1.78
};
/* a creature nobody listed: from its name first, then from how its body moves */
const WORDS = [[/\b(rat|mouse|rabbit|hare)s?\b/i, .3], [/\b(chicken|dove|pigeon|grouse|duck|mallard)s?\b/i, .4], [/\b(spider|mite|beetle)s?\b/i, .6], [/\b(goblin|kobold|imp)s?\b/i, 1.2],
  [/\b(fox|wolverine|badger)\b/i, .5], [/\b(wolf|hound|boar|lynx)\b/i, 1.0], [/\b(deer|goat|sheep)\b/i, 1.3], [/\b(bear|ox|bison|buffalo|yak|elk|moose)\b/i, 1.9],
  [/\b(troll|ogre|yeti|golem)s?\b/i, 3.0], [/\b(giant|colossus|titan)s?\b/i, 4.2], [/\b(dragon|wyrm)s?\b/i, 5.0], [/\b(drake|wyvern)s?\b/i, 2.8]];
const BY_ARCH = { biped: 1.78, beast: 1.0, flier: 1.0, crawler: .8, blob: 1.0, plant: 1.8, spirit: 1.9, swarm: .7, giant: 3.2 };
const TIER = { normal: 1, mini: 1.3, boss: 1.6 };
const pick = v => Array.isArray(v) ? { h: v[0], l: v[1] } : { h: v, l: 0 };
/* one creature's size, and how it was decided */
const deriveSize = (m, data = D) => {
  if (!m) return { h: 1, l: 0, cls: sizeClass(1), by: 'default' };
  const id = String(m.id || '');
  if (H[id] != null) { const s = pick(H[id]); return { ...s, cls: sizeClass(s.h), by: 'table' }; }
  /* a tower's floor is the creature it is made from, a little grown */
  const base = m.base && data.MON && data.MON[m.base]; if (base && base !== m) { const b = deriveSize(base, data); return { h: +(b.h * 1.2).toFixed(2), l: +(b.l * 1.2).toFixed(2), cls: sizeClass(b.h * 1.2), by: 'base' }; }
  const name = String(m.name || id), CM = DQ.COMBAT_MOTION, a = CM ? CM.archetypeOf(m, data) : { arch: 'biped', tier: m.boss ? 'boss' : m.mini ? 'mini' : 'normal' };
  for (const [re, h] of WORDS) if (re.test(name) || re.test(id.replace(/_/g, ' '))) { const hh = +(h * TIER[a.tier]).toFixed(2); return { h: hh, l: 0, cls: sizeClass(hh), by: 'name' }; }
  const hh = +((BY_ARCH[a.arch] || 1.5) * TIER[a.tier]).toFixed(2); return { h: hh, l: a.arch === 'crawler' ? +(hh * 2.5).toFixed(2) : 0, cls: sizeClass(hh), by: 'archetype' };
};
let built = -1;
const table = () => { const mon = D.MON || {}, n = Object.keys(mon).length; if (n !== built) { built = n; const T = D.CREATURE_SIZE = {}; for (const id in mon) T[id] = deriveSize(mon[id]); } return D.CREATURE_SIZE; };
/* ---------- everything else the hero stands beside (28 Nov 2026, the skills and the home room) ----------
   h is the top of the body standing (the head of a deer or a horse, the crown of a bird), l the length where that is
   what you see (a seal, a serpent, a fish in the water). Real animals from field guides; the beasts of fable from their
   own notes ("a fox no bigger than a teapot", "only the size of a fishing boat", "big enough to blot out the sun"). */
/* the 30 mythical beasts (D.MYTHS; owned as wild_<id>) */
const MYTH = {
  thimblefox: .22, bellhare: .38, candletoad: [.12, .22], tideglass: [.09, .3], hearth_hare: .42, cockatrice: .62,
  prismkite: .55, will_o_wisp: .35, chimehorn: 1.0, glassback: [.13, .9], kelpie: 2.1, moon_hare: .45, moonpearl_seal: [.6, 1.8],
  storm_pegasus: 2.2, mirelight_stag: 1.95, fire_salamander: [.12, 1.1], nimbusgrazer: 2.4, kirin: 2.1, cinder_basilisk: [.25, .9],
  firebird: 1.0, twilight_unicorn: 2.05, griffin: 2.0, phoenix_hen: .5, sphinx_cub: .8, thunderbird: 2.6,
  star_stag: 2.0, kraken_calf: [1.5, 6.0], sun_phoenix: 1.6, celestial_unicorn: 2.2, eclipse_roc: 6.0
};
/* the companions that are not caught beasts (D.PETS): small folk of fable, by their kind ("a brownie or a sprite at shin
   height, a chimera dog-sized, a golem waist-high") */
const PET = {
  biscuit: .45, toast: .35, bubbles: .5, acorn: .6, nugget: 1.0, whiskers: .3, cinder: .35, quill: .3, pudding: .35,
  gobbo: .75, tusky: .6, bill: .45, frostling: 1.1, bogwisp: .35, wyrmling: [.7, 1.6], stormchick: .7, hollowling: .6,
  bond_wolf: .8, bond_boar: .4, bond_owl: .5, bond_bear: 1.1
};
/* the farm's livestock (D.ANIMALS): a hen to the shin, a cow to the hero's chest, the hive on its stand to the hip */
const LIVESTOCK = { hen: .45, cow: [1.5, 2.4], sheep: .95, pig: [.8, 1.7], goat: .9, bees: .75 };
/* the work's targets: fish by length as they swim, trees by height (a full-grown tree is far taller than any stage, so
   it is capped by the frame), ore boulders about a metre high */
const FISH = { shrimp: .08, minnow: .07, sardine: .2, perch: .3, herring: .3, mackerel: .35, grayling: .4, bogpuffer: .4, bream: .45, flounder: .45,
  trout: .5, lobster: .5, char: .6, carp: .7, salmon: .8, cinderfish: .8, anglerfish: .9, pike: 1.0, monkfish: 1.0, ghostfin: 1.0, skyfin: 1.2,
  catfish: 1.5, bogray: 1.5, tuna: 2.0, basaltjaw: 2.0, voideel: 2.0, stormray: 2.5, swordfish: 3.0, shark: 3.5 };
const TREE = { flax: 1.0, hazel: 5, elder: 5, normal: 9, mangrove: 8, birch: 15, willow: 12, yew: 12, cinderbark: 12, wraithbark: 12,
  maple: 15, magic: 15, palm: 15, gloomwood: 15, oak: 20, ash: 20, cedar: 25, pine: 25, windpine: 25 };
/* Thieving's buildings and locks (owner, 12 Dec 2026: "consider actual house sizing!"; js/thieving_scene.js draws them
   from these): a door 2 m high and 0.9 m wide, a window sill at 0.9 m, a storey 2.6 m floor to ceiling with a 0.24 m
   floor between, walls 0.3 m thick, a single storey's eaves at 2.7 m and a cottage's ridge at 5.5 m, a table 0.75 m.
   The locks by their height: a strongbox 0.5 m (on its table), a cash chest 0.4 m, a reliquary casket 0.45 m on its
   plinth, a safe 1.5 m with its dial at chest height (1.25 m), a counting-house safe 2 m, a barred vault gate 2.2 m,
   a vault door 2.4 m. */
const BUILDING = { door: 2.0, doorW: .9, sill: .9, storey: 2.6, slab: .24, wall: .3, eaves: 2.7, ridge: 5.5, table: .75 };
const LOCK = { box: .5, cashchest: .4, casket: .45, safe: 1.5, bigsafe: 2.0, gate: 2.2, vaultdoor: 2.4, lastdoor: 2.4, dial: 1.25 };
const SIZES = { myth: MYTH, pet: PET, livestock: LIVESTOCK, fish: FISH, tree: TREE, building: BUILDING, lock: LOCK };
const sized = (v, by) => { const s = pick(v); return { ...s, cls: sizeClass(s.h), by }; };
const realSize = (kind, id) => {
  if (kind === 'hero') return { h: HERO_H, l: 0, cls: 'man', by: 'hero' };
  if (kind === 'myth') { const k = String(id).replace(/^wild_/, ''); return MYTH[k] != null ? sized(MYTH[k], 'myth') : { h: .6, l: 0, cls: sizeClass(.6), by: 'default' }; }
  if (kind === 'livestock') return LIVESTOCK[id] != null ? sized(LIVESTOCK[id], 'livestock') : { h: .9, l: 0, cls: sizeClass(.9), by: 'default' };
  if (kind === 'fish') { const l = FISH[id] != null ? FISH[id] : .5; return { h: +(l * .3).toFixed(2), l, cls: sizeClass(l * .3), by: FISH[id] != null ? 'fish' : 'default' }; }
  if (kind === 'tree') return sized(TREE[id] != null ? TREE[id] : 12, TREE[id] != null ? 'tree' : 'default');
  if (kind === 'rock') return { h: 1.0, l: 0, cls: sizeClass(1), by: 'rock' };
  if (kind === 'building') return BUILDING[id] != null ? { h: BUILDING[id], l: 0, cls: sizeClass(BUILDING[id]), by: 'building' } : { h: BUILDING.storey, l: 0, cls: sizeClass(BUILDING.storey), by: 'default' };
  if (kind === 'lock') { const L = D.HEIST_LOCK && D.HEIST_LOCK[id], k = L ? L.kind : id; return LOCK[k] != null ? { h: LOCK[k], l: 0, cls: sizeClass(LOCK[k]), by: 'lock' } : { h: 1, l: 0, cls: sizeClass(1), by: 'default' }; }
  if (kind === 'beast' || kind === 'pet') { const p = D.PET && D.PET[id];
    if (PET[id] != null) return sized(PET[id], 'pet');
    const myth = String((p && (p.myth || p.mon)) || id).replace(/^wild_/, ''); if (MYTH[myth] != null) return sized(MYTH[myth], 'myth');
    const mon = p && D.MON && D.MON[p.mon || p.id]; if (mon) return table()[mon.id];
    const n = String((p && (p.kind + ' ' + p.name)) || id); for (const [re, h] of WORDS) if (re.test(n)) return { h, l: 0, cls: sizeClass(h), by: 'name' }; return { h: .6, l: 0, cls: sizeClass(.6), by: 'default' }; }
  const t = table(); return t[id] || deriveSize(D.MON && D.MON[id]);
};
/* the whole-number scale for a sprite: its drawn height `drawn` (opaque rows, sprite px) shown so it stands `real`
   metres beside the hero, whose `heroDrawn` rows are shown at `heroK`; a long, low creature (l set, `drawnW` its
   drawn width) is judged by whichever of its height and length asks for more. Never below 1x; `maxPx` caps how tall
   it may be drawn on this stage (a towering boss may rise past the frame: the cap is generous). */
/* a floor of a little under half the hero's scale (2x beside a 5x hero): smaller, and its pixels would be finer than
   the hero's by more than the eye forgives; a creature that small is shown a touch large instead */
const minScale = heroK => Math.max(1, Math.round(heroK * .4));
/* exact (the fight stage's bosses, mini-bosses and tower floors, owner 13 Dec 2026: "Paint each boss at its exact
   height"): the scale itself, unrounded, capped the same way and floored only by `min`; the stage then paints the
   drawing at that detail (js/combat_motion_rules.js foeDetail), so its pixels stay the hero's */
const stageScale = ({ real, len = 0, drawn, drawnW = 0, heroDrawn = 31, heroK = 5, maxPx = Infinity, maxW = Infinity, min = 0, exact = false } = {}) => {
  const px = heroDrawn * heroK / HERO_H; /* page px per metre */
  let want = (real * px) / Math.max(1, drawn); if (len && drawnW) want = Math.max(want, .85 * (len * px) / drawnW);
  if (exact) return Math.max(+min || 0, Math.min(want, maxPx / Math.max(1, drawn), drawnW ? maxW / drawnW : Infinity));
  const lo = Math.max(minScale(heroK), Math.round(min) || 0); /* `min`: a higher floor (the fight's close-up) */
  let s = Math.max(lo, Math.round(want));
  while (s > lo && (s * drawn > maxPx || (drawnW && s * drawnW > maxW))) s--;
  return s;
};
/* ---------- the scenes outside combat ----------
   Each scene shows the hero at a whole-number page scale (heroK): the activity scenes (hunting, capture, the farm, the
   work scenes) and a ranch pen at 3x, the hearth room at twice its own scale (the room is 3x on desktop, so the hero
   is 6x there and 2x on a phone). Everything that stands beside the hero there is drawn at the same rule as the fight
   stage: the whole number nearest its real height (or 85% of its length) beside the hero, never under
   minScale(heroK), and never taller than the scene's frame (maxPx) or wider than its room (maxW). A thing that would
   need 10x or more beside a 3x hero (its pixels three times the hero's) or is held far under its size by the frame
   wants a bigger drawing: realScale says so (wants64), and the list is in docs/real-scale.md. */
const SCENES = { hearth: { heroPerRoom: 2 }, hunt: { heroK: 3 }, capture: { heroK: 3 }, farm: { heroK: 3 }, work: { heroK: 3 }, ranch: { heroK: 'pen' } };
const realScale = ({ kind = 'creature', id, size, drawn, drawnW = 0, heroDrawn = 31, heroK = 3, maxPx = Infinity, maxW = Infinity } = {}) => {
  const z = size || realSize(kind, id), px = heroDrawn * heroK / HERO_H;
  let want = (z.h * px) / Math.max(1, drawn); if (z.l && drawnW) want = Math.max(want, .85 * (z.l * px) / drawnW);
  const s = stageScale({ real: z.h, len: z.l, drawn, drawnW, heroDrawn, heroK, maxPx, maxW }), free = Math.max(minScale(heroK), Math.round(want));
  return { s, want: +want.toFixed(2), capped: s < free, wants64: want >= heroK * 10 / 3 || (s < free && want - s >= 2), size: z };
};
DQ.REAL_SIZE = { HERO_H, CLASSES, H, deriveSize, sizeClass, table, minScale, MYTH, PET, LIVESTOCK, FISH, TREE, BUILDING, LOCK, SIZES, SCENES };
DQ.realSize = realSize; DQ.sizeClass = sizeClass; DQ.stageScale = stageScale; DQ.realScale = realScale;
})();
