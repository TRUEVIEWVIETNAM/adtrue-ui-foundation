# Component đợt 3d: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm bốn component Event calendar, Image preview, AI label, Back to top; làm Structured list bằng `at-table--choice` và Contained list bằng `card` + `list`; dọn catalog (dropped, chuyển sang `3e`); bổ sung ba trang guides.

**Architecture:**
- Bốn component mới theo khuôn đợt 3a–3c: thư mục `packages/css/src/components/<tên>/` (CSS, `meta.ts`, ví dụ `basic`, `states`, `longtext`), behavior trong `packages/js/src/behaviors/` khi cần, React trong `packages/react/src/components/`.
- Event calendar không có behavior: server render bảng, popover "+N" dùng behavior `popover` có sẵn. React tính tuần bằng một hàm thuần `monthWeeks` để test riêng.
- AI label là biến thể của Toggletip (dùng lại behavior `toggletip`); Back to top và Image preview có behavior riêng.
- Structured list và Contained list chỉ thêm CSS và ví dụ vào `table` và `list`.

**Tech Stack:** CSS thuần (`@layer`), TypeScript, React 19, Astro/Starlight, vitest, Playwright, pnpm monorepo.

**Spec:** `docs/superpowers/specs/2026-12-18-components-3d-design.md`. Spec chung của bước 3: `2026-12-17-missing-components-design.md` (mục 3, định nghĩa xong).

## Global Constraints

- **Giữ nguyên Global Constraints của kế hoạch 3a và 3c** (`docs/superpowers/plans/2026-12-17-components-3a.md`, `2026-12-17-components-3c.md`):
  - tiền tố `at-` và `--at-`; state viết bằng thuộc tính; AA ở cả nền sáng và tối; không tải tài nguyên ngoài; tên giữ tiếng Anh;
  - `style` inline chỉ đặt biến tuỳ chỉnh; dữ liệu ví dụ là dữ liệu AdTRUE thật, tiếng Việt; mọi ví dụ HTML có bản React cùng tên;
  - id do behavior sinh có dạng `at-<tên>-<N>`; link trong ví dụ HTML tương đối hoặc `#`; chữ tiếng Việt trong meta tiếng Anh nằm trong ngoặc kép; helper ví dụ React trong `packages/react/examples/_shared/*.tsx`;
  - `ai/` chỉ sinh bằng `pnpm ai`; không commit khi chưa được yêu cầu.
- **Thứ tự build trước test trình duyệt:** sửa JS thì build `@adtrue/js` rồi `@adtrue/css`; sửa React thì build `@adtrue/react` rồi `build:harness`; sửa guides hay ví dụ thì build lại docs. Không giấu output build (`>/dev/null`): lỗi `tsc` từng làm build hỏng âm thầm. Kiểm `ls -laT packages/css/dist/adtrue.js` sau build JS.
- **Nhóm meta** (giá trị `group` thật trong repo): `event-calendar` và `image-preview` thuộc `data`; `ai-label` thuộc `feedback`; `back-to-top` thuộc `navigation`. Bốn component được thêm vào `STEP3_COMPONENTS` (`packages/css/src/registry/types.ts`).
- **Test `examples.spec` chạy không JS:** phần tử có thuộc tính `data-at-*` (trừ `data-at-js-only`, `data-at-longtext`) mà bị `display:none` sẽ bị báo. Back to top dùng `data-at-js-only hidden`.
- **Sự kiện:** Image preview phát `at:change { index: number, href: string }` và `at:openchange { open: boolean }` (cả hai đã có trong kiểu `emit` của `core.ts`; không thêm sự kiện mới).
- **Test cũ của `table`, `list`, `toggletip`, `media-thumb`:** chạy trước Task 3, Task 4, Task 5 và ghi số test pass vào ledger; sau task không được giảm. Ví dụ HTML cũ của các component đó không đổi.
- **File test mới:** `packages/css/test/browser/new-3d.spec.ts`, `packages/lint/test/components-3d.test.ts`.

