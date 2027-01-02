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
3. Run `node tests/regression.cjs` and the browser tests for what you touched, commit in small tested pieces and
   report results, retries and failures separately. Push or merge only once the owner has said yes.
4. Ask the owner before any change a player would notice (AGENTS.md §1). Visual changes go with before-and-after
   screenshots of the real game at matching sizes (1920 × 1080 and 1440 × 900 at least; 1280 × 720 is no longer a target), naming the fixture.
5. The owner keeps the long simulations for himself: leave `boss-auto`, `ui-journeys` and `ui-adventure` out of runs
   unless asked. Don't start the whole suite in a 2 GB sandbox; run it in batches (`--jobs 1`).

## Where the game is (26 Dec 2026)

- `main` and `claude/confident-darwin-sbnqyu` hold the whole programme, step 13 included (9505370, pushed 26 Dec). Nothing is
  pushed without the owner's word.
- Every system in AGENTS.md §5 is built: 22 skills, eight towns with bosses, restoration and grand openings, quests in
  three tiers, the Notice board (three people's orders, Rook's warrants, challenges), the Bell Raids, the Field guide and
  museum, the ships' fleet, the beasts' homes, the cottage, the barber, tailor and town houses with upgrades, town
  improvements, and the Steam desktop host (App ID not set; see `desktop/STEAM.md`; launch is shelved).
- The programme (docs/programme-2026-12-22.md), the clean-up of anything that reads as AI-made (writing, names, screens) and the
  redraw of every picture by hand in code (docs/hand-art.md) are finished.

## Open work

