# AdTRUE UI Foundation: bản thiết kế

| Mục | Giá trị |
|---|---|
| Ngày | 30/11/2026 |
| Trạng thái | **Đã duyệt** (Product Owner, 30/11/2026) |
| Repo | `~/Projects.nosync/adtrue-ui-foundation` |
| Mockup hướng nhìn đã chọn | `.superpowers/brainstorm/*/content/visual-direction-v2.html`, phương án **E** |
| Giấy phép | **Đóng** (bảo lưu mọi quyền, `UNLICENSED`), mã nguồn thuộc công ty. Repo GitHub `TRUEVIEWVIETNAM/adtrue-ui-foundation` để **Public** (PO, 30/11/2026): ai cũng xem được mã nguồn và docs, nhưng không được cấp quyền dùng lại |
| Hạn chót | Không có; làm lần lượt M1 → M5 (PO) |
| Trình duyệt | Chỉ trình duyệt hiện đại cho trang quản trị: Chrome, Edge, Firefox, Safari (hai bản mới nhất). Không cần hỗ trợ webview của TV hay player DOOH (PO) |

## 1. Vì sao làm

Các sản phẩm AdTRUE đang tự vẽ giao diện riêng và đã lệch nhau ngay từ gốc:

| | AdTRUE Cloud (`adtrue.cloud`, nhánh `release/app`, theme `adtrue_tabler`) | ATT MCP Hub (`ATT-MCP/services/mcp-hub`) |
|---|---|---|
| Nền | Tabler (Bootstrap 5) + 9 file CSS ghi đè + lớp tương thích AdminLTE | Tailwind v4, kiểu TailAdmin, không JavaScript |
| Font | Inter | Montserrat |
| Tím chính | `#6b3ff2` | `#6941d9` (thang 25–950) |
| Khối | trắng, không viền | trắng, viền 1px |
| Thẻ số liệu | tô đặc màu | trắng, có icon |

Dự án mới (Next.js như `noti.one`, hay server-side render như Drupal 7, Go `html/template`, CodeIgniter/Laravel) lại tự chọn tiếp, và AI viết code cho các dự án này không có chuẩn nào để bám theo.

**AdTRUE UI Foundation** là một chuẩn UI duy nhất cho mọi sản phẩm AdTRUE, gồm:

1. **Design system**: token, quy tắc, cách dùng từng component. Viết cho cả người và AI đọc.
2. **Thư viện UI**: dùng được ở cả dự án Next.js lẫn dự án render phía server, giao diện hai bên giống hệt nhau.
3. **Trang docs công khai, song ngữ**: mọi người (trong và ngoài công ty) mở trình duyệt là xem được token, component, màn demo và code mẫu.

Thành công nghĩa là: một dev hoặc một AI mở docs (hoặc `llms.txt`) ra là dựng được màn hình đúng chuẩn AdTRUE ở bất kỳ stack nào, không cần tự chọn màu, chữ hay khoảng cách.

## 2. Mục tiêu, ngoài phạm vi, điều cấm

**Mục tiêu**
- Một nguồn token duy nhất, sinh ra mọi định dạng cần dùng.
- Khoảng 50 component đầy đủ như một UI lib (danh sách ở §6), mỗi cái có bản HTML/CSS và bản React cho ra cùng một giao diện.
- Bộ màn demo hoàn chỉnh (§7), có ở cả bản HTML và bản Next.js, sáng và tối, desktop và điện thoại.
- Trang docs công khai, tiếng Việt mặc định, tiếng Anh theo sau.
- **Tối ưu cho AI:** đủ file, guide và bộ kiểm tra để AI đọc và làm theo đúng 100% design system, đo bằng bộ eval (§5.6).

**Ngoài phạm vi đợt này**
- Không chuyển AdTRUE Cloud hay Hub sang thư viện mới. Việc đó sẽ làm ở các dự án sau; thư viện chỉ cần *có thể* chuyển được (chung sống với Bootstrap/Tabler, chạy không JS).
- Không làm thư viện Figma.
- Không làm component cho Vue, Zalo Mini App (`zmp-ui`) hay app native. Token JSON vẫn dùng được cho các nơi này.

