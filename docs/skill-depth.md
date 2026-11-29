# Skill depth, stage 1 (29 Nov 2026)

The owner's skill depth design: every skill gets a new way to play at least every ten levels. `js/depth.js` holds the
steps (`D.DEPTH`, internal data), the shared layers and their page. The player never sees a list or a count of steps
(owner: "i just want each skill to have their own level of depth"): each mechanic appears on its page once it opens,
and is announced like any unlock through a short stat line in `D.UNL` (the level-up note and "Next · Lv N"). This
file lists every step and the mechanic behind it; it is generated from the data (regenerate it when a step changes).

## The layers

- **Methods** (`D.DEPTH_METHODS`, `S.depth.method`): each is a trade-off (something better, something worse), applied
  only through `DQ.extraSpeed`, `DQ.dblChance` and `DQ.extraXp` while that skill works (Scholarship's speed through
  `DQ.researchRate`). Fighting styles' methods work in the practice yard (Melee, Ranged) or Alchemy (Magic) only, so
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
  Beastmastery count actions. Paid atomically (rolled back if the save fails); swapping waits 20 minutes of play.
- **Rare finds**: every fishing spot, tree, rock, thieving mark, hunting animal, crop, voyage and survey has its own
  curio (`rare_<kind>_<id>`, 1 in 2,000 an action, x method, x3 in its condition, x2 at your own spot), drawn from the
  spot's own picture in a new material. The museum's **Rare finds** wing takes them (Donate in the item detail).
- **Legends**: one per skill that has the step, 1 in 5,000, only with that skill's named method in the spot's own
  weather or hour; found once.
- **By-products** (spots from level 50, 5%): fish oil (Cooking: pressed fish-oil bait), resin (Enchanting: resin rune
  wash), sap (Herbalism: sap-sweetened draught), ore dust (Smithing: sintered iron bar), sinew (Crafting: sinew string).
- **Own spot** (99): rare x2 and +10% double there.

Nothing in this file runs in a forecast (`DQ.forecasting`). Evidence: `node scripts/sim-economy.cjs 24` loads it
(`NO_DEPTH=1` to compare); tests in `tests/depth.cjs`.

## Stage 2 (bespoke systems the doc asks for, stood in for by the closest generic layer)

Fishing bait preferences and pots; log, ore and herb grades carried into making; coppice poles; ancient trees and
deep shafts as long goals; shoring collapse risk; mark alertness, notoriety, fences and heists; soil per plot,
cross-breeding and livestock lines; trails tracked over sessions; seasoning, meals, preserves that keep, town menus
and feasts for restorations; makers' marks, alloying, reforging and named pieces; jewellery sets, trinket charges,
heirlooms that grow; furniture bonuses, refits, wagons and lifts, ships that open routes; decoctions with two effects,
elixirs, Herbalism potions on Herbalism levels; enchanting effects of their own, disenchanting, item bonds; Scholarship
leads, translations, lectures, treatises and legend maps; Sailing cargo between towns, island charts and lost islands;
staged ruins, hidden paths that shorten travel; breeding and beast jobs; attack-type choices, stances, combos,
champions and Health's own milestones (second wind, last stand, resistances). The +1% perks fold into steps later.

## Each skill's own pieces (owner: "every skill's new additions to feel unique to the skill")

The shared layers carry each craft's own names, pictures and words, and five skills have mechanics of their own:

- **Fishing**: every catch is weighed (a size from the fish's level, more for a good-sized or specimen catch); your
  heaviest is kept per spot and shown as "Best 1.8 kg". Bait, nets and a harpoon; bites by weather and hour; shoals.
- **Mining**: shoring is a risk you choose: speed +20%, but 5% of swings it gives way and clearing the rubble costs
  three swings' time (a "Clearing rubble" banner). Ore purity (pure, flawless), prospecting, blasting, ore dust.
- **Thieving**: each mark's alertness rises with every lift there (−1.5% success a point, up to 10) and cools off at a
  point every 30 seconds of play while you work another mark (an eye and five pips). Tools, patrols by hour, clean and
  perfect lifts.
- **Farming**: each plot keeps its own soil (0 to 3). Compost from two burnt dishes or an old bone enriches the poorest
  plot; rich soil gives one extra crop a level at harvest and wears by one. Prize vegetables are weighed like fish.
- **Cooking**: seasoning is its own choice beside the method: herbs (the food you eat heals 3% more, cooking 10%
  slower) or pepper (Cooking XP +8%, burns 3% more often).

Each skill's fine and prize words come from the craft (good-sized and specimen fish, sound and flawless logs, pure and
flawless ore, clean and perfect lifts, good and trophy game...), and each spot's rare thing is themed: a golden fish, a
petrified tree heart, a starlit geode, a mark's lost cameo, a golden trophy head, a golden vegetable, a pearled sea
treasure, a fossil.

