import { ChatLauncher, Drawer } from "@adtrue/react";
import { AssistantChat } from "../_ui/assistant";
import { DashboardContent } from "../_ui/dashboard";
import { DemoShell } from "../_ui/shell";

export const metadata = { title: "Tổng quan (panel trợ lý) · AdTRUE" };

export default function Page() {
  return (
    <DemoShell
      current="dashboard"
      after={
        <>
          <ChatLauncher label="Mở trợ lý AI" target="as-panel" />
          <Drawer id="as-panel" aria-labelledby="ap-t">
            <AssistantChat n="ap" panel />
          </Drawer>
        </>
      }
    >
      <DashboardContent />
    </DemoShell>
  );
}
