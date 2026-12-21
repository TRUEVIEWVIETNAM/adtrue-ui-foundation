# Bổ sung component, đợt 3c: Splitter, Right panel, Table nâng cao, pattern Dialogs và Global header

Spec chung của bước 3: `2026-12-17-missing-components-design.md`. Spec đó đã chốt phần dùng chung: trường `refs`, `catalog.ts`, trang Coverage, và **định nghĩa xong** (mục 3). Spec này chỉ thiết kế đợt 3c và không lặp lại các phần đó.

## Mục đích

Đợt 3c lo phần **bố cục và bảng**: những chỗ đội sản phẩm đang tự chế nhiều nhất trên các màn danh sách và báo cáo.

- **Màn danh sách + chi tiết:** các đội tự chia đôi màn hình, mỗi màn một kiểu.
- **Trợ lý AI và trợ giúp:** đang mở bằng drawer, nên che mất trang và chặn thao tác.
- **Bảng báo cáo:** thiếu dòng tổng, dòng mở xem chi tiết và cột chỉnh được độ rộng. Lựa chọn ẩn/hiện cột mất sau mỗi lần tải lại trang.
- **Hai trang pattern** gom quy tắc đang rải rác: chọn loại overlay nào (dialog, drawer, popconfirm, panel…) và đặt gì lên thanh header toàn cục.

## Mục tiêu

1. **Component mới `splitter`**, đạt định nghĩa xong của spec chung: chạy được khi không có JS, bàn phím theo pattern Window Splitter của ARIA APG, có React, lint, catalog và ảnh mẫu.
2. **`app-shell` có right panel** (`at-shell__panel`): vùng bên phải không chặn trang. Màn `assistant-panel` của demo chuyển sang dùng nó.
3. **`table` có bốn khả năng mới**:
   - dòng mở rộng;
   - dòng tổng;
   - kéo độ rộng cột;
   - lưu lựa chọn cột (ẩn/hiện và độ rộng), có khoá cột bắt buộc và "Đặt lại".
4. **Hai trang pattern** `ui-patterns/dialogs` và `ui-patterns/global-header`, cả hai thứ tiếng.
5. **Catalog:** không còn dòng `3c`. Phát hành thành một bản minor, `pnpm check` xanh, không breaking change.

## Không làm

- **Splitter từ ba ô trở lên.** Cần thì lồng hai splitter vào nhau.
- **Right panel đổi được độ rộng.** Panel chỉ có hai độ rộng cố định.
- **Đổi thứ tự cột bằng kéo thả** trong Table. Cần một cách thay thế bằng bàn phím mà chưa màn nào đòi; dòng catalog ghi lý do.
- **Gộp ô, nhóm cột nhiều tầng, cuộn ảo, sửa trong ô.**
- **Table tự tính dòng tổng.** Server tính, vì bảng thường bị phân trang và tổng phải là tổng của mọi trang.
- **Tải dòng con theo yêu cầu** (lazy load) trong dòng mở rộng. Server render sẵn nội dung; app có thể tự nghe `at:expand` để nạp.

## Cách làm đã chọn

| Hướng | Được | Mất |
|---|---|---|
| **A. Mở rộng cái đã có (chọn)** | Right panel là một vùng của `app-shell`; các khả năng mới của bảng nằm trong `table` và behavior `table`. Không thêm component trùng vai | `table.ts` lớn thêm, phải giữ đủ test cũ |
| B. Component riêng cho mỗi thứ (`at-data-grid`, `at-side-panel`) | Mỗi phần tách bạch | Hai loại bảng, hai loại panel; người dùng phải chọn giữa hai thứ gần giống nhau, đúng kiểu tự chế mà bước 3 muốn bỏ |
| C. Chỉ viết hướng dẫn ghép | Không thêm code | Lưu lựa chọn cột và kéo độ rộng cần JS; không có thì mỗi đội tự viết |

Chọn A. Splitter là component mới vì chưa có gì tương đương.

## 1. Splitter (`at-splitter`, nhóm layout)

