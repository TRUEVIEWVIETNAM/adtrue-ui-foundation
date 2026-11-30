import { Tab, TabList, TabPanel, Tabs } from "@adtrue/react";

export default function Example() {
  return (
    <Tabs defaultValue="tb1-0">
      <TabList aria-label="Chi tiết màn hình">
        <Tab value="tb1-0" href="?tab=0">Thông tin</Tab>
        <Tab value="tb1-1" href="?tab=1">Lịch phát</Tab>
        <Tab value="tb1-2" href="?tab=2">Nhật ký</Tab>
      </TabList>
      <TabPanel value="tb1-0" aria-label="Thông tin"><p>Nội dung tab Thông tin.</p></TabPanel>
      <TabPanel value="tb1-1" aria-label="Lịch phát"><p>Nội dung tab Lịch phát.</p></TabPanel>
      <TabPanel value="tb1-2" aria-label="Nhật ký"><p>Nội dung tab Nhật ký.</p></TabPanel>
    </Tabs>
  );
}
