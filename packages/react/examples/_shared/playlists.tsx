const items = [
  ["Khuyến mãi Tết", "12 video · 08:30"],
  ["Thông báo nội bộ", "4 video · 02:10"],
  ["Quảng cáo đối tác", "9 video · 05:45"],
];

export function PlaylistList({ long }: { long?: boolean }) {
  const rows = long ? [["Khuyến mãi Tết Nguyên Đán 2027 cho chuỗi Vincom Bà Triệu, Royal City và Aeon Mall Long Biên", "24 video · 18:30"]] : items;
  return (
    <ul className="at-list" aria-label="Playlist">
      {rows.map(([title, meta]) => (
        <li className="at-list__item" key={title}>
          <div className="at-list__body">
            <span className="at-list__title">{title}</span>
            <span className="at-list__meta">{meta}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PlaylistDetail() {
  return (
    <>
      <h2 className="at-text at-text--lg">Khuyến mãi Tết</h2>
      <p className="at-text at-text--dimmed">12 video · phát lặp từ 08:00 đến 22:00 tại 18 màn hình.</p>
    </>
  );
}
