# Góp ý AdTRUE Cloud, đợt 4: mục 93–100

Ngày: 2026-12-21. Trạng thái: chờ duyệt.
Nguồn: `adtrue.cloud/.claude/worktrees/ui-pilot/.tools/ui/adtrue-ui-feedback.md` (bản 2026-12-21, pilot đã lên 1.19.0).
Mục 1–92 đã trả lời ở 1.16.0–1.18.0 (spec `2026-12-11-*`, `2026-12-15-*`). Spec này gồm **mọi mục còn mở phía DS**: 93–100.
Người dùng duyệt spec ngày 2026-12-21. Ngày 2026-12-22 mục 98 đổi sang hướng (b), người dùng chọn "Giữ launcher", sau khi phát
hiện DS đã có `at-chat__launcher`; cùng lúc sửa vài chi tiết của 95, 96, 99 (ghi ở từng mục).

## Vì sao

Pilot vẫn phải tự vá trong `theme.css` (tiles 2 cột, thanh Lưu dạng thẻ, góc dưới bảng, bong bóng trợ lý), giữ
`at-select` thụt lề "--" cho thư mục media, và chưa chuyển được cây chọn vị trí khi tạo lịch sang Tree select. Mỗi
bản vá là chỗ dự án sau cũng gặp lại. Sau đợt này pilot xoá được các bản vá đó.

## Mục tiêu, không làm, chống mục tiêu

**Mục tiêu**
- Pilot xoá được các rule tự viết cho mục 93, 97, 98, 100 trong `theme.css`.
- Cây chọn vị trí (`adtrue_location`) chuyển được sang Tree select mà không đổi dữ liệu lưu (94).
- Chọn thư mục media (bộ lọc, form media, "Chuyển thư mục") dùng được một component của DS (95).
- Chuỗi đọc cho trình đọc màn hình của inline edit đúng ngôn ngữ trang (96).
- Trang cấu hình có mẫu chuẩn cho thao tác nguy hiểm (99).

**Không làm**
- Không thêm nút nổi nào khác ngoài `at-chat__launcher` đã có (xem 98).
- Không thêm rule checker "nút danger trong `at-form-actions`": nút Xoá trên form sửa một bản ghi là hợp lệ
  (`common-actions`), rule sẽ báo nhầm.
- Không thêm nút xoá lựa chọn cho Tree select chọn một (xem 95).
- Không đổi hành vi mặc định của `data-at-tree-check` (chế độ cũ giữ nguyên, chỉ thêm chế độ mới).

**Chống mục tiêu**
- Không đổi tên hay bỏ class, token, prop, rule ID nào.
- Không làm đổi giao diện của chỗ đang dùng ngoài các mục ghi trong "Thay đổi giao diện" của CHANGELOG (93, 100).

## Ràng buộc

- TDD, `pnpm check` xanh, chạy `pnpm ai`, changeset và CHANGELOG cho mỗi bản.
- Mọi component có HTML, CSS, JS (nếu có), React, meta, ví dụ; tên tiếng Anh, nội dung `/vi` tiếng Việt.
- Không chạy được khi tắt JS thì phải có cách dự phòng bằng form thường (như Tree select, Cascader hiện nay).
- Cặp chữ / nền đạt WCAG AA ở cả hai chế độ sáng, tối.
- Không commit khi chưa được yêu cầu.

## Chia nhóm và phát hành

| Nhóm | Mục | Loại | Phát hành |
|---|---|---|---|
| **A. Sửa lỗi** | 93, 96 (ngôn ngữ mặc định), 100 | CSS, JS | **1.19.1** (patch) |
| **B. Bổ sung nhỏ** | 96 (thuộc tính, prop), 97, 98, 99 | CSS, React, tài liệu, ví dụ | 1.20.0 |
| **C. Cây** | 94, 95 | JS, CSS, React, meta, checker (ARIA) | 1.20.0 |

Thứ tự A → B → C. Các nhóm không phụ thuộc nhau. Trong C, 94 làm trước 95 (95 dùng lại cách đặt input ở mọi nút của 94).