- **Dùng khi:** hai vùng cạnh nhau mà người dùng cần đổi tỉ lệ. Ví dụ:
  - danh sách playlist bên trái, nội dung playlist bên phải;
  - lịch phát bên trên, xem trước bên dưới.
- **Không dùng khi:**
  - bố cục cố định không cần kéo: dùng `grid` hoặc `stack`;
  - vùng phụ chỉ mở lúc cần, bên cạnh trang: dùng right panel của `app-shell`;
  - thanh điều hướng: dùng `sidebar`.
- **Markup:**

  ```html
  <div class="at-splitter" data-at-splitter style="--at-splitter-start: 40%">
    <section class="at-splitter__pane" id="pl-list" aria-label="Danh sách playlist">…</section>
    <div class="at-splitter__handle" role="separator" aria-orientation="vertical" aria-controls="pl-list" aria-label="Đổi độ rộng danh sách playlist" tabindex="0" data-at-js-only hidden></div>
    <section class="at-splitter__pane" aria-label="Nội dung playlist">…</section>
  </div>
  ```

  - `--at-splitter-start` là kích thước ô đầu (phần trăm); mặc định 50%.
  - Mỗi ô có kích thước tối thiểu `--at-splitter-min`, mặc định 240px.
  - Modifier `at-splitter--vertical` xếp hai ô trên dưới. Khi đó phần tử cha phải có chiều cao xác định; ví dụ và docs nói rõ điều này.
- **Không JS:** hai ô theo tỉ lệ ban đầu, tay kéo ẩn (`data-at-js-only`).
- **Màn hẹp:** khi gốc hẹp hơn 640px (container query), hai ô xếp dọc theo chiều cao tự nhiên và tay kéo ẩn.
- **Có JS** (pattern Window Splitter của APG):
  - tay kéo có `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, tính theo phần trăm kích thước ô đầu;
  - ← → (hoặc ↑ ↓ với `--vertical`) đổi 5%;
  - Home và End về mức nhỏ nhất và lớn nhất;
  - Enter thu gọn ô đầu về mức nhỏ nhất, Enter lần nữa trả lại kích thước cũ;
  - kéo bằng chuột hoặc cảm ứng (pointer capture); nhấp đúp trả về tỉ lệ ban đầu;
  - phát `at:change` với `{ value: <phần trăm> }` khi thả tay hoặc đổi bằng phím;
  - `data-at-persist="<key>"` lưu tỉ lệ vào `localStorage` (`at-splitter:<key>`).
- **State:**
  - `disabled`: `aria-disabled="true"` trên tay kéo; tỉ lệ cố định, tay kéo vẫn hiện;
  - custom `data-state="collapsed"` trên gốc khi ô đầu thu gọn.
- **Lint:** luật `aria` của meta: tay kéo cần `aria-label` hoặc `aria-labelledby`, và `aria-controls`.
- **React:** `<Splitter defaultSize={40} min={240} vertical persist="playlists" onSizeChange>` với hai con `<SplitterPane label>`; React render sẵn tay kéo.
- **refs:** `ant: "Splitter"`, `carbon: "—"`, `mantine: "—"`.

## 2. Right panel (vùng `at-shell__panel` của `app-shell`)

- **Dùng khi:** một vùng làm việc phụ mà người dùng muốn mở **song song** với trang và vẫn thao tác được trên trang. Ví dụ: trợ lý AI, trợ giúp theo ngữ cảnh, thông tin chi tiết của dòng đang chọn.
- **Không dùng khi:**
  - người dùng phải làm xong việc trong vùng đó mới quay lại trang: dùng `drawer` hoặc `dialog`;
  - nội dung chỉ để đọc nhanh: dùng `popover` hoặc `toggletip`.
- **Markup:**

  ```html
  <div class="at-shell" data-at-shell>
    …sidebar, topbar, main…
    <aside class="at-shell__panel" id="at-panel" aria-labelledby="panel-title" data-at-persist="assistant">
      <header class="at-shell__panel-head"><h2 id="panel-title">Trợ lý AI</h2><a class="at-icon-btn" href="#" data-at-panel-close aria-label="Đóng trợ lý AI">…x…</a></header>
      <div class="at-shell__panel-body">…</div>
    </aside>
  </div>
  ```

  Nút mở đặt trên topbar: `<a class="at-topbar__action" href="#at-panel" data-at-panel-toggle aria-controls="at-panel">`.
- **Bố cục:**
  - **từ 1280px:** panel đẩy nội dung (grid thêm một cột), rộng 360px; modifier `at-shell__panel--wide` cho 480px;
  - **768–1279px:** panel nổi đè lên phải `main`, có bóng, **không** che trang bằng lớp phủ;
  - **dưới 768px:** panel phủ toàn màn hình dưới topbar.
- **Không JS:** mở bằng `:target` (link `#at-panel`), đóng bằng link `href="#"`. Đây là cùng cách `app-shell` đang mở sidebar trên điện thoại.
- **Có JS:**
  - nút mở thành nút bật/tắt có `aria-expanded`;
  - mở thì focus vào tiêu đề panel (`tabindex="-1"`); Esc trong panel thì đóng và trả focus về nút mở;
  - Tab đi ra khỏi panel được: panel **không** bẫy focus, vì nó không chặn trang;
  - `data-at-persist` nhớ trạng thái mở/đóng trong `localStorage` (`at-panel:<key>`); server có thể render sẵn `data-panel="open"` từ cookie để khỏi nháy, như `data-collapsed` của sidebar;
  - dưới 768px panel hành xử như drawer: bẫy focus, vì nó che hết trang;
  - phát `at:openchange` với `{ open }`.
