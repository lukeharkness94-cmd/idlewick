# Evidence, December 2026 (step 3 of the programme)

Measured on 23 December 2026, before any tuning. No balance was changed for it. It replaces docs/economy-evidence.md, whose bot stopped
at 24 hours and knew nothing of houses, town improvements, Masterwork or the later prices. All of it is simulation: it says what
the numbers do, never whether they feel good.

| Question | Answer |
| --- | --- |
| Is rent the fountain? | No. It is about 8% of what a late hero earns. Selling what the hero gathers and makes is about three quarters. |
| Do coins pile up? | Yes. From about 135 hours of work nothing waits for coins. By 450 hours the hero holds 60 to 70 million, and everything in the game costs 21 million. |
| Is Scholarship's XP broken? | Yes. 99 takes about 10,300 hours. The other skills measured take 23 to 228. (Fixed in step 5: about 195.) |
| Is Enchanting hollow at the start? | Yes. Nothing repeats before level 25, and getting there is 760 presses of one button. (Fixed in step 5: shards from level 1.) |
| Do the first two hours hold together? | Mostly. There is always a next step and nothing breaks, but the road to Grubnash is one long fight, almost nothing gets made, and four of Home's steps send you somewhere you can't do them. (Since fixed: the steps by 24 Dec, and by 1 Jan the fighting comes in stretches of 2 to 4½ minutes; see The road to Grubnash on 1 January.) |
| Do quests stall between combat 65 and 80? | Not there in particular. Every stretch from Cold Edge on has 20 to 40 hours of fighting and about half an hour of quest work. |

## Coins

`node scripts/sim-late-economy.cjs player checkin 45 7` and `player keen 32 7`. Each plays one hero from a new save by the game's own
clock and rules: the check-in player has an hour a day at the screen, the keen one four, and the rest of the day is worked away in a
queue. They split their hours between twelve skills, no skill over 18%, gather what they make, sell what they don't need, collect rent
and buy the cheapest thing first.

| Hours of work | Check-in: coins an hour | rent | coins held after | Keen: coins an hour | rent | coins held after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 50 | 9,075 | 9% | 14,133 | 6,439 | 1% | 19,592 |
| 50 to 100 | 24,093 | 17% | 264,719 | 33,972 | 14% | 107,832 |
| 100 to 150 | 84,804 | 11% | 543,676 | 56,841 | 20% | 506,818 |
| 150 to 200 | 81,991 | 16% | 4,566,009 | 91,547 | 11% | 4,462,583 |
| 200 to 300 | 182,065 | 8% | 19,594,191 | 169,691 | 9% | 17,654,744 |
| 300 to 400 | 307,756 | 7% | 48,718,293 | 286,403 | 7% | 41,869,196 |
| 400 on | 505,261 | 7% | 69,476,832 | 276,332 | 7% | 61,651,510 |

The agreed rule was to cut rent only if it was over a third of late coins **and** coins were left with nothing to buy. The second is
true and the first is not, so rent stays as it is. One day of the 59 past hour 100 went over a third (35%), when the hero's
work went into stock instead of sales.

The first runs let the hero mine for over half the time, and gave the same answer (89 million held after 590 hours, rent 8%).

### What there is to buy

| | Coins | Hours to earn it at 100 to 150 h | at 200 to 300 h | at 400 h |
| --- | ---: | ---: | ---: | ---: |
| Town improvements, all forty | 10,260,000 | 145 | 58 | 26 |
| Masterwork I to III, one astral weapon | 4,680,000 | 66 | 27 | 12 |
| House upgrades | 2,031,300 | 29 | 12 | 5 |
| Cottage, rooms and fittings | 878,350 | 12 | 5 | 2 |
| Studies | 800,750 | 11 | 5 | 2 |
| Tools | 636,350 | 9 | 4 | 2 |
| Town houses | 549,000 | 8 | 3 | 1 |
| Restorations and grand openings | 504,325 | 7 | 3 | 1 |
| Anvils and hammers | 422,850 | 6 | 2 | 1 |
| Workshop ranks | 208,250 | 3 | 1 | 1 |
| Decor, barber and tailor | 103,600 | 1 | 1 | under 1 |
| Farm plots and pens | 94,050 | 1 | 1 | under 1 |
| **Everything** | **21,168,825** | **299** | **120** | **54** |

