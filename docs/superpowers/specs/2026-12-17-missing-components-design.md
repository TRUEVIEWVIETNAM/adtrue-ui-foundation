# Bổ sung component và pattern còn thiếu (so với Carbon và Ant Design)

Ngày: 2026-12-17. Bước 3 của lộ trình làm giàu design system. Kế thừa:
- bước 1 `2026-12-16-state-framework-design.md`: bộ state chuẩn, ma trận state bắt buộc theo nhóm, test độ phủ;
- bước 2 `2026-12-16-state-debt-design.md`: nợ state đã về `{}` (commit `2c06d26`).

Bước 4 (rà các component "tự chế" và quy về component chuẩn) làm **sau** bước này.

## Vì sao

Đội dựng màn AdTRUE, người hay AI, vẫn gặp cảnh "không có component này" nên tự chế: link mỗi màn một kiểu, chữ dài cắt bằng CSS riêng, xác nhận xoá nhỏ phải mở modal, chọn tỉnh/quận bằng hai select. Ba đợt góp ý AdTRUE Cloud cho thấy chỗ thiếu bị phát hiện muộn, lúc đã dựng màn thật. Bước này lấp các chỗ thiếu đã biết, theo một danh mục đối chiếu công khai. Nhờ vậy câu hỏi "DS đã có X chưa" luôn có câu trả lời.

## Hiện trạng

- Repo có 102 component và 11 trang UI pattern. Bộ cơ bản đã ngang Carbon và Ant: phần lớn mục của hai hệ đã có tương đương (xem danh mục, mục 2).
- Chưa có mục nào trong danh sách thiếu. Không có `at-link`, `at-text`, toggletip, popconfirm hay result. Link chỉ có kiểu bên trong `at-prose` (`color: var(--at-color-link)`).
- **Có sẵn để dựng lên trên:**
  - token `--at-color-link`;
  - behavior `copy` (`[data-at-copy]`, báo "Đã chép" qua `role=status`);
  - behavior `details-overlay`: popover và menu dựa trên `<details>`, có Esc, bấm ra ngoài để đóng, trả focus;
  - `spinner`, `theme-icon`, `error-page`;
  - `spoiler`, để thu gọn hoặc mở rộng nội dung dài.
- **Khung state tự áp lên component mới.** Component mới phải khai báo đủ state bắt buộc của nhóm, nếu không `pnpm check` đỏ:
  - action: disabled, loading;
  - input: disabled, readonly, invalid;
  - navigation: selected, disabled;
  - data, feedback, overlay: overflow.

## Mục tiêu

1. Có **danh mục đối chiếu** (mục 2): mỗi component của Carbon và Ant được ghi là đã có (kèm tên ở AdTRUE), thuộc đợt nào, hay bỏ (kèm lý do).
2. Mọi component mới đạt cùng một **định nghĩa xong** (mục 3), kiểm bằng test chứ không bằng tay.
3. Phát hành theo bốn đợt 3a, 3b, 3c, 3d. Mỗi đợt tự đứng được, `pnpm check` xanh, và là một bản minor riêng.
4. Không breaking change.

## Không làm

- Rà và gộp component tự chế (`quick-filter`, `preset`, `status-dot`, `metric`, `swatch`…): bước 4.
- Rate, QR code, Watermark, Masonry, Gantt chart, Fluid form (nhãn nằm trong ô): không có màn AdTRUE nào cần. Ghi "bỏ" trong danh mục; mở lại khi có màn thật.
- Theme thứ ba (Gray), bộ pictogram, Web Components, bộ kit Figma: ngoài phạm vi component.
- Title/heading riêng kiểu Ant `Typography.Title`: tiêu đề đã có `page-header`, `card__title`, và `at-prose` cho nội dung dài.

## Cách làm đã chọn

| Hướng | Được | Mất |
|---|---|---|
| A. Một spec chi tiết cho toàn bộ ~22 component | Nhìn được hết một lần | Thiết kế đợt sau dựa trên đoán; spec rất dài; sai ở đợt đầu lan sang cả bước |
| **B. Một spec chung + spec ngắn cho từng đợt (chọn)** | Phần chung (danh mục, định nghĩa xong, thứ tự) chốt một lần; mỗi đợt rút kinh nghiệm từ đợt trước | Thêm một vòng duyệt spec ngắn mỗi đợt |
| C. Làm theo yêu cầu khi có màn cần | Không làm thừa | Lại phát hiện muộn, đúng vấn đề muốn tránh |

