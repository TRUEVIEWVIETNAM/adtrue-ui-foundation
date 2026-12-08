# Kế hoạch triển khai bản 1.12.0: góp ý Transcoder 1.11.0 & hướng dẫn Topbar chuẩn

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bổ sung thu gọn / mở rộng sidebar trên desktop (`AppShell` + `SidebarToggle` + tooltip rail + nhớ trạng thái), ẩn breadcrumb topbar dưới 600px, chuẩn hoá mẫu menu tài khoản (`at-menu--end` + `TopbarAccount` + sửa ARIA avatar trang trí), và thêm hướng dẫn Topbar kèm cảnh báo `AT-TOPBAR-01` (`warn`).

**Architecture:** Tái sử dụng toàn bộ rule rail `@media (min-width: 768px)` của `app-shell.css` bằng selector `:not([data-collapsed="true"])` ở `>=1200px`; tooltip chế độ rail dùng `float()` từ `packages/js/src/overlay.ts` (`position: fixed`) để không bị `.at-sidebar { overflow-y: auto }` cắt. Trong React, giữ `topbar.tsx` và `sidebar.tsx` (gồm `SidebarToggle`) hoàn toàn Server-Component-safe và tách `TopbarAccount` sang file `"use client"` riêng (`topbar-account.tsx`), nối vào `tools/ai-gen` để xuất hiện dưới mục `topbar`.

**Tech Stack:** TypeScript, CSS Layers (`@layer`), `@floating-ui/dom` (`overlay.ts`), React 19 / Next.js App Router, Vitest, Playwright, Astro Starlight (`apps/docs`).

**Spec:** `docs/superpowers/specs/2026-12-08-transcoder-feedback-1.11-design.md`

## Global Constraints

- Bản minor `1.12.0`: không đổi tên hay xoá class, token, prop, rule ID hiện có.
- Tiền tố CSS `--at-` và class `at-`; đạt WCAG AA (4.5:1 chữ, 3:1 viền focus và đồ hoạ); không tải tài nguyên ngoài lúc chạy; icon lấy từ `@tabler/icons` biên dịch vào sprite và phải vượt `packages/icons/test/usage.test.ts`.
- Không phá ranh giới Server/Client của `topbar.tsx` và `sidebar.tsx` (`packages/react/test/boundaries.test.ts` và `apps/demo-next/test/build.test.ts`).
- Tên component, nhóm, màn hình trong docs giữ tiếng Anh; nội dung docs `/vi` tiếng Việt, bản gốc `/` và `ai/` tiếng Anh (`ai/` sinh bằng `pnpm ai`, không sửa tay).
- TDD: viết test trước, `pnpm check` phải xanh hoàn toàn trước khi báo xong.
- **Không tự `git commit` hay `git push` khi chưa được người dùng yêu cầu** (theo `AGENTS.md`).

## Review Focus

1. **Ưu tiên SSR `data-collapsed="false"` trước `localStorage="1"`:** khi server render sẵn `data-collapsed="false"` (từ cookie) nhưng `localStorage["at-sidebar-collapsed"]` đang là `"1"`, `shell.ts` phải giữ nguyên `false` để không nháy trang. *(Ghim test ở Task 3 & Task 7.)*
2. **Sidebar dài có `overflow-y: auto` ở chế độ rail:** khi hover/focus mục menu lúc sidebar đang cuộn ở chiều rộng `64px`, `.at-sidebar__tooltip` định vị `fixed` bằng `float(..., "right")` phải hiện trọn vẹn ngoài mép phải sidebar (`x >= 64`), không bị cắt. *(Ghim test ở Task 3 & Task 7.)*
3. **Submit `<form>` Đăng xuất bên trong `details.at-menu`:** bấm `<button class="at-menu__item" type="submit">` trong `<form>` bên trong menu tài khoản vẫn kích hoạt submit và điều hướng bàn phím (`ArrowDown`/`ArrowUp`) đi tới được nút đó. *(Ghim test ở Task 7.)*
4. **Topbar hợp lệ có thêm item mở rộng của dự án:** `AT-TOPBAR-01` không được cảnh báo oan khi `.at-topbar` chứa thêm `at-indicator`, `at-tooltip`, `at-badge`, `at-status`, `at-select`, `at-combobox`, `at-segmented`, `at-search`, `at-icon-btn` hay widget trạng thái có class hợp lệ; đồng thời vẫn cảnh báo đúng khi thiếu trái hoặc đặt `at-btn` / `<form>` / `<nav>` / `<h1>` / chữ trơn trực tiếp. *(Ghim test ở Task 5.)*
5. **Trang Server Component `/` trong `demo-next` vẫn 0 byte `@adtrue/js`:** sau khi thêm `TopbarAccount` (`"use client"`) và `SidebarToggle`, `apps/demo-next/test/build.test.ts`, `packages/react/test/parity-static.test.tsx`, và `tests/screens.parity.spec.ts` đều phải xanh 100%. *(Ghim test ở Task 4 & Task 7.)*

---

## Cấu trúc tệp thay đổi

- **Icons & Avatar ARIA (Task 1):**
  - Modify: `packages/icons/icons.json` (thêm `layout-sidebar-left-collapse`, `logout`)
  - Generated: `packages/icons/src/names.ts`, `packages/icons/dist/sprite.svg`
  - Modify: `packages/lint/src/icons.ts` (gỡ `logout` khỏi `REMOVED_ICONS`), `packages/lint/test/rules.test.ts` (đổi fixture icon bị gỡ 1.4 sang `moon`)
  - Modify: `packages/css/src/components/avatar/meta.ts`, `packages/react/src/components/avatar.tsx`, `packages/react/test/components.test.tsx`
- **CSS, Meta & HTML Examples (Task 2):**
  - Modify: `packages/css/src/components/app-shell/app-shell.css`, `packages/css/src/components/app-shell/meta.ts`, `packages/css/src/components/app-shell/examples/{basic,states,longtext}.html`
  - Modify: `packages/css/src/components/sidebar/sidebar.css`, `packages/css/src/components/sidebar/meta.ts`, `packages/css/src/components/sidebar/examples/{basic,states,longtext}.html`
  - Modify: `packages/css/src/components/topbar/topbar.css`, `packages/css/src/components/topbar/meta.ts`
  - Create: `packages/css/src/components/topbar/examples/account.html`
  - Modify: `packages/css/src/components/dropdown-menu/dropdown-menu.css`
