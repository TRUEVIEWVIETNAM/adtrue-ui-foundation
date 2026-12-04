import { Chat, ChatFoot, ChatLog, ChatNote, Composer, IconButton, Message, Prose, ToolCall, ToolCallGroup } from "@adtrue/react";

const commands = [
  { label: "/baocao", value: "/baocao ", hint: "Xuất báo cáo lượt phát" },
  { label: "/lichphat", value: "/lichphat ", hint: "Tạo lịch phát" },
  { label: "/manhinh", value: "/manhinh ", hint: "Tìm màn hình" },
];
const tools = (
  <>
    <IconButton size="sm" label="Hội thoại mới" icon="plus" />
    <IconButton size="sm" label="Lịch sử" icon="history" />
  </>
);
const steps = (
  <ToolCallGroup aria-label="Các bước">
    <ToolCall status="done" title="Tìm màn hình" name="list_screens" time="0,4 giây" io={'{"region": "Hà Nội", "status": "offline"}'} />
    <ToolCall status="done" title="Xuất báo cáo" name="export_report" time="1,1 giây" io={'{"format": "xlsx", "rows": 2}'} />
  </ToolCallGroup>
);
const answer = (
  <Prose>
    <p>Có <strong>2 màn hình offline</strong> ở Hà Nội:</p>
    <ul><li>Vincom Bà Triệu · LED 01 (3 giờ)</li><li>Royal City · LCD 04 (25 phút)</li></ul>
  </Prose>
);
const question = (
  <Message role="user" author="Bạn" time="09:12" dateTime="2026-11-30T09:12"><p>Màn hình nào ở Hà Nội đang offline? Xuất giúp tôi danh sách.</p></Message>
);

export default function Example() {
  return (
    <Chat title="Trợ lý AI · Vincom Bà Triệu tầng hầm khu B · Khuyến mãi cuối năm 2026" titleId="ch-3-t" titleProps={{ "data-at-longtext": "" } as object} tools={tools}>
      <ChatLog>
        <Message role="user" author="Bạn" time="09:12" dateTime="2026-11-30T09:12"><p data-at-longtext="">Liệt kê giúp tôi tất cả màn hình ở Trung tâm thương mại Vincom Bà Triệu tầng hầm khu B đang phát playlist Khuyến mãi cuối năm 2026</p></Message>
      </ChatLog>
      <ChatFoot>
        <Composer id="cp-ch3" label="Câu hỏi cho trợ lý" commands={commands} />
        <ChatNote>Trợ lý có thể sai. Kiểm tra trước khi duyệt thay đổi.</ChatNote>
      </ChatFoot>
    </Chat>
  );
}
