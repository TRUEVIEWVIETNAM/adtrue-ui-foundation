# F4 + F5 từ feedback Hub: icon chỉ của hệ thống, bảng cột đầu cố định, thẻ chọn (1.4.0)

| Mục | Giá trị |
|---|---|
| Trạng thái | Đã duyệt (2026-12-03) |
| Nguồn | `ATT-MCP/docs/feedback/2026-12-03-adtrue-ui-foundation-tu-hub.md` (F4, F5) |
| Phát hành | **1.4.0**. Bỏ icon là thay đổi phá vỡ, chính sách phiên bản chỉ cho bỏ tên ở bản major; anh quyết làm ngoại lệ vì chưa dự án nào tích hợp (2026-12-03). CHANGELOG ghi rõ ngoại lệ này |

## Vì sao

- **F4.** Hub cần icon mà sprite không có (`key`, `lock`, `shield`, `refresh`…). Tabler có đủ (4.964 icon outline), nhưng sprite của foundation là thứ mọi trang đều tải, nên nhồi thêm icon cho từng sản phẩm thì sprite phình mà mỗi sản phẩm chỉ dùng một phần. Quyết định: foundation chỉ quy định **icon là Tabler Icons**. Sprite chỉ giữ icon mà chính hệ thống dùng; sản phẩm cần icon khác thì tự cài Tabler.
- **F5.** Hub có bảng vai trò × quyền rộng: cột tên quyền phải đứng yên khi cuộn ngang. Chọn vai trò khách cần thẻ chọn có tiêu đề và mô tả (như Mantine `Radio.Card`).

## Mục tiêu

**F4: sprite chỉ còn icon của hệ thống**
- Sprite (`packages/icons/icons.json`) chỉ chứa icon mà hệ thống dùng: code `@adtrue/react` và `adtrue.js`, CSS component, ví dụ component, màn demo (`apps/demo-html`, `apps/demo-next`), trang guide (`guides/`), docs. Bỏ các icon không chỗ nào dùng (khoảng 15: `affiliate`, `network`, `apps`, `mail`, `logout`, `moon`, `sun`, `world`, `photo`, `arrow-down`, `clock`, `minus`, `keyboard`, `loader-2`, `tag`; danh sách chính xác do test quét quyết định).
- Một test quét toàn repo giữ sprite **đúng bằng** tập icon được dùng: thừa hay thiếu đều đỏ.
- AT-ICON-01, `rules.md`, trang Foundations Icons và các recipe ghi rõ:
  - Icon là Tabler Icons outline (stroke 1.5), không dùng bộ icon khác, không tải từ CDN.
  - Tên có trong sprite thì dùng `#at-icon-<tên>`.
  - Icon khác: dự án tự cài Tabler. Next.js dùng `@tabler/icons-react` (bundler chỉ giữ icon được import), thêm `className="at-icon"`, `stroke={1.5}`, cỡ 16/20/24. Dự án render phía server cài `@tabler/icons` lúc phát triển, chép SVG cần dùng vào thư mục tĩnh hoặc gộp thành sprite riêng với tiền tố `#app-icon-*`, markup `<svg class="at-icon" … aria-hidden="true">`.
- Checker: tên `#at-icon-*` không có trong sprite vẫn là lỗi AT-ICON-01. Với các tên vừa bỏ ở 1.4, thông báo nói rõ tên đó đã bị bỏ và chỉ cách cài Tabler. Icon dự án tự cài (tiền tố khác) không bị kiểm.
- React `IconName` thu lại theo sprite mới.
- CHANGELOG 1.4.0 có mục **Breaking (ngoại lệ, chưa dự án nào tích hợp)** liệt kê đúng các icon bị bỏ và cách thay.

**F5: `at-table--sticky-first-col`**
- Modifier của `at-table`: cột đầu đứng yên khi bảng cuộn ngang trong `at-table-wrap`; nền bề mặt và viền phải để tách với phần đang cuộn.
- Bảng có cột checkbox chọn hàng: cả cột checkbox và cột đầu tiên sau nó cùng đứng yên.
- Dùng cùng `at-table--sticky-header` được; ô góc nằm trên cả hai.
- Trên điện thoại bảng thành dạng thẻ (`data-label`): không còn sticky.
- React: prop `stickyFirstCol` trên `Table` / `DataTable` (theo cách các modifier khác đang được đưa sang React).

**F5: `at-radio-card` và `at-checkbox-card`**
- Hai component theo Mantine `Radio.Card` và `Checkbox.Card`; dùng chung cách vẽ.
- Một `<label>` bọc input gốc, tiêu đề và mô tả. Khi được chọn: viền `--at-color-primary`, nền `--at-color-primary-light`, bằng `:has(:checked)`; không JavaScript.
- Vòng focus khi dùng bàn phím (`:has(:focus-visible)`), trạng thái disabled, đạt AA.
- Ghép nhóm bằng `fieldset` (`at-fieldset`) với `at-stack`.
- React: `RadioCard`, `CheckboxCard`.
- Có ví dụ basic, states, longtext; trang docs; nhắc trong guide Forms (khi lựa chọn cần mô tả thì dùng thẻ chọn).

## Ngoài phạm vi

- Sinh sprite riêng cho từng dự án, đóng gói toàn bộ Tabler, hay sprite thứ hai.
- F6 (recipe Tailwind / TailAdmin).

## Các cách đã cân nhắc

- **Icon:** (A) thêm đúng icon thiếu vào sprite chung; (B) đóng gói toàn bộ Tabler (~1,6 MB); (C) hai sprite; (D) mỗi dự án tự sinh sprite từ icon nó dùng; (E) mỗi icon một file. **Chọn:** foundation chỉ giữ icon của hệ thống, dự án tự cài Tabler (anh quyết, 2026-12-03). Bỏ icon thừa ngay, không qua giai đoạn cảnh báo, và phát hành ở 1.4.0 chứ không lên 2.0 vì chưa dự án nào tích hợp (anh quyết).
- **Thẻ chọn:** một component chung cho radio và checkbox, hay hai. **Chọn hai** (theo Mantine, repo gắn mỗi component với một trang Mantine).

## Để lại cho người làm

- Cách tính "icon hệ thống dùng" trong test (quét regex `#at-icon-…`, `name="…"`, chuỗi icon trong `packages/js` và `packages/react`), miễn là test bắt được cả icon truyền qua biến (ví dụ bảng `status → icon`).
- Dấu hiệu nhận cột checkbox trong bảng (class hiện có của ô chọn hàng) và bề rộng cột đó.
- Có hiện chấm radio / ô checkbox bên trong thẻ hay chỉ dựa vào viền và nền (theo Mantine, có hiện).