- **State:** custom `data-panel="open|closed"` trên `at-shell`.
- **React:** `<AppShellPanel id title wide persist open defaultOpen onOpenChange>` và `<TopbarPanelToggle panel="at-panel" label>`.
- **refs:** catalog `carbon: "UI shell right panel"` → `app-shell`.
- **Demo:** `apps/demo-html/screens/assistant-panel.html` (và màn tương ứng của `demo-next`) chuyển trợ lý AI từ drawer sang right panel.

## 3. Table nâng cao (mở rộng `table`)

Mọi khả năng mới đều là **tuỳ chọn**: bảng hiện có không đổi markup và không đổi hành vi.

### 3.1 Dòng mở rộng

```html
<tr id="cp-142"><td><button class="at-table__expand" type="button" aria-expanded="false" aria-controls="cp-142-detail" aria-label="Xem chi tiết: Tết 2027" data-at-js-only hidden>…chevron…</button></td>…</tr>
<tr class="at-table__detail" id="cp-142-detail" data-detail-for="cp-142"><td colspan="6">…lịch phát theo màn hình…</td></tr>
```

- **Không JS:** dòng chi tiết **hiện sẵn** (đọc được hết), nút mở ẩn.
- **Có JS:**
  - dòng chi tiết ẩn, trừ khi server đặt `aria-expanded="true"` trên nút;
  - nút bật/tắt dòng chi tiết và phát `at:expand` với `{ row, expanded }`;
  - sắp xếp phía client (`data-at-sort="client"`) mang dòng chi tiết đi theo dòng cha;
  - chọn tất cả và đếm dòng chọn bỏ qua dòng chi tiết.
- **Màn hẹp** (bảng xếp thành thẻ): dòng chi tiết nằm cuối thẻ của dòng cha, rộng hết thẻ.
- Ô chứa nút mở là cột đầu tiên và có `<th>` riêng với nhãn `at-sr-only` ("Chi tiết").

### 3.2 Dòng tổng

```html
<tfoot class="at-table__summary"><tr><th scope="row">Tổng (42 chiến dịch)</th><td class="at-table__num" data-col="plays">1.284.630</td>…</tr></tfoot>
```

- Chỉ CSS: chữ đậm vừa, viền trên đậm hơn viền dòng.
- `at-table--sticky-header` thì dòng tổng dính ở đáy vùng cuộn.
- Ô có `data-col` bị ẩn cùng cột khi người dùng tắt cột.
- **Màn hẹp:** dòng tổng thành thẻ cuối, có nhãn từng ô như các dòng khác (`data-label`).
- Docs ghi rõ: server tính tổng của **mọi trang**, không phải trang đang xem; nhãn nói rõ phạm vi ("Tổng (42 chiến dịch)").

