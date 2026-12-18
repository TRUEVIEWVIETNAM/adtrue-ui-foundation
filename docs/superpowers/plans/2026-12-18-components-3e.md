# Component đợt 3e: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm hai component Color picker và Mentions; chuyển Tour sang `dropped`; khép catalog của bước 3 (trang Coverage không còn mục "đang lên kế hoạch"); bổ sung trang guide Forms.

**Architecture:**
- Hai component mới theo khuôn các đợt 3a–3d:
  - thư mục `packages/css/src/components/<tên>/` chứa CSS, `meta.ts` và các ví dụ `basic`, `states`, `longtext`;
  - behavior trong `packages/js/src/behaviors/`;
  - React trong `packages/react/src/components/`.
- Hàm thuần về màu (chuẩn hoá mã hex, tỷ lệ tương phản) nằm trong `packages/js/src/color.ts`, xuất qua `@adtrue/js/lib` để React dùng chung.
- Mentions dùng lại helper `listbox` (`packages/js/src/listbox.ts`, đã nhận `HTMLTextAreaElement`) và `fold` của Combobox.

**Tech Stack:** CSS thuần (`@layer`), TypeScript, React 19, Astro/Starlight, vitest, Playwright, pnpm monorepo.

**Spec:** `docs/superpowers/specs/2026-12-18-components-3e-design.md`. Spec chung của bước 3: `2026-12-17-missing-components-design.md` (mục 3, định nghĩa xong).

## Global Constraints

- **Giữ nguyên Global Constraints của kế hoạch 3d** (`docs/superpowers/plans/2026-12-18-components-3d.md`): tiền tố, state viết bằng thuộc tính, AA, không tải tài nguyên ngoài, tên giữ tiếng Anh, dữ liệu ví dụ thật bằng tiếng Việt, mỗi ví dụ HTML có bản React cùng tên, id sinh ra có dạng `at-<tên>-<N>`, `ai/` chỉ sinh bằng `pnpm ai`, không commit khi chưa được yêu cầu, và thứ tự build trước test trình duyệt (js → css; react → `build:harness`; docs; demo). Không giấu output build.
- **Nhóm meta:** cả hai component thuộc nhóm `input`.
  - State bắt buộc: `disabled`, `readonly`, `invalid`.
  - `mentions` thêm `requiredStates: ["loading"]`, giống `combobox`.
  - Cả hai được thêm vào `STEP3_COMPONENTS`, có `refs` gồm `ant` và `carbon` (`"—"` khi không có).
- **Tên behavior trong meta** là hậu tố của thuộc tính `data-at-…` (quyết định ở Task 8 đợt 3d):
  - meta `"behavior": "color-picker"` và `"mentions"`;
  - đối tượng behavior trong JS là `colorPicker` và `mentions`, đăng ký trong `packages/js/src/lib.ts`.
- **Sự kiện:** chỉ dùng loại đã có trong kiểu `emit` của `core.ts`:
  - Color picker phát `at:change { value: "#5b3cc4" }`;
  - Mentions phát `at:change { value: string[] }` (id) và `at:search { query }`.
- **Ví dụ chung trang với Tabler** (bài học đợt 3d): không để `h1` hay `p` trần; chữ đặt trong `at-field__hint`, `at-prose` hoặc `at-page-header`.
- **Ví dụ không có JS** (`examples.spec`): phần chỉ dành cho JS dùng `data-at-js-only hidden`.
- **Ranh giới server/client:** component React có hook phải có `"use client"`. Một component server không được import component client nếu làm trang tĩnh của demo-next kéo `@adtrue/js` vào (bài học của `MediaPreviewFrame`). Ví dụ của component có behavior tự sang trang có tương tác, vì `isClientComponent` dựa vào `behavior`.
- **File test mới:**
  - `packages/css/test/browser/new-3e.spec.ts`;
  - `packages/lint/test/components-3e.test.ts`;
  - `packages/js/test/color.test.ts`.
- **Test cũ của `swatch`, `combobox`, `textarea`:** chạy trước Task 3 và Task 4, ghi số test pass vào ledger; sau task không được giảm.

## Review Focus

