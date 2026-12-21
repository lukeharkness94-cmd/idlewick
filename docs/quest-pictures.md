# Quest pictures

The audit of 4 December 2026 (quest rewrite). One line a quest: the picture it needs (subject), who gives it and the mood. “Own picture” means `D.QUEST_PICTURES`, the reward-choice item or the main quest’s skill emblem supplies it (`DQ.questPicture`, js/quest_pictures.js); “objective rows” means the generic system still draws it from its objectives, which is the fallback. Coverage lands in order of visibility: main quests and town closers first, then Working quests, with Errands last. Every objective row uses the thing it counts (a restoration shows a house, a visit to the hearth the meal it takes). Regenerate with `node scripts/document-quest-pictures.cjs`.

## Main story (17 of 22 with their own picture)

| Quest | Subject | Giver | Mood | Picture |
|---|---|---|---|---|
| The Cold Forge | Smithing | Old Brannoc, Willowbrook | homely, early evening | Own picture |
| The Light-Fingered Stranger | Thieving | Whisper, Mossbarrow | harvest gold, a little mischief | Own picture |
| Needle and Thread | Crafting | Seamstress Hettie, Willowbrook | homely, early evening | Own picture |
| A Hunter’s Bow | Ranged | Hunter Wynn, Mossbarrow | harvest gold, a little mischief | Own picture |
| The Drowned Library | Magic | Archivist Merrow, Saltmere | salt wind, working harbour | Own picture |
| First Steps | Catch 5 shrimp; Chop 5 logs | Elder Wren, Willowbrook | homely, early evening | Objective rows |
| Goblin Menace | Defeat 6 goblins | Sergeant Orrin, Willowbrook | homely, early evening | Objective rows |
| The Chief's Last Stand | Defeat Grubnash the Goblin Chief | Sergeant Orrin, Willowbrook | homely, early evening | Objective rows |
| Tusks and Trouble | Roast boar | Hunter Wynn, Mossbarrow | harvest gold, a little mischief | Own picture |
| King of the Wood | Potion of Might | Hunter Wynn, Mossbarrow | harvest gold, a little mischief | Own picture |
| Geese on the Jetty | Mackerel pie | Harbourmaster Ilsa, Saltmere | salt wind, working harbour | Own picture |
| Captain's Bane | Treasure chest | Harbourmaster Ilsa, Saltmere | salt wind, working harbour | Own picture |
| Trollbane | Healing draught | Captain Hrod, Ironpeak Hold | cold and stubborn, firelit | Own picture |
| The Frostmaw Hunt | Sapphire | Captain Hrod, Ironpeak Hold | cold and stubborn, firelit | Own picture |
| Bone Collector | Potion of Fortune | Gravewarden Lysa, Gloomfen | mist and lantern light, gentle | Own picture |
| Witch's Bane | Emerald | Gravewarden Lysa, Gloomfen | mist and lantern light, gentle | Own picture |
| The Drakehide Deal | Adamant arrows | Quartermaster Vess, Emberfall Citadel | forge glow, dry humour | Own picture |
| Cloud Harvest | Honey truffle roast | Brother Aldous, Skyreach | thin air, quiet and bright | Own picture |
| Stormbreaker | Diamond | Abbot Seren, Skyreach | thin air, quiet and bright | Own picture |
| Crownfall | Defeat 20 void knights; Defeat the Hollow King | The Last Herald, The Hollow Crown | grey stone, one warm colour | Objective rows |
| Wyrmslayer | Ruby | Warden Ignis, Emberfall Citadel | forge glow, dry humour | Own picture |
| A Lamp in Every Window | Cook 5 suppers for the evening; Have Hester round to your hearth | Hester, The Hollow Crown | grey stone, one warm colour | Objective rows |

## Town closing quests (8 of 8 with their own picture)

| Quest | Subject | Giver | Mood | Picture |
|---|---|---|---|---|
| Supper in the Granary | The crew’s supper | Mabel the Cook, Willowbrook | homely, early evening | Own picture |
| Under the Hare Moon | Hare Moon cake | Granny Bramble, Mossbarrow | harvest gold, a little mischief | Own picture |
| Iron for the Fleet | The mended fleet | Smith Tolla, Saltmere | salt wind, working harbour | Own picture |
| Before the Long Night | The watch-lamp | Captain Hrod, Ironpeak Hold | cold and stubborn, firelit | Own picture |
| Wraithlight | Supper for the road | Mother Alder, Gloomfen | mist and lantern light, gentle | Own picture |
| The Furnace Heart | The furnace’s ember | Warden Ignis, Emberfall Citadel | forge glow, dry humour | Own picture |
| The Hermit’s Riddle | The riddle’s answer | Abbot Seren, Skyreach | thin air, quiet and bright | Own picture |
| The Last Bloom | The last bloom | The Last Herald, The Hollow Crown | grey stone, one warm colour | Own picture |

