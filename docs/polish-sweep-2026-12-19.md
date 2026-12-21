
**Step 7, decision 27 (21 Dec 2026).** Late rewards for four skills. Thieving: a town’s first heist opening keeps its house-safe blueprint; fitted, the strongbox holds 12 more hours. Exploration: 300 observations in a town double its spots’ rare-curio odds. Athleticism: full-speed time away grows from 2 hours to 3 at 99. Sailing: the four late voyages each bring one island material found nowhere else, asked for by Masterwork II and III and by the fountain and market roof. Tests: house-safes, chart-odds, athletics, island-mats.

**Step 7, decision 30 (21 Dec 2026; owner's answers: "One Finish tab, two rows", "Same slot, better piece").** A weapon's forge card has Blade and Finish: Finish holds the handle's woods (those not yet usable after the next folded into one line) and then the Masterwork tiers, so both fit at 1440 × 900; tools keep Head, Handle and Oil. Enchanting offers a refit only onto a worn piece for the same slot that needs a higher level. `tests/finish-step.cjs`. Left in step 7: the extra Skyreach and Hollow Crown quests.

**Step 7, decision 28's quests (21 Dec 2026; owner's answers: "Skyreach 3, Hollow 4", "Yes, tiered like the rest", "Town trades", "The one lit inn", "Hester, the innkeeper").** Skyreach: Tea for the Long Stair (Errand), The Apiary Roof and Silk for the Flags (Working). The Hollow Crown, from Hester at the one lit inn: Firewood and Soup (Errand), Rooms for the Road and The King's Ledgers (Working), A Lamp in Every Window (Story, a visit to your hearth). Questmaster now counts 80. `tests/late-quests.cjs`. Step 7 is done.
# Polish sweep, 19 Dec 2026

The owner asked for a whole-game pass with one aim: make Idlewick feel as if a seasoned studio built it. The first two
hours should be addictive and the hundreds after them cohesive. Every item below is a **proposal**. Each one goes to
the owner as a poll with alternatives (AGENTS.md §1), and bigger design changes go as concept pictures made from the
real game. Decisions are recorded at the end as they come in.

## How this was checked (evidence, not playtests)

- **Opening:** title screen, Wren's letter, the reply letter, the walk home and Wren at the well, screenshotted in the
  real game at 1920 × 1080 (intro forced on).
- **Page crawls:** every page at 1920 × 1080, once as a fresh hero and once as a synthetic progressed hero (every
  skill at 35 and 60k coins, no items).
- **First two hours:** `SEED=7 MIN=120 node scripts/play-first-hour.cjs`, a sword hero following Home.
- **Code audits** of the CSS system, first-two-hours pacing (data tables and a Node timeline) and long-game cohesion
  (including `sim-economy.cjs 24 --houses`).
- **Not tested:** human feel, sound, and anything past 24 simulated hours.

### What the two-hour guided run did

- **Moments:** 17 full-screen moments in total: 12 unlock moments, 2 boss wins, 2 level milestones and 1 rare find.
- **Notes:** 399 in all, about 3.3 a minute. They break down as:
  - 97 info toasts
  - 91 level toasts
  - 53 discovery toasts
  - 32 quest toasts
  - 27 "Task stopped" warnings
  - 21 that went only to the bell
- **Bosses:** Grubnash beaten at 24 minutes, Old Tusk at 74.
- **Home's guidance:** it named a concrete quest until minute 22. After that it read only "Goal Board" for 100 minutes.
- **Skills:** only Fishing, Woodcutting, Cooking, the combat skills and Exploration 3 were ever trained. Crafting,
  Farming, Athleticism, Scholarship and Thieving were unlocked with a full-screen moment each and never touched.
  Mining and Smithing never opened at all.
- **Unlock clusters:** Crafting, Athleticism and Farming unlocked at 9.7, 10.3 and 11.3 minutes. Trial tower and
  Exploration both unlocked at 24.5 minutes, right on the Grubnash win.

## Findings, by theme

### A. First impressions (concepts made)

1. **Title screen.** A small pale-grey web card with a small "New game" button that isn't green. The title is in
   blue. It doesn't use the drama of the town scene behind it. Concepts: framed slate card, or title straight over a
   vignetted town.
2. **Wren at the well.** A pale form panel with a small portrait in a grey box. The commit button, "Enter
   Willowbrook", is small and not green, and "Seal and send" isn't either.
