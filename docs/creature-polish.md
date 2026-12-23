# Creature polish: the roster and the batches (history)

**History.** These drawings were all replaced by hand on 23 Dec 2026 (docs/hand-art.md) and batches 0 to 3, 5 and 6 are deleted.

**History since 23 Dec 2026**: every creature is drawn by hand (`docs/hand-art.md`, `js/hand_*.js`). This page says how the
polished drawings of 5 to 12 Dec were made and stays for the roster.

Owner, 5 Dec 2026: of three directions shown for redrawing the weaker creatures (A "Polished template", B
"Three-quarter", C "Chibi"), the owner chose **A, Polished**: "go for this style on every single animal, creature and
animated thing if you haven't already." This page is the map for that redraw: every animated subject, where its two
views are drawn today, a verdict, and the batch that will redraw it. AGENTS.md section 2 holds the rule; the kit is
`js/pixel_polish.js` (`A.POLISH`); the exemplars are `js/pixel_polish_0.js`.

## The style

Keep today's front-on pose and proportions and fix the anatomy and the shading:

- **Real anatomy.** A bear has a shoulder hump, a dished face (a dip between brow and snout) and claws; a pheasant a
  neck, a barred tail and a scalloped breast; a griffin an eagle's head and feathered wings on a lion's hindquarters.
  People stay big-head chibis with two-pixel eyes (the house rule); a bandit is a hooded chibi with a bandana.
- **Soft sphere light from the top left** (`A.POLISH.soft`): a small highlight and a one-pixel checker where two
  light steps meet, never hard diagonal bands across a big body. Limbs and necks are tubes lit as cylinders
  (`tube`); a body built of several shapes is lit as one volume (`relight`, `soft`); a near limb or a head separates
  from the same-coloured body behind it with a contact shadow (`contact`).
- **Five-step ramps** with cool shadows and warm lights, one material per part (`mats`).
- **Texture by the material**: fur clumps (`fur`), feather scallops (`scallops`), bars on a tail or a tabby flank
  (`bars`), scaled shanks (`grain`).
- **Each silhouette outlined in its material's darkest colour** (the painter's `outline()`), then the face on top:
  eyes with a catch-light up and to the left (`eye`), brows, nostrils, mouths, claws and talons as fixed strokes
  (`stroke`, `fe`).
- **Both views.** The front view (menus, cards, the field guide) faces us; the side view (the fight stage, hunting and
  capture scenes) is a true profile facing right with one eye, the snout, beak or face forward, far limbs in shadow and
  a weapon held out to the right. The stage mirrors it to face the hero.

## How a polished drawing is made and routed

Every drawing is designed on a **64 × 64 source** in design units, feet on design rows 58–59, with the bosses' painter
(`A.BossPainter`) and the kits. One function per view draws onto the pane it is given:

```js
const { own, mats, soft, fur, eye, stroke, tube } = DQ.pixelArt.POLISH;
const front = s => { const m = mats(s, { fur: ['#6e4a2c', { lo: .4 }], muz: '#a8865e' }); /* ... */ s.outline(); /* face */ };
const side = s => { /* the same animal in profile, facing right */ };
own('brown_bear', front, side);                 // A.VIEWS (32 x 32 box), both views
own('troll', front, side, { big: true });       // also A.BIG_VIEWS (64 x 64), for creatures taller than the hero
own('rimewing', front, side, { flies: true });  // hovers: not lifted onto the ground line
```

- `own` registers the views in `A.VIEWS.front/side` (and `A.BIG_VIEWS` with `big`), flagged `.hand` and `.polish`.
  Ids, real sizes (`DQ.realSize`, js/real_size.js) and archetypes (js/combat_motion_rules.js) are unchanged: only the
  drawing changes. `wild_<id>` companions and captures strip the prefix and use the same drawing.
- **One pixel size.** The 32 × 32 view paints the 64-unit design at half its detail, so a view shown at k × (the
  field guide at 6×, a card at 3×, the stage at 4×–6×) is drawn at k/2 detail of the design, one art pixel per design
  px, in the same box as before. `A.atScale`, `A.creatureFineUrl`, `DQ.realFit` and the stage's `fineFoeUrl` need
  nothing more. A 1× picture (rare) is the design rasterised at half: small eyes keep one pixel of ink.
- **The ground line.** `done` lifts a drawing whose outline reaches below design row 61 (row 30 of the box) onto it.
- **One drawing everywhere.** `A.creatureSprite` / `A.creatureUrl` return the polished front view for every polished
  id, so the hearth's baskets, a companion's fallback and the ranch show it too.
- **Tower floors** (`tw_<town>_<n>`) are today a towers.js recolour of a base creature drawn by the old builders, with a
  64 × 64 view made by pixel_views.js at twice the detail. Polishing a base does not reach its floor: the batch that
  owns the base also registers the floor, `own('tw_saltmere_3', ..., { big: true })`, from the same drawing with the
  floor's palette (write the base's views as `pal => s => ...`).
- Original pixel art drawn in code; no image files; no `Math.random` (texture from `A.POLISH.hash`).

## Batches

Six batches of roughly the same work (tower floors count about half, as recolours of a base already drawn). Each
batch writes **only its own file**, already created and loaded so no batch edits `index.html`:

| batch | file | subjects | count |
| --- | --- | --- | --- |
| 1 | `js/pixel_polish_1.js` | Big game: deer, elk, moose, reindeer, goats, ibex, argali, yak, musk ox, aurochs, bison, buffalo, gaur, eland, boar, black and polar bear, seals, walrus; the farm's sheep, cow, pig and goat; the ice wolf and the hound | 29 |
| 2 | `js/pixel_polish_2.js`, plus `js/town_life.js`, `js/work_scenes.js`, `js/farm_scene.js` | Small game and birds (chicken, rabbit, hare, fox, lynx, wolverine, beaver, dove, mallard, goose, grouse, capercaillie, turkey, bustard), the hive; the wisp and orb companions (toast, cinder, bogwisp, bubbles, hollowling) and stormchick; the town yard animals, the work scenes' small life and the farm's crows (canvas painters in their own files) | 22 + 3 painters |
| 3 | `js/pixel_polish_3.js` | People, humanoid creatures and giants (smuggler, pirates, raider, zombie, skeleton, imp, emberlord, void knight, tide thief, drowned sailor, kobold, bog hag, ash cultist, sky pirate, gale hermit, wreckling, hollow wight, troll, yeti, cloud giant, the two golems), the humanoid companions (biscuit, gobbo, frostling) and their tower floors, including the floors of the hand-drawn goblins, scarecrow and bramble witch | 26 + 13 floors |
| 4 | `js/pixel_polish_4.js` (kept for shared helpers), plus `js/town_scene.js`, `js/folk.js`, `js/life_rules.js` / `js/life.js`, `js/opening_art.js` | Townsfolk chibis (`A.townFolk`), the 31 quest givers' portraits (`DQ.folkUrl`, `DQ.folkFrameUrl`), the eight shopkeepers (`DQ.LIFE.KEEPERS`) and the opening's cast | 4 painters, 31 portraits |
| 5 | `js/pixel_polish_5.js` | Monsters and spirits (bat, bogsnapper, wraith, shade, kelp lantern, snowcoil, cairn mimic, rimewing, murkbell, reedstalker, silt marionette, ashveil, cinderloom, furnace mite, thunderloom, echohusk, pale orbit, threadsaint, nullbloom, sea hag, reef serpent, ice wight, giant leech, fen ghoul, ember wraith, harpy, void stalker, horror, storm elemental) and their tower floors, including the floors of the hand-drawn tattercap, rootbound and dire wolf | 29 + 17 floors |
| 6 | `js/pixel_polish_6.js` | The 29 other mythical beasts of Beastmastery, the drake and the wyvern (and their floors), and the companions of fable (acorn, nugget, whiskers, quill, pudding, tusky, bill, wyrmling, the four bond beasts) | 43 + 2 floors |

**Third pass: front-view modelling** (pass 3a, batches 0, 1 and 3). Every front view in `js/pixel_polish_0.js`,
`_1.js` and `_3.js` is lit as a solid under the top-left light with `A.POLISH_3D` (defined in `pixel_polish_0.js`):
`form` shades an ellipsoid volume (lit top-left, a cool core shadow, a reflected rim on the shadow side, a small
specular spot on wet or hard forms), `cast` drops a shadow under a front part onto the part behind it (head on chest,
belly on legs, hood on face), `socket` sinks the eyes and `bounce` lifts the shadow edge facing the ground. Faces stay
without grain. The golems are bodies of stones: squared, uneven boulders of many sizes (a great chest and shoulder
mass, arms of stacked boulders), each lit as a solid, sunk into dark joints with occlusion below and right, one core
shadow over the mass and the head's shadow on the chest; the magma golem's lava joints light the stone beside them.
Near-white coats (the polar bear, the yeti, the mountain goat, the ice wolf, the cow, goat and sheep,
white rumps and bellies, the cloud giant's beard and cloud) are modelled by their shadows (`A.POLISH_3D.pale` and
`paleEdge`): a warm cream base, cool blue-lilac shadow planes, a cool reflected edge and the underside in shadow.
The kobold's candle flame is told by contrast at its small size: an orange skirt, a yellow body, a white-hot core and
its warm light on the helm.

**Avoiding conflicts.** Two batches never edit the same file:

