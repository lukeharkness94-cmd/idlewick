# Redundancy matrix

Each skill on the rail, and the three combat attributes, should do one thing nothing else does. This file names that
one thing for each, in one sentence, then checks the pairs that look alike. Written 13 Dec 2026 from the code
(file names given where it matters). It suggests fixes; it builds none of them.

## One core each

| Skill | Its one core |
| --- | --- |
| Fishing | Catching fish at spots, which become the food ladder that heals you in a fight. |
| Woodcutting | Felling trees for logs, the wood every making skill starts from. |
| Mining | Breaking rocks for ore and gems, the metal and stone every making skill starts from. |
| Thieving | Taking coins and goods from marks, buildings and locks, where being caught is the risk. |
| Farming | Growing crops in plots over real time, and raising farm animals for produce. |
| Cooking | Turning raw catches and crops into food, lures, bait and travel meals. |
| Smithing | Smelting ore into bars and hammering bars into metal weapons, armour and tools. |
| Crafting | Making leather, string, jewellery, traps and capture tools from soft materials and gems. |
| Carpentry | Sawing logs into planks and fittings for houses, town projects and ships. |
| Herbalism | Brewing plants into potions that change how you work or fight for a while. |
| Enchanting | Binding runes and gems into gear: inscriptions, infusions and the top two gear tiers. |
| Scholarship | Finishing studies over real time for permanent bonuses across the game. |
| Sailing | Building a ship part by part and sending it on voyages to islands. |
| Exploration | Charting each town's surroundings: surveys for its materials, ruins and shortcuts. |
| Hunting | Taking real animals on the hunting ground for meat, hides and horn, with the lure each one likes. |
| Beastmastery | Winning the trust of mythical beasts, keeping them and bonding one as a companion. |
| Athleticism | Running the gauntlet to raise three combat stats: Speed, Dodge and Recovery. |
| Melee | Fighting with swords, daggers and hammers, which opens their tiers, techniques and book. |
| Ranged | Fighting with bows, crossbows and knives, which opens their tiers, shots and book. |
| Magic | Fighting with staves and wands and keeping one spell ready beside any weapon. |
| Attack | How hard you hit, whatever you hold: +1 a level, from all damage. |
| Defence | How often blows are turned aside, and the armour you can wear. |
| Health | How much you can take, and second wind once a fight from level 20. |

## Pairs that look alike

Verdicts: **No overlap** (they only sound alike), **Partial** (some shared ground, each still has its own core) or
**Real** (two things do the same job; a fix is suggested).

### The pairs asked about

**Duelling circuit (Melee) and bosses: Partial.** Both measure how good a fighter you are, and the circuit reads the
same accuracy and defence a boss fight does (`js/combat_trials.js`, from `DQ.pstats`). But a boss is a real fight that
opens the next town, while the circuit is twelve tries settled at once, with the chance shown first, that pays XP and
teaches Feint and Counterstroke, found nowhere else. The circuit never gates anything, so it cannot stand in for a
boss. Risk: it is a dice roll on numbers the player already sees elsewhere. Fix to consider: make each rank test
something a boss fight does not, such as which ability you slot against that duellist.

**Ranged and Hunting: Real, in the player's head.** Hunting is the one skill about shooting animals, and the catch
chance reads only the Hunting level and the lure (`DQ.huntCatch`, `js/hunt_stalk.js`); the bow in your hand and your
Ranged level make no difference. A player with a good bow will expect it to help. The cores are still distinct
(Ranged fights creatures; Hunting takes game for materials, and the owner keeps the two apart). Fix to consider: say
on the Hunting page that the strike is fieldcraft, not archery, or let a ranged weapon change the strike's look only.

**Magic's Examination and Scholarship: No overlap.** Both are dressed as study, but the Examination is a Magic rank
test (twelve workings settled from Magic level and robes, teaching Attunement and Rune Thrift), while Scholarship
runs timed studies for permanent bonuses (`D.TECH`). Neither feeds the other. Only the words are alike ("paper",
"viva" against "study", "close reading"); keep the Examination's words about casting.

