# Khung state: kế hoạch triển khai

> **Cho agent thực thi:** BẮT BUỘC dùng superpowers:subagent-driven-development hoặc superpowers:executing-plans để làm theo từng task. Các bước dùng checkbox (`- [ ]`).

**Mục tiêu:** đặt bộ state chuẩn vào registry, kèm ma trận bắt buộc theo nhóm, test độ phủ, danh sách nợ, token read-only, quy tắc lint, file cho AI và trang docs "States". Không sửa CSS component nào.

**Kiến trúc:** `packages/css/src/registry/states.ts` là nguồn duy nhất, chứa bộ state, markup hợp lệ và ma trận. Test, lint, `tools/ai-gen` và docs đều đọc từ file này. Chỗ thiếu hiện có nằm trong `state-debt.json`, file này chỉ được phép co lại.

**Công nghệ:** TypeScript, Vitest, Playwright, Astro/Starlight, pnpm workspace.

**Spec:** `docs/superpowers/specs/2026-12-16-state-framework-design.md` (đã duyệt 2026-12-16). Người làm đọc cả spec lẫn kế hoạch này.

## Ràng buộc chung

- Không commit, không push khi người dùng chưa yêu cầu (AGENTS.md). Cuối mỗi task chỉ chạy test; người dùng sẽ commit sau.
- Viết test trước (TDD). `pnpm check` phải xanh trước khi báo xong.
- Biến CSS có tiền tố `--at-`, class có tiền tố `at-`. State luôn là thuộc tính HTML/ARIA, không bao giờ là class.
- File trong `ai/` sinh bằng `pnpm ai`, không sửa tay.
- Tên luôn bằng tiếng Anh: trang "States", h1 "States" ở cả `/foundations/states/` và `/vi/foundations/states/`; nội dung trang tiếng Việt viết bằng tiếng Việt.
- Chữ đạt WCAG AA 4.5:1, viền và đồ hoạ 3:1.
- Lý do miễn trừ phải có cả `vi` và `en`, mỗi bản dài tối thiểu 20 ký tự.
- Danh sách modifier cấm (trừ khi nằm trong danh sách nợ): `disabled`, `readonly`, `loading`, `error`, `invalid`, `active`, `selected`.
- Phát hành bản minor 1.19.0, không có breaking change.

## Điểm cần chú ý khi review

1. **`aria-busy` dùng cho hai state.** Khai báo `aria-busy` phải được hiểu là `loading`; `skeleton` phải khai báo class `at-skeleton`. Có test ở Task 1.
2. **Vừa khai báo state vừa miễn trừ chính state đó.** Đây là mâu thuẫn, test phải đỏ. Có test ở Task 3.
3. **Danh sách nợ cũ không được dọn.** Bước 2 thêm read-only cho `input` mà quên xoá mục nợ thì test phải đỏ và chỉ đúng tên component. Có test ở Task 3.
4. **Lint báo nhầm modifier thật.** `at-alert--success`, `at-badge--warning` là modifier thật nên không được báo AT-STATE-01. Chỉ class chưa có trong registry và có đuôi trạng thái mới bị báo. Có test ở Task 5.
5. **Read-only ở chế độ tối.** Chữ thân trên `--at-color-bg-readonly` phải đạt 4.5:1 ở cả sáng lẫn tối, và nền này phải khác nền disabled (`surface-subtle`). Có test ở Task 4.

---

### Task 1: Bộ state chuẩn trong registry

**Files:**
- Modify: `packages/css/src/registry/types.ts`
- Create: `packages/css/src/registry/states.ts`
- Modify: `packages/css/src/registry/index.ts` (export thêm)
- Test: `packages/css/test/states.test.ts` (tạo mới)

**Interfaces:**
- Produces (trong `types.ts`):
  ```ts
  export type StateId = "disabled" | "readonly" | "loading" | "selected" | "indeterminate" | "expanded"
    | "invalid" | "warning" | "success" | "empty" | "skeleton" | "error" | "overflow" | "custom";
  export interface ComponentState { id: StateId; attr: string; values?: string[]; meaning: string }
  // ComponentMeta thêm:
  requiredStates?: StateId[];
  stateExemptions?: { id: StateId; reason: Bilingual }[];
  ```
