/* Mini-bosses (Nov 2026): named challenges between a region's ordinary creatures and its boss, so the climb from
   Grubnash (level 12, challenge from Combat 8) to Old Tusk (level 26, from Combat 18) has steps to aim for.
   Gnarlroot (level 18, from Combat 13) and the Rookmother (level 22, from Combat 16) each have a special attack, a
   weakness worth preparing for, a guaranteed piece of gear on the first victory, and a quest from a Mossbarrow local.
   They are fought directly from the Challenges strip (never in random encounters) and are added after hunting areas
   and wild companions are built, so existing companions and saves are unchanged. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, ico } = DQ;
/* stats follow data.js's mon() scaling (health x0.62, max hit x0.72) */
const mini = (id, name, town, cl, hp, max, att, def, coins, col, drops, info) => {
  const m = { id, name, town, cl, hp: Math.round(hp * .62), max: Math.max(1, Math.round(max * .72)), att, def, coins, col, drops, mini: info };
  D.MON[id] = m; D.MONLIST.push(m); return m;
};
mini('gnarlroot', 'Gnarlroot', 'mossbarrow', 18, 52, 4, 15, 17, [40, 90], '#7a5a3a',
  [['log_oak', [4, 8], 1], ['seed_cabbage', [2, 4], .5], ['coin_pouch', [1, 1], .3], ['iron_shield', [1, 1], .04], ['treasure_chest', [1, 1], .05]],
  { short: 'Gnarlroot', req: 13, first: 'iron_shield', special: { every: 4, mult: 1.4, name: 'Root snare' }, won: 'The orchard is quiet, and Granny Bramble can get to her apples.' });
mini('rookmother', 'The Rookmother', 'mossbarrow', 22, 70, 5, 17, 13, [70, 150], '#3a3a4a',
  [['feather', [10, 20], 1], ['coin_pouch', [1, 1], .45], ['iron_body', [1, 1], .04], ['bow_oak', [1, 1], .04], ['treasure_chest', [1, 1], .08]],
  { short: 'Rookmother', req: 16, first: 'iron_body', special: { every: 3, mult: 1.4, name: 'Diving strike' }, won: 'The rooks have left the wheat. Hunter Wynn buys you a drink and forgets to say why.' });
D.WEAK.gnarlroot = { weak: ['fire', 'slash'], resist: ['crush', 'pierce'] };
D.WEAK.rookmother = { weak: ['pierce', 'storm'], resist: ['crush'] };
if (D.LORE) {
  D.LORE.gnarlroot = { note: 'An old apple stump that got up one wet spring and has been walking about since. Every few blows it snares you in its roots.', legend: 'Granny Bramble’s great-grandmother planted it, and it was the first apple tree in Mossbarrow. It hasn’t been pruned for eighty years. She leaves a basket by the old hole every autumn, and one year there were three apples in it.' };
  D.LORE.rookmother = { note: 'The rook that leads all the others round the wheat fields. She dives every third pass, hard.', legend: 'Hunter Wynn has been trying to shoot her since he was nine. She takes the arrows home, and there are over a hundred in the nest. Each spring she leaves one black feather on his doorstep.' };
}
/* quests that point at them, from Mossbarrow locals */
const quest = q => { if (D.QM[q.id]) return; D.QUESTS.push(q); D.QM[q.id] = q; };
quest({ id: 'mb_gnarlroot', town: 'mossbarrow', name: 'Roots in the Orchard', giver: 'Granny Bramble', adv: 12, req: null,
  blurb: 'One of the old tree stumps has got up and started walking round the orchard, dear. We call it Gnarlroot. It’s hit the postman twice, and I can’t get to my apples. Could you put a stop to it for me? Look it up in your field guide first, so you know what you’re dealing with.',
  obj: [{ ev: 'guide', key: 'gnarlroot', n: 1, label: 'Study Gnarlroot in your field guide' }, { ev: 'kill', key: 'gnarlroot', n: 1, label: 'Defeat Gnarlroot in the orchard' }],
  reward: { xp: { melee: 1400, defence: 900 }, coins: 400 }, thanks: 'There. It wanted pruning, poor old thing, that’s all. Have some coins, dear, and there’s apple pie on Sunday. Barbara’s had the crust off, but the rest is fine.' });
quest({ id: 'mb_rookmother', town: 'mossbarrow', name: 'The Rookmother', giver: 'Hunter Wynn', adv: 15, req: null,
  blurb: 'It’s the rooks, they’re stripping the wheat. There’s one that’s much bigger than the others, we call her the Rookmother, and they all follow her. I’ve been trying to catch her for twenty years. Could you have a go? Read up on her in your field guide first. That’s, um, that’s what I’d do.',
  obj: [{ ev: 'guide', key: 'rookmother', n: 1, label: 'Study the Rookmother in your field guide' }, { ev: 'kill', key: 'rookmother', n: 1, label: 'Bring down the Rookmother' }],
  reward: { xp: { melee: 1800, hitpoints: 1000 }, coins: 650 }, thanks: 'Twenty years. And you just, well. I’m glad. I think I’m glad. I’ll buy you a drink. I might need somebody to walk back with, after.' });

/* ---------- Saltmere to Highstairs (Nov 2026): two challenges in every later region ----------
   After Barnacle the next named fight used to be Frostmaw twenty combat levels on, then Morwenna and Pyrrhax another
   twenty each. Each region now has two steps on the way, each with a first-victory piece of the next gear tier. */
