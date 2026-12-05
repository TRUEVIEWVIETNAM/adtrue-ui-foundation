# 1.10.0: góp ý Transcoder về 1.9.0: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm hai cảnh báo vào checker (ô ngày trơn, hàng nút ở page header / card), và thêm khe nút bên trong ô nhập (chép, hiện / ẩn) cho các giá trị lâu dài như URL RTMP và stream key.

**Architecture:**
- **Hai luật mới** khai báo trong `packages/lint/src/rules.ts`. Phần kiểm tra chạy trên DOM, trong `checkStructure` của `packages/lint/src/components.ts`.
- **Khe nút** gồm hai element mới của component input: `at-input__actions` và `at-input__action`.
  - CSS nằm trong `packages/css/src/components/input`.
  - JS: behavior mới `data-at-reveal`. `copy` được sửa để đọc `.value` của ô nhập.
  - React: `Input` nhận prop `actions`.

**Tech Stack:** TypeScript, linkedom, CSS thuần, Vitest (happy-dom), Playwright, React SSR.

**Spec:** `docs/superpowers/specs/2026-12-05-transcoder-feedback-1.9-design.md`

## Global Constraints

- Biến CSS có tiền tố `--at-`, class có tiền tố `at-`.
- Bản minor 1.10.0. Không đổi tên, không bỏ class, token, prop hay rule ID nào.
- Hai luật mới có `level: "warn"`, `category: "style"`, `exampleFile: "x.html"`.
- WCAG AA: icon của nút trong ô đạt 3:1, viền focus đạt 3:1.
- Không sửa tay file trong `ai/`: sửa nguồn rồi chạy `pnpm ai`.
- Tên component và tiêu đề ví dụ có bản `en`. Nội dung tiếng Việt viết bằng tiếng Việt.
- TDD. `pnpm check` phải xanh. Không commit / push khi người dùng chưa yêu cầu. Các bước "Commit" chỉ chạy khi đã được cho phép.

## Review Focus

1. **Picker của chính AdTRUE không bị báo.** Ví dụ của date-picker, date-range-picker, date-time-picker, month-picker và time-picker phải sạch. Test "all component examples are clean" đã giữ điều này: chạy lại ở Task 1.
2. **Thuộc tính sinh từ template.** `<input type="<?php print $t ?>">` và `<input {{ .Attrs }}>` không bị báo, theo cùng quy tắc `TEMPLATE` mà AT-ARIA-01 đang dùng. Test ở Task 1.
3. **Nút trong menu không bị đếm.** Header có "Sửa" cùng một `at-menu` chứa 5 `at-btn` thì không bị báo. Test ở Task 2.
4. **Chép giá trị đang bị che.** Ô `type="password"` vẫn chép ra giá trị thật, không phải dấu chấm. Nút chép trỏ vào id không tồn tại thì không ném lỗi. Test ở Task 3.
5. **Chữ dài không chui dưới nút.** Ô có 2 nút và một URL rất dài: vùng chữ kết thúc trước nút đầu tiên. Test ở Task 4 (trình duyệt).

---

### Task 1: Luật `AT-DATE-01` (ô ngày trơn)

**Files:**
- Modify: `packages/lint/src/rules.ts`: thêm rule vào khối `rules.push(...)` của AT-CLASS-01 / AT-ARIA-01 / AT-NEST-01. Sửa `rules.slice(-3)` thành số đúng, hoặc đăng ký `ruleById` riêng như AT-MIGRATE.
- Modify: `packages/lint/src/components.ts`: thêm `"AT-DATE-01"` vào union `ComponentFinding.ruleId`. Phần kiểm tra nằm trong `checkStructure`, **trước** dòng `if (!opts.nesting) return out;`, để partial cũng bị kiểm.
- Test: `packages/lint/test/components.test.ts`

**Interfaces:**
- Produces: rule ID `AT-DATE-01`. Task 2 nối thêm union và khối rule theo cùng cách.

Nội dung rule:
- `title`: "Dates through AdTRUE pickers".
- `statement`: "`<input type=date|datetime-local|month|time>` SHOULD sit inside `at-datepicker`, `at-daterange`, `at-datetimepicker`, `at-monthpicker` or `at-timepicker`; a bare one renders the browser's own field."
- `bad`: `<input class="at-input" type="date" aria-label="Từ ngày">`
- `good`: lấy markup tối thiểu từ `packages/css/src/components/date-picker/examples/basic.html`.