What holds late purchases up is the skill to make their materials (magic planks, adamant and runite bars), never the coins. The one
thing that asks for coins again and again is a Bell Raid, at 25,000: under a tenth of an hour's work by then.

### An hour's work, coin for coin

`node scripts/sim-late-economy.cjs rates 30 50 70 85 99`: the best job in each skill, with every ingredient gathered first by the same hero.

| Level | Best jobs | Mining | Rent, all houses reached | with every upgrade |
| --- | --- | ---: | ---: | ---: |
| 30 | Stonebread 132,000, Smithing 46,000 | 46,000 | 2,000 | 5,000 |
| 50 | Stonebread 154,000, Mucklefen observations 107,000 | 86,000 | 3,800 | 9,500 |
| 70 | Adamant dagger 396,000, Hollow Crown observations 316,000 | 307,000 | 11,300 | 28,250 |
| 85 | Runite dagger 1,230,000 | 926,000 | 18,300 | 45,750 |
| 99 | Starmetal dagger 14,500,000, Astral dagger 4,450,000 | 2,430,000 | 18,300 | 45,750 |

At 99, nine hours of mining voidstone pays for everything in the game.

Prices that stand out from their neighbours:

- **Daggers** take one bar and sell for half as much again, per bar, as a sword, and about double a platebody. The Starmetal dagger is
  the extreme: 77,630 coins every 19 seconds.
- **Stonebread** (Cooking 22, two loaves and a coal) sells for 180, and nothing else a hero can make pays better until past level 60.
- **Observations** turn bread into late materials early: Mucklefen's at Exploration 35 bring gloomwood logs (level 95) and the Hollow Crown's
  at 65 bring voidstone.
- **A town's takings** pay a coin every five minutes. That is twelve an hour at every stage of the game.

### Late selling prices: three lower lists tried (24 Dec 2026, step 4)

**The owner chose "Late gear" on 24 December; it is in the game (`js/late_prices.js`, `tests/late-prices.cjs`).**

`node scripts/sim-late-economy.cjs rates` under each list, then the same two players as above (the lists were in `scripts/price-plans.cjs`, last in commit 585cbe7); prices only go
down. The best hour each skill can earn at 99 with the best tools, every ingredient gathered first:

| | Today | Outliers (10 prices) | Late gear (82) | All late goods (138) |
| --- | ---: | ---: | ---: | ---: |
| Enchanting | 14,735,050 | 13,954,383 | 2,081,594 | 1,174,569 |
| Smithing | 4,575,235 | 3,392,464 | 628,158 | 452,311 |
| Crafting | 2,409,023 | 2,409,023 | 1,336,037 | 890,029 |
| Mining | 2,401,585 | 2,401,585 | 2,401,585 | 768,760 |
| Thieving | 1,457,090 | 1,457,090 | 1,457,090 | 1,457,090 |
| Woodcutting | 1,155,980 | 1,155,980 | 1,155,980 | 786,985 |
| Coins held at the end, keen player | 74,279,366 | 77,727,311 | 73,140,630 | 70,041,450 |
| Coins held at the end, check-in player | 72,056,246 | 67,368,040 | 65,704,861 | 60,861,656 |

- **Lower prices don't stop coins piling up.** Whichever list is used, both players end with tens of millions, because there is only 21 million to spend and
  nothing they want waits for coins after about hour 135. New things to spend on (steps 5 to 11) are what would change that.
- **One job is far out of line.** Starmetal gear sells for 2.3 times its parts, voidsteel for the same, and the astral pieces under them for 6 to 13 times theirs, so an hour of it pays for
  two thirds of everything in the game. Neither test player can show this: they never
  learn Enchanting (or Herbalism, Sailing and Beastmastery), so their coins come from mining, fishing, fighting and early smithing.