- **JS Behavior (Task 3):**
  - Modify: `packages/js/src/behaviors/shell.ts`
  - Create: `packages/js/test/shell.test.ts`
- **React Components & Examples (Task 4):**
  - Modify: `packages/react/src/components/app-shell.tsx`, `packages/react/src/components/sidebar.tsx`, `packages/react/src/index.ts`
  - Create: `packages/react/src/components/topbar-account.tsx`
  - Modify: `packages/react/examples/_shared/layout.tsx`
  - Create: `packages/react/examples/topbar/account.tsx`
  - Modify: `packages/react/test/components.test.tsx`
- **Lint Rule `AT-TOPBAR-01` (Task 5):**
  - Modify: `packages/lint/src/rules.ts`, `packages/lint/src/components.ts`, `packages/lint/test/rules.test.ts`
- **Guides, AI Gen, Consumer Templates & Demo Screens (Task 6):**
  - Modify: `tools/ai-gen/src/react-props.ts`, `tools/ai-gen/src/generate.ts`, `tools/ai-gen/test/react.test.ts`
  - Modify: `guides/ui-patterns/navigation/{en.md,vi.md,meta.ts}`
  - Create: `guides/ui-patterns/navigation/examples/{topbar-account.html,topbar-bare-logout.html}`
  - Modify: `tools/ai-gen/templates/consumer/{AGENTS.md,SKILL.md}`
  - Modify: 13 trang có shell trong `apps/demo-html/screens/*.html` và `apps/demo-next/app/screens/_ui/shell.tsx`
  - Modify: `CHANGELOG.md`
  - Generated: `ai/**` (chạy `pnpm ai`) và `apps/docs` MDX (qua `pnpm --filter docs build`)
- **Playwright Browser Tests & Full Verification (Task 7):**
  - Modify: `packages/css/test/browser/layout.spec.ts`

---

### Task 1: Thêm icon (`layout-sidebar-left-collapse`, `logout`) và sửa ARIA của Avatar trang trí

**Files:**
- Modify: `packages/icons/icons.json`
- Modify: `packages/lint/src/icons.ts:22-24`
- Modify: `packages/lint/test/rules.test.ts:180-187`
- Modify: `packages/css/src/components/avatar/meta.ts:44-59`
- Modify: `packages/react/src/components/avatar.tsx:14-28`
- Test: `packages/lint/test/rules.test.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes: `@tabler/icons/outline/{layout-sidebar-left-collapse,logout}.svg`
- Produces:
  - Icon names `"layout-sidebar-left-collapse"` và `"logout"` trong `@adtrue/icons` (`IconName`, `dist/sprite.svg`, `ICON_NAMES`).
  - `Avatar` khi nhận `aria-hidden="true"` hoặc `aria-hidden={true}` render `<span className="at-avatar …" aria-hidden="true">` không có `role="img"`.
  - `.at-avatar:not(:has(img)):not([aria-hidden="true"])` trong `avatar/meta.ts`.

- [ ] **Step 1: Viết test thất bại cho `logout` không còn báo `AT-ICON-01`, `moon` vẫn báo icon bị gỡ 1.4, avatar `aria-hidden="true"` không báo `AT-ARIA-01`, và `Avatar` React bỏ `role="img"` khi `aria-hidden`**

Trong `packages/lint/test/rules.test.ts`, cập nhật test dòng 181 dùng `#at-icon-moon` thay `#at-icon-logout`, và thêm test:
```ts
it("logout and layout-sidebar-left-collapse are in the sprite", () => {
  expect(scanFile("x.html", '<svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-logout"/></svg>')).toEqual([]);
  expect(scanFile("x.html", '<svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-layout-sidebar-left-collapse"/></svg>')).toEqual([]);
});

it("decorative initials avatar with aria-hidden does not trigger AT-ARIA-01", () => {
  expect(scanFile("x.html", '<span class="at-avatar at-avatar--sm" aria-hidden="true">DK</span>')).toEqual([]);
  expect(ids("x.html", '<span class="at-avatar at-avatar--sm">DK</span>')).toContain("AT-ARIA-01");
});
```

Trong `packages/react/test/components.test.tsx`, thêm test:
```tsx
it("Avatar omits role=img when aria-hidden is true", () => {
  const html = renderToStaticMarkup(<Avatar size="sm" aria-hidden="true">DK</Avatar>);
  expect(html).toContain('aria-hidden="true"');
  expect(html).not.toContain('role="img"');
  expect(renderToStaticMarkup(<Avatar size="sm" name="Duy Khánh">DK</Avatar>)).toContain('role="img"');
});
```

- [ ] **Step 2: Chạy test xác nhận thất bại**

Run: `pnpm exec vitest run packages/lint/test/rules.test.ts packages/react/test/components.test.tsx`
Expected: FAIL ở 3 assertion mới (`AT-ICON-01` cho `logout`/`layout-sidebar-left-collapse`, `AT-ARIA-01` cho avatar `aria-hidden="true"`, và `Avatar` vẫn có `role="img"`).

- [ ] **Step 3: Thêm 2 icon và build `@adtrue/icons`, sửa `REMOVED_ICONS`, `avatar/meta.ts` và `avatar.tsx`**

1. Trong `packages/icons/icons.json`, thêm `"layout-sidebar-left-collapse"` và `"logout"`. Chạy `pnpm --filter @adtrue/icons build` để sinh lại `src/names.ts` và `dist/sprite.svg`.
2. Trong `packages/lint/src/icons.ts`, xoá `"logout"` khỏi `REMOVED_ICONS`.
3. Trong `packages/css/src/components/avatar/meta.ts`, đổi selector ARIA thành `.at-avatar:not(:has(img)):not([aria-hidden="true"])`.
4. Trong `packages/react/src/components/avatar.tsx`, tính `const hidden = rest["aria-hidden"] === true || rest["aria-hidden"] === "true";` và đặt `role={hidden ? undefined : "img"}`.

- [ ] **Step 4: Chạy test xác nhận qua**

Run: `pnpm exec vitest run packages/lint/test/rules.test.ts packages/react/test/components.test.tsx`
Expected: PASS. *(Ghi chú: `packages/icons/test/usage.test.ts` sẽ xanh sau Task 2 & Task 4 khi các ví dụ sử dụng cả 2 icon mới.)*

