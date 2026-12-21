import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "badge",
  "group": "data",
  "title": {
    "vi": "Nhãn",
    "en": "Badge"
  },
  "summary": {
    "vi": "Nhãn nhỏ dạng pill cho trạng thái hoặc phân loại; không tô đặc.",
    "en": "Small pill label for status or category; never solid-filled."
  },
  "use": {
    "vi": [
      "Trạng thái ngắn cạnh tên đối tượng"
    ],
    "en": [
      "Short status next to an item name"
    ]
  },
  "avoid": {
    "vi": [
      "Nút bấm hoặc bộ lọc (dùng tag / segmented)"
    ],
    "en": [
      "Buttons or filters (use tag / segmented)"
    ]
  },
  "root": "at-badge",
  "refs": { "ant": "Badge", "carbon": "—" },
  "mantine": "core/badge",
  "noJs": "Fully static.",
  "a11y": [],
  "modifiers": [
    "filled",
    "outline",
    "dot",
    "primary",
    "success",
    "warning",
    "danger",
    "info",
    "gray",
    "sm",
    "lg"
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
