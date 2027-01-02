# Idlewick working instructions

These are the rules in force. Each one is the owner's latest decision; where an older rule said otherwise it has been
removed. The reasons, owner quotes and the rules they replaced are in `docs/rules-history.md` (history, not
instructions). HANDOFF.md is the current state, the open work and the architecture; read it before changing the game. It keeps
about four weeks of sessions; older ones move, word for word, to `docs/handoff-archive.md` (history, not instructions). When the owner
gives a new instruction that changes a rule here, edit the rule in place (don't append a "supersedes" note) and add one
dated line to the history file.

## 1. How to work

- **GitHub `main` is the only source of truth** (https://github.com/lukeharkness94-cmd/idlewick). Start every session from
  `git pull origin main`, never from a zip, export, sandbox copy or old folder. Work on a short-lived branch
  (`claude/…`, `codex/…`, `chatgpt/…`), and merge to `main` once the checks below pass and the owner has said yes.
  **Nothing is pushed, merged or released without the owner's word, the branch included** (owner, 21 Dec 2026: "Don't push to
  GitHub, submit, or release anything without me saying so"): commit locally as you go and ask at the end of each piece.
  Do not recreate the old `work` branch. Work that exists only in a sandbox or chat does not count; if you cannot push,
  say so plainly and hand over a patch or branch name.
- **The source is `index.html`, `js/` and `css/`.** `Play Idlewick.html` is generated: rebuild it with
  `python3 scripts/package-game.py` after changes (the build leaves the source's comments out, `scripts/strip-comments.cjs`, checking each file still parses to the same program; owner, 22 Dec 2026) (Windows: `py`; it needs Node, and keeps the old file if the quest
  reward check fails). Preview with `python3 scripts/preview.py` (`--host
  0.0.0.0` only when a cloud preview needs it).
- **Regression checks after every major change.** Before handing off a build with major changes, run `node
  tests/regression.cjs` and the browser or integration tests for affected systems and the player journeys that use them.
  Rerun the affected checks after fixes and report the results and any outstanding failures with the build.
- **Small pieces; the whole suite only when the owner asks** (owner, 7 Dec 2026: "make commits and merge earlier too as
  the tests take a long time before I can test the game"; 20 Dec 2026: "Don't run a full suite after every change. Only
  when I say so"). Commit each finished piece and ask to push it once `node tests/regression.cjs` and the tests for the
  systems it touches pass. Run the whole suite only when the owner asks, and fix anything it finds in the next change,
  reporting it. `node scripts/run-tests.cjs` builds the game once, serves
  it as built from its own server on a free port (no rebuild per request), runs every file in `tests/` several at a time (half the CPU cores, 2 to 4;
  `--jobs N` to change) and prints a summary;
  `node scripts/run-tests.cjs ui- shop` runs only matching files. Two runs on one machine no longer collide.
  Failures are rerun once by themselves; a test that only passes alone is reported as **flaky**: say so when you
  report results, and fix its timing when you next touch that area rather than ignoring it. Browser
  tests read `IDLEWICK_URL` and `SHOT_DIR`, use Playwright's bundled Chromium unless `CHROMIUM_PATH` is set, and never
  hard-code a machine's browser path, port or folder. A browser test with no size of its own opens at 1920 × 1080
  (owner, 20 Dec 2026), never Playwright's 1280 × 720 default. A failing test written for an older rule is updated to the
  current rule in the same change, with the reason in the commit.
- **Scripts fail safe** (owner, 13 Dec 2026: fix all the removals that broke the maths): every hook the engine or a
  later script calls has a safe default in `js/util.js` or the core file that calls it (a no-op, a multiplier of 1, an
  empty list), which the file that owns it replaces as it loads. Leaving any non-core script out of index.html leaves
  its feature absent and fishing and combat whole (`tests/script-removal.cjs`, its `KNOWN` list empty). A new hook gets
  its default there; a data table read by a core file is read with a fallback.
- **Evidence for balance changes:** combat `node scripts/sim-bosses.cjs` (the whole shipped game, 15 meals; COUNTER=1, HAND=1, CHAMPS=1, COMPARE=1, PARITY=1, TOWERS=1,
  NO_PERKS=1; see docs/combat-balance.md) and `node scripts/sim-uniques.cjs`; coins past hour 100
  `node scripts/sim-late-economy.cjs player checkin 45 7` and `player keen 32 7` (`rates`: an hour of the best job in each
  skill; `road`: the hours between town gates) and hours to 99 `node scripts/sim-skill-hours.cjs`, what orders pay `node scripts/sim-orders.cjs`, read against
  docs/evidence-2026-12.md; the first two hours `MIN=120 SEED=7 node scripts/play-first-hour.cjs`; long runs
  `RESTORE=1 MIN=300 KITS=<kit> node scripts/review-opening.cjs`. Simulations and browser checks are evidence, not human
  playtests (docs/playtest-plan.md); say which you ran and what they can't tell you.
- **Visual changes are delivered with before-and-after screenshots** of the actual game at matching viewports and fixtures (owner, 16 Dec 2026). Inspect both yourself, naming any
  test fixture (granted levels, coins, items). Design the game for desktop and laptop only (owner, 11 Dec 2026:
  "STOP adjusting for phones. We're no longer working for mobile phones"): make no phone adjustments or phone rules (the stylesheets have no rules for windows 900 px wide or narrower, and none wrapped in `min-width: 861px`; owner, 20 Dec 2026), visual checks use desktop and laptop sizes, and a test's failing phone-size check is removed
  rather than fixed. Design and check first at 1920 × 1080 and larger (owner, 12 Dec 2026: "We should be prioritising
  1920x1080 and above screens. They're the most common"), then QHD 2560 × 1440; laptop windows only need to stay
  usable, with nothing you act on cut off, down to a Retina Mac's 1440 × 900. 1280 × 720 is no longer a target (owner, 19 Dec
  2026: "Don't worry too much about 720p"): don't design or fix for it, and a test's failing 1280 × 720 check is removed
  rather than fixed.
  For major layout changes, also check QHD, ultrawide, 4K and Retina-style 2× device pixel density at representative
  Mac laptop viewport sizes. Record the browser viewport in CSS pixels separately from its device pixel density.
- **Integration gate** (owner, 16 Nov): before replacing or rebuilding a system, audit its connections (saves and earned
  progress, unlock reachability, ingredient and source routes, quests, inventory/bank conservation, shop transactions,
  companions, offline work, UI journeys), validate in isolated test saves, keep working behaviour while candidates are
  under test, and report unresolved failures and limits.
- **Fresh-start design** (owner, 5 Dec 2026: "treat every update like no one is playing and can play again from the start"):
  judge every change from a new character, as if nobody is mid-game. Don't keep content, items, recipes or migrations
  alive only for old saves: remove what nothing gives or uses any more. Old saves still load without errors
  (drop unknown ids quietly) and lose nothing they earned: what a change takes away is carried over or paid back (owner, 21 Dec
  2026: "existing players lose nothing"). Never silently erase a hero; make any reset explicit.
- **Never commit** personal saves, credentials, test sessions, screenshots or machine-specific configuration (agent
  worktrees under `.claude/worktrees/` are ignored).
- **Release target** (the launch is shelved; owner, 21 Dec 2026: no Steam work unless asked): Steam on Windows x64 and macOS (Intel and Apple Silicon) with shared Cloud saves. Keep the desktop
  storage bridge and the save schema and file names; browser storage is a preview fallback. Read desktop/STEAM.md
  before touching persistence or packaging. Never claim Steam Cloud is active or native builds are validated without
  the real App ID and platform tests.
- **Plan every choice a player would notice with the owner first** (owner, 12 Dec 2026: "Every choice you need to make on
  this game from now should be planned out with me first using the polling and recommendations options"). Before
  changing anything a player would see, read or feel (layout, wording, art, sound, balance, rules, what to fix next,
  and obvious fixes noticed along the way), ask through the question picker: a few options, the recommended one first
  and marked, each saying what it changes; then act on the answer. Routine mechanics (running tests, rebuilding, git
  steps, fixing a test's timing) go ahead and are reported.

## Display information density

- Owner, 16 Dec 2026: 1920 × 1080 is the baseline information layout. Higher-resolution windows should expose useful secondary information, not only enlarge the same UI; smaller windows condense secondary content into explicit details/dropdowns and supporting tooltips. Respect the player's Interface size and actual available panel space. Mandatory requirements, blockers and primary actions remain visible. Advice must never look like a new gameplay gate.
- Approved rollout, 16 Dec 2026: preserve the boss information tiers; cap default high-resolution enlargement at 115% before exposing more content, with Interface size still respected. Shared source/return navigation uses shadowed original skill art plus destination labels. Remove active encounter duplicate titles, not required context. Farm focuses one pen with live ready-count tabs; care and market separate. Scholarship uses book/numeral tier markers and selected-study/active-slot desk. Magic, techniques and Enchanting use available workspace for known effects, costs and original art.

## 2. Look and art

- **Hand-drawn pixel art, in code, nothing else** (owner, 23 Dec 2026: hero sample A, then "Do it for every single asset
  in the game - creatures, heroes, icons, farm assets. Absolutely everything", and "towns to receive the blender treatment
  too. Everything currently hand-drawn"). Every picture is drawn by hand as code, one function a drawing: a silhouette you
  could name in black, three or four flat tones a material laid as planes that follow the form, light from the top left, a
  one-pixel outline in the darkest tone of what it touches, and one thing of its own (a nicked ear, a patched knee). Never
  computed light, checkers, bands that follow the outline, glints, sparkles, white rims, mirrored halves, or one body in a
  new hat. `docs/hand-art.md` is the guide and is read before drawing anything. The kit is `js/hand_kit.js`
  (`A.HANDMADE`: `own` a creature front and side, `item`, `node`, `icon`, `emblem`, `pic`); the drawings are in the numbered
  `js/hand_<family>_<n>.js` files (wild, beasts, people, bosses, towers, myths, arms, armour, tools, larder, swim, stores, curios,
  icons, land, marks, home, places, rooms, work, thieving, ships, opening), the villagers in `js/pixel_faces.js`, and
  `js/hand_route.js`, the last of the art, puts them on top of anything older. `node scripts/hand-sheet.cjs <out.png> 4 6
  <id> ...` draws a contact sheet: look at every drawing you make, large and at half size. **Marks are invented**: runes,
  signs, writing and flags are made up for Idlewick, never letters or symbols of a real alphabet, faith or country, and
  nobody is drawn as a type: people and creatures with faces are somebody in particular.
  **Both views are one animal** (owner, 12 Dec 2026): the front and the side share pose, height, proportions, marks, held
  things and mood, and the side faces right. **True anatomy** (owner, 12 Dec 2026): every animal is drawn on its real
  skeleton from the references in `docs/anatomy/`: true length to height, legs that bend the right way, heads at most about
  15% larger than life. People and humanoids are storybook people: a big head on a short solid body, hand-placed features.
  **The hero** (owner, 23 Dec 2026, sample A: "A but they look like they have buck teeth") is one 72 × 96 figure with a
  closed, crooked smile (`js/hand_hero.js`, dressed by `js/hand_dress.js`), three figures (Male, Female, Neutral), the
  starting and town cuts, shown at 1× or 2×; the fight stage's scales are chosen so the hero's pixel is 1 or 2 design px and
  creatures match. Held weapons and tools are their own item drawings, gripped by `js/hand_grips.js`. No image files,
  AI-generated, traced or recoloured art, or sprite packs (reference images guide style only). Settings → Art showcase is
  the living reference.
- **Every sprite is drawn on a 64 × 64 source** (owner, 1 Dec; 5 Dec: "Do a redraw so EVERYTHING is 64x64"): items
  (`A.ITEM_BIG`, the hand files above) and gathering subjects (`A.NODE_BIG`: trees, ore rocks, thieving marks,
  Athleticism's stations, the practice yards' targets) each have a 64 × 64 drawing by hand,
  not a small sprite scaled up. The practice yards (owner, 12 Dec 2026; js/pixel_items_big_drills.js,
  `tests/drill-art.cjs`) draw each target once on a geometry: the 64 × 64 for its card and guide entry, and a taller
  drawing at the scene's pixel size for the yard itself (`A.drillScene`: dummies 1.5×, chest high or more; the butts 2×,
  chest high; the range's frames 1.5×), which the work rig stands on the ground line in place of a painted station. **Every card picture is shown at exactly 64 px** (1×), so every card on every page has one pixel size and
  one picture size; a subject's real size is drawn inside its canvas, never by enlarging the picture, except that a fish's
  card fills its box so you can tell them apart (its true size is in the water, below; 26 Dec 2026). Small slots (backpack, bank, chips) keep the 16 × 16 sprite. Reuse the same subject art
  wherever the view is the same, including Fishing and the Field Guide. Interface icons and full scene backgrounds have
  their own formats. See `docs/pixel-art-style.md`.
- **One pixel size, the 64 × 64 items' fine look, at whole-number scales** (owner, 5 Dec 2026: "Everything, scenes
  too"). Cards, icons and item pictures show one art pixel as one design px (the 64 × 64 items at 1×). Scenes, the
  hero and creatures shown larger are drawn at the detail of their display scale: their builders run through
  `A.atScale(k)` / `A.fineUrl(key, k, make)` (js/pixelart.js; the town painter, the BossPainter and the hand-drawn
  creatures' kit honour it), so a 3× work scene, a 2× town or a 6× fighter still has one art pixel per design px.
  Outlines are one fine pixel, as on the items. Never fractional scaling: show every picture at a whole-number multiple
  of its logical size and crop rather than shrink or stretch. The one exception is the Village's town scene
  (owner, 6 Dec: "don't want to scroll around the town map. Make it adapt to the screen size and UI i'm using"): the
  whole town fits its panel's width and the window's height, drawn at the detail the screen shows (window zoom ×
  device pixels) and smoothed down to the fitted size, with nothing to pan (js/town_walkers.js `fitVillage`). The logical size is the one
  source of a picture's natural size: read it with `A.natOf(img)` / `A.logicalOf(url)`, never `naturalWidth`, which
  counts the fine pixels. Drawn caches are least-recently-used within a byte budget (`A.lru`). `SMOOTH = false`
  (pixelart.js) and `HIRES_ON = false` (hires.js) stay off; `localStorage['idlewick.fine'] = '0'` is only a debug
  switch back to the old chunky drawing. Sprite frames may step; motion stays continuous.
- **Top-bar and rail icons stay sharp** (owner, 18 Dec 2026, desktop polish Pass 3: the cream glyph pilot was turned
  down, "Old icons, kept sharp"; `js/icon_sharp.js`): the top bar's page icons, its bell, settings, sound and help
  icons and the rail's padlock keep their own coloured drawings, painted for the screen pixels they land on (the
  drawing at the whole multiple of its 16 grid nearest the box, corner on a whole screen pixel, centred, as a layer
  over an unchanged box), so the page's zoom never resamples them.
- **Nothing is finished by a filter** (owner, 23 Dec 2026; replaces the bold finish of 11 Dec): a hand-drawn picture is
  shown exactly as drawn. `js/pixel_finish.js` passes them by, and only touches a drawing nobody has redrawn. The combat
  moves each have a 64 × 64 drawing on their book card, at 2× in the technique's detail beside its trade-off as green and
  red chips, one line on when it helps and the next one as a silhouette (`A.artBigUrl`, `DQ.movePic`; owner, 21 Dec 2026).
- **Every item and resource looks different**: no shared tool sprites, fish recolours, identical tree silhouettes or
  metal art on leather gear. `node tests/art-pixel.cjs` enforces it.
- **Sizes follow real things.** Cards show every picture at 64 px (above). Beside the hero everything is its real size
  (owner, 28 Nov: "presume the main character is around 6 ft tall ... some of the small creatures should be barely up
  to his knee ... consider scale in all of the skills to bring in realism"; `js/real_size.js` `DQ.realSize` and
  `DQ.realScale`, `js/real_scale.js`, docs/real-scale.md): the hero is 1.83 m at the scene's hero scale and each beast,
  animal, fish, tree or companion is drawn at the whole number nearest its real height (or 85% of its length) beside
  them, the fight stage's rule: never fractional, never under a little under half the hero's scale, capped by the frame
  (cap or crop, never shrink), its lowest drawn pixel on the ground line. That covers hunting's quarry, capture's beast,
  the fish in the water, the tree, the companion in a work scene, the beasts' homes, the
  farm's livestock and the hearth's rug and baskets (a fish in the water has its own drawing at its true length, facing the hook,
  `js/hand_swim_1.js`, `tests/swim-fish.cjs`; a new fish needs one; 26 Dec 2026): a chicken at the shin, a moose and a bison over the hero, a
  thimblefox teapot-sized, a griffin or a kirin horse-sized. A new beast, animal, companion or work target needs a size
  there (`tests/real-scale.cjs`); one that would need 10× or more beside a 3× hero, or that its frame holds well under
  its size, goes on docs/real-scale.md's list of things that want a bigger drawing. Cards, the field guide, the shop and
  the collection keep their catalogue sizes. Activity backdrops have no bystanders.
- **Towns seen from above** (owner, 28 Nov; `js/town_scene.js`): each town scene is 640 × 360 in three-quarter
  top-down view, painted at dusk (warm lamps and lit windows; town_life still sets the hour) by hand at two art pixels
  to one of its own (no brick or cobble pattern laid by rule; every building, tree and field its own; `A.TOWN_ART`,
  `js/town_homes.js` with one `js/town_homes_<town>.js` each). **Each town has its own layout, architecture and trade** (owner, 13 Dec 2026: "I want them to have unique
  layouts, architecture and specialisms"; the trade is only what you see, never a gameplay effect): every town is
  drawn from its own plan (`A.TOWN_PLANS`: `js/town_plans.js` with the shared grounds and props, Saltmere and
  Cold Edge, and one `js/town_plan_<town>.js` for each of the other six), which is data: its ground and water bands,
  stairs, walks (polylines of the walkers' feet), rows and plots of its own kinds of building, business props,
  landmark, six site spots (below row 56, so their signs fit), the house plot, the bell post, lamps, standing folk, its
  animals (`life`) and the ground nothing may stand on (`clear`), drawn by its own painters (`A.TOWN_ART`: arch, props,
  ground, landmark), never recoloured cottages. There is no shared layout any more. Withy Green is a lane through
  fields: low thatched cottages with veg gardens, the bakery's oven, the smithy's lean-to, the mill wheel and the
  church with its empty belfry (hens, ducks on the pond, a sheepdog), and it keeps the opening's bones (walks on rows
  162 and 244, the bell site, the hero's house) so `js/intro.js` plays on it; Mossbarrow a crowded market square of
  leaning half-timber with stalls, the inn and its sign, the seed merchant, a hay wagon, pens and the windmill (geese
  and two dogs); Saltmere climbs to the harbour in tall narrow whitewashed and tarred terraces on two walks joined by
  steps, the quay with the fish market, chandler, tavern, net sheds and boatyard, the lighthouse on its rocks (gulls,
  harbour cats, crabs, washing lines); Cold Edge is a cliff of three ledges with doors, windows and flues cut into the
  rock, the great forge, the brewhouse and the mine mouth with its cart rails, the gong by the valley road (goats,
  ravens, steam); Mucklefen stilt huts on boardwalks over the water, the smokehouse, the apothecary, the ferry and the
  witch's crooked tower (frogs, a heron, a black cat); Smeltham a walled grid with gates and battlements, banners,
  lava channels crossed by bridges, the forge hall, the armoury and the drill yard (war hounds, ravens); Highstairs
  buildings on separate peaks joined by rope bridges over the cloud, curved roofs, prayer flags, the teahouse, herb
  beds and the apiary (cranes, goats, bees); the Hollow Crown vast and mostly empty palace stone, flooded courtyards,
  collapsed towers and one lit inn (ravens, bats, wisps and one stray dog). Hens only at Withy Green
  (`tests/town-plans.cjs`). One scale: townsfolk ~12px chibis (`A.townFolk`; yard hens and cats 4 px to
  the head, sheep 5), homes two to three times
  that, restoration sites 32px among them (`A.siteLayout`, `A.stagePiece`: ruined, scaffolded, restored), landmarks two
  to three homes tall. Work and combat scenes stay side-on. Things you own appear in the scene (boats at Saltmere,
  traps, crops); add them through `extras` and the scene cache key in pixel_runtime.js. Townsfolk walk each town's own
  walks (`A.townWalks`: streets, stairs, quay, ledges) on the Village (`js/town_walkers.js`; more as the town is
  restored; off under Reduce effects); the quest givers
  you have met walk their own town among them (portrait colours and hats on the chibi, name on hover, a click opens
  People), and finishing a restoration gathers a cheering crowd with confetti in front of its site for about a minute
  (owner 27 Nov). Towns live (`js/town_life.js`, owner 27 Nov): the player's clock sets dawn, day, dusk and night
  (windows and lamps glow brighter after dark), each town has its weather (rain, snow, sea mist), smoke rises and
  animals potter in the yards, pens and ponds (more as the town is restored); `sceneFor` records windows (with their
  size), chimneys, lamps, homes, yards, pens, ponds, water and lava in `A.sceneMeta` for it. Settings → Display → Town
  life (follow my clock / always daytime, weather). Under Reduce effects nothing moves; the hour's light stays.
- **Work places are painted whole** (owner, 23 Dec 2026: "Everything currently hand-drawn"; `js/scenery.js`,
  `A.SCENERY`, docs/hand-art.md): the place behind a task is one hand-drawn painting 2160 × 300, one art pixel to one
  design px like the hero (the work scene's 3× of the old 720 × 100 grid). It has two halves: the town's **land**
  (`js/scenery_<town>.js`: its sky, hills, the town in the distance, ground and trees) and the **place** (`_out*.js` outdoor
  work, `_rooms.js` and `_shops_*.js` the workshops), the same trade in every town put up in that town's walls, roofs and
  wood. The hero's feet and the target share the ground line at row 288; the middle 720 is the district, the sides show
  where the frame is wider (never a mirror), and a taller frame carries on the painting's own top row and the town's sky
  (`A.sceneTop`, `--land-t`). Each workshop lists its window panes in `A.SCENERY.glass`. The sixteen fight areas are
  960 × 540 paintings of their own (`js/scenery_fight_*.js`). `node scripts/scenery-sheet.cjs` renders any of them without a
  browser. On windows with the height for it the scene runs the chosen task's panel's full width above its details
  (owner, 12 Dec 2026). Any new activity kind or recipe skill needs a place, any new town a land, any new fight area a
  painting. The evening is laid over scenery by one grade; heroes, targets and creatures are never graded. **Skill realism** (owner, 27 Nov; `js/work_rig.js`, docs/skill-realism.md): at work
  (and before Start, standing ready at the spot in the rig's rest pose, tool lowered, breathing and blinking, still and
  silent, placed where the work will be done so Start runs on from that pose; owner, 20 Dec 2026; `ready` in
  js/strike_sync.js) the hero stands side-on facing the job and the rig draws their arms and the tool in the right hand(s) (right-handed:
  dominant hand behind the body), tools at real size for the hero (1 px ≈ 5.3 to 5.9 cm), working heights at the
  figure's joints (anvil at the knuckles, trestle and table at the belt), placed so the tool meets the target's edge;
  the motion follows the real phases and every work sound plays on its own frame (`js/strike_sync.js`). A new
  activity needs a work spec there (`tests/skill-realism.cjs`). **Work scenes live** (owner, 28 Nov; `js/work_scenes.js`):
  each visible strike leaves a small mark and each real yield grows a capped pile (logs, ore, fish, cooling pieces,
  bottles...), cleared when the activity changes; one or two small creatures or effects per workplace; outdoor
  workplaces show the town's weather, hour and season as town_life.js does (the Town life weather switch obeyed),
  indoor ones only through their windows. Nothing here is saved or runs in a forecast or simulation; under calm and
  reduced motion nothing moves and no weather shows. A new workplace needs its marks and life there
  (`tests/work-scenes.cjs`). **The farm** (owner, 28 Nov; `js/farm_scene.js`) has no running activity, so the Farming
  page's right-hand column carries its own scene: the farm district (`districtFor` 'farm'), the first six plots' crops
  at their real growth stage on the ground line, the first two animals in your pens in the pasture behind the plot at
  their real size, and, while anything grows, the hero hoeing between the rows
  (`SPEC.hoe`, driven through `DQ.farmWork` by the strike clock when no activity stage is in view); nothing growing,
  no hero (`tests/farm-scene.cjs`). The page backdrop (`js/backdrop.js`, owner 29 Nov: no backdrop setting) is the live scene for where you are: the
  current town's own top-down scene (`DQ.sceneUrl`, as restored), a skill page's workplace; combat shows
  the area's own scene (two per region, keyed like `saltmere:1`); a new area needs a recipe there. The town backdrop
  lives (owner 29 Nov, "do 2-5"): a fixed layer behind the page carries the town's own town_life (hour, lit windows,
  smoke, animals, weather) under the same wash, lights and weather half above it; still under calm and reduced motion;
  automated browsers keep the still picture unless `localStorage['idlewick.backdropLife'] = '1'`
  (`tests/backdrop-live.cjs`).
- **One theme: dark** (owner, 28 Nov: "I only want the dark theme"). There is no light theme, theme setting, picker or
  shortcut; `DQ.applyTheme` always sets `data-theme="dark"` and drops an old save's choice. Don't add theme variants.
- **Hearthside Journal** (owner, 18 Nov) is the whole game's look, now honey oak and parchment with storybook shapes; `css/hearthside.css` is the shared presentation layer (extend it, don't add per-page skins).
  Lettering (owner, 1 Dec: "My favourite font is the one used on the green buttons"; 5 Dec: "Yes to the pixel font
  too", "I like the pixel font being on the buttons too though as it adds style"): one lettering scheme, without a
  settings picker. **Rubik at 18px on semantic action/selection controls** (owner-approved proposal, 16 Dec 2026);
  Jersey 15 remains on decorative headings and existing shell/rail labels, never under 18px; it is drawn small for
  its size (cap height 0.56 em), so nothing smaller is set in it. Everything else is Rubik (owner, 6 Dec 2026: "something a little thicker and more modern"; bundled in fonts/): sentences, tooltips,
  and the small labels that are not a control's own name (badges, counts, level chips, captions, secondary lines,
  stat labels), including the captions and counts inside a control. `--f-ui` remains the book face; approved semantic controls use Rubik through the control layer,
  with 18px action labels and 16px supporting captions. Older unannotated shell controls retain their pixel-face
  scheme. Keep labels in their own case. **One set of line-heights, weights and spacing** (owner, 20 Dec 2026; tokens in css/type.css): line-height `--lh-tight` 1.1 (headings, chips, counts), `--lh-snug` 1.25 (controls, labels), `--lh-body` 1.4 (sentences, tooltips), `--lh-read` 1.5 (stories, letters); weight `--fw-regular` 400 or `--fw-strong` 600, 700 only for Jersey-style headings; letter-spacing none or `--ls-caps` .08em for small capital labels. Reserve semibold for count figures and emphasis within
  a sentence. Use the theme font variables and the shared type scale. Keep a quest-ready seal and preserve the existing
  icon, lock and progress indicators. Jersey lands on whole pixels at multiples of 13.5 CSS px on 2x displays (27 on
  1x); 18px is chosen for legibility and room, not the grid, so it can blur slightly at 1x.
  **One type scale** (owner, 30 Nov: "feel free to amend font sizes as long as it creates a rule for all text categories
  to use that font size"; raised 5 Dec for legibility; `css/type.css`): every font size is a `--fs-*` token, chosen by
  what the text is: tag 14 (badges, counts on tiles, level chips, small labels; Rubik), meta 14 (captions,
  secondary lines), label 16 (card, item and quest names that are not a control's label, figures), body 16 (sentences
  in dense places, tooltips, notes; owner, 7 Dec 2026: fewer, wider steps, so 15 and 17 are gone), ctl 18 (every semantic control's own lettering in Rubik), read 18 (stories, letters,
  guides, descriptions, skill names, primary preparation labels), h3 20 (panel headings), h2 24 (page and pop-up
  titles), h1 32, display 32, hero 40, big 48 (a skill page's level), title 76/52 (the game's name; on the title screen twice the title token, `calc(var(--fs-title) * 2)`). The tag, meta,
  label and body tokens are registered without inheritance so a control's raised tokens stop at the control. Nothing
  visible under 14px and nothing in Jersey 15 under 18px; no literal px font size in css/; drawn lettering (canvas) and
  window-scaled sizes (clamp, calc) sit outside it (`tests/type-scale.cjs`).
  **One size per kind of text** (owner, 12 Dec 2026: "apply a more logical font sizing to everything. Some look large,
  some look small"; css/hearthside.css, Logical type): the page ribbon is Jersey 20; a panel heading, and the selected
  thing's name heading its detail panel, Jersey 24 in its own case, never capitals; a section label is Rubik 14 in
  its own case, on its own line (one that goes with the ribbon sits above it, never against it); a card's name is Rubik 16
  semibold and its caption 14; facts about the selected thing (what it gives and takes, how far along it is) are 16.
  A panel names its thing once.
- **Open journal** (owner, 7 Dec 2026, chosen from three styles on the Workbench layout: "I prefer open journal"; it
  replaces the 29 Nov oak boards with parchment controls): an oak frame around parchment pages. `css/journal.css` is
  the top presentation layer (loaded first, in `@layer journal`, so it outranks every other sheet); the button tiers
  and Workbench layout live there, never in per-page skins. **Every colour token is set once, on the root, in
  `css/colours.css`** (owner, 20 Dec 2026, polish sweep step 4); a sheet re-points a token only inside its own scope (a
  dark board, a reading pane), never on the root. **Each colour has one job**: the frame is
  slate grey (#646b74, owner 7 Dec 2026: "use a grey instead of a brown", "maybe a lighter grey": the top bar, the skill rail, the sub-tab strip
  and the dark boards such as Where to fight, cream lettering); the desk is a cool grey
  (`--panel` #cfd3d4: every page panel, dark ink; owner, 20 Dec 2026, polish sweep step 5: "Deeper desk + lifted
  cards"; the skill pages and the Shop's and Notice board's side columns included, 22 Dec 2026: "Match other pages"); white is for things you choose and things you read (stories, item detail, tooltips, first-use guides, achievements): a card you can pick
  (`.illustrated-card`, quest rows, guide tiles, the other picking cards listed in css/control_language.css, end) is
  near-white (`--card` #fbfbf9) and stands off the desk on a 3px bottom edge (`--card-edge`) with a soft shadow that
  stays inside it (`--card-soft`), a selected one keeps its blue and the same lift, and a locked one stays flat; steel
  blue (`--nav-on` #a9c8e2) is where you are and what is selected, a flat chip with no underline (owner, 7 Dec 2026: "remove
  that" curved yellow bar); gold (`--go`, `--ui-action` #e9b949, dark ink) is **act now** (owner, 7 Dec 2026, restored 22 Dec 2026): it starts or commits a decision, small repeated shop buttons included, and marks what waits for you (a menu's dot, the Village's Finish sign), and nothing you can't press is filled with it (`scripts/audit-colours.cjs`, `tests/action-gold.cjs`); green is never on a button and says only done or you have enough; slate is Stop/running; red is danger and health, low health included; slate blue (#3e5a73) is the page-title ribbon. The page under the panels stays
  night blue. Surfaces are flat fills with no texture (owner, 7 Dec: "I don't like the odd lines", then "remove the texture"). No cream,
  parchment, brass or oak tone is left in the interface (owner, 11 Dec 2026: "there's still cream/beige elements"):
  the older tokens (`--act-fill`, `--parch-*`, the parchment insets' `--line`) are set to these colours in
  colours.css; warm colours stay only where they mean something (a burnt-orange warning such as the full backpack, `--alert`, danger red, a note's own tint). Coins and reward chips are plain grey fills with dark ink (`--reward-*`, owner, 22 Dec 2026).
  **Persistent quest row** (owner, 16 Dec 2026): immediately below the top menu, show a dropdown of accepted
  active/ready quests and their live objectives. Keep it across pages, save selection through existing pins, never
  auto-accept or auto-claim. Use existing objective art (unmet creatures silhouetted), progress tracks and counts;
  retain 48px logical height. A finished quest turns the row green, with one pale **View reward** (its words open it too) that opens that quest's own card on the Quests page, picked, in view and focused, and hands nothing in; the gold Claim reward is on the card (owner, 26 Dec 2026; `U.DO.questview`, `tests/everyday-screens.cjs`). The objective to do now is marked (`qt-now`), finished ones fade, and finishing one raises no toast for the quest the row shows (owner, 18 Dec 2026). When a running task meets its objective, work carries on: the Now card adds the met objective and a "Next: <objective>" button that selects the next part without starting it, and the row rings that objective in steel blue until it is picked or met (owner, 20 Dec 2026; `U.nowNudge`, js/quest_tracker.js). Until First Steps is accepted the row reads "First Steps" with Choose your first job, and the idle Now card says "Start with Home's next step" (owner, 20 Dec 2026). Keep icon columns separate from text in compact
  controls, especially spell/food/ability tiles. Compact existing page tabs and shell gaps rather than pushing active controls offscreen.
  Magic charging uses a labelled progress bar and a cast flash, respecting calm/reduced-motion settings; it fills at an even pace and is full just as the spell goes. On the stage a spell gathers over the hero's head in its element's own shape, flies and lands a beat after the weapon's blow, and its number is the spell's colour (owner, 27 Dec 2026; `T.spell`, `UI.spellLand`).
  **Semantic action hierarchy** (owner, 16 Dec 2026, approved interactive proposal): gold starts/commits the current
  decision; blue fill and a restrained inset edge identify selection/configuration; neutral pale outlined controls
  support Queue, source routes and navigation; slate Stop remains in the Start position; red is destructive. One
  dominant action per decision group, not necessarily per whole page. A pop-up's main button is gold when it does something and pale when it only closes (`role` on a `DQ.modal` action says otherwise). `js/control_language.js` maps existing action
  keys to presentation-only `data-ui-role`; `css/control_language.css` is loaded first in `@layer controls` so roles
  outrank old skins. Never classify transactions from their wording or `.primary` alone. Distinct Combat/Town/Farm
  layouts, world hotspots and inventory rarity borders remain. Shared regular/compact controls use the same 18px
  readable Rubik action labels; compact changes padding, not label size. Decorative headings retain Jersey.
  Selected options use blue plus an edge, and any button that can stay pressed is a choice, wherever it leads (a setting's switch is not a selection: its row stays plain on or off and the switch itself is a grey track off, green on, with a white knob; owner, 19 Dec 2026), keyboard focus has a separate visible ring (on a choice card or row a tight 2px dark steel-blue ring on its own corners, with no gap; owner, 19 Dec 2026), unavailable actions stay readable
  with their existing reason/source route. Do not turn selection or navigation into auto-start/spending. Header/rail
  chrome stays separate, with transparent frame navigation. Every button family, including active-combat abilities,
  food, quest/project controls and late-mounted overlays, is covered; art slots retain geometry but share readable type. Controls retain 8px and panels 12px corners.
  **One ribbon a page**: the page's
  own title (the Shop and Quests headers, Home's step) is a slate blue ribbon with pale lettering, the same colour on
  every page and every pop-up; red is a boss card's alone (owner, 22 Dec 2026: "All slate, boss red"). A skill page's
  headings and every other panel heading are plain Jersey 24 on the shared desk (`tests/look-match.cjs`), and small section labels are plain 14px
  Rubik in their own case. **Plain look** (owner, 22 Dec 2026: "remove/change anything that might obviously be AI"; `tests/plain-look.cjs`):
  no text is put into capitals by the stylesheet; no coloured stripe down one side of a box (a state shows as a fill or an
  edge all round); facts are joined with commas or set on lines of their own, never with middle dots; no typed sparkles,
  chevrons, "≈" or emoji, and the few marks text uses (✓ ✗ ★ ♥ → ●) are drawn in the game's own font
  (`fonts/IdlewickMarks.woff2`, `scripts/build-marks-font.py`); no gradients on buttons or strips; a progress bar only where something is
  moving toward an end, never above a plain count. **Sunken fills**
  (toggle tracks, inputs, small item chips, quest boxes) are pale grey (`--ground`, no longer the page colour).
  **Slot cells**: item and material grids (backpack, bank, shop needs, recipe inputs) and the paper doll's slots are tan
  cells (`--slot`) framed by the item's **rarity** (owner, 4 Dec: "decide these based on ease of being able to obtain an
  item, chances of getting the item and how early on in the play through"; `js/item_rarity.js` stamps `data-rar`,
  `DQ.itemRarity`, `tests/item-rarity.cjs`): common has the plain ink frame, uncommon green, rare blue, elite purple,
  legendary yellow, mythical a pale gold frame that glows. The item tooltip names the tier in its header, in the frame's colour. The tier comes from how the item is got (its best drop
  chance or the level that makes it), capped by how early it can be worn, so an early boss helm is rare at best; the
  skills' legends are mythical. Gear made from other gear is never a lesser tier than what went into it. The category (`D.ITEM_CAT`, js/item_category.js, `data-cat`,
  `tests/item-category.cjs`) is still stamped and names the item's kind in its tooltip; stack counts sit on a pale
  plate in dark ink; selection is steel blue on top; the
  doll's figure stands in a sunk dark well. **Stat rows** (gear bonuses, item comparisons) alternate faint bands with
  green gain and red loss chips. **No square corners** (owner, 7 Dec 2026: "I don't want 90 degree corners on ANYTHING in this game"; the interface only, sprites stay as drawn): every visible box with a fill, a ring or two borders that meet is rounded, at least 4px on small pieces (count plates, chips, bars and their fills, pips; half the short side when that is smaller), 8px on controls, top-bar places, tabs and their underlines, and on scene pictures and the layers over them; where two halves of one framed page meet (Quests' list and quest) the seam is straight and only the frame's outer corners round (owner, 27 Dec 2026) (`tests/shape-rule.cjs` S4). **Shadows are never cut off** (owner, 11 Dec 2026: "Check the shadows of all buttons across the entire interface in every scenario to ensure there's no clipping"): a list that scrolls or clips keeps a gutter inside it as wide as its controls' ring and drop (a selected card's 7px ring and 3px drop), and a card grows to hold what it contains; `node scripts/audit-shadows.cjs` sweeps every page, tab, a fight and the pop-ups (with lists also scrolled to their end) and must report none. **Pictures keep clear of their frame** (owner, 6 Dec 2026: "I don't want icons to be touching the area around them"): a picture inside a filled or outlined frame (a picture-button, a slot, a tile, a sign, an icon button) leaves at least 6px of the frame on every side; the frame grows, never the picture's scale shrinks, and a 52px slot shows its picture without the label. **Controls keep their distance** (owner, 11 Dec 2026: "buttons should never touch other text or interactive element - apply a sensible buffer around said buttons"): every button, tab, chip and link-button stands at least 6px from any other control, from text outside it and from the line or fill of the box it sits in or beside (`--ctl-gap`, 8px, for button rows, tab strips and need tiles; css/journal.css, Controls keep their distance). The page-tab row is 50 px with every tab 38 px tall, 6px inside it and 8px apart, and 8px either side of the divider before a page's own tabs (owner, 19 Dec 2026). The left rail's skill rows sit 4px apart (2px at Larger or Largest on a short window), as they share the window's height (`UI.fitDock`). Joined controls (the top signboard, segmented switches) count as one; scene hotspots, a drawer or pop-up laid over the page and a card scrolled under its list's edge are outside it. `scripts/audit-buffer.cjs` checks every page and the boss, preparation and loot pop-ups (`SIZES=1440x900,1280x720,1920x1080`). **Counts on pictures** are dark ink, semibold, on an opaque pale plate. Labels, chips, badges and counts stay flat tinted fills (`--r-info`, 8px); HUD and tab
  badges are brass with dark ink. Bars are troughs with brass end caps. Circles only for round things you don't click
  (pips, dots). Pixel-scene hotspots (Village sites and their colour-only signs, tower rooms, the SVG map, the creature on
  the combat stage) glow or tint instead, and drawn scene art keeps its pixel-art outlines. `tests/shape-rule.cjs`
  checks every page, a fight and the pop-ups; text on every material meets WCAG AA (4.5:1, large text 3:1).
  Choice rows and cards lift 2px on hover (`translate`), and a sweep of light crosses the main button when its action
  starts (js/ui_feel.js; off under calm, reduced motion and in automated browsers unless
  `localStorage['idlewick.sweep'] = '1'`).
  Controls press (owner, 27 Nov): held by pointer, Enter or Space they sink 1px with a softer shadow and spring back on
  release (`.lw-press`/`.lw-release`, js/ui_feel.js); a drag or scroll lets go; no shrink-on-press.
- **Motion** (`js/finish.js`, Finish layer in css/hearthside.css): **one motion scale** (owner, 20 Dec 2026, polish sweep step 4; tokens at the end of css/type.css): every one-shot CSS transition and animation lasts `--t-fast` 120 ms, `--t-base` 200 ms, `--t-slow` 350 ms or `--t-moment` 600 ms (a moment may run longer) and eases by settle (appearing, fading, colour), glide (moving) or spring (only rewards: items into the pack, level-ups, unlocks, loot, quest rewards); looping ambient motion, the work rig's strike phases and the dropdown's own timings keep theirs. Browser timelines at native refresh, elapsed-time motion,
  no stepped easing or 60 Hz loops; hover lifts use `translate`, not `transform`; everything transform/opacity only and
  off under `html.calm` and `prefers-reduced-motion`. Continuous script animation subscribes to the one clock
  `DQ.frame.add(fn)` (js/util.js; `fn(dt, now)`, return false to stop; paused while hidden, no catch-up), never its own
  requestAnimationFrame loop or interval, and per-frame work never searches the whole page or measures it. **A click
  changes only what it changes** (owner, 1 Jan 2027: "the screen jumps"; `js/steady.js`, loaded last, `tests/steady-clicks.cjs`): a redraw of the page
  you are on is compared with the page and only the differences are put in, so what stays keeps its elements, scroll, hover and motion, and a
  scene plays on. A redraw asked for during a redraw waits for it. Whatever measures or moves the finished page after a render goes through
  `UI.afterSteady`, since both copies are in the page until then. **Nothing shakes, pops or flashes** (owner, 1 Jan 2027: "no jittering"): an effect that is removed when it ends fills both ways, one thing
  takes another's place with a short fade, a control that lifts out from under the pointer stays flat (`data-edge`, js/ui_feel.js), and a card in the rail keeps its height. **Small changes stay
  small** (26 Dec 2026; `tests/style-cost.cjs`): no `:has()` rule ends in `> *`, `> :not(…)` or `[class*=…]`, since one makes every spark and number restyle
  the whole page; mark what the page holds in js/page_marks.js and read `[data-has~="…"]`. A finished item at a bench changes its counts in
  place (`UI.patchCounts`, js/count_patch.js); a line added to a recipe page after it is drawn needs its own refresh there, as `UI.freshUses` does. Changing page has no
  animation (owner, 11 Dec 2026: "remove screen-change animations"): no page turn or entrance, the new page is simply
  there (`UI.pageTurnsOn` is false; `tests/motion-clock.cjs`). In-world motion is unaffected. Characters and animals have idle life (`js/personality.js`, owner
  27 Nov): the hero breathes, blinks, fidgets when idle and wipes their brow between strikes (never over one); the
  companion breathes, flicks, hops on wins and sleeps when nothing runs; creatures on the fight stage move by archetype
  (`js/combat_motion.js`, Combat page rule). Expressions are drawn frames on the same sprite; impacts and hit numbers keep `UI.afterImpact`.
  **Text over pictures has no chip** (owner, 6 Dec 2026: "get rid of the faded circles/squircles around text"): floating
  numbers (a blow that lands nothing reads "Miss" in pale blue, never 0; owner, 20 Dec 2026), XP, coins, the defeat line (above "Next creature approaching" and clear of the foe card, never on either), tracking and "Next creature approaching" are bold Rubik in a two-pixel ink outline
  with a soft drop (`--glyph-ring`, css/hearthside.css), coloured by kind, never on a rounded or faded backing
  (`tests/readability-sweep.cjs`).
  In a fight each has its place (owner, 22 Dec 2026; `placeSplat`, js/ui_pages.js, `tests/feel-sweep.cjs`): a number
  rises from whoever was hit, below the foe's card and never behind it, a critical is said with its number ("46
  critical"), and words (the companion's hit as a whole number, an ability, a weapon's trick) are small still lines beside the hero.
  Feedback that travels (owner, 27 Nov; js/ui_feel.js, `tests/ui-feel.cjs`): items a work action yields fly from the
  work scene to the top bar's Backpack, which gulps, at most one flight per 0.6 s with bursts
  merged; work and fight XP rises from the running task's own picture, or from the Now card when that isn't on the page (never from another picture; 26 Dec 2026), and drifts into its skill's rail row after `UI.afterImpact`, and the
  row's bar fills when it lands: rail bars (the Combat group's too, short windows included) are drawn at the real XP
  fraction, keep their width through redraws while XP is in the air and catch up as each flight lands, so in a fight
  they move with every gain (13 Dec 2026). None of it in simulations, forecasts, under a pop-up, calm or reduced motion.
  **Polish pass** (owner, 28 Nov; docs/polish-pass.md is the standing reference for its eight stages): cosmetic only,
  never a menu or style change; particles only inside game pictures (work scenes, fight stage, hearth, town scenes,
  item art), never on interface chrome. Proved by stage 8's tests, which a new stage or moment joins:
  `tests/polish-purity.cjs` (a mid-game save plays one script with every stage on and with all off under calm, on a
  fixed clock with seeded rolls per call site: the same save, the same game rolls, no polish
  file calling Math.random, the same forecast and time away, and the Node sim unchanged with the rules files loaded),
  `tests/polish-frame.cjs` (polish's own frame work under 4 ms at p95 on each screen, no per-frame whole-page search),
  `tests/polish-peaks.cjs` (every polish sound, mood and the worst-case stack on the mixer, `DQ.mixPeak`, below -1 dBFS
  and audible) and `tests/polish-calm.cjs` (under calm and reduced motion no polish animation runs and no polish frame
  subscriber keeps the clock going). Tests that read stacks load index.html, whose scripts keep their file names.
  **Weighted moments** (stage 1; js/weight_rules.js, js/weight.js,
  `tests/polish-weight.cjs`): weight scales with significance. Each stage keeps one timings table in seconds that the
  picture and the sound both read (`DQ.WEIGHT.T`), and its decisions (tier, sound) are pure functions with Node tests.
  **No title cards** (owner, 7 Dec 2026): nothing draws a title across the page. Ordinary levels chime by tier;
  milestones (10/25/50/75/90/99, skills and Hero) play a deeper chord with the level's toast, one moment for the
  biggest of several; finds glint and light the scene by `D.RARITY` band; sales drop more coins with a deeper clunk; crits and killing
  blows stagger further and hit-stop the stage sprites under 80 ms. Hooked after the game changes; a click or key
  finishes any effect; nothing in simulations, forecasts, time away or a hidden window; calm shows end states still;
  own randomness only, never Math.random or the save; new sounds peak below -1 dBFS (`DQ.sfxPeak`).
  **Opening a chest** (owner, 29 Nov: "a full-screen animation when opening a chest - zombie survivors esque";
  `js/chest_moment.js`, `tests/chest-moment.cjs`): a treasure chest opened from the backpack (Open / Open all,
  `js/containers.js`) fills the screen: it drops and shakes, bursts under turning rays and a coin fountain, each kind of
  find rises into a row with its name while the coins count up; a click finishes it, a second click, Collect or Escape
  closes it. The rewards are paid and saved first; calm shows the end still; automated browsers skip it unless
  `localStorage['idlewick.chest'] = '1'`. Coin pouches open with a plain note. **Things to poke**
  (stage 2; js/poke_rules.js `DQ.POKE` holds the timings table `T`, the targets' layout and the pure decisions, js/pokes.js
  draws and wires them, the `poke_*` sounds are in audio.js on the effects bus and the Room filter; `tests/polish-poke.cjs`):
  objects in the pictures that answer a click or a key and do nothing else: the hearth's fire, mantel clock, mantel candle and
  the sleeper on the rug (a companion's body keeps the way to its pen, its head takes the pat; its voice and move by kind,
  `POKE.beastVoice`), each town scene's bell post (one stroke of that town's `D.TOWN_BELLS` bell), passers-by (a wave and
  a hello for the hour) and yard animals, the farm's crows, the picked beast on its card. A poke never replaces a way in
  (pick a separate target), is a real button (`.hearth-spot.lw-poke`, `data-do="poke"`, an accessible name, the scene
  glow, a 48 px target that `POKE.fitTargets` keeps from overlapping its neighbours; moving ones are one keyboard stop per
  group, arrows between them), sits where every framing shows it, is rate-limited (`POKE.rate`: a gap per poke, at most
  `burst.n` sounds in `burst.win` s), changes nothing in the save, uses its own generator (a town bell runs with it
  standing in for Math.random), runs on `DQ.frame` and never in a simulation, forecast or hidden window; under calm it
  answers with its sound and a still change of state. **Things show where they go** (stage 3; js/travel_rules.js
  `DQ.TRAVEL` holds the timings table `T` and the pure decisions, js/travel.js draws and wires them, loaded last so its
  render wrapper is outermost; `tests/polish-travel.cjs`): objects keep their identity. What moved is read from the save
  before and after a button's action (`TRAVEL.moves`) and flies from where it was to where it is kept, item art at a
  whole-number scale, 0.35-0.7 s: equipping into its doll slot (which waits empty, then settles), unequips and swaps back
  to the pack, bank moves between pack and bank (or the bank button / top bar's Backpack when the other grid is not on the
  page), sales to the purse, harvests and quest rewards to the pack, purse and rail, restoration deliveries to the
  site's sign. A burst is a short stream (`TRAVEL.burst`: same item merged, at most 8,
  under 12 in the air) and the material sound is held until the first arrival. Lists that rebuild glide with stable
  keys (`TRAVEL.KEYS`: quests (whose list holds still until the page opens again), choice cards, backpack and bank tiles, plots, pens, the guide's entries and topics),
  ease-out about 0.25 s: a moved thing glides from its old place, a new one rises in, one that went fades where it stood;
  keyboard focus (to its key, else the thing now in its place) and scroll positions survive. Changing figures count
  from their old figure (`TRAVEL.rollPlan`: up to three steps turn over, more count, under a second; bound `data-b`
  figures by their binding, figures drawn into the page by what they count); the purse counts down on spends in a third
  of a second. A new keyed list, a new place things are kept or a new counted figure is added there. The game changes
  first: no button, state or save waits; a second click works mid-flight; a click or key finishes everything; nothing
  in a simulation, a forecast, time away (and the second after it) or a hidden window; calm and reduced motion show
  the end state at once; Web Animations on transform, translate and opacity, rolls on `DQ.frame`, never Math.random.
  **Alive at rest** (stage 4; js/life_rules.js `DQ.LIFE` holds the timings table `T` in seconds and the pure decisions,
  js/life.js draws them; `tests/polish-life.cjs`): screens you only look at move gently, and only their pictures move.
  The map: cloud shadows drift, smoke rises from towns you have restored (`LIFE.mapPlan`: none without a finished
  restoration, none under fog), owned boats bob off Saltmere, birds cross now and then, the sea glints away
  from the fog, the hero's marker blinks; one canvas of the map's size laid over it (its own layer, no clicks, only
  last frame's boxes cleared). The shop: each town's keeper (`LIFE.KEEPERS`, a hero-style chibi with its own shelf, 64 ×
  40) sits where `LIFE.fitBox` finds the shop header free at the biggest whole-number scale (left out if nowhere),
  blinks, polishes a mug or glances, nods at a purchase and waves at a sale. Quest givers' portraits (`img[data-folk]`,
  frames from `DQ.folkFrameUrl`) blink and breathe, and look expectant while a quest of theirs is ready. The field
  guide's selected entry: a met creature breathes and hops, a fish sways, a tree rustles, ore glints; a locked entry
  never moves (`LIFE.guideLife`). The Museum: one found thing at a time glints. The Museum lists found things first, then the next three you could add (tinted, with how, in the side panel), then one strip per wing of a few dark silhouettes, "N still to find" and Show all (owner, 21 Dec 2026), each wing headed by its name, "N of M found" and what a full wing gives, with no bar (22 Dec 2026). Skill levels: maxed
  bars shimmer (CSS). There is no sound. Everything runs on one `DQ.frame` subscriber that lets go when nothing lives,
  looks the page over after a redraw and every `T.rescan` seconds (never every frame), skips what is off screen
  (IntersectionObserver) and stops while hidden; its own seeded hash, never Math.random or the save; calm and reduced
  motion show one resting frame. A frame of life stays under `T.budget` ms. A new still screen's life is added here.
  **Time passing** (stage 5) is retired with the title cards (owner, 7 Dec 2026): no day, season, arrival or chapter
  title and no day count in the save. A first arrival in a town keeps the opening phrase of its own theme
  (`time_region_<town>` in audio.js, played by js/adventures.js, Rewards filter).
  **Work shows its progress** (stage 9, owner 29 Nov: "the shrimp slowly cooks, the tree gets chips in it and falls
  after so many logs have chopped into it"; js/work_progress_rules.js `DQ.WORK_PROGRESS` holds the timings table `T` in
  seconds and the pure decisions, js/work_progress.js draws on the live work scene every frame from its own state;
  `tests/work-progress.cjs`): a tree falls after a run of logs (`fellAt`, 5-8, seeded per tree), a copy of its picture
  toppling away from the hero while the tree is cut to its own stump, then a new one grows from the base and the notch
  starts again (`DQ.workScenes.resetTarget`); a rock breaks after a run of ores (`breakAt`, 6-10), slumps and goes, and a
  fresh one rises. **The hero waits for the new one** (owner, 6 Dec 2026: "the character could pause if it means it gives
  animations and the new thing time to load"): the engine decides the run (`DQ.targetRunAt`, the same seeded hash as
  `fellAt`/`breakAt`) and adds the fall's own length as a rest at the start of the next action (`DQ.REST_MS`: wood 2.35
  s, mine 1.55 s, `a.rest`, the same away and in forecasts; the hero holds the ready pose, `DQ.workCycle`), so the next
  swing lands on a standing tree; the two tables are checked against each other. The rests are free (owner, 6 Dec:
  "Free pauses"): the time is owed and repaid by swings up to 30% quicker on the next pieces (`a.restDebt`, `a.repay`),
  so logs and ore an hour are unchanged. **The bar counts strikes** (owner, 6
  Dec: "filling 1/3 2/3 3/3 full until one whole piece is stricken off"): beat work's progress bar fills a step at each
  strike (`DQ.strikesDone`) and is notched into one segment a strike (`[data-steps]`); trees and rocks take a number of
  strikes per piece by how hard they are (`DQ.strikesFor`: the spot's base time over 800 ms for ore, 900 ms for wood,
  at least two, never quicker than a swing in 500 ms); action work (fishing, thieving, hunting, capture, alchemy) and
  work with no strike (stirring, hauling) keep a smooth bar. A station's piece shows its main ingredient (`mainInput`: raw shrimp, ore, a bar, a log, never a
  tool) over the finished piece, fading in four steps as the action runs (`rawShows`). Where the station has no piece of
  its own, the work is drawn on its own layer over the station (`work-prog`, js/work_scenes.js `PROG`, eight steps of the
  action, repainted only when the step changes): stitches march along the hide at the bench, a rune is cut stroke by
  stroke on the slab or the enchanting plate, the mortar's leaves turn the brew's colour, a survey's route is inked onto
  the chart, rings spread on the water as a bite comes. Nothing saved, no Math.random,
  nothing in a forecast, time away or a hidden window; under calm nothing topples and the piece shows finished. A new
  workplace with a target or a station gets its progress here.
- **Music and sound are synthesised** (`js/audio.js`, no audio files): one theme per region plus title, combat and boss
  (`D.MUSIC`), played lo-fi (`D.MUSIC_LOFI`); ambience per town with ruined/mending/restored tiers (`D.AMBIENCE`). A new
  region needs a theme row and ambience. Work sounds land on each visible strike (`js/strike_sync.js`). Quest and boss
  chimes play even when their card is skipped. Room sound (owner, 27 Nov; `D.ROOM_SOUND`, `DQ.roomPlan`): a hearth
  under the Home pages, a market murmur that rises with the restoration tier, crickets and an owl at night, birds by
  day, rain and snow wind with the town weather, on the ambience bus and the Room sounds filter; layers re-level and
  crossfade, never stack. Soft interface sounds: a paper turn for pages and tabs, a quill for Accept quest, one coin
  chime per purchase, debounced and in the Interface filter. Town bells (owner, 27 Nov; `D.TOWN_BELLS`, `DQ.bellTick`):
  on the hour by the player's clock, on Home and Town pages, each town its own (Withy Green's church bell counts the
  hour, Saltmere a foghorn and harbour bell, Cold Edge a gong, Mucklefen a wooden knock, Smeltham a bronze clang, Highstairs
  chimes, the Hollow a cracked bell, Mossbarrow a farm bell), once per hour, only in its first two minutes, none under
  Always daytime; on the ambience bus and the Room filter. Pop-ups (`DQ.modal`, so the story screen
  too) hush music and ambience by `D.HUSH` (-9 dB and a low-pass, 250 ms down, 600 ms back; one state, never deeper
  when pop-ups replace or stack). Equipping, unequipping and bank moves sound by the item's material
  (`DQ.itemMaterial`: metal, leather, cloth, wood, paper, gem, food, potion), one sound per gesture, landing with the item's flight (stage 3), Interface filter.
  **Music follows the mood** (polish stage 6, owner 29 Nov; js/mood_rules.js `DQ.MOOD` holds the timings table `T` in
  seconds, the arrangement factors `ARR` and the pure decisions, js/mood.js says what is on screen, audio.js plays it;
  `tests/polish-mood.cjs`): at dusk and night by the towns' own clock (`DQ.townHour`; Always daytime stays day) each
  region theme plays its night arrangement (`MOOD.nightTheme`, a pure transform of the theme's data, never a new theme:
  same key and chords, the tune's off-beat notes dropped, slower, softer, darker, the lead an octave down when it sits
  high, only the kick's downbeat, longer rests), switched at a phrase boundary (8 bars) or a rest and crossfaded on the
  bar line; seasons add one touch (`MOOD.seasonTouch`: a winter bell, a spring harp, a warmer autumn), never on fights or
  the title. A boss, mini-boss or tower fight builds with the creature's health (`MOOD.bossLayer`: thin above 75%, then
  percussion, the bass ostinato at 45%, everything at 20%; within one fight it only rises, read from the fight, each
  change on a bar line); a victory takes the next bar line for a cadence (`MOOD.cadence`) and the town's theme follows its
  end; a defeat fades out, rests, then the town comes back. Ordinary fights keep the combat theme. Reading (the
  conversation screen, a letter, a quest's detail after 1.2 s without a click, until 90 s; a tooltip of 160+ characters
  that stays 1.2 s) dips the music only, -6 dB and a 2.6 kHz low-pass, 0.4 s down, 0.8 s back, on its own nodes after
  the music bus; with `D.HUSH` it is one state (`MOOD.duck`: the deeper wins, so a pop-up over reading is -9, never -15).
  Region themes and the title rest a bar every 4-8 bars (one or two every 3-6 at night), placed by the stage's own seeded
  hash (`MOOD.restPlan`); fights never rest. Off in simulations, forecasts and hidden windows, and in automated browsers
  unless `localStorage['idlewick.mood'] = '1'` (the music is then as before); never Math.random or the save; every
  arrangement peaks below -1 dBFS (`DQ.musicPeak`, rendered offline).
  Nothing plays in a simulation or forecast, while hidden or before the first click (`tests/room-sound.cjs`,
  `tests/polish-sound.cjs`).

## 3. Screen layout

- **Design size 1920 × 1080.** `js/scale.js` fits innerWidth / 1920 (capped at innerHeight /
  1080 and at 115% when above 1, larger windows gaining layout room instead; owner, 16 Dec 2026; `html.lw-wide` over 2300 page px), floors that fit at 85%, then applies Settings → Interface size
  (Smaller 90%, Standard 100%, Large 115%, Larger 130%, Largest 150%; js/uiscale_setting.js) with the same readability floor and
  a ceiling (the desktop app's window stops shrinking at 1216 × 740, the smallest that cuts nothing off; 22 Dec 2026): a step never leaves a page smaller than 1360 × 804 design px, the smallest the layout holds with a late hero (26 Dec
  2026). Larger is the full 130% at 1920 × 1080, Largest the full 150% from 2560 × 1440 up, and a 1366 × 768 laptop stops at
  112% of its fitted size. A step within 5% of its neighbour on the window is greyed out with a one-line reason (`DQ.zoomFor`). Every step holds there without two-line labels, clipping or overflow
  (`UISCALE=1.3 node scripts/audit-overflow.cjs`, `audit-wrap.cjs`; `LATE=1` for a late hero with the longest names, scripts/late-hero.cjs).
  **Names are never cut off** (26 Dec 2026): a long name takes a second line and the cards beside it grow with it; a caption cut short has its full text in the
  tooltip (`node scripts/audit-cut.cjs`, every page and every town's creatures). The workspace and rail adapt
  with `html.lw-1600` / `html.lw-1300` / `html.short` (page height under 1000) / `html.mid-h` (1000–1060) instead of smaller text. Use `--vh`/`--vh100`/`--vw100`, never raw
  vh/vw, and `DQ.toPage()` for screen-to-page coordinates. There is no phone layout anywhere (owner, 11 Dec 2026).
- **Title screen** (owner, 19 Dec 2026, polish sweep concept B; css/journal.css): no card. The game's name, pale
  and large with a glowing candle, stands over the darkened, vignetted town with the line under it; Continue is the gold
  way in when there is a save (New game a pale outline beside it), otherwise New game is gold. The title's buttons are
  its own art, outside the control roles (`js/control_language.js`). The letter and the reply keep their sheets.
- **Shell** (owner 27 Nov; docs/navigation-review.md): the top bar holds the page menu, Home,
  Quests, Town (projects, shop, house, workers, map), Shop, Backpack (owner, 5 Dec: the Hero page's backpack, with the
  pack's count; gained items fly to it) and Journal, four places (owner, 29 Nov: Field guide; Museum;
  Story; Records, the skill levels (each card names only its next unlock, the rest in its tooltip; owner, 19 Dec 2026) with the mastery guilds and Achievements; a group's second pages are small
  tabs beside their main one, shown on every Journal page (owner, 18 Dec 2026); every boss win shows once, in the Museum's Trophy Hall, and the hearth's trophies open it); Skills is not in it because the left rail lists every skill (owner, 28 Nov: "we
  don't need skills at the top on desktop, we do need shop though"). The six sit centred in a slim top bar (64 design px; owner, 7 Dec 2026: the top menu stays at the
  top): plain icon-and-word links with no chrome, 32px icons, the page you're on marked by a brass underline; the HUD's other parts keep their
  places (css/hearthside.css, Materials by role). Every Journal tab has its own icon (guide, chest, trophy, museum, levels, medal, story); `js/shell.js` `HUBS`/`TOP`/`TOP_DESK`, with old ids (world, village, shop, guide) redirected. The top bar's Backpack is the one way to the
  Hero pages (backpack and equipment, tools, bank); the portrait only shows the hero, their level and health (owner, 22 Dec 2026: one home per thing). Exploration sits with the skills. A menu shows a dot only for
  something to do now (a quest to hand in, a site to finish, a crop to pick, a quest reward to choose), never a number. The 236px left rail holds the Now card (the one place the running task shows: its progress, Stop/Retreat, "then …" for the
  queue, the XP an hour in its tooltip; a name too long for "Fighting …" stands alone, never cut, `UI.fitNowName`), then **Combat** with Melee, Ranged and Magic as rows of their own beneath it, then every other skill in
  three labelled groups (owner, 7 Dec 2026: "I like the skills being broken down"; `UI.DOCK_GROUPS`, js/shell.js):
  Gathering, Making, Venturing; a new skill joins a group there. The rail lists the skills you have learned and the two
  nearest to learning (most of their requirement met, then rail order), with their lock and requirement bar; the rest
  wait behind a dashed "+ N skills to discover" row that opens Records → skill levels, where every locked skill names
  what learns it (owner, 19 Dec 2026, polish sweep: "Learned + next 2"; `UI.skillDockVisible`, `UI.RAIL_NEXT`). A
  learned skill's row slides in (still under calm and reduced motion); a group with nothing to show has no heading.
  Rail rows are flat (no button chrome; the current one pale steel, the working one a short bar at its left edge, pale on the slate),
  share the window height as if every skill were listed, so no row changes size as skills arrive (`UI.fitDock`, 32–64
  page px, 28 on short windows) and show icon, name, level or lock and one bar; the order inside a group is fixed. Never shrink text or icons to fit.
- **Nothing you act on scrolls away**, and starting work never moves it (owner, 11 Dec 2026: the Chop button jumped when
  work began): an activity page shows its scene beside the task idle and working alike. Desktop pages lock to the window: activity pages scroll only their list of
  choices; Quests is a scrolling list beside the selected quest; Scholarship, Exploration, Shop, Map and Skill levels
  scroll only their long list. Only useful-but-not-actionable information may sit behind a click. Page tabs and "Back to …" (a pale outlined chip with the destination's icon, readable on the slate bar, with a pale focus ring; owner, 18 Dec 2026; it names the real page and keeps a trail, so a detour from a detour leads back by the same steps, and the menus start afresh: set `UI.returnTo`, name it with `UI.placeName`, js/routes.js; 26 Dec 2026)
  share one `#pagebar` row (owner, 12 Dec 2026: "this doesn't need to be on two different levels. We
  need to make this top menu area a lot cleaner"): a page's own tabs (Walks / Atlas, a style's book and
  yard...) join it after the group tabs, a tab that repeats a group tab is dropped, and nothing is drawn behind the
  row; the current tab, the page you are on included, is the pale steel chip in dark ink (`hoistTabs`, js/shell.js; owner, 20 Dec 2026). Accepted quests are no longer pinned in this
  row: they live in the permanent quest row above it (`#quest-strip`, js/quest_tracker.js; owner, 16 Dec 2026). `tests/ui-fit.cjs` checks it at 1440 × 900.
- **The project tracker** (owner, 14 Dec 2026: the approved Project Tracker, built to its reference screens;
  `js/project_tracker.js`, `css/project_tracker.css`, `js/activity_refine.js`): the pinned restoration
  (`S.pinnedProject`) is one strip under the quest row, above the page tabs, on every page: its town over
  its name (a click opens the town's other projects to pick from), one item and count per cost in the project's order (held or
  delivered / required, a bar, green once covered, substitutes counted), each the route to its source (a click
  selects it without starting work; not clickable, saying what unlocks it, when there is none to reach),
  and View project (Ready to deliver once everything is in hand, Restored when done; another town asks before travelling).
  Nothing pinned, no strip and no space. Activity lists carry a search named for what it searches (Search fish,
  Search ore, Search recipes) and Unlocked, and the
  selected task shows its skill's level, Perks and XP above Uses, whose project line is the real shortfall ("8 more
  needed", "Enough held"). The strip's look comes from its reference sheet, not the journal's colour jobs.
  On Fishing, Mining and Processing the repeat chance, the Next unlock and the field-guide line sit behind one toggle
  (Catch details, Ore details, Processing details; owner, 18 Dec 2026, desktop polish Pass 2); XP and time, the held
  count, method, bait, inputs and uses stay in view, and opening it spends or changes nothing. On Cooking and
  Processing the button names the work and what it is done to (owner, 18 Dec 2026: "Verb + input": Cook raw shrimp,
  Dry pepper berries), with one line beside the picture saying what it turns into and, on the farm's bench, the next
  step once it is known ("Dry pepper berries into peppercorns. Grind them next."). Every main button is its verb and the
  thing in small letters (owner, 22 Dec 2026: "Fish shrimp", "Mine iron rock", "Chop tree"; `UI.actWords`); places and
  people keep their capital.
- **No native dropdowns or collapsed disclosures** (no `<select>`, no `<details>`): visible wrapping buttons, tabs and
  illustrated cards. The one exception (owner, 29 Nov 2026: "dropdowns should only be used where there are multiple
  options to take in the category - 'bait' > dropdown 'different types of bait'"): one dropdown per choice category with
  several options, through the game's own `UI.dropdown` (js/dropdown.js, `.lw-dropdown`: a bevel button reading
  "Method: Live bait", a pixel-framed list, role=listbox, keyboard, locked options show only their level; it unfolds over 0.15 s while its options fade in
  about 20 ms apart, all in within 0.12 s, closes at once, and nothing moves under calm or reduced motion; the bell's
  list opens the same way and the quest row's picker does not animate; owner, 18 Dec 2026, `UI.ddMotion`). Never merge
  unrelated choices into one; a category with a single option is a plain label or button; two or three options may
  stay buttons. **A list of choices is one Tab stop** (26 Dec 2026; `js/choice_keys.js`, `tests/choice-keys.cjs`): the arrow keys, Home and End move between its cards by where they stand, Enter picks,
  and only a list whose options are set as you land (radio buttons) picks by moving; a new list of cards joins `UI.choiceLists`. Keep the illustrated task cards and big action target; keep the tree and logs, ore rocks, crafting output
  and the actual enemy visible. Keep the task identity and Start or Stop within the workbench when details
  scroll. Put required inputs first in the details area and keep live preparation accessible beside the selected task.
  Keep conditions and records visually quieter in the activity catalogue.
- **Category buttons** above a list name the category and nothing else, plus "N ready" when it has recipes you can
  make now. Every category opens, and the cards inside carry each recipe's requirement (owner, 29 Nov: "A bit of
  exploration is fine"). Smithing and Crafting read left to right like Hunting (owner, 11 Dec 2026: "Do Crafting and
  Smithing like this next"; `.lr-flow`): the categories in a column (Smithing's with no headings among them; owner, 22 Dec 2026) with
  Ready to make at its foot, then that category's recipes headed by its name with its types (Weapons, Armour, Leather…)
  as tabs above them, then the picked recipe with its picture, inputs, uses and gear comparison, and the work scene in a
  fourth column only while that recipe is being made. Every skill page reads the same way (owner, 11 Dec 2026: "a
  left-to-right ethos of clicking. Things only open on the right-hand side as you select them"; 13 Dec: the last pages):
  the gathering lists (`UI.LR_LIST`), the recipe skills with Enchanting's Inscribe & infuse (`LR_RECIPES`), Scholarship
  (tiers, that tier's studies, then the picked study's detail with its emblem at 2×, Start and what it leads to (??? while locked), and the study slots as a row of cards under it; owner, 21 Dec 2026; js/research.js),
  Enchanting's equipment (the worn gear, then the picked piece in one panel; see Weapons made your own below;
  js/skill_expansion.js) and the farm (a click picks a plot, which says its state; its picture, state and
  one action head the right-hand column under the farm scene, above the seeds;
  js/ui_extra.js `UI.plotPickHtml`; plot cards are at most the production card's 180px and the field scrolls inside
  its frame) and the beasts' homes (the row over the farm's pens and the homes, the picked home painted across the page
  with everybody in it, and the picked beast's card on the right: who goes out, going along, a drill; each fact said once;
  js/beast_homes.js). `tests/lr-last-pages.cjs`.
- **Workbench** (owner, 7 Dec 2026; the skill's own extras, its method, rare find, legend, order and field notes, sit in one strip beside the picked thing's details, never under the list, 22 Dec 2026): a page reads left to right: the rail (the menu you click into), the list (the
  thing to do in it), then the thing happening with its options. An activity page is a list of rows beside one panel
  that holds the scene (one height for every work scene, gathering, recipe, thieving, hunting, capture, athletics and the practice yards alike,
  about 360 px at 1920 × 1080, at its existing pixel scale on the ground line, a taller building cropped at its roof;
  css/hearthside.css, owner 16 and 19 Dec 2026), what it produces, and to its right the name,
  progress, the main action and the selected task's numbers, method, field guide and uses. Panels stop after their
  contents so the live backdrop shows below; no empty column. Shop, Quests and Backpack keep their cards and grids.
- **Choice rows** on activity pages show the picture, the name, one short caption and one state. A card says what its thing does before you have ever made or caught it (owner, 4 Dec): food shows "+N HP", a raw catch "+N HP cooked", and a level reads "Level 26" (`UI.effectShort`). On every activity page, choices you can use
  come before locked ones (`UI.taskPanel`). Locked rows are one sunk line: a lock and what to do in a few words
  ("Reach Saltmere", "Level 45, 15 to go" for a bare level, `UI.toGo`, "Mine Copper ore", "Make the Withy Green field chart"; never "Requirements not met"; an item
  requirement starts with the action that gets it, `DQ.findVerb`: Mine, Catch, Chop, Steal, Harvest, Farm, Smelt, Smith, Cook,
  Craft, Brew, Enchant, Hunt, Loot or Buy, "Find" only when nothing says how; owner, 29 Nov). Only the next five
  locked choices are listed (`UI.LOCKED_SHOWN`); the rest wait behind "+ N more to discover" (`lockedmore`, Show
  fewer puts them away), and a selected locked choice is always listed, so a route still lands on it. The full
  wording lives in the tooltip and the selected detail. A gathering page opens on what
  you last worked on there, kept between sessions (`S.lastPick`), else on the highest-level thing you can do (owner, 22 Dec
  2026: "Last used, else best"; thieving's best is a pocket, never a job or a lock).
- **Catalogue sizes**: comparable catalogues use fixed footprints (min width 260 design px), packed as many whole cards
  per row as fit, never stretched or with shrunk/wrapped/clipped labels: an activity's choices are 80px rows (Open journal, 7 Dec 2026), simple shop stock
  170px, tool upgrades 210px, workshop ranks 180px; the field guide uses compact tiles (64 px picture, name, entry pips) packed as many as fit. Sparse panels stop
  after their contents. docs/menu-spacing-audit.md.
- **Market day** (owner, 4 Dec 2026; `js/market_day.js`, `tests/market-day.cjs`): one town a day has its market day,
  in the map's order by the player's calendar date (day number mod 8; nothing saved, nothing to miss); a town not
  reached yet has none that day. Standing in it, shelf prices are 10% lower and sales pay 10% more, changed once on top
  of `DQ.buyPrice` and `DQ.sellPrice`; a price is never under 1 coin and nothing sells for more than it costs there.
  A market town's shop has the same prices every day (js/town_spec.js), and the better of the two counts. Rare wares, caches, the tonic, local supplies and building costs keep their prices. A "Market day" tag in that
  shop's header, a pointer in the other shops and the map's marker, row and tooltip say so ("Market day in Saltmere:
  shop prices 10% off, sales pay 10% more"). Plain prices in forecasts, simulations and time away, and in automated
  browsers unless `localStorage['idlewick.market'] = '1'` (`DQ.marketDate` picks the day in tests).
- **Shop** (owner, 11 Dec 2026: "categories down the left, then a skills list like the rail"; `js/shop_shell.js`): the
  header names the shop and town; a column down the left holds the categories (Buy: Skill upgrades, Equipment, Food,
  Supplies, Local supplies, Rare wares; Sell: Sell, Buy back), and on Skill upgrades a second column lists every skill
  that sells something in the rail's groups and order, with "N ready" or a lock (levels stay on the rail); then the
  shelf and its detail, where only the cards scroll. A skill not learned yet shows a lock and sells nothing, its tools
  included. Every upgrade not yet bought is on its shelf in tier order, the next three shown and the rest behind "+ N more as you grow" (`UI.SHOP_TIERS_SHOWN`; a tier you were sent to stays listed; owner, 19 Dec 2026); **bought upgrades leave the shelf**, and **each
  tier needs the one before it** (tools, workshop ranks, anvils and hammers: "need the previous upgrade to buy the
  next"; `DQ.toolPrevTier`). One switch, **Only what I can buy** (`settings.shopHideLocked`, off by default), hides what
  can't be bought yet on every shelf that sells upgrades or goods (26 Dec 2026; `UI.shopCan`, `tests/shop-can-buy.cjs`); the thing picked stays listed, so a purchase never puts another Buy under the pointer. A card's edge is green only when it can be bought, and otherwise says why in a few words ("Needs Bronze
  axe", "Level 25", "Needs coins"). Shop is its own place in the top bar, so it shows no Town tabs and Town's
  tabs leave it out. Keep the selected benefit and cost together. Nothing is bought in one click from outside its own
  page (no "Ready now" strip, no Upgrade shortcut on skill pages). A purchase button is gold exactly when it will buy and
  flat when it can't (`UI.markHolds`, js/ui_feel.js). The panel is headed with the item's own name, a card's box grows to
  show its last line, and an equipment card that can't be bought says what is missing where its price would be (owner,
  22 Dec 2026; `UI.panelBuy`). A tool's or a piece of gear's button names it ("Buy silver axe") and, when it can't buy, the
  first thing missing sits on one line above it ("Needs 2 more copper ore", "Get the iron axe first"; `UI.toolShortfall`,
  owner, 19 Dec 2026, Pass 4). Purchases fly to the backpack; double clicks are guarded
  (`js/usability.js`). **Hold to confirm only past half your coins** (owner, 11 Dec 2026: "Only when the purchase would
  get rid of more than half of their money do they need to hold down to buy something (make this a rule across the
  whole game)"): any buy or build costing more than half the coins you hold (`DQ.bigSpend`) needs a 0.6 s
  press-and-hold (pointer, Enter or Space) that fills the button from the left, and carries on if the page redraws under it (26 Dec 2026); letting go early cancels, a click
  explains, screen readers get `#lw-hold-hint`; anything else is one click. Prices inside
  buttons use `UI.money` (its `data-coins` is what the check reads).
- **A full backpack** (owner, 22 Dec 2026: "Amber Full tag", "Once each time it fills") is said by the top bar's Backpack
  and nothing else: an amber "Full" in place of its count, whose tooltip says new kinds of item go to the bank. One note
  and chime as the last slot goes (`packfull`, js/state.js), never one per item, and never a bar on the page.
- **Empty pages** (owner, 27 Nov) show `UI.emptyState(picture, line, plain line)`: a small pixel picture from
  `DQ.emptyArt` and a dry one-liner in the game's voice ("There’s a spider in the corner. That’s all."), with the plain sentence saying
  what fills it. A new empty list or page uses it.
- **Pointer**: a pixel pointing hand everywhere (owner, 28 Nov: no quill), drawn in code for mice and trackpads, never
  touch; Settings → Display → Pixel pointer (`settings.quillCursor`) turns it off. The hand uses 29px and 58px images at
  1× and 2× density with the hotspot on the fingertip. Pointer rules read `--cur-hand`/`--cur-quill`.
- **Tooltips have two speeds** (owner, 7 Dec 2026): the name shows after `DQ.TIP_NAME_MS` (150 ms) and the rest of the
  card after `DQ.TIP_FULL_MS` (500 ms); holding Shift, or reaching it by keyboard, shows it all at once. **One tooltip card** (owner, 21 Dec 2026, polish sweep concept A; `js/tip_card.js` `DQ.tipCard`): item, skill, creature, perk and building tooltips lead with the thing's picture beside its name and a grey kind line ("Common, Weapon, Melee", "Perk, Fishing 30", "Restoration in Withy Green"), then one line of what it does, striped fact rows (a change against what is worn in green or red), one status line (green done or usable, blue next, amber short) and a quiet footer for where it comes from, what uses it and its worth. The older builders still write their parts and the card arranges them, so a new line added to a tooltip is kept; the head stays first so the name shows alone at the first speed. Cards carry a
  picture, a name and one state; chances, uses, sources and lore live in the tooltip or the selected detail.
- **Tooltips are passive**: never clickable; source/use icons inside them have no handlers or tab stops; Escape
  dismisses and touch-hold works. Requirements are plain named counts (`held / required`, green enough, red short), and
  the thing needed is itself the route (owner, 18 Dec 2026: no skill button beside it; `UI.needTile`, `UI.needLink`,
  `DQ.sourceReach`): its hover says where it comes from ("Iron bar: 20 / 2. Smelt iron bar in Smithing (level 15). Click to
  go there.") and a click selects that source without starting it; with no source the hero can work now it is not
  clickable and its hover says what unlocks one ("Learn Carpentry first", "Mine Iron ore first").
- **Pop-ups** open at their top (`DQ.modal` focuses with `preventScroll`). **One notification hierarchy** (owner, 7 Dec
  2026: "Big moments get full pop-ups; everyday things get small side toasts; never a notification bar"; js/fx.js
  `DQ.NOTE_TIERS`, `tests/note-tiers.cjs`): every note has exactly one tier, the first row of the table its key matches.
  **Big** is a closed list, one full-screen moment at a time (js/new_moment.js, showing the thing's own drawing), and
  unlock moments that land together wait at least three minutes after the last one began (`DQ.MOMENT_GAP_MS`; a new skill, a road
  or a moment you walked to never waits; owner, 19 Dec 2026): a skill
  opens; a system opens (a feature, a Stage 2 system arriving with its level; Task planning, the Trial tower, Housing and
  Workers are toasts, owner 19 Dec 2026); the first time you meet a
  system (the field guide's first entry); a road opens (a boss beaten, a grand opening); a main or town-closing quest
  finished (a main quest's story scene is its moment); every quest done; a legend, a named weapon or a rare curio found
  for the first time; a companion gained (caught or hatched). **Toast**: everyday news rises at the side (a level that opens something to do, make or catch, and milestones 10, 25,
  50, 75, 90 and 99; any other level goes to the bell and the rail bar's pop, and a skill's small perks are never
  announced, the progress card above Uses showing one running "Perks so far" line instead; owner, 19 Dec 2026; quests ready, new and done, mini-bosses, defeats, achievements, eggs): one on screen, at most three per burst, each gone after `DQ.NOTE_TTL`, none
  over the Combat page in a fight, on Combat they rise above the tray under the stage, never over Food (`tests/live-notes.cjs`; owner, 19 Dec 2026), and anywhere they rise above a gold button they would cover, the shop's Buy included (22 Dec 2026). Layers, low to high: the page, notes, pop-ups, tooltips, the big moments, which put a tooltip away as they open. **Log**: the bell only (the first time you find an ordinary item, and every Field guide entry after the first; owner, 26 Dec 2026: "Bell only, always"; a stopped task, whose reason sits on the Now card as "Stopped" with Resume or a route to what
  is missing; worker jobs, furniture, rumours, bait
  and read hints, museum entries, loot). One act is one treatment (`DQ.foldNotes`): a quest hand-in that teaches a
  skill, levels it and finishes the quest shows its biggest note (or its story scene) and the rest go quietly to the
  bell. Time away raises nothing on screen: every note goes to the bell, Welcome Back lists them (`sum.awayNotes`), and
  at most one big moment follows it, the largest by the table's order (`DQ.awayNotes`). **No activity digest** (owner, 4
  Dec 2026): nothing is batched into a summary; items you gain fly to the backpack and are not listed; the bell is the
  whole history of notes, urgent ones too, with no category switches in Settings; its newest 100 are kept in the save
  (owner, 5 Dec 2026; `S.bell`, `DQ.bellRecord`: title, text, kind, key, icon, colour and time as plain words, restored
  on load, a restored note's button worked out again from its key), never written by a simulation or forecast
  (`tests/kills-bell.cjs`). **The bell says what is in it** (owner, 26 Dec 2026: "make it more obvious when something goes to the
  notification bell though. I don't want a load of stuff to be missed"; js/bell_tag.js, `tests/bell-tag.cjs`): while anything
  went only to the bell and hasn't been read, it is a gold tag with its icon, the newest thing's picture and "3 new", its tooltip
  naming the newest four; it swings once as something lands and gives a small shake every eight seconds until it is read (owner, 27 Dec 2026: "subtle, not obtrusive"; still under calm), and stays lit, through a reload (`S.bellSeen`),
  until the bell is opened, which lists the new ones first. On a page under 1800 px it is the bell and the count alone; its place is as wide
  as the tag, so nothing beside it moves. An ordinary level and a stopped task show on the rail, so they don't light it. A new note picks its row in the table. **Corrections sit where they are made** (owner, 18 Dec 2026, Pass 1): a reason
  an action you just pressed cannot go ahead shows beside that control (`.lw-blocked`, js/fx.js, gone on the next click,
  scroll or Escape), and a field's error under the field with focus back in it and the entry kept (`DQ.fieldError`, the
  save import); never only a floating toast. Dialogs open with one short fade; under calm and reduced motion every
  state still reads in words (low health is a steady amber ring and bold amber figures, not a flash).
- **Combat page** (`js/combat_simple.js`, `js/combat_window.js` `shape()`): **Your fighter** is a journal with three
  tabs (owner, 7 Dec 2026, option 3; `js/combat_journal.js`, `tests/combat-journal.cjs`): Gear (Equipped, the paper doll
  from Hero, `UI.equipmentDoll`, slot clicks open that slot's owned alternatives; Fighting style with the weapon and the
  technique in use; Other weapons you own), Tactics (the board inline: Auto, pace, how abilities are used) and Stats
  (combat skills with Breakdown, Attack, Defence, Health). On every desktop size it slides out over the
  stage from "Your fighter" in the header as an edge drawer (Escape or its close button puts it away), so the fight
  keeps the page's width (owner, 16 Dec 2026, restrained desktop polish; it was docked as a column on large pages). The stage is the **Where to fight** window out of combat (areas with their combat
  range, creature portraits that open the field entry and odds) or the fight itself. Select an area or creature
  and use the shared Explore and Track buttons. Nothing is picked until the player picks it or a quest wants it here; Explore needs no
  pick. Danger, the food estimate and the boss checklist's read `DQ.combatPick`, and with none the header says "Pick a creature to see how
  long your food lasts"; a creature's card shows its level and "field guide 2/6", and how often it turns up is in the tooltip (owner, 1 Jan 2027). In a fight the header carries the area's creatures in a strip, each one
  click to track (unmet ones as silhouettes), and an Areas tile that opens Where to fight over the stage while the fight
  carries on; a header that cannot hold the strip shows its reference buttons as icons, then drops the area line, then
  gives the strip its own row. Keep Retreat and Auto-eat anchored during fights. Tracking a creature
  takes `DQ.TRACK_MS` (4 s) with no attacks and the VS bar shows tracking progress. Both are seen on the screen (owner, 4 Dec): tracking shows a trail ahead of the crouched hero and the seconds left; a boss scout shows the hero watching the boss in the Where to fight window with the seconds left (`UI.scoutScene`). On desktop **the foe card** is a
  slate card, like the health bars above it (22 Dec 2026), hung under the creature's health bar on the stage (owner, 6 Dec 2026: "nice and simple ... nearer the
  creature itself"): two rows, "You deal <type>" with weaknesses and resistances, then its attack speed, biggest hit and
  drops found (name, level and health are on the bar already); during a fight it shows only the first row and the
  weak-spot button, and the rest opens on hover or keyboard focus, only as wide as those two and on the far side of the stage, so it never covers the creature (owner, 19 Dec 2026:
  "this screen covers the monster!"). **Weak spots are shown
  where they can be used** (owner, 7 Dec 2026): every weapon kind of a tier has the same stats, so when the hero does
  not hit the creature's weak spot the foe card offers one button: wear the owned weapon that would hit hardest there
  ("Use Bronze sword, ×1.5 damage"), else ready a known spell of that element, else name the kind that deals it with a
  route to one; the worn weapon and Other weapons carry "×1.5 vs <creature>" or "×0.5 vs <creature>" tags for the
  creature in view, and the strip marks met creatures that are weak to (✓) or resist (✗) your hits. Under the stage:
  **This fight** (the next fight or boss, challenges out of a fight), **Abilities** (headed by the spell, the board
  button, which opens the Tactics tab, and Manage) and **Food** ("+N HP each", auto-eat; white cards two across, six shown (four on pages under 860 design px tall, and in a fight on any short page, so the tray never climbs over the stage; `tests/small-windows.cjs`) and the rest behind "+ N more" in the same space, so the tray never grows; owner, 22 Dec 2026: "Slate card, six foods"; `tests/fight-tray.cjs`); an Auto-eat dropdown under them picks the food Auto-eat eats, Best fit by default or one food from the bag, which is then the only one it eats, live, away and in forecasts, and once it runs out the box says "Pick food to auto-eat"; owner, 27 Dec 2026; `DQ.eatPick`, `tests/eat-pick.cjs`). **The road map** (owner, 6 Dec 2026: "I like
  B3's road map"; `js/combat_roadmap.js`, `tests/combat-roadmap.cjs`): Road map on This fight's heading opens a drawer
  over the stage and the tray: the eight towns down the left (where you are, boss beaten, road open or closed), and the
  chosen town's stops along a dashed road, three a row: its two areas with their level range and creatures (unmet ones
  silhouettes), its challenges, boss and tower, and the road on with both ways through. A click selects: an area or
  creature in Where to fight (over a running fight), a challenge or the boss under the stage, the tower's page. It never
  starts a fight; a stop in another town waits for an explicit Travel. Escape or Close puts it away. Level tags are flat labels. **The fight is a real exchange of blows** (owner, 28 Nov:
  "I want combat to feel immersive and like I'm watching a real fight between myself and these creatures";
  `js/combat_motion_rules.js` pure rules and the timings table `DQ.COMBAT_MOTION.T`, `js/combat_motion.js` drawing and
  wiring, docs/combat-motion.md, `tests/combat-motion.cjs`): the hero stands side-on with the weapon actually in hand
  (the work rig's kit) and fights by its kind: a slash, stab or crush steps in and cuts through and back, a bow draws,
  anchors and looses an arrow that lands on the creature, a staff gathers a glow and releases a bolt in the spell's
  colour; they block, dodge, flinch, stagger, eat, track, win and fall. Every creature moves by its archetype (biped,
  beast, flier, crawler, blob, plant, spirit, swarm, giant; `archetypeOf`, a new creature needs one): its own idle,
  approach, windup and attack, flinch by the blow's weight, dodge or block, telegraph and death, drawn by re-sampling its
  side drawing through a smooth warp at its own pixels (never a fractional scale); mini-bosses and bosses bigger, slower
  and heavier with a telegraph and a long death. Root movement is continuous on `DQ.frame`; drawn frames step. It reads
  the engine's events and never changes timing or outcomes: the hero's number waits for the blow (`UI.impactUntil`), the
  creature's keeps its time and the hero reacts on it; engine sounds move only on the audio clock (`DQ.sfxShift`), the
  stage's own sounds use `DQ.sfxPrivate`; no Math.random; a fight that ends in a death plays out before Where to fight
  (`UI.stageOutroUntil`). Under calm and reduced motion each state is one still pose. **Real sizes** (owner, 28 Nov:
  "presume the main character is around 6 ft tall, a lot of the bosses should be larger ... some of the small creatures
  should be barely up to his knee"; `js/real_size.js`, `DQ.realSize(kind, id)` in metres, `D.CREATURE_SIZE`, for the
  skills and the home room too): the hero is 1.83 m at the stage scale (5× at 1920, 4× laptops, 3× short windows;
  an ordinary creature up to 2.4 m is fought in close-up one step larger, 6×/5×/4×, with small creatures
  at least half the hero's scale, while bosses, mini-bosses, tower floors and taller creatures keep the wide stage so
  they tower: `CM.closeUp`, `.cx-close`, owner 29 Nov) and each fighter is drawn at its own whole-number scale for its real height (`DQ.stageScale`: rats at the
  shin, goblins at the chest, wolves at the waist, trolls and bosses towering; never under 2× beside a 5× hero), on one
  ground line with its own contact shadow; a huge boss is cropped at its back or crown by the stage, never shrunk below
  its size (a cap only at the stage's height). Bosses, mini-bosses and tower floors are painted at their exact height
  (owner, 13 Dec 2026: "Paint each boss at its exact height"): instead of a whole step of scale, their drawing is painted
  at a fractional detail (`CM.foeDetail`, a 32nd of a design pixel, `DQ.stageScale` with `exact`; the painters'
  blocks are the fine pixels whose centres fall in the design pixel, `A.fineEdge`) and shown at the hero's art pixel, so
  each stands within about 3% of its real height (or 85% of its length) unless the stage caps it
  (`tests/real-scale.cjs`). **The boss card** (owner, 11 Dec 2026: "SO much text and also doesn't pass
  accessibility", "make Grubnash's photo much larger at the top and central and make the button layout more logical",
  "apply this to all boss screens"; `UI.bossReadiness`, `UI.bossActs`): every town boss and its rematch shows the boss
  large and centred (192 px, 128 on short windows), its name, one line on what beating it opens and the Combat level;
  then one row each for Weapon, Armour, Food and its special: a mark, a word, a few words and the one button that fixes
  it, the full advice in that button's tooltip; then one action row, Scout and Odds on the left and Challenge or
  Rematch on the right. Dark ink on light rows. Same-page refreshes keep the arena and training DOM (`UI.updateEncounter`) and
  never shake the page; hit numbers wait for the visible impact (`UI.afterImpact`). **A breath between fighters** (owner,
  6 Dec 2026: "It can take a little longer in between fighters if it means the game looks better and more polished"):
  after a kill in a fight that is not tracked, the next round starts with a rest (`DQ.REST_MS.fight`: 1.2 s, mini-boss
  1.6, boss 2, at most half the round) in which nobody attacks; it comes out of the round, never added to it (owner, 6
  Dec: "Free pauses"), so the next blow lands when it always did and kills an hour are unchanged; the fall plays and the next
  creature walks in, and the stage says "Next creature approaching" in place of "vs" (`DQ.restLeft`). A blow that would
  land on a creature still dying brings the next one in first, a different kind too; if its drawing isn't ready the hero holds still (`combat_motion.js` cut-in; `tests/combat-backtoback.cjs`).
- **Home**: the live journey, selected goal, real giver and objective progress (`js/hearthside.js`), one clear main
  action, the hearth (`js/hearth.js`, owner 27 Nov: the hero's room by the fire at a whole-number scale, the hero at
  three times the room's scale (owner, 29 Nov: "at least 1.5x as tall"; 28 Nov: a six-foot hero stands over the desk and chest), the companion on the rug and
  the beasts in their baskets at their real size beside them on a layer at page resolution; the room spans the
  page's width (owner, 18 Dec 2026: "fit the full-width of the space and make it feel more lived-in"; 540 room px):
  beyond the desk a kitchen corner (drying herbs, plates and jars, pans, a worktop with bread, a barrel, a sack, a basket
  of vegetables; it opens Cooking), coat pegs, a fern and a bed nook with a patchwork quilt; where the window is
  narrower than the room the nook side is cropped, never the bookshelf; the goal card is a note pinned over the room's
  top right (the Goal Board's note in two columns, the next step beside the long-term track, so it stays above
  the pegs, nook and kitchen shelves; on laptop-width rooms one 360px column, so the tools over the window stay in view; where Home's late board reaches the worktop the kitchen's target keeps the cupboard below it, `DQ.hearthPlace`), and it covers no
  way in (`tests/hearth-overlap.cjs`); the notice board opens the Notice board; the hero lives in the room (stage 9, owner 29 Nov: "have our character move around in their
  house"; js/hearth_walk.js `DQ.HEARTH_WALK`, `tests/hearth-walk.cjs`): they walk between the fire, the bookshelf, the
  desk, the chest and the kitchen worktop in the side-on walk cycle, linger at each facing it and come back to their spot by the fire every
  few stops (a seeded plan); the room is drawn without them while they walk and they have a layer of their own at the
  room's scale that takes no clicks, so the hotspots hold no share for them (the fire behind them still takes its poke),
  drawn at twice the detail (48 × 64, `js/pixel_hero_fine.js`) at half the small hero's 3x so their pixels match the
  creatures'; a beast in a basket or on the rug whose feet are nearer the viewer covers them (the layer drops behind the
  beasts' layer); at home they blink every few seconds and, facing front at a stop, fidget once per stay (yawn,
  stretch, a look in the pack, a wipe of the brow), never while walking; under calm they stand still by the fire on the
  same layer; chest, bookshelf, map, desk, notice board, kitchen, companion and window open their pages; Home is only the room (owner, 13
  Dec 2026: "Step outside = Town projects"): "Step outside" and the window go to Town → Town projects for the current
  town, as the top bar's Town does, and Home has no town view; automated browsers see the room held still, as under
  calm, unless `localStorage['idlewick.hearth'] = '1'`). The room fills up from the save (owner 27 Nov, `DQ.hearthKeep`): a trophy
  over the fire per boss beaten (dated from `S.trophies`), owned named weapons on a rack, a basket per beast kept (the companion stays on the rug); fixed slots, a full row ends in
  "+N", each one a hotspot that opens its page. **The shelf is yours to fill** (owner, 26 Dec 2026: "Shelf and house walls";
  `js/on_show.js`, `tests/on-show.cjs`): it has four places, chosen in the Museum (Put it on show, on anything found: a curio, a
  relic, a Bell Room piece, a champion's keepsake, a wing's medal, a quest's keepsake, the last three in the Museum's Keepsakes
  row), and each town house's wall is one more, for any of those or a boss's trophy. One thing, one place; changed for nothing; no
  bonus; a new find takes an empty place and never moves another. Saved in `S.show` and `S.houses[town].trophy`. **People notice**
  (`js/show_letters.js`, `tests/show-letters.cjs`): about one letter in three is somebody mentioning what is on show, each thing once,
  and a lodger writes about what hangs over their own table; a new person needs a line there that works for anything. **The world remembers** (polish stage 7, 29 Nov; js/remember_rules.js
  `DQ.REMEMBER` holds the timings table `T`, the one layout table (`FIXED`: the room's furniture, hero and rug; `SLOTS`:
  the new keepsakes) and the pure decisions, js/remember.js draws them into the room through `DQ.hearthKeep` and
  `DQ.hearthKeepDraw`; `tests/polish-remember.cjs`, `tests/hearth-overlap.cjs`): the best tool you own of each family
  hangs on a rail over the window from its own item art at the room's scale (an upgrade swaps it; the first time Home
  shows the new one it catches the light once, never under calm) and opens Tools; a field-guide entry filled to its
  last entry is pinned under the window sill as a small sketched page that opens that page of the guide (only finished,
  known, unlocked entries; the save keeps no date, so the furthest along first, then "+N"); the main quests already done
  stay on the board as faded slips under today's note (the note's tooltip names them; no hotspot of their own); the
  boots by the bookshelf wear with the towns walked to (new, scuffed, worn, patched, worn through) and open the map.
  The Bell Raids' four bells hang on a rail over the notice board as they are won (`SLOTS.bells`). Read from the save only, nothing saved (the rack's last look is kept in memory), nothing in a simulation or forecast.
  Every placed thing has its own spot in the table and covers no other, the furniture, the hero or the companion; the
  room's hotspots never overlap at any scale (`place()` shares the gap between neighbours with `POKE.fitTargets`, the
  targets stay inside the picture, Home's 48 px button minimum does not reach them). A new
  keepsake gets a slot there and a row in both tests. Letters (`js/hearth_letters.js`, `S.letters`, never erased): a met
  quest giver leaves one on the desk in their voice (`D.FOLK_LETTERS`), a tip true for the save when written or
  gossip; none in the first 20 minutes of play, then at most one per 45–90 minutes of visible play, at most three
  waiting; opened on parchment, kept under Letters in the Journal. A lodger's letters (below, Town houses) come with a parcel, taken as it is opened, and don't count toward the three. "Nearly there" once every skill is open, and the Before <boss>
  checklist when it applies. Home always shows one concrete step (owner, 19 Dec 2026, polish sweep): "Next step", the step, one line on why it
  matters, its gold button (the title always shows; a button that would only repeat it says the act: "Wear bronze helm", "Start fighting"; owner, 22 Dec 2026) and, where there is another way forward, "Something else", which swaps between the road's
  step and the town's restoration (`S.homeAlt`), never to nothing. A quest's count is never repeated here: quest progress lives in the row under the menu, and pinning
  picks which quest that row shows (owner, 22 Dec 2026). From First Steps' hand-in one track sits
  beneath it: a long-term track the player picks (owner, 13 Dec 2026, review A4) with the Long-term
  dropdown: Restore <town> (the default until the town you stand in is restored), Trophy Hall (the default after
  that), Achievements, Museum wings, Beasts kept or Creatures met, each its live count from the save and a button to
  its page, saved in `S.goalLong` (`js/hearthside.js`); a new track needs a real count. **Once every boss is beaten** (owner, 22 Dec
  2026: "One step plus three goals"; `D.LATE_GOALS`, js/late_goals.js, `tests/late-goals.cjs`) the step is one late-game
  goal with its gold button (the Bell Raids, a guild, a town improvement, a museum wing, a restoration, a town house),
  Something else moves to the next unfinished one (`S.lateGoal`), and three more sit beneath as white cards with their
  real counts, each opening its page; a finished goal leaves the board, and a new late-game system gets a row there. **Village**: town scene with always-visible site signs, each its colour and one word (a click on a sign picks its site, and the Needs, Give, Finish and Restored counts under the scene show the next site in that state): Finish (gold, site
  glows), Give (blue, the item you can hand in), Needs (no backing: the missing item greyed with a dark outline, a lock if never found),
  Restored (a plain label on a finished site, its tick alone in a small window; owner, 16 Dec 2026); standing appears once in the map header.
- **Settings** are composed by `js/settings_layout.js` into five groups (Display, Audio, Gameplay, Saves & backups,
  Help & extras); add new controls to a group, reuse existing option keys. The makers' tools (Testing & artwork: the art showcase, test
  saves) show only with `#tools` in the address or `settings.dev` on (owner, 22 Dec 2026).
- **Saves are simple** (owner, 20 Dec 2026: "make the whole saving and load a save settings simpler"): Saves & backups
  is three cards. Your save: one status line ("Saves itself every few seconds, last saved …", red with what to do when a
  save fails), when it was last saved to a file, the gold Save to file and Load from file, Copy as text and Paste text
  as two plain links, and Save and exit (saves, then the title with Continue; the hero keeps working while away). There
  is no Save now. Go back to an earlier save lists the backups the game keeps (three at most, and up to two kept
  from just before an update changed the save), each with when, why and Restore. **A change that converts older saves
  raises `DQ.SAVE_REV`** (js/state.js) by one, which keeps the untouched save first; a damaged save, an empty file
  included, opens the one before it, in a browser and on the desktop alike; `tests/save-safety.cjs` opens the sample
  heroes of `tests/heroes-harness.cjs`, which a new kind of saved progress joins. Start over holds the erase. The title offers a quiet Load a save link under its buttons
  (`DQ.loadSaveDialog`, js/boot.js: a file or pasted text). Every save word says "Save to file", never "download a
  backup" or "save string" (`tests/save-preview-ui.cjs`).

## 4. Words

- **Voice** (`docs/voices.md`, read it before writing a line). **People talk to you** (owner, 24 Dec 2026: "the quest giver
  doesn't introduce himself ... These NEED to read like someone is having a conversation with me, not some cryptic
  message"; `tests/quest-talk.cjs`): the first time you meet somebody they say hello and who they are (`D.FOLK_HELLO`, put
  before their first quest and dropped once you have taken another job of theirs), then what has happened, then they ask
  you for it plainly with how many, in whole sentences said to you; when you come back they thank you. Nobody opens with
  the punchline, a list, a report or half a thought. Keep the fantasy names (Mithril, Saltbitten Cutlass, the Ember Wyrm,
  the Hollow King) and write plainly about things that happened or that you could see: a number, a name, food, weather, a
  price. About one line in five has a joke and it comes out of the detail; no clever last sentence, no sayings, no "not X
  but Y", no epic register ("realm", "awaits"). Each of the 34 people has their own way of asking (the table there), shown
  in how they talk and never in what they leave out. A quest's words are shown through `questVoice` everywhere, and every
  quest has its own `thanks`. Letters and thanks live in js/folk_personality.js, notes in js/folk.js. Boss quests keep
  their plain requirement sentence ("You need combat level 25.").
- **Wording for RPG players**: explanations are short natural sentences that say what a thing does for you (owner, 12
  Dec 2026: "we need to use more natural language when explaining things ... 'You've unlock nets' 'Nets allow you to
  fish faster' ... naturally written but not too wordy"): "You can now fish for Trout.", "Nets: you fish 10% faster and
  are 5% more likely to get a double catch, but earn 20% less XP and find fewer rare things.", "School spotter: you have
  an 8.3% chance of catching two fish at once. The XP bonus grows as your bond with Bubbles deepens." Level-up notes,
  unlock and companion notes, tooltips and the perk list say it this way through `js/plain_words.js` (`DQ.unlockSay`,
  `DQ.perkSay`, `DQ.statSay`, `DQ.petSay`, `DQ.petBondSay`), which turns the compact unlock entries into sentences; a
  new kind of unlock or stat phrase gets its rule there. Short labels on chips, cards and buttons stay compact ("Next at
  level 30: Nets", "+3 HP", "Lv 15"), and never bare tokens like "rare ×2" or odds like "1 in 2,000". Say only
  what is true (a companion's trick does not grow with the bond; its bonus does). Explain only what the picture doesn't;
  numbers and detail go in tooltips. An accepted quest raises no toast and nothing flies: the quest row fades to it once inside a steel blue edge, still under calm (`DQ.questTaken`), and the quest keeps its place in the list, which sorts itself the next time Quests opens (owner, 1 Jan 2027). All quest acceptance says **Accept quest** and every hand-in **Claim reward** (owner, 19 Dec 2026); First Steps' button, which opens Mabel's and Peg's choice, says **Choose your first job** (owner, 18 Dec 2026). The creature book is the **Field
  guide**, never the Bestiary (owner, 7 Dec 2026), and a line says what a thing does, never that it is "used
  automatically" (a trap: "A field trap for fieldwork from Hunting 15. Breaks 8% of the time, not 25%.";
  `tests/ui-rules.cjs` R7).
- **Name the thing** (owner, 27 Dec 2026: "name the thing instead of them/it/him"; `tests/name-the-thing.cjs`): every button,
  tooltip, guide, note and pop-up names what it is about ("Fight Grubnash again", "Rebuild the ruin", "See what the trap
  caught"), never it, them, him, her or one with nothing named before it in the same line. A button uses the exact name while
  that fits on one line, else the kind of thing (`DQ.nameOr`, `DQ.siteName`); something not discovered yet is only ever its
  kind. People's speech and descriptions keep it, he and they wherever the listener can tell what is meant.
- **Keep it short** (owner, 6 Dec 2026: "Far too much info ... it repeats a lot. Simplify it. Apply across the entire
  UI - keep it simple for players to read"): a panel names the thing, says what it is or does in one short line, shows
  what it needs and gives its actions; nothing else. Nothing is said twice on one screen: a state a button, bar, sign or
  count already shows is not repeated in words, and one fact has one place. Standing, per-delivery rewards, odds,
  history and other detail go in tooltips or behind the selected item; no padding sentences ("It has stood like this
  for years"). A restoration card is the place and state, a line on how it stands now (`D.PROJECT_NOW`, its story once it is done), the benefit, one row per thing it needs
  (owner, 22 Dec 2026: picture, name, one count of delivered and in hand against the need, and a pale Deliver when some is
  in hand; a stand-in such as oiled planks shares the row and its count; the name is the route) and its buttons, the gold
  one "Deliver what you have", which never scroll away (`tests/tidy-pages.cjs`). An item (owner, 13 Dec 2026, the writing pass)
  is its name, its kind beside its rarity (`DQ.itemKind`: Raw meat, Hunting lure, Capture tool, Curio...), one short
  line of what it is or does (`DQ.purposeOf`: a charm's effect, its `sub` or `desc`, or what a raw catch cooks into;
  gear keeps its `flavour`), its stats and its worth in words (`DQ.worthText`: "1 coin", "Worth nothing to a shop", a
  keepsake that can't be sold); lines stay under about 100 characters, and the backpack's details below a gear
  comparison drop what the comparison already shows (`tests/item-lines.cjs`). How the hero fights (owner, 13 Dec 2026, the writing
  pass, area 4): an ability says when it acts, then what it does ("Every 4th attack: 2× damage", "Specials: damage
  taken −50%", a bow's bursts count shots), a technique "Melee damage +3%", an art with a cost "Accuracy +8%, but damage
  −6%"; the words follow the engine, and a spell or art not learned yet is never named (`tests/ability-lines.cjs`). Every page is checked at 1920 × 1080 and
  at a Retina Mac's 1440 × 900 so nothing you act on is cut off.
- **Say why it matters now**, from the live save, never generic text: item uses `DQ.usesOf`, sites `DQ.projectState`,
  food `DQ.expedition`, companion jobs `DQ.beastJob`. New items, sites or companions need a truthful entry there
  (`tests/ux-roles.cjs`).
- **Locked content is never named** (`tests/ui-rules.cjs`): unreached fish, trees, rocks, marks, recipes, crops, voyages
  and unmet creatures stay ??? or "Unknown creature", on the page and in tooltips and alt text. Quests may name their
  targets; places, bosses, challenges, towers and quests may be named. Use `DQ.monName(m)` for creatures. **Named
  required inputs**: requirements say Potato, Raw sardine, etc. with an exact route; a production level alone never
  reveals a recipe whose ingredients are undiscovered (`DQ.itemDiscovered`, `DQ.recipeDiscovery`); acquisition history
  survives use and sale. Next-unlock previews name real perks or say nothing (`UI.unlockShort`).
- **A label and its picture read as a sentence** (owner, 12 Dec 2026: "Make it look more like a natural sentence ... apply that rule across every sample like this"): where a small box pairs a label with one thing's picture, it reads "Label: **Name**" in ordinary word spacing with the picture after the words: the Produces tray ("Produces: **Logs**"), the rare find chip ("Rare find: **???**" until found), the best-time chip ("Best time: **Dawn**", "Best weather: **Rain**") and the heaviest-catch chip ("Heaviest: **2.1 kg**"). Item pictures carry passive tooltips. Never turn one into a button just because it references an item. Show requirements with the item name and held / needed counts aligned left; the requirement itself is the route to its source (js/needs.js), never a separate skill button. A silhouette is never named, alt text included. Panel titles carry their place in the title itself ("Where to fight in Withy Green", "Goblin, Meadow Path"), never a loose caption above it.
- **Icon-first navigation**: recognisable activity/item icons with accessible labels instead of repeated Go/Find/Make
  captions (`UI.activityIcon`, `UI.routeChip`); routes select the exact target (even a locked card, with explicit
  travel and a way back where needed; `UI.revealCard` scrolls only the list) and never start, spend or claim anything.
  A route goes only to a source the hero can work now (town reached, skill and level met); with none it is no route,
  and the item says "No source you can reach yet" with the nearest unlock ("Mining 50", "Reach Mucklefen"), never the
  locked spot's name (13 Dec 2026; by-products: `DQ.depthByproductSource`, `DQ.depthByproductLock`).
  Counts and destinations share `DQ.actionTargets(page)`; filters, tabs and list positions survive redraws.
- **Beast vocabulary**: a *beast* is any animal you own or could own; your *companion* is the one with you; a
  *creature* is something you fight. Buttons say "Make companion".

## 5. Game rules

### Progression and skills
- **Attack and the three weapon kinds** (owner, 4 Dec 2026: "Attack should be your base hit number ... all weapons
  should have the same level of attack really - they're just visual differences"): **Attack** is the hero's base hit,
  1 at the start and +1 a level (`DQ.attackLvl`, `S.atkXp`), raised by all weapon and spell damage; gear adds to it
  (a +2 weapon hits for Attack + 2). Each style has its kinds (owner, 5 Dec 2026): Melee the sword, dagger and
  warhammer, Ranged the bow, crossbow and throwing knives, Magic the staff and wand (`js/weapon_kinds.js`; knives are
  smithed on their metal's ladder, crossbows and wands crafted on ladders of their own, each the same stat line and wear
  level as the bow or staff of its tier; knives take no arrows). Melee weapons clobber, ranged weapons shoot or are thrown, staves and wands fire a bolt: one speed, one
  hit and one accuracy for a tier whatever the kind (`D.unifyGear`, `D.weaponHit`, `D.weaponAcc`; PARITY sim). Melee,
  Ranged and Magic still level from their own use and open their weapon tiers, abilities, techniques and books; a
  lagging one learns 3× faster (`DQ.catchUp`). Arrows are a bonus to each shot, never needed; a staff needs no runes.
  **Magic is learned apart from the weapon**: with any weapon the hero may keep one known spell ready, cast by itself
  on its own timer (`D.SPELL_CAST`, `DQ.castSpell`, `DQ.spellMax`) for its runes per cast, about a fifth of damage;
  out of runes it simply stops. Creature health is rescaled once to the new hit (`D.rescaleFoes`, `m.hs`) so fights
  last as long as before and XP is paid on the old scale (`DQ.hpScale`). Combat level is .25 × (Defence + Health) +
  .65 × Attack. Old ids (attack, strength) alias to `melee`; old saves start Attack at their best style. Gear reads
  Accuracy, Attack, Defence and Spell power. Melee and Ranged pages have their book (techniques/shots, one chosen per
  style, power-neutral trade-offs) and a practice yard (drills: no Health XP, loot or kills); Magic has Spellbook
  (opens first), Runes and Alchemy. **How you cast** (owner, 25 Dec 2026: "a choice of style, not extra power";
  `js/spell_shapes.js`, `D.SPELL_SHAPE`, `tests/making-skills.cjs`): Magic 30, 50, 70 and 85 each open a way to cast whichever spell is
  ready (Heavy, Lingering, Thrifty, Twin), one at a time, changed for nothing on the Spellbook; Auto leaves it alone, and each stays
  within a few points of the plain cast at every boss (`MAGIC=gate SHAPE=<id> node scripts/sim-bosses.cjs`). From Magic 60 a cast of
  Alchemy can turn logs or ore into the next kind the hero can already gather instead of coins, never worth more than what went in,
  remembered for each thing (`js/alchemy_next.js`, `S.alchTo`). Arcane runes are made only on Magic's Runes tab (owner, 13 Dec 2026: "Fix all
  three"); other skills spend them and never make them: Enchanting's Gems workings turn two of a gem into the next
  (sapphires to emerald, emeralds to ruby, rubies to diamond) and Crafting's Birch traps recipe makes fieldwork traps.
  A new art, spell or weapon must not add net power without re-running the boss and
  PARITY sims (a plain hero, a sword in the region's gear with 15 meals, wins about 70% at every town boss's gate,
  Grubnash included, and one with the right weapon about 90% or better; owner, 13 and 25 Dec 2026; each boss's health edge
  is in `D.BOSS_EDGE`, js/data3.js, docs/combat-balance.md).
- **Fifteen meals at a boss** (owner, 25 Dec 2026: "15 meals, first win only", "Soften both sides"; `D.BOSS_MEALS`,
  `DQ.mealCap`, `DQ.mealsLeft` in js/engine.js, `DQ.mealPlan` in js/plan.js, `tests/boss-meals.cjs`): until a town boss is first
  beaten the hero can eat 15 times in that fight, by hand and by Auto-eat, live, away and in forecasts. Once it is beaten there
  is no limit, and challenges, champions, towers and the Bell Raids never have one. The Food panel counts the meals left
  during the fight, the boss card and the Before checklist count the meals packed, and the advice asks for 15, then for
  better food. On bosses and tower floors a weak spot is +20% (+40% with Elemental Focus), a resisted hit does 85%, and Pin
  Down and Keep Distance work half as well (`D.TYPE_RULES.boss`, `DQ.typeRules`); ordinary creatures keep +50% and 50%.
- **Defence and Health are attributes** (owner, 4 Dec 2026): neither has a rail row or a page. Every fight
  trains them (`D.ATTR_XP`, 4/3 a point of damage each, as the weapon's skill): Health is paid when the creature
  falls, Defence half on each blow turned aside and the rest for coming through the fight; a retreat or defeat pays
  neither. They show on the Combat page beside Attack. **Second wind** is automatic from Health 20 (`D.SECOND_WIND`):
  once a fight, at the retreat floor (Careful 40%, Steady 25%, Push 15%) with food unable to lift it, the hero gets back
  to half health instead of retreating; it works away and in forecasts and takes no ability slot. **What they give as they
  grow is a choice on the board** (owner, 25 Dec 2026, programme step 10d; `js/stances.js`, `D.GUARDS`, `D.WINDS`,
  `tests/training-skills.cjs`), each a trade and never extra power: how you stand, from Defence 40 (Give ground: blows hurt a
  quarter less, yours hit 14% softer; about half that each way on bosses, mini-bosses and towers) and 70 (Dig in: a special
  hurts a quarter less, ordinary blows a tenth more), and how the second wind comes, from Health 50 (Come back swinging: back
  to a third, then five blows half as hard again) and 80 (Get up twice: twice a fight, back to a third). Auto picks the guard
  (Square on, or Dig in where a special still hurts after the slotted abilities) and leaves the second wind to the player;
  choosing a guard by hand turns Auto off. Saved in `settings.guard` and `settings.wind` and with a preparation. A new one
  needs the gate runs (`GUARD=<id>`, `WIND=<id>`, `ABIL=<ids>` with `node scripts/sim-bosses.cjs`). They have no depth of
  their own (13 Dec 2026): no steps in `D.DEPTH`, no bounties and no kill tallies; kill jobs for any weapon are the
  Wanted board's, and an old save's Defence or Health bounty is dropped on load.
- **The board** (owner, 4 Dec 2026; `js/combat_board.js`, `tests/combat-board.cjs`): how the hero fights is one set of
  choices: the weapon, one spell (a slot in the Abilities panel with any weapon; its picker shows known spells with
  their hit and rune cost, unknown ones as ??? and a level, and No spell), the ability slots and the pace. The board
  button beside Equipped ("Auto, Steady") opens the sheet: Auto, Pace (Careful, Steady, Push with their retreat
  floors), how you stand and how the second wind comes (above) and how abilities are used (Balanced, Finish strong, Guarded). **Auto** is on for a new hero: as a fight
  starts it slots both answers to a boss's special and then the hardest hitters the weapon can use, and the known,
  affordable spell that does most against what the hero knows of the creature (`DQ.autoBoard`); a choice made by hand
  turns it off, the sheet turns it back on. Auto alone must clear every boss at its gate at least as well as the plain
  hero (`AUTO=1 node scripts/sim-bosses.cjs`, checked by `tests/boss-auto.cjs`). **Triggers and the Opening Move**
  (owner, 13 Dec 2026; `js/ability_triggers.js`, `tests/ability-triggers.cjs`): each slotted ability has a trigger,
  set on the board with one `UI.dropdown` ("When: …") where it has several and a plain label where it has one. Bursts
  (Power Strike, Aimed Shot, Feint, Volley, Cleave, Overcharge) earn a charge on their rhythm and spend it every Nth
  attack (as before), on the first blow then the rhythm, once the foe is below half or a quarter, or on its special's
  wind-up, which also staggers the special (`DQ.TRIG_T.stagger`, half its damage and no freeze or hex); charges wait,
  two at most. Shield Bash and Arcane Ward answer a special on its wind-up or only below 75% or half health; Brace is
  "Foe’s special"; the rest are always on. The Opening Move is one burst, Steady Aim or Shield Bash (the foe loses its
  first attack) used as the first action of every fight, slotted or not. The presets are starting trigger sets
  (Balanced: the rhythm; Finish strong: below half; Guarded: on the wind-up). Auto picks the preset's triggers and no
  Opening Move, so Auto and the plain hero fight as before; a trigger or Opening Move set by hand turns Auto off.
  The same rules run live, away, in forecasts and simulations. A hand-set board must beat Auto by at least 10 points
  per boss wherever Auto is under 90% (`HAND=1 node scripts/sim-bosses.cjs`: the gate's 15 food and lean, 8 food).
  During a fight a triggered ability, an answer to a special and the Opening Move call out the plan on the stage
  ("Your plan: Brace, special incoming", "Opening move: Power Strike"): one flat tinted line, after `UI.afterImpact`,
  a still label under calm, never in a simulation or forecast; the plain rhythm calls out nothing. A slotted ability's
  tile says when it acts ("Every 4th attack", "Foe below half"). Saved preparations keep the triggers and Opening Move.
- **Athleticism** (owner, 4 Dec 2026: "athleticism should be its own skill with the gauntlet ... builds speed, dodge,
  recovery"; `js/athletics_data.js`, `js/athletics.js`, `tests/athletics.cjs`): a rail skill of its own, opened at
  Combat 5, never part of Combat level. It has three courses, each training one stat, none of them a repeat of
  accuracy or Defence (owner, 13 Dec 2026: "Fix all three"): the Bags build Speed (attack speed +0.1% a level, 9.8% less
  time between attacks at 99, `DQ.athMult('speed')` in `DQ.combatInterval`), the Pendulum builds Dodge (chance to shrug
  off a boss's, mini-boss's or tower boss's special +0.3% a level, 29.4% at 99, `DQ.athShrug`: the special lands as an
  ordinary blow, which can miss and leaves no freeze or hex; no roll at Dodge 1) and the Haul builds Recovery (recovering from a defeat, five minutes, 0.8% shorter a level; while recovering the hero
  can't fight, drill or scout but every other task runs at half speed and queued skills carry on: `DQ.restBars`,
  `DQ.REST_SLOW`, owner 4 Dec 2026;
  `DQ.defeatRest`). **Stamina** (owner, 21 Dec 2026, polish sweep decision 27: "Longer full-speed time away"): the first stretch of time away that runs at full speed grows from 2 hours at Athleticism 1 to 3 at 99, and by up to
  another hour with Recovery (owner, 25 Dec 2026: "Longer time away"; `DQ.awayStamina`, default 0 in util.js, 4 hours at most), shown
  under the courses; nothing else of the skill reaches outside fights. **The gauntlet** (owner, 25 Dec 2026: "Race people";
  `js/gauntlet.js`, `D.RACES`, `js/hand_gauntlet_1.js`, `tests/training-skills.cjs`, `tests/training-skills-ui.cjs`) is the skill's
  second tab, painted across the page: at 22, 37, 52 and 70 Sibbie, Dob, Corwen and Aldous turn up at one station each and race the
  hero over a hundred ordinary laps there, for the ordinary XP, away too; lose and it starts again for nothing, win and it pays a
  quarter of that level once and the piece they brought goes up for good (wall, bars, beam, steps). Their times are rolled like the
  hero's, from a stat that gives somebody evenly trained about one race in three. With all four up the full gauntlet opens at 85
  (`D.ATH_FULL`, kept out of `D.ATH`, so the courses stay three): it pays by the minute what the best station does and half of that to
  each of the three stats, with the hero seen going over every piece. From 92 a goat races them round it for forty laps; beaten, it
  gives a title and lives on the top step. Saved in `S.ath.races` and `S.ath.won`; nothing in a forecast. Each course has six stations at Athleticism 1, 15, 30, 45, 60 and 80 (`D.ATH`, kind `course`),
  each with its own name, line and drawing; a lap pays Athleticism XP and the same into its stat (`S.ath.xp`, levelled
  on `D.XPF`), and from Athleticism 5 a tenth more into the lowest stat. Each lap rolls a time around the station's par
  (quicker with the stat) and the best per station is kept (`S.ath.best`) and shown on its card. The stats reach the
  game only through `DQ.athMult`, `DQ.athShrug` and `DQ.defeatRest`; a new stat effect needs the boss sims re-run
  (`ATH=30 node scripts/sim-bosses.cjs`: trained Athleticism must not skip a boss gate). A new station needs
  a variant in the work rig's painters (`STATION`, `SWING`, `WEIGHT`) and a row in `D.ATH`.
- **The three ladders** (owner, 4 Dec 2026; `js/combat_trials.js`, `tests/combat-trials.cjs`): Melee has the Duelling
  circuit, Ranged the Shooting match, Magic the Examination (a tab on each page): five ranks (skill 20, 40, 60, 75, 90)
  climbed in order. A go is twelve tries settled at once from the hero's real accuracy and defence against the rank's
  level (the circuit on touches, the others on 7 of 12), with the true chance shown first. Practice earns the go: 20
  warm-ups (a drill or alchemy cast is one, a fight won with that weapon or a readied spell is four); a go spends them.
  A first win pays a quarter of that level's XP; ranks 2 and 4 teach an ability found nowhere else (Feint,
  Counterstroke, Steady Aim, Long Shot, Attunement, Rune Thrift: `D.TRIAL_ABIL`, alternatives never stronger than the
  best level ability, left out of Auto's first picks). Never in a forecast, simulation or time away. Saved in `S.trials`.
- **Quests take any style** (owner, 4 Dec 2026: "Any style + 3 guild stories"; `js/ladder_stories.js`,
  `tests/ladder-stories.cjs`): no ordinary quest asks for one way of fighting or waits on a Melee, Ranged or Magic
  level; a kill counts whatever the hero holds. The only style-bound quests are optional and live with their style: the
  level-99 mastery guilds and one story per ladder from its keeper (Fencing-master Corwen in Withy Green, Fletcher
  Sibbie in Mossbarrow, Examiner Pell in Saltmere), offered at that skill 20: warm up 20 times and win a round, for
  that skill's XP and coins; the keeper tells one story across the five ranks, a line on each rank won
  (`D.TRIAL_STORY`, kept on the rank's page). They have no tier, so Questmaster does not count them. The Defence guild counts any win.
- **Combat extras**: empty ability slots fill at fight start (Brace first) unless the player removed one
  (`settings.autoAbil`); abilities at 70/80/90/95, passive techniques every 5 levels (`D.TECHNIQUES`) and a fourth slot
  at Combat 70; every region from Mossbarrow to Highstairs has two mini-bosses (`js/minibosses.js`; a new region needs two
  with art, lore, weaknesses and a quest); combat XP counts damage up to the creature's remaining health; a first boss
  victory ends the fight, its health bar emptying as the last blow lands (`tests/first-win-stage.cjs`); damage types show what deals them (`DQ.dtypeSources`). Each town's two fighting areas share
  no creature (owner, 13 Dec 2026: "the overlap is removed"; `D.ROSTER`, the list in docs/hunting.md,
  `tests/creature-roster.cjs`).
- **Champions** (owner, 13 Dec 2026, A8: "named elite variants of ordinary monsters with a bespoke reward, one per
  region"; `js/champions_data.js`, `js/champions.js`, `js/pixel_champions.js`, `tests/champions.cjs`): eight, one per
  town, each a named elite of an ordinary creature of one fight area (Big Kettle, Old Greymuzzle, Captain Spratt, Old
  Shackles, Sir Rattlesby, Cinderjaw, Old Shriek, the Knight Who Stayed). It stays unnamed and cannot be fought until
  the hero has beaten its kind 25 times (`D.CHAMPION_RULE.after`); then a chip on its area in Where to fight and a
  medal on the road map, and choosing it only selects ("Challenge <name>" starts it). Four levels above its kind,
  challenged from its kind's level, mini-boss shaped (a special every few blows, a first win ends the fight, repeats
  allowed), with its kind's archetype and 1.2× its real size, its own front and side drawings built on its kind's,
  weaknesses, lore, a personality line and its kind's drops without named weapons. A first win keeps its keepsake (a
  16 × 16 drawing, 64 × 64 on its guide page) on the hearth's shelf, read from `S.minis`; nothing else. It blocks
  nothing and stays out of the mini-boss lists, the Trophy Hall, the boss checklist, the collection and routes. Sized so
  a prepared hero at its level wins most fights (`CHAMPS=1 node scripts/sim-bosses.cjs`); a new champion needs a row in
  each file and the sim.
- **The Bell Raids** (owner, 21 Dec 2026, polish sweep decision 26: "After the Hollow King, Combat tab", "Climb until
  you fall", "A new museum wing only", "From your level, 25k fee", "2% less damage, set floors"; `js/bell_raids.js`,
  docs/bell-raids.md, `tests/bell-raids.cjs`): once the Hollow King is beaten, a third Combat tab after Trial tower
  (hidden before; `DQ.raidsOpen`, default false in util.js), brought as Rook's last job. A run costs 25,000 coins, paid
  and saved together, and is one fight up the King's old vaults: floor 1 at the hero's Combat level (at least 97), each
  floor a level stronger (`D.RAIDS.levelStep`), a crew from a different town on every floor (eight crews, each its
  town's raiding kind for look, weaknesses and motion, all with the same numbers from the Void knight moved along the
  roster's level table), a crew captain every 10th floor and the captain who laughed every 50th, both with a special
  (`m.capt`). Health and food carry: a cleared floor brings the next crew into the same fight through the engine's next
  encounter; a defeat, Retreat or any other task ends the run. Crews fight anywhere and resume with the save (`S.raids`
  { best, wk: { w, best }, run: { floor, base, mod }, got }). One twist a week by the calendar (`DQ.raidMod`, nothing
  saved); it comes with the fee, and any of the other three costs 10,000 more (owner, 22 Dec 2026: "Pay to change it";
  `D.RAIDS.twistFee`, `UI.raidTwist`). Clearing floor 50 under a twist hangs that twist's small bell at home over the notice
  board, four in all ("A bell for each twist"; `S.raids.bells`), and from the first floor 50 a run costs half (`DQ.raidFee`). The other prize is the Museum's Bell Room: twenty exhibits on set floors (3 to 50), each found the first time
  its floor is cleared, each its own drawing; finished, damage taken −2%. The page reads left to right: Rook, the crews'
  four twists, the best floor and Start; the vault stair; the picked floor and the exhibits. Never in a forecast or simulation. Tuned
  by whole runs (docs/bell-raids.md): food carries the ordinary floors, the captains are the walls.
- **The Wanted board** (owner, 7 Dec 2026: "someone wants you to kill 16 goblins ... then he'll give you a unique
  piece of loot", the pinned warrant, "a tiered thing ... one or two creatures from each fight area"; `js/wanted.js`,
  `tests/wanted.cjs`): from Combat 5 each fight area has two warrants (`D.WARRANTS`, built from the area's creatures:
  the middle one, then the strongest, each creature on one warrant), all pinned by one man, **Rook** (owner, 7 Dec 2026:
  "one quest giver, exclusive from the people we've already met ... this elusive character"; `js/folk.js` with his portrait,
  notes, voice and letter; met when a first warrant is taken, "On the road" on People, never walking a town). His story is
  the Bell Raids (owner's choice): the King's hired crews took the bells town by town and the towns fought; Rook Harrow's
  parents, Withy Green's bell-ringers, died holding the belfry door, and he is following the crews to the Hollow King. He
  tells it a piece at a time: the first warrant served in each region brings the next of eight beats (`DQ.rookBeat`) on
  the hand-in pop-up ("Rook says") and as a note on People; otherwise he says a few dry words. One is pinned at a time, as a parchment strip on the Notice board's Wanted tab, with one line in Where to fight, beside Explore and Track, that opens it (`UI.wantedStrip`: giver, line,
  creature, count, tally in fives, coins, Take warrant / Track / Hand in / Drop); the wanted creature wears a Wanted
  tag, the foe card shows the tally in a fight and each area header has a button beside it ("0/2 warrants completed here", owner, 1 Jan 2027) that opens this tab, with the way back. Every win against the
  creature from when it was taken counts, any weapon, live or away (read from `S.beast.kills`, so a hero who passed an
  area by can still finish it; each warrant pays once). Handing in pays about three times what the fights drop
  (atomic, rolled back on a failed save) and opens the big-moment pop-up; dropping loses the count and costs nothing.
  Saved in `S.wanted` ({ cur: { id, base }, done, pieces }); nothing in a forecast. Serving every warrant of a region
  is the town's thank-you (owner, 7 Dec 2026): the townsfolk gather and cheer in front of the town's most central site, as
  for a restoration, and the pop-up "<Town> thanks you" presents that region's piece, once
  (`js/wanted_pieces.js`, `D.WANTED_PIECES`; the pay tooltip names it and counts the region's warrants): three weapons, one per style, three armour and two trinkets, each with its art, stats a little under
  the smithed piece of its level and its own signature (weapons through `DQ.rareFx`, armour and trinkets through their
  `DQ.uniqueFx` key: Tally, Night watch, Steady light, Cloudwatch, Served in full), with `node scripts/sim-uniques.cjs`
  evidence; it is given with the last warrant's purse, atomically, with its picture on the pop-up.
  The weapon-only bounties of `js/depth.js` are separate and live on the style pages.
- **Legend Hunter counts near-level defeats** (owner, 5 Dec 2026: "Count near-level only"): a defeat counts only when the
  creature is no more than 5 levels below the hero's Combat level (`DQ.fairKill`; a stronger one always counts), in
  `S.fairKills` (total and per creature) beside the ordinary counts, which stay as they are for quests, the field guide, titles
  and stars; the Old fighter's guild reads it too. Live play and time away count alike; forecasts change nothing. A save from
  before the rule is seeded only with kills of creatures still within 5 of its Combat level (`tests/kills-bell.cjs`).
- **No skill waits on a quest** (owner, 4 Dec: "no quests should be required to be completed to unlock skills"): every
  skill opens by level or by doing (`actionReq`; Smithing: hold 5 copper and 5 tin ore, Crafting: hold 10 flax fibres,
  Thieving: Hero 13 and a visit to Mossbarrow). A main quest may still teach its skill on hand-in if the hero has not
  learned it (`q.teaches`; `q.unlocks` reads as the skill only while it is locked), and never names itself as the way in.
- **Pockets are picked from behind** (owner, 28 Dec 2026: "make them similar size to me and maybe the animation has me creeping up on
  them"): in the scene the nine people stand full height from the side, looking away, the purse on the near hip
  (`A.MARK_SIDE`, js/hand_pockets_1.js, 72 × 96 beside the hero; the dwarf shorter); the hero tiptoes up from a few paces behind, stops, dips a
  hand in and creeps back (`SPEC.thieve`, `DQ.creepAt`). A new person to rob needs that drawing as well as the card's.
- **Thieving: three menus, rooms and locks** (owner, 12 Dec 2026: "I want burglaries and heists to be their own
  separate menu options that unlock as you level up ... completely rethought ... consider actual house sizing!";
  `js/thieving_jobs.js` the rules, `js/thieving_scene.js` the pictures, the THIEF table in js/data.js;
  `tests/thieving-jobs.cjs`, the heist checks in `tests/depth-2a.cjs`): the Thieving page is three tabs in `#pagebar`,
  Pickpocketing (1), Burglary (6) and Heists (15), each listing only its own targets; a locked tab shows its lock and
  level, and opening one is announced like a new feature with its first-visit guide (the same words as Help). 29
  targets, each on its own level. **A burglary is a building worked room by room** (`D.BURGLE_PLAN`, three to six
  rooms each): every success empties the next room and pays that room's share of the coins and the find; caught, the
  hero keeps what the done rooms paid, takes the damage and starts again at the door; the last room starts the next
  job; the bar counts rooms ("Room 2 of 4, Kitchen"). The way in is the standing approach (Front door, Window, Roof:
  the roof takes the rooms top first). **A heist is one lock** (`D.HEIST_LOCK`, 3 tumblers on the first strongbox to 8
  on the last vault): a try takes the heist's time, and a good one learns the next tumbler (two at ten levels over it),
  shown after the roll and kept for good (`S.thief`); a bad one never loses a tumbler. When every tumbler is known the
  lock opens and pays as a heist did (coins, three of its town's material, now and then a gem), the kit (string and a
  bar or bread or runes, or a Hired crew's fee) spent only then; from then the combination is known: 30% quicker and
  10% surer (`D.HEIST_KNOWN`), the kit and haul shared out so coins and XP an hour stay close to before. Learning tries
  pay XP and no coins. Without the kit a heist does not start. No cooldown; time away uses the standing approach and
  may learn; a forecast changes and learns nothing. XP and coins an hour are about what they were
  (`node scripts/sim-thieving.cjs`), XP per success about Mining's at the same level. **Real size**: the work scene
  is the hero's 3x, a metre 16.9 district px; buildings are cutaways with the front wall removed, doors 2 m, sills
  0.9 m, storeys 2.6 m, a cottage's eaves 2.7 m and ridge 5.5 m, two storeys cropped at the roof, furniture at its
  height (`DQ.REAL_SIZE.BUILDING` and `LOCK` in js/real_size.js: a strongbox 0.5 m on a 0.75 m table, a safe's dial at
  chest height, a vault door 2.4 m); the hero walks in side-on and works each piece with the work rig (`rifle`,
  `rifle_lo`, `rifle_hi`, `crack`); emptied rooms stay emptied until the job starts again; the lock's dial turns, its
  tumbler pins light as they are learned and its door swings when it opens. A short scene crops, never shrinks. There
  are no stolen goods and no fence.
- **Starter kits**: character creation (three steps in the title card, `create()` in js/boot.js) picks Sword, Bow or
  Staff through the letter to Peg; never a class lock, never re-granted to loaded saves (`D.STARTER_KITS`).
- **The first 30 levels of every skill hook you** (owner, 11 Dec 2026: "we want the first 30 level of every skill to
  feel addictive"): from level 1 to 30 every skill gives something new to do, catch, make or open at least every three
  levels (a target, a recipe, a station, a stage), and its third or fourth new thing arrives inside the first hour of
  that skill. A skill's later content never waits to start until 30: each stage it has opens early and runs on to 99.
- **The XP curve tapers after 60** (owner, 21 Dec 2026, polish sweep decision 22: "Smooth taper", "Even out
  outliers"; `D.XPF`, js/data.js): levels to 40 climb to ten times the classic table and hold there to 60; above 60
  the multiplier eases by 5% a level, so each level still costs about 5% more than the one before and a focused
  gathering skill reaches 99 in about 150 to 250 hours of its best action (woodcutting about 140). Late trees give up
  to 35% less XP and late ores up to 25% more to keep the skills together. Hero level keeps the classic table, and a
  post-99 mastery rank keeps its old size (about 7M XP). A new late spot or recipe is sized so its skill stays in that
  band (hours measured on its best action, without tools or perks). Herbalism's late recipes are five work draughts (owner, 21 Dec 2026: "Work draughts", "Late crops + another
  skill"; `js/herb_draughts.js`): Prospector's, Angler's, Woodsman's, Hearth and Wayfarer's at Herbalism 60, 70, 80, 88
  and 95, each two of a late crop and one late material from another skill, each helping one kind of work for 20
  minutes (double ore, double catch, chopping speed, half the burn chance, voyages and surveys) and nothing in a fight.
- **The late gates follow the curve** (owner, 21 Dec 2026, polish sweep decision 28: "65 / 80 / 90 / 97", "Lower them
  with the gate"): Morwenna's gate is combat 65, Pyrrhax's 80, Zephyrion's 90 and the Hollow King's 97, about 19, 50,
  78 and 106 hours along a focused combat skill on the new curve. The towns they open come down with them: Highstairs'
  and the Hollow Crown's combat creatures, Highstairs' mini-bosses and Zephyrion are drawn 5 levels lower, their stats
  moved along the roster's level table (`D.LATE_SHIFT`, `D.shiftFoe`, js/creature_roster.js), and each boss's edge is
  tuned so the plain hero still wins about 70% at its gate.
- **Unique levels** (`js/level_spread.js`, runs last): no two gathering spots of one kind and no two recipes in one
  category/type share a level (tools climb per family, and the three designs of one made-to-order piece open together); the opening keeps flax string at Crafting 1, the wooden trap at
  Crafting 2, grain mash (Hunting's lure gate) at Cooking 1 and copper at Mining 1 (tin is 2). A quest may push a skill a little further.
- **Towns open content everywhere**: once a town is unlocked, all its gathering spots (thieving and signature ones
  too), surveys and fieldwork work from any town (`DQ.nodeRegional` is always false). Towns matter for restoration,
  combat, shops, local supplies and discoveries.
- **Tools**: ten tiers per family in Mining order (copper → runic, `D.TOOL_ORDER`, half steps included), each its own
  metal and colour, the first pickaxe included (Withy Green's shop sells copper ore so Mining can start); all 50 tools
  have Smithing routes (rods and gloves also Crafting); acquired tools can't be rebought and a tier is bought only after the one before it. Every purchase explains why
  its effect follows from the item (`D.TOOL_PURPOSE`, `D.SKILL_COMMISSIONS`). Workshop ranks give +3/6/9% XP; Smithing
  has six anvils (speed) and six hammers (double chance), `S.smithGear`. **Axes and pickaxes are built from parts**
  (owner, 18 Dec 2026; `js/modular_tools.js`, `tests/modular-tools.cjs`; rods and gloves are unchanged): the head's
  metal is the tier and its speed; the handle (`D.HANDLES`, basic, oak 10, willow 9, maple 8, yew 7, magic 6, elder 5,
  two planks, back to basic free) gives one guaranteed extra log or ore every that many chops or swings, the action
  that completes the count supplying it with no XP, gems or rolls (`Q.gatherBonus`, live and away alike); linseed
  oil, applied once, brings the count 20% sooner and stays through every refit. `S.toolKit[fam]` keeps handle, oil
  and count; a new head keeps all three, a handle swap clamps the count so it never pays out free. The shop sells the
  whole tool or commissions a head for its metal plus 25%; smithing a head costs the metal alone and shows the saving.
  The skill page says "Extra log in 3 chops". Past astral (wear 60) come two infused tiers made at the enchanting table (owner, 29 Nov; js/infused_gear.js):
  Voidsteel (wear 75; astral piece + voidstone + runes, Enchanting 75-84) and Starmetal (wear 90; voidsteel piece +
  nullite + runes, Enchanting 90-99), ten pieces each including arrows, a bow and a staff (a weapon of the hero's own is turned into them at the forge, below), drawn by the weapon and
  armour painters. Anything you can craft, buy, upgrade or get
  from a quest is named for its alloy or wood (Iron sword, Runite dagger, Oak shortbow, Fine steel longsword); named
  weapons exist only as rare drops from rare creatures, mini-bosses, bosses and towers, or from a region's finished
  warrants (`tests/weapon-names.cjs`). The
  29 in `js/rare_weapons.js` (docs/named-weapons.md) each have hand-drawn art, a fitting source, stats a little under the
  smithed weapon of their level and a signature (`unique.fx` with its own numbers, applied through `DQ.rareFx`); a new
  one needs all four, a row in `tests/ui-effects.cjs` and `node scripts/sim-uniques.cjs` evidence.
- **Sailing ships are built on the ship screen** (owner, 13 Dec 2026: "there is no completed ship to simply sail";
  `js/shipyard.js`, `tests/shipyard.cjs`): each of the five hulls is built bit by bit on Sailing's one ship screen, its
  named parts taking the materials other skills make (`D.BOATS`: planks, string, cloth, bars); no Carpentry recipe makes
  a whole boat and every route to a boat opens its hull there. **The ship screen reads like the forge** (owner, 20 Dec
  2026): the hulls in a column, each saying its Sailing level with a lock and "N to go" until reached (skiff 1, cog 25,
  sloop 45, caravel 65, galleon 85; `D.BOATS` index 3), and no part is fitted before it; the chosen
  ship drawn large on its slipway against Saltmere's harbour (`js/pixel_ships.js`), each part a pale ghost until fitted and filling in as its pieces
  go on; beside it every part is listed with its material and how much is fitted, a click on a part (there or on the ship) picks it, the picked part's materials follow (green enough, red short, each the route to
  its source) and one Fit button; under it, where the ship sails: each voyage's level, time, line and haul (? until found; owner, 21 Dec 2026). **Island materials** (owner, 21 Dec 2026, polish sweep decision 27: "Island-only late materials", "Masterwork II–III and town improvements"; `js/island_mats.js`, `js/pixel_island_mats.js`, `tests/island-mats.cjs`): the four late voyages each bring home one material found nowhere else, two in five voyages (Storm Spire storm glass, Cloud Shoal cloud silk, Sunken Crown crown coral, World's Edge edge pearl), each with its own drawing; Masterwork II and III and the fountain and market roof improvements ask for them, and their sources route to the voyage. Fitting saves first, then the part builds over about 3 s with its sound (a click
  hurries it; finished at once under calm and reduced motion). A voyage's default is where the ship last went and the
  Method last chosen (`S.shipLast`, `DQ.voyageDefault`); before any, the nearest island. Departures, the queue and time away
  use it, and a hero with only the skiff who always takes the default still levels Sailing to 99. **A ship has one choice**
  (owner, 25 Dec 2026: "Fold into one choice"; before it each had three fittings, two hired hands and three voyage orders):
  a finished ship reaches the first island of the next ship up, as strong sails used to let her, any trip can turn up what the
  explore order did, and a save from before gets the materials and wages back. **The fleet** (`js/fleet.js`,
  js/hand_fleet_1.js, `D.FLEET`, `tests/sailing-beasts.cjs`): from Sailing 25 every finished ship the hero isn't sailing
  has a route on the Fleet tab, painted across the page: to an island and back in fifteen times the hero's own time, by game
  time, away too, no XP, bringing home the goods (into the bank) or the coins they fetch. Until an island is picked she goes
  to the farthest she can reach that no other ship is going to. The galleon and the wreck carry two loads. **The wreck**
  (owner: "Raise a wreck"): from Sailing 72 every trip the hero sails helps raise two masts out of the water, five pieces
  over about three hours, then planks and cloth make her the Late Arrival, a sixth ship. Saved in `S.fleet`; nothing in a
  forecast.
- **Perks are one steady line a skill** (owner, 24 and 25 Dec 2026; `D.STEADY`, `js/skill_perks.js`): what the named +1% perks added up to grows
  evenly with the level, on the skill's page and in its Perks pop-up as one sum (`UI.perkSum`). Every skill has something real to do, make,
  catch or choose at least every ten levels, and nothing is added only to fill a gap (docs/layer-audit-2026-12-24.md). Effects go
  only through `DQ.extraXp`, `DQ.extraSpeed`, `DQ.dblChance`, `DQ.fx`, `DQ.researchRate`. `NO_PERKS=1` boss sims must
  match the default.
- **One lucky extra** (owner, 25 Dec 2026; `DQ.luckChance`, `DQ.luckWord` in js/depth.js, `tests/lucky-extra.cjs`): one go in twenty gives three
  more of the same and half the XP again (a lift: its coins three times over), and at a bench one in sixty gives three more and the XP again.
  From level 1, in every gathering and making skill, in the craft's own words (a specimen, a flawless log, a perfect plate). It took the
  place of flourishes, fine and prize goods, the masterwork roll and spot events; don't add another. "Masterwork" is a weapon's finish and
  nothing else.
- **Field guide** (`js/guide_materials.js`, `js/mastery.js`; chapters and sections owner 7 Dec 2026, `js/guide_sections.js`, docs/field-guide-plan.md, `tests/guide-sections.cjs`): the rail lists chapters only (Creatures as one chapter, regions as chips inside it and the gathering chapters); each chapter has one kind of section (creatures by family with Legends for bosses and challengers, fish by habitat, trees by tier, rocks by kind, recipes by use as on the skill's page, practice by style or course), every entry in exactly one; chapters, sections and region chips count things met (the bar) and entries filled, counting only what the hero can reach: an entry once met, once its town is reached, or with no town once it is open (owner, 19 Dec 2026, polish sweep); a section's undiscovered fold into one "N still to discover here" row led by the next one or two you can meet now; near its next entry is a brass ring, not words; filters are only the region chips, Near completion, Undiscovered and a search that never matches an unmet name, and Clear resets them; a Next up strip of at most five things you can do now leads to the activity, with no pop-up or badge. a creature's full page shows it large and by itself on the
  page like a drawn plate, no frame or box (owner, 29 Nov: "a much larger view", then "I don't want them in a portrait. I
  want them by themselves like someone's taken a photo or drawn them"; 192 px, a
  whole-number scale of its drawing, a soft ground shadow; `tests/guide-portrait.cjs`); creatures have six entries. Every
  creature (hunting animals, mini-bosses, bosses and tower floors too) has its own field note of one to three sentences and
  a legend of two to four, never the note again (owner, 13 Dec 2026; `D.LORE` in js/lore.js, the hunting animals'
  legends in `D.HUNT_LEGENDS`, a tower floor's under the creature it grew from in `D.TOWER_FLOOR_LORE`); until it is
  earned the legend's slot reads Undiscovered; a new creature needs both (`tests/muse-december.cjs`). Every fish, tree, ore, pocket,
  recipe, crop, animal, voyage and training has five (25/100/300/750/1,500: 2% faster each, 5% and 10% double at 3
  and 5), counted in `S.mast`. Every guide page lists its entries left to right in unlock order (owner, 28 Nov;
  `tests/guide-order.cjs`); one near its next entry is marked where it stands, never moved to the front. A thin brass bar on the thing itself; under the action button a labelled line ("Field
  guide 1/5", "Catch 54 more, 4% faster"). Any new repeatable activity needs a topic and a truthful perk.
- **Farming**: crops grow 4× longer than their base and give 6× XP (yields unchanged); farm plots say Plant <seed> /
  Growing, time / Harvest; farmhands earn 1/4 Guide progress per harvest or collection and no personal XP.
- **Processing** (owner, 18 Dec 2026; `js/farm_processing_data.js`, `js/farm_processing.js`, `tests/farm-processing.cjs`):
  pepper vines (Farming 3), oats (6) and flax (8) are crops; the farm's third tab, Processing (locked until Farming 3),
  is Farming's own recipe list read left to right, paying Farming XP: dry pepper berries to peppercorns and grind them,
  roll oats, thresh flax to flaxseed and fibre, press the seed to linseed oil. Porridge is cooked on Cooking's list.
  Later goods go through the same list, each with a dish: butter (25, shortbread), pumpkin mash (45, feed), moonmelon syrup (68, a syrup
  sponge) and starfruit wine (88, a trifle). Pepper seasoning is +8% Cooking XP with no extra burn chance (food still burns at its usual rate), and each dish uses one ground pepper; with none held the dish
  cooks plain. Carpentry oils a plain plank with linseed oil; an oiled plank counts as willow planks
  (`D.SUBSTITUTE`) for the hearth, the boathouse and the Cog, and is asked for nowhere else.
- **Pens** (owner, 11 Dec 2026; js/farm_pens.js, `tests/farm-pens.cjs`): three pens, each its own fenced yard drawn in
  code: the coop (2 animals) comes with the farm, the paddock (4) and the barnyard (6) are built (`D.BUILD.pen`: oak
  planks and iron bars, then yew planks and adamant bars). Any animal goes in any pen (`a.pen`, `DQ.penLayout`). The page
  shows one pen at a time, picked from tabs of the pens you own with their ready counts (owner, 16 Dec 2026, focused
  pens), at the biggest whole-number scale that fits (2x to 8x) with a yard pixel a hero pixel, so each animal stands
  at its real size and wanders the yard on `DQ.frame` (a hive stays put; still under calm). A click selects an animal
  for the panel on the right (Pet, Collect, Sell). The yard shrinks to leave room for the next pen's plan under it, so buying an
  animal is in reach with the plan open or shut (owner, 28 Dec 2026). An older save keeps every animal. **One yard, two kinds** (owner,
  22 and 25 Dec 2026): the farm's pens and the beasts' homes share one row of tabs over both pages (`UI.yardStrip`,
  js/beast_homes.js; a pen's tab opens it on Farming, a home's on Beastmastery) and one gold button at its end that
  collects the lot; no pen or home has a Collect of its own.
- **Queue** unlocks at Hero 3; it asks how long with plain buttons.
- **The Notice board** (owner, 21 Dec 2026, polish sweep decision 25: "Quests → Notice board", "Board picks, pages
  show progress", "One quiet progress line", "Yes, dot when ready"; `js/notice_board.js`, `tests/notice-board.cjs`): every
  "someone wants N of X" job is on one page, a tab of Quests, laid out like the Shop: a Jobs column (Orders, Wanted,
  Challenges, each with "N ready") and that tab's cards. Orders is the three notes (below); Wanted Rook's warrant, the Melee,
  Ranged and Magic bounties and the champions; Challenges the regions' challenge fights, whose button selects the fight
  (travelling first) and never starts it. The rules stay in their own files and every button is the job's own action. Handing
  in, taking, dropping and swapping happen only on the board: a skill page that a note wants work from, a style page's header
  (the line beside the style's seal; owner, 21 Dec 2026: "Drop the tab, line in header") and Where to fight keep one quiet line
  (face, who, count, what) that opens its card there (`UI.boardLine`). The gold is followed all the way (owner, 27 Dec 2026): the tab that lit a menu's dot wears a gold count, the job's row a gold "1 ready", and the menu's tooltip says what waits and where; a warrant nobody has taken is a pale blue "1 to take". Track goes to the Combat page as the hunt starts. The Quests menu shows its dot when a board job can be
  handed in (`DQ.boardReady`); the hearth's notice board opens the board. A new job of this kind gets a card here.
- **Orders: three notes** (owner, 24 Dec 2026: "Three notes", "New people's orders", "Small early orders"; `js/orders.js`, the
  words in `js/orders_data.js`, `tests/orders.cjs`): people ask for things, each in their own words. Somebody starts asking once
  you've finished a job for them (their first quest says so; Mother Silt once her ledger is found, Coach Marro once you run laps
  and have been to Cold Edge). One note at a time until a skill reaches 25, then three, from three people and for three skills.
  Hand one in and somebody else asks; "Not this job" swaps it, once every five minutes of play. They replaced the daily errands
  and the order each skill kept from 60 or 70: no day, no streak, nothing that runs out. Notes come from a shuffled bag and the
  last eight are never asked again at once. **Nobody orders what a shop in reach sells**, nor anything the hero can't make or
  hasn't found. Amounts and pay grow with the skill ("Grow with your level"); goods pay a quarter over their price plus an
  errand's pay for how hard they are, and the work's XP once more (`node scripts/sim-orders.cjs`: about a fifth of the best
  job's coins on top). From a skill's Big orders step (60 or 70) one note in three asks for three times as much. A guild quest that
  counts one skill's orders gets notes for that skill. Saved in `S.orders`; paid and saved together or not at all; nothing in a
  forecast. A new person needs two notes and a line of thanks; new goods are checked in a sentence (`D.ORDER_WORDS`).
- **Backpack and bank order** (owner, 6 Dec 2026): above the grid a Show dropdown (All, Armour, Weapons… with counts) and a Sort dropdown (Kind, Rarity, Value, Amount, Name; `settings.packSort`, shared by both), through `UI.dropdown`, then the search (`tests/pack-sort.cjs`). The grid's 88 px slots fill the panel's width, as many across as fit (owner, 22 Dec 2026).
- **Gear and items**: equipped copies live outside the pack; keep spare-copy labels, conservation through swaps,
  unequips and bank moves, the guard against re-equipping an identical non-ammo item, and selling from both pack and
  bank (Sell 1 / Sell all / Sell all but 1). **Sell spare** (owner, 11 Dec 2026; `js/sell_spare.js` `DQ.spareSale`,
  `tests/sell-spare.cjs`) in the backpack's header sells junk (Sell junk's rules), gear worse than what is worn and extra
  copies beyond one (a worn piece is its one), after a sheet listing each thing, why and the total; never worn gear,
  ammo, tools, food, potions, materials, rare-or-better or named gear, inscribed copies, a weapon of another style,
  or anything a quest, recipe, bundle or restoration needs, and keeps as many as an order on the Notice board asks for (26 Dec 2026); big sales hold to confirm; a changed list is shown again. Gear arrows (`DQ.gearVerdict`/`gearMark`) sum stat changes against what is
  worn, in the backpack, bank, shop, recipe cards and tooltips; the shop and the item's own panel give the full
  comparison, while a skill page's selected recipe shows only what it changes as chips ("+1 Accuracy", "−1 Attack",
  `UI.gearChange`; owner, 12 Dec 2026: "far too much information on the skills screens").
  `DQ.give` refuses ids that are not items. Rarity labels (`D.RARITY`) are bands of a drop's own chance; never change a
  chance to fix a label. **Named armour** (owner, 4 Dec): a boss's or mini-boss's helm, shield or body is about the
  smithed piece of its wear level, never a tier ahead; its worth is the look and the find. The Warden's greathelm (owner, 22 Dec 2026: "Helm keeps
  pace"; `js/ledger_rewards.js`) is the one that grows: its Defence follows the hero's Defence level one step behind the
  best plain smithed helm, never under 6. **Food is a strict
  ladder** (owner, 4 Dec): each fish heals one more than the one before it in Cooking order (shrimp 3 to ghostfin 31),
  so a later catch is never worse food than an earlier one; a new food takes its place on the ladder.
- **Weapons made your own** (owner, 18 and 26 Dec 2026; `js/custom_weapons.js`, `js/enchantment.js`,
  `js/pixel_custom_weapons.js`, `tests/custom-weapons.cjs`, `tests/weapon-layers.cjs`): a weapon has three layers, and none
  ever takes anything off another. **The metal**: any on the standard ladders, and from the forge or the Workbench your own
  astral or elder weapon is turned into voidsteel and then starmetal for the infusion's own ore, runes, Enchanting level and XP
  (`Q.infuseWeapon`), worn, packed or banked, keeping everything on it; a worn one waits until the hero could wield the result.
  Enchanting's Infusions list stays, for plain pieces and armour. **The finish**: a handle and Masterwork, below. **The
  enchantment**: strength +1 to +5, one or two elements and one inscription, on one panel of three rows with one button
  (Enchanting, Equipment). It belongs to the weapon whatever its handle, finish or metal (`S.enchants` and `S.attune` are kept by the
  plain weapon's id, read through `DQ.rankOf` and `DQ.elementsOn`, never directly); a different inscription takes the old one's
  place for the same 5 runes and a sapphire; moving an old weapon's enchantment takes all of it in one go; when two meet the
  stronger strength stays and the other's runes and gems come back. A new layer isn't added to a weapon: it goes in one of these.
  **The name is the weapon's own** ("Astral sword"), with the handle and finish on the line under it (`Q.buildLine`) and the
  enchantment under that (`Q.enchLine`); a list or note with only one line puts the finish after the name (`Q.fullName`).
  Every smithed or crafted weapon on the standard ladders (bronze to astral, normal to
  elder, the fine bridges, and the two infused tiers; never named or hornbow) takes a grip of oak, willow, maple, yew, magic or elder
  wood (a handle on swords, daggers, warhammers and knives, a stock on bows and crossbows, a haft on staves and wands)
  and a masterwork finish. Each build is its own item (`<base>__<wood>`, `__mw`) with the base's stats, level, kind
  and rarity and its own drawing, the grip and gilt drawn over the
  base's. A grip is chosen at the forge (two planks a weapon) for a new weapon or refitted onto any copy held, worn or
  banked (two planks; back to plain is free); the finish is paid once (5× the weapon's shop price and two of its
  metal's bars) and needs the anvil for its tier (`D.CUSTOM_WEAPON.anvil`); both keep the copy's inscription and save
  together or not at all. A grip heals in ordinary fights (`D.GRIPS`: oak 1 HP every 5 wins up to elder 3 every 3,
  never above full, `S.grip`); the finish is +5% combat XP in ordinary fights. **Masterwork II and III** (owner, 21 Dec 2026, polish sweep decision 23: "Higher masterwork tiers") are laid on the finish before, on a copy held, for three times its coins and twice its bars (astral sword: 360,000, then 1.1M, then 3.2M coins; a voidsteel or starmetal one costs what the astral or elder weapon it began as does), and raise it to +7% and +10%, Masterwork II also taking two crown coral and III two edge pearls (below); each shows on the weapon (a thin gold inlay down the blade, then a broad bright one; a bow's tips, then its limbs; on starmetal, gold already, the lines are cut in dark metal) and is its own id (`__mw2`, `__mw3`). Neither adds damage or works against a
  boss, mini-boss, tower or champion. A shop's weapon links to its recipe.
- **The forge** (owner, 18 Dec 2026; `js/forge.js`, the forge block in css/hearthside.css): a tab along the top of
  Smithing, Customise your gear, beside Recipes and Made to order (owner, 28 Dec 2026: "their own top menu items"; `js/bench_tabs.js`);
  the plain recipes stay for batches. Its list picks the kind
  (sword, dagger, warhammer, knives, axe, pickaxe); the bench is a big anvil, no hero, at a whole-number scale with the
  piece's shadow on it: the top half picks the blade's or head's metal, the bottom half the handle's wood. The card
  beside it shows the choices for the part clicked (a tool's Head, Handle or Oil; a weapon's Blade or Finish). Blade lists your own weapons of that kind, what the picked one can be turned into, then new ones; Finish has a tile for each handle's wood, a line saying what the picked one heals, and the three Masterworks, all in view at 1440 × 900 and up (owner, 21 and 26 Dec 2026), and the anvil's lower half opens it. A new metal, a handle and a finish can be picked together and are one spend. Each row its picture, name
  and one green or red line (you have enough, need N more, or the Mining, Carpentry or Smithing level that gets it),
  usable rows first and undiscovered ones as ???; the bonuses are not repeated on the rows. The bench is titled with
  the piece (Iron sword) and its button names it (Forge iron sword, Make oak shortbow, Infuse astral sword, Finish astral sword, Fit yew handle), with a line under the costs saying what stays on it; a weapon
  kind's card is its picture and name, with no count of metals (owner, 18 Dec 2026, desktop polish Pass 2). Below, a
  tool's strip of numbers in the item's own words ("1 extra ore every 8 swings", seconds per action, Smithing XP); a
  weapon's one line with the best comparison and the wield level ("+2 Attack vs worn. Wield at Melee 10") and the
  rest (every stat, the handle's heal, the finish, XP) behind Compare all stats, which only shows or hides. Then the
  costs and one button. Forging spends and saves at once, then the piece is built over
  about 6 s in three stages with anvil strikes (a click hurries it; still under calm and reduced motion).
  **Crafting's Workbench** (owner, 18 Dec 2026, polled with the forge: "Matching bench in Crafting") is the same page on
  Crafting's own tab, Customise your weapon (`UI.workbench`): the kinds are bow, crossbow, staff and
  wand, the bench a 64 × 64 bowyer's bench with its leg vise, hung drawknife and rasp, string, glue and shavings (`A.workbenchBig`, js/pixel_smith_gear.js) with no hero; the top half picks
  what the body is made of (Body), the bottom half the stock's or haft's wood, then the same finish, which still needs
  the Smithing anvil for its tier; one Make button, Crafting XP, a knife's sound and no forge fire. A shop's bow, staff,
  crossbow or wand opens the bench on it.
- **What late gear sells for** (owner, 24 Dec 2026: "Lower late gear only"; `js/late_prices.js`, `tests/late-prices.cjs`): a weapon,
  a piece of armour or jewellery made at level 60 or later sells for half as much again as its materials plus a wage for the
  time at the bench, so no job pays for the whole game in an evening; a dagger's bar is worth no more than a sword's, and Stonebread
  sells for 45. A new late recipe falls under the rule by itself. What things cost to buy (shops, the pedlar, Masterwork) never follows it.
- **Every item has a use** (owner, 29 Nov: "I want no item in this game to not be useable in at least one way"): beyond
  selling, each item is worn, eaten, planted, opened or hatched, or is an input to a recipe, building, furniture,
  restoration, quest, lure, capture tool or bait, boat or trap. New depth (rare finds, new materials) must feed something
  elsewhere; an item nothing gives any more is removed, with its recipes and art. `tests/item-uses.cjs` lists the tables that count.
- **Offline** (December review): first 2 hours at full speed (up to 3 with Athleticism's stamina and 4 with Recovery's, above), next 6 at half speed, next 16 at quarter speed (9 hours
  credited at most in one absence, 9¾ with Athleticism at 99, 10½ with its Recovery at 99 too). Prepared activities continue while their normal
  requirements and supplies allow. Regional level ceilings no longer stop legal activities. Queue stop rules and
  combat retreats still apply. **Restocking** (owner, 22 Dec 2026: "A tenth of your coins", "Fetch more, then go back";
  `js/restock.js`, `tests/restock.cjs`): with nobody at the screen, work that runs out of what it uses (ingredients, runes for
  alchemy, lures, capture bait and tools, a heist's kit, chosen fishing bait, food in a fight) buys more from any town
  reached, a tenth of the coins held on leaving at most; what isn't sold the hero fetches, a batch of about ten minutes'
  work caught, cut, mined, smelted or cooked, and then goes back to the task with its rule and count kept (`act.fetch`). An
  open-ended task with something queued behind it moves on instead. **Brews buy crops** (owner, 26 Dec 2026: "Buy while away"; `Q.cropPrice`, `R.crop`): a Herbalism brew that runs dry with nobody at the screen also buys crops the hero has grown before, at three times
  their worth and inside the same tenth; crops stay off every shop's shelf, and no other skill buys them. Food is never bought in the middle of a boss,
  mini-boss, tower or champion fight, nor at all in the Bell Raids. The Now card says what the hero goes back to, Welcome Back and
  the bell list what was bought and fetched, Settings → Gameplay turns it off, and a forecast never does any of it. A new
  kind of work that uses things up gets a row in `NEEDS` there. Work that has just reached the end it was set (a count, a time, a level or
  a batch) needs nothing more and buys nothing, and a count fetches only what it has left to do (26 Dec 2026; `DQ.ruleMet`, `DQ.goesLeft`). Only a closed game opens Welcome Back (owner, 7 Dec 2026): time the game spent open but
  hidden (another Space, minimised, a sleeping laptop) is caught up by the same rules, quietly (`tests/hidden-not-away.cjs`). Keep return summaries explicit about supplies or rules that stop a task.

### Hunting and Beastmastery (owner, 26 and 28 Nov: two separate things, no animal in both)
- **Hunting** takes real game for its drops (docs/hunting.md). One hunting ground with five tiers
  (`D.HUNT_GROUND`, js/hunt_tiers_data.js, js/hunt_stalk.js), laid out left to right (owner, 8 Dec 2026: Melvor's flow):
  the tiers in a column with each one's catches, that tier's animals, the picked animal large with its lures, odds and
  Hunt, and the hunt's scene and steps in a fourth column only while that animal is being hunted (`.hunt-flow`): 40 real animals, eight per tier, each on its own level,
  small game and fowl low and great beasts (moose, bison, musk ox, walrus, polar bear) high; only the Hunting level
  matters, never the town. Each animal has its own drops (meat, feathers, down, pelts, hides, antler, horn, tallow,
  ivory) with real uses in Cooking, Crafting and the capture kit. None is a mythical beast or a combat creature.
  A hunt tracks (45%), lays a lure (30%) and strikes (25%). Every hunt lays one lure from Cooking → Lures (eight,
  ten a batch); no lure, no hunt, except an active quest's animal. Each animal secretly likes one lure (`m.lure`): the
  first hunt with a lure says plainly, after the roll, whether it likes or ignores it, kept in `S.hunt.lures` and shown
  on its card, field-guide page and tooltip; the player picks the lure with visible buttons (held counts, ♥/✗/?). The
  strike lands with `DQ.huntCatch`: 80% + 1% a level above the animal (to 95%) with the liked lure, 25% + 1% a level
  (to 45%) with any other; the page never reveals a verdict before the hunt; an escape pays 30% XP. A catch gives
  drops, quest kills and its field-guide entry, never companions, combat XP or food used. In the scene the quarry
  stands at its real size beside the hero, a big one stepping back from them (docs/real-scale.md). Learning Hunting needs three
  grain mash (Cooking 1). An animal's name stays ??? until your first catch (owner, 27 Nov). Fieldwork lays wooden
  traps for a region's materials (`D.FIELD_MATS`).
- **Beastmastery Capture** (`js/beast_capture.js`, docs/beastmastery.md) catches the 30 mythical beasts of `D.MYTHS`
  (not creatures, not hunting animals), named once you have tried to catch one. It needs Beastmastery at the beast's
  level, the crafted capture tool that suits its kind (`D.CAPTURE_TOOLS`: wooden or padded live trap, fowling or
  starwoven net, rope or mithril halter, iron-jaw cage, warded snare or rune trap) and its tier's Cooking bait. **Capture is
  a trust loop** (owner, 4 Dec 2026; Hunting loses the animal, Capture never does): each species is Wary, Curious or
  Trusting (three named stages, no meter; saved per species in `S.pets.capture.trust`, nothing stored = Wary). A try is
  Approach (55%) then Read (45%): the beast shows a tell (`D.CAPTURE_TELLS`, by kind; the same tell means the same
  thing across a kind) and wants one of Calm, Call or Feed at that stage (`m.reads`). The answer given is the species'
  standing instruction (`S.pets.capture.plan`, Calm until chosen; three buttons a stage on its card) or one clicked
  under the stage strip for that try only; away, the standing instruction is used. What an answer was worth is learned
  after the roll, never before (`S.pets.capture.reads`; ♥ ✗ ? on the buttons, a line on the card, its tooltip and its
  field-guide page, "Use what worked" sets the instruction in one click; two wrong answers name the third). A read
  works with the square root of 55% + 2.5% per Beastmastery level above the beast (35–90%) when the answer is right and
  half that when it is wrong (`DQ.readChance`); a good read moves the beast up a stage, a bad one back a stage (never
  below Wary) and it stays; at Trusting the trap springs and its kind stays Curious, so with the answers learned a
  capture takes the tries, baits and time it did before (`DQ.captureChance`, `node scripts/model-capture-trust.cjs`;
  a species' first capture starts from Wary and takes about one try more). One bait per try, the tool used only on a
  keep; a try that does not spring the trap pays 30% XP; a keep is a `wild_<id>` beast straight home
  (`DQ.awardPet(id, { hatched: true })`); one you own is let go for the XP. The beast stands at its real size in the
  scene and at home. Never in forecasts (which also move no trust and learn nothing). Companions caught from
  ordinary animals are let go on load (owner, 28 Nov: "Get rid"). Every companion is mythical: the bond, skill and boss
  pets that were ordinary animals are creatures of fable with the same ids and bonuses (docs/beastmastery.md). Each mythical companion has its own trick from its lore (owner, 29 Nov: a skill's speed or XP, crop growth,
  gathering, healing, damage...; `TRICK` in js/beastmastery_data.js), sized by tier. From Beastmastery 75 a second
  companion's bonus and trick count too (`DQ.setPet2`; the first stays at your side), opened by level alone; Granny
  Bramble's short side quest "Room for One More" (`js/room_for_one_more.js`, owner 13 Dec 2026: no tier, plain XP and
  coins) is offered at 75 and is done by having a second companion along. The second shows beside the first in the
  HUD, on Hero's paper doll, on its sign at home, and in the first basket by the hearth's rug (the rug
  holds one); work scenes and the fight stage keep the first only. **Beasts live
  together and go out for you** (owner, 25 Dec 2026: "Who goes out"; `js/beast_homes.js`, painted in js/hand_homes_1.js,
  `D.HOMES`, `tests/sailing-beasts.cjs`, `tests/beast-homes-ui.cjs`): five homes by kind, the burrows from the start and the
  crag, warm pools, meadow and den each built once from the level of the first beast that wants it (17, 24, 27, 57); until
  then a beast shares the burrows and stays in. From each home one goes out, two from Beastmastery 40, three from 70: the
  ones the hero says, any place left going to the most experienced. Each brings back a thing of its own every half an hour
  of game time (`D.BEAST_FIND`, thirty different ones), six hours of it at most, collected with the farm's; a companion is
  along with the hero, so it doesn't go out, and beasts nobody captures (eggs, bonds, gifts) stay at home. The home is one
  painting across the page with everybody in it at their real size, wandering on `DQ.frame` (still under calm), names over
  the picked one, the ones that go out and the companion. What a level does for a companion's bonus is one line with the
  other steady gains, not a named perk. Saved in `S.homes`; nothing in a forecast. Before the first beast the page shows the newest beasts you can try for now (picture, kind, level, what is missing; ??? until tried), each a route that picks it in Capture without starting a try (owner, 21 Dec 2026). Eggs hatch the four bond beasts first,
  then mythical beasts you could already catch. No bond XP from captures. **Drills** (owner, 13 Dec 2026: "the
  45-minute deliberate-training cooldown is deleted; training becomes queued drills"): feeding a beast on its card
  queues a drill, up to three a beast (`DQ.DRILL`, `S.pets.drills[id] = [{ ends, food, xp }]`), each ten minutes of
  game time (live and away) and one cooked food, no coins, paid when queued; the next starts when one ends. A drill
  pays a third of the old session's bond XP (a full queue is one old session, about 50 drills to a full bond) and a
  little Beastmastery XP when it ends; a beast whose bond filled gets its food back; nothing in a forecast; time away
  pays the drills that ended (`DQ.settleDrills`). Drills and wins stay the only bond growth; ten bond levels as in
  docs/beastmastery.md.
- **Eggs** are lucky finds: 1 in 2,000 skilling actions and 1 in 500 victories or catches (`D.EGG_DROP`), hatching in the
  yard after 10/30/60 minutes; all older egg sources stay and hatch only companions that exist. Expeditions are
  retired: none can be sent; one already out resolves once. Only the assigned companion gives its bonus. A beast's
  real odds and your tries show in the Museum's Menagerie card (`js/collection.js`); a hatching egg's countdown is under the beasts' homes.

### Quests, story and the world
- **Approved Muse additions** (owner, 30 Nov 2026; docs/muse-implementation.md): Combat has simple saved tactics,
  quarry methods and lures are remembered per animal, companion reports record real work and effects, First Steps
  offers Mabel's food route or Peg's timber route and teaches basic Cooking at acceptance. Each route
  leaves something kept (owner, 4 Dec 2026; `js/first_steps_gifts.js`, `S.fork`, `tests/first-steps-gifts.cjs`): Mabel's
  apron (Cooking XP +5%) with her fish stew recipe, or Peg's hand axe (Woodcutting 5% faster), both shown on the
  choice; kept things, not pack items; from Mossbarrow the other is on that town's Rare wares shelf for 2,500 coins. **A paid offer is never refused for good**
  (owner, 22 Dec 2026; `js/kept_offers.js` `DQ.keptOffer`, `tests/rule-breaks.cjs`): it goes straight on
  the Rare wares shelf of its town's shop (`S.shelf`) with a note in the bell (28 Dec 2026), and stays until it is bought, paid and handed over
  together; a new offer of this kind registers there. Boss estimates begin
  qualitative, with details earned through a 45-second scout or a real attempt. Unattended work causes no new
  pickpocket injury, makes no mark warier and breaks no field trap. Source work guarantees a first rare
  find by 4,000 successful actions; existing legends also have staged quest leads. Selected side stories offer two
  approaches and permanent recipes. Optional paid salvage crews credit
  up to a quarter of a restoration's timber and appear at the site. Keep ordinary unlocks, consumable use, atomic
  purchases and existing accepted quest progress consistent. Peg's letter-before-creation proposal is separate.
- **Quests**: any number of main quests may be accepted at once (owner, 6 Dec 2026; Home shows the first active one in
  story order). One Current list (ready first, then active, then new), story index with Main/Side grouping, live counts
  and same-card rewards (`docs/quest-journal.md`). **Tiers and reward types** (owner, 4 Dec 2026; `js/quest_tiers.js`,
  `tests/quest-tiers.cjs`): the 71 base quests are 16 Story, 28 Working and 27 Errands, and the nine relic quests are
  Story. Errands are quick: half the old targets, paying XP, coins and a little of their town's material
  (`D.QUEST_TOWN_MAT`). Every quest record declares its reward type (`rtype`, one of `D.QUEST_RTYPES`) and
  `python3 scripts/package-game.py` refuses to build when one is missing or does not match what the quest pays
  (`scripts/check-quest-rewards.cjs`); a new quest declares one. Reward XP names today's skills (Melee, never Attack
  or Strength). **Working quests** (`js/quest_choices.js`, `tests/quest-choices.cjs`): sixteen quests have a twist
  (`D.QUEST_TWISTS`): a second way to meet one objective (asked on acceptance; the first way counts meanwhile). **No
  choice that changes nothing** (owner, 18 and 22 Dec 2026: who gets the goods is never asked, and the other endings that were
  written for it are gone; an older save's pick is only kept in the save). **One objective in three is about people and places**
  (owner, 22 and 24 Dec 2026: "Change existing quests", "From the quest"; `js/quest_people.js` `D.QUEST_NEW`,
  `tests/quest-people.cjs`): in 34 Working and Errand quests one objective is talking to somebody (a button on the quest shows
  what they say, wherever you are, with work running behind it; some take a gift from the pack), having them round, a walk
  round a town, or a finished building. A quest already accepted keeps its old objectives (`nq`). **Eleven quests leave
  something** (`D.QUEST_LEAVES`): five a recipe, six something for sale in their town that no shop sells; the quest's card and its
  hand-in say so. Mucklefen's and Smeltham's tiered quests pay double XP, as those towns' gates ask for more. **A choice that decides a reward says so** (owner, 22 Dec 2026): Mother Silt's Ledger shows both rewards with
  their pictures and what they do before you confirm, and once the bells are home the one you turned down can be bought for
  5,000 coins (`D.LEDGER_PRICE`); no exclusive item is ever without a later way to it. A twist left alone for 60 seconds of game time picks itself: the option the player
  highlighted, else the way the hero can do, the first when there is nothing in it. **Every quest decision picks, then
  confirms** (owner, 11 Dec 2026; `js/pick_confirm.js` `UI.pickConfirm`, `tests/pick-confirm.cjs`): a twist, the choice
  of two rewards (on the quest's card), a side story's approach, a story scene's decision and a chapter's
  ending. A click only highlights (kept in memory, nothing saved); each option says what it does (the objective it
  sets, the reward it pays, or that only the story remembers it); one button names the highlighted option and commits
  it. Option ids ride on `data-pick`, never `data-b`, which marks a bound figure. The 20 mid-tier ones pay one of two rewards, coins with an item
  (`D.QUEST_PAY_ITEM`) or XP with the town's material: handing in finishes the quest at once, and the choice is made on
  the quest's card (`DQ.questPay`, paid and saved together); until it is, the quest stays on the Current list as "Choose" and lights the
  Quests menu (28 Dec 2026). No
  choice locks anything away: every reward item is made, found or sold elsewhere, and a quest finished before this rule
  is never paid again. **Story quests** (`js/quest_story.js`, `tests/quest-story.cjs`): the eight town-closing quests are
  cosy work, never a fight: finish a restoration (objective `restored`, read from the town), cook or bring a meal, have
  someone round to your hearth (objective `host`: a button on the quest's card takes the meal from the pack, saves, and
  plays a short scene). Each leaves something kept (`D.QUEST_LASTING`, read from the quest being done): two titles
  (worn as `quest:<id>`), two recipes, a Saltmere restoration done by Tolla's crew, the watch-lamp amulet, the
  companion's +1% XP trick and the last bloom on the hearth's shelf. Withy Green's closer keeps its two approaches and
  its recipe (js/muse_side_stories.js). **One story through the main line** (owner, 13 Dec 2026): the bells taken from every town run from the
  opening to Crownfall. Each boss quest of the main line ends its closing words with its bell clue (`D.QUEST_CLUES`,
  js/adventures.js): the clue follows the quest's ending, on the hand-in and
  the finished card, and the Journal keeps the whole clue (`tests/story-thread.cjs`). A new town's boss quest gets a
  clue there. **The late quests** (owner, 21 Dec 2026, polish sweep decision 28: "Highstairs 3, Hollow 4", "Town trades", "The one lit inn", "Hester, the innkeeper"; `tests/late-quests.cjs`): Highstairs' teahouse, apiary and flags (Tea for the Long Stair, The Apiary Roof, Silk for the Flags, whose cloud silk js/island_mats.js adds) and the Hollow Crown's one lit inn, kept by Hester for whoever comes next (Firewood and Soup, Rooms for the Road, The King's Ledgers, and A Lamp in Every Window, where she comes round to your hearth); tiered like the rest. **Questmaster**: all 80 tiered quests done pays the achievement's 25,000 coins, the title "Questmaster of
  Idlewick" and a cup for the hearth's shelf, and opens The Wick at Rest (three quests from Peg and Mabel, the last
  earning "Keeper of the Wick"). **Quest pictures**: `D.QUEST_PICTURES` and the reward-choice item give a quest its
  own picture, the objective rows remain the fallback, and docs/quest-pictures.md is the audit
  (`node scripts/document-quest-pictures.cjs`). Continue names and selects the next objective without starting it.
  Each objective is its name, its count and a row of pictures of the thing it asks for, with no bar (owner, 6 Dec:
  Keep it short); quests that teach or give equipment assemble it as a blueprint (`js/quest_pictures.js`). The
  selected quest's next action (Continue, or the hand-in when it is ready) sits in the strip at its top with Pin, so it
  never scrolls away; only the story and objectives scroll. Recipe objectives match the actual completion event and output; new offers need
  their direct skills and levels, except the skill the quest teaches (docs/quest-accessibility.md). Quest givers have a
  portrait of their own, placed by hand with its own head, eyes, nose, age and pose (`js/pixel_faces.js`, `tests/villager-faces.cjs`; owner, 23 Dec 2026: "Faces and houses"), and notes revealed by finishing their quests (`js/folk.js`); any new giver needs both, never one face in a new hat.
- **Story** (`js/story_data.js`, `js/story.js`): no quest or boss cutscenes (owner, 11 Dec 2026). The opening's talk
  with Peg is the only scene on the conversation screen; every other scene (main quests, boss wins, arrivals,
  restorations) is a quiet chapter in Journal → Story so far, read when the player picks it, with no decision. A boss
  win keeps its win pop-up and a hand-in its reward card; a quest's decision is made on its Quests card. The screen is
  one screen (owner, 29 Nov): portrait left, every line at once, the reply underneath, one button (or Enter) back to
  the game; Peg at the well is a storybook box (owner, 21 Dec 2026): a slate box along the bottom third with her
  portrait large on its left, her name on a slate-blue plate, no title ribbon and a gold Enter Withy Green, the well
  and the two of them in view above it (css/journal.css, end); work continues behind it; no replays on load. Decisions in `S.choices`, history in `S.seen`. **The opening** (owner, 28 Nov;
  `js/intro.js`, art in `js/opening_art.js`) is a living scene, never a slideshow, built from the game's own systems:
  Withy Green at noon with its walkers and town life and the bell rung in its belfry; night, the bell taken, the rope at
  dawn; the town emptying; the hero breathing in their lodging until Peg's letter slides under the door (seal, parchment,
  their name); the walk home side-on in a walk cycle past the signpost (hold to walk faster); Peg at the broken well in
  the conversation screen (scene `opening_home`, the plain goal and Peg putting the kettle on, no reply to pick; owner, 18 Dec 2026);
  the title and Begin. A new hero (owner, 6 Dec 2026: "a complete redraw. It should be more like a letter") plays it in
  two halves: New game runs it up to Peg's letter, which stops on the page with Back to title and Write back; the
  reply is a letter too (a folded sheet with a name blank, the hair and tunic written in, the weapon as tick boxes, the
  pack in its P.S., signed in hand, beside an oak mirror of the hero with colour swatches; Seal and send), then the
  walk home plays. The letters are one folded sheet with a broken seal (`.letter-paper`, `.lw-sheet`, shared with the
  hearth letters). It plays once for a new hero, moves on by itself (under two minutes), a click/Space/Enter hurries
  it, Skip shows after the first input (from the first frame once any hero has seen the opening on this machine, `idlewick.introSeenHere`; owner, 19 Dec 2026), Escape skips (to the letter in the first half); it grants nothing, saves nothing
  before Seal and send and records `S.seen.intro`; under calm and reduced motion each beat is one still frame. Replay from the Journal; automated browsers skip it unless
  `localStorage['idlewick.intro'] = '1'` (`tests/intro.cjs`).
- **Restoration** shows what changed (ruined and restored art, the benefit, a villager's thanks). Every restored building gives its own small effect (its `fx`; owner, 29 Nov: switched back on for every
  save) and restoring all six in a town earns the town's reward (`D.TOWN_RESTORED`, shown in the Village header). Standing is derived
  (10 per finished non-relic project), never a currency; local supplies need standing and the restored
  building. Restoration migration version 1 rules in docs/connected-systems.md.
- **Every town gate has two keys** (owner, 4 Dec 2026; `js/town_second_key.js`, `tests/town-second-key.cjs`): the next
  town opens by beating the town's boss or, slowly and peacefully, by restoring it. Once every non-relic restoration
  in a town is finished, a last stage, the grand opening, costs 15,000 coins and ordinary materials the
  town's projects use (`D.GRAND_OPENING`; needs as held / required tiles, atomic with rollback on a failed save, hold to
  confirm). It opens the next road exactly as the boss win does for travel and nothing else: no trophy, kill or boss
  quest, and the boss stays to fight, so never read "town unlocked" as "boss beaten". The last town has none. The map's
  locked-town panel shows both routes as two labelled bars (`UI.gateRoutes`: "Beat <boss>" 0 / 1, "Finish restoring
  <town>" n of N then the grand opening, with the opening's needs and button first once it is due); the Village header
  has one chip that opens it. Words about a closed road name both routes ("beat Grubnash or finish restoring
  Withy Green"). **First-armour protection**: until the hero has ever worn armour (head, body, legs or shield;
  `S.armourWorn`, set for older saves that wear some or have beaten a boss), a knock-out leaves them on 1 health and out
  of the fight with no recovery time, and says so once ("You got away with one health. Some armour would help.").
  Forecasts and simulations keep the ordinary defeat: a protected knock-out is still a lost fight.
- **Guidance**: Next step never sends a hero to train with less food than their health (`DQ.foodStep`); the Before
  <boss> checklist (armour, ability, food) is skippable, and its armour line offers a piece the hero can smith now before
  anything to buy; follow-up restorations appear after 30 minutes without a reward (10 in Mossbarrow, `Q.BEAT_GAP_TOWN`);
  regional challenges are offered at ≥ 35% forecast (`D.CHALLENGE_FORECAST`). docs/first-hour.md. **Home's step can always be
  done now** (24 Dec 2026; `workFor` and `DQ.workableRestoration` in js/journey.js, `tests/home-steps.cjs`): a shop step names one
  piece the hero can buy and opens the shop on it (`bossshop`), a quest whose last part is talking to somebody is one click (`Q.talkStep`), a restoration's step is a material they can get here, then
  one from another town, or the first task towards a skill they lack, and a building with nothing to do for it now (a level
  short, a crop growing) gives way to the next. **The forge detour**
  (owner, 20 Dec 2026, polish sweep step 3; `DQ.forgeStep` in js/journey.js, `tests/forge-detour.cjs`): from Combat 5
  on the way to Grubnash, Home steps through A Miner's Pick, Mining 2, The Cold Forge (which pays Smithing to level 3)
  and a bronze helm smithed from its five bars and worn, before more training; it ends once The Cold Forge is done and
  something is worn on the head (a dropped helm ends only the smithing part). **A taste of each new skill** (owner, 22 Dec
  2026: "Taste of new skills"; `D.TASTES`, js/skill_tastes.js, `tests/skill-tastes.cjs`): where Home would only say Train
  for Grubnash again it steps through one short first task in the next skill that can open: the farm from Combat 4
  (clear the plot, buy ten seeds, plant, harvest), ten laps of the flour sack from 5, Hettie's quest and three coifs from
  6, three animals on the hunting ground from 7. Food, gear, quests and the fight still come first, Grubnash's level
  stays, a step the hero can't pay for or a skill already tried is passed over. In Mossbarrow the same goes for "Train for Old Tusk"
  (owner, 26 Dec 2026): three batches of runes from Combat 9, ten pockets from 10, ten twists of string from 11 and the handsaw
  that opens Carpentry from 13, about three minutes in all, each gathered for in one go. Every taste has a pale Skip this, which
  puts that one away for good (`S.tasteSkip`).
- **First-visit guides and unlock moments** are on by default. A skill or feature page's first visit points
  at its key controls with two or three small arrows of a few words each (owner, 19 Dec 2026: "use arrows or something to
  point to what the player needs to know"; `TIPS` in js/onboarding.js, `S.tut.inline`): the pick, the main button and
  where its output goes, never a card on the page and never over a fight's stage, never over words or another
  control (only empty space or a picture), and never at a disabled or locked control; an arrow with no clear spot on any
  side is left out (owner, 21 Dec 2026); Combat's wait for the first fight
  (Areas, Food, Retreat). They take no clicks, wait while a pop-up or big moment is up, and any click, key or leaving
  the page puts them away for good once they've been on screen (a pop-up that hides them doesn't count); Help keeps the three picture steps and the full text (`STEPS`). **A routine unlock has one home** (owner, 18 Dec 2026, replacing 15 Dec): a new fish, rock, recipe, crop, spell,
  art or ability gets no pop-up, side card or panel: the level's toast names what opened (with no button when you are
  already on its page), the bell keeps it, and one readable "New" label in a quiet slate outline sits in the top-right of
  its row (`.unlock-new-badge`; never a yellow dot, brown or the blue of selection) until that row is explicitly selected
  by mouse or Enter, which keeps focus on it; hovering, opening the page or a selection made for you never clears it
  (owner, 18 Dec 2026, desktop polish Pass 1). While the row is out of view one quiet cue marks only the nearest closed
  tab or method list on its page, or its skill's rail row from another page; an open ancestor never carries one
  (`js/unlock_new.js`). Only things with a row to pick get one (a perk or a piece of gear has none), and only once the hero can do it: a recipe whose ingredients are still to be found, or a place not reached, waits and is marked the day it opens (owner, 27 Dec 2026). **A new skill's moment plays at once, wherever you are** (owner, 27 Dec 2026: "this should pop up straight away"): over a fight too, with no gap, waiting only for a pop-up already open. **A system inside a skill waits for its page**: on its page the
  full moment plays at once; elsewhere its skill's rail row takes a dot and the moment plays when the player next opens
  that page (`waitForPage` in js/fx.js); a system with no page (task planning) plays at once.
  Keep the bell, settings and away summary. Other major
  features keep their full moment (owner, 6 Dec
  2026: "I want new skill unlocks to be a big thing ... a large, polished animation"; `js/new_moment.js`, `DQ.UNLOCK`,
  `tests/new-moment.cjs`): the screen goes dark, the emblem drops in at 5x, a ring, sparks, turning rays and pixel
  confetti, a ribbon (New skill, New feature, Field guide), the name in big letters, one line and Try it now / Later,
  with a fanfare (`unlock_big`). A click finishes it, Escape or Later closes it. It is never dropped: one that can't show
  (a pop-up, the opening, a hidden window) waits in a queue and shows one at a time when the way
  is clear (js/fx.js). The first field-guide entry a hero ever reaches gets one too (`feature:guide-first`, once, from
  `S.seen.guideFirst`): headed "Field guide unlocked", a line on what earned it and what the guide tracks, and the
  thing's picture small beside it (owner, 18 Dec 2026); held until First Steps is handed in (`S.seen.guideFirstHeld`; owner, 18 Dec 2026). Calm and reduced motion show the end state still; seeded, never Math.random. Settings can turn
  them off. Automated browsers skip both unless `localStorage['idlewick.reveals'] = '1'`, and see the moment's end state
  at once unless `localStorage['idlewick.unlock'] = '1'`.
- **One home per question** (owner, 21 Dec 2026, polish sweep decision 24: "Fold into the Museum", "Donate one drop
  each", "Its most common own drop", "Retire the repeats", "Keep the 99s only", "Ranch, with odds in Museum"): the Field
  guide is what you have met and mastered, the Museum what you have found, Achievements feats. There is no Collection
  page (its old id opens the Museum, `js/collection.js`): a museum entry picked shows its odds and your tries in the
  side card (`UI.museumOdds`): a beast's source in the Menagerie, a boss's rare drops in the Trophy Hall, a lucky find's
  count toward the certain one in Lucky finds (the old Rare finds wing; `DQ.depthRareInfo`); a hatching egg's
  countdown is under the beasts' homes. The Hall of Creatures asks each met creature for its most likely material drop (never
  coins, containers or gear; one under 5% asks for nothing and fills on the first defeat; `DQ.hallDrop`), given from
  the pack or bank with the gold Give button, spent and saved together or not at all, once (`S.museum.gifts`, never
  in a forecast); an unmet creature stays unnamed and asks for nothing. **Achievements are feats** (owner, 26 Dec 2026:
  "Swap them for feats"; `js/feats.js`, drawings in `js/hand_feats_1.js`, `tests/feats.cjs`): a tile for each of the 22 skills at 99
  and seventeen things you do once (the old oak, the goat, the whole map, everybody's stories...), each a picture of its own, a
  silhouette until done, read from what its own system saves and paid once, so an older save is paid for what it had done. No
  counters, no I, II and III, no bars. One retired keeps its coins in a save that earned it. A new late system may bring one feat.
- **World Life** (all optional, data-driven, nothing in main progression depends on them): museum (`D.WINGS`, one
  permanent bonus per finished wing), hidden recipes (`D.SECRET_RECIPES`, never listed or sold before heard), trial
  towers (visible but locked until Combat 10, including direct fights, `D.TOWERS`, cutaway view `js/tower_cutaway.js`, nothing may require a tower), ambient audio. The Hollow Spire's top floor is the one that says it's an optional stretch and what to bring (`stretch` in
  `D.TOWERS`; owner, 25 Dec 2026).
- **Something happens to a restored town, for good** (owner, 28 Dec 2026: "I wanted them to be big world-changing events"; polled:
  "Permanent", "After full restoration", "One new thing to do", then "All five" and "Same as the first three"; `js/town_events.js`, words and numbers
  `js/town_events_data.js`, scenes `js/town_event_art.js` and `_2.js`, the page `js/town_event_ui.js`, drawings `js/hand_events_1.js` and
  `_2.js`, the whale's landing `js/scenery_events.js`,
  `tests/town-events.cjs`): about three hours of play after a town's last building, one town at a time in the map's order.
  Two signs come first, in the scene and as somebody's line in the bell; then a big moment, and the first look at the town
  plays the night through (a click finishes it, calm shows the morning). Time away moves the clock but stops ten minutes short, so
  it is always seen. No choice, no percentage. **Withy Green gets a river**: the withy eel (Fishing 28, `event` on the spot and the
  recipe keeps both unheard of until then) and its pie. **A ship runs aground at Saltmere**: a row on Exploration (20), five decks
  searched in order (20 to 60 searches), each with a story and a thing for the shelf; the hold then refills for ever. **The hill at
  Mossbarrow is a giant**: Dodd asks for 30 to 60 of something the hero can cook, pays a little over its worth in ore the hero can
  mine, sleeps three hours, and leaves keepsakes at meals 1, 4 and 8. **Mammoths thaw out at Cold
  Edge**: comb one for an animal feed on the farm's Processing tab (Farming 50) and the wool makes cloth and an armchair. **Mucklefen
  grows mushrooms the size of houses**: a tree (Woodcutting 64) with planks, a stool and a parasol of its own. **The mountain splits
  at Smeltham**: crystal to mine (74) for a charm and a lamp. **A sky whale moors at Highstairs**: a voyage with no ship in it
  (Sailing 84, `D.VOYAGE.whale`, never in `D.VOYAGES`) and a fruit for a crumble. **The old court holds a ball at the Hollow Crown**:
  its ghosts' pockets (Thieving 92). Saved in `S.events`; nothing in a forecast. Whatever an event brings carries `event: <town>` and
  is on no list, in no tooltip and promised by no level until that day (`DQ.eventShut`, `DQ.unlockNews`). A new event is shown to the
  owner as drawings first and needs its scene in four stages, two signs and a thing to do.
- **Nothing waits on a decision** (owner, 28 Dec 2026: "let's get rid of the decisions in town ... they're just another button to
  click at this point"): there are no world events, no away encounters, no Decisions waiting and no building damage. Anything that
  replaces them has to change the town you can see, and is shown to the owner as concepts first. **What they gave turns up at work**
  (`js/stray_finds.js`, `D.STRAY_FINDS`, regression T2 and T3): star shards from Mining 30 (1 in 500 an ore; the first is certain
  by 1,250 and brings the Stargazer's hood's pattern and the star itself), a stranger's map on walks, the toll board from robbers, a
  bent gate bar from bosses and mini-bosses, the mule's bell from pickpocketing and the festival ribbon from Crafting, each a small
  chance certain by its count (`S.museum.tries`), with the work, the odds and the count in the Museum. Time away counts, a forecast
  doesn't. Hunter's feast comes from roe deer and Lantern tea from baking bread. A new curio needs a row there. Older saves are paid
  back for festivals, stalls and reinforced buildings (`DQ.SAVE_REV` 9).
- **Welcome Back** opens with a two-line diary entry written from the real report (town, hour and
  weather now, the main task, the level it brought), then one list of what happened (js/welcome.js `UI.awayNews`): the notes,
  the same news folded into one line with a count, places discovered, finished studies and what the beasts gained; then the
  totals. **The biggest news is its main button** (owner, 22 Dec 2026: "Biggest news"; `UI.returnNews`): a reward to claim,
  else a building to finish, else crops or animals to collect, with a pale Carry on beside it; with none, Carry on is the
  gold one. Raw food brought home offers to cook it next, and
  after four hours or more there is sometimes a neighbour's note under the door. A new line goes in js/welcome.js or wraps
  `UI.welcomeBody`; `tests/hook-callers.cjs` fails when a wrapped hook has no caller left in the game.
- **Seasons** follow the real month (`DQ.season()`): autumn leaves, spring blossom, summer butterflies, winter snow in
  the lowland towns and seasonal touches in the hearth. Visual only; no seasonal recipes or balance without the owner.
- **Connected systems** (docs/connected-systems.md, docs/cross-skill-update.md, docs/base-game-equipment.md): shop
  tonic 30 min, one per 6 game hours. **Potions are Herbalism recipes** (owner, 25 Dec 2026: "Keep as a shortcut";
  `D.POTION_RECIPES`, js/research.js): healing draught 8, Might 20, Haste 40, Fortune 65 (three bottles of 60 min), Scholar's tonic 85,
  brewed at the bench for crops and one other thing and no coins, each selling for about what goes in it. Its Scholarship study opens a
  potion before its level and is never needed. War Brewing (Potion of Might) is Tier I research (owner, 13 Dec 2026), and Granny Bramble's errand The Stillroom Shelf pays Herbalism materials, two sunbloom among them;
  sunbloom (the Might potion's crop) grows from Farming 14, and its seeds are sold in Mossbarrow at 300 coins as well as
  Mucklefen and Smeltham at 200 (`D.TOWN_PRICE`; owner, 13 Dec 2026); moving an enchantment costs 75 coins + 5 runes per rank and takes all of
  it off the old piece (js/enchantment.js), and it is offered only onto a worn piece for the same slot that needs a higher level (owner, 21 Dec 2026, decision 30: "Same slot, better piece"; `Q.refitBetter`); each tower has its own preparation profile (`js/preparation_roles.js`); secret recipes may output
  existing items and `DQ.migrateDiscoveries` grants ones earned by mastery; plots keep a saved next crop. Purchases,
  brewing, claims and choices save atomically and roll back on a failed save; forecasts never change anything.
- **Hunting stage strips** (js/hunting_stages.js) show only real progress (fight health, the trap cycle, the running
  hunt, a capture's trust stage and running try); outcomes, lure verdicts and what a capture answer was worth appear
  after the roll, never before.
- **Building costs materials** (owner, 28 Nov; `js/build_costs.js`, `D.BUILD`): farm plots, pens, the cottage and its
  rooms take logs, planks and bars matched to tier plus about half their old coins; fittings, workshop ranks, smithy
  gear, boats and restorations already did. Needs show as named held / required tiles with a source route, a short
  build refuses with one plain sentence, the spend is atomic with rollback on a failed save, and big builds hold to
  confirm like big purchases.
- **Each stage asks for its own wood** (owner, 28 Dec 2026: "Hazel and Birch", "The wood of their stage", "Silver takes Ash"): Withy Green's
  buildings, grand opening and A Map in the Bark take hazel, never oak or birch (owner, 2 Jan 2027: "Use hazel instead"; birch grows past
  Withy Green's gate, and nothing a town asks for may: `tests/town-second-key.cjs`); Mossbarrow's market, the cottage, its garden, first
  fireplace, larder and feeding trough and the Timber cottage take birch, the first two bought farm plots hazel and Saltmere's jetty palm.
  Iron tools take oak, silver ash, steel willow. Regular logs are for the well, the inn, first tools, bows, planks, fuel and small early
  jobs. A tree never pays less XP than one that opens before it, wild flax included (`tests/unique-levels.cjs`).
- **The cottage: Fittings and Decor** (owner, 4 Dec 2026; `js/data2.js` `D.ROOMS`, `js/decor.js`, `tests/decor.cjs`):
  decorating is two things and the page says which. **Fittings** are the seven rooms' three tiered pieces each, every
  one a permanent stat bonus, called fittings wherever the player reads about them (never furniture); their coins
  total 41,100 at tier 1, 140,000 at tier 2 and 650,000 at tier 3 (831,100 in all), and no tier-3 fitting asks for
  mithril or ember cores. A change to one price keeps the totals. **Decor** is only for looks: no stat, XP or unlock,
  never an inventory item. Each room has six spots, three on the shelf and three on the floor (`D.DECOR_SLOTS`, one
  table in room-picture pixels beside the fittings' places `D.DECOR_FIT`; no box touches another), and the catalogue
  (`D.DECOR_LIST`, 51 pieces with the four an event brings: 42 sold, six themed to each room, 250 to 5,000 coins, and nine only a carpenter can make;
  a name and one dry line each; the 34 supper keepsakes, and what the ship and the giant leave, join it once they are yours and are never sold) goes in any spot of any built room and in the two spots of a town house. Fifteen of them can be made at Carpentry's bench
  (`D.FURNITURE`, once each; made or bought, it is the same piece). A piece is bought once, spent and saved together or not at all, then placed, moved, swapped
  and taken down for nothing; a piece stands in at most one spot. Each piece is its own 16 × 16 drawing in the
  fittings' painter and palette (`A.decorUrl`), no two alike; the room is a 144 × 48 side-on picture
  (`A.decorRoomUrl`) shown at a whole-number scale (6×, 4× on short or narrow windows; on the Fittings tab 4×, and left
  out on short windows so the fittings' buttons stay on screen). A spot is a real button with a name ("Shelf, left:
  Mantel clock") and the scene glow; picking one opens the Decor tab, where visible cards (Empty first, then owned
  pieces, then the rest with their prices) fill it; the catalogue is the only part that scrolls and the trophy wall
  waits on the Fittings tab. Before the cottage is bought its page is the buy card beside every room it can grow (owner, 21 Dec 2026): the room's drawn picture at 2×, what adding it costs and each fitting's first bonus, only that list scrolling; Buy is gold only when it will buy, the first thing missing on a line above it. Saved in `S.decor` ({ owned, rooms: { roomId: [id or null × 6] } }); the save check drops
  unknown ids and second copies. Nothing in a forecast or simulation. The Home hearth room is a separate picture and
  takes no decor. A new piece needs its drawing and a line; a new room needs six spots and a room picture.
- **The barber** (owner, 13 Dec 2026; `js/barber.js`, the cuts in `js/pixel_hero_fine.js` `CUTS`, `tests/barber.cjs`):
  a Barber category in the shop of the town you stand in. Every barber offers the seven starting cuts, free, and its
  town's own cut (`D.BARBER_CUTS`: one a town, 300 coins in Withy Green rising to 4,000 at the Hollow Crown); each town
  also sells one dye (`D.HAIR_DYES`, colours in `D.LOOKS.dyes`, each with its ramp in `A.HAIR`) beside the five
  starting colours. A cut or dye is bought once in its town, spent and saved together or not at all (big spends hold to
  confirm), then free to switch to at any barber. Other towns' cuts and dyes are cards naming their town; a town not
  reached yet shows a silhouette and ???. Picking a card only previews it on the mirror (the hero bareheaded, front and
  side at 2x); the one action buys or applies it. The cut is `S.look.style`, the colour `S.look.hair`; owned town cuts
  and dyes are `S.barber` ({ cuts, dyes }); the save check drops unknown ids and counts what the hero already wears as
  owned. The figure, skin, face and tunic stay as created. Looks only: no stat, XP or unlock, nothing in a forecast or
  simulation. A new cut is drawn for every figure, front and side, in `CUTS`; a new dye needs a colour in `D.LOOKS.dyes`.
- **The tailor** (owner, 13 Dec 2026, polled: "tunics, cloaks and hats" and "a switch to show clothes over armour";
  `js/wardrobe.js`, the pieces in `js/pixel_hero_fine.js` `CLOTHES`, `tests/wardrobe.cjs`): a Tailor category in the
  shop beside the Barber. Each town's tailor sells a hat, a tunic and a cloak in the town's own character (`D.WARDROBE`,
  24 pieces in map order, 200 coins in Withy Green rising to 4,000 at the Hollow Crown); a piece from a town not reached
  yet is not shown. A piece is bought once in its town, spent and saved together or not at all (big spends hold to
  confirm), then worn, swapped or taken off for nothing at any tailor; never a backpack item. Worn is `S.look.wear`
  ({ hat, tunic, cloak }), owned `S.wardrobe.owned`; the save check drops unknown ids and counts a worn piece as owned.
  The switch Show clothes over armour (`settings.clothesOver`, on the Tailor page) is off by default: armour shows as
  before, a hat shows only with no helm and a tunic only with no body armour; on, they always show. A cloak always
  shows, in place of the skill cape (`heroOpts` in js/pixel_runtime.js decides). Each piece is its own drawing in the
  hero's style, front and side, in every pose (portrait, work rig and postures, fight stage, walk, house); a tunic's
  sleeves dress the rig's arms, a cloak hangs behind the body and swings with the stride, a hat presses the hair under
  it (`press`) and tucks a tall cut (bun, topknot, crown braid, flame crest), as helms and hoods now do. The paper doll's
  slots are unchanged. Looks only: no stat, XP or unlock, nothing in a forecast or simulation. A new piece needs its
  drawing in `CLOTHES` (both views), a row in `D.WARDROBE` and, for a hat, its press rows.
- **Town houses** (owner, 13 Dec 2026: "Buy, then collect rent"; `js/houses.js`, `D.HOUSES`, `tests/houses.cjs`): one
  house for sale in each town, only in a town you have reached, bought with coins and logs, planks and bars matched to
  the town's tier (needs as held / required tiles with a source route, spent and saved together or not at all, held to
  confirm when big). Later towns cost more and pay more; each pays back its coins in 30 hours of rent (6,000 coins for
  200 an hour at Withy Green to 210,000 for 7,000 at the Hollow). Rent comes into the house's strongbox every whole hour
  of game time (`S.gameTime`, so time away counts by the offline rules), at most 24 hours; one click collects it and the
  coins fly to the purse. Saved in `S.houses` ({ townId: { at, last } }; rent worked out from elapsed game time, never
  negative; unknown towns dropped on load); never in a forecast or simulation (`sim-economy.cjs --houses` counts them
  on request). The town scene keeps one plot for it in the middle row (`A.housePlot`, clear of sites, streets, lanes, the
  square and the bell): boarded with a sign on a post while for sale, lit with your own small sign once bought
  (`extras.house`, in the scene's cache key); its hotspot opens the house's card on the Town page's Houses tab: the
  town's own 144 × 48 side-on interior at a whole-number scale with the hero at their real size and the strongbox
  showing how full it is, the rent an hour and Collect, or the price, needs and Buy. **Each house has a purpose** (owner,
  24 Dec 2026: "Any house can switch purpose"; `js/house_use.js`, `D.HOUSE_USE`, `tests/house-use.cjs`), changed for nothing
  whenever you like, the strongbox settled first. **Strongroom**, the default: the full rent, collected as above. **Guest
  room**: half the rent, straight to the purse, and somebody you have met (`Q.lodgerChoices`; one house each) moves in: they sit
  at their table in the room, walk that town instead of their own, and write about every 6 hours of game time with a small parcel
  from their trade (`D.LODGER_TRADE`: Mabel cooked food, Old Brannoc ore, Ilsa fish), which waits with nothing to collect in time.
  **Workshop**: half the rent to the purse, a bench for one of 16 skills in the room and a list of up to six jobs for it, each
  with how long, started in one click there or from the skill's page (`Q.workStart`; the queue runs it, and Go round again
  repeats it). Every house also has two decor spots (the right one gives way to a strongroom's safe) and one place on the
  wall for a trophy, a keepsake or anything you've found (js/on_show.js, above), which then leaves the hearth: one thing, one place. Welcome Back says when rent is
  waiting; the Town menu shows a dot only when a strongbox is full. **Each house takes three upgrades** (owner, 21 Dec
  2026, polish sweep decision 23: "House upgrades", "Small bonuses + visible"; `D.HOUSE_UPS`), bought in order for 1,
  1.2 and 1.5 times the house's coins and materials: each adds half the base rent and 8 hours to the strongbox (24, 32,
  40, 48), paying back in about 60, 72 and 90 hours, and shows in the room (a rug, a picture over the hero, a hanging
  lamp; each town names its three). The rent waiting is paid at the old rate first, then the upgrade is spent and
  saved together or not at all (`S.houses[town].up`, clamped 0 to 3 on load). **Safes** (owner, 21 Dec 2026, polish sweep decision 27: "Blueprints for house safes"; `js/house_safes.js`, `tests/house-safes.cjs`): the first opening of each town's heist keeps that town's safe blueprint (a kept thing, `S.safes.bp`; a lock opened before the rule gives it on load); fitted from the house card it is spent and the strongbox holds 12 more hours (`S.safes.fit`), with the safe beside the strongbox in the room; the heist's detail says what its first opening keeps.
- **Town improvements** (owner, 21 Dec 2026, polish sweep decision 23: "Town improvements", "5 kinds, each town's
  style", "Dress what's there", "Town projects page"; `js/town_improve.js`, art in `js/town_imp_art.js`,
  `tests/town-improve.cjs`): once every building in a town is restored, a row under its scene on Town projects offers
  five improvements, each named for the town (`D.TOWN_IMPROVE`): new paving on its streets (fresh planks at Mucklefen),
  more lamps between its own, a fountain or well, flower boxes or banners on its lit homes and a roof over its market.
  Each is bought once for coins (10,000 to 70,000 at Withy Green, times the town's step to 18 at the Hollow Crown, about
  10.3M in all) and its house's materials (from Saltmere on the fountain also takes storm glass and the market roof cloud silk, two rising to five at the Hollow Crown), spent and saved together or not at all (big ones hold to confirm), and gives
  1% to whatever the town is known for (below; owner, 24 Dec 2026, in place of the +1% XP they gave while you stood there). They dress what is already there: nothing in a town's plan moves; the fountain and the
  roof stand where `D.TOWN_IMPROVE.at` puts them, clear of the sites, the house plot, the landmark and the bell, and a
  roof over empty ground gets a trestle and crates. Saved in `S.townImp` ({ townId: [kind] }; unknown towns and kinds
  dropped on load); nothing in a forecast or simulation; the scene's cache key carries `extras.imp`.
- **What a town is known for** (owner, 24 Dec 2026: "They build the speciality", "Free, but it lasts a day"; `js/town_spec.js`,
  `D.TOWN_SPEC`, art in `js/town_spec_art.js`, `tests/town-spec.cjs`): a fully restored town is one of three things, chosen on
  Town projects for nothing and kept at least a day. **Market town**: its shop is always at market-day prices, 10% off and 10%
  more for sales (the better of that and a real market day, never both; plain prices in forecasts and time away). **Craft
  town**: every order on the Notice board pays 5% more coins, craft towns adding up. **Festival town**: on its own weekday
  every skill earns 5% more XP wherever the hero is, time away included; the best festival of the day counts. Each improvement adds 1% (15%, 10% and 10% at most). Saves from before the rule with improvements start as festival towns that can change at once.
  Saved in `S.townSpec` ({ town: { id, at } }). The scene is dressed for it (`extras.spec`, in its cache key): a new town needs
  its three dressings and a day.
- **Suppers** (owner, 24 Dec 2026: "Three stories, then a keepsake"; `js/suppers.js`, `js/supper_data.js`, keepsakes drawn in
  `js/hand_keepsakes_1.js` and `_2.js`, `tests/suppers.cjs`): on People, anybody you have met can be had round once you hold two
  plates of the dish they'd like (`D.SUPPERS`: three dishes each, easier first, all cooked without a quest). They sit at your
  table and tell the next of their three stories; the third brings a keepsake, a piece of decor nobody sells
  (`D.KEEPSAKES`) that stands in the cottage or a town house. One supper an hour of game time; Rook comes once six towns'
  warrants are served. No friendship meter, no bonus; stories heard can be read again. Saved in `S.suppers`. A new person needs
  three dishes, three stories, a keepsake with its drawing and a line for the lodger's card.
- **Workers** take finite jobs through `DQ.assign` (`js/worker_jobs.js`); wages only for time worked; output never spent
  automatically.
- **Carved signs** (owner, 4 Dec; `js/carved_signs.js`, `tests/carved-signs.cjs`): on Carpentry's Joinery tab, Carve a
  sign opens a sheet: pick a restored building, one of the motifs that suit it (`DQ.signMotifsFor`, the star always
  among them) and carve for two planks. The sign hangs on the building in the town scene (`extras.signs`); carving again
  replaces it. Appearance only: no XP, bonus or unlock. Saved in
  `S.signs`, spent and saved together.
- **Made to order** (owner, 22 and 25 Dec 2026: "A named piece on show", "Pick one of three"; `js/commissions.js`,
  `js/commission_data.js`, drawings in `js/hand_showpieces_1.js` to `_3.js` and `js/hand_dress_2.js`, where each stands
  `js/commission_art.js`, `tests/making-skills.cjs`, `tests/making-skills-ui.cjs`): a tab along the top of Cooking,
  Smithing and Crafting, locked with its level until 60 (owner, 28 Dec 2026). At 60, 75 and 90 somebody asks for a one-off piece for their town; the hero picks one of three designs and
  makes it once, and it stands in that town's scene with their name on it (`extras.made`, in the scene's cache key). The first piece pays
  coins and 15% of that level. They keep the pattern: a dish to cook from then on, a piece of decor or something to wear, none of it any
  stronger than what they could make already. The other two can be made whenever they like, and which is on show changes for nothing.
  The costs are what asks for by-products (fish oil, resin, sap, ore dust, sinew), so each stays in at least one. Saved in `S.made`
  ({ id: { d: [designs], up } }), spent and saved together, nothing in a forecast. A new piece needs three designs drawn for the card, the
  scene and (worn) the hero, and lines for the ask and the thanks.
- **Your flask** (owner, 25 Dec 2026: "A flask you sip from"; `js/flask.js`, `js/hand_flask_1.js`, same tests): from Herbalism 45, two
  necks, three from 75, each filled from one kind of brew. The hero sips it at a job the brew helps with, live or away: half as strong as
  a bottle drunk by hand and twice as long. It stops when the bottles run out and never brews or buys; a bottle drunk by hand goes first;
  healing draughts stay out of it. Saved in `S.flask`; a forecast shows it and uses nothing. A new brew with a new kind of help gets a
  line in `HELP` there.
- **Joinery** (owner, 22 and 24 Dec 2026; `js/joinery_data.js`, `js/joinery.js`, art in `js/hand_joinery_1.js` and `_2.js`,
  `tests/joinery.cjs`): Carpentry has two tabs, Bench and Joinery. Each of the 48 restored buildings takes one piece of
  joinery from three (`D.JOINERY`): carved gateposts make its own bonus 1.4 times as strong, the other two swap it for a
  different one (24 kinds, each offered at four buildings; XP +5%, gathering, coins and the like; never damage taken, food or
  damage). It takes the town's planks (8 to 14, normal at level 4 up to elder at 90) once and pays XP once; from then the piece
  goes up, comes down and swaps for nothing. Nothing on a building that is ruined. It stands beside its building in
  the town scene in the town's wood (`extras.join`, in the scene's cache key). A building's bonus is read through
  `DQ.projectFx(id)` and its words through `DQ.projectGain(id)`, never from `D.PROJECTS` directly. Saved in `S.joinery`
  ({ id: { up, made } }), spent and saved together, nothing in a forecast. A new piece needs its drawing, a line and a bonus that
  repeats nothing its buildings already do. Wraithbark planks are sawn at 92.
- **Books to write** (owner, 24 Dec 2026: "A new way to do something"; `js/treatises.js`, `tests/treatises.cjs`): Field notes pay by
  Scholarship level (`DQ.noteXp`) and, once started, fill any free slot until stopped (`S.research.notes`), so 99 is about 195 hours.
  From 40 the hero writes 23 books (`D.TREATISES`), eight hours of one slot each: a town (its local supplies from any shop), a
  family of creatures (say which ordinary drop you're after when tracking: twice as often, the others half; `S.after`), a material
  (a recipe, or melting smithed gear to bars) and at 99 one about yourself. Each stands on the bookshelf at Home and lets the hero
  do one new thing; a new book does too, never a percentage.
- **Element shards** (owner, 24 Dec 2026: "Make element shards", "Magic around the house"; `js/attune_data.js`, `js/attune.js`,
  `js/house_magic.js`, `tests/attune.cjs`): Enchanting opens on Shards & gems, its idle work from level 1 (fire, frost at 4, storm at
  13, aether at 17). Five shards put an element on a weapon (two at once from 62): its hits also count as that element for a weak
  spot, at the bonus any weak spot gives and never more, and are never resisted for it. It shows on the weapon in the hero's hand
  and on the foe card, stays through every handle and finish (`S.attune`, by the plain weapon's id), and is changed for five more.
  From 22 to 46 the bench enchants five things for the hearth, once each: looks only.
- **Seven more legends** (owner, 4 Dec 2026: "Add seven, Muse's numbers"; `js/legends_seven.js`,
  `tests/legends-seven.cjs`): Scholarship, Beastmastery, Melee, Ranged, Magic and Athleticism each hide a legendary
  find, and Defence and Health share the old fighter's. From level 80 every finished action (a study, a session or
  capture try, a lap, a win with that kind of weapon; any win for the old fighter's) is a 1 in 2,000 chance, and the
  count shown on the skill's page guarantees it by 2,500. No method, weather or lead quest. Each is a `D.DEPTH_RARE`
  legend: its own art, found once, taken by the museum's Lucky finds wing. Never in a forecast.
- **Exploration fills in a map** (owner, 24 Dec 2026: "A map you fill in", "Help the towns beside it", "Three long walks";
  `js/chart_data.js` `D.CHART`, `js/charts.js`, `js/ruins.js`, `js/chart_page.js`, `css/chart.css`, drawings in
  `js/hand_landmarks_1.js` and `_2.js`; `tests/charts.cjs`, `tests/staged-ruins.cjs`): the list has one row a town (its chart
  first, then its walks) and three long walks. A town's walks look for one of three places, whichever is chosen (picking
  starts nothing), and go on to the next by themselves: a quicker way (walks there take a quarter less time), something else to
  carry (then either of the two goods comes home) and an old ruin. Each find pays five walks' XP and is drawn on that town's
  piece of the map beside the scene and on the world map. **Ruins** are rebuilt once from Exploration 10 for planks, bars and
  coins (big ones hold to confirm) and help two towns; the use is changed for nothing: a lookout (rare finds half as often
  again), a garden (a few of its crop straight into the bank every hour, nothing to collect) or a market stall (walks take no
  bread). **Long walks**: the coast path at 70, the mountain pass at 80 and the high road at 90 go through two or three towns,
  bring home what each town's walks do, show the hero moving along them on both maps and hide one great landmark each, which
  leaves a keepsake for the decor shelf. They pay an hour what the best town walk with its quicker way does, so 99 takes as long
  as it did (107 hours against 104, `scripts/sim-skill-hours.cjs`). At 99 the hero's name is on the map and every ruin does
  more. Methods stay (Standard, Digs at 30, Hidden paths at 50); weather and hours matter only to the legend; the small perks
  are one steady line. A town not reached yet is ??? on its row as on the map; the long walks keep their names, as something
  to work towards. Saved in `S.chart`; nothing in a forecast. A new town needs its three places, a crop, a cost, their
  drawings and a spot for each on the map, clear of the towns and the names.
- **Mastery guilds** (`js/mastery_guilds.js`, owner, 21 Dec 2026; docs/guilds-99.md, `tests/mastery-guilds.cjs`): 21 optional
  guilds, two quests each, invited at the skill's 99. Joining asks for the skill's best content, the specialist trial for
  one of its late systems used for real (prize catches, fish pots, the grove's old oak and your own mine, the last vault,
  hybrids and livestock lines, masterworks, the top trial ranks, orders, captures, drills, par laps, boss specials),
  each two hours at most at 99 with the best tools (`scripts/sim-guilds.cjs`,
  `tests/guild-sizing.cjs`). A joining quest counts everything the hero has already done, shown before it is accepted
  (owner, 22 Dec 2026: "All of it, to join"; `DQ.guildPrior`, from the save's own records); the specialist trial counts from
  when it is taken. Each guild has a line of its own (`ABOUT`). A few objectives are
  things to have (a matched ring and amulet, a galleon, a full bond, a second companion). Defence and Health share the
  Old fighter's guild (Warden Ignis, invited at both 99); Athleticism's is Coach Marro's in Cold Edge. Titles already
  earned are kept (Health's included); a guild quest begun on older tasks keeps a ready claim and otherwise starts
  again on the new ones. Never reset earned ranks.
- **Places of your own** (owner, 25 Dec 2026: "Set a plan, it runs", "Your lure steers it"; `js/standing.js` what they share,
  `css/standing.css`, drawings in `js/hand_grove_1.js`, `js/hand_mine_1.js`, `js/hand_pots_1.js`, `js/hand_herd_1.js` and
  `js/hand_yard_1.js`; `tests/gathering-places.cjs`, `tests/gathering-places-ui.cjs`): a gathering skill's second tab is a place
  painted across the page, with each thing in it a button under its sign, and beside it the picked one's plan. A plan keeps going,
  away too, until it's changed; nothing in a forecast; none of it gives XP except the pots' half. Work is counted in the job's own
  time (`ST.work`), so a better tool moves it on faster. **The grove** (`js/grove.js`, Woodcutting 50, `S.grove`): three places, five at
  65, six at 80, round a very old oak. Each tree is felled (40 logs), coppiced (10 logs and 8 poles, three times as often) or left
  standing (its neighbours grow half as fast again, and birds nest in it), and you can say what goes in next. From 80 the oak itself:
  a long job, a haul, an heirloom the first time and a slightly bigger one behind it. **The mine** (`js/mine.js`, Mining 50,
  `S.mine`): every rock digs it, three floors at 50, six at 65, eight at 80, then a seam that gives a haul each time. A floor is a cart
  track (one more ore in sixty), a side tunnel (a second ore of your choosing) or lamps (gems); changing one costs planks and bars.
  **The pots** (`js/fish_pots.js`, Fishing 30, `S.depth.pots`): three, each in the shallows, the weed beds (60) or deep water (85); a
  fish a minute up to 120, 240 or 480, the best three you can catch there, half the XP, one button to empty them. **Your round**
  (`js/thief_round.js`, Thieving 40, `S.thief`): each mark has one meter, wariness, which wears off in under a minute; three marks (four at
  60, five at 80) take turns, the hero moving on when one gets wary, and none of them pays less than four fifths of the richest.
  **The herd** (`js/herd.js`, Hunting 50, `S.herd`): it goes between the three furthest towns you can set field traps in, on after about sixty
  catches and never by the clock; that town's traps bring back twice as much; sweet lures send it to the next town, strong-smelling
  ones to the other; Follow it with traps goes along. (With more towns, following it paid less than staying put.) **Two young**
  (`js/farm_young.js`, Farming 60): one keeps its mother's trait and stays unless you swap it, until the next pair; each trait is a breed
  of its own in shape and coat (`Q.coatId`, `js/hand_yard_1.js`), the same in the yard, the panel and the pasture. A new place joins the wrapper in js/standing.js, with a
  painting, a rule file that needs no browser and rows in both tests.
- **Skill depth** (owner, 29 Nov; `js/depth.js`, docs/skill-depth.md): each skill has its own depth: what it opens as it
  grows (`D.DEPTH`, internal data; each step is a real layer or something the game already unlocks then, `have`, checked against
  `D.UNL`), as many steps as there are real things and never padded to a round number (owner, 25 Dec 2026). The perk reference shows
  them as milestones, with a gold edge on the skill's own decisions. Individual reward gates stay in D.DEPTH_REWARDS. Each mechanic appears on its
  page once it opens, with no placeholders for later ones, and is announced like any unlock through a stat line in
  `D.UNL` (level-up note, "Next at level N"). The mechanics: **two ways of working beside Standard** (owner, 25 Dec 2026: 48 became
  28; `D.DEPTH_METHODS`, `D.DEPTH_WAY`, saved in `S.depth.method`): in each of the fourteen gathering and making skills one gives 20%
  more of what the work gives (10% at a bench) and one turns up rare finds (a bench: its perfect piece) twice as often; both earn 10%
  less XP, so Standard is always the quickest to level, and neither touches speed or the double chance. The spot's own weather or hour
  matters to its legend and nothing else (`DQ.townWeather`, `DQ.townLight`; seasons stay visual). At 99 rare finds and the legend turn up
  twice as often wherever you work (`finds99`, in place of a spot of your own). The heaviest fish and crop of a kind is on its field
  guide page. Bounties from met townsfolk for Melee, Ranged and Magic (atomic; a swap every 5 minutes of play, the row
  saying so while it counts down; handled on the Notice board's Wanted tab, each style's page keeping one line in its header beside its seal; no Bounties tab), counting
  only wins with that style's weapon (`S.styleWins`); legends; by-products with recipes. Every gathering spot, hunting
  animal, crop, voyage and survey hides a rare curio (`D.DEPTH_RARE`, about 1 in 2,000) with its own art, donated to
  the museum's Lucky finds wing. **Field charts** (owner, 21 Dec 2026, polish sweep decision 27: "Charts raise curio odds", "After 300 observations there"; `D.CHART_ODDS`, `DQ.chartOn`, `tests/chart-odds.cjs`): once a town's observations reach 300, every spot's rare curio in that town turns up twice as often, the guarantee unchanged; the Observations detail shows "Chart: n / 300", then "Chart: rare finds ×2". A skill's legend is a 1 in 2,000 chance per try and certain within 2,500 (`D.DEPTH_LEGEND_CHANCE`,
  `D.DEPTH_LEGEND_GUARANTEE`; the count shows on its chip). Every legend, old and new, has an entry in the Museum's Lucky finds wing
  (??? until found, its count while open, its level before that) and Welcome Back says what time away did to a count
  (`DQ.depthLegendList`, `tests/legend-list.cjs`). Each skill's additions are its own (owner: "every skill's new additions to feel unique
  to the skill"): the craft's names, pictures and words, and mechanics of its own where the design calls for them
  (catches weighed, wary marks, soil and compost per plot, seasoning). Stage 2 builds each
  skill's own systems in batches (owner, 30 Nov: about five skills a batch, each tested, merged and published on its
  own) behind the steps that already name them (a step's `sys`, `DQ.depthSys`; a step is reworded only to say what it
  now does). **Systems open one at a time** (owner, 13 Dec 2026, review C7; `js/depth_stages.js`, `tests/depth-stages.cjs`):
  a skill's systems (its `sys` and signature steps, `D.DEPTH_SYSTEMS`) keep their levels, but each opens only once the
  one before it in that skill has been used once for real (`S.depth.used[id]`: a catch with bait, a pot set, a compost,
  a lift, herb seasoning picked, a shared-heat batch...; never in a forecast, and time away counts only what ran).
  One whose level is reached while the one before is unused is "next up": not usable, named under the open one's guide
  with what to do. An open, unused system shows a short first-use guide on its page (a met giver's face, one line in
  their voice, a recipe button where there is one), and the level-up or first use that opens it is its unlock moment
  with the same line. Older saves are seeded so nothing open closes. Batch 1 (`js/depth_gather.js`): the bait each fish prefers (Fishing 10; learned
  after the catch, ♥ ✗ ?; the Bait dropdown sets it for that fish and it stays set, away too: one bait, none, or Try them all,
  which works through them until it finds the favourite); coppice poles (Woodcutting 30); cross-bred crops (Farming 50, three
  hybrids with art, growth stages and a Cooking use, never named before found) and livestock lines (60, generations and
  an inherited trait; below). New items have art and a use (`D.DEPTH_USES`). Nothing runs in forecasts; time away uses game
  time (`tests/depth.cjs`, `tests/depth-2a.cjs`).

## 6. Tests to know

The runner covers everything; these are the ones to read when you touch an area. Engine and saves:
`tests/regression.cjs`, `restock` (Node only), `script-removal` (each non-core script left out in turn; Node only) and `action-names` (one owner per button action), `hook-callers` and `dead-ends` (no hook, button, action or page left behind; Node only). Docs: `skill-depth-doc`. Layout and rules: `ui-fit`, `type-scale`, `ui-current`, `ui-rules`, `shape-rule`, `hearthside-ui`,
`card-packing-ui`, `catalogue-cards-ui`, `menu-density-ui`, `scripts/audit-overflow.cjs`, `scripts/audit-wrap.cjs` (labels on two lines, pages and pop-ups), `scripts/audit-shadows.cjs` (shadows cut off). Art: `hand-art` (every picture drawn by hand, front and side one animal, none twice), `art-pixel`, `creature-polish-2` (small animals), `creature-polish-4` (the towns' people), `villager-faces`, `drill-art`. Pages: `markup-balance` (every page's tags close, six heroes). Systems:
`connected-systems`, `crosslinks`, `quest-progression`, `beastmastery`, `beast-capture`, `hunt-stalk`, `creature-roster`,
`world-life`, `story`, `combat-arts`, `base-gear`, `unique-levels`, `choice-order`, `real-scale`,
`offline-ceiling`, `live-notes`, `music`, `motion-clock`, `page-memory` (a page you left is let go), `hearth-life`, `ui-feel`, `polish-sound`, `polish-weight`, `polish-poke`, `polish-travel`, `polish-life`, `polish-mood`, `polish-remember`, `hearth-overlap`, `polish-purity`, `polish-frame`, `polish-peaks`, `polish-calm`, `depth`, `depth-2a`, `work-progress`, `hearth-walk`, `guide-portrait`, `skill-realism`, `combat-motion`, `backdrop-live`, `athletics`, `combat-board`,
`combat-trials`, `combat-journal`, `new-moment`, `first-steps-gifts`, `ladder-stories`, `chart-odds`, `house-safes`, `island-mats`, `finish-step`, `late-quests`, `beast-drills`, `lucky-extra`, `depth-stages`, `legends-seven`, `item-rarity`, `weapon-layers`, `carved-signs`, `quest-tiers`, `quest-choices`, `quest-story`, `story-thread`, `market-day`, `town-second-key`, `fine-scale`, `town-plans`, `decor`, `barber`, `wardrobe`, `legend-list`, `kills-bell`, `wanted`, `notice-board`, `bell-raids`, `weapon-kinds`, `thieving-jobs`, `houses`, `item-lines`, `skill-lines`, `town-lines`, `ability-lines`, `quest-talk`. The 16 Dec 2026 interface work: `control-language`, `quest-combat-controls`, `illustrated-tracker`,
`look-match`, `fight-tray`, `tidy-pages`, `boss-entry`, `boss-density`, `unlock-new`, `unlock-routing`, `unlock-destinations`, `farm-crafting-polish`,
`study-ranch-polish`, `visual-rollout`. The second polish sweep (22 Dec 2026): `fight-tray`, `tidy-pages`, `skill-tastes`, `late-goals`, and from the 26 Dec review `bell-tag`, `clean-edges`. The programme (docs/programme-2026-12-22.md): `save-safety`, `save-file`, `rule-breaks`, `home-steps`, `boss-meals`, `action-gold` (runs `scripts/audit-colours.cjs`), `hook-callers`, `small-faults`, `late-prices`, `swim-fish`, `style-cost`, `gathering-places`, `gathering-places-ui`, `making-skills`, `making-skills-ui`, `training-skills`, `training-skills-ui`, `sailing-beasts`, `beast-homes-ui`, `treatises`, `attune`, `joinery`, `house-use`, `town-spec`, `suppers`, `charts`, `staged-ruins` (Exploration's page), `quest-people`, `orders`, `on-show`, `show-letters`, `feats`, `choice-keys`, `shop-can-buy`, `small-windows`, `everyday-screens`, `name-the-thing` (Node only), `town-events` (Node only), `steady-clicks` (`PART=1/6` runs a sixth). `ls tests` is the full list.
