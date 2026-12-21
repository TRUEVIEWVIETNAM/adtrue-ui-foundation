import { EventCalendar, Stack, type CalendarEvent } from "@adtrue/react";

const busy: CalendarEvent[] = ["Khai trương cửa hàng", "Tuần lễ thời trang", "Ưu đãi ngân hàng", "Hội chợ ẩm thực", "Lịch chiếu cuối tuần", "Quảng cáo đối tác", "Thông báo an toàn"].map((title, i) => ({
  id: `m${i}`,
  title,
  start: "2027-03-10",
  href: `#m${i}`,
  color: ((i % 8) + 1) as CalendarEvent["color"],
}));

export default function Example() {
  return (
    <Stack>
      <EventCalendar month="2027-02" events={[]} titleId="ec-empty" />
      <EventCalendar month="2027-03" today="2027-03-10" events={busy} titleId="ec-busy" />
    </Stack>
  );
}