**The five-stage plan from the 26 Dec review** (approved 26 Dec; nothing is pushed without the owner's word). Stage 1, walk-away play and
honest numbers, stage 2, everyday screens, stage 3, fish and motion, stage 4, crops bought for brewing, and stage 5, the opening (first
finds and Field guide entries in the bell, a bell that shows what is in it, first goes at Magic, Thieving, Crafting and Smithing before
Old Tusk), are all built. In a two-hour play, notes at the side fell from about 260 to 113. Stages 4 and 5 were built on the owner's "use your recommended suggestions" while they were away, so the
choices in them are theirs to change: the price of crops (three times their worth), the look of the bell, and which first goes.

Waiting on the owner's view once they've played it, none of it blocking:

- Is choosing which beasts go out fun or a chore, and are fleet trips the right length (fifteen times the hero's own)?
- Craft towns together pay up to 80% more on orders (eight at 10%); no simulation has played a hero with all eight.
- Achievements shows the names of feats not done yet, as silhouettes with their names.

Offered and turned down, so not to be raised again: champion rematches, Bell Raid crews with abilities, text sizes 15 and 17, a second
XP taper, changing rent.

## Known test problems (last seen 27 Dec 2026)

- **Last full run**: 27 Dec (fd5b3ff), 276 files without the owner's three long ones, 98 minutes: 265 passed, 8 flaky, 3 failed.
  Two failures were tests written for older rules: `followup-restoration` expected Train for Old Tusk where a Mossbarrow taste now
  stands in, and `play-feedback-ui` compared the field guide's shrimp with the one in the water, which is now its swimming drawing
  (it compares the Fishing card now). `ui-effects` stalled for 20 minutes: since XP flies from the running task's picture, its
  thousands of seconds advanced in one go launched a flight to the rail for every gain, each forcing a layout; the test turns on
  Reduce effects (it checks effects, not feel) and passes alone in under 6 minutes. Players see one flight per action, so the game
  is unchanged. The eight flaky that run are steadied (27 Dec): `intro` and `opening-routes-ui` wait for the opening's fade to end,
  `world-life` clicks Enter only once the redrawn button is there, `readability-sweep` waits for both numbers, `combat-backtoback`
  doesn't judge a creature while the machine stopped drawing, `catch-redraw` judges the rising catch only inside its 850 ms,
  `staged-ruins` reads cards once drawn, and `action-gold` counts the bell's gold "N new" tag as an act-now mark, as the rules say.
  All eight pass together with every core kept busy.
- **Flaky on a busy machine, pass alone**: `ui-feel`, `combat-journal`, `world-life`, `opening-routes-ui`, `quest-combat-controls`,
  `ability-triggers`, `ui-current`, `player-feedback-ui`, `bell-raids`, `polish-frame`, `real-scale`.
  Each reads something that lasts a fraction of a second, or times the drawing. Say so when one turns up; steady it when you next
  touch that area. `skill-realism` and `combat-motion` now take a sample again when the machine itself stopped drawing during it.
- `ui-effects` and `real-scale` take about 5 minutes alone; both are on the runner's slow list.
- What each run since 20 Dec found is in docs/handoff-archive.md (Test runs, 20 to 26 Dec 2026).

Never hide a failure by changing game logic, and never report the suite green from partial reruns.

## Run and verify

- Play: open `Play Idlewick.html`, or `python3 scripts/preview.py` and visit http://127.0.0.1:8765/ (`--host 0.0.0.0`
  for a cloud preview). Windows uses `py`.
- Engine: `node tests/regression.cjs` (no dependencies). Desktop storage: `node tests/desktop-storage.cjs`.
- Browser tests: `node scripts/run-tests.cjs [names…] --jobs 1` builds once, serves the build and reruns failures once
  alone (a pass only alone is flaky). Tests read `IDLEWICK_URL`, `SHOT_DIR` and `CHROMIUM_PATH`.
- Audits, with the preview running and `IDLEWICK_URL` set: `SIZES=1920x1080,1440x900 node
  scripts/audit-wrap.cjs`, then `audit-shadows.cjs`, `audit-buffer.cjs` and `UISCALE=1.3 node
  scripts/audit-overflow.cjs`; `audit-cut.cjs` for text cut short, and `LATE=1` for a late hero with the longest names.
- Balance evidence: the sims named in AGENTS.md §1.

## Architecture

Everything hangs off `window.DQ`: data in `DQ.data` (D), the save in `DQ.S`, the interface in `DQ.ui` (pages in
`UI.V`, actions as `data-do` handlers in `UI.DO`, live figures as `data-b` binders in `UI.B`). Script order in
index.html matters: later files wrap earlier hooks, and every hook a core file calls has a safe default (AGENTS.md
§1, Scripts fail safe). `state.js` validates and migrates saves (`DQ.newState` holds defaults); `engine.js`,
`systems.js` and `plan.js` run actions, time away and forecasts; `ui_core.js`, `ui_pages.js`, `ui_extra.js` and
`shell.js` draw pages and the shell; `fx.js` owns notes and unlock moments. CSS layers: `journal.css` and
`control_language.css` outrank the older sheets, and `!important` inside a layer beats `!important` outside one.

Art is in the numbered `js/hand_*.js` files and `js/scenery*.js`, put on top of anything older by `js/hand_route.js`, the last of the
art (AGENTS.md §2, docs/hand-art.md). The drawing code it replaced (`js/pixel_*.js` for the most part, about 1 MB of the 13.5 MB game
file) is still there: it holds the painters, sizes and routing the new art uses, and stands in for a drawing that is missing. Taking the
unused part out would make the file about 7% smaller and change nothing a player sees, so it was left (26 Dec 2026).

Things that have caught people out:

- A rule for a narrow page reads the classes js/scale.js puts on `html` (`lw-1800`, `lw-1600`, `lw-1300`, `short`), never `@media (width)`: a
  bigger Interface size makes the page narrower while the window stays wide.
- `D.ATH` is the three Athleticism courses and `D.ATH_STATIONS` every station; ask `DQ.recipeLvl(r)`, never `r.lvl`, whether a recipe is open;
  a building's bonus is `DQ.projectFx(id)`, a weapon's enchantment `DQ.rankOf` and `DQ.elementsOn`, its one-line name `DQ.fullName`.
- Places of your own (js/standing.js) work from the end of `DQ.depthCycle`, and a race from `DQ.onLap`, so live play and time away go
  through the same code. Anything new that runs while the hero works belongs there too.
- A page that is replaced takes its handlers and styles with it: `tests/dead-ends.cjs` and `tests/hook-callers.cjs` fail when it doesn't. When
  styles go, compare the selectors left with the ones before, as a rule shared with a live name is easily lost with them.
- `Play Idlewick.html` is what the test runner serves: don't rebuild it while a run is going in the same folder.

## Saves and Steam

Browser save key `dashboard-quest-save-v2`; the desktop host stores the same schema through `DQ.storage`. Saves are
never in GitHub: move them with Settings → Saves & backups (Save to file, then Load from file). Never claim Steam Cloud or native builds
work without the real App ID and platform tests (`desktop/STEAM.md`).

## Recent sessions

### 2 Jan 2027: the repo tidied

Ten one-off scripts nothing used, four old reports and superseded notes, the ChatGPT Sites set-up and DEVELOPMENT.md (now part of README.md) are
gone; they are in the git history. No game file changed. 322 of the 331 branches beside `main` were completely merged and can be deleted; the owner agreed
to that, but this session's GitHub connection refuses deletions, so the owner was given a script for it. Eight older branches hold unmerged
commits (four of them open pull requests from November) and stay.

### 2 Jan 2027: a full run, and the peaceful road out of Withy Green

The owner asked for the full suite (285 files, 51 minutes): 271 passed, `polish-travel` was flaky, 13 failed. Four things in the game or its
tools were wrong. Withy Green asked for birch, which grows past its own gate, so it could not be restored before Grubnash fell: it takes hazel now,
its town house (and so the house's upgrades and the town's improvements) included.
With no food and no creature picked, Combat's food button did nothing when clicked: it is a plain line now. The Combat title was missing for
most of a second after a retreat (js/combat_window.js `windowTitle`). `scripts/sim-bosses.cjs` and `sim-uniques.cjs` tripped over the withy eel, which is only
eaten as a pie. The other tests were written for older rules (no creature picked for you, each stage's own wood, more decor, no first
goals panel in Herbalism) and say so where they changed.

### 1 Jan 2027: the owner's play notes, and every animation checked

js/steady.js wraps the whole of `UI.render`: one draw at a time (a draw inside a draw was how the Grove lost its menu), then the new page is
drawn into a second `#view` and the old one is changed into it. Scenes are kept or replaced whole. `UI.steadyOff = true` turns it off.
Anything that measures after a render must use `UI.afterSteady`: js/travel.js once measured with both copies in the page and threw the
backpack 183 px. `DQ.combatPick` is what the player picked (null for nothing), `DQ.combatFocus` still always names a creature.
Opening `Play Idlewick.html` straight from disk in the test browser can lose its storage on a reload (a blank page does it too, 2 in 12;
over http never), so scripts that reload should serve it.

Every page, 130 kinds of work and about 65 creatures were recorded frame by frame on a fake clock. What was wrong and is fixed: a redraw rebuilt the
work scene whenever a catch was in the air or a tree had been stood on the ground late (`.scene-effect` and a scene's `margin-bottom` are now
left out of the fingerprint); the hearth was dressed before it was recorded, so it never matched (`UI.afterSteady` now waits on a fresh page
too); with the pointer on a control's bottom edge the hover lift shook it every frame, in the published game as well (`data-edge`,
js/ui_feel.js); effects flashed back for a frame as they ended (`fill: 'both'` on anything removed when it finishes); a burglar starting
again was at the door in one frame; a creature beaten in one blow was swapped for the next in one frame (`swapFade`); the Now card grew with
a two-line name and pushed the rail down.

