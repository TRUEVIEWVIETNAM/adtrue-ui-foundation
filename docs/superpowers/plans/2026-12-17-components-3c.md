# Component đợt 3c: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm component Splitter, vùng right panel của `app-shell`, bốn khả năng mới của `table` (dòng tổng, dòng mở rộng, kéo độ rộng cột, lưu lựa chọn cột) và hai trang pattern Dialogs, Global header.

**Architecture:**
- Splitter là component mới theo khuôn đợt 3a/3b: thư mục `packages/css/src/components/splitter/`, behavior `packages/js/src/behaviors/splitter.ts`, React `splitter.tsx`.
- Right panel nằm trong `app-shell`: CSS trong `app-shell.css`, JS trong `shell.ts` (đã có sẵn `storageGet`/`storageSet` và cách nhớ `data-collapsed`).
- Table mở rộng `table.css`, `table.ts` và `react/src/components/table.tsx`. Mọi khả năng mới chỉ chạy khi markup có phần tử hoặc modifier của nó.
- Kéo bằng pointer và phím mũi tên viết một lần trong helper `packages/js/src/resize.ts`, dùng chung cho tay kéo của Splitter và tay kéo cột bảng.

**Tech Stack:** CSS thuần (`@layer`), TypeScript, React 19, Astro/Starlight, vitest, Playwright, pnpm monorepo.

**Spec:** `docs/superpowers/specs/2026-12-17-components-3c-design.md`. Spec chung của bước 3: `2026-12-17-missing-components-design.md` (mục 3, định nghĩa xong).

## Global Constraints

- **Giữ nguyên Global Constraints của `docs/superpowers/plans/2026-12-17-components-3a.md`:**
  - tiền tố `at-` và `--at-`;
  - state viết bằng thuộc tính;
  - AA ở cả nền sáng và tối;
  - không tải tài nguyên ngoài;
  - tên giữ tiếng Anh;
  - `style` inline chỉ đặt biến tuỳ chỉnh;
  - dữ liệu ví dụ là dữ liệu AdTRUE thật, tiếng Việt;
  - mọi ví dụ HTML có bản React cùng tên;
  - thứ tự build trước khi chạy test trình duyệt;
  - `ai/` chỉ sinh bằng `pnpm ai`;
  - không commit khi chưa được yêu cầu.
- **Bài học từ đợt 3b:**
  - Id do behavior sinh phải có dạng `at-<tên>-<N>` (hoặc `at-<tên>-<N>-<M>`), để bộ chuẩn hoá của test parity coi là id sinh ra.
  - Phần tử `at-field__*` phải nằm trong `at-field`; cần nhãn hay lỗi riêng thì dùng element của component.
  - Link trong ví dụ HTML phải tương đối hoặc `#`, vì test docs cấm `href` bắt đầu bằng `/`.
  - Chữ tiếng Việt trong meta tiếng Anh phải nằm trong ngoặc kép.
  - Helper dùng chung của ví dụ React đặt trong `packages/react/examples/_shared/*.tsx`, đuôi `.tsx`.
  - MutationObserver chỉ quan sát phần markup của app, không quan sát phần behavior tự sinh, để tránh vòng lặp.
  - Test trình duyệt tick checkbox bằng `check({ force: true })`.
- **Splitter thuộc nhóm `layout`:** không có state bắt buộc; `overflow` đáp ứng bằng `longtext.html` (`longText: true`).
- **`refs` và catalog:** `splitter` có `refs` và được thêm vào `STEP3_COMPONENTS`. Dòng catalog chuyển từ `3c` sang `have` ngay trong task tương ứng.
- **Sự kiện mới:** `at:expand` (`{ row: string, expanded: boolean }`) và `at:columnschange` (`{ hidden: string[], widths: Record<string, number> }`) được thêm vào kiểu của `emit` trong `packages/js/src/core.ts`.
- **Lưu vào `localStorage`:** khoá có dạng `at-splitter:<key>`, `at-panel:<key>`, `at-table:<key>`; đọc và ghi qua `try/catch` như `storageGet`/`storageSet` của `shell.ts`. Hai hàm này được chuyển sang `packages/js/src/storage.ts` và export.
- **Test cũ:** trước Task 2 và Task 3, chạy test cũ của `app-shell` và `table`, ghi số test pass vào ledger. Sau task, số đó không được giảm. Ví dụ HTML cũ của hai component đó không đổi.

