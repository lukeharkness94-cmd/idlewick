/* Idlewick: what there is to find on Exploration's walks (programme step 7; owner, 24 Dec 2026: "A map you fill in",
   "Help the towns beside it", "Three long walks"). js/charts.js has the rules, js/ruins.js the ruins, js/chart_page.js the
   page, js/hand_landmarks_1.js and _2.js the drawings.

   Every town has three places on its piece of the map: a quicker way, something else to carry home and an old ruin. A walk
   looks for one of them (the hero's standing choice), and so many walks find it. A rebuilt ruin stands between two towns
   and helps both. The coast path, the mountain pass and the high road go through several towns at once and each has one
   great landmark.
   `at` is where a thing stands on the map drawing, in its own pixels (js/hand_map.js, 490 x 250), middle and foot. */
(() => {
const Q = window.DQ, D = Q.data;
const place = (name, at, line) => ({ name, at, line });
D.CHART = {
  kinds: ['way', 'goods', 'ruin'],
  /* what each kind is called before it's found */
  words: { way: 'A quicker way', goods: 'Something else to carry', ruin: 'An old ruin' },
  /* walks to find each, by town in the map's order */
  need: { way: [8, 12, 16, 24, 32, 40, 50, 60], goods: [12, 20, 28, 40, 55, 70, 90, 110], ruin: [15, 25, 40, 60, 80, 110, 140, 180] },
  quicker: .75,      /* a walk's time once the quicker way is known */
  findXp: 5,         /* a find pays this many walks' XP */
  buildLvl: 10,      /* ruins can be rebuilt from here */
  towns: {
    willowbrook: { next: 'mossbarrow', carry: { log_oak: 2 }, crop: ['potato', 6], cost: { coins: 400, plank_normal: 12, bar_bronze: 4 },
      way: place('Stepping stones', [82, 197], 'Eight stones across the brook. The fifth one wobbles.'),
      goods: place('Windfall wood', [40, 164], 'Last winter’s gales took down a stand of oaks and nobody’s been to clear it.'),
      ruin: place('Old millrace', [68, 228], 'The mill burned down forty years ago. The wheel’s still here, and most of one wall.') },
    mossbarrow: { next: 'saltmere', carry: { crop_wheat: 3 }, crop: ['wheat', 6], cost: { coins: 1000, plank_oak: 12, bar_bronze: 8 },
      way: place('The sunken lane', [126, 176], 'A lane between two hedges. You can’t be seen from the road, so the geese don’t come.'),
      goods: place('Nobody’s field', [58, 112], 'Two families have argued over it for sixty years, so nobody ever cuts the wheat.'),
      ruin: place('Drovers’ arch', [152, 146], 'Cattle came through here on their way to market. Every farm’s brand is burned into the gatepost.') },
    saltmere: { next: 'ironpeak', carry: { cloth: 2 }, crop: ['cabbage', 6], cost: { coins: 3000, plank_oak: 20, bar_iron: 8 },
      way: place('Smugglers’ ledge', [197, 68], 'A path along the foot of the cliff. It’s dry for about six hours a day.'),
      goods: place('A wreck on the sand', [122, 66], 'She was carrying cloth. The top bales are fine.'),
      ruin: place('Tidekeeper’s steps', [207, 106], 'The tidekeeper wrote the high water on the wall every morning. The last one’s over your head.') },
    ironpeak: { next: 'gloomfen', carry: { ore_coal: 2 }, crop: ['pumpkin', 4], cost: { coins: 8000, plank_willow: 20, bar_steel: 8 },
      way: place('The cart tunnel', [276, 178], 'It goes straight through the hill. There’s a puddle in the middle and it’s deeper than it looks.'),
      goods: place('Open coal seam', [214, 176], 'The rain took the bank away and there was coal behind it.'),
      ruin: place('Abandoned weighhouse', [232, 132], 'Every cart of ore stopped here to be weighed. The scale still reads two pounds heavy.') },
    gloomfen: { next: 'emberfall', carry: { crop_goldleaf: 4 }, crop: ['goldleaf', 4], cost: { coins: 16000, plank_maple: 20, bar_steel: 14 },
      way: place('Dry boards', [336, 88], 'Somebody laid a boardwalk right across and never told the ferry.'),
      goods: place('Goldleaf bank', [258, 64], 'It only grows where the ground’s been under water, so there’s plenty.'),
      ruin: place('Sunken lantern post', [346, 116], 'There was a lamp here so people could find the path. It’s sunk up to the second window.') },
    emberfall: { next: 'skyreach', carry: { bar_steel: 2 }, crop: ['butterspud', 4], cost: { coins: 30000, plank_yew: 20, bar_mithril: 10 },
      way: place('Wardens’ stair', [314, 160], 'A hundred and twelve steps, cut by people with shorter legs than you.'),
      goods: place('The scrap heap', [366, 207], 'The forge throws out any bar with a mark on it. They’re perfectly good.'),
      ruin: place('Cinder watch', [402, 152], 'The fire wardens kept a lookout here until the roof caught fire.') },
    skyreach: { next: 'hollow', carry: { crop_sunbloom: 4 }, crop: ['rosehead', 3], cost: { coins: 50000, plank_magic: 20, bar_mithril: 16 },
      way: place('Goat stair', [370, 110], 'Goats made it. It’s quicker than the real one, and there’s no rail.'),
      goods: place('Sunny ledge', [436, 56], 'It faces south, out of the wind, and it’s yellow with sunbloom.'),
      ruin: place('Bell-ringer’s rest', [452, 110], 'Two hundred steps up to the old bell, and this is where you sat down.') },
    hollow: { next: 'emberfall', carry: { log_elder: 3 }, crop: ['starfruit', 2], cost: { coins: 80000, plank_elder: 20, bar_adamant: 12 },
      way: place('Raised causeway', [438, 184], 'It was under six inches of water. You walk where the posts are.'),
      goods: place('The king’s avenue', [449, 197], 'Two rows of elders, forty trees. The gales have had five of them.'),
      ruin: place('Flooded gatehouse', [433, 223], 'The gate’s wide open. The water came in after everybody left.') }
  },
  /* what a rebuilt ruin can be. Changing it is free. From Exploration 99 every one of them does more (`named`). */
  uses: {
    lookout: { name: 'Lookout', rare: 1.5, named: 2 },
    garden: { name: 'Garden', named: 2 },
    stall: { name: 'Market stall', named: .1 }
  },
  namedLvl: 99
};
const T = D.TOWNS.map(t => t.id), C = D.CHART;
for (const t of T) { const r = D.RECIPES['observe_' + t]; if (!r) continue;
  r.walk = t; }

/* ---------- the long walks: a minute each, at the XP an hour of the best town walk with its quicker way known ---------- */
C.long = [
  { id: 'walk_coast', lvl: 70, name: 'The coast path', towns: ['willowbrook', 'mossbarrow', 'saltmere'], times: 6, need: 40,
    line: 'Round the cliffs from Withy Green to the lighthouse, with the wind behind you.',
    path: [[50, 200], [31, 186], [24, 166], [27, 144], [38, 122], [50, 106], [58, 90], [74, 80], [90, 70], [110, 63], [134, 59], [158, 55], [172, 62], [178, 84], [176, 98]],
    mark: { name: 'The Whalebone Arch', at: [92, 82], line: 'Two jawbones off one whale, stood up either side of the path. You can walk through with your arms out.' },
    keep: { id: 'whale_tooth', name: 'Whale’s tooth', line: 'It’s as long as your hand. Somebody’s scratched a boat on it.' } },
  { id: 'walk_pass', lvl: 80, name: 'The mountain pass', towns: ['ironpeak', 'gloomfen', 'emberfall'], times: 2, need: 50,
    line: 'Up over the back of the mountains and down through the fen to the forges.',
    path: [[240, 164], [224, 184], [232, 200], [252, 206], [274, 196], [288, 176], [282, 150], [276, 122], [284, 98], [300, 88], [318, 98], [326, 122], [316, 160], [330, 186], [350, 178], [360, 168]],
    mark: { name: 'The Sleeping Giant', at: [240, 197], line: 'From the north it’s a hill. From the south it’s a man lying on his back, with trees growing out of his ears.' },
    keep: { id: 'stone_giant', name: 'Stone giant', line: 'Carved by a shepherd with a lot of time. It’s asleep as well.' } },
  { id: 'walk_high', lvl: 90, name: 'The high road', towns: ['skyreach', 'hollow'], times: 2, need: 60,
    line: 'Along the tops from Highstairs, above the clouds most of the way.',
    path: [[408, 76], [398, 56], [410, 42], [430, 38], [448, 46], [460, 62], [468, 80], [473, 102], [474, 124], [470, 146], [456, 160]],
    mark: { name: 'The King’s Chair', at: [462, 86], line: 'Somebody cut a chair out of the top of a mountain. It’s forty feet high and very cold to sit on.' },
    keep: { id: 'little_chair', name: 'Very small chair', line: 'The King’s Chair, four inches high. A beetle’s tried it.' } }
];
const best = D.RECIPES.observe_hollow;
for (const w of C.long) {
  const out = {}; for (const t of w.towns) { const s = D.SURVEYS.find(x => x.town === t), r = D.RECIPES['observe_' + t]; out[s.material] = r.out[s.material] * w.times; }
  const r = D.RECIPES[w.id] = { id: w.id, skill: 'exploration', lvl: w.lvl, name: w.name, tab: 'Long walks', in: { bread: w.towns.length }, out, t: 60000,
    xp: Math.round(best.xp * 60000 / (best.t * C.quicker)), ev: 'survey', cross: true, long: w.id, note: w.line };
  (D.RLIST.exploration = D.RLIST.exploration || []).push(r);
}
/* what opens with the level, so its note, the "Next" line and the New label know about it */
const opens = (l, name) => { const u = D.UNL.exploration = D.UNL.exploration || {}; (u[l] = u[l] || []).includes(name) || u[l].push(name); };
opens(C.buildLvl, 'Rebuild ruins'); for (const w of C.long) opens(w.lvl, w.name); opens(C.namedLvl, 'Your name on the map');
/* what a long walk's landmark leaves behind, for the cottage or a town house (js/decor.js; Q.decorKeep gives it) */
D.KEEPSAKES = D.KEEPSAKES || {}; for (const w of C.long) D.KEEPSAKES['keep_' + w.keep.id] = { id: 'keep_' + w.keep.id, name: w.keep.name, line: w.keep.line, price: 0, keep: w.keep.id };
C.walk = Object.fromEntries(C.long.map(w => [w.id, w]));
})();