- Produces (trong `states.ts`, export qua `@adtrue/css/registry`):
  ```ts
  export type StateKind = "control" | "validation" | "data";
  export interface StateSpec {
    id: Exclude<StateId, "custom">; kind: StateKind;
    attrs: string[];            // giá trị hợp lệ cho ComponentState.attr
    values?: string[];          // giá trị bắt buộc nếu có (warning: ["warning"], success: ["success"])
    css?: RegExp;               // bằng chứng trong CSS của component; không có = không kiểm CSS
    meaning: Bilingual;         // cột "Nghĩa" trong spec
    visual: Bilingual;          // mục "Quy tắc hiển thị chung" trong spec
  }
  export const STATE_SPECS: StateSpec[];            // theo thứ tự trong spec
  export const GROUP_REQUIRED: Record<ComponentGroup, StateId[]>;
  export const GROUP_RECOMMENDED: Record<ComponentGroup, StateId[]>;
  export const BANNED_STATE_MODIFIERS: readonly string[];
  export function stateSpec(id: StateId): StateSpec | undefined;
  export function requiredStates(c: ComponentMeta): StateId[];   // nhóm ∪ requiredStates − miễn trừ, không trùng
  export function declaredStates(c: ComponentMeta): StateId[];   // id ≠ custom, không trùng
  export function missingStates(c: ComponentMeta): StateId[];    // required − declared − ["overflow" nếu có ví dụ longText]
  ```

Giá trị đã chốt từ spec:

| id | attrs | css |
|---|---|---|
| disabled | `disabled`, `aria-disabled` | `/:disabled\|\[disabled\]\|\[aria-disabled/` |
| readonly | `readonly`, `aria-readonly` | `/:read-only\|\[readonly\]\|\[aria-readonly/` |
| loading | `aria-busy` | `/\[aria-busy/` |
| selected | `checked`, `aria-selected`, `aria-pressed`, `aria-current` | `/:checked\|\[aria-selected\|\[aria-pressed\|\[aria-current/` |
| indeterminate | `indeterminate`, `aria-checked` | `/:indeterminate\|\[aria-checked="mixed"\]/` |
| expanded | `aria-expanded`, `open` | `/\[open\]\|\[aria-expanded/` |
| invalid | `aria-invalid` | `/\[aria-invalid/` |
| warning | `data-validation` (values `warning`) | `/\[data-validation="warning"\]/` |
| success | `data-validation` (values `success`) | `/\[data-validation="success"\]/` |
| empty | `at-empty-state` hoặc một class `at-<root>__empty…` của chính component | (không) |
| skeleton | `at-skeleton` | (không) |
| error | `at-alert`, `at-empty-state` | (không) |
| overflow | `data-at-longtext` | (không) |

- `GROUP_REQUIRED`:
  - action: `disabled`, `loading`;
  - input: `disabled`, `readonly`, `invalid`;
  - data, feedback, overlay: `overflow`;
  - navigation: `selected`, `disabled`;
  - layout, agent: không có.
- `GROUP_RECOMMENDED`:
  - action: `selected`;
  - input: `warning`, `success`, `loading`;
  - data: `selected`;
  - navigation: `overflow`;
  - overlay: `loading`;
  - layout: `overflow`;
  - feedback, agent: không có.
- `BANNED_STATE_MODIFIERS = ["disabled","readonly","loading","error","invalid","active","selected"]`.

