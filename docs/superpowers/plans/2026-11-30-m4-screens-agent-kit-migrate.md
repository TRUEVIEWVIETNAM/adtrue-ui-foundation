# M4 (màn demo, Agent kit, hướng dẫn chuyển từ Tabler): kế hoạch triển khai

> **Cho agent thực thi:** BẮT BUỘC dùng sub-skill superpowers:subagent-driven-development (khuyến nghị) hoặc superpowers:executing-plans để làm theo kế hoạch này từng task. Các bước dùng checkbox (`- [ ]`) để theo dõi.

**Mục tiêu:** Ghép các component thành 10 màn demo hoàn chỉnh (HTML và Next.js), thêm bộ component "Agent kit" cho giao diện trợ lý AI, và viết bộ tài liệu dựng trang cho AI: `patterns/`, `examples/`, `recipes/`, hướng dẫn chuyển từ Tabler/Bootstrap kèm `migrate-map.json`, mẫu FAPI và `adtrue-ui check --migrate`. Chặng kết thúc khi một AI chỉ đọc `ai/` chuyển được trang Drupal mẫu và qua `check --migrate`.

**Kiến trúc:**
- **Màn demo HTML** là trang tĩnh trong `apps/demo-html/screens/`, chỉ ghép class của registry (không CSS riêng, không style inline). Dữ liệu giả lập DOOH viết thẳng trong file.
- **Màn demo Next.js** nằm trong `apps/demo-next/app/screens/<trang>/page.tsx`, dựng bằng `@adtrue/react`, render ra đúng DOM của bản HTML. Hai bản được so DOM và so pixel như ở M3.
- **Agent kit** là nhóm component thứ 8 (`agent`), đi đúng đường ống đã có: `meta.ts` → CSS → ví dụ HTML → behavior `@adtrue/js` → React → docs và `ai/` sinh tự động.
- **Tài liệu dựng trang** (`patterns/`, `recipes/`) viết tay trong `tools/ai-gen/templates/`. Bộ sinh `ai/` chép chúng ra, thêm header phiên bản, và gắn link tới màn demo tương ứng. Mọi đoạn code trong tài liệu được chạy qua `adtrue-ui check` trong test.
- **Chuyển từ Tabler:**
  - `migrate-map.json` là nguồn duy nhất cho linter (`check --migrate`) và cho tài liệu.
  - Mẫu Drupal 7 (`template.php`, `page.tpl.php`, `Drupal.behaviors`) được chạy thật bằng PHP CLI qua một bộ giả lập API Drupal tối thiểu, rồi lint HTML đầu ra.

**Công nghệ:** HTML tĩnh, Next.js 15.5, React 19, TypeScript, Playwright (+ axe, pixelmatch), Vitest, PHP CLI (đã có PHP 8.5 trên máy và trên `ubuntu-latest`; mẫu Drupal phải chạy được cả PHP 5.6/7.x).

**Spec:** `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md`, chặng **M4** ở §10, cùng §5.6 (bộ file `ai/`, hướng dẫn chuyển dần, eval), §7 (màn demo), §8 (trang docs) và §9 (kiểm trùng khớp). Agent kit là **yêu cầu mới của PO ngày 30/11/2026** ("nhớ tạo cả bộ component agent kit, kiểu chat, file, output"). Task 0 ghi yêu cầu này vào spec trước khi làm.

**M1–M3 đã xong**, đang ở `main` (commit mới nhất `1962b8b`). Làm trên nhánh `feat/m4-screens` cắt từ `main`.

## Quyết định thay builder

- **Danh sách Agent kit (12 component)**, rút từ giao diện trợ lý đang chạy trong Cloud (`adtrue_ai/css/assistant.css`, `js/assistant.js`, nhánh `release/app`). Các khối đó gồm bong bóng chat, tool trace, đề xuất hành động, file Excel xuất ra, gợi ý, đánh giá, lịch sử, chọn màn hình. Mỗi khối được chuẩn hoá thành một component:

  | Component (`name`) | Class gốc | Tương tác | Dùng cho |
  |---|---|---|---|
  | `chat` | `at-chat` | có (`chat`) | Khung hội thoại: đầu, nhật ký tin nhắn (`role="log"`), ô soạn, ghi chú chân. Ba dạng: trang (mặc định), `--panel` (gắn bên phải), `--launcher` (nút nổi mở panel). |
  | `message` | `at-message` | không | Một tin nhắn: `--user` / `--assistant` / `--system`, avatar, thân, thời gian, hàng thao tác. Đang stream: `data-state="streaming"` (con trỏ nhấp nháy, tôn trọng reduced motion). Lỗi: `data-state="error"`. |
  | `prose` | `at-prose` | không | Nội dung câu trả lời render từ Markdown: đoạn, danh sách, tiêu đề, bảng, trích dẫn, `code` trong dòng. Lớp duy nhất được phép tạo kiểu thẻ con trần (`p`, `ul`, `table`…). |
  | `code-block` | `at-code` | có (`copy`) | Khối code đầu ra: nhãn ngôn ngữ, nút chép (`data-at-copy`), cuộn ngang. |
  | `tool-call` | `at-tool-call` | không (dùng `<details>`) | Một bước gọi công cụ: tên, trạng thái (`running` / `done` / `error`) bằng chấm trạng thái, thời gian, đầu vào/đầu ra mở rộng được. Nhiều bước xếp trong `at-tool-call__group`. |
  | `attachment` | `at-attachment` | không | File đính kèm trong ô soạn hoặc trong tin nhắn: icon theo loại, tên, cỡ, tiến độ, nút bỏ; ảnh có thumbnail. |
  | `file-card` | `at-file-card` | không | File do agent tạo ra (báo cáo Excel, CSV, PDF): tên, định dạng, cỡ, nút tải. |
  | `proposal` | `at-proposal` | không | Agent đề xuất một hành động cần người duyệt: tiêu đề, lý do, phạm vi ảnh hưởng, nút Duyệt / Bỏ qua, ghi chú kết quả (`data-state="approved|rejected"`). |
  | `suggestions` | `at-suggestions` | không | Hàng gợi ý câu hỏi nhanh (nút dạng chip). |
  | `feedback` | `at-feedback` | có (`feedback`) | Thích / không thích một câu trả lời (`aria-pressed`), lý do tuỳ chọn. Phát `at:change` với `{ value: "up" \| "down" \| null }`. |
  | `composer` | `at-composer` | có (`composer`) | Ô soạn: textarea tự giãn, nút đính kèm, nút Gửi / Dừng, menu lệnh "/" (dùng lại `listbox`), gợi ý giới hạn ký tự. Enter gửi, Shift+Enter xuống dòng, đang chạy thì nút Gửi thành Dừng. Phát `at:submit` `{ value: string }` và `at:stop`. |
  | `conversation-list` | `at-conversations` | không | Danh sách hội thoại cũ: tiêu đề, thời gian, mục hiện tại (`aria-current`), nút xoá. |

  Phần không tạo component mới mà dùng cái đã có:
  - Chọn màn hình trong câu hỏi: `multi-select` / `combobox`.
  - Hạn mức, chi phí: `progress`, `stat-strip`.
  - Biểu đồ, bảng trong câu trả lời: `chart`, `table` đặt trong `at-prose`.
  - Chuyển cho người thật: `alert` + `form-field`.
