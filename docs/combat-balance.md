# Combat balance review (Nov 2026)

Evidence from the game's own fight forecast (96 seeded fights per row). Reproduce with:

- `node scripts/sim-bosses.cjs`: boss ladder, a plain melee hero exactly at each boss's combat requirement
- `CSCALE=1.333 COUNTER=1 node scripts/sim-bosses.cjs`: the field guide's counter build at a fair level
- `COMPARE=1 node scripts/sim-bosses.cjs`: general / counter / extra preparation / +5 levels
- `PARITY=1 node scripts/sim-bosses.cjs`: melee, ranged and magic at the same combat level
- `node scripts/sim-uniques.cjs` (new): each unique against the regular gear it replaces
- `HAND=1 node scripts/sim-bosses.cjs`: plain, Auto and a hand-set board (triggers and an Opening Move) at each gate, at 15 food and lean (`LEAN=8`)
- `REPS=40 node scripts/sim-bosses.cjs`: 960 fights a row in place of 96 (any mode), for a steadier figure while tuning
- `EDGE='{"oldtusk":{"hp":2.3,"hit":1.25}}' node scripts/sim-bosses.cjs`: try a boss edge in place of `D.BOSS_EDGE`;
  `ONLY=oldtusk,barnacle` limits the ladder (and every mode) to those rows

## Fifteen meals and softer weak spots (25 Dec 2026, programme step 9)

Owner's answers: "15 meals, first win only", "Soften both sides", "Ease floor 4, label the top"; and from 22 Dec "Soften to about
90%", "Ease one, label one".

**The simulator was wrong in three ways, all fixed.** It loaded a hand-picked list of files that left out
js/creature_roster.js and the combat arts, so it fought old numbers (Zephyrion had 1,346 health in the simulator and
1,235 in the game). It now loads the whole shipped game (`tests/page-harness.cjs`). The hero also carried the five
loaves every new hero starts with on top of the 15 fish, so every "15 food" row above this section is really 20 meals;
they are gone. And champions could never be fought in it, as nobody had beaten their kind. Rows above are kept as
history and can't be compared with these.

**What the evidence said before anything changed** (whole game, 20 meals): the plain hero won 100% of every boss fight
with 25 fish. The right weapon won 96 to 100% at most bosses even with the weak-spot bonus taken away, because the gain
is in no longer being resisted: a sword is resisted at six of the eight.

What changed:

- **Meals** (`D.BOSS_MEALS` 15, `DQ.mealCap`, `DQ.mealsLeft` in js/engine.js): 15 in a fight with a town boss until that boss is
  first beaten, by hand and by Auto-eat, live, away and in forecasts. Rematches, challenges, champions, towers and the
  Bell Raids have no limit.
- **Bosses and tower floors** (`D.TYPE_RULES.boss`): weak +20% (was +30%), with Elemental Focus +40% (+60%); resisted 85%
  (70%); no hidden 10% accuracy on a weak hit; Pin Down and Pinning Shot −12% accuracy (−25%); Keep Distance −15%
  (−30%). Old Tusk's charge is a quarter weaker against ranged (half).
- **Boss health** (`D.BOSS_EDGE`), tuned so a plain sword hero with 15 meals wins about 70%.
- **The Cairn Warden** 205 health to 164 (before scaling). **The Hollow Spire**: floor 4's health ×0.79; the top floor's health
  ×1.4 (was ×1.15), which keeps its old odds now that it resists a sword less.

| Boss | Health edge | Plain | Auto | Hand-set | Hammer or dagger | Bow | Staff | Plain, +3 levels |
|---|---|---|---|---|---|---|---|---|
| Grubnash | 3.5 to 3.25 | 10 to 68 | 8 to 68 | no abilities yet | 98 | 100 | 97 | 100 |
| Old Tusk | 2.3 to 2.36 | 44 to 69 | 45 to 71 | 74 to 95 | 91 | 100 | 49 | 100 |
| Barnacle | 1.3 to 1.47 | 58 to 68 | 72 to 72 | 95 | 96 | 45 | 97 | 98 |
| Frostmaw | 1.07 to 1.21 | 60 to 64 | 60 to 72 | 96 to 97 | 92 | 94 | 88 | 89 |
| Morwenna | 1.9 to 1.82 | 64 to 68 | 56 to 68 | 100 to 100 | 91 | 91 | 53 | 92 |
| Pyrrhax | 1.075 to 1.22 | 64 to 71 | 76 to 73 | 85 to 93 | 93 | 100 | 90 | 92 |
| Zephyrion | 1.37 to 2.02 | 93 to 71 | 91 to 72 | 99 to 95 | 74 | 100 | 92 | 91 |
| Hollow King | 1.14 to 1.25 | 67 to 74 | 66 to 67 | 88 to 90 | 81 | 100 | 92 | 84 |

