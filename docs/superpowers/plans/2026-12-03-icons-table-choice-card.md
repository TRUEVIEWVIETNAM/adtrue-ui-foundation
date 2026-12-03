# F4 + F5: icon chỉ của hệ thống, bảng cột đầu cố định, thẻ chọn (1.4.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gồm ba việc:
- Sprite chỉ còn icon mà hệ thống dùng; sản phẩm cần icon khác thì tự cài Tabler.
- Thêm modifier `at-table--sticky-first-col`.
- Thêm hai component `at-radio-card` và `at-checkbox-card`.

Tất cả phát hành trong bản 1.4.0.

**Architecture:** Gồm ba phần:
- Một test quét repo, tính tập icon hệ thống dùng và buộc `packages/icons/icons.json` bằng đúng tập đó.
- Lint giữ AT-ICON-01, thêm thông báo riêng cho các tên bị bỏ ở 1.4.
- Bảng và thẻ chọn chỉ là CSS (`:has()`), có React tương ứng, theo quy trình component sẵn có (registry, ví dụ basic/states/longtext, parity HTML/React, test trình duyệt).

**Tech Stack:** TypeScript, Vitest, Playwright, `@tabler/icons` 3.35.0 (chỉ lúc build), registry `@adtrue/css`.

**Spec:** `docs/superpowers/specs/2026-12-03-icons-table-choice-card-design.md`

## Global Constraints

- Tiền tố `at-` / `--at-`.
- WCAG AA, bao gồm vòng focus 3:1.
- Chạy không cần JavaScript.
- Không tải tài nguyên ngoài lúc chạy.
- Tên component tiếng Anh ở cả hai ngôn ngữ: "Radio card", "Checkbox card".
- Icon: Tabler Icons outline, stroke 1.5; trong sprite là `#at-icon-<tên>`.
- Stack trên điện thoại của bảng: dưới 768px (`@media (max-width: 767px)` trong `table.css`).
- Bản phát hành: **1.4.0** (minor; bỏ icon là ngoại lệ đã duyệt vì chưa dự án nào tích hợp). CHANGELOG có mục "Breaking" liệt kê đúng các icon bị bỏ và ghi rõ ngoại lệ.
- Bước "Commit" chỉ chạy khi người dùng cho phép. `pnpm check` phải xanh trước khi báo xong.

## Review Focus

1. **Icon chỉ được dùng qua biến** (ví dụ bảng `status → "info-circle"` trong `alert.tsx`, `eye` / `eye-off` trong `password-input.ts`) bị test quét bỏ sót, rồi bị xoá khỏi sprite → component mất icon. → Test trong Task 1.
2. **Bảng có cột checkbox:** cột tên trượt dưới cột checkbox, hoặc hai cột dính đè lên nhau. → Test trong Task 3.
3. **Ô góc khi bật cả `sticky-header` và `sticky-first-col`:** nội dung cuộn hiện đè lên ô góc. → Test trong Task 3.
4. **Thẻ chọn disabled** vẫn đổi viền khi hover, hoặc vẫn chọn được. → Test trong Task 4.
5. **Dự án đang dùng một icon bị bỏ:** `check` phải nói rõ "bị bỏ ở 1.4, cài Tabler", không chỉ "không có trong sprite". → Test trong Task 2.

---

### Task 1: Sprite bằng đúng tập icon hệ thống dùng

**Files:**
- Create: `packages/icons/scripts/usage.ts`, `packages/icons/test/usage.test.ts`
- Modify: `packages/icons/icons.json`; build lại `packages/icons` (sinh `src/names.ts`)

**Interfaces:**
- Produces: `systemIconNames(repo: string, tabler: ReadonlySet<string>): string[]`, đã sắp xếp. Đó là mọi tên icon Tabler xuất hiện:
  - (a) dạng `#at-icon-<tên>` trong mọi file văn bản dưới `packages/css/src`, `packages/js/src`, `packages/react/src`, `packages/react/examples`, `apps/demo-html`, `apps/demo-next/app`, `apps/docs/src`, `guides`, `tools/ai-gen/templates`;
  - (b) dạng chuỗi `"…"` / `'…'` / `` `…` `` có nội dung đúng bằng một tên Tabler, trong `.ts` / `.tsx` dưới `packages/js/src`, `packages/react/src`, `packages/react/examples`, `apps/demo-next/app`.

  Bỏ qua `node_modules`, `dist`, file sinh ra.

  Cách (b) giữ thừa vài tên trùng chữ thường (ví dụ chuỗi `"tag"`). Như vậy vẫn an toàn hơn bỏ sót icon truyền qua biến.
