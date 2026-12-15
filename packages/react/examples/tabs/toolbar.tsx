import { Button, Stack, Tabs } from "@adtrue/react";

export default function Example() {
  // Section tabs of one item beside an action; a range (7 / 14 / 30 ngày) is a segmented control, not tabs.
  return (
    <Stack direction="row" wrap justify="between" align="end">
      <Tabs flush>
        <nav className="at-tabs__list" aria-label="Màn hình LED 01">
          <a className="at-tabs__tab" href="?tab=overview" aria-current="page">Tổng quan</a>
          <a className="at-tabs__tab" href="?tab=schedule">Lịch phát</a>
          <a className="at-tabs__tab" href="?tab=log">Nhật ký</a>
        </nav>
      </Tabs>
      <Button asChild><a href="?export=1">Xuất báo cáo</a></Button>
    </Stack>
  );
}
