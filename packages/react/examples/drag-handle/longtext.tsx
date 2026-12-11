import { DragHandle } from "@adtrue/react";

const title = "Chương trình khuyến mãi dịp Tết Nguyên Đán 2027 dành cho toàn bộ hệ thống siêu thị khu vực phía Bắc";

export default function Example() {
  return (
    <ul className="at-list" aria-label="Thứ tự phát">
      <li className="at-list__item"><DragHandle label={`Kéo để đổi thứ tự: ${title}`} /><div className="at-list__body"><span className="at-list__title" data-at-longtext="">{title}</span></div></li>
    </ul>
  );
}