## Review Focus

1. **Event calendar với tháng bắt đầu Chủ nhật và tháng 2 năm nhuận** (2027-08 bắt đầu Chủ nhật, 2028-02 có 29 ngày): `monthWeeks` trả đủ tuần, tuần đầu là thứ Hai trước ngày 1, mỗi tuần 7 ngày, không thừa một tuần trống ở cuối. Test ở Task 6.
2. **Sự kiện nhiều ngày vắt qua đầu hoặc cuối tháng** (bắt đầu 28/12, kết thúc 03/01): React hiện sự kiện ở mọi ngày trong lưới thuộc khoảng đó, kể cả ngày `data-outside`, và không hiện ở ngày ngoài khoảng. Test ở Task 6.
3. **Image preview khi một ảnh trong nhóm không tải được**: hiện "Không tải được ảnh" và link ảnh gốc; ← → vẫn chuyển được sang ảnh khác và ảnh đó hiện bình thường (thông báo lỗi biến mất). Test ở Task 5.
4. **Back to top khi trang ngắn hơn 2 màn hình**: nút không bao giờ hiện; khi trang dài ra sau lúc tải (nội dung nạp thêm) thì nút hiện khi cuộn quá mốc. Test ở Task 2.
5. **Structured list trong form gửi đi**: radio của dòng chọn có `name`/`value` và được gửi bằng form; bấm vào link hay nút bên trong dòng không đổi lựa chọn. Test ở Task 4.

---

### Task 1: Catalog, giá trị `3e` và văn bản coverage

**Files:**
- Modify: `packages/css/src/registry/catalog.ts`, `packages/css/test/catalog.test.ts`, `tools/ai-gen/src/generate.ts`, `tools/ai-gen/test/generate.test.ts`, `apps/docs/src/content/docs/foundations/coverage.mdx`, `apps/docs/src/content/docs/vi/foundations/coverage.mdx`.

**Interfaces:**
- Produces: kiểu `status` của catalog thêm `"3e"`. Các task sau tự chuyển dòng của mình sang `have`.

- [ ] **Step 1: Viết test hỏng** trong `catalog.test.ts`:
  - có đúng ba dòng `3e`: `ColorPicker`, `Mentions`, `Tour` (đều `ant`);
  - `Carousel` và `FloatButton` là `dropped`, có `reason.vi` và `reason.en` không rỗng; lý do của `FloatButton` nhắc "Back to top";
  - vẫn còn dòng `3d` (sẽ đổi ở Task 8).

  Trong `generate.test.ts`: coverage có `| Tour | ant | 3e |`, và câu giải thích chứa "`3a`–`3e`".

  Run: `pnpm vitest run packages/css/test/catalog.test.ts tools/ai-gen`
  Expected: FAIL.

- [ ] **Step 2: Làm.** Đổi các dòng catalog; lý do:
  - Carousel: vi "Sản phẩm không có màn xem trước playlist chạy lần lượt.", en "No AdTRUE screen plays a playlist preview in turn.";
  - FloatButton: vi "Nút nổi kiểu app di động không hợp màn quản trị; nút lên đầu trang dùng Back to top.", en "App-style floating buttons do not fit admin screens; use Back to top to return to the top."
  Sửa câu "`3a`–`3d` is planned" trong `generate.ts` và "3a–3d" trong hai trang `coverage.mdx` thành `3e`.

  Run: lệnh Step 1. Expected: PASS (dòng "repo ai/ is up to date" sẽ hỏng tới Task 8: ghi vào ledger).

### Task 2: Back to top và icon `arrow-up`

**Files:**
- Create: `packages/css/src/components/back-to-top/{back-to-top.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`, `packages/js/src/behaviors/back-to-top.ts`, `packages/react/src/components/back-to-top.tsx`, `packages/react/examples/back-to-top/*.tsx`.
- Modify: `packages/icons/icons.json` và `packages/icons/src/names.ts` (thêm `arrow-up`, rồi build icons), `components/index.ts`, `registry/types.ts`, `js/src/lib.ts`, react `index.ts`.
- Test: `new-3d.spec.ts` (mới), `components-3d.test.ts` (mới), `packages/react/test/components.test.tsx`.