- **Thêm component `auth-layout`** (`at-auth`: khối thương hiệu navy + cột form). §7 có màn Đăng nhập nhưng §6 chưa có component cho nó, và quy tắc hướng nhìn đã cho phép màu navy ở "sign-in brand panel".
- **Màn Cài đặt dùng `tabs` ngang làm menu phụ.** Không tạo component sub-nav dọc mới. Khi PO muốn menu dọc, thêm `--vertical` cho `tabs` sau.
- **10 màn demo, 14 trang:**
  - 9 màn của spec, cộng màn 10 "Trợ lý AI" cho Agent kit.
  - Màn 9 có 4 trang: trống, 403, 404, 500.
  - Mã trang: `login`, `dashboard`, `list`, `detail`, `form`, `settings`, `report`, `media`, `empty`, `error-403`, `error-404`, `error-500`, `assistant`, `assistant-panel`. `assistant-panel` là trang Tổng quan có panel trợ lý mở bên phải.
- **Đường dẫn tài nguyên trong trang HTML là tương đối** (`../adtrue-ui/adtrue.css`). Nhờ vậy cùng một file chạy được trên harness (`/screens/` cạnh `/adtrue-ui/`), trong docs dưới base path, và khi AI chép từ `ai/examples/`.
- **Sáng/tối của màn demo** theo `prefers-color-scheme`; test dùng `colorScheme` của Playwright. Docs ép bằng `data-theme` trên `<html>` của iframe.
- **`check --migrate`:** lỗi mới `AT-MIGRATE-01` (class, biến CSS, icon cũ còn sót) chỉ bật khi có `--migrate`. Ở chế độ này mã thoát khác 0 khi còn lỗi. JSON đổi thành `{ findings, progress: { files, clean } }`. Chế độ thường giữ nguyên dạng mảng như cũ.
- **Mẫu Drupal 7 viết theo cú pháp PHP 5.6** (không `??`, không kiểu vô hướng, không `fn`, không `[]` cho mảng). Test kiểm cú pháp này bằng regex, vì máy và CI chỉ có PHP 8.

## Global Constraints

- Biến CSS có tiền tố `--at-`, class có tiền tố `at-`. Component mới: mỗi rule một class, không layer, giá trị chỉ lấy từ token.
- Không tải tài nguyên ngoài lúc chạy: không `http(s)://` trong `url()`, `@import`, `src`, `href` của font, icon, CSS, ảnh demo.
- Font Inter (vietnamese, latin, latin-ext), số `tnum`; dự phòng "Hiragino Sans", "Yu Gothic", "Noto Sans JP".
- Giá trị đã chốt: primary `#5b3cc4`, navy thanh bên `#1b1440`, nền ~`#fafafa`, bề mặt `#fff`, viền ~`#e4e4e7`, bo góc 6/8/12px, khoảng cách bội 4px, chữ thân 14px, bảng 13px, tiêu đề 20–24px.
- Hướng nhìn "enterprise, tiết chế":
  - không tô màu khối, không gradient ngoài logo, không bóng ở trạng thái tĩnh;
  - màu trạng thái chỉ là chấm hoặc chữ;
  - bong bóng chat của người dùng **không** tô màu primary đậm: nền `--at-color-surface-selected`, chữ thường.
- Mọi cặp chữ/nền đạt WCAG AA (4.5:1 cho chữ; 3:1 cho viền focus và đồ hoạ).
- Mọi `package.json` mới có `"private": true` và `"license": "UNLICENSED"`.
- File trong `ai/` viết bằng tiếng Anh và sinh tự động (`pnpm ai`). Docs và kế hoạch viết bằng tiếng Việt.
- TDD; `pnpm check` xanh trước khi báo xong. Không commit khi PO chưa cho phép.
- Màn demo phải sạch `adtrue-ui check` (0 lỗi) và sạch axe (WCAG 2 A/AA).

## Review Focus

1. **Điện thoại 360px:** không màn nào được cuộn ngang. Sidebar phải thành drawer, bảng xếp thành thẻ, ô soạn chat không bị bàn phím ảo che nút Gửi. Test chung ở Task 5 chạy cho mọi trang: `scrollWidth <= clientWidth` ở 360px.
2. **Chat đang stream mà người dùng cuộn lên đọc lại:** nhật ký không được tự nhảy xuống cuối. Chỉ tự cuộn khi người dùng đang ở sát cuối. Test ở Task 3.
3. **`check --migrate` gặp PHP trộn trong thuộc tính** (`class="btn <?php print $classes; ?>"`) hoặc mảng FAPI (`'#attributes' => array('class' => array('btn', 'btn-primary'))`): phải bắt được class cũ, không báo nhầm biểu thức PHP, không crash. Test ở Task 11.
4. **Form Drupal chưa bật chuyển đổi** phải giữ nguyên markup cũ (`form-item`, `form-control`). Chỉ form bật theo `form_id` hoặc `#attributes` mới ra markup `at-`. Test ở Task 13.
5. **Docs dưới base path `/ui/`:** `src` của iframe màn demo và link tới code phải có base. Test "base path respected" sẵn có quét mọi `href`/`src` (iframe cũng thuộc diện này). Task 9 thêm trang màn demo vào phạm vi quét và thêm một assertion riêng cho iframe.

---

### Task 0: Ghi Agent kit và màn 10 vào spec

**Files:** Sửa `docs/superpowers/specs/2026-11-30-adtrue-ui-foundation-design.md` (§6, §7, §10).

- [ ] **Bước 1:** Thêm vào §6 dòng nhóm "Agent kit (trợ lý AI)" liệt kê 12 component ở bảng trên, ghi "PO yêu cầu 30/11/2026". Thêm `auth-layout` vào nhóm Bố cục.
- [ ] **Bước 2:** Thêm vào §7 màn "10. Trợ lý AI: trang hội thoại (lịch sử, tin nhắn có tool call, file xuất ra, đề xuất hành động, ô soạn) và panel trợ lý gắn bên phải trang Tổng quan". Sửa dòng M4 ở §10: "Đủ 10 màn".
- [ ] **Bước 3:** Không có test. Đối chiếu bằng mắt rằng §6/§7/§10 khớp bảng trong kế hoạch này.

### Task 1: Component `auth-layout`

**Files:**
- Tạo `packages/css/src/components/auth-layout/{meta.ts,auth-layout.css,examples/{basic,states,longtext}.html}` và đăng ký trong `packages/css/src/components/index.ts`.
- Tạo `packages/react/src/components/auth-layout.tsx` + `packages/react/examples/auth-layout/*.tsx`.

**Interfaces:**
- Consumes: registry (`defineComponent`), các test chung của M2/M3. Các test này tự phủ component mới: lint, ARIA, axe, sáng/tối, parity React, coverage, `ai/`, docs.
- Produces:
  - class `at-auth`, phần tử `__brand`, `__brand-logo`, `__pitch`, `__main`, `__card`, `__title`, `__foot`; nhóm `layout`;
  - React `AuthLayout` (prop `brand: ReactNode`), `AuthBrand`, `AuthMain`, `AuthCard`, `AuthTitle`, `AuthFoot` (dạng `part()`). Đây là server component.

