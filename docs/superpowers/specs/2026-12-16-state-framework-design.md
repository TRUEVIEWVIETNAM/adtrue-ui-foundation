# Khung state: bộ trạng thái chuẩn, ma trận bắt buộc và test độ phủ

Ngày: 2026-12-16. Bước 1 của lộ trình làm giàu design system (đã thống nhất trong hội thoại ngày 2026-12-16):

1. **Khung state** (spec này).
2. Bổ sung state cho component hiện có (read-only cho nhóm input là chỗ hở lớn nhất).
3. Thêm component còn thiếu so với Carbon và Ant Design, cùng các pattern còn thiếu.
4. Rà component "tự chế" (ví dụ `quick-filter`, `preset`) và quy về component chuẩn.

## Vì sao

Chỗ thiếu đang được phát hiện muộn, lúc đội AdTRUE Cloud dựng màn thật (ba đợt góp ý gần nhất). Một nửa số chỗ thiếu không phải thiếu component mà là **component có nhưng thiếu state**: ô nhập không có read-only, bảng không ghi rõ khi rỗng hay khi lỗi trông thế nào, nút có loading nhưng ô chọn thì không.

Hiện trạng (đọc từ registry, phiên bản 1.18.0):

- `ComponentMeta.states` (`packages/css/src/registry/types.ts`) chỉ là danh sách `{ attr, values?, meaning }` tự do. **59/102 component khai báo rỗng**, kể cả những component rõ ràng có `disabled` trong CSS (18 thư mục CSS có `:disabled`/`[disabled]`/`aria-disabled`, nhưng chỉ 5 meta khai báo `disabled`).
- Không có tên state chuẩn: cùng ý "đang chọn" có `aria-current`, `aria-selected`, `aria-pressed`, `checked`, `data-state`; điều đó đúng về ARIA, nhưng không có chỗ nào nói component nào phải có "đang chọn".
- **Read-only không tồn tại** trong CSS (không có `[readonly]`, `:read-only`, `aria-readonly`).
- Không có test nào đỏ khi component thiếu state. Test hiện có chỉ đòi mỗi component có ví dụ `states` (`packages/css/test/registry.test.ts`), không kiểm nội dung ví dụ.
- `media-thumb` dùng modifier cho trạng thái (`--error`, `--disabled`) thay vì thuộc tính.

## Mục tiêu

1. Một **bộ state chuẩn** có tên cố định, mỗi state có đúng một cách viết HTML cho từng loại phần tử, và quy tắc hiển thị chung.
2. Một **ma trận bắt buộc** theo nhóm component: nhóm nào phải có state nào.
3. **Test độ phủ** trong `pnpm check`: thiếu state bắt buộc mà không ghi lý do miễn thì đỏ.
4. Một trang docs **States** cho người và một file `ai/foundations/states.md` cho AI, sinh từ registry.
5. Làm được mà không phải sửa xong mọi component ngay: các chỗ hở hiện có được ghi vào một **danh sách nợ** chỉ được phép co lại (bước 2 trả nợ).

## Không làm trong bước này

- Không thêm state mới vào component nào (việc của bước 2), trừ khi cần để chứng minh khung chạy được: bước này **không** sửa CSS component.
- Không đổi markup hay class đang có, không breaking change. `media-thumb--error/--disabled` để nguyên, chỉ ghi vào danh sách nợ.
- Không làm component mới, không đụng nhóm `agent` ngoài việc gắn tên chuẩn cho state đã có (nhóm này có mô hình state riêng: running, streaming, done…).
- Không đặt thiết kế thị giác chi tiết cho từng component; spec chỉ đặt quy tắc chung (mục "Quy tắc hiển thị").

## Phản mục tiêu (làm xong mà như thế này là hỏng)

- Test xanh nhờ miễn trừ tràn lan. Mỗi miễn trừ phải có lý do song ngữ cụ thể, không chấp nhận lý do chung chung ("không cần").
- Thêm class trạng thái kiểu `at-input--error`, `is-disabled`. State luôn là thuộc tính HTML/ARIA.
- Danh sách nợ chỉ tăng không giảm.

## Cách làm đã chọn

**Các hướng đã cân nhắc:**

| Hướng | Được | Mất |
|---|---|---|
| A. Chỉ viết tài liệu (trang States + checklist trong AGENTS.md) | Nhanh, không đụng code | Không gì giữ được; đúng tình trạng hiện nay |
| **B. Tên chuẩn trong meta + ma trận theo nhóm + test độ phủ + danh sách nợ (chọn)** | Tự động phát hiện thiếu; dựa trên registry sẵn có; component mới bị chặn ngay từ đầu | Phải gắn tên chuẩn cho state đã khai báo; có thêm một file nợ phải giữ |
| C. Test thị giác: chụp mọi component × mọi state | Bắt được cả lỗi hiển thị | Nặng, chậm, và vẫn cần B để biết "mọi state" là gì |

