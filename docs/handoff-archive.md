# Idlewick handoff archive

Every handoff entry up to 26 Dec 2026, newest first, kept as written. This is history, not instructions: where it
disagrees with AGENTS.md, AGENTS.md wins. The current handoff is HANDOFF.md.

## The programme, the clean-up and the redraw, 22 to 26 Dec 2026 (full entries)

- 26 Dec (programme step 12: interface edges and accessibility). **js/choice_keys.js** gives each list of choices one Tab stop and the
  arrow keys (`UI.choiceLists` names the lists). **js/shop_upgrades.js** `UI.shopCan` says what can be bought on each shelf and the
  switch hides the rest everywhere. **js/scale.js** `MIN_PAGE_W/H` is 1360 × 804, the smallest page a late hero's things fit, and
  js/uiscale_setting.js has five sizes to 150%. A bigger size makes the page narrower while the window stays wide, so a rule for
  narrow pages reads `html.lw-1800/.lw-1600/.short`, never `@media (width)` (css/project_tracker.css had one that cut the top menu).
  In a fight on a short page the tray shows four foods, the foe card is as wide as its two facts and the weak-spot button names the
  kind of weapon ("Put frost on your staff"). `UI.fitNowName` keeps the Now card's names whole; `DQ.actLabel` had no word for 45
  recipes (Enchanting, the farm's bench, two brews), which read "undefined …" while they were made. A page's first-visit arrows count
  as seen once they have been on screen. The last phone code went (the town's drag-to-pan, the bottom bar's list).
  **scripts/audit-cut.cjs** finds text cut short; **scripts/late-hero.cjs** is the late hero it and `LATE=1` use.
  A redraw in the middle of a press-and-hold used to lose the purchase without a word; js/ui_feel.js `keepHold` moves the hold to
  the new button when it does the same thing for the same coins, and buys nothing when the price has changed.
  Not built, as agreed: text tokens at 15 and 17. Already right: the world card's and tooltips' layers, the desktop minimum window.
- 26 Dec (programme step 11: finds on show, letters that notice, feats). **js/on_show.js** holds the four shelf places (`S.show`) and
  the walls (`S.houses[town].trophy`) under one key per thing (`relic: curio: find: exhibit: champ: wing: fitting: trophy:`):
  `Q.showPut(key, place)` moves, swaps or puts away and saves or rolls back, `Q.showThing(key)` is null for anything not found,
  `Q.shelfNow` is what js/hearth.js draws, `UI.showHtml` the Museum's Put it on show. An older save's shelf keeps what it showed.
  **js/show_letters.js** is 59 lines from all 34 people (`D.SHOW_LETTERS`: for one thing, for a kind of thing, for anything), asked by
  `Q.letterWrite` about one letter in three and by a lodger's post; a letter keeps `thing` and `line` so neither comes twice.
  **js/feats.js** adds the eight missing level-99 tiles and twelve feats to js/data.js's list and draws the page; twelve pictures are
  in js/hand_feats_1.js. The counters' coins (about 48,000 in all) went and the new feats pay 62,500 and the eight tiles 42,000.
  Not built, as agreed: champion rematches, Bell Raid crews' creature abilities. Legend leads needed nothing.
- 26 Dec (programme step 10f: weapons from six systems to three). **js/enchantment.js** holds what belongs to a weapon whatever its
  build: `Q.rankOf`, `Q.enchLine`, moving (`Q.refitRows`, `Q.refitEnchantment`), merging (`Q.mergeEnchant`), what the Infusions list
  carries along (`Q.infuseCarry`, called by `recipeDone`) and the save conversion, a `DQ.savePrechecks` entry for saves before
  `DQ.SAVE_REV` 8. js/custom_weapons.js has the infused bases, `Q.infuseWeapon`, `Q.buildLine` and `Q.fullName`; a build's record keeps the
  plain weapon's name, so anything listing weapons on one line asks for `Q.fullName`. The Equipment page is one panel
  (js/skill_expansion.js, `Q.enchantChoices`, each choice with its own row, cost and button; js/attune.js adds the elements). The forge's
  Finish tab is tiles and rows (js/forge.js; css/making.css). No combat number changed.
- 25 Dec (programme step 10e: sailing and beasts). **The fleet** (js/fleet.js, art in js/hand_fleet_1.js) and **the beasts' homes**
  (js/beast_homes.js, art in js/hand_homes_1.js; they were js/ranch.js and js/ranch_art.js). AGENTS.md section 5 has the rules. Ship
  fittings, hired crew and voyage orders are gone and paid back, and what waited in the old pens goes into the bank, both in
  `DQ.saveChecks`; `DQ.SAVE_REV` is 7. The farm's pens and the homes share one row, `UI.yardStrip`, with the only Collect
  (`UI.DO.yardcollect`, `DQ.yardReady`). In a simulation the homes settle once a simulated minute, not every step, which had made time
  away three times slower. js/hand_homes_1.js needs the scenery files, so its script tag comes after them. What the fleet and the
  homes bring in is in docs/evidence-2026-12.md. The old ranch's page code in js/beastmastery.js, js/companion_choice.js and
  js/hunting_stages.js is only the fallback when js/beast_homes.js is left out (step 13 can thin it).
- 25 Dec (programme step 10d: the training batch). **How you stand and how the second wind comes** (js/stances.js: `DQ.guardOut`,
  `DQ.guardIn` and `DQ.windNow`, asked by js/engine.js), **the gauntlet** (js/gauntlet.js: races, the full run and the goat; art in
  js/hand_gauntlet_1.js) and **Recovery's extra hour** (`DQ.awayStamina` in js/athletics.js). AGENTS.md section 5 has the rules, and
  docs/combat-balance.md the boss runs: no choice beats the plain hero by more than two runs of the same code differ. A race moves in
  `DQ.onLap(id, time)`, called by the course's own `done`, so live play and time away go through the same code. The full run is in
  `D.ATH_STATIONS` and not in `D.ATH`: anything that means the three courses reads `D.ATH`. Hours to 99 for Athleticism are unchanged (64).
- 25 Dec (programme step 10c: the making batch). **Made to order** (js/commissions.js), **four ways to cast** (js/spell_shapes.js; the fight
  itself is in js/engine.js, `spellHit` and `f.burn`), **Alchemy's second choice** (js/alchemy_next.js), **the flask** (js/flask.js) and
  **potions as Herbalism recipes** (js/research.js; `Q.brew` and its page are gone, an older save's counts move to the recipe). AGENTS.md
  section 5 has the rules. js/bench_tabs.js (`ST.cat`) is how a skill's first column takes a category that isn't a list of recipes.
  A studied potion opens early through `DQ.recipeLvl(r)`: ask that, never `r.lvl`, whether a recipe is open. Potions cost no coins to
  brew now and sell for about what goes in them.
- 25 Dec (programme step 10b: the gathering batch). **Places of your own**: the grove, the mine, the fish pots by water, a round of
  marks, the herd, one of two young, and a bait for each fish (AGENTS.md section 5 has the rules and the files). They work from the end of
  `DQ.depthCycle`, each wrapping it, so live play and time away go through the same code; `a.moveTo` in js/engine.js is how a task moves on
  to its next mark or town without stopping. Gone: the ancient tree and deep shaft chips, the three pot chips, alertness and notoriety; an
  older save's half-cut tree, dug shafts, set pots and one bait carry over (`Q.saveChecks` in each file). **What the simulation showed**, at
  shop prices: a grove adds 4 to 14% to an hour's chopping, a mine 3 to 16% to an hour's digging, the round earns 7 to 23% more
  coins than the best single mark while you're away and about a third more or better while you watch, and following the herd left to itself pays
  about the same as the best town's traps at Hunting 50 and 7 to 15% more from 70, about a third more when steered. XP an hour is unchanged for wood and ore. The herd was agreed
  for eight towns; it keeps to three because following it round all eight paid 33 to 39% less than staying put (docs/rules-history.md). **Late processing**: butter, pumpkin mash, moonmelon
  syrup and starfruit wine, with three dishes.
- 25 Dec (programme step 10a: the shared cuts). Four lucky extras are one, 48 ways of working are Standard and two others a skill, a spot's
  weather or hour helps only its legend, and 99 doubles rare finds everywhere (docs/layer-audit-2026-12-24.md, js/depth.js). Hours to 99 moved by
  a few per cent either way (`scripts/sim-skill-hours.cjs`). `DQ.SAVE_REV` is 6.
- 25 Dec (programme step 9: combat's edges). **Meals**: the first fight with a town boss allows 15 (`D.BOSS_MEALS`, `DQ.mealCap`,
  `DQ.mealsLeft`; the count is `DQ.fight.meals`, so it starts again with the fight); the Food panel, the boss card, the Before
  checklist, Home's steps (`provisionsStep` in js/journey.js) and the Combat help say so. **Softer weak spots** on bosses and tower
  floors (`D.TYPE_RULES.boss`, read through `DQ.typeRules`), boss health set again in `D.BOSS_EDGE`, the Cairn Warden eased, the Hollow
  Spire's floor 4 eased (`ease`) and its top floor labelled (`stretch`). **The boss simulator** loads the whole shipped game now; it had
  been missing js/creature_roster.js and feeding its hero five extra loaves, so older tables can't be compared with new ones
  (docs/combat-balance.md, first section). Champions have figures for the first time: Captain Spratt and the Knight
  Who Stayed are near a coin toss even for a prepared hero, and nothing was changed there.
- 24 Dec (programme step 8: quests and orders). **Quests** (`js/quest_people.js`): in 34 Working and Errand quests one objective is
  now talking to somebody, having them round, a walk or a finished building; eleven quests leave a recipe or something for sale
  (`js/secret_recipes.js`, `js/local_standing.js`); the unused endings of the `who` twists are gone. A quest already accepted keeps
  its old objectives. Mucklefen's and Smeltham's tiered quests pay double XP (`THIN` in js/quest_tiers.js). **Orders**
  (`js/orders.js`, `js/orders_data.js`): 97 notes from 33 people, one at a time and three from skill level 25, in place of the daily
  errands and the order a skill kept from 60 or 70; `js/daily.js` is gone. `DQ.SAVE_REV` is 5: the three orders furthest along
  move onto the board. The style bounties stay in `js/depth.js`. Found on the way: the fisher's healing broth had never loaded.

- 24 Dec (programme step 7: Exploration). A town's walks look for a quicker way, something else to carry and an old ruin, drawn on
  its piece of the map and on the world map (`js/charts.js`, `js/chart_page.js`); eight ruins are rebuilt as a lookout, a garden or
  a market stall that helps two towns (`js/ruins.js`); the coast path, the mountain pass and the high road at 70, 80 and 90, each
  with a great landmark. Gone: the record and weather layers, the region of your own at 99, the Cartographer's walk and 14 small
  perks. `DQ.SAVE_REV` is 4: walks already taken count towards the places, a finished old ruin is that town's quicker way, and a
  region of your own is its ruin, rebuilt as a lookout. Also fixed: every page had 88 px of hidden scroll under it, left from the
  old bottom bar.
- 24 Dec (programme step 6: houses, towns, suppers). **Houses** (`js/house_use.js`): each town house is a strongroom (as it was), a
  guest room (half rent to the purse; somebody lodges, walks that town and writes with a parcel) or a workshop (half rent; a saved
  list of up to six jobs started in one click), with two decor spots and one place for a trophy. **Towns** (`js/town_spec.js`,
  `js/town_spec_art.js`): a restored town is a market, craft or festival town, changeable once a day, each town dressed for all
  three; the improvements make it stronger and no longer pay XP for standing there. **Suppers** (`js/suppers.js`,
  `js/supper_data.js`): 34 people, 102 stories and 34 drawn keepsakes. `DQ.SAVE_REV` is 3: a save with improvements starts those
  towns as festival towns. The shopkeeper used to stand on the market-day tag in the shop's header; the tag is now an obstacle for
  them (js/life.js).
- 24 Dec (programme step 5: Scholarship, Enchanting, Carpentry). **Scholarship** (`js/treatises.js`): Field notes pay by level and carry
  on by themselves (99 in about 195 hours, was 10,327); 23 books from level 40, each eight hours and one new thing to do.
  **Enchanting** (`js/attune.js`, `js/house_magic.js`): element shards from level 1, an element on a weapon, five enchanted things
  in the hearth. **Carpentry** (`js/joinery.js`): one of three pieces beside each of the 48 restored buildings, drawn in the town scenes,
  15 pieces of furniture for the cottage and wraithbark planks at 92. Their small perks are one steady line each and four methods
  are gone. A building's bonus is now read through `DQ.projectFx(id)`; the well's and the inn's used to be written in by hand, so
  a fortified well or inn gave nothing extra. Late voyages bring home more (docs/evidence-2026-12.md). No save is converted
  (`DQ.SAVE_REV` stays 2); two sample heroes were added to `tests/heroes-harness.cjs`.
- 24 Dec (people talk to you). The owner found Chef Piers opening with "Ghostfin and void eels, a thousand of each": nobody
  introduced themselves and requests read like riddles. All 165 quests, their thanks and clues, Rook's warrants and story, the
  guild descriptions, the clipped letters and Peg's first conversation are rewritten as somebody talking to you, and 31 people have
  a hello (`D.FOLK_HELLO`, `Q.folkHello`) that goes before their first quest and stops once you have taken another of theirs. The
  guild page and the locked skill card now show the same words as the quest card (`questVoice`), and a choice of route gives
  the giver's own words (`said`) beside the plain summary (`text`). docs/voices.md opens with the new rule; `tests/quest-talk.cjs`
  keeps it, and draws every quest card to see that the words appear once (the hello made the card show them twice; owner's picture,
  24 Dec). Two small faults went with it: the shop's ×1, ×10 and Max buttons grew 8 px, and "Restore The Hollow Crown" ran
  over its count on Home. The guild page's list and words now scroll in place, so its button
  stays in view down to 1216 × 740 (the longer invitations had pushed nine of them off the bottom).
- 24 Dec (programme step 4: guilds, Bell Raids, restocking while away). **Guilds:** a joining quest counts everything already
  done and shows it before it is accepted; each guild has a line of its own; `scripts/sim-guilds.cjs` times all 42 quests on the
  real engine and `tests/guild-sizing.cjs` caps them at two hours (ancient tree and deep shaft three). No counts were changed:
  with best tools most take under an hour. **Bell Raids:** the week's twist comes with the fee, any other costs 10,000 more;
  floor 50 under each twist hangs a small bell over the notice board at home; half-price runs after the first floor 50.
  `scripts/sim-bell-raids.cjs` now runs in Node in seconds. **Restocking** (`js/restock.js`, `tests/restock.cjs`): unattended
  work buys what it lacks from any town reached for a tenth of the coins held on leaving, or fetches a batch and goes back to the
  task. Shops sell only bread, runes, feathers, salt and copper ore as supplies, so most shortages are fetched; crops, eggs
  and hides can't be, so lures and dishes made from them still run out. **Late selling prices:** the owner chose
  "Late gear" from three lists played out in docs/evidence-2026-12.md: 82 prices came down (`js/late_prices.js`), starmetal from 14.7
  to 2 million coins an hour. No list stops coins piling up; there is only so much to buy.
- 23 Dec (wording, second pass): the owner asked for the humanizer guide over every line. About 15,500 strings read, about 570
  changed in 97 files: short last sentences, repeated joke shapes, help pages that read like documentation. Facts fixed on
  the way (Wanted pieces read "Good for Good for...", a bow does not need arrows, Hettie's town). docs/voices.md rule 3 has the
  habit to watch.
- 23 Dec (programme step 3, evidence): no balance changed. `scripts/sim-late-economy.cjs` plays two heroes past hour 400,
  `scripts/sim-skill-hours.cjs` gives hours to 30, 60 and 99, and `scripts/play-first-hour.cjs` now does what a person does
  where Home's button leads nowhere and logs each time. Findings: docs/evidence-2026-12.md. In short: rent is 8% of late
  coins, so it stays; coins pile up from about hour 135 because late goods sell for so much; Scholarship 99 takes 10,300 hours;
  Enchanting has nothing to repeat before 25; no quest stall at 65 to 80. Found and fixed: pages the hero had left were kept
  in memory (`tests/page-memory.cjs`), and a tooltip error.
- 23 Dec (every picture redrawn by hand, asked for by the owner during the clean-up, before programme step 3): committed
  on `claude/confident-darwin-sbnqyu`, not pushed until the owner says so. The owner picked hero sample A ("but they look
  like they have buck teeth": the mouth is closed now), then asked for the same hand on "every single asset", the towns
  and all scenery included, with old and new side by side. `docs/hand-art.md` is the style and `js/hand_kit.js` the kit.
  **Drawn**: 2,502 pictures in `js/hand_*.js` (creatures front and side, bosses, tower floors, fable beasts, every
  item, tool, weapon, rare find, tree, rock, thieving mark, icon, emblem, decor, crop and egg), the hero in every cut,
  pose, hat, tunic and cloak (`js/hand_hero.js`, `js/hand_dress.js`), held things as their own drawings
  (`js/hand_grips.js`), the hearth, the cottage, the town houses, a painting for every trade in every town
  (`js/scenery*.js`), sixteen fight backgrounds. `js/hand_route.js` puts all of it over the older art.
  `tests/hand-art.cjs` fails when a subject has no drawing of its own. **Order matters** in index.html: the kit, the
  numbered parts, the dress and hero, scenery.js, the lands, the places, and hand_route.js last. Found on the way: the
  writing pass had broken the empty Ranch's button (fixed; `tests/markup-balance.cjs` reads every page for it). The
  old game lost the middle of a fully bonded companion (drawn whole now). **The stations** (`js/hand_work_*.js`,
  js/work_scenes.js): every bench, tool in the hand, pile and small life; tools keep their real lengths. **Marks**: a
  few painted marks had come out as Norse runes, a G, zodiac signs or a `>_` prompt; every one is invented now, and
  spires carry a weathercock, never a cross. **Sizes** in js/real_size.js are measured on the whole drawing (horns,
  hats, a chimney). **Fight words**: "<creature> defeated" stands over the middle line; the under-stage panel and that
  line share the class `cw-next`, so a rule for the panel is written `.panel.cw-next`.
- 22 to 23 Dec (the clean-up of anything that reads as AI-made, asked for by the owner before programme step 3) —
  committed on `claude/confident-darwin-sbnqyu`, not pushed until the owner says so. The owner chose: rewrite all the
  writing, change every screen on the findings list, redraw the 34 villagers and the towns' houses, and rename ten
  places and people. **Done, the screens** (`tests/plain-look.cjs`): no middle dots, stylesheet capitals, side
  stripes, typed sparkles, chevrons, "≈" or emoji, no gradients on buttons and strips; the marks text uses are drawn in the game's own
  font (`scripts/build-marks-font.py`); a skill's extras sit beside the picked thing, never under the list; Today is a
  list of three jobs; the boss card says "You can take him on now." only when nothing blocks it; a quest says who pays
  ("Orrin will give you"); About is short and the makers' tools need `#tools` or `settings.dev`; the built file carries
  no notes (`scripts/strip-comments.cjs`). The owner then approved the samples ("Love all of those
  from the suggested updates", 23 Dec) and the rest was built. **Names**: Willowbrook is Withy Green, Ironpeak Hold Cold
  Edge, Gloomfen Mucklefen, Emberfall Citadel Smeltham, Skyreach Highstairs; Elder Wren is Elder Peg, Kael Dob the smith,
  Seren Abbot Tull, Lysa Nan Poole, Vess Quartermaster Bax. The ids in the code are the old ones on purpose, and older
  saves are renamed on load (`DQ.renameOld`, `DQ.SAVE_REV` 2). **The writing**: every quest, letter, person, creature,
  item, restoration and message, to `docs/voices.md`; each quest has its own thanks, and an unfinished restoration says
  how the place stands now (`D.PROJECT_NOW`, js/journey.js). The second endings of the `who` twists are the only old
  lines left, because programme step 8 removes them. **The faces**: 34 hand-placed portraits (`js/pixel_faces.js`,
  `tests/villager-faces.cjs`). **The towns**: each town has many kinds of house of its own (`js/town_homes.js` and one
  `js/town_homes_<town>.js` each) and the wide work scenes no longer mirror themselves (`js/skill_backdrops.js`,
  `tests/wide-backdrops.cjs`).
- 22 Dec (the programme, step 2) — committed on `claude/confident-darwin-sbnqyu`, not pushed until the owner says so.
  **Gold is act now** on every button that starts or commits something, small shop buttons included; green is only done
  or enough, reward chips and coins are plain grey, red is a boss, danger or low health (`css/colours.css`,
  `js/control_language.js`, `scripts/audit-colours.cjs`, `tests/action-gold.cjs`). **One home per thing**: the portrait is
  only a picture, the running task is only on the Now card (its XP an hour in the tooltip), a quest's count only in the row
  under the menu. **Welcome Back** (`js/welcome.js`) lists discoveries, studies and beasts with the notes, its main button
  goes to the biggest news with a pale Carry on beside it, and the door note and cook-next offer are back; the
  `returnExtras` chain, "Since you left" and Decide later are gone. `tests/hook-callers.cjs` fails when a wrapped hook
  has no caller. **Ranch** tidied (each fact once, tags clear of the beast, no search). **Faults**
  (`tests/small-faults.cjs`): the Field guide's region chips, the order of layers, a toast that covered a gold button,
  buttons that stay pressed now blue, and the desktop window's minimum raised to 1216 × 740 (set in `desktop/main.cjs`;
  Electron itself has not been run here).
  **Next**: the clean-up above, then step 3 (evidence).
- 22 Dec (the programme, steps 0 and 1) — `docs/programme-2026-12-22.md` is the approved plan, one step at a time: each
  step is built, reported and then waits for the owner. **The owner says when anything is pushed**, the branch included,
  which overrides AGENTS.md's merge early for this work. **Step 0** (save protection): the untouched save is kept from
  before an update that converts it (`DQ.SAVE_REV`, js/state.js; raise it by one in any such change), the desktop opens
  the previous save when the current one is damaged, and `tests/save-safety.cjs` opens nine sample heroes
  (`tests/heroes-harness.cjs`). **Step 1** (rule breaks): paid offers stay open (`js/kept_offers.js`), Mother Silt's
  Ledger shows both rewards and sells the other later, the Warden's greathelm grows with Defence
  (`js/ledger_rewards.js`; docs/combat-balance.md has the boss table), Wyrmslayer says 80 (`tests/rule-breaks.cjs`).
  Checks: 54 affected test files, 50 passed first time; `readability-sweep`, `polish-purity` and `play-feedback-ui` passed on
  the retry (timing under load); `ui-effects` hit its 20-minute limit and passed when split into three (it takes 15 to 16
  minutes in a good spell; the old and new game run it at the same speed). For step 2: at 1000 × 640 the top bar cuts off
  Home and Journal and the Ledger's choices run off the page, before and after, so the desktop minimum has to be larger;
  a toast at the bottom right covers the shop's Buy button while it shows.
- 22 Dec (second polish sweep) — `docs/polish-sweep-2026-12-22.md` holds the findings and the owner's twelve answers, in five
  steps. **Step 1 is built** (the bugs and the Full tag): the Wanted tab draws with champions on it; fight call-outs have
  their own places (`placeSplat`, js/ui_pages.js); a full pack is said once, by an amber Full in the top bar, and the bar
  across the page is gone; the People note opens People; Home's step always shows its title and keeps its ribbon.
  **Step 2 is built** (the look): one desk, one heading face, slate ribbons with red only on boss cards, white first-use
  guides and achievements (`tests/look-match.cjs`). **Step 3 is built** (Combat): slate foe card
  and health bars, six white food cards with the rest behind + N more, whole creature names in Where to fight at 1440 × 900
  (`tests/fight-tray.cjs`). **Step 4 is built** (layout and words): one row per need on restoration cards, shop gear cards
  and their panel, the backpack's full width, the rail's names, small letters on main buttons (`tests/tidy-pages.cjs`).
  **Step 5 is built** (the journey): short first tasks in each new skill before Grubnash (`js/skill_tastes.js`,
  `tests/skill-tastes.cjs`), one late-game step and three goals on Home once every boss is beaten (`js/late_goals.js`),
  daily errands that grow with the skill (`DQ.dailySize`) and gathering pages that open on the last pick, else the best
  (`S.lastPick`; `tests/late-goals.cjs` covers the three).
  All five steps are on main (2aab6a2), checked with `tests/regression.cjs` and the tests for the systems each touched;
  the whole suite has not been run since ef6f232. Timing-flaky, to steady when next touched: `ux-roles`, `polish-calm`,
  `world-life`, `combat-backtoback`, `player-feedback-ui`.

## Test runs, 20 to 26 Dec 2026

- Full suite after programme step 10, 26 Dec (80f0089, `--jobs 3`, 41 minutes; the owner's three long runs left out): 265 files, 263
  passed first time. One is flaky under load and passed alone: `opening-routes-ui` (Skip had not ended the opening yet). One failed because
  it held an old rule: `regional-preparation` looked for healing on the boss card, which has counted meals since step 9; corrected and passing.
- Tests for programme step 10f, 26 Dec (57 files the forge, Enchanting, gear, saves and the shared pages touch, in five runs, `--jobs 2`
  or `3`). All pass, none flaky. Brought up to the current rule: `custom-weapons` (short names; voidsteel and starmetal take finishes), `attune`
  (an element's tile is its name), `gear-inscriptions` (a different inscription swaps), `crosslinks` (moving an enchantment takes all of it),
  `farm-crafting-polish` and `finish-step` (one panel, the finish on its own line). Every weapon's combat numbers were compared with the ones
  before, plain and enchanted: 401 the same, none different, so `boss-auto` was not run.
- Tests for programme step 10e, 25 Dec (the 65 or so files Sailing, the beasts, the farm, saves and the shared pages touch, in three
  runs, `--jobs 2` or `4`; the whole suite waits for the end of step 10). All pass by the end. `shape-rule` failed for real when the old
  ranch's styles were taken out: a rule shared with live names went with them. Every selector in the four trimmed sheets has been compared
  with the old ones since. Flaky under load, pass alone: `polish-frame` (it times drawing) and `real-scale` (over its 20 minutes with
  three others beside it). Layout audits on Sailing, Beastmastery and the farm's pens at 1920, 1440, 1280 and 1216 wide are clean but for
  the skill rail's rows (older, for step 12).
- Tests for programme step 10d, 25 Dec (the files combat, the board, Athleticism, time away and the shared pages touch, in two runs,
  `--jobs 3`, plus `boss-auto`; the whole suite waits for the end of step 10). 75 files, all passing by the end. Brought up to the current rule: `athletics`
  (the full gauntlet is a station but not one of the three courses; Recovery's line and its hour away) and `treatises` (Athleticism
  is off the list of gaps). Flaky under load, pass alone: `skill-realism`, `ability-triggers`, `ui-current`. Layout audits on Athleticism (courses, a
  race, the goat, the goat at home) at 1920, 1440, 1280 and 1216 wide are clean but for the skill rail's rows (older, for step 12) and the
  running-task card, which has always had less than 6px round its buttons.
- Tests for programme step 10c, 25 Dec (148 files the making skills, Magic, the shelf at home and the towns touch, in two runs, `--jobs 3`;
  the whole suite waits for the end of step 10). Fixed for real: `depth` (Twin casting out of level order) and `quest-talk` (Brannoc's
  second guild quest never asked for anything, from 10b). Brought up to the current rule: `unique-levels` (the three designs of one piece
  open together), `treatises` (its every-ten-levels check now covers every skill and names the gaps left: Athleticism 15 to 99, Sailing 65
  to 78), `help-lines`, `decor`, `fine-scale` and `suppers` (nine more pieces for the shelf), and `ui-effects` (Early riser is 10% of the
  crop's own time; as a share of an already shorter wait it reads 12%). Flaky under load, pass alone: `quest-combat-controls`,
  `combat-motion`, `skill-realism`, `world-life`. Layout audits on Cooking, Smithing, Crafting, Herbalism and Magic at 1920, 1440, 1280 and
  1216 wide are clean but for the skill rail's rows and the purse at the smallest window (older, for step 12). `boss-auto` was not run: Auto
  never picks a way of casting.
- Tests for programme steps 10a and 10b, 25 Dec (79 files the gathering skills touch, `--jobs 3`; the whole suite waits for the end of
  step 10): 75 passed first time and four failed for real, all fixed since. The hardy and calm animals were only recoloured, so each is
  now a breed with its own shape (`hand-art`); the herd's note had no tier (`note-tiers`); `mastery-guilds` counted 36 pot fish where the
  guild now asks for 150; `farm-crafting-polish` still expected Exploration to be a workbench and had failed since step 7. Layout audits
  on the six gathering pages at 1920, 1440, 1280 and 1216 wide are clean, except the skill rail's rows, 1px too close to their group
  headings at 1280 x 800 (older, for step 12).
- Tests for programme step 9, 25 Dec (the 58 files combat, food, Home and the towers touch, plus `boss-auto`, `--jobs 2` or `3`; the
  whole suite was not asked for): all pass on the branch. `boss-density` quoted the old food advice and was corrected. `bell-raids` is flaky
  under load and passed alone.
- Tests for programme step 8, 24 Dec (the files quests, orders, Home, saves and the board touch, in three runs, `--jobs 2` or `3`; the
  whole suite was not asked for): all pass on the branch, none flaky. What they had not caught, the two-hour play did: Home kept sending
  a new player for more shrimp once Mabel's eight were cooked, because it didn't know the quest's last part is a visit. It does now
  (`Q.talkStep`), and `home-steps` checks it.
- Tests for programme step 7, 24 Dec (the 74 files Exploration touches, `--jobs 3`; the whole suite was not asked for): all pass on
  the branch. Three are flaky under load and passed alone: `opening-routes-ui`, `skill-realism` and `player-feedback-ui` (a spell's
  bolt missed between two looks). `polish-life` missed the shopkeeper's nod on a busy machine, before this step too; its clock is
  now held for that check.
- Full suite after programme step 6, 24 Dec (6f92579, `--jobs 3`, 61 minutes; the owner's three long runs left out): 253 files, 249
  passed first time. Three failed because they held old expectations, corrected since and passing: `houses` and `house-safes` (upgrades
  and the safe have a tab of their own now) and `decor` (47 pieces, with the 34 keepsakes counted apart; corrected while the run was
  going, so the runner called it flaky). One is flaky under load: `work-scenes` read the snow just after the scene was built again; it
  now reads it in the same moment it sees it. The house changes made after the run (the safe's note opens the Upgrades tab, a blueprint
  shows in a guest room or workshop, Start the list above the jobs) were tested with the house, decor and save tests only.
- Full suite after programme step 5, 24 Dec (18d8dc4, `--jobs 3`, 61 minutes; the owner's three long runs left out): 250 files, 245
  passed first time, 0 failed. Five failed first and passed when run again. Two are flaky on a busy machine (`world-life`,
  `opening-routes-ui`). Three were tests holding old expectations, corrected while the run was going (`visual-rollout`, `ux-update`: seven
  shelves in Scholarship; `new-moment`: a sentence reworded on 23 Dec). Those five and five neighbours pass on the final build.
- Full suite after the art redraw and the clean-up, 23 Dec (13ec3ef, `--jobs 3`; `boss-auto`, `ui-journeys` and
  `ui-adventure` left out): 246 files, 229 passed, 3 flaky (`combat-motion`, `opening-routes-ui`, `catch-redraw`; each
  passed alone), 14 failed. All 14 pass since. One was a real crash the redraw had caused: finishing a building stopped
  Town projects redrawing (its thank-you card asked for the picture in the old format). The rest were tests quoting old
  words or names, `docs/skill-depth.md` out of date, a row 2 px taller when its list had room to spare, and `ux-roles`
  clicking a town sign as it was drawn again. The whole suite has not been run again since those fixes; the 14 and
  their neighbours have.
- Full suite on main, 20 Dec (`--jobs 2`, the owner's long sims excluded): 212 passed, 1 failed (`thieving-jobs`, a
  knock-out mid-test; fixed the same day).
- Full suite on main, 20 Dec afternoon (`--jobs 3`): 212 passed, 2 flaky (`polish-peaks`, `work-scenes`), 0 failed.
  Fixed the same day with `rarity-tiers`: the sound-peak measurement is seeded (the cloth sound sat near the -40 dBFS floor,
  and was raised 6 dB to -29.6 on the owner's go-ahead), the work-scene weather checks wait for the change, and the rarity sample pins `new Date()`.

- Full suite on main after the writing pass, 20 Dec evening (0a9eb2e, `--jobs 4`): 218 passed, 3 flaky
  (`real-scale` timed out at 10 minutes alongside others, `visual-audit`, `catch-redraw`; each passed alone), 0
  failed. `catch-redraw` was flaky the run before too (with `beast-capture` and `tap-feedback`). Fixed the same night,
  timing only: `catch-redraw` reads the leap in the same task as the redraw and judges only redraws that came while it
  played; `visual-audit` waits up to 90 s for two kills; `beast-capture` reads the result strip at once and then for as
  long as the game shows it; `tap-feedback` waits for the effect to end; `real-scale` (about 5 minutes alone) is on the
  runner's slow list, so it gets 20. All five passed together with every core busy.

- Full suite on main after the polish sweep, 21 Dec (fae999b, `--jobs 2`, 87 minutes): 226 passed, 2 flaky
  (`combat-motion`, `rarity-tiers`), 5 failed (`polish-mood`, `ability-triggers`, `item-lines`, `note-tiers`,
  `writing-navigation-stability-ui`). Fixed the same night. In the game: the Opening Move could not be chosen (its list
  opened outside the fighter drawer, unseen, and the Notice board had taken its action name; `tests/action-names.cjs`
  now guards the names); the island materials said no kind; a house safe's blueprint raised no toast; a hero who had
  never raided got an empty raid record in the save. In the tests: 109 ordinary quests, not 102; the battle music's drum
  hits no longer draw from the game's random rolls, which made seeded runs drift on a busy machine; `combat-motion`
  allows one long frame between a blow's number and its flinch.
None of these was hidden by changing game logic. Never report the suite green from partial reruns.

## Where the game was (18 to 22 Dec 2026), and the open work then

- `main` builds cleanly and the committed `Play Idlewick.html` matches its source. 133 engine checks pass. A smoke
  sweep opening every page as a fresh and a mid-game hero at 1920 × 1080 showed no page errors, blank pages or
  sideways scrolling.
- Every system in AGENTS.md §5 is built: 22 skills, eight towns with bosses, restoration and grand openings, quests in
  three tiers with twists and choices, the Wanted board and champions, the Field guide, museum and collection, world
  events, the ranch, the cottage with fittings and decor, the barber, tailor and town houses, and the Steam desktop
  host (App ID not set; see `desktop/STEAM.md`).
- The 15–16 Dec desktop consistency and visual rollout work is merged: one colour for the main action (gold since
  22 Dec) and blue selection
  (`js/control_language.js`), the permanent quest row, small unlock notices with New markers, exact unlock
  destinations (`js/unlock_routes.js`), focused farm pens, Scholarship tiers, adaptive boss detail and a 115% cap on
  large windows.
- 18 Dec: ChatGPT's six steps are done. Step 5 (weapons made your own) and Step 6 (modular axes and pickaxes) meet in
  the Forge, Smithing's new category (`js/forge.js`, `js/modular_tools.js`). Requirement tiles are now
  their own route (`DQ.sourceReach`). Crafting has the matching Workbench (bows, crossbows, staves, wands).
- 19 Dec: the 58cc31d full suite's 19 failures were fixed (918c1f7), 1280 × 720 dropped as a target (2901b20), the rare
  pepper, oats and flax finds drawn (fd986c7), and ui-audit, combat-hunting-qa and combat-loadout-ui brought up to the
  current layout (the off-page unlock waits for its page, the quest row, the fighter drawer).
- 22 Dec: "Your fighter" drawer widened from 312 to 352 px (owner's pick over dropping the icons), so Tactics keeps its
  icon with 8 px each side; `combat-journal` checks every tab for 6 px.
- 18 Dec: AGENTS.md was reconciled with that work (quest row, combat drawer, scene height, pens, scale cap, Village
  signs). Every file, test and function AGENTS.md names exists in the code.

### Open work, in order

1. **Keep the suite green** (see Known test problems).
2. **The rest of the five-part desktop review** (started 15 Dec):
   - Requirements: done 19 Dec (every page and tab swept; the capture kit and commission orders brought onto the
     shared need tiles and routes).
   - Motion: done 19 Dec (every activity watched; Reduce effects now turns transitions off, which fixes the chopped
     tree drawn as a sapling; the idle bar keeps its space on recipe and Magic pages so Start never jumps; every work
     scene is 360 px, burglary and heist roofs cropped, the practice yard given its own sky).
   - Layout: done 20 Dec (`audit-wrap` and `audit-shadows` clean at 1920 × 1080 and 1440 × 900; every page
     looked over by eye on a level-45 save; Magic → Runes' Craft button pinned in view at 1440 × 900).
   - Next decisions: done 20 Dec (every skill page shows its next step on a new hero; Sailing's ship parts became
     shared need tiles with routes, and Spellbook lists the next five locked spells, "Lv 6 · 5 to go", the rest behind a
     button). The ship screen was then rebuilt like the forge (20 Dec): every hull needs its Sailing level, shown with
     a lock and "N to go", the ship drawn large on its slipway (js/pixel_ships.js) with parts in shadow until fitted.
3. **Writing pass** (owner: the whole game, area by area, each sent for approval): all ten areas (items, skills,
   towns, abilities, notes and messages, creatures and fights, home and town screens, beasts and farm, people and
   letters, help and first visits) are merged, each kept by its own lines test.

## Approved visual audit rollout -16 December2026

Owner approved the full concept gallery and implementation in recommended order. Implemented shared route/title cleanup, Farm focused pen tabs, Scholarship tiers/slots, sparse skill workspaces, then high-resolution density. Existing art only; no gameplay costs/progression/saves changed.

- Active fights omit duplicate foe/area title; health-bar identification and readiness/actions remain. Source/return controls are transparent, shadowed and labelled; planting/material selection controls are not blanket-restyled.
- Farm: owned-pen tabs with live total produce counts; one active integer-scale yard (2-8x); transparent animal hit targets/focus. Care and market separate, Collect all still in header. Next pen build is an explicit disclosure, no species restrictions. Saved animal ownership/capacity unchanged.
- Scholarship: original book emblem + tier numeral/level/progress, studies list alongside selected benefit/cost/action and active/free slots; narrow layout stacks slots. No new tier artwork invented.
- Magic, Melee/Ranged and trials use full-width workspaces, selected original art and real effect/next-level context. Enchanting separates worn item title, operation and stat deltas.
- High-resolution default zoom caps at115%, then adds actual layout room and extra known-card columns; Interface size remains multiplicative. Baseline1920 and compact laptop behavior retained.

Verification:133engine checks; visual-rollout7desktop/Retina/enlarged layouts;21skill routes at7layouts (147default states, zero page errors/horizontal viewport overflow); boss-density8cases; quest/combat6cases; controls3cases; Farm5checks; farm-scene; study/ranch2sizes; real farm/craft/enchant3sizes; combat arts/trials; skill-materials; study-leads. Matched actual-game1920 captures with granted55levels/coins/items, not progression/native validation. Quest tile test now distinguishes actual navigation tiles in expanded combat from ability selections.

Type-scale source audit stops on19literal font declarations already present in unchanged main control_language.css (verified against origin/main); not introduced here. Historical incomplete full-suite and roadmap caveats below remain. Do not restart full suite automatically in the2GB sandbox.

## Adaptive boss information pilot -16 December2026

Owner approved entry + preparation + reward/payoff, boss first and game-wide audit next. Existing56px boss card now has:
-1080p: live entry checks; separately labelled preparation advice (known weakness/weapon match, packed healing against existing2.5x-maxHP advice and auto-eat warning); accurate next-road payoff or already-open/rematch state.
-QHD/4K roomy viewports: additionally boss level/HP/max hit and special timing. No new forecast calculation and no undiscovered loot revealed.
-Compact: panel <=380logical px, short layouts or enlarged Interface size collapse advice/payoff to existing clickable boss details and a supporting tooltip. Required level and blockers stay visible. Original focused button is retained on live updates.

No global scale.js changes: the game-wide high-res density/scaling rollout remains pending audit and owner choices. Container width/effective height respect laptop room; display-tier extras add information within this card only. Combat, costs, progression and save rules unchanged.

Verification: boss-density8viewport/scale cases; boss-entry6desktop/Retina cases; quest-combat-controls6cases; combat-journal, control-language3cases;133engine checks. Actual matched1920x1080 captures,1280compact and2560expanded inspected. Granted levels/food are fixtures, not pacing/playtest evidence. Historical roadmap0.9 heading failure and incomplete full suite below remain unresolved; do not restart the full suite automatically.

## Boss portrait and entry checklist - 16 December 2026

Owner chose portrait + entry checklist. Next boss card reuses original art at56px, shows actual required/current Combat level and live opening-preparation/supply blockers, labelled Can challenge or Locked (Can rechallenge after victory). Remains a neutral details-navigation button, never starts a fight. UI.B.bossentry updates in place without replacing the focused button. No gameplay gates, balance or saves changed.

Verification:133engine checks; boss-entry and quest-combat-controls at1920/1280/2560/3440/3840 and1440x900@2x; combat-journal and shared control tests pass. Actual matched combat screenshots inspected. combat-roadmap navigation portion passes, but its interface0.9 heading assertion fails on BOTH this build and unchanged7faa8d9 baseline:36px button /0.9 equals40, while old assertion requires <40. Not changed as part of boss scope, not a new regression or all-green-suite claim.

## Illustrated quest strip and icon spacing - 16 December 2026

Owner approved illustrated objective strip plus focused spacing polish. Existing objectivePicture supplies art; undiscovered creatures remain silhouettes. Each objective shows art, label, count and live progress bar; ready state has green completion/return feedback. Tracker stays48logical px (the existing laptop UI zoom renders it smaller). Spell, food, ability and shared icon controls now have distinct icon/text columns/gaps, no negative icon margins. No quest rules or combat balance changed.

Verification:133engine checks; quest-combat-controls all6desktop/Retina sizes; illustrated-tracker partial/ready/done states at1920/1280; quest-journal-ui4desktop layouts; shared controls1920/1280/2560. Actual matched combat and Scholarship comparisons inspected. Prior full-suite caveats below remain.

## Global controls, active combat and permanent quest row - 16 December 2026

Owner approved compact page tabs beneath a permanent accepted-quest row, and labelled magic charge plus cast flash.

- Shared control coverage now includes every button family, late-mounted dialogs and active-combat tiles. Actual action keys distinguish commit/configure/navigation; art hotspots and inventory/equipment slots retain geometry and readable type. Active ability tiles use explicit icon/name/trigger grid positions, no legacy screen-reader-only names, no overlapping outlines. Existing ability handlers/rules unchanged.
- Magic charge uses the existing engine st/spellEvery timing, a labelled percent bar and Cast! feedback on the real spellcast event. Calm/reduced-motion gets an inset highlight, not a glow. No timing, damage, runecost or balance changes.
- New js/quest_tracker.js replaces old multi-chip quest pins with one permanent native dropdown of accepted active/ready quests below the top menu. Existing S.pins saves selection; UI.questProgress supplies live objective counts. Next step and Details use existing routes, never auto-accept or auto-claim. Completed quests leave the picker; empty state routes to offers. Independent restoration tracker remains available.
- Existing shell gaps, HUD padding and page tabs compacted; combat stage flexes to leave all abilities/food/footer controls within the window. No phone redesign. Compare 1920/1280/QHD/ultrawide/4K and Retina CSS viewport tests; granted-level/item fixtures are layout evidence, not progression playtests.
- Existing quest journal test updated to scope detail controls now also present in permanent tracker, and to assert the replacement tracker instead of removed #pins content.

- Verification:133engine checks pass. New quest/combat test passes1920x1080,1280x720,2560x1440,3440x1440,3840x2160 and1440x900@2x, including save/import choice, no-spend picker, project+quest coexistence and footer fit. Real engine spellcast verified Cast! feedback.212screen captures across46routes report0page errors,0horizontal overflows and0unannotated visible controls. Updated journal flow passes acceptance, live counts, reward reveal and4desktop layouts. Historical incomplete full-suite caveats remain below.

## Shared action language - 16 December 2026

Owner approved "Recommended: green actions, blue selection" after the all-screen visual audit/prototype. Preserve distinct skill layouts and existing gameplay, progression, costs and saves.

- Added presentation-only `js/control_language.js`: existing action keys receive semantic roles rather than inferring meaning from `.primary` or button wording. Green commit/start, blue selected/configured, neutral support/navigation, slate Stop and red destructive. Normal and compact controls share readable Rubik labels, with separate focus and disabled states. Source routes and selections do not start/spend; world hotspots/equipment rarity remain specialised.
- Added `css/control_language.css`, loaded first in `@layer controls`, so one role skin outranks historical page skins. Main shell retains its character. Farming's bulk field actions are secondary to selected-plot action. Contextual project actions follow their actual next step.
- Fixed Magic Runes/Alchemy's invisible selected stage: real choice list left, complete scene/details/actions right, requirements before existing Start; controls wrap and task scroll remains available. Scoped equipment-grid minimum and Mastery heading spacing fixes address audit findings.
- Updated AGENTS/rules-history to the owner-approved roles. Updated the shape test only for explicitly annotated semantic controls; type-scale desktop/laptop scope follows owner desktop-only target.
- New `tests/control-language.cjs` exercises actual start/stop/plant plus navigation/selection purity, role/hover/focus and Magic geometry at 1920x1080, 1280x720 and2560x1440. Matching actual-game BEFORE/AFTER images captured with the same inputs and viewport; not mockups.
- Focused verification:133engine checks; new control-language test passes all three desktop sizes; farm-crafting, study/ranch and material-source checks pass. Type-scale passes every page at1920/1280. Shape test reports0clickable,0inner-border,0corner problems and0page errors, but one pre-existing non-clickable Combat journal-drawer ring remains flagged (not an all-green shape pass). Alchemy live costs/order independently checked at all three sizes.
- Historical post-farming full suite was INTERRUPTED at09:09GMT because its workers exhausted the2GB sandbox alongside release checks. Partial run:24pass,5fail of203 planned (script-removal,ui-effects,hearth,polish-calm,readability-sweep), not a completed suite. Polling stopped. Do not conflate that old-build partial run with focused verification here or restart automatically. Earlier full-suite caveats below remain.

## Farming and crafting-family grouping - 16 December 2026

Owner: "apply the farming and crafting-family tweaks. See if there are any other UI refinements". Keep changes small, preserve page character and game rules.

- Desktop Farming: seed choice, selected plot feedback/plant or harvest, bulk field actions, replant and seed-shop link now share the supplies column. Compact single-row header reclaims vertical space; the existing scene is cropped from the sky, keeping ground/pixel scale. Pens/market use their existing controls.
- Recipe-family workbenches: selected output portrait, XP/time, requirements/source routes and existing Start/Queue are grouped in reading order. Only idle progress bars are hidden; running progress remains. Existing categories, discovery gates, methods, source routing and recipe logic are preserved.
- Additional refinement: Enchanting's existing specialist sheet now reads gains, requirements and its action. The shared feedback hook respects that order. No new panel/system and no changes to enchant costs.
- New farm-crafting-polish browser test exercises actual selected-plot planting/harvesting, recipe start/stop, benefit/cost/action order, output art and reachable actions at 1920x1080, 2560x1440 and 1280x720. Visual fixtures grant levels, coins and a few inputs: not natural pacing evidence.
- Verification: engine 133/133. New farm-crafting-polish passes at all three sizes including actual enchant spending/upgrading. farm-scene, farm-pens, ui-farming and skill-materials pass. study-ranch-polish passes. desktop-actions timed out at a Combat track click under concurrency, then passed isolated in 41.5s (flaky). polish-purity Node simulation passes (6h, 47,929 rolls) but its browser portion exceeded the 180s focused-run bound; not a browser-purity pass. Earlier four full-suite failures remain open; never claim a completely green suite from focused tests.
- Owner additionally requested actual-game before/after screenshots for future visual amendments. Deliver matching viewport/fixture comparisons with changes.

## Scholarship and empty Ranch polish - 16 December 2026

Owner: "Ok. Tackle those next" (Scholarship grouping and Beastmastery's empty state). Small presentation changes only.

- Scholarship's selected study now reads name, benefit, XP/duration, requirements, then the existing Start control. Active/studied/locked states and the same start/slot/cost rules remain. The shared player-feedback render hook no longer moves this study's costs above its benefit; other recipe pages are unchanged.
- Empty desktop Ranch keeps the original pens/hatchery column. The unused Care area becomes a compact "Your first companion" panel linking to the existing Capture catalogue. It describes crafted kit/bait without revealing unnamed beasts, granting anything or starting capture. The existing egg guide stays beside the pens; no duplicate button. Owned-beast care and the phone ranch are unchanged.
- New tests/study-ranch-polish.cjs checks both desktop sizes, benefit/cost/action order, real study start, Capture and eggs routes, and no spending/action start from navigation. Existing ranch and study-leads tests pass. Engine: 133 checks pass. Screens checked at 1920x1080 and 1280x720, no page errors/horizontal overflow.
- This focused verification does not erase the four unresolved older full-suite issues recorded below.

## Restrained desktop polish - 16 December 2026

Owner approved the immersive Combat/Town concepts but clarified: only slight movements and tweaks, no major UI changes. Reduce wasted space without adding information or changing progression.

- Existing Combat journal now uses its existing edge drawer at all desktop widths, not a permanently docked 300px column. The fight keeps that width; Gear/Tactics/Stats and abilities/food remain existing controls. No replacement combat screen or new combat mechanics.
- Gathering and recipe scenes share one viewport-height rule (360px at 1920x1080, about 245px at 1280x720). Keep the existing pixel scale/backdrops and ground anchoring. The gathering grid row now matches the actual scene rather than retaining an empty 480px slot.
- Town stays the clickable original village. Existing Needs/Give/Finish signs retain text; restored places get a visible Restored label and a selectable Restored count in the legend. Material rows are stacked cleanly and project actions stay below the detail rather than the panel bottom. No extra completion gate.
- Shipyard hull cards get a bounded compact row and material actions keep their grouped rows.
- Already implemented, not missing: js/project_tracker.js + css/project_tracker.css. Pin a restoration using its card's pin; the strip appears beneath the top menu across pages. Click its title to switch town projects. Hidden with no valid pinned project. This is not a multi-quest switcher. Origin: ChatGPT Project Tracker concept 14 Dec, Claude v277/e67e14a; docs/rules-history.md entry 14 Dec.

Evidence: final combat-journal and project-tracker tests both pass without retry. Materials, shipyard and town-walkers checks also pass. 133 engine regressions pass. Desktop fixture sweeps at 1920x1080 and 1280x720 have no horizontal overflow or page errors across nine affected screens. Six skill-scene heights agree at both sizes. Captures include active combat and the tracker picker. Granted-level/inventory fixtures do not establish natural pacing.

Prior published 201-file suite completed: 190 first-pass passes, seven passed on isolated retry, four unresolved. script-removal and ui-effects timed out; polish-life failed keeper-nod timing; ui-fit failed top-menu/hero separation at 1000px. This is NOT an all-green release claim. No gameplay changes made to hide those failures.

Suggestions only, not implemented: Scholarship put selected benefit beside cost/start controls; Beastmastery use empty care area for the existing first-capture route; Farming keep seed/action/plot feedback close; crafting family selected output and material-source actions on a common line where room permits. Preserve specialised layouts.

# Idlewick — current handoff

This repository contains the current game source and the generated `Play Idlewick.html`. It supersedes the older imported dashboard layout. The user wants to continue in Codex Cloud from Windows.

## Desktop consistency review - 16 December 2026

This pass implements the approved consistency fixes, not a replacement UI or a balance update. Source and generated single-file game are delivered together. Ordinary unlocks retain small notices and persistent New choices; genuinely new systems retain their larger moments.

### Changes

- Projects show actual held / remaining materials, Used labels and delivered progress. Source actions stay separate from Deliver. Ship parts show fitted progress, actual held / remaining counts and separate source / Fit actions. Fitting costs use the shared passive requirement tile.
- Unlock requirement totals are not capped at the required amount. Drill cards display their actual modified duration and offer equipment navigation if the weapon is missing. Recipe depth guidance remains visible behind level gates.
- Work-rig impacts align to the rendered 20-frame cycle, including archery target and bag impact feedback. Background asset prefetch retries rather than remaining permanently suppressed.
- Contrast, locked-choice text, button spacing, item-use row spacing and the full-backpack warning are corrected. Existing tabs retain their roles and selection state; mixed tab groups gain valid wrappers, hidden decoration no longer gains tooltip focus, and page/achievement scrolling is keyboard accessible.
- Fixed a real Skilled beasts render crash: salamander toe strokes passed a numeric material index as a fixed colour. They now use the intended dark skin colour.

### Verification and limits

- 133 engine regression checks passed on the final game. Six release-focused files passed without retries: project-tracker, unlock-routing, shipyard, skill-materials, unlock-new and creature-polish-6. Other focused motion, scene, readability, scale and reduced-effects checks passed separately.
- Final axe scan: 41 standalone page states, zero reported violations and zero page exceptions. Earlier expanded scan covered 143 page/tab states; remaining contrast findings were fixed and targeted rechecked, including all 31 Shop states. A separate full-backpack warning check returned zero violations. This is automated fixture coverage, not a blanket accessibility certification.
- Buffer/overflow sweeps: 41 generic pages at 1920x1080, 2560x1440 and 1280x720, plus specialised layouts. Final repeat on Projects, Sailing, Cooking and Crafting: zero controls within the audit's 6px threshold and zero overflow findings. Alternate-tab buffer coverage is not exhaustive.
- Rendered all 1,234 catalogue destination handlers in-browser without starting work or spending items. Initial Beastmastery render errors exposed the salamander bug; all 28 Beastmastery routes passed after its fix. Twelve representative destination buttons were physically clicked; do not claim every notice was pointer-clicked.
- All 29 work rigs passed 20-frame finite/contact rendering and beat-grid checks. Active scene checks covered ordinary gathering/artisan rigs, melee/ranged drills, Athletics bag/dodge/recovery, capture, sailing, burglary, heist, charted exploration, hunting and growing-crop hoeing, including return navigation. Capture is action-phase based and did not show all 20 frames during the short sample. Do not equate numerical frame coverage with a human playtest.
- Inspected representative Projects, Sailing, Cooking and Melee screens at 1920x1080, 1280x720, QHD, ultrawide, 4K and 1440x900 at 2x density (24 captures). Fixtures grant levels, coins and sometimes items; not first-hour pacing evidence. More spare space remains on Sailing and combat techniques; do not redesign them without owner approval.
- Reviewed 88 skill/level states (22 skills at levels 1, 15, 50 and 99). Most decisions have visible actions or explicit prerequisites. These fixtures raise levels without completing projects or granting discoveries, so unchanged low-level lists are not evidence of missing content. Farming seed choices require owned seeds, Enchanting is gear/rank driven and Beastmastery has separate Capture/pen tabs. Defence/Health share combat rather than dedicated decision pages. Potential future improvement: clearer passive-skill benefits and later-rank preview; this was not silently invented in a consistency pass.
- The initial 201-file suite on the earlier snapshot was NOT clean: 174 passed, 15 flaky and 12 failed. Subsequent isolated reruns cleared affected layout/notification/polish failures. Full script-removal workers terminated twice without a result; its base maths/29 safe defaults and targeted removals of review_accessibility, work_rig, ui_meta and shipyard passed. ui-effects failed once at holdline offline; unmodified main subsequently passed all 53 effects/16 tricks. Final current-build retry failed at keen forecast instead of holdline. Both are unresolved intermittent effect assertions; baseline main passed, which does not prove the current failures harmless. No effect/gameplay logic was changed to hide either assertion. Never report the entire suite green from these partial reruns. Owner-reserved boss-auto, ui-journeys and ui-adventure were excluded.

### Playing

Download `Play Idlewick.html` from main using GitHub's raw-download button, keep it in a permanent folder and open it in a desktop browser. No server or installation is required. Before replacing a played copy, use Settings > Save data to export a backup, then import if needed. Continue using the same browser and file location.

## Unlock notification revision - 15 December 2026

Owner chose small notices plus New identifiers for ordinary unlocks, even on the skill page. Full on-skill moments remain for genuinely new systems and skills. `js/fx.js` classifies numeric `feature:<skill>:<level>:<name>` catalogue entries as toast; non-catalogue system announcements retain their existing treatment. `js/unlock_new.js` stores earned/unacknowledged entries in the existing `seen` map, shows named New choices on the relevant skill page across catalogue tabs and marks matching visible cards. Only explicit selection clears a marker; rendering, automatic task choice and visiting a tab/page do not. The New choices open read-only unlock destinations, never start work or equip gear. No prior content is retrospectively labelled New.

This is a focused delivery, not completion of the wider desktop review. Initial accessibility evidence found real contrast and ARIA failures; the 102 captured screen/tab states are not complete coverage. Buffer/overflow broad sweeps timed out and must be rerun in bounded page batches. Requirements custom rows (Projects and ship fitting), active motion inspection, complete clicked unlock coverage, layout and per-skill next decisions remain open. Do not claim these audits passed.

Checks: 133 engine checks and note-tiers passed. New `tests/unlock-new.cjs` checks on-skill side notice, persistence through page visits/save validation, explicit-selection acknowledgement, exact recipe route and no gameplay mutation at 1920x1080 and 1280x720. Existing unlock-routing passed, including Burglary as a system moment. Screenshots use an isolated Crafting 2 hero with no gifted ingredients. Full suite not run.

## Start here — Idlewick desktop handoff, 15 December 2026

Luke is moving development elsewhere. GitHub main at https://github.com/lukeharkness94-cmd/idlewick is authoritative. Last gameplay commit was `5885e23`. This handoff adds documentation only. Older entries below this section in HANDOFF.md are historical. Do not restart the December 4 plan or overwrite newer changes.

### Resume safely

1. In a clean clone, switch to main and run `git pull --ff-only origin main`. Read AGENTS.md and the newest HANDOFF.md entry. Compare current HEAD with `5885e23` before taking up findings. Start a short-lived branch. No pending workspace patch is needed.
2. Luke approved a five-part desktop consistency pass. Resume the remaining review when asked. Keep gameplay, costs, progression and save behaviour unchanged. Ask before introducing further visible design choices. Use the existing pixel art. Focus on laptops and desktops, including Retina. The phone version is separate.
3. Edit source files. Rebuild with `python3 scripts/package-game.py`, commit the generated `Play Idlewick.html` alongside its source, run `node tests/regression.cjs` and the affected browser tests, push the branch and merge tested changes to main in small pieces. Run the repo suite on main per AGENTS.md. Luke reserved lengthy pacing and simulated playthroughs for himself. Exclude boss-auto.cjs, ui-journeys.cjs and ui-adventure.cjs unless he changes that instruction. Report retries and failures separately.
4. Send Luke the latest single-file game and screenshots at 1920×1080 and 1280×720 with fixture details after each visible change. Do not rely on files in an old chat. The test runner prints its screenshot directory.

### Already on main

The previous play notes through `42b1d7e` cover separate full-screen unlocks on the relevant skill and right-hand cards elsewhere, visible Trial Tower gate at Combat 10, foe arrival before impact, source buttons beside passive requirements, readable away time, the Fishing cutaway and catch motion, and distinct Projects and Cottage icons. The pinned tracker keeps delivered and held totals, substitutes, progress bars and its own separate source actions. The effects comparison found identical gameplay rolls and save state apart from the effects preference.

### Five-part review and outstanding work

1. **Requirements.** `5885e23` changed js/skill_expansion.js and css/hearthside.css. Inventory prerequisites on locked skills and the unlock roadmap show the item name, actual held / required count, Kept or Used, a passive item tooltip and a separate source button. Gates and spending are unchanged. tests/skill-materials.cjs checks Crafting, Farming, Hunting and Smithing at both desktop sizes. Its isolated hero has seven copper ore and no tin. Clicking the copper source opens Mining without starting work or spending ore. The earlier shared tiles are in js/needs.js. A complete sweep of alternate tabs, project deliveries, ship fitting and other custom rows remains open. Preserve actions such as Deliver and Fit.
2. **Motion.** Seven targeted tests passed on the latest game build. No additional animation edits in this pass. The tests cover work progress, tool contact, scenes, fishing catch redraw, farm motion, the motion clock and milestone previews. Still inspect active cycles visually, especially less common activities, reduced effects and returning to a running action. A static skill page alone cannot establish motion quality.
3. **Unlock routing.** (Claude, 15 Dec: Bronze arrows now opens its recipe in its own category, and Burglary and Heists carry their skill, so they are side cards off Thieving and moments on it; `tests/unlock-routing.cjs`. A sweep of every `D.UNL` entry found the 503 that name a recipe or spot all route exactly, except the two unheard secret recipes the card already skips. The 716 that name neither (crops and livestock, hunting and beast tiers, gear, abilities, arts, spells, methods, perks) only open the skill page on its last tab; awaiting Luke's decision.) Originally: investigation only. Start here. Check these candidates in a fresh isolated profile before editing.
   - js/engine.js removes batch suffixes from unlock names. js/fx.js matches recipe names literally. At Crafting 2 compare Bronze arrows with the recipe Bronze arrows (12), id craft_arrow_bronze. Verify the notification opens the exact recipe even from another category.
   - js/thieving_jobs.js emits feature:burglary at Thieving 6 and feature:heists at 15 with a page but no skill. js/fx.js unlockPage expects a skill for feature events. Test from Home and from Thieving, then click through to the right tab. Preserve the separate location and feature announcements.
   - Check Grow Onion from Livestock, Keep Cow from Crops, Hunting and Beastmastery tier changes, and combat arts or spells after visiting Practice, Runes or Alchemy. Inspect js/guide_materials.js, js/combat_skills.js and js/ux_update.js for existing selectors. Never auto-start, spend, equip or change a spell merely by browsing. Test simultaneous unlocks, explicit quiet settings and the existing away summary. Relevant tests include new-moment, note-tiers, first-visit-reveals, thieving-jobs, guide-links and polish-purity. A complete unlock-by-unlock verification has not been done.
4. **Layout.** The automated sweep ran on the frozen pre-gate build `42b1d7e`. Wrap, shadow and 130% overflow audits were clean. The buffer audit found one issue at all three sizes. On Town Projects, Deliver 12 and the neighbouring route icon are 4px apart, below the 6px minimum. Check js/journey.js project bundles and the matching CSS. Reproduce on current main before adjusting the gap. Recheck every audit on the new build. Also review unnecessary blank space manually. The automated scans cannot judge that.
5. **Next decisions.** Initial level-30 screenshots of 27 views were captured with 25,000 coins and granted skill access. This fixture does not represent natural progression. next-preview.cjs passed, but that checks placeholder copy. The per-skill recommendations are still outstanding. Check whether the player can see the next meaningful choice, its effect and how to reach it on fresh and progressed saves. Include Athletics in the current game. Avoid adding systems just to fill space.

### Reproduction and evidence

The build at `5885e23` passed 133 engine checks, skill-materials, opening-skill-gates and item-navigation-ui. The separate seven-file run passed work-progress, skill-realism, work-scenes, next-preview, farm-scene, motion-clock and catch-redraw with zero retries. No complete suite run occurred on this exact revision. The earlier 196-file result included focused reruns on several revisions and three excluded long simulations. No defaults-only completion claim is supported.

For browser tests install Playwright and its Chromium runtime or set CHROMIUM_PATH to a compatible Chromium executable. On a small machine use one runner worker. For standalone layout scripts, serve the rebuilt game with the repo preview and set IDLEWICK_URL to its local URL. Use the granted mid-game audit fixture.

```sh
python3 scripts/package-game.py
node tests/regression.cjs
node scripts/run-tests.cjs --jobs 1 skill-materials.cjs opening-skill-gates.cjs item-navigation-ui.cjs project-tracker.cjs desktop-actions.cjs
export SIZES=1920x1080,1440x900,1280x720
node scripts/audit-wrap.cjs
node scripts/audit-shadows.cjs
node scripts/audit-buffer.cjs
UISCALE=1.3 node scripts/audit-overflow.cjs
```

## Start here — Claude handoff, 4 December 2026

Luke approved moving the reviewed build to main after seeing the outstanding test results. This is a one-time release decision. The normal regression and merge rules in AGENTS.md still apply to subsequent changes. The last implementation/evidence commit before this handoff is `cf50de7`. Main previously pointed to `d120c14`. Use the Git history between those commits to distinguish earlier December work from the skills pass.

### Task 9 — Non-combat depth ladders (complete)

All sixteen non-combat skills now show eight milestones apiece. Five cover shared progression and three gold-edged entries explain decisions specific to the skill. The underlying reward checkpoints still unlock at their original levels. The five combat ladders and second wind await the separate combat brief. The implementation landed in `87d97a8`. See [the generated skill ladders](docs/skill-depth.md).

### Task 10 — Acceptance checks (defaults-only completion still open)

The pre-pass comparison verified 409 non-combat recipes, 156 registered spots, all 763 original item IDs and the reward checkpoints. An imported hero retained the active quest and queue and resumed Fishing. Both optional Scholarship leads passed Luke’s criterion when they appeared in the journal with **Accept quest**. The pass recorded 129 engine checks and 430 layout cases passing. See [the acceptance report](docs/noncombat-pass-acceptance.md).

The original in-scope suite had 107 first-run passes, 15 retry passes and seven persistent baseline failures. Claude’s subsequent triage recorded 131 passes, four flaky tests and three outstanding combat failures across the broader suite. Use the [latest triage](#baseline-triage-4-december-claude) for those failures.

**Defaults-only run, 14 Dec 2026 (automated, not a playtest):** a Node driver on `tests/page-harness.cjs` played fresh heroes on the defaults (Auto board, Steady, Home's Next step, quests as offered). Three fixes landed on `claude/defaults-run` with `tests/journey-defaults.cjs`: Home no longer asks for ability slots or swaps while the board is on Auto (it parked at Old Tusk on "Swap Power Strike for Aimed Shot"), boss food cooks the dish that heals most (it met Frostmaw with sardines), and the weak-spot tip names the best owned weapon of the kind and never one an owned weapon outclasses (a bow hero swapped a bronze warhammer and the iron sword for 48 hours at Barnacle); the rest tip no longer shows mid-fight. With them, sword, bow and staff heroes played live beat every boss to Pyrrhax first try (about 235 to 265 hours), then Home parks at Skyreach on "Prepare Farming for Cloud Harvest" (Farming 80 and Fishing 88 for the storm_breaker chain; the boss itself needs only Combat 95). With that tip skipped the sword hero beat all eight bosses at 532 live hours. By time away (8-hour gaps) a sword hero spent 71 to 87% of credited hours idle from Ironpeak on, out of food in minutes. Open for the owner: the Cloud Harvest gate, food for time away, "Train Magic to N" tips with nothing to press, and the 65 to 85 climb at Emberfall (about 200 live hours). Task 8 remains on hold.

### What you are picking up

| Area | Shipped behaviour and evidence |
|---|---|
| Desktop and opening | The integrated history includes Wren’s letter before the creator, skill readability and Magic workspace changes, restored desktop work animations, laptop scaling and stable combat controls. The December opening and return pass added offline taper and queue recovery, separate opening objectives, the Goal Board, Mossbarrow preparation and Old Tusk pacing comparisons. See [December build notes](docs/muse-december-build.md) for the measured opening paths. |
| Protected skills | Fishing, Mining, Thieving, Farming and Hunting have regression coverage for their established mechanics. Successive Mining collapses cost three swings each. Keep Hunting lure knowledge distinct from Beastmastery capture. |
| Six existing skill decisions | Woodcutting previews coppice uses and its long goal. Cooking presents seasoning and travel meals. Smithing explains shared heat and coal savings. Crafting previews matching gem sets. Beast cards name their tricks. Carpentry describes its permanent one-time skiff refit. Carved village signs were [approved and built on 4 December](docs/carpentry-core-proposal.md) (`js/carved_signs.js`). |
| Sailing | The later shipbuilding brief superseded the initial three-rig design. Players assemble an inexpensive first skiff from parts, build towards five hulls with gathered materials and metal fittings, outfit ships between hull tiers and select destinations and loot, explore or trade orders. Ships are built only on this ship screen: Carpentry has no whole-boat recipe and every route to a boat opens its hull here (13 Dec 2026). A voyage's default is the ship's last order, type and destination (`S.shipLast`, `DQ.voyageDefault`); before any, a trading run to Gull Rock; Departures, the queue and time away read it. The shipyard opens the shared Sailing milestones panel. Its parts view fits narrow panels. See `js/shipyard.js` and `tests/shipyard.cjs`. |
| Herbalism and Enchanting | Goodtrail uses the existing trail scent blend. Brewed bonuses start at their original strength at the recipe’s unlock level and rise linearly to 10% stronger at Herbalism 99. A brewed batch keeps its strength. War Brewing (Potion of Might) is Tier I research (13 Dec 2026; docs/proposals.md §1, `node scripts/sim-economy.cjs 24 --herb` measures the gap, farming included). Sunbloom, its crop, grows from Farming 14 and its seeds are also sold in Mossbarrow at 300 coins (Gloomfen and Emberfall 200; `D.TOWN_PRICE`, read by `DQ.buyPrice` for the town you stand in). Enchanting attaches one named inscription to an individual gear copy across equipment and storage. See `tests/brew-strength.cjs` and `tests/gear-inscriptions.cjs`. |
| Scholarship and Exploration | Two completed studies reveal optional journal leads. Luke counts each lead as available for defaults-only completion when it appears in the journal with **Accept quest**. Accepting it and claiming the reward are optional. Staged ruins use local observation walks and save regional shortcuts. See `tests/study-leads.cjs` and `tests/staged-ruins.cjs`. |
| Milestones and saves | The sixteen non-combat skills have 128 visible milestones, including 48 gold-edged skill decisions. `js/noncombat_ladders.js` defines the presentation. `D.DEPTH_REWARDS` preserves the underlying unlocks. Read [the generated reference](docs/skill-depth.md) and [the compatibility and acceptance report](docs/noncombat-pass-acceptance.md). |

### Start the next session here

1. Pull current main, read AGENTS.md and this handoff, then make a short-lived branch. Check what has landed since `cf50de7`. Keep this dated handoff ahead of older “continue in this order” lists wherever Luke changed the scope.
2. **Keep Task 8 on hold until Luke sends the separate combat redesign prompt.** All four parts are deferred, including the family statement, trigger labels, a new second wind and the four style proposals. The proposal document was reverted. Preserve all five existing combat ladders and the existing slottable Second Wind. Earlier desktop combat fixes already in this history predate the hold.
3. **Defaults-only completion (14 Dec 2026 run above).** The Mossbarrow "Remove Power Strike" loop is gone: with the board on Auto, Home leaves abilities to Auto. Remaining stalls and proposals are in the Task 10 note above; decide the Cloud Harvest gate and time-away food first, then rerun online and away.
4. Review the [completed baseline triage](#baseline-triage-4-december-claude) before investigating failures. Its three remaining combat cases belong to the separate brief. The opening replay’s Old Tusk readiness and the December quest rewrite’s intended list of 63 quests are also unresolved. Obtain the intended quest list before changing the live catalogue.
5. Before extending other Muse ideas, check the live implementation, [December review notes](docs/muse-december-build.md) and [earlier Part C brief](docs/claude-part-c-brief.md). The latest shipbuilding decisions, sixteen-skill ladder scope, Scholarship criterion and combat hold override conflicting older proposals. Seek approval before building a Carpentry replacement.

### Decisions and order, 4 December afternoon (Claude, from Luke's survey answers)

- **Merged:** carved village signs and the rule that no skill waits on a quest (Smithing, Crafting and Thieving open by doing; `js/data3.js`). Suite: 132 passed, 5 flaky (combat-motion, work-scenes, world-life, readability-sweep, catch-redraw), 2 failed (`ui-effects`, `combat-closeup`, both held for combat).
- **Order Luke set:** combat rework first, then Muse's quest rewrite (three tiers, declared reward types with a build check, Questmaster rebuilt, per-quest pictures; staged builds; relic chains are Story; the main quests do not gate skills), then earlier leftovers, then a full audit.
- **Combat model Luke approved:** Attack is the base hit (1 at level 1, +1 a level, from all damage; weapon bonus on top); sword, bow and staff of a tier are equal; one equipped spell with any weapon on its own cast rate, runes per cast (about a fifth of damage); Defence and Health become attributes at their levels; Second wind automatic at the retreat floor, back to 50% health, once per fight; Athleticism is a rail skill with a three-course gauntlet (speed, dodge, recovery) outside Combat level; four sub-games; eight-step ladders for four skills with no reward lost; seven new legends at 1 in 2,000 with a 2,500 pity (Research, Beastmastery, Melee, Ranged, Magic, Athleticism, one shared veteran find). Full creature rebalance to today's win rates and fight times, Old Tusk's training stretch about halved.
- **Baseline before combat** (`node scripts/sim-bosses.cjs`, 96 fights): plain melee at the gate Grubnash 100%, Old Tusk 70%, Barnacle 96%, Frostmaw 76%, Morwenna 80%, Pyrrhax 76%, Zephyrion 78%, Hollow King 63%; counters 90-100%; mini-bosses 93-100%. Runtime quest count 150.

### Baseline triage, 4 December (Claude)

Six of the seven listed failures reproduced; `play-feedback-ui.cjs` is flaky (passes alone two runs in three). Four were stale expectations and were updated: `creature-roster` (a hidden legacy copy of each area heading), `skill-first-steps` (the 2 Dec workbench order), `writing-navigation-stability-ui` (94 ordinary quests: 92 plus the two study leads) and the first `ui-journeys` step (the kitchen route hands in to Mabel). Two player-facing fixes: the Shop's selected-upgrade cost tiles name each item again, one to a row, with a 32px art box, and coin prices on parchment cards read in ink. The suite then ran 131 passed, 4 flaky (`catch-redraw`, `combat-motion`, `polish-poke`, `polish-remember`), 3 failed.

**Three failures are left red on purpose for the combat brief:**
- `ui-journeys.cjs`: commit `7a41461` replaced a retreat's specific "Most useful change" tip with a generic sentence. The tip comes from `DQ.mostUsefulChange` (js/plan.js), the function behind the Mossbarrow "Remove Power Strike" loop.
- `ui-effects.cjs`: away fights retreat before a lethal hit, so Last stand (Salamander coat, Shadow mantle) can never fire while away. Decide whether such items should do anything unattended.
- `combat-closeup.cjs`: "the hero stands taller in the close-up: 192 vs 192". Fails on main at `3f8de49` too; not diagnosed.

### Old Tusk readiness, 4 December (Claude; diagnosis only)

Two 180-minute Home-guided replays on main (`KITS=sword` and `KITS=staff`, kitchen route, the script's default policy) both beat Old Tusk, later than the 90-minute runs could show: sword at 116 min (Grubnash at 20.5), staff at 145.5 min (Grubnash at 39.5). In both, about 48 minutes sat under one instruction, "Train for Old Tusk", from Combat 9 to the gate at 18; the challenge was offered at a 79% forecast. Cooking and fishing for food took another 15-20 minutes. So the delay is the Combat 18 gate after a Combat 9 Grubnash, not Old Tusk's stats. Whether to lower the gate, raise combat XP in Mossbarrow or add goals inside that stretch is a combat pacing decision for the combat brief. Scripted policy, not a human playtest.

### Reproduce and verify

- Use `python3 scripts/package-game.py` for the playable build. After a change to `D.DEPTH` or `D.DEPTH_REWARDS`, run `node scripts/document-depth.cjs` (it loads the game in Node, no packaging needed; `tests/skill-depth-doc.cjs` fails when docs/skill-depth.md's tables are stale). The reviewed HTML contained all 228 scripts from the index in order.
- Run `node tests/regression.cjs` and `node scripts/run-tests.cjs` for normal release QA. For a focused run, for example, use `node scripts/run-tests.cjs study-leads staged-ruins shipyard`. Set `CHROMIUM_PATH` if the machine needs a system Chromium. Browser fixtures and accelerated runs are separate from human playtests.
- For the compatibility audit, export the original packaged HTML using `git show '126188b:Play Idlewick.html' > /tmp/idlewick-baseline.html` in a POSIX shell. Run `node scripts/check-depth-pass.cjs /tmp/idlewick-baseline.html /tmp/idlewick-evidence`. It produces per-skill comparisons and desktop screenshots. The reviewed old save retained inventory, quest and queue, resumed Fishing and produced two more shrimp.
- For the defaults replay, start the repo preview and run `DEFAULTS_MODE=online KITS=sword MIN=600 EVIDENCE=/tmp/idlewick-online.json node scripts/review-opening.cjs`. Repeat with `DEFAULTS_MODE=offline` and a separate evidence file. The policy makes decisions at 30-second intervals. A ten-hour simulated run does not establish a ten-hour unattended human playthrough.
- Latest results before promotion were **129 engine checks passed** and **430 layout combinations passed**. The broader in-scope run exercised **129 test files: 107 passed first time, 15 passed on retry, seven failed**. Two retries followed shipyard fixes. Task 0 exercised a different set of 133 files, with 124 first-time passes, one retry pass and eight failures. Dedicated combat checks were deferred for this pass. The outstanding defaults-only check and existing failures remain open on main.

## The last pages read left to right (13 Dec 2026, Claude Code)

Scholarship, Enchanting, the farm's plots and the ranch follow the left-to-right flow of Hunting and the recipe skills (AGENTS.md
§3, Category buttons). Scholarship (`js/research.js` `studyPage`): the four tiers with the study slots and study leads
(`UI.studyLeads`, js/study_leads.js) under them, that tier's studies as cards (each wears the fine 64 px emblem of what
it helps), and the picked study's detail and Start (a locked study is ??? over a blacked-out emblem, with what opens it); `UI.tab.researchChoice` is the pick and its tier follows it. The old
family/rank regrouping (js/ux_update.js) and the dead first-study insert (js/skill_first_steps.js) are gone.
Enchanting's equipment (`js/skill_expansion.js`, `DQ.enchantChoices`): the worn gear, then the picked piece's next rank,
its inscriptions (`DQ.INSCRIPTIONS`, js/gear_inscriptions.js) and refits from enchanted spares (crosslinks.js
`refitOptions`), then the picked one's cost and button; Inscribe & infuse joins `LR_RECIPES` as the Rune table.
The farm (`js/ui_extra.js`): on desktop a plot click picks it (`UI.farmPlot`, `plotpick`) and `UI.plotPickHtml` puts
its picture, state and action (`plot`: plant the chosen seed or harvest) under the farm scene; phones keep a click
that acts; plot cards stop at 180 px and the field scrolls inside its frame when a depth guide takes the room. The
ranch (`js/ranch.js` `ranchLR`, desktop): the pens at 2x in the first column (the empty pen last, the hatchery and the
eggs link under them), the picked beast's care cards (`careOf`: drill, companion, second companion, pen yield;
`UI.ranchChoice`) and on the right the beast (its pat poke, job, bond) with the picked care's one button, the drill
queue and the food shelf. Phones keep `ranch()`. Test: `tests/lr-last-pages.cjs`.

## December review build

The staged branch adds the offline taper, queue recovery, optional decision deferral, separate First Steps objectives and the post-Grubnash Goal Board (its long-term slot is the player's pick since 13 Dec 2026: `js/hearthside.js` `LONG`, `S.goalLong`, `DQ.goalLong`). Follow [the December review build notes](docs/muse-december-build.md) for scope, evidence and the remaining build order.

## Product direction — preserve these decisions

**Desktop action pass, 2 Dec 2026.** Apply Larger after the automatic fit and compact the rail vertically at short laptop heights. Skill workbenches keep the task name, progress slot and primary action above scrolling requirements and preparation. The Shop starts with affordable skill upgrades and keeps the full index one click away. Combat presents a shared Explore and Track row for its area and creature selection. Active quests show the tracked objective above the story. Town Projects surface the first shortage and delivery actions next to the selected building. Existing activity, routing, purchase and restoration handlers still perform the actions.

The latest feedback was emphatic: **this should feel like a pixel RPG, not a form or dashboard**. Keep visible, illustrated choices and a large target scene. Woodcutting shows the selected tree and resulting logs; mining shows the ore-bearing rock; crafting shows the output and illustrated ingredients; combat shows the actual opponent and the equipped hero. Do not replace these with dropdowns again. Compact navigation is useful, but visual appeal takes priority over squeezing everything into text.

All selectors render visible wrapping buttons through `UI.choiceButtons`, including navigation, combat focus, spells, thresholds, shop quantities and queue rules. The helper parses option definitions in an inert template; no select enters the rendered page. Existing delegated change handlers still apply. Reference sections are always expanded, quests display all cards in the current tab, and inventory uses its illustrated item grid without a duplicate selector. Farming displays fields and animals together.

**Latest widescreen direction: add columns, keep artwork at its normal display size.** The previous screen-size-based artwork, hero, font and panel enlargement has been removed. Combat now exposes independent preparation/loadout/abilities/food/skills cards in an adaptive grid. `js/layout.js` packs their natural heights with ResizeObserver so a tall boss card does not push every other card down. At desktop widths of 1920/2560/3440, the combat grid has 4/6/9 tracks (the battle uses two). Gathering and recipe reference panels can sit beside the action and choice cards. Inventory columns grow automatically, with selected details beside the backpack at wide sizes. Artwork remains native 48px/64px detail, rendered at the normal crisp display sizes. Verified no overlaps/overflow at 390, 1440, 1920, 2560 and 3440px; both themes and combat controls checked. Preserve this density-based adaptation rather than scaling content up with screen width.

The user also requested an initial tutorial and a quick first-time introduction for each newly unlocked skill: what it does, what its output is used for, and a useful goal. These are inline, dismissible cards in `js/onboarding.js`, with persistent once-only state. Existing saves skip lessons for skills already used. Settings → Help & learning can hide or restart the guides. Newly unlocked skill explanations appear on their first visit so running tasks are not interrupted.

Routine achievements and loot use the bell history without menu badges. Every skill and Hero level-up receives a visible alert, even on the current page; show unlocked options and milestone perks, or the next unlock when no content opens at that level. Rapid or offline levels for one skill combine without losing unlock details. Alerts pause while the tab is hidden or the card is hovered/focused. Unlocks (including skill options, new skills, pets, housing, workers and research) receive visible notifications, including on the current page. Quest availability and ready rewards are important alerts. Menu numbers reflect live actionable state: available/claimable quests, ripe crops/animal produce, affordable town projects, free research slots with affordable projects, and away decisions. Visiting a page does not clear an action count; resolving it does. Same-page warnings use inline status. Keep level-up and unlock alerts visible on the current page.

Town restoration matters. Willowbrook has a well and an inn with material costs, permanent benefits and visible scene changes. Projects can be pinned below the HUD, with live material counts and the next useful action. One village project is pinned at a time; it persists through reloads. Quests also affect the village art.

Gear shows its actual stats (e.g. Def 4, Rng 2) and differences from the equipped item in the same slot. Inventory and bank items have Sell and Sell all; source-limited sales preserve banked and equipped copies. Equipment sits around a compact full-body hero.

The equipped copy is stored separately from inventory. Equipping consumes exactly one copy, swapping returns the previous item, and unequipping returns the worn item. Extra copies matching worn gear carry a "Spare" badge in the backpack. Already-worn non-ammo items cannot be redundantly equipped again; their extra copies remain available for banking and selling. Regression coverage includes these transitions.

Shop prices use `UI.money(amount)`: a small visible coin and formatted amount, with an accessible currency label. Do not restore "8 coins each" prose on cards. Buy/sell totals show quantity and the coin amount; rare offers and inventory selling use the same visual treatment. Locked/owned rare cards retain their visible prices.

## Boss gates back to about 70% (13 Dec 2026, Claude Code)

Owner: "Rebalance to ~70%". Each town boss has a health edge in `D.BOSS_EDGE` (js/data3.js; hits unchanged), Grubnash
included for the first time: Grubnash 3.5, Old Tusk 2.3, Barnacle 1.3, Frostmaw 1.07, Morwenna 1.9, Pyrrhax 1.2 (down
from 1.25: a sword hero was at 60%), Zephyrion 1.55, Hollow King 1.14. On main at ffb015a (ability triggers included) a
plain sword hero at the gate wins 67-74% (960 fights a boss), Auto 68-83%, the field guide's counter 98-100% and the
prepared build 100%; fights last 77-148 s.
Mini-bosses, towers and champions are unchanged (towers scale from the unedged numbers). Tables, caveats and how to
reproduce: docs/combat-balance.md.

- `scripts/sim-bosses.cjs`: the plain hero holds a sword (since the gear was unified it had silently taken the first
  weapon on the region's list, a warhammer, which has Grubnash's and Barnacle's weakness; `WEAPON=hammer` keeps that
  hero), and Grubnash's hero is at combat 8 (only Health keeps the floor of 10). New options: `REPS`, `EDGE`, `ONLY` for
  the ladder, `GATE_ONLY`.
- `tests/boss-auto.cjs` compares 288 fights a row at the gate (REPS=12, GATE_ONLY=1), the two runs side by side, with
  10 points of slack: at 70% the old 96-fight rows moved by up to 14 points between runs. `tests/regression.cjs` checks
  Grubnash's hits stay a beginner's (max 3) and his health carries the edge.
- First hour (`SEED=7 MIN=45 node scripts/play-first-hour.cjs`, on ffb015a): Home's Before Grubnash steps keep the
  hero training longer, then put them in bronze armour, switch them to the warhammer and slot Power Strike; Grubnash
  falls at minute 25.5 of play, against 17 on main, with no errors. Owner's call whether the first boss keeps his edge.
- Ability triggers: with Auto near 70% at 15 food, the hand-set board's 10-point acceptance now reads at the gate. It
  holds at six bosses (+10 to +32) but not at Grubnash (+0: no ability is open at combat 8, so there is nothing to set)
  or Barnacle (+2: Brace and Shield Bash only, no burst for the wind-up). Left for the triggers owner to decide.
- Open: the sword hero shows the Cairnwarden mini-boss at 36% at its requirement (it resists slash) and the Hollow
  tower's top floor at 50%; neither changed, the hammer hid them. Whether they should be gates is a follow-up.

## Step outside goes to Town projects (13 Dec 2026, Claude Code)
- Owner (polled): "Step outside = Town projects". Home's scene card is only the hearth: js/hearthside.js draws
  `UI.hearth()` into `.home-scene.is-hearth` with one button, "Step outside" (`data-do="hub" data-a="town"`, the top
  bar's Town), and the room's window does the same. The old town view on Home is gone: `DQ.homeView`,
  `UI.DO.homeview`, hearth.js `swap()`, the town-name button, town_walkers.js `fitHome`/`DQ.fitHomeScene`, town_life.js's
  Home cover layer and the `.home-scene img.scene` scans in town_walkers, town_life and pokes. An old save's
  `settings.homeView` is dropped on the next render. Automated browsers see the room held still (`DQ.hearthStill`,
  also read by hearth_walk.js) unless `localStorage['idlewick.hearth'] = '1'`. Tests that measured the town on Home now
  measure the Village (hearth, hearth-life, polish-poke, town-walkers, town-life, fine-scale, motion-clock,
  polish-frame); hearthside-ui checks the room's whole-number scale and Step outside.

## Stage 10, text fit and "do 2-5" (29 Nov 2026, Claude Code)
- **One pixel size for characters.** The hero has a 48 × 64 fine drawing (`js/pixel_hero_fine.js`, `Q.heroFineUrl`)
  used in the house at half the small hero's 3x; thirteen big creatures have 64 × 64 side (`js/pixel_big_beasts.js`)
  and front (`js/pixel_big_fronts.js`, mirrored halves relit from the top left) drawings in `A.BIG_VIEWS`, read through
  `A.creatureBigViewUrl(id, view)`. `js/real_scale.js` `fitScene` swaps a hunting or capture animal to its big side
  view; one that would still be scaled past the hero's 3x is redrawn with `A.atScale(2, builder)`, registered under
  `A.BIG_VIEWS.side[key]`. Woodcutting trees are 64 × 100 (`A.treeTallUrl`, `A.TREE_TALL`, js/pixel_nodes.js) at a
  forced 3x with the crown cropped; the ground line comes from the drawing's bottom row (`boxOf`). Deaths crumple for
  giants and bipeds (`js/combat_motion_rules.js` deathKeys), held for `CM.holdFor(tier, times)`.
- **The house hero lives** (`js/hearth_walk.js` `LIFE`/`lifeAt`): a blink every 3.2–5.4 s, one fidget per stay
  facing front (yawn, stretch, pack, wipe), nothing while walking; `layer.dataset.expr` reports it.
- **Home decisions**: waiting world events show as cards on Home (`Q.homeDecisionsHtml`, five then "N more on
  Activity"); acting on one swaps the scene's action for "Back to <page>" or "Next decision · N left"
  (`js/player_feedback.js` `leadOn`).
- **Text fit** (owner: "Check everywhere where text might drop onto two lines"): `scripts/audit-wrap.cjs` opens every
  page, tab, a live fight and the pop-ups (welcome, world event, story, combat gear, food plan, choose goal, egg ways,
  skill picker, perks, help, recent activity, field guide, sell junk) at 1920, 1440, 1280 and 390 wide and reports
  short labels on two lines; fixes are the "Text fit" sections of css/hearthside.css plus icon-for-word swaps (skulls,
  food, swords, Lv tags).
- **One lettering, no backdrop setting.** js/lettering.js always sets `type-hearthside` and drops an old save's
  choice; the five retired letterings' CSS is gone (the `:not(.type-classic)` guards stay: later rules rely on their
  weight). js/backdrop.js has no setting: combat area, skill workplace, else the town's own scene, 'hills' only as the
  fallback before a town is drawn. The town backdrop lives: `#backdrop-live` (fixed, z -1) holds the picture with
  `DQ.townLifeMount` on it and `.bd-wash` over it; `DQ.backdropLive()` for tests; off in automated browsers unless
  `localStorage['idlewick.backdropLife'] = '1'`. Cost measured at 1920 × 1080 on Quests in the rain: about 10 ms of
  script and 25–40 ms of main-thread work a second more than the still picture.
- **Tests that raced a busy machine** now freeze or sample the live loop: world-life pauses the tick for its event
  fight, player-feedback-ui records the spell bolt on `DQ.frame`, work-scenes accepts a scene's own new yields,
  skill-realism waits for two strikes, polish-life needs 4 frames to average.

## Polish pass, stage 7: the world remembers (29 Nov 2026, Claude Code)
- The hearth keeps more of what the player has done. `js/remember_rules.js` (loaded with the other rules: `DQ.REMEMBER`,
  the timings table `T` in seconds, the one layout table `ROOM`/`FIXED`/`SLOTS` with `boxes`/`hit`/`inside`/`overlaps`,
  and the pure decisions `row` ("+N"), `rackTools`/`swapped`/`glintAt`, `finished`/`guidePins`/`SKETCHES`, `bootWear`/
  `bootLabel`, `doneSlips`, `plan`, `gate`), `js/remember.js` (after life.js: wraps `DQ.hearthKeep` with the rows
  `tools`, `pages`, `slips` and `boots`, draws them through `DQ.hearthKeepDraw` (called at the end of hearth.js's
  `drawKeep`), the swap glint on `DQ.hearthPokeFx.over`, `UI.DO.rememberguide`, `DQ.rememberLive()` for tests). The
  guide's topics are shared as `DQ.guideTopics` (entries carry `lvl`), the main chain as `DQ.mainQuestChain()`
  (campaign.js). hearth.js: keepsakes with `noSpot` get no hotspot, the board's two blank slips give way to the done
  ones, the note's tooltip names them, a tool's id is in the room's cache key, `place()` shares the gap between every
  pair of targets (`POKE.fitTargets`) with the hero as an obstacle and keeps them inside the picture, the fire's target
  moves above a big companion; `DQ.HEARTH_ROOM` also exposes `spots`, `rows`, `letter` and `rug`. css/hearthside.css:
  Home's 48 px button minimum no longer reaches `.hearth-spot`. Tests: `tests/polish-remember.cjs`,
  `tests/hearth-overlap.cjs`.

## Polish pass, stage 5: time passing (29 Nov 2026; retired 7 Dec 2026)
- Removed with the title cards (owner, 7 Dec 2026: "Remove it"). js/time_rules.js, js/title_moment.js, js/time.js and
  tests/polish-time.cjs are gone, and the save no longer counts days (`S.seen.days` is left alone in old saves and read
  by nothing). Milestone levels keep their chord (js/weight.js) and their toast; a first arrival keeps its sting,
  `time_region_<town>` from `timeSounds()` in audio.js, played by js/adventures.js.

## Polish pass, stage 4: life on still screens (28 Nov 2026, Claude Code)
- Screens you only look at move gently. `js/life_rules.js` (loaded with the other rules: `DQ.LIFE`, the timings table
  `T` in seconds and the pure decisions: `gate`, `hash`/`seedOf`/`inSlot`, `mapPlan`/`smokeFor`, `cloudAt`, `puff`,
  `boatBob`, `birdsAt`, `glintsAt`, `clearSea`, `nearestSea`, `KEEPERS`/`keeperFrame`/`fitBox`, `portraitMood`/
  `portraitFrame`, `guideLife`/`creatureAt`/`swayAt`/`rustleAt`/`glintSpot`, `shelfPick`, `shimmerOn`), `js/life.js`
  (after travel.js: `DQ.life` with `stats`, `debug()`, `enabled` and `at` for tests and measuring). The map's sea and
  shore cells come from js/pixelmap.js (`UI.mapCells`); portrait frames from js/folk.js (`DQ.folkFrameUrl`, `img[data-folk]`,
  `DQ.folkQuestStates`); the guide page's art carries `data-kind/key/locked` (js/guide_materials.js); the hero's marker
  blinks with `DQ.heroBustFrameUrl` (pixel_runtime.js). The keeper reacts to `UI.DO.buy/buyupgrade/localbuy/rarebuy/
  buycommission/buysmithgear` (coins went down) and `DQ.sell`. Also: a field-guide or tower silhouette's alt text is
  "Unknown creature" (it named the creature), and the title's fireflies use the seeded hash instead of Math.random.
  Test: `tests/polish-life.cjs`.
- Polish stage 6, music follows the mood (29 Nov 2026): `js/mood_rules.js` (`DQ.MOOD`: `T`, `ARR`, `variantFor`,
  `nightTheme`, `seasonTouch`, `arrange`, `swapReady`, `bossLayer`/`bossLayerNext`/`bossParts`, `cadence`, `readingKind`,
  `duck`/`duckRamp`, `restGap`/`restLen`/`restPlan`, `gate`; before audio.js), `js/mood.js` (`DQ.mood.readInputs`, after
  life.js), the sequencer in js/audio.js (night arrangements and rests, boss layers read from `DQ.fight`, the cadence on
  `foedefeated`, the defeat fade on the death sound, the reading dip on `readG`/`readF` between the music bus and the
  hush). Read-only: `DQ.musicNow()` (variant, layer, pending, untilRest), `DQ.musicLog()`, `DQ.duckState()`; measuring
  `DQ.musicPeak({ id, variant, season, layer, bars, cadence })`; tests only `DQ.musicSeekBar`. Forced in automated
  browsers with `localStorage['idlewick.mood'] = '1'`. Test: `tests/polish-mood.cjs`.

## Polish pass, stage 3: things show where they go (28 Nov 2026, Claude Code)
- Objects keep their identity on screen. `js/travel_rules.js` (loaded before audio.js: `DQ.TRAVEL`, the timings table
  `T` in seconds and the pure decisions: `gate`, `moves` (what went where, from the save before and after an action:
  pack, bank, a doll slot, the thing acted on), `burst` (merge, at most 8, a stagger apart, room under 12 in the air),
  `arc`, `scaleFor`, `flipDelta`, `KEYS`/`keyOf`, `focusAfter`, `numToken`/`withNumber`, `rollPlan`/`rollValue`),
  `js/travel.js` (loaded last before boot.js, so its `UI.render` wrapper is outermost: `DQ.flights` stats/log/fly/stream; never `DQ.travel`, which is town travel).
  Gestures wrap `UI.DO.equip/unequip/deposit/withdraw/depositall/loapply/loprev/sell`, the farm's
  `plot/plantall/harvestall/collect/collectall` and `qclaim`; `DQ.itemSound` is held during a gesture and released
  when the first flight lands. js/quest_claim.js tiles carry `data-rw` and read `T.reward`; js/restoration_fx.js flies
  deliveries through `DQ.flights.stream`; js/finish.js counts the purse down on spends (`T.count.spend`).
  Test: `tests/polish-travel.cjs`; tests/polish-sound.cjs waits for the landing on button moves.

## Materials by role, the signboard and lighter lettering (28 Nov 2026, Claude Code)

Owner, 28 Nov: "the dark brown backgrounds do all feel just a tad too dark and the top menu could be more nicely
presented", "there's just a lot of the SAME brown across the UI - use the examples I've given", then "the fat bold font
used on crops & fields and livestock & pasture for example is horrendous - choose something else. I'm not keen on bold
fonts if not necessary". The AGENTS.md Pixel frames, Lettering and Shell rules carry the result; in short:
- **Tokens** (css/hearthside.css, Pixel frames, then Materials by role): wood one step lighter (`--panel` #36291f,
  `--act-fill` #55432f), parchment (`--parch*`), slot cells (`--slot*`), stone (`--stone*`), danger (`--danger*`),
  category frames (`--cat-*`) and hub tab colours (`--tab-*`, picked by `body[data-hub]`, which `UI.render` now sets
  from `UI.hubOf`). Button materials live at the end of css/shape.css inside `@layer shape`: a material re-points
  `--act-fill`/`--act-lift`/`--act-lift-hi` on the control, so the shape rule and press feedback keep working.
- **Category colours**: `js/item_category.js` (`D.ITEM_CAT`, `DQ.itemCat`) and a MutationObserver that stamps
  `data-cat` on item tiles as they are added (only added nodes are searched). `tests/item-category.cjs`.
- **Parchment** is applied by class: `.journal-reading`, `#detailbox .detail-info`, `.help-read` (the page help body in
  js/experience.js now wraps in it), `.first-visit`, `.guide-ladder`, `#tip`, `.parchment` for anything new.
- **Lettering**: labels are Jersey 15 (fonts/Jersey15.woff2, `size-adjust` 122%), Silkscreen stays as the fallback and
  its bold file is gone; everything is weight 400 with `font-synthesis-weight:none`, counts (`.mono`) semibold.
  Comparison sheets are in the session report, not the repo.
- Not touched (other branches in flight): the fight stage and its HUD, item flights and count rolls.

## Polish pass, stage 2: things to poke (28 Nov 2026, Claude Code)
- Objects in the pictures answer a click or a key and do nothing else. `js/poke_rules.js` (loaded before audio.js:
  `DQ.POKE`, the timings table `T` in seconds, the targets' layout `HEARTH`/`BELL_SPOT`/`CROW_SPOT`, and the pure
  decisions: `rate`, `greeting`, `beastVoice`, `animalAnswer`, `fireLevel`, `sparks`, `clockHands`/`clockShown`,
  `lampNext`/`lampAt`, `bellTilt`, `crowAt`, `fitTargets`), `js/pokes.js` (loaded before ui_feel.js: `UI.DO.poke`, the
  hearth's `DQ.hearthPokeSpots`/`DQ.hearthPokeFx`, the town poke layer and buttons, the farm's crows, the ranch pat;
  `DQ.pokes` stats/log/state for tests), the `poke_*` sounds in audio.js `pokeSounds()` (Room filter in polish.js).
  hearth.js now draws the sleeper on its own layer (`canvas.hearth-pet`, `DQ.hearthPet`), passes `home` to its lights
  for the pokes' hooks and fits all its hotspots with `POKE.fitTargets`; town_scene.js has 'wave'/'wave2' frames;
  town_walkers.js and town_life.js expose their Village layers (animals take `held`/`rush`); personality.js exposes
  `framesOf` and `hop`; ranch.js's sheet portrait is a poke button. Test: `tests/polish-poke.cjs`.

## Polish pass, stage 1: weighted moments (28 Nov 2026, Claude Code)
- Owner: eight cosmetic polish stages from docs/polish-pass.md, in order, each merged on its own; nothing changes a
  menu, a style or the game. Stage 1 makes bigger moments feel bigger: `js/weight_rules.js` (loaded before audio.js:
  `DQ.WEIGHT`, the timings table `T` in seconds and the pure decisions), `js/weight.js` (loaded before ui_feel.js:
  title moments, find light and glint, coin drop, hit-stop; `DQ.weight` stats/log for tests), the weighted sounds in
  audio.js `weighted()` (`lvchime0-5`, `milestone1-6`, `find1-3`, `sale0-3`, `crit`, `killblow`; categories in
  polish.js) and `DQ.sfxPeak` (offline peak meter). The engine now emits `herolevel` (live play only); ui_feel's
  flight takes a find tier; personality's stagger reads `DQ.weight.hitOf`; ui_extra's loot flight glints by band.
  Test: `tests/polish-weight.cjs`.

## Hunting, Beastmastery and building costs (28 Nov 2026, Claude Code)
- Owner: no animal in both skills; Hunting is real game you get resources from, hunted with a lure from Cooking whose
  favourite you find by trying; Beastmastery captures mythical beasts with crafted traps, nets and halters plus bait;
  ordinary-animal companions go; every build costs materials. Full rules and tables: docs/hunting.md and the
  "Mythical beasts" section of docs/beastmastery.md.
- Data: `js/hunt_tiers_data.js` (rewritten) holds `D.HUNT_TIERS`, the 40 `D.HUNT_ANIMALS` (made into `D.MON` entries
  with `hl`, `tier`, `ground`, `lure`), the 8 `D.HUNT_LURES`, 10 meats, 8 new materials, `D.MYTHS` (30 beasts, not
  `D.MON`), `D.CAPTURE_TOOLS`/`D.CAPTURE_BAIT` and `D.FIELD_MATS` (Fieldwork's per-region hauls, frozen from the old
  grounds). It deletes every other animal from `D.MON` before anything reads the list; `D.MON_TEMPLATES` keeps the old
  cow and chicken for villains.js's cloned mudling and goblin raider. Myth companions are made in beastmastery_data.js.
- Logic: `js/hunt_stalk.js` (lures, verdicts in `S.hunt.lures`, picked lure in `S.hunt.lureSel`, odds, lure row),
  `js/beast_capture.js` (myth capture, tools and bait, ordinary-animal pets removed, let go on load),
  `js/build_costs.js` (new, `D.BUILD`, atomic builds, overrides `DQ.buyPlot/buyPen/buyHouse/buildRoom`),
  `js/state.js` (a task on a removed animal stops on load). Cooking has Game, Lures and Bait categories
  (`DQ.recipeGroup`). Art: `js/pixel_items_hunt.js` (new, 45 items), `js/pixel_hunt.js` (animal and beast recipes,
  beast companions), `js/pixel_views.js` (registers both views for `D.MYTHS`).
- Quests retargeted: crab_cull → greylag geese, mb_bellhares → brown hares, ip_chimes → mountain goats, gf_lanterns →
  beavers, ef_glass → cape buffalo, sr_feathers and af_star → great bustards, sr_golems → argali.
- Companions are mythical only: the bond species and the skill and boss pets that were animals are re-themed (table in
  docs/beastmastery.md), ids and bonuses kept. Build buttons stay on one line with their material chips beside or under
  them; hunting lure buttons show each lure's name, count and the selected animal's verdict.

## Towns from above (28 Nov 2026, Claude Code, the pixel rebuild)
- Owner chose top-down (three-quarter) towns, darker, in the outlined pixel style of the approved example; work and
  combat scenes stay side-on. `js/town_scene.js` (loaded after towns.js) now owns `A.sceneFor`, `A.siteLayout` and
  `A.stagePiece` (story.js's restoration card uses it), plus its own small material engine (`A.townPx`), the chibi
  townsfolk (`A.townFolk`), buildings (`A.townBuilding`), trees, boats and the restoration sites drawn top-down (45
  kinds, ruined / scaffolded stages / restored). `js/towns.js` keeps only the side-on districts and their STYLE.
- 13 Dec 2026 (owner: "unique layouts, architecture and specialisms", trade visual only; "Good, do the other six"):
  every town is drawn from its own plan (`A.TOWN_PLANS`): `js/town_plans.js` (loaded right after town_scene.js) holds
  the shared grounds and props (grass, dirt, water, pond, trees, bushes, hay, fence, reeds, graves, stumps, shrooms,
  and the kit's `glue` and `shift` for composing a building from parts) with Saltmere and Ironpeak; each of the other
  six has `js/town_plan_<town>.js` (willowbrook, mossbarrow, gloomfen, emberfall, skyreach, hollow), loaded after it.
  `planStage` in town_scene.js draws ground bands, stairs, rows of seeded buildings (`row.o` options, `row.space`
  gaps) and fixed plots in the town's own kinds (`A.TOWN_ART.arch`, reached through `A.townBuilding` by `style`),
  props, landmark, lamps, the house plot (`P.house`, its look in the town's own kind), sites (`P.sites`), boats and
  traps, standing folk; `sceneMeta` adds `paths`, `bell`, `clear` and `life`, and a plan's `yards`, `pens`, `ponds`,
  `lava`, `water` and `style` merge into it. The old shared layout (two streets, two lanes and a square, `SLOTS`,
  `PREF`, `TOWN_ROADS`, `meta.roads`) is gone; an unknown town id falls back to Willowbrook's plan. `A.townWalks`,
  `A.townBell`, `A.townClear` and `A.townPlanOf` read the plan. Willowbrook keeps the opening's bones (walks on rows
  162 and 244, the bell site at 570,196, the house at 150,228, the well and the inn where they were) so js/intro.js is
  unchanged. town_walkers.js walks polylines by distance (`w.s`, `w.pl`); `townWalkersMake` (the opening's cast)
  keeps rows 162/244. pokes.js puts the bell post at `A.townBell`; town_life.js reads `meta.life`: hens (false to
  drop), cats along spans (a fourth value is the coat), crabs, goats, ravens, gulls, and now dogs `[x0, x1, y,
  coat]`, geese, frogs, herons and cranes `[x, y]`, bees `[x, y]` (orbiting dots), bats and wisps (counts); geese
  and frogs answer a poke (quack, croak), dogs, herons and cranes are left alone (there is no woof sound).
  `tests/town-plans.cjs` checks every plan.
- `A.sceneMeta[town]` now also has window sizes, `yards`, `pens`, `water`, `sea`, `lava`, the lighthouse `beam` and
  `topdown: true`; town_life uses them (no sky stars in a top-down town; the Hollow keeps its motes) and darkens night
  less (the base is painted at dusk). Hearth: same layout and hotspots in the darker palette with outlines; its window
  shows the town at `WINDOW_VIEW`.

## Farm work scene (28 Nov 2026, Claude Code)
- Owner: "worth looking at farming work scenes. Though only do it if it doesn't look awful." `js/farm_scene.js` puts
  the farm district (towns.js `districtFor` 'farm') at the top of the Farming page's right-hand column, with the first
  six plots' crops at their real stage and, while anything grows, the hero hoeing (`js/work_rig.js` `SPEC.hoe`, a 1.2 m
  hoe). `js/strike_sync.js` asks `DQ.farmWork()` when no activity stage is in view, so the rig, the hoe's sound on its
  frame, the brow wipe, clods, a robin and the town's weather (js/work_scenes.js) all come for free. Desktop only; the
  old scenery strip above the fields is hidden on desktop. Also fixed: at short desktop heights (1280 x 720) each
  plot's 48 px crop picture spilled over its name; it now shows at 2x in the 32 px box. Test: `tests/farm-scene.cjs`.

## One-screen overhaul, stage 1: shell (Nov 2026, Claude Code)
- Approved concept canvas: top bar holds the hero, the page menu (Home, Quests, World, Village, Hero, Shop) and coins/bell/settings/mute. Village is a new hub (Town projects, House, Workers); World is now Map and Exploration.
- Left column (208px): Now card (current task, progress, count opens the plan, Stop/Retreat; gold outline when you are on its page), Combat, then all 14 skills at 44px rows. Fits 1440 × 900 without scrolling; shorter windows scroll the column.
- Top menu compacts below 1480px (packchip hidden) and turns icon-only below 1290px. Phones (≤860px) unchanged: bottom bar now includes Village.
- Follow-up (MacBook Air feedback): below 940px tall the left column compacts (36px rows, two-line Now card with a square Stop) so no scrolling down to 720px. Activity pages lock to the window; only `.illustrated-choices` (or the farm animals panel) scrolls. `tests/ui-fit.cjs` covers 1440×900, 1470×820, 1440×780, 1280×800 and 1280×720.
- Stage 2 (Nov 2026): choice cards stack (art on top, short text below; locked = ??? + "Lv 26 · Reach Saltmere", full text in tooltip). Pixel snapping fits both width and height. Desktop shell for every page: window never scrolls; Quests list + detail; Scholarship summary left / projects right; long lists scroll in Exploration, Shop, Map, Skill levels; Combat: `.combat-top` (arena, arena controls, style strip | creature list scrolling in place) stays on screen; `.combat-more` (fighter, abilities, food | preparation, boss, loot) scrolls beneath, min 96px; very short windows fall back to the content area scrolling.
- Stage 3 (Nov 2026): whole-page scaling to a 1920 × 1080 design (`js/scale.js`); Combat in three columns; House rebuilt around the pixel cottage with furniture cards; one `#pagebar` row for page tabs, Back-to link and pinned quests; skill-row action counts sit after the skill name.
- Backdrops (Nov 2026): `js/backdrop.js` paints 18 scenes (2 everyday choices + 16 combat areas) into cached data URLs; html.has-backdrop + --backdrop; Settings → Backdrop.
- Folk (Nov 2026): 27 quest givers in `D.FOLK` with portraits and notes; Quests hub gains a People tab; S.folkSeen tracks notes already announced (first sync on an old save is silent).
- Readability review (Nov 2026): desktop zoom floor 85% (1280 and 1440 laptops no longer shrink to 67–75%); 13px minimum text; Combat buttons carry status and an Equipment shortcut; phone Combat order fixed (fight first), quest Pin anchored to its card, phone tab labels 12px.
- Combat balance review (Nov 2026, docs/combat-balance.md): ability slots auto-fill for fights; Hollow King final form no longer resists aether; prep advice names clear gear upgrades; Fury +10% always; new scripts/sim-uniques.cjs.
- First-hour polish (Nov 2026, docs/first-hour.md): food-before-training step, lagging-skill focus step, forecast cache fix, first boss win ends the fight, overkill XP removed, direct-action advice, unlock pop-up carries the skill guide; scripts/play-first-hour.cjs walkthrough.
- Next stages: paged choices with a context panel, Quests as list + detail, Combat and Scholarship fitted to one screen, page merges, a 1280 × 720 fit test.

## Latest navigation, artwork and controls

- Home contains Home and Activity. Skills begins with Skill levels and includes all skills, Brewery and Mastery. Combat retains Fight and Bestiary. World contains Map, Town projects, House, Workers and Research. Shop stands alone. Hero contains Inventory & equipment, Bank and Achievements. Settings is a persistent HUD gear button, with developer balance accessible there.
- Section navigation uses visible wrapping tabs, including Skills on desktop; preserve the Skills rail entry so Brewery, Mastery and levels remain reachable. Research shows active slots before project choices. Brewing has its own page and still unlocks through Herbalism research.
- Accepting quests preserves the current quest tab, allowing several Available quests to be accepted in succession.
- `js/art_identity.js`, loaded immediately after art48.js, gives fish, trees, ores and thieving targets separate silhouettes and paints distinct items, skill emblems, crops, tools, potions, leather equipment, robes, jewellery, boss drops and additional creatures/pets. Cooked fish include a plate, species-specific cooked palettes and grill markings; cooking must not flatten every species to the same orange-brown. Mature farm crops show the actual harvested species.
- `js/icons48.js` paints all 83 UI symbols at native 48px, including the dedicated Farming icon. `pixelui.js` installs the shared full-colour images instead of rasterising the old stroke glyphs; retain normal display sizes.
- `js/scene_motion.js` listens to real combat splats and completed work cycles. Melee lunges/slashes, ranged arrows and magic projectiles have local impact/miss reactions. Work scenes show the equipped hero, activity-specific tool motions, atmosphere and completed output. Effects are capped, cleaned up, paused in hidden tabs, and disabled by both reduced-motion options.
- `js/work_rig.js` + `js/strike_sync.js` (skill realism, owner 27 Nov 2026; docs/skill-realism.md): at work the hero is the side-view figure (`heroSide` in js/pixelart.js, `DQ.heroFrameUrl(look, frame, posture)`; postures stand, crouch, kneel, sit) and the rig draws both arms and the tool for each of 20 stepped frames per cycle into two canvases around the body inside `.scene-worker` (far arm behind, tool and near arm in front), with the station (anvil, furnace, trestles, tripod, clam, tablet, mortar table, plane table, pell, butt) at the hero's 3x on the ground line and the piece being made on it. Each activity has a spec in `SPEC` (keys, draw, beats with sounds and effects, brow-wipe window); strike_sync.js runs the clock on `DQ.frame`, shows the frame for the moment and plays each beat's sound as its frame appears. `DQ.workRig.freeze = t` holds one moment for screenshots and tests. `tests/skill-realism.cjs`.
- `js/combat_motion_rules.js` + `js/combat_motion.js` + `js/real_size.js` (combat motion and real sizes, owner 28 Nov 2026; docs/combat-motion.md): the fight stage as a real exchange of blows. The hero side-on with the weapon in hand (the work rig's kit, `Q.workRig.kit`), each creature a puppet of its own side drawing by archetype (`DQ.COMBAT_MOTION.archetypeOf`), poses and the timings table pure in the rules file, every fighter at the whole-number scale of its real size beside a 1.83 m hero (`DQ.realSize`, `DQ.stageScale`). `DQ.combatMotion.show(role, state, t)` holds a pose for screenshots; `.release()` lets go; `.log` and `.stats` for tests. `tests/combat-motion.cjs`.
- `js/real_scale.js` (real sizes outside combat, owner 28 Nov 2026; docs/real-scale.md, `tests/real-scale.cjs`): every
  scene where the hero stands beside something draws it at its real size by `DQ.realScale` (js/real_size.js: sizes for
  the hunting animals, the 30 mythical beasts, every companion, livestock, fish and trees; the fight stage's whole-number
  rule, capped by the frame). It sizes hunting's quarry and capture's beast (a big one steps back from the hero), the fish
  (past the jetty), the tree (frame-capped), the companion in work scenes (`--pet-w` places it beside the hero), the
  ranch's pens and the farm's livestock (js/farm_scene.js puts the first two in the pasture); `DQ.realFit(img, o)` sizes
  one picture and stands it on the ground line from its drawn box (`A.boxOf`, recorded by js/pixelart.js `url()`).
  js/hearth.js draws the hero at twice the room's scale (`HEARTH_ROOM.heroK`, the opening's lodging too) and the rug's
  companion and the baskets' beasts on the `.hearth-pet` layer at page resolution, the pet's hotspots following its
  drawing and the flames hidden behind a big one. `DQ.realScaleReport()` lists what wants a bigger drawing.
- `js/work_scenes.js` (work scenes that live, owner 28 Nov 2026; docs/skill-realism.md, "Work scenes that live"): three 240 x 100 layers over the activity backdrop in the district's own pixels (`canvas.work-marks` and `canvas.work-life` under the hero, `div.work-tint` and `canvas.work-sky` over it; css/work_rig.css). **Marks**: strike_sync.js calls `DQ.workScenes.strike(rig, beat)` on each visible strike (a notch deepens and chips settle, pits and grit at the rock, hammer scale, sawdust, rune chips, arrows in the butt, cuts on the pell, footprints...), and the engine's `workcycle` event with a quantity grows the pile of what you make (logs, ore heap, fish in a basket, pieces cooling orange to grey on the smith's rack, ingots, planks, bowls with a black lump for a burnt one, bottles, runes, charts, coins, bundles, crates, tally marks for live captures); a miss adds nothing; each pile has a cap (`MARK[spec].cap`, chips 40); the session is keyed by `act.kind:act.id` and a different activity clears it. Nothing is saved. **Small life** (`LIFE`, `lifeFor(spec)`): one or two occasional creatures or effects per workplace. **Weather and hour**: outdoor districts (wood, mine, fish, sail, thieve, train) take `DQ.townWeather(S.town)` (rain with ripples, snow that settles, mist, cloud), `DQ.townLight(DQ.townHour())` (a gentle multiply wash, stars, a lantern that lights at dusk) and `DQ.season()` (leaves, blossom, butterflies); workshop districts show the weather and hour only in their facade's window glass. The old fixed per-region `.weather` and body-clock `.tod-tint` no longer go into work scenes (js/touches.js keeps them for the arena). Calm and reduced motion: no creature, drop or particle, nothing moves; the marks and the hour stay. `DQ.workScenes.live()` reports the state; `DQ.workScenes.fake(n)` replays n strikes and yields through the same paths (screenshots, tests). `tests/work-scenes.cjs`.
- `js/personality.js` (owner, 27 Nov 2026: "characters and animals with personality") gives idle life, presentation only. The hero breathes (CSS `lw-breathe` on `translate`) and blinks wherever they stand (paper doll `.fig-img`, combat `#av-you .rig-torso img`, work `.scene-worker img`); after `IDLE_MS` (20 s) with nothing running the paper-doll hero stretches, yawns or checks the belt pouch; in work scenes they wipe their brow every 5-8 swings, only in the swing's recovery (phase .52-.86, after strike_sync's impact at .4). Expressions are drawn frames (`expr` in `hero()` in js/pixelart.js, `DQ.heroFrameUrl(look, frame, work)`) swapped onto the same `<img>`. The companion (`.fig-pet`, `.scene-pet`, `.battle-companion`) breathes, flicks an ear or tail (frames derived pixel for pixel from its own sprite), hops on a kill (after `UI.afterImpact`), a catch, a capture or a level, and curls up asleep with a pixel Zzz after `SLEEP_MS` (45 s). Combat creatures wind up before each attack (`lw-windup`, a `translate` lean back and crouch sized by their `attackMs`, peaking as scene_motion's swing begins and released by the impact) and stagger on a landed blow (`lw-stagger`). One timer set for the next thing due, its own random generator (never `Math.random`), off under html.calm, reduced motion, the simulator and forecasts. `tests/personality.cjs`.
- The entrance always uses a dark night palette in both themes. Set its foreground explicitly: changing scoped colour tokens alone does not reset a foreground inherited from the light-themed body. Keep the name input and Back button readable, while the gold primary action retains dark text.
- Buttons have compact bevels, brass trim, visible selected/pressed/focus states and theme-specific surfaces. Keep reduced-motion support and normal artwork sizes.
- Optional current browser checks: start the preview, then `node tests/ui-current.cjs` (Playwright). Uses an isolated temporary context. `UI_PREVIEW` optionally saves a screenshot. The art check includes all 253 inventory items, all resource silhouettes and creatures; `ART_PREVIEW` saves an artwork contact sheet; `ICON_PREVIEW` saves the icon sheet.

## Steam target and latest layout/motion work

Steam on Windows x64 and macOS universal (Intel + Apple Silicon), with cross-platform Steam Cloud progression, is the release target. `desktop/` provides an isolated Electron host, Steamworks main-process initialization, account-scoped atomic JSON storage, final-save-on-close handling and platform packaging configuration. `js/state.js` and rolling backups use `DQ.storage`: the native bridge for desktop, the original localStorage keys for browser previews. `desktop/STEAM.md` documents Auto-Cloud path overrides and remaining release checks, every statement marked Verified (test), Verified (code) or Unchecked (audited 13 Dec 2026), and says how a browser hero moves to the desktop with the exportable save string (`DQ.exportSave`). The real Steam App ID is unset; Steam Cloud and signed target-platform builds are not yet enabled/verified. Tests exercise storage behavior, not a live Steam account.

`js/battle_rig.js` splits equipped heroes and every enemy into articulated parts. Melee swings, bow draw/release, spellcasting, species-specific enemy attacks and recoil use independent joint poses rather than moving a single static sprite. `scene_motion.js` aligns projectiles and damage effects with release/impact phases. All visual timelines are continuous and follow native refresh rates (including 120 Hz where supported). Canvas particles and firefly drift use elapsed time. No display-specific performance guarantee has been measured in headless tests.

The shared layout organizer in `layout.js` moves skill status above its activity in a compact focus column, with choices and references in a separate column. Applies to gathering, recipe skills, farming and magic. The XP bar fills its card (the old `big` badge class had constrained its width). Combat shows an explicit Preview when no fight is running; its attack timer is bound to `fight:<opponent ID>` and never to the global task timer (fishing and other activities continue only in the HUD). Combat puts the scene, level summary and preparation together, independently packs cards from desktop widths upward, keeps loot separate, groups consecutive repeated drops, and displays actual item artwork. Both themes explicitly prevent repeating the landscape background. Native sprite sizes stay fixed as the viewport gains useful choice/card columns.

Ordinary combat now uses town hunting areas with visible weighted encounter rates. Expeditions rotate to another valid encounter after each victory; bosses remain direct challenges, active kill quests expose direct tracking, and Bestiary entries can still start intentional hunts. Quest counters, loot, combat XP, offline combat and boss road gates continue to use the existing fight task. Every non-boss creature can eventually join the creature collection. Existing pets migrate as creatures without losing their level; the active creature gains combat XP, unlocks traits at levels 2/3/5 and supplies the existing passive buff. Hunting and collecting are one progression system rather than two duplicate skills. Combat uses a faster, lower, more rhythmic synthesized music mode and returns to town music on retreat.

Skill unlocks use a blocking full-screen reveal with the skill emblem, rays, description and a Continue action that opens the new skill. This remains visible even when ordinary notifications are disabled. Fishing, Woodcutting and Mining are deterministic gathering actions: Woodcutting and Mining communicate three guaranteed strikes per resource, Fishing a guaranteed catch. Failure remains on activities where risk is meaningful, such as Cooking burns and Thieving.

The first time an item enters inventory through `DQ.grant`, it plays the short `discover` chime, shows a small toast and adds a quiet “New item discovered” entry to the bell. It never creates a menu badge or large alert, and later copies stay silent. `seen.items` is seeded from existing inventory, bank and equipment so older saves do not announce their established collection again.

UI sizing uses 17px base copy everywhere and 18px on desktop, with larger headings, buttons, tabs, chips, choice buttons, HUD icons and navigation targets. Bundled Pixelify Sans gives interactive labels an RPG voice while Alegreya remains on readable prose and display copy. Native pixel artwork retains its established dimensions. Navigation must stay inside one real sidebar column: do not restore the three-column `#app` override or `.sidebar { display:contents }`, which pushed the dock and `main` into implicit grid columns and collapsed activity pages on some scaled/high-DPI browser viewports. UI regression asserts the main skill workspace remains wider than 700px at desktop widths.

`js/creatures_expanded.js` adds four non-cliché regional creatures to every town (32 total; Willowbrook now has eight ordinary creatures). `art_identity.js` supplies a unique native 48px silhouette and markings for every addition. `battle_rig.js` reads their explicit anatomy and gives every creature a stable hash-derived cadence while moving the connected silhouette as the primary attack; joint rotations are intentionally restrained so shoulders, necks and hips never split apart. Art smoke tests require every creature drawing to remain byte-distinct.

Every skill and Hero level now uses a blocking `level-reveal` modal with its emblem, level number and unlock/next-unlock details. Reveals queue behind an existing modal and retry until visible; they no longer rely only on corner alerts. New-skill unlocks retain their separate full-screen `skill-unlock` reveal.

## Run and verify

- Play: open `Play Idlewick.html`, or `python3 scripts/preview.py` and visit http://127.0.0.1:8765/.
- Cloud preview: add `--host 0.0.0.0` if needed by the cloud preview service.
- Windows: use `py` instead of `python3`.
- Desktop storage: `node tests/desktop-storage.cjs`.
- Core checks: `node tests/regression.cjs` (no npm dependencies).
- Optional art check: `node tests/art-smoke.cjs` with `@napi-rs/canvas` installed. Set `ART_PREVIEW` to a PNG output path for a contact sheet.
- Rebuild: `python3 scripts/package-game.py`. Do not hand-edit the generated HTML.
- Current browser suites: `node tests/ui-current.cjs` and `node tests/ui-audit.cjs` (Playwright; start the preview first, or set `IDLEWICK_URL`). Both use the system Chromium when present, otherwise Playwright's bundled browser. The old historical experiments were removed from tests/.

## Architecture

Everything hangs off `window.DQ`: definitions in `DQ.data`, state in `DQ.S`, templates/actions/binders in `DQ.ui`. Script order in index.html matters. Most pages use `UI.V`, actions use delegated `data-do` handlers in `UI.DO`, and live values use `data-b` binders in `UI.B`.

- `state.js`: save validation/migration, localStorage, same-device multi-tab writer protection and derived stats. Add persistent defaults to `DQ.newState` and preserve older saves.
- `engine.js`, `systems.js`, `plan.js`, `research.js`: actions and the shared chronological world clock. Offline time is full speed for two hours, then half speed for six more; eight real hours gives five effective hours.
- `ui_core.js`: illustrated activity workspaces, recipe categories and combat stage. `UI.taskChoice` keeps the selected preview. `UI.DO.taskselect` selects an image card; the main action starts/stops work.
- `ui_pages.js`, `ui_extra.js`, `ui_meta.js`, `shell.js`: remaining pages, compact navigation, inventory/equipment, comparisons and HUD. Be mindful of wrappers around UI.render and page templates.
- `art_identity.js`: distinct resource, item and skill designs layered over the base pixel renderer; keep this after art48.js.
- `art48.js`: native 48×48 creatures, resource targets, crops and items; 48×68 equipped hero; 64px fallback icons for special gear. `gear.js` paints the main equipment at 64×64. These replace the older 24px creature sprites and enlarged-filter art at runtime.
- `scenes.js`: 384×130 town landscapes, with restored-project and quest details in the cache key.
- `journey.js`: selected destinations, restoration projects and persistent project pin tracker.
- `layout.js`: adaptive card packing on wide combat screens; disconnects/reconnects its observer when pages render and clears row spans on narrow screens.
- `onboarding.js`: first-play and skill lessons. `tut.version` handles old saves; `tut.done` stores acknowledgements. A few startup ticks must not make a new hero count as an experienced player.
- `fx.js`: routine bell history, live action counts and visible level/unlock/priority alerts.
- CSS: style.css for layout, light.css for light-theme overrides and motion.css for effects. Respect reduced motion.

## State and transfer

Browser save key: `dashboard-quest-save-v2`. Game progress is not stored in GitHub and does not automatically follow a code checkout or cloud environment. Transfer it privately through Settings → Save data → Download backup file / Load from file. Never commit the user's save or local test fixtures.

The full local conversation is not part of the repository. These notes preserve the implementation and user preferences needed to continue in a new cloud task. Do not claim the original chat itself was migrated just because the code was pushed.

## 2026-11-03 action skill and navigation pass
- Added four action-earned skills: Hunting (10 victories), Exploration (25 catches + 25 logs), Herbalism (20 harvests), and Enchanting (30 crafts + 20 smithing actions). Requirements use lifetime counters and migrate safely into old saves.
- Home now permanently shows an Unlocks ahead roadmap with exact live progress and buttons to each contributing activity. Locked skill rows and the compact left skill dock repeat the requirement.
- The left column is narrower (200px desktop), while hub/skill controls are larger. Unlocked skill rows show an XP bar and exact XP to the next level.
- Weapons retain distinct base intervals (dagger 1.6s, sword/bow 2.0s, staff 2.2s, warhammer 2.6s). Combat level reduces the interval by 0.3% per level, capped at 24%; the loadout shows the effective interval and earned bonus.
- Hunting earns XP from expedition victories; Exploration earns XP for first creature discoveries and first town visits; Herbalism earns XP by brewing; Enchanting consumes runes/gems to add ranks to equipped gear.
- New-skill notifications are prominent bottom cards and do not cover play. Skill/Hero level-ups retain the full reveal.
- Rebuilt `Play Idlewick.html`. Regression (35), art smoke, and current UI checks at 390/1440/1920/2560/3440 in both themes pass.
- Desktop navigation now reserves a 286px left panel for large skill rows (44px art, 18px labels, thicker XP bars); non-skill hubs use a sticky bottom navigation bar.
- Skill unlocks and individual skill level-ups are compact bottom cards. Only overall Hero levels use the full-screen milestone reveal.
- Skill activity figures hide equipped combat weapons/shields and display only their contextual work tool; inventory equipment remains equipped for combat stats.
- Hunting and companion collecting are separated: all monsters feed hunting/field research, while eight signature wild companions (one per region) can bond. Legacy owned wild companions remain visible and usable.

## Experience consistency audit (latest decisions supersede earlier notes)
- Skills have one desktop navigation source: left dock, all 13 entries visible without scrolling. Dock uses live level/XP binders. No duplicate skill tabs. Skill statistics and Mastery belong to Hero. Narrow layouts keep skill navigation in the Skills hub because the left dock is absent.
- Four action skills have no placeholder Hero-level unlock, and Hero level processing explicitly excludes action requirements. Locked pages show actions and routes to complete them.
- Desktop activity panels no longer repeat sidebar XP cards; tools/options remain on the task. First-use tutorials are short inline cards and persist until acknowledged. Optional Help opens full advice. New skill/feature unlocks mark a tutorial pending, including for an established player whose initial guides were hidden.
- Routine notifications remain compact/history; Hero milestones retain the full reveal. Skill unlock cards bypass ordinary notification suppression and offer a route to the lesson.
- Bestiary is a regional completion board: six visible research stamps, next target, complete/unfinished filters, silhouettes and detail entries. Companions remain a curated collection.
- Combat includes enemy/hero max hits, current interval, research-aware matchups and concrete weapon/spell counter suggestions. Regional additions now have anatomy/habitat-based weaknesses. Hidden knowledge is not exposed prematurely.
- Fixed enchanting gem IDs so real sapphire/emerald/ruby/diamond items can be consumed. Work sprites render without changing saved equipment.
- Validated 37 core regressions, art smoke, desktop storage, interaction suite, and an all-page audit covering 600 fresh/progressed/theme/viewport combinations. Tests use isolated saves. Screenshots inspected for skills, combat and bestiary. UI audit source is tests/ui-audit.cjs.
- Combat now has a dedicated entrance beside the top status bar, outside both the left skill dock and bottom general navigation. Fight and Bestiary remain its internal tabs. At narrow widths the entrance occupies its own row to avoid squeezing the HUD.
- Combat placement corrected: dedicated button directly above the Skills heading in the left sidebar. Removed the top HUD combat entrance. Skill row padding/gaps are reduced, with a capped overall list height so rows do not stretch on tall displays; shorter desktop layouts still fit all 13 skills.

## Combined main/work baseline

The branches are combined: the expanded game, artwork, navigation, notifications and desktop-save work coexist with the spare-equipment fixes. Both sides of the stylesheet conflict were retained; the standalone HTML was regenerated from source. Preserve both sets of behavior when continuing.

Merge verification: all 40 core regressions, desktop storage checks, artwork checks (253 distinct inventory drawings and 83 UI icons), and JavaScript syntax checks passed. An older isolated browser save opened successfully with the new skills/navigation and spare labels. Browser checks covered 13 main/new screens at 390px and 2560px in light theme, plus six key screens at both widths in dark theme, with no dropdowns, render errors, horizontal overflow or console errors. This merge did not run the separate full 600-case UI audit or build native Steam releases.

## Menu spacing correction (supersedes height-compression rules)

The left menu uses a 232px column, consistent 6px × 10px row padding, 32px skill icons and natural row heights. Removed the overlapping fixed-height grid and 1px-padding rules. Rows never stretch to fill a tall screen or squeeze their text to fit a shorter one. At shorter desktop heights, the skill list scrolls within the space above bottom navigation; all 13 skills remain reachable. This intentionally supersedes the older requirement to force every row on-screen without scrolling. Browser checks at 1440 × 720/900, 1920 × 1080 and 2560 × 1440 found no clipped row contents or navigation overlap, and the bottom skill was successfully selected in a short window.


## 2026-11-04 catalogue and painted-art pass

Gathering now exposes every region's resources in level order, with level/location labels and inspectable locked choices. Start and queue remain gated; View town opens the selected location on the map. Removed the duplicate elsewhere listing. Shared activity choices are compact 100px cards with fixed-size art. Fixed the inherited align-items:start that was shrink-wrapping the activity workspace on wide screens. Mid-size desktops put a horizontal action panel above the full-width catalogue.

User superseded the pixel-art direction with natural painted models. The first converted sets are all 15 fish (including raw inventory icons) and all nine trees. Generated transparent atlases are in assets/painted; art_painted.js overrides those assets only. Heroes, enemies, equipment, cooked fish, and landscapes still use existing art, so this is not a completed whole-game art conversion. Packaging embeds atlas PNGs into the standalone HTML. Do not replace distinct cooked-item art with raw fish illustrations.

Validation: 41 core regressions including all-region visibility and locked preview gating. Isolated browser save tested for fishing start/stop, locked fish preview, responsive catalogue columns at 390/1024/1440/2560, and painted art in both themes. Personal save untouched.

## 2026-11-04 painted models, Scholarship and economy

Painted models now cover 69 combat creatures, the companion collection, farm animals, thieving targets, five tiers of gathering tools, equipment classes, navigation icons and the hero. Hero face is deliberately weathered/asymmetrical; pets have natural resting mouths. art_painted.js selects atlases; painted_runtime.js composites equipped gear and saved appearance colours and provides smooth whole-model battle motion. Landscapes and remaining material/utility icons retain prior art. Preserve transparent PNGs and embedded-build blob URL conversion (large data URLs exceed CSS variable token limits).

Research is now Scholarship, id/page research retained for saves. Unlock at Hero16, tiers at Scholarship1/10/20/30, second slot at Scholarship20 or legacy Hero40. Projects give XP once; repeatable Field notes bridge gaps. Legacy completed projects receive base XP once only when xp.research is absent. Existing benefits, active projects and purses are retained.

Economy tuning is prospective: gathering cash roughly30% baseline, mining gem chance0.4% (formerly4%), monster cash35%/boss20%, thieving30%, quest65% except first_steps, achievement35%, most sale values50%. Purchase prices and existing coin balances remain unchanged. Offline cap remains8h real/5h effective even after32h absence. All eight towns now have finite gathering coin multipliers. Central tuning lives in economy.js after data3.

Validation:45 core regressions, including Scholarship migration/repeatability/tier gates and32h cap. Browser testing uses isolated8766 save, never personal8765.
Browser checks also passed for painted equipment/companions, live combat, Scholarship start, light/dark themes and390/1440/2560 widths. No console errors; desktop storage and all JavaScript syntax checks pass. Proof: outputs/Idlewick-painted-update.png in the surrounding workspace.

## 2026-11-04 final feedback pass — handoff to Claude Code

- Encounter events refresh the HUD as well as the arena. Combat level uses the live combat binder in the left entry.
- Forecasts suppress live events and save writes; their inline results survive combat rerenders. Equipment comparisons use the same retained result. Trial state is still restored by plan.js.
- Scholarship start was verified in-browser; active cards now explicitly say Studying and count down. Disabled starts explain missing supplies or busy slots.
- Exploration shows saved creature discoveries, area discovery counts, completed quest counts and boss state per town. Discovery means first victory, not merely encountering a creature. No retroactive invented exploration history.
- Town projects select the current town. Existing well/inn save IDs and effects retained. Seven later towns each have a distinct restoration project with a small permanent +2% resting recovery bonus, paid once. Pinning, local action counts, progress and completion stories work for regional projects. Scene uses the correct town; regional restorations currently update the story/effect, not bespoke scenery artwork.
- Travel animation now completes safely if the map is removed during navigation.
- Left rail208px (was232), natural52px skill rows,28px icons,15px labels; card headings/buttons tightened. Secondary HUD rates hide below1500px to keep the active target readable.
- ResizeObserver measures actual bottom-menu height and reserves it inside #app plus24px. Tested bottom actions above navigation at390px and desktop; wide2560 adds columns.

Validation:49 core regressions, desktop storage checks, JavaScript syntax and diff whitespace checks. Isolated8766 browser save verified changing encounter/HUD agreement, forecast result/comparison persistence, Scholarship start/countdown, Mossbarrow travel/project completion, Exploration, desktop/mobile bottom clearance, light/dark themes,390/1280/1440/2560 widths. Personal8765 save untouched. Rebuild standalone via python3 scripts/package-game.py. Generated build is committed; preview server auto-rebuilds. Source and handoff are ready to continue in another coding tool.

## Branch consolidation — latest instruction

`main` is now the sole branch. Both remote branches had identical history at da7e54e (zero unique commits on either side), so no merge was necessary. The redundant `work` branch was removed at the user’s request. This supersedes earlier references to maintaining or pushing both branches. Continue from `main` only.


## 2026-11-04 Claude Code: Living World update (in progress)

Approved roadmap stages are implemented in order. Research/Scholarship lives in the **Skills** hub (this supersedes the older note placing it under World).

### Stage 1: confirmed bugs and farming
- Auto-replant now plants the player's chosen seed (`farm.next`, saved; older saves default to null) when seeds and level allow, otherwise the harvested crop as before. Workers keep their own crop. Choosing a seed persists across reloads.
- Pens render above the animal market. With no animals, a "Your pens are empty" card offers "Find a hen", which scrolls to and spotlights the Hen row and focuses Buy (never buys). Empty pens are buttons to the same route. Locked seeds say "Needs Farming N".
- Starting a task that First Steps asks for accepts First Steps automatically (never during forecasts or offline simulation), so a new hero's first catches and logs count.
- Cards are held behind the welcome-back summary (`DQ.holdNotes`) and follow it after Continue. Level reveals are unchanged.
- Repaired stale browser tests after the Scholarship and painted-model changes; removed obsolete historical scripts. Validation: 52 regressions, desktop storage, ui-current (all widths, both themes) and the 600-case ui-audit pass.

### Stage 2: one clear objective and contextual routes
- Home leads with the journey destination (the single primary objective), then the two nearest action-skill unlocks (the full list stays in All skills), then other suggestions. The plain welcome line only appears when the intro card is hidden.
- Boss preparation follows the cached battle forecast (`DQ.bossForecast`): at 75%+ wins it says challenge; otherwise it asks for food sized to the forecast's food-per-kill, or a little more strength. The old fixed "five health bars" target is gone.
- `js/routes.js`: `DQ.sourceOf(item)` finds the earliest source (gathering node, crop, animal, recipe, shop, creature drop). `UI.routeChip(item)` appears beside missing recipe ingredients, town project costs and Scholarship costs; it opens the page with the right card selected. A "Back to …" bar returns to where you were; hub navigation clears it. Locked skills open their explanation page.
- Validation: 54 regressions, ui-current and the 600-case ui-audit.

### Stage 3: Willowbrook and regional restoration
- Willowbrook gains four projects after the well and inn: forge (Smithing 5% faster), gardens (crops 5% faster), reading room (+2% XP) and watchtower (monsters deal 2% less damage). Each adds a visible prop to the Willowbrook scene; the scene cache key now includes every finished project for that town.
- Regional projects use their region's materials (crops, fish, ore, logs and bars) and each grants a distinct benefit. All seven still include the original +2% resting recovery, so saves that finished one earlier keep exactly what they had and gain the new effect. Restored regional towns show bunting and one project-specific prop.
- `D.PROJECT_VOICES`: a one-line villager reaction appears in the completion card and the "A living …" panel. Project completions are now visible cards (`project:` keys use the `now` tier).
- A "Restore Willowbrook" destination follows the next unfinished village project. Project steps route the first missing material to its source (or explain the locked skill). Journey tasks that cannot start open the activity page instead of doing nothing.
- Project benefits support `speed_<skill>` and `xp_<skill>` keys. Validation: 56 regressions, ui-current and the 600-case ui-audit.

### Stage 4: adventures and rare discoveries
- `js/adventures.js`. Five once-per-save discoveries (`D.DISCOVERIES`) roll in `DQ.qev` while gathering or fighting in a specific region, with a per-action rate and a pity count that guarantees them. They never roll in forecasts; during offline simulation they are recorded (`disc[id].away`) and listed in the welcome-back summary instead of alerting.
- Three adventures (The Miller's Map, The Lantern Under Ironpeak, The Fallen Star) are ordinary chained quests with `secret` (hidden from the quest log until their discovery) and `adventure`/`stage` tags. They cross gathering, cooking, smithing, crafting, farming, combat and a new `guide` objective that fires when the player reads a creature's field-guide entry.
- Each finale grants an artefact (`type: 'relic'`, unsellable). Holding it reveals a Willowbrook relic project (bell, lamps, star) that consumes it, adds a scene prop, a villager line and a small benefit. Relic projects stay hidden without the artefact.
- One discovery offers a choice (the lost traveller), and one is a lore find with a one-time reward. Discoveries are revisited on the Exploration page ("Discoveries", with adventure chapter progress) and never spoil unfound secrets.
- Save field `disc` (older saves default to `{}`). Validation: 60 regressions, ui-current and the 600-case ui-audit.

### Stage 5: audio
- Master volume, plus a separate nature-ambience bus with its own toggle and volume (settings `masterVol`, `ambience`, `ambVol`; older saves gain defaults). Ambience dips during fights.
- Procedural ambience per region (no audio files, so no licensing): a slowly breathing filtered-noise bed plus loose-timed details (birdsong, crickets, waves and gulls, whistling wind and drips, frogs, fire crackle, chimes, a low drone and whispers). It crossfades when the town changes and pauses with the tab.
- Warmer event sounds (soft bell partials with a little reverb) for level, quest and equip, and new flourishes: `restore` (project completion), `region` (first arrival in a town), `adventure` (final chapter) and `collection`. A cap stops more than five ordinary sounds starting within 400ms; milestones always play. Offline replay stays silent.

### Art completion pack (from Codex) and Stage 6 character fixes
- The pack is merged and live through `js/art_completion.js`. `scripts/build-art-delivery.py` writes WebP delivery copies (25 MB of PNG becomes 6.8 MB) and `js/art_completion_map.js` (explicit crop rectangles; optional `place`). PNG sources stay untouched; re-run the script whenever the manifest changes. The packager embeds the WebP copies.
- Covered: food, logs, bars, arrows, ores, gems, supplies, potions, seeds, crops, mature plants, mining rocks, beehive, furnishings, cottage, worker portraits, all remaining utility icons (Strength/Defence/Health are now distinct), town landscapes, and before/after pieces for the original nine projects composited from saved state. Sheets load lazily with the old art as fallback.
- Later sheets are picked up automatically: item-id entries, `restoration*` sheets (with optional `place`), `soil`/`<crop>-stage1/2` growth stages. `docs/art-completion/NEXT-BRIEF.md` lists what is still missing: pieces for the newer Willowbrook projects and relic displays (until then the painted landscape shows no change for those), the six relic items, growth stages, a woodcutting worker, fitted hero equipment layers and an optional painted world map.
- Hero compositing (`painted_runtime.js`): under body armour the tunic becomes a dark padded layer, trousers under leg armour likewise, and full metal helmets hide the hair. The leather coif keeps the hair until fitted art exists.
- Standalone build is about 42 MB and reaches the title in about 3.3 s headless.

### Stage 7: economy evidence
- `scripts/sim-economy.cjs` and `docs/economy-evidence.md`. Codex's tuning leaves about 40% of the earlier coin supply; early prices are reached quickly and about 3.4M coins of long-term sinks remain. No rebalance was made.

### Stage 8: game feel, QA and playtesting
- `js/feel.js`: equipping an upgrade floats "+N max hit · +N defence" from the hero; finishing a project bursts particles from its card and briefly warms the town scene. Both are off in forecasts, offline replay and reduced motion.
- Discoveries appear on the Exploration page even while that skill is locked.
- New regression for a pre-update save (no new fields, legacy regional project) loading with defaults and playing two offline hours. Keyboard pass: route buttons, first-animal button, empty pens and discovery cards are reachable with visible focus rings. ui-current's effect-cleanup check now waits up to 2.5 s rather than sampling once at 1 s.
- `docs/playtest-plan.md`: profiles, observations, questions and signals for human playtests.
- Final validation: 61 regressions, desktop storage, JavaScript syntax, ui-current (all widths, both themes; three consecutive passes) and the 600-case ui-audit. The claude.ai published page was not updated (no release was authorised).

## Fitted hero armour (Codex next delivery, integrated)

- `js/painted_runtime.js` draws Codex's `hero-leg-layers`, `hero-body-layers` and `hero-head-layers` onto the hero's own pose, in that order. Metal sets map to bands (bronze/iron, steel/mithril, adamant/runite, astral) and keep their own colour through a light tint; every coif uses `head-leather`. Robes, leather bodies/legs, the Hollow Crown and Grubnash's war-helm keep the earlier painted equipment pieces.
- Each layer is trimmed to its alpha bounds once. Helmets measure their own brim row and face opening, so the opening is centred on the face with the brim just above the eyes (the dome is lightly squashed vertically if needed to stay on the canvas). Legs are remapped column by column because the painted stance is wider than the hero's. Hands are redrawn in front of the body layer.
- Under a fitted helmet the hair outside the face becomes a dark lining (no old face patch). Under fitted legs the trousers become a dark padded layer down to the boots. Layer readiness is part of the hero cache key, so the figure upgrades as the sheets load and falls back to the earlier pieces until then.
- `js/art_completion.js` exposes `DQ.completionCrop(sheet, id)` (full-resolution source rectangle). `scripts/build-art-delivery.py` now exports per-entry `target`s as `t` and keeps existing WebP files byte-for-byte unless `--force` is passed.

## Pixel-art rebuild and playtester fixes (Nov 2026)

- **Art**: every painted/AI image was removed (assets/painted, assets/art-completion, their scripts, manifests and tests). All art is now code-drawn pixel art: `pixelart.js` (Spr canvas with materials, automatic top-left lighting, selective outlines; shared ramps `R`, `SKIN`, `HAIR`; the 24 x 32 hero with three faces and fitted equipment), `pixel_items.js` (every item at 16 x 16, families with per-item silhouettes), `pixel_creatures.js` (anatomy builders and a spec for every monster, wildlife creature, companion, townsperson and farm animal), `pixel_world.js` (nine tree species, eleven rock formations, eight town scenes with all sixteen restoration projects in broken and restored states, furniture, workers, skill and menu icons) and `pixel_runtime.js` (installed last; routes itemIco, artImage, creatures, plants, animals, scenes, hero figures and portraits, battle rigs, furniture, cottage, workers and `.pxi-*` icons). `DQ.pixelArt.coverage()` is empty. 28 Nov 2026 (owner, the chunky outlined direction; docs/pixel-art-style.md): the engine sphere-lights ellipses and uses cool-shadow/warm-light ramps; the hero and humanoid creatures are chibis with two-pixel eyes; `pixel_bosses.js` draws the eight bosses at 64 x 64 and the mini-bosses and tower bosses at twice the detail (`A.atScale`), used by `artImage` in boxes of 128 px and more (`A.creatureBigUrl`). The older code-drawn modules (pixel.js, sprites24.js, art48.js, art_identity.js, gear.js, herogear.js, icons48.js) still load as base layers but every hook is overridden.
- **Weapon art** (28 Nov 2026): `pixel_items_weapons.js` (loaded just before `pixel_runtime.js`) wraps `A.itemSprite` and redraws all 119 weapons and arrow bundles in the chunky style: diagonal swords and daggers (`blade` + `hilt`, per-tier guards, grips and pommels), upright warhammers, D-shaped shortbows (`vbow`) and diagonal longbows (`dbow`), staves with a head per wood, fine and tempered bridges with gilt or forged fittings, and the named weapons in `NAMED`. `A.weaponArt` lists them; `tests/art-pixel.cjs` checks every weapon id is drawn there and that tiers differ in silhouette.
- **Showcase and guide**: Settings → Art showcase (page `showcase`); `docs/pixel-art-style.md` records the rules and the internal prototype review. The owner approved this art style after reviewing the rebuild and the showcase.
- **Faces**: hero creation offers three faces (`look.face`, default `bright`; older saves get the default through merge).
- **Progression**: combat XP chip no longer folds catch-up into "+N% XP" (catch-up shown separately, eases off smoothly); gear for unlearned Ranged or Magic neither drops nor sells, with who teaches the skill; A Hunter's Bow needs only Mossbarrow and Hero 18; basic leather needs Defence 1; recipe levels cap at 99 (astral platebody).
- **Usability**: travel states where you are and what opens each road; level-up notes open the new recipe or node; Ready to make is a switch; materials list their uses with a route; denser type and spacing at 100% zoom; the combat page uses two stable columns.
- **Reliability (earlier in this pass)**: project pins never block loading; relics are unsellable keepsakes with safe recovery; live crop art follows growth; study objectives open the guide and reveal weak points; Emberfall's ashen anvil discovery; ambience timers no longer accumulate.

## Enthusiasts and sceptics pass (Nov 2026, Claude Code)

Read `docs/experience-assessment.md` first: the prioritised findings, the before and after evidence, the skill audit and the proposals awaiting approval.

- **First boss**: Grubnash opens at combat 8 (level 12, 20 health before the boss edge, 70 after it since 13 Dec 2026, max hit 3, attack 7, defence 6). His mechanics and drops are unchanged. Evidence comes from `scripts/sim-opening.cjs` and `scripts/sim-bosses.cjs` (see `docs/economy-evidence.md`).
- **Preparation**: `DQ.prepAdvice(monId, forecast)` in `plan.js` gives concrete, honest steps from the real save. `UI.prepSteps` and `UI.specialLine` appear on the boss card. Forecast results say "Estimate … Not a guarantee". The Home objective uses the same advice.
- **Level-ups**: `DQ.heroRevealWorthy` keeps the full Hero reveal for levels that unlock something and every fifth level. Other levels get a compact card that is always shown. Offline Hero levels merge into one card that keeps every unlock.
- **Opening arc**: First Steps has a motive (the well's winch). `thanks` lines on four Willowbrook quests (in `journey.js`) are shown as a card. The `goblin_satchel` discovery (adventures.js, reliable within four goblins) offers XP or coins.
- **Return**: `DQ.returnChoices()` and `UI.returnChoices()` add "Other good options" to the welcome-back summary.
- **Icons**: every `DQ.ICONS` id has pixel art (`pixel_world.js`), and `tests/art-pixel.cjs` enforces it. `UI.choiceIcon` puts icons on all button choices. The action bar uses the task's item art without a tinted tile.
- **Open**: late bosses need a counter-aware simulation. Bestiary mastery objectives and companion effects are proposals awaiting approval.
- **Approved and built (Nov 2026)**: slayer goals in the field guide (`DQ.slayerGoals`). Titles: regular creatures at 250 defeats ("Goblin Slayer"), bosses at 50 ("Bane of Grubnash"), stored as `S().title = 'beast:<id>'` and worn from the guide. Boss trophies at 10 defeats (`trophySprite` in pixel_world.js, `DQ.trophyArt`) can be hung on the cottage Trophy wall (`S().house.wall`, defaults to an empty list for older saves). Titles and trophies are announced once each; stars stay quiet.
- **Companions (approved and built)**: the 17 curated companions keep half their passive and gain a signature trick (`D.TRICKS` and `DQ.trick(key)` in `js/companions.js`, with hooks in `engine.js` gather, thieving, recipe and combat code). Tricks apply in forecasts and offline; floating text shows only live. See `docs/companion-effects.md`.
- **Late bosses**: `COUNTER=1 node scripts/sim-bosses.cjs` shows counters win 100% through Zephyrion (Hollow King 67%). No retune yet.

## Deeper RPG pass (Nov 2026, Claude Code)

- **Unique gear** (`data.js`, `unique: { key, name, text }`; effects in `engine.js` combatRound / monsterAttack; `DQ.uniqueFx()` in state.js). There are 11 new uniques with modest stats and one signature effect each: Leechfang (lifesteal), Wyrdwood longbow (hunter's mark), Thornback buckler (thorns), Viper's kiss (poison), Gale sabre (twin cut), Thunderclap maul (stun), Stormcaller staff (arc), Berserker's torc (fury), Salamander coat (last stand), plus the Warden's greathelm (bulwark) and Smuggler's knot (fortune) from the questline. The eight boss trophies also gained effects (roar, thick hide, riposte, frostbite, bog hex, ember arrows, gale, crown of sorrow). Each regular drop comes from one regional monster at 1/150–1/260, with the first copy guaranteed after about 2.5× the expected defeats (`S().upity`, `S().uniqFound`). Effects show in tooltips and the gear comparison (`UI.uniqueLine`). Inventory and bank cards mark better (▲), worse (▼) or unique (✦) gear (`DQ.gearVerdict`).
- **The Silent Bells** (`adventures.js`, adventure `bells`, Hero 18–28): six chapters across Mossbarrow and Saltmere with Granny Bramble, Harbourmaster Ilsa, Sergeant Orrin and Mother Silt. The ledger decision (`choices` on `bl_ledger`) changes later dialogue, the chapter-five quest-giver and the reward (greathelm or knot).
- **Lasting choices**: `DQ.choiceOf(key)` reads quest decisions (`S().choices`) and discovery choices. Quest text, givers and rewards can be getters (`vary()` in adventures.js). Echoes (the bells' thread, 13 Dec 2026: `D.QUEST_CLUES` ends each main boss quest's closing words with its clue, kept after a who-twist and whole in the Journal; `DQ.questClue(q)`; a boss objective with `before: true` counts an earlier win, used by `bl_tide`): goblin satchel → Orrin's lines; lost traveller → Ilsa's welcome and reward; ashen anvil → Wyrmslayer's reward and line; the bells → late boss quest lines (Frostmaw, Morwenna, Pyrrhax, Zephyrion, Hollow King).
- **Adventure journal** (`js/journal.js`, Home → Journal): one line each for boss victories, story quests, decisions, discoveries, unique finds, new skills, Hero milestones, restorations, first arrivals and time away, grouped by day. Saved in `S().journal` (capped at 200). Older saves get one "story so far" entry. It listens to existing systems and never notifies.
- **Bosses**: for bosses only, a weakness gives ×1.3 (×1.6 with Focus) and a resistance 70% (ordinary monsters unchanged). Old Tusk, Barnacle, Frostmaw, Morwenna, Pyrrhax, Zephyrion and the Hollow King were retuned so a fully prepared hero (field-guide counter, its abilities, 15 food) wins about 75–95% at the requirement; plain melee is a long shot from Frostmaw on. Evidence: `COUNTER=1 node scripts/sim-bosses.cjs`.
- **Presentation**: skill unlocks use the full reveal dialog (owner request); the Hero level-up star is its own 32 × 32 design at 3×; work scenes draw every target at the hero's 3× scale; obvious tooltips and "how it works" boxes were removed (owner request).

## Nice little touches (Nov 2026, Claude Code) — `js/touches.js`

Quiet details layered onto existing scenes; no new menus or notifications. Motion is CSS (time-based) and is off with Reduce effects and reduced motion.
- **Work scenes**: up to two townsfolk appear once a town has restored projects (land scenes only); your equipped weapon leans beside the hero; your active companion sits beside you (fish, ghosts and birds float) and hops when its trick fires. Armour already showed on the working hero.
- **Time of day** follows the player's clock (`DQ.timeOfDay`, `body[data-tod]`, a `.tod-tint` layer) in work scenes and the arena. **Weather** by region (pollen, leaves, rain, snow, mist, embers, wind, motes).
- **Journal memories**: 100th and 1000th defeat of a creature, first catch of each fish from level 20, first 8-hour absence, first knockout (`S().memories`).
- **Unique finds**: their own chime (`unique` in audio.js) and a glow on the item in the pack until viewed (`S().freshUnique`).
- **Boss tells**: a pulsing "!" over the boss before its special (`bossTell` event) and a short arena shake when it lands (`bossSpecial`).
- **Title nod**: the first time each quest-giver sees a worn title, they mention it on the quest-complete card (`DQ.titleNod`, `S().nods`).
- **Door notes**: after 4+ hours away, sometimes (seeded by day) a short note from a local villager in the welcome-back summary.
- **Night home**: at night, Home opens with the lit cottage (or the inn's hearth) and what the night shift is doing.
- **Left menu** tooltips name each skill's next unlock (`UI.nextUnlock`); the title screen's Continue says what you were last doing.


## Review response pass (Nov 2026, Claude Code) — from 438b1e1

Full write-up: `docs/experience-assessment.md` → "Review response".
- **Fixed**: Gale did nothing (a late duplicate `DQ.combatInterval` in skill_expansion.js); one definition now lives in engine.js. Every unique effect and companion trick counts its triggers in `DQ.effectHits` (transient). `tests/ui-effects.cjs` proves each fires in live play, offline catch-up and forecasts, stops when removed, and survives save and reload, in the real page.
- **One damage-type rule**: `D.TYPE_RULES` (data3.js) feeds the engine (`DQ.typeMult`) and all guidance (`DQ.typeRuleText`). Never hard-code "+50%" or "half" again.
- **Preparation advice**: covers bows (pierce), arrows, runes, any raw fish, ability slots and specials, owned potions, brewable Might and ready enchantments (bosses only, and only when the forecast says you are struggling). A boss defeat names the most useful change (`DQ.lastFoe`, plan.js notify wrapper).
- **Herbalism / Enchanting**: first-goals panel on the Brewery; `DQ.enchantPlan()` ranks worn items by the share a rank adds.
- **Home**: the Next step card (`DQ.journeyDoneWhen`), destination below; the onboarding intro panel only returns if the guides are restarted.
- **Simulator**: sim-bosses loads lore, hunting, bestiary, skill_expansion, adventures and companions; `COMPARE=1` (and `PARTS=1`) runs the preparation comparison.
- **Awaiting approval**: Hollow King retune, a late-magic parity check, stacking-to-guarantee, Healing draught auto-drink, bestiary understanding objectives.
- **New tests**: `tests/ui-effects.cjs`, `tests/ui-journeys.cjs` (both need a preview server).

- **Approved and built (Nov 2026)**:
  - **Healing draught:** drunk automatically when food runs out below 25% health, once per fight (engine monsterAttack).
  - **Hollow King:** requirement 97 (the highest any single style can reach; a regression checks every boss), health 580, max hit 36.
  - **Bestiary understanding:** objectives (`DQ.understanding`, `DQ.understood`) raise the research rank by one when done, and bosses get a gold-rimmed trophy (`trophySprite(id, gilded)`). The counters live in `S().beast.weakWins` and `S().beast.answered`.
  - **Simulator:** `PARITY=1` compares the styles at equal combat level. Late magic is not behind; melee is the weakest style at equal combat level (left for a decision).

## Melee, experimentation, goals and the combat page (Nov 2026, Claude Code) — from c64fa8f

- **Melee parity** (approved): `D.STYLE_TUNE.meleeLevel` = 4/3 in `DQ.pstats`. Evidence and the open decisions are in `docs/economy-evidence.md` → "Melee parity".
- **Saved preparations** (`js/loadouts.js`): up to six named loadouts in the Inventory (equipment, abilities, spell, ammunition), with the changes listed before applying, bank withdrawals, missing and locked items shown, and "Return to previous". Copy build is here too. A captured `null` slot means "empty"; a slot that is absent is left alone.
- **Loot suggests a plan**: `D.UNIQUE_USE` gives each unique a "Good for …" line. Its first-find notification has Inspect. `DQ.uniqueSource` (bestiary.js) names the source, and a first-copy guarantee shows on the drop table. Drop rates are unchanged.
- **Goals**: after Grubnash, `DQ.regionNext()` drives the Next step. `DQ.optionalGoals()` adds up to three "Also worth doing" goals (short, a few sessions, long). `D.BOSS_VOICES` adds a spoken line to each boss victory and a villager note afterwards.
- **Return and sharing**: the welcome back screen shows "Since you left" from the journal. Copy my story (journal) and Copy build (Inventory) are user-triggered only, with no save data or identifiers.
- **Combat page** (ui_core `UI.V.combat`): the left column is you (arena, a fighter panel showing each combat skill once beside its Train focus, abilities, food). The right column is the fight (hunting areas, the chosen foe's preparation `<!--battle-brief-->` filled by experience.js, the boss, loot). On phones it is one column in play order (CSS `order`). The separate Loadout and Combat skills panels are gone. layout.js no longer moves combat cards.
- **Combat-level bar** (`DQ.combatProgress`): follows the trained skill's route (`route`), so the percentage and "N XP reaches combat X" agree.
- **Interface**: creature rows in hunting lists open the field guide, at 64px. `A.EMBLEM` gives 32px skill emblems for sizes of 32 and up (the 16px glyphs remain for inline icons). A newly unlocked skill shows a "New" badge (`S().newSkills`) until its page is opened. Backpack and bank categories stay on one line. Headings no longer use Pixelify Sans, whose C reads as O ("Oowhide"); it stays on map labels and the logo. Notifications and the detail box sit above the bottom menu (`--bottom-navigation-space`). Work scenes show the best owned tool and no longer the weapon. Quest cards read: name, place, story, requirements, rewards, action. The map's location card lists what is left to explore, with Exploration and Quests links. Recent activity icons are 32px.
- **Early pace**: `D.EARLY_PACE` (non-combat skills only). Evidence is in `docs/economy-evidence.md` → "Early pace".
- **Proposals, not built** (need approval): `docs/proposals.md`.
- **Tests**: regression covers melee parity, saved preparations, unique plans, later regions, return/sharing, the combat-bar route and early pace. ui-current covers the combat layout, field-guide links, the New badge, no weapon in work scenes, quest order and the map summary. ui-effects covers the Night study test.

## Town quests to each boss (Nov 2026, approved: "add enough quest options in each town")

- 29 quests in data.js (`TQ(...)`, after the main quests), so that every town has a quest available within 6 Hero levels from its first quest to its boss. Willowbrook +2, Mossbarrow +2, Saltmere +2, Ironpeak +5 (Hero 34–46), Gloomfen +4 (60–67), Emberfall +4 (77–86), Skyreach +5 (84–95), the Hollow Crown +4 (90–98).
- They use only existing creatures, gathering spots, recipes and crops. Givers are existing characters except where a town had none to spare. Each has a `thanks` line, shown on the claim card and in the journal. Rewards follow each region's neighbouring quests (coins pass through economy.js as usual).
- Regression: every objective must point at a real creature, spot, recipe output, crop or item; every requirement must exist; ids must be unique; and no town may have a gap of more than 6 Hero levels between quests.

## Nov 2026 brief: clearer RPG, fewer errands (Claude Code) — from 69f7422

Stages are separate commits so each can be reverted on its own.

**Stage 1: readability and navigation (c65e564)**
- **Type:** a "UI standard" block at the end of css/style.css: 16.5px body, 16px buttons, Alegreya SC headings, 14px meta text. Delete the block to revert.
- **Rail:** icon, name, level or lock, and one bar; exact XP is in the row's hover/focus detail. Every skill fits at 1440 × 900.
- **Header:** health sits with the name and Hero bar. Stop is a neutral labelled control. Action progress and skill-level progress are separate bars.

**Stage 2: layouts (d66f825)**
- **Combat:** `DQ.combatFocus()` is the single selected encounter for the preview, the brief and the start/retreat strip. Also: `DQ.dangerOf(m)` gives a labelled danger line, the eat threshold is a stepper, abilities show slots first with Ready/Future tabs, and a defeated boss is an optional rematch.
- **Home:** `S().journeyTarget` fixes a boss goal when you choose it, and `DQ.goalDone()` drives the "Goal complete" panel. "Choose a goal" is a dialog.
- **Inventory:** a stable `#detailbox` on desktop and 48px item art. Tools moved to Hero → Tools (`UI.V.tools`).
- **World:** the map is the selector. The region list under it uses the map's names, and locked names no longer leak.

**Stage 3: everyday resources and skill unlocks**
- **Gathering from any town:** `DQ.nodeHere(n)` (state.js). An ordinary fishing spot, tree or ore can be worked from any town once its home town has been reached.
- **Regional exceptions:** thieving targets, and the signature resources in `D.SIGNATURE_NODES` (skyfin, void eel, elder, gloomwood, astralite, voidstone).
- **What stays local:** discoveries and adventures still check where you are. Revert by making nodeHere return `n.town === S().town`.
- **Unlock rules:** in data3.js, built on the existing actionReq system with requirement kinds hero, combat, skill:, tool:, own: (kept), use: (consumed when learned), visit: and beasts. `DQ.reqProgress` / `DQ.reqLabel` (state.js) supply progress and labels. `UI.unlockSteps` (skill_expansion.js) is shared by the locked page and Home's "Unlocks ahead".
  - Cooking: 5 fish caught + 5 logs chopped.
  - Mining: own any pickaxe (kept). It is sold in Willowbrook, or Old Brannoc's "A Miner's Pick" now asks for logs and rats instead of mining.
  - Farming: Hero 5, 15 logs chopped, 5 potato seeds (planted).
  - Scholarship: Hero 12 + 8 different creatures studied.
  - Hunting: 20 logs chopped, hold 3 wooden traps, combat 8. Leather string comes from a cowhide (Crafting 1), traps from 2 logs + string (Crafting 2). Held traps give +5% Hunting XP each, up to 3.
  - Herbalism: 20 harvests + Farming 10.
  - Exploration: 25 fish, 25 logs, visit Mossbarrow.
  - Crafting (Hettie's quest) now opens at Hero 8 and uses ordinary logs. Thieving, Smithing, Magic, Ranged and Enchanting are unchanged.
- **Older saves:** `migrate()` grants every skill the save had under `D.UNLOCK_BEFORE` (or any skill with XP), once, marked by `unlockRules: 2`.

**Stage 4: content, sources and making categories**
- **Content counts** (before → after): fish 15 → 29, trees 9 → 18, ores and minerals 11 → 22 (gathering 35 → 69). Recipes 121 → 196: cooking 22 → 49, smithing 57 → 72, crafting 42 → 75. Recipes are about 1.6×, not fully doubled; each addition has a real use rather than padding the count.
- **Largest gap between unlocks:** fishing 14 → 6, woodcutting 15 → 10, mining 15 → 9, cooking 10 → 7, crafting 9 → 6, smithing unchanged at 12.
- **Uses for the new content:**
  - New fish cook into food. Thirteen "fish suppers" combine a new fish with a crop (`dish` on the item).
  - New logs make nine wooden shields (`D.WOOD_SHIELDS`): about 60% of a metal shield's defence, plus ranged or magic.
  - New minerals, and silver, make twelve skilling charms (`D.CHARMS`), amulets that make one non-combat skill faster or give it more XP. `DQ.charmFor` in systems.js extends extraSpeed/extraXp.
  - Gathering tools can now be made (`D.TOOL_MAKE`, data3.js): Smithing makes pickaxes, axes and hoes; Crafting makes rods and gloves. Inputs cost about the tool's sale value; the shop sells at 3× that.
  - Formerly unused materials now have uses: silver, wolf pelt, gloomwood, voidstone.
- **Art:** new features in the fish drawer (flat, ray, spines, whiskers, bars, waves, veil, glow spots); new log features; eleven mineral structures in `drawOre`; nine tree kinds; `woodShield`, `charmSprite` and `dishSprite` in pixel_items.js. art-pixel.cjs passes (pixel-unique items, distinct fish and tree outlines).
- **Shared information:** `DQ.sourcesOf(id)` and `DQ.purposeOf(id)` (routes.js) add "How to get it" (gathering spots with level and any-town or regional, recipes with ingredients held, shops in reached towns, creature drops, quest rewards) and the item's purpose to every item tooltip and the inventory detail panel. All of it comes from the game definitions. Unmet creatures and unreached towns are never named.
- **Crafting and Smithing pages:** categories by material, then type (`DQ.recipeGroup`, ui_core.js). Smithing: Smelting, each metal (Weapons / Armour), Tools. Crafting: Armour (by hide), Wood (Bows / Staves / Shields), Arrows, Jewellery, Charms, Basics, Tools.
  - Each category chip shows how many items are ready, or a lock with its level.
  - Each card shows "Ready to make", "Missing …" (amber) or "🔒 Smithing 30 (you are 12)" (grey).
  - The stage follows the visible category.
- **Economy:** `sim-economy.cjs 24` gives 493k coins at 24h (461k before) and Hero 64 (63). New resources sell at about 80% of their neighbours' values.

## Sprite resolution and gear arrows (Nov 2026)
- Sprites up to 64 px are upscaled with Scale2x twice (4× pixels, same designs) in `js/pixelart.js` (`hires`, `logicalOf`); `snapAll` in pixel_runtime.js snaps to the logical size so layout is unchanged. Quest-giver faces use the same upscaler. Scenes and backdrops are unchanged.
- Gear arrows now compare the summed stat changes for every slot (weapons used damage per second, which marked Soldier's Blade as worse than a Bronze Knife). They show in the backpack, bank, shop, rare shop, recipe cards, item tooltips and the item panel ("Better overall · stats +10 in total"). Regression check covers every gear item.

## Six restoration projects in every town (Nov 2026)
- Each region now restores six places like Willowbrook: its original project plus five more (`moreProjects` in js/journey.js, ids `moss_*`, `salt_*`, `iron_*`, `fen_*`, `ember_*`, `sky_*`, `hollow_*`). Costs use regional materials and rise through the region (2–8 hours of that region's earnings in `sim-economy.cjs 24`; milestones unchanged). Bonuses are small and mostly skill-specific (+5% XP or +3% speed for one skill; a few +1% damage reduction, +2% coins, +3% food healing, +5% resting; Skyreach's bell is the only +1% XP to all).
- Every project has a villager voice and its own damaged/restored 32×32 piece (`piece()` in js/pixel_world.js keyed by `art`) placed in the town scene (`PLACE`).

## Recommended quest levels (Nov 2026)
- `DQ.questRec(q)` (js/meta.js) works out a recommended Hero level (the quest's own, or its region's first for adventures), Combat level (the strongest creature it sends you to fight) and the highest skill level its gathering/making steps need. Shown as chips on quest rows and a "Recommended" row on the quest card, green once met and amber before. Quest lists sort by `questRecScore` after main/ready quests.

## Lived-in towns, deliveries and the clickable village (Nov 2026)
- Town scenes (`js/towns.js`, replaces `sceneFor`) are 320 × 180: three rows of homes (lit and smoking when lived in; more are lived in as the town is restored), streets with townsfolk, the region's landmark and trade, and every restoration site along the front at its construction stage (`stagePiece`: ruin → foundations → walls under scaffolding → nearly finished → restored).
- Projects are built in deliveries (`DQ.projectGive/projectNeed/projectProgress/projectStage` in js/journey.js; `S().projectGiven`, sanitised on load). Each material can be handed over as you get it; completion happens when the last delivery lands.
- The Projects page is the village: `A.siteLayout(town)` places a clickable spot over each site (badge: ! ruined, % in progress, ✓ restored); the card beside it gives the place's small story, benefit, stage bar, materials with Deliver buttons. The scene renders at 3× (960 × 540) on full desktops and 2× on shorter or narrower windows.
- Buttons must not use `data-b` values that match a live binder (e.g. `coins`); project buttons pass `id|item` in `data-a`.

## Quest reward reveal (Nov 2026)
- `js/quest_claim.js`: claiming on the Quests page turns the quest card into a reveal (giver's thanks, then each reward tile pops in with its amount counting up on elapsed time). Stays until Continue, or until another quest/tab is chosen or the page changes. Reduced effects shows everything at once. The duplicate page banner is dismissed; the bell keeps the record.

## Notifications at the top; companion pop-ups (Nov 2026)
- Desktop: notification cards (`#notes`) and short messages (`.toast`) appear at the top right just below the menu bar; a short message sits above the cards. Phones keep them above the bottom menu.
- A new creature companion opens a pop-up (art, bonus, Make active / Meet them) through `DQ.popupQueue`, which waits for any open dialog to close; the bell keeps the record. Notifications with `popup` use this route.

## House room pictures and worker beds (Nov 2026)
- `js/house_rooms.js`: each House room button shows a 24 × 24 code-drawn room scene (`DQ.roomArt`). The Workers page opens with a Worker beds panel: beds filled (bed icons) and `DQ.bedPlan()`'s single next step for another bed (buy the cottage → build the Servants' quarters → place/upgrade Bunk beds, with the cost) and a button straight to that room. Beds come only from Bunk beds (+1/+2/+3 over the one you start with); the "No free beds" message names the next step.

## Short messages and away-choice results (Nov 2026)
- Short messages (`DQ.toast`) appear just above the button that was pressed (its position is remembered at the press, so redrawn buttons still count) when on the same page/dialog within 1.5 s, otherwise at the bottom; they draw in `#toastlayer` above dialogs. Notification cards stay at the top right under the menu.
- Choices from time away (`DQ.resolveEvent`) measure what changed (coins, items, health, new effects) and the card turns into a result in place, in both the welcome-back pop-up and Activity (`UI.eventResultHtml`); no message is sent behind the dialog. Results clear on leaving the page or closing the pop-up. Fixed a crash in `makeAwayEvents` when fewer event types were possible than the number rolled.

## Compact item tiles; lists keep their place (Nov 2026)
- Backpack/bank slots are 64px (48px art); shop stock tiles are about 100px wide (48px art, name, small price) in a wider stock panel.
- `js/keep_scroll.js` (loaded last) notes every scrolled element's position before a same-page redraw and restores it after, so picking an item no longer throws the list back to the top a moment later. Changing page still starts at the top.

## Compact top menu on narrower windows (Nov 2026)
- Below the 1600 layout width (`html.lw-1600`, roughly windows under 1360px) the six top-bar page buttons stack a 13px label under the icon, halving the menu's width so it never overlaps the coins, backpack and settings; `tests/ui-fit.cjs` checks 1000–1920px windows.

## Welcome back, at a glance (Nov 2026)
- `js/welcome.js` (`UI.welcomeBody`) replaces the text summary: a banner (portrait, time away in the Silkscreen pixel face, a status chip), picture tiles for level-ups, XP, coins, creatures and items (big abbreviated numbers), chips for quest rewards and research, one next-step card, picture cards for other good options (`DQ.returnChoices` entries carry `art`), then decisions. Decision buttons show their odds under the label instead of a line of text. Silkscreen is embedded from `fonts/` by the packager.

## Fantasy lettering (Nov 2026)
- New default type, "Storybook": Cinzel headings, Alegreya (calligraphic book serif, weight 500, lining figures) for text, buttons and numbers, replacing the thin Alegreya Sans and the JetBrains Mono code font. Settings → Lettering also offers Adventurer (MedievalSharp headings), Pixel (Silkscreen + Pixelify Sans) and Original. Applied via `type-*` classes on <html> that redefine the font variables; all fonts are local variable woff2 files in fonts/ (SIL OFL), embedded by the packager.

## Thieving purpose, cooking, burning, selling animals (Nov 2026)
- Thieving now matters beyond its (deliberately low) coins (`engine.js`): Silver tongue (shops 0.15% cheaper and buy 0.2% dearer per level: `DQ.buyPrice/sellPrice`, used by the shop, item panel and `DQ.buy/sell`); Lockpicking (treasure chests +1% coins per level from 20, a second gem from 30; "Pick the lock" choice on away chests from 25, `DQ.pickChance`); signature hauls more likely above the target's level. Announced as level unlocks (D.UNL) and shown as chips on the Thieving page (`UI.thiefPerks`). sim-economy milestones unchanged (the simulated player does not train Thieving).
- Cooking: any raw fish you hold can be cooked whatever your level (`DQ.recipeLvlOk`); level sets the burn: 30% at the recipe's level, −2.5%/level above to 1%, +4%/level below to 85% (was 55% at level, −2%/level). Cards and group tabs follow.
- Farm animals can be sold (half price, stored produce collected first) to free a pen: `DQ.sellAnimal`, Sell button with confirmation on each pen.

## Tools are equipped, not carried (Nov 2026)
- Owned tools stay in `S.inv`/`S.bank` (save compatibility, `DQ.have`/`toolTier` unchanged) but `DQ.isTool` keeps them out of `DQ.packSlots`, the backpack and bank grids, their category tabs, and Bank all. The Tools tab lists them.

## Carpentry, Sailing and Beastmastery (Nov 2026)
- Files: `js/skills_new_data.js` (skills, items, recipes, voyages, unlock lines; loaded after economy.js), `js/skills_new_art.js` (planks, boats, islands, emblems, icons; after towns.js), `js/skills_new.js` (activity kinds, perks, pages; after minibosses.js).
- **Carpentry** (artisan; unlocks after chopping 60 logs at Woodcutting 10): saw 7 woods into planks (Lv 1–82) and make fittings; it builds no whole boat (13 Dec 2026: the five hulls, Skiff, Cog, Sloop, Caravel and Galleon, are built only on Sailing's ship screen, `js/shipyard.js`, part by part from planks, string, cloth and bars, `D.BOATS`). Uses the shared recipe page.
- **Sailing** (gathering; unlocks after visiting Saltmere with a skiff): 9 timed voyages (20–84s) to islands, each needing a boat tier; coins plus island loot (feathers, fish, seeds, gems, ores, cloth, chests). Activity kind `sail` on `DQ.KIND_EXT`. Voyage XP ≈ 85% of gathering per second (5 + 0.4 × level raw/s) since the haul is the reward.
- **Beastmastery** (gathering; unlocks with a companion and Hunting 5): train owned companions (kind `train`, 6s sessions) to raise their level; each Beastmastery level adds 0.5% to every companion bonus (`DQ.beastMult`, ×1.5 at 99) and from 25 farm animals produce 0.3%/level faster.
- Engine: `DQ.KIND_EXT[kind] = { skill, page, label, dur, check, done }` lets a skill add an activity kind that starts, stops, queues and catches up offline like the rest. Boats count as moored (DQ.isTool), not carried.
- Rail: 17 skills; `html.rail-tight` (page height under 1180) applies the compact 36px rows. icons48's legacy renderer no longer throws on new icon names.

## New skills: earlier unlocks from things you make, and a purpose each (Nov 2026)
- Unlocks: Carpentry ← own a Bronze handsaw (Smithing 2: 1 bronze bar + 2 logs); Sailing ← own a skiff (built on the ship screen, which opens on the first visit to Saltmere) and have visited Saltmere; Beastmastery ← own 3 wooden traps (Crafting) and Combat 10. No companion needed.
- Carpentry: planks replace logs in every furniture upgrade (tiers 2–3) and in restoration projects from Saltmere on (logs already delivered convert on load); planks for the ships on the ship screen. Planks are worth ~1.15× the log, so sawing is a modest value-add, not a coin machine.
- Sailing: voyages bring cloth (boats, furniture), gems, exotic seeds and other regions' ores early; "Sea legs": +0.3% Fishing speed per Sailing level.
- Beastmastery: "Lay traps · <region>" (kind `train`, id `lure:<town>`, 8s, a quarter of traps break) befriends that region's signature companion (`DQ.signatureOf`, `DQ.befriendChance`: 3% + 0.15%/level, more above the region's level, max 25%); otherwise brings that region's hides, feathers and trophies. Region trap lines open at Beastmastery town-index × 10. Training companions and the companion-bonus / farm-animal perks remain.
- Evidence: `node scripts/sim-new-skills.cjs` (voyage XP and value per hour vs Fishing; plank value added; boat material costs). See docs/economy-evidence.md.

## Towns and skill scenes to scale (Nov 2026)
- Towns are drawn at 640 × 360 (was 320 × 180) so homes, townsfolk and the 32 px restoration pieces agree in size; more streets, a square, framed windows, shutters, flower boxes and smoke. Your boats are moored at Saltmere's quay by tier, traps sit at the meadow's edge once Beastmastery lures there, crops grow by the Willowbrook cottage.
- The Village scene fills its panel (no longer snapped to 1×/2×) and pans sideways on phones, starting on the chosen site.
- Skill pages no longer stretch the whole town behind the hero: each kind has a close-up of its part of town (woodland edge, quarry, jetty, market street, kitchen, forge, workshop, timber yard, mage's study, harbour with your boat and the chosen island on the horizon, trap meadow) at the hero's 3× scale. The hero is 72 × 96 (was stretched to 102) with feet on the scene's ground line. `tests/ui-current.cjs` checks the sizes.

## Combat: skills and abilities on screen (Nov 2026)
- The player's rule: only "useful but nothing to do" information may be hidden behind a click; anything you act on stays visible.
- Each fighting-style button shows its skill's level and progress bar (Attack/Strength/Defence, or Ranged/Magic + Defence); Health and the combat level (which opens the level breakdown) sit beside them.
- Abilities sit in a full-height panel beside the fight (after the player found them squeezed into a scroll at the bottom): ability slots (filled slots show In use / Idle and remove on click), every ability you can slot as a button (Swap in when full, replacing the last slot via `UI.DO.abilswap`), ; food (eat buttons, auto-eat, eat-below) is the row under the style strip. Prepare, Equipment, Boss and Loot, and the Selected creature / Explore bar, moved to the top of the creatures column. On narrower or shorter desktops the fight uses 4× sprites so everything fits at 1280 × 720 with all abilities unlocked.

## Combat layout D (Nov 2026)
- The player compared four mockups (Battle HUD, Duel sheet, Hunt board, and a combination) on a design canvas and chose D: the Hunt board's order of play (1 Choose, 2 Ready, 3 Fight) with the Battle HUD's big stage and single action bar.
- Built in `js/combat_simple.js` by rearranging the page ui_core.js draws: the creatures column moves left with a step header and a boss button at its foot; the Ready line, the fight's own line and the `.combat-hud` (Train / Abilities / Food) are added around the arena; the old full panels stay hidden as pop-up sources.
- Creatures face the hero in fights (mirrored; the chicken is drawn facing left already).
- Laptop sizes: the stage gives way first (fight line moves into the Ready line, sprites 4×, then 3× on short windows); the action bar never scrolls. Checked at 1280 × 720, 1366 × 768, 1440 × 900, 1600 × 900 and 1920 × 1080 with every ability unlocked, both themes, and phones (stacked: Ready, fight, action bar, then Choose).

## Field guide entry across the width (Nov 2026)
- The entry (`UI.openGuide`, js/bestiary.js) was a long single-column scroll. It is now a wide card (`.fguide`, up to 1240px): the creature and its six-step research ladder on top, then three columns: Know it (sighted, weak points, vitals, and an adventure giver's study notes), What it carries (drop table), Its story and your goals (field notes, legend, understanding, slayer goals and stars). It fits without scrolling at 1440 x 790 and 1920 x 1080; phones stack it in one column.

## Lore for every creature (13 Dec 2026)
- Owner (review P7): every creature has a field note (one or two sentences) and a legend (three or four). `D.LORE`
  (js/lore.js) now covers all 178 creatures: the 22 newer regional ones from js/creatures_expanded.js, the 40 hunting
  animals (notes stay in js/hunt_tiers_data.js, their own legends in `D.HUNT_LEGENDS`, real animals told the way the
  towns tell them) and the 32 tower floors (`D.TOWER_FLOOR_LORE`, keyed by the creature a floor grew from and copied to
  `tw_<town>_<n>` by js/towers.js, so a roster change that picks a new base shows up as a gap). The capture beasts keep
  a note only (their page shows no legend). Until earned, the legend's slot in `UI.openGuide` reads Undiscovered.
  `tests/muse-december.cjs` fails on any gap or a legend equal to its note, and checks the Undiscovered slot.

## November 10 — Beast bonds and UI continuity (current)

This section supersedes historical notes above about top-right notifications and endlessly repeating owned-companion training. Full rules, significant choices, balance assumptions and tests: **docs/beastmastery.md**; measured support-DPS rows: **docs/beast-balance.json**.

Implemented ten-level passive bonds, deliberate food/coin training (45-minute per-beast cooldown; replaced on 13 Dec 2026 by queued drills, see the end of this file), four distinctive species and evolved forms, three wall-clock expedition tiers, per-species pity tracks, quiet journal/return summaries and additive save migration. Existing companions and wooden-trap fieldwork remain. Fixed extended Sailing/lure task save validation/resume; old owned-training jobs stop safely on load. Failed new-system save transactions restore state for retry. No save version change.

Scholarship ranks now share cards; notices rise from the bottom; missing-item routes focus exact recipes and clear conflicting filters, including locked previews. Required town travel animates then returns to the selected activity without starting it. Farming is an interactive code-drawn estate with fields, pens and bounded supply pages. Quest rewards stay in the same-size selected card; ready quests/projects have clearer actionable states. Enemy defeats now have a brief exit/caption, skill activity markers no longer cover levels, and mining output sits outside character art.

Implementation entry points: `beastmastery_data.js`, `beastmastery_art.js`, `beastmastery.js`, `farm_estate.js`, `ux_update.js`, and existing `quest_claim.js` / `journey.js` hooks. Main baseline bc6d491; no push or publication. Rebuild with `python3 scripts/package-game.py`.

Validation uses isolated browser/test saves. Existing 104 regression checks, 8 art checks, desktop storage, new engine specs, real 12,000-attempt trap checks, 16 support-DPS simulations and desktop/phone browser interactions are documented in docs/beastmastery.md. No human playtest or native Steam Cloud validation is implied.

### Quest acceptance follow-up
Accepting a quest stays on Available while any quest remains acceptable. Accepting the last available quest switches to Active and selects that newly accepted quest. Implemented in `UI.DO.qstart`; accepting quests remains separate from claiming their rewards. Standalone rebuilt; regression and isolated browser acceptance checks cover the change.

### Compact combat and navigation follow-up
Desktop skill rail reduced from 208 to 180px without shrinking lettering or emblems; the combat Choose column is 260px rather than 320px. Train and Food receive most of the bottom HUD width. Abilities moves to the smaller right column, with compact equipped slots and the existing interactive Manage pop-up for selection. Empty slots open that manager. The future third slot is a short hint instead of another large tile. Earlier all-ability-buttons-inline guidance is superseded by this player request. Verified with laptop/ultrawide fit checks, both-theme combat measurements and ability selection in the standalone build.

## Story scenes, restoration feedback and farm separation (current follow-up)

Read **docs/story-and-restoration.md**. New `story_data.js` / `story.js`, loaded after the existing late UI wrappers, extend the existing quest/discovery/choice/journal systems with skippable, player-paced pixel storyboards. Major new events offer scenes without stopping work; offline progress and loading older saves never create a backlog. Home → Journal → Story so far replays scenes and holds undecided choices; automatic scenes can be turned off there. Opening priorities explicitly change the chosen Home goal, while discovery/ledger decisions retain original costs, rewards and downstream branches. Quest-choice claims preserve the same-card reveal.

Home guidance now includes Orrin's goblin quest and Mabel's supper. Every restoration has ruined/restored building art, a permanent-benefit explanation, a villager response and a highlighted completion summary/site. Farm workspaces split Crops & fields from Livestock & pasture. Fixed tile heights, bounded Prev/Next pages and maximum/future-capacity browser checks preserve the no-page-scroll rule.

Validation: story engine and browser suites plus existing engine, Beastmastery, art, storage, layout and journey suites. The accelerated road-focused opening completed four opening quests in its first half-hour without granted resources; this is automated evidence, not human feedback. Source and standalone updated locally; no publication or push.

### Farm destination styling and seed palette
Crops and Livestock now have distinct original pixel emblems, warm field versus green pasture styling, supporting labels and explicit selected states. Switching uses a scoped native view transition (with a continuous slide/fade fallback); reduced motion switches immediately. Keyboard focus follows the selected destination. The crop supply column is wider and all ten owned seed types appear together in a two-column grid on desktop and phone, with no seed pagination. Plot/pen and livestock-market pages remain bounded. Seeds & planting keeps its controls together without a redundant settings heading. No farming/economy/save rules changed.

### Settings organisation
`js/settings_layout.js` composes the existing settings controls into five destinations: Display, Audio, Gameplay, Saves & backups, Help & extras. Display groups theme/size/backdrop in Appearance beside lettering and notification/accessibility controls. Audio separates volume, music/effects and individual sound filters. Gameplay contains combat/offline options, hero name, story/guides and play-time information. Save transfer, automatic backups and destructive restart are distinct cards. Shortcuts, testing/art tools and About are under Help & extras. The redundant Settings self-tab is removed when it is the only utility tab; Balance remains available when tuning tools are enabled. Existing handlers/save keys remain; legacy category names map to the new groups. Desktop cards use available horizontal space; mobile stacks them. Verified all five groups in both themes at phone/tablet/laptop/desktop/ultrawide sizes, plus working display, audio, profile, story and non-destructive save-dialog interactions.

## Merge of the ChatGPT/Codex work (Nov 2026) and known test state
- The story scenes, restoration banners, Beastmastery rework (assigned beasts, trap expeditions), farm estate and quest-flow changes were recovered from a ChatGPT sandbox copy (it had never been pushed), compared against `main`, and merged onto the current game. Hand-merged fixes: `tests/story.cjs` loads the skill data, `js/engine.js` tolerates main quests that unlock no skill, the tab count badge is 13px (readability floor), and the browser tests no longer hard-code `/usr/bin/chromium`.
- `tests/story-ui.cjs` was stale beyond its restoration step (it expected side-quest and discovery decisions to open scenes). Rewritten 20 Nov: the ledger and the ashen anvil decide inline, scene layout checks use a main-quest scene.
- Codex's seven recommendations were all built afterwards: see "Codex's recommendations" below.

## Codex's recommendations, built (Nov 2026)
Checked by `node tests/ux-roles.cjs` (browser) plus the existing suites.
1. **Cutscenes only for main quests.** Already true in the merged code: 13 of 90 story scenes are cinematic (the opening, main quests, boss victories); the other 77 appear in cards. The test asserts side scenes never open `.story-modal`.
2. **Town-project states** (`DQ.projectState`, `DQ.projectContribution`, `DQ.PROJECT_STATE` in journey.js): each site is `needs` (scaffold icon, "Needs supplies"), `can` (hammer, "Can contribute": you hold a material it needs; coins alone never count), `ready` (star, "Ready to finish"). Markers show the icon always and the label when selected or hovered; a legend counts each state; a line under the map says exactly what you can give. Old class `deliver-ready` is kept on ready sites.
3. **Restoration payoff in place** (`js/restoration_fx.js`, banner in story.js): supplies fly from the list to the site, the old town picture melts into the repaired one with a flash, then one villager line and "Active now: <benefit>" show in the banner. Skipped under reduced motion / calm.
4. **Food for an expedition** (`js/expedition.js`): the Ready line says "Food lasts ≈ N min" from a ten-minute dry run against the creature in front of you (endless pack, your real gear; the original save object is restored, never replaced). "Plan food" offers 30 min / 1 h / 2 h / overnight, says how many meals are needed, and starts one cooking batch (`startAct('recipe', id, {limit: n})`). A batch that finishes, or uses every ingredient, stops with a green "Batch complete" note (`stopAct(silent, why, done)`) instead of a warning. `act.limit` is saved and restored.
5. **Hunting and Exploration roles** (`js/hunt_roles.js`): Hunting leads with "Today's hunt" (one quarry and its habitat, with truthful reasons: quest target, drops you need, next field-guide entry, not yet met) plus a short list of other quarry; Combat keeps the area chooser. Exploration leads with the next worthwhile discovery (adventure chapter, unvisited town, creatures still to find) and a compact realm-progress table; the duplicate creature art is gone.
6. **Companions by usefulness** (`js/companion_choice.js`): each beast has a job (striker, provider, scholar, bossbreaker). The selected beast is previewed with what it gives at Bond 1 and Bond 10, a plain "best when" line and a comparison with the companion with you; target cards name the job; a one-line explanation separates expeditions from fieldwork. When an expedition brings a beast home, a pop-up compares it with your current companion and offers "Bring along". The preview moves below the lists on phones and loses its extra lines on short screens so every control stays on screen.
7. **Why you need it** (`js/item_uses.js`, `DQ.usesOf`): truthful uses read from the live save, in priority order: your pinned or nearest restoration here, an active quest hand-in, a research step, your next boat, the recipe it feeds, a seed's field. Shown in item tooltips and under the selected task on activity pages, each with a link to the place that uses it. Hunting reasons reuse it ("Drops feather: used in your restoration").


## Beastmastery ranch (Nov 2026)
Beastmastery opens on a ranch: each owned beast stands in its own pixel pen (`js/ranch_art.js`, `js/ranch.js`, "The ranch" block in css/style.css) with a bond badge, a hungry/napping/fully-bonded state and a "With you" flag. Pick a food on the shelf, select a pen, press Feed & train (`UI.DO.beastfeed`, engine `Q.trainBeast(id, food)`); the food flies to the pen and the bond rises. Tabs: Ranch, Trapper's shed (capture, previews, expeditions) and Fieldwork (wooden traps); the old page is reused for the last two. Pens are native-size images at whole-number 2x/3x; three columns by two rows on desktop, one pen per page on phones (the phone page scrolls by design). Engine rules in docs/beastmastery.md are unchanged. Tests: `tests/ranch.cjs`, `tests/beastmastery-ui.cjs`, `tests/ux-roles.cjs`.


## Fighting styles: Melee, Ranged, Magic (Nov 2026, from the player)
The player chooses how to fight by the weapon they hold, and that weapon family levels as they use it.
- **Melee replaced Attack and Strength.** `D.SKILL_ALIAS` maps the old ids to `melee` (`DQ.skId`), `D.SK.attack/strength` point at Melee, and `S.xp.attack/strength` are non-saved accessors onto `S.xp.melee` (`DQ.xpAliases`, re-attached whenever `DQ.S` is assigned). Gear requirements, abilities and old code that say `attack`/`strength` keep working; new code should say `melee`. Gear *bonuses* (atk, str) are unchanged.
- **Old saves:** `migrate` sets Melee to the higher of Attack and Strength and keeps the lower as `S.xpLegacy`, which still counts in `DQ.totalXp`, so Hero level never drops; combat level never drops either (`.65 × Melee`). Original values are kept in `S.xpOld`.
- **Pace:** a melee hit pays 2 XP per damage to Melee (was 4 to one of two skills), so combat level rises as fast as when both were trained evenly. Quest rewards written for Attack/Strength pay Melee half their sum (`D.foldMelee`).
- **Ranged and Magic are open from the start** (`unlock: 0`, no quest). Hunter Wynn's and Archivist Merrow's quests remain as stories that reward a bow/staff and ammunition. Shops sell bows and staffs from Willowbrook.
- **Catch-up:** `DQ.catchUp(sk)` triples XP for a fighting style below 70% of your best one; the Train button says "Learning 3× faster".
- Melee has two training buttons like the others: Offensive (Melee) and Defensive (Defence). A saved `accurate` focus reads as Offensive.
- Evidence: `node scripts/sim-bosses.cjs` is unchanged within noise; regression covers the save merge.


## Combat: Where to fight (Nov 2026)
`js/where.js` replaces `UI.areaPanel` (the earlier versions in hunting.js and minibosses.js are superseded). The 260px column shows, without scrolling: the quest target row (Track / Challenge), each area as a card with creature portraits and odds, the challenges as tiles, and the boss foot from combat_simple.js. Clicking a portrait sets `UI.taskChoice.combat` so the stage and the Ready check show that creature before you explore. Rarity words live in each portrait's tooltip and aria-label.


## One scale for fighting styles (Nov 2026)
Melee, Ranged and Magic now share combat-level weight, effective level (`D.STYLE_TUNE.level`) and XP per hit; bow, staff, spell, ability, robe and Alchemy levels were rescaled to the sword tiers. Evidence and numbers: docs/combat-balance.md. Gear bonus labels: Accuracy (`atk`) and Power (`str`).


## "Five more minutes" update (Dec 2026)
From the player's request to build all five retention recommendations, plus follow-ups in the same session.
- Challenges: ten new mini-bosses (two per region, Saltmere to Skyreach) in `js/minibosses.js`, tuned on the ladder (`node scripts/sim-bosses.cjs`): 99-100% at the requirement with region gear, 5-10 food per win.
- Combat levels 60-95: eight abilities, nineteen techniques, a fourth slot at Combat 70. The Hollow King's health went from 935 to 1065 (pre-scale) so he stays the final test: 66% at the requirement, 91% at +3.
- Field guide for everything, mastery counts (`S.mast`), album layout, thin progress bars. Up to 10% faster and 10% double on a task done 1,500 times.
- Eggs and the hatchery; Beastmastery tabs renamed (Ranch · beasts and eggs / Trapper · send for an egg / Wooden traps · search a region) with one "Where do eggs come from?" pop-up.
- Collection log under the new Guide top-menu entry.
- The task queue already existed behind the plan button; it is now a visible Queue button with duration choices, shows in the Now card, opens at Hero 3 and advances during offline catch-up when a task runs out of supplies.
- Chunky pixels restored (Scale2x off). First wording pass to RPG shorthand: abilities, techniques, unique gear, companion tricks, choice cards, ranch, eggs, collection. Quest text, tutorials and tooltips were not rewritten.
- Not done: no new economy simulation for mastery beyond the bound above; no human playtest.

- Wording pass 2 (Dec 2026): skill guides and first-time lessons, long tooltips, item and skill tooltips, hints, quest empty states, Home next-step lines and preparation advice now use RPG shorthand. Quest stories (blurbs, thanks, lore, legends) were deliberately left as written. `tests/regression.cjs` no longer requires lessons to be long.


## LittleBird "resume and finish the retention batch" prompt: what was already done and what it added (Dec 2026)
The prompt assumed an interrupted session. Checked item by item against `main`:
1. Two failing tests (top menu count, companion role): already fixed before the prompt; suite was green.
2. Beastmastery clean-up: eggs and renamed tabs existed. **Added**: one vocabulary (a *beast* is any of them; your *companion* is the one with you; "creature" is only used for things you fight), "Make companion" instead of "Bring along", and each beast's journey on its ranch sheet (egg and where it came from, hatched, bond, evolved; `UI.beastJourney`, the egg dates are kept in `S.pets.owned[id].egg`).
3. Field guide build-out: fish, trees, ores, pockets and recipes existed. **Added** crops and livestock (counted on harvest and collect; faster growth and produce), potions (a chance of a second bottle, since brewing has no timer), voyages and trap lines. Later entries on a page read "???" until reached.
4. Navigation: the album (index, picture tiles, ladder page) existed and stacks on phones. No change.
5. Quiet progress: the thin brass bar existed. **Added** the "nearly there" cue: within 10% of the next entry the same bar breathes (off with reduced motion).
6. Wording: two passes existed. No change beyond the new strings.
7. Top menu audit: done earlier; the decision is recorded below.
Final requirements: chunky pixels everywhere (Scale2x stays off; the only new art is the 16 px egg and ten 32 px challenge sprites, drawn in code); both themes checked; **added** save tests for eggs, field-guide entries and the queue to `tests/regression.cjs` (108 checks).

### Top menu decision
Menu: Home, Quests, World, Village, Hero, **Guide**, Shop. Left rail: Now card, Combat, every skill.
- Test applied: does the system need fast, frequent access, and does promoting it encourage continued play?
- **Guide promoted.** The field guide used to be a tab under Combat (two clicks, and invisible to someone who mostly fishes). It now covers every repeatable thing in the game and is the one place that answers "what am I close to?". That is exactly the hook that brings a player back, so it passes both halves of the test. Collection and Achievements moved in beside it for the same reason, which also took Hero from seven tabs to five.
- **Shop stays** (used constantly). **Hero stays** (inventory and equipment are the most opened pages after skills). **Village and World stay**: less frequent, but they are destinations rather than tabs of something else.
- **Not promoted**: Beastmastery (it is a skill, so it sits with skills in the rail), Settings (utility), Bank (a tab of Hero; reached from the backpack).
- Cost: seven entries instead of six. `tests/ui-audit.cjs` checks they fit at every tested width; the phone bottom bar holds eight.
- Menu counts still show available actions only, so Guide carries no badge.

### Current test list
Run everything with `node scripts/run-tests.cjs` (own page server per run, several tests at once, summary of failures; see DEVELOPMENT.md). The list below is for finding the test that covers an area.

`node tests/regression.cjs` (108), `tests/story.cjs`, `tests/beastmastery.cjs`, `tests/art-pixel.cjs`, `tests/desktop-storage.cjs`; with a preview server and `IDLEWICK_URL`: `ui-fit`, `daily-errands`, `type-scale`, `ui-current`, `ui-audit`, `ux-roles`, `ui-journeys`, `ui-adventure`, `ui-effects`, `ui-farming`, `ux-update`, `beastmastery-ui`, `ranch`, `beast-capture`, `hunt-stalk`, `creature-roster`. `tests/story-ui.cjs` has a known, older failure at the `bl_ledger` step. `shape-rule`, `css/shape.css`


## World Life update (Dec 2026)
Built in the brief's order: museum, hidden recipes, towers, events, audio. All optional.

**What exists**
- Museum: five wings with small permanent bonuses (+1% XP, +2% coins, +2% lucky finds, +1% damage, +1% task speed). A welcome-back line lists entries added while away.
- Hidden recipes (6): Thornweave vest, Tidewalker greaves, Stargazer's hood; Hunter's feast (+20% damage to bosses, 10 min), Stonebread (-15% damage taken, 15 min), Lantern tea (+10% task speed, 20 min). New buff types `boss` and `guard` in the engine. New material: star shard (fallen-star event only).
- Towers (8): five floors each (the region's four toughest creatures, grown, then a unique boss with its own sprite). Prizes are keepsakes with an existing unique effect on a stronger or different slot.
- Events (10): raid, merchant, bard, fallen star, shrine, lost traveller, rare sighting (the Moonlit Hart), festival, bandits, villager's errand.
- Audio: per-village layers by restoration tier; festival layers; combat handover; the four volume sliders already existed.

**Decisions and deviations from the brief**
- *Reputation*: the game has no reputation system and AGENTS.md forbids a second currency, so the lost traveller and errand pay coins, a recipe or a rumour, and the festival gives +10% XP for 20 minutes instead of doubled reputation.
- *Beast attack*: choosing "Bar the doors" (or losing the fight) damages 2-3 buildings; leaving the card unanswered is harmless, as the brief's "ignored events resolve harmlessly" requires.
- *Capturing the rare beast* adds a museum curiosity and coins, not a companion: every companion arrives as an egg, and a ninth route would break that rule.
- *Audio is synthesised* (no sound files, matching the code-drawn art rule). "Market chatter" and "children" are stylised tones, not recordings. Whether they read as intended needs a human ear; automated tests only check the state machine.
- *Tower prizes reuse existing unique effects* (lifesteal, thorns, stun and so on) rather than adding eight new mechanics.
- *Art style*: the brief says "painted pixel-art"; the standing rule is chunky code-drawn pixels with Scale2x off, and that is what was used.

**Balance evidence** (`TOWERS=1 node scripts/sim-bosses.cjs`, plain sword hero, region gear, 15 food): tower bosses at the recommended level win 75-100%; ten levels under, 1-53% (Gloomfen and Skyreach are the soft ones at about 50%). Floors below the boss are 84-100% at the recommended level.

**Known gaps**
- A damaged building still shows its restored art and tick on the village scene; the damage shows only in the Repair card and the paused bonus.
- No economy simulation for event income (events are at most one per 30 minutes and pay roughly one to two creatures' worth of coins scaled by region).
- No human playtest of any of it.

**Test list**: as before, plus `tests/world-life.cjs`. `tests/regression.cjs` is now 116 checks (T1-T8 at the end).


## Chunky pixels everywhere (Dec 2026)
The player still saw the smoother style in places. Two causes: `js/hires.js` (an older hi-res pass: Scale2x, thin outlines, extra shading) was still applied to the 24px sprites, `pixel.js` icons and the hero gear figure; and several pictures were shown at uneven sizes (fight backdrop 2.19×, farm strip 3.39×, ranch banner 3.87×, map town picture 0.85×, quest-row faces 1.25×, story hero 3.63×, hatch pop-up 2.87×). The pass is now off and each is pinned to a whole-number scale, cropped rather than squeezed. Fighters were already exact (6×). The Village page's town scene still fits its panel at a fractional scale: a whole 2× would not fit on one screen at common window sizes and would hide clickable buildings at the edges.


## Return screen and skill column (Dec 2026)
- The welcome-back summary opened scrolled to its bottom: `DQ.modal` focused the first primary button in the body (the next-step button, low down) and the browser scrolled to it. It now focuses the pop-up's own action button without scrolling and resets the scroll.
- The skill column kept fixed row heights (31-48px), leaving 180-380px empty below it on most screens. `UI.fitDock` now shares the height between rows (34-64px), on render and resize. Phones are unchanged.
- New test: `tests/return-and-rail.cjs` (five window sizes).


## Nov 14, 2026: combat layout E and a UI-wide cleanup

- Combat was redone as layout E: one header bar (target and level, danger/food/gear chips, Guide/Details/Loot, one primary button), the fight on its area backdrop with nothing overlaid, and three even panels below (Fighting style, Food, Abilities). See AGENTS.md.
- A screenshot sweep of every page at 1440 × 900, 1280 × 720 and 390 × 844 in both themes led to these fixes: Home "Nearly there" panel; Skill levels card grid with next unlocks; Workers bed picture no longer overlaps its text; House fits 1280 × 720 (compact cottage, two-column rooms, one-row trophy wall, "10 wins" captions, free Parlour says "Build (free)"); Inventory fits 1280 × 720 (right column holds details, preparations and appearance; category tabs wrap; Max hit sits right of Combat stats); Herbalism first-goal button keeps its own width and its copy is shorter.


## Nov 2026: every skill made rewarding (skill perks and flourishes)

- Audit: Hunting, Exploration, Herbalism and Enchanting levels did nothing; Farming, Thieving, Woodcutting, Sailing, Carpentry and Beastmastery had 10 to 19 level stretches with nothing new; only Fishing, Woodcutting and Mining had surprises.
- `js/skill_perks.js`: signature perks for all 21 skills (no gap over five levels, capstone at 99), Scholarship's tier and slot gates added to its unlock list, flourishes for the eleven hands-on skills, "Next · Lv N" under each action and in skill headers, and a per-skill perk track pop-up.
- Evidence: `node scripts/sim-economy.cjs 24` (deterministic) 588,099 → 622,131 coins at 24 h (+6%), hero 65 → 66; `NO_PERKS=1` reproduces the old numbers. `node scripts/sim-bosses.cjs` matches `NO_PERKS=1` exactly after Health and Defence perks were kept to regen and XP (food-healing and damage-reduction perks had lifted the Hollow King from 66% to 79%).


## Nov 2026: the player's UI rules, checked everywhere (`tests/ui-rules.cjs`)

Rules collected from AGENTS.md and the player's messages, checked on 39 pages × early/mid saves × both themes × desktop/phone. Fixed what it found:
- Spoilers: the level-up note ("Next at level N: …"), Home's suggested goals, the "X is close" line, "How to get it" tooltips (unreached spots now "???", unmet creatures "Unknown creature"), the Collection's wild-egg sources and the combat Food chip all named hidden things. They now use `UI.unlockShort` (perks by name, everything else "Something new") and `DQ.monName`.
- Text under 13px on desktop: menu count badges (10–11px), tags, theme toggle, mastery and level numbers raised to 13px.
- The title logo's raw `7vw` now uses `--vw100`.
- No dropdowns, disclosures, stray fonts or fractional sprite scales were found.


## Nov 2026: finish layer (polish pass)

`js/finish.js` and the "Finish layer" CSS block add page entrances (staggered, merged with the existing `.view.enter`), a sliding brass ink under the top menu and page tabs (updated in the same frame as the render so a resized window never overflows), button lift/press and a sheen on primary buttons, card and tile lift with a selected-card glow, a light running along the active task's progress bar, a breathing rail row for the skill being trained, pop-up and tooltip entrances, coin roll-up on gains, themed scrollbars and selection, and a staged title screen with an inviting first button (no blue focus ring on load). All transform/opacity, off under Reduce effects and reduced-motion. Recorded before/after tours: the same scripted path on the previous and new builds.


## Nov 2026: the opening and the game's voice

- `js/intro.js`: the new-hero opening (bells, empty towns, Wren's letter with a P.S. about Orrin, "There was no prophecy, just a letter and a very long walk", the road of towns ending in a bell). Skip only after the first click; replay from the Journal; `tests/intro.cjs`.
- Voice pass, on the player's direction (names stay fantasy, the tone gets plainer and funnier): town descriptions, the flat one-line quests and the boss quests, the thank-you lines with an epic register, region arrival scenes, the late-game legends, achievements and project lines. Each tower keeper has its own legend (they shared one). The early writing already had the target voice and was kept.

- Opening fix (Nov 2026): town shots now show the whole town at the largest whole-number scale whose width fits (only empty sky is trimmed from the top; phones pan edge to edge at 1x), the caption sits beneath or over the faded foot, shots dip to black instead of overlapping, and the hero (drawn 24 x 32) and bell are sized explicitly at 2k+2. Fixed: cropped sides, a black strip from the old pan, a double-exposed town cross-fade and an invisible hero.

## 16 November 2026 — Make every system matter

Implemented against main baseline **5f9fcc1**. See **docs/connected-systems.md** (audit, migrations, decisions, balance assumptions, tests and limitations) and **docs/connected-balance.json** (seeded tower comparisons).

- `local_standing.js`: non-spendable local standing derived from completed restorations; building + standing requirements on local supplies in the existing Shop, direct project previews and concrete per-building stock. Normal progression shelves remain. Save migration `restorationVersion:1` / `legacyRestoration` preserves the old bonuses for projects already completed, once. New restorations give standing/supplies instead. Relic effects remain.
- `systems.js`, `worker_jobs.js`: fixed additional quantity targets on eligible gathering workers; bonuses count, completion stops assignment/wages, output stays in bank. Existing project/recipe links can calculate missing quantities. Unrestricted work remains. Save validation, unpaid pause and online/offline completion covered.
- `mastery.js`, `secret_recipes.js`, `guide_materials.js`: quarter-rate Guide credit from farmhand harvest/collection, with no personal XP; optional shrimp broth, charcoal and batch loaves discovered through existing mastery. Already-earned mastery learns eligible recipes on load. Existing Stonebread retained.
- Fortune overlap: tonic stays 30 minutes, one global purchase per six game hours; researched brewing gives three 60-minute bottles at the old batch cost. Owned stock/research/buffs preserved; failed-save brewing and purchases roll back.
- `preparation_roles.js`: eight tower preparation profiles using existing combat mechanics, boss-strength resistance rules and readable threats. Boar/owl/bear gain existing signature behaviours with lower direct support cadence; wolf remains a general-purpose striker. One assigned owned companion only. Tower progress/reward guards unchanged.
- Tests: new 15-check engine suite and 70-case connected browser matrix, plus existing 121 regression, eight art, desktop storage, UI rules/fit and World Life checks. Browser fixtures are isolated and seeded where stated. Economy gathering-only trajectory remains 622,131 coins / Hero 66 at 24h; it does not model new shopping/restoration choices. Alternative tower preparations measured and documented.

Standalone rebuilt locally. No commit, push, publication, human playtest or native/Steam Cloud readiness claim.

## 16 November — Discover ingredients before revealing recipes; Magic organisation

The player's follow-up requires acquisition knowledge across production screens. High Cooking alone no longer reveals an uncaught/unobtained fish recipe. The same rule now applies to Smithing, Crafting and Carpentry. Unknown recipe titles/art stay concealed; the selected recipe shows where the missing ingredient is discovered and its real source level, with a direct Find route. Common requirement tiles carry those unknown-source hints in brewing, enchanting, research and other cost interfaces; project materials and route hints also conceal unknown ingredients. Guide recipe entries agree with the production screen.

Knowledge reuses `seen.items`, owned inventory/bank/equipment, per-material/recipe mastery and worker output history. Receiving or consuming an item records knowledge, including existing stock from older saves. Spending the last item never hides its recipe again. Live item discovery refreshes relevant screens without a new interrupting popup. Cooking retains its existing rule allowing held raw fish to be cooked below the nominal Cooking level, with the existing burn chance. No costs, XP, gathering gates or save schema changed.

Magic/Alchemy now has a single progress header, clear Alchemy/Spellbook tabs, a coherent selected-action/choices layout, visible casting requirements and coin output, and staff/supply readiness with explicit controls on Spellbook. Future spells remain unnamed/locked. No task starts merely by selecting a spell or following a requirement route.

Verified 121 regression checks; focused cooking and cross-skill ingredient discovery tests; browser discovery/routing/reveal/save-history cases and 20 Magic tab/theme/viewport cases, including actual spell/staff controls and laptop action visibility. UI rules, art and desktop-save checks run alongside. Standalone rebuilt locally; no commit or push.

## Embedded-preview save diagnosis (16 Nov 2026)
Browser saves remain origin/storage-context scoped, with no ChatGPT account or project-file sync. A recreated embedded preview may expose different or ephemeral storage. Do not promise persistence across previews or claim the user's missing hero has been recovered. Settings → Saves & backups now explains this and that rolling browser backups share that same storage; downloaded files/copyable text are the transfer route. Desktop profile storage remains unchanged.

Save now now checks DQ.save() and reports failures instead of always claiming success. Save and import read back the stored payload before acknowledging success or committing imported live state. Cross-tab protection, v2 schema/key, and native bridge remain unchanged. Validation: 122 regression checks; tests/save-preview-ui.cjs verifies same-storage reload/reopen, isolated storage, error/success feedback and backup guidance. No personal save or actual ChatGPT embedded runtime was available to inspect; exact cause of this user's apparent progress loss remains unconfirmed.

## Tap feedback (16 Nov 2026)
Corrected pointer ripple coordinates through DQ.toPage: the fixed effects layer inherits root CSS zoom, while pointer clientX/clientY are viewport pixels. Rings use border-box and sparks are centered on the pointer. Shortened the two-ring burst, reduced sparks from eight to four, used a less abrupt easing curve and compositor hints on short-lived elements. Native Web Animations interpolate transforms/opacity continuously; no fixed animation frame cap was added. Existing Reduce effects and OS reduced-motion suppression remain. tests/tap-feedback.cjs covers 12 viewport/interface-scale combinations, within-frame interpolation, spark origins, reduced motion and cleanup. This verifies animation behavior, not real 120 Hz performance in the user's embedded preview.

## Main-quest conversations (16 Nov 2026)
Replaced storyboards/camera cuts with one mounted conversation layout: original pixel quest-giver portrait left, speaker and text right, click dialogue/Space/Enter or Continue advances with a 220ms fade. Speaker changes update the portrait in place; a brief subtle portrait movement suggests speaking. Reduced effects/OS reduced motion remove both animations. Explicit choices and skip/replay/save semantics remain, and work keeps running. Clicking a waiting decision focuses a response instead of dismissing it. Side quests, discoveries, arrivals and restorations keep their ordinary inline UI; only scenes attached to a main quest (including its boss resolution) are cinematic. A place to start is now explicitly attached to First Steps instead of hard-coded as an exception.

Validation: 122 regression and 10 story-engine checks; tests/story-conversation-ui.cjs exercises mounted scene continuity, click/keyboard progression, background work, persistent choices, side-quest exclusion, ten viewport/theme combinations and reduced motion. Screenshot inspected at 1440×900. No quest rewards, gates or pacing changed.
Broader ux-roles browser checks passed their main-quest/side-scene assertions but did not finish: its later companion fixture expects the old boar Provider label and also intermittently observes a queued egg modal instead of the hatch modal. That unrelated fixture remains unchanged; do not count the entire suite as passing.

## Story journal, character voices and skill ordering (16 Nov 2026)
Rebuilt Quests around the approved Story journal concept: Main story/Side stories sections inside Available/Active/Completed/Upcoming filters, real next-objective counts and progress bars, prominent giver dialogue, concise checklist/rewards and a fixed action footer. Continue selects the exact task without starting it and provides Back to the quest. Existing S.pins now keep one useful objective visible across navigation, preferring a relevant pin. Pin actions save immediately. Reward reveals stay in the same card and survive refreshes; side-story choices live inside the chapter. No quest rewards, unlock conditions or balance changed.

`js/folk_personality.js` gives all 27 original givers authored voice/outlook/major and minor interests, fallback lines and thanks. Quest-specific dialogue and reactions retain precedence. Known characters' People entries show outlook/interests beside earned notes. UI.skillDockOrder keeps fresh-hero skills first (Fishing, Woodcutting, Magic), then stable groups by unlock complexity; unlocking never moves rows. See docs/quest-journal.md.

Tower alternatives are design previews only: Cutaway, Expedition map and Encounter theatre. The current game tower is unchanged. See docs/tower-view-concepts.md. Validation: 122 regression, 10 story and 8 art checks, full UI fit, Quests/People UI rules, and focused journal journeys across ten viewport/theme combinations. Interactive tower concepts passed eighteen layout/selection cases. Synthetic fixtures do not establish human engagement.
Final journal validation also covers a ready side-story choice: buttons stay in the action footer, no cinematic opens, the original selected response appears in the same-card reveal, and the branch is recorded once. Quest-specific thanks and selected-choice responses take precedence over personality fallbacks. Character checks verify coverage and distinct lines for all 27 givers and starter-first rail ordering. Packaged Play Idlewick.html passes the full focused journey.

## Approved tower cutaway and idle creatures (16 Nov 2026)
The player chose the Cutaway concept. `js/tower_cutaway.js` renders the existing tower as five stacked rooms beside one selected encounter, preparation, summit reward and fixed action footer. It reuses D.TOWERS, towerFloor, existing combat and the original sprites. Rooms select without fighting; future occupants stay silhouettes with generic accessible names. Enter starts the existing floor fight; Return to fight navigates without restarting it. Returning after clearing the selected frontier advances the preview to the next floor. Cleared floors remain replayable, saved floors and one-time prizes are unchanged. Regional material tints and concise local flavour distinguish the eight sites.

Known room creatures and the featured opponent gently rise and settle as intact sprites. Their periods/phases differ; there is no stretching, separate body animation, fixed FPS loop or gameplay timing change. CSS interpolates motion at native refresh rate. Reduce effects and OS reduced motion stop it. Future silhouettes remain still. Desktop keeps five rooms and the action footer visible; reference detail scrolls inside the encounter panel if needed. Phone stacks them.

Validation: tests/tower-cutaway-ui.cjs covers eight towers × three progress states, ten viewport/theme combinations, concealed future floors, selection, moving intact sprites, reduced motion and entering combat; source and standalone runs. 122 regression, 15 connected-systems and 8 art checks also passed. The world-life fixture now selects then enters a floor, and discovers Stonebread ingredients before expecting a learned recipe to reveal (the existing discovery rule). Tower UI rules also exposed undersized item-comparison tooltip text, raised to the existing 13px floor. No balance rules or save schema changed. Real 120 Hz embedded-browser performance is not measured by these interpolation checks.

## Optional mastery guilds (16 Nov 2026)
The player approved the proposal for skill-specific level-99 guilds. Implemented all 21 skills in js/mastery_guilds.js with existing named characters as guildmasters, authored invitations, an initiation and a separate specialist pursuit per skill. Hero → Mastery now opens the guild catalogue; Ranks & titles preserves the old post-99 system. Membership and specialist seals are derived from completed ordinary quests; specialist titles use S.title `guild:<skill>`. Rewards are personal titles/seals, without new currencies or passive power. See docs/mastery-guilds.md for exact scope and limits.

Guild chapters are optional side stories, hidden from early Upcoming lists but browseable through the guild catalogue. Level 99 plus the master's region gates admission. Accept/track/return/rewards use the quest journal. Existing visits, owned enchanted equipment/boats and fully trained companions can qualify; other evidence counts successful work after acceptance. Claims save immediately and roll back deliveries on failure. Save schema/key and existing ranks/coin bonuses stay intact. Repeatable field notes avoid a research completion dead-end; full-bond companions qualify without impossible retraining. Added actual-completion study/brew/healing and combat-style evidence using existing actions.

Validation: 8 dedicated engine/data checks and a synthetic full browser journey through invitation, task route, member, specialist/title and original ranks; ten viewport/theme cases and all 21 existing guildmasters. Regression/art and targeted Mastery/Quests UI rules also pass. Endgame fixture grants do not establish real progression pacing or enjoyment. No bespoke guild minigames, town buildings or new power bonuses are claimed.

## Icon-first navigation and hunting stages (16 Nov 2026)
User's standing UI direction: fewer routing words/arrows; recognisable activity/item imagery for navigation shortcuts. UI.activityIcon/objectiveIcon standardise destination art. Shared material routes (including undiscovered ingredients) are icon-only with accessible names and explanatory tooltips; source/level hints remain visible on requirement tiles. The quest Continue objective and field-guide shortcuts use icons. Unlock requirement rows keep the actual requirement/count and replace trailing Go/Get captions with a destination icon. Return routes keep the specific origin label with its icon. Accept, start work, claim and other consequential action labels stay explicit. Route mechanics are unchanged. Tests: regression, quest-journal journey and targeted UI rules pass.

js/hunting_stages.js adds visual-only stage strips. Hunting shows Habitat/Quarry/Hunt with the actual current opponent's health progress, and its lead follows an active quarry. Wooden-trap fieldwork shows Set/Wait/Check as visual thirds of its existing cycle, with no new timers, rolls, XP or resource rules. Real egg expeditions show Trap set, Waiting and Return from sent/due; successful eggs or missed tracks are shown only from the real resolved event. Idle or unrelated activities never animate hunting progress. Native CSS interpolation smooths the fill; reduced motion removes it. tests/hunting-stages.cjs covers state isolation/deadlines/results/read-only behavior, and tests/visual-navigation-ui.cjs covers actual views, material route labels and phone/desktop widths.

User subsequently requested design suggestions for giving every skill a distinct minigame-like loop and stronger late-game progression. Recommendations remain design proposals, not authorisation to bulk-change trap odds, durations, resource consumption or every skill's rules. Current trap tiers are Basic (40 coins, 1h, 40% common/10% rare), Iron (120 coins, 2h, 60%/30%), Rune (boss drop, 4h, 80%/60%), plus separate wooden-trap fieldwork. Higher per-attempt odds are not necessarily better yields per hour. Review this before adding crafted tiers.
All-skill design follow-up is recorded in docs/skill-minigames-proposal.md: distinct planning/idle-execution/result loops for all 21 skills, cross-skill links, current trap-tier weaknesses and a proposed first Hunting/Crafting/Beastmastery slice. These are proposals; only the icon-first navigation and truthful visual hunting stages were implemented in this pass. New trap recipes/odds, mechanical stages and specialist powers have not been applied.

## Integration gate and unfinished candidates (16 November 2026)
The owner explicitly requires cross-system validation before a substantial skill/system rebuild becomes playable. This is now a standing AGENTS.md rule. New working files hunting_loop_data.js, hunting_loop.js and shop_upgrades.js are candidates behind __IDLEWICK_INTEGRATION_TEST__ / DQ.integrationCandidate, disabled in ordinary play. Do not describe these candidates as delivered or validated. The default, gated-off engine regression run passes all 122 checks; that does not validate candidate rules.

Before enabling: verify legacy active fieldwork/save migration, Hunting versus Beastmastery XP/gates and quests, unchanged companion expeditions/training, crafted-trap inputs/discovery, online/offline parity, inventory/bank consumption, atomic shop persistence, permanent tool ownership/duplicate prevention, reachable first-pickaxe bootstrap, and actual browser layouts/routes/readiness cues. Review region access checks against the existing townUnlocked rule and replace Rune-specific expedition cost labels when accepting a new item-funded tier. Material affordability in the ordinary equipment shop must account for selected quantity. Skill-specific backgrounds are requested but not yet implemented. Keep any unverified candidate out of the generated playable build.

## Skill-loop candidate enabled after integration checks (16 November 2026)
The earlier disabled-candidate status is superseded. Hunting/Crafting/Beastmastery, the requested material-backed shop and skill-specific scenery are enabled, and Play Idlewick.html is rebuilt. See docs/hunting-crafting-loop.md for exact recipes, boundaries, migration behaviour, tests and evidence. Original queued/saved fieldwork and Guide IDs remain; the shared extension dispatcher now accepts skillFor/pageFor so fieldwork no longer accidentally requires Beastmastery. Its start/stop/progress/Guide routes consistently use Hunting. The old Beastmastery field tab is removed; Quarry remains available for existing combat objectives.

Larger decisions to review in play: fieldwork now earns Hunting XP; assigned companion victories supply Beastmastery skill XP, avoiding a progression dead end. Kindred ranks give XP instead of a dormant repeating-training flourish. Stronger field traps reduce breakage; precision adds optional material focus. Padded live traps and crafted Rune traps link production skills to existing expeditions. Existing Basic/Iron/Rune expeditions, hatching, bonds, pity, curated creatures and deliberate training are retained. The new shop charges materials for tool commissions/ordinary metal equipment, hides acquired tools permanently and keeps the first pickaxe free of an ore prerequisite. Each noncombat skill page has its own original code-drawn background.

Owner clarified that current testers can restart: design and test fresh progression first, preserve saves where practical, and never wipe automatically. The no-grant simulation reaches the loop through real gathering, cooking, combat, the first boss and Hettie's quest. Its deliberately generous fixed preparation takes about 67.7 simulated minutes and is not a target opening pace. Controlled durability/companion evidence is in docs/hunting-loop-evidence.json; fixture grants are labelled. Human value/pacing assessments remain open.

Before enablement: 16 new integration checks, 25 existing Beastmastery checks with candidate rules, 122 regression, 8 art, 15 connected systems, desktop storage, the existing full UI-fit suite, targeted UI rules and 40 new browser layout cases passed. Final generated-build checks are appended below. No commit, push or native platform release is claimed by this handoff.

Final verification: rebuilt standalone passed the new 40-case browser matrix with no JavaScript errors; an additional fullest known-material-focus / padded-expedition fixture passed at 1280×720. The existing ui-current.cjs suite passed across its full navigation/theme/viewport matrix after correcting its obsolete quest-header selector to the approved journal's actual heading. Final regression (122), integration (16), artwork (8), connected-systems (15) and desktop storage checks pass. The existing 24-hour economy simulator output matches its pre-change run; it models supply, not tool purchases. No personal saves were used. Changes are local and have not been committed/pushed.

## Writing, stable controls and actionable navigation — 17 November 2026

Reviewed all 90 ordinary quest requests, 42 guild requests, 27 character voices and 22 first-use tutorials, plus the related story, journey, People and lore copy. Ordinary requests now read as direct speech with an understandable problem and actual task; repeated journal copy is omitted. Orrin explains cutting raid tally marks into his gatepost before the laundry joke. Frostmaw is consistently an ice troll; payment, food quantities and restoration descriptions agree with mechanics. Narrator lines carry mechanical consequences instead of making villagers read UI instructions. Branch-specific choices, IDs, gates, quantities and rewards remain intact. All quest acceptance actions explicitly say **Accept quest**, including contextual offers and recommendations. See docs/writing-review.md.

The owner's newer requirement supersedes ingredient-input anonymity: required materials name Potato, Raw sardine, etc., with source skill/level secondary and direct routes. Undiscovered recipe outputs remain ??? and discovery-gated; acquisition history survives consumption. Shared tiles, routes, project materials and lock reasons use this rule. No activity starts automatically when following a requirement.

Same-page combat refreshes no longer replay the finish-layer entrance, and boss specials no longer shake the whole arena. Fighter animation/hit feedback remains. Tools, Equipment and Supplies now share an external shop header, matching panel bounds and a fixed purchase/upgrade footer. Long descriptions stay inside the detail body. Narrowed the old preview-art CSS selector so it cannot enlarge ingredient icons beyond their tiles; readiness-cue art also stays inside its assigned slot.

Counts and destinations now derive from the same DQ.actionTargets list. Numbered hub/skill/subpage clicks select a ready quest (before new offers), exact project/research topic, farm crop/pen page or affordable tool commission/family. They do not claim, spend or start work. Home/Activity history produces no menu count, eliminating the permanent Home “1” from a past quest notification.

The tool reachability audit corrected first reinforced commissions from 25 iron to **25 copper**, which is available before the later-town iron source. The starter pickaxe remains coin-only. Higher costs are unchanged; atomic transactions, bank supplies, ownership and duplicate prevention remain covered. Regenerated docs/hunting-loop-evidence.json using the existing no-grant route.

The owner's request to consider doubling tools/weapons is documented and modelled in docs/upgrade-expansion-proposal.md and upgrade-expansion-model.json, reproducible with scripts/model-upgrade-expansion.cjs. Proposal: ten optional tool commissions at the same 45% cap; fourteen ordinary bands per weapon family by inserting levels 3/5/15/25/35/45/55, with distinct fantasy names and unchanged endgame stats. **These extra items are not enabled in the playable catalogue.** Controlled tool cycles and 24 seeded sword forecasts per boss are preliminary evidence, not a natural journey or all-style validation. Frostmaw's small sample includes one extra loss despite shorter wins; materials, economy, art and wider combat integration remain prerequisites to enablement.

Validation this pass: 122 regression, 10 story, 16 Hunting/shop integration, 15 connected-system and 8 artwork checks; ingredient/cooking discovery and desktop storage checks pass. Existing UI fit and targeted UI rules pass. Journal journeys pass ten layout/theme cases; conversation continuity/choices/background work/reduced motion pass ten cases. Hunting/shop journeys pass forty cases. Discovery/Magic UI passes twenty cases. New writing-navigation-stability-ui.cjs verifies spoken copy, duplicate removal, named inputs, zero history Home count, quest/project/farm/tool destinations, six shop geometry combinations and unchanged combat container bounds across special/hit/render events. Final packaged verification follows below. These are isolated synthetic saves; human comprehension/enjoyment and real 120 Hz/native platform behavior are not established. No commit or push was requested or performed.

Final delivery check: rebuilt Play Idlewick.html passes the writing/navigation/stability journey, including **Accept quest**, named requirement tiles with contained artwork, exact tool-badge selection and all six stationary shop geometry combinations. Packaged quest-journal journeys pass all ten layouts/themes; packaged Shop/Quests UI rules pass. Screenshots of the final shop and conversation were inspected. Source git diff --check and syntax checks pass. Work remains local and uncommitted.

### Upgrade proposal correction — 17 November 2026

Owner clarified the expansion: every upgraded tool must be smithable from mined-metal ancestry; ordinary bought/smithed/crafted weapons use material-based names and metal inputs. Unique fantasy names belong to earned rare weapons from bosses, towers, loot and comparable rewards. Updated docs/upgrade-expansion-proposal.md, scripts/model-upgrade-expansion.cjs and its generated JSON accordingly. Removed the ordinary fantasy-name tables, added ten material/grade tool steps and seven material/grade weapon bridges, and recorded required bar IDs. Each proposed bar is checked against an existing ore-only Smithing recipe. Wood/string/leather remain supporting assembly inputs; complete Smithing routes are required for rods/gloves too. Commission ore equivalents must derive from bar recipes rather than double-charging bars plus ore. Starter mining remains reachable before ore collection.

This turn refines the previously unshipped expansion proposal; **no live item, recipe, price, drop or save changes were made**. Current live tool production is still split between Smithing (axes/pickaxes/hoes) and Crafting (rods/gloves), so the new all-family Smithing coverage must be implemented and integrated before the expansion ships. Existing rare rewards remain unchanged. Re-running the controlled model validates the proposed material references and retains the same combat/tool statistics; it does not establish finished recipe quantities, economy or all-style balance.

## Base-game ore-backed equipment and starter kits — 17 November 2026

Owner explicitly authorised implementation and clarified this is the base game. Earlier model-only status is superseded; see docs/base-game-equipment.md for actual costs, quantities, levels and trade-offs. Added 25 intermediate gathering tools (50 total) and 35 intermediate weapons (14 bands per family), using existing ores/bars and unchanged strongest speed/stats. D.TOOL_ORDER replaces integer-only selection in state, shop, migration, inventory and activity helpers; half-step ownership persists without removing older bonuses. All tools have Smithing recipes, including rods/gloves; their Crafting alternatives also consume forged supplies. Ordinary bows/staves gain metal fittings. Shop commissions use matching production supplies plus gold rather than flat ore costs; the existing starter pickaxe exception remains. Tool resale values were reduced where necessary to stay below recipe-input value. Distinct code-drawn fitting/grip details pass artwork uniqueness checks. Named weapon rewards retain their earned sources; removed their rare-shop trophy repurchase routes, preserving existing owned items and boss/tower/loot awards.

Creation offers sword/bow/staff as a reversible preference, with full-character preview and explicit supplies. Bow starts with 300 equipped bronze arrows; staff starts with Spark and 300 runes. All kits keep original coins/food. No new classes, skill gates or loaded-save grants. Other starting weapons/supplies remain stocked in Willowbrook. Kit selection itself does not grant extra items; commit/save uses the chosen draft once.

Validation: tests/base-gear.cjs covers supplied fights, actual ammo/rune consumption, save round-trips, all 50 ore-rooted Smithing recipes, 35 bridge recipes/shop sources, real production, resale bounds and half-step permanent ownership. Existing 122 regression, 16 Hunting/shop integration, 15 connected, 8 artwork, desktop storage and ingredient/cooking discovery checks pass. Existing UI-fit passes; Hunting/shop UI passes 40 layout cases; targeted shop/Smithing/Crafting/Inventory UI rules pass. Controlled three-style/eight-boss old/new forecasts are in docs/base-gear-balance.json; top-tier outcomes remain unchanged, small samples sometimes regress, and these are not natural progression or enjoyment evidence. Reran the existing no-grant Hunting reachability route. Final packaged checks follow below. No reset, commit or push performed.

Packaged verification: all nine starter selection/persistence journeys pass (three kits × laptop/desktop/phone); screenshot inspected after entrance motion settles. The packaged writing/navigation suite passes all six shop geometry combinations, exact ready-upgrade routes, Accept quest labels, named material tiles and combat stability. The latest build also displays the 20.5% intermediate tool bonus accurately rather than rounding it to 21%. Final regression, artwork and both equipment/Hunting integration checks pass. Human pacing/consumable resupply and long-term usefulness of the intermediate choices remain playtest questions.

## Cross-skill connections review — 17 November 2026

Reviewed all 21 current skills and surrounding restoration/housing/worker/Guide/collection/tower/guild systems after the base-game equipment changes. Recommendations are in docs/skill-connections-review.md; **no gameplay changes in this review**. Strongest gaps: no recipe currently outputs runes or animal feed; Exploration is largely first-visit/first-victory tracking; Herbalism depends on five Scholarship-unlocked potions and flat brewing XP; selected secondary woods have very few production uses; frequent gear replacement makes enchantment investment worth reviewing. Existing charcoal, batch bread, healing broth, companion food/training, crafted traps, finite workers and building supplies were recognised as implemented, not proposed anew. Suggested priority: self-made supplies, one practical Exploration chart loop, Herbalism's own recipe progression, permanent farm/workshop improvements, and safe enchantment refitting. Direct consumer counts are not proof of uselessness and omit quest/dynamic/transitive uses; no human-testing results or new balance claims.

## Connected skills and usability — 17 November 2026

Implemented the approved skill-connections review through crosslinks_data.js/crosslinks.js. docs/cross-skill-update.md records actual levels, effects, costs and walkthrough examples. Added rune/feed production, Herbalism preparations, eight once-only regional surveys and repeatable observations, four kept Carpentry facilities, chart-led voyages, optional collection/tower/merchant/guild alternatives and titles, restored-building commissions and a Wren side quest. Safe enchantment refits remove source ranks; per-plot plans preserve seed/worker rules. Missing-input worker plans support 1/5/10 batches. Original recipes, roads, research, quests, workers, boats and saves remain authoritative; core paths have ordinary alternatives.

Combat Equipment now opens owned pack/bank gear and eight slots, including arrows and live supply estimates, preserving the running encounter. usability.js adds special-first gear comparisons, UI purchase/claim double-click protection and keyboard/touch-hold tooltips. Existing independent task/ambience controls are clarified. Internal scrolling lists retain position; existing filters/search/tabs remain in session. Same-page focusTask routes redraw before focusing. Restored town sites show inhabitants and work props. Equipment/ability/bank/train actions have clearer labels. Destructive reset confirmation remains.

Controlled evidence/assumptions: scripts/sim-crosslinks.cjs and docs/crosslinks-balance.json. These are granted fixtures, not human pacing/enjoyment results. No reset, commit, push, publication or platform-readiness claim.

Verification: packaged cross-skill journeys pass all 32 theme/layout cases; 19 integration checks, 122 regression checks, 8 artwork checks and desktop storage pass. Targeted UI rules pass on eleven changed pages in early/mid saves, both themes and desktop/phone. One-screen fit and World Life journeys pass. New long-session browser checks pass exact same-page routing, live/back-navigation scroll and filter retention, specific actions, special-first gear trade-offs, keyboard/touch tips, independent task audio, erase confirmation and double-purchase protection. Scroll preservation extends keep_scroll.js (rather than a second subsystem) and now runs after layout renderers. Human pacing and multi-hour engagement remain unverified.

### Combat loadout and consistent shop cues — 17 November 2026

Owner requested using the spare lower-left combat area for equipped gear. combat_equipment.js now adds an always-visible eight-slot panel beneath the areas/challenges/boss; clicking a slot opens only owned pack/bank alternatives for that slot, with the existing comparisons, requirements and atomic equip logic. Empty slots remain selectable, ammo counts update live, and swaps preserve the encounter. Full Equipment entry still supports browsing all slots. Short laptops keep 32px gear icons with accessible slot labels/tooltips; compact challenge rows keep the busiest left column within the window, without scrolling. Phones retain labelled slot tiles.

Shop category/family readiness now reuses the existing gold notice-badge for actual affordable upgrade counts. Removed green outlined checkmark circles and partial-material-only markers from navigation; missing costs remain in item requirements. Keyboard focus draws inside the selected boundary, avoiding the nested outer ring while preserving visible focus. No progression, price or save-schema changes. Rebuild with scripts/package-game.py; tests/combat-loadout-ui.cjs covers exact slot routing/pack-bank swaps/empty slots/ammo and theme/layout/shop cues, alongside ui-fit.cjs.

Follow-up verification: the packaged combat-loadout journey passes all eight light/dark layout combinations, exact-slot pack/bank equipping, preserved ongoing combat, empty-slot messaging and live arrow counts. Full ui-fit passes, including the busiest Mossbarrow column at 1280×720. All 19 cross-skill integration checks pass. Shop screenshots were inspected to verify the shared count treatment and contained focus styling.

### Shared Hero equipment layout in combat — 17 November 2026

Replaced the combat slot grid with Hero's shared paper-doll component (UI.equipmentDoll): the worn character in the middle, Head/Body/Weapon/Legs left and Amulet/Shield/Ring/Ammo right. Both pages now use the same structure and hero renderer. Combat slots retain their exact-slot gear chooser; filled slots use item-coloured equipment styling and empty slots use the same dashed treatment as Hero. Live gear/ammo/appearance changes refresh the figure. Combat keeps its existing training/stat HUD rather than duplicating the full Hero stats panel. Short desktop sizing preserves 32px slot art and keyboard/touch details, with tighter destination-card spacing to keep the full layout visible. No combat, inventory or save rules changed.

Shared-layout verification: combat-loadout-ui passes all eight layout/theme cases, actual armour/weapon swaps, source-bank conservation and live ammo. The central sprite changes on equipping a helm and matches Hero's equipped sprite exactly. Full ui-fit and targeted Combat/Hero UI rules pass. The settled combat screenshot was inspected; standalone rebuilt. Changes remain local and uncommitted.

## Quest accessibility and whole-game UI concepts — 18 November 2026

Corrected rune recipe recommendations: suffix matching incorrectly picked smelt_bar_rune (Smithing 85) for a Crafting rune objective. meta.js now shares event/primary-output matching with quest_journal.js routes, including wildcard Smithing versus Smelting. All 133 quest entries were audited for real typed targets/finite levels/acyclic prerequisite chains. New offers wait for required direct activity levels and learned skills; quests teaching a skill avoid self-locking, and accepted progress persists. Wren's optional chart request waits for Crafting 8 and Exploration. The granary clean-up meal now uses early-access shrimp rather than later farming crops, with matching speech/counts. See docs/quest-accessibility.md, generated quest-accessibility-audit.json and tests/quest-progression.cjs. No XP/inventory/save reset or visual overhaul.

Owner requested concepts for the entire game, each driven by ease of understanding. Interactive directions in /workspace/idlewick-concepts/whole-game-directions.html cover eight main screen types, original character/village art, different navigation/content priorities, palettes, heading/reading fonts and adjustable type/appearance controls. These remain prototypes; the live game's visual layout is unchanged pending direction. No commit/push/publication.

Quest follow-up verification: all 7 new progression checks, 122 regression checks and 19 cross-skill integration checks pass; packaged quest-journal journeys pass 10 layout/theme cases and cross-skill journeys pass 32. Already-earned once-only surveys now satisfy Wren's request even if it is accepted later and the chart has been sold/reloaded, preventing a permanent block. UI concept navigation/task controls/quest preview passed 96 screen/viewport cases, including desktop and 320px phones. The live game's visual design remains unchanged; prototype palettes/fonts/layouts are for owner review, not a shipped overhaul. Human pacing and enjoyment are unverified.

## Hearthside Journal implemented — 18 November 2026

Owner selected Hearthside Journal and asked to carry on. The concepts-only status is superseded. `css/hearthside.css` applies the common parchment/brass/forest palette, quieter opaque panels, clearer selection/action states, bundled Cinzel/Alegreya Sans lettering, entrance contrast and consistent treatment across activities, combat, quests, equipment, village, shops, research and settings. Fresh games default to light/Hearthside; explicit saved theme/font choices remain. `js/hearthside.js` reuses live journey/quest data for Home's chapter and single next action, with giver portrait, actual objective progress and a contained village preview. It preserves the chosen goal, running work, source routes and existing simulations. Quest Continue labels name their objective; secondary source links remain icons. Routine acknowledgements move to the bottom. Dock remeasurement handles running-card/font changes without scrolling at laptop heights.

See docs/hearthside-journal.md. New Hearthside journey, full UI rules, quest journal, loadout, stable shop/navigation, 122 regression, 8 artwork, 7 quest progression and desktop-storage checks pass; final delivery checks follow. Existing saved progress is preserved. The branch includes the earlier authorised progression/equipment/quest improvements which were still local, as well as this UI implementation. No human enjoyment or Steam/native-platform claim.

Final delivery verification (18 November 2026): rebuilt Play Idlewick.html passes the full one-screen fit suite, current UI suite and Hearthside journey suite. Browser fixtures cover phone/laptop/ultrawide and both themes; explicit theme/font preferences and ongoing activities persist. The fresh Home screenshot was inspected for chapter/action hierarchy and village-card containment. Human enjoyment and native Steam platform behavior remain unverified.

### Shop, sources and Crafting follow-up — 18 November 2026
Implemented the owner's six shop/navigation recommendations. See docs/hearthside-journal.md for exact costs, effects and local flax unlock path. js/shop_skill_updates.js extends the existing shop/actions/save schema; all skills have a reachable upgrade shelf, existing five tool ladders remain. Buy back requires recorded acquisition and current absence, never merely a defeated boss; ordinary rare wares/caches cannot grant exclusive equipment. Save validation covers 0–3 workshop ranks. Creature clicks open field entries, seed link selects the seed shelf, and hover borders remain inside choice-list bounds. Fresh/old save, atomic failure, exact-route, eight responsive/theme cases and integration tests are recorded in tests/shop-skill-updates*.cjs. Existing earned unlocks and gear remain. Optional XP equipment changes were bounded analytically; no human pacing or enjoyment claim.

Follow-up verification: all 122 regression checks, 8 art checks, 7 quest progression checks, 16 hunting/shop integration checks, 19 cross-skill checks and desktop storage tests pass. Full one-screen fit and current UI suites pass; new shop browser checks cover eight theme/viewport combinations, actual upgrades, missing-loot recovery, field-entry clicks, seed filtering and visible mining shortcut. Economy baseline simulation ran for 24 modeled hours; optional workshop ranks are not automatically purchased in that baseline, so it is not evidence of their human pacing. Inspected the skill shop screenshot and contained its actions at laptop heights. UI effect tests now observe actual effect insertion instead of sampling a narrow transient frame.

Owner's in-flight refinements are included: shared requirement tiles now use one named, single-line held/required count with source icons and no duplicate shortage prose. Workshop counters/copy are shorter. New js/item_navigation.js replaces text-heavy item source/use lists with icon routes derived from live definitions. Every item artwork can expose its tooltip, preserving concealed output art; interactive cards remain still while the pointer enters them, keyboard ArrowDown enters their icon controls, Escape dismisses and touch-hold remains supported. No tooltip shortcut starts, buys, sells or claims anything. See tests/item-navigation-ui.cjs.

Final refinements verified: compact requirements and interactive source/use tooltips pass desktop/phone and both-theme browser checks; actual pointer/keyboard recipe routing preserves stopped work and selects locked recipes. Full ui-fit, ui-current and long-session-ui pass after the shared tooltip changes. The 122 engine checks, artwork coverage, storage and skill/shop integrations remain passing. Source routes retain explicit travel/return context; ordinary sell icons only select the shop's Sell shelf. Skill-unlock labels avoid repeating target quantities. No auto-buy/sell/task-start behavior was added.

### Shop hierarchy and passive requirements — 18 November 2026
Owner rejected right-aligned boxed requirements and interactive hover cards. Requirements now align left as plain named held/required counts; skill-unlock counters also have no pill borders. Actual source buttons remain visibly actionable. Skill upgrades / Equipment / Supplies lead the shop header as primary categories; Buy/Rare wares/Sell/Local supplies/Buy back are secondary, and skill navigation appears only within Skill upgrades. Item tooltips retain source/use icons as passive images, with tooltip semantics and no click/focus controls. On-page exact source routes remain. Newer owner direction supersedes interactive hover navigation. Regression (122), passive-tooltip/source-route checks and eight-layout shop journeys pass; screenshot captures use a test hero.

### Wider catalogues and structured rank prerequisites — 18 November 2026
Continued from the owner's card-width feedback. Shop catalogues now fill empty columns with wider cards (including tools/equipment); skill-rank cards are selectable and have room for names and XP benefits. Sparse desktop activity grids also use auto-fit, keeping their prior minimum card width. Cards no longer say “buy the previous rank first.” Selecting any of the three workshop ranks shows its actual skill-level count, prior-rank owned/required count and exact materials on the right. Previously earned ranks remain marked Acquired. Engine now accepts an optional requested rank and rejects skipped/duplicate/invalid ranks without spending; default next-rank behavior, rewards, prices and saved rank IDs remain. No new tool/weapon ownership gate was added merely for presentation consistency. Passive tooltips, left-aligned plain requirements and the new primary shop category hierarchy are preserved. Fresh screenshots use a test hero.

Verification: 122 regression checks, sequential-rank/atomic-spend tests, eight shop theme/layout journeys, passive tooltip/source-link journeys, full ui-fit and ui-current pass. Browser assertions confirm the three ranks occupy the catalogue width and their names/benefit captions each render on one line at 1440×900; selecting a future rank displays its previous-rank count and cannot purchase out of order. Screenshots 11-expanded-upgrades.png and 12-rank-requirements.png were captured from the rebuilt game and inspected. No human usability or native-platform claim.

### Main-branch consolidation — 18 November 2026
Owner authorised consolidating all branches into main. See docs/branch-consolidation.md for the two obsolete November 12 snapshots and why their old source trees were not restored. Both histories are retained as merge parents; all remote branch tips are ancestors of the consolidated tree. The eleven other historical branches were already in main. Current approved playable source, art, save protections and audio engine are retained; no duplicate nested project/ZIP files were introduced. No branch deletion was performed.

Rebuilt standalone and verified: 122 regression checks; 8 artwork checks; desktop atomic-save suite; skill/shop sequential purchase rules; eight-layout shop journeys; passive tooltip/page source navigation; full ui-fit and ui-current. Captured and inspected the current shop with a test hero. Consolidation does not constitute new audio content, human playtesting or native Steam validation.

### Consistent card dimensions correction — 18 November 2026
Owner clarified that “use the space” meant consistent card footprints across catalogues, not stretching Enchanting's three cards. Replaced auto-fit stretching with the shared 300×210 design-pixel card dimensions across illustrated shop/activity lists; sparse panels can retain empty space. Phones cap width to their panel and reduce padding on the smallest screens, preserving font sizes. Card titles are 17px and secondary lines 15px. Recipe cards show compact level/duration metadata; stats and full prerequisite sentences remain in their selected detail/tooltip. Long gated descriptions become a concise card state rather than wrapping. Actual inputs remain named. No progression, price, source or save changes.

Verification: 56 catalogue/page/viewport/theme cases pass fixed width/height and single-line text without horizontal overflow, including the longest thief-glove names at 320px; full ui-fit and 122 regression checks pass. Fresh catalogue screenshots were inspected using a granted level-99 test character. Current UI regression verification follows. This supersedes earlier auto-fit claims; no native/human playtest claim.

Final gate: full ui-current and all 122 regression checks also pass. Rebuilt standalone matches source. This tested correction is delivered to main, with the temporary implementation branch removed after merge.

### Four-wide catalogue follow-up — 18 November 2026
Owner requested four columns. Shared cards are now 260×210 design pixels with the same fonts; reduced horizontal padding keeps the longest tool names on a single line. Catalogue width caps at four cards, and desktop shop detail width is 300px, allowing four columns at 1440×900 and above. Narrower layouts reflow instead of stretching or reducing typography. No game rules, costs or save changes. Updated catalogue checks explicitly assert four tool columns at desktop width, with all existing size/label/theme/phone checks. Screenshot four-wide-tools.png uses a granted level-99 test character.

### Responsive card packing across the game — 18 November 2026
Owner extended the approved packing system across card screens. Removed the four-column cap; cards fill every available column at their readable width. Shared shop/activity cards remain 260×210 with unchanged type. Applied the same fixed-width/auto-fill rule to Beastmastery choices, field-guide entries, furniture, Scholarship families, skill summaries, achievements, collection rows, spells, bounded farm plots/pens/seeds and museum icon grids. Content-heavy cards use wider minimums to retain readable titles. Narrow screens stack guide portraits and collection metadata instead of squeezing names. Live field-guide tiles now show complete creature names rather than ellipses; full entry detail remains in the existing popup. Existing farm/ranch pagination and game rules are retained. No new menus, counters or mechanics.

Verification so far: 122 regression, 56 catalogue/theme/layout cases, 80 cross-screen packing cases and full ui-fit pass. Packing checks verify every available column is used and card names remain single-line without page overflow. Final current-UI, full early/mid UI rules and ultrawide check follow. Screenshot fixtures grant midgame progress; no normal pacing/human-testing claim.

Final delivery verification: full ui-current and ui-fit pass on the frozen rebuilt source; all 122 regression checks pass. The 80 card-screen cases include full live field-guide names and more than four shop columns at ultrawide width; the 56 longest-label catalogue cases also pass. Full early/mid UI rules pass in both themes and desktop/phone layouts. The audit now recognises an explicitly required named seed as an input rather than treating the crop word within its name as a revealed output. Current screenshots were inspected for housing, field guide, research and shop. Temporary usage-limit interruption is resolved; delivery proceeds to main and the temporary branch is removed after merge.

### Whole-game spacing audit and varied returns — 19 November 2026

Responded to the owner's rejection of oversized field-guide cards and wasted menu space across the game. `docs/menu-spacing-audit.md` records 143 captured page/submenu states and the decisions for each screen family. Field guide is now one compact 86px index with full names, counts and real progress, with near-complete entries ordered first rather than in a separate gap-producing section. Catalogue columns share the available row remainder at a 260px minimum. Production choices are 180px high; simple shop stock 170px, material-heavy tools 210px and workshop ranks 180px, with unchanged type sizes. Reading areas and scenery retain their functional space.

Short Home, recipe, spellbook, guild, farm/supply and trapper panels stop after their contents. Tools, collections and reference grids use the available width. Shop skill subnavigation now sits inside stock, including all workshop commissions, while primary categories and purchase controls stay fixed. Phone skill selectors use two columns at narrow widths. Corrected two regressions found by visual inspection: a catalogue collapsing to a narrow column and workshop rendering discarding the relocated skill selector. Required material images have enough room for their enforced pixel scale.

Expanded the existing away-event pool from seven to 21 types, including Mabel/Hettie character moments, a letter, weather, wildlife, gardening, a forge apprentice, map and archive questions and music. Skill moments require their skill; named villagers stay in Willowbrook. Small resource/base-XP rewards and optional exchanges reuse existing systems. Least-seen selection persists in S.seen and excludes pending types. Full inboxes preserve unresolved encounters. Existing absence thresholds, pace risks, offline cap and automatic work remain.

Return outcomes now replace their choice in its original position, preserve measured minimum height, describe the selected choice and show actual compact reward facts (including XP). Focus moves to the outcome without scrolling. Outcome/journal/rewards and consuming the choice save together; failure rolls everything back. Invalid and duplicate claims fail. Existing saved chest decisions still work. No new scheduler, currency, exclusive shop gear or forced check-in loop.

Verification: 122 regression checks; seven new away integration groups covering all 42 new options, fair rotation, pending preservation, save round-trip/failure and old decisions; 170 guide-topic/layout/theme cases at phone/laptop/desktop/ultrawide sizes; 56 catalogue cases; 80 packing cases; full ui-fit and ui-current; shop-skill-updates-ui and stationary shop/combat checks; eight pixel-art checks and desktop-storage. Current screenshots were inspected, including an outcome resolving between two unchanged decision cards. Screenshot fixtures grant progress (levels 35 or 99) and do not represent normal pacing. Final UI-rule and narrow-phone smoke results are appended below when complete. Long-term encounter appeal remains a human-playtest question.

Final delivery checks: full UI rules pass; 24 additional checks pass for 320/390px phones and 1280/1920px desktops in both themes, including all 21 upgrade routes with unbroken menu labels and the shortened Beastmastery list. Rebuilt standalone and source syntax/diff checks pass. No native-platform or human-enjoyment claim.

### Believable skill/tool upgrade benefits — 19 November 2026
Audited all 21 shop upgrade families: 50 graded tools and 16 workshop families. Existing workshop effects remain +3/6/9% skill XP, so their equipment now explicitly supports learning/practice. Names include Practice cookware, Smithing patterns, Pattern bench, Spell study stand, Track study kit, Handling pen, Survey kit, Herbal study bench, Enchanting bench, Joinery templates, Navigation table, Melee/Guard dummies, Archery targets and Conditioning frame; Study desk remains. Each family stores its reason alongside its name in D.SKILL_COMMISSIONS and displays it in selected details. Enchanting bench replaces the misleading Runework bench label; there is no separate Runework skill.

All grades of rods, axes, picks, gloves and hoes have shared purpose metadata, visible in selected shop details and item tooltips. Rods explain retrieval/control; axes/picks explain efficient cutting/breaking; gloves explain handling rather than a success-chance buff; hoes explain soil preparation and their real effect on crop growing time. Retained prices, recipe inputs, numerical effects, IDs, saved ownership, rank prerequisites and art.

Scholarship corrections: Sharper Tools I–III → Efficient Fieldwork I–III (gathering includes non-cutting work); Better Bellows → Forge Heat Studies (actual Smithing XP); Spice Lore → Heat Control (actual burn reduction); Waste Not → Productive Methods (actual double output, not ingredient preservation). Other studies and skill-related furnishings were reviewed for their existing causal connection. See docs/upgrade-purpose-audit.md for the full mapping. No proposed new selectable enchantments or preservation mechanics have been enabled by this clarity pass.

Verification: 122 regression checks, shop-skill-updates engine/browser suites (real purchases, saves and rollback), full ui-fit/ui-current, 56 catalogue/layout/theme cases, eight pixel-art checks, and 126 additional family/layout/theme checks covering all 21 families at phone/laptop/desktop sizes. Full names, purpose visibility, page fit and primary actions pass. Inspected current screenshots for Enchanting and Farming-tool details; screenshots use granted level-35 skill progress. Standalone rebuilt; diff/syntax checks pass.

### Connected opening review and playtest repairs — 19 November 2026

Reviewed main `10dc23c` (19 Nov, 07:04:47 GMT), the complete browser build, all 21 skills/133 quest definitions/463 item sources, and fresh starter journeys. See docs/experience-review-2026-11-19.md for the system-by-system assessment, each reported issue, remaining weaknesses and human-testing questions; docs/opening-review-evidence.json records compact scripted results. No personal saves or invented playtests were used.

Major decisions: The Cold Forge is available at Hero 4 after the existing free-pickaxe quest. Basic rune inscription keeps `craft_runes`/its event but moves to Magic 1, costing 2 copper + 2 logs for 16 runes; Magic 10 adds a 40-rune quartz batch. Magic has a Runes tab; advanced study/guild routes remain. Early potato/onion/cabbage/wheat planting and harvest XP is 25% higher; timers/yields/later crops remain. Fine bridge weapons need more bar material than tempered, and equipment stock follows required-level order. Existing IDs, earned levels, recipe knowledge, mastery and ownership are retained.

`journey_readiness.js` fixes material-aware purchase advice, usable owned preparation before grinding, exact ammunition routes, the staff's earned-mining/self-supply path, and later-region prerequisite quests. An empty staff must restock before its mining lesson's rat objective; accepted mining work stays in the route until completed. Feathers no longer route to the survey that already needs feathers. The inn asks for remaining contributions only. New quest offers account for missing delivery/production-input skills; accepted progress is preserved.

`player_feedback.js` and the shared views retain locked preview ingredients, fit the activity caption, separate/mark found patterns, reveal first finds with original art and a direct recipe route, show ordinary estimated DPS and actual equipped growth, identify quest XP in level notices, update Guide fills live from zero, place standing once in the village-map header and introduce projects once. Return opportunities open large scenes; atomic outcomes stay in that scene, unresolved choices still wait, and closing never chooses. Main-only quest cinematics remain unchanged. On short laptops the rune catalogue keeps its art while the duplicate left scene gives way to readable requirements/actions.

Combat encounter, quest and level refreshes keep arena/training nodes in place; delayed callbacks also check the current page. The measured repeat-fight test retained node identity and zero arena movement after the normal navigation transition. A live spell test observed the projectile before the death exit. Visual changes wait for existing impact timing without changing simulated damage/reward timing. The revised chicken's obsolete facing exception is removed; silhouettes and known battle sprites now use the same direction rule without leaking names.

Validation passed: 122 regression checks, seven quest-progression groups (all 133 references/prerequisites), 19 crosslinks checks, 15 connected-system checks, 16 hunting/crafting/shop checks, desktop save protection and eight pixel-art checks; full ui-fit, ui-current and ui-rules; crosslinks browser coverage (32 layout/theme cases); opening source/route browser checks and 12 player-feedback scenario groups including the actual recipe reveal, live projectile sequence and Magic Runes on laptop/phone in both themes. Reviewed current screenshots using clearly granted presentation fixtures. Syntax and whitespace checks pass. The 24-hour economy supply model was rerun; it grants regional access at checkpoints and is not a normal combat journey.

Fresh Home-guided, seeded 120-minute work simulations (no granted progression, reading time excluded) continued for Sword/Bow/Staff. First-boss rewards were at 23.5/21/33.5 simulated minutes respectively; all completed Mossbarrow's prerequisite and accepted its boss quest. The staff earned its pick, mined 193 times and made 89 crafting batches rather than funding every cast at the shop. A separate earned crafting/traps/well/mining branch completed in about seven simulated minutes. These are illustrative policy runs, not human pacing guarantees. Staff preparation remains longer than the 15–25 minute aspiration, and the second-boss stretch is still repetitive for a combat-only player. No Steam Cloud activation or native platform validation is claimed.

### Final navigation and impact checks — 20 November 2026

Screenshot follow-up: exact recipe/study navigation now reveals cards only inside their desktop catalogue scroll container; it cannot scroll the fixed app shell and clip the header. Phone navigation still brings the chosen card into view. `UI.revealCard` is shared by recipe focus and research routes; the player-feedback browser suite asserts zero desktop window scroll after the exact rune route.
The existing Magic quick guide now explains Spellbook, Magic 1 inscription ingredients, the mining-pick prerequisite and Magic 16 Alchemy, so the new tab has first-use/on-demand guidance too.
Combat timing follow-up: damage numbers, death exits and replacement foes now wait for the actual browser projectile animation to finish as well as its nominal impact time. This avoids an early death when a busy renderer launches the projectile late. Transient animation promises are cancelled/cleaned through the existing effect lifecycle; simulation timing remains unchanged. The live browser test isolates prior effects and checks an in-flight animation rather than a completed DOM node awaiting cleanup.

## Review of 16–20 November changes (Claude, 20 Nov 2026)

Reviewed the 16 commits from 5f9fcc1 to ad6b748 by playing a fresh hero, profiling, and running all 58 test files.

- **Speed:** page draws had become 2–4× slower (Smithing 31 → 139 ms, Quests 36 → 127 ms, field guide 45 → 119 ms). One Smithing draw called `DQ.sourceOf` 3,983 times for 37 items and `questRecipeCandidates` hundreds of times for 3 objectives. `js/render_cache.js` remembers both answers for one `UI.render` only (cleared before and after), so outside a draw the originals run unchanged. Draws are back near the old timings.
- **One route per requirement:** the post-draw pass in `ux_update.js` turned every item picture into a link, even beside an existing route button, and also linked blacked-out pictures of locked recipes, naming them ("Obtain Sardine") in the accessible label. It now skips concealed pictures and items whose row already has a route. Locked previews add "Find this ingredient" only when no route for that item is already shown.
- **Phone shop:** an unconditional `font-size:19px!important` overrode the phone rule, so "Skill upgrades"/"Equipment" were clipped at 390 px. Desktop-only now; phones stack icon above label.
- **Combat DPS line** is 14px meta text (it inherited the smallest size). Exploration's catalogue says "Choose a survey".
- **Tests:** 28 files hard-coded `/usr/bin/chromium`, 24 defaulted to ports 8773/8774 and 3 wrote screenshots to `/workspace/...`; all now use Playwright's browser / `CHROMIUM_PATH`, the 8765 preview / `IDLEWICK_URL`, and `SHOT_DIR`. Nine tests were stale after deliberate design changes (ranch fieldwork moved to Hunting, rumoured recipes on Discovered recipes, Exploration lead on Atlas, return choices in a full scene, Hearthside Home counts, rewritten opening line, "Ready to return" wording, single requirement routes) and were updated to the current intent.
- **AGENTS.md:** superseded statements were replaced in place (top menu, combat layout D, Scale2x, default lettering, five card-size rules, model-only ladder notes, interactive tooltips, portrait clicks, story-ui), with a test-environment rule.

Not changed, for the owner to decide: the shop shows a fresh hero all ten tool tiers of each family (showing fewer would need a disclosure, which the rules forbid); the title and opening stay dark while the game defaults to light parchment.

### Follow-up, same day: combat column and the rest of the stale tests

- **Combat, lower left:** the Equipped panel used `margin-top:auto` to sit at the foot of the column, leaving an empty band under the boss card early in the game. It now follows the boss card and takes the remaining height: slots grow (up to a cap), the worn hero steps up to 5× or 6× when the panel is tall enough (container queries, whole-number scales of the 24 × 32 figure), and a totals line shows the worn gear's Accuracy/Power (or Ranged/Arrows, or Magic) and Defence. In the busiest town at 1280 × 720 the panel keeps its earlier compact size; there the totals ride on the heading's line as icon and number. At page widths under 1600 the header's Equipment chip drops its word ("1/7"), so it no longer slides under the Guide button.
- **Routes:** an item sold only in a town you have not reached now routes to that town's shop ("Cabbage seeds · Mossbarrow — Road not open yet") instead of to a rare drop from that town's creatures (cabbage seeds pointed at a 2.5% boar drop). The item-picture pass also skips any row that already has a route button, not only one to the same item (the farm's cabbage card had a second, circular route).
- **The remaining stale tests**, confirmed failing on untouched `ad6b748` before any change: `story-ui` (side-quest and discovery decisions are inline; the conversation layout has no landscape; focus-ring colour transitions are not motion), `ux-roles` (tooltips list uses as "Where it’s used" icons; the boar is a Disruptor), `ux-update` (the defeat caption waits for the visible hit; Efficient Fieldwork; the seed route above), `ui-journeys` (Herbalism's first goals are on the Researched potions tab; counts read `0 / 5`).

### Owner decisions applied (20 Nov 2026)
- **Shop:** all tiers stay visible; an "Available only" switch above the tool tiers (and on each skill's workshop ranks) hides the ones that need an unreached region, an unlearned skill or a higher level, with a note of how many are hidden. Mining for a new hero: 10 cards → 2. `js/shop_upgrades.js`, `js/shop_skill_updates.js`.
- **Title:** redone in the Hearthside look. The player's own town (`DQ.sceneUrl`) fills the window at a whole-number scale behind a parchment card; dark theme shows it at dusk; drifting motes replace the night fireflies. New tagline in the game's voice ("Mend the towns, find the missing bells, put the kettle on." replaces "keep the realm ticking"). The forced-dark override in `css/light.css` is gone; styles are the "Title" block in `css/hearthside.css`.
- **Hero creation:** the owner picked the combined concept (https://claude.ai/artifact/HcBejC9V1SHPR1yhMPWZwF): three steps on the road home. Step 2 is the reply to Wren's letter, where "Guarding turnips / Shooting pigeons / Helping a wizard" sets sword / bow / staff and the actual starting pack is shown (weapon, 300 arrows or 300 runes, 5 bread, 25 coins). Step 3 has Wren's greeting, then the opening story. Quick start on step 1 keeps the old fifteen-second path. `tests/starter-choice-ui.cjs` walks the steps and checks the greeting and the journal line.


## Creature roster: villains to fight, animals to hunt (Claude, 21 Nov 2026)
Owner brief: "combat creatures should be real dangerous creatures you'd face. Hunting creatures should be more plain initially and drop things you'd use for crafting, then get more mythical." The game now has 180 creatures (53 new).
- **Combat areas** (two per town, up to six creatures each) are hostile only. Early towns reuse a family in several forms (Willowbrook: mudling, goblin slinger, goblin, goblin hexer, goblin raider, goblin brute, thicket spider); later towns branch out (poacher, grave robber, bramble witch, dire wolf; tide thief, drowned sailor, pirate bosun, sea hag, reef serpent; kobold miner, ice wight, yeti; giant leech, bog hag, fen ghoul; ash cultist, magma golem, ember wraith; harpy, sky pirate, storm elemental, cloud giant; void stalker, hollow wight). New villains carry their town's loot table plus a material of their own.
- **Hunting grounds** (one per town, `<town>:hunt`): Farm fields (chicken, rabbit, pheasant, wild sheep, cow), Bramble glades (wild boar, mossglass stag, thimblefox, red deer, belladonna hare), Seal rocks (rock crab, herring gull, tideglass skitter, grey seal, brineback), High pastures (mountain goat, chimehorn, snow hare, woolly yak, ice elk), Reed beds (marsh heron, fen boar, mirelight stag, candletoad, moss tortoise), Ash plains (cinder lizard, ember stag, ashen boar, glassback, firebird), Sky meadows (storm hawk, nimbus grazer, prism kite, griffin, sky stag), Starfall glade (moon hare, star stag, shadow lynx, eclipse roc). Existing animals moved here keep their ids; their weapon, arrow, pouch and bread drops were removed and materials added.
- **Drops audit**: every leather tier has a hunting source in its own town (cowhide → wolf pelt → frost pelt → bogscale → drakehide → wyrm scale), plus feathers, eggs, wool and a new Raw game (Cooking 5: Roast game, heals 5). Every material a recipe or project uses still drops somewhere; villains (raider, brute, poacher, dire wolf, yeti) also carry hides so combat players are not cut off before Hunting. Uniques stay where they were.
- **Quests**: every kill objective still has a home area. Quests that name a moved animal (boar for the Ranged lesson and Boar hunt, crab cull, chimehorns, candletoads, glassbacks, storm hawks, prism kites) are reached from the quest row in the combat window or Hunting, and an active quest's target ignores the Hunting-level gate.
- **Hunting level** gates which animals you can track (`m.hl ≈ 0.82 × level`); Quarry shows locked animals blacked out with their level. Hunt kills pay Hunting 3× an ordinary kill. Fieldwork traps bring back the hunting ground's materials for animals you can hunt.
- **Not changed**: bosses, mini-bosses, towers and their sims; companion bonuses of existing creatures (checked against main: 0 changed). Museum wings are recorded once, so a finished Hall of Creatures stays finished. The Beast Master achievement and exploration counts now include the new creatures.
- **Limits**: stats for new creatures interpolate from the existing regional creatures and have not been through a pacing simulation or human play. `tests/creature-roster.cjs` checks structure, sources, quest reachability, gates and Hunting XP.

## Music audit and a theme per region (Claude, 21 Nov 2026)
Audit: the old music was one generator (random soft pads and plucks over a pentatonic scale). Regions changed only its root note and scale, three regions (Mossbarrow, Skyreach, the Hollow) had no entry and played the title, and combat added a quiet bass tick. There was no tempo, rhythm, melody or instrument difference, so the whole game sounded like one track.
Now `js/audio.js` sequences composed themes on the audio clock:
- **Willowbrook** G major, 96 bpm, flute over harp, soft drum. **Mossbarrow** D dorian jig in 6/8, 112 bpm, fiddle and drone. **Saltmere** A minor shanty in 6/8, 92 bpm, squeezebox chords. **Ironpeak** A dorian, 72 bpm, low horn, drone and an anvil ring. **Gloomfen** E phrygian, 64 bpm, bells over a choir, no drums. **Emberfall** D harmonic minor, 124 bpm, brass stabs and driving drums. **Skyreach** F lydian, 84 bpm, high flute over bell arpeggios. **The Hollow** B locrian, 58 bpm, sparse bells over a choir and drone. **Title** D major, 76 bpm.
- **Combat** (138 bpm, full drums, fiddle ostinato) and **Boss** (150 bpm, harmonic minor, timpani, brass) take the region's key, so fights change with the region too.
- Levels were measured per theme (music bus peaks 0.19–0.31, RMS 0.05–0.10) and recorded samples are −20 to −25 dB RMS. Ambience, effects, volumes and settings are unchanged.
- Limits: composed and checked by measurement and recordings, not yet by a human listening session.

## Feedback 22 Nov 2026: tool metals, field guide line, Smithing anvils and hammers, combat arts (Claude)
- Tools: the Copper axe already needed copper; the Copper pickaxe was the one exception. It now needs 2 copper ore and 2 logs like every other tier, and the Willowbrook shop sells copper ore (15 coins) so Mining can start.
- Field guide line: labelled, with pips, bar and "Catch 54 more · 4% faster". Verbs per kind (Catch, Chop, Mine, Pick, Harvest, Collect, Cook, Smith, Smelt, Craft, Brew, Enchant, Build, Make).
- Smithing: anvils (+4/8/12/16/20/25% faster) and hammers (+3/6/9/12/15/20% chance to make two), bronze/iron/steel/mithril/adamant/runic at Smithing 1/15/30/50/70/85, costing bars of that alloy. Shown on the Smithing shop shelf and as small icons on the Smithing page.
- Combat arts: Melee (Steady Strikes, Cleaving Blows, Piercing Thrust, Crushing Blows, Heavy Swing, Bleeding Edge, Guard Breaker, Riposte, Whirlwind, Master's Form) and Ranged (Aimed Draw, Broadheads, Fire/Frost/Storm Arrows, Pinning Shot, Hunter's Mark, Volley, Piercing Bolt, Starshot) at levels 1 to 90; seven new spells (Ember Dart, Gale Cutter, Hailstorm, Inferno, Blizzard, Tempest, Starfall) take the spellbook to twelve. Numbers are modest (single-digit to mid-teens percent) and have not been through the boss ladder sim; run PARITY/COUNTER sims with the module loaded before tuning further.
- Also fixed: the Combat getting-started pop-up showed a chicken (now a goblin).

## Layout logic pass (Claude, 22 Nov 2026)
Owner: "Do this with the entire UI with a special focus in the combat menus. It should really feel logical as to where everything sits."
- Combat regrouped by what each part is about: left column **Your fighter** (gear, fighting style with the art in use and training focus, abilities); stage **Where to fight** or the fight; bottom row **This fight** (your foe during a fight, or challenges and the next boss before one) beside **Food**. Previously the build was split between the top-left (gear) and the bottom row (style, abilities), and the boss and challenges sat above your gear.
- Phone combat: the Where to fight window was squeezed to 30 px wide (an older bug, the window's `container-type:size` and the hidden fighters); it now fills the stage.
- Hero → Tools gains a Workshop section, so anvils, hammers and workshop ranks you own are visible outside the shop.
- Audit of every other page (Home, Quests, World, Village, Hero, Guide, Shop, skill pages) found their groupings already consistent with the top menu; no other moves were needed.

## Combat skills as areas, and the follow-up list (Claude, 22 Nov 2026)
Owner: keep Runes and Alchemy in Magic; give Melee and Ranged their own areas; add further elements; make the earlier list of layout changes; "do a huge audit of how this may affect any levelling, skills or progression".
- Left menu: Combat group (Combat level, Melee, Ranged, Magic, Defence, Health) above Skills; Magic left the Skills list. Short windows show the five as one row of icons with levels.
- Melee and Ranged pages: Techniques / Shots (the combat arts) and a practice yard. Magic page unchanged (Spellbook, Runes, Alchemy); the Combat arts tab is gone and its old link opens your style's page.
- New element, practice: four posts per style (Lv 1/20/40/70). Measured against fair fights in Willowbrook, Mossbarrow and Ironpeak: drills earn 23%, 20% and 29% of the style XP per minute and no Health XP, so combat level, Hero level and boss gates still come mainly from fighting. They need the matching weapon, count for the field guide (new Practice topic) and run offline like any task.
- Balance audit of the 22 Nov combat arts and spells: several arts were pure gains (up to about +19% damage per second, +25% from double hits) and three new spells exceeded Aether Blast, none of which the boss sims modelled. All arts are now trade-offs or type changes (capstones +4%/+4%), double hits come every 5th hit at −12% damage, and no new spell passes max hit 36, so the boss ladder and style parity sims remain valid.
- Hunting ground moved to the combat window as a tab (Hunting level locks, Hunting still required, quest targets still reachable from the quest row); Hunting page keeps Fieldwork with a button to it.
- Also: Exploration tab beside Map; Inventory's combat stats became Gear bonuses plus one fighting line with a Fight link; Home's duplicate "keeps working" line removed; Bank fills the width when nothing is selected.
- Scripted runs (first hour, three starter kits) still reach Grubnash and Mossbarrow; run-to-run variance is large (Grubnash fell at 22, 27 and >60 minutes in three walkthroughs), so they show nothing broken rather than a pacing change. Tests updated for the new locations: ui-fit (16 skill rows + 5 combat rows), quest-journal-ui (Skills order), ux-roles and creature-roster (hunting ground tab).


## Hunting as its own activity (23 Nov 2026)
Owner feedback: the hunting ground was just combat. Now Hunting → Hunting ground (js/hunt_stalk.js) runs a repeating
track → set trap → strike cycle on one chosen animal; the strike can miss and the animal slips away (30% XP, no kill),
then tracking starts again. A catch counts as the old kill everywhere (quests, field guide, drops, wild companions,
museum and recipe hooks) without combat XP, damage or food. XP per hour is matched to Fieldwork at the same level
(checked in the browser: ~2.4 XP/s for a chicken at Hunting 3 against ~2.3 for Fieldwork). Animal quests (the Ranged
main quest's boars among them) route to the hunt; before Hunting is learned they still fight it. Also fixed: the
fight stage kept the first creature's sprite (updateEncounter looked at the stage's last child), the night tint
covered the fighters, and the Your foe card wrapped and overlapped. Test: tests/hunt-stalk.cjs.

## Combat and Hunting QA (25 Nov 2026)

Ingredient links select the exact source without starting an activity. Quarry drops prefer eligible hunts, and early cowhide routes to the Goblin raider. Quest Continue and the pinned objective share the same route, including the Mossbarrow boars and their pre-Hunting combat fallback. Explore instead clears the fixed target and starts rolling weighted encounters in the same area after the current foe.

Combat's phone tabs include Magic. Fight entry shows missing arrows or runes, practice requires the matching equipped weapon, and archery practice uses no arrows. Now restores the running quarry, Fieldwork or practice target. The old arts link goes to the equipped style's book. Save validation accepts those tasks, preserves pre-Hunting quest fights, and migrates the two renamed quarry IDs in running tasks, the queue and the field guide. Focused browser coverage lives in tests/combat-hunting-qa.cjs.

## Part B of the v4 experience pass

The Part B changes developed in PR #7 start from `036ecef`. The changes cover starter skill prerequisites, one active main chapter, full-speed 24-hour return summaries, the Mossbarrow and Saltmere preparation routes, request-based help, a quiet notification digest, exact level-stop targets, a compact Home view, inline purchases, linked restoration bundles, daily errands and save-string recovery. Read [the Part B verification report](docs/part-b-verification.md) for checks, measured results and limitations. Human playtesting and platform validation are separate.

For the next implementation session, follow [the Claude handoff](docs/claude-handoff.md). The final no-grant Sword replay reached Saltmere and turned in Crab Cull. Part B is a development checkpoint with focused verification. The broader browser failures, 82½-minute reward interval and global accessibility audit are open.

### Part C in the Claude handoff

After stabilizing Part B, continue with Tasks 17–26. Start with the first-hour harness audit and verify each historical finding against current main. The [Claude handoff](docs/claude-handoff.md) links to the [original Part C brief](docs/claude-part-c-brief.md) with all requirements and acceptance checks.

## Room sound (Claude, 27 Nov 2026)
Owner: "make the game feel cosy ... like a warm dashboard we can feel at home in", with sound that sits in the room.
Everything is synthesised in `js/audio.js`; nobody has listened to it yet, so levels and timbres need a human ear.
- **Room layers** (`D.ROOM_SOUND`, `DQ.roomPlan(inputs)` pure, `DQ.roomRefresh()`, read-only `DQ.roomState()`): each
  layer is one gain node on the ambience bus (so Master, Ambience volume, the Nature ambience switch, Mute and the
  fight dip all apply), started once, re-levelled with a 1.1 s time constant (about 3 s to cross) and stopped 5.5 s
  after it fades out; asking for a fading layer revives it, so nothing stacks. Refreshed with the ambience (every 2 s),
  on every page change and on mute. Layers: hearth (Home hub), chatter (always; ruined .22 / mending .55 / restored 1
  of its level, voices every 22–44 / 8–16 / 2.5–7 s, × .45 on Home "through the wall"), night (town clock dark > .6:
  crickets and an owl every 28–75 s), day (dark < .35, not Emberfall or the Hollow: a bird phrase every 9–24 s),
  rain and snow (from `DQ.townWeather`). Off on the title screen, before the first click, in simulations and
  forecasts, while the tab is hidden, and with Settings → Audio → Sound filters → Room sounds (`settings.snd.room`).
  Reduce effects doubles the gaps between details, as it already does for the village ambience.
- **Interface sounds**: `page` (paper rustle) on every page change (`DQ.go`) and in-page tab (`UI.DO.tab`, only when
  the tab changes), replacing the old `tab` blip there; `quill` in `DQ.startQuest` (every Accept quest route),
  replacing the `start` blip there; `buy` redesigned as a coin chime (it was already the single purchase sound, and the
  shop and the purchase animation both announce it, so a 250 ms gap keeps it to one). Minimum gaps: page 350 ms, quill
  400 ms, buy 250 ms. All three are in the Interface filter. `DQ.sfx` and strike sounds are now also silent while
  `DQ.forecasting`. `DQ.audioStats().played` counts sounds actually synthesised.
- Measured on the master output at default volumes (Chromium, ambience bus only, everything else silenced): village
  ambience (Willowbrook) about −51 dBFS RMS, peaks −33; hearth −54 RMS, pops peak −35; chatter −75 (ruined), −66
  (mending), −60 (restored); rain −56; snow wind −67; night −64 with cricket peaks −41; day bird phrases peak −47.
  Interface peaks: paper turn −35, quill −35, coin chime −32, against the old `tab` blip −29 and `start` −25.
- Test: `tests/room-sound.cjs` (browser, real AudioContext with the autoplay flag; skips if none runs).

## Sound polish: town bells, the hush, item materials (Claude, 27 Nov 2026)
Owner: subtle polish, "Let's do all 15"; these are items 11 to 13, all in `js/audio.js`.
- **Town bells** (`D.TOWN_BELLS`, `DQ.bellPlan(town, hour)`, `DQ.bellTick()`, `DQ.bellState()`): checked every 2 s with
  the ambience. When the player's clock (`DQ.townHour`) has just crossed an hour, and it is the first two minutes of
  it, the current town's bell rings once, on the Home and Town hubs only, on the ambience bus through a per-town
  low-pass and a reverb send (a convolver on the ambience bus, sharing the music reverb's impulse). Off with Always
  daytime (`settings.townTime 'day'`, and in a test browser left at daytime), Mute, Nature ambience off, the Room
  filter, a hidden tab, simulations and forecasts, the title screen and before the first click. An hour that passes
  silently (another page, hidden) is not rung late; no hour rings twice (keyed by date and hour). Willowbrook a church
  bell counting the hour (E4, minor-third bell partials, slow-beating doubled hum, 2.4 s apart); Mossbarrow a yard bell
  shaken six times; Saltmere a foghorn (87 Hz sawtooths and a sub square through a low-pass that opens as it swells)
  then the harbour bell counting the hour in ship's-bell pairs; Ironpeak a 73 Hz gong whose upper partials bloom in;
  Gloomfen three hollow wooden knocks; Emberfall one bronze clang; Skyreach a five-note chime run in its Lydian key; the
  Hollow two strokes of a cracked bell (mistuned upper partials buzzing through a 31 Hz flutter, heard far off).
  Measured on the ambience bus at default volumes (Chromium): bell peaks −36 to −29 dBFS, about the same as the
  village's own detail sounds (peaks −40 to −29 in the same windows), so a bell is heard but never stands out.
  `DQ.ambienceLevel()` is the meter.
- **Pop-ups hush the world** (`D.HUSH`, `DQ.hushState()`): music and ambience now pass through a hush gain and a
  low-pass (Q .5) before master; effects do not. A MutationObserver on `body` children asks whether any `.modal` is open
  (every `DQ.modal`, so the story conversation and full-screen world events too) and glides to −9 dB with the cutoff at
  1.8 kHz over 250 ms (exponential ramps), and back to unity and 20 kHz over 600 ms. One state: a pop-up replacing
  another, or two at once, never deepens it. Mute and the volumes are on other nodes.
- **Item materials** (`DQ.itemMaterial(id)`, `DQ.itemSound(id)`, `DQ.itemSoundStats()`): `DQ.equipItem`,
  `DQ.unequip`, `DQ.deposit` and `DQ.withdraw` are wrapped in audio.js, so every caller (Hero page, bank, combat
  equipment, saved preparations) sounds; the old `equip` thump and `tab` blip were removed from those UI actions
  (`equip` stays for abilities and saving a preparation). Material comes from type, slot, weapon style, the wood flag,
  icon and the words in the id and name; eight sounds `mat_metal` … `mat_potion` in the Interface filter. Moves are
  gathered for 35 ms and sound once, as the most common material (Bank everything is one sound).
- `js/purchase_feedback.js` asks for the purchase chime only when the purchase itself did not already chime: under a
  slow redraw its chime could land after the 250 ms merge window and a purchase chimed twice (room-sound failed about
  one run in three on main).
- Test: `tests/polish-sound.cjs`.

## Rulebook and test runner (Claude, 27 Nov 2026)
- AGENTS.md is now one current rulebook (about a third of its old length), grouped as How to work, Look and art, Screen layout, Words, Game rules and Tests. Rules that later owner decisions replaced were dropped from it; the full earlier text, with every owner quote and "supersedes" note, is kept in `docs/rules-history.md`. New owner decisions change the rule in place and add a dated line to the history file.
- `scripts/run-tests.cjs` runs the suite: it builds the game once, serves the built page from its own server on a free port (no rebuild per request, so a busy machine can't stall the start; `/` is the built page), points every test at it (`IDLEWICK_URL`, `SHOT_DIR`), runs several files at once (slowest first, using durations remembered in the OS temp folder) and prints failures with their last lines. Two runs on one machine no longer collide.

## Owner feedback round, 26 Nov 2026 (Claude, later the same day)
Delivered on `claude/part-b-c` (see the matching AGENTS.md section for the rules): smithing stats and scene, museum icon, walking townsfolk, quest pictures, Village Finish/Give/Needs signs, choice order, unique levels (js/level_spread.js), town-independent gathering/surveys/fieldwork, crops 4x/6x, combat screen fixes (technique in Abilities, +N HP each, flat level tags, tracking bar), live trap counts, Fought/Hunted atlas, Sell all but 1, "Bought" once, petting hand, fishing catch redraw fix, real-size card art, no district bystanders.
In separate branches by background agents (merge after review): world events as a full-screen scene with hindsight decisions (`claude/world-events`), the 8px shape rule (`claude/shape-rule`), hunting tiers only + Beastmastery Capture replacing expeditions + eggs as random drops (`claude/hunt-beasts`).
Open: the Farming "New" badge after 15/15 gathering could not be reproduced (it clears from the rail and the unlock pop-up); ask the owner for a screenshot.
New tests: town-walkers, choice-order, unique-levels, purchase-feedback, catch-redraw. Updated: regression (gathering rule), crosslinks (survey gate wording), player-feedback-ui (crop XP), catalogue-cards-ui (Available only off for the measurement).

## Part C delivered, Part B stabilised (Claude, 26 Nov 2026)

Branch `claude/part-b-c`, starting from `f2ab3a7`. The rules are summarised at the end of AGENTS.md. Simulated times are scripted replays, not player averages.

### Part C, Tasks 17–26

| Task | What changed | Evidence |
| --- | --- | --- |
| 17 | First-hour harness: fixed `SEED`, console errors logged, loot tier counts, allow-list audited | `scripts/play-first-hour.cjs`, docs/first-hour.md |
| 18 | "Before <boss>" checklist (armour, ability, food/auto-eat) before the first attempt; Skip never blocks | `js/boss_checklist.js`, tests/boss-checklist.cjs |
| 19 | Rarity labels re-banded (0.1 / 0.02 / 0.005). Seed 7 hour: Common 99 > Uncommon 47 > Rare 43 > Epic 7. Drop chances unchanged; identical seeded item totals | tests/rarity-tiers.cjs, scripts/audit-rarity.cjs |
| 20 | Offline progression ceiling. Two-minute hero away 6 h: Hero 30 / Fishing 33 / 14,062 shrimp before, Hero 6 / Fishing 10 / 498 after; counter-fixture still reaches 33 | `js/offline_ceiling.js`, tests/offline-ceiling.cjs, docs/offline-ceiling.md |
| 21 | Live notes leave after 6 s, one at a time, at most three per burst, never over a fight | tests/live-notes.cjs |
| 22 | Patrol counter: already present; fixed freezing while the pointer rests on the card. 0→6 live at 1440 and 390 | tests/patrol-counter.cjs |
| 23 | "Available only" ON by default per shelf family until you own one; "N higher tiers hidden" line | tests/shop-available-default.cjs |
| 24 | Floating combat text on dark chips above the fighter; Now label wraps; no rail names cut | tests/readability-sweep.cjs |
| 25 | Welcome Back: Decide later for every waiting encounter; Continue always visible; toasts clear pop-up footers | tests/viewport-fit-return.cjs |
| 26 | "Something new" previews removed (a named perk or no clause; locked content still unnamed) | tests/next-preview.cjs |

### Part B

**Reward gap.** While a hero trains for a region boss, Home offers the region's existing challenge mini-bosses. A challenge needs its Combat level met and a battle forecast of at least 60% (50% in Saltmere, owner decision). Won challenges are claimed first.

Five-hour replays, seed 19:

| Kit | Longest gap, Scholarship to Old Tusk | Old Tusk | Barnacle / Saltmere challenges |
| --- | ---: | ---: | --- |
| Sword | 43½ min (was 82½) | 121 | Brinemaw 166½, Lanternjack 198, Barnacle 225½ |
| Bow | 43½ min | 139½ | Saltmere challenges 237 and 241½, Barnacle 262 |
| Staff | 61 min | 219½ | Crab Cull 227 |

Details are in docs/part-b-hours-3-to-5.md.

**Staff dead end.** A staff hero told to switch to a mallet sat on "Elemental Focus does nothing with this weapon" for 4½ hours. That step's button now swaps the ability (`abilswap`).

**Accessibility.** See docs/accessibility-audit.md. There is no overflow at 390 or 1280 × 720. Controls are now at least 24 CSS px. Remaining exceptions are listed there.

**Browser suite triage.** Ten suites failed. Six of them already failed on `f2ab3a7`, because Part B had moved recipe finds and unlocks into the bell, made Home compact and added the starter-weapon step. Those tests now assert the current behaviour. The triage also found real bugs, which are now fixed:

- the First Steps scene was lost if you read the reward slowly;
- Village Deliver and Complete threw before acting, so no restoration could be made from Village;
- the shop footer said "Choose an item" while an item was selected;
- the bell count was 10.5 px;
- "Accepted" appeared for a blocked main quest, whose Accept button is now disabled with its reason;
- bell rows for hatchings had no text;
- owned beasts were labelled "Your companion".

### Waiting on the owner

- An offline ceiling for skills without a content gate. The proposed formulas are in docs/offline-ceiling.md.
- Staff's 61-minute gap before Old Tusk.



## World events full-screen and in hindsight (Claude, 26 Nov 2026)

Owner request: "can these random events come up as a full-screen pop up. When idle or offline, these can be tasks people can come choose their action in hindsight". Branch `claude/world-events` (from `claude/part-b-c` at `864d209`).

- **Full-screen.** A world event that comes due while someone is playing opens in the existing away-encounter scene (`UI.DO.openevent` in js/player_feedback.js, now with `UI.eventArt` for the event's own picture: the event creature, the villager's portrait or the thing on offer, all code-drawn) and fills the window (`.world-moment`, css/world_events.css). The first choice is focused with `preventScroll`; Decide later (or Escape) closes it and the event waits. Work keeps running. If another pop-up or scene holds the screen, the event waits a minute rather than stacking.
- **Hindsight.** Waiting world events are `type:'world'` rows in `S.inbox`, beside the away encounters: Activity lists them ("Explore this encounter"), Home and Welcome Back count them ("N decisions waiting"), and they never expire. Idle (no input for 5 minutes) or a hidden tab: the event waits with a quiet bell line. Time away: `DQ.makeAwayEvents` also rolls world events with the same 30–60 minute spacing (nothing for under 30 minutes away, about one per 45 minutes), only after report catch-up, never in forecasts. At most three wait (`DQ.WORLD_CAP`); when full nothing is added and nothing is dropped. The small `#worldcard` now only shows an event under way (pill), its outcome and damaged buildings.
- **Saves.** Each waiting event keeps its `make()` data and, for fights, a copy of its creature, so choosing after a reload fights the same creature. Choices resolve through `DQ.resolveEvent` (plan.js now consults `DQ.inboxKinds` for other modules' rows), so the save is atomic and rolls back on failure. A fight or ore run under way is saved as `S.worldDoing` and resumes after a reload; a saved fight against an event creature without its event is not resumed. `DQ.saveChecks` (a new hook at the end of state.js validation) drops malformed world rows.
- **Decisions.** Fights from hindsight need you in the event's town (disabled with "Back in <town>"), because event creatures belong to a town and `startAct` enforces it. Choices that cannot be afforded show disabled with the reason ("Need 60 coins", "Need 3 cooked food"). The raid gained "Leave it to the watch", so every event keeps a free choice now that ignoring it no longer resolves it. The event creature had been built from hunting-ground animals since the 23 Nov tiers (a level-125 "Road bandits" in Willowbrook); `topCreature` now skips hunting animals, tower floors and event creatures.
- **Limits.** The idle threshold (5 minutes) and the cap (three) are my choices, not the owner's. Browser checks are not a human playtest; the scene was inspected at 1440 × 900 (light) and 390 × 844 (dark).
- **Tests.** `tests/world-events-hindsight.cjs` (new, preview server), `tests/world-life.cjs` (updated for the scene), `tests/regression.cjs` T2/T3 rewritten and T9/T10 added.

## Hunting and Beastmastery split (Claude, 26 Nov 2026)

Branch `claude/hunt-beasts` from `claude/part-b-c` (68eb716). Owner decisions: Hunting kills animals for their drops;
Beastmastery catches them alive to keep. "Capture replaces expeditions"; eggs become lucky finds from any skill or
fight; and one hunting ground with tier tabs, no towns ("even if this means reducing the monster count").

- **One ground** (`D.HUNT_GROUND`, js/hunt_tiers_data.js; page in js/hunt_stalk.js): 50 animals, ten per tier, each
  on its own Hunting level two apart (1, 2, 4 … 98). Classic animals at the bottom (chicken, rabbit, pheasant, sheep,
  cow, boar, crab, thimblefox, red deer, belladonna hare), griffin, sky stag, moon hare, star stag, eclipse roc and
  celestial unicorn at the top. Every quest animal is on it. Levels of shown animals were moved onto the even ladder
  (e.g. sheep 4→6, cow 7→8, boar 8→10, crab 10→12); ids, drops and kills are unchanged. The other 150 animals stay in
  the data and the per-town `<town>:hunt` areas (fieldwork materials and the pre-Hunting quest fights use them) but
  are not listed as quarry. A save hunting one of them stops on load with a log line; an active quest can still send
  you after one.
- **Listings follow the ground** (`DQ.animalListed`): field guide has one "Hunting ground" topic and no animals in town
  topics; the museum's creature wing and the Beast Master achievement count only animals you can still meet (or have
  caught); the atlas counts fights per town plus a Hunting ground row; item sources skip animals off the ground.
  Eight older animals on the ground got field-guide notes for the first time.
- **Capture** (js/beast_capture.js, Beastmastery → Capture tab, css/beasts.css): see docs/beastmastery.md, "Captures
  and lucky eggs", for the numbers. A Captures field-guide topic counts successes.
- **Expeditions retired**; one already out still comes back once. The ranch's shed card became a Capture card.
- **Lucky eggs**: 1 in 2,000 actions, 1 in 500 victories or catches, from the former Trapper beasts you qualify for.
- **Offline ceiling**: Hunting is capped by the top ground animal (98) rather than regions, so in practice it is
  uncapped while away; Beastmastery stays uncapped. Both are for the owner to revisit (docs/offline-ceiling.md).
- Not changed: js/world_events.js (another agent's file) still picks a town's highest-level creature for some events,
  which can be an animal now off the ground; tests/combat-hunting-qa.cjs already failed on `claude/part-b-c` before
  this work (its fresh-hero opening) and was not repaired here.

## One animation clock, a cheaper snapper and page turns (Claude, 27 Nov 2026)

Branch `claude/smooth-motion`. Owner: "smoother and higher FPS animations, more logical flow". Numbers and method in
docs/motion-performance.md.

- **One clock** (`DQ.frame`, end of js/util.js): one requestAnimationFrame loop; subscribers get `(dt, now)` (dt in
  seconds, capped at 0.1), return false to stop, stop while the tab is hidden and get dt 0 on return (no catch-up).
  On it now: progress bars (`UI.frame`), the strike beat (strike_sync.js), town life and walkers (only their loop line
  changed), particles (fx.js), title fireflies (boot.js), coin roll-up (finish.js), quest-reveal counts
  (quest_claim.js), blueprint blocks (quest_pictures.js), the Bought label (purchase_feedback.js), the map journey
  (ui_pages.js). One-shot "next frame" calls stay plain rAF.
- **Snapper** (pixel_runtime.js): a MutationObserver hands only sprites in added subtrees or with a changed src/class
  to a ResizeObserver, which reports them after the browser's own layout in the same frame (no forced layout, snapped
  before paint). Sprites with no size yet (hidden panels) stay observed and snap when shown; late-loading pictures are
  observed again on load; a resize re-observes everything. `DQ.snapStats()` counts batches and sprites measured;
  `DQ.snapPixels(root)` still measures a whole subtree at once.
- **Strike beat** no longer runs `document.querySelector('#view .activity-stage.working')` every frame (it was the
  largest per-frame cost in a fight); it reads a live `getElementsByClassName` list and only when the task has a beat.
- **Paint-free loops**: weather drops move by transform (cqh/cqw of the `.weather` box, same paths) instead of
  top/left/bottom; the progress-bar light is a translated pseudo-element instead of a background-position loop; the
  selected card's and training rail row's breathing shadows were removed (the shape layer's !important shadow already
  hid both, so they only cost a style pass a frame).
- **Page turns** (finish.js + "page turns" in css/style.css): top menu, page tabs, rail and route chips
  (`go`, `hub`, `route`, `routeback`, `openquest`, `openproject`, `nowactivity`) start a View Transition of `#view`
  only (old page out 170 ms, new in 210 ms, direction from the menu order); the click is replayed inside the
  transition so state and DOM still change together. Off without the API, under calm/reduced motion, and in automated
  browsers unless `localStorage['idlewick.transitions'] = '1'`.
- **Tests**: `tests/motion-clock.cjs` (new). `scripts/measure-motion.cjs` records the numbers.

## Feel: presses, flights, XP flow, quill pointer, empty pages, hold to confirm (Claude, 27 Nov 2026)

Branch `claude/ui-feel`. Owner: "I love the subtle things that make games feel more polished ... Let's do all 15" (items
1-4, 14 and 15 here; the rest on other branches). Presentation only, in `js/ui_feel.js` unless noted.

- **Press**: `.lw-press` while a pointer, Enter or Space holds a control (1px sink, `--act-press` shadow), `.lw-release`
  springs back (`--press-spring`); a 6px drag, a scroll or pointercancel lets go. The old `:active` scale is neutralised
  in the shape layer (css/shape.css, "Buttons that press").
- **Flights**: `DQ.grant` is wrapped to collect what one work action yields (closed by a microtask; the action's
  `workcycle` event reads it); the main output flies from `.scene-target` to `.packchip` (phones `.h-hero`), 0.6 s gap,
  bursts merge into the next flight (`DQ.flyToPack`). `DQ.feel` counts flights, flows and holds for tests.
- **XP flow**: engine.js `floatXp` and the fight's XP float call `DQ.flowXp(sk, amount, from)`; when it returns false
  (calm, sim, forecast, a pop-up, no visible rail row) the old float shows. `UI.B.xpbar` holds the rail bars of a skill
  while its XP is in the air.
- **Quill pointer**: `DQ.cursorArt` (js/pixel_feel.js) draws the quill and hand; `UI.applyCursor` sets `--cur-quill` /
  `--cur-hand` on the root (image-set 1x/2x, hotspots from `DQ.CURSOR_HOT`) and rewrites the game's own
  `cursor:pointer/default` rules to read them; fine pointers only; `settings.quillCursor`.
- **Empty pages**: `UI.emptyState` (ui_core.js) with 12 pictures in js/pixel_feel.js (`DQ.EMPTY_ART`): bank, backpack,
  filters, shop sell list, quest tabs (the Current tab's empty text read "undefined" before), achievements, workers,
  Activity's decisions, journal, discoveries, activity log, people, queue, recipes, backups, the bell, combat food.
- **Hold to confirm**: buttons whose action is buy/sell/buyupgrade/localbuy/rarebuy/buycommission and whose
  `UI.money` price passes `DQ.bigSpend` get `data-hold`, `.hold-confirm` and `aria-describedby="lw-hold-hint"`; a
  capture click listener blocks their plain clicks; a completed hold dispatches the click. The Max label shortens
  five-figure counts (Max ×15k) so it no longer clips.
- **Tests**: `tests/ui-feel.cjs` (new); `tests/shape-rule.cjs` treats the hand cursor as `pointer`.

## Pixel rebuild: dark only, pixel frames, pixel lettering, darker scenery (Claude, 28 Nov 2026)

Owner asked for the dark theme only, then a rebuild from their reference pixel GUIs ("focus on this having a darker
theme than now"). They chose bevelled frames, pixel lettering everywhere on desktop with labels only on phones, and towns
seen from above with work and combat side-on; later, capital pixel lettering in more places and, for sentences, Tiny5
or VT323.

- **Dark only**: css/light.css and every light rule are gone; `DQ.applyTheme()` always sets `data-theme="dark"` and
  drops any saved `settings.theme`. The theme control and the L shortcut are removed.
- **Skin**: the "Pixel frames (owner, 28 Nov 2026)" section at the end of css/hearthside.css holds the tokens (ground
  #0b0c10, wood panels #2b2019, brass #d9a441, bevel shadows, corner pins, 3px controls / 4px panels). Panels are framed
  wood with pins; a panel inside a panel is a sunk well; the main action is a green bevel; bars are troughs with brass
  end caps; the page you are on is a brass button. css/shape.css carries the selected and bevel rules;
  tests/shape-rule.cjs checks bevels instead of the old "no lines" rule.
- **Lettering** (js/lettering.js): Pixel (default) = Silkscreen labels and headings + Vollkorn for every sentence and count (28 Nov: Tiny5 and the Silkscreen 0 / 5 were hard to read); Terminal =
  Silkscreen + VT323; Classic = Cinzel + Alegreya Sans; the older presets remain.
  Fonts are local woff2 (OFL). Silkscreen is wider, so the rail is 212px, catalogue gaps 8px, and a set of phone rules
  wrap tabs and button rows rather than shrink anything.
- **Sprites and towns** (helper branches merged): js/pixel_bosses.js redraws the bosses at 64 × 64; the engine restyles
  creatures, items and folk portraits in the chibi outlined style; js/town_scene.js draws the towns top-down at dusk;
  towns.js keeps only the side-on districts.
- **Darker scenery**: `A.dusk` (pixelart.js) grades districts, skill backdrops and combat area scenes (gamma 1.45, 80%
  value, 10% night ink). Heroes, targets and creatures are not graded so they stay the brightest thing on the stage. The
  idle Where to fight window covers the stage on an opaque fill (no scenery edge round it).

Limits: mini-bosses and tower bosses are 2× scale-ups of their earlier sprites, not redrawn; items were restyled by the
engine rather than one by one; Pyrrhax and the Hollow King are the weakest boss drawings; the town-life night tint test
threshold was loosened for the darker towns. Browser checks and the full suite are evidence, not playtests.

## The opening, redone as a living scene (Claude, 28 Nov 2026)

Branch `claude/opening-redo`. Owner: "does this whole redo bring in the opening scene too? Also, this needs a complete
redo if not - it's not particularly immersive - use the new interactive characters, motions etc to make the opening
scene far more immersive". The old opening (still town pictures with a slow pan and captions) is replaced.

- **Beats** (`js/intro.js`, `BEATS`; times if you only watch): noon 12.5 s (Willowbrook from above as it was, nine
  walkers, the bell close up in a framed window, three strokes of the church bell, everyone stops and turns to it, rings
  of sound from the belfry, a villager's bubble); night 14 s (dusk to night, the walkers go home, a hooded shape takes
  the bell, dawn, the rope); empty 11.5 s (three quick days, rain on the second, five people leave with bundles and pans,
  one says so; the town turns to its ruined look in the dark); lodging 9.5 s (the hearth room with the hero standing in
  it, a knock, the letter under the door, "Open Wren's letter"); letter 16 s (seal cracks, parchment, Wren's portrait,
  the hero's name, a line at a time); road about 15 s (side-on parallax, walk cycle, footsteps, the signpost; hold to
  walk three times faster); home (the hero walks in to the broken well, Wren waves, then the conversation screen moves
  on by itself, about 30 s with the reply); title (the view pulls back to a whole-number smaller scale; Begin). About two
  minutes in all; a click/Space/Enter hurries to the beat's next line or the next beat.
- **Systems reused, not copied**: `A.sceneFor` draws Willowbrook restored (the past) and as it is, with a new
  `extras.skip` so the opening draws the belfry at the bell site itself; `DQ.townWalkersMount` (town_walkers.js) walks
  the opening's cast with new walker fields (goal, face, hold, leave, carry bundle/pan/bell, pose, hidden);
  `DQ.townLifeMount` (town_life.js) lays smoke, animals, weather and the hour's light with the opening's own clock;
  `DQ.hearthRoomUrl` / `DQ.hearthLightsDraw` (hearth.js) lend the room and its fire; `.fig-stage .fig-img` gives the
  hero personality.js's breathing, blinks and a forced yawn; `.letter-paper` and `DQ.folkPortrait` from the letters;
  `DQ.openStory(id, { onDone, auto, cls })` (story.js) opens the real conversation screen and can move on by itself (an
  unanswered reply closes as Decide later, never chosen for the player); `DQ.heroWalkUrl` (pixel_runtime.js) and a
  four-frame `walk` stride with the weapon slung on the back in `heroSide` (pixelart.js); `DQ.townTint`, `DQ.season`;
  `DQ.storyBell` / `DQ.storyKnock` play the town-bell voices (BELL.church, BELL.knock) on the effects bus;
  `DQ.musicDim` thins the music while the town empties, with the title theme for the night beats.
- **New art** (`js/opening_art.js`): the belfry close up (64 x 64, five swing angles, the bronze lit in its own frame,
  the rope-only state), the belfry from above built from the town's own bell-frame site piece, the road's four seamless
  layers (320 x 180, dusk-graded, season on the verge), the signpost, Wren's envelope small and large and the seal halves.
- **Rules kept**: whole-number scales throughout (scenes cover the screen and are cropped; the test measures every
  canvas and picture); motion on `DQ.frame` plus transforms/opacity; nothing moves under calm/reduced motion (still
  frames, the cast drawn standing); sound only after the creation click (the AudioContext is running by then); the
  conversation hushes through `D.HUSH` as every pop-up does; the opening grants nothing (the test compares coins, pack,
  bank, gear, XP, quests and projects before and after); `DQ.playIntro`, `DQ.introWanted`, `DQ.introSeen`, the Journal
  replay and `S.seen.intro` unchanged. Test hooks: `DQ.introState()`, `DQ.introJump(id)`.
- **Tests**: `tests/intro.cjs` rewritten for the new opening (every beat in order, Skip after the first input, the reply
  in `S.choices`, the walk cycle and hold-to-hurry, hush, whole-number scales, nothing granted, still frames under reduced
  motion, Escape on replay); `tests/opening-routes-ui.cjs` checks a played and skipped opening leaves the hero where the
  routes start.
- **Review fixes (same day)**:
  - *Frame rate*: the town is one canvas on screen at 640 x 360, scaled to a whole number. The scene is lit once into a
    cached layer (the hour's tint, the opening's deeper night, the low sun's glow) and relit only when the light changes;
    each frame copies the cache and draws only what moves (town life's smoke, animals and weather, the belfry and its
    rings, the walkers, shaded where they stand after dark), then the lit windows. town_walkers and town_life still run
    their own layers, at 1x and out of sight (`.op-stack`, display none). The game under the opening is not painted while
    it plays (`html.op-playing #app`). Headless Chromium, ms per frame over 5 s, before and after, same machine and
    load: 1920 x 1080 noon 69.5 -> 17.5, night 81.2 -> 17.2; 1280 x 720 noon 27.2 -> 16.8, night 30.8 -> 16.7;
    390 x 844 noon 16.7 -> 16.7, night 16.8 -> 16.7 (scratch script perf3.cjs, not in the repo). A bare canvas page
    redrawn every frame measures 16.7 there.
  - *Framing*: the wide shot (smallest whole scale that covers the screen) establishes; the close shot (twice that: 6x
    at 1920, 4x on phones) frames the belfry for the bell and the theft and the square for the meeting with Wren.
    Changes of framing are cuts through a 0.22 s dip, never zooms. Five townsfolk stand about the belfry when it rings;
    the thief is plum and soot with yellow eyes.
  - *Conversation*: the camera puts the well and the two of them in the upper third, and the panel stays low (replies in
    one row on desktop; one column with a small face row on phones), so Wren and the hero stay in view while it is
    open, in the talk and in the reply (checked at 1920 x 1080, 1280 x 720, 390 x 844 and 375 x 667). They meet at
    x 322 / 346, clear of the lamp post.
  - *Lodging*: the letter stops on the boards by the wall, under the bookshelf and above the bottom edge; the button
    sits beside it (above it on phones), off the rug and the cat; phones frame the door side of the room. The autumn gourd
    by the hearth is gone from the room (Home too), where it sat at the hero's feet.
  - *Belfry close-up*: dressed stone in courses with staggered joints and lichen, a twisted rope down to the floor, and a
    pigeon on the roof that flaps off at the first stroke (`A.openingPigeon`) and is back by dawn.
- **Limits**: the frame numbers are headless Chromium (software rendering), not real hardware. The townsfolk are still
  the town's 12 px chibis (72 px tall at 6x). Browser checks are evidence, not playtests.


## Plain wording, one type scale and the polish audit (Claude, 30 Nov 2026)
- **Wording** (owner: "'chance of finding a rare x2' makes more sense"): every effect line says what it does. Perks
  (`DQ.perkText`, skill_perks.js) read "Chance of a double catch +1%" (each skill's own noun), "Chance to repeat an
  action +0.5%", "Damage taken −0.2%", "XP in every skill +0.5%"; the flourish chip reads "✦ 2.5% chance to repeat" on
  its own line; methods, weather tips ("Fish bite best at dusk. At dusk: …. It is day now."), museum wings ("Every task
  1% faster"), field-guide steps, beast bonuses, pens and bait follow suit; depth unlock lines start with a capital.
- **"Next" previews** (`UI.unlockBrief`, shell.js): one line, the new mechanic or method first ("New method:
  Distilling · +1 more"), the whole list in the tooltip; the skill page's and activity caption's Next hint is two
  deliberate lines (label, then what it brings).
- **One type scale** (`css/type.css`, AGENTS.md section 2): thirteen `--fs-*` tokens by text category; every literal px
  size in css/ was snapped to its nearest step (tag 13 … title 76); old `--t-*` tokens alias the new ones;
  `tests/type-scale.cjs` checks the stylesheets and the sizes each page really draws at 1920 and 390. Raised 5 Dec
  2026 for legibility (tag 14, meta 15, label 16, body 17, new ctl 18): Jersey 15 stays on every control and heading
  but never under 18px, the small labels inside and outside controls are Alegreya Sans (css/shape.css, Legible
  lettering; the small tokens are registered without inheritance so a control raises only its own), and Interface
  size gains Largest (130%).
- **Polish audit** (owner: "a huge audit of every page, interaction, click and piece of text"): every page and tab at
  3840 × 2160, 2560 × 1080, 1920 × 1080, 1600 × 900, 1440 × 900, 1366 × 768, 1280 × 720, 1024 × 768, 768 × 1024 and
  430/390/360 phones, checked for page scroll, spills, clips, cut labels, wrapped labels, things off the edge, icons
  escaping their box and pixel art at fractional scales, plus pop-ups by eye. Fixed: top-bar labels cut under 1600 wide;
  "Where to fight" cut at 1024; the third ability slot below the window at 1080 (the technique now sits on the heading
  under 1180 tall); an empty Next boss panel (now names the next boss); Magic squeezed on 768 tablets; a see-through
  phone item sheet; "1235k" coin needs (now 1.23M); lowercase "upgrades" on the phone shop; quest-giver portraits at
  1.5×. Remaining findings are sentences wrapping in narrow phone columns (allowed) and the hero's level badge sitting
  on its portrait's corner by design. Rerun the sweep with `scripts/audit-polish.cjs W H` (evidence, not a gate); the
  gates are `type-scale`, `ui-fit` and `scripts/audit-overflow.cjs`.

## Skill depth: systems open one at a time; a 5-minute order swap (Claude, 13 Dec 2026)

Owner, review group 22 C7. `js/depth_stages.js` (loaded after js/depth_make.js) stages each skill's systems (its `sys`
and signature steps, `D.DEPTH_SYSTEMS`): a system's level is unchanged, but it opens only once the one before it in
that skill has been used once (`S.depth.used[id]`, `DQ.depthSysState`: locked / next / open / used). It wraps
`DQ.depthSys` (so pots, notoriety, cross-breeding and lines follow it), `DQ.recipeGate` (travel meals wait for herb
seasoning) and the real actions that count as a first use (`DQ.depthCycle` for bait, long goals, lifts and recipes;
`DQ.potSet`, `DQ.depthCompost`, `UI.DO.depthseason`, `DQ.harvest`, `DQ.collect`, `DQ.bonus` for a worn jewellery set).
An open, unused system's guide (`UI.depthGuideHtml`, in `UI.depthBlock`'s notes) names it, quotes the skill's giver
(`D.DEPTH_GUIDES`) and names the system waiting on it; using it raises a `sysopen:<skill>:<id>` unlock moment (fx.js
tier row, inferActions, `o.line` in js/new_moment.js), and a level that reaches an open system carries the same line.
Old saves are seeded on load (`DQ.depthSeedUsed`). The cooking "Pack a travel meal" lead waits until travel meals have
been used, so it never points at a closed recipe. Orders: `D.DEPTH_ORDER_WAIT` is 5 minutes (was 20) and the order row
shows "Swaps every 5 min · 4m" in place of the swap button while it waits; order rows wrap in narrow columns.
Tests: `tests/depth-stages.cjs` (new), `tests/depth.cjs` (swap at 4 and 5 minutes), `tests/depth-2a.cjs` (its hero has
used the earlier systems).

## Skill depth stage 2, batch 1: the gathering skills' own systems (Claude, 30 Nov 2026)

- `js/depth_gather.js` (loaded after `js/depth.js`) builds Fishing, Woodcutting, Mining, Thieving and Farming's own
  systems behind steps stage 1 already named; `js/depth.js` gained the hooks (`sys` on a step, `DQ.depthSys`,
  `DQ.depthDblExtra`/`DQ.depthRareExtra`, `DQ.depthGradeAdd`/`DQ.depthGradeBonus`, `DQ.depthAddRecipe`,
  `DQ.depthAddCropSpot`). docs/skill-depth.md lists every system and its numbers.
- Saved: `S.depth.grade`, `bait`, `baitKnown`, `pots`, `long`, `noto` (the old `heist` fields are dropped on load since 11 Dec 2026); livestock keep
  `dpGen`, `dpTrait`, `dpCol`, `dpFeed` on the animal. All checked on load (`DQ.saveChecks`).
- Fishing's live-bait method is gone (the bait each fish prefers replaces it); an old save choosing it falls back to
  the usual way.
- Evidence: `tests/depth-2a.cjs`; `node scripts/sim-economy.cjs 24` now loads the new file and is unchanged (its hero
  gathers with the usual method and never steals, so it does not reach heists or pots; their sizes are
  argued in the batch's report). Not a human playtest.



## Skill depth, Stage 2 making batch (30 November 2026)

Added travel meals, shared-heat steel casting, matching gem jewellery, a rowboat refit and Goodtrail decoction.
See [skill-depth.md](docs/skill-depth.md) for gates and effects. Keep the existing all-skill ladder rollout.
Weather and hour may affect gameplay, seasons remain visual, and unattended spot events resolve automatically.
The owner approved folding small +1% perks into steps while retaining meaningful rewards every five levels.
This batch retains current perk rates until those replacements are ready and measured. The eleven Muse gameplay
decisions are implemented below. The separate Wren opening is documented in the next section.

## Approved Muse implementation, 30 November 2026

The eleven agreed directions are implemented in the muse_*.js modules and integrated with the existing engine,
quest journal, Hunting, Field Guide, world inbox and town scenes. See docs/muse-implementation.md for entry points,
exact thresholds and balance choices. The former regional offline ceiling is retired by the owner's explicit
decision. The 24-hour allowance, normal supplies, queues and combat retreats still apply. Existing accepted
First Steps and side stories preserve their objectives. New opening routes teach basic Cooking at acceptance.
## New Game opens with Wren’s letter (1 December 2026)

New Game uses a short silhouette turn and Wren’s actual letter before opening the hero draft. Skip scene shows the
letter immediately. The reply puts name, hair, tunic and starting weapon in the sentences. Skin and face sit beside
the live portrait. Rereading retains the draft. Send reply uses the existing confirmation and backup for an existing
hero. An unsuccessful backup or save keeps the player in the reply and shows the error there.

After sending, the live opening starts on the road home. Wren’s scene at the well waits for a reply or Decide later.
It then opens Willowbrook directly. The full opening remains in the Journal. The new flow does not change starter
supplies, First Steps, or the save format. Story Scenes off shows a still letter and skips the journey.
See `tests/starter-choice-ui.cjs` and `tests/intro.cjs`.


## Sites hosting (owner request, 30 November 2026)

Reuse the existing owner-private Idlewick Site, preserving its URL and audience. GitHub main remains canonical.
`.openai/hosting.json` stores the Site identity, and `scripts/package-site.py` prepares its static mirror with the
source commit recorded. See docs/sites-hosting.md for publishing. Hosting does not provide cloud-save sync.

## Skill first visits and the Saltmere preparation gap (1 December 2026)

- Jersey 15 is the green action-button face. Use its larger label size on the skill rail and live preparation choices. Reading text and numeric figures use Alegreya Sans. Preparation belongs beside the activity action, with records and conditions above the catalogue. See `css/hearthside.css` and `UI.activityPreparation` in `js/depth.js`.
- Bread paste opens at Cooking 3 and can be used from Fishing 1. Fishing 10 adds the other bait types. Plain and pepper are available on the first dish, with herbs at Cooking 10. Crops can benefit from one layer of compost immediately and three from Farming 10. Thieving teaches switching marks from the first job; Thieving 10 adds the exact alertness count. Ordinary work is still valid without these preparations.
- `js/skill_first_steps.js` adds context-specific links to the current recipe, project or field entry. Scholarship offers two affordable Tier I studies: Goblin Counter Sketches reveals the encountered goblin's weakness and Pond Provisions teaches an early Angler’s Lunch recipe. Finished surveys point to their observation task. The ranch offers a direct choice to take a beast along or return it to its pen for production.
- Saltmere's optional Supper for the Watch opens after the jetty quest and smokehouse restoration. Cook six shrimp for the watch to earn two existing Watchman's Suppers. Home offers it during a long training stretch. The story uses the normal quest journal and grants no new power outside the existing meal. Reed Inlet offers a shallow rig or a slower cloth-oriented cargo hold, saved in the existing choices field. Both use ordinary sailing completion and chart gates. No core XP curve, encounter stats, campaign gate or offline cap changed.
- `tests/skill-first-steps.cjs` covers preparation routing, the chosen font, early mechanics, studies, Saltmere rewards and cargo. The larger follow-on projects in the review, such as new champion encounters and advanced companion jobs, remain separate from these first-visit changes.

### Readability and Magic follow-up (1 December 2026)

- The activity XP, time and repeat lines in the owner's screenshot now use Jersey 15. Use that interface face for compact status text and keep Alegreya Sans for longer reading.
- Farm timers use dark ink on the crop card and the full-width Auto-replant switch has a programmatic state. Missing recipe ingredients use dark warning ink on parchment. Training cards use explicit labels and reserve separate space for their level, paired skill and XP bar.
- The full-page Field Guide keeps its footer buttons visible while the notes scroll. Magic uses one compact header for Spellbook, Runes and Alchemy. The spell, rune batch or transmutation you choose stays beside its action, and spell readiness states how many casts the current rune supply supports. On short desktops the work illustration yields space to the action.
- Scholarship's first studies lead the existing catalogue on phones. The Saltmere side story uses the shared spoken treatment and is counted by the quest journal test.
- Five-hour replay (Sword start, kitchen route, seed 19, no grants): prior build `d120c14` went 78 simulated minutes from the smokehouse to the next quest reward. The skill-choice build `a171a32` restored it at 158.5 minutes, completed Supper for the Watch at 185 and claimed Mooring Fees at 234. That stretch's longest gap fell to 49 minutes. Barnacle remained undefeated at the cut-off. The time excludes reading and menu decisions.

## Play feedback, 1 December 2026

Town opens Town projects even after visiting the Shop. Backpack is labelled in the HUD and available on phones.
Use the same 64 × 64 fish source in the Fishing scene, catalogue and Field Guide. The combat hero now uses the
detailed body and equipment rig. The bow nocks, draws, holds and releases before the flight; the motion renderer
owns the death hold, and the older flash is a fallback. The changes affect presentation. Damage, experience,
task duration and rewards use the existing engine. Short laptop layouts reserve visible Runes animation while
work is running. Seasoning uses drawn salt, chilli and herb icons; skill methods have activity-specific symbols.
See `tests/play-feedback-ui.cjs`.

## Combat rework, step 1 of 8 (4 December, merged)

One Attack number (base hit, +1 a level, raised by all damage), every weapon kind equal per tier, arrows and runes a
bonus, one spell cast on its own timer with any weapon, creature health rescaled (`D.rescaleFoes`), old saves start
Attack at their best style. Mossbarrow's ordinary creatures teach twice as fast (`D.TRAIN_PACE`): the scripted opening
(`KITS=sword MIN=120 node scripts/review-opening.cjs`) trains 24 minutes for Old Tusk instead of 45 and beats it at
minute 75 instead of 104. Boss odds before and after are in docs/combat-balance.md. A retreat now names the most
useful change, as a defeat does. Next: step 2 (Defence and Health as attributes, automatic Second wind), then 3 to 8
as listed under "Decisions and order, 4 December afternoon".

## Combat rework, step 2 of 8 (4 December)

Defence and Health are attributes: no stance, rail tile or page; every fight trains them (`D.ATTR_XP`). Second wind is
automatic from Health 20 (`D.SECOND_WIND`, `S.stats.rallies`). Old saves: a Defensive stance becomes the weapon's own,
and Second Wind leaves its ability slot. The Combat page's fighter panel shows the weapon skill and Combat level, then
Attack, Defence and Health. Next: step 3, the spell slot and the board (weapon, spell, three abilities, pace; Auto).

## Combat rework, step 3 of 8 (4 December)

The board (`js/combat_board.js`): spell slot with any weapon (`UI.DO.spellpick`), fight pace (`settings.fightPace`),
Auto (`settings.boardAuto`, default on; `DQ.autoBoard` runs inside `startAct`, so forecasts use it too). The old
tactics pop-up is the board sheet. Next: step 4, Athleticism (rail skill, three-course gauntlet: speed, dodge,
recovery; best times; outside Combat level).

## Ability triggers and the Opening Move (13 December)

`js/ability_triggers.js` (loaded after `js/combat_board.js`; also in `scripts/sim-bosses.cjs`) owns `DQ.burstReady`,
`DQ.answerNow`, `DQ.opensWith`, `DQ.abilTrig`, `DQ.openMove`, `DQ.trigOptions` and `DQ.TRIG_T` (`hold` 2 charges,
`stagger` 0.5, callout `show` 2.2 s). Saved in `settings.abilTrig` ({ abilityId: trigger }) and `settings.openMove`;
loadouts capture both. The engine (`js/engine.js` `combatRound`/`monsterAttack`) asks `OA(id)` (slotted or opening),
gates Shield Bash and Arcane Ward through `DQ.answerNow`, and a staggered special (`f.stagger`, set by a burst on the
wind-up) takes half and leaves no freeze or hex. The board sheet (modal and the journal's Tactics tab) lists a trigger
row per slotted ability (`UI.trigRows`) and the Opening Move. The callout is `.cw-plan` on `.encounter-arena`, fed by
the `abilplan` event. Evidence: `HAND=1 node scripts/sim-bosses.cjs` (docs/combat-balance.md). Limits: simulations,
not playtests; the hand-set board in the sim is one sensible board (Auto's abilities, bursts on the wind-up, Power
Strike to open), not the best possible one.

## Combat rework, step 4 of 8 (4 December)

Athleticism (`js/athletics_data.js`, `js/athletics.js`): a rail skill opened at Combat 5, outside Combat level. Three
courses of six stations (Athleticism 1, 15, 30, 45, 60, 80; activity kind `course`, ids like `speed:1`): the Bags
(`SPEC.jab`) build Speed, the Pendulum (`SPEC.duck`) builds Dodge, the Haul (`SPEC.lift`) builds Recovery. Saved state
is `S.ath = { xp: { speed, dodge, recovery }, best: {} }`; each stat is a level of its tally on the skills' curve. Speed
takes 0.1% a level above 1 off the time between attacks (`DQ.athMult('speed')`, a factor in `DQ.combatInterval`, so the
fight's action length, time away, forecasts and the stage all follow it; `DQ.combatSpeedText` names it) and Dodge is a
0.3% a level chance that a boss's, mini-boss's or tower boss's special lands as an ordinary blow (`DQ.athShrug`, rolled
with the game's dice in `monsterAttack` after Shield Bash and Arcane Ward have had their say; a "Shrugged off" label
rides on the blow; no roll at Dodge 1). Neither touches accuracy or the defence roll any more (13 Dec 2026, from
docs/redundancy-matrix.md);
Recovery takes 0.8% a level off the rest after a defeat (`DQ.defeatRest`, read in `die()`), so Recovery 99 rests 65
seconds. Laps roll a time around the station's par with the game's dice, never in a forecast; the best is kept per
station. Cross-training at Athleticism 5 sends a tenth of each lap to the lowest stat. Perks every five levels (Light
feet, Deep lungs), ten depth steps (all things the gauntlet already opens), an eight-milestone ladder, a field-guide
page per course, a workshop rank (Lap slate), a yard district and its work-scene marks and life. No mastery guild yet.
The boss sims load Athleticism only with `ATH=<level>` (all three stats at that level), so a plain hero is unchanged;
docs/combat-balance.md has the gate figures at Athleticism 30 and 60. `tests/athletics.cjs`. Next: step 5.

## Combat rework, steps 5 and 7 of 8 (4 December)

- **Step 7, seven more legends** (`js/legends_seven.js`, `tests/legends-seven.cjs`): Scholarship, Beastmastery, Melee,
  Ranged, Magic, Athleticism (registered only when that skill exists) and one shared by Defence and Health. From level 80
  each finished action is 1 in 2,000, guaranteed by 2,500; the count is a chip on the skill's page (the old fighter's
  shows on Melee, Ranged and Magic). No lead quests. They are `D.DEPTH_RARE` legends, so art, museum entry and donate
  button come from js/depth.js. Count saved in `S.depth.legendCount`.
- **Step 5, the three ladders** (`js/combat_trials.js`, `tests/combat-trials.cjs`): Duelling circuit (Melee tab),
  Shooting match (Ranged tab), Examination (Magic tab). Five ranks at skill 20/40/60/75/90; a go is twelve tries from
  `Q.pstats` against a fighter of the rank's level (`oppAcc`, `oppDef`), odds shown exactly (`Q.trialOdds`). Entry costs
  20 warm-ups (`Q.trialWarm`: drill or alchemy cast 1, fight won 4). First win: a quarter of that level's XP; ranks 2
  and 4 teach `D.TRIAL_ABIL` abilities (engine hooks beside Executioner in js/engine.js; `Q.abilUnlocked` reads the
  rank). Boss sims are unchanged (no sim hero holds a rank). What it can't tell you: whether the warm-up count feels
  right in play; that needs a human.

## Quest rewrite, stage 1 of 3 (4 December)

`js/quest_tiers.js` sorts the base quests (15 Story / 24 Working / 25 Errands; The Stillroom Shelf, Granny Bramble's Herbalism-gap errand, joined 13 Dec 2026), halves nothing itself (errand targets
are halved in `js/data.js`), adds the town material to 30 rewards and declares `rtype` on every quest; generators
(guilds, legends, study leads, mini-bosses) declare their own. `scripts/package-game.py` now needs Node: it builds a
candidate, runs `scripts/check-quest-rewards.cjs` on it and only then replaces `Play Idlewick.html`.
`tests/quest-tiers.cjs`. Next: stage 2 (Working quests: twist, two-reward choice that can wait in the inbox, 60 s
auto-pick mid-quest), stage 3 (Story, town closers' lasting rewards, Questmaster, The Wick at Rest), quest pictures with
each stage (docs/quest-pictures.md).

## Quest rewrite, stage 2 of 3 (4 December)

`js/quest_choices.js`: `D.QUEST_TWISTS` (24; 'alt' swaps one objective through a getter on `q.obj`, 'who' changes
`DQ.questThanks`), state on the quest record (`S.q[id].tw = { at, pick }`), settled by `DQ.questTwistSettle` (called
from `DQ.qev`, `startQuest`, the 'quests' event and the Quests page) after `D.QUEST_TWIST_MS` of `S.gameTime`.
Reward choice: `DQ.questChoice(q)` builds the two from the quest's old reward; `DQ.claimQuest` marks `owed`, the engine
pays nothing, an inbox row of type `questpay` pays through `DQ.inboxKinds.questpay`; `js/quest_claim.js` offers the
two on the hand-in card (`UI.DO.qpay`). Next: stage 3.

## Quest rewrite, stage 3 of 3 (4 December)

`js/quest_story.js`: closers' objectives, blurbs and thanks (`CLOSERS`), `DQ.objProg` learns `restored` and `host`,
`DQ.hostVisitor` (atomic), `D.QUEST_LASTING` with `grant()` on hand-in and a save check that makes recipes and the lamp
good for older heroes and restarts a closer in progress, quest titles (`quest:` prefix on `DQ.setTitle`/`heroTitle`),
`DQ.questFittings` (read by js/hearth.js for the shelf), `DQ.questmaster()`, the three `wick_*` quests, Story `who`
twists through `DQ.questTwistAdd`. The secret-recipe rows for the two taught recipes are in js/secret_recipes.js
(`quest:` source). What it can't tell you: whether the closers' restoration counts and meals feel right at their
levels; that needs play.

## Play notes 3 and Muse's never-built items (4 December)

- **Quests take any style** and the three ladders have a story each (`js/ladder_stories.js`, `tests/ladder-stories.cjs`):
  givers Corwen, Sibbie and Pell, one quest per ladder (20 warm-ups, one won go), a line of story per rank won.
- **Spot events are chosen** (`js/depth.js`, `tests/spot-events.cjs`): Take it, Risk it (half the time triple, half
  nothing) or Leave it (skill XP); 60 s then it takes itself; a pity count makes one certain by 800 actions.
- **First Steps gifts** (`js/first_steps_gifts.js`, `tests/first-steps-gifts.cjs`): Mabel's apron (+5% Cooking XP) and
  her stew recipe, or Wren's axe (+5% Woodcutting speed); the other is offered at Mossbarrow for 2,500 coins.
- **The activity digest is gone** (`js/fx.js`): notes show as they happen; the bell keeps them.
- **Town second key** (`js/town_second_key.js`, `tests/town-second-key.cjs`): a Grand opening (15,000 coins and the
  town's materials) opens a town without its boss; boss-gated main quests still need the boss.
- **Capture trust loop** (`js/beast_capture.js`, `scripts/model-capture-trust.cjs`) and **market day**
  (`js/market_day.js`, `tests/market-day.cjs`; automated browsers need `localStorage['idlewick.market'] = '1'`).
- **Decor and fittings** (`js/decor.js`, `tests/decor.cjs`): 42 cosmetic pieces, six spots a room; furniture is now
  called Fittings and repriced by tier.
- **Barber** (`js/barber.js`, `tests/barber.cjs`; 13 Dec 2026): a Barber category in every town's shop; eight town cuts
  (drawn in `js/pixel_hero_fine.js` `CUTS`) and eight dyes, bought once in their town, saved in `S.barber`.
- **Tailor** (`js/wardrobe.js`, `tests/wardrobe.cjs`; 13 Dec 2026): a Tailor category beside the Barber; a hat, a tunic
  and a cloak in every town (24, drawn in `js/pixel_hero_fine.js` `CLOTHES`, both views, every pose), bought once in
  their town, worn from `S.look.wear`, owned in `S.wardrobe`; Show clothes over armour (`settings.clothesOver`) on the
  Tailor page; `heroOpts` (js/pixel_runtime.js) decides what shows. A worn cloak replaces the skill cape.
- **Town houses** (13 Dec 2026; `js/houses.js`, `tests/houses.cjs`): a house for sale in each reached town (coins and
  tier materials), rent an hour of game time into a 24-hour strongbox, a plot in each town scene and a Houses tab under
  Town; `node scripts/sim-economy.cjs 24 --houses` measures it.
- **Legends listed** (`js/collection.js`, `tests/legend-list.cjs`): every legend under Collection → Lucky finds; Welcome
  Back reports counts and finds made while away.
- **Near-level kill achievements and a saved bell** (5 Dec 2026; `js/engine.js` `kill()`, `js/state.js`, `js/fx.js`,
  `tests/kills-bell.cjs`): Slayer I-III and Legend Hunter read `S.fairKills` (creatures no more than 5 below Combat level);
  the bell's newest 50 notes are saved as plain words in `S.bell` and restored on load.
- Dropped (owner, 5 Dec 2026): a condition set for the companion's trick.
- **Rubik reading face and outlined floating text** (6 Dec 2026; `fonts/Rubik.woff2`, `fonts/fonts.css`,
  css/hearthside.css end): sentences and small labels are Rubik; Jersey 15 stays on controls. Floating numbers, XP, coins,
  the defeat line and tracking sit in a two-pixel ink outline (`--glyph-ring`) on no chip. Rubik sets wider, so a few
  one-line labels gained nowrap rules and the perk list's columns are 272px.
- **Combat: the fighter's journal and weak spots** (7 Dec 2026; `js/combat_journal.js`, css/hearthside.css end,
  `tests/combat-journal.cjs`): the left column is a Gear / Tactics / Stats journal, docked when the page is 1600 × 1000
  design px or more and sliding out from "Your fighter" otherwise; abilities sit under the stage between the next fight
  and food; in a fight the header has the area's creatures (one click to track) and an Areas tile that opens Where to
  fight over the running fight (`UI.cwPeek`). `UI.cwWeakHint(m)` offers the best owned weapon or known spell for the
  creature's weak spot (by the engine's own Attack + weapon attack × type rule), else names the kind with a route;
  weapons carry ×1.5 / ×0.5 tags. `combat_board.js` exports `UI.boardSheet(inline)` and only reopens its pop-up when one
  is open. ui-fit opens the journal on short windows before checking the Stats tab (rule change).
- **Combat: the road map drawer** (13 Dec 2026; `js/combat_roadmap.js`, css/hearthside.css end,
  `tests/combat-roadmap.cjs`): `place()` runs after every combat render and `UI.updateEncounter`, adds the Road map
  button to `.cw-next .kit-head` and keeps `section.rm-drawer` absolutely over `.combat-live` (rebuilt only when its
  `sig()` changes). Keys: `area:<areaId>`, `mon:<areaId>:<monId>`, `foe:<id>`, `tower:<town>`. A pick in the town you
  are in sets `UI.cwArea`/`UI.cwCreature` (and `UI.cwPeek` in a fight) or flashes the challenge tile; elsewhere it shows
  a bar with Travel (`DQ.travel`) or, for a closed road, the map. Hooks for other files: `UI.rmAreaExtra(area)` (HTML
  inside an area's stop) and `UI.rmSig()` (redraw when it changes). Also: the Where to fight title's 200px cap on
  laptops applies only when the header carries the creature strip.
- **Combat: champions** (13 Dec 2026; `js/champions_data.js` after rare_weapons.js, `js/pixel_champions.js` after
  pixel_miniboss_profiles.js, `js/champions.js` after combat_roadmap.js; `tests/champions.cjs`): `D.CHAMPIONS[id]` are
  ordinary `D.MON` records with `base` (their kind), `champ: {area, line, keep, keepLine}` and a `mini` block, so the
  engine treats them as mini-bosses (foe level, special, first win in `S.minis`). Stats come from the base at load,
  before `D.rescaleFoes`: level +4, health and max hit by per-champion factors, attack and defence ×1.2 + 1, coins ×4/×5.
  `real_size.js` and `combat_motion_rules.js` read `m.base`, so they needed no change. `DQ.champOffered` (25 base kills,
  or met, or beaten) gates `DQ.monName` and `DQ.startAct`; `UI.champChip`/`UI.champControls` feed combat_window.js,
  `UI.rmAreaExtra`/`UI.rmSig` the road map, `DQ.champKeeps()` the hearth shelf, and a `UI.openGuide` wrapper adds the
  champion line and the Keepsake section. `!m.champ` keeps them out of where.js, minibosses.js `minisHere`,
  boss_checklist.js, museum.js, hearthside.js, collection.js and routes.js. Art: `over(s)` paints additions on the
  base's own painter in 64-unit coordinates and outlines them in their own darkest colour; keepsakes are `keep_<id>`
  item sprites. Sim: `CHAMPS=1 node scripts/sim-bosses.cjs` (with `AUTO=1`, `ONLY=`, `CHAMP_TUNE=`) prints each
  champion's odds plain, +3 levels and prepared; the boss ladder skips champions.
- **Field guide links** (6 Dec 2026, owner: "on a chicken it still says 'fight it' and takes you to the combat"; `DQ.guideRoute`
  in js/guide_materials.js, `scripts/audit-guide-links.cjs`, `tests/guide-links.cjs`): one table says where every entry's button
  goes and selects it there. Hunting-ground animals say Hunt it and open Hunting with the animal selected (their full
  page no longer offers Fight it or Prepare for it, and reads "caught"); creatures keep Fight it; mythical beasts say
  Catch it (Capture); recipes use the shared recipe route (category, workspace tab, card); crops select their seed or
  route target; livestock opens the pens' market at its row; voyages open Departures on the voyage; potions open
  Researched potions. A new guide topic adds its kind to `ROUTE` and to the audit's expected pages.

## Farm pens (11 Dec 2026)

- `js/farm_pens.js` draws the farmyard: one yard per pen (`D.PEN_KIND`: coop, paddock, barnyard; `D.PEN_CAP` 2/4/6),
  the animals in it at real size (`DQ.realFit`, kind `livestock`, side view) wandering on `DQ.frame`, the selected
  animal's panel (`UI.farmSelHtml`) above the livestock market, and per-yard Collect (`UI.DO.collectpen`).
- Logic lives in js/systems.js so Node tests see it: `DQ.penCount`, `DQ.penSlots`, `DQ.penLayout`, `DQ.penWithRoom`.
- Saved: each animal's `pen` and `S.farm.penV` (2). Older saves are mapped once by a save check: two animals fit the
  coop, up to six the coop and paddock, and a hero who had paid for a third pen keeps the paddock.
- Costs: `D.BUILD.pen` in js/build_costs.js. The economy sim never buys animals, so it says nothing about pens.
- Test: `tests/farm-pens.cjs`. Phones show one yard per page.

## Thieving: rooms and locks (12 Dec 2026)

- Rules in `js/thieving_jobs.js`: `D.THIEF_JOB` (the three menus and their levels), `D.BURGLE_PLAN` (each burglary's
  floors and rooms, the work piece and its dressing, walking order and each room's share of the time),
  `D.THIEF_WORK` (the furniture kinds: time, coins and the rig's reach), `D.HEIST_LOCK` (each heist's lock: kind,
  tumblers, dial height, look), `D.HEIST_KNOWN`. Saved in `S.thief` (`locks`, `open`, `burgle`), cleaned by
  `DQ.thiefState` (unknown ids dropped). `DQ.thiefStep` says what a success pays (a room's share, a tumbler's XP, or an
  opened lock's coins, kit and haul); `DQ.thiefDone` moves the job on after the roll; engine.js `thieveDone` calls both.
- Balance: `node scripts/sim-thieving.cjs` works each burglary and heist for 8 game hours at its level and ten over and
  prints XP, coins, finds and kit an hour (`--root <old js folder>` to compare with a checkout from before).
- Pictures in `js/thieving_scene.js`: a metre-based painter (`MPX`, the hero's 31 rows over 1.83 m) for the cutaway
  buildings, furniture (closed and emptied), the lock rooms and the 64 x 64 cards (`A.NODE_BIG['thieve:<id>']`); the
  frame clock places the set behind the hero, walks the hero from room to room (stairs included), pans sideways and,
  in a short scene, upwards; `DQ.thiefRigSpec` picks the rig spec per room or lock; `DQ.strikesDone` counts rooms or
  tumblers for the bar. Sizes in `DQ.REAL_SIZE.BUILDING` and `LOCK`. Tests: `tests/thieving-jobs.cjs`,
  `tests/real-scale.cjs`, `tests/depth-2a.cjs` (section 6).

## Beasts: queued drills and "Room for One More" (13 Dec 2026)

Owner, from their review: "the 45-minute deliberate-training cooldown is deleted; training becomes queued drills — the
player queues up to three drills per beast (10 minutes each, paid in food at a flat cost per drill)", and yes to a
"Room for One More" quest for the second companion slot.
- Drills (`js/beastmastery.js`, `DQ.DRILL`, `DQ.beastTraining`, `DQ.trainBeast`/`DQ.queueDrill`, `DQ.settleDrills`):
  feeding a beast at the ranch queues a drill for one cooked food (no coins); at most three a beast, chained ten
  minutes of game time apart (`S.pets.drills[id] = [{ ends, food, xp }]`, `ends` in `S.gameTime`). The world clock's
  wrapper pays every drill that has ended: its bond XP (stored when queued, so the training frame and the calming
  draught count as before), 7 Beastmastery XP, `stats.train` and the `train` quest event. Time away runs the same clock,
  so Welcome Back lists the bond XP; a forecast pays nothing. A drill for a beast whose bond filled, or that is gone,
  gives its food back. Old saves lose `trainingUntil` quietly; bad drill rows are dropped (`DQ.prepareBeastSave`).
- Pace: a drill pays a third of the old session (`round((150 + 50 × bond) / 3)`), so a full queue of three is one old
  session in 30 minutes. Training alone to a full bond: before, 17 sessions, at least 12 hours of cooldowns (16 × 45
  min), 34 cooked food and 1,620 coins; now 50 to 51 drills, about 8 h 30 min with the queue kept full, 50 to 51
  cooked food and no coins. Time away pays at most one full queue, the same as one session per return before.
- The ranch (`js/ranch.js`): the button reads "Queue a drill · +N bond XP"; the sheet shows three pips and the time
  left on the running drill (game time); a drilling beast trots in its pen (still under calm). The nap state is gone.
- "Room for One More" (`js/room_for_one_more.js`): Granny Bramble, Mossbarrow, offered at Beastmastery 75, no tier
  (Questmaster still counts 72), `rtype: 'plain'` (100,000 Beastmastery XP, 2,500 coins). One objective, `pet2`,
  read from the save, so a second companion already along counts. The slot still opens by level alone. Continue opens
  the ranch on a beast that could come along. Bramble has a note for it in js/folk.js.
- The second companion beside the first: HUD badge (`.hud-pet2`, opens its pen), Hero's paper doll (`.fig-pet2`), its
  ranch pen's flag, its Collection card's tag, and the first basket by the hearth's rug (`DQ.hearthKeep` sorts it
  first, so never in "+N"). Left out: work scenes, where the first companion already fills the gap left of the hero at
  its real size and a second would overlap it or the target, and the fight stage (one companion fights).
- Tests: `tests/beast-drills.cjs` (new, browser), `tests/beastmastery.cjs` (T7, T15, T16 and three new drill checks),
  `tests/ranch.cjs`, `tests/beastmastery-ui.cjs`, `tests/crosslinks.cjs`.
## Loose ends (13 Dec 2026)

- Rail XP bars: the Combat group's fill was invisible (`#combatnav .cg-tile .bar{--c:var(--c)}` in
  css/hearthside.css made `--c` a self-reference, so the fill had no colour) and hidden on short windows
  (css/journal.css; now laid along the foot of the name like the skill rows). `js/combat_skills.js` draws the bars at
  `DQ.pctNext`; `js/ui_feel.js` holds a rail bar at its last width while XP flies (`shownW`) and sets it to the real
  value as each flight lands, so overlapping fight gains still move it (`tests/ui-feel.cjs`).
- Fighting areas: `D.ROSTER` (js/creature_roster.js) lists each creature in one area of its town only (wolf, barrow
  ghoul, smuggler, ice wolf, bog hag and void stalker kept in the area where their weight was higher). The per-area
  list is in docs/hunting.md; `tests/creature-roster.cjs` fails on any overlap. Warrants are rebuilt from the areas.
- By-product routes (js/depth.js): `DQ.depthByproductSource` returns only a spot the hero can work (town reached,
  skill and level); `DQ.depthByproductLock` gives the nearest unlock, which `DQ.ingredientDiscovery` (js/routes.js)
  shows as "No source you can reach yet · Mining 50" (`tests/depth.cjs`).
- Daily errands (js/daily.js): `D.DAILY_ERRANDS` has a kind per errand (gather, make, fight); `DQ.dailyPick(day, can)`
  is the pure pick, one per open kind; rows are saved by errand `id` and `js/state.js` drops a day saved before this; a
  kind that opens later in the day is added to that day's rows in the kinds' order. `DQ.dailyTarget(errand)` gives the
  card's target from the live save ({ page, id, name, art, go }: best open node by level, best makeable then best open
  recipe of the errand's event and skill (a meal for Cook), the best open hunting animal, the strongest ordinary
  creature here within Combat + 3); `UI.DO.dailyroute` sets Back to the board and calls its `go`, which only selects.
  The board's look is the `.errand-card` block in css/hearthside.css. `tests/part-b-systems.cjs`, `tests/daily-errands.cjs`.
- Words: the Field guide note and header no longer say Bestiary; trap and bank lines no longer say "used
  automatically"; `tests/ui-rules.cjs` R7 catches both.

## Docs against code (13 Dec 2026)

- **Defence and Health have no depth**: their `D.DEPTH` steps, the Combat page's Bounties button (their bounties) and
  their kill-tally records are gone; the Wanted board already gives kill jobs for any weapon, and second wind stays
  automatic. An old save's Defence or Health bounty is dropped on load (`js/depth.js` save check; `tests/depth.cjs`).
- **docs/skill-depth.md's step tables are generated** from `D.DEPTH` and `D.DEPTH_REWARDS` by
  `node scripts/document-depth.cjs`, which now loads the game in Node (`tests/page-harness.cjs`, every script in
  index.html with a stand-in page) instead of a browser; `tests/skill-depth-doc.cjs` fails when they are stale. The
  "still to build" list was checked against the code and split into built, still to build and dropped.
- **Removing a script**: `tests/script-removal.cjs` leaves each non-core script out of index.html in turn and checks a
  fresh hero still fishes and fights (core: util, data, data2, data3, state, engine). The 17 removals that broke it
  were fixed on 13 Dec 2026 (AGENTS.md "Scripts fail safe"): `js/util.js` holds safe defaults for the hooks other
  files own (`DQ.fx` from `DQ.fxBase()`, `sfx`, `notify`, `floatAt`, `pulse`, `toast`, `tips`, `checkRule`, `pace`,
  `ability`, `abilUnlocked`, `weakOf`, `typeMult`, `coinMult`, `extraXp`, `extraSpeed`, `petRoll`, `advanceWorld`,
  `nextEncounter`, `beastActive`, `beastVictory`, `techDone`, `itemBonusHtml`...), `UI` starts with `renderRail` and
  `afterImpact` (ui_core.js) and `A.iconUrl` returns null (pixelart.js); the kill count (`DQ.recordKill`,
  `beastStars`, `beastBonus`) lives in engine.js and `DQ.packMax` in state.js. `KNOWN` is empty: the test fails on any
  removal that breaks the maths. The pointless `buffMult` guards in `js/hunt_stalk.js` and `js/state.js` are gone. It takes about three
  minutes with two workers.
- **desktop/STEAM.md** is audited line by line (Verified by test, Verified by reading the code, or Unchecked) and
  says how the exportable save string is used. Steam Cloud is not active.
- New: docs/redundancy-matrix.md (each skill's one core and a verdict per overlapping pair; real overlaps found:
  Dodge and Defence, Speed and accuracy, arcane runes made in three skills, Ranged and Hunting in the player's head)
  and docs/handoff-trim-plan.md (a proposal; nothing trimmed until the owner picks).

## Runes made in Magic only (13 Dec 2026)

Owner: "Fix all three" (docs/redundancy-matrix.md). Arcane runes (`rune`) are made only by Magic → Runes (`craft_runes`
Magic 1, `quartz_runes` Magic 10); every other skill spends them. The recipes that made them elsewhere keep their ids,
levels, gates, mastery and guide topics, and change output (js/crosslinks_data.js, js/depth.js):

- Enchanting's tab is now Gems & infusions (`U.tab['cross:enchanting']` is still `inscribe`); its three workings sit in
  the Gems group and turn two of a gem into the next, the gems its ranks ask for: `inscribe_runes` Quartz emerald
  (25, the Practical rune patterns study; 2 sapphires + 2 quartz + 10 runes), `enchant_resin_wash` Resin-warmed ruby
  (52, resin's by-product use; 2 emeralds + 3 resin + 20 runes), `guild_rune_batch` Guild diamond (99, guild lead;
  2 rubies + 1 moonstone + 40 runes). Each eats more gem value than it makes, so gems stay as scarce as before.
- Crafting's `craft_route_supplies` is now Birch traps (15, plans lead): 2 birch + 1 string → 2 wooden traps.
- Enchanting commissions order gems a few at a time, like gear (`deliverables` in js/depth.js); the depth words say
  "pieces" (`D.DEPTH_WORDS.enchanting`) and step 10 is Working grades.
- Tests: `tests/crosslinks.cjs` (no rune recipe outside Magic, the new outputs), `tests/crosslinks-ui.cjs` (the whole
  build, the tab). Economy sim unchanged (it makes no runes).
## Writing pass, area 1: items (13 Dec 2026, for the owner's approval)

- Every item tooltip names its kind beside its rarity (`DQ.itemKind`, js/ui_core.js: Raw fish or Raw meat, Hunting
  lure, Capture bait, Capture tool, Field trap, Curio, Legend, Keepsake, Boost, Ship...; `#tip em` no longer forces
  capitals) and its worth in words (`DQ.worthText`: "Worth 1 coin", "Worth nothing to a shop", "Worth keeping: it
  can’t be sold"). Keep the `<div class="dim">Worth` opening: several tooltip wrappers insert before it.
- The item's one line (`DQ.purposeOf`, js/routes.js: a charm's effect, else `sub`, else `desc`, else what a raw catch
  cooks into) sits just above the worth line; js/item_navigation.js no longer strips it (it had been removing it with
  the old use list, so charms, traps, lures, curios and keepsakes said nothing). The shop preview falls back to it.
- The backpack details under a gear comparison (js/ui_meta.js) drop the name, effect, attack line, stats, comparison
  and requirement the comparison already shows; the flavour line is shown once; a stat-less charm gets no verdict or
  empty table; unique effects lose "Compare the effect and stats..."; the retired egg-expedition use line is gone.
- The rewritten lines (flavour, sub, desc, drink text, tool purposes, hunting use lines) and the old ones are listed in
  the owner's review sheet for this pass. `tests/item-lines.cjs` (browser) checks every item.

## Writing pass, area 2: skills (13 Dec 2026)

Every player-facing line about a skill was read from the live data and the flagged ones rewritten (179 lines): the
skills' one lines, rail tooltips, Help and first-visit guides, unlock and perk lines, `D.DEPTH` and the visible
milestones (js/noncombat_ladders.js). No numbers, balance or layout changed. Methods read "Name: gain, but cost";
weather-or-hour steps read "... in one weather or hour. Then: double X +15%, rare finds ×3."; perk stats read
"Chance to repeat +0.5%"; a step that was only "A new ability." quotes the ability's own line (js/depth.js); Carpentry
20 is "Fine joinery" (the masterwork chance and the skiff refit); Hunting 50 no longer names an animal; the weapon
legends name every weapon kind that counts (js/legends_seven.js); "Safe to leave running" is per skill (js/muse_idle.js);
a combat art's Next line reads "New art: <name>" (js/shell.js). `tests/skill-lines.cjs` (Node) pins the rules.

## Writing pass, area 3: towns (13 Dec 2026)

Every player-facing line about a town or place was read from the live data and the flagged ones rewritten: the map's
town lines (`D.TOWNS` blurbs, at most about 90 characters; the Journal's first-arrival entry quotes the first
sentence), restoration benefits, stories and villagers' thanks (js/journey.js, js/adventures.js relics), the towns'
restored rewards (`D.TOWN_RESTORED`), the grand opening line, the town occasions (js/muse_occasions.js) and the salvage
crew's tooltip. No numbers, balance, layout or place names changed. A benefit is one sentence said the RPG way
("Fishing XP +5%", "Coins you win or find +3%", "You heal 5% faster outside fights"); the regional first projects' two
benefits are one sentence, so the card shows both. A building's shop line is its own field, `p.supplies` ("Standing +10.
Local supplies at 20 standing: Bronze bar."), shown in the tooltip of the card's Buy local supplies button; the reward
no longer carries it (it read "Supplies at the The Hollow Crown shop: ... (30 standing and this building restored)").
Stages are Ruined, Work started, Halfway there, Nearly finished, Restored (no walls for a pond); `DQ.projectPlace(id)`
names a site's place ("the old archive"); letters, world events, the damaged-building row and the boss checklist cut
the name the same way (they read "the Dig out the old archive"). The delivery
tooltip says the crew's loaf comes when a line is all in. `tests/town-lines.cjs` (Node) pins the rules.

## Athleticism's Speed and Dodge get their own jobs (13 Dec 2026)

Owner: "Fix all three" (docs/redundancy-matrix.md). Speed was more accuracy and Dodge more defence roll; now:

- Speed: attack speed +0.1% a level above 1 (`D.ATH_FX.speed`), a factor in `DQ.combatInterval` through
  `DQ.athMult('speed')`, so the fight's action length, tracking, time away, forecasts and the stage all follow the one
  number; `DQ.combatSpeedText` adds "N% faster from Speed".
- Dodge: a +0.3% a level chance (`D.ATH_FX.dodge`, `DQ.athShrug`, 29.4% at 99) that a boss's, mini-boss's or tower
  boss's special lands as an ordinary blow. `monsterAttack` rolls it with the game's dice after Shield Bash and Arcane
  Ward (so they are never wasted) and before anything else; a shrugged special is an ordinary attack in every way (it
  can miss, no freeze or hex, no `bossSpecial` event, no Brace or special-guard reductions). A "Shrugged off" label
  (kind `resist`, not `miss`) rides on the blow, so the stage plays one ordinary attack. No roll at Dodge 1.
- `DQ.pstats` no longer reads Athleticism. Words: the course lines, the stat tooltips and short lines, the help text
  and the level-15 milestone.
- Evidence: `ATH=<level> node scripts/sim-bosses.cjs` (new); docs/combat-balance.md has the gates at Athleticism 1, 30
  and 60 under both rules. Tests: `tests/athletics.cjs` (the interval, the chance, a live boss fight with every special
  shrugged and with none).

## Writing pass, area 4: abilities, techniques and spells (13 Dec 2026, for the owner's approval)

- Ability lines (`D.ABIL`, js/data3.js) say when, then what, and match the engine: Shield Bash and Arcane Ward "Stop a
  special · ready again after 8 (6) enemy attacks", Brace "Specials: damage taken −50%", Overcharge "Every 5th attack",
  Keep Distance and Fortress "Ordinary blows: damage taken −N%". Trigger names count shots for a bow's bursts
  (js/ability_triggers.js `beat`). The slot tile's tooltip says the trigger only where the line does not.
- Techniques read "Melee damage +3%", "Staff and wand accuracy +4%" (Clear Mind never touched spell accuracy), with
  matching sentences in js/plain_words.js (rules at the top of `RULES`). Arts say their cost with "but".
- `DQ.dtypeSources` (js/player_feedback.js) names only spells and arts the hero has learned ("and more to learn").
  The weakness advice (`DQ.prepAdvice`, js/plan.js) readies the best known spell of the element (action `boardspell`,
  button "Ready") or says how far Magic has to go "for a fire spell"; it no longer asks for a staff.
- The boss card's special row says "Brace halves it" or "Shield Bash stops it", with a real ordinal. Defeat and retreat
  notes say "Next time: ..." and a defeat keeps its recovery sentence. The board's presets say "Attack abilities".
- Spell hits shown on the Magic page and the combat-arts book are the real `DQ.spellMax`, not the base.
- `tests/ability-lines.cjs` (Node) pins these rules.

# Retired documents

Plans, reviews, audits and proposals that are finished or superseded, moved here word for word on 19 Dec 2026
(owner: "clean up all of the files removing any old and out of date information"). History, not instructions:
AGENTS.md and HANDOFF.md are the current state. Their headings are one level down.

## docs/branch-consolidation.md

### Branch consolidation — 18 November 2026

The owner authorised consolidation into main. Starting main: 5f9fcc1 (14 November). Latest playable work: 155b424 (18 November).

#### Integration decisions

- codex/hearthside-journal-20261118 supplies the latest source, generated standalone and tests. Its five commits carry the approved progression, equipment, quest, shop and Hearthside changes.
- codex/wip at 0b6c218 is explicitly an older-copy snapshot from 12 November, based on bc6d491. Its changes delete 5,023 lines and add 1,469, including temporary diagnostic tests. The audio patch removes the ambience gain bus, master-volume control, sound reverb and richer effects. Restoring that snapshot would regress the current main and owner-approved work. Its history is retained as a merge parent, while the current source and maintained regression suites take precedence. The old diagnostic scripts remain retrievable from that commit, rather than being installed as current tests.
- chatgpt/export at 5471b44 is a 12 November nested project/export snapshot, also based on bc6d491. All 155 files beneath its idlewick-steam-source directory have corresponding files in the latest root: 75 are byte-identical, 80 have changed in subsequent development. The current root already contains its Beastmastery, farming, story/restoration, settings and source-route systems. Its history is retained without reintroducing a second project directory, .DS_Store or ZIP archive.
- The other eleven side branches were already ancestors of main. No branch deletion is part of this operation.

Historical snapshots are merged with the current source winning intentionally, not by blindly accepting old file replacements. Both original commit trees remain accessible through the merged history. No new audio composition or sound-engine update is claimed by this consolidation.

Required gate: rebuild Play Idlewick.html; regression, ui-fit and ui-current pass on the consolidated tree before pushing main. Also exercise shop/source navigation, rank prerequisites, art coverage and desktop storage. No human-playtest or native/Steam readiness claim.

Verification completed: rebuilt standalone; 122 regression checks, 8 artwork checks, desktop storage, sequential shop purchase rules, eight-layout shop journeys, passive tooltip/source navigation, full ui-fit and full ui-current pass. Working source matches the approved 155b424 build; consolidation adds documentation and history only.

## docs/claude-part-c-brief.md

### Idlewick Part C · Original brief

The original Part C instructions below cover Tasks 17–26. Reproduce each finding against current main before editing. The evidence described below comes from the historical scripted run.

PART C - FINAL LIVE PLAYTHROUGH FINDINGS (DO AFTER PART B)
======================================================================

HOW PART C WAS PRODUCED - READ THIS BEFORE STARTING PART C
WHERE TASKS 17-26 COME FROM - THE EVIDENCE BASE
A final live playthrough was completed after the Part B
research and the first live playthrough.
Method, so you do not over-claim from it: the game was played in
real Chromium (headless, via Playwright) against the repo's own
preview server, from a scratch copy, with a fresh browser profile
and a fresh Sword hero ("Playtest"), following the Home screen's
"Next step" guidance and closing pop-ups as a player would.
In-game time was fast-forwarded with the repo's own
`DQ.advanceTime` harness (as in `scripts/play-first-hour.cjs`),
so every timing below is a SIMULATED in-game minute in a real
browser, NOT a real minute of wall-clock play.
Coverage: the full first hour live; a phone-width pass at 390px;
a welcome-back return after a simulated 6-hour absence on a
throwaway profile; and a fixture-loaded mid-game look (all skills
set to 60,000 XP, 8,000 coins, town set to Saltmere, Hero 52 /
Combat 29) used ONLY to observe Map / Combat / Quests / Projects
at that stage - that fixture state was not earned in play.
NOT covered, so do not claim findings about them: hours 2-5 of
earned play, Bow and Staff starters, real-time unaccelerated
session feel, audio, the Steam desktop build.
Zero page errors and zero console errors were observed in every
pass. Any scripted run you add must report errors the same way,
and any new error is a failure of that task.

======================================================================
TASK 17 - Fix the first-hour harness: it cannot click the patrol
(Final report Finding 1 - MAJOR. Do this task first.)
======================================================================
WHAT WAS FOUND, EXACTLY:
`scripts/play-first-hour.cjs` only clicks journey buttons whose
`data-do` value is in this allow-list:
  ['journeytask', 'qstart', 'qclaim', 'act', 'huntarea',
   'journeyfight', 'journeytrain', 'equip', 'abil']
The real guided path at about 6.5 simulated minutes presents a
Next step called "Patrol the east farms" whose button is
`data-do="huntquest"`. `huntquest` is NOT in the allow-list.
So the script never clicks it. It stays on Mudlings for the rest
of the hour and never challenges Grubnash.
CONSEQUENCE YOU MUST STATE IN YOUR PR: because the repo's own
script cannot play the guided path past about 6 minutes, the
claim in `docs/first-hour.md` that Grubnash is defeated first try
at about 30 minutes is CURRENTLY UNVERIFIED. It is not confirmed
and it is not disproved. Do not repeat it as a fact anywhere.
THIS IS A HARNESS BUG, NOT A GAME BLOCK. PROOF FROM A SEPARATE
TARGETED RE-CHECK RUN: clicking "Patrol the east farms"
(`data-do="huntquest"`, target goblin) manually switched the
current fight from Mudling to Goblin; Goblin Menace then
completed 6/6 and was claimed by about 7 minutes; a
"Train Defence for Grubnash" step (`data-do="journeytrain"`)
appeared at about 7.5 minutes; a new quest, Chief's End, was
accepted at about 10.5 minutes; Combat 8 was reached at about
15.5 minutes. That re-check run ended at Hero 7, Combat 8,
1,798 coins, with Goblin Menace done and Chief's End active.
DO EXACTLY THIS:
1. Add `huntquest` to the allow-list in
   `scripts/play-first-hour.cjs`.
2. Do NOT stop there. Audit the whole game for every other
   journey / Next-step `data-do` value that a guided-path button
   can carry, and compare that full list against the harness
   allow-list. Add any other missing value that the Home
   Next-step guidance can present in the first hour, and list
   every value you added, with the button text that carries it.
   If you find a `data-do` value that is deliberately not part
   of the guided path, name it and say why you left it out -
   do not add values blindly just to make the list longer.
3. Re-run the fixed harness for a full simulated first hour.
4. In the PR, report the re-run's end state in the same shape as
   the broken run's end state, so they can be compared:
   broken run was Hero 10, Combat 11, 4,562 coins, 17 inventory
   items, First Steps done, The Hungry Cook done, Goblin Menace
   still active at 0/6, Grubnash never challenged, 1,278 Mudlings
   defeated. Your re-run must state, explicitly: did Goblin
   Menace complete, at what simulated minute was Grubnash first
   challengeable, was Grubnash actually challenged, and was he
   defeated - and at what simulated minute.
5. Update `docs/first-hour.md`: replace the unverified
   "about 30 minutes" wording with whatever the fixed re-run
   actually shows, labelled as a scripted simulated-time result,
   or, if Grubnash was still not reached, leave the claim marked
   UNVERIFIED with the reason. Do not soften this.
DO NOT: change any game balance, quest requirement, or combat
number to make the re-run reach Grubnash. This task fixes the
measuring instrument, not the game. If the fixed harness shows
a genuine game-side problem, report it as a finding and stop.
TESTS / PROOF: the harness run itself is the proof. Attach its
log. Zero page / console errors. Full test suite passes.

======================================================================
TASK 18 - Build the "Before Grubnash" checklist step
(Final report Finding 4 - MAJOR. Entirely new: no earlier task
specifies a pre-boss gear / ability / food checklist step.)
======================================================================
WHAT WAS OBSERVED AT 60 SIMULATED MINUTES, FOLLOWING NEXT STEP:
- Equipment: 1 of 7 slots filled - the starting weapon only.
  No armour was ever equipped in the whole hour.
- Ability slots: 0 of 2 filled. Power Strike, which unlocks at
  Melee 8 and was therefore available from about 19 minutes,
  was never slotted. On the Combat page the two slots read
  "Empty - Choose an ability", with only a small "Manage" link
  and no nudge anywhere.
- Coins: 4,562, accumulated from a 25-coin start, never spent.
- Boss: Grubnash's card on the Combat page read "Ready" and he
  was never challenged.
- For reference, the Combat page at that point showed about
  2.43 DPS, 86% hit chance, max hit 10, and "Food lasts
  approx. 60 min" - the information exists; the guidance to
  act on it before the boss does not.
WHY THIS HAPPENS: the game never spends the player's money and
never changes the player's loadout for them, which is polite -
but the result is a player arriving at the first boss
under-geared without ever having been told to gear up.
DO EXACTLY THIS:
1. Add ONE new guided step to the existing journey / Next-step
   system, shown once the player is on the Grubnash path and
   Combat 8 is reached (or at whatever point the fixed Task 17
   re-run shows Grubnash becoming challengeable - use that
   trigger, and state which trigger you used). Title it in the
   game's own voice, on the pattern of "Before Grubnash".
   Build it INSIDE the existing Next-step system. Do not build
   a new tutorial system, a new screen, or a new quest type.
2. The step is a short checklist with three items, and each
   item must ACT DIRECTLY from the step itself, in the same
   way the existing equip / slot Next steps already act -
   a button that does the thing, not a button that merely
   opens a page where the thing could be done:
   a) ARMOUR: if any armour slot is empty AND the player owns
      a wearable piece for it, the button equips it. If the
      player owns nothing wearable, the button takes them to
      the specific shop stock that fills an empty slot, with
      the cheapest suitable piece identified - it must NOT
      buy anything automatically and must NOT spend coins
      without the player's own click on the purchase.
   b) ABILITY: if an ability slot is empty AND an ability is
      unlocked (Power Strike is the expected case), the button
      slots it. If more than one ability is unlocked, slot the
      first unlocked one and let the player change it via the
      existing Manage route.
   c) FOOD: show how much healing food the player is carrying
      and whether auto-eat is on, in the same terms the Combat
      page already uses ("Food lasts approx. X min"). If they
      carry no food, the button points at cooking or buying
      food - again, no automatic purchase.
3. Each checklist item shows a live done / not-done state and
   ticks itself off when satisfied, including when the player
   satisfies it by any other route (equipping armour from the
   inventory screen must tick item (a) without revisiting the
   step).
4. The step must be SKIPPABLE in one click, and skipping it
   must never block the boss. A player who wants to fight
   Grubnash in a bronze sword and no armour may do so.
5. Once the checklist is done or skipped AND Combat 8 is
   reached, the Home Next step must become the Grubnash
   challenge itself - not another patrol or training loop.
   (In the broken-harness run the Next step was still
   "Patrol the east farms" at 60 minutes. Task 17 explains
   part of that; this item covers the game-side guidance
   once the patrol is genuinely complete.)
DO NOT: auto-buy equipment, auto-spend coins, force the
checklist, change Grubnash's stats, or change any drop rate.
This task changes guidance, not difficulty.
TESTS / PROOF: (1) a scripted state with empty armour slots, an
owned wearable piece, an empty ability slot and Power Strike
unlocked shows the step with (a) and (b) unticked, and using
its buttons ticks both; (2) equipping via the inventory screen
ticks (a) too; (3) skip dismisses the step and the boss stays
challengeable; (4) with Combat 8 reached and the step done or
skipped, Home's Next step is the Grubnash challenge; (5) no
coins are spent by any checklist button - assert the coin
total is unchanged after using buttons (a) and (b).

======================================================================
TASK 19 - Fix the rarity words: "Epic" drops are commoner than
"Rare" drops (Final report Finding 2 - MAJOR, residual slice)
======================================================================
SCOPE LINE - READ CAREFULLY: Task 12 in this prompt already specifies the
notification digest, loot batching, and the ban on unnamed
"Rare drop!" / "Epic drop!" notes. Do NOT redo any of that.
This task is ONLY about the rarity tiers themselves: their
names, their order, and their actual frequencies. No earlier
task audits the drop tables or the tier definitions.
WHAT WAS OBSERVED IN 60 SIMULATED MINUTES - 272 notes / modals
in total, of which the loot notes were:
  - 91 x "Epic drop!"
  - 87 x "Rare drop!"
  - 5 x "Treasure chest!"
That is 183 loot notes. "Epic" fired MORE often than "Rare".
A tier called Epic that is the most common special drop in the
game makes both words meaningless, and no amount of digest
batching fixes that, because the batched summary would still
be labelling routine loot as epic.
DO EXACTLY THIS:
1. Audit the actual drop / rarity definitions in the code:
   for every rarity tier, list its name, what qualifies for
   it, and its real probability or frequency, per source if
   it varies by source. Put that table in the PR. Do not
   work from the note counts alone - the counts are the
   symptom, the definitions are the cause. Note in particular
   whether "Epic" and "Rare" are rolled independently (so
   both can fire often) or are bands of one roll.
2. Fix the inversion, choosing ONE of these two routes and
   justifying the choice in the PR from the audit table:
   ROUTE A - REBALANCE THE FREQUENCIES: change the tier
   thresholds / probabilities so the tiers are strictly
   ordered by rarity - every higher-named tier is genuinely
   rarer than the one below it, and the top tier is rare in
   absolute terms across a normal first hour (single-digit
   occurrences, not dozens).
   ROUTE B - RENAME THE TIERS: if the frequencies are the
   intended design, rename / reorder the tier labels so the
   words match the frequencies - the commonest special tier
   gets an ordinary word, and "Epic" (or its replacement) is
   reserved for the rarest band.
   Whichever route you pick, the end state must satisfy this
   rule: reading the tier names in order, each name implies
   "rarer than the previous one", and the observed frequencies
   agree with that order. Do not pick a route that leaves the
   names and the frequencies disagreeing.
3. "Treasure chest!" (5 occurrences) was the only one of the
   three that behaved like a rare event. Keep its relative
   rarity in whichever route you choose, unless the audit
   shows it belongs to a different system entirely - if so,
   say so and leave it alone.
DO NOT: change total loot value, total item counts dropped,
or XP. If Route A changes WHICH items drop (not just which
label they carry), stop and report that before proceeding -
reclassifying a label is in scope, rebalancing the economy
is not. Coordinate with Task 12's identical-totals proof if
that task has already landed: the totals it protects are
item totals, and this task must not break them.
TESTS / PROOF: (1) a test or sim over a scripted first hour
(or an equivalent fixed-seed drop sample, state which) that
counts occurrences per tier and asserts the strict ordering;
(2) the audit table from step 1, before and after; (3) item
drop totals unchanged, shown numerically.

======================================================================
TASK 20 - Cap offline gains to the player's actual progress
(Final report Finding 3 - MAJOR, residual slice)
======================================================================
SCOPE LINE - READ CAREFULLY: Task 10 in this prompt already decides the
offline MODEL - the stated cap at full rate, the single
Welcome Back panel, per-activity cards, stop reasons, and
Continue auto-resuming. Do NOT re-open that decision, do NOT
reintroduce a taper, and do NOT redo the Welcome Back layout.
This task adds a SECOND, independent limiter that Task 10 does
not contain: a ceiling based on how far the player has
actually progressed through the game's content.
WHAT WAS OBSERVED, EXACTLY: a hero with TWO minutes of play
was returned after a simulated 6-hour absence (counted as
4 hours of work under the then-current model). That hero came
back as Hero 26, with Fishing 29, +91,400 Fishing XP, +728
coins and 9,132 raw shrimp - while the First Steps quest was
still sitting at "Chop five logs 0/5". For comparison, a full
hour of ACTIVE play reached only Hero 10. Absence out-levelled
active play by 16 hero levels and left the returner
over-levelled for every piece of content and every quest,
with nothing left that matched their level.
THE PROBLEM IS NOT THE RATE AND NOT THE CAP. It is that
offline progress is decoupled from story / region progress:
the game keeps paying out on the one activity a brand-new
player happened to leave running, at unlimited depth, into
content the player has never unlocked or seen.
DO EXACTLY THIS:
1. First, write down the current rule precisely: what decides
   how much XP and how many items an offline activity earns,
   and confirm there is currently no progress-based ceiling.
   Cite the code. This is your before-state.
2. Design a PROGRESSION-RELATIVE CEILING with this shape:
   - Offline earnings for a skill stop (that skill pauses;
     the absence is not deleted and other skills are not
     affected) when that skill reaches the highest level
     requirement of the content the player has actually
     UNLOCKED - where "content" means the bosses beaten or
     challengeable, the regions unlocked, and the main-quest
     stage reached, using whichever of those gates the code
     already tracks for that skill.
   - Items from that activity stop accumulating at the same
     moment its XP stops. Do not cap XP and keep paying
     items, or the 9,132-shrimp half of the problem survives.
   - The ceiling applies per skill, not globally: a player
     who has genuinely unlocked deep Fishing content keeps
     earning deep Fishing progress offline. This must only
     bite a player whose levels are running ahead of their
     unlocked content.
3. APPROVAL GATE: if the code has no existing gate that maps
   cleanly onto a skill (step 2's "whichever gates the code
   already tracks" comes up empty for some skill), do NOT
   invent an arbitrary XP number or level number for it.
   Implement the ceiling for the skills where a real gate
   exists, list the unmapped skills in the PR, and leave
   those for my decision with your proposed formula.
4. The Welcome Back screen must SAY when the ceiling bit, in
   the same plain style as its stop reasons - on the pattern
   of "Fishing stopped at level X - that is as far as your
   current quests and regions reach. Beat a boss or unlock a
   region to push it further." Naming the way to raise the
   ceiling is required, not optional: a silent stop reads as
   a bug, a named gate reads as a goal. (This is one added
   line inside Task 10's screen, not a redesign of it.)
5. Add the explicit playtest scenario the report asks for,
   as an automated fixture, not just a note: "close after
   the tutorial, return tomorrow" - a hero with about
   2 minutes of play, First Steps incomplete, left fishing
   shrimp, returning after a simulated 6 hours and after a
   simulated 24 hours. Assert what that hero comes back as.
DO NOT: change the offline rate, the stated cap from Task 10,
active-play XP rates, or any quest requirement. Do not punish
absence in wording anywhere - the ceiling is a gate, not a
penalty, and no earned progress is ever removed by it.
TESTS / PROOF: (1) the step-5 fixture, before and after: the
after-state must NOT be Hero 26 / Fishing 29 / 9,132 shrimp
from a 2-minute-old save - report the actual after numbers;
(2) a counter-fixture proving a player who HAS unlocked the
relevant content still earns offline progress past the point
where the new player stopped; (3) the ceiling line appears
on Welcome Back exactly when, and only when, a skill hit it;
(4) Task 10's counted-time tests (1h, 6h, 12h, beyond cap)
still pass - the two limiters compose, counted-time first,
progression ceiling second.

======================================================================
TASK 21 - Live notes must auto-dismiss and must never cover
actionable combat UI (Final report Finding 5 - MINOR,
residual slice)
======================================================================
SCOPE LINE: Task 12 in this prompt already routes routine events to a
quiet digest and bans routine modals. Do NOT redo the digest,
the categories, or the settings. This task covers what Task 12
does not mention: the LIFETIME and the SCREEN POSITION of the
live notes that remain - they currently never go away on their
own, and they sit on top of panels the player needs to use.
WHAT WAS OBSERVED, EXACTLY:
- The "Hero level 9!" note, created at 37.6 simulated minutes,
  was STILL on screen at 61 minutes - sitting over the Food
  panel on the Combat page, and later over the Shop detail
  panel. It survived for more than 23 minutes.
- A "Woodcutting levels 2-3!" note covered the "Unlocks ahead"
  panel at 5 minutes.
- Notes rise from the bottom-right of the screen and stay
  until the player closes each one manually.
DO EXACTLY THIS:
1. Every live note that is not a decision the player must make
   auto-dismisses after a few seconds (pick a value between
   4 and 8 seconds, use ONE value consistently, state it in
   the PR). Dismissal removes the overlay only - the entry
   stays in the bell / history / digest exactly as it does
   today. Nothing is lost by auto-dismissing.
2. Notes must never render over the Combat page's Food panel
   or ability slots while the player is in combat. Implement
   this as a placement rule, in whichever way the existing
   layout makes cleanest: move the note stack to a screen
   area that holds no actionable controls on that page,
   shrink / restack it, or suppress the overlay (but not the
   history entry) while the Combat page is open. State which
   you chose. The test that matters is the observed one: a
   level-up note firing during combat leaves the Food panel
   fully visible and clickable.
3. Cap how many live notes can be visible at once (a small
   number - 3 is a sensible default; if you pick another,
   justify it). Notes beyond the cap go straight to history
   without ever overlaying. A burst of simultaneous events
   must not produce a tower of overlays.
4. Notes that ARE decisions or story beats are exempt from
   auto-dismiss - but those should already be modals under
   the existing rules, not notes. If you find a note type
   that genuinely needs the player's input, list it in the
   PR instead of silently exempting it.
DO NOT: delete history entries, change what events generate
notes, or change note wording (Task 19 covers rarity words).
TESTS / PROOF: (1) a note created in a test is gone from the
overlay after the chosen timeout and still present in
history; (2) the combat occlusion check from step 2 - a
screenshot or DOM-geometry assertion that the note stack and
the Food panel do not overlap on the Combat page; (3) firing
10 notes at once never shows more than the cap on screen.

======================================================================
TASK 22 - Put a live progress counter on the patrol Next-step
card itself (Final report Finding 10 - MINOR, residual slice)
======================================================================
SCOPE LINE: Task 9 in this prompt already requires the one main quest's
numeric progress to be visible on Home. Do NOT redo the quest
log or the tracker. This task is about ONE specific card that
Task 9 does not name: the Next-step ACTION card for
"Patrol the east farms" - the card the player actually clicks
and watches while doing the patrol.
WHAT WAS OBSERVED, EXACTLY: the patrol card shows NO x/y
counter and NO progress bar, on desktop OR on the 390px phone
layout - while other steps do show counters (First Steps
showed "Catch 5 shrimp 5/5" and "Chop 5 logs 0/5" on its card).
So while fighting goblins, the player cannot tell how close
the patrol is to done. In the main run the underlying quest,
Goblin Menace, sat at 0/6 the whole hour; in the Task 17
re-check it completed at 6/6 - the target is 6.
DO EXACTLY THIS:
1. Add the same live counter style the First Steps card
   already uses to the patrol Next-step card: current /
   target, updating as each goblin is defeated, without the
   player leaving the page or opening the quest log.
2. Drive the counter from the SAME quest-progress value the
   quest log uses for Goblin Menace - one source of truth.
   Do not add a second counter that can disagree with it.
3. Audit the other Next-step action cards of the same kind
   (hunt / patrol / journey steps in the first two hours)
   for the same gap: any card whose underlying objective is
   a countable number of kills, catches, crafts or deliveries
   gets the same counter treatment. List every card you
   changed and every countable card you found already correct.
   Cards whose objective is genuinely not countable (reach a
   place, talk to a person) are exempt - name them as exempt.
DO NOT: change the patrol's target (6), its rewards, or which
quest it advances.
TESTS / PROOF: (1) counter reads 0/6 before the patrol starts,
increments per goblin, and reads 6/6 at completion, matching
the quest log at every step; (2) the same check at 390px
width; (3) zero horizontal overflow at 390px, as before.

======================================================================
TASK 23 - Shop: stop showing a new hero all ten tool tiers
(Final report Finding 8 - MINOR, residual slice)
======================================================================
SCOPE LINE: Task 14 in this prompt already specifies Buy 1 / Buy 10 /
Buy Max inline, lock reasons on buttons, inventory search,
tabs and bulk-sell. Do NOT redo any of that. This task is
ONLY about which stock is VISIBLE by default - a question
Task 14 never asks.
WHAT WAS OBSERVED, EXACTLY: a brand-new hero opening the
Shop's tool stock sees all ten tiers at once - Copper through
Adamant axes, with more below the fold - most of them labelled
"Region required" and unbuyable. A control called
"Available only" exists, but it is small, sits top-left, and
defaults to OFF, so the new player never benefits from it.
DO EXACTLY THIS - THE DEFAULT HAS ALREADY BEEN CHOSEN, do
not substitute the alternative without arguing it in the PR:
1. Default "Available only" to ON for any hero who does not
   yet own an item from the family being browsed (tools are
   the observed case; apply the rule per family, not just to
   axes). Once the player owns something in that family, keep
   whatever the player last set the toggle to.
2. The toggle itself must remain, must be visibly labelled,
   and turning it OFF must restore the full tier list exactly
   as today - nothing is hidden permanently and no stock is
   removed. A player planning ahead must still be able to
   browse future tiers, including their requirements.
3. Remember the player's toggle choice per family within the
   session at minimum; if the save format makes persisting
   it across sessions trivial, persist it and say so.
4. While the filter is ON, show a one-line count of what is
   hidden, on the pattern of "8 higher tiers hidden - turn
   off Available only to preview them", so the filtered view
   never reads as "the shop only sells two axes".
DO NOT: remove tiers, change prices, change region
requirements, or change the lock-reason labelling from
Task 14.
TESTS / PROOF: (1) a fresh hero opening the tool family sees
the filter ON and only available stock, plus the hidden-count
line; (2) toggling OFF shows all ten tiers; (3) a hero who
owns a tool in the family is not forced back to ON against a
choice they already made; (4) 390px Shop check, no overflow.

======================================================================
TASK 24 - Readability sweep: floating combat text, and the
truncated labels (Final report Findings 7, 6 and 13 - MINOR.
Three separate fixes; do all three, report each separately.)
======================================================================
FIX A - FLOATING LOOT TEXT IN THE ARENA (Finding 7).
Observed: strings like "1 coins - 2 ..." and "+4 XP" float
over the green arena backdrop, in small low-contrast text,
overlapping the foe's sprite. They are effectively unreadable
at the moment they are meant to reward the player.
Do: EITHER give all floating combat text a dark outline /
shadow strong enough to read against the arena backdrop, OR
move loot / XP floats to a fixed loot line directly under
the arena. Pick one, apply it to ALL floating combat text
(coins, items, XP - not just the two observed strings), and
state which you picked. The foe sprite must not be overlapped
by the text under either option. Check the result against
the lightest and the darkest arena backdrop the game uses,
not just the green one observed.
FIX B - NOW CARD ACTIVITY LABEL TRUNCATES (Finding 6).
Observed at 1440px desktop width: the Now card's activity
label truncates to "Fighting Mu..." (for Fighting Mudling),
and the same label on the welcome-back screen truncates to
"Fishing shri...". The card is not giving the label its full
width. Do: widen the Now card's label area OR shorten the
label format so the full activity reads - "Fighting Mudling"
and "Fishing shrimp" must both display in full at 1440px.
If you shorten labels, the shortened form must still name
the target (a label like just "Fighting" is not a fix).
Do not fix this by shrinking the font below its current size.
FIX C - LEFT RAIL SKILL NAME TRUNCATES (Finding 13).
Observed at 1440px: the skill named "Scholarship" renders as
"Scholars..." in the left skill rail, including when shown
with its level badge. Do: EITHER shorten the displayed label
(keeping the full name in the skill's own page heading and
in any tooltip) OR widen the rail by the few pixels needed.
Then audit every other skill name in the rail at 1440px and
at 390px and fix any name that truncates the same way - list
which names you checked. A name that only fits by removing
its level badge is not fixed.
DO NOT, for any of the three fixes: rename skills in the
game's data, change combat numbers, or change what loot is
awarded. These are presentation fixes only.
TESTS / PROOF: screenshot or DOM checks for each fix - the
arena text legible / relocated with no sprite overlap; both
Now-card labels in full at 1440px; every rail skill name in
full at 1440px and 390px; zero new horizontal overflow.

======================================================================
TASK 25 - Viewport fit at 1440x900: Home's right column, and
the Welcome Back modal (Final report Findings 9 and 11 -
MINOR, residual slices)
======================================================================
SCOPE LINE: Task 13 in this prompt decides WHAT Home shows above the fold
and Task 10 in this prompt decides WHAT the Welcome Back panel contains.
Do NOT re-decide either. This task is ONLY about whether
those screens FIT a very common laptop viewport - 1440x900 -
without cutting panels in half or pushing the dismissal
control off-screen. Neither earlier task names this viewport.
FINDING 9 - HOME: at 1440x900 the right column overflows the
bottom of the viewport: the "Unlocks ahead" panel runs past
the fold and its Mining row is cut in half. The Shop tool
grid likewise extends below the fold. A half-cut panel is the
bug - a panel that is wholly below the fold inside a column
that clearly scrolls is not.
Do: make Home at 1440x900 behave in ONE deliberate way -
either everything fits, or the right column scrolls as a
column with no panel ever rendered half-cut at rest. State
which behaviour you implemented. If Task 13 has already moved
"Unlocks ahead" off Home by the time you do this task, apply
the same no-half-cut rule to whatever replaced it in that
column and say so - do not re-add the panel to fix this.
FINDING 11 - WELCOME BACK: at 1440x900 the modal is taller
than the viewport. Its "While you were away" tiles are cut
off at the bottom, the modal has to be scrolled to reach
them, and its close / Continue control sits below the fold -
the one button a returning player needs is the one they
cannot see. Separately: the observed return stacked THREE
away-encounters, each demanding its own decision, before the
player could reach the game: "Mabel's taste test", "A tune
with a missing ending", and "A letter at the gate".
Do, for the modal:
1. Give the modal a maximum height that fits 1440x900 with
   margin, an internal scroll area for its content, and a
   STICKY footer: the Continue / close control stays visible
   at the bottom of the modal at all times, without scrolling.
   Verify the same at 390px phone height as well as width.
2. Add ONE "Decide later" action that defers ALL pending
   away-encounters at once. (Task 10 already moves encounters
   behind a count on the return screen; if that has landed,
   this action belongs wherever those encounters are now
   listed, and one press must defer every one of them - the
   player must never have to dismiss three decisions one by
   one.) Deferred encounters must not expire, must not be
   counted as missed anywhere, and must remain reachable
   from wherever encounter prompts normally live.
DO NOT: remove any Welcome Back content, shorten the gains
summary, or change what Continue does (it auto-resumes -
that is Task 10's decision and it stands).
TESTS / PROOF: at 1440x900 - Home screenshot / DOM check with
no half-cut panel; Welcome Back opened on the 6-hour returner
fixture with the Continue control visible without scrolling
and all content reachable by the modal's internal scroll;
"Decide later" clears all three named encounters in one
action and all three are still openable afterwards.

======================================================================
TASK 26 - Remove the placeholder text "next: Something new"
and audit for its siblings (Final report Finding 12 - MINOR.
This is the smallest task in this prompt. Do it exactly as
written and do not expand it into a copy rewrite.)
======================================================================
WHAT WAS OBSERVED, EXACTLY: the Welcome Back screen's
"More to do" row read: "Fishing 30 is close - 78% of the way
there; next: Something new." "Something new" is a placeholder.
It tells the player nothing about what Fishing 30 actually
gives them, on a screen whose whole job is motivating the
next goal.
DO EXACTLY THIS:
1. Find what Fishing 30 actually unlocks or grants in the
   game's data (a perk, a field-guide entry, a new action -
   whatever is really there). Then EITHER replace
   "Something new" with that thing's real name, OR, if
   Fishing 30 genuinely grants nothing specific, delete the
   "; next: ..." clause from that row entirely. A true named
   reward or no clause - those are the only two outcomes.
   Do not write a vaguer replacement ("a new perk", "a
   surprise") - that is the same bug with different words.
2. Audit every string of the same generated shape - any
   "next:" preview, "unlocks:" preview, or milestone teaser
   anywhere in Home, Welcome Back, and the skill pages -
   for the same defect: generic or placeholder text standing
   in for a specific reward. Fix each one by the same rule
   (real name, or remove the clause) and list every string
   you changed, with its before and after text. If the audit
   finds none beyond Fishing 30, say so explicitly.
3. Add a test, or extend an existing text / content test,
   that fails if a "next:" / milestone preview renders with
   an empty value or with the literal string "Something new"
   (and any other placeholder literal your audit uncovers).
DO NOT: invent a new Fishing 30 reward to give the text
something to say, change what any milestone grants, or
rewrite flavour text that is specific and correct.
TESTS / PROOF: the before / after string list from step 2;
the new placeholder test passing; the Fishing row on the
returner fixture now naming a real reward or carrying no
"next:" clause.

## docs/handoff-trim-plan.md

### HANDOFF.md trim plan (done 18 Dec 2026: owner chose A; the whole old file went to docs/handoff-archive.md word for word and HANDOFF.md was rewritten as the current state)

Nothing has been trimmed. This is the plan the owner asked to see first (v4, Task 5: "Show me the plan BEFORE doing a
large rewrite"). Measured on 13 Dec 2026 at `origin/main` f5578ed.

#### Why

HANDOFF.md is 295 KB in 1,914 lines and 137 sections. It was about 185 KB when the trim was first asked for. Most of
it is a session log from November: each section says what one session built, often with rules that later changed.
The rules in force now live in AGENTS.md (edited in place), their history in docs/rules-history.md, and most systems
have their own file in docs/. So a reader of HANDOFF.md has to read 295 KB to find the parts still true, and an agent
loading it spends a large share of its context on history.

Nothing in tests/, scripts/ or js/ reads HANDOFF.md (checked with grep), so moving text cannot break a build or a test.
docs/rules-history.md says "see HANDOFF.md" in four places; those links would point at the archive instead.

#### What stays in HANDOFF.md

About 62 KB today, and the plan trims that to roughly 35 KB:

| Section | Now | After | What happens |
| --- | --- | --- | --- |
| Start here (4 Dec handoff) | 13.9 KB | about 4 KB | Rewritten as "Current state": what is open (the defaults-only completion run, the Steam checks), how to start a session, how to verify. The 4 Dec triage and Old Tusk notes move to the archive. |
| December review build | 0.4 KB | 0.4 KB | Kept. |
| Product direction | 5.5 KB | about 3 KB | Kept, with lines AGENTS.md now states word for word replaced by a pointer to the AGENTS.md section. |
| Run and verify, Architecture, State and transfer | 3.7 KB | 3.7 KB | Kept; checked against today's scripts and files when trimmed. |
| Steam target and latest layout/motion work | 5.6 KB | about 1 KB | The Steam paragraph stays (it points at desktop/STEAM.md); the November layout and motion notes move. |
| December sessions (1 Dec to 13 Dec: Wren's letter, skill first visits, combat rework steps, quest rewrite, play notes 3, farm pens, Thieving, beasts, skill-depth staging, loose ends, lore, Step outside) | 30 KB | about 20 KB | Kept as a "Recent sessions" log; each section shortened to what it changed, its files and its tests (the full text goes to the archive). Sections older than four weeks move to the archive at each later trim. |
| Skill depth, Muse and site-hosting notes from 30 Nov | 2.9 KB | 2.9 KB | Kept until the next trim. |

#### What moves to docs/handoff-archive.md

About 233 KB of whole sections, unchanged and in their current order, with one line at the top saying it is history and that AGENTS.md
holds the rules in force:

- The November session logs: the polish passes 1 to 7, the pixel rebuild, towns from above, the one-screen overhaul,
  the Hearthside Journal implementation (24 KB on its own), the 16 to 22 November reviews, Living World, the opening
  redone, the combat layout passes, fighting styles, music and room sound, and the rest (107 sections).
- The parts of "Start here" and "Steam target..." named above, and the full text of the December sections that are
  shortened.

Nothing is deleted. `git log` keeps the old file too.

#### The result

| File | Now | After |
| --- | --- | --- |
| HANDOFF.md | 295 KB | about 35 KB |
| docs/handoff-archive.md | none | about 260 KB |

#### How it would be done

1. Move the archive sections with a script that copies them byte for byte, so nothing is rewritten by accident, and
   check that the two files together hold every line of the old one.
2. Rewrite only "Current state" and the shortened sections by hand, checking each claim against the code.
3. Point docs/rules-history.md's four "see HANDOFF.md" lines at the archive.
4. Add one rule line to AGENTS.md §1: HANDOFF.md keeps the current state and the last four weeks of sessions; older
   sessions move to docs/handoff-archive.md.

#### Decision for the owner

- **A. Trim as above** (recommended): HANDOFF.md becomes about 35 KB, everything older in the archive.
- B. Archive only, no rewriting: move the 107 November sections and leave the kept ones as they are (about 62 KB).
- C. Leave HANDOFF.md as it is.

## docs/carpentry-core-proposal.md

### Carpentry proposal: carved village signs (approved and built, 4 December 2026)

Luke approved this as written. It is built in `js/carved_signs.js` (two planks a carving, motifs by building, appearance only).

Carve a sign for a restored building by choosing a motif based on what happens there, then see your sign hanging outside when you return.

Use the existing Carpentry workshop to choose the building and preview the carving. The existing village scene can display it. A player who skips carving sees the ordinary restored building. Choosing a different carving later would replace the sign.

This gives Carpentry a visible piece of work the player can recognise in town. Voyage speed and cargo belong to Sailing and its fittings. A matching pair of items already earns Crafting’s jewellery bonus. Smithing’s shared-heat batch already rewards combining inputs to save coal. Choosing a sign changes the appearance of one building and has no effect on any of those mechanics. The existing shallow-water refit remains the current Carpentry benefit while this proposal awaits approval.

## docs/desktop-ui-review-2026-12-01.md

### Idlewick desktop interface review · 1 December 2026

Idlewick's desktop layout has a useful foundation. The skill rail gives every skill a direct route, the Now card shows what is running, and the quest journal keeps the list and selected story side by side. The review starts with what happens when a player enters a screen at a short laptop height, then checks how the same screen uses extra desktop width.

#### Priorities

| Priority | Area | What happens now | Recommended desktop change |
| --- | --- | --- | --- |
| 1 | Work scenes and primary controls | A short scene can hide the top of a tool swing. On dense making pages, extra preparation and requirement text can also push Cook, Make or Stop down inside the panel. | Reserve room for the original work pose. Give the selected task, its immediate requirement and its primary button fixed positions. Put long explanations and route details in the existing caption area. Use additional width to show more catalogue choices. |
| 2 | Shop | The Skill upgrades shelf starts with a wall of skill buttons above the catalogue. The Shop shortcut is already one click away, but comparing next upgrades across skills takes several more clicks. | Show a short list of skills with an available upgrade first. Keep all skill families a single selection away. Keep the selected upgrade, what changes and a single cost row visible together. |
| 2 | Combat | The location picker displays many individual Track buttons at once. When starting out, this competes with the quest target and the action for the current area. | Give the selected area one main action and the selected creature one secondary Track action. Keep the creature’s icon clickable for its Field Guide entry. Place Retreat and Auto-eat in stable positions during a fight. |
| 2 | Town Projects and travel | The map’s repeated “Needs” pills compete with the buildings themselves. Several destinations repeat their map state in a separate button list. | Put the strongest marker on sites where the player can deliver something now. Give other sites a quieter marker and put the next needed material in the selected project panel. Keep one clear travel action beside the selected destination. |
| 3 | Museum and Field Guide | The Museum’s empty slots cover most of the page even when only a few entries are found. In the Field Guide, the next milestone can compete with lower-priority completion data. | Start each wing with its featured find and next donation. Keep the full collection grid available within that wing. Give an open Field Guide entry one clear next milestone and keep its combat or gathering route visible. |
| 3 | Quests | The desktop list and detail work well together. For an accepted quest, the next objective can still sit below a substantial block of dialogue. | Put the tracked objective and its exact activity link above the story for active quests. Keep the villager's writing and the full chapter available in the same detail panel. |
| 3 | Wide and high-density displays | Extra width is most useful for catalogues, equipment comparisons and maps. Text and controls still need to work when the player chooses a larger interface setting. | Let catalogues gain columns while keeping readable line lengths in dialogue and help. Check normal and enlarged interface size, keyboard focus, and crisp sprites after resize. |

The Larger interface setting currently has no effect at 1280 × 720 or 1366 × 768 because every setting hits the same 85% scale floor. At 1440 × 900, Larger increases the displayed size by about 1.5%. Apply the preference to the fitted size, then let secondary panels reflow so laptop players can enlarge labels and controls without hiding primary actions. Check this with both standard and Retina pixel densities. A Retina screen can still have a narrow layout because its physical pixel count and browser viewport width are separate.

#### What changed during this pass

The workbench provides a deeper visible area on desktop. Fishing reserves extra height for the backswing, and Sailing reserves height for the rigging. Woodcutting keeps Claude's original raised axe, contact pose and timed hit sound. The active scene follows the actual gathering target or recipe when a task changes. The Now card routes an Herbalism recipe to the Herbalism workspace. Game timing, yields and reduced-motion preferences retain their existing behaviour.

The earlier phone observations remain in the original visual audit for a separate phone build.

#### Verification scope

The browser review compares 1280 × 720 and 1920 × 1080 layouts with fresh and granted-progress profiles. The wider sweep covers 1366 × 768, 2560 × 1080, 2560 × 1440, 3440 × 1440 and 3840 × 2160, plus 1440 × 900, 1512 × 982 and 1728 × 1117 at 2× device pixel density. These are browser viewports measured in CSS pixels. The Retina-style cases check high-density rendering in Chromium. Native macOS and Safari remain separate validation targets.

The screenshot fixtures grant levels, items and early-town progress to expose controls. They are separate from the normal Chop and Resume regression paths.

## docs/experience-assessment.md

### Experience assessment: enthusiasts and genre sceptics (Nov 2026)

Baseline commit `f8197ac`. Two design perspectives, not real players: **Player A** knows idle and RuneScape-style games and wants depth, efficient routes and mastery. **Player B** doubts idle games and needs a clear reason to care, early agency and rewards that feel earned. No feedback was collected for this document. Everything marked *evidence* comes from the deterministic simulators in `scripts/`.

#### Prioritised findings

| # | Problem | Who it hurts | Status |
| - | ------- | ------------ | ------ |
| 1 | **The first boss could not be beaten at its gate.** A purposeful beginner reached combat 10 in 28 minutes, then the game's own forecast gave 0 wins in 96 fights; even full bronze armour, a warhammer and 15 cooked shrimp only reached 25%. Grubnash had four times the health and hit of anything else in Willowbrook. Every later boss is 1.3 to 2.7 times its region's health and about 1 times its hit. | Both. B quits at a wall that looks fair, and A finds the opening's pacing broken. | **Fixed** (tuned, evidence below). |
| 2 | **Preparation was a list of facts, not a decision.** The boss card showed health, food, weaknesses and counters, but never said which step would help most or whether the player could afford it. | B could not tell what to do. A had to work it out by hand. | **Fixed**: preparation steps from the real save. |
| 3 | **Every Hero level was a sticky full-screen modal.** About 7 interruptions in the first 15 minutes. Several Hero levels from an absence each queued their own reveal, and only the last kept its unlock list. | B (interruptions), and relaxed play generally. | **Fixed**: full reveal only for unlocks and every fifth level, a compact card otherwise, and combined offline cards. |
| 4 | **The opening had tasks but no reason.** First Steps was "catch shrimp, chop logs". Finished quests went to the bell, so nobody acknowledged the work. The earliest discovery needed Woodcutting 10 and up to 1,500 chops. | Mostly B. | **Improved**: villager motive, thanks lines, an early discovery with a choice. |
| 5 | **The return summary said what happened but offered one path.** | Both. | **Improved**: "Other good options" with real costs. |
| 6 | **About half the interface icons were unfinished line glyphs** (close, lock, check, info, item categories…). Button choices had text only. | Both (polish and readability). | **Fixed**: all 83 icons are pixel art (enforced by test), and choices carry icons. |
| 7 | **The late bosses depend on counters.** With region melee gear at the requirement, the win rate falls from 46% (Frostmaw) to 17% (Morwenna), 4% (Pyrrhax) and 0% (Zephyrion, Hollow King). These fights are designed around elemental, ranged and phase counters. The simulator does not use counters, so this is **not proof of a spike**. | A (late game). | **Measured**: with counters, not a spike (see below). |
| 8 | **Bestiary mastery and companions have no visible goals.** Slayer stars (+4% damage at 10, 50 and 250 defeats) and the six research stamps exist but are not framed as objectives. | A. | **Proposal only** (mechanical rewards need approval). |

#### Improvements in detail

Each change below covers the current experience, why it hurts, how the change helps each player, the existing systems it builds on, and how it was verified.

##### 1. First boss rebalance (authorised by the lead brief)
- **Before:** the gate (combat 10) took 28 minutes, with 0% wins on arrival and 25% when fully prepared. The quick early quests then led to a long, unwinnable grind.
- **Change:** Grubnash now opens at combat 8, is shown as level 12 (was 16), and has 20 health (was 28), a maximum hit of 3 (was 4), attack 7 (was 10) and defence 6 (was 8). His War cry, his enrage below half health and his crush weakness are unchanged, and so are his drops. `js/data.js` and the quest text.
- **A:** preparation still matters (18% unprepared, 92% prepared), so efficient play is rewarded. **B:** a wall becomes a goal reachable in one session.
- **Systems:** the existing `mon()` scaling, `DQ.forecast` and the boss gate. No progress is removed: a defeated Grubnash stays defeated and nothing is reset.
- **Verification:** `node scripts/sim-opening.cjs` (96 forecast fights per row). The new regression check covers the gate and the stat ceiling.

| At the gate (simulated beginner) | Before (combat 10) | After (combat 8) |
| --- | --- | --- |
| Minutes to reach the gate (fighting) | 28 (20) | **21 (13)** |
| As reached | 0% | 18% |
| + 15 cooked shrimp | 0% | 26% |
| Bronze helm, body, legs and shield + 15 shrimp | 1% | 68% |
| **Follows the new advice** (set + bronze warhammer + 15 shrimp) | 25% | **92%** |
| Full bronze + 15 shrimp + 3 levels | 8% | 79% |

Old Tusk stays the next step up: 42% at his gate with Willowbrook gear, 96% with three more levels (`scripts/sim-bosses.cjs`).

##### 2. Preparation steps (presentation of existing mechanics)
- **Before:** "Health 5 / 11 · 52 health of food", weakness chips and a forecast that read only "Dangerous".
- **Change:** `DQ.prepAdvice(monId, forecast)` gives up to three concrete steps, in order of usual impact. It reads only the real save: rest to full (with the real recovery time), equip owned armour, buy shop armour for empty slots (only called affordable when it is, otherwise "Save for armour" with the gap), switch to or buy a weapon matching the weakness, train Magic or get a staff for an elemental weakness, and bring more food. The forecast result now reads "Estimate: … Most useful next step: … Not a guarantee." The boss special is spelled out: when it lands, roughly how hard, and which abilities stop it at which level. The Home objective uses the same advice.
- **A:** a fast, honest checklist that stays in step with the simulator. **B:** "Buy armour for your empty slots (185 coins). You have 579" is something you can act on.
- **Midgame example (Frostmaw, combat 46):** "Rest to full health first: Health 24 / 40. You recover about 48s outside combat", then "Train Magic to 35 for Fire Surge: Frostmaw is weak to fire. Magic 30 / 35." It never suggests an unlearned skill: without Magic unlocked, only the rest step appears.
- **Verification:** a regression check confirms low health comes first, an unaffordable set is never called affordable, the advice names the weakness and the save is unchanged. Browser screenshots at 1440 (dark) and 390 (light).

##### 3. Calmer level-ups (AGENTS rule kept: always visible, unlocks explained)
- **Change:** `DQ.heroRevealWorthy`. The full Hero reveal appears for levels that unlock something and every fifth level. Other Hero levels show a compact card that appears even with notifications off. Offline Hero levels merge into one "Hero levels 4–9!" card listing every unlock. Skill level cards were already merged.
- **A:** no change in information. **B:** from Hero 2 to 11 (the first ~28 minutes in the simulator), full-screen reveals drop from 10 to 4 (Cooking at 3, 5, Mining at 6, Farming and 10).

##### 4. Opening arc (words and one small discovery)
1. **Personal reason:** First Steps now explains that goblins smashed the well's winch and Elder Wren needs timber.
2. **Purposeful gathering:** the logs feed the well project (20 logs and 25 coins already).
3. **Decision:** Wren's thanks names the trade-off: the well (faster resting) or coins for armour. The goblin satchel discovery (1 in 3 per goblin, guaranteed by the fourth) offers *+60 Attack and Defence XP* or *+40 coins*.
4. **Short challenge:** Goblin Menace, then Grubnash at about 21 minutes.
5. **Visible consequence and acknowledgement:** villager thanks lines on First Steps, Goblin Menace, The Hungry Cook and The Chief's Last Stand appear as a card, not in the bell.
6. **Curiosity:** the satchel note foreshadows the War cry. Orrin's victory line points at whatever is trampling Mossbarrow's fields (Old Tusk).

##### 5. Return summary trade-offs
- `DQ.returnChoices()` adds up to two options under the existing next step. One is a restoration you can afford now, naming the coins it would take from gear, or else the closest one with exactly what is missing. The other is a skill at least 50% of the way to a level that unlocks something, with what it unlocks. There are no streaks, timers or expiring offers, and the offline cap is unchanged.

##### 6. Icons and choices
- All 83 interface icons are pixel art (`js/pixel_world.js`). Item-type icons reuse the item sprite, and glyphs (close, lock, check, info, skull, sun and moon, save, flag, town, barn, candle, fire, nest…) are drawn in the shared palette with top-left light. `tests/art-pixel.cjs` now fails if any icon is missing.
- The action bar shows the task's own item art without a tinted tile, and its stop button uses the new pixel close icon.
- Every button choice (training focus, eat threshold, stop rule, pace, spells, item categories, settings, travel, projects, rooms, workers, skills) carries its menu icon.

#### Skill audit (unlock → first action → next levels → why return → supports)

| Skill | Unlock | First action | Next goals | Why return | Supports |
| --- | --- | --- | --- | --- | --- |
| Hunting | 10 combat victories (shown on Home's unlock roadmap) | Explore a hunting area | Encounter tiers and companions | Bonded companions and their perks | Combat (beast bonus), collections |
| Exploration | 25 fish and 25 logs | Chart a road or habitat | Discoveries (+120 XP each) | Secrets and regional rewards | Adventures, discoveries |
| Herbalism | 20 crops harvested, then the Scholarship research | Brew a first remedy | Potion tiers | Buffs for hard fights and gathering | Combat preparation, farming demand |
| Enchanting | 30 crafts and 20 smithing actions | Bind a rune to gear | Gem tiers | Strengthen gear you already own | Every combat style |

Weakness: Herbalism and Enchanting arrive with no named first target, and the preparation advice does not yet suggest potions or enchantments. That is a sensible next extension (presentation only).

#### Proposals that need approval (not implemented)

1. **Bestiary mastery objectives:** three goals per creature (10, 50 and 250 defeats already give slayer stars), with the reward shown before you start. A new reward, such as a trophy furnishing or a cosmetic title, is a new effect, so it needs approval.
2. **Companion distinctness:** give each curated companion one unique, readable effect in place of the shared small percentage bonuses. This is a mechanical change.
3. **Counters may be too strong (measured, not changed):** see "Late bosses with counters" below. A possible retune would make counters a big advantage rather than a near-guarantee. That's a balance change, so it awaits your call after playtesting.
4. **Keep or remove the satchel rewards:** +60 Attack and Defence XP, or +40 coins. Both are tiny and removable in one line.

#### Remaining weak stretches
- Mossbarrow to Saltmere (Hero 18–30) has the fewest stories. The Bramble Mill adventure is the only thread.
- Hero 46+ (late Ironpeak) was flagged as thin earlier and is unchanged.
- Herbalism and Enchanting first steps need named targets.
- Counter play makes the bosses before the Hollow King near-certain wins. Whether that feels rewarding or too easy is a playtest question.

#### Late bosses with counters (`COUNTER=1 node scripts/sim-bosses.cjs`)

The simulated hero stands at each boss's requirement and follows the field guide: the matching spell (with staff), a bow and arrows against pierce, or the matching melee weapon. Gear comes only from that region and the one before, plus 15 of the best cookable food. The counter skill is set to keep combat level at the requirement. Abilities slotted: Focus and Ward, Pin, Aimed and Keep Distance, or Power, Bash and Brace.

| Boss | Counter used | Win at requirement | Food per win | +3 levels |
| --- | --- | --- | --- | --- |
| Grubnash | Bronze warhammer | 100% | 1.7 | 100% |
| Old Tusk | Oak bow, iron arrows | 100% | 1.4 | 100% |
| Barnacle | Oak staff (Spark, storm) | 100% | 8.1 | 100% |
| Frostmaw | Willow staff, Fire Surge | 100% | 1.5 | 100% |
| Morwenna | Maple bow, adamant arrows | 100% | 2.5 | 100% |
| Pyrrhax | Yew bow, rune arrows | 100% | 3.8 | 100% |
| Zephyrion | Magic bow, astral arrows | 100% | 2.7 | 100% |
| Hollow King | Elder staff, Aether Blast | 67% | 13.3 | 79% |

**Reading:** with plain melee the later bosses look like walls (0–46%). With the field guide's counter they are near-certain wins. The design intent (bosses as counter checks) works, but the gap is very wide. One caveat: this assumes the player has trained the counter style as far as their melee, which a melee-only player will not have done.


#### Review response (from build 438b1e1, provisional 7.5/10)

No newer commits existed beyond two cosmetic ones (badd31b, 37c0acf) when this pass began. None of the numbers below come from players; they come from the real page in a browser or the deterministic simulators.

##### Confirmed problems and their causes
1. **Gale (Storm feather) did nothing.** `skill_expansion.js` loads after `engine.js` and redefined `DQ.combatInterval` without the Gale multiplier. The earlier regression passed because its harness never loaded that file. Fixed by keeping one definition in `engine.js`. `tests/ui-effects.cjs` now drives the real page in the shipped script order, and it fails when the old override is restored ("Gale: 1520ms → 1520ms").
2. **An audit of every unique effect and companion trick** in live play, offline catch-up and forecasts, plus removal, swaps and save/reload. 19 effects (18 exercised in fights, plus Gale's interval) and 16 of 17 tricks are exercised in the browser. Night study was checked by reading the code only (it scales research progress inside `DQ.researchTick`). Gale was the only effect that never applied. Five descriptions understated or hid their numbers (Venom, Ember arrows, Twin cut, Frostbite, Riposte), and four companion texts were vague or inaccurate (Fetch, Night study, Heckle; Early riser was already right). Each now states its magnitude, frequency and condition. Effects now show when they happen: green "+N" splats for healing, poison ticks, Twin cut and Arc labels, thorns and riposte numbers, and "Stunned" over the enemy.
3. **Boss advice described the old multipliers** ("+50%", "half damage") after bosses moved to ×1.3 / 70%. All guidance (field guide, matchup lines, preparation steps, study notes, the Elemental Focus description) now reads from one table, `D.TYPE_RULES`, which the engine also uses.
4. **Preparation advice had blind spots.**
   - It never suggested a bow against a pierce weakness (it read a weapon-type field that bows lack).
   - It could recommend a bow without arrows, or a spell without enough runes.
   - It only knew about raw shrimp.
   - It never mentioned ability slots, which turned out to matter more than anything else (below).
5. **The earlier "plain melee 0%" evidence was misleading:** those runs slotted no abilities at all.

##### Boss preparation: is it a real choice? (`COMPARE=1 PARTS=1 node scripts/sim-bosses.cjs`)
The simulator now loads the same gameplay systems as the page (field guide, enchantments, adventures, companion tricks). Each row is 96 forecast fights at the boss's requirement, with region gear.

| Boss | No abilities | General (abilities, 15 food) | +25 food | +Might/Haste | +3 enchants | Counter | All alternatives | +5 levels |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Frostmaw | 0% | 25% | 86% | 78% | 41% | 94% | 100% | 68% |
| Morwenna | 0% | 59% | 90% | 88% | 64% | 88% | 100% | 83% |
| Pyrrhax | 0% | 27% | 81% | 64% | 34% | 98% | 100% | 59% |
| Zephyrion | 0% | 26% | 79% | 67% | 41% | 85% | 100% | 49% |
| Hollow King | 14% | 100% | 100% | 100% | 100% | 89% | 100% | 100% |

Preparation costs, from the game's own numbers:
- **Counter:** train a second style to the requirement level from scratch (372k XP at Frostmaw, 27M at Zephyrion), plus the gear.
- **Potions:** 270 coins of Might and Haste, but Herbalism needs Scholarship research first.
- **+3 enchants:** two each of sapphires, emeralds and rubies, plus runes.
- **More food:** ten more cooked fish.
- **+5 levels:** 0.97M XP (Frostmaw) to 68M XP (Zephyrion).

Reading:
- **No style is mandatory.** A melee player who slots their abilities and brings more food wins about 80–90%. The counter's advantage is efficiency: fewer supplies per win.
- **Abilities were the trap:** with none slotted, the later bosses are unwinnable. The preparation advice now raises empty slots, abilities that don't work with the current weapon, and specials nothing answers.
- **Failure now teaches:** a boss defeat names the most useful change.
- **Early bosses** (Old Tusk, Barnacle) are won by every level-appropriate build; the counter only saves food.
- **The final boss is the easiest of the late bosses** for a melee player in region (astral) gear, and the magic counter is weaker than melee there. This points to late-game magic falling behind (see proposals).

##### Proposals awaiting approval (not implemented)
1. **Hollow King retune.** Candidates (general / magic counter / all alternatives): today 100% / 89% / 100%; health 560 & max 38 → 77% / 33% / 100%; health 620 & max 40 → 63% / 5% / 100%. Because magic collapses at these values, I recommend looking at proposal 2 first.
2. **Late magic investigation.** Elder staff plus Aether Blast at Magic 92 trails astral melee badly. This needs a style-parity check before any boss retune.
3. **Stacking every preparation guarantees victory** (100% for every boss). Accept it, since preparing is the point, or ask for a small tax (for example, potion durations that cover one fight rather than twenty minutes).
4. **Healing draught as an emergency drink in combat** (auto-drunk below about 25% health, after food runs out). Today it is manual only, which makes Herbalism's first potion weak.
5. **Bestiary understanding objectives** (one per entry, optional, each with a fair alternative):
   - **Regular creatures:** "Defeat it 10 times using its weak point" or "reach 50 defeats". Reward: the Field notes research stage early, paying the existing per-stage coins.
   - **Bosses:** "Answer its special 5 times (Brace, Shield Bash, Arcane Ward or Frostling)" or "defeat it 3 times". Reward: the Legend stage early and a gold rim on its trophy.
   - **Avoided:** full-health and no-food conditions (punitive and easy to miss).
   - **Tracking:** two counters per creature in `S().beast` (save-compatible).

##### What changed for the player
- **Home:** one "Next step" card with what to do, why (Elder Wren's broken well), how you'll know it's done ("0/5 shrimp and 0/5 logs") and a sentence on stopping. The destination sits below as smaller buttons. The separate welcome panel is gone, and "Explore other suggestions" waits until First Steps is done.
- **Herbalism:** a three-step first-goals panel (research, Healing draught with materials and where to get them, then Potion of Might and when it's worth it).
- **Enchanting:** each worn item shows what the next rank adds, its share of the item's bonus, materials held, and the best first item.
- **Advice:** owned potions, a ready enchantment or a brewable Might are offered only for a boss you're likely to lose to.

##### Remaining weak stretches
- Herbalism's first useful potion is still a long way off (Scholarship at Hero 16, then Tier II research).
- Hero 46+ (late Ironpeak) is still thin, and late magic may be underpowered.
- Companion tricks are small (Gobbo's heckle barely moves a boss fight). That's by design for now.


##### Decisions implemented (owner approval, Nov 2026)
1. **Healing draught as an emergency drink:** drunk automatically once food runs out and health drops below 25%, at most once per fight. It applies in forecasts and offline, shows a "Draught +N" splat, and the item text says so.
2. **Late magic: the gap was a simulator artefact.** `PARITY=1 node scripts/sim-bosses.cjs` compares the three styles at the same combat level (the combat formula counts Ranged and Magic at 1.5×, so a mage has a higher Magic level than a fighter's Attack). Against each boss with its weaknesses removed, ranged and magic match or beat melee at every boss (table in `docs/economy-evidence.md`), so no change was made to magic.
   - **Real defect found:** a pure ranged or pure magic hero can only reach combat 97, while melee reaches 113, so the Hollow King's old requirement of 105 locked pure archers and mages out of the final boss. It is now 97 for every style, and a regression enforces it.
   - **New finding (not changed, needs a decision):** at the same combat level, melee is the weakest style at most bosses (general melee 23–75% against 98–100% for ranged and magic).
3. **Hollow King retune:** requirement 105 → 97, health 434 → 580, max hit 32 → 36. Melee general build: 100% → 50%; +5 levels: 81%; all preparations: 100%; ranged and magic: 100%. His phase weaknesses are unchanged.
4. **Stacking preparations:** accepted as is. Each preparation on its own still leaves real risk.
5. **Bestiary understanding:** one optional objective per creature in the field guide, with the reward shown up front.
   - **Ordinary creatures:** 10 wins whose finishing blow used a weak point, or 25 more defeats after its weak point is known.
   - **Bosses:** answer the special 5 times (Brace, Shield Bash, Arcane Ward, or survive it), or defeat it 3 times.
   - **Reward:** the next research stage early (with its usual coins); bosses also get a gold-rimmed trophy and a journal line.
   - **Tracking:** `S().beast.weakWins` and `S().beast.answered` (older saves start at zero).

#### Experimentation, goals and the combat page (Nov 2026)

What has improved, and how far the evidence goes:
- **Trying a different setup costs one click.** Saved preparations apply owned items, take them from the bank, show what is missing or locked, and can be undone. Tests prove that items are never lost or duplicated; whether players come back to them is unknown.
- **A rare find suggests a next step** ("Good for …", Inspect, its source and the first-copy guarantee). This is a presentation change only: drop rates are untouched.
- **Later regions always name a next step**, and up to three optional goals sit beside it. This covers the thin Ironpeak stretch in presentation only. New content is a proposal (docs/proposals.md).
- **Melee is no longer the weak style** (simulated; see economy-evidence). Frostmaw remains the exception at 80%.
- **The combat page answers "how strong am I in this style?" in one place**, and each combat skill appears once. This is verified in the real page at 390, 1440, 2560 and 3440 wide in both themes (ui-current, ui-audit). Whether people read the split as intended is untested.
- **The opening is slower** (Fishing level 4 at 4 minutes instead of 7). That responds to one playtester's report. The right pace still has to be found through play.

What still needs to be earned through play: whether experimentation and optional goals give people reasons to return, and whether the slower opening keeps both impatient and patient players. No sessions have been run for this build.

## docs/experience-review-2026-11-19.md

### Connected experience review — 19 November 2026

Baseline: main `10dc23c`, committed 19 November 2026 at 07:04:47 GMT. Scope: all 21 skills, 133 quests, 463 item definitions, the eight-region journey, preparation, shops, restoration, discoveries, collections, offline return and save continuity. The subsequent player notes are part of this same review.

This is a code, browser and scripted-progression review, not a human playtest. Rendering a late-game fixture does not demonstrate earning it, and a scripted journey does not establish enjoyment or retention.

#### Findings and changes

| Player-facing problem | Result |
|---|---|
| Bronze-bar information could be clipped beneath its scene | The selected activity reserves space for its caption; actual ingredients lead the detail before secondary use notes. Original art and readable type remain. |
| Locked field charts replaced their entire detail with a lock | Locked previews retain named inputs, counts and source routes. Unknown outputs remain concealed. |
| Delivery quests could conceal another skill requirement | New quest eligibility includes the actual production/gathering prerequisites behind missing deliveries and recipe inputs. Teacher quests remain exempt from requiring their own taught skill. Accepted quest progress is preserved. |
| Found recipes were hard to find and looked like level unlocks | Discovered recipes have their own shelf and book marker. Known patterns retain their identity while missing materials/levels still block production. Found patterns are removed from ordinary level-unlock announcements. First discovery queues a short original-art reveal with an exact recipe route; quiet/offline discoveries and notification settings remain quiet. |
| Staff supplies depended on repeated purchases or Crafting 8 / quartz | **Magic → Runes** offers a Magic 1 copper batch: 2 copper ore + 2 logs → 16 runes, 6 base XP, 4 seconds. Magic 10 introduces 3 quartz + 4 logs → 40 runes. Existing `craft_runes` ID and completion event remain, so older mastery and quest targets still work. Advanced Enchanting/Scholarship batches remain optional. |
| Exhausted arrows/runes left Home saying to train | Supply guidance equips owned ammunition, selects real affordable stock, or follows the mining introduction and gathers rune inputs. Navigation alone never buys or spends. Useful larger batches are preferred; low-money reminders do not trap players in one-item purchases. Later-region ammunition advice checks local stock. |
| Random opportunities felt like small administrative cards | Opening an opportunity presents a full scene with explicit choices. The real atomic outcome replaces the choice in that scene. Pending opportunities can still wait; closing does not choose, lose or expire them. Return summaries route into the scene rather than offering a competing inline decision UI. |
| Combat showed neither DPS nor a clear damage-growth explanation | The training area shows estimated ordinary DPS, hit chance and maximum hit against the selected creature. Its tooltip states exclusions. Relevant level notices show equipped accuracy/max-hit before and after, including when rounding prevents an immediate max-hit increase. |
| Shop shortcuts floated within skill information | Shortcuts occupy consistent header positions; they do not float among descriptive paragraphs. |
| Early Farming felt slow | Potato, onion, cabbage and wheat planting/harvest XP receive a 25% increase (rounded per action). Timers, yields, seed prices, workers and later crop rewards are unchanged. No retroactive XP grant. |
| Tempered/fine bronze weapons shared identical material requirements | Fine bridge weapons now require more of their tier's bar than the tempered bridge. Shop equipment is ordered by required level, then price/name within that level. Different styles and sidegrades still require comparison. |
| Early material upgrades depended on Smithing's Hero 12 introduction | **The Cold Forge moves to Hero 4**, after the existing free-pickaxe quest. Copper, tin and timber still have to be earned; the quest, material costs and crafting actions remain. Existing unlocked Smithing is retained. |
| Each encounter/level tick rebuilt the combat page and restarted bars | Encounter, quest and level refreshes update the foe/header/progress in place. Training bars, the arena and equipped-gear controls retain their DOM identity. Deferred refreshes also check the current page, preventing a prior activity's timer from rebuilding Combat. |
| Magic kills appeared before projectiles arrived | Visual health/encounter changes and the death exit wait for the existing attack-impact time. Simulation timing, rewards, damage and offline outcomes are unchanged; reduced motion skips the delay. |
| Melee level notices appeared while using Magic | Ordinary Magic attacks were verified to award Magic, not Melee. Quest rewards can independently award Melee; those level notices now identify the quest rather than implying the current staff trained it. |
| Some creatures faced away | The revised chicken is drawn facing right, but an old exception treated it as left-facing. Battle rendering now mirrors the canonical sprite consistently, including unknown previews, without revealing their names. An explicit art-facing override is available for future left-facing drawings. |
| Standing was repeated on individual buildings | One standing bar lives in the village map header. Building cards retain their actual supply benefit and costs; repeated standing badges are removed. |
| Activity Guide bars stopped appearing/updating | Guide fills exist from the first action and update their percentages, pips and accessible descriptions in place. They no longer depend on a later page rebuild. |
| Town projects lacked an introduction | First entry offers a brief, once-only explanation of contributions, restoration, standing and pinning, through the existing tutorial settings/reset behavior. |
| Feathers pointed back to observations needing a feather-funded chart | Direct obtainable sources take priority over incidental observation outputs. Ingredient hints use the same resolver as their actual route. Crop/livestock hints retain their true levels. |
| Preparation said a weapon was affordable using only its coin price | Advice totals coins and actual shop materials, checks every missing material route, and keeps usable owned counters ahead of blocked purchases. |
| Later boss guidance skipped the quest introducing it | The selected boss goal follows the existing prerequisite quest chain: accept, prepare, complete objectives, claim, then the boss quest. A blocked skill routes to its actual introduction/activity. Ready boss rewards remain claimable after the region opens. |
| An inn contribution could be requested twice | Advice uses the remaining contribution, rather than asking for the original twelve shrimp after some were delivered. |

#### System connections reviewed

| Skill/system | First purpose and ongoing connection | Review conclusion |
|---|---|---|
| Fishing | Starter food → Cooking; surveys, suppers and voyage supplies later | Strong early purpose. Repeated food preparation can still dominate a combat-only journey. |
| Woodcutting | Timber for restoration; flax for string; later woodwork, traps and tools | Verified an earned flax → string → traps branch. No extra material needed. |
| Mining | Free pickaxe route → copper/tin → bars and early runes | Bootstrap remains ore-free. Earlier Smithing makes the output useful promptly. |
| Cooking | First caught species → meals for preparation; found recipes and farm dishes | Requirements, discovery and recipe identity are now distinguishable. Burn probabilities still need human pacing feedback. |
| Smithing | Hero 4 introduction → bronze bars, tools, weapons and armour | Corrected the early supply gate. Later bars remain tied to mining progression. |
| Crafting | Hettie's Willowbrook flax introduction → string, traps, equipment | Existing introduction can be earned before the first boss; no Mossbarrow dependence. |
| Magic | Starting staff, spells and now early rune inscription; later Alchemy | Self-supply now belongs on the skill page. Higher-tier spell costs remain meaningful and need sustained-play validation. |
| Melee | Starting sword, armour/food preparation, weapon families and counters | Gear costs and counter advice are truthful; damage growth is visible. |
| Ranged | Starting bow/arrows, crafted arrows, local shop stock, counters | Supply interruption now has an exact route rather than a false training instruction. |
| Defence | Shared defensive training, damage reduction and abilities | Training controls stay stable; detailed stats remain secondary. |
| Health | Progress from fights, food capacity and sustainability | Combat-only tests distinguish this from the selected offensive skill. |
| Farming | Seeds and crop choice, food/feed, Herbalism, restoration | Modest early XP change; field/pen layout, tending and bounded pages retained. |
| Thieving | Regional teacher, materials/coins and optional plans | Delivery prerequisites now participate in quest readiness. Non-theft alternatives for optional plans remain. |
| Hunting | Three crafted traps plus Combat 8 → field materials; later trap grades | Existing trap wear/material focus and offline integration tests retained. No additional clicking minigame. |
| Beastmastery | Crafted preparation plus Combat 10 → curated companions, bonds/jobs | Existing roster, deliberate training and assigned-only bonuses remain. No mass generic-creature collecting system introduced. |
| Exploration | Gathering and Mossbarrow → regional charts, observations and routes | Survey inputs are visible; feather self-reference removed. One-time charts continue to count from acquisition history. |
| Scholarship | Hero 12 and studied creatures → deliberate research and advanced recipes | Existing family/rank structure retained. Not every long research wait has been validated for enjoyment. |
| Herbalism | Harvest/Farming milestones → bait, scent, calming preparations and wards | Cross-skill uses remain real rather than new passive counters. Resource prerequisites participate in new quest offers. |
| Enchanting | Craft/smith action milestones → equipment effects, refits and study batches | Existing study/commission distinction retained; not renamed into a separate Runework skill. |
| Carpentry | Owned bronze handsaw → frames, fittings and boats | Smithing availability improves the first saw's supply chain; no alternate scheduling system. |
| Sailing | Saltmere + skiff → charted routes, cargo, useful provisions | Existing return times, cargo rules and crafted preparation retained. Late voyage pacing is fixture/integration coverage, not an earned two-hour journey. |
| Village/restoration | Earned inputs → visible repairs, standing and supply access | First-use explanation and one village-level standing display; existing scenes/voices retained. |
| Quests/story | Main conversations, side stories, objectives and rewards | No new blanket cutscenes. Offer readiness now considers input chains; regional next steps follow existing story prerequisites. |
| Field guide/towers | Optional understanding, counters, collections and exclusive prizes | Existing rewards and earned-only recovery preserved. No boss-exclusive items added to ordinary shops. |
| Shop/inventory/bank | Stable shelves, real costs, comparisons and exact destinations | Ordered equipment, distinct bridge costs and actual material-aware guidance. Existing conservation/save-failure tests retained. |
| Offline/returns/saves | Actual work, optional persistent opportunities and atomic decisions | Existing cap/schema/storage bridge retained. Event presentation changes do not invent rewards or expire choices. |

#### Evidence and reproducibility

- `scripts/review-opening.cjs` loads the complete standalone browser build for fresh Sword/Bow/Staff heroes, follows Home guidance for up to 120 simulated minutes, uses real resource costs and uncached battle forecasts, and sells junk only. It excludes reading/navigation time, disables tutorial/story interruptions for the harness and grants no XP/items/unlocks. The seed is reset immediately before the synchronous simulation. Forecast draws and changed routes affect subsequent randomness, so these are illustrative policy runs, not statistically controlled balance estimates.
- A baseline can be supplied through `BASELINE=/path/to/original-standalone.html EVIDENCE=/tmp/before.json`. This is an isolated test artifact, never another delivery checkout. The pre-change bow/staff policy runs exhausted ammunition/runes and kept receiving training advice at Combat 6. That is a guidance failure, not proof players could not find a shop themselves.
- `scripts/review-preparation.cjs` takes a fresh Sword hero through First Steps, Hettie's flax/string introduction, three crafted traps, the well restoration and the earned mining pick. Seed 23; no granted progression. The initial review run completed that branch in about seven minutes of simulated work, excluding reading time. It does not claim Hunting itself is unlocked: its Combat 8 requirement remains.
- `tests/opening-routes-ui.cjs` scans all 463 item sources at fresh and advanced fixture states, checks concrete restocking/material advice and follows the regional quest chain. Advanced fixtures are explicitly granted test progress.
- `tests/player-feedback-ui.cjs` reproduces the player-reported requirement, recipe, rune, combat, Guide, village and encounter problems in the rebuilt game. It checks DOM identity/position after page-entry motion settles. Screenshots from this suite use granted system-specific progress and are presentation fixtures, not normal progression evidence.
- `scripts/sim-economy.cjs 24` remains a supply/coin model that grants region access at Hero checkpoints and sells without spending. Its reported 24-hour purse is not a forecast of a normal combat playthrough. It does not measure Farming enjoyment or the new rune route by itself.

#### What still needs to be earned in playtesting

1. The stretch between Grubnash and Old Tusk remains much more repetitive for a player who follows only the boss objective. The regional story now gives that work context and rewards, but it is not evidence that the entire stretch is fun. Observe whether players discover useful preparation/side pursuits voluntarily before adding more systems or blanket XP acceleration.
2. Test the complete staff loop with real players: does gathering and batching runes feel like preparation, or a recurring chore? The shop is a fallback, not the intended only source. Do not make late spell costs trivial based on a single short run.
3. Compare the modest crop XP change against an unchanged build with a farmer who tends multiple plots and a casual player who checks in occasionally. Later Farming levels have not been declared solved.
4. Full-screen opportunities are explicitly requested, but test whether frequent returns create too many interruptions. Keep the ability to defer, preserve pending choices and avoid risk before an explicit decision.
5. Test whether DPS/accuracy explanations help players choose gear without implying one universal best weapon. Special properties, counters and abilities deliberately remain outside the ordinary-DPS estimate.
6. Validate narrative memory, character attachment, meaningful stopping points, keyboard/touch use and longer-term fatigue with human enthusiasts and sceptics. No participants, quotes, enjoyment scores or retention results were fabricated.

No Steam Cloud activation or native Windows/macOS readiness is claimed by this browser review.

##### Recorded opening results

Illustrative Home-guided runs, not target completion promises; see `opening-review-evidence.json` for the compact source data. First-boss minutes include actual simulated preparation but exclude reading/menu time.

| Starter | Before | After | State after 120 simulated minutes |
|---|---|---|---|
| Sword | First boss reward at 25.5 minutes | 23.5 minutes | Hero 20, Combat 14; regional prerequisite completed and Old Tusk quest accepted |
| Bow | Stopped following guidance at 20 minutes with no arrows | First boss reward at 21 minutes; continued | Hero 20, Combat 16; regional prerequisite completed and Old Tusk quest accepted |
| Staff | Stopped following guidance at 22 minutes with no runes | First boss reward at 33.5 minutes; earned pickaxe and made runes | Hero 17, Combat 14; 193 mining actions, 89 crafting events; regional prerequisite completed |

The staff opening remains longer than the earlier 15–25 minute aspiration. This pass makes the route functional and self-supplied; it does not declare that pacing ideal. All three final policy runs reached two simulated hours without the original guidance stall. The staff policy bought 101 items, rather than relying on repeated purchases throughout the run. Regional guidance also points at usable, already-owned improvements before more grinding; it does not automatically change equipment or switch the chosen offensive style.

##### Economy and validation notes

The basic rune batch has base input value 10 and output value 16; quartz has input value 20 and output value 40. Neither ore nor logs are ordinary shop inputs, so these are earned gathering/production routes rather than an immediate buy-input/sell-output loop. Their four-second inscription time also excludes gathering. The first two-hour staff run consumed real inputs and costs. These checks support a functional early alternative to buying every rune; they do not prove the optimal long-term sell/craft strategy.

Final checks: regression (122), quest progression (7 groups/all 133 definitions), crosslinks (19), connected systems (15), hunting/crafting/shop (16), desktop storage, pixel art (8), full ui-fit/ui-current/ui-rules, crosslinks browser interactions (32 layout/theme cases), all-source opening routes and the 12 player-feedback scenario groups. The latter includes an actual discovered-recipe reveal, live projectile-before-exit observation and the Magic Runes workspace at 1280×720 and 390×844 in both themes. Current screenshots were inspected; their granted fixture progress is not opening-pacing evidence.

## docs/muse-december-build.md

### December review build

Baseline for this pass is `dc1da4e` on the desktop line, with `d120c14` as its upstream December review baseline. Existing item, quest, activity and equipment IDs remain valid.

#### Implemented

- The elapsed bands for an absence are 2 hours at 100%, 6 at 50% and 16 at 25%, for up to 9 hours of credited work. A six-hour absence credits four hours. Hero tasks and the village work clock share this budget. Conditions are evaluated at the original wall-clock time as the replay progresses. The 30 November regional-ceiling compatibility stub has been removed.
- Stops record which task ended, why and when. A live defeat schedules five minutes at the hearth, persists through reload and advances the queue once the hero recovers. Unattended fighters withdraw before lethal damage. The three pace floors are 40%, 25% and 15%.
- One restock per activity uses exact, affordable local stock for recipes, arrows or runes. The Gameplay setting can turn it off. The return summary shows each purchase and stop. Recovery never buys a material-gated shop upgrade, accepts a quest, or pays for a story option.
- After First Steps, unanswered modal story, encounter and optional side-job decisions close after 60 seconds. Their existing journal, quest or inbox record remains available. The tutorial stays player-paced. The current reviewed choices are deferrable. A future required decision should only supply an automatic choice when its default is explicitly authored, reversible, and costs nothing.
- New First Steps saves get distinct food and timber objectives. Mabel's cooked shrimp count toward the inn. Wren's logs count toward the well. Accepted earlier quest records retain their original route and counters. The timber route uses five gathered logs to make a stool with Brannoc at the well. The quest action needs no unlocked making skill. Earlier accepted timber quests still ask the player to deliver logs.
- Home retains one next step until First Steps and Grubnash are complete. The Goal Board then combines a dismissible current suggestion, the existing project or quest pin, and a long-term track the player picks (13 Dec 2026: Trophy Hall by default, or Achievements, Museum wings, Beasts kept or Creatures met through a Long-term dropdown, saved in `S.goalLong`; the slot shows the track's live count and opens its page).

#### Opening and Mossbarrow follow-up

- The fresh-hero road now reaches Willowbrook in about five seconds of walking. The original road and scenes are still available from the Journal replay. The first arrival reply remains player-paced.
- Hunter Wynn rewards the existing `Tusks and Trouble` patrol with an Iron sword, Oak shortbow or Oak staff according to the style equipped when the hero claims the quest. The reward preview uses that choice and the quest records the awarded style. A quest already claimed on an older build keeps its original reward history.
- Mossbarrow stew turns a cooked sardine and a loaf into 14 health at Cooking 5. Home offers it when low on food and the ingredients are already in the pack. Old Tusk's training suggestions use creatures at or below the player's Combat level, capped at level 16 in Mossbarrow.
- Home tracks the quest that matches its current suggestion. Travel can now stand on its own even if the player has a different active quest or pin.

#### Evidence and remaining work

The earlier seeded six-hour shrimp fixture yielded 14,021 raw shrimp at Hero 30 and Fishing 33. Applying four credited hours to that baseline yielded 9,161 at Hero 26 and Fishing 29. These figures show the effect of time alone. The old 500-shrimp fixture depended on a regional level ceiling. Use a dedicated economy simulation before changing resource yields.

Four fresh-hero replays used the existing Home-guided policy, seed 19 and 30-second work steps without granted progression. They include the new weapon reward, stew and training guidance. The timber replay started before the hands-on stool action was added. None entered Old Tusk's fight by 90 minutes.

| Route | Grubnash before | Grubnash after | Combat at 90 min before → after |
| --- | ---: | ---: | ---: |
| Sword, kitchen | 23 min | 22.5 min | 15 → 17 |
| Bow, kitchen | 24 min | 25 min | 14 → 15 |
| Staff, kitchen | 32.5 min | 32 min | 12 → 12 |
| Sword, timber | 20 min | 19 min | 15 → 17 |

All four runs are still below Combat 18. The staff run spent repeated intervals gathering and making runes, cooking and returning to combat. The recorded runs obtained none of the new stew under the scripted policy. The boss's own damage and health cannot explain this particular delay because the replays had yet to start its fight. The new recipe and reward are verified separately with browser fixtures.

Two Herbalism recipes already make Trail scent blend, at levels 15 and 20. Goodtrail uses that ingredient. Honey cake was missing from the Hunting guide's recipe table and is now listed. The recipe check resolves every declared input/output against the item registry. The six overlapping combat entries occur across neighbouring areas with different weights. Keep each activity's route valid while auditing encounter distribution and migrating old fixed targets. The existing gathering commission selector filters material sources by eligibility, reach, and discovery before choosing an order.

Continue in this order:

1. Complete the opening's branch-specific rewards with alternate later sources. Keep Wren's letter ahead of the reply and preserve the equipped starter and supplies. Use the four 90-minute fresh-hero paths to decide whether Old Tusk's readiness gate, preparation route or stats need a further pass. The forecast threshold for regional challenges belongs to the mini-bosses.
2. Add depth in the existing systems. Extend Combat tactics with optional triggers while retaining the viable automatic preset. Add Sailing rigs with Storm as the safe default. Separate hunting for materials from capture and trust. Add queued Beastmastery drills without reopening retired expeditions. Maintain all 210 depth milestones and preserve legend leads and their guarantees.
3. Reconcile the quest rewrite against the exact December list of 63 intended quests. The runtime has 148 quests, including 22 marked main and 14 legend leads. The list is needed to identify the intended scope without discarding live content. Finish the lore, decorating, scaled restoration routes, first-use guidance, heists, spot events and notification work around that pass.

## docs/noncombat-pass-acceptance.md

### Non-combat skill pass

The baseline is the packaged game at 126188b. The compatibility check starts that build and the candidate in separate browsers. It compares individual recipe IDs, their order, levels, inputs and outputs, registered rare-find spots, legend IDs and the full reward records for all sixteen skills. It also checks that every old unlock is still listed at its old level and every old item and quest ID exists.

#### Which decisions overlap?

| Skill | What makes it worth playing | Where it meets another system |
|---|---|---|
| Fishing | Learn which bait a fish likes, set pots and chase a heavier catch at a favourite spot. | Hunting also rewards learning preferences. Pots yield fish on a timer and each fishing spot tracks weight. Hunting remembers the quarry’s response to a lure. |
| Woodcutting | Coppice trees when you need straight poles for field equipment. | Crafting consumes the poles to make pots and traps. Carpentry uses timber to build fittings. Neither produces the raw poles. The ancient tree and Mining’s shaft already share a long-goal structure. |
| Mining | Shore up a seam when faster swings are worth the chance of having to clear a collapse. | Smithing consumes the ore. Shoring changes extraction risk, whereas shared heat changes coal use in the furnace. |
| Thieving | Decide when to leave a suspicious mark and when to turn the haul over to a fence. | Sailing trades ordinary cargo. Fences accept stolen goods and mark alertness changes with repeated theft. |
| Farming | Plan neighbouring crops for hybrid seed and choose livestock for traits their young can inherit. | Beastmastery chooses a companion for the trick it brings to work. Cooking consumes crops and Herbalism uses plants, while Farming owns the plot and its growing history. |
| Hunting | Try a lure on a quarry and use its remembered verdict when you hunt there again. | Beast capture and Hunting both use staged encounters, but capture yields a companion while Hunting records lure knowledge and yields materials. This pass preserves the existing encounter implementations. |
| Cooking | Season a batch for healing or practice and choose the travel meal worth taking with you. | Cooking and Herbalism both make consumables. Seasoning changes the planned batch, while a brewer’s level sets draught strength. |
| Smithing | Choose a shared heat when one batch of steel will save coal. | Crafting makes the paired jewellery, Smithing forges gear and Enchanting marks an individual finished copy. |
| Crafting | Work towards a matching gem ring and amulet and decide when their set bonus beats a mixed pair. | The bonus depends on two worn pieces. An inscription belongs to a single copy and survives an equipment change. |
| Carpentry | Build a permanent skiff refit when the time it saves is worth the materials. | Sailing chooses the destination and orders for each voyage. Both can affect journey time, but buying the permanent fitting is a separate decision from sending the ship out. The refit remains a one-time decision. |
| Herbalism | Decide which draught to brew with the strength your Herbalism level gives the batch. | Goodtrail benefits Hunting and Beastmastery. Neither beneficiary determines its potency. Draughts are consumed and inscriptions stay on gear. |
| Enchanting | Choose which individual piece deserves an inscription that changes how you handle that copy. | Smithing and Crafting make equipment. Matching gems change a worn set bonus. Herbalism changes consumable strength. None provides Homeward or Merchant’s ward on one copy. |
| Scholarship | Notice a name or clue in a finished study and choose whether to follow it through the journal. | The ordinary quest system handles acceptance, objectives and rewards. Ignoring the clue leaves study progression open. Leads reuse existing people, places and items. |
| Sailing | Choose what your ship will do at a harbour and how to fit it for the destinations ahead. | Carpentry builds a permanent refit. Exploration uncovers local observation shortcuts. Those shortcuts never replace a sea voyage. |
| Exploration | Revisit a charted ruin to uncover its next stage and shorten future observation walks there. | Ordinary town travel and Sailing still take their original routes. Ruins remember a place, Hunting remembers a lure verdict and the creature guide records an encounter. |
| Beastmastery | Pick a companion whose individual trick suits the job you are about to do. | A captured companion can help another skill. Hunting yields quarry materials, while Farming’s livestock produce and breed on the farm. |

Materials, commissions, rare finds, weather and field-guide presentation are shared across skills by design. They do not by themselves supply a skill’s distinct decision. Several gold rows describe different uses of a decision available at the same level. They do not introduce additional progression gates.

#### Reproduce the comparison

Run `node scripts/check-depth-pass.cjs "/path/to/Task 0 build.html" "/path/to/evidence"` after rebuilding the game. The JSON lists each skill’s before/after milestone order and reward checkpoints. The screenshot comes from an actual imported hero. On this build the old save resumed Fishing and produced two additional shrimp. All 763 item IDs survived. The two additional quest IDs are the optional Scholarship leads.

The five combat ladders and second wind await the separate combat brief.

#### Defaults-only results

Two fresh sword heroes followed the Home recommendations with the same random seed and ordinary supplies. The online run used the foreground activity clock. The away run used the offline simulator in 30-second intervals. Neither selected a voyage rig, configured tactics, followed a Scholarship lead, entered a tracked ruin or inscribed equipment. These are accelerated Home-guided runs, not human playtests.

Both cleared Willowbrook, reached Mossbarrow and finished six quests. The online run reached Hero 19 at 122 simulated minutes, when the policy stopped making progress. The away run reached Hero 36 at the 600-minute limit. Both ended with Home recommending “Remove Power Strike”. This establishes a dead end for the tested policy, not a proof that every alternative route is blocked. Full defaults-only completion is unverified. The owner’s completion criterion for the two optional Scholarship leads is availability in the journal. Their acceptance and rewards are optional. An isolated browser fixture finished both studies, reloaded, and opened each named lead in the journal’s Current list. Both displayed Accept quest with no quest state recorded. The fixture also verified the first lead could subsequently be claimed exactly once.

#### Build and presentation

The packaged game contains all 228 source scripts in index order. The engine regression reported 129 passes. At 1440 × 900 the browser checked eight milestones, three highlighted decisions and a fully visible Close button on all sixteen non-combat panels. The larger panel draws additional columns where the display allows. This change applies only when a non-combat milestone list is present.


#### Final regression result

The runner exercised 129 test files. It reported 107 first-run passes, 15 passes on retry and seven persistent failures. The two layout retries (UI rules and the all-screen audit) followed shipyard fixes; each also passed independently. The other thirteen retries passed without an associated fix. The original Task 0 suite had 124 first-run passes, one retry pass and eight failures across 133 files. The scopes differ because the current run omits dedicated combat checks and includes newly added coverage.

All seven persistent failures also failed at Task 0: creature-roster, item-navigation-ui, play-feedback-ui, skill-first-steps, ui-effects, ui-journeys and writing-navigation-stability-ui. The eighth baseline failure was the deferred combat close-up check. The review branch is available for testing. Universal defaults-only completion remains unverified.

## docs/part-b-baseline.md

### Part B baseline — Task 7

25 November 2026 · clean main `036ecef` · packaged browser build. These measurements came from scripts using isolated browser profiles. They are automated evidence. The original observation's save and random seed were unavailable.

#### First hour

Run `MIN=60.5 EVIDENCE=first-hour.json node scripts/play-first-hour.cjs` against the preview. The optional JSON contains starting and ending states, 5/15/30/45/60 minute snapshots, action transitions, event counts by type and time window, and JavaScript errors. The walkthrough uses the existing Home click policy. It advances task time in 30-second blocks. Its choices still depend on the state at each block and on queued events.

The unchanged walkthrough reproduced the reported blocked route. It started at Hero 1, Combat 3, 25 coins and 10/10 HP. First Steps was claimed at 1 minute, Mabel's quest at 3.5. Mudling fighting began at 1.5 minutes and resumed after cooking. At 6 minutes Home changed to **Patrol the east farms**. The hero ended at Hero 10 and Combat 11, with 4,254 coins, Fishing 2, Woodcutting 3, Cooking 4, Melee 13 and Health 13. Goblin Menace was still active. The original observation ended with 4,562 coins. Both runs reproduced the progression and stall, while loot and exact timings varied.

The enhanced logging run found a second outcome. Patrol appeared at 6.5 minutes and remained unclicked while the Mudling fight ran. Food ran short, and the guidance routed back through fishing and cooking. At 11.5 minutes, between activities, the script clicked **Patrol the east farms**. Goblin Menace then reached 6/6 and was claimed at minute 12. The first boss was defeated before minute 19 and the script proceeded to Mossbarrow. The path the script samples can therefore recover if a separate stop or supply step intervenes.

| Minute | Original Hero / Combat / coins | Enhanced run Hero / Combat / coins |
| --- | --- | --- |
| 5 | 4 / 4 / 971 | 3 / 4 / 898 |
| 15 | 6 / 7 / 1,703 | 6 / 7 / 1,901 |
| 30 | 8 / 9 / 2,490 | 10 / 10 / 4,645 |
| 45 | 9 / 10 / 3,676 | 12 / 11 / 6,515 |
| 60 | 10 / 11 / 4,562 | 13 / 12 / 7,471 |
| 60.5 | 10 / 11 / 4,562 | 13 / 12 / 7,813 |

The enhanced run ended at 9/13 HP with 31 inventory entries. The observed run ended at 11/13 with 17. These are different routes and cannot be used to infer any balance change.

**Cause.** `js/story.js` emits `huntquest: goblin` when Orrin's quest is active and the hero has enough food. `scripts/play-first-hour.cjs` skips that action while any activity is running. The `js/hunting.js` handler starts a targeted Goblin fight when clicked. `js/data.js` requires six kills with the exact Goblin ID and `js/engine.js` reports the actual defeated ID. Mudling kills give no patrol credit. The tracker itself counted the Goblins as soon as the script acted on the correct guidance. Task 17 still owns the change to the legacy script's click policy.

#### Notifications

| Event | Original observation | Reproduced stall | Enhanced run after route recovered |
| --- | ---: | ---: | ---: |
| Loot | 183 | 169 | 57 |
| Skill levels | 20 | 20 | 41 |
| Discoveries | 16 | 16 | 33 |
| Information | 11 | 12 | 65 |
| Modal openings | 9 | 9 | 15 |
| Hero levels | 9 | 9 | 12 |
| Quests | 8 | 8 | 18 |
| Achievements | 7 | 5 | 10 |
| Unlocks | 5 | 5 | 9 |
| Folk | 4 | 4 | 8 |
| Boss | 0 | 0 | 1 |
| **Total** | **272** | **257** | **269** |

| Minute window | Original total / loot | Reproduced stall total / loot | Enhanced total / loot |
| --- | --- | --- | --- |
| 0–5 | 55 / 7 | 53 / 6 | 48 / 5 |
| 5–15 | 49 / 30 | 45 / 27 | 73 / 20 |
| 15–30 | 57 / 46 | 53 / 44 | 75 / 14 |
| 30–60.5 | 111 / 100 | 106 / 92 | 73 / 18 |

In the stalled run, the modal sequence matched the original: Fishing guide, The broken bucket, Woodcutting guide, Cooking unlock, A place to start, Combat guide, Hero level, Farming unlock, Hero level. Six opened in the first five minutes. The two Hero reveals appeared at 8.1 and 49.1 minutes.

- `DQ.heroRevealWorthy` in `js/fx.js` promotes Hero levels with an unlock and every fifth level to the full reveal. Other Hero levels use the compact card. A reveal can open just after the level was earned when a dialog delayed it.
- `js/engine.js` emits one note per eligible rolled loot entry, plus notes for chest and rare-item finds. Ordinary rare/epic-tier rolls generate these individually and the bell records them before filtering. The note key may replace a visible or queued card, but it does not batch those events across kills. Long repeated fights therefore dominate the digest.

#### Six-hour return and layout

Run `EVIDENCE=return-layout.json SHOT_DIR=/tmp/idlewick-shots node scripts/review-return-layout.cjs`. It creates a seeded save with active First Steps at 5 catches and 0 logs, starts shrimp fishing, backdates the save by six hours, reloads, and uses the real Continue action. It then inspects the rendered return card and its live guidance.

The fixture started at Hero 26 and Fishing 20. After returning it showed Hero 33 and Fishing 31, about 103,000 Fishing XP, 734 coins, 9,266 raw shrimp, three emeralds and three sapphires. It displayed three encounter choices. The original save’s exact XP, policies, and encounter history are unavailable, so the fixture does not reproduce its exact rewards. The returner counted six hours away as four hours of work. Fishing was still running. “Chop five logs” appeared because First Steps was actually active and unfinished in this fixture. `js/welcome.js` calls the live `DQ.journeyNext()` that Home uses. In the controlled comparison, marking that quest complete immediately changed the result to “Speak to Sergeant Orrin.” This reproduces the reported mismatch from a high-level save that never finished the quest. It cannot confirm the quest state stored in the original observation.

Current display order: hero/elapsed time/status, pending decisions, What next (claim if ready, running task or last task, current quest), More to do, completed research if present, earnings tiles, and Since you left with a journal link. The rate explanation after the earnings is conditional on exceeding the cap, which is why six hours shows the reduced total without the reason.

Fresh phone Combat, Shop, Fishing and Quests each measured 390px document width at 390px. Seeded Hero 52 / Combat 29 Saltmere Map, Combat, Quests and Projects measured 1440px at 1440px. Both the first-hour and return/layout runs recorded zero JavaScript page errors.

#### Starter comparison

Run `EVIDENCE=starter-runs.json node scripts/review-opening.cjs`. This seeded policy uses real starter kits, Home's guidance, 30-second work blocks, uncached forecasts, actual costs and junk-only sales. It can execute `huntquest` directly, so its timings describe a different policy from the legacy click-only walk. No progression was granted.

| Starter | First Grubnash challenge | Travel to Mossbarrow | Hero / Combat at 120 min | Deaths by 120 min |
| --- | ---: | ---: | --- | ---: |
| Sword | 20.5 min | 22.5 min | 21 / 14 | 0 |
| Bow | 22.5 min | 23.5 min | 20 / 16 | 3 |
| Staff | 29 min | 32 min | 17 / 14 | 2 |

Staff was slowest to reach and clear the first boss in this seed. All three cleared Grubnash, reached Mossbarrow and had yet to challenge Old Tusk at 120 minutes. These timings are evidence for this policy and seed, not a balance change or a claim about human pacing.

## docs/part-b-hours-3-to-5.md

### Part B · Hours three to five pacing map

This is a design map for approval. The 30-minute bands are intended reward windows, with route alternatives determined by the player's actual progress. They are not measured player milestones or extra campaign requirements. Task 7 reached Mossbarrow at 22.5 to 32 minutes across three fresh starter runs, and none of those policies challenged Old Tusk by minute 120. [Opening baseline](part-b-baseline.md)

#### Proposed beats

| Elapsed session | Capability or payoff | Road gate | Existing restoration piece | Skills to combine |
| --- | --- | --- | --- | --- |
| 2:00–2:30 | Feed and equip the Mossbarrow patrol, with clear credit against Tusks and Trouble | Grubnash | Repair the market shelter | Woodcutting supplies timber, Farming supplies potatoes, Cooking supplies the patrol. |
| 2:30–3:00 | Pick one practical Old Tusk preparation and earn an intermediate quarry, challenge or Field guide result | Grubnash | Continue the market shelter, or clear the mill pond when its inputs are reachable | Combat tests the loadout, Cooking keeps it supplied, and Crafting gives a route to traps or spare bow components. |
| 3:00–3:30 | See Old Tusk's counter, current max hit and food check. Attempt him when ready, or finish a regional reward first | Old Tusk opens the next road | Finish the first affordable Mossbarrow project | Combat, Cooking and the player's chosen supply skill, such as Fishing or Crafting. |
| 3:30–4:00 | Arriving in Saltmere opens the jetty and a harbour task. If still in Mossbarrow, keep the local payoff available | Old Tusk for Saltmere | Rebuild the fishing jetty if the needed fish and oak are reachable | Fishing supplies the catch, Woodcutting supplies the timber, Cooking helps prepare the harbour patrol. |
| 4:00–4:30 | Shore work and a Field guide counter lead into the next boss preparation | Old Tusk | Complete the jetty or contribute to the drying nets | Fishing, Crafting and Combat. |
| 4:30–5:00 | Choose a harbour preparation or equipment improvement. Barnacle is an optional stage-ending attempt when ready | Barnacle opens Ironpeak | Mend the drying nets, or contribute to the smokehouse if the supplies are available | Woodcutting, Cooking and the chosen equipment or supply skill. |

#### Gaps to decide on

1. **Mossbarrow between its first patrol and Old Tusk.** The existing Home path gives the boss, food and training most of the attention. The market, optional creature research and the side quests are available through their own pages. Bring one affordable off-ramp into the current journey and make it easy to return to the main track. The map proposes starting with the market and a food-and-gear preparation involving multiple skills.
2. **Saltmere entry and the next useful goal.** Existing projects already change the scenery and improve production. A fresh arrival should get one realistic action toward the jetty or an accessible alternative based on actual unlocks and inventory. Keep higher-tier landmark projects for later.
3. **Boss preparation.** Give each boss a concise counter, effective max hit and carried healing readout, with an estimated food warning using existing forecast logic. Keep boss stats unchanged.

The gap threshold in the brief is over 10 minutes without affordable progress for a genuine main-path wall and over 60 minutes between meaningful reward beats. Count those separately. A long period of fighting with affordable side routes is a pacing gap. A repeatable route that cannot make progress with earned gear and supplies requires a reachability fix.

#### Approved work and control run

In a five-hour no-grant Sword run (seed 19), Grubnash fell at 21½ minutes, the Mossbarrow patrol finished at 27½ minutes and Scholarship unlocked at 46½ minutes. On reaching Combat 18 at roughly 106 minutes the route equipped a bow and bought arrows. From minute 107 until the five-hour cut-off, the primary Home recommendation sent the hero to the same combat page to read an incompatible ability warning. The hero had no mission change or later reward beat, and Old Tusk was never attempted. A warning about an optional ability is now shown in preparation details while Home chooses a route that can change the player's state.

The approved market project uses 12 logs, 6 flax and 100 coins. Saltmere's jetty uses 16 logs, 12 raw sardines and 200 coins. Crops and oak previously delivered to those projects transfer to the new ingredient at equivalent progress, rounded up within the new limit. The existing regional patrols combine Woodcutting and Combat, with Cooking also included for Wynn. Boss preparation shows the counter type, current effective max hit and a rough carried-food check. The detailed forecast remains available for a tailored estimate.

#### No-grant browser replay

| Milestone | Control | Revised route with optional restoration |
| --- | ---: | ---: |
| First Steps turned in | 2 min | 2 min |
| Grubnash defeated | 21½ min | 21½ min |
| Tusks and Trouble turned in | 27½ min | 28 min |
| Market shelter restored | — | 29 min |
| Scholarship unlocked | 46½ min | 50½ min |
| Old Tusk defeated | Not attempted within five hours | 133 min |
| Saltmere jetty restored | — | 135 min |

The replay explicitly took the available restoration detours and did not grant resources, levels, unlocks or bosses. The stretch from Scholarship to Old Tusk still took 82½ minutes on this policy. It fell outside the requested 60-minute reward window. The revised hero reached four crab victories before running out of bronze arrows. Saltmere now sells the same standard bronze arrows as the first two towns. The focused patrol test checks the exact resupply route.

Reproduce the restoration policy with `RESTORE=1 MIN=240 KITS=sword EVIDENCE=/tmp/idlewick-regional.json node scripts/review-opening.cjs` against the packaged build. Progression times exclude menu reading and are neither a player average nor a promise.

The later 180-minute replay with standard arrows in Saltmere and training guidance based on the next Combat level reached Grubnash at 19½ minutes, restored the market at 28½, unlocked Scholarship at 49, defeated Old Tusk at 131½, restored the jetty at 133 and turned in Crab Cull at 139. It was training for Barnacle when the run ended. The 82½-minute reward gap persists and remains the priority for the next pacing pass.

#### Reward gap fix and three-kit replay (Claude, 26 Nov 2026)

**The fix** (`js/boss_checklist.js`, `Q.regionalChallengeStep`). While a hero trains for a region boss, Home offers one of the region's two existing challenge mini-bosses. It does so once that challenge's Combat requirement is met and the battle forecast wins at least 60% of the time. The step accepts the challenge's quest, studies the creature in the Field Guide, then challenges it.

- **Mossbarrow:** Roots in the Orchard pays 400 coins and the Rookmother pays 650, each with a first-victory iron piece.
- **No changes:** nothing new was added and no boss stats or XP changed.
- **Claiming:** a won challenge's reward is offered first on Home. The first replay of this change left both quests unclaimed until that was fixed.

**The replay.** `RESTORE=1 MIN=300 KITS=<kit> node scripts/review-opening.cjs` against the packaged build, seed 19, with no granted progress. Times are simulated minutes, not player averages.

| Milestone | Sword | Bow | Staff |
| --- | ---: | ---: | ---: |
| Grubnash defeated | 20 | 23½ | 31½ |
| Market shelter restored | 29 | 32 | 42½ |
| Scholarship unlocked | 50 | 50½ | 61½ |
| Gnarlroot (Roots in the Orchard) | 52 | 65½ | 104 |
| Rookmother | ≈72¹ | 109 | 160 |
| Old Tusk defeated | 115½ | 139½ | 222½ |
| Saltmere jetty restored | 117 | 141 | 225 |
| Crab Cull | 123½ | 146 | 231½ |
| Saltmere challenges | not attempted² | 237, 241½ | not reached |
| Barnacle defeated | — | 262 | — |
| **Longest gap, Scholarship to Old Tusk** | **43½** | **43½** | **62½** |

¹ The Rookmother quest was still locked when the Sword hero beat her at Combat 16. The victory and its iron platebody counted, but the quest did not.

² The Sword hero accepted and studied the Brinemaw, but its forecast never reached 60% before minute 300. It trained for Barnacle from minute 123½ to 300 with no further reward beat.

**Before this change,** the Scholarship-to-Old-Tusk gap was 82½ minutes for Sword. It is now within 60 minutes for Sword and Bow. Staff is 2½ minutes over, between the Rookmother and Old Tusk.

**Still open (hours three to five):** after Crab Cull, the Sword and Staff routes have no reward beat until the five-hour cut-off. That is 176 minutes for Sword and 68½ or more for Staff. The Saltmere challenges are offered, but they wait for a 60% forecast. Lowering that threshold, or offering a Saltmere project or Field Guide step in this stretch, is a design decision. Boss stats and XP curves are unchanged.

##### Final replay, after the follow-up restorations (26 Nov 2026)

Changes since the replay above:

- **Follow-up restoration:** after 30 minutes of game time without a reward, Home offers one of the town's existing restorations, if every material can be had now and the whole cost is affordable. Supply-shelf items are routed to, never bought by the route, and carry-limited items go in rounds. This step comes ahead of another try at a challenge.
- **Saltmere challenges:** offered from a 50% forecast.
- **Ability step:** an unusable ability is now swapped from Home.

| Milestone | Sword | Bow | Staff |
| --- | ---: | ---: | ---: |
| Grubnash defeated | 19½ | 23½ | 34½ |
| Scholarship unlocked | 47 | 51 | 58 |
| Windmill restored (follow-up) | 60 | 64½ | 77 |
| Granary restored (follow-up) | — | — | 110 |
| Gnarlroot | ≈52³ | 69 | 116½ |
| Rookmother | 79 | 111½ | 156½ |
| Old Tusk defeated | 111½ | 142 | 168½ |
| Crab Cull | 118½ | 148½ | 175½ |
| Saltmere challenges | 214, 217½ | 187, 209½ | — |
| Barnacle defeated | 257 | 241½ | — |
| **Longest gap before Old Tusk** | **32½** | **42½** | **40** |
| Longest gap overall | 95½ (Crab Cull → Brinemaw) | 42½ | 124½ after Crab Cull (run ends) |

³ Gnarlroot does not appear as a milestone in this Sword run. It was beaten before its quest was taken.

**Still open after Old Tusk.** The Sword route's Saltmere stretch depends on winning the Brinemaw at a 50% forecast. Across runs it measured 41, 59, 92, 95½ and 107 minutes. None of Saltmere's restorations can be offered to that hero, because the smokehouse needs palm logs at Woodcutting 27 and the Sword hero is at 8. Ask before changing boss or challenge stats.

## docs/part-b-quest-guide.md

### Part B · Quest-led guidance

- Home shares the current main chapter with the quest journal and shows its actual counts. Optional Mabel objectives keep their own label. Preparation is still explained when the selected quest involves a boss or the player lacks food.
- The existing campaign chain is derived from the road bosses' quest prerequisites, with First Steps first. Main skill-teaching quests use the same active-quest limit. Existing saves with several accepted main quests retain their objective counts. The later quests wait and resume in order as each chapter is claimed.
- The opening's patrol action now selects Goblins explicitly, even if a Mudling fight is running. The selected action changes before a new target is started. General Continue keeps the existing exact objective routes.
- Campaign rewards retain existing contents. A next delivery receives up to three of its required item, a next harvest receives seeds where available, a crafting objective receives flax for string and a fight receives bread. That gives the next chapter part of its material cost.
- Skill teaching is available through the existing **How to use** button on the relevant page. Unlock reveals and story scenes can still appear as before, with the lesson available when the player asks.

The focused browser check exercises the two actual First Steps actions, single active main-quest acceptance, the patrol switch with a running fight and the preserved progress from an older multi-quest save. It also checks on-demand Help and four 390px layouts. The longer boss and regional pacing walkthrough remains a separate check.

## docs/part-b-skill-unlocks.md

### Part B · Starter skills and requirements

The default desktop skill rail and phone picker show learned activities. Fishing, Woodcutting and Cooking are usable immediately. Cooking recipes still need their ingredients discovered and held. The Combat area is separate. The **Locked skills** button opens the separate Skills screen with one visible requirements group. Settings → Gameplay → Story & learning → **Hide the introduction** skips guidance while still requiring earned skill access. This follows the owner's instruction to keep collapsed menus out of the game.

| Skill or activity | How it becomes usable | What it teaches |
| --- | --- | --- |
| Fishing | Starter activity | Catch the first ingredient for Cooking. |
| Woodcutting | Starter activity | Collect timber for construction and equipment. |
| Cooking | Starter activity, with discovered ingredients required per recipe | Turn Fishing output into useful healing. |
| Combat styles, Defence and Health | The style areas and starter kit stay available. Before a fresh hero's first fight, use one log to finish the equipped starter weapon and cook a serving. | Prepare a weapon and food before starting the patrol. |
| Mining | Chop 10 logs and own a pickaxe. A pickaxe is available from Brannoc's quest or the shop. | Build from the first gatherable material towards metal equipment. |
| Farming | Hero 5, chop 15 logs, and spend 5 potato seeds. | Use timber and seeds to establish a crop patch. |
| Crafting | Complete Needle and Thread. Deliver 10 flax fibres and 5 logs. | Turn Woodcutting supplies into cord and crafted gear. |
| Smithing | Complete The Cold Forge. Mine 10 copper and 10 tin, and deliver 20 logs after Brannoc's pickaxe quest. | Combine Mining and Woodcutting inputs into metalwork. |
| Hunting | Chop 20 logs, hold 3 wooden traps, and reach Combat 8. The traps are kept. | Turn crafted equipment into field supplies. |
| Carpentry | Make 5 crafted items and keep a handsaw. | Use manufactured tools to turn raw wood into planks. |
| Beastmastery | Hunting 3, 3 held wooden traps and Combat 10. | Use experience in trapping before raising companions. |
| Exploration | Catch 25 fish, chop 25 logs and visit Mossbarrow. | Use the early skills and follow the first opened road. |
| Thieving | Complete The Light-Fingered Stranger. Visit Mossbarrow, deliver 5 cooked herring and defeat 3 haunted scarecrows. | Bring a meal and prove readiness for riskier activities. |
| Scholarship | Hero 12 and 8 distinct creatures studied. | Apply discoveries made through encounters. |
| Herbalism | Farming 10 and 20 harvests. | Develop crop production before brewing. |
| Enchanting | 30 crafting actions and 20 smithing actions. | Improve an item after learning the two equipment disciplines. |
| Sailing | Visit Saltmere and keep a skiff. | Build the skiff on the ship screen from Carpentry's planks, then start voyages. |

The opening assembly uses the selected kit without creating an extra tradeable weapon or changing its stats. Existing saves retain effective unlocks and resume their existing activities. An earned skill with positive XP is retained during validation even when its threshold changes. The starting preparation rule is stamped only when a player creates a new hero through the title screen.

`tests/opening-skill-gates.cjs` checks the real title screen, exact first unlock, weapon and food preparation, legacy skill XP, the navigation setting and 390px layout. `tests/regression.cjs` checks the prerequisite graph and save handling.

## docs/part-b-verification.md

### Idlewick Part B

Part B started from main commit `036ecef`. The work was developed in pull request #7 and prepared as a main-branch handoff. All gameplay observations below came from automated runs and controlled fixtures. Human playtesting follows this implementation pass.

| Task | Changes | Main source and evidence |
| --- | --- | --- |
| 7 · Baseline | Recorded the opening, all three starter choices and the return flow before changing them. The legacy walker could stay in a Mudling fight when its next objective required Goblins. | `scripts/play-first-hour.cjs`, `scripts/review-return-layout.cjs`, [baseline evidence](part-b-baseline.md) |
| 8 · Skill unlocks | Fishing, Woodcutting and Cooking are open on a fresh hero. The skill summary keeps locked skills and their exact requirements visible. Older heroes keep trained skills. A fresh hero finishes their chosen starter weapon and cooks a meal before combat. | `js/opening_preparation.js`, `js/shell.js`, `js/state.js`, `tests/opening-skill-gates.cjs`, [skill rules](part-b-skill-unlocks.md) |
| 9 · Guide | One active main chapter, one current objective and exact combat/quest routes. Quick help opens on request. Existing progressed chapters queued by the migration retain their counts. | `js/campaign.js`, `js/experience.js`, `tests/campaign-opening.cjs`, [quest guide](part-b-quest-guide.md) |
| 10 · Return | One Welcome Back digest lists gains, rates and stop reasons. Its decision count opens Activity. Full-speed offline progression counts up to 24 hours. | `js/ui_pages.js`, `js/ui_plan.js`, `js/engine.js`, `tests/offline-digest.cjs`, [offline report](part-b-offline.md) |
| 11 · First regions | Approved market and jetty routes use reachable supplies, and the patrols mix gathering/preparation with fighting. Boss previews show counter, current max hit and carried healing. Campaign suggestions now route directly to usable recipes and account for arrows or runes. Boss stats are unchanged. | `js/campaign.js`, `js/journey.js`, `js/ui_plan.js`, `tests/regional-preparation.cjs`, [pacing map](part-b-hours-3-to-5.md) |
| 12 · Rewards | Routine activity goes into the bell with per-category settings. Item gains use a named count summary, at most one per minute of game time. Genuine unlock reveals are opt-in and automatic reveals leave an open dialog alone. Reach Level X is available while an activity is running. | `js/fx.js`, `js/engine.js`, `js/story.js`, `tests/progress-digest.cjs` |
| 13 · Home | The village, running or stopped task, one goal, coins and up to one flag are on Home. Activity & goals keeps detailed journey, suggestions, lock requirements and return notes. Guide leads to Field Guide and Museum, Combat leads to Trial Tower, and the toolbar opens Settings. | `js/hearthside.js`, `js/ui_core.js`, `css/hearthside.css`, `tests/part-b-systems.cjs` |
| 14 · Buying and selling | Visible stat deltas on gear and inline quantities for regular Buy stock. Backpack and bank keep search, tabs and automatic ordering. Sell junk quotes the count and total in one confirmation, then rechecks for protected items. Permanent upgrades and recovered rare loot retain their one-purchase controls. Regular consumable stacks can overflow to the bank. Explicit stack limits constrain Buy Max. | `js/engine.js`, `js/meta.js`, `js/ui_pages.js`, `js/ui_extra.js`, `tests/part-b-systems.cjs` |
| 15 · Restoration | The scene changes permanently when every named bundle for its site is delivered. A completed bundle pays one loaf. Well timber accepts plain or oak logs, inn supper shrimp or sardines, and market canvas flax or wool. Supply labels appear in inventory, stock and loot. A restored village accrues one coin per five minutes with no stored cap. | `js/journey.js`, `js/state.js`, `tests/part-b-systems.cjs` |
| 16 · Return and accessibility | Three optional errands draw from separate skills. Each pays independently, and an unfinished day rolls over silently. The existing Museum keeps its permanent set bonuses. There is no streak and no outside-game notification sender. Browser saves retain the last verified copy and allow copy/paste transfer. Desktop keeps its existing atomic file writer. | `js/daily.js`, `js/state.js`, `js/settings_layout.js`, `tests/part-b-systems.cjs`, `tests/desktop-storage.cjs` |

#### Verification boundaries

- The notification-only 60-minute controlled run used seed 7, with 12 minutes fishing, five cutting logs, eight cooking and 35 fighting goblins. The two end-state records matched for all item counts, coins, experience, kills and stats after restoring the sunken-chest roll. This checks the notification change independently of the campaign and balance changes.
- The 390px test checks the Home information units, Home controls, Home text scaling and panel contrast in both themes, plus horizontal fit in Shop. Several compact legacy controls still fall below the proposed global minimum, including the skill rail. Seventeen 48px rows cannot fit in a short desktop window alongside its header and Combat while keeping every row visible. The whole-game contrast and scaling audit remains open.
- Main remains the delivery branch. Steam Deck, native macOS and Windows behavior and Steam Cloud remain outside the verified scope.

#### Measured sample

The scripted browser opening recorded 259 events in its first 60 in-game minutes, including 60 named loot summaries and four story dialogs. Two of those dialogs opened in the first five minutes. Routine levels opened zero dialogs. The development brief's earlier baseline recorded 272 events, 183 loot notes and nine dialogs, six in the first five minutes. The separate seeded engine comparison is the controlled reward-parity test.

The 390px Home audit measured 18px body text, 36px in the doubled-text test, no horizontal overflow, and no undersized Home buttons. Panel text contrast measured 12.5:1 in light and 10.9:1 in dark. These measurements cover the scoped surfaces described above.

The main regression suite has 122 checks. The standalone artwork and desktop-save checks passed. Browser walkthroughs passed for starter unlocks, exact quest routing, regional preparation, four offline durations, quiet routine rewards, exact level stops and the combined Home, Shop, restoration and save-string checks. The wider browser suite still has failures in older fixtures and layouts. Treat this as a development checkpoint and triage those failures before a release. The hours-three-to-five map records the remaining reward gap and the automated route from a fresh hero to Saltmere.

## docs/part-b-offline.md

### Part B · Offline progress and return digest

Away time counts at full speed up to 24 hours. Counted time and the cap are shown in the Task plan, Gameplay settings and the return digest. Continue dismisses the digest and leaves a surviving task running. A task that stopped for lack of materials gives its actual stop time and missing ingredient.

The return digest shows combined XP and coins first, then actual task-level gains, earned levels and XP per hour. Quest progress comes from the same helper as Home. Pending encounters remain in Activity and appear as one count link. The Task plan estimates XP, output and supply duration where the current task has stable rates. For variable encounters it describes the uncertainty.

The included browser test creates independent fresh fixtures, reloads through the actual Continue button and asserts both the rendered digest and the resumed or stopped state. A 32-hour absence counted as 24 hours. The six-hour cooking fixture ran out of raw shrimp and stayed stopped. None showed a separate decision card. All matched current quest state and fit their viewport.

| Absence | Counted | Local time to rendered digest |
| ---: | ---: | ---: |
| 1 hour | 1 hour | 1.7 s |
| 6 hours, limited cooking supplies | 6 hours | 0.6 s |
| 12 hours | 12 hours | 3.9 s |
| 32 hours | 24 hours | 6.4 s |

The durations above are from one local headless Chromium run and include the browser's navigation and rendering overhead. Core regression checks also passed. Target hardware performance and a human return session remain unmeasured.

## docs/skill-connections-review.md

### Skill and system connections — 17 November 2026

**Implementation follow-up:** the approved connections are now implemented; see [cross-skill-update.md](cross-skill-update.md) for shipped rules, examples and evidence. The assessment below preserves the pre-change baseline, not the current catalogue.

Design review of the current base game, including the implemented tool/weapon ladder. Recommendations below are **not new live rules**. This supersedes stale baseline statements in skill-minigames-proposal.md (fieldwork has already moved to Hunting, crafted traps exist, guilds are optional quests, and finite workers already work).

#### Findings from the current implementation

- The 21 skills already have a strong resource spine: Mining → Smithing → tools/weapons; Woodcutting → Carpentry → furniture/boats; Fishing/Farming → Cooking → combat and companion training; Crafting → traps → Hunting/Beastmastery. Preserve these.
- The live recipe catalogue has **no recipe outputting runes or animal feed**. These are gaps in player-made supply, not claims that the items are unobtainable: shops, drops and existing local supplies provide alternatives. Arrows already have metal-backed batch recipes; do not invent that link again.
- Exploration currently earns XP for first creature victories and first town visits and presents a regional completion summary. It has no comparable active production/preparation loop. First-kill XP also ties creature discovery to fighting rather than observation.
- Herbalism's five current potions are unlocked by Scholarship research; successful brewing grants a flat 12 Herbalism XP. Its own levels currently have less influence over which useful preparation the player can make than its research prerequisites do. It should not become a second compulsory research grind.
- Secondary woods are thinly used. For example, birch has no ordinary recipe consumer in the loaded catalogue, although it has quest/project uses. Ash and gloomwood each feed one shield recipe and no ordinary project. These are targeted examples, not proof the materials are completely useless. A low recipe count is not inherently bad: copper's single smelting route fans out into many bronze products.
- Many fish feed their own cooked version. That remains a legitimate useful chain; every fish does not need five direct recipe consumers. Extend meal roles where that creates a reason to choose, rather than padding recipes.
- Enchantments are attached to item IDs; the more frequent weapon ladder makes investment in a soon-replaced weapon a concern. Any reclaim/refit feature must respect this existing storage model and remove the source enchantment before giving transfer value.
- Existing connections that must not be pitched as new: charcoal from wood Guide progress; shrimp healing broth; wheat-and-milk bread batches; cooked-food companion training; farmhand Guide credit; finite worker targets; restored-building supply shelves; role-specific companions and distinct tower counters.

#### Every skill: useful next connection

| Skill | Existing role | Recommended addition or refinement |
|---|---|---|
| Fishing | Fish for meals; Guide discoveries; Sailing speed support | A few optional bait recipes use common farm produce or herbs to bias known catches. Default fishing remains productive and reliable. No constant bait swapping. |
| Woodcutting | Logs for handles, shields, charcoal, planks and restoration | Give underused woods identifiable jobs: birch for light frames/tackle, ash for handles/bow components, selected late woods for specialist fittings. Reuse outputs before creating resin/bark inventories. |
| Mining | Metals for equipment; minerals for skill charms; gems | Existing quartz can support rune production; selected existing minerals can support a small number of workbench/ward recipes. No extra ore tiers required. |
| Thieving | Coins plus target-specific extra loot | Optional stolen plans, route notes or supply caches can reveal alternative recipes or shortcuts. Provide legitimate Exploration/Scholarship alternatives; do not force theft to restore the village. |
| Farming | Crops, livestock, ingredients and Guide progress | Make batch animal feed from existing grain/vegetables. Add permanent irrigation/feed-storage improvements using Carpentry and Smithing, rather than daily maintenance. |
| Cooking | Healing food, discovered buff recipes, companion training | Extend existing meal/buff infrastructure with a small selection of journey rations and useful specialist meals. Fish, crops and livestock should combine. Keep ordinary healing meals viable. |
| Smithing | All tool families and ordinary melee equipment | Forge durable hinges, reels, springs and reinforced fittings for farm/workshop/boat improvements where a real new capability needs them. Avoid mandatory component chains on every existing recipe. |
| Crafting | Traps, ammunition, jewellery, ranged/magic assembly | Produce batch bait, field kits and basic rune supplies using existing materials. Keep metal-backed arrows and crafted traps; do not create parallel ammunition or trap systems. |
| Magic | Staff combat and alchemy | Give players a self-made rune supply, shared with Enchanting, alongside the reliable shop. Start with the existing generic rune, not six new elemental currencies. |
| Scholarship | Permanent studies, potion knowledge and repeatable notes | Optional practical studies can use existing Guide records plus samples to reveal bait, fitting or ration recipes. Guide evidence is a requirement, not a new spendable research-token inventory. |
| Melee | Automatic weapon-family combat/counters | Let existing crafted weapons, meals, known weaknesses and companion roles produce clearly explained alternatives. No extra melee crafting screen or repeated attack prompts. |
| Defence | Mitigation and protective abilities | Connect optional wards/remedies to the existing readable enemy specials; preserve equipment, food and ability alternatives. No mandatory ward for each boss. |
| Ranged | Bows and metal-backed arrows | Strengthen production planning: exact arrow batch targets and a clear reserve estimate before long fights. Special arrows can wait until ordinary supply is comfortable and existing counters prove insufficient. |
| Health | Endurance and recovery | Cooking/remedies should cover different situations through existing food/auto-eat/emergency-heal rules. Do not turn Health into a separate management minigame. |
| Hunting | Automatic field traps, optional known-material focus, quarry | Optional bait can affect haul composition or trap durability, rather than add a second capture gamble. Already-crafted precision/padded/Rune traps are the foundation. |
| Exploration | Regional visits/first discoveries | Add finite survey projects: select an eligible place, prepare once, observe one real task and record a chart. Charts open optional fishing spots, fieldwork leads, Sailing destinations or story discoveries. They do not replace boss road gates. |
| Herbalism | Five potions plus existing healing/haste/might/fortune/scholar effects | Add optional bait blends, calming preparations or wards using crops and known wild ingredients. Make several recipes respond to Herbalism levels themselves; keep Scholarship as advanced knowledge rather than a duplicate gate for every bottle. |
| Enchanting | Five rune/gem ranks on equipment | Offer a carefully costed refit/reclaim when replacing gear. Later optional patterns can trade an offensive benefit for protection or utility; avoid stacking them on top of every current bonus. |
| Carpentry | Planks, boats, furniture and some tool/trap inputs | Build permanent farm irrigation/feed storage, a useful field-kit frame and workshop fittings. Each should provide a visible lasting function, not another generic percentage. |
| Sailing | Five boat tiers and nine voyages with mixed cargo | Add optional chart-led destinations and a small set of durable cargo/provision choices. Reuse existing voyages and boats; supplies should improve a run, not be required before every departure. |
| Beastmastery | Egg expeditions, cooked-food training, combat bonds and assigned roles | Let crafted training equipment or optional calming preparations offer noncombat ways to develop companions. Respect the existing curated roster, 10-level bonds, no decay and guaranteed capture-track fallback. |

#### Recommended order

1. **Complete player-made supplies:** rune production and farm feed, using existing resources/skills. Keep shops as fallback. Model starter stock duration, consumption, output per batch and gold/time costs together; never make a material-backed rune recipe cost runes to unlock itself.
2. **Give Exploration an output:** a finite regional survey → practical chart/lead → a new optional activity using the current task/quest/journal infrastructure. Pair the first example with an existing Willowbrook/Mossbarrow thread. Chart access must not depend on a destination that requires that same chart.
3. **Give Herbalism its own useful progression:** a few level-earned preparation recipes with distinct purposes. Clarify the Herb skill versus the Scholarship research also named Herbalism. Avoid requiring a potion before the player can unlock its own production.
4. **Make Farming/Carpentry a lasting loop:** grain → batch feed; timber/metal → permanent irrigation or storage; output → Cooking/training. No crop spoilage, animal neglect penalty or repair chore.
5. **Protect investment in equipment:** refit/reclaim under Enchanting before adding many more temporary gear sinks. Test duplicate copies, source removal, same-ID items, sell/rebuy, save failure and offline state; no value duplication or automatic spending.
6. **Add selective depth:** known-target bait, mixed meals, optional Thieving plans and tower/museum/guild leads after the first five prove useful. Do not introduce everything at once.

#### Other systems

- **Village restoration:** keep supplies/standing and visible scene changes. A forge, kitchen or boathouse can offer a themed optional commission or permanent facility upgrade. Essential crafting must not require repairing a building that needs its own locked product.
- **Housing:** workshop/farm improvements can live in existing furniture/project interfaces. Do not introduce a second town-building system or another workstation currency.
- **Workers:** keep finite output targets. A rune/arrow/feed plan may calculate missing gatherable inputs and link to eligible workers; it must not silently auto-smelt/craft or spend their output.
- **Bestiary/Guide:** let understanding reveal optional practical recipes and preparation advice. Reward records already earned; never require rare encounter completion before ordinary advancement.
- **Museum/collections:** exhibit completion can reveal a rumour, variant recipe or cosmetic. Preserve optional status; no mandatory museum power for combat.
- **Towers:** memorable specialist prizes and optional recipe leads are appropriate. Core rune supply, stronger basic traps, regional roads and normal equipment must remain obtainable without tower completion.
- **Mastery guilds:** optional signature projects can combine a mastered skill with one or two neighbours. Titles/cosmetics and a convenient alternative recipe are safer than exclusive essential power at level 99.
- **Quests/story:** introduce each connection through a short practical request and visible result, using existing characters and objective routes. Side requests stay in-card; only main quests receive conversations. Every accept action remains “Accept quest”.
- **Interface:** use existing contextual source/use routes, requirement tiles, worker targets and journey pins. Show the output's useful destination and actual missing ingredient. No new global tracker or notification stream.

#### Integration rules for a first slice

Implement one complete chain at a time. Trace fresh unlocks and sources, real consumption/output, shops, quests, Guide, workers, online/offline, forecasts and saves together. Keep common supplies available across ordinary play; region-specific materials should mark a meaningful rare opportunity. Preparation happens before a run, runs automatically and has a clear result. No mandatory timed clicks, spoilage, durability maintenance on all gear, daily streaks or per-skill currencies.

This review uses source inspection and a loaded-catalogue consumer scan, not human playtesting. The scan counts direct recipe/project/research consumers; it does not count every quest, dynamic drop, sale, museum entry or transitive use. No balance or gameplay changes were made by the review.

## docs/skill-minigames-proposal.md

### Skill identities and later progression — design proposal, 16 November 2026

Status: recommendations requested by the player, not implemented gameplay changes. Icon-led navigation and visual hunting stages are already implemented separately. New trap odds, recipes, specialisations and skill loops below need a coherent design/balance pass before implementation.

#### Baseline findings

- Wooden-trap fieldwork currently belongs to Beastmastery, while Hunting primarily recommends quarry and starts ordinary combat. Their identities overlap.
- Companion expedition traps already have three tiers: Basic (40 coins, 1 hour, 40% common/10% rare), Iron (120 coins, 2 hours, 60%/30%) and Rune (boss-drop item, 4 hours, 80%/60%). Five misses guarantee the next attempt. Higher per-attempt odds plus a longer duration are not automatically better progression; compare expected captures/tracks per real hour including that guarantee, input costs and check-in frequency.
- Rune traps are currently rare boss drops; the higher trap tiers are weakly connected to crafting. Crafting/Smithing/Carpentry should provide meaningful equipment choices for this loop.
- Sailing already has five boat tiers opening different voyages: preserve this useful capability progression.
- Enchanting has five gem/rune ranks; later choices should alter equipment function or role, with clear costs and reversible decisions.
- Scholarship already has permanent studies and repeatable field notes. Evidence-driven projects should improve what the player can understand or attempt.
- New guilds currently provide finite practical quests, personal titles and seals. They need optional specialist projects/recipes to become a deeper endgame, while preserving the value and accessibility of ordinary progression.
- Workers already support finite jobs and stop wages at completion; extend that planning interface rather than creating a second automation menu.

#### Shared model

Prepare → choose an approach → visible stages → useful result → new capability. Decisions happen before a run; saved plans and automation keep the game relaxed. Avoid mandatory repeated timing clicks, expiring windows, resource spoilage, an extra currency per activity and requiring every skill for every recipe. Existing tasks continue during navigation. Each skill should draw on two or three useful neighbours.

#### Skill identities

| Skill | Proposed decision/loop and later capabilities | Useful neighbours |
|---|---|---|
| Fishing | Read water signs, select depth and bait, run a fishing plan. New equipment opens water layers, shoals and selective catches. | Crafting tackle; Herbalism bait; Cooking outputs. |
| Woodcutting | Inspect growth, plan a cut and choose useful parts to retain. Ordinary trees complete through reliable hits; later tools support bark, resin and precision timber. | Smithing axes; Carpentry timber; Herbalism resin. |
| Mining | Inspect a seam, choose an extraction path and sort the haul. Reliable baseline extraction; later tools open branching veins and selective mineral recovery. | Smithing picks/supports; Enchanting detection; Scholarship surveys. |
| Thieving | Observe a route, choose distraction/entry/escape, save the plan. Later jobs use social access, disguises and specialised targets. | Crafting disguises; Exploration leads; Herbalism preparation. |
| Farming | Arrange a bounded farm, rotate crops and choose feed/companion planting. Later progression opens new sustainable farm layouts and useful outputs. | Carpentry irrigation/pens; Herbalism soil treatments; Cooking feed/products. |
| Cooking | Choose preparation and method for an intended meal role. Better kitchens/techniques open meals for healing, voyages or specialist commissions. | Fishing/Farming ingredients; Herbalism seasoning; Carpentry equipment. |
| Smithing | Complete a commission through material, shape and temper decisions. Later work creates useful hardware and equipment roles. | Mining metals; Carpentry handles; Crafting fittings. |
| Crafting | Assemble modular designs: frame, cord, trigger or lining. Later recipes create precision, durability or specialist access. | Smithing mechanisms; Carpentry frames; Herbalism bait. |
| Scholarship | Combine actual field-guide evidence, compare a hypothesis and conduct a repeatable study. Unlock recipes, readable weaknesses and expedition opportunities. | Hunting observations; Mining samples; Exploration history. |
| Hunting | Survey signs, track behaviour, select a field trap/bait and recover wild materials. New equipment opens creature behaviours and habitats. Keep this identity distinct from fighting and companion care. | Crafting traps; Herbalism lures; Exploration habitats. |
| Exploration | Plan a route with supplies, choose an investigation and retain discoveries on a persistent map. Open shortcuts, rare habitats and story leads. | Carpentry field kit; Sailing coasts; Scholarship interpretation. |
| Herbalism | Identify useful properties and choose a blend for a situation. Later work supports lures, remedies and specialised preparation. | Farming herbs; Exploration rare plants; Cooking processing. |
| Enchanting | Arrange a small set of runes within clear constraints. Later choices alter an item's function: interrupt, protection, detection or specialist utility. | Smithing/Crafting bases; Mining gems; Scholarship patterns. |
| Carpentry | Assemble functional blueprints and choose a useful configuration. New construction opens workshops, farm equipment, trap frames and boats. | Woodcutting timber; Smithing joints; Crafting fabric/cord. |
| Sailing | Choose destination, cargo purpose, supplies and route. Boat upgrades open routes and cargo options; expeditions return useful discoveries or supplies. | Carpentry vessels; Exploration charts; Cooking provisions. |
| Beastmastery | Read each creature's preferences and choose care/training suited to its role. Deep bonds unlock abilities and specialisations with distinct uses. | Hunting tracking; Farming feed; Herbalism calming preparation. |
| Melee | Read the opponent, choose a weapon/stance and execute a saved opening plan. Later weapons change reach/rhythm/counters. | Smithing weapons; Enchanting effects; Scholarship enemy knowledge. |
| Defence | Choose guard, interrupt or counter priorities against readable telegraphs. Later progression opens defensive strategies rather than only mitigation. | Smithing shields; Herbalism protection; Beastmastery support. |
| Ranged | Choose distance, ammunition and target priority. Later bows/arrows support armour penetration, pinning and mobile opponents. | Crafting ammunition; Woodcutting bows; Hunting target knowledge. |
| Magic | Build a short automatic spell sequence around known enemy conditions. Later spells allow useful combinations and support roles. | Enchanting runes; Herbalism preparation; Scholarship discoveries. |
| Health | Prepare food, recovery and retreat policy for a planned encounter or expedition. Later progression improves endurance and recovery options. Keep it integrated with combat, not an extra screen. | Cooking meals; Herbalism remedies; Farming supply. |

#### First complete slice

Prioritise Crafting/Smithing/Carpentry trap components → Hunting signs and bait → clear set/wait/check/recover feedback → useful materials or companion lead → Beastmastery care and training. Preserve existing companions and earned trap stock.

Suggested equipment roles: wooden snare for common fieldwork; reinforced trap for durability and larger quarry; padded live trap for companion expeditions; precision spring trap for selective targets; runic trap for late specialist behaviour. These are design roles, not approved final recipes/percentages. Existing boss-drop Rune traps can remain ready-made rewards if a crafting route is added.

After that, strengthen Exploration/Sailing as an expedition loop, then production commissions and evidence-driven Scholarship, then guild capstone projects. Guild rewards should express a skill's identity through optional signature work, while essential functionality remains reachable before level 99.

Acceptance: the player can explain the decision they made, observe their present stage, explain a later capability they are pursuing, and name another skill whose output helps. Human testing is still required; no engagement or retention results are claimed.

## docs/story-and-restoration.md

### Story, restoration and distinct farm workspaces

#### Story delivery

`js/story_data.js` defines scenes using existing quests, discoveries, villagers, town art and project states. `js/story.js` presents player-paced storyboards: animated town framing, the hero, character portraits, dialogue and visible decision buttons. All art reuses the original code-drawn pixel system. No video/image packs, AI artwork, new currency or parallel quest tracker were added.

The opening connects Elder Wren's broken well, Mabel's supper, Orrin's patrol, the goblin satchel and Grubnash. Authored conversations and acknowledgements extend to later regional arrivals, boss aftermath and the existing adventure chains, including Silent Bells. Scenes remain short; extra history stays in the existing quests/People/Journal.

A new event may offer an automatic scene. It waits for other dialogs and in-card quest reward reveals; it never pauses the main task. Only one pending scene is retained, with an unanswered priority decision protected from replacement by a routine conversation. Loading an advanced hero does not enqueue an old-scene backlog. Offline/forecast work never opens scenes. Story so far in Home → Journal provides paginated access to eligible scenes, replay and deferred decisions. Automatic playback can be disabled there.

Space/Enter advance dialogue; Tab stays within its controls, and gameplay hotkeys cannot navigate or pause the task behind the scene. Skip, Escape and backdrop dismissal do not select a default decision. Completed scenes are recorded in the existing `S.seen`; decisions use existing `S.choices`. No save-version change. Older saves keep their progress, rewards and choices. A completed legacy decision quest with no recorded outcome cannot be claimed or rewritten from the archive.

#### Decisions and consequences

- After First Steps: explicitly choose the well/village or the goblin threat as the next Home goal. Both remain playable; normal destination controls still let the player change priorities.
- After Grubnash: choose whether to stay and restore Willowbrook or make the next region the goal. This never automatically starts travel or work.
- Discovery scenes delegate to `DQ.chooseDiscovery`, retaining their existing costs and rewards. The satchel's Attack/Defence XP versus coins, the traveller's meals and the anvil's ember core are real outcomes, not decorative buttons.
- The ledger delegates to the original quest-choice system: Ilsa/warden's greathelm or Mother Silt/smuggler's knot, with the existing later dialogue. Claiming still uses the in-card reward reveal. Opening a ready quest decision from the Journal selects the quest first.
- Replaying a decision shows its canonical response without spending supplies, changing the choice or granting rewards again. New priority decisions roll back on failed persistence and show an inline retry message.

Home now offers the relevant goblin quest before further boss training, Mabel's cooking quest when available, and the tracked patrol once prepared. It never accepts a quest or changes the selected destination without a player action.

#### Restoration feedback

Every village/regional/relic project has an eligible scene after completion. The scene displays the actual code-drawn ruined and restored building side by side, the villager's acknowledgement and the project's existing permanent benefit. The town image uses the real updated project state. A local completion summary identifies the restored site and benefit, offers See what changed, and highlights its map marker. Reduced motion removes camera, reveal and marker animation. Older restored projects can be revisited from the Journal without paying again.

#### Farm workspaces

Desktop Farming has separate Crops & fields and Livestock & pasture workspaces, with distinct wheat/cow emblems and warm field/green pasture styling. Changes use a scoped native slide/crossfade, with a continuous-motion fallback and an immediate switch for reduced motion. Each shows only its own actions and matching supply panel; phones retain Fields/Pens/Seeds/Livestock section buttons. Crop tiles are capped at 120px height (100px on phones), and pen tiles at 150px (110px on phones). The current three-plot farm therefore no longer creates giant cards stretched to fill the screen.

Owned plots/pens are paged independently of their purchase buttons. Pages use fixed Prev/current/Next controls, so future capacity cannot create an endless row of page numbers. Desktop capacity per page: 12 plots/6 pens, reduced to 6/4 at laptop widths; phones show 4/2. All owned seeds share a wider two-column palette without pagination; livestock market stock remains bounded separately. No new farming simulation, resource prices or capacity unlocks were introduced.

#### Verification and evidence

- `node tests/story.cjs`: 10 story checks for remembered goals, eligibility, failed-save rollback, save round-trip, existing discovery rewards, ledger branches, every project's scene/benefit, opening guidance, offline suppression and legacy completed decisions.
- `node tests/story-ui.cjs`: actual default opening scene, task progress during dialogue, keyboard advance/navigation isolation and Escape, skip/replay, priority choice, in-card reward reveal, real well restoration with distinct before/after town and building art, ledger choice, anvil cost/reward, and reduced motion.
- The browser matrix covers both themes at 1280×720, 1440×900, 1920×1080 and 390×844 with the current full farm. Explicit future-capacity fixtures also cover 32 plots/16 pens and multiple pages at laptop, desktop and phone widths. These fixtures do not change the real capacity/economy or represent normal progression.
- Existing suites: 104 engine regressions; 25 Beastmastery checks; eight pixel-art checks; desktop storage; desktop/ultrawide fit; current UI interactions; first-use, bestiary, returning and older-save journeys. Focused older journey suites opt out of automatic story playback; story-ui exercises the default playback itself.
- A real-browser, accelerated road-focused opening with no granted resources completed First Steps, Mabel's supper, Goblin Menace and the chief's quest within approximately 30 simulated minutes, encountering the satchel and post-victory decisions. Grubnash fell at approximately 18 minutes. The prior guidance-only run completed only First Steps across its hour. The bot was extended to interact with story controls and the existing tracked-patrol action; these are guidance checks, not a human playtest or a claim of enjoyment/retention.

Human checks remain: story frequency versus relaxed play, whether players notice restoration changes, whether the priority decisions feel useful, and whether villagers/choices are remembered later. Windows/macOS packaging and real Steam Cloud validation remain separate release work.

## docs/tower-view-concepts.md

### Tower view alternatives — 16 November 2026

Concepts only; the shipped tower view and mechanics are unchanged. All options retain the current five floors, sequential access, saved highest floor, replay and signature reward.

- **The cutaway (recommended):** a compact cross-section of the local building. Cleared rooms light up; the next room is highlighted; unknown occupants remain silhouettes. A fixed encounter panel holds the next opponent, preparation and Enter. Strongest sense of place without adding menus.
- **The expedition map:** five connected room stops, with a selected encounter below and the final reward beside it. Emphasises the short journey and reason to finish. Particularly suited to locations that do not look like literal towers.
- **The encounter theatre:** large current opponent in a local interior, small floor strip and preparation beside the action. Gives combat art the most space and makes the next encounter immediate.

Use existing code-drawn art and no AI imagery. Future implementation should connect the choice to live tower state rather than introduce branching routes, entry fees, random modifiers or a second progression system. The three interactive design previews live outside game source under /workspace/idlewick-concepts/tower-concepts.html.

#### Selection and implementation

The player approved The cutaway on 16 November 2026. It is now the game view in js/tower_cutaway.js, with subtle asynchronous whole-sprite idle breathing. The other alternatives remain concepts. Tower mechanics are unchanged.

## docs/upgrade-expansion-proposal.md

### Tool and weapon expansion — 17 November 2026

Status: **historical proposal, superseded by the implemented base-game changes in [base-game-equipment.md](base-game-equipment.md)**. The tables below document the prior model; consult the new document and live recipes for final names, quantities, production levels and costs. This is base-game work, not an expansion or DLC.

#### Decision

Double the choices by inserting optional improvements between existing milestones, keeping the current strongest items and level-60 weapon milestone. Do not double the time required or make players buy every intermediate item. Keep commissions material-backed, hide acquired tools and use the existing permanent ownership ledger.

The audit found one immediate progression problem: reinforced tools required iron from a later town. The live build now uses **25 copper ore** for the first commission, except the starter pickaxe, which remains coin-only so mining can begin. This is the only balance change from this proposal applied to the game.

#### Proposed tool ladder

Each row is optional. Prices are model candidates; percentages are total speed bonuses. Every family uses these same metal milestones. Names say what the tool is: for example **Mithril pickaxe**, **Steel fishing rod** or **Reinforced adamant axe**. Preserve existing item IDs and ownership when renaming or inserting tiers.

| Speed | Gold | Material/grade | Smelted input |
|---|---:|---|---|
| 4% | 60 | Bronze | Bronze bar: copper + tin |
| 8% | 120 | Reinforced bronze | Bronze bar: copper + tin |
| 12% | 290 | Iron | Iron bar: iron ore |
| 16% | 700 | Steel | Steel bar: iron + coal |
| 20.5% | 1,600 | Reinforced steel | Steel bar: iron + coal |
| 25% | 3,500 | Mithril | Mithril bar: mithril ore + coal |
| 30% | 7,500 | Reinforced mithril | Mithril bar: mithril ore + coal |
| 35% | 16,000 | Adamant | Adamant bar: adamant ore + coal |
| 40% | 32,500 | Reinforced adamant | Adamant bar: adamant ore + coal |
| 45% | 65,000 | Runic | Rune bar: runite ore + coal |

All five families need a complete **Smithing recipe**, including rods and thief gloves. Forge hooks, reels, tool heads, buckles and other fittings from bars. Wood, string and leather can remain supporting inputs; no upgraded tool may bypass its mined-metal ancestry. Existing Crafting assembly recipes can remain alternative routes, but must include the corresponding forged metal and must not replace the required Smithing route. Use the current recipe system, discovery rules and acquisition ledger.

A plain starter pickaxe must remain available before mining. Treat it as starter equipment outside the material-gated upgrade ladder, with a Smithing replacement route; do not require ore before the player can collect ore. Resolve the old free first-commission ID carefully when integrating, without removing earned bonuses.

NPC commissions and self-production create the same item. Derive the metal requirement from one shared tier definition. A commission can accept the corresponding mined ores plus its service fee; a player Smithing recipe uses the bars they smelted. Never charge both the full ore equivalent and the same bars. Calculate raw ore equivalents through existing smelting recipes, including copper/tin and coal; the former flat 25-ore rule must be rebalanced against actual bar quantities and metal availability before enabling this ladder.

#### Proposed ordinary weapon bridges

Seven additions per family give fourteen ordinary bands at 1/3/5/10/15/20/25/30/35/40/45/50/55/60. Existing top-tier combat stats stay unchanged. Ordinary purchases, Smithing outputs and Crafting outputs use **material + grade + weapon type**, not unique legendary names.

| Inserted style level | Material/grade | Bar input |
|---|---|---|
| 3 | Tempered bronze | Bronze |
| 5 | Fine bronze | Bronze |
| 15 | Fine iron | Iron |
| 25 | Fine steel | Steel |
| 35 | Fine mithril | Mithril |
| 45 | Fine adamant | Adamant |
| 55 | Fine rune | Rune |

Examples: **Fine iron longsword**, **Fine steel dagger**, **Fine mithril warhammer**. Ordinary bows and staves retain wood/string and their current skill roles, with forged fittings/bands made from the corresponding bars. Their labels should make both function and metal tier clear; the model uses “Fine iron fitted bow” and “Fine iron banded staff” as working names. Modelled weapon bonuses/prices remain interpolated between existing neighbours. Exact values and required metal IDs appear in upgrade-expansion-model.json; recipe quantities and gates remain to be integrated.

#### Rare weapons have earned identities

Reserve names such as **Brinesong**, **Quiet Lantern**, **Last Toll** and **Ash Canticle** for special tower prizes, boss drops, rare loot or comparable earned rewards. These are a name bank, not newly granted rewards. Preserve existing named rare items and their sources. Do not add ordinary purchase, Smithing or Crafting routes to these weapons or quietly replace their drop tables. A named rare weapon can still depict metal construction without becoming generically forgeable. Ordinary crafted weapons remain a viable preparation route, not inferior filler that forces a rare drop.

#### Evidence and limits

Reproduce with `EVIDENCE=docs/upgrade-expansion-model.json node scripts/model-upgrade-expansion.cjs`. This is an isolated engine model: it does not add items to the shipped catalogue.

At controlled Fishing 20, shrimp cycles move from 1,840 ms at the proposed 4% tool to 1,020 ms at the unchanged 45% cap. The model retains existing perks and speed floors. These are granted test states, not a new-player timing claim.

Boss comparisons use 24 seeded forecasts per configuration, granted recommended combat skills, appropriate existing armour and abundant bread. Only the sword family was forecast. Grubnash averages 27.67 → 27.33 seconds; Old Tusk 58.5 → 53.5; Barnacle 50.33 → 47.83. The current top-tier encounters remain unchanged. Frostmaw is a warning against assuming stronger automatically means validated: average successful fights shorten, but the small sample changes from 24/24 to 23/24 wins as attack timing changes. Repeat larger samples and test food sustainability before enabling.

Not yet established: natural resource and gold affordability, complete first-hour pacing, ranged/magic balance, all weapon weaknesses, crafting recipe placement, drop value, artwork differentiation or player enjoyment. A larger catalogue should be enabled only after those checks. The live copper correction already resolves a concrete reachability issue without importing this unfinished ladder.

#### Implementation requirements

Use an ordered catalogue rather than hard-coded five-tier loops. Preserve existing item IDs and permanent ownership when inserting rungs. Audit shop readiness, auto-tool selection, tool comparisons, saves, workers, recipes, discovery, field-guide perks, art and all simulations together. Every proposed item needs distinct code-drawn art and a real source/use before release. Do not sell placeholder clones or claim this model is the finished doubling.

## docs/upgrade-purpose-audit.md

### Upgrade purpose audit — 19 November 2026

Owner rule: the thing being upgraded must provide a believable reason for its actual benefit. A physical speed upgrade, a teaching aid and a magical effect must not be described interchangeably.

This pass covers all 21 shop skill/tool families (50 graded tools and 16 three-rank workshop families), their shared item information, and Scholarship upgrade names. Checked the skill-related house improvements too: reference books support learning, a workbench/anvil support production speed, organised tool storage supports fieldwork, and compost/feeding facilities support crop/animal production. No new mechanical effects, changed numbers, recipes, resource costs, gates or save IDs are introduced.

#### Physical tools

Every grade inherits its family's explanation, shown in selected shop details and item tooltips. Existing grade/material names and artwork remain.

| Family | Actual effect | Physical explanation |
| --- | --- | --- |
| Fishing rods | Shorter catch interval | Balanced fittings and controlled line retrieval help land each catch. |
| Axes | Shorter cutting interval | Cutting edge and secure handle remove wood with less wasted effort. |
| Pickaxes | Shorter mining interval | Durable point and balanced head break ore-bearing rock efficiently. |
| Thief gloves | Shorter thieving interval | Fitted fingers and reinforced cuffs improve control over pockets and locks; no claim of increased success chance. |
| Hoes | Shorter crop-growing time | Improved soil preparation gives roots better access to air and water. Explicitly about growing time, not fictitious planting/harvesting timers. |

#### Workshop ranks

These retain their actual +3%, +6% and +9% skill XP effects at levels 5/25/50. The explanation describes learning through ordinary existing activities; no extra practice activity or minigame is implied. Timber, forged fittings and the existing metal inputs support these physical structures and guides.

| Skill | Purchase | Why it improves learning |
| --- | --- | --- |
| Cooking | Practice cookware | Measures and even heating help teach temperature control. |
| Smithing | Smithing patterns | Engraved patterns provide a reference for correct forging. |
| Crafting | Pattern bench | Measured guides make accurate cuts and mistakes easier to recognise. |
| Magic | Spell study stand | A steady focus and casting guides support learning from spells. |
| Hunting | Track study kit | Casts and measuring guides teach recognition of animal signs. |
| Beastmastery | Handling pen | A controlled space supports learning companion handling. |
| Exploration | Survey kit | Calibrated measuring guides support learning through surveys. |
| Scholarship | Study desk | Notes and references can be compared in one organised place. |
| Herbalism | Herbal study bench | Labelled preparation guides support plant recognition and preparation. |
| Enchanting | Enchanting bench | Etched guides and clamps support study of inscriptions. No separate Runework skill. |
| Carpentry | Joinery templates | Measured templates help recognise mistakes in woodwork. |
| Sailing | Navigation table | Charts and plotting instruments support learning from voyages. |
| Melee | Melee dummy | Striking zones support positioning and control. |
| Ranged | Archery targets | Aiming marks support learning from shots. |
| Defence | Guard dummy | Marked angles support guard-position training. |
| Health | Conditioning frame | Supported exercises develop conditioning through Health training. |

Descriptions live with `D.SKILL_COMMISSIONS`; the shop uses the same purpose for every rank. Required previous ranks also use the updated names. Existing saved rank ownership is keyed by skill ID and continues unchanged.

#### Scholarship corrections

- Sharper Tools I–III → Efficient Fieldwork I–III. Its gathering-speed effect includes activities that do not involve a cutting edge; handling and work routines fit the real scope.
- Better Bellows → Forge Heat Studies. The existing effect is Smithing XP, so studying heat fits it better than a hardware upgrade implying speed.
- Spice Lore → Heat Control. The existing benefit reduces burnt meals, so the subject is temperature rather than seasoning.
- Waste Not → Productive Methods. It grants occasional double output, not ingredient preservation. The description now says useful extra output explicitly.

Other studies retain their names where their effects fit: packs add capacity, recognition studies reveal information/finds, weapon drills increase damage, battle plans reduce damage, and practical studies unlock their named recipes. Stable research IDs and prerequisite links remain unchanged.

#### Boundaries and verification

The earlier proposed selectable enchantments and material-preservation purchases are not enabled by this naming pass. Do not advertise them as shipped. No rebalance is necessary because engine effects and values have not changed.

Use shop-skill-updates.cjs and its browser suite to exercise real purchases, saved ranks and rollback; regression plus ui-fit/ui-current are the delivery gates. Catalogue checks retain long-name, phone and both-theme coverage. The visual audit additionally opens all 21 families at 1280×720, 1920×1080 and 390×844 in both themes, verifies full labels and visible actions, and captures representative tool and workshop details. Screenshots grant level-35 test progress; they are not normal progression evidence.

## docs/accessibility-audit.md

### Accessibility audit (Part B, finished 26 Nov 2026)

Run it with `EVIDENCE=out.json node scripts/audit-a11y.cjs` while the preview is running.

#### What was checked

- **Pages:** 13 core pages: Home, Activity, Quests, Map, Village, Hero, Guide, Shop, Combat, Fishing, Cooking, Skill levels and Settings.
- **Viewports:** 390 × 844 (phone) and 1280 × 720 (short desktop).
- **Zoom:** both viewports again at 200% browser zoom. The CSS viewport halves, giving 195 × 422 and 640 × 360.
- **Themes:** both themes.
- **Fixture:** a fresh hero.

#### Results

| Check | Result |
| --- | --- |
| Horizontal overflow at 390 × 844 and 1280 × 720 | None, in both themes |
| Horizontal overflow at 200% zoom on the short desktop (640 × 360) | None |
| Horizontal overflow at 200% zoom on the phone (195 CSS px) | 10–88 px on most pages (worst: Combat and Skill levels) |
| Targets under 24 × 24 CSS px, before | 15 kinds |
| Targets under 24 × 24 CSS px, after | 3 kinds |

The phone-at-200% case is narrower than the 320 CSS px that WCAG 1.4.10 asks content to reflow to, so it is recorded here rather than fixed.

#### Fixed

- **Top bar icon buttons** (Home link, bell, mute) were 18 × 28 on phones. They are now at least 24 × 24.
- **"Next · Lv" skill-page buttons** (`.sh-next-btn`) were 21 px tall. They are now 24.
- **Other controls** were 20–23 px tall. On desktop they are now 28 design px, so they stay at least 24 CSS px at the 85% zoom floor. This covers:
  - text links styled as links (`button.linkish`);
  - settings switches (`button.tog`);
  - theme buttons.
- **Now card label at 1280 × 720:** its line height was tightened so a wrapped label no longer pushes the left column 2 px past the window.

#### Open (recorded, not fixed)

- **Map town markers** (SVG `g.mt`) are 16–17 × 14–28. Enlarging them changes the map art's scale. Each marker also has a full-size town button in the map's side list.
- **Skill-page "Next · Lv" goal button** (`.sk-goal`) is 20 CSS px tall at the 85% desktop zoom floor. It sits in a fixed-height activity panel that `tests/ui-fit.cjs` keeps from scrolling, and Skill levels offers the same detail.
- **Skill rail rows** are 34–35 design px each (29 CSS px at 85% zoom) on short windows, so all 17 rows stay visible as the owner requires. They pass 24 px. The owner's rule keeps every skill visible, so rows cannot grow to 48 px on a 720 px window.
- **Contrast candidates.** The audit reads the nearest opaque background colour. It cannot see gradients, images or the town scenes behind text, so most results below 2:1 are text on gradient buttons or on pixel scenes. These need a visual check, not a colour change:
  - primary buttons;
  - town names on the map;
  - the coin price chip.

  Candidates near 3.4–3.9:1:
  - `span.h-lv`, the top bar level badge;
  - `i.hubdot.num`, the menu count dot;
  - `span.choice-state`;
  - `small.warn`.

  (The light theme was removed on 28 Nov 2026; the game is dark only.)

## docs/visual-audit-2026-11-27.md

### Visual audit, 27 Nov 2026

Three report-only browser audits of `main` (ae79f1e) covered every page and state the game reaches from a fresh hero and
a mid-game fixture (every skill 30, three towns cleared, coins and materials), at 1440×900, 1280×720 and 390×844, in
light and dark, with reduced motion and Settings → Reduce effects. Together they reported 84 bugs and 32 suggestions.
This file records what was fixed on `claude/visual-audit`, what is still open, and the decisions that belong to the
owner. Screenshots and simulations are evidence, not human playtests: sound, real-time feel and long sessions still
need a person.

#### Fixed

Shop, skills and Hero
- Backpack: the "a restoration needs this" house was drawn at the slot's full 48px over the item, hiding half the pack.
  It is now a 20px corner badge (an ID-level pack rule had been overriding the badge size).
- Shop → Sell: the same marker pushed "25 held" out of the fixed 170px card. On cards it is a corner badge with the
  restoration's name in the tooltip.
- Activity scenes: villagers stood in the mine, at the forge, on the hunting ground and on open sea once a town was
  restored. Removed: backdrops have no bystanders, and townsfolk walk the Home and Village scenes instead.
- Now card: "then <next task>" was hidden on desktop. It now shows on short windows and on the task's own page, where
  it replaces "on this page".
- Activity details at 1280×720 were cut off mid-line (a locked survey's reason, Smithing's stats). The scene gives up
  its height first, then the details scroll inside the panel.
- A fresh hero's route to the copper pickaxe landed on an empty shelf ("Available only" hid it). A route now pins its
  tool on the shelf until the player picks another card or flips the switch.
- Buy back drew its own header and moved the category row. It now uses the shared shop header.
- Tool shelf: owned tiers disappeared after a purchase, so the selection jumped to the next tier under a "Bought"
  label. Every tier stays on the shelf; owned ones read "✓ Owned" and stay selected after buying.
- Work scenes: the hero's body rotated 2–5° while working, smearing its pixels. It now moves in position only; tools
  still swing.
- The target inside a work scene had an outlined route box around it. Scene pictures are no longer route controls.
- Scholarship, Melee, Hunting, Exploration, Herbalism and Enchanting showed a placeholder dot as their icon in page
  headers, the field guide and route chips. Every skill's pixel icon is now registered.
- A disabled Queue next to a disabled primary looked usable. Disabled secondary controls fade their outline.
- Recipe category tabs showed "Steel Lv 30" greyed out at Smithing 30. Tabs now say what actually locks them
  ("Find Steel bar" or "Lv 50"), with the full reason in the tooltip.
- "Restore Rekindle the village…": project names are already verbs, so the gate reads "Rekindle the village forge
  first". The same fix applies to local supplies.
- The hunting action read "Hunt ???" for unnamed animals. It now reads "Hunt".
- The next-perk chip ran past the panel edge. It wraps.
- Farming: "Harvest ripe crops" was the main action on an empty field. It leads only while something is ripe (live),
  and planting leads when plots are empty and a seed is chosen.
- Starter weapons are written in sentence case like the armour (Bronze sword, Wooden staff…).
- Local supplies said "Requirements unmet". They now name the step.
- Hero → Tools showed the undiscounted price. It now shows the shop's price after the Thieving discount.
- The phone bottom bar used 12px labels and 11px counts. Both are now 13px.

Combat
- At 1280×720 the doll was cut at the waist and the Legs, Ammo and Weapon slots couldn't be clicked. The doll keeps its
  own height; the two training buttons share a row, and on short windows the "Slot 3 · Combat 40" line moves into the
  Abilities heading's tooltip. All eight slots are verified clickable.
- The sixth creature in an area wrapped onto a clipped row and lost its Track button. The list of places now scrolls.
- The killing blow and its "slain" flash landed on the next creature on a busy frame. The next creature now waits
  until the blow has visibly landed and the fade has played; fight timing is unchanged.
- The death fade copied the whole foe card into the toast layer, where it grew 2–3× and covered the Food panel and
  pop-ups. It now copies only the sprite, at its drawn size, inside the stage, and is skipped while a pop-up is open.
- Challenge in the Boss pop-up left the pop-up covering the whole fight. Starting any fight now closes the pop-up.
- Phantom "hurt" sounds: forecasts scheduled them and they played for real. Fixed.
- Trial tower floors used hunting-ground animals (a Lv 107 bear on Mossbarrow floor 1). Floors are the town's own
  fighting creatures again. `TOWERS=1 node scripts/sim-bosses.cjs` gives identical results before and after: the sim
  never loads the hunting roster, so it was always tuning these creature floors, and the game now matches it.
- On phones the foe was drawn at 6× next to a 4× hero and spilled out of its frame. It is now 4×.
- XP floats appeared while the arrow or spell was still in flight. They now wait for the impact.
- The fighter stood tilted 2° at rest, which jagged its pixels. It now stands upright.
- Unlock pop-ups opened over a fight you were watching, including bosses. They wait, and the bell keeps them.
- With no food, defeat advice said "remove Second Wind". Food advice now comes first, and removing a heal is never the
  headline tip.
- Hover lifts on pack slots and pens used `transform`. They now use `translate`.
- "1 stories completed" now reads "1 story completed".

Home, Quests, Village, World
- After time away, a long stop reason pushed rail rows under their 34px floor and Sailing off the window. The reason is
  now two lines at most, with the full text in its tooltip.
- Level-ups read "Experience bonus is now +-66%." The figure now matches the skill's own "+N% XP" chip, and nothing is
  shown when there is no bonus.
- Home's town scene was at 2.36×, 1.78× and 0.56×. It is now a whole-number scale (2× desktop, 1× phone) cropped by
  its card, with the scene's own sky above it; the walkers follow.
- Quest pictures not yet earned were invisible in the dark theme. They are now a light ghost.
- The phone top bar cropped the hero portrait to its hair. It now shows the whole 48px face.
- Story dialogue text touched its outline. It has padding now.
- Home's accept button said "Meet Elder Wren". It now says "Accept quest", and the toast names the Current tab, not
  "Active".
- Requirement rows ("What you need") now have padding off their outline.
- Title-screen fireflies ignored reduced motion. They hold still now.
- The planning unlock pop-up said "Tap" on desktop. The wording now works on any device.

Lines around things (owner, 27 Nov: "I despise seeing physical lines around things")
- Nothing you can't click draws a border, ring or outline any more, and nothing inside a button does either: combat
  chips, drops and the foe's damage tags, the box round the creature on the stage, the unlock pop-up's ring and ripples,
  Welcome back's boxes, the bell's rows, the hero level badge, ringed menu dots, technique dots, quest-row portraits,
  boss faces on the map, field-guide numbers, the ranch board's frame. Tints and soft glows show state instead.
- Dark theme: locked silhouettes are pale shapes instead of black ones with a drawn edge.

#### Still open (bugs)

- Farming: the "Empty plot" label overlaps the soil sprite on short windows. The livestock icons look washed out.
- Shop → Equipment: Bronze sword has no stat line, lock icons in cost rows are twice the size of the other cost
  icons, and "Buy —" is disabled with no reason. Rare wares offers 1/10/100 for one-of-a-kind items. Cost rows need
  gaps between the amounts.
- Sailing: Gull Rock floats at the top of the sea scene, and survey-chart cards have no picture.
- Enchanting has an unlabelled "0" tab. Carpentry's boat route points to the page you're on.
- Smithing's anvil is drawn at 4× beside the 3× hero.
- The item detail repeats the stat block, and its title is pale in the light theme.
- The Now card grows by about 13px when a task starts, which shifts the rail.
- Phones: the "Combat" card and an empty panel sit above the header on several pages; the Now card text is cut off.
- Dark theme: tab icons are hard to see on dark green.
- Combat: sounds play at the round tick rather than at the visible impact (`strike_sync.js` covers work only);
  leftover "+XP" floats after a defeat; truncated ability names ("Second …"); the world-event pill covers the ability
  slots; the boss victory scene repeats Wren's line and still shows "Grubnash · Ready"; the practice yard swings the
  bow like an axe and draws the hay-bale butts as an arrow; drill pages have two tab rows; the "Your fighter" column
  arrives about 80 ms after the page; `snapAll` rescans the whole page on every DOM change (a likely jank source).
- Combat: in a town whose boss is already beaten, the Next boss panel is an empty box.
- Village: after a delivery, the button under the pointer becomes a route chip; "Deliver 12" shows what you hold
  rather than what's needed; "Collect proceeds · 0 coins" is enabled with nothing to collect; "Complete project" is
  7px below the window at 1280×720.
- The Settings segmented buttons use 13px text.
- World events: after choosing, the only exit is still "Decide later"; "Track it · Lv 14" is enabled for a level-1
  hero; unaffordable choices read "150 coins · Need 150 coins".
- Bell history: the buttons for "Waiting in Activity" and "Items gained" open Home.
- Quests: the page notice covers the tab row for 9 seconds; Daily errands hides the tab row.
- Notes appear under a pop-up's dimmed backdrop. Coins jump in the top bar before the claim animation counts up.
- The world map at 1280 shows region labels about 5px tall.
- Quest-reward icons are 16px inside large discs.

#### Owner decisions (27 Nov 2026)

1. **Weapon names: decided.** Anything you can craft, buy, upgrade or get from a quest is named for its alloy or wood
   (Iron sword, Runite dagger, Oak shortbow, Fine steel longsword). Named weapons exist only as rare drops. The 33
   crafted and sold weapons that had fantasy names (Soldier's Blade, Starsunder…) now use their alloy names; the
   named uniques were already drop-only. `tests/weapon-names.cjs` holds both halves.
2. **Animals at your Hunting level: decided, no change.** They stay ??? until the first catch, even a chicken.

#### Suggestions

- Give Melee and Ranged technique cards real pictures instead of a 10px dot; make Magic spells picture-first cards.
- Exploration, the training yard, Herbalism and Capture prep reuse the workshop interior; each deserves its own district.
- Keep the stage column width steady across Spellbook, Runes and Alchemy.
- "Max ×13,736" can spend 54,944 coins in one click: add a confirm or a cap.
- The fresh-hero shop shows nothing to buy; show the next tier as a goal.
- Achievements' "Show all 93" works like a collapsed disclosure; give the list its own scroll area.
- Decisions waiting: six identical primary buttons; order them or make one primary.
- Settings → Saves offers copy/paste save text twice; merge them.
- Add a heal number on the hero when eating; say "Miss" instead of a blue 0; keep damage numbers above heads.
- On phones, put the fight stage first on Combat, and drop the sticky header that covers it.
- Event art: "three bandits" shows one oversized goblin brute.

## docs/visual-audit-2026-12-01.md

### Idlewick screen audit · 1 December 2026

The audit covers 44 registered game screens at 1280 × 720 and 390 × 844, each with a fresh hero and a separate progressed fixture. The fixture grants skill level 40, materials, coins, early-town access and a few defeats to expose later controls. Captures include the title, Wren’s incoming letter, the reply, all three Magic workspaces, both farm views, the Shop categories, Quest states, Field Guide entries, Settings groups, a return summary and representative dialogs. The viewport sweep used the active Hearthside theme and reduced motion to keep the captures still.

The screenshot bundle contains the original audit frames, the measurements and corrected screenshots for the confirmed overlaps. The audit checks viewport bounds and uses a hit test at each visible control’s centre. Scrollable content below the fold, intentionally protruding level badges and map markers are reviewed as layout evidence rather than counted as broken clicks.

#### Corrected during the audit

| Screen | Finding | Change |
| --- | --- | --- |
| Cooking and other preparation menus | The list faded in over the Cook and Queue row. Underlying controls showed through during the transition. The trigger tooltip could cover the same list. | Keep the menu opaque during entry, dismiss the trigger tooltip, fit the list to available space, and hide the workbench action row while the menu is open. The row keeps its original position when the menu closes. |
| Magic | At 1280 × 720, the Help button and the final locked Spellbook card intersected. | Place Help in the common Magic header beside Perks and upgrades. |

#### Remaining layout priorities

| Priority | Screens | What the screenshots show | Target improvement |
| --- | --- | --- | --- |
| 1 | Fishing, Cooking, Carpentry, Mining, Smithing, Thieving, Hunting, Exploration and Magic on a phone | The HUD, page tabs, skill readout and scene use most of the first screen. On Fishing the first bread-paste step reaches the bottom bar. On Cooking and Carpentry the primary action starts below it. Magic’s equip and combat controls sit at the same fold. | Keep the selected task, one relevant prerequisite or preparation control, and its primary action visible on entry. Move the detailed XP, perks and upgrade readouts into the existing progress area. Keep the scene visible when working. |
| 1 | Combat on a phone | The area list and creature controls arrive before the stage, training and food. The tracked target and the control for starting or leaving a fight need a single predictable position. | Use the existing readiness strip for the selected fight, with Track, Explore or Retreat beside it. Keep Food and Auto-eat reachable from the active fight view. |
| 2 | Field Guide, Museum, Collection | On the phone, the Field Guide topic chooser can take the screen before the entry, and the Museum leads into a large grid of empty slots. On desktop the Museum grid makes unfinished rooms look more similar than they are. | Open the selected entry or wing first. Keep an index one tap away and show the next discovery or donation at the top of its own section. |
| 2 | Town projects and Map | Repeated “Needs” pills compete with the artwork and tell little about which site can take a contribution. The destination buttons and map each repeat the same access state. | Give ready projects the strongest marker. Use a quieter icon for an unavailable site and show the actual missing material on selection. Keep the map and its destination action together. |
| 2 | Shop, Backpack, Bank and Tools on a phone | Several rows of mode, category and filter buttons land above the items. On the Shop capture, the first upgrade is only partly visible before the fold. | Give the primary categories one row. Keep filters close to their catalogue and hold the selected item's action in a predictable place. The direct Backpack entry is already visible in the HUD. |
| 2 | Quests, Journal, Records, Achievements and Mastery | The phone stacks hub tabs, status choices and chapter lists before the selected story or progress record. “Upcoming” and locked entries take space while the current task sits lower down. | Keep the current objective or selected story visible and use the existing list to switch entries. Retain the full journal and archive navigation. |
| 3 | Settings and Help | The panel groups are distinct. Some phone layouts still place the first save control or a secondary toggle below the fold. The two rows of header controls add to this. | Give Save now and backups first position in Saves. Keep a short category row and let the individual controls use the reading width. |

At these two sizes, the registered-page sweep reported no document-wide horizontal overflow or uncaught page errors. The audit does not measure every item, save state or animation timing. Numerical control reports retain the unfiltered evidence.

## docs/visual-rollout-approval.md

### Visual rollout approval - 16 December 2026

Owner approved the visual audit concepts and implementation in recommended order: shared redundant-title/navigation cleanup; larger focused Farm pen tabs with live ready counts and separate care/market; Scholarship tier imagery and active slots; sparse Magic, Melee/Ranged and Enchanting workspaces; adaptive display density. Preserve original art, green actions/blue selection, requirements, costs, progression and saves. Verify actual-game before/after at desktop/laptop/Retina sizes. Ask only for genuinely new visible choices.

## docs/whole-game-qa.md

### Idlewick skill playthrough and QA

The skill sweep exercised all 21 skills in the rebuilt browser game, with an entry, middle and late checkpoint for each. Each checkpoint verified that its activity completed and granted XP or advanced the relevant system. Four separate fresh-save opening runs followed Home guidance with real costs and no granted progression.

The skill checkpoints used isolated saves with granted levels, access and some materials, then advanced the real game clock. Middle and late typically mean skill levels 45 and 98. Combat XP checks used a controlled opponent at each tier. Separate encounter tests covered boss and special-attack behaviour. These results cover sampled paths through all skills, not every recipe, weather combination, skill level or hardware configuration.

| Skill | Entry | Middle | Late |
|---|---|---|---|
| Fishing | Shrimp | Arctic char | Ghostfin |
| Woodcutting | Tree | Maple tree | Wraithbark tree |
| Mining | Copper rock | Gold rock | Voidstone rock |
| Thieving | Villager | Dwarven miner | Royal vault |
| Farming | Potato | Goldleaf herb | Starfruit |
| Cooking | Shrimp | Swordfish | Ghostfin |
| Smithing | Bronze bar | Fine steel warhammer | Astral platelegs |
| Crafting | Flax string | Diamond ring | Elder staff |
| Magic | Copper rune batch | Quartz rune batch | Quartz rune batch |
| Scholarship | Efficient Fieldwork I | Field notes | Field notes |
| Melee | Mudling | Goblin | Goblin |
| Defence | Mudling | Goblin | Goblin |
| Ranged | Mudling | Goblin | Goblin |
| Health | Mudling | Goblin | Goblin |
| Hunting | Chicken | Red deer | Polar bear |
| Exploration | Willowbrook field chart | Emberfall Citadel observations | The Hollow Crown observations |
| Herbalism | Reed bait | Field ward | Sap-sweetened draught |
| Enchanting | Bronze sword | Arcane rune | Starmetal-bound bow |
| Carpentry | Planks | Sloop | Galleon |
| Sailing | Gull Rock | Reed Inlet | World’s Edge |
| Beastmastery | Thimblefox | Mirelight stag | Eclipse roc |

Magic also earned XP in a real Goblin fight with a staff and consumed runes. The Sailing checkpoint earned the Saltmere field chart before launching Reed Inlet. The midgame Enchanting checkpoint completed Practical rune patterns and then made its own inscription batches. Beastmastery awarded XP during the Eclipse roc attempts. That seeded set did not capture the roc, so the late result verifies the activity and XP path.

#### Fresh saves

| Opening and kit | Grubnash defeated | Run length |
|---|---:|---:|
| Kitchen, sword | 24.5 minutes | 90 minutes |
| Kitchen, bow | 26 minutes | 90 minutes |
| Kitchen, staff | 32.5 minutes | 90 minutes |
| Timber, sword | 21 minutes | 45 minutes |

Times are simulated game time under a guided policy. The three 90-minute runs entered Mossbarrow and completed the market restoration. None defeated Old Tusk within that budget. Staff took longest to clear Grubnash and returned to rune preparation in Mossbarrow. Check whether that feels like choosing a mage build or repeatedly interrupting it for supplies before changing rune costs.

#### Weakest active skill: Sailing

Its dependencies and rewards already work. A chart earned in Exploration opens Reed Inlet, where eight trips yielded quartz, birch and cloth. World’s Edge gave rarer cargo, but used the same loop: take the largest available boat, select an island and let the timer repeat. Weather, methods and the shallow-water refit change rates. The destination rarely changes what the player decides to do.

Start with one route, Reed Inlet. Offer two preparations on the same voyage card: a shallow-water rig for steady quartz and birch, or a cargo fit for greater cloth yield with a longer return. Give each choice a specific existing use and show expected cargo and trip time together. Let either run unattended and keep the fit saved per route. The player should be able to make a useful choice before clicking Sail and tell, on return, what that choice did.

Only expand to later islands if that choice is worth revisiting. Use the existing Exploration chart, Carpentry refit, cargo order and return-summary systems. Scholarship is the next candidate to review: Field notes remained useful for repeatable XP at both checkpoints, but a late scholar would benefit more from a short research project that changes a route or unlocks a practical technique.

#### Validation and limits

The 128-file suite reported 125 first-pass successes and three passes on isolated retry (companion effects, scene life and time effects). The overflow sweep at 1440×900, 1280×720 and 390×844 reported zero findings in its midgame fixture. The existing page audit passed. The run found and fixed mid-scout save recovery and Enchanting recipe navigation. The ingredient review also fixed missing source links for Resin, Sap, Fish Oil, Ore Dust and Sinew. The last change passed the Muse, cross-skill, opening-route, item-navigation and skill-depth browser checks. The unlock-animation assertion samples the first animation frame with the live loop paused so a refresh cannot replace the node before measurement.

Tests used Chromium and isolated saves. They did not measure enjoyment, verify native builds or reproduce an unassisted human playthrough to maximum level.

## docs/writing-review.md

### Writing and navigation review — 17 November 2026

The player asked for natural speech rather than cryptic shorthand, actual ingredient names, stable controls and meaningful notification destinations. This pass changes presentation and authored text directly in the existing systems.

#### Writing

Reviewed all 90 ordinary quest requests, all 42 mastery-guild requests, 27 character voice profiles, 22 first-use lessons, story scenes and related journey/People/lore copy. Ordinary requests now use the giver’s voice, with a concrete problem and understandable request. The journal prints each request once. Existing quest IDs, targets, quantities, rewards, branching choices and gates remain intact.

Orrin’s former “One notch for every raid. I have nearly run out of gate” was a compressed joke about tally marks. It now reads:

> See the marks on this gatepost? I cut a notch every time the goblins raid a farm, and I’m running out of room. This week they’ve stolen grain, two hens and somebody’s washing. Their chief, Grubnash, calls himself a king. As far as I can tell, his kingdom consists of our missing laundry.

Other corrections include Frostmaw consistently being an ice troll, Whisper asking for the actual cooked-herring payment, a communal supper explaining Brunn’s lobster request, and a missing cod delivery explaining why Piers accepts a mixed catch. Consequence and restoration descriptions use a narrator where a villager would otherwise recite UI mechanics. Character personalities, hesitancy, warmth, dry humour and history-dependent responses remain distinct.

All acceptance actions keep the explicit **Accept quest** label. The request for less text applies to repeated guidance, not replacing a clear quest action with “I’ll help” or an icon.

#### Required items and discovery

The latest player instruction explicitly names required inputs. A requirement now says **Potato ×1** or **Raw sardine ×3**, with its acquisition source and source level secondary. Shared requirements, route labels, project materials and recipe-lock reasons agree. This supersedes the older rule that hid even required input names. Undiscovered recipe outputs still show ??? and cannot be produced simply by having a high production level. Sources remain directly selectable without starting work.

#### Stable interaction and meaningful counts

Shop navigation lives outside the changing item details. Tools, Equipment and Supplies share the same panel and footer geometry; long explanations scroll inside the details body. The purchase/upgrade action stays anchored. Combat no longer replays page-entry motion on same-page renders or shakes the entire arena for a boss special; fighter motion and hit feedback remain.

`DQ.actionTargets(page)` supplies both counts and destinations. Numbered menus select the exact ready quest, project, research topic, farm subsection/page or affordable tool commission. Ready quest claims take priority over new offers. Ordinary navigation without actions retains its remembered destination. Navigation never starts, claims or spends automatically. Home/Activity history creates no count, so a past quest notification cannot leave Home permanently showing “1”.

The tool audit also corrected the first reinforced commission to 25 copper, while the starter pickaxe stays coin-only. The proposed doubled catalogue is separately documented in [upgrade-expansion-proposal.md](upgrade-expansion-proposal.md); it is not enabled by this writing/UI pass.

#### Validation scope

Meaningful checks cover quest voices and duplicate removal, named undiscovered inputs, exact badge destinations, stationary shop geometry across themes/sizes, combat container bounds across special/hit/render events, conversation continuity, journal actions and responsive layouts. Regression, discovery, shop atomicity, Hunting integration, artwork and desktop storage checks remain applicable. Automated fixtures demonstrate behavior and fit; they are not human comprehension, humour, enjoyment or real 120 Hz performance evidence.

## docs/hunting-crafting-loop.md

### Hunting, Crafting and Beastmastery — 16 November 2026

> 26 November 2026: egg expeditions are retired. Beastmastery now captures animals you have hunted (Beastmastery → Capture), and Hunting has one ground with tier tabs. See docs/beastmastery.md, "Captures and lucky eggs". The expedition text below is history.

Implemented the approved first slice. Further skill minigame designs remain proposals. Decisions happen before a run; no reaction tests, mandatory bait rotation, extra currency or repeated stage clicks were added.

- **Hunting:** Fieldwork is the default, with Set → Wait → Check reflecting the real repeating action. Existing Quarry recommendations/combat remain available. Fieldwork supplies the existing regional material pool and can discover a signature egg once Beastmastery is open. It earns Hunting XP; old `train:lure:<town>` action/Guide/quest IDs are retained. Known material focus is optional and only available with a usable precision trap (weight 3 versus 1 for each other material, not a guaranteed drop).
- **Crafting:** Wooden trap remains Crafting 2 (2 logs + string). Reinforced field trap: Crafting 12, 2 oak planks + 2 iron bars + string; usable at Hunting 15, 8% break chance. Precision field trap: Crafting 35, 2 maple planks + 2 steel bars + 2 string; usable at Hunting 35, 2% break chance and focus. Wooden traps retain their 25% break chance. The strongest qualifying owned trap is chosen automatically; spare stock can be in the bank. Exhaustion stops safely, and a lower qualifying trap is used when available.
- **Beastmastery:** Egg expeditions, hatching, assigned companions and deliberate training remain here. Padded live trap: Crafting 20, 2 oak planks + 2 cloth + 2 string, consumed on dispatch; 1 real hour, 55% common/20% rare, 10-coin miss return. Rune traps gain a Crafting 55 route (2 magic planks, rune bar, sapphire, 10 runes); boss drops remain. Original Basic/Iron/Rune costs, odds, deadlines and five-track guarantee are unchanged. Requirement icons route directly to the crafted trap. Existing bond XP is unchanged; assigned-companion victories now give Beastmastery base XP equal to 25% of recorded combat XP, then apply normal skill multipliers. Kindred ranks now improve Beastmastery XP instead of increasing a repeating-training flourish chance that no longer had a live activity. Fieldwork retains the existing occasional XP-flourish behaviour under Hunting.

Fresh heroes retain the existing multifaceted Hunting gate: 20 logs chopped, 3 held wooden traps and Combat 8. Beastmastery still needs 3 held traps and Combat 10. These requirements keep the traps. Crafting opens through Hettie's existing main quest. New recipes use the shared ingredient-discovery rules and direct-source navigation. Higher traps don't bypass habitat levels or roads.

#### Shop and scenery follow-ups

Shop Buy has Tools, Equipment and Supplies. Tool families show all remaining tiers, with existing increasing coin prices plus 25 relevant ore (Steel-tipped also uses 10 coal). The first reinforced pickaxe is coin-only to avoid requiring Mining to unlock Mining; the free pickaxe quest remains. Ordinary metal equipment purchases also require the corresponding materials, multiplied by quantity. Rare wares retain their existing separate rules. Tool commissions become available when their original region opens; buying does not require another trip there. Acquired/obsolete tool tiers disappear and cannot be repurchased. A permanent acquisition ledger preserves tool effectiveness, recognises older owned/banked tools and records crafted/reward tools too. Transactions recheck costs and roll back on failed saves. Green category/family cues count fully available upgrades; amber means materials are ready but coins are short.

17 November correction: the first reinforced commissions use 25 **copper** ore, available before later-town iron; the starter pickaxe remains coin-only. Higher tool and ordinary equipment material costs stay as described above. All shelves now share anchored navigation and a purchase footer, with changing details inside the body. Numbered shop/family menus select an affordable commission rather than returning to an unrelated remembered item.

Seventeen original code-drawn skill workplaces now follow the viewed page. Combat retains its area scenery; general pages retain the chosen hills/forest setting. Scenery is cached and quiet under both theme washes. No image generation or external art was used.

#### Integration evidence and limits

- `tests/hunting-loop.cjs`: 16 checks for recipe references, fresh gates, actual crafting, trap selection/bank fallback, skill/Guide/quest events, exhaustion, concealed/invalid focus, online/offline parity, legacy save resume, save validation, absolute-time dispatch/once-only returns, forecast/failed-save safety, shop conservation/duplicates/bootstrap and companion XP. Harness loads expansion data in production order and includes skill perks.
- `tests/hunting-loop-ui.cjs`: real start/navigation/stage updates, exact crafting and padded-trap requirement routes, 17 different cached backdrops, live readiness/owned-tool removal, and 40 cases across five viewport sizes and both themes. Laptop checks include field setup and expedition action bounds. Uses isolated saves; the mature fixture explicitly grants levels and supplies.
- Candidate checks passed before enabling: 122 regression checks, 25 existing Beastmastery checks with the candidate loaded, 8 artwork checks including new items, existing desktop storage, 15 connected-system checks, targeted UI rules and the existing full UI-fit suite. Final packaged verification is recorded in HANDOFF.md.
- (Retired 29 Nov 2026 with the trap and expedition loop it measured; Hunting is now the lure ground, docs/hunting.md.) Was `scripts/sim-hunting-loop.cjs` / `hunting-loop-evidence.json`: a new-state route gathers, cooks, fights, defeats the first boss, visits Hettie, completes her actual quest, makes string/traps and starts fieldwork without grants, direct XP edits or unlock overrides. The fixed intervals deliberately overprepare (about 67.7 simulated minutes); this proves reachability, **not** an optimal opening or target pacing. The harness covers the affected rules, not every optional world event.
- Controlled durability fixtures hold Hunting 35 and Guide progress fixed, disable companions and grant abundant trap stock. Across 1,000 cycles: 241 wooden, 73 reinforced and 23 precision traps break; each produces 2,018 material units. Durability changes resupply burden, not baseline haul size. These are seeded samples, not guaranteed results.
- A separately granted level-25 iron-equipped combat fixture with a bond-1 Hearthwolf advances Beastmastery from 1 to 12 over one hour of goblins; previously victories granted no Beastmastery skill XP. Bond rules remain unchanged. This does not establish balance across every enemy/build.
- The existing 24-hour economy supply simulation remains unchanged. It does not buy tools, so its unchanged output does not validate the new material costs; explicit commission costs and bootstrap/conservation checks supplement it.

Human testing is still needed for material usefulness, resupply frequency, the value of focus, companion-skill pacing and the clarity of Fieldwork versus Quarry versus expeditions. No human enjoyment results or real 120 Hz/platform/Steam Cloud validation are claimed. No reset is required by the tested migrations. Fresh-start design takes priority; future unavoidable resets must be explicit, never silent.

## docs/hearthside-journal.md

### Hearthside Journal — 18 November 2026

The owner selected Hearthside Journal from three whole-game concepts and authorised its implementation. The live game now applies that direction, superseding the earlier concepts-only status.

#### Shared presentation

- Warm parchment, ink, forest-green status colours and brass actions. Dark mode uses the same hierarchy on warm forest surfaces. Panels are opaque and mostly flat; scenery stays in the illustrated activity/village/combat views rather than competing with text.
- Cinzel headings and Alegreya Sans body/control text form the new Hearthside lettering option. The bundled fonts work offline in the standalone build. Fresh heroes default to light parchment and Hearthside; explicit saved dark/auto themes and other lettering choices remain valid.
- The 180px skill rail, Combat above Skills, original pixel icons, top-level navigation and mobile navigation remain. Rows are quieter; selected locations have one clear accent. The dock remeasures after task-card/font changes and reserves a few pixels to prevent a laptop-only overflow.
- Buttons, selected/disabled states, equipment cells, tooltips, dialogs, notifications, task choices, recipes, quest rows, shop families and settings share the same material/colour language. Unknown outputs still use silhouettes and honest requirements; locked choice captions remain readable.
- Routine acknowledgements appear at the bottom rather than at a stale control position after redraw. Existing notification settings and reduced-motion behaviour remain.

#### Home and quest flow

Home leads with the actual selected journey's next step. When that step belongs to a quest, it shows the real giver, chapter and live objective counts. It does not change the selected goal, invent rewards or silently start a task. The main action uses the existing quest/task handlers; active work links back to the running task. Ingredient shortcuts remain icon-first, while the main quest Continue action names its destination objective.

The village preview is a contained image beside the chapter, with a visible village action and actual restored-site count. Nearest skill unlocks are lower-priority reference, not a second primary objective. Existing suggestions remain available through goals, skills and the corresponding systems. Home's finished-target hint no longer uses a misleading green completion tick; quest checklists carry progress directly.

`js/hearthside.js` extends existing journey/Home rendering and route controls. `css/hearthside.css`, loaded after the existing styles, contains the visual standard. Existing activity, combat, farm, project, recipe, research, inventory, bank and save systems are preserved. No balance or save-schema change belongs to this redesign.

#### Verification

- Regression: 122 checks; artwork: 8; desktop storage; quest progression: 7.
- Existing one-screen fit and current UI journeys, including laptop/phone/ultrawide layouts and both themes.
- Full UI rules across the page catalogue: discovery masking, readability, supported fonts, pixel scales, no dropdowns/disclosures and wording.
- New Hearthside browser journey: default style; one real chapter action; exact objective routing without auto-start; activity and goal preservation; eight viewport/theme cases; contained village preview; saved theme/font/quest preferences.
- Quest journal: ten layout/theme cases and same-card reward reveal; combat loadout: eight layout/theme cases and actual swaps/ammo; writing/navigation: six stable shop geometry combinations, exact badge routes and stationary combat containers.

These are automated checks plus visual inspection, not human usability sessions, retention evidence or a review score. Native Windows/Mac and Steam Cloud validation are separate work.

18 November shop/source follow-up: tool families are named for their skill. All other skills have three permanent workshop equipment ranks at skill levels 5/25/50, costing 250/2,000/10,000 coins, 25 bronze/iron/steel bars and 10/20/30 logs. These add 3/6/9% skill XP (maximum), preserving combat speeds, crop timers and expedition deadlines; existing tools keep their speed ladder. Shared skill headers link directly to their upgrade shelf. Material requirements are optional investments, not new unlock gates. At equal base XP these ranks require approximately 97.1/94.3/91.7% as many actions; these are arithmetic comparisons, not player pacing measurements.

Boss/tower/unique equipment is excluded from normal stock, rare stock and cache equipment. Buy back offers only previously acquired rare gear absent from pack, bank and equipped slots, one replacement at four times base value; transactions save atomically. Crafting's Hettie introduction is now in Willowbrook at Hero 3: deliver 10 flax fibres (Woodcutting 2) and 5 logs. Flax string is Crafting 1, 2 flax → 3 string; existing leather-string and trap recipes remain. Earned skill unlocks stay intact. Creature portraits in combat now open the existing field-entry popup without changing the encounter. Farm Buy seeds filters the shop to seeds. Choice-list padding contains hover surrounds and tooltips stay above menus.

Requirements follow-up: shared material tiles now show a named input and a single `held / needed` count, including unknown inputs and sufficient supplies. Removed duplicate quantity badges, ticks, “held”, “need more” and missing-count prose. Item names/counts do not wrap within a tile; whole tiles reflow on narrow screens. Workshop unlock counters use the same concise form. Shortened workshop copy to its actual XP benefit.

Item navigation follow-up: every item tooltip has How to get it and Where it’s used sections containing icon buttons. Routes are derived from actual nodes, recipes, shops, creatures, towers, quests, projects, research, farm and equipment definitions; unavailable direct sources are honestly indicated. Recipe outputs remain discovery-gated. Recipe/source shortcuts select the target without starting work; shops never buy/sell automatically. Pointer tooltips stay still and allow crossing into their buttons; focus + ArrowDown enters routes, Escape dismisses, and existing touch-hold behavior remains. Icon names are available through accessible labels and native titles. Exact item names, stats and exceptional effects remain above these sections.

Latest owner direction supersedes interactive hover cards: tooltip source/use icons are passive, borderless images; page source buttons remain actionable. Requirement counts and unlock counters are plain, left-aligned information without surrounding pills. Passive upgrade ranks also lose their button-like frames. Shop header hierarchy is category → shelf actions → skill, with the individual-skill row absent outside Skill upgrades. Primary category contrast uses the shared theme action-ink token. Regression, fit, passive-tooltip and shop journey checks pass; current UI verification follows.

## docs/proposals.md

### Proposals awaiting approval (Nov 2026)

Nothing here is built. Each one needs new rewards, unlocks or quests, or a balance decision.

#### 1. Herbalism: an earlier first strong potion — APPROVED AND BUILT (13 Dec 2026)
- **Problem**: Potion of Might needed Tier II research, so the stretch between unlocking Herbalism and brewing something that changes a fight was long. The approved emergency draught auto-drink helps, but only as a safety net.
- **Built**: War Brewing (Might) moved to Tier I (Scholarship 1), cost unchanged (6,000 coins, 10 iron bars, 45 min; js/research.js). Halving the cost was measured and left alone: Scholarship 10 (Tier II) was the binding gate, not the coins, so half price changed nothing. Granny Bramble's errand The Stillroom Shelf (Mossbarrow, Hero 14, after Seeds of Hope: harvest 2 onion plots, blend 2 batches of reed bait) pays Herbalism materials: 6 onions, 4 cabbages and 2 sunbloom, enough for one early Might potion.
- **Evidence** (`node scripts/sim-economy.cjs 24 --herb`, Herbalism opened at Hero 12 at 0.6 h): War Brewing researched 4.0 h before (3.4 h after the unlock), 2.3 h after the change (1.6 h after the unlock); half price at Tier II 4.0 h. The first Might potion moves little (9.0 h before, 9.2 h after in the sim's other noise) because sunbloom, not research, is the gate: it needs Farming 50 and seeds sold only from Gloomfen (reached at 8.5 to 8.8 h). The Stillroom Shelf's two sunbloom are the only earlier route; a lasting fix would need an owner decision on sunbloom seeds or the recipe. Bosses: `COUNTER=1` and `AUTO=1 node scripts/sim-bosses.cjs` unchanged within run-to-run noise (they do not read research); `COMPARE=1` already showed Might + Haste at the early gates as 100% wins with less food (Oldtusk 11.7 to 9.3 food a win), not a trivial fight. `node scripts/sim-economy.cjs 24` unchanged.
- **Sunbloom seeds in Mossbarrow** (owner, 13 Dec 2026): Mossbarrow's shop sells sunbloom seeds at 300 coins (Gloomfen and Emberfall keep 200; `D.TOWN_PRICE` in js/data.js), and sunbloom grows from Farming 14 (free on the crop ladder between cabbage 10 and wheat 15; its XP moved to that rung, its sale worth and Gloomfen price kept). The `--herb` sim now farms (three plots, best crop whose seeds a reached town sells, picked every 15 minutes) and counts the first two sunbloom picked, so the Farming level counts too. Before: Farming 32 after 24 h, so a Farming 50 sunbloom and the first Might potion by farming came after 24 h (the earlier 9.0 h figure ignored the Farming level). After: sunbloom plantable 3.5 h, first pair picked and first Might 4.0 h (3.4 h after the Herbalism unlock); picking every 30 minutes 7.5 h, hourly 15.0 h. Bosses (`COUNTER=1`, `AUTO=1`, and `PARTS=1 COMPARE=1` with a new Might-only row): win rates at the early gates are unchanged (Grubnash, Oldtusk and Barnacle 100% counter, AUTO 100/97/100, plain melee 94-100%); Might alone trims food a win (Oldtusk 12.0 to 10.5, Barnacle 6.2 to 5.6, Frostmaw 10.9 to 8.8). The plain hero already wins well above the 70% target at these gates; Might does not change that.

#### 2. Ironpeak midgame chapter (Hero 32 to 45) — APPROVED AND BUILT, see HANDOFF "Town quests"
- **Problem**: every Ironpeak quest unlocks at Hero 32 or below, and Gloomfen's quests start at 50 behind Frostmaw (requirement 45). Players near Hero 46 have no new story; the Next step card now points to training and Frostmaw, which fixes the presentation only.
- **Proposal**: three quests for an existing Ironpeak giver at Hero 36, 40 and 44 (mining, smithing a named piece, and a Frostmaw preparation step), reusing existing items and creatures. Rewards: XP and coins in line with neighbouring quests, with no new gear.

#### 3. Bosses after melee parity
- **Decision**: melee now wins 80 to 100% against bosses at their requirement (see economy-evidence). Should the later bosses get harder again so that counters matter more, or stay as they are?
- **Option A**: leave as is (recommended until playtests say fights are too easy).
- **Option B**: raise Frostmaw onwards by about 10% health. Re-run COMPARE and PARITY before choosing.

## docs/claude-handoff.md

### Idlewick handoff for Claude

#### Start here

- Repository: `lukeharkness94-cmd/idlewick`. Start from the current GitHub `main`. The Part B integration starts from the former main tip `036ecef` and includes the commits from draft PR #7. Use `git pull --ff-only origin main` and record `git rev-parse HEAD` before changing files.
- Read `AGENTS.md`, the final Part B section of `HANDOFF.md`, [the verification report](part-b-verification.md), and [the hours-three-to-five pacing map](part-b-hours-3-to-5.md). Historical handoff entries describe earlier interfaces.
- The browser entry is `index.html`. The distributable is `Play Idlewick.html`. Edit the sources in `js/` and `css/` and rebuild with `python3 scripts/package-game.py`. Preserve the script order in `index.html`.
- Work on scoped, reversible changes and make small commits. Ask the owner only when the decision materially changes progression, economy, save compatibility or another approved design. The owner asked to defer human playtesting until the amendments are finished. Do not claim observations from human players.

#### Owner decisions to preserve

- Combat sits above the desktop skills rail. Keep the skill menu fully expanded. Keep original code-drawn pixel art and existing responsive layouts.
- Quick guides open on request, with contextual routes from the page being used. Routine progress belongs in the bell. Only a genuine unlock, main story scene or real decision can take over the screen. Unlock reveals are opt-in. Keep the Welcome Back summary first and use its decision count to open pending choices in Activity.
- Keep Fishing, Woodcutting and Cooking accessible at the start. Show other unlocks with actual requirements, preserve existing skill and quest progress when old saves load, and keep exact objective destinations. Ingredient links navigate and retain a return route without starting an activity.
- Preserve the 24-hour offline cap at full speed, all eight regions, ordinary quest gates, current boss stats, and the distinct Combat and Hunting activities. Preserve one main chapter at a time with side stories available.
- Use one currency. Preserve permanent restoration, optional daily errands without streak pressure, and the existing Museum. Apply the no-collapse rail requirement when addressing smaller targets. Keep a short layout accessible without hiding or duplicating skills.
- Steam Cloud and native macOS/Windows are unverified. Keep this explicit. Protect the original save and preserve the current save key, backward compatibility, recovery slot and export string. Use separate browser contexts and throwaway saves in QA.

#### Work to pick up, in order

1. **Triage the full browser suite before changing design.** Compare failures on the current main tip and `036ecef` or the prior Part B test snapshot, ideally in separate clean worktrees. The first full Part B pass flagged `combat-loadout-ui`, `crosslinks-ui`, `hearthside-ui`, `hunt-stalk`, `player-feedback-ui`, `regional-preparation`, `tower-cutaway-ui`, `ui-current`, `ui-adventure`, `ui-fit`, `ui-journeys`, `ui-audit`, `ux-roles`, `ux-update`, `writing-navigation-stability-ui` and `ui-rules`. The latest focused reruns passed `combat-loadout-ui`, `regional-preparation` and `part-b-systems`. Some fixtures were updated to use a legitimately prepared hero. Verify the rest individually. Fix genuine issues. Update an old assertion only when a documented owner decision intentionally changed its behavior.
2. **Finish the pacing proof and investigate the remaining gap.** The final 180-minute no-grant Sword run restored the Mossbarrow market at 28½ minutes, unlocked Scholarship at 49, defeated Old Tusk at 131½, restored the Saltmere jetty at 133 and completed Crab Cull at 139. The 82½-minute interval from Scholarship to Old Tusk exceeds the target of no more than 60 minutes between meaningful rewards. The run reached real training for Barnacle. Capture bow and staff as well, then walk the rest of hours three to five. Prefer making an existing attainable non-boss reward easy to discover during that stretch, such as a regional side story, follow-up restoration, or a Field Guide milestone. Ask before changing boss stats or XP curves.
3. **Finish the accessibility audit.** The combined check verifies four basic Home units with an optional fifth flag, Home contrast in both themes, the scoped Home button dimensions and 18px to 36px type scaling at 390px, and Shop horizontal fit. Audit real browser zoom/text scaling on the full core-page matrix at 390px and a short desktop. Record actual legacy target-size and contrast failures with their selectors and fix reachable cases. Keep all rail skills visible. Seventeen 48px skill rows alone exceed 720px, so flag this exception and use an accessible design that preserves the owner's navigation requirement.
4. **Implement Part C after Part B is stable.** Follow [the original Part C brief](claude-part-c-brief.md). Start with Task 17 and recheck each finding on current main. Reuse the Part B digest, Home guidance and Welcome Back layout. If a change already meets a task, show the evidence and finish any missing coverage. Verify separate branches against main before applying their work.

#### Part C · Tasks 17–26

| Task | Deliverable |
| --- | --- |
| 17 · First-hour harness | Audit the Home action allow-list, including the exact Goblin patrol. Run the full scripted hour, capture both page and console errors, report the end state and boss timings, and correct the unverified Grubnash claim in `docs/first-hour.md`. Keep this change in the harness. |
| 18 · Before Grubnash | Add a skippable, live armour, ability and food checklist to the existing journey guidance. Link the cheapest applicable shop stock when needed. Equipment and ability actions spend no coins. Completion or skip leads straight to the challenge when eligible. |
| 19 · Rarity | Audit definitions, independent rolls and frequencies per source. Correct the rarity order or labels, show counts from a seeded run, and prove item totals, loot value and XP still match. Seek approval before changing which items drop. |
| 20 · Offline progression ceiling | Use existing content gates to cap offline XP and items together per skill. Preserve the 24-hour full-speed time cap, active rates and current return layout. Explain a stopped skill and how to raise its ceiling. Report unmapped skills for owner approval. Test the fresh 6- and 24-hour returns and an advanced counter-fixture. |
| 21 · Remaining live notes | Pick one 4–8-second timeout, keep history, cap concurrent overlays, and prevent notes covering Combat Food or abilities. Test dismissal and a burst of ten notes. |
| 22 · Patrol progress | Show the live Goblin Menace count from the quest's own progress, including 0/6 and 6/6 at 390px. Audit other countable action cards in the first two hours. |
| 23 · Tool shelf visibility | Default Available only to on for unowned tool families. Preserve each family's setting, show the hidden tier count, and let players preview the entire catalogue. |
| 24 · Readability | Make arena rewards readable clear of the foe, show full Now and return activity labels, and audit rail skill names with their badges at 1440px and 390px. |
| 25 · Viewport fit and away choices | Prevent half-cut Home panels at 1440×900. Verify sticky Continue and internal scrolling on laptop and phone. Add one Decide later action for every pending away encounter and keep them accessible without expiry. |
| 26 · Milestone copy | Show a real milestone reward or omit its preview clause. Audit Home, Welcome Back and skill pages. Preserve intentional discovery concealment while removing placeholder previews. |

Report simulated in-game timings separately from actual elapsed time. Mark granted fixtures as fixtures. Keep human playtesting deferred, and leave Part D and the Steam audit for a separate instruction.

#### Reproduction

```sh
python3 scripts/package-game.py
python3 -m http.server 8765 --bind 127.0.0.1
```

In a separate shell:

```sh
export IDLEWICK_URL=http://127.0.0.1:8765/Play%20Idlewick.html
node tests/regression.cjs
node tests/art-pixel.cjs
node tests/desktop-storage.cjs
node tests/opening-skill-gates.cjs
node tests/campaign-opening.cjs
node tests/offline-digest.cjs
node tests/regional-preparation.cjs
node tests/progress-digest.cjs
node tests/part-b-systems.cjs
RESTORE=1 MIN=300 KITS=sword,bow,staff EVIDENCE=/tmp/idlewick-first-five-hours.json node scripts/review-opening.cjs
MIN=60 EVIDENCE=/tmp/idlewick-first-hour.json node scripts/play-first-hour.cjs
```

The browser tests require Playwright and Chromium. Set `CHROMIUM_PATH` only when using a system browser. For screenshots, set `SHOT_DIR` to an existing writable directory. Run the whole suite before marking release-ready. For the final report, give the commit, the actual script results, the remaining exceptions and screenshots from the rebuilt standalone.

## docs/companion-effects.md

### Companion effects (approved and built, Nov 2026)

**Now:** you have one active companion at a time. Each gives a small passive bonus (+2% to +8% to XP, coins, damage, damage taken or speed), and many companions share the same kind of bonus, so they feel interchangeable.

**Proposal:** every curated companion keeps a *smaller* passive (roughly half of today's) and gains one **signature trick**: a visible moment you can see happen, with its own floating text in the scene or arena. The tricks are tuned to be roughly as strong as today's bonus over an hour, so overall power barely changes. Each trick lists the existing engine hook it would use.

| Companion | How you get it | Today | Signature trick (proposed) | Hook |
| --- | --- | --- | --- | --- |
| Biscuit (farm dog) | Mossbarrow shop | +2% XP | **Fetch**: every few minutes of gathering, brings back a bonus resource from the current task. "Biscuit fetched a log!" | gatherDone |
| Toast (chick) | Harvesting | +6% Farming XP | **Early riser**: crops ripen 10% sooner. | crop timers |
| Bubbles (goldfish) | Fishing | +6% Fishing XP | **School spotter**: 1 in 12 catches is doubled, with a splash. | gatherDone (double catch) |
| Acorn (squirrel) | Woodcutting | +6% Woodcutting XP | **Nut stash**: bird's nests are twice as common. | woodNestChance |
| Nugget (mole) | Mining | +6% Mining XP | **Seam sense**: gems from mining are twice as common. | mineGemChance |
| Whiskers (alley cat) | Thieving | +6% coins | **Light paws**: the first failed pickpocket each minute is shrugged off with no damage. | thieveDone |
| Cinder (fire sprite) | Smithing | +6% Smithing XP | **Bellows**: 1 in 10 smelts makes a second bar. | recipeDone |
| Quill (owl) | Crafting | +6% Crafting and Magic XP | **Night study**: research finishes 10% sooner. | research timers |
| Pudding (piglet) | Cooking | Food heals 10% more | **Taster**: never burns the first item of each cooking session, and burns are 25% rarer. | burnChance |
| Gobbo (goblin whelp) | Grubnash | +3% damage | **Heckle**: once per fight, makes the enemy miss its next attack ("Oi!"). | monsterAttack |
| Tusky (boarlet) | Old Tusk | 3% less damage taken | **Charge**: opens each fight with a free hit for half your max hit. | combatRound (first round) |
| Barnacle Bill (hermit crab) | Barnacle | +8% coins | **Beachcomber**: coin pouches from fishing and fighting are 50% larger. | coin pouch drops |
| Frostling (ice troll pup) | Frostmaw | +5% damage | **Cold shoulder**: boss specials hit 20% softer. | monsterAttack (special) |
| Bogwisp (marsh light) | Morwenna | +5% XP | **Will-o'-wisp**: reveals one unknown bestiary entry stage early for each creature. | research ranks |
| Wyrmling (baby wyrm) | Pyrrhax | +7% damage, 3% less taken | **Ember breath**: every 6th attack adds a small fire hit (good against frost-weak foes). | combatRound |
| Stormchick (roc hatchling) | Zephyrion | Every task 5% faster | **Tailwind**: the first 10 actions of each non-combat task are 25% faster. | actDur |
| Hollowling (crowned shade) | Hollow King | +8% XP and coins | **Echo**: 1 in 20 task completions repeats itself for free. | task completion |

The eight signature wild companions from Hunting would keep their current simple bonuses for now. They could get tricks in a second pass.

**Rules:** tricks apply in live play, offline catch-up and battle forecasts alike, so forecasts stay honest. Only live play shows their floating text. Each companion card shows its trick in one sentence. No companion trick depends on a timer you have to watch.

**Status:** approved by the owner as listed and built in `js/companions.js`, with hooks in `js/engine.js`. Simulated: an hour of fishing with Bubbles gives about 8% more shrimp and about 3% less Fishing XP than the old passive. Gobbo, Tusky and Frostling show no measurable change at the first boss, where prepared players already win about 100%.

## The offline ceiling experiment, November 2026 (retired 30 Nov 2026; moved here from docs/offline-ceiling.md, 26 Dec 2026)

### Before

How much an activity earned while you were away was decided only by time. `DQ.simulate` (js/engine.js) ran
`DQ.advanceTime` for `DQ.offlineEff(gap)`, which is the gap capped at 24 hours, at full rate. Every completed action paid
its normal XP and items whatever the skill's level. No check compared a skill with the content the player had reached.

### The ceiling (js/offline_ceiling.js)

The ceiling is a second, separate limit. Counted time is applied first; the ceiling comes second. It applies only while
catching up on time away (a report-mode `DQ.simulate`). It never applies to forecasts or live play.

An activity stops when its skill reaches the highest level requirement of the content the player has unlocked. Stopping
uses the existing `DQ.stopAct`, which means:

- XP and items from that activity stop together;
- the next queued task still starts;
- other skills are not affected;
- nothing earned is removed.

Welcome Back shows one line in place of the usual stop reason, for example: "Fishing stopped at level 10. That is as far
as your current quests and regions reach. Beat a boss or unlock a region to push it further."

| Skill | Gate already tracked by the code | Fresh hero (Willowbrook only) |
| --- | --- | --- |
| Fishing, Woodcutting, Mining, Thieving | Highest `D.NODES` level among towns reached | 10 / 15 / 10 / 10 |
| Hunting | Highest Hunting level (`m.hl`) on the one hunting ground (26 Nov 2026: the ground no longer belongs to towns, so this is 98 whatever the region; the tier kit is the real gate) | the top ground animal |
| Melee, Ranged, Magic, Defence, Health | Highest creature combat level among towns reached (areas, challenges, bosses; towers excluded) | Willowbrook's top creature |

### Fixture results (tests/offline-ceiling.cjs, granted browser fixture)

The fixture is a fresh hero with about 2 minutes of play, fishing shrimp, with First Steps accepted but not finished.

| Absence | Ceiling | Hero | Fishing | Fishing XP | Raw shrimp |
| --- | --- | ---: | ---: | ---: | ---: |
| 6 h | off (before) | 30 | 33 | 145,673 | 14,062 |
| 24 h | off (before) | 45 | 45 | 668,252 | 57,928 |
| 6 h | on | 6 | 10 | 2,248 | 498 |
| 24 h | on | 6 | 10 | 2,241 | 498 |
| 6 h, every region reached (counter-fixture) | on, ceiling 98 | 30 | 33 | 145,674 | 14,058 |
| 10 min | on, not reached | 5 | 8 | 1,590 | 388 |

### Unmapped skills (for the owner's decision)

These skills have no boss, region or main-quest gate in the code that maps onto them cleanly, so they are not capped.
Most of them consume materials while away, so their earnings are already bounded by what the player carries.

| Skill | Proposed formula |
| --- | --- |
| Cooking, Smithing, Crafting, Carpentry, Herbalism, Enchanting, Magic (runes, alchemy) | Highest level among recipes whose ingredients the player has discovered (`DQ.recipeDiscovery` returns nothing). This is an existing gate, but it tracks knowledge, not region progress. |
| Farming | Highest crop or animal level sold in shops of reached towns. |
| Beastmastery, Sailing, Exploration, Scholarship | Highest requirement among the voyages, studies, companions or survey sites available in reached towns. |

Until the owner decides, these skills keep the time-only rule.