- [ ] **Bước 1: Viết test hỏng** trong `packages/css/test/states.test.ts`, `describe("state vocabulary")`:
  - `STATE_SPECS.map(s => s.id)` bằng đúng 13 id theo thứ tự `disabled, readonly, loading, selected, indeterminate, expanded, invalid, warning, success, empty, skeleton, error, overflow`;
  - `stateSpec("loading").attrs` bằng `["aria-busy"]`, và `stateSpec("skeleton").attrs` không chứa `"aria-busy"` (điểm review 1);
  - `stateSpec("warning").values` bằng `["warning"]`;
  - `GROUP_REQUIRED.input` bằng `["disabled","readonly","invalid"]`;
  - `requiredStates` của một meta giả (group `input`, `requiredStates: ["loading"]`, miễn trừ `readonly`) bằng `["disabled","invalid","loading"]`;
  - với mỗi spec, `meaning.vi`, `meaning.en`, `visual.vi`, `visual.en` không rỗng.
- [ ] **Bước 2:** chạy `pnpm vitest run packages/css/test/states.test.ts`. Kỳ vọng: FAIL vì chưa có `states.ts`.
- [ ] **Bước 3:** thêm kiểu vào `types.ts` và viết `states.ts` theo bảng trên. `id` là trường bắt buộc, nên `tsc` sẽ báo lỗi ở mọi `meta.ts`. Task 2 sửa phần đó; cho đến lúc ấy chỉ chạy vitest.
- [ ] **Bước 4:** chạy lại lệnh ở bước 2. Kỳ vọng: PASS.

### Task 2: Gắn `id` cho mọi state đang khai báo, kèm mặc định và miễn trừ riêng

**Files:**
- Modify: `packages/css/src/components/*/meta.ts` (những file có `states` không rỗng, cùng các file nêu dưới)
- Modify: `packages/css/src/registry/load.ts` (`validateRegistry`)
- Test: `packages/css/test/states.test.ts`

**Interfaces:**
- Consumes: `StateId`, `stateSpec` (Task 1).
- Produces: mọi `ComponentState` có `id`; `validateRegistry` báo lỗi khi markup không hợp lệ.

Cách gắn `id` (theo spec):
- `aria-current`, `aria-selected`, `aria-pressed`, `checked` → `selected`;
- `aria-checked` → `selected` (trong `color-scheme`, đây là mục radio của menu);
- `aria-invalid` → `invalid`;
- `aria-busy` → `loading`;
- `disabled` → `disabled`;
- `open`, `aria-expanded` → `expanded`;
- `indeterminate` → `indeterminate`;
- mọi `data-*` còn lại (`data-state`, `data-series`, `data-ticks`, `data-dragging`, `data-drop`, `data-scheme`, `data-collapsed`) và `aria-sort` → `custom`.

Mặc định riêng (đặt `requiredStates`):
- `combobox`, `multi-select`, `search`, `file-upload`, `tags-input`: `["loading"]`;
- `table`, `list`, `tree`, `chart`, `description-list`, `timeline`, `stat-strip`, `metric`, `schedule`: `["empty","skeleton","error"]`.

Miễn trừ (đặt `stateExemptions`; lý do viết theo ý dưới đây, song ngữ, mỗi bản tối thiểu 20 ký tự):
- `button-group`: `disabled`, `loading`. Đây là khung chứa nút; state nằm trên từng nút.
- `form-field`: `disabled`, `readonly`. State nằm trên control bên trong; `form-field` chỉ hiển thị thông báo `invalid`, nên vẫn phải khai báo `invalid`.
- `fieldset`: `readonly`. HTML không có fieldset chỉ đọc; đặt state trên từng control.
- `form-actions`: `disabled`, `readonly`, `invalid`. Đây chỉ là hàng nút cuối form.
- `preset`: `readonly`, `invalid`. Nút điền sẵn không mang giá trị riêng.
- `swatch`: `invalid`. Swatch chọn trong bảng màu cố định, nên không có giá trị sai.
- `breadcrumb`: `disabled`. Mục cuối là trang hiện tại, không có mục bị khoá.

Mọi chỗ thiếu khác **không được miễn trừ**: chúng sẽ vào danh sách nợ ở Task 3.

