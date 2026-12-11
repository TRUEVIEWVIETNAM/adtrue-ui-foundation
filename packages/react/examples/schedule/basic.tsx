import { Schedule, ScheduleBlock, ScheduleLane } from "@adtrue/react";

export default function Example() {
  return (
    <Schedule ticks={3} label="Lịch phát hôm nay">
      <ScheduleLane label="LED 01 · Vincom" labelId="sc-1">
        <ScheduleBlock start={480} end={720} series={1}>Khuyến mãi Tết</ScheduleBlock>
        <ScheduleBlock start={720} end={840} series={2}>Thông báo nội bộ</ScheduleBlock>
        <ScheduleBlock start={1080} end={1320} series={3}>Giờ vàng buổi tối</ScheduleBlock>
      </ScheduleLane>
      <ScheduleLane label="Kiosk 03 · Aeon" labelId="sc-2">
        <ScheduleBlock start={360} end={600} series={4}>Giới thiệu sản phẩm</ScheduleBlock>
        <ScheduleBlock start={840} end={1200} series={1}>Khuyến mãi Tết</ScheduleBlock>
      </ScheduleLane>
    </Schedule>
  );
}