3. **The skill rail for a new hero.** It lists all 22 skills, and 17 of them carry padlocks. That reads as a checklist
   of what you can't do. Concept: learned skills, the next two locked ones, then "+ N skills to discover".

### B. The first two hours

4. **Dead zone.** Old Tusk's gate (Combat 18) comes after Grubnash's (8). Home says "Goal Board" for about 50 minutes
   of training.
5. **Home's step is too vague.** "Goal Board" isn't an action. Home should always name the next thing to do.
6. **The making skills are missing from the guided path.** Mining → smelt → smith your own armour is the genre's
   strongest early hook, and Home never sends the player there.
7. **Unlock moments come in clusters.** They pile up at 10–11 and 24 minutes, and some are for minor features (Task
   planning, Trial tower, Housing, Workers).
8. **Too many notes.** About 3 a minute. Level toasts for every level, plus 27 "Task stopped" warnings.
9. **Small perks** (+0.2% damage, +1% XP) are announced as unlocks and feel like nothing.
10. **The opening takes 2–3 minutes before the first click.** Skip appears only after the first input, even for a
    second hero.
11. **Goals are thin early.** The Goal Board's long-term track appears only after Grubnash.

### C. Look and feel

12. **Cards don't stand off the desk.** White cards (#f6f6f3) on the desk (#e3e4e2) measure 1.18:1, so pages read as
    flat web forms.
13. **There's no warm accent for reward moments.** The palette is three cool neutrals plus sage green.
14. **The CSS is carrying a lot of debt.**
    - 15 sheets and 1 MB of CSS, with 4,075 `!important`.
    - About 590 `:root:root:root` chains, and `.btn` is styled in 8 sheets.
    - 832 distinct hex colours, and `--brass` is defined 8 different ways.
    - This is why pages drift apart. It also blocked a simple surface concept, which wouldn't apply over the
      existing layers.
15. **Type rhythm.**
    - 21 line-heights, 19 letter-spacings and 6 weights.
    - The map still uses a third font, Pixelify Sans.
    - About 14 font files ship unused.
16. **Motion.** 77 durations and 26 easings with no scale. Retired shrink-on-press and page-entrance code is still in
    the sheets.
17. **Contrast failures against our own AA rule:**
    - the rail's group labels measure 3.31:1
    - muted frame text measures 4.34:1
18. **Sparse and empty pages:**
    - Ranch before the first beast
    - Sailing's ship screen, a plain list of text lines
    - the Cottage before it's bought
    - the Scholarship detail panel
    - the Museum, rows of identical grey blobs
    - Techniques detail
19. **Fresh-hero overload:**
    - the Field guide says "0 of 146 met · 0 of 876 entries"
    - the shop shows all ten axe tiers up to Runic
20. **Settings still has a phone-only setting** (Vibration). Its toggles read as whole filled rows.
21. **Small bugs seen:**
    - an empty farm plot shows a bread-loaf picture
    - an achievement toast covered the Food panel on Combat

### D. The long game

22. **Level 99 is about 800 hours per skill.** The XP curve runs to 10× RuneScape's from level 40. Capstones, the 99
    spots, all the mastery guilds and the seven legends (from 80) sit out of reach of a 300-hour player.
23. **Coins stop mattering by hours 60–100.**
    - One-off sinks total about 3.6M.
    - All eight houses together pay 18k an hour.
    - Restorations are affordable by hour 8.
24. **Meta-layers overlap.**
    - Kills are counted in 5 places.
    - Companions are shown in 3: Menagerie, Collection and the Ranch.
    - Curios are shown in 3: Lucky finds, Rare finds and the hearth.
    - Boss wins are shown in 3: Trophy Hall, the hearth and achievements.
25. **Six job boards** (errands, commissions, style bounties, Wanted, challenges, champions) all say "someone wants N
    of X".
26. **There's no repeatable endgame loop** after the Hollow King. Towers and champions are firsts only.
27. **Some skills are islands.**
    - Athleticism only feeds three stats.
    - Thieving makes only coins, which mean little by then.
    - Sailing's haul falls behind Fishing.
    - Exploration's surveys duplicate other skills' materials.
28. **The late town gates bunch up.** Skyreach (95) and the Hollow Crown (97) sit two levels apart. The Hollow Crown
    has five quests.
29. **Mastery guild errors:**
    - the Hunting guild asks for rat, wolf and troll kills, which hunting rules out
    - Defence and Health have guilds but no page
    - Athleticism has no guild
    - targets like "Catch 5 trout" are trivial at 99
