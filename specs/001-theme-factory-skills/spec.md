# Feature Specification: Bộ skill Theme Factory

**Feature Branch**: không tạo nhánh riêng (làm trên `release/v1.0.0`); thư mục spec `specs/001-theme-factory-skills`

**Created**: 2026-12-03

**Status**: Draft

**Input**: User description: "Bộ skill "Theme Factory" cho Claude Code, theo đề xuất ở .claude/playbook/NEW-THEME-PROCESS.md (§2–§7). Mục tiêu: một người (chủ iPhoenix Themes, dùng một mình) đi trọn vòng đời theme Shopify bán trên ThemeForest bằng lệnh gõ tay, theo 3 luồng: N (theme mới), C (clone từ Merci / core), R (làm lại item cũ). […] Spec phải nói rõ: mỗi skill nhận gì, trả ra gì, dừng ở cổng duyệt nào, thao tác nào chỉ chạy khi user tự gõ, và cách đo thành công. Phân tích để tối ưu: gộp skill trùng nhau, bỏ skill không đáng làm, xếp ưu tiên theo giá trị thật."

## Phân tích tối ưu (kết quả gộp / bỏ)

Đề xuất gốc (NEW-THEME-PROCESS.md §7) có **31 skill mới + 6 sửa = 37 lệnh**. Sau phân tích: **13 skill mới + 7 skill có sẵn được sửa/mở rộng = 20 lệnh**, bỏ 1.

Nguyên tắc gộp: hai skill được gộp khi (a) cùng đầu ra hoặc cùng thư mục kết quả, (b) cùng nguồn dữ liệu và
cùng luật, (c) luôn chạy nối nhau. Hai skill giữ riêng khi khác mức rủi ro (một bên chỉ đọc, một bên ghi lên
store hoặc nơi công khai) hoặc khác tần suất dùng.

| Đề xuất gốc | Sau tối ưu | Lý do |
|---|---|---|
| `/theme-idea` | `/theme-idea niches\|concepts` | Giữ: là bước quyết định hướng, đầu ra cho cổng duyệt |
| `/market-scan`, `/teardown`, `/layout-research`, `/remake-audit` | `/research market\|teardown <url>\|layout <page>\|style\|remake <item>` | Cùng thư mục `research/`, cùng luật trích nguồn / không chép, chỉ đọc. Audit item cũ thực chất là teardown demo của chính mình + đọc phản hồi người mua |
| `/new-theme` | `/new-theme N\|C\|R` | Giữ |
| `/extract-core`, `/sync-kit` | `/factory-sync core\|kit` | Cùng việc "đưa thứ tốt từ project về kho chung", cùng quy trình so khác biệt → duyệt từng mục |
| `/theme-feature` | `/theme-feature` | Giữ: việc lặp nhiều nhất của Merci |
| `/theme-block` | gộp vào `/build-section --block` | Cùng agent dựng, cùng quy ước schema / locale / review |
| `/locale-keys` | `/locale-keys` | Giữ: dùng riêng mỗi khi sửa chữ, và được các skill dựng gọi lại |
| `/demo-product` | `/demo-product` | Giữ: lặp nhiều (ảnh, biến thể, hết hàng, pre-order) |
| `/style-palette` | **bỏ** | Dùng 1–2 lần mỗi theme, làm tay rẻ hơn viết skill |
| `/ship-demo` | `/ship-demo` | Giữ riêng vì ghi lên store (chỉ chạy khi user gõ) |
| `/feedback-round` | `/feedback-round` | Giữ: luồng chính khi user duyệt demo |
| `/visual-baseline`, `/perf-audit`, `/a11y-audit` | gộp vào `/qa visual --update`, `/qa perf`, `/qa a11y --deep` | `/qa` đã có scope; ba việc này chỉ là scope sâu hơn |
| `/scope-check`, `/license-audit` | `/preflight scope\|license\|all` | Cùng là kiểm tra trước khi ra ngoài; `license` chạy được riêng ở mọi cổng duyệt |
| `/listing-refresh`, `/host-site`, `/submit-themeforest`, `/review-fix` | `/marketplace refresh\|host\|submit\|review-fix` | Cùng đối tượng (listing + trang công khai), cùng checklist nộp |
| `/theme-update` | gộp vào `/release-kit <version>` | Update chỉ là release có version > 1.0.0 kèm ghi chú migration |
| `/buyer-support` | `/buyer-support` | Giữ, ưu tiên thấp |
| `/install-addon` | `/install-addon <client>` | Giữ riêng vì ghi vào theme của khách |
| Sửa: `/convert-section`, `/review-section`, `/qa`, `/release-kit`, `/addon`, `/handover` + mở rộng `/build-section` | 7 skill có sẵn được sửa | Đang hỏng (không được nạp), lệch đường dẫn, hoặc thiếu bước |

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Vòng sửa hằng ngày trên demo (Priority: P1)