## Every skill's steps

### Fishing

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Bait choice | method | Live bait: −10% speed, +6% double catch, rare finds ×1.5. |
| 20 | Weather and hour bites | weather/hour | Each fish bites best in one weather or at one hour: +15% double catch and rare finds ×3 while it does. |
| 30 | Nets | method | Nets: +10% speed, +5% double catch, −20% XP, rare finds ×0.5. |
| 40 | Sizes and records | quality | Catches come fine (8%, one extra) or prize (1.5%, two extra and some XP). Your bests are kept per spot. |
| 50 | Shoals | spot event | Now and then a shoal turns up: double catch for a few casts and a small gift. |
| 60 | Fish oil | by-product | Spots from level 50: 5% a catch for fish oil, which Cooking presses into bait. |
| 70 | Commissions | commission | A townsperson you know orders fish. Deliver for coins and Fishing XP. |
| 80 | Harpoon | method | Harpoon: −20% speed, +25% XP, rare finds ×2. |
| 90 | Legendary fish | legend | With the harpoon, at a spot in its own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Your named spot | own spot | Make one spot yours: rare finds ×2 and +10% double catch there. |

### Woodcutting

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Log grades | quality | Logs come fine (8%, one extra) or prize (1.5%, two extra and some XP). |
| 20 | Nests and hives | spot event | A nest or a wild hive in the branches: double logs for a few swings and a small gift. |
| 30 | Coppicing | method | Coppicing: +15% speed, −15% XP, rare finds ×0.5. |
| 40 | Records | records | Your fine and prize logs are kept per tree. |
| 50 | Tapping: resin and sap | by-product | Trees from level 50: 5% a log for resin (Enchanting) or sap (Herbalism). |
| 60 | Weather and windfall | weather/hour | Each tree cuts cleanest in one weather or at one hour: +15% double logs and rare finds ×3 then. |
| 70 | Commissions | commission | Orders for logs from people you know. |
| 80 | Old-growth felling | method | Old-growth felling: −20% speed, +20% XP, rare finds ×2. |
| 90 | Heartwood | legend | Felling old growth in a tree’s own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Your own grove | own spot | Make one tree yours: rare finds ×2 and +10% double logs there. |

### Mining

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Ore purity | quality | Ore comes fine (8%, one extra) or prize (1.5%, two extra and some XP). |
| 20 | Gem pockets | spot event | A gem pocket or a rich seam opens: double ore for a few swings and a small gift. |
| 30 | Prospecting | method | Prospecting: −15% speed, +5% XP, rare finds ×2. |
| 40 | Lamps and shifts | weather/hour | Each rock shows its seams best at one hour: +15% double ore and rare finds ×3 then. |
| 50 | Shoring | method | Shoring: speed +20%, but 5% of swings the shoring gives way and clearing the rubble costs three swings’ time. |
| 60 | Blasting | method | Blasting: −5% speed, +12% double ore, −20% XP, rare finds ×0.5. |
| 70 | Commissions | commission | Orders for ore from people you know. |
| 80 | Ore dust | by-product | Rocks from level 50: 5% a swing for ore dust, which Smithing sinters into iron. |
| 90 | Meteorites | legend | Prospecting at a rock’s own hour: 1 in 5,000 for a legendary find. |
| 99 | Your own mine | own spot | Make one rock yours: rare finds ×2 and +10% double ore there. |