- [ ] **Bước 1: Test (phải đỏ):** thêm vào `packages/css/test/browser/layout.spec.ts`:
  - `"auth layout: brand panel left at 1280, hidden under 768"`: ở 1280 khối brand nằm bên trái và rộng hơn 30%; ở 360 khối brand bị ẩn hoặc chỉ là một dải ≤ 120px, còn form chiếm hết chiều ngang.
  - `"auth brand uses the sidebar navy"`: màu nền computed của `.at-auth__brand` bằng `--at-color-sidebar-bg`.
- [ ] **Bước 2:** `pnpm exec playwright test packages/css/test/browser/layout.spec.ts -g auth`. Kết quả mong đợi: FAIL (component chưa có).
- [ ] **Bước 3:** Viết meta (BEM, a11y: brand có `aria-hidden` nếu chỉ trang trí, form trong `<main>`), CSS và 3 ví dụ (basic: đăng nhập; states: có alert lỗi đăng nhập; longtext). Viết bản React và ví dụ `.tsx`.
- [ ] **Bước 4:** `pnpm build && pnpm vitest run packages && pnpm exec playwright test packages -g auth-layout`. Kết quả mong đợi: PASS. Cả parity tĩnh và parity trình duyệt cho `auth-layout` đều xanh.

### Task 2: Agent kit, phần hiển thị (8 component không có behavior riêng)

**Files:** với mỗi tên trong `message`, `prose`, `code-block`, `tool-call`, `attachment`, `file-card`, `proposal`, `suggestions`:
- `packages/css/src/components/<tên>/{meta.ts,<tên>.css,examples/{basic,states,longtext}.html}`
- Sửa `packages/css/src/registry/types.ts`:
  - thêm `"agent"` vào `ComponentGroup`;
  - thêm `COMPONENT_GROUPS.agent = { vi: "Agent kit (trợ lý AI)", en: "Agent kit" }`, đặt cuối danh sách nhóm.
- Test: `packages/css/test/browser/agent.spec.ts`

**Interfaces:**
- Produces: class gốc theo bảng "Quyết định". Thêm:
  - `at-message--user|--assistant|--system`, `at-message__avatar|__body|__meta|__actions`;
  - `at-tool-call__group`, `at-tool-call__summary|__name|__status|__time|__detail`;
  - `at-attachment__thumb|__name|__size|__remove`, `at-attachment--image`;
  - `at-file-card__icon|__name|__meta|__action`;
  - `at-proposal__title|__reason|__scope|__actions|__result`;
  - `at-suggestions__item`;
  - `at-code__head|__lang|__copy|__body`;
  - `data-state` của message: `streaming|error`; của tool-call: `running|done|error`; của proposal: `approved|rejected`.

- [ ] **Bước 1: Test (phải đỏ)** trong `agent.spec.ts`:
  - `"user and assistant messages are told apart without a filled brand color"`: nền bong bóng user bằng `--at-color-surface-selected`, nền assistant trong suốt hoặc bằng surface. Không bong bóng nào có nền bằng `--at-color-primary`.
  - `"streaming message shows a caret that stops under reduced motion"`: có `::after` với animation. Khi emulate `reducedMotion: "reduce"` thì `animation-name` là `none`.
  - `"tool-call status is a dot plus text, not a colored block"`: `.at-tool-call__status` có chấm (`at-status-dot`) và chữ; nền của `.at-tool-call` không phải màu trạng thái.
  - `"prose styles bare elements only inside at-prose"`: một `<table>` trần ngoài `.at-prose` giữ style trình duyệt; trong `.at-prose` thì có viền `--at-color-border`.
  - `"code block scrolls horizontally instead of widening the page at 360"`.
  - `"proposal approved state shows the result note and disables actions"`.
- [ ] **Bước 2:** `pnpm --filter @adtrue/css build && pnpm exec playwright test packages/css/test/browser/agent.spec.ts`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết meta, CSS và ví dụ cho 8 component:
  - Ví dụ `states` của `message` có cả bản đang stream và bản lỗi; của `tool-call` có đủ 3 trạng thái.
  - `prose` có bảng, danh sách, code trong dòng, trích dẫn.
  - `meta.mistakes` ghi rõ: "không tô bong bóng user màu primary", "không tự viết spinner cho stream; dùng `data-state="streaming"`".
- [ ] **Bước 4:** `pnpm build && pnpm vitest run packages && pnpm exec playwright test packages/css`. Kết quả mong đợi: PASS. Test chung của M2 (lint, ARIA, axe, sáng/tối, ví dụ chữ dài) tự phủ 8 component mới.

### Task 3: Agent kit, phần tương tác (`chat`, `composer`, `feedback`, `conversation-list`, behavior `copy`)

**Files:**
- CSS, meta và ví dụ cho `chat`, `composer`, `feedback`, `conversation-list` (như Task 2).
- `packages/js/src/behaviors/{chat,composer,feedback,copy}.ts`, đăng ký trong `packages/js/src/lib.ts`.
- Test: `packages/js/test/browser/agent.spec.ts`, `packages/js/test/events.test.ts` (mở rộng).

**Interfaces:**
- Consumes:
  - `listbox()` (menu "/" của composer);
  - `emit`, `controllers`, `setInputValue`, `generated` từ `core.ts`.
- Produces:
  - Behavior `chat` (`[data-at-chat]`): tự cuộn `.at-chat__log` xuống cuối khi có node mới, **chỉ khi** trước đó đang cách cuối ≤ 48px. Nút "Tin mới" (`.at-chat__jump`, `data-at-generated`) hiện khi có tin mới mà người dùng đang cuộn ở trên.
  - Behavior `composer` (`[data-at-composer]`):
    - textarea tự giãn tới 8 dòng;
    - Enter gửi, Shift+Enter xuống dòng; IME đang gõ (`isComposing`) thì không gửi;
    - phát `at:submit` `{ value }` rồi xoá ô;
    - `data-state="running"` đổi nút Gửi thành Dừng và phát `at:stop`;
    - menu "/" lấy lệnh từ `<script type="application/json" data-at-composer-commands>` (đọc lại mỗi lần mở).
  - Behavior `feedback` (`[data-at-feedback]`): hai nút `aria-pressed`, bấm lại để bỏ chọn; phát `at:change` `{ value: "up"|"down"|null }`; có controller `setValue`.
  - Behavior `copy` (`[data-at-copy]`): chép `textContent` của phần tử có id trong `data-at-copy` vào clipboard, rồi đổi nhãn nút thành "Đã chép" trong 2 giây (có `aria-live`).
  - Mở rộng kiểu sự kiện `emit`: thêm `"at:submit" | "at:stop"`.