## Các cách đã cân nhắc

**Nút nổi của trợ lý (98).** Quyết định của người dùng: **(b)**.
- Hiện trạng: DS có `at-chat__launcher` (cố định góc dưới phải) và React `ChatLauncher`; pattern assistant và decision tree
  hướng dẫn dùng. Guide Navigation và Back to top lại ghi không có nút nổi. Màn demo `assistant-panel` đã dùng nút topbar và
  right panel.
- (a) Bỏ dần launcher, chỉ còn nút topbar + right panel. Không chọn: sản phẩm đang dùng launcher phải đổi.
- **(b) Giữ launcher là nút nổi duy nhất được phép**, và các thành phần ở đáy tự chừa chỗ cho nó. Đổi lại còn hai cách hiện
  trợ lý; guide nói rõ khi nào dùng cách nào.

**Chọn một nút ở mọi cấp (95).** Quyết định: **Tree select chọn một**.
- **Tree select `data-at-tree-select="single"`**: popup có ô tìm, thấy cả nhánh, chọn được nút giữa. Hợp với thư
  mục 5 cấp (người dùng nhớ tên thư mục, gõ tìm).
- Cascader "chọn ở mọi cấp": mỗi cấp một cột, không tìm theo tên trong toàn cây, và một `<select>` mỗi cấp khi tắt
  JS làm việc gửi "đúng một nút" khó hiểu. Không chọn.

**Thanh Lưu dạng thẻ (97).** Quyết định: **modifier `--card` khai báo rõ**, không tự áp bằng `:has()` theo ngữ cảnh
(tự áp khó đoán và dễ vỡ khi bố cục đổi).

## Nhóm A: quyết định (1.19.1)

**93. `at-preset--tiles` hai cột trên điện thoại.**
- `.at-preset--tiles .at-preset__list`: `minmax(min(100%, 120px), 1fr)` thay cho `140px`. Ở 375px trong thẻ có
  padding (cột ~282px) đủ 2 ô.
- Kiểm tra ví dụ tiles hiện có: nhãn + `__hint` ("Chiều", "12:00 – 18:00") không xuống dòng trong ô 120px với
  padding `--at-space-3`; nếu xuống dòng thì `__hint` được phép xuống dòng, nhãn thì không (không cắt chữ).
- Test (Playwright, 375px): ví dụ tiles có 2 cột.
- CHANGELOG "Thay đổi giao diện": ô tiles tối thiểu 120px.

**96. Chuỗi "Đã lưu" của inline edit theo ngôn ngữ.**
- 1.19.1: chữ của live region theo `lang` gần nhất (`el.closest("[lang]")`, không có thì `vi`, như `copy.ts`): `vi` →
  "Đã lưu", còn lại → "Saved".
- 1.20.0 (thuộc tính và prop mới phải vào bản minor theo chính sách phiên bản): `data-at-saved-text` trên `.at-inline-edit`
  thắng ngôn ngữ mặc định; React `InlineEdit` có prop `savedText?: string`. Meta ghi thuộc tính này.
- Test: `lang="en"` đọc "Saved"; `data-at-saved-text="保存しました"` đọc đúng chuỗi đó.

**100. `at-table` bo góc dưới.**
- Ô đầu và ô cuối của dòng cuối của phần cuối bảng (`tbody` khi không có `tfoot`; dòng tổng `at-table__summary`
  đã có) có `border-bottom-left-radius` / `border-bottom-right-radius: var(--at-radius-md)`, để nền ô (dòng chẵn,
  hover, ô ghim `sticky-last-col` / `sticky-first-col`, dòng chọn) không vuông ra ngoài góc bảng.
- Áp dụng: từ 768px với mọi bảng, và với `at-table--no-stack` ở mọi bề ngang (dưới 768px bảng xếp thẻ đã có góc
  riêng). Dòng cuối là `at-table__detail` đang mở hoặc dòng có detail mở phía sau: góc đặt trên ô của dòng thật sự
  cuối cùng đang hiện.
