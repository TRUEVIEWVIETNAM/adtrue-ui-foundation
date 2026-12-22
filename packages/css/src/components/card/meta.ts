import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "card",
  "group": "data",
  "title": {
    "vi": "Thẻ",
    "en": "Card"
  },
  "summary": {
    "vi": "Khối nội dung nền trắng, viền 1px, bo 8px, có bóng tiếp xúc nhẹ (--at-shadow-xs; dùng --flat để tắt hoặc --shadow để nổi hơn).",
    "en": "A surface block with a 1px border, 8px radius and subtle contact shadow (--at-shadow-xs; opt out with --flat or emphasize with --shadow)."
  },
  "use": {
    "vi": [
      "Gom một nhóm nội dung có tiêu đề",
      "Vùng nguy hiểm của trang cài đặt (at-card--danger): thao tác không hoàn tác được, đặt sau form và thanh Lưu, ngoài mọi form"
    ],
    "en": [
      "Group related content under a title",
      "The danger zone of a settings page (at-card--danger): actions that cannot be undone, after the form and its save bar, outside every form"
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
  "refs": { "ant": "Card", "carbon": "Tile" },
  "mantine": "core/card",
  "noJs": "Fully static.",
  "a11y": [
    "Use <section aria-labelledby> pointing at the card title when the card is a region."
  ],
  "modifiers": [
    "flush",
    "shadow",
    "flat",
    "danger"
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
      "id": "danger",
      "title": {
        "vi": "Vùng nguy hiểm",
        "en": "Danger zone"
      },
      "file": "danger.html",
      "interactive": true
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