- "Outliers" lowers the daggers and Stonebread, and the next piece of starmetal takes their place, so it fixes nothing.
- "Late gear" lowers 77 weapons, pieces of armour and jewellery made at level 60 and up, to half as much again as their materials plus a wage, and with them the four early daggers
  and Stonebread (180 to 45). Nothing gathered or found changes.

A selling price also sets what alchemy pays, what an order pays and what a market trader offers, so those fall with it for the same 82 items, found ones included. Rarity frames, shop prices, the pedlar's prices and what Masterwork costs stay as they were.

### With every restored town a market town (24 December, programme step 6)

`SPEC=market node scripts/sim-late-economy.cjs player keen 32 7`, against the same player just before the change (main at 85ba03a). A
market town's shop is 10% cheaper to buy from and pays 10% more, and each improvement built there adds 1%. This is the speciality
that touches coins most, so it is the worst case.

| | Before | Market towns |
| --- | ---: | ---: |
| Coins earned in 469 hours of work | 66,800,000 | 76,800,000 |
| Coins held at the end | 58,075,235 | 64,369,598 |
| Spent on town improvements | 4,875,903 | 7,059,198 |
| Hollow King beaten after | 439 h | 454 h |

One run of each, and the two players' days drift apart after the first week, so read it as "about a tenth more coins". It doesn't change
the finding above: coins pile up from about hour 135 whatever a town is known for. Craft towns can't be tested this way, because
neither player takes orders; each fully improved craft town adds 10% to what an order pays, so 80% with all eight.
They have a test of their own in docs/economy-evidence.md (With craft towns).

### Left out

Sailing, Beastmastery, the Bell Raids, guild quests and the Notice board's orders (docs/economy-evidence.md) are not played, and
Enchanting and Herbalism are never reached. All but the raids would add coins, so the pile is, if anything, understated.
Materials a building needs are bought in at their sale price once the hero could make or gather them.

## Skills: hours to 99

`node scripts/sim-skill-hours.cjs`: the best repeatable job at each level, with no tools, perks or restorations. Skills that make things
count only bench time, so their real figure is higher.

