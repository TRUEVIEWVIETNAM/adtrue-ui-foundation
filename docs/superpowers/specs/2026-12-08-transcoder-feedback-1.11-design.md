# Bản 1.12.0: góp ý Transcoder về 1.11.0 và hướng dẫn Topbar chuẩn

Ngày: 2026-12-08. Trạng thái: đã duyệt trong hội thoại.
Nguồn: `dooh-transcoder/docs/reports/2026-12-08-adtrue-ui-1.11.0-feedback.md` và phản hồi thực tế khi áp dụng AdTRUE UI sang các dự án khác.

## Vì sao

1. **Sidebar không thu gọn / mở rộng được trên desktop:** `app-shell.css` hiện chỉ đổi theo độ rộng màn hình (`>=1200px` đầy đủ 240px, `768–1199px` rail 64px, `<768px` drawer). Người dùng Transcoder cần thu gọn sidebar trên desktop để thêm bề ngang cho bảng rộng; nếu mỗi dự án tự chép rule rail vào CSS riêng sẽ sớm lệch khỏi hệ thống.
2. **Breadcrumb ở topbar bị bóp nát trên điện thoại:** ở viewport 375px, `.at-topbar__crumb` đứng cạnh nút ☰, tìm nhanh và tài khoản bị ép còn vài chữ (`A.. / .`), buộc dự án phải tự viết class riêng ẩn dưới 600px.
3. **Thiếu mẫu menu tài khoản chuẩn ở topbar và vướng ARIA của Avatar:** demo 1.11.0 chỉ gắn link `login.html` vào avatar, chưa có mẫu chuẩn avatar mở menu chứa tên/email và `<form method="post">` Đăng xuất. Đồng thời rule `AT-ARIA-01` trên `.at-avatar` chữ tắt đang bắt `aria-label` ngay cả khi avatar mang `aria-hidden="true"` bên trong nút trigger đã có `aria-label`.
4. **Dự án apply dựng header/topbar lệch thiết kế:** một số dự án để trống hoàn toàn bên trái topbar và trải thẳng icon + email + nút "Đăng xuất" dạng chữ trực tiếp lên thanh topbar thay vì gom vào menu tài khoản. Nguyên nhân là `topbar/meta.ts` chưa có mục `mistakes`, `guides/ui-patterns/navigation` chưa quy định bố cục chuẩn của topbar, và `adtrue-ui check` chưa cảnh báo lỗi này.

## Mục tiêu, không làm và chống mục tiêu

### Mục tiêu
- Cho phép thu gọn / mở rộng sidebar trên desktop (`>=1200px`) qua nút toggle trong `at-sidebar__footer`, tái dùng giao diện rail sẵn có, có tooltip nổi không bị cắt, nhớ trạng thái (kèm hỗ trợ SSR tránh nháy trang), và có API đầy đủ cho HTML/JS lẫn `@adtrue/react`.
- Tự động ẩn `.at-topbar__crumb` dưới `600px` để topbar di động luôn gọn.
- Chuẩn hoá mẫu menu tài khoản ở topbar (HTML + `TopbarAccount` trong React + icon `logout`), gỡ mâu thuẫn ARIA của avatar trang trí.
- Bổ sung hướng dẫn chuẩn về Topbar cho bên apply (docs, `ai/`, demo screens) và thêm luật `AT-TOPBAR-01` (mức `warn`) trong `adtrue-ui check`.

### Không làm
- Không cho phép mở rộng sidebar ở tablet (`768–1199px`): tablet giữ nguyên rail cố định.
- Không đặt nút thu gọn sidebar lên topbar (nút đặt trong `at-sidebar__footer`).
- Không biến `AT-TOPBAR-01` thành `error`: giữ mức `warn` để không làm gãy build ở các màn đặc thù.
- Không tách component CSS mới `at-account-menu`: tái dùng `at-menu--end` + `at-topbar__action` + `at-avatar--sm`.

