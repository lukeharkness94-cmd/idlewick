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

## Where the game is (18 Dec 2026)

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

## Open work, in order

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

## Known test problems (last seen 21 Dec 2026)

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

- 23 Dec (every picture redrawn by hand, asked for by the owner during the clean-up, before programme step 3): committed
  on `claude/confident-darwin-sbnqyu`, not pushed until the owner says so. The owner picked hero sample A ("but they look
  like they have buck teeth": the mouth is closed now), then asked for the same hand on "every single asset", the towns
  and all scenery included, with old and new side by side. `docs/hand-art.md` is the style and `js/hand_kit.js` the kit.
  **Drawn**: about 2,400 pictures in `js/hand_*.js` (creatures front and side, bosses, tower floors, fable beasts, every
  item, tool, weapon, rare find, tree, rock, thieving mark, icon, emblem, decor, crop and egg), the hero in every cut,
  pose, hat, tunic and cloak (`js/hand_hero.js`, `js/hand_dress.js`), held things as their own drawings
  (`js/hand_grips.js`), the hearth, the cottage, the town houses, a painting for every trade in every town
  (`js/scenery*.js`), sixteen fight backgrounds. `js/hand_route.js` puts all of it over the older art.
  `tests/hand-art.cjs` fails when a subject has no drawing of its own. **Order matters** in index.html: the kit, the
  numbered parts, the dress and hero, scenery.js, the lands, the places, and hand_route.js last. Found on the way: the
  writing pass had broken the empty Ranch's button (fixed; `tests/markup-balance.cjs` reads every page for it).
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
