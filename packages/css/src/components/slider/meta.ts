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
  "refs": { "ant": "Slider", "carbon": "Slider" },
  "mantine": "core/slider",
  "group": "input",
  "noJs": "Fully static (native control). Read-only needs @adtrue/js to block changes; without it the control still changes on screen, so the server must ignore the submitted value. On pages without JS, show the value as text (description-list) instead of a control.",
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
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: aria-invalid on the range input; danger accent, reason in at-field__error" },
    { "id": "readonly", "attr": "aria-readonly", "values": ["true"], "meaning": "Read-only: aria-readonly on the range input; the thumb cannot be dragged or moved by keys (@adtrue/js)" },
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
