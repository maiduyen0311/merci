---
name: themeforest-resubmission
description: ThemeForest soft reject (reject.txt, Dec 2026) — which of the 14 points are done, what is still open (Dawn rewrite, v1 product photos, hosting)
metadata:
  type: project
---

Soft reject received 2026-12-10 (reviewer notes in `reject.txt`, repo root, untracked). Reply draft:
`themeforest/content/05-message-to-reviewer.md` (section "Resubmission…", `{{DAWN_ANSWER}}` still to fill).

Done 2026-12-10 (commits b389775 … c2c3fd0, deployed to live 161508261959):
- title "Merci | Shopify Theme"; preview zip = 22 × 1280×720 + 2 × 420×860 + 590×300 (`themeforest/build.js`)
- all 4 extras ship (Theme settings "Back-in-stock form", "Virtual try-on"); readable CSS/JS builds; internal
  comments stripped (release.js LEFTOVER scan fails the build if they return)
- docs: extras summary, Languages (de/fr complete, 28 ready), Troubleshooting, Support via Envato tab; README in zip
- support = Envato only; `theme_support_url` = author page until the item ID exists (`ITEM_ID` in themeforest/content.js)
- demo lifestyle photos = Pexels only (`scripts/demo/merci-lifestyle.js`, Files `merci-demo-life-*`; a rebuilt image
  needs a new file name → `LIFE_REV` in scripts/demo/merci.js); screenshots retaken (nothing hidden any more)

Decisions 2026-12-10 (user): sell on **ThemeForest**; Dawn: **option 1** — keep the current look/features, rewrite every
Dawn-derived file as own code, then drop LICENSE-DAWN (rebuilding *from* Dawn is NOT allowed: Dawn licence = Shopify Theme
Store only). Languages: **only en + de + fr, translated by us** (drop the 28 Dawn locale files and all Dawn schema translations).
Dawn 16.2.0 reference copy on the store: theme 162850078791 (pull to a scratch folder only — never copy code from it; use it to
measure overlap). Visual baselines of the current demo (17 pages + 5 states × 3 viewports) = the target look for the rewrite.

Still open:
- Dawn rewrite (user chose "Viết lại phần code Dawn"): ~4,000 lines in assets/*.js (global.js, facets, cart,
  product-form, predictive-search, quick-order-list…) + gift card CSS + Dawn-shaped sections/snippets.
  After it: drop licenses/LICENSE-DAWN.md, fix Credits in 02-item-description.html, fill {{DAWN_ANSWER}}, full QA.
- Product photos of the 57 v1-derived demo products (cut-outs, stage-*, tile-*, look-sunny, gallery) are still
  unknown-licence; only the 22 px-* products are Pexels. Reviewer point 13 asks screenshots to hold only owned
  content → ask the user before replacing the catalogue.
- User must host intro/docs/banners on iphoenixthemes.com (404 so far) and keep the demo open.

**Why:** Envato rejects again if any of these remain. **How to apply:** check this list before resubmitting; see
[[packaging-scope]] for what ships.

Rewrite preview theme: 162853421127 "Merci rewrite" (unpublished; deploy: node scripts/deploy-demo.js merci --store merci-demo.myshopify.com --theme 162853421127; test: QA_PREVIEW_URL=https://merci-demo.myshopify.com/?preview_theme_id=162853421127).
Dawn rewrite plan (2026-12-10; overlap tool: scratchpad dawn-overlap.js <dawnDir> <theme> — SCSS ~25-30% = generic noise,
real Dawn = ≥50% or schema using Dawn `t:sections.*` keys). Work on an UNPUBLISHED copy, test with QA_PREVIEW_URL against
the baselines in tests/visual.spec.js-snapshots, push live only at the end.
1. cleanup: drop Dawn-only unused sections (featured-collection, image-banner, quick-order-list, bulk-quick-order-list,
   home-flash-deals, home-best-selling, home-new-products), bulk/quick-order JS+snippets, Dawn quick-add modal (quick_add
   is 'none' everywhere; Merci uses own quick view)
2. JS: own modules in common/js replace global/pubsub/constants/animations/cart/cart-drawer/facets/predictive-search/
   search-form/localization-form/customer/show-more (custom elements renamed mc-*)
3. Liquid: rewrite Dawn-shaped sections/snippets (card-product, facets, price, cart, main-search/collection grid, account,
   gift card, password, rich-text/apps/custom-liquid/page/newsletter/related-products, meta-tags, pagination, theme.liquid)
4. CSS: replace _base.scss (98% Dawn base.css) + localization/predictive/giftcard CSS
5. locales: own en + de + fr; schema labels plain English (no Dawn schema locales); delete the other 28 locale files
6. QA (visual diff vs baselines, full suite 7 projects), push live, release, drop LICENSE-DAWN, docs/listing languages
