# Beast bonds and the November 10 UI update

> **28 November 2026: Beastmastery captures mythical beasts.** Hunting is real game with lures (docs/hunting.md);
> Beastmastery catches the 30 mythical beasts below with a crafted capture tool and Cooking bait. Read "Mythical
> beasts" at the end first, then "Capture is a trust loop" (4 December 2026), which replaces the capture odds and
> steps given before it. "Captures and lucky eggs" (26 Nov) and the expedition rules above it are history where
> they disagree. Bonds, training, evolution, companions and hatching are unchanged.
>
> **13 December 2026: training is queued drills.** The 45-minute cooldown below is gone; read "Queued drills and Room
> for One More" at the end.

Baseline: main at bc6d491b7a37fb8c471011795799e0e448d18a5a (8 November 2026). Changes are local; no publication or push.
## Decisions and tuning

- Existing companions, IDs, earned levels, signature bonuses and tricks remain. Four additional species offer one distinct passive each: Hearthwolf (5% critical chance), Bramble boar (8% coins), Duskwatch owl (10% XP), Honeyclaw (5% boss damage). Hero thresholds are 15/18/22/26. Their normal and evolved sprites are original code drawings.
- Ten bond levels use XP thresholds 0/25/100/300/750/1400/2400/3800/5600/8000. Victories share 25% of the hero's actual combat XP with the assigned beast. Losing, unassigned beasts and forecasts grant no bond. The existing offline cap and effective-work rules remain.
- Five milestones (2/4/6/8/10) add 0.6 percentage points each, totalling +3 points. This resolves the brief's approximate +1-per-milestone wording against its explicit +3 cap. At ten, the wolf's critical multiplier rises from 1.5 to 2; every species gains its evolved art state. Legacy signature multipliers retain levels 1–5 and gain 0.05 per level thereafter.
- Deliberate training spends 30 + 10 × bond-level coins and two units of the lowest-healing available cooked food, grants 150 + 50 × bond-level XP and starts a 45-minute per-beast wall-clock cooldown. It does not occupy the main task or generate reminders. Old endlessly repeating owned-beast training is retired; loading such a task stops it rather than spending supplies unexpectedly. Existing wooden-trap fieldwork remains separately accessible.
- Basic/iron/rune expeditions take 1/2/4 real hours. Basic costs 40 coins, iron 120, rune consumes one Rune trap (5% regional boss drop). Common/rare chances are 40/10%, 60/30%, 80/60%; misses return 5/10/20 coins and one species-specific track. Five misses guarantee the sixth expedition and consume five tracks. One expedition may be outstanding; its roll and absolute deadline are saved when sent.
- Sending, training and resolving use save-backed transactions. Failed persistence restores currency, ownership, bond, cooldown and expedition state for retry. Save version remains 2. Companion-field repairs do not relax core save validation.
- Hit strength follows the requested fixed species formula. Attack spacing follows expected ordinary hero DPS so support remains useful over the tested gear range. The cadence carries across consecutive encounters. Swapping resets its clock. This is a significant tuning choice: change `beastHeroDps` / `beastAttack` if playtesting suggests a fixed cadence instead.

## Balance evidence

Run `EVIDENCE=docs/beast-balance.json node scripts/sim-beasts.cjs`.

Sixteen seeded, 30-minute real-engine trials cover all four species at Hero 15/20/25/30, appropriate bronze/iron melee equipment, Power Strike and Brace. A high-HP ordinary target removes overkill, and progression is held fixed. Max-bond support is approximately **16.6–18.1% of hero DPS**, measured separately from hero damage (not percentage of combined damage). See the JSON for exact rows.

These are deliberately controlled fixtures, not normal player journeys. They do not establish every boss, unique-item build, magic or ranged balance. Overkill, missed opportunities on one-hit creatures and special abilities change realised contribution. Human testing must establish whether the added speed and companion choices feel worthwhile.

## Interface and journey changes