1. **Mã màu gõ hoặc dán ở dạng lạ:**
   - các dạng `"  #5b3cc4 "`, `"5B3CC4"`, `"#abc"`, `"abc"` đều được chấp nhận và chuẩn hoá thành `#5b3cc4` / `#aabbcc`;
   - các dạng `"#5b3cc"`, `"#ggg"`, `"rgb(0,0,0)"` bị từ chối.
   Test ở Task 2 (hàm thuần) và Task 3 (dán vào ô).
2. **Gõ tên không dấu và tên gõ tay mà không chọn từ danh sách:**
   - "@nguyen" khớp "Nguyễn Minh An";
   - gõ tay đủ "@Nguyễn Minh An " mà không chọn từ danh sách thì không thêm id, vì id chỉ đến từ lần chọn.
   Test ở Task 4.
3. **Mentions trong dialog:** Esc lần đầu chỉ đóng danh sách, dialog vẫn mở; Esc lần hai mới đóng dialog. Test ở Task 4.
4. **Nội dung Mentions đổi từ ngoài** (React `value` có điều khiển, hoặc `setValue`):
   - bỏ chữ "@Tên" khỏi nội dung thì ô ẩn của người đó cũng bị bỏ;
   - phát `at:change` với danh sách id mới.
   Test ở Task 4.
5. **Form có Color picker bị `form.reset()`:** ô mã, nút gợi ý (`aria-pressed`) và dòng tương phản theo lại giá trị mặc định của ô màu gốc. Test ở Task 3.

---

### Task 1: Catalog, Tour dropped và Coverage

**Files:**
- Modify:
  - `packages/css/src/registry/catalog.ts`;
  - `packages/css/test/catalog.test.ts`;
  - `tools/ai-gen/src/generate.ts`;
  - `tools/ai-gen/test/generate.test.ts`;
  - `apps/docs/src/content/docs/foundations/coverage.mdx` và `apps/docs/src/content/docs/vi/foundations/coverage.mdx`;
  - `apps/docs/test/build.test.ts`.

**Interfaces:**
- Produces: hàm trong `generate.ts` sinh câu giải thích về trạng thái đợt chỉ khi catalog còn dòng mang trạng thái đợt (`3a`…`3e`). Task 3 và Task 4 tự chuyển dòng của mình sang `have`.

- [ ] **Step 1: Viết test hỏng.**
  - `catalog.test.ts`:
    - `Tour` là `dropped`, có `reason.vi` và `reason.en` không rỗng, và `reason.vi` nhắc "Toggletip";
    - `ColorPicker` và `Mentions` vẫn là `3e` (đổi ở Task 3 và Task 4);
    - bỏ khẳng định cũ "có đúng ba dòng `3e`".
  - `generate.test.ts`:
    - với catalog thật hiện tại (còn hai dòng `3e`), câu giải thích còn "`3a`–`3e`";
    - với một catalog thử không còn dòng đợt, trang Coverage không có chữ "planned", và `llms.txt` mô tả Coverage không có "the batch it is planned for".
  - `build.test.ts`: tạm thời chưa thêm (Task 6 thêm khi catalog đã sạch).

  Run: `pnpm vitest run packages/css/test/catalog.test.ts tools/ai-gen`
  Expected: FAIL.

- [ ] **Step 2: Làm.**
  - Đổi dòng Tour thành `dropped`, với lý do:
    - vi "Sản phẩm không có màn hướng dẫn lần đầu; gợi ý tính năng mới dùng Toggletip hoặc Alert.";
    - en "AdTRUE has no first-run walkthrough; point out a new feature with a Toggletip or an Alert."
  - Tách câu giải thích trong `generate.ts` (dòng ~458 và ~497) thành hàm nhận danh sách catalog:
    - còn dòng mang trạng thái đợt thì giữ câu "`3a`–`3e` is planned…" và "or the batch it is planned for";
    - không còn thì câu "Step 3 is complete: every row is `have` or `dropped`." và bỏ vế "or the batch…".
  - Hai trang `coverage.mdx` chưa sửa: vẫn còn hai dòng `3e` cho tới Task 4.

  Run: lệnh ở Step 1. Expected: PASS. Dòng "repo ai/ is up to date" sẽ hỏng tới Task 6: ghi vào ledger.

### Task 2: Hàm thuần về màu

**Files:**
- Create: `packages/js/src/color.ts`, `packages/js/test/color.test.ts`.
- Modify: `packages/js/src/lib.ts` (xuất hai hàm).

