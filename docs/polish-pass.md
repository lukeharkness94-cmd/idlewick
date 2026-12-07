# Polish pass

You are adding the small, finished details that make a game feel hand-made and high-quality: things that answer the player, a world that lives while nobody touches it, and sound that sits under it all. The game's rules stay exactly as they are. Everything you add is **cosmetic**: it reads the game and never changes it.

Work through the steps in order. The reference after them is what every detail you build must obey.

## Steps

### 1. Survey the game

Play it, or read through its main loop, and write down two lists:

- **Moments.** Every verb and event the player meets: buying, selling, crafting, levelling up, opening a message, failing, a day or turn ending, a new area, an upgrade, a rare find. Note how each is answered today (often: a number changes).
- **Rests.** Every screen where the player looks without acting: menus, maps, waiting for a turn, reading.

Done when both lists cover every screen and every action the player can take.

### 2. Propose stages, and ask

From the lists, propose details in 6–10 **stages**, each a theme with a few related ideas (for example: the world at rest, characters, the core transaction, crafting, inventory, the passing of time, messages and the map, progress made visible, things to poke, sound). Order them by feel gained per hour of work. Each idea names the moment it answers.

Then ask the user, with the interactive question tool:
- whether any of it should affect gameplay (default: cosmetic only)
- whether particles are allowed (default: inside the game world's pictures only, never on the interface)
- how to deliver: merge each stage as it is done, or one branch at the end
- whether to pause for their test after each stage

Done when the user has chosen the stages and answered these.

### 3. Build each stage

For each stage, in this order:

1. **Timings first.** Write one small table of the stage's timings in seconds (when the drawer opens, when the coin lands, when the sound plays). The picture and the sound both read from it, so they stay together.
2. **Decisions in pure functions.** Anything that decides what is shown or heard is a pure function with unit tests: what a character may wear, where the pet is at a given time, how loud the rain is at this hour, which notes the music plays. Keep the drawing and audio plumbing thin.
3. **Draw and wire.** Hook it to the moment it answers, after the game has already changed.
4. **Check it** (step 4).
5. **Record the rule.** Add a line or two to the project's agent instructions saying how this kind of detail works, so later work keeps it.
6. **Deliver.** Commit with a plain message, merge if that was agreed, and give the user a short checklist: what to do and what they should see and hear.

Done for a stage when its checks pass, its screenshots have been looked at, its rules are recorded, and the checklist is written.

### 4. Check like a sceptic

For every detail, prove these with automated checks where the platform allows, and by looking at real screenshots:

- **It answers.** The effect starts when it should and finishes cleanly.
- **The game is untouched.** The full game state and its random number generator are identical before and after the effect plays.
- **Nothing waits.** The action takes effect at once; a second click mid-effect works; a click or key finishes the effect.
- **Reduced Motion.** With it on, the end state stands complete and nothing moves.
- **Every screen.** It fits and stays sharp at common sizes and densities, from phone to ultrawide, including high-density (Retina) displays.
- **Smooth.** It runs at the display's rate up to 120 frames a second. Measure the time a frame costs before and after the stage.
- **Sound.** It plays in time with the picture. Where nobody can listen, measure the output level: audible, and peaks below −1 dBFS.

Report what was checked and where. Keep checks run in your environment separate from checks that need the user's own devices, and say plainly what remains unverified: by ear, by feel, on real hardware.

## Reference

### Staged, never delayed
The game changes the instant the player acts; the picture then catches up. A sale is recorded on the click, and only then does the drawer open and the coins land. Buttons are never held back for an animation, and every effect can be hurried by a click. Facts revealed by an effect may appear as it reveals them; the controls never wait.

### Every action answered
Each moment gets a picture and a sound that belong to it, timed from one table. **Weight** scales with significance: a bigger sale gives more coins and a deeper clunk, a rarer find a longer chime and more light. Most answers last about a quarter of a second to a second and a half; the big ones (a new season, a new chapter) get a short title moment that takes no clicks.

### Things show where they go
Objects keep their identity on screen. Something that moves between lists glides there; something bought travels to where it is stored; a value that changes turns over or counts up from its old figure. Give each such thing a stable key and animate from its old place to its new one when the screen rebuilds.

### Alive at rest
Screens the player only looks at still move gently: breathing and blinking, weather, passers-by, light that follows the time of day, a pet with its own routine. All of it is cheap, measured in seconds, and paused when the window is hidden.

### Honest pictures
Cosmetic detail never reveals what the player has not learned. If an outcome is hidden until a report is read, characters look neutral until then; a map shows what has been reported, not what is true. Decide these looks in pure, unit-tested functions that read only the player's knowledge.

### Cosmetic stays cosmetic
Effects use their own randomness: a hash of a seed and the time, or the platform's random for texture. They never read or advance the game's random number generator, and never change prices, outcomes or saves. A check that the full state is unchanged after each effect enforces this.

### The world remembers
Progress becomes visible in the world itself: upgrades take their place in the scene, kept items stand on a shelf and open their record when clicked, friends appear on a board, a plant grows with the chapters, small comforts gather over the years. Give every placed thing its own spot in one layout table, and unit-test that no two overlap.

### Things to poke
A few objects answer a click and do nothing else: a pet that purrs, a lamp to turn up, a bell to ring, a clock to wind. Each one is reachable by keyboard as well as pointer, with a name for screen readers, and placed where every framing of the screen shows it.

### Respect the player
Reduced Motion turns movement off and leaves complete still pictures. Sound has separate switches and volumes for effects, ambience and music; ambience and music fade while the window is hidden, and the music drops while the player reads. Keyboard focus survives every rebuild. The interface itself stays calm: motion is ease-out, about a quarter of a second, with no bounce.

### Every screen, every frame
Animation is measured in seconds and follows the display's refresh rate up to 120 frames a second. Draw static layers once and cache them; redraw only what moves; when lighting changes, relight cached layers rather than repainting them; pre-render glows and gradients once. Pictures keep their proportions on every screen: fill the height and crop the sides, never stretch. Interactive spots sit in the part of the picture every framing shows. Optional panel parts fold away in short windows instead of squashing.

### Sound
Route everything through a small mixer with three buses: effects, ambience and music. The ambience follows the scene (time of day, weather, season, what the player has built). The music follows the mood (season, time of day, tension), composed or arranged to rest between phrases. Effects are timed against the same tables as the pictures. Nothing sounds before the player's first input, as browsers require, or in automated tests. Measure real levels where you cannot listen.

## In Idlewick (owner, 28 Nov 2026)

The owner's answers to step 2: build all eight stages in order; everything is cosmetic (it reads the game and never
changes it, and "none of this should change the new menu or style, simply the immersive feeling players get");
particles only inside the game's pictures (work scenes, the fight stage, the hearth, town scenes, item art), never on
interface chrome; each stage is merged and published on its own, by the owner. AGENTS.md section 2 (Motion) holds the
rules each stage adds; docs/rules-history.md has the decision.

