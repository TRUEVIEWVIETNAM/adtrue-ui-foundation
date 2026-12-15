# Kế hoạch triển khai: góp ý AdTRUE Cloud đợt 3, nhóm E-b (component mới)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm ba component pilot phải tự dựng: `at-quick-filter` (đề xuất của pilot, gộp mục 70), `at-section-nav` (76), `at-swatch` (78).

**Architecture:** Mỗi component theo khuôn có sẵn (xem `metric` của nhóm B):
- `packages/css/src/components/<c>/{<c>.css,meta.ts,examples/*.html}`, đăng ký trong `components/index.ts`;
- React `packages/react/src/components/<c>.tsx`, export từ `src/index.ts`, ví dụ `packages/react/examples/<c>/*.tsx` (parity từng ký tự);
- behavior JS (nếu có) `packages/js/src/behaviors/<c>.ts`, đăng ký trong `src/lib.ts` bằng `define`.

Test trình duyệt vào `packages/css/test/browser/cloud-feedback-3e.spec.ts` (file của E-a).

**Tech Stack:** CSS, TypeScript, React, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-15-cloud-feedback-batch3e-design.md`, phần "E-b". Giá trị chốt (36px, 24px, không gradient, tone nền nhạt…) nằm ở bảng quick filter của spec.

## Global Constraints

- Đi cùng **1.17.0**; changeset `.changeset/cloud-feedback-batch3-e-b.md` (minor css / js / react).
- Tên component, title en, tên ví dụ bằng tiếng Anh; nội dung `/vi` tiếng Việt; `ai/` sinh bằng `pnpm ai`.
- Control cao 28/32/36/44/52; khoảng cách bội 4px; bo `--at-radius-*`; không gradient; mọi cặp chữ / nền ≥ 4.5:1, viền control và focus ≥ 3:1, ở cả hai chế độ.
- Không tải tài nguyên ngoài; icon Tabler qua sprite.
- Làm sau E-a (dùng sửa menu 79 và luật gap 71).
- TDD; `pnpm ai` + `pnpm check` xanh ở cuối. **Không commit, không push khi người dùng chưa yêu cầu.**

## Review Focus

1. **Quick filter ở 375px với 8 mục, bản thường (không `--scroll`):** xuống dòng, không tràn ngang trang, không thanh cuộn. Test ở Task 1.
2. **Quick filter khi mục đang chọn có tone danger:** số đếm của mục đang chọn vẫn là nền surface chữ primary (tone không đè), đạt 4.5:1. Test ở Task 1.
3. **Mục "Thêm" chứa mục đang chọn:** summary "Thêm" hiển thị như đang chọn (`:has([aria-current])`), để người dùng biết bộ lọc hiện tại nằm trong đó. Test ở Task 1.
4. **Section nav khi trang không cuộn tới phần cuối** (phần cuối ngắn): bấm link cuối vẫn đặt `aria-current` cho nó (theo `hashchange`), không bị observer đặt lại phần trước. Test ở Task 2.
5. **Swatch trong chế độ tối:** vòng chọn `--at-color-text` vẫn ≥ 3:1 với nền; dấu check trắng ≥ 3:1 trên cả 8 màu. Test ở Task 3.

---

### Task 1: `at-quick-filter` (đề xuất pilot, 70)

**Files:**
- Create: `packages/css/src/components/quick-filter/{quick-filter.css,meta.ts}`, `examples/{basic,states,more,longtext,scroll}.html`
- Create: `packages/react/src/components/quick-filter.tsx`, `packages/react/examples/quick-filter/*.tsx`
- Create: `packages/js/src/behaviors/quick-filter.ts`
- Modify: `packages/css/src/components/index.ts`, `packages/react/src/index.ts`, `packages/js/src/lib.ts`, `packages/css/src/components/{chip,tabs,segmented}/meta.ts` (use / avoid), `packages/css/test/spec-coverage.test.ts` (`cloudBatch3E: ["quick-filter", "section-nav", "swatch"]`, thêm dần theo task)
- Test: `cloud-feedback-3e.spec.ts`, `packages/react/test/components.test.tsx`, `packages/js/test/core.test.ts` hoặc test mới `packages/js/test/quick-filter.test.ts`

**Interfaces:**
- Produces: CSS root `at-quick-filter`; modifiers `sm`, `scroll`; elements `list`, `item`, `count`, `more`; extraClasses `at-quick-filter__item--danger`, `--warning`, `--empty`.
- Behavior `quick-filter` (selector `[data-at-quick-filter]`): bản `--scroll` cuộn mục đang chọn vào khung khi attach; bản button đổi `aria-pressed` (chọn một), phát `at:change` (`bubbles: true`, `detail: { value }` từ `data-value`).
- React: `QuickFilter({ label, as?: "nav" | "group", size?: "sm", scroll?, children })`, `QuickFilterItem({ href?, current?, pressed?, value?, count?, countLabel?, tone?: "danger" | "warning", empty?, icon?, children })`, `QuickFilterMore({ label, menuLabel, count?, children })`.

- [ ] **Step 1: Test đỏ (trình duyệt)**, `basic.html` / `states.html` / `more.html` / `scroll.html`:
  - Mục: `min-height` 36px (`--sm` 32px; 375px 44px); `border-radius` = `--at-radius-full`; `font-weight` 600.
  - Mục chưa chọn: nền = `--at-color-surface`, viền = `--at-color-border-strong`. Mục đang chọn (`aria-current` / `aria-pressed="true"`): nền = `--at-color-primary`, chữ = `--at-color-text-on-primary`; số đếm của nó nền = `--at-color-surface`, chữ = `--at-color-primary`.
  - Số đếm: cao 24px, `font-variant-numeric` chứa `tabular-nums`. `--danger`: nền = `--at-color-danger-light`, chữ = `--at-color-danger-light-text` (tương tự warning).
  - `--empty`: `border-style` = `dashed`; tỉ lệ chữ / nền ≥ 4.5 và viền / nền trang ≥ 3, ở light và dark.
  - Mọi cặp chữ / nền của mục và số đếm ≥ 4.5 ở cả hai chế độ (Review Focus 2).
  - 375px, `basic.html` có 8 mục: không tràn ngang (`main.scrollWidth <= clientWidth`), list `flex-wrap: wrap`, `overflow-x` không phải `auto`/`scroll` (Review Focus 1).
  - `scroll.html` ở 375px: list `flex-wrap: nowrap`, `scrollbar-width: none`; không có `mask-image` / `background-image` gradient trên list; với JS, mục đang chọn (mục thứ 6) nằm trong khung list; `window.scrollY` không đổi.
  - `more.html`: menu mở bằng bàn phím (Enter trên summary), mục trong menu là `a.at-menu__item`; khi mục đang chọn nằm trong menu, summary có nền primary (Review Focus 3).
  - Bản button với JS: bấm mục 2 → mục 2 `aria-pressed="true"`, các mục khác `false`, `at:change` nhận `detail.value` = `data-value` của mục 2.
- [ ] **Step 2: Test đỏ (React):** `renderToStaticMarkup` của `QuickFilter` + item `current` + `count={20} countLabel="sự cố" tone="danger"` → markup đúng như spec (count chứa `<span class="at-sr-only"> sự cố</span>`); `as="group"` → `div role="group"`, item là `button type="button" aria-pressed`.
- [ ] **Step 3: Chạy** cả hai. Kỳ vọng: FAIL (chưa có component).
- [ ] **Step 4: Viết CSS + meta + ví dụ HTML** theo spec. Meta: group `navigation`; `use` en "One filter of a list at a time, each with its count (status, type)"; `avoid` en "Switching views (segmented)", "Sections of one item (tabs)", "Several values in a form (chip)"; `a11y`: nav + aria-current for links, role=group + aria-pressed for buttons, counts carry their unit in at-sr-only; `aria` selectors: `.at-quick-filter` cần `aria-label|aria-labelledby`. Ví dụ dùng dữ liệu trang giám sát của pilot ("Tất cả 22", "Mất kết nối 20", "App treo 2", "Mạng chập chờn 0"…).
- [ ] **Step 5: Viết behavior JS và React**, ví dụ React parity. Đăng ký `quickFilterMeta`, export React, `define(quickFilter)`.
- [ ] **Step 6: Sửa meta liên quan:** `chip.use` en "Picking a few short values in a form" (vi "Chọn vài giá trị ngắn trong form"); `tabs.avoid` thêm "A filter row with counts or more than 5 choices: use quick-filter"; `segmented.avoid` thêm cùng ý.
- [ ] **Step 7: Chạy lại** Step 1–2, `examples.spec react-examples parity -g quick-filter`, `vitest packages/css/test packages/react/test packages/js/test`. Visual: xem ảnh chuẩn mới bằng mắt (light 1280, dark 375) trước khi chấp nhận. Kỳ vọng: PASS.
- [ ] **Step 8: Commit** (khi được phép): `Component quick-filter (đề xuất pilot, 70)`.

### Task 2: `at-section-nav` (76)

**Files:**
- Create: `packages/css/src/components/section-nav/{section-nav.css,meta.ts}`, `examples/{basic,in-settings,longtext}.html`; React `section-nav.tsx` + ví dụ; behavior `packages/js/src/behaviors/section-nav.ts`
- Modify: các file đăng ký như Task 1; `guides/ui-patterns/navigation/{en,vi}.md` (thêm đoạn chọn section-nav / tabs)
- Test: `cloud-feedback-3e.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces: root `at-section-nav`; element `link`; state `aria-current="true"`. Behavior `section-nav` (selector `[data-at-section-nav]`). React `SectionNav({ label, children })`, `SectionNavLink({ href, current?, children })`.

- [ ] **Step 1: Test đỏ:**
  - 1280px, `in-settings.html`: nav `position: sticky`; link cao ≥ 36px; link hiện tại có nền `--at-color-primary-light`, chữ `--at-color-primary-light-text`, và `box-shadow` / `border-left` 2px (dấu không chỉ bằng màu); ≥ 4.5:1 ở light và dark.
  - 375px: nav một hàng (`flex-direction: row`), không sticky, không tràn trang.
  - Với JS: cuộn tới phần 3 → link 3 `aria-current="true"`, còn lại không có. Bấm link cuối (phần ngắn ở cuối trang) → link cuối `aria-current` và giữ nguyên sau 300 ms (Review Focus 4).
  - Không JS: không link nào có `aria-current` trừ khi markup đặt sẵn; link neo đổi `location.hash`.
  - React: `renderToStaticMarkup` đúng markup spec.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết CSS, meta** (group `navigation`; `use` "One long form or page in several sections"; `avoid` "Sections that are separate pages or forms (tabs)"; `aria`: nav cần `aria-label`), **ví dụ** (`in-settings` = `at-grid at-grid--aside-main` chứa section-nav và 6 `at-card` có `id`), **behavior** (`IntersectionObserver` với `rootMargin` âm theo chiều cao topbar; `hashchange` thắng observer trong 300 ms), **React** + ví dụ parity.
- [ ] **Step 4: Tài liệu navigation** (en, vi dịch nội dung): "A single settings form in several groups takes a section-nav on the left; use tabs only when each group is its own page or form."
- [ ] **Step 5: Chạy lại** + examples / parity / visual (xem ảnh). Kỳ vọng: PASS.
- [ ] **Step 6: Commit** (khi được phép): `Component section-nav (76)`.

### Task 3: `at-swatch` (78)

**Files:**
- Create: `packages/css/src/components/swatch/{swatch.css,meta.ts}`, `examples/{basic,states,labelled}.html`; React `swatch.tsx` + ví dụ
- Modify: các file đăng ký; `packages/css/src/components/schedule/meta.ts` (dòng a11y màu phân loại của B6 trỏ sang swatch để chọn màu)
- Test: `cloud-feedback-3e.spec.ts`, `components.test.tsx`

**Interfaces:**
- Produces: root `at-swatch` (fieldset); modifier `labelled`; elements `legend`, `item`, `input`, `label`. Biến `--at-swatch` trên `at-swatch__item`. React `SwatchPicker({ legend, name, value?, defaultValue?, onChange?, options: { value: string; label: string; color: string }[], labelled?, disabled?, required? })`.

- [ ] **Step 1: Test đỏ:**
  - `basic.html` (8 màu `--at-color-category-1…8`): ô 32px tròn; 375px vùng bấm ≥ 44px; ô chọn có `outline` / `box-shadow` 2px màu `--at-color-text` cách 2px và dấu check (pseudo-element hiện); ô không chọn không có.
  - Tên đọc được: `getByRole("radio", { name: "Tím" })` tồn tại; `at-swatch__label` ẩn (sr-only) trừ `--labelled`.
  - Bàn phím: Tab vào nhóm, mũi tên phải đổi lựa chọn (radio gốc); focus-visible có vòng focus chuẩn.
  - Tương phản (Review Focus 5): vòng chọn / nền ≥ 3 ở light và dark; dấu check trắng / mỗi màu ≥ 3.
  - `states.html`: disabled thì `cursor: not-allowed`, độ mờ theo chuẩn của radio; lỗi bắt buộc hiện `at-field__error` liên kết bằng `aria-describedby`.
  - React: markup đúng spec, `style="--at-swatch:var(--at-color-category-1)"`.
- [ ] **Step 2: Chạy.** Kỳ vọng: FAIL.
- [ ] **Step 3: Viết CSS, meta** (group `input`; `use` "Picking one colour for the user's own data (a group, a schedule category)"; `avoid` "Free colour input"; `a11y`: fieldset + legend, each colour has a name; `aria` selectors theo radio), **ví dụ**, **React** + parity.
- [ ] **Step 4: Chạy lại** + examples / parity / visual (xem ảnh). Kỳ vọng: PASS.
- [ ] **Step 5: Commit** (khi được phép): `Component swatch (78)`.

### Task 4: Changeset và kiểm tra

- [ ] `.changeset/cloud-feedback-batch3-e-b.md`: **minor** `@adtrue/css`, `@adtrue/js`, `@adtrue/react`; tiếng Việt; nêu quick-filter (kèm 6 điểm đã chỉnh so với đề xuất pilot), section-nav, swatch, và đổi `chip.use`.
- [ ] `pnpm ai`, `pnpm check`. Kỳ vọng: xanh.
- [ ] Đối chiếu file góp ý: mục 70–79 và đề xuất quick-filter đều có task ở E-a / E-b.
- [ ] Commit (khi được phép): `Góp ý AdTRUE Cloud đợt 3, nhóm E-b`.