- [ ] **Bước 1: Test (phải đỏ):**
  - `"chat sticks to the bottom only when the reader is at the bottom"`: thêm 20 tin → `scrollTop` ở cuối. Cuộn lên 300px rồi thêm 1 tin → `scrollTop` không đổi và `.at-chat__jump` hiện. Bấm vào đó → xuống cuối, nút ẩn.
  - `"composer: Enter submits, Shift+Enter adds a line, IME composition never submits"`: sau Enter thì `at:submit` có `value` và ô trống. Sau Shift+Enter thì value có `\n`. Phát `keydown` Enter với `isComposing: true` thì không có `at:submit`.
  - `"composer grows to 8 lines then scrolls"`.
  - `"composer running state turns Send into Stop and emits at:stop"`.
  - `"composer slash menu lists commands and inserts the picked one"`.
  - `"feedback toggles and clears with aria-pressed"`: chuỗi `up` → `down` → `null`.
  - `"copy writes the code text to the clipboard and announces it"` (cấp quyền `clipboard-read`/`clipboard-write` cho context).
  - Trong `events.test.ts`: `"composer and feedback register in lib without auto-init"`.
- [ ] **Bước 2:** `pnpm --filter @adtrue/js build && pnpm --filter @adtrue/css build && pnpm exec playwright test packages/js/test/browser/agent.spec.ts`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết CSS, meta và ví dụ cho 4 component. Viết 4 behavior theo chế độ adopt của M3: chỉ xoá node `data-at-generated`, và gỡ hết listener khi destroy. Ví dụ `chat`:
  - basic: trang hội thoại có user hỏi, assistant trả lời bằng `at-prose` kèm `tool-call` và `file-card`, rồi `suggestions`, `composer`;
  - states: `--panel` đang stream, có `proposal`;
  - longtext.

  Không JS thì composer vẫn là `<form method="post">` gửi được, và `noJs` của meta ghi rõ điều này.
- [ ] **Bước 4:** `pnpm build && pnpm vitest run packages && pnpm exec playwright test packages`. Kết quả mong đợi: PASS (cả test M2 chung).

### Task 4: Agent kit cho React

**Files:**
- `packages/react/src/components/{chat,message,prose,code-block,tool-call,attachment,file-card,proposal,suggestions,feedback,composer,conversation-list}.tsx`
- `packages/react/examples/<tên>/*.tsx`
- Fixture `packages/react/test/browser/fixtures/{composer-submit,feedback-controlled,chat-stream}.tsx`
- Test thêm vào `controlled.spec.ts`.

**Interfaces:**
- Consumes: `useBehavior`, `useBehaviorNode`, `useControlledValue` (M3). Thêm `onSubmit`/`onStop` vào `BehaviorHandlers`, lọc `e.target === el` như các handler khác.
- Produces:
  - **Server component:** `Message` (`role: "user"|"assistant"|"system"`, `avatar?`, `meta?`, `actions?`, `streaming?: boolean`, `error?: boolean`), `Prose`, `ToolCall` (`name`, `status`, `time?`, `input?`, `output?`), `ToolCallGroup`, `Attachment` (`name`, `size`, `kind?`, `thumb?`, `progress?`, `onRemove` **không có**: nút bỏ là `removeLabel` + `formAction` cho bản không JS), `FileCard` (`name`, `format`, `size`, `href`, `downloadLabel`), `Proposal` (`title`, `reason`, `scope?`, `state?`, `actions`), `Suggestions` + `Suggestion`, `ConversationList` + `ConversationItem` (`current?`, `href`, `time`).
  - **Client component:**
    - `Chat` (`variant?: "page"|"panel"|"launcher"`);
    - `CodeBlock` (`code`, `lang`, `copyLabel`);
    - `Feedback` (`value?`, `defaultValue?`, `onValueChange?`);
    - `Composer` (`onSubmit?(value)`, `onStop?()`, `running?: boolean`, `commands?: {label,value,hint?}[]`, `name`, `placeholder`, `maxLength?`, `attachments?: ReactNode`).
  - **Dữ liệu từ ngoài vào:** mọi chuỗi đưa vào `<script>` JSON đi qua cùng hàm `scriptJson` của `command-palette.tsx`. Chuyển hàm đó sang `src/utils/script-json.ts` và export.

- [ ] **Bước 1: Test (phải đỏ):**
  - `"Composer onSubmit gets the text; running shows Stop and onStop fires"`
  - `"Feedback controlled: parent can reject a vote"`
  - `"Chat keeps the reader's position while React appends streamed text"`: fixture thêm chữ vào tin cuối mỗi 20ms; người dùng cuộn lên thì vị trí giữ nguyên.
  - Unit (`review-fixes.test.tsx` hoặc file mới `agent.test.tsx`): `"Composer commands JSON cannot close the script tag"`.
- [ ] **Bước 2:** `pnpm --filter @adtrue/react build:harness && pnpm exec playwright test packages/react/test/browser/controlled.spec.ts`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết 12 component và ví dụ `.tsx` cho từng ví dụ HTML.
- [ ] **Bước 4:** `pnpm check`. Kết quả mong đợi: PASS, gồm:
  - parity tĩnh, DOM và pixel cho 12 component mới;
  - các test coverage và boundaries của M3 (mọi component registry có ví dụ React, file nào dùng hook thì là `"use client"`).

### Task 5: Hạ tầng màn demo HTML, màn Đăng nhập và Tổng quan

**Files:**
- Tạo `apps/demo-html/package.json` (`private`, `UNLICENSED`; script `build` tạo symlink `packages/css/.serve/screens` → `apps/demo-html/screens`).
- Tạo `apps/demo-html/screens.ts`, `apps/demo-html/screens/{login,dashboard}.html`, `apps/demo-html/screens/assets/` (ảnh giả lập dạng SVG tự vẽ, không lấy ảnh ngoài).
- Test: `tests/screens.spec.ts` (chạy cho mọi trang trong registry), `tests/visual/screens.spec.ts` (`@visual`).
- Chép mockup E vào `docs/superpowers/specs/assets/mockup-e.html`, từ `.superpowers/brainstorm/6747-1796006298/content/visual-direction-v2.html` (phương án E), để làm mẫu đối chiếu cho màn Tổng quan.

**Interfaces:**
- Produces:
  ```ts
  // apps/demo-html/screens.ts
  export type PatternId = "list" | "form" | "detail" | "dashboard" | "settings" | "report" | "empty-error" | "assistant" | "auth";
  export interface ScreenPage { id: string; file: string; title: { vi: string; en: string } }
  export interface Screen { id: string; title: { vi: string; en: string }; pattern: PatternId; pages: ScreenPage[] }
  export const screens: Screen[];            // 10 màn, theo thứ tự §7
  export const screenPages: ScreenPage[];    // 14 trang, phẳng
  ```
  URL harness: `http://localhost:4400/screens/<file>`. Mọi trang có `<html lang="vi">`, nạp `../adtrue-ui/adtrue-reset.css`, `../adtrue-ui/adtrue.css`, `../adtrue-ui/adtrue.js` (`defer`).

