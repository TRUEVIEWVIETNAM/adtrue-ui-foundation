# Bổ sung component, đợt 3b: Tree select, Cascader, Transfer, Inline edit, pattern Common actions

Spec chung của bước 3: `2026-12-17-missing-components-design.md`. Spec đó đã chốt phần dùng chung: trường `refs`, `catalog.ts`, trang Coverage, và **định nghĩa xong** (mục 3). Spec này chỉ thiết kế đợt 3b và không lặp lại các phần đó.

## Mục đích

Màn gán màn hình cho chiến dịch, chọn toà nhà hay khu vực, và sửa nhanh tên playlist đang được mỗi đội ghép tay từ checkbox, `<select>` và dialog. Đợt 3b đưa ra control chuẩn cho bốn tình huống đó, kèm một trang pattern gom quy tắc về hành động (nhãn, thứ tự, vị trí), để đội sản phẩm không phải tự chế nữa.

## Mục tiêu

1. Bốn component đạt định nghĩa xong của spec chung:
   - `tree-select`, `cascader`, `transfer`, `inline-edit`;
   - chạy được khi không có JS;
   - bàn phím theo ARIA APG;
   - có React, lint, catalog và ảnh mẫu.
2. Trang `ui-patterns/common-actions` có bảng nhãn hành động chuẩn của AdTRUE.
3. Sửa chỗ mâu thuẫn hiện có về sửa tại chỗ giữa `ui-patterns/forms` và `scenarios/edit`.
4. Phát hành thành một bản minor, `pnpm check` xanh, không breaking change.

## Không làm

- **Tải dữ liệu từ server bên trong component:** phân trang, tải dần, cuộn ảo (virtual scroll).
  - Component chỉ phát sự kiện `at:search` để app tự nối với server.
  - Dữ liệu được render sẵn trong markup, tối đa khoảng 500 mục.
- **Kéo thả** trong Transfer và Tree select.
- **Sửa tại chỗ nhiều ô cùng lúc** (sửa cả dòng bảng): dùng form đầy đủ, như `scenarios/edit` đã nói.
- **Cascader chọn nhiều:** cần chọn nhiều trong cây thì dùng Tree select.

## Cách làm đã chọn

| Hướng | Được | Mất |
|---|---|---|
| **A. Dựng trên những gì đã có (chọn)** | Ít JS mới, hành vi giống các control quen thuộc. Tree select dùng lại `tree` và `details-overlay`; Transfer dùng checkbox thật; Inline edit dùng `<form>` thật | Mỗi component bị giới hạn bởi khả năng của phần lõi nó dùng lại |
| B. Viết mới từng component theo API của Ant | Giống Ant, dễ chuyển code từ Ant sang | Bốn behavior lớn chạy song song với `tree`, `multiselect` và `listbox`; khó giữ chế độ không JS |
| C. Chỉ viết trang hướng dẫn ghép từ component có sẵn | Không thêm code | Đúng là tình trạng tự chế mà bước 3 muốn chấm dứt |

Chọn A. Dữ liệu tải hết một lần, theo quyết định của người dùng ("cứ thế").

## 1. Tree select (`at-tree-select`, nhóm input)

- **Dùng khi:** chọn **nhiều** mục trong dữ liệu nhiều tầng, trong một ô của form. Ví dụ: chọn màn hình theo Tỉnh/Thành → Toà nhà → Màn hình cho một chiến dịch.
- **Không dùng khi:**
  - danh sách phẳng: dùng `multi-select`;
  - chọn một mục cuối trong cây sâu: dùng `cascader`;
  - cây là nội dung chính của trang, không nằm trong form: dùng `tree` trực tiếp;
  - cần xem và rà lại danh sách đã chọn dài (hàng trăm mục): dùng `transfer`.
- **Markup:** bọc một `at-tree` có `data-at-tree-check`, dùng đúng markup của Tree hiện có:

  ```html
  <div class="at-tree-select" data-at-tree-select>
    <ul class="at-tree" data-at-tree data-at-tree-check aria-label="Màn hình">…cây checkbox như tree/check.html…</ul>
  </div>
  ```

  Có JS thì behavior dựng thêm các phần sau:
  - `at-tree-select__control`: trông như `at-select`, chứa tag mục đã chọn và nút mở;
  - `at-tree-select__content`: popover chứa ô tìm (`at-tree-select__search`) và cây;
  - cây được chuyển vào popover.

  React render sẵn control, giống cách `multiselect` "nhận" control do framework render.
