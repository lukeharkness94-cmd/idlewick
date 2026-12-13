# December review build

Baseline for this pass is `dc1da4e` on the desktop line, with `d120c14` as its upstream December review baseline. Existing item, quest, activity and equipment IDs remain valid.

## Implemented

- The elapsed bands for an absence are 2 hours at 100%, 6 at 50% and 16 at 25%, for up to 9 hours of credited work. A six-hour absence credits four hours. Hero tasks and the village work clock share this budget. Conditions are evaluated at the original wall-clock time as the replay progresses. The 30 November regional-ceiling compatibility stub has been removed.
- Stops record which task ended, why and when. A live defeat schedules five minutes at the hearth, persists through reload and advances the queue once the hero recovers. Unattended fighters withdraw before lethal damage. The three pace floors are 40%, 25% and 15%.
- One restock per activity uses exact, affordable local stock for recipes, arrows or runes. The Gameplay setting can turn it off. The return summary shows each purchase and stop. Recovery never buys a material-gated shop upgrade, accepts a quest, or pays for a story option.
- After First Steps, unanswered modal story, encounter and optional side-job decisions close after 60 seconds. Their existing journal, quest or inbox record remains available. The tutorial stays player-paced. The current reviewed choices are deferrable. A future required decision should only supply an automatic choice when its default is explicitly authored, reversible, and costs nothing.
- New First Steps saves get distinct food and timber objectives. Mabel's cooked shrimp count toward the inn. Wren's logs count toward the well. Accepted earlier quest records retain their original route and counters. The timber route uses five gathered logs to make a stool with Brannoc at the well. The quest action needs no unlocked making skill. Earlier accepted timber quests still ask the player to deliver logs.
- Home retains one next step until First Steps and Grubnash are complete. The Goal Board then combines a dismissible current suggestion, the existing project or quest pin, and a long-term track the player picks (13 Dec 2026: Trophy Hall by default, or Achievements, Museum wings, Beasts kept or Creatures met through a Long-term dropdown, saved in `S.goalLong`; the slot shows the track's live count and opens its page).

## Opening and Mossbarrow follow-up

- The fresh-hero road now reaches Willowbrook in about five seconds of walking. The original road and scenes are still available from the Journal replay. The first arrival reply remains player-paced.
- Hunter Wynn rewards the existing `Tusks and Trouble` patrol with an Iron sword, Oak shortbow or Oak staff according to the style equipped when the hero claims the quest. The reward preview uses that choice and the quest records the awarded style. A quest already claimed on an older build keeps its original reward history.
- Mossbarrow stew turns a cooked sardine and a loaf into 14 health at Cooking 5. Home offers it when low on food and the ingredients are already in the pack. Old Tusk's training suggestions use creatures at or below the player's Combat level, capped at level 16 in Mossbarrow.
- Home tracks the quest that matches its current suggestion. Travel can now stand on its own even if the player has a different active quest or pin.

## Evidence and remaining work

The earlier seeded six-hour shrimp fixture yielded 14,021 raw shrimp at Hero 30 and Fishing 33. Applying four credited hours to that baseline yielded 9,161 at Hero 26 and Fishing 29. These figures show the effect of time alone. The old 500-shrimp fixture depended on a regional level ceiling. Use a dedicated economy simulation before changing resource yields.

Four fresh-hero replays used the existing Home-guided policy, seed 19 and 30-second work steps without granted progression. They include the new weapon reward, stew and training guidance. The timber replay started before the hands-on stool action was added. None entered Old Tusk's fight by 90 minutes.

| Route | Grubnash before | Grubnash after | Combat at 90 min before → after |
| --- | ---: | ---: | ---: |
| Sword, kitchen | 23 min | 22.5 min | 15 → 17 |
| Bow, kitchen | 24 min | 25 min | 14 → 15 |
| Staff, kitchen | 32.5 min | 32 min | 12 → 12 |
| Sword, timber | 20 min | 19 min | 15 → 17 |

All four runs are still below Combat 18. The staff run spent repeated intervals gathering and making runes, cooking and returning to combat. The recorded runs obtained none of the new stew under the scripted policy. The boss's own damage and health cannot explain this particular delay because the replays had yet to start its fight. The new recipe and reward are verified separately with browser fixtures.

Two Herbalism recipes already make Trail scent blend, at levels 15 and 20. Goodtrail uses that ingredient. Honey cake was missing from the Hunting guide's recipe table and is now listed. The recipe check resolves every declared input/output against the item registry. The six overlapping combat entries occur across neighbouring areas with different weights. Keep each activity's route valid while auditing encounter distribution and migrating old fixed targets. The existing gathering commission selector filters material sources by eligibility, reach, and discovery before choosing an order.

Continue in this order:

1. Complete the opening's branch-specific rewards with alternate later sources. Keep Wren's letter ahead of the reply and preserve the equipped starter and supplies. Use the four 90-minute fresh-hero paths to decide whether Old Tusk's readiness gate, preparation route or stats need a further pass. The forecast threshold for regional challenges belongs to the mini-bosses.
2. Add depth in the existing systems. Extend Combat tactics with optional triggers while retaining the viable automatic preset. Add Sailing rigs with Storm as the safe default. Separate hunting for materials from capture and trust. Add queued Beastmastery drills without reopening retired expeditions. Maintain all 210 depth milestones and preserve legend leads and their guarantees.
3. Reconcile the quest rewrite against the exact December list of 63 intended quests. The runtime has 148 quests, including 22 marked main and 14 legend leads. The list is needed to identify the intended scope without discarding live content. Finish the lore, decorating, scaled restoration routes, first-use guidance, heists, spot events and notification work around that pass.
