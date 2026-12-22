# 05 · Message to the reviewer

Paste into **Message to the reviewer** (not public). Keep it short and factual: reviewers check
the theme against Envato's Shopify requirements, so tell them where things are and how to test.

## Second resubmission (22 December 2026) — USE THIS ONE

Upload the WHOLE main file again first: `dist/themeforest-upload/1-main-file/merci-themeforest-v1.0.0.zip`
(built 22 Dec 2026; check the date before uploading — an older zip still had the minified common.js,
component-localization-form.css and the add-on chapter). Also replace the theme preview zip and the description
(the banner is now `11-built-in.jpg`), and upload the new documentation / intro to iphoenixthemes.com.

```
Hello,

Thank you for the second review. Please review the main file uploaded with this message
(merci-themeforest-v1.0.0.zip, built 22 December 2026): it replaces the whole previous upload. Point by point:

1. Minified files — assets/common.js (about 7,000 lines) and assets/styles.css (about 31,700 lines) are built
   readable: not minified, original comments kept, module names visible. assets/component-localization-form.css
   no longer exists (the language / currency pickers use the theme's own styles.css). The download now also
   contains the original source files in source/: the SCSS (common/scss) and JavaScript modules (common/js) that
   the assets are built from, with package.json, webpack.config.js and source/README.txt explaining how to
   rebuild them (the rebuild produces byte-identical assets).

2. Support — theme_support_url in config/settings_schema.json is now
   https://themeforest.net/item/merci-shopify-theme/66240187/support. README.txt and the documentation
   (chapter "Troubleshooting and support" → Support) send buyers to the Support tab of this item. Our website is
   no longer named as a support route anywhere in the download.

3. Paid add-ons in the documentation — removed. There is no "Customization services and add-ons" section, no
   "Ask for a quote" and no link to iphoenixthemes.com/themes/merci/addons/ (that link was only in an outdated
   build; the page does not exist).
   The back-in-stock form, virtual try-on, shoppable videos and shop the look are part of the theme download,
   and the documentation describes them as theme features (section "How the built-in extras work").
   snippets/merci-addons.liquid is removed: sections/main-product.liquid renders snippets/restock-form.liquid
   and snippets/try-on.liquid directly. Their files carry plain names: assets/restock-form.js|css,
   assets/try-on.js|css, assets/video-reels.js|css, assets/shop-the-look.js|css, sections/mc-video-reels.liquid,
   sections/mc-shop-the-look.liquid.

4. Dawn licence — the theme does not contain Dawn code, so Dawn's licence does not apply and is not in the
   download. We rewrote every part that came from Dawn as our own code with the same look and features: the
   JavaScript (no global.js, pubsub.js, constants.js or Dawn web components; the theme runs on its own vanilla
   modules in assets/common.js, source in source/common/js), the cart, filters and sort, search, product card,
   price, pagination, password and gift card pages, the generic sections, the base stylesheet (our own
   common/scss/_foundation.scss; Dawn's base.css and component CSS are removed), the theme settings and the
   locale files (English, German and French, written by us). A search of the download for "Dawn",
   "global.js", "pubsub" or Dawn's CSS variables finds nothing. What any Shopify theme shares with Dawn is the
   platform itself: Liquid objects and filters, form field names, JSON templates and the schema format.
   Third-party code in the download: Bootstrap 5 grid and utilities (MIT) and the Mandali font (SIL OFL);
   both licences are in licenses/.

5. Troubleshooting — the documentation has a "Troubleshooting and support" chapter with four parts: Installing
   and previewing (upload errors, theme preview errors or blank preview, share preview links, missing asset
   errors), Theme editor: sections and blocks (missing sections or blocks in Add section / Add block, section and
   block limits, "There was a problem loading this section", page templates), On the storefront, and Apps and
   theme features. The FAQ links to it.

6. Template comments — removed or rewritten to help buyers: no design file names (dropcart.jpg, Login.psd), no
   mockup or PSD group names, no internal notes in Liquid, CSS, JavaScript or the SCSS / JS sources. Our release
   script now scans every shipped file (theme and source/) and stops the build if such a note comes back.

7. README.txt — lists every folder of the package: the theme zip, documentation/, licenses/ (with both licence
   files), source/ and README.txt.

8. Description and preview images — every feature in the description, including the back-in-stock form,
   virtual try-on, shoppable videos and shop the look, is in the theme download (files listed in point 3), so
   nothing in the description or the preview images is sold separately. The banner formerly named 11-addons.jpg
   is now 11-built-in.jpg and says "Included in the theme download". We do not sell any of these separately.

Live demo: https://merci-demo.myshopify.com/ (open, no password)

Thank you for your time.
iPhoenix Themes
```

