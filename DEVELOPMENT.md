# Working on Idlewick

Edit this checkout's js/, css/ and index.html. The standalone HTML is generated.

Use one preview command, passing the existing playable file as its output:

    python3 scripts/preview.py "/absolute/path/to/Play Idlewick.html"

Open http://127.0.0.1:8765. Refresh after editing. Each refresh rebuilds the same playable file from this checkout. Stop the server with Ctrl+C.

Run engine and save regression checks with:

    node tests/regression.cjs

Run the whole suite (rebuilds the game, starts its own preview on a free port, runs several tests at a time, prints a summary; safe alongside your own preview):

    node scripts/run-tests.cjs

Only some files: `node scripts/run-tests.cjs ui- shop`. More or fewer at once: `--jobs N`. Failures are rerun once by themselves; any that pass alone are listed as flaky. The summary is also saved as `summary.txt` in the run's log folder.

For each focused change, inspect its normal interaction at 1920 × 1080 and on a 1440 × 900 laptop window (the game is desktop only and has one dark theme; AGENTS.md), and rerun relevant regressions. Keep release summaries short and state any unverified behavior.

Create a ZIP or publish a hosted release when requested. The local preview and standalone file are the everyday development and play workflow.