User xem demo, gửi một loạt góp ý hoặc yêu cầu một tính năng. Claude tách thành checklist, sửa, thêm chữ cho
mọi ngôn ngữ, cập nhật sản phẩm demo nếu cần, đưa lên demo đã được phép, chụp trước/sau, commit, ghi quyết định
vào memory. Skill dùng: `/feedback-round`, `/theme-feature`, `/locale-keys`, `/demo-product`, `/ship-demo`,
`/qa` (đã sửa).

**Why this priority**: Đây là việc chiếm phần lớn thời gian của Merci (khoảng 60 commit trên 82). Mỗi lần
hiện phải nhắc lại thứ tự 3–6 script; làm sai thứ tự gây lỗi (thiếu key dịch, quên validate template,
baseline cũ).

**Independent Test**: Gửi một góp ý 3 mục cho Merci → kiểm có checklist, có ảnh trước/sau, demo đã cập nhật,
có commit, memory có quyết định mới; không cần bất kỳ skill nào khác của spec.

**Acceptance Scenarios**:

1. **Given** user gửi 3 góp ý, **When** chạy `/feedback-round`, **Then** Claude trả checklist 3 mục, sửa xong
   từng mục, kèm ảnh trước/sau desktop + mobile, và chỉ đưa lên demo khi user đã gõ hoặc memory cho phép đúng
   store đó.
2. **Given** một tính năng mới, **When** chạy `/theme-feature`, **Then** Claude hỏi đầu tiên "trong gói hay
   chỉ demo", và kết quả có đủ: setting, chữ ở mọi ngôn ngữ, test, mục docs, dòng trong danh sách tính năng,
   đánh dấu demo-only nếu chỉ demo.
3. **Given** góp ý về cùng một tương tác đã đổi ≥ 2 lần, **When** chạy `/feedback-round`, **Then** Claude đề
   xuất làm bản thử nhỏ để user duyệt trước khi làm hoàn chỉnh.

---

### User Story 2 - Đưa theme tới lúc nộp ThemeForest (Priority: P1)

User muốn đóng gói và nộp. Claude kiểm phạm vi gói (không lọt phần chỉ demo), kiểm bản quyền ảnh / font /
code nền, build gói, làm mới listing, đưa trang intro / docs lên site công khai, đi checklist nộp; khi bị
soft-reject thì xử lý từng ý. Skill dùng: `/preflight`, `/release-kit` (đã sửa), `/marketplace`.

**Why this priority**: Merci 1.0.0 đang dừng ở bước này. Các mục chặn (ảnh không rõ license, link 404,
`supportContact` còn TODO) hiện chỉ nằm rải rác trong UPLOAD-GUIDE và RELEASE checklist.

**Independent Test**: Chạy `/preflight all` trên Merci → nhận danh sách mục đạt / chưa đạt có đường dẫn file;
cố ý để lọt một file demo-only vào bản sao gói → `/preflight scope` phải bắt được.

**Acceptance Scenarios**:

1. **Given** gói có một file chỉ dành cho demo, **When** chạy `/preflight scope`, **Then** báo đúng file đó và
   `/release-kit` dừng lại.
2. **Given** một ảnh trên demo không có dòng trong danh sách nguồn ảnh, **When** chạy `/preflight license`,
   **Then** ảnh đó được liệt kê kèm trang demo nơi nó xuất hiện.
3. **Given** reviewer gửi soft-reject 4 ý, **When** chạy `/marketplace review-fix`, **Then** có checklist 4 ý,
   từng ý được sửa hoặc giải thích, và có bản nháp tin nhắn trả lời reviewer.
4. **Given** checklist nộp còn mục chưa đạt, **When** chạy `/marketplace submit`, **Then** Claude dừng và liệt
   kê mục chưa đạt, không đánh dấu "đã nộp".

---

### User Story 3 - Lên ý tưởng và research theme tiếp theo (Priority: P2)