Chọn B. Spec này chốt phần chung **và** thiết kế chi tiết của đợt 3a. Các đợt 3b, 3c, 3d mỗi đợt có một spec ngắn riêng (`2026-12-xx-components-3b-design.md`…), viết sau khi đợt trước phát hành.

| Đợt | Nội dung | Vì sao nhóm thế |
|---|---|---|
| **3a** | Link, Text, Inline loading, Toggletip, Popconfirm, Result; pattern Overflow content, Status indicators | Nhẹ, chủ yếu CSS hoặc dùng lại behavior có sẵn; dùng nhiều nhất trong form và bảng |
| **3b** | Cascader, Tree select, Transfer, Inline edit; pattern Common actions | Ô nhập phức tạp, mỗi cái cần behavior JS và bàn phím theo ARIA APG |
| **3c** | Splitter / Right panel, Table nâng cao (dòng mở rộng, ẩn/hiện cột, kéo độ rộng cột, dòng tổng); pattern Dialogs, Global header | Bố cục và bảng; đụng `app-shell` và `table` có sẵn |
| **3d** | Color picker, Calendar, Image preview, Carousel, Structured list, Back-to-top, Tour, Mentions, AI label, Text toolbar | Đợt 2 của danh sách cũ; có thể tách nhỏ hơn khi viết spec 3d |

## 1. Thay đổi registry dùng chung (đợt 3a)

### 1.1. Trường `refs` trong `meta.ts`

Thêm một trường không bắt buộc:

```ts
refs?: { carbon?: string; ant?: string; mantine?: string; polaris?: string; own?: { vi: string; en: string } }
```

- Mỗi khoá là tên component tương đương ở hệ đó, ví dụ `{ ant: "Popconfirm", carbon: "—" }`. `"—"` nghĩa là đã tìm nhưng hệ đó không có component tương đương.
- `own` dành cho component riêng của AdTRUE, kèm lý do (bước 4 dùng tới).
- **Bắt buộc với component thêm từ bước 3 trở đi.** Test kiểm danh sách tên component mới, ghi trong `packages/css/src/registry/catalog.ts` (mục 2).
- Component cũ để trống; bước 4 điền.
- Trang docs của component hiện một dòng "Tương đương: Ant Popconfirm · Carbon —". `ai/components/<name>.md` có dòng `Equivalents:` tương ứng.

### 1.2. Danh mục đối chiếu `catalog.ts`

Một file dữ liệu duy nhất, mỗi dòng có dạng:

```ts
{ source: "ant" | "carbon"; name: string; status: "have" | "3a" | "3b" | "3c" | "3d" | "dropped"; adtrue?: string; reason?: { vi: string; en: string } }
```

Test giữ cho danh mục khớp với registry:
- `status: "have"` thì `adtrue` phải là component có thật trong registry.
- Dòng thuộc một đợt đã phát hành thì phải đổi thành `have` và trỏ tới component mới. Test biết một đợt đã phát hành khi registry có component mang `refs` khớp tên đó.
- `dropped` phải có `reason`.

Trang docs mới **"Coverage"** trong mục Foundations, đặt ngay sau "States", có cả hai thứ tiếng. Trang hiện bảng danh mục, lọc được theo hệ và trạng thái. Sinh thêm `ai/foundations/coverage.md`, để AI tra được "DS có component tương đương Ant X chưa" trước khi tự chế.

## 2. Danh mục (bản đầu, chốt trong đợt 3a)

Dòng `have` ghi tên component AdTRUE. Danh sách đầy đủ nằm trong `catalog.ts`; bảng dưới chỉ là phần có quyết định:

| Đợt | Mục (nguồn) |
|---|---|
| have | AutoComplete→combobox, Steps→stepper, Collapse→accordion, Descriptions→description-list, Statistic→metric, Spin→spinner, Message→toast, Anchor→section-nav, Flex/Space→stack, Segmented/Content switcher→segmented, Upload/File uploader→file-upload, Tree/Tree view→tree, Timeline, Skeleton, Drawer, Modal→dialog, Popover, Tooltip, Tabs, Tag, Badge, Pagination, Breadcrumb, Menu/Dropdown→dropdown-menu, Progress, Slider, Switch/Toggle, Table/Data table, Date picker, Time picker, Code snippet→code-block, Tile→card / radio-card, UI shell→app-shell / topbar / sidebar, Empty→empty-state, Avatar, Divider, Alert/Notification |
| 3a | Link (Carbon), Typography.Text (Ant), Inline loading (Carbon), Toggletip (Carbon), Popconfirm (Ant), Result (Ant) |
| 3b | Cascader (Ant), TreeSelect (Ant), Transfer (Ant), Typography editable / Inline edit (Ant) |
| 3c | Splitter (Ant), UI shell right panel (Carbon), Table expandable / column settings / summary (Ant Pro) |
| 3d | ColorPicker, Calendar, Image preview, Carousel, Structured / Contained list, FloatButton / BackTop, Tour, Mentions, AI label, Text toolbar |
| dropped | Rate, QRCode, Watermark, Masonry, Gantt, Fluid form; lý do: chưa có màn AdTRUE dùng |

## 3. Định nghĩa xong cho mỗi component mới (mọi đợt)

Một component mới chỉ xong khi có đủ các mục sau. Mục nào có test thì test giữ:

1. **CSS** `packages/css/src/components/<name>/<name>.css`:
   - class `at-<name>`, BEM `__element`, `--modifier`;
   - state viết bằng thuộc tính, không dùng modifier bị cấm;
   - đạt WCAG AA ở cả nền sáng và tối;
   - có `forced-colors` khi màu mang nghĩa.
2. **`meta.ts`**:
   - nhóm, `use` và `avoid` có trỏ sang component lân cận nên dùng thay;
   - đủ state bắt buộc của nhóm, hoặc miễn kèm lý do;
   - luật `aria`, `refs`, `noJs`;
   - `behavior` nếu có JS.
3. **Ví dụ** `examples/basic.html`, `states.html`, và `longtext.html` khi nhóm bắt buộc `overflow`. Ví dụ dùng dữ liệu AdTRUE thật (màn hình, chiến dịch, playlist), chữ tiếng Việt.
4. **JS** khi cần: behavior trong `packages/js/src/behaviors/`, dùng lại `details-overlay`, `copy`, `overlay` trước khi viết mới. Không JS thì vẫn dùng được (`noJs` nói rõ cách).
5. **React** `packages/react/src/components/<name>.tsx`, có bản React cho mọi ví dụ HTML (test parity đã giữ). Prop cho state theo quy ước bước 2 (`disabled`, `readOnly`, `invalid`, `loading`).
6. **Docs**: trang component tự sinh từ meta ở cả hai thứ tiếng; tên tiếng Anh giữ nguyên (`title.en`).
7. **Lint**: một luật cho cái bẫy dùng sai đã biết của component (mỗi component trong mục 4 nêu rõ). Không có bẫy nào thì không thêm luật.
8. **`pnpm ai`** sinh lại `ai/`. **Changeset** minor cho `css`, `react`, cùng `js` và `lint` nếu có đổi.
9. Test trình duyệt cho hành vi và kích thước nêu trong mục 4. Ảnh mẫu `basic.html` (visual) và kiểm tra chạy cùng Tabler tự phủ component mới.

## 4. Thiết kế đợt 3a

### 4.1. Link (`at-link`, nhóm navigation)

- **Dùng khi:** link đứng riêng ngoài `at-prose`, như "Xem tất cả", "Tải mẫu CSV" hay link trong ô bảng. **Không dùng khi:** hành động không đổi trang (dùng `at-btn--subtle`), hoặc trong đoạn văn dài (`at-prose` đã có kiểu link).
- **Kiểu:**
  - màu `--at-color-link`, không gạch chân lúc nghỉ, gạch chân khi hover;
  - `at-link--inline`: luôn gạch chân, cho link nằm giữa câu, vì WCAG 1.4.1 yêu cầu không dựa vào màu;
  - `at-link--dimmed`: màu chữ phụ, gạch chân khi hover, cho link trong dòng meta.
  - Không có màu visited: màn admin dùng lại link liên tục, màu visited gây nhiễu.
- **Icon:** `at-link__icon`, dùng icon Tabler cỡ 16, đặt trước hoặc sau chữ.
- **Link ra ngoài:**
  - `target="_blank"` kèm icon `external-link` ở cuối, và `<span class="at-sr-only">(mở tab mới)</span>`;
  - `rel` phải có `noopener`.
