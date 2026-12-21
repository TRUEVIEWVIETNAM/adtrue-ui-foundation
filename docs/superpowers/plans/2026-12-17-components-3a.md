# Component đợt 3a — Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm sáu component (Link, Text, Inline loading, Result, Toggletip, Popconfirm), hai trang pattern (Overflow content, Status indicators), cùng danh mục đối chiếu Carbon/Ant và trang Coverage.

**Architecture:** Registry thêm trường `refs` và file dữ liệu `catalog.ts`, có test giữ chúng khớp nhau. Mỗi component đi theo khuôn có sẵn: thư mục `packages/css/src/components/<name>/` (gồm `meta.ts`, CSS, ví dụ HTML), bản React, và bản React cho từng ví dụ. Trang docs và sidebar sinh từ registry. Toggletip và Popconfirm dùng lại `details-overlay` (mở rộng bằng tuỳ chọn). Hai trang pattern là guide trong `guides/ui-patterns/`.

**Tech Stack:** CSS thuần (`@layer`), TypeScript, React 19, Astro/Starlight, vitest, Playwright, pnpm monorepo.

**Spec:** `docs/superpowers/specs/2026-12-17-missing-components-design.md` (mục 1–5 cho đợt 3a).

## Global Constraints

- Class `at-`, biến `--at-`. State viết bằng thuộc tính; không dùng modifier trong `BANNED_STATE_MODIFIERS` (`disabled`, `readonly`, `loading`, `error`, `invalid`, `active`, `selected`).
- Mọi cặp chữ/nền đạt WCAG AA ở cả nền sáng và tối (chữ 4.5:1; viền focus và đồ hoạ 3:1).
- Không có `http(s)://` trong `url()`, `@import`, `src`, `href` của tài nguyên. Icon là Tabler, gọi theo tên Tabler.
- Tên component, tên mục sidebar và h1 giữ tiếng Anh ở cả hai thứ tiếng; nội dung docs viết tiếng Việt cho `/vi`.
- `style` inline chỉ được đặt biến tuỳ chỉnh (`--*`).
- Ví dụ dùng dữ liệu AdTRUE thật, viết tiếng Việt.
- Mọi ví dụ HTML có bản React cùng tên ở `packages/react/examples/<name>/<file>.tsx` (test parity giữ).
- Thứ tự build trước khi chạy test trình duyệt:
  - đổi JS thì build `@adtrue/js` rồi đến `@adtrue/css`;
  - đổi CSS hoặc ví dụ thì build `@adtrue/css`;
  - đổi React thì chạy `pnpm --filter @adtrue/react build` rồi `build:harness`.
- File trong `ai/` chỉ sinh bằng `pnpm ai`. Không commit khi người dùng chưa yêu cầu.
- **Hai điểm lệch nhỏ so với spec, cần người duyệt chấp nhận:**
  1. `refs` không có khoá `mantine`, vì `meta.mantine` đã tồn tại và đang hiện trên docs. Dòng "Tương đương" ghép `refs` với `mantine`.
  2. Luật lint chỉ kiểm sự có mặt của thuộc tính (Inline loading thiếu `role=status`, Toggletip thiếu tên, Popconfirm thiếu `role=dialog`/`aria-labelledby`) được viết thành luật `aria` trong `meta.ts`. Lint báo chúng dưới mã `AT-ARIA-01` có sẵn, thay vì ba mã mới.
  - Ba luật riêng vẫn giữ, vì `aria` không diễn đạt được: `AT-LINK-01`, `AT-TEXT-01`, `AT-RESULT-01`.

## Review Focus