User chưa có (hoặc mới có một phần) design cho theme mới. Claude chấm điểm ngách, quét thị trường, phân tích
demo đối thủ, gom tham khảo layout theo từng loại trang và phong cách, rồi đưa 2–3 concept để user chọn.
Với luồng R, Claude audit item cũ (demo, phản hồi người mua). Skill dùng: `/theme-idea`, `/research`.

**Why this priority**: Đây là nhu cầu user nêu rõ ("lên ý tưởng, research layout, nguồn phong phú") và quyết
định chất lượng của theme tiếp theo. Chưa có theme mới nào đang chờ, nên đứng sau P1.

**Independent Test**: Chạy `/theme-idea niches` → `/research market <ngách>` → `/research layout product` →
`/theme-idea concepts` → có thư mục research đủ file, user chọn được một concept mà không cần tạo project.

**Acceptance Scenarios**:

1. **Given** một ngách, **When** chạy `/research market`, **Then** có bảng ≥ 5 đối thủ (giá, lượt bán, đánh giá,
   số demo, tính năng, lời chê thường gặp) và mỗi dòng có link nguồn.
2. **Given** loại trang "product", **When** chạy `/research layout product`, **Then** có ≥ 10 tham khảo có link,
   rút ra pattern, và mỗi pattern có ghi "mình làm khác thế nào".
3. **Given** research đã đủ, **When** chạy `/theme-idea concepts`, **Then** có 2–3 concept theo mẫu concept card,
   mỗi concept nêu điểm khác so với các theme đã bán của iPhoenix; Claude dừng chờ user chọn.
4. **Given** bất kỳ lệnh research nào, **Then** không có ảnh, code hay chữ của bên thứ ba bị đưa vào theme,
   docs hay listing.

---

### User Story 4 - Tạo project theme mới theo 3 luồng (Priority: P2)

User đã chọn concept (hoặc item cần làm lại). Claude tạo project từ kho chung (kit + code nền), đổi tên, đặt
prefix, dọn dữ liệu cũ, tạo memory mới, chạy được bản xem trước, rồi chuyển sang phase intake. Khi project có
cải tiến đáng giữ, Claude đưa về kho chung. Skill dùng: `/new-theme`, `/factory-sync`.

**Why this priority**: Cần trước khi bắt đầu theme tiếp theo, nhưng phụ thuộc quyết định về code nền
(xem FR-020).

**Independent Test**: Chạy `/new-theme C` với tên thử → project mới chạy được bản xem trước, không còn tên /
ảnh / dữ liệu Merci, không còn phần chỉ demo; xoá project thử sau khi kiểm.

**Acceptance Scenarios**:

1. **Given** các thông tin bắt buộc, **When** chạy `/new-theme`, **Then** Claude hỏi tất cả trong một lần, tạo
   project, và báo kết quả kiểm tra (build, theme check, bản xem trước).
2. **Given** project mới tạo, **When** tìm tên theme nguồn, **Then** chỉ còn ở credit / license hợp lý.
3. **Given** project có skill mới, **When** chạy `/factory-sync kit`, **Then** Claude liệt kê khác biệt và chỉ
   chép những mục user đồng ý.

---

### User Story 5 - Sau khi bán: update, hỗ trợ, cài add-on cho khách (Priority: P3)

Claude ra bản update có ghi chú migration, trả lời câu hỏi người mua dựa trên demo và docs, và cài gói add-on
customize vào theme của khách. Skill dùng: `/release-kit` (bản update), `/buyer-support`, `/install-addon`,
`/addon` (đã sửa).

**Why this priority**: Chỉ cần sau khi item được duyệt và có người mua.

**Independent Test**: Cài một add-on vào một bản sao theme Merci sạch (theme thử, không phải theme của khách) →
add-on hoạt động, theme check sạch.

**Acceptance Scenarios**:

1. **Given** version 1.0.1, **When** chạy `/release-kit 1.0.1`, **Then** changelog có ở docs và listing, và có
   ghi chú cập nhật cho người mua cũ.
2. **Given** một câu hỏi người mua, **When** chạy `/buyer-support`, **Then** có bản nháp trả lời trỏ tới mục
   docs cụ thể, hoặc ghi lỗi vào backlog nếu tái hiện được.
3. **Given** theme của khách, **When** chạy `/install-addon`, **Then** Claude chỉ ghi lên theme đó sau khi user
   gõ lệnh, và có bước kiểm tra + bàn giao.

---

### User Story 6 - Làm tiếp giữa các máy / phiên (Priority: P3)

