import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "accordion",
  "title": {
    "vi": "Accordion",
    "en": "Accordion"
  },
  "summary": {
    "vi": "Danh sách mục mở / gập (dựa trên <details>).",
    "en": "Collapsible sections built on <details>."
  },
  "use": {
    "vi": [
      "Câu hỏi thường gặp, cài đặt nâng cao"
    ],
    "en": [
      "FAQs, advanced settings"
    ]
  },
  "avoid": {
    "vi": [
      "Nội dung người dùng phải đọc hết (để mở sẵn)"
    ],
    "en": [
      "Content everyone must read (leave it open)"
    ]
  },
  "root": "at-accordion",
  "refs": { "ant": "Collapse", "carbon": "Accordion" },
  "mantine": "core/accordion",
  "group": "data",
  "noJs": "Native <details>: every item opens and closes on its own.",
  "a11y": [
    "<summary> is the button; Enter / Space toggle it.",
    "data-at-accordion=\"single\" keeps one item open (JS)."
  ],
  "elements": [
    "item",
    "control",
    "panel"
  ],
  "behavior": "accordion",
  "aria": [],
  "modifiers": [],
  "states": [],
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