- Scholarship groups repeated named ranks in one card with visible rank buttons. Existing costs, gates, slots and study actions remain.
- Routine notification cards rise from the bottom right, above phone navigation; reduced motion removes the animation. Existing notification settings remain.
- Shared item routes select both recipe category and level band, clear Ready-only filters and focus the requested card. Locked skills include an exact-task preview. Farm routes select the crop/animal page; missing crops explain the required seeds and link directly to their shop card.
- Required regional travel has an explicit Travel & return button, uses the existing map journey animation, then returns to the selected task. It never starts work or bypasses a road/skill gate. The existing Back link preserves the originating quest/project.
- Farming reuses the actual plot, animal and supply controls inside code-drawn fields and fenced pasture. Pagination bounds mature farms; phone tabs switch Fields/Pens/Seeds/Livestock without page scrolling. Empty pens open their animal market directly.
- Claiming a quest replaces only its detail card with a same-size reward reveal. The surrounding list retains identity; deferred claim redraws are cancelled. Ready rows have a checkmark, Claim reward wording and a green edge.
- Town markers distinguish Repair, partial percentage, Deliver all (remaining resources affordable) and Complete. Fully delivered legacy projects can be completed without paying again.
- Enemy defeats briefly show the departing sprite and a named defeated caption before the next creature appears. Combat timing is unchanged. The skill activity marker is a left-edge strip, clear of the level. Mining output is a separate tray outside the sprite stack.

## Verification

Engine spec T1–T20 and T22: `node tests/beastmastery.cjs`. T8 sends/resolves 2,000 real attempts for each of six tier/rarity combinations (12,000 total), with pity isolated. Additional checks cover old max-XP migration, extended-task resume, failed return writes and forecast isolation.

T21: `node tests/beastmastery-ui.cjs`, with an isolated seeded test hero at 1280×720, 1440×900, 1920×1080 and 390×844 in both themes. Checks page overflow, action bounds, training payment/cooldown, owned/evolved art and locked recipe selection. Phone companion panes are exercised separately.

T23: `node tests/regression.cjs` (104 existing checks), `node tests/art-pixel.cjs` (8 checks), `node tests/desktop-storage.cjs`, `node tests/ui-current.cjs`, `node tests/ui-fit.cjs` and `node tests/ux-update.cjs`. Browser suites require a running preview and `IDLEWICK_URL`; ui-fit accepts `CHROMIUM_PATH` for a system browser. Layout measurements wait for page-entry transforms to settle.

Browser fixtures grant test resources explicitly; they are not evidence of normal progression speed. The UX suite exercises exact recipe routes, animated regional return, mining output, rail marker placement, bottom notifications, in-card quest rewards, live enemy defeat feedback, seed shop routing, project readiness, grouped research ranks and phone planting/pen navigation.

## Remaining human/platform checks

Observe whether players understand fieldwork versus expeditions, choose beasts for their passives, notice deaths between identical enemies and can follow a missing ingredient through travel back to its objective. Check whether 45-minute training and 1–4-hour expeditions feel rewarding without obligations. Observe a mature farm and full research collection using real player saves. No human enjoyment or retention results are claimed.

Windows/macOS native packaging, a real Steam App ID, Cloud setup and cross-device conflict testing remain release work. Browser/storage tests do not validate Steam Cloud.

## Captures and lucky eggs (26 November 2026)

Owner decision, chosen verbatim: "Capture replaces expeditions: Beastmastery gets a Capture task like a hunt (track →
set live trap → coax), but a success keeps the animal instead of killing it. Any animal you've hunted in a reached
ground can be caught; better Beastmastery = better odds. Eggs become rare random drops from combat and all skills.
Expeditions go (one already out still comes back)." Hunting now has one ground with tier tabs, so "in a reached
ground" became "any animal you have hunted".

- **Capture task** (`js/beast_capture.js`, `KIND_EXT.capture`, id = creature id). Steps: Tracking 40%, Setting the
  live trap 30%, Coaxing 30% of the cycle. Cycle 8 s + 0.09 s per Hunting level of the animal, then the usual speed
  bonuses and the Captures field-guide entries (2% faster each).
