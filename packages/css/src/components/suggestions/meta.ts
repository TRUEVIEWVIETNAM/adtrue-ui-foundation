import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "suggestions",
  "group": "agent",
  "title": {
    "vi": "Gợi ý câu hỏi",
    "en": "Suggestions"
  },
  "summary": {
    "vi": "Hàng gợi ý câu hỏi nhanh; bấm để điền vào ô soạn.",
    "en": "A row of quick prompts; clicking one fills the composer."
  },
  "use": {
    "vi": [
      "Lúc bắt đầu hội thoại",
      "Câu hỏi tiếp theo sau một câu trả lời"
    ],
    "en": [
      "At the start of a conversation",
      "Follow-up questions after an answer"
    ]
  },
  "avoid": {
    "vi": [
      "Lựa chọn trong form (dùng radio hoặc segmented)"
    ],
    "en": [
      "Choices in a form (use radio or segmented)"
    ]
  },
  "root": "at-suggestions",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Câu hỏi gợi ý để bắt đầu trò chuyện với trợ lý AI.", "en": "Suggested prompts to start a chat with the AI assistant." } },
  "elements": [
    "item"
  ],
  "noJs": "Buttons need the app's handler; without JS, render them as links to a prefilled question URL.",
  "a11y": [
    "The list has an aria-label (\"Gợi ý câu hỏi\")."
  ],
  "modifiers": [],
  "states": [],
  "aria": [],
  "parents": [],
  "mistakes": [],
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
