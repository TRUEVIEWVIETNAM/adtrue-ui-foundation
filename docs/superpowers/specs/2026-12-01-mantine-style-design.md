# Phong cách Mantine, Tabler Icons và 19 component mới

Ngày: 2026-12-01. Cỡ việc: một dự án (đổi toàn bộ giao diện trước bản 1.0).
Thay cho bản `2026-12-01-tabler-sizing-icons-design.md`: bản đó chỉ đổi kích thước theo Tabler và đã bị thay hướng; phần icon của nó được giữ lại ở đây.
Spec gốc: `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md` (gọi tắt là spec gốc).

## Vì sao làm

PO so AdTRUE UI với các thư viện khác và thấy component "hơi nhỏ", nhìn chưa hiện đại. PO chọn lấy cảm hứng từ **Mantine UI** (https://mantine.dev):
- bo góc mềm, khoảng cách thoáng, nhìn hiện đại;
- component có kiểu dáng như Mantine;
- bổ sung component;
- **vẫn giữ màu của AdTRUE**;
- đổi bộ icon sang **Tabler Icons**.

Phong cách mới **thay thẳng** vào hệ thống hiện tại, không giữ song song bản cũ (PO, 01/12/2026). Docs và `ai/` ghi rõ phong cách tham khảo từ Mantine.

## Mục tiêu, ngoài phạm vi, điều cấm

**Mục tiêu**
- Mọi component hiện có (71, gồm Agent kit) được vẽ lại theo phong cách Mantine: kích thước, bo góc, khoảng cách, biến thể màu, bóng.
- Thêm 19 component (nhóm A, PO chọn): NumberInput, PasswordInput, PinInput, TagsInput, Autocomplete, Chip, RangeSlider, DateTimePicker, MonthPicker, Fieldset, Accordion, Indicator, ThemeIcon, RingProgress, Kbd, Spoiler, HoverCard, LoadingOverlay, Notification.
- Icon: Tabler Icons (outline), dùng **tên của Tabler**.
- Vẫn giữ mọi cam kết của thư viện: chạy không cần JavaScript, HTML và React ra cùng DOM và pixel, WCAG 2.1 AA, sáng / tối, mobile trước, không tải tài nguyên ngoài, `ai/` sinh tự động và đủ cho AI làm đúng (eval qua).

**Ngoài phạm vi**
- Không dùng thư viện Mantine, không chép mã nguồn Mantine. Chỉ lấy cảm hứng về kích thước, tỉ lệ, cách trình bày; tên class vẫn là `at-*` như hiện nay.
- Không đổi bảng màu AdTRUE: primary `#5b3cc4`, navy sidebar `#1b1440`, nền ~`#fafafa`, bề mặt `#fff`, viền ~`#e4e4e7`, các màu trạng thái hiện có.
- Không thêm nhóm B: Rating, ColorPicker / ColorInput, Carousel, trình soạn thảo rich text, Blockquote, Highlight, ScrollArea, Affix.
- Không giữ phong cách cũ làm chế độ phụ.

**Điều cấm** (vi phạm thì coi như hỏng)
- Gradient ngoài logo (Mantine có biến thể gradient; không làm).
- Cặp chữ / nền không đạt AA, kể cả biến thể nền nhạt.
- Để sót tên icon cũ (Material) ở bất kỳ đâu.
- Component nào đó cần JavaScript cho chức năng cơ bản.
- Phá trang đang chạy Tabler khi nhúng (test nhúng cạnh Tabler hiện có phải còn xanh).

## Thay đổi so với spec gốc (PO quyết định 01/12/2026)

| Spec gốc | Mới |
|---|---|
| Hướng nhìn "enterprise, tiết chế": không tô màu khối | Cho phép **nền nhạt theo màu** (biến thể "light" kiểu Mantine) cho badge, alert, notification, nút phụ, chip, theme icon. Màu đậm (filled) vẫn chỉ cho hành động chính và trạng thái được chọn. |
| Không bóng ở trạng thái tĩnh | Card và Paper có **bóng nhẹ** (cấp `xs` / `sm`) kèm viền 1px. *(Đã thay: card phẳng mặc định, bóng tuỳ chọn; xem `2026-12-01-card-flat-design.md`.)* Menu, popover, dialog giữ bóng nổi như hiện nay. |
| Bo góc 6 / 8 / 12px | Mềm hơn: control và card 8px mặc định (thang mới ở §1). |
| Control 32px, chữ nhãn 13px | Theo thang Mantine: control mặc định 36px; nhãn 14px. |
| Icon Material Symbols | Tabler Icons. |
| Màu thương hiệu dưới ~5% diện tích | Giữ nguyên ý: tím đậm chỉ cho hành động chính, mục chọn, link, focus. Nền tím nhạt không tính vào giới hạn này. |

Giữ nguyên: chữ thân 14px, khoảng cách bội 4px, font Inter, chế độ tối, vùng chạm ≥ 44px khi `pointer: coarse` (như code hiện tại), giấy phép đóng, không tải tài nguyên ngoài.

Spec gốc phải cập nhật theo bảng trên: §2 (điều cấm "màu mè"), §5.1, §5.5, phần hướng nhìn trong `AGENTS.md`, mục "Visual direction" trong `ai/rules.md`.

## Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **Đổi token rồi vẽ lại từng component tại chỗ (chọn)** | Một hệ thống; HTML và React vẫn chung một nguồn CSS | Phải chụp lại mọi ảnh mốc; làm lại phần lớn CSS component |
| Thêm "theme Mantine" song song với giao diện cũ | Có đường lui | Gấp đôi việc test và tài liệu; PO không muốn giữ song song |
| Dùng thẳng thư viện Mantine | Có sẵn nhiều thứ | Chỉ có React; trang Drupal / Go / không JS không dùng được: trái mục tiêu cốt lõi |

Về bóng và nền nhạt, PO được đưa ba lựa chọn: mở cả hai, chỉ mở nền nhạt, giữ cấm. **PO chọn mở cả hai.**

Về icon, PO chọn dùng tên của Tabler (không giữ tên kiểu Material rồi map).

## Quyết định đã chốt với PO (01/12/2026)

- **Duyệt giao diện giữa chừng.** Có một điểm dừng sau khi làm xong token và các component mẫu: nút, ô nhập, card, badge, bảng, cộng một màn demo (danh sách). PO xem ảnh trước / sau (sáng và tối, desktop và điện thoại) rồi mới làm hàng loạt. Ảnh "trước" chụp từ commit mốc M5.
- **Màu đậm (filled)** dùng cho:
  - hành động chính và mục đang chọn;
  - badge, indicator, theme icon khi cần nổi bật, ví dụ badge "Lỗi" hay số thông báo.

  Alert, notification, chip và nút phụ dùng nền nhạt. Màn demo dùng filled đúng các chỗ này. `ai/rules.md` ghi rõ chỗ được dùng.
- **Mốc và phiên bản:**
  - M5 được commit trên `feat/m5-release` làm mốc (không tag, không phát hành);
  - việc này làm trên nhánh mới tách từ mốc đó;
  - bản ra vẫn là **1.0.0**, mục CHANGELOG 1.0.0 viết lại;
  - bước phát hành của kế hoạch M5 làm sau việc này.

**Quyết định của người viết spec** (sau khi người đọc thử đặt câu hỏi):
- **Biến thể và màu là hai trục độc lập**, như Mantine:
  - `variant`: filled / light / outline / subtle / default;
  - `color`: primary / success / warning / danger / info / neutral.

  Ví dụ nút đỏ viền, nút đỏ nền nhạt cho mục xoá trong menu và trong Confirm. Áp cho nút, icon button, badge, theme icon, chip, alert, notification, indicator (theo biến thể nào có nghĩa với component đó).
  - Class: modifier màu cộng modifier biến thể, ví dụ `at-btn at-btn--light at-btn--danger`.
  - React: prop `variant` cộng prop `color`.
  - Test tương phản phủ mọi tổ hợp màu × biến thể có thật, sáng và tối.
- **Thang cỡ:**
  - Họ nút, icon button và ô nhập (input, select, combobox, multi-select, date / time / datetime / month picker, number, password, pin, tags, autocomplete, search, textarea) có đủ 5 cỡ xs–xl, lấy từ token `--at-size-control-*`.
  - Badge, chip, checkbox, radio, switch, avatar, theme icon, segmented, pagination, kbd, ring progress có 3 cỡ sm / md / lg.
  - Các component còn lại một cỡ.

## Thiết kế

### 1. Token (`@adtrue/tokens`)

Theo tỉ lệ mặc định của Mantine, làm tròn về bội 4px khi cần (ràng buộc của spec gốc).

**Kích thước control** (mới, `--at-size-control-*`):

| Cỡ | xs | sm | md (mặc định) | lg | xl |
|---|---|---|---|---|---|
| Chiều cao | 28px | 32px | 36px | 44px | 52px |
| Padding ngang (nút) | 12px | 16px | 20px | 24px | 28px |

- Mantine dùng 30 / 36 / 42 / 50 / 60 với mặc định là `sm` = 36. Ở đây mặc định 36px gọi là `md`, các cỡ khác làm tròn về bội 4.
- Thang trên điện thoại: chiều cao tối thiểu `--at-size-control-touch` = 44px khi `pointer: coarse` (giữ cách dùng media query `pointer: coarse` của code hiện tại, không đổi sang bề rộng).
- **Ô chọn:** checkbox, radio 20px. Switch cao 20px, rộng 36px.
- **Avatar:** 26 / 38 / 56 như Mantine thì không phải bội 4, nên dùng 24 / 36 / 48px; mặc định 36.
- **Icon:** 16 / 20 / 24px, nét 1.5. Bên trong nút cỡ md là 16px.

**Bo góc** (thay thang cũ):

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--at-radius-xs` | 4px | kbd, mã inline |
| `--at-radius-sm` | 6px | tag nhỏ, ô lịch |
| `--at-radius-md` | 8px | mặc định: nút, ô nhập, card, alert, menu |
| `--at-radius-lg` | 12px | dialog, drawer, card lớn |
| `--at-radius-xl` | 16px | khung đăng nhập, panel nổi lớn |
| `--at-radius-full` | 9999px | badge, chip, avatar, indicator |

Badge kiểu Mantine là dạng viên thuốc (pill), chữ đậm cỡ 11–12px; builder chọn có viết hoa hay không (Mantine mặc định viết hoa), miễn đạt AA và đọc được tiếng Việt có dấu.

**Khoảng cách:** thang `--at-space-*` giữ nguyên (bội 4). Cách dùng thoáng hơn:
- padding card 20px (giữ), header card 16px dọc;
- khoảng giữa các trường trong form 16px;
- khoảng giữa các khối trên trang 24px;
- padding ô bảng 12px dọc, 16px ngang (Mantine `md`).

**Chữ:**
- Chữ thân 14px (giữ). Nhãn form 14px, đậm medium. Mô tả và hint 12px, màu muted.
- Bảng: chữ 14px như Mantine. Spec gốc đang chốt 13px, và PO đã chấp nhận đổi theo Mantine ở phần kích thước. *(Quyết định của người viết spec; nếu PO muốn giữ 13px thì đổi một token.)*
- Tiêu đề trang: 24px (giữ).

**Bóng** (mới, theo bậc của Mantine; màu đen alpha thấp; dark mode có bản riêng để không bị bẩn):

| Token | Dùng cho |
|---|---|
| `--at-shadow-xs` | card khi bật `at-card--shadow` (mặc định card phẳng, xem `2026-12-01-card-flat-design.md`); phần đang chọn của segmented, núm range slider |
| `--at-shadow-sm` | card khi hover (nếu bấm được), dropdown của input |
| `--at-shadow-md` | menu, popover, hover card, tooltip (thay `shadow-overlay`) |
| `--at-shadow-lg` | toast, notification nổi |
| `--at-shadow-xl` | dialog, drawer (thay `shadow-dialog`) |

**Biến thể màu** (mới, cho từng màu: primary, success, warning, danger, info, neutral):
- `--at-color-<màu>-light`: nền nhạt (tương đương `light` của Mantine, khoảng 10% màu trên nền sáng; nền tối dùng bản riêng).
- `--at-color-<màu>-light-hover`
- `--at-color-<màu>-light-text`: chữ trên nền nhạt, đạt 4.5:1.
- Các token `-subtle` hiện có được thay hoặc đặt lại tên cho thống nhất; builder chọn, ghi trong `ai/tokens.md`.

### 2. Biến thể component (kiểu Mantine)

- **Nút** (`at-btn`): `--filled` (thay `--primary`, màu đậm), `--light` (nền nhạt), `--outline`, `--subtle` (không nền, hover mới có nền nhạt), `--default` (nền trắng viền xám, thay `--secondary`), `--danger` (filled đỏ). Có cỡ xs–xl. Có trạng thái loading (spinner thay icon, giữ chữ).
  - Tên modifier mới hay giữ tên cũ: builder chọn. Nếu đổi tên thì `migrate-map.json` và lint phải nhận tên cũ là lỗi kèm gợi ý.
- **Icon button** (`at-icon-btn`): cùng các biến thể như nút, vuông theo chiều cao control.
- **Badge**: `--light` (mặc định), `--filled`, `--outline`, `--dot`; dạng pill.
- **Alert, Notification**: nền nhạt theo màu, icon trong theme icon, nút đóng tuỳ chọn.
- **Input** (mọi ô nhập): nền trắng, viền 1px, bo 8px, cao theo cỡ. Focus: viền primary cộng vòng focus đạt 3:1. Có `leftSection` / `rightSection` (icon hoặc đơn vị) như Mantine. Nhãn, mô tả, lỗi như Mantine (lỗi màu đỏ dưới ô).
- **Card / Paper**: nền surface, viền 1px, bo 8px, phẳng; bóng `xs` chỉ khi bật `at-card--shadow` (xem `2026-12-01-card-flat-design.md`).
- **Tabs**: kiểu Mantine `default` (gạch dưới) và `pills` (nền nhạt).
- **Segmented, Pagination, Stepper, Timeline, Progress, Table**: theo tỉ lệ và cách trình bày của Mantine. Bảng có tuỳ chọn sọc, hover, đường kẻ dọc, đầu bảng dính (sticky).
- **Agent kit** (chat, message, composer…): cân theo control 36px và bo 8–12px. Bong bóng tin nhắn của người dùng dùng nền primary nhạt.

Builder rà cả 71 component theo tài liệu tương ứng của Mantine. Component không có bản Mantine thì cân theo các quy tắc trên.

### 3. 19 component mới

Mỗi component có đủ như component hiện nay:
- CSS, ví dụ HTML (basic / states / longtext);
- hành vi `@adtrue/js` nếu cần, có đường dự phòng không JS;
- component React cùng markup;
- metadata, trang docs vi / en, `ai/components/<tên>.md`;
- test trùng khớp HTML / React và axe.

| Component | Không JS thì sao |
|---|---|
| NumberInput | `<input type="number">` gốc; JS thêm nút +/- |
| PasswordInput | ô password gốc; JS thêm nút hiện / ẩn |
| PinInput | một ô gốc `inputmode="numeric" autocomplete="one-time-code" maxlength=N`; JS tách thành N ô |
| TagsInput | ô text gốc nhận chuỗi cách nhau bởi dấu phẩy; JS biến thành tag |
| Autocomplete | `<input list>` + `<datalist>` gốc; JS thay bằng danh sách gợi ý |
| Chip | checkbox / radio gốc trong nhãn dạng chip, CSS thuần |
| RangeSlider | hai `<input type="range">` (min, max); JS gộp thành một thanh |
| DateTimePicker | `<input type="datetime-local">` gốc; JS như date picker hiện có |
| MonthPicker | `<input type="month">` gốc; JS thêm lưới tháng |
| Fieldset | `<fieldset>` + `<legend>`, CSS thuần |
| Accordion | `<details>` / `<summary>`, CSS thuần; JS chỉ thêm chế độ mở một mục |
| Indicator | CSS thuần (chấm hoặc số ở góc phần tử) |
| ThemeIcon | CSS thuần (icon trong ô vuông hoặc tròn nền nhạt / đậm) |
| RingProgress | SVG tĩnh từ server; có `role="progressbar"` và nhãn |
| Kbd | `<kbd>`, CSS thuần |
| Spoiler | `<details>` với đoạn đầu hiển thị; JS cắt theo chiều cao |
| HoverCard | link thường; JS hiện card khi hover / focus (như popover hiện có) |
| LoadingOverlay | lớp phủ CSS với `aria-busy` trên khối; bật / tắt bằng thuộc tính |
| Notification | khối tĩnh (như alert có tiêu đề, icon, nút đóng); khác toast ở chỗ đứng yên trong trang |

### 4. Icon: Tabler Icons outline, tên của Tabler

Giữ nguyên phần icon của bản thiết kế trước:
- **Nguồn:** `@tabler/icons` (chỉ lúc build). Sprite tự host, id `at-icon-<tên Tabler>`. Nét 1.5, `stroke="currentColor"`, `fill="none"`.
- **Bộ con:** 58 icon hiện có, đổi tên theo bảng dưới; cộng các icon mà 19 component mới cần (ví dụ `eye`, `eye-off`, `plus`, `minus`, `chevron-down`). Builder kiểm tên có thật; icon nào sai nghĩa thì chọn icon gần nhất rồi ghi lại.
- **Đổi tên ở mọi nơi:**
  - `icons.json`, kiểu `IconName`;
  - ví dụ, màn demo HTML / Next;
  - icon do `@adtrue/js` vẽ;
  - `migrate-map.json` và hàm map Font Awesome trong mẫu Drupal;
  - recipe, pattern, docs, đề eval.
- Lint báo tên icon không có trong sprite.
- File giấy phép MIT của Tabler Icons đi kèm `dist/icons/` và zip. Gỡ `@material-symbols/svg-400`.

| Cũ | Tabler | Cũ | Tabler |
|---|---|---|---|
| dashboard | layout-dashboard | add | plus |
| smart_toy | robot | edit | pencil |
| perm_media | photo-video | delete | trash |
| queue_music | playlist | download / upload | download / upload |
| calendar_month | calendar-month | filter_list | filter |
| inbox | inbox | more_vert / more_horiz | dots-vertical / dots |
| monitor | device-desktop | chevron_left / chevron_right | chevron-left / chevron-right |
| hub | affiliate | keyboard_arrow_down | chevron-down |
| devices | devices | close | x |
| lan | network | check | check |
| bar_chart | chart-bar | info | info-circle |
| settings | settings | warning | alert-triangle |
| person / group | user / users | error | alert-circle |
| apartment | building | check_circle | circle-check |
| apps | apps | menu | menu-2 |
| mail | mail | dark_mode / light_mode | moon / sun |
| history | history | language | world |
| logout | logout | visibility / visibility_off | eye / eye-off |
| search | search | send | send |
| chat | message | attach_file | paperclip |
| stop | player-stop | content_copy | copy |
| build | tool | thumb_up / thumb_down | thumb-up / thumb-down |
| description | file-text | table_chart | table |
| picture_as_pdf | file-type-pdf | draft | file |
| image | photo | arrow_downward | arrow-down |
| schedule | clock | | |

### 5. Ghi nguồn tham khảo Mantine

- Trang docs "Bắt đầu" (vi / en) và trang chủ docs có một đoạn ngắn: phong cách component lấy cảm hứng từ Mantine UI (link https://mantine.dev), kèm cách AdTRUE UI khác Mantine (CSS thuần chạy không JS, class `at-*`, màu AdTRUE).
- `ai/llms.txt` và `ai/rules.md` (mục Visual direction) có một dòng tương tự, để AI hiểu khi gặp tài liệu Mantine: có thể tham khảo bố cục và tỉ lệ, nhưng **chỉ dùng class và component của AdTRUE UI**.
- Trang docs mỗi component tương ứng một component Mantine có dòng "Tham khảo: Mantine `<Tên>`" (link).
- Không chép mã Mantine, nên không cần giấy phép Mantine. Ghi nguồn là để minh bạch.

### 6. Màn demo, tài liệu AI, eval

- 10 màn demo (HTML + Next) vẽ lại tự động theo CSS mới. Sửa markup ở chỗ nào có biến thể mới phù hợp hơn: stat dùng ThemeIcon, filter dùng Chip, trạng thái dùng badge light.
- `ai/` sinh lại; quy tắc "Visual direction" viết lại theo hướng mới (cho phép gì, vẫn cấm gì).
- `decision-tree.md` thêm 19 component (vd "nhập số có tăng giảm → NumberInput").
- 4 đề eval: sửa fixture / solution theo tên icon và class mới. Chạy lại cả 4 đề với agent mới; mọi đề phải qua như ngưỡng 1.0.

### 7. Kiểm tra

- `pnpm check` xanh: trùng khớp HTML / React (DOM và pixel), axe trên mọi trang docs, docs song ngữ, nhúng cạnh Tabler.
- Ảnh mốc visual chụp lại toàn bộ. Người duyệt (PO) xem ảnh trước / sau của các màn danh sách, form, dashboard, trợ lý và trang component chính trước khi chốt.
- Test tương phản cho mọi cặp chữ / nền nhạt mới (sáng và tối): 4.5:1 cho chữ, 3:1 cho viền focus và đồ hoạ. Ngoại lệ: viền nghỉ của ô nhập (`border-input`) nhạt theo Mantine, dưới 3:1 (spec `2026-12-02-input-border-light-design.md`).
- Bản phát hành 1.0 làm sau khi xong việc này: CHANGELOG 1.0.0 viết lại theo phong cách mới.

## Phần để builder quyết định

- Tên modifier mới hay giữ tên cũ của nút / badge (miễn lint và bảng chuyển đổi xử lý tên cũ; theo hai trục ở trên).
- Giá trị chính xác của bóng và màu nền nhạt (miễn đạt AA và nhìn giống Mantine).
- Badge có viết hoa không.
- Thứ tự làm 71 component và 19 component mới, cách chia việc.
- Thư viện vẽ RingProgress (SVG tay hay sinh từ hàm dùng chung cho HTML và React).
