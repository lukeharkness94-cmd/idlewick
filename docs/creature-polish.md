# Creature polish: the roster and the batches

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
| 1 | `js/pixel_polish_1.js` | Big game: deer, elk, moose, reindeer, goats, ibex, argali, yak, musk ox, aurochs, bison, buffalo, gaur, eland, boar, black and polar bear, seals, walrus; the farm's sheep, cow, pig and goat; the ice wolf, the hound and the white hart (world event) | 30 |
| 2 | `js/pixel_polish_2.js`, plus `js/town_life.js`, `js/work_scenes.js`, `js/farm_scene.js` | Small game and birds (chicken, rabbit, hare, fox, lynx, wolverine, beaver, dove, mallard, goose, grouse, capercaillie, turkey, bustard), the hive; the wisp and orb companions (toast, cinder, bogwisp, bubbles, hollowling) and stormchick; the town yard animals, the work scenes' small life and the farm's crows (canvas painters in their own files) | 22 + 3 painters |
| 3 | `js/pixel_polish_3.js` | People, humanoid creatures and giants (smuggler, pirates, raider, zombie, skeleton, imp, emberlord, void knight, tide thief, drowned sailor, kobold, bog hag, ash cultist, sky pirate, gale hermit, wreckling, hollow wight, troll, yeti, cloud giant, the two golems), the humanoid companions (biscuit, gobbo, frostling) and their tower floors, including the floors of the hand-drawn goblins, scarecrow and bramble witch | 26 + 13 floors |
| 4 | `js/pixel_polish_4.js` (kept for shared helpers), plus `js/town_scene.js`, `js/folk.js`, `js/life_rules.js` / `js/life.js`, `js/opening_art.js` | Townsfolk chibis (`A.townFolk`), the 31 quest givers' portraits (`DQ.folkUrl`, `DQ.folkFrameUrl`), the eight shopkeepers (`DQ.LIFE.KEEPERS`) and the opening's cast | 4 painters, 31 portraits |
| 5 | `js/pixel_polish_5.js` | Monsters and spirits (bat, bogsnapper, wraith, shade, kelp lantern, snowcoil, cairn mimic, rimewing, murkbell, reedstalker, silt marionette, ashveil, cinderloom, furnace mite, thunderloom, echohusk, pale orbit, threadsaint, nullbloom, sea hag, reef serpent, ice wight, giant leech, fen ghoul, ember wraith, harpy, void stalker, horror, storm elemental) and their tower floors, including the floors of the hand-drawn tattercap, rootbound and dire wolf | 29 + 17 floors |
| 6 | `js/pixel_polish_6.js` | The 29 other mythical beasts of Beastmastery, the drake and the wyvern (and their floors), and the companions of fable (acorn, nugget, whiskers, quill, pudding, tusky, bill, wyrmling, the four bond beasts) | 43 + 2 floors |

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
| `chicken` | Chicken | birds | pixel_polish_2.js `chickenF` (A.POLISH.own) | pixel_polish_2.js `chickenS` (A.POLISH.own) | polished | 2 |
| `boar` | Wild boar | big game | pixel_polish_1.js `pigFront` (A.POLISH.own) | pixel_polish_1.js `pigSide` (A.POLISH.own) | polished | 1 |
| `rabbit` | Rabbit | small game | pixel_polish_2.js `lagF` (A.POLISH.own) | pixel_polish_2.js `lagS` (A.POLISH.own) | polished | 2 |
| `pheasant` | Pheasant | birds | pixel_polish_0.js `pheasant` front (A.POLISH.own) | pixel_polish_0.js `pheasant` side (A.POLISH.own) | polished (exemplar) | 0 |
| `sheep` | Wild sheep | big game | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished | 1 |
| `red_deer` | Red deer | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished | 1 |
| `seal` | Grey seal | big game | pixel_polish_1.js `sealFront` (A.POLISH.own) | pixel_polish_1.js `sealSide` (A.POLISH.own) | polished | 1 |
| `mountain_goat` | Mountain goat | big game | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished | 1 |
| `woolly_yak` | Wild yak | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `rock_dove` | Wood pigeon | birds | pixel_polish_2.js `pigeonF` (A.POLISH.own) | pixel_polish_2.js `pigeonS` (A.POLISH.own) | polished | 2 |
| `mallard` | Mallard | birds | pixel_polish_2.js `mallardF` (A.POLISH.own) | pixel_polish_2.js `mallardS` (A.POLISH.own) | polished | 2 |
| `brown_hare` | Brown hare | small game | pixel_polish_2.js `lagF` (A.POLISH.own) | pixel_polish_2.js `lagS` (A.POLISH.own) | polished | 2 |
| `greylag_goose` | Greylag goose | birds | pixel_polish_2.js `gooseF` (A.POLISH.own) | pixel_polish_2.js `gooseS` (A.POLISH.own) | polished | 2 |
| `red_grouse` | Red grouse | birds | pixel_polish_2.js `grouseF` (A.POLISH.own) | pixel_polish_2.js `grouseS` (A.POLISH.own) | polished | 2 |
| `roe_deer` | Roe deer | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished | 1 |
| `red_fox` | Red fox | small game | pixel_polish_2.js `foxF` (A.POLISH.own) | pixel_polish_2.js `foxS` (A.POLISH.own) | polished | 2 |
| `capercaillie` | Capercaillie | birds | pixel_polish_2.js `caperF` (A.POLISH.own) | pixel_polish_2.js `caperS` (A.POLISH.own) | polished | 2 |
| `fallow_deer` | Fallow deer | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished | 1 |
| `beaver` | Beaver | small game | pixel_polish_2.js `beaverF` (A.POLISH.own) | pixel_polish_2.js `beaverS` (A.POLISH.own) | polished | 2 |
| `turkey` | Wild turkey | birds | pixel_polish_2.js `turkeyF` (A.POLISH.own) | pixel_polish_2.js `turkeyS` (A.POLISH.own) | polished | 2 |
| `ibex` | Ibex | big game | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished | 1 |
| `lynx` | Lynx | small game | pixel_polish_2.js `lynxF` (A.POLISH.own) | pixel_polish_2.js `lynxS` (A.POLISH.own) | polished | 2 |
| `black_bear` | Black bear | big game | pixel_polish_1.js `bearFront` (A.POLISH.own) | pixel_polish_1.js `bearSide` (A.POLISH.own) | polished | 1 |
| `reindeer` | Reindeer | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished | 1 |
| `great_bustard` | Great bustard | birds | pixel_polish_2.js `bustardF` (A.POLISH.own) | pixel_polish_2.js `bustardS` (A.POLISH.own) | polished | 2 |
| `wolverine` | Wolverine | small game | pixel_polish_2.js `wolverineF` (A.POLISH.own) | pixel_polish_2.js `wolverineS` (A.POLISH.own) | polished | 2 |
| `elk` | Elk | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished | 1 |
| `musk_ox` | Musk ox | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `aurochs` | Wild ox | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `moose` | Moose | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished | 1 |
| `brown_bear` | Brown bear | big game | pixel_polish_0.js `brown_bear` front (A.POLISH.own) | pixel_polish_0.js `brown_bear` side (A.POLISH.own) | polished (exemplar) | 0 |
| `bison` | Bison | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `water_buffalo` | Water buffalo | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `argali` | Argali | big game | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished | 1 |
| `walrus` | Walrus | big game | pixel_polish_1.js `sealFront` (A.POLISH.own) | pixel_polish_1.js `sealSide` (A.POLISH.own) | polished | 1 |
| `giant_eland` | Giant eland | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `cape_buffalo` | Cape buffalo | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `elephant_seal` | Elephant seal | big game | pixel_polish_1.js `sealFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_1.js `sealSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished | 1 |
| `gaur` | Gaur | big game | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `polar_bear` | Polar bear | big game | pixel_polish_1.js `bearFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_1.js `bearSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished | 1 |

