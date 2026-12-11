import { Schedule, ScheduleBlock, ScheduleLane } from "@adtrue/react";

export default function Example() {
  return (
    <Schedule ticks={3} label="Lịch phát hôm nay">
      <ScheduleLane label="Màn hình LED khổ lớn tại sảnh chính trung tâm thương mại Vincom Bà Triệu" labelId="sl-1">
        <ScheduleBlock start={480} end={540} series={1}><span data-at-longtext="">Chương trình khuyến mãi dịp Tết Nguyên Đán 2027 dành cho toàn bộ hệ thống</span></ScheduleBlock>
      </ScheduleLane>
    </Schedule>
  );
}
