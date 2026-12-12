# Phase 01 — Scaffold: project mới từ theme nền

**Mục tiêu**: có repo theme mới chạy được `npm run dev`, đã đổi tên, sạch dữ liệu của theme cũ.

## Tự động
`scripts/new-theme.ps1 -Name <Name> -Prefix <xx> -Option A|B [-Base <path>]` đã làm (**`-Base` = Merci `D:\Duyen_Project\shopify\merci`** — theme nền duy nhất không còn code Dawn): copy theme nền (bỏ `node_modules`, `.git`, `dist`, `demos`, `design`, `documentation`, `page-intro`, `themeforest`, `.shopify`, `.env`), copy kit vào `.claude/`, sinh `CLAUDE.md` từ template, `git init`.

## Prompt
```text
Phase 01. Theme nền đã được copy. Làm sạch để thành theme {{THEME_NAME}}:
1. package.json: name, version 1.0.0, description. config/settings_schema.json: theme_info (theme_name, theme_version,
   theme_author "iPhoenix Themes", theme_documentation_url https://iphoenixthemes.com/themes/<slug>/documentation/,
   theme_support_url .../#support).
2. Tìm và liệt kê mọi chỗ còn tên theme cũ (grep -i "merci|top market|occasion") — đổi tên hiển thị;
   GIỮ prefix tm- cho code chung; class style mới của theme này dùng prefix {{xx}}-.
   Style riêng của theme cũ (mc-* của Merci) → liệt kê, đề xuất xoá, đổi prefix hay giữ làm layout option.
3. Xoá logo/wordmark cũ, ảnh demo cũ trong assets/ và common/img/ (giữ icon SVG chung).
4. templates/*.json + config/settings_data.json: đưa về mặc định trung tính (không trỏ ảnh/handle store cũ).
5. Locale: giữ key, đổi text có tên theme cũ.
   Script riêng của theme nền (scripts/demo/merci*.js, demos/merci/, themeforest/*, slug trong release.js / docs-build.js):
   giữ làm mẫu nhưng đổi tên demo/đường dẫn ở phase 05/07/09 — không chạy khi chưa sửa (chúng ghi đè demos/).
6. npm run check:dawn — phải pass (không file / custom element / schema key / licence Dawn). Muốn lấy một tính năng từ
   Top Market / Occasion: chỉ lấy phần code riêng (common/js/modules, SCSS, section tm-/oc-), không lấy file Dawn của chúng.
7. .env.example → .env (hỏi tôi store dev), npm install, npm run build, npm run check (theme check), npm run dev.
8. Tạo .claude/memory/MEMORY.md + file store/theme id. Commit "[time] Scaffold {{THEME_NAME}} from <base> vX".
```

## Xong khi
- [ ] `npm run build` + `shopify theme check` không lỗi (warning ghi lại).
- [ ] `npm run dev` mở được http://127.0.0.1:9293, trang chủ render (chưa đẹp cũng được).
- [ ] grep tên theme cũ chỉ còn trong LICENSE/credit hợp lý.
- [ ] `npm run check:dawn` pass (không còn file, custom element, schema key `t:sections.*`, biến CSS hay giấy phép của Dawn).
- [ ] Repo đã push lên remote (nhánh `release/v1.0.0` hoặc theo brief).

## Lưu ý
- **Giấy phép Dawn**: xem README §4 mục 8. Không chép code từ Dawn / Skeleton / Horizon, kể cả khi sửa nhiều; không kèm `LICENSE-DAWN`.
- Code nền giữ nguyên kiến trúc trong CLAUDE.md (pipeline CSS, module JS). Không "dọn" module chung chỉ vì demo này chưa dùng — có thể là tính năng bán hàng.
- Nếu đây là **bản update** của item cũ (như Occasion 2.0): không tạo item mới; ghi vào memory, mọi asset bán hàng phải nhắc upgrade.