Chọn B; C để sau, có thể dựng trên B khi cần.

## Bộ state chuẩn

Mỗi state có một `id` cố định (tiếng Anh, kebab-case). Cột "Markup" là cách viết duy nhất được chấp nhận; khi có nhiều dòng thì chọn theo loại phần tử.

### Tương tác (dùng pseudo-class, không khai báo trong meta)

| id | Markup | Ghi chú |
|---|---|---|
| `hover` | `:hover` | Ô nhập không đổi viền khi hover (quyết định 2026-12-02) |
| `focus` | `:focus-visible` | Viền focus đạt 3:1 |
| `active` | `:active` | |

Ba state này nằm trong bảng để đủ bộ từ vựng, nhưng **không** đưa vào ma trận và test (không đo được bằng meta; thuộc phạm vi hướng C).

### Trạng thái điều khiển

| id | Markup | Nghĩa |
|---|---|---|
| `disabled` | `disabled` trên control gốc; `aria-disabled="true"` trên phần tử không có `disabled` (link, `div` role) | Không tương tác được, không gửi theo form |
| `readonly` | `readonly` trên `input`/`textarea`; `aria-readonly="true"` trên control tự dựng (select, combobox, picker, switch…) | Xem và chép được, không sửa được; vẫn gửi theo form |
| `loading` | `aria-busy="true"` | Đang chờ kết quả của chính control đó |
| `selected` | `checked` (radio, checkbox); `aria-selected="true"` (option, tab, dòng bảng); `aria-pressed="true"` (nút bật tắt); `aria-current="page\|step\|true"` (link điều hướng) | Mục đang chọn hoặc đang đứng |
| `indeterminate` | thuộc tính `indeterminate` (JS) và `aria-checked="mixed"` | Chọn một phần |
| `expanded` | `aria-expanded="true"`; `open` trên `details`/`dialog` | Đang mở |

### Kiểm tra giá trị

| id | Markup | Nghĩa |
|---|---|---|
| `invalid` | `aria-invalid="true"` + `aria-describedby` trỏ tới thông báo | Giá trị sai, chặn gửi |
| `warning` | `data-validation="warning"` + `aria-describedby` | Giá trị hợp lệ nhưng nên xem lại; không chặn gửi |
| `success` | `data-validation="success"` | Đã kiểm tra và hợp lệ (ví dụ mã đã xác thực) |

`warning` và `success` là thuộc tính mới (`data-validation`), vì ARIA không có giá trị tương ứng. Không dùng `aria-invalid` cho hai trạng thái này.

### Trạng thái dữ liệu (cho vùng hiển thị dữ liệu)

| id | Markup | Nghĩa |
|---|---|---|
| `empty` | Phần tử con `at-empty` (sửa ở bước 2: bản đầu ghi nhầm `at-empty`) (hoặc biến thể nhỏ của component) đặt trong vùng dữ liệu | Không có dữ liệu, hoặc lọc ra không còn gì |
| `skeleton` | `aria-busy="true"` trên vùng dữ liệu + `at-skeleton` thay chỗ nội dung | Tải lần đầu |
| `error` | Phần tử con `at-alert` màu danger (hoặc `at-empty` có nút "Thử lại") trong vùng dữ liệu | Tải lỗi |
| `overflow` | Không có markup riêng; dùng ví dụ `longtext` mà mọi component đã có (`data-at-longtext`, harness đã hỗ trợ) | Chữ dài, nhiều dòng, số lớn |

### State riêng của component

State không thuộc bảng trên (ví dụ `data-series` của `schedule`, `data-dragging` của `drag-handle`, `data-state="streaming"` của `message`) khai báo với `id: "custom"`. Không bị test ép, chỉ cần có `meaning`.

## Quy tắc hiển thị chung

Bước 2 dùng các quy tắc này khi thêm state cho từng component. Token dùng lại token đã có. Chỉ thêm token mới cho read-only.

