import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "card",
  "group": "data",
  "title": {
    "vi": "Thẻ",
    "en": "Card"
  },
  "summary": {
    "vi": "Khối nội dung nền trắng, viền 1px, bo 8px.",
    "en": "A white block with a 1px border and 8px radius."
  },
  "use": {
    "vi": [
      "Gom một nhóm nội dung có tiêu đề"
    ],
    "en": [
      "Group related content under a title"
    ]
  },
  "avoid": {
    "vi": [
      "Tô màu để nhấn mạnh (không tô thẻ)"
    ],
    "en": [
      "Coloring to emphasise (never fill cards)"
    ]
  },
  "root": "at-card",
  "mantine": "core/card",
  "noJs": "Fully static.",
  "a11y": [
    "Use <section aria-labelledby> pointing at the card title when the card is a region."
  ],
  "modifiers": [
    "flush"
  ],
  "elements": [
    "header",
    "title",
    "actions",
    "link",
    "body",
    "footer"
  ],
  "mistakes": [
    {
      "bad": "<div class=\"at-card\" style=\"background:#1f6fb2;color:#fff\">",
      "good": "<div class=\"at-card\">",
      "why": "Cards are never filled with brand or status colors."
    }
  ],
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