- `tabler` = tập tên file trong thư mục outline của `@tabler/icons`, lấy như `scripts/build.ts` đang làm.

- [ ] **Step 1: Viết test**

```ts
it("icons.json is exactly the icons the system uses", () => {
  expect([...names].sort()).toEqual(systemIconNames(repo, tabler));
});
it("finds icons passed through variables", () => {
  const used = systemIconNames(repo, tabler);
  for (const n of ["eye", "eye-off", "info-circle", "circle-check", "chevron-up", "x", "calendar-month"]) expect(used, n).toContain(n);
});
```

- [ ] **Step 2: Chạy, xác nhận đỏ** — `pnpm vitest run packages/icons/test/usage.test.ts`. Expected: FAIL. Lỗi liệt kê các tên thừa (khoảng 15), và các tên bắt buộc chưa có nếu hàm chưa có.
- [ ] **Step 3: Cài đặt `systemIconNames`.** Ghi `icons.json` bằng đúng kết quả của hàm (giữ thứ tự hiện tại cho các tên còn lại, không thêm tên mới), rồi chạy `pnpm --filter @adtrue/icons build`.
- [ ] **Step 4: Chạy `pnpm vitest run packages/icons packages/react packages/css` và `pnpm ai`.** Expected: PASS. Nếu một ví dụ, màn demo hay guide dùng tên bị bỏ thì test (a) đã giữ tên đó lại. Không được sửa ví dụ để né.
- [ ] **Step 5: Ghi ra danh sách tên bị bỏ** (`git diff packages/icons/icons.json`), dùng cho Task 2 và CHANGELOG.

---

### Task 2: Lint và tài liệu: icon là Tabler, dự án tự cài phần còn lại

**Files:**
- Modify: `packages/lint/src/icons.ts`, `packages/lint/src/rules.ts` (AT-ICON-01: `statement`, `fix`)
- Modify: `apps/docs/src/content/docs/foundations/icons.mdx` và `en/foundations/icons.mdx`
- Modify: `tools/ai-gen/templates/recipes/nextjs-app-router.md`, `static-html.md`, `go-html-template.md` (thêm mục Icons ngắn), và phần Icons trong `tools/ai-gen/src/generate.ts` (`tokens.md`)
- Test: `packages/lint/test/rules.test.ts` (hoặc file test icon hiện có), `tools/ai-gen/test/batch1.test.ts`

**Interfaces:**
- Consumes: danh sách tên bị bỏ (Task 1).
- Produces: `REMOVED_ICONS: ReadonlySet<string>` trong `icons.ts`. `iconFix(name)` với tên trong tập này trả về: `"Removed from the AdTRUE sprite in 1.4. Install Tabler Icons in the project (@tabler/icons-react, or SVG files from @tabler/icons) and use the icon with class at-icon; see ai/tokens.md (Icons)."`

Nội dung cần có:
- AT-ICON-01 `statement`: icon là Tabler Icons outline. `#at-icon-<tên>` chỉ dùng cho tên có trong sprite (danh sách ở `ai/tokens.md`). Icon khác do dự án tự cài từ Tabler, không bộ icon khác, không CDN.
- Mục Icons trong `tokens.md`, trang docs Icons (vi, en) và recipe:
  - Next.js: `import { IconKey } from "@tabler/icons-react"` rồi `<IconKey className="at-icon" size={20} stroke={1.5} aria-hidden />`.
  - Render phía server: cài `@tabler/icons` lúc phát triển, chép `node_modules/@tabler/icons/icons/outline/<tên>.svg` hoặc gộp thành sprite riêng `#app-icon-<tên>`; markup `<svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false">`.
  - Câu: "Sprite của AdTRUE UI chỉ chứa icon mà component và tài liệu dùng."

- [ ] **Step 1: Viết test**

