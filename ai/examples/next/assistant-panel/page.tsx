import { AppShellPanel } from "@adtrue/react";
import { AssistantChat } from "../_ui/assistant";
import { DashboardContent } from "../_ui/dashboard";
import { DemoShell } from "../_ui/shell";

export const metadata = { title: "Tổng quan (panel trợ lý) · AdTRUE" };

export default function Page() {
  return (
    <DemoShell
      current="dashboard"
      panel={
        <AppShellPanel id="as-panel" aria-labelledby="ap-t">
          <AssistantChat n="ap" panel />
        </AppShellPanel>
      }
    >
      <DashboardContent />
    </DemoShell>
  );
}
