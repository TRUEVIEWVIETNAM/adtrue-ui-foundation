import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "checkbox",
  "title": {
    "vi": "Ô chọn",
    "en": "Checkbox"
  },
  "summary": {
    "vi": "Chọn hoặc bỏ chọn một mục; hỗ trợ trạng thái chọn một phần.",
    "en": "Select or clear an item; supports the indeterminate state."
  },
  "use": {
    "vi": [
      "Chọn nhiều mục độc lập"
    ],
    "en": [
      "Selecting several independent items"
    ]
  },
  "avoid": {
    "vi": [
      "Bật / tắt có hiệu lực ngay (dùng switch)"
    ],
    "en": [
      "On/off that applies immediately (use switch)"
    ]
  },
  "root": "at-checkbox",
  "group": "input",
  "noJs": "Fully static (native control).",
  "a11y": [
    "The native input stays in the DOM (visually hidden) so keyboard and screen readers work."
  ],
  "elements": [
    "input",
    "box",
    "label"
  ],
  "states": [
    {
      "attr": "checked",
      "meaning": "Selected"
    },
    {
      "attr": "indeterminate",
      "meaning": "Partly selected (set by JS)"
    }
  ],
  "modifiers": [],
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