Lời nhắn theo kiểu ô:

| Kiểu ô | Lời nhắn |
|---|---|
| date | `Bare date input: use Date picker (at-datepicker), or Date range picker (at-daterange) for a from–to filter.` |
| datetime-local | `… use Date time picker (at-datetimepicker).` |
| month | `… use Month picker (at-monthpicker).` |
| time | `… use Time picker (at-timepicker).` |

- [ ] **Step 1: Write the failing tests** `describe("AT-DATE-01")`:
  - `find("a.tpl.php", '<input class="at-input" type="date" aria-label="x">', "AT-DATE-01")`: có 1 kết quả, `level` là `"warn"`, `message` chứa `"at-daterange"`. Đuôi `.tpl.php` chứng minh partial cũng bị kiểm.
  - Kiểu `datetime-local` thì `message` chứa `at-datetimepicker`. Kiểu `month` chứa `at-monthpicker`. Kiểu `time` chứa `at-timepicker`.
  - Ô `type="date"` nằm trong `<div class="at-datepicker">…</div>`: không có kết quả.
  - `<input type="text">`: không có kết quả.
  - `'<input class="at-input" type="<?php print $t ?>" aria-label="x">'` và `'<input {{ .Attrs }} type="date">'` (đuôi `.gohtml`): không có kết quả.
- [ ] **Step 2:** Chạy `pnpm vitest run packages/lint/test/components.test.ts`. Kỳ vọng FAIL (chưa có rule).
- [ ] **Step 3:** Viết rule và phần kiểm tra:
  - selector `input[type=date i], input[type=datetime-local i], input[type=month i], input[type=time i]`;
  - bỏ qua khi `el.closest(".at-datepicker, .at-daterange, .at-datetimepicker, .at-monthpicker, .at-timepicker")`;
  - bỏ qua khi `TEMPLATE.test(rawTag(text, pos(el)))`.
- [ ] **Step 4:** Chạy `pnpm vitest run packages/lint/test`. Kỳ vọng PASS, gồm cả test ví dụ good/bad trong `rules.test.ts` và "all component examples are clean". Ví dụ nào trong docs vi phạm thì sửa ví dụ, không nới luật.
- [ ] **Step 5: Commit:** `git commit -m "Checker: cảnh báo ô ngày trơn (AT-DATE-01)"`

---

### Task 2: Luật `AT-ACTIONS-01` (hàng nút)

**Files:**
- Modify: `packages/lint/src/rules.ts`, `packages/lint/src/components.ts`: theo cùng cách với Task 1. Phần kiểm tra cũng chạy cả với partial.
- Test: `packages/lint/test/components.test.ts`

**Interfaces:**
- Consumes: union `ComponentFinding.ruleId` của Task 1.
- Produces: rule ID `AT-ACTIONS-01`.

Nội dung rule:
- `title`: "One primary action, the rest in a menu".
- `statement`: "`at-page-header__actions` and `at-card__actions` SHOULD hold at most two `at-btn` and at most one `at-btn--filled`; put further record actions in an `at-menu` (\"Thao tác\")."
- `bad`: 3 `at-btn--default` "Sửa", "Tắt phiên", "Xoá" trong `at-page-header__actions`.
- `good`: `at-btn--filled` "Sửa", kèm `at-menu` (markup như `good` của AT-NEST-01) chứa các thao tác còn lại.

Cách đếm cho mỗi container khớp `.at-page-header__actions, .at-card__actions`:
- `btns` là mọi `.at-btn` con cháu, trừ những nút có `closest(".at-menu__content")` nằm bên trong container. Nút trong `at-stack` hay `at-button-group` bọc ngoài vẫn được đếm.
- `at-icon-btn` không có class `at-btn`, nên tự nhiên không bị đếm.
- Từ 3 nút trở lên thì báo: `${n} buttons in .${cls}: keep one primary action and move the rest into an at-menu ("Thao tác").`
- Từ 2 nút `--filled` trở lên thì báo riêng: `${n} filled buttons in .${cls}: one primary action per area.`
- Vị trí báo là vị trí của container.