- Bỏ qua bảng trong `at-card--flush` (góc là của thẻ), như luật góc trên hiện nay.
- Test: computed style của ô cuối dòng cuối có bán kính `--at-radius-md`; trong `at-card--flush` là 0.
- CHANGELOG "Thay đổi giao diện": góc dưới bảng bo theo góc bảng.

## Nhóm B: quyết định (1.20.0)

**97. `at-form-actions--card`.**
- Modifier mới `at-form-actions--card`: `padding: var(--at-space-3) var(--at-space-5)`, viền 1px
  `--at-color-border` đủ 4 cạnh, `border-radius: var(--at-radius-md)`, nền `surface`, `box-shadow: var(--at-shadow-xs)`.
- Đi cùng `--sticky`: `bottom: var(--at-space-3)` thay cho `0`, để thanh lơ lửng như một thẻ trên nền xám. Dùng một
  mình (không sticky): thẻ tĩnh cuối chuỗi thẻ.
- Dùng khi: form dài gồm nhiều `at-card` trên nền trang (cài đặt, cấu hình hệ thống). Không dùng trong `at-card__footer`
  hay dialog (đã có khung).
- React `FormActions`: prop `card?: boolean`.
- Ví dụ mới `form-actions/examples/cards.html` "Long form of cards": 3 thẻ + thanh `--sticky --card`. Pattern
  Settings mục 4 (form dài một nút lưu) dùng `--sticky --card`.

**98. `at-chat__launcher` là nút nổi duy nhất, đáy trang tự chừa chỗ.**
- Khi trang có `.at-chat__launcher` không `hidden`, `:root` đặt hai biến (không có launcher thì không đặt, mọi thứ như cũ):
  - `--at-chat-launcher-offset`: khoảng từ đáy màn hình tới nút. Mặc định `--at-space-6`. Trang có `at-form-actions--sticky`:
    nâng lên trên thanh một hàng nút (88px). Điện thoại trong shell có bottom nav: đứng trên thanh nav.
  - `--at-shell-float-clearance`: offset + chiều cao nút (`--at-size-control-md`) + `--at-space-4`.
- Dùng biến đó: `at-shell__main` có `padding-block-end` bằng clearance (phân trang, danger zone và mọi nội dung cuối trang cuộn
  lên khỏi nút); `at-toaster` và `at-back-to-top` đứng trên nút.
- Right panel đang mở: nút dời sang trái panel, như Back to top.
- Giới hạn: thanh nút dính đáy xuống từ hai hàng trở lên thì nút có thể chạm hàng trên; sản phẩm tự đặt
  `--at-chat-launcher-offset`.
- Tài liệu: guide Navigation, meta Back to top, Chat ghi ngoại lệ duy nhất là `at-chat__launcher`, mỗi trang tối đa một nút.
  Pattern assistant và decision tree nói khi nào dùng cách nào: trang có topbar thì nút topbar + right panel (vừa hỏi vừa xem
  trang); launcher + drawer khi trợ lý phải luôn trong tầm tay lúc cuộn hoặc trang không có topbar. Không dùng cả hai.
- Guide Data tables: `at-pagination--start` không còn cần để tránh launcher; chỉ cần khi có nút nổi của bên thứ ba.
- Recipe migrate từ Tabler: bong bóng trợ lý tự viết → `at-chat__launcher`.

**99. Danger zone trong trang cấu hình.**
- Không thêm component mới. Ghép từ thứ có sẵn: một `at-card` riêng tên "Vùng nguy hiểm" (h2), đặt **sau** form và
  thanh Lưu, ngoài `<form>` lưu cấu hình. Mỗi thao tác một hàng: tên (đậm), một dòng hậu quả ("Chạy riêng, không
  hoàn tác"), nút `at-btn at-btn--outline at-btn--danger` ở cuối hàng. Dùng contained list có sẵn (`at-list` trong
  `at-card--flush`).