- **State:**
  - `disabled`: không có `href` và có `aria-disabled="true"`, đúng phát hiện ở bước 2: link có `aria-disabled` vẫn bấm được nếu còn `href`. Kiểu chữ dùng màu disabled, con trỏ `not-allowed`.
  - `selected`: **miễn**, kèm lý do: link đứng riêng không có trạng thái đang chọn; mục đang chọn thuộc `tabs`, `section-nav`, `sidebar`.
  - `overflow`: link dài xuống dòng theo từ, không tràn ô bảng (ví dụ `longtext.html`).
- **Lint `AT-LINK-01` (lỗi):** `at-link` có `target="_blank"` mà thiếu `noopener` hoặc thiếu chữ cho người đọc màn hình biết sẽ mở tab mới. Cũng là lỗi khi `at-link` có `aria-disabled="true"` mà còn `href`.
- **React:** `<Link href external disabled dimmed inline icon>`. `external` tự thêm `target`, `rel`, icon và chữ sr-only; `disabled` tự bỏ `href`.
- **refs:** `carbon: "Link"`, `ant: "Typography.Link"`, `mantine: "Anchor"`, `polaris: "Link"`.

### 4.2. Text (`at-text`, nhóm data)

- **Dùng khi:** một đoạn chữ ngắn cần cắt "…", kẹp số dòng, đổi tông màu hoặc có nút copy, như tên chiến dịch trong ô bảng, mã màn hình hay stream key. **Không dùng khi:** đoạn văn dài (dùng `at-prose`), hoặc nội dung cần mở rộng hay thu gọn (dùng `spoiler`).
- **Modifier:**
  - `at-text--truncate`: một dòng, cắt "…";
  - `at-text--clamp`: kẹp nhiều dòng theo biến `--at-lines` (mặc định 2), đặt bằng thuộc tính `style="--at-lines: 3"`, đúng luật lint chỉ cho phép biến tuỳ chỉnh trong `style`;
  - `at-text--mono`: chữ mono, `tnum`;
  - tông `at-text--dimmed`, `at-text--danger`, `at-text--success`, `at-text--warning`, mỗi tông đạt AA trên nền surface và nền trang;
  - cỡ `at-text--xs`, `--sm`, `--lg`, theo token chữ.
- **Hiện đủ chữ khi bị cắt:** behavior `text-overflow` gắn vào `.at-text--truncate, .at-text--clamp`. Khi chữ bị cắt thật (`scrollWidth > clientWidth`), behavior đặt `title` bằng chữ đầy đủ; khi không bị cắt thì bỏ `title`. Behavior đo lại theo `ResizeObserver`. Người đọc màn hình luôn đọc đủ chữ, vì CSS chỉ cắt phần hiển thị.
- **Copy:** `at-text__copy`, một `at-icon-button` cỡ sm có `data-at-copy="<id của at-text>"`, dùng lại behavior `copy` sẵn có. Nút có `aria-label="Chép <tên trường>"`. Nút nằm ngoài vùng bị cắt, nên chữ dài không đẩy mất nút.
- **State:** `overflow` (bắt buộc) chính là truncate, clamp và longtext. `selected`: chỉ là khuyến nghị cho nhóm data, không làm.
- **Lint `AT-TEXT-01` (cảnh báo):** `at-text--clamp` có `style` đặt thuộc tính khác `--at-lines`; hoặc `at-text__copy` thiếu `data-at-copy` hay `aria-label`.
- **React:** `<Text truncate | lines={3} tone size mono copyable copyLabel>`. Prop `copyable` sinh `id` (`useId`) và nút copy.
- **refs:** `ant: "Typography.Text"`, `mantine: "Text"`, `carbon: "—"`, `polaris: "Text"`.

### 4.3. Inline loading (`at-inline-loading`, nhóm feedback)

- **Dùng khi:** báo tiến trình của một thao tác nhỏ, ngay cạnh chỗ thao tác, như "Đang lưu…", "Đã lưu", "Không lưu được" cạnh nút Lưu, ô bật tắt hay dòng bảng. **Không dùng khi:** cả vùng đang tải (dùng `skeleton` hoặc `loading-overlay`), hoặc thông báo cần đọc lại sau đó (dùng `toast` hoặc `alert`).
- **Markup:**
  - `<span class="at-inline-loading" role="status" data-state="loading|success|error">`;
  - bên trong: phần tử chỉ báo `at-inline-loading__indicator`, là `at-spinner` cỡ xs khi đang tải, icon Tabler `check` khi thành công, `alert-circle` khi lỗi;
  - và `at-inline-loading__text`.
  - Không có `data-state` thì là trạng thái nghỉ, ẩn bằng `:empty` hoặc `hidden`, do app quyết định.