---

### Task 2: CSS, Meta và HTML Examples cho Sidebar collapse, Topbar `<600px` và Menu tài khoản

**Files:**
- Modify: `packages/css/src/components/app-shell/app-shell.css:178-198`
- Modify: `packages/css/src/components/app-shell/meta.ts`
- Modify: `packages/css/src/components/app-shell/examples/{basic,states,longtext}.html`
- Modify: `packages/css/src/components/sidebar/sidebar.css`
- Modify: `packages/css/src/components/sidebar/meta.ts`
- Modify: `packages/css/src/components/sidebar/examples/{basic,states,longtext}.html`
- Modify: `packages/css/src/components/topbar/topbar.css:97-107`
- Modify: `packages/css/src/components/topbar/meta.ts`
- Create: `packages/css/src/components/topbar/examples/account.html`
- Modify: `packages/css/src/components/dropdown-menu/dropdown-menu.css`
- Test: `packages/css/test/` (registry & build tests)

**Interfaces:**
- Consumes: `at-icon-layout-sidebar-left-collapse`, `at-icon-logout` từ Task 1.
- Produces:
  - State `data-collapsed="true" | "false"` trên `.at-shell` (tái dùng rule rail ở `>=1200px`).
  - Elements `at-sidebar__toggle` (ARIA `aria-label` bắt buộc) và `at-sidebar__tooltip` (fixed, hiển thị khi có `[data-at-placed]`).
  - Rule ẩn `.at-topbar__crumb` ở `@media (max-width: 599px)`.
  - Rule `.at-menu__content > form { margin: 0; }`.
  - Ví dụ mới `topbar/examples/account.html` (đăng ký trong `topbar/meta.ts`).

- [ ] **Step 1: Viết test registry kiểm tra elements, states, ARIA và ví dụ mới**

Thêm test trong `packages/css/test/` (tạo `packages/css/test/shell-topbar.test.ts` hoặc bổ sung vào file registry test hiện có):
```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allClasses, components } from "../src/registry";

describe("1.12 shell, sidebar and topbar metadata & styles", () => {
  const classes = allClasses(components);
  it("registers sidebar toggle and tooltip elements and app-shell collapsed state", () => {
    expect(classes.has("at-sidebar__toggle")).toBe(true);
    expect(classes.has("at-sidebar__tooltip")).toBe(true);
    const shell = components.find((c) => c.name === "app-shell")!;
    expect(shell.states.some((s) => s.attr === "data-collapsed")).toBe(true);
    const sidebar = components.find((c) => c.name === "sidebar")!;
    expect(sidebar.aria.some((a) => a.selector.includes(".at-sidebar__toggle") && a.requires.includes("aria-label"))).toBe(true);
  });

  it("registers topbar mistakes and account example", () => {
    const topbar = components.find((c) => c.name === "topbar")!;
    expect(topbar.mistakes.length).toBeGreaterThanOrEqual(2);
    expect(topbar.examples.some((e) => e.file === "account.html")).toBe(true);
  });

  it("reuses rail rules at >=1200px via :not([data-collapsed=\"true\"]) and hides crumb under 600px", () => {
    const shellCss = readFileSync("packages/css/src/components/app-shell/app-shell.css", "utf8");
    expect(shellCss).toContain('.at-shell:not([data-collapsed="true"])');
    const topbarCss = readFileSync("packages/css/src/components/topbar/topbar.css", "utf8");
    expect(topbarCss).toMatch(/@media \(max-width: 599px\)[\s\S]*\.at-topbar__crumb\s*\{\s*display:\s*none;/);
    const menuCss = readFileSync("packages/css/src/components/dropdown-menu/dropdown-menu.css", "utf8");
    expect(menuCss).toMatch(/\.at-menu__content\s*>\s*form\s*\{\s*margin:\s*0;/);
  });
});
```

- [ ] **Step 2: Chạy test xác nhận thất bại**

Run: `pnpm exec vitest run packages/css/test/shell-topbar.test.ts`
Expected: FAIL.

- [ ] **Step 3: Cập nhật CSS, meta và HTML examples**

1. `packages/css/src/components/app-shell/app-shell.css`: trong `@media (min-width: 1200px)`, đổi 4 selector mở rộng từ `.at-shell` sang `.at-shell:not([data-collapsed="true"])`. Bổ sung rule để `.at-shell[data-collapsed="true"] .at-sidebar__toggle` căn giữa (`justify-content: center`) và `.at-shell[data-collapsed="true"] .at-sidebar__toggle .at-icon { transform: scaleX(-1); }`.
2. `packages/css/src/components/sidebar/sidebar.css`:
   - Thêm `.at-sidebar__toggle`: ẩn mặc định (`display: none`), `@media (min-width: 1200px) { .at-sidebar__toggle { display: flex; } }`; styling tương đương `.at-sidebar__item` (full width `width: 100%`, `align-items: center`, `gap: var(--at-space-3)`, `min-height: 36px`, `padding: var(--at-space-2) var(--at-space-3)`, `border: 0`, `border-radius: var(--at-radius-md)`, `background-color: transparent`, `color: inherit`, `font: inherit`, `font-weight: var(--at-font-weight-medium)`, `text-align: left`, `cursor: pointer`, hover & `:focus-visible` dùng `var(--at-color-sidebar-focus-ring)`). Thêm `.at-sidebar__toggle .at-icon` transition nhẹ (tắt khi `prefers-reduced-motion: reduce`).
   - Thêm `.at-sidebar__tooltip`: `position: fixed`, `z-index: var(--at-z-toast)`, `width: max-content`, `max-width: 240px`, `margin: 0`, `padding: var(--at-space-1) var(--at-space-2)`, `border-radius: var(--at-radius-sm)`, `background-color: var(--at-color-text)`, `color: var(--at-color-surface)`, `font-family: var(--at-font-sans)`, `font-size: var(--at-font-size-xs)`, `font-weight: var(--at-font-weight-medium)`, `line-height: var(--at-line-height-xs)`, `box-shadow: var(--at-shadow-md)`, `pointer-events: none`, và `.at-sidebar__tooltip:not([data-at-placed]) { opacity: 0; }`.
