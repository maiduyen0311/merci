# Quy trình làm theme mới · clone từ Merci · làm lại item cũ

> Bản đề xuất ngày 2026-12-03, **chờ user duyệt**. File này tổng hợp: kit hiện có (`.claude/playbook/`, 12 agent, 10 command), bài học từ Merci 2.0 và research về plugin, skill, MCP, quy định Shopify / Envato tính đến 12/2026.
> Sau khi duyệt: chuyển sang kit riêng (`theme-factory/`), cập nhật `README.md` / `MASTER-PROMPT.md` / các phase, rồi tạo skill theo §7.

---

## 0. Đọc nhanh

| Bạn muốn | Lệnh (sau khi có skill) | Đọc mục |
|---|---|---|
| Nghĩ ý tưởng cho theme tiếp theo | `/theme-idea` → `/market-scan` → `/layout-research` | §3 |
| Tạo theme mới cho ngách mới | `/new-theme --track N` | §4.1 |
| Tạo theme "anh em" từ Merci | `/new-theme --track C --base merci` | §4.2 |
| Làm lại item cũ (như Merci 2.0, Occasion 2.0) | `/remake-audit <item>` → `/new-theme --track R` | §4.3 |
| Chạy tiếp một phase | `/phase <nn>` | §5 |
| Xem danh sách skill | — | §7 |

---

## 1. Phải quyết trước khi làm theme tiếp theo (chặn)

### 1.1 Giấy phép code nền Dawn: rủi ro cho mọi theme bán trên ThemeForest ⚠️

- Top Market, Occasion và Merci đều xây trên **Dawn**. `LICENSE.md` của Dawn có dạng MIT nhưng thêm điều kiện: quyền chỉ được dùng để làm theme cho Shopify, và chỉ được **phân phối qua Shopify Theme Store**. Câu chốt: *"All other uses of the Software are strictly prohibited."*
- **Skeleton theme** (nền Shopify khuyên dùng) cũng có đúng điều kiện này trong `LICENSE.md`, dù README ghi "MIT".
- Shopify Theme Store từ nay chỉ nhận theme làm từ **Skeleton** hoặc **code gốc 100%**. Theme dựa trên Dawn hoặc Horizon không được nộp.
- Hệ quả: bán theme gốc Dawn trên ThemeForest **có thể vi phạm điều khoản**. Merci đã ghi điểm này trong `UPLOAD-GUIDE.md §0` và `qa/RELEASE-1.0.0.md` dưới dạng "user cần quyết".

**Ba hướng (user chọn, nên hỏi luật sư hoặc Shopify Partner Support trước khi bán; mục này không phải tư vấn pháp lý):**

