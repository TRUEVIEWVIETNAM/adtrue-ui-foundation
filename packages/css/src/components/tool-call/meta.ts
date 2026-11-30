import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "tool-call",
  "group": "agent",
  "title": {
    "vi": "Bước gọi công cụ",
    "en": "Tool call"
  },
  "summary": {
    "vi": "Một bước trợ lý gọi công cụ: tên công cụ, trạng thái, thời gian; mở ra xem đầu vào và đầu ra.",
    "en": "One step where the assistant calls a tool: tool name, status, duration; expands to show input and output."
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
  "elements": [
    "group",
    "summary",
    "name",
    "status",
    "time",
    "detail",
    "io"
  ],
  "freeElements": [
    "group"
  ],
  "states": [
    {
      "attr": "data-state",
      "values": [
        "running",
        "done",
        "error"
      ],
      "meaning": "Shown as a status dot plus text in .at-tool-call__status"
    }
  ],
  "noJs": "Native <details>: expands without JavaScript.",
  "a11y": [
    "The summary starts with visually hidden text (\"Công cụ: \") so the step reads as a sentence.",
    "Status is a dot plus text, never color alone."
  ],
  "mistakes": [
    {
      "bad": "<details class=\"at-tool-call\" style=\"background: var(--at-color-danger-subtle)\">",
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