- [ ] **Bước 1: Viết test hỏng**, `describe("state markup")`, gồm:
  - `it("every declared state has a canonical id and markup")`: với mỗi component và mỗi state có `id !== "custom"`, `stateSpec(id).attrs` chứa `attr`, hoặc với `empty`, `attr` khớp `^at-[a-z-]+__empty`; nếu spec có `values` thì `state.values` phải là tập con của nó.
  - `it("no exemption for a declared state")`: phần giao giữa `declaredStates(c)` và các id được miễn là rỗng (điểm review 2).
  - `it("exemptions give a reason")`: mỗi bản `reason.vi` và `reason.en` có `trim().length >= 20`.
- [ ] **Bước 2:** chạy `pnpm vitest run packages/css/test/states.test.ts`. Kỳ vọng: FAIL vì chưa có `id`.
- [ ] **Bước 3:** gắn `id`, thêm `requiredStates` và `stateExemptions` như trên. `validateRegistry` trả thêm lỗi `"<name>: state <attr> is not valid markup for <id>"` theo cùng điều kiện với test.
- [ ] **Bước 4:** chạy `pnpm vitest run packages/css/test` và `pnpm -r exec tsc --noEmit`. Kỳ vọng: PASS, không lỗi kiểu, kể cả `registry.test.ts` (validateRegistry không báo lỗi nào).

### Task 3: Danh sách nợ và test độ phủ

**Files:**
- Create: `packages/css/scripts/state-debt.ts`
- Create: `packages/css/src/registry/state-debt.json` (sinh một lần bằng script)
- Modify: `packages/css/src/registry/states.ts` (thêm `STATE_DEBT`, `STYLED_ELSEWHERE`)
- Test: `packages/css/test/states.test.ts`

**Interfaces:**
- Consumes: `missingStates`, `declaredStates`, `stateSpec`, `BANNED_STATE_MODIFIERS`.
- Produces:
  ```ts
  /** "<component>": StateId[] cho state còn thiếu, cộng "--<modifier>" cho modifier cấm còn tồn tại. */
  export const STATE_DEBT: Record<string, string[]>;          // import từ state-debt.json
  /** Component có kiểu dáng của state đến từ base.css hoặc component khác: lý do bằng tiếng Anh. */
  export const STYLED_ELSEWHERE: Record<string, Partial<Record<StateId, string>>>;
  export function stateDebt(c: ComponentMeta): { missing: StateId[]; modifiers: string[] };
  ```
- Script: `pnpm --filter @adtrue/css exec tsx scripts/state-debt.ts` ghi `state-debt.json`. Khoá được sắp theo bảng chữ cái, giá trị theo thứ tự của `STATE_SPECS`, rồi đến các modifier. Script chỉ dùng một lần trong task này; về sau người làm chỉ xoá mục bằng tay.

- [ ] **Bước 1: Viết test hỏng**, `describe("state coverage")`. Đặt tên test đúng như sau:
  1. `"every required state is declared, exempted or in debt"`: `missingStates(c)` là tập con của `STATE_DEBT[c.name]`.
  2. `"declared states have CSS"`: với state có `stateSpec(id).css`, gộp mọi file `.css` trong thư mục component rồi kiểm regex khớp. Nếu không khớp thì `STYLED_ELSEWHERE[c.name]?.[id]` phải có lý do.
  3. `"declared states appear in an example"`:
     - state điều khiển và kiểm tra giá trị: `examples/states.html` chứa chuỗi `attr`;
     - state dữ liệu: bất kỳ file ví dụ nào của component chứa chuỗi `attr` (ví dụ `table/examples/empty.html`).
  4. `"no state classes as modifiers"`: các phần tử của `c.modifiers` có trong `BANNED_STATE_MODIFIERS` phải nằm trong `STATE_DEBT[c.name]` dưới dạng `--<modifier>`.
  5. `"debt only shrinks"`: mỗi mục trong `STATE_DEBT` phải còn thiếu thật (state không có trong `declaredStates`, modifier vẫn còn trong `c.modifiers`). Thông báo lỗi có dạng `` `${name}: "${entry}" is no longer missing, remove it from state-debt.json` `` (điểm review 3). Khoá trỏ tới component không tồn tại cũng là lỗi.
  6. `"debt is not used for exempted states"`: không mục nợ nào trùng với id được miễn.
