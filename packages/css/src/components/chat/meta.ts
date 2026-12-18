import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "chat",
  "group": "agent",
  "title": {
    "vi": "Khung chat",
    "en": "Chat"
  },
  "summary": {
    "vi": "Khung hội thoại với trợ lý: đầu, nhật ký tin nhắn, ô soạn, ghi chú. Dạng trang, hoặc panel trong drawer mở bằng nút nổi.",
    "en": "The assistant conversation: header, message log, composer, note. As a page, or as a panel inside a drawer opened by a floating button."
  },
  "use": {
    "vi": [
      "Trang trợ lý AI",
      "Panel trợ lý gắn bên phải mọi trang"
    ],
    "en": [
      "The AI assistant page",
      "An assistant panel docked on the right of any page"
    ]
  },
  "avoid": {
    "vi": [
      "Thông báo một chiều (dùng toast hoặc alert)"
    ],
    "en": [
      "One-way notices (use toast or alert)"
    ]
  },
  "root": "at-chat",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Khung trò chuyện với trợ lý AI của AdTRUE, ghép từ Message, Composer và Suggestions.", "en": "The chat with the AdTRUE AI assistant, built from Message, Composer and Suggestions." } },
  "modifiers": [
    "panel"
  ],
  "elements": [
    "head",
    "title",
    "tools",
    "log",
    "jump",
    "foot",
    "note",
    "launcher"
  ],
  "freeElements": [
    "launcher"
  ],
  "behavior": "chat",
  "noJs": "Static log and a plain form composer (full page reload per question). New-message following needs JavaScript.",
  "a11y": [
    "The log is role=\"log\" with aria-live=\"polite\": new messages are announced without stealing focus.",
    "The log follows new messages only while the reader is at the bottom; otherwise a \"Tin mới\" button appears.",
    "While a message has data-state=\"streaming\" the log is aria-busy=\"true\" (set by the chat behavior), so the answer is announced once it is complete, not chunk by chunk.",
    "The panel form lives in an at-drawer (focus trap, Esc closes, focus returns to the launcher)."
  ],
  "aria": [
    {
      "selector": ".at-chat__log",
      "requires": [
        "role",
        "aria-label"
      ],
      "message": "The log needs role=\"log\" and a name."
    }
  ],
  "mistakes": [
    {
      "bad": "log.scrollTop = log.scrollHeight on every streamed chunk",
      "good": "Let the chat behavior follow only while the reader is at the bottom",
      "why": "Jumping to the bottom while someone reads an earlier answer loses their place."
    }
  ],
  "states": [],
  "parents": [],
  "examples": [
    {
      "id": "basic",
      "title": {
        "vi": "Cơ bản",
        "en": "Basic"
      },
      "file": "basic.html"
    },
    {
      "id": "states",
      "title": {
        "vi": "Trạng thái",
        "en": "States"
      },
      "file": "states.html"
    },
    {
      "id": "longtext",
      "title": {
        "vi": "Chữ dài",
        "en": "Long text"
      },
      "file": "longtext.html",
      "longText": true
    }
  ]
});