- Drawings go in the batch's own `js/pixel_polish_<n>.js`, which loads after every older creature file and replaces
  the old views by id. No batch edits `pixel_creatures.js`, `pixel_roster.js`, `pixel_hunt.js`, `pixel_views.js`,
  `pixel_hand_1.js`, `pixel_big_*.js` or `towers.js`; the old drawings stay in their files, unused for a polished id, until a later clean-up.
- The kit `js/pixel_polish.js` is not edited by a batch. A helper a batch needs goes at the top of its own file; a
  helper worth sharing is moved into the kit after the batches merge.
- Tests: `tests/creature-polish.cjs` checks every id registered with `own` (both views, 32 × 32 at 2×/3×/4×/6×,
  ground line, deterministic, distinct silhouettes, listed here as polished) without being edited. Batch-specific
  checks go in a new `tests/creature-polish-<n>.cjs`. `tests/art-pixel.cjs` already loads every batch file.
- This page: each batch edits only the rows of its own subjects (verdict to "polished", the file in the "today"
  columns). Rows of different batches are on different lines, so git merges them; if two batches' rows sit next to each
  other and conflict, keep both sides.
- `docs/real-scale.md` lists what wants a bigger drawing from each subject's drawn height; a redraw can move a row.
  Batches leave it alone and the last merge refreshes it from `DQ.realScaleReport()` (js/real_scale.js).
- Batch 2 and batch 4 also edit canvas painters in their own files: batch 2 `js/town_life.js`, `js/work_scenes.js`
  and `js/farm_scene.js`; batch 4 `js/town_scene.js`, `js/folk.js`, `js/life_rules.js`, `js/life.js` and
  `js/opening_art.js`. No other batch touches them.

## Already at standard

- **Bosses, mini-bosses and tower bosses** (28): the 64 × 64 drawings in `js/pixel_bosses.js` and
  `js/pixel_minibosses.js` are the standard this style came from. Known gap, not part of this redraw: each has one
  drawing for both views (the stage mirrors it), so none has a profile of its own.
- **Hand batch 1** (21, `js/pixel_hand_1.js`, Willowbrook and Mossbarrow): drawn with the bosses' painter and the hand
  kit, an expression and a signature detail in both views (the rat's cheese, the hexer's hat, the brute's field gate).
  Their tower floors are not (batches 3 and 5).

Polish pass 3 (set D) brought all 49 up to the polished standard of `js/pixel_polish_0.js`:
- The bosses and mini-bosses keep their drawings and gain the shared form kit `A.FORM` (js/pixel_bosses.js: `vol`,
  `cyl`, `cast`, `bounce`, `top`, `dab`, `gaze`, `ink`). Each volume is lit on its own from the top left and a little
  toward us, with a core shadow and a cool reflected edge on the lower right. There is occlusion under hats, chins,
  beards and where arms meet the body, and eyes sit in sockets with a catch-light.
- Captain Barnacle and Morwenna are redrawn. Lanternjack's legs and Old Tusk's face are reworked, and Hollow King's
  and the Drowned Abbot's square sockets are now round.
- The hand batch gets the same form light read off each figure's silhouette (`relief` in js/pixel_hand_1.js; thin
  parts and inner holes keep their drawn light). The grey wolf's front legs and nose are redrawn, and the dire wolf's
  face, legs and grizzle are redrawn as round forms and hair strokes, with no dotted noise. Their tower floors
  (`tw_willowbrook_3`, `tw_mossbarrow_2`, `tw_mossbarrow_4`, js/pixel_polish_5.js) follow automatically.
- Follow-up: each boss's 32 × 32 sprite (lists, cards, the foe card, Where to fight, trophies) is now its polished
  64 × 64 drawing at half size (`A.bossSmall`, pixel_bosses.js). The entries in pixel_creatures.js, minibosses.js and
  towers.js ask for it and fall back to their old drawings only if it is missing.
- Goblin faces are modelled round at fine detail: an inked brow over a shadowed brow ridge, round eyes in sockets
  with a catch-light, a lit nose with a shadow under it, a lit cheek and a chin shadow.
- The mossback's legs keep their drawn light (`s.keepLight`). The dire wolf's back stops one step above its base.
- The boss painter's tube and polygon rasterisers are faster, with identical output. Pyrrhax now draws in about
  100 ms at 6×.
- **The hero** (`js/pixel_hero_fine.js`, 48 × 64 at twice the detail; the 24 × 32 work figure) is outside this redraw.
- **Fish** (`A.fishPortrait`, `js/pixel_nodes.js`, 64 × 64 sources shared with the field guide and cooked dishes) are
  not animated and already on the 64 × 64 source.

## Roster

"Front today" and "side today" name the file and the function or table that draws each view now. Builder-drawn
creatures have one native view from their spec (`A.CREATURE_SPECS`, `A.PET_SPECS`) and the other drawn by
`js/pixel_views.js` (`A.ALT_VIEWS` per anatomy), so one cell covers both. Verdicts come from contact sheets of every
group's front and side at 96 and 128 px.

