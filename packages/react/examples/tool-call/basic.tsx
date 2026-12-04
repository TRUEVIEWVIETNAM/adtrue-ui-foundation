import { ToolCall, ToolCallGroup } from "@adtrue/react";

export default function Example() {
  return (
    <ToolCallGroup aria-label="Các bước">
      <ToolCall status="done" title="Tìm màn hình" name="list_screens" time="0,4 giây" io={'{"region": "Hà Nội", "status": "offline"}'} />
      <ToolCall status="done" name="playback_stats" time="1,2 giây" io={'{"days": 7, "total": 8420}'} />
    </ToolCallGroup>
  );
}
