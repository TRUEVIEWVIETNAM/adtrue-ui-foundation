import { MenuItem, QuickFilter, QuickFilterItem, QuickFilterMore } from "@adtrue/react";

export default function Example() {
  return (
    <QuickFilter label="Loại sự cố">
      <QuickFilterItem href="?kind=" count={28}>Tất cả</QuickFilterItem>
      <QuickFilterItem href="?kind=offline" count={20} countLabel="sự cố" tone="danger">Mất kết nối</QuickFilterItem>
      <QuickFilterItem href="?kind=hang" count={2} countLabel="sự cố" tone="warning">App treo</QuickFilterItem>
      <QuickFilterMore label="Thêm" menuLabel="Loại sự cố khác" count={4}>
        <MenuItem href="?kind=playback" aria-current="page">Lỗi phát (3)</MenuItem>
        <MenuItem href="?kind=storage">Hết dung lượng (1)</MenuItem>
        <MenuItem href="?kind=flapping">Mạng chập chờn (0)</MenuItem>
        <MenuItem href="?kind=clock">Sai giờ (0)</MenuItem>
      </QuickFilterMore>
    </QuickFilter>
  );
}
