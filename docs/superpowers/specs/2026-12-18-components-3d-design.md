# Bổ sung component, đợt 3d: Event calendar, Image preview, Structured và Contained list, AI label, Back to top

Spec chung của bước 3: `2026-12-17-missing-components-design.md`. Spec đó đã chốt phần dùng chung: trường `refs`, `catalog.ts`, trang Coverage, và **định nghĩa xong** (mục 3). Spec này chỉ thiết kế đợt 3d và không lặp lại các phần đó.

## Mục đích

Đợt 3d lo phần **hiển thị**: những thứ các màn xem chiến dịch, thư viện media và trợ lý AI đang thiếu.

- **Xem chiến dịch theo tháng:** các đội tự dựng lịch tháng, hoặc ép Schedule (lịch 24 giờ) làm việc của lịch tháng.
- **Thư viện media:** bấm vào ảnh xem trước chỉ mở file sang tab mới; không xem lần lượt được.
- **Nội dung do AI tạo** (tóm tắt báo cáo, mô tả chiến dịch gợi ý) đang lẫn với nội dung người viết, không có dấu hiệu chung.
- **Trang dài** (báo cáo, cài đặt) không có đường tắt quay lên đầu trên điện thoại.
- **Hai mục của Carbon** (Structured list, Contained list) chỉ cần chốt cách làm bằng thứ đã có.

Đợt này cũng **dọn catalog**: bỏ những mục sản phẩm không cần, chuyển ba mục nặng sang đợt 3e.

## Mục tiêu

1. **Bốn component mới** đạt định nghĩa xong của spec chung (chạy được khi không có JS, React, lint, catalog, ảnh mẫu):
   - `event-calendar` (title "Event calendar");
   - `image-preview` (title "Image preview");
   - `ai-label` (title "AI label");
   - `back-to-top` (title "Back to top").
2. **Hai mục của Carbon làm bằng thứ đã có:**
   - Structured list: `table` thêm modifier `at-table--choice` (chọn một dòng bằng radio);
   - Contained list: `list` thêm ví dụ `contained` ghép `at-card--flush` và `at-list`, không thêm class mới.
3. **Catalog:**
   - Calendar, Image, Structured list, Contained list, AI label chuyển `have`;
   - Carousel và FloatButton chuyển `dropped` kèm lý do;
   - ColorPicker, Mentions, Tour chuyển `3e` (thêm giá trị `3e` vào kiểu `status`);
   - không còn dòng `3d`.
4. **Guides:** bổ sung vào trang có sẵn, không tạo trang mới (mục 6).
5. Phát hành thành một bản minor, `pnpm check` xanh, không breaking change.

## Không làm

- **Carousel:** sản phẩm không có màn xem trước playlist chạy lần lượt (quyết định của người dùng, 2026-12-18).
- **Text toolbar / soạn chữ có định dạng:** sản phẩm không có chỗ soạn nội dung có định dạng (quyết định của người dùng, 2026-12-18). Mục này không có dòng nào trong catalog nên không cần đổi catalog.
- **Float button:** nút nổi kiểu app di động không hợp màn quản trị; chỉ giữ Back to top.
- **Event calendar:**
  - không kéo thả sự kiện, không tạo sự kiện bằng cách bấm vào ô trống;
  - không có thanh sự kiện kéo dài qua nhiều ngày: sự kiện nhiều ngày hiện ở từng ngày;
  - không có chế độ xem tuần hay ngày (lịch theo giờ là việc của Schedule);
  - component không tự tính lịch từ dữ liệu ở HTML: server render sẵn các tuần (React thì tự tính).
- **Image preview:** không phóng to bằng con lăn hay hai ngón, không xoay, không xem video (thumbnail video vẫn là link mở file).
- **AI label:** không có nút "khôi phục bản AI" sau khi người dùng sửa.

## Cách làm đã chọn

| Hướng | Được | Mất |
|---|---|---|
| **A. Component mới khi chưa có gì gần, mở rộng cái đã có khi có (chọn)** | Event calendar, Image preview, AI label, Back to top là component mới; Structured list là modifier của `table`, Contained list là cách ghép `card` + `list` | Hai mục Carbon không có trang component riêng: người tìm "Structured list" phải đi qua Coverage |
| B. Mỗi mục catalog một component | Tra theo tên Carbon thấy ngay | Thêm `structured-list` gần trùng `table` và `radio-card`, `contained-list` trùng `card` + `list`: đúng kiểu trùng vai mà bước 4 sẽ phải dọn |

