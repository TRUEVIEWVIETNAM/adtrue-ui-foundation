# Trả nợ state, đợt 3 (1.22.0): state dữ liệu và `at-media`

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đưa `state-debt.json` về `{}`. Làm `empty`, `skeleton`, `error` cho 9 component dữ liệu, và chuyển trạng thái của `at-media` sang `data-state`.

**Architecture:** State dữ liệu được ghép từ component có sẵn (`at-empty`, `at-skeleton`, `at-alert--danger`). Mỗi component chỉ thêm CSS khi cần chỗ đặt hoặc cần giữ chiều cao. Có ba khuôn đặt chỗ theo hình dạng component, chốt ở Global Constraints. `at-media` nhận `data-state`; hai modifier cũ được giữ nhưng đưa vào `deprecated`, và một luật lint chung cảnh báo mọi modifier deprecated.

**Tech Stack:** CSS thuần, TypeScript (`@adtrue/css` registry, `@adtrue/lint`, `@adtrue/react`), Vitest, Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-16-state-debt-design.md` (mục 8, 9, Test, Phát hành). Các ruling của đợt 1 và 2 vẫn áp dụng (commit `ee51b9f`, `b05c71f`).

## Global Constraints

- Class `at-`, biến `--at-`. Selector CSS của component bắt đầu bằng class của chính nó và nằm ngoài `@layer`. Không có màu mới.
- Khai báo state theo `STATE_SPECS`:
  - `{ id: "empty", attr: "at-empty" }`;
  - `{ id: "skeleton", attr: "at-skeleton" }`;
  - `{ id: "error", attr: "at-alert" }`.
- **Ba khuôn đặt chỗ:**
  - **Bảng (table):** giữ `thead`. Trạng thái nằm trong một `<td class="at-table__empty" colspan="N">`, như `table/examples/empty.html`. Skeleton gồm 3 dòng thật, mỗi ô chứa một `at-skeleton at-skeleton--text`, và `aria-busy="true"` đặt trên `<table>`.
  - **Khung có tiêu đề** (chart, metric trong card, stat-strip, schedule): giữ khung và tiêu đề, thay phần thân bằng trạng thái. Chart đã có sẵn chỗ đặt `at-chart__empty`.
  - **Danh sách** (list, tree, timeline, description-list): trạng thái **thay chỗ** phần tử gốc. Một `<ul>` rỗng không có nghĩa với trình đọc màn hình, và `at-empty` không được nằm trong `<li>`.
- **Nội dung từng trạng thái:**
  - **empty:** `at-empty` gồm `at-empty__title` và `at-empty__text`, có thể có `at-empty__actions`. Không có biến thể nhỏ.
  - **skeleton:** `at-skeleton-group` có `role="region"`, `aria-busy="true"` và `aria-label` ("Đang tải …"). Mỗi `at-skeleton` có `aria-hidden="true"`. Hình dạng mô phỏng nội dung thật; với bảng là `aria-busy` trên `<table>`.
  - **error:** `<div class="at-alert at-alert--danger" role="alert">`, bên trong `at-alert__body` gồm `at-alert__title`, `at-alert__text` và `<button class="at-btn at-btn--sm" type="button">Thử lại</button>`.
- Mỗi `states.html` có ba khối kèm tiêu đề `<h3>` "Rỗng", "Đang tải", "Lỗi tải" (hoặc gom vào `at-stack` sẵn có của file). React không thêm prop cho state dữ liệu; bản React của ví dụ ghép từ `EmptyState`, `Skeleton`, `SkeletonGroup`, `Alert`, `Button` (hoặc JSX thường khi component React không dựng được chỗ đặt).
- Skeleton không làm giật bố cục: khi dữ liệu về, chiều cao vùng dữ liệu đổi không quá ±4px.
- Ảnh mẫu `basic.html` không đổi. Không commit khi chưa được yêu cầu. `pnpm check` phải xanh. File `ai/` chỉ sinh bằng `pnpm ai`.

## Review Focus

1. **Bảng skeleton giật bố cục.** Chiều cao `tbody` của skeleton 3 dòng so với 3 dòng thật lệch quá 4px. Test này có trong spec; thuộc Task 1.
2. **Stat-strip skeleton đổi chiều cao.** Ô số trống cao hơn hoặc thấp hơn ô có số. So `at-stats` khi đang tải với `at-stats` có dữ liệu, lệch tối đa 4px. Thuộc Task 2.
3. **Nút "Thử lại" của alert lỗi không đạt tương phản** trên nền `danger-light` ở chế độ tối. Test axe sẵn có của `examples.spec.ts` có kiểm tương phản, nên phủ được khi ví dụ đã nằm trong `states.html`. Thuộc Task 1 (lần đầu xuất hiện).
4. **Lint báo `at-media--error` hai lần, hoặc không báo.** Phải đúng một cảnh báo `AT-DEPRECATED-01`, và `at-tabs--pills` vẫn chỉ báo `AT-TABS-01`. Thuộc Task 4.
5. **React `MediaThumb status="error"` vẫn viết class cũ.** Test static parity so với `states.html`, và test component kiểm có `data-state="error"`, không còn class `at-media--error`. Thuộc Task 4.

---

### Task 1: Bảng và chart

**Files:**
- Modify: `packages/css/src/components/table/{table.css,meta.ts,examples/states.html}`, `packages/css/src/components/chart/{chart.css,meta.ts,examples/states.html}`
- Modify: `packages/react/examples/table/states.tsx`, `packages/react/examples/chart/states.tsx`
- Modify: `packages/css/src/registry/state-debt.json`
- Test: `packages/css/test/states.test.ts` (describe mới `"state debt batch 3 (spec 2026-12-16-state-debt-design.md)"`), `packages/css/test/browser/states.spec.ts`

**Interfaces:**
- Produces: khuôn markup cho skeleton và error mà Task 2 và 3 dùng lại; helper test `doneData(name)` trong describe đợt 3, kiểm cả ba state được khai báo (hoặc miễn) và không còn trong nợ.

- [ ] **Bước 1: Viết test hỏng.**
  - `states.test.ts`: `doneData("table")`, `doneData("chart")`.
  - `states.spec.ts` (Review Focus 1), describe `"data states"`: trong `table/states.html`, chiều cao `tbody` của bảng `[aria-busy="true"]` bằng chiều cao `tbody` của bảng có 3 dòng dữ liệu ±4px, ở cả hai chế độ màu. Ví dụ phải có một bảng thường 3 dòng cạnh bảng skeleton để so.
- [ ] **Bước 2:** `pnpm vitest run packages/css/test/states.test.ts` và Playwright `-g "data states"`. Kỳ vọng: FAIL.
- [ ] **Bước 3:** thêm ví dụ (table: một bảng 3 dòng, một skeleton, một lỗi trong `td colspan`; chart: skeleton dạng khối cột bằng `at-skeleton--block` trong `at-chart__empty`, lỗi cũng trong `at-chart__empty`), khai báo state, xoá nợ, viết bản React. CSS chỉ thêm khi test chiều cao đỏ: `.at-table__empty` chứa alert không có padding thừa; ô skeleton cao bằng ô chữ.
- [ ] **Bước 4:** vitest `packages/css/test packages/react packages/lint`, build css + react harness, Playwright `packages/css/test/browser packages/react/test/browser -g "table|chart|data states"`. Kỳ vọng: PASS, gồm axe (Review Focus 3) và parity.

### Task 2: Khung có tiêu đề: metric, stat-strip, schedule

**Files:**
- Modify: `meta.ts`, `examples/states.html` và CSS khi cần của `metric`, `stat-strip`, `schedule`; `state-debt.json`
- Modify: `packages/react/examples/{metric,stat-strip,schedule}/states.tsx`
- Test: `states.test.ts`, `states.spec.ts`

**Interfaces:**
- Consumes: khuôn của Task 1, `doneData`.
- Produces:
  - metric: thẻ `at-card` giữ tiêu đề; `at-card__body` chứa `at-empty`, hoặc skeleton (một `--text` cho nhãn, một `at-skeleton--block` cao bằng dòng số), hoặc alert;
  - stat-strip: skeleton giữ nguyên `<dl class="at-stats">` và các `at-stats__item`, chỉ thay `dt` / `dd` bằng `at-skeleton--text` trong chính phần tử đó, `aria-busy="true"` trên `at-stats`; empty và error thay chỗ cả `at-stats`;
  - schedule: giữ `at-schedule__scale`; vùng lịch chứa trạng thái.

- [ ] **Bước 1: Viết test hỏng:** `doneData` cho ba component; Playwright (Review Focus 2): chiều cao `at-stats[aria-busy="true"]` bằng `at-stats` có số ±4px.
- [ ] **Bước 2:** chạy. Kỳ vọng: FAIL.
- [ ] **Bước 3:** ví dụ, meta, xoá nợ, React. CSS khi test chiều cao đỏ (ví dụ `.at-stats__value .at-skeleton` cao bằng dòng chữ số).
- [ ] **Bước 4:** vitest và Playwright `-g "metric|stat-strip|schedule|data states"`. Kỳ vọng: PASS.

### Task 3: Danh sách: list, tree, timeline, description-list

**Files:**
- Modify: `meta.ts`, `examples/states.html` của `list`, `tree`, `timeline`, `description-list`; `state-debt.json`
- Modify: `packages/react/examples/{list,tree,timeline,description-list}/states.tsx`
- Test: `states.test.ts`

**Interfaces:**
- Consumes: khuôn của Task 1, `doneData`.
- Produces: trạng thái thay chỗ phần tử gốc. Skeleton có 3–5 dòng `at-skeleton--text` với độ rộng khác nhau qua thuộc tính `style="width: …"` (đã có trong ví dụ skeleton). Với timeline, mỗi dòng có thêm `at-skeleton--circle` cho chấm mốc. Không thêm CSS.

- [ ] **Bước 1: Viết test hỏng:** `doneData` cho bốn component.
- [ ] **Bước 2:** chạy. Kỳ vọng: FAIL.
- [ ] **Bước 3:** ví dụ, meta, xoá nợ, React.
- [ ] **Bước 4:** vitest và Playwright `-g "list|tree|timeline|description-list"`. Kỳ vọng: PASS (axe, parity).

### Task 4: `at-media` sang `data-state`, luật lint cho modifier deprecated

**Files:**
- Modify: `packages/css/src/components/media-thumb/{media-thumb.css,meta.ts,examples/*.html}`
- Modify: `packages/lint/src/components.ts`, `packages/lint/src/rules.ts`
- Modify: `packages/react/src/components/media-thumb.tsx`, `packages/react/examples/media-thumb/*.tsx`
- Modify: `packages/css/test/states.test.ts` (test "no state classes as modifiers" chấp nhận modifier đã deprecated), `state-debt.json`
- Test: `packages/lint/test/` (file mới `deprecated.test.ts`), `packages/react/test/components.test.tsx`, `packages/css/test/browser/states.spec.ts`

**Interfaces:**
- Produces:
  - CSS: `.at-media[data-state="processing"]` và `.at-media[data-state="error"]` vẽ giống hệt hai modifier cũ; hai modifier cũ giữ nguyên luật CSS;
  - meta:
    - state `{ id: "custom", attr: "data-state", values: ["processing", "error"], meaning: … }`;
    - `deprecated: [{ modifier: "processing", since: "1.22.0", use: … }, { modifier: "error", since: "1.22.0", use: … }]`, với `use` có nội dung "dùng data-state=\"processing\" / \"error\"" (vi) và "use data-state=\"processing\" / \"error\"" (en);
    - ví dụ dùng `data-state`;
  - lint: luật `AT-DEPRECATED-01` (level `warn`, category `style`) đọc `deprecated` của mọi component và báo mỗi phần tử mang `<root>--<modifier>` một lần, kèm `use.en`. Bỏ qua `tabs:pills` vì `AT-TABS-01` đã báo với lời khuyên cụ thể hơn;
  - test registry: modifier bị cấm được phép nếu nằm trong `deprecated` của component;
  - React: giữ tên prop `status?: "processing" | "error"` (đổi tên là breaking change), nhưng viết ra `data-state`.

- [ ] **Bước 1: Viết test hỏng:**
  - lint: `<figure class="at-media at-media--error">` cho đúng một `AT-DEPRECATED-01`; `at-tabs--pills` cho `AT-TABS-01` và không có `AT-DEPRECATED-01` (Review Focus 4);
  - React: `renderToStaticMarkup(<MediaThumb status="error" />)` chứa `data-state="error"` và không chứa `at-media--error` (Review Focus 5);
  - Playwright: `.at-media[data-state="error"] .at-media__frame` có viền `--at-color-danger`; `[data-state="processing"]` có viền nét đứt;
  - `states.test.ts`: `media-thumb` không còn trong nợ.
- [ ] **Bước 2:** chạy. Kỳ vọng: FAIL.
- [ ] **Bước 3:** cài đặt theo Interfaces; xoá mục `--error` khỏi nợ. Lúc này `state-debt.json` là `{}`.
- [ ] **Bước 4:** vitest `packages/lint packages/css/test packages/react`, rồi Playwright `-g "media|data states"`. Kỳ vọng: PASS.

### Task 5: AI, changeset, kiểm tra toàn bộ

**Files:**
- Regenerate: `ai/` (`pnpm ai`)
- Modify: test dùng `table × skeleton` làm ví dụ "còn nợ" (`tools/ai-gen/test/generate.test.ts`, `apps/docs/test/build.test.ts`). Khi nợ đã rỗng, các test này chuyển sang kiểm "không còn mục Missing" (trang States không có ô "Missing", `components.json` không có `missingStates` khác rỗng).
- Create: `.changeset/state-debt-batch3.md` (minor cho `@adtrue/css`, `@adtrue/lint`, `@adtrue/react`)

- [ ] **Bước 1:** `pnpm ai`, `pnpm vitest run tools/ai-gen apps/docs/test`. Kỳ vọng: FAIL ở các test "còn nợ"; sửa như trên rồi chạy lại. Kỳ vọng: PASS.
- [ ] **Bước 2:** changeset tiếng Việt: state dữ liệu theo ba khuôn đặt chỗ; `at-media` dùng `data-state`, modifier cũ deprecated; luật `AT-DEPRECATED-01`; dòng "danh sách nợ đã rỗng".
- [ ] **Bước 3:** `pnpm check` chạy nền. Kỳ vọng: xanh.
- [ ] **Bước 4:** báo cáo. Không commit; hỏi người dùng.

## Quyết định cần duyệt

1. **Lint chưa có cơ chế deprecated dùng chung.** Spec mục 9 viết "lint cảnh báo qua cơ chế deprecated sẵn có", nhưng thực tế chỉ có luật riêng cho `at-tabs--pills`. Kế hoạch thêm luật chung `AT-DEPRECATED-01` đọc `deprecated` trong meta. Tabs vẫn giữ luật riêng, nên không bị báo hai lần.
2. **React `MediaThumb` giữ tên prop `status`** thay vì đổi thành `state` như spec viết. Prop `status` đang được dùng, đổi tên sẽ là breaking change. Chỉ phần HTML render ra đổi sang `data-state`.
3. **Với list, tree, timeline, description-list, trạng thái thay chỗ cả danh sách** chứ không nằm bên trong nó, vì `at-empty` hay alert đặt trong `<li>` sai ngữ nghĩa. Bảng thì giữ dòng tiêu đề cột (dùng ô `colspan`), các khung có tiêu đề thì giữ tiêu đề.
