import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "slider",
  "title": {
    "vi": "Thanh trượt",
    "en": "Slider"
  },
  "summary": {
    "vi": "Chọn một giá trị trong khoảng.",
    "en": "Pick a value within a range."
  },
  "use": {
    "vi": [
      "Âm lượng, độ sáng"
    ],
    "en": [
      "Volume, brightness"
    ]
  },
  "avoid": {
    "vi": [
      "Giá trị cần chính xác (dùng input số)"
    ],
    "en": [
      "Exact values (use a number input)"
    ]
  },
  "root": "at-slider",
  "mantine": "core/slider",
  "group": "input",
  "noJs": "Fully static (native control).",
  "a11y": [],
  "aria": [
    {
      "selector": ".at-slider",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "slider needs a label"
    }
  ],
  "modifiers": [],
  "elements": [],
  "states": [
    { "id": "disabled", "attr": "disabled", "meaning": "Cannot be moved; muted" }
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
