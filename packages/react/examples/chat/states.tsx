import { Chat, ChatFoot, ChatLauncher, ChatLog, ChatNote, Composer, Feedback, IconButton, Message, Proposal, Prose, Stack, ToolCall, ToolCallGroup } from "@adtrue/react";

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
    <Stack gap={4}>
      <Chat title="Trợ lý AI (đang trả lời)" titleId="ch-2-t" tools={tools}>
        <ChatLog>
          {question}
          <Message role="assistant" author="Trợ lý" time="09:13" dateTime="2026-11-30T09:13" actions={<Feedback />}>
            {steps}
            {answer}
            <Proposal titleId="ch-pr-2" title="Khởi động lại Vincom Bà Triệu · LED 01" reason="Màn hình offline 3 giờ; lần khởi động lại gần nhất đã khắc phục lỗi tương tự." scope="Ảnh hưởng: 1 màn hình" />
          </Message>
          <Message role="assistant" author="Trợ lý" time="09:13" dateTime="2026-11-30T09:13" streaming><p>Đang kiểm tra lịch sử kết nối của LED 01</p></Message>
        </ChatLog>
        <ChatFoot>
          <Composer id="cp-ch2" label="Câu hỏi cho trợ lý" commands={commands} running />
          <ChatNote>Trợ lý có thể sai. Kiểm tra trước khi duyệt thay đổi.</ChatNote>
        </ChatFoot>
      </Chat>
      <ChatLauncher label="Mở trợ lý AI" />
    </Stack>
  );
}
