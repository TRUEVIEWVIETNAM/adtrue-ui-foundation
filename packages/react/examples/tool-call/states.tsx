import { ToolCall, ToolCallGroup } from "@adtrue/react";

export default function Example() {
  return (
    <ToolCallGroup aria-label="Các bước">
      <ToolCall status="done" name="list_screens" time="0,4 giây" io={'{"region": "Hà Nội", "status": "offline"}'} />
      <ToolCall status="running" name="export_report" time="…" io={'{"region": "Hà Nội", "status": "offline"}'} />
      <ToolCall status="error" name="send_command" time="2,0 giây" io={"Màn hình không phản hồi sau 2 giây."} />
    </ToolCallGroup>
  );
}
