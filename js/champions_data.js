/* Champions (13 Dec 2026; owner's A8: "Champions: named elite variants of ordinary monsters with a bespoke reward, one
   per region"). Eight, one per town: each is a named, tougher one of an ordinary creature of its region, met once the
   hero has beaten that creature 25 times (js/champions.js offers it; nothing new is saved: the count is
   S.beast.kills). A champion is four levels above its creature and is challenged from the creature's own Combat level,
   like a mini-boss: it fights as its creature does (archetype, size a fifth larger: js/real_size.js and
   js/combat_motion_rules.js read m.base), every fourth blow is its signature move, and it drops what its creature drops
   (named weapons aside), with more coins. The first win leaves a keepsake on the hearth's shelf, read from the save
   (S.minis[id]), never an item. Nothing waits on a champion: no quest, town, recipe, achievement or wing needs one.
   Stats are sized by scripts/sim-bosses.cjs (CHAMPS=1): a prepared hero at the creature's level wins most of the time. */
(() => {
const DQ = window.DQ, D = DQ.data;
const K = (D.CHAMPION_RULE = Object.assign({ after: 25, above: 4, hp: 3, max: 2, k: 1.2, coins: [4, 5] }, D.CHAMPION_TUNE || {})); /* CHAMPION_TUNE: the sim's tuning runs */
const LIST = [
  ['champ_kettle', 'Big Kettle', 'goblin_brute', 'willowbrook:1',
    'Wears the village’s biggest kettle as a helmet. Nobody in Willowbrook has had a cup of tea since.',
    { every: 4, mult: 1.4, name: 'Kettle butt' }, { weak: ['crush', 'stab'], resist: ['slash'] },
    'A goblin brute who took the kettle off Willowbrook’s green and kept it. Every fourth blow is a headbutt, and the kettle rings. Hammers and daggers find the gaps; blades skid off the tin.',
    'The kettle was a wedding present. The couple have asked for it back. Politely, from a distance.',
    'The kettle comes off at last. It still whistles.', ['The big kettle', 'Dented, sooty, and somehow still whistles.']],
  ['champ_greymuzzle', 'Old Greymuzzle', 'dire_wolf', 'mossbarrow:1',
    'Every hunter in Mossbarrow has put an arrow in him. He kept them all.',
    { every: 4, mult: 1.4, name: 'Old bite' }, { weak: ['fire', 'slash'], resist: ['pierce'] },
    'The oldest dire wolf in the Whispering Wood, grey to the eyes and wearing the hunters’ arrows like medals. Every fourth snap is the old bite, slow and very hard. Fire and blades move him; another arrow just adds to the collection.',
    'Hunter Wynn says Greymuzzle once walked him home in the fog. He does not say it in the tavern.',
    'Old Greymuzzle lies down in the bracken and lets you take the arrows.', ['Greymuzzle’s arrows', 'A fistful of other people’s arrows, tied with a bit of string.']],
  ['champ_spratt', 'Captain Spratt', 'pirate', 'saltmere:1',
    'Has been captain of eleven ships. Eight of them were someone else’s at the time.',
    { every: 4, mult: 1.4, name: 'Boarding cut' }, { weak: ['storm', 'crush'], resist: ['slash'] },
    'A pirate captain in a hat with more feather than brim. Every fourth swing is the boarding cut he learned on the first ship he took. Hammers and lightning knock the swagger out of him; blades he parries for a living.',
    'The harbour keeps a list of Spratt’s ships. The list keeps a list.',
    'Captain Spratt surrenders with a bow, and his spyglass.', ['Spratt’s spyglass', 'Brass, dented, and pointed at your neighbour’s washing.']],
  ['champ_shackles', 'Old Shackles', 'troll', 'ironpeak:1',
    'Broke out of the dwarves’ gaol and brought the door with him.',
    { every: 4, mult: 1.5, name: 'Chain swing' }, { weak: ['fire', 'stab'], resist: ['crush'] },
    'A mountain troll still wearing the cuffs from the dwarves’ gaol, chain and all. Every fourth swing brings the chain round. Fire and a point get through his hide; a hammer only annoys him.',
    'Nobody remembers what he was locked up for. The dwarves have the paperwork. It is in the gaol.',
    'Old Shackles sits down on the pass and lets you have the key.', ['The gaol key', 'The dwarves would like it back. They can ask.']],
  ['champ_rattlesby', 'Sir Rattlesby', 'skeleton', 'gloomfen:0',
    'Still on patrol for a lord who died four hundred years ago. Very keen on paperwork.',
    { every: 4, mult: 1.4, name: 'Rusty riposte' }, { weak: ['crush'], resist: ['stab', 'pierce'] },
    'A marsh skeleton in a rusted breastplate and a plume that has seen better centuries. Every fourth blow he parries and answers. Hammers rattle him apart; points slide between the ribs and out the other side.',
    'Gravewarden Lysa has signed his patrol book every night for nine years. He checks the date.',
    'Sir Rattlesby salutes, hands over his spur and stands down.', ['Sir Rattlesby’s spur', 'Rusted solid. Jingles anyway.']],
  ['champ_cinderjaw', 'Cinderjaw', 'hound', 'emberfall:0',
    'The cultists’ best dog. It ate the cultists’ second-best dog.',
    { every: 4, mult: 1.5, name: 'Ember bite' }, { weak: ['frost'], resist: ['fire', 'slash'] },
    'A lava hound in a spiked collar, with a scar that still glows. Every fourth snap is a bite full of embers. Frost cools it right down; fire is its dinner and blades skid on its hide.',
    'Warden Ignis swears it once fetched a stick. The stick was on fire.',
    'Cinderjaw sits. Somebody, somewhere, taught it that. The collar comes off.', ['Cinderjaw’s collar', 'Spiked, warm to the touch, a little too big for the cat.']],
  ['champ_shriek', 'Old Shriek', 'harpy', 'skyreach:0',
    'Steals anything that glints. Wears most of Skyreach’s teaspoons as a crown.',
    { every: 4, mult: 1.4, name: 'Dive for the shiny' }, { weak: ['pierce', 'storm'], resist: ['crush'] },
    'The oldest harpy on the abbey cliffs, crowned with stolen spoons. Every fourth pass she dives for whatever glints on you. Arrows and lightning bring her down; a hammer only meets air.',
    'The monks stir their tea with their fingers now. They say it is good for humility.',
    'Old Shriek drops her crown and flaps off, complaining.', ['A crown of teaspoons', 'The monks have counted. Eleven are theirs.']],
  ['champ_stayed', 'The Knight Who Stayed', 'voidknight', 'hollow:0',
    'Swore to hold the causeway until the king came home. The king is not coming. Nobody has the heart to tell him.',
    { every: 4, mult: 1.5, name: 'Oath stroke' }, { weak: ['aether', 'crush'], resist: ['slash', 'stab'] },
    'A void knight who has held the causeway under a faded banner since the castle fell. Every fourth stroke is sworn. Aether and hammers break his guard; blades and points he turns aside.',
    'The banner was the queen’s colours once. He mends it with whatever the marsh leaves him.',
    'The Knight Who Stayed kneels, lays down his banner and, for the first time in years, sits.', ['The tattered banner', 'Its colours ran long ago. It still means it.']]
];
/* three times its creature's health and a fifth more accuracy and defence; its biggest hit is set one by one, since
   the creatures differ a lot at a given level: where the sim puts a plain hero at the champion's Combat requirement
   near four wins in five (CHAMPS=1 node scripts/sim-bosses.cjs). The harpy is strong already, so hers is smaller. */
const HP = { champ_kettle: 6, champ_greymuzzle: 2.4, champ_shriek: 1.6 }, MAX = { champ_kettle: 2.2, champ_greymuzzle: 1.75, champ_spratt: 2.7, champ_shackles: 1.7, champ_rattlesby: 3.1, champ_cinderjaw: 2.8, champ_shriek: 1.75, champ_stayed: 2.4 };
D.CHAMPIONS = {};
for (const [id, name, baseId, area, line, special, weak, note, legend, won, [keep, keepLine]] of LIST) { const b = D.MON[baseId]; if (!b) continue;
  const drops = (b.drops || []).filter(d => !(D.ITEMS[d[0]] && D.ITEMS[d[0]].unique)).map(d => [d[0], d[1].slice(), d[2]]);
  const m = { id, name, town: b.town, cl: b.cl + K.above, hp: Math.round(b.hp * ((K.by || {})[id] || HP[id] || K.hp)), max: Math.max(b.max + 1, Math.round(b.max * ((K.maxBy || {})[id] || MAX[id] || K.max))), att: Math.round(b.att * K.k) + 1, def: Math.round(b.def * K.k) + 1,
    coins: [b.coins[0] * K.coins[0], b.coins[1] * K.coins[1]], col: b.col, drops, base: baseId, champ: { area, line, keep, keepLine },
    mini: { short: name, req: b.cl, special, won: `${won} Kept on your shelf at home: ${keep.replace(/^(The|A) /, w => w.toLowerCase())}.` } };
  if (b.attackMs) m.attackMs = b.attackMs;
  D.MON[id] = m; D.MONLIST.push(m); D.CHAMPIONS[id] = m;
  D.WEAK[id] = weak; if (D.LORE) D.LORE[id] = { note, legend }; }
})();
