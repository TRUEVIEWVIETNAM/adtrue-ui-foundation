# Sửa lỗi đóng hộp thoại và khối "Trạng thái": kế hoạch thực hiện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dialog, Confirm và Drawer mờ dần tại chỗ khi đóng, không hiện thành thanh ngang ở đầu trang. Khối "Trạng thái" trên docs không bị đóng mất và không làm trang nhảy.

**Architecture:**
- Phần đóng chỉ sửa CSS: kiểu "hiện trong trang" giới hạn vào `[open]:not(:modal)`, định vị kiểu modal không phụ thuộc `:modal`, và `:not([open])` có trạng thái thoát.
- Ví dụ Trạng thái của Confirm dùng nút Huỷ dạng liên kết, qua prop mới `cancelHref` của React `Confirm`.
- Trang docs chặn `href="#"` bên trong khung ví dụ.

**Tech Stack:** CSS (`@layer` của `@adtrue/css`), React 19 (`@adtrue/react`), Astro Starlight (`apps/docs`), Playwright, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-30-dialog-close-and-states-design.md`

## Global Constraints

- Class có tiền tố `at-`, biến CSS có tiền tố `--at-`. Thời gian chuyển động dùng `var(--at-duration-normal)` và `var(--at-easing-standard)`.
- Không bóng, không gradient ở trạng thái tĩnh. Không tải tài nguyên ngoài.
- File trong `ai/` và `apps/*/public/adtrue-ui/` là file sinh tự động: chạy `pnpm build` (gồm `pnpm ai`), không sửa tay.
- Không commit, không push khi chưa được yêu cầu: bỏ qua các bước commit, để người dùng tự quyết.
- `pnpm check` phải xanh trước khi báo xong.

## Review Focus

1. **Giảm chuyển động** (`prefers-reduced-motion: reduce`): đóng là ẩn ngay, không còn khung hình nào ở trạng thái lửng. Có test ở Task 1.
2. **Màn hẹp (<600px)**: Dialog hiện toàn màn hình. Lúc đang thoát vẫn phải toàn màn hình, không co lại. Có test ở Task 1.
3. **`at-drawer--start`**: lúc đang thoát vẫn bám mép trái. Có test ở Task 1.
4. **Hộp đang hiện trong trang (không JS)**: vẫn nằm trong luồng trang, không bị `position: fixed`. Test sẵn có trong `packages/css/test/browser/examples.spec.ts` và ảnh chụp `tests/visual` phải còn xanh. Thêm assert ở Task 1.
5. **React đóng hộp có điều khiển** (`setOpen(false)` qua `useControlledOpen`): cùng đường `close()` nên cùng CSS. Test sẵn có trong `packages/react/test/browser/controlled.spec.ts` phải còn xanh.

---

### Task 1: CSS: đóng hộp thoại mờ dần tại chỗ

**Files:**
- Modify: `packages/css/src/components/dialog/dialog.css`
- Modify: `packages/css/src/components/drawer/drawer.css`
- Test: `packages/css/test/browser/overlay.spec.ts`

**Interfaces:**
- Produces: các selector công khai không đổi. Kiểu hiện trong trang giờ chỉ khớp `.at-dialog[open]:not(:modal)` và `.at-drawer[open]:not(:modal)`.

- [ ] **Step 1: Write the failing test** trong `overlay.spec.ts`, dùng `load()` sẵn có.

Thêm hàm `closingBox(page, selector)` chạy trong `page.evaluate`:
1. mở hộp bằng `showModal()`;
2. chờ hiệu ứng mở xong (`await d.getAnimations({ subtree: false })` rồi `Promise.all(a.map(x => x.finished))`);
3. lấy `before = getBoundingClientRect()`;
4. gọi `close()`;
5. chờ 2 lần `requestAnimationFrame`;
6. trả về `{ before, after: getBoundingClientRect(), display, opacity }` (`display` và `opacity` lấy từ `getComputedStyle`).

```ts
for (const [c, sel, vw] of [
  ["dialog", "dialog.at-dialog", 1280],
  ["dialog", "dialog.at-dialog", 375],   // full-screen dialog on phones
  ["drawer", "dialog.at-drawer", 1280],
  ["confirm", "dialog.at-confirm", 1280],
] as const) {
  test(`${c} @${vw}: closing fades out in place, not as a bar at the top`, async ({ page }) => {
    await page.setViewportSize({ width: vw, height: 800 });
    await load(page, c);
    const r = await closingBox(page, sel);
    expect(r.display).not.toBe("none");            // still in its exit transition
    expect(Number(r.opacity)).toBeLessThan(1);
    for (const k of ["x", "y", "width", "height"] as const) expect(Math.abs(r.after[k] - r.before[k])).toBeLessThanOrEqual(1);
  });
}

test("drawer--start: closing stays on the left edge", async ({ page }) => {
  await load(page, "drawer");
  await page.evaluate(() => document.querySelector("dialog.at-drawer")!.classList.add("at-drawer--start"));
  const r = await closingBox(page, "dialog.at-drawer");
  expect(r.after.x).toBeLessThanOrEqual(1);
  expect(Math.abs(r.after.height - r.before.height)).toBeLessThanOrEqual(1);
});

test("reduced motion: closing hides at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await load(page, "drawer");
  const r = await closingBox(page, "dialog.at-drawer");
  expect(r.display).toBe("none");
});

test("inline (no-JS) dialog stays in the page flow", async ({ page }) => {
  await load(page, "dialog", "states.html", false);
  expect(await page.locator("dialog.at-dialog[open]").evaluate((d) => getComputedStyle(d).position)).toBe("static");
});
```

Phép đo bằng tọa độ: `x`, `y`, `width`, `height` của `DOMRect` (chuyển sang object thường trước khi trả về).

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @adtrue/css build && pnpm exec playwright test packages/css/test/browser/overlay.spec.ts --project light`
Expected: các test "closing fades out in place" FAIL (`after.width` bằng chiều rộng trang, `opacity` bằng 1). Test reduced-motion và inline có thể đã xanh.

- [ ] **Step 3: Sửa CSS** trong `dialog.css` và `drawer.css`

- `:not(:modal)` → `[open]:not(:modal)`.
- `.at-drawer:modal` → `.at-drawer:not([open]:not(:modal))`.
- `.at-drawer--start:modal` → `.at-drawer--start:not([open]:not(:modal))`.
- Luật `@media (max-width: 599px) .at-dialog:modal` → `.at-dialog:not([open]:not(:modal))`.
- Hai luật trên thêm `position: fixed`. Không cần `!important`, vì luật UA `dialog:modal` chỉ đặt `position` khi hộp còn `:modal`.
- Thêm `.at-dialog:not([open])` (giữ `display: none`):
  ```css
  opacity: 0;
  transform: translateY(var(--at-space-2));
  ```
- Thêm `.at-drawer:not([open])` (giữ `display: none`):
  ```css
  opacity: 0;
  transform: translateX(var(--at-space-8));
  ```
  Bản `--start` trượt sang `calc(-1 * var(--at-space-8))`, và cũng sửa `@starting-style` của `--start` cho khớp nếu nó đang trượt sai hướng.
- `::backdrop` của cả hai:
  ```css
  transition: opacity var(--at-duration-normal) var(--at-easing-standard), display var(--at-duration-normal) allow-discrete, overlay var(--at-duration-normal) allow-discrete;
  ```
  Thêm `opacity: 0` cho `:not([open])::backdrop` và cho `@starting-style` của `[open]::backdrop`.

Chế độ giảm chuyển động đã được token xử lý (`--at-duration-normal` thành `0s`). Không thêm media query.

- [ ] **Step 4: Run test to verify it passes**

Run: lệnh ở Step 2, rồi `pnpm exec playwright test packages/css/test/browser/examples.spec.ts packages/react/test/browser/controlled.spec.ts tests/visual/components.spec.ts -g "dialog|drawer|confirm"`
Expected: tất cả PASS, ảnh chụp không đổi.

---

### Task 2: React `Confirm`: nút Huỷ dạng liên kết (`cancelHref`)

**Files:**
- Modify: `packages/react/src/components/confirm.tsx`
- Test: `packages/react/test/components.test.tsx`

**Interfaces:**
- Produces: `ConfirmProps.cancelHref?: string`, với JSDoc: "Cancel becomes a link to this URL instead of closing the dialog (no-JS route view: back to the previous page)."
  - Khi có prop này, Cancel render `<a className="at-btn at-btn--secondary" href={cancelHref}>{cancelLabel}</a>`, không có `data-at-dialog-close` và không gắn `autofocus`.
  - Khi không có, giữ nguyên như cũ.

- [ ] **Step 1: Write the failing test** `"Confirm cancelHref renders Cancel as a link"`

```tsx
const html = renderToStaticMarkup(<Confirm id="c" inline cancelHref="#" title="T" description="D" confirmLabel="Xoá" />);
expect(html).toContain('<a class="at-btn at-btn--secondary" href="#">Huỷ</a>');
expect(html).not.toContain("data-at-dialog-close");
```

Dùng cùng cách render mà các test khác trong file đang dùng.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm exec vitest run packages/react/test/components.test.tsx -t cancelHref`
Expected: FAIL, vì HTML vẫn chứa `data-at-dialog-close`.

- [ ] **Step 3: Thêm prop `cancelHref`** theo khối Interfaces.

- [ ] **Step 4: Run test to verify it passes**

Run: lệnh ở Step 2. Expected: PASS.

---

### Task 3: Khối "Trạng thái" không đóng mất, không nhảy trang

**Files:**
- Modify: `packages/css/src/components/confirm/examples/states.html`
- Modify: `packages/react/examples/confirm/states.tsx`
- Modify: `apps/docs/src/components/Demo.astro` (khối `<script>`)
- Test: `tests/docs.layout.spec.ts`

**Interfaces:**
- Consumes: `cancelHref` từ Task 2.

- [ ] **Step 1: Write the failing tests** trong `tests/docs.layout.spec.ts`

```ts
for (const [slug, label] of [["confirm", "Huỷ"], ["dialog", "Quay lại"], ["drawer", "Quay lại"]] as const) {
  test(`${slug}: the States example cannot be closed and does not jump`, async ({ page }) => {
    await page.goto(`/components/${slug}/`);
    const demo = page.locator("#states").locator("xpath=ancestor::section[1]").locator(".at-doc-demo");
    // If the section id differs, locate it by the example's title ("Trạng thái") in .at-doc-example__title.
    const url = page.url();
    await demo.getByText(label, { exact: true }).click();
    await expect(demo.locator("dialog[open]")).toBeVisible();
    expect(page.url()).toBe(url);
  });
}

test("confirm States example has no trigger button", async ({ page }) => {
  await page.goto("/components/confirm/");
  // same States demo locator as above
  await expect(statesDemo.locator("[data-at-dialog-open]")).toHaveCount(0);
});
```

Tìm khối States theo `.at-doc-example` có tiêu đề "Trạng thái". `id` của `<section>` sinh từ example id, xem `Demo.astro`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm build && pnpm exec playwright test tests/docs.layout.spec.ts --project light -g "States"`
Expected:
- confirm FAIL (hộp bị đóng, còn nút mở);
- dialog và drawer FAIL (URL bị thêm `#`).

- [ ] **Step 3: Sửa ví dụ Confirm**

- `states.html`: xoá dòng `<button … data-at-dialog-open="cf-2" …>`. Nút Huỷ thành `<a class="at-btn at-btn--secondary" href="#">Huỷ</a>`.
- `states.tsx`: bỏ `DialogTrigger`, render `<Confirm id="cf-2" inline cancelHref="#" … />`. Các prop khác giữ nguyên.

- [ ] **Step 4: Sửa `Demo.astro`**

Trong vòng `forEach` sẵn có, thêm lệnh lắng nghe `click` trên `demo`. Nếu `(e.target as Element).closest('a[href="#"]')` thì gọi `e.preventDefault()`. Mã hiển thị (`html`) không đổi.

- [ ] **Step 5: Run tests to verify they pass**

Run: lệnh ở Step 2. Expected: PASS.

- [ ] **Step 6: Toàn bộ kiểm tra**

Run: `pnpm check`

Expected: xanh. Nếu `tests/visual` (confirm) hoặc parity React–HTML báo khác chỉ vì khối States của Confirm mất nút trên:
- mở ảnh diff để xác nhận khác biệt đúng chỉ là chỗ đó;
- rồi chạy `pnpm exec playwright test tests/visual/components.spec.ts -g confirm --update-snapshots`;
- báo lại cho người dùng là đã cập nhật ảnh nào.

Khác biệt nào khác là lỗi, phải sửa.