## Review Focus

1. **Sắp xếp client khi có dòng chi tiết:** sau khi sắp xếp, mỗi `tr.at-table__detail` vẫn nằm ngay sau dòng cha (`data-detail-for`), kể cả khi dòng chi tiết đang ẩn. Test ở Task 4.
2. **Lựa chọn cột đã lưu tham chiếu tới cột không còn tồn tại** (app bỏ một cột, hoặc `localStorage` hỏng JSON): behavior bỏ qua phần không hợp lệ, không ẩn hết cột, không ném lỗi. Test ở Task 5.
3. **Right panel và sidebar thu gọn cùng lúc trên màn 1280px:** `main` vẫn rộng ít nhất 480px; panel không đè lên sidebar. Test ở Task 2.
4. **Splitter trong khung bị thu nhỏ sau khi đã kéo** (cửa sổ thu lại): kích thước ô đầu bị kẹp lại để cả hai ô giữ tối thiểu 240px, và `aria-valuenow` cập nhật theo. Test ở Task 1.
5. **Right panel đang mở thì người dùng thu cửa sổ từ 1440px xuống dưới 768px:** panel chuyển sang chế độ phủ, focus bị giữ trong panel, Esc vẫn đóng và trả focus. Test ở Task 2.

---

### Task 1: Splitter và helper kéo

**Files:**
- Create:
  - `packages/css/src/components/splitter/{splitter.css,meta.ts,examples/basic.html,examples/vertical.html,examples/states.html,examples/longtext.html}`;
  - `packages/js/src/resize.ts`, `packages/js/src/storage.ts`;
  - `packages/js/src/behaviors/splitter.ts`;
  - `packages/react/src/components/splitter.tsx`, `packages/react/examples/splitter/*.tsx`.
- Modify:
  - `components/index.ts`, `catalog.ts` (`ant: "Splitter"` → `have`, `STEP3_COMPONENTS` += `splitter`);
  - `js/src/lib.ts`, `js/src/core.ts`;
  - `js/src/behaviors/shell.ts`: import `storageGet`/`storageSet` từ `storage.ts`;
  - react `index.ts`;
  - `avoid` của `grid` trỏ sang `splitter`.
- Test: `packages/js/test/resize.test.ts`, `packages/css/test/browser/new-3c.spec.ts` (mới), `packages/lint/test/components-3c.test.ts` (mới), `packages/react/test/components.test.tsx`, `packages/react/test/browser/controlled.spec.ts` + fixture `splitter-controlled.tsx`.

**Interfaces:**
- Produces `resize.ts`:
  - `drag(handle: HTMLElement, opts: { axis: "x" | "y"; start: () => number; apply: (delta: number) => void; end: () => void }): () => void` (pointer capture, trả về hàm gỡ);
  - `stepKeys(e: KeyboardEvent, axis: "x" | "y"): -1 | 1 | "min" | "max" | null`.
- Produces `storage.ts`: `storageGet(key: string): string | null`, `storageSet(key: string, value: string): void`, `storageRemove(key: string): void`.
- Produces behavior `splitter`, selector `[data-at-splitter]`:
  - `setValue(percent: number)`;
  - `at:change` với `{ value: number }`.
- React: `Splitter({ defaultSize?, size?, onSizeChange?, min?, vertical?, persist?, disabled?, handleLabel, children })` và `SplitterPane({ label, id?, children })`. Splitter render sẵn tay kéo giữa hai con.