1. **`details-overlay` đổi chung:** tuỳ chọn mới (focus vào phần tử được chỉ định khi mở, `data-at-close`, hiện `[data-at-js-only]`) không được đổi hành vi của `menu` và `popover`. Test của popover và menu phải chạy lại nguyên vẹn (Task 5, bước 1).
2. **`at-text--truncate` trong ô bảng hẹp và trong flex:** thiếu `min-width: 0` ở phía cha thì chữ không cắt mà tràn. Có test ở Task 3 (ô bảng và hàng `at-stack`).
3. **Link `disabled` trong React vẫn nhận `href` được truyền vào:** `Link disabled href="/x"` phải render không có `href`. Có test ở Task 2.
4. **Popconfirm không JS:** nút Huỷ bị ẩn (`hidden data-at-js-only`), form vẫn gửi được. Có test khi tắt JS ở Task 5.
5. **Catalog lỗi thời:** component có `refs` khớp một dòng còn ghi "3a" thì test đỏ. Test ở Task 1, bước 1 (ca mẫu bằng dữ liệu giả).

---

### Task 1: Registry `refs`, danh mục `catalog.ts`, trang Coverage

**Files:**
- Modify: `packages/css/src/registry/types.ts` (thêm `refs`), `packages/css/src/registry/index.ts` (export catalog)
- Create: `packages/css/src/registry/catalog.ts`
- Test: `packages/css/test/catalog.test.ts`
- Modify: `apps/docs/src/components/ComponentDoc.astro` (dòng "Tương đương" / "Equivalents" trong phần intro, thay cho dòng Mantine hiện có)
- Create: `apps/docs/src/components/CoverageTable.astro`, `apps/docs/src/content/docs/foundations/coverage.mdx`, `apps/docs/src/content/docs/vi/foundations/coverage.mdx`
- Modify: `apps/docs/astro.config.mjs` (mục `Coverage` ngay sau `States`)
- Modify: `tools/ai-gen/src/generate.ts` (sinh `foundations/coverage.md`, dòng `Equivalents:` trong file component, liên kết trong `llms.txt`)
- Test: `tools/ai-gen/test/generate.test.ts`, `apps/docs/test/build.test.ts`

**Interfaces:**
- Produces:
  - `ComponentMeta.refs?: { carbon?: string; ant?: string; polaris?: string; own?: Bilingual }`, với `"—"` nghĩa là "đã tìm, không có".
  - `CATALOG: CatalogRow[]`, trong đó `CatalogRow = { source: "ant" | "carbon"; name: string; status: "have" | "3a" | "3b" | "3c" | "3d" | "dropped"; adtrue?: string; reason?: Bilingual }`.
  - `STEP3_COMPONENTS: readonly string[]`, ban đầu là `[]`. Mỗi task component thêm tên của mình vào.
  - `validateCatalog(components, catalog): string[]`, trả danh sách lỗi.

- [ ] **Step 1: Viết test hỏng** `packages/css/test/catalog.test.ts`

```ts
describe("catalog (spec 2026-12-17-missing-components-design.md §1.2)", () => {
  it("the real catalog matches the registry", () => expect(validateCatalog(components, CATALOG)).toEqual([]));
  it("every step-3 component has refs with carbon and ant", () => {
    for (const n of STEP3_COMPONENTS) {
      const c = components.find((x) => x.name === n)!;
      expect(c.refs?.carbon && c.refs?.ant, n).toBeTruthy();
    }
  });
  it("covers both sources and the planned batches", () => {
    expect(CATALOG.filter((r) => r.source === "ant").length).toBeGreaterThan(40);
    expect(CATALOG.filter((r) => r.source === "carbon").length).toBeGreaterThan(30);
    for (const s of ["3b", "3c", "3d", "dropped"]) expect(CATALOG.some((r) => r.status === s), s).toBe(true);
  });
  describe("validateCatalog catches", () => {
    const fake = (refs: object) => [{ ...components[0], name: "popconfirm", refs }] as typeof components;
    it("have → unknown component", () => expect(validateCatalog(components, [{ source: "ant", name: "X", status: "have", adtrue: "nope" }])).toHaveLength(1));
    it("dropped without reason", () => expect(validateCatalog(components, [{ source: "ant", name: "Rate", status: "dropped" }])).toHaveLength(1));
    it("a batch row whose component now exists", () =>
      expect(validateCatalog(fake({ ant: "Popconfirm" }), [{ source: "ant", name: "Popconfirm", status: "3a" }])).toHaveLength(1));
    it("have row pointing at a component whose refs disagree", () =>
      expect(validateCatalog(fake({ ant: "Popover" }), [{ source: "ant", name: "Popconfirm", status: "have", adtrue: "popconfirm" }])).toHaveLength(1));
  });
});
```

