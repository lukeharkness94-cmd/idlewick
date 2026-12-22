# Polish sweep, 22 Dec 2026

The owner asked for another sweep ("Run a polish sweep") of the build after the first one
(`docs/polish-sweep-2026-12-19.md`, 31 decisions). It looks for what is still rough and what the new work introduced.
All twelve polls are answered; the decisions and what is built are at the end. Decisions
settled in the first sweep are not raised again.

## How this was checked (evidence, not playtests)

- **Page tours** in the real game at 1920 × 1080 with three synthetic heroes: new; mid-game (skills 26 to 47, four towns
  open, 38,500 coins, 27 items); late (skills 88 to 99, all bosses beaten, 4.2M coins). Key mid-game pages again at
  1440 × 900.
- **Live moments:** a fight, a boss card, the road map, a quest hand-in, a tooltip, a running task, the bell, the forge,
  the title with Continue.
- **Audits:** shadows, overflow and control spacing clean; two labels wrap on the unbought cottage's bonus list; the
  field guide's filter chips are 23 px tall, under the 24 px minimum.
- **Not checked:** human feel, sound, Welcome Back (the test could not get past the title), and the opening, which has
  not changed since the first sweep.
- **Limits of the heroes:** they hold granted levels and coins, own no tools and have no discovered recipes, so recipe
  pages show more silhouettes than a real save would.

## Bugs

| # | Finding |
|---|---|
| B1 | **The Notice board's Wanted tab cannot be drawn** ("Something went wrong") once a champion is on it. `js/notice_board.js` `champCard` calls `.find` on `D.AREAS`, which is an object keyed by id. `tests/notice-board.cjs` never has a champion on the tab, so it passes. |
| B2 | A companion's extra hit shows raw decimals on the stage ("Hearthfire chimera 5.85"). |
| B3 | Named call-outs, criticals and misses are drawn over each other and run behind the foe card. |
| B4 | The "You learned something about …" note offers Open Home, not People. |
| B5 | Home's next step loses its title when the title matches the button, leaving "It is clearly stronger than …" with nothing for "It" to mean. |
| B6 | With a full backpack, every item that arrives plays the chime and adds another "Your backpack is full" line to the bell (30 for 30 items; 370 in the two-hour run, from minute 77), which pushes real news out of its 50 places. |

### What the two-hour guided run did (`SEED=7 MIN=120 node scripts/play-first-hour.cjs`)

- **Moments:** 13 full-screen ones (17 in the first sweep).
- **Notes:** 747, of which 370 are B6; without them 377 (399 in the first sweep), 108 of them only in the bell.
- **Bosses:** Grubnash at 37 minutes (24 before the forge detour), Old Tusk at 80 (74).
- **Skills:** Mining 4 and Smithing 3 now open and are used. Crafting, Farming and Athleticism still open by minute 9 and
  are never touched; the hero fights one creature, the Mudling, from minute 10 to 30.

## Leftovers from the old look

| # | Finding |
|---|---|
| L1 | **The deeper desk never reached the skill pages.** Their panels, and the category columns of the Shop and Notice board, are #e9edf0; every other page is #cfd3d4, so cards don't stand off the desk. |
| L2 | **Panel headings use two faces.** Skill pages set theirs in Rubik at 27 and 23 px beside Jersey at 24 ("Kitchen" beside "Fish"). The rule is Jersey 24. |
| L3 | The fight stage's foe card is cream and its health bars brown. |
| L4 | Page ribbons come in three colours: slate blue, red (Where to fight, the boss card) and green (Recent activity). |
| L5 | The Ranch's food shelf is dark brown; note buttons and the full-backpack bar's buttons are in Jersey. |
| L6 | Achievement cards are see-through grey with grey lettering. |

## Layout

| # | Finding |
|---|---|
| Y1 | **A full backpack puts a bar on almost every page.** It breaks the "never a notification bar" rule, says "Inventory", and takes about 58 px. The top bar's own 40/40 is dark red on slate, almost unreadable. |
| Y2 | **Food crushes the Combat page.** Every food is a green tile and the tray grows with them. Nine foods at 1440 × 900, or a full pack at 1920 × 1080, cut the creature portraits to slivers. "+13 HP each" runs past its tile. |
| Y3 | A town project gives each need's count twice and shows up to three green buttons. |
| Y4 | Shop equipment cards cut off their last line; buttons read "Buy –"; the panel is headed "Buy selected item" with the item's name small beneath. |
| Y5 | The Backpack grid stays six across with a third of its panel empty, while the Equipment panel's last row is cut off. |
| Y6 | "Beastmastery" is cut to "Beastmaste…" in the rail at 1920 × 1080. |
| Y7 | First-use guides on skill pages are small dark text on dark grey. |

## Words

| # | Finding |
|---|---|
| W1 | Main buttons mix capitals: "Fish Shrimp", "Mine Iron rock", "Chop Tree", but "Cook raw trout". |

## The long game

| # | Finding |
|---|---|
| G1 | **Home stops guiding once every boss is beaten.** It says "Open the field guide" and never mentions the Bell Raids, guilds, town improvements or houses. |
| G2 | Daily errands pay a flat 15 to 25 coins and ask for 8 logs at every level. |
| G3 | The first visit to a gathering page after loading selects the level 1 thing, whatever the hero's level. Later visits remember the last pick. |

## Decisions (owner, 22 Dec 2026; polled in three sets, with concept pictures)

| Step | Items | Answer |
|---|---|---|
| 1 | B1 to B6 | "All five now", before any styling, with a test for the Wanted tab. The full-pack note: "Once each time it fills". |
| 2 | L1, L2 | "Match other pages": the #cfd3d4 desk and Jersey 24 headings on every skill page and side column. |
| 2 | L4 | "All slate, boss red": every ribbon slate blue; red only on boss cards. |
| 2 | L5, L6, Y7 | "Readable guides and cards": white cards with dark text for first-use guides and achievements; the Ranch's shelf grey. |
| 3 | L3, Y2 | "Slate card, six foods": slate foe card and health bars; white food tiles two across, six shown, the rest behind "+ N more". |
| 3 | Y1 | "Amber Full tag": no bar anywhere; the top bar's Backpack shows Full, its tooltip says where new items go, a click opens the pack. |
| 4 | Y3 | "One row per need": the item is the route to its source; one green button, a pale Deliver on each ready row. |
| 4 | Y4, Y5, Y6, W1 | "Shop cards and panel", "Backpack page", "Rail name and buttons" (one lettering for note buttons; "Fish shrimp"). |
| 5 | Early stretch | "Taste of new skills": between combat levels Home steps through one short first task in each newly opened skill; Grubnash's level stays. |
| 5 | G1 | "One step plus three goals" once every boss is beaten. |
| 5 | G2 | "Grow with your level": amount and pay, checked with the economy simulation. |
| 5 | G3 | "Last used, else best", kept between sessions. |
