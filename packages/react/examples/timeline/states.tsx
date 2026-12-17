import { EmptyState, Prose, Skeleton, SkeletonGroup, Timeline, TimelineItem, TimelineTime, TimelineTitle } from "@adtrue/react";
import { LoadError } from "../_shared/data-states";

export default function Example() {
  return (
    <>
    <Timeline>
      <TimelineItem status="success"><TimelineTitle data-at-longtext="">Bắt đầu phát playlist</TimelineTitle><TimelineTime dateTime="2026-11-30T08:30">08:30</TimelineTime></TimelineItem>
      <TimelineItem status="danger"><TimelineTitle>Mất kết nối</TimelineTitle><TimelineTime dateTime="2026-11-30T09:10">09:10</TimelineTime></TimelineItem>
      <TimelineItem><TimelineTitle>Kết nối lại</TimelineTitle><TimelineTime dateTime="2026-11-30T09:15">09:15</TimelineTime></TimelineItem>
    </Timeline>
    <Prose><h3>Rỗng</h3></Prose>
    <EmptyState title="Chưa có hoạt động" description="Hoạt động của màn hình sẽ hiện ở đây." />
    <Prose><h3>Đang tải</h3></Prose>
    <SkeletonGroup label="Đang tải hoạt động"><Skeleton variant="text" /><Skeleton variant="text" /><Skeleton variant="text" /><Skeleton variant="text" /></SkeletonGroup>
    <Prose><h3>Lỗi tải</h3></Prose>
    <LoadError title="Không tải được lịch sử hoạt động">Kiểm tra kết nối rồi thử lại.</LoadError>
    </>
  );
}
