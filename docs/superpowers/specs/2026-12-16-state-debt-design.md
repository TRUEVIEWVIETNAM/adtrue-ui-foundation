# Trả nợ state: bổ sung state còn thiếu cho component hiện có

Ngày: 2026-12-16. Bước 2 của lộ trình làm giàu design system. Kế thừa spec bước 1 `2026-12-16-state-framework-design.md` (đã phát hành trong commit `227c8fb`): bộ state chuẩn, ma trận bắt buộc, test độ phủ và danh sách nợ `packages/css/src/registry/state-debt.json`.

## Vì sao

Bước 1 mới **đo** chỗ thiếu: 50 component, 124 mục nợ. Đội AdTRUE Cloud vẫn chưa có ô nhập chỉ đọc, bảng chưa có trạng thái đang tải hay lỗi, link điều hướng chưa có trạng thái bị khoá. Bước này **lấp các chỗ đó**, để danh sách nợ về rỗng và trang States không còn ô "Missing".

## Hiện trạng (đọc từ registry sau commit `227c8fb`)

| State | Số component thiếu | Đã có CSS, chỉ chưa khai báo |
|---|---|---|
| `disabled` | 36 | 11 (icon-button, textarea, select, checkbox, radio, switch, slider, number-input, chip, range-slider, swatch, segmented) |
| `readonly` | 26 | 0 |
| `invalid` | 24 | 2 (tags-input, multi-select) |
| `loading` | 6 | 0 |
| `selected` | 4 | 2 (pagination, command-palette) |
| `empty`, `skeleton`, `error` | 9 mỗi state | ví dụ empty có sẵn ở table, chart |
| modifier cấm | 1 (`at-media--error`) | |

Những phát hiện ảnh hưởng tới cách làm:

1. **Lỗi của bước 1:** `STATE_SPECS` ghi class của empty state là `at-empty-state`, nhưng class gốc thật là `at-empty` (`empty-state/meta.ts`). Lỗi này làm test hiểu sai: table và chart đã có ví dụ rỗng nhưng vẫn bị tính là thiếu. Phải sửa trước tiên.
2. **Đa số ô nhập dùng chung `at-input`**: search, number-input, password-input, pin-input, tags-input, combobox và mọi picker ngày giờ. Chỉ cần đặt read-only, invalid và loading một lần trên `at-input`, các component này đều có kiểu dáng; phần còn lại của chúng là hành vi JS.
3. **`readonly` của HTML không có tác dụng với checkbox, radio, range** (trình duyệt bỏ qua). Muốn checkbox chỉ đọc thì phải dùng `aria-readonly="true"` và chặn việc đổi giá trị bằng JS.
4. **Link có `aria-disabled` vẫn bấm được** (cả chuột lẫn Enter). Mục điều hướng bị khoá phải bỏ `href`.
5. **`:read-only` khớp cả ô đang disabled và mọi checkbox.** Không được dùng pseudo-class này; phải dùng `[readonly]` và `[aria-readonly="true"]`.
6. Test so sánh giao diện (`tests/visual/components.spec.ts`) chỉ chụp `basic.html`. Thêm state vào `states.html` không đụng tới ảnh mẫu. Lý do của ruling "không sửa states.html" ở bước 1 vì vậy không còn đúng; bước này đưa state về lại `states.html`.
7. Ví dụ "giá trị để chép" của `input` (`input/examples/actions.html`: URL RTMP, stream key) đang dùng `readonly` nhưng trông như ô thường. Sau bước này các ô đó sẽ mang nền read-only. Đây là thay đổi có chủ đích, đúng nghĩa của state.

## Mục tiêu

1. `state-debt.json` về `{}`, test "debt only shrinks" buộc xoá từng mục khi làm xong.
2. Mỗi state mới có CSS (đúng quy tắc hiển thị của bước 1), ví dụ trong `states.html`, prop React khi cần, hành vi JS khi cần, và dòng trong `meta.ts`.
3. Không breaking change: class và markup đang dùng vẫn chạy như cũ.

## Không làm