- **Màu:** chữ dùng màu phụ khi đang tải, màu success-text khi thành công, danger-text khi lỗi. Icon kèm chữ, không dựa vào màu một mình.
- **Hành vi:** không có JS. App đổi `data-state` và chữ; `role=status` lo việc đọc cho người dùng màn hình. Thời gian giữ trạng thái "Đã lưu" do app quyết (gợi ý 2 giây, ghi trong trang pattern Saving).
- **State:**
  - `overflow`: chữ dài thì xuống dòng, chỉ báo luôn canh dòng đầu;
  - `loading` và `error` khai báo qua `data-state` (`custom`, với `values`).
- **Lint `AT-INLINE-LOADING-01` (lỗi):** thiếu `role="status"`.
- **React:** `<InlineLoading status="loading|success|error">Đang lưu…</InlineLoading>`, tự chọn chỉ báo theo `status`.
- **refs:** `carbon: "Inline loading"`, `ant: "—"`, `mantine: "—"`.

### 4.4. Toggletip (`at-toggletip`, nhóm overlay)

- **Dùng khi:** giải thích ngắn cạnh nhãn hoặc tiêu đề, mở bằng **bấm** (icon ⓘ), có thể chứa link hoặc nút. Ví dụ: "Lượt phát được tính khi video chạy đủ 5 giây. Xem cách tính". **Không dùng khi:** chỉ là tên của một icon-button (dùng `tooltip`), hoặc nội dung dài hay form (dùng `popover`).
- **Markup:** dựng trên `<details>`, giống `popover`, và dùng lại behavior `details-overlay`:

  ```html
  <details class="at-toggletip">
    <summary class="at-toggletip__trigger" aria-label="Giải thích Lượt phát"><svg class="at-icon">…info-circle…</svg></summary>
    <div class="at-toggletip__content" role="note">…</div>
  </details>
  ```

  - Nút kích hoạt là icon `info-circle` cỡ 16, vùng bấm tối thiểu 24×24px.
  - Nội dung rộng tối đa 280px, chữ sm, nền và bóng như `popover`.
- **Bàn phím** (từ `details-overlay`): Enter hoặc Space mở; Tab đi vào nội dung; Esc đóng và trả focus về nút ⓘ; bấm ra ngoài thì đóng. Nếu `details-overlay` còn thiếu mục nào trong danh sách này cho root mới, bổ sung ngay trong behavior đó, không viết behavior riêng.
- **State:** `overflow`: chữ dài thì xuống dòng trong khung 280px, không tràn khỏi màn hình (`float` của `overlay` đã lật vị trí).
- **Lint `AT-TOGGLETIP-01` (lỗi):** `at-toggletip__trigger` không có tên, tức thiếu `aria-label` hoặc chữ.
- **React:** `<Toggletip label="Giải thích Lượt phát">…</Toggletip>`.
- **refs:** `carbon: "Toggletip"`, `ant: "—"` (Ant dùng Popover trigger click), `mantine: "—"`.

### 4.5. Popconfirm (`at-popconfirm`, nhóm overlay)

- **Dùng khi:** xác nhận một hành động nhỏ, **lấy lại được**, ngay tại nút, như gỡ video khỏi playlist hay huỷ lịch phát một khung giờ. **Không dùng khi:** hành động không lấy lại được hoặc ảnh hưởng nhiều mục, như xoá chiến dịch hay xoá hàng loạt: dùng `confirm` (dialog). Cũng không dùng khi chẳng cần xác nhận: làm luôn rồi hiện toast kèm "Hoàn tác".
- **Markup:** dựng trên `<details>`, dùng lại `details-overlay`:

  ```html
  <details class="at-popconfirm">
    <summary class="at-popconfirm__trigger at-btn at-btn--subtle at-btn--sm">Gỡ</summary>
    <div class="at-popconfirm__content" role="dialog" aria-labelledby="pc-1-title">
      <p class="at-popconfirm__title" id="pc-1-title">Gỡ video khỏi playlist?</p>
      <p class="at-popconfirm__text">Video vẫn còn trong thư viện.</p>
      <form class="at-popconfirm__actions" method="post" action="…">
        <button class="at-btn at-btn--sm" type="button" data-at-close>Huỷ</button>
        <button class="at-btn at-btn--sm at-btn--filled" type="submit">Gỡ</button>
      </form>
    </div>
  </details>
  ```