- [ ] **Step 1: Viết test hỏng.**
  - `resize.test.ts`: `stepKeys` trả 1 cho ArrowRight khi `axis` là `x`, `null` cho ArrowDown khi `axis` là `x`, `"min"`/`"max"` cho Home/End.
  - `new-3c.spec.ts`, describe "splitter":
    - tay kéo hiện có JS, ẩn khi không JS;
    - `aria-valuenow` ban đầu 40 (`--at-splitter-start: 40%`);
    - → lên 45, ← về 40; Home về mức nhỏ nhất, End về mức lớn nhất (mỗi ô ≥ 240px);
    - Enter thu gọn (`data-state="collapsed"`), Enter lần nữa trả lại 40;
    - kéo chuột 100px sang phải thì ô đầu rộng thêm khoảng 100px;
    - `data-at-persist`: tải lại trang vẫn giữ tỉ lệ đã kéo;
    - Review Focus 4: kéo lên 70% rồi đổi viewport từ 1280 xuống 700 thì ô sau vẫn ≥ 240px và `aria-valuenow` cập nhật;
    - gốc hẹp hơn 640px thì hai ô xếp dọc và tay kéo ẩn;
    - `--vertical`: ↑ ↓ đổi kích thước, `aria-orientation="horizontal"`;
    - `aria-disabled="true"` thì phím và chuột không đổi gì.
  - `components-3c.test.ts`: tay kéo thiếu `aria-label`/`aria-labelledby` hoặc `aria-controls` thì `AT-ARIA-01`; markup đủ thì im lặng.
  - `controlled.spec.ts`: `Splitter size={40}` mà cha không nhận thay đổi thì sau khi bấm → `aria-valuenow` quay về 40.

  Run: `pnpm vitest run packages/js/test/resize.test.ts packages/lint/test/components-3c.test.ts && pnpm exec playwright test packages/css/test/browser/new-3c.spec.ts -g splitter`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §1.**
  - Bước phím 5%; nhấp đúp về tỉ lệ ban đầu.
  - Kích thước lưu là phần trăm; mỗi lần tính lại (phím, kéo, `ResizeObserver` của gốc) thì kẹp theo `--at-splitter-min`.
  - Tay kéo đổi màu primary khi hover và focus. Đạt 3:1 lúc nghỉ, lúc hover và lúc focus.
  - Meta:
    - `group: "layout"`;
    - state `disabled` (`aria-disabled`, values `["true"]`) và custom `data-state` (`collapsed`);
    - luật `aria`: `.at-splitter__handle` cần `aria-label|aria-labelledby` và `aria-controls`;
    - `refs: { ant: "Splitter", carbon: "—", mantine: "—" }`.
  - Ví dụ:
    - `basic`: danh sách playlist | nội dung playlist;
    - `vertical`: lịch phát | xem trước, trong khung cao 480px;
    - `states`: disabled, có `data-at-persist`;
    - `longtext`: tên playlist dài trong ô hẹp.

  Run: lệnh của Step 1, cộng `pnpm vitest run packages/js packages/react packages/css/test packages/lint`, cộng `pnpm exec playwright test packages/react/test/browser tests/coexist -g "splitter|Splitter"`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual** (`tests/visual -g splitter`, chạy hai lần) và chụp ảnh xem bằng mắt (sáng và tối, 1280 và 360).

### Task 2: Right panel của `app-shell` và màn demo trợ lý

**Files:**
- Modify:
  - `packages/css/src/components/app-shell/{app-shell.css,meta.ts}`;
  - `packages/css/src/components/app-shell/examples/panel.html` (mới);
  - `packages/js/src/behaviors/shell.ts`;
  - `packages/react/src/components/app-shell.tsx`, `topbar.tsx`;
  - `packages/react/examples/app-shell/panel.tsx` (mới);
  - `apps/demo-html/screens/assistant-panel.html`;
  - `apps/demo-next/app/screens/assistant-panel/page.tsx`;
  - `catalog.ts` (`carbon: "UI shell right panel"` → `have`, `adtrue: "app-shell"`).
- Test: `new-3c.spec.ts` (describe "shell panel"), `tests/screens.flows.spec.ts` (test "assistant-panel"), `controlled.spec.ts` + fixture `shell-panel-controlled.tsx`, `components.test.tsx`.

**Interfaces:**
- Consumes: `storageGet`/`storageSet` (Task 1), `trapFocus`/`restoreFocus` từ `focus.ts`.
- Produces:
  - markup: `aside.at-shell__panel#<id>` có `__panel-head`, `__panel-title`, `__panel-body`; modifier `at-shell__panel--wide`;
  - nút mở `[data-at-panel-toggle]` có `href="#<id>"` và `aria-controls`; nút đóng `[data-at-panel-close]`;
  - state custom `data-panel="open|closed"` trên `.at-shell`;
  - `setOpen` trên phần tử `.at-shell__panel`; `at:openchange` `{ open }` phát từ panel.
