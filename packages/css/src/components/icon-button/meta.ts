import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "icon-button",
  "title": {
    "vi": "Nút icon",
    "en": "Icon button"
  },
  "summary": {
    "vi": "Nút vuông chỉ có icon, mặc định trong suốt.",
    "en": "A square, icon-only button, transparent by default."
  },
  "use": {
    "vi": [
      "Hành động phụ quen thuộc (sửa, xoá, thêm thao tác)"
    ],
    "en": [
      "Familiar secondary actions (edit, delete, more)"
    ]
  },
  "avoid": {
    "vi": [
      "Hành động chính của trang"
    ],
    "en": [
      "The main action of a page"
    ]
  },
  "root": "at-icon-btn",
  "group": "action",
  "noJs": "Fully static (native control).",
  "a11y": [
    "Always give an aria-label; add a tooltip when the icon is not obvious."
  ],
  "modifiers": [
    "secondary",
    "sm",
    "lg"
  ],
  "aria": [
    {
      "selector": ".at-icon-btn",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "icon-only button needs aria-label"
    }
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