```ts
it("a name removed in 1.4 says so and points to Tabler", () => {
  const f = scanFile("x.html", '<svg class="at-icon" aria-hidden="true"><use href="/adtrue-ui/icons/sprite.svg#at-icon-logout"/></svg>');
  expect(f.map((x) => x.ruleId)).toEqual(["AT-ICON-01"]);
  expect(f[0].fix).toContain("Removed from the AdTRUE sprite in 1.4");
  expect(f[0].fix).toContain("@tabler/icons-react");
});
it("a project's own sprite prefix is not checked", () => {
  expect(scanFile("x.html", '<svg class="at-icon" aria-hidden="true"><use href="/static/app-icons.svg#app-icon-key"/></svg>')).toEqual([]);
});
it("tokens.md and the Next.js recipe explain installing Tabler", () => {
  for (const f of ["tokens.md", "recipes/nextjs-app-router.md"]) expect(files[f], f).toContain("@tabler/icons-react");
  expect(files["recipes/go-html-template.md"]).toContain("@tabler/icons");
});
```

Chọn một tên chắc chắn bị bỏ từ danh sách của Task 1 (`logout` nếu đúng là bị bỏ).

- [ ] **Step 2: Chạy, đỏ** — `pnpm vitest run packages/lint tools/ai-gen`
- [ ] **Step 3: Cài đặt `REMOVED_ICONS`, `iconFix`, sửa văn bản AT-ICON-01, docs và recipe; chạy `pnpm --filter @adtrue/lint build && pnpm ai`**
- [ ] **Step 4: Chạy lại, xanh**; thêm `pnpm vitest run apps/docs/test/build.test.ts`

---

### Task 3: `at-table--sticky-first-col`

**Files:**
- Modify: `packages/css/src/components/table/table.css`, `table/meta.ts` (thêm modifier `sticky-first-col` và một ví dụ `sticky-first-col.html`), `packages/react/src/components/table.tsx` (prop `stickyFirstCol?: boolean`, thêm `stickyHeader?: boolean` cho đủ cặp), `packages/react/examples/table/sticky-first-col.tsx`
- Test: `packages/css/test/browser/table.spec.ts`

**Interfaces:**
- Produces: class `at-table--sticky-first-col`; React `<Table stickyFirstCol stickyHeader>`.

CSS:
- Ngoài `@media (max-width: 767px)` của chế độ thẻ, hoặc dùng `.at-table--no-stack` để vẫn dính trên điện thoại khi bảng không xếp thẻ:
  - ô đầu mỗi hàng (`th:first-child`, `td:first-child`) có `position: sticky; inset-inline-start: 0`, nền `--at-color-surface` (header dùng nền của header), `border-inline-end: 1px solid var(--at-color-border)`, `z-index: 1`.
- Khi ô đầu là `.at-table__select`: ô kế tiếp cũng dính, với `inset-inline-start: var(--at-space-10)` (bằng `width` của `.at-table__select`). Viền phải chuyển sang ô thứ hai.
- `.at-table--sticky-header.at-table--sticky-first-col` thì ô góc (`thead th` đang dính) có `z-index: 2`.
- Hàng striped hoặc hover: ô dính phải mang cùng nền với hàng (dùng màu nền đặc, không trong suốt).

Ví dụ `sticky-first-col.html`: `at-table-wrap` cao cố định để cuộn được, `at-table at-table--sticky-header at-table--sticky-first-col`. Bảng vai trò × quyền: 8 cột vai trò ("Quản trị", "Biên tập"…), cột chọn hàng, mỗi `td` có `data-label`.

- [ ] **Step 1: Viết test Playwright** (1280×600, ví dụ mới):

```ts
test("first column stays while the table scrolls sideways; with a select column both stay", async ({ page }) => {
  // cuộn .at-table-wrap sang phải 400px
  // x của ô checkbox và ô tên hàng 1 không đổi; ô thứ ba dịch trái 400px
  // ô tên bắt đầu đúng ở mép phải ô checkbox (sai số 1px)
});
test("corner cell stays above both sticky header and sticky column", async ({ page }) => {
  // cuộn xuống 200px và sang phải 400px; elementFromPoint ở tâm ô góc là chính ô góc
});
test("phones (360px) stack the table as cards without sticky cells", async ({ page }) => {
  // getComputedStyle(td:first-child).position !== "sticky"
});
```

- [ ] **Step 2: `pnpm build && pnpm exec playwright test packages/css/test/browser/table.spec.ts -g "sticky" --project=light`**: đỏ
- [ ] **Step 3: Cài đặt CSS, meta, ví dụ, React**
- [ ] **Step 4: Chạy lại test trên, rồi `pnpm vitest run packages/css packages/react`** (registry, parity): xanh

