# Auth layout đầy đủ hơn và màn AdTRUE ID: kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Mục tiêu:** dựng được trang đăng nhập như mockup chỉ bằng class `at-auth*`, có thêm màn demo cho dịch vụ chỉ đăng nhập qua AdTRUE ID.

**Kiến trúc:**
- Mở rộng `auth-layout.css` bằng các phần tử tuỳ chọn và hai vòng tròn trang trí vẽ bằng `::before`/`::after`.
- React thêm các part tương ứng.
- Màn "Sign in" có thêm trang `login-id`, cả bản HTML lẫn Next.
- Không thêm token mới: màu lấy từ nhóm token `sidebar-*` đã có.

**Công nghệ:** CSS thuần (`@adtrue/css`), React (`part()`), Playwright (harness :4400 phục vụ dist), vitest, Astro docs.

**Spec:** `docs/superpowers/specs/2026-12-04-auth-layout-design.md`

## Ràng buộc chung

- Tiền tố `at-` và `--at-`. Margin, padding, gap, inset chỉ dùng `var(--at-space-*)`, `0` hoặc `auto` (AT-SPACE-01). Không có hex trong CSS component.
- **Màu đã chốt** (spec để người làm chọn; đã kiểm trên `tokens.css`):

  | Dùng cho | Token |
  |---|---|
  | Nền panel | `--at-color-sidebar-bg` (#1b1440) |
  | Vòng tròn và nền `__tile--subtle` | `--at-color-sidebar-active-bg` (#2e2468) |
  | Eyebrow và `<em>` trong headline | `--at-color-sidebar-focus-ring` (#bcb8fb) |
  | Headline | `--at-color-sidebar-active-text` (#fff) |
  | Pitch và chữ trong tile subtle | `--at-color-sidebar-text` (#c9c4e6) |

- WCAG AA: chữ 4.5:1 trên cả `sidebar-bg` lẫn `sidebar-active-bg`.
- Icon Tabler, đúng tên: `id`, `login-2`, `shield-check`, `mail`, `player-play` (mới); `info-circle`, `device-desktop` (đã có). `icons.json` phải khớp đúng các icon đang dùng.
- Markup 1.8 vẫn hiển thị đúng. Giao diện có đổi (thẻ có viền, vòng tròn) và đó là chủ đích.
- Sau khi sửa CSS, chạy `pnpm --filter @adtrue/css build` trước Playwright. Muốn parity trình duyệt của React chạy được thì phải chạy `pnpm build`.
- TDD. Cuối cùng `pnpm check` phải xanh. Không commit, không phát hành khi người dùng chưa yêu cầu: các bước "Commit" bên dưới chỉ làm khi đã được phép, nếu chưa thì bỏ qua.

## Cần soi kỹ khi review

1. **Markup 1.8 ở 360 và 1280 px:** không tràn ngang, thẻ vẫn ở giữa cột phải. Test ở Task 2.
2. **Chữ dài** trong headline, tile và note ở 360 px: xuống dòng trong khung, không có thanh cuộn ngang. `longtext.html` cập nhật ở Task 2 và đi qua `examples.spec.ts`.
3. **Độ tương phản** của chữ tím nhạt và chữ panel khi nằm trên vòng tròn (`sidebar-active-bg`): cặp token test ở Task 1.
4. **Chế độ tối:** panel vẫn navy; thẻ dùng surface và viền của chế độ tối. Test ở Task 2.
5. **Màn hẹp:** chiều cao dải panel còn hợp lý, không che form. Test ở Task 1 (≤ 200px).

---

### Task 1: Panel thương hiệu

**File:**
- Sửa: `packages/css/src/components/auth-layout/auth-layout.css`
- Sửa: `packages/css/src/components/auth-layout/examples/basic.html` (panel theo mockup 1)
- Sửa: `packages/tokens/test/values.test.ts` (cặp tương phản)
- Test: `packages/css/test/browser/layout.spec.ts`

**Giao diện:**
- Tạo ra các class `at-auth__eyebrow`, `at-auth__headline` (chữ nhấn là `em` con), `at-auth__showcase`, `at-auth__tile`, `at-auth__tile--subtle`.

**Các bước:**

- [ ] **Bước 1: Viết test (RED).**

  Thêm vào khối auth của `layout.spec.ts`. Dùng lại `openAuth` và cách dò token bằng một `div` tạm như test "sidebar navy".

  - `auth brand stacks eyebrow, headline, pitch, then the showcase at the bottom` (1280):
    - y của eyebrow < headline < pitch < showcase;
    - `brand.bottom - showcase.bottom` bằng 48 (`space-12`), sai lệch ±1.
  - `auth headline accent is lavender, not italic`:
    - màu của `.at-auth__headline em` bằng `--at-color-sidebar-focus-ring`;
    - `font-style` là `normal`;
    - màu của headline bằng `--at-color-sidebar-active-text`.
  - `auth brand draws two clipped circles`:
    - `::before` và `::after` có nền bằng `--at-color-sidebar-active-bg`;
    - `border-radius` ≥ 50% của chiều rộng;
    - `overflow` của brand là `hidden`;
    - chữ eyebrow có `z-index`/vị trí nằm trên vòng tròn: `position` không phải `static`, hoặc dùng `isolation`.
  - `auth tile is a surface box` (1280): nền của `.at-auth__tile` bằng `--at-color-surface`, `border-radius` bằng `--at-radius-md`.
  - `auth brand at 360 keeps logo and headline only`:
    - eyebrow, pitch, showcase có `display: none`;
    - `content` của `::before` là `none`, hoặc `display` là `none`;
    - `font-size` của headline bằng `--at-font-size-lg`;
    - chiều cao brand ≤ 200;
    - `document.documentElement.scrollWidth` ≤ 360.
  - **Sửa test cũ** `brand panel left at 1280, hidden under 768`: đổi ngưỡng chiều cao từ 120 thành 200.
    Ruling: spec giữ headline ở màn hẹp, nên 120 không còn đúng.
  - Trong `values.test.ts`, thêm vào danh sách cặp tương phản: `["sidebar-focus-ring", "sidebar-active-bg"]` và `["sidebar-text", "sidebar-active-bg"]`.

- [ ] **Bước 2: Xác nhận test đỏ.**
  - Chạy: `pnpm --filter @adtrue/css build && pnpm exec playwright test packages/css/test/browser/layout.spec.ts --project=light -g auth`
  - Mong đợi: các test mới FAIL vì chưa có phần tử hoặc style. Test cũ đã sửa thì PASS.
  - Chạy: `pnpm --filter @adtrue/tokens exec vitest run test/values.test.ts`
  - Mong đợi: PASS ngay. Đây là kiểm tra token đã có, không phải RED; ghi vào ledger.

- [ ] **Bước 3: Sửa `basic.html` và CSS.**

  Markup panel trong `basic.html`:
  - logo;
  - `<p class="at-auth__eyebrow">AdTRUE Cloud</p>` (chữ hoa nhờ `text-transform`);
  - `<p class="at-auth__headline">Màn hình, lịch phát và báo cáo. <em>Ở một nơi.</em></p>`;
  - pitch như cũ;
  - `<div class="at-auth__showcase"><div class="at-auth__tile">`: tiêu đề "Hôm nay" và hai dòng `at-theme-icon` kèm số liệu: `device-desktop` "1.204 màn hình đang online", `player-play` "8.420 lượt phát". Icon ở nút "Đăng nhập" là `login-2`.

  CSS theo spec:
  - Từ 768px, `__brand` là cột flex, `justify-content: flex-start`, `position: relative`, `overflow: hidden`, `isolation: isolate`. Bỏ `space-between` cũ.
  - Hai vòng tròn bằng `::before` và `::after`, `z-index: -1`. Kích thước và vị trí do người làm chọn, giống mockup: khoảng 60% bề ngang panel ở góc trên phải, khoảng 40% ở góc dưới trái.
  - Headline cỡ `2xl`, đậm semibold.
  - Showcase dùng `margin-top: auto`, flex, wrap, gap `space-3`.
  - `__tile` có padding `space-3`, bo `radius-md`, nền surface, chữ `--at-color-text`. `__tile--subtle` có nền `sidebar-active-bg`, viền 1px `--at-color-sidebar-text-muted`, chữ `sidebar-text`.
  - Dưới 768px ẩn các phần theo test. Vòng tròn để `display: none` ở `::before` và `::after` ngoài media query, rồi bật trong `@media (min-width: 768px)`.

- [ ] **Bước 4: Chạy lại lệnh ở Bước 2.** Mong đợi: PASS.

- [ ] **Bước 5: Commit** (chỉ khi được phép). Message tiếng Việt, ví dụ "Auth layout: panel thương hiệu có eyebrow, headline, showcase".

---

### Task 2: Cột form và ví dụ `adtrue-id`

**File:**
- Sửa: `auth-layout.css`, `examples/basic.html` (cột form theo mockup 1), `examples/states.html`, `examples/longtext.html`
- Tạo: `packages/css/src/components/auth-layout/examples/adtrue-id.html`
- Sửa: `packages/css/src/components/auth-layout/meta.ts`: thêm ví dụ `{ id: "adtrue-id", title: { vi: "Chỉ AdTRUE ID", en: "AdTRUE ID only" }, file: "adtrue-id.html" }`; phần meta còn lại làm ở Task 3.
- Test: `packages/css/test/browser/layout.spec.ts`

**Giao diện:**
- Dùng lại: các class panel của Task 1.
- Tạo ra: `at-auth__desc`, `at-auth__row`, `at-auth__note`, `at-auth__legal`, cùng hai file `basic.html` và `adtrue-id.html` hoàn chỉnh. Task 3 làm bản React song song cho chúng.

**Các bước:**

- [ ] **Bước 1: Viết test (RED).**

  - `auth card is a bordered surface` (1280, rồi 360):
    - nền bằng `--at-color-surface`;
    - viền trên 1px, màu bằng `--at-color-border`;
    - `border-radius` bằng `--at-radius-lg` (12px);
    - `box-shadow: none`;
    - `padding-top` là 32 ở 1280 và 24 ở 360.
  - `auth card in dark mode uses dark surface` (`theme: "dark"`): nền thẻ bằng token surface trong chế độ tối, nền brand vẫn bằng `--at-color-sidebar-bg`.
  - `auth desc sits close under the title`:
    - `desc.top - title.bottom` nằm trong khoảng (0, 16);
    - màu bằng `--at-color-text-muted`;
    - `font-size` bằng `--at-font-size-sm`.
  - `auth row spreads remember and forgot link`:
    - ở 1280, con thứ hai sát mép phải của row (±1);
    - ở 360, không con nào tràn khỏi row.
  - `auth legal sits under the card, centred`:
    - `legal.top > card.bottom`;
    - tâm ngang của legal và của main lệch nhau ≤ 1;
    - `font-size` bằng `--at-font-size-xs`.
  - `auth adtrue-id example has one sign-in link and a note` (mở `adtrue-id.html`):
    - trong `.at-auth__card` không có `input`;
    - có đúng một `a.at-btn.at-btn--filled`;
    - `.at-auth__note` có `border-top-width` 1px, `padding-top` 16, màu muted;
    - nền của `.at-auth__tile--subtle` bằng `--at-color-sidebar-active-bg`.
  - `auth 1.8 markup still lays out`:
    - mở `basic.html`, rồi thay `.at-auth` bằng đúng markup 1.8: logo, pitch, title, form 2 ô, checkbox, nút, foot. Có thể copy từ `git show v1.8.1:packages/css/src/components/auth-layout/examples/basic.html`;
    - ở 1280: brand nằm bên trái main, thẻ có viền;
    - ở 360: `scrollWidth` ≤ 360.

- [ ] **Bước 2: Xác nhận test đỏ.**
  - Chạy: lệnh Playwright của Task 1 Bước 2.
  - Mong đợi: các test mới FAIL, riêng test markup 1.8 có thể PASS một phần. Test `adtrue-id` báo lỗi vì chưa có file.

- [ ] **Bước 3: Viết markup và CSS.**

  **`basic.html`**, cột form:
  - thẻ có `at-theme-icon at-theme-icon--light` chứa icon `login-2`;
  - h1 "Đăng nhập", `__desc` "Chào mừng trở lại AdTRUE Cloud.";
  - email: `at-input` có icon `mail` ở prefix, markup theo ví dụ của component input;
  - mật khẩu: `at-password-input`, markup theo ví dụ basic của nó;
  - `__row`: checkbox "Ghi nhớ" bên trái, link "Quên mật khẩu?" bên phải;
  - nút filled "Đăng nhập";
  - `at-divider` có nhãn "hoặc";
  - `<a class="at-btn at-btn--block" href="#">` (variant default, không cần modifier) có icon `id` và chữ "Đăng nhập bằng AdTRUE ID";
  - `__legal` đặt sau thẻ, trong `__main`: "© 2026 AdTRUE · <a>Điều khoản</a> · <a>Bảo mật</a>".

  **`adtrue-id.html`:**
  - panel: eyebrow "DOOH Transcoder", headline "Chuyển mã video cho mọi màn hình. <em>Tự động.</em>", pitch "Dịch vụ nội bộ của AdTRUE. Đăng nhập bằng tài khoản AdTRUE ID của bạn.";
  - `__tile--subtle` "Đăng nhập không mật khẩu", hai dòng: `mail` "Mã 6 số qua email" và `shield-check` "Quyền do quản trị cấp";
  - thẻ: theme-icon `shield-check`, h1 "Đăng nhập Transcoder", desc "Dùng tài khoản AdTRUE ID, tài khoản chung của mọi ứng dụng AdTRUE.", nút `<a class="at-btn at-btn--filled at-btn--block">` có icon `id`;
  - `__note` có icon `info-circle`: "Chưa có quyền vào Transcoder? Liên hệ quản trị viên để được cấp.";
  - `__legal`.

  **`states.html`, `longtext.html`:** thêm eyebrow, headline, tile và note. Bản chữ dài cho headline, tile và note rất dài.

  **CSS:**
  - `__main` có `flex-direction: column` và gap `space-6`;
  - `__card` theo test;
  - `__desc`: khoảng cách ngắn với tiêu đề. Người làm chọn cách, chỉ dùng token, ví dụ bọc title + desc hoặc `.at-auth__title + .at-auth__desc` với margin token âm, miễn qua được lint;
  - `__row`: flex, `justify-content: space-between`, `flex-wrap: wrap`, gap `space-2`;
  - `__note`: flex, gap `space-2`, `border-top`, `padding-top: space-4`, cỡ sm, muted;
  - `__legal`: cỡ xs, muted, căn giữa; link muted, gạch chân khi hover.

- [ ] **Bước 4: Chạy lại lệnh ở Bước 2 và `pnpm exec playwright test packages/css/test/browser/examples.spec.ts --project=light -g auth-layout`.** Mong đợi: PASS, kể cả kiểm tra chữ dài và axe.

- [ ] **Bước 5: Commit** (chỉ khi được phép).

---

### Task 3: Meta, React và icon

**File:**
- Sửa: `packages/css/src/components/auth-layout/meta.ts`
- Sửa: `packages/react/src/components/auth-layout.tsx` (và export trong index nếu file export được liệt kê tay)
- Tạo hoặc sửa: `packages/react/examples/auth-layout/{basic,states,longtext,adtrue-id}.tsx`
- Sửa: `packages/icons/icons.json` (thêm `id`, `login-2`, `shield-check`, `mail`, `player-play`)
- Test: `packages/react/test/components.test.tsx`, `packages/react/test/parity-static.test.tsx` (tự chạy theo ví dụ), `packages/icons/test/usage.test.ts`

**Giao diện:**
- Tạo ra:
  - các part `AuthEyebrow` (`p`), `AuthHeadline` (`p`), `AuthShowcase` (`div`), `AuthDesc` (`p`), `AuthRow` (`div`), `AuthNote` (`div`), `AuthLegal` (`p`);
  - `AuthTile({ subtle?: boolean } & HTMLAttributes<HTMLDivElement>)`, render class `at-auth__tile` và thêm `at-auth__tile--subtle` khi `subtle`.
- Task 4 dùng các part này.

**Các bước:**

- [ ] **Bước 1: Viết test (RED)** trong `components.test.tsx`:
  - `AuthTile subtle adds the modifier`: render `<AuthTile subtle>x</AuthTile>` → class là đúng `"at-auth__tile at-auth__tile--subtle"`; không có `subtle` thì chỉ `"at-auth__tile"`; prop `subtle` không lọt xuống DOM.
  - `Auth parts render their tags`: `AuthHeadline` → `P.at-auth__headline`, `AuthEyebrow` → `P`, `AuthLegal` → `P`, `AuthRow` → `DIV`, `AuthNote` → `DIV`, `AuthShowcase` → `DIV`, `AuthDesc` → `P`.

- [ ] **Bước 2:**
  - Chạy: `pnpm --filter @adtrue/react exec vitest run test/components.test.tsx`
  - Mong đợi: FAIL vì chưa có export.
  - Chạy: `pnpm --filter @adtrue/icons exec vitest run`
  - Mong đợi: FAIL ở `usage.test.ts`, vì CSS và ví dụ của Task 1–2 dùng icon chưa có trong `icons.json`.

- [ ] **Bước 3: Viết code.**
  - **Parts:** viết bằng `part()`; `AuthTile` viết như `StatDelta`, có prop modifier.
  - **meta.ts:**
    - `elements` thêm `eyebrow`, `headline`, `showcase`, `tile`, `desc`, `row`, `note`, `legal`;
    - `extraClasses: ["at-auth__tile--subtle"]`;
    - summary vi/en nhắc thẻ có viền và nút AdTRUE ID;
    - `use` thêm "Dịch vụ chỉ đăng nhập qua AdTRUE ID" / "Services that sign in only through AdTRUE ID".
  - **a11y**, thêm dòng:
    - "`at-auth__headline` is a paragraph, not a heading; the card title stays the page's h1."
    - "The AdTRUE ID button is a link (`<a class=\"at-btn\">`) to the identity provider, outside the password form."
  - **mistakes**, thêm mục: dùng `<button>` trong `at-auth__form` cho AdTRUE ID là sai, đúng là `<a class="at-btn at-btn--block">` đặt sau `at-divider`. Lý do: đây là chuyển hướng, không phải submit form mật khẩu.
  - **Bốn ví dụ React** khớp từng dòng markup với bản HTML.
  - **`icons.json`:** thêm 5 icon.

- [ ] **Bước 4:**
  - Chạy: `pnpm --filter @adtrue/react exec vitest run && pnpm --filter @adtrue/icons exec vitest run`
  - Mong đợi: PASS, parity-static khớp cả 4 ví dụ.
  - Chạy: `pnpm build && pnpm exec playwright test packages/react/test/browser --project=light -g auth`
  - Mong đợi: PASS. Nếu không có test nào khớp `auth`, chạy cả thư mục.

- [ ] **Bước 5: Commit** (chỉ khi được phép).

---

### Task 4: Màn demo `login` và `login-id`

**File:**
- Sửa: `apps/demo-html/screens/login.html` (theo `basic.html` của Task 2: `<main>`, đường dẫn `../adtrue-ui/...`, form gửi tới `dashboard.html`, nút AdTRUE ID `href="dashboard.html"`)
- Tạo: `apps/demo-html/screens/login-id.html` (theo `adtrue-id.html`; nút tới `dashboard.html`)
- Sửa: `apps/demo-html/screens.ts`: screen `login` có `pages: [page("login", "Đăng nhập", "Sign in"), page("login-id", "Đăng nhập bằng AdTRUE ID", "Sign in with AdTRUE ID")]`
- Sửa: `apps/demo-next/app/screens/login/page.tsx`
- Tạo: `apps/demo-next/app/screens/login-id/page.tsx` (`metadata.title` "Đăng nhập Transcoder · AdTRUE")
- Sửa: `apps/docs/src/content/docs/screens/login.mdx` và `apps/docs/src/content/docs/en/screens/login.mdx`: thêm mục `## Đăng nhập bằng AdTRUE ID` / `## Sign in with AdTRUE ID`, chứa `<ScreenDoc screen="login" page="login-id" lang="…" />`
- Test: `tests/screens.parity.spec.ts`, `tests/screens.flows.spec.ts`, `apps/docs/test/build.test.ts`

**Giao diện:** dùng các part của Task 3 và markup của Task 2.

**Các bước:**

- [ ] **Bước 1: Viết test (RED)** trong `tests/screens.flows.spec.ts`:
  - `login-id: the only action is the AdTRUE ID link to the dashboard`:
    - mở `login-id.html`;
    - không có `input` trong `main`;
    - click vào link "Đăng nhập bằng AdTRUE ID" thì URL kết thúc bằng `dashboard.html`.
  - `login: AdTRUE ID link sits under the "hoặc" divider`: trong `login.html`, y của `.at-divider` < y của `a.at-btn` có chữ "AdTRUE ID".

  Parity HTML/Next của `login-id` tự có khi thêm trang vào `screens.ts`.

- [ ] **Bước 2:**
  - Chạy: `pnpm build && pnpm exec playwright test tests/screens.flows.spec.ts tests/screens.parity.spec.ts --project=light -g login`
  - Mong đợi: FAIL, vì chưa có trang hoặc chưa có link.

- [ ] **Bước 3: Viết hai trang HTML, hai trang Next, sửa `screens.ts` và mdx.**

- [ ] **Bước 4:**
  - Chạy lại lệnh ở Bước 2. Mong đợi: PASS.
  - Chạy: `pnpm --filter docs exec vitest run test/build.test.ts`. Mong đợi: PASS, h1 và thanh bên của trang vi khớp bản en.

- [ ] **Bước 5: Commit** (chỉ khi được phép).

---

### Task 5: Pattern cho AI, ảnh visual, kiểm tra toàn bộ

**File:**
- Sửa: `tools/ai-gen/templates/patterns/auth.md`, theo spec:
  - Structure có thêm panel (eyebrow, headline có `em`, pitch, showcase/tile) và thẻ có `at-theme-icon`, `__desc`, `__row`, `at-divider` "hoặc", link AdTRUE ID, `__note`, `__legal`;
  - thêm mục "AdTRUE ID only" có skeleton ngắn;
  - Mistakes có thêm: nút AdTRUE ID là `<a>` chứ không phải submit.
- Tự sinh: `ai/**`, chạy `pnpm ai`.
- Cập nhật: ảnh visual trong `tests/visual/__screenshots__` cho auth-layout và màn login, login-id.

**Các bước:**

- [ ] **Bước 1:** sửa template rồi chạy `pnpm ai`. Mong đợi: `ai/patterns/auth.md` có mục "AdTRUE ID only", các test của tools/ai-gen PASS.
- [ ] **Bước 2:**
  - Chạy: `pnpm exec playwright test --grep @visual --update-snapshots -g "auth|login"`.
  - Xem ảnh mới của login và login-id ở cả hai chế độ sáng và tối, đối chiếu mockup.
  - Ghi vào ledger những gì đã xem.
- [ ] **Bước 3:**
  - Chạy: `pnpm check > <workspace>/check.log 2>&1; tail -40 <workspace>/check.log`
  - Mong đợi: xanh toàn bộ (lint, typecheck, unit, browser, visual).
- [ ] **Bước 4: Commit** (chỉ khi được phép).

CHANGELOG và phát hành 1.9.0 chỉ làm khi người dùng yêu cầu. Khi đó, mục "Thay đổi giao diện" phải ghi: thẻ có viền, panel có vòng tròn, dải panel ở màn hẹp cao hơn.
