# Bổ sung component, đợt 3e: Color picker, Mentions; khép bước 3

Spec chung của bước 3 là `2026-12-17-missing-components-design.md`. Spec đó đã chốt phần dùng chung: trường `refs`, `catalog.ts`, trang Coverage, và **định nghĩa xong** (mục 3). Spec này chỉ thiết kế đợt 3e và không lặp lại các phần đó.

## Mục đích

Đây là đợt cuối của bước 3. Nó lấp hai chỗ trống còn lại ở **form**:

- **Chọn màu tự do.** Swatch chỉ chọn được trong 8 màu phân loại. Một số chỗ cần màu bất kỳ: màu thương hiệu của khách hàng, màu chữ và màu nền trên layout màn hình. Swatch ghi rõ là không hỗ trợ màu tự do, nên chỗ nào cần thì mỗi đội tự dựng một kiểu.
- **Nhắc tên đồng nghiệp** trong bình luận duyệt chiến dịch và ghi chú lịch phát. Hiện người dùng chỉ gõ tên bằng tay, server không biết ai được nhắc để gửi thông báo.

Đợt này cũng **khép catalog của bước 3**. Tour chuyển sang `dropped`: sản phẩm không có màn hướng dẫn lần đầu (quyết định của người dùng, 2026-12-18). Sau đợt này catalog không còn mục nào ở trạng thái "đang lên kế hoạch", và bước 4 (rà lại các component tự làm) bắt đầu được.

## Mục tiêu

1. **Hai component mới** đạt định nghĩa xong của spec chung (chạy được khi không có JS, có React, lint, catalog, ảnh mẫu):
   - `color-picker` (title "Color picker");
   - `mentions` (title "Mentions").
2. **Catalog:**
   - ColorPicker và Mentions chuyển `have`;
   - Tour chuyển `dropped`, kèm lý do;
   - không còn dòng `3e`.
3. **Trang Coverage** không còn nói rằng còn mục đang lên kế hoạch.
4. **Guides:** bổ sung vào trang Forms có sẵn, không tạo trang mới (mục 4).
5. Phát hành thành một bản minor, `pnpm check` xanh, không có breaking change.

## Không làm

- **Tour:** sản phẩm không có màn hướng dẫn lần đầu. Gợi ý cho tính năng mới vẫn dùng Toggletip hoặc Alert.
- **Color picker:**
  - không có bảng chọn màu tự vẽ (vùng màu 2 chiều, thanh hue);
  - không có độ trong suốt (alpha);
  - không nhập dạng `rgb()` hay `hsl()`, chỉ mã hex 6 chữ số;
  - không có ống hút màu (EyeDropper);
  - không lưu "màu dùng gần đây".
- **Mentions:**
  - tên được nhắc là chữ thường trong ô, không thành thẻ màu (không dùng `contenteditable`);
  - không có ký tự kích hoạt nào khác ngoài `@` (không có `#` cho chiến dịch);
  - component không gửi thông báo: việc đó do server làm từ danh sách id được gửi lên.

## Cách làm đã chọn

| Component | Hướng chọn | Được | Mất |
|---|---|---|---|
| Color picker | **A. Ô màu dùng bảng chọn của hệ điều hành, ô mã hex, hàng màu gợi ý** | Không có JS vẫn chọn và gửi được giá trị; bàn phím và trình đọc màn hình dùng được ngay; ít mã | Bảng chọn trông khác nhau giữa trình duyệt và hệ điều hành; không có alpha |
| | B. Bảng chọn tự vẽ như Ant (bỏ) | Giống nhau ở mọi nơi, có alpha | Rất nhiều JS; vùng 2 chiều khó dùng bằng bàn phím và trình đọc màn hình; không dùng được khi không có JS |
| Mentions | **A. `textarea` thường; gõ `@` hiện danh sách người, chọn thì chèn chữ "@Tên"** | Dùng lại bộ danh sách gợi ý của Combobox; không có JS vẫn là ô nhập chữ thường | Tên được nhắc không nổi bật trong ô |
| | B. Ô soạn thảo tự dựng (`contenteditable`) có thẻ tên (bỏ) | Nhìn rõ ai được nhắc | Gần như là bộ soạn chữ có định dạng, thứ đã loại ở 3d; khó đạt a11y; không chạy được khi không có JS |

Người dùng chọn A cho cả hai (2026-12-18).

## 1. Color picker (`at-color-picker`, nhóm input)

`refs`: ant ColorPicker, carbon "—".

**Dùng khi:** cần một màu bất kỳ do người dùng quyết định (màu thương hiệu, màu chữ hay màu nền trên layout màn hình).

