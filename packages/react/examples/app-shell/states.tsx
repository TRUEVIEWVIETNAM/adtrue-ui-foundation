import { AppShell, AppShellMain, AppShellSidebar, AppShellTopbar } from "@adtrue/react";
import { DemoPageHeader, DemoSidebar, DemoTopbar } from "../_shared/layout";

export default function Example() {
  return (
    <AppShell defaultOpen>
      <AppShellSidebar><DemoSidebar /></AppShellSidebar>
      <AppShellTopbar><DemoTopbar /></AppShellTopbar>
      <AppShellMain id="content2"><p>Drawer đang mở (trên điện thoại).</p></AppShellMain>
    </AppShell>
  );
}
