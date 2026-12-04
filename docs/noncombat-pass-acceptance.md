# Non-combat skill pass

The baseline is the packaged game at 126188b. The compatibility check starts that build and the candidate in separate browsers. It compares individual recipe IDs, their order, levels, inputs and outputs, registered rare-find spots, legend IDs and the full reward records for all sixteen skills. It also checks that every old unlock is still listed at its old level and every old item and quest ID exists.

## Which decisions overlap?

| Skill | What makes it worth playing | Where it meets another system |
|---|---|---|
| Fishing | Learn which bait a fish likes, set pots and chase a heavier catch at a favourite spot. | Hunting also rewards learning preferences. Pots yield fish on a timer and each fishing spot tracks weight. Hunting remembers the quarry’s response to a lure. |
| Woodcutting | Coppice trees when you need straight poles for field equipment. | Crafting consumes the poles to make pots and traps. Carpentry uses timber to build fittings. Neither produces the raw poles. The ancient tree and Mining’s shaft already share a long-goal structure. |
| Mining | Shore up a seam when faster swings are worth the chance of having to clear a collapse. | Smithing consumes the ore. Shoring changes extraction risk, whereas shared heat changes coal use in the furnace. |
| Thieving | Decide when to leave a suspicious mark and when to turn the haul over to a fence. | Sailing trades ordinary cargo. Fences accept stolen goods and mark alertness changes with repeated theft. |
| Farming | Plan neighbouring crops for hybrid seed and choose livestock for traits their young can inherit. | Beastmastery chooses a companion for the trick it brings to work. Cooking consumes crops and Herbalism uses plants, while Farming owns the plot and its growing history. |
| Hunting | Try a lure on a quarry and use its remembered verdict when you hunt there again. | Beast capture and Hunting both use staged encounters, but capture yields a companion while Hunting records lure knowledge and yields materials. This pass preserves the existing encounter implementations. |
| Cooking | Season a batch for healing or practice and choose the travel meal worth taking with you. | Cooking and Herbalism both make consumables. Seasoning changes the planned batch, while a brewer’s level sets draught strength. |
| Smithing | Choose a shared heat when one batch of steel will save coal. | Crafting makes the paired jewellery, Smithing forges gear and Enchanting marks an individual finished copy. |
| Crafting | Work towards a matching gem ring and amulet and decide when their set bonus beats a mixed pair. | The bonus depends on two worn pieces. An inscription belongs to a single copy and survives an equipment change. |
| Carpentry | Build a permanent skiff refit when the time it saves is worth the materials. | Sailing chooses the destination and orders for each voyage. Both can affect journey time, but buying the permanent fitting is a separate decision from sending the ship out. The refit remains a one-time decision. |
| Herbalism | Decide which draught to brew with the strength your Herbalism level gives the batch. | Goodtrail benefits Hunting and Beastmastery. Neither beneficiary determines its potency. Draughts are consumed and inscriptions stay on gear. |
| Enchanting | Choose which individual piece deserves an inscription that changes how you handle that copy. | Smithing and Crafting make equipment. Matching gems change a worn set bonus. Herbalism changes consumable strength. None provides Homeward or Merchant’s ward on one copy. |
| Scholarship | Notice a name or clue in a finished study and choose whether to follow it through the journal. | The ordinary quest system handles acceptance, objectives and rewards. Ignoring the clue leaves study progression open. Leads reuse existing people, places and items. |
| Sailing | Choose what your ship will do at a harbour and how to fit it for the destinations ahead. | Carpentry builds a permanent refit. Exploration uncovers local observation shortcuts. Those shortcuts never replace a sea voyage. |
| Exploration | Revisit a charted ruin to uncover its next stage and shorten future observation walks there. | Ordinary town travel and Sailing still take their original routes. Ruins remember a place, Hunting remembers a lure verdict and the creature guide records an encounter. |
| Beastmastery | Pick a companion whose individual trick suits the job you are about to do. | A captured companion can help another skill. Hunting yields quarry materials, while Farming’s livestock produce and breed on the farm. |

Materials, commissions, rare finds, weather and field-guide presentation are shared across skills by design. They do not by themselves supply a skill’s distinct decision. Several gold rows describe different uses of a decision available at the same level. They do not introduce additional progression gates.

## Reproduce the comparison

Run `node scripts/check-depth-pass.cjs "/path/to/Task 0 build.html" "/path/to/evidence"` after rebuilding the game. The JSON lists each skill’s before/after milestone order and reward checkpoints. The screenshot comes from an actual imported hero. On this build the old save resumed Fishing and produced two additional shrimp. All 763 item IDs survived. The two additional quest IDs are the optional Scholarship leads.

The five combat ladders and second wind await the separate combat brief.

## Defaults-only results

Two fresh sword heroes followed the Home recommendations with the same random seed and ordinary supplies. The online run used the foreground activity clock. The away run used the offline simulator in 30-second intervals. Neither selected a voyage rig, configured tactics, followed a Scholarship lead, entered a tracked ruin or inscribed equipment. These are accelerated Home-guided runs, not human playtests.

Both cleared Willowbrook, reached Mossbarrow and finished six quests. The online run reached Hero 19 at 122 simulated minutes, when the policy stopped making progress. The away run reached Hero 36 at the 600-minute limit. Both ended with Home recommending “Remove Power Strike”. This establishes a dead end for the tested policy, not a proof that every alternative route is blocked. Full defaults-only completion is unverified. The owner’s completion criterion for the two optional Scholarship leads is availability in the journal. Their acceptance and rewards are optional. An isolated browser fixture finished both studies, reloaded, and opened each named lead in the journal’s Current list. Both displayed Accept quest with no quest state recorded. The fixture also verified the first lead could subsequently be claimed exactly once.

## Build and presentation

The packaged game contains all 228 source scripts in index order. The engine regression reported 129 passes. At 1440 × 900 the browser checked eight milestones, three highlighted decisions and a fully visible Close button on all sixteen non-combat panels. The larger panel draws additional columns where the display allows. This change applies only when a non-combat milestone list is present.


## Final regression result

The runner exercised 129 test files. It reported 107 first-run passes, 15 passes on retry and seven persistent failures. The two layout retries (UI rules and the all-screen audit) followed shipyard fixes; each also passed independently. The other thirteen retries passed without an associated fix. The original Task 0 suite had 124 first-run passes, one retry pass and eight failures across 133 files. The scopes differ because the current run omits dedicated combat checks and includes newly added coverage.

All seven persistent failures also failed at Task 0: creature-roster, item-navigation-ui, play-feedback-ui, skill-first-steps, ui-effects, ui-journeys and writing-navigation-stability-ui. The eighth baseline failure was the deferred combat close-up check. The review branch is available for testing. Universal defaults-only completion remains unverified.
