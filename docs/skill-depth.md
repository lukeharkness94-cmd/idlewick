# Skill depth

The sixteen non-combat skills and the fighting skills (Melee, Ranged, Magic, Athleticism) each have eight visible
milestones in the perk reference. Gold edges mark the three decisions that give each skill its character. Recipes,
materials and rewards can unlock between milestones. Defence and Health are attributes with no depth of their own.

The step tables at the end ("Every skill's steps") are generated from the game's data by
`node scripts/document-depth.cjs` (no build or browser needed); `tests/skill-depth-doc.cjs` fails when they are out of
date. Everything above them is written by hand.

## The layers

- **Methods** (`D.DEPTH_METHODS`, `S.depth.method`): each is a trade-off (something better, something worse), applied
  only through `DQ.extraSpeed`, `DQ.dblChance` and `DQ.extraXp` while that skill works (Scholarship has none: its choice is
  what to study or write next). Fighting styles' methods work in the practice yard (Melee, Ranged) or Alchemy (Magic) only, so
  fights are unchanged. `DQ.speedMult`'s ceiling is 1.5 so a slower method is truthful for a new hero.
- **Conditions**: each spot favours one weather or hour from its skill's list, picked from its id (deterministic).
  The town's weather (`DQ.townWeather`) or the hour's phase (`DQ.townLight`) matching gives +15% double and rare x3.
  Weather off in Settings means always clear; Always daytime means always day; the caption says so. Seasons stay visual.
- **Spot events** (1 in 400 actions, 6 actions, 15 minutes at most): double yield and one gift (a gem or the skill's
  by-product); they resolve on their own, while away too; being on the page when one starts adds one rare roll.