Win % at the gate with 15 meals. Before is c1f6c0b on the corrected simulator. Plain and Auto after: 384 fights a figure (plus or
minus 5 points); the others 96 to 192. The other weapon kinds are held by a hero trained in them to the same level.

- **Tactics**: a hand-set board is 14 to 28 points over Auto wherever there are abilities to set, both played in the same run
  (144 fights a cell; the smallest gap is Zephyrion's, where Auto had a lucky 81%). Barnacle's two short rows were the
  simulator only changing when Auto's own pair (Brace and Shield Bash) fires. Shield Bash and Power Strike, both on his
  wind-up, win 95% against Auto's 74% (all 69 legal boards tried, the best three over 384 fights).
- **Where one weapon struggles**: an archer who never swaps has 45% at Barnacle, and a staff 49% at Old Tusk and 53% at
  Morwenna. The boss card names the weakness and offers the weapon.
- **Bows** still win about 100% at five bosses: their two guards, softened, are worth more in long fights than any weak spot.
- **Challenges**: Cairn Warden 33% to 75%; the others were 86 to 100% and are unchanged.
- **The Hollow Spire** at Combat 108: floor 3 99%, floor 4 26% to 85%, the top 51% to 51% with 15 fish, 99% with 25.
- **Champions** (first real figures, not changed): Captain Spratt (plain 4%, prepared 57%) and the Knight Who
  Stayed (0%, 54%) are near a coin toss even for a prepared hero. The other six are won 75 to 100% by the better of the two; Old
  Greymuzzle goes 75% to a plain sword and 46% to the simulator's magic build.

These are forecasts with seeded dice, not people playing.

## Boss gates back to about 70% (13 Dec 2026, owner: "Rebalance to ~70%")

The strict food ladder (4 Dec, below) had lifted the gates to 91-100% for the sim's plain hero. Each town boss now carries
a health edge in `D.BOSS_EDGE` (js/data3.js); hits were left where they were, and Grubnash has an edge for the first
time. Health was the knob because these fights are decided by food: a plain hero eats 15-18 of their 15 fish, a
prepared one about 6-11, so a longer fight costs the plain hero the fight and the prepared one only food. Raising hits
instead turned the low-hitting bosses (Grubnash 3, Old Tusk 5) into burst fights that more food could not fix:
Grubnash at max hit 4 sat at 62% plain and 81% fully prepared.

**The plain hero now holds a sword.** Since the gear was unified (every kind of one tier has the same stats) the sim's
gear loop kept the first weapon on the region's list, a warhammer, so its "plain" hero already had Grubnash's and
Barnacle's weakness (crush). Tuned to that hero, a starter-sword hero would have won 0% at Grubnash and Barnacle, 15% at
Frostmaw and 11% at Pyrrhax. `scripts/sim-bosses.cjs` now gives the plain hero the sword of the same metal (the starter
kit's weapon, and the "plain sword hero" of the 4 Dec table below); `WEAPON=hammer` gives the old hero. Grubnash's gate
hero is now combat 8 too: only Health keeps the floor of 10 (Melee and Defence 7), where every skill used to, which made
the sim's Grubnash hero combat 11.

**Late gates respaced (21 Dec 2026, polish sweep decision 28).** Pyrrhax's gate is 80 (was 85) and Zephyrion's 90
(was 95); the Hollow King stays at 97. Skyreach's and the Hollow Crown's creatures, Skyreach's two mini-bosses and
Zephyrion are drawn 5 levels lower (`D.LATE_SHIFT`, `D.shiftFoe` in js/creature_roster.js), their stats moved along
the roster's level table. Edges retuned at the new gates with `REPS=16` (384 fights): Pyrrhax 1.075 / 1.25, Zephyrion
1.37 / 1.18. Plain hero at the gate over the last two runs: Pyrrhax 70% and 66%, Zephyrion 64% (at 1.4) and 71%, the Hollow King 69% and 70%, Morwenna (unchanged) 72% and 69%.
The table below is the earlier tuning.

| Boss | Edge before (hp × / hit ×) | Edge after |
|---|---|---|
| Grubnash | none | 3.5 / 1 |
| Old Tusk | 1.8 / 1.25 | 2.3 / 1.25 |
| Barnacle | 1 / 1.5 | 1.3 / 1.5 |
| Frostmaw | 1 / 1.05 | 1.07 / 1.05 |
| Morwenna | 1.15 / 1.28 | 1.9 / 1.28 |
| Pyrrhax | 1.25 / 1.3 | 1.2 / 1.3 (raised from 60% to 70%) |
| Zephyrion | 1.2 / 1.25 | 1.55 / 1.25 |
| Hollow King | 1.05 / 1.06 | 1.14 / 1.06 |

Win % at the gate. Plain and Auto (`AUTO=1`): 960 fights (`REPS=40`), then runs of 96 (plain twice, Auto once).
Counter: the field guide's build (`COUNTER=1`, 96). Prepared: `COMPARE=1`'s alt row (Might and Haste, +3 enchantments,
a companion, 25 food; 96). Before: main at b0f56f8 with the sword hero (384 fights; counter 96); the brief's 94-100%
were the hammer hero's. After: main at ffb015a (champions, ability triggers and the Opening Move, the ranch and town
plans) plus this branch.

| Boss | Plain before | Plain after | Auto after | Counter before | Counter after | Prepared after | Fight after |
|---|---|---|---|---|---|---|---|
| Grubnash | 100 | 74 (76, 66) | 74 (73) | 100 | 100 | 100 | 114 s, 18 fish |
| Old Tusk | 97 | 70 (76, 72) | 70 (82) | 100 | 100 | 100 | 148 s |
| Barnacle | 93 | 73 (75, 73) | 83 (77) | 100 | 99 | 100 | 77 s |
| Frostmaw | 80 | 70 (68, 74) | 73 (76) | 99 | 100 | 100 | 123 s |
| Morwenna | 98 | 70 (70, 63) | 69 (60) | 100 | 98 | 100 | 79 s |
| Pyrrhax | 60 | 67 (79, 69) | 68 (68) | 100 | 100 | 100 | 106 s |
| Zephyrion | 94 | 71 (63, 67) | 73 (69) | 100 | 100 | 100 | 95 s |
| Hollow King | 83 | 70, 72 (68, 76) | 71 (74) | 100 | 100 | 100 | 116 s |

Before, with the brief's hammer hero: plain 100, 95-98, 100, 98-99, 99, 94, 91-95, 91-94; Auto 100, 93, 100, 97, 98,
96, 92, 92. `NO_PERKS=1` after (96): 72, 68, 78, 75, 73, 69, 74, 74 (the default's spread). Runs of 96 fights differ
by up to 14 points at 70%; quote the 960-fight figure. The old hammer hero (`WEAPON=hammer`) wins 100% where crush is
the weakness (Grubnash, Barnacle) and 70-97% elsewhere.

Style parity (`PARITY=1`, weaknesses and resistances removed, 96): Melee, Ranged and Magic within 13 points of each
other at every boss: 96-100% at all but Morwenna, where they are 68 / 73 / 60 (her edge is the largest of the late
bosses, and the parity hero has nothing her weakness answers).

The hand-set board (`HAND=1`, ability triggers, 15 food, 96 a cell): with Auto now near 70% at 15 food the triggers'
acceptance (hand-set 10+ points over Auto) can be read at the gate itself. It holds at six bosses (Old Tusk +27,
Frostmaw +22, Morwenna +32, Pyrrhax +10, Zephyrion +24, Hollow King +19; hand-set 88-100%). It does not at Grubnash
(+0: at combat 8 no ability has opened, so the hand-set board is empty) or Barnacle (+2, 80%: its board is Brace and
Shield Bash on the special, with no burst to put on the wind-up). At 8 food every boss is now 1-17% plain.

Things to know:

- **First hour** (`SEED=7 MIN=45 node scripts/play-first-hour.cjs`, one seeded run each, main at ffb015a): main
  challenges Grubnash at minute 15 and wins at 17. With the edge, Home's Before Grubnash steps keep the hero training
  longer, then put them in bronze armour (16.5), switch them to the warhammer (21) and slot Power Strike (23); Grubnash
  falls at minute 25.5, about eight minutes later, with no errors. If the first boss should stay a quick win, Grubnash's
  edge is the one to drop (he would go back to about 100%).
- **Mini-bosses and tower bosses are unchanged** in the game, but the sword hero shows two that the hammer hid: the
  Cairnwarden at 36% at its requirement (Ironpeak, resists slash; it was 100% with the hammer) and the Hollow tower's
  top floor at 50% (`TOWERS=1`). Slagmaw is 90%, every other mini-boss 97-100%; tower bosses elsewhere 99-100% at the
  recommended level. Follow-up: decide whether the Cairnwarden should be a gate; they were never tuned to 70%.
- **The Warden's greathelm** (22 Dec 2026; `HELM=wardens_greathelm`, `HELM_FLAT=6` for the old flat +6): its Defence now
  follows the hero's Defence level, one step behind the best plain smithed helm (6 to Defence 39, 9 at 40, 13 at 50, 18
  from 60). Win % at the gate with the region's helm / the old greathelm / the new one, one gate at a time: Barnacle 74 /
  74 / 75, Frostmaw 74 / 83 / 87, Morwenna 67 / 77 / 81-86, Pyrrhax 68 / 73 / 87, Zephyrion 69 / 80 / 87, Hollow King 72
  / 71 / 81. It cannot be worn before Defence 25, so Grubnash and Old Tusk are unchanged. Runs differ by about 4 points,
  the same set-up included: the sim is not seeded between runs.
- What this cannot tell you: whether a two-minute first boss on 18 fish feels long to a person, or how a hero who
  reaches a gate in the previous region's gear fares. Forecasts, not playtests.

## One Attack, equal weapons (4 Dec 2026, owner)

Attack is the hero's base hit: 1 at the start, +1 a level, raised by all weapon and spell damage. A weapon adds its
tier's bonus and every kind (melee, ranged, staff) of one tier has the same speed (2.0 s), hit and accuracy. Any weapon
may keep one spell ready, cast on its own timer for runes, worth about a fifth of damage. Creature health was rescaled
once by the growth in the hero's hit at the creature's level (`D.rescaleFoes`), and XP is paid on the old scale, so
fight lengths, boss odds and levelling pace stay where they were.

Plain sword hero at each gate, before and after (96 fights; win % / time):

| Boss | Before | After |
| --- | --- | --- |
| Grubnash | 100% / 16s | 100% / 13s |
| Old Tusk | 70% / 113s | 69% / 113s |
| Barnacle | 96% / 36s | 99% / 35s |
| Frostmaw | 76% / 81s | 80% / 82s |
| Morwenna | 80% / 52s | 85% / 53s |
| Pyrrhax | 76% / 87s | 80% / 85s |
| Zephyrion | 78% / 80s | 75% / 80s |
| Hollow King | 63% / 102s | 75% / 104s |

After step 2 (Defence and Health paid by the fight, automatic Second wind from Health 20), plain sword hero: Grubnash
100%, Old Tusk 73%, Barnacle 100%, Frostmaw 83%, Morwenna 83%, Pyrrhax 80%, Zephyrion 83%, Hollow King 78% (its edge
raised to 1.05/1.06; it was 90% with a free rally). Prepared: 89% to 100%. The scripted opening keeps its pace
(Grubnash minute 20, Old Tusk minute 73, 25 minutes of training for it).

Step 3, the board's Auto (`AUTO=1 node scripts/sim-bosses.cjs`, the same plain hero with Auto choosing abilities):
Grubnash 100%, Old Tusk 77%, Barnacle 100%, Frostmaw 83%, Morwenna 90%, Pyrrhax 89%, Zephyrion 84%, Hollow King 73%.
Auto's first draft slotted one answer to a special and two hitters and lost badly (Frostmaw 42%, Morwenna 44%); it
now slots both answers first.

Prepared after step 1 (COUNTER=1): 88% to 100%. Morwenna and Pyrrhax's edges were raised (1.15/1.28 and 1.25/1.3) to hold them.
What this cannot tell you: how the fights feel to a person, or whether a hand-set loadout beats these scripted ones.

## Ability triggers and the Opening Move (13 Dec 2026, owner)

`HAND=1 node scripts/sim-bosses.cjs`: each boss at its gate, the same gear and food, three boards: plain (abilities as
the game fills them), Auto (the board's Auto: the Balanced preset's triggers, no Opening Move) and hand-set (Auto's
abilities, every burst on the special's wind-up, every answer on the special, Power Strike to open). At the gate's 15
food Auto then won 90%+ at every boss (before the gates went back to about 70%, above), so the owner's acceptance (hand-set at least 10 points over Auto wherever
Auto is under 90%) is read on a lean run, 8 food (`LEAN=8`), where it is not. Two runs (96 forecast fights a cell;
rows move by up to about 10 points between runs):

| Boss | 15 food: plain / Auto / hand | 8 food, run 1: plain / Auto / hand (+) | 8 food, run 2: plain / Auto / hand (+) |
|---|---|---|---|
| Grubnash | 100 / 100 / 100 | 100 / 100 / 100 (Auto 90+) | 100 / 100 / 100 (Auto 90+) |
| Old Tusk | 97 / 97 / 100 | 28 / 36 / 64 (+28) | 27 / 35 / 57 (+22) |
| Barnacle | 100 / 100 / 100 | 97 / 98 / 98 (Auto 90+) | 98 / 97 / 99 (Auto 90+) |
| Frostmaw | 95 / 98 / 100 | 59 / 66 / 89 (+23) | 64 / 61 / 82 (+21) |
| Morwenna | 98 / 99 / 100 | 77 / 70 / 100 (+30) | 67 / 78 / 99 (+21) |
| Pyrrhax | 95 / 94 / 99 | 55 / 49 / 74 (+25) | 55 / 48 / 69 (+21) |
| Zephyrion | 93 / 98 / 98 | 46 / 46 / 64 (+18) | 45 / 49 / 74 (+25) |
| Hollow King | 91 / 90 / 98 | 30 / 30 / 58 (+28) | 34 / 44 / 56 (+12) |

The first draft only re-timed bursts and fell short (a burst moved within a fight is the same damage): with the
wind-up taking a quarter off the special, Morwenna was +0 and Pyrrhax −1. The wind-up now halves the special and
leaves no freeze or hex (`DQ.TRIG_T.stagger`, `STAGGER=` in the sim to try others). Auto and the plain hero are unchanged:
Balanced is the old rhythm and Auto takes no Opening Move (`tests/boss-auto.cjs`). What this cannot tell you: whether
players find the wind-up trigger, how the callouts feel in a long fight, or whether the best hand-set boards (other
abilities, below-a-quarter bursts with Executioner) are stronger than the one simulated.

## Boss edge (29 Nov 2026, owner: "go with your picks")

Goal: a plain hero at a boss's requirement wins about 70%, a prepared one (the field guide's counter, its ability, good
food) about 95%, so preparation matters. `D.BOSS_EDGE` (end of js/data3.js) scales each main boss's health and hits;
Grubnash, mini-bosses and towers are unchanged. Evidence (`node scripts/sim-bosses.cjs`, `COUNTER=1 node
scripts/sim-bosses.cjs`, 96 seeded fights per row; rows move by up to about 10 points between runs because the bosses
share one random sequence):

