/* Idlewick: how big things really are (owner, 28 Nov 2026: "presume the main character is around 6 ft tall, a lot of
   the bosses should be larger larger but some of the small creatures should be barely up to his knee for example -
   consider scale in all of the skills to bring in realism").
   One shared table of real sizes in metres, for the fight stage now and the skills and the home room later:
   - DQ.realSize(kind, id): { h, l, cls } — h how tall it stands (or hovers, top of the body above its feet), l its
     length nose to tail where that is what you notice (serpents, seals), cls its size class. kind: 'hero', 'creature'
     (anything in D.MON: monsters, hunting animals, bosses) or 'beast' (a companion; D.PET, by the creature it is).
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
  chicken: .45, rat: .3, goblin: 1.25, grubnash: 2.0, boar: .9, wolf: .9, scarecrow: 2.0, oldtusk: 2.9, bandit: 1.78, smuggler: 1.74, pirate: 1.8, barnacle: 2.1,
  bat: .45, icewolf: 1.0, raider: 1.35, troll: 3.0, frostmaw: 3.9, zombie: 1.75, skeleton: 1.76, bogsnapper: [.7, 1.6], wraith: 2.0, morwenna: 2.3, imp: .9,
  hound: 1.1, drake: 2.4, emberlord: 2.2, pyrrhax: 5.6, golem: 3.2, wyvern: 3.0, zephyrion: 5.0, voidknight: 2.3, shade: 2.0, horror: 3.2, hollowking: 4.2,
  brambleback: .6, lanternmoth: .55, rilljaw: [.6, 1.6], tattercap: 1.0, rootbound: 2.3, kelplantern: 1.3, wreckling: 1.7, snowcoil: 1.0, cairnmimic: 1.2,
  rimewing: 1.5, murkbell: 1.3, reedstalker: 2.1, siltmarionette: 1.9, ashveil: 1.9, cinderloom: 1.4, furnacemite: .6, thunderloom: 2.2, galehermit: 1.7,
  echohusk: 1.6, paleorbit: 1.3, threadsaint: 2.0, nullbloom: 1.6, goblin_slinger: 1.15, thicket_spider: .5, goblin_hexer: 1.15, goblin_brute: 1.6,
  rabbit: .28, pheasant: .5, sheep: .9, poacher: 1.76, mossback_spider: .75, barrow_ghoul: 1.55, grave_robber: 1.74, bramble_witch: 1.7, dire_wolf: 1.25,
  red_deer: 1.9, tide_thief: 1.7, drowned_sailor: 1.78, pirate_bosun: 1.9, sea_hag: 1.6, reef_serpent: 1.6, seal: [.6, 1.9], kobold: 1.0,
  ice_wight: 1.95, yeti: 2.7, mountain_goat: 1.1, woolly_yak: 1.9, giant_leech: [.5, 1.6], bog_hag: 1.6, fen_ghoul: 1.2, ash_cultist: 1.76, magma_golem: 3.1,
  ember_wraith: 2.0, harpy: 1.6, sky_pirate: 1.8, storm_elemental: 2.7, cloud_giant: 4.2, void_stalker: 1.5, hollow_wight: 2.0,
  rock_dove: .3, mallard: .4, greylag_goose: .75, red_grouse: .38, capercaillie: .7, turkey: 1.0, great_bustard: 1.0, brown_hare: .45, roe_deer: 1.1,
  red_fox: .5, fallow_deer: 1.3, beaver: [.45, 1.1], ibex: 1.4, lynx: .7, black_bear: 1.0, reindeer: 1.6, wolverine: .45, elk: 2.3, musk_ox: 1.5,
  aurochs: 1.9, moose: 2.3, brown_bear: 1.3, bison: 1.9, water_buffalo: 1.7, argali: 1.3, walrus: [1.1, 3.2], giant_eland: 1.9, cape_buffalo: 1.6,
  elephant_seal: [1.4, 4.5], gaur: 2.0, polar_bear: 1.5,
  mudling: .6, goblin_raider: 1.2, gnarlroot: 3.2, rookmother: 2.4, brinemaw: 2.8, lanternjack: 2.6, hoarfang: 2.0, cairnwarden: 3.6, bellringer: 2.6,
  gallowmoth: 2.6, slagmaw: 3.0, ashmatriarch: 4.2, stormram: 2.6, cloudbreaker: 3.8,
  tw_squeak: 1.0, tw_greenknight: 2.4, tw_keeper: 2.3, tw_rimebeard: 2.9, tw_abbot: 2.4, tw_ashka: 2.7, tw_bellringer: 2.5, tw_shadow: 3.4,
  ev_raider: 1.78, ev_bandits: 1.78, ev_hart: 1.8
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
const realSize = (kind, id) => {
  if (kind === 'hero') return { h: HERO_H, l: 0, cls: 'man', by: 'hero' };
  if (kind === 'beast' || kind === 'pet') { const p = D.PET && D.PET[id], mon = p && D.MON && D.MON[p.mon || p.id]; if (mon) return table()[mon.id];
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
const stageScale = ({ real, len = 0, drawn, drawnW = 0, heroDrawn = 31, heroK = 5, maxPx = Infinity, maxW = Infinity } = {}) => {
  const px = heroDrawn * heroK / HERO_H; /* page px per metre */
  let want = (real * px) / Math.max(1, drawn); if (len && drawnW) want = Math.max(want, .85 * (len * px) / drawnW);
  let s = Math.max(minScale(heroK), Math.round(want));
  while (s > minScale(heroK) && (s * drawn > maxPx || (drawnW && s * drawnW > maxW))) s--;
  return s;
};
DQ.REAL_SIZE = { HERO_H, CLASSES, H, deriveSize, sizeClass, table, minScale };
DQ.realSize = realSize; DQ.sizeClass = sizeClass; DQ.stageScale = stageScale;
})();
