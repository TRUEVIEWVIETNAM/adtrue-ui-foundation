# Stack căn đáy cho thanh lọc: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ô không nhãn (Search) và ô có nhãn (`at-field`) trong một hàng `at-stack--row` thẳng hàng theo cạnh dưới.

**Architecture:** Thêm modifier `at-stack--align-end` (React `align="end"`) và bỏ margin dưới của `.at-field` khi là con trực tiếp của hàng ngang. Trang danh sách mẫu, template pattern và lời giải eval chuyển sang căn đáy; `ai/` sinh lại bằng `pnpm ai`.

**Tech Stack:** CSS thuần (`packages/css`), React (`packages/react`), Vitest + happy-dom, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-01-stack-align-end-design.md`

## Global Constraints

- Class có tiền tố `at-`; tên modifier mới đúng là `at-stack--align-end`.
- Không đổi mặc định `align-items: center` của `.at-stack--row`.
- File trong `ai/` không sửa tay: chạy `pnpm ai`.
- Không commit, không push khi người dùng chưa yêu cầu (AGENTS.md). Các bước "Commit" dưới đây chỉ làm khi được yêu cầu.
- Viết test trước. `pnpm check` phải xanh trước khi báo xong.

## Review Focus

1. Hàng ngang **không** có `align-end` mà chứa `at-field` (vd. form hiện có): bỏ margin dưới không được làm đổi cạnh dưới của các phần tử khác ngoài field. Test ở Task 1 (margin = 0 chỉ với con trực tiếp).
2. `at-field` nằm trong hàng ngang nhưng lồng sâu hơn (vd. trong `<form>` con): vẫn giữ margin 16px, vì selector là `>`. Test ở Task 1.
3. `at-field` có hint/error dưới ô: căn đáy sẽ căn theo đáy hint, không theo đáy ô nhập. Chấp nhận như hành vi đúng của căn đáy, không test.
4. Hàng `at-stack--wrap` xuống dòng ở màn hẹp: mỗi dòng vẫn căn đáy (hành vi chuẩn của flex), không cần test riêng.
5. MultiSelect không JS (96px): cạnh dưới vẫn thẳng hàng; đã nằm trong test Task 1 nếu dùng select thường, không cần test riêng.

---

### Task 1: CSS `at-stack--align-end` và field trong hàng ngang

**Files:**
- Modify: `packages/css/src/components/stack/stack.css`
- Modify: `packages/css/src/components/stack/meta.ts` (mảng `modifiers`)
- Modify: `packages/css/src/components/stack/examples/states.html`
- Test: `tests/mantine/sizes.spec.ts`

**Interfaces:**
- Produces: class `at-stack--align-end` (`align-items: flex-end`); quy tắc `.at-stack--row > .at-field { margin-block-end: 0 }`.

- [ ] **Step 1: Viết test Playwright (thêm cuối `tests/mantine/sizes.spec.ts`, dùng `render` và `box` có sẵn)**

```ts
const FILTER_ROW = (extra: string) =>
  `<div class="at-stack at-stack--row at-stack--gap-3 ${extra}" id="row">` +
  `<form class="at-search" role="search" aria-label="Tìm" id="s"><input class="at-search__input" type="search" aria-label="Tìm"></form>` +
  `<div class="at-field" id="f"><label class="at-field__label" for="st">Trạng thái</label><div class="at-select"><select class="at-select__control" id="st"><option>Tất cả</option></select></div></div>` +
  `</div>`;
const bottom = (page: Page, sel: string) => page.locator(sel).evaluate((el) => Math.round(el.getBoundingClientRect().bottom));

test("stack align-end: search không nhãn và select có nhãn cùng cạnh dưới", async ({ page }) => {
  await render(page, FILTER_ROW("at-stack--align-end"));
  expect(Math.abs((await bottom(page, "#s")) - (await bottom(page, "#st")))).toBeLessThanOrEqual(1);
});