- **disabled:** độ mờ và màu như `at-input:disabled` hiện nay; con trỏ `not-allowed`; không có hover. Không cần đạt tương phản AA (WCAG miễn cho control bị vô hiệu hoá). Khi lý do không hiển nhiên, đặt tooltip giải thích trên phần tử bọc ngoài (bước 3 có pattern Disabled states).
- **readonly:** chữ giữ nguyên màu thân (đạt 4.5:1, chép được), nền `--at-color-bg-readonly` (token mới, nhạt hơn bề mặt một bậc, hai chế độ sáng và tối), viền trong suốt. Ẩn các phần tương tác: mũi tên của select, nút xoá, nút tăng giảm số, icon lịch. Con trỏ `default`, vẫn nhận focus và đọc được bằng trình đọc màn hình. Read-only phải **phân biệt được bằng mắt** với disabled và với ô thường.
- **loading:** control giữ nguyên kích thước; spinner 16px thay icon cuối (ô nhập) hoặc thay icon đầu (nút); không bấm lại được khi đang chạy.
- **invalid / warning / success:** viền và chữ thông báo dùng `--at-color-danger` / `--at-color-warning` / `--at-color-success` (đều đã đạt 3:1 cho viền). Thông báo luôn có chữ, không chỉ dựa vào màu. Icon trạng thái ở cuối ô là tuỳ chọn.
- **selected:** theo quy định màu sẵn có: màu đậm cho mục đang chọn.
- **empty / error / skeleton:** theo trang `ui-patterns/empty-states` và `ui-patterns/loading` đã có.

## Ma trận bắt buộc

Theo `group` của registry. Bảng chỉ đặt **mặc định**; từng component có thể thêm state bắt buộc hoặc ghi miễn trừ kèm lý do.

| Nhóm | Bắt buộc | Khuyến nghị (hiện trên trang States, không làm test đỏ) |
|---|---|---|
| `action` | `disabled`, `loading` | `selected` (nút bật tắt) |
| `input` | `disabled`, `readonly`, `invalid` | `warning`, `success`, `loading` |
| `data` | `overflow` | `selected` |
| `navigation` | `selected`, `disabled` | `overflow` |
| `feedback` | `overflow` | |
| `overlay` | `overflow` | `loading` |
| `layout` | (không) | `overflow` |
| `agent` | (không) | |

Mặc định riêng cho từng component, ghi trong meta của chúng:

- `combobox`, `multi-select`, `search`, `file-upload`, `tags-input`: thêm `loading` (nguồn dữ liệu không đồng bộ).
- Vùng dữ liệu `table`, `list`, `tree`, `chart`, `description-list`, `timeline`, `stat-strip`, `metric`, `schedule`: thêm `empty`, `skeleton`, `error`. Các component hiển thị đơn lẻ (`badge`, `avatar`, `tag`, `kbd`…) không có những state này, nên không đặt vào mặc định của nhóm `data` để tránh miễn trừ hàng loạt.
- `button-group` (chỉ là khung chứa nút): miễn `disabled` và `loading`, kèm lý do.
- Component `input` không phải ô nhập (`form-field`, `fieldset`, `form-actions`, `preset`, `swatch`) miễn `readonly` và/hoặc `invalid` kèm lý do. Riêng `form-field` và `fieldset` là nơi hiển thị thông báo `invalid` cho control bên trong, nên phải khai báo `invalid`.

## Thay đổi registry

```ts
// packages/css/src/registry/types.ts
export type StateId =
  | "disabled" | "readonly" | "loading" | "selected" | "indeterminate" | "expanded"
  | "invalid" | "warning" | "success"
  | "empty" | "skeleton" | "error" | "overflow"
  | "custom";

export interface ComponentState {
  id: StateId;             // mới, bắt buộc
  attr: string;            // giữ nguyên; với state dữ liệu ghi class con, ví dụ "at-empty-state"
  values?: string[];
  meaning: string;
}

export interface ComponentMeta {
  // ...giữ nguyên
  /** Thêm vào ma trận mặc định của nhóm. */
  requiredStates?: StateId[];
  /** Bỏ khỏi ma trận, phải có lý do. */
  stateExemptions?: { id: StateId; reason: Bilingual }[];
}
```

Ma trận nhóm và bảng markup hợp lệ của từng state nằm trong một file mới `packages/css/src/registry/states.ts`. Test, trang docs và `tools/ai-gen` đều đọc từ file này.

Gắn `id` cho các state đang khai báo. Đây là việc cơ học, làm trong bước này: `aria-current` / `aria-selected` / `aria-pressed` / `checked` là `selected`; `aria-invalid` là `invalid`; `aria-busy` là `loading`; `disabled` là `disabled`; `open` / `aria-expanded` là `expanded`; `indeterminate` là `indeterminate`; `data-state`, `data-*` khác là `custom`.

## Test độ phủ

File mới `packages/css/test/states.test.ts`, chạy trong `pnpm check`:

