import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "range-slider",
  "title": {
    "vi": "Thanh trượt khoảng",
    "en": "Range slider"
  },
  "summary": {
    "vi": "Chọn một khoảng (từ, đến) trên một thanh hai núm.",
    "en": "Pick a range (from, to) on one track with two thumbs."
  },
  "use": {
    "vi": [
      "Khoảng giá, khoảng giờ, khoảng số lượng"
    ],
    "en": [
      "Price, hour or quantity ranges"
    ]
  },
  "avoid": {
    "vi": [
      "Một giá trị (dùng slider)",
      "Cần số chính xác (dùng hai number input)"
    ],
    "en": [
      "One value (use slider)",
      "Exact numbers (use two number inputs)"
    ]
  },
  "root": "at-range-slider",
  "mantine": "core/range-slider",
  "group": "input",
  "noJs": "Two native range inputs, each with its own name and label; with JS they share one track and never cross.",
  "a11y": [
    "Each range input has its own label (aria-label \"Từ\" / \"Đến\"); the fieldset legend names the pair."
  ],
  "elements": [
    "legend",
    "input",
    "value"
  ],
  "behavior": "range-slider",
  "aria": [
    {
      "selector": ".at-range-slider__input",
      "requires": [
        "aria-label|aria-labelledby"
      ],
      "message": "each range input needs a label"
    }
  ],
  "modifiers": [],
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