- [ ] **Bước 2:** chạy `pnpm vitest run packages/css/test/states.test.ts -t "state coverage"`. Kỳ vọng: test 1 và 4 FAIL vì chưa có danh sách nợ.
- [ ] **Bước 3:** viết `stateDebt`, `STYLED_ELSEWHERE` (bắt đầu rỗng) và script, rồi chạy script. Kiểm tay `state-debt.json`:
  - `input` có `readonly`;
  - `media-thumb` có `--error` và `--disabled`;
  - `agent` (nhóm agent) không có mục nào.
- [ ] **Bước 4:** chạy lại. Test 2 hoặc 3 có thể FAIL với state đã khai báo từ trước:
  - nếu CSS nằm ở nơi khác (`base.css`, control gốc), ghi vào `STYLED_ELSEWHERE` kèm lý do;
  - nếu ví dụ `states.html` thiếu markup, thêm markup đó vào ví dụ. Chỉ sửa HTML ví dụ, không sửa CSS.
- [ ] **Bước 5:** chạy `pnpm vitest run packages/css`. Kỳ vọng: PASS. Ghi số mục nợ (tổng số state thiếu) để báo cáo ở Task 8.

### Task 4: Token `--at-color-bg-readonly`

**Files:**
- Modify: `packages/tokens/tokens/semantic.tokens.json` (thêm `color.bg-readonly`, đặt sau `surface-selected`)
- Test: `packages/tokens/test/values.test.ts`

**Interfaces:**
- Produces: biến CSS `--at-color-bg-readonly`, token tên `color-bg-readonly` trong `tokens.json`. `usage`: `"background of read-only fields"`; `avoid`: `"disabled fields, page background"`.

- [ ] **Bước 1: Viết test hỏng:**
  - thêm `"color-bg-readonly"` vào danh sách tên ở dòng 22;
  - thêm cặp `["text","bg-readonly"]` và `["text-muted","bg-readonly"]` vào bảng AA text (dòng 110);
  - thêm test mới `it("bg-readonly differs from disabled, surface and page background in both modes")`: với `light` và `dark`, giá trị khác `color-surface-subtle`, `color-surface` và `color-bg` (điểm review 5).
- [ ] **Bước 2:** chạy `pnpm vitest run packages/tokens`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** thêm token. Chọn giá trị (spec để người làm tự quyết): sáng là một màu nhạt nằm giữa `surface` và `surface-hover`, tối là màu nằm giữa `surface` và `surface-subtle`. Dùng primitive nếu có bậc phù hợp, nếu không thì dùng hex.
- [ ] **Bước 4:** chạy lại lệnh ở bước 2, rồi `pnpm --filter @adtrue/tokens build`. Kỳ vọng: PASS, và `dist/tokens.css` có `--at-color-bg-readonly`.

### Task 5: Quy tắc lint AT-STATE-01

**Files:**
- Modify: `packages/lint/src/rules.ts` (thêm rule)
- Modify: `packages/lint/src/components.ts` (`checkClasses`, kiểu `ComponentFinding.ruleId`)
- Test: `packages/lint/test/components.test.ts`

**Interfaces:**
- Consumes: `BANNED_STATE_MODIFIERS`, `stateSpec` từ `@adtrue/css/registry`.
- Produces: rule `AT-STATE-01`:
  - level `error`, category `style`;
  - title `"States are attributes, not classes"`;
  - statement `"Show a state with its attribute from ai/foundations/states.md (disabled, readonly, aria-invalid, aria-busy, aria-selected…), never with a class such as at-input--error. If a component lacks a state, report it instead of styling one."`;
  - bad `<input class="at-input at-input--error">`;
  - good `<input class="at-input" aria-invalid="true" aria-describedby="email-error">`;
  - fix `"Remove the class and set the attribute named in the message."`

  Quy tắc này tự xuất hiện trong `ai/rules.md`, vì `rulesMd` đọc danh sách rule của lint.

