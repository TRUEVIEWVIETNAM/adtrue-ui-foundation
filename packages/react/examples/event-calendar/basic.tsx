import { EventCalendar, type CalendarEvent } from "@adtrue/react";

const events: CalendarEvent[] = [
  { id: "tet", title: "Khuyến mãi Tết 2027", start: "2026-12-28", end: "2027-01-03", href: "#tet", color: 1 },
  { id: "menu", title: "Menu mùa đông", start: "2027-01-05", end: "2027-01-07", href: "#menu", color: 3 },
  { id: "film", title: "Lịch chiếu tháng 1", start: "2027-01-11", href: "#film", color: 2 },
  { id: "sale", title: "Giảm giá cuối tuần", start: "2027-01-15", end: "2027-01-17", href: "#sale", color: 6 },
  { id: "open", title: "Giờ mở cửa mới", start: "2027-01-15", href: "#open", color: 4 },
  { id: "lift", title: "Bảo trì thang máy", start: "2027-01-15", href: "#lift", color: 8 },
  { id: "member", title: "Ưu đãi thành viên", start: "2027-01-15", href: "#member", color: 7 },
  { id: "coffee", title: "Ra mắt cà phê mới", start: "2027-01-15", href: "#coffee", color: 5 },
  { id: "week-coffee", title: "Tuần lễ cà phê", start: "2027-01-20", end: "2027-01-21", href: "#week-coffee", color: 5 },
  { id: "member-day", title: "Ngày hội thành viên", start: "2027-01-23", href: "#member-day", color: 7 },
  { id: "tet-eve", title: "Đếm ngược Tết", start: "2027-01-25", end: "2027-01-31", href: "#tet-eve", color: 1 },
];

export default function Example() {
  return <EventCalendar month="2027-01" today="2027-01-15" events={events} titleId="ec-basic" />;
}