| Boss | Edge (hp × / hit ×) | Plain at requirement | Prepared at requirement |
|---|---|---|---|
| Grubnash | – | 100% | 100% |
| Old Tusk | 1.8 / 1.25 | 68% | 100% |
| Barnacle | 1 / 1.5 | 99% | 94% |
| Frostmaw | 1 / 1.05 | 68% | 100% |
| Morwenna | 1.1 / 1.25 | 76% | 90% |
| Pyrrhax | 1.1 / 1.25 | 77% | 100% |
| Zephyrion | 1.2 / 1.25 | 70% | 100% |
| Hollow King | – | 69% | 98% |

Barnacle stays easy: its field-guide counter (magic with Spark at combat 25) loses faster than plain melee as the boss
gets tougher, so a harder Barnacle would punish the player who followed the advice. Style parity (PARITY=1): every
style wins 75–100% at each boss from Old Tusk on. Forecasts, not playtests.

## Findings and changes

| Finding | Change |
|---|---|
| Without abilities, bosses from Frostmaw on dropped from 99% to 0–11% wins: their special attacks are built around Brace, and a player who never opened Abilities hit a wall. | Empty ability slots fill when a fight starts, with abilities you already have, Brace first, and a log line says so. A chosen ability is never replaced; removing one yourself turns this off (`settings.autoAbil`). |
| The Hollow King's first form resisted every magic element and its last form resisted Aether, so a mage's best spell was resisted for two thirds of the fight (counter build 28%, melee 98%). | The final form no longer resists aether. Every style now has one weak form and at least one neutral one: melee crush (weak, resisted, resisted), magic aether (resisted, weak, neutral), ranged pierce (neutral, resisted, weak). |
| Preparation advice only noticed empty armour slots, so a hero in the previous region's gear (Hollow King 61%) was told only to rest. | Advice now names a clearly stronger weapon or armour piece (20%+) you own, or the local shop's upgrades and their price. |
| The Berserker's torc did almost nothing in practice: auto-eat keeps health high, so Fury rarely engaged (0% faster kills). | Fury is now +10% damage always, rising to +40% as health falls (7% faster kills, less food). |

