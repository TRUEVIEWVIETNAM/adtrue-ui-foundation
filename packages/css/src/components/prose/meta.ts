import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "prose",
  "group": "agent",
  "title": {
    "vi": "Nội dung câu trả lời",
    "en": "Prose"
  },
  "summary": {
    "vi": "Kiểu chữ cho nội dung render từ Markdown (câu trả lời của trợ lý, mô tả dài): đoạn, danh sách, bảng, trích dẫn, code trong dòng.",
    "en": "Typography for Markdown-rendered content (assistant answers, long descriptions): paragraphs, lists, tables, quotes, inline code."
  },
  "use": {
    "vi": [
      "Câu trả lời của trợ lý",
      "Nội dung Markdown do người dùng hoặc AI viết"
    ],
    "en": [
      "Assistant answers",
      "Markdown written by users or AI"
    ]
  },
  "avoid": {
    "vi": [
      "Giao diện ứng dụng thường (dùng component)"
    ],
    "en": [
      "Regular app UI (use components)"
    ]
  },
  "root": "at-prose",
  "refs": { "ant": "Typography.Paragraph", "carbon": "—" },
  "noJs": "Fully static.",
  "a11y": [
    "Headings inside answers start at h3 so they never outrank the page's h1/h2.",
    "Wide tables scroll inside the prose block instead of widening the page."
  ],
  "mistakes": [
    {
      "bad": "<table class=\"at-table\"> generated from Markdown without a wrapper",
      "good": "<div class=\"at-prose\"><table>…</table></div>",
      "why": "Markdown output has bare tags; at-prose is the only place where bare tags get styled."
    }
  ],
  "modifiers": [],
  "elements": [],
  "states": [],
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