**Interfaces:**
- Produces:
  - `normalizeHex(input: string): string | null`: trả mã chữ thường dạng `#rrggbb`, hoặc `null` nếu không hợp lệ;
  - `contrastRatio(a: string, b: string): number`: tỷ lệ WCAG 2.x giữa hai mã hex, chưa làm tròn;
  - `formatRatio(r: number, locale = "vi"): string`: dạng "7,1:1" (một chữ số thập phân, dấu phẩy với `vi`, dấu chấm với `en`).
  Task 3 (behavior và React) dùng cả ba.

- [ ] **Step 1: Viết test hỏng** (`color.test.ts`):
  - Review Focus 1:
    - `normalizeHex` trả `"#5b3cc4"` cho `"  #5b3cc4 "`, cho `"5B3CC4"` và cho `"#5B3CC4"`;
    - trả `"#aabbcc"` cho `"#abc"` và cho `"abc"`;
    - trả `null` cho `"#5b3cc"`, `"#ggg"`, `"rgb(0,0,0)"`, `""` và `"#5b3cc4ff"`.
  - `contrastRatio("#ffffff", "#000000")` bằng 21; `contrastRatio("#000000", "#ffffff")` cũng bằng 21 (không phụ thuộc thứ tự).
  - `contrastRatio("#5b3cc4", "#ffffff")` lệch không quá 0.01 so với giá trị của `packages/tokens/src/contrast.ts` (`contrastRatio`) cho cùng cặp. Test import hàm đó để so, không chép số.
  - `formatRatio(7.06)` là `"7,1:1"`; `formatRatio(3.2, "en")` là `"3.2:1"`.

  Run: `pnpm vitest run packages/js/test/color.test.ts`
  Expected: FAIL (module chưa có).

- [ ] **Step 2: Làm** trong `color.ts`. Độ chói tương đối theo công thức sRGB của WCAG (ngưỡng 0.03928). Xuất ba hàm từ `lib.ts`.

  Run: lệnh ở Step 1, cộng `pnpm vitest run packages/js`. Expected: PASS.

### Task 3: Color picker

**Files:**
- Create:
  - `packages/css/src/components/color-picker/{color-picker.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`;
  - `packages/js/src/behaviors/color-picker.ts`;
  - `packages/react/src/components/color-picker.tsx`;
  - `packages/react/examples/color-picker/*.tsx`;
  - `packages/css/test/browser/new-3e.spec.ts`, `packages/lint/test/components-3e.test.ts`.
- Modify:
  - `packages/css/src/components/index.ts`, `registry/types.ts` (`STEP3_COMPONENTS`), `catalog.ts` (ColorPicker → `have`, `adtrue: "color-picker"`);
  - `packages/css/src/components/swatch/meta.ts` (dòng `avoid` về màu tự do trỏ tới Color picker, cả `vi` và `en`);
  - `packages/lint/src/components.ts` (check riêng `checkColorPicker`);
  - `packages/js/src/lib.ts`, react `index.ts`;
  - demo: `apps/demo-html/screens/settings.html` và `apps/demo-next/app/screens/settings/page.tsx` (trường "Màu thương hiệu");
  - `packages/react/test/components.test.tsx`, `packages/react/test/browser/controlled.spec.ts` cùng fixture mới `fixtures/color-picker-controlled.tsx`.

**Interfaces:**
- Consumes: `normalizeHex`, `contrastRatio`, `formatRatio` (Task 2).
- Produces:
  - behavior `colorPicker`, selector `[data-at-color-picker]`, có `controllers.setValue(hex)`;
  - React `ColorPicker({ id, name, value?, defaultValue = "#5b3cc4", onChange?(hex), presets?: { value, label }[], contrastWith?, size?: "sm" | "lg", disabled?, readOnly?, labels? })`, `"use client"`;
  - các lớp CSS: `at-color-picker`, `__native`, `__input`, `__presets`, `__preset`, `__contrast`.

