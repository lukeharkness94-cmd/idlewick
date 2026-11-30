# Idlewick on Sites

The existing owner-private Site is https://idlewick.lukeharkness94.chatgpt.site
Project ID: `appgprj_6ae8f0c47e2481918dc4dabcd2bf4e1c`.

GitHub main remains the canonical source. Sites hosts the generated standalone game, with no server or runtime
package dependencies. Keep the existing URL and access policy. Hosting does not add cloud saves; browser storage
belongs to this origin. Use Settings → Save data to move an existing hero from another address or device.

After the required game checks pass and the source is pushed:

1. Use the Sites skill to open the existing source repository with a fresh short-lived write credential.
2. From the canonical checkout, run `python3 scripts/package-site.py <sites-checkout>`.
3. Commit and push that Site checkout. Its README records the exact canonical source commit.
4. Package only `.openai/hosting.json` and `dist/` in the deployment tar archive.
5. Save and deploy that pushed Site commit with the native Sites tools, preserving owner-only access.
6. Confirm the native deployment result before reporting publication.

Never commit a Site credential, personal save or browser profile. The source and downloadable `Play Idlewick.html`
remain available in GitHub independently of the hosting provider.

## Published 30 November 2026

Version 2 deployed successfully at 16:29 UTC. The Site mirror commit is
`a1d21106fe4c52327ecb269b4a1d35e47d8467db`, built from GitHub commit
`4ad26fb8c49aaad5a79d5b1d5d2d3e525b9c8ca3`. Sites returned the current personal URL above,
replacing the older workspace address in its publication result. Export/import an existing browser save if needed.
The full game regression run is still in progress; publication is owner-private and does not mean main is merged.

Version 3 deployed successfully at 16:37 UTC with the verified short-screen combat fix.
Its Site commit is `b158ce12ce978f292ad8e3bc1a6a522fdb3972cc`, built from GitHub commit
`2f6f0acc854f05bdd595c236f2bc776cc4be3408`. All fighter controls fit at 1280×720 in the
full Mossbarrow test state, with no column scroll, horizontal overflow or JavaScript errors.

Version 4 deployed successfully at 16:54 UTC with the quest-choice forwarding correction. Site commit
`9dbd7f5a8f01b7002688fe3dd5093726fab5af16` mirrors GitHub commit
`bfefe24523b8fed2ef9982617c60f6774c791803`. The quest-journal integration check passed after the fix,
including the ledger choice, persisted outcome, same-card reward reveal and five layout cases.

Version 5 deployed at 17:05 UTC from GitHub commit `4987bbe`. It restores the handover from the opening job
choice to Wren's main-quest scene. The conversation check passed in five layouts and with reduced motion.

Version 6 deployed at 17:49 UTC with the compact salvage offer and shorter Town Projects action labels.
Site commit `26287d88e6edcd82d7b8ea6efc8d078e013cab6c` mirrors GitHub commit `dd0ad82`.
The responsive layout check passed, and the hosted build and downloadable HTML have matching checksums.