- Nút mở [Confirm](/components/confirm/) nói rõ cái gì mất; không có JS thì nút là link sang trang xác nhận của server.
- Thẻ có viền danger: modifier mới `at-card--danger` (viền `--at-color-danger`, đạt 3:1 với nền
  trang; tiêu đề màu chữ thường, không tô nền đỏ).
- Pattern Settings (template `tools/ai-gen/templates/patterns/settings.md`): mục "Danger zone" trong Structure,
  skeleton, và hai mistake: "MUST NOT put a destructive action inside the settings form or next to its save button"
  và "MUST NOT run a destructive action without Confirm". Guide Common actions: liên kết sang mục này.
- Demo `screens/settings` (html và next): thêm thẻ danger zone.

## Nhóm C: quyết định (1.20.0)

**94. `data-at-tree-check="node"`: tick một nút là chọn chính nút đó.**
- Chế độ mới cho tree (`data-at-tree-check="node"`); `data-at-tree-check` không giá trị giữ nghĩa cũ (lá).
- Markup: mọi nút đều có `.at-tree__check` với `name` / `value` riêng (cả nhóm, không chỉ lá). Vị trí input như
  hiện nay (nhóm: trước `<details>`; lá: trong `label`).
- Hành vi:
  - Tick một nút: gửi chính nút đó. Mọi hậu duệ hiện "đã gồm": tick mờ, khoá (JS đặt `disabled` và đánh dấu
    `data-at-included`), không gửi.
  - Hậu duệ đang tick khi cha được tick: bỏ tick của nó (đã gồm trong cha), không giữ hai giá trị chồng nhau. Vì vậy
    bỏ tick cha thì mọi hậu duệ mở khoá và ở trạng thái chưa tick (không khôi phục lựa chọn cũ của con).
  - Không cuộn lên: tick đủ mọi con thì cha **không** tự tick, không có `indeterminate`.
  - Checkbox `disabled` có sẵn từ server (không có `data-at-included`) giữ nguyên, không bị JS mở lại.
- Không JS: checkbox chạy như form thường, người dùng có thể tick cả cha lẫn con; server phải chuẩn hoá (bỏ hậu duệ của
  nút đã chọn). Tài liệu ghi rõ.
- ARIA: hàng của nút đã tick `aria-checked="true"`; hậu duệ đã gồm `aria-checked="true"` + `aria-disabled="true"`;
  không có `mixed`.
- CSS: style "đã gồm" (dấu tích màu chữ phụ, như checkbox tắt mà vẫn chọn ở 1.19) theo `[data-at-included]`.
- `at:change` của tree trả danh sách value của nút đã tick (mọi cấp).
- Tree select trong chế độ này: mỗi nút đã tick là một tag mang nhãn của nút, không có "(N)"; hậu duệ không thành tag.
  Bỏ tag thì bỏ tick nút đó. Tìm từ xa (`data-at-remote`) giữ lựa chọn như hiện nay.
- React: `Tree` prop `check?: boolean | "node"`; `TreeGroup` có `check?: { name?; value; defaultChecked? }` như
  `TreeLeaf` (prop mới; `checkbox` giữ nguyên nghĩa cũ: checkbox không name của chế độ lá); `TreeSelect` prop `checkMode?: "leaf" | "node"`.
- Meta tree, tree-select: ghi chế độ mới; tree-select `use` thêm "Chọn tầng / khu / vị trí cho chiến dịch: chọn một
  tầng là chính tầng đó (gồm cả màn hình thêm sau)". Ví dụ mới `tree-select/examples/node.html` "Pick a node".
- Checker AT-ARIA-01: trong cây `data-at-tree-check="node"`, `.at-tree__check` của nhóm cần `name` và `value`.
- Test: tick cha khoá con, bỏ tick con đang tick và chỉ gửi cha; bỏ tick cha mở khoá con (chưa tick); tick đủ con không tick cha; checkbox
  disabled có sẵn không bị mở; tag trong tree select.