---

### Task 4: `at-radio-card` và `at-checkbox-card`

**Files:**
- Create: `packages/css/src/components/radio-card/{radio-card.css,meta.ts,examples/{basic,states,longtext}.html}`, cùng bộ cho `checkbox-card`, `packages/react/src/components/choice-card.tsx` (export `RadioCard`, `CheckboxCard`), `packages/react/examples/{radio-card,checkbox-card}/*.tsx`
- Modify: `packages/css/src/components/index.ts`, `packages/react/src/index.ts`, `packages/css/test/spec-coverage.test.ts` (thêm vào nhóm `designLanguage`), `guides/ui-patterns/forms/{vi,en}.md` (một câu trong Mở rộng hoặc Quy tắc: lựa chọn cần mô tả thì dùng Radio card / Checkbox card, kèm link)
- Test: `packages/css/test/browser/inputs.spec.ts`

**Interfaces:**
- Markup:

```html
<label class="at-radio-card">
  <input class="at-radio-card__input" type="radio" name="role" value="viewer">
  <span class="at-radio-card__indicator" aria-hidden="true"></span>
  <span class="at-radio-card__body"><span class="at-radio-card__title">Khách xem</span><span class="at-radio-card__description">Chỉ xem báo cáo của công ty được mời.</span></span>
</label>
```

  `at-checkbox-card` có cùng elements (`input`, `indicator`, `body`, `title`, `description`). Nhóm thẻ: `fieldset.at-fieldset` cùng `at-stack`. Thẻ checkbox dùng icon `check` của sprite trong `indicator` (icon này đã có).
- Meta: `group: "input"`, `mantine: "core/radio"` / `"core/checkbox"`.
- React: `RadioCard({ title, description, ...inputProps })`, `CheckboxCard({ title, description, ...inputProps })`. Props còn lại (`name`, `value`, `checked`, `defaultChecked`, `disabled`, `onChange`) đi vào `<input>`.

CSS:
- Thẻ: viền `--at-color-border-input`, `--at-radius-md` (8px), padding `--at-space-4`, nền `--at-color-surface`.
- `:has(:checked)`: viền `--at-color-primary`, nền `--at-color-primary-light`.
- `:has(:focus-visible)`: vòng focus giống `at-radio` / `at-checkbox`.
- `:has(:disabled)`: mờ, `cursor: not-allowed`, không đổi khi hover.
- Input ẩn bằng cách giữ trong cây trợ năng (như `at-radio__input`); `indicator` vẽ chấm hoặc ô.

- [ ] **Step 1: Viết test Playwright** (ví dụ basic / states):

```ts
test("radio card: clicking the card selects it; checked card has primary border and light background", …);
test("radio card: keyboard focus ring on the card, arrow keys move selection within the group", …);
test("disabled card cannot be selected and does not change on hover", …);
test("checkbox card toggles independently", …);
```

- [ ] **Step 2: Chạy, đỏ** — `pnpm build && pnpm exec playwright test packages/css/test/browser/inputs.spec.ts -g "card" --project=light`
- [ ] **Step 3: Cài đặt 2 component, React, ví dụ, guide Forms; chạy `pnpm ai`**
- [ ] **Step 4: Chạy lại, xanh**; thêm `pnpm vitest run packages/css packages/react tools/guides` và `pnpm exec playwright test packages/css/test/browser/examples.spec.ts -g "card"` (axe, tràn ngang 360px)

---

### Task 5: Changeset 1.4.0 và kiểm tra toàn bộ

**Files:** `.changeset/icons-table-card.md`, ảnh visual (nếu test visual có component mới)

- [ ] **Step 1: Viết changeset minor** cho mọi gói `@adtrue/*`. Nội dung tiếng Việt:
  - **Breaking (ngoại lệ trong bản minor, chưa dự án nào tích hợp):** liệt kê đúng các icon bị bỏ (Task 1) và cách thay (cài Tabler).
  - Thêm `at-table--sticky-first-col`.
  - Thêm `at-radio-card` / `at-checkbox-card`.
  - Thay đổi giao diện: không có.
- [ ] **Step 2: Tạo ảnh visual chuẩn cho component mới** — `pnpm exec playwright test tests/visual/components.spec.ts -g "radio-card|checkbox-card" --update-snapshots`, rồi xem lại ảnh
- [ ] **Step 3: `pnpm check`**: xanh
