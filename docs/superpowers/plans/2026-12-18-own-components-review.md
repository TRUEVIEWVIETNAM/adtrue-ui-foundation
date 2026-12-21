# Bước 4: rà component tự chế — kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mọi component có đối chiếu Carbon / Ant (hoặc lý do riêng AdTRUE), và `error-page` được bỏ dần, thay bằng `result` có mã lỗi.

**Architecture:** Dữ liệu `refs` trong `meta.ts` lấy đúng theo các dòng `have` của catalog, có test giữ khớp. Registry thêm `deprecatedComponent`; lint, docs, `ai/` và React đọc trường này. `result` thêm phần tử `__code`; khi có nó thì bố cục giống `error-page` (CSS `:has`), không thêm modifier.

**Tech Stack:** TypeScript, CSS `@layer`, Astro Starlight, React, vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-18-own-components-review-design.md`

## Global Constraints

- Class `at-`, biến `--at-`. Không tải tài nguyên ngoài.
- Tên component, tiêu đề trang, mục thanh bên giữ tiếng Anh; nội dung docs tiếng Việt; `ai/` tiếng Anh, sinh bằng `pnpm ai`, không sửa tay.
- WCAG AA ở hai theme.
- Không gỡ, không đổi tên component; mọi class cũ vẫn vẽ như cũ.
- `error-page` bỏ từ `since: "1.22.0"` (cùng mốc modifier `at-media`).
- TDD; `pnpm check` xanh trước khi báo xong. Không commit khi chưa được yêu cầu.

## Review Focus

1. **Một component tương đương nhiều mục ở cùng một hệ** (`table` ↔ 4 mục Ant, `dropdown-menu` ↔ 3 mục Carbon): docs và `ai/` hiện đủ các tên, không chỉ tên đầu. Test ở Task 2.
2. **Markup cũ `at-error-page` trong sản phẩm:** lint chỉ báo một cảnh báo `AT-DEPRECATED-01` cho mỗi chỗ, không thêm lỗi `AT-CLASS-01`, và trang vẫn vẽ như cũ. Test ở Task 4.
3. **`Result` React nhận cả `code` và `icon`:** chỉ hiện mã, không hiện icon (một trang lỗi không có hai điểm nhấn). Test ở Task 3.
4. **Trang lỗi bằng `result` ở màn hẹp 360px và theme tối:** mã, tiêu đề, nút không tràn, tương phản đạt. Test ở Task 3 (visual 360 và axe hai theme).
5. **Trang `error-page` trong docs sau khi bỏ:** h1 vẫn "Error page" ở cả hai thứ tiếng (luật tên), thanh bên có nhãn "Deprecated", dải cảnh báo trỏ tới `result`. Test ở Task 4.

---

### Task 1: Registry: `refs` nhiều tên, `deprecatedComponent`

**Files:**
- Modify: `packages/css/src/registry/types.ts`, `packages/css/src/registry/catalog.ts` (`validateCatalog`), `packages/css/src/registry/load.ts` (`validateRegistry`)
- Test: `packages/css/test/catalog.test.ts`, `packages/css/test/registry.test.ts`

**Interfaces:**
- Produces:
  - `type RefName = string | string[]`; `refs?: { carbon?: RefName; ant?: RefName; polaris?: RefName; own?: Bilingual }`.
  - `refNames(v: RefName | undefined): string[]` (export từ `catalog.ts`): `[]` khi không có, bọc chuỗi thành mảng.
  - `deprecatedComponent?: { since: string; use: Bilingual; map: Record<string, string> }` trên `ComponentMeta`. `map` là bảng class cũ → class mới.
  - `validateCatalog`: dòng `have` lỗi khi `refs[source]` có giá trị mà `refNames(...)` không chứa tên dòng.

- [ ] **Step 1: Test hỏng** trong `catalog.test.ts`:
  - `validateCatalog` với `refs.ant = ["Table", "Table (summary row)"]` và hai dòng `have` Ant trỏ cùng component → `[]`;
  - `refs.ant = "Table"` và dòng `have` "Table (summary row)" → một lỗi chứa `refs.ant`;
  - `refNames(undefined)` → `[]`, `refNames("A")` → `["A"]`.
  Trong test registry: `validateRegistry` của một component giả có `deprecatedComponent.use.en === ""` → có lỗi chứa `deprecatedComponent`.
  Run: `pnpm vitest run packages/css/test` — Expected: FAIL.
- [ ] **Step 2: Cài đặt** theo Interfaces. Mọi chỗ đang đọc `refs.ant` / `refs.carbon` như chuỗi (`ComponentDoc.astro`, `tools/ai-gen/src/generate.ts` `equivalents`, catalog `components.find((x) => x.refs?.[r.source] === r.name)`) chuyển sang `refNames`; hiển thị nối bằng `" / "`.
  Run: `pnpm --filter @adtrue/css build && pnpm vitest run packages/css/test tools/ai-gen && pnpm --filter docs build` — Expected: PASS (build bắt lỗi kiểu của các chỗ đọc `refs`).

### Task 2: Điền `refs` cho 102 component cũ

**Files:**
- Modify: `packages/css/src/components/*/meta.ts` (các component chưa có `refs`)
- Test: `packages/css/test/catalog.test.ts`, `tools/ai-gen/test/generate.test.ts`, `apps/docs/test/build.test.ts`

**Interfaces:**
- Consumes: `refNames`, `RefName` (Task 1).

Quy tắc giá trị (đã chốt, không tự chọn khác):
- `refs[source]` = đúng các tên của dòng `status: "have"` trong `CATALOG` có `adtrue === c.name` và `source` đó, theo thứ tự trong catalog; một tên thì ghi chuỗi, nhiều tên thì ghi mảng; không có dòng nào thì `"—"`.
- Khi cả `carbon` và `ant` là `"—"`: thêm `own` (vi, en), một câu nói vì sao AdTRUE cần component này, nêu component chuẩn gần nhất nếu có. Riêng: `status-dot` nhắc Ant Badge kiểu status (badge AdTRUE là pill); `quick-filter` và `preset` dùng đúng lý do ở spec §1; `schedule`: "Lịch phát DOOH theo làn 24 giờ; lịch của Ant và Carbon là lịch tháng"; nhóm agent nói đây là phần của trợ lý AI trong sản phẩm.
- Bỏ danh sách `STEP3_COMPONENTS` khỏi test refs (test mới phủ mọi component); giữ hằng số nếu `spec-coverage.test.ts` còn dùng.

- [ ] **Step 1: Test hỏng** trong `catalog.test.ts`, thay test "every step-3 component has refs":
  - `every component's refs match the catalog`: với mọi component và `source` ∈ {carbon, ant}, `refNames(c.refs?.[source])` bằng danh sách tên dòng `have` của nó, hoặc `["—"]` khi không có dòng nào;
  - `a component with no equivalent says why`: cả hai là `"—"` thì `own.vi` và `own.en` khác rỗng.
  Trong `generate.test.ts`: `ai/components/table.md` chứa `Ant Table / Table (expandable rows)`; trong `build.test.ts`: trang `components/dropdown-menu/` có `[data-equivalents]` chứa cả "Menu buttons" và "Overflow menu".
  Run: `pnpm vitest run packages/css/test/catalog.test.ts` — Expected: FAIL, liệt kê 102 component.
- [ ] **Step 2: Điền dữ liệu** theo quy tắc. Được dùng một script tạm sinh phần `carbon` / `ant` từ catalog; `own` viết tay. Xoá script tạm sau khi dùng.
- [ ] **Step 3:** `pnpm ai && pnpm --filter docs build`, rồi
  Run: `pnpm vitest run packages/css/test tools/ai-gen apps/docs/test/build.test.ts` — Expected: PASS.

### Task 3: `result` có mã lỗi

**Files:**
- Modify: `packages/css/src/components/result/{result.css,meta.ts}`, `packages/react/src/components/result.tsx`
- Create: `packages/css/src/components/result/examples/http-errors.html`, `packages/react/examples/result/http-errors.tsx`
- Test: `packages/css/test/browser/own-4.spec.ts` (mới), `tests/visual` (ảnh mẫu `result`), `packages/react/test/components.test.tsx` (test props)

**Interfaces:**
- Produces: phần tử `at-result__code`; `ResultProps.code?: string | number`.

- [ ] **Step 1: Test hỏng** trong `own-4.spec.ts` (harness như `new-3e.spec.ts`):
  - ví dụ `result/http-errors.html` có ba `.at-result__code` (403, 404, 500), mỗi khối có `h1.at-result__title`;
  - `font-size`, `font-weight`, `color` của `.at-result__code` bằng của `.at-error-page__code` trong `error-page/basic.html`, ở cả hai theme;
  - khối `result` có `__code`: `min-height` bằng 60% chiều cao viewport, `gap` = `--at-space-2`; khối `result` không có `__code` giữ `gap` = `--at-space-3`;
  - ở 360px không có tràn ngang (`scrollWidth <= clientWidth`).
  Test React (Review Focus 3): `<Result code={404} icon="alert-circle" title="x" actions={…} />` render `.at-result__code` "404" và không có `.at-result__icon`.
  Run: `pnpm exec playwright test packages/css/test/browser/own-4.spec.ts` — Expected: FAIL.
- [ ] **Step 2: Cài đặt.** CSS `.at-result__code` chép giá trị của `.at-error-page__code`. `.at-result:has(> .at-result__code)` chép bố cục của `.at-error-page` (`min-height: 60vh`, padding `space-12` / `space-4`, `gap: space-2`, `max-width` không đổi); `__actions` trong khối đó `margin-block-start: space-4`. Meta: thêm `code` vào `elements`, thêm ví dụ `http-errors` ("Lỗi HTTP" / "HTTP errors"), bỏ dòng avoid "Lỗi HTTP 403, 404, 500 (dùng error-page)" ở hai thứ tiếng, thêm dòng use "Trang lỗi 403, 404, 500: `at-result__code` và tiêu đề `h1`". React: `code` hiện `<p className="at-result__code">` trước tiêu đề, bỏ icon và spinner khi có `code`.
- [ ] **Step 3:** build css, react; tạo ảnh mẫu `result` bằng `--update-snapshots=missing` (chạy hai lần), xem ảnh 360 tối.
  Run: lệnh Step 1, `pnpm vitest run packages/react packages/css/test`, `pnpm exec playwright test packages/css/test/browser/examples.spec.ts packages/react/test/browser -g "result"` — Expected: PASS.

### Task 4: Bỏ dần `error-page`

**Files:**
- Modify: `packages/css/src/components/error-page/meta.ts`, `packages/lint/src/{components.ts,rules.ts}`, `apps/docs/src/components/ComponentDoc.astro`, `apps/docs/scripts/gen-component-pages.ts`, `tools/ai-gen/src/generate.ts`, `tools/ai-gen/templates/decision-tree.md`, `packages/react/src/components/error-page.tsx`
- Test: `packages/lint/test/own-4.test.ts` (mới), `apps/docs/test/build.test.ts`, `tools/ai-gen/test/generate.test.ts`

**Interfaces:**
- Consumes: `deprecatedComponent` (Task 1), `at-result__code` (Task 3).
- `error-page` ghi:
  `deprecatedComponent: { since: "1.22.0", use: { vi: "dùng at-result với at-result__code", en: "use at-result with at-result__code" }, map: { "at-error-page": "at-result", "at-error-page__code": "at-result__code", "at-error-page__title": "at-result__title", "at-error-page__text": "at-result__text", "at-error-page__actions": "at-result__actions" } }`.

- [ ] **Step 1: Test hỏng.**
  - Lint: `<section class="at-error-page">…</section>` đủ phần tử → đúng một finding, `ruleId` `AT-DEPRECATED-01`, message `at-error-page is deprecated since 1.22.0: use at-result with at-result__code.`, không có finding `AT-CLASS-01`; `<section class="at-result">` có `__code`, tiêu đề, nút → không finding nào.
  - Docs: trang `components/error-page/` (hai thứ tiếng) có `.at-alert--warning` chứa link `components/result/`; h1 là "Error page"; `component-sidebar.json` mục `error-page` có `badge.text === "Deprecated"`.
  - ai: `ai/components/error-page.md` có dòng `Deprecated since 1.22.0: use result.` ngay sau tiêu đề, và bảng class cũ → mới; `ai/decision-tree.md` và `ai/llms.txt` không còn `error-page.md` ở dòng 403 / 404 / 500 mà trỏ `result.md`.
  Run: `pnpm vitest run packages/lint/test/own-4.test.ts apps/docs/test/build.test.ts tools/ai-gen` — Expected: FAIL.
- [ ] **Step 2: Cài đặt.**
  - Lint `checkDeprecated`: thêm nhánh gặp `c.root` của component có `deprecatedComponent` (một finding mỗi phần tử gốc, không báo cho các phần tử con); `rules.ts` đổi `title` thành "Deprecated modifiers and components still work but have a replacement" và thêm câu về component trong `statement`.
  - Docs: `ComponentDoc` hiện dải `at-alert at-alert--warning` trên cùng (tiêu đề "`error-page` không còn khuyên dùng từ 1.22.0" / "is deprecated since 1.22.0", câu `use`, link tới component ở `map[root]`, bảng `map`); `gen-component-pages.ts` thêm `badge: { text: "Deprecated", variant: "caution" }`.
  - ai: `generate.ts` thêm dòng deprecated và bảng `map` vào trang component; template `decision-tree.md` đổi 403 / 404 / 500 sang `result`.
  - React: JSDoc `@deprecated Since 1.22.0: use <Result code>.` trên `ErrorPage` và `ErrorPageProps`.
  Run: `pnpm --filter @adtrue/lint build && pnpm ai && pnpm --filter docs build`, rồi lệnh Step 1 — Expected: PASS.

### Task 5: Chuyển các chỗ đang dùng `error-page`

**Files:**
- Modify: `apps/demo-html/screens/error-{403,404,500}.html`, `apps/demo-next/app/screens/_ui/demo-error.tsx`, `guides/ui-patterns/degraded-experiences/{vi.md,en.md,meta.ts,examples/forbidden.html}`, `guides/ui-patterns/empty-states/{vi.md,en.md}` (và meta nếu liệt kê `error-page`), meta component khác có chữ "error-page"
- Create: `tools/test/deprecated-usage.test.ts`
- Test: `tests/visual` (màn `screen error-*`), `tests/screens.parity.spec.ts`

- [ ] **Step 1: Test hỏng** `deprecated-usage.test.ts`: với mỗi component có `deprecatedComponent`, không file nào trong `apps/demo-html/screens`, `apps/demo-next/app`, `guides`, `packages/css/src/components` (trừ thư mục của chính nó), `tools/ai-gen/templates` chứa class gốc của nó hay tên React tương ứng (`ErrorPage`).
  Run: `pnpm vitest run tools/test/deprecated-usage.test.ts` — Expected: FAIL, liệt kê các file trên.
- [ ] **Step 2: Chuyển** theo `map` của Task 4; demo Next dùng `<Result code={code} title=… actions=…>{text}</Result>`. Guide nói "trang lỗi 403 / 404 / 500 dùng [Result](/components/result/) với mã lỗi". Meta khác: "dùng error-page" → "dùng result".
- [ ] **Step 3:** build demo-html, demo-next, docs; chạy visual `screen error` **không** cập nhật ảnh trước: Expected PASS (giống ảnh cũ). Nếu khác, xem ảnh diff; chỉ cập nhật khi khác biệt là cố ý, và ghi lý do vào ledger.
  Run: `pnpm vitest run tools/test/deprecated-usage.test.ts tools/guides && pnpm exec playwright test tests/visual tests/screens.parity.spec.ts -g "error"` — Expected: PASS.

### Task 6: Coverage: "Riêng AdTRUE" và "Đã bỏ"

**Files:**
- Modify: `apps/docs/src/components/CoverageTable.astro` (prop `kind?: "catalog" | "own" | "deprecated"`, mặc định `catalog`), `apps/docs/src/content/docs/{,vi/}foundations/coverage.mdx`, `tools/ai-gen/src/generate.ts` (`coverageMd`)
- Test: `apps/docs/test/build.test.ts`, `tools/ai-gen/test/generate.test.ts`

- [ ] **Step 1: Test hỏng.**
  - Docs, hai thứ tiếng: trang Coverage có h2 "Riêng AdTRUE" / "AdTRUE only" với bảng có dòng `quick-filter` và lý do của nó; h2 "Đã bỏ" / "Deprecated" với dòng `error-page`, "1.22.0", link `components/result/`.
  - ai: `ai/foundations/coverage.md` có `## AdTRUE only` (dòng `| quick-filter |`) và `## Deprecated` (dòng `| error-page | 1.22.0 | [result](../components/result.md) |`).
  Run: `pnpm --filter docs build && pnpm vitest run apps/docs/test/build.test.ts tools/ai-gen` — Expected: FAIL.
- [ ] **Step 2: Cài đặt.** Bảng `own`: cột Component (link), Lý do; sắp theo tên. Bảng deprecated: Component, Từ phiên bản, Dùng thay.
  Run: `pnpm ai && pnpm --filter docs build`, rồi lệnh Step 1 — Expected: PASS.

### Task 7: Changeset, kiểm toàn bộ

- [ ] **Step 1:** `pnpm ai`. Viết `.changeset/own-components-review.md`, minor cho `css`, `lint`, `react`:
  - mọi component có dòng tương đương Carbon / Ant hoặc lý do riêng AdTRUE;
  - `result` có `at-result__code` và `Result code` cho trang lỗi 403 / 404 / 500;
  - `error-page` không còn khuyên dùng từ 1.22.0, vẫn chạy; `AT-DEPRECATED-01` cảnh báo; bảng đổi class;
  - Coverage thêm "Riêng AdTRUE" và "Đã bỏ".
- [ ] **Step 2:** Xoá `packages/css/test/browser/zz-*.spec.ts` và script tạm nếu có. Chạy `pnpm check` ở nền với `; echo "exit $?"`.
  Expected: `exit 0`.

## Các chỗ kế hoạch khác spec

- **Bảng đổi class không vào `packages/lint/src/migrate-map.json`** (spec §3.2 nói `ai/recipes/migrate-map.json`, file này sinh từ đó). Bảng đó dành cho class của hệ cũ (Bootstrap, Tabler…); thêm `at-error-page` vào sẽ làm luật migrate báo trùng với `AT-DEPRECATED-01`. Thay vào đó bảng nằm ở `deprecatedComponent.map`, hiện trong docs, `ai/components/error-page.md` và Coverage.
- **Giá trị `refs` lấy đúng theo catalog**, kể cả khi spec §1 nói rộng hơn (ví dụ `status-dot` "tương đương Ant Badge kiểu status", nhưng catalog đặt Ant Badge cho `badge`). Khi đó `status-dot` ghi `"—"` và câu `own` nhắc Badge kiểu status. Lý do: test giữ `refs` khớp catalog, không có hai nguồn sự thật.
- **`refs` nhận mảng tên**: spec không nói, nhưng catalog có component tương đương nhiều mục cùng hệ (`table`, `dropdown-menu`, `select`…).
- **Bố cục trang lỗi bằng `:has(> .at-result__code)`**, không thêm modifier: spec nói không dùng modifier màu; mã lỗi chỉ dùng cho cả trang nên tự kéo bố cục trang theo.