- **Tag:**
  - nhánh được chọn trọn thì hiện **một** tag của nhánh ("Hà Nội (12)"), không hiện 12 tag con;
  - quá 3 tag thì gộp phần còn lại thành "+N";
  - bấm × trên tag thì bỏ chọn nhánh đó.
- **Bàn phím:** theo APG combobox có popup dạng tree.
  - control: `role="combobox"`, `aria-haspopup="tree"`, `aria-expanded`;
  - Enter, Space hoặc ↓ mở popup, focus vào ô tìm;
  - từ ô tìm, ↓ đi vào cây, ở đó behavior `tree` lo phím mũi tên và Space;
  - Esc đóng và trả focus về control;
  - Backspace trong ô tìm rỗng bỏ tag cuối.
- **Tìm:**
  - lọc theo `fold` (bỏ dấu tiếng Việt, đã có trong `packages/js/src/text.ts`);
  - hiện mục khớp cùng các nhánh cha của nó, và mở các nhánh đó;
  - không khớp mục nào thì hiện "Không tìm thấy" (`role="status"`);
  - khi có `data-at-remote`: không tự lọc, chỉ phát `at:search` với `{ query }`. App thay nội dung cây, behavior tự gắn lại.
  - `at:search` là sự kiện mới: thêm vào kiểu của `emit` trong `packages/js/src/core.ts`, và vào danh sách sự kiện trong docs và `ai/`.
- **Không JS:** cây checkbox nằm ngay trên trang, form vẫn gửi `name[]` của các checkbox.
- **State:**
  - `disabled` và `readonly`: dùng thuộc tính trên root, behavior chép sang control và các checkbox;
  - `invalid`: `aria-invalid="true"` trên root;
  - `loading`: `aria-busy="true"` trên `__content` khi đang chờ `at:search` (`data-at-remote`);
  - `overflow`: tên mục dài thì xuống dòng trong popup, tag dài bị cắt bằng `at-text--truncate`;
  - popup rộng bằng control, tối thiểu 280px, cao tối đa 360px rồi cuộn.
- **Lint:** dùng luật `aria` của meta (AT-ARIA-01): `.at-tree-select > .at-tree` cần `aria-label` hoặc `aria-labelledby`. Lý do: control lấy tên từ đó, và không JS thì cây vẫn cần tên.
- **React:** `<TreeSelect name label items value defaultValue onValueChange disabled readOnly invalid remote onSearch>`.
  - `items` có dạng `{ value, label, children? }[]`;
  - `value` là mảng các giá trị lá.
- **refs:** `ant: "TreeSelect"`, `carbon: "—"`, `mantine: "—"` (Mantine dùng Tree kèm Combobox).

## 2. Cascader (`at-cascader`, nhóm input)

- **Dùng khi:** chọn **một** mục cuối trong cây sâu cố định, mỗi tầng ít mục. Ví dụ:
  - Ngành hàng → Nhóm → Loại của nhà quảng cáo;
  - Tỉnh/Thành → Toà nhà khi tạo màn hình.
- **Không dùng khi:**
  - chọn nhiều: dùng `tree-select`;
  - một tầng: dùng `select` hoặc `combobox`;
  - người dùng biết tên mục cuối và muốn gõ thẳng: dùng `combobox` có nhóm.
- **Markup không JS:** các `<select>` nối tiếp trong một `<fieldset>`, mỗi `<select>` là một tầng và có nhãn riêng:

  ```html
  <fieldset class="at-cascader" data-at-cascader>
    <legend class="at-field__label">Ngành hàng</legend>
    <select class="at-select" name="industry[0]" aria-label="Ngành">…</select>
    <select class="at-select" name="industry[1]" aria-label="Nhóm">…</select>
    <select class="at-select" name="industry[2]" aria-label="Loại">…</select>
    <button class="at-btn at-btn--sm at-cascader__next" type="submit" name="cascade" value="1">Nạp tầng tiếp</button>
  </fieldset>
  ```

  Server render sẵn các tầng đã chọn. Mỗi `<option>` có `data-parent` trỏ tới giá trị cha, để JS có đủ dữ liệu cho mọi tầng ngay trong trang.
