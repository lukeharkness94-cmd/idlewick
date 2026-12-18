# Idlewick handoff archive

Every handoff entry up to 18 Dec 2026, newest first, kept as written. This is history, not instructions: where it
disagrees with AGENTS.md, AGENTS.md wins. The current handoff is HANDOFF.md.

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
