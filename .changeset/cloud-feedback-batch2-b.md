---
"@adtrue/lint": minor
---

Góp ý migrate AdTRUE Cloud, đợt 2 (nhóm B): checker.

- **Icon Material:** `--migrate` báo phần tử có class `material-symbols-*` / `material-icons*` (HTML, template PHP, chuỗi HTML trong `.js`) và gợi ý tên Tabler của icon (`edit` → `pencil`); tên lạ hoặc nội dung PHP nhận gợi ý chung. `migrate-map.json` có thêm 203 tên Material (`source: "material"`) và 120 tên Font Awesome 4; `fa-tags` → `tags`. Tên Material không bao giờ được dùng để tra class.
- **Thư viện vendor:** file `.css` / `.js` có `/*!`, `@license` hoặc `@preserve` trong 1 KB đầu được bỏ qua (trừ khi truyền thẳng); cuối kết quả in "skipped N vendor file(s) (license header)".
- **Bỏ qua một dòng:** comment `adtrue-ui-ignore-next-line [RULE-ID …]` (mọi dạng comment) bỏ finding ở dòng kế tiếp; không ghi rule thì bỏ mọi rule. Rule mới `AT-IGNORE-01` (cảnh báo) cho rule ID không tồn tại.
- **Code của theme cũ:** comment `adtrue-ui: legacy-theme` trong 20 dòng đầu, hoặc glob dưới `[legacy]` trong `.adtrue-uiignore`: `--migrate` đếm riêng ("legacy theme: N files, M findings", không tính lỗi, không vào tỉ lệ sạch; JSON có `progress.legacyTheme`), `check` bỏ qua.
- **Biến `--adtrue-*`:** `--adtrue-cyan` → `--at-color-chart-3`, `--adtrue-orange` → `--at-color-chart-5`, `--adtrue-pink` → `--at-color-chart-6`, `--adtrue-flat-fill` → `--at-color-surface-subtle`, `--adtrue-flat-fill-hover` → `--at-color-surface-hover`, `--adtrue-flat-shadow` → `--at-shadow-xs`.
- **Thay đổi kết quả:** dự án dùng Material hoặc có thư viện vendor trong thư mục riêng sẽ thấy số finding đổi (thêm finding Material, bớt finding vendor).
