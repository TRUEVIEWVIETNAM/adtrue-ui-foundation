import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "switch",
  "title": {
    "vi": "Công tắc",
    "en": "Switch"
  },
  "summary": {
    "vi": "Bật / tắt một cài đặt, có hiệu lực ngay.",
    "en": "Turns a setting on or off immediately."
  },
  "use": {
    "vi": [
      "Cài đặt có hiệu lực ngay"
    ],
    "en": [
      "Settings that apply immediately"
    ]
  },
  "avoid": {
    "vi": [
      "Lựa chọn trong form cần bấm Lưu (dùng checkbox)"
    ],
    "en": [
      "Form choices saved with a button (use checkbox)"
    ]
  },
  "root": "at-switch",
  "group": "input",
  "noJs": "Fully static (native control).",
  "a11y": [
    "<input type=\"checkbox\" role=\"switch\"> announces on/off."
  ],
  "elements": [
    "input",
    "track",
    "label"
  ],
  "aria": [
    {
      "selector": ".at-switch__input",
      "requires": [
        "role"
      ],
      "message": "switch input needs role=switch"
    }
  ],
  "modifiers": [],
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
