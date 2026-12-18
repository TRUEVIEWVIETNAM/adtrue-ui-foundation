import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "kbd",
  "title": {
    "vi": "Phím",
    "en": "Kbd"
  },
  "summary": {
    "vi": "Hiển thị một phím bàn phím.",
    "en": "Shows a keyboard key."
  },
  "use": {
    "vi": [
      "Phím tắt trong hướng dẫn, bảng lệnh"
    ],
    "en": [
      "Shortcuts in help text and the command palette"
    ]
  },
  "avoid": {
    "vi": [
      "Mã hoặc giá trị (dùng code)"
    ],
    "en": [
      "Code or values (use code)"
    ]
  },
  "root": "at-kbd",
  "refs": { "ant": "—", "carbon": "—", "own": { "vi": "Hiện phím tắt (⌘K) trong chữ và tooltip; Ant và Carbon không có component riêng.", "en": "Shows a keyboard shortcut (⌘K) in text and tooltips; Ant and Carbon have no component for it." } },
  "mantine": "core/kbd",
  "group": "data",
  "noJs": "Fully static.",
  "a11y": [
    "Native <kbd> element."
  ],
  "elements": [],
  "aria": [],
  "modifiers": [
    "sm",
    "lg"
  ],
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