### Chống mục tiêu (tránh gây lỗi ngược)
- Không phá ranh giới Server/Client Component của `topbar.tsx` và `sidebar.tsx` (trang Next.js chỉ dùng `Topbar*` / `Sidebar*` tĩnh vẫn ship 0 byte `@adtrue/js`).
- Không làm `.at-sidebar__tooltip` bị cắt bởi `.at-sidebar { overflow-y: auto }`.
- Không thêm icon không được sử dụng vào `packages/icons/icons.json` (giữ chính sách sprite bản 1.4 và pass `packages/icons/test/usage.test.ts`).

## Ràng buộc

- Bản minor `1.12.0`: không đổi tên hay xoá class, token, prop, rule ID hiện có.
- Tiền tố CSS `--at-` / `at-`, đạt WCAG AA (4.5:1 chữ, 3:1 viền focus và đồ hoạ), không tải tài nguyên ngoài lúc chạy, icon từ `@tabler/icons` biên dịch vào sprite.
- Tên component/mục tài liệu giữ tiếng Anh theo quy ước `apps/docs/test/build.test.ts`; nội dung giải thích tiếng Việt trong docs `/vi`, tiếng Anh trong bản gốc `/` và `ai/`.
- TDD: viết test trước, `pnpm check` xanh, chạy `pnpm ai`, cập nhật CHANGELOG. Không tự commit/push khi chưa được yêu cầu.

## Các cách đã cân nhắc

1. **Cách 1 — Trọn gói theo kiến trúc sẵn có *(đã chọn)*:**
   - Dùng `data-collapsed="true"` trên `[data-at-shell]` tái dùng trực tiếp rule rail của `@media (min-width: 768px)`; nút `at-sidebar__toggle` trong `at-sidebar__footer`; tooltip chế độ rail dùng `float()` trong `overlay.ts` (`position: fixed`, không bị `overflow-y: auto` cắt); tự lưu `localStorage` kèm tôn trọng giá trị `data-collapsed` do server render; thêm `TopbarAccount` trong React; thêm `AT-TOPBAR-01` (`warn`) và hướng dẫn apply.
   - Đánh đổi: thêm một ít logic trong `shell.ts`, đổi lại mọi sản phẩm (Go, PHP, HTML tĩnh, Next.js) chạy đồng nhất ngay mà không phải tự viết JS lặp lại.
2. **Cách 2 — Tối giản JS *(không chọn)*:**
   - Dùng `title` gốc trình duyệt thay tooltip nổi, không lưu `localStorage` trong thư viện, không thêm `TopbarAccount` (chỉ mở rộng `DropdownMenu` nhận prop `trigger`).
   - Đánh đổi: `title` trễ và không hỗ trợ bàn phím; mỗi dự án lại phải tự viết đoạn nhớ trạng thái và tự ghép menu tài khoản theo kiểu riêng.
3. **Cách 3 — Tạo component CSS mới và tooltip thuần CSS *(bỏ từ đầu)*:**
   - Tạo `at-account-menu` riêng trùng 90% với `at-menu`, còn bọc `.at-tooltip` thuần CSS quanh từng mục sidebar sẽ bị `overflow-y: auto` cắt mất.

## Thiết kế chi tiết

### 1. Thu gọn / mở rộng sidebar trên desktop

- **Icons (`packages/icons/icons.json`):**
  - Thêm `layout-sidebar-left-collapse` và `logout`.
  - *(Quyết định kỹ thuật — khớp chính sách sprite 1.4 và `packages/icons/test/usage.test.ts`)*: **không** thêm `layout-sidebar-left-expand` vì nút toggle dùng `layout-sidebar-left-collapse` và lật ngang bằng CSS `transform: scaleX(-1)` khi `[data-collapsed="true"]` (cách này cũng giữ đúng hướng icon ngay cả khi SSR render sẵn `data-collapsed="true"` trước khi JS chạy).
  - Xoá `logout` khỏi `REMOVED_ICONS` trong `packages/lint/src/icons.ts` và đổi fixture kiểm thử icon bị gỡ bản 1.4 trong `packages/lint/test/rules.test.ts` sang một icon khác vẫn nằm trong `REMOVED_ICONS` (ví dụ `moon` hoặc `clock`).