## 1. Event calendar (`at-event-calendar`, nhóm data display)

**Tên:** lớp `at-calendar` đã là lịch nhỏ bên trong Date picker, nên component mới tên `event-calendar` để không đụng. `refs`: ant Calendar.

**Dùng khi:** xem chiến dịch hoặc lịch phát theo ngày trong một tháng. **Không dùng:** xem theo giờ trong ngày (Schedule), chọn ngày trong form (Date picker), danh sách dài có lọc (Table).

**Markup (server render):**

- Khung `section.at-event-calendar` có `aria-labelledby` trỏ tới tiêu đề tháng.
- Header `at-event-calendar__header`:
  - tiêu đề `h2.at-event-calendar__title` ("Tháng 1, 2027");
  - nhóm điều hướng `at-event-calendar__nav`: link "Tháng trước", "Hôm nay", "Tháng sau" (`href="?month=2027-01"`); hai link mũi tên là icon có `aria-label`.
- Lưới là `table.at-event-calendar__grid`:
  - `thead` 7 cột thứ, bắt đầu thứ Hai (`th scope="col"`, chữ viết tắt "T2"… "CN" kèm `abbr` đầy đủ);
  - mỗi `td` là một ngày: số ngày `at-event-calendar__date` (là `time datetime`), rồi `ul.at-event-calendar__events`;
  - ngày ngoài tháng có `data-outside`, hôm nay có `aria-current="date"`.
- Mỗi sự kiện `li > a.at-event-calendar__event` (link tới chi tiết chiến dịch), có màu phân loại qua `data-color="1".."8"` (8 màu của Swatch) và một chấm màu, chữ luôn là màu chữ thường để đạt AA.
- **Tối đa 3 sự kiện mỗi ô**; phần dư là `details.at-event-calendar__more` với `summary` "+N sự kiện" và một popover liệt kê đủ, chạy không cần JS (giống Popconfirm).

**Hiển thị:**

- Ô ngày cao tối thiểu 96px; mọi ô trong một hàng cao bằng nhau; chữ sự kiện cắt một dòng có `title`.
- Container query dưới 600px: bảng thành **danh sách theo ngày** (agenda). Chỉ những ngày có sự kiện hiện ra, mỗi ngày một khối có tiêu đề ngày đầy đủ; header vẫn giữ.
- Tối, sáng, tương phản AA cho chữ, chấm màu (3:1 với nền ô) và viền ô hôm nay.

**JS:** không cần behavior. Popover "+N" là `details[data-at-popover]` dùng behavior `popover` có sẵn (đóng khi bấm ra ngoài, Esc), bên trong có lớp `at-event-calendar__more`.

**React:** `EventCalendar({ month: "2027-01", events: {id, title, start, end, href, color}[], today?, labels? , onMonthChange? })`.

- React tự tính các tuần (thứ Hai đầu tuần) và chia sự kiện nhiều ngày ra từng ngày.
- Có `onMonthChange` thì nút điều hướng là `button` và gọi hàm; không có thì là link `?month=`.
- Parity với ví dụ HTML.

**Lint:** luật `aria` trong meta: lưới cần `th scope="col"`, mỗi ô ngày cần `time[datetime]`.

## 2. Image preview (`at-image-preview`, nhóm data display)

`refs`: ant Image. Dùng cho ảnh trong thư viện media và ảnh chụp màn hình phát (bằng chứng phát).

**Markup:** thumbnail là `media-thumb` có khung là link tới ảnh gốc:

```html
<a class="at-media__frame" href="/files/tet-2027.jpg" data-at-preview="library">…<img …></a>
```

- `data-at-preview` là tên nhóm: các link cùng nhóm xem lần lượt được.
- Chú thích lấy từ `figcaption` của `figure.at-media` (không có thì lấy `alt`).
- **Không JS:** link mở thẳng ảnh gốc.

**Behavior `preview`** (selector `[data-at-preview]`):