- [ ] **Step 1: Write the failing tests** `describe("AT-ACTIONS-01")`:
  - Page header có 5 `at-btn at-btn--default`: có 1 kết quả, `message` chứa `"5 buttons"` và `"at-menu"`.
  - `at-card__actions` có 2 `at-btn at-btn--filled`: có 1 kết quả, `message` chứa `"filled"`.
  - Có 3 nút, trong đó 2 nút filled: có 2 kết quả.
  - `at-btn--filled` cùng một `at-menu` có `at-menu__content` chứa 5 `<a class="at-btn …">`: không có kết quả.
  - 2 nút (1 filled, 1 default) cùng 3 `at-icon-btn`: không có kết quả.
  - 3 nút bọc trong `<div class="at-button-group">`: có 1 kết quả.
- [ ] **Step 2:** Chạy `pnpm vitest run packages/lint/test/components.test.ts`. Kỳ vọng FAIL.
- [ ] **Step 3:** Viết rule và phần kiểm tra.
- [ ] **Step 4:** Chạy `pnpm vitest run packages/lint/test`. Kỳ vọng PASS. Sau đó chạy `pnpm lint:ui` (hoặc lệnh mà `pnpm check` dùng để quét docs, guides và apps). Có cảnh báo trong ví dụ của repo thì sửa ví dụ. Riêng ví dụ cố ý minh hoạ sai (khối "Không nên") thì giữ nguyên, nếu cơ chế loại trừ hiện có cho phép.
- [ ] **Step 5: Commit:** `git commit -m "Checker: cảnh báo hàng nút ở page header / card (AT-ACTIONS-01)"`

---

### Task 3: JS: chép giá trị của ô và behavior `reveal`

**Files:**
- Modify: `packages/js/src/behaviors/copy.ts`. Nguồn là `HTMLInputElement` hoặc `HTMLTextAreaElement` thì dùng `.value`, còn lại dùng `textContent`. Cập nhật comment đầu file.
- Create: `packages/js/src/behaviors/reveal.ts`
- Modify: `packages/js/src/lib.ts`: import `reveal` và thêm vào mảng `define`.
- Test: `packages/js/test/new-inputs.test.ts` (`describe("copy from input")`, `describe("reveal")`)

**Interfaces:**
- Produces: `export const reveal: Behavior` với `name: "reveal"` và `selector: "[data-at-reveal]"`. Giá trị của thuộc tính là id của `<input>`.
- Hành vi lấy theo `password-input.ts`:
  - **Nhãn:** `aria-label` giữ cố định. Nếu chưa có thì đặt `"Hiện giá trị"` / `"Show value"` theo `lang`.
  - **Trạng thái:** `aria-pressed` bằng `String(input.type === "text")`, icon `eye` / `eye-off` render bằng `spriteUrl()`.
  - **Bấm nút:** đổi `type` của ô giữa `password` và `text`.
  - **Ô bị khoá:** nút `disabled` theo ô.
  - **Gỡ behavior:** trả ô về `password` và gỡ listener.
  - **Không tìm thấy ô:** id sai thì `attach` trả về và không làm gì.

- [ ] **Step 1: Write the failing tests:**
  - Copy:
    - mock `navigator.clipboard.writeText`;
    - ô `<input id="k" type="password" value="sk_live_123" readonly>` cùng nút `data-at-copy="k"`: bấm nút thì `writeText` được gọi với `"sk_live_123"`;
    - ô `<textarea id="t">abc</textarea>`: chép ra `"abc"`;
    - `data-at-copy="nope"`: bấm nút không ném lỗi, `writeText` không được gọi.
  - Reveal:
    - ô `type="password"` cùng nút `data-at-reveal`: sau `init`, `aria-pressed="false"` và `<use>` trỏ `#at-icon-eye`;
    - bấm một lần: ô thành `type="text"`, `aria-pressed="true"`, icon `eye-off`, `aria-label` không đổi;
    - `destroy(document)`: ô trở lại `password`;
    - ô `disabled`: nút `disabled`.
- [ ] **Step 2:** Chạy `pnpm vitest run packages/js/test/new-inputs.test.ts`. Kỳ vọng FAIL.
- [ ] **Step 3:** Viết `reveal.ts`, sửa `copy.ts`, đăng ký behavior trong `lib.ts`.
- [ ] **Step 4:** Chạy `pnpm vitest run packages/js/test`. Kỳ vọng PASS.
- [ ] **Step 5: Commit:** `git commit -m "JS: chép giá trị ô nhập, behavior reveal"`

---

### Task 4: CSS, meta và ví dụ của khe nút