- Không thêm component mới (bước 3).
- Không làm state "khuyến nghị" (`warning`, `success`, `selected` ngoài nhóm bắt buộc…), **trừ** `warning` và `success` cho họ ô nhập dùng chung (mục 3.2). Lý do: làm cùng chỗ với `invalid` nên gần như không tốn thêm, và trang States đang quảng bá `data-validation` mà chưa có chỗ nào cài đặt.
- Không đổi thiết kế của state đã có.
- Không gỡ `SET_BY_SCRIPT` và `STYLED_ELSEWHERE` của bước 1. Chỉ bỏ mục nào trở nên thừa.

## Cách làm đã chọn

| Hướng | Được | Mất |
|---|---|---|
| A. Làm lần lượt từng component (50 lượt) | Dễ chia việc | Lặp lại cùng một CSS hàng chục lần; dễ lệch nhau |
| **B. Làm theo họ dùng chung (chọn)** | Một quy tắc `at-input[readonly]` phủ 15 component; mỗi họ chỉ có một cách cài đặt | Phải hiểu component nào dựa trên `at-input`, `at-field` |
| C. Một quy tắc CSS toàn cục cho mọi `[aria-readonly]` / `[aria-disabled]` | Ít code nhất | Đánh vào cả markup của app ngoài DS; trái với nguyên tắc CSS chỉ nằm trong component |

Chọn B. Phát hành thành **ba đợt**, mỗi đợt tự đứng được và `pnpm check` xanh:

| Đợt | Bản | Nội dung |
|---|---|---|
| 1 | 1.20.0 | Sửa lỗi `at-empty`, khai báo các state đã có CSS, họ ô nhập dùng chung, điều hướng |
| 2 | 1.21.0 | Control chọn, control có lớp nổi, loading |
| 3 | 1.22.0 | State dữ liệu của 9 component, `at-media` |

## 1. Sửa lỗi bước 1 (đợt 1)

- `STATE_SPECS`: `empty.attrs` đổi thành `["at-empty"]`, `error.attrs` đổi thành `["at-alert", "at-empty"]`. Bỏ ngoại lệ `^at-[a-z-]+__empty` vì không có component nào dùng.
- Sửa chữ "at-empty-state" trong phần `visual` của các state, trang docs, `ai/foundations/states.md` và spec bước 1 (thêm ghi chú "sửa ở bước 2").
- Test mới: mỗi `attrs` của state dữ liệu phải là class có thật trong registry (`allClasses`). Lỗi kiểu này sẽ không lặp lại được.

## 2. Khai báo state đã có CSS (đợt 1)

Với các component đánh dấu ở cột cuối bảng hiện trạng:
- thêm dòng state vào `meta.ts`;
- thêm markup vào `states.html` khi chưa có;
- xoá mục nợ tương ứng.

Không viết CSS mới.

## 3. Họ ô nhập dùng chung (đợt 1)

### 3.1 Read-only

CSS cho `.at-input`, `.at-textarea`, `.at-select__control`:

```css
.at-input[readonly], .at-input[aria-readonly="true"] {
  background-color: var(--at-color-bg-readonly);
  border-color: transparent;
  color: var(--at-color-text);
  cursor: default;
}
```

- Focus vẫn hiện viền focus như ô thường. Hover không đổi gì.
- `at-select__control` là `<select>` gốc, vốn không có `readonly`. Select chỉ đọc dùng `aria-readonly="true"` trên `<select>`, ẩn mũi tên, và JS chặn đổi giá trị (mục 4.1). Khi không có JS, tài liệu khuyên server hiển thị select chỉ đọc thành ô `at-input readonly` chứa nhãn của giá trị.
- Trong component bọc `at-input` (`at-number-input`, `at-password-input`, `at-search`, `at-tags-input`, các picker, `at-combobox`): phần tương tác bị ẩn khi ô chỉ đọc, gồm nút tăng giảm, nút hiện mật khẩu, nút xoá, icon lịch/đồng hồ, mũi tên. Dùng selector dạng `.at-number-input:has(> .at-input[readonly]) .at-number-input__step { display: none; }`. Riêng nút **chép** (`at-input__action` có `data-at-copy`) vẫn hiện, vì chép là việc chính với ô chỉ đọc.
- `pin-input`: mỗi ô số mang `readonly`.