mini('brinemaw', 'The Brinemaw', 'saltmere', 30, 92, 9, 24, 26, [90, 180], '#c8643a',
  [['raw_lobster', [2, 4], .6], ['coin_pouch', [1, 1], .4], ['steel_helm', [1, 1], .04], ['treasure_chest', [1, 1], .08]],
  { short: 'the Brinemaw', req: 21, first: 'steel_helm', special: { every: 4, mult: 1.4, name: 'Pincer crush' }, won: 'The harbour steps are clear, and there are crabs in the pots again.' });
mini('lanternjack', 'Lanternjack', 'saltmere', 33, 86, 8, 28, 22, [120, 240], '#5a7a8a',
  [['coin_pouch', [1, 2], .6], ['rune', [8, 16], .5], ['steel_shield', [1, 1], .04], ['treasure_chest', [1, 1], .1]],
  { short: 'Lanternjack', req: 23, first: 'steel_shield', special: { every: 3, mult: 1.4, name: 'False light' }, won: 'The false light on the shoals is out. Two boats came in late tonight and both found the harbour.' });
mini('hoarfang', 'Hoarfang', 'ironpeak', 42, 150, 11, 38, 32, [200, 380], '#b8d0e0',
  [['wolf_pelt', [3, 6], 1], ['coin_pouch', [1, 2], .5], ['mithril_helm', [1, 1], .04], ['treasure_chest', [1, 1], .1]],
  { short: 'Hoarfang', req: 31, first: 'mithril_helm', special: { every: 4, mult: 1.5, name: 'Pack howl' }, won: 'The pass is quiet. The pack has gone back up the mountain.' });
/* its health came down from 205 on 25 Dec 2026 (owner: "Ease one, label one"): 4 in 10 plain heroes beat it, against 9 in 10 or more at every other challenge */
mini('cairnwarden', 'The Cairn Warden', 'ironpeak', 49, 164, 15, 42, 46, [280, 520], '#8a8f98',
  [['ore_coal', [6, 12], 1], ['coin_pouch', [1, 2], .5], ['mithril_shield', [1, 1], .04], ['treasure_chest', [1, 1], .12]],
  { short: 'the Cairn Warden', req: 38, first: 'mithril_shield', special: { every: 4, mult: 1.6, name: 'Rockfall' }, won: 'The cairn is a heap of stones again. The high road is open as far as the glacier.' });
mini('bellringer', 'The Drowned Bellringer', 'gloomfen', 60, 290, 21, 56, 50, [420, 760], '#6a8a7a',
  [['coin_pouch', [2, 3], .6], ['rune', [20, 40], .5], ['adamant_helm', [1, 1], .04], ['treasure_chest', [1, 1], .12]],
  { short: 'the Bellringer', req: 51, first: 'adamant_helm', special: { every: 4, mult: 1.5, name: 'Tolling' }, won: 'The sunken bell has stopped, and Mucklefen sleeps past six.' });
mini('gallowmoth', 'Gallowmoth', 'gloomfen', 68, 255, 21, 64, 54, [560, 980], '#d8d0e8',
  [['feather', [20, 40], 1], ['coin_pouch', [2, 3], .6], ['adamant_shield', [1, 1], .04], ['treasure_chest', [1, 1], .14]],
  { short: 'Gallowmoth', req: 58, first: 'adamant_shield', special: { every: 3, mult: 1.4, name: 'Dust of sleep' }, won: 'Gallowmoth comes down in the reeds. The lanterns along the path are burning again.' });
mini('slagmaw', 'Slagmaw', 'emberfall', 80, 540, 31, 76, 72, [900, 1500], '#e0703a',
  [['ore_coal', [12, 24], 1], ['coin_pouch', [2, 4], .6], ['rune_helm', [1, 1], .04], ['treasure_chest', [1, 1], .15]],
  { short: 'Slagmaw', req: 71, first: 'rune_helm', special: { every: 4, mult: 1.5, name: 'Molten spit' }, won: 'The slag pits cool down and Dob’s furnaces draw properly again.' });
mini('ashmatriarch', 'The Ashen Matriarch', 'emberfall', 90, 520, 30, 84, 78, [1200, 2000], '#8a3a3a',
  [['coin_pouch', [3, 4], .7], ['rune', [40, 80], .5], ['rune_shield', [1, 1], .04], ['treasure_chest', [1, 1], .16]],
  { short: 'the Matriarch', req: 78, first: 'rune_shield', special: { every: 4, mult: 1.6, name: 'Ashfall' }, won: 'The drakes have scattered. You can walk the ridge road without looking up.' });
mini('stormram', 'The Stormcrown Ram', 'skyreach', 100, 640, 47, 94, 90, [1600, 2600], '#e8e4d0',
  [['coin_pouch', [3, 5], .7], ['astral_helm', [1, 1], .04], ['treasure_chest', [1, 1], .18]],
  { short: 'the Stormcrown Ram', req: 83, first: 'astral_helm', special: { every: 4, mult: 1.5, name: 'Thunder charge' }, won: 'The ram looks at you for a while, then climbs up out of sight. The stair is open.' });
mini('cloudbreaker', 'Cloudbreaker', 'skyreach', 106, 555, 44, 98, 90, [2000, 3200], '#7aa0d8',
  [['coin_pouch', [4, 5], .7], ['rune', [60, 120], .5], ['astral_shield', [1, 1], .04], ['treasure_chest', [1, 1], .2]],
  { short: 'Cloudbreaker', req: 87, first: 'astral_shield', special: { every: 3, mult: 1.4, name: 'Breaching dive' }, won: 'It sinks back under the cloud. They’re ringing the bells at Highstairs.' });