- **Who can be caught**: an animal with a kill on record (`S.beast.kills`), from any town. Animals not yet hunted show
  as blacked-out ??? cards with "Hunt one first".
- **Odds**: 55% + 2.5% per Beastmastery level above the animal's Hunting level, between 35% and 90%.
- **Kit**: Beginner wooden trap; Intermediate and Skilled padded live trap; Expert and Master rune trap. The trap goes
  home with the animal you keep and is not used otherwise. From Intermediate up, one of the hunting tier's bait per try
  (scent bait, honey bait, smoked lure, moonlit lure). Running out stops the task with the reason.
- **XP**: Beastmastery XP on the same scale as Hunting (`8 × (5 + 0.35 × level) × cycle/8 s × (1 + animal level/100) /
  0.75`); an escape pays 30%. Expected XP per hour is about 95% of hunting the same animal at the same level (for
  example 21.2k against 21.9k at level 3 on the chicken, 232k against 244k at level 80 on the griffin, before skill
  multipliers).
- **A success** keeps the animal as `wild_<id>` straight home (`DQ.awardPet(id, { hatched: true, quiet: true })`,
  no egg), with a beast event, a journal line and a "Caught" note offering Make companion. If you already own that
  beast, it is checked over and let go: full XP, no duplicate, trap kept. Captures never add bond XP.
- **Never in forecasts.** Offline catch-up uses the same task, and offline captures appear in Welcome Back as beast
  events. Live-sized steps and one long catch-up give the same result (tests/beast-capture.cjs).
- **Expeditions**: `DQ.sendBeastTrap` always refuses; the Trapper's tab is gone (the page has The yard and Capture). An
  expedition saved before this still resolves once at its deadline, with its original odds and pity, and its line
  shows under the beasts' homes and on the Capture tab until then.
- **Lucky eggs**: every skilling action has a 1 in 2,000 chance and every victory or catch a 1 in 500 chance of an
  egg. The egg is one of the former Trapper beasts (Hearthwolf, Bramble boar, Duskwatch owl, Honeyclaw) that you do
  not own or already have in the hatchery, whose Hero level you have reached and whose town you have visited, chosen
  evenly. Hooks: `DQ.petRoll` for gathering, making, thieving, sailing and harvests; `DQ.killHooks` for fights and
  hunt catches; and the fieldwork, drill and capture tasks. Never in forecasts. The Collection page shows each beast's
  odds per action and per fight. The skill pets, harvest, boss, signature wild beasts and fieldwork eggs are unchanged.

Verification: `tests/beast-capture.cjs` (browser, isolated hero with granted levels and items) covers the gate, odds and
bounds, keeping once, letting go, failures, kit and stopping, forecasts, offline parity, save and reload, the old
expedition resolving once, egg hooks and rates, Collection odds and the Capture tab. These are scripted checks, not
human playtesting: whether captures feel worth it and how often lucky eggs land in real play needs players.


## Mythical beasts (28 November 2026)

Owner: "There should be NO animals the same in either ... The beastmastery should be mythical creatures you can
capture with hard work, high skill etc ... Beastmastery should use traps with bait in them and require you to have
physical traps or leashes or some other thing you can capture - again, something you should have to craft to be able
to do. The higher level you are, the easier the lower creatures become." Answers: companions already caught from
ordinary animals: "Get rid."