### 3.2 Invalid, warning, success

- `aria-invalid="true"`: viền danger đã có trên `at-input`, `at-textarea`, `at-select__control`. Thêm cho phần bọc ngoài khi viền nằm ở phần bọc (`at-tags-input`, `at-pin-input` tô viền từng ô).
- Mới: `[data-validation="warning"]` và `[data-validation="success"]` dùng viền `--at-color-warning` / `--at-color-success`. Không thêm icon.
- `form-field`: thông báo `at-field__error` đã có. Phần tử `at-field__message` (đã có) nhận thêm `data-validation="warning|success"` để làm thông báo không phải lỗi; màu chữ dùng `--at-color-warning-light-text` / `--at-color-success-light-text` (đã đạt 4.5:1). Khai báo `invalid` trên `form-field` trỏ tới `at-field__error`.

### 3.3 Disabled còn thiếu

`search`, `pin-input`, `password-input`, `tags-input`, `fieldset`, cùng các picker và `combobox`, `multi-select`. Đa số chỉ cần khai báo, vì `at-input:disabled` đã có; phần bọc ngoài và các nút bên trong mờ theo bằng `:has(:disabled)`. `fieldset[disabled]` vốn khoá mọi control con (HTML gốc), chỉ cần làm mờ legend.

## 4. Hành vi JS chung cho read-only và disabled (đợt 1, mở rộng ở đợt 2)

### 4.1 Bảo vệ read-only (behavior mới)

Đặt trong `@adtrue/js`, áp dụng cho mọi phần tử có `aria-readonly="true"` thuộc control của DS. Không cần thuộc tính `data-at-*` riêng:
- chặn `click`, `keydown` (Space, phím mũi tên, Home, End) và `input`/`change` làm đổi giá trị trên checkbox, radio, switch, chip, segmented, swatch, slider, range-slider, card chọn, `<select>`;
- giữ focus và cho phép Tab đi qua; trình đọc màn hình đọc là "read only".

**Khi không có JavaScript:** control vẫn đổi được trên màn hình, nhưng server phải bỏ qua giá trị gửi lên. Mục "Without JavaScript" của từng component ghi rõ điều này, kèm khuyến nghị: trang không có JS thì hiển thị giá trị chỉ đọc dạng chữ (`description-list`) thay vì control.

### 4.2 Control có lớp nổi tôn trọng read-only và disabled

Các behavior `datepicker`, `daterange`, `datetimepicker`, `monthpicker`, `timepicker`, `combobox`, `multiselect`, `tags-input`, `upload`, `number-input`, `password-input`, `pin-input`:
- không mở panel, không đổi giá trị khi ô có `readonly`, `aria-readonly` hoặc `disabled`;
- kiểm tra lại mỗi lần người dùng thao tác, không chỉ lúc init, để đổi thuộc tính sau khi trang đã chạy vẫn có tác dụng.

## 5. Điều hướng: disabled và selected (đợt 1)

- **Markup mục bị khoá:** mục là link thì **bỏ `href`** và đặt `aria-disabled="true"`; mục là nút thì dùng `disabled`. Áp dụng cho:
  - `sidebar`, `topbar`, `bottom-nav`, `section-nav`;
  - `tabs` (tab dạng link; tab dạng nút dùng `disabled`);
  - `pagination` (Trước / Sau ở trang đầu và trang cuối);
  - `stepper` (bước chưa tới không bấm được);
  - `quick-filter`;
  - `dropdown-menu`, `command-palette`, `color-scheme` (`aria-disabled` trên mục menu hoặc option).
