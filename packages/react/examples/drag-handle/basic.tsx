import { DragHandle } from "@adtrue/react";

export default function Example() {
  return (
    <ul className="at-list" aria-label="Thứ tự phát">
      <li className="at-list__item"><DragHandle label="Kéo để đổi thứ tự: Khuyến mãi Tết" /><div className="at-list__body"><span className="at-list__title">Khuyến mãi Tết</span><span className="at-list__meta">00:15</span></div></li>
      <li className="at-list__item"><DragHandle label="Kéo để đổi thứ tự: Thông báo nội bộ" /><div className="at-list__body"><span className="at-list__title">Thông báo nội bộ</span><span className="at-list__meta">00:30</span></div></li>
    </ul>
  );
}