**Interfaces:**
- Produces behavior `backToTop`, selector `[data-at-back-to-top]`: mốc hiện là `2 * innerHeight` tính từ đầu trang; đích lấy từ `href` (`#top` mặc định).
- React: `BackToTop({ target = "top", label = "Lên đầu trang" })`.

- [ ] **Step 1: Viết test hỏng** (`new-3d.spec.ts`, describe "back to top"), trên một trang thử cao 5 màn hình:
  - không JS: nút ẩn;
  - có JS: ẩn ở đầu trang; cuộn tới `2.5 * innerHeight` thì hiện; cuộn về đầu thì ẩn;
  - bấm thì `scrollY` về 0 và `document.activeElement` là phần tử `#top`;
  - `prefers-reduced-motion: reduce` (`page.emulateMedia`): ngay sau khi bấm `scrollY` đã là 0;
  - có `at-shell--bottom-nav` ở 375px: mép dưới của nút nằm trên mép trên của bottom nav;
  - Review Focus 4: trang ngắn (1,5 màn hình) thì cuộn hết cỡ nút vẫn ẩn; nối thêm nội dung cho trang dài 5 màn hình rồi cuộn quá mốc thì nút hiện.

  `components-3d.test.ts`: `at-back-to-top` thiếu `aria-label` thì `AT-ARIA-01`; đủ thì im lặng.

  Run: `pnpm vitest run packages/lint/test/components-3d.test.ts && pnpm exec playwright test packages/css/test/browser/new-3d.spec.ts -g "back to top"`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §6.** Hiện/ẩn bằng `IntersectionObserver` trên một mốc sinh ra (`generated(span)`, `position: absolute; top: 200vh`, chiều cao 1px); `ResizeObserver` không cần vì mốc nằm trong luồng tài liệu. Nút 44px tròn (`--at-radius-full`), `--at-shadow-sm`. Meta: luật `aria` cho `.at-back-to-top` cần `aria-label`; `refs: { ant: "FloatButton.BackTop", carbon: "—", mantine: "Affix" }`. Ví dụ `basic` là trang báo cáo dài có `h1#top tabindex=-1`.

  Run: lệnh Step 1, cộng `pnpm vitest run packages/js packages/react packages/css/test packages/lint`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual** (`tests/visual -g back-to-top`, chạy hai lần) và chụp ảnh xem bằng mắt.

### Task 3: AI label, `at-field--ai` và AT-AI-01

**Files:**
- Create: `packages/css/src/components/ai-label/{ai-label.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`, `packages/react/src/components/ai-label.tsx`, `packages/react/examples/ai-label/*.tsx`.
- Modify: `packages/css/src/components/form-field/form-field.css` và `meta.ts` (modifier `ai`), `packages/lint/src/components.ts` (luật mới), `packages/react/src/components/form-field.tsx` (prop `ai`), `components/index.ts`, `registry/types.ts`, react `index.ts`; demo `apps/demo-html/screens/assistant-panel.html`, `report.html` và bản `demo-next` tương ứng.
- Test: `new-3d.spec.ts`, `components-3d.test.ts`, `packages/react/test/components.test.tsx`, `tests/screens.parity.spec.ts` (tự chạy).

**Interfaces:**
- Produces luật `AT-AI-01` (thêm vào union `ruleId` của `packages/lint/src/components.ts`).
- React: `AILabel({ children, size?: "sm", label = "Nội dung do AI tạo: xem giải thích" })`, `FormField` thêm `ai?: boolean`.