**95. Tree select chọn một (`data-at-tree-select="single"`).**
- Trên `.at-tree-select`: `data-at-tree-select="single"`. Cây bên trong có `data-at-tree-check="single"` và dùng radio: mỗi nút (nhóm và lá) một
  `<input class="at-tree__check" type="radio" name="folder" value="…">`, đặt như checkbox của 94.
- Không JS: cây radio nằm trên trang, form gửi một giá trị (như Tree select nhiều giá trị hiện nay).
- Có JS:
  - Trigger hiện nhãn của nút đã chọn kèm đường dẫn rút gọn ("Media › 2026 › Tết"), không có tag. Chưa chọn thì
    hiện placeholder.
  - Chọn một nút: click lá hoặc radio, Space trên mọi hàng, Enter trên lá. Bấm tên nhóm (hoặc Enter) chỉ mở / đóng nhánh, vì
    chọn luôn thì popup đóng và không duyệt xuống được. Khi chọn: radio được chọn, popup đóng, focus về trigger, phát `at:change`
    với `value` là chuỗi.
  - Ô tìm lọc cây như hiện nay; nút cha của kết quả vẫn hiện (để thấy đường dẫn) và chọn được.
- Không có nút xoá lựa chọn. Trường không bắt buộc (bộ lọc "Mọi thư mục") thì server đặt một nút đầu cây value `""`.
- Tree (behavior): `.at-tree__check` là radio thì không cuộn lên, không khoá hậu duệ; hàng của nút chọn có
  `aria-selected="true"` (cây chọn một, không `aria-checked`).
- Trigger: `aria-haspopup="tree"` như hiện nay; tên = nhãn field + giá trị đang chọn (dòng ẩn như bản nhiều giá trị).
- React: `TreeSelect` prop `single?: boolean`; khi `single`, `value` / `defaultValue` là `string`,
  `onValueChange(value: string)`.
- Meta tree-select: `use` thêm "Chọn một thư mục ở bất kỳ cấp nào (thư mục media lồng nhiều cấp)"; meta cascader
  `avoid` thêm "Cần chọn cả nút giữa (dùng tree select chọn một)". Ví dụ mới `tree-select/examples/single.html`
  "Single node".
- Checker AT-ARIA-01: radio trong tree select chọn một cần `name` và `value`, cùng một `name` trong một cây.
- Test: không JS gửi đúng một giá trị; chọn nút giữa; trigger hiện đường dẫn; Esc đóng không đổi giá trị; readonly và
  disabled như bản nhiều giá trị.

## Bổ sung sau khi rà PR 2 (1.20.0, duyệt 2026-12-22)

- **Bảng ẩn cột đầu hoặc cuối:** góc bo theo ô *hiện* đầu và cuối, ở header, dòng cuối và dòng tổng.
- **`lang` viết hoa:** `VI`, `VI-VN` là tiếng Việt trong mọi behavior (`lang` không phân biệt hoa thường trong HTML); một hàm dùng
  chung cho cả gói. Mã khác bắt đầu bằng "vi" (`vic`) không phải tiếng Việt.
- **Preset dạng ô không nhảy chiều cao khi bấm:** dấu tích ở góc trên phải và luôn có chỗ sẵn; dòng phụ dùng hết chiều rộng.

## Để lại cho người làm

- Chi tiết cách rút gọn đường dẫn trên trigger (95) khi quá dài: theo `at-text` cắt chữ có sẵn.
- Tên ví dụ, câu chữ tiếng Việt trong ví dụ, và vị trí test theo cách repo đang làm.

## Gửi lại cho pilot

Sau khi phát hành, ghi vào phần trả lời cho file góp ý:
- 93, 97, 100: xoá các rule tương ứng trong `theme.css`.
- 98: đổi bong bóng tự viết sang `at-chat__launcher`, rồi xoá rule nâng bong bóng và `padding-block-end` của
  `at-shell__main`.
- 94: cây chọn vị trí dùng `data-at-tree-check="node"`, server bỏ hậu duệ của nút đã chọn khi không có JS.
- 95: chọn thư mục media dùng Tree select chọn một; bộ lọc thêm nút "Mọi thư mục" value `""`.