- **CSS:** màu `--at-color-text-subtle`, con trỏ `not-allowed`, không hover, không có viền focus vì mục không focus được. Trong menu và command palette, JS bỏ qua mục bị khoá khi di chuyển bằng phím mũi tên.
- **Lint `AT-ARIA-01`:** thêm điều kiện "link có `aria-disabled="true"` không được có `href`" cho các root trên. Ghi vào phần `aria` của meta với thông báo rõ ràng.
- **Selected còn thiếu:**
  - `topbar`: `aria-current="page"` trên mục điều hướng;
  - `dropdown-menu`: mục `menuitemradio` / `menuitemcheckbox` có `aria-checked="true"` và dấu tích;
  - `pagination`, `command-palette`: đã có CSS, chỉ cần khai báo.

## 6. Control chọn (đợt 2)

checkbox, radio, switch, chip, segmented, swatch, slider, range-slider, radio-card, checkbox-card.

- **readonly:** `aria-readonly="true"` trên input. Hình: giữ đúng trạng thái đang chọn, không mờ. Phần tô của ô (box, track, nền chip) dùng `--at-color-bg-readonly`, viền `--at-color-border`; dấu tích hoặc núm giữ màu primary nếu đang chọn. Không có hover. Hành vi theo mục 4.1.
- **invalid:** `aria-invalid="true"` trên input, hoặc trên `fieldset` với nhóm radio/checkbox. Viền box, track hoặc card dùng `--at-color-danger`. Thông báo lỗi nằm trong `at-field__error` của nhóm.
- **disabled:** đã có ở phần lớn; thêm cho radio-card và checkbox-card nếu thiếu (đã có `disabled` trong meta), swatch.

## 7. Control có lớp nổi và loading (đợt 2)

- **combobox, multi-select, select, date-picker, time-picker, date-range-picker, date-time-picker, month-picker, tags-input, file-upload:** read-only và disabled theo mục 3 (hình) và 4.2 (hành vi). `file-upload` chỉ đọc nghĩa là hiện danh sách file đã có, ẩn vùng kéo thả và nút chọn file, ẩn nút xoá từng file.
- **loading** (`aria-busy="true"`):
  - `icon-button`: spinner 16px thay icon, như `at-btn[aria-busy]`;
  - `search`, `combobox`, `multi-select`, `tags-input`: spinner 16px ở cuối ô, thay nút xoá hoặc mũi tên trong lúc tải gợi ý. `aria-busy` đặt trên phần bọc (`at-search`, `at-combobox`…), không đặt trên `<input>`;
  - `file-upload`: `aria-busy` trên từng dòng file đang tải lên, kèm `at-progress` có sẵn.
- **React:** prop `loading?: boolean` (sinh ra `aria-busy`) cho `IconButton`, `Search`, `Combobox`, `MultiSelect`, `TagsInput`. Prop `readOnly`, `disabled` đi thẳng xuống `<input>` như hiện nay. Các component tự dựng (`Select` nếu cần `aria-readonly`, các card chọn) nhận `readOnly` và tự viết `aria-readonly`.

## 8. State dữ liệu (đợt 3)

table, list, tree, chart, description-list, timeline, stat-strip, metric, schedule: mỗi component cần `empty`, `skeleton` và `error`.

- **Markup:** ghép từ component có sẵn, không tạo class mới, trừ khi cần chỗ đặt:
  - `empty`: `at-empty` đặt trong vùng dữ liệu (component này hiện không có biến thể nhỏ, và bước này không thêm). Với table là một dòng `<td colspan>` như `table/examples/empty.html` đang làm.
  - `skeleton`: vùng dữ liệu có `aria-busy="true"`, bên trong là `at-skeleton` mô phỏng hình dạng thật (3–5 dòng của table hoặc list, khối cột của chart, ô số của metric và stat-strip).
  - `error`: `at-alert` danger, nút "Thử lại" (`at-btn--sm`) đặt trong `at-alert__body`, vì `at-alert` không có phần tử actions và bước này không thêm. Alert đặt ở chỗ của nội dung.
- **CSS:** chỉ thêm khi cần chỗ đặt, ví dụ ô `td` chứa empty hoặc error không có padding thừa, hay skeleton trong `at-stat-strip` giữ đúng chiều cao để không giật khi dữ liệu về. Không có màu mới.
- **Ví dụ:** mỗi component có ba khối trong `states.html`, kèm tiêu đề "Rỗng", "Đang tải" và "Lỗi tải".
- **React:** không thêm prop. Docs có ví dụ ghép tương ứng.

