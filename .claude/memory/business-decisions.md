---
name: business-decisions
description: Merci 2.0 business decisions from phase 00 — new item, $59, 1 demo, revenue from bundled app-like features
metadata:
  type: project
---

Decided by user 2026-11-10 (BRIEF §7):
1. Brand-new ThemeForest item (old Merci was never sold).
2. Repo: create new GitHub repo for Merci 2.0 (old repo thanhkma1996/merci stays untouched).
3. Demo images: ../product folder or images already on the live site.
4. $59, one demo / one layout for v1.0. Selling point = FUNCTIONALITY: bundle popular app-style features (wishlist, compare, quick view, lookbook, size guide, reviews…, more via phase 11 add-ons).
5. Locales: same set as previous themes (Top Market/Occasion locale files kept as-is).
6. Fix typos / wrong text on the old site and add content where needed.

**Why:** shapes scope of phases 04, 05 and 11.
**How to apply:** prioritise feature depth over extra demos; plan phase 11 add-ons early; never drop a feature module just because the demo does not show it.

User 2026-11-11 (phase 06 QA): keep the design pink #bf7069 behind white text on buttons/badges even though it is 3.66:1 (WCAG AA wants 4.5:1) — tests/a11y.spec.js accepts exactly that pair. Keep the sales popup ("recently bought") enabled by default.
**Why:** brand look over strict AA; sales popup is a selling feature.
**How to apply:** do not darken buttons/badges or disable the sales popup unless the user asks; text in the accent colour on white still uses color_accent_ink #a95b55.

User 2026-11-17: product images must show the PRODUCT ONLY — no model photos (cards, hover image, PDP gallery). Layered banners (mc-art), homepage tiles, collection hero and collections list also use products only (staged cut-outs / first product packshot). User 2026-11-18: KEEP model photos in lifestyle areas — homepage slideshow, homepage big banners + parallax, Instagram strip, Lookbook page + mega-menu Lookbook banner.
**Why:** cleaner, catalogue-like look for the demo.
**How to apply:** demo catalogue (scripts/demo/merci-catalogue.js) uses packshots only. Done 2026-11-17 with user OK: 21 model-photo demo products archived, 28 model images removed from 7 v1 products (restore list qa/removed-model-media.json). New banner art → `stage-*` images (merci-images.ps1 Save-Stage), never model photos.

User 2026-11-18: all font sizes +0.1rem (+1px) — body 14px, small 13px, tiny 12px, h4 17 / h3 19 / h2 25 / h1 41 / display 61px; every px/rem `font-size` in common/scss bumped once (em/vw/% and the `.mc-art` composition scale untouched).
**Why:** text read too small on the live demo.
**How to apply:** new styles use the bumped scale (body copy ≥ 1.4rem). design/SPEC.md tokens still list the old sizes — update only with user approval.

User 2026-11-23 (layout feedback): card labels top-left; card images show the whole product (`card_image_fit: contain`); brand strip uses only our own invented wordmarks (no third-party logos); collection hero = compact band (about 1/3 of the old height); collection sidebar on the RIGHT; side banner next to the video must look different from the layered tiles (editorial style); PDP needs several images + carousel, wishlist button sits with Size guide / Compare.
**Why:** user review of the live demo.
**How to apply:** keep these as the demo defaults (settings exist for the alternatives). Currency switching needs extra currencies enabled in Settings → Markets (store has USD only); the theme lists real markets and posts the localization form.

User 2026-12-12: **every new theme is cloned from Merci** (no Dawn code left), never from Top Market / Occasion (they still
carry Dawn's global.js / pubsub / web components + LICENSE-DAWN). Playbook updated (README §4 #8, MASTER-PROMPT,
phases 01/07/09, templates, /theme-start). `scripts/dawn-check.js` (`npm run check:dawn`) runs inside `npm run release`
and fails on Dawn asset names, licence file, custom elements, pub/sub, `t:sections.*` schema keys, Dawn CSS vars or the
word "Dawn"; `--ref <dawnDir>` adds a ≥50 % line-overlap warning (Dawn copy in a scratch folder only).
**Why:** Dawn's licence allows distribution through the Shopify Theme Store only; ThemeForest soft-rejected Merci for it,
while Top Market passed with the same code (reviewer-dependent — a latent risk for TM/OC updates).
**How to apply:** port features from TM/OC only from their own code (common/js/modules, SCSS, tm-/oc- sections); when
TM or OC gets an update, offer to replace their Dawn core with Merci's modules.
