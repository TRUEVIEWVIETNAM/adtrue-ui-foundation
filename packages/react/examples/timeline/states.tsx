import { Timeline, TimelineItem, TimelineTime, TimelineTitle } from "@adtrue/react";

export default function Example() {
  return (
    <Timeline>
      <TimelineItem status="success"><TimelineTitle data-at-longtext="">Bắt đầu phát playlist</TimelineTitle><TimelineTime dateTime="2026-11-30T08:30">08:30</TimelineTime></TimelineItem>
      <TimelineItem status="danger"><TimelineTitle>Mất kết nối</TimelineTitle><TimelineTime dateTime="2026-11-30T09:10">09:10</TimelineTime></TimelineItem>
      <TimelineItem><TimelineTitle>Kết nối lại</TimelineTitle><TimelineTime dateTime="2026-11-30T09:15">09:15</TimelineTime></TimelineItem>
    </Timeline>
  );
}