**Không dùng:**
- màu chỉ để phân loại dữ liệu của người dùng (nhóm màn hình, loại lịch phát): dùng Swatch;
- màu để trang trí giao diện của chính AdTRUE: dùng token.

Meta của `swatch` cập nhật dòng `avoid` "Nhập màu tự do…: không hỗ trợ" thành "dùng Color picker" (cả `vi` và `en`).

**Markup:**

```html
<div class="at-field">
  <label class="at-field__label" for="cp-brand">Màu thương hiệu</label>
  <div class="at-color-picker" data-at-color-picker>
    <input class="at-color-picker__native" type="color" id="cp-brand" name="brand_color" value="#5b3cc4">
    <input class="at-input at-color-picker__input" data-at-js-only hidden aria-label="Mã màu (hex)"
           value="#5B3CC4" maxlength="7" spellcheck="false" autocomplete="off">
    <div class="at-color-picker__presets" role="group" aria-label="Màu gợi ý" data-at-js-only hidden>
      <button type="button" class="at-color-picker__preset" style="--at-swatch: #5b3cc4" aria-label="#5B3CC4 · Tím AdTRUE" aria-pressed="true"></button>
      …
    </div>
  </div>
  <p class="at-field__hint">…</p>
</div>
```

- **`input type="color"` mang `name` và là giá trị được gửi.** Nó luôn là mã hex hợp lệ (trình duyệt gửi chữ thường, `#5b3cc4`), nên server không phải kiểm tra định dạng. `label` của trường trỏ vào ô này.
- Ô màu có kích thước bằng control (36px mặc định; theo các cỡ `--sm`, `--lg` của input), bo góc như input, có viền `color-border-input`; phần màu bên trong vẽ qua `::-webkit-color-swatch` và `::-moz-color-swatch`.
- **Ô mã hex và hàng màu gợi ý chỉ hiện khi có JS** (`data-at-js-only`). Không có JS, người dùng vẫn chọn được màu, và bảng chọn của mọi hệ điều hành đều có chỗ gõ mã hex.
- **Màu gợi ý** (tuỳ chọn, tối đa 12): nút tròn 20px dùng lại cách vẽ của Swatch (`--at-swatch`), có `aria-label` gồm mã và tên, `aria-pressed` khi trùng màu đang chọn. App đặt danh sách (thường là màu thương hiệu đã lưu của khách hàng).
- **Cảnh báo tương phản** (tuỳ chọn): `data-at-contrast-with="#ffffff"` trên `at-color-picker` cùng một `p.at-color-picker__contrast` (`aria-live="polite"`). JS tính tỷ lệ tương phản WCAG giữa màu đang chọn và màu nền đó, rồi ghi:
  - "Tương phản 7,1:1 với nền: đạt" khi từ 4,5:1 trở lên;
  - "Tương phản 3,2:1 với nền: chữ nhỏ khó đọc" khi dưới 4,5:1; dòng này dùng tông warning, có icon, không chặn việc lưu.
  Dùng cho màu chữ trên layout màn hình. Không có JS thì không có dòng này.

**Behavior `color-picker`** (selector `[data-at-color-picker]`):

- Đồng bộ hai chiều:
  - chọn trong bảng chọn của hệ điều hành thì ô mã hiện mã chữ hoa (`#5B3CC4`);
  - gõ mã hợp lệ thì cập nhật ô màu. Mã hợp lệ là 6 hoặc 3 chữ số hex, có hoặc không có `#`; dạng 3 chữ số được mở rộng (`#abc` thành `#AABBCC`).
- Gõ mã sai: ô mã có `aria-invalid="true"` và hint lỗi "Mã màu gồm 6 chữ số hex, ví dụ #5B3CC4" (gắn qua `aria-describedby`). Ô màu giữ màu hợp lệ cuối cùng. Rời ô thì ô mã trở về mã đang chọn và bỏ trạng thái lỗi.
- Bấm một màu gợi ý thì đặt màu đó.
- Mỗi lần màu thật sự đổi, phát `at:change { value: "#5b3cc4" }` (chữ thường, giống giá trị gửi lên). Controller có `setValue`.

**State:**
- `disabled` trên `at-color-picker` (thuộc tính `disabled` trên cả hai ô và các nút gợi ý);
- `readonly`: `aria-readonly="true"` trên `at-color-picker` (`input type="color"` không nhận `readonly`). Ô mã thành `readonly`, nút gợi ý bị tắt, JS chặn mở bảng chọn. Không có JS thì như Swatch: server bỏ qua giá trị gửi lên, và trang không có JS nên hiện giá trị dạng chữ;
- `invalid`: `aria-invalid` trên ô mã (lỗi gõ), hoặc trên `at-field` khi server báo lỗi (ví dụ màu trùng màu nền).