- Bấm link thì chặn điều hướng và mở một `dialog.at-image-preview` (sinh ra, dùng chung cho cả trang), dạng modal, nền tối cố định ở cả hai chế độ màu.
- Trong dialog:
  - ảnh vừa khung (`object-fit: contain`), không vượt kích thước gốc;
  - chú thích và bộ đếm "2 / 8" (`aria-live="polite"`);
  - nút "Ảnh trước", "Ảnh sau" (ẩn khi nhóm chỉ có một ảnh, tắt ở đầu và cuối, không quay vòng);
  - link "Mở ảnh gốc" và nút "Đóng".
- Phím: ← → chuyển ảnh, Home/End về đầu/cuối, Esc đóng. Focus vào nút Đóng khi mở, trả về thumbnail đã bấm khi đóng.
- Đang tải ảnh thì hiện `spinner`; lỗi tải thì hiện thông báo "Không tải được ảnh" kèm link mở ảnh gốc.
- Sự kiện `at:change { index, href }` khi chuyển ảnh; `at:openchange` khi mở/đóng.

**React:** `MediaThumb` thêm prop `previewGroup` và `href`; component `ImagePreview` (dialog dùng chung) và hook `useImagePreview` cho app tự mở theo chỉ số; có `open`/`onOpenChange` và `index`/`onIndexChange` điều khiển được.

## 3. Structured list: `table` thêm `at-table--choice`

Carbon Structured list là danh sách vài cột, chọn được một dòng. AdTRUE làm bằng `table`:

- `table.at-table.at-table--choice`; cột đầu mỗi dòng là `input type="radio"` có `aria-label` (tên dòng), trong `td.at-table__choice`.
- Bấm vào bất kỳ đâu trên dòng là chọn (CSS: `label` phủ dòng bằng `::after` của radio; không cần JS); dòng đang chọn tô `color-primary-light` và viền trái 2px primary.
- Dùng cho **so sánh vài lựa chọn** (gói dịch vụ, cấu hình màn hình): tối đa khoảng 10 dòng; nhiều hơn dùng Table thường với chọn nhiều, ít cột và có mô tả dài thì dùng Radio card.
- Màn hẹp: vẫn theo kiểu thẻ của `table`; radio nằm ở góc trên thẻ.
- React: `Table choice` và `TableChoiceCell({ name, value, label, defaultChecked })`.
- Catalog: Structured list → `have`, `adtrue: "table"`. Meta `table` thêm ví dụ `choice` và dòng `refs` carbon Structured list.

## 4. Contained list: ghép `card` + `list`

Carbon Contained list là danh sách có header (tiêu đề, thao tác, ô tìm) nằm trong khung. AdTRUE đã có đủ phần:

- `section.at-card.at-card--flush` > `header.at-card__header` (tiêu đề `at-card__title`, `at-card__actions`, ô `at-search` tuỳ chọn) > `ul.at-list`.
- Thêm một quy tắc CSS: `at-list` là con trực tiếp của `at-card--flush` thì bỏ viền ngoài và bo góc của danh sách, để không có viền đôi. Không thêm class.
- Ví dụ mới `list/examples/contained.html` (và React) có header dính khi khung cuộn (`max-height` do app đặt).
- Catalog: Contained list → `have`, `adtrue: "list"`. Meta `list` thêm ví dụ và `refs` carbon Contained list.

## 5. AI label (`at-ai-label`, nhóm feedback)

`refs`: carbon AI label. Đánh dấu nội dung do AI tạo hoặc gợi ý, và cho người dùng biết vì sao, ở đúng chỗ nội dung đó.

**Markup:** một biến thể của Toggletip:

```html
<details class="at-toggletip at-ai-label" data-at-toggletip>
  <summary class="at-toggletip__trigger at-ai-label__trigger" aria-label="Nội dung do AI tạo: xem giải thích">AI</summary>
  <div class="at-toggletip__content" role="note">…</div>
</details>
```

