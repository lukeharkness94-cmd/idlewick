# Idlewick — current handoff

Read this, then AGENTS.md. AGENTS.md holds the rules in force; `docs/rules-history.md` says when and why each changed.
Every earlier handoff entry is kept word for word in `docs/handoff-archive.md` (history, not instructions: where it
disagrees with AGENTS.md, AGENTS.md wins). This file keeps the current state, the open work and how to run things; a
session adds its entry under "Recent sessions" and moves entries older than about four weeks to the archive.

## Start here

1. Clone or pull `main` from https://github.com/lukeharkness94-cmd/idlewick (`git pull --ff-only origin main`). It is the
   only source of truth. Work on a short-lived `claude/…` or `codex/…` branch.
2. Edit the source (`index.html`, `js/`, `css/`). Rebuild with `python3 scripts/package-game.py` and commit the
   generated `Play Idlewick.html` with its source.
3. Run `node tests/regression.cjs` and the browser tests for what you touched, merge to `main` in small tested
   pieces, then report results, retries and failures separately.
4. Ask the owner before any change a player would notice (AGENTS.md §1). Visual changes go with before-and-after
   screenshots of the real game at matching sizes (1920 × 1080 and 1440 × 900 at least; 1280 × 720 is no longer a target), naming the fixture.
5. The owner keeps the long simulations for himself: leave `boss-auto`, `ui-journeys` and `ui-adventure` out of runs
   unless asked. Don't start the whole suite in a 2 GB sandbox; run it in batches (`--jobs 1`).

## Where the game is (26 Dec 2026)

- `main` holds the whole of programme step 10 (26 Dec, weapons last), pushed at the owner's word once the full suite had passed.
  Later work stays in local commits on `claude/confident-darwin-sbnqyu` until the owner says to push.
- Every system in AGENTS.md §5 is built: 22 skills, eight towns with bosses, restoration and grand openings, quests in
  three tiers, the Notice board (three people's orders, Rook's warrants, challenges), the Bell Raids, the Field guide and
  museum, world events, the ships' fleet, the beasts' homes, the cottage, the barber, tailor and town houses with upgrades, town improvements, and
  the Steam desktop host (App ID not set; see `desktop/STEAM.md`; launch is shelved).
- Built so far: programme steps 0 to 11 (docs/programme-2026-12-22.md), the clean-up of anything that reads as AI-made
  (writing, names, screens), and every picture in the game redrawn by hand in code (docs/hand-art.md).

## Open work, in order

1. **The programme** (docs/programme-2026-12-22.md): steps 0 to 12 are built (step 12 on 26 Dec: "Only what I can buy" on every shelf,
   arrow keys in lists, bigger Interface sizes, names never cut, small windows). Next is step 13 (housekeeping and a full suite).
   Every skill has something real at least every ten levels:
   `BARE` in tests/treatises.cjs is empty and stays so.
2. **Keep the suite green** (see Known test problems).

## Known test problems (last seen 26 Dec 2026)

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

## Run and verify

- Play: open `Play Idlewick.html`, or `python3 scripts/preview.py` and visit http://127.0.0.1:8765/ (`--host 0.0.0.0`
  for a cloud preview). Windows uses `py`.
- Engine: `node tests/regression.cjs` (no dependencies). Desktop storage: `node tests/desktop-storage.cjs`.
- Browser tests: `node scripts/run-tests.cjs [names…] --jobs 1` builds once, serves the build and reruns failures once
  alone (a pass only alone is flaky). Tests read `IDLEWICK_URL`, `SHOT_DIR` and `CHROMIUM_PATH`.
- Audits, with the preview running and `IDLEWICK_URL` set: `SIZES=1920x1080,1440x900 node
  scripts/audit-wrap.cjs`, then `audit-shadows.cjs`, `audit-buffer.cjs` and `UISCALE=1.3 node
  scripts/audit-overflow.cjs`.
- Balance evidence: the sims named in AGENTS.md §1.

## Architecture

