# Idlewick screen audit · 1 December 2026

The audit covers 44 registered game screens at 1280 × 720 and 390 × 844, each with a fresh hero and a separate progressed fixture. The fixture grants skill level 40, materials, coins, early-town access and a few defeats to expose later controls. Captures include the title, Wren’s incoming letter, the reply, all three Magic workspaces, both farm views, the Shop categories, Quest states, Field Guide entries, Settings groups, a return summary and representative dialogs. The viewport sweep used the active Hearthside theme and reduced motion to keep the captures still.

The screenshot bundle contains the original audit frames, the measurements and corrected screenshots for the confirmed overlaps. The audit checks viewport bounds and uses a hit test at each visible control’s centre. Scrollable content below the fold, intentionally protruding level badges and map markers are reviewed as layout evidence rather than counted as broken clicks.

## Corrected during the audit

| Screen | Finding | Change |
| --- | --- | --- |
| Cooking and other preparation menus | The list faded in over the Cook and Queue row. Underlying controls showed through during the transition. The trigger tooltip could cover the same list. | Keep the menu opaque during entry, dismiss the trigger tooltip, fit the list to available space, and hide the workbench action row while the menu is open. The row keeps its original position when the menu closes. |
| Magic | At 1280 × 720, the Help button and the final locked Spellbook card intersected. | Place Help in the common Magic header beside Perks and upgrades. |

## Remaining layout priorities

| Priority | Screens | What the screenshots show | Target improvement |
| --- | --- | --- | --- |
| 1 | Fishing, Cooking, Carpentry, Mining, Smithing, Thieving, Hunting, Exploration and Magic on a phone | The HUD, page tabs, skill readout and scene use most of the first screen. On Fishing the first bread-paste step reaches the bottom bar. On Cooking and Carpentry the primary action starts below it. Magic’s equip and combat controls sit at the same fold. | Keep the selected task, one relevant prerequisite or preparation control, and its primary action visible on entry. Move the detailed XP, perks and upgrade readouts into the existing progress area. Keep the scene visible when working. |
| 1 | Combat on a phone | The area list and creature controls arrive before the stage, training and food. The tracked target and the control for starting or leaving a fight need a single predictable position. | Use the existing readiness strip for the selected fight, with Track, Explore or Retreat beside it. Keep Food and Auto-eat reachable from the active fight view. |
| 2 | Field Guide, Museum, Collection | On the phone, the Field Guide topic chooser can take the screen before the entry, and the Museum leads into a large grid of empty slots. On desktop the Museum grid makes unfinished rooms look more similar than they are. | Open the selected entry or wing first. Keep an index one tap away and show the next discovery or donation at the top of its own section. |
| 2 | Town projects and Map | Repeated “Needs” pills compete with the artwork and tell little about which site can take a contribution. The destination buttons and map each repeat the same access state. | Give ready projects the strongest marker. Use a quieter icon for an unavailable site and show the actual missing material on selection. Keep the map and its destination action together. |
| 2 | Shop, Backpack, Bank and Tools on a phone | Several rows of mode, category and filter buttons land above the items. On the Shop capture, the first upgrade is only partly visible before the fold. | Give the primary categories one row. Keep filters close to their catalogue and hold the selected item's action in a predictable place. The direct Backpack entry is already visible in the HUD. |
| 2 | Quests, Journal, Records, Achievements and Mastery | The phone stacks hub tabs, status choices and chapter lists before the selected story or progress record. “Upcoming” and locked entries take space while the current task sits lower down. | Keep the current objective or selected story visible and use the existing list to switch entries. Retain the full journal and archive navigation. |
| 3 | Settings and Help | The panel groups are distinct. Some phone layouts still place the first save control or a secondary toggle below the fold. The two rows of header controls add to this. | Give Save now and backups first position in Saves. Keep a short category row and let the individual controls use the reading width. |

At these two sizes, the registered-page sweep reported no document-wide horizontal overflow or uncaught page errors. The audit does not measure every item, save state or animation timing. Numerical control reports retain the unfiltered evidence.