- React:
  - `AppShellPanel({ id, title, wide?, persist?, open?, defaultOpen?, onOpenChange?, children })`;
  - `TopbarPanelToggle({ panel, label, icon })`.

- [ ] **Step 1: Ghi mốc** (`pnpm exec playwright test packages/css/test/browser tests/screens.flows.spec.ts tests/visual -g "shell|app-shell|assistant"`, ghi số pass vào ledger) **rồi viết test hỏng:**
  - 1440px: mở panel thì `main` hẹp lại khoảng 360px; `--wide` thì 480px;
  - 1024px: panel nổi, `main` không đổi độ rộng, một nút trong `main` vẫn bấm được khi panel mở;
  - Esc trong panel thì đóng, focus về nút mở; Tab từ phần tử cuối của panel đi ra ngoài được (1440px);
  - 375px: panel phủ toàn màn hình dưới topbar, Tab xoay vòng trong panel;
  - không JS: bấm link `#at-panel` thì panel hiện, link đóng `#` thì ẩn;
  - `data-at-persist`: mở, tải lại, panel vẫn mở;
  - Review Focus 3: 1280px, sidebar thu gọn (`data-collapsed="true"`) và panel mở thì `main` rộng ≥ 480px;
  - Review Focus 5: mở ở 1440px, đổi viewport xuống 375px thì Tab xoay vòng trong panel, Esc vẫn đóng và trả focus;
  - shell không có panel: ảnh visual cũ của `app-shell` và các màn demo không đổi;
  - `screens.flows.spec.ts` "assistant-panel": nút trợ lý trên topbar mở `aside.at-shell__panel` chứa `.at-chat--panel`; Esc đóng và trả focus về nút.

  Run: `pnpm exec playwright test packages/css/test/browser/new-3c.spec.ts -g "shell panel" && pnpm exec playwright test tests/screens.flows.spec.ts -g assistant-panel`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §2.**
  - Grid chỉ thêm cột panel khi `.at-shell:has(> .at-shell__panel)`. Panel mở đẩy nội dung từ 1280px; dưới đó panel `position: fixed`, nằm dưới topbar.
  - Tiêu đề panel có `tabindex="-1"` do behavior đặt, và nhận focus khi mở.
  - Chỉ bẫy focus khi `matchMedia("(max-width: 767px)")` đúng; nghe thay đổi của media query để bật hoặc tắt bẫy khi panel đang mở.
  - Meta `app-shell`:
    - thêm element `panel`, `panel-head`, `panel-title`, `panel-body`; modifier của element đặt trong `extraClasses` (`at-shell__panel--wide`);
    - state custom `data-panel`;
    - luật `aria`: `.at-shell__panel` cần `aria-labelledby|aria-label`;
    - cập nhật `noJs`.
  - Demo: bỏ `ChatLauncher` + `Drawer`. Thêm nút trợ lý trên topbar (`at-topbar__action`, icon `robot` (đã có trong sprite)) và một `at-shell__panel` chứa chat. Sửa cả `demo-html` và `demo-next`; test parity của các màn phải xanh.

  Run: lệnh của Step 1, toàn bộ `-g "shell|app-shell|assistant"` (số pass ít nhất bằng mốc), cộng `pnpm vitest run packages/react packages/css/test packages/js`, cộng `pnpm exec playwright test tests/screens.parity.spec.ts tests/demo-next.spec.ts packages/react/test/browser -g "assistant|app-shell|AppShell"`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual** (`-g app-shell`) và chụp xem bằng mắt (1440 có panel, 1024 nổi, 375 phủ, sáng và tối).

### Task 3: Dòng tổng của Table

**Files:**
- Modify:
  - `packages/css/src/components/table/{table.css,meta.ts}`;
  - `packages/css/src/components/table/examples/summary.html` (mới);
  - `packages/react/src/components/table.tsx`, `packages/react/examples/table/summary.tsx` (mới);
  - `catalog.ts` (`"Table (summary row)"` → `have`).