## 9. `at-media--error` (đợt 3)

`media-thumb` có `--processing` và `--error`, đều là trạng thái của file media. Hướng xử lý:
- markup mới: `data-state="processing"` / `data-state="error"` trên `at-media` (state riêng của component, `id: "custom"`);
- hai modifier cũ đưa vào `deprecated` (`since: "1.22.0"`, `use: data-state`), vẫn chạy; lint cảnh báo qua cơ chế deprecated sẵn có;
- xoá mục `--error` khỏi danh sách nợ;
- trong `@adtrue/react`, `MediaThumb` nhận `state?: "processing" | "error"` và chuyển sang viết `data-state`.

## Test

- Test độ phủ của bước 1 tự xác nhận: mỗi mục nợ được làm xong phải bị xoá khỏi `state-debt.json`, nếu không test đỏ.
- Đợt 1 thêm test "data-state attrs are real classes" (mục 1).
- Test trình duyệt mới (`packages/css/test/browser/states.spec.ts`), mỗi dòng dưới đây là một test:
  - ô `at-input[readonly]`: nền khác ô thường và khác ô disabled; chữ đạt 4.5:1 ở cả hai chế độ màu;
  - checkbox `aria-readonly`: click và Space không đổi `checked` (có JS);
  - date-picker `readonly`: click hoặc Enter không mở lịch; `disabled` cũng vậy;
  - number-input `readonly`: không thấy nút tăng giảm; nút chép của input vẫn thấy;
  - link điều hướng bị khoá: không có `href`, không nhận focus;
  - menu: phím mũi tên bỏ qua mục `aria-disabled`;
  - icon-button `aria-busy`: không bấm lại được, spinner hiện;
  - table skeleton: chiều cao vùng dữ liệu bằng chiều cao khi có 3 dòng thật (±4px).
- Lint: test cho điều kiện "link `aria-disabled` không có `href`".
- Ảnh mẫu giao diện: `basic.html` không đổi. Nếu có ảnh lệch, đó là lỗi cần xem, không phải cập nhật ảnh mẫu cho xong.

## Phát hành

Ba bản minor (1.20.0, 1.21.0, 1.22.0), mỗi bản một changeset. Changeset ghi số mục nợ còn lại sau đợt đó. Bản 1.22.0 ghi "danh sách nợ đã rỗng". Changelog đợt 1 nhắc riêng thay đổi hiển thị của các ô `readonly` đang có (phát hiện 7 ở trên).

## Phần để người làm tự quyết

- Hình dạng skeleton cụ thể của từng component (số dòng, độ rộng khối), miễn giữ đúng chiều cao.
- Cách gom selector `:has()` cho phần tương tác bị ẩn, miễn mỗi selector chỉ có một class (đúng quy tắc của `registry.test.ts`) hoặc ghi rõ lý do nếu cần ngoại lệ.
- Thứ tự làm các component trong cùng một đợt.

## Quyết định do người viết spec đặt (cần bạn xem)

1. **Control chọn chỉ đọc cần JS.** Không có JS thì vẫn đổi được trên màn hình; server phải bỏ qua giá trị đó. Có thể làm cách khác bằng `disabled` cộng `<input type="hidden">`, nhưng khi đó control bị mờ và không đọc được như chỉ đọc, sai với nghĩa của state.
2. **Mục điều hướng bị khoá phải bỏ `href`** thay vì chặn bằng JS. Cách này chạy được cả khi không có JS và rõ nghĩa hơn.
3. **Ô chỉ đọc vẫn giữ nút chép.**
4. **`warning` và `success` làm luôn cho họ ô nhập dùng chung**, dù chỉ là state khuyến nghị.
5. **`at-media--processing` cũng chuyển sang `data-state`**, dù chỉ `--error` bị cấm, để hai trạng thái của cùng một component dùng chung một cách viết.
6. **Chia làm ba bản phát hành** thay vì một.
