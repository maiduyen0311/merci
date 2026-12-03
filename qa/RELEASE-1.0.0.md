# Release checklist — Merci v1.0.0

Ngày: 2026-12-03 · build: `npm run build` → `npm run check` → `npm run release` (máy Windows, nhánh `release/v1.0.0`).

## Code
- [x] Theme check: 301 file, **0 error**, 6 warning (như trước). Theme check trên bản đã gỡ add-on (trong `npm run release`) cũng qua.
- [~] `npm run qa`: báo cáo đầy đủ mới nhất là `qa/REPORT-2026-11-18.md` (không có 🔴), sau đó QA theo từng đợt (26/11: 297 pass; 01/12: axe 0 lỗi). Hôm nay chạy lại smoke + flows + a11y trên demo live, desktop + mobile: **51 pass, 5 skip, 0 fail**. Chưa chạy lại visual (baseline 26/11 đã cũ) / Lighthouse / Firefox / WebKit.
- [x] `theme_info.theme_version` = 1.0.0, `package.json` = 1.0.0; changelog "1.0.0 — first release" trong docs + description.
- [x] Không `console.log` trong `assets/*.js` của gói; không TODO trong liquid/json.
- [x] Không tên store demo trong setting: chỉ có tên file ảnh `shopify://shop_images/merci-demo-*` trong template → máy người mua hiện placeholder (README ghi rõ). `style_switcher` = off.
- [~] Locale: key có ở mọi ngôn ngữ; ~170 key ở các ngôn ngữ ngoài en/de/fr vẫn là tiếng Anh (`node scripts/locales-fill.js --check`).

## Gói (`dist/`)
- [x] `dist/merci-themeforest-v1.0.0.zip` (6.8 MB) = `merci-v1.0.0/`: `merci-theme-v1.0.0.zip` (3.0 MB), `documentation/` (index.html + 51 ảnh, không thiếu ảnh nào), `licenses/` (Dawn MIT, Mandali OFL), `README.txt`.
- [x] Zip theme chỉ có assets/config/layout/locales/sections/snippets/templates — không source, `.env`, `node_modules`, design, tests.
- [x] Đã gỡ add-on: không còn `addon-*`, `tryon-*`, reels, shop the look, restock (chỉ còn slot rỗng `merci-addons.liquid` + 1 comment "restock alerts" chung chung ở main-product).
- [x] Ảnh trong zip: chỉ `sparkle.gif` (icon). Ảnh demo không kèm → `licenses/` không cần IMAGE-CREDITS; icon tự vẽ.
- [ ] **Upload thử zip lên store test (theme unpublished)** — chờ user đồng ý.

## Listing (`dist/themeforest-upload/`)
- [x] Bộ upload theo khuôn Top Market / Occasion: `1-main-file/`, `2-thumbnail/` (80×80), `3-theme-preview/` (merci-preview-v1.0.0.zip: 01_preview 590×300 + 17 ảnh 1180 px), `4-description-images/` (11 banner 1180 px, < 200 KB), `5-listing/` (01 item details · 02 description HTML · 03 ảnh · 04 SEO · 05 message to reviewer · 06 changelog · 07 FAQ; nguồn `themeforest/content/`), `UPLOAD-GUIDE.md`.
- [x] Demo https://merci-demo.myshopify.com mở được (200, không password).
- [ ] **Chưa host**: https://iphoenixthemes.com/themes/merci/ (intro), `/documentation/`, `/addons/`, `/themeforest/*.jpg` đều 404 → ảnh trong description sẽ vỡ. Đưa lên theo `themeforest/UPLOAD-GUIDE.md` §1 trước khi nộp.
- [x] `supportContact` = `mailto:support@iphoenixthemes.com` (giống Top Market / Occasion).
- [ ] Video: tạm bỏ (ID YouTube trống → không hiện).
- [ ] **Quyết định của user**: screenshot/banner chụp từ demo có ảnh lifestyle/banner v1 không rõ license (`design/IMAGE-CREDITS.md` dòng 5–8); giấy phép Dawn (MIT, nhưng điều khoản Shopify giới hạn phân phối ngoài Theme Store).

## Sau khi upload (user)
- [ ] Tag git `v1.0.0` + push tag
- [ ] Ghi ngày nộp + trạng thái review vào `.claude/memory/`