**Files:**
- Modify: `packages/css/src/components/input/input.css`
- Modify: `packages/css/src/components/input/meta.ts`
- Create: `packages/css/src/components/input/examples/actions.html`
- Modify: `packages/css/src/components/password-input/meta.ts` (`avoid`)
- Test: `packages/lint/test/components.test.ts`, `packages/css/test/browser/inputs.spec.ts`

**Interfaces:**
- Consumes: `data-at-copy` và `data-at-reveal` (Task 3).
- Produces: các class `at-input__actions`, `at-input__action` và `at-input--mono`. Task 5 (React) dùng đúng các tên này.

**CSS:**
- `.at-input__actions` đặt tuyệt đối: `top: 50%`, `right: var(--at-space-1)`, `translateY(-50%)`, `display: flex`, `gap: var(--at-space-1)`.
- `.at-input__action`: copy y nguyên khối khai báo của `.at-password-input__toggle`, gồm cả hover và `:focus-visible`, nhưng bỏ phần định vị tuyệt đối.
- **Chừa chỗ cho nút:**
  - `.at-input__wrap:has(> .at-input__actions) > .at-input` có `padding-right: calc(var(--at-size-control-xs) + var(--at-space-2))`;
  - khi có nút thứ hai (`:has(> .at-input__actions > .at-input__action:nth-child(2))`) thì là `calc(2 * var(--at-size-control-xs) + var(--at-space-3))`.
- **`.at-input--mono`:** `font-family: var(--at-font-mono)`.

**Meta:**
- `modifiers` thêm `"mono"`.
- `elements` và `freeElements` thêm `"actions"`, `"action"`.
- `aria` thêm `{ selector: ".at-input__action", requires: ["aria-label|aria-labelledby"], message: "icon-only action needs an aria-label" }`.
- `noJs` sửa thành "Native control. Copy / reveal actions need @adtrue/js; without JS the buttons do nothing."
- `examples` thêm `{ id: "actions", title: { vi: "Nút trong ô", en: "Actions" }, file: "actions.html" }`.
- `use` thêm vi "Giá trị lâu dài cần chép nhiều lần (URL server, stream key): dùng `at-input__actions`", kèm bản en tương ứng.

**`actions.html`:** hai ô `readonly`, có `at-input--mono` và label thật:
- "URL server RTMP": chỉ có nút chép, icon `copy`;
- "Stream key": `type="password"`, có nút `data-at-reveal` (icon `eye`) và nút `data-at-copy` (icon `copy`).

Mọi nút đều có `aria-label` tiếng Việt và `type="button"`.

**`password-input` meta:** `avoid` thêm vi "Khoá / stream key lâu dài chỉ đọc cần chép (dùng ô nhập có `at-input__actions`)" và bản en.

- [ ] **Step 1: Write the failing tests:**
  - lint: `'<button class="at-input__action" type="button"></button>'` có AT-ARIA-01;
  - lint: `at-input__wrap` chứa `at-input__actions` và `at-input__action` có `aria-label` thì không có AT-NEST-01 / AT-CLASS-01;
  - trình duyệt (`inputs.spec.ts`), theo cách dựng trang của `harness.ts`, với ví dụ `actions` và giá trị URL dài 200 ký tự:
    - hộp của mỗi `.at-input__action` nằm trọn trong hộp của `.at-input`;
    - `input.clientWidth - paddingRight` nhỏ hơn hoặc bằng `actions.getBoundingClientRect().left - input.getBoundingClientRect().left`;
    - ô cao 36px.
- [ ] **Step 2:** Chạy `pnpm vitest run packages/lint/test/components.test.ts` và `pnpm playwright test packages/css/test/browser/inputs.spec.ts`. Kỳ vọng FAIL.
- [ ] **Step 3:** Viết CSS, meta và ví dụ.
- [ ] **Step 4:** Chạy lại hai lệnh ở Step 2, cộng `pnpm vitest run packages/css/test`. Kỳ vọng PASS. Riêng `registry.test.ts` / `spec-coverage.test.ts` có thể đòi khai báo thêm: làm theo lời nhắn của test.
- [ ] **Step 5: Commit:** `git commit -m "Input: khe nút at-input__actions (chép, hiện / ẩn), at-input--mono"`

---

### Task 5: React `Input` nhận `actions`

**Files:**
- Modify: `packages/react/src/components/input.tsx`
- Test: `packages/react/test/components.test.tsx`; kiểm `parity-static.test.tsx` nếu nó so React với ví dụ HTML.