- Nút là chữ "AI" trong viên nhỏ (cao 20px, `color-primary-light`, viền tint, chữ primary đạt AA); cỡ `--sm` (16px) để đặt trong nhãn trường và ô bảng.
- Nội dung giải thích theo khuôn: AI đã làm gì ("Tóm tắt từ số liệu 7 ngày"), khi nào, và một câu nhắc kiểm tra lại; có thể có link "Tìm hiểu thêm".
- **Vị trí:** cạnh tiêu đề của khối do AI tạo (card, đoạn tóm tắt), trong nhãn của trường AI điền sẵn (`at-field__label`), cạnh tác giả của tin nhắn trợ lý (`at-message__author`).
- **Trường do AI điền sẵn** có modifier `at-field--ai`: viền trái 2px primary nhạt. Khi người dùng sửa giá trị, app bỏ modifier (sự kiện của app; component không theo dõi).
- **Không JS:** `details` mở và đóng như thường.
- **Lint:** luật mới `AT-AI-01`: `at-ai-label` phải có nội dung giải thích không rỗng và `summary` có `aria-label` bắt đầu bằng "Nội dung do AI" hoặc "AI-generated" (một ca báo, một ca im lặng mỗi vế).
- **React:** `AILabel({ children /* giải thích */, size, label })` và `FormField ai` (bật `at-field--ai`).
- Demo: màn `assistant` / `assistant-panel` và báo cáo dùng AI label ở tin nhắn trợ lý và đoạn tóm tắt.

## 6. Back to top (`at-back-to-top`, nhóm navigation)

`refs`: ant FloatButton.BackTop.

**Markup:** `<a class="at-back-to-top" href="#top" data-at-back-to-top data-at-js-only hidden aria-label="Lên đầu trang">` + icon `arrow-up` (icon mới, thêm vào bộ icon trong cùng task; `icons.json` hiện chưa có).

- `#top` là phần tử đầu vùng nội dung (thường là `h1` của page header) có `tabindex="-1"`; ví dụ và docs nói rõ phải có đích này.
- Nút tròn 44px, `at-shadow-sm`, cố định góc dưới phải, cách mép `space-4`; trên điện thoại đứng trên bottom nav (`at-shell--bottom-nav`: cách đáy bằng chiều cao bottom nav, cùng công thức `--at-size-control-xl + --at-space-4` mà `at-shell__main` đang dùng) và chừa `env(safe-area-inset-bottom)`; không đè lên right panel đang mở (đặt theo mép trái của panel).
- **Behavior `backToTop`:**
  - hiện khi đã cuộn quá **2 lần chiều cao màn hình**, ẩn khi lên trên mức đó (`IntersectionObserver` trên một mốc, không nghe scroll);
  - bấm: cuộn lên đầu (mượt, trừ khi `prefers-reduced-motion`), rồi focus vào đích `#top`;
  - một trang chỉ có một nút.
- **Không JS:** nút ẩn (`data-at-js-only`); người dùng vẫn có phím Home.
- **React:** `BackToTop({ target = "top", label })`.

## 7. Guides

Bổ sung vào trang có sẵn, cả hai thứ tiếng, quy tắc theo định dạng `- **…**` như các trang khác:

- **Data tables & lists, mục Mở rộng:** bảng "Hiện dữ liệu theo thời gian": Table (danh sách có lọc), Event calendar (theo ngày trong tháng), Schedule (theo giờ trong ngày), Timeline (chuỗi sự việc). Thêm một dòng về Structured list (`at-table--choice`) và Contained list.
- **Overflow content:** quy tắc "Trang dài hơn ba màn hình có Back to top"; không dùng trên trang ngắn hay trong dialog.
- **Content (foundation):** mục "Nội dung do AI tạo": luôn gắn AI label ở chỗ nội dung xuất hiện, giải thích bằng câu cụ thể, không dùng chữ "AI" trong tiêu đề thay cho nhãn.
- Không tạo trang pattern mới.

## 8. Kiểm thử