### 3.3 Kéo độ rộng cột

- Modifier `at-table--resizable` (bảng dùng `table-layout: fixed`).
- Mỗi `<th>` đổi được độ rộng có một tay kéo `at-table__resize` do behavior sinh ra:
  - `role="separator"`, `aria-orientation="vertical"`, `aria-label="Đổi độ rộng cột <tên cột>"`, `aria-valuenow` tính bằng px;
  - ← → đổi 16px; kéo bằng pointer; nhấp đúp trả về độ rộng ban đầu.
- Độ rộng tối thiểu 64px, cột số 80px.
- **Không JS:** không có tay kéo; độ rộng như hiện tại.

### 3.4 Lưu lựa chọn cột

Bộ ẩn/hiện cột (`at-table__columns`, `data-at-col-toggle`) đã có. Đợt này thêm:

- `data-at-persist="<key>"` trên `at-table-wrap`: lưu cột ẩn và độ rộng vào `localStorage` (`at-table:<key>`), áp dụng ngay khi gắn behavior.
- Cột bắt buộc: checkbox `disabled` và `checked` ("Tên chiến dịch" không tắt được). Behavior không cho tắt cột cuối cùng còn hiện.
- Nút "Đặt lại" (`data-at-col-reset`) trong bộ chọn cột: xoá lựa chọn đã lưu, trả mọi cột và độ rộng về mặc định.
- Phát `at:columnschange` với `{ hidden: string[], widths: Record<string, number> }` để app lưu lên server nếu muốn.

### 3.5 React

- `TableExpandCell` (ô có nút mở) và `TableDetailRow`;
- `TableSummary` (`<tfoot>`);
- `Table` nhận `resizable` và `persist`.
- `DataTable` nhận `expandable={(row) => ReactNode}`, `summary`, `resizable`, `persist`.

### 3.6 Catalog

`ant: "Table (expandable rows)"`, `"Table (column settings)"`, `"Table (summary row)"` → `have`, `adtrue: "table"`.

## 4. Pattern Dialogs (`ui-patterns/dialogs`)

Đứng ngay sau `common-actions`. `components`: `dialog`, `drawer`, `confirm`, `popconfirm`, `popover`, `toggletip`, `app-shell`.

Nội dung:

- **Chọn loại overlay** (bảng "Nếu… thì dùng"):

  | Nếu… | Dùng |
  |---|---|
  | xác nhận một việc không hoàn tác được | `confirm` |
  | xác nhận nhanh một việc nhỏ, ngay cạnh nút | `popconfirm` |
  | một việc ngắn, ít trường, phải xong mới quay lại trang | `dialog` |
  | form dài hơn, hoặc xem chi tiết mà vẫn giữ ngữ cảnh danh sách | `drawer` |
  | vùng làm việc song song, trang vẫn thao tác được | right panel |
  | thông tin ngắn, không có hành động | `popover` hoặc `toggletip` |
  | việc nhiều bước, cần URL riêng để chia sẻ hoặc quay lại | trang riêng |

- **Quy tắc:**
  - không mở dialog từ dialog; ngoại lệ duy nhất là `confirm` hỏi lại khi đóng mà còn thay đổi chưa lưu;
  - tiêu đề là động từ + danh từ, trùng nhãn nút đã mở nó ("Thêm màn hình");
  - nút theo `common-actions`: nút phụ trước, nút chính sau, một nút filled;
  - kích thước: `sm` cho xác nhận, `md` cho form, `lg` cho bảng hoặc xem trước; dưới 600px dialog phủ toàn màn hình;
  - phần thân cuộn, header và footer đứng yên;
  - Esc, nút đóng và bấm ra ngoài không bao giờ âm thầm làm mất dữ liệu đã nhập: hỏi lại bằng `confirm`;
  - không tự mở dialog khi vào trang (ngoại lệ: hết phiên đăng nhập);
  - mở ra thì focus vào ô đầu tiên, hoặc vào nút ít nguy hiểm nhất nếu là xác nhận; đóng thì trả focus về nút đã mở.
