import { DragHandle } from "@adtrue/react";

const row = (name: string, time: string, attrs: Record<string, string> = {}) => (
  <tr {...attrs}>
    <td data-label="Kéo"><DragHandle label={`Kéo để đổi thứ tự: ${name}`} /></td>
    <td data-label="Nội dung">{name}</td>
    <td data-label="Thời lượng">{time}</td>
  </tr>
);

export default function Example() {
  return (
    <div className="at-stack">
      <div className="at-table-wrap">
        <table className="at-table">
          <caption className="at-sr-only">Thứ tự phát</caption>
          <thead><tr><th scope="col"><span className="at-sr-only">Kéo</span></th><th scope="col">Nội dung</th><th scope="col">Thời lượng</th></tr></thead>
          <tbody>
            {row("Khuyến mãi Tết", "00:15", { "data-dragging": "" })}
            {row("Thông báo nội bộ", "00:30", { "data-drop-target": "", "data-drop": "before" })}
            {row("Giới thiệu sản phẩm", "01:00")}
          </tbody>
        </table>
      </div>
      <ul className="at-list" aria-label="Playlist">
        <li className="at-list__item" data-dragging=""><DragHandle label="Kéo để đổi thứ tự: Sáng" /><div className="at-list__body"><span className="at-list__title">Sáng</span></div></li>
        <li className="at-list__item" data-drop-target="" data-drop="after"><DragHandle label="Kéo để đổi thứ tự: Trưa" /><div className="at-list__body"><span className="at-list__title">Trưa</span></div></li>
      </ul>
      <ul className="at-tree" aria-label="Thư mục">
        <li className="at-tree__item" data-drop-target="" data-drop="inside"><details className="at-tree__group" open><summary className="at-tree__label">Chiến dịch Tết</summary>
          <ul className="at-tree__children"><li className="at-tree__item"><span className="at-tree__leaf"><DragHandle label="Kéo để chuyển: Banner 1" />Banner 1</span></li></ul></details></li>
      </ul>
    </div>
  );
}
