# Bước 4: rà component tự chế, đối chiếu và bỏ dần chỗ trùng vai

Ngày: 2026-12-18. Trạng thái: chờ duyệt.
Kế thừa: `2026-12-17-missing-components-design.md` (trường `refs`, catalog), `2026-12-16-state-debt-design.md` §9 (`AT-DEPRECATED-01`).

## Mục đích

Bước 3 đã thêm hết các component còn thiếu so với Carbon và Ant. Bước 4 rà lại các component AdTRUE đã có từ trước. Hai mục tiêu:

- Team và AI không phải phân vân "dùng cái nào". Với mỗi component, biết ngay nó tương đương component nào ở hệ khác, hoặc vì sao AdTRUE cần riêng nó.
- Component nào đã bị một component chuẩn phủ hết vai thì bỏ dần: lint cảnh báo, có hướng dẫn chuyển đổi, và chỉ gỡ hẳn ở bản major sau.

Hướng đã chọn (người dùng, 2026-12-18): **B. Bỏ dần cái bị phủ hoàn toàn**, giữ cái thật sự riêng kèm lý do.

## Không làm

- Không gỡ hẳn, không đổi tên component nào. Mọi class cũ vẫn chạy như cũ trong cả 1.x.
- Không thêm component mới, trừ phần `result` cần để thay `error-page` (mục 3).
- Không đối chiếu với Polaris hay Mantine. Ô `polaris` có trong kiểu nhưng bước này không điền; trường `mantine` giữ nguyên như đang có.

## Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| A. Chỉ ghi chú: điền `refs`, viết ranh giới | Không ai phải sửa code | Vẫn còn hai component cùng vai; AI vẫn có thể chọn nhầm |
| **B. Bỏ dần cái bị phủ hoàn toàn (chọn)** | Còn một cách đúng cho mỗi việc; sản phẩm đang dùng không vỡ | Phải thêm cơ chế bỏ cả một component và viết hướng dẫn chuyển đổi |
| C. Gỡ ngay | Sạch nhất | Làm vỡ sản phẩm đang dùng ngay khi nâng phiên bản |

## 1. Kết luận từng component

Đã xem kỹ các component có dấu hiệu trùng vai. Chỉ `error-page` bị phủ hết vai.

| Component | Tương đương | Kết luận |
|---|---|---|
| `error-page` | Ant Result (`status` 403 / 404 / 500) | **Bỏ dần, thay bằng `result`** (mục 3) |
| `status-dot` | Ant Badge (`status`) | Giữ. `badge` của AdTRUE là pill, còn chấm kèm chữ là cách hiện trạng thái mặc định trong bảng |
| `metric` | Ant Statistic | Giữ. Ranh giới với `stat-strip` đã ghi trong meta (một số trong thẻ so với một hàng số chung khung) |
| `section-nav` | Ant Anchor | Giữ |
| `quick-filter` | — | Giữ, `own`: lọc danh sách theo một giá trị kèm số đếm, hơn 5 mục; Segmented không có số đếm và tối đa 5 mục, Tabs đổi phần của trang chứ không lọc |
| `preset` | — | Giữ, `own`: hàng giá trị điền sẵn cho ô của form; preset của Ant nằm trong ô chọn ngày, còn AdTRUE dùng cho cả khung giờ, thứ |

Các component còn lại không trùng vai với component nào. Chúng chỉ cần điền `refs` (mục 2).

## 2. Điền `refs` cho mọi component

- 102 trên 119 component chưa có `refs`. Điền cho tất cả:
  - `carbon` và `ant`: tên component tương đương, hoặc `"—"` khi đã tìm mà không có;
  - `own` (vi, en): bắt buộc khi cả `carbon` và `ant` đều là `"—"`. Một câu nói vì sao AdTRUE cần nó, ví dụ `schedule`: "Lịch phát DOOH theo làn 24 giờ; lịch của Ant và Carbon là lịch tháng".
- Component chỉ là phần của hệ AdTRUE (nhóm agent, `auth-layout`, `topbar`, `sidebar`…) vẫn ghi `carbon` / `ant` nếu có tương đương gần (UI Shell, Layout), `own` khi không có.
- **Quy tắc mới, có test:** mọi component phải có `refs` với cả `carbon` và `ant`; khi cả hai là `"—"` thì phải có `own`. Danh sách `STEP3_COMPONENTS` không còn cần cho test này; giữ nó nếu chỗ khác còn dùng.
- Docs và `ai/` đã hiện dòng "Tương đương" / `Equivalents:` khi có `refs` (`ComponentDoc.astro`, `generate.ts`), nên chỉ cần dữ liệu.

## 3. Thay `error-page` bằng `result`

### 3.1. `result` nhận kiểu trang lỗi HTTP

