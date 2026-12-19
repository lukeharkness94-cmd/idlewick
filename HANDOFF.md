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
- The 15–16 Dec desktop consistency and visual rollout work is merged: green actions and blue selection
  (`js/control_language.js`), the permanent quest row, small unlock notices with New markers, exact unlock
  destinations (`js/unlock_routes.js`), focused farm pens, Scholarship tiers, adaptive boss detail and a 115% cap on
  large windows.
- 18 Dec: ChatGPT's six steps are done. Step 5 (weapons made your own) and Step 6 (modular axes and pickaxes) meet in
  the Forge, Smithing's new category (`js/forge.js`, `js/modular_tools.js`). Requirement tiles are now
  their own route (`DQ.sourceReach`). Crafting has the matching Workbench (bows, crossbows, staves, wands).
- 19 Dec: the 58cc31d full suite's 19 failures were fixed (918c1f7), 1280 × 720 dropped as a target (2901b20), the rare
  pepper, oats and flax finds drawn (fd986c7), and ui-audit, combat-hunting-qa and combat-loadout-ui brought up to the
  current layout (the off-page unlock waits for its page, the quest row, the fighter drawer).
- 18 Dec: AGENTS.md was reconciled with that work (quest row, combat drawer, scene height, pens, scale cap, Village
  signs). Every file, test and function AGENTS.md names exists in the code.

## Open work, in order

1. **A suite that can come back green** (see Known test problems).
2. **The rest of the five-part desktop review** (started 15 Dec):
   - Requirements: done 19 Dec (every page and tab swept; the capture kit and commission orders brought onto the
     shared need tiles and routes).
   - Motion: done 19 Dec (every activity watched; Reduce effects now turns transitions off, which fixes the chopped
     tree drawn as a sapling; the idle bar keeps its space on recipe and Magic pages so Start never jumps; every work
     scene is 360 px, burglary and heist roofs cropped, the practice yard given its own sky).
   - Layout: rerun `audit-wrap` and `audit-shadows` on the current build (buffer and overflow were clean on 16 Dec,
     the 4 px Deliver gap included), and look for blank space by eye.
   - Next decisions: for each skill, fresh and progressed, can the player see the next meaningful choice, what it
     does and how to reach it? Defence and Health have no page of their own; Sailing and combat techniques have
     spare space. Don't add systems to fill space.
3. **Writing pass** (owner: the whole game, area by area, each sent for approval): areas 1–4 (items, skills, towns,
   abilities) are merged; the remaining areas are not yet named or started.

## Known test problems (last seen 16 Dec 2026)

- `script-removal`: workers die or time out on a full run; its targeted removals pass.
- `ui-effects`: fails now and then on a different effect each time (holdline offline, keen forecast); unexplained.
- `polish-life`: keeper-nod timing. `ui-fit`: top menu against the hero at 1000 px wide.
- `combat-roadmap`: the 0.9 heading-size assertion fails on this build and the one before it.
- `shape-rule`: one ring on the Combat journal drawer. `type-scale`: the literal font sizes above.
- `polish-purity`: the browser half exceeded 180 s in a focused run; the Node half passes.
- `combat-journal` (18 Dec, on unchanged main too): "the header holds everything in its row".
- Flaky: `desktop-actions`, `polish-travel`.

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

- 18 Dec — ChatGPT's six-step prompt, one step a check-in: First Steps fixed; quest choices that changed nothing
  removed; unlock dots and waiting system moments; Farming → Processing; weapons made your own (grips, masterworks,
  `tests/custom-weapons.cjs`). Step 6 (modular axes and pickaxes) waits for the owner's "next".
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