3. `packages/css/src/components/topbar/topbar.css`: thêm `.at-topbar__crumb { display: none; }` trong `@media (max-width: 599px)`.
4. `packages/css/src/components/dropdown-menu/dropdown-menu.css`: thêm `.at-menu__content > form { margin: 0; }`.
5. `packages/css/src/components/app-shell/meta.ts`: thêm `data-collapsed` (`"true" | "false"`) vào `states`, ghi rõ `data-at-persist` và cách server render từ cookie để tránh nháy trang vào `noJs` / `a11y`.
6. `packages/css/src/components/sidebar/meta.ts`: thêm `"toggle"` và `"tooltip"` vào `elements`; thêm ARIA rule cho `.at-sidebar__toggle` yêu cầu `aria-label`.
7. `packages/css/src/components/topbar/meta.ts`: thêm `mistakes` (bỏ trống bên trái; đặt email/Đăng xuất trực tiếp lên topbar; đặt nút CTA của trang lên topbar) và đăng ký ví dụ `{ id: "account", title: { vi: "Menu tài khoản", en: "Account menu" }, file: "account.html" }`.
8. Tạo `packages/css/src/components/topbar/examples/account.html` với mẫu chuẩn (menu + crumb + spacer + search + AI action + `details.at-menu.at-menu--end` có avatar `aria-hidden="true"`, `.at-menu__label` tên/email, `.at-menu__separator`, link tài khoản và `<form method="post" action="/logout">` với icon `logout`).
9. Thêm `<button class="at-sidebar__toggle" type="button" aria-controls="at-nav" aria-expanded="true" aria-label="Thu gọn menu" data-at-label-collapse="Thu gọn menu" data-at-label-expand="Mở rộng menu" data-at-js-only hidden>…</button>` vào cuối `.at-sidebar__footer` trong `app-shell/examples/{basic,states,longtext}.html` và `sidebar/examples/{basic,states,longtext}.html` (giữ khớp `aria-controls` với `id` của `<aside class="at-sidebar">` trong từng file).

- [ ] **Step 4: Build `@adtrue/css` và chạy test xác nhận qua**

Run: `pnpm --filter @adtrue/css build && pnpm exec vitest run packages/css/test/`
Expected: PASS toàn bộ unit test của `@adtrue/css`.

---

### Task 3: Behavior JS `shell.ts` (thu gọn / mở rộng, `localStorage` + SSR, rail tooltip bằng `float()`)

**Files:**
- Modify: `packages/js/src/behaviors/shell.ts`
- Create: `packages/js/test/shell.test.ts`

**Interfaces:**
- Consumes: `controllers`, `emit`, `generated` từ `packages/js/src/core.ts`; `float` từ `packages/js/src/overlay.ts`; markup `.at-sidebar__toggle`, `.at-sidebar__item`, `.at-sidebar__label`, `data-collapsed`, `data-at-persist` từ Task 2.
- Produces:
  - Controller trên `[data-at-shell]`: `{ setOpen(open: boolean): void; setValue(collapsed: unknown): void }`.
  - Event `at:change` trên `[data-at-shell]` với `detail: { value: boolean }` khi người dùng bấm toggle.
  - Phần tử nổi `<div class="at-sidebar__tooltip" role="tooltip" hidden data-at-generated>` được dọn sạch khi `destroy()`.

- [ ] **Step 1: Viết unit test thất bại trong `packages/js/test/shell.test.ts`**

Viết test (dùng JSDOM/happy-dom giống `packages/js/test/core.test.ts`) kiểm tra:
1. Nút `.at-sidebar__toggle` có `hidden data-at-js-only` được gỡ `hidden` khi `init()`.
2. Bấm `.at-sidebar__toggle` đặt `data-collapsed="true"`, `aria-expanded="false"`, `aria-label="Mở rộng menu"`, ghi `localStorage.getItem("at-sidebar-collapsed") === "1"`, và bắn `at:change` với `detail.value === true`; bấm lần nữa quay về `"false"`, `aria-expanded="true"`, `aria-label="Thu gọn menu"`, `localStorage === "0"`, `detail.value === false`.
3. Khởi tạo không có `data-collapsed` sẵn trên DOM -> đọc từ `localStorage` (`"1"` -> `data-collapsed="true"`).
4. **Review Focus #1 (SSR priority):** DOM có sẵn `data-collapsed="false"` trong khi `localStorage["at-sidebar-collapsed"] === "1"` -> `init()` giữ nguyên `data-collapsed="false"` (không ghi đè).
5. `data-at-persist="false"` không đọc/ghi `localStorage`; `data-at-persist="custom-key"` dùng `"custom-key"`.
6. `setValue(shell, true)` đổi `data-collapsed="true"` và đồng bộ `aria-expanded`/`aria-label` mà **không** bắn `at:change`.
7. Custom labels qua `data-at-label-collapse` / `data-at-label-expand` được dùng cho `aria-label`.
8. `destroy(shell)` gỡ listener và xoá phần tử `.at-sidebar__tooltip` (`data-at-generated`).
9. Rail tooltip: khi `sidebar.getBoundingClientRect().width` là `64` (rail), `focusin` lên `.at-sidebar__item` hiện `.at-sidebar__tooltip` với nội dung bằng `.at-sidebar__label`; `focusin` lên `.at-sidebar__toggle` hiện `aria-label` (`"Mở rộng menu"`); `Escape` hoặc `focusout` ẩn tooltip; khi width là `240` (mở rộng), không hiện tooltip.

- [ ] **Step 2: Chạy test xác nhận thất bại**

Run: `pnpm exec vitest run packages/js/test/shell.test.ts`
Expected: FAIL.

- [ ] **Step 3: Cài đặt logic thu gọn, persistence và rail tooltip trong `packages/js/src/behaviors/shell.ts`**