- **Quality** (fine 8% +1, prize 1.5% +2 and half the action's XP) on gathering yields; making skills roll masterwork
  (1%, one more batch). **Records** per spot in `S.depth.best`.
- **Commissions**: one order per skill from a townsperson you have met (`DQ.folkMet`), chosen without dice from what
  you can make or gather now; Fighting styles get bounties counted from `S.beast.kills`; Thieving, Scholarship and
  Beastmastery count actions. Paid atomically (rolled back if the save fails); swapping waits 5 minutes of play (13 Dec 2026; was 20), and
  the order row says so while it counts down ("Swaps every 5 min · 4m").
- **Rare finds**: every fishing spot, tree, rock, thieving mark, hunting animal, crop, voyage and survey has its own
  curio (`rare_<kind>_<id>`, 1 in 2,000 an action, x method, x3 in its condition, x2 at your own spot), drawn from the
  spot's own picture in a new material. The museum's **Lucky finds** wing takes them (Donate in the item detail).
- **Legends**: one per skill that has the step, 1 in 2,000 a try and certain within 2,500 tries (the count shows on
  its chip), only with that skill's named method in the spot's own weather or hour; found once.
- **By-products** (spots from level 50, 5%): fish oil (Cooking: pressed fish-oil bait), resin (Enchanting: resin rune
  wash), sap (Herbalism: sap-sweetened draught), ore dust (Smithing: sintered iron bar), sinew (Crafting: sinew string).
- **Own spot** (99): rare x2 and +10% double there.

Nothing in this file runs in a forecast (`DQ.forecasting`). Evidence: `node scripts/sim-economy.cjs 24` loads it
(`NO_DEPTH=1` to compare); tests in `tests/depth.cjs`.

## Stage 2, batch 1: the gathering skills' own systems (30 Nov 2026)

`js/depth_gather.js` builds the systems behind steps stage 1 already named (a step's `sys`, `DQ.depthSys`; reworded
only to say what they now do). Each shows on its skill's band (`UI.depthBlock`) once its step opens, as a small picture
with a few words and the detail in its tooltip; the long goals show a dim locked card from ten levels before.

- **Grades carry into making** (Woodcutting 10, Mining 10, Farming 40, Fishing 40): a fine or prize fish, log, ore or
  crop still gives its one or two extra, and also joins a graded pool for that item (`S.depth.grade[item] = { fine,
  prize }`), never more than you hold in pack and bank together: selling, banking or eating takes plain ones first, and
  once fewer are left than are graded the fine ones go before the prize ones. A recipe uses graded inputs first (once
  that craft has masterworks) and each raises its masterwork chance: fine +3 points, prize +8, at most +20. Shown in
  the item's tooltip ("12 · 3 pure, 1 flawless") and as a brass count on the recipe's ingredient tile.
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
- **Approved across the ladders:** Weather and hour affect eligible work; seasons stay visual. Spot events finish
  automatically, with an extra chance while actively attending. The small +1% ranks are scheduled to fold into
  depth steps once the intervening five-level rewards can be checked across all skills. Existing perk rates remain
  in this batch.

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
- Alloying: shared-heat steel (Smithing 40, `js/depth_make.js`); makers' marks as Smithing's masterwork record.
- Ships built part by part on the ship screen, each hull opening further voyages, with loot, explore and trade
  orders (`js/shipyard.js`); island records (Sailing 40).
- Breeding on the farm: livestock lines (Farming 60, `js/depth_gather.js`); beast jobs (Beastmastery 60 orders).
- Fittings in the cottage, each a permanent bonus (`D.ROOMS`, `js/decor.js`); one refit (Carpentry 20).

Still to build (nothing in the code yet): shoring risk beyond Mining's Shoring method; hunting trails kept across
sessions; seasoning beyond herbs and pepper, preserves that keep, town menus and feasts for restorations; reforging and
named smithed pieces; trinket charges and heirlooms that grow; more refits, wagons and lifts; elixirs as a kind of their
own; disenchanting and item bonds; Scholarship translations, lectures and legend maps; lost islands; hidden
paths that shorten travel between towns; combos. The +1% perks fold into steps later.

Dropped by later owner rules, not to be built: stances (folded into Pace, 4 Dec 2026), attack-type choices (one hit
per tier whatever the weapon, 4 Dec 2026) and Health's own milestones (Defence and Health are attributes with no depth;
second wind is automatic from Health 20, `D.SECOND_WIND`; last stand exists only as one named armour's signature).

## Each skill's own pieces (owner: "every skill's new additions to feel unique to the skill")

The shared layers carry each craft's own names, pictures and words, and five skills have mechanics of their own:

- **Fishing**: every catch is weighed (a size from the fish's level, more for a good-sized or specimen catch); your
  heaviest is kept per spot and shown as "Best 1.8 kg". Bait, nets and a harpoon; bites by weather and hour; shoals.
- **Mining**: shoring is a risk you choose: speed +20%, but 5% of swings it gives way and clearing the rubble costs
  three swings' time (a "Clearing rubble" banner). Ore purity (pure, flawless), prospecting, blasting, ore dust.
- **Thieving**: from the first job, each mark's alertness rises with every lift there (−1.5% success a point, up to 10) and cools off at a
  point every 30 seconds of play while you work another mark (an eye and five pips; an exact count at level 10). Tools, patrols by hour, clean and
  perfect lifts.
- **Farming**: each plot keeps its own soil (0 to 1 initially, up to 3 from Farming 10). Compost from two burnt dishes or an old bone enriches the poorest
  plot; rich soil gives one extra crop a level at harvest and wears by one. Prize vegetables are weighed like fish.
- **Cooking**: seasoning is its own choice beside the method: herbs (the food you eat heals 3% more, cooking 10%
  slower, from Cooking 10) or pepper (Cooking XP +8%, one ground pepper a dish from the farm's Processing tab; with none held the dish cooks plain).

Each skill's fine and prize words come from the craft (good-sized and specimen fish, sound and flawless logs, pure and
flawless ore, clean and perfect lifts, good and trophy game...), and each spot's rare thing is themed: a golden fish, a
petrified tree heart, a starlit geode, a mark's lost cameo, a golden trophy head, a golden vegetable, a pearled sea
treasure, a fossil.

## Every skill's steps

<!-- Generated by scripts/document-depth.cjs from D.DEPTH and D.DEPTH_REWARDS. Do not edit by hand: change the data
     and run the script. tests/skill-depth-doc.cjs fails when this section is out of date. -->

Defence and Health are attributes and have no steps of their own (AGENTS.md, Defence and Health are attributes).

### Fishing

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Find each fish’s bait | Skill decision | Every fish likes one bait best. Try one and the fish’s card keeps the answer. |
| 20 | Weather and hour bites | Shared | Each fish bites best in one weather or hour. Then: double catch +15%, rare finds ×3. |
| 30 | Set pots for later | Skill decision | Set up to three pots at small-fish and shellfish spots. They fill while you do something else. |
| 40 | Beat the spot record | Skill decision | Choose a spot and try to land a heavier fish there. |
| 50 | Shoals | Shared | Now and then a shoal turns up: double catch for a few casts and a small gift. |
| 70 | Big orders | Shared | Some of the notes that ask for fish now ask for three times as many, and pay for it. |
| 90 | Legendary fish | Shared | With the harpoon, at a spot in its own weather or hour: a small chance of a legendary find, certain within 2,500 tries. |
| 99 | Your named spot | Shared | Make one spot yours: there you find rare things twice as often and are 10% more likely to get a double catch. |

Reward checkpoints in unlock order: 10 More bait choices · 20 Weather and hour bites · 30 Nets and pots · 40 Sizes and records · 50 Shoals · 60 Fish oil · 70 Big orders · 80 Harpoon · 90 Legendary fish · 99 Your named spot.

### Woodcutting

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Log grades | Shared | Some logs come fine or prize, one or two extra, kept apart for better pieces. |
| 20 | Nests and hives | Shared | A nest or a wild hive in the branches: double logs for a few swings and a small gift. |
| 30 | Cut straight poles | Skill decision | Coppicing gives a pole with half your swings, on top of the logs. |
| 30 | Poles for pots | Skill decision | Four poles and two string make a fish pot at Crafting 30. |
| 30 | Poles for traps | Skill decision | Three poles and a string make two wooden traps at Crafting 33. |
| 60 | Weather and windfall | Shared | Each tree cuts cleanest in one weather or hour. Then: double logs +15%, rare finds ×3. |
| 70 | Big orders | Shared | Some of the notes that ask for logs now ask for three times as many, and pay for it. |
| 99 | Your own grove | Shared | Make one tree yours: there you find rare things twice as often and are 10% more likely to get double logs. |

Reward checkpoints in unlock order: 10 Log grades · 20 Nests and hives · 30 Coppicing · 40 Records · 50 Tapping: resin and sap · 60 Weather and windfall · 70 Big orders · 80 Old-growth felling · 90 Heartwood · 99 Your own grove.

### Mining

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Ore purity | Shared | Some ore comes fine or prize, one or two extra, kept apart for better bars and pieces. |
| 20 | Gem pockets | Shared | A gem pocket or a rich seam opens: double ore for a few swings and a small gift. |
| 40 | Lamps and shifts | Shared | Each rock shows its seams best at one hour. Then: double ore +15%, rare finds ×3. |
| 50 | Shore up the face | Skill decision | Shoring swings faster, and now and then the props give way. |
| 50 | Shore it and walk off | Skill decision | While you’re away, the shoring never gives way. |
| 50 | Back to safe swings | Skill decision | Go back to Standard if clearing rubble is taking longer than you’re saving. |
| 70 | Big orders | Shared | Some of the notes that ask for ore now ask for three times as much, and pay for it. |
| 99 | Your own mine | Shared | Make one rock yours: there you find rare things twice as often and are 10% more likely to get double ore. |

Reward checkpoints in unlock order: 10 Ore purity · 20 Gem pockets · 30 Prospecting · 40 Lamps and shifts · 50 Shoring · 60 Blasting · 70 Big orders · 80 Ore dust · 90 Meteorites · 99 Your own mine.

### Thieving

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Read a wary mark | Skill decision | Marks get wary as you lift. Move on to another while this one calms down. |
| 20 | Night shift and patrols | Shared | Each mark is easiest in one weather or hour. Then: double coins +15%, rare finds ×3. |
| 30 | Wear soft gloves | Skill decision | Slower lifts for a better chance of the coins twice. |
| 40 | Busy markets | Shared | A crowd: double coins for a few lifts and a small gift. Get caught, though, and that town stays wary for a while. |
| 60 | Distractions | Shared | Distraction: 15% faster, but 15% less XP and fewer rare finds. |
| 80 | Wear a disguise | Skill decision | Slower lifts for more XP and rarer finds. |
| 90 | Grand heist | Shared | In disguise, at a mark’s own weather or hour: a small chance of a legendary find, certain within 2,500 tries. |
| 99 | Your hideout | Shared | Make one mark yours: there you find rare things twice as often and are 10% more likely to get the coins twice. |

Reward checkpoints in unlock order: 10 Read the mark · 20 Night shift and patrols · 30 Tool choice · 40 Busy markets · 50 Clean lifts · 60 Distractions · 70 Big orders · 80 Disguises · 90 Grand heist · 99 Your hideout.

### Farming

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Feed a tired plot | Skill decision | Dig in compost: two burnt dishes or an old bone. Richer soil, more crops. |
| 20 | Rain and sun | Shared | Each crop does best in one weather or hour. Then: double harvest +15%, rare finds ×3. |
| 30 | Crop rotation | Shared | Crop rotation: double harvest +6%, but 10% less XP. |
| 40 | Prize crops | Shared | Some harvests come fine or prize, one or two extra, kept apart for better dishes and brews. |
| 50 | Pair neighbouring crops | Skill decision | Plant different crops side by side for a chance at hybrid seed. |
| 60 | Raise a livestock line | Skill decision | Keep the animals whose traits you want the young to have. |
| 70 | Big orders | Shared | Some of the notes that ask for crops now ask for three times as many, and pay for it. |
| 99 | Prize show | Shared | Pick your show crop: it gives rare finds twice as often and you are 10% more likely to get a double harvest from it. |

Reward checkpoints in unlock order: 10 Richer soil · 20 Rain and sun · 30 Crop rotation · 40 Prize crops · 50 Bumper rows · 60 Show records · 70 Big orders · 80 Glass cloches · 90 Heirloom seeds · 99 Prize show.

### Hunting

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Test a lure | Skill decision | Lay a lure for an animal. Its card remembers whether it liked it. |
| 1 | Act on the verdict | Skill decision | Use the lure it liked again, or try another if it didn’t. |
| 20 | Dawn and dusk game | Shared | Each animal moves most in one weather or hour. Then: double drops +15%, rare finds ×3. |
| 40 | Trophy grades | Shared | Some catches come fine or prize: one or two extra. |
| 50 | Herds | Shared | A herd passes: double drops for a few catches and a small gift. |
| 50 | Try a new lure | Skill decision | Bigger animals like different things. Cook a lure you haven’t tried and see. |
| 70 | Big orders | Shared | Some of the notes that ask for game now ask for three times as much, and pay for it. |
| 99 | Master hunter | Shared | Pick one animal: when you hunt it you find rare things twice as often and are 10% more likely to get double drops. |

Reward checkpoints in unlock order: 10 Trail freshness · 20 Dawn and dusk game · 30 Blinds · 40 Trophy grades · 50 Herds · 60 Sinew · 70 Big orders · 80 Legendary animals · 90 Record board · 99 Master hunter.

### Cooking

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Season for practice | Skill decision | Pepper: more XP for one ground pepper a dish. Plain: neither. |
| 10 | Season for healing | Skill decision | Herbs: the food heals more, but takes longer to cook. |
| 20 | Masterwork dishes | Shared | 1% of dishes are masterworks: one extra. |
| 30 | Pack a travel meal | Skill decision | Cook a meal for the road. Only one travel meal works at a time. |
| 50 | Kitchen hours | Shared | Each dish turns out best in one weather or hour. Then: double dishes +15%, masterworks ×3. |
| 60 | Feast days | Shared | A rush of orders: double dishes for a few batches and a small gift. |
| 70 | Big orders | Shared | Some of the notes that ask for dishes now ask for three times as many, and pay for it. |
| 99 | Your own dish | Shared | Pick your dish: when you cook it you make masterworks twice as often and are 10% more likely to get double dishes. |

Reward checkpoints in unlock order: 10 Herb seasoning · 20 Masterwork dishes · 30 Travel meals · 40 Preserves · 50 Kitchen hours · 60 Feast days · 70 Big orders · 80 Perfect dishes · 90 Letter recipes · 99 Your own dish.

### Smithing

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Quality grades | Shared | 1% of pieces are masterworks: one extra. |
| 20 | Tempering | Shared | Careful temper: 10% more XP and masterworks ×2.5, but 15% slower. |
| 30 | Makers’ marks | Shared | Your masterworks are kept per piece. |
| 41 | Share a furnace heat | Skill decision | Three iron ore and four coal make three steel bars in one heat. |
| 41 | Count your coal | Skill decision | One shared heat saves two coal. Smelt singly when you only need one bar. |
| 41 | Pick the ore | Skill decision | Fine and prize ore go in first and make a masterwork likelier. Check what you hold. |
| 60 | Big orders | Shared | Some of the notes that ask for metalwork now ask for three times as much, and pay for it. |
| 99 | Your legendary forge | Shared | Pick your piece: when you make it you make masterworks twice as often and are 10% more likely to make two at once. |

Reward checkpoints in unlock order: 10 Quality grades · 20 Tempering · 30 Makers’ marks · 40 Shared-heat alloying · 50 Forge hours · 60 Big orders · 70 A roaring forge · 80 Oil quench · 90 A legendary piece · 99 Your legendary forge.

### Crafting

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Careful stitching | Shared | Careful stitching: 10% more XP and masterworks ×2, but 12% slower. |
| 20 | Quality | Shared | 1% of pieces are masterworks: one extra. |
| 30 | Start a gem set | Skill decision | Pick the gemstone for the style bonus you want. |
| 30 | Match the second piece | Skill decision | Wear a ring and an amulet of the same gem and the bonus switches on. |
| 30 | Break the set | Skill decision | A better odd piece can still beat the pair, so compare before you swap. |
| 60 | Big orders | Shared | Some of the notes that ask for things you craft now ask for three times as many, and pay for it. |
| 70 | A run of ideas | Shared | Everything goes right for a while: double pieces for the next few and a small gift. |
| 99 | Your mark | Shared | Pick your piece: when you make it you make masterworks twice as often and are 10% more likely to make two at once. |

Reward checkpoints in unlock order: 10 Careful stitching · 20 Quality · 30 Jewellery sets · 40 Good light · 50 Working in sets · 60 Big orders · 70 A run of ideas · 80 Masterwork records · 90 Relic restoring · 99 Your mark.

### Carpentry

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Seasoned wood | Shared | Seasoned wood: 10% more XP and masterworks ×2, but 15% slower. |
| 20 | Cost the skiff refit | Skill decision | Eight birch logs, three bronze bars and four string. |
| 20 | Fit the skiff once | Skill decision | Fitted once, kept for good: every skiff voyage is 15% shorter. |
| 20 | Skiff or bigger ship | Skill decision | The refit only helps the skiff. A bigger ship may still be quicker. |
| 30 | Dry days | Shared | Each job goes best in one weather or hour. Then: double pieces +15%, masterworks ×3. |
| 50 | Grade records | Shared | Your masterworks are kept per job. |
| 60 | Big orders | Shared | Some of the notes that ask for planks now ask for three times as many, and pay for it. |
| 99 | Flagship | Shared | Pick your job: when you make it you make masterworks twice as often and are 10% more likely to make two at once. |

Reward checkpoints in unlock order: 10 Seasoned wood · 20 Tight joints · 30 Dry days · 40 Rough sawing · 50 Grade records · 60 Big orders · 70 Joinery in Highstairs · 80 A seasoned stack · 90 A figurehead · 99 Flagship.

### Herbalism

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Stronger with practice | Skill decision | A brew grows stronger with your level. The batch shows how strong before you start. |
| 10 | Cold steep | Shared | Cold steep: 10% more XP and masterworks ×2, but 15% slower. |
| 20 | Weather herbs | Shared | Each blend steeps best in one weather or hour. Then: double brews +15%, masterworks ×3. |
| 30 | Blend Goodtrail | Skill decision | Trail scent blend and calming draught in one bottle: safer traps and better training. |
| 40 | Strength from quality | Shared | 1% of brews are masterworks: one extra. |
| 60 | Big orders | Shared | Some of the notes that ask for brews now ask for three times as many, and pay for it. |
| 99 | Full strength | Skill decision | Anything you brew now is 10% stronger than at the recipe’s first level. |
| 99 | Your remedy | Shared | Pick your brew: when you make it you make masterworks twice as often and are 10% more likely to make two at once. |

Reward checkpoints in unlock order: 10 Cold steep · 20 Weather herbs · 30 Decoctions · 40 Strength from quality · 50 Distilling · 60 Big orders · 70 Moon and storm herbs · 80 Elixir records · 90 Panacea · 99 Your remedy.

### Enchanting

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Inscribe a piece | Skill decision | Pick the exact piece you wear. The inscription stays on that one. |
| 1 | Send it home | Skill decision | Homeward: that piece goes to the bank when you take it off. |
| 1 | Protect a keeper | Skill decision | Merchant’s ward: Sell all leaves it alone. Each inscription costs five runes and a sapphire. |
| 10 | Working grades | Shared | 1% of batches are masterworks: one extra. |
| 30 | Quiet hours | Shared | Each working takes best in one weather or hour. Then: double pieces +15%, masterworks ×3. |
| 60 | Big orders | Shared | Some of the notes that ask for shards or gems now ask for three times as many, and pay for it. |
| 90 | Starmetal infusions | Shared | Starmetal gear, one piece a level from 90. |
| 99 | Your sigil | Shared | Pick your working: when you make it you make masterworks twice as often and are 10% more likely to make two at once. |

Reward checkpoints in unlock order: 10 Working grades · 20 Slow inking · 30 Quiet hours · 40 Records · 50 Rune burning · 60 Big orders · 70 A humming rune · 80 First enchanter’s sigil · 90 Starmetal infusions · 99 Your sigil.

### Scholarship

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Read the name in the margin | Skill decision | Finish Pond provisions and Mabel has something to tell you. |
| 1 | Follow the torn sketch | Skill decision | Finish Goblin counter sketches and Orrin wants a word. |
| 20 | Second study slot | Shared | Two studies at once, and Tier III. |
| 40 | Treatises on towns | Shared | Write a book about a town, and any shop will sell you its local supplies. |
| 60 | Write about its creatures | Skill decision | Then say which drop you’re after when you track one: that one twice as often, the rest half as often. |
| 70 | Visiting scholars | Shared | A visiting scholar now and then: your next studies give double XP, and leave a small gift. |
| 80 | Treatises on materials | Shared | Write a book about a material and you get a new way to work it: old armour back into bars, seeds out of your own crops. |
| 99 | A book about yourself | Shared | One more book, and a title to go with it. |

Reward checkpoints in unlock order: 10 Tier II studies · 20 Second study slot · 30 Tier IV studies · 40 Treatises on towns · 50 Four more towns · 60 Big orders · 70 Visiting scholars · 80 Treatises on materials · 90 Treatises on gems and seeds · 99 A book about yourself.

### Sailing

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Build the skiff | Skill decision | Fit the hull, oars and rigging as materials arrive. |
| 1 | Choose a voyage | Skill decision | Choose a harbour and a looting, exploration or trading order before departure. |
| 10 | Read the coast | Shared | Weather and hour affect local finds. |
| 20 | Outfit a second ship | Skill decision | An iron-fitted Cog reaches the next waters. Start its hull as soon as you have materials. The cargo method also opens at 20. |
| 30 | Record the haul | Shared | Cargo grades open at 30 and island records at 40. |
| 50 | Work the sea lanes | Shared | Sea events open at 50 and big orders at 60. |
| 70 | Deep-water methods | Shared | Deep-sea trawling opens at 70 and navigation by the stars at 80. |
| 90 | Chart your home waters | Shared | Seek the ghost ship at 90 and name your home island at 99. |

Reward checkpoints in unlock order: 10 Weather routes · 20 Cargo runs · 30 Cargo grades · 40 Island charts · 50 Sea events · 60 Big orders · 70 Deep-sea trawl · 80 Sail by the stars · 90 Ghost ship · 99 Your flagship.

### Exploration

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Chart a town | Skill decision | Chart Withy Green, then go for walks there and bring things home. |
| 1 | Say what you’re looking for | Skill decision | A quicker way, something else to carry or an old ruin. Find them all and they’re on the map for good. |
| 10 | Rebuild a ruin | Shared | A ruin you’ve found can be a lookout, a garden or a market stall, and it helps the towns either side. |
| 30 | Digs | Shared | Digs: double finds +5% and rare finds ×2, but 15% slower. |
| 70 | The coast path | Shared | A long walk through Withy Green, Mossbarrow and Saltmere, with something from each and one great landmark. |
| 80 | The mountain pass | Shared | Cold Edge, Mucklefen and Smeltham in one walk, and a landmark a hundred feet long. |
| 90 | Walk the high road | Skill decision | Highstairs to the Hollow Crown along the tops, with the last great landmark at the end. |
| 99 | Your name on the map | Shared | Your ruins do more: lookouts double rare finds, gardens grow twice as much and a stall’s walks double up 10% more often. |

Reward checkpoints in unlock order: 10 Rebuild a ruin · 20 Finds in stages · 30 Digs · 45 Smeltham · 50 Hidden paths · 60 Big orders · 70 The coast path · 80 The mountain pass · 90 Buried by the road · 99 Your name on the map.

### Beastmastery

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Learn the tricks | Skill decision | Every companion has a trick. Its card says what. |
| 1 | Match a trick to the job | Skill decision | Take the one whose trick helps what you’re about to do. |
| 20 | Capture by weather | Shared | Each beast comes out in one weather or hour. Then: double XP +15%. |
| 30 | Stronger bonds | Shared | Your beasts' bonuses are 15% stronger. |
| 50 | Wild gatherings | Shared | Beasts gather: double XP for a few capture tries and a small gift. |
| 60 | Big orders | Shared | Some of the notes that ask for goes at a wild beast now ask for three times as many, and pay for it. |
| 75 | Choose a second companion | Skill decision | A second companion’s trick counts too. Pick two that suit the work. |
| 99 | Your bloodline | Shared | Pick one beast: with it you are 10% more likely to get double XP. |

Reward checkpoints in unlock order: 10 Training choices · 20 Capture by weather · 30 Stronger bonds · 40 Skilled beasts · 50 Wild gatherings · 60 Big orders · 70 Patient coaxing · 80 Master beasts · 90 Sanctuary records · 99 Your bloodline.

### Athleticism

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Pick a course | Skill decision | The Bags build Speed, the Pendulum builds Dodge and the Haul builds Recovery. |
| 5 | Bring up the laggard | Skill decision | A tenth of every lap also goes to your lowest stat. |
| 10 | Light feet | Shared | Laps run 1% faster. |
| 15 | Train for the next boss | Skill decision | Dodge helps most against a boss with a big special, and Speed in a long fight. |
| 30 | Third stations | Shared | The leather bag, the oak log and the millstone. |
| 60 | Fifth stations | Shared | The chain bag, the iron-shod ram and the cracked bell. |
| 80 | Runed stations | Shared | The runed bag, the runed ram and the runed block. |
| 99 | Athleticism mastery | Shared | Laps run 3% faster again. |

Reward checkpoints in unlock order: 10 Light feet · 20 Deep lungs · 30 Third stations · 40 Lighter feet · 50 Deeper lungs · 60 Fifth stations · 70 Lightest feet · 80 Runed stations · 90 Deepest lungs · 99 Athleticism mastery.

### Melee

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Footwork drills | Shared | Footwork drills, in the training yard: 15% faster, but 15% less XP. |
| 20 | Heavy drills | Shared | Heavy drills, in the training yard: 15% more XP, but 15% slower. |
| 20 | Climb the duelling circuit | Skill decision | Warm up at the yard, then duel for rank. The page shows your chance before you enter. |
| 40 | Choose Feint or Power Strike | Skill decision | Rank 2 of the circuit teaches Feint. Both act on every 4th attack, so decide which earns the slot. |
| 60 | Bounties | Shared | A bounty from someone you know: defeat a number of one creature. |
| 70 | Cleave | Shared | A new ability. Every 5th attack: hits twice. |
| 80 | Look for the champion’s wrap | Skill decision | Every win with a melee weapon is a 0.05% chance of a legendary find, yours by 2,500 wins. |
| 99 | Melee mastery | Shared | You earn 3% more Melee XP. |

Reward checkpoints in unlock order: 10 Footwork drills · 20 Heavy drills · 30 Heavy Swing · 40 Bleeding Edge · 50 Guard Breaker · 60 Bounties · 70 Cleave · 80 Battle Rhythm · 90 Bloodlust · 99 Melee mastery.

### Ranged

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 10 | Quick nocks | Shared | Quick nocks, at the archery range: 15% faster, but 15% less XP. |
| 20 | Long draws | Shared | Long draws, at the archery range: 15% more XP, but 15% slower. |
| 20 | Shoot for rank | Skill decision | Warm up at the range, then loose twelve arrows at the mark. Seven in the gold takes the rank. |
| 30 | Keep Distance | Shared | A new ability. Ordinary blows: damage taken −30%. |
| 40 | Open with Steady Aim | Skill decision | Rank 2 of the match teaches it: your first shot of a fight cannot miss and hits twice as hard. |
| 60 | Bounties | Shared | A bounty from someone you know: defeat a number of one creature. |
| 80 | Look for the arrow that came back | Skill decision | Every win with a bow, crossbow or knives is a 0.05% chance of a legendary find, yours by 2,500 wins. |
| 99 | Ranged mastery | Shared | You earn 3% more Ranged XP. |

Reward checkpoints in unlock order: 10 Quick nocks · 20 Long draws · 30 Keep Distance · 40 Yew bows · 50 Magic bows · 60 Bounties · 70 Volley · 80 Heavy Draw · 90 Deadeye · 99 Ranged mastery.

### Magic

| Lv | Milestone | Type | What you can do |
|---|---|---|---|
| 1 | Ready a spell beside any weapon | Skill decision | Pick one spell you know on the Combat page. It casts by itself for runes, whatever you hold. |
| 10 | Quartz runes | Shared | Oak staves and the quartz rune batch. |
| 20 | Careful transmuting | Shared | Careful transmuting, in Alchemy: 15% more XP, but 15% slower. |
| 20 | Sit the examination | Skill decision | Warm up with alchemy or in fights, then work twelve castings in front of the examiners. |
| 40 | High Alchemy | Shared | Better coins from Alchemy. |
| 60 | Bounties | Shared | A bounty from someone you know: defeat a number of one creature. |
| 80 | Look for the spark that wouldn’t go out | Skill decision | Every win with a staff or wand is a 0.05% chance of a legendary find, yours by 2,500 wins. |
| 99 | Magic mastery | Shared | You earn 3% more Magic XP. |

Reward checkpoints in unlock order: 10 Quartz runes · 20 Careful transmuting · 30 Maple staves · 40 High Alchemy · 50 Quick transmuting · 60 Bounties · 70 Overcharge · 80 Kindled Runes · 90 Spell Echo · 99 Magic mastery.