- [ ] **Step 1: Viết test hỏng.**
  - `components-3d.test.ts`, AT-AI-01: `at-ai-label` có `at-toggletip__content` rỗng thì báo; `summary` thiếu `aria-label` hoặc `aria-label` không bắt đầu bằng "Nội dung do AI" / "AI-generated" thì báo; markup đủ thì im lặng.
  - `new-3d.spec.ts`, describe "ai label": Enter mở, Esc đóng và trả focus về nút; viên "AI" có tương phản chữ/nền ≥ 4.5 và viền ≥ 3 với nền trang ở cả sáng và tối; cỡ `--sm` cao 16px; `at-field--ai` có viền trái 2px khác màu viền thường.

  Run: `pnpm vitest run packages/lint/test/components-3d.test.ts && pnpm exec playwright test packages/css/test/browser/new-3d.spec.ts -g "ai label"`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §5.** `refs: { ant: "—", carbon: "AI label", mantine: "—" }`. Ví dụ `basic`: đoạn tóm tắt báo cáo 7 ngày có AI label cạnh tiêu đề; `states`: cỡ `sm` trong nhãn trường "Mô tả chiến dịch" có `at-field--ai`, và trong `at-message__author` của trợ lý. Demo: thêm AI label ở tin nhắn trợ lý (`assistant-panel`) và đoạn tóm tắt của `report`; cập nhật ảnh mẫu visual của hai màn này.

  Run: lệnh Step 1, cộng `pnpm vitest run packages/js packages/react packages/css/test packages/lint`, cộng `pnpm exec playwright test tests/screens.parity.spec.ts tests/screens.flows.spec.ts -g "assistant-panel|report"` (build lại demo và docs trước).
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual** cho `ai-label` và hai màn demo, chạy hai lần; xem bằng mắt.

### Task 4: Structured list (`at-table--choice`) và Contained list

**Files:**
- Create: `packages/css/src/components/table/examples/choice.html`, `packages/css/src/components/list/examples/contained.html`, `packages/react/examples/table/choice.tsx`, `packages/react/examples/list/contained.tsx`.
- Modify: `table.css`, `table/meta.ts` (modifier `choice`, element `choice`, ví dụ, `refs` thêm carbon Structured list), `list.css` (hoặc `card.css`: quy tắc `at-card--flush > at-list`), `list/meta.ts` (ví dụ, `refs` thêm carbon Contained list), `packages/react/src/components/table.tsx` (`Table choice`, `TableChoiceCell`), `catalog.ts` (Structured list → `have` `table`, Contained list → `have` `list`).
- Test: `new-3d.spec.ts`, `packages/react/test/components.test.tsx`.

**Interfaces:**
- React: `Table` thêm `choice?: boolean`; `TableChoiceCell({ name, value, label, defaultChecked?, checked?, onChange? })` render `td.at-table__choice > input[type=radio]`.

- [ ] **Step 1: Viết test hỏng** (describe "structured list" và "contained list"):
  - bấm vào ô chữ giữa dòng thứ hai thì radio dòng đó `checked`; ↓ chuyển lựa chọn sang dòng sau (radio gốc);
  - dòng chọn có nền khác dòng thường và viền trái 2px primary;
  - Review Focus 5: bọc bảng trong `form`, chọn dòng hai rồi đọc `new FormData(form).get(name)` bằng giá trị dòng hai; bấm link "Xem chi tiết" trong dòng ba không đổi lựa chọn;
  - 375px: radio nằm trong thẻ, ở hàng đầu thẻ;
  - contained: không có viền đôi giữa `at-card` và `at-list` (viền ngoài của `at-list` bằng 0); header dính khi khung `max-height` cuộn.

  Run: `pnpm exec playwright test packages/css/test/browser/new-3d.spec.ts -g "structured list|contained list"`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §3–4.** Phủ dòng bằng `::after` của `label` trong ô đầu (`position: absolute; inset: 0` trên `tr` có `position: relative`); link và nút trong dòng có `position: relative; z-index: 1` để vẫn bấm được. Ví dụ `choice`: chọn gói phát (Cơ bản, Tiêu chuẩn, Doanh nghiệp) với cột số màn hình, dung lượng, giá; `contained`: "Màn hình trong nhóm Tầng 1" có nút "Thêm màn hình" và ô tìm.

  Run: lệnh Step 1, cộng `pnpm vitest run packages/react packages/css/test packages/lint`, cộng `pnpm exec playwright test packages/css/test/browser packages/react/test/browser tests/visual -g "table|Table|list|List"`.
  Expected: PASS; số test cũ của `table` và `list` không giảm.

