import type { CSSProperties } from "react";
import { Schedule, ScheduleBlock, ScheduleLane } from "@adtrue/react";

export default function Example() {
  return (
    <Schedule ticks={1} label="Trạng thái khối lịch">
      <ScheduleLane label="Đã duyệt" labelId="ss-1">
        <ScheduleBlock start={480} end={720} series={1}>Khuyến mãi Tết</ScheduleBlock>
      </ScheduleLane>
      <ScheduleLane label="Chờ duyệt" labelId="ss-2">
        <ScheduleBlock start={540} end={780} series={2} variant="pending">Ra mắt sản phẩm</ScheduleBlock>
      </ScheduleLane>
      <ScheduleLane label="Mặc định" labelId="ss-3">
        <ScheduleBlock start={0} end={1440} series={5} variant="default">Nội dung mặc định của màn hình</ScheduleBlock>
      </ScheduleLane>
      <ScheduleLane label="Khoảng trống" labelId="ss-4">
        <ScheduleBlock start={360} end={480} variant="gap">Chưa có lịch</ScheduleBlock>
        <ScheduleBlock start={480} end={960} series={3}>Thông báo nội bộ</ScheduleBlock>
      </ScheduleLane>
      <ScheduleLane label="Màu người dùng chọn" labelId="ss-5">
        <ScheduleBlock start={600} end={900} style={{ "--at-schedule-block": "var(--at-color-category-5)", "--at-schedule-block-on": "var(--at-color-category-on)" } as CSSProperties}>Lịch khách hàng Aeon</ScheduleBlock>
      </ScheduleLane>
    </Schedule>
  );
}
