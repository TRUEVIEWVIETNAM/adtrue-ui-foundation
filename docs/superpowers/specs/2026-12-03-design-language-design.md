# Design language: Principles, UI patterns, Scenarios

| Mục | Giá trị |
|---|---|
| Trạng thái | Đã duyệt (2026-12-03) |
| Ngày | 2026-12-03 |
| Nguồn | Feedback từ ATT MCP Hub (`ATT-MCP/docs/feedback/2026-12-03-adtrue-ui-foundation-tu-hub.md`), tham khảo [Primer Product UI](https://primer.style/product) |
| Thứ tự | Làm **sau** đợt 1 của feedback (F0/F1 phân phối, F3/F7/F9 tài liệu), đợt đó có design riêng. File AI vẫn sinh vào `ai/`; gói `@adtrue/ui` (F0) chép `ai/` như mọi file khác nên không ảnh hưởng tới dự án này. Quyết định F3 (Inter + `#5b3cc4` thay bộ Platform) và F9 (bỏ dải gradient) được nhắc lại trong trang Principles |

## 1. Vì sao làm

Các dự án tích hợp foundation (Hub, AdTRUE ID, CMS, Platform…) liên tục gặp những màn hình mà foundation chưa có sẵn component hay màn demo. Hiện docs chỉ có Foundations (token), Components và Screens. Docs cho biết **có gì**, nhưng không nói **vì sao** và **ghép thế nào**. Gặp view mới, mỗi team (và AI của team đó) phải tự đoán, nên giao diện lại lệch nhau.

**Mục tiêu:** người hoặc AI của một dự án đọc docs là hiểu design language của AdTRUE, và tự dựng được view chưa được cover mà nhìn vẫn ra "chất AdTRUE".

Primer (GitHub) giải bài toán này bằng các tầng: Primitives → Foundations → Components → UI patterns → Scenario patterns. Foundation đã có Foundations, Components và Screens. Dự án này thêm phần còn thiếu.

## 2. Mục tiêu, ngoài phạm vi, điều cấm

**Mục tiêu**
- Thêm 4 trang Foundations: **Principles** (trang mở đầu tóm tắt design language), **Layout**, **Responsive**, **Content** (văn phong, định dạng số / ngày / tiền).
- Thêm mục **UI patterns** (hành vi xuyên suốt): Navigation, Forms, Data tables & lists, Loading, Saving, Empty states, Notification messaging, Degraded experiences, Progressive disclosure, Data visualization.
- Thêm mục **Scenarios** (hành động của người dùng), viết chung, mỗi cái kèm một ví dụ nghiệp vụ AdTRUE: Create, Edit, Delete, Filter, Search, View, Sign in & authorize.
- Mỗi trang có lý do, cấu tạo, quy tắc, Nên/Không nên bằng HTML sống, trợ năng, danh sách component dùng tới, và phần **Mở rộng** (cách dựng biến thể khi foundation chưa có).
- Cùng một nguồn sinh ra docs tiếng Việt, docs `/en` và file AI (`ai/`), không thể lệch nhau.
- Gộp hai mục feedback vào dự án: **F2** (thanh tab dưới đáy, `at-bottom-nav`) thuộc pattern Navigation, **F8** (trang đồng ý OAuth, đăng nhập bằng mã email) thuộc scenario Sign in & authorize.

**Ngoài phạm vi**
- Viết lại 7 trang Foundations hiện có (Color… Icons) theo khung mới.
- Chuyển 9 pattern loại trang hiện có (`ai/patterns/*.md`: list, detail, dashboard…) sang khung mới. Chúng vẫn giữ nguyên ở `ai/patterns/`.
- Trang Primitives riêng: token đã có ở Foundations và `ai/tokens.md`.
- Hình Figma, ảnh chụp màn hình.

**Điều cấm (dù chạy được vẫn coi là hỏng)**
- Docs và file AI nói khác nhau, hoặc bản vi và bản en khác nội dung.
- Ví dụ "Nên" không qua `adtrue-ui check`.
- Ví dụ dùng class hoặc token không có trong foundation, tức là dạy người đọc tự chế.
- Trang chỉ liệt kê quy tắc mà không có lý do. Thiếu lý do thì người đọc không suy ra được cho trường hợp mới.

## 3. Ràng buộc

Toàn bộ ràng buộc trong `AGENTS.md` vẫn áp dụng. Riêng với dự án này:

- Tên trang, tên mục thanh bên và h1 là tiếng Anh ở cả hai ngôn ngữ (test `apps/docs/test/build.test.ts`). Tiêu đề mục **trong** trang, đoạn văn và ví dụ thì theo tiếng Việt ở bản vi.
- File trong `ai/` viết bằng tiếng Anh và sinh bằng `pnpm ai`, không sửa tay.
- Ví dụ chạy không cần JavaScript, trừ khi đánh dấu `interactive` (giống `ComponentExample`).
- Viết test trước. `pnpm check` phải xanh.

## 4. Các cách đã cân nhắc

| | Cách | Được | Mất |
|---|---|---|---|
| A | Viết tay ba nơi: MDX vi, MDX en, template AI | Nhanh nhất | Ba bản lệch nhau theo thời gian; AI đọc một đằng, docs nói một nẻo |
| **B** | **Một nguồn có khung cố định, sinh ra cả ba** | Không lệch được; khớp cách repo đang sinh trang component từ registry; ví dụ lint được | Tốn công dựng khung lúc đầu |
| C | MDX tiếng Anh làm nguồn, ai-gen trích xuất sang `ai/` | Rẻ hơn B | Ví dụ lẫn trong MDX nên khó lint; không có gì giữ bản vi khớp bản en |

**Đã chọn B** (anh chọn ngày 2026-12-03).

## 5. Thiết kế

### 5.1 Nguồn

Mỗi trang là một thư mục *(đường dẫn là lựa chọn của tôi)*:

```
guides/
  foundations/<id>/      principles, layout, responsive, content
  ui-patterns/<id>/      navigation, forms, …
  scenarios/<id>/        create, edit, …
    meta.ts
    vi.md
    en.md
    examples/*.html
```

`meta.ts` (kiểu khai báo trong `guides/types.ts`):

```ts
interface GuideMeta {
  id: string;                     // kebab-case = tên thư mục
  kind: "foundation" | "ui-pattern" | "scenario";
  title: string;                  // tiếng Anh, dùng chung hai ngôn ngữ (h1, thanh bên)
  summary: Bilingual;             // một dòng, dùng cho trang mục lục và llms.txt
  components: string[];           // tên component trong registry
  related: string[];              // id guide khác ("ui-pattern/forms")
  examples: GuideExample[];
}
interface GuideExample {
  id: string;
  file: string;                   // examples/<file>.html
  title: Bilingual;
  kind: "do" | "dont" | "example";
  breaks?: string[];              // chỉ cho "dont": rule ID cố ý vi phạm, vd ["AT-VARIANT-01"]; [] = lỗi hành vi, lint không bắt được
  why?: Bilingual;                // bắt buộc cho "dont": vì sao sai (một câu), hiện ngay dưới ví dụ
  interactive?: boolean;
}
```

`vi.md` / `en.md` dùng **khung mục cố định**. Ví dụ được chèn bằng `<!-- example: <id> -->`.

| Khoá | Bản en | Bản vi | Bắt buộc với |
|---|---|---|---|
| intent | Intent | Mục đích | mọi trang |
| anatomy | Anatomy | Cấu tạo | ui-pattern |
| rules | Rules | Quy tắc | mọi trang |
| do-dont | Do and don't | Nên và không nên | ui-pattern, scenario |
| a11y | Accessibility | Trợ năng | ui-pattern, scenario |
| extend | Extending | Mở rộng | mọi trang |
| flow | Flow | Luồng | scenario |
| adtrue | AdTRUE example | Ví dụ AdTRUE | scenario |

"Built from" (ghép từ component nào) sinh tự động từ `meta.components`, không viết tay.

Mỗi quy tắc trong mục Rules có dạng: *câu mệnh lệnh ngắn* + *vì sao* (một câu). Phần "vì sao" là thứ giúp người đọc suy ra cho trường hợp mới.

### 5.2 Sinh ra

- **Docs:** script `apps/docs/scripts/gen-guide-pages.ts`, giống `gen-screen-pages.ts`, sinh MDX vào `src/content/docs/{foundations,ui-patterns,scenarios}/` và `en/…` (git-ignored, trừ 7 trang Foundations viết tay hiện có). Ví dụ render bằng `Demo.astro` (HTML sống, nút Sáng/Tối, tab code). Ví dụ "dont" có nhãn và viền đỏ, kèm danh sách rule bị vi phạm. Mục lục UI patterns và Scenarios là một trang liệt kê `title` và `summary`.
- **Thanh bên:** Getting started · Foundations (Principles đứng đầu, rồi 7 trang cũ, rồi Layout, Responsive, Content) · UI patterns · Scenarios · Components · Screens · For AI · Download · Changelog.
- **AI:** `tools/ai-gen` đọc `guides/` và sinh `ai/ui-patterns/<id>.md`, `ai/scenarios/<id>.md`, `ai/foundations/<id>.md` từ `en.md`, chèn ví dụ dưới dạng khối code HTML (ví dụ "dont" có ghi chú `<!-- DON'T: breaks AT-… -->`). Thêm các file này vào `llms.txt`, `llms-full.txt` và bộ khởi động cho AI (`AGENTS.md` khối quy tắc, skill). `decision-tree.md` thêm nhánh "view chưa có trong foundation → đọc Principles, rồi pattern hoặc scenario gần nhất".

### 5.3 Kiểm tra (test)

1. Bản vi và bản en có cùng tập khoá mục, cùng thứ tự, và cùng các chỗ chèn ví dụ theo cùng thứ tự.
2. Mục bắt buộc theo `kind` có đủ.
3. `meta.components` đều có trong registry. `related` đều trỏ tới guide có thật. Mọi ví dụ trong `meta` đều được chèn ở cả hai bản.
4. Ví dụ "do" và "example" qua `adtrue-ui check` không lỗi. Ví dụ "dont" lỗi **đúng** tập rule trong `breaks`, không thừa không thiếu. *(Lựa chọn của tôi)*: phần lớn cái sai về UX (hai nút filled cạnh nhau, xoá không xác nhận, câu lỗi mơ hồ) lint không bắt được, nên `breaks: []` được phép. Khi đó ví dụ phải qua check sạch, và `why` là bắt buộc. Dự án này không thêm rule lint mới.
5. h1 và thanh bên vi khớp `/en` (test sẵn có, mở rộng cho trang mới).
6. Playwright + axe: mỗi trang guide sáng/tối đạt AA (như trang component). *(Lựa chọn của tôi)*: khung ví dụ "dont" mang `data-at-dont` và được loại khỏi axe, vì có những cái sai cố ý về trợ năng (thiếu nhãn, thiếu `aria-label`). Phần còn lại của trang vẫn phải sạch.

### 5.4 Nội dung

**Foundations mới**
- *Principles:* 5–7 nguyên tắc của design language, mỗi nguyên tắc có lý do và một cặp Nên/Không nên. Tóm tắt từ các quyết định đã chốt: phẳng, chỉ viền; màu đậm chỉ cho hành động chính và trạng thái chọn; nền nhạt cho trạng thái phụ; mật độ vừa (control 36px, chữ 14px); chạy không cần JS; tiếng Việt là ngôn ngữ chính; AA cho mọi cặp màu.
- *Layout:* app shell, độ rộng nội dung, lưới, khoảng cách giữa khối, page header.
- *Responsive:* breakpoint, bảng thành thẻ, drawer hoặc bottom nav, vùng chạm. *(Lựa chọn của tôi, sửa khi lập plan)*: token breakpoint đã có sẵn (`--at-breakpoint-sm` 600, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1440; `semantic.tokens.json`). Trang này công bố chúng là bộ chính thức: phone `< sm`, tablet `sm–lg`, desktop `≥ lg`. Media query không đọc được biến CSS, nên mục Mở rộng hướng dẫn viết số trực tiếp đúng các mốc này (Tailwind dùng `--breakpoint-*` đã sinh sẵn). Một chỗ `min-width: 1200px` lệch bộ token, chỉ ghi lại, không sửa component cũ trong dự án này. `at-bottom-nav` hiện dưới `md` (768px), cùng mốc với drawer của app shell.
- *Content:* văn phong (xưng hô, động từ trên nút, câu lỗi), định dạng số, ngày, tiền, đơn vị, viết hoa. Quy ước đã duyệt (2026-12-03):
  - Số: `1.234.567`, thập phân bằng dấu phẩy (theo `Intl` vi-VN, như `@adtrue/js` đang làm).
  - Ngày: `dd/mm/yyyy` (như các picker).
  - Tiền: `1.234.567 ₫`, ký hiệu sau, có khoảng trắng (đầu ra của `Intl` vi-VN).
  - Giờ: 24h, `14:30`. Thời gian tương đối ("5 phút trước") chỉ dùng trong 24 giờ gần nhất, quá mốc đó thì hiện ngày.
  - Xưng hô: không dùng đại từ. Nút là động từ ("Lưu", "Tạo chiến dịch"); câu lỗi nói việc cần làm ("Nhập email"); không dùng "bạn" hay "quý khách".

**UI patterns:** 10 trang như mục 2. Navigation có `at-bottom-nav` (F2): tối đa 5 mục, `aria-current="page"`, chừa `env(safe-area-inset-bottom)`, chỉ hiện dưới breakpoint tablet, không cần JS. Trang này nói rõ khi nào dùng bottom nav, khi nào dùng drawer.

**Scenarios** (ví dụ AdTRUE là đề xuất của tôi, chốt lại khi viết):

| Scenario | Ví dụ AdTRUE |
|---|---|
| Create | Tạo chiến dịch quảng cáo DOOH |
| Edit | Sửa playlist của một màn hình |
| Delete | Xoá màn hình khỏi nhóm (xác nhận, hoàn tác) |
| Filter | Lọc màn hình theo tỉnh, trạng thái online |
| Search | Tìm chiến dịch theo tên hoặc mã |
| View | Xem chi tiết chiến dịch (số liệu, lịch phát) |
| Sign in & authorize | AdTRUE ID: đăng nhập, mã gửi qua email (`at-pin-input` trong `at-auth`), trang đồng ý cấp quyền OAuth (F8) |

### 5.5 Component mới

- `at-bottom-nav` (F2): theo quy trình component hiện có (registry, CSS, React, ví dụ, trang docs).
- Trang đồng ý OAuth dựng từ component có sẵn (`at-auth`, `at-list`, `at-btn`). Chỉ thêm component mới nếu không ghép được.

## 6. Phần để lại cho người làm

- Chia đợt phát hành (ví dụ: khung + Principles + 3 trang trước, phần còn lại sau). Quyết định khi viết plan.
- Lời văn, số lượng ví dụ của từng trang, chọn rule ID cho từng ví dụ "dont".
- Chi tiết API React của `BottomNav`.
- Có hay không hiển thị "Đọc tiếp" (`related`) cuối trang và trên trang component (link ngược từ component tới pattern dùng nó). Tôi đề xuất có.