### Task 5: Image preview

**Files:**
- Create: `packages/css/src/components/image-preview/{image-preview.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`, `packages/js/src/behaviors/image-preview.ts`, `packages/react/src/components/image-preview.tsx`, `packages/react/examples/image-preview/*.tsx`, fixture `packages/react/test/browser/fixtures/image-preview-controlled.tsx`.
- Modify: `packages/react/src/components/media-thumb.tsx` (`MediaFrame` nhận `href` và `previewGroup`: có `href` thì render `a`), `components/index.ts`, `registry/types.ts`, `catalog.ts` (Image → `have` `image-preview`), `js/src/lib.ts`, react `index.ts`.
- Test: `new-3d.spec.ts`, `components-3d.test.ts`, `controlled.spec.ts`, `components.test.tsx`.

**Interfaces:**
- Produces behavior `imagePreview`, selector `[data-at-preview]`. Dialog dùng chung một trang, id `at-image-preview-1`. `controllers`: `setOpen(open)`, `setValue(index)`.
- React: `ImagePreview({ open?, onOpenChange?, index?, onIndexChange?, images: { src, alt, caption? }[] })`; `MediaFrame` có `href` + `previewGroup` thì là link có `data-at-preview`.

- [ ] **Step 1: Viết test hỏng** (describe "image preview"), ví dụ `basic` có 8 ảnh cùng nhóm:
  - không JS: link khung trỏ tới ảnh gốc, bấm thì điều hướng tới file;
  - bấm ảnh 2: dialog mở (`open`), focus ở nút "Đóng", bộ đếm "2 / 8", chú thích bằng `figcaption`;
  - → ra "3 / 8"; End ra "8 / 8" và nút "Ảnh sau" `disabled`; Home ra "1 / 8" và "Ảnh trước" `disabled`;
  - Esc đóng, focus về link ảnh 2;
  - nhóm một ảnh (ví dụ `states`): không có nút trước/sau;
  - Review Focus 3: ảnh 4 trỏ tới file không tồn tại thì hiện "Không tải được ảnh" và link "Mở ảnh gốc"; → sang ảnh 5 thì ảnh hiện, thông báo biến mất;
  - nền dialog tối ở cả hai chế độ; chữ và nút trên nền đó đạt AA.

  `components-3d.test.ts`: `[data-at-preview]` không phải `a[href]` thì `AT-ARIA-01`.
  `controlled.spec.ts`: `ImagePreview index={0}` mà cha không nhận thay đổi thì sau → bộ đếm vẫn "1 / 3".

  Run: `pnpm vitest run packages/lint/test/components-3d.test.ts && pnpm exec playwright test packages/css/test/browser/new-3d.spec.ts packages/react/test/browser/controlled.spec.ts -g "image preview|ImagePreview"`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §2.** Dialog là `dialog` gốc mở bằng `showModal()`, nút dùng `at-icon-btn` (icon `chevron-left`, `chevron-right`, `x`, `external-link`), spinner khi `img` chưa `load`. Nền dùng biến riêng `--at-image-preview-backdrop` (mặc định gần đen, giữ nguyên khi `data-theme="light"`). `refs: { ant: "Image", carbon: "—", mantine: "—" }`. Ví dụ `basic`: thư viện media 8 ảnh; `states`: nhóm một ảnh và ảnh hỏng; `longtext`: chú thích dài.

  Run: lệnh Step 1, cộng `pnpm vitest run packages/js packages/react packages/css/test packages/lint`, cộng `pnpm exec playwright test packages/react/test/browser tests/visual -g "media|image"`.
  Expected: PASS; test cũ của `media-thumb` không giảm.

