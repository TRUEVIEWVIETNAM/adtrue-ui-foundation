# Kích thước theo Tabler và đổi sang Tabler Icons

> **Đã bị thay** bởi `2026-12-01-mantine-style-design.md` (PO đổi hướng sang phong cách Mantine cùng ngày). Giữ lại làm hồ sơ; phần icon được chuyển sang bản mới.

Ngày: 2026-12-01. Cỡ việc: một dự án (chạm toàn bộ component, ảnh mốc, tài liệu AI và bản 1.0).
Spec gốc: `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md` (gọi tắt là spec gốc).

## Vì sao làm

PO so AdTRUE UI với https://docs.tabler.io/ui/components và thấy component "hơi nhỏ". PO muốn hai việc:
- kích thước như Tabler, nhưng giữ hướng nhìn "enterprise, tiết chế";
- đổi bộ icon sang Tabler Icons.

Đo thực tế (30/11/2026), cùng một bộ component render bằng Tabler 1.4.0 (đã có trong repo) và AdTRUE UI trong Chromium:

| Component | Tabler | AdTRUE UI hiện tại |
|---|---|---|
| Nút, ô nhập, select (cỡ thường) | 40px | 32px |
| Nút lớn | 48px | 40px |
| Nút nhỏ | 28px | 28px |
| Avatar mặc định | 40px | 32px |
| Ô checkbox | 20px | 16px |
| Padding ô bảng (dọc) | 12px | 8px |
| Chữ nhãn form | 14px | 13px |
| Padding card (header / body) | 16px dọc, 20px ngang | 20px mọi phía, header sát nội dung |
| Badge, tab, alert, phân trang, tiêu đề trang | gần bằng | gần bằng |

Phần "nhỏ" chủ yếu là chiều cao control: 32px so với 40px.

## Mục tiêu, ngoài phạm vi, điều cấm

**Mục tiêu**
- **Quy tắc chung: lấy Tabler làm sàn.** Kích thước nào nhỏ hơn Tabler thì nâng lên bằng Tabler; kích thước nào bằng hoặc lớn hơn thì giữ nguyên.
- Kích thước control đi qua token mới, không viết px rời trong từng component.
- Bộ icon đổi sang Tabler Icons (outline, giấy phép MIT), dùng **tên của Tabler** (vd `chevron-left`, `layout-dashboard`).
- Mọi thứ đang xanh vẫn xanh: HTML↔React trùng DOM và pixel, axe, eval, docs song ngữ. Tài liệu `ai/` sinh lại theo kích thước và tên icon mới.

**Ngoài phạm vi**
- Không lấy phong cách nhìn của Tabler: không bóng card, không đổi màu, không đổi bo góc (6/8/12px giữ nguyên).
- Không thêm chế độ mật độ thứ hai (gọn / thoáng).
- Không nhúng cả bộ Tabler Icons (hơn 5.000 icon) vào sprite.

**Điều cấm** (vi phạm thì coi như hỏng)
- Phá các giá trị đã chốt trong spec gốc: chữ thân 14px, chữ bảng 13px, khoảng cách bội 4px, không bóng ở trạng thái tĩnh, vùng chạm ≥ 44px trên điện thoại.
- Để sót tên icon cũ (Material) ở bất kỳ đâu: CSS, ví dụ, màn demo, React, tài liệu AI, recipe, bảng chuyển đổi, mẫu Drupal, đề eval.
- Tải icon từ bên ngoài lúc chạy.

## Ràng buộc

- Spec gốc thắng khi trùng với Tabler. Cụ thể: bảng vẫn 13px dù Tabler là 14px; tiêu đề trang vẫn 24px (spec cho 20–24px, mà 24 không "nhỏ").
- Trên điện thoại (< 768px), control vẫn cao tối thiểu 44px như hiện nay (lớn hơn Tabler, giữ nguyên).
- Phiên bản: đổi tên icon và đổi kích thước là thay đổi phá vỡ. Làm **trước** khi phát hành 1.0, nên 1.0 ra với kích thước và icon mới. Các gói hiện đã ở 1.0.0 nhưng chưa commit, chưa tag.
- Tabler Icons dùng giấy phép MIT: dist và zip phải kèm file giấy phép của Tabler Icons. Material Symbols (Apache-2.0) bị gỡ hẳn.
- Hệ quả cần biết: spec gốc chọn Material Symbols vì Hub đang dùng. Sau thay đổi này, Hub sẽ dùng bộ icon khác thư viện cho tới khi Hub chuyển. PO đã chọn như vậy (01/12/2026).

## Các cách đã cân nhắc

