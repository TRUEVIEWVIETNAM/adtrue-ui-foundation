import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "select",
  "title": {
    "vi": "Chọn",
    "en": "Select"
  },
  "summary": {
    "vi": "Danh sách chọn gốc của trình duyệt, có mũi tên theo màu chữ.",
    "en": "The browser's native select with a theme-colored arrow."
  },
  "use": {
    "vi": [
      "Chọn một trong 5–15 lựa chọn"
    ],
    "en": [
      "Pick one of 5–15 options"
    ]
  },
  "avoid": {
    "vi": [
      "Hơn 15 lựa chọn hoặc cần tìm (dùng combobox)"
    ],
    "en": [
      "More than 15 options or search (use combobox)"
    ]
  },
  "root": "at-select",
  "mantine": "core/native-select",
  "group": "input",
  "noJs": "Fully static (native control).",
  "a11y": [],
  "modifiers": [
    "sm",
    "lg",
    "xs",
    "xl"
  ],
  "elements": [
    "control"
  ],
  "states": [
    {
      "attr": "aria-invalid",
      "values": [
        "true"
      ],
      "meaning": "Value has an error"
    }
  ],
  "aria": [
    {
      "selector": ".at-input, .at-textarea, .at-select__control",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "form control needs a <label for> (id) or aria-label"
    }
  ],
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
