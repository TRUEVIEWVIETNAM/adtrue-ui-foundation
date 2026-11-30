import { ConversationItem, ConversationList } from "@adtrue/react";

export default function Example() {
  return (
    <ConversationList>
      <ConversationItem href="#" title="Màn hình offline ở Hà Nội" time="09:12" current />
      <ConversationItem href="#" title="Báo cáo lượt phát tuần 47" time="Hôm qua" />
      <ConversationItem href="#" title="Tạo lịch phát Tết" time="28/11" />
    </ConversationList>
  );
}