**Lint:** luật `aria` trong meta:
- `.at-color-picker__native` cần `id` có `label[for]` hoặc cần `aria-label`;
- `.at-color-picker__preset` cần `aria-label`;
- `at-color-picker` có `data-at-contrast-with` thì phải có `.at-color-picker__contrast`.

**React:** `ColorPicker({ name, value, defaultValue, onChange(value), presets?: { value, label }[], contrastWith?, size, disabled, readOnly, id, labels? })`. Có `value` thì là control có điều khiển. Có parity với ví dụ HTML.

## 2. Mentions (`at-mentions`, nhóm input)

`refs`: ant Mentions, carbon "—".

**Dùng khi:** bình luận, ghi chú hoặc lời nhắn cần báo cho một người cụ thể (duyệt chiến dịch, ghi chú lịch phát, ghi chú trên màn hình).

**Không dùng:**
- chọn người cho một trường của form (người phụ trách, người duyệt): dùng Combobox hoặc Multi-select;
- ô nhập của khung chat với trợ lý: dùng Composer.

**Markup:**

```html
<div class="at-field">
  <label class="at-field__label" for="mn-1">Bình luận</label>
  <div class="at-mentions" data-at-mentions="mentions[]">
    <textarea class="at-textarea at-mentions__input" id="mn-1" name="comment" rows="3"></textarea>
    <datalist class="at-mentions__people">
      <option value="Nguyễn Minh An" data-id="u-12" label="Kế hoạch · Hà Nội"></option>
      …
    </datalist>
  </div>
  <p class="at-field__hint">Gõ @ để nhắc đồng nghiệp; người được nhắc nhận thông báo.</p>
</div>
```

- **Danh sách người là một `datalist`:**
  - `value` là tên hiện ra và được chèn vào nội dung;
  - `data-id` là id gửi về server;
  - `label` (tuỳ chọn) là dòng phụ (bộ phận, khu vực).
  `datalist` không gắn vào `textarea` (vì `textarea` không có thuộc tính `list`), chỉ làm nguồn dữ liệu, giống đường "adopt" của Combobox.
- `data-at-mentions` mang tên trường của các id được gửi lên (mặc định `mentions[]`).
- **Không có JS:** một `textarea` thường. Người dùng gõ "@Tên" bằng tay; server có thể tự dò tên nếu muốn. Hint vẫn đúng.

**Behavior `mentions`** (selector `[data-at-mentions]`), dùng helper `listbox` của Combobox:

- **Mở danh sách** khi gõ `@` ở đầu ô hoặc ngay sau khoảng trắng hay xuống dòng. Truy vấn là phần chữ từ sau `@` tới con trỏ:
  - lọc theo tên, bỏ dấu (helper `fold`), tô đậm phần khớp;
  - truy vấn được chứa khoảng trắng (tên có nhiều chữ);
  - danh sách đóng khi truy vấn dài quá 30 ký tự, có xuống dòng, hoặc chứa khoảng trắng mà không còn ai khớp.
- **Vị trí:** danh sách nằm ngay dưới `textarea`, thẳng mép trái, rộng tối đa 320px. Không bám theo con trỏ, để đơn giản và không lệch trên điện thoại.
- **Bàn phím:**
  - ↑ ↓ chuyển mục, Enter hoặc Tab chọn, Esc đóng (lần Esc sau mới tới dialog chứa nó, nếu có);
  - focus luôn ở `textarea`, dùng `aria-activedescendant`, `aria-expanded` và `aria-controls` như Combobox.
- **Chọn một người** thì thay "@truyvấn" bằng "@Tên " (có một khoảng trắng sau) và đặt con trỏ sau đó.
- **Id được gửi lên:** JS giữ các `input type="hidden"` (tên lấy từ `data-at-mentions`) cho mỗi người đã chọn mà chữ "@Tên" của họ còn trong nội dung. Xoá chữ "@Tên" khỏi nội dung thì id đó bị bỏ. Mỗi người chỉ một id dù được nhắc nhiều lần.
- **Không có ai khớp:** một dòng "Không tìm thấy người nào" (không chọn được) thay vì đóng ngay, để người dùng biết danh sách có chạy.
- **Tìm từ server (tuỳ chọn):** mỗi lần truy vấn đổi, phát `at:search { query }`. App đặt `aria-busy="true"` trên `at-mentions` trong lúc tải, rồi thay các `option` của `datalist`. Danh sách đọc `datalist` mỗi lần lọc, như Combobox, và hiện spinner khi `aria-busy`.
- **Sự kiện:** `at:change { value: ["u-12", …] }` khi tập id đổi. Controller có `setValue(text)`.