1. **Đủ state bắt buộc:** mỗi component có đủ (ma trận nhóm + `requiredStates` − `stateExemptions`), hoặc chỗ thiếu nằm trong danh sách nợ.
2. **Markup đúng chuẩn:** mỗi state có `id` khác `custom` dùng một trong các markup hợp lệ ở bảng trên.
3. **CSS có thật:** với state dạng thuộc tính, CSS của component có selector cho thuộc tính đó (ví dụ `[aria-readonly="true"]` hoặc `:read-only`). Nếu kiểu dáng đến từ quy tắc chung trong `base.css`, khai báo điều đó trong `states.ts`.
4. **Ví dụ có thật:** file ví dụ `states` của component chứa markup của từng state đã khai báo. Với state dữ liệu, ví dụ phải chứa class con tương ứng. Riêng `overflow` được kiểm bằng ví dụ `longtext` có sẵn, vì test hiện có đã bắt buộc mỗi component phải có ví dụ này.
5. **Miễn trừ có lý do:** `reason.vi` và `reason.en` không rỗng và dài tối thiểu 20 ký tự.
6. **Không có class trạng thái:** không modifier nào tên `disabled`, `readonly`, `loading`, `error`, `invalid`, `active`, `selected`, trừ khi nằm trong danh sách nợ (hiện có `media-thumb`).
7. **Danh sách nợ chỉ co lại:** mỗi mục trong `packages/css/src/registry/state-debt.json` phải đang còn thiếu thật. Khi chỗ thiếu đã được bổ sung mà mục vẫn còn trong danh sách thì test đỏ, buộc xoá mục đó.

`state-debt.json` có dạng `{ "<component>": ["readonly", "loading"] }` và được **sinh một lần** bằng script khi làm bước này. Sau đó chỉ được sửa tay để xoá mục.

Lint (`packages/lint`): thêm cảnh báo khi markup của app dùng class trạng thái tự chế trên class `at-*` (`at-input--error`, `at-btn--disabled`, `is-active`…), gợi ý thuộc tính chuẩn. Nếu cơ chế quy tắc hiện có của lint không cho làm việc này gọn, để sang bước 2 và ghi lại.

## Docs

- Trang mới **States** trong nhóm Foundations, đặt sau Typography: `/foundations/states/` (tiếng Anh) và `/vi/foundations/states/`. Tiêu đề h1 "States" ở cả hai bản (đúng quy tắc tên tiếng Anh).
- Nội dung trang:
  1. bảng bộ state chuẩn (markup, nghĩa, quy tắc hiển thị);
  2. ma trận theo nhóm;
  3. **lưới component × state** sinh từ registry. Mỗi ô có một trong bốn dạng:
     - ✓: đã có, ô dẫn tới ví dụ;
     - "Miễn": kèm lý do khi hover hoặc focus;
     - "Thiếu": nằm trong danh sách nợ;
     - để trống: state không áp dụng cho component.

  Lưới đọc được trên điện thoại (cuộn ngang, cột tên component dính trái).
- Mục "States" trên trang từng component (`section="states"`) hiện thêm tên state chuẩn và các state còn thiếu.
- `tools/ai-gen` sinh thêm:
  - file `ai/foundations/states.md`;
  - trường `states[].id` trong `ai/components.json`;
  - dòng "Missing states: …" trong `ai/components/<name>.md` khi còn nợ;
  - một quy tắc mới trong `ai/rules.md`: "State là thuộc tính, không phải class. Dùng đúng markup trong `ai/foundations/states.md`. Không tự vẽ state mà component chưa có; báo thiếu thay vì tự chế."

## Phát hành

Bản minor 1.19.0, không có breaking change. Changelog ghi: khung state, trang States, token `--at-color-bg-readonly` (chỉ khai báo, chưa component nào dùng tới bước 2), cảnh báo lint mới.

## Phần để người làm tự quyết

- Giá trị cụ thể của `--at-color-bg-readonly` ở chế độ sáng và tối, miễn đạt 4.5:1 với chữ thân và phân biệt được với nền disabled.
- Cách `ComponentDoc.astro` vẽ lưới, và vị trí của `states.ts` trong registry.
- Lý do miễn trừ cụ thể cho từng component khi gắn `id` (theo nguyên tắc ở mục ma trận).
- Ngưỡng 20 ký tự cho lý do miễn trừ có thể chỉnh nếu thấy vướng, miễn vẫn chặn được lý do rỗng hoặc chép lại.

## Quyết định do người viết spec đặt (chưa được hỏi riêng)

- Thuộc tính `data-validation="warning|success"` cho hai state warning và success.
- Read-only dùng nền riêng và viền trong suốt (thay vì giống ô thường như Mantine).
- Nhóm `agent` không có state bắt buộc ở bước này.
- Danh sách nợ thay vì sửa hết trong một lần.