- **Focus:** khi mở, focus vào nút **Huỷ**, để Enter vô tình không thực hiện hành động. Esc và nút Huỷ đóng và trả focus về nút kích hoạt.
  - `data-at-close` là thuộc tính mới của `details-overlay`: bấm vào thì đóng.
  - Hành động nguy hiểm dùng nút `at-btn--filled` màu danger, như `confirm` đang làm.
- **Không JS:** `<details>` vẫn mở và đóng; form vẫn gửi; nút Huỷ (`type=button`) bị ẩn bằng `data-at-js-only`, người dùng đóng bằng cách bấm lại nút kích hoạt.
- **State:**
  - `overflow`: tiêu đề và chữ dài thì xuống dòng, khung rộng tối đa 320px;
  - `loading`: nút xác nhận mang `aria-busy="true"` theo cách của `at-btn` (khuyến nghị cho overlay).
- **Lint `AT-POPCONFIRM-01` (lỗi):** `at-popconfirm__content` thiếu `role="dialog"` hoặc `aria-labelledby`.
- **React:** `<Popconfirm trigger={…} title text confirmLabel cancelLabel tone="danger" onConfirm>`. Bản React đóng sau khi `onConfirm` resolve; khi đang chờ thì nút xác nhận ở trạng thái `loading`.
- **refs:** `ant: "Popconfirm"`, `carbon: "—"`, `mantine: "—"`.

### 4.6. Result (`at-result`, nhóm feedback)

- **Dùng khi:** màn kết thúc một luồng, như "Đã gửi duyệt chiến dịch", "Nhập 120 màn hình thành công, 3 lỗi" hay "Đang xử lý video". Có icon lớn, tiêu đề, mô tả, hành động tiếp theo, và vùng phụ tuỳ chọn (ví dụ danh sách lỗi). **Không dùng khi:**
  - lỗi HTTP 403, 404, 500: dùng `error-page` (bước 4 xem có gộp không);
  - chưa có dữ liệu: dùng `empty-state`;
  - lỗi trong một khối: dùng `alert`.
- **Markup:** `<section class="at-result at-result--success">` gồm:
  - `at-result__icon`: một `at-theme-icon` cỡ xl, dạng light;
  - `at-result__title`: tiêu đề h1 khi là cả trang, h2 khi nằm trong card;
  - `at-result__text`, `at-result__actions`, và `at-result__extra`.
- **Màu là trục `color`, không phải state:** `at-result--success`, `--danger`, `--warning`, `--info`. Đang xử lý thì không có modifier: đặt `at-spinner` vào ô icon, và `role="status"` trên `at-result`. Lý do: `error` nằm trong danh sách modifier bị cấm, và đang xử lý là một state thật, nên phải viết bằng thuộc tính.
- **State:** `overflow`: tiêu đề và mô tả dài thì xuống dòng, khối rộng tối đa 560px, canh giữa.
- **Lint `AT-RESULT-01` (cảnh báo):** `at-result` thiếu `at-result__title`, hoặc không có hành động nào trong `at-result__actions` (một màn kết quả luôn cần lối đi tiếp).
- **React:** `<Result color="success" icon title actions extra>`; `processing` thay icon bằng spinner và thêm `role="status"`.
- **refs:** `ant: "Result"`, `carbon: "—"`, `polaris: "—"`.

### 4.7. Pattern Overflow content (trang `ui-patterns/overflow-content`)

Nội dung:
- **Bảng quyết định:** khi nào cắt "…", khi nào xuống dòng, khi nào kẹp nhiều dòng, khi nào mở rộng (`spoiler`), khi nào dồn vào menu "…" (`dropdown-menu`).
- **Quy tắc AdTRUE:**
  - số liệu và mã (ID, stream key) không bao giờ bị cắt; mã dài thì dùng `at-text--mono` kèm nút copy;
  - tên chiến dịch hoặc màn hình trong bảng: cắt một dòng, hiện đủ qua `title`;
  - mô tả: kẹp 2 dòng;
  - nhãn nút: không cắt, rút gọn chữ.
