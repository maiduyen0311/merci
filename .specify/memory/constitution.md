<!--
Sync Impact Report
- Version change: (template, chưa điền) → 1.0.0
- Principles (lần đầu điền, lấy nguyên từ luật đã có):
  I. Design là nguồn sự thật
  II. Merchant chỉnh được mọi thứ (schema-first)
  III. Stack cố định, không thêm phụ thuộc
  IV. An toàn store
  V. Bản quyền và tính nguyên gốc
  VI. Làm theo phase, có cổng duyệt, commit từng việc
- Added sections: Stack & quy ước code; Quy trình làm việc & cổng chất lượng; Governance
- Removed sections: none
- Nguồn: CLAUDE.md (Nguồn sự thật, Stack, Convention, Git & deploy, Không làm),
  .claude/playbook/README.md §4, .claude/playbook/MASTER-PROMPT.md "Cách làm việc"
- Templates cần xem lại: .specify/templates/plan-template.md (mục Constitution Check đọc file này
  lúc chạy — không cần sửa) ✅; spec-template.md, tasks-template.md ✅ không phụ thuộc tên nguyên tắc
- Follow-up TODOs: none
-->

# iPhoenix Themes — Merci Constitution

Áp dụng cho code theme (Liquid, SCSS, JS, JSON template, locale, script) và cho bộ công cụ trong
`.claude/` (skill, command, agent, playbook) của dự án. Khi bộ công cụ được tách sang kit chung,
constitution đi kèm kit.

## Core Principles

### I. Design là nguồn sự thật

- Option A: đo trên file design (pixel, layer text); MUST NOT đoán hex, size, font.
  Nếu SPEC lệch với file design, file design thắng.
- Option B: mọi quyết định thiết kế do Claude tự đưa ra MUST được ghi vào `design/SPEC.md` và được
  user duyệt trước khi code.
- `design/SPEC.md` MUST NOT bị sửa khi user chưa duyệt. Mọi quyết định layout, màu, spacing,
  settings tham chiếu SPEC.
- Chỗ nào mơ hồ → hỏi user, không đoán.

### II. Merchant chỉnh được mọi thứ (schema-first)

- Mọi text, màu, ảnh, link, layout mà merchant có thể muốn đổi MUST là setting trong schema, có
  default và preset. Không bỏ qua schema settings.
- Các demo khác nhau chỉ bằng JSON (template + settings_data); MUST NOT hard-code cho riêng một demo.

### III. Stack cố định, không thêm phụ thuộc

- Shopify OS 2.0 (dựa trên Dawn, JSON template); SCSS → `assets/styles.css`;
  Webpack 5 → `assets/common.js`; module JS vanilla trong `common/js/modules/`, `init()`
  idempotent, gọi lại khi `shopify:section:load`; Bootstrap 5 chỉ dùng grid/utility.
- MUST NOT thêm lại jQuery, Slick, Bootstrap JS.
- MUST NOT thêm npm dependency khi chưa hỏi user.

### IV. An toàn store

- Chỉ dùng `shopify theme dev` hoặc push lên theme unpublished.
- Push theme live, publish, xoá dữ liệu store, import nội dung lên store → hỏi user, trừ khi memory
  ghi rõ đã được cho phép cho đúng store đó.
- MUST NOT tự chạy `shopify theme push --live`, `shopify theme publish`, hay xoá dữ liệu store.

### V. Bản quyền và tính nguyên gốc

- MUST NOT copy code hoặc ảnh của theme/app thương mại khác; theme khác trong thư mục lân cận chỉ để
  tham khảo tính năng.
- Mọi ảnh demo MUST có nguồn + license ghi trong `design/IMAGE-CREDITS.md`; MUST NOT dùng ảnh không
  rõ license.

### VI. Làm theo phase, có cổng duyệt, commit từng việc

- Làm theo thứ tự phase của playbook (00 → 11). Mỗi phase: đọc file phase, liệt kê việc sẽ làm, làm,
  tự kiểm theo mục "Xong khi", rồi DỪNG ở "Cổng duyệt" chờ user.
- Sau mỗi việc xong và đã kiểm tra: commit `[YYYY-MM-DD HH:MM] <mô tả>` rồi push nhánh làm việc
  (fetch + merge nếu remote đổi).
- Trạng thái dự án (store, theme id, quyền đã cho, việc đã/chưa làm) MUST được ghi trong
  `.claude/memory/` để máy khác làm tiếp được.

## Stack & quy ước code

- Section: `home-<name>.liquid` cho section chỉ ở trang chủ; tên generic cho section dùng nhiều trang.
- Setting id `snake_case`; tên file `kebab-case`.
- CSS vars của mỗi section đặt trong `{% style %}` với selector `#<sectionName>-{{ section.id }}`.
  Không inline CSS lớn. Style nằm ở partial `common/scss/section/_<id>.scss` + `@use` trong
  `styles.scss`; không thêm `stylesheet_tag` trong section.
- Text hiển thị: `{{ 'sections.<id>.<key>' | t }}` + key có trong mọi file `locales/`.
- Tái dùng snippet có sẵn: `card-product`, `news-card`, `page-breadcrumb`, `account-nav`, `icon-*`.
- Prefix: giữ `tm-` cho code chung kế thừa từ theme nền; class style riêng của theme dùng prefix
  riêng của theme (Merci: `mc-`).
- `templates/index.json`: cập nhật `order` khi thêm/xoá section.

## Quy trình làm việc & cổng chất lượng

- Trước khi làm: đọc `CLAUDE.md`, `.claude/memory/MEMORY.md` và playbook liên quan.
- Kiểm tra: `npm run check` (theme check) cho mọi thay đổi Liquid/JSON; `npm run qa` (theme check +
  Playwright + Lighthouse) ở các mốc QA của phase 06 trở đi.
- Dùng subagent khi việc tách được và chạy song song có lợi (review + schema audit, QA nhiều viewport,
  research).
- Báo cáo ngắn sau mỗi phase: đã làm gì, kiểm tra thế nào, còn gì, cần user quyết gì.
- URL công khai theo mẫu `https://iphoenixthemes.com/themes/<theme-slug>/` (intro),
  `/documentation/`, `/themeforest/`.

## Governance

- Constitution này tổng hợp luật đã có trong `CLAUDE.md` và playbook; khi hai nơi khác nhau, sửa cho
  khớp trong cùng một commit. Luật riêng của từng phiên (memory, quyết định user) không được trái
  constitution trừ khi user nói rõ là ngoại lệ, và ngoại lệ đó được ghi vào memory.
- Sửa đổi: chỉ khi user duyệt. Mỗi lần sửa ghi Sync Impact Report và tăng version theo semver:
  MAJOR = bỏ hoặc định nghĩa lại nguyên tắc; MINOR = thêm nguyên tắc/mục hoặc mở rộng đáng kể;
  PATCH = làm rõ câu chữ.
- Tuân thủ: `/speckit-plan` kiểm "Constitution Check"; `/review-section` và review code đối chiếu
  các nguyên tắc II, III, V; mọi thao tác lên store đối chiếu nguyên tắc IV.

**Version**: 1.0.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