- **Có JS:** behavior ẩn các `<select>` và dựng:
  - `at-cascader__control`: trông như `at-select`, hiện đường dẫn "Bán lẻ / Siêu thị / Tiện lợi";
  - `at-cascader__content`: popup gồm các cột (`at-cascader__column`, `role="listbox"`), mở dần sang phải.

  Chọn mục cuối thì ghi giá trị vào các `<select>` (form gửi như khi không JS) và đóng popup. Behavior ẩn nút `at-cascader__next` ("Nạp tầng tiếp"). Repo chưa có thuộc tính kiểu "ẩn khi có JS", nên ẩn bằng class, không đặt ra thuộc tính mới.
- **Bàn phím:** không có pattern APG riêng; dùng combobox có popup listbox, mỗi cột là một listbox:
  - ↑ và ↓ đi trong cột;
  - → hoặc Enter trên mục có con thì mở cột con và focus vào mục đầu;
  - ← quay về cột cha;
  - Enter trên mục cuối thì chọn và đóng;
  - Esc đóng, trả focus về control;
  - gõ chữ thì nhảy tới mục bắt đầu bằng chữ đó (typeahead, có `fold`).
- **State:** `disabled`, `readonly`, `invalid` như `select`; `overflow`: mỗi cột rộng 180–280px, tên dài thì xuống dòng, đường dẫn dài trên control bị cắt ở **đầu** để luôn thấy mục cuối.
- **Lint:** luật `aria` của meta: mỗi `<select>` trong `.at-cascader` cần `aria-label` hoặc `aria-labelledby`.
- **React:** `<Cascader name label items value defaultValue onValueChange disabled readOnly invalid>`. `value` là mảng đường dẫn (`["retail", "supermarket", "convenience"]`).
- **refs:** `ant: "Cascader"`, `carbon: "—"`, `mantine: "—"`.

## 3. Transfer (`at-transfer`, nhóm input)

- **Dùng khi:** gán một tập lớn (hàng chục tới vài trăm mục) và người dùng cần **xem lại danh sách đã chọn**. Ví dụ: gán 120 màn hình vào chiến dịch, thêm video vào playlist.
- **Không dùng khi:**
  - dưới khoảng 15 mục: dùng `checkbox` hoặc `multi-select`;
  - dữ liệu theo nhánh và chọn theo nhánh là chính: dùng `tree-select`;
  - thứ tự quan trọng: Transfer không sắp xếp; dùng danh sách kéo thả có `drag-handle`.
- **Markup không JS:** một danh sách checkbox thật trong `<fieldset>`; mục có `checked` là mục đã chọn:

  ```html
  <fieldset class="at-transfer" data-at-transfer>
    <legend class="at-field__label">Màn hình của chiến dịch</legend>
    <ul class="at-transfer__list">
      <li><label class="at-checkbox"><input class="at-checkbox__input" type="checkbox" name="screens[]" value="led-hn-001" checked>…</label></li>
      …
    </ul>
  </fieldset>
  ```

- **Có JS:** behavior tách danh sách thành hai ô `at-transfer__pane`:
  - "Có thể chọn" (mục chưa `checked`) và "Đã chọn (n)" (mục `checked`);
  - mỗi ô có tiêu đề, ô tìm, ô "Chọn tất cả" (chỉ tác dụng trên các mục đang hiện) và đếm "Đã đánh dấu 3/120";
  - giữa hai ô là hai nút "Thêm (3) →" và "← Bỏ (2)", bị `disabled` khi chưa đánh dấu mục nào.

  Trong mỗi ô, checkbox dùng để đánh dấu; nút mới chuyển mục sang ô kia. Giá trị gửi đi vẫn là `name[]` của các mục ở ô "Đã chọn", giống hệt khi không JS. Cách giữ giá trị (checkbox ẩn hay `<input type="hidden">`) để người lập kế hoạch chọn.
- **Thông báo:** vùng `aria-live="polite"` báo "Đã thêm 3 màn hình" hoặc "Đã bỏ 2 màn hình".
- **Bàn phím:** Tab đi qua ô tìm, Chọn tất cả, danh sách và nút. Trong danh sách, ↑ và ↓ đi giữa các checkbox (roving tabindex), Space đánh dấu. Không dùng listbox chọn nhiều của APG, vì checkbox thật vẫn chạy khi không JS và trình đọc màn hình đọc quen hơn.
- **Tìm:** như Tree select (`fold`, `data-at-remote`, `at:search` với `{ query, pane }`).
- **State:** `disabled` và `readonly` (danh sách chỉ đọc, ẩn nút chuyển); `invalid` (`aria-invalid` trên fieldset, kèm lỗi kiểu "Chọn ít nhất một màn hình"); `loading` (`aria-busy` trên ô đang chờ tìm); `overflow`: hai ô cao 320px rồi cuộn; trên màn hẹp (dưới 640px) hai ô xếp dọc và nút đổi thành "Thêm ↓" và "↑ Bỏ".
- **Lint:** luật `aria` của meta: `.at-transfer` phải là `fieldset` có `legend`, hoặc có `aria-labelledby`.
- **React:** `<Transfer name label items value defaultValue onValueChange titles={["Có thể chọn", "Đã chọn"]} disabled readOnly invalid remote onSearch>`. `items` có dạng `{ value, label, description?, disabled? }[]`.
- **refs:** `ant: "Transfer"`, `carbon: "—"`, `mantine: "—"`.