- Stage 1, bigger moments feel bigger ("Every action answered", weight scales with significance): `js/weight_rules.js`
  (the timings table in seconds and the decisions as pure functions), `js/weight.js` (drawing and wiring), the weighted
  sounds in `js/audio.js` (`weighted()`), `tests/polish-weight.cjs`. Milestone levels (10, 25, 50, 75, 90, 99) get a
  short title moment and a deeper chord, ordinary levels a chime pitched by tier; finds glint, light the scene and
  (rarest, the first find of each item only) title by their `D.RARITY` band; sales drop more coins with a deeper clunk as the sum grows; crits and
  killing blows stagger further, sound heavier and hit-stop the stage sprites for under 80 ms.
- Stage 2, things to poke ("Things to poke"): `js/poke_rules.js` (timings table, layout, pure decisions), `js/pokes.js`
  (drawing and wiring), the `poke_*` sounds in `js/audio.js` (`pokeSounds()`), `tests/polish-poke.cjs`. The hearth's
  fire (flare, sparks, crackle), mantel clock (wound to your hour, tick, tock, chime), candle (up, down) and the
  sleeper on the rug (a pat by kind; the companion's body keeps its pen); each town's bell post (its own D.TOWN_BELLS
  bell), passers-by (a wave and a hello for the hour) and yard animals; the farm's crows; a beast at the ranch.
- Stage 3, things show where they go ("Things show where they go"): `js/travel_rules.js` (timings table, pure decisions),
  `js/travel.js` (drawing and wiring), `tests/polish-travel.cjs`. Equipping flies the item from its tile (or the bank,
  the shop, the item sheet) into its slot on the paper doll, which waits empty and settles as it lands; unequipping or a
  swap flies the old one back to the pack; deposits, withdrawals and Bank all fly between pack and bank (a short stream,
  at most 8, the rest merged); a sale flies the item to the purse beside stage 1's coins; harvests and produce fly to
  the pack and seeds into their plots; a quest's rewards leave their reveal tiles for the purse, the pack and the rail;
  restoration deliveries fly to the site's sign. The material sound lands with the first arrival. Quests, choice cards,
  backpack and bank tiles, plots, pens and the field guide glide to their new places (FLIP with stable keys), a new
  stack rises in, one that went fades where it stood, and focus and scroll survive. Changing figures turn over (up to
  three steps) or count (more): quest objectives, requirement tiles, stacks, rail levels, the guide's counts and the
  purse, which counts down on spends in a third of a second.
- Stage 4, life on still screens ("Alive at rest", "Honest pictures"): `js/life_rules.js` (timings table, pure decisions),
  `js/life.js` (drawing and wiring on one `DQ.frame` subscriber), `tests/polish-life.cjs`. Surveyed first, so it extends
  what was alive already (town life and walkers, the hearth, personality, work scenes, the farm, the opening and the
  title's fireflies) rather than repeating it. The map: cloud shadows drift across, smoke rises only from towns with a
  finished restoration (two chimneys once restored), boats you own bob off Saltmere, a small flock crosses now and then,
  the sea glints away from the fog, the hero's marker blinks. The shop: a keeper for each town behind the counter in the
  header's free corner (placed by `fitBox` at the biggest whole-number scale that covers nothing: 3x on desktop and
  laptops, 1x on phones), who blinks, polishes a mug or glances about, nods at a purchase and waves at a sale. Quest
  givers' portraits (Quests, People, the conversation screen, letters, guilds) blink and breathe; one whose quest is
  ready looks expectant. The field guide's selected entry: met creatures breathe and hop, fish sway, trees rustle, ore
  glints; locked entries never move. The Collection and the Museum: a slow glint on found things. Skill levels: a brass
  shimmer on maxed bars. No sound in this stage (the purchase chime from stage 1 is enough). Not done: Welcome Back has
  no picture to put fireflies in, and the Museum and Collection have no scene for a candle or dust motes; the title
  already had its fireflies (now seeded). Measured in headless Chromium (software raster, 1920 x 1080): life's own work
  0.1-0.9 ms a frame; whole main-thread time per frame on the map about 13.0 ms without and 14.6 ms with (the map's
  overlay canvas), the shop, quests and guide within noise (about 1-2 ms either way).
- Stage 5, time passing, **retired 7 Dec 2026** with the title cards (owner: "Remove it"; milestones keep their chord
  and toast, a first arrival its sting). As built ("Every action answered": the big ones get a short title moment that takes no clicks):
  `js/time_rules.js` (timings table, pure decisions), `js/title_moment.js` (the one title component, which stage 1's
  milestones and finds now use too), `js/time.js` (pictures and wiring), the `time_*` sounds in `js/audio.js`
  (`timeSounds()`), `tests/polish-time.cjs`. Surveyed first: `DQ.season()`, town_life's hour and weather and the Welcome
  Back diary are read, not repeated; stage 1's title, queue and calm behaviour became the shared component; the region
  arrival in js/adventures.js was a sting only, so it became the arrival title (the journal keeps its line); the story
  screen already gives Willowbrook's chapters and every boss victory a scene, so only main-story chapters without one
  get a chapter title; the opening is left alone and titles wait behind it. Moments: a new day (first play after dawn
  each day: "Day N", the town and its weather over a picture of that hour), the season turning (its title carries the
  day, over a tree with leaves, snow, blossom or butterflies), a first arrival (name, kind of place, a line, the
  landmark cropped from the town's scene, the opening phrase of its theme), a new chapter (name, giver's portrait, a
  page turn and cadence). One title at a time; waiting ones queue one per kind and show by priority. Kept in the save:
  `S.seen.days` ({ last, n, season }), because nothing else records which days were played. In the first-hour flow
  days are counted silently. Measured in headless Chromium (software raster, 1920 x 1080): the frame clock's work while
  a title's picture animates is within noise (about 0.6-2 ms a frame either way, the first frame building the picture);
  sound peaks -17 to -23 dBFS. Not checked here: how it sounds and feels by ear, on real displays and over real days.
- Stage 6, music follows the mood ("Sound": the music follows the mood, season, time of day and tension, and rests
  between phrases): `js/mood_rules.js` (timings table in seconds, arrangement factors, pure decisions), `js/mood.js`
  (what is on screen for the reading dip), the plumbing in `js/audio.js` (the sequencer, `DQ.musicPeak`),
  `tests/polish-mood.cjs`. At dusk and night by the towns' own clock (Always daytime keeps the day) each region theme
  plays its night arrangement, a pure transform of the theme's data: the same key and chords, the tune's off-beat notes
  dropped, 14% slower, about 3 dB softer through a darker filter, the lead an octave down where it sits high, the
  accompaniment on every other beat, only the kick's downbeat, longer and more frequent rests. It changes at a phrase
  boundary (8 bars) or a rest, crossfaded from the bar line. Seasons add one touch: a soft winter bell doubling a bar's
  first note, a spring harp, a shade warmer in autumn. A boss, mini-boss or tower fight starts with only pad, lead and a
  timpani heartbeat, played louder while thin so a boss never sounds smaller than an ordinary fight, and builds as the creature's health falls (percussion at 75%, the bass ostinato and fiddle at 45%, everything at 20%),
  each change on a bar line and never falling back within the fight; a victory resolves on the next bar line with a
  cadence (dominant, then the tonic held under a bell after a timpani roll) and the town's theme follows its end; a
  defeat fades out over 2.6 s, rests 1.4 s, then the town returns. Ordinary fights are unchanged. Reading (the
  conversation screen, a letter, a quest's detail after 1.2 s without a click, a long tooltip) dips the music only by
  6 dB with a mild low-pass, 0.4 s down and 0.8 s back; with the pop-up hush it is one state and the deeper wins (-9 dB,
  never -15), the two moving together so nothing overshoots. Region themes and the title rest a bar every 4-8 bars (one
  or two every 3-6 at night), placed by the stage's seeded hash; fights never rest. Off in simulations, forecasts and
  hidden windows, and in automated browsers unless forced. Measured offline at full music volume: every region by day
  -18.4 to -11.0 dBFS and by night -20.2 to -13.6, the season touches -11.0 to -10.6, the boss layers -12.9, -12.4,
  -9.9, -9.9 (an ordinary fight -11.5), its cadence -11.9; not heard by anyone yet (see the stage's checklist).
- Stage 7, the world remembers ("The world remembers"): `js/remember_rules.js` (timings table, the one layout table,
  pure decisions), `js/remember.js` (drawing and wiring into the hearth), `tests/polish-remember.cjs`,
  `tests/hearth-overlap.cjs`. Surveyed first: the hearth already kept boss trophies (dated from `S.trophies`), named
  weapons, museum pieces, beast baskets and letters (`DQ.hearthKeep`); what else the save records honestly is the tool
  tier of each family (`DQ.toolTier`), each field-guide entry (`S.mast`, the creatures' kills), the quests done
  (`S.q`) and the towns visited (`S.towns`). Nothing counts distance travelled, and nothing dates an entry's finish or a
  goal's completion, so the boots wear with the towns walked to, the pinned pages are the furthest along (highest
  level) rather than the latest, and the slips are the main story in its own order; no save field was added. The
  room: the best tool of each family hangs on a rail on the plaster over the window (the one wall space every framing
  shows that covers nothing: the phone's Step outside button ends just above it), from its own item art at the room's
  scale, on a peg with a cord; an upgrade swaps it, and the first time Home shows the new one it catches the light once
  (a sweep across the tool's own pixels on the light layer, 0.9 s after 0.25 s; the last look is kept in memory only);
  each opens Tools. Field-guide entries finished to their last entry are pinned under the window sill over the desk,
  parchment with a red pin and a small ink sketch by kind (a paw, a fish, a tree, a rock, a pot...), three slots with
  "+N"; each opens its page of the guide, selected. Only finished entries appear, and the guide's own topics decide
  what is known, so nothing locked or unmet is named. The main quests already done stay on the board as up to three
  faded slips under today's note (the two blank slips until then); the note's tooltip names them. The boots by the
  bookshelf (an ankle-high pair at their real size beside the hero, about 30 cm) are new, scuffed, worn, patched, then
  worn through as more towns are reached, and open the map. Every placed thing has its own spot in the one layout
  table, unit-tested against the room's fixed pieces, the hero and the rug, and the browser test checks the drawn
  pieces and the real hotspots at 1920 x 1080, 1366 x 768 and a phone with a fresh and a maximal save (with the
  smallest and the biggest companion). That turned up older overlaps, fixed here: Home's 48 px minimum for its buttons
  also reached the hearth's targets, so neighbours (the trophies, the companion's two targets) overlapped; every target
  now shares the gap with its neighbours, the hero takes his share, targets stay inside the picture, and the fire's
  target moves onto the stone above a companion big enough to hide the flames. No sound in this stage. Measured in headless Chromium (software raster, 1920 x 1080, a busy machine): the
  hearth's light layer takes about 0.18 ms a frame and about 0.22 ms while a tool glints; working out the room's
  keepsakes takes about 1 ms, and up to about 25 ms on the rare call after a field-guide entry has just been finished
  (the pages are cached on the set of finished things; a recipe is checked directly, because building a whole recipe
  topic of the guide took up to 0.4 s). Not checked here: how it looks on real displays and to a player over weeks.
- Stage 8, proof (29 Nov 2026; "Check like a sceptic"): four tests that prove the pass is cosmetic, cheap, quiet and
  still, and adds nothing to the game. `tests/polish-purity.cjs`: one mid-game save (Hero ~40 in Mossbarrow before Old
  Tusk, Woodcutting two logs short of 25, a quest ready, a letter waiting, yesterday's day not yet counted) plays the
  same script twice in headless Chromium on a fixed clock (Playwright's clock, advanced only by the script): every
  polish stage forced on (the opt-ins reveals, time, mood, hearth, transitions, intro), then all of them off with
  Reduce effects and prefers-reduced-motion. The script works oak across the milestone, finds a diamond, sells, equips,
  swaps and unequips, banks, reads and hands in a quest, fights a boar to a kill and Old Tusk to the end (his music
  rose through layers 0 to 3), pokes everything on Home and the Village's bell post, opens a letter, the map, the shop
  (and buys), the field guide, arrives in Saltmere for the first time, runs a forecast and an hour away. Math.random is
  replaced by a seeded generator per call site (the line that drew, skipping util.js's rnd/pick/chance), so a
  particle's or a sound's draw cannot shift a game roll. Results: the save (about 13.9 kB) and the stored save are
  byte-identical apart from `seen.days` (stage 5's record: `{ last: '2026-11-29', n: 12 }` with the stage on,
  yesterday's `n: 11` with it off) and `settings.reduceFx` (the switch the test turns on); the game's 25,991 rolls at
  25 call sites (engine, systems, adventures, skill perks, beast capture, world events) are the same number and end in
  the same state; no polish file and no polish section of audio.js ever called Math.random (each call's stack is
  checked; the page is loaded from index.html so stacks name their files); the forecast is the same; presentation
  files drew differently, as expected (audio.js 2,204,288 / 1,805,248 sound-texture draws, town_walkers.js 1,112 / 0,
  fx.js 126 / 17, town_life.js 21 / 0, ui_extra.js's flying icons 12 / 0, shell.js 398 / 398). The ON run really
  played: 5 titles, 3 sales and 2 finds answered, 27 flights and 28 glides, 5 kinds of poke, a day counted, an
  arrival titled, 1,562 frames of life. In Node, six hours of scripts/sim-economy.cjs's engine with seeded random
  (47,928 rolls) end in the same save with and without the polish rules files loaded. `tests/polish-frame.cjs`: each
  screen in its own page, ON against OFF (opt-ins off and every polish frame subscriber skipped, so the rest of the
  game runs as in ON), 3 s after 1.5 s to settle, headless Chromium, software raster, 1920 x 1080, a new hero with
  granted levels (performance.now is 0.1 ms coarse in this browser):

  | screen | polish's own work, ms a frame (p50 / p95 / max) | frame clock, all subscribers, p95 ms (on / off) | main thread ms a frame (on / off) | frames a second (on / off) |
  | --- | --- | --- | --- | --- |
  | Home, town | 0.1 / 0.2 / 0.8 | 0.6 / 0.5 | 3.9 / 4.7 | 56 / 41 |
  | Home, hearth | 0.0 / 0.0 / 0.0 (stage 7 draws inside the hearth's own subscriber) | 0.4 / 0.3 | 3.8 / 4.6 | 58 / 46 |
  | work scene (Woodcutting) | 0.0 / 0.0 / 0.6 | 0.5 / 0.3 | 8.6 / 7.6 | 57 / 57 |
  | fight (goblin) | 0.0 / 0.0 / 0.0 | 5.1 / 4.2 | 11.3 / 10.3 | 50 / 52 |
  | boss fight (Grubnash) | 0.0 / 0.0 / 0.0 | 3.1 / 4.0 | 7.5 / 8.2 | 57 / 55 |
  | map | 0.2 / 0.5 / 2.4 | 0.5 / 0.1 | 17.4 / 17.0 | 45 / 46 |
  | shop | 0.1 / 0.1 / 0.3 | 0.2 / 0.1 | 1.9 / 2.8 | 60 / 60 |
  | quests | 0.0 / 0.2 / 1.3 | 0.2 / 0.1 | 2.7 / 2.4 | 60 / 60 |
  | field guide | 0.0 / 0.1 / 0.3 | 0.1 / 0.1 | 1.9 / 2.7 | 60 / 60 |

  The budget asserted is 4 ms at p95 for polish's own work. The main thread's differences are within the noise of a
  shared machine (OFF is sometimes the slower). No frame subscriber, polish or not, searched the whole page on every
  frame; life.js looks the page over on its rescans (about 0.01 a frame, every `T.rescan` seconds and after a redraw).
  `tests/polish-peaks.cjs`: every polish sound rendered offline at full volume: stage 1's weighted sounds -26.1 to
  -12.7 dBFS (killblow the loudest), stage 2's pokes -27.3 to -14.7 (the fire), stage 3's material landings and the
  travel sound -37.9 to -21.3 (the sounds' own texture moves a peak by up to a dB or two between renders), stage 5's time sounds -23.3 to -17.2; stage 6's music: regions by day -18.4 to -11.0 and
  by night -20.2 to -13.6, the title -15.9, the season touches -11.0 to -10.6, the boss layers -12.9, -12.4, -13.0,
  -13.0, the cadence -11.9, an ordinary fight -12.5. The worst case on the whole mixer (`DQ.mixPeak`, test-only): the
  99 milestone chord, the biggest sale, a crit and Willowbrook's bell post struck at once peak at -13.5 dBFS (their
  peaks summed would be -4.7: they do not line up), -12.3 with the noon bell on the ambience bus, and -11.0 over the
  boss theme at its fullest; the master bus stays below -1 dBFS without a limiter. `tests/polish-calm.cjs`: every page
  of every hub and two pop-ups, with each page's polish moments set off (a milestone, a find, a sale, equip and
  unequip, bank moves, a day's and an arrival's title, every poke in view), once under Reduce effects and once under
  prefers-reduced-motion: no polish animation runs (Element.animate tagged by the file that called it, the polish
  keyframes, anything moving inside a polish element), no polish frame subscriber keeps the clock running, and the
  moments still answered (44 titles, 40 of them still, 87 sounds). The proof found and fixed: under Reduce effects
  life.js kept its frame subscriber after its one resting frame, and pokes.js kept following town scenes every frame
  though nothing walks, so the clock never stopped on Home, the Village, Quests, the shop, the map or the guide; both now
  let go (a redraw, a pop-up, a resize or a poke wakes them). And the stage 1-5 tests' Math.random checks looked for
  `/js/<file>.js` in stacks of the packaged page, whose stacks name only line numbers, so they could never fail; they
  now load index.html and look at the code that drew (the first frame past util.js's helpers, or a chain of audio.js
  calls through the stage's own sounds), since a game draw made under a polish wrapper (every game sound passes
  through weight.js's DQ.sfx) is the game's own. Not proven here: how any of it looks and sounds on real displays, GPUs, speakers and ears, at
  120 Hz, and whether it feels right over weeks of play; frame costs on a real GPU (these are software raster on a busy
  machine, so the absolute numbers are high and noisy); audio rendered offline equals what a browser's live mixer
  plays (the live context's scheduling, the hush and the reading dip are not in the offline stack).
