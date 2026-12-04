# Pink Plume — project guide (read before changing anything)

Handmade-jewellery store, pinkplumestudio.com (Shopify, CAD). The GitHub repo syncs to the Shopify theme `pink-plume-theme/main` (…/156136308915). As of 4 Dec 2026 that theme is **unpublished**: a push updates it but does not go live. The live theme is still Savor (…/149923299507), which must never be touched. If the owner publishes `pink-plume-theme/main`, every push goes live from then on, so check its role before pushing. The owner's personal email stays private.

## Where things stand (December 2026)
The owner restarted the design. `main` is now the **simple cream version**. The earlier Three.js cloud site (sky, 3D shop room, water pages) is kept on the branch `cloud-version` and is not to be merged back without being asked.

## Taste (what "right" looks like here)
- **Plain cream, no special effects.** Flat cream background on every page, thin lines, lots of space. Nothing animated, no 3D, no canvases.
- **The only colour is the pink cloud.** The home page is cream with just the owner's **real, live 3D cloud** (never a still picture; `assets/pp-cloud-pink.png` is only the no-WebGL fallback). Tapping it opens the shop.
- **Type:** Instrument Serif (lowercase, an italic word here and there) for names and headings; Courier Prime for prices, labels and body text.
- **Layout:** name on the left, `bag (n)` on the right; a fixed bottom menu with shop / about / faq / contact; small-print links at the end of each page.
- **Shopping rule:** three taps from home to bag; the product photo is the biggest thing on screen.
- **Mobile first.** The owner reviews on a phone: check 390×844 before desktop; touch targets ≥ 44px.
- The owner disliked: pastel/plum palettes she didn't choose, cartoonish shapes, "boring" layouts with no cloud, and imitations of her cloud. Don't add effects or new ideas unasked; change one thing at a time.

## Files
- Shell: `layout/theme.liquid` (copied to `layout/pond.liquid`, which the templates name). Keep the two identical.
- Styles: `assets/pp-cream.css` (one stylesheet, no JavaScript beyond the small inline product script).
- Home: `templates/index.json` → `sections/pp-home.liquid`, which runs `assets/pp-cloud.js` (the old engine, with `window.PP_PLAIN=1`) and hides everything but the cloud's canvas. The engine's own CSS styles bare `header`/`footer`/`nav` tags, so the shell uses `div`s with roles.
- Something injected by `content_for_header` paints `body` dark maroon; the layout sets the cream background inline with `!important`. Keep that.
- The Shopify `theme_screenshot`/`theme_bash` tools work on a stale copy of the theme and do not see GitHub pushes; don't trust them to check a push.
- Pages: `templates/*.liquid` + `snippets/pp-product-card.liquid`, `snippets/pp-pager.liquid`.
- Unused leftovers from the cloud version still sit in `assets/` (`pp-pond.*`, images) and `layout/cloud.liquid`, `sections/pp-cloud.liquid`.
- `tests/integ` was written for the cloud version and does not apply to this one.

## Working rules
1. Show a preview and wait for approval before pushing design changes, unless the owner says to push.
2. Before showing anything: screenshot at phone + desktop and fix what you'd flag.
3. Commits end with the attribution lines from the session reminder; push to `main`.