**State:**
- `disabled` và `readonly` dùng thuộc tính gốc trên `textarea`; JS không mở danh sách khi có một trong hai;
- `invalid`: `aria-invalid` trên `textarea`;
- `loading`: `aria-busy` trên `at-mentions` (bắt buộc, như Combobox).

**Lint:** luật `aria` trong meta:
- `at-mentions` phải chứa `datalist.at-mentions__people`;
- mỗi `option` trong đó cần `data-id`;
- `.at-mentions__input` phải là `textarea`.

**React:** `Mentions({ name, people: { id, name, description? }[], value, defaultValue, onChange(text), onMentionsChange(ids), onSearch?(query), loading?, mentionsName = "mentions[]", rows, disabled, readOnly, id })`. Component render `datalist` từ `people` và dùng `useBehavior`. Có parity với ví dụ HTML.

## 3. Catalog và Coverage

- `catalog.ts`:
  - ColorPicker → `have`, `adtrue: "color-picker"`;
  - Mentions → `have`, `adtrue: "mentions"`;
  - Tour → `dropped`, lý do "Sản phẩm không có màn hướng dẫn lần đầu; gợi ý tính năng mới dùng Toggletip hoặc Alert" (cả `vi` và `en`, như các dòng `dropped` khác);
  - không còn dòng nào ở trạng thái `3a`…`3e`.
- Kiểu `status` giữ nguyên các giá trị cũ (không đổi kiểu đang được dùng); test catalog khẳng định không còn dòng nào mang trạng thái đợt.
- **Coverage:** câu giải thích "`3a`–`3e` is planned" ở ba nơi (`tools/ai-gen/src/generate.ts`, mô tả Coverage trong `llms.txt` "or the batch it is planned for", và `coverage.mdx` cả hai thứ tiếng) đổi thành: bước 3 đã xong. Bảng vẫn hiện đủ `have` và `dropped`. Trong ai-gen, câu nói về trạng thái đợt chỉ hiện khi dữ liệu còn dòng mang trạng thái đợt (sinh từ dữ liệu, không viết cứng). Trong `coverage.mdx` là chữ viết tay, nên sửa tay.
- `STEP3_COMPONENTS` thêm `color-picker`, `mentions`.

## 4. Guides

Trang **Forms**, cả hai thứ tiếng, mục Mở rộng, quy tắc theo định dạng `- **…**` như các trang khác:

- **Chọn màu:**
  - màu phân loại dữ liệu dùng Swatch, màu tự do dùng Color picker;
  - màu chữ trên layout đặt `data-at-contrast-with` bằng màu nền để người dùng thấy cảnh báo tương phản;
  - lưu mã hex chữ thường như trình duyệt gửi.
- **Nhắc tên:**
  - ô bình luận hoặc ghi chú dùng Mentions;
  - server gửi thông báo theo `mentions[]`, không dò lại từ chữ;
  - hint dưới ô nói rõ "Gõ @ để nhắc đồng nghiệp".

Danh sách `components` trong meta của guide Forms thêm hai component.

## 5. Kiểm thử

- **Registry (vitest):**
  - hai component mới có `refs`, state và ví dụ `basic`, `states`, `longtext`;
  - catalog không còn dòng mang trạng thái đợt; Tour là `dropped` có lý do;
  - `swatch` có dòng `avoid` mới trỏ tới Color picker.