test("at-field là con trực tiếp của hàng ngang: margin dưới 0; lồng sâu hơn: giữ 16px", async ({ page }) => {
  await render(page, FILTER_ROW("") + '<div class="at-stack at-stack--row"><form><div class="at-field" id="deep"><label class="at-field__label">X</label></div></form></div>');
  const mb = (sel: string) => page.locator(sel).evaluate((el) => getComputedStyle(el).marginBottom);
  expect(await mb("#f")).toBe("0px");
  expect(await mb("#deep")).toBe("16px");
});
```

- [ ] **Step 2: Chạy test, phải FAIL**

Run: `pnpm --filter @adtrue/css build && pnpm exec playwright test tests/mantine/sizes.spec.ts -g "stack align-end|at-field là con"`
Expected: FAIL (lệch ~4–5px; margin `16px` thay vì `0px`).

- [ ] **Step 3: Thêm vào `stack.css`** sau `.at-stack--center`: `.at-stack--align-end { align-items: flex-end; }` và `.at-stack--row > .at-field { margin-block-end: 0; }`. Thêm `"align-end"` vào `modifiers` trong `meta.ts`, ngay sau `"center"`.

- [ ] **Step 4: Thêm ví dụ thanh lọc vào `examples/states.html`** (dòng thứ hai, sau dòng hiện có): một `at-stack at-stack--row at-stack--wrap at-stack--align-end at-stack--gap-3` chứa `at-search` không nhãn (có `aria-label`) và một `at-field` với `at-select` có nhãn, chữ tiếng Việt như trang danh sách.

- [ ] **Step 5: Chạy lại test, phải PASS**

Run: như Step 2. Expected: PASS (2 test).

- [ ] **Step 6: Commit (chỉ khi được yêu cầu)**

```bash
git add packages/css/src/components/stack tests/mantine/sizes.spec.ts
git commit -m "Stack: thêm at-stack--align-end, bỏ margin at-field trong hàng ngang"
```

### Task 2: React `Stack align="end"`

**Files:**
- Modify: `packages/react/src/components/stack.tsx`
- Modify: `packages/react/examples/stack/states.tsx`
- Test: `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes: class `at-stack--align-end` từ Task 1.
- Produces: `StackProps.align?: "center" | "end"`.

- [ ] **Step 1: Viết test** (thêm `Stack` vào import từ `"../src"`, thêm vào `describe("component behaviour")`):

```tsx
it("Stack align=end adds at-stack--align-end", () => {
  const html = renderToStaticMarkup(<Stack direction="row" align="end" />);
  expect(html).toContain("at-stack--align-end");
  expect(html).not.toContain("at-stack--center");
});
```

- [ ] **Step 2: Chạy test, phải FAIL**

Run: `pnpm vitest run packages/react/test/components.test.tsx -t "Stack align=end"`
Expected: FAIL (lỗi kiểu hoặc thiếu class).

- [ ] **Step 3: Sửa `stack.tsx`**: `align?: "center" | "end"`; trong `mods` thêm `"align-end": align === "end"`.

- [ ] **Step 4: Cập nhật `examples/stack/states.tsx`** để khớp `states.html` của Task 1: bọc trong fragment, thêm `<Stack direction="row" wrap align="end" gap={3}>` với `Search` (không nhãn hiện) và `FormField` + `FormFieldLabel` + `Select`, cùng chữ và id như bản HTML.

- [ ] **Step 5: Chạy test, phải PASS**

Run: như Step 2. Expected: PASS.

- [ ] **Step 6: Commit (chỉ khi được yêu cầu)**

```bash
git add packages/react
git commit -m "React Stack: thêm align=\"end\""
```

### Task 3: Trang danh sách, pattern, eval, sinh lại `ai/`

**Files:**
- Modify: `apps/demo-html/screens/list.html:52` (thêm class `at-stack--align-end` vào hàng lọc)
- Modify: `apps/demo-next/app/screens/list/page.tsx` (hàng lọc `Stack direction="row" wrap gap={3}` → thêm `align="end"`)
- Modify: `tools/ai-gen/templates/patterns/list.md:17` và skeleton dòng 33 (thêm `at-stack--align-end`; dòng mô tả nói rõ: căn đáy để ô tìm kiếm không nhãn thẳng hàng với ô có nhãn)
- Modify: `evals/drupal7-list/solution/templates/screen-list.tpl.php:32` (thêm `at-stack--align-end`)
- Modify: `evals/test/drupal7-list.test.ts:52` nếu chuỗi `replace` không còn khớp sau khi đổi class ở `.tpl.php` (cập nhật chuỗi tìm cho khớp)
- Regenerate: `ai/` qua `pnpm ai`

**Interfaces:**
- Consumes: `at-stack--align-end` (Task 1), `align="end"` (Task 2).

- [ ] **Step 1: Sửa bốn file nguồn như trên.**

- [ ] **Step 2: Sinh lại `ai/`**

Run: `pnpm ai`
Expected: `ai/examples/html/list.html`, `ai/examples/next/list/page.tsx`, `ai/patterns/list.md`, `ai/components/stack.md`, `ai/llms-full.txt` có `align-end`.

- [ ] **Step 3: Kiểm tra toàn bộ**

Run: `pnpm check`
Expected: build, vitest, playwright, `lint:ui` đều xanh (gồm `screens.parity.spec.ts` và test eval drupal7-list).

- [ ] **Step 4: Xem tận mắt** trang danh sách (demo HTML hoặc docs preview, 1280px): cạnh dưới ô "Tìm màn hình…", "Trạng thái", "Nhóm" thẳng hàng; chụp màn hình làm bằng chứng.

- [ ] **Step 5: Commit (chỉ khi được yêu cầu)**

```bash
git add apps tools/ai-gen/templates evals ai
git commit -m "Trang danh sách: hàng lọc căn đáy"
```