### Hunting ground (40 animals, hunt_tiers_data.js; the pheasant and brown bear are exemplars)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `chicken` | Chicken | birds | pixel_polish_2.js `chickenF` (A.POLISH.own) | pixel_polish_2.js `chickenS` (A.POLISH.own) | polished; views already matched 12 Dec (the farm's `hen` now shows this pair instead of its old profile in both views); anatomy redrawn 12 Dec (front: wings flat on the flanks, narrower body, legs closer; side already true) | 2 |
| `boar` | Wild boar | big game | pixel_polish_1.js `pigFront` (A.POLISH.own) | pixel_polish_1.js `pigSide` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn, front to match: four legs on trotters, ham, shoulder, crest, disc and tusks in both); anatomy redrawn 12 Dec (front narrowed, small erect hairy ears, carpus, hock and dewclaws) | 1 |
| `rabbit` | Rabbit | small game | pixel_polish_2.js `lagF` (A.POLISH.own) | pixel_polish_2.js `lagS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (crouched egg, ears a head long, short forelegs, the long hind foot flat; side 1.23) | 2 |
| `pheasant` | Pheasant | birds | pixel_polish_0.js `pheasant` front (A.POLISH.own) | pixel_polish_0.js `pheasant` side (A.POLISH.own) | polished (exemplar); views matched 12 Dec (front redrawn to the side: the tail streams back, only its tips show); anatomy redrawn 12 Dec (long low level body on short legs, tail low and more than half the length, small head, wings folded on the flanks in front) | 0 |
| `sheep` | Wild sheep | big game | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head height); anatomy redrawn 12 Dec (true skeleton: carpus, hock, slim legs under the fleece, tail on the croup) | 1 |
| `red_deer` | Red deer | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (true skeleton: carpus, hock, neck from the chest, tail on the croup; antlers sweep back) | 1 |
| `seal` | Grey seal | big game | pixel_polish_1.js `sealFront` (A.POLISH.own) | pixel_polish_1.js `sealSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: lying hauled out, not sitting up); anatomy redrawn 12 Dec (long and low, about 3:1, true girth; a flat Roman snout with no stop) | 1 |
| `mountain_goat` | Mountain goat | big game | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head height); anatomy redrawn 12 Dec (shoulder hump over a lower croup, short thick legs, long narrow face) | 1 |
| `woolly_yak` | Wild yak | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head height and horn rise); anatomy redrawn 12 Dec (true skeleton, skirt nearly to the ground, bushy tail on the croup) | 1 |
| `rock_dove` | Wood pigeon | birds | pixel_polish_2.js `pigeonF` (A.POLISH.own) | pixel_polish_2.js `pigeonS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (legs a third as long, small head, level tail; side 1.4) | 2 |
| `mallard` | Mallard | birds | pixel_polish_2.js `mallardF` (A.POLISH.own) | pixel_polish_2.js `mallardS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (legs a quarter as long, short neck, smaller head and bill; side 1.39) | 2 |
| `brown_hare` | Brown hare | small game | pixel_polish_2.js `lagF` (A.POLISH.own) | pixel_polish_2.js `lagS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (leaner and longer-legged than the rabbit, ears a quarter of the height, the long hind foot; side 1.26) | 2 |
| `greylag_goose` | Greylag goose | birds | pixel_polish_2.js `gooseF` (A.POLISH.own) | pixel_polish_2.js `gooseS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (thick shorter neck, short legs at mid-belly; side 1.22) | 2 |
| `red_grouse` | Red grouse | birds | pixel_polish_2.js `grouseF` (A.POLISH.own) | pixel_polish_2.js `grouseS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy checked 12 Dec (drawing already true; size .38 to .3) | 2 |
| `roe_deer` | Roe deer | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: the white chin); anatomy redrawn 12 Dec (croup above the withers, no tail, short pearled antlers) | 1 |
| `red_fox` | Red fox | small game | pixel_polish_2.js `foxF` (A.POLISH.own) | pixel_polish_2.js `foxS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long and low, side 1.88 from 1.30; jointed legs with wrist and hock; front narrow-chested) | 2 |
| `capercaillie` | Capercaillie | birds | pixel_polish_2.js `caperF` (A.POLISH.own) | pixel_polish_2.js `caperS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (short thick feathered legs, bare toes; front wings on the flanks, smaller fan) | 2 |
| `fallow_deer` | Fallow deer | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: the flank spots); anatomy redrawn 12 Dec (true skeleton; palms turned up and back, long tail on the croup) | 1 |
| `beaver` | Beaver | small game | pixel_polish_2.js `beaverF` (A.POLISH.own) | pixel_polish_2.js `beaverS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (side 3.0 from 1.86: arched over the hips, huge flat hind foot, small hands; size [.35, 1.15]) | 2 |
| `turkey` | Wild turkey | birds | pixel_polish_2.js `turkeyF` (A.POLISH.own) | pixel_polish_2.js `turkeyS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (longer legs, primaries drooped toward the ground, beard on the breast; size .9) | 2 |
| `ibex` | Ibex | big game | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head height and horn rise); anatomy redrawn 12 Dec (true skeleton; front horns a narrow V curving back) | 1 |
| `lynx` | Lynx | small game | pixel_polish_2.js `lynxF` (A.POLISH.own) | pixel_polish_2.js `lynxS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (side 1.26 from 0.94: croup above the withers, angled hind leg, hock high, small head) | 2 |
| `black_bear` | Black bear | big game | pixel_polish_1.js `BEARS` through `A.POLISH_BEAR` front (A.POLISH.own) | pixel_polish_1.js `BEARS` through `A.POLISH_BEAR` side (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head size and height, back line); anatomy redrawn 12 Dec (body 1.8 times its height, plantigrade feet, rump as high as the shoulders, columnar forelegs toed in, taller ears) | 1 |
| `reindeer` | Reindeer | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: the pale ruff lit as in front); anatomy redrawn 12 Dec (stockier, C-sweep antlers with a brow shovel, big hooves) | 1 |
| `great_bustard` | Great bustard | birds | pixel_polish_2.js `bustardF` (A.POLISH.own) | pixel_polish_2.js `bustardS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (longer plain legs on three toes, thick neck, whiskers in both views) | 2 |
| `wolverine` | Wolverine | small game | pixel_polish_2.js `wolverineF` (A.POLISH.own) | pixel_polish_2.js `wolverineS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (side 2.38 from 1.93: back arched over the hips, plantigrade feet, smaller head) | 2 |
| `elk` | Elk | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (true skeleton; long beams sweeping back over the back) | 1 |
| `musk_ox` | Musk ox | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `aurochs` | Wild ox | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head height and horn rise); anatomy redrawn 12 Dec (longer legs on the true skeleton, eel stripe) | 1 |
| `moose` | Moose | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head, face length, bell and antlers at the side's height); anatomy redrawn 12 Dec (long legs with carpus and hock, hump, croup lower) | 1 |
| `brown_bear` | Brown bear | big game | pixel_polish_0.js `bearPaint` front (A.POLISH.own) | pixel_polish_0.js `bearPaint` side (A.POLISH.own) | polished (exemplar); views matched 12 Dec (front redrawn to the side: hump and head at the side's height and size); anatomy redrawn 12 Dec (body 1.8 times its height, plantigrade feet, columnar forelegs toed in, the hump the top) | 0 |
| `bison` | Bison | big game | pixel_polish_1.js `bisonFront` (A.POLISH.own; third pass: its own front with a broad dark muzzle, nostrils and a chin shadow under the beard; the side's rump a darker, lower mass behind the hump) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: hump, mop and horns at the side's height); anatomy redrawn 12 Dec (side on the true skeleton, low head; front hump lowered to the side) | 1 |
| `water_buffalo` | Water buffalo | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: horn tips turn up; front horns to the same rise); anatomy redrawn 12 Dec (long trunk, true skeleton, head carried out) | 1 |
| `argali` | Argali | big game | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head height); anatomy redrawn 12 Dec (long legs; horns from the crown back, round the ear and forward past the cheek, tips out in front) | 1 |
| `walrus` | Walrus | big game | pixel_polish_1.js `sealFront` (A.POLISH.own) | pixel_polish_1.js `sealSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: lying hauled out, not sitting up); anatomy redrawn 12 Dec (long and low, tusks straight down and back, hind flippers turned under the body) | 1 |
| `giant_eland` | Giant eland | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head height and flank stripes); anatomy redrawn 12 Dec (true skeleton, head above the withers, dewlap, garters above the knees) | 1 |
| `cape_buffalo` | Cape buffalo | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: the horn droops and hooks up; front to the same depth); anatomy redrawn 12 Dec (true skeleton, drooping fringed ears under the horns) | 1 |
| `elephant_seal` | Elephant seal | big game | pixel_polish_1.js `sealFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_1.js `sealSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished; views matched 12 Dec (front redrawn to the side: lying hauled out, head at the side's height); anatomy redrawn 12 Dec (long and low, short paddle flippers at the base of the chest) | 1 |
| `gaur` | Gaur | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: horn rise; far legs in stockings in both views); anatomy redrawn 12 Dec (socks only below knees and hocks, ridge dropping at mid-back) | 1 |
| `polar_bear` | Polar bear | big game | pixel_polish_1.js `BEARS` through `A.POLISH_BEAR` front (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_1.js `BEARS` through `A.POLISH_BEAR` side (A.POLISH.own) (and its 64 x 64 view, `big`) | polished; views matched 12 Dec (front redrawn to the side: head size and height, back line); anatomy redrawn 12 Dec (long neck, small narrow Roman-nosed head, high rump, columnar forelegs with big forefeet) | 1 |

### Ordinary creatures drawn by the builders

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `bandit` | Bandit | people / humanoids | pixel_polish_0.js `bandit` front (A.POLISH.own) | pixel_polish_0.js `bandit` side (A.POLISH.own) | polished (exemplar); views matched 12 Dec (front redrawn to the side: knife held out in the same hand, purse at the left hip); anatomy redrawn 12 Dec (long legs with knees and boots, arms from shoulder corners, profile torso 0.6 of the front; the hood's point now at the side's height in front) | 0 |
| `smuggler` | Smuggler | people / humanoids | pixel_polish_3.js `PEOPLE.smuggler` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.smuggler` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long legs with knees, hips at 61%, arms from shoulder corners to mid-thigh, profile torso 0.6 of the front) | 3 |
| `pirate` | Pirate | people / humanoids | pixel_polish_3.js `PEOPLE.pirate` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.pirate` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long legs with knees, hips at 61%, arms from shoulder corners to mid-thigh, profile torso 0.6 of the front) | 3 |
| `bat` | Cave bat | monsters | pixel_polish_5.js `batF` (A.POLISH.own) | pixel_polish_5.js `batS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (a hand wing of four fingers and a thumb, a true profile on the upstroke) | 5 |
| `icewolf` | Ice wolf | big game | pixel_polish_1.js `dogFront` (A.POLISH.own) | pixel_polish_1.js `dogSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: standing, not sitting); anatomy redrawn 12 Dec (longer body, shorter ears and muzzle, fuller ruff and trousers, clear hock) | 1 |
| `raider` | Dwarf raider | people / humanoids | pixel_polish_3.js `PEOPLE.raider` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.raider` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side; the side's horn and nasal to the front); anatomy redrawn 12 Dec (dwarf build: long arms, short legs with knees, a deep chest narrowed in profile) | 3 |
| `zombie` | Bog zombie | people / humanoids | pixel_polish_3.js `PEOPLE.zombie` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.zombie` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long legs with knees, hips at 61%, arms from shoulder corners to mid-thigh, profile torso 0.6 of the front, slumped reach) | 3 |
| `skeleton` | Marsh skeleton | people / humanoids | pixel_polish_3.js `PEOPLE.skeleton` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.skeleton` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (a true skeleton: egg ribcage, spine and pelvis, long bone legs with knees) | 3 |
| `bogsnapper` | Bogsnapper | monsters | pixel_polish_5.js `snapF` (A.POLISH.own) | pixel_polish_5.js `snapS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (low keeled shell, sprawled legs, long crested tail) | 5 |
| `wraith` | Fen wraith | monsters | pixel_polish_5.js `wraithF` (A.POLISH.own) | pixel_polish_5.js `wraithS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (a skull under the hood, the shroud hung from shoulder corners, leaning forward in profile) | 5 |
| `imp` | Fire imp | people / humanoids | pixel_polish_3.js `IMP` front (people model) (A.POLISH.own) | pixel_polish_3.js `IMP` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side; the side's feet to the front's claws); anatomy redrawn 12 Dec (bat wings with arm and finger bones, long legs with knees) | 3 |
| `hound` | Lava hound | big game | pixel_polish_1.js `dogFront` (A.POLISH.own) | pixel_polish_1.js `dogSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: standing, not upright like a jackal); anatomy redrawn 12 Dec (longer body, tucked waist, hocks, wrists and paws, tail low; lava along the muscle lines) | 1 |
| `emberlord` | Cinder knight | people / humanoids | pixel_polish_3.js `KNIGHTS.emberlord` front (people model) (A.POLISH.own) | pixel_polish_3.js `KNIGHTS.emberlord` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (giant build (smaller head, heavier body) on long armoured legs with knees, plate on the new joints) | 3 |
| `voidknight` | Void knight | people / humanoids | pixel_polish_3.js `KNIGHTS.voidknight` front (people model) (A.POLISH.own) | pixel_polish_3.js `KNIGHTS.voidknight` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (giant build (smaller head, heavier body) on long armoured legs with knees, plate on the new joints) | 3 |
| `shade` | Hollow shade | monsters | pixel_polish_5.js `shadeF` (A.POLISH.own) | pixel_polish_5.js `shadeS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: the near arm hangs at its side, claws down); anatomy redrawn 12 Dec (the wisps drift and widen like smoke) | 5 |
| `kelplantern` | Kelp lantern | monsters | pixel_polish_5.js `kelpF` (A.POLISH.own) | pixel_polish_5.js `kelpS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (a squid: mantle, fins, eight arms and two clubbed tentacles) | 5 |
| `wreckling` | Wreckling | people / humanoids | pixel_polish_3.js `wreckFront` (A.POLISH.own) | pixel_polish_3.js `wreckSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (hips at 61% on hooped knees, a crate chest on a keg pelvis, the free arm to the hip) | 3 |
| `snowcoil` | Snowcoil | monsters | pixel_polish_5.js `coilF` (A.POLISH.own) | pixel_polish_5.js `coilS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (laid out long in waves with the neck raised) | 5 |
| `cairnmimic` | Cairn mimic | monsters | pixel_polish_5.js `cairnF` (A.POLISH.own) | pixel_polish_5.js `cairnS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (harvestman legs with knees above the stones) | 5 |
| `rimewing` | Rimewing | monsters | pixel_polish_5.js `rimeF` (A.POLISH.own) | pixel_polish_5.js `rimeS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (an owl: facial disc, ear tufts, short tail, feathered legs) | 5 |
| `murkbell` | Murkbell | monsters | pixel_polish_5.js `murkF` (A.POLISH.own) | pixel_polish_5.js `murkS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (a jellyfish: lobed bell, oral arms, fine tentacles, no face) | 5 |
| `reedstalker` | Reedstalker | monsters | pixel_polish_5.js `reedF` (A.POLISH.own) | pixel_polish_5.js `reedS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: standing square, sickle arms hanging); anatomy redrawn 12 Dec (a stick insect: slender body, six limbs from the thorax) | 5 |
| `siltmarionette` | Silt marionette | monsters | pixel_polish_5.js `siltF` (A.POLISH.own) | pixel_polish_5.js `siltS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: standing, right hand raised behind the head, left hand down); anatomy redrawn 12 Dec (hip joints, hanging from vertical strings, toes down) | 5 |
| `ashveil` | Ashveil | monsters | pixel_polish_5.js `ashF` (A.POLISH.own) | pixel_polish_5.js `ashS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (the mantle hangs from the crown and shoulder corners, hands clasped) | 5 |
| `cinderloom` | Cinderloom | monsters | pixel_polish_5.js `cindF` (A.POLISH.own) | pixel_polish_5.js `cindS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (all eight legs from the cephalothorax, a waist in profile) | 5 |
| `furnacemite` | Furnace mite | monsters | pixel_polish_5.js `miteF` (A.POLISH.own) | pixel_polish_5.js `miteS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (an oval mite, eight short legs from the front half) | 5 |
| `thunderloom` | Thunderloom | monsters | pixel_polish_5.js `thunF` (A.POLISH.own) | pixel_polish_5.js `thunS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (jointed hanging legs with knees above the body) | 5 |
| `galehermit` | Gale hermit | people / humanoids | pixel_polish_3.js `PEOPLE.galehermit` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.galehermit` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (stooped, robe hung from shoulder points, a skull under the hood, the raised arm over the beard in profile) | 3 |
| `echohusk` | Echo husk | monsters | pixel_polish_5.js `echoF` (A.POLISH.own) | pixel_polish_5.js `echoS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: upright on its hind legs, forelegs held down, echoes from the chest); anatomy redrawn 12 Dec (a cicada husk: six legs, ringed abdomen, split down the back) | 5 |
| `paleorbit` | Pale orbit | monsters | pixel_polish_5.js `orbF` (A.POLISH.own) | pixel_polish_5.js `orbS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (the ring turns nearly edge-on in profile) | 5 |
| `threadsaint` | Threadbare saint | monsters | pixel_polish_5.js `saintF` (A.POLISH.own) | pixel_polish_5.js `saintS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (the halo a sliver in profile, sloping shoulders, a swaying robe) | 5 |
| `nullbloom` | Nullbloom | monsters | pixel_polish_5.js `nullF` (A.POLISH.own) | pixel_polish_5.js `nullS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (a smaller head nodding on a curved stalk, root legs) | 5 |
| `tide_thief` | Tide thief | people / humanoids | pixel_polish_3.js `PEOPLE.tide_thief` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.tide_thief` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side; the side's vest and pouch to the front); anatomy redrawn 12 Dec (long legs with knees, hips at 61%, arms from shoulder corners to mid-thigh, profile torso 0.6 of the front, both hands on the hook) | 3 |
| `drowned_sailor` | Drowned sailor | people / humanoids | pixel_polish_3.js `PEOPLE.drowned_sailor` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.drowned_sailor` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side; the side's kerchief and kelp to the front); anatomy redrawn 12 Dec (long legs with knees, hips at 61%, arms from shoulder corners to mid-thigh, profile torso 0.6 of the front) | 3 |
| `pirate_bosun` | Pirate bosun | people / humanoids | pixel_polish_3.js `PEOPLE.pirate_bosun` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.pirate_bosun` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (heavier build: long legs with knees, hips at 61%, arms from shoulder corners to mid-thigh, profile torso 0.6 of the front) | 3 |
| `sea_hag` | Sea hag | monsters | pixel_polish_5.js `hagF` (A.POLISH.own) | pixel_polish_5.js `hagS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (stooped, wet hair hanging straight, jointed arms, shins) | 5 |
| `reef_serpent` | Reef serpent | monsters | pixel_polish_5.js `reefF` (A.POLISH.own) | pixel_polish_5.js `reefS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: coiled with the neck raised); anatomy redrawn 12 Dec (a long sea snake with a paddle tail and a reared neck) | 5 |
| `kobold` | Kobold miner | people / humanoids | pixel_polish_3.js `PEOPLE.kobold` front (people model) (A.POLISH.own; third pass: the candle shortened so its flame clears the top of the box) | pixel_polish_3.js `PEOPLE.kobold` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side; the side's feet to the front's claws); anatomy redrawn 12 Dec (true lizard: sprawled legs, long tail, reptile skull) | 3 |
| `ice_wight` | Ice wight | monsters | pixel_polish_5.js `wightF` (A.POLISH.own) | pixel_polish_5.js `wightS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: the ice sword held low, point down); anatomy redrawn 12 Dec (shoulders 1.2 skulls wide, arms from the shoulder points, the neck clear) | 5 |
| `giant_leech` | Giant leech | monsters | pixel_polish_5.js `leechF` (A.POLISH.own) | pixel_polish_5.js `leechS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: reared to the same height, the tail along the ground); anatomy redrawn 12 Dec (lying flat and long with its two suckers) | 5 |
| `bog_hag` | Bog hag | people / humanoids | pixel_polish_3.js `PEOPLE.bog_hag` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.bog_hag` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side; the side's herbs and moss to the front); anatomy redrawn 12 Dec (stooped crone on long legs with knees, robe hung from shoulder points) | 3 |
| `fen_ghoul` | Fen ghoul | monsters | pixel_polish_5.js `ghoulF` (A.POLISH.own) | pixel_polish_5.js `ghoulS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: lean, low and on all fours, the head thrust forward); anatomy redrawn 12 Dec (a human crouch: knee forward, heel up, long arms, level back) | 5 |
| `ash_cultist` | Ash cultist | people / humanoids | pixel_polish_3.js `PEOPLE.ash_cultist` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.ash_cultist` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (robe hung from shoulder points over long legs, a skull under the hood) | 3 |
| `ember_wraith` | Ember wraith | monsters | pixel_polish_5.js `emberF` (A.POLISH.own) | pixel_polish_5.js `emberS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front: the near arm hangs to its glowing hand); anatomy redrawn 12 Dec (flames rise, arms with shoulder, elbow and hand knots) | 5 |
| `harpy` | Harpy | monsters | pixel_polish_5.js `harpyF` (A.POLISH.own) | pixel_polish_5.js `harpyS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (a raptor body: short neck, feathered thighs, four talons) | 5 |
| `sky_pirate` | Sky pirate | people / humanoids | pixel_polish_3.js `PEOPLE.sky_pirate` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.sky_pirate` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long legs with knees, hips at 61%, arms from shoulder corners to mid-thigh, profile torso 0.6 of the front) | 3 |
| `void_stalker` | Void stalker | monsters | pixel_polish_5.js `voidF` (A.POLISH.own) | pixel_polish_5.js `voidS` (A.POLISH.own) | polished | 5 |
| `hollow_wight` | Hollow wight | people / humanoids | pixel_polish_3.js `KNIGHTS.hollow_wight` front (people model) (A.POLISH.own) | pixel_polish_3.js `KNIGHTS.hollow_wight` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long legs with knees, hips at 61%, arms from shoulder corners to mid-thigh, profile torso 0.6 of the front, the shroud on the new body) | 3 |

