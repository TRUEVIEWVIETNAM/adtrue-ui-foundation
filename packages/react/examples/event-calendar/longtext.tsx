import { EventCalendar, type CalendarEvent } from "@adtrue/react";

const events: CalendarEvent[] = [
  { id: "a", title: "Chương trình khuyến mãi Tết Nguyên đán 2027 cho toàn bộ màn hình LED khu vực Hà Nội", start: "2027-01-04", end: "2027-01-06", href: "#a", color: 1 },
  { id: "b", title: "Lịch chiếu phim bom tấn tháng 1 tại tất cả trung tâm thương mại", start: "2027-01-05", href: "#b", color: 2 },
  { id: "c", title: "Thông báo bảo trì hệ thống thang máy khu B tầng hầm (đang phát)", start: "2027-01-20", href: "#c", color: 8 },
];

export default function Example() {
  return <EventCalendar month="2027-01" today="2027-01-15" events={events} titleId="ec-long" eventProps={() => ({ "data-at-longtext": "" })} />;
}
