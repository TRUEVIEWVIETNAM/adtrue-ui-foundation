import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "message",
  "group": "agent",
  "title": {
    "vi": "Tin nhắn",
    "en": "Message"
  },
  "summary": {
    "vi": "Một tin nhắn trong hội thoại với trợ lý: người dùng, trợ lý hoặc hệ thống; có trạng thái đang trả lời và lỗi.",
    "en": "One message in an assistant conversation: user, assistant or system; with streaming and error states."
  },
  "use": {
    "vi": [
      "Tin nhắn trong khung chat với trợ lý AI"
    ],
    "en": [
      "Messages in an AI assistant chat"
    ]
  },
  "avoid": {
    "vi": [
      "Thông báo hệ thống ngoài chat (dùng alert hoặc toast)"
    ],
    "en": [
      "System notices outside a chat (use alert or toast)"
    ]
  },
  "root": "at-message",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Một tin nhắn trong khung trò chuyện với trợ lý AI của AdTRUE.", "en": "One message in the chat with the AdTRUE AI assistant." } },
  "modifiers": [
    "user",
    "assistant",
    "system"
  ],
  "elements": [
    "avatar",
    "body",
    "meta",
    "author",
    "actions"
  ],
  "states": [
    {
      "id": "custom", "attr": "data-state",
      "values": [
        "streaming",
        "error"
      ],
      "meaning": "streaming: the answer is still arriving (blinking caret); error: the answer failed (meta says so in text)"
    }
  ],
  "noJs": "Fully static; the app renders messages.",
  "a11y": [
    "Messages sit in the chat log (role=\"log\"), which announces new ones politely.",
    "The author name is real text in .at-message__meta, so screen readers know who spoke.",
    "The streaming caret is decorative and stops under prefers-reduced-motion."
  ],
  "mistakes": [
    {
      "bad": "<div class=\"at-message at-message--user\" style=\"background: var(--at-color-primary)\">",
      "good": "<div class=\"at-message at-message--user\">",
      "why": "User bubbles use the subtle selected surface, never filled brand purple."
    },
    {
      "bad": "<div class=\"at-message\"><span class=\"at-spinner\"></span>…</div>",
      "good": "<div class=\"at-message at-message--assistant\" data-state=\"streaming\">…</div>",
      "why": "Streaming is a state of the message (caret), not a separate spinner."
    }
  ],
  "aria": [],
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