**Kích thước**

| Cách | Được | Mất |
|---|---|---|
| **A. Đổi thang kích thước trong token theo Tabler (PO chọn)** | Một chỗ đổi, mọi component theo; HTML và React vẫn khớp | Chụp lại ảnh mốc visual; màn hình hiện ít dữ liệu hơn một chút |
| B. Giữ bản gọn, thêm chế độ "thoáng" bằng `data-density` | Linh hoạt | Gấp đôi việc test; PO không yêu cầu |
| C. Phóng to cả trang bằng cỡ chữ gốc | Nhanh | Phá chữ thân 14px và bảng 13px đã chốt |

**Icon**

| Cách | Được | Mất |
|---|---|---|
| **1. Dùng tên của Tabler (PO chọn)** | AI và dev tra được trên tabler-icons.io; bảng chuyển từ Font Awesome thẳng hơn | Đổi tên ở mọi chỗ, một lần, trước 1.0 |
| 2. Giữ tên kiểu Material, chỉ lấy hình từ Tabler | Ít sửa | Tên không khớp tài liệu Tabler; mỗi icon mới phải tự đặt tên và map |

## Thiết kế

### 1. Token kích thước mới (`@adtrue/tokens`, tầng semantic)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--at-size-control-sm` | 32px | nút nhỏ, ô nhập nhỏ, select nhỏ |
| `--at-size-control-md` | 40px | cỡ mặc định của nút, icon button, ô nhập, select, combobox, multi-select, time / date picker, search, ô soạn của composer (chiều cao tối thiểu) |
| `--at-size-control-lg` | 48px | nút lớn, ô nhập lớn |
| `--at-size-control-touch` | 44px | chiều cao tối thiểu trên điện thoại (thay cho 44px viết rời) |
| `--at-size-check` | 20px | ô checkbox, radio |
| `--at-size-avatar-sm` / `-md` / `-lg` | 32 / 40 / 48px | avatar |
| `--at-size-icon-sm` / `-md` / `-lg` | 16 / 20 / 24px | icon (không đổi so với hiện nay, chỉ đặt tên) |

- Có mặt trong `tokens.css`, theme Tailwind v4, `tokens.json` và `ai/tokens.md`, kèm "dùng khi / không dùng khi" như các token khác.
- Lint (AT-SPACE-01 hoặc một quy tắc mới, builder chọn): chiều cao / chiều rộng của control trong `packages/css` phải đi qua token, không viết px rời.

### 2. Component phải đổi

Theo quy tắc "Tabler là sàn":
- **Control cao 40px:** button, icon-button, input, select, textarea (chiều cao một dòng), combobox, multi-select, search, date-picker, date-range-picker, time-picker, slider (vùng bấm), pagination (ô trang giữ 32px vì đã bằng Tabler), segmented, dropdown-menu (mục menu tối thiểu 36px như Tabler).
  - Padding ngang của control theo Tabler: 16px cho cỡ thường, 8px cho cỡ nhỏ, 24px cho cỡ lớn.
- **Checkbox, radio:** ô 20px; switch theo tỉ lệ Tabler, cao 20px.
- **Avatar:** mặc định 40px.
- **Bảng:** padding dọc ô 12px (chữ giữ 13px). Bảng gọn (nếu có modifier) giữ như hiện nay.
- **Nhãn form (`at-field__label`):** 14px, đậm medium.
- **Card:** header và body padding 16px dọc, 20px ngang; header có đường kẻ dưới như hiện nay.
- **Giữ nguyên:** badge, tag, tab, alert, toast, tooltip, tiêu đề trang, sidebar, topbar (topbar cao ≥ chiều cao control + khoảng thở; builder đo lại cho cân).

Builder rà **toàn bộ** component trong `packages/css/src/components/` (khoảng 70, gồm cả Agent kit), đo cạnh Tabler những cái Tabler có tương ứng. Cái nào nhỏ hơn thì nâng; cái Tabler không có (chat, tool-call…) thì cân theo control 40px và chữ 14px.

### 3. Icon: Tabler Icons outline, tên của Tabler

- **Nguồn:** gói npm `@tabler/icons` (bản SVG outline), chỉ để build. Sprite tự host như hiện nay, id `at-icon-<tên Tabler>`.
- **Nét vẽ:** stroke-width 1.5 (như Tabler UI), `stroke="currentColor"`, `fill="none"`. Kích thước theo `--at-size-icon-*`. CSS `.at-icon` sửa cho icon nét (hiện đang hợp với icon tô đặc).
- **Bộ con:** 58 icon hiện có, đổi sang icon Tabler tương đương. Bảng đề xuất bên dưới; builder kiểm tên có thật trong `@tabler/icons`, và nếu một icon nhìn sai nghĩa thì chọn icon gần nhất rồi ghi lại.

