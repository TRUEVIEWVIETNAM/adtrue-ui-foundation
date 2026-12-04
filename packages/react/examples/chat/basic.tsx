import { Chat, ChatFoot, ChatLog, ChatNote, Composer, Feedback, FileCard, IconButton, Message, Prose, Suggestion, Suggestions, ToolCall, ToolCallGroup } from "@adtrue/react";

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
    <Chat title="Trợ lý AI" titleId="ch-1-t" tools={tools}>
      <ChatLog>
        {question}
        <Message role="assistant" author="Trợ lý" time="09:13" dateTime="2026-11-30T09:13" actions={<><IconButton size="sm" label="Chép câu trả lời" icon="copy" /><Feedback /></>}>
          {steps}
          {answer}
          <FileCard compact id="ch-fc-1" name="man-hinh-offline-ha-noi.xlsx" format="Excel" size="9 KB" icon="table" href="#" />
        </Message>
        <Suggestions aria-label="Gợi ý câu hỏi">
          <Suggestion>Khởi động lại LED 01</Suggestion>
          <Suggestion>Lượt phát hôm nay</Suggestion>
        </Suggestions>
      </ChatLog>
      <ChatFoot>
        <Composer id="cp-ch1" label="Câu hỏi cho trợ lý" commands={commands} />
        <ChatNote>Trợ lý có thể sai. Kiểm tra trước khi duyệt thay đổi.</ChatNote>
      </ChatFoot>
    </Chat>
  );
}