- [ ] **Bước 1: Test (phải đỏ)** trong `tests/screens.spec.ts`. Lặp qua `screenPages` × {light, dark} × {360, 1280}:
  - `"<page> is clean of adtrue-ui check"`: `scanFile` trên file HTML ra mảng rỗng (chạy một lần cho mỗi trang).
  - `"<page> passes axe (wcag2a, wcag2aa) <theme> <width>"`.
  - `"<page> has no horizontal scroll at <width>"`: `document.documentElement.scrollWidth <= clientWidth`.
  - `"<page> loads no external resource"`: ghi mọi request; mọi URL phải bắt đầu bằng `http://localhost:4400/`.
  - `"<page> keyboard: first Tab lands on a visible control with a focus ring"`.
  - Test registry: `"every screen page file exists and every file is registered"`.
  - Riêng `dashboard`: `"dashboard follows mockup E: stat strip, chart card, 'screens needing attention' table in this order"` (kiểm thứ tự các khối bằng `.at-stats`, `.at-chart`, `.at-table` theo `offsetTop`).
  - Trong `tests/visual/screens.spec.ts`: ảnh chụp `@visual` cho từng trang × sáng/tối × 360/1280 (baseline macOS; CI bỏ qua như M2).
- [ ] **Bước 2:** `pnpm exec playwright test tests/screens.spec.ts`. Kết quả mong đợi: FAIL (chưa có trang).
- [ ] **Bước 3:** Viết `screens.ts`, `login.html` (dùng `at-auth`) và `dashboard.html`:
  - app shell, sidebar navy có mục hiện tại, topbar;
  - page header, `at-stats` 4 số, chart 7 ngày, bảng "Màn hình cần chú ý" có chấm trạng thái;
  - nội dung giả lập DOOH bằng tiếng Việt, có ít nhất một tên màn hình rất dài để thử tràn.
  - Thêm `apps/demo-html` vào chuỗi build: `pnpm -r build` đã gồm nó, vì nó phụ thuộc `@adtrue/css`.
  - Cập nhật baseline `@visual` bằng `--update-snapshots`, rồi mở xem từng ảnh trước khi giữ lại.
- [ ] **Bước 4:** `pnpm build && pnpm exec playwright test tests/screens.spec.ts tests/visual/screens.spec.ts`. Kết quả mong đợi: PASS.

### Task 6: Màn Danh sách, Chi tiết, Form

**Files:** `apps/demo-html/screens/{list,detail,form}.html`, thêm vào `screens.ts`.

- [ ] **Bước 1: Test (phải đỏ):** thêm 3 trang vào registry. Các test chung ở Task 5 tự đỏ vì file chưa có. Thêm test riêng:
  - `"list: filters, search, sortable table, bulk bar, pagination are present and bulk bar appears after selecting a row"`
  - `"list: table stacks into labelled cards at 360"` (mỗi ô có `data-label`)
  - `"detail: tabs switch panels; timeline and description list render"`
  - `"form: submitting empty required fields shows field errors linked by aria-describedby"` (dùng ví dụ lỗi tĩnh: `aria-invalid` + `at-field__error`)
  - `"form: upload zone accepts a png and rejects an mp3"`
- [ ] **Bước 2:** `pnpm exec playwright test tests/screens.spec.ts`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:**
  - **Danh sách:** danh sách màn hình có bộ lọc (select khu vực, multi-select nhóm), search, bảng có chọn dòng, sắp xếp, chọn cột, thanh thao tác hàng loạt, phân trang.
  - **Chi tiết:** một màn hình, gồm page header kèm nút, tabs Thông tin / Lịch phát / Nhật ký, description list, timeline.
  - **Form:** tạo playlist, gồm nhiều fieldset, date-range, time-picker, upload, nút Lưu / Huỷ, và một khối có lỗi kiểm tra.
- [ ] **Bước 4:** `pnpm build && pnpm exec playwright test tests/screens.spec.ts tests/visual/screens.spec.ts --update-snapshots` (xem lại ảnh), rồi chạy lại không có `--update-snapshots`. Kết quả mong đợi: PASS.

### Task 7: Màn Cài đặt, Báo cáo, Media, Trang trống / 403 / 404 / 500, Trợ lý AI

**Files:** `apps/demo-html/screens/{settings,report,media,empty,error-403,error-404,error-500,assistant,assistant-panel}.html`, thêm vào `screens.ts`.

- [ ] **Bước 1: Test (phải đỏ):**
  - `"settings: tab menu switches setting blocks; switches and selects keep their labels"`
  - `"report: date range picks a range; export menu offers CSV and Excel"`
  - `"media: thumbnails grid is 2 columns at 360 and ≥4 at 1280; dropzone is reachable by keyboard"`
  - `"error pages: status code, message and a way back home"` (cho `error-403/404/500`), và `"empty: empty state with a primary action"`
  - `"assistant: composer submits, a new message appears in the log, suggestions fill the composer"` (dùng JS demo nhỏ, inline trong trang, xử lý `at:submit` → chèn một `at-message--user`. Ghi chú: đây là dữ liệu giả, không gọi mạng.)
  - `"assistant-panel: launcher opens the panel; Esc closes it and returns focus to the launcher"`
- [ ] **Bước 2:** `pnpm exec playwright test tests/screens.spec.ts`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết 9 trang. JS demo của `assistant` là `<script>` nội tuyến, và **chỉ** dùng `AdtrueUI` cùng các sự kiện công khai. Đây là mẫu tích hợp mà AI sẽ chép.
- [ ] **Bước 4:** Như Task 6, Bước 4. Kết quả mong đợi: PASS. `adtrue-ui check apps/demo-html` ra 0 lỗi.

### Task 8: Màn demo Next.js và kiểm trùng khớp HTML ↔ Next

**Files:**
- Tạo `apps/demo-next/app/screens/_ui/{shell.tsx,data.ts}` và `apps/demo-next/app/screens/<file không .html>/page.tsx` cho 14 trang.
- Tạo `tests/screens.parity.spec.ts`.
- Sửa `tests/demo-next.spec.ts`: axe cho trang `/screens/*`.

**Interfaces:**
- Consumes: `screenPages` (Task 5), `normalizeHtml` (`packages/react/test/normalize.ts`), server demo-next ở :4500.
- Produces: route `/screens/<id>` cho mỗi `ScreenPage`. `shell.tsx` export `DemoShell({ current, title, children })` server-safe, render đúng markup app shell của bản HTML.

- [ ] **Bước 1: Test (phải đỏ):** trong `tests/screens.parity.spec.ts`, lặp `screenPages` × {light, dark} × {360, 1280}:
  - `"parity <page> <theme> <width>"`:
    - mở bản HTML (:4400) và bản Next (:4500), chờ font, đưa chuột ra góc, chờ transition (như `capture` ở M3);
    - so `normalizeHtml` của phần tử con đầu tiên của `body` (bỏ `script`, `next-route-announcer`);
    - so pixel toàn trang, lệch ≤ 0,5%.
  - `"interactive parity <page>"` cho `list` (bấm chọn một dòng), `detail` (sang tab 2), `report` (mở menu xuất), `assistant-panel` (mở panel): so lại DOM và pixel sau thao tác.
  - `"next screen pages ship no @adtrue/js for static pages"`: trang `error-404` và `empty` không chứa chuỗi `at:openchange` trong chunk client (cách làm như `apps/demo-next/test/build.test.ts`).
