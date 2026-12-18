import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "skeleton",
  "group": "feedback",
  "title": {
    "vi": "Khung chờ",
    "en": "Skeleton"
  },
  "summary": {
    "vi": "Khối xám giữ chỗ khi nội dung đang tải.",
    "en": "Grey placeholders while content loads."
  },
  "use": {
    "vi": [
      "Lần tải đầu của thẻ, bảng, danh sách"
    ],
    "en": [
      "First load of cards, tables, lists"
    ]
  },
  "avoid": {
    "vi": [
      "Chờ sau một thao tác (dùng spinner trên nút)"
    ],
    "en": [
      "Waiting after an action (use a busy button)"
    ]
  },
  "root": "at-skeleton",
  "refs": { "ant": "Skeleton", "carbon": "Skeleton" },
  "mantine": "core/skeleton",
  "noJs": "Fully static.",
  "a11y": [
    "Mark the container role=\"region\" aria-busy=\"true\" with a name; skeleton blocks are aria-hidden."
  ],
  "modifiers": [
    "text",
    "circle",
    "block"
  ],
  "aria": [
    {
      "selector": ".at-skeleton-group",
      "requires": [
        "role",
        "aria-busy",
        "aria-label|aria-labelledby"
      ],
      "message": "the loading region needs aria-busy and a name"
    }
  ],
  "extraClasses": [
    "at-skeleton-group"
  ],
  "elements": [],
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
