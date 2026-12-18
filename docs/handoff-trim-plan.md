# HANDOFF.md trim plan (done 18 Dec 2026: owner chose A; the whole old file went to docs/handoff-archive.md word for word and HANDOFF.md was rewritten as the current state)

Nothing has been trimmed. This is the plan the owner asked to see first (v4, Task 5: "Show me the plan BEFORE doing a
large rewrite"). Measured on 13 Dec 2026 at `origin/main` f5578ed.

## Why

HANDOFF.md is 295 KB in 1,914 lines and 137 sections. It was about 185 KB when the trim was first asked for. Most of
it is a session log from November: each section says what one session built, often with rules that later changed.
The rules in force now live in AGENTS.md (edited in place), their history in docs/rules-history.md, and most systems
have their own file in docs/. So a reader of HANDOFF.md has to read 295 KB to find the parts still true, and an agent
loading it spends a large share of its context on history.

Nothing in tests/, scripts/ or js/ reads HANDOFF.md (checked with grep), so moving text cannot break a build or a test.
docs/rules-history.md says "see HANDOFF.md" in four places; those links would point at the archive instead.

## What stays in HANDOFF.md

About 62 KB today, and the plan trims that to roughly 35 KB:

| Section | Now | After | What happens |
| --- | --- | --- | --- |
| Start here (4 Dec handoff) | 13.9 KB | about 4 KB | Rewritten as "Current state": what is open (the defaults-only completion run, the Steam checks), how to start a session, how to verify. The 4 Dec triage and Old Tusk notes move to the archive. |
| December review build | 0.4 KB | 0.4 KB | Kept. |
| Product direction | 5.5 KB | about 3 KB | Kept, with lines AGENTS.md now states word for word replaced by a pointer to the AGENTS.md section. |
| Run and verify, Architecture, State and transfer | 3.7 KB | 3.7 KB | Kept; checked against today's scripts and files when trimmed. |
| Steam target and latest layout/motion work | 5.6 KB | about 1 KB | The Steam paragraph stays (it points at desktop/STEAM.md); the November layout and motion notes move. |
| December sessions (1 Dec to 13 Dec: Wren's letter, skill first visits, combat rework steps, quest rewrite, play notes 3, farm pens, Thieving, beasts, skill-depth staging, loose ends, lore, Step outside) | 30 KB | about 20 KB | Kept as a "Recent sessions" log; each section shortened to what it changed, its files and its tests (the full text goes to the archive). Sections older than four weeks move to the archive at each later trim. |
| Skill depth, Muse and site-hosting notes from 30 Nov | 2.9 KB | 2.9 KB | Kept until the next trim. |

## What moves to docs/handoff-archive.md

About 233 KB of whole sections, unchanged and in their current order, with one line at the top saying it is history and that AGENTS.md
holds the rules in force:

- The November session logs: the polish passes 1 to 7, the pixel rebuild, towns from above, the one-screen overhaul,
  the Hearthside Journal implementation (24 KB on its own), the 16 to 22 November reviews, Living World, the opening
  redone, the combat layout passes, fighting styles, music and room sound, and the rest (107 sections).
- The parts of "Start here" and "Steam target..." named above, and the full text of the December sections that are
  shortened.

Nothing is deleted. `git log` keeps the old file too.

## The result

| File | Now | After |
| --- | --- | --- |
| HANDOFF.md | 295 KB | about 35 KB |
| docs/handoff-archive.md | none | about 260 KB |

## How it would be done

1. Move the archive sections with a script that copies them byte for byte, so nothing is rewritten by accident, and
   check that the two files together hold every line of the old one.
2. Rewrite only "Current state" and the shortened sections by hand, checking each claim against the code.
3. Point docs/rules-history.md's four "see HANDOFF.md" lines at the archive.
4. Add one rule line to AGENTS.md §1: HANDOFF.md keeps the current state and the last four weeks of sessions; older
   sessions move to docs/handoff-archive.md.

## Decision for the owner

- **A. Trim as above** (recommended): HANDOFF.md becomes about 35 KB, everything older in the archive.
- B. Archive only, no rewriting: move the 107 November sections and leave the kept ones as they are (about 62 KB).
- C. Leave HANDOFF.md as it is.
