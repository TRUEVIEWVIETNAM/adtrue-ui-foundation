import { defineComponent } from "../../registry/define";

export default defineComponent({
  "name": "number-input",
  "title": {
    "vi": "Ô nhập số",
    "en": "Number input"
  },
  "summary": {
    "vi": "Ô nhập số có nút tăng / giảm, giới hạn theo min, max, step.",
    "en": "Number field with increment / decrement buttons, clamped to min, max and step."
  },
  "use": {
    "vi": [
      "Số lượng, ngân sách, số lượt phát"
    ],
    "en": [
      "Quantities, budgets, play counts"
    ]
  },
  "avoid": {
    "vi": [
      "Mã số không dùng để tính (mã OTP, số điện thoại): dùng ô nhập thường hoặc pin input"
    ],
    "en": [
      "Numbers you do not calculate with (OTP, phone): use an input or pin input"
    ]
  },
  "root": "at-number-input",
  "refs": { "ant": "InputNumber", "carbon": "Number input" },
  "mantine": "core/number-input",
  "group": "input",
  "noJs": "Native <input type=\"number\"> with the browser's own spinner; the AdTRUE step buttons appear with JS.",
  "a11y": [
    "Label the input with <label for>.",
    "Step buttons are not in the tab order: the arrow keys already step the native input."
  ],
  "elements": [
    "control",
    "steps",
    "step"
  ],
  "behavior": "number-input",
  "aria": [
    {
      "selector": ".at-number-input__control",
      "requires": [
        "id|aria-label|aria-labelledby"
      ],
      "message": "number input needs a label"
    }
  ],
  "modifiers": [],
  "states": [
    { "id": "invalid", "attr": "aria-invalid", "values": ["true"], "meaning": "Wrong value: aria-invalid and aria-describedby on the field; the message sits in at-field__error" },
    { "id": "readonly", "attr": "readonly", "meaning": "Read-only: readable and copyable, still submitted; interactive parts hidden" },
    { "id": "disabled", "attr": "disabled", "meaning": "Field and step buttons cannot be used; a step button is also disabled at min / max" }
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