### Thieving

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Mark alertness | the skill's own | Lifting from one mark makes it wary: each lift there makes the next a little likelier to get you caught; it cools off while you work another. |
| 20 | Night shift and patrols | weather/hour | Each mark is easiest in one weather or at one hour: +15% chance of the coins twice, rare finds ×3. |
| 30 | Tool choice | method | Soft gloves: −10% speed, +6% chance of the coins twice, rare finds ×1.3. |
| 40 | Busy markets | spot event | A crowd gathers: double coins for a few lifts and a small gift. |
| 50 | Clean lifts | quality | A lift comes clean (8%, the coins again) or perfect (1.5%, twice again and some XP); your best are kept per mark. |
| 60 | Distractions | method | Distraction: +15% speed, −15% XP, rare finds ×0.7. |
| 70 | Guild jobs | commission | A job from someone you know: a number of clean lifts, paid in coins and XP. |
| 80 | Disguises | method | Disguises: −15% speed, +20% XP, rare finds ×1.8. |
| 90 | Grand heist | legend | In disguise, at a mark’s own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Your hideout | own spot | Make one mark yours: rare finds ×2 and +10% chance of the coins twice there. |

### Farming

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Soil and compost | the skill's own | Each plot has its own soil. Compost made from burnt food or old bones enriches the poorest plot; rich soil gives extra crops at harvest and is used up a little each time. |
| 20 | Rain and sun | weather/hour | Each crop harvests best in one weather or at one hour: +15% double harvest and rare finds ×3 then. |
| 30 | Crop rotation | method | Crop rotation: +6% double harvest, −10% XP. |
| 40 | Prize crops | quality | A harvest comes fine (8%, one extra) or prize (1.5%, two extra and some XP). |
| 50 | Bumper rows | spot event | A bumper row: double harvests for the next few and a small gift. |
| 60 | Show records | records | Your fine and prize harvests are kept per crop. |
| 70 | Market orders | commission | Orders for crops from people you know. |
| 80 | Glass cloches | method | Glass cloches: crops grow 15% faster, −15% XP, rare finds ×0.6. |
| 90 | Heirloom seeds | legend | With crop rotation, harvesting a crop in its own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Prize show | own spot | Pick your show crop: rare finds ×2 and +10% double harvest from it. |

### Hunting

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Trail freshness | method | Fresh trail: +12% speed, −10% XP. Old trail: −12% speed, +8% double drops, rare finds ×1.3. |
| 20 | Dawn and dusk game | weather/hour | Each animal moves in one weather or at one hour: +15% double drops and rare finds ×3 then. |
| 30 | Blinds | method | From a blind: −20% speed, +20% XP, rare finds ×2. |
| 40 | Trophy grades | quality | A catch comes fine (8%, one extra) or prize (1.5%, two extra and some XP). |
| 50 | Herds | spot event | A herd passes: double drops for a few catches and a small gift. |
| 60 | Sinew | by-product | Animals from level 50: 5% a catch for sinew, which Crafting twists into string. |
| 70 | Commissions | commission | Orders for meat, hides and the like from people you know. |
| 80 | Legendary animals | legend | From a blind, at an animal’s own weather or hour: 1 in 5,000 for a legendary find. |
| 90 | Trophy hall | records | Your fine and prize catches are kept per animal. |
| 99 | Master hunter | own spot | Pick one animal: rare finds ×2 and +10% double drops when you hunt it. |

### Cooking

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Seasoning | the skill's own | Season your cooking: herbs make the food you eat heal a little more but take longer to prepare; pepper teaches you more but burns more often. |
| 20 | Masterwork dishes | quality | 1% of dishes are masterworks: one extra. |
| 30 | Slow simmer | method | Slow simmer: −15% speed, +15% XP, masterworks ×2. |
| 40 | Preserves | method | Preserving batch: −10% speed, +8% double dishes, −10% XP. |
| 50 | Kitchen hours | weather/hour | Each dish turns out best in one weather or at one hour: +15% double dishes and masterworks ×3 then. |
| 60 | Feast days | spot event | A rush of orders: double dishes for a few batches and a small gift. |
| 70 | Inn orders | commission | Orders for dishes from people you know. |
| 80 | Perfect dishes | records | Your masterworks are kept per dish. |
| 90 | Letter recipes | legend | Slow simmering a dish in its own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Your own dish | own spot | Pick your dish: masterworks ×2 and +10% double dishes when you cook it. |

