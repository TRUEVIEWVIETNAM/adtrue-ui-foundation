import { QuickFilter, QuickFilterItem, Stack } from "@adtrue/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <QuickFilter label="Trạng thái màn hình" as="group">
        <QuickFilterItem value="all" pressed count={43}>Tất cả</QuickFilterItem>
        <QuickFilterItem value="online" count={41}>Online</QuickFilterItem>
        <QuickFilterItem value="offline" count={2} tone="danger">Offline</QuickFilterItem>
        <QuickFilterItem value="maintenance" count={0} empty>Bảo trì</QuickFilterItem>
      </QuickFilter>
      <QuickFilter label="Loại sự cố" as="group" size="sm">
        <QuickFilterItem value="">Tất cả</QuickFilterItem>
        <QuickFilterItem value="offline" pressed count={20} tone="danger">Mất kết nối</QuickFilterItem>
        <QuickFilterItem value="hang" count={2} tone="warning">App treo</QuickFilterItem>
        <QuickFilterItem value="power" count={0} disabled>Mất điện</QuickFilterItem>
      </QuickFilter>
    </Stack>
  );
}