### 28 Dec 2026: the other five towns

js/town_event_art_2.js draws the five scenes and exports its painters as `TOWN_EVENT_ART.draw`, which js/hand_events_2.js reuses for cards and
the whale's landing. js/town_event_ui.js has one table of jobs (`JOB`) and one button (`eventjob`). Combing is a Processing recipe with
`act`, `lead` and `scene`, so it is worked outdoors with its own rig (`SPEC.comb`); any recipe can now carry those. The whale is only in
`D.VOYAGE`, so the fleet, orders and the ships' last island never see it. `DQ.eventShut` hides what hasn't happened yet: the Withy eel
used to be named in Fishing before its river. A voyage's picture shows on the Now card again.

### 28 Dec 2026: a river, a ship and a giant

js/town_events.js wraps `DQ.advanceTime` for the clock and holds the rules of all three; `DQ.townEventShown(town)` is what a scene shows
('', 's1', 's2', 'on') and is part of the scene's cache key (`extras.event`). js/town_event_art.js moves a town's own plan about (`plan`,
`moved`, `walks`, `cull`) before it is painted, so walkers, boats and animals keep out of the new water. The search of the ship is one
Exploration recipe whose goods change with the deck (`Q.recipeOut`).

### 28 Dec 2026: pockets from behind, and tabs for the two benches

