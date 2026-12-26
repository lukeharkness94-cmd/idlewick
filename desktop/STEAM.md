# Steam desktop release target

Idlewick ships as a Windows x64 build and a macOS universal build (Intel and Apple Silicon), with Steam Cloud
progression shared between them. The standalone HTML is the offline browser development build, not the Steam
deliverable.

**Steam Cloud is not active.** There is no real App ID yet (`desktop/steam-config.json` holds `"appId": null`), no
Steamworks Auto-Cloud configuration and no native build has been tested. Nothing below claims otherwise.

## How to read this file

Every statement carries one mark (audited line by line on 13 Dec 2026, on Linux, with no Steam client, no Windows or
macOS machine and no `desktop/node_modules`):

- **Verified (test)**: a test in this repository checks it; the test is named and passed on the audit date.
- **Verified (code)**: read in the named file on the audit date. True of the code, but nothing runs it automatically.
- **Unchecked**: not verified here. Most need Windows, macOS, a Steam client or Steamworks access.

## Build on the target OS

| # | Statement | Mark |
| --- | --- | --- |
| 1 | Rebuild the game from the repository root with `python3 scripts/package-game.py` (`py` on Windows). | Verified (test): `node scripts/run-tests.cjs` rebuilds with it before every run. Windows `py`: Unchecked. |
| 2 | In `desktop/`, run `npm ci`, then `npm start` for a local desktop preview. | Unchecked: the scripts exist in `desktop/package.json` (`start` is `electron .`), but `npm ci` and Electron were not run. |
| 3 | `desktop/steam-config.json` holds the App ID; set the real one there. | Verified (code): the file is `{ "appId": null }`; `desktop/main.cjs` reads it. |
| 4 | `npm run start:steam` tests a running Steam client and the matching Steam account. | Unchecked: `start:steam` passes `--steam`, which makes `main.cjs` call `steamworks.js` `init(appId)`; never run against a Steam client. |
| 5 | Local preview uses a separate `local` save profile. | Verified (test): `tests/desktop-storage.cjs` (a `local` profile does not see the Steam profile's hero); `main.cjs` picks `local` when Steam is not started. |
| 6 | `npm run dist:win` on Windows or `npm run dist:mac` on macOS writes the payload for SteamPipe depots to `release/`. | Unchecked: the scripts and the `../release` output folder are in `desktop/package.json`; electron-builder was never run. |
| 7 | The build guard rejects an unset App ID and the Spacewar test ID (480) in release builds. | Verified (code): `desktop/before-pack.cjs` throws unless the App ID is a positive integer other than 480, and when `Play Idlewick.html` is missing. No test runs it. |
| 8 | Sign Windows binaries and sign and notarise the macOS app with the project's release credentials. | Unchecked: nothing is signed; no credentials exist in this repository (and none may be committed). |
| 9 | Test the universal Mac build on Intel and Apple Silicon; Linux browser tests cannot replace that. | Unchecked: never done. |
| 10 | Electron hosts exactly the same bundled game and embedded fonts. | Verified (code): `main.cjs` loads `Play Idlewick.html`; `scripts/package-game.py` inlines the `.woff2` fonts as data URLs; `package.json` copies that one file into `game/`. |
| 11 | Renderer isolation stays on; only a fixed save-storage bridge is exposed. | Verified (code): `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false` in `main.cjs`; `desktop/preload.cjs` exposes only `idlewickDesktop.storage` (get, set, remove) and `onBeforeClose`; `main.cjs` refuses other operations, other senders, navigation away, new windows and permission requests. |
| 12 | Steamworks runs in the main process. | Verified (code): `steamworks.js` is required only in `main.cjs`. |
| 13 | The overlay is enabled without its optional 60 Hz repaint interval. | Verified (code): `main.cjs` calls `electronEnableSteamOverlay(true)` and nothing else; whether the overlay then draws correctly is Unchecked. |
| 14 | Packaging needs no renderer-specific fork of the game. | Verified (code): the desktop build ships the same `Play Idlewick.html`; the game only checks `window.idlewickDesktop` (`js/state.js`). |

## Save contract

| # | Statement | Mark |
| --- | --- | --- |
| 15 | Saves keep the version-2 JSON schema. | Verified (test): `tests/regression.cjs` (import and export round trips, legacy saves) and `tests/desktop-storage.cjs` (the store refuses a hero file without `v: 2` and an `xp` object). |
| 16 | Files are written as UTF-8 and replaced atomically only after the new bytes are flushed. | Verified (test): `tests/desktop-storage.cjs` (a Unicode name survives; a failed rename leaves the old file and no `.tmp`); the flush is `fsyncSync` before `renameSync` in `desktop/save-store.cjs` (code). |
| 17 | A failed write leaves the previous file intact. | Verified (test): `tests/desktop-storage.cjs` and `tests/regression.cjs` (a throwing or silently dropped desktop write is reported as a failed save and changes nothing). |
| 18 | Exit waits for the final save; a failed save lets the player stay in the game and export a backup. | Verified (code): `main.cjs` asks the page to save on close, waits up to 5 s and offers "Keep playing" or "Close without saving"; `js/state.js` answers through `onBeforeClose`. Never run in Electron. |
| 19 | Accounts cannot read each other's profile folders. | Verified (test): `tests/desktop-storage.cjs` (a second Steam ID sees no hero; path tricks and unknown keys are refused). Folder permissions (0700, files 0600) are set in code; on Windows they are Unchecked. |
| 20 | Windows saves go to `%APPDATA%/Idlewick/saves/<64-bit Steam ID>/`. | Verified (code): `SaveStore` joins Electron's `appData` path with `Idlewick/saves/<id>`. That Electron's `appData` is `%APPDATA%` on Windows is Electron's documented behaviour; Unchecked on a real machine. |
| 21 | macOS saves go to `~/Library/Application Support/Idlewick/saves/<64-bit Steam ID>/`. | Same as 20: Verified (code), Unchecked on a Mac. |
| 22 | The four synchronised files are `hero.json`, `previous.json` (the save before it), `backups.json` and `before-update.json` (up to two saves kept from before an update converted them). | Verified (test, 22 Dec 2026): `tests/desktop-storage.cjs` and `tests/save-safety.cjs` (file names, a damaged or empty `hero.json` opens `previous.json`, the untouched save survives an update); `save-store.cjs` maps only those four keys. Whether Steam synchronises them: Unchecked. |
| 23 | Temporary atomic-write files are not synchronised. | Unchecked: they end in `.tmp` and are removed after each write (tested), but keeping them out of Cloud depends on the `*.json` rule below, which is not configured. |
| 24 | Development-only `local` profiles are never in the Steam Cloud path. | Unchecked: `local` is its own folder (tested), but the Cloud path rule uses `{64BitSteamID}`, which is not configured. |
| 25 | Browser progress moves to the desktop through the save export and import controls, never automatically. | Verified (code and test): see "The exportable save string" below. |

### The exportable save string

It exists. `DQ.exportSave()` (`js/state.js`) turns the whole hero into one line of text: the save's JSON, UTF-8, then
base64. `DQ.importSave(text)` reads it back, checks it like a loaded save, keeps a backup of the hero it replaces
(`js/polish.js`) and writes it through the same storage, so it works the same in a browser and on the desktop. The
player uses it from Settings → Saves & backups: **Save to file** and **Load from file**, which write and read the string as a
`.txt` file, or **Copy as text** and **Paste text** (`js/settings_layout.js`, `js/polish.js`, `DQ.loadSaveDialog` in `js/boot.js`). That is the only way to bring a browser hero into a Steam profile.
`tests/regression.cjs` checks that a string round-trips, that a bad or hostile one is refused and that a failed write
imports nothing; `tests/save-preview-ui.cjs` presses the buttons in a browser.

## Required Steamworks configuration

None of this is done, and the repository cannot do it: it needs the real App ID in Steamworks. Every line here is
**Unchecked** until someone with Steamworks access sets it up and the two-machine test below passes.

- Per-user quotas: 64 MiB and 16 files cover the four save files (each is capped at 16 MiB by `save-store.cjs`;
  that cap is Verified (code)).
- One shared cross-platform Auto-Cloud rule: root `WinAppDataRoaming`, path `Idlewick/saves/{64BitSteamID}`, pattern
  `*.json`, not recursive.
- A macOS root override `MacAppSupport` with the same path, mapping to the same Cloud files (no separate Windows-only
  and macOS-only namespaces).
- Sync on launch and exit, Cloud enabled for both operating systems; the Steam client presents conflicts and the game
  never picks a winner. (The game autosaves soon after launch, so this depends on Steam syncing before the game
  starts: Unchecked.)
- Windows executable and universal macOS app launch options and depots in SteamPipe.
- Replace the placeholder bundle identifier `com.idlewick.game` (`desktop/package.json`) with one the project owns
  before signing. The placeholder is Verified (code) to still be there.

The game uses local files with Auto-Cloud, not a second Remote Storage API layer (Verified (code): no Remote Storage
calls in `desktop/`). Steam would handle uploads, downloads and offline reconciliation; none of that is verified.

## Release validation

Run now (both pass on the audit date): `node tests/desktop-storage.cjs` (file writes, account isolation, backups,
failed-write preservation, the shared Windows and macOS file names) and `node tests/regression.cjs` (the browser and
desktop storage adapters and the save schema).

Still to do before release, all **Unchecked**: a real two-machine test (save on Windows, exit through Steam, wait for
the upload, start on macOS and see the same hero and offline progress; then the other way); offline play; Cloud
turned off; conflict prompts; an interrupted shutdown; a full disk; a second Steam account; both Mac architectures;
native binaries, signing, notarisation and depots.
