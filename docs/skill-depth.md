# Skill depth

What each skill opens as it grows. The sixteen non-combat skills and the fighting skills (Melee, Ranged, Magic, Athleticism)
show it as the milestones on their perks page; a gold edge marks a decision that belongs to that skill alone. A skill has as
many milestones as it has real things to open, never padded to a round number (owner, 25 Dec 2026). Defence and Health are
attributes with no depth of their own.

The step tables at the end ("Every skill's steps") are generated from the game's data by
`node scripts/document-depth.cjs` (no build or browser needed); `tests/skill-depth-doc.cjs` fails when they are out of
date. Everything above them is written by hand.

## The layers

- **Ways of working** (`D.DEPTH_METHODS`, `S.depth.method`; owner, 25 Dec 2026: 48 became 28): the fourteen gathering and
  making skills have Standard and two others each, always the same shape. The *goods* way gives 20% more of what the work
  gives (10% at a bench, where goods are money), counted exactly (`goodsWay`: doubles and lucky pieces included, the
  fraction rolled). The *finds* way turns rare finds up twice as often (at a bench, the perfect piece). Both earn 10% less
  XP, so Standard is always the quickest to level. Nothing changes speed or the double chance. The practice yards,
  Beastmastery and Scholarship have none.
- **The lucky extra** (`DQ.luckChance`, `lucky`): one go in twenty gives three more of the same and half the XP again (a lift: its
  coins three times over); at a bench one in sixty gives three more and the XP again. From level 1. It took the place of
  flourishes, fine and prize goods, the masterwork roll and spot events. In the game's words: a specimen, a flawless log, a
  perfect lift, a trophy, a perfect plate... "Masterwork" now means a weapon's finish and nothing else.
- **A spot's own weather or hour**: one per spot, from its id (deterministic; `DQ.townWeather`, `DQ.townLight`). It matters to
  the legend and nothing else, and the line on the page says so ("Legend turns up: Dawn"). Weather off in Settings means
  always clear; Always daytime means always day; the tooltip says so. Seasons stay visual.
- **The heaviest** fish and crop of each kind (`S.depth.best[key].kg`) is on its field guide page.
- **Commissions**: one order per skill from a townsperson you have met (`DQ.folkMet`), chosen without dice from what
  you can make or gather now; Fighting styles get bounties counted from `S.beast.kills`; Thieving, Scholarship and
  Beastmastery count actions. Paid atomically (rolled back if the save fails); swapping waits 5 minutes of play.
- **Rare finds**: every fishing spot, tree, rock, thieving mark, hunting animal, crop, voyage and survey has its own
  curio (`rare_<kind>_<id>`, 1 in 2,000 an action, twice that with the finds way and twice again at 99), drawn from the
  spot's own picture in a new material. The museum's **Lucky finds** wing takes them (Donate in the item detail).
- **Legends**: one per skill that has the step, 1 in 2,000 a try and certain within 2,500 tries (the count shows on
  its chip), only with that skill's named method in the spot's own weather or hour; found once.
- **By-products** (spots from level 50, 5%): fish oil (Cooking: pressed fish-oil bait), resin (Enchanting: resin rune
  wash), sap (Herbalism: sap-sweetened draught), ore dust (Smithing: sintered iron bar), sinew (Crafting: sinew string).
- **At 99**: rare finds and the legend turn up twice as often wherever you work (`finds99`; it took the place of naming one spot
  your own, 25 Dec 2026).

Nothing in this file runs in a forecast (`DQ.forecasting`). Evidence: `node scripts/sim-economy.cjs 24` loads it
(`NO_DEPTH=1` to compare); tests in `tests/depth.cjs` and
`tests/lucky-extra.cjs`.

## Stage 2, batch 1: the gathering skills' own systems (30 Nov 2026)

`js/depth_gather.js` builds the systems behind steps stage 1 already named (a step's `sys`, `DQ.depthSys`; reworded
only to say what they now do). Each shows on its skill's band (`UI.depthBlock`) once its step opens, as a small picture
with a few words and the detail in its tooltip; the long goals show a dim locked card from ten levels before.

- **Fishing, bait each fish prefers** (replaces the generic live-bait method): cut bait (Cooking, minnows), bread
  paste (Cooking, bread), feathered fly (Crafting, feather and string), ten a batch, and the existing fish-oil bait.
  Each fish prefers one (`n.bait`, from its id). Its favourite: chance of a double catch +10% and chance of finding a
  rare ×1.5; any other bait +3%; no bait, fishing as usual. One bait a catch; the verdict comes after the roll and is
  kept in `S.depth.baitKnown`, shown ♥ ✗ ? on the bait choice, the fish cards and the tooltip. One bait known: a
  toggle; two or more: the labelled Bait dropdown with held counts.
- **Fishing 30, pots**: a fish pot (Crafting: hazel logs and string, or coppice poles and string) is set at one of
  eight small-fish and shellfish spots, up to three; each fills with a catch every 10 minutes of game time, up to 6,
  while you are away too (`S.depth.pots`). Collect from the Fishing band (the fish and half the Fishing XP of catching
  them); an empty pot lifts back into the pack. Saves atomically; nothing in a forecast.
