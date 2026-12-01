import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "stack",
  "group": "layout",
  "title": {
    "vi": "Ngăn xếp",
    "en": "Stack"
  },
  "summary": {
    "vi": "Xếp phần tử theo hàng dọc hoặc ngang với khoảng cách theo token.",
    "en": "Lays out items vertically or horizontally with token spacing."
  },
  "use": {
    "vi": [
      "Khoảng cách đều giữa các phần tử"
    ],
    "en": [
      "Even spacing between items"
    ]
  },
  "avoid": {
    "vi": [
      "Thêm margin thủ công giữa các phần tử"
    ],
    "en": [
      "Hand-written margins between items"
    ]
  },
  "root": "at-stack",
  "mantine": "core/stack",
  "modifiers": [
    "row",
    "wrap",
    "between",
    "center",
    "gap-1",
    "gap-2",
    "gap-3",
    "gap-4",
    "gap-6",
    "gap-8"
  ],
  "noJs": "Fully static.",
  "a11y": [
    "Layout only."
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
