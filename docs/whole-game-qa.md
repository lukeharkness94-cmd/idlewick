# Idlewick skill playthrough and QA

The skill sweep exercised all 21 skills in the rebuilt browser game, with an entry, middle and late checkpoint for each. Each checkpoint verified that its activity completed and granted XP or advanced the relevant system. Four separate fresh-save opening runs followed Home guidance with real costs and no granted progression.

The skill checkpoints used isolated saves with granted levels, access and some materials, then advanced the real game clock. Middle and late typically mean skill levels 45 and 98. Combat XP checks used a controlled opponent at each tier. Separate encounter tests covered boss and special-attack behaviour. These results cover sampled paths through all skills, not every recipe, weather combination, skill level or hardware configuration.

| Skill | Entry | Middle | Late |
|---|---|---|---|
| Fishing | Shrimp | Arctic char | Ghostfin |
| Woodcutting | Tree | Maple tree | Wraithbark tree |
| Mining | Copper rock | Gold rock | Voidstone rock |
| Thieving | Villager | Dwarven miner | Royal vault |
| Farming | Potato | Goldleaf herb | Starfruit |
| Cooking | Shrimp | Swordfish | Ghostfin |
| Smithing | Bronze bar | Fine steel warhammer | Astral platelegs |
| Crafting | Flax string | Diamond ring | Elder staff |
| Magic | Copper rune batch | Quartz rune batch | Quartz rune batch |
| Scholarship | Efficient Fieldwork I | Field notes | Field notes |
| Melee | Mudling | Goblin | Goblin |
| Defence | Mudling | Goblin | Goblin |
| Ranged | Mudling | Goblin | Goblin |
| Health | Mudling | Goblin | Goblin |
| Hunting | Chicken | Red deer | Polar bear |
| Exploration | Willowbrook field chart | Emberfall Citadel observations | The Hollow Crown observations |
| Herbalism | Reed bait | Field ward | Sap-sweetened draught |
| Enchanting | Bronze sword | Arcane rune | Starmetal-bound bow |
| Carpentry | Planks | Sloop | Galleon |
| Sailing | Gull Rock | Reed Inlet | World’s Edge |
| Beastmastery | Thimblefox | Mirelight stag | Eclipse roc |

Magic also earned XP in a real Goblin fight with a staff and consumed runes. The Sailing checkpoint earned the Saltmere field chart before launching Reed Inlet. The midgame Enchanting checkpoint completed Practical rune patterns and then made its own inscription batches. Beastmastery awarded XP during the Eclipse roc attempts. That seeded set did not capture the roc, so the late result verifies the activity and XP path.

## Fresh saves

| Opening and kit | Grubnash defeated | Run length |
|---|---:|---:|
| Kitchen, sword | 24.5 minutes | 90 minutes |
| Kitchen, bow | 26 minutes | 90 minutes |
| Kitchen, staff | 32.5 minutes | 90 minutes |
| Timber, sword | 21 minutes | 45 minutes |

Times are simulated game time under a guided policy. The three 90-minute runs entered Mossbarrow and completed the market restoration. None defeated Old Tusk within that budget. Staff took longest to clear Grubnash and returned to rune preparation in Mossbarrow. Check whether that feels like choosing a mage build or repeatedly interrupting it for supplies before changing rune costs.

## Weakest active skill: Sailing

Its dependencies and rewards already work. A chart earned in Exploration opens Reed Inlet, where eight trips yielded quartz, birch and cloth. World’s Edge gave rarer cargo, but used the same loop: take the largest available boat, select an island and let the timer repeat. Weather, methods and the shallow-water refit change rates. The destination rarely changes what the player decides to do.

Start with one route, Reed Inlet. Offer two preparations on the same voyage card: a shallow-water rig for steady quartz and birch, or a cargo fit for greater cloth yield with a longer return. Give each choice a specific existing use and show expected cargo and trip time together. Let either run unattended and keep the fit saved per route. The player should be able to make a useful choice before clicking Sail and tell, on return, what that choice did.

Only expand to later islands if that choice is worth revisiting. Use the existing Exploration chart, Carpentry refit, cargo order and return-summary systems. Scholarship is the next candidate to review: Field notes remained useful for repeatable XP at both checkpoints, but a late scholar would benefit more from a short research project that changes a route or unlocks a practical technique.

## Validation and limits

The 128-file suite reported 125 first-pass successes and three passes on isolated retry (companion effects, scene life and time effects). The overflow sweep at 1440×900, 1280×720 and 390×844 reported zero findings in its midgame fixture. The existing page audit passed. The run found and fixed mid-scout save recovery and Enchanting recipe navigation. The ingredient review also fixed missing source links for Resin, Sap, Fish Oil, Ore Dust and Sinew. The last change passed the Muse, cross-skill, opening-route, item-navigation and skill-depth browser checks. The unlock-animation assertion samples the first animation frame with the live loop paused so a refresh cannot replace the node before measurement.

Tests used Chromium and isolated saves. They did not measure enjoyment, verify native builds or reproduce an unassisted human playthrough to maximum level.