- [ ] **Step 2: Chạy và xem test hỏng.**
  Run: `pnpm vitest run packages/css/test/catalog.test.ts`
  Expected: FAIL (`catalog` chưa tồn tại).
- [ ] **Step 3: Cài đặt.**
  - Thêm `refs` vào `types.ts`.
  - `catalog.ts` chứa toàn bộ dòng của spec mục 2. Danh mục đầy đủ:
    - Ant: khoảng 60 component, theo menu "Components" của ant.design; Carbon: khoảng 42 component.
    - Mục nào đã có thì ghi `have` kèm `adtrue`. Mục chưa có thì ghi đợt theo spec mục 2, hoặc `dropped` kèm `reason`.
    - Mục thuần kỹ thuật như `ConfigProvider`, `App`, `Util` thì ghi `dropped` với lý do "không phải component giao diện".
  - Quy tắc của `validateCatalog`:
    - `have` thì `adtrue` phải tồn tại;
    - `have` mà component đó có `refs[source]` thì giá trị phải bằng `name`;
    - `dropped` phải có `reason`;
    - dòng ghi đợt (`3a`…`3d`) mà một component có `refs[source] === name` là lỗi "đổi thành have".
- [ ] **Step 4: Chạy lại.** Expected: PASS.
- [ ] **Step 5: Test docs và ai-gen hỏng.**
  - `build.test.ts`:
    - h1 "Coverage" ở `/foundations/coverage/` và `/vi/foundations/coverage/`;
    - sidebar đặt Coverage ngay sau States;
    - có ô `[data-coverage-row="ant:Rate"]` với chữ "Dropped" (tiếng Việt "Bỏ").
  - `generate.test.ts`:
    - `files["foundations/coverage.md"]` chứa `| Popconfirm | ant | 3a |`;
    - `llms.txt` liên kết tới `foundations/coverage.md`.
  - Chạy: `pnpm vitest run tools/ai-gen apps/docs/test`. Expected: FAIL.
- [ ] **Step 6: Cài đặt docs và ai-gen.**
  - `CoverageTable.astro` theo cách của `StateGrid.astro`: bảng nhóm theo nguồn, có cột Component, Status, AdTRUE (link tới trang component) và Lý do.
  - Phần intro của `ComponentDoc` hiện "Tương đương: Ant X · Carbon Y · Mantine Z" khi có `refs` hoặc `mantine`.
  - File component trong `ai/` có dòng `Equivalents: …` khi có.
- [ ] **Step 7: Chạy lại.**
  Run: `pnpm vitest run packages/css/test tools/ai-gen apps/docs/test`
  Expected: PASS.

### Task 2: Link (`at-link`)

