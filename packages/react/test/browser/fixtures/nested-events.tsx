import { useState } from "react";
import { Dialog, DropdownMenu, MenuItem, Tabs, TabList, Tab, TabPanel, Combobox } from "@adtrue/react";

declare global {
  interface Window { __dlg: boolean[]; __tabsNested: string[] }
}

/** A controlled dialog containing a menu, and controlled tabs containing a combobox: inner events must not reach outer handlers. */
export default function Fixture() {
  const [open, setOpen] = useState(true);
  window.__dlg ??= [];
  window.__tabsNested ??= [];
  return (
    <Dialog id="nd" title="Dialog" open={open} onOpenChange={(o) => { window.__dlg.push(o); setOpen(o); }}>
      <DropdownMenu label="Thao tác">
        <MenuItem>Sửa</MenuItem>
      </DropdownMenu>
      <Tabs value="n-0" onValueChange={(v) => window.__tabsNested.push(v)}>
        <TabList aria-label="Tabs">
          <Tab value="n-0" href="?t=0">A</Tab>
          <Tab value="n-1" href="?t=1">B</Tab>
        </TabList>
        <TabPanel value="n-0" aria-label="A"><Combobox id="nc" aria-label="Màn hình" options={["Alpha", "Beta"]} /></TabPanel>
        <TabPanel value="n-1" aria-label="B"><p>B</p></TabPanel>
      </Tabs>
    </Dialog>
  );
}
