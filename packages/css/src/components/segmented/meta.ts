import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "segmented",
  "group": "input",
  "title": {
    "vi": "Chọn đoạn",
    "en": "Segmented control"
  },
  "summary": {
    "vi": "Nhóm 2–5 lựa chọn loại trừ nhau, dựng trên radio gốc.",
    "en": "2–5 mutually exclusive options built on native radios."
  },
  "use": {
    "vi": [
      "Đổi chế độ xem (Ngày / Tuần / Tháng)"
    ],
    "en": [
      "Switch views (Day / Week / Month)"
    ]
  },
  "avoid": {
    "vi": [
      "Điều hướng giữa trang (dùng tabs)"
    ],
    "en": [
      "Navigating between pages (use tabs)"
    ]
  },
  "root": "at-segmented",
  "mantine": "core/segmented-control",
  "noJs": "Fully static.",
  "a11y": [
    "Native radios: arrow keys move the selection."
  ],
  "elements": [
    "item",
    "input",
    "label"
  ],
  "aria": [
    {
      "selector": ".at-segmented",
      "requires": [
        "role",
        "aria-label|aria-labelledby"
      ],
      "message": "segmented needs role=radiogroup and a name"
    }
  ],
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
