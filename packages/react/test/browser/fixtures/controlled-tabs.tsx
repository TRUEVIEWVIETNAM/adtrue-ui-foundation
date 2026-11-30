import { useState } from "react";
import { Tab, TabList, TabPanel, Tabs } from "@adtrue/react";

declare global {
  interface Window { __tabs: string[]; __setTab: (v: string) => void }
}

/** Parent owns the value; it only accepts "t-0" and "t-2" (rejects "t-1"). */
export default function Fixture() {
  const [value, setValue] = useState("t-0");
  window.__tabs ??= [];
  window.__setTab = setValue;
  return (
    <Tabs value={value} onValueChange={(v) => { window.__tabs.push(v); if (v !== "t-1") setValue(v); }}>
      <TabList aria-label="Tabs">
        <Tab value="t-0" href="?tab=0">A</Tab>
        <Tab value="t-1" href="?tab=1">B</Tab>
        <Tab value="t-2" href="?tab=2">C</Tab>
      </TabList>
      <TabPanel value="t-0" aria-label="A"><p>A</p></TabPanel>
      <TabPanel value="t-1" aria-label="B"><p>B</p></TabPanel>
      <TabPanel value="t-2" aria-label="C"><p>C</p></TabPanel>
    </Tabs>
  );
}
