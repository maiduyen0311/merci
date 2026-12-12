# 05 · Message to the reviewer

Paste into **Message to the reviewer** (not public). Keep it short and factual: reviewers check
the theme against Envato's Shopify requirements, so tell them where things are and how to test.

## Resubmission after the soft rejection (December 2026)

Reply point by point, then re-upload the whole main file.

```
Hello,

Thank you for the detailed review. Every point is addressed in this upload:

1. Title — now "Merci | Shopify Theme" (BrandName | Item Classification), no niche word or feature list.
2. Preview screenshots — re-exported: 26 landscape images at exactly 1280x720 (16:9; the full homepage is
   cut into six 1280x720 slices, and four slides show the built-in extras with real screenshots) and 2 portrait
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