- **ai-gen:** trang Coverage và `llms.txt` không còn nói "planned"; câu đó hiện lại khi dữ liệu thử có một dòng `3e`. Test docs khẳng định `coverage.mdx` cả hai thứ tiếng không còn "3a–3e".
- **Lint:** mỗi luật `aria` mới có một ca báo và một ca im lặng.
- **Đơn vị (vitest):** hàm thuần chuẩn hoá mã hex (`#abc`, `abc`, `#AABBCC`, chuỗi sai) và hàm tính tỷ lệ tương phản (trắng/đen là 21:1, `#5b3cc4` trên trắng khớp giá trị tính tay). Các hàm này đặt trong `@adtrue/js` để behavior và React dùng chung.
- **Trình duyệt (Playwright, sáng và tối):**
  - Color picker:
    - không có JS: ô mã và màu gợi ý ẩn, form gửi `brand_color=#5b3cc4`;
    - có JS: gõ `#0E7490` thì ô màu đổi và có `at:change`; gõ `#12` thì có `aria-invalid`, ô màu giữ màu cũ, rời ô thì mã trở lại;
    - bấm màu gợi ý thì `aria-pressed` chuyển sang nút đó;
    - có `data-at-contrast-with="#ffffff"` mà chọn `#FFD43B` thì hiện "chữ nhỏ khó đọc", chọn `#1B1440` thì hiện "đạt";
    - `aria-readonly` thì gõ không đổi màu, nút gợi ý tắt.
  - Mentions:
    - gõ "Xin chào @ng" thì danh sách mở, lọc bỏ dấu ("ng" khớp "Nguyễn");
    - ↓ rồi Enter chèn "@Nguyễn Minh An " và thêm `input[name="mentions[]"][value="u-12"]`;
    - gõ "email@abc" thì danh sách không mở (`@` không đứng sau khoảng trắng);
    - xoá chữ "@Nguyễn Minh An" thì ô ẩn biến mất;
    - nhắc một người hai lần thì chỉ có một ô ẩn;
    - Esc đóng danh sách mà focus vẫn ở `textarea`;
    - không ai khớp thì có dòng "Không tìm thấy người nào";
    - `aria-busy` thì có spinner;
    - không có JS: là `textarea` thường, form gửi nội dung.
- **React:** parity cho mọi ví dụ HTML; `ColorPicker` và `Mentions` điều khiển được (`value`, `onChange`, `onMentionsChange`).
- **Visual:** ảnh mẫu cho hai component mới (sáng, tối, 360 và 1280); ảnh Mentions chụp lúc danh sách đang mở.
- **Tabler:** ví dụ mới qua test "giống nhau khi có Tabler" (bài học của 3d: dùng `at-field`, `at-prose`, không để `h1` / `p` trần).
- **`pnpm check` xanh.**

## 6. Rủi ro và cách giữ

- **Bảng chọn màu khác nhau giữa trình duyệt.** Cách giữ: chỉ định kiểu cho ô màu (khung, bo góc, viền), không định kiểu cho bảng chọn; docs nói rõ đó là bảng chọn của hệ điều hành.
- **`input type="color"` không có trạng thái trống.** Trường "chưa chọn màu" không làm được bằng component này. Cách giữ: meta ghi rõ; trường tuỳ chọn dùng Checkbox "Dùng màu riêng" để bật Color picker.
- **Chèn chữ vào `textarea` làm mất lịch sử Undo** ở một số trình duyệt. Cách giữ: chèn bằng `setRangeText` rồi phát sự kiện `input`, để React và app nhận được thay đổi. Mất Undo được chấp nhận và ghi trong meta.
- **Tên trùng nhau** (hai người cùng tên). Cách giữ: dòng phụ `label` (bộ phận) để phân biệt khi chọn; id gửi lên là id của người đã chọn, không suy từ chữ.

## 7. Phần để người lập kế hoạch tự quyết

- Thứ tự task. Gợi ý: catalog và Coverage trước; rồi hàm thuần hex và tương phản; Color picker; Mentions; guides; cuối cùng `pnpm ai`, changeset, `pnpm check`.
- Dữ liệu ví dụ (tên người, bộ phận, màu thương hiệu), miễn là dữ liệu AdTRUE thật và tiếng Việt.
- Màn demo nào nhận Mentions (gợi ý: màn `detail` có khối bình luận) và Color picker (gợi ý: màn `settings`, mục thương hiệu).
- Cách vẽ spinner và dòng "Không tìm thấy" trong danh sách, miễn là dùng lại helper `listbox` thay vì viết lại.

## Các quyết định tôi tự đưa ra trong spec này

- Ô `input type="color"` mang `name`; ô mã hex và màu gợi ý chỉ hiện khi có JS. Nhờ vậy giá trị gửi lên luôn hợp lệ và không có JS vẫn dùng được.
- Chỉ nhận mã hex 6 chữ số (nhận cả dạng 3 chữ số khi gõ), gửi lên chữ thường, hiện chữ hoa.
- Có cảnh báo tương phản tuỳ chọn (`data-at-contrast-with`), ngưỡng 4,5:1, chỉ cảnh báo, không chặn lưu.
- Danh sách của Mentions đặt dưới `textarea`, không bám theo con trỏ.
- Nguồn người dùng là `datalist` có `data-id`; id gửi qua các ô ẩn `mentions[]`, có tên trường đổi được.
- Tìm từ server bằng sự kiện `at:search` cộng `aria-busy`, giống cách Combobox để app thay danh sách.
- Tour chuyển `dropped`; Coverage bỏ câu "is planned" khi không còn dòng mang trạng thái đợt.
- Guides chỉ bổ sung vào trang Forms.
