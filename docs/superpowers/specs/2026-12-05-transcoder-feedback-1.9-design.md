# Bản 1.10.0: góp ý Transcoder về 1.9.0 (thiết kế ngắn)

Ngày: 2026-12-05. Trạng thái: đã duyệt trong hội thoại ("Duyệt").
Nguồn: `dooh-transcoder/docs/reports/2026-12-05-adtrue-ui-1.9.0-feedback.md`.

## Vì sao

Transcoder dùng sai component ở ba chỗ. Docs đã hướng dẫn đúng, nhưng `adtrue-ui check` báo 0 lỗi, 0 cảnh báo, và hệ thống thiếu một mẫu, nên mỗi sản phẩm tự ghép theo kiểu riêng.

1. Bộ lọc dùng `<input class="at-input" type="date">` trơn. Trình duyệt tự vẽ ô, lệch kiểu với các ô chọn bên cạnh.
2. Page header có 5 nút outline ngang hàng, trong đó có ba thao tác nguy hiểm. Việc này trái `patterns/detail.md` (thao tác gom vào menu "Thao tác") và `foundations/principles.md` (mỗi khu vực chỉ có một nút chính).
3. Chưa có chỗ đặt nút **trong** ô nhập. Vì vậy con mắt và nút Copy của stream key nằm rời ngoài ô.

## Mục tiêu

### 1. Luật `AT-DATE-01` (warn)

`input[type=date]`, `input[type=datetime-local]` (và `type=month`, `type=time`) không nằm trong `.at-datepicker`, `.at-daterange`, `.at-datetimepicker`, `.at-monthpicker` hay `.at-timepicker` thì bị báo. Lời nhắn gợi ý component tương ứng:

| Kiểu ô | Gợi ý |
|---|---|
| date | Date picker; khi lọc theo khoảng thì Date range picker |
| datetime-local | Date time picker |
| month | Month picker |
| time | Time picker |

- Luật chạy trong `checkStructure` (DOM, như AT-ARIA-01) và bỏ qua thẻ do template sinh ra.
- Luật kiểm cả partial, không chỉ file `.html` đầy đủ: ô trơn sai ở bất cứ đâu.

### 2. Luật `AT-ACTIONS-01` (warn)

Trong `.at-page-header__actions` hoặc `.at-card__actions`, chỉ đếm các con trực tiếp (kể cả con trong một `at-stack` hay `at-button-group` bọc ngoài):

- từ 3 `.at-btn` trở lên thì báo: "gom thao tác phụ vào `at-menu` "Thao tác"";
- từ 2 `.at-btn--filled` trở lên thì báo: "mỗi khu vực một nút chính".

Ngoài ra:
- Nút nằm trong `at-menu__content` không bị đếm.
- `at-icon-btn` không bị đếm.
- Hai luật ghi thêm vào `rules.ts`, có `bad` và `good`, nên `ai/` tự sinh docs cho chúng.

### 3. Khe nút trong ô: `at-input__actions` + `at-input__action` (cách A, đã chọn)

**Markup:**

```html
<div class="at-input__wrap">
  <input class="at-input at-input--mono" id="key" type="password" readonly value="…" aria-label="Stream key">
  <div class="at-input__actions">
    <button class="at-input__action" type="button" data-at-reveal="key" aria-label="Hiện stream key"><svg class="at-icon">…eye…</svg></button>
    <button class="at-input__action" type="button" data-at-copy="key" aria-label="Chép stream key"><svg class="at-icon">…copy…</svg></button>
  </div>
</div>
```

**CSS:**
- `at-input__actions` đặt tuyệt đối, cách mép phải `space-1`, xếp ngang, khoảng cách `space-1`.
- `at-input__action` có kiểu giống `at-password-input__toggle`:
  - vuông `size-control-xs`, bo `radius-sm`;
  - chữ muted, nền trong suốt; hover nền `surface-hover`;
  - focus 3:1.
- Ô tự chừa chỗ bên phải theo số nút, bằng `.at-input__wrap:has(> .at-input__actions)` cộng biến số nút. Không cần thêm modifier.
- `at-input--mono` dùng chữ mono cho key và URL. Nếu đã có class tương đương thì dùng lại.

**JS:**
- `data-at-copy`: khi nguồn là `input` hoặc `textarea` thì đọc `.value`, không đọc `textContent`. Đây là lỗi có sẵn: hiện nút chép trỏ vào một ô sẽ chép chuỗi rỗng.
- Behavior mới `data-at-reveal="<id>"`:
  - đổi `type` giữa `password` và `text`;
  - `aria-pressed` và icon theo trạng thái, eye / eye-off như password input;
  - nhãn giữ cố định.
- React: `Input` nhận `actions` (node). Khi có `actions`, Input render wrap và khe nút.

**Checker và docs:**
- `input/meta.ts` thêm `actions` và `action` vào `freeElements` (hoặc khai báo cha), và yêu cầu ARIA: `at-input__action` phải có `aria-label`.
- Trang Input có ví dụ "Giá trị chép nhiều lần": URL RTMP (chỉ nút chép), stream key (con mắt + nút chép).
- `password-input.md` thêm một dòng: giá trị lâu dài, chỉ đọc, cần chép thì dùng `at-input__actions`; key hiện một lần vẫn dùng code block.

### 4. Bảng cuộn ngang không làm tràn trang (bổ sung theo mục 4 của báo cáo)

`.at-sr-only` dùng `position: absolute`. Trong `.at-table-wrap` cuộn ngang, khối chứa của nó là một phần tử nằm ngoài khung cuộn, nên khung không cắt được nó và cả trang có thanh cuộn ngang. Cách sửa: thêm `position: relative` vào `.at-table-wrap`. Phải kiểm ở cả hai kiểu cuộn của hệ thống (`at-table--no-stack`, `at-table--sticky-first-col`) và ở kiểu cuộn do sản phẩm tự đặt `overflow-x: auto`.

## Không làm

- Không bỏ, không đổi `at-password-input`: vẫn là mẫu cho ô nhập mật khẩu.
- Không làm component `at-copy-field` riêng (cách B).
- Không tự sửa markup của sản phẩm. Checker chỉ cảnh báo.

## Ràng buộc

- Bản minor 1.10.0: hai rule ID mới, element mới, behavior mới. Không đổi tên hay bỏ gì.
- Nút trong ô đạt WCAG AA: icon 3:1, focus 3:1.
- TDD. `pnpm check` xanh. Chạy `pnpm ai`. Ghi CHANGELOG.

## Các cách đã cân nhắc

- **Mục 3:**
  - A, khe nút chung trong `at-input__wrap`: đã chọn, dùng được cho chép, hiện / ẩn và sau này cả nút xoá.
  - B, component `at-copy-field`: không chọn. Cách này cố định markup hơn, nhưng chỉ dùng được cho giá trị chỉ đọc.
- **Mục 1 và 2:** chỉ có một cách hợp lý, là luật DOM trong `checkStructure`. Cách regex trên chuỗi không biết thẻ nằm trong component nào.

## Để người làm tự quyết

- Cách đếm số nút trong CSS (biến hay `:has` theo số con).
- Tên chính xác của lời nhắn và ID luật, nếu trùng quy ước đặt tên hiện có.
- Các docs example hiện có vi phạm luật mới thì sửa ví dụ, không nới luật. Riêng ví dụ cố ý minh hoạ sai thì để nguyên.
