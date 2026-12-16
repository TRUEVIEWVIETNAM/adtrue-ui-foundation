import { Tab, TabList, TabPanel, Tabs } from "@adtrue/react";

export default function Example() {
  return (
    <Tabs defaultValue="tb2-0">
      <TabList aria-label="Chi tiết màn hình">
        <Tab value="tb2-0" href="?tab=0">Một</Tab>
        <Tab value="tb2-1" href="?tab=1">Hai</Tab>
        <a className="at-tabs__tab" role="link" aria-disabled="true">Ba (sắp có)</a>
      </TabList>
      <TabPanel value="tb2-0" aria-label="Một"><p>Nội dung tab Một.</p></TabPanel>
      <TabPanel value="tb2-1" aria-label="Hai"><p>Nội dung tab Hai.</p></TabPanel>
    </Tabs>
  );
}