### Smithing

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Quality grades | quality | 1% of pieces are masterworks: one extra. |
| 20 | Tempering | method | Careful temper: −15% speed, +10% XP, masterworks ×2.5. |
| 30 | Makers’ marks | records | Your masterworks are kept per piece. |
| 40 | Batch work | method | Batch work: +12% speed, +3% double, −15% XP, masterworks ×0.5. |
| 50 | Forge hours | weather/hour | Each piece tempers truest at one hour: +15% double and masterworks ×3 then. |
| 60 | Commissions | commission | Orders for bars and pieces from people you know. |
| 70 | A roaring forge | spot event | The fire runs hot: double pieces for a few heats and a small gift. |
| 80 | Oil quench | method | Oil quench: +6% double, −15% XP, masterworks ×1.2. |
| 90 | A legendary piece | legend | Careful tempering at a piece’s own hour: 1 in 5,000 for a legendary find. |
| 99 | Your legendary forge | own spot | Pick your piece: masterworks ×2 and +10% double when you make it. |

### Crafting

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Careful stitching | method | Careful stitching: −12% speed, +10% XP, masterworks ×2. |
| 20 | Quality | quality | 1% of pieces are masterworks: one extra. |
| 30 | Quick work | method | Quick work: +15% speed, −15% XP, masterworks ×0.5. |
| 40 | Good light | weather/hour | Each piece works best in one weather or at one hour: +15% double and masterworks ×3 then. |
| 50 | Working in sets | method | Working in sets: −8% speed, +7% double, −10% XP. |
| 60 | Commissions | commission | Orders for what you make, from people you know. |
| 70 | A run of ideas | spot event | Everything goes right for a while: double pieces for a few and a small gift. |
| 80 | Masterwork records | records | Your masterworks are kept per piece. |
| 90 | Relic restoring | legend | Careful stitching in a piece’s own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Your mark | own spot | Pick your piece: masterworks ×2 and +10% double when you make it. |

### Carpentry

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Seasoned wood | method | Seasoned wood: −15% speed, +10% XP, masterworks ×2. |
| 20 | Wood grades | quality | 1% of planks and builds are masterworks: one extra. |
| 30 | Dry days | weather/hour | Each job goes best in one weather or at one hour: +15% double and masterworks ×3 then. |
| 40 | Rough sawing | method | Rough sawing: +15% speed, −15% XP, masterworks ×0.5. |
| 50 | Grade records | records | Your masterworks are kept per job. |
| 60 | Shipwright orders | commission | Orders for planks from people you know. |
| 70 | Jigs and templates | method | Jigs and templates: −6% speed, +6% double, −10% XP. |
| 80 | A seasoned stack | spot event | A stack of perfect timber: double for a few jobs and a small gift. |
| 90 | A figurehead | legend | Working seasoned wood in a job’s own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Flagship | own spot | Pick your job: masterworks ×2 and +10% double when you make it. |

### Herbalism

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Cold steep | method | Cold steep: −15% speed, +10% XP, masterworks ×2. |
| 20 | Weather herbs | weather/hour | Each blend steeps best in one weather or at one hour: +15% double and masterworks ×3 then. |
| 30 | Decoctions | method | Decoction: −10% speed, +7% double, −5% XP. |
| 40 | Strength from quality | quality | 1% of brews are masterworks: one extra. |
| 50 | Distilling | method | Distilling: +15% speed, −15% XP, masterworks ×0.6. |
| 60 | Apothecary orders | commission | Orders for brews from people you know. |
| 70 | Moon and storm herbs | spot event | A dew-heavy morning: double brews for a few batches and a small gift. |
| 80 | Elixir records | records | Your masterworks are kept per brew. |
| 90 | Panacea | legend | Cold steeping a blend in its own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Your remedy | own spot | Pick your brew: masterworks ×2 and +10% double when you make it. |

