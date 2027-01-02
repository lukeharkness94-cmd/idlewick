# Idlewick

A cosy idle RPG about gathering, crafting, fighting and restoring a village. Plain HTML, CSS and JavaScript. The browser game has no runtime package dependencies. The Steam desktop target uses Electron for Windows and macOS, with durable account-scoped saves and Steam Auto-Cloud configuration described in [desktop/STEAM.md](desktop/STEAM.md).

## Play

Open **[Play Idlewick.html](Play%20Idlewick.html)** after downloading or cloning this repository. This generated file includes the game and its fonts and works offline.

For the live development preview, run from the repository folder:

```sh
# macOS / Linux / Codex Cloud
python3 scripts/preview.py

# Windows
py scripts/preview.py
```

Open **http://127.0.0.1:8765/**. Refreshing rebuilds the same playable file from the source. In a cloud environment that requires an externally reachable preview listener, use `python3 scripts/preview.py --host 0.0.0.0` and its provided preview URL.

## Work on the game

Read `AGENTS.md` (the rules) and `HANDOFF.md` (the current state) first. Edit `index.html`, `js/` and `css/`; `Play Idlewick.html` is generated. You need Node.js and Python 3, and Playwright for the browser tests. There are no API keys. On Windows, use `py` in place of `python3`.

```sh
node tests/regression.cjs              # engine and save checks
node scripts/run-tests.cjs ui- shop    # only the matching tests; leave the names out for the whole suite
python3 scripts/package-game.py        # rebuild Play Idlewick.html
```

`run-tests.cjs` starts its own preview on a free port, so it can run beside yours. `--jobs N` changes how many tests run at once. Tests that only pass when rerun alone are listed as flaky.

## Move your hero between devices

Your progress is kept in the browser, separately from the code. Use **Settings → Saves & backups → Save to file** on the old device, then **Load from file** on the new one. Save files are private and Git ignores them.

## Desktop and Steam

See [desktop/STEAM.md](desktop/STEAM.md) for Windows/macOS builds, Steam account isolation, save paths and the Steamworks Cloud rules. Run `node tests/desktop-storage.cjs` for file-storage checks. The real Steam App ID is intentionally unset; native builds and cross-device Cloud sync still need release configuration and target-platform validation.