### Ordinary creatures drawn by the builders

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `bandit` | Bandit | people / humanoids | pixel_polish_0.js `bandit` front (A.POLISH.own) | pixel_polish_0.js `bandit` side (A.POLISH.own) | polished (exemplar) | 0 |
| `smuggler` | Smuggler | people / humanoids | pixel_polish_3.js `PEOPLE.smuggler` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.smuggler` side (people model) (A.POLISH.own) | polished | 3 |
| `pirate` | Pirate | people / humanoids | pixel_polish_3.js `PEOPLE.pirate` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.pirate` side (people model) (A.POLISH.own) | polished | 3 |
| `bat` | Cave bat | monsters | pixel_polish_5.js `batF` (A.POLISH.own) | pixel_polish_5.js `batS` (A.POLISH.own) | polished | 5 |
| `icewolf` | Ice wolf | big game | pixel_polish_1.js `dogFront` (A.POLISH.own) | pixel_polish_1.js `dogSide` (A.POLISH.own) | polished | 1 |
| `raider` | Dwarf raider | people / humanoids | pixel_polish_3.js `PEOPLE.raider` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.raider` side (people model) (A.POLISH.own) | polished | 3 |
| `zombie` | Bog zombie | people / humanoids | pixel_polish_3.js `PEOPLE.zombie` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.zombie` side (people model) (A.POLISH.own) | polished | 3 |
| `skeleton` | Marsh skeleton | people / humanoids | pixel_polish_3.js `PEOPLE.skeleton` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.skeleton` side (people model) (A.POLISH.own) | polished | 3 |
| `bogsnapper` | Bogsnapper | monsters | pixel_polish_5.js `snapF` (A.POLISH.own) | pixel_polish_5.js `snapS` (A.POLISH.own) | polished | 5 |
| `wraith` | Fen wraith | monsters | pixel_polish_5.js `wraithF` (A.POLISH.own) | pixel_polish_5.js `wraithS` (A.POLISH.own) | polished | 5 |
| `imp` | Fire imp | people / humanoids | pixel_polish_3.js `IMP` front (people model) (A.POLISH.own) | pixel_polish_3.js `IMP` side (people model) (A.POLISH.own) | polished | 3 |
| `hound` | Lava hound | big game | pixel_polish_1.js `dogFront` (A.POLISH.own) | pixel_polish_1.js `dogSide` (A.POLISH.own) | polished | 1 |
| `emberlord` | Cinder knight | people / humanoids | pixel_polish_3.js `KNIGHTS.emberlord` front (people model) (A.POLISH.own) | pixel_polish_3.js `KNIGHTS.emberlord` side (people model) (A.POLISH.own) | polished | 3 |
| `voidknight` | Void knight | people / humanoids | pixel_polish_3.js `KNIGHTS.voidknight` front (people model) (A.POLISH.own) | pixel_polish_3.js `KNIGHTS.voidknight` side (people model) (A.POLISH.own) | polished | 3 |
| `shade` | Hollow shade | monsters | pixel_polish_5.js `shadeF` (A.POLISH.own) | pixel_polish_5.js `shadeS` (A.POLISH.own) | polished | 5 |
| `kelplantern` | Kelp lantern | monsters | pixel_polish_5.js `kelpF` (A.POLISH.own) | pixel_polish_5.js `kelpS` (A.POLISH.own) | polished | 5 |
| `wreckling` | Wreckling | people / humanoids | pixel_polish_3.js `wreckFront` (A.POLISH.own) | pixel_polish_3.js `wreckSide` (A.POLISH.own) | polished | 3 |
| `snowcoil` | Snowcoil | monsters | pixel_polish_5.js `coilF` (A.POLISH.own) | pixel_polish_5.js `coilS` (A.POLISH.own) | polished | 5 |
| `cairnmimic` | Cairn mimic | monsters | pixel_polish_5.js `cairnF` (A.POLISH.own) | pixel_polish_5.js `cairnS` (A.POLISH.own) | polished | 5 |
| `rimewing` | Rimewing | monsters | pixel_polish_5.js `rimeF` (A.POLISH.own) | pixel_polish_5.js `rimeS` (A.POLISH.own) | polished | 5 |
| `murkbell` | Murkbell | monsters | pixel_polish_5.js `murkF` (A.POLISH.own) | pixel_polish_5.js `murkS` (A.POLISH.own) | polished | 5 |
| `reedstalker` | Reedstalker | monsters | pixel_polish_5.js `reedF` (A.POLISH.own) | pixel_polish_5.js `reedS` (A.POLISH.own) | polished | 5 |
| `siltmarionette` | Silt marionette | monsters | pixel_polish_5.js `siltF` (A.POLISH.own) | pixel_polish_5.js `siltS` (A.POLISH.own) | polished | 5 |
| `ashveil` | Ashveil | monsters | pixel_polish_5.js `ashF` (A.POLISH.own) | pixel_polish_5.js `ashS` (A.POLISH.own) | polished | 5 |
| `cinderloom` | Cinderloom | monsters | pixel_polish_5.js `cindF` (A.POLISH.own) | pixel_polish_5.js `cindS` (A.POLISH.own) | polished | 5 |
| `furnacemite` | Furnace mite | monsters | pixel_polish_5.js `miteF` (A.POLISH.own) | pixel_polish_5.js `miteS` (A.POLISH.own) | polished | 5 |
| `thunderloom` | Thunderloom | monsters | pixel_polish_5.js `thunF` (A.POLISH.own) | pixel_polish_5.js `thunS` (A.POLISH.own) | polished | 5 |
| `galehermit` | Gale hermit | people / humanoids | pixel_polish_3.js `PEOPLE.galehermit` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.galehermit` side (people model) (A.POLISH.own) | polished | 3 |
| `echohusk` | Echo husk | monsters | pixel_polish_5.js `echoF` (A.POLISH.own) | pixel_polish_5.js `echoS` (A.POLISH.own) | polished | 5 |
| `paleorbit` | Pale orbit | monsters | pixel_polish_5.js `orbF` (A.POLISH.own) | pixel_polish_5.js `orbS` (A.POLISH.own) | polished | 5 |
| `threadsaint` | Threadbare saint | monsters | pixel_polish_5.js `saintF` (A.POLISH.own) | pixel_polish_5.js `saintS` (A.POLISH.own) | polished | 5 |
| `nullbloom` | Nullbloom | monsters | pixel_polish_5.js `nullF` (A.POLISH.own) | pixel_polish_5.js `nullS` (A.POLISH.own) | polished | 5 |
| `tide_thief` | Tide thief | people / humanoids | pixel_polish_3.js `PEOPLE.tide_thief` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.tide_thief` side (people model) (A.POLISH.own) | polished | 3 |
| `drowned_sailor` | Drowned sailor | people / humanoids | pixel_polish_3.js `PEOPLE.drowned_sailor` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.drowned_sailor` side (people model) (A.POLISH.own) | polished | 3 |
| `pirate_bosun` | Pirate bosun | people / humanoids | pixel_polish_3.js `PEOPLE.pirate_bosun` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.pirate_bosun` side (people model) (A.POLISH.own) | polished | 3 |
| `sea_hag` | Sea hag | monsters | pixel_polish_5.js `hagF` (A.POLISH.own) | pixel_polish_5.js `hagS` (A.POLISH.own) | polished | 5 |
| `reef_serpent` | Reef serpent | monsters | pixel_polish_5.js `reefF` (A.POLISH.own) | pixel_polish_5.js `reefS` (A.POLISH.own) | polished | 5 |
| `kobold` | Kobold miner | people / humanoids | pixel_polish_3.js `PEOPLE.kobold` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.kobold` side (people model) (A.POLISH.own) | polished | 3 |
| `ice_wight` | Ice wight | monsters | pixel_polish_5.js `wightF` (A.POLISH.own) | pixel_polish_5.js `wightS` (A.POLISH.own) | polished | 5 |
| `giant_leech` | Giant leech | monsters | pixel_polish_5.js `leechF` (A.POLISH.own) | pixel_polish_5.js `leechS` (A.POLISH.own) | polished | 5 |
| `bog_hag` | Bog hag | people / humanoids | pixel_polish_3.js `PEOPLE.bog_hag` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.bog_hag` side (people model) (A.POLISH.own) | polished | 3 |
| `fen_ghoul` | Fen ghoul | monsters | pixel_polish_5.js `ghoulF` (A.POLISH.own) | pixel_polish_5.js `ghoulS` (A.POLISH.own) | polished | 5 |
| `ash_cultist` | Ash cultist | people / humanoids | pixel_polish_3.js `PEOPLE.ash_cultist` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.ash_cultist` side (people model) (A.POLISH.own) | polished | 3 |
| `ember_wraith` | Ember wraith | monsters | pixel_polish_5.js `emberF` (A.POLISH.own) | pixel_polish_5.js `emberS` (A.POLISH.own) | polished | 5 |
| `harpy` | Harpy | monsters | pixel_polish_5.js `harpyF` (A.POLISH.own) | pixel_polish_5.js `harpyS` (A.POLISH.own) | polished | 5 |
| `sky_pirate` | Sky pirate | people / humanoids | pixel_polish_3.js `PEOPLE.sky_pirate` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.sky_pirate` side (people model) (A.POLISH.own) | polished | 3 |
| `void_stalker` | Void stalker | monsters | pixel_polish_5.js `voidF` (A.POLISH.own) | pixel_polish_5.js `voidS` (A.POLISH.own) | polished | 5 |
| `hollow_wight` | Hollow wight | people / humanoids | pixel_polish_3.js `KNIGHTS.hollow_wight` front (people model) (A.POLISH.own) | pixel_polish_3.js `KNIGHTS.hollow_wight` side (people model) (A.POLISH.own) | polished | 3 |
| `ev_hart` | Something | big game | pixel_polish_1.js `deerFront` (A.POLISH.own) | pixel_polish_1.js `deerSide` (A.POLISH.own) | polished | 1 |

### Creatures with 64 × 64 views (taller than the hero)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `troll` | Mountain troll | people / giants | pixel_polish_3.js `trollFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_3.js `trollSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished | 3 |
| `drake` | Ember drake | mythical beasts (dragons) | pixel_creatures.js spec (dragon); other view pixel_views.js `A.ALT_VIEWS`; 64 x 64 pixel_big_fronts.js `FRONT` | pixel_creatures.js spec (dragon); other view pixel_views.js `A.ALT_VIEWS`; 64 x 64 pixel_big_beasts.js `SIDE` | needs polish | 6 |
| `golem` | Sky golem | people / giants | pixel_polish_3.js `golemFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_3.js `golemSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished | 3 |
| `wyvern` | Cloud wyvern | mythical beasts (dragons) | pixel_creatures.js spec (dragon); other view pixel_views.js `A.ALT_VIEWS`; 64 x 64 pixel_big_fronts.js `FRONT` | pixel_creatures.js spec (dragon); other view pixel_views.js `A.ALT_VIEWS`; 64 x 64 pixel_big_beasts.js `SIDE` | needs polish | 6 |
| `horror` | Abyssal horror | monsters | pixel_polish_5.js `horrorF` (A.POLISH.own); 64 x 64 the same drawing (big) | pixel_polish_5.js `horrorS` (A.POLISH.own); 64 x 64 the same drawing (big) | polished | 5 |
| `yeti` | Yeti | people / giants | pixel_polish_3.js `yetiFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_3.js `yetiSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished | 3 |
| `magma_golem` | Magma golem | people / giants | pixel_polish_3.js `golemFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_3.js `golemSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished | 3 |
| `storm_elemental` | Storm elemental | monsters | pixel_polish_5.js `stormF` (A.POLISH.own); 64 x 64 the same drawing (big) | pixel_polish_5.js `stormS` (A.POLISH.own); 64 x 64 the same drawing (big) | polished | 5 |
| `cloud_giant` | Cloud giant | people / giants | pixel_polish_3.js `giantFront` (A.POLISH.own) (and its 64 x 64 view, `big`) | pixel_polish_3.js `giantSide` (A.POLISH.own) (and its 64 x 64 view, `big`) | polished | 3 |

### Hand-drawn creatures (batch 1, Willowbrook and Mossbarrow)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `rat` | Giant rat | monsters / people (hand batch 1) | pixel_hand_1.js `rat` (own) | same | at standard | - |
| `goblin` | Goblin | monsters / people (hand batch 1) | pixel_hand_1.js `goblin` (own) | same | at standard | - |
| `wolf` | Grey wolf | monsters / people (hand batch 1) | pixel_hand_1.js `wolf` (own) | same | at standard | - |
| `scarecrow` | Haunted scarecrow | monsters / people (hand batch 1) | pixel_hand_1.js `scarecrow` (own) | same | at standard | - |
| `brambleback` | Brambleback | monsters / people (hand batch 1) | pixel_hand_1.js `brambleback` (own) | same | at standard | - |
| `lanternmoth` | Lantern moth | monsters / people (hand batch 1) | pixel_hand_1.js `lanternmoth` (own) | same | at standard | - |
| `rilljaw` | Rilljaw | monsters / people (hand batch 1) | pixel_hand_1.js `rilljaw` (own) | same | at standard | - |
| `tattercap` | Tattercap | monsters / people (hand batch 1) | pixel_hand_1.js `tattercap` (own) | same | at standard | - |
| `rootbound` | The Rootbound | monsters / people (hand batch 1) | pixel_hand_1.js `rootbound` (own) | same | at standard | - |
| `goblin_slinger` | Goblin slinger | monsters / people (hand batch 1) | pixel_hand_1.js `goblin_slinger` (own) | same | at standard | - |
| `thicket_spider` | Thicket spider | monsters / people (hand batch 1) | pixel_hand_1.js `thicket_spider` (own) | same | at standard | - |
| `goblin_hexer` | Goblin hexer | monsters / people (hand batch 1) | pixel_hand_1.js `goblin_hexer` (own) | same | at standard | - |
| `goblin_brute` | Goblin brute | monsters / people (hand batch 1) | pixel_hand_1.js `goblin_brute` (own) | same | at standard | - |
| `poacher` | Poacher | monsters / people (hand batch 1) | pixel_hand_1.js `poacher` (own) | same | at standard | - |
| `mossback_spider` | Mossback spider | monsters / people (hand batch 1) | pixel_hand_1.js `mossback_spider` (own) | same | at standard | - |
| `barrow_ghoul` | Barrow ghoul | monsters / people (hand batch 1) | pixel_hand_1.js `barrow_ghoul` (own) | same | at standard | - |
| `grave_robber` | Grave robber | monsters / people (hand batch 1) | pixel_hand_1.js `grave_robber` (own) | same | at standard | - |
| `bramble_witch` | Bramble witch | monsters / people (hand batch 1) | pixel_hand_1.js `bramble_witch` (own) | same | at standard | - |
| `dire_wolf` | Dire wolf | monsters / people (hand batch 1) | pixel_hand_1.js `dire_wolf` (own) | same | at standard | - |
| `mudling` | Mudling | monsters / people (hand batch 1) | pixel_hand_1.js `mudling` (own) | same | at standard | - |
| `goblin_raider` | Goblin raider | monsters / people (hand batch 1) | pixel_hand_1.js `goblin_raider` (own) | same | at standard | - |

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
| `tw_saltmere_3` | Pirate of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `pirate` views in the Old Lighthouse's livery (A.POLISH.own, and its 64 x 64 view) | same | polished | 3 |
| `tw_saltmere_4` | Wreckling of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `wreckling` views in the Old Lighthouse's livery (A.POLISH.own, and its 64 x 64 view) | same | polished | 3 |
| `tw_ironpeak_1` | Cairn mimic of the tower | tower floors | pixel_polish_5.js `FLOORS`: `cairnF` with Ironpeak's ice and steel (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `cairnS` with Ironpeak's ice and steel (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_ironpeak_2` | Yeti of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `yeti` views in Frostspire's livery (A.POLISH.own, and its 64 x 64 view) | same | polished | 3 |
| `tw_ironpeak_3` | Mountain troll of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `troll` views in Frostspire's livery (A.POLISH.own, and its 64 x 64 view) | same | polished | 3 |
| `tw_ironpeak_4` | Rimewing of the tower | tower floors | pixel_polish_5.js `FLOORS`: `rimeF` with Ironpeak's ice and steel (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `rimeS` with Ironpeak's ice and steel (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_gloomfen_1` | Bogsnapper of the tower | tower floors | pixel_polish_5.js `FLOORS`: `snapF` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `snapS` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_gloomfen_2` | Fen ghoul of the tower | tower floors | pixel_polish_5.js `FLOORS`: `ghoulF` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `ghoulS` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_gloomfen_3` | Fen wraith of the tower | tower floors | pixel_polish_5.js `FLOORS`: `wraithF` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `wraithS` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_gloomfen_4` | Silt marionette of the tower | tower floors | pixel_polish_5.js `FLOORS`: `siltF` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `siltS` with Gloomfen's sage, fen teal and lamp gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_emberfall_1` | Ember drake of the tower | tower floors | towers.js recolour of `drake` via pixel_creatures.js + pixel_views.js; 64 x 64: pixel_views.js atScale(2) + grain | same | needs polish | 6 |
| `tw_emberfall_2` | Ember wraith of the tower | tower floors | pixel_polish_5.js `FLOORS`: `emberF` with Emberfall's charcoal and orange (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `emberS` with Emberfall's charcoal and orange (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_emberfall_3` | Cinder knight of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `emberlord` views in the Cinder Stack's livery (A.POLISH.own, and its 64 x 64 view) | same | polished | 3 |
| `tw_emberfall_4` | Furnace mite of the tower | tower floors | pixel_polish_5.js `FLOORS`: `miteF` with Emberfall's charcoal and orange (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `miteS` with Emberfall's charcoal and orange (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_skyreach_1` | Cloud wyvern of the tower | tower floors | towers.js recolour of `wyvern` via pixel_creatures.js + pixel_views.js; 64 x 64: pixel_views.js atScale(2) + grain | same | needs polish | 6 |
| `tw_skyreach_2` | Thunderloom of the tower | tower floors | pixel_polish_5.js `FLOORS`: `thunF` with Skyreach's cream and gold (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `thunS` with Skyreach's cream and gold (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_skyreach_3` | Cloud giant of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `cloud_giant` views in the Bell Tower of the Winds's livery (A.POLISH.own, and its 64 x 64 view) | same | polished | 3 |
| `tw_skyreach_4` | Gale hermit of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `galehermit` views in the Bell Tower of the Winds's livery (A.POLISH.own, and its 64 x 64 view) | same | polished | 3 |
| `tw_hollow_1` | Abyssal horror of the tower | tower floors | pixel_polish_5.js `FLOORS`: `horrorF` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `horrorS` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_hollow_2` | Threadbare saint of the tower | tower floors | pixel_polish_5.js `FLOORS`: `saintF` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `saintS` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |
| `tw_hollow_3` | Hollow wight of the tower | tower floors | pixel_polish_3.js `FLOORS`: the `hollow_wight` views in the Hollow Spire's livery (A.POLISH.own, and its 64 x 64 view) | same | polished | 3 |
| `tw_hollow_4` | Nullbloom of the tower | tower floors | pixel_polish_5.js `FLOORS`: `nullF` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | pixel_polish_5.js `FLOORS`: `nullS` with the Hollow's violet and pale glow (A.POLISH.own, big); 64 x 64 + floorGrain | polished | 5 |

### Bosses, mini-bosses and tower bosses

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `grubnash` | Grubnash the Goblin Chief | bosses & minis | pixel_bosses.js `BIG` 64 x 64, one drawing for both views; 32 x 32 sprite pixel_creatures.js | same | at standard | - |
| `oldtusk` | Old Tusk the Boar King | bosses & minis | pixel_bosses.js `BIG` 64 x 64, one drawing for both views; 32 x 32 sprite pixel_creatures.js | same | at standard | - |
| `barnacle` | Captain Barnacle | bosses & minis | pixel_bosses.js `BIG` 64 x 64, one drawing for both views; 32 x 32 sprite pixel_creatures.js | same | at standard | - |
| `frostmaw` | Frostmaw the Ice Troll | bosses & minis | pixel_bosses.js `BIG` 64 x 64, one drawing for both views; 32 x 32 sprite pixel_creatures.js | same | at standard | - |
| `morwenna` | Morwenna the Bog Witch | bosses & minis | pixel_bosses.js `BIG` 64 x 64, one drawing for both views; 32 x 32 sprite pixel_creatures.js | same | at standard | - |
| `pyrrhax` | Pyrrhax the Ember Wyrm | bosses & minis | pixel_bosses.js `BIG` 64 x 64, one drawing for both views; 32 x 32 sprite pixel_creatures.js | same | at standard | - |
| `zephyrion` | Zephyrion the Storm Roc | bosses & minis | pixel_bosses.js `BIG` 64 x 64, one drawing for both views; 32 x 32 sprite pixel_creatures.js | same | at standard | - |
| `hollowking` | The Hollow King | bosses & minis | pixel_bosses.js `BIG` 64 x 64, one drawing for both views; 32 x 32 sprite pixel_creatures.js | same | at standard | - |
| `gnarlroot` | Gnarlroot | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `rookmother` | The Rookmother | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `brinemaw` | The Brinemaw | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `lanternjack` | Lanternjack | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `hoarfang` | Hoarfang | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `cairnwarden` | The Cairn Warden | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `bellringer` | The Drowned Bellringer | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `gallowmoth` | Gallowmoth | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `slagmaw` | Slagmaw | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `ashmatriarch` | The Ashen Matriarch | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `stormram` | The Stormcrown Ram | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `cloudbreaker` | Cloudbreaker | bosses & minis | pixel_minibosses.js 64 x 64, one drawing for both views; 32 x 32 sprite minibosses.js | same | at standard | - |
| `tw_squeak` | Old Squeak, King of Rats | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64, one drawing for both views; 32 x 32 sprite towers.js | same | at standard | - |
| `tw_greenknight` | The Green Knight | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64, one drawing for both views; 32 x 32 sprite towers.js | same | at standard | - |
| `tw_keeper` | The Keeper of the Lamp | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64, one drawing for both views; 32 x 32 sprite towers.js | same | at standard | - |
| `tw_rimebeard` | Jarl Rimebeard | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64, one drawing for both views; 32 x 32 sprite towers.js | same | at standard | - |
| `tw_abbot` | The Drowned Abbot | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64, one drawing for both views; 32 x 32 sprite towers.js | same | at standard | - |
| `tw_ashka` | Forge-Mother Ashka | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64, one drawing for both views; 32 x 32 sprite towers.js | same | at standard | - |
| `tw_bellringer` | The Last Bellringer | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64, one drawing for both views; 32 x 32 sprite towers.js | same | at standard | - |
| `tw_shadow` | The King’s Shadow | bosses & minis | pixel_bosses.js `BIG` (tower boss) 64 x 64, one drawing for both views; 32 x 32 sprite towers.js | same | at standard | - |

### Mythical beasts of Beastmastery (D.MYTHS; captured as `wild_<id>`)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `thimblefox` | Thimblefox | mythical beasts | pixel_creatures.js spec (fox); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `bellhare` | Bellhare | mythical beasts | pixel_creatures.js spec (hare); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `candletoad` | Candletoad | mythical beasts | pixel_creatures.js spec (toad); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `tideglass` | Tideglass skitter | mythical beasts | pixel_creatures.js spec (isopod); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `hearth_hare` | Hearth hare | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `cockatrice` | Cockatrice | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `prismkite` | Prism kite | mythical beasts | pixel_creatures.js spec (kite); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `will_o_wisp` | Will-o’-wisp | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `chimehorn` | Chimehorn | mythical beasts | pixel_creatures.js spec (deer); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `glassback` | Glassback | mythical beasts | pixel_creatures.js spec (armoured); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `kelpie` | Kelpie | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `moon_hare` | Moon hare | mythical beasts | pixel_roster.js spec (hare); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `moonpearl_seal` | Selkie | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `storm_pegasus` | Hippogriff | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `mirelight_stag` | Mirelight stag | mythical beasts | pixel_roster.js spec (deer); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `fire_salamander` | Ember salamander | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `nimbusgrazer` | Nimbus grazer | mythical beasts | pixel_creatures.js spec (quad); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `kirin` | Kirin | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `cinder_basilisk` | Basilisk hatchling | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `firebird` | Firebird | mythical beasts | pixel_roster.js spec (bird); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `twilight_unicorn` | Unicorn | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `griffin` | Griffin | mythical beasts | pixel_polish_0.js `griffin` front (A.POLISH.own) | pixel_polish_0.js `griffin` side (A.POLISH.own) | polished (exemplar) | 0 |
| `phoenix_hen` | Phoenix chick | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `sphinx_cub` | Sphinx cub | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `thunderbird` | Thunderbird | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `star_stag` | Star stag | mythical beasts | pixel_roster.js spec (deer); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `kraken_calf` | Kraken calf | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS`; 64 x 64 pixel_big_fronts.js `FRONT` | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS`; 64 x 64 pixel_big_beasts.js `SIDE` | needs polish | 6 |
| `sun_phoenix` | Sun phoenix | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `celestial_unicorn` | Celestial unicorn | mythical beasts | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `eclipse_roc` | Eclipse roc | mythical beasts | pixel_roster.js spec (bird); other view pixel_views.js `A.ALT_VIEWS`; 64 x 64 pixel_big_fronts.js `FRONT` | pixel_roster.js spec (bird); other view pixel_views.js `A.ALT_VIEWS`; 64 x 64 pixel_big_beasts.js `SIDE` | needs polish | 6 |

### Companions (D.PETS of their own; `wild_<id>` companions use the creature or beast drawing above)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `biscuit` | Biscuit | companions | pixel_polish_3.js `PEOPLE.biscuit` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.biscuit` side (people model) (A.POLISH.own) | polished | 3 |
| `toast` | Toast | companions | pixel_polish_2.js `toastF` (A.POLISH.own) | pixel_polish_2.js `toastS` (A.POLISH.own) | polished | 2 |
| `bubbles` | Bubbles | companions | pixel_polish_2.js `bubblesF` (A.POLISH.own) | pixel_polish_2.js `bubblesS` (A.POLISH.own) | polished | 2 |
| `acorn` | Acorn | companions | pixel_hunt.js spec (treant); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `nugget` | Nugget | companions | pixel_hunt.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `whiskers` | Smudge | companions | pixel_hunt.js spec (shadow); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `cinder` | Cinder | companions | pixel_polish_2.js `cinderF` (A.POLISH.own) | pixel_polish_2.js `cinderS` (A.POLISH.own) | polished | 2 |
| `quill` | Quill | companions | pixel_hunt.js spec (veil); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `pudding` | Pudding | companions | pixel_hunt.js spec (blob); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `gobbo` | Gobbo | companions | pixel_polish_3.js `PEOPLE.gobbo` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.gobbo` side (people model) (A.POLISH.own) | polished | 3 |
| `tusky` | Bristle | companions | pixel_hunt.js spec (mushroom); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `bill` | Barnacle Bill | companions | pixel_hunt.js spec (floater); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `frostling` | Frostling | companions | pixel_polish_3.js `PEOPLE.frostling` front (people model) (A.POLISH.own) | pixel_polish_3.js `PEOPLE.frostling` side (people model) (A.POLISH.own) | polished | 3 |
| `bogwisp` | Bogwisp | companions | pixel_polish_2.js `bogF` (A.POLISH.own) | pixel_polish_2.js `bogS` (A.POLISH.own) | polished | 2 |
| `wyrmling` | Wyrmling | companions | pixel_creatures.js spec (dragon); other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `stormchick` | Stormchick | companions | pixel_polish_2.js `stormF` (A.POLISH.own) | pixel_polish_2.js `stormS` (A.POLISH.own) | polished | 2 |
| `hollowling` | Hollowling | companions | pixel_polish_2.js `holF` (A.POLISH.own) | pixel_polish_2.js `holS` (A.POLISH.own) | polished | 2 |
| `bond_wolf` | Hearthfire chimera | companions | beastmastery_art.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `bond_boar` | Bramblekin | companions | beastmastery_art.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `bond_owl` | Duskwatch sylph | companions | beastmastery_art.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |
| `bond_bear` | Honeycomb golem | companions | beastmastery_art.js spec; other view pixel_views.js `A.ALT_VIEWS` | same | needs polish | 6 |

### Farm animals (D.ANIMALS; the hen is the chicken's drawing, the sheep the hunting sheep)

| id | name | group | front today | side today | verdict | batch |
| --- | --- | --- | --- | --- | --- | --- |
| `cow` | Cow | farm/yard | pixel_polish_1.js `cattleFront` (A.POLISH.own) | pixel_polish_1.js `cattleSide` (A.POLISH.own) | polished | 1 |
| `pig` | Pig | farm/yard | pixel_polish_1.js `pigFront` (A.POLISH.own) | pixel_polish_1.js `pigSide` (A.POLISH.own) | polished | 1 |
| `goat` | Goat | farm/yard | pixel_polish_1.js `capraFront` (A.POLISH.own) | pixel_polish_1.js `capraSide` (A.POLISH.own) | polished | 1 |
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
