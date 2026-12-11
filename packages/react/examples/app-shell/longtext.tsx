import { AppShell, AppShellMain, AppShellSidebar, AppShellTopbar } from "@adtrue/react";
import { DemoPageHeader, DemoSidebar, DemoTopbar } from "../_shared/layout";

export default function Example() {
  return (
    <AppShell mainId="content3">
      <AppShellSidebar><DemoSidebar /></AppShellSidebar>
      <AppShellTopbar><DemoTopbar /></AppShellTopbar>
      <AppShellMain><DemoPageHeader /></AppShellMain>
    </AppShell>
  );
}