- **Ví dụ:** tối thiểu 3 `do` và 2 `dont`. Chẳng hạn:
  - dialog mở dialog khác;
  - một form 12 trường nhét trong dialog `sm`;
  - xoá vĩnh viễn chỉ bằng popconfirm.

## 5. Pattern Global header (`ui-patterns/global-header`)

Đứng ngay sau `navigation`. `components`: `topbar`, `app-shell`, `search`, `indicator`, `dropdown-menu`, `color-scheme`, `breadcrumb`.

- **Chuyển nội dung:** phần "Topbar anatomy" của trang Navigation chuyển sang trang này, cả hai thứ tiếng. Trang Navigation giữ một câu và link sang đây. Trang mới viết lại phần đó cho đầy đủ hơn, không mất quy tắc nào; luật `AT-TOPBAR-01` vẫn được nhắc.
- **Nội dung:**
  - **Thứ tự cố định:**
    - bên trái: nút menu (điện thoại), rồi tiêu đề hoặc breadcrumb;
    - bên phải: tìm kiếm toàn cục, nút trợ lý hoặc right panel, thông báo (có `indicator` đếm), trợ giúp, rồi Color scheme và menu tài khoản;
  - **Tối đa 4 nút icon** trước menu tài khoản; nút thứ năm trở đi vào menu tài khoản hoặc menu "…";
  - **chuyển tổ chức hoặc workspace:** đặt trong menu tài khoản; chỉ đưa ra topbar khi người dùng đổi thường xuyên;
  - **tìm kiếm toàn cục** (mọi đối tượng, mở `command-palette`) khác với **lọc trong trang** (nằm trong page header hoặc thanh công cụ của bảng);
  - **dưới 600px:** chỉ còn nút menu, tiêu đề, tìm kiếm (thu thành nút icon) và tài khoản; các nút khác vào menu tài khoản;
  - **dải môi trường** (staging, demo): một `alert` mảnh phía trên topbar, không đổi màu topbar.
- **Ví dụ:** tối thiểu 3 `do` và 2 `dont`. Ví dụ sẵn có của trang Navigation (`topbar-account`, `topbar-bare-logout`) chuyển theo.

## 6. Kiểm thử

- **Registry (vitest):**
  - `splitter` có `refs`, state đúng nhóm layout;
  - các element và modifier mới của `table` và `app-shell` có trong CSS;
  - catalog không còn dòng `3c`.
- **Lint:** luật `aria` mới (tay kéo của splitter, nút mở dòng của table) có một ca báo và một ca im lặng mỗi luật.
- **Trình duyệt (Playwright, sáng và tối):**
  - Splitter:
    - ← → đổi 5% và `aria-valuenow` theo;
    - Home/End;
    - Enter thu gọn rồi trả lại;
    - kéo chuột;
    - không vượt kích thước tối thiểu;
    - `data-at-persist` giữ tỉ lệ sau khi tải lại;
    - dưới 640px xếp dọc;
    - không JS thì không có tay kéo.
  - Right panel:
    - ở 1440px nội dung `main` hẹp lại (panel đẩy);
    - ở 1024px panel nổi, trang vẫn bấm được;
    - Esc đóng và trả focus;
    - Tab ra khỏi panel được ở màn rộng;
    - dưới 768px focus bị giữ trong panel;
    - không JS thì `#at-panel` mở được;
    - tải lại vẫn giữ trạng thái mở.
  - Table:
    - nút mở bật dòng chi tiết và `aria-expanded`;
    - sắp xếp client giữ dòng chi tiết dưới dòng cha;
    - chọn tất cả không đếm dòng chi tiết;
    - dòng tổng dính đáy với `--sticky-header`;
    - tắt cột thì ô dòng tổng ẩn theo;
    - kéo độ rộng bằng phím và chuột, không nhỏ hơn 64px;
    - `data-at-persist` giữ cột ẩn và độ rộng sau khi tải lại;
    - "Đặt lại" trả về mặc định;
    - không tắt được cột bắt buộc và cột cuối cùng;
    - màn hẹp: dòng chi tiết và dòng tổng nằm đúng trong thẻ.
  - Tương phản AA: tay kéo (đồ hoạ 3:1 cả lúc nghỉ và lúc focus), dòng tổng, viền panel.
