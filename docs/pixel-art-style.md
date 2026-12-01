# Idlewick pixel-art style guide

All artwork in Idlewick is original pixel art drawn in code (`js/pixelart.js` and the files it feeds). No image files,
no generated or traced imagery, no sprite packs. This guide is the contract every sprite follows; the in-game showcase
(Settings → Art showcase, page `showcase`) is its living reference.

Status: **chosen by the owner on 28 Nov 2026** from reference images (a sheet of chunky 24–32 px outlined monsters, a
large detailed ogre, pixel interface frames). The references set the direction only: nothing is traced, copied or
recoloured from them, and one is a paid asset pack. This replaces the earlier, softer style (violet shadows, flat edge
light, a small-headed hero); `docs/rules-history.md` has the history.

## Canvas sizes and display

Gameplay subjects use a 64 × 64 source canvas for new and revised art. Fish and the combat hero are the first
conversions. The sizes below also document the legacy subjects still in use. Menu icons and backgrounds have their
own formats.

| Kind | Sprite size | Shown at |
| --- | --- | --- |
| Inventory items, resources, equipment icons | 16 × 16 | 3× (48 px); 2× in dense lists; readable at 1× |
| Skill and menu icons | 16 × 16 | 2× in menus, 3× on cards |
| Hero in combat | 64 × 64 source body and two-times-detail rig | 2× or 3× |
| Legacy hero (front and side-on work figure) | 24 × 32 | 4× on character panels, 3× in work scenes |
| Hero portrait (bust) | 16 × 16, cropped from the hero | the portrait box |
| Creatures, companions, townsfolk | 32 × 32 | 3× on cards, up to 6× on the combat stage |
| Bosses, mini-bosses, tower bosses (large) | 64 × 64 | 3× on the combat stage (2× on laptops); the 32 × 32 sprite elsewhere |
| Quest-giver portraits | 32 × 32 | 2× and 4× |
| Fish in Fishing and the Field Guide | 64 × 64, same source for both | 1× or 2× in cards, scene by length |
| Trees | 32 × 48 | 2× on cards (shrubs and flax 1×), 3× in the woodcutting scene |
| Ore boulders, object thieving marks | 32 × 32 | 2× on cards, 3× in the work scene |
| Crops on plots, house furniture | 16 × 16 | the plot and the furniture card |

Sprites are only ever scaled by whole numbers, with `image-rendering: pixelated` (the `pxa` class). `pixel_runtime.js`
snaps each sprite to the nearest whole multiple of its native size after every page change. `Q.artImage('creature', id,
size)` hands out the 64 × 64 drawing only when the box shows it at 2× or more (128 px and up); a short window, whose
combat stage is 96 px, keeps the 32 × 32 sprite at 3×.

## Light and colour

- **One light**, from the top left, for everything.
- **Five-step ramps** per material (`ramp()`): outline, shadow, base, light, highlight. Shadows lean cool (`#1a1838`)
  and lights lean warm (`#fff2c8`), so colours stay alive instead of going grey. Dark materials (luminance under 64)
  get brighter lights, so a black cat or a void knight still shows its form on the near-black page (`#0b0c10`) and the
  wood panels (`#2b2019`).
- **Round forms are sphere-lit**: every ellipse (`ell`) takes a light step per pixel from its position on a sphere
  (`sphere(nx, ny)`): a highlight near the top left, light across the middle, the base, then shadow at the lower right.
  Heads, bellies, muscles, pauldrons and orbs read as volumes. `ell(..., { flat: true })` keeps a flat patch (a pale
  belly, a mark).
- **Flat shapes take edge light**: rectangles, polygons and lines are lit where they open to the top left (a glint on
  an open corner) and shaded where they open to the bottom right. `tone(x, y, ramp, step)` places a chosen step by hand.
- **One shared palette** (`R`, `SKIN`, `HAIR` in `pixelart.js`). Fixed colours (`fix`) only for deliberate details:
  eyes, catch-lights, gems, buttons, flowers.

## Outlines

- **Selective outlines**: every empty pixel touching a shape takes the darkest step of the material it touches, never
  flat black. Interior lines use the shadow step.
- Faces and small details are drawn last, on top of the lit shapes and the outline.
- Bold silhouettes first: two- and three-pixel limbs on creatures, chunky boots and fists on characters; no isolated
  stray pixels except catch-lights.

## Characters and creatures