/* Highstairs' mini-bosses come down with its creatures (creature_roster.js, D.LATE_SHIFT) */
for (const id of ['stormram', 'cloudbreaker']) (D.shiftFoe || (() => {}))(D.MON[id], (D.LATE_SHIFT || {}).skyreach || 0);
Object.assign(D.WEAK, {
  brinemaw: { weak: ['crush', 'storm'], resist: ['slash', 'pierce'] }, lanternjack: { weak: ['stab', 'aether'], resist: ['storm'] },
  hoarfang: { weak: ['fire', 'slash'], resist: ['frost'] }, cairnwarden: { weak: ['crush', 'aether'], resist: ['slash', 'pierce'] },
  bellringer: { weak: ['fire', 'slash'], resist: ['stab'] }, gallowmoth: { weak: ['pierce', 'fire'], resist: ['aether'] },
  slagmaw: { weak: ['frost', 'crush'], resist: ['fire', 'slash'] }, ashmatriarch: { weak: ['frost', 'pierce'], resist: ['fire'] },
  stormram: { weak: ['crush', 'pierce'], resist: ['storm'] }, cloudbreaker: { weak: ['pierce', 'frost'], resist: ['slash'] } });
if (D.LORE) Object.assign(D.LORE, {
  brinemaw: { note: 'A crab the size of a rowing boat that lives on the harbour steps. Every fourth blow is the big pincer.', legend: 'Harbourmaster Ilsa has charged it mooring fees for three years and it hasn’t paid. She has the bill pinned to the wall by the steps, where it can see it. In June it ate the first page.' },
  lanternjack: { note: 'A wrecker who swings a false light out on the shoals. Every third swing dazzles you and he strikes hard.', legend: 'He was a pilot once, and a good one, until he ran his own ship on to those rocks. Two winters later there was a light out there. Saltmere’s crews won’t steer by any lamp that moves.' },
  hoarfang: { note: 'The white wolf that leads the pack in the high pass. Every fourth attack it howls and the bite lands heavier.', legend: 'It took Captain Hrod’s left boot when he was a recruit, with Hrod still partly in it. He has kept the right one on his mantelpiece ever since.' },
  cairnwarden: { note: 'A heap of old stones on the high road that has started walking about. Every fourth blow brings the rocks down.', legend: 'Dagna’s grandfather built the cairn to mark the turning, and miners have added a stone on the way past ever since. It got up the winter the turning was moved. It still tries to send people left.' },
  bellringer: { note: 'He still rings the chapel bell that sank with him. Every fourth toll rattles your teeth.', legend: 'His name was Edwin Marsh and he rang the bell at Mucklefen for forty years. When the chapel flooded he went back for the rope. Nan Poole takes him a candle each autumn, and by morning somebody has moved it to the other side of the step.' },
  gallowmoth: { note: 'A pale moth as wide as a door that goes from lantern to lantern all night. Every third pass it shakes down sleeping dust.', legend: 'Mother Alder gives the dust for bad dreams, one pinch in warm milk. The ferryman had a whole spoonful once. He slept for two days and woke up in Saltmere, and the ferry was with him.' },
  slagmaw: { note: 'A toad made of half-cooled rock that lives in the slag pits. Every fourth attack it spits molten stone.', legend: 'Dob’s apprentices threw it a turnip for a dare, and it has come to the edge at noon every day since. Dob quenched a sword in its pond once, and lost the tongs.' },
  ashmatriarch: { note: 'The old mother of the ridge drakes. Every fourth breath she beats down a rain of hot ash.', legend: 'Warden Ignis was on the ridge as a girl when she came over the first time. They have met every summer since. Ignis has four scars from it, and there’s a notch in the left wing that is Ignis’s work.' },
  stormram: { note: 'A mountain ram with lightning stuck in its horns. Every fourth charge lands like thunder.', legend: 'Brother Aldous says it’s a blessing, and he says so from indoors. The bell tower has been struck nine times and the ram was standing on it for seven. The other two it was on the kitchen.' },
  cloudbreaker: { note: 'Something with fins that swims in the cloud below Highstairs. Every third pass it breaches and dives.', legend: 'Abbot Tull has watched it since she was a novice and has never seen all of it at once. She draws whichever bit she gets: a fin, a tail, an eye as big as a cartwheel. The drawings are pinned up in the long passage, and they don’t join up.' } });