- **Test cũ của `table` và `app-shell`:** chạy trước và sau mỗi task; số test pass không được giảm.
- **React:**
  - parity cho mọi ví dụ HTML;
  - `Splitter` và `AppShellPanel` điều khiển được (`size` và `open`), như các test controlled hiện có;
  - `DataTable` với `expandable` và `summary`.
- **Guides:** hai trang mới có ở cả hai thứ tiếng, h1 "Dialogs" và "Global header", đứng đúng chỗ trong thanh bên. Trang Navigation không còn mục "Topbar anatomy" và có link sang Global header.
- **`pnpm check` xanh.**

## 7. Rủi ro và cách giữ

- **`table.ts` lớn thêm và đụng tới sắp xếp và chọn dòng.** Cách giữ:
  - mỗi khả năng chỉ chạy khi markup có phần tử hoặc modifier của nó;
  - test cũ chạy trước và sau; ví dụ cũ không đổi một ký tự.
- **Grid của `app-shell` thêm một cột** có thể làm lệch các màn đang dùng shell. Cách giữ:
  - cột panel chỉ có khi `at-shell` chứa `at-shell__panel` (`:has`);
  - ảnh mẫu visual của mọi ví dụ `app-shell` và màn demo phải giữ nguyên khi không có panel.
- **Áp lựa chọn cột đã lưu sau khi trang hiện** gây nháy cột. Cách giữ:
  - behavior áp ngay khi gắn, trước frame đầu nếu `adtrue.js` nạp đồng bộ;
  - docs gợi ý server đọc lựa chọn của người dùng (qua `at:columnschange`) và render sẵn.
- **`table-layout: fixed` làm đổi cách chia cột.** Cách giữ: chỉ bật khi có `at-table--resizable`; ví dụ đặt độ rộng ban đầu cho cột chữ.
- **Hai trang pattern trùng nội dung trang cũ** (Navigation, Progressive disclosure). Cách giữ: chuyển hẳn nội dung sang trang mới và để lại link, không chép hai nơi.

## 8. Phần để người lập kế hoạch tự quyết

- Thứ tự task. Gợi ý:
  1. Splitter (độc lập);
  2. right panel của `app-shell` và đổi demo;
  3. dòng tổng (chỉ CSS);
  4. dòng mở rộng;
  5. kéo độ rộng và lưu lựa chọn cột;
  6. hai trang pattern.
- Có tách phần kéo bằng pointer và phím mũi tên thành helper dùng chung cho Splitter và cột bảng (khuyến nghị) hay không.
- Tên file ví dụ mới của `table` (ví dụ `expandable.html`, `summary.html`, `resizable.html`) và dữ liệu trong ví dụ, miễn là dữ liệu AdTRUE thật và tiếng Việt.
- Màn `demo-next` tương ứng với `assistant-panel` chuyển cùng task hay task riêng.

## Các quyết định tôi tự đưa ra trong spec này

- Right panel là một vùng của `app-shell`, không phải component riêng; không đổi được độ rộng, chỉ có 360px và 480px.
- Right panel không bẫy focus ở màn rộng (không chặn trang), nhưng bẫy focus dưới 768px (khi nó che hết trang).
- Không JS: right panel mở bằng `:target`, dòng chi tiết của bảng hiện sẵn.
- Dòng tổng do server tính; Table không tự cộng.
- Không làm đổi thứ tự cột bằng kéo thả; dòng catalog "column settings" coi là đủ với ẩn/hiện, lưu lựa chọn và đặt lại.
- Lựa chọn cột lưu trong `localStorage`, có sự kiện để app lưu lên server.
- Global header nhận phần "Topbar anatomy" của trang Navigation; Dialogs đứng sau Common actions, Global header đứng sau Navigation.
- Tối đa 4 nút icon trên topbar trước menu tài khoản.
