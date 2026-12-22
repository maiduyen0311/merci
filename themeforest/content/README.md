# ThemeForest listing content — Merci

Copy-ready content for the ThemeForest upload form of **Merci** (fashion & accessories, one store
design), by iPhoenix Themes. Same structure as the Top Market and Occasion listings: keyword-rich
name → visual banners → store design → “replaces paid apps” → features grouped by shopping journey →
palettes / layouts → inner pages → package / support → changelog.

| File | Goes into (upload form field) |
|---|---|
| [01-item-details.md](01-item-details.md) | **Name**, **Key Features**, **Category**, **Tags**, **Price**, **Attributes**, **Live preview URL** |
| [02-item-description.html](02-item-description.html) | **Description** (paste the HTML between START and END) |
| [03-description-images.md](03-description-images.md) | Banner images referenced by the description, thumbnail, preview images |
| [04-seo-keywords.md](04-seo-keywords.md) | Keyword strategy: what buyers type on ThemeForest and where each keyword is placed |
| [05-message-to-reviewer.md](05-message-to-reviewer.md) | **Message to the reviewer** (first submission and updates) |
| [06-changelog.md](06-changelog.md) | Changelog block of the description + “Item update” notes |
| [07-presale-faq.md](07-presale-faq.md) | Answers for the item **Comments** tab (copy, adapt, reply) |

## Files to upload

`npm run release` builds everything into `dist/themeforest-upload/` (its last step runs
`themeforest/build.js`, which can also be run on its own once the main zip exists):

| Upload form field | File |
|---|---|
| Main File(s) | `1-main-file/merci-themeforest-v1.0.0.zip` (theme zip, documentation/, licenses/, README.txt) |
| Thumbnail (80 × 80) | `2-thumbnail/thumbnail.png` |
| Theme Preview (ZIP) | `3-theme-preview/merci-preview-v1.0.0.zip` — `01_preview.jpg` (590 × 300 inline preview) + 17 screenshots |
| Description banners | `4-description-images/01-hero.jpg` … `11-built-in.jpg` (1180 px; host them, see below) |
| Name, tags, attributes, URLs · Description · Message to the reviewer | `5-listing/` (copies of this folder) |

`UPLOAD-GUIDE.md` in that folder repeats this table. The thumbnail, inline preview and banners are
drawn by `themeforest/build.js` from the demo screenshots; edit them there.

## Before you submit

1. Upload the description banners (`4-description-images/*.jpg`) to `https://iphoenixthemes.com/themes/merci/themeforest/`
   — the description links to that folder. ThemeForest does not host description images.
2. Publish the intro page (`intro/`) at `https://iphoenixthemes.com/themes/merci/`, the documentation
   at `/themes/merci/documentation/` and keep both online (the reviewer opens the documentation’s demo links).
3. Keep `https://merci-demo.myshopify.com/` open (no password page) during the review and while the item is sold.
4. Run `npm run check` (Theme Check) and `npm run release`; the reviewer message says the theme was checked.
5. Every number in the copy (55+ sections, 3 complete languages, 5 palettes…) comes from the package. Update
   `02-item-description.html`, `themeforest/content.js` (intro page, documentation) and the banners together.
6. Item approved: set `buyUrl` in `themeforest/content.js`, rebuild, re-upload the intro page.

## Writing rules used

- English, plain and concrete. Envato reviewers reject exaggerated or unverifiable claims
  (“#1”, “fastest”, PageSpeed scores you cannot show), so the copy only states what the theme does.
- Every feature advertised is in the download, including notify me, shoppable videos, shop the look and
  the virtual try-on (Envato: the description must match the files; no paid services outside Envato).
- Support is only offered through the item’s Support tab on ThemeForest.
- Names of other products (“Ella”, “Wokiee”) are **never** used in the listing — Envato forbids
  competitor names in titles, tags and descriptions.
- Shopify is a trademark of Shopify Inc.; it is used only to describe compatibility.