- [ ] **Step 1: Viết test hỏng.**
  - `components-3e.test.ts`, mỗi luật một ca báo và một ca im lặng:
    - `.at-color-picker__native` không có `label[for]` trỏ tới và không có `aria-label` thì `AT-ARIA-01`;
    - `.at-color-picker__preset` thiếu `aria-label` thì `AT-ARIA-01`;
    - `at-color-picker[data-at-contrast-with]` không chứa `.at-color-picker__contrast` thì `AT-ARIA-01`.
  - `new-3e.spec.ts`, describe "color picker", trên ví dụ `basic`. Ví dụ có:
    - một form với trường "Màu thương hiệu", 6 màu gợi ý (có `#5b3cc4`, `#0e7490`);
    - một trường "Màu chữ trên layout" có `data-at-contrast-with="#ffffff"`.
    Các ca:
    - không JS: ô mã và hàng gợi ý ẩn; `new FormData(form).get("brand_color")` là `"#5b3cc4"`;
    - gõ `#0E7490` vào ô mã thì ô màu có `value` `"#0e7490"`, có `at:change` với `{ value: "#0e7490" }`, và nút gợi ý `#0e7490` có `aria-pressed="true"`;
    - Review Focus 1: dán `"  abc "` vào ô mã thì ô màu là `"#aabbcc"` và ô mã hiện `"#AABBCC"` sau khi rời ô;
    - gõ `#12`: ô mã có `aria-invalid="true"`, hint lỗi "Mã màu gồm 6 chữ số hex, ví dụ #5B3CC4" được gắn bằng `aria-describedby`, ô màu giữ màu cũ; rời ô thì ô mã trở về mã cũ và bỏ `aria-invalid`;
    - đặt `value` của ô màu rồi phát `input` (như khi chọn trong bảng của hệ điều hành) thì ô mã đổi theo;
    - tương phản: chọn `#FFD43B` thì `.at-color-picker__contrast` chứa "chữ nhỏ khó đọc"; chọn `#1B1440` thì chứa "đạt";
    - Review Focus 5: đổi sang `#0e7490` rồi `form.reset()` thì ô mã, `aria-pressed` và dòng tương phản theo lại `#5b3cc4`;
    - ví dụ `states`: `aria-readonly="true"` thì gõ vào ô mã không đổi ô màu và nút gợi ý `disabled`; trường `disabled` thì cả ba phần đều tắt; trường lỗi từ server có `aria-invalid`;
    - ô màu cao 36px (28px với `--sm`, 44px với `--lg`); viền ô màu đạt 3:1 với nền trang ở cả sáng và tối.
  - `components.test.tsx`: có parity cho `basic`, `states`, `longtext`.
  - `controlled.spec.ts`: `ColorPicker value="#5b3cc4"` mà cha không cập nhật thì gõ `#0e7490` vẫn để ô màu là `#5b3cc4`, và `onChange` được gọi với `"#0e7490"`.

  Run: `pnpm vitest run packages/lint/test/components-3e.test.ts packages/react/test/components.test.tsx && pnpm exec playwright test packages/css/test/browser/new-3e.spec.ts packages/react/test/browser/controlled.spec.ts -g "color picker|ColorPicker"`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §1.**
  - **Ô màu:** `appearance: none`, có kích thước theo biến control. Phần màu bên trong vẽ qua `::-webkit-color-swatch-wrapper`, `::-webkit-color-swatch` và `::-moz-color-swatch`.
  - **Nút gợi ý** dùng lại cách vẽ đĩa màu của Swatch qua biến `--at-swatch` (đặt bằng `style` inline, được phép vì chỉ là biến tuỳ chỉnh).
  - **Dòng tương phản:**
    - dưới 4,5:1 thì dùng tông warning cộng icon `alert-triangle`;
    - đạt thì dùng tông `color-text-dimmed` cộng icon `check`.
  - **`form.reset()`:** nghe sự kiện `reset` của form, rồi đồng bộ lại sau một frame.
  - **Readonly:** JS chặn `click` và `keydown` (Enter, Space) trên ô màu khi `aria-readonly="true"`.
  - **Meta:**
    - `refs: { ant: "ColorPicker", carbon: "—" }`;
    - `noJs` nói rõ: chỉ có ô màu của hệ điều hành, giá trị vẫn được gửi;
    - `a11y` nói về việc không có trạng thái trống và cách dùng Checkbox "Dùng màu riêng" (spec §6).
  - **Ví dụ:**
    - `states`: readonly, disabled, lỗi từ server ("Màu trùng màu nền của layout"), và trường tuỳ chọn có Checkbox "Dùng màu riêng";
    - `longtext`: nhãn và tên màu gợi ý dài.
  - **Demo:** màn `settings` có trường "Màu thương hiệu" trong mục thông tin công ty. Cập nhật ảnh mẫu của màn này.

  Run: lệnh ở Step 1. Cộng `pnpm vitest run packages/js packages/react packages/css/test packages/lint` (đếm test cũ của `swatch` không giảm). Cộng `pnpm exec playwright test tests/screens.parity.spec.ts tests/coexist -g "settings|color-picker"` (build lại demo trước).
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual** cho `color-picker` và màn `settings` (sáng, tối, 360 và 1280). Chạy hai lần; xem bằng mắt.

