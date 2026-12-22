# Polish sweep, 22 Dec 2026

The owner asked for another sweep ("Run a polish sweep") of the build after the first one
(`docs/polish-sweep-2026-12-19.md`, 31 decisions). It looks for what is still rough and what the new work introduced.
Everything below is a **proposal** until the owner answers its poll; decisions are recorded at the end. Decisions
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

## Decisions

(none yet)
