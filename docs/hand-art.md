# Hand-drawn art

The rule for every picture in Idlewick since 23 Dec 2026 (owner: hero sample A, then "Do it for every single asset in the
game - creatures, heroes, icons, farm assets. Absolutely everything"). It replaces the computed sphere light, the checker
shading and the bold finish. The kit is `js/hand_kit.js`; the first examples are `js/hand_first.js`; the villagers
(`js/pixel_faces.js`) and the hero (`js/pixel_hero_fine.js`) are the same hand.

## What it should look like

Somebody who likes drawing animals and kitchen things sat down with a small palette and drew each one. You can tell what
it is at a glance, and then you notice something about it.

1. **Silhouette first.** Fill it with black in your head: still obviously a goose? Uneven, a little lopsided, with gaps
   (between legs, under an arm, through a handle). No ovals standing on ovals, no perfect symmetry. A front view may face
   three-quarters: a head turned a little, a hip dropped, one ear down.
2. **Planes, not gradients.** Three or four flat tones a material (`l`, `m`, `d`, a touch of `h`), each a deliberate shape
   that follows the form: the top of the back, the side of the snout, the fold behind the elbow. Light from the top left.
   Never rings that follow the outline inward, never bands down a cylinder like a pipe, never dither or checkers.
3. **Few details, chosen.** Fur is six or eight ticks where it turns, not a pattern. Planks get two grain lines, not ten.
   A big calm area beside a small busy one.
4. **One thing of its own.** A nicked ear, a patched knee, a bent nail, a leaf with a hole in it, a label tied with string.
   From the thing's life, not decoration. Never the same trick on neighbours in a list.
5. **Colours.** From the kit's palettes `P` (add a colour of your own when the subject needs one, mixed the same way: a bit
   dirty, lights warm, darks toward red-brown or ink blue). Whites are warm off-white with a cool or tan shade, never grey
   mush and never beige all over. Nothing neon. Magic things may glow by being the lightest, warmest or coldest thing in
   the picture: a clean light shape, not a halo and not sparkles.
6. **Outline**: one pixel, in the dark `x` of the material it touches (`g.outline(rim([[P.fur], [P.leather]]))`), not black.
   Inside lines only where one thing overlaps another, in `d` or `x`, broken rather than continuous.
7. **Faces** have a mood. Eyes are small shapes with a lid or a brow, not two dots; pupils look somewhere. Funny is good,
   cute-by-default is not: no big shiny anime eyes, no blush on everything.

Never: glints, sparkles, stars, lens shine, black outlines, white rim light, mirrored halves, a face or body reused with a
new hat, text.

## The craft

- `const { G, P, rim, loc, own, item, node, icon } = A.HANDMADE;` A drawing is a function returning a finished `G`
  (64 x 64; icons 32 x 32). Leave a one-pixel margin all round for the outline.
- Work big to small: far limbs, body, near limbs, head, then planes over each shape, then the few details, then
  `g.outline(...)` last. A plane is painted over its shape and clipped to it with the third argument:
  `g.poly(pts, P.fur.l, P.fur)` paints only where fur already is, so it can't spill. Use that for almost every light and
  shade plane.
- `poly` takes points on the pixel grid (a point on x = 20 is the left edge of pixel 20). Use 6 to 14 points for a big
  shape: too few looks cut from card, too many looks wobbly. Curves come from the points, `ell` is for truly round things.
- `line` for whiskers, strings, seams, grain. `dots` for a nostril, a rivet, a tooth.
- `loc(x, y, deg)` turns a point list along a slanting axis (a sword, an axe, a fish on a slant).
- Helpers inside a batch are fine for a real family (seven metals of the same sword; the legs of deer), as long as what
  comes out differs in shape and not only in colour. **Every item must look different from every other**, small too.
- One function per drawing, a short plain comment saying what it is and its one thing. No comments about style or rules.

## Creatures

- `own(id, front, side)`. **Front and side are one animal**: same height, same proportions, same marks on the same side,
  same things held in the same hand, same mood. Draw the side first (it has the anatomy), then turn it.
- The side view **faces right**. Feet stand on rows 60 and 61, tail and nose stay inside columns 1 to 62. Flying or
  floating things keep their feet or hem off the ground (pass `{ flies: true }` when the present one does).
