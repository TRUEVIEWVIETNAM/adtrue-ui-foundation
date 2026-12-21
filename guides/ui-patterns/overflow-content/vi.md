## Mục đích

Màn hình AdTRUE đầy chữ không vừa chỗ: tên chiến dịch có ba trung tâm thương mại trong đó, stream key, ghi chú của quản lý toà nhà. Trang này quyết định, với từng loại chữ, là cắt, xuống dòng, kẹp dòng, mở rộng khi cần hay dồn vào menu, để cùng một loại chữ thì xử lý giống nhau ở mọi màn.

## Cấu tạo

| Chữ | Cách xử lý | Component |
|---|---|---|
| Tên chiến dịch, màn hình, playlist trong bảng hoặc danh sách | Cắt một dòng bằng "…"; tên đủ nằm trong `title` | [Text](/components/text/) `at-text--truncate` kèm `data-at-text` |
| Số liệu, ID, mã, stream key | Không bao giờ cắt. Chữ đơn cách; mã dài có nút chép | [Text](/components/text/) `at-text--mono` + `at-text__copy` |
| Mô tả, ghi chú | Kẹp 2 dòng | [Text](/components/text/) `at-text--clamp` |
| Nội dung dài có thể cần đọc đủ (điều khoản, nhật ký) | Xem trước ngắn, "Xem thêm" mở ra | [Spoiler](/components/spoiler/) |
| Hành động trên dòng bảng, từ cái thứ ba | Dồn vào menu "…" | [Dropdown menu](/components/dropdown-menu/) |
| Nhãn nút | Không cắt: viết nhãn ngắn hơn | [Button](/components/button/) |
| Tiêu đề, nhãn ô nhập, câu lỗi | Xuống dòng | — |

### Cách chọn

| Nếu chữ… | Thì |
|---|---|
| được đọc để so sánh hoặc chép (số, mã) | hiện đủ; cho cột rộng ra hoặc xuống dòng |
| dùng để nhận ra một dòng, và dòng đó mở được trang chi tiết | cắt một dòng; trang chi tiết hiện đủ |
| giải thích, và vài dòng đầu đã đủ ý | kẹp 2 dòng |
| phải đọc được đủ ngay trên trang này | xuống dòng, hoặc spoiler khi dài hơn khoảng 6 dòng |
| là một hành động | giữ nhãn ngắn; dồn hành động hiếm dùng vào menu |

## Quy tắc

- **Không bao giờ cắt số liệu, ID, mã hay stream key.** "LED-HN-00…" có thể là LED-HN-001 hay LED-HN-009; người dùng so sánh và chép những thứ này.
- **Mã dài dùng `at-text--mono` kèm nút chép.** Chữ đơn cách giúp phân biệt ký tự giống nhau (0/O, 1/l), và chép thì hơn gõ lại 32 ký tự.
- **Tên trong bảng cắt một dòng và vẫn xem được tên đủ.** `data-at-text` đặt `title` khi chữ bị cắt; trang chi tiết luôn hiện đủ. Đặt bề rộng cột bằng `--at-text-max`.
- **Mô tả kẹp 2 dòng.** Hai dòng đầu đã đủ ý; trang chi tiết hoặc spoiler hiện phần còn lại.
- **Không bao giờ cắt nhãn nút.** Viết nhãn ngắn hơn ("Xuất" thay cho "Xuất báo cáo dạng PDF") hoặc dồn hành động vào menu.
- **Mỗi dòng bảng hiện tối đa 2 hành động; phần còn lại vào menu "…".** Hành động hay dùng vẫn chỉ cách một cú bấm, và dòng giữ nguyên chiều cao.
- **Component nào chứa chữ cũng có ví dụ chữ dài.** Đó là state `overflow` trên trang [States](/foundations/states/).
- **Trang dài hơn ba màn hình có [Back to top](/components/back-to-top/).** Nút hiện khi đã cuộn quá hai màn hình và đưa focus về tiêu đề đầu trang; không dùng trên trang ngắn, trong dialog, drawer hay vùng cuộn riêng.

## Nên và không nên

Tên chịu nhường chỗ; mã, số liệu và hai hành động chính giữ nguyên.

<!-- example: table-row -->

<!-- example: code-copy -->

<!-- example: description-clamp -->

<!-- example: truncated-id -->

<!-- example: too-many-actions -->

## Trợ năng

- Chữ bị cắt vẫn nằm đủ trong DOM, nên trình đọc màn hình đọc cả tên; `title` dành cho người dùng chuột, không bao giờ là đường duy nhất tới chữ đủ.
- Nút mở menu "…" có tên theo dòng ("Thao tác khác: Tết Nguyên Đán 2027"), không chỉ là "…".
- Nút chép có `aria-label` nói nó chép gì, và chỉ hiện khi JavaScript chạy (`data-at-js-only`).
- Chữ bị kẹp vẫn đủ nội dung cho trình đọc màn hình; nếu phần còn lại quan trọng, cho mọi người cách xem (spoiler hoặc trang chi tiết).

## Mở rộng

- **Chữ đổi bề rộng theo màn hình** (thanh bên thu gọn): giữ `data-at-text`, nó tự kiểm lại khi đổi kích thước.
- **Danh sách tag không vừa chỗ:** hiện vài tag đầu và một badge "+3" mở phần còn lại trong [Popover](/components/popover/).
- **Một loại chữ mới:** dựa vào bảng Cách chọn để xem người dùng so sánh nó, nhận ra dòng bằng nó, hay đọc nó; thêm một dòng vào Cấu tạo.