- [ ] **Bước 2:** `pnpm --filter demo-next build && pnpm exec playwright test tests/screens.parity.spec.ts`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết 14 trang Next bằng `@adtrue/react`. Dữ liệu giả để trong `data.ts` và render ra đúng chuỗi của bản HTML. Trang `assistant` dùng `Composer onSubmit` với state React, thay cho JS nội tuyến của bản HTML.
- [ ] **Bước 4:** `pnpm build && pnpm exec playwright test tests/screens.parity.spec.ts tests/demo-next.spec.ts`. Kết quả mong đợi: PASS.

### Task 9: Mục "Màn demo" trên trang docs

**Files:**
- Sửa `apps/docs/scripts/copy-assets.ts`: chép `apps/demo-html/screens` vào `public/screens`.
- Tạo `apps/docs/scripts/gen-screen-pages.ts` (sinh `src/content/docs/screens/<id>.mdx` và bản `en/`, đều git-ignore) và `apps/docs/src/components/ScreenDoc.astro`.
- Sửa `astro.config.mjs` (nhóm sidebar "Màn demo" / "Screens", sau Component).
- Sửa `apps/docs/test/build.test.ts` và `tests/docs.layout.spec.ts`.

**Interfaces:**
- Consumes: `screens` (Task 5), mã nguồn trang Next (Task 8).
- Produces: trang `/screens/<id>/` (vi) và `/en/screens/<id>/`. Mỗi trang gồm:
  - mô tả, pattern tương ứng;
  - mỗi `ScreenPage` có: iframe `title="<tên trang>"` tới `<base>/screens/<file>`; nút Sáng/Tối (đặt `data-theme` trên `contentDocument.documentElement` của iframe); nút Desktop/Điện thoại (iframe rộng 100% hoặc 375px); tab code HTML và Next.js.

- [ ] **Bước 1: Test (phải đỏ):**
  - build test: `"every screen has vi and en pages"`, `"screen page iframe src respects base"` (với `/ui/`: `src` bắt đầu bằng `/ui/screens/`), `"screen page shows HTML and Next.js code"`.
  - layout test:
    - `"screen preview switches to phone width and dark theme"`: bấm Điện thoại thì iframe rộng 375px; bấm Tối thì `documentElement` của iframe có `data-theme="dark"`;
    - `"sidebar lists the screens group"`.
  - `tests/docs.a11y.spec.ts`: thêm các trang màn demo.
- [ ] **Bước 2:** `pnpm vitest run apps/docs && pnpm exec playwright test tests/docs.layout.spec.ts`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Cài đặt.
- [ ] **Bước 4:** `pnpm build && pnpm vitest run apps/docs && pnpm exec playwright test tests/docs.*`. Kết quả mong đợi: PASS.

### Task 10: `ai/patterns/` và `ai/examples/`

**Files:**
- Tạo `tools/ai-gen/templates/patterns/{list,form,detail,dashboard,settings,report,empty-error,assistant,auth}.md`.
- Sửa `tools/ai-gen/src/generate.ts` (đọc pattern, chép ví dụ, cập nhật `llms.txt`).
- Test: `tools/ai-gen/test/patterns.test.ts`.

**Interfaces:**
- Consumes: `screens` (Task 5), `components.json`.
- Produces:
  - `ai/patterns/<id>.md`. Đầu file là front-matter `components: [..]` (tên registry), sau đó lần lượt các mục:
    - `## Use when`;
    - `## Structure` (các khối theo thứ tự, ghi khoảng cách bằng token `--at-space-*`);
    - `## Skeleton` (một khối `html` ngắn);
    - `## Example` (do bộ sinh gắn: link tới `examples/html/<file>` và `examples/next/<id>/page.tsx`);
    - `## Mistakes`.
  - `ai/examples/html/<file>`, `ai/examples/next/<id>/page.tsx`, `ai/examples/next/_ui/*.tsx`, `ai/examples/README.md` (cách chép, đường dẫn tương đối `../adtrue-ui/`).
  - `llms.txt`:
    - bỏ câu "added in a later milestone";
    - thêm mục "Build a page" (patterns), "Examples", "Recipes" (Task 12);
    - mọi link `./…` phải tồn tại (test sẵn có).

- [ ] **Bước 1: Test (phải đỏ):**
  - `"every screen pattern has a pattern file and every pattern links an existing example"`
  - `"pattern front-matter components all exist in components.json"`
  - `"pattern skeletons are clean of adtrue-ui check"` (chạy `scanFile` trên mọi khối `html`/`tsx`)
  - `"patterns state spacing with --at-space tokens only"` (không có `\d+px` trong mục Structure)
  - `"ai/examples mirror apps/demo-html and demo-next screens byte for byte"`
  - `"assistant pattern covers streaming, tool calls, file output, proposals and the reader-position rule"`
  - `"decision tree routes agent UI needs to the Agent kit and sign-in to auth-layout"`: `decision-tree.md` nhắc tới `chat`, `composer`, `tool-call`, `file-card`, `proposal`, `auth-layout`.
- [ ] **Bước 2:** `pnpm vitest run tools`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết 9 pattern (tiếng Anh, giọng quy tắc như `rules.md`: MUST / MUST NOT) và phần sinh. Thêm nhánh "giao diện trợ lý AI" và "trang đăng nhập" vào `tools/ai-gen/templates/decision-tree.md`.
- [ ] **Bước 4:** `pnpm ai && pnpm vitest run tools`. Kết quả mong đợi: PASS. Test "repo ai/ is up to date" cũng xanh.

### Task 11: `migrate-map.json` và `adtrue-ui check --migrate`

**Files:**
- Tạo `packages/lint/src/migrate-map.json` và `packages/lint/src/migrate.ts`.
- Sửa `packages/lint/src/cli.ts` và `packages/lint/src/rules.ts` (`AT-MIGRATE-01`, category `"migrate"`).
- Tạo `packages/lint/test/fixtures/adtrue-tabler-classes.txt`: danh sách class `.adtrue-*`, biến `--adtrue-*` và class Tabler/Bootstrap/FA dùng trong template, rút từ theme `adtrue_tabler` và module `adtrue_ai` trên nhánh `release/app` của Cloud. Dùng lệnh `git show release/app:<path>`, **không checkout** repo Cloud. Ghi nguồn và ngày ở dòng đầu file.
- Test: `packages/lint/test/migrate.test.ts`, mở rộng `cli.test.ts`.

