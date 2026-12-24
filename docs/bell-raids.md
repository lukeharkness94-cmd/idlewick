# The Bell Raids

Polish sweep decision 26 (owner, 21 Dec 2026). The polls chose "After the Hollow King, Combat tab", "Climb until you fall", "A new
museum wing only", "From your level, 25k fee" and "2% less damage, set floors". The code is `js/bell_raids.js` and the test is
`tests/bell-raids.cjs`.

## What it is

Before this, the Hollow King was the end of the road: towers and champions pay once. The Bell Raids give a hero at the level cap
a climb to come back to each week. Rook's story (js/wanted.js) is the frame: the crews that took the bells never went home, and
they hold the King's old vaults.

- **Opens** once the Hollow King is beaten, as a third Combat tab after Trial tower, with Rook's last job as its unlock moment.
- **A run** costs 25,000 coins (12,500 from the first floor 50 on; owner, 22 Dec 2026) and is one fight. Floor 1 is at the hero's Combat level (at least 97), and each floor is a level
  stronger.
- **Crews:** every floor's crew comes from a different town, in map order. Each town's raiding kind gives its crew a look,
  weaknesses and motion: goblin raider, grave robber, pirate, dwarf raider, marsh skeleton, ash cultist, sky pirate and void
  knight. Every crew has the same numbers, taken from the Void knight and moved along the roster's level table, so no floor is
  easy or hard because of its kind.
- **Captains:** a crew captain (twice the health, an order every fourth blow) stands on every 10th floor. The captain who laughed
  (the one Rook heard from the bell pit) stands on every 50th floor.
- **Health and food carry:** a cleared floor brings the next crew into the same fight. A defeat, Retreat or any other task ends
  the run. The best floor and this week's best are kept.
- **One twist a week**, by the calendar, from Monday: Heavy hands, Thick hides, Shield wall or Payday. The week's twist comes
  with the fee. Any of the other three can be picked for 10,000 coins more.
- **Four bells at home** (owner, 22 Dec 2026: "A bell for each twist"): clearing floor 50 under a twist hangs its small bell on a
  rail over the notice board. The iron bell is Heavy hands, the cow bell Thick hides, the riveted bell Shield wall and the
  penny bell Payday.
- **The other prize** is the Museum's Bell Room. It holds twenty exhibits on set floors from 3 to 50: eight crew badges, each on
  its own town's shape, and twelve pieces of the raids. Each is found the first time its floor is cleared. The finished wing
  gives 2% less damage taken.

## Tuning evidence

`node scripts/sim-bell-raids.cjs <food> <twists>` plays whole runs on the game's own clock, in Node, in seconds. The hero has every skill at 99 and the
best ordinary melee gear (astral dagger, archmage robes, windpine shield, sapphire ring, diamond amulet), with no potions,
companion or Athleticism. This is evidence, not a playtest: it can't say whether the climb feels good, only where it stops.

| Climb | Food | Twist | Floor reached (4 runs) |
| --- | --- | --- | --- |
| ½ level a floor | 28 | Heavy hands | 10, 13, 10, 11 (food ran out) |
| ½ level a floor | 100 | Thick hides | 32, 30, 30, 32 (food ran out) |
| ½ level a floor | 300 | Thick hides | 60, 61, 61, 62 (food ran out) |
| **1 level a floor** | 300 | Thick hides | 49, 50, 50, 48 |
| **1 level a floor** | 300 | Heavy hands | 30, 30, 20, 20 (164 to 247 food left) |

At half a level a floor, food was the only limit: about three fish a floor, so the climb was a count of fish. At one level a
floor, the captains are the walls. In a hard week a well-fed hero falls to the 20th or 30th captain with food left. In an easy
week 300 fish reaches the captain who laughed on floor 50. That captain, and the last exhibit with him, takes the best
preparation (gear, Athleticism, potions, a companion).

### Can floor 50 be reached under all four? (24 Dec 2026)

`PREP=1 STYLE=melee|ranged|magic node scripts/sim-bell-raids.cjs 500`: starmetal gear, Athleticism 99, the Might and Haste potions
and 500 of the best fish. The same hero as above, with 300 fish and astral gear, falls at floor 50 under Thick hides, 20 under
Heavy hands, 40 under Shield wall and 30 to 40 under Payday.

| Style, fully prepared | Floors reached, across the four twists |
| --- | --- |
| Melee | 125 to 140 |
| Magic | 128 to 140 |
| Ranged | 180 to 222 |

So each bell is there for a hero who prepares, and none comes by turning up. Ranged climbs well past the other two; nothing in
the raids hangs on floors past 50, so it is left alone here and noted for step 9.