| Hiện tại | Tabler | Hiện tại | Tabler |
|---|---|---|---|
| dashboard | layout-dashboard | add | plus |
| smart_toy | robot | edit | pencil |
| perm_media | photo-video | delete | trash |
| queue_music | playlist | download | download |
| calendar_month | calendar-month | upload | upload |
| inbox | inbox | filter_list | filter |
| monitor | device-desktop | more_vert | dots-vertical |
| hub | affiliate | more_horiz | dots |
| devices | devices | chevron_left / chevron_right | chevron-left / chevron-right |
| lan | network | keyboard_arrow_down | chevron-down |
| bar_chart | chart-bar | close | x |
| settings | settings | check | check |
| person | user | info | info-circle |
| group | users | warning | alert-triangle |
| apartment | building | error | alert-circle |
| apps | apps | check_circle | circle-check |
| mail | mail | menu | menu-2 |
| history | history | dark_mode / light_mode | moon / sun |
| logout | logout | language | world |
| search | search | visibility / visibility_off | eye / eye-off |
| chat | message | send | send |
| stop | player-stop | attach_file | paperclip |
| content_copy | copy | thumb_up / thumb_down | thumb-up / thumb-down |
| build | tool | description | file-text |
| table_chart | table | picture_as_pdf | file-type-pdf |
| draft | file | image | photo |
| arrow_downward | arrow-down | schedule | clock |

- **Chỗ phải đổi tên:**
  - `packages/icons/icons.json` và kiểu `IconName` của React;
  - mọi `at-icon-*` trong ví dụ HTML, màn demo HTML / Next, `@adtrue/js` (icon do JS vẽ: tag, date picker, toast, upload…), React (`<Icon name>`);
  - `migrate-map.json` (Font Awesome → tên Tabler) và hàm map Font Awesome trong mẫu Drupal;
  - recipe, pattern, tài liệu `ai/`, docs (trang Icon), đề eval (fixture, solution, grader nếu có kiểm tên icon).
- **Thêm icon:** tài liệu (trang Icon trên docs và `ai/tokens.md` mục Icons) nói rõ cách thêm: thêm tên Tabler vào `icons.json` rồi build. AI được tra tên trên tabler-icons.io nhưng chỉ dùng tên có trong sprite; lint báo tên icon không có trong sprite, nếu lint chưa làm thì làm.
- **Giấy phép:** file LICENSE của Tabler Icons (MIT) đi kèm `dist/icons/` và zip. Gỡ phụ thuộc `@material-symbols/svg-400`.

### 4. Tài liệu và kiểm tra

- Spec gốc cập nhật:
  - §5.1 (token kích thước), §5.5 (Tabler Icons thay Material Symbols, lý do và hệ quả với Hub), §11 (bỏ dòng "Material Symbols kiểu Rounded hay Outlined").
  - Ghi quy tắc "Tabler là sàn".
- `CHANGELOG.md` mục 1.0.0 ghi kích thước mới và bộ icon mới.
- **Test mới: "không component nào nhỏ hơn Tabler"** (Playwright). Render từng cặp component (danh sách như bảng đo ở trên, mở rộng thêm cặp nào builder thấy có tương ứng) bằng `@tabler/core` 1.4.0 và AdTRUE UI ở 1280px. Chiều cao AdTRUE phải ≥ Tabler (sai số 1px). Ngoại lệ có ghi lý do: chữ bảng 13px, tiêu đề trang.
- Ảnh mốc visual chụp lại toàn bộ (component và màn demo). Người duyệt xem ảnh trước / sau của vài màn chính: danh sách, form, dashboard, trợ lý.
- Mọi kiểm tra hiện có phải xanh: `pnpm check`, eval grader với solution mẫu. Đề eval nào dùng tên icon trong solution thì sửa solution.

## Phần để builder quyết định

- Tên chính xác của token (miễn theo kiểu `--at-size-*` và có trong `ai/tokens.md`).
- Có dùng `@tabler/icons` hay `@tabler/icons-react` làm nguồn SVG; miễn React `<Icon>` vẫn render cùng markup sprite với bản HTML.
- Icon thay thế khi tên trong bảng không có hoặc sai nghĩa (ghi lại).
- Chiều cao topbar, khoảng cách bên trong các component Agent kit, sao cho cân với control 40px.
- Quy tắc lint mới hay mở rộng quy tắc cũ cho token kích thước và tên icon.
