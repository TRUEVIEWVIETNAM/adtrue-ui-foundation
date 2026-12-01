# Phong cách Mantine, Tabler Icons, 19 component mới — kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** AdTRUE UI mang phong cách Mantine (cỡ 36px, bo 8px, thoáng, nền nhạt và bóng nhẹ), dùng Tabler Icons và có thêm 19 component. Màu AdTRUE giữ nguyên; vẫn chạy không cần JS, HTML↔React vẫn trùng khớp.

**Architecture:**
- Đổi token trước: kích thước, bo góc, bóng, màu nền nhạt.
- Đổi icon, rồi làm lại các component mẫu, sau đó **dừng chờ PO duyệt**.
- Rồi vẽ lại theo nhóm các component còn lại và thêm component mới, cuối cùng cập nhật màn demo, tài liệu, eval.
- Mọi component vẫn theo khuôn hiện có (CSS + meta + ví dụ HTML + hành vi `@adtrue/js` + React + docs/ai sinh tự động).

**Tech Stack:**
- Có sẵn: pnpm, TypeScript, vitest, Playwright + axe, Astro Starlight, esbuild.
- Thêm: `@tabler/icons` (chỉ lúc build, thay `@material-symbols/svg-400`).

**Spec:**
- `docs/superpowers/specs/2026-12-01-mantine-style-design.md` (đã duyệt).
- Spec gốc: `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md`.

**Nhánh:** `feat/mantine-style`, tách từ mốc M5 `088d991`. Không commit / push khi người dùng chưa đồng ý.

## Global Constraints

- **Màu AdTRUE giữ nguyên:** primary `#5b3cc4`, navy sidebar `#1b1440`, nền ~`#fafafa`, bề mặt `#fff`, viền ~`#e4e4e7`.
- **Không gradient** ngoài logo.
- **WCAG 2.1 AA:** 4.5:1 cho chữ, 3:1 cho viền focus và đồ hoạ, cả sáng lẫn tối, kể cả mọi tổ hợp màu × biến thể nền nhạt.
- **Kích thước:**
  - control xs / sm / md / lg / xl = 28 / 32 / **36** / 44 / 52px (mặc định md = 36px);
  - tối thiểu 44px khi `@media (pointer: coarse)`;
  - checkbox / radio 20px; switch 20×36px; avatar sm / md / lg = 24 / 36 / 48px; icon 16 / 20 / 24px, nét 1.5.
- **Bo góc:** xs 4, sm 6, md 8 (mặc định), lg 12, xl 16, full 9999px.
- **Khoảng cách và chữ:**
  - khoảng cách bội 4px; card padding 20px, header card 16px dọc; giữa các trường form 16px; giữa các khối trang 24px; ô bảng 12px dọc, 16px ngang;
  - chữ thân 14px; nhãn form 14px medium; hint 12px muted; **chữ bảng 14px**; tiêu đề trang 24px.
- **Bóng:**
  - xs cho card / paper tĩnh;
  - sm cho card bấm được khi hover và dropdown của input;
  - md cho menu, popover, hover card, tooltip;
  - lg cho toast, notification nổi;
  - xl cho dialog, drawer.
- **Màu đậm (filled):** chỉ cho hành động chính, mục đang chọn, badge / indicator / theme icon cần nổi bật. Alert, notification, chip, nút phụ dùng nền nhạt.
- **Biến thể × màu là hai trục độc lập:**
  - `variant`: filled / light / outline / subtle / default;
  - `color`: primary / success / warning / danger / info / neutral.
- **Thang cỡ:**
  - 5 cỡ cho họ nút, icon button và ô nhập;
  - 3 cỡ sm / md / lg cho badge, chip, checkbox, radio, switch, avatar, theme icon, segmented, pagination, kbd, ring progress;
  - còn lại một cỡ.
