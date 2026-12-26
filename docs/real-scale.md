# Real scale

The owner, 28 Nov 2026: "we need to consider scaling with the animals and also character in the home room - presume
the main character is around 6 ft tall, a lot of the bosses should be larger larger but some of the small creatures
should be barely up to his knee for example - consider scale in all of the skills to bring in realism".

The fight stage came first (docs/combat-motion.md). This page covers everywhere else the hero stands beside something.

## The rule

- The hero is 1.83 m: their 31 drawn rows at the scene's hero scale `heroK` (page px per sprite px).
- Everything beside them is drawn at the whole number nearest its real height (or 85% of its length, for long low
  things) beside the hero: `DQ.realScale({ kind, id, drawn, drawnW, heroK, maxPx, maxW })` in js/real_size.js, the same
  rule as `DQ.stageScale` on the fight stage.
- On the fight stage, bosses, mini-bosses and tower floors are painted at their exact height (owner, 13 Dec 2026:
  "Paint each boss at its exact height"): `DQ.stageScale({ ..., exact: true })` gives the scale unrounded, and
  `CM.foeDetail` (js/combat_motion_rules.js) turns it into a fractional detail, to a 32nd, at which the drawing is
  painted (pixelart.js `fineUrl(.., frac)`, the painters' blocks the fine pixels whose centres fall in each design
  pixel). It is shown at the hero's art pixel, so the boss stands within a pixel or two of its true height (or 85% of
  its length) unless the stage caps it; never painted under 0.75 of its design's detail. `tests/real-scale.cjs`
  measures every one on the stage at 1920 × 1080 and 1280 × 720.
- Never fractional, never under `minScale(heroK)` (a little under half the hero's scale: smaller and its pixels would be
  finer than the eye forgives, so a very small thing is shown a touch large), never taller than the scene's frame
  (`maxPx`) or wider than its room (`maxW`). Crop or cap; never shrink.
- Each sprite stands its lowest drawn pixel on the scene's ground line (the drawing's own box, recorded by
  js/pixelart.js `A.boxOf` when it is drawn), with its shadow under it.
- A thing that would need 10x or more beside a 3x hero, or that its frame holds two or more steps under its size, wants
  a bigger drawing (`wants64`); the list is below. No art is redrawn by this rule.

## Scenes

| scene | hero scale | where | what is sized |
|---|---|---|---|
| Hunting | 3x | js/real_scale.js | the quarry; a big one stands back from the hero |
| Capture | 3x | js/real_scale.js | the mythical beast; a big one stands back |
| Fishing | 3x | js/real_scale.js, js/hand_swim_1.js | the fish in the water: its own drawing at its real length (about 51 px a metre; sardines and smaller a little over), its mouth at the hook |
| Woodcutting | 3x | js/real_scale.js | the tree, as tall as the frame lets it (always capped) |
| Work scenes | 3x | js/real_scale.js | the companion beside the hero (js/touches.js) |
| Farm | 3x | js/farm_scene.js, js/real_scale.js | the first two animals in your pens, in the pasture behind the plot |
| The beasts' homes | 6x in the burrows, 4x in the other four | js/beast_homes.js | everybody in a home against each other (the burrows are drawn closer, so a thimblefox isn't a speck) |
| Hearth | 2x the room (6x desktop, 2x phone) | js/hearth.js | the hero; the companion on the rug and the beasts in their baskets, on a layer at page resolution |
| Town scenes | ~12 px townsfolk | js/town_life.js | hens and cats 4 px to the head, ducks 4, sheep 5 |

Mining's boulders (about a metre, 3x), thieving marks (people, 3x), the workshops' stations and pieces (js/work_rig.js,
docs/skill-realism.md) and the work scenes' small life (robins, cats, mice; drawn in district pixels at the hero's
scale) were already real and are unchanged. Cards, the field guide, the shop, the collection and the farm's pens keep
their catalogue sizes (js/card_scale.js).

The hearth room was drawn for a much smaller hero: the desk came to their chin and the chest to their waist. The hero
now stands at twice the room's scale, about 3 cm a room pixel: the fire's opening (1.3 m) to their chin, the desk
(0.95 m) and the chest (0.75 m) below the waist, the bookshelf 3.4 m to the beams. The room has no door; the window's
sill (1.5 m) sits high.

## Sizes (metres: height to the top of the body standing; length where shown)

Hunting animals (js/real_size.js `H`, shared with the fight stage): chicken 0.45, rabbit 0.28, rock dove 0.3, pheasant
0.5, mallard 0.4, brown hare 0.45, greylag goose 0.75, boar 0.9, red grouse 0.38, roe deer 1.1, sheep 0.9, red fox 0.5,
capercaillie 0.7, fallow deer 1.3, mountain goat 1.1, beaver 0.45 (1.1 long), turkey 1.0, ibex 1.4, red deer 1.9, lynx
0.7, black bear 1.0, seal 0.6 (1.9 long), reindeer 1.6, great bustard 1.0, wolverine 0.45, elk 2.3, musk ox 1.5, aurochs
2.3, moose 2.3, brown bear 1.3, bison 1.9, water buffalo 1.7, argali 1.3, walrus 1.1 (3.2 long), woolly yak 2.5, giant
eland 2.4, cape buffalo 2.2, elephant seal 1.4 (4.5 long), gaur 2.3, polar bear 1.5. The drawing is
measured whole, so an animal with antlers, upright horns, a hat or hay on its head is given its height to the top of that
(elk, moose, aurochs, yak, eland, cape buffalo, gaur).