- **CSS (`app-shell.css`, `sidebar.css`):**
  - Trong `packages/css/src/components/app-shell/app-shell.css`, ở `@media (min-width: 1200px)`, đổi các selector mở rộng từ `.at-shell` thành `.at-shell:not([data-collapsed="true"])` (gồm `grid-template-columns: 240px minmax(0, 1fr)`, `.at-sidebar__label/.section/.count`, `.at-sidebar__item`, `.at-sidebar__logo`). Nhờ đó khi `[data-collapsed="true"]`, toàn bộ rule rail 64px của `@media (min-width: 768px)` tự động áp dụng mà không nhân bản CSS.
  - Thêm style cho `.at-sidebar__toggle` trong `packages/css/src/components/sidebar/sidebar.css`:
    - Ẩn mặc định dưới 1200px (`display: none`); trong `@media (min-width: 1200px)` đặt `display: flex`.
    - Kiểu dáng đồng bộ với `.at-sidebar__item` (full width, `border: 0`, nền trong suốt, màu `var(--at-color-sidebar-text)`, `min-height: 36px`, padding/radius/hover/focus-visible dùng `var(--at-color-sidebar-focus-ring)` đạt >= 3:1).
    - Khi ở trạng thái rail (`.at-shell[data-collapsed="true"] .at-sidebar__toggle`): `justify-content: center`, icon bên trong lật ngang `transform: scaleX(-1)` (tôn trọng `prefers-reduced-motion`).
  - Thêm style `.at-sidebar__tooltip` (trong `sidebar.css` hoặc `app-shell.css`): dùng cùng ngôn ngữ hình ảnh với `.at-tooltip__content` (`position: fixed`, `z-index: var(--at-z-toast)`, nền `var(--at-color-text)`, chữ `var(--at-color-surface)`, `font-size: var(--at-font-size-xs)`, `padding: var(--at-space-1) var(--at-space-2)`, `border-radius: var(--at-radius-sm)`, `box-shadow: var(--at-shadow-md)`, `pointer-events: none`, ẩn tới khi có `[data-at-placed]`).
  - Meta:
    - `sidebar/meta.ts`: thêm `toggle` (và `tooltip`) vào `elements`; thêm yêu cầu ARIA cho `.at-sidebar__toggle` phải có `aria-label`.
    - `app-shell/meta.ts`: thêm state `data-collapsed` (`"true" | "false"`), tài liệu hoá thuộc tính `data-at-persist` và cách server render sẵn từ cookie để tránh nháy trang.

- **Markup HTML chuẩn của nút toggle (đặt trong `.at-sidebar__footer`):**
  ```html
  <button class="at-sidebar__toggle" type="button" aria-controls="at-nav" aria-expanded="true" aria-label="Thu gọn menu" data-at-label-collapse="Thu gọn menu" data-at-label-expand="Mở rộng menu" data-at-js-only hidden>
    <svg class="at-icon" width="20" height="20" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-layout-sidebar-left-collapse"/></svg>
    <span class="at-sidebar__label">Thu gọn</span>
  </button>
  ```

