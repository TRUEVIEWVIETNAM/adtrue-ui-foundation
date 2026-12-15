# Góp ý AdTRUE Cloud đợt 3, nhóm G: component `at-preset` (nút chọn nhanh điền form)

Ngày: 2026-12-15. Nguồn: đề xuất của pilot AdTRUE Cloud (artifact "Đề xuất component chọn nhanh"), đã duyệt kèm 9 điểm chỉnh. Kế thừa spec E (`2026-12-15-cloud-feedback-batch3e-design.md`) về cách thêm một component mới.

## Vấn đề

Nhiều form của AdTRUE Cloud có một hàng nút điền sẵn giá trị cho ô khác: khoảng ngày (7 ngày tới, Hết tháng này, Tháng sau, 30 ngày tới), khung giờ (Cả ngày, Sáng, Chiều, Tối), thứ trong tuần (Mọi ngày, T2–T6, T7, CN). DS chưa có component cho việc này, nên app dựng bằng `at-tabs--pills` hoặc `at-btn--subtle`. Kết quả:

- nút trông như chữ thường;
- không biết nút nào khớp giá trị đang có trong ô;
- không biết "Tháng sau" là ngày nào trước khi bấm;
- trình đọc màn hình đọc thành "tab".

Còn 3 chỗ loại này trong app (loại A của bảng kiểm kê). Loại B, C (lọc danh sách) dùng `at-quick-filter` đã có; loại D (chọn khung giờ để xem) được giải quyết trong decision tree.

## Quyết định

### Component `at-preset`

- **Tên và nhóm:** `name: "preset"`, `title.en: "Preset"`, `title.vi: "Chọn nhanh"`, `group: "input"`, `behavior: "preset"`.
- **React:** `Preset`, `PresetItem`.

**Markup**

```html
<div class="at-preset" role="group" aria-labelledby="pr-1-label" data-at-preset data-at-js-only hidden>
  <span class="at-preset__label" id="pr-1-label">Chọn nhanh</span>
  <div class="at-preset__list">
    <button type="button" class="at-preset__item" aria-pressed="false"
      data-at-preset-values='{"start":"2026-12-15","end":"2026-12-21"}'>
      <svg class="at-icon at-preset__check" …><use href="…#at-icon-check"/></svg>
      <span class="at-preset__body">7 ngày tới<span class="at-preset__hint">15/12 – 21/12</span></span>
    </button>
  </div>
</div>
```

**Phần tử**

- `__label`: tên nhóm, có thể kèm icon đứng trước.
- `__list`: hàng nút.
- `__item`: một nút (`<button type="button">`).
- `__body`: tên và dòng phụ của nút.
- `__hint`: dòng phụ, tuỳ chọn.
- `__check`: icon Tabler `check`, chỉ hiện khi nút đang khớp.

**Biến thể** (gộp được với nhau)

- `--sm`: mục cao 32px.
- `--tiles`: lưới ô có dòng phụ, ô cao 52px.
- `--inline`: nhãn cùng hàng với các nút.

### Giao diện (điểm chỉnh 1–5)

**Kích thước.** Theo thang của DS; bản đề xuất cao 40px và bo 10px, cả hai không có trong thang.

| Trường hợp | Chiều cao mục |
| --- | --- |
| Mặc định | 36px (`--at-size-control-md`) |
| `--sm` | 32px |
| `--tiles` | 52px |
| Điện thoại (dưới 768px) | 44px; `--tiles` vẫn 52px |

Bo góc `--at-radius-md` (8px). Chữ semibold 14px. Dòng phụ cỡ xs, màu `--at-color-text-muted`, số `tabular-nums`.

**Mục chưa khớp.** Trông như `at-btn` không biến thể:

- viền `--at-color-border-input`, nền surface;
- hover nền `--at-color-surface-hover`, như mọi nút. Không hover sang tím nhạt.

**Mục đang khớp** (`aria-pressed="true"`):

- nền `--at-color-primary-light`, viền 1px `--at-color-primary`;
- chữ và dòng phụ màu primary;
- hiện `__check`;
- không tô đặc, không viền đôi.

Mọi cặp chữ/nền đạt AA (4.5:1) ở cả chế độ sáng và tối.

**Bố cục các hàng**

- Hàng nút xuống dòng, không cuộn ngang. Khoảng cách 8px.
- `--tiles`: lưới `repeat(auto-fill, minmax(min(100%, 140px), 1fr))`, chữ canh đầu.
- `--inline`: nhãn và hàng nút trên một dòng (flex, căn giữa theo chiều dọc), xuống dòng khi hẹp.

**Focus và trạng thái khoá**

- Vòng focus giống nút.
- `disabled`: như nút bị khoá. Lý do khoá viết trong `__hint` (điểm chỉnh 5), không viết trong `title`.

**Dòng phụ** ghi khoảng giá trị bằng dấu gạch ngang en (`15/12 – 21/12`), không dùng "→" (điểm chỉnh 4). Một test của registry chặn "→" trong ví dụ.

### Hành vi JS (điểm chỉnh 6–7)

Behavior `preset`, selector `[data-at-preset]`.