| Skill | to 30 | to 60 | to 99 | Longest stretches with nothing new |
| --- | ---: | ---: | ---: | --- |
| **Scholarship** | 50 | 1,045 | **10,327** | 30 to the end |
| **Enchanting** | from 25 by hand | 19 from there | 87 | start to 25, 25 to 52, 52 to 72 |
| Thieving | 3 | 35 | 228 | none of 8 or more |
| Exploration | 2 | 22 | 141 (104 with every ruin's shortcut; 107 after step 7, 24 Dec, with every quicker way) | 65 to the end (closed by the long walks at 70, 80 and 90) |
| Mining | 2 | 21 | 131 | 46 to 55 |
| Herbalism | 2 | 21 | 96 | 35 to 52 |
| Carpentry | 2 | 16 | 86 | 82 to the end, 38 to 52, 68 to 82 |
| Fishing | 1 | 13 | 80 | none of 8 or more |
| Woodcutting | 2 | 14 | 80 | 30 to 40 |
| Athleticism | 2 | 15 | 66 | 60 to 80, 80 to the end |
| Cooking | 1 | 9 | 55 | none of 8 or more |
| Smithing | 1 | 8 | 24 | none of 8 or more |
| Crafting | 1 | 7 | 23 | none of 8 or more |

**Scholarship.** All 31 studies together pay 179,820 XP, which is level 34. They take 33 hours of one slot and 800,750 coins, and the
last tier opens at 30. After that only Field notes repeats, at 1,000 to 4,000 XP an hour, and 99 needs 32.9 million. For 99 to take 150 to
250 hours, Field notes has to pay about 40 to 70 times what it pays now.

**Enchanting.** Before 25 the only thing that pays is ranking up worn gear by hand: 760 presses on 152 different pieces, 760 gems and
11,400 runes. From 25 to 52 there is one repeatable recipe (Quartz emerald), and it stays shut until a study is done. From 60 on the pace is fine.

### After step 5 (24 December)

| Skill | to 30 | to 60 | to 99 | Longest stretches with nothing new |
| --- | ---: | ---: | ---: | --- |
| Scholarship | 10 | 55 | 193 | none of more than 10: a shelf of books every ten levels from 40 |
| Enchanting | 2 | 21 | 85 | 57 to 67 |
| Carpentry | 2 | 16 | 84 | none of 8 or more |

Scholarship's hours are one slot on Field notes. The 54 studies and books together pay 10.7 million XP (level 78) in 217 hours of one slot.
Carpentry's joinery and furniture are once each, so its hours are still sawing.

**Bosses** (`sim-bosses.cjs`, REPS 6 and 8, at each gate). The plain hero is unchanged at 63 to 78%. A weapon with the boss's element on it
wins 69 to 100%, the same ceiling as today's best preparation (97 to 100%); step 9 brings that ceiling down. Restoring every town up to the
boss's own already lifts the plain hero to 76 to 99%; carved gateposts beside every one of those buildings add up to 7 points more
(`RESTORED=1`, `RESTORED=posts`).

**Sailing against Fishing**, coins an hour at the same level with every haul sold:

| Level | 40 | 52 | 64 | 78 | 90 | 99 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Before | 51% | 32% | 52% | 30% | 32% | 28% |
| After | 51% | 41% | 52% | 43% | 51% | 44% |

## Ships on a route and beasts that go out (25 December, programme step 10e)

What they bring in an hour of game time, whatever the hero is doing, away included. The ships are the ones a hero of that level can
have, on the routes they pick for themselves; the beasts are the best of those they could have caught, everything they bring sold.

| Sailing | Ships on a route | Coins an hour, bringing coins | Goods at their shop value | The best trip sailed by hand |
| --- | ---: | ---: | ---: | ---: |
| 25 | 1 | 850 | 120 | 13,600 |
| 45 | 2 | 2,200 | 460 | 22,700 |
| 65 | 3 | 4,900 | 2,200 | 55,600 |
| 75, with the Late Arrival | 4 | 10,400 | 5,900 | 61,800 |
| 85 | 5 | 18,800 | 9,300 | 92,300 |
| 99 | 5 | 27,900 | 14,200 | 167,500 |

| Beastmastery | Going out | Coins an hour |
| --- | ---: | ---: |
| 20 | 2 | 70 |
| 40 | 7 | 410 |
| 57 | 9 | 970 |
| 75 | 15 | 2,000 |
| 99 | 15 | 3,800 |

Together that is under 32,000 an hour at the very end, against 276,000 to 505,000 for everything else a late hero does (the first table),
so it doesn't change the finding there: coins already pile up from about hour 135. Every house's rent, at full upgrade, is 45,750. Goods
are worth less than coins on purpose: they are for heroes who want what the island has.

Hours to 99 in Sailing on the best trip at each level: 97 before the change and 97 after. The old fittings, hired crew and voyage orders
added 1 to 3% to a trip, except deck weapons, which added 15 to 45% to its main fish and nothing else.

## Step 10, end to end (26 December)

The end of step 9 (86aeacf) against the end of step 10 (80f0089): the shared cuts, the places of your own, the made-to-order pieces, the
training choices, the fleet and the beasts' homes, and the weapons.

**Hours to 99** (`sim-skill-hours.cjs`, the best repeatable job at each level, no tools). Every road to 99 is within 5% of what it was
(Crafting and Cooking move most, about 4%); Thieving reaches 60 four hours sooner.
Sailing and Beastmastery are measured in their own section above.

| Skill | To 30, before | after | To 60, before | after | To 99, before | after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fishing | 1 | 1 | 12 | 12 | 80 | 81 |
| Woodcutting | 2 | 2 | 14 | 14 | 80 | 80 |
| Mining | 2 | 2 | 21 | 21 | 131 | 133 |
| Thieving | 3 | 3 | 35 | 31 | 228 | 222 |
| Cooking | 1 | 1 | 9 | 9 | 55 | 53 |
| Smithing | 1 | 1 | 8 | 8 | 24 | 24 |
| Crafting | 1 | 1 | 7 | 7 | 23 | 22 |
| Carpentry | 2 | 2 | 16 | 16 | 84 | 86 |
| Herbalism | 2 | 2 | 21 | 20 | 95 | 93 |
| Enchanting | 2 | 2 | 21 | 21 | 85 | 84 |
| Exploration | 2 | 1 | 20 | 19 | 116 | 114 |
| Athleticism | 2 | 2 | 15 | 15 | 66 | 64 |
| Scholarship | 9 | 9 | 55 | 55 | 189 | 193 |

**Coins** (`sim-late-economy.cjs`, one run each, so a tenth either way is luck). The players use none of the new places, so this shows
what the cuts did and nothing about what the places add.

| | Before | After |
| --- | ---: | ---: |
| Keen, 32 days: hours of work, coins held | 468, 58.5 million | 478, 59.5 million |
| Check-in, 45 days: hours of work, coins held | 456, 46.5 million | 465, 39.9 million |

Nothing waits for coins from about 145 hours (keen) and 180 (check-in), as before.

**Bosses** (`REPS=40 sim-bosses.cjs`, 960 fights a row, a plain hero with 15 meals at each gate).

| | Grubnash | Old Tusk | Barnacle | Frostmaw | Morwenna | Pyrrhax | Zephyrion | Hollow King |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Before | 69% | 72% | 67% | 68% | 70% | 74% | 74% | 71% |
| After | 69% | 70% | 68% | 68% | 67% | 73% | 73% | 70% |

**Weapons.** The combat numbers of every weapon, plain, finished and enchanted (401 setups), are the same before and after the weapons step.

**What a player meets**, before the programme and now: automatic perks with names, 203 and none (one steady line a skill); lucky extras an
action can roll, four and one; ways of working beside Standard, 48 over 19 skills and 28 over 14; systems on one weapon, six and three.

## The road between the gates

`node scripts/sim-late-economy.cjs road`: a well-fed, well-dressed hero who does nothing but fight.

| Gate | Combat | Hours since the last gate | Quests in that town | Hours of work in them | Their Melee XP against what the gate needs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Grubnash | 8 | 0.3 | 31 | 0.1 | 459% |
| Old Tusk | 18 | 0.3 | 17 | 0.5 | 109% |
| Captain Barnacle | 25 | 0.3 | 16 | 0.4 | 186% |
| Frostmaw | 45 | 6.8 | 12 | 0.4 | 25% |
| Morwenna | 65 | 20.8 | 10 | 0.5 | 14% |
| Pyrrhax | 80 | 26.3 | 10 | 0.5 | 19% |
| Zephyrion | 90 | 33.3 | 12 | 0.6 | 38% |
| The Hollow King | 97 | 41.3 | 9 | 0.6 | 40% |

Guild quests are left out, and restorations, hosting, crops and visits are not timed, so the work is a little understated. The stretch
from 65 to 80 fits the climb around it and needs no extra quests of its own. Mucklefen's and Smeltham's quests are the thin ones: they
pay for 14% and 19% of the road, where the last two towns pay for about 40%.

## The first two hours

`MIN=120 SEED=7 OPENING=kitchen` and `SEED=11 OPENING=timber`, `node scripts/play-first-hour.cjs`, in a real browser at 1920 × 1080. The
script presses Home's gold button and nothing else. Where that leads nowhere it does what a person would: Something else, buy the
named thing in the shop, work the best spot open until the asked-for one opens, or fight. `DEAD END`, `NO PROGRESS` and `TOO EARLY` in its
log mark each time it had to.

| | 19 Dec | 22 Dec | Kitchen, now | Timber, now |
| --- | ---: | ---: | ---: | ---: |
| Notes in two hours | 399 | 377 | 393 | 378 |
| of them on screen (the rest go to the bell) | | | 271 | 264 |
| Full-screen moments | 17 | 13 | 13 | 16 |
| Grubnash beaten, minute | 24 | 37 | 42 | 62 |
| Old Tusk beaten, minute | 74 | 80 | 110 | 113 |
| Minutes spent making anything | | | 5 | 3.5 |
| Minutes on mudlings, the starter creature | | about 20 | 24 | 38.5 |
| Choices asked | | | 1 | 1 |

The script changed between the columns (it no longer skips the shop, and it hunts and fishes where Home asks), so the boss times are
not like for like. The shape is the same in every run.

- **Notes.** About three a minute, two of them on screen. More than half of those are "New item discovered" and "Field guide", which nobody
  can act on.
- **The first boss.** From about minute 14 the hero fights mudlings until Grubnash falls, with one stretch of 10 to 12 minutes in each run in
  which only numbers move.
- **Making.** Five minutes at most in two hours, nearly all of it cooking food for a fight. Smithing gets half a minute. Crafting,
  Magic, Thieving and Scholarship open and are never touched, because no step leads there.
- **The Goal Board** that sat on Home for 100 minutes on 19 December is gone. There was a named step in every minute of both runs.

### Four Home steps that go nowhere (fixed 24 Dec 2026)

Each was pressed again by hand on the real page. None is a balance matter, and step 3 changed nothing. They are fixed since:
the shop step names one piece and opens on it, a restoration step is always something the hero can start now (or the first
task towards the skill it needs), and a crop that only has to grow is not a step (`tests/home-steps.cjs`). Both
two-hour runs then met no dead end; in the kitchen run Old Tusk fell at minute 94 instead of 110.

1. **"Upgrade your gear (90 coins), Show me"** opens the shop on the copper axe, which can't be bought. The sword it means isn't on that page
   and is never named. "Buy armour" and "Buy the tempered bronze warhammer" do the same. Met four times in one run and twice in the other.
2. **"Plant the village gardens, Unlock Farming"**, in minute three, opens a page that says Farming isn't learned and offers nothing to press.
3. **"Clear the mill pond, Catch raw carp"** is gold at Fishing 4. Carp needs Fishing 12, so the button opens a locked card and starts nothing.
4. **"Get potato"** (then onion, cabbage and wool) stays as the one step for as long as the thing is growing.

### After step 8, quests with people in them (24 Dec 2026)

`MIN=120 SEED=7`, the kitchen opening, the game before step 8 (9388ad5) against after it. One run each, so a boss ten minutes either way is
luck as much as anything.

| | Before | After |
| --- | ---: | ---: |
| Dead ends, no progress, too early | 0 | 0 |
| The Hungry Cook handed in, minute | 5.5 | 3 |
| Grubnash's quest handed in, minute | 42.5 | 32 |
| Old Tusk's quest handed in, minute | 70 | 85.5 |
| Buildings finished | 4 | 5 |
| Notes in two hours (on screen) | 390 (276) | 397 (282) |
| Hero and Combat level at the end | 25, 22 | 23, 21 |

The first try at the new game never got past The Hungry Cook: Home asked for more shrimp for two hours, because it did not know the
quest's last part is taking two to Orrin. Fixed (`Q.talkStep`, `tests/home-steps.cjs`). The script presses only Home's button, so it takes no
orders from the Notice board and never sees a side quest's walks or guests.

What Mucklefen's and Smeltham's quests are worth, as a share of the XP their gates ask for: Mucklefen's 14%, now 21%; Smeltham's 19%, now
26% (tiered quests there pay double XP). Step 3 found no stall in either town, so no quests were added.

### Found and fixed on the way

- A page you had left was never let go: about 6 MB a visit, so an evening's play could reach several gigabytes. `tests/page-memory.cjs`.
- A tooltip whose button changed in the 150 ms before it was due threw an error. Nothing showed on screen.

## The first two hours after review stage 5 (26 December)

`MIN=134` (the older pair stops at minute 131 to 134, so notes are counted to 131), seeds 7 and 19, the kitchen opening, the game as it was on the morning of 26 December against stage 5. One run a seed, and a
script pressing Home's button, so a boss ten minutes either way is luck.

| | Seed 7 before | after | Seed 19 before | after |
| --- | ---: | ---: | ---: | ---: |
| Notes at the side, first 131 minutes | 258 | 114 | 266 | 112 |
| Full-screen moments, first 131 minutes | 14 | 17 | 16 | 15 |
| Grubnash beaten, minute | 36 | 32 | 40 | 39 |
| Old Tusk beaten, minute | 88 | 84 | 97 | 105 |
| Magic at the end | 1 | 4 | 1 | 4 |
| Thieving at the end | none | 2 | none | 2 |
| Carpentry opened, minute | never | 50 | never | 65 |

Both heroes did all four first goes, runes, string, pockets and the handsaw, and went back to fighting after each. Smithing and Crafting
barely move in level (3 or 4, and 1): the first goes show the bench, they don't train it. Both seeds' old runs, and seed 19's new one, sat for a
minute or two at "Rest to full health first", whose button only opened the Fishing page; it now starts fishing (found by these runs, fixed after them).

## The road to Grubnash on 1 January

`MIN=50 SEED=7` and `MIN=35 SEED=19`, the kitchen opening, main at e24ad4d. A script pressing Home's button, so a minute either way is luck.

| | Seed 7 | Seed 19 |
| --- | ---: | ---: |
| Grubnash beaten, minute | 26 | 30 |
| Mudling fighting before the challenge | 12–14, 15–18½, 20–23, 25½–26 | 11–13, 14–17, 18½–22, 25–29½ |
| Longest stretch, minutes | 3½ | 4½ |

Between the stretches come the forge detour and the bronze helm, the flour sack, Hettie's coifs and a hunt, then the gear checklist before
the challenge. The ten-to-twelve-minute stretch of the December runs is gone. The longest one left is the last, "Grow a little stronger",
just before the challenge. The owner chose to leave it as it is (1 Jan 2027). In seed 7 Old Tusk's road, minutes 34 to 50, is the same
shape: fights of one to two minutes between fishing, cooking, a mini-boss, pockets and the handsaw.

## Crops bought for brewing (26 December, review stage 4)

Every brew takes crops, so the 93 hours to 99 above are bench time only: eight plots replanted without a break would take about 1,800 hours
to grow what they use. From now on a brew that runs dry with nobody at the screen buys crops the hero has grown before
(`js/restock.js`, `Q.cropPrice`), inside the tenth of the coins held on leaving that restocking already had.

A model of the check-in player: the coins they hold come from the first table, one eight-hour absence a day goes on Herbalism, the brew
is whichever pays most XP for the coins, fetching the other ingredient takes three quarters as long again as brewing, and XP and speed
bonuses are the ones measured on the real engine. Days until each level:

| Crops cost | Limit | 40 | 60 | 80 | 99 | Coins spent |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2 times their selling price | a tenth | 10 | 19 | 27 | 37 | 18M |
| **3 times** | **a tenth** | **11** | **20** | **28** | **39** | **23M** |
| 3 times | a quarter | 9 | 18 | 26 | 37 | 28M |
| 5 times | a tenth | 13 | 21 | 30 | 44 | 34M |

- **Three times** is about half as much again as the seeds cost, so growing your own stays the cheaper way.
- **The tenth is enough.** A quarter saves two days in 39. On the real engine, an eight-hour night buys 10 to 25 minutes of the best brew
  below about level 70, and one and a half to three hours from 80 on.
- The bench is busy for about 130 hours on that road, against the 93 above, mostly because cheaper brews are often the better buy.
- It goes on asking for coins after hour 135, when the first table's players have nothing left to buy.
- No brew sells for what its bought crops cost, so there is nothing to earn by it, and an hour away on bought crops pays the same XP as an
  hour at the screen with the crops already in the pack (`tests/restock.cjs`).

What it can't say: how a player shares their nights between skills. Somebody who gives Herbalism one night in three takes about three times
as many days.