- **Registry (vitest):** bốn component mới có `refs`, state và ví dụ `basic`, `states`, `longtext`; `table` có modifier `choice`, `list` có ví dụ `contained`; catalog không còn dòng `3d`, có đúng ba dòng `3e`, Carousel và FloatButton là `dropped` có lý do.
- **ai-gen:** trang coverage hiện `3e`; câu giải thích "`3a`–`3d` is planned" đổi thành "`3a`–`3e`" (cả `coverage.mdx` hai thứ tiếng).
- **Lint:** `AT-AI-01` và các luật `aria` mới trong meta, mỗi luật một ca báo, một ca im lặng.
- **Trình duyệt (Playwright, sáng và tối):**
  - Event calendar:
    - bắt đầu thứ Hai, hôm nay có `aria-current="date"`;
    - ô có hơn 3 sự kiện hiện "+N sự kiện" và mở được không cần JS;
    - dưới 600px thành danh sách chỉ gồm ngày có sự kiện;
    - các ô trong một hàng cao bằng nhau với chữ dài.
  - Image preview:
    - không JS: link mở ảnh gốc;
    - bấm mở dialog, focus vào nút Đóng, ← → chuyển ảnh và cập nhật "2 / 8", tắt nút ở đầu/cuối;
    - Esc đóng và trả focus về thumbnail;
    - ảnh lỗi hiện thông báo và link ảnh gốc;
    - nhóm một ảnh không có nút trước/sau.
  - Structured list: bấm vào giữa dòng chọn radio của dòng; phím mũi tên chuyển lựa chọn (radio gốc); dòng chọn có nền và viền trái.
  - Contained list: không có viền đôi; header dính khi cuộn.
  - AI label: mở bằng Enter/Space, Esc đóng; tương phản viên "AI" đạt AA ở cả hai chế độ.
  - Back to top:
    - ẩn ở đầu trang, hiện sau khi cuộn quá 2 màn hình;
    - bấm thì về đầu trang và focus nằm ở `#top`;
    - có bottom nav thì không đè lên;
    - `prefers-reduced-motion` thì không cuộn mượt.
- **React:** parity cho mọi ví dụ HTML; `EventCalendar` tính đúng tuần của tháng bắt đầu Chủ nhật và tháng 2 năm nhuận; `ImagePreview` điều khiển được (`open`, `index`).
- **Visual:** ảnh mẫu cho bốn component mới (sáng, tối, 360 và 1280).
- **`pnpm check` xanh.**

## 9. Rủi ro và cách giữ

- **Dialog xem ảnh nền tối cố định** có thể lệch với dialog thường. Cách giữ: lớp riêng `at-image-preview`, không đổi `at-dialog`; test tương phản của nút trên nền tối.
- **Event calendar render sẵn ở server** nên đội HTML phải tự tính tuần. Cách giữ: docs có đoạn mã tính tuần ngắn (Go template và PHP) trong recipe; ví dụ HTML là tháng 1/2027 thật.
- **Thêm `3e` vào catalog** chạm test coverage và văn bản docs. Cách giữ: test catalog và ai-gen sửa cùng task catalog.
- **`at-table--choice` chạm `table.css`.** Cách giữ: chỉ áp khi có modifier; ví dụ cũ của `table` giữ nguyên ảnh mẫu.

## 10. Phần để người lập kế hoạch tự quyết

- Thứ tự task. Gợi ý: catalog và `3e` trước; rồi Back to top, AI label, Structured và Contained list (nhỏ); Image preview; Event calendar; guides; cuối cùng `pnpm ai`, changeset, `pnpm check`.
- Dữ liệu ví dụ (chiến dịch, ảnh), miễn là dữ liệu AdTRUE thật và tiếng Việt.
- Có tách phần tính tuần của `EventCalendar` thành hàm thuần dùng chung cho React và recipe hay không (khuyến nghị có, để test riêng).
- Màn demo nào nhận AI label ngoài `assistant` và `report`.

## Các quyết định tôi tự đưa ra trong spec này

- Component lịch tên `event-calendar` (title "Event calendar") vì `at-calendar` đã thuộc Date picker.
- Structured list là modifier `at-table--choice`, Contained list là cách ghép `card` + `list`: không thêm component trùng vai. Hai điểm này khác bản thiết kế ngắn đã gửi (ở đó là hai component riêng).
- Event calendar: tối đa 3 sự kiện mỗi ô, "+N" mở bằng `details`; sự kiện nhiều ngày hiện ở từng ngày; dưới 600px thành danh sách theo ngày; không có JS riêng.
- Image preview: không quay vòng ở đầu/cuối nhóm, nền tối ở cả hai chế độ màu, không phóng to.
- AI label là biến thể của Toggletip; thêm `at-field--ai` cho trường AI điền sẵn; luật `AT-AI-01`.
- Back to top hiện sau 2 màn hình, ẩn khi không có JS, focus về `#top` sau khi cuộn.
- FloatButton chuyển `dropped` (lý do nêu Back to top thay cho FloatButton.BackTop); Carousel `dropped`; ColorPicker, Mentions, Tour sang `3e`.
- Guides chỉ bổ sung vào ba trang có sẵn.