### Task 4: Mentions

**Files:**
- Create:
  - `packages/css/src/components/mentions/{mentions.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`;
  - `packages/js/src/behaviors/mentions.ts`;
  - `packages/react/src/components/mentions.tsx`;
  - `packages/react/examples/mentions/*.tsx`;
  - fixture `packages/react/test/browser/fixtures/mentions-controlled.tsx`.
- Modify:
  - `components/index.ts`, `registry/types.ts`, `catalog.ts` (Mentions → `have`, `adtrue: "mentions"`);
  - `packages/lint/src/components.ts` (check riêng `checkMentions`);
  - `packages/js/src/lib.ts`, react `index.ts`;
  - `apps/docs/src/content/docs/foundations/coverage.mdx` và bản `vi` (bỏ câu "Đợt 3a–3e…", ghi bước 3 đã xong);
  - demo: `apps/demo-html/screens/detail.html` và `apps/demo-next/app/screens/detail/page.tsx` (khối "Bình luận" có Mentions và nút "Gửi").
- Test: `new-3e.spec.ts`, `components-3e.test.ts`, `components.test.tsx`, `controlled.spec.ts`, `packages/css/test/catalog.test.ts` (không còn dòng mang trạng thái đợt).

**Interfaces:**
- Consumes: `listbox` (`packages/js/src/listbox.ts`), `fold` (`packages/js/src/text.ts`), `setInputValue`, `emit`, `controllers` (`core.ts`).
- Produces:
  - behavior `mentions`, selector `[data-at-mentions]`, `controllers.setValue(text)`;
  - React `Mentions({ id, name, people: { id, name, description? }[], value?, defaultValue?, onChange?(text), onMentionsChange?(ids), onSearch?(query), loading?, mentionsName = "mentions[]", rows = 3, disabled?, readOnly?, invalid? })`, `"use client"`;
  - các lớp CSS: `at-mentions`, `__input`, `__people`, `__listbox` (do `listbox` sinh), `__empty`.

