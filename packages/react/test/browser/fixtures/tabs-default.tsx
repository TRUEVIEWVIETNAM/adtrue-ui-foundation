import { Tab, TabList, TabPanel, Tabs } from "@adtrue/react";

export default function Fixture() {
  return (
    <Tabs defaultValue="d-1">
      <TabList aria-label="Tabs">
        <Tab value="d-0" href="?t=0">A</Tab>
        <Tab value="d-1" href="?t=1">B</Tab>
      </TabList>
      <TabPanel value="d-0" aria-label="A"><p>A</p></TabPanel>
      <TabPanel value="d-1" aria-label="B"><p>B</p></TabPanel>
    </Tabs>
  );
}
