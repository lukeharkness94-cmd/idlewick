# Idlewick programme plan

22 December 2026, checked against main at 8ea2e9d. **Approved 22 December; steps 0 to 3 are done (step 3's findings are in docs/evidence-2026-12.md), step 3b, the layer audit, was approved on 24 December, step 4 is built (guilds, Bell Raids, restocking while away, late selling prices), step 5 is built (Scholarship, Enchanting, Carpentry), and so are step 6 (houses, towns, suppers) and step 7 (Exploration).** We went through every part on 22 December; section 7 holds what you chose, and it wins wherever an earlier section differs. Your brief was written at fae999b, eleven commits earlier, so I checked its claims against the current code first.

## Test baseline

Full suite at 8ea2e9d (today's main), 22 December: 239 test files, **237 passed, 2 flaky, 0 failed**, in 84 minutes, two at a time. A flaky test failed alongside others and passed alone. The two are `bell-raids` and `ux-roles`; both look like timing in the test, and I'd steady them when their areas are next touched.

The 218 passed, 3 flaky, 0 failed in the brief is from 20 December.

## 1. What I found when I checked the brief

### Confirmed

| Claim | What the code shows |
|---|---|
| The ledger quest misleads | It says "Either way the reward is the same", then gives the Warden's greathelm or the Smuggler's knot two quests later. Neither has another source. |
| First Steps "No thanks" is permanent | Yes. |
| Wyrmslayer says 85 | Yes, and it is the only boss quest with a wrong number. The other seven match 8, 18, 25, 45, 65, 90 and 97. |
| Welcome Back lost its sections | Six files add to a list that nothing in the game reads. Only tests call it. |
| Scholarship's XP is broken | All 31 studies together give 179,820 XP, which reaches level 34. The rest is Field notes at 1,800 XP an hour per slot: about 9,000 hours to 99 with both slots, before study-speed bonuses. |
| Enchanting is thin | Recipes start at 25, then 52, then 72. |
| Carpentry stops | 13 recipes, the last at 82. |
| Exploration stops | The last new place opens at 65. |
| Farming animals end at 50, spells stop getting stronger at 56 | Yes. Later spells keep the same maximum hit. |
| Full rent is 45,750 coins an hour | Yes, with all eight houses fully upgraded. |
| 26 "who" twists are dead | Yes, 26 of 42. |
| Few quest verbs | Fighting is 70 objectives. Host has 7, restored 5, visit 1 and survey 1. |
| Smaller interface faults | The 800 x 600 desktop minimum, the unstyled guide chips, the world card above pop-ups and tooltips above unlock moments are all real. |
| No automatic recovery on desktop | Yes. The browser version falls back to the previous save; the desktop version does not. |

### Already fixed or out of date

- **Questmaster** pays its full 25,000 coins. Fixed on 21 December and checked in the loaded game.
- **Daily errands** have grown with your level since this morning, in amount and pay.
- **HANDOFF** is current to today.
- **Duplicate menus:** the left rail shows only skills. The old rail menu is still in the code but hidden, so this is a clean-up.

### Where I disagree with the framing

1. **Guild counts are not oversized.** 42 to 84 hours is 42 quests at one to two hours each, which is their stated size. The joining quests I could time take between a few minutes and 1.9 hours at level 99, not counting gathering their materials. Cutting to one to two hours may change nothing. Whether each quest is interesting matters more.
2. **Rent may not be the fountain.** In a 48-hour run, a bot that sells everything it gathers was earning about 83,000 coins an hour by Hero 75. Rent from its six houses, with no upgrades, was 6,800. Even full rent is about half of that. Selling gathered goods looks like the larger source. Stage 3 must settle this before anyone touches rent.
3. **"Nothing bespoke after 41" is too strong.** Crop crossing opens at 50, livestock lines at 60, a second companion at 75, and the ancient tree and deep shaft at 80. It is fair for Scholarship, Enchanting, Carpentry, Exploration, Cooking and Smithing.
4. **The programme adds to skills you asked me to protect.** You list Thieving, Sailing and Beastmastery as thriving, and Stage 10 gives each of them a new system. You chose to build all three.

## 2. Your eleven decisions, and what I need to flag

| Decision | My understanding | Concern |
|---|---|---|
| 99 is an epilogue | No second taper. Guilds are honours. | None. |
| Housing purposes, rent kept | Strongroom is the default, with today's numbers. | None. |
| Exploration gets a core | Chart layers, and ruins you choose a use for. | None. |
| Three skill cores | Scholarship, Enchanting, Carpentry. | Attuning gear can add damage, so all eight bosses need re-testing. "Fittings" is already the cottage's word, so I would call Carpentry's "joinery". |
| Weapons down to three layers | Each cut approved by you. | **Infused gear cannot be one of the cuts.** It is all of Enchanting's new gear from 72 to 99, and Stage 5 says to leave it unchanged. |
| Quest verbs in, who twists out | Remove both endings as a choice. | The first ending also carries the giver's thanks and the bell clue, so that text moves into the quest. Older heroes who picked the second ending will read the first. |
| Rent taper only on evidence | Stage 3 decides. | See point 2 above. |
| Defence and Health stay attributes | Stances and Second Wind choices on the board. | None. |
| Specialism replaces improvements | The +1% XP goes. | Improvements are the largest coin sink, about 10.3 million. I would keep the five visible builds as the way a town's specialism is built, and replace only the XP. |
| Errands fold into orders at about 25 | No daily list. | This replaces this morning's work. The new amounts and pay carry over. |
| Gold means act now | Every place, with screenshots. | The record doesn't match the premise. See below. |

**Gold.** I can't find a 7 December rule saying gold means act now. The record for that day has you saying "we can keep the green". On 11 December you asked for buy buttons to be green, on 16 December you approved green for actions, and on 20 December you picked gold for reward chips and coins. I will still build it as decided: every green main button becomes gold. It has two knock-on effects:

- Coins and reward chips have to stop being gold, or they will look like buttons.
- The amber "Full" tag and the low-health warnings sit close to gold and need separating.

You have seen a mock-up sheet on three real screens and chose every green button.

### Other places the brief and AGENTS.md disagree

| Topic | AGENTS.md | The brief | What I would do |
|---|---|---|---|
| Pushing | Merge as soon as checks pass | Nothing without your say-so | Follow the brief: nothing is pushed, backups included |
| Old saves | Don't keep things alive for old saves | Players lose nothing | Follow the brief |
| Full test suite | Only when you ask | Green after each stage | Affected tests every stage, the full suite at five points (section 3) |
| Screenshots | 1920 x 1080, then 1440 x 900 | 1280 x 800 and the minimum window | Take all four |
| Type sizes 15 and 17 | Removed by you on 7 December | Bring them back | Leave them out (your choice, 22 December) |
| Bell Raids | One twist a week, by the calendar | Best of two, or choose for a fee | Follow the brief and edit the rule |
| Stances | Defence and Health have none | Guard stance at 40 and 70 | Follow the brief and edit the rule |

## 3. Order

I would keep most of yours and make five changes.

1. **Start with a safety net.** Desktop save recovery and the save tests move from Stage 13 to the front, because Stages 1, 6 and 10 all convert saves.
2. **Do the layer audit on paper straight after Stage 3.** Stages 5 to 8 each replace a small bonus, so we should agree which ones go first.
3. **Move the walk-away supply fix from Stage 9 to Stage 4.** Work that stops while you're away breaks the game's main promise. Restocking already exists for ingredients, ammunition and runes, but it buys only from the town you're in, once per task, and never food or bait.
4. **Build town specialisms, lodgers and hearth suppers with housing.** They share the same rooms, people and town scenes.
5. **Fix small interface faults early.** They go in Stage 2 with the Ranch tidy you approved today.

| Step | Contents | Needs | Risk | My working time |
|---|---|---|---|---|
| 0 | Safety net: desktop recovery, sample saves, a backup before each conversion | None | Low | 1 h |
| 1 | Rule breaks | 0 | Low. The helm and ring balance needs boss tests | 1 to 1.5 h |
| 2 | Return screen, one home per thing, gold, small interface faults, Ranch tidy | None | **High for gold:** it touches every page and up to 12 tests | 3 to 4.5 h |
| 3 | Evidence only: 100+ hour economy, first two hours, hours to 99 for every skill | None | Medium: a new simulation can mislead, so I will list what it leaves out | 2.5 to 3.5 h |
| 3b | Layer and weapon audit, on paper, for your approval | 3 | Low | 1 h |
| 4 | Guilds, Bell Raids, rent if proven, walk-away supplies | 3 | Medium | 2 to 3 h |
| 5 | Scholarship, Enchanting, Carpentry | 3, 3b | **High:** XP, boss balance and new art | 5 to 7 h |
| 6 | Housing, then town specialisms, lodgers and suppers | 0 | **High:** saves and town scenes | 7 to 9 h |
| 7 | Exploration | 3b | Medium | 4 to 5 h |
| 8 | Quest verbs, orders, who twists removed | 6, for hosts and lodgers | Medium: a lot of writing | 4 to 6 h |
| 9 | Combat edges | 5, 6 | Medium: slow simulations | 2.5 to 3.5 h |
| 10 | Late-skill batches and weapon cuts | 3b, 5 to 9 | **Highest:** weapon conversion, and size | 12 to 17 h |
| 11 | Museum display and achievement trims | 6 | Low | 1.5 to 2 h |
| 12 | Remaining interface edges | None | Low | 1.5 to 2 h |
| 13 | Housekeeping | All | Low | 1 h |

That is roughly 50 to 65 hours of my working time, not counting your approvals or full test runs. The basis is the last four days, when single features took about 10 to 90 minutes each. Treat the later stages as rough.

A full test run takes about 85 minutes. I suggest one after steps 2, 5, 6, 10 and 13, with the affected tests at every step.

### Dependencies to hold

- **Rent** is decided once, in step 4. Step 6 leaves its numbers alone.
- **Town improvements** keep their +1% XP until specialisms replace it in step 6. I would not build a stopgap in step 4.
- **Island materials** are spent on improvements and Masterwork, so both changes must leave them a use.
- **Guild counts** are set from measured action times, with a test that keeps each at one to two hours as skills change.

## 4. What is cut or shrunk

**Not being built**

- Champion rematches with handicaps.
- Town abilities for Bell Raid crews.
- Text sizes 15 and 17.

**Built on what exists, not beside it**

- **Festival and market specialities** extend the weekly festival and market day.
- **Fishing bait and pots:** both exist, so the bait is remembered for each fish.
- **Woodcutting and Mining:** the grove and mine grow around the ancient tree and the deep shaft.
- **Commissions** for Cooking, Smithing and Crafting: one shared design with nine pieces.
- **Gloomfen and Emberfall quests:** only if step 3 shows a stall. It doesn't (23 December), so no quests are added.

## 5. Saves

**For every stage**

- The save format, keys and file names stay the same.
- Each conversion runs once, is marked in the save, and runs before the checks that drop unknown items. Those checks are the main danger, because they silently delete anything they don't recognise.
- The game keeps a labelled backup from before each conversion, separate from the three that rotate.
- A set of sample heroes is tested at every stage: new, Combat 5, mid-game, late, and one for each choice.
- The tests compare coins, items and effects before and after. Nothing may go down without a matching refund, and loading twice must change nothing.

**Stage 1**

- The recorded ledger choice stays. The later route appears for whichever item the hero lacks.
- A declined First Steps gift becomes "Not now" and is offered again.

**Stage 6**

- Every house starts as a strongroom with its upgrades, safe and waiting rent untouched.
- Rent is settled before a purpose changes.
- Decor is shared with the cottage, and one piece can only stand in one place.

**Stage 10**

- Every existing weapon keeps its attack, name, look and inscription.
- Handle wood keeps its healing and Masterwork keeps its bonus, because they become one step. Anything that does get cut is refunded in full.
- Old weapon names keep working, so a weapon in the bank, worn or in a saved preparation converts the same way.
- You see a before-and-after list for each cut before I build it.

## 6. How each stage would run

1. I start from the approved plan and poll you on anything you would notice that this plan doesn't settle.
2. I build, then run the affected tests, the package build and any simulations.
3. You get screenshots, simulation tables, what I couldn't test and what to try yourself.
4. I stop and wait for your go-ahead.

**Backups.** You chose to keep everything on this machine. It can be reset, and a stage that isn't pushed is lost if that happens. I will ask at the end of each stage whether you want it pushed.

## 7. What you chose (22 December)

**Part 1: save protection and rule breaks**
- Ledger: the reward you didn't pick can be bought later from the person you turned down, about 5,000 coins, once the bells are home. Older saves get the offer.
- "Not now" on a paid offer moves it to that town's shop, on the Rare wares shelf, until bought.
- The greathelm's Defence grows with Defence level, a step behind the best smithed helm; checked against all eight bosses first. The ring is unchanged.
- Correction: Squeak's crown (Willowbrook tower) has the ring's effect too, and they don't stack.

**Part 2: Welcome Back, menus, gold and small faults**
- Gold: every button that is green today turns gold, small repeated shop buttons included, as in the mock-up sheet. Coins and reward chips stop being gold. Green then means only "done" or "you have enough".
- Welcome Back's main button goes to the biggest news (a reward to claim, a building to finish, crops to pick); a pale Carry on sits beside it and becomes the main button when there is no news. Discoveries, finished research and beast progress return as lines in the list, the door note and the cooking shortcut return, "Since you left" goes.
- Quest progress lives in the row under the menu. Home shows only the next step; pinning chooses which quest the row shows.
- The running task shows only in the left rail.
- Ranch tidy, guide chips, pop-up and tooltip order and the desktop minimum window are fixed here.

**Part 3: evidence**
- Coin test uses two players: a check-in player (about an hour a day, work running overnight) and a keen one (four hours a day).
- Rent is reduced only if both signs show: over a third of late-game coins, and coins left over with nothing to buy.

**Part 4: guilds, Bell Raids and walking away**
- Guild joining quests count everything done before the invitation; specialist quests still start fresh. No blind count cuts; a test keeps each quest at one to two hours. Each guild gets at least one line of its own.
- Bell Raids: the week's twist is free with entry; any other costs about 10,000 more. Clearing floor 50 under each of the four twists hangs a small bell at home; entry is half price after the first floor 50.
- Town improvements keep +1% XP until Part 6 replaces it.
- Walking away: restock from any town reached, food and bait included, spending at most a tenth of the coins held on leaving. If it can't be bought, the hero gathers a batch of what's missing (if their level allows) and goes back to the task. Welcome Back lists purchases; the Settings switch still turns it off.

**Part 5: Scholarship, Enchanting and Carpentry**
- Field notes grow with Scholarship level, so 99 takes about 150 to 250 hours. Treatises at 40, 60 and 80 take about 8 hours of study in one slot; all can be written in time; each shows on the hearth bookshelf and unlocks something about its subject.
- Attuning (from Enchanting 1, permanent until changed): the weapon's hits also count as the element for weak spots, at today's weak-spot bonus, so the ceiling doesn't rise. All eight bosses re-tested.
- Joinery: one piece per restored building (48), from two or three; one strengthens the building's own bonus, the others swap it for a different one. Visible in town, changeable. Decor can be made from planks.
- These replace the small percentage perks of the three skills; exact list agreed in the audit after Part 3.
- *Settled 24 December:* Enchanting's everyday job is making element shards (fire from level 1, then frost, storm and aether by about 20), spent on attuning and later recipes. Levels 25 to 50 enchant things around the house, for looks only. Treatises: 40 a town (its local supplies from any shop), 60 a family of creatures (choose which ordinary drop you're after when tracking), 80 a material (a new recipe); each puts a book on the shelf at Home.

**Part 6: housing, towns and people**
- Any house can switch purpose; strongroom by default with today's rent. A guest room or workshop pays half rent and stops asking to be emptied. Each house gets decor spots and one displayed trophy.
- Guest room: a lodger seen in the room and walking the town, who writes letters. Workshop: saves a run of jobs for its skill and starts it in one click.
- Each town has one changeable speciality that works wherever the hero is: Market (that town's prices always at market-day level), Craft (better-paid orders), Festival (its weekly day helps in every town). It replaces the improvements' +1% XP; each of the five improvements strengthens it, so nothing bought is lost.
- Suppers: invite someone, cook, get a story, tip or letter. No friendship meter.
- *Settled 24 December:* a lodger's letters bring a small parcel from their trade. Each of the 34 people has three supper stories, told in order when you cook something they like; after the third they leave a keepsake to put on show in the cottage or a town house. A town's speciality changes for free and then stays at least a day.

**Part 7: Exploration and quests**
- Restored ruins appear on the world map, between towns.
- Quest variety comes from swapping objectives in existing quests; accepted quests keep their old objectives.
- Before level 25, people already met ask for one small thing at a time; the three order slots open at 25.

**Part 8a: bosses**
- Using a boss's weak spot comes down from 98-100% wins to about 90%; the plain hero stays at about 70% and Auto still clears. Simulation tables shown before any number changes.
- The Cairnwarden is eased to about 70% wins. The Hollow Crown tower's top floor stays hard and is labelled an optional stretch, saying what would help.

**Part 8b: late skills**
- Thieving round while away, standing routes per ship and beast habitats are all built. I had suggested leaving these skills alone; it adds roughly 4 to 6 hours, included in the table in section 3. Each still replaces a small-bonus layer.
- Cooking, Smithing and Crafting commissions at 60, 75 and 90: a one-off piece made your way, on show in a town with your name on it; you keep the recipe.
- Magic: shapes at 30, 50, 70 and 85 change how any spell behaves; a choice of style, not extra power.
- Defaults told to the owner: grove and mine shaped over time around the ancient tree and deep shaft; bait remembered per fish; choose one of two young animals; a migrating herd; Athleticism's full gauntlet at 85; guard stances and Second Wind choices that Auto handles; potions open through Herbalism itself; Exploration's standing walks, landmarks and stages at 70/80/90; lookout, garden or market stall for ruins; unused quest endings removed with the first ending's words kept.
- *Settled 25 December:* each made-to-order piece has three designs, 27 in all; the other two can be made later and swapped on show for nothing. Blending is a flask with two necks at Herbalism 45 and three at 75, sipped at work and away at half strength for twice as long. Potions open by Herbalism level at 8, 20, 40, 65 and 85, and finishing the study still opens that one early.

**Part 8c: weapons, pens and small extras**
- Weapons have three layers: what it's made of (infused metals included), its finish (handle wood and Masterwork as one step; the wood keeps its healing) and its enchantment (inscriptions, attuning, and moving enchantments to a better weapon). Nothing is refunded or lost.
- Farm animals and beasts share one yard: same view, controls and collecting. Habitats are the beasts' version of a pen.
- *Settled 25 December (sailing and beasts):* at Sailing 72 a wreck is raised piece by piece and becomes the sixth ship ("Raise a wreck"). Beasts live in five homes by kind, and the choice there is which of them go out for you: one from a home, then two, then three, each bringing back its own thing ("Who goes out"). Ship fittings, hired crew and the Loot, Explore and Trade orders go, refunded; each ship on a route brings home goods or coins ("Fold into one choice").
- Small extras: anything that never changes what the player would do is cut or folded in, with a before-and-after list approved per group. Legendary finds untouched.

**Part 9: cuts, tidying and how we work**
- Champion rematches and Bell Raid crew abilities are not built. Text sizes 15 and 17 stay out.
- Nothing is pushed, the backup branch included, until the owner says so each time.
- Defaults told to the owner: museum finds shown in the hearth and town houses, with letters that mention them; achievements trimmed to feats; "Only what I can buy" on every shop shelf that sells upgrades or goods; arrow keys in choice lists; long names never cut off; larger interface sizes where the window has room; HANDOFF and AGENTS.md brought up to date.