**Điều cấm** (làm ra mà vi phạm thì coi như hỏng, dù chạy được)
- **Màu mè.** Hướng đã duyệt (cập nhật 01/12/2026, spec `2026-12-01-mantine-style-design.md`) lấy cảm hứng từ Mantine UI (https://mantine.dev), giữ màu AdTRUE: cho phép nền nhạt (`color-<c>-light`) cho badge, alert, notification, chip, nút phụ; màu đậm chỉ cho hành động chính, mục đang chọn và badge / indicator / theme icon cần nổi bật; không gradient ngoài logo; nền trang và thẻ không tô màu. Mantine chỉ là nguồn tham khảo giao diện, không phải thư viện phụ thuộc.
- **Bản HTML và bản React lệch nhau.** Cùng một component, hai bản phải ra cùng pixel.
- **Bắt buộc phải có JavaScript cho chức năng cơ bản.** Trang SSR không JS (như Hub, CSP `'self'`) phải dùng được toàn bộ component tĩnh.
- **Tải tài nguyên từ bên ngoài lúc chạy** (Google Fonts, CDN icon). Mọi font và icon đi kèm gói.
- **Phá giao diện của trang đang có** khi nhúng vào (vd nhúng vào Drupal đang chạy Tabler).

## 3. Ràng buộc

- **Stack đích:**
  - Next.js 15 + React 19 (App Router, Server Components), có dự án dùng Tailwind v4.
  - Drupal 7 + theme Tabler/Bootstrap 5 + jQuery.
  - Go `html/template` không JS, CSP `'self'`.
  - CodeIgniter / Laravel Blade.
- **Tiếng Việt có dấu đầy đủ** trong font và trong mọi component (chiều cao dòng đủ cho dấu chồng). Chữ mặc định trong component phải đổi được ngôn ngữ (Cloud có cả tiếng Nhật).
- **Tiếng Nhật** *(quyết định của người viết spec)*: không đóng gói font Nhật (quá nặng). Chuỗi font sẽ rơi về font Nhật của hệ thống (Hiragino, Yu Gothic, Noto Sans JP), khai báo sẵn trong token font.
- **Chế độ tối** có từ đầu: theo cài đặt máy, và ép được bằng thuộc tính trên `<html>`.
- **Trợ năng:** WCAG 2.1 AA (tương phản, bàn phím, focus rõ, vùng chạm ≥ 44px trên điện thoại).
- **Responsive, mobile trước:** kiểm ở 360, 768, 1024, 1280, 1440. Trang không bị cuộn ngang.
- **Docs công khai:** không chứa dữ liệu khách hàng thật, không lộ tên miền hay địa chỉ nội bộ.

## 4. Các cách đã cân nhắc

| Cách | Mô tả | Được | Mất |
|---|---|---|---|
| **1. CSS làm lõi, React là lớp bọc mỏng (đã chọn)** | Token → CSS variables; component viết bằng class CSS thuần; React render ra đúng các class đó | Một nguồn giao diện cho mọi stack; chạy không JS; AI chỉ học một bộ tên class; nâng cấp bằng cách đổi phiên bản gói | Phải giữ kỷ luật để React không tự thêm style |
| 2. Tailwind làm lõi, component kiểu shadcn (copy code) | Theme Tailwind + đoạn code chép vào từng dự án | Hợp Hub và noti.one | Drupal và CodeIgniter phải thêm bước build Tailwind; chuỗi class dài khiến AI chép lệch; code đã chép thì không nâng cấp được từ gốc |
| 3. Web Components | `<at-button>` viết bằng Lit | Viết một lần cho mọi framework | Bắt buộc có JS (trái với Hub); khó áp style cho form Drupal; dễ lỗi khi render phía server bằng Next.js |

**PO chọn cách 1** (30/11/2026), vì chỉ cách này phục vụ được cả trang không JS lẫn Next.js mà giao diện vẫn giữ nguyên. Theme Tailwind v4 vẫn được sinh ra từ token, nên dự án dùng Tailwind vẫn có utility đúng màu (xem §5.1).

## 5. Kiến trúc

Monorepo, mỗi gói một việc:

```
adtrue-ui-foundation/
  packages/
    tokens/   @adtrue/tokens  nguồn token (JSON) → CSS variables, theme Tailwind v4, JSON, TS
    css/      @adtrue/css     CSS của mọi component, font, icon; một file adtrue.css dựng sẵn
    js/       @adtrue/js      hành vi tuỳ chọn (dialog, dropdown, tabs, toast…), JS thuần, không framework
    react/    @adtrue/react   component React render ra đúng class của @adtrue/css
    icons/    @adtrue/icons   bộ con Material Symbols tự host + component <Icon> + sprite SVG
    lint/     @adtrue/lint    CLI `adtrue-ui check` + cấu hình Stylelint/ESLint để AI và CI tự kiểm (§5.6)
  ai/         bộ file cho AI, sinh tự động (§5.6), đi kèm mỗi bản phát hành
  evals/      bộ đề kiểm AI có làm đúng design system không (§5.6)
  apps/
    docs/       trang docs công khai (Astro Starlight): token, component, bản HTML của màn demo
    demo-next/  app Next.js App Router thật, chứa bản Next.js của màn demo; docs nhúng hoặc dẫn link sang
  AGENTS.md / CLAUDE.md       quy tắc cho AI làm việc trong repo này
```

### 5.1 Token (`@adtrue/tokens`)

- **Nguồn** là JSON theo chuẩn W3C Design Tokens, gồm ba tầng:
  - Tầng **gốc**: thang màu, cỡ chữ, khoảng cách.
  - Tầng **ngữ nghĩa**: `bg`, `surface`, `border`, `text`, `text-muted`, `primary`, `danger`… có giá trị riêng cho sáng và cho tối.
  - Tầng **component**, chỉ khi thật sự cần.
- **Đầu ra:**
  - `tokens.css`: biến `--at-*`.
  - `tailwind.css`: khối `@theme` cho Tailwind v4.
  - `tokens.json`: phẳng, dành cho AI và cho app không dùng web.
  - `tokens.ts`.
- **Quy tắc:** component chỉ được dùng token ngữ nghĩa, không dùng token gốc và không dùng mã màu trực tiếp. Có kiểm tra tự động cho việc này (lint).

**Giá trị đã chốt (hướng E):**

| Token | Sáng | Ghi chú |
|---|---|---|
| Font giao diện | Inter (biến thiên, có tiếng Việt), số căn đều (`tnum`) | Montserrat chỉ dùng trong logo |
| Tím chính `primary` | `#5b3cc4` | Chỉ cho nút chính, mục đang chọn, liên kết, focus |
| Navy thanh bên | `#1b1440` | Giữ nhận diện chung của Cloud và Hub |
| Nền trang | xám trung tính rất nhạt (~`#fafafa`) | |
| Bề mặt | `#fff`, viền 1px (~`#e4e4e7`) | Thẻ có bóng `shadow-xs`; menu / popover `shadow-md`, toast `shadow-lg`, hộp thoại `shadow-xl` |
| Bo góc | 4 / 6 / 8 / 12 / 16px (`xs`–`xl`), mặc định 8px cho nút, ô nhập, thẻ; 12px hộp thoại | Theo Mantine |
| Chiều cao control | 28 / 32 / 36 / 44 / 52px (`xs`–`xl`), mặc định 36px | Theo Mantine |
| Trạng thái | xanh lá, vàng cam, đỏ, xanh dương, xám | Mỗi màu có bộ `light`, `light-hover`, `light-text`, `filled`, `filled-hover`, `on-filled`; component chọn qua hai trục `variant` × `color` |
| Dải màu logo | cyan → tím → magenta → coral | Chỉ cho logo và hình minh hoạ, không dùng trong giao diện |

**Phần để builder làm:**
- Sinh thang đầy đủ (25–950) cho primary, trung tính và các màu trạng thái, cả sáng lẫn tối, từ các giá trị gốc ở trên. Cặp chữ/nền nào cũng phải đạt AA.
- Thang chữ: thân 14px, bảng 14px, tiêu đề trang 20–24px.
- Thang khoảng cách: bội số của 4px.
- Độ nổi: thang `shadow-xs`…`xl` (có bản tối); thẻ dùng `xs`, lớp nổi dùng `md`–`xl`.
- Chuyển động: ngắn, tắt khi người dùng bật `prefers-reduced-motion`.

### 5.2 CSS (`@adtrue/css`)

- **Tên class:** tiền tố `at-`, kiểu BEM, ví dụ `at-btn`, `at-btn--primary`, `at-btn__icon`. Trạng thái dùng thuộc tính ARIA hoặc `data-*` (`aria-selected`, `data-state="open"`), không dùng class riêng cho trạng thái.
- **Không đụng trang chủ nhà, và không bị trang chủ nhà làm vỡ** *(quyết định của người viết spec)*:
  - Token và reset nằm trong `@layer at.tokens, at.reset`.
  - **Rule của component không nằm trong layer.** Mỗi rule dùng đúng một class (`.at-btn`), nên vẫn thắng rule theo tên thẻ của trang chủ nhà (vd Bootstrap reboot định dạng `button`, `table`), mà class của dự án vẫn đè lại được khi cần.
  - Mỗi component tự đặt mọi thuộc tính nó cần (font, chiều cao dòng, viền, nền, margin), không dựa vào reset. Nhờ vậy component vẫn đúng khi đứng cạnh Tabler trên cùng một trang, không bắt buộc phải nằm trong `.at-root`.
  - Phần reset toàn trang chỉ bật khi dùng file riêng `adtrue-reset.css`, hoặc chỉ áp trong `.at-root`.
  - Không có selector trần như `button` hay `table` ngoài phạm vi đó.
  - CSS **không định dạng markup form do Drupal sinh ra** (`.form-item`, FAPI). Thay vào đó, hướng dẫn chuyển đổi (§5.6) cung cấp đoạn mẫu `template.php` để FAPI sinh ra markup `at-`.
- **Chế độ tối:** theo `prefers-color-scheme`, và ép được bằng `data-theme="light|dark"` trên `<html>`.
- **Cách phát hành:**
  - Gói npm để import.
  - File `adtrue.css` (+ `adtrue.min.css`) dựng sẵn, kèm font và icon, để chép thẳng vào `sites/all/themes/...` hay `static/` cho dự án không có bước build.
  - Có thể nhúng từng component riêng.
- **Không JS:** mọi thứ tĩnh (nút, form, bảng, thẻ, badge, alert, phân trang…) chạy không cần JS. Thứ gì có tương tác thì phải có đường chạy được không JS:
  - Tab: dùng link.
  - Dialog: route riêng hoặc `<dialog>`, có cách hiển thị khi không JS.
  - Dropdown: `<details>`.

### 5.3 Hành vi tuỳ chọn (`@adtrue/js`)

- JS thuần, chạy theo kiểu nâng cấp dần: tự gắn vào phần tử có `data-at-*` (vd `data-at-dialog`, `data-at-dropdown`).
- Không phụ thuộc jQuery; chạy cùng jQuery của Drupal mà không xung đột.
- Phần quản lý focus, phím Esc, phím mũi tên, `aria-*` phải theo đúng mẫu của WAI-ARIA Authoring Practices.

### 5.4 React (`@adtrue/react`)

> **Đổi so với bản duyệt đầu** (PO chọn ngày 30/11/2026, phương án A): không dựng trên Radix. React render **đúng markup** của bản HTML và dùng lại hành vi của `@adtrue/js`, để hai bản trùng nhau mà hành vi chỉ có một nguồn.

- **Mỗi component render ra đúng markup, class và thuộc tính ARIA** của ví dụ HTML tương ứng. Không tự thêm style. Không dùng CSS-in-JS.
- **Component tĩnh** (không có `data-at-*`) là Server Component thuần: không hook, không `"use client"`.
- **Component có tương tác** là `"use client"`: gắn behavior của `@adtrue/js` vào phần tử gốc khi mount (`init`) và gỡ khi unmount (`destroy`). Trạng thái mở/đóng hay giá trị được đưa ra React qua sự kiện chuẩn của `@adtrue/js` (`at:change`, `at:openchange`), nên vẫn có kiểu controlled (`open` + `onOpenChange`, `value` + `onValueChange`) và uncontrolled (`defaultOpen`, `defaultValue`).
- Có `className`, các thuộc tính HTML còn lại, và `asChild` cho trường hợp cần đổi thẻ (vd `next/link`).
- **Data table:** logic sắp xếp, chọn dòng, ẩn/hiện cột lấy từ behavior `table` của `@adtrue/js`. Dự án cần dữ liệu lớn vẫn có thể dùng TanStack Table để tính dữ liệu, rồi render ra các component bảng.
- **Biểu đồ:** thư viện không vẽ biểu đồ. Chỉ cung cấp bảng màu biểu đồ (lấy từ token), component khung biểu đồ (tiêu đề, chú thích, trạng thái trống), và hướng dẫn cấu hình cho một thư viện biểu đồ. Builder chọn thư viện nào, ghi lý do.

### 5.5 Icon (`@adtrue/icons`)

- Dùng Tabler Icons (nét outline, stroke 1.5, giấy phép MIT, kèm file LICENSE trong dist) và dùng đúng tên của Tabler (cập nhật 01/12/2026; trước đó là Material Symbols). `adtrue-ui check --migrate` gợi ý tên Tabler cho tên cũ.
- Tự host, chỉ lấy bộ con thật sự dùng. Phát hành dưới hai dạng: sprite SVG (cho SSR) và component `<Icon>` cho React.

### 5.6 Tối ưu cho AI (yêu cầu PO: AI đọc và làm theo đúng 100% design system)

AI là "người dùng" chính của thư viện, ngang với dev. Vì vậy phần này không phải tài liệu viết thêm cho có, mà là một sản phẩm riêng, gồm ba lớp. **Đọc** để AI biết phải làm gì. **Tra cứu bằng máy** để AI khỏi phải đoán. **Tự kiểm** để AI biết mình đã làm đúng chưa. "100%" nghĩa là AI dựng ra code mà bộ kiểm tra tự động không báo lỗi nào, chứ không chỉ là "đọc xong rồi cố gắng làm theo".

**Nguyên tắc chung**
- **Một nguồn.** Mọi file cho AI được **sinh tự động** từ cùng một nguồn với docs cho người: metadata của component, token JSON, và file ví dụ được test. Không viết tay hai lần, nên không bao giờ lệch nhau.
- **Có sẵn ngay trong máy.** Bộ file cho AI nằm trong thư mục `ai/` của mỗi bản phát hành (cả tarball lẫn zip dist). AI trong repo dự án đọc được ngay mà không cần mạng.
- **Quy tắc viết theo kiểu chuẩn kỹ thuật:** mỗi quy tắc có mã (`AT-COLOR-01`…), dùng chữ BẮT BUỘC / KHÔNG ĐƯỢC / NÊN, kèm ví dụ đúng và ví dụ sai. Linter báo lỗi bằng đúng mã đó để AI tra ngược lại quy tắc.
- **Viết bằng tiếng Anh trước** cho các file máy đọc (`ai/`). AI làm theo tiếng Anh ổn định hơn và tên class, token vốn đã là tiếng Anh. Bản tiếng Việt là bản dịch để người đọc. *(Quyết định của người viết spec; docs cho người vẫn tiếng Việt trước.)*

**Bộ file `ai/`** (trong repo, trong mỗi bản phát hành, và ở gốc trang docs)

| File | Nội dung |
|---|---|
| `llms.txt` | Mục lục ngắn theo chuẩn llms.txt: đọc gì trước, link tới từng file bên dưới |
| `llms-full.txt` | Toàn bộ quy tắc, token và component gộp thành một file, để nạp một lần vào ngữ cảnh |
| `rules.md` | Bộ quy tắc bắt buộc có mã: màu, chữ, khoảng cách, bố cục, trạng thái, trợ năng, nội dung chữ (giọng văn, viết hoa, định dạng số, ngày, tiền theo vi-VN) |
| `tokens.md` + `tokens.json` | Từng token ngữ nghĩa: tên, giá trị sáng/tối, **dùng khi nào và không dùng khi nào** |
| `components.json` | Manifest máy đọc của mọi component: class gốc, modifier, phần tử con, `data-state`, thuộc tính ARIA bắt buộc, props React, biến thể, component nào được lồng trong component nào |
| `components/<tên>.md` | Một file cho mỗi component, cấu trúc cố định: mục đích · dùng khi / không dùng khi · HTML chuẩn · React chuẩn · biến thể · trạng thái · trợ năng · lỗi hay gặp (sai → đúng) |
| `patterns/<tên>.md` | Công thức dựng cả trang: trang danh sách, form, chi tiết, dashboard, cài đặt, báo cáo, trang trống/lỗi. Nói rõ ghép component nào theo thứ tự nào, kèm khoảng cách giữa các khối |
| `recipes/<stack>.md` | Cài đặt và tích hợp từng bước cho: Next.js App Router, Next.js + Tailwind v4, Drupal 7 cạnh Tabler, Go `html/template` không JS, CodeIgniter / Laravel Blade, HTML tĩnh |
| `recipes/migrate-from-tabler-bootstrap.md` | Hướng dẫn chuyển app đang chạy Tabler / Bootstrap 5 / AdminLTE (như AdTRUE Cloud) sang dần, xem chi tiết bên dưới |
| `examples/` | Mã nguồn đầy đủ của 9 màn demo (bản HTML và bản Next.js), để AI chép làm khung |
| `decision-tree.md` | Cây chọn component: "cần chọn một trong ít lựa chọn → radio; nhiều lựa chọn → select; có tìm → combobox"… |

**Hướng dẫn chuyển dần từ Tabler / Bootstrap** (`recipes/migrate-from-tabler-bootstrap.md`, PO yêu cầu 30/11/2026)

Hướng dẫn này không có nghĩa là chuyển Cloud ngay đợt này. Mục đích là khi PO quyết định chuyển, AI làm đúng mà không phải tự đoán. Tài liệu gồm:
- **Bảng đối chiếu class:** Tabler / Bootstrap 5 / AdminLTE / Font Awesome 4 → AdTRUE UI. Ví dụ `.btn-primary` → `.at-btn.at-btn--primary`, `.card` → `.at-card`, `.table` → `.at-table`, `fa-*` → `<svg class="at-icon">`. Bảng có cả các class riêng của theme hiện tại (`.adtrue-head`, `.adtrue-stat-value`, `--adtrue-c-*`…). Bảng xuất ra cả dạng máy đọc (`migrate-map.json`) để linter gợi ý sửa.
- **Cách chuyển từng trang mà trang khác không vỡ:**
  - Nạp `adtrue.css` cạnh Tabler.
  - Chuyển từng trang theo một thứ tự cố định: khung trang → bảng / danh sách → form → hộp thoại.
  - Bọc trang đã chuyển bằng `.at-root` khi cần reset riêng.
  - Có danh sách kiểm tra sau mỗi trang.
- **Form Drupal 7 (FAPI):** đoạn mẫu cho `template.php` (`theme_form_element`, `theme_textfield`, `theme_select`, `theme_checkbox`, `theme_button`…) để FAPI sinh ra markup `at-`. Đoạn mẫu bật theo từng form (vd theo `#attributes` hoặc theo `form_id`), để form chưa chuyển vẫn giữ giao diện cũ.
- **Khung trang Drupal:** mẫu `page.tpl.php` với `at-shell`, sidebar navy, topbar; cách đưa menu Drupal và block vào sidebar.
- **Hành vi JS:** sống chung với jQuery và `Drupal.behaviors`. Cách gắn `@adtrue/js` trong `Drupal.behaviors` để chạy lại sau AJAX.
- **Linter có chế độ chuyển đổi:** `adtrue-ui check --migrate` báo các class cũ còn sót, gợi ý class mới theo `migrate-map.json`, và đếm tiến độ (bao nhiêu template đã sạch).
- **Kiểm chứng:** một trang Drupal 7 mẫu (trong `evals/` hoặc fixture) chạy Tabler, có cả form FAPI. Một đề eval yêu cầu AI chuyển trang đó và phải qua `check --migrate`.

**Bộ khởi động cho dự án dùng thư viện** (`ai/consumer/`, chép vào repo dự án)
- `AGENTS.md` mẫu: đoạn ngắn đặt ở đầu repo, trỏ AI tới `ai/llms.txt` và nêu 10 quy tắc quan trọng nhất.
- **Claude Code skill `adtrue-ui`** (`SKILL.md`): tự kích hoạt khi AI làm giao diện. Skill bắt AI làm theo vòng: đọc pattern → dựng → chạy bộ kiểm tra → sửa đến khi sạch.
- Đoạn tương đương cho Cursor (`.cursor/rules`) và cho các agent đọc `AGENTS.md`.

**Bộ kiểm tra để AI tự kiểm** (`@adtrue/lint`, nằm trong mỗi bản phát hành)
- CLI `adtrue-ui check <đường dẫn>` quét HTML, template (`.tpl.php`, `.html`, `.blade.php`), JSX/TSX và CSS của dự án, rồi báo lỗi kèm mã quy tắc và cách sửa. Bắt được:
  - mã màu trực tiếp, đơn vị px rời, style inline, font ngoài
  - class `at-*` không tồn tại, hoặc modifier sai
  - thiếu thuộc tính ARIA bắt buộc, lồng component sai
  - dùng component đã bị thay
- Có cấu hình sẵn cho Stylelint và ESLint, để lỗi hiện ngay trong editor và CI của dự án.
- Đầu ra có dạng JSON để AI đọc và tự sửa.

**Đo xem AI có làm đúng thật không** (eval)
- Bộ đề mẫu nằm trong `evals/`. Ví dụ: "Dựng trang danh sách màn hình có lọc và phân trang, bằng Drupal template", "Dựng form tạo playlist bằng Next.js", "Thêm khối cài đặt vào trang Go không JS".
- Mỗi đề được giao cho một AI agent, và AI chỉ được đọc bộ file `ai/`. Kết quả được chấm bằng `adtrue-ui check` (phải sạch), kiểm trợ năng bằng axe, và chụp ảnh so với màn demo tương ứng.
- **Ngưỡng đạt để phát hành 1.0:** mọi đề cho ra code sạch lint và trợ năng. Mỗi lần AI làm sai là một lỗi của bộ tài liệu: sửa quy tắc, ví dụ hoặc linter cho tới khi đề đó qua, rồi giữ đề lại để kiểm hồi quy.

## 6. Danh mục component

| Nhóm | Component |
|---|---|
| Nền | màu, chữ, khoảng cách, bo góc, viền, độ nổi, icon, logo, breakpoint, chuyển động |
| Bố cục | app shell, sidebar (navy; thu gọn thành rail; thành drawer trên điện thoại), topbar, breadcrumb, page header, container, grid, stack, divider, khung đăng nhập (`auth-layout`: khối thương hiệu navy + cột form) |
| Nhập liệu | button, icon button, button group, input, textarea, select, combobox / tìm có gợi ý (Autocomplete của Mantine), multi-select, checkbox, radio, switch, slider, date picker, time picker, date-range picker, file upload / dropzone, form field (nhãn, gợi ý, lỗi), search; thêm 01/12/2026: number input, password input, pin input, tags input, chip, range slider, date-time picker, month picker, fieldset |
| Hiển thị dữ liệu | card, stat strip, data table (sắp xếp, chọn dòng, chọn cột; thành danh sách trên điện thoại), list, description list, badge, status dot, tag, avatar, tooltip, timeline, tree, khung biểu đồ + bảng màu biểu đồ, media thumbnail; thêm 01/12/2026: accordion, indicator, theme icon, ring progress, kbd, spoiler |
| Điều hướng | tabs, segmented control, pagination, dropdown menu, command palette, stepper |
| Phản hồi | alert / banner, toast, dialog, drawer, popover, confirm, progress, spinner, skeleton, empty state, error page; thêm 01/12/2026: hover card, loading overlay, notification |
| Agent kit (trợ lý AI; PO yêu cầu 30/11/2026) | khung chat (trang, panel bên phải, nút nổi), tin nhắn (người dùng / trợ lý / hệ thống; đang stream; lỗi), nội dung câu trả lời (prose), khối code có nút chép, bước gọi công cụ (tool call), file đính kèm, file do agent tạo (file card), đề xuất hành động cần duyệt, gợi ý câu hỏi, đánh giá câu trả lời, ô soạn (Enter gửi, Dừng, menu lệnh "/"), danh sách hội thoại |

Mỗi component phải có đủ:
- **Các trạng thái:** mặc định, hover, focus, active, disabled, loading, lỗi (khi có).
- **Chế độ:** sáng và tối.
- **Cỡ màn hình:** desktop và điện thoại.
- **Hai bản:** HTML và React.

## 7. Màn demo

Đây là các trang hoàn chỉnh, ghép từ chính các component ở §6. Mỗi màn có bản HTML thuần và bản Next.js, nằm trong trang docs. Nội dung giả lập theo nghiệp vụ AdTRUE DOOH (màn hình, playlist, lịch phát, báo cáo), dùng dữ liệu giả.

1. Đăng nhập (khối thương hiệu navy + form)
2. Tổng quan: dải số liệu, biểu đồ, bảng "màn hình cần chú ý" (đúng như mockup E)
3. Danh sách: bộ lọc, tìm kiếm, data table, phân trang, thao tác hàng loạt
4. Chi tiết: page header, tab, description list, timeline
5. Form tạo / sửa: nhiều nhóm trường, kiểm lỗi, upload
6. Cài đặt: menu phụ + các khối cài đặt
7. Báo cáo: chọn khoảng ngày, biểu đồ, bảng, xuất file
8. Thư viện media: lưới thumbnail, kéo thả upload
9. Trang trống, 403, 404, 500
10. Trợ lý AI: trang hội thoại (lịch sử, tin nhắn có tool call, file xuất ra, đề xuất hành động, ô soạn) và panel trợ lý gắn bên phải trang Tổng quan *(thêm theo yêu cầu Agent kit của PO, 30/11/2026)*

Mỗi màn có đủ bốn tổ hợp: sáng và tối, desktop và điện thoại.

## 8. Trang docs

- **Công nghệ:** Astro Starlight. Lý do: có sẵn song ngữ, xuất ra trang tĩnh, nhúng được demo HTML lẫn React.
- **Ngôn ngữ:** tiếng Việt ở `/`, tiếng Anh ở `/en/`. Trang tiếng Anh chưa dịch thì hiện bản tiếng Việt kèm ghi chú "chưa dịch".
- **Mỗi trang component có:**
  - demo trực tiếp
  - công tắc sáng / tối
  - hai tab code: **HTML** và **React**
  - bảng props / class
  - phần trợ năng
  - phần làm và không làm
- **Các mục lớn:**
  - Bắt đầu (cài đặt theo từng stack)
  - Nền tảng (token)
  - Component
  - Màn demo
  - Cho AI (`llms.txt`, công thức tích hợp, file quy tắc mẫu)
  - Nhật ký thay đổi
- **Host:** trang tĩnh trên **GitHub Pages** của repo (`https://trueviewvietnam.github.io/adtrue-ui-foundation/`), build và deploy tự động khi push `main` (PO, 30/11/2026). Tên miền riêng chốt sau; base URL đổi được qua `DOCS_SITE` / `DOCS_BASE` nên chuyển host không phải sửa code.
- **Repo public, giấy phép đóng:** mã nguồn, docs và bản phát hành (GitHub Release) đều xem và tải được công khai, nhưng không cấp quyền dùng lại. Trang "Tải về" và README ghi rõ điều này. Mọi trang docs có chân trang ghi bản quyền thuộc công ty.

## 9. Chất lượng và phát hành

- **Kiểm tra trùng khớp HTML và React** *(quyết định của người viết spec)*:
  - Bản React render **cùng markup** như bản HTML và dùng cùng `@adtrue/js` (§5.4). Kiểm bằng hai lớp: so cấu trúc DOM (thẻ, class, thuộc tính) của từng ví dụ, và Playwright chụp ở cả trạng thái đóng lẫn mở (menu mở, hộp thoại mở, tab khác…) rồi so pixel. Lệch là CI đỏ.
  - Đường chạy không JS (`<select>` gốc, `<details>`, tab bằng link) là phương án dự phòng: phải dùng được và đúng màu, chữ, khoảng cách, nhưng không bắt buộc trùng pixel khi mở (popup gốc của trình duyệt trông khác).
  - Màn demo được so giữa bản HTML và app Next.js thật.
- **Kiểm tra hồi quy giao diện:** chụp ảnh ở 360 / 768 / 1280, sáng và tối.
- **Trợ năng:** axe chạy trên mọi trang docs. Kiểm thêm bằng tay việc dùng bàn phím cho các component có tương tác.
- **Lint:** cấm mã màu trực tiếp và đơn vị px rời ngoài token trong `packages/css`.
- **Kiểm nhúng vào trang có sẵn:** một trang thử nạp Tabler/Bootstrap 5 rồi nạp `adtrue.css`, để chứng minh hai bên không phá nhau.
- **Phiên bản:** semver, dùng Changesets. Các gói phát hành cùng nhau.
- **Không đưa lên npm** (PO, 30/11/2026). Cách phân phối *(quyết định của người viết spec)*:
  - Mỗi bản phát hành là một tag git, kèm GitHub Release gồm:
    - tarball của từng gói (`adtrue-react-1.2.0.tgz`…). Dự án Next.js cài bằng URL tarball hoặc chép vào `vendor/`.
    - một file zip `adtrue-ui-dist-<phiên bản>.zip` chứa `adtrue.css`, `adtrue.min.css`, `adtrue.js`, font, sprite icon, `tokens.json`.
  - Dự án SSR (Drupal, Go, CodeIgniter) **chép thư mục dist vào repo của mình** (vendor), không tải từ CDN lúc chạy.
  - Trang docs có trang "Tải về" dẫn tới từng bản phát hành.
  - Tên `@adtrue/*` chỉ là tên gói nội bộ trong monorepo và trong tarball.
  - **Đánh dấu phiên bản trong bản phát hành** (làm ở M5), để dự án chép dist vào `vendor/` biết mình đang dùng bản nào:
    - thư mục trong zip có số phiên bản (`adtrue-ui-1.2.0/`), kèm file `VERSION` và `manifest.json` (phiên bản, ngày build, commit, mã băm từng file);
    - dòng chú thích `/*! AdTRUE UI <phiên bản> */` ở đầu CSS và JS, giữ lại cả trong bản `.min`;
    - đọc được lúc chạy: `AdtrueUI.version` (JS) và `--at-version` (CSS); `ai/llms.txt` ghi số phiên bản;
    - Changesets chế độ "fixed": mọi gói chung một số phiên bản (hiện `@adtrue/js` 0.2.0, các gói khác 0.1.0).
  - **GitHub Packages:** không dùng *(M5)*. Repo đang công khai, nên URL tarball của GitHub Release cài được mà không cần token. Nếu repo chuyển sang riêng tư thì xét lại: cần token, hoặc dùng GitHub Packages (scope trùng tên tổ chức, các gói phải bỏ `"private": true`).

## 10. Lộ trình

| Chặng | Nội dung | Xong khi |
|---|---|---|
| M1 | Dựng monorepo, token (sáng / tối), font, icon, `AGENTS.md`, khung trang docs song ngữ; khung sinh file `ai/` (`llms.txt`, `rules.md`, `tokens.md/json`) và khung `adtrue-ui check` (quy tắc màu, chữ, khoảng cách) | Trang docs hiện đủ trang token; `tokens.css` và theme Tailwind dùng được; `ai/` sinh tự động |
| M2 | `@adtrue/css` + `@adtrue/js`: toàn bộ §6, có trang docs bản HTML; `components.json` + `components/<tên>.md`; linter kiểm class và ARIA | Mọi component chạy không JS; trang thử nhúng cạnh Tabler không vỡ; mọi component có file AI |
| M3 | `@adtrue/react` khớp từng component (render đúng markup HTML, dùng lại `@adtrue/js`) | Kiểm trùng khớp HTML/React xanh |
| M4 | Màn demo §7 (HTML + Next.js); `patterns/`, `examples/`, `recipes/`, gồm cả `migrate-from-tabler-bootstrap.md` + `migrate-map.json` + mẫu FAPI + `check --migrate` | Đủ 10 màn × sáng/tối × desktop/điện thoại; demo sạch `adtrue-ui check`; đề eval chuyển trang Drupal mẫu qua |
| M5 | Bộ khởi động cho dự án (`AGENTS.md` mẫu, skill `adtrue-ui`, cursor rules), eval AI, bản dịch tiếng Anh docs, host công khai (sau khi PO chốt tên miền), phát hành 1.0 | Mọi đề eval qua; `llms.txt` hoạt động; docs công khai có link; GitHub Release 1.0 có tarball và file zip dist |

## 11. Phần để builder quyết định

- Công cụ monorepo (pnpm workspaces + Turborepo hay tương đương), công cụ build token (Style Dictionary hay script riêng), công cụ build CSS (Lightning CSS / PostCSS).
- Các giá trị chi tiết của thang màu, chữ, khoảng cách trong khung §5.1.
- Thư viện biểu đồ dùng để minh hoạ.
- ~~Material Symbols kiểu Rounded hay Outlined~~ (đã thay bằng Tabler Icons outline, 01/12/2026).
- Cấu trúc thư mục bên trong từng gói.
