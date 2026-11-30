import { Tab, TabList, TabPanel, Tabs } from "@adtrue/react";

export default function Example() {
  return (
    <Tabs defaultValue="tb3-0">
      <TabList aria-label="Chi tiết màn hình">
        <Tab value="tb3-0" href="?tab=0"><span data-at-longtext="">Thông tin chung</span></Tab>
        <Tab value="tb3-1" href="?tab=1">Lịch phát trong tuần</Tab>
        <Tab value="tb3-2" href="?tab=2">Nhật ký kết nối</Tab>
        <Tab value="tb3-3" href="?tab=3">Cấu hình nâng cao</Tab>
      </TabList>
      <TabPanel value="tb3-0" aria-label="Thông tin chung"><p>Nội dung tab Thông tin chung.</p></TabPanel>
      <TabPanel value="tb3-1" aria-label="Lịch phát trong tuần"><p>Nội dung tab Lịch phát trong tuần.</p></TabPanel>
      <TabPanel value="tb3-2" aria-label="Nhật ký kết nối"><p>Nội dung tab Nhật ký kết nối.</p></TabPanel>
      <TabPanel value="tb3-3" aria-label="Cấu hình nâng cao"><p>Nội dung tab Cấu hình nâng cao.</p></TabPanel>
    </Tabs>
  );
}
