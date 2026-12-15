import { QuickFilter, QuickFilterItem } from "@adtrue/react";

export default function Example() {
  return (
    <QuickFilter label="Loại sự cố" scroll>
      <QuickFilterItem href="?kind=" count={28}>Tất cả</QuickFilterItem>
      <QuickFilterItem href="?kind=offline" icon="alert-triangle" count={20} countLabel="sự cố" tone="danger">Mất kết nối</QuickFilterItem>
      <QuickFilterItem href="?kind=hang" count={2} countLabel="sự cố" tone="warning">App treo</QuickFilterItem>
      <QuickFilterItem href="?kind=playback" count={3} countLabel="sự cố" tone="warning">Lỗi phát</QuickFilterItem>
      <QuickFilterItem href="?kind=storage" count={1} countLabel="sự cố" tone="warning">Hết dung lượng</QuickFilterItem>
      <QuickFilterItem href="?kind=flapping" current count={0} empty>Mạng chập chờn</QuickFilterItem>
      <QuickFilterItem href="?kind=off" count={0} empty>Màn hình tắt</QuickFilterItem>
      <QuickFilterItem href="?kind=clock" count={0} empty>Sai giờ</QuickFilterItem>
    </QuickFilter>
  );
}