**Interfaces:**
- Produces:
  ```ts
  // migrate-map.json
  { "version": 1,
    "entries": [{ "from": string, "kind": "class" | "var" | "icon",
                  "source": "bootstrap5" | "tabler" | "adminlte" | "fa4" | "adtrue_tabler" | "adtrue_ai",
                  "to": string | null,          // class mới (cách nhau bằng dấu cách), token, hoặc tên icon Material Symbols
                  "note": string }],            // to = null: không có tương đương, note nói phải làm gì
    "prefixes": [{ "from": string, "kind": "icon", "note": string }] }   // vd "fa-": thay bằng <svg class="at-icon">
  // migrate.ts
  export interface MigrateEntry { from: string; kind: "class" | "var" | "icon"; source: string; to: string | null; note: string }
  export function legacyFindings(file: string, text: string): Finding[];   // AT-MIGRATE-01, fix = "use <to>" hoặc note
  // cli: adtrue-ui check <path...> --migrate [--format json]
  //   text: in findings + dòng "adtrue-ui check --migrate: <clean>/<files> files clean (<pct>%)"
  //   json: { findings: Finding[], progress: { files: number, clean: number } }
  ```
  Chỗ cần tìm class cũ:
  - thuộc tính `class` / `className`, gồm cả khi có `<?php … ?>` ở giữa (bỏ qua phần PHP);
  - mảng PHP `'class' => array(...)` / `['class' => [...]]`, kể cả trong `'#attributes'`;
  - biến `var(--adtrue-…)` trong CSS và markup;
  - selector `.btn-primary` trong file CSS của dự án;
  - `fa fa-*`.

- [ ] **Bước 1: Test (phải đỏ):**
  - `"map covers every legacy class and var used by adtrue_tabler and adtrue_ai"`: mọi dòng của fixture có entry.
  - `"every map target is a real registry class or emitted token or icon name"`: dùng tập class đã biết của lint, `tokens.json`, `icons.json`.
  - `"--migrate finds legacy classes in tpl.php with inline PHP and suggests the new class"`: `class="btn btn-primary <?php print $x; ?>"` ra 2 finding (`btn`, `btn-primary`), `fix` chứa `at-btn at-btn--primary`, không có finding nào cho `$x`.
  - `"--migrate finds classes inside FAPI #attributes arrays (array() and [] syntax)"`
  - `"--migrate reports --adtrue-c-* variables and fa icons"`
  - `"normal mode ignores legacy classes"`: không có `AT-MIGRATE-01`.
  - CLI:
    - `"--migrate prints progress and exits 1 while legacy classes remain"`;
    - `"--migrate exits 0 and prints 100% on a clean tree"`;
    - `"--migrate --format json returns {findings, progress}"`.
- [ ] **Bước 2:** `pnpm vitest run packages/lint`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết map và bộ quét. Map cần phủ tối thiểu:
  - lớp khung Tabler (`page`, `page-wrapper`, `navbar*`, `container-xl`…);
  - nút, form, bảng, card, badge, alert, modal, dropdown, nav-tabs, pagination;
  - tiện ích hay gặp (`mb-*`, `d-*`, `text-secondary`… ghi `to: null`, kèm note dùng `at-stack`/`at-grid`);
  - toàn bộ `.adtrue-*`, `.adtrue-ai-*`, `--adtrue-*` trong fixture;
  - icon FA4 có trong template Cloud.

  `rules.ts` thêm `AT-MIGRATE-01` có ví dụ sai/đúng, để `rules.md` tự có mục này.
- [ ] **Bước 4:** `pnpm vitest run packages/lint tools && pnpm ai`. Kết quả mong đợi: PASS. `ai/rules.md` có `AT-MIGRATE-01`. `migrate-map.json` được ai-gen chép vào `ai/recipes/migrate-map.json`. Thêm test trong `generate.test.ts`: `"ai/recipes/migrate-map.json equals the lint map"`.

### Task 12: Hướng dẫn tích hợp theo stack (`ai/recipes/`)

**Files:**
- Tạo `tools/ai-gen/templates/recipes/{nextjs-app-router,nextjs-tailwind-v4,drupal7-tabler,go-html-template,codeigniter-laravel,static-html}.md`.
- Sửa `generate.ts`.
- Test: `tools/ai-gen/test/recipes.test.ts`.

**Interfaces:**
- Produces: `ai/recipes/<stack>.md`. Mục cố định:
  - `## Install` (tarball / chép dist vào `vendor`);
  - `## Load` (CSS, JS, font; đường dẫn);
  - `## Page shell`;
  - `## Forms`;
  - `## Behaviors / JavaScript`;
  - `## Check` (lệnh `adtrue-ui check` cho đúng loại file của stack);
  - `## Pitfalls`.

  Recipe Next.js chuyển hai ý `optimizePackageImports` và `ADTRUE_UI_BASE` từ `rules.md` sang đây. `rules.md` chỉ giữ một dòng trỏ tới recipe, và sửa luôn lỗi backtick lồng nhau đã ghi ở M3.

- [ ] **Bước 1: Test (phải đỏ):**
  - `"every recipe has the fixed sections"`
  - `"every code block in recipes is clean of adtrue-ui check"`: ánh xạ ngôn ngữ → tên file giả (`html`→`.html`, `tsx`→`.tsx`, `php`→`.tpl.php`, `blade`→`.blade.php`, `gohtml`→`.gohtml`).
  - `"next recipe config compiles"`: khối `next.config.ts` trong recipe giống hệt `apps/demo-next/next.config.ts`, trừ dòng `distDir`.
  - `"tailwind recipe input equals the tested tailwind consumer fixture"` (so với `tests/fixtures/tailwind-consumer/input.css`).
  - `"go recipe template parses with html/template"`: bỏ qua nếu máy không có `go`; trên CI cài Go bằng `actions/setup-go`.
  - `"recipes never load assets from http(s)"`
- [ ] **Bước 2:** `pnpm vitest run tools`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết 6 recipe (tiếng Anh).
- [ ] **Bước 4:** `pnpm ai && pnpm vitest run tools`. Kết quả mong đợi: PASS.

### Task 13: Hướng dẫn chuyển Drupal 7 từ Tabler (FAPI, page.tpl.php, behaviors)

**Files:**
- Tạo `tools/ai-gen/templates/recipes/migrate-from-tabler-bootstrap.md` và `tools/ai-gen/templates/recipes/drupal7/{template.php,page.tpl.php,adtrue_ui.js}`.
- Tạo `tools/ai-gen/test/drupal7/{stub.php,render-form.php,render-page.php}` và `tools/ai-gen/test/drupal7.test.ts`.
- Sửa `.github/workflows/ci.yml`: thêm bước `php -v`, CI dừng nếu thiếu PHP.

**Interfaces:**
- Consumes: `migrate-map.json` (Task 11), `ai/recipes/drupal7-tabler.md` (Task 12).
- Produces:
  - `template.php` mẫu. Prefix hàm `ADTRUE_THEME_` để người dùng thay bằng tên theme. Gồm:
    - `ADTRUE_THEME_form_element`, `_textfield`, `_textarea`, `_select`, `_checkbox`, `_radios`, `_button`, `_fieldset`;
    - hàm bật/tắt `adtrue_ui_form_enabled($element)`: bật khi form có `#attributes['class']` chứa `at-form` **hoặc** `form_id` nằm trong `variable_get('adtrue_ui_forms', array())`;
    - form không bật thì gọi lại hàm theme gốc của Drupal (`theme_textfield`…).
  - `page.tpl.php` mẫu với `at-shell`, sidebar navy (menu chính → `at-sidebar__item`, mục đang xem có `aria-current="page"`), topbar, `$messages` → `at-alert`, `$tabs` → `at-tabs`.
  - `adtrue_ui.js`: `Drupal.behaviors.adtrueUi` attach/detach (như `rules.md`).
  - Bộ giả lập `stub.php`: `check_plain`, `t`, `drupal_attributes`, `element_children`, `element_set_attributes`, `drupal_html_id`, `render`, `theme` (gọi hàm `ADTRUE_THEME_*` hoặc bản gốc giả lập), `form_get_error`, `variable_get`. Chỉ đủ để render.
  - `render-form.php <form_id>` in ra HTML của một form mẫu (textfield bắt buộc có lỗi, select, checkbox, radios, textarea có mô tả, submit). `render-page.php` in ra trang.

