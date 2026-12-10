# Hướng dẫn upload Merci lên ThemeForest

Tạo lại toàn bộ thư mục này bằng `npm run release` (ảnh chụp demo: `node themeforest/capture.js`, ảnh cho docs/intro: `node scripts/docs-shots.js` và `node themeforest/capture-admin.js`, rồi `node scripts/docs-build.js` và `node themeforest/build.js`).

## 0. Việc cần làm trước khi gửi duyệt

1. **Ảnh trong ảnh xem trước.** Ảnh lifestyle trên demo (slideshow, banner, Instagram, lookbook, blog) đã thay bằng ảnh Pexels (2026-12-10, `scripts/demo/merci-lifestyle.js`, ghi trong `design/IMAGE-CREDITS.md`). Ảnh sản phẩm của 57 sản phẩm demo vẫn cắt từ ảnh Merci v1 (chưa rõ giấy phép) — xem mục "Còn mở" trong `05-message-to-reviewer.md` / báo cáo cho user.
2. **Giấy phép Dawn.** Envato yêu cầu giải thích (soft reject 2026-12). Đang viết lại phần code gốc Dawn; khi xong: bỏ `licenses/LICENSE-DAWN.md`, sửa dòng Credits trong `02-item-description.html`, điền `{{DAWN_ANSWER}}` trong `05-message-to-reviewer.md`.
3. **Demo phải mở công khai.** Store `merci-demo.myshopify.com` không được có trang mật khẩu trong lúc Envato duyệt và trong lúc bán. Demo đang bật panel đổi màu ở chế độ "Theme demo".
4. **Trang intro.** `supportContact` đã là `support@iphoenixthemes.com` (giống Top Market / Occasion). Sau khi item được duyệt: điền `buyUrl` trong `themeforest/content.js`, rồi chạy lại `build.js`.
5. **Video.** Quay bằng `node themeforest/record-videos.js` → `dist/videos/*.webm` (không tiếng, có con trỏ và chú thích). Upload lên YouTube (nên để *Unlisted* hoặc *Public*, Made for kids = No, category Science & Technology) — tiêu đề, mô tả, tag của từng video nằm trong `themeforest/videos.js` (`title` / `description` / `tags`), in ra để copy: `node themeforest/videos.js` (hoặc `node themeforest/videos.js tour`); dán ID video (phần sau `watch?v=`) vào `themeforest/videos.js`, rồi chạy lại `node scripts/docs-build.js`, `node themeforest/build.js`. Video có ID mới hiện trong docs và trang intro; mô tả ThemeForest chỉ có link (Envato không cho nhúng iframe).

   | File | Tiêu đề gợi ý | Dùng ở |
   |---|---|---|
   | `merci-theme-tour.webm` | Merci Shopify theme — quick tour | docs (Welcome), intro (Video tour), mô tả |
   | `merci-page-transitions.webm` | Merci — smooth page transitions and instant navigation | docs (Page transitions), intro |
   | `merci-virtual-try-on.webm` | Merci — virtual try-on for lipstick and glasses | docs (Virtual try-on), intro |
   | `merci-addons.webm` | Merci — shoppable videos, shop the look, back-in-stock form | docs, intro |

## 1. Đưa trang intro, banner và docs lên iphoenixthemes.com

| Thư mục | Đưa lên địa chỉ |
|---|---|
| `intro/` trong repo (index.html + images/) | https://iphoenixthemes.com/themes/merci/ |
| `dist/themeforest-upload/4-description-images/*.jpg` (11 banner, 1180 px) | https://iphoenixthemes.com/themes/merci/themeforest/ |
| `documentation/` (trong file main zip, hoặc `source/documentation/`) | https://iphoenixthemes.com/themes/merci/documentation/ |

Docs và trang intro phải luôn mở được (Envato kiểm tra link "Demo" trong docs). Hỗ trợ chỉ qua tab Support của item trên ThemeForest.

Banner phải có mặt ở đúng địa chỉ trên, vì `5-listing/02-item-description.html` gọi ảnh từ đó.

## 2. Form upload ThemeForest (Upload → Shopify)

Thư mục `dist/themeforest-upload/` theo đúng khuôn của Top Market / Occasion (`UPLOAD-GUIDE.md` trong đó có bảng tiếng Anh). Nội dung chữ viết tay ở `themeforest/content/` (README + 01…07), `build.js` chép sang `5-listing/`.

| Ô trong form | File / nội dung |
|---|---|
| Name, Key Features, Category, Tags, Price, Attributes, URLs | `5-listing/01-item-details.md` |
| Description | `5-listing/02-item-description.html` (dán phần giữa START và END) |
| Thumbnail | `2-thumbnail/thumbnail.png` (80×80) |
| Theme preview | `3-theme-preview/merci-preview-v1.0.0.zip` (01_preview.jpg 590×300 + 17 screenshot) |
| Main file(s) | `1-main-file/merci-themeforest-v1.0.0.zip` |
| Message to the reviewer | `5-listing/05-message-to-reviewer.md` |
| Trả lời bình luận trước khi mua | `5-listing/07-presale-faq.md` |

## 3. Nội dung file main zip (người mua nhận được)

- `merci-theme-v1.0.0.zip`: theme để upload lên Shopify. Đã qua Theme Check, không lỗi.
- `documentation/index.html`: hướng dẫn cho người mua.
- `licenses/`: giấy phép Dawn và font Mandali.
- `README.txt`

Mọi tính năng trên demo đều có trong file tải, gồm cả Notify me, Shoppable videos, Shop the look, Virtual try-on (bật/tắt trong Theme settings). Chỉ bỏ ảnh kính thử `assets/tryon-*.png` của demo (người mua dùng ảnh của mình qua metafield).

## 4. "Message to the reviewer"

Dùng bản đầy đủ ở `5-listing/05-message-to-reviewer.md` (gửi lần đầu + mẫu khi cập nhật).

## 5. Sau khi được duyệt

- Điền `buyUrl` trong `content.js`, chạy lại `build.js`, đưa lại trang intro lên.
- Cập nhật `theme_documentation_url` / `theme_support_url` trong `config/settings_schema.json` nếu địa chỉ thay đổi.
