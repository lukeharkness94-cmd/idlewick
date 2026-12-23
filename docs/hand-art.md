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

## Checking

`node scripts/hand-sheet.cjs <out.png> 4 6 <id> <id> ...` draws a contact sheet in under a second (up to 24 on a sheet, so
you can see them): each at 4x, at 1x and at half size. **Look at every sheet** and redo what fails: What is it? Could two
be swapped without anyone noticing? Is it lit from the top left? Does it look like a set of ovals? Is there anything about
it you'd point out to a friend? Expect to redo about one in four.
