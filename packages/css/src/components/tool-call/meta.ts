import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tool-call",
  "group": "agent",
  "title": {
    "vi": "Bước gọi công cụ",
    "en": "Tool call"
  },
  "summary": {
    "vi": "Một bước trợ lý gọi công cụ, hiện thành một dòng chữ trơn: icon trạng thái, tên dễ đọc, tên công cụ, thời gian; mở ra xem đầu vào và đầu ra.",
    "en": "One step where the assistant calls a tool, as a plain line: status icon, readable name, tool name, duration; expands to show input and output."
  },
  "use": {
    "vi": [
      "Cho người dùng thấy trợ lý đang làm gì (truy vấn dữ liệu, tạo báo cáo, gửi lệnh)"
    ],
    "en": [
      "Showing what the assistant is doing (querying data, building a report, sending a command)"
    ]
  },
  "avoid": {
    "vi": [
      "Kết quả cuối cho người dùng (viết vào câu trả lời)"
    ],
    "en": [
      "The final result for the user (write it in the answer)"
    ]
  },
  "root": "at-tool-call",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Bước trợ lý AI gọi công cụ, kèm trạng thái và kết quả, trong khung trò chuyện.", "en": "A step where the AI assistant calls a tool, with status and result, in the chat." } },
  "elements": [
    "group",
    "summary",
    "icon",
    "title",
    "name",
    "status",
    "time",
    "detail",
    "io",
    "chevron"
  ],
  "freeElements": [
    "group"
  ],
  "states": [
    {
      "id": "custom", "attr": "data-state",
      "values": [
        "running",
        "done",
        "error"
      ],
      "meaning": "Shown by the icon in .at-tool-call__icon (check, spinner, alert-circle) plus the word in .at-tool-call__status (visually hidden when done)"
    }
  ],
  "noJs": "Native <details>: expands without JavaScript.",
  "a11y": [
    "The summary starts with visually hidden text (\"Công cụ: \") so the step reads as a sentence.",
    "Status is an icon of its own shape plus text, never color alone; the word stays readable by screen readers when done."
  ],
  "mistakes": [
    {
      "bad": "<div class=\"at-card\"><details class=\"at-tool-call\">…</details></div>",
      "good": "<details class=\"at-tool-call\">…</details>",
      "why": "A step is a plain line; a box around it competes with the answer."
    },
    {
      "bad": "<details class=\"at-tool-call\" style=\"background: var(--at-color-danger-light)\">",
      "good": "<details class=\"at-tool-call\" data-state=\"error\">",
      "why": "Status shows as a dot and text; the block is never filled with a status color."
    }
  ],
  "modifiers": [],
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
