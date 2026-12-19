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

(Recorded as the owner answers each poll.)