## 4. Inline edit (`at-inline-edit`, nhóm input)

- **Quyết định trước:** sửa tại chỗ **được dùng**, nhưng chỉ cho **một giá trị chữ ngắn** (tên playlist, tên màn hình, ghi chú một dòng) mà việc đổi không ảnh hưởng gì ngoài chính bản ghi đó.
  - Sửa `guides/ui-patterns/forms` (cả `en.md` và `vi.md`): thay câu "dùng dialog nhỏ thay vì sửa tại chỗ" bằng quy tắc này, kèm link sang Inline edit.
  - `scenarios/edit` giữ nguyên câu đã có và thêm link.
- **Không dùng khi:**
  - nhiều ô, hoặc giá trị cần kiểm tra phức tạp (ngày giờ, ngân sách): dùng form đầy đủ;
  - thay đổi lan ra nơi khác (đổi lịch phát của chiến dịch đang chạy): dùng form có câu nói rõ ảnh hưởng, theo `scenarios/edit`.
- **Markup:**

  ```html
  <div class="at-inline-edit" data-at-inline-edit>
    <span class="at-inline-edit__value" id="ie-1">Khuyến mãi Tết</span>
    <a class="at-icon-btn at-icon-btn--sm at-inline-edit__edit" href="/playlists/12/edit" aria-label="Sửa tên playlist: Khuyến mãi Tết">…pencil…</a>
    <form class="at-inline-edit__form" method="post" action="/playlists/12/rename" hidden data-at-js-only>
      <input class="at-input at-input--sm" name="name" value="Khuyến mãi Tết" aria-label="Tên playlist" required maxlength="80">
      <button class="at-icon-btn at-icon-btn--sm" type="submit" aria-label="Lưu">…check…</button>
      <button class="at-icon-btn at-icon-btn--sm" type="button" data-at-close aria-label="Huỷ">…x…</button>
    </form>
  </div>
  ```

- **Không JS:** nút bút chì là link tới trang sửa; form bị ẩn.
- **Có JS:**
  - bấm bút chì (chặn link) thì ẩn chữ, hiện form, focus và chọn sẵn chữ trong ô;
  - Enter gửi form;
  - Esc hoặc Huỷ trả lại giá trị cũ, ẩn form và trả focus về bút chì.
  - Gửi kiểu mặc định là POST cả trang.
  - Trước khi gửi, behavior phát `at:submit` (cancelable, có sẵn trong `core.ts`, đang được `composer` dùng). Nếu app nghe `at:submit` và gọi `preventDefault()`, behavior không gửi form. Khi đó app tự lưu rồi gọi `setValue(el, value)` để báo thành công, hoặc đặt `aria-invalid` cùng câu lỗi để báo thất bại.
  - Lưu xong thì chữ mới hiện ra, focus về bút chì, và vùng live báo "Đã lưu".
- **State:**
  - `disabled`: bút chì là `<button disabled>`, không phải link;
  - `readonly`: không có bút chì;
  - `invalid`: `aria-invalid="true"` trên ô nhập, kèm `at-field__error` nối bằng `aria-describedby`; form vẫn mở;
  - `loading`: nút Lưu mang `aria-busy="true"`;
  - `overflow`: giá trị dài thì cắt một dòng (`at-text--truncate`, có `title`); ô nhập rộng hết chỗ.
- **Lint `AT-INLINE-EDIT-01` (lỗi):** `at-inline-edit` nằm trong một `<form>` khác. Form lồng nhau là HTML sai, nút Lưu sẽ gửi form ngoài. Đây là cái bẫy dễ gặp nhất, khi đặt Inline edit trong trang chi tiết có form lớn.
- **Luật `aria` của meta:**
  - `.at-inline-edit__edit` cần `aria-label` có cả tên trường và giá trị;
  - ô nhập cần `aria-label` hoặc `aria-labelledby`.