- **Hành động trên dòng bảng:** tối đa 2 hành động hiện ra, phần còn lại vào menu "…".
- Liên kết sang `text`, `spoiler`, `dropdown-menu`, `table`, và state `overflow` trên trang States.

### 4.8. Pattern Status indicators (trang `ui-patterns/status-indicators`)

Nội dung:
- **Chọn component:** `status-dot` cho trạng thái hệ thống luôn đổi (online/offline của màn hình); `badge` cho trạng thái của một bản ghi (nháp, chờ duyệt, đang chạy, kết thúc); `alert` cho trạng thái của cả trang; `inline-loading` cho tiến trình của một thao tác.
- **Bảng trạng thái chuẩn của AdTRUE:** mỗi dòng có tên tiếng Việt, màu, icon Tabler và component dùng. Các trạng thái gồm: Đang phát, Tạm dừng, Lỗi phát, Mất kết nối, Nháp, Chờ duyệt, Đã duyệt, Từ chối, Đã lên lịch, Kết thúc.
- **Quy tắc:** không dựa vào màu một mình (luôn có chữ hoặc icon); tối đa 5 màu trạng thái trên một màn; cùng một trạng thái thì cùng màu ở mọi màn.
- Bảng trạng thái chuẩn cũng nằm trong `ai/` (trang pattern sinh sang `ai/`) để AI dùng đúng màu.

## 5. Kiểm thử của đợt 3a

- **Registry (vitest):**
  - sáu component mới có `refs` và đủ state bắt buộc;
  - `catalog.ts` khớp registry theo các quy tắc ở mục 1.2;
  - trang Coverage có ở cả hai thứ tiếng, đứng sau States.
- **Lint:** mỗi luật `AT-LINK-01`, `AT-TEXT-01`, `AT-INLINE-LOADING-01`, `AT-TOGGLETIP-01`, `AT-POPCONFIRM-01`, `AT-RESULT-01` có một ca báo và một ca im lặng.
- **Trình duyệt (Playwright, sáng và tối):**
  - `at-link` có `aria-disabled` không có `href`, và không nhận Enter;
  - `at-text--truncate` có `title` khi bị cắt và không có khi đủ chỗ, kể cả sau khi đổi độ rộng;
  - nút copy chép đúng chữ đầy đủ;
  - toggletip mở bằng Enter, đóng bằng Esc và trả focus về ⓘ;
  - popconfirm mở thì focus ở Huỷ, Esc trả focus;
  - inline loading đổi chỉ báo theo `data-state`;
  - tương phản AA của bốn tông `at-text` và bốn màu `at-result`.
- **React:** parity tĩnh hoặc trình duyệt cho mọi ví dụ. `Link external` sinh `rel` và chữ sr-only. `Popconfirm` để nút ở `loading` trong lúc `onConfirm` chờ.
- **`pnpm check` xanh.**

## 6. Rủi ro và cách giữ

- **`details-overlay` phải đổi** (focus vào Huỷ, `data-at-close`) có thể ảnh hưởng `popover` và `dropdown-menu`. Cách giữ: chỉ bật các hành vi mới khi có thuộc tính hay root tương ứng; chạy lại toàn bộ test trình duyệt của popover và menu.
- **`at-text` trùng vai với `at-prose` và `spoiler`.** Cách giữ: `use` và `avoid` trong meta trỏ chéo nhau; trang Overflow content có bảng quyết định.
- **`at-result` trùng vai với `error-page`.** Cách giữ: ghi rõ ranh giới (lỗi HTTP so với kết thúc luồng); bước 4 quyết có gộp hay không.
- **Danh mục lỗi thời.** Cách giữ: test buộc đổi `status` sang `have` khi component có `refs` khớp tên.

## 7. Phần để người lập kế hoạch tự quyết

- Thứ tự các task trong đợt 3a. Gợi ý: registry và catalog trước, rồi Link và Text, rồi Inline loading và Result, rồi Toggletip và Popconfirm (đụng `details-overlay`), sau cùng là hai trang pattern.
- Tên file ví dụ ngoài `basic`, `states`, `longtext` (ví dụ `external.html` cho link).
- Chữ cụ thể trong ví dụ, miễn là dữ liệu AdTRUE thật và tiếng Việt.
