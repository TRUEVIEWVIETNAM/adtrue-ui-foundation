---
"@adtrue/css": patch
"@adtrue/js": patch
---

Sửa ba lỗi từ góp ý AdTRUE Cloud (mục 93, 96, 100).

**Thay đổi giao diện**

- Preset `at-preset--tiles`: ô tối thiểu 120px thay cho 140px, nên trên điện thoại 375px vẫn có hai cột.
- Bảng: hai góc dưới bo theo góc bảng (ô đầu và ô cuối của dòng hiện cuối cùng, kể cả khi sau nó có dòng ẩn). Dòng này không còn đường kẻ dưới chồng lên viền bảng khi dòng chi tiết cuối đang đóng. Bảng trong `at-card--flush` và bảng xếp thẻ trên điện thoại giữ nguyên.

**JS (`@adtrue/js`)**

- Inline edit: trình đọc màn hình nghe "Đã lưu" trên trang tiếng Việt và "Saved" trên trang ngôn ngữ khác, theo `lang` gần nhất. Trước đây luôn là "Đã lưu".