- [ ] **Step 3: Ảnh mẫu visual** (ảnh dialog mở, sáng và tối, 1280 và 360), chạy hai lần; xem bằng mắt.

### Task 6: Event calendar

**Files:**
- Create: `packages/css/src/components/event-calendar/{event-calendar.css,meta.ts,examples/basic.html,examples/states.html,examples/longtext.html}`, `packages/react/src/utils/month-weeks.ts`, `packages/react/src/components/event-calendar.tsx`, `packages/react/examples/event-calendar/*.tsx`, `packages/react/test/month-weeks.test.ts`.
- Modify: `components/index.ts`, `registry/types.ts`, `catalog.ts` (Calendar → `have` `event-calendar`), react `index.ts`, `schedule/meta.ts` và `date-picker/meta.ts` (`avoid` trỏ sang `event-calendar` cho việc xem theo tháng).
- Test: `month-weeks.test.ts`, `new-3d.spec.ts`, `components-3d.test.ts`, `components.test.tsx`.

**Interfaces:**
- Produces `monthWeeks(month: string /* "YYYY-MM" */): string[][]`: mảng tuần, mỗi tuần 7 ngày `"YYYY-MM-DD"`, thứ Hai đầu tuần, chỉ gồm các tuần có ít nhất một ngày của tháng.
- React: `EventCalendar({ month, events: { id, title, start, end?, href, color?: 1..8 }[], today?, maxPerDay = 3, labels?, onMonthChange? })`.

- [ ] **Step 1: Viết test hỏng.**
  - `month-weeks.test.ts`:
    - `monthWeeks("2027-01")`: tuần đầu bắt đầu `"2026-12-28"`, 5 tuần, tuần cuối kết thúc `"2027-01-31"`;
    - Review Focus 1: `"2027-08"` (ngày 1 là Chủ nhật) có tuần đầu bắt đầu `"2027-07-26"` và 6 tuần; `"2028-02"` có ngày `"2028-02-29"` và tuần cuối kết thúc `"2028-03-05"`; mọi tuần dài 7.
  - `components.test.tsx`, Review Focus 2: sự kiện 28/12/2026 – 03/01/2027 trong tháng 2027-01 xuất hiện ở các ô 28/12 … 03/01 (kể cả ô `data-outside`) và không có ở ô 04/01.
  - `new-3d.spec.ts`, describe "event calendar" (ví dụ `basic` là tháng 1/2027):
    - `th` đầu là "T2"; ô 18/12/2026 không có; ô hôm nay có `aria-current="date"` (ví dụ đặt cố định ngày 15/01/2027);
    - ô có 5 sự kiện hiện 3 sự kiện và "+2 sự kiện"; không JS mở `details` thì thấy đủ 5;
    - mọi ô trong một hàng cao bằng nhau với tên chiến dịch dài (`longtext`);
    - khung rộng 500px: bảng ẩn, danh sách chỉ gồm ngày có sự kiện, mỗi ngày có tiêu đề đầy đủ ("Thứ Sáu, 15/01/2027");
    - chấm màu của 8 màu đạt 3:1 với nền ô ở cả sáng và tối.
  - `components-3d.test.ts`: lưới thiếu `th[scope=col]` hoặc ô ngày thiếu `time[datetime]` thì `AT-ARIA-01`.

  Run: `pnpm vitest run packages/react/test/month-weeks.test.ts packages/react/test/components.test.tsx packages/lint/test/components-3d.test.ts && pnpm exec playwright test packages/css/test/browser/new-3d.spec.ts -g "event calendar"`
  Expected: FAIL.