Cuối phiên, Claude cập nhật memory, rút gọn mục "Đang làm", phát hiện memory mâu thuẫn. Skill dùng:
`/handover` (đã sửa).

**Why this priority**: Đã có bản chạy được; chỉ cần sửa lỗi phình to / mâu thuẫn.

**Independent Test**: Chạy `/handover` trên Merci → mục "Đang làm" ≤ 6 dòng, mâu thuẫn "được push live /
không được push live" được báo ra.

**Acceptance Scenarios**:

1. **Given** hai memory trái nhau, **When** chạy `/handover`, **Then** Claude liệt kê cặp mâu thuẫn và hỏi giữ
   bên nào.

---

### Edge Cases

- Gõ `/ship-demo` khi memory không có quyền cho store đó → dừng, không ghi gì lên store.
- Gõ lệnh dựng / ship khi build hoặc theme check lỗi → dừng ở lỗi, không đưa lên demo.
- Trang đối thủ chặn bot hoặc bắt đăng nhập khi research → ghi "không truy cập được" kèm link, không né cơ
  chế chặn.
- Ảnh demo có nguồn nhưng license chỉ cho dùng cá nhân → `/preflight license` coi là không đạt.
- `/new-theme` vào thư mục đã có project → dừng, không ghi đè.
- Store demo gần giới hạn số theme → `/ship-demo` không tạo theme mới, chỉ dùng theme id trong memory.
- Đang dở một phase mà gọi skill của phase sau → cảnh báo cổng duyệt chưa qua, hỏi có làm tiếp không.
- Mạng / dịch vụ ngoài lỗi giữa chừng (import, deploy, upload) → báo phần đã xong và phần chưa, chạy lại được
  mà không nhân đôi dữ liệu.

## Requirements *(mandatory)*

### Functional Requirements

**Chung cho mọi skill**

- **FR-001**: Mỗi skill MUST công bố: đầu vào (tham số + file đọc), đầu ra (file / thay đổi / báo cáo), cổng
  duyệt nơi nó dừng, và có thao tác ghi ra ngoài hay không.
- **FR-002**: Skill có thao tác ghi lên store, lên site công khai, lên theme của khách, hay tạo / chép project
  MUST chỉ chạy khi user tự gõ lệnh (Claude không tự gọi): `/ship-demo`, `/new-theme`, `/factory-sync`,
  `/release-kit`, `/marketplace host|submit`, `/install-addon`.
- **FR-003**: Mọi skill MUST kết thúc bằng báo cáo ngắn: đã làm gì, kiểm tra thế nào, còn gì, cần user quyết gì
  (constitution, mục "Quy trình làm việc").
- **FR-004**: Skill thay đổi file MUST commit theo quy ước `[YYYY-MM-DD HH:MM] <mô tả>` sau khi kiểm tra đạt.
- **FR-005**: Skill MUST đọc store, theme id, quyền và lựa chọn của dự án từ memory, không ghi cứng tên theme
  hay store, để dùng được cho theme sau.

**Research & ý tưởng (US3)**

- **FR-010**: `/theme-idea niches` MUST trả bảng 8–12 ngách có điểm (nhu cầu, cạnh tranh, độ hợp) và lý do.
  `/theme-idea concepts` MUST trả 2–3 concept theo mẫu concept card và dừng chờ user chọn.
- **FR-011**: `/research` MUST hỗ trợ các chế độ `market`, `teardown <url>`, `layout <page>`, `style`,
  `remake <item>`. Mọi kết quả nằm trong một thư mục research của theme, và mỗi tham khảo có link nguồn.
- **FR-012**: `/research` MUST chỉ đọc nguồn ngoài; MUST NOT đưa nội dung bên thứ ba vào theme / docs / listing;
  MUST tôn trọng việc trang chặn bot hoặc bắt đăng nhập.
- **FR-013**: `/research remake` MUST liệt kê: trang và tính năng của bản cũ, phản hồi người mua (bình luận, đánh
  giá), điểm hiệu năng / truy cập, và khoảng trống so với đối thủ.

**Tạo project (US4)**

- **FR-020**: `/new-theme` MUST lấy code nền từ [NEEDS CLARIFICATION: nguồn code nền cho theme mới — Merci đã
  cắt phần demo (vẫn gốc Dawn), hay phải có lõi iPhoenix viết lại trước (NEW-THEME-PROCESS §1.1)?]