30. **Weapon customisation stacks six layers** (grip, masterwork, enchant ranks, inscriptions, refits, infused tiers).
31. **Questmaster** is documented at 25,000 coins, but `js/economy.js` scales achievement coins by 0.35. Its goal is
    `D.QUESTS.length`, not the 73 tiered quests. This needs checking before anyone acts on it.

## Decisions

Owner's answers, 19 Dec 2026 (all polls, recommended option chosen each time unless noted). Nothing here is built yet.
Items marked *concept* get a concept picture from the real game before they are built.

| # | Decision |
|---|---|
| 1 | Title: no card, a big pale pixel title with a candle glow over a vignetted Willowbrook, green New game / Continue (concept B). |
| 3 | Rail: learned skills, the two nearest locked ones, then "+ N skills to discover"; each new skill slides in when it unlocks. |
| 2 | Wren at the well: a storybook conversation screen (large portrait on the scene, name plate, lines in a slate box along the bottom third, green "Enter Willowbrook"). *Concept.* |
| 10 | Skip shows from the first frame once any hero has seen the opening on this machine. |
| 4 | Dead zone: keep Old Tusk at Combat 18; Home steps through Mossbarrow's two mini-bosses (about Combat 12 and 15), a restoration and a quest so something new lands every 5 to 10 minutes. |
| 6 | Mining opens around minute 8 to 15 (pickaxe from a short quest); "Smith a bronze helm" is first on Grubnash's preparation list, ahead of buying armour. |
| 7 | Full-screen moments only for new skills and roads; Task planning, Trial tower, Housing and Workers become toasts; unlocks that land together queue at least 3 minutes apart. |
| 8 | Level toasts only for levels that unlock something and milestones (the rest go to the bell and the rail bar's pop); "Task stopped" becomes one line on the Now card with the reason and a restart. |
| 5 | Home always shows one concrete action (a verb, a target, why it matters); the Goal Board's tracks sit beneath it. |
| 9 | Small perks are no longer announced; the skill shows one running perk line; level-up notes name only new things to do, make or catch. |
| 19 | The Field guide counts only reached towns; the Shop shows the next three tiers, then "+ N more as you grow". |
| 11 | The long-term goal shows from Goblin Menace ("Restore Willowbrook 0 / 6"). |
| 12 | Deeper desk (about #cfd3d4) with choice cards lifted by a 3px bottom edge and a soft shadow; locked rows stay flat. *Concept (after the CSS consolidation).* |
| 13 | One restrained gold for rewards only (coins, rare-or-better finds, milestones, boss wins, reward cards), never on controls. *Concept.* |
| 14 | CSS consolidated first: one token file and one component sheet, dead and phone rules deleted, proven pixel-identical by before/after screenshots of every page. |
| 15, 17, 20, 21 | Quick fixes approved: rail labels and muted frame text to AA; map off Pixelify Sans and unused fonts dropped, one set of line-heights and weights; Vibration setting removed and toggles drawn as switches; the bread-loaf empty plot and the toast over the Food panel. |
| 18 | Sparse pages filled with the game's own art, page by page. *Concepts.* |
| 16 | One motion scale (fast 120 ms, base 200 ms, slow 350 ms, moment 600 ms+, three easings); retired motion deleted; done inside the consolidation. |
| — | First-visit arrows audited on every page, with a screenshot of each. |
| — | One tooltip template for items, skills, creatures, perks and buildings; before/after sheet for approval. |
| 22 | XP curve flattened after 60 so a focused skill reaches 99 in about 150 to 250 hours; economy and boss sims re-run. |
| 23 | Repeatable coin sinks: scaling festivals and town upgrades, higher masterwork and inscription tiers, house upgrades that raise rent. |
| 24 | One home per question: Field guide (met and mastered), Museum (found; absorbs Lucky finds; the Hall of Creatures wants donated drops), Achievements (feats only). |
| 25 | One Notice Board with tabs (Today, Commissions, Wanted with Rook's story and champions, Challenges), opened by the hearth's board. |
| 26 | A repeatable Bell Raids gauntlet: scaling floors, a weekly modifier, coin entry fees, museum-only exhibit drops. *Design note and concept first.* |
| 27 | One unique output per island skill (heist blueprints, island-only late materials, charts raising curio odds, Athleticism on travel and recovery); each polled before building. |
| 28 | Last four gates respaced after the curve change (for example 70 / 80 / 88 / 95), with more quests in Skyreach and the Hollow Crown; boss sims re-run. |
| 29 | Guilds fixed and deepened: real game for Hunting, one Old fighter's guild for Defence and Health, a guild for Athleticism, tasks built on each skill's late systems. |
| 30 | Grip and masterwork merged into one Finish step; refits shown only once there is a better piece to move enchantments to. |
| 31 | Questmaster pays 25,000 coins for the 73 tiered quests, as the rules say (verify the code first). |

**Order of work:**

1. Rail, title, Skip and the quick fixes.
2. Toasts, unlock pacing, Home's concrete step and the early goals.
3. Mining and Smithing before Grubnash, and the mid-goals.
4. The CSS consolidation with the motion scale.
5. Surfaces, gold, the storybook dialogue and the empty-page concepts.
6. The tooltip and first-visit audits.
7. The long game, each piece with a design note.

AGENTS.md rules are updated as each piece lands, with a line in docs/rules-history.md.

**Progress:** step 1 merged 19 Dec 2026. Step 2 merged 20 Dec 2026 (owner's follow-up answers: "Something else" replaces
Dismiss suggestion, Restore <town> is the default long-term track until the town is restored, the board's tracks show
from First Steps' hand-in). Not yet done from step 2: nothing; the Mossbarrow mini-boss steps of decision 4 belong to
step 3.

Step 3 (20 Dec 2026; owner's answers: the detour midway at Combat 5, through The Cold Forge, Mossbarrow's market
sooner, and The Cold Forge paying Smithing XP): Home's forge detour (A Miner's Pick, Mining 2, The Cold Forge, a
smithed bronze helm, about 4 minutes), the Before <boss> checklist's "Smith a …" armour line, and Mossbarrow's 10-minute
restoration gap. Mossbarrow's two mini-bosses were already offered by the existing regional challenges (Gnarlroot from
Combat 13, the Rookmother from 16), so decision 4 needed only the restoration gap.

Step 4, slice 1 (20 Dec 2026; owner's answers: safe slices merged one by one, settle/glide/spring easings, four
line-heights and three weights): every phone rule in css/ (`@media` max-width 900 px and under, 216 blocks, about 60
KB) deleted and the 261 always-true `min-width: 861px` wrappers unwrapped. Every page and its first eight tabs were
shot before and after at 1920 × 1080 and 1440 × 900 (fixed clock, seeded rolls, calm; skills at level 30, three
towns, 25,000 coins): 181 pictures, none differing by more than anti-aliasing noise (at most 15 of 255 on a channel,
the same noise two runs of the old build show). The JavaScript's own phone branches (`innerWidth <= 860`) are left for
a later slice.

Step 4, slices 2 and 3 (20 Dec 2026): one motion scale (`--t-fast/base/slow/moment` and settle, glide and spring, at
the top of css/motion.css; 216 durations and 282 easings rewritten, 14 shrink-on-press rules deleted, loops, the work
rig and the dropdown untouched; resting screens unchanged in the every-page sweep) and one set of line-heights, weights
and letter-spacing (`--lh-*`, `--fw-*`, `--ls-caps` in css/type.css; 330 line-heights, 537 weights and 84
letter-spacings rewritten). Medium-weight text, mostly already rendering at 400, became 400; the rail's skill names and
the top bar's labels became 600 with the other controls. Wrap and shadow sweeps report nothing; the overflow sweep's
one find (the ship screen's "Hull" label, 8px) predates these slices.


Step 4, slice 4 (20 Dec 2026): one colour file. Every colour token (83 of them) is set once, on the root, in
css/colours.css, loaded first; the 176 root-level colour definitions across hearthside, journal, style, shape,
control_language and review_consistency are deleted (13 tokens nothing read went with them). Scoped re-points stay
beside their rules. The every-page sweep (181 screenshots) differs from main only by run-to-run noise (at most 14/255).
Flaky timing fixed in the same change: polish-weight, ui-feel and wanted.
Step 4, slice 5 (20 Dec 2026; owner: fold the sheets a few at a time, and "Don't run a full suite after every change.
Only when I say so"): 17 stylesheet links become 7, each batch appended in its load order so the built CSS stays the
same text. Batch 1: world_events, beasts and work_rig join hearthside.css; unlock_routes and feedback wrap
review_consistency.css. Batch 2: shape and review_consistency join hearthside.css. Batch 3: style.css and motion.css
join it too (at style.css's place), and the motion scale's tokens move to the end of type.css beside the type tokens.
Batch 4: visual_rollout joins control_language.css. Left: colours.css (colour tokens), control_language.css,
project_tracker.css (the approved tracker's own sheet, exempt from the type scale), journal.css, fonts/fonts.css,
type.css (type and motion tokens) and hearthside.css (everything else). Each batch's every-page sweep differs from
before only by run-to-run noise (at most 15/255, and the hiring board's random workers). ui-rules' raw vh/vw check
keeps its old scope; 8 raw vh/vw lengths in the old hearthside and shape sections were never checked and are left for
a poll.

Step 7 (21 Dec 2026; owner's answers: quick fixes first, Questmaster pays 25,000, guilds "Top tier + a late system",
"One Old fighter's guild", "Beat par on the top course", "Build as written"): Questmaster's coins paid in full
(decision 31); the guilds rewritten to docs/guilds-99.md (decision 29), with the new counters (fish from pots, boss
specials come through, top-rank trial wins, laps and par laps, trap springs, heist hauls, prize and masterwork finds,
orders, the ancient tree and deep shaft, livestock generations) raised by the files that own them. Left in step 7:
decisions 22-28 and 30, each with a design note and a poll first.

Step 7, decision 22 (21 Dec 2026; owner's answers: smooth taper, even out outliers, gates in the same change after the
sims): above 60 the XP multiplier eases by 5% a level, so each level still costs about 5% more than the last. Hours to
99 on a skill's best action (no tools or perks), before → after: fishing 752 → 200, mining 995 → 234, thieving 715 →
191, woodcutting 362 → 140, carpentry 512 → 144, cooking 242 → 71. Late trees lost up to 35% XP and late ores gained up
to 25%. Herbalism (1,250 → 322) has no brew between 52 and 99, so it got five work draughts at 60 to 95 (21 Dec 2026), bringing it to about 172 hours. Post-99
mastery ranks keep their old 7M XP. Decision 28 (gates) follows with the boss sims.

Step 7, decision 23 (21 Dec 2026; owner's answers: house upgrades, town improvements and higher masterwork tiers,
"About 10-20M in all", "Small bonuses + visible", "Houses, Masterwork, then towns", "5 kinds, each town's style",
"Dress what's there", "Town projects page"): three upgrades a house (about 2M), Masterwork II and III (3× and 9× the
first finish; an astral sword's three cost 360,000, 1.1M and 3.2M), and five improvements a restored town (about
10.3M, +1% XP each while there). Left in step 7: decisions 24-27 and 30.

**Step 7, decision 24 (21 Dec 2026).** One home per question. The Collection page is gone: each Museum wing's side card
shows the picked entry's odds and tries (beasts in the Menagerie, a boss's rare drops in the Trophy Hall, lucky finds and
legends in the renamed Lucky finds wing), and egg countdowns stay on the Ranch. The Hall of Creatures asks each met
creature for its most likely material drop, given from the pack. Achievements went from 125 to 65: each skill keeps only
its 99, the Hero only Paragon; boss wins, quest counts 1/5/10 and four field-guide counts are retired. The sunken chest,
bird's nest, coin pouch and uncut gem odds lines (not collectibles) are no longer shown anywhere. Left in step 7: 25-27
and 30, and the Skyreach and Hollow Crown quests.


**Step 7, decision 25 (21 Dec 2026).** The Notice board. Quests gains a Notice board tab laid out like the Shop: Today (the daily errands), Orders (one card a skill: face, what, bar, pay, Deliver, swap), Wanted (Rook's warrant, the style bounties, the champions) and Challenges (selects the fight, never starts it), each with an "N ready" count. Skill pages, the style Bounties tabs and Where to fight keep one quiet line that opens the card; the Quests menu dot lights when a board job can be handed in; the hearth's board opens it; the errands toggle on Quests is gone. Checked with tests/notice-board.cjs and the updated daily-errands, part-b-systems, depth-stages, wanted, hearth and shape-rule tests

**Step 7, decision 26 (21 Dec 2026).** The Bell Raids. A repeatable climb after the Hollow King, a third Combat tab. A run costs 25,000 coins and is one fight up the King's old vaults: a crew from a different town on every floor, each a level stronger, a captain every 10th floor and the captain who laughed on the 50th. Health and food carry, and a defeat or Retreat ends the run. One twist a week. The only prize is the Bell Room museum wing (twenty exhibits on set floors; finished: damage taken −2%). The tuning runs are in docs/bell-raids.md; `tests/bell-raids.cjs`..