[['brinemaw', 'ms_brinemaw', 'Mooring Fees', 'Harbourmaster Ilsa', 20, 'There’s an enormous crab on the harbour steps. We’re calling it the Brinemaw. It’s been there for three days, and the crews are having to get to their ships along a plank. Could you get rid of it for me? Have a look at it in your field guide first. I went out and shouted at it, and that didn’t help.', 'Clear the Brinemaw off the harbour steps', 3200, 900, 'The steps are clear, and there’s crab for everybody’s tea. Thank you. I’m going to go and eat my sandwich out there, because I can.'],
 ['lanternjack', 'ms_lanternjack', 'The False Light', 'Smith Tolla', 23, 'There’s somebody out on the shoals at night with a lantern. The boats think it’s the harbour light and steer straight on to the rocks, and that’s three of them since spring. We call him Lanternjack. Could you put a stop to it? Look him up in your field guide first. I’m the one who has to mend the boats, and I’m running out of nails.', 'Put out Lanternjack’s light', 4200, 1200, 'That’s put Lanternjack’s light out for good. I sat up last night to make sure. Thank you. I must have got through nine thousand nails because of that lamp.'],
 ['hoarfang', 'ms_hoarfang', 'The White Pack', 'Captain Hrod', 30, 'There is a big white wolf leading the pack in the pass. My men call it Hoarfang. It waits where the snow makes the road narrow, and I only have two drivers left who will go that way. Would you drive it off for us? Look it up in your field guide first. It has already had one of my boots.', 'Drive Hoarfang from the pass', 9000, 2000, 'Both carts are through. Thank you. I have put three men on that bend, to be safe. You did not happen to see my boot?'],
 ['cairnwarden', 'ms_cairnwarden', 'Stones on the High Road', 'Foreman Dagna', 37, 'You know the big cairn on the high road? It’s got up and started walking about, and it’s turning my miners back. I’m not sending a crew against something that size. I’d like to ask you, but only if you’re sure about it. Read up on it first, and don’t stand underneath it.', 'Settle the Cairn Warden', 16000, 3200, 'The cairn’s back in a heap? You’re sure? Good. Then I can open the upper seams again. Thank you. I went up and put a stone on it myself, because my grandad always did.'],
 ['bellringer', 'ms_bellringer', 'The Bell Under the Water', 'Nan Poole', 50, 'Can you hear that bell, out by the old chapel? That’s Edwin. He was our bell-ringer for forty years, until he drowned, and I don’t think anybody’s told him he can stop. Would you go out there and help him rest? Read about him in your field guide first, love.', 'Lay the Drowned Bellringer to rest', 42000, 6000, 'Edwin’s stopped ringing. I lay awake and listened for him last night, isn’t that silly? Thank you, love. I’ll still take him a candle.'],
 ['gallowmoth', 'ms_gallowmoth', 'Dust on the Lanterns', 'Mother Alder', 57, 'Nobody here is sleeping properly, and I know why. There’s a giant moth called Gallowmoth, and it puts the lanterns out and drops its dust on everybody. I found the ferryman asleep in a ditch. Could you look it up in your field guide, and then bring it down for me? Put some of the dust in a jar if you can. I can use it.', 'Bring down Gallowmoth', 60000, 8500, 'Oh, well done. There’s ten years’ worth in that jar. If you can’t get to sleep, have half a pinch in warm milk. Go on, take some with you, you look worn out.'],
 ['slagmaw', 'ms_slagmaw', 'Something in the Slag', 'Dob the smith', 70, 'There’s a giant toad living in the slag pit! We call it Slagmaw. It’s made of rock and it spits, and it’s eaten three of our barrows! I can’t get the furnaces to draw with that in there. Could you get rid of it? Look it up in your field guide first, and mind yourself, because it aims.', 'Break Slagmaw’s crust', 130000, 18000, 'Ha! The furnaces are roaring! Thank you! I’d shake your hand, but look at the state of mine. Is there any water in that?'],
 ['ashmatriarch', 'ms_ashmatriarch', 'Mother of Drakes', 'Warden Ignis', 77, 'There’s an old drake up on the ridge road called the Ashen Matriarch, and all the others follow her. She’s burned six carts this month. I’ve fought her four times, and I’ve got the scars. Would you try? Read up on her first. When she lifts her head she’s about to breathe fire, so don’t stand still.', 'Defeat the Ashen Matriarch', 190000, 26000, 'The road’s open, thank you. I expect she’ll be back next summer, but I’ll have more people by then. Has she still got that notch in her wing? I did that.'],
 ['stormram', 'ms_stormram', 'The Crown of Lightning', 'Brother Aldous', 87, 'There’s a ram on the abbey stairs with lightning in its horns. We call it the Stormcrown Ram. The other brothers say it’s a blessing, but I was bringing up forty loaves when it got me. Could you make it stand somewhere else? Look it up in your field guide before you go near it.', 'Humble the Stormcrown Ram', 300000, 42000, 'The ram’s up on the roof now, so it’s only blessing the tiles! I got all the bread up in one go today. Well, it was toast by the time I got here. Thank you!'],
 ['cloudbreaker', 'ms_cloudbreaker', 'What Swims Below', 'Abbot Tull', 91, 'Would you look at something for me? There’s a huge creature living in the cloud under our lower terrace. It comes up and hits the wall, and we’re all tired of mending it. We call it Cloudbreaker. I’ve been drawing it since I was a novice. Could you read up on it, and then turn it back for us?', 'Turn back Cloudbreaker', 380000, 55000, 'You saw all of Cloudbreaker? The whole thing? Come and sit down, here, by the paper. How many fins has it got?']
].forEach(([mid, id, name, giver, adv, blurb, label, xp, coins, thanks]) => { const m = D.MON[mid];
  quest({ id, town: m.town, name, giver, adv, req: null, rtype: 'bounty', blurb, obj: [{ ev: 'guide', key: mid, n: 1, label: `Study ${m.mini.short} in your field guide` }, { ev: 'kill', key: mid, n: 1, label }], reward: { xp: { melee: xp, defence: Math.round(xp * .6) }, coins }, thanks }); });