## The Wick at Rest (3 of 3 with their own picture)

| Quest | Subject | Giver | Mood | Picture |
|---|---|---|---|---|
| The Wick at Rest: Supper for Wren | Supper for Wren | Elder Wren, Willowbrook | homely, early evening | Own picture |
| The Wick at Rest: The Long Table | The long table | Mabel the Cook, Willowbrook | homely, early evening | Own picture |
| The Wick at Rest: Lights Out | The last lamp | Elder Wren, Willowbrook | homely, early evening | Own picture |

## Relic chapters (0 of 9 with their own picture)

| Quest | Subject | Giver | Mood | Picture |
|---|---|---|---|---|
| A Map in the Bark | Chop 15 oak logs for the mill door; Pack 8 cooked shrimp for the road | Elder Wren, Willowbrook | homely, early evening | Objective rows |
| The Bramble Mill | Study the scarecrow in your field guide; Drive off 8 scarecrows at the mill | Granny Bramble, Mossbarrow | harvest gold, a little mischief | Objective rows |
| The Miller’s Strongbox | Smelt 5 bronze bars for a new key; Bring in 5 harvests, as the miller would have | Granny Bramble, Mossbarrow | harvest gold, a little mischief | Objective rows |
| A Lantern in the Ore | Mine 40 ore to clear the old shaft; Smelt 10 iron bars for supports | Foreman Dunmore, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| The Drowned Gallery | Study the mountain troll in your field guide; Clear 12 raiders from the gallery | Foreman Dunmore, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| The Lamplighter’s Rest | Craft 5 items at the lamplighter’s bench; Cook 15 meals for the miners | Foreman Dunmore, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| A Shard of Starlight | Hunt 15 great bustards; Quiet 8 cloud golems | Brother Aldous, Skyreach | thin air, quiet and bright | Objective rows |
| Where the Star Fell | Study the shade in your field guide; Drive 15 shades from the crater | The Last Warden, The Hollow Crown | grey stone, one warm colour | Objective rows |
| Starlight Returned | Smith 10 pieces for a worthy setting; Return the star shard to its heart | The Last Warden, The Hollow Crown | grey stone, one warm colour | Objective rows |

## Working quests (8 of 14 with their own picture)

| Quest | Subject | Giver | Mood | Picture |
|---|---|---|---|---|
| The Hungry Cook | Cook 8 shrimp | Mabel the Cook, Willowbrook | homely, early evening | Objective rows |
| A Miner's Pick | Copper pickaxe | Old Brannoc, Willowbrook | homely, early evening | Objective rows |
| Furs for the Long Night | Potion of Haste | Hearthkeeper Brunn, Ironpeak Hold | cold and stubborn, firelit | Own picture |
| Lanterns over the Bog | Lantern tea | Boatwright Sorrel, Gloomfen | mist and lantern light, gentle | Own picture |
| Ash and Glass | Treasure chest | Magmasmith Kael, Emberfall Citadel | forge glow, dry humour | Own picture |
| Feathers of the Gale | Runite arrows | Brother Aldous, Skyreach | thin air, quiet and bright | Own picture |
| Golems of the Stair | Potion of Might | Abbot Seren, Skyreach | thin air, quiet and bright | Own picture |
| Thunder in the Loom | Storm ray skewers | Brother Aldous, Skyreach | thin air, quiet and bright | Own picture |
| The Apiary Roof | Saw 20 magic planks for the hive covers; Bring 10 adamant bars for the hive bands | Abbot Seren, Skyreach | thin air, quiet and bright | Objective rows |
| Silk for the Flags | Sail to Cloud Shoal 3 times; Bring 4 cloud silk for the flags | Brother Aldous, Skyreach | thin air, quiet and bright | Objective rows |
| Voidstone Foundations | Treasure chest | The Last Herald, The Hollow Crown | grey stone, one warm colour | Own picture |
| Threads of the Saint | Ghostfin supper | The Last Herald, The Hollow Crown | grey stone, one warm colour | Own picture |
| Rooms for the Road | Saw 15 elder planks for bed frames; Smith 10 pieces of hardware for the doors | Hester, The Hollow Crown | grey stone, one warm colour | Objective rows |
| The King’s Ledgers | Search 8 rooms of the royal vault for the ledgers; Bring 2 diamonds to start the repayments | Hester, The Hollow Crown | grey stone, one warm colour | Objective rows |

