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

## Glass bubble home (24 December 2026)
At the owner's request the home page is now the **glass bubble** from the design prototype ("Pink Plume orb", boards GlassCloudRoom/GlassCloudRoomPhone): a twisting pink glass bubble in the room tiled with her painting, with a grid of her pieces (her real product photos from `PP_DATA`) projected onto its glass as flickering holograms; scroll in and the bubble opens into a milky-glass wormhole that ends in the rooms-above-rooms menu (shop, about, faq, contact, with a vertical rail); shop opens the shop room. A Controls button keeps every design control.
- Files: `sections/pp-bubble.liquid` (data, markup in `{% raw %}` templates), `layout/bubble.liquid`, `assets/pp-dc.js` (the small runtime that fills the prototype's `{{bindings}}`), `assets/pp-three159.min.js` (three.js r159, which the bubble needs; the old engine keeps r128 in `pp-three.min.js`), `assets/pp-bubble-d.js` / `pp-bubble-p.js` (generated from the prototype boards: change the prototype and regenerate, don't hand-edit). The phone design is used on narrow screens; the page writes the real screen size into the design code (its /*VW*/ /*VH*/ markers) before running it, so it fills the screen.
- The block cloud home is kept on the branch `blockcloud-version` (commit 2fcb5b2).

## Block cloud and the room inside it (20 December 2026)
On the home page the owner's chosen **block cloud** (rose-gold blocks, arched windows, four wooden neon signs: shop, about, faq, contact) stands in for the engine's soft cloud. Scrolling up, the shop sign or a window flies in through the window to the **shop room inside the cloud**: her pieces as pink holograms with names and prices, filter and sort (a curved bar on desktop, buttons on a phone), an EXIT sign, and a tap on a piece opens its product page.
- It lives in `assets/pp-blockcloud.js`, loaded by `sections/pp-cloud.liquid` after the engine. It was built in one piece from the design prototypes (the room's code sits inside it); edit it carefully and test the flow at phone and desktop size after any change.
- The engine only defers to it when it is on the page (`window.__ppBlockOn`): then scroll-up and the old shop open the new room, and the lake pages are off. Without it, the engine behaves as before (the integration tests run that way).

## Files
- The engine: `assets/pp-cloud.js` (with `assets/pp-three.min.js`); shells in `layout/theme.liquid` and `layout/pond.liquid`.
- The Shopify `theme_screenshot`/`theme_bash` tools work on a stale copy of the theme and do not see GitHub pushes; don't trust them to check a push.
- `tests/integ` holds the integration tests for this cloud version.

## Working rules
1. Show a preview and wait for approval before pushing design changes, unless the owner says to push.
2. Before showing anything: screenshot at phone + desktop and fix what you'd flag.
3. Commits end with the attribution lines from the session reminder; push to `main`.
