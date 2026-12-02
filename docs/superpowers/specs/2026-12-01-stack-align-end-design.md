# Stack căn đáy cho thanh lọc (design ngắn)

Ngày: 2026-12-01. Quy mô: thay đổi nhỏ.

## Vấn đề và lý do

Trên trang danh sách, ô tìm kiếm (không có nhãn hiện) lệch lên khoảng 4–5px so với `Trạng thái` / `Nhóm` (có nhãn). Nguyên nhân:

- `.at-stack--row` luôn `align-items: center`, chưa có cách căn đáy.
- `.at-field` có `margin: 0 0 var(--at-space-4)`, làm khối field cao thêm 16px ở dưới.

Ô không nhãn đặt cạnh `at-field` trong hàng ngang thì lệch. Đây là lỗ hổng của system nên sửa ở system, không chỉ ở ví dụ.

## Mục tiêu

- Có cách căn các control trong hàng theo cạnh dưới: ô không nhãn thẳng hàng với ô có nhãn.
- Trong hàng ngang, `at-field` không còn margin dưới (khoảng cách do `gap` lo).
- Ví dụ trang danh sách (HTML, Next, pattern `ai/`) dùng cách mới và thẳng hàng.

Không làm: component `FilterBar` riêng; đổi mặc định `center` của hàng ngang (giữ nguyên để không vỡ hàng nút, badge…).

## Các cách đã cân nhắc

- **A (đã chọn):** thêm modifier `at-stack--align-end` + React `align="end"`; `.at-stack--row > .at-field { margin-block-end: 0 }`. Sửa tận gốc, nhẹ.
- B: chỉ thêm nhãn hiện cho Search trong ví dụ. Người dùng system vẫn gặp lại lỗi.
- C: component `FilterBar`. Nặng hơn A mà không thêm gì đáng kể.

## Thiết kế

- CSS `packages/css/src/components/stack/stack.css`:
  - `.at-stack--align-end { align-items: flex-end; }`
  - `.at-stack--row > .at-field { margin-block-end: 0; }`
- `meta.ts` của stack: thêm modifier `align-end`; thêm ví dụ (hoặc mở rộng `states.html`) thể hiện thanh lọc: search không nhãn + select có nhãn, căn đáy.
- React `Stack`: `align?: "center" | "end"`, `end` → `at-stack--align-end`. Thêm ví dụ React tương ứng.
- Cập nhật `apps/demo-html/screens/list.html`, `apps/demo-next/app/screens/list/page.tsx`, template `tools/ai-gen/templates/patterns/list.md` (dòng mô tả + skeleton) dùng `at-stack--align-end`; lời giải eval `evals/drupal7-list` cũng thêm modifier cho nhất quán.
- Chạy `pnpm ai` để sinh lại `ai/`.

## Kiểm thử

- Test React: `align="end"` ra class `at-stack--align-end`.
- Test trình duyệt (Playwright, cạnh các test hiện có): trong hàng `at-stack--row at-stack--align-end` có search + `at-field` chứa select, cạnh dưới của ô search và ô select bằng nhau (sai lệch ≤ 1px); `at-field` trong hàng ngang có `margin-bottom: 0`.
- `pnpm check` xanh.

## Để người làm tự quyết

- Ví dụ mới là file riêng hay gộp vào `states.html`.
- Vị trí test trình duyệt cụ thể trong `tests/`.