### Creatures with 64 × 64 views (taller than the hero)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `troll` | Mountain troll | people / giants | pixel_polish_3.js `trollFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_3.js `trollSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (columnar legs with kneecaps) | 3 |
| `drake` | Ember drake | mythical beasts (dragons) | pixel_polish_6.js `drakeFront(DRAKE)` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS) | pixel_polish_6.js `drakeSide(DRAKE)` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (wings on their own shoulders folded in a Z with wrist and thumb, digitigrade legs, neck up at 45 degrees) | 6 |
| `golem` | Sky golem | people / giants | pixel_polish_3.js `golemFront` (A.POLISH.own) (and its 64 x 64 view, `big`; third pass: a body of lit boulders in dark joints) | pixel_polish_3.js `golemSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished; views matched 12 Dec (side redrawn to the front); anatomy redrawn 12 Dec (block segments on round pivot stones at shoulder, elbow, hip and knee; small head, arms to the knee, columnar legs on flat feet) | 3 |
| `wyvern` | Cloud wyvern | mythical beasts (dragons) | pixel_polish_6.js `wyvFront(WYVERN)` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS) | pixel_polish_6.js `wyvSide(WYVERN)` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (walks on its folded wrists like a pterosaur, wing-arm from the shoulder, thumb claw) | 6 |
| `horror` | Abyssal horror | monsters | pixel_polish_5.js `horrorF` (A.POLISH.own); 64 x 64 the same drawing (big) | pixel_polish_5.js `horrorS` (A.POLISH.own); 64 x 64 the same drawing (big) | polished; anatomy redrawn 12 Dec (a slumped mound on soft curled arms) | 5 |
| `yeti` | Yeti | people / giants | pixel_polish_3.js `yetiFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_3.js `yetiSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (one ape in both views: crested skull, short muzzle, arms hanging to the knee) | 3 |
| `magma_golem` | Magma golem | people / giants | pixel_polish_3.js `golemFront` (A.POLISH.own) (and its 64 x 64 view, `big`; third pass: basalt boulders in glowing lava joints) | pixel_polish_3.js `golemSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished; views matched 12 Dec (side redrawn to the front); anatomy redrawn 12 Dec (block segments on round pivot stones at shoulder, elbow, hip and knee; small head, arms to the knee, columnar legs on flat feet) | 3 |
| `storm_elemental` | Storm elemental | monsters | pixel_polish_5.js `stormF` (A.POLISH.own); 64 x 64 the same drawing (big) | pixel_polish_5.js `stormS` (A.POLISH.own); 64 x 64 the same drawing (big) | polished; views matched 12 Dec (side redrawn to the front: both fists hang at the hips with lightning dripping); anatomy redrawn 12 Dec (lightning forks downward, a smaller head) | 5 |
| `cloud_giant` | Cloud giant | people / giants | pixel_polish_3.js `giantFront` (A.POLISH.own) (and its 64 x 64 view, `big`; third pass: hair with a lit crown, cool grey-blue shadow, a parting and strands, shared by `tw_skyreach_3`) | pixel_polish_3.js `giantSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished; anatomy redrawn 12 Dec (giant proportions: shoulders two head-widths, heavy arms, robe from the shoulder points to mid-shin over a deep chest, columnar legs below, clouds at the heels) | 3 |

### Hand-drawn creatures (batch 1, Willowbrook and Mossbarrow)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `rat` | Giant rat | monsters / people (hand batch 1) | pixel_hand_1.js `rat` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long low rat, body three times its height, tail on the ground, plantigrade hind feet) | pass 3d |
| `goblin` | Goblin | monsters / people (hand batch 1) | pixel_hand_1.js `goblin` (own) | same | polished; anatomy redrawn 12 Dec (chibi body: legs 61% chin to sole with knees, neck, arms to mid-thigh) | pass 3d |
| `wolf` | Grey wolf | monsters / people (hand batch 1) | pixel_hand_1.js `wolf` (own) | same | polished; views matched 12 Dec (both redrawn to one standing pose); anatomy redrawn 12 Dec (longer body, hocks and wrists, slim legs, brush to the hock) | pass 3d |
| `scarecrow` | Haunted scarecrow | monsters / people (hand batch 1) | pixel_hand_1.js `scarecrow` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (crossbar narrows to its end in profile, forearm folds off the bar) | pass 3d |
| `brambleback` | Brambleback | monsters / people (hand batch 1) | pixel_hand_1.js `brambleback` (own) | same | polished; views matched 12 Dec (front redrawn to the side) | pass 3d |
| `lanternmoth` | Lantern moth | monsters / people (hand batch 1) | pixel_hand_1.js `lanternmoth` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (profile: abdomen joined to the thorax, six legs and head on the thorax, no neck) | pass 3d |
| `rilljaw` | Rilljaw | monsters / people (hand batch 1) | pixel_hand_1.js `rilljaw` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (flat giant salamander: long and low, sprawled legs, finned tail, tiny teeth) | pass 3d |
| `tattercap` | Tattercap | monsters / people (hand batch 1) | pixel_hand_1.js `tattercap` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (fly-agaric red cap, round warts, gills in profile, ring collar and bulb) | pass 3d |
| `rootbound` | The Rootbound | monsters / people (hand batch 1) | pixel_hand_1.js `rootbound` (own) | same | polished; anatomy redrawn 12 Dec (one stoop in both views, tapering branch arms, root legs with knees, base wider than shoulders) | pass 3d |
| `goblin_slinger` | Goblin slinger | monsters / people (hand batch 1) | pixel_hand_1.js `goblin_slinger` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (chibi body with knees, a real throwing stance) | pass 3d |
| `thicket_spider` | Thicket spider | monsters / people (hand batch 1) | pixel_hand_1.js `thicket_spider` (own) | same | polished; anatomy redrawn 12 Dec (orb-weaver: knees above the body, cephalothorax and round abdomen, eight legs from the front) | pass 3d |
| `goblin_hexer` | Goblin hexer | monsters / people (hand batch 1) | pixel_hand_1.js `goblin_hexer` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (chibi body under the robe, shanks and feet below the hem) | pass 3d |
| `goblin_brute` | Goblin brute | monsters / people (hand batch 1) | pixel_hand_1.js `goblin_brute` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (heavy build: column legs, barrel chest, fist hanging to the knee) | pass 3d |
| `poacher` | Poacher | monsters / people (hand batch 1) | pixel_hand_1.js `poacher` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (boots and knees, wolf cap sized to the crown, hatchet clear of the face) | pass 3d |
| `mossback_spider` | Mossback spider | monsters / people (hand batch 1) | pixel_hand_1.js `mossback_spider` (own) | same | polished; anatomy redrawn 12 Dec (tarantula: face end with eyes, fangs and palps, hairy legs with knees above the body) | pass 3d |
| `barrow_ghoul` | Barrow ghoul | monsters / people (hand batch 1) | pixel_hand_1.js `barrow_ghoul` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (crouched biped with a long C spine, elbows below the shoulders) | pass 3d |
| `grave_robber` | Grave robber | monsters / people (hand batch 1) | pixel_hand_1.js `grave_robber` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (spade over the shoulder, sack on the back, long coat, knees) | pass 3d |
| `bramble_witch` | Bramble witch | monsters / people (hand batch 1) | pixel_hand_1.js `bramble_witch` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (aged stoop, shawl from the shoulders, feet under the hem) | pass 3d |
| `dire_wolf` | Dire wolf | monsters / people (hand batch 1) | pixel_hand_1.js `dire_wolf` (own) | same | polished; views matched 12 Dec (front redrawn to the side; side eye made the milky scarred left eye); anatomy redrawn 12 Dec (heavier wolf, no back spikes, hackle ruff, size 1.0 m) | pass 3d |
| `mudling` | Mudling | monsters / people (hand batch 1) | pixel_hand_1.js `mudling` (own) | same | polished; views matched 12 Dec (front redrawn to the side) | pass 3d |
| `goblin_raider` | Goblin raider | monsters / people (hand batch 1) | pixel_hand_1.js `goblin_raider` (own) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (creeping crouch on bent knees, sack on the shoulder) | pass 3d |

### Tower floors

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `tw_willowbrook_1` | Goblin hexer of the tower | tower floors | pixel_polish_3.js `DYE`: pixel_hand_1.js `goblin_hexer` re-dyed in the Old Granary's livery; 64 x 64 at twice the detail | same | polished | 3 |
| `tw_willowbrook_2` | Goblin raider of the tower | tower floors | pixel_polish_3.js `DYE`: pixel_hand_1.js `goblin_raider` re-dyed in the Old Granary's livery; 64 x 64 at twice the detail | same | polished | 3 |
| `tw_willowbrook_3` | Tattercap of the tower | tower floors | pixel_polish_5.js `DYE`: pixel_hand_1.js `tattercap` re-dyed in Willowbrook's ochre and gold; 64 x 64 at twice the detail + floorGrain | same | polished | 5 |
| `tw_willowbrook_4` | Goblin brute of the tower | tower floors | pixel_polish_3.js `DYE`: pixel_hand_1.js `goblin_brute` re-dyed in the Old Granary's livery; 64 x 64 at twice the detail | same | polished | 3 |
| `tw_mossbarrow_1` | Haunted scarecrow of the tower | tower floors | pixel_polish_3.js `DYE`: pixel_hand_1.js `scarecrow` re-dyed in the Watchtower in the Wood's livery; 64 x 64 at twice the detail | same | polished | 3 |
| `tw_mossbarrow_2` | The Rootbound of the tower | tower floors | pixel_polish_5.js `DYE`: pixel_hand_1.js `rootbound` re-dyed in Mossbarrow's green and wheat gold; 64 x 64 at twice the detail + floorGrain | same | polished | 5 |
| `tw_mossbarrow_3` | Bramble witch of the tower | tower floors | pixel_polish_3.js `DYE`: pixel_hand_1.js `bramble_witch` re-dyed in the Watchtower in the Wood's livery; 64 x 64 at twice the detail | same | polished | 3 |
| `tw_mossbarrow_4` | Dire wolf of the tower | tower floors | pixel_polish_5.js `DYE`: pixel_hand_1.js `dire_wolf` re-dyed in Mossbarrow's green and wheat gold; 64 x 64 at twice the detail + floorGrain | same | polished | 5 |
| `tw_saltmere_1` | Sea hag of the tower | tower floors | pixel_polish_5.js `FLOORS`: `hagF` with Saltmere's navy and gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `hagS` with Saltmere's navy and gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_saltmere_2` | Reef serpent of the tower | tower floors | pixel_polish_5.js `FLOORS`: `reefF` with Saltmere's navy and gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `reefS` with Saltmere's navy and gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_saltmere_3` | Pirate of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `pirate` views in the Old Lighthouse's livery (A.POLISH.own, and its 64 x 64 view) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the pirate's redrawn body) | 3 |
| `tw_saltmere_4` | Wreckling of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `wreckling` views in the Old Lighthouse's livery (A.POLISH.own, and its 64 x 64 view) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the wreckling's redrawn body) | 3 |
| `tw_ironpeak_1` | Cairn mimic of the tower | tower floors | pixel_polish_5.js `FLOORS`: `cairnF` with Ironpeak's ice and steel (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `cairnS` with Ironpeak's ice and steel (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_ironpeak_2` | Yeti of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `yeti` views in Frostspire's livery (A.POLISH.own, and its 64 x 64 view) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the yeti's redrawn body) | 3 |
| `tw_ironpeak_3` | Mountain troll of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `troll` views in Frostspire's livery (A.POLISH.own, and its 64 x 64 view) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the troll's redrawn body) | 3 |
| `tw_ironpeak_4` | Rimewing of the tower | tower floors | pixel_polish_5.js `FLOORS`: `rimeF` with Ironpeak's ice and steel (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `rimeS` with Ironpeak's ice and steel (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_gloomfen_1` | Bogsnapper of the tower | tower floors | pixel_polish_5.js `FLOORS`: `snapF` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `snapS` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_gloomfen_2` | Fen ghoul of the tower | tower floors | pixel_polish_5.js `FLOORS`: `ghoulF` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `ghoulS` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_gloomfen_3` | Fen wraith of the tower | tower floors | pixel_polish_5.js `FLOORS`: `wraithF` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `wraithS` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_gloomfen_4` | Silt marionette of the tower | tower floors | pixel_polish_5.js `FLOORS`: `siltF` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `siltS` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_emberfall_1` | Ember drake of the tower | tower floors | pixel_polish_6.js `drakeFront(DRAKE_CINDER)` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS), in the tower livery with the floor grain | pixel_polish_6.js `drakeSide(DRAKE_CINDER)` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS), in the tower livery with the floor grain | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the drake's redraw) | 6 |
| `tw_emberfall_2` | Ember wraith of the tower | tower floors | pixel_polish_5.js `FLOORS`: `emberF` with Emberfall's charcoal and orange (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `emberS` with Emberfall's charcoal and orange (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_emberfall_3` | Cinder knight of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `emberlord` views in the Cinder Stack's livery (A.POLISH.own, and its 64 x 64 view) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the emberlord's redrawn body) | 3 |
| `tw_emberfall_4` | Furnace mite of the tower | tower floors | pixel_polish_5.js `FLOORS`: `miteF` with Emberfall's charcoal and orange (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `miteS` with Emberfall's charcoal and orange (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_skyreach_1` | Cloud wyvern of the tower | tower floors | pixel_polish_6.js `wyvFront(WYVERN_BELL)` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS), in the tower livery with the floor grain | pixel_polish_6.js `wyvSide(WYVERN_BELL)` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS), in the tower livery with the floor grain | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the wyvern's redraw) | 6 |
| `tw_skyreach_2` | Thunderloom of the tower | tower floors | pixel_polish_5.js `FLOORS`: `thunF` with Skyreach's cream and gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `thunS` with Skyreach's cream and gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_skyreach_3` | Cloud giant of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `cloud_giant` views in the Bell Tower of the Winds's livery (A.POLISH.own, and its 64 x 64 view) | same | polished; anatomy redrawn 12 Dec (follows the cloud giant's redrawn body) | 3 |
| `tw_skyreach_4` | Gale hermit of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `galehermit` views in the Bell Tower of the Winds's livery (A.POLISH.own, and its 64 x 64 view) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the gale hermit's redrawn body) | 3 |
| `tw_hollow_1` | Abyssal horror of the tower | tower floors | pixel_polish_5.js `FLOORS`: `horrorF` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `horrorS` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_hollow_2` | Threadbare saint of the tower | tower floors | pixel_polish_5.js `FLOORS`: `saintF` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `saintS` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_hollow_3` | Hollow wight of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `hollow_wight` views in the Hollow Spire's livery (A.POLISH.own, and its 64 x 64 view) | same | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (follows the hollow wight's redrawn body) | 3 |
| `tw_hollow_4` | Nullbloom of the tower | tower floors | pixel_polish_5.js `FLOORS`: `nullF` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `nullS` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |

### Bosses, mini-bosses and tower bosses

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `grubnash` | Grubnash the Goblin Chief | bosses & minis | pixel_bosses.js `BIG` 64 x 64 (front); 32 x 32 sprite pixel_creatures.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a goblin chief's real body: shoulders, elbows at the waist, knees; club cocked at the shoulder; true profile) | pass 3d |
| `oldtusk` | Old Tusk the Boar King | bosses & minis | pixel_bosses.js `BIG` 64 x 64 (front); 32 x 32 sprite pixel_creatures.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a four-legged giant wild boar, 2.2 m to the mane, circlet caught on a tusk; beast, no hammer) | pass 3d |
| `barnacle` | Captain Barnacle | bosses & minis | pixel_bosses.js `BIG` 64 x 64 (front); 32 x 32 sprite pixel_creatures.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a man of 1.9 m: real legs, boot and peg from the knee, coat; cutlass raised; true profile) | pass 3d |
| `frostmaw` | Frostmaw the Ice Troll | bosses & minis | pixel_bosses.js `BIG` 64 x 64 (front); 32 x 32 sprite pixel_creatures.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (heavy anatomy: sunk head, trapezius, column legs, fingertips at the knee; ice club cocked; true profile) | pass 3d |
| `morwenna` | Morwenna the Bog Witch | bosses & minis | pixel_bosses.js `BIG` 64 x 64 (front); 32 x 32 sprite pixel_creatures.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a stooped old woman: hump, head forward, candle and staff in real hands; true profile) | pass 3d |
| `pyrrhax` | Pyrrhax the Ember Wyrm | bosses & minis | pixel_bosses.js `BIG` 64 x 64 (front); 32 x 32 sprite pixel_creatures.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a four-legged dragon standing, wings folded from a real shoulder (arm, wrist, thumb, fingers); beast) | pass 3d |
| `zephyrion` | Zephyrion the Storm Roc | bosses & minis | pixel_bosses.js `BIG` 64 x 64 (front); 32 x 32 sprite pixel_creatures.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (an eagle's body, wings raised from real shoulders, feathered legs and talons; true profile) | pass 3d |
| `hollowking` | The Hollow King | bosses & minis | pixel_bosses.js `BIG` 64 x 64 (front); 32 x 32 sprite pixel_creatures.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a giant in plate: column legs, elbows at the waist, both hands on the greatsword's pommel, cape behind; true profile) | pass 3d |
| `gnarlroot` | Gnarlroot | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (face moved to the upper trunk, boughs grown from the trunk, true profile) | pass 3d |
| `rookmother` | The Rookmother | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (giant rook: egg body, long pale bill, baggy thighs, true profile) | pass 3d |
| `brinemaw` | The Brinemaw | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (crab plan: wide carapace, eyestalks, claws before the face, 8 legs, true profile; 1.6 m by 3.2 m) | pass 3d |
| `lanternjack` | Lanternjack | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (kept 2.6 m as a giant: heavy build, small head, real legs, straight lantern arm, true profile) | pass 3d |
| `hoarfang` | Hoarfang | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (dire-wolf build with thicker legs, true profile) | pass 3d |
| `cairnwarden` | The Cairn Warden | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (golem plan: flat stacked stones, pivot joints, columnar legs, fists at the knee, true profile) | pass 3d |
| `bellringer` | The Drowned Bellringer | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (shoulder lifts with the rope arm, bell with canon, waist, lip and clapper, true profile) | pass 3d |
| `gallowmoth` | Gallowmoth | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (legs from the thorax, hovering hawkmoth profile; 1.1 m, a door wide) | pass 3d |
| `slagmaw` | Slagmaw | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (toad plan: eyes on top, wide mouth, Z hind legs, true profile; 1.8 m by 3.2 m) | pass 3d |
| `ashmatriarch` | The Ashen Matriarch | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (new front-on view, old drake profile with Z-folding bat wings, head at shoulder height) | pass 3d |
| `stormram` | The Stormcrown Ram | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (argali frame: jointed legs, short coat, spiral horns, true profile) | pass 3d |
| `cloudbreaker` | Cloudbreaker | bosses & minis | pixel_minibosses.js 64 x 64, front, profile in pixel_miniboss_profiles.js; 32 x 32 sprite minibosses.js | same | polished; anatomy redrawn 12 Dec (sky whale: whale skull, baleen, horizontal flukes, true profile; 3.8 m by 16 m) | pass 3d |
| `tw_squeak` | Old Squeak, King of Rats | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64 (front); 32 x 32 sprite towers.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a rearing rat king on plantigrade feet: pear body, short arms with cheese and fork, tail on the floor; true profile; now a biped) | pass 3d |
| `tw_greenknight` | The Green Knight | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64 (front); 32 x 32 sprite towers.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (from the poem: green skin and hair, green coat and mantle, no armour or shield, great axe in one hand and a holly bough in the other; true profile) | pass 3d |
| `tw_keeper` | The Keeper of the Lamp | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64 (front); 32 x 32 sprite towers.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (giant proportions, about 3.2 heads: stout pea-coated body, lamp raised on a lifted shoulder, oil can; true profile) | pass 3d |
| `tw_rimebeard` | Jarl Rimebeard | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64 (front); 32 x 32 sprite towers.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (frost giant on heavy anatomy: column legs, long arms, shield on his left arm, the maul Avalanche shouldered; true profile) | pass 3d |
| `tw_abbot` | The Drowned Abbot | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64 (front); 32 x 32 sprite towers.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a stooped drowned body under the chasuble: hump, arms, alb with knees, feet; mitre and crozier; true profile) | pass 3d |
| `tw_ashka` | Forge-Mother Ashka | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64 (front); 32 x 32 sprite towers.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a heavy smith's body, 3 heads: hammer raised in the right hand, tongs and billet in the left, bib apron; true profile) | pass 3d |
| `tw_bellringer` | The Last Bellringer | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64 (front); 32 x 32 sprite towers.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (giant proportions, about 3.2 heads, stooped: broad habit, hand cupped to the ear, the hand bell held up; true profile) | pass 3d |
| `tw_shadow` | The King’s Shadow | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64 (front); 32 x 32 sprite towers.js | pixel_boss_profiles.js `PROFILES` 64 x 64, a true profile facing right | polished; anatomy redrawn 12 Dec (a 3-head body under the robe: shoulders, waist, raised arm with the flame, blade in the other hand; true profile) | pass 3d |

