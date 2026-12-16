---
"@adtrue/css": minor
"@adtrue/tokens": minor
"@adtrue/lint": minor
---

Khung state (bước 1 của lộ trình làm giàu design system, spec `2026-12-16-state-framework-design.md`). Không đổi CSS component nào, không có breaking change.

- Bộ state chuẩn gồm 13 state, mỗi state có một cách viết HTML cố định:
  - điều khiển: `disabled`, `readonly`, `loading`, `selected`, `indeterminate`, `expanded`;
  - kiểm tra giá trị: `invalid`, `warning`, `success` (hai state cuối dùng thuộc tính mới `data-validation`);
  - dữ liệu: `empty`, `skeleton`, `error`, `overflow`.

  Mỗi state khai báo trong registry có `id` chuẩn. Nhóm component có state bắt buộc; từng component có thể thêm state bắt buộc (`requiredStates`) hoặc được miễn kèm lý do (`stateExemptions`).
- Test độ phủ trong `pnpm check`. Các chỗ còn hở được ghi trong `state-debt.json` (50 component, 124 mục, phần lớn là `readonly`, `disabled`, `invalid` của nhóm input). Danh sách này chỉ được co lại; bước 2 sẽ bổ sung dần.
- Token mới `--at-color-bg-readonly` (sáng `#f6f8fb`, tối `#161b28`), dành cho ô chỉ đọc ở bước 2.
- Quy tắc lint `AT-STATE-01`: class trạng thái tự chế như `at-input--error`, `at-btn--disabled` báo lỗi và chỉ ra thuộc tính cần dùng thay.
- Docs: trang mới **States** (Foundations, ngay sau Typography) có lưới component × state. Mục States trên trang từng component hiện tên state chuẩn và các state còn thiếu.
- `ai/foundations/states.md`; `ai/components/<name>.md` có thêm dòng "Missing states"; `ai/components.json` có thêm trường `missingStates`.