**Files:**
- Create: `packages/css/src/components/link/{meta.ts,link.css,examples/basic.html,examples/states.html,examples/longtext.html,examples/external.html}`
- Modify: `packages/css/src/components/index.ts`, `packages/css/src/registry/catalog.ts` (Carbon Link, Ant Typography.Link chuyển sang `have`/`link`; thêm `"link"` vào `STEP3_COMPONENTS`)
- Create: `packages/react/src/components/link.tsx`, `packages/react/examples/link/{basic,states,longtext,external}.tsx`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/lint/src/components.ts`, `packages/lint/src/rules.ts`
- Test: `packages/css/test/browser/new-3a.spec.ts` (file mới, dùng chung cho đợt), `packages/lint/test/components-3a.test.ts` (mới), `packages/react/test/components.test.tsx`

**Interfaces:**
- Produces: `<Link href? external? disabled? dimmed? inline? icon? iconEnd?>`, chuyển `...rest` xuống `<a>`.
- Meta:
  - `group: "navigation"`, modifiers `inline`, `dimmed`, elements `icon`;
  - states: `disabled` (attr `aria-disabled`);
  - `stateExemptions: selected` kèm lý do của spec mục 4.1;
  - aria: `.at-link[aria-disabled="true"]` forbids `href`;
  - `refs: { carbon: "Link", ant: "Typography.Link", polaris: "Link" }`, `mantine: "core/anchor"`.

- [ ] **Step 1: Test hỏng.**
  - Lint:
    - `AT-LINK-01` báo `<a class="at-link" href="/x" target="_blank">Hướng dẫn</a>`, vì thiếu `rel` và thiếu chữ sr-only;
    - im lặng với `<a class="at-link" href="/x" target="_blank" rel="noopener">Hướng dẫn<span class="at-sr-only">(mở tab mới)</span></a>`;
    - `AT-ARIA-01` báo `<a class="at-link" href="/x" aria-disabled="true">`.
  - React:
    - `renderToStaticMarkup(<Link href="/x" disabled>Xem</Link>)` không chứa `href` và chứa `aria-disabled="true"`;
    - `<Link href="/x" external>` chứa `rel="noopener noreferrer"`, `target="_blank"`, `(mở tab mới)` và icon `external-link`.
  - Trình duyệt (sáng và tối):
    - tương phản chữ của `.at-link` và `.at-link--dimmed` trên nền surface ≥ 4.5;
    - `.at-link--inline` có `text-decoration-line` là `underline` lúc nghỉ;
    - link disabled nhận focus nhưng nhấn Enter không đổi URL (ở ví dụ, link disabled có `tabindex="0"`).
- [ ] **Step 2: Chạy và xem test hỏng.**
  Run: `pnpm vitest run packages/lint/test/components-3a.test.ts packages/react/test/components.test.tsx packages/css/test/catalog.test.ts`
  Expected: FAIL.
- [ ] **Step 3: Cài đặt** CSS, meta, ví dụ, React, luật `AT-LINK-01`.
  - Luật mới viết trong `rules.ts`, mức `error`, category `a11y`, kèm `bad`/`good`.
  - Bộ kiểm trong `components.ts` theo kiểu của `checkTabs`.
- [ ] **Step 4: Build rồi chạy lại.**
  Build: `pnpm --filter @adtrue/css build && pnpm --filter @adtrue/react build && pnpm --filter @adtrue/react build:harness`
  Run lại các file test ở bước 2, thêm `pnpm exec playwright test packages/css/test/browser/new-3a.spec.ts packages/react/test/browser -g "link"`.
  Expected: PASS.

### Task 3: Text (`at-text`) và behavior `text-overflow`

**Files:**
- Create: `packages/css/src/components/text/{meta.ts,text.css,examples/basic.html,examples/states.html,examples/longtext.html,examples/copy.html}`
- Create: `packages/js/src/behaviors/text-overflow.ts`; Modify: `packages/js/src/lib.ts` (đăng ký)
- Create: `packages/react/src/components/text.tsx`, `packages/react/examples/text/*.tsx`
- Modify: `index.ts` của css và react, `catalog.ts`, lint (`AT-TEXT-01`)
- Test: `new-3a.spec.ts`, `components-3a.test.ts`, `packages/js/test/new-display.test.ts`

**Interfaces:**
- Behavior `textOverflow`:
  - selector `.at-text--truncate, .at-text--clamp`, không cần thuộc tính `data-at-*`, vì behavior gắn theo class giống `table`;
  - nếu khuôn `Behavior` bắt buộc phải có thuộc tính thì dùng `[data-at-text]` và ghi Ruling.
- React: `<Text as? truncate? lines? tone? size? mono? copyable? copyLabel?>`. Chỉ `copyable` làm component thành client; khi đó `text` nằm trong `CLIENT_EXTRA`, nếu không có behavior meta.
- Meta:
  - `group: "data"`;
  - modifiers `truncate`, `clamp`, `mono`, `dimmed`, `danger`, `success`, `warning`, `xs`, `sm`, `lg`;
  - elements `copy`; `behavior: "text-overflow"`;
  - states: `overflow` (attr `at-text--truncate`);
  - `refs: { ant: "Typography.Text", carbon: "—", polaris: "Text" }`, `mantine: "core/text"`.

- [ ] **Step 1: Test hỏng.**
  - Trình duyệt:
    - chữ dài trong `.at-text--truncate` đặt trong ô `at-table` hẹp 160px và trong `at-stack` hàng ngang đều có `scrollWidth > clientWidth`, và chiều cao bằng một dòng;
    - sau khi chạy JS, phần tử bị cắt có `title` bằng `textContent`;
    - nới rộng khung lên 1200px thì `title` bị bỏ;
    - `.at-text--clamp` với `--at-lines: 3` cao bằng 3 × line-height (±1px);
    - bấm `at-text__copy` thì `navigator.clipboard.readText()` bằng chữ đầy đủ (dùng `context.grantPermissions`);
    - bốn tông màu đạt tương phản ≥ 4.5 trên surface và nền trang, sáng và tối.
  - Lint `AT-TEXT-01`:
    - báo `style="--at-lines: 2; color: red"` trên `at-text--clamp`;
    - báo `at-text__copy` thiếu `data-at-copy`;
    - im lặng với markup đúng.
  - JS (vitest, jsdom): `textOverflow.attach` không ném lỗi khi không có `ResizeObserver`.
- [ ] **Step 2: Chạy và xem test hỏng.** Expected: FAIL.
- [ ] **Step 3: Cài đặt.**
  - `.at-text--truncate` gồm `display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap`. Ô bảng và stack cần `min-width: 0` ở chính phần tử cắt; không sửa `table.css` trừ khi test đỏ vì lý do đó (khi đó ghi Ruling).
  - `.at-text--clamp` dùng `-webkit-line-clamp: var(--at-lines, 2)`.
  - Nút copy là `at-icon-button` cỡ sm, đặt trong khung `inline-flex` bọc `at-text` (markup ví dụ: `<span class="at-text__wrap">…`). Nếu cần thêm element `wrap` thì thêm vào `elements`.
- [ ] **Step 4: Build js, css, react; chạy lại.** Expected: PASS.

### Task 4: Inline loading (`at-inline-loading`) và Result (`at-result`)

**Files:**
- Create: `packages/css/src/components/inline-loading/{meta.ts,inline-loading.css,examples/basic.html,examples/states.html,examples/longtext.html}`
- Create: `packages/css/src/components/result/{meta.ts,result.css,examples/basic.html,examples/states.html,examples/longtext.html,examples/in-card.html}`
- Create: React `inline-loading.tsx`, `result.tsx` và các bản React của ví dụ.
- Modify: `index.ts` của css và react, `catalog.ts`, lint (`AT-RESULT-01`)
- Test: `new-3a.spec.ts`, `components-3a.test.ts`, `components.test.tsx`

**Interfaces:**
- `<InlineLoading status="loading" | "success" | "error">`: render `role="status"` và `data-state`; tự chọn `Spinner` cỡ xs hoặc `Icon` `check` / `alert-circle`.
- `<Result color="success" | "danger" | "warning" | "info" processing? icon? title titleAs="h1" | "h2" actions extra>`.
- Meta của inline-loading:
  - `group: "feedback"`;
  - states: `custom` (attr `data-state`, values `loading`, `success`, `error`) và `overflow` (attr `at-inline-loading__text`);
  - aria: `.at-inline-loading` requires `role`;
  - `refs: { carbon: "Inline loading", ant: "—" }`.
- Meta của result:
  - `group: "feedback"`, modifiers `success`, `danger`, `warning`, `info`;
  - elements `icon`, `title`, `text`, `actions`, `extra`;
  - states: `loading` (attr `role="status"` trên `at-result`, meaning "processing") và `overflow`;
  - `refs: { ant: "Result", carbon: "—", polaris: "—" }`.

- [ ] **Step 1: Test hỏng.**
  - Inline loading:
    - đổi `data-state` từ `loading` sang `success` thì `.at-spinner` biến mất và icon check hiện (ví dụ `states.html` có đủ ba trạng thái);
    - màu chữ của success và error đạt ≥ 4.5;
    - chữ dài thì xuống dòng, còn chỉ báo canh dòng đầu (`top` của chỉ báo cách `top` của chữ ≤ 4px).
  - Result:
    - bốn màu: icon `at-theme-icon` có nền `color-<c>-light`;
    - khối rộng tối đa 560px, canh giữa;
    - lint `AT-RESULT-01` báo `at-result` thiếu `__title` hoặc thiếu `__actions` có ít nhất một `a` hoặc `button`.
  - Lint `AT-ARIA-01` báo `at-inline-loading` thiếu `role`.
- [ ] **Step 2: Chạy và xem test hỏng.** Expected: FAIL.
- [ ] **Step 3: Cài đặt.** Nhánh "Thử lại" trong ví dụ lỗi dùng `at-btn--sm`, giống batch 3.
- [ ] **Step 4: Build css, react; chạy lại.** Expected: PASS.

### Task 5: `details-overlay` mở rộng, Toggletip, Popconfirm

**Files:**
- Modify: `packages/js/src/behaviors/details-overlay.ts`, `packages/js/src/lib.ts`
- Create: `packages/css/src/components/toggletip/{meta.ts,toggletip.css,examples/basic.html,examples/states.html,examples/longtext.html}`
- Create: `packages/css/src/components/popconfirm/{meta.ts,popconfirm.css,examples/basic.html,examples/states.html,examples/longtext.html}`
- Create: React `toggletip.tsx`, `popconfirm.tsx` và các bản React của ví dụ.
- Modify: `index.ts` của css và react, `catalog.ts`
- Test: `packages/css/test/browser/overlay.spec.ts` (test cũ, chạy lại), `new-3a.spec.ts`, `components-3a.test.ts`

**Interfaces:**
- `attachDetails(el, { root, roving, initialFocus?: string })`:
  - `initialFocus` là selector trong `__content`, được focus khi mở bằng thao tác của người dùng;
  - mọi `[data-at-close]` trong content đóng overlay khi bấm và trả focus về trigger;
  - mọi `[data-at-js-only][hidden]` trong content được bỏ `hidden` khi attach.
- Behavior mới:
  - `toggletip`: selector `details[data-at-toggletip]`, gọi `attachDetails` với `{ root: "at-toggletip", roving: false }`;
  - `popconfirm`: selector `details[data-at-popconfirm]`, với `{ root: "at-popconfirm", roving: false, initialFocus: "[data-at-close]" }`.
- React:
  - `<Toggletip label>`;
  - `<Popconfirm trigger title text? confirmLabel cancelLabel="Huỷ" tone? onConfirm?: () => void | Promise<void> formAction?>`.
  - Bản React dùng `useBehaviorNode` như `Popover`. Khi `onConfirm` là promise thì nút xác nhận có `aria-busy` tới khi xong, rồi đóng.
- Meta:
  - toggletip: `group: "overlay"`, `behavior: "toggletip"`; aria: `.at-toggletip__trigger` requires `aria-label|aria-labelledby`, `.at-toggletip__content` requires `role`; `refs: { carbon: "Toggletip", ant: "—" }`.
  - popconfirm: `group: "overlay"`, `behavior: "popconfirm"`; aria: `.at-popconfirm__content` requires `role` và `aria-labelledby`; states `loading` (attr `aria-busy` trên nút xác nhận) và `overflow`; `refs: { ant: "Popconfirm", carbon: "—" }`.

- [ ] **Step 1: Ghi mốc.** Chạy `pnpm exec playwright test packages/css/test/browser/overlay.spec.ts packages/react/test/browser -g "popover|menu"` trước khi sửa. Expected: PASS; ghi số test.
- [ ] **Step 2: Test hỏng.**
  - Toggletip:
    - Enter trên trigger thì mở;
    - Esc thì đóng, `document.activeElement` là trigger;
    - bấm ra ngoài thì đóng;
    - nội dung rộng tối đa 280px.
  - Popconfirm:
    - mở bằng chuột thì focus ở nút Huỷ;
    - bấm Huỷ thì đóng và focus về trigger;
    - khi tắt JS (`load(..., js=false)`), nút Huỷ bị ẩn còn nút submit hiện;
    - nội dung rộng tối đa 320px.
  - React: `Popconfirm` với `onConfirm` trả promise chưa xong thì nút có `aria-busy="true"` (test trình duyệt).
  - Lint `AT-ARIA-01` báo toggletip thiếu tên và popconfirm thiếu `aria-labelledby`.
- [ ] **Step 3: Chạy và xem test hỏng.** Expected: FAIL.
- [ ] **Step 4: Cài đặt** phần mở rộng trong `details-overlay`, CSS (khung dùng lại token của popover), meta, ví dụ, React.
- [ ] **Step 5: Build js, css, react; chạy lại bước 1 và bước 2.** Expected: PASS, số test của bước 1 không giảm.

### Task 6: Trang pattern Overflow content và Status indicators

**Files:**
- Create: `guides/ui-patterns/overflow-content/{meta.ts,en.md,vi.md,examples/*.html}`, `guides/ui-patterns/status-indicators/{meta.ts,en.md,vi.md,examples/*.html}`
- Modify: `guides/order.ts`: chèn `overflow-content` sau `empty-states`, và `status-indicators` sau `notification-messaging`.
- Test: `tools/guides/test/*` (test có sẵn tự kiểm meta, ví dụ, lint ví dụ), `apps/docs/test/build.test.ts`

**Interfaces:** `GuideMeta` như `guides/ui-patterns/saving/meta.ts`. `components` của từng trang:
- overflow-content: `text`, `spoiler`, `dropdown-menu`, `table`, `tooltip`;
- status-indicators: `status-dot`, `badge`, `alert`, `inline-loading`.

- [ ] **Step 1: Test hỏng.** Trong `build.test.ts`, h1 "Overflow content" và "Status indicators" có ở cả hai thứ tiếng, và đứng đúng chỗ trong sidebar. Chạy: Expected: FAIL.
- [ ] **Step 2: Viết hai trang** theo khung của `saving`: Mục đích, Cấu tạo, Quy tắc, Nên và không nên.
  - Nội dung theo spec mục 4.7 và 4.8.
  - Mỗi trang có ít nhất 2 ví dụ `do` và 1 ví dụ `dont` (kèm `breaks` và `why`).
  - Bảng trạng thái chuẩn của AdTRUE (10 trạng thái, mỗi trạng thái có màu, icon Tabler và component) nằm trong `status-indicators`.
- [ ] **Step 3: Chạy lại.**
  Run: `pnpm vitest run tools/guides apps/docs/test`
  Expected: PASS.

### Task 7: Sinh `ai/`, changeset, kiểm toàn bộ

**Files:** `ai/**` (sinh tự động), `.changeset/components-3a.md`

- [ ] **Step 1:** Chạy `pnpm ai`. Kiểm tra:
  - `ai/components/` có `link.md`, `text.md`, `inline-loading.md`, `result.md`, `toggletip.md`, `popconfirm.md`;
  - `ai/foundations/coverage.md` có các dòng 3a ở trạng thái `have`.
- [ ] **Step 2:** Viết changeset tiếng Việt, minor cho `@adtrue/css`, `@adtrue/js`, `@adtrue/react`, `@adtrue/lint`. Liệt kê sáu component, hai trang pattern, trang Coverage, trường `refs`, luật `AT-LINK-01`, `AT-TEXT-01`, `AT-RESULT-01`.
- [ ] **Step 3:** Chạy `pnpm check` ở nền (khoảng 12 phút). Expected: exit 0; vitest, Playwright, kiểm tra cùng Tabler và lint đều xanh.