Giữ nguyên toàn bộ logic mobile drawer (`menu`, `onMenu`, `onClose`, `onKey`, `setOpen`). Bổ sung:
- Helper `storageGet` / `storageSet` bọc `try/catch` an toàn khi `localStorage` bị chặn.
- Xác định key persist: đọc `el.getAttribute("data-at-persist")`; nếu `"false"` -> `null`; nếu chuỗi khác rỗng -> chuỗi đó; mặc định `"at-sidebar-collapsed"`.
- Hàm `setCollapsed(collapsed: boolean, opts?: { quiet?: boolean; persist?: boolean })`:
  - So sánh với trạng thái hiện tại, cập nhật `el.setAttribute("data-collapsed", String(collapsed))`.
  - Đồng bộ trên `toggle` (nếu có): `aria-expanded` = `String(!collapsed)`, `aria-label` = `collapsed ? expandLabel : collapseLabel`.
  - Nếu `opts?.persist && persistKey` -> ghi `"1"` / `"0"`.
  - Nếu đổi trạng thái và `!opts?.quiet` -> `emit(el, "at:change", { value: collapsed })`.
- Khi `attach()`:
  - Nếu có `toggle`: gỡ `hidden`.
  - Nếu `el.hasAttribute("data-collapsed")` -> dùng giá trị sẵn có (`=== "true"`), chỉ đồng bộ ARIA trên `toggle`. Ngược lại nếu `persistKey` và `storageGet(persistKey) === "1"` -> `setCollapsed(true, { quiet: true, persist: false })`; nếu không -> đồng bộ ARIA trạng thái mở (`false`).
  - Đăng ký `controllers.set(el, { setOpen: ..., setValue: (v) => setCollapsed(Boolean(v), { quiet: true, persist: false }) })`.
- Rail tooltip (hoạt động kể cả khi không có `.at-sidebar__toggle`, để tablet `768–1199px` luôn có tooltip):
  - Tạo 1 `div.at-sidebar__tooltip` với `role="tooltip"`, `hidden = true`, đánh dấu `generated(tip)`, append vào `el`.
  - Kiểm tra rail: `isRail()` trả về `true` khi `sidebar.getBoundingClientRect().width > 0 && sidebar.getBoundingClientRect().width <= 80`.
  - Lắng nghe `pointerover` / `pointerout` (hoặc `mouseover` / `mouseout`), `focusin` / `focusout`, `click` trên `sidebar` và `Escape` trên `document` cho target `.closest(".at-sidebar__item, .at-sidebar__toggle")`:
    - Text lấy từ `target.matches(".at-sidebar__toggle") ? (target.getAttribute("aria-label") || labelText) : labelText`.
    - Gọi `stopFloat = float(target, tip, "right")`, gỡ `hidden`; khi ẩn gọi `stopFloat?.()`, đặt `tip.hidden = true`, `tip.removeAttribute("style")`.
    - Hover dùng trễ `150ms` (hủy timer khi rời); `focusin` hiện ngay lập tức.
  - Cleanup trong `return () => { ... }` dọn timer, `stopFloat?.()`, `tip.remove()`, và toàn bộ listeners.

- [ ] **Step 4: Build `@adtrue/js` và chạy test xác nhận qua**

Run: `pnpm --filter @adtrue/js build && pnpm exec vitest run packages/js/test/shell.test.ts packages/js/test/core.test.ts`
Expected: PASS.

---

### Task 4: React (`AppShell` collapsed props, `SidebarToggle`, `TopbarAccount`) và React Examples

