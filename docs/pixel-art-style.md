# Sizes, display and motion of the pixel art

How the pictures are **drawn** is in `docs/hand-art.md` (owner, 23 Dec 2026: every picture by hand). This page is what a
drawing has to fit: its canvas, how it is shown, and how it moves. All of it is original art drawn in code, with no image
files. The living reference is Settings → Art showcase (page `showcase`). What this page said before 23 Dec 2026 (sphere
light, five-step ramps, the shared builders) is in git and in `docs/rules-history.md`.

## Canvas sizes and display

| Kind | Drawing | Shown |
| --- | --- | --- |
| Items, gathering subjects, thieving marks, combat moves | 64 × 64 | 64 px on every card; halved in the small slots (backpack, bank, chips) |
| Creatures, companions, bosses, tower floors (front and side) | 64 × 64 | cards at 64 px, the field guide's plate at 192, the fight stage and work scenes at their real size beside the hero |
| Trees in the woodcutting scene | 192 × 300 | as tall as they stand, the crown cropped by the frame |
| The hero | 72 × 96 | 1× or 2× |
| Quest givers | 64 × 64 | portraits at 32, 64 and 128 px; a chibi of their own in the town |
| Interface icons | 32 × 32 | 16 and 32 px |
| Skill emblems | 64 × 64 | 32 px on the rail, 64 px on cards |
| Decor, fittings, crops, eggs | 64 × 64 | a 16 × 16 place in the room or the plot, at 3×, 4× or 6× |
| The place behind the work | 2160 × 300 | 1×: the hero's own pixel; feet on row 288 |
| A fight's background | 960 × 540 | 2× |
| A town from above | the whole town | fitted to its panel (js/town_walkers.js `fitVillage`) |

Pictures are shown at whole multiples of their logical size with `image-rendering: pixelated`, and cropped rather than
shrunk or stretched. A drawing's logical size is the one source of its natural size: `A.natOf(img)`, `A.logicalOf(url)`.
`A.atScale(k)` and `A.fineUrl(key, k, make)` ask for a drawing at the detail of its display scale: a hand-drawn one
answers with its own pixels, doubled at 2×, with only its stairs cut at 3× and over (`js/hand_kit.js` `enlarge`). Nothing
is smoothed, lit or finished on top of the drawing.

Real sizes beside the hero are in `docs/real-scale.md`; anatomy references are in `docs/anatomy/`.

## Locked things

Something not met yet is blacked out (the `sil` class) and unnamed, at every size.

## Animation

- Sprite frames swap on a stepped timeline: pixel art never tweens between frames.
- Whole-sprite motion (lunges, knock-back, wind-ups, staggers), particles and page transitions stay continuous and
  time-based. Everything respects reduced motion and calm mode.
- The hero's arms and tools are drawn by `js/work_rig.js` over the figure without arms, and the thing in the hand is its
  own item drawing on the grips in `js/hand_grips.js`.

## Checks

`node tests/hand-art.cjs` (every subject drawn by hand, none twice, none mirrored, every town, trade and fight area
painted), `tests/fine-scale.cjs` (display scales), `tests/real-scale.cjs` (sizes beside the hero), `tests/wide-backdrops.cjs`
(the painting's joins).