- **The hero** (front, 24 × 32) is a chibi: a 13 × 11 head with 1 × 2 eyes, a swept fringe and side locks, a short
  tunic with a belt, chunky fists and boots; feet on rows 28–29. Three faces (`bright`, `freckled`, `bearded`) with four
  skins, five hair colours and any tunic colour. Equipment is drawn onto the same grid: open-faced helmets (dome, brim,
  cheek guards; the eyes always show), coifs and hoods round the face, crowns, plate with pauldrons, vests, robes to the
  ankle, a shield on the left arm, the weapon in the right fist, a cape behind. Idle-life frames (blink, yawn, stretch,
  pack, wipe) are drawn frames of the same sprite.
- **The side-on working figure** (`heroSide`) uses the same palette, outline and face, with a rounder head, but keeps
  its body geometry (shoulders, belt on row 20, hanging knuckles 8 px up, feet on the bottom row): `js/work_rig.js`
  draws the arms and tools from it and `tests/skill-realism.cjs` measures it.
- **Humanoid creatures** share the chibi build: head centred at (16, 9.5), eyes on columns 13 and 19, torso rows
  15–24, hands on rows 22–23, boots on rows 28–29. Hats and helmets are fitted to the head's box.
- **Eyes** are two pixels tall: a dark eye under a catch-light, or a glowing eye with a bright core (`EYES` in
  pixelart.js, `eye` in pixel_creatures.js). Every creature has a readable face.
- Families are built by anatomy (`A.BUILD`: humanoid, quadruped, bird, clawed, spectral, dragon, bat, rodent, golem,
  blob, brute, stout, lanky, hunch, floater, knight, beetle, spider, scorpion, isopod, newt, mushroom, treant, wisp,
  serpent, veil, orb, shadow, jelly, deer, armoured, toad, hedgehog, hare, fox, moth, kite) from a per-creature spec, so
  a pirate, a scarecrow and a skeleton are different figures. Hunting animals are builder recipes (`D.HUNT_ART`) with a
  mark of their own.
