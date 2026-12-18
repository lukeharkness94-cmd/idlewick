# Approved Muse changes

Implemented from the owner's eleven decisions on 30 November 2026, starting at main commit `8a2161a` with the previous Stage 2 making batch preserved.

| Decision | Implemented behaviour | Entry point |
|---|---|---|
| 1. Simple tactics | Automatic retains the existing cadence. Finish strong charges offensive bursts normally and releases a ready burst below half foe health, then respects its cooldown. Guarded retreats before the next attack with no food and less than half health. Existing defensive special responses and cooldowns apply. | Combat, fighter column, tactic button |
| 2. Quarry setup | Each quarry keeps its chosen lure and method. Supply feedback distinguishes a selected lure's exhaustion from automatic fallback. Failed saves restore the selection. | Hunting, select an animal |
| 3. Visible companions | Return reports count recorded trick activations. Occasional, throttled personality reactions accompany actual live effects. Passive percentages are described through their existing interface. | Welcome Back and activity scenes |
| 4. Opening choice | First Steps starts with Mabel's cooked meals or Wren's timber repair. Both introduce basic Cooking, include food and timber preparation, and contribute three units to the matching restoration on completion. Previously accepted quests keep their original objectives. | Accept First Steps |
| 5. Scouting | An optional 45-second task or a real attempt unlocks detailed boss forecasts. Before that, estimates give qualitative danger and actionable advice. The scout task can finish offline. | Boss preparation, Scout |
| 6. Unattended methods | Offline and idle work avoid new shoring collapses, pickpocket injuries, alertness increases, notoriety and broken field traps. Output chances, supplies and other method trade-offs still apply. | Skill methods |
| 7. Earned discoveries | A first rare find is guaranteed after 4,000 successful source actions, with random chances retained before and after. Extra live event rolls do not advance the guarantee. Existing skill legends have three-stage side quests, using the usual activities and methods, with a guaranteed find after the final 250 eligible actions. | Field Guide and skill legend leads |
| 8. Side-story approaches | Wren's field chart can be checked through fishing or rune markings. Mabel's granary can be cleared thoroughly or patched with timber. Either approach teaches its story's permanent recipe. Previously accepted stories retain their objectives. Unanswered post-tutorial prompts close after a minute without accepting or spending anything. | Accept the two side stories |
| 9. Town occasions | Each of the eight towns has a distinctive gathering after a non-relic restoration. Invitations use the persistent event inbox, can be answered remotely and never expire. | Home and Activity decisions |
| 10. Prepared offline work | Regional level ceilings no longer stop a legal running activity. Existing supplies, action rules, equipment and combat retreats still apply within the overall 24-hour allowance. | Settings, task planning and Welcome Back |
| 11. Paid restoration | Optional salvage crews recover up to a quarter of the project's required timber for an extra quoted coin payment. Remaining supplies are still gathered normally. The site shows the hired crew and recovered material. Relics are excluded. | Town projects |

The separate Wren opening is documented in docs/handoff-archive.md under “New Game opens with Wren’s letter”.

## Balance choices

- The rare guarantee is twice the unmodified expected interval of the existing 1-in-2,000 roll. With fixed base odds, expected first-discovery work becomes approximately 1,729 actions instead of 2,000. Existing bonuses still improve the random rolls.
- A legendary trail first gathers 50 notes, then tests the named method 50 times, then requires at most 250 successful actions with the legendary method and the correct conditions. Random legendary finds can still arrive earlier. The collection item remains the reward of the actual activity, and the quest acknowledges it.
- A town gathering offers a 5% XP boost for 20 minutes or a written acknowledgement while work continues.
- Salvage costs at least 50 coins, otherwise 1.5 times the project's original coin requirement. It credits at most 25% of its ordinary timber requirement, once.
- Both new opening routes teach basic Cooking at acceptance so their first quest can be completed immediately. Cooking's later recipes keep their existing level requirements.

## Evidence

Screenshots are captured from the packaged game. Higher-level feature screenshots use isolated saves with granted levels or supplies. The offline screenshot uses a real one-minute simulation. The companion screenshot records a forced test activation. Automated checks and simulations do not measure player enjoyment.

The additional sweep reported zero text-overflow findings across registered pages at 1440×900, 1280×720 and
390×844 using the repository’s granted midgame fixture. The existing UI audit passed 430 page/state/viewport
combinations. A separate full Mossbarrow fixture exposed the tactics button overflowing the short-screen
fighter column; moving it into the equipment heading and keeping it compact on short screens resolved it.
The corrected 1280×720 screenshot was inspected, including the gear stats beside the tactics control.

The full regression run also caught an existing quest decision being swallowed by the new opening's generic
claim wrapper. Forwarding its additional arguments preserves the original choice and reward handler.
`tests/quest-journal-ui.cjs` passed after the correction, covering the ledger decision and its saved outcome.

The opening job choice now closes its dialog before accepting First Steps, so the existing Wren conversation
can queue and appear normally. The conversation test passed with keyboard controls and reduced motion.
The salvage offer now shares the Town Projects action row. Its timber amount and coin price remain visible.
The full Mossbarrow test state fits at 1920×1080 without scrolling, and `ui-fit.cjs` passed after the change.

The full 128-file run recorded 90 first-pass successes and 32 successes on retry. Six remaining checks passed
in targeted follow-up runs after corrections to quest-choice forwarding, the opening conversation handover,
project layout and two test expectations. The sound test now controls the debounce timing rather than relying
on rendering speed. The companion effects test verifies that Soft Paws still protects attended thieving and
is not spent on safe unattended failures. All 128 checks have passing results across these runs.
