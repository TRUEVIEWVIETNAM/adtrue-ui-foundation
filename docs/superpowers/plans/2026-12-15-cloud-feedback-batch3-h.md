# Góp ý AdTRUE Cloud đợt 3, nhóm H: kế hoạch

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Sửa 9 mục góp ý 83–87, 89–92 (checker, quick filter, swatch, metric, tabs pills, pattern list, drawer, khoá cuộn).

**Architecture:** Mỗi task một mảng (lint / CSS component / tài liệu), test trước. Không commit cho tới khi người dùng yêu cầu.

**Tech Stack:** CSS thuần, TypeScript (lint, ai-gen), Playwright, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-15-cloud-feedback-batch3h-design.md`

## Global Constraints

- Biến `--at-`, class `at-`; khoảng cách `var(--at-space-*)`; không inline style trừ biến CSS.
- Tên tiếng Anh; trang en không có chữ tiếng Việt ngoài ngoặc kép; `ai/` sinh bằng `pnpm ai`.
- WCAG AA; control 28/32/36/44/52px; không gradient.
- `pnpm check` xanh trước khi báo xong.

## Review Focus

1. Drawer có `<form>` bọc header/body/footer: footer vẫn trong khung nhìn.
2. Drawer không modal (luồng trang, không JS): không bị cắt nội dung, trang không bị khoá cuộn.
3. Quick filter `--scroll` cũ vẫn đúng (không đổi hành vi) và `--wrap` ở ≥768px không khác mặc định.
4. AT-MIGRATE-03: helper `@adtrue-ui-classes` ở file khác file gọi (quét nhiều file) vẫn được nhận.
5. `a.at-card` trong chế độ tối: chữ đạt AA, hover thấy được.

---

### Task 1: Checker (H1, H2, H6 rule)

**Files:** `packages/lint/src/components.ts`, `packages/lint/src/migrate.ts`, `packages/lint/src/rules.ts`, `packages/lint/src/scan.ts` (nếu cần đăng ký rule), test trong `packages/lint/test/`.

- [ ] Test đỏ: `class="at-tabs__tab([^"]*)"` trong PHP không có AT-CLASS-01. AT-MIGRATE-03: `$base = $choice === 'card' ? 'at-radio-card' : 'at-radio';` rồi `class="' . $base . '"` không báo "card"; `$class = implode(' ', array('at-quick-filter'));` rồi `class="' . check_plain($class) . '"` không báo; helper có docblock `@adtrue-ui-classes` gọi trong class không báo; `class="' . $line[1] . '"` vẫn báo và `fix` chứa `@adtrue-ui-classes` và `adtrue-ui-ignore-next-line`.
- [ ] Test đỏ AT-TABS-01: `at-tabs at-tabs--pills` → warn; `at-tabs__tab` có `aria-pressed` → warn; `role="group"` chứa `at-tabs__tab` → warn; tabs thường → không.
- [ ] Sửa code, chạy `pnpm vitest run packages/lint` xanh.

### Task 2: CSS quick filter, swatch, metric, card (H3, H4, H5)

**Files:** `quick-filter/{quick-filter.css,meta.ts}`, `swatch/{swatch.css,meta.ts,examples/custom.html}`, `metric/{metric.css,meta.ts,examples/link.html}`, `card/card.css`, React twins `packages/react/examples/{swatch/custom,metric/link}.tsx` (+ prop `hint` cho `Metric` nếu component có), test `packages/css/test/browser/cloud-feedback-3h.spec.ts`.

- [ ] Test đỏ: quick filter 8 mục ở 375px cao bằng một mục; `--wrap` cao hơn; 1280px xuống dòng như cũ. `--at-swatch-on` đổi màu dấu check. `at-metric__hint` xs muted; `a.at-card` `text-decoration-line: none`, hover đổi nền.
- [ ] Sửa CSS, meta, ví dụ; `pnpm exec playwright test cloud-feedback-3h examples parity` xanh; chụp lại baseline visual của quick-filter nếu đổi và xem ảnh.

### Task 3: Drawer và khoá cuộn (H8, H9)

**Files:** `drawer/drawer.css`, `dialog/dialog.css`, `packages/css/src/base.css`, test trong `cloud-feedback-3h.spec.ts`.

- [ ] Test đỏ: drawer modal có body 3000px → footer nằm trong viewport, body cuộn; bản có `<form>` bọc cũng vậy; drawer không modal không bị giới hạn cao. Mở drawer, lăn chuột trên nền → `window.scrollY` không đổi; `getComputedStyle(documentElement).overflow` là `hidden` khi mở, khác `hidden` khi đóng.
- [ ] Sửa CSS; chạy test xanh và `-g "drawer|dialog"`.

### Task 4: Tabs pills deprecated (H6 tài liệu)

**Files:** `packages/css/src/types.ts` hoặc nơi định nghĩa meta (trường `deprecated?: {since, use}` cho modifier), `tabs/meta.ts` (bỏ ví dụ pills, đánh dấu modifier), `segmented/meta.ts`, ai-gen template component, docs trang component, test `tools/ai-gen/test/components.test.ts`, `packages/css/test/registry.test.ts`.

- [ ] Test đỏ: `ai/components/tabs.md` có "Deprecated"; không avoid nào của tabs / segmented chứa "pills"; không ví dụ nào dùng `at-tabs--pills`; decision tree không có "pills".
- [ ] Sửa; xoá `tabs/examples/pills.html` và React twin; `pnpm ai`; test xanh.

### Task 5: Pattern list, docs, changeset

**Files:** `tools/ai-gen/templates/patterns/list.md`, `guides/scenarios/filter/{en,vi}.md`, swatch guide, `.changeset/cloud-feedback-batch3-h.md`.

- [ ] Test đỏ (ai-gen): list pattern có "at most two" và "Bộ lọc khác" / drawer; guide filter en/vi có quy tắc.
- [ ] Viết tài liệu, changeset (minor css, lint; patch react nếu có); `pnpm ai`; `pnpm check` xanh.