- **JS (`packages/js/src/behaviors/shell.ts`):**
  - Giữ nguyên toàn bộ hành vi drawer mobile (`data-state="open|closed"`, `at:openchange`, `setOpen`).
  - Khi tìm thấy `.at-sidebar__toggle` trong `[data-at-shell]`:
    - Gỡ thuộc tính `hidden` (nút có `data-at-js-only hidden` nên ẩn sạch khi không có JS).
    - Persistence: key mặc định `"at-sidebar-collapsed"`, lưu `"1"` / `"0"` trong `localStorage` (bọc `try/catch`). Nếu `data-at-persist="false"` thì không đọc/ghi `localStorage`; nếu `data-at-persist="<custom-key>"` thì dùng key đó.
    - Khởi tạo state: nếu `[data-at-shell]` đã có thuộc tính `data-collapsed` (`"true"` hoặc `"false"`, ví dụ server render từ cookie), giữ nguyên không ghi đè từ `localStorage`; nếu chưa có, đọc từ `localStorage` và gán `data-collapsed="true"` nếu giá trị là `"1"`.
    - Đồng bộ thuộc tính nút: `aria-expanded` = `"false"` khi thu gọn, `"true"` khi mở rộng; `aria-label` = `data-at-label-expand` (mặc định `"Mở rộng menu"`) khi thu gọn, `data-at-label-collapse` (mặc định `"Thu gọn menu"`) khi mở rộng.
    - Khi bấm nút: đảo trạng thái, ghi `localStorage` (nếu bật persist), đồng bộ ARIA, và bắn `emit(el, "at:change", { value: collapsed })`.
    - Controller đăng ký cả `setOpen` (drawer) và `setValue` (cập nhật `collapsed` từ React mà không bắn event).
  - **Tooltip chế độ rail (cả tablet `768–1199px` lẫn desktop `>=1200px` khi `data-collapsed="true"`):**
    - Tạo 1 `<div class="at-sidebar__tooltip" role="tooltip" hidden>` đánh dấu `generated()`, gắn vào `.at-shell` (dọn dẹp trong cleanup).
    - Kiểm tra chế độ rail bằng kích thước thực tế của sidebar (hoặc media query `768–1199px` / `>=1200px` + `data-collapsed="true"`).
    - Khi `mouseenter` / `focusin` lên `.at-sidebar__item` hoặc `.at-sidebar__toggle` ở chế độ rail: đọc text từ `.at-sidebar__label` (riêng `.at-sidebar__toggle` khi đang thu gọn ưu tiên đọc `aria-label` để hiện `"Mở rộng menu"`), hiện tooltip và định vị bằng `float(target, tip, "right")` (`position: fixed`). Ẩn khi `mouseleave`, `focusout`, `Escape`, click, hoặc khi rời chế độ rail.

- **React (`@adtrue/react`):**
  - `packages/react/src/components/app-shell.tsx`:
    - `AppShellProps` thêm `collapsed?: boolean`, `defaultCollapsed?: boolean`, `onCollapsedChange?: (collapsed: boolean) => void`, `persist?: boolean | string`.
    - Dùng `useBehaviorNode` + `useControlledValue(node, collapsed, rev)` nối `onChange` -> `onCollapsedChange?.(Boolean(v))`.
    - Khi truyền `collapsed` hoặc `defaultCollapsed`, render sẵn `data-collapsed={initial ? "true" : "false"}` để SSR khớp ngay khung đầu. Khi truyền `persist={false}` -> `data-at-persist="false"`; `persist="key"` -> `data-at-persist="key"`.
  - `packages/react/src/components/sidebar.tsx` *(giữ Server-Component-safe, không cần `"use client"` vì `AppShell` chạy behavior `shell`)*:
    - Thêm `SidebarToggle` với props `controls?: string` (mặc định `"at-nav"`), `collapseLabel?: string` (mặc định `"Thu gọn menu"`), `expandLabel?: string` (mặc định `"Mở rộng menu"`), `children?: ReactNode` (mặc định `"Thu gọn"`).
    - Export `SidebarToggle` và `SidebarToggleProps` từ `packages/react/src/index.ts`.

### 2. Breadcrumb ở topbar trên màn hẹp (`<600px`)

- Trong `packages/css/src/components/topbar/topbar.css`, trong `@media (max-width: 599px)`, thêm:
  ```css
  .at-topbar__crumb {
    display: none;
  }
  ```
- `.at-topbar__title` đặt trực tiếp trong `.at-topbar` (không nằm trong `.at-topbar__crumb`) vẫn giữ nguyên hiển thị với `text-overflow: ellipsis`.
- Thêm test Playwright ở `375×812` xác nhận `.at-topbar__crumb` bị ẩn và các nút topbar còn lại (`menu`, `search`, `action`, `account`) hiển thị gọn, không tràn ngang hay chồng chéo.

### 3. Menu tài khoản chuẩn ở topbar và sửa vướng ARIA của Avatar

- **Sửa vướng ARIA của Avatar trang trí:**
  - `packages/css/src/components/avatar/meta.ts`: đổi selector ARIA từ `.at-avatar:not(:has(img))` thành `.at-avatar:not(:has(img)):not([aria-hidden="true"])`.
  - `packages/react/src/components/avatar.tsx`: khi `rest["aria-hidden"]` là `true` hoặc `"true"`, bỏ `role="img"` để tránh mâu thuẫn ARIA.