Everything hangs off `window.DQ`: data in `DQ.data` (D), the save in `DQ.S`, the interface in `DQ.ui` (pages in
`UI.V`, actions as `data-do` handlers in `UI.DO`, live figures as `data-b` binders in `UI.B`). Script order in
index.html matters: later files wrap earlier hooks, and every hook a core file calls has a safe default (AGENTS.md
§1, Scripts fail safe). `state.js` validates and migrates saves (`DQ.newState` holds defaults); `engine.js`,
`systems.js` and `plan.js` run actions, time away and forecasts; `ui_core.js`, `ui_pages.js`, `ui_extra.js` and
`shell.js` draw pages and the shell; `fx.js` owns notes and unlock moments; art is in the `pixel_*.js` files routed by
`pixel_runtime.js` (AGENTS.md §2). CSS layers: `journal.css` and `control_language.css` outrank the older sheets.

## Saves and Steam

Browser save key `dashboard-quest-save-v2`; the desktop host stores the same schema through `DQ.storage`. Saves are
never in GitHub: move them with Settings → Save data (export, then import). Never claim Steam Cloud or native builds
work without the real App ID and platform tests (`desktop/STEAM.md`).

## Recent sessions

Full text of each is in `docs/handoff-archive.md` under the same heading.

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
- 21 Dec (polish sweep) — All seven steps and 31 decisions of `docs/polish-sweep-2026-12-19.md` are built and on main:
  the XP taper and late gates, work draughts, guilds, house and town improvements, Masterwork II and III, the Museum as
  the one collection, the Notice board, the Bell Raids, house safes, field charts, island materials, the forge's Finish
  tab and seven late quests. AGENTS.md has each rule. The full suite was then run and its failures fixed.
- 20 Dec (simpler saves) — Settings → Saves & backups is one save card (Save to file, Load from file, text links, Save
  and exit), the earlier saves and Start over; Save now and the duplicate text buttons are gone; the title has Load a
  save (`DQ.loadSaveDialog`). Checked by tests/save-preview-ui.cjs.
- 20 Dec (feel sweep) — Misses read Miss; the defeat line no longer covers "Next creature approaching"; a met
  objective nudges on the Now card (Next: …) and rings in the quest row; a new hero is pointed at First Steps; the hero
  stands ready at the work spot before Start.
- 18 Dec — ChatGPT's six-step prompt, one step a check-in: First Steps fixed; quest choices that changed nothing
  removed; unlock dots and waiting system moments; Farming → Processing; weapons made your own (grips, masterworks,
  `tests/custom-weapons.cjs`). Step 6 (modular axes and pickaxes) waits for the owner's "next".
- 20 Dec — Tests with no window size open at 1920 × 1080; thieving-jobs knock-out fixed; Runes' Craft button kept in
  view at 1440 × 900; desktop review finished (layout and next decisions).
- 18 Dec — Rules reconciled with the 16 Dec work; this handoff trimmed and the history moved to the archive.
- 16 Dec — Approved visual audit rollout; adaptive boss information; boss portrait and entry checklist; illustrated
  quest strip; global controls and the permanent quest row; shared action language; farming and crafting grouping;
  Scholarship and empty Ranch polish; restrained desktop polish; desktop consistency review.
- 15 Dec — Unlock notices with New markers; unlock cards open what they name (`tests/unlock-routing.cjs`); desktop
  handoff and five-part review.
- 13–14 Dec — Defaults-only completion run; Writing pass areas 1–4; Athleticism's Speed and Dodge; runes made in
  Magic only; docs against code; loose ends; beast drills and Room for One More; skill systems open one at a time;
  ability triggers and the Opening Move; boss gates back to about 70%; Step outside goes to Town projects; the last
  pages read left to right; lore for every creature.
- 11–12 Dec — Thieving rooms and locks; farm pens.
- 1–4 Dec — Combat rework steps 1–8; quest rewrite stages 1–3; play notes 3 and Muse's never-built items; New Game
  opens with Wren's letter; skill first visits.