Mythical beasts (`MYTH`): thimblefox 0.22 ("no bigger than a teapot"), bellhare 0.38, candletoad 0.12 (0.22 long),
tideglass skitter 0.14 (0.3), hearth hare 0.42, cockatrice 0.62, prism kite 0.55, will-o'-wisp 0.35, chimehorn 1.0,
glassback 0.25 (0.9), kelpie 2.1, moon hare 0.45, selkie 0.6 (1.8), hippogriff 2.2, mirelight stag 1.95, ember
salamander 0.28 (1.1), nimbus grazer 2.4, kirin 2.1, basilisk hatchling 0.4 (1.8), firebird 1.0, unicorn 2.05, griffin
2.0, phoenix chick 0.5, sphinx cub 0.8, thunderbird 2.6, star stag 2.0, kraken calf 1.5 (6.0, "the size of a fishing
boat"), sun phoenix 1.6, celestial unicorn 2.2, eclipse roc 6.0.

Companions (`PET`; a caught beast is its mythical size): Biscuit the hearth brownie 0.45, Toast the harvest sprite 0.35,
Bubbles the brook nixie 0.5, Acorn the oak dryad 0.6, Nugget the pebble golem 1.0, Smudge the pocket shade 0.3, Cinder
the fire sprite 0.35, Quill the inkling 0.3, Pudding the custard slime 0.35, Gobbo the goblin whelp 0.75, Bristle the
bramble imp 0.6, Barnacle Bill the sea sprite 0.45, Frostling the ice troll pup 1.1, Bogwisp the marsh light 0.35,
Wyrmling 0.7 (1.6), Stormchick the roc hatchling 0.9, Hollowling 0.6, the chimera 0.8, the briar fae 0.4, the sylph 0.5,
the amber golem 1.1.

Livestock (`LIVESTOCK`): hen 0.45, cow 1.5 (2.4 long), sheep 0.95, pig 0.9 (1.5), goat 0.9, beehive on its stand 0.75.

Fish by length (`FISH`): minnow 0.07, shrimp 0.08, sardine 0.2, perch and herring 0.3, mackerel 0.35, grayling and
bogpuffer 0.4, bream and flounder 0.45, trout and lobster 0.5, char 0.6, carp 0.7, salmon and cinderfish 0.8, anglerfish
0.9, pike, monkfish and ghostfin 1.0, skyfin 1.2, catfish and bogray 1.5, tuna, basaltjaw and void eel 2.0, stormray
2.5, swordfish 3.0, shark 3.5.

Trees (`TREE`): flax 1, hazel and elder 5, mangrove 8, the common tree 9, willow, yew, cinderbark and wraithbark 12,
birch, maple, magic, palm and gloomwood 15, oak and ash 20, cedar, pine and windpine 25. Ore boulders about 1.

## Wants a bigger drawing

Measured from the drawings at the activity scenes' frame (148 px tall, 279 wide beside a 3x hero;
`DQ.realScaleReport()`):

- **Done (stage 10, 29 Nov 2026)**: the eclipse roc, kraken calf, polar bear, elephant seal and the fight's big creatures
  (troll, yeti, cloud giant, sky and magma golems, drake, wyvern, horror, storm elemental) have 64 x 64 side drawings
  (js/pixel_big_beasts.js); fights and the hunting and capture scenes use them, at half the scale, so their pixels match
  the hero's. The house hero has a 48 x 64 drawing (js/pixel_hero_fine.js) for the same reason.
- **Done (29 Nov 2026)**: every tree but flax has a 64 x 100 drawing as tall as it stands in the scene (trunk and lower
  crown), shown at the hero's 3x with the top cropped by the frame (js/pixel_nodes.js `A.treeTallUrl`, js/real_scale.js).
- **Done (5 Dec 2026, the polished redraw, docs/creature-polish.md)**: the polar bear is now a long, low side drawing
  (20 x 30 in its 32 x 32 box). Remeasured after all six batches: only the kraken calf and the eclipse roc still ask for
  a 64 x 64 drawing at the scenes' frame, and both already have one (above).
- In the hearth, a griffin, kirin or unicorn on the rug is drawn at 7x or 8x beside the 6x hero, a little chunkier than
  the hero; a 64 px drawing would match.

The smallest things (thimblefox, candletoad, shrimp, the sprites) sit at the floor, a touch larger than life.

## Tests

`tests/real-scale.cjs`: Node (every hunting animal, mythical beast, companion and farm animal has its own size; whole
numbers for every drawing and hero scale; the same thing within one step in every scene; sanity ratios) and the
browser (what the scenes draw: hunting, capture, the hearth's rug, the beasts' homes and the farm's livestock).
