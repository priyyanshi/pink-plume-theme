# Pink Plume — project guide (read before changing anything)

Handmade-jewellery store, pinkplumestudio.com (Shopify, CAD). The GitHub repo syncs to the Shopify theme `pink-plume-theme/main` (…/156136308915). As of 7 Dec 2026 that theme is **unpublished**: a push updates it but does not go live. The live theme is still Savor (…/149923299507), which must never be touched. If the owner publishes `pink-plume-theme/main`, every push goes live from then on, so check its role before pushing. The owner's personal email stays private.

## Where things stand (7 December 2026)
At the owner's request, `main` is **back to the Three.js cloud site** (painted sky, the pink cloud with her pieces in it, the 3D shop room, the lake pages): its files are exactly the `cloud-version` branch (commit 5000f7b).
- The simple cream redesign that replaced it in early December is kept on the branch `cream-version` (commit 0ec9bcd). Don't bring it back unless asked.
- Experiments made in chat (a plume-shaped cloud, a smoke layer, a scrolling collection) live only in prototype pages, not in this repo.

## Taste (what "right" looks like here)
- The pink cloud is the heart of the home page: her **real, live 3D cloud**, never a still picture or an imitation of it.
- **Type:** Sacramento stitched script for the logo and labels; the stitched thread look runs through the site.
- **Shopping rule:** three taps from home to bag; the product photo is the biggest thing on screen.
- **Mobile first.** The owner reviews on a phone: check 390×844 before desktop; touch targets ≥ 44px.
- The owner disliked: pastel/plum palettes she didn't choose, cartoonish shapes, "boring" layouts with no cloud, and imitations of her cloud. Don't add effects or new ideas unasked; change one thing at a time.

## Files
- The engine: `assets/pp-cloud.js` (with `assets/pp-three.min.js`); shells in `layout/theme.liquid` and `layout/pond.liquid`.
- The Shopify `theme_screenshot`/`theme_bash` tools work on a stale copy of the theme and do not see GitHub pushes; don't trust them to check a push.
- `tests/integ` holds the integration tests for this cloud version.

## Working rules
1. Show a preview and wait for approval before pushing design changes, unless the owner says to push.
2. Before showing anything: screenshot at phone + desktop and fix what you'd flag.
3. Commits end with the attribution lines from the session reminder; push to `main`.
