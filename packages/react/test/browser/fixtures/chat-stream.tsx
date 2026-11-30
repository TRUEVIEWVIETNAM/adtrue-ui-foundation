import { useEffect, useState } from "react";
import { Chat, ChatLog, Message } from "@adtrue/react";

declare global {
  interface Window { __startStream: () => void }
}

/** 30 earlier messages, then the last answer grows every 20 ms (streaming). */
export default function Fixture() {
  const [text, setText] = useState("");
  const [on, setOn] = useState(false);
  window.__startStream = () => setOn(true);
  useEffect(() => {
    if (!on) return;
    const t = window.setInterval(() => setText((s) => (s.length > 600 ? s : s + "chữ ")), 20);
    return () => window.clearInterval(t);
  }, [on]);
  return (
    <div style={{ height: 400 }}>
      <Chat title="Trợ lý AI" titleId="cst">
        <ChatLog>
          {Array.from({ length: 30 }, (_, i) => (
            <Message key={i} role={i % 2 ? "assistant" : "user"} author={i % 2 ? "Trợ lý" : "Bạn"}><p>Tin {i}</p></Message>
          ))}
          <Message role="assistant" author="Trợ lý" streaming={on}><p>{text}</p></Message>
        </ChatLog>
      </Chat>
    </div>
  );
}