- Test: `new-3c.spec.ts` (describe "table summary"), `components.test.tsx`.

**Interfaces:** element `summary` (`<tfoot class="at-table__summary">`). React `TableSummary` render `<tfoot className="at-table__summary">`.

- [ ] **Step 1: Ghi mốc** (`pnpm exec playwright test packages/css/test/browser packages/react/test/browser tests/visual -g "table|Table"`) **rồi viết test hỏng:**
  - `th[scope=row]` của dòng tổng có `font-weight` ≥ 500, và `border-top` dày hơn viền dòng;
  - với `at-table--sticky-header`, cuộn vùng bảng thì dòng tổng vẫn nằm ở đáy vùng nhìn thấy;
  - tắt cột "Lượt phát" (`data-at-col-toggle`) thì ô dòng tổng cùng `data-col` bị ẩn;
  - 375px: dòng tổng là thẻ cuối, mỗi ô có nhãn (`data-label`).

  Run: `pnpm exec playwright test packages/css/test/browser/new-3c.spec.ts -g "table summary"`
  Expected: FAIL.

- [ ] **Step 2:** CSS theo spec §3.2; ví dụ `summary.html` là báo cáo lượt phát theo chiến dịch, có bộ chọn cột và `--sticky-header`; meta thêm element `summary`.

  Run: lệnh của Step 1, mốc `-g "table|Table"`, `pnpm vitest run packages/react packages/css/test`.
  Expected: PASS.

### Task 4: Dòng mở rộng của Table

**Files:**
- Modify:
  - `table.css`, `table/meta.ts`, `table/examples/expandable.html` (mới);
  - `packages/js/src/behaviors/table.ts`, `js/src/core.ts` (`at:expand`);
  - `react/src/components/table.tsx`, `react/examples/table/expandable.tsx` (mới);
  - `catalog.ts` (`"Table (expandable rows)"` → `have`).
- Test: `new-3c.spec.ts` (describe "table expand"), `components-3c.test.ts`, `components.test.tsx`.

**Interfaces:**
- Markup:
  - `button.at-table__expand` có `aria-expanded`, `aria-controls`, `aria-label`, `data-at-js-only hidden`;
  - `tr.at-table__detail#<id>` có `data-detail-for="<id dòng cha>"` và một `td[colspan]`.
- `at:expand` `{ row, expanded }` phát từ `at-table-wrap`.
- React:
  - `TableExpandCell({ label, detail, defaultExpanded? })` (ô có nút mở);
  - `TableDetailRow({ id, for: rowId, colSpan, children })`;
  - `DataTable` nhận `onExpand?: (e: { row: string; expanded: boolean }) => void`.

- [ ] **Step 1: Viết test hỏng:**
  - có JS: dòng chi tiết ẩn; bấm nút thì hiện, `aria-expanded="true"`, phát `at:expand`;
  - server đặt `aria-expanded="true"` thì dòng chi tiết hiện ngay;
  - không JS: dòng chi tiết hiện, nút ẩn;
  - Review Focus 1: `data-at-sort="client"`, mở dòng 2, sắp xếp theo "Lượt phát" hai chiều thì mỗi dòng chi tiết nằm ngay sau dòng cha;
  - chọn tất cả: số đếm bằng số dòng cha;
  - 375px: dòng chi tiết nằm trong thẻ của dòng cha, rộng hết thẻ;
  - lint: `.at-table__expand` thiếu `aria-controls` hoặc `aria-label` thì `AT-ARIA-01`.

  Run: `pnpm exec playwright test packages/css/test/browser/new-3c.spec.ts -g "table expand" && pnpm vitest run packages/lint/test/components-3c.test.ts`
  Expected: FAIL.

- [ ] **Step 2:** Theo spec §3.1.
  - Sắp xếp client gom mỗi dòng cha với các `tr` có `data-detail-for` bằng id của nó, sắp theo dòng cha, rồi chèn lại cả cụm.
  - `rowBoxes` không đổi, vì dòng chi tiết không có `[data-at-select-row]`.
  - Meta thêm element `expand`, `detail`, và luật `aria`: `.at-table__expand` cần `aria-expanded`, `aria-controls`, `aria-label|aria-labelledby`.
  - Ví dụ `expandable.html`: chiến dịch → lịch phát theo màn hình.

  Run: lệnh của Step 1, mốc `-g "table|Table"`, `pnpm vitest run packages/react packages/css/test packages/js packages/lint`.
  Expected: PASS.

