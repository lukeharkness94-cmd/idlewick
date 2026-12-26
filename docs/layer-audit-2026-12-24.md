# The small layers: what to keep, merge or cut

Programme step 3b, 24 December 2026. **Approved by the owner on 24 December, both rule changes included; each cut is built in the step that brings its replacement.** It follows
the owner's answer of 22 December, "Cut what you never choose": anything that never changes what the player does is cut or
folded in. Legends keep their odds (1 in 2,000, certain by 2,500). Each cut happens in the step that brings the replacement,
with a before-and-after for that group.

Measured on the real game in Node at Mining, Fishing and so on level 95 to 99: `sim-skill-hours.cjs` with layers switched
off, and each method's own multipliers with no tools and with the best tool. This is evidence from a simulation; it can't
say what feels nice to have.

## What a player meets, before and after

| | Now | After |
|---|---|---|
| Automatic level perks | 203, with names and numerals | None with names; one line on the skill says what your level gives |
| Random extras an action can roll | 4 (repeat, fine or prize, masterwork, lucky spell) | 1 |
| Ways of working | 48 over 19 skills | 28 over 14 skills, two each beside Standard |
| Weather or hour bonus | On every spot | Only on a skill's legend |
| Bonus and progress lines on Mining at 99, details open | 11 | 6 |
| Things added to one weapon | 6 systems | 3 |

## Cut or merge

**Level perks (203). Cut the names, keep the strength.** Nobody picks one and nothing waits on one. Without them
(and the repeat chance below) the road to 99 grows by 2% to 15% (Mining 131 to 140 hours, Carpentry 85 to 94, Herbalism 95 to 105, Athleticism 66 to 76), and the
length of the game is agreed, so their totals stay as a steady gain from the skill's own level, said in one line.

| Skill | Perks | What they add up to by 99 | Goes in step |
|---|---|---|---|
| Scholarship | 17 | study rate +22%, all XP +4% | 5 |
| Enchanting | 14 | damage +2%, damage taken −1.2% | 5 |
| Carpentry | 13 | double +7%, speed +4%, repeat +2% | 5 |
| Exploration | 14 | finds +24%, all XP +1.2%, coins +1.2% | 7 |
| Fishing, Woodcutting, Mining, Farming, Hunting, Thieving | 5, 9, 10, 11, 10, 1 | double 5 to 6%, finds 5 to 15%, growth 14%, study 30%, coins 3% | 10, gathering |
| Cooking, Smithing, Crafting, Herbalism, Magic | 1, 3, 1, 17, 6 | second bottle +27%, burn −3%, speed 3 to 4%, XP 8 to 10% | 10, making |
| Melee, Ranged, Athleticism, Defence, Health | 6, 6, 14, 3, 19 | XP 5 to 9%, lap speed +10%, regeneration +60% | 10, training |
| Sailing, Beastmastery | 13, 10 | speed +7%, coins +2%, repeat +2%, XP +15% | 10, sailing and beasts |

**The four lucky extras. Merge into one.** Today an action can repeat (2%), come out fine (8%) or prize (1.5%), be a masterwork
(1%), or start a lucky spell (about 1 in 400, double for six). All four are automatic and give the same thing, extra goods.
Taking out the fine, prize, masterwork and lucky-spell rolls moves no skill's road to 99 by more than about four hours.
What stays is the one with a picture and a name: the prize (a specimen fish, a flawless log, a trophy, a masterwork at a bench).
About 1 action in 20 becomes a prize worth three extra, which matches today's average of roughly 15 extra in 100 when gathering; at a bench it is nearer 5 in 100, and the masterwork chance is set to match. The hidden
stock of "fine" and "prize" materials that nudges the masterwork chance goes too. Smithing then stops using "Masterwork" for
three different things. *This undoes the lucky spells of 4 and 11 December.* Shared code, so it is done once, at the start of
step 10.

**The weather and hour bonus (+15% double, rare finds ×3). Cut, except for legends.** It asks the player to come back at dawn, or
when it rains in the right town, and the game is built to be left alone. A dawn spot is on for under two hours of a day; a mist
spot never comes on in five of the eight towns. Weather stays in the scenes. A legend keeps its hour or weather, so its odds and
its wait don't change, and its line says when ("Legend at dawn"). Start of step 10.

**Your own spot at 99. Fold into what replaces it.** One click, then never again. Its bonus goes to the thing the hero shapes: the
grove, the mine, the pots, the ruin, the commissions with your name on. It also doubles the legend chance there, and that
moves with it. Steps 7 and 10.

**By-products (fish oil, resin, sap, ore dust, sinew). Give them a job or cut them.** Each has a single recipe. The commissions at
60, 75 and 90 ask for them; any that no commission uses goes, with its recipe. Step 10. (Built 25 December: the commissions ask for
all five, so all five stay.)

**Fine and prize counts per spot. Cut.** The heaviest fish and vegetable move from the work page to their field guide page.

