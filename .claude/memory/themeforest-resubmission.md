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
- Images RESOLVED 2026-12-11 (user): every pre-existing image (57 v1 products + derived cut-outs/gallery/stage/tile/look-sunny,
  slider, banners, Instagram, lookbook, popup) is the user's own design material → OK on demo + screenshots; rest = Pexels.
  design/IMAGE-CREDITS.md + reply point 13 updated. Screenshots/preview zip still show the Pexels lifestyle set of
  2026-12-10 morning → retake from the current demo before resubmitting (also rebuild the zip: it predates Dawn steps 1–3).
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
Progress: step 1 cleanup DONE (ec51b20). Step 2 cart DONE (8405a16): common/js/modules/cart.js (+qty.js, focus.js),
markup hooks data-cart-* / data-mini-cart / data-qty (contract at top of cart.js), window.TmCart = {addToCart, toast, open,
close}; event 'tm:cart-updated'. Dawn base `div:empty,p:empty{display:none}` still active → empty elements that must take
space need a 2-class selector (until base is replaced; the own reset should keep an equivalent :where() rule).
Tool: scratchpad styles-of.js <url> <width> <selectors…> [--open-drawer|--add] dumps computed styles (compare live vs
preview `?preview_theme_id=162853421127`). Next: step 3 facets (facets.liquid 81% Dawn + facets.js + price-facet + show-more).

- 2026-12-10 (cuối phiên, CHƯA commit, CHƯA build/deploy): bước 3 (facets) đang làm dở. Đã viết: snippets/filters.liquid, filters-value.liquid, sort-by.liquid, filters-price-slider.liquid; common/js/modules/filters.js (đăng ký trong common.js); common/scss/section/_filters.scss (@use trong styles.scss); price-range.js ghi vào input ẩn; focus.js bỏ qua [inert]; collection + search section đã chuyển sang snippet mới (bỏ option filter_type "horizontal"). Còn: xoá snippets/facets.liquid, price-facet.liquid, swatch-input.liquid (nếu không dùng), assets/facets.js, show-more.js, _facets-drawer.scss + rule facet cũ trong _main-collection.scss (153-333, 561-626, 876-879, 1171-1200), _mc-pages.scss (70, 113-128, 178-189, 634), _mc-search.scss (363-380, đổi sang .mc-filters); search-category.js đổi selector sang [data-filters-form] / [data-filters-count]; build + deploy preview 162853421127 + so style bằng scratchpad cs-dump.js / cs-diff.js (map-sidebar.json, map-panel.json; live-*.json đã chụp) + visual (state-filters-panel baseline mới) + flows "filter value". tests/flows.spec.js + visual.spec.js đã thêm test bộ lọc (pass trên live).
- 2026-12-10 (user): slider đầu trang chủ dùng lại 3 ảnh gốc của design (Slider_01.jpg, Slider_02.png, Image.png, không ảnh mobile riêng) thay ảnh Pexels life-slide-*. Ảnh gốc chưa rõ license → screenshot/preview ThemeForest có slider này cần user quyết trước khi nộp lại. Đã push preview 162853421127; đã push live 161508261959 (user login + cho phép, 2026-12-10).
- 2026-12-10 (user, tối): demo LIVE trở lại ảnh lifestyle GỐC ở mọi chỗ theme (slider, parallax, poster video, 2 ô image tiles, Instagram home + About, lookbook, mega menu, popup, banner collection) — commit 8993738, f17efa8, d2a1559 (file lấy từ trước 0fb4926). Ảnh Pexels `merci-demo-life-*` không còn dùng trong template (vẫn ở Files + demos/merci/content.json; ảnh blog bài viết vẫn là Pexels vì là nội dung store). Ảnh gốc chưa rõ license → hỏi user trước khi chụp screenshot nộp ThemeForest. User cho push live 161508261959 trong phiên này (đã login).
- 2026-12-10: user chê ảnh sản phẩm Pexels cắt nền xấu (vd Straight Leg Jeans "bay"); ứng viên xấu: jeans-float, biker jacket, fringe skirt, fisherman sandals, slingback flats, round metal sunglasses chain, slouchy tote, striped sweater, mesh stiletto. Contact sheet: scratchpad sheet.js (NODE_PATH=node_modules).
- 2026-12-10 (user "đổi hình sản phẩm đẹp hơn", chọn tìm ảnh Pexels mới): archive Straight Leg Jeans, Cropped Leather Biker Jacket, Tiered Fringe Mini Skirt, Striped Chunky Sweater (ảnh cắt nền xấu, không tìm được ảnh Pexels sạch); thêm Pointed Slingback Pumps (39457488), Rainbow Strap Wedge Sandals (36076377), Rose Cat Eye Sunglasses (40474280) → 78 sp, đã import store + collections. Ảnh dép Pexels 26925251 bỏ (mất quai trắng + chữ hiệu). LƯU Ý: chạy `merci.js` đầy đủ vẫn ghi lại ảnh Pexels `life-*` vào template (khối lifestyle trong merci.js) → sau khi chạy chỉ giữ thay đổi sản phẩm trong content.json (dựng lại từ HEAD + sp mới), trả lại template/config. Pexels search chặn bot — chọn ảnh qua WebSearch + images.pexels.com/photos/<id>.
- 2026-12-10 23:10: Dawn rewrite bước 1–3 ĐÃ LIVE (161508261959, deploy-demo, user "test và deploy live"): cart riêng + filters/sort riêng (commit 1088287). QA live: smoke+flows 68 pass 3 viewport; a11y 12/12 (preview). Visual: khác baseline chỉ do nội dung (so ảnh live vs preview trùng nhau) → chụp lại baseline trên live. Test sửa: lọc qua panel ở tablet/phone (nhóm đầu có checkbox, Price không có), mini cart đọc text count (header ẩn sau drawer ở tablet — như live cũ), visual bỏ mask `[data-mini-cart]` (che cả màn hình đầu). Instagram demo gốc = merci-demo-instagram-1..6.jpg (bản demos/), templates/ mặc định = Image.png… — push nhanh thì dùng bản demos/merci. curl bị Shopify chặn (403/429) lâu hơn Chrome thật → kiểm tra store bằng Playwright. Tiếp: bước 4 (global.js, pubsub, constants, animations, predictive-search/search-form, localization-form, customer.js).
- 2026-12-11: Dawn rewrite bước 4 (JS còn lại) ĐÃ LIVE (commit 2c09c0c; preview 70+61 pass, live smoke/flows/a11y 57 pass): xoá assets/global.js, pubsub, constants,
  animations, search-form, predictive-search, localization-form, customer.js, component-predictive-search.css,
  component-localization-form.css (+ scss nguồn). Module riêng: reveal.js ([data-reveal="rise"], [data-reveal-step],
  --reveal-index; chỉ trượt, opacity giữ 1 như live; lưới collection không có hiệu ứng như live), video-poster.js
  ([data-video-poster], video-banner), related-products.js ([data-related-products], giờ thay thật bằng gợi ý Shopify),
  address-book.js ([data-address-book] toggle/cancel/delete/country→province, dùng fillProvinces của cart-page.js),
  search-box.js ([data-search-box] / [data-search-panel] / [data-search-status] / [data-search-reset], lớp is-open /
  is-loading / has-results / is-discovery; kết quả #SearchResults, SearchOption-*, [data-search-groups],
  [data-search-for-text], [data-search-count]) + _search-box.scss, _reveal.scss. Dropdown ngôn ngữ/tiền tệ: class
  header-top__list / __item / __option (bỏ disclosure__*), base chung đầu _top.scss. Footer language: div + form
  .footer-main__locale-inner. So computed style live vs preview (scratchpad cs-snap.js / cs-diff.js, phiên 11/12) = khớp.
  Gift card: templates/gift_card.liquid viết lại (styles.css + theme-styles, _gift-card.scss) — chưa xem được thật (cần mã gift card).
  Còn lại của Dawn: layout/_base.scss (CSS), Liquid dạng Dawn, locale (bước 5).