### Task 5: Kéo độ rộng cột và lưu lựa chọn cột

**Files:**
- Modify:
  - `table.css`, `table/meta.ts`, `table/examples/resizable.html` (mới), `table/examples/basic.html` chỉ khi cần thêm nút "Đặt lại" (khuyến nghị để nguyên và đặt mọi thứ mới vào `resizable.html`);
  - `table.ts`, `core.ts` (`at:columnschange`);
  - `react/src/components/table.tsx`, `react/examples/table/resizable.tsx` (mới);
  - `catalog.ts` (`"Table (column settings)"` → `have`).
- Test: `new-3c.spec.ts` (describe "table columns"), `components.test.tsx`, `controlled.spec.ts` nếu `DataTable` có prop điều khiển (không bắt buộc).

**Interfaces:**
- Consumes: `drag`, `stepKeys` (Task 1); `storageGet`/`storageSet`/`storageRemove`.
- Produces:
  - modifier `at-table--resizable`;
  - element `resize` (tay kéo do behavior sinh trong mỗi `th[data-col]`, trừ cột chọn dòng và cột nút mở);
  - `[data-at-col-reset]` trên nút "Đặt lại";
  - `data-at-persist` trên `at-table-wrap`, khoá `at-table:<key>`, giá trị JSON `{ "hidden": string[], "widths": Record<string, number> }`;
  - `at:columnschange` phát từ `at-table-wrap`.
- React:
  - `Table` nhận `resizable`;
  - `DataTable` nhận `persist` và `onColumnsChange`;
  - `TableColumnToggle` nhận `required` (render `disabled` + `checked`);
  - `TableColumnsReset({ label })`.

- [ ] **Step 1: Viết test hỏng:**
  - tay kéo có `role="separator"` và `aria-label="Đổi độ rộng cột Chiến dịch"`; → tăng 16px; kéo chuột 50px tăng khoảng 50px; không nhỏ hơn 64px (cột số 80px); nhấp đúp về độ rộng ban đầu;
  - không JS: không có tay kéo;
  - `data-at-persist`: tắt cột "Mã" và kéo cột "Chiến dịch", tải lại thì vẫn tắt và vẫn rộng như vừa kéo;
  - "Đặt lại": mọi cột hiện lại, độ rộng về ban đầu, khoá trong `localStorage` bị xoá;
  - checkbox cột bắt buộc là `disabled` và `checked`; bỏ tick hết các cột khác thì checkbox của cột cuối cùng còn hiện bị khoá;
  - mỗi thay đổi phát `at:columnschange` với `hidden` và `widths` đúng;
  - Review Focus 2: `localStorage` chứa `{"hidden":["khong-co"],"widths":{"khong-co":300}}` hoặc chuỗi không phải JSON thì bảng hiện đủ cột, không lỗi trong console.

  Run: `pnpm exec playwright test packages/css/test/browser/new-3c.spec.ts -g "table columns"`
  Expected: FAIL.

- [ ] **Step 2:** Theo spec §3.3 và §3.4.
  - Độ rộng đặt bằng `style.width` trên `th`.
  - Áp lựa chọn đã lưu ngay trong `attach`, trước khi gắn các listener khác.
  - Meta: modifier `resizable`, element `resize`.

  Run: lệnh của Step 1, mốc `-g "table|Table"`, `pnpm vitest run packages/react packages/css/test packages/js`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual** (`-g table`, cho `summary`, `expandable`, `resizable`) và chụp xem bằng mắt.

### Task 6: Pattern Dialogs và Global header

**Files:**
- Create:
  - `guides/ui-patterns/dialogs/{meta.ts,en.md,vi.md,examples/*.html}`;
  - `guides/ui-patterns/global-header/{meta.ts,en.md,vi.md,examples/*.html}`.
