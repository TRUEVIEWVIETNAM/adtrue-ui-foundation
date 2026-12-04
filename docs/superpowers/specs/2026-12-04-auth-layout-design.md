# Auth layout đầy đủ hơn và màn đăng nhập chỉ qua AdTRUE ID (thiết kế)

Ngày: 2026-12-04. Trạng thái: chờ duyệt. Hướng và mockup đã được duyệt trong hội thoại ("Ổn, viết thiết kế").
Bản dự kiến: 1.9.0, bản minor vì có phần tử mới và đổi giao diện.

## Vì sao

Màn đăng nhập hiện tại trông sơ sài so với id.adtrue.ai:
- panel navy chỉ có logo và một câu giới thiệu;
- form đứng trơ trên nền xám, không có thẻ;
- không có chỗ cho nút "Đăng nhập bằng AdTRUE ID".

Một số dịch vụ AdTRUE, ví dụ DOOH Transcoder, chỉ cho đăng nhập qua AdTRUE ID, nhưng chưa có mẫu nào cho trường hợp này. Mỗi dịch vụ đang phải tự dựng trang đăng nhập.

## Mục tiêu

1. Component Auth layout dựng được trang đăng nhập đẹp như mockup, chỉ bằng class `at-auth*` và component có sẵn, không cần CSS riêng.
2. Có hai màn demo, mỗi màn có bản HTML và bản Next:
   - **Đăng nhập thường:** email, mật khẩu, hoặc AdTRUE ID.
   - **Dịch vụ chỉ đăng nhập qua AdTRUE ID:** một nút duy nhất.
3. Docs và pattern `auth` cho AI mô tả cả hai trường hợp.

## Không làm

- Không làm luồng OAuth/OIDC thật. Nút AdTRUE ID chỉ là một link; dịch vụ tự gắn URL.
- Không đổi font: vẫn Inter (AGENTS.md), không dùng font hình học của id.adtrue.ai.
- Không có ảnh, gradient hay tài nguyên ngoài trên panel. Panel navy vẫn phẳng; hình trang trí chỉ là khối màu đặc.
- Không làm màn quên mật khẩu, đăng ký hay nhập mã OTP mới.

## Không được xảy ra

- Markup 1.8 bị vỡ: thiếu phần tử, chữ tràn, panel rỗng sai chỗ.
- Hình trang trí làm chữ trên panel tụt dưới 4.5:1.
- Có màn rộng ngang ở 360px.

## Thiết kế

### Panel thương hiệu (`at-auth__brand`)

**Từ 768px trở lên**, panel là một cột dọc. Thứ tự từ trên xuống:

1. **Logo:** `__brand-logo`, có sẵn.
2. **`__eyebrow`** (mới, `<p>`): nhãn tên sản phẩm, chữ hoa, cỡ xs, giãn chữ, màu tím nhạt.
3. **`__headline`** (mới, `<p>`, không phải heading, vì h1 là tiêu đề của thẻ):
   - câu chào 2–3 dòng, cỡ 2xl–3xl, đậm semibold, màu trắng;
   - `<em>` bên trong tô tím nhạt (lavender), không in nghiêng.
4. **`__pitch`:** có sẵn, giữ nguyên, nằm ngay dưới headline.
5. **`__showcase`** (mới, `<div>`): đẩy xuống đáy panel bằng `margin-top: auto`, chứa một hay vài `__tile`.
   - **`__tile`** (mới) là khối nhỏ có bo góc:
     - mặc định nền surface, chữ thường;
     - `__tile--subtle` có nền navy sáng hơn một bậc, viền mảnh, chữ sáng.
   - Nội dung trong tile tự do; docs gợi ý `at-theme-icon` kèm số liệu hoặc danh sách ngắn.
   - Các tile xếp hàng ngang, xuống dòng khi hết chỗ.

**Hình trang trí:** hai vòng tròn đặc vẽ bằng `::before` và `::after` của `__brand`, không thêm markup.
- Màu là navy sáng hơn nền một bậc.
- Một vòng ở góc trên phải, một vòng ở góc dưới trái; panel đặt `overflow: hidden`.
- Nội dung nằm trên vòng tròn.
- Mọi màu chữ phải đạt 4.5:1 trên cả nền navy lẫn màu vòng tròn.

**Dưới 768px**, panel là dải trên cùng:
- chỉ giữ logo và `__headline`; headline thu về cỡ lg;
- ẩn `__eyebrow`, `__pitch`, `__showcase` và hai vòng tròn.

**Màu:** dùng token có sẵn, không viết hex trong component.
- Nền: `--at-color-sidebar-bg`, chữ: `--at-color-sidebar-text`.
- Tím nhạt cho eyebrow và `<em>`: lấy từ bảng màu primary/violet sẵn có.
- Nếu cần, thêm token mới có tiền tố `--at-color-auth-*`, đặt trong `at.tokens`.
- Panel giữ màu navy ở cả chế độ sáng lẫn tối, như thanh bên.

### Cột form (`at-auth__main`)

- `__main` thành cột dọc: thẻ ở giữa, `__legal` ở dưới cùng.
- **`__card`** (đổi giao diện):
  - nền surface, viền `--at-color-border`, bo góc `--at-radius-lg` (12px);
  - padding `space-8` từ 768px, `space-6` dưới 768px; không bóng;
  - `max-width` vẫn 400px, khoảng cách giữa các con vẫn `space-4`.