/* ---------- art: two original creatures, drawn in the house style ---------- */
const A = DQ.pixelArt;
if (A && A.CREATURE_SPECS) {
  const { Spr, ramp, mix } = A, rp = c => ramp(c);
  A.CREATURE_SPECS.gnarlroot = () => { const s = Spr(32, 32), bark = rp('#7a5a3a'), dark = rp('#4a3424'), moss = rp('#5f9a45'), ring = rp('#c8a070');
    /* roots for legs, a squat trunk, a cut top with rings, branch arms, moss and glowing knot-eyes */
    s.poly([[8, 30], [11, 24], [13, 25], [11, 31]], dark); s.poly([[24, 30], [21, 24], [19, 25], [21, 31]], dark); s.poly([[14, 31], [15, 25], [17, 25], [18, 31]], dark);
    s.rect(9, 9, 14, 17, bark); s.rect(9, 9, 2, 17, rp(mix('#7a5a3a', '#ffffff', .18))); s.rect(19, 9, 4, 17, dark);
    s.ell(16, 9, 7, 2.6, ring); s.ell(16, 9, 4.4, 1.6, rp('#a8804e')); s.ell(16, 9, 2, .8, ring);
    s.line(9, 15, 3, 10, bark); s.line(4, 10, 2, 6, bark); s.line(4, 10, 6, 6, bark); s.line(23, 14, 29, 9, dark); s.line(28, 9, 30, 5, dark); s.line(28, 9, 26, 5, dark);
    s.ell(3, 6, 2, 1.6, moss); s.ell(29, 5, 2, 1.6, moss); s.ell(12, 11, 3, 1.4, moss); s.ell(21, 21, 2, 1.4, moss);
    for (let y = 12; y < 26; y += 4) s.line(13, y, 14, y + 2, null, '#4a3424');
    s.fix(13, 16, '#d8f070'); s.fix(18, 16, '#d8f070'); s.fix(13, 17, '#a0c040'); s.fix(18, 17, '#a0c040');
    s.line(13, 21, 18, 20, null, '#2a1a10'); return s; };
  A.CREATURE_SPECS.rookmother = () => { const s = Spr(32, 32), body = rp('#3a3a4a'), wing = rp('#2a2a38'), sheen = rp('#5a5a7a'), beak = rp('#9aa0a8');
    /* a great crow with wings half spread, a ruff, a heavy grey beak, red eye and hooked talons */
    s.poly([[15, 13], [1, 8], [4, 14], [2, 18], [13, 21]], wing); s.poly([[17, 13], [31, 8], [28, 14], [30, 18], [19, 21]], wing);
    for (let i = 0; i < 5; i++) { s.line(3 + i * 2, 10 + i, 5 + i * 2, 15 + i, null, '#4a4a64'); s.line(29 - i * 2, 10 + i, 27 - i * 2, 15 + i, null, '#1e1e2a'); }
    s.ell(16, 18, 6, 7, body); s.ell(14, 16, 3, 4, sheen); s.ell(16, 9, 4.4, 4.2, body); s.ell(15, 8, 2, 1.6, sheen);
    s.poly([[11, 12], [16, 15], [21, 12], [19, 15], [16, 17], [13, 15]], wing);
    s.poly([[19, 9], [25, 10], [19, 12]], beak); s.line(19, 11, 24, 10, null, '#5a6068');
    s.fix(17, 8, '#e0403a'); s.fix(17, 7, '#ff8a6a');
    s.poly([[12, 24], [16, 30], [20, 24]], rp('#2a2a38')); for (const x of [13, 19]) { s.line(x, 25, x, 29, null, '#c8b070'); s.fix(x - 1, 30, '#c8b070'); s.fix(x + 1, 30, '#c8b070'); }
    return s; };
  /* --- the later regions' challenges (all drawn facing right, like the rest) --- */
  A.CREATURE_SPECS.brinemaw = () => { const s = Spr(32, 32), sh = rp('#c8643a'), dk = rp('#8a3a24'), pale = rp('#f0c8a0');
    for (const [x, d] of [[7, -1], [10, -1], [22, 1], [25, 1]]) { s.line(x, 22, x + d * 3, 27, dk); s.line(x + d * 3, 27, x + d * 2, 30, dk); }
    s.ell(16, 19, 10, 6, sh); s.ell(15, 17, 7, 3, rp(mix('#c8643a', '#ffffff', .2))); s.ell(16, 23, 8, 2.4, pale);
    for (const x of [10, 14, 19, 23]) s.fix(x, 15 + (x % 3), '#f4a878');
    s.line(7, 16, 3, 10, dk); s.ell(4, 8, 3.4, 3.6, sh); s.poly([[2, 5], [5, 1], [6, 6]], pale); s.poly([[6, 6], [8, 3], [7, 8]], dk);
    s.line(25, 15, 28, 8, dk); s.ell(27, 6, 4.4, 4.8, sh); s.poly([[24, 3], [27, -1], [28, 4]], pale); s.poly([[29, 4], [32, 0], [31, 7]], dk); s.ell(26, 6, 2, 2, rp(mix('#c8643a', '#ffffff', .25)));
    s.line(13, 13, 13, 10, dk); s.line(19, 13, 19, 10, dk); s.fix(13, 9, '#1a1a1a'); s.fix(19, 9, '#1a1a1a'); s.fix(13, 8, '#ffffff'); s.fix(19, 8, '#ffffff');
    s.line(13, 21, 19, 21, null, '#6a2a1a'); return s; };
  A.CREATURE_SPECS.lanternjack = () => { const s = Spr(32, 32), coat = rp('#3a5060'), dk = rp('#24323c'), skin = rp('#a8c0b8'), hat = rp('#2a2a34'), glow = rp('#f4e08a');
    s.poly([[10, 13], [20, 13], [23, 29], [7, 29]], coat); s.poly([[17, 13], [20, 13], [23, 29], [19, 29]], dk); s.line(15, 14, 15, 28, null, '#1a2228');
    s.rect(10, 29, 4, 2, hat); s.rect(17, 29, 4, 2, hat);
    s.ell(15, 9, 3.6, 3.8, skin); s.poly([[8, 7], [22, 7], [19, 5], [11, 5]], hat); s.rect(11, 2, 8, 4, hat); s.line(11, 5, 19, 5, null, '#6a5a3a');
    s.fix(14, 9, '#e8f8ff'); s.fix(17, 9, '#e8f8ff'); s.line(13, 12, 17, 12, null, '#5a7a74');
    for (const x of [12, 14, 16, 18]) s.line(x, 13, x, 15 + (x % 4 ? 1 : 0), null, '#8aa8a0');
    s.line(20, 15, 26, 11, coat); s.line(26, 11, 27, 6, null, '#8a7a5a'); s.line(27, 6, 27, 14, null, '#5a4a30');
    s.ell(27, 17, 3, 3.4, glow); s.rect(25, 13, 5, 1, rp('#6a5a3a')); s.rect(25, 21, 5, 1, rp('#6a5a3a')); s.fix(27, 17, '#ffffff'); s.fix(26, 16, '#fff4b0');
    s.line(10, 15, 5, 21, coat); s.line(5, 21, 3, 26, null, '#b8c0c8'); s.fix(2, 27, '#e8eef4'); return s; };
  A.CREATURE_SPECS.hoarfang = () => { const s = Spr(32, 32), fur = rp('#c8dce8'), dk = rp('#7a94a8'), ice = rp('#8ad0f0');
    s.poly([[3, 17], [0, 12], [2, 11], [6, 15]], fur); s.ell(13, 18, 9, 5.4, fur); s.ell(11, 16, 6, 2.6, rp('#eef6fa'));
    for (const x of [6, 10, 17, 21]) { s.rect(x, 22, 3, 7, x > 12 ? dk : fur); s.rect(x, 29, 4, 1, dk); }
    s.ell(23, 12, 5, 4.6, fur); s.poly([[26, 12], [32, 14], [26, 16]], fur); s.fix(31, 14, '#2a3a4a'); s.line(26, 16, 30, 16, null, '#5a7488');
    s.poly([[20, 9], [21, 3], [23, 8]], dk); s.poly([[24, 8], [26, 3], [27, 9]], fur); s.fix(25, 11, '#ffd24a'); s.fix(26, 11, '#fff0a0');
    for (const x of [27, 29]) s.fix(x, 17, '#ffffff');
    for (const [x, y] of [[8, 13], [11, 11], [14, 12], [17, 11]]) s.poly([[x, y + 2], [x + 1, y - 2], [x + 2, y + 2]], ice);
    s.line(18, 15, 21, 20, null, '#9ab4c6'); return s; };
  A.CREATURE_SPECS.cairnwarden = () => { const s = Spr(32, 32), st = rp('#8a8f98'), dk = rp('#5a5f6a'), lt = rp('#b4bac4'), moss = rp('#6a9a58');
    s.rect(9, 25, 6, 6, dk); s.rect(18, 25, 6, 6, st); s.rect(8, 30, 8, 1, dk); s.rect(17, 30, 8, 1, dk);
    s.poly([[7, 13], [25, 13], [26, 25], [6, 25]], st); s.rect(7, 13, 3, 12, lt); s.rect(21, 14, 5, 11, dk);
    s.line(6, 19, 26, 19, null, '#4a4e58'); s.line(13, 13, 14, 19, null, '#4a4e58'); s.line(19, 19, 18, 25, null, '#4a4e58');
    s.rect(11, 5, 10, 8, st); s.rect(11, 5, 2, 8, lt); s.rect(13, 2, 6, 3, lt); s.rect(15, 0, 3, 2, st);
    s.rect(13, 8, 2, 2, rp('#1a1e24')); s.rect(17, 8, 2, 2, rp('#1a1e24')); s.fix(13, 8, '#8af0ff'); s.fix(17, 8, '#8af0ff');
    s.rect(1, 14, 5, 8, st); s.rect(0, 22, 6, 5, dk); s.rect(26, 13, 5, 8, dk); s.rect(26, 21, 6, 6, st); s.rect(27, 22, 2, 2, lt);
    s.ell(9, 13, 2.4, 1.2, moss); s.ell(22, 5, 2, 1, moss); s.ell(3, 14, 2, 1, moss); return s; };
  A.CREATURE_SPECS.bellringer = () => { const s = Spr(32, 32), robe = rp('#4a6a5e'), dk = rp('#2c4038'), bone = rp('#c8d4c0'), brass = rp('#b8923a'), weed = rp('#3a8a5a');
    s.poly([[9, 11], [19, 11], [22, 30], [6, 30]], robe); s.poly([[16, 11], [19, 11], [22, 30], [17, 30]], dk);
    for (const x of [7, 10, 13, 16, 19]) s.line(x, 28, x, 31, null, '#2c4038');
    s.ell(14, 7, 4.6, 5, robe); s.ell(15, 8, 2.8, 3.2, rp('#141c18')); s.fix(14, 8, '#9af0d0'); s.fix(17, 8, '#9af0d0');
    s.line(9, 14, 5, 20, robe); s.fix(4, 21, '#c8d4c0'); s.line(4, 18, 6, 14, null, '#3a8a5a'); s.line(12, 16, 11, 24, null, '#3a8a5a'); s.ell(11, 25, 1.4, 1, weed);
    s.line(19, 14, 25, 11, robe); s.fix(26, 11, '#c8d4c0'); s.line(26, 11, 26, 14, null, '#6a5a30');
    s.poly([[23, 15], [29, 15], [31, 23], [21, 23]], brass); s.rect(21, 23, 11, 2, rp('#8a6a24')); s.rect(23, 16, 2, 6, rp('#e8c868')); s.fix(26, 26, '#5a4a20'); s.fix(26, 27, '#5a4a20');
    s.ell(27, 19, 1.4, 1, weed); s.line(8, 12, 20, 12, null, '#6a5a30'); return s; };
  A.CREATURE_SPECS.gallowmoth = () => { const s = Spr(32, 32), wing = rp('#d8d0e8'), dk = rp('#9a8ab8'), body = rp('#6a5a7a'), eye = rp('#e8a03a');
    s.poly([[15, 12], [3, 2], [0, 10], [4, 18], [14, 18]], wing); s.poly([[17, 12], [29, 2], [32, 10], [28, 18], [18, 18]], wing);
    s.poly([[14, 18], [5, 20], [4, 27], [10, 29], [15, 22]], dk); s.poly([[18, 18], [27, 20], [28, 27], [22, 29], [17, 22]], dk);
    s.ell(7, 10, 3, 3, eye); s.ell(25, 10, 3, 3, eye); s.ell(7, 10, 1.4, 1.4, rp('#2a1a2a')); s.ell(25, 10, 1.4, 1.4, rp('#2a1a2a')); s.fix(7, 9, '#ffffff'); s.fix(25, 9, '#ffffff');
    for (const [a, b, c, d] of [[14, 14, 4, 5], [14, 16, 2, 13], [18, 14, 28, 5], [18, 16, 30, 13], [13, 21, 6, 26], [19, 21, 26, 26]]) s.line(a, b, c, d, null, '#b0a4cc');
    s.ell(16, 16, 2.6, 8, body); for (let y = 12; y < 24; y += 3) s.line(14, y, 18, y, null, '#4a3e58');
    s.ell(16, 8, 2.6, 2.4, body); s.fix(15, 8, '#f8f0a0'); s.fix(17, 8, '#f8f0a0'); s.line(15, 6, 11, 1, null, '#4a3e58'); s.line(17, 6, 21, 1, null, '#4a3e58'); s.fix(10, 1, '#d8d0e8'); s.fix(22, 1, '#d8d0e8');
    return s; };
  A.CREATURE_SPECS.slagmaw = () => { const s = Spr(32, 32), rock = rp('#4a3a3a'), dk = rp('#2c2224'), lava = rp('#f08a2a'), hot = rp('#ffd060');
    s.ell(5, 27, 4, 2.6, dk); s.ell(27, 27, 4, 2.6, dk); s.rect(2, 28, 7, 2, rock); s.rect(24, 28, 7, 2, rock);
    s.ell(16, 20, 12, 9, rock); s.ell(13, 16, 7, 4, rp('#6a5454')); s.ell(18, 24, 9, 4, dk);
    s.poly([[6, 21], [26, 21], [24, 26], [16, 28], [8, 26]], lava); s.poly([[9, 22], [23, 22], [21, 25], [16, 26], [11, 25]], hot);
    for (const x of [9, 13, 17, 21]) s.poly([[x, 21], [x + 1, 23], [x + 2, 21]], rock);
    s.ell(9, 11, 3.4, 3.2, rock); s.ell(23, 11, 3.4, 3.2, rock); s.ell(9, 11, 1.8, 1.8, hot); s.ell(23, 11, 1.8, 1.8, hot); s.fix(9, 11, '#3a1a0a'); s.fix(23, 11, '#3a1a0a');
    for (const [a, b, c, d] of [[13, 13, 15, 17], [15, 17, 13, 19], [20, 14, 19, 18], [25, 17, 27, 21], [5, 18, 7, 21]]) s.line(a, b, c, d, null, '#f08a2a');
    s.fix(14, 15, '#ffd060'); s.fix(26, 19, '#ffd060'); return s; };
  A.CREATURE_SPECS.ashmatriarch = () => { const s = Spr(32, 32), sc = rp('#8a3a3a'), dk = rp('#5a2228'), ash = rp('#b0a8a8'), horn = rp('#e0d4c0'), wing = rp('#6a2c34');
    s.poly([[12, 14], [2, 3], [0, 12], [3, 17], [1, 21], [11, 20]], wing); for (const x of [3, 6, 9]) s.line(12, 14, x - 2, 4 + (9 - x), null, '#8a4048');
    s.poly([[2, 26], [0, 22], [7, 22], [10, 25]], sc); s.ell(13, 22, 8, 5.6, sc); s.ell(11, 20, 5, 2.4, rp('#b05050')); s.ell(13, 26, 6, 2, rp('#d8a070'));
    s.rect(8, 26, 3, 4, dk); s.rect(16, 26, 3, 4, dk); s.rect(7, 30, 5, 1, horn); s.rect(15, 30, 5, 1, horn);
    s.poly([[17, 20], [20, 10], [24, 10], [22, 22]], sc); s.ell(24, 8, 4.6, 3.6, sc); s.poly([[27, 7], [32, 9], [27, 11]], sc); s.line(27, 10, 31, 10, null, '#3a1418');
    s.poly([[20, 6], [18, 0], [22, 5]], horn); s.poly([[23, 5], [23, -1], [26, 5]], horn); s.fix(26, 7, '#ffd24a'); s.fix(27, 7, '#fff0a0'); s.fix(31, 8, '#2a0a0a');
    for (const [x, y] of [[12, 17], [15, 16], [18, 15], [20, 12]]) s.poly([[x, y + 2], [x + 1, y - 1], [x + 2, y + 2]], ash);
    for (const [x, y] of [[29, 13], [30, 16], [28, 18]]) s.fix(x, y, '#d8d0d0'); return s; };
  A.CREATURE_SPECS.stormram = () => { const s = Spr(32, 32), wool = rp('#e8e4d0'), dk = rp('#b0a888'), face = rp('#4a4038'), horn = rp('#c8a04a'), bolt = rp('#8adcff');
    for (const x of [7, 11, 18, 22]) { s.rect(x, 23, 2, 6, face); s.rect(x, 29, 3, 2, rp('#2a241e')); }
    s.ell(14, 18, 10, 6.4, wool); for (const [x, y] of [[7, 14], [11, 12], [15, 12], [19, 13], [9, 20], [14, 22], [19, 21]]) s.ell(x, y, 2.6, 2.2, (x + y) % 2 ? wool : dk);
    s.ell(5, 16, 2, 2, wool); s.poly([[21, 11], [28, 12], [29, 19], [24, 20]], face); s.fix(26, 14, '#ffe060'); s.line(27, 19, 29, 19, null, '#2a241e');
    s.ell(23, 10, 4.6, 4.4, horn); s.ell(23, 10, 2.6, 2.4, rp('#8a6a2a')); s.ell(23, 10, 1, 1, horn); s.poly([[26, 12], [30, 10], [28, 14]], horn);
    for (const [a, b, c, d] of [[20, 4], [22, 1], [25, 4], [27, 0]].reduce((o, p, i, arr) => i ? o.concat([[arr[i - 1][0], arr[i - 1][1], p[0], p[1]]]) : o, [])) s.line(a, b, c, d, null, '#8adcff');
    s.line(19, 7, 17, 3, null, '#8adcff'); s.line(27, 6, 30, 3, null, '#8adcff'); s.fix(22, 1, '#ffffff'); s.fix(27, 0, '#ffffff'); s.fix(17, 3, '#e0f6ff'); return s; };
  A.CREATURE_SPECS.cloudbreaker = () => { const s = Spr(32, 32), back = rp('#4a6ea8'), belly = rp('#d8e4f4'), fin = rp('#3a5484'), cloud = rp('#eef2fa');
    s.poly([[2, 14], [0, 7], [5, 11], [4, 17]], fin); s.poly([[3, 15], [0, 21], [6, 17]], fin);
    s.poly([[4, 13], [14, 7], [24, 8], [31, 14], [26, 21], [14, 22], [5, 18]], back); s.poly([[6, 17], [14, 18], [26, 17], [30, 15], [26, 21], [14, 22]], belly);
    s.poly([[13, 7], [16, 1], [20, 8]], fin); s.poly([[15, 20], [12, 27], [20, 21]], fin);
    for (const x of [18, 21, 24]) s.line(x, 18, x - 1, 21, null, '#a8b8d0'); for (const [x, y] of [[9, 12], [13, 10], [17, 11], [21, 10]]) s.fix(x, y, '#8ab0e8');
    s.fix(26, 13, '#1a2438'); s.fix(27, 12, '#ffffff'); s.line(25, 17, 30, 15, null, '#2a3a5a');
    for (const [x, y, r] of [[5, 27, 4], [11, 28, 3.4], [18, 28, 4], [25, 27, 3.6], [30, 29, 3]]) s.ell(x, y, r, 2.4, cloud);
    s.line(22, 6, 23, 2, null, '#eef2fa'); s.line(24, 6, 26, 3, null, '#eef2fa'); return s; };
  /* at card size, the polished 64 x 64 drawing halved (pixel_bosses.js A.bossSmall): one design at both sizes; the
     drawing above only if that is missing (owner, 6 Dec 2026: nothing left weak) */
  for (const id of ['gnarlroot', 'rookmother', 'brinemaw', 'lanternjack', 'hoarfang', 'cairnwarden', 'bellringer', 'gallowmoth', 'slagmaw', 'ashmatriarch', 'stormram', 'cloudbreaker']) { const old = A.CREATURE_SPECS[id]; A.CREATURE_SPECS[id] = () => (A.bossSmall && A.bossSmall(id)) || old(); }
}

