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
    'Wears the village kettle on his head. It’s the big one, for weddings.',
    { every: 4, mult: 1.4, name: 'Kettle butt' }, { weak: ['crush', 'stab'], resist: ['slash'] },
    'A goblin brute who took the kettle off Withy Green’s green and put it on. Every fourth blow is a headbutt. Hammers and daggers get in at the gaps; swords slide off.',
    'The kettle was a wedding present to Mr and Mrs Fenwick. They’ve asked for it back twice, by letter. He can’t read, but he kept the envelope.',
    'The kettle comes off at last. There’s a rim round his forehead that may not go.', ['The big kettle', 'Dented and sooty. It still boils, a bit unevenly.']],
  ['champ_greymuzzle', 'Old Greymuzzle', 'dire_wolf', 'mossbarrow:1',
    'Most of the hunters in Mossbarrow have hit him at least once. The arrows are still in.',
    { every: 4, mult: 1.4, name: 'Old bite' }, { weak: ['fire', 'slash'], resist: ['pierce'] },
    'The oldest dire wolf in the Whispering Wood, grey round the eyes, with a dozen old arrows in his back. Every fourth snap is slow and very hard. Use fire or a blade; he’s used to arrows.',
    'He walked Hunter Wynn home in thick fog one January, about ten yards in front, looking back at the corners. Wynn has never told them that at the inn. He put out a bone the next day.',
    'Old Greymuzzle lies down in the bracken and lets you take the arrows out.', ['Greymuzzle’s arrows', 'Seventeen arrows, tied up with string. People will want to know which is theirs.']],
  ['champ_spratt', 'Captain Spratt', 'pirate', 'saltmere:1',
    'Has been captain of twelve ships. He bought one of them.',
    { every: 4, mult: 1.4, name: 'Boarding cut' }, { weak: ['storm', 'crush'], resist: ['slash'] },
    'A pirate captain with a very large hat. Every fourth swing is the boarding cut, and it comes over the top.',
    'He says he only robs captains who’ve been rude to him. Harbourmaster Ilsa has a list of the ships, and against most of them it says “was not rude”.',
    'Captain Spratt takes his hat off to you and hands over his spyglass.', ['Spratt’s spyglass', 'Brass, with a dent. It still points at whatever you were looking at last.']],
  ['champ_shackles', 'Old Shackles', 'troll', 'ironpeak:1',
    'Got out of the dwarves’ gaol by taking the door off. He kept the door.',
    { every: 4, mult: 1.5, name: 'Chain swing' }, { weak: ['fire', 'stab'], resist: ['crush'] },
    'A mountain troll still wearing the cuffs from the dwarves’ gaol. Every fourth swing brings the chain round.',
    'The dwarves can’t remember what he was in for. It’s written down in the gaol office, and he’s got the door.',
    'Old Shackles sits down in the road and holds out his wrists for the key.', ['The gaol key', 'The dwarves have asked for it back. It doesn’t fit anything now.']],
  ['champ_rattlesby', 'Sir Rattlesby', 'skeleton', 'gloomfen:0',
    'Still on patrol for a lord who died four hundred years ago, and he likes a signature.',
    { every: 4, mult: 1.4, name: 'Rusty riposte' }, { weak: ['crush'], resist: ['stab', 'pierce'] },
    'A marsh skeleton in a rusty breastplate with what’s left of a plume. Every fourth blow he parries and hits you back.',
    'Nan Poole has signed his patrol book at the gate every night for nine years. One winter she was ill, and he left the book on her step with a pressed flower in it, open at the right page.',
    'Sir Rattlesby salutes, hands you his spur and stands down.', ['Sir Rattlesby’s spur', 'Rusted solid. It used to jingle and now it clunks.']],
  ['champ_cinderjaw', 'Cinderjaw', 'hound', 'emberfall:0',
    'The cultists’ best dog. They used to have two.',
    { every: 4, mult: 1.5, name: 'Ember bite' }, { weak: ['frost'], resist: ['fire', 'slash'] },
    'A lava hound in a spiked collar with a scar that still glows. Every fourth snap is a mouthful of embers.',
    'Warden Ignis threw a stick for it once. It came back with the stick, on fire, and put it down on her foot. She has only thrown stones since, and it brings those back too.',
    'Cinderjaw sits. Then it gives you a paw. Somebody must have taught it that.', ['Cinderjaw’s collar', 'Spiked and still warm. It’s too big for a cat, if you were thinking of it.']],
  ['champ_shriek', 'Old Shriek', 'harpy', 'skyreach:0',
    'Steals anything shiny. She’s wearing most of Highstairs’ teaspoons.',
    { every: 4, mult: 1.4, name: 'Dive for the shiny' }, { weak: ['pierce', 'storm'], resist: ['crush'] },
    'The oldest harpy on the monastery cliffs, with a crown made of spoons. Every fourth pass she dives at whatever’s shiny on you. Arrows and lightning bring her down; a hammer can’t reach.',
    'The monks stir their tea with a twig now. There’s one good spoon left, and it’s on a chain. She has been seen looking at the chain.',
    'Old Shriek drops the crown and flies off shouting.', ['A crown of teaspoons', 'The monks have been through it and thirty-one of them are theirs.']],
  ['champ_stayed', 'The Knight Who Stayed', 'voidknight', 'hollow:0',
    'He was told to hold the causeway until the King came back over it. He’s still holding it.',
    { every: 4, mult: 1.5, name: 'Oath stroke' }, { weak: ['aether', 'crush'], resist: ['slash', 'stab'] },
    'A void knight who has stood on the causeway under a faded banner since the castle fell. Every fourth stroke has his whole weight behind it.',
    'He mends the banner himself with whatever washes up. It’s mostly reeds now, and one sock. The Last Warden brings him needles, and he never asks what the news is.',
    'The Knight Who Stayed lays his banner down, and then he sits, very slowly, with a hand on the wall.', ['The tattered banner', 'The colours ran years ago. The stitching’s neat, though, all the way along.']]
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