- [ ] **Bước 1: Test (phải đỏ)** trong `drupal7.test.ts` (gọi `php`; nếu thiếu thì test **fail**, không bỏ qua):
  - `"opted-in FAPI form renders at- markup that passes adtrue-ui check"`: 0 lỗi; có `at-field`, `at-field__label[for]`, `at-input`, `aria-invalid="true"` cùng `at-field__error` có id nằm trong `aria-describedby`; mô tả thành `at-field__hint`.
  - `"form not opted in keeps Drupal's default markup"`: có `form-item`, không có `at-field` (Review Focus 4).
  - `"opt-in by form_id via adtrue_ui_forms works too"`
  - `"page.tpl.php renders an app shell that passes adtrue-ui check, with aria-current on the active menu item"`
  - `"drupal7 samples use PHP 5.6 syntax only"`: không có `??`, `fn(`, `: string`/`: array`/`: int` sau `)`, `[` mở mảng ngay sau `=` hay `(`.
  - `"migrate guide covers the fixed order shell → tables/lists → forms → dialogs, .at-root scoping, and a per-page checklist"`
  - `"every legacy class named in the guide's mapping table exists in migrate-map.json"`
- [ ] **Bước 2:** `pnpm vitest run tools/ai-gen/test/drupal7.test.ts`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết các mẫu, bộ giả lập và hướng dẫn chuyển:
  - bảng đối chiếu sinh từ `migrate-map.json`, chèn vào lúc build;
  - thứ tự chuyển; cách nạp `adtrue.css` cạnh Tabler; `.at-root`; danh sách kiểm sau mỗi trang;
  - cách chạy `adtrue-ui check --migrate`.
- [ ] **Bước 4:** `pnpm ai && pnpm vitest run tools`. Kết quả mong đợi: PASS.

### Task 14: Trang Drupal mẫu và đề eval "chuyển trang"

**Files:**
- Tạo `evals/drupal7-migrate/fixture/` (theme mẫu chạy Tabler):
  - `page.tpl.php` (khung Tabler, menu, messages);
  - `templates/screen-list.tpl.php` (bảng màn hình có badge trạng thái, nút, phân trang Bootstrap, icon FA);
  - `template.php` (form "Sửa màn hình" bằng FAPI, chưa bật `at-form`);
  - `css/custom.css` dùng `--adtrue-c-*`.
- Tạo `evals/drupal7-migrate/TASK.md` (đề cho agent), `evals/drupal7-migrate/solution/` (lời giải tham chiếu), `evals/grade.ts` (chấm), `evals/results/` (kết quả từng lần chạy), `evals/package.json` (`private`, `UNLICENSED`, script `grade`).
- Test: `evals/test/grade.test.ts` (đưa `evals/*/test/**` vào `include` của Vitest).

**Interfaces:**
- Consumes:
  - `check --migrate` (Task 11);
  - bộ giả lập PHP (Task 13), dùng chung để render trang và form của bài làm;
  - `ai/` (Task 10–13).
- Produces: `pnpm --filter evals grade <thư mục bài làm>` in kết quả từng tiêu chí và thoát 0 khi đạt. Tiêu chí:
  1. `adtrue-ui check --migrate <dir>` thoát 0 (không còn class / biến / icon cũ);
  2. HTML render ra từ `page.tpl.php`, `screen-list.tpl.php` và form FAPI đều qua `adtrue-ui check` (0 lỗi);
  3. có `at-shell`, `at-table`, `at-field`; form vẫn có đủ các trường của fixture (cùng `name`);
  4. không thêm CSS có mã màu trực tiếp.

- [ ] **Bước 1: Test (phải đỏ):**
  - `"grader fails the untouched fixture and lists legacy classes"`
  - `"grader passes the reference solution"`
  - `"grader fails a solution that drops a form field"`
- [ ] **Bước 2:** `pnpm vitest run evals`. Kết quả mong đợi: FAIL.
- [ ] **Bước 3:** Viết fixture, bộ chấm, rồi tự làm lời giải tham chiếu **chỉ theo `ai/recipes/migrate-from-tabler-bootstrap.md`**. Gặp chỗ hướng dẫn thiếu thì sửa hướng dẫn, không sửa lời giải cho khớp.
- [ ] **Bước 4:** `pnpm vitest run evals`. Kết quả mong đợi: PASS.
- [ ] **Bước 5: Chạy eval thật.**
  - Giao `TASK.md` cho một subagent mới, model mặc định của phiên.
  - Chuẩn bị một thư mục tạm trong scratchpad chỉ gồm bản sao `fixture/` và bản sao `ai/`. Không cho agent đọc repo, không cho xem lời giải.
  - Chấm bằng `pnpm --filter evals grade <thư mục>`.
  - Ghi kết quả vào `evals/results/2026-11-30-drupal7-migrate.md`: lệnh, model, điểm từng tiêu chí, lỗi AI mắc.
  - Nếu trượt: mỗi lỗi là một lỗi của tài liệu. Sửa `ai/` (recipe, map, rule) hoặc linter, thêm test giữ hồi quy, rồi chạy lại eval bằng một agent mới, tới khi qua. Kết quả mong đợi cuối cùng: đề qua cả 4 tiêu chí.

### Task 15: Cổng chất lượng M4

**Files:**
- Sửa `package.json` gốc (`lint:ui` quét thêm `apps/demo-html/screens apps/demo-next/app/screens`).
- Sửa `.github/workflows/ci.yml`: Go cho test recipe, PHP; `evals` chạy trong `pnpm test`.
- Sửa `README.md` (mục Màn demo, Agent kit, hướng dẫn chuyển).

- [ ] **Bước 1:** `pnpm check`. Kết quả mong đợi: mã thoát 0.
- [ ] **Bước 2:** Đối chiếu tiêu chí "Xong khi" của M4 và ghi vào sổ:
  - đủ 10 màn × sáng/tối × desktop/điện thoại (đếm test `tests/screens.spec.ts`);
  - demo sạch `adtrue-ui check`;
  - đề eval chuyển trang Drupal qua (file kết quả ở Task 14).
- [ ] **Bước 3:** Chạy lại toàn bộ parity màn demo trong container Linux (`mcr.microsoft.com/playwright:v1.65.1-noble`, cách làm ở cuối M3) để không gặp lại cảnh xanh trên macOS mà đỏ trên CI. Kết quả mong đợi: PASS.
- [ ] **Bước 4: Commit** (chỉ khi PO cho phép).