**Interfaces:**
- Consumes: các class của Task 4.
- Produces:

  ```ts
  type InputProps = Base & ({ actions?: undefined; suffix?: ReactNode } | { actions: ReactNode; suffix?: never })
  ```

  `actions` là các nút. Người dùng tự render `<button className="at-input__action" …>`.
- Thêm `mono?: boolean` để bật `at-input--mono`.
- Khi có `actions`: render `at-input__wrap`, trong đó có prefix (nếu có), input và `<div className="at-input__actions">{actions}</div>`.

- [ ] **Step 1: Write the failing test:** `renderToStaticMarkup(<Input aria-label="k" mono readOnly actions={<button className="at-input__action" type="button" aria-label="Chép" data-at-copy="k" />} id="k" />)` phải chứa:
  - `class="at-input__wrap"`;
  - `class="at-input at-input--mono"`;
  - `<div class="at-input__actions"><button class="at-input__action"`.

  Thêm một dòng `// @ts-expect-error` cho `<Input actions={x} suffix="kbps" />`.
- [ ] **Step 2:** Chạy `pnpm vitest run packages/react/test/components.test.tsx`. Kỳ vọng FAIL.
- [ ] **Step 3:** Sửa `input.tsx`.
- [ ] **Step 4:** Chạy `pnpm vitest run packages/react/test` và `pnpm -r typecheck` (hoặc lệnh typecheck trong `pnpm check`). Kỳ vọng PASS.
- [ ] **Step 5: Commit:** `git commit -m "React: Input nhận actions và mono"`

---

### Task 6: Văn bản AI, changeset, kiểm tra toàn bộ

**Files:**
- Modify (sinh lại): `ai/**` bằng `pnpm ai`
- Create: `.changeset/transcoder-1-9.md`

- [ ] **Step 1:** Chạy `pnpm ai`. Kiểm tra:
  - `ai/` có AT-DATE-01 và AT-ACTIONS-01;
  - `ai/components/input.md` có `actions`, `action`, `mono` và ví dụ "Actions".

  Không thêm hai luật mới vào `TOP_RULES` của `tools/ai-gen/src/generate.ts`: đó là danh sách luật hay gặp nhất, và hai luật này chỉ là cảnh báo.
- [ ] **Step 2:** Viết changeset `minor` cho mọi gói `@adtrue/*` (giống các changeset trước, để giữ đồng phiên bản). Nội dung một đoạn tiếng Việt:
  - hai cảnh báo mới;
  - khe nút trong ô;
  - `data-at-copy` chép được giá trị của ô nhập;
  - `data-at-reveal`;
  - prop `actions` / `mono` của React.
- [ ] **Step 3:** Chạy `pnpm check`. Kỳ vọng: build, vitest, playwright và `lint:ui` đều xanh.
- [ ] **Step 4:** Mở trang Input của docs trong preview. Kiểm tra ví dụ "Actions":
  - con mắt đổi được giữa che và hiện;
  - nút chép báo "Đã chép";
  - chế độ sáng / tối đều ổn.

  Chụp màn hình làm bằng chứng. Báo kết quả cho người dùng. Không commit / push nếu chưa được yêu cầu.

---

### Task 7: `.at-table-wrap` có `position: relative` (mục 4 của báo cáo, thêm sau khi duyệt)

**Files:**
- Modify: `packages/css/src/components/table/table.css` (khối `.at-table-wrap` đầu file)
- Test: `packages/css/test/browser/table.spec.ts`

- [ ] **Step 1: Write the failing test:** ở viewport 1024px, dựng trang có `.at-table-wrap` chứa bảng rộng 2000px với một ô `<th class="at-table__actions"><span class="at-sr-only">Thao tác</span></th>` ở cột cuối. Chạy ba trường hợp: `at-table--no-stack`, `at-table--sticky-first-col` và wrap có `style="overflow-x:auto"`. Kỳ vọng `document.documentElement.scrollWidth` không lớn hơn `innerWidth`.
- [ ] **Step 2:** Chạy `pnpm exec playwright test packages/css/test/browser/table.spec.ts --project=light`. Kỳ vọng FAIL.
- [ ] **Step 3:** Thêm `position: relative` vào `.at-table-wrap`.
- [ ] **Step 4:** Build CSS, rồi chạy lại lệnh ở Step 2. Kỳ vọng PASS. Ghi vào changeset của Task 6.
