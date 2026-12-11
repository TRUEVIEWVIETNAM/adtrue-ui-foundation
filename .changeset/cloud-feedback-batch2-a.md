---
"@adtrue/tokens": minor
"@adtrue/css": minor
"@adtrue/react": minor
---

Góp ý migrate AdTRUE Cloud, đợt 2 (nhóm A): component và recipe Drupal 7.

- **Token:** `--at-color-chart-1-on` … `--at-color-chart-8-on`, màu chữ trên nền màu chuỗi biểu đồ (đạt 4.5:1 ở cả hai chế độ).
- **Tabs:**
  - nút lọc `aria-pressed="true"` trong `at-tabs__list[role=group]` được tô như tab đang chọn;
  - `at-tabs--flush` (React `flush`) bỏ khoảng cách dưới danh sách tab, để tabs đứng cùng hàng với field;
  - ví dụ "Tabs in a toolbar".
- **Chip:** `at-chip__label` dùng được trên `<button aria-pressed>` và `<a aria-current="page">` (React `ChipButton`, `ChipLink`); ví dụ "Filter buttons".
- **Segmented:** `nav.at-segmented` gồm các link `aria-current="page"` để đổi view qua URL (React: mọi option có `href`); ví dụ "View links".
- **Chế độ tương phản cao (`forced-colors`):** mục đang chọn của segmented có outline; tab, chip và segmented khi được focus có outline `Highlight` dày 3px, khác outline của mục đang chọn.
- **Link trên nền tối:** link không mang class `at-` (kể cả link chỉ có class của host) trong `at-sidebar`, `at-alert--filled` và `at-auth__brand` lấy màu chữ của vùng đó, có gạch chân (trước đây dùng màu link token, không đạt 4.5:1).
- **Grid:** `at-grid--main-aside` và `at-grid--aside-main` (2 : 1 từ 1024px; React `layout`).
- **Select trong hàng lọc:** field có select trong `at-stack--row` rộng tối đa 16rem.
- **Component mới `at-skip-link`** (React `SkipLink`): ẩn tới khi được focus. `AppShell` của React tự in skip link tới `#content` (`skipLink`, `mainId`).
- **Progress:** `at-progress--success | --warning | --danger | --info` (React `color`).
- **List:** `a.at-list__body` làm cả dòng thành link (hover, focus ring trên dòng; React `ListBodyLink`), hover không che màu của dòng đang chọn; ví dụ "Linked rows".
- **Component mới `at-form-actions`** (React `FormActions`): hàng nút cuối form, căn phải; `at-form-actions--sticky` dính đáy màn hình hoặc đáy `at-shell__main`.
- **Recipe Drupal 7:**
  - `page.tpl.php` có skip link và bọc breadcrumb / messages / page header / tabs trong `at-stack`;
  - nút FAPI in `<button type="submit" name value>` với `at-btn__label`; `#adtrue_icon` thêm icon;
  - local action đầu tiên của trang (`ADTRUE_THEME_preprocess_page()` đánh dấu `#adtrue_primary`) là nút `at-btn--filled`, các action sau và action do block in ra là `at-page-header__link`; "đầu tiên" tính theo `#weight` như `drupal_render()`; `#adtrue_secondary` giữ action đầu là link chữ;
  - `migrate-from-tabler-bootstrap.md` có mục "5. Remove Tabler" (nạp `adtrue-reset.css`, `adtrue-scheme.js`).
- **Thay đổi giao diện:**
  - link trong `.at-root` chỉ mang class của host (`active` của Drupal, `format-link`…) giờ dùng màu `--at-color-link` như link không class; link mang class `at-` giữ màu riêng;
  - local action đầu tiên của recipe Drupal thành nút filled;
  - nút của recipe Drupal là `<button>` thay vì `<input>`: CSS hay JS của dự án nhắm `input[type=submit]` cần đổi;
  - `AppShell` của React có thêm skip link (ẩn tới khi focus); tắt bằng `skipLink={false}`.