js/hand_pockets_1.js holds the nine people from the side and js/thieving_scene.js moves the hero's feet (`DQ.creepAt`), while the rig only draws
the hands. js/bench_tabs.js draws the tabs on the making skills (`ST.cat` with `top`, and `UI.forgeTab`); Your flask stays in Herbalism's first
column. Laptop faults the owner sent are fixed and checked in `tests/clean-edges.cjs` and `tests/farm-pens.cjs`.

### 28 Dec 2026: Gnarlroot's health bar, flax, and each stage's own wood

A first win over a mini-boss or champion ends the fight at once, and nothing refreshed the stage after it, so the bar kept the health from
before the last blow and the stage and the queue waited two minutes for a pop-up that never comes. js/combat_window.js empties the bar as the
blow lands and js/engine.js lets the stage go after the fall (`tests/first-win-stage.cjs`). Wild flax pays more than the tree before it, and early
building costs take hazel, birch, ash or palm where they asked for oak or regular logs (AGENTS.md section 5).

### 28 Dec 2026: no more decisions

World events and the 21 coming-back encounters are gone, with the town marker, the Decisions waiting list, the full-screen scene and
building damage (js/world_events.js and js/muse_occasions.js deleted; js/world_ui.js keeps the Museum). A quest's choice of reward waits
on its own card, and paid offers go straight to their town's shelf. What only the events gave turns up at work (js/stray_finds.js), and older
saves are paid back (save revision 9). `DQ.playerIdle` (js/muse_idle.js) took over telling whether anyone is there. **Next:** two or three
drawn concepts for rare events that change a town you can see; build none until the owner picks one.

### 27 Dec 2026: name the thing

Every button, tooltip, guide, note and pop-up now names what it is about in place of it, them, him or one; speech changed only
where you couldn't tell what was meant (owner, polled). `DQ.nameOr(name, kind, max)` gives a button the exact name while it is
short enough, else the kind of thing; `DQ.siteName(id)` is a restoration's place ("the village well"). Boss cards say the
boss's name. `tests/name-the-thing.cjs` reads the short labels in js/ and fails on a new one that doesn't.

### 27 Dec 2026: the owner's own play notes

- Fixed: Save to file on the hosted page (`DQ.saveFile`, `scripts/hosted-page.py` builds that page), the Quests corners, the bell's
  size (and a small shake), Give outside its circle on Safari (not checked in Safari), Your fighter flashing open, the hero striking
  at a creature that isn't there, and the spell's cast, charge bar and number colour.
- Changed: an accepted quest flies to the quest row with no toast; New waits until a thing can be done; a new skill's moment plays at
  once; the Notice board's gold is marked on the tab and the job, an untaken warrant says "1 to take", and Track goes to Combat.
- The food forecast (js/expedition.js) now keeps an answer for each creature. It used to run again at every change of creature, about
  0.4 s here. Tests: `save-file`, `clean-edges`, and new parts of `combat-backtoback`, `new-moment` and `notice-board`.

Full text of each is in `docs/handoff-archive.md` under the same date.

