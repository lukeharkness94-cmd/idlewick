# Proposals awaiting approval (Nov 2026)

Nothing here is built. Each one needs new rewards, unlocks or quests, or a balance decision.

## 1. Herbalism: an earlier first strong potion — APPROVED AND BUILT (13 Dec 2026)
- **Problem**: Potion of Might needed Tier II research, so the stretch between unlocking Herbalism and brewing something that changes a fight was long. The approved emergency draught auto-drink helps, but only as a safety net.
- **Built**: War Brewing (Might) moved to Tier I (Scholarship 1), cost unchanged (6,000 coins, 10 iron bars, 45 min; js/research.js). Halving the cost was measured and left alone: Scholarship 10 (Tier II) was the binding gate, not the coins, so half price changed nothing. Granny Bramble's errand The Stillroom Shelf (Mossbarrow, Hero 14, after Seeds of Hope: harvest 2 onion plots, blend 2 batches of reed bait) pays Herbalism materials: 6 onions, 4 cabbages and 2 sunbloom, enough for one early Might potion.
- **Evidence** (`node scripts/sim-economy.cjs 24 --herb`, Herbalism opened at Hero 12 at 0.6 h): War Brewing researched 4.0 h before (3.4 h after the unlock), 2.3 h after the change (1.6 h after the unlock); half price at Tier II 4.0 h. The first Might potion moves little (9.0 h before, 9.2 h after in the sim's other noise) because sunbloom, not research, is the gate: it needs Farming 50 and seeds sold only from Gloomfen (reached at 8.5 to 8.8 h). The Stillroom Shelf's two sunbloom are the only earlier route; a lasting fix would need an owner decision on sunbloom seeds or the recipe. Bosses: `COUNTER=1` and `AUTO=1 node scripts/sim-bosses.cjs` unchanged within run-to-run noise (they do not read research); `COMPARE=1` already showed Might + Haste at the early gates as 100% wins with less food (Oldtusk 11.7 to 9.3 food a win), not a trivial fight. `node scripts/sim-economy.cjs 24` unchanged.

## 2. Ironpeak midgame chapter (Hero 32 to 45) — APPROVED AND BUILT, see HANDOFF "Town quests"
- **Problem**: every Ironpeak quest unlocks at Hero 32 or below, and Gloomfen's quests start at 50 behind Frostmaw (requirement 45). Players near Hero 46 have no new story; the Next step card now points to training and Frostmaw, which fixes the presentation only.
- **Proposal**: three quests for an existing Ironpeak giver at Hero 36, 40 and 44 (mining, smithing a named piece, and a Frostmaw preparation step), reusing existing items and creatures. Rewards: XP and coins in line with neighbouring quests, with no new gear.

## 3. Bosses after melee parity
- **Decision**: melee now wins 80 to 100% against bosses at their requirement (see economy-evidence). Should the later bosses get harder again so that counters matter more, or stay as they are?
- **Option A**: leave as is (recommended until playtests say fights are too easy).
- **Option B**: raise Frostmaw onwards by about 10% health. Re-run COMPARE and PARITY before choosing.