## Errands (0 of 27 with their own picture)

| Quest | Subject | Giver | Mood | Picture |
|---|---|---|---|---|
| Seeds of Hope | Harvest 5 potatoes | Granny Bramble, Mossbarrow | harvest gold, a little mischief | Objective rows |
| Egg Hunt | Collect 5 eggs; Pet your animals 3 times | Granny Bramble, Mossbarrow | harvest gold, a little mischief | Objective rows |
| The Stillroom Shelf | Harvest 2 onion plots; Blend 2 batches of reed bait | Granny Bramble, Mossbarrow | harvest gold, a little mischief | Objective rows |
| Quick Fingers | Steal successfully 8 times | Whisper, Saltmere | salt wind, working harbour | Objective rows |
| The Salt Cod Supper | Cook 10 fish | Chef Piers, Saltmere | salt wind, working harbour | Objective rows |
| Forged in Salt | Smelt 8 bars; Smith 4 items | Smith Tolla, Saltmere | salt wind, working harbour | Objective rows |
| The Deep Vein | Mine 10 coal; Mine 4 gold ore | Foreman Dagna, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| Frozen Catch | Catch 6 lobsters; Cook 6 lobsters | Hearthkeeper Brunn, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| Dwarven Steel | Smelt 5 steel bars; Smith 5 items | Smith Grotta, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| Lanterns and Yew | Chop 12 yew logs | Boatwright Sorrel, Gloomfen | mist and lantern light, gentle | Objective rows |
| Swamp Supper | Catch 12 monkfish; Cook 12 monkfish | Mother Alder, Gloomfen | mist and lantern light, gentle | Objective rows |
| Forge of Embers | Mine 5 runite ore | Magmasmith Kael, Emberfall Citadel | forge glow, dry humour | Objective rows |
| Shark Feast | Catch 15 sharks; Cook 15 sharks | Quartermaster Vess, Emberfall Citadel | forge glow, dry humour | Objective rows |
| Tattercaps in the Lane | Shoo 3 tattercaps out of the lanes; Drive 3 rilljaws back into deep water | Elder Wren, Willowbrook | homely, early evening | Objective rows |
| The Silver Seam | Mine 8 silver ore; Catch 8 pike for the miners’ supper | Old Brannoc, Mossbarrow | harvest gold, a little mischief | Objective rows |
| The Wreck Divers | Clear 5 wrecklings from the hulks; Catch 10 salmon for the salvage crew | Harbourmaster Ilsa, Saltmere | salt wind, working harbour | Objective rows |
| Goats in the Pass | Hunt 6 mountain goats; Turn back 5 ice wolves | Captain Hrod, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| Gold for the Hall | Mine 12 gold ore; Smelt 5 gold bars | Foreman Dagna, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| Raiders at the Gate | Repel 8 raiders; Cook 10 lobsters for the watch | Captain Hrod, Ironpeak Hold | cold and stubborn, firelit | Objective rows |
| Adamant Rivets | Mine 8 adamant ore; Smelt 5 adamant bars | Boatwright Sorrel, Gloomfen | mist and lantern light, gentle | Objective rows |
| The Reed Stalkers | Clear 8 reedstalkers; Drive off 8 bogsnappers | Gravewarden Lysa, Gloomfen | mist and lantern light, gentle | Objective rows |
| Hounds of the Caldera | Break up 12 hounds; Unravel 6 cinderlooms | Warden Ignis, Emberfall Citadel | forge glow, dry humour | Objective rows |
| The Angler’s Lantern | Catch 15 anglerfish; Cook 15 anglerfish | Quartermaster Vess, Emberfall Citadel | forge glow, dry humour | Objective rows |
| Star Iron | Mine 12 astralite; Smelt 5 astral bars | Abbot Seren, Skyreach | thin air, quiet and bright | Objective rows |
| Tea for the Long Stair | Bring in 10 moonmelons for the teahouse; Brew 4 draughts for the shelf | Brother Aldous, Skyreach | thin air, quiet and bright | Objective rows |
| Echoes in the Dark | Silence 10 echohusks; Disperse 8 shades | The Last Herald, The Hollow Crown | grey stone, one warm colour | Objective rows |
| Firewood and Soup | Chop 12 gloomwood logs for the grate; Cook 15 hot suppers for the pot | Hester, The Hollow Crown | grey stone, one warm colour | Objective rows |
