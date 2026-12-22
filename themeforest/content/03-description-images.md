# 03 · Images for the listing

Best-selling Shopify items sell with pictures first: the description is a stack of tall banners,
each followed by a short heading and a bullet list. Text in images is not indexed by search, so the
**heading and bullets under every banner stay in HTML** (already done in `02-item-description.html`).

All images are drawn by `themeforest/build.js` (headless Chrome) from the demo screenshots
(`dist/.shots`, `themeforest/capture.js`) and the documentation images (`documentation/images`,
`scripts/docs-shots.js`, `themeforest/capture-admin.js`). Edit the layouts there, never by hand.

## Brand style for every image

Same look as the intro page (`intro/`) and the theme, so the item page, the demo and the documentation
feel like one product:

| Token | Value |
|---|---|
| Rose background (04, 08, 10, 11, thumbnail) | rose `#c27a73` → `#ab615a` → `#8f4a45` gradient, white text, accent words `#fde3de` |
| Blush background (01, 02, 03, 06, 09, inline preview) | `#fdf6f4` → `#f8e4e0` → `#f2d0d0` gradient or `#f9f1ef`, ink `#231e17` text |
| Accent | Merci rose `#bf7069`; small text on light `#9c524c` |
| Accent words | *italic*, like the demo headings (“Summer *edit*”, “The new season, *in motion*”) |
| Not used | espresso / charcoal / brown backgrounds — those belong to Top Market and Occasion |
| Font | Mandali (Google Fonts, OFL) — the theme font |
| Screenshots | browser frames (light bar, three dots) and phone frames, soft shadow |

## Upload form files

| File | Size | Content |
|---|---|---|
| Thumbnail | 80 × 80 PNG | “MERCI.” wordmark in white on rose, white “2.0” corner tag; no small text |
| Main preview (inline preview) | 590 × 300 JPG | Left: MERCI wordmark + “Fashion & Accessories Shopify Theme OS 2.0” + 4 chips (Quick add · Cart rewards · Pre-order · 5 palettes). Right: homepage in a browser frame + product page on a phone. No price badge |
| Theme preview zip | JPG | `01_preview.jpg` (590 × 300) + the numbered screenshots below: landscape exactly **1280 × 720** (16:9), portrait **420 × 860** (Envato: portrait 700–900 px high, at least two images); they appear as the “Screenshots” gallery |

## Description banners

Rendered at **1180 px wide** (shown at ~590 px, sharp on retina), JPG quality 82, under 600 KB each.
Upload to `https://iphoenixthemes.com/themes/merci/themeforest/` with exactly these names.

| File | Height | What it shows |
|---|---|---|
| `01-hero.jpg` | 900 | Blush hero: MERCI, “Fashion & Accessories Shopify Theme OS 2.0”, chips *Online Store 2.0 · No jQuery · 55+ sections · Translation-ready · Free updates*; homepage in a browser frame + phone |
| `02-highlights.jpg` | 500 | Stats bar: **55+** sections · **15+** built-in selling tools · **5** colour palettes · **4** extras (try-on, videos, shop the look, notify me) |
| `03-demo-home.jpg` | 1420 | The whole homepage in two browser frames (top half · bottom half), label “Fashion & accessories · live demo” |
| `04-built-in.jpg` | 700 | 12 icon tiles (3 × 4), heading “Skip a dozen apps” — same list as the description |
| `05-features.jpg` | 1960 | Feature collage with captions: quick add, cart drawer, delivery dates, Find my size, pre-order, smart search, mega menu, quick view |
| `06-palettes.jpg` | 900 | Style panel + Sage / Ocean / Terracotta palettes |
| `07-layouts.jpg` | 900 | Inline header, filter drawer, sidebar left, 3 card styles, Classic product page |
| `08-theme-editor.jpg` | 800 | Shopify theme editor screenshot with callouts |
| `09-inner-pages.jpg` | 1400 | Grid of 12 page screenshots (3 × 4) with labels |
| `10-mobile.jpg` | 900 | 4 phones on rose, caption “Made for *thumbs*” |
| `11-built-in.jpg` | 700 | “Also built in”: notify me, shoppable videos, shop the look, virtual try-on — all in the download |

## Theme preview screenshots (gallery)

Numbered so they display in this order (`themeforest/build.js` writes them):

```
01_preview.jpg             590 × 300 (inline preview), marketplace style: rose block with MERCI in heavy white
                           type (Poppins 800), FASHION STORE / SHOPIFY THEME, OS 2.0 pill; the demo model (themeforest/art,
                           slider photo) in an arch; four page screenshots running off the right edge; a "15+ built-in"
                           badge. Drawn at 2× and scaled down (renderSharp)
02_home-1                  first homepage screen, 1280 × 720
03_shoppable-videos, 04_shop-the-look, 05_notify-me   one 1280 × 720 slide each: title only + real screenshot
06_home-2 … 10_home-6      the rest of the homepage, 1280 × 720 slices down to the footer
11_collection … 24_layout-header-inline   1280 × 720 pages, features, palettes and layouts
25_mobile                  four phones, 1280 × 720
26_theme-editor            1280 × 720
27_mobile-home-portrait, 28_mobile-product-portrait   420 × 860 portrait

User 2026-12-12: keep preview images light on text; no virtual try-on picture in the preview.
```

## Rules

- Demo photos must be licensed for the preview (see `design/IMAGE-CREDITS.md`); the description says
  images are not included (done in *Credits*).
- Every feature on the demo ships in the download, so screenshots show the demo as it is (no section is
  hidden while capturing). Lifestyle photos on the demo are Pexels photos; see `design/IMAGE-CREDITS.md`.
- No fake ratings, sales numbers or “#1 best seller” badges on images — Envato rejects them.
- Keep a 40 px safe margin; ThemeForest crops nothing but scales images down on mobile.