- **React:** `<InlineEdit value label editHref formAction name onSave maxLength required disabled readOnly>`.
  - `onSave(value)` trả về Promise; trong lúc chờ thì loading, nếu throw thì hiện lỗi trong `invalid` và giữ form mở;
  - không có `onSave` thì gửi form tới `formAction`.
- **refs:** `ant: "Typography (editable)"`, `carbon: "—"`, `mantine: "—"`.

## 5. Pattern Common actions (`ui-patterns/common-actions`)

Thứ tự trong thanh bên: ngay sau `data-tables`. `components`: `button`, `icon-button`, `button-group`, `dropdown-menu`, `form-actions`, `page-header`, `confirm`, `popconfirm`.

Nội dung:
- **Thứ bậc hành động:** mỗi vùng (page header, form, dialog, thanh công cụ của bảng) có tối đa **một** nút `at-btn--filled`. Hành động phụ dùng `at-btn`, hành động ít quan trọng dùng `at-btn--subtle`. Hành động nguy hiểm dùng màu danger, và trong menu luôn đứng cuối.
- **Thứ tự và vị trí:**
  - form và dialog: nút phụ trước, nút chính sau, căn cuối dòng, như `form-actions` và `confirm` đang làm;
  - page header: tối đa 3 nút, phần còn lại vào menu "…";
  - dòng bảng: tối đa 2 nút, theo trang Overflow content;
  - thao tác hàng loạt nằm trên thanh `at-table__bulk`.
- **Nhãn:** động từ + danh từ ("Lưu playlist", "Thêm màn hình"). Không dùng "OK", "Gửi", "Đồng ý". Nút icon phải có `aria-label` cùng động từ.
- **Bảng nhãn chuẩn:** mỗi dòng có hành động, nhãn tiếng Việt, icon Tabler, khi nào dùng và bị nhầm với gì:
  - Thêm / Tạo: `plus`. "Thêm" là đưa mục có sẵn vào nhóm; "Tạo" là tạo bản ghi mới.
  - Sửa: `pencil`.
  - Lưu: không icon.
  - Huỷ: không icon. Bỏ thay đổi, không xoá gì.
  - Xoá: `trash`, danger. Mất hẳn bản ghi, dùng `confirm`.
  - Gỡ: `x`. Bỏ khỏi nhóm, bản ghi vẫn còn; dùng `popconfirm` hoặc toast kèm "Hoàn tác". Đây là cặp Delete/Remove của Carbon.
  - Đóng: `x`. Đóng overlay, không mất dữ liệu.
  - Xuất: `download`. Nhập: `upload`.
  - Lọc: `filter`. Tìm: `search`. Làm mới: `refresh`.
  - Đặt lại: không icon. Về giá trị mặc định, cần hỏi lại nếu mất dữ liệu.
  - Nhân bản: `copy`. Chép: `copy`. Chép đưa chữ vào clipboard; nhân bản tạo bản ghi mới.
  - Gửi duyệt: `send`.

  Icon chưa có trong sprite (`refresh`) được thêm vào `packages/icons/icons.json` khi ví dụ dùng tới.
- **Ví dụ:** tối thiểu 3 `do` và 2 `dont`, chẳng hạn hai nút filled trong một dialog, hay "Xoá" dùng thay cho "Gỡ" khi chỉ bỏ video khỏi playlist.
- Trang này cũng sinh sang `ai/` để AI chọn đúng nhãn.

## 6. Catalog và docs

- Đổi các dòng `3b` trong `catalog.ts` sang `have`:
  - `ant: "Cascader"` → `cascader`;
  - `ant: "TreeSelect"` → `tree-select`;
  - `ant: "Transfer"` → `transfer`;
  - `ant: "Typography (editable)"` → `inline-edit`.
- `STEP3_COMPONENTS` thêm bốn tên này.
- Trang component của `tree`, `multi-select`, `select`, `combobox`, `checkbox` bổ sung `avoid` trỏ sang component mới khi hợp, để từ component cũ tìm được component mới.

## 7. Kiểm thử