- **The beasts** (`js/hunt_tiers_data.js` `D.MYTHS`): 30 mythical creatures in the five tiers by Beastmastery level,
  none of them a hunting animal or a combat creature. They are not `D.MON` creatures (nothing fights or hunts them);
  their art is the old creature drawing under the same id where one existed (thimblefox, griffin, firebird...) or a
  new builder recipe (cockatrice, will-o'-wisp, kelpie, kirin, sphinx cub), with front and side views registered by
  js/pixel_views.js. A beast stays ??? until you have tried to catch one or own one.
- **Capture** (`js/beast_capture.js`, `KIND_EXT.capture`, id = beast id): Tracking 40%, Setting the trap 30%, Coaxing
  30% of the cycle (8 s + 0.09 s per Beastmastery level of the beast). It needs Beastmastery at the beast's level, the
  crafted tool that suits its kind (`D.CAPTURE_TOOLS`) and its tier's bait (`D.CAPTURE_BAIT`, Cooking → Bait). One
  bait per try, caught or not; the tool goes home with the beast you keep; a beast you already own is checked over and
  let go for the XP (tool kept). Running out of either stops the task with the reason.
- **Odds**: 55% + 2.5% per Beastmastery level above the beast, between 35% and 90%, so the lower beasts get easier as
  you rise. XP as before (an escape pays 30%).
- **Companions**: each beast is a `wild_<id>` companion (js/beastmastery_data.js) with one bonus that grows with its
  tier (2% to 6%: damage, less damage taken, coins, XP or task speed). Thimblefox, tideglass skitter, candletoad and
  prism kite are still their regions' signature beasts, so Fieldwork's wooden traps can still leave their eggs.
- **Ordinary animals**: the hunting animals have no companions any more (their `wild_` entries are removed), and a
  companion caught from an ordinary animal is let go on load with a note in the log; an egg of one is dropped too.
  Nothing else about the hero changes. The four bond species stay as lucky-find eggs, re-themed as mythical (below).

| Beast | Beastmastery | Tier | Kind | Capture tool | Bait | As companion |
|---|---|---|---|---|---|---|
| Thimblefox | 2 | Beginner | Small beasts | Wooden trap | Seed cake | +2% damage |
| Bellhare | 5 | Beginner | Small beasts | Wooden trap | Seed cake | 2% less damage taken |
| Candletoad | 8 | Beginner | Small beasts | Wooden trap | Seed cake | +2% coins from every source |
| Tideglass skitter | 11 | Beginner | Small beasts | Wooden trap | Seed cake | +2% XP to every skill |
| Hearth hare | 14 | Beginner | Small beasts | Wooden trap | Seed cake | Every task is 2% faster |
| Cockatrice | 17 | Beginner | Winged beasts | Fowling net | Seed cake | +2% damage |
| Prism kite | 21 | Intermediate | Winged beasts | Fowling net | Scent bait | 3% less damage taken |
| Will-o’-wisp | 24 | Intermediate | Spirits | Warded snare | Scent bait | +3% coins from every source |
| Chimehorn | 27 | Intermediate | Hoofed beasts | Rope halter | Scent bait | +3% XP to every skill |
| Glassback | 30 | Intermediate | Small beasts | Padded live trap | Scent bait | Every task is 3% faster |
| Kelpie | 33 | Intermediate | Hoofed beasts | Rope halter | Scent bait | +3% damage |
| Moon hare | 36 | Intermediate | Small beasts | Padded live trap | Scent bait | 3% less damage taken |
| Selkie | 39 | Intermediate | Small beasts | Padded live trap | Scent bait | +3% coins from every source |
| Hippogriff | 42 | Skilled | Winged beasts | Fowling net | Honey bait | +4% XP to every skill |
| Mirelight stag | 45 | Skilled | Hoofed beasts | Rope halter | Honey bait | Every task is 4% faster |
| Ember salamander | 48 | Skilled | Spirits | Warded snare | Honey bait | +4% damage |
| Nimbus grazer | 51 | Skilled | Hoofed beasts | Rope halter | Honey bait | 4% less damage taken |
| Kirin | 54 | Skilled | Hoofed beasts | Rope halter | Honey bait | +4% coins from every source |
| Basilisk hatchling | 57 | Skilled | Fierce beasts | Iron-jaw cage | Honey bait | +4% XP to every skill |
| Firebird | 60 | Expert | Winged beasts | Starwoven net | Smoked bait | Every task is 5% faster |
| Unicorn | 63 | Expert | Hoofed beasts | Mithril halter | Smoked bait | +5% damage |
| Griffin | 66 | Expert | Fierce beasts | Iron-jaw cage | Smoked bait | 5% less damage taken |
| Phoenix chick | 69 | Expert | Spirits | Rune trap | Smoked bait | +5% coins from every source |
| Sphinx cub | 72 | Expert | Fierce beasts | Iron-jaw cage | Smoked bait | +5% XP to every skill |
| Thunderbird | 76 | Expert | Winged beasts | Starwoven net | Smoked bait | Every task is 5% faster |
| Star stag | 81 | Master | Hoofed beasts | Mithril halter | Moonlit bait | +6% damage |
| Kraken calf | 84 | Master | Fierce beasts | Iron-jaw cage | Moonlit bait | 6% less damage taken |
| Sun phoenix | 87 | Master | Spirits | Rune trap | Moonlit bait | +6% coins from every source |
| Celestial unicorn | 91 | Master | Hoofed beasts | Mithril halter | Moonlit bait | +6% XP to every skill |
| Eclipse roc | 95 | Master | Winged beasts | Starwoven net | Moonlit bait | Every task is 6% faster |

Capture tools:

| Tool | Recipe | Inputs |
|---|---|---|
| Wooden trap | Crafting 2 | 2 logs, 1 leather string |
| Padded live trap | Crafting 20 | 2 oak planks, 3 fur pelt, 2 leather string |
| Fowling net | Crafting 14 | 4 leather string, 2 down |
| Starwoven net | Crafting 60 | 2 mithril bar, 2 maple planks, 6 down, 6 leather string |
| Rope halter | Crafting 26 | 3 leather string, 2 deer hide |
| Mithril halter | Smithing 60 | 3 mithril bar, 3 deer hide, 2 antler |
| Iron-jaw cage | Crafting 52 | 3 mithril bar, 2 maple planks, 1 bear pelt, 2 horn, 3 leather string |
| Warded snare | Crafting 24 | 3 leather string, 10 arcane rune, 1 antler |
| Rune trap | Crafting 55 | 2 maple planks, 1 mithril bar, 1 sapphire, 10 arcane rune, 2 antler |

Bait (one per try):

| Bait | Cooking | Makes | Inputs |
|---|---|---|---|
| Seed cake | 4 | 6 | 1 bread, 2 potato seeds |
| Scent bait | 18 | 6 | 2 raw rabbit, 1 onion |
| Honey bait | 38 | 6 | 1 honey, 1 wheat, 1 tallow |
| Smoked bait | 58 | 6 | 2 raw venison, 1 maple logs, 1 goldleaf herb |
| Moonlit bait | 78 | 6 | 2 raw beef, 1 moonmelon, 5 arcane rune |

### Companions are mythical only (28 Nov 2026, coordinator follow-up)

Every companion that was an ordinary animal is now a small creature of fable; ids, bonuses, tricks, passives and
evolutions are unchanged, so saves keep them. Each has one line of lore (the tooltip on its portrait on its card) and is drawn by
hand, front and side (js/hand_myths_1.js to _3.js). At a full bond (`evolved:<id>`, front only; 23 Dec 2026) the four bond
beasts are drawn grown up (js/hand_bonded_2.js: Moonmane, Briarback, Starwarden, Sunkeeper), and each of the other 47 is
itself with the one thing the hero gave it (js/hand_bonded_1.js: Toast's nightcap, a sock on the chimehorn's horn). No two
are given the same thing; a new companion needs one of its own there (`tests/art-pixel.cjs`).

| id | Was | Now |
|---|---|---|
| bond_wolf | Hearthwolf (wolf) | Hearthfire chimera (chimera) |
| bond_boar | Bramble boar (boar) | Bramblekin (briar fae) |
| bond_owl | Duskwatch owl (owl) | Duskwatch sylph (sylph) |
| bond_bear | Honeyclaw (bear) | Honeycomb golem (amber golem) |
| biscuit | Biscuit, farm dog | Biscuit, hearth brownie |
| toast | Toast, chick | Toast, harvest sprite |
| bubbles | Bubbles, goldfish | Bubbles, brook nixie |
| acorn | Acorn, squirrel | Acorn, oak dryad |
| nugget | Nugget, mole | Nugget, pebble golem |
| whiskers | Whiskers, alley cat (trick Light paws) | Smudge, pocket shade (trick Light fingers) |
| quill | Quill, owl | Quill, inkling |
| pudding | Pudding, piglet | Pudding, custard slime |
| tusky | Tusky, boarlet (Old Tusk's pet) | Bristle, bramble imp that rode the Boar King |
| bill | Barnacle Bill, hermit crab | Barnacle Bill, sea sprite in Barnacle's salvaged hat |

The hidden, never-earnable companions of combat creatures that are ordinary animals (giant rat, grey wolf, cave bat,
ice wolf, dire wolf, the two spiders, giant leech, lava hound) are removed; an old save that held one lets it go on load
with the others. The farm's livestock (hen, cow, sheep, pig, goat, bees) are farm animals, not companions, and stay.

Verification: `tests/beast-capture.cjs` (the gate, odds and bounds, keep once, let go, failures spend bait, the tier
kit and stopping, ordinary-animal companions let go on load, forecasts, offline parity, save and reload, the old
expedition, eggs, Collection odds, the Capture tab), `tests/hunting-loop-ui.cjs` (the fowling net route) and
`tests/art-pixel.cjs` (front and side views for all 30, each its own drawing). Scripted checks with granted levels and
items, not playtests: whether the higher beasts feel like hard work worth doing needs players.

## Capture is a trust loop (4 December 2026)

Owner approved the reviewer's design: Hunting fails by losing the animal, so Capture should fail differently and ask a
different question. The steps and the single roll above (Tracking, Setting the trap, Coaxing; 55% + 2.5% a level) are
history. Tools, baits, the scene, real sizes, the gate and what a keep gives are unchanged.

- **Trust.** Each species is **Wary**, **Curious** or **Trusting**. Three named stages and no meter. Saved per species
  (`S.pets.capture.trust`); an old save has nothing stored, which is Wary. Nothing else migrates.
- **A try** is Approach (55% of the cycle) then Read (45%); the cycle is as long as before. On the Read the beast shows
  a tell, one line from `D.CAPTURE_TELLS` chosen by its kind and by what it wants ("Ears flat, one paw off the
  ground."), and the hero answers **Calm**, **Call** or **Feed**. Each species wants one answer when wary and one when
  curious (`m.reads`, fixed by its id). The same tell means the same answer across a kind, so a player who has learned
  one small beast can read the next; nothing on the page marks an answer right or wrong until it has been tried.
- **The answer** is the species' standing instruction (`S.pets.capture.plan`, Calm at both stages until chosen; three
  buttons a stage on the beast's card, marked ♥ ✗ ? like Hunting's lures) or, if you are there, one clicked under the
  stage strip, used for that try only. Time away and the queue use the standing instruction, so a capture set up in
  advance always completes without you.
- **What is learned.** After the roll the game says whether that answer is what the beast wants at that stage and
  remembers it (`S.pets.capture.reads`): on the buttons, in a line on the card ("Calm when wary · not call when
  curious"), in its tooltip and on its field-guide page. Two wrong answers name the third. "Use what worked" sets the
  instruction to what has been learned in one click.
- **The read.** With c = 55% + 2.5% per Beastmastery level above the beast, between 35% and 90% (the old chance):
  the right answer works with **p_right = √c**, a wrong one with **p_wrong = √c / 2** (`DQ.readChance`). A good read
  moves the beast up one stage; a bad one moves it back one, never below Wary, and the beast stays for another try.
  When it reaches Trusting the trap springs: a keep (the tool is used up then, as before) or, for a beast you own, a
  check and a release for the XP. Its kind stays Curious afterwards.
- **One bait per try**, as before. **XP**: a try that does not spring the trap pays 30% of a capture's XP, whether the
  read went well or badly, and the capture pays it in full. With the answers learned the number of such tries per
  capture is what the number of escapes used to be, so XP per capture is unchanged.
- **The stage strip** shows the three stages with the current one marked and the running step; on the Read it shows
  the tell. How the read went and what the answer was worth appear after the roll.
- **Never in forecasts**: a forecast keeps no beast, moves no trust and learns nothing.

Expected tries per capture (`node scripts/model-capture-trust.cjs`; a try is one bait and one cycle, before and after,
so baits and time move together). From Curious, with both reads working with probability p, the chain gives 1 / p²
tries, which with p = √c is the old 1 / c exactly. From Wary it is 1 / p + 1 / p².

| Levels above the beast | Before: chance, tries | Read right / wrong | Now, answers learned: tries | Change | First capture of a species (from Wary) | Wrong answer every time |
|---|---|---|---|---|---|---|
| +0 | 55%, 1.82 | 74.2% / 37.1% | 1.82 | +0.0% | 3.17 | 7.27 |
| +5 | 68%, 1.48 | 82.2% / 41.1% | 1.48 | +0.0% | 2.70 | 5.93 |
| +10 | 80%, 1.25 | 89.4% / 44.7% | 1.25 | +0.0% | 2.37 | 5.00 |
| +14 | 90%, 1.11 | 94.9% / 47.4% | 1.11 | +0.0% | 2.17 | 4.44 |

Tries = baits = cycles (a try is as long as before). Brute-force check of the learned column: 1.82, 1.48, 1.25, 1.11.

Decided here and worth the owner's eye: a two-stage climb cannot take fewer than two tries, and the old capture took
1.1 to 1.8, so matching the old cost from Wary every time is not possible with one bait a try. A species therefore
stays Curious once you have sprung the trap on it, which makes every capture after the first cost what it did before;
the first capture of each of the 30 species costs about one try more (the "from Wary" column). The last column is a
hero who never changes a wrong instruction at either stage: four times the tries, and it still finishes.

Verification: `tests/beast-capture.cjs` sections 3 to 5, 7 and 13 to 16 (stages, bait and tool use, XP share, what is
learned and when, the instruction, a live answer, the read odds, time away on the instruction, forecasts) and the model
script's `--check`. Scripted checks, not playtests: whether reading tells is fun or a chore needs players.

## Queued drills and Room for One More (13 December 2026)

Owner: "the 45-minute deliberate-training cooldown is deleted; training becomes queued drills — the player queues up to
three drills per beast (10 minutes each, paid in food at a flat cost per drill)". The training described under
"Decisions and tuning" (coins, two cooked food, a 45-minute wall-clock cooldown) is history.

- **A drill** is queued by feeding a beast on its card: one cooked food, no coins, spent when queued. Up to three a
  beast (`DQ.DRILL`: `ms` 10 minutes, `max` 3, `food` 1). They run one after another on game time (`S.gameTime`), live
  and while away; the next starts when one ends. Saved as `S.pets.drills[id] = [{ ends, food, xp }]`.
- **When a drill ends** (`DQ.settleDrills`, on the world clock) it pays the bond XP stored when it was queued (the
  training frame and the calming draught still raise it), 7 Beastmastery XP, one `stats.train` and the `train` quest
  event (the Gentle Hand guild counts drills). A beast whose bond is full, or that has gone, gets the food back.
  Forecasts pay nothing and queue nothing.
- **Pace.** A drill pays a third of the old session: `round((150 + 50 × bond level) / 3)` bond XP. A full queue of
  three is one old session, in 30 minutes instead of a 45-minute wait. Training alone from bond 1 to 10:

  | | Sessions or drills | Time | Food | Coins |
  |---|---|---|---|---|
  | Before (session, then 45 min cooldown) | 17 | at least 12 h of cooldowns | 34 cooked | 1,620 |
  | Now (queue kept full) | 50 to 51 | about 8 h 30 min of drills | 50 to 51 cooked | none |

  Chosen so the bond comes a little quicker for a player who tends the queue (the point of the change is the wait,
  not the bond's length), while time away, which pays at most one full queue, still gives what one session per return
  gave before. Paying the old session per drill would fill a bond in under three hours of drills, 4.5 times as fast.
  Wins still share 25% of combat XP with the companion.
- **Old saves** lose `trainingUntil` quietly and can drill at once; drill rows for beasts not owned, without a real
  end, food item or XP are dropped, and a queue is cut to three.
- **Room for One More** (`js/room_for_one_more.js`): from Beastmastery 75 Granny Bramble in Mossbarrow offers a short
  side quest: have a second companion along (objective `pet2`, read from the save). The second slot still opens by
  level alone; the quest only points at it and pays for using it (100,000 Beastmastery XP, 2,500 coins). No tier, so
  Questmaster does not count it. Continue opens the yard on a beast that could come along.
- **The second companion is shown beside the first**: in the HUD, on Hero's paper doll (at the figure's other side),
  on its sign at home ("With you"), and in the first basket by the hearth's rug, never
  hidden in "+N". The rug holds one beast. Work scenes keep the first only: the hero stands 12% into the scene and the
  first companion fills that gap at its real size, so a second would stand on it or on the work. The fight stage keeps
  the one companion that fights.

Verification: `tests/beastmastery.cjs` (queueing, the cap, chaining, payment on game time, refunds, old saves, time
away, forecasts, the pace), `tests/beast-drills.cjs` (the drills in the browser, the quest, the second
companion's places), `tests/beast-homes-ui.cjs`, `tests/beastmastery-ui.cjs`, `tests/crosslinks.cjs`. Scripted checks with
granted levels and items; whether three ten-minute drills feel like tending beasts or like a chore needs players.

## Homes, and who goes out (25 December 2026)

Owner: "Who goes out", over a pen a beast and a habitat with a bonus; and on 22 December "One yard, two kinds". Until then
every owned beast had its own pen (up to thirty, plus the companions nobody captures) and made its kind's material by the
wall clock, a Collect each, and nothing about it was a decision. `js/beast_homes.js`, painted in `js/hand_homes_1.js`.

| Home | Kind | Built from | Costs |
|---|---|---|---|
| Burrows | small | the start | nothing |
| The crag | winged | 17 | 1,500 coins, 15 oak planks, 6 iron bars |
| Warm pools | spirits | 24 | 3,000 coins, 15 willow planks |
| The meadow | hoofed | 27 | 4,000 coins, 25 willow planks, 10 string |
| The den | fierce | 57 | 25,000 coins, 30 yew planks, 10 mithril bars |

- Each level is the first beast of that kind. Until its home is built a beast shares the burrows and doesn't go out.
- One goes out from each home, two from Beastmastery 40, three from 70. A click on a beast's card sends it out in place of
  the last one the hero didn't choose, else the one chosen longest ago; empty places go to the most experienced. A
  companion is with the hero, so it doesn't go out.
- Each brings back a thing of its own (`D.BEAST_FIND`, thirty) every half an hour of game time, six hours at most. Worth
  16 coins an hour for a thimblefox's string to 600 for a celestial unicorn's starfruit, and about 3,800 an hour with
  fifteen of the dearest out, against 60,000 to 167,000 for sailing a ship yourself at those levels. The bond doesn't change it.
- One button collects the farm's animals and the beasts together. Stopping one from going out, or taking it along, brings
  in what it had.
- **Older saves** have the homes for every kind they own already built, and what was waiting in the old pens goes to the
  bank once, at the old amounts.
- The five "Beast bonuses +x%" lines at 10, 30, 50, 75 and 99 were one gain that grows every level (`DQ.beastMult`, half a
  percent a level); it is one line with the skill's other steady gains now, and the numbers are the same.

Verification: `tests/sailing-beasts.cjs` (the rules, older and damaged saves, time away, forecasts), `tests/beast-homes-ui.cjs`
(the page at four window sizes). Whether choosing who goes out is a pleasure or a chore needs players.
