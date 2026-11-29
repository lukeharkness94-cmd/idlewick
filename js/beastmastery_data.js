/* Beast bonds: additive content. Existing companion IDs, bonuses and tricks remain valid. */
(() => {
const D = window.DQ.data;
D.BOND_XP = [0, 25, 100, 300, 750, 1400, 2400, 3800, 5600, 8000];
D.BOND_MILESTONES = [2, 4, 6, 8, 10];
D.BOND_PASSIVE_STEP = .006; // Five upgrades total +3 percentage points.
D.BEAST_SPECIES = {
  bond_wolf: { name: 'Hearthfire chimera', kind: 'Chimera', hero: 15, town: 'willowbrook', rarity: 'common', passive: 'crit', critDamage: 1.5, evolvedCritDamage: 2, base: .05, damage: .85, evolution: 'Moonmane', col: '#96acba' },
  bond_boar: { name: 'Bramblekin', kind: 'Briar fae', hero: 18, town: 'mossbarrow', rarity: 'common', passive: 'coin', base: .08, damage: 1, evolution: 'Briarback', col: '#a47b55' },
  bond_owl: { name: 'Duskwatch sylph', kind: 'Sylph', hero: 22, town: 'willowbrook', rarity: 'rare', passive: 'xpAll', base: .10, damage: .7, evolution: 'Starwarden', col: '#b0a0c8' },
  bond_bear: { name: 'Honeycomb golem', kind: 'Amber golem', hero: 26, town: 'mossbarrow', rarity: 'rare', passive: 'boss', base: .05, damage: 1.15, evolution: 'Sunkeeper', col: '#bb8950' }
};
/* mythical since 28 Nov 2026 (owner: companions are mythical, no animal in both skills); ids, passives and evolutions kept */
const BOND_LORE = {
  bond_wolf: 'A chimera cub with a lion’s mane of embers, a goat’s horns and a tail that answers back. Lies across the hearth and bites at the right moment.',
  bond_boar: 'A briar fae the size of a gate-post, all thorn and bark, that walks the hedgerows and trips up anyone you dislike.',
  bond_owl: 'A sylph of the dusk wind that reads over your shoulder and turns the pages for you.',
  bond_bear: 'A golem of honeycomb and amber that hums like a hive and stands between you and the worst a boss can do.'
};
for (const [id, s] of Object.entries(D.BEAST_SPECIES)) {
  const p = { id, name: s.name, kind: s.kind, col: s.col, collectible: true, bonus: {}, text: 'A bond shaped by your adventures.', lore: BOND_LORE[id], src: { type: 'beasttrap', hero: s.hero, town: s.town } };
  D.PETS.push(p); D.PET[id] = p;
}
/* the mythical beasts (hunt_tiers_data.js D.MYTHS, owner 28 Nov 2026) are the companions Beastmastery Capture keeps:
   wild_<id>, a bonus that grows with the beast's tier. Four were the old regional signature beasts, whose egg fieldwork's
   wooden traps can still leave (skills_new.js DQ.signatureOf, beast_capture.js). */
const MYTH_BONUS = [['dmg', v => `+${v}% damage`], ['dr', v => `${v}% less damage taken`], ['coin', v => `+${v}% coins from every source`], ['xpAll', v => `+${v}% XP to every skill`], ['speed', v => `Every task is ${v}% faster`]];
/* each mythical companion has its own trick from its lore (owner, 29 Nov 2026: "go with your picks"; the audit found
   the 30 were five bonuses repeated, so the top beast of each kind made the rest pointless). The size grows with the
   beast's tier (v = 2..6); a trick for one skill is twice the size of one for everything. Kinds: skill speed (sk), skill
   XP (xp), crop growth (grow), gathering speed (gather), health recovery (regen), healing (heal), damage (dmg), damage
   taken (dr), coins (coin), all XP (xpAll), every task (speed). */
const SKN = k => (D.SK && D.SK[k] && D.SK[k].name) || (k === 'research' ? 'Scholarship' : k[0].toUpperCase() + k.slice(1));
const TRICK = {
  thimblefox: ['sk', 'thieving'], bellhare: ['xp', 'herbalism'], candletoad: ['coin'], tideglass: ['sk', 'fishing'], hearth_hare: ['grow'],
  cockatrice: ['dmg'], prismkite: ['xp', 'research'], will_o_wisp: ['xp', 'exploration'], chimehorn: ['sk', 'mining'], glassback: ['sk', 'smithing'],
  kelpie: ['sk', 'sailing'], moon_hare: ['xp', 'magic'], moonpearl_seal: ['xp', 'fishing'], storm_pegasus: ['sk', 'hunting'], mirelight_stag: ['sk', 'woodcutting'],
  fire_salamander: ['xp', 'smithing'], nimbusgrazer: ['xp', 'farming'], kirin: ['xpAll'], cinder_basilisk: ['dr'], firebird: ['xp', 'crafting'],
  twilight_unicorn: ['heal'], griffin: ['dmg'], phoenix_hen: ['regen'], sphinx_cub: ['xp', 'enchanting'], thunderbird: ['speed'],
  star_stag: ['gather'], kraken_calf: ['dr'], sun_phoenix: ['coin'], celestial_unicorn: ['xpAll'], eclipse_roc: ['dmg']
};
const trickOf = (m, v) => { const [k, sk] = TRICK[m.id] || MYTH_BONUS[m.index % MYTH_BONUS.length].slice(0, 1), one = 2 * v / 100, all = v / 100;
  if (k === 'sk') return [{ speedSk: { [sk]: one } }, `${SKN(sk)} ${2 * v}% faster`];
  if (k === 'xp') return [{ xp: { [sk]: one } }, `+${2 * v}% ${SKN(sk)} XP`];
  if (k === 'grow') return [{ grow: one }, `Crops grow ${2 * v}% faster`];
  if (k === 'gather') return [{ gather: one }, `Gathering ${2 * v}% faster`];
  if (k === 'regen') return [{ regen: one }, `Health comes back ${2 * v}% faster`];
  if (k === 'heal') return [{ heal: all }, `Food heals ${v}% more`];
  const [, say] = MYTH_BONUS.find(([key]) => key === k) || MYTH_BONUS[0]; return [{ [k]: all }, say(v)]; };
for (const m of D.MYTHS || []) { const id = 'wild_' + m.id; if (D.PET[id]) continue;
  const v = [2, 3, 4, 5, 6][m.tier], [bonus, text] = trickOf(m, v);
  const p = { id, name: m.name, kind: 'Mythical beast', spr: 'quad', mon: m.id, myth: m.id, town: m.town, col: m.col, lore: m.note, collectible: true, signature: ['thimblefox', 'tideglass', 'candletoad', 'prismkite'].includes(m.id), src: { type: 'capture', myth: m.id }, bonus, text };
  D.PETS.push(p); D.PET[id] = p; }
D.BEAST_TRAPS = {
  basic: { name: 'Basic trap', cost: 40, hours: 1, common: .4, rare: .1, consolation: 5 },
  iron: { name: 'Iron trap', cost: 120, hours: 2, common: .6, rare: .3, consolation: 10 },
  rune: { name: 'Rune trap', item: 'rune_trap', hours: 4, common: .8, rare: .6, consolation: 20 }
};
D.ITEMS.rune_trap = { id: 'rune_trap', name: 'Rune trap', type: 'resource', ic: 'beastmastery', col: '#64bdd2', val: 80, sub: 'Rare regional boss drop. Send it from Beastmastery; a four-hour expedition has the best capture odds.' };
for (const m of D.MONLIST.filter(m => m.boss)) if (!m.drops.some(d => d[0] === 'rune_trap')) m.drops.push(['rune_trap', [1, 1], .05]);
})();
