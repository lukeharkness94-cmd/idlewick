# Time away

What a closed game, or a hidden one, credits. The code is `awayBands` in js/engine.js; `tests/offline-ceiling.cjs` checks it.

| Part of the absence | Speed | Credited |
| --- | --- | --- |
| The first 2 hours, up to 4 with Athleticism's stamina (js/athletics.js) | full | 2 to 4 hours |
| The next 6 hours | half | 3 hours |
| The next 16 hours | a quarter | 4 hours |
| After that | none | none |

So six hours away is worth four hours of work at the start, and one absence never more than nine hours, 9¾ with
Athleticism at 99 or 10½ with its Recovery at 99 too (the longer start takes the place of half-speed hours).

- **No level stops work.** A regional ceiling was tried in November and taken out on 30 November 2026: anything the hero may do
  at the screen carries on without them, whatever the level. The experiment and its figures are in docs/handoff-archive.md.
- What a job needs still applies. Work that runs short restocks itself (js/restock.js), and queue rules and combat retreats hold.
- Research, crops, rent, ships and beasts run on the same credited time. The hour and the weather are those of the time being replayed.
- Welcome Back shows the time away and the work credited separately.
