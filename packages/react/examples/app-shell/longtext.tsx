import { AppShell, AppShellMain, AppShellSidebar, AppShellTopbar } from "@adtrue/react";
import { DemoPageHeader, DemoSidebar, DemoTopbar } from "../_shared/layout";

export default function Example() {
  return (
    <AppShell>
      <AppShellSidebar><DemoSidebar /></AppShellSidebar>
      <AppShellTopbar><DemoTopbar /></AppShellTopbar>
      <AppShellMain id="content3"><DemoPageHeader /></AppShellMain>
    </AppShell>
  );
}
