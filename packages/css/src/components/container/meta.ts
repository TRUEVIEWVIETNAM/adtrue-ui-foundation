import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "container",
  "group": "layout",
  "title": {
    "vi": "Vùng chứa",
    "en": "Container"
  },
  "summary": {
    "vi": "Giới hạn chiều rộng nội dung (tối đa 1440px) và đặt lề hai bên.",
    "en": "Limits content width (max 1440px) and sets side padding."
  },
  "use": {
    "vi": [
      "Bọc nội dung chính của trang"
    ],
    "en": [
      "Wrap the page's main content"
    ]
  },
  "avoid": {
    "vi": [
      "Lồng nhiều container vào nhau"
    ],
    "en": [
      "Nesting containers"
    ]
  },
  "root": "at-container",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Khung giới hạn bề rộng nội dung theo lưới AdTRUE; Ant và Carbon dùng Grid cho việc này.", "en": "Caps content width on the AdTRUE grid; Ant and Carbon use their Grid for this." } },
  "mantine": "core/container",
  "modifiers": [
    "narrow"
  ],
  "noJs": "Fully static.",
  "a11y": [
    "Layout only; no semantics."
  ],
  "elements": [],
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
