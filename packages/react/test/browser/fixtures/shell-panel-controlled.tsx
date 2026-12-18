import { AppShell, AppShellMain, AppShellPanel, AppShellTopbar, Topbar, TopbarPanelToggle } from "@adtrue/react";

declare global {
  interface Window { __open: boolean[] }
}

export default function Fixture() {
  window.__open ??= [];
  return (
    <AppShell>
      <AppShellTopbar>
        <Topbar><TopbarPanelToggle panel="pc-panel" label="Trợ lý" icon="robot" /></Topbar>
      </AppShellTopbar>
      <AppShellMain>Nội dung</AppShellMain>
      <AppShellPanel id="pc-panel" title="Trợ lý" open={false} onOpenChange={(o) => window.__open.push(o)}>Chat</AppShellPanel>
    </AppShell>
  );
}