- **Icon:** Tabler Icons outline, tên của Tabler, sprite tự host `at-icon-<tên>`, kèm LICENSE MIT của Tabler Icons. Không tải tài nguyên ngoài lúc chạy.
- **Không JS cho chức năng cơ bản:** mỗi component mới có đường không JS như bảng §3 của spec.
- **Quy ước cũ vẫn áp dụng:** biến `--at-`, class `at-`, `@layer at.tokens` / `at.reset`, `private: true` + `UNLICENSED`, `ai/` chỉ sinh bằng `pnpm ai`, TDD, `pnpm check` xanh trước khi báo xong.
- **Ghi nguồn:** phong cách lấy cảm hứng từ Mantine (https://mantine.dev); không chép mã Mantine.

## Review Focus

1. Dự án đang dùng markup cũ (`at-btn at-btn--primary` không có biến thể, `at-btn--secondary`, `at-btn--ghost`) sau khi nâng cấp: lint phải báo lỗi kèm cách sửa. Không được lặng lẽ thành nút trắng → test ở Task 3.
2. Mọi tổ hợp màu × nền nhạt ở chế độ tối vẫn đạt 4.5:1 → test ở Task 1.
3. Dự án còn dùng tên icon Material cũ (`chevron_left`): lint báo tên icon không có trong sprite kèm tên Tabler tương ứng → test ở Task 2.
4. Component mới khi không có JS vẫn gửi form đúng giá trị: PinInput một ô, RangeSlider hai giá trị, TagsInput chuỗi có dấu phẩy, NumberInput số → test tắt JS ở Task 9–10.
5. Chữ tiếng Việt dài trong badge / chip / tab dạng pill ở khổ 360px không tràn, trang không cuộn ngang → ví dụ `longtext` của mỗi component mới và test responsive hiện có.

---

## Khuôn chung cho một component (Task 3–12 dùng)

Một component `<tên>` (kebab-case) gồm:
- `packages/css/src/components/<tên>/<tên>.css`, `meta.ts` (`defineComponent`), `examples/{basic,states,longtext}.html`;
- đăng ký trong `packages/css/src/components/index.ts` và danh sách §6 của spec gốc (`packages/css/test/spec-coverage.test.ts` kiểm);
- hành vi (nếu có) ở `packages/js/src/behaviors/<tên>.ts`, đăng ký trong `packages/js/src/lib.ts`;
- React ở `packages/react/src/components/<tên>.tsx`, export trong `packages/react/src/index.ts`, ví dụ `packages/react/examples/<tên>/*.tsx` cùng tên file với ví dụ HTML;
- trang docs và `ai/components/<tên>.md` sinh tự động (`pnpm build`).

Test có sẵn tự phủ mỗi component đã đăng ký:
- trùng khớp tĩnh HTML/React: `packages/react/test/parity-static.test.tsx`;
- trùng pixel ở trình duyệt: `packages/react/test/browser/parity.spec.ts`;
- ví dụ sạch lint: registry test;
- axe trên trang docs: `tests/docs.a11y.spec.ts`;
- ảnh visual: `tests/visual/components.spec.ts`;
- 360px không cuộn ngang: `tests/docs.responsive.spec.ts`.

Mỗi task thêm test riêng cho kích thước, biến thể và hành vi.

**Test kích thước dùng chung:** `tests/mantine/sizes.spec.ts` (Playwright, project light, 1280px):
- hàm `measure(component: string, file: string, selector: string): Promise<{ height: number; width: number; radius: string; fontSize: string; paddingInline: string }>`;
- mở `harnessUrl(component, file, { js: true, theme: "light" })` từ `packages/css/test/browser/harness.ts`;
- mỗi task thêm các ca `test("<tên> <cỡ>: <giá trị>")` vào file này.

---

### Task 1: Token mới và quy tắc hướng nhìn

**Files:**
- Modify: `packages/tokens/tokens/semantic.tokens.json` (thêm và đổi tên), `packages/tokens/tokens/primitive.tokens.json` (nếu cần màu nhạt mới), `packages/tokens/src/emit-*.ts` (nếu cần cho token mới)
- Modify:
  - mọi CSS đang dùng tên token bị đổi (`grep -rl` trên `packages/css/src`);
  - `tools/ai-gen/src/generate.ts` (`VISUAL_DIRECTION` viết lại theo spec);
  - `AGENTS.md` (mục "Hướng nhìn", "Giá trị đã chốt");
  - `packages/lint/src/rules.ts` (thêm vào AT-COLOR-03 các token primitive mới nếu có).
- Test: `packages/tokens/test/values.test.ts`, `tools/ai-gen/test/generate.test.ts`

**Interfaces:**
- Produces (CSS variables, mọi task sau dùng):
  - `--at-size-control-{xs,sm,md,lg,xl}` = 28 / 32 / 36 / 44 / 52px, `--at-size-control-touch` = 44px, `--at-size-check` = 20px, `--at-size-switch-width` = 36px;
  - `--at-size-avatar-{sm,md,lg}` = 24 / 36 / 48px, `--at-size-icon-{sm,md,lg}` = 16 / 20 / 24px;
  - `--at-radius-{xs,sm,md,lg,xl,full}` = 4 / 6 / 8 / 12 / 16 / 9999px;
  - `--at-shadow-{xs,sm,md,lg,xl}` (có giá trị riêng cho tối);
  - với `<c>` ∈ primary, success, warning, danger, info, neutral: `--at-color-<c>-light`, `--at-color-<c>-light-hover`, `--at-color-<c>-light-text`, `--at-color-<c>-filled`, `--at-color-<c>-filled-hover`, `--at-color-<c>-on-filled` (chữ trên nền đậm);
  - `--at-font-size-table` = 14px.
- Đổi tên (cũ bị xoá):
  - `--at-color-<c>-subtle` → `--at-color-<c>-light`;
  - `--at-color-<c>-text` (chữ trạng thái) → `--at-color-<c>-light-text`;
  - `--at-shadow-overlay` → `--at-shadow-md`;
  - `--at-shadow-dialog` → `--at-shadow-xl`.

  Token khác giữ tên. Ghi danh sách đổi tên vào `packages/lint/src/migrate-map.json` (kind `variable`) để `--migrate` gợi ý.

- [ ] **Step 1: Test hỏng** trong `values.test.ts`:
  - `"control sizes follow the Mantine scale"`: 5 token kích thước đúng giá trị trên; touch 44px.
  - `"radius scale"`: xs..full đúng giá trị.
  - `"shadows xs–xl exist in light and dark"`.
  - `"every color has light, light-hover, light-text, filled, filled-hover, on-filled"` cho 6 màu.
  - `"light-text on light is AA in both modes"`, `"on-filled on filled is AA in both modes"`, `"light-text on light-hover is AA"`: mỗi màu ≥ 4.5 bằng `contrastRatio`.
  - `"removed names are gone"`: không còn `color-*-subtle`, `shadow-overlay`, `shadow-dialog`.

  Trong `generate.test.ts`: `"visual direction allows light fills and resting card shadow, still bans gradients"`: mục Visual direction chứa "MUST NOT" cho gradient và có câu cho phép `color-<c>-light` và `shadow-xs` trên card.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/tokens tools/ai-gen/test/generate.test.ts`. Expected: FAIL.
- [ ] **Step 3: Làm.**
  - Màu nền nhạt cho sáng ~10% màu trên trắng, cho tối ~15–20% màu trên surface tối. Chỉnh đến khi test AA qua.
  - Thay mọi chỗ dùng tên cũ trong `packages/css/src`, `apps/`, `tools/ai-gen/templates`.
  - `AGENTS.md` ghi giá trị mới và câu "phong cách lấy cảm hứng từ Mantine".
- [ ] **Step 4: Chạy** `pnpm build && pnpm vitest run`. Expected: PASS.
  - Nếu ảnh visual đổi do tên token, chưa cập nhật ảnh mốc; ảnh được chụp lại ở Task 3.
- [ ] **Step 5: Commit** (khi được phép).

### Task 2: Tabler Icons

**Files:**
- Modify:
  - `packages/icons/scripts/build.ts` (nguồn `@tabler/icons/icons/outline/*.svg`, chuẩn hoá về `stroke="currentColor" fill="none" stroke-width="1.5"`, `viewBox="0 0 24 24"`);
  - `packages/icons/icons.json` (tên Tabler), `packages/icons/package.json` (devDep `@tabler/icons`, gỡ `@material-symbols/svg-400`), kiểu `IconName`;
  - `packages/css/src/base.css` hoặc nơi định nghĩa `.at-icon` (fill none, stroke currentColor);
  - `packages/css/scripts/build.ts` (chép `LICENSE` Tabler vào `dist/icons/`), `tools/release/pack.ts` (zip có `icons/LICENSE`).
- Modify (đổi tên icon, dùng một script `tools/rename-icons.ts` chạy một lần rồi xoá):
  - mọi `at-icon-<cũ>` và `name="<cũ>"` trong `packages/css/src/components/**/examples`, `packages/react/{src,examples}`, `packages/js/src`, `apps/demo-html/screens`, `apps/demo-next/app`;
  - `tools/ai-gen/templates/**` (recipe, pattern, mẫu Drupal `ADTRUE_THEME_at_menu_icon`), `packages/lint/src/migrate-map.json` (đích của `fa-*`), `evals/**/{fixture,solution}`, `apps/docs/src/content/**`.
- Modify: `packages/lint/src/scan.ts` (kiểm tên icon), `packages/lint/src/rules.ts` (quy tắc `AT-ICON-01`)
- Test: `packages/icons/test/*.test.ts`, `packages/lint/test/rules.test.ts`, `tools/test/release.test.ts`

**Interfaces:**
- Consumes: `--at-size-icon-*` (Task 1).
- Produces:
  - tên icon theo bảng §4 của spec (vd `layout-dashboard`, `chevron-left`, `x`), cộng `minus`, `eye`, `eye-off`, `calendar-time`, `calendar-event`, `keyboard`, `loader-2` (cho component mới);
  - `RENAMED_ICONS: Record<string, string>` trong `packages/lint/src/icons.ts` (tên Material → Tabler) để lint gợi ý.
- Produces quy tắc `AT-ICON-01` (error):
  - "Icons MUST use a name from the AdTRUE sprite (`ai/tokens.md`, Icons)"; bắt `#at-icon-<tên>` và `<Icon name="<tên>">` có tên không có trong sprite;
  - `fix` là tên Tabler tương ứng nếu tên cũ nằm trong `RENAMED_ICONS`.

- [ ] **Step 1: Test hỏng:**
  - `"sprite symbols are Tabler outline glyphs"`: mỗi `<symbol>` có `fill="none"`, `stroke="currentColor"`, `stroke-width="1.5"`.
  - `"every icon in icons.json exists in @tabler/icons"`.
  - `"no Material name is left in the repo"`: quét các thư mục ở trên, không còn tên nào trong khoá của `RENAMED_ICONS` sau `at-icon-` hoặc trong `name="…"`.
  - `"AT-ICON-01 flags a Material name with the Tabler fix"`: `<use href="/adtrue-ui/icons/sprite.svg#at-icon-chevron_left"/>` → AT-ICON-01, fix chứa `chevron-left`.
  - `"zip carries the Tabler Icons license"`.
- [ ] **Step 2: Chạy** `pnpm vitest run packages/icons packages/lint tools/test`. Expected: FAIL.
- [ ] **Step 3: Làm.**
  - Icon thay thế khi tên trong bảng spec không có: chọn tên gần nhất và ghi `Ruling` vào ledger.
  - Trang docs Icon (vi / en) nói cách thêm icon: thêm tên Tabler vào `icons.json` rồi `pnpm build`; tra tên trên tabler-icons.io.
- [ ] **Step 4: Chạy** `pnpm build && pnpm vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 3: Component mẫu (button, icon-button, button-group, input, select, card, badge, table) và màn danh sách

**Files:**
- Modify: CSS, meta, ví dụ HTML, React và ví dụ React của: `button`, `icon-button`, `button-group`, `input`, `select`, `textarea`, `search`, `card`, `badge`, `table`, `form-field`.
- Modify: `apps/demo-html/screens/list.html`, `apps/demo-next/app/screens/list/page.tsx` và `_ui/*` mà màn list dùng.
- Modify: `packages/lint/src/migrate-map.json`, `packages/lint/src/rules.ts` / `components.ts` (quy tắc biến thể)
- Create: `tests/mantine/sizes.spec.ts`, `tools/review-shots.ts`
- Test: `tests/mantine/sizes.spec.ts`, `packages/react/test/components.test.tsx`, `packages/lint/test/rules.test.ts`

**Interfaces:**
- Consumes: token Task 1, icon Task 2.
- Produces quy ước class hai trục, mọi task sau theo:
  - Biến thể: `at-<comp>--filled | --light | --outline | --subtle`. Không có modifier biến thể nghĩa là `default` (nền surface, viền border-input). Riêng badge mặc định là `light`, có thêm `--dot`.
  - Màu: `at-<comp>--primary | --success | --warning | --danger | --info | --neutral`. Nút có biến thể mà không có màu thì màu là `primary`.
  - Cỡ: `at-<comp>--xs | --sm | --lg | --xl` (md không có modifier).
- Produces React:
  - `ButtonProps.variant?: "default" | "filled" | "light" | "outline" | "subtle"` (mặc định `"default"`);
  - `ButtonProps.color?: "primary" | "success" | "warning" | "danger" | "info" | "neutral"` (mặc định `"primary"`);
  - `ButtonProps.size?: "xs" | "sm" | "md" | "lg" | "xl"`, `loading?: boolean`, `leftSection?` / `rightSection?: ReactNode`.

  `IconButton`, `Badge` (variant mặc định `"light"`, thêm `"dot"`, size sm / md / lg), `Input` / `Select` / `Textarea` (`size`, `leftSection`, `rightSection`) dùng cùng kiểu tên.
- Produces quy tắc lint `AT-VARIANT-01` (error):
  - một modifier màu trên `at-btn` / `at-icon-btn` mà không có modifier biến thể là lỗi, kèm fix "add at-btn--filled (was the old primary button)";
  - các modifier cũ `--secondary`, `--ghost` có trong `migrate-map.json`: `at-btn--secondary` → (xoá, dùng default), `at-btn--ghost` → `at-btn--subtle`, `at-btn--primary` một mình → `at-btn--filled at-btn--primary`, `at-btn--danger` một mình → `at-btn--filled at-btn--danger`.

  Mọi markup trong repo được sửa theo.
- Produces `tools/review-shots.ts <baseUrl> <outDir>`: chụp (sáng / tối, 1280 / 360) màn `list`, và ví dụ `basic` / `states` của 11 component trên, đặt tên `<tên>-<theme>-<width>.png`.

- [ ] **Step 1: Test hỏng** trong `tests/mantine/sizes.spec.ts`:
  - `"button md: 36px, radius 8px, padding 20px"`, `"button xs/sm/lg/xl: 28/32/44/52px"`, `"input md: 36px, radius 8px"`, `"select md: 36px"`, `"icon-button md: 36×36px"`;
  - `"card: radius 8px, padding 20px, box-shadow equals --at-shadow-xs"`;
  - `"badge md: pill (radius 9999px)"`, `"table cell: font 14px, padding 12px 16px"`;
  - `"form-field label: 14px, weight 500; hint 12px"`.

  Trong `components.test.tsx`:
  - `"Button variant × color classes"`: `<Button variant="light" color="danger">` → `class="at-btn at-btn--light at-btn--danger"`; `<Button>` → `class="at-btn"`.
  - `"Button loading keeps the label and sets aria-busy"`.

  Trong `rules.test.ts`:
  - `"AT-VARIANT-01: a color without a variant"`: `<button class="at-btn at-btn--primary">` → lỗi kèm fix;
  - `"old button modifiers are in the migrate map"`.
- [ ] **Step 2: Chạy** `pnpm build && pnpm exec playwright test tests/mantine && pnpm vitest run packages/react packages/lint`. Expected: FAIL.
- [ ] **Step 3: Làm theo spec §2:**
  - Input có section trái / phải (`at-input__section--left|right`), focus viền primary cộng vòng focus.
  - Table có modifier `--striped`, `--hover`, `--bordered`, `--sticky-header`.
  - Màn list dùng badge light cho trạng thái, filter dạng chip **chưa** cần (Chip ở Task 10).
- [ ] **Step 4: Chạy** `pnpm check` (cập nhật ảnh visual bằng `--update-snapshots` chỉ cho component và màn đã đổi, xem lại từng ảnh). Expected: PASS.
- [ ] **Step 5: Ảnh cho PO duyệt:**
  - `git worktree add ../adtrue-baseline 088d991`, `pnpm install && pnpm build` trong đó;
  - chạy `tools/review-shots.ts` với hai bản → `review/before/` và `review/after/` (thư mục `review/` vào `.gitignore`);
  - dựng một trang HTML so sánh trước / sau và đăng bằng Artifact cho PO.
- [ ] **Step 6: DỪNG.** Gửi link trang so sánh, hỏi PO duyệt kích thước, bo góc, bóng, nền nhạt. PO chưa ưng thì sửa token / component mẫu rồi chụp lại; không sang Task 4 khi PO chưa đồng ý.
- [ ] **Step 7: Commit** (khi được phép).

### Task 4: Vẽ lại control và form còn lại

**Files:** CSS, meta, ví dụ, React của:
- `combobox`, `multi-select`, `date-picker`, `date-range-picker`, `time-picker`, `file-upload` (5 cỡ như input, dropdown dùng `shadow-sm`, bo md);
- `checkbox`, `radio`, `switch`, `segmented` (3 cỡ; ô 20px, switch 20×36);
- `slider`.
- Test: `tests/mantine/sizes.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:** Consumes Task 1, 3 (quy ước cỡ, section trái / phải).

- [ ] **Step 1: Test hỏng:**
  - `"combobox/multi-select/date-picker/time-picker md: 36px"`;
  - `"checkbox box 20px, radio 20px, switch 20×36px"`, `"checkbox/radio/switch sm/lg sizes"`;
  - `"segmented md: 36px"`, `"multi-select dropdown shadow = --at-shadow-sm"`;
  - React: `"MultiSelect/DatePicker/Checkbox accept size"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.**
- [ ] **Step 4: Chạy** `pnpm check`, cập nhật ảnh mốc của các component này. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 5: Vẽ lại điều hướng và khung trang

**Files:** `app-shell`, `sidebar`, `topbar`, `breadcrumb`, `tabs`, `pagination`, `stepper`, `tree`, `page-header`, `container`, `grid`, `stack`, `divider`, `auth-layout`, `error-page`.
- Test: `tests/mantine/sizes.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes Task 1, 3.
- Produces:
  - `at-tabs--pills` (React `Tabs variant="default" | "pills"`);
  - `Pagination size` sm / md / lg (ô trang 28 / 32 / 36px);
  - topbar cao 56px.

- [ ] **Step 1: Test hỏng:**
  - `"tabs pills: active tab uses --at-color-primary-light"`;
  - `"pagination sizes 28/32/36"`;
  - `"topbar height 56px"`, `"sidebar item height ≥ 36px, radius 8px"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.** Sidebar giữ nền navy; mục đang chọn dùng nền sáng mờ trên navy (đạt AA với chữ trắng).
- [ ] **Step 4: Chạy** `pnpm check`, cập nhật ảnh mốc. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 6: Vẽ lại phản hồi và lớp nổi

**Files:** `alert`, `toast`, `progress`, `spinner`, `skeleton`, `empty-state`, `dropdown-menu`, `popover`, `tooltip`, `dialog`, `confirm`, `drawer`, `command-palette`.
- Test: `tests/mantine/sizes.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes Task 1, 3.
- Produces:
  - `Alert variant?: "light" | "filled" | "outline"` (mặc định light) với `color`, `title`, `icon`, `withCloseButton`;
  - Confirm dùng nút `filled danger` cho hành động xoá.

- [ ] **Step 1: Test hỏng:**
  - `"alert light danger: background --at-color-danger-light, text --at-color-danger-light-text"`;
  - `"menu/popover/tooltip shadow = --at-shadow-md"`, `"dialog/drawer shadow = --at-shadow-xl, radius 12px"`, `"toast shadow = --at-shadow-lg"`;
  - `"dropdown item height 36px"`;
  - React: `"Alert variant × color classes"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.**
- [ ] **Step 4: Chạy** `pnpm check`, cập nhật ảnh mốc. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 7: Vẽ lại hiển thị dữ liệu

**Files:** `avatar`, `tag`, `status-dot`, `list`, `description-list`, `stat-strip`, `timeline`, `media-thumb`, `chart`.
- Test: `tests/mantine/sizes.spec.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes Task 1, 3.
- Produces `Avatar size` sm / md / lg (24 / 36 / 48px), `Tag` theo hai trục (light mặc định).

- [ ] **Step 1: Test hỏng:**
  - `"avatar 24/36/48"`;
  - `"tag light primary: pill, background --at-color-primary-light"`;
  - `"stat-strip tile: radius 8px, shadow xs"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.**
- [ ] **Step 4: Chạy** `pnpm check`, cập nhật ảnh mốc. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 8: Vẽ lại Agent kit

**Files:** `chat`, `message`, `composer`, `prose`, `code-block`, `tool-call`, `attachment`, `file-card`, `proposal`, `suggestions`, `feedback`, `conversation-list`; màn `assistant`, `assistant-panel` (HTML + Next).
- Test: `tests/mantine/sizes.spec.ts`

**Interfaces:** Consumes Task 1, 3.

- [ ] **Step 1: Test hỏng:**
  - `"user message bubble: background --at-color-primary-light, radius 12px"`;
  - `"composer: radius 12px, min height 36px send button"`;
  - `"suggestion chips are pills"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.** Màn assistant vẫn trùng khớp HTML↔Next (`tests/screens.parity.spec.ts`).
- [ ] **Step 4: Chạy** `pnpm check`, cập nhật ảnh mốc. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 9: Ô nhập mới — NumberInput, PasswordInput, PinInput, TagsInput, Autocomplete

**Files:** theo khuôn chung cho `number-input`, `password-input`, `pin-input`, `tags-input`, `autocomplete`.
- Hành vi: `packages/js/src/behaviors/{numberinput,password,pininput,tagsinput,autocomplete}.ts`
- Test: `packages/js/test/new-inputs.test.ts` (happy-dom), `tests/mantine/no-js-forms.spec.ts` (Playwright, `javaScriptEnabled: false`), `tests/mantine/sizes.spec.ts`

**Interfaces:**
- Consumes: Task 1, 3 (cỡ, section, quy ước class); combobox listbox của `@adtrue/js` cho Autocomplete.
- Produces (class gốc, phần tử, React, `data-at-*`):

| Component | Không JS (ví dụ basic) | JS thêm | React |
|---|---|---|---|
| number-input | `<div class="at-number-input"><input class="at-input at-number-input__control" type="number" name min max step></div>` | nút `at-number-input__step--up/--down` (generated, `aria-label` "Tăng" / "Giảm"), phím ↑↓ | `NumberInput` (`min`, `max`, `step`, `size`, `value` / `defaultValue: number`, `onValueChange`) |
| password-input | `<div class="at-password-input"><input class="at-input" type="password" name autocomplete="current-password"></div>` | nút `at-password-input__toggle` (`aria-pressed`, icon `eye` / `eye-off`, nhãn "Hiện mật khẩu") | `PasswordInput` |
| pin-input | `<input class="at-input at-pin-input__single" inputmode="numeric" autocomplete="one-time-code" maxlength="N" pattern="\d{N}" name>` trong `<div class="at-pin-input" data-at-pin-input data-length="N">` | N ô `at-pin-input__cell` (generated, mỗi ô `aria-label` "Số k / N"), dán cả mã, Backspace lùi; ô gốc ẩn, giữ name và giá trị ghép | `PinInput` (`length`, `name`, `onComplete`) |
| tags-input | `<input class="at-input" name value="a, b">` trong `<div class="at-tags-input" data-at-tags-input>`, hint "Ngăn cách bằng dấu phẩy" | tag `at-tag` có nút bỏ, Enter / dấu phẩy thêm tag, ô gốc giữ chuỗi `a, b` | `TagsInput` (`value` / `defaultValue: string[]`, `onValueChange`) |
| autocomplete | `<input class="at-input" list="id-list" name>` + `<datalist id="id-list">` trong `<div class="at-autocomplete" data-at-autocomplete>` | listbox của combobox (`role="combobox"`, `aria-autocomplete="list"`), xoá `list` | `Autocomplete` (`data: string[]`, `value`, `onValueChange`) |

- [ ] **Step 1: Test hỏng:**
  - `no-js-forms.spec.ts`: với mỗi component, trang ví dụ `basic.html` khi tắt JS, điền giá trị, `new FormData(form)` cho ra:
    - number `"12"`;
    - password giá trị đã nhập;
    - pin `"123456"` từ một ô;
    - tags `"Hà Nội, Đà Nẵng"`;
    - autocomplete chuỗi đã gõ.
  - `new-inputs.test.ts`:
    - `"number-input step buttons clamp to min/max"`;
    - `"password toggle switches type and aria-pressed"`;
    - `"pin-input: typing fills cells and the hidden input; paste of 6 digits fills all"`;
    - `"tags-input: Enter and comma add a tag; remove button removes; hidden value stays comma-joined"`;
    - `"autocomplete filters options and Enter picks"`.
  - `sizes.spec.ts`: `"new inputs md: 36px"`.
- [ ] **Step 2: Chạy** `pnpm build && pnpm vitest run packages/js && pnpm exec playwright test tests/mantine`. Expected: FAIL.
- [ ] **Step 3: Làm** theo khuôn chung; `meta.ts` có `noJs` đúng như cột "Không JS"; mỗi component có ví dụ basic / states / longtext.
- [ ] **Step 4: Chạy** `pnpm check`. Expected: PASS, kể cả parity, axe, ảnh visual mới (tạo bằng `--update-snapshots` cho đúng các component mới).
- [ ] **Step 5: Commit** (khi được phép).

### Task 10: Chọn, khoảng, ngày — Chip, RangeSlider, DateTimePicker, MonthPicker, Fieldset

**Files:** theo khuôn chung cho `chip`, `range-slider`, `date-time-picker`, `month-picker`, `fieldset`.
- Hành vi: `packages/js/src/behaviors/{rangeslider,datetimepicker,monthpicker}.ts` (date-time và month dùng lại `splitDateInput` / calendar của date-picker)
- Test: `tests/mantine/no-js-forms.spec.ts`, `packages/js/test/new-inputs.test.ts`, `packages/react/test/components.test.tsx`

**Interfaces:**
- Consumes: Task 1, 3, 9 (file test); `packages/js/src/calendar.ts`, `splitDateInput` (đã có).
- Produces:

| Component | Không JS | JS thêm | React |
|---|---|---|---|
| chip | `<label class="at-chip at-chip--light"><input class="at-chip__input" type="checkbox"|"radio" name value><span class="at-chip__label">…</span></label>`, CSS thuần (checked → biến thể filled hoặc light đậm hơn, icon `check`) | — | `Chip` (`type`, `variant`, `color`, `size`), `ChipGroup` (`legend`) |
| range-slider | `<fieldset class="at-range-slider" data-at-range-slider><legend>…</legend><input type="range" name="min"><input type="range" name="max"></fieldset>` | gộp thành một thanh hai núm, giữ hai input (min ≤ max) | `RangeSlider` (`min`, `max`, `step`, `value: [number, number]`, `nameFrom`, `nameTo`) |
| date-time-picker | `<input class="at-input" type="datetime-local" name>` trong `<div class="at-datetimepicker" data-at-datetimepicker>` | text `dd/mm/yyyy HH:mm` + hidden ISO `yyyy-mm-ddTHH:mm`, lịch + ô giờ, cách nâng cấp như date-picker (twin không name do React render) | `DateTimePicker` (cùng mẫu với `DatePicker`) |
| month-picker | `<input class="at-input" type="month" name>` trong `<div class="at-monthpicker" data-at-monthpicker>` | text `mm/yyyy` + hidden `yyyy-mm`, lưới 12 tháng | `MonthPicker` |
| fieldset | `<fieldset class="at-fieldset"><legend class="at-fieldset__legend">…</legend>…</fieldset>`, CSS thuần (viền, bo md, padding 20px) | — | `Fieldset` (`legend`, `variant: "default" | "filled" | "unstyled"`) |

- [ ] **Step 1: Test hỏng:**
  - `no-js-forms.spec.ts`: chip (checkbox) gửi các value đã chọn; range-slider gửi `min` và `max`; date-time gửi `2026-12-01T09:30`; month gửi `2026-12`.
  - `new-inputs.test.ts`:
    - `"range-slider keeps min ≤ max when thumbs cross"`;
    - `"date-time-picker: server render (native + nameless twin) upgrades like DatePicker"`;
    - `"month-picker formats mm/yyyy and submits yyyy-mm"`.
  - `components.test.tsx`: `"DateTimePicker/MonthPicker server markup submits ISO without JS"` (như test của DatePicker), `"Chip variant × color classes"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.** React của date-time / month theo đúng cách DatePicker đã sửa ở M5: render native có `name`, đổi `type` và `name` sau khi mount.
- [ ] **Step 4: Chạy** `pnpm check`. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 11: Hiển thị mới — Accordion, Indicator, ThemeIcon, RingProgress, Kbd, Spoiler

**Files:** theo khuôn chung cho `accordion`, `indicator`, `theme-icon`, `ring-progress`, `kbd`, `spoiler`.
- Hành vi: `packages/js/src/behaviors/{accordion,spoiler}.ts`
- Test: `packages/js/test/new-display.test.ts`, `packages/react/test/components.test.tsx`, `tests/mantine/sizes.spec.ts`

**Interfaces:**
- Consumes Task 1, 3.
- Produces:

| Component | Markup | JS | React |
|---|---|---|---|
| accordion | `<div class="at-accordion"><details class="at-accordion__item"><summary class="at-accordion__control">…<svg chevron-down></summary><div class="at-accordion__panel">…</div></details>…</div>`; `data-at-accordion="single"` để chỉ mở một mục | đóng các mục khác khi `single` | `Accordion` (`multiple?: boolean`, `defaultValue`), `AccordionItem` (`value`, `title`) |
| indicator | `<span class="at-indicator at-indicator--danger"><…children…><span class="at-indicator__dot">3</span></span>`, vị trí `--top-end` (mặc định) / `--top-start` / `--bottom-end` / `--bottom-start` | — | `Indicator` (`label?`, `color`, `position`, `processing?`); số đọc được qua `aria-label` trên phần tử con hoặc chữ sr-only |
| theme-icon | `<span class="at-theme-icon at-theme-icon--light at-theme-icon--primary"><svg></span>`, cỡ sm / md / lg = 28 / 36 / 44px, bo md (hoặc `--round`) | — | `ThemeIcon` (`variant`, `color`, `size`, `radius: "md" | "full"`) |
| ring-progress | `<div class="at-ring-progress" role="progressbar" aria-valuenow aria-valuemin="0" aria-valuemax="100" aria-label><svg>…</svg><span class="at-ring-progress__label">72%</span></div>`; SVG vẽ bởi hàm dùng chung | — | `RingProgress` (`value`, `size`, `thickness`, `color`, `label`); hàm `ringPath(value: number, size: number, thickness: number): { r: number; dasharray: string; dashoffset: string }` ở `packages/js/src/ring.ts`, dùng cho cả ví dụ HTML (sinh sẵn) và React |
| kbd | `<kbd class="at-kbd">Ctrl</kbd>`, cỡ sm / md / lg | — | `Kbd` (`size`) |
| spoiler | `<details class="at-spoiler" data-at-spoiler data-max-height="120"><summary class="at-spoiler__control">Xem thêm</summary><div class="at-spoiler__content">…</div></details>` (không JS: nội dung ẩn sau "Xem thêm") | hiện nội dung tới `max-height` với lớp mờ, nút "Xem thêm" / "Thu gọn", `aria-expanded` | `Spoiler` (`maxHeight`, `showLabel`, `hideLabel`) |

- [ ] **Step 1: Test hỏng:**
  - `new-display.test.ts`: `"accordion single closes the others"`, `"spoiler toggles and keeps aria-expanded in sync"`, `"ringPath(72, 120, 12) gives dashoffset for 72%"`.
  - `components.test.tsx`: `"ThemeIcon/Indicator variant × color classes"`, `"RingProgress has role progressbar with aria-valuenow"`.
  - `sizes.spec.ts`: `"theme-icon 28/36/44"`, `"kbd md height ≥ 20px with radius 4px"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.**
- [ ] **Step 4: Chạy** `pnpm check`. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 12: Lớp nổi mới — HoverCard, LoadingOverlay, Notification

**Files:** theo khuôn chung cho `hover-card`, `loading-overlay`, `notification`.
- Hành vi: `packages/js/src/behaviors/hovercard.ts` (dùng lại popover / floating-ui của `@adtrue/js`)
- Test: `packages/js/test/new-display.test.ts`, `packages/react/test/components.test.tsx`, `packages/css/test/browser/hover-card.spec.ts`

**Interfaces:**
- Consumes: Task 1, 3, 6 (bóng md, alert light); popover của `@adtrue/js`.
- Produces:

| Component | Markup | JS | React |
|---|---|---|---|
| hover-card | `<span class="at-hover-card" data-at-hover-card><a class="at-hover-card__target" href>…</a><div class="at-hover-card__dropdown" role="dialog" aria-label hidden>…</div></span>` (không JS: chỉ còn link) | hiện khi hover hoặc focus (trễ 150 ms), ẩn khi rời / Esc, không bẫy focus | `HoverCard` (`target`, `children`, `openDelay`, `closeDelay`) |
| loading-overlay | `<div class="at-loading-overlay" aria-busy="true"><…nội dung…><div class="at-loading-overlay__layer"><span class="at-spinner"></span></div></div>`; tắt bằng bỏ `aria-busy` (CSS ẩn lớp) | — | `LoadingOverlay` (`visible`, `children`) đặt `aria-busy` |
| notification | `<div class="at-notification at-notification--primary" role="status"><span class="at-theme-icon …"><svg></span><div class="at-notification__body"><p class="at-notification__title">…</p><p class="at-notification__text">…</p></div><button class="at-notification__close" type="button" aria-label="Đóng">…</button></div>`; `--danger` dùng `role="alert"`; nút đóng không JS là `<a href="?">` hoặc bỏ đi | nút đóng ẩn khối | `Notification` (`color`, `title`, `icon`, `withCloseButton`, `onClose`, `loading`) |

- [ ] **Step 1: Test hỏng:**
  - `hover-card.spec.ts`: `"hover card opens on hover and on keyboard focus, closes on Escape"`.
  - `new-display.test.ts`: `"loading-overlay layer hidden when aria-busy is removed"`.
  - `components.test.tsx`: `"Notification danger uses role=alert"`, `"LoadingOverlay sets aria-busy only when visible"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.**
- [ ] **Step 4: Chạy** `pnpm check`. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 13: Màn demo, docs, tài liệu AI, spec

**Files:**
- Modify:
  - 10 màn demo HTML + Next: stat dùng ThemeIcon, filter dùng Chip, trạng thái dùng badge light, form dùng NumberInput / TagsInput nơi hợp;
  - `apps/docs/src/content/docs/{getting-started,index}.mdx` + bản `en` (đoạn "lấy cảm hứng từ Mantine");
  - `apps/docs/src/components/ComponentDoc.astro` (dòng "Tham khảo: Mantine `<Tên>`" từ trường meta mới `mantine?: string`), `packages/css/src/registry/types.ts` (trường `mantine`);
  - `tools/ai-gen/src/generate.ts` (`llms.txt` và `rules.md` có dòng Mantine), `tools/ai-gen/templates/decision-tree.md` (19 component mới), `tools/ai-gen/templates/patterns/*.md` (ví dụ dùng component mới);
  - spec gốc §2, §5.1, §5.5, §6 (thêm 19 component), §11; `CHANGELOG.md` mục 1.0.0 viết lại.
- Test: `tools/ai-gen/test/*.test.ts`, `apps/docs/test/build.test.ts`

**Interfaces:**
- Consumes: mọi task trước.
- Produces trường meta `mantine?: string` (tên component Mantine tương ứng, vd `"Button"`); docs in link `https://mantine.dev/core/<kebab>/`.

- [ ] **Step 1: Test hỏng:**
  - `"llms.txt and rules.md credit Mantine and say to use only AdTRUE classes"`;
  - `"decision tree names every new component"`;
  - `"component pages link their Mantine reference"` (build test: `/components/button/` chứa `mantine.dev/core/button`);
  - `"getting started credits Mantine in vi and en"`.
- [ ] **Step 2: Chạy.** Expected: FAIL.
- [ ] **Step 3: Làm.** Màn demo vẫn trùng khớp HTML↔Next.
- [ ] **Step 4: Chạy** `pnpm check`, cập nhật ảnh mốc màn demo. Expected: PASS.
- [ ] **Step 5: Commit** (khi được phép).

### Task 14: Eval và cổng chất lượng

**Files:**
- Modify: `evals/*/{fixture,solution}` theo class và icon mới (nếu Task 2–3 chưa đổi hết); `evals/results/<ngày>-<đề>.md` (lần chạy mới)

- [ ] **Step 1:** `pnpm vitest run evals`. Expected: PASS (solution mẫu qua với CSS mới).
- [ ] **Step 2:** Chuẩn bị 4 thư mục bằng `pnpm --filter evals prepare-run <đề> <scratch>`, giao mỗi đề cho một agent mới theo `evals/PROMPT.md`, chấm bằng `pnpm --filter evals grade`. Expected: cả 4 đề qua. Đề trượt thì sửa tài liệu theo vòng như M5 (tối đa 3 vòng mỗi đề), ghi kết quả.
- [ ] **Step 3:** `pnpm check` toàn bộ. Expected: exit 0.
- [ ] **Step 4:** `pnpm release:pack`. Expected: 6 tarball + zip 1.0.0, zip có `icons/LICENSE` của Tabler.
- [ ] **Step 5:** Commit (khi được phép). Phát hành 1.0 làm theo Task 11 của kế hoạch M5 (dừng hỏi người dùng trước tag / push).