- **Bosses** (`js/pixel_bosses.js`) are drawn at 64 × 64 like Old Tusk: heavy sphere-lit masses for muscle and armour,
  a weapon, a crown or helm, glowing eyes. The eight tower bosses (Old Squeak to the King's Shadow) have their own
  64 × 64 drawings in the same file, each the same character as its 32 × 32 sprite. Mini-bosses keep their own designs
  redrawn at twice the detail (`A.atScale(2, make)`: ellipses and polygons are rasterised afresh, so curves are smoother and the outline is
  one fine pixel).
  a weapon, a crown or helm, glowing eyes. The twelve regional mini-bosses (`js/pixel_minibosses.js`, same painter) have
  their own 64 × 64 drawings too, each the character, palette and silhouette of its 32 × 32 sprite designed afresh at
  the large size: feet on the bottom rows, animals facing right, one readable face. Tower bosses keep their own designs
  redrawn at twice the detail (`A.atScale(2, make)`: ellipses and polygons are rasterised afresh, so curves are smoother
  and the outline is one fine pixel).
- **Hand-designed creatures** (owner, 28 Nov 2026: the same thought as the bosses for every creature): ordinary creatures
  are being redrawn one at a time, a region per batch, in `js/pixel_hand_<n>.js` (loaded after `pixel_views.js`), with
  the bosses' painter at 32 × 32 in both views. Each is designed from its name, notes, drops and level: its own
  silhouette and body language, a material per part (fur, chitin, cloth, bark, burlap, mud), a face with an expression,
  and one signature detail present in both views (the Giant rat's cheese, the Mudling's swallowed boot, the Goblin
  brute's field gate, the Poacher's wolf-head hood, the Dire wolf's scarred blind eye). The kit `A.HAND` does the
  lighting: `relight` lights a body built of several shapes as one volume, `contact` sinks the pixels behind a near
  limb or head so same-coloured parts separate, `swap` paints stripes and patches, `grid` places faces by hand.
  Batch 1 is Willowbrook and Mossbarrow (`node tests/art-pixel.cjs` checks they are hand-drawn and stand on row 29).
- Locked creatures stay blacked out (the `sil` class) and unnamed, at either size.
- **Front and side views** (owner, 28 Nov 2026): every creature has a front view for menus, guides and cards and a side
  view, facing right, for the fight stage and the hunting and capture scenes (the stage mirrors it to face the hero).
  Each builder draws one view natively (`A.NATIVE_VIEW`: animals, lizards and serpents side-on; people, birds, crabs,
  spiders and spirits front-on) and `js/pixel_views.js` draws the other (`A.ALT_VIEWS`): front views show the face with
  both eyes and symmetric legs, wings or horns; side views have one eye, the snout or nose forward, the far limbs in
  shadow and the weapon held out to the right. A creature's own extras read `A.view()` so a sling, a sack or a mark sits
  in the right place in both. Bosses, mini-bosses and tower bosses keep their own 64 × 64 drawings; tower floor
  creatures get both views at twice the detail. `node tests/art-pixel.cjs` checks every creature has two different views.

## Items

Every item is 16 × 16, readable at 1× and 2×, and different from every other (`node tests/art-pixel.cjs`). Variants
are new shapes, not recolours; material tiers of the same kind of equipment share a shape and differ by ramp and trim.
Fish icons are drawn plumper than their spot pictures so they read at 1×. Worn gear (head, body, legs,
shield, ring, amulet) is drawn in `js/pixel_items_armour.js`: plate is bright and hard-edged with sphere-lit pauldrons,
knee cops and domes, leather is matte with stitching and brass buckles, robes are soft cloth with trim, and each alloy,
hide or dye adds its own detail as the tier rises (rivets, comb and nasal, gold trim, a gem, a plume or crest, wings). The 29 named weapons
Fish icons are drawn plumper than their spot pictures so they read at 1×. Tools, materials, crafted kit, relics,
containers, boats and draughts are drawn in `js/pixel_items_materials.js` (loaded just before `pixel_runtime.js`):
two-pixel hafts, sphere-lit ore lumps, gems with a facet and a glint, ingots in three-quarter view. The ten tool tiers
(copper to runic) keep one silhouette per family and add their own detail (verdigris, a rivet, a socket collar, an
engraved line, a leather grip, a pommel cap, a set stone, a heavier head, knapped glass, glowing runes), so no tier is
a recolour of another (`tests/art-pixel.cjs`). The 29 named weapons
(`js/rare_weapons.js`) each keep their own hand-drawn identity.
Fish icons are drawn plumper than their spot pictures so they read at 1×. Weapons and arrows (`js/pixel_items_weapons.js`)
have two- and three-pixel blades and hafts with a lit upper edge and a shaded lower edge; swords and daggers lie on the
diagonal, warhammers stand upright, shortbows stand like a D. Each metal tier adds its own guard, pommel, grip or head
detail, so tiers differ in shape as well as colour. The 29 named weapons (`js/rare_weapons.js`) each keep their own
hand-drawn identity.

## Icons, emblems and trophies

`js/pixel_icons.js` draws the 16 × 16 interface icons (menus, HUD, coins, stats, routes), the 32 × 32 skill emblems
(the rail and skill rows) and the boss trophy plaques. Each keeps one empty pixel round its edge so the outline shows,
strokes are two pixels wide (lit on the top-left side), and no two skills or top-menu places share a picture
(`node tests/art-pixel.cjs`). Item-type icons (fish, ore, helm...) reuse the item sprite.

## Gathering pictures

Trees, ore boulders, fishing-spot fish, crops, furniture, workers and the stalls, cauldron, hoard and vault marks are
drawn in `js/pixel_nodes.js` (28 Nov 2026), which wraps the older drawings in `pixel_world.js` and `pixel_items.js`.
Tree crowns are overlapping sphere-lit clumps (a darker back layer, lit front clumps, a few two-pixel leaf tufts),
trunks are tapered with bark grain, and the bottom third keeps the trunk clear on its left so the axe meets bark. Each
ore sits in a sphere-lit boulder with a flat base on the ground line; crystals are faceted (lit left face, shaded
right face, a glint at the tip). Fish are built per column from a body profile, belly in its own ramp, with their own
tails, fins and marks. Sizes on cards follow `js/card_scale.js`.

## Animation

- Sprite frames swap on a stepped timeline: pixel art never tweens between frames.
- Whole-sprite motion (lunges, knock-back, wind-ups, staggers), particles and UI transitions stay continuous and
  time-based. Everything respects reduced motion and calm mode.

## Coverage

Every id the game can request resolves to a finished design (`DQ.pixelArt.coverage()` is empty; `node
tests/art-pixel.cjs` enforces it): about 480 items, 284 creatures (8 bosses and 8 tower bosses with 64 × 64 drawings,
mini-bosses with 2× drawings), 21 companions plus their evolved forms, the townsfolk and thieving marks, the farm animals,
tests/art-pixel.cjs` enforces it): about 480 items, 284 creatures (8 bosses and 12 mini-bosses with 64 × 64 drawings, tower
bosses with 2× drawings), 21 companions plus their evolved forms, the townsfolk and thieving marks, the farm animals,
the quest givers' portraits, trees, rocks, fish, crops and icons.