### Mythical beasts of Beastmastery (D.MYTHS; captured as `wild_<id>`)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `thimblefox` | Thimblefox | mythical beasts | pixel_polish_6.js `tfF` (A.POLISH.own) | pixel_polish_6.js `tfS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (fennec skeleton, standing in both views, smaller head, hocked hind legs) | 6 |
| `bellhare` | Bellhare | mythical beasts | pixel_polish_6.js `hareF(BELLHARE)` (A.POLISH.own) | pixel_polish_6.js `hareS(BELLHARE)` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long low crouch, ears a quarter of the body, flat hind feet) | 6 |
| `candletoad` | Candletoad | mythical beasts | pixel_polish_6.js `ctF` (A.POLISH.own) | pixel_polish_6.js `ctS` (A.POLISH.own) | polished | 6 |
| `tideglass` | Tideglass skitter | mythical beasts | pixel_polish_6.js `tgF` (A.POLISH.own) | pixel_polish_6.js `tgS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (low wide arch face on, lower plates, fourteen legs) | 6 |
| `hearth_hare` | Hearth hare | mythical beasts | pixel_polish_6.js `hareF(HEARTH_HARE)` (A.POLISH.own) | pixel_polish_6.js `hareS(HEARTH_HARE)` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (long low crouch, ears a quarter of the body, flat hind feet) | 6 |
| `cockatrice` | Cockatrice | mythical beasts | pixel_polish_6.js `ckF` (A.POLISH.own) | pixel_polish_6.js `ckS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (a cockerel's short thick neck) | 6 |
| `prismkite` | Prism kite | mythical beasts | pixel_polish_6.js `pkF` (A.POLISH.own) | pixel_polish_6.js `pkS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (hooked bill, a forked tail barred in the rainbow) | 6 |
| `will_o_wisp` | Will-o’-wisp | mythical beasts | pixel_polish_6.js `wwF` (A.POLISH.own) | pixel_polish_6.js `wwS` (A.POLISH.own) | polished | 6 |
| `chimehorn` | Chimehorn | mythical beasts | pixel_polish_6.js `hqFront(CHIME)` (A.POLISH.own) | pixel_polish_6.js `hqSide(CHIME)` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (goat skeleton, scimitar horns swept back) | 6 |
| `glassback` | Glassback | mythical beasts | pixel_polish_6.js `lzFront(GLASS)` (A.POLISH.own) | pixel_polish_6.js `lzSide(GLASS)` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (sprawling chuckwalla build, an eighth as high as long) | 6 |
| `kelpie` | Kelpie | mythical beasts | pixel_polish_6.js `hqFront(KELPIE)` (A.POLISH.own) | pixel_polish_6.js `hqSide(KELPIE)` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (horse skeleton, single hooves, raised neck) | 6 |
| `moon_hare` | Moon hare | mythical beasts | pixel_polish_6.js `hareF(MOON_HARE)` (A.POLISH.own) | pixel_polish_6.js `hareS(MOON_HARE)` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (mountain hare's shorter ears, long low crouch) | 6 |
| `moonpearl_seal` | Selkie | mythical beasts | pixel_polish_6.js `skF` (A.POLISH.own) | pixel_polish_6.js `skS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (grey seal lying with the head raised in both views, short flippers, Roman snout) | 6 |
| `storm_pegasus` | Hippogriff | mythical beasts | pixel_polish_6.js `hgF` (A.POLISH.own) | pixel_polish_6.js `hgS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (hippogriff: eagle forelegs, horse hindquarters with single hooves, wings from the shoulders) | 6 |
| `mirelight_stag` | Mirelight stag | mythical beasts | pixel_polish_6.js `hqFront(MIRE)` (A.POLISH.own) | pixel_polish_6.js `hqSide(MIRE)` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (red deer skeleton, cloven hooves, hocks) | 6 |
| `fire_salamander` | Ember salamander | mythical beasts | pixel_polish_6.js `lzFront(SALA)` (A.POLISH.own) | pixel_polish_6.js `lzSide(SALA)` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (sprawling, blunt head with parotoids, no claws, a tenth as high as long) | 6 |
| `nimbusgrazer` | Nimbus grazer | mythical beasts | pixel_polish_6.js `hqFront(NIMBUS)` (A.POLISH.own) | pixel_polish_6.js `hqSide(NIMBUS)` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (sheep skeleton, legs under the fleece) | 6 |
| `kirin` | Kirin | mythical beasts | pixel_polish_6.js `hqFront(KIRIN)` (A.POLISH.own) | pixel_polish_6.js `hqSide(KIRIN)` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (single hooves, horse-like skeleton, smaller dragon head) | 6 |
| `cinder_basilisk` | Basilisk hatchling | mythical beasts | pixel_polish_6.js `bsF` (A.POLISH.own) | pixel_polish_6.js `bsS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (front third raised upright, the rest in loose curves, head wider than the neck) | 6 |
| `firebird` | Firebird | mythical beasts | pixel_polish_6.js `fbF` (A.POLISH.own) | pixel_polish_6.js `fbS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (shorter neck and legs, the train a narrow wedge of plumes) | 6 |
| `twilight_unicorn` | Unicorn | mythical beasts | pixel_polish_6.js `hqFront(TWI_U)` (A.POLISH.own) | pixel_polish_6.js `hqSide(TWI_U)` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (pony skeleton, cloven hooves, smaller head) | 6 |
| `griffin` | Griffin | mythical beasts | pixel_polish_0.js `griffin` front (A.POLISH.own) | pixel_polish_0.js `griffin` side (A.POLISH.own) | polished (exemplar); views matched 12 Dec (front redrawn to the side: wings raised to the same height); anatomy redrawn 12 Dec (eagle head at true size on a longer neck, forelegs bending back like a bird's and booted, lion hocks) | 0 |
| `phoenix_hen` | Phoenix chick | mythical beasts | pixel_polish_6.js `phF` (A.POLISH.own) | pixel_polish_6.js `phS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front); anatomy redrawn 12 Dec (eyes on the sides of the head) | 6 |
| `sphinx_cub` | Sphinx cub | mythical beasts | pixel_polish_6.js `sxF` (A.POLISH.own) | pixel_polish_6.js `sxS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (recumbent in both views, head a quarter of the body, nemes lappets) | 6 |
| `thunderbird` | Thunderbird | mythical beasts | pixel_polish_6.js `tbF` (A.POLISH.own) | pixel_polish_6.js `tbS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (upright eagle perch, short thick neck) | 6 |
| `star_stag` | Star stag | mythical beasts | pixel_polish_6.js `hqFront(STAR)` (A.POLISH.own) | pixel_polish_6.js `hqSide(STAR)` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (wapiti skeleton, cloven hooves, hocks) | 6 |
| `kraken_calf` | Kraken calf | mythical beasts | pixel_polish_6.js `krF` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS) | pixel_polish_6.js `krS` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS) | polished; anatomy redrawn 12 Dec (eyes on the head under the mantle, no mouth on the mantle, web and siphon) | 6 |
| `sun_phoenix` | Sun phoenix | mythical beasts | pixel_polish_6.js `spF` (A.POLISH.own) | pixel_polish_6.js `spS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (eagle body tilted up, real feathered legs, wings from the shoulders) | 6 |
| `celestial_unicorn` | Celestial unicorn | mythical beasts | pixel_polish_6.js `hqFront(CEL_U)` (A.POLISH.own) | pixel_polish_6.js `hqSide(CEL_U)` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (heraldic skeleton, cloven hooves, beard, lion tail, feathered fetlocks) | 6 |
| `eclipse_roc` | Eclipse roc | mythical beasts | pixel_polish_6.js `ecF` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS) | pixel_polish_6.js `ecS` (A.POLISH.own); 64 x 64 the same drawing (A.BIG_VIEWS) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (hooked eagle bill, feathered legs, wing from the shoulder, upright) | 6 |

### Companions (D.PETS of their own; `wild_<id>` companions use the creature or beast drawing above)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `biscuit` | Biscuit | companions | pixel_polish_3.js `PEOPLE.biscuit` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.biscuit` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (small build on legs with knees, arms from shoulder corners, profile torso narrowed) | 3 |
| `toast` | Toast | companions | pixel_polish_2.js `toastF` (A.POLISH.own) | pixel_polish_2.js `toastS` (A.POLISH.own) | polished | 2 |
| `bubbles` | Bubbles | companions | pixel_polish_2.js `bubblesF` (A.POLISH.own) | pixel_polish_2.js `bubblesS` (A.POLISH.own) | polished | 2 |
| `acorn` | Acorn | companions | pixel_polish_6.js `acF` (A.POLISH.own) | pixel_polish_6.js `acS` (A.POLISH.own) | polished | 6 |
| `nugget` | Nugget | companions | pixel_polish_6.js `ngF` (A.POLISH.own) | pixel_polish_6.js `ngS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side) | 6 |
| `whiskers` | Smudge | companions | pixel_polish_6.js `smF` (A.POLISH.own) | pixel_polish_6.js `smS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front); anatomy redrawn 12 Dec (a cat's head, about a fifth of the loaf) | 6 |
| `cinder` | Cinder | companions | pixel_polish_2.js `cinderF` (A.POLISH.own) | pixel_polish_2.js `cinderS` (A.POLISH.own) | polished | 2 |
| `quill` | Quill | companions | pixel_polish_6.js `qlF` (A.POLISH.own) | pixel_polish_6.js `qlS` (A.POLISH.own) | polished | 6 |
| `pudding` | Pudding | companions | pixel_polish_6.js `pdF` (A.POLISH.own) | pixel_polish_6.js `pdS` (A.POLISH.own) | polished | 6 |
| `gobbo` | Gobbo | companions | pixel_polish_3.js `PEOPLE.gobbo` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.gobbo` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (child build: hips at 58%, legs with knees, profile torso narrowed) | 3 |
| `tusky` | Bristle | companions | pixel_polish_6.js `tkF` (A.POLISH.own) | pixel_polish_6.js `tkS` (A.POLISH.own) | polished | 6 |
| `bill` | Barnacle Bill | companions | pixel_polish_6.js `blF` (A.POLISH.own) | pixel_polish_6.js `blS` (A.POLISH.own) | polished | 6 |
| `frostling` | Frostling | companions | pixel_polish_3.js `PEOPLE.frostling` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.frostling` side (people model) (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (an ice-troll pup, per its lore: bald, tusked, big-handed, clawed feet, ragged) | 3 |
| `bogwisp` | Bogwisp | companions | pixel_polish_2.js `bogF` (A.POLISH.own) | pixel_polish_2.js `bogS` (A.POLISH.own) | polished | 2 |
| `wyrmling` | Wyrmling | companions | pixel_polish_6.js `wyrmF` (A.POLISH.own) | pixel_polish_6.js `wyrmS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side) | 6 |
| `stormchick` | Stormchick | companions | pixel_polish_2.js `stormF` (A.POLISH.own) | pixel_polish_2.js `stormS` (A.POLISH.own) | polished; anatomy redrawn 12 Dec (an eaglet: hooked bill with a cere, smaller head, thick longer legs; size .7) | 2 |
| `hollowling` | Hollowling | companions | pixel_polish_2.js `holF` (A.POLISH.own) | pixel_polish_2.js `holS` (A.POLISH.own) | polished | 2 |
| `bond_wolf` | Hearthfire chimera | companions | pixel_polish_6.js `cwF` (A.POLISH.own) | pixel_polish_6.js `cwS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (lion cub skeleton, smaller head, the goat head and horns from the mid-back, snake tail in an S) | 6 |
| `bond_boar` | Bramblekin | companions | pixel_polish_6.js `bkF` (A.POLISH.own) | pixel_polish_6.js `bkS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side); anatomy redrawn 12 Dec (a briar fae on a wild boar body, bramble mane nape to mid-back, legs under the body) | 6 |
| `bond_owl` | Duskwatch sylph | companions | pixel_polish_6.js `syF` (A.POLISH.own) | pixel_polish_6.js `syS` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn to the front) | 6 |
| `bond_bear` | Honeycomb golem | companions | pixel_polish_6.js `hcF` (A.POLISH.own) | pixel_polish_6.js `hcS` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side) | 6 |

### Farm animals (D.ANIMALS; the hen is the chicken's drawing, the sheep the hunting sheep)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `cow` | Cow | farm/yard | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: the head patch on the same side); anatomy redrawn 12 Dec (true skeleton: level back, hooks and pins, udder between the hind legs) | 1 |
| `pig` | Pig | farm/yard | pixel_polish_1.js `pigFront` (A.POLISH.own) | pixel_polish_1.js `pigSide` (A.POLISH.own) | polished; views matched 12 Dec (side redrawn, front to match: barrel, ham, shoulder, jowl, snout disc, flop ear, four legs, curly tail); anatomy redrawn 12 Dec (carpus, hock and dewclaws (four toes)) | 1 |
| `goat` | Goat | farm/yard | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished; views matched 12 Dec (front redrawn to the side: head height, horn rise, saddle; side face given the front's brown and blaze); anatomy redrawn 12 Dec (true skeleton, tail carried up, hooks and pins) | 1 |
| `bees` | Beehive | farm/yard | pixel_polish_2.js `hiveF` (A.POLISH.own) | pixel_polish_2.js `hiveS` (A.POLISH.own) | polished | 2 |

### Drawn by their own canvas painters

| subject | group | drawn today | verdict | batch |
| --- | --- | --- | --- | --- |
| Townsfolk walkers (chibis about 12 px) | people | `js/pixel_polish_4.js` `A.PEOPLE.folk` (11 × 15 at the town's detail: a soft-lit head, hair or hat, a smock, arms and legs as tubes, two-pixel eyes with a catch-light), handed back by `js/town_scene.js` `drawFolk` (`A.townFolk`) and walked by `js/town_walkers.js`; the quest givers walk in their own hats and colours | polished | 4 |
| Quest givers' portraits (31, 32 × 32, blink and breathe) | people | `js/pixel_polish_4.js` `A.PEOPLE.bust` from each giver's `look` (same colours, hair, hat, beard and trade marks), called by `js/folk.js` `paint` via `DQ.folkUrl` / `DQ.folkFrameUrl` (blink, breathe and eager frames, the same cache keys); frames animated by `js/life.js` | polished | 4 |
| Shopkeepers (8, 64 × 40 shelf scenes) | people | `js/life_rules.js` `KEEPERS` as looks (`A.PEOPLE.keeperLook`), the keeper drawn by `A.PEOPLE.bust` (narrow shoulders, arms: resting, polishing a mug, waving; eyes down or aside) between the shelf and the counter in `js/life.js` `keeperUrl` | polished | 4 |
| The opening's cast (Wren at the well, the townsfolk, the belfry pigeon) | people | Wren and the townsfolk are `A.townFolk` and Wren's portrait (above); the pigeon is `A.PEOPLE.pigeon` via `js/opening_art.js` `A.openingPigeon` | polished (the hero stays) | 4 |
| Yard animals: hens, cats, sheep, ducks, gulls, birds | farm/yard | `js/town_life.js` `FINE_ART` (hand-placed grids at the scene's fine detail: outlined in the darkest colour, lit from the top left, one eye; `ART` keeps the plain detail with the same light) at the town scene's scale | polished | 2 |
| Work-scene life: squirrel, robin, birds, gulls, pigeon, rabbit, mouse, sparrow and crow, sleeping cat, leaping fish | small life | `js/work_scenes.js` `SPR` sprites drawn by `LIFE.*` at the fine detail (the district-pixel drawings stay for the plain detail); the insects and effects are unchanged | polished | 2 |
| The farm's pen animals | farm/yard | `js/farm_scene.js` shows each animal's side view (`A.creatureViewUrl`): the hen is batch 2's polished `chicken`, the sheep, cow, pig and goat batch 1's | polished with their creatures | 1, 2 |
| The farm's crows on the fence | birds | `js/pokes.js` `drawCrow` on the farm's poke layer (not `js/farm_scene.js`, so outside batch 2's files) | polished (drawn in `js/pokes.js` `drawCrow`) | 2 |
| World-event groups (`ev_raider`, `ev_bandits`) | people | no drawing of their own (the event shows its members) | nothing to draw | - |