- **FR-021**: `/new-theme` MUST hỏi mọi thông tin trong một lần, MUST NOT ghi đè thư mục đã có, và MUST báo kết
  quả build + kiểm tra theme + bản xem trước.
- **FR-022**: `/new-theme` MUST tạo memory mới gồm: luồng N/C/R, option design, danh sách tính năng (gói / chỉ
  demo / bỏ), store và quyền.
- **FR-023**: `/factory-sync` MUST so khác biệt giữa project và kho chung, và chỉ chép mục user đồng ý. Kho
  chung đặt ở [NEEDS CLARIFICATION: vị trí kho chung (kit + code nền) và skill cấp user — thư mục
  `theme-factory/` riêng có repo git, hay giữ trong project Merci?]

**Dựng theme & vòng sửa (US1)**

- **FR-030**: `/theme-feature` MUST hỏi "trong gói hay chỉ demo" trước khi code, và tạo đủ: setting, chữ mọi
  ngôn ngữ, test, mục docs, dòng danh sách tính năng, đánh dấu demo-only nếu cần.
- **FR-031**: `/locale-keys` MUST thêm key vào mọi file ngôn ngữ, dịch các ngôn ngữ chính theo BRIEF, liệt kê
  key còn để tiếng Anh, và kiểm theme sau khi thêm.
- **FR-032**: `/demo-product` MUST cập nhật danh mục sản phẩm demo, xử lý ảnh theo chuẩn của theme, ghi nguồn
  ảnh, và chỉ nhập lên store khi quyền cho phép.
- **FR-033**: `/build-section --block` MUST tạo theme block dùng được trong các section nhận block, theo cùng
  quy ước schema / locale / review như section.
- **FR-034**: `/feedback-round` MUST tách góp ý thành checklist, kèm ảnh trước / sau desktop + mobile cho mỗi mục
  giao diện, và ghi quyết định mới vào memory.
- **FR-035**: `/ship-demo` MUST kiểm template, build, đưa lên đúng theme id trong memory, chạy kiểm tra nhanh
  desktop + mobile, rồi commit + push; dừng ở bước đầu tiên bị lỗi.
- **FR-036**: `/qa` MUST lấy đích kiểm tra từ memory, hỗ trợ `visual --update` (xem khác biệt trước khi chụp
  lại), `perf`, `a11y --deep`, và đánh giá theo ngưỡng: hiệu năng trung bình ≥ 60, truy cập trung bình ≥ 90 trên
  trang chủ / collection / sản phẩm, desktop + mobile.

**Đóng gói & nộp (US2)**

- **FR-040**: `/preflight scope` MUST phát hiện mọi file, setting, chữ, test thuộc phần chỉ demo còn trong gói.
  `/preflight license` MUST liệt kê mọi ảnh (demo, screenshot, banner, video), font, thư viện và code nền
  không có nguồn / license thương mại hợp lệ.
- **FR-041**: `/release-kit` MUST chạy `/preflight all` trước khi build và dừng nếu có mục không đạt; MUST dùng
  đúng đường dẫn thực tế của dự án; version > 1.0.0 MUST kèm ghi chú cập nhật cho người mua cũ.
- **FR-042**: `/marketplace refresh` MUST làm mới docs, ảnh chụp, banner, mô tả, video và tài liệu add-on từ demo
  hiện tại, và ẩn phần chỉ demo trong ảnh listing.
- **FR-043**: `/marketplace host` MUST đưa intro / docs / banner / docs add-on lên site công khai và kiểm không còn
  link hỏng, theo cách [NEEDS CLARIFICATION: site iphoenixthemes.com được cập nhật bằng cách nào — FTP/SFTP,
  bảng điều khiển hosting, git deploy, hay user tự upload (skill chỉ chuẩn bị + kiểm)?]
- **FR-044**: `/marketplace submit` MUST đi hết checklist nộp và chỉ ghi "đã nộp" vào memory khi mọi mục đạt.
  `/marketplace review-fix` MUST tách ý reviewer thành checklist và soạn tin nhắn trả lời.

**Sau bán & phiên (US5, US6)**

- **FR-050**: `/buyer-support` MUST tái hiện trên demo trước khi trả lời, trỏ mục docs cụ thể, và ghi lỗi tái
  hiện được vào backlog.
- **FR-051**: `/install-addon` MUST chỉ ghi lên theme khách được user chỉ định, có bước kiểm tra sau cài và ghi
  bàn giao.
