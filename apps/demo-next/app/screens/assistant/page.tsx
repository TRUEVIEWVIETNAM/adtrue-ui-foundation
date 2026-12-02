import { ConversationItem, ConversationList, Drawer } from "@adtrue/react";
import { AssistantChat } from "../_ui/assistant";
import { DemoShell, Header } from "../_ui/shell";

export const metadata = { title: "Trợ lý AI · AdTRUE" };

export default function Page() {
  return (
    <DemoShell
      current="assistant"
      fit
      after={
        <Drawer id="as-history" title="Lịch sử hội thoại" closeLabel="Đóng">
          <ConversationList>
            <ConversationItem href="assistant" title="Màn hình offline ở Hà Nội" time="09:12" current />
            <ConversationItem href="assistant" title="Báo cáo lượt phát tuần 47" time="Hôm qua" />
          </ConversationList>
        </Drawer>
      }
    >
      <Header title="Trợ lý AI" description="Hỏi về màn hình, lịch phát và báo cáo của công ty." />
      <AssistantChat n="as" />
    </DemoShell>
  );
}
