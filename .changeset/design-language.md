---
"@adtrue/css": minor
"@adtrue/js": minor
"@adtrue/tokens": minor
"@adtrue/icons": minor
"@adtrue/react": minor
"@adtrue/lint": minor
---

Design language (ghi vào CHANGELOG.md khi phát hành):

- **Docs có tầng design language:** Foundations thêm Principles (mở đầu), Layout, Responsive, Content; mục mới UI patterns (Navigation, Forms, Data tables & lists, Loading, Saving, Empty states, Notification messaging, Degraded experiences, Progressive disclosure, Data visualization) và Scenarios (Create, Edit, Delete, Filter, Search, View, Sign in & authorize). Mỗi trang có lý do của từng quy tắc, ví dụ Nên / Không nên bằng HTML sống và cách mở rộng khi foundation chưa có sẵn. Trang component có dòng "Dùng trong" trỏ tới các trang này.
- **Component mới `at-bottom-nav`** (React `BottomNav`, `BottomNavItem`): thanh tab dưới đáy cho điện thoại, tối đa 5 mục, ẩn từ 768px; app shell thêm `at-shell--bottom-nav` (React `<AppShell bottomNav>`).
- **`ai/`** thêm `foundations/`, `ui-patterns/`, `scenarios/` (sinh từ cùng nguồn `guides/`); `llms.txt`, `decision-tree.md` và bộ khởi động cho AI trỏ tới Principles khi gặp màn hình foundation chưa có.
- **Thay đổi giao diện:** không có (chỉ thêm).