- **CSS (`dropdown-menu.css`):**
  - Thêm `.at-menu__content > form { margin: 0; }` để `<form method="post">` chứa nút Đăng xuất không phát sinh khoảng trống ngoài ý muốn.
- **Markup HTML chuẩn:**
  ```html
  <details class="at-menu at-menu--end" data-at-menu>
    <summary class="at-menu__trigger at-topbar__action" aria-haspopup="menu" aria-label="Tài khoản">
      <span class="at-avatar at-avatar--sm" aria-hidden="true">DK</span>
    </summary>
    <div class="at-menu__content" role="menu" aria-label="Tài khoản">
      <p class="at-menu__label">Duy Khánh<br>khanh.bui@attvietnam.vn</p>
      <hr class="at-menu__separator">
      <a class="at-menu__item" role="menuitem" href="settings.html">Cài đặt tài khoản</a>
      <form method="post" action="/logout">
        <button class="at-menu__item at-menu__item--danger" role="menuitem" type="submit">
          <svg class="at-icon" width="16" height="16" aria-hidden="true" focusable="false"><use href="/adtrue-ui/icons/sprite.svg#at-icon-logout"/></svg>
          Đăng xuất
        </button>
      </form>
    </div>
  </details>
  ```
- **React (`packages/react/src/components/topbar-account.tsx`):**
  - *(Quyết định kỹ thuật — theo đúng tiền lệ `input-action.tsx` bên cạnh `input.tsx` để pass `boundaries.test.ts` và `apps/demo-next/test/build.test.ts`)*: đặt `TopbarAccount` ở tệp `"use client"` riêng `packages/react/src/components/topbar-account.tsx`, export từ `packages/react/src/index.ts`, giữ `topbar.tsx` hoàn toàn Server-Component-safe.
  - Cập nhật `tools/ai-gen/src/react-props.ts` (hoặc `generate.ts`) để gộp companion file `topbar-account` vào mục React của component `topbar` (hiển thị trong `ai/components/topbar.md`, `ai/components.json` và trang docs `/components/topbar/`).
  - *(Quyết định thiết kế API `TopbarAccount`)*:
    - Props: `label?: string` (mặc định `"Tài khoản"`), `name?: string`, `email?: string`, `initials?: string`, `src?: string`, `open?: boolean`, `defaultOpen?: boolean`, `onOpenChange?: (open: boolean) => void`, `children?: ReactNode`.
    - Trigger: nếu có `src` hoặc `initials`, render `<Avatar size="sm" src={src} aria-hidden="true">{initials}</Avatar>`; nếu không có cả hai, fallback sang `<Icon name="user" size={20} />`.
    - Header trong menu: nếu có `name` hoặc `email`, render một thẻ `<p className="at-menu__label">` gồm `name`, `<br />` (khi có cả hai), và `email`; đồng thời **tự động chèn `<hr className="at-menu__separator" />`** ngay sau header nếu `children` có nội dung (người dùng không cần tự truyền `<MenuSeparator />` ở đầu `children`).
- **Demo screens (`apps/demo-html/screens/*.html` có shell và `apps/demo-next/app/screens/_ui/shell.tsx`):**
  - Cập nhật đồng bộ cả hai bộ demo (giữ parity 1:1) sang dùng menu tài khoản mới ở topbar và nút `SidebarToggle` trong `at-sidebar__footer`. (Ở demo tĩnh có thể dùng `<form method="get" action="login.html">` hoặc nút chuyển về `login.html` nhưng giữ nguyên cấu trúc `<form>` + `button.at-menu__item--danger` để khớp mẫu chuẩn và hoạt động được trên trang tĩnh; trong docs/ví dụ hướng dẫn ghi rõ `method="post" action="/logout"`.)

### 4. Hướng dẫn chuẩn Topbar cho bên apply và luật `AT-TOPBAR-01` (`warn`)