- Fill the box: an upright creature about 54 to 60 tall, a long low one nearly the full width and as low as it really is.
- Animals keep **true anatomy** (docs/anatomy/*.md): the leg joints bend the right way (hock backward, wrist forward),
  topline, tail root, hoof or paw, where the ear sits. Head at most 15% bigger than life. Legs have a thigh and a foot, not
  a post. The far pair of legs is one tone darker and a step behind.
- People and man-shaped things are storybook people like the hero: head about 24 to 28 rows of the 58, hand-placed features
  (each its own nose, eyes, mouth, age), a short solid body, arms with hands, legs with real shoes, worn clothes. Never a
  clean round egg of a head, never the hero in a costume.
- Keep what players know it by: colours, weapon, hat, wings, how it stands. Read its `D.LORE` lines (js/lore.js) and its
  name; if the joke is there, draw it.

## Items

- 64 x 64, the thing filling 50 to 60 of it on its longest side, small things (a ring, a seed) at least 34, drawn big
  because it is a close-up. Long things lie on the slant from bottom left to top right; vary the angle between kinds.
- Food looks like food: gravy, steam holes, burnt bits, a bite, a rind. Fish keep their species' shape, fins and marks;
  raw ones glisten by one light plane, cooked ones are cut, plated, skewered or browned, so raw and cooked never look alike.
- A tier ladder is seven different objects by seven smiths (blade shape, guard, wrap, pommel, wear), in that metal's
  palette, plainer at the bottom. Fancy means better made, not more jewels.
- It has to read at 32 pixels: check the half-size copy on the sheet.

## Icons

32 x 32, bold and simple: two or three materials, one idea, no small detail. They sit on slate and on near-white, so the
light and dark both have to hold.

## Marks, signs and people

- **Runes and writing are made up.** Curls, kites, waves, boxed dots: Idlewick's smiths have their own marks
  (`rune` in js/hand_work_2.js is a set to start from). Never a letter or sign of a real alphabet, faith or country.
- **Nobody is a type.** Give everyone a trade, a temper and something in their hands. No feature that stands for a people;
  villains get no darker skin, bigger nose or foreign hat than the baker. If a face makes you hesitate, draw it again.

## Things in the hand

`js/hand_grips.js` has the row for each weapon and tool: where the fist closes, which way up, how long beside the hero. The
hero, the fight stage and the work rig all use the item's own drawing through it, so a new weapon needs a grip.

## Scenery

`js/scenery.js` explains the two halves of a work painting and its coordinates; read its header first.

- **The land** (`A.SCENERY.lands[town]`): sky, hills, the town itself in the distance (so you can tell where you are with
  the hero covered up), its ground, its trees. **The place** (`A.SCENERY.places[place]`): what stands about where the work
  is done, in that town's walls, roofs and wood (`S.props`, `S.rooms`).
- Big calm shapes: sky, one line of hills, one line of town, the ground. The busy things stand at the sides; behind the
  hero (x 200 to 520) it stays quiet, so they and the thing they work on read first.
- Uneven: no two sheds, trees or fence posts alike, nothing at equal spacing, nothing mirrored. The far things are paler
  and bluer (`air`), without outlines; the near ones have the kit's outline.
- Everything is placed by hand or from a fixed list. No `Math.random`: the painting is the same every time.
- The top row runs up the frame on tall windows, so leave plain sky or plain ceiling there.
- Workshops list their panes in `S.glass[place]`, so rain and snow fall outside them.
- Fight backgrounds are 960 × 540, the fighters' feet on rows 480 to 500: keep that
  ground clear and calm from edge to edge.
- `node scripts/scenery-sheet.cjs <out.png> <town> <kind> [key] [mid]`, or `fight <town>:<0 or 1>`, renders one in a second.

## Checking

`node tests/hand-art.cjs` fails when a subject has no drawing, or one that is another's in new colours, or a mirrored half.


`node scripts/hand-sheet.cjs <out.png> 4 6 <id> <id> ...` draws a contact sheet in under a second (up to 24 on a sheet, so
you can see them): each at 4x, at 1x and at half size. **Look at every sheet** and redo what fails: What is it? Could two
be swapped without anyone noticing? Is it lit from the top left? Does it look like a set of ovals? Is there anything about
it you'd point out to a friend? Expect to redo about one in four.

## Speed

The kit's loops (`js/hand_kit.js`: `run`, `poly`, `outline`) run for every pixel of every picture as a page first opens,
so they write straight into the drawing. A class that swaps `px` or `at` for its own (a sheet that counts from the
bottom) goes the slower way by itself (`plain()`). `midX` is where x 0 is drawn: a scene's middle. After changing a loop,
compare every drawing with the one before: the picture must be the same to the pixel.

## The old drawings

These files hold drawings that have all been redrawn. They are still in `js/` but index.html does not load them, and they
go once the owner agrees: `pixel_big_beasts.js`, `pixel_big_fronts.js`, `pixel_boss_profiles.js`, `pixel_hand_1.js`, `pixel_items_big_armour.js`, `pixel_items_big_curios.js`, `pixel_items_big_dishes.js`, `pixel_items_big_farm.js`, `pixel_items_big_fish.js`, `pixel_items_big_jewellery.js`, `pixel_items_big_materials.js`, `pixel_items_big_misc.js`, `pixel_items_big_nodes.js`, `pixel_items_big_potions.js`, `pixel_items_big_roasts.js`, `pixel_items_big_tools.js`, `pixel_items_big_weapons.js`, `pixel_items_big_weapons2.js`, `pixel_miniboss_profiles.js`, `pixel_polish_0.js`, `pixel_polish_1.js`, `pixel_polish_2.js`, `pixel_polish_3.js`, `pixel_polish_5.js`, `pixel_polish_6.js`.
