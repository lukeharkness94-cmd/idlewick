# Field guide: audit and plan (7 Dec 2026)

The owner asked for this plan on 7 Dec 2026. Built on 7 Dec 2026 with the owner's decisions below (keep every chapter; the three extra families; no spells or magic drills yet; 64 px pictures; livestock animals only). The audit numbers come from the live data:
a fresh hero, then every skill opened and every town visited (`DQ.guideTopics()`), plus `D.MONLIST`, `D.NODES`,
`D.RECIPES`, `D.CROPS`, `D.ANIMALS` and `D.SPELLS`. The code is `js/guide_materials.js` (the index, the album and the
selected page) and `js/bestiary.js` (a creature's full page).

## 0. What the guide is today

- **The left rail lists 34 topics in five groups:**
  - **Creatures:** one topic per visited town (8, 10–13 creatures each, 98 in all) and the Hunting ground (40 animals).
  - **Gathering:** Fishing 29, Woodcutting 19, Mining 22, Thieving 14, Sailing 11, Trap lines 8, Captures 30.
  - **Growing:** Crops 13, Livestock 6.
  - **Making:** Smithing 140, Cooking 91, Crafting 125, Enchanting 29, Carpentry 17, Magic 2, Herbalism 7,
    Exploration 16, Potions 5.
  - **Practice:** Melee 4, Ranged 4, The Bags 6, The Pendulum 6, The Haul 6.
- **The counts are entries only.** Each rail row and the album read *filled entries / total entries*. A fresh hero
  opens on Willowbrook 0/78, Fishing 0/145 and Cooking 0/455. A fully opened Crafting reads 0/625 and Smithing 0/700.
  Nothing counts "things met".
- **Each topic is one flat grid.** Tiles are 64 px pictures with name, "N / 5 entries", "Near next entry" and a bar,
  ordered by level. Locked things show as full-size ??? tiles, so Willowbrook's ??? creatures and Cooking's unknown
  recipes are walls of identical cards.
- **There are no filters and no search.**
- **Seen on a fresh hero at 1440 × 900:** the album is two columns of 300 px cards, so Cooking is one made recipe
  over about 45 rows of ??? cards. The album's group label ("MAKING") sits under the chapter ribbon.

## 1. Chapters (the left rail)

Your list against the data:

| Your chapter | In the data | Notes |
|---|---|---|
| Creatures | 8 town topics + Hunting ground | Merged into one chapter of 138 (98 fought, 40 hunted). Towns become chips (§3). |
| Fishing | Fishing, 29 | fits |
| Woodcutting | Woodcutting, 19 | fits |
| Mining | Mining, 22 | fits |
| Crops | Crops, 13 | fits |
| Livestock | Livestock, 6 | fits |
| Cooking | Cooking, 91 | fits |
| Crafting | Crafting, 125 | fits |
| Magic | Magic, **2** (rune batches) | **Flag.** The 12 spells are not guide entries today and have no school field. See §2. |
| Combat techniques | Melee drills 4, Ranged drills 4 | **Flag.** There are no Magic drills, so there is no Arcane side. See §2. |
| The Bags | one of three courses | **Flag.** The Pendulum and The Haul are equal courses. I propose one **Athleticism** chapter with three course sections. |

These chapters exist in the data but are not on your list. Each needs a yes or no:

- **Smithing (140)**, the second-biggest book.
- **Thieving (14)**, **Sailing (11)**, **Trap lines (8)**.
- **Captures (30)**: the mythical beasts. They could become a family inside Creatures, but they are caught, not
  fought, so I keep them as a chapter.
- **Enchanting (29)**, **Carpentry (17)**, **Herbalism (7)**, **Exploration (16)**, **Potions (5)**.

**Recommendation:** keep all of them, as chapters in the same three groups the rail uses now (Creatures; Gathering
& growing; Making; Practice). Dropping them would hide pages that players already fill. That makes 21 chapters,
down from 34.

## 2. Sections inside each chapter

Every chapter uses one approach. Section headers look the same everywhere: name, then "N of M met · a of b entries",
then a thin bar for met. Inside a section, entries are sorted by level.

### Creatures: by family (138 mapped, every creature in exactly one family)

| Family | Count | Fought / hunted |
|---|---|---|
| Farm & field beasts | 10 | 0 / 10 (chicken, rabbit, brown hare, wild sheep, wild ox, bison, water buffalo, cape buffalo, gaur, giant eland) |
| Woodland beasts | 14 | 3 / 11 (wild boar, the deer, fox, lynx, bears, wolverine, elk, moose, grey wolf, dire wolf, Brambleback) |
| Birds & sky creatures | 11 | 3 / 8 (game birds, cave bat, Rimewing, harpy) |
| Water creatures | 8 | 4 / 4 (seals, walrus, beaver, Rilljaw, reef serpent, Bogsnapper, giant leech) |
| Small things | 5 | 5 / 0 (giant rat, lantern moth, two spiders, furnace mite) |
| Undead & spirits | 19 | 19 / 0 |
| Humanoids | 21 | 21 / 0 (goblins ×5, poacher, grave robber, witches and hags, bandits, pirates, raiders, kobold, cultist, Cinder knight, Gale hermit) |
| Mythic beasts | 7 | 7 / 0 (Ember drake, Lava hound, Cloud wyvern, Abyssal horror, Sky golem, Magma golem, Fire imp) |
| Legends: bosses | 8 | 8 / 0 |
| **Flag: Legends' challengers** | 12 | The mini-bosses. Your list says Legends is the bosses. I'd put the challengers in Legends too, under a second header: they are one-of-a-kind, named and studied by repeat kills like bosses. |
| **Flag: mountain & ice animals** | 9 | Mountain goat, ibex, argali, wild yak, musk ox, reindeer, polar bear, ice wolf, yeti. They are neither field nor woodland. I suggest a family of their own. |
| **Flag: giants** | 2 | Mountain troll, Cloud giant. |
| **Flag: constructs & elementals** | 7 | Mudling, Wreckling, Cairn mimic, Silt marionette, Cinderloom, Thunderloom, Storm elemental. |
| **Flag: plant folk** | 4 | Tattercap, The Rootbound, Reedstalker, Nullbloom. |
| **Flag: void things** | 1 | Void stalker. |

My recommendation for the 23 that don't fit (the mini-bosses aside):

- Add **Mountain & ice beasts** (9).
- Add **Constructs, giants & elementals** (9 + 2 golems moved out of Mythic = 11).
- Add **Plants & fungi** (4).
- Put the Void stalker in Mythic beasts (6 with the golems moved out).

That gives 12 families plus Legends, and no family under 4.

### Gathering and growing

- **Fishing by habitat.** The data has no habitat field; it only has the town, so a small habitat table would be
  added.
  - Freshwater 10: minnow → grayling.
  - Coast 6: shrimp, sardine, herring, mackerel, flounder, lobster.
  - Deep water 5: tuna, swordfish, monkfish, shark, anglerfish.
  - Rare & strange 8: bog puffer, bog ray, cinderfish, basaltjaw, skyfin, storm ray, void eel, ghostfin.
- **Woodcutting.** Tier bands: Common 1–29 (6), Seasoned 30–59 (4), Old-growth 60–99 (8). Then Special timbers: wild
  flax, plus anything later. Tier bands suit a ladder better than kinds do.
- **Mining.**
  - Ores 12: copper, tin, iron, coal, silver, gold, mithril, bog iron, adamant, runite, astralite, voidstone.
  - Stone 2: flint, obsidian.
  - Gems & crystal 8: quartz, amber, jet, jade, bloodstone, moonstone, skyglass, nullite.
  - Stone has only 2 entries. I'd fold it into **Stone & crystal** with skyglass and nullite (4) and keep Gems at 6.
- **Crops.** There is no kind field. By name:
  - Vegetables 5: potato, onion, cabbage, wheat, pumpkin.
  - Fruit 3: strawberry, moonmelon, starfruit.
  - Herbs & flowers 2: goldleaf, sunbloom.
  - Hybrids 3: butterspud, rosehead cabbage, honeyberry. These are the cross-bred specials, never named before found,
    so "special crops" is this section.
- **Livestock.** Animals 6, then Produce 6. The produce is the same six pages seen by product. Showing both doubles
  the count, so I recommend **animals only**, with the product named on each tile.
- **Thieving, Sailing, Trap lines, Captures.** Thieving: people, then places. The other three: by tier band.

### Making

- **Cooking, by use, not by course or buff.** Buffs: 67 of 91 recipes do exactly one thing (heal N), so a buff
  split has nothing to split. Courses: the data has no course field, and the names mix dishes with provisions and
  animal feed. What the data does have is the Cooking page's own tabs, and players look a meal up by what they need it
  for. So the guide's sections match the page:
  - Fish 29.
  - Roasts & game 10.
  - Farmhouse dishes ~30: stews, pies, bakes.
  - Provisions & feed ~14: packed lunches, travel meals, animal feed.
  - Hunting lures 9.
  - Bait 7.

  "Find the cake" is a search job (§5), not a sections job.

  **Flag:** two recipes are both called "Animal feed".
- **Crafting.** Tools 19; Weapons 52 (bows, crossbows, staves, wands, arrows); Armour 28 (leather, shields); Jewellery
  22; Supplies & materials 7. Level order inside each section already follows the material ladder.
  - **Flag:** Crafting has no homewares. Furniture and decor are Carpentry and the cottage.
- **Smithing.** Bars 11, Weapons 49, Armour 29, Tools 52.
- **Magic.** Today it holds only the two rune batches.
  - "By school" needs new data: spells carry no school. The names would support Fire, Frost, Storm and Arcane, three
    spells each.
  - It also needs a new entry ladder: what fills a spell's page? Casts would be the obvious counter.
  - That is new content with perks to balance, so it is a design decision, not a layout one.
  - **Recommendation:** in this pass, Magic shows Runes only. Spells follow if you want them.
- **Combat techniques.** Melee 4 and Ranged 4 drills, as two sections. Magic has no drills, so there is no Arcane
  section unless we add some, which is the same decision as spells.

## 3. Counts

Every chapter, section and region filter shows two numbers:

- **Met / found:** things with at least one sighting, catch or make. This drives the bar.
- **Entries:** filled / total. This is the completionist layer and shows as smaller text under the first.

Examples:

- Fresh hero, Creatures: "Willowbrook · 0 of 13 met · 0 of 78 entries".
- Crafting: "Crafting · 0 of 125 found".

The rail shows met only. Entries appear in the chapter header and the section headers. That way no rail row reads
0/630.

## 4. Region chips

Region chips appear in Creatures, Fishing, Woodcutting, Mining and Thieving, where every entry has a town. The chips
are All, one per *visited* town, and Hunting ground (the 40 animals have no town).

- In Creatures a chip filters the families, and families with nothing in that region are hidden.
- The chip row carries the region's two counts.
- Chapters without regions (recipes, crops, Practice) show no chips.

## 5. Tiles, collapsing and filters

- **Tiles.** Compact tiles in 3–4 columns: 48 px sprite (the 64 × 64 art at a whole-number size, see the note below),
  name, five or six entry pips, and a region tag in All.
  - "Near next entry" becomes a state: a brass ring and a filled half-pip, with no text line. The words move to the
    tooltip and the detail panel.
  - The right-hand page stays as it is and carries the detail.
  - Check at 1280 × 720, 1440 × 900 and 1920 × 1080, at Standard and Larger, plus `UISCALE=1.3` with audit-overflow and
    audit-wrap.
  - **Rule note:** AGENTS.md says every card picture is shown at exactly 64 px. A 48 px tile breaks that rule, so we
    either keep 64 px pictures on smaller tiles (about 4 columns at 1920 and 3 at 1280) or you change the rule.
    **Recommendation:** keep 64 px.
- **Collapsing the undiscovered.** In a section, undiscovered entries fold into one row: "7 still to discover here".
  - The next one or two *attainable* ones lead it: reachable now by level and visited town, named with their unlock
    ("Lv 26 · Reach Saltmere").
  - Clicking the row opens silhouettes, still unnamed, as the locked-content rule requires.
  - An empty section leads with its next attainable entry.
- **Filters.** Your four filters, and no others:
  - **Regions:** the chips above.
  - **Near completion:** within 20% of the next entry, or one entry from full.
  - **Undiscovered:** attainable only.
  - **Search:** names of found things only. Unknowns never match, so search can't leak a name.

  Filters combine with the chapter. One "Clear" control appears only while a filter is on. Remembered per chapter in
  `settings` like `availOnly`.

## 6. "Next up" strip

**Placement: the top of the whole guide, above the album, not inside Creatures.** A check-in is "what's close across
everything I do". If the strip sits in Creatures, a fisher never sees it. The strip:

- Shows at most 5 tiles, one line each: picture, name, "2 to next entry" or "New: not yet met".
- Includes only things that are attainable now: unlocked skill, visited town, level met.
- Is ordered nearest-first, with unmet attainable things after near ones and at most 2 of them.
- Leads each tile to the activity through the existing `DQ.guideRoute`. It selects the target and never starts
  anything.
- Uses no pop-up, no badge, no count on the Journal button and no note. It is a view of the save and nothing else.
- Hides itself when empty.

## 7. Build order and checks

1. **Data:** the family table (creatures), habitat (fish), the crop kind and mining kind tables, tier bands, and
   section definitions per chapter, in one new `js/guide_sections.js`. Add a test that every guide entry lands in
   exactly one section.
2. **Counts:** met / entries in the rail, chapter, section and chip, with Node tests.
3. **Layout:** the merged Creatures chapter, chips, section headers, collapsed rows, compact tiles and the
   near-entry state.
4. **Filters and search,** with saved per-chapter state.
5. **The Next up strip.**

These tests change with it: `guide-order`, `guide-links`, `guide-portrait`, `ui-rules` (no names leak), `ui-fit`,
`type-scale`, `shape-rule`, `polish-life` (guide life), `polish-travel` (guide keys), and the overflow and wrap audits,
plus screenshots at the sizes in §5.

## Decisions needed from you

1. Do the chapters not on your list stay (Smithing, Thieving, Sailing, Trap lines, Captures, Enchanting, Carpentry,
   Herbalism, Exploration, Potions)? *Recommended: keep them.*
2. Where do the 23 creatures that don't fit go? *Recommended: Mountain & ice beasts; Constructs, giants & elementals;
   Plants & fungi; Void stalker to Mythic.* Do mini-bosses go in Legends? *Recommended: yes, as Challengers.*
3. Magic by school and an Arcane technique side need spells and magic drills as new guide entries with perks. *Recommended:
   not in this pass.*
4. Should tile pictures be 64 px, as the rule says, or 48 px? *Recommended: 64 px.*
5. Livestock: animals only, or produce as well? *Recommended: animals only.*
