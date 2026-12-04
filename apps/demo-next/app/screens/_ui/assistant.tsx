"use client";
import { useState, type ReactNode } from "react";
import {
  Chat, ChatFoot, ChatLog, ChatNote, Composer, Feedback, FileCard, IconButton, Message, Proposal, Prose, Suggestion, Suggestions, ToolCall, ToolCallGroup,
} from "@adtrue/react";

const COMMANDS = [
  { label: "/baocao", value: "/baocao ", hint: "Xuất báo cáo lượt phát" },
  { label: "/lichphat", value: "/lichphat ", hint: "Tạo lịch phát" },
  { label: "/manhinh", value: "/manhinh ", hint: "Tìm màn hình" },
];

interface Turn { id: number; role: "user" | "assistant"; text: string; streaming?: boolean }

/**
 * The demo conversation. Demo only: answers are fixed text after 600 ms, no model or network.
 * A real app sends the text to its assistant service and streams the answer into the last message.
 */
export function AssistantChat({ n, panel }: { n: string; panel?: boolean }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [running, setRunning] = useState(false);
  const fill = (text: string) => {
    const box = document.getElementById(`${n}-q`) as HTMLTextAreaElement | null;
    if (box) {
      box.value = text;
      box.focus();
    }
  };
  const ask = (text: string) => {
    const id = Date.now();
    setTurns((t) => [...t, { id, role: "user", text }, { id: id + 1, role: "assistant", text: "Đang tìm số liệu", streaming: true }]);
    setRunning(true);
    window.setTimeout(() => {
      setTurns((t) => t.map((x) => (x.id === id + 1 ? { ...x, text: "(Dữ liệu mẫu) Hôm nay có 8.420 lượt phát trên 41 màn hình.", streaming: false } : x)));
      setRunning(false);
    }, 600);
  };
  const tools: ReactNode = panel ? (
    <><IconButton size="sm" label="Hội thoại mới" icon="plus" /><IconButton size="sm" label="Đóng trợ lý" icon="x" data-at-dialog-close="" /></>
  ) : (
    <><IconButton size="sm" label="Hội thoại mới" icon="plus" /><IconButton size="sm" label="Lịch sử hội thoại" icon="history" data-at-dialog-open="as-history" aria-haspopup="dialog" /></>
  );
  return (
    <Chat title="Trợ lý AI" titleId={`${n}-t`} variant={panel ? "panel" : "page"} tools={tools}>
      <ChatLog>
        <Message role="system">Hôm nay · 30/11/2026</Message>
        <Message role="user" author="Bạn" time="09:12" dateTime="2026-11-30T09:12"><p>Màn hình nào ở Hà Nội đang offline? Xuất giúp tôi danh sách.</p></Message>
        <Message role="assistant" author="Trợ lý" time="09:13" dateTime="2026-11-30T09:13" actions={<Feedback />}>
          <ToolCallGroup aria-label="Các bước">
            <ToolCall status="done" title="Tìm màn hình" name="list_screens" time="0,4 giây" io={'{"region": "Hà Nội", "status": "offline"}'} />
            <ToolCall status="done" title="Xuất báo cáo" name="export_report" time="1,1 giây" io={'{"format": "xlsx", "rows": 2}'} />
          </ToolCallGroup>
          <Prose><p>Có <strong>2 màn hình offline</strong> ở Hà Nội:</p><ul><li>Vincom Bà Triệu · LED 01 (3 giờ)</li><li>Royal City · LCD 04 (25 phút)</li></ul></Prose>
          <FileCard compact id={`${n}-fc-1`} name="man-hinh-offline-ha-noi.xlsx" format="Excel" size="9 KB" icon="table" href="#" />
          <Proposal titleId={`${n}-pr-1`} title="Khởi động lại Vincom Bà Triệu · LED 01" reason="Màn hình offline 3 giờ; lần khởi động lại gần nhất đã khắc phục lỗi tương tự." scope="Ảnh hưởng: 1 màn hình" />
        </Message>
        <Suggestions aria-label="Gợi ý câu hỏi">
          <Suggestion onClick={() => fill("Lượt phát hôm nay")}>Lượt phát hôm nay</Suggestion>
          <Suggestion onClick={() => fill("Tạo lịch phát cho LED 01")}>Tạo lịch phát cho LED 01</Suggestion>
        </Suggestions>
        {turns.map((t) =>
          t.role === "user" ? (
            <Message key={t.id} role="user" author="Bạn"><p>{t.text}</p></Message>
          ) : (
            <Message key={t.id} role="assistant" author="Trợ lý" avatar={<></>} streaming={t.streaming}>{t.streaming ? <p>{t.text}</p> : <Prose><p>{t.text}</p></Prose>}</Message>
          ),
        )}
      </ChatLog>
      <ChatFoot>
        <Composer id={`${n}-q`} label="Câu hỏi cho trợ lý" action="assistant" commands={COMMANDS} running={running} onSubmit={ask} onStop={() => setRunning(false)} />
        <ChatNote>Trợ lý có thể sai. Kiểm tra trước khi duyệt thay đổi.</ChatNote>
      </ChatFoot>
    </Chat>
  );
}