- Phần tử mới `at-result__code`: mã lỗi lớn (403, 404, 500), cùng cỡ chữ và màu như `at-error-page__code` hiện nay. Đặt trước `at-result__title`, thay chỗ của `at-result__icon`.
- Khi dùng làm cả trang, tiêu đề là `h1`; `result` hiện cho phép bất kỳ cấp tiêu đề nào, nên không cần đổi CSS. Docs ghi rõ: trang lỗi dùng `h1`, kết quả trong trang dùng `h2`.
- Trang lỗi không dùng modifier màu (`--danger`…): mã lỗi đã đủ nổi, giống `error-page` hiện tại. Trông phải giống `error-page` hiện tại, so bằng ảnh mẫu visual.
- Luật `AT-RESULT-01` giữ nguyên: trang lỗi cũng phải có tiêu đề và ít nhất một lối thoát.
- `result` thêm ví dụ `http-errors.html` (403, 404, 500). Meta `result` bỏ dòng tránh "Lỗi HTTP 403, 404, 500 (dùng error-page)".
- React: `Result` nhận `code?: string`, hiện `at-result__code` và bỏ icon khi có `code`.

### 3.2. Cơ chế bỏ cả một component

- `ComponentMeta` thêm `deprecatedComponent?: { since: string; use: Bilingual }`. `error-page` ghi `since: "1.22.0"`, cùng giá trị các modifier `at-media` đã bỏ ở bước 2, để mọi thứ bỏ trong đợt chưa phát hành này mang một mốc. (Các gói đang ở 1.18.0 và các changeset chưa phát hành sẽ ra trong một bản; nếu bản đó không phải 1.22.0 thì sửa cả hai chỗ cùng lúc khi phát hành.)
- `AT-DEPRECATED-01` (đang ở mức `warn`) báo thêm khi gặp class gốc của component đã bỏ, để sản phẩm đang dùng không bị chặn build. Tiêu đề và mô tả luật đổi từ "modifier" sang "modifier hoặc component". Thông báo: `at-error-page is deprecated since 1.22.0: use at-result with at-result__code.`
- Trang docs của component đã bỏ có dải `at-alert--warning` trên cùng, link tới component thay thế.
- Trang vẫn nằm trong thanh bên, vì người đang dùng vẫn cần tra, nhưng gắn nhãn "Deprecated".
- `ai/components/error-page.md` có dòng đầu `Deprecated since 1.22.0: use result.`; `ai/llms.txt` và `decision-tree.md` không còn chỉ tới `error-page`.
- React `ErrorPage` gắn JSDoc `@deprecated`, vẫn chạy như cũ.
- Bảng chuyển đổi `ai/recipes/migrate-map.json` thêm: `at-error-page` → `at-result`, `at-error-page__code` → `at-result__code`, `__title`, `__text`, `__actions` đổi tiền tố tương ứng.

### 3.3. Chuyển các chỗ đang dùng `error-page`

- Ba màn demo `error-403`, `error-404`, `error-500` (HTML và Next) dùng `result`; ảnh mẫu của ba màn phải không đổi hoặc chỉ khác rất ít.
- Guide `degraded-experiences` (cả ví dụ `forbidden.html`) và `empty-states` trỏ sang `result`.
- Meta của component khác có dòng "dùng error-page" đổi sang `result`.
- Repo không còn chỗ nào dùng `at-error-page` ngoài chính component đó, có test giữ (trừ thư mục `error-page` và bảng chuyển đổi).

## 4. Trang Coverage

- Thêm mục "Riêng AdTRUE" / "AdTRUE only": bảng các component có `own`, kèm lý do. Sinh từ registry, cả ở `ai/foundations/coverage.md`.
- Thêm mục "Đã bỏ" / "Deprecated": component đã bỏ, từ phiên bản nào, dùng gì thay.

## 5. Kiểm thử

- Registry: mọi component có `refs` đủ `carbon` và `ant`; `"—"` cả hai thì có `own`; `deprecatedComponent.use` có đủ hai thứ tiếng.
- Lint: `at-error-page` cho một cảnh báo `AT-DEPRECATED-01`, không cho lỗi; `at-result` có `at-result__code` không bị báo.
- Trình duyệt: `at-result__code` cùng cỡ và màu với `at-error-page__code`; ví dụ `http-errors.html` qua axe ở hai theme.
- Docs: trang `error-page` có dải cảnh báo link tới `result`; Coverage có hai mục mới ở cả hai thứ tiếng.
- Visual: ảnh mẫu `result` mới; ba màn lỗi so với ảnh cũ.
- `pnpm check` xanh.

## 6. Để người lập kế hoạch quyết

- Câu `own` cụ thể cho từng component, miễn đúng quy tắc mục 2.
- Chia đợt: có thể tách điền `refs` (dữ liệu, nhiều nhưng đơn giản) khỏi phần `error-page` (code).
- Tên hiển thị của nhãn "Deprecated" trên thanh bên (giữ tiếng Anh theo quy tắc tên).