- Modify:
  - `guides/index.ts`;
  - `guides/order.ts`: `global-header` ngay sau `navigation`, `dialogs` ngay sau `common-actions`;
  - `guides/ui-patterns/navigation/{meta.ts,en.md,vi.md}`: bỏ mục "Topbar anatomy", giữ một câu và link sang Global header; chuyển các ví dụ `topbar-account`, `topbar-bare-logout` sang `global-header` (file và mục `examples` của meta).
- Test: `apps/docs/test/build.test.ts`, `tools/guides/test/*`.

**Interfaces:**
- `GuideMeta` như `guides/ui-patterns/common-actions/meta.ts`.
- `components` của dialogs: `dialog`, `drawer`, `confirm`, `popconfirm`, `popover`, `toggletip`, `app-shell`.
- `components` của global-header: `topbar`, `app-shell`, `search`, `indicator`, `dropdown-menu`, `color-scheme`, `breadcrumb`.

- [ ] **Step 1: Viết test hỏng** trong `build.test.ts`:
  - h1 "Dialogs" và "Global header" ở cả hai thứ tiếng;
  - thanh bên: "Global header" ngay sau "Navigation", "Dialogs" ngay sau "Common actions";
  - trang Navigation (cả hai thứ tiếng) không còn h3 "Topbar anatomy" (bản tiếng Anh) / "Cấu trúc Topbar chuẩn" (bản tiếng Việt) và có link tới `ui-patterns/global-header/`.

  Run: `pnpm vitest run apps/docs/test`
  Expected: FAIL.

- [ ] **Step 2: Viết hai trang theo spec §4 và §5.**
  - Mỗi trang có tối thiểu 3 `do` và 2 `dont`; `breaks` ghi đúng các luật lint báo (đọc bằng `adtrue-ui check` trước khi ghi).
  - Global header giữ mọi quy tắc của "Topbar anatomy" cũ, kể cả nhắc `AT-TOPBAR-01`.
  - Trong bản tiếng Anh, chữ tiếng Việt nằm trong ngoặc kép.

  Run: `pnpm vitest run tools/guides apps/docs/test guides packages/ai-gen`
  Expected: PASS.

### Task 7: Sinh `ai/`, changeset, kiểm toàn bộ

- [ ] **Step 1:** `pnpm ai`. Viết `.changeset/components-3c.md` (minor cho `css`, `js`, `lint`, `react`), liệt kê: Splitter, right panel, bốn khả năng của Table, sự kiện `at:expand` và `at:columnschange`, hai trang pattern, và việc chuyển "Topbar anatomy" sang Global header.
- [ ] **Step 2:** Sửa test coverage của `tools/ai-gen/test/generate.test.ts`: dòng "Splitter" thành `have`, và chọn một dòng `3d` làm mốc mới. Sửa `packages/css/test/catalog.test.ts`: không còn dòng `3c`, vẫn còn dòng `3d`.
  Run: `pnpm vitest run tools/ai-gen packages/css/test/catalog.test.ts`
  Expected: PASS.
- [ ] **Step 3:** Xoá `packages/css/test/browser/zz-*.spec.ts` nếu có. Chạy `pnpm check` ở nền và ghi exit code thật (`; echo "exit $?"`).
  Expected: `exit 0`.
- [ ] **Step 4:** `grep -c '"3c"' packages/css/src/registry/catalog.ts`
  Expected: 1 (chỉ dòng khai kiểu).

## Các chỗ kế hoạch khác spec

- **`DataTable` của React không nhận `expandable={(row) => …}` và `summary`** như spec §3.5 viết. `DataTable` chỉ là thẻ bọc (`at-table-wrap`), không biết dữ liệu dòng. React thay vào đó có các phần ghép `TableExpandCell`, `TableDetailRow`, `TableSummary`, cùng prop `onExpand`, `persist`, `onColumnsChange`. Cái giá: người dùng React tự ghép dòng chi tiết, như đang tự ghép dòng thường.
- **Thêm ví dụ `vertical.html` cho Splitter,** vì spec có modifier `--vertical` mà ví dụ là nơi duy nhất ảnh mẫu kiểm được nó.
- **`storageGet`/`storageSet` chuyển từ `shell.ts` sang `storage.ts`,** để Splitter, panel và Table dùng chung.