Cách bắt: class `at-*` **chưa có trong registry** và có đuôi `--<x>` với `x` thuộc `BANNED_STATE_MODIFIERS ∪ {"warning","success"}` thì báo `AT-STATE-01` thay cho `AT-CLASS-01`. Thông báo: `` `"${cls}" draws a state with a class.` ``; fix: `` `Use ${attrs.join(" or ")} instead.` ``, với `attrs` lấy từ `stateSpec`. Ánh xạ tên: `error` → `invalid`, `active` → `selected`.

- [ ] **Bước 1: Viết test hỏng:**
  - `checkClasses('<input class="at-input at-input--error">')` trả đúng một finding có `ruleId` là `"AT-STATE-01"` và `fix` chứa `aria-invalid`;
  - `at-btn--disabled` cho `fix` chứa `disabled`;
  - `checkClasses('<div class="at-alert at-alert--success">')` trả `[]` (điểm review 4);
  - `at-media-thumb--error` trả `[]` (modifier thật, đang nằm trong danh sách nợ);
  - `at-buton` vẫn trả `AT-CLASS-01`.
- [ ] **Bước 2:** chạy `pnpm vitest run packages/lint/test/components.test.ts`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt quy tắc theo mô tả trên. Thêm `"AT-STATE-01"` vào union `ruleId` và vào chỗ lọc ở `scan.ts:296`, nếu chỗ đó cần biết đến rule mới.
- [ ] **Bước 4:** chạy `pnpm vitest run packages/lint`. Kỳ vọng: PASS. Chạy `pnpm --filter @adtrue/lint build && pnpm lint:ui`. Kỳ vọng: không có finding mới trong repo.

### Task 6: File cho AI

**Files:**
- Modify: `tools/ai-gen/src/generate.ts`
- Test: `tools/ai-gen/test/generate.test.ts`

**Interfaces:**
- Consumes: `STATE_SPECS`, `GROUP_REQUIRED`, `GROUP_RECOMMENDED`, `stateDebt`, `requiredStates`.
- Produces:
  - `function statesMd(input: AiInput): string`, sinh `ai/foundations/states.md`. Nội dung tiếng Anh gồm `# States`, bảng `| id | Markup | Meaning | Visual rule |`, bảng ma trận nhóm (cột Required / Recommended), và mục `## Missing today` liệt kê nợ theo component.
  - Trong `componentMd`, mỗi dòng state viết dạng `` - **selected**: `aria-current` = `page`: … ``. Khi `stateDebt(c).missing` không rỗng, thêm dòng `Missing states: readonly, loading (do not draw them yourself; report the gap).`
  - `components.json`: thêm trường `states[].id` (đã tự có vì truyền `c.states`) và trường `missingStates: StateId[]`.
  - `llms.txt`: thêm một dòng trỏ tới `foundations/states.md`, đặt cạnh dòng Rules.

- [ ] **Bước 1: Viết test hỏng** trong `generate.test.ts`:
  - output có khoá `"foundations/states.md"`, chứa `"# States"`, `"data-validation"` và `"| input |"`;
  - `components/input.md` chứa `"Missing states:"` và `"readonly"`;
  - `components/button-group.md` không chứa `"Missing states:"`;
  - `components.json` của `input` có `missingStates` chứa `"readonly"`;
  - `llms.txt` chứa `"foundations/states.md"`;
  - `rules.md` chứa `"AT-STATE-01"`.
- [ ] **Bước 2:** chạy `pnpm vitest run tools/ai-gen`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt, rồi chạy `pnpm ai`.
- [ ] **Bước 4:** chạy lại lệnh ở bước 2. Kỳ vọng: PASS. `git status ai/` cho thấy `ai/foundations/states.md` mới, cùng các file component có thay đổi.

### Task 7: Trang docs "States"