- **Registry (vitest):** bốn component có `refs` và đủ state bắt buộc của nhóm input (disabled, readonly, invalid); catalog không còn dòng `3b`.
- **Lint:** `AT-INLINE-EDIT-01` có một ca báo và một ca im lặng. Các luật `aria` mới có một ca báo mỗi luật.
- **JS (vitest, DOM):** lọc bằng `fold` ("ha noi" khớp "Hà Nội"); `data-at-remote` không tự lọc mà phát `at:search`; Transfer giữ đúng `name[]` sau khi chuyển qua lại.
- **Trình duyệt (Playwright, sáng và tối):**
  - Tree select:
    - mở bằng Enter, ↓ từ ô tìm vào cây, Space tick, Esc trả focus;
    - nhánh chọn trọn hiện một tag;
    - quá 3 tag thì có "+N";
    - Backspace bỏ tag cuối;
    - form gửi đúng các lá.
  - Cascader:
    - → mở cột con, ← quay lại, Enter trên lá ghi vào các `<select>` và đóng;
    - đường dẫn dài bị cắt ở đầu;
    - không JS thì "Nạp tầng tiếp" hiện.
  - Transfer:
    - nút "Thêm (n)" chuyển đúng n mục, đếm "Đã chọn (n)" đúng;
    - vùng live báo;
    - dưới 640px hai ô xếp dọc;
    - không JS thì là danh sách checkbox, gửi form đúng.
  - Inline edit:
    - bút chì mở form và chọn sẵn chữ;
    - Esc trả giá trị cũ và focus;
    - Enter gửi;
    - `at:submit` bị `preventDefault` thì không gửi;
    - không JS thì bút chì là link.
  - Tương phản AA của tag, cột đang chọn và mục được tìm thấy.
- **React:**
  - parity cho mọi ví dụ HTML;
  - `InlineEdit onSave` reject thì hiện lỗi và giữ form;
  - `TreeSelect` và `Transfer` có `value` điều khiển được (cha không nhận thay đổi thì giữ giá trị cũ, như các test controlled hiện có).
- **Guides:** trang Common actions có ở cả hai thứ tiếng, h1 "Common actions", đứng sau Data tables. Trang Forms không còn câu khuyên dùng dialog thay sửa tại chỗ.
- **`pnpm check` xanh.**

## 8. Rủi ro và cách giữ

- **Đổi `tree` để dùng trong popup** (cây được chuyển vào `__content`, phần tử ẩn khi lọc) có thể ảnh hưởng `tree` đứng riêng. Cách giữ: không đổi hành vi mặc định của `tree`; chỉ thêm API cần thiết (ví dụ gọi `sync()` lại sau khi lọc). Chạy lại toàn bộ test của tree trước và sau, và số test không được giảm.
- **Ba component chọn nhiều** (`multi-select`, `tree-select`, `transfer`) dễ bị chọn sai. Cách giữ: `use` và `avoid` trỏ chéo nhau, cùng một bảng "chọn component nào" đặt trong trang Common actions hoặc Forms (người lập kế hoạch chọn chỗ).
- **Inline edit đổi một quy tắc đã viết.** Cách giữ: sửa cả hai thứ tiếng trong cùng một task, có test docs giữ.
- **Dữ liệu lớn hơn 500 mục** làm lọc phía client chậm. Cách giữ: `data-at-remote` và `at:search` có sẵn từ đầu; `avoid` ghi rõ giới hạn.

## 9. Phần để người lập kế hoạch tự quyết

- Thứ tự task. Gợi ý:
  1. Inline edit (độc lập, dùng lại `data-at-close`);
  2. Transfer;
  3. Tree select (đụng `tree`);
  4. Cascader;
  5. trang Common actions và sửa trang Forms.
- Có tách phần lọc bằng `fold` và "Không tìm thấy" thành helper dùng chung cho Tree select và Transfer (khuyến nghị) hay không.
- Cách giữ giá trị form của Transfer khi có JS.
- Tên file ví dụ ngoài `basic`, `states`, `longtext`, và chữ trong ví dụ, miễn là dữ liệu AdTRUE thật và tiếng Việt.

## Các quyết định tôi tự đưa ra trong spec này

- Inline edit được phép cho một giá trị chữ ngắn; trang Forms được sửa cho khớp `scenarios/edit`.
- Transfer dùng checkbox thật với roving tabindex, không dùng listbox chọn nhiều của APG.
- Cascader dùng `<select>` nối tiếp làm nền không JS, với `data-parent` trên `<option>`.
- Nhánh chọn trọn trong Tree select hiện một tag, không hiện các tag con.
- Common actions đứng sau Data tables trong thanh bên.