**Files:**
- Modify: `packages/react/src/components/app-shell.tsx`
- Modify: `packages/react/src/components/sidebar.tsx`
- Create: `packages/react/src/components/topbar-account.tsx`
- Modify: `packages/react/src/index.ts`
- Modify: `packages/react/examples/_shared/layout.tsx`
- Create: `packages/react/examples/topbar/account.tsx`
- Modify: `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes: `useBehaviorNode`, `useControlledOpen`, `useControlledValue` từ `packages/react/src/utils/use-behavior.ts`; `Avatar` từ `packages/react/src/components/avatar.tsx`; `Icon` từ `@adtrue/icons`.
- Produces:
  - `AppShellProps`: bổ sung `collapsed?: boolean`, `defaultCollapsed?: boolean`, `onCollapsedChange?: (collapsed: boolean) => void`, `persist?: boolean | string`.
  - `SidebarToggle(props: SidebarToggleProps)` trong `sidebar.tsx` (Server-Component-safe): `controls?: string` (`"at-nav"`), `collapseLabel?: string` (`"Thu gọn menu"`), `expandLabel?: string` (`"Mở rộng menu"`), `children?: ReactNode` (`"Thu gọn"`).
  - `TopbarAccount(props: TopbarAccountProps)` trong `topbar-account.tsx` (`"use client"`): `label?: string` (`"Tài khoản"`), `name?: string`, `email?: string`, `initials?: string`, `src?: string`, `open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean) => void`, `children?: ReactNode`.

- [ ] **Step 1: Viết test thất bại trong `packages/react/test/components.test.tsx`**

Thêm các test:
1. `AppShell` với `defaultCollapsed` render `data-collapsed="true"`, với `collapsed={false}` render `data-collapsed="false"`, không truyền gì thì không có `data-collapsed`; `persist={false}` render `data-at-persist="false"`, `persist="my-nav"` render `data-at-persist="my-nav"`.
2. `SidebarToggle` render `<button class="at-sidebar__toggle" type="button" aria-controls="at-nav" aria-expanded="true" aria-label="Thu gọn menu" data-at-label-collapse="Thu gọn menu" data-at-label-expand="Mở rộng menu" data-at-js-only="" hidden="">` chứa icon `at-icon-layout-sidebar-left-collapse` và `<span class="at-sidebar__label">Thu gọn</span>`.
3. `TopbarAccount`:
   - Khi có `initials="DK"`, `name="Duy Khánh"`, `email="khanh.bui@attvietnam.vn"` và `children` -> render `details.at-menu.at-menu--end[data-at-menu]`, `summary.at-menu__trigger.at-topbar__action[aria-haspopup="menu"][aria-label="Tài khoản"]`, `<span class="at-avatar at-avatar--sm" aria-hidden="true">DK</span>` (không `role="img"`), `<p class="at-menu__label">Duy Khánh<br/>khanh.bui@attvietnam.vn</p>`, tự chèn `<hr class="at-menu__separator"/>` trước `children`.
   - Khi không có `initials` và không có `src` -> fallback icon `at-icon-user`.
   - Khi chỉ có `children` (không có `name`/`email`) -> không render `.at-menu__label` và không render `<hr class="at-menu__separator"/>`.

- [ ] **Step 2: Chạy test xác nhận thất bại**

Run: `pnpm exec vitest run packages/react/test/components.test.tsx`
Expected: FAIL (`SidebarToggle` / `TopbarAccount` chưa tồn tại, `AppShell` chưa có props mới).

- [ ] **Step 3: Cài đặt `AppShell`, `SidebarToggle`, `TopbarAccount`, export và React examples**

1. `packages/react/src/components/app-shell.tsx`: đổi `useBehavior` sang `useBehaviorNode({ onOpenChange, onChange: (v) => onCollapsedChange?.(Boolean(v)) })` + `useControlledValue(node, collapsed, rev)`. Tính `const initCollapsed = collapsed ?? defaultCollapsed;` -> `data-collapsed={initCollapsed === undefined ? undefined : String(initCollapsed)}`, `data-at-persist={persist === false ? "false" : typeof persist === "string" ? persist : undefined}`.
2. `packages/react/src/components/sidebar.tsx`: thêm `SidebarToggleProps` và `SidebarToggle` (không thêm `"use client"`, giữ Server-Component-safe).
3. Tạo `packages/react/src/components/topbar-account.tsx` bắt đầu bằng `"use client";`: dùng `useBehaviorNode({ onOpenChange })` + `useControlledOpen(node, open, rev)`; cài đặt đúng cấu trúc `details.at-menu.at-menu--end` theo spec.
4. `packages/react/src/index.ts`: thêm `export * from "./components/topbar-account";`.
5. `packages/react/examples/_shared/layout.tsx`: thêm `<SidebarToggle controls={id} />` vào cuối `<SidebarFooter>` trong `DemoSidebar` (khớp 1:1 với HTML examples ở Task 2).
6. Tạo `packages/react/examples/topbar/account.tsx` khớp 1:1 với `packages/css/src/components/topbar/examples/account.html` (dùng `Topbar`, `TopbarMenu`, `TopbarCrumb`, `TopbarTitle`, `TopbarSep`, `TopbarCurrent`, `TopbarSpacer`, `TopbarSearch`, `TopbarAction`, `TopbarAccount`, `MenuItem`).

- [ ] **Step 4: Build `@adtrue/react` và chạy test React + Icon usage**

Run: `pnpm --filter @adtrue/react build && pnpm exec vitest run packages/react/test/ packages/icons/test/usage.test.ts`
Expected: PASS tất cả test bao gồm `boundaries.test.ts`, `parity-static.test.tsx`, `components.test.tsx`, và `packages/icons/test/usage.test.ts` (vì cả `layout-sidebar-left-collapse` và `logout` đã được sử dụng!).

---

### Task 5: Luật lint `AT-TOPBAR-01` (`warn`, chiến lược blocklist) trong `@adtrue/lint`

**Files:**
- Modify: `packages/lint/src/rules.ts`
- Modify: `packages/lint/src/components.ts:4-10, 90-95, 133-146`
- Modify: `packages/lint/test/rules.test.ts`

**Interfaces:**
- Consumes: `checkStructure` trong `packages/lint/src/components.ts`, `rules` / `ruleById` trong `packages/lint/src/rules.ts`.
- Produces:
  - Rule `AT-TOPBAR-01` (`level: "warn"`, `category: "style"`) tự động đưa vào `ai/rules.md` khi chạy `pnpm ai`.
  - Hàm `checkTopbar(document, text, pos, out)` chạy trên mọi `.at-topbar` ở cả partial lẫn full HTML.

- [ ] **Step 1: Viết test thất bại cho `AT-TOPBAR-01` trong `packages/lint/test/rules.test.ts`**

Thêm `describe("AT-TOPBAR-01: topbar anatomy (warn)", ...)`:
1. Topbar chuẩn (`at-topbar__menu` + `at-topbar__title` hoặc `at-topbar__crumb` + `at-topbar__spacer` + `at-topbar__search` + `at-topbar__action` + `details.at-menu.at-menu--end`) -> 0 finding.
2. **Review Focus #4 (item mở rộng hợp lệ):** topbar có thêm `at-indicator` (bọc `at-topbar__action`), `at-tooltip`, `at-badge`, `at-status`, `at-select`, `at-combobox`, `at-segmented`, `<form class="at-search">`, `at-icon-btn`, và `details.at-popover` -> 0 finding.
3. Topbar bỏ trống bên trái (chỉ có spacer + action) -> báo `AT-TOPBAR-01` mức `warn`.
4. Topbar giống ảnh phản hồi (bên trái trống, bên phải có `<span>khanh.bui@attvietnam.vn</span>` và `<form action="/logout"><button class="at-btn">Đăng xuất</button></form>` hoặc `<a href="/logout">Đăng xuất</a>`) -> báo `AT-TOPBAR-01` mức `warn`.
5. Topbar chứa trực tiếp `<button class="at-btn at-btn--filled">Thêm mới</button>`, `<nav>`, hoặc `<h1>Màn hình</h1>` -> báo `AT-TOPBAR-01` mức `warn`.
6. Kiểm tra `rule.level === "warn"` và ví dụ `bad`/`good` của `AT-TOPBAR-01` tự qua test kiểm chứng mọi rule trong `rules.test.ts`.

- [ ] **Step 2: Chạy test xác nhận thất bại**

Run: `pnpm exec vitest run packages/lint/test/rules.test.ts`
Expected: FAIL (`AT-TOPBAR-01` chưa tồn tại).

- [ ] **Step 3: Cài đặt `AT-TOPBAR-01` trong `rules.ts` và `checkTopbar` trong `components.ts`**

1. Trong `packages/lint/src/rules.ts`, đăng ký `AT-TOPBAR-01` (`level: "warn"`, `category: "style"`) kèm `statement`, `rationale`, `bad` (topbar trái trống + email trơn + nút Đăng xuất), `good` (topbar có `at-topbar__title` + `at-topbar__spacer` + `details.at-menu.at-menu--end` với avatar), `fix`, `exampleFile: "x.html"`, và thêm vào `ruleById`.
2. Trong `packages/lint/src/components.ts`:
   - Mở rộng `ComponentFinding["ruleId"]` thêm `"AT-TOPBAR-01"`.
   - Gọi `checkTopbar(document, text, pos, out)` trong `checkStructure` ngay sau `checkActions`.
   - Logic `checkTopbar`:
     - Duyệt `document.querySelectorAll(".at-topbar")`; bỏ qua nếu `TEMPLATE.test(rawTag(text, pos(bar)))`.
     - Nếu `!bar.querySelector(".at-topbar__title, .at-topbar__crumb")` -> push `AT-TOPBAR-01` cảnh báo thiếu ngữ cảnh bên trái (`at-topbar__title` hoặc `at-topbar__crumb`).
     - Duyệt `bar.children` (bỏ qua `SCRIPT`, `STYLE`, `[hidden]`, và thẻ có `TEMPLATE.test(rawTag(text, pos(child)))`):
       - Nếu `child.classList.contains("at-btn") && !child.matches(".at-menu__trigger, .at-popover__trigger")` -> push `AT-TOPBAR-01` (nút hành động trang đặt ở `at-page-header__actions`, không đặt trực tiếp trên topbar).
       - Nếu `child.tagName === "FORM" && !child.classList.contains("at-search")` -> push `AT-TOPBAR-01` (form như Đăng xuất đặt trong menu tài khoản `at-menu--end`).
       - Nếu `child.tagName === "NAV"` hoặc `/^H[1-6]$/.test(child.tagName)` -> push `AT-TOPBAR-01` (điều hướng chính ở sidebar, tiêu đề trang ở `at-page-header`).
       - Nếu `/^(A|BUTTON|SPAN|P)$/.test(child.tagName)` và không có class nào bắt đầu bằng `at-` -> push `AT-TOPBAR-01` (không đặt chữ/email/link trơn trực tiếp lên topbar; đưa tài khoản và Đăng xuất vào `at-menu--end`).

- [ ] **Step 4: Build `@adtrue/lint` và chạy test xác nhận qua**

Run: `pnpm --filter @adtrue/lint build && pnpm exec vitest run packages/lint/test/`
Expected: PASS toàn bộ test của `@adtrue/lint`.

---

### Task 6: Hướng dẫn Topbar cho bên apply (`guides/`, `ai-gen`, `ai/consumer`) và Demo screens (`demo-html` + `demo-next`)

**Files:**
- Modify: `tools/ai-gen/src/react-props.ts`, `tools/ai-gen/src/generate.ts`, `tools/ai-gen/test/react.test.ts`
- Modify: `guides/ui-patterns/navigation/{en.md,vi.md,meta.ts}`
- Create: `guides/ui-patterns/navigation/examples/{topbar-account.html,topbar-bare-logout.html}`
- Modify: `tools/ai-gen/templates/consumer/{AGENTS.md,SKILL.md}`
- Modify: 13 trang có shell trong `apps/demo-html/screens/*.html` (`dashboard`, `list`, `detail`, `form`, `settings`, `report`, `media`, `empty`, `error-403`, `error-404`, `error-500`, `assistant`, `assistant-panel`)
- Modify: `apps/demo-next/app/screens/_ui/shell.tsx`
- Modify: `CHANGELOG.md`
- Generated: `ai/**` (bằng `pnpm ai`)

**Interfaces:**
- Consumes: `TopbarAccount` từ Task 4; `SidebarToggle` từ Task 4; `AT-TOPBAR-01` từ Task 5.
- Produces:
  - `ai/components/topbar.md` và `ai/components.json` hiển thị cả `Topbar*` lẫn `TopbarAccount` (kèm props của `TopbarAccount`).
  - `guides/ui-patterns/navigation` có mục Topbar anatomy (EN + VI) với 2 ví dụ DO/DON'T vượt `tools/guides/test/`.
  - `apps/demo-html/screens/*.html` và `apps/demo-next/app/screens/_ui/shell.tsx` đồng bộ 1:1 với menu tài khoản mới và `SidebarToggle`.

- [ ] **Step 1: Viết test thất bại trong `tools/ai-gen/test/react.test.ts`**

Thêm test xác nhận `readReactApi` / `generate` đưa `TopbarAccount` vào danh sách component React của `topbar` (cả trong `ai/components/topbar.md` lẫn `ai/components.json`) trong khi `topbar.client` vẫn là `false` (hoặc ghi rõ `TopbarAccount` là client companion) và không làm gãy `InputAction` bên cạnh `Input`.

- [ ] **Step 2: Chạy test xác nhận thất bại**

Run: `pnpm exec vitest run tools/ai-gen/test/react.test.ts`
Expected: FAIL (`TopbarAccount` chưa xuất hiện trong `topbar`).

- [ ] **Step 3: Cập nhật `tools/ai-gen`, `guides/ui-patterns/navigation`, `consumer` templates, demo screens và `CHANGELOG.md`**

1. `tools/ai-gen/src/react-props.ts` & `tools/ai-gen/src/generate.ts`: thêm ánh xạ companion file (ví dụ `COMPANIONS: Record<string, string[]> = { topbar: ["topbar-account"], input: ["input-action"] }`): gộp tên component vào `components` của `topbar` (và bổ sung tiểu mục `### Props of \`TopbarAccount\` (client component)` trong `reactSection` khi có companion có props, giữ `topbar.client === false` để không hiểu nhầm toàn bộ `topbar` là client).
2. `guides/ui-patterns/navigation/`:
   - Tạo `examples/topbar-account.html` (DO: topbar có `at-topbar__menu`, `at-topbar__crumb`, `at-topbar__spacer`, `at-topbar__search`, `at-topbar__action`, và menu tài khoản `details.at-menu.at-menu--end` có tên/email + `<form method="post" action="/logout">` + icon `logout`).
   - Tạo `examples/topbar-bare-logout.html` (DON'T: topbar trái trống, phải trải thẳng `<span>khanh.bui@attvietnam.vn</span>` và `<form method="post" action="/logout"><button class="at-btn" type="submit">Đăng xuất</button></form>`).
   - Cập nhật `meta.ts`: đăng ký 2 ví dụ trên (`topbar-bare-logout` có `breaks: ["AT-TOPBAR-01"]`).
   - Cập nhật `en.md` và `vi.md`: bổ sung phần **Topbar anatomy** (trái / giữa / phải; liệt kê rõ các phần tử mở rộng hợp lệ như `at-indicator`, `at-tooltip`, `at-badge`, `at-status`, `at-select`, `at-search`, `at-popover`; cấm để trống trái, cấm trải email/Đăng xuất/CTA/menu ngang trực tiếp lên topbar), chèn 2 marker ví dụ mới, và bổ sung phần thu gọn sidebar trên desktop + lưu cookie SSR.
3. `tools/ai-gen/templates/consumer/AGENTS.md` và `SKILL.md`: bổ sung hướng dẫn ngắn xử lý cả các cảnh báo bố cục (`AT-TOPBAR-01`, `AT-ACTIONS-01`, `AT-DATE-01`) sau khi chạy `adtrue-ui check`.
4. Cập nhật đồng bộ 13 trang có shell trong `apps/demo-html/screens/*.html` và `apps/demo-next/app/screens/_ui/shell.tsx`:
   - Trong `at-sidebar__footer`: thêm nút `SidebarToggle` / `button.at-sidebar__toggle` (kiểm tra `aria-controls="at-nav"`).
   - Trong `at-topbar`: thay link avatar cũ (`<a class="at-topbar__action" href="login.html">...</a>`) bằng menu tài khoản chuẩn (`TopbarAccount` với `initials="DK"`, `name="Duy Khánh"`, `email="khanh.bui@attvietnam.vn"`, link `Cài đặt tài khoản` -> `settings` / `settings.html`, và `<form method="get" action="login.html">` / `action="login"` chứa `<button class="at-menu__item at-menu__item--danger" role="menuitem" type="submit">` kèm icon `logout` để hoạt động mượt trên cả bản tĩnh lẫn Next.js và giữ parity 1:1).
5. Cập nhật `CHANGELOG.md`: thêm mục `## 1.12.0 (chưa phát hành)` (hoặc đúng format release gần nhất của repo) tóm tắt 4 hạng mục mới.
6. Chạy `pnpm ai` để sinh lại toàn bộ `ai/`.

- [ ] **Step 4: Chạy test `tools/guides`, `tools/ai-gen` và `lint:ui`**

Run: `pnpm ai && pnpm exec vitest run tools/guides/test/ tools/ai-gen/test/ && pnpm lint:ui`
Expected: PASS toàn bộ test `guides` & `ai-gen`, và `pnpm lint:ui` báo `0 error(s), 0 warning(s)`.

---

### Task 7: Kiểm thử trình duyệt (Playwright) và xác minh toàn bộ `pnpm check`

**Files:**
- Modify: `packages/css/test/browser/layout.spec.ts`

**Interfaces:**
- Consumes: bản build đầy đủ của `@adtrue/icons`, `@adtrue/css`, `@adtrue/js`, `@adtrue/react`, `apps/demo-html`, `apps/demo-next`, `apps/docs`.
- Produces: suite Playwright phủ đủ 5 tình huống Review Focus và xác minh toàn bộ `pnpm check` xanh.

- [ ] **Step 1: Bổ sung các test Playwright vào `packages/css/test/browser/layout.spec.ts`**

Thêm các test:
1. `desktop sidebar collapses to 64px rail, persists in localStorage, and expands back to 240px`: mở `app-shell/basic.html` ở `1280×800` với `js: true`, bấm `.at-sidebar__toggle` -> width `.at-shell__sidebar` = `64`, `data-collapsed="true"`, `aria-expanded="false"`, `aria-label="Mở rộng menu"`, `localStorage["at-sidebar-collapsed"] === "1"`; reload trang -> vẫn `64`; bấm lại -> `240`, `data-collapsed="false"`.
2. **Review Focus #1:** `SSR data-collapsed="false" wins over localStorage="1"`: đặt `localStorage["at-sidebar-collapsed"] = "1"`, gắn `data-collapsed="false"` lên `.at-shell` trước khi chạy `AdtrueUI.init()` -> width vẫn `240` và `data-collapsed="false"`.
3. `without JS the sidebar toggle stays hidden`: mở `app-shell/basic.html` ở `1280×800` với `js: false` -> `.at-sidebar__toggle` bị ẩn (`toBeHidden()`).
4. **Review Focus #2:** `rail tooltip floats outside scrollable sidebar without clipping at 1280 collapsed and 1024 tablet`: đặt thêm nhiều mục để `.at-sidebar` có `scrollHeight > clientHeight`, focus `.at-sidebar__item` -> `.at-sidebar__tooltip` hiển thị (`toBeVisible()`), `boundingBox().x >= 64`, `position === "fixed"`; nhấn `Escape` -> ẩn. Kiểm tra cả ở `1024×800` (tablet rail).
5. **Review Focus #3 + Topbar mobile 375px:** `topbar crumb hides under 600px and account menu submits logout form`: mở `topbar/account.html` ở `375×812` với `js: true` -> `.at-topbar__crumb` bị ẩn (`toBeHidden()`), `scrollWidth <= 375`; bấm `summary.at-topbar__action` -> `.at-menu__content` hiện tên/email và form Đăng xuất; chặn submit bằng listener `e.preventDefault()` trên `<form>` và click nút Đăng xuất -> xác nhận sự kiện `submit` thật sự chạy; dùng `ArrowDown` từ trigger di chuyển focus được qua các `menuitem` tới nút Đăng xuất.

- [ ] **Step 2: Chạy riêng `layout.spec.ts` kiểm tra các test mới**

Run: `pnpm --filter @adtrue/css build && pnpm --filter @adtrue/js build && pnpm exec playwright test packages/css/test/browser/layout.spec.ts`
Expected: PASS toàn bộ test trong `layout.spec.ts`.

- [ ] **Step 3: Chạy toàn bộ cổng kiểm tra `pnpm check` (Review Focus #5 + mọi gói)**

Run: `pnpm check`
Expected:
- `pnpm build` (gồm tất cả packages, `demo-next` `.next` & `.next-ui`, `pnpm ai`, và `apps/docs` build) thành công.
- `pnpm test` (Vitest toàn repo: `tokens`, `icons` gồm `usage.test.ts`, `css`, `js`, `react` gồm `boundaries.test.ts` & `parity-static.test.tsx`, `lint`, `guides`, `ai-gen`, `demo-next/test/build.test.ts`, `docs/test/build.test.ts`) PASS 100%.
- `playwright test` (gồm `layout.spec.ts`, `screens.spec.ts`, `screens.parity.spec.ts`, `screens.flows.spec.ts`, `docs.a11y.spec.ts`, `docs.layout.spec.ts`) PASS 100%.
- `pnpm lint:ui` báo `0 error(s), 0 warning(s)`.