**Files:**
- Create: `apps/docs/src/components/StateGrid.astro`
- Create: `apps/docs/src/content/docs/foundations/states.mdx`, `apps/docs/src/content/docs/vi/foundations/states.mdx`
- Modify: `apps/docs/astro.config.mjs` (thêm mục sidebar sau Typography)
- Modify: `apps/docs/src/components/ComponentDoc.astro` (mục `states`)
- Test: `apps/docs/test/build.test.ts`

**Interfaces:**
- Consumes: registry (`components`, `STATE_SPECS`, `GROUP_REQUIRED`, `GROUP_RECOMMENDED`, `requiredStates`, `declaredStates`, `stateDebt`).
- Produces:
  - `<StateGrid lang="vi|en" part="vocabulary|matrix|grid" />`;
  - sidebar: `{ label: "States", link: "/foundations/states/" }`, đặt ngay sau `Typography`.

Lưới (`part="grid"`) là một bảng: dòng là component, nhóm theo `COMPONENT_GROUPS`; cột là 13 state. Mỗi ô là một trong các dạng sau:
- `✓`: có khai báo. Ô là link tới `/components/<name>/#states`, hoặc `/vi/components/<name>/#states` ở bản tiếng Việt.
- "Miễn" / "Exempt": `title` mang lý do và ô focus được (`tabindex="0"`).
- "Thiếu" / "Missing": nằm trong nợ.
- rỗng: state không bắt buộc với component đó.

Bảng nằm trong `.at-doc-scroll` (giống ComponentDoc). Cột tên component dùng `position: sticky; left: 0`.

Trên trang từng component, mục `states` thêm cột `id` và dòng "Còn thiếu: …" / "Missing: …" khi có nợ.

- [ ] **Bước 1: Viết test hỏng** trong `build.test.ts`, theo kiểu các test đang có (đọc HTML đã build):
  - `/foundations/states/` và `/vi/foundations/states/` đều có h1 `"States"`;
  - sidebar tiếng Việt và tiếng Anh đều có mục `"States"` ngay sau `"Typography"`;
  - trong lưới bản tiếng Anh, dòng `input`, cột `readonly` có chữ `"Missing"`;
  - dòng `button-group`, cột `loading` có chữ `"Exempt"` và `title` không rỗng;
  - `/components/input/` có chữ `"Missing"` trong mục States.
- [ ] **Bước 2:** chạy `pnpm vitest run apps/docs/test/build.test.ts`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt `StateGrid.astro` và hai trang mdx. Trang tiếng Việt mở đầu bằng một đoạn ngắn giải thích (state là thuộc tính, không phải class; thấy "Thiếu" thì báo, đừng tự vẽ), sau đó đến ba phần vocabulary, matrix, grid. Trang tiếng Anh có cùng cấu trúc.
- [ ] **Bước 4:** chạy lại. Kỳ vọng: PASS. Chạy `pnpm test` cho `apps/docs/test/styles.test.ts` và các test a11y docs trong Playwright (`tests/docs.a11y.spec.ts`) bằng `pnpm exec playwright test tests/docs.a11y.spec.ts tests/docs.responsive.spec.ts`. Kỳ vọng: PASS; nếu các test này có danh sách trang thì thêm trang States vào.

### Task 8: Changeset và kiểm tra toàn bộ

**Files:**
- Create: `.changeset/state-framework.md` (chép định dạng từ `git show f05810d^:.changeset/cloud-feedback-batch3-g.md`)

- [ ] **Bước 1:** viết changeset minor, nội dung tiếng Việt, gồm:
  - khung state;
  - trang States;
  - token `--at-color-bg-readonly` (chưa component nào dùng tới bước 2);
  - quy tắc lint `AT-STATE-01`;
  - `ai/foundations/states.md`;
  - số mục nợ ghi ở Task 3.
- [ ] **Bước 2:** chạy `pnpm check`. Kỳ vọng: xanh toàn bộ (build, vitest, playwright, lint:ui).
- [ ] **Bước 3:** báo cáo cho người dùng gồm:
  - số mục nợ theo nhóm;
  - danh sách `STYLED_ELSEWHERE`;
  - giá trị token đã chọn.

  Không commit; hỏi người dùng có muốn commit không.