- **Woodcutting 30, coppice poles**: coppicing cuts a pole on half its swings; poles make fish pots and pole-frame
  traps (two wooden traps).
- **Woodcutting 80 and Mining 80, an ancient tree and a deep shaft**: your best spot (the highest you can work) has a
  long goal of about three hours of swings (1,200 to 6,000, `D.LONG_HOURS`), counted a swing at a time at that spot,
  away too, kept in `S.depth.long` across sessions. Finishing gives about 6% of its swings in that spot's item plus
  by-products (resin and sap, or ore dust), an heirloom the first time (Ancient ring slab, Lamp from the deep: the
  museum's Lucky finds wing takes them), a record (times done, biggest size), and a bigger one (a quarter more swings).
- **Thieving 40, notoriety**: each town remembers when you are caught there (+1, up to 10); it
  cools a point every 4 minutes of game time, away too, and lowers success at that town's marks by 1.5% a point. A
  wanted poster with five pips shows for the chosen mark's town; marks in another town don't know you.
- **Thieving's jobs** (12 Dec 2026): the fence and the cased heists are gone. Burglary (from 6) and Heists (from 15)
  are menus of their own on the Thieving page. A burglary is a building worked room by room, each room paying its share;
  a heist is one lock whose tumblers are learned one try at a time and kept, the kit spent when it opens, quicker and
  surer once the combination is known (`js/thieving_jobs.js`, `js/thieving_scene.js`, AGENTS.md).
- **Farming 50, cross-breeding**: harvesting a crop while a different crop beside it (the plot before or after) is at
  least half grown can, one time in four, give a hybrid seed: Butterspud (potato × pumpkin, Farming 53), Rosehead
  cabbage (cabbage × strawberry, 57) and Honeyberry (strawberry × goldleaf, 61). Each is a real crop with its seed,
  growth stages, a rare find, a field-guide entry and a Cooking recipe; a hybrid harvest gives a seed back half the
  time. Never sold in shops, never named before it is found.
- **Farming 60, livestock lines**: every 40 produce collected, an animal raises young that take its place: the
  generation counts up and the line carries one trait (rolled with the first young, inherited after): productive (one
  extra produce a collection), hardy (a quarter less feed) or calm (produce 15% faster). Shown on the pen.

New items each have code-drawn art (`tests/art-pixel.cjs`) and a use (`D.DEPTH_USES` for bait and pots; `tests/item-uses.cjs`). Checks: `tests/depth-2a.cjs`.

## Stage 2, batch 2: making skills (30 Nov 2026)

- **Cooking 30–31:** Watchman’s supper and Angler’s lunch. Each combines a cooked fish with bread and grants one
  20-minute benefit. Only one travel meal is active at a time. Eat it from the backpack before a fight or fishing trip.
- **Smithing 40–41:** Batch work opens at 40. At 41, Shared-heat steel makes three bars from three iron ore and four coal. Save two coal by using a
  slower batch, or keep the ordinary single-bar recipe for a quick job.
- **Crafting 30:** Matching gem rings and amulets bring out a gem-specific bonus, shown in the item tooltip.
  Match the set to your build or keep mixing pieces for their separate effects.
- **Carpentry 20:** The one-time shallow-water refit uses birch, bronze and string and cuts base voyage time by 15%
  for every route that only requires a rowboat. It leaves deep-water routes and all boat requirements as they were.
- **Herbalism 30:** Goodtrail decoction combines trail scent and calming draught for 20 minutes of reduced field-trap
  breakage and stronger deliberate companion training. It uses the existing buff clock.
- **Recipe registration:** The existing depth recipes now appear in normal skill lists as well as item routes.

## Stage 2 systems open one at a time (13 Dec 2026)

Owner, review group 22 C7: each system opens with a short guided first use in a giver's voice, and the next waits
until the one before it has been used once. `js/depth_stages.js`, `tests/depth-stages.cjs`.

- **The systems** of a skill are its `sys` and signature steps, in level order (`D.DEPTH_SYSTEMS`). Their levels are
  unchanged (the 11 Dec pace rule: levels, perks and level-up lines stay; only systems wait).

| Skill | Systems in order (level) | First use |
| --- | --- | --- |
| Fishing | Bait (10), Fish pots (30) | a catch with bait laid; a pot set |
| Woodcutting | The ancient tree (80) | a swing that notches it |
| Mining | The deep shaft (80) | a swing that digs it |
| Thieving | Reading the mark (10), Notoriety (40) | any lift; being caught |
| Farming | Rich soil (10), Cross-breeding (50), Livestock lines (60) | a compost; a harvest beside a crossing crop; a collection |
| Cooking | Herb seasoning (10), Travel meals (30) | picking Herbs; cooking a travel meal |
| Smithing | Shared-heat steel (40) | one batch |
| Crafting | Jewellery sets (30) | wearing a matching ring and amulet |
| Carpentry | Shallow-water refit (20) | building it |
| Herbalism | Goodtrail decoction (30) | one brew |

- **States** (`DQ.depthSysState`): locked (level not reached), next (level reached, the one before unused), open
  (usable, not used yet), used. `DQ.depthSys` answers with the staging, so every system's own gate follows it, and a
  system's recipes wait through `DQ.recipeGate` ("Pick herb seasoning once first").
- **First uses** are saved in `S.depth.used[id]`, marked by hooks on the real actions (`DQ.depthUse`); never in a
  forecast, and time away counts only what ran there (a system that is not open never runs).
- **The guide**: an open, unused system shows one panel on its skill page above the choices: the giver's face (the
  skill's townsfolk, met ones first, `D.DEPTH_CFG[skill].givers`), "New: <name>", one line in their voice and, for a
  recipe, a button to it; the waiting system is named under it ("Next up: Fish pots · Fish with bait once to open
  it"). Using it opens the next one with an unlock moment (`sysopen:<skill>:<id>`) carrying the next guide's line; a
  level that reaches an open system is that system's moment, one that reaches a waiting system is an ordinary level note.
- **Older saves** without `S.depth.used` are seeded on load (`DQ.depthSeedUsed`): every system below the highest one
  reached counts as used, and the highest too when the save shows it was (pots out, a hybrid seed found ...), so
  nothing that was open closes.

## Stage 2: what was planned, and where it stands (checked against the code, 13 Dec 2026)

Built since this list was first written:

- Scholarship leads (`js/study_leads.js`); Exploration's map, with three places to find round
  every town, ruins put to a use and three long walks (`js/charts.js`, `js/ruins.js`); champions, one named elite per town (`js/champions.js`).
- Enchanting's own effects: gear inscriptions, Homeward and Merchant's ward (`js/gear_inscriptions.js`).
- Herbalism potions that grow with Herbalism level: a brew made above its unlock level is up to 10% stronger
  (`js/brew_strength.js`).
- Alloying: shared-heat steel (Smithing 40, `js/depth_make.js`).
- Ships built part by part on the ship screen, each hull opening further voyages, with loot, explore and trade
  orders (`js/shipyard.js`).
- Breeding on the farm: livestock lines (Farming 60, `js/depth_gather.js`); beast jobs (Beastmastery 60 orders).
- Fittings in the cottage, each a permanent bonus (`D.ROOMS`, `js/decor.js`); one refit (Carpentry 20).

Still to build (nothing in the code yet): hunting trails kept across sessions; seasoning beyond herbs and pepper, preserves that keep, town menus and feasts for restorations; reforging and
named smithed pieces; trinket charges and heirlooms that grow; more refits, wagons and lifts; elixirs as a kind of their
own; disenchanting and item bonds; Scholarship translations, lectures and legend maps; lost islands; hidden
paths that shorten travel between towns; combos.

Dropped by later owner rules, not to be built: stances (folded into Pace, 4 Dec 2026), attack-type choices (one hit
per tier whatever the weapon, 4 Dec 2026) and Health's own milestones (Defence and Health are attributes with no depth;
second wind is automatic from Health 20, `D.SECOND_WIND`; last stand exists only as one named armour's signature).

## Each skill's own pieces (owner: "every skill's new additions to feel unique to the skill")

The shared layers carry each craft's own names, pictures and words, and five skills have mechanics of their own:

- **Fishing**: every catch is weighed (a size from the fish's level, more for a specimen); your heaviest is on that fish's
  field guide page. Each fish likes one bait; pots.
- **Mining**: a deep shaft, dug a swing at a time.
- **Thieving**: from the first job, each mark's alertness rises with every lift there (−1.5% success a point, up to 10) and cools off at a
  point every 30 seconds of play while you work another mark (an eye and five pips; an exact count at level 10).
- **Farming**: each plot keeps its own soil (0 to 1 initially, up to 3 from Farming 10). Compost from two burnt dishes or an old bone enriches the poorest
  plot; rich soil gives one extra crop a level at harvest and wears by one. Prize vegetables are weighed like fish.
- **Cooking**: seasoning is its own choice beside the method: herbs (the food you eat heals 3% more, cooking 10%
  slower, from Cooking 10) or pepper (Cooking XP +8%, one ground pepper a dish from the farm's Processing tab; with none held the dish cooks plain).

Each spot's rare thing is themed: a golden fish, a petrified tree heart, a starlit geode, a mark's lost cameo, a golden
trophy head, a golden vegetable, a pearled sea treasure, a fossil.

## Every skill's steps

<!-- Generated by scripts/document-depth.cjs from D.DEPTH and D.DEPTH_REWARDS. Do not edit by hand: change the data
     and run the script. tests/skill-depth-doc.cjs fails when this section is out of date. -->

Defence and Health are attributes and have no steps of their own (AGENTS.md, Defence and Health are attributes).

### Fishing

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Find each fish’s bait | Skill decision | Every fish likes one bait best. Try them all, and each fish keeps the one you settle on. |
| 30 | Nets | Shared | 20% more fish, but 10% less XP. |
| 30 | Set pots for later | Skill decision | Put three pots in the shallows. They fill while you do something else. |
| 60 | Pot in the weed beds | Skill decision | Shellfish live in the weed. A pot there takes longer to fill, and it’s worth more. |
| 70 | Big orders | Shared | Some of the notes that ask for fish now ask for three times as many, and pay for it. |
| 80 | Harpoon | Shared | Rare finds twice as often, but 10% less XP. |
| 85 | Leave a pot out overnight | Skill decision | Deep water has the big fish in it. A pot takes eight hours to fill. |
| 90 | Legendary fish | Shared | Throwing the harpoon in a fish’s own weather or hour can turn up a legendary find, certain within 2,500 tries. |
| 99 | You know the water | Shared | Rare finds and the legend turn up twice as often, wherever you fish. |

Reward checkpoints in unlock order: 10 More bait choices · 30 Nets · 60 Pots in the weed beds · 60 Fish oil · 70 Big orders · 80 Harpoon · 85 Pots in deep water · 90 Legendary fish · 99 You know the water.

### Woodcutting

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 30 | Coppicing | Shared | 20% more logs and a pole with every other swing, but 10% less XP. |
| 30 | Poles for pots | Skill decision | Four poles and two string make a fish pot at Crafting 30. |
| 30 | Poles for traps | Skill decision | Three poles and a string make two wooden traps at Crafting 33. |
| 50 | Your grove | Shared | Three places to plant beside a very old oak. Fell each tree, coppice it or leave it standing. |
| 65 | Two more places in the grove | Shared | Your grove has room for five trees. |
| 70 | Big orders | Shared | Some of the notes that ask for logs now ask for three times as many, and pay for it. |
| 80 | Old-growth felling | Shared | Rare finds twice as often, but 10% less XP. |
| 80 | Start on the old oak | Skill decision | It’s hours of work and a big haul, and while it’s standing the trees beside it grow faster. Your choice. |
| 90 | Heartwood | Shared | Felling old growth in a tree’s own weather or hour can turn up a legendary find, certain within 2,500 tries. |
| 99 | You know the woods | Shared | Rare finds and the legend turn up twice as often, whatever you cut. |

Reward checkpoints in unlock order: 30 Coppicing · 50 Your grove · 50 Tapping: resin and sap · 65 Two more places in the grove · 70 Big orders · 80 Old-growth felling · 80 The old oak · 90 Heartwood · 99 You know the woods.

### Mining

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 30 | Prospecting | Shared | Rare finds twice as often, but 10% less XP. |
| 50 | Your mine | Shared | A shaft of your own. Every rock you mine digs it deeper, and you say what each floor is for. |
| 65 | Deeper | Shared | Your shaft can go down to six floors. |
| 70 | Big orders | Shared | Some of the notes that ask for ore now ask for three times as much, and pay for it. |
| 80 | Ore dust | Shared | Rocks from level 50 sometimes give ore dust, which smelts into iron. |
| 80 | Dig to the bottom | Skill decision | Your shaft can go all the way down now, eight floors, and each one’s for something. |
| 90 | Meteorites | Shared | Prospecting at a rock’s own hour can turn up a legendary find, certain within 2,500 tries. |
| 99 | You know the rock | Shared | Rare finds and the legend turn up twice as often, wherever you dig. |

Reward checkpoints in unlock order: 30 Prospecting · 50 Your mine · 50 Shoring · 65 Deeper · 70 Big orders · 80 Ore dust · 80 The bottom of the mine · 90 Meteorites · 99 You know the rock.

### Thieving

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Read a wary mark | Skill decision | Marks get wary as you lift. Move on to another while this one calms down. |
| 40 | Your round | Shared | Pick three marks and go round them. You move on when one gets wary, and by the time you’re back their purses have filled up again. |
| 60 | Distractions | Shared | 20% more coins, but 10% less XP. |
| 60 | Take on a fourth mark | Skill decision | The more marks on your round, the longer each has to forget you. There’s room for a fifth at level 80. |
| 70 | Big orders | Shared | Some of the notes that ask for picked pockets now ask for three times as many, and pay for it. |
| 80 | Disguises | Shared | Rare finds twice as often, but 10% less XP. |
| 90 | Grand heist | Shared | Stealing in disguise, at a mark’s own weather or hour, can turn up a legendary find, certain within 2,500 tries. |
| 99 | You know every pocket | Shared | Rare finds and the legend turn up twice as often, whoever you steal from. |

Reward checkpoints in unlock order: 10 Read the mark · 40 Your round · 60 Distractions · 60 A fourth mark · 70 Big orders · 80 Disguises · 80 A fifth mark · 90 Grand heist · 99 You know every pocket.

### Farming

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Feed a tired plot | Skill decision | Dig in compost: two burnt dishes or an old bone. Richer soil, more crops. |
| 25 | Churn your own butter | Skill decision | Two milk make one butter, for shortbread. The bench has something new at 45, 68 and 88 too. |
| 30 | Crop rotation | Shared | Rare finds twice as often, but 10% less XP. |
| 50 | Pair neighbouring crops | Skill decision | Plant different crops side by side for a chance at hybrid seed. |
| 60 | Pick which young to keep | Skill decision | Your animals raise two young at a time. Keep the one with the trait you want. |
| 70 | Big orders | Shared | Some of the notes that ask for crops now ask for three times as many, and pay for it. |
| 80 | Glass cloches | Shared | 20% more crops, but 10% less XP. |
| 90 | Heirloom seeds | Shared | With crop rotation, harvesting a crop in its own weather or hour can turn up a legendary find, certain within 2,500 tries. |
| 99 | You know your soil | Shared | Rare finds and the legend turn up twice as often, whatever you harvest. |

Reward checkpoints in unlock order: 10 Richer soil · 30 Crop rotation · 50 Cross-breeding · 60 Livestock lines · 70 Big orders · 80 Glass cloches · 90 Heirloom seeds · 99 You know your soil.

### Hunting

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Test a lure | Skill decision | Lay a lure for an animal. Its card remembers whether it liked it. |
| 1 | Act on the verdict | Skill decision | Use the lure it liked again, or try another if it didn’t. |
| 10 | Fresh trail | Shared | 20% more drops, but 10% less XP. |
| 30 | Blinds | Shared | Rare finds twice as often, but 10% less XP. |
| 50 | The herd | Shared | A big herd on the move. Field traps bring back twice as much wherever the herd is, and your lures choose where it goes next. |
| 60 | Sinew | Shared | Animals from level 50 sometimes give sinew, which Crafting twists into string. |
| 70 | Big orders | Shared | Some of the notes that ask for game now ask for three times as much, and pay for it. |
| 80 | Legendary animals | Shared | Hunting from a blind, in an animal’s own weather or hour, can turn up a legendary find, certain within 2,500 tries. |
| 99 | You know the ground | Shared | Rare finds and the legend turn up twice as often, whatever you hunt. |

Reward checkpoints in unlock order: 10 Fresh trail · 30 Blinds · 50 The herd · 60 Sinew · 70 Big orders · 80 Legendary animals · 99 You know the ground.

### Cooking

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Season for practice | Skill decision | Pepper: more XP for one ground pepper a dish. Plain: neither. |
| 10 | Season for healing | Skill decision | Herbs: the food heals more, but takes longer to cook. |
| 30 | Slow simmer | Shared | Perfect plates twice as often, but 10% less XP. |
| 30 | Pack a travel meal | Skill decision | Cook a meal for the road. Only one travel meal works at a time. |
| 40 | Preserves | Shared | 10% more food, but 10% less XP. |
| 60 | A pie for the window | Shared | Chef Piers wants a pie for his window in Saltmere, in the shape of something. You pick the shape and keep the recipe. |
| 60 | Pick a shape for it | Skill decision | Three pies to choose from. You can bake the other two later and swap which one is in the window. |
| 70 | Big orders | Shared | Some of the notes that ask for dishes now ask for three times as many, and pay for it. |
| 75 | A midwinter cake | Shared | Dagna wants a cake for midwinter in Cold Edge. You pick the shape and keep the recipe. |
| 90 | The long table | Shared | Hester wants something for the long table at the Hollow Crown. You pick what it is and keep the recipe. |

Reward checkpoints in unlock order: 10 Herb seasoning · 30 Slow simmer · 40 Preserves · 60 A pie for the window · 70 Big orders · 75 A midwinter cake · 90 The long table · 90 Letter recipes.

### Smithing

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 20 | Tempering | Shared | Flawless pieces twice as often, but 10% less XP. |
| 40 | Batch work | Shared | Batch work: 10% more pieces, but 10% less XP. |
| 41 | Share a furnace heat | Skill decision | Three iron ore and four coal make three steel bars in one heat. |
| 41 | Count your coal | Skill decision | One shared heat saves two coal. Smelt singly when you only need one bar. |
| 60 | Two empty hooks | Shared | Quartermaster Bax has two hooks on Smeltham’s wall and nothing to hang on them. You pick what goes up, and keep one. |
| 60 | Pick what goes up | Skill decision | A sword, an axe or a flail. You can make the other two later and swap which one is on the wall. |
| 75 | A weathervane | Shared | Elder Peg wants a weathervane for the church in Withy Green. You pick what’s on it, and keep one. |
| 90 | A crown | Shared | The Last Herald wants a crown to stand in front of the castle. You pick the sort, and keep one. |

Reward checkpoints in unlock order: 20 Tempering · 40 Batch work · 60 Two empty hooks · 60 Big orders · 75 A weathervane · 90 A crown · 90 A legendary piece.

### Crafting

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Careful stitching | Shared | Flawless pieces twice as often, but 10% less XP. |
| 30 | Quick work | Shared | 10% more pieces, but 10% less XP. |
| 30 | Start a gem set | Skill decision | Pick the gemstone for the style bonus you want. |
| 30 | Match the second piece | Skill decision | Wear a ring and an amulet of the same gem and the bonus switches on. |
| 60 | A hat for the scarecrow | Shared | Mossbarrow’s scarecrow has nothing on his head. You pick the hat, and make one for yourself. |
| 60 | Pick a hat for him | Skill decision | Three hats to choose from. You can make the other two later and swap which one he’s wearing. |
| 75 | A coat for the figurehead | Shared | The carved lady by Mucklefen’s ferry has no coat. You pick one, and make a second for yourself. |
| 90 | A cloak for the stone monk | Shared | He has stood at the top of the steps in Highstairs since he was carved. You pick the cloak, and make a second for yourself. |

Reward checkpoints in unlock order: 10 Careful stitching · 30 Quick work · 60 A hat for the scarecrow · 60 Big orders · 75 A coat for the figurehead · 90 A cloak for the stone monk · 90 Relic restoring.

### Carpentry

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Seasoned wood | Shared | Flawless jobs twice as often, but 10% less XP. |
| 20 | Fit the skiff once | Skill decision | Eight birch logs, three bronze bars and four string. It’s kept for good, and every skiff voyage is 15% shorter. |
| 20 | Skiff or bigger ship | Skill decision | The refit only helps the skiff. A bigger ship may still be quicker. |
| 40 | Rough sawing | Shared | 10% more pieces, but 10% less XP. |
| 60 | Big orders | Shared | Some of the notes that ask for planks now ask for three times as many, and pay for it. |
| 70 | Joinery in Highstairs | Shared | Work for all six buildings in Highstairs, in magic planks. |
| 90 | A figurehead | Shared | Working seasoned wood in a job’s own weather or hour can turn up a legendary find, certain within 2,500 tries. |

Reward checkpoints in unlock order: 10 Seasoned wood · 20 Shallow-water refit · 40 Rough sawing · 60 Big orders · 70 Joinery in Highstairs · 90 A figurehead.

### Herbalism

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Stronger with practice | Skill decision | A brew grows stronger with your level. The batch shows how strong before you start. |
| 10 | Cold steep | Shared | Perfect brews twice as often, but 10% less XP. |
| 30 | Blend Goodtrail | Skill decision | Trail scent blend and calming draught in one bottle: safer traps and better training. |
| 45 | Fill your flask | Skill decision | Put two brews in it and you sip them while you work, away too. Each is half as strong and lasts twice as long. |
| 50 | Distilling | Shared | 10% more brews, but 10% less XP. |
| 60 | Big orders | Shared | Some of the notes that ask for brews now ask for three times as many, and pay for it. |
| 75 | Fill the third neck | Skill decision | Three brews at once. Pick ones that suit the same job, or one for each job you do. |
| 90 | Panacea | Shared | Cold steeping a blend in its own weather or hour can turn up a legendary find, certain within 2,500 tries. |
| 99 | Full strength | Skill decision | Anything you brew now is 10% stronger than at the recipe’s first level. |

Reward checkpoints in unlock order: 10 Cold steep · 30 Goodtrail · 45 Your flask · 50 Distilling · 60 Big orders · 75 A third neck · 90 Panacea.

### Enchanting

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Inscribe a piece | Skill decision | Pick the exact piece you wear. The inscription stays on that one. |
| 1 | Send it home | Skill decision | Homeward: that piece goes to the bank when you take it off. |
| 1 | Protect a keeper | Skill decision | Merchant’s ward: Sell all leaves it alone. Each inscription costs five runes and a sapphire. |
| 20 | Slow inking | Shared | Flawless workings twice as often, but 10% less XP. |
| 50 | Rune burning | Shared | 10% more pieces, but 10% less XP. |
| 60 | Big orders | Shared | Some of the notes that ask for shards or gems now ask for three times as many, and pay for it. |
| 80 | First enchanter’s sigil | Shared | Slow inking in a working’s own weather or hour can turn up a legendary find, certain within 2,500 tries. |
| 90 | Starmetal infusions | Shared | Starmetal gear, one piece a level from 90. |

Reward checkpoints in unlock order: 20 Slow inking · 50 Rune burning · 60 Big orders · 80 First enchanter’s sigil · 90 Starmetal infusions.

### Scholarship

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Read the name in the margin | Skill decision | Finish Pond provisions and Mabel has something to tell you. |
| 1 | Follow the torn sketch | Skill decision | Finish Goblin counter sketches and Orrin wants a word. |
| 20 | Second study slot | Shared | Two studies at once, and Tier III. |
| 40 | Treatises on towns | Shared | Write a book about a town, and any shop will sell you its local supplies. |
| 60 | Write about its creatures | Skill decision | Then say which drop you’re after when you track one: that one twice as often, the rest half as often. |
| 80 | Treatises on materials | Shared | Write a book about a material and you get a new way to work it: old armour back into bars, seeds out of your own crops. |
| 90 | Treatises on gems and seeds | Shared | Two more books on materials: splitting gems, and saving seed. |
| 99 | A book about yourself | Shared | One more book, and a title to go with it. |

Reward checkpoints in unlock order: 10 Tier II studies · 20 Second study slot · 30 Tier IV studies · 40 Treatises on towns · 50 Four more towns · 60 Big orders · 80 Treatises on materials · 90 Treatises on gems and seeds · 99 A book about yourself.

### Sailing

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Build the skiff | Skill decision | Fit the hull, oars and rigging as materials arrive. |
| 1 | Choose a voyage | Skill decision | Pick an island. Your ship goes there and back until you stop her. |
| 20 | Outfit a second ship | Skill decision | An iron-fitted Cog reaches the next waters. Start its hull as soon as you have materials. |
| 20 | Cargo runs | Shared | 20% more cargo, but 10% less XP. |
| 25 | The fleet | Skill decision | Every ship you’ve built and aren’t sailing yourself gets a route of her own, and brings home goods or coins. |
| 60 | Big orders | Shared | Some of the notes that ask for voyages now ask for three times as many, and pay for it. |
| 72 | Masts in the water | Skill decision | There’s a wreck past Coral Reach. Every trip you sail helps haul her up, and then she’s your sixth ship. |
| 80 | Sail by the stars | Shared | Rare finds twice as often, but 10% less XP. |
| 90 | Ghost ship | Shared | Sailing by the stars in an island’s own weather or hour can turn up a legendary find, certain within 2,500 tries. |
| 99 | You know the sea | Shared | Rare finds and the legend turn up twice as often, wherever you sail. |

Reward checkpoints in unlock order: 20 Cargo runs · 25 The fleet · 60 Big orders · 72 Masts in the water · 80 Sail by the stars · 90 Ghost ship · 99 You know the sea.

### Exploration

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Chart a town | Skill decision | Chart Withy Green, then go for walks there and bring things home. |
| 1 | Say what you’re looking for | Skill decision | A quicker way, something else to carry or an old ruin. Find them all and they’re on the map for good. |
| 10 | Rebuild a ruin | Shared | A ruin you’ve found can be a lookout, a garden or a market stall, and it helps the towns either side. |
| 30 | Digs | Shared | Rare finds twice as often, but 10% less XP. |
| 70 | The coast path | Shared | A long walk through Withy Green, Mossbarrow and Saltmere, with something from each and one great landmark. |
| 80 | The mountain pass | Shared | Cold Edge, Mucklefen and Smeltham in one walk, and a landmark a hundred feet long. |
| 90 | Walk the high road | Skill decision | Highstairs to the Hollow Crown along the tops, with the last great landmark at the end. |
| 99 | Your name on the map | Shared | Lookouts double rare finds, gardens grow twice as much and a stall’s walks double up 10% more often. |

Reward checkpoints in unlock order: 10 Rebuild a ruin · 30 Digs · 45 Smeltham · 50 Hidden paths · 60 Big orders · 70 The coast path · 80 The mountain pass · 90 Buried by the road · 99 Your name on the map.

### Beastmastery

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Learn the tricks | Skill decision | Every companion has a trick. Its card says what. |
| 1 | Match a trick to the job | Skill decision | Take the one whose trick helps what you’re about to do. |
| 17 | The crag | Shared | A home for winged beasts, up in the snow above Cold Edge. |
| 24 | The warm pools | Shared | A home for spirits, who like their water hot. |
| 27 | The meadow | Shared | A home for hoofed beasts, with a stream through it. |
| 40 | Two go out | Shared | Two beasts from every home go out and find things for you, and skilled beasts can be caught. |
| 57 | The den | Shared | A home for fierce beasts, in the Hollow King’s old kennels. |
| 60 | Big orders | Shared | Some of the notes that ask for goes at a wild beast now ask for three times as many, and pay for it. |
| 70 | Three go out | Shared | Three beasts from every home go out for you. |
| 75 | Choose a second companion | Skill decision | A second companion’s trick counts too. Pick two that suit the work. |
| 80 | Master beasts | Shared | Master beasts can be caught. |

Reward checkpoints in unlock order: 17 The crag · 24 The warm pools · 27 The meadow · 40 Two go out · 57 The den · 60 Big orders · 70 Three go out · 80 Master beasts.

### Athleticism

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Pick a course | Skill decision | The Bags build Speed, the Pendulum builds Dodge and the Haul builds Recovery. |
| 5 | Bring up the laggard | Skill decision | A tenth of every lap also goes to your lowest stat. |
| 15 | Second stations | Shared | The sand bag, the pine log and the river stone. |
| 15 | Train for the next boss | Skill decision | Dodge helps most against a boss with a big special, and Speed in a long fight. |
| 22 | Races | Shared | People turn up to race you at a station of their own, and build you a piece of a gauntlet if you win. Fletcher Sibbie’s first. |
| 30 | Third stations | Shared | The leather bag, the oak log and the millstone. |
| 37 | Dob’s race | Shared | A hundred hauls of the millstone against Dob, for some iron bars to swing on. |
| 45 | Fourth stations | Shared | The twin bags, the twin logs and the old anvil. |
| 52 | Corwen’s race | Shared | A hundred laps under the twin logs against Corwen, for a balance beam. |
| 60 | Fifth stations | Shared | The chain bag, the iron-shod ram and the cracked bell. |
| 70 | Aldous’s race | Shared | A hundred hauls of the cracked bell against Brother Aldous, for some of the monastery’s steps. |
| 80 | Runed stations | Shared | The runed bag, the runed ram and the runed block. |
| 85 | The full gauntlet | Shared | All four pieces in one go. Every lap trains Speed, Dodge and Recovery together. |
| 92 | The goat | Shared | Forty laps of the full gauntlet against the goat that once did it in under two minutes. |

Reward checkpoints in unlock order: 15 Second stations · 22 Races · 30 Third stations · 37 Dob’s race · 45 Fourth stations · 52 Corwen’s race · 60 Fifth stations · 70 Aldous’s race · 80 Runed stations · 85 The full gauntlet · 92 The goat.

### Melee

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 20 | Climb the duelling circuit | Skill decision | Warm up at the yard, then duel for rank. The page shows your chance before you enter. |
| 30 | Heavy Swing | Shared | +14% damage, −12% accuracy. |
| 40 | Choose Feint or Power Strike | Skill decision | Rank 2 of the circuit teaches Feint. Both act on every 4th attack, so decide which earns the slot. |
| 50 | Guard Breaker | Shared | +15% accuracy, −10% damage. |
| 60 | Bounties | Shared | A bounty from someone you know: defeat a number of one creature. |
| 70 | Cleave | Shared | A new ability. Every 5th attack: hits twice. |
| 80 | Look for the champion’s wrap | Skill decision | Every win with a melee weapon is a 0.05% chance of a legendary find, yours by 2,500 wins. |
| 90 | Bloodlust | Shared | A new ability and the Master’s Form art. |

Reward checkpoints in unlock order: 30 Heavy Swing · 40 Bleeding Edge · 50 Guard Breaker · 60 Bounties · 70 Cleave · 80 Battle Rhythm · 90 Bloodlust.

### Ranged

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 20 | Shoot for rank | Skill decision | Warm up at the range, then loose twelve arrows at the mark. Seven in the gold takes the rank. |
| 30 | Keep Distance | Shared | A new ability. Ordinary blows: damage taken −30% (bosses −15%). |
| 40 | Open with Steady Aim | Skill decision | Rank 2 of the match teaches it: your first shot of a fight cannot miss and hits twice as hard. |
| 50 | Magic bows | Shared | Magic shortbows and runite arrows. |
| 60 | Bounties | Shared | A bounty from someone you know: defeat a number of one creature. |
| 70 | Volley | Shared | A new ability. Every 4th shot: hits twice. |
| 80 | Look for the arrow that came back | Skill decision | Every win with a bow, crossbow or knives is a 0.05% chance of a legendary find, yours by 2,500 wins. |
| 90 | Deadeye | Shared | A new ability and the Starshot art. |

Reward checkpoints in unlock order: 30 Keep Distance · 40 Yew bows · 50 Magic bows · 60 Bounties · 70 Volley · 80 Heavy Draw · 90 Deadeye.

### Magic

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Ready a spell beside any weapon | Skill decision | Pick one spell you know on the Combat page. It casts by itself for runes, whatever you hold. |
| 10 | Quartz runes | Shared | Oak staves and the quartz rune batch. |
| 20 | Sit the examination | Skill decision | Warm up with alchemy or in fights, then work twelve castings in front of the examiners. |
| 30 | Maple staves | Shared | Maple staves and mystic robes. |
| 30 | Cast it heavy | Skill decision | Save a spell up: it comes half as often and hits more than twice as hard. It suits long fights. |
| 40 | High Alchemy | Shared | Better coins from Alchemy. |
| 50 | Let it linger | Skill decision | A spell that always lands and does its damage over three blows. It suits anything you keep missing. |
| 60 | Bounties | Shared | A bounty from someone you know: defeat a number of one creature. |
| 60 | Turn it into the next | Skill decision | Alchemy can make coins, or turn logs and ore into the next kind up. You choose. |
| 70 | Thrifty casting | Shared | Every other cast costs you no runes, for a quarter less damage. |
| 70 | Cast it thrifty | Skill decision | Every other cast is free, for a quarter less damage. It suits a long night’s fighting. |
| 80 | Look for the spark that wouldn’t go out | Skill decision | Every win with a staff or wand is a 0.05% chance of a legendary find, yours by 2,500 wins. |
| 85 | Cast two at once | Skill decision | Two smaller bolts, the second in another element you know. It suits a weak spot you’ve found. |
| 90 | Spell Echo | Shared | A new ability. 20% chance: extra hit for half damage. |

Reward checkpoints in unlock order: 10 Quartz runes · 30 Maple staves · 30 Heavy casting · 40 High Alchemy · 50 Lingering casting · 60 Bounties · 60 Logs and ore into the next kind · 70 Thrifty casting · 70 Overcharge · 80 Kindled Runes · 85 Twin casting · 90 Spell Echo.