/* ---------- the Challenges strip on the hunting panel ---------- */
const minisHere = town => D.MONLIST.filter(m => m.mini && !m.tower && !m.champ && m.town === town);
const area0 = UI.areaPanel;
if (area0) UI.areaPanel = town => {
  const h = area0(town), list = minisHere(town); if (!list.length) return h;
  const f = DQ.act && DQ.act.kind === 'fight' && DQ.act.id;
  const cards = list.map(m => { const ok = DQ.combatLvl() >= m.mini.req, done = S().minis && S().minis[m.id], met = (S().beast.kills[m.id] || 0) > 0, on = f === m.id, d = DQ.dangerOf ? DQ.dangerOf(m) : null;
    return `<article class="mini-card ${done ? 'done' : ''} ${on ? 'on' : ''}" style="--c:${m.col}"><button type="button" class="mini-art" data-do="guide" data-a="${m.id}" aria-label="${esc(m.name)}: open its field guide" data-tip="text:${esc(m.name)}. Open its field guide">${DQ.monSprite(m, 64)}</button>
      <div class="mini-t"><span class="k">${done ? '✓ Defeated' : 'Challenge'}</span><b>${esc(m.name)}</b><small>Level ${m.cl}${d ? `, ${esc(d.label)}` : ''}</small><small class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} Combat ${m.mini.req}${ok ? '' : ` (you: ${DQ.combatLvl()})`}</small></div>
      <button class="btn sm ${ok && !on ? 'primary' : ''}" ${ok ? `data-do="act" data-a="fight" data-b="${m.id}"` : 'disabled'}>${on ? 'Retreat' : done ? 'Fight again' : 'Challenge'}</button></article>`; }).join('');
  const strip = `<div class="mini-strip"><div class="k">Challenges before ${esc((D.MON[D.TOWN[town].boss] && D.MON[D.TOWN[town].boss].boss && D.MON[D.TOWN[town].boss].boss.short) || 'the boss')}</div><div class="mini-list">${cards}</div></div>`;
  return h.replace('<div class="area-grid">', strip + '<div class="area-grid">');
};
/* quest tracking: a mini-boss target is fought directly (it is never in a random encounter) */
const hq0 = UI.DO.huntquest;
if (hq0) UI.DO.huntquest = id => { if (D.MON[id] && D.MON[id].mini) { DQ.startAct('fight', id); UI.render(false); return; } hq0(id); };
})();