- 26 Dec (review stage 3: fish and motion). All 29 fish in the water are drawn at their true length beside the hero, facing the hook
  (`A.SWIM`, js/hand_swim_1.js, placed by `fitSwim` in js/real_scale.js); cards still fill their box. Slow frames had three causes: a few
  `:has()` rules that made any small change restyle 1,350 elements (js/page_marks.js), a measurement of the page every frame
  (`findStage`, js/strike_sync.js), and Cooking, Smithing and Crafting drawing the whole page again for every finished item
  (js/count_patch.js). `tests/swim-fish.cjs`, `tests/style-cost.cjs`. Measured without a graphics card; a 144 Hz screen is still for the owner to judge.
- 26 Dec (review stage 2: everyday screens). Fishing, Woodcutting, Mining and Thieving fill a 2560 x 1440 window (a three-column rule meant for
  recipe pages had squeezed their panel to 449 px). A finished quest's row says View reward and opens its card (`U.DO.questview`); the
  reward is claimed there. The way back is a trail (`UI.returnTo` in js/routes.js, `UI.placeName`), Tab stays on the opening
  (`inert` on what is behind, js/intro.js), XP rises from the running task or the Now card (`xpSource`, js/ui_feel.js), the reply's weapon
  note can be read, and the "left you a note" toast opens the Notice board. `tests/everyday-screens.cjs`.
- 26 Dec (review stage 1: walk-away play and honest numbers). Restocking stops at the end a task was set (`DQ.ruleMet`, `DQ.goesLeft`),
  levels survive a fetch, the food plan says when food won't be enough, batches say what was made and burnt, Thrifty's last free cast
  goes, Sell spare keeps what an order asks for. Tests: restock, sell-spare, making-skills.
- 26 Dec (programme step 13: housekeeping). Code left behind by replaced pages is out, with tests/dead-ends.cjs to keep it
  out; gear made from other gear is never shown as less rare than it (js/item_rarity.js); cameos named for their owner; small faults at
  1216 × 740 and 1280 × 800 fixed (end of css/control_language.css, tests/small-windows.cjs); AGENTS.md, this file and the time-away
  document (docs/offline-ceiling.md) brought up to date. Save recovery was already the same on the desktop as in a browser (step 1).
- 26 Dec (step 12: interface edges). One Tab stop and arrow keys for each list of choices (js/choice_keys.js), "Only what I can buy"
  on every shelf (`UI.shopCan`), five interface sizes to 150% (js/scale.js, js/uiscale_setting.js), names never cut, small windows.
- 26 Dec (step 11: finds on show). Home's shelf and the town houses' walls (js/on_show.js, `S.show`), people who mention what's on
  them (js/show_letters.js), achievements as feats (js/feats.js).
- 26 Dec (step 10f: weapons from six systems to three). Metal, finish, enchantment (js/custom_weapons.js, js/enchantment.js).
- 25 Dec (steps 10a to 10e: the skills). The shared layers cut (js/depth.js); places of your own (js/standing.js and the grove, mine,
  pots, round, herd and young); made to order, ways to cast, the flask (js/commissions.js, js/spell_shapes.js, js/flask.js); guards,
  second winds and the gauntlet (js/stances.js, js/gauntlet.js); the fleet and the beasts' homes (js/fleet.js, js/beast_homes.js).
- 25 Dec (step 9: combat's edges). Fifteen meals at a boss not yet beaten, softer weak spots on bosses, the two walls eased.
- 24 Dec (steps 4 to 8). Guilds count earlier work, restocking while away and late prices; Scholarship's books, element shards and
  joinery; houses with a purpose, town specialities and suppers; Exploration's map, ruins and long walks; people in quests, and orders
  in place of errands. The owner also asked for quest givers who introduce themselves and talk to you (docs/voices.md).
- 23 Dec (step 3 and the redraw). Evidence for late coins and hours to 99 (docs/evidence-2026-12.md); every picture drawn again by hand.
- 22 Dec (second polish sweep, the clean-up, steps 0 to 2). Save protection, the rule breaks, gold for act now, Welcome Back.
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
