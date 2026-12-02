# December review build

Baseline for this pass is `dc1da4e` on the desktop line, with `d120c14` as its upstream December review baseline. Existing item, quest, activity and equipment IDs remain valid.

## Implemented

- The elapsed bands for an absence are 2 hours at 100%, 6 at 50% and 16 at 25%, for up to 9 hours of credited work. A six-hour absence credits four hours. Hero tasks and the village work clock share this budget. Conditions are evaluated at the original wall-clock time as the replay progresses. The 30 November regional-ceiling compatibility stub has been removed.
- Stops record which task ended, why and when. A live defeat schedules five minutes at the hearth, persists through reload and advances the queue once the hero recovers. Unattended fighters withdraw before lethal damage. The three pace floors are 40%, 25% and 15%.
- One restock per activity uses exact, affordable local stock for recipes, arrows or runes. The Gameplay setting can turn it off. The return summary shows each purchase and stop. Recovery never buys a material-gated shop upgrade, accepts a quest, or pays for a story option.
- After First Steps, unanswered modal story, encounter and optional side-job decisions close after 60 seconds. Their existing journal, quest or inbox record remains available. The tutorial stays player-paced. The current reviewed choices are deferrable. A future required decision should only supply an automatic choice when its default is explicitly authored, reversible, and costs nothing.
- New First Steps saves get distinct food and timber objectives. Mabel's cooked shrimp count toward the inn. Wren's logs count toward the well. Accepted earlier quest records retain their original route and counters. The stool is part of Wren's dialogue. A hands-on stool recipe and the additional route rewards remain to be designed against the Crafting gate.
- Home retains one next step until First Steps and Grubnash are complete. The Goal Board then combines a dismissible current suggestion, the existing project or quest pin, and Trophy Hall progress.

## Evidence and remaining work

The earlier seeded six-hour shrimp fixture yielded 14,021 raw shrimp at Hero 30 and Fishing 33. Applying four credited hours to that baseline yielded 9,161 at Hero 26 and Fishing 29. These figures show the effect of time alone. The old 500-shrimp fixture depended on a regional level ceiling. Use a dedicated economy simulation before changing resource yields.

Two Herbalism recipes already make Trail scent blend, at levels 15 and 20. Goodtrail uses that ingredient. Honey cake was missing from the Hunting guide's recipe table and is now listed. The recipe check resolves every declared input/output against the item registry. The six overlapping combat entries occur across neighbouring areas with different weights. Keep each activity's route valid while auditing encounter distribution and migrating old fixed targets. The existing gathering commission selector filters material sources by eligibility, reach, and discovery before choosing an order.

Continue in this order:

1. Finish the accelerated opening pass and the branch-specific rewards with alternate later sources. Keep Wren's letter ahead of the reply and preserve the equipped starter and supplies. Then add a practical post-Grubnash weapon upgrade and meal route. Rerun the four fresh-hero paths through 90 minutes before deciding whether to adjust Old Tusk's health or damage. The forecast threshold for regional challenges belongs to the mini-bosses.
2. Add depth in the existing systems. Extend Combat tactics with optional triggers while retaining the viable automatic preset. Add Sailing rigs with Storm as the safe default. Separate hunting for materials from capture and trust. Add queued Beastmastery drills without reopening retired expeditions. Maintain all 210 depth milestones and preserve legend leads and their guarantees.
3. Reconcile the quest rewrite against the exact December list of 63 intended quests. The runtime has 148 quests, including 22 marked main and 14 legend leads. The list is needed to identify the intended scope without discarding live content. Finish the lore, decorating, scaled restoration routes, first-use guidance, heists, spot events and notification work around that pass.