### Enchanting

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Rune grades | quality | 1% of batches are masterworks: one extra. |
| 20 | Slow inking | method | Slow inking: −15% speed, +10% XP, masterworks ×2. |
| 30 | Quiet hours | weather/hour | Each working takes best in one weather or at one hour: +15% double and masterworks ×3 then. |
| 40 | Records | records | Your masterworks are kept per working. |
| 50 | Rune burning | method | Rune burning: +15% speed, −15% XP, masterworks ×0.5. |
| 60 | Commissions | commission | Orders for runes and infusions from people you know. |
| 70 | A humming rune | spot event | The stone hums: double for a few workings and a small gift. |
| 80 | First enchanter’s sigil | legend | Slow inking in a working’s own weather or hour: 1 in 5,000 for a legendary find. |
| 90 | Starmetal infusions | already in game | Starmetal gear, one piece a level from 90. |
| 99 | Your sigil | own spot | Pick your working: masterworks ×2 and +10% double when you make it. |

### Scholarship

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Tier II studies | already in game | A second tier of studies opens. |
| 20 | Second study slot | already in game | Two studies at once, and Tier III. |
| 30 | Tier IV studies | already in game | The last tier of studies opens. |
| 40 | Close reading | method | Close reading: studies 20% slower, +20% XP. |
| 50 | Skimming | method | Skimming: studies 25% faster, −20% XP. |
| 60 | Library orders | commission | Someone you know wants studies finished: complete a number of them for coins and XP. |
| 70 | Visiting scholars | spot event | A visiting scholar now and then: your next studies give double XP, and leave a small gift. |
| 80 | Study records | records | How many times you have finished each study. |
| 90 | Cross-referencing | method | Cross-referencing: studies 10% slower, 12% chance a study gives its XP twice. |
| 99 | Scholarship mastery | already in game | +6% research speed. |

### Sailing

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Weather routes | weather/hour | Each island sails best in one weather or at one hour: +15% double loot and rare finds ×3 then. |
| 20 | Cargo runs | method | Cargo runs: −15% speed, +10% double loot, −10% XP. |
| 30 | Cargo grades | quality | A voyage’s haul comes fine (8%, one extra) or prize (1.5%, two extra and some XP). |
| 40 | Island charts | records | Your fine and prize hauls are kept per island. |
| 50 | Sea events | spot event | Whales alongside or a following wind: double loot for a few voyages and a small gift. |
| 60 | Trade contracts | commission | Orders for cargo from people you know. |
| 70 | Deep-sea trawl | method | Deep-sea trawl: +8% double loot, −15% XP, rare finds ×0.8. |
| 80 | Sail by the stars | method | Sail by the stars: −15% speed, +10% XP, rare finds ×2.5. |
| 90 | Ghost ship | legend | Sailing by the stars in an island’s own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Your flagship | own spot | Pick your island: rare finds ×2 and +10% double loot there. |

### Exploration

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Surveys by weather | weather/hour | Each region reads best in one weather or at one hour: +15% double finds and rare finds ×3 then. |
| 20 | Finds in stages | quality | Observations come fine (8%, one extra) or prize (1.5%, two extra and some XP). |
| 30 | Digs | method | Digs: −15% speed, +5% double finds, rare finds ×2. |
| 40 | Map collection | records | Your fine and prize observations are kept per region. |
| 50 | Hidden paths | method | Hidden paths: +15% speed, −15% XP, rare finds ×0.6. |
| 60 | Scholars’ expeditions | commission | Orders for what your surveys turn up, from people you know. |
| 70 | Lost places | spot event | You stumble on a lost place: double finds for a few walks and a small gift. |
| 80 | Cartographer’s walk | method | Cartographer’s walk: −10% speed, +15% XP, rare finds ×1.5. |
| 90 | Legend sites | legend | Digging in a region’s own weather or hour: 1 in 5,000 for a legendary find. |
| 99 | Your name on the map | own spot | Pick your region: rare finds ×2 and +10% double finds there. |

### Beastmastery

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Training choices | method | Gentle training: −15% speed, +15% XP on training and captures. |
| 20 | Capture by weather | weather/hour | Each beast comes out in one weather or at one hour: +15% chance of double XP then. |
| 30 | Stronger bonds | already in game | Beast bonuses +15%. |
| 40 | Skilled beasts | already in game | Skilled beasts can be caught. |
| 50 | Wild gatherings | spot event | Beasts gather: double XP for a few sessions and a small gift. |
| 60 | Beast jobs | commission | A job from someone you know: a number of training sessions or capture tries. |
| 70 | Patient coaxing | method | Patient coaxing: −10% speed, 10% chance a session gives its XP twice. |
| 80 | Master beasts | already in game | Master beasts can be caught. |
| 90 | Sanctuary records | records | How many sessions and tries you have put into each beast. |
| 99 | Your bloodline | own spot | Pick one beast: +10% chance of double XP with it. |