## First resubmission (December 2026, superseded)

Kept for reference only.

```
Hello,

Thank you for the detailed review. Every point is addressed in this upload:

1. Title — now "Merci | Shopify Theme" (BrandName | Item Classification), no niche word or feature list.
2. Preview screenshots — re-exported: 25 landscape images at exactly 1280x720 (16:9; the full homepage is
   cut into six 1280x720 slices, and three slides show built-in extras with real screenshots) and 2 portrait
   phone screenshots at 420x860, plus the 590x300 preview.
3. Features in the description — the back-in-stock form, virtual try-on, shoppable videos and shop the look are
   now part of the theme download (Theme settings → Back-in-stock form / Virtual try-on, sections "Shoppable
   videos" and "Shop the look"). Nothing in the description or documentation is sold separately.
4. Obfuscated code — assets/common.js, assets/addon-*.js and every CSS file are now built readable: not
   minified, with the original comments.
5. Add-on integration — documentation chapter "How the extra features plug in" (files, settings, where they
   render, the variant event), plus one set-up chapter per feature, all inside documentation/index.html.
6. Troubleshooting — new documentation chapter (upload errors, theme preview errors, missing sections / blocks,
   changes not showing, translation missing, app conflicts, the try-on camera, the Notify me form).
7. Support — through the item's Support tab only. theme_support_url points to Envato, the documentation and the
   README send buyers to the Support tab; our own ticket page is no longer a support route.
8. Paid services — removed from the documentation, the description and the theme files.
9. Dawn licence — the theme no longer contains any Dawn code, so the Dawn licence no longer applies and its file
   is removed from the package. Everything that came from Dawn was rewritten as our own code with the same
   look and features: the JavaScript (global.js, pubsub.js and all Dawn web components are gone; the theme runs
   on its own vanilla modules in assets/common.js), the cart, filters and sort, search, product card, price,
   pagination, password and gift card pages, the generic sections, the base stylesheet (Dawn's base.css and
   component CSS are removed; common/scss/_foundation.scss replaces them), the theme settings (Dawn's
   typography, badge, card and hover settings are removed) and the storefront text (see point 10). What
   remains in common with Dawn is Shopify's platform itself: Liquid objects and filters, form field names,
   JSON templates and the section / colour scheme schema format. Third-party code in the download: the
   Bootstrap 5 grid and utilities (MIT) and the Mandali font (SIL OFL); both licences are in licenses/.
10. Languages — the theme now ships three storefront languages, English, German and French, each complete and
    written by us; the partly translated locale files were removed. The documentation and the description say so
    and explain how a store adds any other language in Edit default theme content.
11. Package — the main file contains merci-theme-v1.0.0.zip (zipped), the documentation, licences and a
    README.txt with the package contents and installation steps; the documentation also explains what to do if a
    computer unzips the inner zip automatically.
12. Template comments — internal notes (design file names, spec references) removed from every Liquid, JS and
    CSS file; the release script now fails if one comes back.
13. Demo links / screenshots — documentation demo links go to the demo store (merci-demo.myshopify.com), which
    stays online and open. Every photo on the demo and in the screenshots is either our own design material
    (product, banner and lookbook photos made for Merci) or a Pexels photo (Pexels licence); no demo photo is
    included in the download. Screenshots were taken again from the current demo.
14. README — README.txt added to the root of the download.

Live demo: https://merci-demo.myshopify.com/ (open, no password)

Thank you for your time.
iPhoenix Themes
```

## Item update

```
Hello,

Update to version {{VERSION}}:
- {{one line per change, same as the public changelog}}

Theme zip, documentation and changelog are updated. Demo: https://merci-demo.myshopify.com/
Thank you.
```

## If a soft rejection comes back

Reply point by point, quoting each remark, then what changed and where (file / page / screenshot).
Re-upload the whole main file, never a partial zip.
