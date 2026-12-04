import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "card",
  "group": "data",
  "title": {
    "vi": "Thẻ",
    "en": "Card"
  },
  "summary": {
    "vi": "Khối nội dung nền trắng, viền 1px, bo 8px, phẳng (bóng tuỳ chọn).",
    "en": "A flat white block with a 1px border and 8px radius (optional shadow)."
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
    "flush",
    "shadow"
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
      "id": "shadow",
      "title": {
        "vi": "Có bóng",
        "en": "With shadow"
      },
      "file": "shadow.html"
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
      "id": "table",
      "title": {
        "vi": "Bảng trong thẻ",
        "en": "Table in a card"
      },
      "file": "table.html"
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
