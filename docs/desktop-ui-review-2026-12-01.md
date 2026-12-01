# Idlewick desktop interface review · 1 December 2026

Idlewick's desktop layout has a useful foundation. The skill rail gives every skill a direct route, the Now card shows what is running, and the quest journal keeps the list and selected story side by side. The review starts with what happens when a player enters a screen at a short laptop height, then checks how the same screen uses extra desktop width.

## Priorities

| Priority | Area | What happens now | Recommended desktop change |
| --- | --- | --- | --- |
| 1 | Work scenes and primary controls | A short scene can hide the top of a tool swing. On dense making pages, extra preparation and requirement text can also push Cook, Make or Stop down inside the panel. | Reserve room for the original work pose. Give the selected task, its immediate requirement and its primary button fixed positions. Put long explanations and route details in the existing caption area. Use additional width to show more catalogue choices. |
| 2 | Shop | The Skill upgrades shelf starts with a wall of skill buttons above the catalogue. The Shop shortcut is already one click away, but comparing next upgrades across skills takes several more clicks. | Show a short list of skills with an available upgrade first. Keep all skill families a single selection away. Keep the selected upgrade, what changes and a single cost row visible together. |
| 2 | Combat | The location picker displays many individual Track buttons at once. When starting out, this competes with the quest target and the action for the current area. | Give the selected area one main action and the selected creature one secondary Track action. Keep the creature’s icon clickable for its Field Guide entry. Place Retreat and Auto-eat in stable positions during a fight. |
| 2 | Town Projects and travel | The map’s repeated “Needs” pills compete with the buildings themselves. Several destinations repeat their map state in a separate button list. | Put the strongest marker on sites where the player can deliver something now. Give other sites a quieter marker and put the next needed material in the selected project panel. Keep one clear travel action beside the selected destination. |
| 3 | Museum and Field Guide | The Museum’s empty slots cover most of the page even when only a few entries are found. In the Field Guide, the next milestone can compete with lower-priority completion data. | Start each wing with its featured find and next donation. Keep the full collection grid available within that wing. Give an open Field Guide entry one clear next milestone and keep its combat or gathering route visible. |
| 3 | Quests | The desktop list and detail work well together. For an accepted quest, the next objective can still sit below a substantial block of dialogue. | Put the tracked objective and its exact activity link above the story for active quests. Keep the villager's writing and the full chapter available in the same detail panel. |
| 3 | Wide and high-density displays | Extra width is most useful for catalogues, equipment comparisons and maps. Text and controls still need to work when the player chooses a larger interface setting. | Let catalogues gain columns while keeping readable line lengths in dialogue and help. Check normal and enlarged interface size, keyboard focus, and crisp sprites after resize. |

The Larger interface setting currently has no effect at 1280 × 720 or 1366 × 768 because every setting hits the same 85% scale floor. At 1440 × 900, Larger increases the displayed size by about 1.5%. Apply the preference to the fitted size, then let secondary panels reflow so laptop players can enlarge labels and controls without hiding primary actions. Check this with both standard and Retina pixel densities. A Retina screen can still have a narrow layout because its physical pixel count and browser viewport width are separate.

## What changed during this pass

The workbench provides a deeper visible area on desktop. Fishing reserves extra height for the backswing, and Sailing reserves height for the rigging. Woodcutting keeps Claude's original raised axe, contact pose and timed hit sound. The active scene follows the actual gathering target or recipe when a task changes. The Now card routes an Herbalism recipe to the Herbalism workspace. Game timing, yields and reduced-motion preferences retain their existing behaviour.

The earlier phone observations remain in the original visual audit for a separate phone build.

## Verification scope

The browser review compares 1280 × 720 and 1920 × 1080 layouts with fresh and granted-progress profiles. The wider sweep covers 1366 × 768, 2560 × 1080, 2560 × 1440, 3440 × 1440 and 3840 × 2160, plus 1440 × 900, 1512 × 982 and 1728 × 1117 at 2× device pixel density. These are browser viewports measured in CSS pixels. The Retina-style cases check high-density rendering in Chromium. Native macOS and Safari remain separate validation targets.

The screenshot fixtures grant levels, items and early-town progress to expose controls. They are separate from the normal Chop and Resume regression paths.