- [ ] **Step 1: Viết test hỏng.**
  - `components-3e.test.ts`, mỗi luật một ca báo và một ca im lặng:
    - `at-mentions` không chứa `datalist.at-mentions__people` thì `AT-ARIA-01`;
    - `option` không có `data-id` thì `AT-ARIA-01`;
    - `.at-mentions__input` không phải `textarea` thì `AT-ARIA-01`.
  - `new-3e.spec.ts`, describe "mentions", trên ví dụ `basic`: bình luận duyệt chiến dịch, 6 người, trong đó có "Nguyễn Minh An" (`u-12`, "Kế hoạch · Hà Nội") và "Nguyễn Minh Anh" (`u-31`, "Kinh doanh · TP.HCM").
    - **Không JS:** là `textarea` thường; form gửi `comment` đúng nội dung; không có `mentions[]`.
    - **Mở danh sách:**
      - gõ "Xin chào @ng" thì danh sách mở, có `aria-expanded="true"`, chỉ gồm người có "Nguyễn";
      - Review Focus 2: gõ "@nguyen minh" thì vẫn khớp cả hai, dòng phụ "Kế hoạch · Hà Nội" hiện ra.
    - **Chọn:** ↓ rồi Enter thì nội dung là "Xin chào @Nguyễn Minh An ", con trỏ ở cuối, form có `mentions[]` bằng `["u-12"]`, có `at:change` với `{ value: ["u-12"] }`.
    - **Không mở khi `@` đứng giữa chữ:** gõ "email@abc" thì danh sách không mở.
    - **Gỡ id:** xoá chữ "@Nguyễn Minh An" thì không còn ô `mentions[]` nào, và có `at:change` với `{ value: [] }`.
    - **Nhắc hai lần:** nhắc cùng một người hai lần thì chỉ có một ô ẩn.
    - Review Focus 2: gõ tay đủ "@Nguyễn Minh An " rồi Esc, không chọn, thì không có ô ẩn.
    - **Không ai khớp:** gõ "@zzz" thì danh sách có dòng "Không tìm thấy người nào", và dòng đó không có `role="option"`.
    - **Esc:** đóng danh sách, focus vẫn ở `textarea`.
    - Review Focus 3: ví dụ `states` có Mentions trong một `dialog` mở bằng `showModal()`. Mở danh sách, Esc thì danh sách đóng mà dialog còn `open`; Esc lần nữa thì dialog đóng.
    - **Tìm từ server:** gõ "@lê" thì có `at:search` với `{ query: "lê" }`. Đặt `aria-busy="true"` trên `at-mentions` thì danh sách có spinner.
    - **Disabled và readonly:** `textarea` có `readonly` hoặc `disabled` thì gõ `@` không mở danh sách.
    - **Bố cục:** danh sách nằm dưới `textarea`, mép trái trùng mép trái của `textarea`, rộng không quá 320px. Ở 360px danh sách không tràn ra ngoài màn hình.
  - `components.test.tsx`: parity cho ba ví dụ.
  - `controlled.spec.ts`, Review Focus 4: một `Mentions` có `value` do cha giữ.
    - Chọn "Nguyễn Minh An" thì `onMentionsChange` nhận `["u-12"]`.
    - Cha đặt lại `value` thành chuỗi không còn "@Nguyễn Minh An" thì ô ẩn biến mất, và `onMentionsChange` nhận `[]`.

  Run: `pnpm vitest run packages/lint/test/components-3e.test.ts packages/react/test/components.test.tsx && pnpm exec playwright test packages/css/test/browser/new-3e.spec.ts packages/react/test/browser/controlled.spec.ts -g "mentions|Mentions"`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §2.**
  - **Truy vấn:** tìm `@` gần nhất bên trái con trỏ, đứng ở đầu ô hoặc sau khoảng trắng hay xuống dòng. Truy vấn là phần chữ từ sau `@` tới con trỏ.
  - **Đóng danh sách** khi có một trong các điều kiện của spec:
    - truy vấn dài hơn 30 ký tự;
    - truy vấn có xuống dòng;
    - truy vấn có khoảng trắng mà không còn ai khớp.
  - **Chèn tên:** bằng `setRangeText("@" + name + " ", start, caret, "end")`, rồi phát sự kiện `input` (bubbles).
  - **Danh sách id:**
    - giữ một `Map<id, name>` của những người đã được chọn;
    - sau mỗi `input` (và sau `setValue`), bỏ những người mà chuỗi `"@" + name` không còn trong nội dung;
    - dựng lại các `input type="hidden"` sinh ra (`generated`), đặt trong `at-mentions`, ngay sau `textarea`;
    - chỉ phát `at:change` khi tập id thật sự đổi.
  - **Esc:** khi danh sách đang mở thì gọi `preventDefault` trên sự kiện `cancel` của `dialog` cha, để dialog không đóng.
  - **Danh sách:**
    - gọi `listbox({ root: "at-mentions", input: textarea, container: el, highlight: true, items })`;
    - `items` đọc `datalist` mỗi lần lọc, trả `{ value: id, label: name }`;
    - dòng phụ lấy từ `option.label`; nếu `listbox` chưa vẽ được dòng phụ thì thêm tuỳ chọn `describe?: (value) => string` vào `ListboxOptions`, không viết listbox mới;
    - dòng trống "Không tìm thấy người nào" là `li.at-mentions__empty` không có `role="option"`;
    - spinner hiện khi `aria-busy="true"`, như Combobox.
  - **Meta:**
    - `refs: { ant: "Mentions", carbon: "—" }`;
    - `a11y` nói việc chèn tên có thể làm mất lịch sử Undo, và tên trùng nhau thì phân biệt bằng dòng phụ (spec §6);
    - `avoid` trỏ tới Combobox, Multi-select và Composer.
  - **Ví dụ:**
    - `states`: readonly, disabled, lỗi "Bình luận không được để trống", đang tải (`aria-busy`), và Mentions trong `dialog`;
    - `longtext`: tên và bộ phận dài.
  - **Catalog:** Mentions → `have`. Sửa hai trang `coverage.mdx`. Test `catalog.test.ts` khẳng định không còn dòng nào mang trạng thái `3a`…`3e`.
  - **Demo:** màn `detail` có khối "Bình luận" (card), gồm Mentions và nút "Gửi". Cập nhật ảnh mẫu của màn này.

  Run: lệnh ở Step 1. Cộng `pnpm vitest run packages/js packages/react packages/css/test packages/lint tools/ai-gen` (đếm test cũ của `combobox` và `textarea` không giảm). Cộng `pnpm exec playwright test tests/screens.parity.spec.ts tests/coexist packages/css/test/browser -g "detail|mentions|combobox"`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual** cho `mentions` (chụp lúc danh sách đang mở, sáng và tối, 360 và 1280) và cho màn `detail`. Chạy hai lần; xem bằng mắt.

