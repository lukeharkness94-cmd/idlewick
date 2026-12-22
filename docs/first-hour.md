# First hour and returning players (Nov 2026)

> **Historical.** The runs below are from 26 November, before the opening was rebuilt on 28 November. The current
> fresh-save runs (1 December: kitchen and sword 24.5 minutes to the first boss, timber and sword 21 minutes, none
> beating Old Tusk within 90 minutes) are in docs/handoff-archive.md (whole-game-qa); rerun `SEED=7 node scripts/play-first-hour.cjs`
> whenever the opening or the first two bosses change and update both.

## How this was checked

- `node scripts/sim-opening.cjs`: fresh-save engine simulation of a purposeful beginner (minutes to each combat level,
  Grubnash forecast).
- `MIN=60 node scripts/play-first-hour.cjs` (new): a scripted beginner in the real page that follows Home's Next
  step, closes pop-ups, and logs every pop-up, notification, stopped task and Next-step change.
- A six-hour absence: a mid-opening save with its clock moved back, reloaded to read the welcome-back summary.

These are automated results. They show what the systems do for a player who follows the guidance; they are not
player feedback. Human sessions should still follow `docs/playtest-plan.md`, especially for how the first hour feels.

## What the walkthrough found, and the fixes

| Found (automated) | Fix |
|---|---|
| "Train for Grubnash" sent a beginner to fight chickens with no cooked food; a 10-health hero was knocked out every few minutes, ending each training run. | Next step asks for food first when food heals less than your health: catch about a dozen fish, cook them, then train. The same rule covers every region's training (`DQ.foodStep`). |
| An idle beginner trains only Strength (the starting focus): Attack 1 and Defence 1 at combat 8, so they miss constantly. | When Attack, Strength or Defence falls three levels behind, the step names it and one click switches the training focus and starts the fight. |
| The boss forecast cache ignored food under 20 health and current health, so "Challenge Grubnash" stayed up after defeats left the pack empty (five losses in a row). | The cache key follows food relative to your health, current health, abilities and training focus. |
| After a first boss victory the fight restarted at once at low health, so the win was often followed by a defeat. | A first boss victory ends the fight; later repeat fights for loot are unchanged. |
| Combat XP counted overkill damage (a 30-damage hit on a 4-health goblin paid for 30). Six hours on goblins took Strength 9 to 50 and Hero 9 to 50. | XP counts damage up to the creature's remaining health. The same absence now gives Strength 9 to 34. The opening's combat 8 moves from 25 to 27 minutes; coin milestones are unchanged (`sim-economy.cjs 24`). |
| "Equip your…", "Wear your…", "Switch to your…" and "Slot …" steps only opened a page; "Challenge …" opened Combat, where the boss is behind a pop-up. | Those steps act directly: equip the item, slot the ability, start the boss fight. |
| "Rest to full health first" flickered with "Slot Power Strike" every 30 seconds while training. | Rest advice waits for 60% health while you are fighting something else (90% otherwise). |
| A new skill brought two pop-ups in a row ("Cooking unlocked", then "Cooking: getting started"); eight pop-ups in the first ten minutes. | The skill's quick guide rides inside its unlock pop-up and counts as seen; five pop-ups in the first thirty minutes. |

## After

Guided beginner, first hour. The earlier claim here ("Grubnash defeated first try at about 30 minutes") could not be
verified: the harness's button allow-list lacked `huntquest`, so it never clicked "Patrol the east farms" and stayed on
Mudlings. The fixed harness (Part C Task 17, 26 Nov 2026) replays the guided path with these scripted, simulated-time
results (Sword, fresh hero, `MIN=60 node scripts/play-first-hour.cjs` against the packaged build; one run, not a player
average):

| | Broken harness (historical) | Fixed harness |
| --- | --- | --- |
| Goblin Menace | still active, 0/6 | complete at 5.1 min |
| Grubnash first challengeable | never reached | 20.5 min ("Challenge Grubnash" became the Next step) |
| Grubnash challenged | no | yes, at 20.5, 21.5 and 26.0 min |
| Grubnash defeated | no | at 26.5 min, on the third try: the first two were knocked out with no armour; the guide then equipped bronze armour from the pack and he fell |
| End state at 60 min | Hero 10, Combat 11, 4,562 coins, 17 inventory items, 1,278 Mudlings | Hero 12, Combat 13, 7,553 coins, 26 inventory items, 436 kills in all; Tusks and Trouble done in Mossbarrow, King of the Wood active |
| Page and console errors | 0 | 0 |

So Grubnash is reached and beaten inside the first hour, but not first try: two knock-outs before armour went on.
Task 18's "Before Grubnash" checklist addresses that.

Returning after six hours: the welcome-back summary shows the task, the two-hour taper, XP, coins, loot, level-ups,
three away decisions (duel, pedlar, trader), a discovery and journal lines, then Home's Next step.

## Still worth a human look

- Whether a skill level-up card every 90 seconds early on feels rewarding or noisy.
- Whether the food-before-training step reads as care or as a chore.
- How players feel about the welcome-back decisions after short versus long absences.

## A taste of each new skill (22 Dec 2026)

`SEED=7 MIN=40 node scripts/play-first-hour.cjs`, the scripted beginner following Home's Next step, on the build before
(827e2f0) and after js/skill_tastes.js. Before: "Train for Grubnash" on mudlings without a break from 11.5 to 19.5
minutes. After: potatoes planted at 8.0, the gauntlet at 8.5, the harvest at 10.5, Hettie's quest and the first coifs at
11.5, lures and three chickens at 15.0; the longest stretch of training is 3 minutes (15.5 to 18.5). Both are ready for
Grubnash at 19 to 20 minutes, so the road is no longer. In the "before" run the script did not press Home's Buy armour
button, so its win at 30.5 minutes says nothing about the real wait. One seed, one opening, a script and not a person:
whether each task feels like a treat or an errand needs a human to say.