- **FR-052**: `/addon` MUST có bước đóng gói add-on customize (gói cài đặt + tài liệu cài).
- **FR-053**: `/handover` MUST giữ mục "Đang làm" ≤ 6 dòng, chuyển chi tiết sang memory, và báo memory mâu thuẫn.
- **FR-054**: `/convert-section` MUST được nạp như một skill hợp lệ; `/review-section` MUST kiểm thêm "trùng
  motif với theme khác của iPhoenix" và "nhận theme block + app block".

### Key Entities

- **Skill**: một lệnh gõ tay; thuộc tính: tên, chế độ, đầu vào, đầu ra, cổng duyệt, có ghi ra ngoài hay không,
  ưu tiên, user story phục vụ.
- **Luồng (Track)**: N / C / R; quyết định phase thêm (research, core, audit, migration) và nguồn code.
- **Gói research**: thư mục của một theme gồm ngách, thị trường, teardown, pattern theo loại trang, phong cách,
  concept; mỗi mục có nguồn.
- **Concept card**: tên, ngách, người mua, cảm giác, palette, font, section / tương tác chữ ký, tính năng thay
  app, điểm khác các theme đã bán, rủi ro.
- **Danh sách tính năng**: mỗi tính năng có trạng thái gói / chỉ demo / bỏ; quyết định nội dung gói, docs,
  listing.
- **Kho chung**: kit (skill, agent, phase, template) + code nền có version; nhận cập nhật qua `/factory-sync`.
- **Bản ghi memory**: store, theme id, quyền, quyết định của user, trạng thái phase.
- **Gói phát hành**: file tải về + listing + trang công khai; chỉ ra ngoài khi preflight đạt.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Số lệnh user cần nhớ giảm từ 37 (đề xuất gốc) xuống ≤ 20, và mỗi lệnh dùng được cho mọi theme
  mà không sửa nội dung skill.
- **SC-002**: Một vòng góp ý 3–5 mục đi từ lúc user gửi tới lúc demo được cập nhật kèm ảnh trước/sau mà user
  không phải nhắc thứ tự bước nào (0 lần nhắc).
- **SC-003**: 0 lần có thao tác ghi lên store, site công khai hay theme khách mà user không tự gõ lệnh.
- **SC-004**: Trong thử nghiệm gài lỗi, preflight bắt 100% phần chỉ demo và ảnh thiếu license được gài vào
  bản sao gói.
- **SC-005**: Gói research một ngách hoàn thành trong 1 phiên làm việc, có ≥ 5 đối thủ và ≥ 10 tham khảo cho
  mỗi loại trang chính (home, collection, product, cart), 100% có link nguồn.
- **SC-006**: Từ lúc gõ `/new-theme` tới bản xem trước chạy được: user chỉ trả lời một lượt câu hỏi, tổng
  thời gian chú ý của user ≤ 15 phút.
- **SC-007**: Sau `/handover`, người mở phiên mới (máy khác) làm tiếp được mà không hỏi lại thông tin đã ghi
  (0 câu hỏi lặp về store, theme id, quyền, phase).
- **SC-008**: Theme nộp sau khi có bộ skill không bị soft-reject vì lý do đã có trong checklist preflight /
  submit.

## Assumptions

- Chỉ một người dùng (chủ iPhoenix Themes); không có phân quyền nhiều người.
- Skill viết bằng tiếng Việt như các command hiện có; nội dung cho người mua (docs, listing) bằng tiếng Anh.
- Hạ tầng đang có được dùng lại: script build / release / docs / chụp ảnh / quay video / nhập demo của Merci,
  12 agent và 10 command hiện có, bộ test tự động.
- Chỉ dùng plugin chính thức (Shopify AI Toolkit, frontend-design) nếu user đồng ý cài; skill vẫn chạy được khi
  chưa cài plugin cộng đồng nào.
- `/style-palette` bị bỏ khỏi phạm vi; thêm palette làm tay.
- Quyết định pháp lý về code nền (NEW-THEME-PROCESS §1.1) do user đưa ra; spec chỉ quy định skill phải tôn
  trọng quyết định đó (FR-020).
- Kênh hỗ trợ người mua là bình luận ThemeForest + email hỗ trợ; `/buyer-support` chỉ soạn nháp, user tự gửi.
- Ngoài phạm vi: tự động gửi tin nhắn cho người mua / reviewer, tự động nộp form ThemeForest, app Shopify riêng.