- [ ] **Step 2: Làm theo spec §1.** Danh sách agenda dưới 600px dựng từ chính bảng bằng CSS (`display: block` cho `table`, `tr`, `td`; ẩn `thead` và ô không có sự kiện bằng `:not(:has(.at-event-calendar__event))`); tiêu đề ngày đầy đủ là `span.at-event-calendar__day-label` có sẵn trong mỗi ô, chỉ hiện ở chế độ danh sách. Màu sự kiện lấy từ token phân loại `--at-color-category-<N>` mà `swatch` dùng (chấm màu); chữ giữ `--at-color-text`. `refs: { ant: "Calendar", carbon: "—", mantine: "—" }`. Ví dụ `states`: tháng trống (thông báo "Chưa có chiến dịch trong tháng này" bằng `at-empty-state` nhỏ), ô hôm nay, ô nhiều sự kiện.

  Run: lệnh Step 1, cộng `pnpm vitest run packages/react packages/css/test packages/lint`, cộng `pnpm exec playwright test packages/react/test/browser tests/visual -g "event|calendar"`.
  Expected: PASS.

- [ ] **Step 3: Ảnh mẫu visual** (sáng, tối, 1280 và 360), chạy hai lần; xem bằng mắt.

### Task 7: Guides

**Files:**
- Modify: `guides/ui-patterns/data-tables/{vi,en}.md`, `guides/ui-patterns/overflow-content/{vi,en}.md`, `guides/foundations/content/{vi,en}.md`, `meta.ts` của ba trang (thêm `components` mới vào "Built from"), `apps/docs/test/build.test.ts`.

- [ ] **Step 1: Viết test hỏng** trong `build.test.ts`: trang Data tables (hai thứ tiếng) có link tới `components/event-calendar/` và `components/schedule/` trong cùng một bảng; trang Overflow content có link `components/back-to-top/`; trang Content có link `components/ai-label/`.

  Run: `pnpm vitest run apps/docs/test/build.test.ts`
  Expected: FAIL.

- [ ] **Step 2: Viết nội dung theo spec §7**, quy tắc dạng `- **…**`, cả hai thứ tiếng cùng mục và cùng ví dụ.

  Run: lệnh Step 1, cộng `pnpm vitest run tools/guides`, cộng `pnpm exec playwright test tests/docs.a11y.spec.ts`.
  Expected: PASS.

### Task 8: Sinh `ai/`, changeset, kiểm toàn bộ

- [ ] **Step 1:** `pnpm ai`. Viết `.changeset/components-3d.md` (minor cho `css`, `js`, `lint`, `react`, như changeset 3a đã làm khi thêm icon `external-link`): bốn component mới, `at-table--choice`, Contained list, `at-field--ai`, `AT-AI-01`, icon `arrow-up`, catalog (`3e`, dropped).
- [ ] **Step 2:** `catalog.test.ts`: không còn dòng `3d`, còn dòng `3e`. `generate.test.ts`: chọn mốc mới, ví dụ `| Calendar | ant | have | [event-calendar](../components/event-calendar.md) |`.
  Run: `pnpm vitest run tools/ai-gen packages/css/test/catalog.test.ts`
  Expected: PASS.
- [ ] **Step 3:** Xoá `packages/css/test/browser/zz-*.spec.ts` nếu có. Chạy `pnpm check` ở nền, ghi exit code thật (`; echo "exit $?"`).
  Expected: `exit 0`.
- [ ] **Step 4:** `grep -c '"3d"' packages/css/src/registry/catalog.ts`
  Expected: 1 (chỉ dòng khai kiểu).

## Các chỗ kế hoạch khác spec

- **Nhóm meta:** spec ghi "data display"; repo không có nhóm đó nên Event calendar và Image preview vào nhóm `data`.
- **Hàm `monthWeeks` chỉ ở React** (`packages/react/src/utils/month-weeks.ts`); recipe cho Go và PHP mà spec §9 nhắc để sang đợt sau, vì repo chưa có recipe nào chứa mã tính ngày. Ví dụ HTML là tháng 1/2027 render sẵn.
- **Mốc hiện Back to top** dùng một phần tử mốc sinh ra ở `200vh` thay cho tính `scrollY` theo cuộn, đúng ý "không nghe scroll" của spec.