**Athleticism's gauntlet and Exploration: No overlap.** Both are legwork in flavour, but the gauntlet raises three
combat stats lap by lap (`js/athletics.js`), while Exploration surveys towns for materials, ruins and shortcuts
(`js/ruins.js`). Nothing one gives is given by the other.

**Second wind and Brace: No overlap.** Second wind is automatic from Health 20: once a fight, at the retreat floor,
you rally to half health (`D.SECOND_WIND`, `js/engine.js`); it takes no slot. Brace is an ability you choose to slot
that halves the damage of boss specials (`js/data3.js`). One heals once in any fight; the other prevents damage from
one kind of blow. Auto slots Brace for bosses, which is right.

### Other pairs found while checking

**Athleticism's Dodge and Defence: Real.** Dodge multiplies the same defence roll that Defence level and armour feed
(`js/engine.js`, the `defRoll` line); a Dodge level and a Defence level do the same job in different amounts. Fix to
consider: give Dodge a different effect, for example a chance to take no damage from a boss special, or a shorter
stagger after a heavy blow. **Fixed 13 Dec 2026** (owner: "Fix all three"): Dodge is now a chance to shrug off a
boss's, mini-boss's or tower boss's special as an ordinary blow (+0.3% a level, 29.4% at 99, `DQ.athShrug`); it no
longer touches the defence roll.

**Athleticism's Speed and accuracy: Real.** Speed multiplies the same accuracy as weapon tier, style level and gear
(`DQ.athMult('speed')` in `js/engine.js`). Fix to consider: make Speed about time (a slightly shorter attack interval,
or a quicker step in after a kill) rather than another accuracy bonus. **Fixed 13 Dec 2026** (owner: "Fix all
three"): Speed now takes 0.1% a level off the time between attacks (9.8% at 99, in `DQ.combatInterval`); it no longer
touches accuracy.

**Athleticism's Recovery and Health: No overlap.** Recovery shortens the rest after a defeat; Health is how much you
can take in a fight.

**Melee, Ranged and Magic, and Attack: Partial, by design.** Attack is the base hit for every weapon; each style
levels from its own use and opens its own tiers, books and abilities, and the three are equal tier for tier (owner,
4 Dec 2026). A lagging style learns 3× faster. Nothing to fix; the split is the rule.

**Arcane runes from Magic, Enchanting and Crafting: Real.** The same item, `rune`, is made in three skills: Magic's
Runes tab (copper or quartz ore and logs), Enchanting's field supplies (quartz and moonstone, and resin) and Crafting's
route supplies (birch and quartz). **Fixed 13 Dec 2026** (owner: "Fix all three"): runes are made only on Magic's
Runes tab; Enchanting's three batches now turn two gems into the next up (Quartz emerald, Resin-warmed ruby, Guild
diamond), spending runes, and Crafting's plan makes birch traps.

**Cooking's travel meals and Herbalism's potions: Partial.** Both are 20-minute effects you take before a fight or a
trip, and they stack. Each still has its own core (food heals; potions are the brewing skill's whole point). Fix to
consider: keep travel meals to gathering effects and potions to combat ones, so the two are not the same choice.

**Sailing's explore voyages and Exploration: Partial.** An explore voyage turns up wildlife, local accounts and lost
recipes; Exploration surveys towns on land. The word is shared; the finds are not. Fix to consider: call the voyage
order "Survey the island" or similar, so it does not read as the other skill.

**Farming's animals and Beastmastery's pens: Partial.** Both keep animals in pens that produce a material over time
(farm produce; `D.PEN_YIELD` every 30 minutes for a mythical beast). Farm animals are ordinary stock for Cooking;
ranch beasts are mythical and also give their trick. Fine as long as no material comes from both.

**Hunting and Beastmastery: No overlap.** The owner keeps them apart: no animal is in both; Hunting takes ordinary game,
Capture wins mythical beasts' trust and never loses one.

**Smithing and Crafting tools: Partial.** Fishing rods and gloves can be made in either skill; every other tool is
Smithing's. Two routes to one tool is a convenience, not a second core.