- **Đầu thẻ** dùng `at-theme-icon at-theme-icon--light` có sẵn, ô vuông bo góc như component (mockup vẽ tròn, nhưng giữ hình của hệ thống). Đặt trước tiêu đề, không thêm phần tử mới.
- **`__desc`** (mới, `<p>`): mô tả ngắn dưới h1, màu muted, cỡ sm. Khoảng cách tiêu đề → mô tả hẹp hơn `space-4`; người làm chọn qua token.
- **`__row`** (mới, `<div>`): một hàng flex, hai đầu dàn ra hai bên, xuống dòng khi hẹp. Dùng cho "Ghi nhớ" bên trái và "Quên mật khẩu?" bên phải.
- **Đường "hoặc":** dùng `at-divider` có nhãn sẵn có.
- **Nút AdTRUE ID:**
  - là `<a class="at-btn at-btn--default at-btn--block">` (màn đăng nhập thường) hoặc `at-btn--filled` (màn chỉ dùng AdTRUE ID);
  - icon Tabler `id`, chữ "Đăng nhập bằng AdTRUE ID". Không thêm class mới cho nút.
- **`__note`** (mới, `<p>` hoặc `<div>`):
  - dòng ghi chú cuối thẻ, có `border-top` và padding-top `space-4`;
  - màu muted, cỡ sm, icon `info-circle` ở đầu dòng;
  - ví dụ: "Chưa có quyền vào Transcoder? Liên hệ quản trị viên để được cấp."
- **Ô nhập trong màn đăng nhập thường:**
  - email là `at-input` có icon `mail` ở prefix;
  - mật khẩu dùng `at-password-input` có sẵn, vì nó đã có nút hiện/ẩn;
  - không thêm icon khoá.
- **`__foot`:** có sẵn, giữ nguyên.
- **`__legal`** (mới, `<p>`): "© 2026 AdTRUE · Điều khoản · Bảo mật", cỡ xs, muted, căn giữa, nằm dưới thẻ; link dùng màu muted và gạch chân khi hover.

### Tương thích với markup 1.8

Mọi class cũ giữ nguyên, phần tử mới đều tuỳ chọn. Markup cũ vẫn hiển thị đúng, nhưng giao diện có đổi:
- form nằm trong thẻ có viền;
- panel có hai vòng tròn trang trí.

CHANGELOG ghi các điểm này ở mục "Thay đổi giao diện".

### Ví dụ và demo

- **Ví dụ trong component `auth-layout`** (HTML và bản React tương ứng):
  - `basic`: cập nhật theo màn đăng nhập thường (eyebrow, headline, pitch, một tile, thẻ có icon, mô tả, row, divider, nút AdTRUE ID, legal);
  - `adtrue-id` (mới): bản chỉ có nút AdTRUE ID, có `__note`;
  - `states` và `longtext`: giữ, cập nhật cho có phần tử mới. Bản chữ dài phải kiểm cả headline và tile.
- **Màn demo "Sign in" (`login`)** có thêm trang thứ hai trong `apps/demo-html/screens.ts`:
  - `login`: viết lại theo mockup 1, tile "Hôm nay";
  - `login-id` (mới), tiêu đề vi "Đăng nhập bằng AdTRUE ID", en "Sign in with AdTRUE ID": theo mockup 2, lấy DOOH Transcoder làm ví dụ, có tile `--subtle`.

  Cả hai trang có bản Next trong `apps/demo-next/app/screens/login*`. Docs `screens/login.mdx` (vi và en) thêm mục cho trang mới.
- **React:** thêm `AuthEyebrow`, `AuthHeadline`, `AuthShowcase`, `AuthTile` (prop `subtle`), `AuthDesc`, `AuthRow`, `AuthNote`, `AuthLegal`. Tất cả viết bằng `part()` như các phần tử cũ.
- **`meta.ts`:**
  - thêm các phần tử mới;
  - thêm modifier `tile--subtle`;
  - a11y: headline không phải heading, h1 vẫn là tiêu đề thẻ;
  - mistakes: không dùng ảnh hay gradient cho tile, không đặt nút AdTRUE ID thành `<button>` trong form khi nó là link chuyển hướng.
- **Pattern `tools/ai-gen/templates/patterns/auth.md`:** thêm cấu trúc mới và trường hợp chỉ dùng AdTRUE ID. Sau đó chạy `pnpm ai`.

## Ràng buộc

- Tiền tố `at-`/`--at-`; khoảng cách dùng `var(--at-space-*)` (AT-SPACE-01); không tải gì từ ngoài.
- WCAG AA: chữ 4.5:1, focus 3:1, ở cả hai chế độ sáng và tối.
- `icons.json` khớp đúng các icon đang dùng. Các icon demo cần: `id`, `info-circle`, `login-2`, `shield-check`, `mail`, `device-desktop`, `player-play`. Thêm cái nào chưa có.
- TDD, `pnpm check` phải xanh. Ảnh chụp visual của auth-layout và hai trang demo được cập nhật.
- Không commit hay phát hành khi chưa được yêu cầu.

## Các cách đã cân nhắc

- **A. Mở rộng component Auth layout bằng phần tử tuỳ chọn, cộng thêm màn demo:** đã chọn. Mọi dịch vụ được cùng một giao diện, không phải tự viết CSS.
- **B. Chỉ làm lại hai màn demo bằng CSS riêng:** loại. Lint cấm style tự chế, và mỗi dịch vụ lại phải chép CSS của demo.
- **C. Tạo component riêng cho trang chỉ dùng AdTRUE ID (`at-auth-id`):** loại. Bố cục trùng gần hết với Auth layout; khác nhau chỉ ở nội dung trong thẻ.

## Để người làm tự quyết

- Cỡ chữ chính xác của headline (2xl hay 3xl) và kích thước, vị trí của hai vòng tròn, miễn giống mockup.
- Màu tím nhạt lấy từ token nào trong bảng màu, miễn đạt 4.5:1 trên navy.
- Nội dung test, tên id trong ví dụ, và cách tổ chức các selector ở màn hẹp.