**Tìm ô.**
- Phạm vi là `<form>` gần nhất của khối; khối không nằm trong form thì phạm vi là `document`.
- Mỗi khoá trong `data-at-preset-values` (JSON) là `name` của một ô trong phạm vi.
- Giá trị là chuỗi, hoặc mảng chuỗi cho nhóm checkbox và select nhiều giá trị.
- Ngày theo ISO (`2026-12-15`), giờ theo `HH:MM`.

**Bấm một nút.**
1. Với mỗi khoá, đặt giá trị cho ô:
   - Ô thuộc một picker có controller (`at-datepicker`, `at-timepicker`, `at-daterange`, …): gọi `setValue(gốc picker, …)` của `@adtrue/js`. Với `at-daterange`, gom hai khoá của cùng một gốc thành `{ from, to }`; khoá nào thiếu thì giữ giá trị hiện có.
   - Ô thường: dùng `setInputValue` cho input và textarea; tick đúng radio hoặc checkbox; chọn option của select.
2. Phát `input` rồi `change` (bubbles) trên từng ô đã đổi. Phát trên ô mang `name`, kể cả input ẩn ISO của picker.
3. Focus ở lại nút.
4. Phát `at:apply` trên gốc khối với `{ values }`. `at:apply` được thêm vào kiểu sự kiện của `emit`.

**Tính lại `aria-pressed`.**
- Lúc gắn behavior, và mỗi khi có `input` hoặc `change` trong phạm vi: nút là `true` khi mọi khoá của nó khớp giá trị hiện tại của ô; ngược lại là `false`.
- Nhóm checkbox so như tập hợp, không theo thứ tự.
- Khi gắn behavior, nút thiếu `aria-pressed` cũng được đặt.

**Hiện và gỡ.**
- Gắn xong, behavior bỏ `hidden` của khối mang `data-at-js-only`, như các component khác. Không JS thì khối ẩn, các ô vẫn nhập tay được.
- Gỡ behavior thì bỏ listener.

**Không tự thông báo.** Không tạo vùng `aria-live`: trạng thái "đã nhấn" của nút và giá trị mới trong ô là đủ. App muốn hiện tóm tắt thì nghe `at:apply`.

**Giá trị là ngày cụ thể do server tính.** Mốc tương đối (`+6d`, cuối tháng) để sau.

### React

**`Preset`**

| Prop | Kiểu | Ghi chú |
| --- | --- | --- |
| `label` | `ReactNode` | bắt buộc |
| `icon` | | icon trước nhãn, tuỳ chọn |
| `size` | `"sm"` | |
| `tiles` | `boolean` | |
| `inline` | `boolean` | |
| `onApply` | `(values: Record<string, string \| string[]>) => void` | nghe `at:apply` |

`Preset` tự sinh id cho nhãn và gắn behavior qua `useBehavior`.

**`PresetItem`**

| Prop | Kiểu |
| --- | --- |
| `values` | `Record<string, string \| string[]>` |
| `hint` | `ReactNode` |
| `disabled` | `boolean` |
| `children` | |

`PresetItem` render `aria-pressed="false"`; behavior nắm thuộc tính này sau khi gắn.

Ô React có kiểm soát vẫn nhận được giá trị, vì `setInputValue` cùng sự kiện `input` kích hoạt `onChange` của React.

### Tài liệu và tài liệu AI (điểm chỉnh 9)

**`ai/decision-tree.md`, mục "Picking a value":**
- Thêm: "Fill form fields with a common value (7 ngày tới, Sáng, T2–T6) → preset".
- Mục "Navigating" thêm loại D: "Pick one slot of a schedule to view: up to 5 → segmented, more → quick-filter `--scroll`".

**Dòng `avoid` trỏ sang preset:** thêm vào meta của tabs, segmented, quick-filter, chip, nội dung "Filling form fields with a common value (use preset)".

**Guide `ui-patterns/forms` (en/vi):** thêm một quy tắc ở mục Extending. Giá trị hay dùng của một ô hoặc cặp ô thì dùng `at-preset`. Nút ghi rõ ngày hoặc giờ ở dòng phụ, và người dùng vẫn sửa được ô sau đó.

### Ngoài phạm vi

- Nút chọn nhanh tuỳ chỉnh cho `at-daterange` (điểm chỉnh 8). Sẽ làm sau, dùng cùng định dạng `data-at-preset-values`.
- Mốc tương đối.

## Kiểm thử

**Kiểm tra trên trình duyệt, file `packages/css/test/browser/cloud-feedback-3g.spec.ts`:**
- Chiều cao: 36, 32, 52, và 44 dưới 768px.
- Mục đang khớp: viền primary, nền khác primary filled, `__check` hiện.
- Tương phản AA của chữ và dòng phụ, ở trạng thái thường và đang khớp, sáng và tối.

**Kiểm tra hành vi:**
- Date picker: bấm nút thì ô hiển thị ngày định dạng `vi` và input ẩn mang ISO.
- Time picker, ô thường, nhóm checkbox, select.
- Sự kiện `input`, `change` và `at:apply { values }` được phát.
- Sửa tay một ô thì `aria-pressed` tắt; sửa về đúng giá trị thì bật lại.
- Không JS thì khối ẩn.

**Kiểm tra khác:**
- Test của registry: không có "→" trong ví dụ của preset.
- `spec-coverage` thêm `cloudBatch3G: ["preset"]`.
- Test của ai-gen về decision tree.
- Visual baseline mới. Parity React theo harness có sẵn.