| Hướng | Làm gì | Ưu | Nhược |
|---|---|---|---|
| **A. Lõi riêng "iPhoenix Core"** (đề xuất) | Viết lại phần lấy từ Dawn (product form, cart / cart drawer, facets, predictive search, localization, media gallery, `global.js`, các custom element) thành code của mình. Giữ phần đã là code của mình (`common/js/modules/*`, SCSS, section `mc-` / `tm-`) | Bán được ở mọi kênh, là tài sản dài hạn cho mọi theme sau | Mất khoảng 2–4 tuần làm lõi một lần, phải QA lại toàn bộ |
| B. Chỉ bán trên Shopify Theme Store | Làm lại từ Skeleton theo [Theme Store requirements](https://shopify.dev/docs/storefronts/themes/store/requirements) | Đúng giấy phép, giá cao ($300–$400) | Duyệt rất khắt khe, đòi "fundamentally different", và không bán được trên ThemeForest |
| C. Giữ nguyên Dawn | Bán tiếp như hiện tại | Không tốn công | Rủi ro bị gỡ item hoặc khiếu nại bản quyền |

→ Ghi quyết định vào `.claude/memory/business-decisions.md`. Nếu chọn A, **phase C0 "Core"** (§4.4) là việc đầu tiên trước theme tiếp theo.

> **Đã quyết (2026-12-10 → 12-12): hướng A, làm trên chính Merci.** ThemeForest soft reject Merci 1.0.0 vì Dawn; Merci viết lại hết phần gốc Dawn (5 bước, cùng giao diện) và bỏ `LICENSE-DAWN`. Merci = lõi sạch, **nền cho mọi theme mới**. `scripts/dawn-check.js` (`npm run check:dawn`) chạy trong `npm run release`. Top Market / Occasion vẫn còn Dawn: lần cập nhật tới nên thay lõi bằng module của Merci.

### 1.2 Kiến trúc: theme blocks

- Shopify đang chuyển sang **theme blocks**: thư mục `blocks/`, block lồng nhau (Horizon cho tới 8 cấp), `{% doc %}` LiquidDoc, `content_for 'blocks'`. Horizon là theme mặc định cho store mới. Skeleton viết theo kiểu block-first.
- Trên ThemeForest, top seller (Ella) đã quảng cáo "OS 3.0 (Theme Block)". Người mua sẽ so sánh theo tiêu chí này.
- **Đề xuất:** theme sau giữ section + JSON template (bắt buộc với Theme Store, quen với người mua), nhưng **section mới nhận theme blocks**. Ít nhất `main-product` nên có mỗi thành phần là một block (giá, vendor, mô tả…), cộng thêm `@app` block và Custom Liquid block. Tách thành skill `/theme-block` (§7).

### 1.3 Ảnh demo và AI

- Envato **cho phép ảnh AI trong preview** (screenshot, demo), **không cho trong file tải** làm thành phần chính. Mọi ảnh trong preview vẫn phải có license thương mại ([Envato AI policy](https://help.author.envato.com/hc/en-us/articles/13313674070681-AI-generated-content-policy-for-Market-and-Elements)).
- Bài học từ Merci: ảnh v1 không rõ license đang chặn việc nộp item. → Từ phase 00, mọi ảnh phải có dòng trong `design/IMAGE-CREDITS.md` **trước khi** lên demo (skill `/license-audit` chạy ở mỗi cổng duyệt, không đợi tới lúc release).
- Theo EU AI Act (02/08/2026), ảnh người hoặc người mẫu do AI tạo cần được gắn nhãn. Nên ưu tiên ảnh sản phẩm cut-out (cách Merci đã làm) và hạn chế người mẫu AI.

### 1.4 Công cụ Shopify chính thức đã đổi

- `shopify-liquid` và `shopify-admin` (đang nằm trong `.agents/skills/` của Merci/Occasion) **đã deprecated**, không còn được cập nhật. Thay bằng skill `shopify` trong **Shopify AI Toolkit**: cài bằng `claude plugin install shopify-ai-toolkit@claude-plugins-official`, gói kèm Dev MCP (tra docs, schema GraphQL, validate Liquid / theme).
- Claude Code **không đọc `.agents/skills/`**, nên các skill đó hiện không có tác dụng. → Kit mới bỏ `.agents/skills/` và cài plugin.
- Toolkit gửi telemetry mặc định. Có thể tắt bằng `DO_NOT_TRACK=1`.

---

## 2. Ba luồng công việc

| | **N: Theme mới** | **C: Clone từ Merci / Core** | **R: Làm lại item cũ** |
|---|---|---|---|
| Khi nào | Ngách mới, design mới | Theme cùng phong cách / cùng nhóm tính năng, đổi ngách và design | Item đã bán (hoặc chưa bán) cần đời 2.0 |
| Đầu vào design | Option A (có design) / B (chỉ có trang chủ) / **D (chưa có gì → tự thiết kế từ research)** | Design mới, **bắt buộc khác Merci** (luật `design-direction`) | Storefront / PSD của bản cũ + feedback người mua |
| Code nền | Core (hoặc Merci đã cắt) | Merci → `/extract-core` | Core, rồi map tính năng từ bản cũ |
| Item ThemeForest | Item mới | Item mới | **Update item cũ** (giữ rating, sales, người mua cũ) hoặc item mới (§4.3) |
| Phase thêm | 00R Research | 00R + C1 Strip | R0 Audit + R1 Migration |

**Option D (mới):** không có file design. Claude dựng 2–3 concept từ research (§3), user chọn một, `design-director` làm design system và mockup HTML (giống 02B, nhưng trang chủ cũng do mình thiết kế).

---

## 3. Phase 00R: Ý tưởng và research (dùng cho cả 3 luồng)

Mục tiêu: trước khi code, có **dữ liệu thị trường + kho layout tham khảo + 2–3 concept**, để user chọn hướng dựa trên bằng chứng chứ không theo cảm tính.

### 3.1 Các bước

| # | Bước | Skill / agent | Đầu ra (`research/<theme>/`) |
|---|---|---|---|
| 1 | Chọn ngách: chấm điểm cầu × cạnh tranh × độ hợp với iPhoenix | `/theme-idea` | `niches.md`: bảng 8–12 ngách, điểm, lý do |
| 2 | Quét thị trường: bestseller ThemeForest theo category, Theme Store cùng ngành, top app Shopify cùng ngành | `/market-scan` (+ `ecc:market-research`, `ecc:competitive-platform-analysis`) | `market.md`: giá, sales, rating, số demo, tính năng, lời chê |
| 3 | Phân tích kỹ 3–5 đối thủ: chạy demo thật, liệt kê section, tính năng, settings, Lighthouse, a11y, điểm "wow" | `/teardown <url>` (chrome-devtools MCP) | `teardown-<name>.md` + screenshot |
| 4 | Gom pattern layout theo loại trang (home, collection, PDP, cart, search, header, mega menu, footer, popup) | `/layout-research <page>` | `patterns/<page>.md` + moodboard HTML |
| 5 | Phong cách: palette, cặp font, kiểu ảnh, motion | `/layout-research --style` (+ `ui-ux-pro-max` nếu cài, `ecc:frontend-design-direction`, `ecc:taste`) | `style.md` |
| 6 | 2–3 concept card | `/theme-idea --concepts` | `concepts.md` (+ mockup hero từng concept) |
| 7 | **Cổng duyệt:** user chọn concept → viết `design/BRIEF.md` | `/theme-start` | BRIEF + quyết định trong memory |

### 3.2 Concept card: mẫu

```
Tên: … (1–2 từ, < 30 ký tự)        Ngách: …        Người mua: (merchant điển hình)
Cảm giác: 3 tính từ                 Palette: 4–6 màu (nền/chữ từng cặp)    Font: heading + body (license web)
3 section "chữ ký" (chỉ theme này có):  …
1 tương tác "chữ ký":               …  (vd Merci: page transition card → PDP)
Tính năng thay app (≥ 5):           …  (lấy từ market-scan: app trả phí phổ biến của ngách)
Demo "wow" (dịch vụ customize):     …
Khác Top Market / Occasion / Merci ở: …  (bắt buộc, theo luật design-direction)
Rủi ro: ảnh / font / tính năng khó
```

### 3.3 Nguồn research

**Thị trường, đối thủ**
- ThemeForest: [Best sellers Shopify](https://themeforest.net/popular_item/by_category?category=ecommerce%2Fshopify), sort theo sales / trending / mới, đọc **comments + reviews** (lời chê = cơ hội).
- Shopify Theme Store: lọc theo ngành, đọc review 1–3★.
- Shopify App Store: top app trong ngách (tính năng app thu phí ≈ tính năng nên đưa vào theme). Có sẵn agent `addon-researcher`.
- Cộng đồng: r/shopify, community.shopify.com, nhóm Facebook merchant. Đây là nơi thấy nỗi đau thật.

**Store thật (live)**
- [Commerce Cream](https://commercecream.com): gallery store Shopify đẹp.
- [Shopify Partners: inspiring stores](https://www.shopify.com/partners/blog/inspiring-shopify-stores).
- [Shop Theme Detector](https://shopthemedetector.com/blog/best-shopify-store-designs/): store đẹp kèm theme đang dùng.

**Pattern UX (có số liệu)**
- [Baymard: 18.000+ ví dụ, ~76 loại trang](https://baymard.com/ecommerce-design-examples): pattern PDP, cart, checkout, filter, kèm đánh giá usability.
- Refero (web, không cần tài khoản), Mobbin (cần đăng nhập), Pageflows: luồng mua hàng.

**Hình ảnh, phong cách**
- Land-book, Godly, Awwwards (E-commerce), SiteInspire, Lapa Ninja, Httpster, Savee, Pinterest.
- Dribbble / Behance: **chỉ là concept**, chưa có ràng buộc thực tế. Dùng lấy ý, đừng lấy layout.
- Fonts In Use (cặp font thật), Google Fonts (license OFL, có thể đóng gói).

**Quy tắc khi dùng nguồn**
1. Chỉ **tham khảo**: không chép layout 1:1, không chép code / ảnh / text (luật `CLAUDE.md`: "KHÔNG copy code/ảnh của theme/app thương mại khác").
2. Screenshot research để trong `research/` và **không** đưa vào theme, docs hay listing.
3. Mỗi pattern ghi nguồn + "mình làm khác thế nào".
4. Mobbin, Dribbble và một số trang có điều khoản cấm scrape. Dùng tay hoặc qua API chính thức; MCP bên thứ ba phải xem điều khoản trước.

---

## 4. Các luồng chi tiết

### 4.1 Luồng N: theme mới

```
00R Research ─► 00 Intake (BRIEF) ─► 01 Scaffold (/new-theme) ─► 02A/02B/02D Design ─► 03 Global
 ─► 04 Homepage ─► 05 Inner pages + demo ─► 06 QA ─► 07 Docs ─► 08 Intro ─► 09 Package
 ─► 09S Submit & review ─► 10 Launch ─► 11 Add-ons ─► 12 Support & update (lặp)
```

Phase mới so với kit cũ: **00R**, **02D**, **09S** (nộp, sửa soft-reject), **12** (support, update, customize cho khách).

### 4.2 Luồng C: clone từ Merci

1. **`/extract-core`** (chạy một lần, rồi mỗi khi Merci có tính năng mới đáng giữ):
   - Từ Merci, dựng bản sao đã cắt: dùng chính logic `scripts/release.js` (gỡ marker `demo-only:*`, reels, shop the look, restock, try-on, `addon-*`, `tryon-*`).
   - Gỡ thêm phần riêng của Merci: SCSS `mc-*` và section `mc-*` (giữ lại một bản làm mẫu trong `examples/`), font Mandali, logo, ảnh, `demos/merci`, `themeforest/content.js` (giữ khung), memory, `qa/`, `research/`.
   - Giữ: module chung `common/js/modules/*` (quick add, cart upsell, rewards, delivery estimate, size finder, pre-order, announcement, back to top, mobile bar, page transitions, style switcher, search discovery, currency converter…), pipeline build / release / docs-build / capture / record-videos, test Playwright (đổi target).
   - Kết quả: `iphoenix-core/` (repo riêng, có tag version). Nếu §1.1 chọn A, phần lấy từ Dawn được viết lại ở đây.
2. **`/new-theme --track C`**: copy core → đổi tên, slug, prefix → reset `settings_data` / template về mặc định trung tính → CLAUDE.md và memory mới → `git init`.
3. **Chống "re-skin"** (bắt buộc): concept card §3.2 phải ghi rõ khác Merci ở đâu. `/review-section` thêm một mục kiểm tra "trùng motif với theme khác của iPhoenix" (card hover, header, panel layered, decor). Người mua thấy hai theme giống nhau sẽ cho 1★, Envato có thể hard-reject vì "not unique".
4. **Tính năng:** lấy danh sách từ `design/FEATURES.md` của Merci, rồi user tick: giữ trong gói / chỉ demo / bỏ. Từ ngày đầu, mỗi tính năng chỉ có trên demo phải được bọc marker `demo-only:<tên>`.

### 4.3 Luồng R: làm lại item cũ

| Bước | Làm gì | Skill |
|---|---|---|
| R0 Audit | Chụp demo cũ (mọi trang, desktop/mobile); liệt kê section, tính năng, settings; đọc toàn bộ comment, review, ticket support của item; điểm Lighthouse, a11y; tính năng nào đối thủ có mà mình thiếu | `/remake-audit <item>` |
| R0 Quyết định | **Update item cũ** (người mua cũ được tải miễn phí, giữ rating, sales, URL; nhưng phải giữ đúng ngách / tên và có hướng dẫn chuyển đổi) **hay item mới** (giá mới, nhưng rating về 0; Envato có thể coi là trùng nếu quá giống bản cũ) | user quyết |
| R1 Design | Option A' = design của bản cũ làm nguồn sự thật (cách Merci đã làm: storefront live = design), sửa lỗi chữ / text, nâng cấp UX theo audit | `/phase 02` |
| R2 Build | Như luồng N/C | |
| R3 Migration | Bảng "setting cũ → setting mới", hướng dẫn chuyển cho người mua (settings không tự chuyển giữa 2 theme), giữ handle template / metafield cũ nếu được | `docs-writer` |
| R4 Listing | Changelog lớn, "What's new in 2.0", banner "Free update for existing buyers" | `listing-copywriter` |

### 4.4 Phase C0: Core (nếu §1.1 chọn A, làm một lần)

1. Kiểm kê file lấy từ Dawn: so `git log` của Top Market với repo Dawn, hoặc so nội dung với tag Dawn tương ứng → `core/DAWN-INVENTORY.md` (file, mức độ đã sửa, phương án: viết lại / bỏ).
2. Viết lại theo thứ tự rủi ro: `global.js` và các custom element → product form và variant picker → cart / cart drawer → facets → predictive search → localization → media gallery.
3. Test Playwright hiện có làm "lưới an toàn": viết lại xong thì Merci vẫn pass 297 test.
4. Ghi `LICENSE` của core (code iPhoenix) và `NOTICE` (thư viện bên thứ ba còn dùng).

---

## 5. Cổng duyệt và "xong khi": phần bổ sung so với kit cũ

| Phase | Thêm vào "Xong khi" |
|---|---|
| 00R | Có `concepts.md` 2–3 hướng; user đã chọn; ngách có số liệu (≥ 5 đối thủ) |
| 00 | BRIEF ghi: luồng N/C/R, option A/B/D, **danh sách tính năng gói / demo-only / bỏ**, store demo được push không cần hỏi hay không, code nền (core version) |
| 01 | Skill / plugin cần thiết đã cài (§6); `.agents/` không còn; test Playwright chạy được ở target mới |
| 02 | Mọi ảnh trong design có dòng trong IMAGE-CREDITS; font có license web |
| 03–05 | Section mới nhận theme blocks + `@app`; mỗi tính năng có setting + locale + test; marker demo-only đặt đúng |
| 06 | Như Theme Store: Lighthouse trung bình ≥ 60 (perf), ≥ 90 (a11y) trên home / collection / product, desktop + mobile; target ≥ 24px; axe 0 lỗi |
| 09 | `/scope-check` + `/license-audit` pass; zip cài thử lên store sạch được |
| 09S | Demo không có mật khẩu; intro / docs đã host (không 404); supportContact, buyUrl điền đủ |
| 12 | Mỗi update: changelog, version bump, docs, ghi chú migration |

---

## 6. Plugin, skill, MCP

### 6.1 Đã có trên máy (dùng ngay)

| Loại | Tên | Dùng cho |
|---|---|---|
| Agent dự án | `addon-researcher`, `design-director`, `image-curator`, `qa-tester`, `docs-writer`, `listing-copywriter`, `section-builder`, `liquid-reviewer`, `schema-auditor`, `responsive-qa`, `theme-tokens`, `card-component` | Như kit |
| Plugin ECC | `ecc:market-research`, `ecc:competitive-platform-analysis`, `ecc:competitive-report-structure`, `ecc:deep-research`, `ecc:exa-search` | 00R bước 1–3 |
| Plugin ECC | `ecc:frontend-design-direction`, `ecc:design-system`, `ecc:taste`, `ecc:taste-distillation`, `ecc:brand-discovery`, `ecc:make-interfaces-feel-better`, `ecc:motion-patterns` | 00R bước 5, phase 02–04 |
| Plugin ECC | `ecc:accessibility`, `ecc:browser-qa`, `ecc:seo`, `ecc:fal-ai-media` (ảnh / video AI, **chỉ dùng cho preview**) | 06, 09 |
| Plugin | `figma:*` (design-to-code, generate-design, use) | Option A với Figma, Option D (vẽ concept trên Figma) |
| MCP | `chrome-devtools` (navigate, screenshot, lighthouse, performance trace) | `/teardown`, QA |
| Anthropic | `anthropic-skills:deep-research` | Research nhiều nguồn |

### 6.2 Nên cài

| Tên | Cài | Vì sao | Ghi chú |
|---|---|---|---|
| **Shopify AI Toolkit** (chính thức) | `claude plugin install shopify-ai-toolkit@claude-plugins-official` | Skill `shopify` (Liquid, Admin GraphQL, CLI) + Dev MCP (tra docs, validate theme) | Thay `.agents/skills/shopify-*` (deprecated). Tắt telemetry bằng `DO_NOT_TRACK=1` |
| **frontend-design** (Anthropic, chính thức) | `claude plugin install frontend-design@claude-plugins-official` | Định hướng thẩm mỹ cho mockup 02B/02D | Bản cũ đang nằm trong `.agents/skills/` nhưng không được nạp |
| ui-ux-pro-max (cộng đồng, MIT) | `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill` | Kho style, palette theo ngành, cặp font | **Đọc mã trước khi cài**; chỉ dùng **một** "style engine" (nó hoặc `ecc:taste`), không dùng cả hai |
| Design-inspiration MCP (cộng đồng) | vd `YonasValentin/design-inspiration-mcp-server` | Tìm Dribbble / Behance / Mobbin / Awwwards từ Claude | Bên thứ ba, cần API key (Serper…), xem điều khoản từng site. **Không bắt buộc**: `/layout-research` dùng được chrome-devtools + web search |

### 6.3 Không cần / tránh

- Pack Shopify cộng đồng cho merchant (storehand, awesome-ecom-skills…): dành cho vận hành store, không phải làm theme.
- Plugin "sinh cả theme bằng AI": trái hướng chất lượng / khác biệt của iPhoenix; code sinh ra không rõ nguồn gốc (lại vướng license).

---

## 7. Danh sách skill (bản đầy đủ)

**Ký hiệu:** 🌐 skill cấp user (`~/.claude/skills/`, gõ được ở mọi thư mục) · 📦 skill trong kit, copy vào từng project (`.claude/skills/<tên>/SKILL.md`) · 🔒 `disable-model-invocation: true` (chỉ chạy khi user gõ lệnh) · P0/P1/P2 = ưu tiên.

### 7.1 Ý tưởng và research

| Skill | | Ưu tiên | Làm gì | Đầu ra |
|---|---|---|---|---|
| `/theme-idea [ngách]` | 🌐 | P0 | Liệt kê và chấm điểm ngách, hoặc sinh 2–3 concept card (§3.2) từ research đã có | `research/<theme>/niches.md`, `concepts.md` |
| `/market-scan <ngách>` | 🌐 | P0 | ThemeForest bestseller + Theme Store + App Store + cộng đồng → bảng đối thủ, giá, tính năng, lời chê, khoảng trống | `market.md` |
| `/teardown <url>` | 🌐 | P1 | Mở demo đối thủ bằng chrome-devtools: section, tính năng, settings lộ ra, Lighthouse, a11y, DOM / JS size, điểm wow. Chỉ để học, không chép | `teardown-<name>.md` + shots |
| `/layout-research <page \| --style>` | 🌐 | P0 | Gom 10–20 tham khảo cho một loại trang hoặc phong cách, rút pattern, ghi nguồn, đề xuất "cách mình làm khác" | `patterns/<page>.md` + moodboard HTML |

### 7.2 Tạo project

| Skill | | Ưu tiên | Làm gì |
|---|---|---|---|
| `/new-theme --track N\|C\|R` | 🌐🔒 | P0 | Hỏi một lần cho đủ (tên, slug, prefix, option, core version, store, repo) → copy core / Merci đã cắt → kit `.claude/` → CLAUDE.md, memory mới → npm install, build, check → `git init` → chuyển sang `/theme-start` |
| `/extract-core` | 📦🔒 | P0 | Từ Merci (hoặc theme mới nhất) xuất / cập nhật `iphoenix-core` (§4.2.1), ghi changelog core |
| `/remake-audit <item>` | 🌐 | P1 | Luồng R bước R0 |
| `/sync-kit` | 🌐🔒 | P1 | Đưa skill, agent, phase, template mới từ project về `theme-factory/` (diff, hỏi từng mục) và ngược lại |

### 7.3 Dựng theme (phase 02–05)

| Skill | | Ưu tiên | Làm gì |
|---|---|---|---|
| `/theme-start`, `/phase`, `/spec` | 📦 | có sẵn | Giữ; `/phase` hiểu thêm 00R, 02D, 09S, 12 |
| `/convert-section` | 📦 | P0 (sửa) | Chuyển sang `skills/convert-section/SKILL.md` (hiện không được nạp) |
| `/build-section`, `/wire-section`, `/review-section` | 📦 | có sẵn | `/review-section` thêm mục "trùng motif theme khác" và "nhận theme blocks + @app" |
| `/theme-block <tên>` | 📦 | P1 | Tạo theme block trong `blocks/` (LiquidDoc, schema, preset), đăng ký vào section nhận blocks |
| `/theme-feature <tên>` | 📦 | P0 | Tính năng mới: hỏi gói / demo-only → module JS idempotent + SCSS partial + schema + locale + test + docs + `content.js` + marker demo-only |
| `/locale-keys` | 📦 | P0 | Thêm key vào mọi `locales/` + dịch de/fr (hoặc theo BRIEF) + `--check` + theme check |
| `/demo-product` | 📦 | P1 | Catalogue → xử lý ảnh (cutout / frame / màu) → IMAGE-CREDITS → import `--handles` → dịch store |
| `/style-palette` | 📦 | P2 | Thêm palette / bộ style cho style switcher |

### 7.4 Vận hành demo và QA

| Skill | | Ưu tiên | Làm gì |
|---|---|---|---|
| `/ship-demo` | 📦🔒 | P0 | validate-templates → build → deploy lên theme demo **đã được cho phép trong memory** → smoke desktop/mobile → commit + push |
| `/feedback-round` | 📦 | P0 | Tách góp ý → checklist → sửa → chụp trước/sau → `/ship-demo` → ghi quyết định vào memory. Với tương tác dễ đổi ý: dựng prototype trước (bài học card chip đổi 3 lần) |
| `/qa` | 📦 | P0 (sửa) | Bỏ bước `.env` QA URL; target lấy từ memory; 7 project; thêm ngưỡng Lighthouse / a11y kiểu Theme Store |
| `/visual-baseline` | 📦 | P1 | Xem diff → mask vùng động → update snapshot → commit |
| `/perf-audit`, `/a11y-audit` | 📦 | P2 | So với số đo lần trước, ghi `qa/` |

### 7.5 Đóng gói, nộp, bán

| Skill | | Ưu tiên | Làm gì |
|---|---|---|---|
| `/scope-check` | 📦 | P0 | Marker demo-only ↔ `release.js` ↔ `capture.js` ↔ `packaging-scope` → mở zip, grep file / setting / locale sót |
| `/license-audit` | 📦 | P0 | Ảnh (demo, screenshot, banner, video), font, thư viện JS, code nền → đối chiếu IMAGE-CREDITS / NOTICE; báo mục chưa rõ |
| `/release-kit <version>` | 📦🔒 | P0 (sửa) | Sửa đường dẫn (`content.js`, `docs-build.js`); gọi `/scope-check` + `/license-audit` trước |
| `/listing-refresh` | 📦 | P1 | docs-build → capture → themeforest/build → videos |
| `/host-site` | 📦🔒 | P1 | Đưa intro / docs / banner lên iphoenixthemes.com, kiểm 404 |
| `/submit-themeforest` | 📦🔒 | P1 | Checklist nộp (demo public, link, video id, tag git) → ghi ngày nộp vào memory |

### 7.6 Sau khi bán

| Skill | | Ưu tiên | Làm gì |
|---|---|---|---|
| `/review-fix` | 📦 | P1 | Soft-reject → tách từng ý → sửa → message cho reviewer → nộp lại |
| `/buyer-support` | 📦 | P1 | Tái hiện trên demo → trả lời / trỏ docs → bug thì ghi backlog |
| `/theme-update <version>` | 📦🔒 | P1 | Bump version, changelog (docs + listing), release, ghi chú update / migration |
| `/addon` | 📦 | sửa | Add-on là tính năng trong gói theme (Envato: mọi tính năng quảng cáo phải có trong file tải) — không đóng gói / bán riêng |
| `/install-addon <client>` | 📦🔒 | P1 | Cài gói add-on vào theme của khách: copy file, dán dòng render, metafield, test, bàn giao |

### 7.7 Phiên làm việc

| Skill | | Ưu tiên | Làm gì |
|---|---|---|---|
| `/handover` | 📦 | sửa | Ép "Đang làm" tối đa 6 dòng, dời chi tiết sang memory, dọn memory mâu thuẫn |

**Tổng:** 4 skill research · 4 skill tạo project · 7 dựng theme · 5 vận hành · 6 đóng gói / nộp · 5 sau bán · sửa 6 cái đang có.

**Thứ tự làm đề xuất:**
1. Sửa (convert-section, qa, release-kit, handover, memory mâu thuẫn).
2. `/new-theme`, `/extract-core`, `/theme-idea`, `/market-scan`, `/layout-research`.
3. `/theme-feature`, `/ship-demo`, `/feedback-round`, `/locale-keys`, `/scope-check`, `/license-audit`.
4. Phần còn lại.

---

## 8. Cấu trúc kit đề xuất (`theme-factory/`, repo git riêng)

```
D:\Duyen_Project\shopify\theme-factory\
├── README.md                  ← quy trình (từ file này)
├── MASTER-PROMPT.md           ← thêm luồng N/C/R, option D
├── phases/                    ← 00R, 00…11, 02D, 09S, 12, C0, R0–R4
├── templates/                 ← brief, spec, concept-card, test, release, IMAGE-CREDITS, FEATURES
├── claude/
│   ├── agents/                ← 12 agent hiện có
│   ├── commands/              ← (dần chuyển sang skills/)
│   ├── skills/                ← 📦 skill dự án
│   └── settings.json          ← permission allow/ask/deny chuẩn
├── user-skills/               ← 🌐 skill cấp user (cài bằng scripts/install-user-skills.ps1)
├── scripts/                   ← new-theme.ps1 (viết lại), doctor.ps1, setup-windows.ps1, install-user-skills.ps1
└── LESSONS.md                 ← bài học từng theme (Top Market, Occasion, Merci…)
iphoenix-core\                 ← code nền (§4.2.1 / §4.4), tag core-vX.Y
```

**Luật đồng bộ:** sửa skill trong project → cuối phase chạy `/sync-kit` để đưa về kit. Theme mới luôn lấy kit mới nhất.

---

## 9. Bài học từ Merci → luật cho theme sau

| Chuyện đã xảy ra | Luật mới |
|---|---|
| Tính năng demo-only được quyết sau khi build, phải gỡ bằng tay rồi mới viết `release.js` | Phase 00 chốt danh sách tính năng gói / demo-only; marker `demo-only:` đặt ngay khi code |
| Ảnh v1 không rõ license, phát hiện lúc nộp | `/license-audit` chạy ở mọi cổng duyệt |
| Code nền Dawn: điều khoản phân phối phát hiện lúc release | §1.1, quyết trước khi bắt đầu |
| Ảnh sản phẩm lệch kích thước, nền sót, model photo | Pipeline ảnh chuẩn (cutout → frame 1000×1250 → recolor) từ phase 05; cut-out only cho card / PDP |
| Chip size trên card đổi ý 3 lần trong 1 ngày | Tương tác mới: prototype nhỏ trên demo, user duyệt rồi mới hoàn thiện |
| Locale de/fr còn 160+ key tiếng Anh | `/locale-keys` dịch ngay khi thêm key |
| Visual test fail vì nội dung động / dữ liệu đổi | Mask mặc định: countdown, announcement, popup, sales popup, ngày giao |
| "Đang làm" trong CLAUDE.md phình tới ~40 dòng | `/handover` ép tối đa 6 dòng |
| Memory mâu thuẫn (push live được / không) | `/handover` dò mâu thuẫn |
| `.agents/skills` không được nạp, skill phẳng không được nạp | `/new-theme` cài plugin chính thức, skill đặt đúng `skills/<tên>/SKILL.md` |
| Store demo gần chạm giới hạn 20 theme | `/ship-demo` chỉ push vào theme id trong memory; không tạo theme mới |
| Shopify / Cloudflare chặn bot khi chụp nhiều | Test tự skip trang chặn bot; giãn nhịp capture |
| W3C validator chặn bot, vnu.jar cần Java 11+ | Cài Java 11+ trong `setup-windows.ps1` để có validator offline |

---

## 10. Cần user quyết

1. **§1.1 code nền:** A (lõi riêng) / B (Theme Store) / C (giữ Dawn)? Merci 1.0.0 có nộp ThemeForest trước khi xử lý không?
2. **Vị trí kit:** `D:\Duyen_Project\shopify\theme-factory\` + repo git riêng? Có làm `iphoenix-core` thành repo riêng không?
3. **Theme tiếp theo:** đã có ngách hoặc design chưa (để chạy thử `/theme-idea`)?
4. **Cài plugin:** Shopify AI Toolkit + frontend-design (chính thức): đồng ý? ui-ux-pro-max / design-inspiration MCP (cộng đồng): có muốn thử không?
5. **Luồng R:** item cũ nào sắp làm lại (Top Market 2.0? Occasion?), và chọn update item hay item mới?

---

## Nguồn (tra ngày 2026-12-03)

- Shopify AI Toolkit: https://shopify.dev/docs/apps/build/ai-toolkit · https://github.com/Shopify/Shopify-AI-Toolkit
- Dawn license: https://raw.githubusercontent.com/Shopify/dawn/main/LICENSE.md
- Skeleton theme: https://github.com/Shopify/skeleton-theme
- Theme Store requirements: https://shopify.dev/docs/storefronts/themes/store/requirements · common rejections: https://shopify.dev/docs/storefronts/themes/store/review-process/common-theme-rejections
- Horizon: https://github.com/Shopify/horizon · https://fuelthemes.net/shopify-horizon-theme-review/ · https://anatta.io/horizon/
- Câu hỏi Skeleton block-first và Theme Store: https://community.shopify.dev/t/clarification-needed-is-the-new-block-first-skeleton-architecture-eligible-for-theme-store-submission/38638
- Envato AI policy: https://help.author.envato.com/hc/en-us/articles/13313674070681-AI-generated-content-policy-for-Market-and-Elements · presentation: https://help.author.envato.com/hc/en-us/articles/360000424863-Item-Presentation-Requirements
- ThemeForest bestsellers: https://themeforest.net/popular_item/by_category?category=ecommerce%2Fshopify
- Plugin chính thức Claude Code: https://code.claude.com/docs/en/plugins/anthropic-marketplaces · https://github.com/anthropics/claude-plugins-official
- ui-ux-pro-max: https://www.claudepluginhub.com/plugins/nextlevelbuilder-ui-ux-pro-max · so sánh với frontend-design: https://note.com/ai_smallbiz_lab/n/n64e2c6f8de5a?hl=en
- Frontend toolkit tổng hợp: https://github.com/wilwaldon/Claude-Code-Frontend-Design-Toolkit
- Design-inspiration MCP: https://github.com/YonasValentin/design-inspiration-mcp-server
- Baymard examples: https://baymard.com/ecommerce-design-examples
- Commerce Cream: https://uiuxshowcase.com/resources/commercecream-shopify-ecommerce-websites-gallery/ · Shopify inspiring stores: https://www.shopify.com/partners/blog/inspiring-shopify-stores · Shop Theme Detector: https://shopthemedetector.com/blog/best-shopify-store-designs/
- AI image disclosure (EU, 08/2026): https://craftshift.com/2026-ai-image-disclosure-compliance-calendar-shopify/

*Ghi chú độ tin cậy: các mục về Shopify AI Toolkit, license Dawn / Skeleton, Theme Store requirements và Envato AI policy lấy từ trang chính thức. Số liệu bán hàng, so sánh skill cộng đồng và MCP bên thứ ba lấy từ blog / aggregator, cần kiểm lại trước khi dùng.*