**Two meters in Thieving (wary marks and a town's notoriety). Merge into one** when the away round arrives, since a round that moves
between marks is what the meter is for. Step 10.

## Ways of working: 48 to 28

Ten are worse than Standard at XP and at goods, with no better finds to show for it: Preserving batch, Working in sets, Jigs and
templates, Decoction, Cargo runs, Gentle training, Patient coaxing, Heavy drills, Long draws and Careful transmuting. Scholarship's three are within 4% of doing nothing. The quick
ones (Rough sawing, Quick work, Rune burning, Hidden paths, Distilling) are the opposite: about 5% more XP and 23% more goods than
Standard, so Standard is the wrong answer and it is where every hero starts.

After: **Standard gives the most XP, one way gives the most goods, one way gives the best finds** and is the legend's way.

| Skill | More goods | Better finds, and the legend | Cut |
|---|---|---|---|
| Fishing | Nets | Harpoon | |
| Woodcutting | Coppicing | Old-growth felling | |
| Mining | Shoring | Prospecting | Blasting |
| Farming | Glass cloches | Crop rotation | |
| Hunting | Fresh trail | From a blind | Old trail |
| Thieving | Distraction | Disguises | Soft gloves |
| Cooking | Preserving batch | Slow simmer | |
| Smithing | Batch work | Careful temper | Oil quench |
| Crafting | Quick work | Careful stitching | Working in sets |
| Carpentry | Rough sawing | Seasoned wood | Jigs and templates |
| Herbalism | Distilling | Cold steep | Decoction |
| Enchanting | Rune burning | Slow inking | |
| Sailing | Cargo runs | Sail by the stars | Deep-sea trawl |
| Exploration | Hidden paths | Digs | Cartographer's walk |
| Scholarship | | | all three (Treatises, step 5) |
| Beastmastery | | | both (habitats, step 10) |
| Melee, Ranged, Magic | | | all six (practice drills and alchemy) |

The kept ones need new numbers so the sentence above is true: the goods way about 20% more goods for about 10% less XP, the finds way
double the rare finds for about 10% less XP. Exact numbers come with a simulation before they change. Two traps to settle there: with
the best rod Fishing already works as fast as the game allows, so the Harpoon's slowness costs nothing and the Nets' speed gives
nothing; and Shoring never collapses while the player is away, so away it is simply better.

## Weapons: six systems to three

| Layer | What goes in it | What changes |
|---|---|---|
| Material | Copper to Astral, then Voidsteel and Starmetal | The two infused metals join the same list; they are still made with Enchanting |
| Finish | Handle wood and Masterwork I to III | One panel and one button. The wood keeps its healing, Masterwork its XP |
| Enchantment | Ranks +1 to +5, attuning (step 5), the two inscriptions, moving enchantments to a better weapon | One panel, on Enchanting |

Every weapon already made keeps everything it has. Axes and pickaxes keep head, handle and oil. The conversion of saved weapons is
step 10's riskiest piece and gets its own test with the nine sample heroes.

Built 26 Dec 2026 (step 10f). Two things the audit missed turned up on the way and are fixed by it: fitting a handle or a finish lost the
weapon's rank, and infusing one stranded it.

## Keep

- **Curios** (197, one a spot, 1 in 2,000): a reason to work a different spot, and the museum's Lucky finds wing.
- **Legends:** untouched.
- **Orders:** a real choice; the daily errands join them in step 8.
- **Field guide entries** (25 to 1,500 of a thing, 2% faster each): the one place where doing a thing many times pays.
- **The systems with a decision in them:** bait, pots, the ancient tree, the deep shaft, coppice poles, compost and cross-breeding, livestock
  lines, seasoning, travel meals, shared-heat steel, matched jewellery. Steps 5 to 10 build on these.
- **Everything bought or built:** tools, workshops, cottage fittings, houses, restorations, museum wings.

## What it breaks, and the answer

1. **"Something new at least every five levels" stops being true**, because the perks were what filled it. Proposed rule: *something real to
   do, make, catch or choose at least every ten levels, and nothing added just to fill a gap.* The first-30-levels rule stays.
   With the filler gone, six skills have a stretch longer than ten levels:

   | Skill | Longer than ten levels | Filled by |
   |---|---|---|
   | Enchanting | 1 to 20, 25 to 50, 60 to 72 | Attuning from level 1; **25 to 50 needs an idea in step 5** |
   | Scholarship | 30 to 60, 60 to 80, 80 to 99 | Treatises at 40, 60 and 80 |
   | Carpentry | 22 to 35, 40 to 52, 68 to 82 | Joinery and craftable decor |
   | Exploration | 65 to 90 | Landmarks at 70, 80 and 90 |
   | Athleticism | 15 to 30, 30 to 45, 45 to 60, 60 to 80, 80 to 99 | Full gauntlet at 85; **15 to 80 needs an idea in step 10** |
   | Herbalism | 35 to 50 | Blending at 45 |

2. **Seven guild quests count prizes or masterworks** (six specimen ghostfin, five masterwork suppers and so on). With prizes more
   common, those counts are raised to match, so each quest keeps its one to two hours.
3. **Legends need a method, and an hour or weather.** All fourteen legend methods are on the kept list, and the hour stays for legends alone.
4. **The museum, the quests and the field charts** use curios, which stay.

## Order

Step 5: Scholarship, Enchanting, Carpentry. Step 7: Exploration. Step 10: first the shared cuts (one lucky extra, weather, counts), then
gathering, making, training, sailing and beasts, and weapons last, each batch shown before and after.