### Melee

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Footwork drills | method | Footwork drills (training yard): +15% speed, −15% XP. |
| 20 | Heavy drills | method | Heavy drills (training yard): −15% speed, +15% XP. |
| 30 | Heavy Swing | already in game | A combat art: +14% damage, −12% accuracy. |
| 40 | Bleeding Edge | already in game | A combat art: hits make the foe bleed. |
| 50 | Guard Breaker | already in game | A combat art: +15% accuracy, −10% damage. |
| 60 | Bounties | commission | A bounty from someone you know: defeat a number of one creature. |
| 70 | Cleave | already in game | A new ability. |
| 80 | Battle Rhythm | already in game | Technique: +3% melee damage. |
| 90 | Bloodlust | already in game | A new ability and the Master’s Form art. |
| 99 | Melee mastery | already in game | +3% Melee XP. |

### Ranged

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Quick nocks | method | Quick nocks (archery range): +15% speed, −15% XP. |
| 20 | Long draws | method | Long draws (archery range): −15% speed, +15% XP. |
| 30 | Keep Distance | already in game | A new ability. |
| 40 | Yew bows | already in game | Yew shortbows and adamant arrows. |
| 50 | Magic bows | already in game | Magic shortbows and runite arrows. |
| 60 | Bounties | commission | A bounty from someone you know: defeat a number of one creature. |
| 70 | Volley | already in game | A new ability. |
| 80 | Heavy Draw | already in game | Technique: +3% ranged damage. |
| 90 | Deadeye | already in game | A new ability and the Starshot art. |
| 99 | Ranged mastery | already in game | +3% Ranged XP. |

### Magic

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Quartz runes | already in game | Oak staves and the quartz rune batch. |
| 20 | Careful transmuting | method | Careful transmuting (Alchemy): −15% speed, +15% XP. |
| 30 | Maple staves | already in game | Maple staves and mystic robes. |
| 40 | High Alchemy | already in game | Better coins from Alchemy. |
| 50 | Quick transmuting | method | Quick transmuting (Alchemy): +15% speed, −15% XP. |
| 60 | Bounties | commission | A bounty from someone you know: defeat a number of one creature. |
| 70 | Overcharge | already in game | A new ability. |
| 80 | Kindled Runes | already in game | Technique: +3% spell damage. |
| 90 | Spell Echo | already in game | A new ability. |
| 99 | Magic mastery | already in game | +3% Magic XP. |

### Defence

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Iron armour | already in game | Iron helms, shields, legs and bodies. |
| 20 | Brace | already in game | A new ability, and steel armour. |
| 30 | Mithril armour | already in game | Mithril armour. |
| 40 | Adamant armour | already in game | Adamant armour. |
| 50 | Runite armour | already in game | Runite armour. |
| 60 | Bounties | commission | A bounty from someone you know: defeat a number of one creature. |
| 70 | Kill tallies | records | How many of each creature you have defeated, with the most-fought first. |
| 80 | Fortress | already in game | A new ability. |
| 90 | Immovable | already in game | Technique: −2% damage taken, and starmetal armour. |
| 99 | Defence mastery | already in game | +3% Defence XP. |

### Health

| Lv | Step | Mechanic | What it does |
|---|---|---|---|
| 10 | Kill tallies | records | How many of each creature you have defeated, with the most-fought first. |
| 20 | Second Wind | already in game | A new ability. |
| 30 | Recovery between fights | already in game | Vigour III: +5% health regen. |
| 40 | Recovery IV | already in game | Vigour IV: +5% health regen. |
| 50 | Recovery V | already in game | Vigour V: +5% health regen. |
| 60 | Bounties | commission | A bounty from someone you know: defeat a number of one creature. |
| 70 | Recovery VII | already in game | Vigour VII: +5% health regen. |
| 80 | Recovery VIII | already in game | Vigour VIII: +5% health regen. |
| 90 | Recovery IX | already in game | Vigour IX: +5% health regen. |
| 99 | Health mastery | already in game | +15% health regen. |
