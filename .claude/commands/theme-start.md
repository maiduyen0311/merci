---
description: Bắt đầu theme mới — đọc CLAUDE.md, brief, playbook; xác định Option A/B; chạy phase 00 (Intake) và dừng chờ duyệt.
---

1. Đọc `CLAUDE.md`, `.claude/memory/MEMORY.md` (+ file liên quan), `.claude/playbook/README.md`, `.claude/playbook/MASTER-PROMPT.md` (phần "Cách làm việc" là luật cho cả dự án).
2. Nếu `design/BRIEF.md` đã có → tóm tắt, hỏi user còn gì thay đổi. Nếu chưa → hỏi user các ô `{{...}}` còn thiếu trong MASTER-PROMPT (tên, slug, prefix, ngách, thị trường, demo, store, repo, giá, item cũ) — gom trong 1 lần hỏi.
3. Theme nền = **Merci** (`D:\Duyen_Project\shopify\merci`), không phải Top Market / Occasion (còn code Dawn — `playbook/README.md` §4 mục 8). Nếu project này được clone từ theme khác → báo user trước khi làm tiếp. Chạy `npm run check:dawn` một lần để xác nhận nền sạch.
4. Chạy `.claude/playbook/phases/00-intake.md`.
5. Ghi option A/B + quyết định vào `.claude/memory/` và dòng "Phase hiện tại" trong CLAUDE.md.
6. Dừng ở cổng duyệt của phase 00.
