import { Tab, TabList, TabPanel, Tabs } from "@adtrue/react";

export default function Example() {
  return (
    <Tabs variant="pills" defaultValue="tbp-0">
      <TabList aria-label="Khoảng thời gian">
        <Tab value="tbp-0" href="?range=day">Hôm nay</Tab>
        <Tab value="tbp-1" href="?range=week">Tuần này</Tab>
        <Tab value="tbp-2" href="?range=month">Tháng này và các tháng trước đó</Tab>
      </TabList>
      <TabPanel value="tbp-0" aria-label="Hôm nay"><p>Số liệu hôm nay.</p></TabPanel>
      <TabPanel value="tbp-1" aria-label="Tuần này"><p>Số liệu tuần này.</p></TabPanel>
      <TabPanel value="tbp-2" aria-label="Tháng này và các tháng trước đó"><p>Số liệu tháng.</p></TabPanel>
    </Tabs>
  );
}