### Task 5: Guide Forms

**Files:**
- Modify: `guides/ui-patterns/forms/{vi,en}.md`, `guides/ui-patterns/forms/meta.ts` (thêm `color-picker`, `mentions` vào `components`), `apps/docs/test/build.test.ts`.

- [ ] **Step 1: Viết test hỏng** trong `build.test.ts`:
  - trang Forms (cả hai thứ tiếng) có link tới `components/color-picker/` và `components/swatch/` trong cùng một mục;
  - trang Forms có link tới `components/mentions/`;
  - hai trang Coverage không còn "3a–3e" và không còn "Batch 3".

  Run: `pnpm --filter docs build && pnpm vitest run apps/docs/test/build.test.ts`
  Expected: FAIL.

- [ ] **Step 2: Viết nội dung theo spec §4.** Quy tắc viết dạng `- **…**` trong mục Mở rộng / Extending, cả hai thứ tiếng cùng mục và cùng ví dụ. Trong bản tiếng Anh, chữ tiếng Việt phải nằm trong ngoặc kép.

  Run: lệnh ở Step 1, cộng `pnpm vitest run tools/guides`, cộng `pnpm exec playwright test tests/docs.a11y.spec.ts`.
  Expected: PASS.

### Task 6: Sinh `ai/`, changeset, kiểm toàn bộ

- [ ] **Step 1:** Chạy `pnpm ai`. Viết `.changeset/components-3e.md`, minor cho `css`, `js`, `lint`, `react`, nội dung gồm:
  - hai component mới;
  - các hàm `normalizeHex`, `contrastRatio`, `formatRatio` trong `@adtrue/js/lib`;
  - catalog: Tour chuyển `dropped`, bước 3 đã xong;
  - Swatch trỏ sang Color picker.
- [ ] **Step 2:** `generate.test.ts`: chọn mốc mới, ví dụ `| Mentions | ant | have | [mentions](../components/mentions.md) |`. Khẳng định `ai/foundations/coverage.md` có câu "Step 3 is complete".
  Run: `pnpm vitest run tools/ai-gen packages/css/test/catalog.test.ts`
  Expected: PASS.
- [ ] **Step 3:** Xoá `packages/css/test/browser/zz-*.spec.ts` nếu có. Chạy `pnpm check` ở nền, ghi exit code thật (`; echo "exit $?"`).
  Expected: `exit 0`.
- [ ] **Step 4:** `grep -cE '"3[a-e]"' packages/css/src/registry/catalog.ts`
  Expected: 1 (chỉ dòng khai kiểu).

## Các chỗ kế hoạch khác spec

- **Hàm màu đặt trong `@adtrue/js`** (`color.ts`), không dùng lại `packages/tokens/src/contrast.ts`. Lý do: gói tokens không phải phụ thuộc lúc chạy của `@adtrue/js` và React. Test so hai hàm với nhau để không lệch.
- **Câu "bước 3 đã xong"** trong Coverage do ai-gen sinh theo dữ liệu. Hai trang `coverage.mdx` viết tay nên sửa tay ở Task 4, ngay khi dòng `3e` cuối cùng biến mất.
- **Demo:** Color picker vào màn `settings`, Mentions vào màn `detail`. Spec để phần này cho người lập kế hoạch.
- **Dòng phụ trong danh sách của Mentions:** nếu `listbox` chưa hỗ trợ thì thêm một tuỳ chọn (`describe`) vào helper chung, không viết listbox mới.