## After

Boss ladder (plain melee at the requirement, abilities filled as in game, 15 food):

| Boss | Combat | Win | Food per kill | +3 levels |
|---|---|---|---|---|
| Grubnash | 8 | 100% | 1.3 | 100% |
| Old Tusk | 18 | 100% | 8.0 | 100% |
| Barnacle | 25 | 100% | 5.7 | 100% |
| Frostmaw | 45 | 86% | 13.8 | 95% |
| Morwenna | 65 | 95% | 9.3 | 99% |
| Pyrrhax | 85 | 97% | 11.7 | 98% |
| Zephyrion | 95 | 90% | 11.4 | 98% |
| Hollow King | 97 | 61% (rune gear) / 98% (astral gear) | 14.5 | 68% |

Field-guide counters at a fair level win 100% from Grubnash to Zephyrion with roughly half the food of a plain build;
the Hollow King stays the final test at 80% (89% at +3). Preparation therefore changes safety and cost rather than
being a lock, and the final boss still rewards gear and levels.

Style parity (weaknesses removed, same combat level): all three styles win 96–100% at every boss from Old Tusk on.
They stay distinct: ranged kills fastest with steady hits, magic hits hardest but misses more, melee has the
strongest abilities and shields.

Unique gear: every unique now shows a measurable benefit in its niche (faster kills, less food, or a higher boss
win rate); see `node scripts/sim-uniques.cjs`. Early trophies (chief's helm, tusk charm) stay small by design.

Companions: the four combat tricks (Heckle, Charge, Cold shoulder, Ember breath) are modest and verified in live
play by `tests/ui-effects.cjs`; no change.

Early bosses (Grubnash, Old Tusk, Barnacle) stay forgiving at their requirement for accessibility; their cost shows in
food per kill rather than in losses.

## Mini-bosses (Nov 2026)
The climb from Grubnash (level 12, challenge from Combat 8) to Old Tusk (level 26, from Combat 18) had no named steps. Mossbarrow now has two challenges (`js/minibosses.js`), fought directly from the Challenges strip and never in random encounters:

| | level | challenge from | special | weak / resists | first victory |
|---|---|---|---|---|---|
| Gnarlroot | 18 | Combat 13 | Root snare every 4th attack (x1.4) | fire, slash / crush, pierce | Iron shield |
| The Rookmother | 22 | Combat 16 | Diving strike every 3rd attack (x1.4) | pierce, storm / crush | Iron platebody |

`node scripts/sim-bosses.cjs` (ladder now includes mini-bosses, marked ·) at the requirement with region melee gear: Grubnash 100% (1.3 food/kill), Gnarlroot 100% (7.8), Rookmother 100% (9.2), Old Tusk 100% (8.6). Each is a real food-and-preparation step without being a wall. Quests: Roots in the Orchard (Granny Bramble, Hero 12) and The Rookmother (Hunter Wynn, Hero 15).

## One scale for all three styles (Nov 2026)
Ranged and Magic used to count 1.5x in the combat level, earn 4 XP per damage (Melee 2) and have gear, spells and abilities at 1.5x the sword levels. Measured as fighting needed to reach each boss requirement, a bow or staff hero needed 1.0x (Grubnash), 1.7x (Barnacle), 2.5x (Morwenna), 4.3x (Pyrrhax) and 2.5x (Hollow King) the damage dealt of a sword hero, and could only reach combat 97 with every skill at 98-99.

Now all three use the same combat-level weight (0.65 per level), the same 4/3 effective level, and the same XP per hit (2 offensive, or 4 Defence when defensive). Bows and staves equip at the sword tiers (1, 10, 20, 30, 40, 50, 60); spells at Magic 1, 12, 26, 42, 56; Alchemy at 16 and 40; Aimed Shot 4, Pin Down 18, Keep Distance 30, Elemental Focus 8, Arcane Ward 22; robes 1, 15, 30, 45. Existing Ranged and Magic levels are kept, so those heroes only get stronger.

`PARITY=1 node scripts/sim-bosses.cjs` (same level in every skill, shield for everyone since nothing is two-handed, weaknesses removed): ranged and magic win 100% at every boss, melee 86-100% (Frostmaw 86%, Pyrrhax 91%). Melee is slightly behind but has no running cost; arrows and runes do. The melee ladder is unchanged. Gear bonuses are now labelled Accuracy and Power.

## The fighting skills' eight milestones (4 Dec 2026, step 6)

Melee, Ranged and Magic now show eight milestones in the perk reference like the other skills: five from the reward
table and three decisions of their own. No reward was removed; the ones no longer shown as milestones still unlock at
their level and are still announced by the level-up note.

| Skill | Before (ten steps shown) | After (eight shown; **bold** = the skill's own decision) | Still unlock, not shown as milestones |
|---|---|---|---|
| Melee | 10 Footwork drills · 20 Heavy drills · 30 Heavy Swing · 40 Bleeding Edge · 50 Guard Breaker · 60 Bounties · 70 Cleave · 80 Battle Rhythm · 90 Bloodlust · 99 Melee mastery | 10 Footwork drills · 20 Heavy drills · **20 Climb the duelling circuit** · **40 Choose Feint or Power Strike** · 60 Bounties · 70 Cleave · **80 Look for the champion's wrap** · 99 Melee mastery | 30 Heavy Swing · 40 Bleeding Edge · 50 Guard Breaker · 80 Battle Rhythm · 90 Bloodlust |
| Ranged | 10 Quick nocks · 20 Long draws · 30 Keep Distance · 40 Yew bows · 50 Magic bows · 60 Bounties · 70 Volley · 80 Heavy Draw · 90 Deadeye · 99 Ranged mastery | 10 Quick nocks · 20 Long draws · **20 Shoot for rank** · 30 Keep Distance · **40 Open with Steady Aim** · 60 Bounties · **80 Look for the arrow that came back** · 99 Ranged mastery | 40 Yew bows · 50 Magic bows · 70 Volley · 80 Heavy Draw · 90 Deadeye |
| Magic | 10 Quartz runes · 20 Careful transmuting · 30 Maple staves · 40 High Alchemy · 50 Quick transmuting · 60 Bounties · 70 Overcharge · 80 Kindled Runes · 90 Spell Echo · 99 Magic mastery | **1 Ready a spell beside any weapon** · 10 Quartz runes · 20 Careful transmuting · **20 Sit the examination** · 40 High Alchemy · 60 Bounties · **80 Look for the spark that would not go out** · 99 Magic mastery | 30 Maple staves · 50 Quick transmuting · 70 Overcharge · 80 Kindled Runes · 90 Spell Echo |

Athleticism's eight are listed in docs/skill-depth.md with the skill.

## Athleticism and recovery (4 Dec 2026, step 7 and the owner's follow-up)

- Speed and Dodge were each +0.15% a level on the accuracy and defence rolls (+14.7% at 99). Since 13 Dec 2026 (below)
  Speed is attack speed and Dodge shrugs off boss specials. The gate figures above (plain about 70%, prepared about
  95%) are measured at Athleticism 1, where neither stat does anything.
- Recovering from a defeat lasts five minutes, 0.8% shorter per Recovery level (about one minute at 99). While it lasts
  the hero cannot fight, drill, scout or take a ladder go; every other task takes twice as long, and queued skills carry
  on. A queued fight waits.
- What this does not tell you: whether a late-game hero with Speed and Dodge near 99 makes the last bosses too safe.
  `ATH=<level> node scripts/sim-bosses.cjs` now gives the hero Athleticism and all three stats at that level.

## 13 Dec 2026: Speed and Dodge get their own jobs

The owner chose to stop Athleticism repeating accuracy and Defence (docs/redundancy-matrix.md, "Fix all three").
Speed is now attack speed +0.1% a level (9.8% less time between attacks at 99, a factor in `DQ.combatInterval`). Dodge
is a +0.3% a level chance (29.4% at 99, `DQ.athShrug`) that a boss's, mini-boss's or tower boss's special lands as an
ordinary blow: it rolls to hit like any blow, hits for an ordinary amount and leaves no freeze or hex. It is rolled
after Shield Bash and Arcane Ward have answered, so it never wastes an answer. At level 1 neither changes anything and
Dodge rolls no dice, so the plain hero's fights are the same fights.

`REPS=12 GATE_ONLY=1 node scripts/sim-bosses.cjs` (288 forecast fights a cell), each town boss at its gate, all three
stats at the level named, old rules against new:

| boss | Ath 1 old / new | Ath 30 old / new | Ath 60 old / new | AUTO Ath 1 | AUTO Ath 30 | AUTO Ath 60 |
|---|---|---|---|---|---|---|
| Grubnash | 77 / 73 | 84 / 84 | 90 / 93 | 71 / 71 | 85 / 88 | 89 / 94 |
| Old Tusk | 71 / 69 | 87 / 84 | 91 / 88 | 69 / 75 | 82 / 82 | 92 / 88 |
| Barnacle | 73 / 70 | 81 / 79 | 87 / 81 | 80 / 77 | 89 / 83 | 92 / 86 |
| Frostmaw | 74 / 72 | 82 / 79 | 91 / 84 | 66 / 70 | 82 / 77 | 92 / 85 |
| Morwenna | 63 / 69 | 75 / 80 | 86 / 84 | 67 / 69 | 77 / 80 | 87 / 88 |
| Pyrrhax | 69 / 70 | 83 / 76 | 90 / 83 | 73 / 68 | 80 / 78 | 88 / 83 |
| Zephyrion | 73 / 74 | 81 / 82 | 88 / 84 | 73 / 70 | 77 / 78 | 90 / 87 |
| Hollow King | 68 / 70 | 78 / 77 | 88 / 82 | 66 / 76 | 81 / 81 | 90 / 80 |
| mean | 71.0 / 70.9 | 81.4 / 80.1 | 88.9 / 84.9 | 70.6 / 72.0 | 81.6 / 80.9 | 90.0 / 86.4 |

The plain hero is unchanged (the Ath 1 differences are run-to-run noise: forecasts are seeded by the whole save,
timestamps included, so two runs of the same code differ by a few points). Trained Athleticism helps about as much as
before at 30 and a little less at 60, and no gate is skipped (nothing above 94%). Default, COUNTER, COMPARE, PARITY,
AUTO and NO_PERKS runs before and after show only that noise. These are simulations, not playtests: they cannot say
whether a shrugged special reads clearly on the stage or whether quicker attacks feel quicker.

## 4 Dec 2026: food ladder and named armour

`node scripts/sim-bosses.cjs` before and after the strict food ladder (each fish +1 healing in Cooking order) and the
named-armour cut. Plain hero at the gate: Old Tusk 77% to 92%, Frostmaw 89% to 98%, Morwenna 84% to 97%, Pyrrhax 81% to
98%. Old Tusk's own health and damage were left as they were: cutting them too would make a plain hero's win certain.
This is a simulation, not a playtest; it cannot say whether the fights feel shorter.

## 25 Dec 2026: four ways to cast a spell

`MAGIC=gate SHAPE=<plain|heavy|linger|thrift|twin> REPS=6 node scripts/sim-bosses.cjs`: the plain hero with a sword, 15 meals and a
spell kept ready, Magic at the boss's own gate level, cast each way (the simulation allows a way before its level, so the first
rows show the shape of it and not something a hero could do yet). A hero with a spell ready already wins nearly every gate, so the
wins hardly tell the ways apart; meals and seconds do.

| boss | as it's written | Heavy | Lingering | Thrifty | Twin |
|---|---|---|---|---|---|
| Barnacle | 97%, 10.4 meals, 56 s | 99%, 10.1 meals, 55 s | 100%, 9.5 meals, 52 s | 98%, 10.2 meals, 56 s | 99%, 10.1 meals, 55 s |
| Frostmaw | 100%, 10.5 meals, 86 s | 100%, 10.3 meals, 84 s | 100%, 9.9 meals, 80 s | 99%, 10.7 meals, 87 s | 100%, 10.1 meals, 81 s |
| Morwenna | 99%, 9.3 meals, 55 s | 99%, 9.6 meals, 56 s | 100%, 8.9 meals, 53 s | 99%, 9.4 meals, 56 s | 99%, 9.5 meals, 55 s |
| Pyrrhax | 99%, 9.9 meals, 75 s | 99%, 10.0 meals, 74 s | 99%, 10.1 meals, 74 s | 99%, 10.6 meals, 78 s | 99%, 9.8 meals, 74 s |
| Zephyrion | 98%, 10.5 meals, 76 s | 99%, 10.4 meals, 75 s | 99%, 10.8 meals, 76 s | 97%, 10.8 meals, 77 s | 99%, 10.8 meals, 76 s |
| Hollow King | 97%, 10.1 meals, 83 s | 99%, 10.6 meals, 83 s | 99%, 10.3 meals, 82 s | 99%, 11.1 meals, 88 s | 97%, 10.3 meals, 85 s |

Every way is within 3 points of the plain cast at every boss, and within 7% of its time (Thrifty up to 6% slower for its free casts, Lingering up to 7%
quicker). It is a simulation: it can't say whether they feel different.

## 25 Dec 2026: how you stand and how the second wind comes

The two guards and the two extra second winds (js/stances.js) are meant to be trades. `REPS=12 GATE_ONLY=1 node
scripts/sim-bosses.cjs`, a plain hero at each town boss's gate with 15 meals, before and after they went in: 71/71, 72/72, 65/66,
71/67, 72/69, 74/74, 77/76, 73/76. Nobody who leaves them alone fights any differently.

The bosses where all four are open, `REPS=20`, win rate:

| boss | plain | Give ground | Dig in | Come back swinging | Get up twice | Auto |
|---|---|---|---|---|---|---|
| Pyrrhax | 69% | 77% | 75% | 73% | 72% | 74% |
| Zephyrion | 79% | 76% | 75% | 75% | 73% | 75% |
| Hollow King | 70% | 74% | 66% | 68% | 74% | 68% |

(Give ground and Dig in are from the `REPS=12` run.) All of that is inside the few points two runs of the same code differ by. Giving
ground makes the fights 5 to 7% longer. Digging in earns its place only when Shield Bash is left out: with Power Strike, Brace and
Execute the three bosses go from 57%, 49% and 61% to 71%, 69% and 69%, which is about what the bash gives anyway.

On ordinary creatures (heroes at 42, 60 and 80 against creatures up to 30 levels over them, 96 fights each) every fight was won either
way. Giving ground used 10 to 50% less food and took 5 to 20% longer, so it's a choice for a long night on something hard.

These are simulations. They can't say whether the choice feels worth making.

After the batch: `tests/boss-auto.cjs` passes (20 rows, Auto never more than 10 points under the plain hero), and trained Athleticism
(`ATH=30 REPS=8 GATE_ONLY=1`) wins 77 to 82% at the eight gates, so it still skips none.

At the Careful pace (it retreats at 40%, so every second wind brings you to a little over that) the three kinds, `PACE=careful REPS=8`,
Pyrrhax and the Hollow King: back to half 86% and 89%, swinging 88% and 87%, twice 92% and 90%. The card says "nearly half" there.