- 2026-12-11 (chiều): Dawn rewrite bước 5 xong trong code (preview 162853421127; chờ QA rồi commit + LIVE):
  * CSS: layout/_base.scss (Dawn base.css) bị xoá → common/scss/_foundation.scss (code riêng, chỉ rule thật sự dùng).
    snippets/theme-styles.liquid: chỉ còn biến scheme (--color-background/foreground/link, --gradient-background) +
    --font-body-scale, --mc-page-width, --mc-section-gap(-mobile), --mc-grid-x/y. So computed style 20 trang × 2 viewport
    trước/sau = khớp (scratchpad page-snap.js + cs-diff2.js; pg-prev.json vs pg-prev2.json).
  * Settings bỏ (Dawn, không còn tác dụng): type_header_font, type_body_font, heading_scale, card_text_alignment,
    card_color_scheme, card_style (theme-level), badge_position, sale/sold_out_badge_color_scheme, animations_hover_elements,
    role "shadow" của color scheme; body_scale → nhóm "Merci — Typography" ("Text size").
  * Liquid riêng: section chung (rich-text "Text block", newsletter "Email signup", page, custom-liquid, apps), related-products,
    card-product (+ card-icon, card-swatches), price, pagination, swatch, meta-tags, head-meta (mới, dùng chung theme + password),
    layout/password, main-collection-banner, schema main-list-collections. Mọi "t:" schema → tiếng Anh. Padding section:
    lớp .mc-pad + --section-pt/pb (_section-padding.scss). Đã xoá icon-error/success, mask-arch, sparkle.gif.
  * Locale: chỉ en.default / de / fr, 484 key đang dùng; 253 key chung tên với Dawn viết lại chữ + tự dịch de/fr
    (nguồn: scratchpad merci-strings.js); xoá 28 locale + mọi *.schema.json. docs-build chạy không cần schema locale.
  * Giấy phép: LICENSE-DAWN.md xoá; licenses/ = Bootstrap-LICENSE.txt + Mandali-OFL.txt; 05-message-to-reviewer mục 9 (Dawn)
    + 10 (ngôn ngữ) đã điền; Credits 02 + docs đã sửa; bỏ "28 ngôn ngữ" khỏi listing.
  * Còn: QA đủ trên preview → commit/push → deploy live 161508261959 → QA live → npm run release + themeforest build
    → chụp lại screenshot.