- **Luật `AT-TOPBAR-01`** (`level: "warn"`, `category: "style"` trong `packages/lint/src/rules.ts` và `checkTopbar` trong `packages/lint/src/components.ts`, chạy trong `checkStructure` cho cả partial và full HTML):
  - Dùng chiến lược **blocklist (chỉ bắt anti-pattern rõ rệt)** thay vì allowlist hẹp, để các app thoải mái thêm phần tử mở rộng hợp lệ (`at-indicator`, `at-tooltip`, `at-badge`, `at-status`, `at-select`, `at-combobox`, `at-segmented`, `at-search`, `at-icon-btn` hay widget trạng thái riêng) mà không bị cảnh báo oan.
  - Trên mỗi `.at-topbar` (bỏ qua nếu start tag của `.at-topbar` là template sinh động):
    1. **Thiếu ngữ cảnh bên trái:** nếu bên trong không có `.at-topbar__title` và không có `.at-topbar__crumb` -> báo `warn` nhắc đặt tên công ty/ứng dụng bằng `at-topbar__title` hoặc `at-topbar__crumb`.
    2. **Đặt nút CTA hoặc form trực tiếp lên topbar:** trên từng phần tử con trực tiếp (`box.children`, bỏ qua `script`, `style`, `[hidden]` và thẻ có template tag trong start tag), nếu mang class `at-btn` (trừ trigger `.at-menu__trigger` / `.at-popover__trigger`) hoặc là `<form>` không mang class `at-search` -> báo `warn`: nút hành động trang đặt ở `at-page-header__actions`, form Đăng xuất đặt trong menu tài khoản `at-menu--end`.
    3. **Đặt menu phụ, tiêu đề trang, hoặc chữ/link trơn lên topbar:** con trực tiếp là `<nav>`, `<h1>`–`<h6>`, hoặc thẻ `<a>` / `<button>` / `<span>` / `<p>` **không mang bất kỳ class `at-*` nào** (ví dụ `<span>khanh.bui@attvietnam.vn</span>` hay `<a href="/logout">Đăng xuất</a>`) -> báo `warn`: dùng phần tử/component AdTRUE UI chuẩn hoặc gom vào menu tài khoản.
- **Tài liệu hướng dẫn cho bên apply:**
  - `guides/ui-patterns/navigation/` (`en.md`, `vi.md`, `meta.ts`, `examples/`): bổ sung mục **Topbar anatomy** (trái: menu di động + ngữ cảnh `title`/`crumb`; giữa: `spacer`; phải: tìm nhanh + nút icon toàn cục + menu tài khoản `at-menu--end`), bảng những gì được đặt (kể cả phần tử mở rộng hợp lệ như `at-indicator`, `at-badge`, `at-select`, `at-search`, `at-tooltip`, `at-status`) và những gì không được đặt trên topbar, ví dụ **DO** (topbar đầy đủ có menu tài khoản) và **DON'T** (trái trống, phải trải thẳng email + nút Đăng xuất — gắn `breaks: ["AT-TOPBAR-01"]` để test `tools/guides` xác minh tự động).
  - `packages/css/src/components/topbar/meta.ts` + `examples/`: điền mục `mistakes` (bỏ trống bên trái, đặt email/Đăng xuất trực tiếp, đặt nút CTA của trang lên topbar) và bổ sung ví dụ có crumb + search + account menu.
  - `packages/css/src/components/app-shell/meta.ts` và `sidebar/meta.ts`: bổ sung hướng dẫn thu gọn sidebar, `data-collapsed`, cookie SSR chống nháy trang.
  - `tools/ai-gen/templates/consumer/AGENTS.md` và `SKILL.md`: nhắc AI bên dự án xử lý cả các cảnh báo bố cục (`AT-TOPBAR-01`, `AT-ACTIONS-01`, `AT-DATE-01`) bên cạnh mục tiêu 0 errors.
  - Chạy `pnpm ai` để sinh lại `ai/` và cập nhật đồng bộ `apps/docs` MDX theo `guides/`.

## Để người làm tự quyết

- Thời gian trễ hover của tooltip rail (gợi ý 150–300ms hoặc tức thì; focus bằng bàn phím luôn hiện tức thì).
- Câu chữ chính xác của thông báo `AT-TOPBAR-01` (miễn nêu rõ nguyên nhân và hướng sửa như `AT-ACTIONS-01`).
- Cách tổ chức và phân bổ file test chi tiết trong từng package.