- 2026-12-12: bước 5 QA preview 7 project (114 + 141 pass, 0 fail, visual khớp baseline) → ĐÃ LIVE 161508261959 → QA live
  smoke/flows/a11y/visual desktop+mobile 99 pass. `npm run release` lại: zip sạch (không chữ Dawn, chỉ en/de/fr, licenses
  Bootstrap + Mandali, đủ 4 add-on). Screenshot listing (capture.js) + ảnh docs storefront (docs-shots.js) chụp lại từ demo
  hiện tại; dist/themeforest-upload dựng lại. Còn: ảnh admin docs (capture-admin.js) cần user đăng nhập trên máy này
  (`node themeforest/admin-login.js`; profile chưa có) — admin-product-cards / admin-editor / admin-theme-content còn hiện
  setting Dawn đã xoá + 31 ngôn ngữ; host intro/docs/banner lên iphoenixthemes.com; rồi nộp lại.
- 2026-12-12 (chiều): ảnh admin docs chụp lại (user đã login, profile dist/.admin-profile-chrome trên máy này);
  addon-admin-product (manual add-on cũ) timeout → giữ ảnh 3/12. Đổi tên class kiểu Dawn còn sót sang mc-* (style giữ nguyên,
  visual preview khớp), LIVE. Gói + docs dựng lại. Còn duy nhất: host intro/docs/banner trên iphoenixthemes.com → nộp lại.
- 2026-12-12 (tối): dọn nốt dấu Dawn: 5 colour scheme = bảng màu Merci (scheme-1 trang #FFF/#332C2C/link #0C0C0C,
  2 xám #F9F9F9, 3 blush #F2D0D0 link #9C524C, 4 espresso #231E17, 5 rose #BF7069); định nghĩa scheme chỉ còn
  background / background_gradient / text / link (bỏ button, button_label, secondary_button_label — không CSS nào đọc).
  Form liên hệ: id `mc-contact-<section.id>-*`, trường chuẩn Shopify contact[name|email|phone|body]. Preview 58/58 + visual
  khớp, LIVE, smoke+matrix live 48 pass, gói dựng lại (Dawn check pass; --ref chỉ còn templates/search.json = tên setting).

- 2026-12-22: **soft reject lần 2** (8 điểm). Reviewer nhận xét đúng nội dung gói CŨ ngày 3/12 (common.js 1 dòng,
  component-localization-form.css, chương add-on trả phí, support iphoenixthemes) → nhiều khả năng lần nộp trước upload
  nhầm zip cũ. Luôn kiểm tra ngày của `dist/themeforest-upload/1-main-file/merci-themeforest-v1.0.0.zip` trước khi nộp.
  Đã sửa (commit 2026-12-22): item ID **66240187** (`themeforest/content.js` ITEM_ID; `ITEM_LIVE=false` → nút Buy của
  intro trỏ trang tác giả tới khi item được duyệt), theme_support_url = .../item/merci-shopify-theme/66240187/support;
  gói có `source/` (SCSS + JS gốc đã cắt demo-only, package.json + webpack.config.js + README; build lại ra asset giống
  từng byte); bỏ mọi chữ "addon": `common/js|scss/bundles/`, asset `restock-form|try-on|video-reels|shop-the-look.js|css`,
  snippet `restock-form` / `try-on` (tham số `part: button|dialog`), xoá `snippets/merci-addons.liquid`; banner
  `11-built-in.jpg`; docs: chương "Troubleshooting and support" (4 phần) + FAQ mới; comment nội bộ (design, v1, Top Market
  logo-mark thừa) dọn sạch; release.js `failOnLeftovers` quét cả theme + source/ (mẫu rộng hơn); templates collection bỏ
  setting `quick_add` (theme check báo lỗi). Thư reviewer: mục "Second resubmission" trong 05-message-to-reviewer.md.
  Đã push preview 162853421127 + test 65 pass + extras check. Live 161508261959 đã deploy bản đổi tên (22/12, user cho phép): smoke/flows/restock/reels 53 pass + extras check OK.
  User phải: upload lại docs + intro + banner lên iphoenixthemes.com, (trang /themes/merci/addons/ chưa từng được host — link chỉ có trong gói cũ 3/12
  nếu còn), rồi nộp: main file mới + preview zip + description mới + thư reviewer.
